import express from "express";
import multer from "multer";
import { parse as csvParse } from "csv-parse/sync";

import LogRun from "../models/LogRun.js";
import { processEvent } from "../services/pipeline.js";
import Alert from "../models/Alert.js";
import Event from "../models/Event.js";
import crypto from "crypto";

function deriveUserHash(e) {
  if (e.user_hash && typeof e.user_hash === "string") return e.user_hash;
  const basis = `${e.resource_type}:${e.resource_id}`;
  return crypto.createHash("sha256").update(basis).digest("hex").slice(0, 12);
}

const router = express.Router();

const upload = multer();

router.post("/", upload.single("file"), async (req, res) => {
  try {
    let { name } = req.body;
    let events = req.body.events;

    if (!events && req.file) {
      const csvText = req.file.buffer.toString("utf8");
      const records = csvParse(csvText, { columns: true, skip_empty_lines: true });
      events = records.map((r) => ({
        ts: r.ts || r.timestamp,
        resource_type: r.resource_type,
        resource_id: r.resource_id,
        amount: Number(r.amount),
        user_hash: r.user_hash,
      }));
    }

    if (!name || !Array.isArray(events) || events.length === 0) {
      return res
        .status(400)
        .json({ message: "name and non-empty events[] are required" });
    }

    let run = await LogRun.create({
      name,
      status: "running",
      numEvents: 0,
      numAlerts: 0,
    });

    let numEvents = 0;
    let numAlerts = 0;
    let timeStart = null;
    let timeEnd = null;
    const byResourceType = {};

    for (const raw of events) {
      const tsVal = raw.ts ?? raw.timestamp;
      const ts = tsVal ? new Date(tsVal) : new Date();

      const baseEvent = {
        ts,
        resource_type: raw.resource_type,
        resource_id: raw.resource_id,
        amount: Number(raw.amount),
        user_hash: deriveUserHash(raw),
      };

      const result = await processEvent(baseEvent, { runId: run._id });

      numEvents += 1;
      if (result.alert) {
        numAlerts += 1;
      }

      if (!timeStart || ts < timeStart) timeStart = ts;
      if (!timeEnd || ts > timeEnd) timeEnd = ts;

      const t = (result.event && (result.event.resource_type || result.event.resourceType)) || raw.resource_type || "unknown";
      if (!byResourceType[t]) {
        byResourceType[t] = { events: 0, alerts: 0 };
      }
      byResourceType[t].events += 1;
      if (result.alert) byResourceType[t].alerts += 1;
    }

    const alertRatePer1k =
      numEvents > 0 ? (numAlerts / numEvents) * 1000 : 0;

    run.status = "done";
    run.numEvents = numEvents;
    run.numAlerts = numAlerts;
    run.timeStart = timeStart;
    run.timeEnd = timeEnd;
    run.summary = {
      alertRatePer1k,
      byResourceType,
    };
    await run.save();

    return res.json({
      message: "log run processed",
      runId: run._id,
      numEvents,
      numAlerts,
      timeStart,
      timeEnd,
      alertRatePer1k,
      byResourceType,
    });
  } catch (err) {
    console.error("Error in /api/log-runs:", err);
    return res.status(500).json({
      message: "Failed to process log run",
      error: err.message,
    });
  }
});

router.get("/", async (req, res) => {
  const runs = await LogRun.find().sort({ createdAt: -1 }).lean();
  res.json(runs);
});

// GET /api/log-runs/:id
router.get("/:id", async (req, res) => {
  const run = await LogRun.findById(req.params.id).lean();
  if (!run) return res.status(404).json({ message: "run not found" });
  res.json(run);
});

// GET /api/log-runs/:id/alerts
router.get("/:id/alerts", async (req, res) => {
  const alerts = await Alert.find({
    $or: [
      { runId: req.params.id },
      { run_id: req.params.id },
    ],
  })
    .sort({ createdAt: -1 })
    .lean();
  res.json(alerts);
});


router.get("/:id/events", async (req, res) => {
  const events = await Event.find({
    $or: [
      { runId: req.params.id },
      { run_id: req.params.id },
    ],
  })
    .sort({ ts: 1 })
    .lean();
  res.json(events);
});

export default router;

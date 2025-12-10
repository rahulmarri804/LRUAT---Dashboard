import express from "express";
import Alert from "../models/Alert.js";
const r = express.Router();

import Event from "../models/Event.js";

r.get("/", async (req, res) => {
  const limit = +(req.query.limit || 100);

  const alerts = await Alert.find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  const ids = alerts.map(a => a.event_id).filter(Boolean);
  const evs = await Event.find({ _id: { $in: ids } })
    .select("resource_type resource_id")
    .lean();

  const evById = Object.fromEntries(evs.map(e => [String(e._id), e]));

  const enriched = alerts.map(a => {
    const ev = evById[String(a.event_id)];
    return {
      ...a,
      resource_type: ev?.resource_type || null,
      resource_id: ev?.resource_id || null,
    };
  });

  res.json(enriched);
});

r.patch("/:id", async (req,res)=>{
    const updated = await Alert.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
});

export default r;

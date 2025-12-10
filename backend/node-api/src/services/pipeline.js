import Event from "../models/Event.js";
import Alert from "../models/Alert.js";
import Settings from "../models/Settings.js";
import { enrichEvent } from "./features.js";
import { evaluateRules } from "./rulesEngine.js";
import { modelScore } from "./modelClient.js";

/**
 * Fetch global settings with safe defaults.
 */
async function getSettings() {
    const s =
        (await Settings.findOne({ key: "global" })) ||
        (await Settings.create({
        key: "global",
        weights: { rules: 0.85, if: 0.15 },
        thresholds: {
            default: 0.5,
            printer: 0.7,
            room: 0.7,
            workstation: 0.7,
            wifi: 0.7,
            gate_access: 0.6,
            book_checkout: 0.7,
            kiosk_login: 0.7
        },
        }));

    s.weights = s.weights || { rules: 0.85, if: 0.15 };
    s.thresholds = s.thresholds || {};

    return s;
}

/**
 * Process a single event through the full pipeline.
 */
export async function processEvent(payload, options = {}) {
  const { runId = null } = options;

  await enrichEvent(payload);

  if (runId) {
    payload.runId = runId;
  }

  const ev = await Event.create(payload);

  const { hits, points } = await evaluateRules(ev);
  const mean = ev.enrich?.rolling_mean ?? 0;
  const sd = ev.enrich?.rolling_sd ?? 1;
  const amount_z = (ev.amount - mean) / (sd || 1);

  const features = [
    { amount: ev.amount, hour: ev.hour, dow: ev.dow, amount_z },
  ];

  const { scores = [0], explanations = [], top_features = [[]] } = await modelScore(features);
  const ifScore = scores[0] ?? 0;
  const why = Array.isArray(explanations) && explanations.length ? explanations[0] : [];
  const s = await getSettings();
  const wRules = s.weights.rules ?? 0.85;
  const wIf = s.weights.if ?? 0.15;
  
  const ruleNorm = Math.min(1, points); 
  
  const risk = Math.max(0, Math.min(1, wRules * ruleNorm + wIf * ifScore));
  const ths = s.thresholds || {};
  const th = ths[ev.resource_type] ?? 0.7;

  let alert = null;
  if (risk >= th) {
    const alertPayload = {
      event_id: ev._id,
      risk,
      rule_hits: hits,
      model: {
        score: ifScore,
        top_features: top_features[0] || [], 
        why, 
      },
      reason: hits.length > 0 ? hits.map((h) => h.name).join(", ") : "Model Anomaly",
      resource_type: ev.resource_type,
      resource_id: ev.resource_id,
      ts: ev.ts,
      status: "new"
    };
    if (runId) {
      alertPayload.runId = runId;
      alertPayload.run_id = runId;
    }

    alert = await Alert.create(alertPayload);
  }

  return { event: ev, risk, ifScore, hits, alert };
}

/**
 * Batch helper for 24h log runs.
 */
export async function processEventsBatch(events, options = {}) {
  const { runId = null } = options;
  const results = [];
  
  for (const payload of events) {
    const result = await processEvent(payload, { runId });
    results.push(result);
  }
  return results;
}

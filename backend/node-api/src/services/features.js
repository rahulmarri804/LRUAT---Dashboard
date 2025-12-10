import Event from "../models/Event.js";

export function afterHours(
  tsUtc,
  open = Number(process.env.OPEN_HOUR_UTC || 8),
  close = Number(process.env.CLOSE_HOUR_UTC || 22)
) {
  const h = new Date(tsUtc).getUTCHours();
  return h < open || h >= close;
}

export async function qsenrichEvent(e, N = 50) {
  let d = new Date(e.ts);
  if (isNaN(d.getTime())) {
    if (typeof e.ts === "number") {
      const dd = new Date(e.ts);
      if (!isNaN(dd.getTime())) d = dd;
    } else if (typeof e.ts === "string") {
      const dd = new Date(e.ts.trim());
      if (!isNaN(dd.getTime())) d = dd;
    }
    if (isNaN(d.getTime())) {
      d = new Date();
      e._parseWarning = "Invalid ts; defaulted to now()";
    }
  }

  const hh = d.getUTCHours();
  const dw = d.getUTCDay();
  e.hour = Number.isFinite(hh) ? hh : 0;
  e.dow = Number.isFinite(dw) ? dw : 0;
  e.after_hours = afterHours(d.toISOString());

  const qHour = Number.isFinite(e.hour) ? e.hour : 0;
  const last = await Event.find({
    resource_type: e.resource_type,
    hour: qHour,
  })
    .sort({ ts: -1 })
    .limit(N)
    .select("amount");

  const arr = last.map((x) => x.amount).filter((v) => typeof v === "number" && !isNaN(v));
  const mean = arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
  const sd = arr.length
    ? Math.sqrt(arr.reduce((a, b) => a + (b - mean) ** 2, 0) / arr.length)
    : 1;

  e.enrich = { rolling_mean: mean, rolling_sd: sd || 1 };
  return e;
}

export { qsenrichEvent as enrichEvent };
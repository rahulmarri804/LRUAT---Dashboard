import Rule from "../models/Rule.js";
import { afterHours } from "./features.js";

export async function evaluateRules(event) {
    const rules = await Rule.find({ enabled: true, $or: [{resource_type:"any"}, {resource_type:event.resource_type}] });
    const ctx = {
        typical: event.enrich?.rolling_mean || 0,
        sd: event.enrich?.rolling_sd || 1,
        after_hours: afterHours(event.ts)
    };
    const hits = [];
    for (const r of rules) {
        try {
        const fn = new Function("amount","ctx", `return (${r.predicate});`);
        if (fn(event.amount, ctx)) hits.push({ name: r.name, points: r.points });
        } catch { /* ignore invalid rule */ }
    }
    return { hits, points: hits.reduce((a,b)=>a+b.points,0) };
}

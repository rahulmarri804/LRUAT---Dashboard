import express from "express";
import Event from "../models/Event.js";
import { processEvent } from "../services/pipeline.js";
const r = express.Router();

r.post("/", async (req,res) => {
    const items = Array.isArray(req.body) ? req.body : [req.body];
    const out = [];
    for (const e of items) out.push(await processEvent(e));
    res.json(out);
});

r.get("/", async (req,res)=>{
    const q = {};
    if (req.query.type) q.resource_type = req.query.type;
    const data = await Event.find(q).sort({ ts:-1 }).limit(200);
    res.json(data);
});

export default r;

import express from "express";
import Event from "../models/Event.js";
import Settings from "../models/Settings.js";

const r = express.Router();

r.get("/settings", async (_req,res)=>{
    const s = await Settings.findOne({ key:"global" });
    res.json(s);
});

r.patch("/settings", async (req,res)=>{
    const s = await Settings.findOneAndUpdate({ key:"global" }, req.body, { upsert: true, new: true });
    res.json(s);
});

export default r;

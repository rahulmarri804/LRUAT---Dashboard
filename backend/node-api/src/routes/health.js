import express from "express";
const r = express.Router();
r.get("/", (_req,res)=> res.json({ ok:true, service:"node-api", ts:new Date().toISOString() }));
export default r;

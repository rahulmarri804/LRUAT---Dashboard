import express from "express";
import Rule from "../models/Rule.js";
const r = express.Router();

r.get("/", async (_req,res)=> res.json(await Rule.find().sort({_id:-1})));
r.post("/", async (req,res)=> res.json(await Rule.create(req.body)));
r.patch("/:id", async (req,res)=> res.json(await Rule.findByIdAndUpdate(req.params.id, req.body, {new:true})));
r.delete("/:id", async (req,res)=> res.json(await Rule.findByIdAndDelete(req.params.id)));

export default r;

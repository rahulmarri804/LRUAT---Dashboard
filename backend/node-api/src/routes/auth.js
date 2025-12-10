import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

import User from "../models/User.js";

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || "cec0adadf2cf2f1e24e73c86a3e3e3d051c6bd9f3cd77ef668e22a9355d3ddd4694b5e8ab8afa0a8ab56f02dc82d6e6fcabf667d5866dd865d3f52b4735dc3ac";
const JWT_TTL = process.env.JWT_TTL || "7d";

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }
    const exists = await User.findOne({ email: String(email).toLowerCase() });
    if (exists) return res.status(409).json({ message: "email already in use" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name || "",
      email: String(email).toLowerCase(),
      passwordHash,
      role: role === "admin" ? "admin" : "user",
    });

    return res.status(201).json({
      user: { id: user._id, name: user.name, email: user.email, role: user.role, createdAt: user.createdAt }
    });
  } catch (e) {
    console.error("auth/register error:", e);
    return res.status(500).json({ message: "server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required" });
    }
    const user = await User.findOne({ email: String(email).toLowerCase() });
    if (!user) return res.status(401).json({ message: "invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "invalid credentials" });

    user.lastLoginAt = new Date();
    await user.save();

    const token = jwt.sign({ sub: user._id.toString(), role: user.role }, JWT_SECRET, { expiresIn: JWT_TTL });

    return res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role }
    });
  } catch (e) {
    console.error("auth/login error:", e);
    return res.status(500).json({ message: "server error" });
  }
});

router.get("/me", async (req, res) => {
  return res.json({ ok: true });
});

export default router;
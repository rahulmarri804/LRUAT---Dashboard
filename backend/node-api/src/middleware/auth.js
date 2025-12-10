import dotenv from "dotenv";
dotenv.config();
import jwt from "jsonwebtoken";

const ADMIN_TOKEN = process.env.ADMIN_TOKEN || "cec0adadf2cf2f1e24e73c86a3e3e3d051c6bd9f3cd77ef668e22a9355d3ddd4694b5e8ab8afa0a8ab56f02dc82d6e6fcabf667d5866dd865d3f52b4735dc3ac";
const JWT_SECRET = process.env.JWT_SECRET || "cec0adadf2cf2f1e24e73c86a3e3e3d051c6bd9f3cd77ef668e22a9355d3ddd4694b5e8ab8afa0a8ab56f02dc82d6e6fcabf667d5866dd865d3f52b4735dc3ac";

export default function auth(req, res, next) {
  const adminHeader = req.header("x-admin-token") || req.header("x-admin-key");
  if (adminHeader && adminHeader === ADMIN_TOKEN) {
    req.user = { role: "admin", via: "admin-token" };
    return next();
  }

  const authz = req.header("authorization") || req.header("Authorization");
  if (authz && authz.startsWith("Bearer ")) {
    const token = authz.slice("Bearer ".length).trim();
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.user = { id: payload.sub, role: payload.role || "user", via: "jwt" };
      return next();
    } catch (e) {
      return res.status(401).json({ message: "Invalid token" });
    }
  }

  return res.status(401).json({ message: "Unauthorized" });
}

export function requireAdmin(req, res, next) {
  if (req.user?.role === "admin") return next();
  return res.status(403).json({ message: "Forbidden" });
}
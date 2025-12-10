import express from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB } from "./db.js";

import health from "./routes/health.js";
import events from "./routes/events.js";
import rules from "./routes/rules.js";
import alerts from "./routes/alerts.js";
import admin from "./routes/admin.js";
import logRunRoutes from "./routes/logRuns.js";
import authen from "./routes/auth.js";

import auth from "./middleware/auth.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("dev"));

app.use("/health", health);
app.use("/api/auth", authen);
app.use("/api/events", auth, events);
app.use("/api/rules", auth, rules);
app.use("/api/alerts", auth, alerts);
app.use("/api/admin", auth, admin);
app.use("/api/log-runs", auth, logRunRoutes);

const PORT = process.env.PORT || 4000;
connectDB(process.env.MONGO_URI).then(() => {
  app.listen(PORT, () => console.log(`node-api listening :${PORT}`));
});
import mongoose from "mongoose";

const LogRunSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "running", "done", "error"],
      default: "pending",
    },
    numEvents: { type: Number, default: 0 },
    numAlerts: { type: Number, default: 0 },
    timeStart: { type: Date },
    timeEnd: { type: Date },
    summary: {
      alertRatePer1k: Number,
      byResourceType: {
        type: Map,
        of: new mongoose.Schema(
          {
            events: Number,
            alerts: Number,
          },
          { _id: false }
        ),
      },
    },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

const LogRun = mongoose.model("LogRun", LogRunSchema);
export default LogRun;
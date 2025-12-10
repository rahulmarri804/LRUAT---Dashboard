import mongoose from "mongoose";

const AlertSchema = new mongoose.Schema(
  {
    event_id: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true },
    risk: { type: Number, required: true },
    rule_hits: [{ name: String, points: Number }],
    model: {
        score: Number,
      top_features: [mongoose.Schema.Types.Mixed],
      why: [new mongoose.Schema({
        feature: String,
        value: Number,
        contribution: Number,
    }, { _id: false })]
    },
    status: { type: String, default: "new" },
    reason: String,

    resource_type: String,
    resource_id: String,
    ts: Date,

    runId: { type: mongoose.Schema.Types.ObjectId, ref: "LogRun" },
    run_id: { type: mongoose.Schema.Types.ObjectId, ref: "LogRun" },
  },
  { timestamps: true, versionKey: false }
);

AlertSchema.index({ createdAt: -1 });
AlertSchema.index({ resource_type: 1 });
AlertSchema.index({ runId: 1 });
AlertSchema.index({ run_id: 1 });

export default mongoose.model("Alert", AlertSchema);

import mongoose from "mongoose";

const EventSchema = new mongoose.Schema({
    ts: { 
        type: Date, 
        required: true 
    },
    resource_type: {
        type: String, 
        enum: ["printer", "room", "workstation", "equipment_rental", "gate_access", "book_checkout", "kiosk_login"], 
        required: true 
    },
    resource_id: { 
        type: String, 
        required: true 
    },
    amount: { 
        type: Number, 
        required: true 
    },     
    user_hash: { 
        type: String, 
        default: "anon" 
    },
    metadata: {
        type: mongoose.Schema.Types.Mixed,
        default: {}
    },
    hour: Number,
    dow: Number,
    enrich: { 
        rolling_mean: Number, 
        rolling_sd: Number 
    },
    runId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "LogRun",
      required: false,
    },
}, { timestamps: true, versionKey: false });

export default mongoose.model("Event", EventSchema);
import mongoose from "mongoose";

const SettingsSchema = new mongoose.Schema({
    key: { 
        type: String, 
        unique: true 
    },
    weights: { 
        rules: { type: Number, default: 0.5 }, 
        if: { type: Number, default: 0.5 } 
    },
    thresholds: { 
        default: { type: Number, default: 0.7 },
        printer: { type: Number, default: 0.7 }, 
        room: { type: Number, default: 0.75 }, 
        workstation: { type: Number, default: 0.7 },
        equipment_rental: { type: Number, default: 0.8 },
        gate_access: { type: Number, default: 0.7 },
        book_checkout: { type: Number, default: 0.7 },
        kiosk_login: { type: Number, default: 0.7 }
    },
    train_window_days: { 
        type: Number, 
        default: 21 
    }
}, { collection: "settings", versionKey: false });

export default mongoose.model("Settings", SettingsSchema);
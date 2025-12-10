import mongoose from "mongoose";
const RuleSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true 
    },
    resource_type: { 
        type: String, 
        default: "any" 
    },
    predicate: { 
        type: String, 
        required: true 
    },
    points: { 
        type: Number, 
        default: 1 
    },
    enabled: { 
        type: Boolean, 
        default: true 
    }
}, { versionKey: false });
export default mongoose.model("Rule", RuleSchema);

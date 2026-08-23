import mongoose from "mongoose";

const workflowStepSchema = new mongoose.Schema(
  {
    order: { type: Number, required: true },
    functionId: { type: String, required: true }, // references CustomFunction.functionId
    description: { type: String, default: "" },
  },
  { _id: false }
);

const workflowSchema = new mongoose.Schema(
  {
    workflowId: { type: String, required: true, unique: true, index: true },
    projectId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    triggerType: { type: String, enum: ["manual", "chat", "api", "scheduled"], default: "chat" },
    steps: { type: [workflowStepSchema], default: [] },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Workflow", workflowSchema);

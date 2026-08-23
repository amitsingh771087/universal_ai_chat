import mongoose from "mongoose";

const parameterSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    type: { type: String, required: true },
    required: { type: Boolean, default: false },
    description: { type: String, default: "" },
  },
  { _id: false }
);

const customFunctionSchema = new mongoose.Schema(
  {
    functionId: { type: String, required: true, unique: true, index: true },
    projectId: { type: String, required: true, index: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    category: { type: String, enum: ["query", "mutation", "analytics", "workflow"], required: true },
    method: { type: String, default: "internal" },
    endpoint: { type: String, default: "" },
    parameters: { type: [parameterSchema], default: [] },
    confirmationRequired: { type: Boolean, default: true },
    enabled: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("CustomFunction", customFunctionSchema);

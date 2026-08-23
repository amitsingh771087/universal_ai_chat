import mongoose from "mongoose";

const warehouseSchema = new mongoose.Schema(
  {
    warehouseId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    code: { type: String, required: true, unique: true },
    address: { type: String, default: "" },
    manager: { type: String, default: "" },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export default mongoose.model("Warehouse", warehouseSchema);

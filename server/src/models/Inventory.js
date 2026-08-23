import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
  {
    inventoryId: { type: String, required: true, unique: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    sku: { type: String, required: true, index: true },
    warehouseId: { type: mongoose.Schema.Types.ObjectId, ref: "Warehouse", required: true, index: true },
    availableQuantity: { type: Number, default: 0 },
    reservedQuantity: { type: Number, default: 0 },
    damagedQuantity: { type: Number, default: 0 },
    reorderLevel: { type: Number, default: 10 },
    reorderQuantity: { type: Number, default: 50 },
    lastRestockedAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ["in_stock", "low_stock", "out_of_stock"],
      default: "in_stock",
      index: true,
    },
  },
  { timestamps: true }
);

inventorySchema.index({ productId: 1, warehouseId: 1 }, { unique: true });

export default mongoose.model("Inventory", inventorySchema);

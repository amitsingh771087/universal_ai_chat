import mongoose from "mongoose";
import { withAuditFields } from "../utils/schemaPlugins.js";

const pricingSchema = new mongoose.Schema(
  {
    currency: { type: String, default: "INR" },
    costPrice: { type: Number, required: true, min: 0 },
    sellingPrice: { type: Number, required: true, min: 0 },
    discountPercentage: { type: Number, default: 0, min: 0, max: 100 },
  },
  { _id: false }
);

const taxSchema = new mongoose.Schema(
  {
    taxType: { type: String, default: "GST" },
    taxPercentage: { type: Number, default: 18 },
  },
  { _id: false }
);

const inventorySummarySchema = new mongoose.Schema(
  {
    stockQuantity: { type: Number, default: 0 },
    reservedQuantity: { type: Number, default: 0 },
    lowStockThreshold: { type: Number, default: 10 },
    reorderQuantity: { type: Number, default: 50 },
  },
  { _id: false }
);

const dimensionsSchema = new mongoose.Schema(
  {
    weight: Number,
    length: Number,
    width: Number,
    height: Number,
    unit: { type: String, default: "cm" },
  },
  { _id: false }
);

const imageSchema = new mongoose.Schema(
  {
    url: String,
    alt: String,
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    productId: { type: String, required: true, unique: true, index: true },
    sku: { type: String, required: true, unique: true, index: true },
    barcode: { type: String, index: true },
    name: { type: String, required: true, trim: true, index: true },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, default: "" },
    brand: { type: String, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", index: true },
    pricing: pricingSchema,
    tax: taxSchema,
    inventory: inventorySummarySchema,
    dimensions: dimensionsSchema,
    images: { type: [imageSchema], default: [] },
    tags: { type: [String], default: [] },
    status: {
      type: String,
      enum: ["draft", "active", "inactive", "out_of_stock", "discontinued"],
      default: "active",
      index: true,
    },
  },
  { timestamps: true }
);

withAuditFields(productSchema);

productSchema.index({ name: "text", description: "text", brand: "text" });

export default mongoose.model("Product", productSchema);

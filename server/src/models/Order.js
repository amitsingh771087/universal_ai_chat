import mongoose from "mongoose";
import { withAuditFields } from "../utils/schemaPlugins.js";

const orderItemSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    sku: String,
    productName: String,
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
  },
  { _id: false }
);

const pricingSchema = new mongoose.Schema(
  {
    subtotal: { type: Number, required: true },
    discount: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },
    shippingFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
  },
  { _id: false }
);

const addressSchema = new mongoose.Schema(
  {
    line1: String,
    line2: String,
    city: String,
    state: String,
    postalCode: String,
    country: { type: String, default: "India" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    customerName: { type: String }, // denormalized for fast display/search
    city: { type: String, index: true }, // denormalized from shippingAddress for quick filtering
    items: { type: [orderItemSchema], default: [] },
    pricing: pricingSchema,
    shippingAddress: addressSchema,
    billingAddress: addressSchema,
    paymentStatus: {
      type: String,
      enum: ["pending", "authorized", "paid", "failed", "partially_refunded", "refunded"],
      default: "pending",
      index: true,
    },
    orderStatus: {
      type: String,
      enum: ["pending", "confirmed", "processing", "packed", "shipped", "delivered", "cancelled", "returned"],
      default: "pending",
      index: true,
    },
    cancellation: {
      isCancelled: { type: Boolean, default: false },
      reason: { type: String, default: null },
      cancelledAt: { type: Date, default: null },
    },
    source: {
      type: String,
      enum: ["web", "mobile", "admin", "ai_chat", "api"],
      default: "ai_chat",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

withAuditFields(orderSchema);

orderSchema.index({ customerId: 1, createdAt: -1 });
orderSchema.index({ orderStatus: 1, createdAt: -1 });
orderSchema.index({ paymentStatus: 1, createdAt: -1 });

// Valid order status transitions - enforced in orderService, not just documented.
export const ORDER_STATUS_TRANSITIONS = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["packed", "cancelled"],
  packed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

export default mongoose.model("Order", orderSchema);

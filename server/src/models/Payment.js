import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    paymentId: { type: String, required: true, unique: true, index: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: "Order", required: true, index: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    method: { type: String, enum: ["UPI", "CARD", "NET_BANKING", "CASH", "WALLET"], required: true },
    status: {
      type: String,
      enum: ["pending", "processing", "successful", "failed", "refunded"],
      default: "pending",
      index: true,
    },
    gateway: { type: String, enum: ["razorpay", "stripe", "manual", "none"], default: "manual" },
    transactionReference: { type: String, index: true },
    paidAt: { type: Date, default: null },
    failureReason: { type: String, default: null },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);

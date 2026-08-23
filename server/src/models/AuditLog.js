import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    auditId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: "demo-user", index: true },
    projectId: { type: String, index: true },
    sessionId: { type: String, default: null },
    action: { type: String, required: true }, // e.g. "create_order", "update_order_status"
    intent: { type: String, default: null },
    entity: { type: String, default: null },
    entityId: { type: String, default: null },
    parameters: { type: mongoose.Schema.Types.Mixed, default: {} },
    source: { type: String, enum: ["ui", "ai", "api", "system"], default: "ai" },
    confirmationRequired: { type: Boolean, default: false },
    confirmationStatus: {
      type: String,
      enum: ["not_required", "pending", "confirmed", "rejected"],
      default: "not_required",
    },
    status: { type: String, enum: ["success", "failed"], required: true },
    errorMessage: { type: String, default: null },
    executionTimeMs: { type: Number, default: null },
  },
  { timestamps: true }
);

auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });

export default mongoose.model("AuditLog", auditLogSchema);

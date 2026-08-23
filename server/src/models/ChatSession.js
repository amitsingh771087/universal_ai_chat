import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    messageId: { type: String, required: true },
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    intent: { type: String, default: null },
    entity: { type: String, default: null },
    responseType: {
      type: String,
      enum: [
        "text",
        "table",
        "bar_chart",
        "line_chart",
        "pie_chart",
        "card",
        "confirmation",
        "clarification",
        "error",
      ],
      default: null,
    },
    data: { type: mongoose.Schema.Types.Mixed, default: null },
    confidence: { type: Number, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const chatSessionSchema = new mongoose.Schema(
  {
    sessionId: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: "demo-user" },
    projectId: { type: String, required: true, index: true },
    title: { type: String, default: "New chat" },
    messages: { type: [messageSchema], default: [] },
    // Holds in-progress multi-turn clarification / confirmation state.
    pendingAction: { type: mongoose.Schema.Types.Mixed, default: null },
    status: { type: String, enum: ["active", "archived"], default: "active" },
  },
  { timestamps: true }
);

chatSessionSchema.index({ userId: 1, updatedAt: -1 });

export default mongoose.model("ChatSession", chatSessionSchema);

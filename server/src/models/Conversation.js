import mongoose from "mongoose";

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ["user", "assistant", "system"],
      required: true,
    },
    content: {
      type: String,
      default: "",
    },
    attachments: [
      {
        url: { type: String, required: true },
        publicId: { type: String, default: "" },
        type: { type: String, default: "image" },
      },
    ],
    toolSteps: [
      {
        toolName: { type: String },
        tool: { type: String },
        status: {
          type: String,
          enum: ["running", "completed", "failed", "awaiting_approval"],
          default: "completed",
        },
        summary: { type: String, default: "" },
      },
    ],
    pendingAction: {
      type: {
        actionId: {
          type: String,
          default: () => new mongoose.Types.ObjectId().toString(),
        },
        tool: {
          type: String,
          enum: ["gmail_send", "instagram_publish", "linkedin_publish"],
        },
        payload: { type: mongoose.Schema.Types.Mixed },
        scheduledAt: { type: Date, default: null },
        status: {
          type: String,
          enum: ["pending", "approved", "scheduled", "rejected"],
          default: "pending",
        },
      },
      default: null,
    },
    creditsUsed: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    agentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CustomAgent",
      default: null,
    },
    title: {
      type: String,
      default: "New Chat",
      trim: true,
    },
    messages: [messageSchema],
  },
  { timestamps: true }
);

const Conversation = mongoose.model("Conversation", conversationSchema);
export default Conversation;
import mongoose from "mongoose";

const scheduledTaskSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversation",
      default: null,
    },
    source: {
      type: String,
      enum: ["chat_agent", "calendar_ui"],
      default: "calendar_ui",
    },
    platforms: [
      {
        type: String,
        enum: ["instagram", "linkedin", "gmail"],
        required: true,
      },
    ],
    mediaUrl: {
      type: String,
      default: "",
    },
    instagramPayload: {
      imageUrl: { type: String, default: "" },
      caption: { type: String, default: "" },
    },
    linkedinPayload: {
      text: { type: String, default: "" },
      imageUrl: { type: String, default: "" },
    },
    gmailPayload: {
      to: { type: String, default: "" },
      subject: { type: String, default: "" },
      body: { type: String, default: "" },
    },
    scheduledAt: {
      type: Date,
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "completed",
        "partial_failed",
        "failed",
        "cancelled",
      ],
      default: "pending",
      index: true,
    },
    executionResults: [
      {
        platform: { type: String },
        success: { type: Boolean },
        message: { type: String },
        executedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const ScheduledTask = mongoose.model("ScheduledTask", scheduledTaskSchema);
export default ScheduledTask;
import mongoose from "mongoose";

const customAgentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: 200,
    },
    systemPrompt: {
      type: String,
      required: true,
      trim: true,
    },
    allowedTools: {
      type: [String],
      enum: ["gmail", "calendar", "instagram", "search"],
      default: ["search"],
    },
    accentColor: {
      type: String,
      default: "#3b82f6",
    },
    icon: {
      type: String,
      default: "Bot",
    },
  },
  { timestamps: true }
);

const CustomAgent = mongoose.model("CustomAgent", customAgentSchema);
export default CustomAgent;
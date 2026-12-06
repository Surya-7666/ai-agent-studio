import express from "express";
import Conversation from "../models/Conversation.js";
import CustomAgent from "../models/CustomAgent.js";
import CreditTransaction from "../models/CreditTransaction.js";
import ScheduledTask from "../models/ScheduledTask.js";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js";
import { runAgentOrchestrator } from "../agents/orchestrator.js";
import { executeApprovedAction } from "../agents/actionExecutor.js";

const router = express.Router();

// Get all conversations for logged-in user
router.get("/", verifyFirebaseToken, async (req, res) => {
  try {
    const conversations = await Conversation.find({ userId: req.user._id })
      .select("title agentId updatedAt createdAt")
      .populate("agentId", "name accentColor icon")
      .sort({ updatedAt: -1 });
    return res.json(conversations);
  } catch (error) {
    return res.status(500).json({ message: "Failed to load conversations" });
  }
});

// Get single conversation by ID
router.get("/:id", verifyFirebaseToken, async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate("agentId", "name description accentColor icon allowedTools");

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }
    return res.json(conversation);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch conversation" });
  }
});

// Delete a conversation
router.delete("/:id", verifyFirebaseToken, async (req, res) => {
  try {
    await Conversation.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    return res.json({ message: "Conversation deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete conversation" });
  }
});

// Send a message and run the AI agent
router.post("/send", verifyFirebaseToken, async (req, res) => {
  try {
    const { conversationId, message, attachments = [], agentId = null } = req.body;

    if (!message?.trim() && attachments.length === 0) {
      return res.status(400).json({ message: "Message cannot be empty" });
    }

    if (req.user.credits < 2) {
      return res.status(402).json({
        message: "Insufficient credits. Please top up your wallet to continue.",
      });
    }

    let conversation;
    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        userId: req.user._id,
      });
    }

    if (!conversation) {
      const autoTitle =
        message.trim().slice(0, 42) + (message.trim().length > 42 ? "..." : "");
      conversation = await Conversation.create({
        userId: req.user._id,
        agentId: agentId || null,
        title: autoTitle || "New Automation",
        messages: [],
      });
    }

    const activeAgentId = conversation.agentId || agentId;
    const customAgent = activeAgentId
      ? await CustomAgent.findOne({ _id: activeAgentId, userId: req.user._id })
      : null;

    // Append user message
    conversation.messages.push({
      role: "user",
      content: message.trim(),
      attachments,
    });

    const { replyText, toolSteps, pendingAction, creditsUsed } =
      await runAgentOrchestrator({
        user: req.user,
        historyMessages: conversation.messages.slice(0, -1),
        userMessage: message.trim(),
        attachments,
        customAgent,
      });

    // Append assistant response
    conversation.messages.push({
      role: "assistant",
      content: replyText,
      toolSteps,
      pendingAction,
      creditsUsed,
    });

    await conversation.save();

    // Deduct credits safely
    const actualDeduction = Math.min(req.user.credits, creditsUsed);
    req.user.credits -= actualDeduction;
    await req.user.save();

    await CreditTransaction.create({
      userId: req.user._id,
      type: "usage",
      credits: -actualDeduction,
      description: `Agent run (${toolSteps.length} tools used)`,
      status: "completed",
    });

    const populated = await Conversation.findById(conversation._id).populate(
      "agentId",
      "name description accentColor icon allowedTools"
    );

    return res.json({
      conversation: populated,
      remainingCredits: req.user.credits,
    });
  } catch (error) {
    console.error("Chat Send Error:", error);
    return res.status(500).json({
      message: error.message || "Agent execution failed",
    });
  }
});

// Approve, Schedule, or Reject a Human-in-the-Loop Pending Action
router.post("/:id/action", verifyFirebaseToken, async (req, res) => {
  try {
    const { actionId, decision, updatedPayload, scheduledAt } = req.body;
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!conversation) {
      return res.status(404).json({ message: "Conversation not found" });
    }

    const targetMessage = conversation.messages.find(
      (m) => m.pendingAction && m.pendingAction.actionId === actionId
    );

    if (!targetMessage) {
      return res.status(404).json({ message: "Pending action not found" });
    }

    if (targetMessage.pendingAction.status !== "pending") {
      return res.status(400).json({ message: "Action already processed" });
    }

    if (decision === "reject") {
      targetMessage.pendingAction.status = "rejected";
      conversation.messages.push({
        role: "assistant",
        content: "Action cancelled. Nothing was sent or published.",
      });
      await conversation.save();
      return res.json({ conversation });
    }

    if (updatedPayload) {
      targetMessage.pendingAction.payload = {
        ...targetMessage.pendingAction.payload,
        ...updatedPayload,
      };
    }

    const effectiveSchedule = scheduledAt
      ? new Date(scheduledAt)
      : targetMessage.pendingAction.scheduledAt
      ? new Date(targetMessage.pendingAction.scheduledAt)
      : null;

    // If scheduled for a future time, queue in ScheduledTask collection
    if (effectiveSchedule && !isNaN(effectiveSchedule.getTime()) && effectiveSchedule > new Date()) {
      const toolToPlatform = {
        instagram_publish: "instagram",
        linkedin_publish: "linkedin",
        gmail_send: "gmail",
      };
      const platform = toolToPlatform[targetMessage.pendingAction.tool];

      await ScheduledTask.create({
        userId: req.user._id,
        conversationId: conversation._id,
        source: "chat_agent",
        platforms: [platform],
        mediaUrl: targetMessage.pendingAction.payload?.imageUrl || "",
        instagramPayload:
          platform === "instagram" ? targetMessage.pendingAction.payload : {},
        linkedinPayload:
          platform === "linkedin" ? targetMessage.pendingAction.payload : {},
        gmailPayload:
          platform === "gmail" ? targetMessage.pendingAction.payload : {},
        scheduledAt: effectiveSchedule,
        status: "pending",
      });

      targetMessage.pendingAction.status = "scheduled";
      targetMessage.pendingAction.scheduledAt = effectiveSchedule;

      const formattedIST = effectiveSchedule.toLocaleString("en-IN", {
        timeZone: "Asia/Kolkata",
        dateStyle: "medium",
        timeStyle: "short",
      });

      conversation.messages.push({
        role: "assistant",
        content: `Scheduled! Your ${platform} post will be published automatically on **${formattedIST} IST**.`,
      });

      await conversation.save();
      return res.json({ conversation });
    }

    // Otherwise execute immediately
    const execResult = await executeApprovedAction({
      user: req.user,
      pendingAction: targetMessage.pendingAction,
    });

    targetMessage.pendingAction.status = "approved";
    conversation.messages.push({
      role: "assistant",
      content: execResult.message,
    });

    await conversation.save();
    return res.json({ conversation });
  } catch (error) {
    console.error("Action Execution Error:", error.response?.data || error.message);
    return res.status(500).json({
      message: error.response?.data?.error?.message || error.message || "Action failed",
    });
  }
});

export default router;
import express from "express";
import ScheduledTask from "../models/ScheduledTask.js";
import User from "../models/User.js";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js";
import { executeApprovedAction } from "../agents/actionExecutor.js";

const router = express.Router();

// Get all scheduled tasks for the logged-in user
router.get("/", verifyFirebaseToken, async (req, res) => {
  try {
    const tasks = await ScheduledTask.find({ userId: req.user._id }).sort({
      scheduledAt: 1,
    });
    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch scheduled posts" });
  }
});

// Create a new scheduled task from the Calendar UI
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const {
      platforms = [],
      scheduledAt,
      mediaUrl = "",
      instagramPayload = {},
      linkedinPayload = {},
      gmailPayload = {},
    } = req.body;

    if (!Array.isArray(platforms) || platforms.length === 0) {
      return res.status(400).json({ message: "Select at least one platform." });
    }

    const scheduleDate = new Date(scheduledAt);
    if (!scheduledAt || isNaN(scheduleDate.getTime())) {
      return res.status(400).json({ message: "Valid scheduled date & time is required." });
    }

    if (scheduleDate <= new Date()) {
      return res.status(400).json({ message: "Scheduled time must be in the future." });
    }

    if (platforms.includes("instagram") && !req.user.integrations?.instagram?.connected) {
      return res.status(400).json({ message: "Connect Instagram first in Connected Apps." });
    }
    if (platforms.includes("linkedin") && !req.user.integrations?.linkedin?.connected) {
      return res.status(400).json({ message: "Connect LinkedIn first in Connected Apps." });
    }
    if (platforms.includes("gmail") && !req.user.integrations?.google?.connected) {
      return res.status(400).json({ message: "Connect Google (Gmail) first in Connected Apps." });
    }

    const task = await ScheduledTask.create({
      userId: req.user._id,
      source: "calendar_ui",
      platforms,
      mediaUrl,
      instagramPayload: {
        imageUrl: instagramPayload.imageUrl || mediaUrl,
        caption: instagramPayload.caption || "",
      },
      linkedinPayload: {
        text: linkedinPayload.text || "",
        imageUrl: linkedinPayload.imageUrl || mediaUrl,
      },
      gmailPayload: {
        to: gmailPayload.to || "",
        subject: gmailPayload.subject || "",
        body: gmailPayload.body || "",
      },
      scheduledAt: scheduleDate,
      status: "pending",
    });

    return res.status(201).json(task);
  } catch (error) {
    console.error("Create Schedule Error:", error);
    return res.status(500).json({ message: "Failed to schedule post" });
  }
});

// Cancel a pending scheduled task
router.delete("/:id", verifyFirebaseToken, async (req, res) => {
  try {
    const task = await ScheduledTask.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, status: "pending" },
      { status: "cancelled" },
      { new: true }
    );
    if (!task) {
      return res.status(404).json({ message: "Pending task not found" });
    }
    return res.json(task);
  } catch (error) {
    return res.status(500).json({ message: "Failed to cancel scheduled post" });
  }
});

// Cron worker endpoint (triggered every 1-5 mins via cron-job.org / GitHub Actions)
router.post("/cron/run", async (req, res) => {
  try {
    const secret = req.headers["x-cron-secret"];
    if (!process.env.CRON_SECRET || secret !== process.env.CRON_SECRET) {
      return res.status(401).json({ message: "Unauthorized cron trigger" });
    }

    const now = new Date();
    const dueTasks = await ScheduledTask.find({
      status: "pending",
      scheduledAt: { $lte: now },
    }).limit(20);

    const summary = [];

    for (const task of dueTasks) {
      task.status = "processing";
      await task.save();

      const user = await User.findById(task.userId);
      if (!user) {
        task.status = "failed";
        task.executionResults.push({
          platform: "system",
          success: false,
          message: "User account not found",
        });
        await task.save();
        continue;
      }

      const jobs = task.platforms.map(async (platform) => {
        if (platform === "instagram") {
          return executeApprovedAction({
            user,
            pendingAction: {
              tool: "instagram_publish",
              payload: task.instagramPayload,
            },
          });
        }
        if (platform === "linkedin") {
          return executeApprovedAction({
            user,
            pendingAction: {
              tool: "linkedin_publish",
              payload: task.linkedinPayload,
            },
          });
        }
        if (platform === "gmail") {
          return executeApprovedAction({
            user,
            pendingAction: {
              tool: "gmail_send",
              payload: task.gmailPayload,
            },
          });
        }
        throw new Error(`Unsupported platform: ${platform}`);
      });

      const settled = await Promise.allSettled(jobs);

      settled.forEach((result, idx) => {
        const platform = task.platforms[idx];
        if (result.status === "fulfilled") {
          task.executionResults.push({
            platform,
            success: true,
            message: result.value.message,
          });
        } else {
          task.executionResults.push({
            platform,
            success: false,
            message:
              result.reason?.response?.data?.error?.message ||
              result.reason?.message ||
              "Execution failed",
          });
        }
      });

      const successCount = task.executionResults.filter((r) => r.success).length;
      if (successCount === task.platforms.length) {
        task.status = "completed";
      } else if (successCount > 0) {
        task.status = "partial_failed";
      } else {
        task.status = "failed";
      }

      await task.save();
      summary.push({ taskId: task._id, status: task.status });
    }

    return res.json({
      processed: dueTasks.length,
      timestamp: now.toISOString(),
      summary,
    });
  } catch (error) {
    console.error("Cron Runner Error:", error);
    return res.status(500).json({ message: error.message });
  }
});

export default router;
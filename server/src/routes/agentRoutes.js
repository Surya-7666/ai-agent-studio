import express from "express";
import CustomAgent from "../models/CustomAgent.js";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all custom agents for the logged-in user
router.get("/", verifyFirebaseToken, async (req, res) => {
  try {
    const agents = await CustomAgent.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    return res.json(agents);
  } catch (error) {
    return res.status(500).json({ message: "Failed to fetch custom agents" });
  }
});

// Create a new custom agent
router.post("/", verifyFirebaseToken, async (req, res) => {
  try {
    const { name, description, systemPrompt, allowedTools, accentColor, icon } =
      req.body;

    if (!name?.trim() || !systemPrompt?.trim()) {
      return res
        .status(400)
        .json({ message: "Agent name and system instructions are required" });
    }

    const validTools = Array.isArray(allowedTools)
      ? allowedTools.filter((t) =>
          ["gmail", "calendar", "instagram", "search"].includes(t)
        )
      : ["search"];

    const agent = await CustomAgent.create({
      userId: req.user._id,
      name: name.trim(),
      description: (description || "").trim(),
      systemPrompt: systemPrompt.trim(),
      allowedTools: validTools.length ? validTools : ["search"],
      accentColor: accentColor || "#3b82f6",
      icon: icon || "Bot",
    });

    return res.status(201).json(agent);
  } catch (error) {
    return res.status(500).json({ message: "Failed to create custom agent" });
  }
});

// Update an existing custom agent
router.put("/:id", verifyFirebaseToken, async (req, res) => {
  try {
    const { name, description, systemPrompt, allowedTools, accentColor, icon } =
      req.body;

    const validTools = Array.isArray(allowedTools)
      ? allowedTools.filter((t) =>
          ["gmail", "calendar", "instagram", "search"].includes(t)
        )
      : ["search"];

    const updated = await CustomAgent.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      {
        name: name?.trim(),
        description: (description || "").trim(),
        systemPrompt: systemPrompt?.trim(),
        allowedTools: validTools.length ? validTools : ["search"],
        accentColor: accentColor || "#3b82f6",
        icon: icon || "Bot",
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Custom agent not found" });
    }

    return res.json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Failed to update custom agent" });
  }
});

// Delete a custom agent
router.delete("/:id", verifyFirebaseToken, async (req, res) => {
  try {
    await CustomAgent.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    return res.json({ message: "Custom agent deleted" });
  } catch (error) {
    return res.status(500).json({ message: "Failed to delete custom agent" });
  }
});

export default router;
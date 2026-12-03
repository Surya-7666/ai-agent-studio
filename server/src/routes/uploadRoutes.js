import express from "express";
import multer from "multer";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js";
import { uploadBufferToCloudinary } from "../config/cloudinary.js";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

router.post("/", verifyFirebaseToken, upload.single("image"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No image file provided" });
    }

    const result = await uploadBufferToCloudinary(req.file.buffer);
    return res.status(200).json({
      url: result.secure_url,
      publicId: result.public_id,
      type: "image",
    });
  } catch (error) {
    console.error("Cloudinary Upload Error:", error.message);
    return res.status(500).json({ message: "Image upload failed" });
  }
});

export default router;
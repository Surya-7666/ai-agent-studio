import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import CreditTransaction from "../models/CreditTransaction.js";
import { verifyFirebaseToken } from "../middleware/authMiddleware.js";

const router = express.Router();

const CREDIT_PACKS = {
  starter: { id: "starter", name: "Starter Pack", credits: 100, amountInr: 99 },
  creator: { id: "creator", name: "Creator Pack", credits: 350, amountInr: 299 },
  pro: { id: "pro", name: "Studio Pro Pack", credits: 1000, amountInr: 699 },
};

const getRazorpayInstance = () => {
  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// Get current user profile, credits, packs, and recent transactions
router.get("/", verifyFirebaseToken, async (req, res) => {
  try {
    const transactions = await CreditTransaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20);

    return res.json({
      user: {
        id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        avatar: req.user.avatar,
        credits: req.user.credits,
      },
      packs: Object.values(CREDIT_PACKS),
      transactions,
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load wallet details" });
  }
});

// Create a Razorpay Test Mode Order
router.post("/create-order", verifyFirebaseToken, async (req, res) => {
  try {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return res.status(500).json({
        message: "Razorpay keys are missing in server .env",
      });
    }

    const { packId } = req.body;
    const pack = CREDIT_PACKS[packId];

    if (!pack) {
      return res.status(400).json({ message: "Invalid credit pack selected" });
    }

    const razorpay = getRazorpayInstance();
    const order = await razorpay.orders.create({
      amount: pack.amountInr * 100, // paise
      currency: "INR",
      receipt: `rcpt_${Date.now()}`,
      notes: {
        userId: req.user._id.toString(),
        packId: pack.id,
        credits: pack.credits.toString(),
      },
    });

    await CreditTransaction.create({
      userId: req.user._id,
      type: "topup",
      credits: pack.credits,
      amountInr: pack.amountInr,
      description: `${pack.name} (${pack.credits} credits)`,
      razorpayOrderId: order.id,
      status: "created",
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      pack,
    });
  } catch (error) {
    console.error("Razorpay Create Order Error:", JSON.stringify(error, null, 2), error);
    const reason =
      error?.error?.description ||
      error?.message ||
      "Failed to create Razorpay order";
    return res.status(500).json({ message: reason });
  }
});

// Verify Razorpay Payment Signature & Add Credits
router.post("/verify-payment", verifyFirebaseToken, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } =
      req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: "Missing payment verification fields" });
    }

    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: "Invalid payment signature" });
    }

    const tx = await CreditTransaction.findOne({
      razorpayOrderId: razorpay_order_id,
      userId: req.user._id,
    });

    if (!tx) {
      return res.status(404).json({ message: "Order transaction not found" });
    }

    if (tx.status === "paid") {
      return res.json({
        message: "Payment already verified",
        credits: req.user.credits,
      });
    }

    tx.status = "paid";
    tx.razorpayPaymentId = razorpay_payment_id;
    await tx.save();

    req.user.credits += tx.credits;
    await req.user.save();

    return res.json({
      message: `${tx.credits} credits added to your wallet!`,
      credits: req.user.credits,
    });
  } catch (error) {
    console.error("Razorpay Verify Error:", error);
    return res.status(500).json({ message: "Payment verification failed" });
  }
});

export default router;
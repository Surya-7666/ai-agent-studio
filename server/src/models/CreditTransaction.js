import mongoose from "mongoose";

const creditTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ["welcome_bonus", "topup", "usage"],
      required: true,
    },
    credits: {
      type: Number,
      required: true,
    },
    amountInr: {
      type: Number,
      default: 0,
    },
    description: {
      type: String,
      default: "",
    },
    razorpayOrderId: {
      type: String,
      default: "",
    },
    razorpayPaymentId: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["created", "paid", "failed", "completed"],
      default: "completed",
    },
  },
  { timestamps: true }
);

const CreditTransaction = mongoose.model("CreditTransaction", creditTransactionSchema);
export default CreditTransaction;
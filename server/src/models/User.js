import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    firebaseUid: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      default: "User",
      trim: true,
    },
    avatar: {
      type: String,
      default: "",
    },
    credits: {
      type: Number,
      default: 50,
      min: 0,
    },
    integrations: {
      google: {
        connected: { type: Boolean, default: false },
        email: { type: String, default: "" },
        accessToken: { type: String, default: "" },
        refreshToken: { type: String, default: "" },
        expiryDate: { type: Number, default: 0 },
      },
      instagram: {
        connected: { type: Boolean, default: false },
        igUserId: { type: String, default: "" },
        username: { type: String, default: "" },
        accessToken: { type: String, default: "" },
        tokenExpiresAt: { type: Date, default: null },
      },
      linkedin: {
        connected: { type: Boolean, default: false },
        personUrn: { type: String, default: "" },
        name: { type: String, default: "" },
        accessToken: { type: String, default: "" },
        tokenExpiresAt: { type: Date, default: null },
      },
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
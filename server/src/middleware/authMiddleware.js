import { firebaseAuth } from "../config/firebase.js";
import User from "../models/User.js";
import CreditTransaction from "../models/CreditTransaction.js";

const FREE_WELCOME_CREDITS = 1000;

export const verifyFirebaseToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Unauthorized: Missing Bearer token" });
    }

    const idToken = authHeader.split("Bearer ")[1];
    const decoded = await firebaseAuth.verifyIdToken(idToken);

    let user = await User.findOne({ firebaseUid: decoded.uid });

    if (!user) {
      user = await User.create({
        firebaseUid: decoded.uid,
        email: decoded.email || `${decoded.uid}@user.local`,
        name: decoded.name || decoded.email?.split("@")[0] || "Creator",
        avatar: decoded.picture || "",
        credits: FREE_WELCOME_CREDITS,
      });

      await CreditTransaction.create({
        userId: user._id,
        type: "welcome_bonus",
        credits: FREE_WELCOME_CREDITS,
        amountInr: 0,
        description: "Welcome bonus credits (1,000 free credits)",
        status: "completed",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth Middleware Error:", error.message);
    return res.status(401).json({ message: "Unauthorized: Invalid or expired token" });
  }
};
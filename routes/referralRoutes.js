import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import User from "../models/User.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();

// 🎯 GET Referral Info
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Count how many users were referred by this user
    const referredCount = await User.countDocuments({ referredBy: user.referralCode });

    // Get list of referred users
    const referredUsers = await User.find({ referredBy: user.referralCode })
      .select("name email createdAt")
      .sort({ createdAt: -1 })
      .limit(20);

    // Calculate actual earnings from referral bonus transactions
    const referralTransactions = await Transaction.find({
      userId: String(user._id),
      description: { $regex: "Referral bonus", $options: "i" },
    });

    const actualEarnings = referralTransactions.reduce((sum, t) => sum + (t.amount || 0), 0);

    res.json({
      code: user.referralCode || "N/A",
      referredCount,
      earnings: actualEarnings,
      referredUsers: referredUsers.map(u => ({
        name: u.name,
        email: u.email,
        joinedAt: u.createdAt,
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;


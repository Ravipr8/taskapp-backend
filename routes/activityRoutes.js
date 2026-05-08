import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  spinWheel,
  getSpinHistory,
  submitQuiz,
  completeArticle,
  completeVideo,
  gameReward,
  completeSurvey,
} from "../controllers/activityController.js";
import { getCheckinStatus, checkIn } from "../controllers/dailyCheckinController.js";
import { updateWalletCoins } from "../utils/walletHelper.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();

// 🎰 Spin
router.post("/spin", authMiddleware, spinWheel);
router.get("/spin/history", authMiddleware, getSpinHistory);

// 📅 Daily Check-in
router.get("/checkin", authMiddleware, getCheckinStatus);
router.post("/checkin", authMiddleware, checkIn);

// 🧮 Quiz
router.post("/quiz", authMiddleware, submitQuiz);

// 📖 Article
router.post("/article", authMiddleware, completeArticle);

// 🎬 Video
router.post("/video", authMiddleware, completeVideo);

// 🎮 Game
router.post("/game", authMiddleware, gameReward);

// 📝 Survey
router.post("/survey", authMiddleware, completeSurvey);

// 🎰 Scratch Card
router.post("/scratch", authMiddleware, async (req, res) => {
  try {
    const userId = req.user.id;
    const rewards = [5, 10, 20, 50, 100];
    const reward = rewards[Math.floor(Math.random() * rewards.length)];

    const wallet = await updateWalletCoins(userId, reward);
    await Transaction.create({
      userId,
      type: "credit",
      amount: reward,
      description: "Scratch card reward",
    });

    res.json({ message: `You won ${reward} coins!`, reward, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

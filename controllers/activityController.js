import Transaction from "../models/Transaction.js";
import SpinHistory from "../models/SpinHistory.js";
import { updateWalletCoins } from "../utils/walletHelper.js";

// Helper to credit coins using the robust wallet helper
const creditCoins = async (userId, amount, description) => {
  const wallet = await updateWalletCoins(userId, amount);
  await Transaction.create({ userId, type: "credit", amount, description });
  return wallet;
};

// 🎰 Spin Wheel
export const spinWheel = async (req, res) => {
  try {
    const userId = req.user.id;
    const rewards = [0, 5, 10, 20, 50, 100];
    const reward = rewards[Math.floor(Math.random() * rewards.length)];

    await SpinHistory.create({ userId, reward });

    let wallet = null;
    if (reward > 0) {
      wallet = await creditCoins(userId, reward, "Spin wheel reward");
    }

    res.json({ message: reward > 0 ? `You won ${reward} coins!` : "Better luck next time!", reward, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🎰 Get Spin History
export const getSpinHistory = async (req, res) => {
  try {
    const userId = req.user.id;
    const history = await SpinHistory.find({ userId }).sort({ createdAt: -1 }).limit(20);
    res.json(history);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🧮 Math Quiz
export const submitQuiz = async (req, res) => {
  try {
    const userId = req.user.id;
    const { score } = req.body;

    if (!score || score <= 0) {
      return res.status(400).json({ message: "Invalid score" });
    }

    const coins = score;
    const wallet = await creditCoins(userId, coins, `Math quiz score: ${score}`);

    res.json({ message: `+${coins} coins earned!`, coins, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📖 Read Article
export const completeArticle = async (req, res) => {
  try {
    const userId = req.user.id;
    const { articleId } = req.body;
    const coins = 15;

    const wallet = await creditCoins(userId, coins, `Read article: ${articleId || "Article"}`);

    res.json({ message: `+${coins} coins for reading!`, coins, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🎬 Watch Video
export const completeVideo = async (req, res) => {
  try {
    const userId = req.user.id;
    const { videoId } = req.body;
    const coins = 10;

    const wallet = await creditCoins(userId, coins, `Watched video: ${videoId || "Video"}`);

    res.json({ message: `+${coins} coins for watching!`, coins, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🎮 Game Reward
export const gameReward = async (req, res) => {
  try {
    const userId = req.user.id;
    const { score } = req.body;

    if (!score || score <= 0) {
      return res.status(400).json({ message: "Invalid score" });
    }

    const coins = Math.min(score, 100);
    const wallet = await creditCoins(userId, coins, `Game reward: ${score} pts`);

    res.json({ message: `+${coins} coins earned!`, coins, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 📝 Survey Complete
export const completeSurvey = async (req, res) => {
  try {
    const userId = req.user.id;
    const { surveyId } = req.body;
    const coins = 25;

    const wallet = await creditCoins(userId, coins, `Survey completed: ${surveyId || "Survey"}`);

    res.json({ message: `+${coins} coins for survey!`, coins, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

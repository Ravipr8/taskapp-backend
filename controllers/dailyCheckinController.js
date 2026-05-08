import DailyCheckin from "../models/DailyCheckin.js";
import Transaction from "../models/Transaction.js";
import { updateWalletCoins } from "../utils/walletHelper.js";

// Helper to get today's date in YYYY-MM-DD
const getToday = () => new Date().toISOString().split("T")[0];

// Get check-in status
export const getCheckinStatus = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = getToday();

    const todayCheckin = await DailyCheckin.findOne({ userId, date: today });
    const allCheckins = await DailyCheckin.find({ userId }).sort({ date: -1 });

    let streak = 0;
    if (todayCheckin) {
      streak = todayCheckin.streak;
    } else if (allCheckins.length > 0) {
      const last = allCheckins[0];
      const lastDate = new Date(last.date);
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      if (lastDate.toISOString().split("T")[0] === yesterday.toISOString().split("T")[0]) {
        streak = last.streak;
      }
    }

    res.json({
      checkedIn: !!todayCheckin,
      streak,
      today,
      history: allCheckins.slice(0, 30),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Check in today
export const checkIn = async (req, res) => {
  try {
    const userId = req.user.id;
    const today = getToday();

    const existing = await DailyCheckin.findOne({ userId, date: today });
    if (existing) {
      return res.status(400).json({ message: "Already checked in today" });
    }

    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

    const yesterdayCheckin = await DailyCheckin.findOne({ userId, date: yesterdayStr });
    const streak = yesterdayCheckin ? yesterdayCheckin.streak + 1 : 1;
    const bonus = streak >= 7 ? 20 : 10;

    await DailyCheckin.create({ userId, date: today, streak, coinsEarned: bonus });

    const wallet = await updateWalletCoins(userId, bonus);

    await Transaction.create({
      userId,
      type: "credit",
      amount: bonus,
      description: `Daily check-in (Streak: ${streak})`,
    });

    res.json({ message: `Checked in! +${bonus} coins`, streak, bonus, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

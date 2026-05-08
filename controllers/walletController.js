import Withdraw from "../models/Withdraw.js";
import Wallet from "../models/Wallet.js";
import Transaction from "../models/Transaction.js";
import { findOrCreateWallet } from "../utils/walletHelper.js";

// Withdraw Request
export const requestWithdraw = async (req, res) => {
  try {
    const { amount, method } = req.body;
    const userId = req.user.id;

    if (!amount || amount < 1) {
      return res.status(400).json({ message: "Minimum withdraw amount is 1 coin" });
    }

    if (!method || !["UPI", "Paytm", "Bank Transfer"].includes(method)) {
      return res.status(400).json({ message: "Invalid withdrawal method" });
    }

    const wallet = await findOrCreateWallet(userId);

    if (wallet.totalCoins < amount) {
      return res.status(400).json({ message: "Insufficient balance" });
    }

    wallet.totalCoins -= amount;
    wallet.updatedAt = new Date();
    await wallet.save();

    await Transaction.create({
      userId,
      type: "debit",
      amount,
      description: `Withdrawal request via ${method}`,
    });

    const withdraw = await Withdraw.create({
      userId,
      amount,
      method,
    });

    res.json({ message: "Withdraw request sent", withdraw, wallet });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Wallet Details
export const getWallet = async (req, res) => {
  try {
    const userId = req.user.id;

    const wallet = await findOrCreateWallet(userId);
    const transactions = await Transaction.find({ userId }).sort({ createdAt: -1 }).limit(50);
    const withdraws = await Withdraw.find({ userId }).sort({ createdAt: -1 }).limit(20);

    res.json({
      wallet,
      transactions,
      withdraws,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

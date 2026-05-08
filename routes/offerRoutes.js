import express from "express";
import Task from "../models/Task.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { updateWalletCoins } from "../utils/walletHelper.js";
import Transaction from "../models/Transaction.js";

const router = express.Router();

// 🎯 GET Active Offers (same as tasks for now)
router.get("/", async (req, res) => {
  try {
    const offers = await Task.find({ status: "active" });
    res.json(offers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 🎯 CLAIM OFFER
router.post("/claim", authMiddleware, async (req, res) => {
  try {
    const { offerId } = req.body;
    const userId = req.user.id;

    const offer = await Task.findById(offerId);
    if (!offer) {
      return res.status(404).json({ message: "Offer not found" });
    }

    const wallet = await updateWalletCoins(userId, offer.rewardCoins);

    await Transaction.create({
      userId,
      type: "credit",
      amount: offer.rewardCoins,
      description: `Claimed offer: ${offer.title}`,
    });

    res.json({
      message: `Offer claimed! +${offer.rewardCoins} coins`,
      coins: offer.rewardCoins,
      wallet,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;


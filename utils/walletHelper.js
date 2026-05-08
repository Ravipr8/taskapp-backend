import Wallet from "../models/Wallet.js";
import mongoose from "mongoose";

/**
 * Find wallet by userId (String). If not found, try ObjectId for backward compatibility.
 * If still not found, create a new wallet.
 */
export const findOrCreateWallet = async (userId, initialCoins = 0) => {
  // 1. Try finding by String userId
  let wallet = await Wallet.findOne({ userId });

  // 2. If not found and userId is valid ObjectId string, try ObjectId
  if (!wallet && mongoose.Types.ObjectId.isValid(userId)) {
    wallet = await Wallet.findOne({
      userId: new mongoose.Types.ObjectId(userId),
    });

    // If found with ObjectId, migrate to String format
    if (wallet) {
      const oldCoins = wallet.totalCoins;
      // Create new wallet with String userId, preserving balance
      wallet = await Wallet.create({
        userId: String(userId),
        totalCoins: oldCoins + initialCoins,
      });
      return wallet;
    }
  }

  // 3. If still not found, create new wallet
  if (!wallet) {
    wallet = await Wallet.create({
      userId: String(userId),
      totalCoins: initialCoins,
    });
  }

  return wallet;
};

/**
 * Update wallet coins safely
 */
export const updateWalletCoins = async (userId, amount) => {
  let wallet = await Wallet.findOne({ userId });

  if (!wallet && mongoose.Types.ObjectId.isValid(userId)) {
    wallet = await Wallet.findOne({
      userId: new mongoose.Types.ObjectId(userId),
    });
    if (wallet) {
      const oldCoins = wallet.totalCoins;
      wallet = await Wallet.create({
        userId: String(userId),
        totalCoins: oldCoins + amount,
      });
      return wallet;
    }
  }

  if (!wallet) {
    wallet = await Wallet.create({
      userId: String(userId),
      totalCoins: amount,
    });
  } else {
    wallet.totalCoins += amount;
    wallet.updatedAt = new Date();
    await wallet.save();
  }

  return wallet;
};


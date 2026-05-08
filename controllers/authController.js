import User from "../models/User.js";
import Transaction from "../models/Transaction.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { findOrCreateWallet, updateWalletCoins } from "../utils/walletHelper.js";

// 🔐 Token generator
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "secret", {
    expiresIn: "7d",
  });
};

// 🎲 Generate unique referral code
const generateReferralCode = () => {
  return "REF" + crypto.randomBytes(4).toString("hex").toUpperCase();
};

// 🆕 REGISTER
export const register = async (req, res) => {
  try {
    const { name, email, password, referralCode } = req.body;

    // 🔍 Check existing user
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: "User already exists" });
    }

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 🎲 Generate unique referral code
    let newReferralCode = generateReferralCode();
    let codeExists = await User.findOne({ referralCode: newReferralCode });
    while (codeExists) {
      newReferralCode = generateReferralCode();
      codeExists = await User.findOne({ referralCode: newReferralCode });
    }

    // 👤 Create user
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      referralCode: newReferralCode,
      referredBy: referralCode || null,
    });

    // 💰 Create wallet for new user
    await findOrCreateWallet(String(user._id));

    // 🎁 Credit referrer if valid
    if (referralCode) {
      const referrer = await User.findOne({ referralCode: referralCode.trim() });
      if (referrer) {
        await updateWalletCoins(String(referrer._id), 10);
        await Transaction.create({
          userId: String(referrer._id),
          type: "credit",
          amount: 10,
          description: `Referral bonus from ${name}`,
        });
      }
    }

    // 🔥 Generate token
    const token = generateToken(user._id);

    // ✅ Send response
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      referralCode: user.referralCode,
      token,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// 🔐 LOGIN
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Wrong password" });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        referralCode: user.referralCode,
        referredBy: user.referredBy,
        createdAt: user.createdAt,
        status: user.status,
      },
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

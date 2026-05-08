import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { getWallet, requestWithdraw } from "../controllers/walletController.js";

const router = express.Router();

// 🔹 Get wallet + transactions
router.get("/", authMiddleware, getWallet);

// 🔹 Withdraw request
router.post("/withdraw", authMiddleware, requestWithdraw);

export default router;
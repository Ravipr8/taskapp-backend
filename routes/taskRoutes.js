import express from "express";
import {
  createTask,
  getTasks,
  getUserTasks,
  completeTask,
} from "../controllers/taskController.js";

import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

// 🔹 Admin - Task create
router.post("/create", authMiddleware, createTask);

// 🔹 User - Get all tasks (public)
router.get("/", getTasks);

// 🔹 User - Get tasks with completion status (protected)
router.get("/my", authMiddleware, getUserTasks);

// 🔹 User - Complete task (protected)
router.post("/complete", authMiddleware, completeTask);

export default router;

import TaskCompletion from "../models/TaskCompletion.js";
import Task from "../models/Task.js";
import Transaction from "../models/Transaction.js";
import { updateWalletCoins } from "../utils/walletHelper.js";

// ✅ Create Task (Admin)
export const createTask = async (req, res) => {
  try {
    const { title, rewardCoins, description, taskType } = req.body;
    if (!title || !rewardCoins) {
      return res.status(400).json({ message: "Title and rewardCoins are required" });
    }
    const task = await Task.create({ title, rewardCoins, description, taskType });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get All Tasks (User)
export const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ status: "active" }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Get User Tasks with completion status
export const getUserTasks = async (req, res) => {
  try {
    const userId = req.user.id;
    const tasks = await Task.find({ status: "active" }).sort({ createdAt: -1 });
    const completions = await TaskCompletion.find({ userId }).select("taskId");
    const completedIds = new Set(completions.map(c => c.taskId.toString()));

    const tasksWithStatus = tasks.map(t => ({
      ...t.toObject(),
      completed: completedIds.has(t._id.toString()),
    }));

    res.json(tasksWithStatus);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ✅ Complete Task (Main Logic 💰)
export const completeTask = async (req, res) => {
  try {
    const { taskId } = req.body;
    const userId = req.user.id;

    if (!taskId) {
      return res.status(400).json({ message: "taskId is required" });
    }

    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const existing = await TaskCompletion.findOne({ userId, taskId });
    if (existing) {
      return res.status(400).json({ message: "Task already completed" });
    }

    const completion = await TaskCompletion.create({
      userId,
      taskId,
      rewardCoins: task.rewardCoins,
    });

    const wallet = await updateWalletCoins(userId, task.rewardCoins);

    await Transaction.create({
      userId,
      taskId,
      type: "credit",
      amount: task.rewardCoins,
      description: `Completed task: ${task.title}`,
    });

    res.json({
      message: "Task completed 🎉",
      completion,
      wallet,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

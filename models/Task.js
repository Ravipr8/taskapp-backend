import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  rewardCoins: { type: Number, required: true, min: 0 },
  taskType: { type: String, enum: ["survey", "game", "offer", "video", "article", "quiz", "daily", "referral"], default: "offer" },
  status: {
    type: String,
    enum: ["active", "inactive"],
    default: "active",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

taskSchema.index({ status: 1 });

export default mongoose.model("Task", taskSchema);

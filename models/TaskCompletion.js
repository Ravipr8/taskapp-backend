import mongoose from "mongoose";

const completionSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  taskId: { type: String, required: true, index: true },
  rewardCoins: { type: Number, required: true, min: 0 },
  status: {
    type: String,
    enum: ["completed", "pending", "rejected"],
    default: "completed",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

completionSchema.index({ userId: 1, taskId: 1 }, { unique: true });

export default mongoose.model("TaskCompletion", completionSchema);

import mongoose from "mongoose";

const dailyCheckinSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  date: { type: String, required: true }, // YYYY-MM-DD format
  streak: { type: Number, default: 1 },
  coinsEarned: { type: Number, default: 10 },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

dailyCheckinSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model("DailyCheckin", dailyCheckinSchema);


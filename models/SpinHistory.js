import mongoose from "mongoose";

const spinHistorySchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  reward: { type: Number, required: true },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

spinHistorySchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("SpinHistory", spinHistorySchema);


import mongoose from "mongoose";

const withdrawSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  amount: { type: Number, required: true, min: 1 },
  method: { type: String, enum: ["UPI", "Paytm", "Bank Transfer"], required: true },
  status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

withdrawSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model("Withdraw", withdrawSchema);

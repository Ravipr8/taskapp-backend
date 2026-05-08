import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  mobile: { type: String, trim: true },
  password: { type: String, required: true },
  referralCode: { type: String, unique: true, sparse: true },
  referredBy: { type: String, default: null },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    default: "active",
    enum: ["active", "banned", "inactive"],
  },
});

userSchema.index({ email: 1 });
userSchema.index({ referralCode: 1 });

export default mongoose.model("User", userSchema);

const mongoose = require("mongoose");

const plans = ["basic", "silver", "gold", "premium", "platinum"];
const planSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      enum: plans,
      required: true,
    },
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
    },
    duration: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    amount: {
      type: Number,
      required: true,
    },
    created_at: {
      type: Date,
      default: Date.now(),
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Plan = mongoose.model("Plan", planSchema);
module.exports = Plan;

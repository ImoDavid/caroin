const mongoose = require("mongoose");
const Plan = require("./planModel");
const Verification = require("./verificationModel");
const Transaction = require("./transactionsModel");

const userSchema = new mongoose.Schema(
  {
    first_name: {
      type: String,
      required: true,
      min: 3,
      max: 100,
    },
    last_name: {
      type: String,
      required: true,
      min: 3,
      max: 100,
    },
    email: {
      type: String,
      isEmail: true,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      min: 6,
      max: 100,
    },
    password: {
      type: String,
      required: true,
      min: 6,
      max: 100,
    },
    phone: {
      type: String,
      required: true,
      max: 18,
    },
    user_name: {
      type: String,
      required: true,
      min: 3,
      max: 100,
    },
    country: {
      type: String,
      required: true,
      min: 3,
      max: 100,
    },
    address: {
      type: String,
      required: false,
      min: 3,
      max: 100,
    },
    bonus: {
      type: Number,
      required: false,
      default: 0,
    },
    date_of_birth: {
      type: Date,
      required: false,
    },
    is_verified: {
      type: Number,
      required: false,
      default: 0,
    },
    is_active: {
      type: Boolean,
      required: false,
      default: false,
    },
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "transaction",
      required: false,
    },
    active_plan: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Plan",
      required: false,
    },
    plan_expires_at: {
      type: Date,
      required: false,
    },
    
    verified_at: {
      type: Date,
      required: false,
    },
    created_at: {
      type: Date,
      default: Date.now(),
      required: true,
    },
    updated_at: {
      type: Date,
      default: Date.now(),
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const User = mongoose.model("User", userSchema);
module.exports = User;

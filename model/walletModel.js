const mongoose = require("mongoose");

const walletSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  balance: {
    type: Number,
    required: true,
    default: 0,
  },
  total_profit: {
    type: Number,
    required: true,
    default: 0
  },
  total_withdrawals: {
    type: Number,
    required: true,
    default: 0
  },
  total_deposits: {
    type: Number,
    required: true,
    default: 0
  },
});

const Wallet = mongoose.model("Wallet", walletSchema);
module.exports = Wallet;

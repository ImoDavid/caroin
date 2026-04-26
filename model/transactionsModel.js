const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
    },

    trx_id: {
      type: String,
      required: false,
    },
    amount: {
      type: Number,
      required: true,
    },
    trx_type: {
      type: String,
      enum: ["credit", "debit","transfer"],
      required: true,
    },
    trx_ref: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      required: true,
    },

    address: {
      type: String,
      required: false,
    },
    image: {
      type: String,
      required: false,
    },
    image_public_id: {
      type: String,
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

const Transaction = mongoose.model("Transaction", transactionSchema);
module.exports = Transaction;

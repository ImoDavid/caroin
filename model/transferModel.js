const mongoose = require("mongoose");

const transferSchema = new mongoose.Schema(
  {
    wallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
    },
    status: {
      type: String,
      enum: ["pending", "success", "failed"],
      required: true,
    },
    sender_id: {
      type: String,
      required: false,
    },
    sender_email: {
      type: String,
      required: false,
    },
    receiver_id: {
      type: String,
      required: false,
    },
    receiver_email: {
      type: String,
      required: false,
    },
    amount_in_view: {
      type: Number,
      required: true,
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

const Transfer = mongoose.model("Transfer", transferSchema);
module.exports = Transfer;

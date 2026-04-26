const mongoose = require("mongoose");

const winnersSchema = new mongoose.Schema(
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
    amount: {
      type: Number,
      required: true,
      default: 0,
    },
    image: {
      type: String,
      required: true,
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

const Winners = mongoose.model("winners", winnersSchema);
module.exports = Winners;

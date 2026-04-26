const mongoose = require("mongoose");

const statuses = ["not verified", "awaiting approval", "verified", "rejected"];
const verificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    status: {
      type: String,
      required: true,
      default: "not verified",
      enum: statuses,
    },

    id_thumbnail: {
      type: String,
      required: false,
    },
    id_public_id: {
      type: String,
      required: false,
    },
    passport_thumbnail: {
      type: String,
      required: false,
    },
    passport_public_id: {
      type: String,
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

const Verification = mongoose.model("Verification", verificationSchema);
module.exports = Verification;

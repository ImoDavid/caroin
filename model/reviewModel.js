const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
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
    review: {
      type: String,
      required: true,
      min: 3,
      max: 1000,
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
  },
);

const Review = mongoose.model('review', reviewSchema);
module.exports = Review;

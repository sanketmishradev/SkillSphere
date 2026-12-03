const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gig',
      required: true,
    },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    reviewedUser: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: true, // true kyunki hum check karenge ki gig complete hui thi ya nahi
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Review', reviewSchema);
const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema(
  {
    gig: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Gig',
      required: true,
      unique: true,
    },
    completionPercentage: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    logs: [
      {
        note: String,
        fileUrl: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    deadline: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Progress', progressSchema);
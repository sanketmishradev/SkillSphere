const mongoose = require('mongoose');

const gigSchema = new mongoose.Schema(
  {
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      default: 'General',
    },
    skillsRequired: [
      {
        type: String,
      },
    ],
    budget: {
      min: { type: Number, required: true },
      max: { type: Number, required: true },
    },
    milestones: [
      {
        title: String,
        amount: Number,
        dueDate: Date,
        status: {
          type: String,
          enum: ['pending', 'in-progress', 'completed'],
          default: 'pending',
        },
      },
    ],
    attachments: [
      {
        type: String, // file URLs (Cloudinary)
      },
    ],
    location: {
      type: String,
      default: 'Remote',
    },
    status: {
      type: String,
      enum: ['open', 'in-progress', 'completed', 'closed'],
      default: 'open',
    },
    invitedFreelancers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    applicants: [
      {
        freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        status: {
          type: String,
          enum: ['applied', 'shortlisted', 'rejected', 'accepted'],
          default: 'applied',
        },
        appliedAt: { type: Date, default: Date.now },
      },
    ],
    isApproved: {
      type: Boolean,
      default: true,
    },
        flagReason: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Gig', gigSchema);
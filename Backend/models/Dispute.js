const mongoose = require('mongoose');

const disputeSchema = new mongoose.Schema(
  {
    gig: { type: mongoose.Schema.Types.ObjectId, ref: 'Gig', required: true },
    raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    against: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, required: true },
    evidence: [{ type: String }], // Cloudinary file URLs
    status: {
      type: String,
      enum: ['open', 'under-review', 'resolved', 'rejected'],
      default: 'open',
    },
    resolutionNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Dispute', disputeSchema);
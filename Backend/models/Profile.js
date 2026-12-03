const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    bio: {
      type: String,
      default: '',
    },
    skills: [
      {
        name: { type: String },
        proficiency: {
          type: String,
          enum: ['Beginner', 'Intermediate', 'Expert'],
          default: 'Beginner',
        },
      },
    ],
    portfolio: [
      {
        title: String,
        imageUrl: String,
        link: String,
      },
    ],
    resumeUrl: {
      type: String,
      default: '',
    },
    certifications: [
      {
        title: String,
        issuedBy: String,
        year: Number,
      },
    ],
    workExperience: [
      {
        title: String,
        company: String,
        from: Date,
        to: Date,
        description: String,
      },
    ],
    hourlyRate: {
      type: Number,
      default: 0,
    },
    location: {
      type: String,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Profile', profileSchema);
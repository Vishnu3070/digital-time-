/**
 * models/Capsule.js
 * Mongoose schema for a Digital Time Capsule document.
 */

const mongoose = require('mongoose');

const CapsuleSchema = new mongoose.Schema({
  // The display title of the capsule
  title: {
    type: String,
    required: [true, 'A title is required.'],
    trim: true,
    maxlength: [120, 'Title cannot exceed 120 characters.'],
  },

  // The message body sealed inside
  message: {
    type: String,
    required: [true, 'A message is required.'],
    trim: true,
  },

  // Email address of the person who will receive the capsule
  recipientEmail: {
    type: String,
    required: [true, 'A recipient email address is required.'],
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address.'],
  },

  // The date/time when the capsule should be delivered
  unlockDate: {
    type: Date,
    required: [true, 'An unlock date is required.'],
  },

  // Whether the email has already been sent (prevents duplicate sends)
  issent: {
    type: Boolean,
    default: false,
  },

  // When the capsule was created
  createdAt: {
    type: Date,
    default: Date.now,
  },
  
  // Sender information for email delivery
  senderName: {
    type: String,
    trim: true,
    default: '',
  },
  senderEmail: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid sender email address.'],
  },
  senderBio: {
    type: String,
    trim: true,
    maxlength: [500, 'Bio cannot exceed 500 characters.'],
    default: '',
  },
  
  // Creator contact info (for reference)
  creatorEmail: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address.'],
  },
  creatorPhone: {
    type: String,
    trim: true,
    default: '',
  },
  
  // Delivery method
  deliveryMethod: {
    type: String,
    enum: ['email', 'whatsapp', 'both'],
    default: 'email',
  },
  
  // Recipient phone (for WhatsApp delivery)
  recipientPhone: {
    type: String,
    trim: true,
    default: '',
  },
  
  // Optional password protection
  password: {
    type: String,
    default: null,
  },
  
  // User ID (Firebase UID)
  userId: {
    type: String,
    default: null,
  },
});

// Index for efficient cron-job queries (unsent capsules whose time has arrived)
CapsuleSchema.index({ unlockDate: 1, issent: 1 });
CapsuleSchema.index({ userId: 1, createdAt: -1 }); // For fetching user's capsules

module.exports = mongoose.model('Capsule', CapsuleSchema);

const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    type: { type: String, enum: ['alert', 'info', 'success'], default: 'info' },
    isRead: { type: Boolean, default: false },
    data: { type: Object }, // Optional payload (e.g., pothole ID, coords)
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);

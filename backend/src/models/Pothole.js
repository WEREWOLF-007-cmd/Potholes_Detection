const mongoose = require('mongoose');

const potholeSchema = new mongoose.Schema(
  {
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high'],
      default: 'medium',
    },
    isVerified: { type: Boolean, default: false },
    reportCount: { type: Number, default: 1 },
    description: { type: String, trim: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    rideId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ride' },
    image: { type: String }, // Base64 data URI
    sensorData: {
      accelerometerZ: Number,
      gyroscopeX: Number,
      verticalAccelerationZ: Number,
      gyroscopeMagnitude: Number,
      speed: Number,
    },
  },
  { timestamps: true }
);

// Geospatial index for $nearSphere queries
potholeSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Pothole', potholeSchema);

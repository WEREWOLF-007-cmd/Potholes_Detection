const mongoose = require('mongoose');

const routePointSchema = new mongoose.Schema({
  latitude:  { type: Number, required: true },
  longitude: { type: Number, required: true },
  timestamp: { type: Number },
}, { _id: false });

const rideSchema = new mongoose.Schema(
  {
    user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    startTime:    { type: Date, required: true },
    endTime:      { type: Date, required: true },
    distance:     { type: Number, default: 0 },   // km
    duration:     { type: Number, default: 0 },   // seconds
    avgSpeed:     { type: Number, default: 0 },   // km/h
    maxSpeed:     { type: Number, default: 0 },   // km/h
    potholeCount: { type: Number, default: 0 },
    route:        { type: [routePointSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ride', rideSchema);

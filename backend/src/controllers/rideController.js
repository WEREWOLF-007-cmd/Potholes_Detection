const Ride = require('../models/Ride');
const User = require('../models/User');
const { validate, createRideSchema, getRideByIdSchema, idParamSchema } = require('../validators');

// POST /api/rides
exports.createRide = [
  validate(createRideSchema),
  async (req, res, next) => {
    try {
      const { startTime, endTime, distance, duration, avgSpeed, maxSpeed, potholeCount, route } = req.body;

      const ride = await Ride.create({
        user: req.user._id,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        distance: distance || 0,
        duration: duration || Math.round((new Date(endTime) - new Date(startTime)) / 1000),
        avgSpeed: avgSpeed || 0,
        maxSpeed: maxSpeed || 0,
        potholeCount: potholeCount || 0,
        route: route || [],
      });

      // Update user cumulative stats
      await User.findByIdAndUpdate(req.user._id, {
        $inc: {
          'stats.totalRides': 1,
          'stats.totalDistance': distance || 0,
        },
      });

      return res.status(201).json({ success: true, ride });
    } catch (error) {
      next(error);
    }
  },
];

// GET /api/rides
exports.getRides = async (req, res, next) => {
  try {
    const rides = await Ride.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .select('-route')   // exclude heavy route array from list view
      .lean();
    return res.status(200).json({ success: true, count: rides.length, rides });
  } catch (error) {
    next(error);
  }
};

// GET /api/rides/:id
exports.getRideById = [
  validate(getRideByIdSchema, 'params'),
  async (req, res, next) => {
    try {
      const ride = await Ride.findOne({ _id: req.params.id, user: req.user._id });
      if (!ride) return res.status(404).json({ success: false, message: 'Ride not found' });
      return res.status(200).json({ success: true, ride });
    } catch (error) {
      next(error);
    }
  },
];
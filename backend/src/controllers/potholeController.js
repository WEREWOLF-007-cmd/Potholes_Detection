const Pothole = require('../models/Pothole');
const { validate, createPotholeSchema, verifyPotholeSchema, getNearbySchema, idParamSchema } = require('../validators');

/** Normalise GeoJSON { coordinates: [lng, lat] } → { latitude, longitude } */
const normalise = (p) => ({
  ...p,
  location: {
    latitude: p.location.coordinates[1],
    longitude: p.location.coordinates[0],
  },
});

// GET /api/potholes/nearby?lat=&lng=&radius=
exports.getNearby = [
  validate(getNearbySchema, 'query'),
  async (req, res, next) => {
    try {
      const { lat, lng, radius = 2 } = req.query;
      const radiusInMeters = parseFloat(radius) * 1000;

      const potholes = await Pothole.find({
        location: {
          $nearSphere: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: radiusInMeters,
          },
        },
      }).limit(50).lean();

      return res.status(200).json({ success: true, count: potholes.length, potholes: potholes.map(normalise) });
    } catch (error) {
      next(error);
    }
  },
];

// GET /api/potholes - all verified potholes for map
exports.getAll = async (req, res, next) => {
  try {
    const potholes = await Pothole.find({ isVerified: true }).select('-sensorData').lean();
    return res.status(200).json({ success: true, count: potholes.length, potholes: potholes.map(normalise) });
  } catch (error) {
    next(error);
  }
};

// POST /api/potholes - create pothole report
exports.create = [
  validate(createPotholeSchema),
  async (req, res, next) => {
    try {
      const { latitude, longitude, severity, description, image, sensorData, rideId } = req.body;

      const pothole = await Pothole.create({
        location: { type: 'Point', coordinates: [longitude, latitude] },
        severity: severity || 'medium',
        description,
        image,
        sensorData,
        rideId,
        reportedBy: req.user?._id,
      });

      return res.status(201).json({ success: true, pothole });
    } catch (error) {
      next(error);
    }
  },
];

// PUT /api/potholes/verify/:id
exports.verify = [
  validate(verifyPotholeSchema, 'params'),
  async (req, res, next) => {
    try {
      const pothole = await Pothole.findByIdAndUpdate(
        req.params.id,
        { isVerified: true, $inc: { reportCount: 1 } },
        { new: true }
      );
      if (!pothole) return res.status(404).json({ success: false, message: 'Pothole not found' });
      return res.status(200).json({ success: true, pothole });
    } catch (error) {
      next(error);
    }
  },
];
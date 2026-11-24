const express = require('express');
const router = express.Router();
const { createRide, getRides, getRideById } = require('../controllers/rideController');
const { protect } = require('../middleware/authMiddleware');
const rateLimit = require('express-rate-limit');

// Rate limiter for ride endpoints
const rideLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 20, // 20 requests per minute per IP
  message: {
    success: false,
    message: 'Too many requests, please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(protect); // All ride routes require authentication
router.use(rideLimiter); // Apply rate limiting

router.post('/', createRide);
router.get('/', getRides);
router.get('/:id', getRideById);

module.exports = router;
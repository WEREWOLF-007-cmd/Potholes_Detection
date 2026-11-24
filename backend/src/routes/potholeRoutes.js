const express = require('express');
const router = express.Router();
const { getNearby, getAll, create, verify } = require('../controllers/potholeController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const rateLimit = require('express-rate-limit');

// Rate limiter for public pothole endpoints (prevent scraping)
const publicPotholeLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 30, // 30 requests per minute per IP
  message: {
    success: false,
    message: 'Too many requests, please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public routes (with rate limiting)
router.get('/nearby', publicPotholeLimiter, getNearby);   // For home screen
router.get('/', publicPotholeLimiter, getAll);             // For map view

// Protected routes
router.post('/', protect, create);                         // Create report
router.put('/verify/:id', protect, verify);                // Verify pothole

module.exports = router;
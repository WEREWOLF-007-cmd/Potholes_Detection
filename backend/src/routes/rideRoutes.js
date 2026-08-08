const express = require('express');
const router = express.Router();
const { createRide, getRides, getRideById } = require('../controllers/rideController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect); // all ride routes are authenticated
router.post('/',     createRide);
router.get('/',      getRides);
router.get('/:id',   getRideById);

module.exports = router;

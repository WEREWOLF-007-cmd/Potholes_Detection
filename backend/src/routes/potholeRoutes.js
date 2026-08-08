const express = require('express');
const router = express.Router();
const { getNearby, getAll, create, verify } = require('../controllers/potholeController');
const { protect } = require('../middleware/authMiddleware');

router.get('/nearby', getNearby);          // public - for home screen
router.get('/', getAll);                   // public - for map
router.post('/', protect, create);         // authenticated
router.put('/verify/:id', protect, verify); // authenticated

module.exports = router;

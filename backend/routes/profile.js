const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, incrementProfileViews } = require('../controllers/profileController');
const { protect } = require('../middleware/auth');

router.get('/:id', getProfile);
router.put('/', protect, updateProfile);
router.post('/:id/view', incrementProfileViews);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  sendRequest,
  getMyRequests,
  getMySentRequests,
  acceptRequest,
  rejectRequest,
  markAsViewed
} = require('../controllers/collaborationController');
const { protect } = require('../middleware/auth');

router.post('/', protect, sendRequest);
router.get('/requests', protect, getMyRequests);
router.get('/sent', protect, getMySentRequests);
router.put('/:id/accept', protect, acceptRequest);
router.put('/:id/reject', protect, rejectRequest);
router.put('/mark-viewed', protect, markAsViewed);

module.exports = router;

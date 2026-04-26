const express = require('express');
const router = express.Router();
const {
  createMeeting,
  getMyMeetings,
  getUpcomingMeetings,
  respondToMeeting,
  cancelMeeting,
  completeMeeting
} = require('../controllers/meetingController');
const { protect } = require('../middleware/auth');

router.post('/', protect, createMeeting);
router.get('/my-meetings', protect, getMyMeetings);
router.get('/upcoming', protect, getUpcomingMeetings);
router.put('/:id/respond', protect, respondToMeeting);
router.put('/:id/cancel', protect, cancelMeeting);
router.put('/:id/complete', protect, completeMeeting);

module.exports = router;

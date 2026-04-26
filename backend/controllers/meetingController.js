const Meeting = require('../models/Meeting');

exports.createMeeting = async (req, res) => {
  try {
    const { title, participant, startTime, endTime, agenda, location } = req.body;
    const organizer = req.user.id;

    const meeting = await Meeting.create({
      title,
      organizer,
      participant,
      startTime,
      endTime,
      agenda: agenda || '',
      location: location || 'Virtual'
    });

    res.status(201).json({ success: true, data: meeting });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMyMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [
        { organizer: req.user.id },
        { participant: req.user.id }
      ],
      status: { $ne: 'cancelled' }
    })
      .populate('organizer', 'name email role')
      .populate('participant', 'name email role')
      .sort({ startTime: 1 });

    res.json({ success: true, count: meetings.length, data: meetings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUpcomingMeetings = async (req, res) => {
  try {
    const meetings = await Meeting.find({
      $or: [
        { organizer: req.user.id },
        { participant: req.user.id }
      ],
      startTime: { $gt: new Date() },
      status: { $in: ['pending', 'accepted'] }
    })
      .populate('organizer', 'name email')
      .populate('participant', 'name email')
      .sort({ startTime: 1 });

    res.json({ success: true, count: meetings.length, data: meetings });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.respondToMeeting = async (req, res) => {
  try {
    const { status } = req.body;
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (meeting.participant.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    meeting.status = status;
    await meeting.save();

    res.json({ success: true, data: meeting });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancelMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (meeting.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only organizer can cancel' });
    }

    meeting.status = 'cancelled';
    await meeting.save();

    res.json({ success: true, message: 'Meeting cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.completeMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.id);

    if (!meeting) {
      return res.status(404).json({ message: 'Meeting not found' });
    }

    if (meeting.organizer.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Only organizer can complete' });
    }

    meeting.status = 'completed';
    await meeting.save();

    res.json({ success: true, message: 'Meeting completed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
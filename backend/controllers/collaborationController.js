const Collaboration = require('../models/Collaboration');
const User = require('../models/User');

// Send collaboration request
exports.sendRequest = async (req, res) => {
  try {
    const { to, message } = req.body;
    const from = req.user.id;

    if (from === to) {
      return res.status(400).json({ message: 'Cannot send request to yourself' });
    }

    const existing = await Collaboration.findOne({ from, to, status: 'pending' });
    if (existing) {
      return res.status(400).json({ message: 'Request already sent' });
    }

    const request = await Collaboration.create({ from, to, message });
    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get my pending requests (received)
exports.getMyRequests = async (req, res) => {
  try {
    const requests = await Collaboration.find({ to: req.user.id, status: 'pending' })
      .populate('from', 'name email role profile')
      .sort('-createdAt');
    res.json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get my sent requests
exports.getMySentRequests = async (req, res) => {
  try {
    const requests = await Collaboration.find({ from: req.user.id })
      .populate('to', 'name email role profile')
      .sort('-createdAt');
    res.json({ success: true, count: requests.length, data: requests });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Accept request
exports.acceptRequest = async (req, res) => {
  try {
    const request = await Collaboration.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    if (request.to.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    request.status = 'accepted';
    await request.save();

    // Add to connections
    await User.findByIdAndUpdate(request.from, {
      $addToSet: { 'stats.connections': request.to }
    });
    await User.findByIdAndUpdate(request.to, {
      $addToSet: { 'stats.connections': request.from }
    });

    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Reject request
exports.rejectRequest = async (req, res) => {
  try {
    const request = await Collaboration.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: 'Request not found' });
    }
    if (request.to.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    request.status = 'rejected';
    await request.save();
    res.json({ success: true, data: request });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Mark as viewed
exports.markAsViewed = async (req, res) => {
  try {
    await Collaboration.updateMany(
      { to: req.user.id, viewed: false },
      { viewed: true }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

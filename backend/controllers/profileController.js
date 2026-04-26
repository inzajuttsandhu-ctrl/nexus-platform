const User = require('../models/User');

exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const { profile, investorProfile } = req.body;
    const user = await User.findById(req.user.id);

    if (profile) user.profile = { ...user.profile, ...profile };
    if (user.role === 'investor' && investorProfile) {
      user.investorProfile = { ...user.investorProfile, ...investorProfile };
    }

    await user.save();
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.incrementProfileViews = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.params.id, {
      $inc: { 'stats.profileViews': 1 }
    });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

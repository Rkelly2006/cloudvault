const User = require('../models/User');

/** GET /api/users/me */
exports.getMe = async (req, res) => res.json({ success: true, user: req.user.toPublic() });

/** PATCH /api/users/me */
exports.updateMe = async (req, res, next) => {
  try {
    const allowed = ['name', 'avatar', 'preferences'];
    const update = {};
    for (const k of allowed) if (k in req.body) update[k] = req.body[k];
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    res.json({ success: true, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
};

/** POST /api/users/change-password */
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 6)
      return res.status(400).json({ success: false, message: 'New password too short' });

    const user = await User.findById(req.user._id).select('+password');
    const ok = await user.comparePassword(currentPassword);
    if (!ok) return res.status(401).json({ success: false, message: 'Current password incorrect' });

    user.password = newPassword;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
};

/** GET /api/users/search */
exports.searchUsers = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ success: true, users: [] });
    const users = await User.find({
      _id: { $ne: req.user._id },
      $or: [{ email: new RegExp(q, 'i') }, { name: new RegExp(q, 'i') }],
    })
      .limit(10)
      .select('name email avatar');
    res.json({ success: true, users });
  } catch (err) {
    next(err);
  }
};

const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const { signAccessToken, signResetToken, verifyResetToken } = require('../utils/tokenUtil');
const { sendPasswordResetEmail } = require('../services/emailService');

/** POST /api/auth/register */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists)
      return res.status(409).json({ success: false, message: 'Email already registered' });

    const user = await User.create({ name, email, password });
    const token = signAccessToken({ id: user._id, role: user.role });

    await ActivityLog.create({
      user: user._id,
      action: 'register',
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.status(201).json({ success: true, token, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
};

/** POST /api/auth/login */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (!user.isActive)
      return res.status(403).json({ success: false, message: 'Account is disabled' });

    const ok = await user.comparePassword(password);
    if (!ok) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    user.lastLoginAt = new Date();
    await user.save();

    await ActivityLog.create({
      user: user._id,
      action: 'login',
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    const token = signAccessToken({ id: user._id, role: user.role });
    res.json({ success: true, token, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
};

/** GET /api/auth/me */
exports.me = async (req, res) => {
  res.json({ success: true, user: req.user.toPublic() });
};

/** POST /api/auth/logout */
exports.logout = async (req, res, next) => {
  try {
    await ActivityLog.create({
      user: req.user._id,
      action: 'logout',
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });
    res.json({ success: true, message: 'Logged out' });
  } catch (err) {
    next(err);
  }
};

/** POST /api/auth/forgot-password */
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (user) {
      const token = signResetToken({ id: user._id });
      const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${token}`;
      await sendPasswordResetEmail(user, url);
    }
    res.json({ success: true, message: 'If an account exists, a reset email has been sent.' });
  } catch (err) {
    next(err);
  }
};

/** POST /api/auth/reset-password */
exports.resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const payload = verifyResetToken(token);
    const user = await User.findById(payload.id).select('+password');
    if (!user) return res.status(400).json({ success: false, message: 'Invalid token' });
    user.password = password;
    await user.save();
    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
};

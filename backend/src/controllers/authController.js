const crypto = require('crypto');
const User = require('../models/User');
const ActivityLog = require('../models/ActivityLog');
const { signAccessToken } = require('../utils/tokenUtil');
const { sendPasswordResetEmail } = require('../services/emailService');

const RESET_TOKEN_TTL_MS = 15 * 60 * 1000; // 15 minutes

/** SHA-256 hex of a raw reset token — what we persist and look up by. */
function hashResetToken(raw) {
  return crypto.createHash('sha256').update(raw).digest('hex');
}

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

    // Only do work when the account exists — but the response below is
    // identical either way, so the endpoint can't be used to probe which
    // emails are registered.
    if (user) {
      // Raw token travels in the emailed link; only its hash is stored.
      const rawToken = crypto.randomBytes(32).toString('hex');
      user.resetPasswordToken = hashResetToken(rawToken);
      user.resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MS);
      await user.save();

      const url = `${process.env.CLIENT_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;
      try {
        await sendPasswordResetEmail(user, url);
      } catch (mailErr) {
        // Don't leave a live token behind if the email never went out.
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();
        throw mailErr;
      }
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
    if (!token) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset link' });
    }

    // Match on the hash and require the expiry to still be in the future.
    const user = await User.findOne({
      resetPasswordToken: hashResetToken(token),
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset link' });
    }

    // The pre-save hook re-hashes the password. Clearing the token fields is
    // what invalidates the link — a second use finds no matching token.
    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    await ActivityLog.create({
      user: user._id,
      action: 'password_reset',
      ip: req.ip,
      userAgent: req.headers['user-agent'],
    });

    res.json({ success: true, message: 'Password updated' });
  } catch (err) {
    next(err);
  }
};

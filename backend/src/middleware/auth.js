const { verifyAccessToken } = require('../utils/tokenUtil');
const User = require('../models/User');

/**
 * Require a valid JWT. Attaches the user document (sans password) to req.user.
 */
async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ success: false, message: 'Not authenticated' });

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.id);
    if (!user || !user.isActive)
      return res.status(401).json({ success: false, message: 'User not found or disabled' });

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

/** Restrict to one or more roles. Usage: requireRole('admin') */
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated' });
    if (!roles.includes(req.user.role))
      return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    next();
  };
}

module.exports = { requireAuth, requireRole };

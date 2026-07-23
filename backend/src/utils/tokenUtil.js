const jwt = require('jsonwebtoken');

function signAccessToken(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_SECRET);
}

// Password-reset tokens are no longer JWTs — they're random crypto tokens whose
// SHA-256 hash is stored on the user record (see authController). This keeps
// only access-token helpers here.
module.exports = { signAccessToken, verifyAccessToken };

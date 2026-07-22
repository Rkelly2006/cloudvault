const crypto = require('crypto');

/** SHA-256 hash of a Buffer — used for duplicate detection. */
function sha256(buffer) {
  return crypto.createHash('sha256').update(buffer).digest('hex');
}

/** Short random token for share links / reset tokens. */
function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

module.exports = { sha256, randomToken };

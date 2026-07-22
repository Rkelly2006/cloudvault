const router = require('express').Router();
const auth = require('../controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const {
  registerValidator,
  loginValidator,
  forgotValidator,
  resetValidator,
} = require('../utils/validators');

/**
 * @openapi
 * tags: [{ name: Auth, description: Authentication endpoints }]
 */

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       201: { description: Created }
 */
router.post('/register', authLimiter, registerValidator, validate, auth.register);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Log in and receive a JWT
 */
router.post('/login', authLimiter, loginValidator, validate, auth.login);

router.get('/me', requireAuth, auth.me);
router.post('/logout', requireAuth, auth.logout);
router.post('/forgot-password', authLimiter, forgotValidator, validate, auth.forgotPassword);
router.post('/reset-password', authLimiter, resetValidator, validate, auth.resetPassword);

module.exports = router;

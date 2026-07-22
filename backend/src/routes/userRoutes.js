const router = require('express').Router();
const c = require('../controllers/userController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/me', c.getMe);
router.patch('/me', c.updateMe);
router.post('/change-password', c.changePassword);
router.get('/search', c.searchUsers);

module.exports = router;

const router = require('express').Router();
const c = require('../controllers/notificationController');
const { requireAuth } = require('../middleware/auth');

router.use(requireAuth);

router.get('/', c.listNotifications);
router.post('/read-all', c.markAllRead);
router.patch('/:id/read', c.markRead);
router.delete('/:id', c.removeNotification);

module.exports = router;

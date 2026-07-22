const router = require('express').Router();
const c = require('../controllers/shareController');
const { requireAuth } = require('../middleware/auth');

// Public route — no auth required to view a public-linked share
router.get('/public/:token', c.getPublicShare);

router.use(requireAuth);

router.post('/', c.createShare);
router.get('/mine', c.listMyShares);
router.get('/shared-with-me', c.listSharedWithMe);
router.patch('/:id', c.updateShare);
router.delete('/:id', c.revokeShare);

module.exports = router;

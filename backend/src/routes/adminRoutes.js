const router = require('express').Router();
const c = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');

router.use(requireAuth, requireRole('admin'));

router.get('/overview', c.overview);
router.get('/users', c.listUsers);
router.patch('/users/:id', c.updateUser);
router.delete('/users/:id', c.deleteUser);
router.get('/files', c.listAllFiles);
router.get('/activity', c.listActivity);

module.exports = router;

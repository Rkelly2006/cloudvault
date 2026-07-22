const router = require('express').Router();
const c = require('../controllers/folderController');
const { requireAuth } = require('../middleware/auth');
const { objectIdParam } = require('../utils/validators');
const validate = require('../middleware/validate');

router.use(requireAuth);

router.post('/', c.createFolder);
router.get('/', c.listFolders);
router.get('/:id', objectIdParam(), validate, c.getFolder);
router.patch('/:id', objectIdParam(), validate, c.updateFolder);
router.delete('/:id', objectIdParam(), validate, c.deleteFolder);

module.exports = router;

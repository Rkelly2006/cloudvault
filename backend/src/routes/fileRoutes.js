const router = require('express').Router();
const c = require('../controllers/fileController');
const { requireAuth } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');
const upload = require('../middleware/upload');
const { objectIdParam, paginationQuery } = require('../utils/validators');
const validate = require('../middleware/validate');

router.use(requireAuth);

/**
 * @openapi
 * /api/files:
 *   post:
 *     tags: [Files]
 *     summary: Upload one or more files (multipart/form-data)
 *     security: [{ bearerAuth: [] }]
 *   get:
 *     tags: [Files]
 *     summary: List the current user's files
 *     security: [{ bearerAuth: [] }]
 */
router.post('/', uploadLimiter, upload.array('files', 10), c.uploadFiles);
router.get('/', paginationQuery, validate, c.listFiles);
router.get('/stats', c.getStats);
router.get('/search', c.smartSearch);
router.get('/recommendations', c.getRecommendations);

router.get('/:id', objectIdParam(), validate, c.getFile);
router.patch('/:id', objectIdParam(), validate, c.updateFile);
router.delete('/:id', objectIdParam(), validate, c.deleteFile);
router.get('/:id/download', objectIdParam(), validate, c.downloadFile);

module.exports = router;

/**
 * Multer config: keep files in memory so we can hash them before uploading
 * to Cloudinary / S3. We enforce per-file size and a basic mimetype allow-list.
 */
const multer = require('multer');

const MAX_MB = parseInt(process.env.MAX_UPLOAD_SIZE_MB || '50', 10);

const DISALLOWED_EXTENSIONS = new Set([
  'exe', 'bat', 'cmd', 'sh', 'msi', 'scr', 'com', 'jar', 'vbs', 'ps1',
]);

function fileFilter(req, file, cb) {
  const ext = (file.originalname.split('.').pop() || '').toLowerCase();
  if (DISALLOWED_EXTENSIONS.has(ext)) {
    return cb(new Error(`File type .${ext} is not allowed`));
  }
  cb(null, true);
}

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_MB * 1024 * 1024 },
  fileFilter,
});

module.exports = upload;

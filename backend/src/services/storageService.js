/**
 * Storage abstraction. Swap providers via STORAGE_PROVIDER env var.
 * Each provider exports: upload(buffer, opts) → { url, key, thumbnailUrl } and remove(key).
 *
 * We keep this synchronous-looking by deferring provider client construction
 * to first-use so the app boots even if (e.g.) AWS creds aren't configured.
 */
const path = require('path');
const fs = require('fs/promises');
const cloudinary = require('../config/cloudinary');
const logger = require('../utils/logger');

const PROVIDER = (process.env.STORAGE_PROVIDER || 'cloudinary').toLowerCase();

// ---------- Cloudinary ----------
async function cloudinaryUpload(buffer, { filename, mimeType, folder }) {
  const resourceType =
    mimeType?.startsWith('image/') ? 'image' :
    mimeType?.startsWith('video/') ? 'video' : 'raw';

  const targetFolder = `${process.env.CLOUDINARY_FOLDER || 'cloud-storage'}${folder ? '/' + folder : ''}`;

  // upload_stream returns a Promise via wrapper
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: targetFolder,
        resource_type: resourceType,
        public_id: `${Date.now()}-${path.parse(filename).name}`.slice(0, 100),
        use_filename: true,
        unique_filename: true,
      },
      (err, result) => {
        if (err) return reject(err);
        // Build a thumbnail for images
        const thumbnailUrl = resourceType === 'image'
          ? cloudinary.url(result.public_id, { width: 320, height: 240, crop: 'fill', secure: true })
          : '';
        resolve({
          url: result.secure_url,
          key: result.public_id,
          thumbnailUrl,
          resourceType,
        });
      }
    );
    stream.end(buffer);
  });
}

async function cloudinaryRemove(key, resourceType = 'image') {
  try {
    await cloudinary.uploader.destroy(key, { resource_type: resourceType });
  } catch (err) {
    logger.warn('Cloudinary remove failed: ' + err.message);
  }
}

// ---------- Local (dev fallback) ----------
async function localUpload(buffer, { filename }) {
  const dir = path.join(__dirname, '..', '..', 'uploads');
  await fs.mkdir(dir, { recursive: true });
  const safe = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const full = path.join(dir, safe);
  await fs.writeFile(full, buffer);
  return {
    url: `/static/${safe}`,
    key: safe,
    thumbnailUrl: '',
    resourceType: 'raw',
  };
}

async function localRemove(key) {
  const dir = path.join(__dirname, '..', '..', 'uploads');
  try {
    await fs.unlink(path.join(dir, key));
  } catch (err) {
    logger.warn('Local remove failed: ' + err.message);
  }
}

// ---------- S3 (stub — only loaded when configured) ----------
let s3Client;
async function s3Upload(buffer, { filename, mimeType }) {
  if (!s3Client) {
    const { S3Client } = require('@aws-sdk/client-s3');
    s3Client = new S3Client({ region: process.env.AWS_REGION });
  }
  const { PutObjectCommand } = require('@aws-sdk/client-s3');
  const key = `${Date.now()}-${filename}`;
  await s3Client.send(
    new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: mimeType,
    })
  );
  const url = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${encodeURIComponent(key)}`;
  return { url, key, thumbnailUrl: '', resourceType: 'raw' };
}

async function s3Remove(key) {
  if (!s3Client) return;
  const { DeleteObjectCommand } = require('@aws-sdk/client-s3');
  await s3Client.send(
    new DeleteObjectCommand({ Bucket: process.env.AWS_S3_BUCKET, Key: key })
  );
}

// ---------- Public API ----------
async function upload(buffer, opts) {
  switch (PROVIDER) {
    case 's3':
      return s3Upload(buffer, opts);
    case 'local':
      return localUpload(buffer, opts);
    case 'cloudinary':
    default:
      return cloudinaryUpload(buffer, opts);
  }
}

async function remove(key, resourceType) {
  switch (PROVIDER) {
    case 's3':
      return s3Remove(key);
    case 'local':
      return localRemove(key);
    case 'cloudinary':
    default:
      return cloudinaryRemove(key, resourceType);
  }
}

module.exports = { upload, remove, provider: PROVIDER };

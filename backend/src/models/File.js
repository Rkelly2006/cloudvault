const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    folder: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null, index: true },

    name: { type: String, required: true, trim: true },
    originalName: { type: String, required: true },
    mimeType: { type: String, required: true },
    sizeBytes: { type: Number, required: true },

    provider: { type: String, enum: ['cloudinary', 's3', 'local'], required: true },
    storageKey: { type: String, required: true },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },

    category: {
      type: String,
      enum: ['image', 'video', 'document', 'pdf', 'audio', 'archive', 'code', 'other'],
      default: 'other',
      index: true,
    },
    hash: { type: String, index: true },
    tags: [{ type: String, lowercase: true, trim: true }],
    extractedText: { type: String, default: '' },
    mlMetadata: { type: mongoose.Schema.Types.Mixed, default: {} },

    views: { type: Number, default: 0 },
    downloads: { type: Number, default: 0 },

    isStarred: { type: Boolean, default: false },
    isTrashed: { type: Boolean, default: false },
    trashedAt: { type: Date },
  },
  { timestamps: true }
);

fileSchema.index({ name: 'text', tags: 'text', extractedText: 'text' });
fileSchema.index({ owner: 1, isTrashed: 1, createdAt: -1 });
fileSchema.index({ owner: 1, hash: 1 });

module.exports = mongoose.model('File', fileSchema);

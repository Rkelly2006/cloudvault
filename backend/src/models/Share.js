const mongoose = require('mongoose');

const shareSchema = new mongoose.Schema(
  {
    file: { type: mongoose.Schema.Types.ObjectId, ref: 'File', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },

    sharedWith: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    sharedWithEmail: { type: String, default: '' },

    permission: {
      type: String,
      enum: ['view', 'download', 'edit'],
      default: 'view',
    },

    isPublic: { type: Boolean, default: false },
    publicToken: { type: String, index: true, unique: true, sparse: true },
    password: { type: String, default: null },
    expiresAt: { type: Date, default: null },

    accessCount: { type: Number, default: 0 },
    lastAccessedAt: { type: Date },
  },
  { timestamps: true }
);

shareSchema.index({ owner: 1, file: 1, sharedWith: 1 });

module.exports = mongoose.model('Share', shareSchema);

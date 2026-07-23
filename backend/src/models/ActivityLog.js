const mongoose = require('mongoose');

const activityLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true },
    action: {
      type: String,
      enum: [
        'login',
        'logout',
        'register',
        'password_reset',
        'upload',
        'download',
        'delete',
        'rename',
        'move',
        'share',
        'unshare',
        'folder_create',
        'folder_delete',
        'admin_action',
      ],
      required: true,
    },
    target: { type: String, default: '' },
    targetId: { type: mongoose.Schema.Types.ObjectId },
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

activityLogSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model('ActivityLog', activityLogSchema);

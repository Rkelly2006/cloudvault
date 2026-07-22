const mongoose = require('mongoose');

const folderSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder', default: null, index: true },
    color: { type: String, default: '#6366f1' },
    isStarred: { type: Boolean, default: false },
    isTrashed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

folderSchema.index({ owner: 1, parent: 1, name: 1 });

module.exports = mongoose.model('Folder', folderSchema);

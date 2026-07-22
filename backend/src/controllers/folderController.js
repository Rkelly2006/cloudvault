const Folder = require('../models/Folder');
const File = require('../models/File');
const ActivityLog = require('../models/ActivityLog');

/** POST /api/folders */
exports.createFolder = async (req, res, next) => {
  try {
    const { name, parent = null, color } = req.body;
    if (!name?.trim()) return res.status(400).json({ success: false, message: 'Name required' });

    if (parent) {
      const p = await Folder.findOne({ _id: parent, owner: req.user._id });
      if (!p) return res.status(404).json({ success: false, message: 'Parent not found' });
    }

    const folder = await Folder.create({
      owner: req.user._id,
      name: name.trim(),
      parent,
      color,
    });

    await ActivityLog.create({
      user: req.user._id,
      action: 'folder_create',
      target: folder.name,
      targetId: folder._id,
      ip: req.ip,
    });

    res.status(201).json({ success: true, folder });
  } catch (err) {
    next(err);
  }
};

/** GET /api/folders */
exports.listFolders = async (req, res, next) => {
  try {
    const parent = req.query.parent === 'null' || !req.query.parent ? null : req.query.parent;
    const folders = await Folder.find({
      owner: req.user._id,
      parent,
      isTrashed: false,
    }).sort('name');
    res.json({ success: true, folders });
  } catch (err) {
    next(err);
  }
};

/** GET /api/folders/:id */
exports.getFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id });
    if (!folder) return res.status(404).json({ success: false, message: 'Folder not found' });

    const trail = [];
    let current = folder;
    while (current) {
      trail.unshift({ _id: current._id, name: current.name });
      if (!current.parent) break;
      current = await Folder.findById(current.parent);
    }

    res.json({ success: true, folder, breadcrumb: trail });
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/folders/:id */
exports.updateFolder = async (req, res, next) => {
  try {
    const allowed = ['name', 'parent', 'color', 'isStarred', 'isTrashed'];
    const update = {};
    for (const k of allowed) if (k in req.body) update[k] = req.body[k];

    const folder = await Folder.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      update,
      { new: true }
    );
    if (!folder) return res.status(404).json({ success: false, message: 'Folder not found' });
    res.json({ success: true, folder });
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/folders/:id */
exports.deleteFolder = async (req, res, next) => {
  try {
    const folder = await Folder.findOne({ _id: req.params.id, owner: req.user._id });
    if (!folder) return res.status(404).json({ success: false, message: 'Folder not found' });

    folder.isTrashed = true;
    await folder.save();

    await File.updateMany(
      { folder: folder._id, owner: req.user._id },
      { isTrashed: true, trashedAt: new Date() }
    );

    await ActivityLog.create({
      user: req.user._id,
      action: 'folder_delete',
      target: folder.name,
      targetId: folder._id,
      ip: req.ip,
    });

    res.json({ success: true, message: 'Folder moved to trash' });
  } catch (err) {
    next(err);
  }
};

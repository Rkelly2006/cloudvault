const mongoose = require('mongoose');
const File = require('../models/File');
const Folder = require('../models/Folder');
const Share = require('../models/Share');
const ActivityLog = require('../models/ActivityLog');
const User = require('../models/User');
const storage = require('../services/storageService');
const mlService = require('../services/mlService');
const { sha256 } = require('../utils/hashUtil');
const { emitToUser } = require('../sockets');

/** POST /api/files */
exports.uploadFiles = async (req, res, next) => {
  try {
    const files = req.files || (req.file ? [req.file] : []);
    if (!files.length)
      return res.status(400).json({ success: false, message: 'No file uploaded' });

    const folderId = req.body.folderId || null;
    if (folderId) {
      const folder = await Folder.findOne({ _id: folderId, owner: req.user._id });
      if (!folder) return res.status(404).json({ success: false, message: 'Folder not found' });
    }

    const totalIncoming = files.reduce((s, f) => s + f.size, 0);
    if (req.user.storageUsedBytes + totalIncoming > req.user.storageQuotaBytes) {
      return res.status(413).json({ success: false, message: 'Storage quota exceeded' });
    }

    const saved = [];
    for (const f of files) {
      const hash = sha256(f.buffer);

      const duplicate = await File.findOne({
        owner: req.user._id,
        hash,
        isTrashed: false,
      });
      if (duplicate) {
        saved.push({ file: duplicate, duplicate: true });
        continue;
      }

      const uploaded = await storage.upload(f.buffer, {
        filename: f.originalname,
        mimeType: f.mimetype,
      });

      const ml = await mlService.classifyFile({
        buffer: f.buffer,
        filename: f.originalname,
        mimeType: f.mimetype,
      });

      const doc = await File.create({
        owner: req.user._id,
        folder: folderId,
        name: f.originalname,
        originalName: f.originalname,
        mimeType: f.mimetype,
        sizeBytes: f.size,
        provider: storage.provider,
        storageKey: uploaded.key,
        url: uploaded.url,
        thumbnailUrl: uploaded.thumbnailUrl || '',
        hash,
        category: ml.category,
        tags: ml.tags,
        extractedText: ml.extractedText,
        mlMetadata: ml.meta,
      });

      await User.findByIdAndUpdate(req.user._id, { $inc: { storageUsedBytes: f.size } });

      await ActivityLog.create({
        user: req.user._id,
        action: 'upload',
        target: f.originalname,
        targetId: doc._id,
        meta: { size: f.size, category: ml.category },
        ip: req.ip,
      });
      emitToUser(req.user._id.toString(), 'file:uploaded', doc);

      saved.push({ file: doc, duplicate: false });
    }

    res.status(201).json({ success: true, results: saved });
  } catch (err) {
    next(err);
  }
};

/** GET /api/files */
exports.listFiles = async (req, res, next) => {
  try {
    const {
      folderId = null,
      category,
      search,
      starred,
      trashed = 'false',
      page = 1,
      limit = 24,
      sort = '-createdAt',
    } = req.query;

    const filter = {
      owner: req.user._id,
      isTrashed: trashed === 'true',
    };
    if (folderId === 'null' || folderId === null) filter.folder = null;
    else if (folderId) filter.folder = folderId;

    if (category) filter.category = category;
    if (starred === 'true') filter.isStarred = true;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { tags: new RegExp(search, 'i') },
        { extractedText: new RegExp(search, 'i') },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      File.find(filter).sort(sort).skip(skip).limit(Number(limit)),
      File.countDocuments(filter),
    ]);

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      items,
    });
  } catch (err) {
    next(err);
  }
};

/** GET /api/files/:id */
exports.getFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    file.views += 1;
    await file.save();
    res.json({ success: true, file });
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/files/:id */
exports.updateFile = async (req, res, next) => {
  try {
    const allowed = ['name', 'folder', 'isStarred', 'isTrashed', 'tags'];
    const update = {};
    for (const k of allowed) if (k in req.body) update[k] = req.body[k];

    const file = await File.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      update,
      { new: true }
    );
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });

    await ActivityLog.create({
      user: req.user._id,
      action: update.name ? 'rename' : update.folder !== undefined ? 'move' : 'rename',
      target: file.name,
      targetId: file._id,
      ip: req.ip,
    });

    emitToUser(req.user._id.toString(), 'file:updated', file);
    res.json({ success: true, file });
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/files/:id */
exports.deleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });

    const hard = req.query.hard === 'true';
    if (hard) {
      await storage.remove(file.storageKey, file.mimeType?.startsWith('image/') ? 'image' : 'raw');
      await File.deleteOne({ _id: file._id });
      await Share.deleteMany({ file: file._id });
      await User.findByIdAndUpdate(req.user._id, { $inc: { storageUsedBytes: -file.sizeBytes } });
    } else {
      file.isTrashed = true;
      file.trashedAt = new Date();
      await file.save();
    }

    await ActivityLog.create({
      user: req.user._id,
      action: 'delete',
      target: file.name,
      targetId: file._id,
      meta: { hard },
      ip: req.ip,
    });

    emitToUser(req.user._id.toString(), 'file:deleted', { id: file._id, hard });
    res.json({ success: true, message: hard ? 'Permanently deleted' : 'Moved to trash' });
  } catch (err) {
    next(err);
  }
};

/** GET /api/files/:id/download */
exports.downloadFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });
    file.downloads += 1;
    await file.save();

    await ActivityLog.create({
      user: req.user._id,
      action: 'download',
      target: file.name,
      targetId: file._id,
      ip: req.ip,
    });

    res.json({ success: true, url: file.url });
  } catch (err) {
    next(err);
  }
};

/** GET /api/files/recommendations */
exports.getRecommendations = async (req, res, next) => {
  try {
    const recent = await File.find({ owner: req.user._id, isTrashed: false })
      .sort('-updatedAt')
      .limit(10)
      .select('_id name category tags');

    const categoryCount = {};
    recent.forEach((f) => (categoryCount[f.category] = (categoryCount[f.category] || 0) + 1));
    const topCategory = Object.entries(categoryCount).sort((a, b) => b[1] - a[1])[0]?.[0];

    const sameCategory = topCategory
      ? await File.find({
          owner: req.user._id,
          isTrashed: false,
          category: topCategory,
          _id: { $nin: recent.map((r) => r._id) },
        })
          .sort('-createdAt')
          .limit(6)
      : [];

    const sharedWithMe = await Share.find({ sharedWith: req.user._id })
      .populate('file')
      .sort('-createdAt')
      .limit(6);

    const mlRecs = await mlService.recommend(
      req.user._id.toString(),
      recent.map((r) => ({ id: r._id, name: r.name, category: r.category, tags: r.tags }))
    );

    res.json({
      success: true,
      recent,
      sameCategory,
      sharedWithMe: sharedWithMe.map((s) => s.file).filter(Boolean),
      mlRecommendations: mlRecs,
      topCategory,
    });
  } catch (err) {
    next(err);
  }
};

/** GET /api/files/search */
exports.smartSearch = async (req, res, next) => {
  try {
    const q = (req.query.q || '').trim();
    if (!q) return res.json({ success: true, items: [] });

    // Primary: MongoDB full-text index over name, tags, extractedText
    // (tokenised, so multi-word content queries match). Falls back to a
    // regex scan if the text search yields nothing.
    let candidates = await File.find(
      { owner: req.user._id, isTrashed: false, $text: { $search: q } },
      { score: { $meta: 'textScore' } }
    )
      .sort({ score: { $meta: 'textScore' } })
      .limit(50);

    if (candidates.length === 0) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      candidates = await File.find({
        owner: req.user._id,
        isTrashed: false,
        $or: [{ name: rx }, { tags: rx }, { extractedText: rx }],
      }).limit(50);
    }

    if (candidates.length === 0) return res.json({ success: true, items: [] });

    const ranked = await mlService.semanticSearch(
      q,
      candidates.map((c) => ({
        id: c._id.toString(),
        text: `${c.name} ${c.tags.join(' ')} ${c.extractedText}`,
      }))
    );
    const byId = new Map(candidates.map((c) => [c._id.toString(), c]));
    const ordered =
      Array.isArray(ranked) && ranked.length
        ? ranked.map((r) => byId.get(r.id || r)).filter(Boolean)
        : candidates;

    res.json({ success: true, items: ordered });
  } catch (err) {
    next(err);
  }
};

/** GET /api/files/stats */
exports.getStats = async (req, res, next) => {
  try {
    const ownerId = new mongoose.Types.ObjectId(req.user._id);
    const [totals, byCategory, recent] = await Promise.all([
      File.aggregate([
        { $match: { owner: ownerId, isTrashed: false } },
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            size: { $sum: '$sizeBytes' },
            views: { $sum: '$views' },
            downloads: { $sum: '$downloads' },
          },
        },
      ]),
      File.aggregate([
        { $match: { owner: ownerId, isTrashed: false } },
        { $group: { _id: '$category', count: { $sum: 1 }, size: { $sum: '$sizeBytes' } } },
      ]),
      File.find({ owner: ownerId, isTrashed: false })
        .sort('-createdAt')
        .limit(5)
        .select('name category sizeBytes thumbnailUrl createdAt'),
    ]);

    const sharedCount = await Share.countDocuments({ owner: ownerId });
    const sharedWithMeCount = await Share.countDocuments({ sharedWith: ownerId });

    res.json({
      success: true,
      stats: {
        totalFiles: totals[0]?.count || 0,
        storageUsed: totals[0]?.size || 0,
        storageQuota: req.user.storageQuotaBytes,
        totalViews: totals[0]?.views || 0,
        totalDownloads: totals[0]?.downloads || 0,
        sharedCount,
        sharedWithMeCount,
        byCategory,
        recent,
      },
    });
  } catch (err) {
    next(err);
  }
};

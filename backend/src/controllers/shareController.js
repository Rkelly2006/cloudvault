const Share = require('../models/Share');
const File = require('../models/File');
const User = require('../models/User');
const Notification = require('../models/Notification');
const ActivityLog = require('../models/ActivityLog');
const { randomToken } = require('../utils/hashUtil');
const { sendShareEmail } = require('../services/emailService');
const { emitToUser } = require('../sockets');

/** POST /api/shares */
exports.createShare = async (req, res, next) => {
  try {
    const { fileId, email, permission = 'view', isPublic = false, expiresInDays } = req.body;
    const file = await File.findOne({ _id: fileId, owner: req.user._id });
    if (!file) return res.status(404).json({ success: false, message: 'File not found' });

    const shareData = {
      file: file._id,
      owner: req.user._id,
      permission,
    };

    if (isPublic) {
      shareData.isPublic = true;
      shareData.publicToken = randomToken(20);
    } else {
      if (!email)
        return res.status(400).json({ success: false, message: 'Email or isPublic required' });
      const target = await User.findOne({ email });
      shareData.sharedWith = target ? target._id : null;
      shareData.sharedWithEmail = email;
    }

    if (expiresInDays) {
      shareData.expiresAt = new Date(Date.now() + expiresInDays * 24 * 60 * 60 * 1000);
    }

    const share = await Share.create(shareData);

    if (!isPublic && shareData.sharedWith) {
      await Notification.create({
        user: shareData.sharedWith,
        type: 'share',
        title: `${req.user.name} shared a file with you`,
        message: file.name,
        link: `/shared/${share._id}`,
        meta: { fileId: file._id, shareId: share._id },
      });
      emitToUser(shareData.sharedWith.toString(), 'notification:new', {
        title: `${req.user.name} shared a file with you`,
        message: file.name,
        link: `/shared/${share._id}`,
      });
    }

    if (!isPublic && email) {
      const link = `${process.env.CLIENT_URL || 'http://localhost:5173'}/shared/${share._id}`;
      await sendShareEmail(email, req.user.name, file.name, link);
    }

    await ActivityLog.create({
      user: req.user._id,
      action: 'share',
      target: file.name,
      targetId: file._id,
      meta: { permission, isPublic, email },
      ip: req.ip,
    });

    res.status(201).json({ success: true, share });
  } catch (err) {
    next(err);
  }
};

/** GET /api/shares/mine */
exports.listMyShares = async (req, res, next) => {
  try {
    const shares = await Share.find({ owner: req.user._id })
      .populate('file', 'name category sizeBytes thumbnailUrl url')
      .populate('sharedWith', 'name email avatar')
      .sort('-createdAt');
    res.json({ success: true, shares });
  } catch (err) {
    next(err);
  }
};

/** GET /api/shares/shared-with-me */
exports.listSharedWithMe = async (req, res, next) => {
  try {
    const shares = await Share.find({ sharedWith: req.user._id })
      .populate('file')
      .populate('owner', 'name email avatar')
      .sort('-createdAt');
    res.json({ success: true, shares });
  } catch (err) {
    next(err);
  }
};

/** GET /api/shares/public/:token */
exports.getPublicShare = async (req, res, next) => {
  try {
    const share = await Share.findOne({ publicToken: req.params.token, isPublic: true })
      .populate('file')
      .populate('owner', 'name email');
    if (!share) return res.status(404).json({ success: false, message: 'Share not found' });
    if (share.expiresAt && share.expiresAt < new Date())
      return res.status(410).json({ success: false, message: 'Share link expired' });

    share.accessCount += 1;
    share.lastAccessedAt = new Date();
    await share.save();

    res.json({ success: true, share });
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/shares/:id */
exports.updateShare = async (req, res, next) => {
  try {
    const allowed = ['permission', 'isPublic', 'expiresAt'];
    const update = {};
    for (const k of allowed) if (k in req.body) update[k] = req.body[k];

    const share = await Share.findOneAndUpdate(
      { _id: req.params.id, owner: req.user._id },
      update,
      { new: true }
    );
    if (!share) return res.status(404).json({ success: false, message: 'Share not found' });
    res.json({ success: true, share });
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/shares/:id */
exports.revokeShare = async (req, res, next) => {
  try {
    const share = await Share.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
    if (!share) return res.status(404).json({ success: false, message: 'Share not found' });

    await ActivityLog.create({
      user: req.user._id,
      action: 'unshare',
      target: share.file.toString(),
      targetId: share.file,
      ip: req.ip,
    });

    res.json({ success: true, message: 'Share revoked' });
  } catch (err) {
    next(err);
  }
};

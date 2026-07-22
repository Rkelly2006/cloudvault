const User = require('../models/User');
const File = require('../models/File');
const Share = require('../models/Share');
const ActivityLog = require('../models/ActivityLog');

/** GET /api/admin/overview */
exports.overview = async (req, res, next) => {
  try {
    const [users, files, shares, totalStorage, recentActivity, byCategory, signupsByDay] =
      await Promise.all([
        User.countDocuments(),
        File.countDocuments({ isTrashed: false }),
        Share.countDocuments(),
        File.aggregate([
          { $match: { isTrashed: false } },
          { $group: { _id: null, total: { $sum: '$sizeBytes' } } },
        ]),
        ActivityLog.find().sort('-createdAt').limit(20).populate('user', 'name email'),
        File.aggregate([
          { $match: { isTrashed: false } },
          { $group: { _id: '$category', count: { $sum: 1 }, size: { $sum: '$sizeBytes' } } },
          { $sort: { count: -1 } },
        ]),
        User.aggregate([
          {
            $group: {
              _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          { $limit: 30 },
        ]),
      ]);

    res.json({
      success: true,
      stats: {
        users,
        files,
        shares,
        totalStorage: totalStorage[0]?.total || 0,
        recentActivity,
        byCategory,
        signupsByDay,
      },
    });
  } catch (err) {
    next(err);
  }
};

/** GET /api/admin/users */
exports.listUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const filter = search
      ? { $or: [{ name: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }] }
      : {};
    const [items, total] = await Promise.all([
      User.find(filter).sort('-createdAt').skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);
    res.json({ success: true, items: items.map((u) => u.toPublic()), total });
  } catch (err) {
    next(err);
  }
};

/** PATCH /api/admin/users/:id */
exports.updateUser = async (req, res, next) => {
  try {
    const allowed = ['role', 'isActive', 'storageQuotaBytes'];
    const update = {};
    for (const k of allowed) if (k in req.body) update[k] = req.body[k];
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    await ActivityLog.create({
      user: req.user._id,
      action: 'admin_action',
      target: user.email,
      targetId: user._id,
      meta: update,
      ip: req.ip,
    });

    res.json({ success: true, user: user.toPublic() });
  } catch (err) {
    next(err);
  }
};

/** DELETE /api/admin/users/:id */
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    await File.deleteMany({ owner: user._id });
    await Share.deleteMany({ owner: user._id });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
};

/** GET /api/admin/files */
exports.listAllFiles = async (req, res, next) => {
  try {
    const { page = 1, limit = 30 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      File.find().sort('-createdAt').skip(skip).limit(Number(limit)).populate('owner', 'name email'),
      File.countDocuments(),
    ]);
    res.json({ success: true, items, total });
  } catch (err) {
    next(err);
  }
};

/** GET /api/admin/activity */
exports.listActivity = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      ActivityLog.find()
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .populate('user', 'name email'),
      ActivityLog.countDocuments(),
    ]);
    res.json({ success: true, items, total });
  } catch (err) {
    next(err);
  }
};

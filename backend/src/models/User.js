const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, minlength: 6, select: false, required: true },
    avatar: { type: String, default: '' },
    role: { type: String, enum: ['user', 'admin'], default: 'user', index: true },
    storageQuotaBytes: {
      type: Number,
      default: () => (parseInt(process.env.DEFAULT_USER_QUOTA_MB || '2048', 10) * 1024 * 1024),
    },
    storageUsedBytes: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    lastLoginAt: { type: Date },
    // Password reset: we store only the SHA-256 hash of the token, never the
    // raw value that's emailed. Both are cleared on a successful reset so a
    // used link cannot be replayed. `select: false` keeps them out of queries.
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpires: { type: Date, select: false },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
      notifications: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function (plain) {
  if (!this.password) return false;
  return bcrypt.compare(plain, this.password);
};

userSchema.methods.toPublic = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

userSchema.virtual('storageUsedPercent').get(function () {
  if (!this.storageQuotaBytes) return 0;
  return Math.min(100, (this.storageUsedBytes / this.storageQuotaBytes) * 100);
});

userSchema.set('toJSON', { virtuals: true });
userSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('User', userSchema);

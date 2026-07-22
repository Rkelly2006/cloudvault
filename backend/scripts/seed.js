/**
 * Seed script — wipes and re-creates rich demo data (MongoDB).
 *
 * Usage:
 *   node scripts/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');
const Folder = require('../src/models/Folder');
const File = require('../src/models/File');
const Share = require('../src/models/Share');
const Notification = require('../src/models/Notification');
const ActivityLog = require('../src/models/ActivityLog');
const { sha256, randomToken } = require('../src/utils/hashUtil');

const DEMO_PASSWORD = 'Password123!';

const USERS = [
  { name: 'Admin User', email: 'admin@demo.com', role: 'admin' },
  { name: 'Alice Chen', email: 'alice@demo.com', role: 'user' },
  { name: 'Bob Rodriguez', email: 'bob@demo.com', role: 'user' },
  { name: 'Charlie Kim', email: 'charlie@demo.com', role: 'user' },
  { name: 'Dana Patel', email: 'dana@demo.com', role: 'user' },
  { name: 'Eli Mwangi', email: 'eli@demo.com', role: 'user' },
];

const FOLDER_NAMES = ['Projects', 'Documents', 'Photos', 'Music', 'Archive'];

const DEMO_FILES = [
  { name: 'beach-sunset.jpg', mime: 'image/jpeg', cat: 'image', size: 2_400_000, url: 'https://picsum.photos/id/1018/1200/800', thumb: 'https://picsum.photos/id/1018/320/240', tags: ['nature', 'sunset', 'beach'] },
  { name: 'mountain-view.jpg', mime: 'image/jpeg', cat: 'image', size: 3_100_000, url: 'https://picsum.photos/id/1015/1200/800', thumb: 'https://picsum.photos/id/1015/320/240', tags: ['nature', 'mountain', 'landscape'] },
  { name: 'team-photo.jpg', mime: 'image/jpeg', cat: 'image', size: 1_900_000, url: 'https://picsum.photos/id/1062/1200/800', thumb: 'https://picsum.photos/id/1062/320/240', tags: ['people', 'team'] },
  { name: 'design-mockup.png', mime: 'image/png', cat: 'image', size: 4_200_000, url: 'https://picsum.photos/id/180/1200/800', thumb: 'https://picsum.photos/id/180/320/240', tags: ['design', 'mockup', 'ui'] },
  { name: 'project-proposal.pdf', mime: 'application/pdf', cat: 'pdf', size: 1_200_000, url: 'https://www.africau.edu/images/default/sample.pdf', tags: ['report', 'proposal'] },
  { name: 'research-paper.pdf', mime: 'application/pdf', cat: 'pdf', size: 2_800_000, url: 'https://www.africau.edu/images/default/sample.pdf', tags: ['research', 'paper'] },
  { name: 'cv.pdf', mime: 'application/pdf', cat: 'pdf', size: 320_000, url: 'https://www.africau.edu/images/default/sample.pdf', tags: ['resume', 'personal'] },
  { name: 'meeting-notes.docx', mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', cat: 'document', size: 86_000, url: 'https://example.com/notes.docx', tags: ['notes', 'meeting'] },
  { name: 'budget.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', cat: 'document', size: 145_000, url: 'https://example.com/budget.xlsx', tags: ['finance', 'budget'] },
  { name: 'product-demo.mp4', mime: 'video/mp4', cat: 'video', size: 18_000_000, url: 'https://www.w3schools.com/html/mov_bbb.mp4', thumb: 'https://picsum.photos/id/250/320/240', tags: ['demo', 'product'] },
  { name: 'acoustic-track.mp3', mime: 'audio/mpeg', cat: 'audio', size: 4_500_000, url: 'https://www.w3schools.com/html/horse.mp3', tags: ['music', 'acoustic'] },
  { name: 'project-source.zip', mime: 'application/zip', cat: 'archive', size: 12_000_000, url: 'https://example.com/source.zip', tags: ['backup', 'code'] },
  { name: 'server.js', mime: 'text/javascript', cat: 'code', size: 12_000, url: 'https://example.com/server.js', tags: ['javascript', 'backend'] },
];

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

async function main() {
  await connectDB();
  console.log('Clearing existing data...');
  await Promise.all([
    User.deleteMany({}),
    Folder.deleteMany({}),
    File.deleteMany({}),
    Share.deleteMany({}),
    Notification.deleteMany({}),
    ActivityLog.deleteMany({}),
  ]);

  console.log('Seeding users...');
  const userDocs = [];
  for (const u of USERS) {
    const doc = await User.create({ ...u, password: DEMO_PASSWORD });
    userDocs.push(doc);
  }

  console.log('Seeding folders...');
  const folderMap = new Map();
  for (const u of userDocs) {
    const folders = [];
    for (const name of FOLDER_NAMES) {
      folders.push(await Folder.create({
        owner: u._id, name,
        color: pick(['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4'])
      }));
    }
    folderMap.set(u._id.toString(), folders);
  }

  console.log('Seeding files...');
  const allFiles = [];
  for (const u of userDocs) {
    if (u.role === 'admin') continue;
    const folders = folderMap.get(u._id.toString());
    const count = 5 + Math.floor(Math.random() * 3);
    let storageUsed = 0;
    for (let i = 0; i < count; i++) {
      const f = pick(DEMO_FILES);
      const folder = Math.random() > 0.3 ? pick(folders) : null;
      const doc = await File.create({
        owner: u._id,
        folder: folder?._id || null,
        name: f.name,
        originalName: f.name,
        mimeType: f.mime,
        sizeBytes: f.size,
        provider: 'cloudinary',
        storageKey: 'demo/' + randomToken(8),
        url: f.url,
        thumbnailUrl: f.thumb || '',
        category: f.cat,
        hash: sha256(Buffer.from(u.email + i + f.name)),
        tags: f.tags,
        mlMetadata: { source: 'seed' },
        views: Math.floor(Math.random() * 30),
        downloads: Math.floor(Math.random() * 12),
        isStarred: Math.random() > 0.7,
      });
      allFiles.push(doc);
      storageUsed += f.size;
    }
    u.storageUsedBytes = storageUsed;
    await u.save();
  }

  console.log('Seeding shares & notifications...');
  for (const u of userDocs.filter((x) => x.role !== 'admin')) {
    const myFiles = allFiles.filter((f) => f.owner.equals(u._id));
    if (myFiles.length === 0) continue;

    const directTarget = pick(userDocs.filter((x) => !x._id.equals(u._id)));
    const directFile = pick(myFiles);
    await Share.create({
      file: directFile._id,
      owner: u._id,
      sharedWith: directTarget._id,
      sharedWithEmail: directTarget.email,
      permission: pick(['view', 'download', 'edit']),
    });
    await Notification.create({
      user: directTarget._id,
      type: 'share',
      title: `${u.name} shared a file with you`,
      message: directFile.name,
      read: Math.random() > 0.5,
    });

    const publicFile = pick(myFiles);
    await Share.create({
      file: publicFile._id,
      owner: u._id,
      isPublic: true,
      publicToken: randomToken(16),
      permission: 'view',
    });
  }

  console.log('Seeding activity logs...');
  const actions = ['login', 'upload', 'download', 'share', 'rename', 'folder_create'];
  for (let i = 0; i < 40; i++) {
    const user = pick(userDocs);
    await ActivityLog.create({
      user: user._id,
      action: pick(actions),
      target: pick(allFiles)?.name || 'demo',
      ip: '127.0.0.1',
      userAgent: 'Seed/1.0',
      createdAt: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
    });
  }

  console.log('\nSeed complete.');
  console.log('Password for all users: ' + DEMO_PASSWORD);
  USERS.forEach((u) => console.log(`  ${u.role.toUpperCase().padEnd(6)} ${u.email}`));
  await mongoose.connection.close();
}

main().catch((err) => { console.error(err); process.exit(1); });

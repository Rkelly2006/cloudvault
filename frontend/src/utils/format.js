/** Human-readable byte size. */
export function formatBytes(bytes, decimals = 1) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i];
}

/** Friendly relative time (e.g., "5 min ago"). */
export function timeAgo(date) {
  if (!date) return '';
  const diff = (Date.now() - new Date(date).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return Math.floor(diff / 60) + ' min ago';
  if (diff < 86400) return Math.floor(diff / 3600) + ' h ago';
  if (diff < 604800) return Math.floor(diff / 86400) + ' d ago';
  return new Date(date).toLocaleDateString();
}

export const CATEGORY_COLORS = {
  image: 'bg-pink-500/15 text-pink-600 dark:text-pink-300',
  video: 'bg-purple-500/15 text-purple-600 dark:text-purple-300',
  pdf: 'bg-red-500/15 text-red-600 dark:text-red-300',
  document: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
  audio: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  archive: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  code: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-300',
  other: 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
};

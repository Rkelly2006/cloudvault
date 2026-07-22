import {
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  Code,
  Sheet,
  Presentation,
  PenTool,
  File as FileIcon,
} from 'lucide-react';

/**
 * Visual identity for a file: the badge icon, its tint, and a short label.
 *
 * Resolution order is extension first, then the ML-assigned category, then a
 * neutral fallback — so a `.fig` gets its own colour while an unrecognised file
 * still inherits something sensible from the classifier.
 *
 * `tint` styles the soft circular icon background on FileCard; `bar` is the
 * solid fill used for progress bars and accents.
 */
const EXT_META = {
  // Design tools
  fig: { label: 'Figma', icon: PenTool, tint: 'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-400', bar: 'bg-fuchsia-500' },
  sketch: { label: 'Sketch', icon: PenTool, tint: 'bg-amber-500/12 text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
  xd: { label: 'Adobe XD', icon: PenTool, tint: 'bg-pink-500/12 text-pink-600 dark:text-pink-400', bar: 'bg-pink-500' },
  psd: { label: 'Photoshop', icon: PenTool, tint: 'bg-sky-500/12 text-sky-600 dark:text-sky-400', bar: 'bg-sky-500' },
  ai: { label: 'Illustrator', icon: PenTool, tint: 'bg-orange-500/12 text-orange-600 dark:text-orange-400', bar: 'bg-orange-500' },

  // Documents
  pdf: { label: 'PDF', icon: FileText, tint: 'bg-red-500/12 text-red-600 dark:text-red-400', bar: 'bg-red-500' },
  doc: { label: 'Word', icon: FileText, tint: 'bg-blue-500/12 text-blue-600 dark:text-blue-400', bar: 'bg-blue-500' },
  docx: { label: 'Word', icon: FileText, tint: 'bg-blue-500/12 text-blue-600 dark:text-blue-400', bar: 'bg-blue-500' },
  xls: { label: 'Excel', icon: Sheet, tint: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
  xlsx: { label: 'Excel', icon: Sheet, tint: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
  ppt: { label: 'Slides', icon: Presentation, tint: 'bg-orange-500/12 text-orange-600 dark:text-orange-400', bar: 'bg-orange-500' },
  pptx: { label: 'Slides', icon: Presentation, tint: 'bg-orange-500/12 text-orange-600 dark:text-orange-400', bar: 'bg-orange-500' },
};

const CATEGORY_META = {
  image: { label: 'Image', icon: ImageIcon, tint: 'bg-pink-500/12 text-pink-600 dark:text-pink-400', bar: 'bg-pink-500' },
  video: { label: 'Video', icon: Video, tint: 'bg-purple-500/12 text-purple-600 dark:text-purple-400', bar: 'bg-purple-500' },
  audio: { label: 'Audio', icon: Music, tint: 'bg-amber-500/12 text-amber-600 dark:text-amber-400', bar: 'bg-amber-500' },
  pdf: { label: 'PDF', icon: FileText, tint: 'bg-red-500/12 text-red-600 dark:text-red-400', bar: 'bg-red-500' },
  document: { label: 'Document', icon: FileText, tint: 'bg-blue-500/12 text-blue-600 dark:text-blue-400', bar: 'bg-blue-500' },
  archive: { label: 'Archive', icon: Archive, tint: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400', bar: 'bg-emerald-500' },
  code: { label: 'Code', icon: Code, tint: 'bg-indigo-500/12 text-indigo-600 dark:text-indigo-400', bar: 'bg-indigo-500' },
  other: { label: 'File', icon: FileIcon, tint: 'bg-slate-500/12 text-slate-500 dark:text-slate-400', bar: 'bg-slate-400' },
};

const FALLBACK = CATEGORY_META.other;

export function extOf(name = '') {
  const parts = String(name).split('.');
  return parts.length > 1 ? parts.pop().toLowerCase() : '';
}

/** Resolve badge styling for a file (or a bare filename). */
export function fileMeta(file) {
  const name = typeof file === 'string' ? file : file?.name || '';
  const category = typeof file === 'string' ? '' : file?.category || '';
  return EXT_META[extOf(name)] || CATEGORY_META[category] || FALLBACK;
}

/** Clock-style timestamp used on file cards, e.g. "10:09pm · 10 Oct". */
export function fileStamp(date) {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const time = d
    .toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
    .replace(/\s/g, '')
    .toLowerCase();
  const day = d.toLocaleDateString([], { day: 'numeric', month: 'short' });
  return `${time} · ${day}`;
}

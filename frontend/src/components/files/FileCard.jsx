import { useState } from 'react';
import {
  Download,
  Share2,
  Star,
  Trash2,
  MoreVertical,
  FileText,
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  Code,
  File as FileIcon,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { formatBytes, timeAgo, CATEGORY_COLORS } from '../../utils/format';

const ICONS = {
  image: ImageIcon,
  video: Video,
  pdf: FileText,
  document: FileText,
  audio: Music,
  archive: Archive,
  code: Code,
  other: FileIcon,
};

export default function FileCard({ file, onShare, onDelete, onStar, onDownload, onClick }) {
  const Icon = ICONS[file.category] || FileIcon;
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300 }}
      className="card overflow-hidden group cursor-pointer relative"
      onClick={() => onClick?.(file)}
    >
      <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800/60 relative overflow-hidden">
        {file.thumbnailUrl && file.category === 'image' ? (
          <img
            src={file.thumbnailUrl}
            alt={file.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full grid place-items-center">
            <Icon className="w-12 h-12 text-slate-400" />
          </div>
        )}
        {file.isStarred && (
          <div className="absolute top-2 left-2 bg-amber-400 text-white rounded-full p-1.5 shadow">
            <Star className="w-3 h-3 fill-current" />
          </div>
        )}
        <div className={`absolute top-2 right-2 chip ${CATEGORY_COLORS[file.category]}`}>
          {file.category}
        </div>
      </div>

      <div className="p-3">
        <div className="font-medium text-sm truncate" title={file.name}>
          {file.name}
        </div>
        <div className="flex items-center justify-between mt-1">
          <div className="text-xs text-slate-500">{formatBytes(file.sizeBytes)}</div>
          <div className="text-xs text-slate-400">{timeAgo(file.createdAt)}</div>
        </div>

        {file.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {file.tags.slice(0, 3).map((t) => (
              <span key={t} className="chip bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="absolute bottom-2 right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onStar?.(file);
          }}
          className="btn-ghost p-1.5 bg-white dark:bg-slate-900"
          title="Star"
        >
          <Star className={`w-4 h-4 ${file.isStarred ? 'fill-amber-400 text-amber-400' : ''}`} />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onShare?.(file);
          }}
          className="btn-ghost p-1.5 bg-white dark:bg-slate-900"
          title="Share"
        >
          <Share2 className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDownload?.(file);
          }}
          className="btn-ghost p-1.5 bg-white dark:bg-slate-900"
          title="Download"
        >
          <Download className="w-4 h-4" />
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete?.(file);
          }}
          className="btn-ghost p-1.5 bg-white dark:bg-slate-900 text-red-500"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

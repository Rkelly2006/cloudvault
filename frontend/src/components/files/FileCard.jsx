import { useEffect, useRef, useState } from 'react';
import { Download, Share2, Star, Trash2, MoreVertical } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatBytes } from '../../utils/format';
import { fileMeta, fileStamp } from '../../utils/fileMeta';

function ActionMenu({ file, onShare, onDelete, onStar, onDownload }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, [open]);

  const act = (fn) => (e) => {
    e.stopPropagation();
    setOpen(false);
    fn?.(file);
  };

  const rows = [
    { label: file.isStarred ? 'Remove star' : 'Add star', icon: Star, fn: onStar },
    { label: 'Share', icon: Share2, fn: onShare },
    { label: 'Download', icon: Download, fn: onDownload },
    { label: 'Delete', icon: Trash2, fn: onDelete, danger: true },
  ];

  return (
    <div className="relative shrink-0" ref={ref}>
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="icon-btn w-8 h-8 hover:bg-slate-100 dark:hover:bg-night-800"
        aria-label="File actions"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 top-9 z-20 w-44 card p-1.5"
          >
            {rows.map(({ label, icon: Icon, fn, danger }) => (
              <button
                key={label}
                onClick={act(fn)}
                className={`w-full text-left px-3 py-2 rounded-xl text-sm flex items-center gap-2.5 hover:bg-slate-50 dark:hover:bg-night-800 ${
                  danger ? 'text-red-600 dark:text-red-400' : ''
                }`}
              >
                <Icon
                  className={`w-4 h-4 ${
                    label === 'Remove star' ? 'fill-amber-400 text-amber-400' : ''
                  }`}
                />
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Soft circular badge — shows a real thumbnail for images, else a type icon. */
function TypeBadge({ file, meta, size = 'w-11 h-11' }) {
  const Icon = meta.icon;
  if (file.thumbnailUrl && file.category === 'image') {
    return (
      <img
        src={file.thumbnailUrl}
        alt=""
        className={`${size} rounded-full object-cover shrink-0`}
      />
    );
  }
  return (
    <span className={`${size} rounded-full grid place-items-center shrink-0 ${meta.tint}`}>
      <Icon className="w-5 h-5" />
    </span>
  );
}

export default function FileCard({ file, view = 'grid', onShare, onDelete, onStar, onDownload, onClick }) {
  const meta = fileMeta(file);
  const actions = { file, onShare, onDelete, onStar, onDownload };

  if (view === 'list') {
    return (
      <motion.div
        layout
        onClick={() => onClick?.(file)}
        className="card px-4 py-3 flex items-center gap-4 cursor-pointer hover:shadow-lift transition-shadow"
      >
        <TypeBadge file={file} meta={meta} size="w-10 h-10" />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-sm truncate" title={file.name}>
              {file.name}
            </span>
            {file.isStarred && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
          </div>
          <div className="text-xs text-slate-500">{meta.label}</div>
        </div>

        <div className="hidden sm:block text-xs text-slate-500 w-24 text-right shrink-0">
          {formatBytes(file.sizeBytes)}
        </div>
        <div className="hidden md:block text-xs text-slate-400 w-36 text-right shrink-0">
          {fileStamp(file.createdAt)}
        </div>

        <ActionMenu {...actions} />
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      whileHover={{ y: -3 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      onClick={() => onClick?.(file)}
      className="card p-4 cursor-pointer hover:shadow-lift transition-shadow flex flex-col"
    >
      {/* Top: type badge · size · menu */}
      <div className="flex items-start gap-2">
        <TypeBadge file={file} meta={meta} />
        <div className="flex-1" />
        <span className="chip bg-slate-100 dark:bg-night-800 text-slate-600 dark:text-slate-300 mt-1.5">
          {formatBytes(file.sizeBytes)}
        </span>
        <ActionMenu {...actions} />
      </div>

      {/* Middle: name */}
      <div className="mt-4 flex items-center gap-1.5">
        <span className="font-semibold text-sm truncate" title={file.name}>
          {file.name}
        </span>
        {file.isStarred && <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />}
      </div>

      {/* Bottom: timestamp */}
      <div className="mt-1 flex items-center justify-between gap-2">
        <span className="text-xs text-slate-400">{fileStamp(file.createdAt)}</span>
        <span className="text-xs text-slate-400 truncate">{meta.label}</span>
      </div>
    </motion.div>
  );
}

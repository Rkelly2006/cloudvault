import { X, ChevronDown, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useUploadStore, formatEta } from '../../store/uploadStore';
import { fileMeta } from '../../utils/fileMeta';
import { formatBytes } from '../../utils/format';

/**
 * Floating bottom-right panel listing active uploads. Driven by the global
 * upload store, so it appears on any page as soon as an upload starts and
 * disappears once everything settles.
 */
export default function UploadProgressWidget() {
  const items = useUploadStore((s) => s.items);
  const dismiss = useUploadStore((s) => s.dismiss);
  const clearAll = useUploadStore((s) => s.clearAll);
  const [collapsed, setCollapsed] = useState(false);

  const active = items.filter((i) => i.status === 'uploading').length;

  return (
    <AnimatePresence>
      {items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.96 }}
          transition={{ type: 'spring', damping: 24, stiffness: 280 }}
          className="fixed bottom-5 right-5 z-40 w-[min(21rem,calc(100vw-2.5rem))] bg-white dark:bg-night-900 rounded-3xl shadow-float border border-slate-200/70 dark:border-night-800 overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-semibold text-sm">In Progress</span>
              {active > 0 && (
                <span className="chip bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300">
                  {active}
                </span>
              )}
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => setCollapsed((v) => !v)}
                className="icon-btn w-8 h-8"
                aria-label={collapsed ? 'Expand' : 'Collapse'}
              >
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${collapsed ? 'rotate-180' : ''}`}
                />
              </button>
              <button onClick={clearAll} className="icon-btn w-8 h-8" aria-label="Close">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {!collapsed && (
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: 'auto' }}
                exit={{ height: 0 }}
                className="overflow-hidden"
              >
                <div className="px-3 pb-3 space-y-1 max-h-72 overflow-y-auto">
                  {items.map((item) => {
                    const meta = fileMeta(item);
                    const Icon = meta.icon;
                    const failed = item.status === 'error';
                    const done = item.status === 'done';

                    return (
                      <div key={item.id} className="flex items-center gap-3 px-2 py-2 rounded-2xl">
                        <span
                          className={`w-10 h-10 rounded-full grid place-items-center shrink-0 ${
                            failed ? 'bg-red-500/12 text-red-600 dark:text-red-400' : meta.tint
                          }`}
                        >
                          {failed ? <AlertCircle className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                        </span>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium truncate">{item.name}</span>
                            {done && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                            )}
                          </div>

                          <div className="text-[11px] text-slate-500 truncate">
                            {failed
                              ? item.error || 'Upload failed'
                              : done
                                ? `${formatBytes(item.size)} · Complete`
                                : formatEta(item.etaMs)}
                          </div>

                          {!failed && (
                            <div className="h-1.5 rounded-full bg-slate-100 dark:bg-night-800 overflow-hidden mt-1.5">
                              <motion.div
                                animate={{ width: `${item.pct}%` }}
                                transition={{ ease: 'easeOut', duration: 0.3 }}
                                className={`h-full rounded-full ${done ? 'bg-emerald-500' : 'bg-brand-600'}`}
                              />
                            </div>
                          )}
                        </div>

                        <button
                          onClick={() => dismiss(item.id)}
                          className="icon-btn w-7 h-7 shrink-0"
                          aria-label={item.status === 'uploading' ? 'Cancel upload' : 'Dismiss'}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import { useEffect, useState } from 'react';
import { Trash2, RotateCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { listFiles, deleteFile, updateFile } from '../api/files';
import EmptyState from '../components/ui/EmptyState';
import { formatBytes, timeAgo } from '../utils/format';
import { fileMeta } from '../utils/fileMeta';

export default function Trash() {
  const [files, setFiles] = useState([]);
  const load = () => listFiles({ trashed: true }).then((r) => setFiles(r.items));
  useEffect(() => {
    load();
  }, []);

  const restore = async (id) => {
    await updateFile(id, { isTrashed: false });
    toast.success('Restored');
    load();
  };
  const purge = async (id) => {
    if (!confirm('Permanently delete? This cannot be undone.')) return;
    await deleteFile(id, true);
    toast.success('Permanently deleted');
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Trash2 className="w-7 h-7 text-slate-500" /> Trash
        </h1>
        <p className="text-slate-500 mt-1">Items here are permanently deleted after 30 days.</p>
      </div>

      {files.length === 0 ? (
        <EmptyState icon={Trash2} title="Trash is empty" hint="Items you delete will appear here." />
      ) : (
        <div className="card divide-y divide-slate-200/70 dark:divide-night-800">
          {files.map((f) => {
            const meta = fileMeta(f);
            const Icon = meta.icon;
            return (
              <div key={f._id} className="p-3 sm:p-4 flex items-center gap-3 sm:gap-4">
                <span className={`w-10 h-10 rounded-full grid place-items-center shrink-0 ${meta.tint}`}>
                  <Icon className="w-4 h-4" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{f.name}</div>
                  <div className="text-xs text-slate-500">
                    {formatBytes(f.sizeBytes)} · deleted {timeAgo(f.trashedAt || f.updatedAt)}
                  </div>
                </div>
                <button
                  onClick={() => restore(f._id)}
                  className="btn-ghost text-xs bg-white dark:bg-night-900 shadow-soft shrink-0"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Restore</span>
                </button>
                <button onClick={() => purge(f._id)} className="btn-danger text-xs shrink-0">
                  <Trash2 className="w-3.5 h-3.5 sm:hidden" />
                  <span className="hidden sm:inline">Delete forever</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

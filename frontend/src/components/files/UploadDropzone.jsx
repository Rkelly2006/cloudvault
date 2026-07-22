import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X, CheckCircle2, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { uploadFiles } from '../../api/files';
import { useAuthStore } from '../../store/authStore';
import { formatBytes } from '../../utils/format';

export default function UploadDropzone({ folderId, onComplete }) {
  const [progress, setProgress] = useState({}); // filename -> 0-100
  const [uploading, setUploading] = useState(false);
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);

  const onDrop = useCallback(
    async (accepted) => {
      if (!accepted.length) return;
      setUploading(true);
      const initial = Object.fromEntries(accepted.map((f) => [f.name, 0]));
      setProgress(initial);

      try {
        const data = await uploadFiles(accepted, {
          folderId,
          onUploadProgress: (e) => {
            const pct = Math.round((e.loaded * 100) / (e.total || 1));
            setProgress((p) => Object.fromEntries(Object.keys(p).map((k) => [k, pct])));
          },
        });
        const newSize = accepted.reduce((s, f) => s + f.size, 0);
        if (user) setUser({ ...user, storageUsedBytes: (user.storageUsedBytes || 0) + newSize });
        const dupCount = data.results.filter((r) => r.duplicate).length;
        if (dupCount > 0) toast(`Detected ${dupCount} duplicate file(s) — skipped re-upload.`);
        toast.success(`${accepted.length} file(s) uploaded`);
        onComplete?.(data.results);
      } catch (err) {
        toast.error(err.response?.data?.message || 'Upload failed');
      } finally {
        setUploading(false);
        setTimeout(() => setProgress({}), 1200);
      }
    },
    [folderId, onComplete, user, setUser]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    disabled: uploading,
  });

  return (
    <div className="card p-6">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-2xl p-10 text-center transition-colors cursor-pointer ${
          isDragActive
            ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10'
            : 'border-slate-300 dark:border-slate-700 hover:border-brand-400'
        }`}
      >
        <input {...getInputProps()} />
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-brand-500 to-pink-500 grid place-items-center text-white mb-4">
          <UploadCloud className="w-7 h-7" />
        </div>
        <p className="font-semibold">
          {isDragActive ? 'Drop files to upload' : 'Drag files here or click to upload'}
        </p>
        <p className="text-sm text-slate-500 mt-1">
          Multiple files supported. Duplicate detection runs automatically.
        </p>
      </div>

      <AnimatePresence>
        {Object.entries(progress).length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-2"
          >
            {Object.entries(progress).map(([name, pct]) => (
              <div key={name} className="flex items-center gap-3">
                {pct < 100 ? (
                  <Loader2 className="w-4 h-4 animate-spin text-brand-500" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                )}
                <div className="flex-1">
                  <div className="text-sm truncate">{name}</div>
                  <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden mt-1">
                    <div
                      className="h-full bg-gradient-to-r from-brand-500 to-pink-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
                <div className="text-xs text-slate-500 w-10 text-right">{pct}%</div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

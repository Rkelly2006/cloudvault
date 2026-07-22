import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';
import { useUpload } from '../../hooks/useUpload';
import { useUploadStore } from '../../store/uploadStore';

/**
 * Drop target for uploads. Progress is not rendered here — it goes to the
 * global UploadProgressWidget so it stays visible while navigating.
 */
export default function UploadDropzone({ folderId, onComplete }) {
  const upload = useUpload();
  const busy = useUploadStore((s) => s.items.some((i) => i.status === 'uploading'));

  const onDrop = useCallback(
    (accepted) => upload(accepted, { folderId, onComplete }),
    [upload, folderId, onComplete]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: true,
    disabled: busy,
  });

  return (
    <div
      {...getRootProps()}
      className={`rounded-3xl border-2 border-dashed px-6 py-8 text-center transition-colors ${
        busy ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
      } ${
        isDragActive
          ? 'border-brand-500 bg-brand-50/70 dark:bg-brand-500/10'
          : 'border-slate-300 dark:border-night-700 bg-white/50 dark:bg-night-900/40 hover:border-brand-400 hover:bg-white/80 dark:hover:bg-night-900/60'
      }`}
    >
      <input {...getInputProps()} />
      <div className="w-12 h-12 mx-auto rounded-full bg-brand-600 grid place-items-center text-white shadow-lift mb-3">
        <UploadCloud className="w-5 h-5" />
      </div>
      <p className="font-semibold text-sm">
        {isDragActive ? 'Drop files to upload' : 'Drag files here or click to upload'}
      </p>
      <p className="text-xs text-slate-500 mt-1">
        Multiple files supported · duplicates are detected automatically
      </p>
    </div>
  );
}

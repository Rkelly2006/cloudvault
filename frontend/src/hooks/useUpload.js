import { useCallback } from 'react';
import toast from 'react-hot-toast';
import { uploadFiles } from '../api/files';
import { useAuthStore } from '../store/authStore';
import { useUploadStore } from '../store/uploadStore';

/**
 * Single entry point for uploading. Both the dropzone and the topbar's
 * "+ Upload" button go through here so every upload shows up in the global
 * progress widget and the quota meter stays in sync.
 */
export function useUpload() {
  const setUser = useAuthStore((s) => s.setUser);
  const start = useUploadStore((s) => s.start);
  const progress = useUploadStore((s) => s.progress);
  const finish = useUploadStore((s) => s.finish);
  const fail = useUploadStore((s) => s.fail);

  return useCallback(
    async (files, { folderId, onComplete } = {}) => {
      const list = Array.from(files || []);
      if (!list.length) return;

      const controller = new AbortController();
      const batchId = start(list, controller);

      try {
        const data = await uploadFiles(list, {
          folderId,
          signal: controller.signal,
          onUploadProgress: (e) => progress(batchId, e.loaded, e.total || 0),
        });

        finish(batchId);

        // Reflect the new usage immediately rather than waiting for a refetch.
        const added = list.reduce((sum, f) => sum + f.size, 0);
        const user = useAuthStore.getState().user;
        if (user) {
          setUser({ ...user, storageUsedBytes: (user.storageUsedBytes || 0) + added });
        }

        const dupes = (data.results || []).filter((r) => r.duplicate).length;
        if (dupes > 0) toast(`${dupes} duplicate file(s) detected — skipped re-upload.`);
        toast.success(`${list.length} file(s) uploaded`);
        onComplete?.(data.results);
        return data;
      } catch (err) {
        // An aborted request is a user-initiated cancel, not a failure.
        if (err.name === 'CanceledError' || err.code === 'ERR_CANCELED') return;
        const message = err.response?.data?.message || 'Upload failed';
        fail(batchId, message);
        toast.error(message);
      }
    },
    [start, progress, finish, fail, setUser]
  );
}

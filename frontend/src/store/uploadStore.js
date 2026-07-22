import { create } from 'zustand';

/**
 * Tracks in-flight uploads globally so the floating "In Progress" widget can
 * render them from anywhere in the app — not just while the dropzone is
 * mounted. Uploads are grouped into batches because the API accepts multiple
 * files per request, so axios reports one combined progress stream per batch.
 *
 * ETA is derived from observed throughput (bytes/sec since the batch started)
 * rather than being faked, so the "x remaining" text reflects the real network.
 */
let seq = 0;

export const useUploadStore = create((set, get) => ({
  items: [], // { id, batchId, name, size, pct, status, etaMs, error }

  /** Register a batch of files as uploading. Returns the batch id. */
  start: (files, controller) => {
    const batchId = `b${++seq}`;
    const items = files.map((f) => ({
      id: `${batchId}-${f.name}-${++seq}`,
      batchId,
      name: f.name,
      size: f.size,
      pct: 0,
      status: 'uploading',
      etaMs: null,
      error: null,
    }));
    set((s) => ({ items: [...s.items, ...items] }));
    batchMeta.set(batchId, { startedAt: Date.now(), controller });
    return batchId;
  },

  /** Feed axios progress into the batch. */
  progress: (batchId, loaded, total) => {
    const meta = batchMeta.get(batchId);
    const pct = total ? Math.min(100, Math.round((loaded * 100) / total)) : 0;

    let etaMs = null;
    if (meta && loaded > 0 && total) {
      const elapsed = Date.now() - meta.startedAt;
      const rate = loaded / Math.max(elapsed, 1); // bytes per ms
      if (rate > 0) etaMs = Math.max(0, (total - loaded) / rate);
    }

    set((s) => ({
      items: s.items.map((i) =>
        i.batchId === batchId && i.status === 'uploading' ? { ...i, pct, etaMs } : i
      ),
    }));
  },

  /** Mark every item in the batch as finished; they auto-clear shortly after. */
  finish: (batchId) => {
    set((s) => ({
      items: s.items.map((i) =>
        i.batchId === batchId ? { ...i, pct: 100, status: 'done', etaMs: 0 } : i
      ),
    }));
    batchMeta.delete(batchId);
    setTimeout(() => get().clearFinished(batchId), 2500);
  },

  fail: (batchId, message) => {
    set((s) => ({
      items: s.items.map((i) =>
        i.batchId === batchId ? { ...i, status: 'error', error: message } : i
      ),
    }));
    batchMeta.delete(batchId);
  },

  /** Cancel an in-flight batch by aborting its request. */
  cancel: (batchId) => {
    const meta = batchMeta.get(batchId);
    meta?.controller?.abort();
    batchMeta.delete(batchId);
    set((s) => ({ items: s.items.filter((i) => i.batchId !== batchId) }));
  },

  /** Dismiss a single row. Cancels the whole batch if it's still running. */
  dismiss: (id) => {
    const item = get().items.find((i) => i.id === id);
    if (item?.status === 'uploading') return get().cancel(item.batchId);
    set((s) => ({ items: s.items.filter((i) => i.id !== id) }));
  },

  clearFinished: (batchId) =>
    set((s) => ({
      items: s.items.filter((i) => !(i.batchId === batchId && i.status === 'done')),
    })),

  clearAll: () => set((s) => ({ items: s.items.filter((i) => i.status === 'uploading') })),
}));

// Timing/abort handles live outside the store — they aren't render state.
const batchMeta = new Map();

/** "5 mins remaining" style copy from a millisecond estimate. */
export function formatEta(ms) {
  if (ms == null) return 'Starting…';
  const secs = Math.round(ms / 1000);
  if (secs <= 1) return 'Almost done';
  if (secs < 60) return `${secs} sec remaining`;
  const mins = Math.round(secs / 60);
  return `${mins} min${mins === 1 ? '' : 's'} remaining`;
}

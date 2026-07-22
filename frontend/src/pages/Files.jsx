import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Folder, FolderPlus, ChevronRight, LayoutGrid, List, ArrowUpDown } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { listFiles, deleteFile, updateFile, downloadFile, getStats } from '../api/files';
import { listFolders, createFolder, getFolder } from '../api/folders';
import FileCard from '../components/files/FileCard';
import UploadDropzone from '../components/files/UploadDropzone';
import ShareModal from '../components/files/ShareModal';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';
import { formatBytes } from '../utils/format';

const CATEGORY_LABELS = {
  image: 'Images',
  video: 'Video',
  pdf: 'PDFs',
  document: 'Documents',
  audio: 'Audio',
  archive: 'Archives',
  code: 'Code',
  other: 'Others',
};

// Whitelisted so only known fields reach the backend's sort parameter.
const SORTS = [
  { value: 'name', label: 'Name ↑' },
  { value: '-name', label: 'Name ↓' },
  { value: '-createdAt', label: 'Newest' },
  { value: 'createdAt', label: 'Oldest' },
  { value: '-sizeBytes', label: 'Largest' },
  { value: 'sizeBytes', label: 'Smallest' },
];

export default function Files() {
  const { folderId, category: routeCategory } = useParams();
  const navigate = useNavigate();

  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalBytes, setTotalBytes] = useState(null);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [sort, setSort] = useState('name');
  const [view, setView] = useState(() => localStorage.getItem('cv-view') || 'grid');
  const [loading, setLoading] = useState(true);
  const [shareTarget, setShareTarget] = useState(null);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState('');

  const category = routeCategory || '';

  useEffect(() => localStorage.setItem('cv-view', view), [view]);

  // Reset paging whenever the view context changes.
  useEffect(() => setPage(1), [category, folderId, sort]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { folderId: folderId || 'null', page, limit: 24, sort };
      if (category) params.category = category;

      const [filesData, foldersData, currentFolder, statsData] = await Promise.all([
        listFiles(params),
        listFolders(folderId || null),
        folderId ? getFolder(folderId) : Promise.resolve({ breadcrumb: [] }),
        getStats().catch(() => null),
      ]);

      setFiles(filesData.items);
      setPages(filesData.pages);
      setTotal(filesData.total);
      setFolders(foldersData.folders);
      setBreadcrumb(currentFolder.breadcrumb || []);

      // "Total: 12GB" — real bytes, scoped to the active category.
      const stats = statsData?.stats;
      if (stats) {
        if (category) {
          const row = (stats.byCategory || []).find((c) => c._id === category);
          setTotalBytes(row?.size || 0);
        } else {
          setTotalBytes(stats.storageUsed || 0);
        }
      }
    } catch (err) {
      toast.error('Could not load files');
    } finally {
      setLoading(false);
    }
  }, [folderId, page, category, sort]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (file) => {
    if (!confirm(`Delete "${file.name}"?`)) return;
    await deleteFile(file._id);
    toast.success('Moved to trash');
    load();
  };

  const handleStar = async (file) => {
    await updateFile(file._id, { isStarred: !file.isStarred });
    setFiles((fs) => fs.map((f) => (f._id === file._id ? { ...f, isStarred: !f.isStarred } : f)));
  };

  const handleDownload = async (file) => {
    const { url } = await downloadFile(file._id);
    window.open(url, '_blank');
  };

  const handleCreateFolder = async (e) => {
    e.preventDefault();
    if (!folderName.trim()) return;
    await createFolder({ name: folderName, parent: folderId || null });
    toast.success('Folder created');
    setFolderName('');
    setNewFolderOpen(false);
    load();
  };

  const title =
    breadcrumb[breadcrumb.length - 1]?.name || CATEGORY_LABELS[category] || 'All Files';

  return (
    <div className="space-y-5">
      {/* Breadcrumb */}
      {breadcrumb.length > 0 && (
        <div className="flex items-center gap-1 text-sm text-slate-500 flex-wrap">
          <Link to="/files" className="hover:text-brand-600">
            All Files
          </Link>
          {breadcrumb.map((b, i) => (
            <span key={b._id} className="flex items-center gap-1">
              <ChevronRight className="w-3 h-3" />
              {i === breadcrumb.length - 1 ? (
                <span className="text-slate-700 dark:text-slate-300">{b.name}</span>
              ) : (
                <Link to={`/files/folder/${b._id}`} className="hover:text-brand-600">
                  {b.name}
                </Link>
              )}
            </span>
          ))}
        </div>
      )}

      {/* Title + controls */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Total: {totalBytes == null ? '—' : formatBytes(totalBytes)}
            <span className="text-slate-400"> · {total} file{total === 1 ? '' : 's'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <ArrowUpDown className="absolute left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="appearance-none pl-9 pr-8 py-2.5 rounded-full bg-white dark:bg-night-900 border border-slate-200/70 dark:border-night-800 shadow-soft text-sm font-medium focus:outline-none focus:ring-2 focus:ring-brand-500/60 cursor-pointer"
              aria-label="Sort files"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1 p-1 rounded-full bg-white dark:bg-night-900 border border-slate-200/70 dark:border-night-800 shadow-soft">
            <button
              onClick={() => setView('list')}
              className={`grid place-items-center w-9 h-9 rounded-full transition ${
                view === 'list'
                  ? 'bg-brand-600 text-white shadow-lift'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              aria-label="List view"
              aria-pressed={view === 'list'}
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setView('grid')}
              className={`grid place-items-center w-9 h-9 rounded-full transition ${
                view === 'grid'
                  ? 'bg-brand-600 text-white shadow-lift'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
              aria-label="Grid view"
              aria-pressed={view === 'grid'}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>

          <button onClick={() => setNewFolderOpen(true)} className="btn-ghost bg-white dark:bg-night-900 shadow-soft">
            <FolderPlus className="w-4 h-4" />
            <span className="hidden sm:inline">New folder</span>
          </button>
        </div>
      </div>

      <UploadDropzone folderId={folderId} onComplete={load} />

      {/* Folders */}
      {folders.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-slate-500 mb-3">Folders</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {folders.map((f) => (
              <motion.button
                key={f._id}
                whileHover={{ y: -3 }}
                onClick={() => navigate(`/files/folder/${f._id}`)}
                className="card p-4 flex items-center gap-3 text-left hover:shadow-lift transition-shadow"
              >
                <span
                  className="w-11 h-11 rounded-full grid place-items-center text-white shrink-0"
                  style={{ background: f.color }}
                >
                  <Folder className="w-5 h-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-sm truncate">{f.name}</span>
                  <span className="block text-xs text-slate-500">Folder</span>
                </span>
              </motion.button>
            ))}
          </div>
        </section>
      )}

      {/* Files */}
      <section>
        <h2 className="text-sm font-semibold text-slate-500 mb-3">Files</h2>

        {loading ? (
          <div
            className={
              view === 'grid'
                ? 'grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
                : 'space-y-2'
            }
          >
            {Array.from({ length: view === 'grid' ? 8 : 6 }).map((_, i) => (
              <div key={i} className={`skeleton ${view === 'grid' ? 'h-[132px]' : 'h-[66px]'}`} />
            ))}
          </div>
        ) : files.length === 0 ? (
          <EmptyState
            icon={Folder}
            title={category ? `No ${CATEGORY_LABELS[category]?.toLowerCase()} yet` : 'No files here yet'}
            hint="Upload a file to get started — drag and drop above, or use the Upload button."
          />
        ) : (
          <div
            className={
              view === 'grid'
                ? 'grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3'
                : 'space-y-2'
            }
          >
            {files.map((f) => (
              <FileCard
                key={f._id}
                file={f}
                view={view}
                onShare={setShareTarget}
                onDelete={handleDelete}
                onStar={handleStar}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-8">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn-ghost bg-white dark:bg-night-900 shadow-soft"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page >= pages}
              className="btn-ghost bg-white dark:bg-night-900 shadow-soft"
            >
              Next
            </button>
          </div>
        )}
      </section>

      <ShareModal file={shareTarget} open={!!shareTarget} onClose={() => setShareTarget(null)} />

      <Modal open={newFolderOpen} onClose={() => setNewFolderOpen(false)} title="New folder">
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="label">Folder name</label>
            <input
              autoFocus
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              className="input"
              placeholder="Untitled folder"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setNewFolderOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Create
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

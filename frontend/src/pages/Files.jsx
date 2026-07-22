import { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Folder, FolderPlus, ChevronRight, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { listFiles, deleteFile, updateFile, downloadFile } from '../api/files';
import { listFolders, createFolder, getFolder } from '../api/folders';
import FileCard from '../components/files/FileCard';
import UploadDropzone from '../components/files/UploadDropzone';
import ShareModal from '../components/files/ShareModal';
import EmptyState from '../components/ui/EmptyState';
import Modal from '../components/ui/Modal';

const CATEGORIES = [
  { id: '', label: 'All' },
  { id: 'image', label: 'Images' },
  { id: 'video', label: 'Videos' },
  { id: 'pdf', label: 'PDFs' },
  { id: 'document', label: 'Documents' },
  { id: 'audio', label: 'Audio' },
  { id: 'archive', label: 'Archives' },
  { id: 'code', label: 'Code' },
];

export default function Files() {
  const { folderId } = useParams();
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [folders, setFolders] = useState([]);
  const [breadcrumb, setBreadcrumb] = useState([]);
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [shareTarget, setShareTarget] = useState(null);
  const [newFolderOpen, setNewFolderOpen] = useState(false);
  const [folderName, setFolderName] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { folderId: folderId || 'null', page, limit: 24 };
      if (category) params.category = category;
      const [filesData, foldersData, currentFolder] = await Promise.all([
        listFiles(params),
        listFolders(folderId || null),
        folderId ? getFolder(folderId) : Promise.resolve({ breadcrumb: [] }),
      ]);
      setFiles(filesData.items);
      setPages(filesData.pages);
      setFolders(foldersData.folders);
      setBreadcrumb(currentFolder.breadcrumb || []);
    } catch (err) {
      toast.error('Could not load files');
    } finally {
      setLoading(false);
    }
  }, [folderId, page, category]);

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-1 text-sm text-slate-500 flex-wrap">
            <Link to="/files" className="hover:text-brand-600">My Files</Link>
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
          <h1 className="text-2xl md:text-3xl font-bold mt-1">
            {breadcrumb[breadcrumb.length - 1]?.name || 'My Files'}
          </h1>
        </div>
        <button onClick={() => setNewFolderOpen(true)} className="btn-ghost">
          <FolderPlus className="w-4 h-4" /> New folder
        </button>
      </div>

      <UploadDropzone folderId={folderId} onComplete={load} />

      {/* Category filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.id)}
            className={`chip whitespace-nowrap ${
              category === c.id
                ? 'bg-brand-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Folders */}
      {folders.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-slate-500 mb-3">Folders</h3>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {folders.map((f) => (
              <motion.button
                key={f._id}
                whileHover={{ y: -2 }}
                onClick={() => navigate(`/files/folder/${f._id}`)}
                className="card p-4 flex items-center gap-3 text-left"
              >
                <div
                  className="w-10 h-10 rounded-lg grid place-items-center text-white"
                  style={{ background: f.color }}
                >
                  <Folder className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-medium truncate">{f.name}</div>
                  <div className="text-xs text-slate-500">Folder</div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      )}

      {/* Files */}
      <div>
        <h3 className="text-sm font-semibold text-slate-500 mb-3">Files</h3>
        {loading ? (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {Array.from({ length: 10 }).map((_, i) => (
              <div
                key={i}
                className="card aspect-[4/3] animate-pulse bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : files.length === 0 ? (
          <EmptyState
            icon={Folder}
            title="No files here yet"
            hint="Upload a file to get started — drag and drop above, or click to browse."
          />
        ) : (
          <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {files.map((f) => (
              <FileCard
                key={f._id}
                file={f}
                onShare={setShareTarget}
                onDelete={handleDelete}
                onStar={handleStar}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}

        {pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-6">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn-ghost"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500">
              Page {page} of {pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={page >= pages}
              className="btn-ghost"
            >
              Next
            </button>
          </div>
        )}
      </div>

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

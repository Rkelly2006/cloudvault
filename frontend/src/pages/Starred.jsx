import { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import { listFiles, updateFile, deleteFile, downloadFile } from '../api/files';
import FileCard from '../components/files/FileCard';
import EmptyState from '../components/ui/EmptyState';
import ShareModal from '../components/files/ShareModal';

export default function Starred() {
  const [files, setFiles] = useState([]);
  const [shareTarget, setShareTarget] = useState(null);

  const load = () => listFiles({ starred: true }).then((r) => setFiles(r.items));
  useEffect(() => {
    load();
  }, []);

  const handleStar = async (file) => {
    await updateFile(file._id, { isStarred: !file.isStarred });
    load();
  };
  const handleDelete = async (file) => {
    await deleteFile(file._id);
    load();
  };
  const handleDownload = async (file) => {
    const { url } = await downloadFile(file._id);
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-2">
          <Star className="w-7 h-7 text-amber-500 fill-amber-400" /> Starred
        </h1>
        <p className="text-slate-500 mt-1">Files you've marked as important.</p>
      </div>

      {files.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No starred files yet"
          hint="Star files from My Files to keep them within reach."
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

      <ShareModal file={shareTarget} open={!!shareTarget} onClose={() => setShareTarget(null)} />
    </div>
  );
}

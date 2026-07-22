import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Cloud, Download, FileText } from 'lucide-react';
import { motion } from 'framer-motion';
import { getPublicShare } from '../api/shares';
import { formatBytes } from '../utils/format';

export default function PublicShare() {
  const { token } = useParams();
  const [share, setShare] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    getPublicShare(token)
      .then((r) => setShare(r.share))
      .catch((e) => setErr(e.response?.data?.message || 'Could not load share'));
  }, [token]);

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-mesh-light dark:bg-mesh-dark">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-8 w-full max-w-lg"
      >
        <div className="flex items-center gap-2 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-pink-500 grid place-items-center text-white">
            <Cloud className="w-5 h-5" />
          </div>
          <span className="font-extrabold tracking-tight text-xl">CloudVault</span>
        </div>

        {err && <div className="p-4 rounded-lg bg-red-500/10 text-red-600 text-sm">{err}</div>}

        {share && (
          <div>
            <div className="text-xs text-slate-500">
              Shared by <strong>{share.owner?.name}</strong>
            </div>
            <h1 className="text-2xl font-bold mt-1">{share.file?.name}</h1>
            <div className="mt-4 aspect-video bg-slate-100 dark:bg-slate-800 rounded-lg grid place-items-center overflow-hidden">
              {share.file?.thumbnailUrl && share.file?.category === 'image' ? (
                <img src={share.file.thumbnailUrl} className="object-cover w-full h-full" alt="" />
              ) : (
                <FileText className="w-16 h-16 text-slate-400" />
              )}
            </div>
            <div className="mt-4 text-sm text-slate-500">
              {formatBytes(share.file?.sizeBytes)} · {share.file?.category} · {share.permission}
            </div>
            {(share.permission === 'download' || share.permission === 'edit') && share.file?.url && (
              <a
                href={share.file.url}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full mt-6 py-3"
              >
                <Download className="w-4 h-4" /> Download file
              </a>
            )}
            {share.permission === 'view' && share.file?.url && (
              <a
                href={share.file.url}
                target="_blank"
                rel="noreferrer"
                className="btn-primary w-full mt-6 py-3"
              >
                Open file
              </a>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
}

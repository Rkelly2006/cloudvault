import { useEffect, useState } from 'react';
import { Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { listMyShares, listSharedWithMe, revokeShare } from '../api/shares';
import EmptyState from '../components/ui/EmptyState';
import FileCard from '../components/files/FileCard';

export default function Shared() {
  const [tab, setTab] = useState('with-me');
  const [withMe, setWithMe] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([listSharedWithMe(), listMyShares()])
      .then(([a, b]) => {
        setWithMe(a.shares);
        setMine(b.shares);
      })
      .finally(() => setLoading(false));
  }, []);

  const revoke = async (id) => {
    if (!confirm('Revoke this share?')) return;
    await revokeShare(id);
    toast.success('Share revoked');
    setMine((s) => s.filter((x) => x._id !== id));
  };

  const list = tab === 'with-me' ? withMe : mine;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Shared</h1>
        <p className="text-slate-500 mt-1">Files shared with you or by you.</p>
      </div>

      <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800">
        <button
          onClick={() => setTab('with-me')}
          className={`px-4 py-2 -mb-px border-b-2 ${
            tab === 'with-me'
              ? 'border-brand-600 text-brand-600 font-medium'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          Shared with me ({withMe.length})
        </button>
        <button
          onClick={() => setTab('mine')}
          className={`px-4 py-2 -mb-px border-b-2 ${
            tab === 'mine'
              ? 'border-brand-600 text-brand-600 font-medium'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          My shares ({mine.length})
        </button>
      </div>

      {loading ? (
        <div className="text-sm text-slate-500">Loading...</div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={Share2}
          title={tab === 'with-me' ? 'Nothing shared with you yet' : "You haven't shared anything yet"}
          hint="Files you share — or that are shared with you — will appear here."
        />
      ) : tab === 'with-me' ? (
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
          {list.map(
            (s) =>
              s.file && (
                <div key={s._id} className="space-y-2">
                  <FileCard file={s.file} />
                  <div className="text-xs text-slate-500 px-1">
                    From <strong>{s.owner?.name}</strong> · {s.permission}
                  </div>
                </div>
              )
          )}
        </div>
      ) : (
        <div className="card divide-y divide-slate-200 dark:divide-slate-800">
          {list.map((s) => (
            <div key={s._id} className="p-4 flex items-center gap-4">
              <div className="flex-1">
                <div className="font-medium">{s.file?.name || '(deleted)'}</div>
                <div className="text-xs text-slate-500">
                  {s.isPublic
                    ? `Public link (${s.permission})`
                    : `Shared with ${s.sharedWith?.name || s.sharedWithEmail} (${s.permission})`}{' '}
                  · {s.accessCount} accesses
                </div>
              </div>
              <button onClick={() => revoke(s._id)} className="btn-danger text-xs">
                Revoke
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

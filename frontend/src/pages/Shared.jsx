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
  const tabs = [
    { id: 'with-me', label: `Shared with me (${withMe.length})` },
    { id: 'mine', label: `My shares (${mine.length})` },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Shared</h1>
        <p className="text-slate-500 mt-1">Files shared with you or by you.</p>
      </div>

      {/* Pill tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-night-900 border border-slate-200/70 dark:border-night-800 shadow-soft">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              tab === t.id
                ? 'bg-brand-600 text-white shadow-lift'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-[132px]" />)}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={Share2}
          title={tab === 'with-me' ? 'Nothing shared with you yet' : "You haven't shared anything yet"}
          hint="Files you share — or that are shared with you — will appear here."
        />
      ) : tab === 'with-me' ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {list.map(
            (s) =>
              s.file && (
                <div key={s._id} className="space-y-1.5">
                  <FileCard file={s.file} />
                  <div className="text-xs text-slate-500 px-1">
                    From <strong className="text-slate-700 dark:text-slate-300">{s.owner?.name}</strong> · {s.permission}
                  </div>
                </div>
              )
          )}
        </div>
      ) : (
        <div className="card divide-y divide-slate-200/70 dark:divide-night-800">
          {list.map((s) => (
            <div key={s._id} className="p-3 sm:p-4 flex items-center gap-4">
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{s.file?.name || '(deleted)'}</div>
                <div className="text-xs text-slate-500">
                  {s.isPublic
                    ? `Public link (${s.permission})`
                    : `Shared with ${s.sharedWith?.name || s.sharedWithEmail} (${s.permission})`}{' '}
                  · {s.accessCount} accesses
                </div>
              </div>
              <button onClick={() => revoke(s._id)} className="btn-danger text-xs shrink-0">
                Revoke
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

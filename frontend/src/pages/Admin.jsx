import { useEffect, useMemo, useState } from 'react';
import { Users, Files as FilesIcon, HardDrive, Share2, Activity, Shield } from 'lucide-react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  Filler,
} from 'chart.js';
import toast from 'react-hot-toast';
import StatCard from '../components/ui/StatCard';
import { useThemeStore } from '../store/themeStore';
import { adminOverview, adminListUsers, adminUpdateUser, adminDeleteUser, adminActivity } from '../api/admin';
import { formatBytes, timeAgo } from '../utils/format';

ChartJS.register(PointElement, LineElement, Tooltip, Legend, CategoryScale, LinearScale, Filler);

// Category dot colours — same meaning as the file-type badges.
const CAT_HEX = {
  image: '#ec4899',
  video: '#a855f7',
  audio: '#f59e0b',
  pdf: '#ef4444',
  document: '#3b82f6',
  archive: '#10b981',
  code: '#6366f1',
  other: '#94a3b8',
};

export default function Admin() {
  const effective = useThemeStore((s) => s.effective);
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [activity, setActivity] = useState([]);

  useEffect(() => {
    adminOverview().then((r) => setStats(r.stats));
    adminListUsers().then((r) => setUsers(r.items));
    adminActivity().then((r) => setActivity(r.items));
  }, []);

  const toggleActive = async (user) => {
    const { user: updated } = await adminUpdateUser(user._id, { isActive: !user.isActive });
    setUsers((us) => us.map((u) => (u._id === updated._id ? updated : u)));
    toast.success(`User ${updated.isActive ? 'enabled' : 'disabled'}`);
  };

  const promote = async (user) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    const { user: updated } = await adminUpdateUser(user._id, { role: newRole });
    setUsers((us) => us.map((u) => (u._id === updated._id ? updated : u)));
    toast.success(`Role: ${newRole}`);
  };

  const remove = async (user) => {
    if (!confirm(`Delete ${user.email}? This wipes their files.`)) return;
    await adminDeleteUser(user._id);
    setUsers((us) => us.filter((u) => u._id !== user._id));
    toast.success('User deleted');
  };

  // Theme-aware chart styling — same fix as the Dashboard charts.
  const chartUI = useMemo(() => {
    const dark = effective === 'dark';
    return {
      tick: dark ? '#94a3b8' : '#64748b',
      grid: dark ? 'rgba(148,163,184,0.14)' : 'rgba(100,116,139,0.14)',
      tooltipBg: dark ? '#17171b' : '#ffffff',
      tooltipFg: dark ? '#e2e8f0' : '#0f172a',
    };
  }, [effective]);

  const tabs = ['overview', 'users', 'activity'];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 rounded-full bg-red-500/15 text-red-600 dark:text-red-400 grid place-items-center">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Admin Panel</h1>
          <p className="text-slate-500 text-sm">System overview & user management</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Users" value={stats?.users ?? '—'} color="brand" />
        <StatCard icon={FilesIcon} label="Total files" value={stats?.files ?? '—'} color="pink" />
        <StatCard
          icon={HardDrive}
          label="Storage used"
          value={formatBytes(stats?.totalStorage || 0)}
          color="emerald"
        />
        <StatCard icon={Share2} label="Total shares" value={stats?.shares ?? '—'} color="amber" />
      </div>

      {/* Pill tabs */}
      <div className="inline-flex items-center gap-1 p-1 rounded-full bg-white dark:bg-night-900 border border-slate-200/70 dark:border-night-800 shadow-soft">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${
              tab === t
                ? 'bg-brand-600 text-white shadow-lift'
                : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="card p-6">
            <h2 className="font-semibold mb-4">Signups (last 30 days)</h2>
            {stats?.signupsByDay?.length > 0 ? (
              <div className="h-56">
                <Line
                  data={{
                    labels: stats.signupsByDay.map((d) => d._id),
                    datasets: [
                      {
                        label: 'New users',
                        data: stats.signupsByDay.map((d) => d.count),
                        borderColor: '#6366f1',
                        backgroundColor: 'rgba(99,102,241,0.15)',
                        fill: true,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 4,
                      },
                    ],
                  }}
                  options={{
                    maintainAspectRatio: false,
                    plugins: {
                      legend: { display: false },
                      tooltip: {
                        backgroundColor: chartUI.tooltipBg,
                        titleColor: chartUI.tooltipFg,
                        bodyColor: chartUI.tooltipFg,
                        borderColor: chartUI.grid,
                        borderWidth: 1,
                        padding: 10,
                      },
                    },
                    scales: {
                      y: {
                        beginAtZero: true,
                        ticks: { color: chartUI.tick, precision: 0 },
                        grid: { color: chartUI.grid, drawBorder: false },
                      },
                      x: { ticks: { color: chartUI.tick, maxTicksLimit: 8 }, grid: { display: false } },
                    },
                  }}
                />
              </div>
            ) : (
              <div className="h-56 grid place-items-center text-sm text-slate-500">No data</div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="font-semibold mb-4">Storage by category</h2>
            {stats?.byCategory?.length > 0 ? (
              <div className="space-y-3">
                {stats.byCategory.map((c) => (
                  <div key={c._id} className="flex items-center gap-3 text-sm">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ background: CAT_HEX[c._id] || CAT_HEX.other }}
                    />
                    <span className="capitalize flex-1">{c._id}</span>
                    <span className="text-slate-500">
                      {c.count} files · {formatBytes(c.size)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-56 grid place-items-center text-sm text-slate-500">No data</div>
            )}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b border-slate-200/70 dark:border-night-800">
              <tr>
                <th className="px-4 py-3 font-medium">User</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Storage</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Joined</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/70 dark:divide-night-800">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50 dark:hover:bg-night-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="font-medium">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`chip ${u.role === 'admin' ? 'bg-red-500/15 text-red-600 dark:text-red-400' : 'bg-slate-100 dark:bg-night-800 text-slate-600 dark:text-slate-300'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                    {formatBytes(u.storageUsedBytes || 0)} / {formatBytes(u.storageQuotaBytes || 0)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`chip ${u.isActive ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-slate-500/15 text-slate-500'}`}>
                      {u.isActive ? 'active' : 'disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{timeAgo(u.createdAt)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => toggleActive(u)} className="btn-ghost text-xs">
                        {u.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button onClick={() => promote(u)} className="btn-ghost text-xs">
                        {u.role === 'admin' ? 'Demote' : 'Promote'}
                      </button>
                      <button onClick={() => remove(u)} className="btn-danger text-xs">
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'activity' && (
        <div className="card p-2 divide-y divide-slate-200/70 dark:divide-night-800">
          {activity.length === 0 && (
            <div className="text-sm text-slate-500 py-8 text-center">No activity recorded yet.</div>
          )}
          {activity.map((a) => (
            <div key={a._id} className="px-4 py-3 flex items-center gap-3 text-sm">
              <span className="w-8 h-8 rounded-full bg-brand-500/12 text-brand-600 dark:text-brand-400 grid place-items-center shrink-0">
                <Activity className="w-4 h-4" />
              </span>
              <div className="flex-1 min-w-0">
                <div className="truncate">
                  <strong>{a.user?.name || 'Unknown'}</strong>{' '}
                  <span className="text-slate-500">{a.action.replace('_', ' ')}</span>{' '}
                  <span className="text-slate-700 dark:text-slate-300">{a.target}</span>
                </div>
                <div className="text-xs text-slate-500">
                  {timeAgo(a.createdAt)} · {a.ip}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

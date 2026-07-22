import { useEffect, useState } from 'react';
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
import { adminOverview, adminListUsers, adminUpdateUser, adminDeleteUser, adminActivity } from '../api/admin';
import { formatBytes, timeAgo } from '../utils/format';

ChartJS.register(PointElement, LineElement, Tooltip, Legend, CategoryScale, LinearScale, Filler);

export default function Admin() {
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

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 rounded-xl bg-red-500/15 text-red-600 grid place-items-center">
          <Shield className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Admin Panel</h1>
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

      <div className="flex gap-2 border-b border-slate-200 dark:border-night-800">
        {['overview', 'users', 'activity'].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2 -mb-px border-b-2 ${
              tab === t
                ? 'border-red-500 text-red-600 font-medium'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Signups (last 30 days)</h3>
            {stats?.signupsByDay?.length > 0 ? (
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
                    },
                  ],
                }}
                options={{ plugins: { legend: { display: false } } }}
              />
            ) : (
              <div className="h-48 grid place-items-center text-sm text-slate-500">No data</div>
            )}
          </div>
          <div className="card p-6">
            <h3 className="font-semibold mb-4">Storage by category</h3>
            <div className="space-y-2">
              {stats?.byCategory?.map((c) => (
                <div key={c._id} className="flex items-center justify-between text-sm">
                  <span className="capitalize">{c._id}</span>
                  <span className="text-slate-500">
                    {c.count} files · {formatBytes(c.size)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b border-slate-200 dark:border-night-800">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Storage</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="px-4 py-3">
                    <div className="font-medium">{u.name}</div>
                    <div className="text-xs text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`chip ${u.role === 'admin' ? 'bg-red-500/15 text-red-600' : 'bg-slate-100 dark:bg-night-800'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {formatBytes(u.storageUsedBytes || 0)} / {formatBytes(u.storageQuotaBytes || 0)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`chip ${u.isActive ? 'bg-emerald-500/15 text-emerald-600' : 'bg-slate-500/15'}`}>
                      {u.isActive ? 'active' : 'disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{timeAgo(u.createdAt)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => toggleActive(u)} className="btn-ghost text-xs">
                      {u.isActive ? 'Disable' : 'Enable'}
                    </button>
                    <button onClick={() => promote(u)} className="btn-ghost text-xs ml-1">
                      {u.role === 'admin' ? 'Demote' : 'Promote'}
                    </button>
                    <button onClick={() => remove(u)} className="btn-danger text-xs ml-1">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'activity' && (
        <div className="card p-2 divide-y divide-slate-200 dark:divide-slate-800">
          {activity.map((a) => (
            <div key={a._id} className="px-4 py-3 flex items-center gap-3 text-sm">
              <Activity className="w-4 h-4 text-brand-500 flex-shrink-0" />
              <div className="flex-1">
                <div>
                  <strong>{a.user?.name || 'Unknown'}</strong>{' '}
                  <span className="text-slate-500">{a.action.replace('_', ' ')}</span>{' '}
                  <span className="text-slate-700 dark:text-slate-300">{a.target}</span>
                </div>
                <div className="text-xs text-slate-500">{timeAgo(a.createdAt)} · {a.ip}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

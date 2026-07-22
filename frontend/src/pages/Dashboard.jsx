import { useEffect, useState } from 'react';
import { Files as FilesIcon, HardDrive, Share2, Download, TrendingUp } from 'lucide-react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { getStats, getRecommendations } from '../api/files';
import StatCard from '../components/ui/StatCard';
import FileCard from '../components/files/FileCard';
import { formatBytes, CATEGORY_COLORS } from '../utils/format';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState(null);
  const [recs, setRecs] = useState(null);

  useEffect(() => {
    getStats().then((r) => setStats(r.stats));
    getRecommendations().then(setRecs);
  }, []);

  const usedPct = user
    ? Math.min(100, ((user.storageUsedBytes || 0) / (user.storageQuotaBytes || 1)) * 100)
    : 0;

  const catLabels = stats?.byCategory?.map((c) => c._id) || [];
  const catData = stats?.byCategory?.map((c) => c.count) || [];

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-500 mt-1">Here's what's happening in your cloud.</p>
        </div>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={FilesIcon}
          label="Total files"
          value={stats?.totalFiles ?? '—'}
          color="brand"
        />
        <StatCard
          icon={HardDrive}
          label="Storage used"
          value={formatBytes(stats?.storageUsed || 0)}
          sub={`${Math.round(usedPct)}% of ${formatBytes(stats?.storageQuota || 0)}`}
          color="emerald"
        />
        <StatCard
          icon={Share2}
          label="Shared with you"
          value={stats?.sharedWithMeCount ?? '—'}
          color="pink"
        />
        <StatCard
          icon={Download}
          label="Downloads"
          value={stats?.totalDownloads ?? '—'}
          color="amber"
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-6 lg:col-span-1">
          <h3 className="font-semibold">Files by category</h3>
          <p className="text-xs text-slate-500 mb-4">Auto-classified by ML</p>
          {catData.length > 0 ? (
            <Doughnut
              data={{
                labels: catLabels,
                datasets: [
                  {
                    data: catData,
                    backgroundColor: [
                      '#6366f1',
                      '#ec4899',
                      '#10b981',
                      '#f59e0b',
                      '#06b6d4',
                      '#8b5cf6',
                      '#ef4444',
                      '#64748b',
                    ],
                    borderWidth: 0,
                  },
                ],
              }}
              options={{
                plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } },
              }}
            />
          ) : (
            <div className="h-48 grid place-items-center text-sm text-slate-500">
              No files yet — upload one!
            </div>
          )}
        </div>

        <div className="card p-6 lg:col-span-2">
          <h3 className="font-semibold">Storage breakdown</h3>
          <p className="text-xs text-slate-500 mb-4">Bytes used per category</p>
          {stats?.byCategory?.length > 0 ? (
            <Bar
              data={{
                labels: stats.byCategory.map((c) => c._id),
                datasets: [
                  {
                    label: 'Size (MB)',
                    data: stats.byCategory.map((c) => (c.size / 1024 / 1024).toFixed(2)),
                    backgroundColor: '#6366f1',
                    borderRadius: 6,
                  },
                ],
              }}
              options={{ plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true } } }}
            />
          ) : (
            <div className="h-48 grid place-items-center text-sm text-slate-500">No data yet</div>
          )}
        </div>
      </div>

      {/* Recommendations */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-semibold flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-brand-500" /> Recommended for you
            </h3>
            <p className="text-xs text-slate-500">
              Based on your activity{recs?.topCategory ? ` and frequent category: ${recs.topCategory}` : ''}
            </p>
          </div>
        </div>
        {(!recs || recs.recent?.length === 0) && (
          <div className="text-sm text-slate-500 py-8 text-center">
            Upload a few files to start seeing recommendations.
          </div>
        )}
        {recs?.sameCategory?.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {recs.sameCategory.slice(0, 4).map((f) => (
              <FileCard key={f._id} file={f} />
            ))}
          </div>
        )}
      </div>

      {/* Recent files */}
      <div className="card p-6">
        <h3 className="font-semibold mb-4">Recent uploads</h3>
        {stats?.recent?.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {stats.recent.map((f) => (
              <FileCard key={f._id} file={f} />
            ))}
          </div>
        ) : (
          <div className="text-sm text-slate-500 py-8 text-center">No recent uploads</div>
        )}
      </div>
    </div>
  );
}

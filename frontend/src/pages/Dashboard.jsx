import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Files as FilesIcon, HardDrive, Share2, Download, Sparkles, Clock, ArrowRight } from 'lucide-react';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
} from 'chart.js';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { getStats, getRecommendations } from '../api/files';
import StatCard from '../components/ui/StatCard';
import FileCard from '../components/files/FileCard';
import EmptyState from '../components/ui/EmptyState';
import { formatBytes } from '../utils/format';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

// Chart colours keyed to the same category meaning as the file badges.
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
const cap = (s = '') => s.charAt(0).toUpperCase() + s.slice(1);

export default function Dashboard() {
  const user = useAuthStore((s) => s.user);
  const effective = useThemeStore((s) => s.effective);
  const [stats, setStats] = useState(null);
  const [recs, setRecs] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getStats().then((r) => setStats(r.stats)), getRecommendations().then(setRecs)])
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const usedPct = user
    ? Math.min(100, ((user.storageUsedBytes || 0) / (user.storageQuotaBytes || 1)) * 100)
    : 0;

  const categories = stats?.byCategory || [];
  const hasFiles = categories.length > 0;

  // Theme-aware chart styling — the previous charts had near-black text that
  // was invisible on the dark background.
  const chartUI = useMemo(() => {
    const dark = effective === 'dark';
    return {
      tick: dark ? '#94a3b8' : '#64748b',
      grid: dark ? 'rgba(148,163,184,0.14)' : 'rgba(100,116,139,0.14)',
      tooltipBg: dark ? '#17171b' : '#ffffff',
      tooltipFg: dark ? '#e2e8f0' : '#0f172a',
    };
  }, [effective]);

  const doughnut = {
    data: {
      labels: categories.map((c) => cap(c._id)),
      datasets: [
        {
          data: categories.map((c) => c.count),
          backgroundColor: categories.map((c) => CAT_HEX[c._id] || CAT_HEX.other),
          borderWidth: 0,
          hoverOffset: 6,
        },
      ],
    },
    options: {
      cutout: '62%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { boxWidth: 10, boxHeight: 10, color: chartUI.tick, padding: 14, usePointStyle: true },
        },
        tooltip: {
          backgroundColor: chartUI.tooltipBg,
          titleColor: chartUI.tooltipFg,
          bodyColor: chartUI.tooltipFg,
          borderColor: chartUI.grid,
          borderWidth: 1,
          padding: 10,
        },
      },
    },
  };

  const bar = {
    data: {
      labels: categories.map((c) => cap(c._id)),
      datasets: [
        {
          label: 'Size',
          data: categories.map((c) => +(c.size / 1024 / 1024).toFixed(2)),
          backgroundColor: categories.map((c) => CAT_HEX[c._id] || CAT_HEX.other),
          borderRadius: 8,
          maxBarThickness: 42,
        },
      ],
    },
    options: {
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: chartUI.tooltipBg,
          titleColor: chartUI.tooltipFg,
          bodyColor: chartUI.tooltipFg,
          borderColor: chartUI.grid,
          borderWidth: 1,
          padding: 10,
          callbacks: { label: (ctx) => ` ${ctx.parsed.y} MB` },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: { color: chartUI.tick, callback: (v) => `${v} MB` },
          grid: { color: chartUI.grid, drawBorder: false },
        },
        x: { ticks: { color: chartUI.tick }, grid: { display: false } },
      },
    },
  };

  const recommended = recs?.sameCategory?.slice(0, 4) || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-wrap items-end justify-between gap-3"
      >
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'there'} 👋
          </h1>
          <p className="text-slate-500 mt-1">Here's what's happening in your cloud.</p>
        </div>
        <Link to="/files" className="btn-soft">
          Browse all files <ArrowRight className="w-4 h-4" />
        </Link>
      </motion.div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <div key={i} className="skeleton h-[132px]" />)
        ) : (
          <>
            <StatCard icon={FilesIcon} label="Total files" value={stats?.totalFiles ?? 0} color="brand" />
            <StatCard
              icon={HardDrive}
              label="Storage used"
              value={formatBytes(stats?.storageUsed || 0)}
              sub={`of ${formatBytes(stats?.storageQuota || 0)}`}
              color="emerald"
              progress={usedPct}
            />
            <StatCard icon={Share2} label="Shared with you" value={stats?.sharedWithMeCount ?? 0} color="pink" />
            <StatCard icon={Download} label="Downloads" value={stats?.totalDownloads ?? 0} color="amber" />
          </>
        )}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-4">
        <div className="card p-6 lg:col-span-1">
          <h2 className="font-semibold">Files by category</h2>
          <p className="text-xs text-slate-500 mb-4">Auto-classified by the ML service</p>
          {loading ? (
            <div className="skeleton h-56" />
          ) : hasFiles ? (
            <div className="h-56">
              <Doughnut data={doughnut.data} options={{ ...doughnut.options, maintainAspectRatio: false }} />
            </div>
          ) : (
            <div className="h-56 grid place-items-center text-sm text-slate-500">No files yet</div>
          )}
        </div>

        <div className="card p-6 lg:col-span-2">
          <h2 className="font-semibold">Storage by category</h2>
          <p className="text-xs text-slate-500 mb-4">Megabytes used per type</p>
          {loading ? (
            <div className="skeleton h-56" />
          ) : hasFiles ? (
            <div className="h-56">
              <Bar data={bar.data} options={{ ...bar.options, maintainAspectRatio: false }} />
            </div>
          ) : (
            <div className="h-56 grid place-items-center text-sm text-slate-500">No data yet</div>
          )}
        </div>
      </div>

      {/* Recent uploads */}
      <section className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold flex items-center gap-2">
            <Clock className="w-4 h-4 text-brand-500" /> Recent uploads
          </h2>
          <Link to="/files" className="text-sm text-brand-600 dark:text-brand-400 hover:underline">
            View all
          </Link>
        </div>
        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="skeleton h-[132px]" />)}
          </div>
        ) : stats?.recent?.length > 0 ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {stats.recent.map((f) => (
              <FileCard key={f._id} file={f} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={FilesIcon}
            title="No uploads yet"
            hint="Head to My Files and upload something — it'll show up here."
          />
        )}
      </section>

      {/* Recommendations */}
      {!loading && recommended.length > 0 && (
        <section className="card p-6">
          <div className="mb-4">
            <h2 className="font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-brand-500" /> Recommended for you
            </h2>
            <p className="text-xs text-slate-500">
              Based on your activity
              {recs?.topCategory ? ` — you work a lot with ${recs.topCategory} files` : ''}
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {recommended.map((f) => (
              <FileCard key={f._id} file={f} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

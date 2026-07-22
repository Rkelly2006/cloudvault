import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderOpen,
  Share2,
  Star,
  Trash2,
  Settings,
  Shield,
  Cloud,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { formatBytes } from '../../utils/format';
import { motion } from 'framer-motion';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/files', label: 'My Files', icon: FolderOpen },
  { to: '/shared', label: 'Shared', icon: Share2 },
  { to: '/starred', label: 'Starred', icon: Star },
  { to: '/trash', label: 'Trash', icon: Trash2 },
];

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const usedPct = user
    ? Math.min(100, ((user.storageUsedBytes || 0) / (user.storageQuotaBytes || 1)) * 100)
    : 0;

  return (
    <aside className="hidden lg:flex fixed top-0 left-0 z-30 h-screen w-72 flex-col glass border-r border-slate-200/60 dark:border-slate-800">
      <Link to="/dashboard" className="flex items-center gap-2 px-6 h-16 border-b border-slate-200/60 dark:border-slate-800">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-pink-500 grid place-items-center text-white shadow-md shadow-brand-500/30">
          <Cloud className="w-5 h-5" />
        </div>
        <div className="font-extrabold text-lg tracking-tight">CloudVault</div>
      </Link>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                isActive
                  ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 font-medium'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <>
            <div className="text-xs uppercase tracking-widest text-slate-400 mt-4 mb-1 px-3">
              Admin
            </div>
            <NavLink
              to="/admin"
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-red-50 dark:bg-red-500/15 text-red-700 dark:text-red-300 font-medium'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`
              }
            >
              <Shield className="w-5 h-5" />
              <span>Admin Panel</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Storage meter */}
      <div className="p-4 border-t border-slate-200/60 dark:border-slate-800">
        <div className="card p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-medium text-slate-500">Storage</div>
            <div className="text-xs font-semibold">{Math.round(usedPct)}%</div>
          </div>
          <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${usedPct}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-brand-500 to-pink-500"
            />
          </div>
          <div className="text-xs text-slate-500 mt-2">
            {formatBytes(user?.storageUsedBytes || 0)} of {formatBytes(user?.storageQuotaBytes || 0)}
          </div>
          <NavLink to="/settings" className="mt-3 w-full block">
            <span className="btn-ghost text-xs w-full justify-center">
              <Settings className="w-3.5 h-3.5" /> Manage
            </span>
          </NavLink>
        </div>
      </div>
    </aside>
  );
}

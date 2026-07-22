import { NavLink, Link } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { formatBytes } from '../../utils/format';
import { primaryLinks, libraryLinks } from './navConfig';
import IsometricFolder from './IsometricFolder';

/** Two overlapping circles — the CloudVault mark. */
export function LogoMark({ className = 'w-9 h-9' }) {
  return (
    <div className={`relative ${className}`}>
      <span className="absolute left-0 top-0 w-2/3 h-2/3 rounded-full bg-brand-600" />
      <span className="absolute right-0 bottom-0 w-2/3 h-2/3 rounded-full bg-sky-400 mix-blend-multiply dark:mix-blend-screen opacity-90" />
    </div>
  );
}

const navClass = ({ isActive }) =>
  `nav-item ${isActive ? 'nav-item-active' : 'nav-item-idle'}`;

export default function Sidebar() {
  const user = useAuthStore((s) => s.user);
  const used = user?.storageUsedBytes || 0;
  const quota = user?.storageQuotaBytes || 0;
  const usedPct = quota ? Math.min(100, (used / quota) * 100) : 0;

  return (
    <aside className="hidden lg:flex fixed top-0 left-0 z-30 h-screen w-60 flex-col bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl border-r border-white/60 dark:border-slate-800">
      <Link to="/dashboard" className="flex items-center gap-2.5 px-5 h-[72px] shrink-0">
        <LogoMark />
        <span className="font-extrabold text-lg tracking-tight">CloudVault</span>
      </Link>

      <nav className="flex-1 px-3 pb-3 space-y-1 overflow-y-auto">
        {primaryLinks.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={navClass}>
            <Icon className="w-[18px] h-[18px] shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}

        <div className="pt-4 pb-1 px-3.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
          Library
        </div>
        {libraryLinks.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={navClass}>
            <Icon className="w-[18px] h-[18px] shrink-0" />
            <span className="truncate">{label}</span>
          </NavLink>
        ))}

        {user?.role === 'admin' && (
          <>
            <div className="pt-4 pb-1 px-3.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
              Admin
            </div>
            <NavLink to="/admin" className={navClass}>
              <Shield className="w-[18px] h-[18px] shrink-0" />
              <span className="truncate">Admin Panel</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Decorative card — doubles as the real storage meter */}
      <div className="p-3 shrink-0">
        <div className="relative rounded-3xl bg-gradient-to-b from-sky-100 to-indigo-100 dark:from-slate-800 dark:to-slate-800/60 p-4 pt-2 overflow-hidden">
          <IsometricFolder className="w-full h-[92px] mx-auto" />

          <div className="mt-1">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Storage
              </span>
              <span className="text-xs font-bold text-brand-700 dark:text-brand-300">
                {Math.round(usedPct)}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-white/70 dark:bg-slate-900/60 overflow-hidden mt-2">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${usedPct}%` }}
                transition={{ duration: 0.6, ease: 'easeOut' }}
                className="h-full rounded-full bg-brand-600"
              />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-2">
              {formatBytes(used)} of {formatBytes(quota)} used
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}

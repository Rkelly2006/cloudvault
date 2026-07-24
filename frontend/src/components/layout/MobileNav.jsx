import { NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { primaryLinks, libraryLinks } from './navConfig';
import { LogoMark } from '../ui/LogoMark';

const navClass = ({ isActive }) =>
  `nav-item ${isActive ? 'nav-item-active' : 'nav-item-idle'}`;

export default function MobileNav({ open, onClose }) {
  const user = useAuthStore((s) => s.user);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
            onClick={onClose}
          />
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 260 }}
            className="fixed top-0 left-0 z-50 h-screen w-64 bg-white dark:bg-night-950 lg:hidden flex flex-col"
          >
            <div className="flex items-center justify-between h-[72px] px-4 shrink-0">
              <div className="flex items-center gap-2.5">
                <LogoMark />
                <span className="font-extrabold text-lg tracking-tight">CloudVault</span>
              </div>
              <button onClick={onClose} className="icon-btn" aria-label="Close menu">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 px-3 pb-4 space-y-1 overflow-y-auto">
              {primaryLinks.map(({ to, label, icon: Icon, end }) => (
                <NavLink key={to} to={to} end={end} onClick={onClose} className={navClass}>
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}

              <div className="pt-4 pb-1 px-3.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Library
              </div>
              {libraryLinks.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={onClose} className={navClass}>
                  <Icon className="w-[18px] h-[18px] shrink-0" />
                  <span className="truncate">{label}</span>
                </NavLink>
              ))}

              {user?.role === 'admin' && (
                <>
                  <div className="pt-4 pb-1 px-3.5 text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                    Admin
                  </div>
                  <NavLink to="/admin" onClick={onClose} className={navClass}>
                    <Shield className="w-[18px] h-[18px] shrink-0" />
                    <span className="truncate">Admin Panel</span>
                  </NavLink>
                </>
              )}
            </nav>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

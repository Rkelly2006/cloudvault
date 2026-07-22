import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Moon, Sun, LogOut, Menu, ChevronDown } from 'lucide-react';
import { useThemeStore } from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useDebounce } from '../../hooks/useDebounce';
import { smartSearch } from '../../api/files';
import { motion, AnimatePresence } from 'framer-motion';
import { timeAgo } from '../../utils/format';
import MobileNav from './MobileNav';

export default function Topbar() {
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const effective = useThemeStore((s) => s.effective);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const items = useNotificationStore((s) => s.items);
  const unread = useNotificationStore((s) => s.unread);
  const fetchNotifs = useNotificationStore((s) => s.fetch);
  const markAllRead = useNotificationStore((s) => s.markAllRead);

  const [q, setQ] = useState('');
  const [results, setResults] = useState([]);
  const [openNotif, setOpenNotif] = useState(false);
  const [openMenu, setOpenMenu] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const debounced = useDebounce(q, 300);
  const navigate = useNavigate();

  useEffect(() => {
    fetchNotifs();
  }, [fetchNotifs]);

  useEffect(() => {
    if (!debounced) return setResults([]);
    smartSearch(debounced).then((r) => setResults(r.items || []));
  }, [debounced]);

  return (
    <header className="sticky top-0 z-20 glass border-b border-slate-200/60 dark:border-slate-800">
      <div className="flex items-center gap-3 h-16 px-4 sm:px-6 lg:px-10">
        <button
          className="lg:hidden btn-ghost p-2"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className="relative flex-1 max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search files, tags, content..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/70 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <AnimatePresence>
            {q && results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute mt-2 w-full card p-2 max-h-80 overflow-y-auto"
              >
                {results.slice(0, 8).map((f) => (
                  <button
                    key={f._id}
                    onClick={() => {
                      navigate('/files');
                      setQ('');
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-3"
                  >
                    {f.thumbnailUrl ? (
                      <img src={f.thumbnailUrl} className="w-8 h-8 rounded object-cover" alt="" />
                    ) : (
                      <div className="w-8 h-8 rounded bg-slate-200 dark:bg-slate-700" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{f.name}</div>
                      <div className="text-xs text-slate-500">{f.category}</div>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Theme toggle */}
        <button
          onClick={() => setTheme(effective === 'dark' ? 'light' : 'dark')}
          className="btn-ghost p-2"
          title="Toggle theme"
        >
          {effective === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => setOpenNotif((v) => !v)} className="btn-ghost p-2 relative">
            <Bell className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-pink-500 ring-2 ring-white dark:ring-slate-900" />
            )}
          </button>
          <AnimatePresence>
            {openNotif && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute right-0 mt-2 w-80 card p-2 max-h-96 overflow-y-auto"
              >
                <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-200/60 dark:border-slate-800">
                  <div className="font-semibold text-sm">Notifications</div>
                  <button
                    onClick={() => markAllRead()}
                    className="text-xs text-brand-600 hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                {items.length === 0 && (
                  <div className="text-sm text-slate-500 px-3 py-6 text-center">
                    No notifications yet
                  </div>
                )}
                {items.map((n) => (
                  <div
                    key={n._id}
                    className={`px-3 py-2 rounded-lg ${
                      !n.read ? 'bg-brand-50 dark:bg-brand-500/10' : ''
                    }`}
                  >
                    <div className="text-sm font-medium">{n.title}</div>
                    <div className="text-xs text-slate-500">{n.message}</div>
                    <div className="text-[10px] text-slate-400 mt-1">{timeAgo(n.createdAt)}</div>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setOpenMenu((v) => !v)}
            className="flex items-center gap-2 btn-ghost px-2 py-1.5"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-pink-500 grid place-items-center text-white text-sm font-semibold">
              {user?.name?.[0]?.toUpperCase() || '?'}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-sm font-medium leading-tight">{user?.name}</div>
              <div className="text-xs text-slate-500 leading-tight">{user?.role}</div>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>
          <AnimatePresence>
            {openMenu && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute right-0 mt-2 w-56 card p-2"
              >
                <button
                  onClick={() => {
                    navigate('/settings');
                    setOpenMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm"
                >
                  Account settings
                </button>
                <button
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-sm flex items-center gap-2 text-red-600"
                >
                  <LogOut className="w-4 h-4" /> Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </header>
  );
}

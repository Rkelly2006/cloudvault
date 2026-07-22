import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell, Moon, Sun, LogOut, Menu, ChevronDown, UploadCloud } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useThemeStore } from '../../store/themeStore';
import { useAuthStore } from '../../store/authStore';
import { useNotificationStore } from '../../store/notificationStore';
import { useDebounce } from '../../hooks/useDebounce';
import { useUpload } from '../../hooks/useUpload';
import { smartSearch } from '../../api/files';
import { timeAgo } from '../../utils/format';
import { fileMeta } from '../../utils/fileMeta';
import MobileNav from './MobileNav';

export default function Topbar() {
  const effective = useThemeStore((s) => s.effective);
  const setTheme = useThemeStore((s) => s.setTheme);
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

  const upload = useUpload();
  const fileInput = useRef(null);

  useEffect(() => {
    fetchNotifs();
  }, [fetchNotifs]);

  useEffect(() => {
    if (!debounced) return setResults([]);
    smartSearch(debounced).then((r) => setResults(r.items || []));
  }, [debounced]);

  // Close the dropdowns when clicking anywhere else.
  useEffect(() => {
    const close = () => {
      setOpenNotif(false);
      setOpenMenu(false);
    };
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  const stop = (e) => e.stopPropagation();

  return (
    <header className="sticky top-0 z-20 px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      <div className="flex items-center gap-3">
        <button
          className="lg:hidden icon-btn bg-white dark:bg-night-900 shadow-soft"
          onClick={() => setMobileOpen(true)}
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Pill search */}
        <div className="relative flex-1 max-w-xl" onClick={stop}>
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-white dark:bg-night-900 border border-slate-200/70 dark:border-night-800 shadow-soft placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/60 transition"
          />
          <AnimatePresence>
            {q && results.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute mt-2 w-full card p-2 max-h-80 overflow-y-auto z-30"
              >
                {results.slice(0, 8).map((f) => {
                  const meta = fileMeta(f);
                  const Icon = meta.icon;
                  return (
                    <button
                      key={f._id}
                      onClick={() => {
                        navigate('/files');
                        setQ('');
                      }}
                      className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-night-800 flex items-center gap-3"
                    >
                      {f.thumbnailUrl ? (
                        <img src={f.thumbnailUrl} className="w-9 h-9 rounded-lg object-cover" alt="" />
                      ) : (
                        <span className={`w-9 h-9 rounded-full grid place-items-center ${meta.tint}`}>
                          <Icon className="w-4 h-4" />
                        </span>
                      )}
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-medium truncate">{f.name}</span>
                        <span className="block text-xs text-slate-500">{meta.label}</span>
                      </span>
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex-1 hidden md:block" />

        {/* Upload */}
        <input
          ref={fileInput}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            upload(e.target.files);
            e.target.value = '';
          }}
        />
        <button onClick={() => fileInput.current?.click()} className="btn-primary shrink-0">
          <UploadCloud className="w-4 h-4" />
          <span className="hidden sm:inline">Upload</span>
        </button>

        <button
          onClick={() => setTheme(effective === 'dark' ? 'light' : 'dark')}
          className="icon-btn shrink-0"
          title="Toggle theme"
        >
          {effective === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative shrink-0" onClick={stop}>
          <button
            onClick={() => {
              setOpenNotif((v) => !v);
              setOpenMenu(false);
            }}
            className="icon-btn relative"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-pink-500 ring-2 ring-white dark:ring-night-950" />
            )}
          </button>
          <AnimatePresence>
            {openNotif && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute right-0 mt-2 w-80 card p-2 max-h-96 overflow-y-auto z-30"
              >
                <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-200/70 dark:border-night-800">
                  <span className="font-semibold text-sm">Notifications</span>
                  <button
                    onClick={() => markAllRead()}
                    className="text-xs text-brand-600 dark:text-brand-400 hover:underline"
                  >
                    Mark all read
                  </button>
                </div>
                {items.length === 0 ? (
                  <div className="text-sm text-slate-500 px-3 py-6 text-center">
                    No notifications yet
                  </div>
                ) : (
                  items.map((n) => (
                    <div
                      key={n._id}
                      className={`px-3 py-2 rounded-xl mt-1 ${
                        !n.read ? 'bg-brand-50 dark:bg-brand-500/10' : ''
                      }`}
                    >
                      <div className="text-sm font-medium">{n.title}</div>
                      <div className="text-xs text-slate-500">{n.message}</div>
                      <div className="text-[10px] text-slate-400 mt-1">{timeAgo(n.createdAt)}</div>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div className="relative shrink-0" onClick={stop}>
          <button
            onClick={() => {
              setOpenMenu((v) => !v);
              setOpenNotif(false);
            }}
            className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-white dark:hover:bg-night-800 transition"
          >
            {user?.avatar ? (
              <img src={user.avatar} alt="" className="w-9 h-9 rounded-full object-cover" />
            ) : (
              <span className="w-9 h-9 rounded-full bg-brand-600 grid place-items-center text-white text-sm font-semibold">
                {user?.name?.[0]?.toUpperCase() || '?'}
              </span>
            )}
            <span className="hidden sm:block text-sm font-semibold truncate max-w-[8rem]">
              {user?.name}
            </span>
            <ChevronDown className="w-4 h-4 text-slate-400" />
          </button>
          <AnimatePresence>
            {openMenu && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute right-0 mt-2 w-56 card p-2 z-30"
              >
                <div className="px-3 py-2">
                  <div className="text-sm font-semibold truncate">{user?.name}</div>
                  <div className="text-xs text-slate-500 truncate">{user?.email}</div>
                </div>
                <button
                  onClick={() => {
                    navigate('/settings');
                    setOpenMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-night-800 text-sm"
                >
                  Account settings
                </button>
                <button
                  onClick={async () => {
                    await logout();
                    navigate('/login');
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 dark:hover:bg-night-800 text-sm flex items-center gap-2 text-red-600 dark:text-red-400"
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

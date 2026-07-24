import { useState } from 'react';
import toast from 'react-hot-toast';
import { Sun, Moon, Monitor } from 'lucide-react';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { formatBytes } from '../utils/format';

const THEME_OPTIONS = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

export default function Settings() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const theme = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);
  const [name, setName] = useState(user?.name || '');
  const [pw, setPw] = useState({ current: '', next: '' });
  const [saving, setSaving] = useState(false);

  const saveProfile = async () => {
    setSaving(true);
    try {
      const { data } = await api.patch('/users/me', { name });
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/change-password', {
        currentPassword: pw.current,
        newPassword: pw.next,
      });
      toast.success('Password changed');
      setPw({ current: '', next: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your profile, appearance, and account.</p>
      </div>

      <section className="card p-6">
        <h2 className="font-semibold mb-4">Profile</h2>
        <div className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" />
          </div>
          <div>
            <label className="label">Email</label>
            <input value={user?.email || ''} disabled className="input opacity-60" />
          </div>
          <button onClick={saveProfile} disabled={saving} className="btn-primary">
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-semibold mb-4">Appearance</h2>
        <div className="inline-flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-night-800">
          {THEME_OPTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTheme(id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition ${
                theme === id
                  ? 'bg-white dark:bg-night-900 text-brand-700 dark:text-brand-300 shadow-soft'
                  : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-semibold mb-4">Storage</h2>
        <div className="flex items-center justify-between mb-2 text-sm">
          <span>
            <strong>{formatBytes(user?.storageUsedBytes || 0)}</strong> used
          </span>
          <span className="text-slate-500">of {formatBytes(user?.storageQuotaBytes || 0)}</span>
        </div>
        <div className="h-2 rounded-full bg-slate-100 dark:bg-night-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-brand-600"
            style={{
              width: `${Math.min(
                100,
                ((user?.storageUsedBytes || 0) / (user?.storageQuotaBytes || 1)) * 100
              )}%`,
            }}
          />
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-semibold mb-4">Change password</h2>
        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="label">Current password</label>
            <input
              type="password"
              required
              value={pw.current}
              onChange={(e) => setPw({ ...pw, current: e.target.value })}
              className="input"
            />
          </div>
          <div>
            <label className="label">New password</label>
            <input
              type="password"
              required
              minLength={6}
              value={pw.next}
              onChange={(e) => setPw({ ...pw, next: e.target.value })}
              className="input"
            />
          </div>
          <button type="submit" className="btn-primary">
            Update password
          </button>
        </form>
      </section>
    </div>
  );
}

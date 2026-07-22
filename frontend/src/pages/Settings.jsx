import { useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { formatBytes } from '../utils/format';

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
      <h1 className="text-2xl md:text-3xl font-bold">Settings</h1>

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
        <div className="flex gap-2">
          {['light', 'dark', 'system'].map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`btn ${
                theme === t
                  ? 'bg-brand-50 dark:bg-brand-500/15 text-brand-700 dark:text-brand-300 font-medium'
                  : 'btn-ghost'
              }`}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-6">
        <h2 className="font-semibold mb-4">Storage</h2>
        <div className="flex items-center justify-between mb-2 text-sm">
          <span>{formatBytes(user?.storageUsedBytes || 0)} used</span>
          <span className="text-slate-500">of {formatBytes(user?.storageQuotaBytes || 0)}</span>
        </div>
        <div className="h-2 rounded-full bg-slate-200 dark:bg-night-800 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-brand-500 to-pink-500"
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

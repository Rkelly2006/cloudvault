import { create } from 'zustand';
import * as api from '../api/notifications';

export const useNotificationStore = create((set, get) => ({
  items: [],
  unread: 0,
  loading: false,

  fetch: async () => {
    set({ loading: true });
    try {
      const data = await api.listNotifications();
      set({ items: data.items, unread: data.unread, loading: false });
    } catch (_) {
      set({ loading: false });
    }
  },

  pushLive: (n) =>
    set((s) => ({
      items: [{ ...n, _id: 'live-' + Date.now(), createdAt: new Date().toISOString(), read: false }, ...s.items],
      unread: s.unread + 1,
    })),

  markRead: async (id) => {
    await api.markRead(id);
    set((s) => ({
      items: s.items.map((n) => (n._id === id ? { ...n, read: true } : n)),
      unread: Math.max(0, s.unread - 1),
    }));
  },

  markAllRead: async () => {
    await api.markAllRead();
    set((s) => ({ items: s.items.map((n) => ({ ...n, read: true })), unread: 0 }));
  },
}));

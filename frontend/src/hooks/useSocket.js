import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuthStore } from '../store/authStore';
import { useNotificationStore } from '../store/notificationStore';

/**
 * Establishes a Socket.IO connection scoped to the authenticated user.
 * Pipes server events into stores so any component re-renders automatically.
 */
export function useSocket() {
  const token = useAuthStore((s) => s.token);
  const pushLive = useNotificationStore((s) => s.pushLive);
  const ref = useRef(null);

  useEffect(() => {
    if (!token) return;
    const url = import.meta.env.VITE_API_BASE || window.location.origin;
    const socket = io(url, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('notification:new', (n) => pushLive(n));
    socket.on('connect_error', () => {});

    ref.current = socket;
    return () => socket.disconnect();
  }, [token, pushLive]);

  return ref;
}

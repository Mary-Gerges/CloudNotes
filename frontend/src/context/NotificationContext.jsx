import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { notificationsApi } from '../api/resources';
import { useAuth } from './AuthContext';

const NotificationContext = createContext(null);

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [list, count] = await Promise.all([
        notificationsApi.list(),
        notificationsApi.unreadCount(),
      ]);
      setItems(list.data.data);
      setUnread(count.data.data.unread);
    } catch {
      // Silent — non critical path.
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) refresh();
  }, [isAuthenticated, refresh]);

  const markRead = useCallback(async (id) => {
    try {
      await notificationsApi.markRead(id);
      setItems((list) => list.map((n) => (n.id === id ? { ...n, is_read: 1 } : n)));
      setUnread((n) => Math.max(0, n - 1));
    } catch {
      // ignore
    }
  }, []);

  const markAllRead = useCallback(async () => {
    try {
      await notificationsApi.markAllRead();
      setItems((list) => list.map((n) => ({ ...n, is_read: 1 })));
      setUnread(0);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo(
    () => ({ items, unread, loading, refresh, markRead, markAllRead }),
    [items, unread, loading, refresh, markRead, markAllRead]
  );

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
};

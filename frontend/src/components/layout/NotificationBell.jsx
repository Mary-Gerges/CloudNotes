import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiBell, FiCheckSquare, FiBellOff } from 'react-icons/fi';
import { useNotifications } from '../../context/NotificationContext';
import { timeAgo } from '../../utils/helpers';
import { ACTIVITY_LABELS } from '../../utils/constants';
import Spinner from '../ui/Spinner';
import { Link } from 'react-router-dom';

const iconFor = (type = '') => {
  const t = String(type).toLowerCase();
  if (t.includes('share')) return { color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' };
  if (t.includes('comment')) return { color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' };
  if (t.includes('system')) return { color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' };
  return { color: 'text-brand-500', bg: 'bg-brand-50 dark:bg-brand-500/10' };
};

export default function NotificationBell() {
  const { items, unread, loading, refresh, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => {
    if (open && !items.length) refresh();
  }, [open, items.length, refresh]);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative p-2.5 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
        aria-label="Notifications"
      >
        <FiBell className="text-xl" />
        {unread > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-80 sm:w-96 glass rounded-2xl shadow-lift overflow-hidden z-50"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/60 dark:border-slate-700/60">
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Notifications</h4>
              {unread > 0 && (
                <button
                  onClick={markAllRead}
                  className="flex items-center gap-1 text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
                >
                  <FiCheckSquare /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-96 overflow-y-auto">
              {loading && !items.length ? (
                <div className="flex justify-center py-10">
                  <Spinner size={22} />
                </div>
              ) : !items.length ? (
                <div className="flex flex-col items-center gap-2 py-10 text-slate-400">
                  <FiBellOff className="text-2xl" />
                  <p className="text-sm">No notifications yet</p>
                </div>
              ) : (
                items.slice(0, 20).map((n) => {
                  const style = iconFor(n.type);
                  return (
                    <button
                      key={n.id}
                      onClick={() => {
                        if (!n.is_read) markRead(n.id);
                      }}
                      className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                        n.is_read ? 'opacity-60' : ''
                      }`}
                    >
                      <span className={`shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${style.bg} ${style.color}`}>
                        <FiBell className="text-sm" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm text-slate-800 dark:text-slate-100 leading-snug">
                          {n.title}
                        </span>
                        {n.message && (
                          <span className="block text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                            {n.message}
                          </span>
                        )}
                        <span className="block text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                          {ACTIVITY_LABELS[n.type] || ''} · {timeAgo(n.created_at)}
                        </span>
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            {items.length > 0 && (
              <Link
                to="/notifications"
                onClick={() => setOpen(false)}
                className="block text-center text-xs font-semibold text-brand-600 dark:text-brand-400 py-2.5 border-t border-slate-200/60 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                View all notifications
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

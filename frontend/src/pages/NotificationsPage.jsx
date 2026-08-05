import { motion, AnimatePresence } from 'framer-motion';
import { FiBell, FiBellOff, FiCheckSquare, FiArrowRight } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import PageHeader from '../components/shared/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FullPageLoader from '../components/ui/FullPageLoader';
import { useNotifications } from '../context/NotificationContext';
import { timeAgo } from '../utils/helpers';
import { ACTIVITY_LABELS } from '../utils/constants';
import useDocumentTitle from '../hooks/useDocumentTitle';

const iconFor = (type = '') => {
  const t = String(type).toLowerCase();
  if (t.includes('share')) return { color: 'text-emerald-500', bg: 'bg-emerald-50 dark:bg-emerald-500/10' };
  if (t.includes('comment')) return { color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-500/10' };
  if (t.includes('system')) return { color: 'text-amber-500', bg: 'bg-amber-50 dark:bg-amber-500/10' };
  return { color: 'text-brand-500', bg: 'bg-brand-50 dark:bg-brand-500/10' };
};

export default function NotificationsPage() {
  useDocumentTitle('Notifications');
  const { items, unread, loading, markRead, markAllRead } = useNotifications();

  return (
    <div className="max-w-3xl mx-auto">
      <PageHeader
        title="Notifications"
        subtitle={unread ? `${unread} unread notification${unread === 1 ? '' : 's'}` : "You're all caught up"}
        actions={
          unread > 0 && (
            <Button variant="ghost" icon={FiCheckSquare} onClick={markAllRead}>
              Mark all read
            </Button>
          )
        }
      />

      {loading && !items.length ? (
        <FullPageLoader label="Loading notifications…" />
      ) : items.length === 0 ? (
        <EmptyState icon="inbox" title="No notifications" message="Activity updates will appear here." />
      ) : (
        <div className="card divide-y divide-slate-100 dark:divide-slate-700/60">
          <AnimatePresence>
            {items.map((n) => {
              const style = iconFor(n.type);
              return (
                <motion.button
                  key={n.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => !n.is_read && markRead(n.id)}
                  className={`w-full text-left px-5 py-4 flex items-start gap-4 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                    n.is_read ? 'opacity-60' : ''
                  }`}
                >
                  <span className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center ${style.bg} ${style.color}`}>
                    <FiBell className="text-lg" />
                  </span>
                  <span className="flex-1 min-w-0 pt-0.5">
                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                      {n.title}
                    </span>
                    {n.message && (
                      <span className="block text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        {n.message}
                      </span>
                    )}
                    <span className="block text-xs text-slate-400 dark:text-slate-500 mt-1">
                      {ACTIVITY_LABELS[n.type] || n.type} · {timeAgo(n.created_at)}
                    </span>
                  </span>
                  {n.reference_id && (
                    <Link
                      to={`/notes/${n.reference_id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="shrink-0 mt-1 p-2 rounded-lg text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10"
                      aria-label="Open note"
                    >
                      <FiArrowRight />
                    </Link>
                  )}
                  {!n.is_read && (
                    <span className="shrink-0 w-2 h-2 rounded-full bg-brand-500 mt-2.5" />
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

import { useState, useCallback, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiShare2, FiClock } from 'react-icons/fi';
import PageHeader from '../components/shared/PageHeader';
import Avatar from '../components/ui/Avatar';
import Select from '../components/ui/Select';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FullPageLoader from '../components/ui/FullPageLoader';
import { sharesApi } from '../api/resources';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';
import { timeAgo } from '../utils/helpers';
import useDocumentTitle from '../hooks/useDocumentTitle';

const TABS = [
  { id: 'with-me', label: 'Shared with me' },
  { id: 'by-me', label: 'Shared by me' },
];

export default function SharedNotesPage() {
  useDocumentTitle('Shared');
  const toast = useToast();
  const [tab, setTab] = useState('with-me');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = tab === 'with-me' ? await sharesApi.withMe() : await sharesApi.byMe();
      setItems(data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [tab, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const handlePermission = async (id, permission) => {
    try {
      await sharesApi.updatePermission(id, permission);
      toast.success('Permission updated');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleRevoke = async (id) => {
    try {
      await sharesApi.revoke(id);
      toast.success('Access revoked');
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div>
      <PageHeader title="Shared notes" subtitle="Notes shared with you and notes you've shared" />

      <div className="flex gap-1 mb-6 p-1 glass rounded-xl w-fit">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              tab === t.id
                ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-soft'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <FullPageLoader label="Loading shared notes…" />
      ) : items.length === 0 ? (
        <EmptyState
          icon="inbox"
          title={tab === 'with-me' ? 'Nothing shared with you yet' : "You haven't shared anything yet"}
          message={
            tab === 'with-me'
              ? 'When someone shares a note with you, it appears here.'
              : 'Open a note and use the Share button to share it.'
          }
        />
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {items.map((item) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                className="card p-4 flex flex-col sm:flex-row sm:items-center gap-3"
              >
                <Link to={`/notes/${item.note_id}`} className="flex-1 min-w-0 flex items-center gap-3 group">
                  <span className="w-10 h-10 rounded-xl flex items-center justify-center text-emerald-500 bg-emerald-50 dark:bg-emerald-500/10 shrink-0">
                    <FiShare2 />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-slate-900 dark:text-white truncate group-hover:text-brand-600 dark:group-hover:text-brand-400">
                      {item.title || 'Untitled'}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-400 mt-0.5">
                      {tab === 'with-me' ? (
                        <>
                          <Avatar name={item.owner_name} src={item.owner_avatar} size={16} />
                          <span className="truncate">{item.owner_name || item.owner_email}</span>
                        </>
                      ) : (
                        <>
                          <Avatar name={item.recipient_name} src={item.recipient_avatar} size={16} />
                          <span className="truncate">{item.recipient_name || item.recipient_email}</span>
                        </>
                      )}
                      <FiClock className="ml-1 shrink-0" />
                      <span>{timeAgo(item.note_updated_at || item.created_at)}</span>
                    </span>
                  </span>
                </Link>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      item.permission === 'edit'
                        ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/10'
                        : 'text-slate-500 bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    {item.permission === 'edit' ? 'Can edit' : 'Can view'}
                  </span>
                  {tab === 'by-me' && (
                    <>
                      <Select
                        value={item.permission}
                        onChange={(e) => handlePermission(item.id, e.target.value)}
                        className="w-32 !py-1.5 text-xs"
                      >
                        <option value="view">View</option>
                        <option value="edit">Edit</option>
                      </Select>
                      <Button variant="ghost" size="sm" onClick={() => handleRevoke(item.id)}>
                        Revoke
                      </Button>
                    </>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

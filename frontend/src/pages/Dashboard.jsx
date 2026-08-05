import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiActivity,
  FiBarChart2,
  FiBookOpen,
  FiClock,
  FiHardDrive,
  FiLayout,
  FiPlus,
  FiTrendingUp,
  FiZap,
} from 'react-icons/fi';
import { dashboardApi } from '../api/resources';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../hooks/useNotes';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useDashboardLayout } from '../hooks/useDashboardLayout';
import Button from '../components/ui/Button';
import Widget from '../components/dashboard/Widget';
import DashboardSkeleton from '../components/dashboard/DashboardSkeleton';
import DashboardError from '../components/dashboard/DashboardError';
import DashboardCustomize from '../components/dashboard/DashboardCustomize';
import StatsWidget from '../components/dashboard/widgets/StatsWidget';
import AnalyticsWidget from '../components/dashboard/widgets/AnalyticsWidget';
import QuickStatsWidget from '../components/dashboard/widgets/QuickStatsWidget';
import StorageWidget from '../components/dashboard/widgets/StorageWidget';
import RecentNotesWidget from '../components/dashboard/widgets/RecentNotesWidget';
import PersonalWidget from '../components/dashboard/widgets/PersonalWidget';
import ActivityWidget from '../components/dashboard/widgets/ActivityWidget';
import { bytesToSize } from '../utils/helpers';

const WIDGETS = [
  { key: 'stats', label: 'Statistics', icon: FiBarChart2, span: 'sm:col-span-2 lg:col-span-3', Widget: StatsWidget },
  { key: 'analytics', label: 'Activity analytics', icon: FiTrendingUp, span: 'lg:col-span-2', Widget: AnalyticsWidget },
  { key: 'quick', label: 'Quick stats', icon: FiZap, span: '', Widget: QuickStatsWidget },
  { key: 'recent', label: 'Recent notes', icon: FiClock, span: 'lg:col-span-2', Widget: RecentNotesWidget },
  { key: 'storage', label: 'Storage', icon: FiHardDrive, span: '', Widget: StorageWidget },
  { key: 'personal', label: 'Personal stats', icon: FiBookOpen, span: '', Widget: PersonalWidget },
  { key: 'activity', label: 'Recent activity', icon: FiActivity, span: 'lg:col-span-2', Widget: ActivityWidget },
];

const STORAGE_LEVELS = [
  { limit: 0.6, color: 'text-emerald-500', bar: 'bg-emerald-500' },
  { limit: 0.8, color: 'text-amber-500', bar: 'bg-amber-500' },
  { limit: 1.1, color: 'text-red-500', bar: 'bg-red-500' },
];

export default function Dashboard() {
  useDocumentTitle('Home');
  const { user } = useAuth();
  const navigate = useNavigate();
  const { createNote } = useNotes();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);

  const layout = useDashboardLayout(WIDGETS);
  const dragging = useRef(null);
  const [dragKey, setDragKey] = useState(null);
  const [overKey, setOverKey] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await dashboardApi.get();
      setData(data.data);
    } catch (e) {
      setError(e?.response?.data?.message || 'Could not load your dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const quickCreate = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const note = await createNote();
      navigate(`/notes/${note.id}/edit`, { state: { openEditor: true } });
    } catch {
      /* handled */
    } finally {
      setCreating(false);
    }
  };

  const handleDragStart = useCallback((key) => {
    dragging.current = key;
    setDragKey(key);
  }, []);

  const handleDragOver = useCallback(
    (key) => {
      if (overKey !== key) setOverKey(key);
      layout.setOrder((prev) => {
        const from = prev.indexOf(dragging.current);
        const to = prev.indexOf(key);
        if (from === -1 || to === -1 || from === to) return prev;
        const next = [...prev];
        next.splice(from, 1);
        next.splice(to, 0, dragging.current);
        return next;
      });
    },
    [overKey, layout]
  );

  const handleDragEnd = useCallback(() => {
    dragging.current = null;
    setDragKey(null);
    setOverKey(null);
  }, []);

  if (loading || !data) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return <DashboardError message={error} onRetry={load} />;
  }

  const stats = data.stats;
  const storage = stats.storage;
  const level =
    STORAGE_LEVELS.find((l) => storage.percent <= l.limit * 100) || STORAGE_LEVELS[STORAGE_LEVELS.length - 1];

  const visibleWidgets = layout.order
    .map((key) => WIDGETS.find((w) => w.key === key))
    .filter((w) => w && layout.isVisible(w.key));

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6 sm:p-8 bg-gradient-to-br from-brand-600 to-brand-800 !border-0 text-white shadow-lift"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back, {user?.name?.split(' ')[0]}!
            </h2>
            <p className="text-white/80 mt-1.5">
              You have {stats.total_notes} note{stats.total_notes === 1 ? '' : 's'} · {stats.pinned_notes} pinned ·{' '}
              {stats.trash_notes} in trash
            </p>
            <div className="mt-4 flex items-center gap-2 text-sm text-white/90">
              <FiHardDrive />
              <div className="w-36 h-1.5 rounded-full bg-white/20 overflow-hidden">
                <div
                  className={`h-full rounded-full ${level.bar}`}
                  style={{ width: `${Math.max(2, storage.percent)}%` }}
                />
              </div>
              <span>
                {bytesToSize(storage.used_bytes)} / {bytesToSize(storage.limit_bytes)}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button onClick={() => setCustomizeOpen(true)} className="bg-white/10 text-white hover:bg-white/20">
              <FiLayout /> Customize
            </Button>
            <Button onClick={quickCreate} loading={creating} className="bg-white text-brand-700 hover:bg-white/90">
              <FiPlus className="text-lg" /> New note
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {visibleWidgets.map((w) => (
            <motion.div
              key={w.key}
              layout
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className={`col-span-1 ${w.span}`}
            >
              <Widget
                id={w.key}
                title={w.label}
                icon={w.icon}
                dragging={dragKey === w.key}
                over={overKey === w.key}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragEnd={handleDragEnd}
              >
                <w.Widget data={data} />
              </Widget>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>

      <DashboardCustomize
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        registry={WIDGETS}
        order={layout.order}
        isVisible={layout.isVisible}
        onToggle={layout.setVisibility}
        onMove={layout.move}
        onReset={layout.reset}
      />
    </div>
  );
}

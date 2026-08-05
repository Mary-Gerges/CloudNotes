import { FiMapPin, FiShare2, FiTag, FiTrash2 } from 'react-icons/fi';

export default function QuickStatsWidget({ data }) {
  const stats = data?.stats || {};
  const rows = [
    { icon: FiMapPin, label: 'Pinned notes', value: stats.pinned_notes, tone: 'text-brand-500' },
    { icon: FiTag, label: 'Tags', value: stats.tags, tone: 'text-violet-500' },
    { icon: FiShare2, label: 'Shared with me', value: stats.shared_with_me, tone: 'text-emerald-500' },
    { icon: FiShare2, label: 'Shared by me', value: stats.shared_by_me, tone: 'text-blue-500' },
    { icon: FiTrash2, label: 'In trash', value: stats.trash_notes, tone: 'text-red-500' },
  ];

  return (
    <div className="space-y-3 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="flex items-center gap-3">
          <row.icon className={`text-lg ${row.tone}`} />
          <span className="flex-1 text-slate-600 dark:text-slate-300">{row.label}</span>
          <span className="font-semibold text-slate-900 dark:text-white tabular-nums">{row.value}</span>
        </div>
      ))}
    </div>
  );
}

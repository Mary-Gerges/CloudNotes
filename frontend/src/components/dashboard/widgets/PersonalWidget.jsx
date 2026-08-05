import { FiBookOpen, FiCalendar, FiTrendingUp, FiType, FiZap } from 'react-icons/fi';

const fmt = (n) => (n ?? 0).toLocaleString();

export default function PersonalWidget({ data }) {
  const p = data?.personal || {};
  const monthly = [
    { label: 'This month', value: fmt(p.monthly_notes) },
    { label: 'Last month', value: fmt(p.monthly_prev) },
  ];
  const delta =
    p.monthly_prev > 0
      ? Math.round(((p.monthly_notes - p.monthly_prev) / p.monthly_prev) * 100)
      : p.monthly_notes > 0
        ? 100
        : 0;

  const metrics = [
    { icon: FiZap, label: 'Day streak', value: `${p.streak_days || 0}d`, color: '#f59e0b' },
    { icon: FiBookOpen, label: 'Reading time', value: `${p.reading_minutes || 0} min`, color: '#6366f1' },
    { icon: FiType, label: 'Words written', value: fmt(p.words_total), color: '#8b5cf6' },
    { icon: FiCalendar, label: 'Most active day', value: p.most_active_day || '—', color: '#10b981' },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-3"
          >
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <m.icon style={{ color: m.color }} />
              {m.label}
            </div>
            <div className="text-base font-bold text-slate-900 dark:text-white mt-1 truncate">
              {m.value}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-slate-200/70 dark:border-slate-800 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
            <FiTrendingUp className="text-brand-500" />
            Monthly notes
          </span>
          <span
            className={`text-[11px] font-semibold ${
              delta > 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : delta < 0
                  ? 'text-red-500'
                  : 'text-slate-400'
            }`}
          >
            {delta > 0 ? '▲' : delta < 0 ? '▼' : '•'} {Math.abs(delta)}%
          </span>
        </div>
        <div className="mt-2.5 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-violet-500 transition-all duration-700"
            style={{
              width: `${Math.min(100, ((p.monthly_notes || 0) / Math.max(p.monthly_notes || 1, p.monthly_prev || 1)) * 100)}%`,
            }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[10px] text-slate-400">
          <span>This month · {fmt(p.monthly_notes)} notes</span>
          <span>Last · {fmt(p.monthly_prev)}</span>
        </div>
      </div>

      {(p.top_tags || []).length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {(p.top_tags || []).map((t) => (
            <span
              key={t.id}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium"
              style={{ backgroundColor: `${t.color}18`, color: t.color }}
            >
              #{t.name}
              <span className="opacity-70">{t.count}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

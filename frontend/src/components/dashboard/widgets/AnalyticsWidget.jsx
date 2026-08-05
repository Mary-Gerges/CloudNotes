import { useMemo, useState } from 'react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { FiFileText, FiMic, FiPaperclip, FiType } from 'react-icons/fi';

const PERIODS = [
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'yearly', label: 'Yearly' },
];

const SERIES = [
  { key: 'notes', label: 'Notes created', color: '#6366f1', icon: FiFileText },
  { key: 'words', label: 'Words written', color: '#8b5cf6', icon: FiType },
  { key: 'attachments', label: 'Attachments', color: '#10b981', icon: FiPaperclip },
];

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-800/95 backdrop-blur-sm shadow-lift px-3.5 py-3 text-xs">
      <p className="font-semibold text-slate-900 dark:text-white mb-1.5">{label}</p>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="flex items-center gap-2 py-0.5">
          <span className="w-2 h-2 rounded-full" style={{ background: entry.color || entry.stroke }} />
          <span className="text-slate-500 dark:text-slate-400">{entry.name}</span>
          <span className="ml-auto pl-4 font-semibold text-slate-900 dark:text-white tabular-nums">
            {Number(entry.value).toLocaleString()}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function AnalyticsWidget({ data }) {
  const [period, setPeriod] = useState('weekly');
  const [activeSeries, setActiveSeries] = useState(() =>
    Object.fromEntries(SERIES.map((s) => [s.key, true]))
  );

  const series = useMemo(() => {
    const points = data?.analytics?.[period] || [];
    return points.map((p) => ({
      ...p,
      words: p.words || 0,
      attachments: p.attachments || 0,
    }));
  }, [data, period]);

  const totals = useMemo(
    () => ({
      notes: series.reduce((sum, p) => sum + (p.notes || 0), 0),
      words: series.reduce((sum, p) => sum + (p.words || 0), 0),
      attachments: series.reduce((sum, p) => sum + (p.attachments || 0), 0),
    }),
    [series]
  );

  const isEmpty = series.every((p) => !p.notes && !p.words && !p.attachments);
  const enabled = SERIES.filter((s) => activeSeries[s.key]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
          {PERIODS.map((p) => (
            <button
              key={p.key}
              onClick={() => setPeriod(p.key)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                period === p.key
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {SERIES.map((s) => {
            const on = activeSeries[s.key];
            return (
              <button
                key={s.key}
                onClick={() => setActiveSeries((prev) => ({ ...prev, [s.key]: !prev[s.key] }))}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${
                  on
                    ? 'border-transparent text-white'
                    : 'border-slate-200 dark:border-slate-700 text-slate-400 opacity-60'
                }`}
                style={on ? { background: s.color } : undefined}
                aria-pressed={on}
              >
                <s.icon className="text-xs" />
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {SERIES.map((s) => (
          <div key={s.key} className="rounded-xl bg-slate-50 dark:bg-slate-800/50 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <s.icon style={{ color: s.color }} />
              {s.label}
            </div>
            <div className="text-lg font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
              {totals[s.key].toLocaleString()}
            </div>
          </div>
        ))}
      </div>

      {isEmpty ? (
        <div className="h-48 flex items-center justify-center text-sm text-slate-400">
          No activity in this period yet
        </div>
      ) : (
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart key={period} data={series} margin={{ top: 5, right: 5, bottom: 0, left: -18 }}>
              <defs>
                {SERIES.map((s) => (
                  <linearGradient key={s.key} id={`dashGrad_${s.key}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={s.color} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={s.color} stopOpacity={0.02} />
                  </linearGradient>
                ))}
              </defs>
              <CartesianGrid vertical={false} strokeDasharray="4 8" stroke="rgba(148,163,184,0.2)" />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#94a3b8' }}
                axisLine={false}
                tickLine={false}
                minTickGap={period === 'yearly' ? 8 : 28}
              />
              <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'rgba(148,163,184,0.35)', strokeWidth: 1 }} />
              {enabled.map((s) => (
                <Area
                  key={s.key}
                  type="monotone"
                  dataKey={s.key}
                  name={s.label}
                  stroke={s.color}
                  strokeWidth={2.5}
                  fill={`url(#dashGrad_${s.key})`}
                  animationDuration={700}
                  activeDot={{ r: 4 }}
                />
              ))}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

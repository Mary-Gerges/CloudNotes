import { FiArchive, FiFile, FiFileText, FiHardDrive, FiImage, FiMic, FiVideo } from 'react-icons/fi';
import { bytesToSize } from '../../../utils/helpers';

const TYPE_META = {
  image: { icon: FiImage, color: '#10b981' },
  document: { icon: FiFileText, color: '#6366f1' },
  pdf: { icon: FiFile, color: '#ef4444' },
  video: { icon: FiVideo, color: '#8b5cf6' },
  audio: { icon: FiMic, color: '#f59e0b' },
  other: { icon: FiArchive, color: '#64748b' },
};

export default function StorageWidget({ data }) {
  const storage = data?.stats?.storage;
  const breakdown = data?.storage_by_type;
  const percent = storage?.percent || 0;
  const types = breakdown?.types || [];

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - percent / 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="relative w-24 h-24 shrink-0">
          <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
            <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="9" className="stroke-slate-200 dark:stroke-slate-700" />
            <circle
              cx="50"
              cy="50"
              r={radius}
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              stroke="url(#storageRingGrad)"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              className="transition-all duration-700"
            />
            <defs>
              <linearGradient id="storageRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-lg font-bold text-slate-900 dark:text-white leading-none">{percent}%</span>
            <span className="text-[10px] text-slate-400 mt-0.5">used</span>
          </div>
        </div>

        <div className="min-w-0 text-sm">
          <p className="text-slate-900 dark:text-white font-semibold flex items-center gap-1.5">
            <FiHardDrive className="text-brand-500" />
            {bytesToSize(storage?.used_bytes)}
          </p>
          <p className="text-xs text-slate-400 mt-0.5">of {bytesToSize(storage?.limit_bytes)}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
            {breakdown?.total_count || 0} file{(breakdown?.total_count || 0) === 1 ? '' : 's'} stored
          </p>
        </div>
      </div>

      {types.length === 0 ? (
        <p className="text-xs text-slate-400 text-center py-2">Upload files to see the breakdown</p>
      ) : (
        <div className="space-y-2.5">
          {types.map((t) => {
            const meta = TYPE_META[t.type] || TYPE_META.other;
            const Icon = meta.icon;
            return (
              <div key={t.type} className="flex items-center gap-3">
                <span
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${meta.color}1a`, color: meta.color }}
                >
                  <Icon className="text-sm" />
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-300 font-medium">{t.label}</span>
                    <span className="text-slate-400">
                      {bytesToSize(t.bytes)}
                      {t.count > 0 && ` · ${t.count}`}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${t.percent}%`, background: meta.color }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

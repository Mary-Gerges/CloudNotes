import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';

export default function Pagination({ page, lastPage, total, onChange }) {
  if (!total) return null;

  const pages = [];
  const windowStart = Math.max(1, page - 2);
  const windowEnd = Math.min(lastPage, page + 2);
  for (let i = windowStart; i <= windowEnd; i++) pages.push(i);

  return (
    <div className="flex items-center justify-between gap-4 mt-6">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {total} item{total === 1 ? '' : 's'}
      </p>
      <div className="flex items-center gap-1">
        <button
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Previous page"
        >
          <FiChevronLeft />
        </button>
        {windowStart > 1 && (
          <>
            <button onClick={() => onChange(1)} className="px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
              1
            </button>
            {windowStart > 2 && <span className="px-1 text-slate-400">…</span>}
          </>
        )}
        {pages.map((p) => (
          <button
            key={p}
            onClick={() => onChange(p)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              p === page
                ? 'bg-brand-500 text-white shadow-soft'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {p}
          </button>
        ))}
        {windowEnd < lastPage && (
          <>
            {windowEnd < lastPage - 1 && <span className="px-1 text-slate-400">…</span>}
            <button onClick={() => onChange(lastPage)} className="px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
              {lastPage}
            </button>
          </>
        )}
        <button
          onClick={() => onChange(page + 1)}
          disabled={page >= lastPage}
          className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
          aria-label="Next page"
        >
          <FiChevronRight />
        </button>
      </div>
    </div>
  );
}

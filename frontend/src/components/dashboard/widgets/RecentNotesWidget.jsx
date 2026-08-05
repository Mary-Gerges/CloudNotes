import { Link } from 'react-router-dom';
import { FiClock, FiFolder, FiMapPin, FiStar } from 'react-icons/fi';
import Badge from '../../ui/Badge';
import EmptyState from '../../ui/EmptyState';
import { stripHtml, timeAgo } from '../../../utils/helpers';

export default function RecentNotesWidget({ data }) {
  const notes = data?.recent_notes || [];

  if (notes.length === 0) {
    return (
      <EmptyState
        title="No notes yet"
        message="Create a note and your most recent work will show up here."
        className="py-10"
      />
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {notes.slice(0, 6).map((n) => (
        <Link
          key={n.id}
          to={`/notes/${n.id}`}
          className="group rounded-xl border border-slate-200/70 dark:border-slate-800 p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-lift"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: n.color === '#ffffff' ? '#cbd5e1' : n.color }}
              />
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {n.title || 'Untitled'}
              </h4>
            </div>
            <div className="flex items-center gap-1.5 text-slate-400 shrink-0">
              {!!n.is_pinned && (
                <FiMapPin className="text-brand-500 group-hover:scale-110 transition-transform" aria-label="Pinned" />
              )}
              {!!n.is_favorite && (
                <FiStar className="fill-amber-400 text-amber-400" aria-label="Favorite" />
              )}
            </div>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-2 leading-relaxed">
            {stripHtml(n.rich_text || n.content || '') || <span className="italic">No content yet</span>}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            {n.folder && (
              <Badge color={n.folder.color}>
                <FiFolder className="text-[10px]" />
                {n.folder.name}
              </Badge>
            )}
            {(n.tags || []).slice(0, 2).map((t) => (
              <Badge key={t.id} color={t.color}>
                #{t.name}
              </Badge>
            ))}
            {(n.tags || []).length > 2 && (
              <span className="text-[10px] text-slate-400">+{(n.tags || []).length - 2}</span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-400">
            <FiClock className="text-[10px]" />
            {timeAgo(n.updated_at)}
          </div>
        </Link>
      ))}
    </div>
  );
}

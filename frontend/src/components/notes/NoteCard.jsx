import { Link } from 'react-router-dom';
import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import {
  FiStar,
  FiMapPin,
  FiFolder,
  FiClock,
  FiShare2,
  FiMoreVertical,
} from 'react-icons/fi';
import { timeAgo, stripHtml, isHexColor } from '../../utils/helpers';
import Badge from '../ui/Badge';
import Dropdown, { DropdownItem } from '../ui/Dropdown';
import { PRIORITIES } from '../../utils/constants';

const NoteCard = forwardRef(({ note, onAction }, ref) => {
  const priority = PRIORITIES.find((p) => p.value === note.priority);
  const isShared = Boolean(note.shared_by);

  const excerpt = stripHtml(note.rich_text || note.content || '');
  const hasColor = isHexColor(note.color) && note.color !== '#ffffff';

  return (
    <motion.div
      ref={ref}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.18 }}
      className="group"
    >
      <div
        className={`card p-5 h-full flex flex-col relative overflow-hidden hover:shadow-lift transition-shadow ${hasColor ? '' : 'bg-white dark:bg-slate-800/80'}`}
        style={hasColor ? { backgroundColor: note.color } : undefined}
      >
        {note.is_pinned && (
          <FiMapPin className="absolute top-4 right-4 text-brand-500" />
        )}

        <div className="flex items-center justify-between mb-2 gap-2">
          <div className="flex items-center gap-1.5 flex-wrap min-w-0">
            {isShared && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <FiShare2 />
                Shared
              </span>
            )}
            {priority && note.priority !== 'medium' && (
              <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wide ${priority.className}`}>
                {priority.label}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={() => onAction?.('favorite', note)}
              className={`p-1.5 rounded-lg transition-colors ${
                note.is_favorite
                  ? 'text-amber-400'
                  : 'text-slate-300 dark:text-slate-600 hover:text-amber-400'
              }`}
              aria-label="Toggle favorite"
            >
              <FiStar className="text-lg" fill={note.is_favorite ? 'currentColor' : 'none'} />
            </button>
            <Dropdown
              width="w-44"
              trigger={
                <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60" aria-label="Note actions">
                  <FiMoreVertical />
                </button>
              }
            >
              <DropdownItem onClick={() => onAction?.('edit', note)}>Open</DropdownItem>
              <DropdownItem onClick={() => onAction?.('duplicate', note)}>Duplicate</DropdownItem>
              <DropdownItem onClick={() => onAction?.('move', note)}>Move to folder…</DropdownItem>
              <DropdownItem onClick={() => onAction?.('share', note)}>Share…</DropdownItem>
              {note.is_archived ? (
                <DropdownItem onClick={() => onAction?.('unarchive', note)}>Unarchive</DropdownItem>
              ) : (
                <DropdownItem onClick={() => onAction?.('archive', note)}>Archive</DropdownItem>
              )}
              <DropdownItem danger onClick={() => onAction?.('delete', note)}>Trash</DropdownItem>
            </Dropdown>
          </div>
        </div>

        <Link to={`/notes/${note.id}`} className="flex-1 flex flex-col">
          <h3 className="font-semibold text-slate-900 dark:text-white line-clamp-2 mb-1.5 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
            {note.title || 'Untitled'}
          </h3>
          {excerpt && (
            <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3 flex-1">
              {excerpt}
            </p>
          )}
        </Link>

        {note.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-3">
            {note.tags.slice(0, 3).map((t) => (
              <Badge key={t.id} color={t.color}>
                {t.name}
              </Badge>
            ))}
            {note.tags.length > 3 && (
              <span className="text-[11px] text-slate-400 mt-1">+{note.tags.length - 3}</span>
            )}
          </div>
        )}

        <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100 dark:border-slate-700/60 text-[11px] text-slate-400 dark:text-slate-500">
          <span className="inline-flex items-center gap-1 min-w-0">
            <FiClock className="shrink-0" />
            <span className="truncate">{timeAgo(note.updated_at)}</span>
          </span>
          {note.folder?.name || note.folder_name ? (
            <span
              className="inline-flex items-center gap-1 truncate ml-2"
              style={{ color: note.folder?.color || note.folder_color || undefined }}
            >
              <FiFolder className="shrink-0" />
              <span className="truncate">{note.folder?.name || note.folder_name}</span>
            </span>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
});

export default NoteCard;

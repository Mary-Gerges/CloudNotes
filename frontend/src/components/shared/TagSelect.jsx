import { useState } from 'react';
import { FiPlus, FiX } from 'react-icons/fi';
import { useTags } from '../../hooks/useTags';
import Badge from '../ui/Badge';

export default function TagSelect({ value = [], onChange, allowCreate = true }) {
  const { tags } = useTags();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = tags.filter((t) => value.includes(t.id));
  const available = tags.filter(
    (t) => !value.includes(t.id) && t.name.toLowerCase().includes(query.toLowerCase())
  );

  const toggleTag = (id) => {
    if (value.includes(id)) {
      onChange(value.filter((v) => v !== id));
    } else {
      onChange([...value, id]);
    }
  };

  const removeTag = (id) => onChange(value.filter((v) => v !== id));

  return (
    <div className="relative">
      {selected.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {selected.map((t) => (
            <span key={t.id} className="inline-flex items-center gap-1">
              <Badge color={t.color}>{t.name}</Badge>
              <button
                type="button"
                onClick={() => removeTag(t.id)}
                className="text-slate-400 hover:text-red-500"
                aria-label={`Remove ${t.name}`}
              >
                <FiX className="text-xs" />
              </button>
            </span>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="input w-full flex items-center justify-between text-left text-sm"
      >
        <span className="text-slate-400">{selected.length ? `${selected.length} tag${selected.length > 1 ? 's' : ''} selected` : 'Select tags…'}</span>
        <FiPlus className="text-slate-400" />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full rounded-xl glass shadow-lift py-2">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tags…"
            className="mx-3 mb-2 input text-sm px-3 py-1.5"
          />
          <div className="max-h-48 overflow-y-auto">
            {available.length === 0 && (
              <p className="px-3.5 py-2 text-sm text-slate-400">
                {query ? 'No matching tags' : 'No tags yet'}
              </p>
            )}
            {available.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => toggleTag(t.id)}
                className="w-full text-left px-3.5 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 flex items-center gap-2"
              >
                <Badge color={t.color}>{t.name}</Badge>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

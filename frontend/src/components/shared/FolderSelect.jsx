import { useState } from 'react';
import { FiChevronDown, FiFolder } from 'react-icons/fi';
import { useFolders } from '../../hooks/useFolders';

export default function FolderSelect({ value, onChange, allowNone = true }) {
  const { folders } = useFolders();
  const [open, setOpen] = useState(false);

  const flatten = (list = [], depth = 0, out = []) => {
    list.forEach((f) => {
      out.push({ ...f, depth });
      flatten(f.children || f.child_folders, depth + 1, out);
    });
    return out;
  };

  const flat = flatten(folders);
  const current = flat.find((f) => f.id === value);

  const selectItem = (id) => {
    onChange(id);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="input w-full flex items-center justify-between text-left"
      >
        <span className="flex items-center gap-2 truncate">
          <FiFolder className="text-slate-400 shrink-0" />
          <span className={value ? 'text-slate-900 dark:text-white' : 'text-slate-400'}>
            {current ? current.name : allowNone ? 'No folder' : 'Select folder…'}
          </span>
        </span>
        <FiChevronDown className="text-slate-400 shrink-0" />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-full max-h-60 overflow-y-auto rounded-xl glass shadow-lift py-1.5">
          {allowNone && (
            <button
              type="button"
              onClick={() => selectItem(null)}
              className="w-full text-left px-3.5 py-2 text-sm text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/60"
            >
              No folder
            </button>
          )}
          {flat.length === 0 && (
            <p className="px-3.5 py-3 text-sm text-slate-400">No folders yet</p>
          )}
          {flat.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => selectItem(f.id)}
              className={`w-full text-left px-3.5 py-2 text-sm flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-700/60 ${
                f.id === value
                  ? 'text-brand-600 dark:text-brand-400 font-medium'
                  : 'text-slate-700 dark:text-slate-200'
              }`}
              style={{ paddingLeft: 14 + f.depth * 16 }}
            >
              <FiFolder className="shrink-0 opacity-70" />
              <span className="truncate">{f.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

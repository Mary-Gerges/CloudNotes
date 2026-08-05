import { useRef, useState, useEffect, useCallback } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

export default function Dropdown({
  trigger,
  children,
  align = 'right',
  width = 'w-48',
  className = '',
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const close = useCallback(() => setOpen(false), []);

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div
          onClick={() => setOpen(false)}
          className={`absolute z-40 mt-2 ${width} rounded-xl glass shadow-lift py-1.5 ${
            align === 'right' ? 'right-0' : 'left-0'
          } ${className}`}
        >
          {typeof children === 'function' ? children(close) : children}
        </div>
      )}
    </div>
  );
}

export const DropdownItem = ({ icon: Icon, children, onClick, danger = false }) => (
  <button
    onClick={(e) => onClick?.(e)}
    className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-sm transition-colors ${
      danger
        ? 'text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10'
        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60'
    }`}
  >
    {Icon && <Icon className="text-base opacity-80" />}
    <span className="truncate">{children}</span>
  </button>
);

export const DropdownHeader = ({ children }) => (
  <div className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
    {children}
  </div>
);

export const DropdownDivider = () => (
  <div className="my-1 h-px bg-slate-200/70 dark:bg-slate-700/70" />
);

export { FiChevronDown, FiCheck };

import { memo } from 'react';
import { FiMenu } from 'react-icons/fi';

/**
 * Dashboard widget shell: header with drag handle + children.
 * Drag-and-drop is delegated to the parent through callbacks.
 * Column spans are controlled by the parent grid wrapper.
 */
function Widget({ id, title, icon: Icon, actions, children, dragging, over, onDragStart, onDragOver, onDragEnd }) {
  return (
    <section
      draggable
      onDragStart={(e) => {
        if (!e.target.closest('[data-drag-handle]')) {
          e.preventDefault();
          return;
        }
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
        onDragStart?.(id);
      }}
      onDragOver={(e) => {
        e.preventDefault();
        if (over !== id) onDragOver?.(id);
      }}
      onDrop={(e) => e.preventDefault()}
      onDragEnd={() => onDragEnd?.()}
      className={`card group h-full transition-shadow duration-200 ${
        dragging ? 'opacity-40 shadow-none' : 'hover:shadow-lift'
      } ${over ? 'ring-2 ring-brand-500/60' : ''}`}
      aria-label={title}
    >
      <header className="flex items-center justify-between px-5 pt-4 pb-3 select-none">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            data-drag-handle
            title="Drag to reorder"
            className="cursor-grab active:cursor-grabbing -ml-1 p-1 rounded-lg text-slate-300 dark:text-slate-600 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            aria-label={`Move ${title}`}
          >
            <FiMenu className="text-base" />
          </button>
          {Icon && <Icon className="text-brand-500 dark:text-brand-400 text-base" />}
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white truncate">{title}</h3>
        </div>
        {actions && <div className="flex items-center gap-1 shrink-0">{actions}</div>}
      </header>
      <div className="px-5 pb-5">{children}</div>
    </section>
  );
}

export default memo(Widget);

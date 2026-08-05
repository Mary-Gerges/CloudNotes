import { FiChevronDown, FiChevronUp, FiRotateCcw } from 'react-icons/fi';
import Modal from '../ui/Modal';

export default function DashboardCustomize({ open, onClose, registry, order, isVisible, onToggle, onMove, onReset }) {
  return (
    <Modal open={open} onClose={onClose} title="Customize dashboard" size="sm">
      <div className="space-y-2">
        {order.map((key, index) => {
          const widget = registry.find((w) => w.key === key);
          if (!widget) return null;
          const visible = isVisible(key);
          return (
            <div
              key={key}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
                visible
                  ? 'border-slate-200/70 dark:border-slate-800'
                  : 'border-slate-100 dark:border-slate-800/60 opacity-50'
              }`}
            >
              <widget.icon className="text-brand-500 text-base shrink-0" />
              <span className="flex-1 text-sm text-slate-700 dark:text-slate-200 truncate">{widget.label}</span>
              <button
                type="button"
                disabled={!visible || index === 0}
                onClick={() => onMove(key, -1)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
                aria-label={`Move ${widget.label} up`}
              >
                <FiChevronUp />
              </button>
              <button
                type="button"
                disabled={!visible || index === order.length - 1}
                onClick={() => onMove(key, 1)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 transition-colors"
                aria-label={`Move ${widget.label} down`}
              >
                <FiChevronDown />
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={visible}
                onClick={() => onToggle(key, !visible)}
                className={`relative w-9 h-5 rounded-full transition-colors ${
                  visible ? 'bg-brand-600' : 'bg-slate-200 dark:bg-slate-700'
                }`}
                aria-label={`Toggle ${widget.label}`}
              >
                <span
                  className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                    visible ? 'left-[18px]' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
      <button
        type="button"
        onClick={onReset}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-brand-600 dark:text-brand-400 hover:underline"
      >
        <FiRotateCcw /> Reset layout
      </button>
      <p className="mt-2 text-[11px] text-slate-400">Drag the grip on any widget to reorder it directly on the page.</p>
    </Modal>
  );
}

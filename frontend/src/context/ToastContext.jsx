import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiInfo,
  FiX,
} from 'react-icons/fi';

const ToastContext = createContext(null);

let toastId = 0;

const STYLES = {
  success: { icon: FiCheckCircle, ring: 'text-emerald-500', bar: 'bg-emerald-500' },
  error: { icon: FiAlertTriangle, ring: 'text-red-500', bar: 'bg-red-500' },
  info: { icon: FiInfo, ring: 'text-brand-500', bar: 'bg-brand-500' },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (type, message, title) => {
      const id = ++toastId;
      setToasts((list) => [...list, { id, type, message, title }]);
      setTimeout(() => dismiss(id), 4200);
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (message, title) => push('success', message, title),
      error: (message, title) => push('error', message, title),
      info: (message, title) => push('info', message, title),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2.5 max-w-sm">
        <AnimatePresence>
          {toasts.map((t) => {
            const style = STYLES[t.type] || STYLES.info;
            const Icon = style.icon;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, transition: { duration: 0.18 } }}
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="relative overflow-hidden glass rounded-2xl px-4 py-3 pr-10 shadow-lift flex items-start gap-3"
              >
                <span className={`absolute inset-y-0 left-0 w-1 ${style.bar}`} />
                <Icon className={`mt-0.5 shrink-0 text-lg ${style.ring}`} />
                <div className="min-w-0">
                  {t.title && (
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.title}</p>
                  )}
                  <p className="text-sm text-slate-600 dark:text-slate-300 break-words">{t.message}</p>
                </div>
                <button
                  onClick={() => dismiss(t.id)}
                  className="absolute top-2.5 right-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                  aria-label="Dismiss"
                >
                  <FiX />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
};

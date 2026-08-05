import { useCallback, useEffect, useMemo, useState } from 'react';

const ORDER_KEY = 'cn_dash_order_v1';
const VISIBLE_KEY = 'cn_dash_visible_v1';

/**
 * Persisted dashboard widget layout: ordering + visibility.
 * Widgets not present in the saved data keep their registry defaults.
 */
export function useDashboardLayout(registry) {
  const defaults = useMemo(() => registry.map((w) => w.key), [registry]);
  const allKeys = useMemo(() => new Set(defaults), [defaults]);

  const [order, setOrder] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
      if (Array.isArray(saved)) {
        const valid = saved.filter((k) => allKeys.has(k));
        const missing = defaults.filter((k) => !valid.includes(k));
        return [...valid, ...missing];
      }
    } catch {
      /* ignore */
    }
    return defaults;
  });

  const [visible, setVisible] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(VISIBLE_KEY) || '{}');
      if (saved && typeof saved === 'object') return saved;
    } catch {
      /* ignore */
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  }, [order]);

  useEffect(() => {
    localStorage.setItem(VISIBLE_KEY, JSON.stringify(visible));
  }, [visible]);

  const isVisible = useCallback((key) => visible[key] !== false, [visible]);

  const setVisibility = useCallback(
    (key, on) =>
      setVisible((prev) => {
        const next = { ...prev, [key]: !!on };
        return next;
      }),
    []
  );

  const move = useCallback(
    (key, direction) =>
      setOrder((prev) => {
        const from = prev.indexOf(key);
        const to = from + direction;
        if (from === -1 || to < 0 || to >= prev.length) return prev;
        const next = [...prev];
        next.splice(from, 1);
        next.splice(to, 0, key);
        return next;
      }),
    []
  );

  const reset = useCallback(() => {
    setOrder(defaults);
    setVisible({});
  }, [defaults]);

  return { order, setOrder, isVisible, setVisibility, move, reset };
}

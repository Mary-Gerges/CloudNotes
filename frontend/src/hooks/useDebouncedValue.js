import { useState, useRef, useEffect, useCallback } from 'react';

export default function useDebouncedValue(value, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  const [searching, setSearching] = useState(false);
  const timer = useRef(null);

  useEffect(() => {
    setSearching(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      setDebounced(value);
      setSearching(false);
    }, delay);
    return () => clearTimeout(timer.current);
  }, [value, delay]);

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    setDebounced(value);
    setSearching(false);
  }, [value]);

  return [debounced, searching, flush];
}

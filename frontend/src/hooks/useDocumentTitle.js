import { useEffect } from 'react';

export default function useDocumentTitle(title) {
  useEffect(() => {
    const base = 'CloudNotes';
    document.title = title ? `${title} · ${base}` : base;
  }, [title]);
}

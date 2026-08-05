import { useState } from 'react';
import { FiMenu, FiPlus } from 'react-icons/fi';
import { useNavigate, useLocation } from 'react-router-dom';
import NotificationBell from './NotificationBell';
import UserMenu from './UserMenu';
import { useAuth } from '../../context/AuthContext';
import { useNotes } from '../../hooks/useNotes';

export default function Topbar({ onOpenSidebar }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [creating, setCreating] = useState(false);
  const { createNote } = useNotes();

  const pageTitle = {
    '/': 'Home',
    '/notes': 'My Notes',
    '/favorites': 'Favorites',
    '/folders': 'Folders',
    '/tags': 'Tags',
    '/shared-with-me': 'Shared with me',
    '/archive': 'Archive',
    '/trash': 'Trash',
    '/profile': 'My Profile',
    '/notifications': 'Notifications',
  };

  const title = Object.entries(pageTitle).find(([path]) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path)
  )?.[1] || 'CloudNotes';

  const handleNewNote = async () => {
    if (creating) return;
    setCreating(true);
    try {
      const note = await createNote();
      navigate(`/notes/${note.id}/edit`, { state: { openEditor: true } });
    } catch {
      // Toast handled inside useNotes
    } finally {
      setCreating(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 flex items-center gap-3 px-4 sm:px-6 glass border-b border-slate-200/60 dark:border-slate-800">
      <button
        onClick={onOpenSidebar}
        className="lg:hidden p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        aria-label="Open menu"
      >
        <FiMenu className="text-xl" />
      </button>

      <h1 className="text-lg font-semibold text-slate-900 dark:text-white truncate">{title}</h1>

      <div className="flex-1" />

      <button
        onClick={handleNewNote}
        disabled={creating}
        className="btn btn-primary px-3 sm:px-4 py-2 text-sm"
      >
        <FiPlus className="text-lg" />
        <span className="hidden sm:inline">{creating ? 'Creating…' : 'New Note'}</span>
      </button>

      <NotificationBell />
      <UserMenu />
    </header>
  );
}

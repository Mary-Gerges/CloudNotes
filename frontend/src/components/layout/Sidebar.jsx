import { NavLink, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiHome,
  FiFileText,
  FiStar,
  FiFolder,
  FiTag,
  FiUsers,
  FiShare2,
  FiArchive,
  FiTrash2,
  FiShield,
  FiX,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';
import Avatar from '../ui/Avatar';

const NAV = [
  { to: '/', label: 'Home', icon: FiHome, end: true },
  { to: '/notes', label: 'My Notes', icon: FiFileText },
  { to: '/favorites', label: 'Favorites', icon: FiStar },
  { to: '/folders', label: 'Folders', icon: FiFolder },
  { to: '/tags', label: 'Tags', icon: FiTag },
  { to: '/shared-with-me', label: 'Shared with me', icon: FiUsers },
  { to: '/archive', label: 'Archive', icon: FiArchive },
  { to: '/trash', label: 'Trash', icon: FiTrash2 },
];

export default function Sidebar({ open, onClose }) {
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const [activeSection, setActiveSection] = useState('');

  useEffect(() => {
    setActiveSection(location.pathname);
  }, [location.pathname]);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:sticky top-0 z-50 h-screen w-64 flex flex-col glass border-r border-slate-200/60 dark:border-slate-800 transition-transform duration-200 ${
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-slate-200/60 dark:border-slate-800">
          <NavLink to="/" className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-soft">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 3.5h14a1.5 1.5 0 011.5 1.5v14a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 19V5A1.5 1.5 0 015 3.5z"
                  stroke="white"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </span>
            <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              Cloud<span className="text-brand-500">Notes</span>
            </span>
          </NavLink>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            aria-label="Close menu"
          >
            <FiX className="text-xl" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors relative ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-active"
                      className="absolute left-0 w-1 h-5 rounded-r-full bg-brand-500"
                    />
                  )}
                  <Icon className="text-lg shrink-0" />
                  <span className="truncate">{label}</span>
                </>
              )}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div className="pt-4 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Admin
              </div>
              <NavLink
                to="/admin"
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-500/10'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`
                }
              >
                <FiShield className="text-lg" />
                Admin Panel
              </NavLink>
            </>
          )}
        </nav>

        <div className="p-3 border-t border-slate-200/60 dark:border-slate-800">
          <div className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <Avatar name={user?.name} src={user?.avatar} size={36} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                {user?.name}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user?.email}</p>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </aside>
    </>
  );
}

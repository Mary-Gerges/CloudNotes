import { Link } from 'react-router-dom';
import ThemeToggle from '../ui/ThemeToggle';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="mb-8 flex flex-col items-center text-center">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-soft">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 3.5h14a1.5 1.5 0 011.5 1.5v14a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 19V5A1.5 1.5 0 015 3.5z"
                    stroke="white"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                  <path d="M7.5 8.5h9M7.5 12h9M7.5 15.5h5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </span>
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              Cloud<span className="text-brand-500">Notes</span>
            </h1>
            {title && <h2 className="mt-1 text-lg font-semibold text-slate-800 dark:text-slate-200">{title}</h2>}
            {subtitle && (
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{subtitle}</p>
            )}
          </div>

          <div className="card p-6 sm:p-8">{children}</div>

          {footer && <p className="text-sm text-center text-slate-500 dark:text-slate-400 mt-6">{footer}</p>}
        </div>
      </div>
    </div>
  );
}

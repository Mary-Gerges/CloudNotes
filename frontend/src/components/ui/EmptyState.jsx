import { FiSearch, FiFolder, FiTag, FiInbox } from 'react-icons/fi';

export default function EmptyState({
  icon = 'inbox',
  title = 'Nothing here yet',
  message,
  action,
  className = '',
}) {
  const Icon = { search: FiSearch, folder: FiFolder, tag: FiTag, inbox: FiInbox }[icon] || FiInbox;

  return (
    <div className={`flex flex-col items-center justify-center text-center py-16 px-6 ${className}`}>
      <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-400 dark:text-slate-500">
        <Icon className="text-3xl" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      {message && (
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm">{message}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

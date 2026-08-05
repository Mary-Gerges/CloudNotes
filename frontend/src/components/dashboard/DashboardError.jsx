import { FiAlertTriangle, FiRefreshCw } from 'react-icons/fi';
import Button from '../ui/Button';

export default function DashboardError({ message = 'Could not load your dashboard.', onRetry }) {
  return (
    <div className="card p-10 flex flex-col items-center justify-center text-center">
      <span className="w-14 h-14 rounded-2xl bg-red-50 dark:bg-red-500/10 text-red-500 flex items-center justify-center text-2xl mb-4">
        <FiAlertTriangle />
      </span>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">Something went wrong</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5 max-w-sm">{message}</p>
      <Button onClick={onRetry} className="mt-5">
        <FiRefreshCw /> Try again
      </Button>
    </div>
  );
}

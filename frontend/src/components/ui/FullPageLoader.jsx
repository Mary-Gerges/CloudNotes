import Spinner from './Spinner';

export default function FullPageLoader({ label = 'Loading…' }) {
  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center gap-3 text-slate-500 dark:text-slate-400">
      <Spinner size={36} />
      <p className="text-sm">{label}</p>
    </div>
  );
}

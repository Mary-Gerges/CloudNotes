import { Link } from 'react-router-dom';
import { FiSearch } from 'react-icons/fi';
import Button from '../components/ui/Button';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Not found');
  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="text-center">
        <span className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-400 dark:text-slate-500">
          <FiSearch className="text-3xl" />
        </span>
        <h1 className="text-6xl font-bold text-slate-900 dark:text-white">404</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-2 mb-6">This page could not be found.</p>
        <Link to="/">
          <Button>Back home</Button>
        </Link>
      </div>
    </div>
  );
}

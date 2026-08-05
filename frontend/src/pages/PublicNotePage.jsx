import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { FiArrowLeft } from 'react-icons/fi';
import { sharedApi } from '../api/notes';
import { getErrorMessage } from '../api/client';
import { isHexColor, timeAgo } from '../utils/helpers';
import NoteViewer from '../components/notes/NoteViewer';
import Spinner from '../components/ui/Spinner';
import Avatar from '../components/ui/Avatar';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function PublicNotePage() {
  const { token } = useParams();
  useDocumentTitle('Shared note');

  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    setNote(null);
    sharedApi
      .get(token)
      .then(({ data }) => {
        setNote(data.data);
        if (data.data?.title) document.title = `${data.data.title} · CloudNotes`;
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-400 transition-colors"
          >
            <FiArrowLeft /> Sign in to CloudNotes
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            CloudNotes
          </span>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Spinner />
          </div>
        ) : error ? (
          <div className="card p-10 text-center">
            <p className="text-3xl mb-3">🔒</p>
            <h1 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              This link is invalid or has been revoked
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{error}</p>
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold px-5 py-2.5 transition-colors"
            >
              Go to CloudNotes
            </Link>
          </div>
        ) : (
          <article
            className="card overflow-hidden"
            style={isHexColor(note.color) && note.color !== '#ffffff' ? { backgroundColor: note.color } : undefined}
          >
            <div className="px-6 sm:px-8 pt-6 sm:pt-8">
              <div className="flex items-center gap-3 mb-5">
                <Avatar name={note.owner?.name} src={note.owner?.avatar} size={36} />
                <div>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-100">
                    {note.owner?.name || note.owner?.email || 'Someone'}
                  </p>
                  <p className="text-xs text-slate-400">
                    Updated {timeAgo(note.updated_at)}
                  </p>
                </div>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-6">
                {note.title || 'Untitled'}
              </h1>
            </div>
            <div className="px-6 sm:px-8 pb-8">
              <NoteViewer html={note.rich_text} />
            </div>
          </article>
        )}
      </div>
    </div>
  );
}

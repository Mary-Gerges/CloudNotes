import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { notesApi } from '../api/notes';
import { useNotes } from '../hooks/useNotes';
import useDebouncedValue from '../hooks/useDebouncedValue';
import { getErrorMessage } from '../api/client';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/shared/PageHeader';
import NoteFilters from '../components/notes/NoteFilters';
import NotesGrid from '../components/notes/NotesGrid';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/ui/Pagination';
import FullPageLoader from '../components/ui/FullPageLoader';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ShareModal from '../components/notes/ShareModal';
import MoveToFolderModal from '../components/shared/MoveToFolderModal';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { FiPlus, FiTrash2, FiArchive } from 'react-icons/fi';

const PER_PAGE = 24;

export default function NotesBrowser({
  title,
  subtitle,
  status = 'active',
  favoriteOnly = false,
  pinnedOnly = false,
  tagId = null,
  folderId = null,
  emptyTitle = 'No notes found',
  emptyMessage = 'Create a note to get started.',
}) {
  useDocumentTitle(title);
  const navigate = useNavigate();
  const toast = useToast();
  const { deleteNote, duplicateNote, toggleFavorite, togglePin } = useNotes();

  const [notes, setNotes] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebouncedValue(search, 450);
  const [sort, setSort] = useState('updated_desc');
  const [error, setError] = useState('');

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [shareNote, setShareNote] = useState(null);
  const [moveNote, setMoveNote] = useState(null);
  const [actionBusy, setActionBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {
        page,
        per_page: PER_PAGE,
        sort,
        status,
      };
      if (favoriteOnly) params.favorite = 1;
      if (pinnedOnly) params.pinned = 1;
      if (tagId) params.tag_id = tagId;
      if (folderId) params.folder_id = folderId;
      if (debouncedSearch) params.q = debouncedSearch;

      const { data } = await notesApi.list(params);
      setNotes(data.data);
      setTotal(data.meta?.total || 0);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, sort, status, favoriteOnly, pinnedOnly, tagId, folderId, debouncedSearch]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, tagId, folderId]);

  const handleAction = async (action, note) => {
    try {
      if (action === 'edit') {
        navigate(`/notes/${note.id}`);
      } else if (action === 'favorite') {
        const isFav = await toggleFavorite(note.id);
        setNotes((list) => list.map((n) => (n.id === note.id ? { ...n, is_favorite: isFav } : n)));
        if (favoriteOnly && !isFav) {
          setNotes((list) => list.filter((n) => n.id !== note.id));
          setTotal((t) => t - 1);
        }
      } else if (action === 'pin') {
        const isPinned = await togglePin(note.id);
        setNotes((list) => list.map((n) => (n.id === note.id ? { ...n, is_pinned: isPinned } : n)));
      } else if (action === 'duplicate') {
        const dup = await duplicateNote(note.id);
        if (dup) {
          setNotes((list) => [dup, ...list]);
          setTotal((t) => t + 1);
        }
      } else if (action === 'archive') {
        await notesApi.archive(note.id);
        toast.success('Note archived');
        setNotes((list) => list.filter((n) => n.id !== note.id));
        setTotal((t) => t - 1);
      } else if (action === 'unarchive') {
        await notesApi.unarchive(note.id);
        toast.success('Note restored');
        setNotes((list) => list.filter((n) => n.id !== note.id));
        setTotal((t) => t - 1);
      } else if (action === 'delete') {
        setConfirmDelete(note);
      } else if (action === 'share') {
        setShareNote(note);
      } else if (action === 'move') {
        setMoveNote(note);
      }
    } catch {
      // Handled by hooks / toast
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setActionBusy(true);
    try {
      await deleteNote(confirmDelete.id);
      setNotes((list) => list.filter((n) => n.id !== confirmDelete.id));
      setTotal((t) => t - 1);
      setConfirmDelete(null);
    } catch {
      // handled
    } finally {
      setActionBusy(false);
    }
  };

  const handleMove = async (folderId) => {
    if (!moveNote) return;
    setActionBusy(true);
    try {
      await notesApi.move(moveNote.id, folderId);
      toast.success('Note moved');
      setMoveNote(null);
      if (folderId && folderId !== moveNote.folder_id) {
        setNotes((list) => list.filter((n) => n.id !== moveNote.id));
        setTotal((t) => t - 1);
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setActionBusy(false);
    }
  };

  const lastPage = Math.max(1, Math.ceil(total / PER_PAGE));

  const newNotePath = () => {
    const params = new URLSearchParams();
    if (folderId) params.set('folder_id', folderId);
    if (tagId) params.set('tag_id', tagId);
    const qs = params.toString();
    return qs ? `/notes/new?${qs}` : '/notes/new';
  };

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        actions={
          <Button icon={FiPlus} onClick={() => navigate(newNotePath())}>
            New note
          </Button>
        }
      />

      <NoteFilters
        search={search}
        onSearch={setSearch}
        sort={sort}
        onSort={setSort}
        status={status === 'active' ? null : status}
        onStatus={(value) => {
          if (value === 'active') navigate('/notes');
          else if (value === 'archived') navigate('/archive');
          else navigate('/trash');
        }}
      />

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card p-5 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/3" />
              <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-3/4" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full" />
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-2/3" />
            </div>
          ))}
        </div>
      ) : error ? (
        <EmptyState icon="inbox" title="Something went wrong" message={error} />
      ) : notes.length === 0 ? (
        <EmptyState
          icon="inbox"
          title={emptyTitle}
          message={emptyMessage}
          action={
            <Button icon={FiPlus} onClick={() => navigate(newNotePath())}>
              Create a note
            </Button>
          }
        />
      ) : (
        <>
          <NotesGrid notes={notes} onAction={handleAction} />
          <Pagination page={page} lastPage={lastPage} total={total} onChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
        loading={actionBusy}
        danger
        title="Move to trash?"
        message="The note can be restored from the trash later."
        confirmText="Move to trash"
      />

      <ShareModal
        open={Boolean(shareNote)}
        note={shareNote}
        onClose={() => setShareNote(null)}
        onShared={() => {
          setShareNote(null);
        }}
      />

      <MoveToFolderModal
        open={Boolean(moveNote)}
        onClose={() => setMoveNote(null)}
        currentFolderId={moveNote?.folder_id}
        onConfirm={handleMove}
        loading={actionBusy}
      />
    </div>
  );
}

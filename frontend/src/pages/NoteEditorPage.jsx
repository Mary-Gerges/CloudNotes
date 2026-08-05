import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams, useSearchParams, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiArrowLeft, FiSave, FiStar, FiMapPin, FiArchive, FiTrash2, FiCopy, FiShare2, FiFolder, FiTag, FiFlag } from 'react-icons/fi';
import { notesApi } from '../api/notes';
import { useNotes } from '../hooks/useNotes';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';
import Button from '../components/ui/Button';
import Spinner from '../components/ui/Spinner';
import FullPageLoader from '../components/ui/FullPageLoader';
import RichTextEditor from '../components/notes/RichTextEditor';
import NoteViewer from '../components/notes/NoteViewer';
import ColorPicker from '../components/shared/ColorPicker';
import FolderSelect from '../components/shared/FolderSelect';
import TagSelect from '../components/shared/TagSelect';
import ShareModal from '../components/notes/ShareModal';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { timeAgo, isHexColor, stripHtml } from '../utils/helpers';
import { PRIORITIES } from '../utils/constants';
import useDocumentTitle from '../hooks/useDocumentTitle';
import { useAuth } from '../context/AuthContext';

export default function NoteEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const toast = useToast();
  const { user } = useAuth();
  const { updateNote, deleteNote, duplicateNote, toggleFavorite, togglePin } = useNotes();
  useDocumentTitle('Note');

  const isNew = !id;
  const initialFolder = searchParams.get('folder_id');
  const initialTag = searchParams.get('tag_id');
  const [note, setNote] = useState(null);
  const [meta, setMeta] = useState({ permission: 'edit', owned: true });
  const [loading, setLoading] = useState(!isNew);
  const [notFound, setNotFound] = useState(false);

  const [editing, setEditing] = useState(isNew || Boolean(location.state?.openEditor));
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [color, setColor] = useState('#ffffff');
  const [priority, setPriority] = useState('medium');
  const [folderId, setFolderId] = useState(initialFolder ? Number(initialFolder) : null);
  const [tags, setTags] = useState(initialTag ? [Number(initialTag)] : []);

  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const saveTimer = useRef(null);
  const creatingRef = useRef(false);
  const loadedRef = useRef(false);
  const skipSyncRef = useRef(false);

  const canEdit = meta.owned || meta.permission === 'edit';

  const loadNote = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await notesApi.get(id);
      setNote(data.data);
      setMeta({
        permission: data.meta?.permission || 'edit',
        owned: Boolean(data.meta?.owned),
      });
      setTitle(data.data.title || '');
      setBody(data.data.rich_text || '');
      setColor(data.data.color || '#ffffff');
      setPriority(data.data.priority || 'medium');
      setFolderId(data.data.folder_id ?? null);
      setTags((data.data.tags || []).map((t) => t.id));
      loadedRef.current = true;
      skipSyncRef.current = true;
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
      else toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    if (id) loadNote();
  }, [id, loadNote]);

  const { createNote } = useNotes();

  const createIfNeeded = useCallback(async () => {
    if (creatingRef.current) return;
    creatingRef.current = true;
    setSaving(true);
    try {
      const created = await createNote({ title, rich_text: body, color, priority, folder_id: folderId, tags });
      setNote(created);
      setDirty(false);
      setLastSaved(new Date());
      toast.success('Note created');
    } catch {
      // handled
    } finally {
      setSaving(false);
      creatingRef.current = false;
    }
  }, [createNote, title, body, color, priority, folderId, tags, toast]);

  const persist = useCallback(async () => {
    if (!dirty || !note) return;
    setSaving(true);
    try {
      const updated = await updateNote(note.id, {
        title,
        rich_text: body,
        color,
        priority,
        folder_id: folderId,
        tags,
      });
      setNote(updated);
      setDirty(false);
      setLastSaved(new Date());
    } catch {
      // toast handled
    } finally {
      setSaving(false);
    }
  }, [dirty, note, title, body, color, priority, folderId, tags, updateNote]);

  useEffect(() => {
    if (!editing || !canEdit) return;

    if (skipSyncRef.current) {
      skipSyncRef.current = false;
      return;
    }

    if (!note) {
      const hasContent = title.trim() !== '' || stripHtml(body) !== '';
      if (!hasContent || creatingRef.current) return;
      createIfNeeded();
      return;
    }

    setDirty(true);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(persist, 1800);
    return () => clearTimeout(saveTimer.current);
  }, [title, body, color, priority, folderId, tags, editing]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreateSave = async () => {
    if (note) {
      setSaving(true);
      try {
        const updated = await updateNote(note.id, {
          title,
          rich_text: body,
          color,
          priority,
          folder_id: folderId,
          tags,
        });
        setNote(updated);
        setDirty(false);
        setLastSaved(new Date());
      } catch {
        // handled
      } finally {
        setSaving(false);
      }
    } else {
      await createIfNeeded();
    }
  };

  const handleExit = () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    navigate(-1);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteNote(note.id);
      navigate('/notes');
    } catch {
      // handled
    } finally {
      setDeleting(false);
    }
  };

  const handleArchive = async () => {
    try {
      if (note.is_archived) {
        await notesApi.unarchive(note.id);
        toast.success('Note restored');
      } else {
        await notesApi.archive(note.id);
        toast.success('Note archived');
      }
      const { data } = await notesApi.get(note.id);
      setNote(data.data);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const handleDuplicate = async () => {
    try {
      const dup = await duplicateNote(note.id);
      if (dup) navigate(`/notes/${dup.id}`);
    } catch {
      // handled
    }
  };

  if (notFound) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-500 dark:text-slate-400 mb-4">This note doesn't exist or you don't have access.</p>
        <Button onClick={() => navigate('/notes')}>Back to notes</Button>
      </div>
    );
  }

  if (loading) return <FullPageLoader label="Loading note…" />;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-3 mb-6">
        <Button variant="ghost" icon={FiArrowLeft} onClick={handleExit}>
          Back
        </Button>
        <div className="flex items-center gap-2">
          {saving && (
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <Spinner size={14} /> Saving…
            </span>
          )}
          {!saving && dirty && <span className="text-xs text-slate-400">Unsaved changes</span>}
          {!dirty && lastSaved && (
            <span className="text-xs text-slate-400">Saved {timeAgo(lastSaved.toISOString().replace('T', ' ').slice(0, 19))}</span>
          )}

          {!isNew && (
            <>
              <button
                onClick={async () => {
                  const fav = await toggleFavorite(note.id);
                  setNote((n) => ({ ...n, is_favorite: fav }));
                }}
                className={`p-2 rounded-xl transition-colors ${
                  note.is_favorite
                    ? 'text-amber-400 bg-amber-50 dark:bg-amber-500/10'
                    : 'text-slate-400 hover:text-amber-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                aria-label="Toggle favorite"
              >
                <FiStar fill={note.is_favorite ? 'currentColor' : 'none'} />
              </button>
              <button
                onClick={async () => {
                  const pinned = await togglePin(note.id);
                  setNote((n) => ({ ...n, is_pinned: pinned }));
                }}
                className={`p-2 rounded-xl transition-colors ${
                  note.is_pinned
                    ? 'text-brand-500 bg-brand-50 dark:bg-brand-500/10'
                    : 'text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
                aria-label="Toggle pin"
              >
                <FiMapPin />
              </button>
              <Button variant="ghost" icon={FiShare2} onClick={() => setShareOpen(true)}>
                Share
              </Button>
              {meta.owned && (
                <>
                  <Button variant="ghost" icon={FiCopy} onClick={handleDuplicate}>
                    Duplicate
                  </Button>
                  <Button variant="ghost" icon={FiArchive} onClick={handleArchive}>
                    {note.is_archived ? 'Unarchive' : 'Archive'}
                  </Button>
                </>
              )}
              {meta.owned && (
                <Button variant="danger" icon={FiTrash2} onClick={() => setConfirmDelete(true)}>
                  Delete
                </Button>
              )}
            </>
          )}
        </div>
      </div>

      <div
        className="card overflow-hidden"
        style={isHexColor(color) && color !== '#ffffff' ? { backgroundColor: color } : undefined}
      >
        {canEdit && editing ? (
          <div className="p-6 sm:p-8">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Note title…"
              className="w-full text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white bg-transparent outline-none placeholder:text-slate-300 dark:placeholder:text-slate-600 mb-4"
            />

            <div className="flex flex-wrap items-center gap-2 mb-5">
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <FiFolder /> <FolderSelect value={folderId} onChange={setFolderId} />
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <FiTag /> <TagSelect value={tags} onChange={setTags} />
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <FiFlag />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="input !py-1.5 text-sm min-w-[110px]"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label} priority
                    </option>
                  ))}
                </select>
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <ColorPicker value={color} onChange={setColor} />
              </span>
            </div>

            <RichTextEditor value={body} onChange={setBody} />

            <div className="flex justify-end gap-2 mt-6">
              {isNew ? (
                <Button onClick={handleCreateSave} loading={saving} icon={FiSave}>
                  Save note
                </Button>
              ) : (
                <Button onClick={persist} loading={saving} icon={FiSave}>
                  Save changes
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8">
            {note?.shared_by && (
              <div className="flex items-center gap-2 mb-3 text-xs text-emerald-600 dark:text-emerald-400">
                <FiShare2 /> Shared by {note.shared_by.name || note.shared_by.email}
              </div>
            )}
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
              {title || 'Untitled'}
            </h1>
            <div className="text-xs text-slate-400 dark:text-slate-500 mb-6">
              Updated {timeAgo(note.updated_at)} · Owned by {note?.user_id === user?.id ? 'you' : 'shared'}
            </div>

            <NoteViewer html={body} />

            {canEdit && (
              <div className="flex justify-end gap-2 mt-8">
                <Button icon={FiSave} onClick={() => setEditing(true)}>
                  Edit
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <ShareModal note={note} open={shareOpen} onClose={() => setShareOpen(false)} />

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        danger
        title="Move to trash?"
        message="The note can be restored from the trash later."
        confirmText="Move to trash"
      />
    </div>
  );
}

import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import PageHeader from '../components/shared/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FullPageLoader from '../components/ui/FullPageLoader';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import TagCard from '../components/tags/TagCard';
import TagModal from '../components/tags/TagModal';
import { useTags } from '../hooks/useTags';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function TagsPage() {
  useDocumentTitle('Tags');
  const { tags, loading, createTag, updateTag, deleteTag } = useTags();

  const [modal, setModal] = useState(null); // { tag }
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSave = async (payload) => {
    setBusy(true);
    try {
      if (modal?.tag) {
        await updateTag(modal.tag.id, payload);
      } else {
        await createTag(payload);
      }
      setModal(null);
    } catch {
      // handled
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Tags"
        subtitle="Label notes and find them faster"
        actions={
          <Button icon={FiPlus} onClick={() => setModal({ tag: null })}>
            New tag
          </Button>
        }
      />

      {loading ? (
        <FullPageLoader label="Loading tags…" />
      ) : tags.length === 0 ? (
        <EmptyState
          icon="tag"
          title="No tags yet"
          message="Create tags to label your notes."
          action={
            <Button icon={FiPlus} onClick={() => setModal({ tag: null })}>
              Create your first tag
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {tags.map((tag) => (
              <TagCard
                key={tag.id}
                tag={tag}
                onAction={(action, t) => {
                  if (action === 'edit') setModal({ tag: t });
                  if (action === 'delete') setConfirmDelete(t);
                }}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <TagModal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        tag={modal?.tag || null}
        onSave={handleSave}
        loading={busy}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={async () => {
          setBusy(true);
          try {
            await deleteTag(confirmDelete.id);
            setConfirmDelete(null);
          } catch {
            // handled
          } finally {
            setBusy(false);
          }
        }}
        loading={busy}
        danger
        title="Delete tag?"
        message={`Tag "${confirmDelete?.name}" will be removed from all notes.`}
        confirmText="Delete"
      />
    </div>
  );
}

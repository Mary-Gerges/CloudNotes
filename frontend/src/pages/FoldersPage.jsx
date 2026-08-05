import { useState, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { FiPlus } from 'react-icons/fi';
import PageHeader from '../components/shared/PageHeader';
import Button from '../components/ui/Button';
import EmptyState from '../components/ui/EmptyState';
import FullPageLoader from '../components/ui/FullPageLoader';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import FolderCard from '../components/folders/FolderCard';
import FolderModal from '../components/folders/FolderModal';
import { useFolders } from '../hooks/useFolders';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function FoldersPage() {
  useDocumentTitle('Folders');
  const { folders, loading, createFolder, updateFolder, deleteFolder } = useFolders();

  const [modal, setModal] = useState(null); // { folder, parentId }
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSave = async (payload) => {
    setBusy(true);
    try {
      if (modal?.folder) {
        await updateFolder(modal.folder.id, payload);
      } else {
        await createFolder(payload);
      }
      setModal(null);
    } catch {
      // handled
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = useCallback(async () => {
    if (!confirmDelete) return;
    setBusy(true);
    try {
      await deleteFolder(confirmDelete.id);
      setConfirmDelete(null);
    } catch {
      // handled
    } finally {
      setBusy(false);
    }
  }, [confirmDelete, deleteFolder]);

  return (
    <div>
      <PageHeader
        title="Folders"
        subtitle="Organize your notes into folders"
        actions={
          <Button icon={FiPlus} onClick={() => setModal({ folder: null, parentId: null })}>
            New folder
          </Button>
        }
      />

      {loading ? (
        <FullPageLoader label="Loading folders…" />
      ) : folders.length === 0 ? (
        <EmptyState
          icon="folder"
          title="No folders yet"
          message="Create folders to keep your notes organized."
          action={
            <Button icon={FiPlus} onClick={() => setModal({ folder: null, parentId: null })}>
              Create your first folder
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence mode="popLayout">
            {folders.map((folder) => (
              <FolderCard
                key={folder.id}
                folder={folder}
                onAction={(action, f) => {
                  if (action === 'edit') setModal({ folder: f, parentId: null });
                  if (action === 'create-child') setModal({ folder: null, parentId: f.id });
                  if (action === 'delete') setConfirmDelete(f);
                }}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <FolderModal
        open={Boolean(modal)}
        onClose={() => setModal(null)}
        folder={modal?.folder || null}
        parentId={modal?.parentId || null}
        onSave={handleSave}
        loading={busy}
      />

      <ConfirmDialog
        open={Boolean(confirmDelete)}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        loading={busy}
        danger
        title="Delete folder?"
        message={`Folder "${confirmDelete?.name}" will be deleted. Its notes will not be deleted.`}
        confirmText="Delete"
      />
    </div>
  );
}

import { useState } from 'react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import FolderSelect from './FolderSelect';

export default function MoveToFolderModal({ open, onClose, currentFolderId, onConfirm, loading }) {
  const [folderId, setFolderId] = useState(currentFolderId);

  const handleConfirm = () => {
    onConfirm(folderId);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Move note to folder"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} loading={loading}>
            Move
          </Button>
        </>
      }
    >
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
        Choose where this note should live.
      </p>
      <FolderSelect value={folderId} onChange={setFolderId} allowNone />
    </Modal>
  );
}

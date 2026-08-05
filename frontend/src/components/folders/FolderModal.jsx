import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import { FOLDER_COLORS } from '../../utils/constants';

export default function FolderModal({ open, onClose, folder, parentId, onSave, loading }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(FOLDER_COLORS[0]);
  const [parent, setParent] = useState(null);

  useEffect(() => {
    if (open) {
      setName(folder?.name || '');
      setColor(folder?.color || FOLDER_COLORS[0]);
      setParent(folder?.parent_id ?? parentId ?? null);
    }
  }, [open, folder, parentId]);

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim(), color, parent_id: parent });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={folder ? 'Edit folder' : 'New folder'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={loading} disabled={!name.trim()}>
            {folder ? 'Save changes' : 'Create folder'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Folder name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Work"
          required
          autoFocus
        />
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Color
          </label>
          <div className="flex flex-wrap gap-2">
            {FOLDER_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-7 h-7 rounded-full transition-transform ${
                  color === c ? 'scale-110 ring-2 ring-brand-500 ring-offset-2 dark:ring-offset-slate-900' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>
      </form>
    </Modal>
  );
}

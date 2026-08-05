import { useState, useEffect } from 'react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { TAG_COLORS } from '../../utils/constants';

export default function TagModal({ open, onClose, tag, onSave, loading }) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(TAG_COLORS[0]);

  useEffect(() => {
    if (open) {
      setName(tag?.name || '');
      setColor(tag?.color || TAG_COLORS[0]);
    }
  }, [open, tag]);

  const submit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({ name: name.trim().toLowerCase().replace(/\s+/g, '-'), color });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={tag ? 'Edit tag' : 'New tag'}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} loading={loading} disabled={!name.trim()}>
            {tag ? 'Save changes' : 'Create tag'}
          </Button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Input
          label="Tag name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. work"
          hint="Lowercase, no spaces — spaces become dashes."
          required
          autoFocus
        />
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
            Color
          </label>
          <div className="flex flex-wrap gap-2">
            {TAG_COLORS.map((c) => (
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

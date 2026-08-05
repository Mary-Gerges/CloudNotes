import NotesBrowser from './NotesBrowser';

export default function TrashPage() {
  return (
    <NotesBrowser
      title="Trash"
      subtitle="Notes moved to trash"
      status="trash"
      emptyTitle="Trash is empty"
      emptyMessage="Notes you delete will appear here before being permanently removed."
    />
  );
}

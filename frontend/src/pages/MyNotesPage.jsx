import NotesBrowser from './NotesBrowser';

export default function MyNotesPage() {
  return (
    <NotesBrowser
      title="My Notes"
      subtitle="All your notes, newest first"
      status="active"
      emptyTitle="No notes yet"
      emptyMessage="Your notes will appear here. Click “New note” to create your first one."
    />
  );
}

import NotesBrowser from './NotesBrowser';

export default function ArchivePage() {
  return (
    <NotesBrowser
      title="Archive"
      subtitle="Notes you've archived"
      status="archived"
      emptyTitle="Archive is empty"
      emptyMessage="Archived notes will appear here."
    />
  );
}

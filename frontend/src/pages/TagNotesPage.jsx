import { useParams } from 'react-router-dom';
import NotesBrowser from './NotesBrowser';

export default function TagNotesPage() {
  const { tagId } = useParams();
  return (
    <NotesBrowser
      title="Tagged notes"
      subtitle="Notes with this tag"
      status="active"
      tagId={Number(tagId)}
      emptyTitle="No notes with this tag"
      emptyMessage="Notes with this tag will appear here."
    />
  );
}

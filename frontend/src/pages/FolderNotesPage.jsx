import { useParams } from 'react-router-dom';
import NotesBrowser from './NotesBrowser';

export default function FolderNotesPage() {
  const { folderId } = useParams();
  return (
    <NotesBrowser
      title="Folder"
      subtitle="Notes in this folder"
      status="active"
      folderId={Number(folderId)}
      emptyTitle="This folder is empty"
      emptyMessage="Notes in this folder will appear here."
    />
  );
}

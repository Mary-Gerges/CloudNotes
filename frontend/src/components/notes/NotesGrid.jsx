import { motion, AnimatePresence } from 'framer-motion';
import NoteCard from './NoteCard';

export default function NotesGrid({ notes, onAction }) {
  return (
    <AnimatePresence mode="popLayout">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {notes.map((note) => (
          <NoteCard key={note.id} note={note} onAction={onAction} />
        ))}
      </div>
    </AnimatePresence>
  );
}

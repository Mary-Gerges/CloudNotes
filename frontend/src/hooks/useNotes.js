import { useCallback } from 'react';
import { notesApi } from '../api/notes';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

export function useNotes() {
  const toast = useToast();

  const createNote = useCallback(
    async (payload = {}) => {
      try {
        const { data } = await notesApi.create({ title: 'Untitled', body: '', ...payload });
        toast.success('Note created');
        return data.data;
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not create note');
        throw e;
      }
    },
    [toast]
  );

  const updateNote = useCallback(
    async (id, payload) => {
      try {
        const { data } = await notesApi.update(id, payload);
        toast.success('Changes saved');
        return data.data;
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not save note');
        throw e;
      }
    },
    [toast]
  );

  const deleteNote = useCallback(
    async (id) => {
      try {
        await notesApi.remove(id);
        toast.success('Note moved to trash');
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not delete note');
        throw e;
      }
    },
    [toast]
  );

  const duplicateNote = useCallback(
    async (id) => {
      try {
        const { data } = await notesApi.duplicate(id);
        toast.success('Note duplicated');
        return data.data;
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not duplicate note');
        throw e;
      }
    },
    [toast]
  );

  const toggleFavorite = useCallback(
    async (id) => {
      try {
        const { data } = await notesApi.toggleFavorite(id);
        return data.data.is_favorite;
      } catch (e) {
        toast.error(getErrorMessage(e));
        throw e;
      }
    },
    [toast]
  );

  const togglePin = useCallback(
    async (id) => {
      try {
        const { data } = await notesApi.togglePin(id);
        return data.data.is_pinned;
      } catch (e) {
        toast.error(getErrorMessage(e));
        throw e;
      }
    },
    [toast]
  );

  return { createNote, updateNote, deleteNote, duplicateNote, toggleFavorite, togglePin };
}

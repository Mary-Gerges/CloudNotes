import { useCallback, useEffect, useState } from 'react';
import { tagsApi } from '../api/resources';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

export function useTags() {
  const toast = useToast();
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await tagsApi.list();
      setTags(data.data);
    } catch (e) {
      toast.error(getErrorMessage(e), 'Could not load tags');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const createTag = useCallback(
    async (payload) => {
      try {
        const { data } = await tagsApi.create(payload);
        toast.success('Tag created');
        await load();
        return data.data;
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not create tag');
        throw e;
      }
    },
    [toast, load]
  );

  const updateTag = useCallback(
    async (id, payload) => {
      try {
        const { data } = await tagsApi.update(id, payload);
        toast.success('Tag updated');
        await load();
        return data.data;
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not update tag');
        throw e;
      }
    },
    [toast, load]
  );

  const deleteTag = useCallback(
    async (id) => {
      try {
        await tagsApi.remove(id);
        toast.success('Tag deleted');
        await load();
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not delete tag');
        throw e;
      }
    },
    [toast, load]
  );

  return { tags, loading, load, createTag, updateTag, deleteTag };
}

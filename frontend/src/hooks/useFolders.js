import { useCallback, useEffect, useState } from 'react';
import { foldersApi } from '../api/resources';
import { useToast } from '../context/ToastContext';
import { getErrorMessage } from '../api/client';

export function useFolders() {
  const toast = useToast();
  const [folders, setFolders] = useState([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await foldersApi.list();
      setFolders(data.data);
    } catch (e) {
      toast.error(getErrorMessage(e), 'Could not load folders');
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    load();
  }, [load]);

  const createFolder = useCallback(
    async (payload) => {
      try {
        const { data } = await foldersApi.create(payload);
        toast.success('Folder created');
        await load();
        return data.data;
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not create folder');
        throw e;
      }
    },
    [toast, load]
  );

  const updateFolder = useCallback(
    async (id, payload) => {
      try {
        const { data } = await foldersApi.update(id, payload);
        toast.success('Folder updated');
        await load();
        return data.data;
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not update folder');
        throw e;
      }
    },
    [toast, load]
  );

  const deleteFolder = useCallback(
    async (id) => {
      try {
        await foldersApi.remove(id);
        toast.success('Folder deleted');
        await load();
      } catch (e) {
        toast.error(getErrorMessage(e), 'Could not delete folder');
        throw e;
      }
    },
    [toast, load]
  );

  return { folders, loading, load, createFolder, updateFolder, deleteFolder };
}

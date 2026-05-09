import { useState, useCallback, useRef } from 'react';
import { listFiles, deleteFile as apiDelete } from '../api/files';
import type { FileMetadata, PagedResponse } from '../types';
import toast from 'react-hot-toast';

export const useFiles = () => {
  const [data, setData] = useState<PagedResponse<FileMetadata> | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const searchRef = useRef(search);
  searchRef.current = search;

  const fetch = useCallback(async (p?: number, s?: string) => {
    const currentPage = p ?? 0;
    const currentSearch = s !== undefined ? s : searchRef.current;
    setLoading(true);
    try {
      const result = await listFiles(currentPage, 10, currentSearch);
      setData(result);
      setPage(currentPage);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to load files');
    } finally {
      setLoading(false);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    try {
      await apiDelete(id);
      toast.success('File deleted');
      setData((prev) =>
        prev
          ? {
              ...prev,
              content: prev.content.filter((f) => f.id !== id),
              totalElements: prev.totalElements - 1,
            }
          : prev
      );
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete file');
    }
  }, []);

  return { data, loading, page, search, setSearch, fetch, remove };
};

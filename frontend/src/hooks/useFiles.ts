import { useState, useCallback, useRef, useEffect } from 'react';
import { listFiles, deleteFile as apiDelete } from '../api/files';
import type { FileMetadata, PagedResponse } from '../types';
import toast from 'react-hot-toast';
import { useSSE } from './useSSE';

export const useFiles = () => {
  const [data, setData] = useState<PagedResponse<FileMetadata> | null>(null);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const pageRef = useRef(page);
  const searchRef = useRef(search);
  pageRef.current = page;
  searchRef.current = search;

  const lastEvent = useSSE();

  const fetch = useCallback(async (p?: number, s?: string) => {
    const currentPage = p ?? pageRef.current;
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

  // React to SSE events instantly
  useEffect(() => {
    if (!lastEvent) return;
    if (lastEvent.type === 'file:added' || lastEvent.type === 'file:deleted' ||
        lastEvent.type === 'folder:added' || lastEvent.type === 'folder:deleted') {
      fetch(pageRef.current, searchRef.current);
    }
  }, [lastEvent, fetch]);

  // Poll every 30s as fallback
  useEffect(() => {
    const id = setInterval(() => fetch(pageRef.current, searchRef.current), 30000);
    return () => clearInterval(id);
  }, [fetch]);

  const remove = useCallback(async (id: string) => {
    try {
      await apiDelete(id);
      toast.success('File deleted');
      // SSE will trigger a re-fetch, but also update locally for instant UI
      setData((prev) =>
        prev ? { ...prev, content: prev.content.filter((f) => f.id !== id), totalElements: prev.totalElements - 1 } : prev
      );
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Failed to delete file');
    }
  }, []);

  return { data, loading, page, search, setSearch, fetch, remove };
};

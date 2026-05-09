import api from './client';
import type { FileMetadata, Folder, PagedResponse } from '../types';

export const uploadFiles = (
  files: File[],
  onProgress: (fileIndex: number, progress: number) => void,
  folderId?: string | null
): Promise<FileMetadata[]> => {
  const formData = new FormData();
  files.forEach((f) => formData.append('files', f));
  if (folderId) formData.append('folderId', folderId);

  return api
    .post<FileMetadata[]>('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        const pct = e.total ? Math.round((e.loaded * 100) / e.total) : 0;
        files.forEach((_, i) => onProgress(i, pct));
      },
    })
    .then((r) => r.data);
};

export const listFiles = (
  page: number,
  size: number,
  search?: string,
  folderId?: string | null
): Promise<PagedResponse<FileMetadata>> => {
  const params: Record<string, string | number> = { page, size };
  if (search) params.search = search;
  if (folderId) params.folderId = folderId;
  return api.get<PagedResponse<FileMetadata>>('/files', { params }).then((r) => r.data);
};

export const deleteFile = (id: string): Promise<void> =>
  api.delete(`/files/${id}`).then(() => undefined);

export const getDownloadUrl = (id: string): string => `/api/files/${id}/download`;

// Folders
export const listFolders = (): Promise<Folder[]> =>
  api.get<Folder[]>('/files/folders').then((r) => r.data);

export const createFolder = (name: string): Promise<Folder> =>
  api.post<Folder>('/files/folders', { name }).then((r) => r.data);

export const deleteFolder = (id: string): Promise<void> =>
  api.delete(`/files/folders/${id}`).then(() => undefined);

export interface FileMetadata {
  id: string;
  originalName: string;
  fileType: string;
  size: number;
  uploadTime: string;
  downloadUrl: string;
  folderId: string | null;
  folderName: string | null;
}

export interface Folder {
  id: string;
  name: string;
  created_at: string;
  file_count: number;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface ErrorResponse {
  status: number;
  message: string;
  timestamp: string;
}

export interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
}

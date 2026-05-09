import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { v4 as uuidv4 } from 'uuid';
import DropZone from '../components/DropZone';
import UploadQueue from '../components/UploadQueue';
import { uploadFiles } from '../api/files';
import type { UploadingFile } from '../types';
import { ALLOWED_TYPES, MAX_FILE_SIZE } from '../utils';

export default function UploadPage() {
  const [queue, setQueue] = useState<UploadingFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const navigate = useNavigate();

  const addFiles = useCallback((files: File[]) => {
    const valid = files.filter((f) => {
      if (!ALLOWED_TYPES.includes(f.type)) {
        toast.error(`${f.name}: file type not allowed`);
        return false;
      }
      if (f.size > MAX_FILE_SIZE) {
        toast.error(`${f.name}: exceeds 50MB limit`);
        return false;
      }
      return true;
    });

    const newItems: UploadingFile[] = valid.map((f) => ({
      id: uuidv4(),
      file: f,
      progress: 0,
      status: 'pending',
    }));

    setQueue((prev) => [...prev, ...newItems]);
  }, []);

  const removeFromQueue = useCallback((id: string) => {
    setQueue((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const handleUpload = async () => {
    const pending = queue.filter((f) => f.status === 'pending');
    if (pending.length === 0) return;

    setUploading(true);
    setQueue((prev) =>
      prev.map((f) => (f.status === 'pending' ? { ...f, status: 'uploading' as const } : f))
    );

    try {
      await uploadFiles(
        pending.map((f) => f.file),
        (index, progress) => {
          setQueue((prev) =>
            prev.map((f) => (f.id === pending[index].id ? { ...f, progress } : f))
          );
        }
      );

      setQueue((prev) =>
        prev.map((f) =>
          f.status === 'uploading' ? { ...f, status: 'success' as const, progress: 100 } : f
        )
      );
      toast.success(`${pending.length} file${pending.length > 1 ? 's' : ''} uploaded!`);
    } catch (e: unknown) {
      setQueue((prev) =>
        prev.map((f) =>
          f.status === 'uploading'
            ? { ...f, status: 'error' as const, error: e instanceof Error ? e.message : 'Upload failed' }
            : f
        )
      );
      toast.error(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const pendingCount = queue.filter((f) => f.status === 'pending').length;

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 animate-slide-up">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">Upload Files</h1>
      <p className="text-gray-500 dark:text-gray-400 mb-6 text-sm">
        Drag & drop or browse to upload images, PDFs, documents, and more.
      </p>

      <DropZone onFiles={addFiles} disabled={uploading} />
      <UploadQueue files={queue} onRemove={removeFromQueue} />

      {queue.length > 0 && (
        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={handleUpload}
            disabled={uploading || pendingCount === 0}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 px-6 rounded-xl transition-colors disabled:cursor-not-allowed"
          >
            {uploading
              ? 'Uploading…'
              : `Upload ${pendingCount > 0 ? pendingCount + ' file' + (pendingCount > 1 ? 's' : '') : 'Files'}`}
          </button>
          <button
            onClick={() => navigate('/files')}
            className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-sm font-medium"
          >
            View Files
          </button>
        </div>
      )}
    </div>
  );
}

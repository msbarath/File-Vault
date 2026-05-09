import { CheckCircle, XCircle, Loader2, X } from 'lucide-react';
import type { UploadingFile } from '../types';
import { formatBytes, getFileIcon } from '../utils';

interface Props {
  files: UploadingFile[];
  onRemove: (id: string) => void;
}

export default function UploadQueue({ files, onRemove }: Props) {
  if (files.length === 0) return null;

  return (
    <div className="mt-6 space-y-3 animate-fade-in">
      {files.map((f) => (
        <div
          key={f.id}
          className="flex items-center gap-3 bg-white dark:bg-gray-800 rounded-xl p-3 shadow-sm border border-gray-100 dark:border-gray-700"
        >
          <span className="text-2xl">{getFileIcon(f.file.type)}</span>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-1">
              <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">
                {f.file.name}
              </p>
              <span className="text-xs text-gray-400 ml-2 shrink-0">
                {formatBytes(f.file.size)}
              </span>
            </div>
            {f.status === 'uploading' && (
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5">
                <div
                  className="bg-blue-500 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${f.progress}%` }}
                />
              </div>
            )}
            {f.status === 'error' && (
              <p className="text-xs text-red-500">{f.error}</p>
            )}
          </div>

          <div className="shrink-0 flex items-center gap-1">
            {f.status === 'uploading' && <Loader2 size={18} className="text-blue-500 animate-spin" />}
            {f.status === 'success' && <CheckCircle size={18} className="text-green-500" />}
            {f.status === 'error' && <XCircle size={18} className="text-red-500" />}
            {f.status !== 'uploading' && (
              <button
                onClick={() => onRemove(f.id)}
                className="ml-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

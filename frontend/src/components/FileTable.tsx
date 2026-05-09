import { Download, Trash2 } from 'lucide-react';
import type { FileMetadata } from '../types';
import { formatBytes, formatDate, getFileIcon } from '../utils';
import { getDownloadUrl } from '../api/files';

interface Props {
  files: FileMetadata[];
  onDelete: (id: string) => void;
}

export default function FileTable({ files, onDelete }: Props) {
  if (files.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400 dark:text-gray-500">
        <p className="text-4xl mb-3">📂</p>
        <p className="text-lg font-medium">No files uploaded yet</p>
        <p className="text-sm mt-1">Upload some files to see them here</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-700">
      <table className="w-full text-sm">
        <thead className="bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 uppercase text-xs tracking-wider">
          <tr>
            <th className="px-4 py-3 text-left">File</th>
            <th className="px-4 py-3 text-left">Type</th>
            <th className="px-4 py-3 text-left">Size</th>
            <th className="px-4 py-3 text-left">Uploaded</th>
            <th className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
          {files.map((f) => (
            <tr
              key={f.id}
              className="bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors animate-fade-in"
            >
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getFileIcon(f.fileType)}</span>
                  <span className="font-medium text-gray-800 dark:text-gray-100 truncate max-w-[200px]">
                    {f.originalName}
                  </span>
                </div>
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                <span className="bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded text-xs">
                  {f.fileType.split('/')[1]?.toUpperCase() ?? f.fileType}
                </span>
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                {formatBytes(f.size)}
              </td>
              <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                {formatDate(f.uploadTime)}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center justify-end gap-2">
                  <a
                    href={getDownloadUrl(f.id)}
                    download={f.originalName}
                    className="p-1.5 rounded-lg text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 transition-colors"
                    title="Download"
                  >
                    <Download size={16} />
                  </a>
                  <button
                    onClick={() => onDelete(f.id)}
                    className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

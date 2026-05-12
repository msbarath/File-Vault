import { useCallback } from 'react';
import { useDropzone, type FileRejection } from 'react-dropzone';
import { UploadCloud } from 'lucide-react';
import { MAX_FILE_SIZE } from '../utils';
import toast from 'react-hot-toast';

interface Props {
  onFiles: (files: File[]) => void;
  disabled?: boolean;
}

export default function DropZone({ onFiles, disabled }: Props) {
  const onDrop = useCallback(
    (accepted: File[], rejected: FileRejection[]) => {
      rejected.forEach(({ file, errors }) =>
        toast.error(`${file.name}: ${errors[0]?.message ?? 'Invalid file'}`)
      );
      if (accepted.length > 0) onFiles(accepted);
    },
    [onFiles]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    // No accept restriction — all file types allowed
    maxSize: MAX_FILE_SIZE,
    disabled,
    multiple: true,
  });

  return (
    <div
      {...getRootProps()}
      className={`relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200
        ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-[1.01]' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 hover:bg-gray-50 dark:hover:bg-gray-800/50'}
        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
      `}
    >
      <input {...getInputProps()} />
      <UploadCloud
        size={48}
        className={`mx-auto mb-4 transition-colors ${isDragActive ? 'text-blue-500' : 'text-gray-400'}`}
      />
      <p className="text-lg font-semibold text-gray-700 dark:text-gray-200">
        {isDragActive ? 'Drop files here' : 'Drag & drop files here'}
      </p>
      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
        or <span className="text-blue-500 font-medium">browse</span> to choose files
      </p>
      <p className="mt-3 text-xs text-gray-400 dark:text-gray-500">
        All file types supported — Images, Videos, Audio, Documents, Archives & more · Max 5GB per file
      </p>
    </div>
  );
}

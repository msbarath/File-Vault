import { useEffect } from 'react';
import { User, Files, HardDrive, FolderOpen } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { formatBytes, formatDate } from '../utils';

export default function DashboardPage() {
  const { user, refreshProfile } = useAuth();

  useEffect(() => {
    refreshProfile();
    const id = setInterval(refreshProfile, 10000);
    return () => clearInterval(id);
  }, [refreshProfile]);

  if (!user) return null;

  const stats = [
    { icon: <Files size={22} />, label: 'Files uploaded', value: user.fileCount ?? 0 },
    { icon: <HardDrive size={22} />, label: 'Storage used', value: formatBytes(user.totalSize ?? 0) },
    { icon: <FolderOpen size={22} />, label: 'Folders', value: user.folderCount ?? 0 },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <User size={28} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white truncate">{user.name}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{user.email}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">Member since {formatDate(user.createdAt)}</p>
          </div>
          <span className="text-xs text-green-500 font-medium flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block" />
            Live
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4 text-center shadow-sm">
            <div className="flex justify-center text-blue-500 dark:text-blue-400 mb-2">{s.icon}</div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">{s.value}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

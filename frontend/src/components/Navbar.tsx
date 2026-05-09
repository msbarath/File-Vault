import { NavLink } from 'react-router-dom';
import { Upload, FolderOpen, Moon, Sun } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark')
  );

  const toggleDark = () => {
    document.documentElement.classList.toggle('dark');
    setDark((d) => !d);
  };

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive
        ? 'bg-blue-600 text-white'
        : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
    }`;

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between">
        <span className="font-bold text-lg text-blue-600 dark:text-blue-400 tracking-tight">
          FileVault
        </span>
        <div className="flex items-center gap-2">
          <NavLink to="/" className={linkClass}>
            <Upload size={16} /> Upload
          </NavLink>
          <NavLink to="/files" className={linkClass}>
            <FolderOpen size={16} /> My Files
          </NavLink>
          <button
            onClick={toggleDark}
            className="ml-2 p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Toggle dark mode"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </nav>
  );
}

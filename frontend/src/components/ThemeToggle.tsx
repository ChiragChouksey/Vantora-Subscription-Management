import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ${
        isDark
          ? 'border-amber-300/30 bg-slate-900/80 text-amber-300 hover:border-amber-300/60 hover:bg-slate-800'
          : 'border-slate-800/30 bg-white/70 text-slate-700 hover:border-amber-500/50 hover:text-amber-700'
      } ${className}`}
    >
      <span className="absolute inset-0 rounded-full bg-gradient-to-br from-amber-300/20 to-transparent opacity-0 transition-opacity duration-300 hover:opacity-100" />
      {isDark ? <Sun className="relative h-4 w-4" /> : <Moon className="relative h-4 w-4" />}
    </button>
  );
};

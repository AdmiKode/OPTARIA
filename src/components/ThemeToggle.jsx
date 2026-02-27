
import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { Button } from '@/components/ui/button';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="relative rounded-full w-10 h-10 bg-card border border-border text-foreground hover:bg-accent hover:text-accent-foreground transition-all duration-300 shadow-sm overflow-hidden"
      aria-label="Toggle theme"
    >
      <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${theme === 'dark' ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}>
        <Moon className="w-5 h-5" />
      </div>
      <div className={`absolute inset-0 flex items-center justify-center transition-transform duration-500 ${theme === 'light' ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
        <Sun className="w-5 h-5" />
      </div>
    </Button>
  );
};

export default ThemeToggle;

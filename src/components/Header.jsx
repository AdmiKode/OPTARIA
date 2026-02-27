
import React from 'react';
import { Search, Bell, User, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Header = ({ onMobileMenuToggle }) => {
  const getFormattedDate = () => {
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    const date = new Date();
    const formatted = date.toLocaleDateString('es-ES', options);
    return formatted.charAt(0).toUpperCase() + formatted.slice(1);
  };

  return (
    <header className="h-20 flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="absolute inset-0 optaria-glass-soft pointer-events-none" />
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon" 
          className="md:hidden text-foreground hover:bg-white/5 relative"
          onClick={onMobileMenuToggle}
        >
          <Menu className="w-6 h-6" />
        </Button>
        <div className="w-2" />
      </div>

      <div className="flex-1 flex justify-center relative">
        <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 ring-1 ring-border/40 text-foreground/80 text-sm tracking-wide">
          {getFormattedDate()}
        </div>
      </div>

      <div className="flex items-center gap-2 relative">
        <Button variant="ghost" size="icon" className="text-foreground hover:bg-white/5 rounded-full">
          <Search className="w-5 h-5" />
        </Button>
        <Button variant="ghost" size="icon" className="text-foreground hover:bg-white/5 rounded-full relative">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border border-transparent"></span>
        </Button>
        <div className="w-10 h-10 rounded-full bg-white/5 ring-1 ring-border/50 flex items-center justify-center cursor-pointer ml-2 hover:ring-2 hover:ring-primary transition-all text-foreground">
          <User className="w-5 h-5" />
        </div>
      </div>
    </header>
  );
};

export default Header;


import React from 'react';
import { Link } from 'react-router-dom';
import logoMark from '@/assets/logooptaria-mark.png';

const OptariaLogo = ({ className = "", size = "md", showText = true }) => {
  const sizeClass =
    size === "sm" ? "w-9 h-9" : size === "lg" ? "w-12 h-12" : "w-10 h-10";

  return (
    <Link to="/" className={`flex items-center gap-3 hover:opacity-90 transition-opacity ${className}`}>
      <div className={`${sizeClass} rounded-full overflow-hidden ring-1 ring-border/60 shadow-sm`}>
        <img src={logoMark} alt="OPTARIA" className="w-full h-full object-cover" />
      </div>
      {showText && (
        <span className="font-semibold text-2xl tracking-wide text-foreground">
          OPTARIA
        </span>
      )}
    </Link>
  );
};

export default OptariaLogo;

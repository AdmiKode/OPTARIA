
import React from 'react';
import { Link } from 'react-router-dom';
import logoMark from '@/assets/logooptaria-mark-transparent.png';

const OptariaLogo = ({ className = "", size = "md", showText = true }) => {
  const sizeClass =
    size === "sm" ? "w-10 h-10" : size === "lg" ? "w-16 h-16" : "w-14 h-14";

  return (
    <Link to="/" className={`flex items-center gap-3 hover:opacity-90 transition-opacity ${className}`}>
      <div className={`${sizeClass} rounded-full bg-[#F5F0E9] ring-1 ring-[#C8D9E6]/60 shadow-lg flex items-center justify-center`}>
        <img src={logoMark} alt="OPTARIA" className="w-[70%] h-[70%] object-contain" />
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

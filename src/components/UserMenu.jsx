import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiFetch } from '@/lib/apiClient';
import { useAuth } from '@/contexts/AuthContext';
import ThemeToggle from '@/components/ThemeToggle';

const UserMenu = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState(null);
  const containerRef = useRef(null);

  useEffect(() => {
    let mounted = true;
    apiFetch('/api/profile')
      .then((r) => {
        if (mounted) setProfile(r.profile);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const onDown = (e) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target)) setOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    return () => window.removeEventListener('mousedown', onDown);
  }, []);

  const avatarUrl = profile?.avatar_url || '';
  const displayName = profile?.full_name || user?.email || 'Usuario';

  const changeClinic = () => {
    try {
      localStorage.removeItem('optaria_clinic_id');
      localStorage.removeItem('optaria_clinic_code');
      localStorage.removeItem('optaria_clinic_name');
    } catch {}
    navigate('/intro', { replace: true });
  };

  const logout = async () => {
    await signOut();
    try {
      localStorage.removeItem('optaria_clinic_id');
      localStorage.removeItem('optaria_clinic_code');
      localStorage.removeItem('optaria_clinic_name');
    } catch {}
    navigate('/login', { replace: true });
  };

  return (
    <div className="flex items-center gap-2 relative" ref={containerRef}>
      <ThemeToggle />

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-10 h-10 rounded-full bg-white/5 ring-1 ring-border/50 hover:ring-2 hover:ring-primary transition-all overflow-hidden flex items-center justify-center"
        aria-label="User menu"
      >
        {avatarUrl ? (
          <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" />
        ) : (
          <span className="text-sm font-semibold text-foreground/80">
            {(displayName || 'U').slice(0, 1).toUpperCase()}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-12 w-64 optaria-glass-soft rounded-2xl p-3 ring-1 ring-border/40 z-50">
          <div className="px-3 py-2">
            <p className="text-sm font-semibold text-foreground truncate">{displayName}</p>
            <p className="text-xs text-foreground/60 truncate">{user?.email}</p>
          </div>
          <div className="h-px bg-white/10 my-2" />
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate('/configuracion');
            }}
            className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-foreground/80 hover:text-foreground transition-colors"
          >
            Perfil y configuración
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              changeClinic();
            }}
            className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-foreground/80 hover:text-foreground transition-colors"
          >
            Cambiar óptica
          </button>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              logout();
            }}
            className="w-full text-left px-3 py-2 rounded-xl hover:bg-white/5 text-sm text-red-200 hover:text-red-100 transition-colors"
          >
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
};

export default UserMenu;


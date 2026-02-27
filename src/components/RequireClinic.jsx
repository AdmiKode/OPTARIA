import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiFetch } from '@/lib/apiClient';
import { useAuth } from '@/contexts/AuthContext';

const RequireClinic = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function ensureClinic() {
      setError('');
      setReady(false);

      if (authLoading) return;
      if (!user) return;

      const storedId = (() => {
        try {
          return localStorage.getItem('optaria_clinic_id') || '';
        } catch {
          return '';
        }
      })();

      if (storedId) {
        if (mounted) setReady(true);
        return;
      }

      try {
        const me = await apiFetch('/api/clinics/me');
        const first = me?.clinics?.[0];
        if (first?.id) {
          localStorage.setItem('optaria_clinic_id', first.id);
          localStorage.setItem('optaria_clinic_code', first.code || '');
          localStorage.setItem('optaria_clinic_name', first.name || '');
          if (mounted) setReady(true);
          return;
        }

        const boot = await apiFetch('/api/clinics/bootstrap', {
          method: 'POST',
          body: JSON.stringify({ name: 'Mi óptica' }),
        });
        if (boot?.clinic?.id) {
          localStorage.setItem('optaria_clinic_id', boot.clinic.id);
          localStorage.setItem('optaria_clinic_code', boot.clinic.code || '');
          localStorage.setItem('optaria_clinic_name', boot.clinic.name || '');
          if (mounted) setReady(true);
          return;
        }

        throw new Error('No se pudo establecer la clínica');
      } catch (e) {
        console.error(e);
        if (mounted) {
          setError(e.message || 'No se pudo establecer la clínica');
          setReady(false);
        }
      }
    }

    ensureClinic();
    return () => {
      mounted = false;
    };
  }, [authLoading, user]);

  if (authLoading) return null;
  if (!user) return null;

  if (!ready) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="optaria-glass-soft rounded-2xl p-6 w-full max-w-md">
          <p className="text-foreground font-semibold">Preparando tu clínica…</p>
          <p className="text-foreground/60 text-sm mt-1">
            {error ? error : 'Un momento.'}
          </p>
          {error ? (
            <button
              type="button"
              className="mt-4 text-sm text-foreground/70 hover:text-foreground transition-colors"
              onClick={() => navigate('/intro', { replace: true, state: { from: location.pathname } })}
            >
              Ir a Intro
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return children;
};

export default RequireClinic;

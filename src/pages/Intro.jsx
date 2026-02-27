import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { apiFetch } from '@/lib/apiClient';
import { useAuth } from '@/contexts/AuthContext';
import logoMark from '@/assets/logooptaria-mark-transparent.png';
import ThemeToggle from '@/components/ThemeToggle';

const Intro = () => {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('auto'); // auto | join | create
  const [clinicName, setClinicName] = useState('');

  const currentClinic = useMemo(() => {
    try {
      const id = localStorage.getItem('optaria_clinic_id') || '';
      const name = localStorage.getItem('optaria_clinic_name') || '';
      const storedCode = localStorage.getItem('optaria_clinic_code') || '';
      return { id, name, code: storedCode };
    } catch {
      return { id: '', name: '', code: '' };
    }
  }, []);

  const createClinic = async () => {
    setError('');
    setLoading(true);
    try {
      const resp = await apiFetch('/api/clinics/bootstrap', {
        method: 'POST',
        body: JSON.stringify({ name: clinicName || 'Mi óptica' }),
      });
      localStorage.setItem('optaria_clinic_id', resp.clinic.id);
      localStorage.setItem('optaria_clinic_code', resp.clinic.code);
      localStorage.setItem('optaria_clinic_name', resp.clinic.name);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'No se pudo crear la óptica');
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const resp = await apiFetch('/api/clinics/join', {
        method: 'POST',
        body: JSON.stringify({ code }),
      });
      localStorage.setItem('optaria_clinic_id', resp.clinic.id);
      localStorage.setItem('optaria_clinic_code', resp.clinic.code);
      localStorage.setItem('optaria_clinic_name', resp.clinic.name);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Código inválido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>OPTARIA</title>
      </Helmet>

      <div className="min-h-screen optaria-shell">
        <div className="min-h-screen px-6 py-10 flex items-center justify-center relative">
          <div className="absolute top-6 right-6">
            <ThemeToggle />
          </div>
          <div className="w-full max-w-xl optaria-glass rounded-3xl p-8 md:p-10">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-[#F5F0E9] ring-1 ring-[#C8D9E6]/60 shadow-lg flex items-center justify-center">
                  <img src={logoMark} alt="OPTARIA" className="w-11 h-11 object-contain" />
                </div>
                <div>
                  <h1 className="text-3xl font-semibold text-foreground tracking-wide">OPTARIA</h1>
                  <p className="text-foreground/60 mt-1">Acceso al sistema</p>
                </div>
              </div>

              <button
                type="button"
                className="text-sm text-foreground/60 hover:text-foreground transition-colors"
                onClick={async () => {
                  await signOut();
                  navigate('/login', { replace: true });
                }}
              >
                Cerrar sesión
              </button>
            </div>

            {currentClinic.id && mode === 'auto' ? (
              <div className="mt-8 space-y-4">
                <div className="optaria-glass-soft rounded-2xl p-4 ring-1 ring-border/30">
                  <p className="text-sm text-foreground/70">Clínica actual</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {currentClinic.name || 'Mi óptica'}
                  </p>
                  {currentClinic.code ? (
                    <p className="text-sm text-foreground/55 mt-1">Código: {currentClinic.code}</p>
                  ) : null}
                </div>

                <Button
                  type="button"
                  className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={() => navigate('/dashboard', { replace: true })}
                >
                  Entrar
                </Button>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-12 rounded-2xl"
                    onClick={() => {
                      setMode('join');
                      setError('');
                      setCode('');
                    }}
                  >
                    Unirme por código
                  </Button>
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-12 rounded-2xl"
                    onClick={() => {
                      setMode('create');
                      setError('');
                      setClinicName(currentClinic.name || '');
                    }}
                  >
                    Crear otra clínica
                  </Button>
                </div>
              </div>
            ) : mode === 'create' ? (
              <div className="mt-8 space-y-4">
                <div>
                  <label className="text-sm text-foreground/70 font-medium">Nombre de la clínica</label>
                  <Input
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="Ej: OPTARIA Centro"
                    className="mt-2 h-12 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 text-foreground placeholder:text-foreground/40"
                  />
                </div>
                {error && <p className="text-sm text-red-300">{error}</p>}
                <Button
                  type="button"
                  disabled={loading}
                  className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={createClinic}
                >
                  {loading ? 'Creando…' : 'Crear y entrar'}
                </Button>
                <button
                  type="button"
                  className="w-full text-sm text-foreground/70 hover:text-foreground transition-colors"
                  onClick={() => setMode('auto')}
                >
                  Volver
                </button>
              </div>
            ) : (
              <div className="mt-8 space-y-4">
                <form onSubmit={onSubmit} className="space-y-4">
                  <div>
                    <label className="text-sm text-foreground/70 font-medium">Código de la clínica</label>
                    <Input
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="Ej: OPT-7H3K"
                      className="mt-2 h-12 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 text-foreground placeholder:text-foreground/40"
                    />
                    {error && <p className="text-sm text-red-300 mt-2">{error}</p>}
                  </div>

                  <Button
                    type="submit"
                    disabled={loading || !code.trim()}
                    className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground"
                  >
                    {loading ? 'Verificando…' : 'Entrar'}
                  </Button>
                </form>

                <div className="flex items-center justify-between gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    className="h-12 rounded-2xl w-full"
                    onClick={() => {
                      setMode('create');
                      setError('');
                      setClinicName('');
                    }}
                  >
                    No tengo código (crear)
                  </Button>
                </div>

                <button
                  type="button"
                  className="w-full text-sm text-foreground/70 hover:text-foreground transition-colors"
                  onClick={() => setMode('auto')}
                >
                  Volver
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Intro;

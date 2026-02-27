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
  const [changingClinic, setChangingClinic] = useState(false);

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
          <div className="w-full max-w-5xl grid md:grid-cols-2 gap-8 items-center">
            <div className="hidden md:block">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-[#F5F0E9] ring-1 ring-[#C8D9E6]/60 shadow-xl flex items-center justify-center">
                  <img src={logoMark} alt="OPTARIA" className="w-14 h-14 object-contain" />
                </div>
                <div>
                  <h1 className="text-5xl font-semibold text-foreground tracking-wide">OPTARIA</h1>
                  <p className="text-foreground/60 mt-2 text-lg">Sistema clínico para ópticas</p>
                </div>
              </div>

              <div className="mt-10 space-y-3 text-foreground/70 leading-relaxed">
                <p>Accede al panel de tu óptica, gestiona pacientes, órdenes, citas y documentación oficial.</p>
                <p className="text-foreground/55">Si necesitas cambiar de óptica, puedes hacerlo desde aquí.</p>
              </div>
            </div>

            <div className="w-full optaria-glass rounded-3xl p-8 md:p-10">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#F5F0E9] ring-1 ring-[#C8D9E6]/50 shadow-lg flex items-center justify-center md:hidden">
                    <img src={logoMark} alt="OPTARIA" className="w-11 h-11 object-contain" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-foreground tracking-wide">
                      {currentClinic.id && !changingClinic ? 'Bienvenido' : 'Ingresa a tu óptica'}
                    </h2>
                    <p className="text-foreground/60 mt-1">
                      {currentClinic.id && !changingClinic
                        ? currentClinic.name || 'Óptica'
                        : 'Escribe el código que te dieron'}
                    </p>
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

              {currentClinic.id && !changingClinic ? (
                <div className="mt-8 space-y-4">
                  <div className="optaria-glass-soft rounded-2xl p-4 ring-1 ring-border/30">
                    <p className="text-sm text-foreground/70">Óptica actual</p>
                    <p className="text-lg font-semibold text-foreground mt-1">
                      {currentClinic.name || 'OPTARIA Clinic'}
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
                    Entrar al sistema
                  </Button>

                  <button
                    type="button"
                    className="w-full text-sm text-foreground/70 hover:text-foreground transition-colors"
                    onClick={() => {
                      setChangingClinic(true);
                      setCode('');
                      setError('');
                    }}
                  >
                    Cambiar de óptica
                  </button>
                </div>
              ) : (
                <>
                  <form onSubmit={onSubmit} className="mt-8 space-y-4">
                    <div>
                      <label className="text-sm text-foreground/70 font-medium">Código de tu óptica</label>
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

                  <div className="mt-5 flex items-center justify-between gap-3">
                    <p className="text-xs text-foreground/45">
                      Si no tienes código, pídelo al administrador de tu óptica.
                    </p>
                    {currentClinic.id ? (
                      <button
                        type="button"
                        className="text-xs text-foreground/60 hover:text-foreground transition-colors shrink-0"
                        onClick={() => setChangingClinic(false)}
                      >
                        Cancelar
                      </button>
                    ) : null}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Intro;

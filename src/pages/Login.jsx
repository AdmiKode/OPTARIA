import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import logoMark from '@/assets/logooptaria-mark-transparent.png';
import ThemeToggle from '@/components/ThemeToggle';

/* Crea clínica directamente en Supabase — sin servidor Express */
async function bootstrapClinic(userId, name) {
  if (!supabase) throw new Error('Supabase no configurado');
  const { data: members } = await supabase
    .from('clinic_members')
    .select('clinic:clinics(id,name,code,status)')
    .eq('user_id', userId);
  const existing = (members || []).map(r => r.clinic).find(c => c?.id && c.status === 'active');
  if (existing) return existing;

  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let clinic = null;
  for (let i = 0; i < 6; i++) {
    let code = 'OPT-';
    for (let j = 0; j < 4; j++) code += chars[Math.floor(Math.random() * chars.length)];
    const { data, error } = await supabase
      .from('clinics')
      .insert({ name: name || 'Mi óptica', code, status: 'active', default_language: 'es-MX' })
      .select('*').single();
    if (!error) { clinic = data; break; }
    if (!String(error.message).toLowerCase().includes('duplicate')) throw error;
  }
  if (!clinic) throw new Error('No se pudo generar código único');
  await supabase.from('clinic_members')
    .upsert({ clinic_id: clinic.id, user_id: userId, role: 'owner' }, { onConflict: 'clinic_id,user_id' });
  return clinic;
}

const Login = () => {
  const { signInWithPassword, signUp, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  // Si viene de onboarding con ?mode=signup, abrir registro directamente
  const [mode, setMode] = useState(() => searchParams.get('mode') === 'signup' ? 'signup' : 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [opticaName, setOpticaName] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  // Marcar onboarding como visto cuando el usuario llega a login/signup
  useEffect(() => {
    try { localStorage.setItem('optaria_onboarding_done', '1'); } catch {}
  }, []);

  const redirectTarget = useMemo(() => {
    const from = location.state?.from;
    if (!from || typeof from !== 'string') return '/app';
    if (from === '/login') return '/app';
    return from;
  }, [location.state]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    const clinicId = localStorage.getItem('optaria_clinic_id');
    navigate(clinicId ? '/app' : '/intro', { replace: true });
  }, [authLoading, navigate, user]);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setNotice('');
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        // 1. Crear usuario en Supabase Auth
        const data = await signUp({ email, password });

        // 2. Si no hay sesión inmediata (email confirmation requerida), avisar
        if (!data?.session) {
          setNotice('Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión.');
          setMode('login');
          setLoading(false);
          return;
        }

        // 3. Con sesión activa → crear la óptica directamente en Supabase
        try {
          const userId = data.session.user.id;
          const clinic = await bootstrapClinic(userId, opticaName.trim() || 'Mi óptica');
          localStorage.setItem('optaria_clinic_id', clinic.id);
          localStorage.setItem('optaria_clinic_code', clinic.code || '');
          localStorage.setItem('optaria_clinic_name', clinic.name || '');
        } catch {
          // Si falla, ir a /intro para crearlo manualmente
          navigate('/intro', { replace: true });
          return;
        }

        navigate('/app', { replace: true });
      } else {
        await signInWithPassword({ email, password });
        const clinicId = localStorage.getItem('optaria_clinic_id');
        navigate(clinicId ? '/app' : '/intro', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

  const signupDisabled = loading || !email.trim() || !password.trim() || !opticaName.trim();
  const loginDisabled = loading || !email.trim() || !password.trim();

  return (
    <>
      <Helmet>
        <title>Acceso - OPTARIA</title>
      </Helmet>

      <div className="min-h-screen optaria-shell flex items-center justify-center px-6 relative">
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>
        <div className="w-full max-w-lg optaria-glass rounded-3xl p-8 md:p-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#F5F0E9] ring-1 ring-[#C8D9E6]/50 shadow-lg flex items-center justify-center">
              <img src={logoMark} alt="OPTARIA" className="w-11 h-11 object-contain" />
            </div>
            <div>
              <h1 className="text-3xl font-semibold text-foreground tracking-wide">OPTARIA</h1>
              <p className="text-foreground/60 mt-1">
                {mode === 'signup' ? 'Crear cuenta' : 'Iniciar sesión'}
              </p>
            </div>
          </div>

          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            {/* Campo exclusivo de signup: nombre de la óptica */}
            {mode === 'signup' && (
              <div>
                <label className="text-sm text-foreground/70 font-medium">
                  Nombre de tu óptica <span className="text-red-400">*</span>
                </label>
                <Input
                  value={opticaName}
                  onChange={(e) => setOpticaName(e.target.value)}
                  type="text"
                  placeholder="Ej: Óptica Visión Clara"
                  autoFocus
                  className="mt-2 h-12 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 text-foreground placeholder:text-foreground/40"
                />
              </div>
            )}

            <div>
              <label className="text-sm text-foreground/70 font-medium">Correo electrónico</label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="tu@email.com"
                className="mt-2 h-12 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 text-foreground placeholder:text-foreground/40"
              />
            </div>

            <div>
              <label className="text-sm text-foreground/70 font-medium">Contraseña</label>
              <Input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder="••••••••"
                className="mt-2 h-12 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 text-foreground placeholder:text-foreground/40"
              />
            </div>

            {notice && <p className="text-sm text-emerald-200/90">{notice}</p>}
            {error && <p className="text-sm text-red-300">{error}</p>}

            <Button
              type="submit"
              disabled={mode === 'signup' ? signupDisabled : loginDisabled}
              className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {loading
                ? 'Procesando…'
                : mode === 'signup'
                ? 'Crear cuenta'
                : 'Entrar'}
            </Button>

            <button
              type="button"
              className="w-full text-sm text-foreground/70 hover:text-foreground transition-colors"
              onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
            >
              {mode === 'signup'
                ? '¿Ya tienes cuenta? Inicia sesión'
                : '¿No tienes cuenta? Regístrate aquí'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;

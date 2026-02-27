import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useLocation, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import logoMark from '@/assets/logooptaria-mark-transparent.png';
import ThemeToggle from '@/components/ThemeToggle';

const Login = () => {
  const { signInWithPassword, signUp, user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const redirectTarget = useMemo(() => {
    const from = location.state?.from;
    if (!from || typeof from !== 'string') return '/intro';
    if (from === '/login') return '/intro';
    return from;
  }, [location.state]);

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    navigate('/intro', { replace: true });
  }, [authLoading, navigate, user]);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);
    try {
      if (mode === 'signup') {
        const data = await signUp({ email, password });
        if (data?.session) {
          navigate('/intro', { replace: true });
          return;
        }
        setNotice('Cuenta creada. Revisa tu correo para confirmar y luego inicia sesión.');
        setMode('login');
      } else {
        await signInWithPassword({ email, password });
        navigate('/intro', { replace: true, state: { from: redirectTarget } });
      }
    } catch (err) {
      setError(err.message || 'Error');
    } finally {
      setLoading(false);
    }
  };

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
            <div>
              <label className="text-sm text-foreground/70 font-medium">Email</label>
              <Input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                placeholder="tu@email.com"
                className="mt-2 h-12 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 text-foreground placeholder:text-foreground/40"
              />
            </div>
            <div>
              <label className="text-sm text-foreground/70 font-medium">Password</label>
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
              disabled={loading || !email.trim() || !password.trim()}
              className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              {loading ? 'Procesando…' : mode === 'signup' ? 'Crear cuenta' : 'Entrar'}
            </Button>

            <button
              type="button"
              className="w-full text-sm text-foreground/70 hover:text-foreground transition-colors"
              onClick={() => setMode((m) => (m === 'signup' ? 'login' : 'signup'))}
            >
              {mode === 'signup'
                ? '¿Ya tienes cuenta? Inicia sesión'
                : '¿No tienes cuenta? Crea una'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;

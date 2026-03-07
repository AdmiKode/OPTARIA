import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';
import logoMark from '@/assets/logooptaria-mark-transparent.png';
import ThemeToggle from '@/components/ThemeToggle';

/* Genera un código único tipo OPT-XXXX */
function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'OPT-';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

/* Crea la clínica directamente en Supabase (sin depender del servidor Express) */
async function bootstrapClinicDirectly(userId, name) {
  if (!supabase) throw new Error('Supabase no configurado');

  // 1. Verificar si ya tiene clínica
  const { data: members } = await supabase
    .from('clinic_members')
    .select('role, clinic:clinics(id,name,code,status)')
    .eq('user_id', userId);

  const existing = (members || [])
    .map(r => r.clinic)
    .find(c => c && c.id && c.status === 'active');

  if (existing) return existing;

  // 2. Crear nueva clínica con reintentos por código duplicado
  let clinic = null;
  for (let i = 0; i < 6; i++) {
    const code = generateCode();
    const { data, error } = await supabase
      .from('clinics')
      .insert({ name: name || 'Mi óptica', code, status: 'active', default_language: 'es-MX' })
      .select('*')
      .single();
    if (!error) { clinic = data; break; }
    if (!String(error.message).toLowerCase().includes('duplicate')) throw error;
  }
  if (!clinic) throw new Error('No se pudo generar un código único');

  // 3. Agregar al usuario como owner
  const { error: memErr } = await supabase
    .from('clinic_members')
    .upsert({ clinic_id: clinic.id, user_id: userId, role: 'owner' }, { onConflict: 'clinic_id,user_id' });
  if (memErr) throw memErr;

  return clinic;
}

const Intro = () => {
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState('auto');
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

  const saveAndGo = (clinic) => {
    localStorage.setItem('optaria_clinic_id', clinic.id);
    localStorage.setItem('optaria_clinic_code', clinic.code || '');
    localStorage.setItem('optaria_clinic_name', clinic.name || '');
    navigate('/app', { replace: true });
  };

  const createClinic = async () => {
    setError('');
    setLoading(true);
    try {
      const clinic = await bootstrapClinicDirectly(user.id, clinicName.trim() || 'Mi óptica');
      saveAndGo(clinic);
    } catch (err) {
      setError(err.message || 'No se pudo crear la óptica');
    } finally {
      setLoading(false);
    }
  };

  const joinByCode = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (!supabase) throw new Error('Supabase no configurado');
      // Buscar clínica por código
      const { data: clinic, error: clinicErr } = await supabase
        .from('clinics')
        .select('id,name,code,status')
        .eq('code', code.trim().toUpperCase())
        .eq('status', 'active')
        .single();

      if (clinicErr || !clinic) throw new Error('Código inválido o clínica no encontrada');

      // Unirse como staff
      await supabase
        .from('clinic_members')
        .upsert({ clinic_id: clinic.id, user_id: user.id, role: 'staff' }, { onConflict: 'clinic_id,user_id' });

      saveAndGo(clinic);
    } catch (err) {
      setError(err.message || 'Código inválido');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>OPTARIA — Configura tu óptica</title>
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
                  <p className="text-foreground/60 mt-1">Configura tu óptica</p>
                </div>
              </div>
              <button
                type="button"
                className="text-sm text-foreground/60 hover:text-foreground transition-colors"
                onClick={async () => { await signOut(); navigate('/login', { replace: true }); }}
              >
                Cerrar sesión
              </button>
            </div>

            {/* Ya tiene clínica guardada */}
            {currentClinic.id && mode === 'auto' ? (
              <div className="mt-8 space-y-4">
                <div className="optaria-glass-soft rounded-2xl p-4 ring-1 ring-border/30">
                  <p className="text-sm text-foreground/70">Clínica actual</p>
                  <p className="text-lg font-semibold text-foreground mt-1">{currentClinic.name || 'Mi óptica'}</p>
                  {currentClinic.code && <p className="text-sm text-foreground/55 mt-1">Código: {currentClinic.code}</p>}
                </div>
                <Button className="w-full h-12 rounded-2xl" onClick={() => navigate('/app', { replace: true })}>
                  Entrar
                </Button>
                <div className="grid grid-cols-2 gap-3">
                  <Button variant="secondary" className="h-12 rounded-2xl" onClick={() => { setMode('join'); setError(''); setCode(''); }}>
                    Unirme por código
                  </Button>
                  <Button variant="secondary" className="h-12 rounded-2xl" onClick={() => { setMode('create'); setError(''); setClinicName(''); }}>
                    Crear otra
                  </Button>
                </div>
              </div>

            ) : mode === 'create' || (!currentClinic.id && mode === 'auto') ? (
              /* Crear óptica nueva */
              <div className="mt-8 space-y-4">
                <p className="text-foreground/70 text-sm">
                  Dale un nombre a tu óptica para continuar. Podrás cambiarlo después.
                </p>
                <div>
                  <label className="text-sm text-foreground/70 font-medium">Nombre de la óptica</label>
                  <Input
                    value={clinicName}
                    onChange={(e) => setClinicName(e.target.value)}
                    placeholder="Ej: Óptica Visión Clara"
                    autoFocus
                    className="mt-2 h-12 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 text-foreground placeholder:text-foreground/40"
                  />
                </div>
                {error && <p className="text-sm text-red-300">{error}</p>}
                <Button
                  disabled={loading}
                  className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground"
                  onClick={createClinic}
                >
                  {loading ? 'Creando…' : 'Crear y entrar'}
                </Button>
                {currentClinic.id && (
                  <button type="button" className="w-full text-sm text-foreground/60 hover:text-foreground" onClick={() => setMode('auto')}>
                    Volver
                  </button>
                )}
                <button type="button" className="w-full text-sm text-foreground/60 hover:text-foreground" onClick={() => { setMode('join'); setError(''); }}>
                  Tengo un código de clínica
                </button>
              </div>

            ) : (
              /* Unirse por código */
              <div className="mt-8 space-y-4">
                <form onSubmit={joinByCode} className="space-y-4">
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
                  <Button type="submit" disabled={loading || !code.trim()} className="w-full h-12 rounded-2xl">
                    {loading ? 'Verificando…' : 'Entrar'}
                  </Button>
                </form>
                <button type="button" className="w-full text-sm text-foreground/60 hover:text-foreground" onClick={() => { setMode('create'); setError(''); setClinicName(''); }}>
                  No tengo código, quiero crear mi óptica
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


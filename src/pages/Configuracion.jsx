import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { apiFetch } from '@/lib/apiClient';
import { supabase } from '@/lib/supabaseClient';
import { useAuth } from '@/contexts/AuthContext';

const Configuracion = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState({ full_name: '', avatar_url: '' });
  const [billing, setBilling] = useState({ stripe_default_price_id: '', stripe_account_id: '', stripe_customer_portal_url: '' });
  const [clinic, setClinic] = useState(null);

  const bucket = useMemo(() => import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'optaria', []);

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([apiFetch('/api/profile'), apiFetch('/api/billing/stripe'), apiFetch('/api/clinics/me')])
      .then(([p, b, c]) => {
        if (!mounted) return;
        setProfile({
          full_name: p.profile?.full_name || '',
          avatar_url: p.profile?.avatar_url || '',
        });
        setBilling({
          stripe_default_price_id: b.billing?.stripe_default_price_id || '',
          stripe_account_id: b.billing?.stripe_account_id || '',
          stripe_customer_portal_url: b.billing?.stripe_customer_portal_url || '',
        });
        setClinic(c.clinic || null);
      })
      .catch((e) => toast({ title: 'Error', description: e.message || 'No se pudo cargar configuración' }))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [toast]);

  const saveProfile = async () => {
    try {
      await apiFetch('/api/profile', { method: 'PUT', body: JSON.stringify(profile) });
      toast({ title: 'Guardado', description: 'Perfil actualizado.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo guardar' });
    }
  };

  const saveBilling = async () => {
    try {
      await apiFetch('/api/billing/stripe', { method: 'PUT', body: JSON.stringify(billing) });
      toast({ title: 'Guardado', description: 'Billing actualizado.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo guardar' });
    }
  };

  const uploadAvatar = async (file) => {
    if (!file) return;
    if (!supabase) return toast({ title: 'Error', description: 'Supabase no configurado' });
    try {
      const userId = user?.id || 'user';
      const clinicCode = localStorage.getItem('optaria_clinic_code') || 'clinic';
      const path = `avatars/${clinicCode}/${userId}-${Date.now()}-${file.name}`.replace(/\s+/g, '-');
      const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, {
        contentType: file.type || 'image/png',
        upsert: true,
      });
      if (upErr) throw upErr;
      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      setProfile((p) => ({ ...p, avatar_url: data.publicUrl }));
      toast({ title: 'Avatar cargado', description: 'No olvides guardar.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo subir' });
    }
  };

  return (
    <>
      <Helmet>
        <title>Configuración - OPTARIA</title>
      </Helmet>

      <div className="space-y-10 py-6">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Configuración</h1>
          <p className="text-foreground/60 mt-1">
            Perfil, clínica y pasarela de pago (Stripe).
          </p>
        </div>

        {loading ? (
          <div className="text-muted-foreground">Cargando…</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="optaria-glass-soft rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Perfil</h2>
                <Button onClick={saveProfile} className="rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Save className="w-4 h-4 mr-2" /> Guardar
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-foreground/80">Nombre</Label>
                  <Input
                    value={profile.full_name}
                    onChange={(e) => setProfile((p) => ({ ...p, full_name: e.target.value }))}
                    className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label className="text-foreground/80">Avatar (foto)</Label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => uploadAvatar(e.target.files?.[0] || null)}
                    className="block w-full text-sm text-foreground/70 file:mr-3 file:rounded-xl file:border-0 file:bg-primary file:text-primary-foreground file:px-4 file:py-2 file:cursor-pointer"
                  />
                  {profile.avatar_url ? (
                    <div className="mt-3 w-20 h-20 rounded-2xl overflow-hidden ring-1 ring-border/40 bg-black/20">
                      <img src={profile.avatar_url} alt="Avatar" className="w-full h-full object-cover" />
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="optaria-glass-soft rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground">Stripe</h2>
                <Button onClick={saveBilling} className="rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground">
                  <Save className="w-4 h-4 mr-2" /> Guardar
                </Button>
              </div>

              <div className="space-y-2">
                <Label className="text-foreground/80">Default Price ID</Label>
                <Input
                  value={billing.stripe_default_price_id}
                  onChange={(e) => setBilling((p) => ({ ...p, stripe_default_price_id: e.target.value }))}
                  className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
                  placeholder="price_..."
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground/80">Account ID (Connect opcional)</Label>
                <Input
                  value={billing.stripe_account_id}
                  onChange={(e) => setBilling((p) => ({ ...p, stripe_account_id: e.target.value }))}
                  className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
                  placeholder="acct_..."
                />
              </div>
              <div className="space-y-2">
                <Label className="text-foreground/80">Customer Portal URL (opcional)</Label>
                <Input
                  value={billing.stripe_customer_portal_url}
                  onChange={(e) => setBilling((p) => ({ ...p, stripe_customer_portal_url: e.target.value }))}
                  className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
                  placeholder="https://..."
                />
              </div>

              <div className="text-xs text-foreground/50">
                Clínica: {clinic?.name || '—'} ({clinic?.code || '—'})
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default Configuracion;

import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Glasses, Search, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabaseClient';

function getClinicId() {
  try { return localStorage.getItem('optaria_clinic_id') || ''; } catch { return ''; }
}

const Catalogo = () => {
  const { toast } = useToast();

  const [frames, setFrames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [file, setFile] = useState(null);
  const [form, setForm] = useState({ name: '', category: 'Armazones', price: '', width_ratio: '2.2' });

  const bucket = useMemo(
    () => import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'optaria',
    []
  );

  React.useEffect(() => {
    let mounted = true;
    const clinicId = getClinicId();
    if (!clinicId) { setLoading(false); return; }
    setLoading(true);
    supabase.from('frames').select('*').eq('clinic_id', clinicId).order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) toast({ title: 'Error', description: error.message });
        else setFrames(data || []);
        setLoading(false);
      });
    return () => { mounted = false; };
  }, [toast]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return frames;
    return frames.filter((f) => String(f.name || '').toLowerCase().includes(q));
  }, [frames, search]);

  const openCreate = () => {
    setFile(null);
    setForm({ name: '', category: 'Armazones', price: '', width_ratio: '2.2' });
    setDialogOpen(true);
  };

  const create = async () => {
    try {
      if (!form.name.trim()) return toast({ title: 'Falta nombre', description: 'Nombre del armazón.' });
      if (!file) return toast({ title: 'Falta imagen', description: 'Sube una imagen del armazón.' });
      const clinicId = getClinicId();
      if (!clinicId) throw new Error('No hay clínica activa.');

      const clinicCode = localStorage.getItem('optaria_clinic_code') || 'clinic';
      const path = `frames/${clinicCode}/${Date.now()}-${file.name}`.replace(/\s+/g, '-');

      const { error: upErr } = await supabase.storage.from(bucket).upload(path, file, {
        contentType: file.type || 'image/png',
        upsert: true,
      });
      if (upErr) throw upErr;

      const { data } = supabase.storage.from(bucket).getPublicUrl(path);
      const imageUrl = data.publicUrl;

      const { data: frame, error: insertErr } = await supabase
        .from('frames')
        .insert({
          clinic_id: clinicId,
          name: form.name,
          category: form.category,
          price: form.price ? Number(form.price) : null,
          width_ratio: form.width_ratio ? Number(form.width_ratio) : null,
          image_url: imageUrl,
        })
        .select()
        .single();
      if (insertErr) throw insertErr;

      setFrames((prev) => [frame, ...prev]);
      setDialogOpen(false);
      toast({ title: 'Guardado', description: 'Armazón agregado al catálogo.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo guardar' });
    }
  };

  return (
    <>
      <Helmet>
        <title>Catálogo - OPTARIA</title>
      </Helmet>

      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Catálogo de Productos</h1>
            <p className="text-muted-foreground mt-1">Gestione su inventario de armazones, micas y accesorios.</p>
          </div>
          <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Armazón
          </Button>
        </div>

        <div className="flex gap-4">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Buscar en el catálogo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-card border-border/50 h-11 rounded-lg text-foreground shadow-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((frame) => (
            <div key={frame.id} className="bg-card rounded-xl p-6 shadow-sm border border-border/50 hover:shadow-md transition-shadow group flex flex-col h-full">
              <div className="w-12 h-12 rounded-lg bg-muted/30 flex items-center justify-center mb-4 text-secondary group-hover:text-primary transition-colors">
                <Glasses className="w-6 h-6" />
              </div>
              <div className="rounded-xl overflow-hidden ring-1 ring-border/50 bg-black/20 mb-4 aspect-video">
                {frame.image_url ? (
                  <img src={frame.image_url} alt={frame.name} className="w-full h-full object-cover" />
                ) : null}
              </div>
              <div className="flex-1">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2 block">{frame.category || 'ARMAZONES'}</span>
                <h3 className="text-lg font-bold text-foreground mb-2 line-clamp-2">{frame.name}</h3>
              </div>
              <div className="pt-4 mt-4 border-t border-border/50 flex items-center justify-between">
                <span className="text-xl font-bold text-foreground">
                  {frame.price !== null && frame.price !== undefined ? `$${Number(frame.price).toLocaleString('es-MX')}` : '—'}
                </span>
                <span className="text-sm text-muted-foreground">ratio: {frame.width_ratio ?? '—'}</span>
              </div>
            </div>
          ))}
        </div>
        {loading && <div className="text-muted-foreground text-center py-10">Cargando…</div>}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="optaria-glass rounded-3xl border-0 text-foreground max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-foreground">Nuevo armazón</DialogTitle>
            <DialogDescription className="text-foreground/60">Sube la imagen y define el `width_ratio` para Face Mesh.</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label className="text-foreground/80">Nombre</Label>
              <Input
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Categoría</Label>
              <Input
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Precio</Label>
              <Input
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">width_ratio</Label>
              <Input
                value={form.width_ratio}
                onChange={(e) => setForm((p) => ({ ...p, width_ratio: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-foreground/80">Imagen</Label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-foreground/70 file:mr-3 file:rounded-xl file:border-0 file:bg-primary file:text-primary-foreground file:px-4 file:py-2 file:cursor-pointer"
              />
            </div>
          </div>

          <DialogFooter className="mt-2">
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="rounded-2xl bg-white/5 hover:bg-white/10 text-foreground ring-1 ring-border/40 border-0"
            >
              Cancelar
            </Button>
            <Button onClick={create} className="rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground">
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Catalogo;

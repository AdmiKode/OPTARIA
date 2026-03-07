
import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Package, Search, Filter, CheckCircle2, Clock, AlertCircle, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabaseClient';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';

const Orders = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [orders, setOrders] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ patient_id: '', work_type: '', status: 'pending', total: '', due_date: '', notes: '' });

  React.useEffect(() => {
    let mounted = true;
    const clinicId = (() => { try { return localStorage.getItem('optaria_clinic_id') || ''; } catch { return ''; } })();
    if (!clinicId || !supabase) { setLoading(false); return; }
    setLoading(true);
    Promise.all([
      supabase.from('orders').select('*').eq('clinic_id', clinicId).order('created_at', { ascending: false }),
      supabase.from('patients').select('id, full_name').eq('clinic_id', clinicId).order('full_name'),
    ])
      .then(([o, p]) => {
        if (!mounted) return;
        if (o.error) throw o.error;
        if (p.error) throw p.error;
        setOrders(o.data || []);
        setPatients(p.data || []);
      })
      .catch((e) => toast({ title: 'Error', description: e.message || 'No se pudo cargar' }))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [toast]);

  const getStatusBadge = (status) => {
    switch(status) {
      case 'Listo para Entrega':
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary border border-primary/20"><CheckCircle2 className="w-3.5 h-3.5" /> {status}</span>;
      case 'En Proceso':
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-secondary/10 text-secondary border border-secondary/20"><Clock className="w-3.5 h-3.5" /> {status}</span>;
      case 'Entregado':
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700 border border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800"><CheckCircle2 className="w-3.5 h-3.5" /> {status}</span>;
      default:
        return <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground"><AlertCircle className="w-3.5 h-3.5" /> {status}</span>;
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      String(o.id).toLowerCase().includes(q) ||
      String(o.work_type || '').toLowerCase().includes(q)
    );
  }, [orders, searchTerm]);

  const openCreate = () => {
    setForm({ patient_id: '', work_type: '', status: 'pending', total: '', due_date: '', notes: '' });
    setDialogOpen(true);
  };

  const create = async () => {
    try {
      if (!form.work_type.trim()) {
        toast({ title: 'Falta tipo', description: 'Escribe el tipo de trabajo.' });
        return;
      }
      const clinicId = (() => { try { return localStorage.getItem('optaria_clinic_id') || ''; } catch { return ''; } })();
      if (!clinicId || !supabase) throw new Error('No hay clínica activa.');
      const body = {
        clinic_id: clinicId,
        patient_id: form.patient_id || null,
        work_type: form.work_type,
        status: form.status,
        total: form.total ? Number(form.total) : null,
        due_date: form.due_date || null,
        notes: form.notes || null,
      };
      const { data, error } = await supabase.from('orders').insert(body).select().single();
      if (error) throw error;
      setOrders((prev) => [data, ...prev]);
      setDialogOpen(false);
      toast({ title: 'Orden creada', description: 'Se guardó correctamente.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo crear' });
    }
  };

  return (
    <>
      <Helmet>
        <title>Órdenes - OPTARIA</title>
      </Helmet>

      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Órdenes de Trabajo</h1>
            <p className="text-muted-foreground mt-1">Control de laboratorio y entregas a pacientes.</p>
          </div>
          <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Package className="w-4 h-4 mr-2" />
            Nueva Orden
          </Button>
        </div>

        <div className="bg-card rounded-xl shadow-sm border border-border/50 overflow-hidden">
          <div className="p-4 border-b border-border/50 bg-muted/10 flex flex-col sm:flex-row gap-4 justify-between">
            <div className="relative w-full max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar por ID de orden o paciente..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background border-border/50 h-11 rounded-lg text-foreground"
              />
            </div>
            <Button variant="outline" className="h-11 border-border/50 text-muted-foreground hover:text-foreground">
              <Filter className="w-4 h-4 mr-2" />
              Filtros
            </Button>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/20">
                <TableRow>
                  <TableHead className="py-4 font-semibold text-muted-foreground">ID Orden</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Paciente ID</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Tipo de Trabajo</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Fecha</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Estado</TableHead>
                  <TableHead className="text-right py-4 font-semibold text-muted-foreground">Total</TableHead>
                  <TableHead className="text-right py-4 font-semibold text-muted-foreground">PDF</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((order) => (
                  <TableRow key={order.id} className="hover:bg-muted/10 transition-colors border-border/50">
                    <TableCell className="font-semibold text-foreground">{order.id.slice(0, 8)}</TableCell>
                    <TableCell className="font-medium text-muted-foreground">{order.patient_id ? order.patient_id.slice(0, 8) : '—'}</TableCell>
                    <TableCell className="text-muted-foreground">{order.work_type}</TableCell>
                    <TableCell className="text-muted-foreground">{new Date(order.created_at).toISOString().slice(0, 10)}</TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell className="text-right font-medium text-foreground">
                      {order.total !== null && order.total !== undefined ? `$${Number(order.total).toLocaleString('es-MX')}` : '—'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-muted-foreground hover:text-primary opacity-40 cursor-not-allowed"
                        title="PDF próximamente"
                        disabled
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {loading && <div className="p-8 text-center text-muted-foreground">Cargando…</div>}
          </div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="optaria-glass rounded-3xl border-0 text-foreground max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-foreground">Nueva orden</DialogTitle>
            <DialogDescription className="text-foreground/60">Crea una orden y descárgala en PDF.</DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label className="text-foreground/80">Paciente</Label>
              <select
                value={form.patient_id}
                onChange={(e) => setForm((p) => ({ ...p, patient_id: e.target.value }))}
                className="w-full h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 px-3 text-foreground"
              >
                <option value="">(sin paciente)</option>
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-foreground/80">Tipo de trabajo</Label>
              <Input
                value={form.work_type}
                onChange={(e) => setForm((p) => ({ ...p, work_type: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
                placeholder="Ej: Lentes progresivos"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Entrega</Label>
              <Input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm((p) => ({ ...p, due_date: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Total</Label>
              <Input
                value={form.total}
                onChange={(e) => setForm((p) => ({ ...p, total: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
                placeholder="3500"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label className="text-foreground/80">Notas</Label>
              <textarea
                value={form.notes}
                onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
                className="w-full min-h-24 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 p-3 text-foreground"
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
              Crear
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Orders;

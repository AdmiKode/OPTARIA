
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Calendar as CalendarIcon, Clock, User, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabaseClient';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';

function getClinicId() {
  try { return localStorage.getItem('optaria_clinic_id') || ''; } catch { return ''; }
}

const Schedule = () => {
  const [date, setDate] = useState(new Date());
  const { toast } = useToast();

  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ patient_id: '', starts_at: '', type: '', status: 'pending' });

  const dateKey = date ? date.toISOString().slice(0, 10) : '';

  React.useEffect(() => {
    let mounted = true;
    const clinicId = getClinicId();
    if (!dateKey || !clinicId) { setLoading(false); return; }
    setLoading(true);
    Promise.all([
      supabase.from('appointments').select('*').eq('clinic_id', clinicId)
        .gte('starts_at', `${dateKey}T00:00:00`)
        .lte('starts_at', `${dateKey}T23:59:59`)
        .order('starts_at'),
      supabase.from('patients').select('id, full_name').eq('clinic_id', clinicId).order('full_name'),
    ]).then(([a, p]) => {
      if (!mounted) return;
      if (a.error) toast({ title: 'Error', description: a.error.message });
      else setAppointments(a.data || []);
      if (!p.error) setPatients(p.data || []);
      setLoading(false);
    });
    return () => { mounted = false; };
  }, [dateKey, toast]);

  const openCreate = () => {
    const defaultStart = `${dateKey}T09:00`;
    setForm({ patient_id: '', starts_at: defaultStart, type: 'Consulta', status: 'pending' });
    setDialogOpen(true);
  };

  const create = async () => {
    try {
      if (!form.starts_at) {
        toast({ title: 'Falta hora', description: 'Selecciona fecha y hora.' });
        return;
      }
      const clinicId = getClinicId();
      if (!clinicId) throw new Error('No hay clínica activa.');
      const startsAtIso = new Date(form.starts_at).toISOString();
      const { data, error } = await supabase
        .from('appointments')
        .insert({
          clinic_id: clinicId,
          patient_id: form.patient_id || null,
          starts_at: startsAtIso,
          type: form.type,
          status: form.status,
        })
        .select()
        .single();
      if (error) throw error;
      setAppointments((prev) =>
        [...prev, data].sort((x, y) => new Date(x.starts_at) - new Date(y.starts_at))
      );
      setDialogOpen(false);
      toast({ title: 'Cita creada', description: 'Agenda actualizada.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo crear' });
    }
  };

  return (
    <>
      <Helmet>
        <title>Agenda - OPTARIA</title>
      </Helmet>

      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Agenda</h1>
            <p className="text-muted-foreground mt-1">Organice sus citas y compromisos del día.</p>
          </div>
          <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="w-4 h-4 mr-2" />
            Nueva Cita
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Calendar Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-card rounded-xl shadow-sm border border-border/50 p-4 flex justify-center">
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="bg-transparent text-foreground"
                classNames={{
                  day_selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                  day_today: "bg-muted text-accent-foreground",
                }}
              />
            </div>
            
            <div className="bg-card rounded-xl shadow-sm border border-border/50 p-6">
              <h3 className="font-bold text-foreground mb-4">Resumen del Día</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-center pb-2 border-b border-border/50">
                  <span className="text-muted-foreground">Total Citas:</span>
                  <span className="font-semibold text-foreground">{appointments.length}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-border/50">
                  <span className="text-muted-foreground">Confirmadas:</span>
                  <span className="font-semibold text-primary">{appointments.filter((a) => a.status === 'confirmed').length}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Pendientes:</span>
                  <span className="font-semibold text-secondary">{appointments.filter((a) => a.status !== 'confirmed').length}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Appointments List */}
          <div className="lg:col-span-8">
            <div className="bg-card rounded-xl shadow-sm border border-border/50 overflow-hidden h-full">
              <div className="p-6 border-b border-border/50 bg-muted/10 flex justify-between items-center">
                <h2 className="text-xl font-bold text-foreground flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-primary" />
                  Citas para el {date?.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}
                </h2>
              </div>
              
              <div className="p-6 space-y-4">
                {appointments.map((apt) => (
                  <div key={apt.id} className="group border border-border/50 rounded-lg p-5 hover:border-primary/50 hover:shadow-sm transition-all bg-background">
                    <div className="flex flex-col sm:flex-row justify-between gap-4">
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center justify-center w-20 h-20 rounded-lg bg-muted/30 text-center">
                          <Clock className="w-5 h-5 text-primary mb-1" />
                          <span className="text-sm font-bold text-foreground">
                            {new Date(apt.starts_at).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <span className="text-xs text-muted-foreground"> </span>
                        </div>
                        <div className="flex flex-col justify-center space-y-1">
                          <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                            <User className="w-4 h-4 text-muted-foreground" />
                            {apt.patient_id ? apt.patient_id.slice(0, 8) : 'Sin paciente'}
                          </h3>
                          <p className="text-muted-foreground">{apt.type || '—'}</p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium w-fit ${
                            apt.status === 'confirmed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}>
                            {apt.status === 'confirmed' ? 'Confirmada' : 'Pendiente'}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="outline" size="sm">Editar</Button>
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 hover:bg-primary/10">Iniciar</Button>
                      </div>
                    </div>
                  </div>
                ))}
                {loading && <div className="p-6 text-center text-muted-foreground">Cargando…</div>}
              </div>
            </div>
          </div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="optaria-glass rounded-3xl border-0 text-foreground max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-foreground">Nueva cita</DialogTitle>
            <DialogDescription className="text-foreground/60">Agenda una cita para el día seleccionado.</DialogDescription>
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
            <div className="space-y-2">
              <Label className="text-foreground/80">Fecha y hora</Label>
              <Input
                type="datetime-local"
                value={form.starts_at}
                onChange={(e) => setForm((p) => ({ ...p, starts_at: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Tipo</Label>
              <Input
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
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

export default Schedule;

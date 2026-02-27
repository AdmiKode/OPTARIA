
import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Search, Plus, Eye, Edit, Trash2, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { apiDownload, apiFetch } from '@/lib/apiClient';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { useNavigate } from 'react-router-dom';

const Patients = () => {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ full_name: '', phone: '', email: '', birth_date: '' });
  const { toast } = useToast();

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    apiFetch('/api/patients')
      .then((r) => {
        if (!mounted) return;
        setPatients(r.patients || []);
      })
      .catch((e) => {
        toast({ title: 'Error', description: e.message || 'No se pudo cargar pacientes' });
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [toast]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => String(p.full_name || '').toLowerCase().includes(q) || String(p.phone || '').includes(q));
  }, [patients, searchTerm]);

  const openCreate = () => {
    setEditing(null);
    setForm({ full_name: '', phone: '', email: '', birth_date: '' });
    setDialogOpen(true);
  };

  const openEdit = (patient) => {
    setEditing(patient);
    setForm({
      full_name: patient.full_name || '',
      phone: patient.phone || '',
      email: patient.email || '',
      birth_date: patient.birth_date || '',
    });
    setDialogOpen(true);
  };

  const save = async () => {
    try {
      if (!form.full_name.trim()) {
        toast({ title: 'Falta nombre', description: 'Escribe el nombre completo.' });
        return;
      }
      if (editing) {
        const r = await apiFetch(`/api/patients/${editing.id}`, {
          method: 'PATCH',
          body: JSON.stringify(form),
        });
        setPatients((prev) => prev.map((p) => (p.id === editing.id ? r.patient : p)));
      } else {
        const r = await apiFetch('/api/patients', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setPatients((prev) => [r.patient, ...prev]);
      }
      setDialogOpen(false);
      toast({ title: 'Guardado', description: 'Paciente actualizado.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo guardar' });
    }
  };

  const remove = async (patient) => {
    try {
      await apiFetch(`/api/patients/${patient.id}`, { method: 'DELETE' });
      setPatients((prev) => prev.filter((p) => p.id !== patient.id));
      toast({ title: 'Eliminado', description: 'Paciente eliminado.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo eliminar' });
    }
  };

  return (
    <>
      <Helmet>
        <title>Pacientes - OPTARIA</title>
      </Helmet>

      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Directorio de Pacientes</h1>
            <p className="text-muted-foreground mt-1">Gestione la información y el historial clínico.</p>
          </div>
          <Button onClick={openCreate} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Paciente
          </Button>
        </div>

        <div className="bg-card rounded-xl shadow-sm border border-border/50 overflow-hidden">
          <div className="p-4 border-b border-border/50 bg-muted/10">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Buscar por nombre, teléfono..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background border-border/50 h-11 rounded-lg text-foreground"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/20">
                <TableRow>
                  <TableHead className="py-4 font-semibold text-muted-foreground">ID</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Nombre del Paciente</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Contacto</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Estatus</TableHead>
                  <TableHead className="text-right py-4 font-semibold text-muted-foreground">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-muted/10 transition-colors border-border/50">
                    <TableCell className="font-medium text-muted-foreground">{patient.id.slice(0, 8)}</TableCell>
                    <TableCell className="font-semibold text-foreground">{patient.full_name}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-foreground">{patient.phone || '—'}</span>
                        <span className="text-sm text-muted-foreground">{patient.email || '—'}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{patient.status}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 transition-opacity">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-muted-foreground hover:text-primary"
                          onClick={() => navigate(`/expediente/${patient.id}`)}
                          aria-label="Ver expediente"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="text-muted-foreground hover:text-primary"
                          onClick={() =>
                            apiDownload(`/api/pdfs/patient/${patient.id}`, `optaria-expediente-${patient.full_name}.pdf`).catch((e) =>
                              toast({ title: 'Error', description: e.message || 'No se pudo descargar' })
                            )
                          }
                          aria-label="Descargar PDF"
                        >
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-primary" onClick={() => openEdit(patient)} aria-label="Editar">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={() => remove(patient)} aria-label="Eliminar">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {!loading && filtered.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No se encontraron pacientes que coincidan con su búsqueda.
              </div>
            )}
            {loading && (
              <div className="p-8 text-center text-muted-foreground">Cargando…</div>
            )}
          </div>
        </div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="optaria-glass rounded-3xl border-0 text-foreground max-w-xl">
          <DialogHeader>
            <DialogTitle className="text-foreground">{editing ? 'Editar paciente' : 'Nuevo paciente'}</DialogTitle>
            <DialogDescription className="text-foreground/60">
              Datos básicos del paciente (se pueden completar después).
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label className="text-foreground/80">Nombre completo</Label>
              <Input
                value={form.full_name}
                onChange={(e) => setForm((p) => ({ ...p, full_name: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Teléfono</Label>
              <Input
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Email</Label>
              <Input
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className="h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-foreground/80">Nacimiento</Label>
              <Input
                type="date"
                value={form.birth_date}
                onChange={(e) => setForm((p) => ({ ...p, birth_date: e.target.value }))}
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
            <Button onClick={save} className="rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground">
              Guardar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Patients;

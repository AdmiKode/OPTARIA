
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { Search, Plus, Eye, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    // Dummy data for visual representation
    setPatients([
      { id: 'P001', name: 'María García López', phone: '555-0101', email: 'maria@example.com', lastVisit: '2026-02-20', status: 'Activo' },
      { id: 'P002', name: 'Juan Pérez Martínez', phone: '555-0102', email: 'juan@example.com', lastVisit: '2026-02-15', status: 'Activo' },
      { id: 'P003', name: 'Ana Rodríguez Silva', phone: '555-0103', email: 'ana@example.com', lastVisit: '2025-11-10', status: 'Inactivo' }
    ]);
  }, []);

  const handleAction = () => {
    toast({
      title: "🚧 En desarrollo",
      description: "Esta función estará disponible en la próxima actualización."
    });
  };

  const filtered = patients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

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
          <Button onClick={handleAction} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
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
                  <TableHead className="py-4 font-semibold text-muted-foreground">Última Visita</TableHead>
                  <TableHead className="text-right py-4 font-semibold text-muted-foreground">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((patient) => (
                  <TableRow key={patient.id} className="hover:bg-muted/10 transition-colors border-border/50">
                    <TableCell className="font-medium text-muted-foreground">{patient.id}</TableCell>
                    <TableCell className="font-semibold text-foreground">{patient.name}</TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-foreground">{patient.phone}</span>
                        <span className="text-sm text-muted-foreground">{patient.email}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{patient.lastVisit}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 lg:opacity-100 transition-opacity">
                        <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-primary" onClick={handleAction}>
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-primary" onClick={handleAction}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive" onClick={handleAction}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {filtered.length === 0 && (
              <div className="p-8 text-center text-muted-foreground">
                No se encontraron pacientes que coincidan con su búsqueda.
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Patients;

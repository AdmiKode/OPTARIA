
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Package, Search, Filter, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableHead, TableRow, TableCell } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';

const Orders = () => {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');

  const orders = [
    { id: 'ORD-1042', patient: 'María García', type: 'Lentes Progresivos', status: 'En Proceso', date: '2026-02-26', total: '$3,500' },
    { id: 'ORD-1041', patient: 'Juan Pérez', type: 'Cambio de Armazón', status: 'Listo para Entrega', date: '2026-02-25', total: '$1,200' },
    { id: 'ORD-1040', patient: 'Ana Rodríguez', type: 'Lentes de Contacto', status: 'Entregado', date: '2026-02-20', total: '$850' },
  ];

  const handleAction = () => {
    toast({
      title: "🚧 Funcionalidad en desarrollo",
      description: "Esta característica estará disponible próximamente."
    });
  };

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
          <Button onClick={handleAction} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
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
                  <TableHead className="py-4 font-semibold text-muted-foreground">Paciente</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Tipo de Trabajo</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Fecha</TableHead>
                  <TableHead className="py-4 font-semibold text-muted-foreground">Estado</TableHead>
                  <TableHead className="text-right py-4 font-semibold text-muted-foreground">Total</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => (
                  <TableRow key={order.id} className="hover:bg-muted/10 transition-colors border-border/50 cursor-pointer" onClick={handleAction}>
                    <TableCell className="font-semibold text-foreground">{order.id}</TableCell>
                    <TableCell className="font-medium text-muted-foreground">{order.patient}</TableCell>
                    <TableCell className="text-muted-foreground">{order.type}</TableCell>
                    <TableCell className="text-muted-foreground">{order.date}</TableCell>
                    <TableCell>{getStatusBadge(order.status)}</TableCell>
                    <TableCell className="text-right font-medium text-foreground">{order.total}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </div>
    </>
  );
};

export default Orders;

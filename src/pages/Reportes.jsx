
import React from 'react';
import { Helmet } from 'react-helmet';
import { BarChart3, Users, Package, Calendar } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { apiFetch } from '@/lib/apiClient';
import KPICard from '@/components/KPICard';

const Reportes = () => {
  const { toast } = useToast();
  const [loading, setLoading] = React.useState(true);
  const [patientsCount, setPatientsCount] = React.useState(0);
  const [ordersCount, setOrdersCount] = React.useState(0);
  const [aptsCount, setAptsCount] = React.useState(0);

  React.useEffect(() => {
    let mounted = true;
    setLoading(true);
    Promise.all([
      apiFetch('/api/patients'),
      apiFetch('/api/orders'),
      apiFetch(`/api/appointments?date=${new Date().toISOString().slice(0, 10)}`),
    ])
      .then(([p, o, a]) => {
        if (!mounted) return;
        setPatientsCount((p.patients || []).length);
        setOrdersCount((o.orders || []).length);
        setAptsCount((a.appointments || []).length);
      })
      .catch((e) => toast({ title: 'Error', description: e.message || 'No se pudo cargar reportes' }))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [toast]);

  return (
    <>
      <Helmet>
        <title>Reportes - OPTARIA</title>
        <meta name="description" content="Reportes y análisis en OPTARIA" />
      </Helmet>

      <div className="space-y-8 py-6">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Reportes</h1>
          <p className="text-foreground/60 mt-1">Métricas básicas de operación (MVP).</p>
        </div>

        {loading ? (
          <div className="text-muted-foreground">Cargando…</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <KPICard title="Pacientes" value={String(patientsCount)} icon={Users} watermark={String(patientsCount)} />
            <KPICard title="Órdenes" value={String(ordersCount)} icon={Package} watermark={String(ordersCount)} />
            <KPICard title="Citas hoy" value={String(aptsCount)} icon={Calendar} watermark={String(aptsCount)} />
          </div>
        )}

        <div className="optaria-glass-soft rounded-2xl p-6 text-foreground/70">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/5 ring-1 ring-border/50 flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Siguiente</p>
              <p className="text-sm text-foreground/60">
                Ingresos, recurrentes, ticket promedio e inactivos (requiere estructura de pagos/consultas).
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Reportes;

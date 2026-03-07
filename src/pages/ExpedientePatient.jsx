
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { useParams } from 'react-router-dom';
import { User, Calendar, FileText, Activity, Clock, Phone, Mail, Package } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import GraduacionChart from '@/components/GraduacionChart';
import { supabase } from '@/lib/supabaseClient';
import { useToast } from '@/hooks/use-toast';

const ExpedientePatient = () => {
  const { id } = useParams();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("resumen");
  const handleAction = () => toast({ title: 'Próximamente', description: 'Esta función estará disponible pronto.' });

  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    let mounted = true;
    if (!id || !supabase) { setLoading(false); return; }
    setLoading(true);
    supabase
      .from('patients')
      .select('*')
      .eq('id', id)
      .single()
      .then(({ data, error }) => {
        if (!mounted) return;
        if (error) toast({ title: 'Error', description: error.message || 'No se pudo cargar expediente' });
        else setPatient(data);
        setLoading(false);
      });
    return () => { mounted = false; };
  }, [id, toast]);

  return (
    <>
      <Helmet>
        <title>Expediente - OPTARIA</title>
      </Helmet>

      <div className="space-y-8 animate-in fade-in duration-500 max-w-6xl mx-auto py-6">
        
        {/* Header Profile Card */}
        <div className="bg-card rounded-xl p-6 md:p-8 shadow-md border border-border flex flex-col md:flex-row items-start md:items-center gap-6 justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center border border-accent/20 shrink-0">
              <User className="w-10 h-10 text-[#B8822E]" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">{patient?.full_name || 'Expediente'}</h1>
                <span className="px-3 py-1 rounded-full bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold uppercase tracking-wider">
                  {patient?.status || '—'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground mt-2">
                <span className="flex items-center gap-1.5"><FileText className="w-4 h-4" /> {patient?.id?.slice?.(0, 8) || '—'}</span>
                <span className="flex items-center gap-1.5"><Phone className="w-4 h-4" /> {patient?.phone || '—'}</span>
                <span className="flex items-center gap-1.5"><Mail className="w-4 h-4" /> {patient?.email || '—'}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <Button
              onClick={() => toast({ title: 'Próximamente', description: 'La exportación PDF estará disponible en breve.' })}
              className="bg-[#B8822E] hover:bg-[#B8822E]/90 text-white rounded-lg px-6 w-full md:w-auto shadow-sm"
              disabled={loading || !patient}
            >
              Descargar PDF
            </Button>
          </div>
        </div>

        {loading && <div className="text-muted-foreground">Cargando…</div>}
        {!loading && !patient && (
          <div className="text-muted-foreground">No se encontró el paciente.</div>
        )}

        {/* Main Tabs Area */}
        <Tabs defaultValue="resumen" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full justify-start border-b border-border bg-transparent p-0 h-auto rounded-none mb-8 overflow-x-auto overflow-y-hidden">
            <TabsTrigger value="resumen" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#B8822E] data-[state=active]:text-[#B8822E] rounded-none px-6 py-3 font-semibold text-muted-foreground">Resumen</TabsTrigger>
            <TabsTrigger value="consultas" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#B8822E] data-[state=active]:text-[#B8822E] rounded-none px-6 py-3 font-semibold text-muted-foreground">Consultas</TabsTrigger>
            <TabsTrigger value="graduaciones" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#B8822E] data-[state=active]:text-[#B8822E] rounded-none px-6 py-3 font-semibold text-muted-foreground">Graduaciones</TabsTrigger>
            <TabsTrigger value="ordenes" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#B8822E] data-[state=active]:text-[#B8822E] rounded-none px-6 py-3 font-semibold text-muted-foreground">Órdenes</TabsTrigger>
            <TabsTrigger value="documentos" className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#B8822E] data-[state=active]:text-[#B8822E] rounded-none px-6 py-3 font-semibold text-muted-foreground">Documentos</TabsTrigger>
          </TabsList>

          {/* TAB: RESUMEN */}
          <TabsContent value="resumen" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-card rounded-xl border border-border p-6 shadow-md">
                <h3 className="font-bold text-lg text-foreground flex items-center gap-2 mb-4">
                  <Activity className="w-5 h-5 text-[#B8822E]" /> Patologías y Antecedentes
                </h3>
                <ul className="space-y-3">
                  <li className="flex items-start gap-3 p-3 bg-background rounded-lg border border-border">
                    <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5" />
                    <div>
                      <p className="font-semibold text-foreground">Hipertensión</p>
                      <p className="text-sm text-muted-foreground">Controlada desde 2021.</p>
                    </div>
                  </li>
                  <li className="flex items-start gap-3 p-3 bg-background rounded-lg border border-border">
                    <div className="w-2 h-2 rounded-full bg-yellow-500 mt-1.5" />
                    <div>
                      <p className="font-semibold text-foreground">Presbicia</p>
                      <p className="text-sm text-muted-foreground">Adición actual +1.50</p>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="space-y-6">
                <div className="bg-card rounded-xl border border-border p-6 shadow-md">
                  <h3 className="font-bold text-lg text-foreground flex items-center gap-2 mb-4">
                    <Clock className="w-5 h-5 text-[#B8822E]" /> Actividad Reciente
                  </h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center pb-3 border-b border-border">
                      <span className="text-muted-foreground">Última visita</span>
                      <span className="font-semibold text-foreground">—</span>
                    </div>
                    <div className="flex justify-between items-center pb-3 border-b border-border">
                      <span className="text-muted-foreground">Próxima cita</span>
                      <span className="font-semibold text-[#B8822E]">—</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-card rounded-xl border border-border p-6 shadow-md mt-6">
               <h3 className="font-bold text-lg text-foreground mb-4">Evolución Clínica (Graduación)</h3>
               <GraduacionChart />
            </div>
          </TabsContent>

          {/* TAB: CONSULTAS */}
          <TabsContent value="consultas">
            <div className="bg-card rounded-xl border border-border p-6 shadow-md">
              <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-lg text-foreground">Historial de Consultas</h3>
                <Button onClick={() => window.location.href = '/nueva-consulta'} className="bg-[#B8822E] hover:bg-[#B8822E]/90 text-white shadow-sm">Nueva Consulta</Button>
              </div>
              <div className="space-y-4 border-l-2 border-border ml-3 pl-6 relative">
                <div className="absolute w-3 h-3 bg-[#B8822E] rounded-full -left-[7px] top-1" />
                <div className="bg-background border border-border p-5 rounded-lg hover:border-[#B8822E]/50 transition-colors">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-foreground">Examen visual de rutina</h4>
                    <span className="text-sm text-muted-foreground font-medium flex items-center gap-1.5"><Calendar className="w-4 h-4" /> 15 Ene 2026</span>
                  </div>
                  <p className="text-muted-foreground text-sm mb-4">Paciente refiere dolor de cabeza constante al trabajar en computadora. Se ajusta graduación y se recomienda filtro azul.</p>
                  <Button variant="outline" size="sm" onClick={handleAction}>Ver Detalles Completos</Button>
                </div>

                <div className="absolute w-3 h-3 bg-muted border-2 border-background rounded-full -left-[7px] top-[180px]" />
                <div className="bg-background border border-border p-5 rounded-lg opacity-80">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-foreground">Entrega de Lentes</h4>
                    <span className="text-sm text-muted-foreground font-medium flex items-center gap-1.5"><Calendar className="w-4 h-4" /> 10 Ene 2025</span>
                  </div>
                  <p className="text-muted-foreground text-sm">Ajuste de armazón y verificación de visión correcta.</p>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB: GRADUACIONES */}
          <TabsContent value="graduaciones" className="space-y-6">
            <div className="bg-card rounded-xl border border-border p-6 shadow-md">
              <h3 className="font-bold text-lg text-foreground mb-2">Evolución Clínica</h3>
              <p className="text-sm text-muted-foreground mb-6">Gráfica comparativa de esfera y cilindro a lo largo del tiempo.</p>
              <GraduacionChart />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-card rounded-xl border border-border p-6 shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-foreground">Ojo Derecho (O.D)</h4>
                  <span className="text-xs bg-muted px-2 py-1 rounded-md text-muted-foreground">Actual: 15 Ene 2026</span>
                </div>
                <div className="grid grid-cols-5 gap-2 text-center text-sm">
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">SPH</span><span className="font-bold text-foreground">-1.75</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">CYL</span><span className="font-bold text-foreground">-1.00</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">EJE</span><span className="font-bold text-foreground">180°</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">ADD</span><span className="font-bold text-foreground">+1.50</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">D.I</span><span className="font-bold text-foreground">31.5</span></div>
                </div>
              </div>

              <div className="bg-card rounded-xl border border-border p-6 shadow-md">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="font-bold text-foreground">Ojo Izquierdo (O.I)</h4>
                  <span className="text-xs bg-muted px-2 py-1 rounded-md text-muted-foreground">Actual: 15 Ene 2026</span>
                </div>
                <div className="grid grid-cols-5 gap-2 text-center text-sm">
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">SPH</span><span className="font-bold text-foreground">-1.50</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">CYL</span><span className="font-bold text-foreground">-0.75</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">EJE</span><span className="font-bold text-foreground">175°</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">ADD</span><span className="font-bold text-foreground">+1.50</span></div>
                  <div className="bg-background p-2 rounded border border-border"><span className="block text-xs text-muted-foreground mb-1">D.I</span><span className="font-bold text-foreground">31.5</span></div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB: ÓRDENES */}
          <TabsContent value="ordenes">
            <div className="bg-card rounded-xl border border-border p-6 shadow-md">
              <h3 className="font-bold text-lg text-foreground mb-6">Órdenes Relacionadas</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-4 bg-background border border-border rounded-lg hover:border-[#B8822E]/50 transition-colors cursor-pointer" onClick={handleAction}>
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center text-[#B8822E]">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-foreground">ORD-2026-089</h4>
                      <p className="text-sm text-muted-foreground">Lentes Progresivos + Armazón Ray-Ban</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="block font-bold text-foreground">$3,500 MXN</span>
                    <span className="text-xs bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full mt-1 inline-block">Entregado</span>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* TAB: DOCUMENTOS */}
          <TabsContent value="documentos">
            <div className="bg-card rounded-xl border border-border p-6 shadow-md text-center py-16">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                <FileText className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg text-foreground mb-2">Sin Documentos</h3>
              <p className="text-muted-foreground mb-6">No hay archivos PDF o imágenes adjuntas a este expediente.</p>
              <Button onClick={handleAction} variant="outline" className="border-border">Subir Documento</Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default ExpedientePatient;

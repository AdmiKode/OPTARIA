
import React from 'react';
import { Helmet } from 'react-helmet';
import KPICard from '@/components/KPICard';
import RecentOrdersCard from '@/components/RecentOrdersCard';
import ChartCard from '@/components/ChartCard';
import { FileText, Package, Calendar, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

const HomePage = () => {
  const navigate = useNavigate();

  const donutData = [
    { name: 'Examen visual', value: 65, color: '#B8822E' }, 
    { name: 'Terapias', value: 14, color: '#42566E' }, 
    { name: 'Otros', value: 21, color: '#C8D9E6' }, 
  ];

  const donutTotal = 64;

  const lineData = [
    { name: 'Lun', val: 40 },
    { name: 'Mar', val: 30 },
    { name: 'Mié', val: 55 },
    { name: 'Jue', val: 45 },
    { name: 'Vie', val: 70 },
    { name: 'Sáb', val: 65 },
    { name: 'Dom', val: 85 },
  ];

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      return (
        <div className="optaria-glass-soft p-3 rounded-xl">
          <p className="text-foreground font-medium">{`${payload[0].name} : ${payload[0].value}%`}</p>
        </div>
      );
    }
    return null;
  };

  const getFormattedDate = () => {
    const options = { weekday: 'long', day: 'numeric', month: 'long' };
    const date = new Date();
    return date.toLocaleDateString('es-ES', options);
  };

  const kpis = [
    { title: 'Consultas completadas', value: '36', delta: '+8 hoy', icon: FileText, watermark: '36' },
    { title: 'Órdenes pendientes', value: '8', delta: '+5 cita', icon: Package, watermark: '8' },
    { title: 'Citas agendadas', value: '4', icon: Calendar, watermark: '4' },
    { title: 'Citas agregadas', value: '2', icon: MessageSquare, watermark: '2' },
  ];

  return (
    <>
      <Helmet>
        <title>Inicio - OPTARIA</title>
      </Helmet>

      <div className="space-y-10 animate-in fade-in duration-500 py-6">
        <div className="flex items-start justify-between gap-6">
          <div>
            <h1 className="text-4xl font-semibold text-foreground tracking-tight">Inicio</h1>
            <p className="text-foreground/60 mt-2 capitalize">{getFormattedDate()}</p>
          </div>
          <Button
            variant="ghost"
            onClick={() => navigate('/ordenes')}
            className="hidden sm:flex bg-white/5 hover:bg-white/10 text-foreground rounded-full px-5 h-11 ring-1 ring-border/40"
          >
            Ver órdenes →
          </Button>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {kpis.map((kpi) => (
            <KPICard
              key={kpi.title}
              title={kpi.title}
              value={kpi.value}
              delta={kpi.delta}
              icon={kpi.icon}
              watermark={kpi.watermark}
            />
          ))}
        </div>

        {/* Lower Section */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 py-8">
          <div className="lg:col-span-3 h-[420px]">
            <RecentOrdersCard />
          </div>

          <div className="lg:col-span-2 h-[420px]">
            <ChartCard title="Órdenes por tipo" className="h-full">
              <div className="relative h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={78}
                      outerRadius={100}
                      paddingAngle={4}
                      dataKey="value"
                      stroke="none"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>

                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <p className="text-5xl font-semibold text-foreground tracking-tight">{donutTotal}</p>
                  <p className="text-xs text-foreground/60 mt-1">Retenciones</p>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                {donutData.map((entry) => (
                  <div key={entry.name} className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                      <span className="text-foreground/80 truncate">{entry.name}</span>
                    </div>
                    <span className="text-foreground/70">{entry.value}%</span>
                  </div>
                ))}
              </div>
            </ChartCard>
          </div>

          <div className="lg:col-span-5">
            <ChartCard title="Progreso semanal" variant="light">
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={lineData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#c8d9e6" opacity={0.45} />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#0e1434', opacity: 0.7, fontSize: 12 }}
                    dy={10}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#0e1434', opacity: 0.6, fontSize: 12 }}
                  />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#f5f0e9', borderColor: '#c8d9e6', borderRadius: '12px', color: '#0e1434' }}
                    itemStyle={{ color: '#b8822e' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="val"
                    stroke="#B8822E"
                    strokeWidth={3}
                    dot={{ r: 4, fill: '#B8822E', strokeWidth: 2, stroke: '#f5f0e9' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>
        </div>
      </div>
    </>
  );
};

export default HomePage;

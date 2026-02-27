
import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Users, Calendar, Package, Activity, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Dashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalPatients: 0,
    consultationsThisMonth: 0,
    pendingOrders: 0,
    systemStatus: 'Operativo'
  });

  const [recentActivity, setRecentActivity] = useState([]);

  useEffect(() => {
    const patients = JSON.parse(localStorage.getItem('optaria_patients') || '[]');
    const consultations = JSON.parse(localStorage.getItem('optaria_consultations') || '[]');
    const orders = JSON.parse(localStorage.getItem('optaria_orders') || '[]');

    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const consultationsThisMonth = consultations.filter(c => 
      new Date(c.date) >= firstDay
    ).length;

    const pendingOrders = orders.filter(o => o.status === 'pending').length;

    setStats({
      totalPatients: patients.length,
      consultationsThisMonth,
      pendingOrders,
      systemStatus: 'Operativo'
    });

    const activity = [
      { id: 1, action: 'Nueva consulta registrada', patient: 'María García', time: 'Hace 2 horas', icon: Activity },
      { id: 2, action: 'Orden completada', patient: 'Juan Pérez', time: 'Hace 5 horas', icon: CheckCircle },
      { id: 3, action: 'Paciente actualizado', patient: 'Ana Rodríguez', time: 'Ayer', icon: Users },
      { id: 4, action: 'Cita agendada', patient: 'Carlos López', time: 'Ayer', icon: Calendar }
    ];
    setRecentActivity(activity);
  }, []);

  const kpis = [
    {
      title: 'Total Pacientes',
      value: stats.totalPatients,
      icon: Users,
      color: 'text-accent',
      bgColor: 'bg-accent/20'
    },
    {
      title: 'Consultas del Mes',
      value: stats.consultationsThisMonth,
      icon: Calendar,
      color: 'text-blue-400',
      bgColor: 'bg-blue-400/20'
    },
    {
      title: 'Órdenes Pendientes',
      value: stats.pendingOrders,
      icon: Package,
      color: 'text-orange-400',
      bgColor: 'bg-orange-400/20'
    },
    {
      title: 'Estado del Sistema',
      value: stats.systemStatus,
      icon: Activity,
      color: 'text-green-400',
      bgColor: 'bg-green-400/20',
      isStatus: true
    }
  ];

  const quickActions = [
    { label: 'Nueva Consulta', icon: Activity, path: '/app/consulta/nueva', color: 'bg-accent hover:bg-accent/90' },
    { label: 'Ver Pacientes', icon: Users, path: '/app/pacientes', color: 'bg-primary hover:bg-primary/90' },
    { label: 'Gestionar Órdenes', icon: Package, path: '/app/ordenes', color: 'bg-secondary hover:bg-secondary/90' }
  ];

  return (
    <>
      <Helmet>
        <title>Dashboard - OPTARIA</title>
        <meta name="description" content="Panel de control de OPTARIA con estadísticas y actividad reciente" />
      </Helmet>

      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">Resumen de actividad y métricas clave</p>
          </div>
        </div>

        {/* KPIs Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, index) => (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: index * 0.1 }}
              className="glassmorphism rounded-xl p-6"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-2">{kpi.title}</p>
                  <p className="text-3xl font-bold text-foreground">
                    {kpi.isStatus ? kpi.value : kpi.value.toLocaleString()}
                  </p>
                </div>
                <div className={`w-12 h-12 ${kpi.bgColor} rounded-lg flex items-center justify-center`}>
                  <kpi.icon className={`w-6 h-6 ${kpi.color}`} />
                </div>
              </div>
              {!kpi.isStatus && (
                <div className="flex items-center gap-1 mt-4 text-sm">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="text-green-400">+12%</span>
                  <span className="text-muted-foreground ml-1">vs mes anterior</span>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="glassmorphism rounded-xl p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Acciones Rápidas</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Button
                key={action.label}
                onClick={() => navigate(action.path)}
                className={`${action.color} text-primary-foreground h-auto py-4 justify-start gap-3`}
              >
                <action.icon className="w-5 h-5" />
                <span className="text-base font-medium">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="glassmorphism rounded-xl p-6">
          <h2 className="text-xl font-semibold text-foreground mb-4">Actividad Reciente</h2>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-border last:border-0 last:pb-0">
                <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center shrink-0">
                  <activity.icon className="w-5 h-5 text-accent" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-foreground font-medium">{activity.action}</p>
                  <p className="text-sm text-muted-foreground">{activity.patient}</p>
                </div>
                <div className="flex items-center gap-1 text-sm text-muted-foreground shrink-0">
                  <Clock className="w-4 h-4" />
                  <span>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;

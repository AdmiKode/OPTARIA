
import React from 'react';
import { Eye, Activity, FileText } from 'lucide-react';

const RecentOrdersCard = () => {
  const orders = [
    { id: 1, patient: 'María García', type: 'Consulta completada', time: 'Hace 30 min', icon: Eye, color: 'text-[#C8D9E6]' },
    { id: 2, patient: 'Juan Pérez', type: 'Nueva orden generada', time: 'Hace 2 horas', icon: Activity, color: 'text-primary' },
    { id: 3, patient: 'Ana Silva', type: 'Orden comentada', time: 'Hace 4 horas', icon: FileText, color: 'text-[#C8D9E6]' },
  ];

  return (
    <div className="optaria-glass-soft rounded-2xl p-6 flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-foreground">Órdenes recientes</h3>
        <button className="text-sm text-foreground/70 hover:text-foreground font-medium transition-colors">
          Ver órdenes →
        </button>
      </div>
      
      <div className="flex-1 overflow-y-auto pr-2 space-y-3 optaria-scrollbar">
        {orders.map((order) => (
          <div key={order.id} className="flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group ring-1 ring-transparent hover:ring-border/30">
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 flex items-center justify-center shrink-0">
                <span className="font-semibold text-foreground/80 text-sm">
                  {order.patient.split(' ').map(n => n[0]).join('').substring(0, 2)}
                </span>
              </div>
              <div>
                <p className="font-semibold text-foreground text-sm group-hover:text-primary transition-colors">{order.patient}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <order.icon className={`w-3.5 h-3.5 ${order.color}`} />
                  <p className="text-xs text-foreground/60">{order.type}</p>
                </div>
              </div>
            </div>
            <span className="text-xs font-medium text-foreground/50">{order.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentOrdersCard;

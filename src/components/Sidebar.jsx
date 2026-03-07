
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { 
  Home, 
  LayoutDashboard, 
  Users, 
  Package, 
  Calendar, 
  FileText, 
  ScanFace,
  BarChart3, 
  Settings,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import OptariaLogo from './OptariaLogo';

const Sidebar = ({ className = "" }) => {
  const navigate = useNavigate();
  
  const navigation = [
    { name: 'Inicio', href: '/app', icon: Home, end: true },
    { name: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
    { name: 'Pacientes', href: '/app/pacientes', icon: Users },
    { name: 'Órdenes', href: '/app/ordenes', icon: Package },
    { name: 'Citas', href: '/app/citas', icon: Calendar },
    { name: 'Documentos', href: '/app/documentos', icon: FileText },
    { name: 'Prueba virtual', href: '/app/prueba-virtual', icon: ScanFace },
    { name: 'Reportes', href: '/app/reportes', icon: BarChart3 },
    { name: 'Configuración', href: '/app/configuracion', icon: Settings },
  ];

  return (
    <aside className={`flex flex-col h-full w-72 optaria-glass ${className}`}>
      <div className="p-6">
        <OptariaLogo />
      </div>

      <nav className="flex-1 px-4 py-3 space-y-1.5 overflow-y-auto optaria-scrollbar">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            end={item.end}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-white/5 text-primary ring-1 ring-border/40'
                  : 'text-foreground/80 hover:bg-white/5 hover:text-foreground'
              }`
            }
          >
            <item.icon className={`w-5 h-5 shrink-0 ${item.name === 'Inicio' ? 'opacity-90' : ''}`} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-4">
        <div className="optaria-glass-soft rounded-2xl p-4 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/5 ring-1 ring-border/50 flex items-center justify-center text-foreground font-semibold">
            AR
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground leading-tight truncate">Antonio Ramos</p>
            <p className="text-xs text-foreground/60 truncate">Optometrista</p>
          </div>
          <button
            type="button"
            className="text-xs text-foreground/70 hover:text-foreground transition-colors"
            onClick={() => navigate('/configuracion')}
          >
            Ajustes
          </button>
        </div>

        <Button
          onClick={() => navigate('/nueva-consulta')}
          className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground py-6 rounded-2xl shadow-md transition-transform hover:scale-[1.01]"
        >
          <Plus className="w-5 h-5 mr-2" />
          Nueva orden
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;

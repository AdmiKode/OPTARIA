
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Calendar as CalendarIcon, Clock, User, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { useToast } from '@/hooks/use-toast';

const Schedule = () => {
  const [date, setDate] = useState(new Date());
  const { toast } = useToast();

  const appointments = [
    { id: 1, patient: 'María García', time: '09:00 AM', type: 'Examen de Vista', status: 'Confirmada' },
    { id: 2, patient: 'Juan Pérez', time: '10:30 AM', type: 'Entrega de Lentes', status: 'Pendiente' },
    { id: 3, patient: 'Ana Rodríguez', time: '02:00 PM', type: 'Ajuste', status: 'Confirmada' }
  ];

  const handleAction = () => {
    toast({
      title: "🚧 Funcionalidad en desarrollo",
      description: "La gestión completa de agenda estará disponible pronto."
    });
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
          <Button onClick={handleAction} className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm">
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
                  <span className="font-semibold text-foreground">8</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-border/50">
                  <span className="text-muted-foreground">Confirmadas:</span>
                  <span className="font-semibold text-primary">5</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Pendientes:</span>
                  <span className="font-semibold text-secondary">3</span>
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
                          <span className="text-sm font-bold text-foreground">{apt.time.split(' ')[0]}</span>
                          <span className="text-xs text-muted-foreground">{apt.time.split(' ')[1]}</span>
                        </div>
                        <div className="flex flex-col justify-center space-y-1">
                          <h3 className="font-bold text-lg text-foreground flex items-center gap-2">
                            <User className="w-4 h-4 text-muted-foreground" />
                            {apt.patient}
                          </h3>
                          <p className="text-muted-foreground">{apt.type}</p>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium w-fit ${
                            apt.status === 'Confirmada' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}>
                            {apt.status}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button variant="outline" size="sm" onClick={handleAction}>Editar</Button>
                        <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80 hover:bg-primary/10" onClick={handleAction}>Iniciar</Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Schedule;

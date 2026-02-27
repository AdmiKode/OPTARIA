
import React, { useState } from 'react';
import { Search, Plus, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

const PatientSearchCreate = ({ onPatientSelect }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  const handleCreate = () => {
    toast({
      title: "🚧 Funcionalidad en desarrollo",
      description: "La creación rápida de pacientes estará disponible pronto."
    });
  };

  const handleSimulateSelect = () => {
    if (!searchTerm) {
      toast({ title: "Ingrese un nombre", variant: "destructive" });
      return;
    }
    const fakePatient = { id: 'P00X', name: searchTerm, phone: '555-0000', email: 'correo@ejemplo.com' };
    if (onPatientSelect) onPatientSelect(fakePatient);
    setSearchTerm('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nombre o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSimulateSelect()}
            className="pl-10 bg-background border-border/50 text-foreground w-full"
          />
        </div>
        <Button onClick={handleSimulateSelect} variant="secondary" className="sm:w-auto">
          Seleccionar
        </Button>
        <Button onClick={handleCreate} variant="outline" className="border-border/50 text-foreground sm:w-auto">
          <UserPlus className="w-4 h-4 mr-2" />
          Nuevo
        </Button>
      </div>
    </div>
  );
};

export default PatientSearchCreate;

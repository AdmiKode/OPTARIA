
import React from 'react';
import { Helmet } from 'react-helmet';
import { Settings } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Configuracion = () => {
  const { toast } = useToast();

  React.useEffect(() => {
    toast({
      title: "🚧 Página en desarrollo",
      description: "La configuración del sistema estará disponible próximamente"
    });
  }, [toast]);

  return (
    <>
      <Helmet>
        <title>Configuración - OPTARIA</title>
        <meta name="description" content="Configuración del sistema OPTARIA" />
      </Helmet>

      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="glassmorphism rounded-full p-8">
          <Settings className="w-16 h-16 text-accent" />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Configuración</h1>
          <p className="text-muted-foreground max-w-md">
            Esta funcionalidad estará disponible próximamente. Podrá personalizar su experiencia y gestionar ajustes del sistema.
          </p>
        </div>
      </div>
    </>
  );
};

export default Configuracion;

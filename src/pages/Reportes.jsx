
import React from 'react';
import { Helmet } from 'react-helmet';
import { BarChart3 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const Reportes = () => {
  const { toast } = useToast();

  React.useEffect(() => {
    toast({
      title: "🚧 Página en desarrollo",
      description: "Los reportes y análisis estarán disponibles próximamente"
    });
  }, [toast]);

  return (
    <>
      <Helmet>
        <title>Reportes - OPTARIA</title>
        <meta name="description" content="Reportes y análisis en OPTARIA" />
      </Helmet>

      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
        <div className="glassmorphism rounded-full p-8">
          <BarChart3 className="w-16 h-16 text-accent" />
        </div>
        <div className="text-center">
          <h1 className="text-3xl font-bold text-foreground mb-2">Reportes y Análisis</h1>
          <p className="text-muted-foreground max-w-md">
            Esta funcionalidad estará disponible próximamente. Podrá visualizar estadísticas detalladas de su práctica.
          </p>
        </div>
      </div>
    </>
  );
};

export default Reportes;

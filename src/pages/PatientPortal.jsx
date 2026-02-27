
import React from 'react';
import { Helmet } from 'react-helmet';
import { useParams } from 'react-router-dom';
import { User } from 'lucide-react';

const PatientPortal = () => {
  const { token } = useParams();

  return (
    <>
      <Helmet>
        <title>Portal de Paciente - OPTARIA</title>
        <meta name="description" content="Portal de acceso para pacientes en OPTARIA" />
      </Helmet>

      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="glassmorphism rounded-xl p-8 max-w-md w-full text-center space-y-6">
          <div className="glassmorphism-light rounded-full p-6 w-20 h-20 mx-auto flex items-center justify-center">
            <User className="w-10 h-10 text-accent" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-2">Portal de Paciente</h1>
            <p className="text-muted-foreground">
              Token de acceso: {token}
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            Este enlace se usará para que el paciente consulte su expediente, órdenes y recordatorios.
          </p>
        </div>
      </div>
    </>
  );
};

export default PatientPortal;

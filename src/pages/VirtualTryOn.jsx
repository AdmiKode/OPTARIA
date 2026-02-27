import React from 'react';
import { Helmet } from 'react-helmet';
import FaceMeshTryOn from '@/features/virtualTryOn/FaceMeshTryOn';

const VirtualTryOn = () => {
  return (
    <>
      <Helmet>
        <title>Prueba virtual - OPTARIA</title>
      </Helmet>

      <div className="space-y-8 py-6">
        <div>
          <h1 className="text-3xl font-semibold text-foreground">Prueba virtual</h1>
          <p className="text-foreground/60 mt-1">
            Face Mesh + overlay de monturas. Captura y guarda en Storage.
          </p>
        </div>

        <FaceMeshTryOn />
      </div>
    </>
  );
};

export default VirtualTryOn;


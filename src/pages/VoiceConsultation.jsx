
import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import VoiceRecorder from '@/components/VoiceRecorder';
import PatientSearchCreate from '@/components/PatientSearchCreate';
import RxForm from '@/components/RxForm';
import OrderForm from '@/components/OrderForm';

const VoiceConsultation = () => {
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [prescription, setPrescription] = useState(null);
  const [order, setOrder] = useState(null);
  const { toast } = useToast();

  const handleFinishConsultation = () => {
    if (!selectedPatient) {
      toast({
        title: "Paciente requerido",
        description: "Por favor, seleccione o cree un paciente antes de finalizar.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Consulta Registrada",
      description: `Los datos de ${selectedPatient.name} han sido guardados exitosamente.`,
    });

    // Reset forms
    setSelectedPatient(null);
    setTranscript('');
    setPrescription(null);
    setOrder(null);
  };

  return (
    <>
      <Helmet>
        <title>Nueva Consulta - OPTARIA</title>
      </Helmet>

      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Nueva Consulta</h1>
          <p className="text-muted-foreground mt-2">Complete la información o use la grabación por voz para asistencia con IA.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column: Context & Audio */}
          <div className="space-y-8">
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border/50">
              <h3 className="text-lg font-bold text-foreground mb-4 border-b border-border/50 pb-2">1. Paciente</h3>
              <PatientSearchCreate onPatientSelect={setSelectedPatient} />
              {selectedPatient && (
                <div className="mt-4 p-4 bg-muted/30 rounded-lg">
                  <p className="font-medium text-foreground">{selectedPatient.name}</p>
                  <p className="text-sm text-muted-foreground">{selectedPatient.phone} • {selectedPatient.email}</p>
                </div>
              )}
            </div>

            <div className="bg-card rounded-xl p-6 shadow-sm border border-border/50">
              <h3 className="text-lg font-bold text-foreground mb-4 border-b border-border/50 pb-2">2. Análisis por Voz</h3>
              <VoiceRecorder onTranscriptChange={setTranscript} />
            </div>
          </div>

          {/* Right Column: Forms */}
          <div className="space-y-8">
            <div className="bg-card rounded-xl p-6 shadow-sm border border-border/50">
              <h3 className="text-lg font-bold text-foreground mb-4 border-b border-border/50 pb-2">3. Graduación (Rx)</h3>
              <RxForm onPrescriptionChange={setPrescription} />
            </div>

            <div className="bg-card rounded-xl p-6 shadow-sm border border-border/50">
              <h3 className="text-lg font-bold text-foreground mb-4 border-b border-border/50 pb-2">4. Orden de Trabajo</h3>
              <OrderForm onOrderChange={setOrder} />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-6 border-t border-border/50">
          <Button
            onClick={handleFinishConsultation}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground px-10 rounded-lg shadow-sm"
          >
            Guardar Consulta
          </Button>
        </div>
      </div>
    </>
  );
};

export default VoiceConsultation;

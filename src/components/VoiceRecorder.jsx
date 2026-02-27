
import React, { useState } from 'react';
import { Mic, Square, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

const VoiceRecorder = ({ onTranscriptChange }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const { toast } = useToast();

  const startRecording = () => {
    setIsRecording(true);
    toast({
      title: "Grabación iniciada",
      description: "Hable claramente para capturar la consulta",
    });
  };

  const stopRecording = () => {
    setIsRecording(false);
    toast({
      title: "Grabación detenida",
      description: "Puede aplicar IA para transcribir",
    });
  };

  const applyAI = () => {
    const sampleTranscript = `Paciente presenta miopía bilateral. OD: esfera -2.50, cilindro -0.75, eje 180. OI: esfera -2.25, cilindro -1.00, eje 175. Adición +1.25 para cerca. Recomendar lentes progresivos con tratamiento antirreflejante. Costo estimado: $3,500 MXN. Entrega en 7 días.`;
    setTranscript(sampleTranscript);
    if (onTranscriptChange) {
      onTranscriptChange(sampleTranscript);
    }
    toast({
      title: "Análisis IA Completado",
      description: "La transcripción se ha generado exitosamente.",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 border border-border/50 p-4 rounded-lg bg-background">
        {!isRecording ? (
          <Button onClick={startRecording} variant="outline" className="border-primary text-primary hover:bg-primary/10 w-full sm:w-auto">
            <Mic className="w-4 h-4 mr-2" />
            Iniciar Grabación
          </Button>
        ) : (
          <Button onClick={stopRecording} variant="destructive" className="w-full sm:w-auto">
            <Square className="w-4 h-4 mr-2" />
            Detener
          </Button>
        )}
        <Button 
          onClick={applyAI} 
          disabled={isRecording}
          className="bg-secondary hover:bg-secondary/90 text-secondary-foreground w-full sm:w-auto"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          Procesar con IA
        </Button>
      </div>

      {isRecording && (
        <div className="flex items-center justify-center gap-1.5 py-8 bg-muted/10 rounded-lg border border-border/50">
          {[...Array(15)].map((_, i) => (
            <div
              key={i}
              className="w-1.5 bg-primary rounded-full animate-pulse"
              style={{
                height: `${Math.random() * 40 + 10}px`,
                animationDelay: `${Math.random() * 0.5}s`,
                opacity: 0.8
              }}
            />
          ))}
        </div>
      )}

      <div className="min-h-[160px] bg-background border border-border/50 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-primary/50 transition-shadow">
        <textarea
          value={transcript}
          onChange={(e) => {
            setTranscript(e.target.value);
            if (onTranscriptChange) onTranscriptChange(e.target.value);
          }}
          placeholder="La transcripción de la consulta aparecerá aquí..."
          className="w-full h-full min-h-[160px] bg-transparent text-foreground placeholder:text-muted-foreground resize-y p-4 outline-none border-none"
        />
      </div>
    </div>
  );
};

export default VoiceRecorder;

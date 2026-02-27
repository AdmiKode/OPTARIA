
import React, { useState } from 'react';
import { Mic, Square, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiFetch } from '@/lib/apiClient';

const VoiceRecorder = ({ onTranscriptChange }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [rec, setRec] = useState(null);
  const [processing, setProcessing] = useState(false);
  const { toast } = useToast();

  const startRecording = () => {
    try {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition || null;
      if (!SpeechRecognition) {
        throw new Error('Dictado no disponible. Usa Chrome.');
      }

      const recognition = new SpeechRecognition();
      recognition.lang = 'es-MX';
      recognition.interimResults = true;
      recognition.continuous = true;
      recognition.onresult = (event) => {
        let finalText = '';
        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i];
          const t = r[0]?.transcript || '';
          if (r.isFinal) finalText += t + ' ';
          else interim += t;
        }
        setTranscript((prev) => {
          const base = prev.replace(/\s*\[…\]\s*$/, '').trim();
          const next = `${base} ${finalText}`.trim();
          const full = interim ? `${next} […${interim.trim()}]` : next;
          if (onTranscriptChange) onTranscriptChange(full);
          return full;
        });
      };
      recognition.onend = () => {
        setIsRecording(false);
        setRec(null);
      };
      recognition.onerror = () => {
        setIsRecording(false);
        setRec(null);
      };

      recognition.start();
      setRec(recognition);
      setIsRecording(true);
      toast({ title: 'Grabación iniciada', description: 'Hable claramente.' });
    } catch (e) {
      toast({ title: 'Error', description: e.message || 'No se pudo iniciar' });
    }
  };

  const stopRecording = () => {
    try {
      rec?.stop?.();
    } catch {}
    setIsRecording(false);
    toast({
      title: "Grabación detenida",
      description: "Puede aplicar IA para resumir/estructurar",
    });
  };

  const applyAI = () => {
    const text = transcript.replace(/\s*\[…\].*$/, '').trim();
    if (!text) return;
    setProcessing(true);
    apiFetch('/api/llm', {
      method: 'POST',
      body: JSON.stringify({
        provider: 'openai',
        temperature: 0.2,
        messages: [
          {
            role: 'system',
            content:
              'Eres un asistente clínico para optometría. Devuelve un resumen claro en español y una lista de campos detectados (síntomas, antecedentes, graduación, costo, entrega) si existen. No inventes datos.',
          },
          { role: 'user', content: text },
        ],
      }),
    })
      .then((r) => {
        setTranscript(r.text);
        if (onTranscriptChange) onTranscriptChange(r.text);
        toast({ title: 'IA aplicada', description: 'Resumen generado.' });
      })
      .catch((e) => toast({ title: 'Error', description: e.message || 'No se pudo procesar' }))
      .finally(() => setProcessing(false));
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
          disabled={isRecording || processing}
          className="bg-secondary hover:bg-secondary/90 text-secondary-foreground w-full sm:w-auto"
        >
          <Wand2 className="w-4 h-4 mr-2" />
          {processing ? 'Procesando…' : 'Procesar con IA'}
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

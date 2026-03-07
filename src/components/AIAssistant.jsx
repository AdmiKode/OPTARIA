
import React, { useState, useRef } from 'react';
import { Mic, Square, Wand2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';

// AIAssistant
// - Escucha la conversación médico + paciente con Web Speech API (es-MX, continuo)
// - Al presionar "Aplicar IA" llama la Edge Function parse-consult
// - Devuelve JSON clínico estructurado al padre via onApplyAI(json)

const AIAssistant = ({ onApplyAI }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const recRef = useRef(null);

  const stopRecognition = () => {
    try { recRef.current?.stop?.(); } catch {}
    recRef.current = null;
    setIsRecording(false);
  };

  const startRecognition = () => {
    setError('');
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (!SR) {
      setError('Dictado no disponible. Usa Chrome en escritorio.');
      return;
    }
    const recognition = new SR();
    recognition.lang = 'es-MX';
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let finals = '';
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) finals += t + ' ';
        else interim += t;
      }
      setTranscript((prev) => {
        const base = prev.replace(/\s*\[…[^\]]*\]\s*$/, '').trim();
        const next = finals ? `${base} ${finals}`.trim() : base;
        return interim ? `${next} […${interim.trim()}]` : next;
      });
    };

    recognition.onerror = (e) => {
      setError(`Error de micrófono: ${e.error}`);
      stopRecognition();
    };
    recognition.onend = () => stopRecognition();

    recognition.start();
    recRef.current = recognition;
    setIsRecording(true);
  };

  const toggleRecording = () => {
    if (isRecording) stopRecognition();
    else { setTranscript(''); startRecognition(); }
  };

  const applyIA = async () => {
    const text = transcript.replace(/\s*\[…[^\]]*\]\s*$/, '').trim();
    if (!text) return;
    setProcessing(true);
    setError('');
    try {
      const { data, error: fnErr } = await supabase.functions.invoke('parse-consult', {
        body: { transcript: text },
      });
      if (fnErr) throw fnErr;
      if (data?.error) throw new Error(data.error);
      // data es el JSON clínico estructurado
      onApplyAI(data);
    } catch (e) {
      setError(e.message || 'Error al procesar con IA');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-border bg-gradient-to-r from-card to-muted/20">
        <div className="flex items-center gap-3">
          <div className="bg-accent/20 p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-accent" />
          </div>
          <div>
            <h3 className="font-bold text-foreground leading-tight">Asistente IA</h3>
            <p className="text-xs text-muted-foreground">Escucha médico + paciente · transcribe · estructura</p>
          </div>
        </div>
        <Button
          variant={isOpen ? 'ghost' : 'outline'}
          onClick={() => setIsOpen(!isOpen)}
          className={isOpen ? 'text-muted-foreground' : 'text-foreground border-border'}
        >
          {isOpen ? 'Cerrar' : 'Abrir Modo IA'}
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 space-y-4">
              {/* Botón grabar */}
              <div className="flex items-center gap-4 flex-wrap">
                <Button
                  onClick={toggleRecording}
                  className={`shadow-sm transition-all duration-300 ${
                    isRecording
                      ? 'bg-red-500 hover:bg-red-600 text-white'
                      : 'bg-background border border-border hover:bg-muted text-foreground'
                  }`}
                >
                  {isRecording ? (
                    <><Square className="w-4 h-4 mr-2" /> Detener</>
                  ) : (
                    <><Mic className="w-4 h-4 mr-2 text-accent" /> Grabar consulta</>
                  )}
                </Button>
                {isRecording && (
                  <div className="flex items-center gap-2 text-red-500 text-sm font-medium animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    Escuchando médico y paciente…
                  </div>
                )}
              </div>

              {/* Transcript editable */}
              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="La transcripción de la consulta aparecerá aquí en tiempo real. Puedes editarla antes de aplicar IA."
                className="w-full h-36 bg-background border border-border rounded-lg p-4 text-foreground focus:ring-2 focus:ring-accent outline-none resize-none shadow-inner text-sm"
              />

              {error && (
                <p className="text-sm text-red-500 bg-red-500/10 rounded-lg px-4 py-2">{error}</p>
              )}

              <div className="flex justify-end">
                <Button
                  onClick={applyIA}
                  disabled={!transcript.trim() || isRecording || processing}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-md disabled:opacity-50"
                >
                  <Wand2 className="w-4 h-4 mr-2" />
                  {processing ? 'Procesando…' : 'Aplicar Inteligencia Artificial'}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AIAssistant;

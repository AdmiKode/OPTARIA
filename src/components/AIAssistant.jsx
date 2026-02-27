
import React, { useState } from 'react';
import { Mic, Square, Wand2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { apiFetch } from '@/lib/apiClient';

const AIAssistant = ({ onApplyAI }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [rec, setRec] = useState(null);

  const stopRecognition = () => {
    try {
      rec?.stop?.();
    } catch {}
    setRec(null);
    setIsRecording(false);
  };

  const startRecognition = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition || null;
    if (!SpeechRecognition) {
      throw new Error('Dictado no disponible en este navegador. Usa Chrome.');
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
        return interim ? `${next} […${interim.trim()}]` : next;
      });
    };

    recognition.onerror = () => {
      stopRecognition();
    };
    recognition.onend = () => {
      stopRecognition();
    };

    recognition.start();
    setRec(recognition);
    setIsRecording(true);
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecognition();
    } else {
      setTranscript('');
      startRecognition();
    }
  };

  const applyIA = async () => {
    const text = transcript.replace(/\s*\[…\].*$/, '').trim();
    if (!text) return;
    setProcessing(true);
    try {
      const r = await apiFetch('/api/llm', {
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
      });
      onApplyAI(r.text);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden transition-all duration-300">
      <div className="p-4 flex items-center justify-between border-b border-border bg-gradient-to-r from-card to-muted/20">
        <div className="flex items-center gap-3">
          <div className="bg-accent/20 p-2 rounded-lg">
            <Sparkles className="w-5 h-5 text-accent" />
          </div>
          <h3 className="font-bold text-foreground">Asistente IA</h3>
        </div>
        <Button 
          variant={isOpen ? "ghost" : "outline"}
          onClick={() => setIsOpen(!isOpen)}
          className={isOpen ? "text-muted-foreground" : "text-foreground border-border"}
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
              <div className="flex items-center gap-4">
                <Button 
                  onClick={toggleRecording}
                  className={`w-full sm:w-auto shadow-sm transition-all duration-300 ${isRecording ? 'bg-red-500 hover:bg-red-600 text-white' : 'bg-background border border-border hover:bg-muted text-foreground'}`}
                >
                  {isRecording ? (
                    <><Square className="w-4 h-4 mr-2" /> Detener Grabación</>
                  ) : (
                    <><Mic className="w-4 h-4 mr-2 text-accent" /> Iniciar Dictado</>
                  )}
                </Button>

                {isRecording && (
                  <div className="flex items-center gap-2 text-red-500 text-sm font-medium animate-pulse">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    Escuchando...
                  </div>
                )}
              </div>

              <textarea
                value={transcript}
                onChange={(e) => setTranscript(e.target.value)}
                placeholder="La transcripción médica aparecerá aquí. Puede editarla antes de aplicar."
                className="w-full h-32 bg-background border border-border rounded-lg p-4 text-foreground focus:ring-2 focus:ring-accent outline-none resize-none shadow-inner"
              />

              <div className="flex justify-end pt-2">
                <Button 
                  onClick={applyIA}
                  disabled={!transcript || isRecording || processing}
                  className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-md transition-transform hover:-translate-y-0.5 disabled:opacity-50 disabled:transform-none"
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

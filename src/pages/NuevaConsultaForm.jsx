
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import HistorialMedicoToggle from '@/components/HistorialMedicoToggle';
import GraduacionTable from '@/components/GraduacionTable';
import AIAssistant from '@/components/AIAssistant';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Mic } from 'lucide-react';

const NuevaConsultaForm = () => {
  const { toast } = useToast();
  const [datosGenerales, setDatosGenerales] = useState({
    fecha: new Date().toISOString().split('T')[0],
    nombre: '',
    fechaNacimiento: '',
    telefono: '',
    puesto: '',
    antecedentes: ''
  });
  const [edad, setEdad] = useState('');

  const [historial, setHistorial] = useState({
    'Presión alta': { active: false, notes: '' },
    'Presión baja': { active: false, notes: '' },
    'Colesterol': { active: false, notes: '' },
    'Diabetes': { active: false, notes: '' },
    'Embarazo': { active: false, notes: '' }
  });

  const [graduacion, setGraduacion] = useState({
    od: { sph: '', cyl: '', eje: '', add: '', 'd.i': '' },
    oi: { sph: '', cyl: '', eje: '', add: '', 'd.i': '' }
  });

  const [observaciones, setObservaciones] = useState('');

  useEffect(() => {
    if (datosGenerales.fechaNacimiento) {
      const birthDate = new Date(datosGenerales.fechaNacimiento);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setEdad(age > 0 ? age : '');
    } else {
      setEdad('');
    }
  }, [datosGenerales.fechaNacimiento]);

  const handleApplyAI = (transcript) => {
    if(transcript.toLowerCase().includes('hipertensión')) {
      setHistorial(prev => ({
        ...prev,
        'Presión alta': { active: true, notes: 'Detectado por IA: ' + transcript }
      }));
    }
    setObservaciones(prev => prev ? prev + '\n\n' + transcript : transcript);
    
    toast({
      title: "IA Aplicada",
      description: "Los datos han sido extraídos y asignados correctamente.",
    });
  };

  const handleSave = () => {
    toast({
      title: "Consulta Guardada",
      description: "El expediente ha sido actualizado exitosamente.",
    });
  };

  return (
    <>
      <Helmet>
        <title>Nueva Consulta - OPTARIA</title>
      </Helmet>

      <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-500 pb-12 py-6">
        <div>
          <h1 className="text-4xl font-bold text-foreground tracking-tight">Nueva Consulta Clínica</h1>
          <p className="text-muted-foreground mt-2">Complete la anamnesis y refracción del paciente.</p>
        </div>

        <AIAssistant onApplyAI={handleApplyAI} />

        <div className="space-y-8">
          {/* SECTION 1: DATOS GENERALES */}
          <section className="bg-card rounded-xl p-8 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <span className="bg-[#B8822E] text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm">1</span>
              Datos Generales
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Lugar y Fecha</Label>
                <Input type="date" value={datosGenerales.fecha} onChange={e => setDatosGenerales({...datosGenerales, fecha: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Nombre Completo</Label>
                <Input type="text" placeholder="Ej. María García López" value={datosGenerales.nombre} onChange={e => setDatosGenerales({...datosGenerales, nombre: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Fecha de Nacimiento</Label>
                <Input type="date" value={datosGenerales.fechaNacimiento} onChange={e => setDatosGenerales({...datosGenerales, fechaNacimiento: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Edad</Label>
                <Input type="text" value={edad} readOnly placeholder="Calculada automáticamente" className="bg-muted/50 cursor-not-allowed" />
              </div>
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input type="tel" placeholder="555-0000" value={datosGenerales.telefono} onChange={e => setDatosGenerales({...datosGenerales, telefono: e.target.value})} />
              </div>
              <div className="space-y-2">
                <Label>Puesto y Área de Trabajo</Label>
                <Input type="text" placeholder="Ej. Desarrollador, Sistemas" value={datosGenerales.puesto} onChange={e => setDatosGenerales({...datosGenerales, puesto: e.target.value})} />
              </div>
              <div className="col-span-1 md:col-span-2 space-y-2 mt-2">
                <Label>Antecedentes Clínicos / Motivo de Consulta</Label>
                <textarea 
                  value={datosGenerales.antecedentes}
                  onChange={e => setDatosGenerales({...datosGenerales, antecedentes: e.target.value})}
                  placeholder="Describa el motivo principal de la visita..."
                  className="w-full h-24 bg-input border border-border rounded-md p-3 text-foreground focus:ring-2 focus:ring-[#B8822E] outline-none resize-y"
                />
              </div>
            </div>
          </section>

          {/* SECTION 2: HISTORIAL MÉDICO */}
          <section className="bg-card rounded-xl p-8 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <span className="bg-[#B8822E] text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm">2</span>
              Historial Médico
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.keys(historial).map(cond => (
                <HistorialMedicoToggle
                  key={cond}
                  condition={cond}
                  isActive={historial[cond].active}
                  notes={historial[cond].notes}
                  onToggle={(val) => setHistorial(prev => ({ ...prev, [cond]: { ...prev[cond], active: val } }))}
                  onNotesChange={(val) => setHistorial(prev => ({ ...prev, [cond]: { ...prev[cond], notes: val } }))}
                />
              ))}
            </div>
          </section>

          {/* SECTION 3: GRADUACIÓN */}
          <section className="bg-card rounded-xl p-8 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <span className="bg-[#B8822E] text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm">3</span>
              Graduación / Refracción
            </h2>
            <GraduacionTable 
              initialData={graduacion}
              onChange={(eye, field, value) => {
                setGraduacion(prev => ({
                  ...prev,
                  [eye]: { ...prev[eye], [field]: value }
                }));
              }}
            />
          </section>

          {/* SECTION 4: OBSERVACIONES */}
          <section className="bg-card rounded-xl p-8 shadow-md border border-border">
            <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
              <span className="bg-[#B8822E] text-white w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm">4</span>
              Observaciones
            </h2>
            <div className="relative">
              <textarea 
                value={observaciones}
                onChange={e => setObservaciones(e.target.value)}
                placeholder="Anotar si es de algún familiar la anamnesis, recomendaciones de lentes, tratamientos adicionales..."
                className="w-full h-32 bg-input border border-border rounded-md p-4 text-foreground focus:ring-2 focus:ring-[#B8822E] outline-none resize-y pr-12"
              />
              <Button variant="ghost" size="icon" className="absolute top-2 right-2 text-muted-foreground hover:text-[#B8822E]">
                <Mic className="w-5 h-5" />
              </Button>
            </div>
          </section>
        </div>

        <div className="flex justify-end pt-4">
          <Button 
            size="lg" 
            onClick={handleSave}
            className="bg-[#B8822E] hover:bg-[#B8822E]/90 text-white px-12 py-6 rounded-xl text-lg font-bold shadow-lg transition-transform hover:scale-105"
          >
            Guardar Expediente
          </Button>
        </div>
      </div>
    </>
  );
};

export default NuevaConsultaForm;

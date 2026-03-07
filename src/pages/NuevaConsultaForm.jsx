
import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate, useSearchParams } from 'react-router-dom';
import HistorialMedicoToggle from '@/components/HistorialMedicoToggle';
import GraduacionTable from '@/components/GraduacionTable';
import AIAssistant from '@/components/AIAssistant';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Mic, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabaseClient';

function getClinicId() {
  try { return localStorage.getItem('optaria_clinic_id') || ''; } catch { return ''; }
}

function calcEdad(fechaNacimiento) {
  if (!fechaNacimiento) return '';
  const birth = new Date(fechaNacimiento);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age > 0 ? String(age) : '';
}

const HISTORIAL_KEYS = ['Presión alta', 'Presión baja', 'Colesterol', 'Diabetes', 'Embarazo'];
const HX_MAP = {
  'Presión alta': 'hx_presion_alta',
  'Presión baja': 'hx_presion_baja',
  'Colesterol':   'hx_colesterol',
  'Diabetes':     'hx_diabetes',
  'Embarazo':     'hx_embarazo',
};

const emptyGrad = () => ({
  od: { sph: '', cyl: '', eje: '', add: '', 'd.i': '' },
  oi: { sph: '', cyl: '', eje: '', add: '', 'd.i': '' },
});

const NuevaConsultaForm = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [saving, setSaving] = useState(false);

  // Datos generales
  const [datosGenerales, setDatosGenerales] = useState({
    fecha: new Date().toISOString().split('T')[0],
    nombre: '',
    fechaNacimiento: '',
    telefono: '',
    puesto: '',
    antecedentes: '',
  });
  const edad = calcEdad(datosGenerales.fechaNacimiento);

  // Pre-llenar nombre si viene de búsqueda de paciente
  useEffect(() => {
    const nombre = searchParams.get('nombre');
    const tel = searchParams.get('telefono');
    if (nombre) setDatosGenerales((p) => ({ ...p, nombre }));
    if (tel) setDatosGenerales((p) => ({ ...p, telefono: tel }));
  }, [searchParams]);

  // Historial médico
  const [historial, setHistorial] = useState(
    Object.fromEntries(HISTORIAL_KEYS.map((k) => [k, { active: false, notes: '' }]))
  );

  // Graduación
  const [graduacion, setGraduacion] = useState(emptyGrad());

  // Observaciones
  const [observaciones, setObservaciones] = useState('');

  // ─── IA: recibe JSON estructurado y llena los campos ──────────────────────
  const handleApplyAI = (data) => {
    if (!data || typeof data !== 'object') return;

    // Datos generales
    const p = data.paciente || {};
    setDatosGenerales((prev) => ({
      ...prev,
      nombre:          p.nombre         || prev.nombre,
      telefono:        p.telefono        || prev.telefono,
      fechaNacimiento: p.fecha_nacimiento || prev.fechaNacimiento,
      antecedentes:    data.antecedentes  || prev.antecedentes,
    }));

    // Historial médico
    const hx = data.historial || {};
    setHistorial((prev) => ({
      ...prev,
      'Presión alta': { active: hx.presion_alta ?? prev['Presión alta'].active, notes: hx.notas || prev['Presión alta'].notes },
      'Presión baja': { active: hx.presion_baja ?? prev['Presión baja'].active, notes: prev['Presión baja'].notes },
      'Colesterol':   { active: hx.colesterol   ?? prev['Colesterol'].active,   notes: prev['Colesterol'].notes },
      'Diabetes':     { active: hx.diabetes      ?? prev['Diabetes'].active,     notes: prev['Diabetes'].notes },
      'Embarazo':     { active: hx.embarazo      ?? prev['Embarazo'].active,     notes: prev['Embarazo'].notes },
    }));

    // Graduación
    const g = data.graduacion || {};
    if (g.od || g.oi) {
      setGraduacion({
        od: {
          sph:   g.od?.sph  != null ? String(g.od.sph)  : '',
          cyl:   g.od?.cyl  != null ? String(g.od.cyl)  : '',
          eje:   g.od?.eje  != null ? String(g.od.eje)  : '',
          add:   g.od?.add  != null ? String(g.od.add)  : '',
          'd.i': g.od?.di   != null ? String(g.od.di)   : '',
        },
        oi: {
          sph:   g.oi?.sph  != null ? String(g.oi.sph)  : '',
          cyl:   g.oi?.cyl  != null ? String(g.oi.cyl)  : '',
          eje:   g.oi?.eje  != null ? String(g.oi.eje)  : '',
          add:   g.oi?.add  != null ? String(g.oi.add)  : '',
          'd.i': g.oi?.di   != null ? String(g.oi.di)   : '',
        },
      });
    }

    // Observaciones / diagnóstico
    const obs = [data.diagnostico, data.observaciones, data.recomendaciones]
      .filter(Boolean)
      .join('\n\n');
    if (obs) setObservaciones((prev) => (prev ? `${prev}\n\n---\nIA:\n${obs}` : obs));

    toast({ title: 'IA aplicada', description: 'Los campos fueron llenados con los datos detectados.' });
  };

  // ─── GUARDAR EN SUPABASE ───────────────────────────────────────────────────
  const handleSave = async () => {
    const clinicId = getClinicId();
    if (!clinicId) {
      toast({ title: 'Error', description: 'No hay clínica activa.' });
      return;
    }
    if (!datosGenerales.nombre.trim()) {
      toast({ title: 'Falta nombre', description: 'El nombre del paciente es obligatorio.' });
      return;
    }

    setSaving(true);
    try {
      // 1. Buscar paciente existente por nombre + teléfono, o crear uno nuevo
      let patientId = null;

      if (datosGenerales.telefono.trim()) {
        const { data: existing } = await supabase
          .from('patients')
          .select('id')
          .eq('clinic_id', clinicId)
          .eq('phone', datosGenerales.telefono.trim())
          .maybeSingle();
        if (existing?.id) patientId = existing.id;
      }

      if (!patientId) {
        const { data: newP, error: newPErr } = await supabase
          .from('patients')
          .insert({
            clinic_id:  clinicId,
            full_name:  datosGenerales.nombre.trim(),
            phone:      datosGenerales.telefono.trim() || null,
            birth_date: datosGenerales.fechaNacimiento || null,
            status:     'active',
          })
          .select('id')
          .single();
        if (newPErr) throw newPErr;
        patientId = newP.id;
      }

      // 2. Insertar consulta
      const hxNotas = HISTORIAL_KEYS
        .filter((k) => historial[k].active && historial[k].notes)
        .map((k) => `${k}: ${historial[k].notes}`)
        .join(' | ');

      const { data: consulta, error: consultaErr } = await supabase
        .from('consultas')
        .insert({
          clinic_id:      clinicId,
          patient_id:     patientId,
          fecha:          datosGenerales.fecha,
          motivo:         datosGenerales.antecedentes.trim() || null,
          antecedentes:   datosGenerales.antecedentes.trim() || null,
          observaciones:  observaciones.trim() || null,
          hx_presion_alta: historial['Presión alta'].active,
          hx_presion_baja: historial['Presión baja'].active,
          hx_colesterol:   historial['Colesterol'].active,
          hx_diabetes:     historial['Diabetes'].active,
          hx_embarazo:     historial['Embarazo'].active,
          hx_notas:        hxNotas || null,
        })
        .select('id')
        .single();
      if (consultaErr) throw consultaErr;

      // 3. Insertar graduación (si hay algún valor)
      const grad = graduacion;
      const hasGrad = Object.values({ ...grad.od, ...grad.oi }).some((v) => v !== '');
      if (hasGrad) {
        const toNum = (v) => (v !== '' && v != null ? Number(v) : null);
        const { error: gradErr } = await supabase
          .from('graduaciones')
          .insert({
            consulta_id: consulta.id,
            clinic_id:   clinicId,
            patient_id:  patientId,
            od_sph: toNum(grad.od.sph),
            od_cyl: toNum(grad.od.cyl),
            od_eje: toNum(grad.od.eje),
            od_add: toNum(grad.od.add),
            od_di:  toNum(grad.od['d.i']),
            oi_sph: toNum(grad.oi.sph),
            oi_cyl: toNum(grad.oi.cyl),
            oi_eje: toNum(grad.oi.eje),
            oi_add: toNum(grad.oi.add),
            oi_di:  toNum(grad.oi['d.i']),
          });
        if (gradErr) throw gradErr;
      }

      toast({ title: 'Consulta guardada', description: 'Historia clínica registrada correctamente.' });
      navigate(`/app/expediente/${patientId}`);
    } catch (e) {
      toast({ title: 'Error al guardar', description: e.message || 'Revisa la consola.' });
      console.error(e);
    } finally {
      setSaving(false);
    }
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
            disabled={saving}
            className="bg-[#B8822E] hover:bg-[#B8822E]/90 text-white px-12 py-6 rounded-xl text-lg font-bold shadow-lg transition-transform hover:scale-105 disabled:opacity-70 disabled:scale-100"
          >
            {saving ? (
              <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Guardando…</>
            ) : (
              'Guardar Historia Clínica'
            )}
          </Button>
        </div>
      </div>
    </>
  );
};

export default NuevaConsultaForm;

import React, { useState, useRef } from 'react';
import { Helmet } from 'react-helmet';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, ClipboardList, CalendarDays, Eye, Bell } from 'lucide-react';
import iconoOptaria from '@/assets/iconoOptaria.png';
import ThemeToggle from '@/components/ThemeToggle';

/* ─── Contenido de las 5 tarjetas ─────────────────────────── */
const SLIDES = [
  {
    Icon: Mic,
    title: 'Consulta por Voz',
    subtitle: 'Sin teclear, solo habla',
    body: 'Dicta el diagnóstico, la graduación y el costo. OPTARIA estructura todo en campos clínicos automáticamente. Consulta completa en minutos.',
    accent: 'from-[#0e1434] via-[#1e234f] to-[#2a3459]',
    dot: '#42566e',
  },
  {
    Icon: ClipboardList,
    title: 'Expediente Clínico',
    subtitle: 'Historial inteligente',
    body: 'Comparativo de graduaciones, evolución visual, alertas de progresión y notas clínicas. Un expediente moderno, no solo un formulario.',
    accent: 'from-[#1e234f] via-[#2a3459] to-[#364564]',
    dot: '#cdaa80',
  },
  {
    Icon: CalendarDays,
    title: 'Agenda y Órdenes',
    subtitle: 'Operación sin fricciones',
    body: 'Citas con vista diaria y semanal, órdenes digitales con estado en tiempo real y PDF exportable. Control total del flujo de pacientes.',
    accent: 'from-[#2a3459] via-[#364564] to-[#42566e]',
    dot: '#c8d9e6',
  },
  {
    Icon: Eye,
    title: 'Recomendador IA',
    subtitle: 'Venta asistida por inteligencia artificial',
    body: 'Detecta la forma del rostro con la cámara y sugiere estilos de armazón. Catálogo visual, favoritos y apartado online desde el portal del paciente.',
    accent: 'from-[#364564] via-[#42566e] to-[#0e1434]',
    dot: '#cdaa80',
  },
  {
    Icon: Bell,
    title: 'Recordatorios y Reportes',
    subtitle: 'Tu óptica trabaja sola',
    body: 'Alertas automáticas de entrega, revisión anual y progresión. Reportes de ingresos, ticket promedio y pacientes activos. Visibilidad total del negocio.',
    accent: 'from-[#0e1434] via-[#2a3459] to-[#1e234f]',
    dot: '#f5f0e9',
  },
];

/* ─── Variantes de animación ───────────────────────────────── */
const slideVariants = {
  enter: (dir) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
};

/* ─── Componente ───────────────────────────────────────────── */
const Onboarding = () => {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [dir, setDir] = useState(1);
  const dragStart = useRef(null);
  const isLast = current === SLIDES.length - 1;

  const goTo = (idx, direction) => {
    setDir(direction);
    setCurrent(idx);
  };

  const next = () => {
    if (current < SLIDES.length - 1) goTo(current + 1, 1);
  };
  const prev = () => {
    if (current > 0) goTo(current - 1, -1);
  };

  /* Swipe táctil */
  const onDragStart = (e) => {
    dragStart.current = e.touches ? e.touches[0].clientX : e.clientX;
  };
  const onDragEnd = (e) => {
    if (dragStart.current === null) return;
    const endX = e.changedTouches ? e.changedTouches[0].clientX : e.clientX;
    const diff = dragStart.current - endX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
    dragStart.current = null;
  };

  const slide = SLIDES[current];

  return (
    <>
      <Helmet>
        <title>Bienvenido a OPTARIA</title>
      </Helmet>

      {/* Fondo degradado animado */}
      <div
        className={`fixed inset-0 bg-gradient-to-br ${slide.accent} transition-all duration-700`}
        style={{ zIndex: 0 }}
      />

      {/* Overlay de textura sutil */}
      <div
        className="fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, #c8d9e6 0%, transparent 50%), radial-gradient(circle at 80% 80%, #cdaa80 0%, transparent 50%)',
          zIndex: 1,
        }}
      />

      <div className="relative z-10 min-h-screen flex flex-col items-center justify-between px-5 py-8 max-w-md mx-auto">

        {/* Header: icono 3D + theme toggle */}
        <div className="w-full flex items-center justify-between">
          {/* Icono grande con efecto 3D */}
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotateY: [0, 8, 0, -8, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformStyle: 'preserve-3d', perspective: 800 }}
            >
              <div
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 16,
                  background: 'rgba(255,255,255,0.10)',
                  border: '1px solid rgba(200,217,230,0.30)',
                  backdropFilter: 'blur(16px)',
                  WebkitBackdropFilter: 'blur(16px)',
                  boxShadow: '0 8px 32px rgba(0,0,0,0.45), 0 2px 8px rgba(205,170,128,0.25), inset 0 1px 0 rgba(255,255,255,0.15)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <img src={iconoOptaria} alt="OPTARIA" style={{ width: 52, height: 52, objectFit: 'contain' }} />
              </div>
            </motion.div>
            <div>
              <p className="text-white font-semibold text-lg tracking-wider leading-none">OPTARIA</p>
              <p className="text-white/50 text-xs tracking-widest">Sistema visual inteligente</p>
            </div>
          </div>
          <ThemeToggle />
        </div>

        {/* Tarjeta deslizable */}
        <div
          className="w-full flex-1 flex items-center justify-center my-6"
          onMouseDown={onDragStart}
          onMouseUp={onDragEnd}
          onTouchStart={onDragStart}
          onTouchEnd={onDragEnd}
        >
          <div className="w-full relative" style={{ minHeight: 340 }}>
            <AnimatePresence custom={dir} mode="wait">
              <motion.div
                key={current}
                custom={dir}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                className="absolute inset-0"
              >
                {/* Tarjeta glassmorphism */}
                <div
                  className="w-full h-full rounded-3xl p-7 flex flex-col justify-between"
                  style={{
                    background: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(200,217,230,0.22)',
                    backdropFilter: 'blur(28px)',
                    WebkitBackdropFilter: 'blur(28px)',
                    boxShadow: '0 24px 60px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.12)',
                    minHeight: 340,
                  }}
                >
                  {/* Icono */}
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 self-start"
                    style={{
                      background: `rgba(205,170,128,0.18)`,
                      border: '1px solid rgba(205,170,128,0.3)',
                    }}
                  >
                    <slide.Icon size={28} color="#cdaa80" strokeWidth={1.5} />
                  </div>

                  {/* Texto */}
                  <div className="flex-1">
                    <p className="text-[#cdaa80] text-xs font-semibold tracking-widest uppercase mb-1">
                      {slide.subtitle}
                    </p>
                    <h2 className="text-white text-2xl font-bold leading-tight mb-3">
                      {slide.title}
                    </h2>
                    <p className="text-white/65 text-sm leading-relaxed">
                      {slide.body}
                    </p>
                  </div>

                  {/* Numeración */}
                  <p className="text-white/25 text-xs mt-4 self-end">
                    {current + 1} / {SLIDES.length}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Indicadores de posición */}
        <div className="flex gap-2 mb-6">
          {SLIDES.map((s, i) => (
            <button
              key={i}
              onClick={() => goTo(i, i > current ? 1 : -1)}
              className="transition-all duration-300"
              style={{
                width: i === current ? 24 : 8,
                height: 8,
                borderRadius: 9999,
                background:
                  i === current
                    ? '#cdaa80'
                    : 'rgba(200,217,230,0.35)',
              }}
            />
          ))}
        </div>

        {/* Botones de acción */}
        <div className="w-full space-y-3">
          {isLast ? (
            <>
              {/* CTA principal en última tarjeta */}
              <button
                onClick={() => navigate('/login?mode=signup')}
                className="w-full h-14 rounded-2xl font-semibold text-base tracking-wide transition-all duration-200 active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, #cdaa80 0%, #c8966a 100%)',
                  color: '#0e1434',
                  boxShadow: '0 8px 32px rgba(205,170,128,0.4)',
                }}
              >
                Crear cuenta
              </button>
              <button
                onClick={() => navigate('/login')}
                className="w-full h-13 rounded-2xl font-medium text-sm tracking-wide transition-all duration-200 active:scale-95 py-3"
                style={{
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(200,217,230,0.25)',
                  color: 'rgba(255,255,255,0.75)',
                  backdropFilter: 'blur(12px)',
                  WebkitBackdropFilter: 'blur(12px)',
                }}
              >
                Ya tengo cuenta
              </button>
            </>
          ) : (
            <>
              <button
                onClick={next}
                className="w-full h-14 rounded-2xl font-semibold text-base tracking-wide transition-all duration-200 active:scale-95"
                style={{
                  background: 'linear-gradient(135deg, #cdaa80 0%, #c8966a 100%)',
                  color: '#0e1434',
                  boxShadow: '0 8px 32px rgba(205,170,128,0.35)',
                }}
              >
                Siguiente →
              </button>
              <button
                onClick={() => navigate('/login')}
                className="w-full py-3 text-sm font-medium transition-colors"
                style={{ color: 'rgba(255,255,255,0.45)' }}
              >
                Ya tengo cuenta
              </button>
            </>
          )}
        </div>
      </div>
    </>
  );
};

export default Onboarding;

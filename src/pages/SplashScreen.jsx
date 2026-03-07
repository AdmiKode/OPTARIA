import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import introVideo from '@/assets/Intro Optaria.mp4';

/**
 * SplashScreen
 * Reproduce el video intro (~4s) en pantalla completa y
 * navega automáticamente a /onboarding al terminar (o si hay error).
 * Solo se muestra si el usuario NO ha visto el onboarding antes.
 */
const SplashScreen = () => {
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const didNavigate = useRef(false);

  const goNext = () => {
    if (didNavigate.current) return;
    didNavigate.current = true;
    navigate('/onboarding', { replace: true });
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) {
      // Si no hay video, saltar tras 4s
      const t = setTimeout(goNext, 4000);
      return () => clearTimeout(t);
    }

    // Fallback: si el video tarda más de 5s en cargar, omitir
    const fallback = setTimeout(goNext, 5000);

    const onEnded = () => {
      clearTimeout(fallback);
      goNext();
    };
    const onError = () => {
      clearTimeout(fallback);
      goNext();
    };

    video.addEventListener('ended', onEnded);
    video.addEventListener('error', onError);

    return () => {
      clearTimeout(fallback);
      video.removeEventListener('ended', onEnded);
      video.removeEventListener('error', onError);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black overflow-hidden"
      onClick={goNext}
    >
      <video
        ref={videoRef}
        src={introVideo}
        autoPlay
        muted
        playsInline
        className="w-full h-full object-cover"
      />
      {/* Toque en cualquier lado para saltar */}
      <span className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/40 text-xs tracking-widest select-none pointer-events-none">
        Toca para continuar
      </span>
    </div>
  );
};

export default SplashScreen;

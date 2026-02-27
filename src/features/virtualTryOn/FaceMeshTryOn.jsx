import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FaceMesh, FACEMESH_TESSELATION } from '@mediapipe/face_mesh';
import { Camera } from '@mediapipe/camera_utils';
import { drawConnectors } from '@mediapipe/drawing_utils';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabaseClient';
import { apiFetch } from '@/lib/apiClient';

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

const defaultFrameRatio = 2.2;

const FaceMeshTryOn = ({ patientId = null }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const cameraRef = useRef(null);

  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('Listo');
  const [frameSrc, setFrameSrc] = useState('');
  const [frameRatio, setFrameRatio] = useState(defaultFrameRatio);
  const [lastCaptureUrl, setLastCaptureUrl] = useState('');
  const [frames, setFrames] = useState([]);

  const bucket = useMemo(
    () => import.meta.env.VITE_SUPABASE_STORAGE_BUCKET || 'optaria',
    []
  );

  useEffect(() => {
    let mounted = true;
    apiFetch('/api/frames')
      .then((r) => mounted && setFrames(r.frames || []))
      .catch(() => {});
    return () => {
      mounted = false;
      if (cameraRef.current) {
        cameraRef.current.stop();
      }
    };
  }, []);

  async function start() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    setStatus('Iniciando cámara…');

    const faceMesh = new FaceMesh({
      locateFile: (file) =>
        `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`,
    });

    faceMesh.setOptions({
      maxNumFaces: 1,
      refineLandmarks: true,
      minDetectionConfidence: 0.6,
      minTrackingConfidence: 0.6,
    });

    let frameImg = null;
    if (frameSrc) {
      try {
        frameImg = await loadImage(frameSrc);
      } catch {
        frameImg = null;
      }
    }

    faceMesh.onResults((results) => {
      const ctx = canvas.getContext('2d');
      const width = video.videoWidth || 1280;
      const height = video.videoHeight || 720;

      canvas.width = width;
      canvas.height = height;

      ctx.save();
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(results.image, 0, 0, width, height);

      const landmarks = results.multiFaceLandmarks?.[0];
      if (landmarks) {
        drawConnectors(ctx, landmarks, FACEMESH_TESSELATION, {
          color: 'rgba(200,217,230,0.12)',
          lineWidth: 1,
        });

        const leftOuter = landmarks[33];
        const rightOuter = landmarks[263];
        const noseBridge = landmarks[168] || landmarks[1];

        if (leftOuter && rightOuter && noseBridge && frameImg) {
          const lx = leftOuter.x * width;
          const ly = leftOuter.y * height;
          const rx = rightOuter.x * width;
          const ry = rightOuter.y * height;

          const cx = (lx + rx) / 2;
          const cy = (ly + ry) / 2;

          const dx = rx - lx;
          const dy = ry - ly;
          const eyeDist = Math.hypot(dx, dy);
          const angle = Math.atan2(dy, dx);

          const frameW = eyeDist * clamp(frameRatio, 1.6, 3.2);
          const frameH = (frameW / frameImg.width) * frameImg.height;

          const nbx = noseBridge.x * width;
          const nby = noseBridge.y * height;
          const yOffset = clamp((nby - cy) * 0.25, -20, 30);

          ctx.translate(cx, cy + yOffset);
          ctx.rotate(angle);
          ctx.globalAlpha = 0.98;
          ctx.drawImage(frameImg, -frameW / 2, -frameH / 2, frameW, frameH);
          ctx.globalAlpha = 1;
          ctx.rotate(-angle);
          ctx.translate(-cx, -(cy + yOffset));
        }
      }

      ctx.restore();
    });

    const camera = new Camera(video, {
      onFrame: async () => {
        await faceMesh.send({ image: video });
      },
      width: 1280,
      height: 720,
    });

    cameraRef.current = camera;
    await camera.start();

    setRunning(true);
    setStatus('Cámara activa');
  }

  async function stop() {
    if (cameraRef.current) {
      await cameraRef.current.stop();
      cameraRef.current = null;
    }
    setRunning(false);
    setStatus('Detenido');
  }

  async function capture() {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    setLastCaptureUrl(dataUrl);

    if (!supabase) return;

    const blob = await (await fetch(dataUrl)).blob();
    const fileName = `tryon/${patientId || 'anon'}/${Date.now()}.png`;

    const { error } = await supabase.storage
      .from(bucket)
      .upload(fileName, blob, { contentType: 'image/png', upsert: true });

    if (error) {
      setStatus('Error al guardar en Storage');
      return;
    }

    const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);
    setStatus('Captura guardada');
    setLastCaptureUrl(data.publicUrl || dataUrl);
  }

  function onPickFrameFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setFrameSrc(objectUrl);
    setStatus('Montura cargada');
  }

  const onPickFrameFromCatalog = (id) => {
    const f = frames.find((x) => x.id === id);
    if (!f) return;
    setFrameSrc(f.image_url || '');
    setFrameRatio(Number(f.width_ratio || defaultFrameRatio));
    setStatus(`Montura: ${f.name}`);
  };

  return (
    <div className="optaria-glass-soft rounded-2xl p-6 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-foreground">Prueba virtual (Face Mesh)</h2>
          <p className="text-sm text-foreground/60 mt-1">{status}</p>
        </div>

        <div className="flex items-center gap-2">
          {!running ? (
            <Button onClick={start} className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl">
              Activar cámara
            </Button>
          ) : (
            <Button variant="outline" onClick={stop} className="rounded-xl bg-white/5 hover:bg-white/10 text-foreground ring-1 ring-border/40 border-0">
              Detener
            </Button>
          )}
          <Button
            onClick={capture}
            disabled={!running}
            className="rounded-xl bg-white/5 hover:bg-white/10 text-foreground ring-1 ring-border/40 border-0"
          >
            Capturar
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="relative rounded-2xl overflow-hidden ring-1 ring-border/40 bg-black/20">
            <video ref={videoRef} className="hidden" playsInline />
            <canvas ref={canvasRef} className="w-full h-auto block" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="optaria-glass rounded-2xl p-4">
            <p className="text-sm font-semibold text-foreground">Montura</p>
            <div className="mt-3 flex items-center gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={onPickFrameFile}
                className="block w-full text-sm text-foreground/70 file:mr-3 file:rounded-xl file:border-0 file:bg-primary file:text-primary-foreground file:px-4 file:py-2 file:cursor-pointer"
              />
            </div>
            <div className="mt-4">
              <label className="text-xs text-foreground/60">Catálogo (frames)</label>
              <select
                className="w-full mt-2 h-11 rounded-2xl bg-white/5 ring-1 ring-border/40 border-0 px-3 text-foreground"
                defaultValue=""
                onChange={(e) => onPickFrameFromCatalog(e.target.value)}
              >
                <option value="">Selecciona del catálogo…</option>
                {frames.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4">
              <label className="text-xs text-foreground/60">Escala (width_ratio)</label>
              <input
                type="range"
                min="1.6"
                max="3.2"
                step="0.05"
                value={frameRatio}
                onChange={(e) => setFrameRatio(Number(e.target.value))}
                className="w-full mt-2"
              />
              <div className="text-xs text-foreground/70 mt-1">{frameRatio.toFixed(2)}</div>
            </div>
          </div>

          <div className="optaria-glass rounded-2xl p-4">
            <p className="text-sm font-semibold text-foreground">Última captura</p>
            <div className="mt-3 rounded-xl overflow-hidden ring-1 ring-border/40 bg-black/20 aspect-video flex items-center justify-center">
              {lastCaptureUrl ? (
                <img src={lastCaptureUrl} alt="Captura" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs text-foreground/50">Sin captura</span>
              )}
            </div>
            {!supabase && (
              <p className="text-xs text-foreground/50 mt-3">
                Supabase no configurado en frontend; la captura queda local.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaceMeshTryOn;

import { useEffect, useRef } from 'react';

interface VoiceReactiveCanvasProps {
  micActive: boolean;
  sensitivity: number;
  onMicError?: (msg: string) => void;
}

export function VoiceReactiveCanvas({
  micActive,
  sensitivity,
  onMicError,
}: VoiceReactiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioLevelRef = useRef(0);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const sensitivityRef = useRef(sensitivity);
  sensitivityRef.current = sensitivity;

  useEffect(() => {
    if (!micActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      analyserRef.current = null;
      return;
    }

    let cancelled = false;
    const startMic = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          onMicError?.('Microphone is not supported in this browser.');
          return;
        }
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        const ctx = new AudioContext();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.78;
        source.connect(analyser);
        analyserRef.current = analyser;
      } catch {
        onMicError?.('Microphone access declined — using gentle ambient pulse.');
      }
    };
    startMic();

    return () => {
      cancelled = true;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      analyserRef.current = null;
    };
  }, [micActive, onMicError]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = Array.from({ length: 44 }, (_, i) => ({
      x: Math.abs(Math.sin(i * 45.23) * 1000) % 1,
      y: Math.abs(Math.cos(i * 21.77) * 1000) % 1,
      r: 0.9 + (i % 3) * 0.7,
      speed: 0.00018 + (i % 5) * 0.00006,
      phase: i * 0.5,
    }));

    const freqData = new Uint8Array(128);
    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 0.014;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      let rawLevel = 0.08 + 0.06 * Math.sin(time * 0.9);
      const analyser = analyserRef.current;
      if (analyser) {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < 42; i++) sum += freqData[i];
        rawLevel = Math.min(1, (sum / (42 * 255)) * sensitivityRef.current * 2.4);
      }

      audioLevelRef.current += (rawLevel - audioLevelRef.current) * 0.16;
      const lvl = audioLevelRef.current;

      // Subtle concentric voice-reactive astrolabe rings in center-background
      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.28;
      for (let i = 0; i < 3; i++) {
        const ringR = baseR + i * 76 + lvl * (42 + i * 24);
        ctx.beginPath();
        ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle =
          i === 0
            ? `rgba(229, 181, 92, ${0.04 + lvl * 0.18})`
            : `rgba(34, 211, 238, ${0.03 + lvl * 0.12})`;
        ctx.lineWidth = 1 + lvl * 1.4;
        ctx.stroke();
      }

      // Bottom flowing harmonic wave ribbons
      for (let layer = 0; layer < 2; layer++) {
        ctx.beginPath();
        const amp = 14 + lvl * (layer === 0 ? 58 : 38);
        const baseY = h * 0.92 - layer * 16;
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 24) {
          const y =
            baseY +
            Math.sin(x * (0.0045 + layer * 0.002) + time * (1.2 + layer * 0.45)) * amp +
            Math.cos(x * 0.011 - time * 0.7) * (amp * 0.35);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle =
          layer === 0
            ? `rgba(34, 211, 238, ${0.025 + lvl * 0.05})`
            : `rgba(229, 181, 92, ${0.02 + lvl * 0.04})`;
        ctx.fill();
      }

      // Ambient drifting particles pulsing gently with voice cadence
      for (const p of particles) {
        p.y -= p.speed * (1 + lvl * 4);
        if (p.y < -0.02) p.y = 1.02;
        const alpha = 0.15 + 0.35 * (0.5 + 0.5 * Math.sin(time * 2 + p.phase)) + lvl * 0.25;
        ctx.fillStyle = `rgba(226, 232, 240, ${Math.min(0.75, alpha)})`;
        ctx.beginPath();
        ctx.arc(p.x * w, p.y * h, p.r + lvl * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}

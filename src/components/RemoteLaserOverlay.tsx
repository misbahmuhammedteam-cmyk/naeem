import { useEffect, useRef } from 'react';
import type { RemoteLaserPoint } from '../types/presentation';

interface TrailPt {
  x: number;
  y: number;
  ts: number;
}

/**
 * Renders ONLY the laser pointer controlled from the Phone Remote,
 * mapped cleanly to the parent 4:3/3:4 slide frame so phone & TV coordinates match exactly.
 */
export function RemoteLaserOverlay({ remoteLaser }: { remoteLaser: RemoteLaserPoint | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<TrailPt[]>([]);
  const latestRef = useRef<RemoteLaserPoint | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    latestRef.current = remoteLaser;
    if (remoteLaser && remoteLaser.active && canvas) {
      const rect = canvas.getBoundingClientRect();
      trailRef.current.push({
        x: remoteLaser.x * rect.width,
        y: remoteLaser.y * rect.height,
        ts: performance.now(),
      });
    }
  }, [remoteLaser]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(resize);
    });
    ro.observe(canvas);

    let rafId = 0;
    const MAX_AGE = 500;

    const draw = () => {
      const now = performance.now();
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);

      const trail = trailRef.current;
      while (trail.length > 0 && now - trail[0].ts > MAX_AGE) {
        trail.shift();
      }

      if (trail.length >= 2) {
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const alpha = Math.max(0, 1 - (now - p1.ts) / MAX_AGE);
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(248, 113, 113, ${alpha * 0.92})`;
          ctx.lineWidth = 2.2 + alpha * 5;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      const active = latestRef.current;
      if (active && active.active && now - active.ts < 1800) {
        const x = active.x * rect.width;
        const y = active.y * rect.height;

        ctx.save();
        ctx.shadowColor = '#EF4444';
        ctx.shadowBlur = 28;
        ctx.beginPath();
        ctx.arc(x, y, 13, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, 6, 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = '#EF4444';
        ctx.stroke();
        ctx.restore();
      }

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
      aria-hidden="true"
    />
  );
}

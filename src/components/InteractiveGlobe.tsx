import { useEffect, useRef } from 'react';
import { CITIES } from '../data/talkData';
import type { CityId } from '../types/presentation';
import {
  MAKKAH,
  NORTH_POLE,
  interpolateGreatCircle,
  projectOrtho,
  solveQiblaTriangle,
} from '../utils/sphericalMath';

// Simplified recognizable continental outlines [lat, lon]
const CONTINENTS: Array<Array<[number, number]>> = [
  // Africa
  [
    [35, -6], [37, 10], [32, 32], [12, 44], [10, 51], [-2, 41],
    [-15, 40], [-34, 25], [-34, 18], [-18, 12], [-5, 11], [5, 8],
    [4, -8], [15, -17], [28, -13], [35, -6],
  ],
  // Eurasia (simplified including Arabia + India)
  [
    [36, -9], [43, -9], [48, -4], [52, 5], [58, 10], [66, 14], [70, 28],
    [68, 60], [72, 105], [66, 170], [54, 140], [40, 141], [35, 129],
    [22, 114], [10, 105], [2, 103], [14, 98], [22, 91], [8, 77],
    [22, 69], [25, 62], [26, 56], [22, 59], [13, 45], [28, 34],
    [36, 36], [41, 29], [38, 22], [44, 12], [41, 2], [36, -9],
  ],
  // UK
  [[50, -5], [58, -5], [58, 1], [51, 2], [50, -5]],
  // Japan
  [[31, 130], [36, 136], [41, 141], [44, 145], [40, 140], [33, 131], [31, 130]],
  // North America
  [
    [70, -162], [70, -125], [62, -90], [60, -64], [47, -53], [41, -72],
    [25, -80], [29, -95], [20, -96], [10, -84], [15, -93], [22, -106],
    [34, -120], [50, -128], [60, -148], [70, -162],
  ],
  // Greenland
  [[60, -45], [72, -55], [82, -32], [76, -18], [65, -36], [60, -45]],
  // South America
  [
    [11, -75], [8, -59], [-5, -35], [-23, -43], [-38, -58], [-55, -67],
    [-44, -74], [-18, -71], [0, -80], [11, -75],
  ],
  // Australia
  [
    [-12, 131], [-14, 142], [-27, 153], [-38, 147], [-34, 115], [-20, 118], [-12, 131],
  ],
];

interface InteractiveGlobeProps {
  mode: 'rays' | 'great-circle' | 'triangle';
  selectedCity: CityId;
  onSelectCity?: (city: CityId) => void;
  className?: string;
  compact?: boolean;
}

export function InteractiveGlobe({
  mode,
  selectedCity,
  onSelectCity,
  className = '',
  compact = false,
}: InteractiveGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rotationRef = useRef({ lat: 30, lon: 48 });
  const targetRotRef = useRef({ lat: 30, lon: 48 });
  const dragRef = useRef<{ active: boolean; x: number; y: number; lat: number; lon: number }>({
    active: false,
    x: 0,
    y: 0,
    lat: 30,
    lon: 48,
  });

  // Auto-frame globe nicely whenever city or mode changes
  useEffect(() => {
    const city = CITIES.find((c) => c.id === selectedCity) ?? CITIES[0];
    if (mode === 'triangle') {
      targetRotRef.current = {
        lat: 48,
        lon: (city.lon + MAKKAH.lon) / 2,
      };
    } else if (mode === 'great-circle') {
      let midLon = (city.lon + MAKKAH.lon) / 2;
      if (Math.abs(city.lon - MAKKAH.lon) > 180) midLon += 180;
      targetRotRef.current = {
        lat: Math.max(12, Math.min(58, (city.lat + MAKKAH.lat) / 2 + 12)),
        lon: midLon,
      };
    } else {
      targetRotRef.current = { lat: 24, lon: 46 };
    }
  }, [selectedCity, mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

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

    const drawPath = (
      pts: Array<{ lat: number; lon: number }>,
      centerLat: number,
      centerLon: number,
      radius: number,
      cx: number,
      cy: number,
      close = false
    ) => {
      let started = false;
      ctx.beginPath();
      for (let i = 0; i < pts.length; i++) {
        const p = projectOrtho(pts[i].lat, pts[i].lon, centerLat, centerLon, radius, cx, cy);
        if (p.visible) {
          if (!started) {
            ctx.moveTo(p.x, p.y);
            started = true;
          } else {
            ctx.lineTo(p.x, p.y);
          }
        } else {
          started = false;
        }
      }
      if (close) ctx.closePath();
    };

    const render = () => {
      time += 0.016;
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.max(60, Math.min(w, h) * (compact ? 0.42 : 0.41));

      if (!dragRef.current.active) {
        rotationRef.current.lat += (targetRotRef.current.lat - rotationRef.current.lat) * 0.06;
        // Shortest longitudinal lerp
        let dLon = targetRotRef.current.lon - rotationRef.current.lon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        rotationRef.current.lon += dLon * 0.06;
      }

      const cLat = rotationRef.current.lat;
      const cLon = rotationRef.current.lon;

      ctx.clearRect(0, 0, w, h);

      // Outer celestial atmosphere glow
      const atmo = ctx.createRadialGradient(cx, cy, radius * 0.88, cx, cy, radius * 1.18);
      atmo.addColorStop(0, 'rgba(34, 211, 238, 0.22)');
      atmo.addColorStop(0.55, 'rgba(34, 211, 238, 0.06)');
      atmo.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = atmo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Ocean sphere fill
      const ocean = ctx.createRadialGradient(
        cx - radius * 0.35,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      ocean.addColorStop(0, '#162947');
      ocean.addColorStop(0.65, '#0B1628');
      ocean.addColorStop(1, '#060B15');
      ctx.fillStyle = ocean;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // Clip interior
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.clip();

      // Graticule grid
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 0.8;
      for (let lat = -60; lat <= 60; lat += 30) {
        const pts: Array<{ lat: number; lon: number }> = [];
        for (let lon = -180; lon <= 180; lon += 4) pts.push({ lat, lon });
        drawPath(pts, cLat, cLon, radius, cx, cy);
        ctx.stroke();
      }
      for (let lon = -180; lon < 180; lon += 30) {
        const pts: Array<{ lat: number; lon: number }> = [];
        for (let lat = -88; lat <= 88; lat += 4) pts.push({ lat, lon });
        drawPath(pts, cLat, cLon, radius, cx, cy);
        ctx.stroke();
      }

      // Continents
      ctx.fillStyle = 'rgba(30, 52, 82, 0.82)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1;
      for (const poly of CONTINENTS) {
        const pts = poly.map(([lat, lon]) => ({ lat, lon }));
        let anyVis = false;
        ctx.beginPath();
        let moved = false;
        for (let i = 0; i < pts.length; i++) {
          const p = projectOrtho(pts[i].lat, pts[i].lon, cLat, cLon, radius, cx, cy);
          if (p.z > -0.15) {
            anyVis = true;
            if (!moved) {
              ctx.moveTo(p.x, p.y);
              moved = true;
            } else {
              ctx.lineTo(p.x, p.y);
            }
          } else {
            moved = false;
          }
        }
        if (anyVis) {
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      const activeCity = CITIES.find((c) => c.id === selectedCity) ?? CITIES[0];

      // Mode: Rays from all cities to Makkah
      if (mode === 'rays') {
        for (const city of CITIES) {
          const isSelected = city.id === selectedCity;
          const arc = interpolateGreatCircle(city.lat, city.lon, MAKKAH.lat, MAKKAH.lon, 40);
          drawPath(arc, cLat, cLon, radius, cx, cy);
          ctx.strokeStyle = isSelected ? '#E5B55C' : 'rgba(34, 211, 238, 0.42)';
          ctx.lineWidth = isSelected ? 2.6 : 1.3;
          ctx.stroke();

          // Traveling light pulse along arc
          const t = (time * 0.45 + city.lon * 0.01) % 1;
          const idx = Math.floor(Math.max(0, Math.min(arc.length - 1, t * (arc.length - 1))));
          const pulsePt = projectOrtho(arc[idx].lat, arc[idx].lon, cLat, cLon, radius, cx, cy);
          if (pulsePt.visible) {
            ctx.beginPath();
            ctx.fillStyle = isSelected ? '#FDE68A' : '#67E8F9';
            ctx.arc(pulsePt.x, pulsePt.y, isSelected ? 3.5 : 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Mode: Great Circle vs Flat-Map straight line
      if (mode === 'great-circle') {
        // Rhumb / linear lat-lon misleading line
        const flatPts: Array<{ lat: number; lon: number }> = [];
        let dLon = MAKKAH.lon - activeCity.lon;
        if (dLon > 180) dLon -= 360;
        if (dLon < -180) dLon += 360;
        for (let i = 0; i <= 40; i++) {
          const f = i / 40;
          flatPts.push({
            lat: activeCity.lat + (MAKKAH.lat - activeCity.lat) * f,
            lon: activeCity.lon + dLon * f,
          });
        }
        ctx.save();
        ctx.setLineDash([5, 5]);
        drawPath(flatPts, cLat, cLon, radius, cx, cy);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // True great-circle arc
        const gcPts = interpolateGreatCircle(activeCity.lat, activeCity.lon, MAKKAH.lat, MAKKAH.lon, 56);
        drawPath(gcPts, cLat, cLon, radius, cx, cy);
        ctx.strokeStyle = '#34D399';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#34D399';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Animated marker along great circle
        const t = (time * 0.35) % 1;
        const pIdx = Math.floor(t * (gcPts.length - 1));
        const pp = projectOrtho(gcPts[pIdx].lat, gcPts[pIdx].lon, cLat, cLon, radius, cx, cy);
        if (pp.visible) {
          ctx.beginPath();
          ctx.fillStyle = '#A7F3D0';
          ctx.arc(pp.x, pp.y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Mode: Spherical Triangle (North Pole — Makkah — Active City)
      if (mode === 'triangle') {
        const tri = solveQiblaTriangle(activeCity.lat, activeCity.lon);
        const arcPM = interpolateGreatCircle(NORTH_POLE.lat, NORTH_POLE.lon, MAKKAH.lat, MAKKAH.lon, 32);
        const arcPC = interpolateGreatCircle(NORTH_POLE.lat, NORTH_POLE.lon, activeCity.lat, activeCity.lon, 32);
        const arcCM = interpolateGreatCircle(activeCity.lat, activeCity.lon, MAKKAH.lat, MAKKAH.lon, 36);

        // Filled translucent spherical triangle
        const allPts = [...arcPM, ...[...arcCM].reverse(), ...[...arcPC].reverse()];
        drawPath(allPts, cLat, cLon, radius, cx, cy, true);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
        ctx.fill();

        // Three curved edges
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#22D3EE';
        drawPath(arcPC, cLat, cLon, radius, cx, cy);
        ctx.stroke();

        ctx.strokeStyle = '#E5B55C';
        drawPath(arcPM, cLat, cLon, radius, cx, cy);
        ctx.stroke();

        ctx.strokeStyle = '#34D399';
        ctx.shadowColor = '#34D399';
        ctx.shadowBlur = 8;
        drawPath(arcCM, cLat, cLon, radius, cx, cy);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Edge degree labels
        const midPC = projectOrtho(arcPC[16].lat, arcPC[16].lon, cLat, cLon, radius, cx, cy);
        const midPM = projectOrtho(arcPM[16].lat, arcPM[16].lon, cLat, cLon, radius, cx, cy);
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        if (midPC.visible) {
          ctx.fillStyle = '#67E8F9';
          ctx.fillText(`${Math.round(tri.sidePoleToPlace)}°`, midPC.x + 14, midPC.y);
        }
        if (midPM.visible) {
          ctx.fillStyle = '#FDE68A';
          ctx.fillText(`${Math.round(tri.sidePoleToMakkah)}°`, midPM.x - 16, midPM.y);
        }

        // North Pole vertex
        const np = projectOrtho(NORTH_POLE.lat, NORTH_POLE.lon, cLat, cLon, radius, cx, cy);
        if (np.visible) {
          ctx.beginPath();
          ctx.fillStyle = '#F8FAFC';
          ctx.arc(np.x, np.y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#F8FAFC';
          ctx.font = '600 11px "DM Sans", sans-serif';
          ctx.fillText(`North Pole (Δλ ${Math.round(tri.angleAtPole)}°)`, np.x, np.y - 10);
        }
      }

      // Draw city pins
      for (const city of CITIES) {
        const p = projectOrtho(city.lat, city.lon, cLat, cLon, radius, cx, cy);
        if (!p.visible) continue;
        const isSelected = city.id === selectedCity;
        if (mode !== 'rays' && !isSelected) continue;

        ctx.beginPath();
        ctx.fillStyle = isSelected ? '#34D399' : '#22D3EE';
        ctx.arc(p.x, p.y, isSelected ? 5.5 : 3.2, 0, Math.PI * 2);
        ctx.fill();

        if (isSelected) {
          ctx.beginPath();
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.arc(p.x, p.y, 9 + Math.sin(time * 4) * 2.5, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.font = isSelected ? '600 12px "DM Sans", sans-serif' : '500 10px "DM Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = isSelected ? '#F8FAFC' : '#CBD5E1';
        ctx.fillText(city.name.en, p.x + 10, p.y + 4);
      }

      // Draw Makkah pin
      const mk = projectOrtho(MAKKAH.lat, MAKKAH.lon, cLat, cLon, radius, cx, cy);
      if (mk.visible) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(229, 181, 92, 0.65)';
        ctx.lineWidth = 2;
        ctx.arc(mk.x, mk.y, 9 + Math.sin(time * 3) * 3, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#E5B55C';
        ctx.fillRect(mk.x - 4.5, mk.y - 4.5, 9, 9);
        ctx.font = '700 12px "DM Sans", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#FDE68A';
        ctx.fillText('Makkah', mk.x + 11, mk.y + 4);
      }

      ctx.restore();

      // Subtle crisp rim stroke
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1.2;
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRaf);
      ro.disconnect();
    };
  }, [mode, selectedCity, compact]);

  return (
    <div className={`relative select-none ${className}`}>
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          dragRef.current = {
            active: true,
            x: e.clientX,
            y: e.clientY,
            lat: rotationRef.current.lat,
            lon: rotationRef.current.lon,
          };
        }}
        onPointerMove={(e) => {
          if (!dragRef.current.active) return;
          const dx = e.clientX - dragRef.current.x;
          const dy = e.clientY - dragRef.current.y;
          rotationRef.current.lon = dragRef.current.lon - dx * 0.35;
          rotationRef.current.lat = Math.max(-75, Math.min(80, dragRef.current.lat + dy * 0.35));
          targetRotRef.current = { ...rotationRef.current };
        }}
        onPointerUp={() => {
          dragRef.current.active = false;
        }}
        onPointerCancel={() => {
          dragRef.current.active = false;
        }}
      />
      {onSelectCity && !compact && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex flex-wrap items-center justify-center gap-1 bg-[#0B1220]/85 backdrop-blur-md border border-slate-700/60 rounded-lg px-2 py-1">
          {CITIES.slice(0, 4).map((c) => (
            <button
              key={c.id}
              onClick={() => onSelectCity(c.id)}
              className={`px-2 py-1 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                selectedCity === c.id
                  ? 'bg-[#E5B55C] text-[#070B14]'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800'
              }`}
            >
              {c.name.en}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

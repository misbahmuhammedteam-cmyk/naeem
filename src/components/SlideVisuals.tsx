import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Compass, Globe2, LocateFixed, Map, Navigation } from 'lucide-react';
import { CITIES } from '../data/talkData';
import type { CityId, LanguageMode, MapMode } from '../types/presentation';
import {
  MAKKAH,
  bearingToCardinal,
  interpolateGreatCircle,
  solveQiblaTriangle,
} from '../utils/sphericalMath';
import { InteractiveGlobe } from './InteractiveGlobe';
import { BiText } from './BiText';

interface VisualProps {
  visualType:
    | 'cover-start'
    | 'ocean'
    | 'global-rays'
    | 'map-drawings'
    | 'flat-vs-globe'
    | 'compass-working'
    | 'spherical-triangle'
    | 'kerala-compass'
    | 'phone-app'
    | 'cover-end';
  selectedCity: CityId;
  onSelectCity: (city: CityId) => void;
  mapMode: MapMode;
  onChangeMapMode: (mode: MapMode) => void;
  lang: LanguageMode;
}

function OceanSceneVisual() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let t = 0;

    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: (Math.sin(i * 12.9898) * 43758.5453) % 1,
      y: (Math.sin(i * 78.233) * 19382.123) % 1,
      r: 0.8 + (i % 3) * 0.55,
      tw: i * 0.7,
    })).map((s) => ({
      ...s,
      x: Math.abs(s.x),
      y: Math.abs(s.y) * 0.48,
    }));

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

    const draw = () => {
      t += 0.015;
      const { width: w, height: h } = canvas.getBoundingClientRect();
      const horizonY = h * 0.62;

      // Maghrib dusk sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, '#070B18');
      sky.addColorStop(0.5, '#13203E');
      sky.addColorStop(0.84, '#4B2E39');
      sky.addColorStop(1, '#B4693A');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY + 2);

      // Stars twinkling high in dusk sky
      for (const s of stars) {
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.6 + s.tw));
        ctx.fillStyle = `rgba(248, 250, 252, ${alpha * (1 - s.y * 1.5)})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Setting sun
      const sunX = w * 0.5;
      const sunY = horizonY - 12 + Math.sin(t * 0.25) * 4;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 120);
      sunGlow.addColorStop(0, 'rgba(253, 224, 150, 0.92)');
      sunGlow.addColorStop(0.28, 'rgba(229, 155, 76, 0.45)');
      sunGlow.addColorStop(1, 'rgba(229, 155, 76, 0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath();
      ctx.arc(sunX, sunY, 120, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(sunX, sunY, 28, 0, Math.PI * 2);
      ctx.fill();

      // Deep ocean base
      const sea = ctx.createLinearGradient(0, horizonY, 0, h);
      sea.addColorStop(0, '#1B2D48');
      sea.addColorStop(0.45, '#0B172B');
      sea.addColorStop(1, '#050A14');
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Sun shimmer reflection path
      for (let i = 0; i < 18; i++) {
        const py = horizonY + 6 + i * ((h - horizonY) / 18);
        const width = 24 + i * 7 + Math.sin(t * 2 + i) * 14;
        ctx.fillStyle = `rgba(245, 191, 96, ${0.32 - i * 0.015})`;
        ctx.fillRect(sunX - width / 2, py, width, 2);
      }

      // Waves layers
      for (let layer = 0; layer < 4; layer++) {
        const baseY = horizonY + 18 + layer * 32;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 12) {
          const y =
            baseY +
            Math.sin(x * (0.012 + layer * 0.004) + t * (1.1 + layer * 0.35) + layer * 1.4) *
              (4 + layer * 2.4);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fillStyle = layer % 2 === 0 ? 'rgba(9, 18, 34, 0.72)' : 'rgba(13, 28, 49, 0.58)';
        ctx.fill();
      }

      // Merchant dhow silhouette gently rocking
      const shipX = w * 0.5 + Math.sin(t * 0.35) * 18;
      const shipY = horizonY + 26 + Math.sin(t * 1.4) * 4;
      const tilt = Math.sin(t * 1.2) * 0.045;
      ctx.save();
      ctx.translate(shipX, shipY);
      ctx.rotate(tilt);

      // Hull
      ctx.fillStyle = '#050811';
      ctx.beginPath();
      ctx.moveTo(-44, 0);
      ctx.quadraticCurveTo(-24, 18, 28, 16);
      ctx.lineTo(48, -6);
      ctx.quadraticCurveTo(22, 2, -26, 2);
      ctx.closePath();
      ctx.fill();

      // Mast
      ctx.strokeStyle = '#050811';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(-4, -68);
      ctx.stroke();

      // Lateen sail
      ctx.fillStyle = 'rgba(20, 28, 46, 0.96)';
      ctx.strokeStyle = 'rgba(229, 181, 92, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, -66);
      ctx.quadraticCurveTo(38, -32, 30, -8);
      ctx.quadraticCurveTo(4, -18, -32, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Warm lantern glow on deck
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.arc(24, -4, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Rotating compass mystery question ring
      const rx = w * 0.5;
      const ry = h * 0.34;
      ctx.save();
      ctx.translate(rx, ry);
      ctx.strokeStyle = 'rgba(229, 181, 92, 0.32)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 6]);
      ctx.rotate(t * 0.12);
      ctx.beginPath();
      ctx.arc(0, 0, 56, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      ctx.fillStyle = 'rgba(229, 181, 92, 0.95)';
      ctx.font = '600 28px "Outfit", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', rx, ry - 4);
      ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.font = '500 11px "IBM Plex Mono", monospace';
      ctx.fillText('QIBLA = ?', rx, ry + 24);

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
    <div className="relative w-full h-full min-h-[340px] rounded-2xl overflow-hidden border border-slate-800/80 bg-[#070B14]">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-slate-300/90 font-mono-num">
        <span>Indian Ocean · 1000 years ago</span>
        <span>Maghrib Sunset</span>
      </div>
    </div>
  );
}

function FlatMapSvg({ selectedCity }: { selectedCity: CityId }) {
  const city = CITIES.find((c) => c.id === selectedCity) ?? CITIES[1];
  const w = 440;
  const h = 230;
  const project = (lat: number, lon: number) => ({
    x: ((lon + 180) / 360) * w,
    y: ((90 - lat) / 180) * h,
  });

  const cPt = project(city.lat, city.lon);
  const mPt = project(MAKKAH.lat, MAKKAH.lon);

  const gcPts = interpolateGreatCircle(city.lat, city.lon, MAKKAH.lat, MAKKAH.lon, 40);
  const gcPath = gcPts
    .map((p, idx) => {
      const pt = project(p.lat, p.lon);
      if (idx === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = project(gcPts[idx - 1].lat, gcPts[idx - 1].lon);
      if (Math.abs(pt.x - prev.x) > w * 0.5) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      return `L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    })
    .join(' ');

  const tri = solveQiblaTriangle(city.lat, city.lon);

  return (
    <div className="relative rounded-xl border border-slate-800/80 bg-[#091120] overflow-hidden p-3 flex flex-col justify-between h-full">
      <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
        <span className="font-medium text-slate-200 flex items-center gap-1.5">
          <Map className="w-3.5 h-3.5 text-rose-400" />
          Flat Map (Illusion)
        </span>
        <span className="font-mono-num text-rose-400">
          {Math.round(tri.flatBearing)}° {bearingToCardinal(tri.flatBearing)}
        </span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto rounded-lg bg-[#0C172B]">
        {/* Grid */}
        {[-60, -30, 0, 30, 60].map((lat) => {
          const y = ((90 - lat) / 180) * h;
          return <line key={lat} x1={0} y1={y} x2={w} y2={y} stroke="rgba(148,163,184,0.12)" strokeWidth={1} />;
        })}
        {[-120, -60, 0, 60, 120].map((lon) => {
          const x = ((lon + 180) / 360) * w;
          return <line key={lon} x1={x} y1={0} x2={x} y2={h} stroke="rgba(148,163,184,0.12)" strokeWidth={1} />;
        })}

        {/* Stylized landmass silhouettes */}
        <path
          d="M 55 42 L 128 38 L 138 72 L 116 96 L 96 105 L 82 88 L 62 72 Z"
          fill="rgba(30,52,82,0.85)"
        />
        <path
          d="M 118 118 L 146 122 L 160 156 L 140 202 L 124 190 L 118 145 Z"
          fill="rgba(30,52,82,0.85)"
        />
        <path
          d="M 212 68 L 246 66 L 266 96 L 252 152 L 236 164 L 222 126 L 204 102 Z"
          fill="rgba(30,52,82,0.85)"
        />
        <path
          d="M 214 34 L 280 28 L 355 34 L 385 68 L 342 96 L 315 112 L 298 92 L 274 96 L 258 76 L 216 62 Z"
          fill="rgba(30,52,82,0.85)"
        />
        <path
          d="M 358 148 L 402 146 L 408 178 L 368 182 Z"
          fill="rgba(30,52,82,0.85)"
        />

        {/* Straight line (WRONG flat-map path) */}
        <line
          x1={cPt.x}
          y1={cPt.y}
          x2={mPt.x}
          y2={mPt.y}
          stroke="#FB7185"
          strokeWidth={2.2}
          strokeDasharray="6 4"
        />

        {/* True great circle mapped onto flat map (LOOKS curved!) */}
        <path d={gcPath} fill="none" stroke="#34D399" strokeWidth={2.4} />

        {/* City & Makkah markers */}
        <circle cx={cPt.x} cy={cPt.y} r={5} fill="#34D399" />
        <text x={cPt.x + 7} y={cPt.y - 6} fill="#F1F5F9" fontSize="11" fontWeight="600">
          {city.name.en}
        </text>

        <rect x={mPt.x - 4} y={mPt.y - 4} width={8} height={8} fill="#E5B55C" />
        <text x={mPt.x + 7} y={mPt.y + 4} fill="#FDE68A" fontSize="11" fontWeight="600">
          Makkah
        </text>
      </svg>
      <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-2">
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-rose-400 inline-block" />
          Straight on flat map
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-emerald-400 inline-block" />
          True shortest curve
        </span>
      </div>
    </div>
  );
}

function CompassDial({
  bearing,
  cityName,
  distanceKm,
  subtitle,
  highlightWestOffset = false,
}: {
  bearing: number;
  cityName: string;
  distanceKm: number;
  subtitle?: string;
  highlightWestOffset?: boolean;
}) {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const diffFromWest = Math.round(bearing - 270);

  return (
    <div className="relative flex flex-col items-center justify-center">
      <div className="relative w-60 h-60 sm:w-68 sm:h-68">
        <svg viewBox="0 0 280 280" className="w-full h-full">
          {/* Outer astrolabe ring */}
          <circle cx="140" cy="140" r="132" fill="#0A1222" stroke="rgba(148,163,184,0.22)" strokeWidth="1.5" />
          <circle cx="140" cy="140" r="112" fill="none" stroke="rgba(229,181,92,0.2)" strokeWidth="1" />

          {/* Optional shaded arc between West (270°) and 292° for Kerala */}
          {highlightWestOffset && (
            <path
              d="M 140 140 L 28 140 A 112 112 0 0 1 36.2 98.0 Z"
              fill="rgba(167, 139, 250, 0.25)"
              stroke="rgba(167, 139, 250, 0.6)"
              strokeWidth="1"
            />
          )}

          {/* Degree tick marks */}
          {ticks.map((deg) => {
            const rad = ((deg - 90) * Math.PI) / 180;
            const isMajor = deg % 30 === 0;
            const r1 = isMajor ? 116 : 122;
            const r2 = 128;
            return (
              <line
                key={deg}
                x1={140 + Math.cos(rad) * r1}
                y1={140 + Math.sin(rad) * r1}
                x2={140 + Math.cos(rad) * r2}
                y2={140 + Math.sin(rad) * r2}
                stroke={deg % 90 === 0 ? '#E5B55C' : isMajor ? 'rgba(203,213,225,0.65)' : 'rgba(148,163,184,0.28)'}
                strokeWidth={deg % 90 === 0 ? 2 : 1}
              />
            );
          })}

          {/* Cardinal labels */}
          <text x="140" y="42" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="700">N · 0°</text>
          <text x="234" y="144" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="600">E · 90°</text>
          <text x="140" y="246" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="600">S · 180°</text>
          <text x="48" y="144" textAnchor="middle" fill="#94A3B8" fontSize="12" fontWeight="600">W · 270°</text>
        </svg>

        {/* Animated Qibla needle */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center pointer-events-none"
          animate={{ rotate: bearing }}
          transition={{ type: 'spring', stiffness: 70, damping: 14 }}
        >
          <div className="relative w-1 h-full flex flex-col items-center">
            <div className="w-0 h-0 mt-7 border-l-[9px] border-l-transparent border-r-[9px] border-r-transparent border-b-[96px] border-b-[#E5B55C] drop-shadow-[0_0_12px_rgba(229,181,92,0.7)]" />
            <div className="w-3 h-3 -mt-1 rounded-sm bg-[#E5B55C] absolute top-6 rotate-45 border border-[#070B14]" />
            <div className="w-0 h-0 border-l-[6px] border-l-transparent border-r-[6px] border-r-transparent border-t-[54px] border-t-slate-600/80" />
          </div>
        </motion.div>

        {/* Center cap */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-16 h-16 rounded-full bg-[#070B14] border border-[#E5B55C]/60 flex flex-col items-center justify-center shadow-lg">
            <span className="font-mono-num text-base font-bold text-[#FDE68A] leading-none">
              {Math.round(bearing)}°
            </span>
            <span className="text-[10px] text-slate-400 mt-0.5">{bearingToCardinal(bearing)}</span>
          </div>
        </div>
      </div>

      <div className="text-center mt-2">
        <div className="text-sm font-semibold text-slate-100">{cityName}</div>
        <div className="text-xs text-slate-400 font-mono-num">
          {Math.round(distanceKm).toLocaleString()} km to Makkah
          {highlightWestOffset && diffFromWest >= 0 ? ` · ${diffFromWest}° north of West` : ''}
        </div>
        {subtitle && <div className="text-xs text-[#E5B55C] mt-1">{subtitle}</div>}
      </div>
    </div>
  );
}

export function SlideVisuals({
  visualType,
  selectedCity,
  onSelectCity,
  mapMode,
  onChangeMapMode,
  lang,
}: VisualProps) {
  const [customCoords, setCustomCoords] = useState<{ lat: number; lon: number; label: string } | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('');

  const activeCity = CITIES.find((c) => c.id === selectedCity) ?? CITIES[0];
  const lat = customCoords?.lat ?? activeCity.lat;
  const lon = customCoords?.lon ?? activeCity.lon;
  const tri = solveQiblaTriangle(lat, lon);

  const handleUseGps = () => {
    if (!navigator.geolocation) {
      setGpsStatus('Geolocation unavailable on this device.');
      return;
    }
    setGpsStatus('Reading GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          label: 'Your Live GPS',
        });
        setGpsStatus(
          `${pos.coords.latitude.toFixed(2)}°, ${pos.coords.longitude.toFixed(2)}°`
        );
      },
      () => {
        setGpsStatus('Permission denied — choose any city preset.');
      },
      { timeout: 8000 }
    );
  };

  if (visualType === 'ocean') {
    return <OceanSceneVisual />;
  }

  if (visualType === 'map-drawings') {
    return (
      <div className="h-full w-full flex flex-col gap-3 rounded-2xl bg-[#091120] p-3.5 sm:p-4 overflow-hidden">
        <div className="flex-1 min-h-0 grid grid-rows-2 gap-3">
          {/* Drawing 1: Peeling Round Globe -> Flat Map */}
          <figure className="relative min-h-0 rounded-xl overflow-hidden border border-white/15 bg-gradient-to-br from-slate-900 to-[#091120] flex flex-col">
            <img
              src="/src/assets/images/diagram_sphere_to_flat_peel_1797334150743.jpg"
              alt="ഉരുണ്ട ഭൂമിയെ തുറന്നു പരന്ന ഭൂപടമാക്കുന്ന ചിത്രം"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-[#091120]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-ml">
              <span className="font-bold text-amber-200">
                1. ഉരുണ്ട ഭൂമി → പരന്ന ഭൂപടം
              </span>
              <span className="text-white/85">
                ധ്രുവങ്ങൾക്ക് അരികെ ആകൃതിയും ദൂരവും വലിയ തോതിൽ മാറുന്നു
              </span>
            </figcaption>
          </figure>

          {/* Drawing 2: Flat Map Straight Line vs Round Globe Arc */}
          <figure className="relative min-h-0 rounded-xl overflow-hidden border border-white/15 bg-gradient-to-br from-slate-900 to-[#091120] flex flex-col">
            <img
              src="/src/assets/images/diagram_flat_vs_round_draw_1797334149633.jpg"
              alt="പരന്ന ഭൂപടത്തിലെ നേർവരയും ഗ്ലോബിലെ വളഞ്ഞ പാതയും തമ്മിലുള്ള താരതമ്യം"
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-[#091120]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-ml">
              <span className="font-bold text-rose-300">
                പരന്ന മാപ്പ്: ചുവന്ന നേർവര (തെറ്റ്)
              </span>
              <span className="font-bold text-emerald-300">
                ഉരുണ്ട ഗ്ലോബ്: പച്ച വളഞ്ഞ പാത (ശരി)
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    );
  }

  if (visualType === 'compass-working') {
    return (
      <div className="h-full w-full flex flex-col gap-3 rounded-2xl bg-[#091120] p-3.5 sm:p-4 overflow-hidden">
        <div className="flex-1 min-h-0 relative rounded-xl overflow-hidden border border-white/15 bg-[#091120] flex items-center justify-center">
          <img
            src="/src/assets/images/diagram_compass_working_1797334148958.jpg"
            alt="ഭൂമിയുടെ കാന്തികമണ്ഡലവും കോമ്പസ് സൂചിയുടെ പ്രവർത്തനവും"
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
          <div className="absolute inset-x-0 top-0 bg-gradient-to-b from-black/80 to-transparent px-4 py-2.5 flex items-center justify-between gap-2 text-[11px] sm:text-xs font-ml">
            <span className="font-bold text-cyan-200">
              ഭൂമിയുടെ കാന്തിക രേഖകൾ
            </span>
            <span className="font-bold text-amber-200">
              കാന്തിക സൂചി വടക്കോട്ട് (0°)
            </span>
          </div>
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent px-4 py-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] sm:text-xs font-ml">
            <div className="text-white/90">
              <strong className="text-cyan-200 font-semibold">കാന്തിക വടക്ക്:</strong>{' '}
              ഭൂമി ഒരു വലിയ കാന്തം പോലെ സൂചിയെ വടക്കോട്ട് തിരിക്കുന്നു.
            </div>
            <div className="text-white/90 sm:text-right">
              <strong className="text-amber-200 font-semibold">ഖിബ്‌ല കോൺ:</strong>{' '}
              വടക്ക് (0°) ൽ നിന്ന് കേരളത്തിൽ 292° തിരിയുമ്പോൾ മക്കയുടെ ദിശ ലഭിക്കും.
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'global-rays') {
    return (
      <div className="h-full flex flex-col gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1220]/70 p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-slate-100">Converging Great-Circle Rays</div>
            <div className="text-xs text-slate-400">Drag globe to rotate · Click any city below</div>
          </div>
          <div className="text-right font-mono-num">
            <div className="text-lg font-semibold text-[#E5B55C]">{Math.round(tri.distanceKm).toLocaleString()} km</div>
            <div className="text-[11px] text-slate-400">{activeCity.name.en} → Makkah</div>
          </div>
        </div>
        <div className="flex-1 min-h-[270px]">
          <InteractiveGlobe
            mode="rays"
            selectedCity={selectedCity}
            onSelectCity={onSelectCity}
            className="w-full h-full"
          />
        </div>
      </div>
    );
  }

  if (visualType === 'flat-vs-globe') {
    const errorDeg = Math.round(Math.abs(((tri.qiblaBearing - tri.flatBearing + 540) % 360) - 180));
    return (
      <div className="h-full flex flex-col gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1220]/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1 bg-[#070B14] p-1 rounded-lg border border-slate-800">
            {(
              [
                ['compare', 'Side by Side'],
                ['flat', 'Flat Map'],
                ['globe', '3D Globe'],
              ] as Array<[MapMode, string]>
            ).map(([m, label]) => (
              <button
                key={m}
                onClick={() => onChangeMapMode(m)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mapMode === m ? 'bg-[#E5B55C] text-[#070B14]' : 'text-slate-400 hover:text-white'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {(['new_york', 'kerala', 'london', 'tokyo'] as CityId[]).map((cid) => {
              const c = CITIES.find((x) => x.id === cid)!;
              return (
                <button
                  key={cid}
                  onClick={() => onSelectCity(cid)}
                  className={`px-2.5 py-1 text-xs rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    selectedCity === cid
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent hover:border-slate-700'
                  }`}
                >
                  {c.name.en}
                </button>
              );
            })}
          </div>
        </div>

        <div className={`flex-1 min-h-[250px] grid gap-3 ${mapMode === 'compare' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'}`}>
          {(mapMode === 'compare' || mapMode === 'flat') && (
            <FlatMapSvg selectedCity={selectedCity} />
          )}
          {(mapMode === 'compare' || mapMode === 'globe') && (
            <div className="relative rounded-xl border border-slate-800/80 bg-[#091120] p-3 flex flex-col">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                <span className="font-medium text-slate-200 flex items-center gap-1.5">
                  <Globe2 className="w-3.5 h-3.5 text-emerald-400" />
                  3D Globe (True Path)
                </span>
                <span className="font-mono-num text-emerald-400">
                  {Math.round(tri.qiblaBearing)}° {bearingToCardinal(tri.qiblaBearing)}
                </span>
              </div>
              <InteractiveGlobe
                mode="great-circle"
                selectedCity={selectedCity}
                compact
                className="flex-1 min-h-[190px]"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-2 border-t border-slate-800/80">
          <BiText
            text={activeCity.highlightNote}
            lang={lang}
            inline
            primaryClassName="text-slate-200"
          />
          <span className="font-mono-num text-rose-300 font-semibold whitespace-nowrap shrink-0">
            Flat-map error: {errorDeg}°
          </span>
        </div>
      </div>
    );
  }

  if (visualType === 'spherical-triangle') {
    return (
      <div className="h-full flex flex-col gap-3 rounded-2xl border border-slate-800/80 bg-[#0B1220]/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-semibold text-slate-100">North Pole · Makkah · {activeCity.name.en}</div>
            <div className="text-xs text-slate-400">Drag the globe to inspect curvature &amp; interior angles</div>
          </div>
          <div className="flex items-center gap-1">
            {CITIES.slice(0, 4).map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectCity(c.id)}
                className={`px-2 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCity === c.id ? 'bg-emerald-500 text-[#070B14] font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {c.name.en}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 min-h-[220px]">
          <InteractiveGlobe
            mode="triangle"
            selectedCity={selectedCity}
            compact
            className="w-full h-full"
          />
        </div>

        {/* Live angle sum comparison proving > 180° */}
        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-800/80 text-center">
          <div>
            <div className="text-[11px] text-slate-400">Flat Triangle</div>
            <div className="font-mono-num text-lg font-semibold text-slate-300">180.0°</div>
          </div>
          <div>
            <div className="text-[11px] text-emerald-400">Spherical Sum</div>
            <div className="font-mono-num text-lg font-bold text-emerald-300">{tri.angleSum.toFixed(1)}°</div>
          </div>
          <div>
            <div className="text-[11px] text-[#E5B55C]">Excess (Δ)</div>
            <div className="font-mono-num text-lg font-semibold text-[#FDE68A]">+{tri.sphericalExcess.toFixed(1)}°</div>
          </div>
        </div>
      </div>
    );
  }

  if (visualType === 'kerala-compass') {
    const keralaTri = solveQiblaTriangle(CITIES[0].lat, CITIES[0].lon);
    const activeTri = solveQiblaTriangle(activeCity.lat, activeCity.lon);
    return (
      <div className="h-full flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/80 bg-[#0B1220]/70 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-100 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-[#E5B55C]" />
            Compass Bearing Solver
          </span>
          <div className="flex items-center gap-1">
            {CITIES.slice(0, 4).map((c) => (
              <button
                key={c.id}
                onClick={() => onSelectCity(c.id)}
                className={`px-2 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  selectedCity === c.id ? 'bg-[#A78BFA] text-[#070B14] font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {c.name.en}
              </button>
            ))}
          </div>
        </div>

        <CompassDial
          bearing={selectedCity === 'kerala' ? keralaTri.qiblaBearing : activeTri.qiblaBearing}
          cityName={activeCity.name.en}
          distanceKm={activeTri.distanceKm}
          highlightWestOffset={selectedCity === 'kerala'}
        />

        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-800/80 text-center">
          <div>
            <div className="text-[11px] text-slate-400">Pole → Place</div>
            <div className="font-mono-num text-base font-semibold text-cyan-300">
              {Math.round(activeTri.sidePoleToPlace)}°
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Pole → Makkah</div>
            <div className="font-mono-num text-base font-semibold text-[#FDE68A]">
              {Math.round(activeTri.sidePoleToMakkah)}°
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Δ Longitude</div>
            <div className="font-mono-num text-base font-semibold text-violet-300">
              {Math.round(activeTri.angleAtPole)}°
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Slide 6: Live Phone Qibla Compass Simulation
  return (
    <div className="h-full flex items-center justify-center rounded-2xl border border-slate-800/80 bg-[#0B1220]/70 p-4">
      <div className="w-full max-w-[320px] rounded-[34px] border border-slate-700/80 bg-[#060A13] p-4 shadow-2xl">
        <div className="w-20 h-1 bg-slate-700 rounded-full mx-auto mb-3" />

        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span className="flex items-center gap-1 text-slate-200 font-medium">
            <Navigation className="w-3.5 h-3.5 text-[#E5B55C]" />
            {customCoords ? customCoords.label : activeCity.name.en}
          </span>
          <span className="font-mono-num text-[11px]">
            {lat.toFixed(1)}°, {lon.toFixed(1)}°
          </span>
        </div>

        <CompassDial
          bearing={tri.qiblaBearing}
          cityName={`${Math.round(tri.qiblaBearing)}° ${bearingToCardinal(tri.qiblaBearing)}`}
          distanceKm={tri.distanceKm}
          subtitle={`Δ = +${tri.sphericalExcess.toFixed(1)}° spherical excess`}
        />

        <div className="mt-4 flex flex-wrap gap-1.5 justify-center">
          {CITIES.slice(0, 4).map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setCustomCoords(null);
                setGpsStatus('');
                onSelectCity(c.id);
              }}
              className={`px-2.5 py-1 text-[11px] rounded-md transition-colors whitespace-nowrap shrink-0 ${
                !customCoords && selectedCity === c.id
                  ? 'bg-[#E5B55C] text-[#070B14] font-semibold'
                  : 'bg-slate-900 text-slate-300 border border-slate-800 hover:border-slate-600'
              }`}
            >
              {c.name.en}
            </button>
          ))}
        </div>

        <button
          onClick={handleUseGps}
          className="mt-3 w-full py-2.5 px-3 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
        >
          <LocateFixed className="w-3.5 h-3.5" />
          Use My Device GPS
        </button>
        {gpsStatus && (
          <div className="text-[11px] text-center text-slate-400 mt-1.5 font-mono-num">
            {gpsStatus}
          </div>
        )}
      </div>
    </div>
  );
}

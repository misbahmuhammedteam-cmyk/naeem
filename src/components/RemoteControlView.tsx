import { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  EyeOff,
  Monitor,
  QrCode,
  Radio,
  Smartphone,
  WifiOff,
} from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton';
import { SLIDES } from '../data/talkData';
import { SLIDE_THEMES } from '../data/slideThemes';
import type {
  ClientCounts,
  ReactionKind,
  RoomState,
  TransitionStyle,
} from '../types/presentation';
import { getNumericAspectRatio, getRatioDisplayLabel } from '../utils/aspectRatio';

interface RemoteControlViewProps {
  roomId: string;
  isOnline?: boolean;
  onChangeRoom: (nextRoom: string) => void;
  state: RoomState;
  clients: ClientCounts;
  connected: boolean;
  isStandaloneMobileRemote: boolean;
  onPatch: (patch: Partial<RoomState>) => void;
  onVote: (pollIndex: number, optionIndex: number) => void;
  onLaser: (x: number, y: number, active: boolean) => void;
  onReaction: (kind: ReactionKind) => void;
  onClearAnnotations: () => void;
}

const TRANSITION_LABELS: Array<[TransitionStyle, string]> = [
  ['slide', 'സ്ലൈഡ്'],
  ['fade', 'ഫേഡ്'],
  ['zoom', 'സൂം'],
  ['flip', 'ഫ്ലിപ്പ്'],
];

const MALAYALAM_CHAPTER: Record<string, string> = {
  Cover: 'കവർ',
  'Slide 01': 'സ്ലൈഡ് 01',
  'Slide 02': 'സ്ലൈഡ് 02',
  'Slide 03': 'സ്ലൈഡ് 03',
  'Slide 04': 'സ്ലൈഡ് 04',
  'Slide 05': 'സ്ലൈഡ് 05',
  'Slide 06': 'സ്ലൈഡ് 06',
  'Slide 07': 'സ്ലൈഡ് 07',
  'Slide 08': 'സ്ലൈഡ് 08',
  Closing: 'സമാപനം',
};

export function RemoteControlView({
  roomId,
  isOnline = true,
  onChangeRoom,
  state,
  clients,
  connected,
  isStandaloneMobileRemote,
  onPatch,
  onLaser,
}: RemoteControlViewProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [roomInput, setRoomInput] = useState(roomId);
  const [lanUrl, setLanUrl] = useState<string | null>(null);
  const [laserMode, setLaserMode] = useState(true);
  const [pointerDown, setPointerDown] = useState(false);
  const [laserDot, setLaserDot] = useState<{ x: number; y: number } | null>(null);
  const lastLaserEmitRef = useRef(0);

  const slide = SLIDES[state.slideIndex] ?? SLIDES[0];
  const nextSlide = SLIDES[state.slideIndex + 1] ?? null;
  const activeTheme = SLIDE_THEMES[slide.themeKey];
  const isCover = slide.visualType === 'cover-start' || slide.visualType === 'cover-end';
  const chapterMl = MALAYALAM_CHAPTER[slide.chapter] ?? slide.chapter;
  const numericRatio = getNumericAspectRatio(
    state.aspectRatio,
    state.customRatioW,
    state.customRatioH
  );
  const previewRatio = numericRatio ?? 16 / 9;
  const isStackedPreview = previewRatio < 1.15;

  const remoteUrl = `${window.location.origin}${window.location.pathname}?view=remote&room=${encodeURIComponent(
    roomId
  )}`;

  useEffect(() => {
    setRoomInput(roomId);
  }, [roomId]);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(remoteUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [remoteUrl]);

  useEffect(() => {
    if (!isOnline) return;
    fetch('/api/network')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.lanUrl) setLanUrl(data.lanUrl);
      })
      .catch(() => {});
  }, [isOnline]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(remoteUrl).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    });
  };

  const emitLaser = (e: React.PointerEvent<HTMLDivElement>, active: boolean) => {
    if (!laserMode) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setLaserDot(active ? { x, y } : null);
    const now = performance.now();
    if (!active || now - lastLaserEmitRef.current > 20) {
      lastLaserEmitRef.current = now;
      onLaser(x, y, active);
    }
  };

  return (
    <div className={`w-full min-h-full bg-slate-50 text-slate-900 ${activeTheme.outerTint}`}>
      <div
        className={`w-full mx-auto px-3.5 sm:px-8 py-4 sm:py-6 flex flex-col gap-4 ${
          isStandaloneMobileRemote ? 'max-w-[540px] min-h-screen' : 'max-w-[1320px]'
        }`}
      >
        {/* Clean Malayalam Remote Header */}
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-200/90">
          <div className="flex flex-col gap-0.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold font-ml text-emerald-700">
              <Smartphone className="w-3.5 h-3.5" />
              <span>
                ഫോൺ റിമോട്ട് · {connected ? `${clients.total} കണക്റ്റഡ്` : 'കണക്റ്റ് ചെയ്യുന്നു...'}
              </span>
            </div>
            <h1 className="text-lg sm:text-2xl font-ml font-bold text-slate-900">
              മെയിൻ ടിവി കൺട്രോളർ
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 text-xs font-mono-num text-slate-600 bg-white border border-slate-200 rounded-xl px-2.5 py-1.5">
              <span className="flex items-center gap-1">
                <Monitor className="w-3.5 h-3.5 text-sky-600" />
                {clients.stage}
              </span>
              <span aria-hidden="true">·</span>
              <span className="flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-emerald-600" />
                {clients.remote}
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = roomInput.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'MAIN';
                setRoomInput(cleaned);
                onChangeRoom(cleaned);
              }}
              className="flex items-center gap-1"
            >
              <input
                type="text"
                value={roomInput}
                onChange={(e) => setRoomInput(e.target.value.toUpperCase())}
                maxLength={16}
                aria-label="റൂം കോഡ്"
                className="w-20 bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-mono-num font-semibold text-slate-900 uppercase"
              />
              <button
                type="submit"
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-ml font-semibold cursor-pointer"
              >
                ചേരുക
              </button>
            </form>

            <PWAInstallButton variant="light" compact />
          </div>
        </div>

        {!isOnline && (
          <div className="rounded-xl bg-amber-50 border border-amber-300 px-3.5 py-2.5 flex items-center gap-2 text-xs font-ml font-semibold text-amber-900">
            <WifiOff className="w-4 h-4 shrink-0 text-amber-700" />
            <span>
              ഓഫ്‌ലൈൻ മോഡിലാണ് — സ്ലൈഡുകളും വാക്കുകളും ഇവിടെ കാണാം; തത്സമയ ടിവി സിങ്കിന് ഇന്റർനെറ്റ് കണക്റ്റ് ചെയ്യുക.
            </span>
          </div>
        )}

        <div
          className={`grid gap-5 ${
            isStandaloneMobileRemote ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12 items-start'
          }`}
        >
          <div className={`${isStandaloneMobileRemote ? 'col-span-1' : 'lg:col-span-8'} flex flex-col gap-4`}>
            {/* LIVE FULL SLIDE PREVIEW + DIRECT TOUCH LASER SURFACE */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-3 sm:p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-ml text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Radio className="w-3.5 h-3.5 text-rose-500" />
                  തത്സമയ സ്ലൈഡ് ({chapterMl} · {state.slideIndex + 1}/{SLIDES.length} · {getRatioDisplayLabel(state.aspectRatio, state.customRatioW, state.customRatioH)})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLaserMode((v) => !v);
                    setLaserDot(null);
                    onLaser(0.5, 0.5, false);
                  }}
                  className={`px-3 py-1 rounded-lg text-xs font-ml font-semibold transition-colors cursor-pointer ${
                    laserMode
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {laserMode ? 'ലേസർ ഓൺ' : 'ലേസർ ഓഫ്'}
                </button>
              </div>

              {/* Full Landscape Live Current Slide + Direct Touch Laser */}
              <div
                onPointerDown={(e) => {
                  if (!laserMode) return;
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setPointerDown(true);
                  emitLaser(e, true);
                }}
                onPointerMove={(e) => {
                  if (!pointerDown || !laserMode) return;
                  emitLaser(e, true);
                }}
                onPointerUp={(e) => {
                  setPointerDown(false);
                  emitLaser(e, false);
                }}
                onPointerCancel={(e) => {
                  setPointerDown(false);
                  emitLaser(e, false);
                }}
                className={`relative w-full mx-auto rounded-xl overflow-hidden border-2 border-slate-900 bg-slate-950 select-none touch-none cursor-crosshair shadow-lg ${
                  previewRatio < 0.85 ? 'max-w-[340px]' : previewRatio < 1.15 ? 'max-w-[420px]' : ''
                }`}
                style={{ aspectRatio: `${previewRatio}` }}
              >
                <img
                  src={slide.imageUrl}
                  alt={slide.shortTitle.ml}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                    isCover ? 'opacity-82' : 'opacity-30'
                  }`}
                />
                <div
                  className={`absolute inset-0 pointer-events-none ${
                    isCover
                      ? 'bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/45'
                      : 'bg-gradient-to-r from-slate-950/94 via-slate-950/86 to-slate-950/78'
                  }`}
                />

                {/* Full Miniature Landscape Slide Content mirroring Main TV */}
                {isCover ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 pointer-events-none">
                    <div className="p-4 rounded-2xl bg-slate-950/78 border border-white/25 max-w-[85%]">
                      {slide.visualType === 'cover-start' && (
                        <div className="font-ml text-[10px] sm:text-xs text-amber-200 mb-1">
                          ഗോളീയ ത്രികോണമിതി
                        </div>
                      )}
                      <div className="font-ml text-lg sm:text-2xl font-bold text-white leading-snug">
                        {slide.title.ml}
                      </div>
                      <div className="font-ml text-[10px] sm:text-xs text-white/85 mt-1.5 leading-relaxed">
                        {slide.lead.ml}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    className={`absolute inset-0 p-3 sm:p-4 pointer-events-none overflow-hidden ${
                      isStackedPreview
                        ? 'flex flex-col gap-2'
                        : 'grid grid-cols-12 gap-2.5 items-center'
                    }`}
                  >
                    <div className={`${isStackedPreview ? 'shrink-0' : 'col-span-6'} flex flex-col gap-1 min-w-0`}>
                      <div className="font-ml text-[10px] font-bold text-amber-300">{chapterMl}</div>
                      <div className="font-ml text-xs sm:text-sm font-bold text-white leading-tight line-clamp-2">
                        {slide.title.ml}
                      </div>
                      <div className="flex flex-col gap-1 mt-0.5">
                        {slide.bullets.slice(0, 4).map((b, idx) => (
                          <div
                            key={b.id}
                            className={`px-2 py-0.5 rounded-md border text-[8px] sm:text-[9px] font-ml flex items-center justify-between gap-1 ${
                              idx === state.focusStep
                                ? 'bg-slate-900 border-amber-300/80 text-white font-semibold'
                                : 'bg-slate-950/70 border-white/15 text-white/80'
                            }`}
                          >
                            <span className="truncate">{b.label.ml}</span>
                            {b.metric && (
                              <span className="font-mono-num text-amber-200 shrink-0">{b.metric}</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div
                      className={`rounded-lg overflow-hidden border border-white/25 bg-slate-950 ${
                        isStackedPreview ? 'flex-1 min-h-0 w-full' : 'col-span-6 h-full max-h-[86%]'
                      }`}
                    >
                      <img
                        src={slide.imageUrl}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                )}

                {/* Live Red Laser Dot echoed under finger on Phone */}
                {laserDot && (
                  <div
                    className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full bg-red-500/35 border-2 border-white shadow-[0_0_22px_rgba(239,68,68,1)] pointer-events-none flex items-center justify-center z-20"
                    style={{ left: `${laserDot.x * 100}%`, top: `${laserDot.y * 100}%` }}
                  >
                    <div className="w-2 h-2 rounded-full bg-white" />
                  </div>
                )}
              </div>

              <div className="font-ml text-[11px] text-slate-600 text-center">
                {laserMode
                  ? 'സ്ലൈഡിന് മുകളിൽ വിരൽ തൊട്ട് നീക്കിയാൽ ടിവിയിൽ തത്സമയം ലേസർ തെളിയും'
                  : 'ലേസർ ഓഫാണ് — ഓൺ ചെയ്യാൻ മുകളിലെ ബട്ടൺ അമർത്തുക'}
              </div>

              {/* Direct Point Controls right under the Laser Pad */}
              {slide.bullets.length > 0 && (
                <div className="pt-2.5 border-t border-slate-200/90 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-ml text-xs font-bold text-slate-800">
                      പോയിന്റ് മാറ്റാൻ
                    </span>
                    <span className="font-mono-num text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-md">
                      {Math.min(state.focusStep + 1, slide.bullets.length)} / {slide.bullets.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={state.focusStep <= 0}
                      onClick={() => onPatch({ focusStep: Math.max(0, state.focusStep - 1) })}
                      className="min-h-[46px] rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-45 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm font-ml font-bold text-slate-800 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4" />
                      മുമ്പത്തെ പോയിന്റ്
                    </button>
                    <button
                      type="button"
                      disabled={state.focusStep >= slide.bullets.length - 1}
                      onClick={() =>
                        onPatch({
                          focusStep: Math.min(slide.bullets.length - 1, state.focusStep + 1),
                        })
                      }
                      className="min-h-[46px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-45 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 text-xs sm:text-sm font-ml font-bold text-slate-950 shadow-sm cursor-pointer disabled:cursor-not-allowed"
                    >
                      അടുത്ത പോയിന്റ്
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    {slide.bullets.map((b, idx) => {
                      const active = idx === state.focusStep;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => onPatch({ focusStep: idx })}
                          className={`px-2.5 py-2 rounded-lg border text-left transition-all flex items-center gap-2 cursor-pointer active:scale-[0.98] ${
                            active
                              ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                              : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-400'
                          }`}
                        >
                          <span
                            className={`font-mono-num text-[11px] font-bold w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                              active ? 'bg-amber-400 text-slate-950' : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            {idx + 1}
                          </span>
                          <span className="font-ml text-[11px] font-semibold leading-tight truncate">
                            {b.label.ml}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Big Ergonomic Prev / Next Slide Buttons */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => onPatch({ slideIndex: Math.max(0, state.slideIndex - 1), focusStep: 0 })}
                className="min-h-[64px] rounded-2xl bg-white border border-slate-300 hover:border-slate-500 shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-base font-ml font-bold text-slate-900 cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
                മുമ്പത്തേത്
              </button>
              <button
                type="button"
                onClick={() =>
                  onPatch({ slideIndex: Math.min(SLIDES.length - 1, state.slideIndex + 1), focusStep: 0 })
                }
                className="min-h-[64px] rounded-2xl bg-slate-900 hover:bg-slate-800 shadow-md active:scale-[0.98] transition-all flex items-center justify-center gap-2 text-base font-ml font-bold text-white cursor-pointer"
              >
                അടുത്തത്
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Exact PDF Malayalam Script Card */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 sm:p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-ml font-bold text-sky-700">
                  ഈ സ്ലൈഡിന്റെ മുഴുവൻ വാക്കുകൾ
                </span>
                <span className="font-mono-num text-xs text-slate-500">
                  {state.slideIndex + 1} / {SLIDES.length}
                </span>
              </div>
              <p className="font-ml text-sm sm:text-base text-slate-800 leading-relaxed">
                {slide.speakerNote.ml}
              </p>
              <div className="pt-2.5 border-t border-slate-200 text-xs font-ml text-slate-600 flex items-center justify-between gap-2">
                {nextSlide ? (
                  <span>
                    അടുത്തത്:{' '}
                    <strong className="text-slate-900 font-semibold">{nextSlide.title.ml}</strong>
                  </span>
                ) : (
                  <span className="text-emerald-700 font-semibold">അവസാന സ്ലൈഡ്</span>
                )}
              </div>
            </div>

            {/* Transition & Blackout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-white border border-slate-200 p-3 shadow-sm">
                <div className="text-[11px] font-ml font-semibold text-slate-500 mb-2">ആനിമേഷൻ</div>
                <div className="grid grid-cols-4 gap-1">
                  {TRANSITION_LABELS.map(([tr, label]) => (
                    <button
                      key={tr}
                      type="button"
                      onClick={() => onPatch({ transition: tr })}
                      className={`min-h-[42px] rounded-lg text-[10px] font-ml font-semibold transition-colors cursor-pointer ${
                        state.transition === tr
                          ? 'bg-slate-900 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onPatch({ blackout: !state.blackout })}
                className={`rounded-2xl p-3 text-xs font-ml font-semibold border flex items-center justify-center gap-2 cursor-pointer min-h-[70px] ${
                  state.blackout
                    ? 'bg-rose-600 border-rose-700 text-white'
                    : 'bg-white border-slate-200 text-slate-800 hover:border-slate-400 shadow-sm'
                }`}
              >
                <EyeOff className="w-4 h-4" />
                {state.blackout ? 'സ്ക്രീൻ തെളിക്കുക' : 'സ്ക്രീൻ കറുപ്പിക്കുക'}
              </button>
            </div>

            {/* Select Slide Photo Grid */}
            <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-ml font-bold text-slate-800">സ്ലൈഡ് തിരഞ്ഞെടുക്കുക</h2>
                <span className="text-xs font-ml text-slate-500">ടിവിയിലേക്ക് നേരിട്ട് മാറ്റാം</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {SLIDES.map((s, idx) => {
                  const isCurr = idx === state.slideIndex;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onPatch({ slideIndex: idx, focusStep: 0, mode: 'stage' })}
                      className={`relative overflow-hidden text-left p-3 rounded-xl border transition-all cursor-pointer min-h-[88px] flex flex-col justify-end ${
                        isCurr
                          ? 'border-amber-400 ring-2 ring-amber-400/60 shadow-lg scale-[1.02]'
                          : 'border-slate-200 hover:border-slate-400 shadow-sm'
                      }`}
                    >
                      <img
                        src={s.imageUrl}
                        alt={s.shortTitle.ml}
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/92 via-slate-950/50 to-slate-950/20" />
                      <div className="relative z-10">
                        <div className={`font-ml text-[10px] font-bold ${isCurr ? 'text-amber-300' : 'text-white/80'}`}>
                          {MALAYALAM_CHAPTER[s.chapter] ?? s.chapter}
                        </div>
                        <div className="font-ml text-xs font-bold mt-0.5 leading-snug text-white line-clamp-1">
                          {s.shortTitle.ml}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: QR Pairing Card */}
          {!isStandaloneMobileRemote && (
            <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 shadow-sm p-6 flex flex-col gap-4 lg:sticky lg:top-16">
              <div className="flex items-center gap-2 text-sm font-ml font-bold text-slate-900">
                <QrCode className="w-4 h-4 text-emerald-700" />
                ഫോൺ കണക്റ്റ് ചെയ്യുക
              </div>

              <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl self-center">
                {qrDataUrl ? (
                  <img
                    src={qrDataUrl}
                    alt={`റൂം ${roomId} QR കോഡ്`}
                    className="w-44 h-44 block rounded-lg"
                  />
                ) : (
                  <div className="w-44 h-44 flex items-center justify-center text-slate-500 text-xs font-ml">
                    QR തയ്യാറാക്കുന്നു...
                  </div>
                )}
              </div>

              <p className="font-ml text-xs text-slate-600 leading-relaxed text-center">
                ഫോൺ ക്യാമറയിൽ ഈ QR കോഡ് സ്കാൻ ചെയ്താൽ മുഴുവൻ സ്ലൈഡും ലേസർ കൺട്രോളും ഫോണിൽ തുറക്കാം.
              </p>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={remoteUrl}
                  className="flex-1 min-w-0 bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-700 font-mono-num truncate"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-ml font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'കോപ്പി ചെയ്തു' : 'കോപ്പി'}
                </button>
              </div>

              <a
                href={remoteUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 px-4 rounded-xl text-xs font-ml font-bold text-white bg-emerald-600 hover:bg-emerald-700 text-center transition-colors"
              >
                ഫോൺ വ്യൂ തുറക്കുക
              </a>

              {lanUrl && (
                <div className="text-[11px] text-slate-500 font-mono-num break-all border-t border-slate-100 pt-3">
                  Wi-Fi: {lanUrl}/?view=remote&amp;room={roomId}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

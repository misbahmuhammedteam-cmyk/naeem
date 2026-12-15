import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SLIDES } from '../data/talkData';
import { SLIDE_THEMES } from '../data/slideThemes';
import type {
  CityId,
  LanguageMode,
  MapMode,
  RemoteLaserPoint,
  StageAspectRatio,
  TransitionStyle,
} from '../types/presentation';
import { getNumericAspectRatio } from '../utils/aspectRatio';
import { SlideVisuals } from './SlideVisuals';
import { RemoteLaserOverlay } from './RemoteLaserOverlay';

interface StageStorytellerProps {
  slideIndex: number;
  focusStep: number;
  lang: LanguageMode;
  selectedCity: CityId;
  mapMode: MapMode;
  transition: TransitionStyle;
  aspectRatio: StageAspectRatio;
  customRatioW: number;
  customRatioH: number;
  remoteLaser: RemoteLaserPoint | null;
  onSelectSlide: (idx: number) => void;
  onSelectFocusStep: (step: number) => void;
  onSelectCity: (city: CityId) => void;
  onChangeMapMode: (mode: MapMode) => void;
}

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

function getTransitionVariants(style: TransitionStyle) {
  switch (style) {
    case 'fade':
      return { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } };
    case 'zoom':
      return {
        initial: { opacity: 0, scale: 0.97 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 1.02 },
      };
    case 'flip':
      return {
        initial: { opacity: 0, rotateY: 12, scale: 0.98 },
        animate: { opacity: 1, rotateY: 0, scale: 1 },
        exit: { opacity: 0, rotateY: -12, scale: 0.98 },
      };
    case 'slide':
    default:
      return {
        initial: { opacity: 0, y: 18 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -14 },
      };
  }
}

export function StageStoryteller({
  slideIndex,
  focusStep,
  lang,
  selectedCity,
  mapMode,
  transition,
  aspectRatio,
  customRatioW,
  customRatioH,
  remoteLaser,
  onSelectSlide,
  onSelectFocusStep,
  onSelectCity,
  onChangeMapMode,
}: StageStorytellerProps) {
  const slide = SLIDES[slideIndex] ?? SLIDES[0];
  const theme = SLIDE_THEMES[slide.themeKey];
  const variants = getTransitionVariants(transition);
  const isCover = slide.visualType === 'cover-start' || slide.visualType === 'cover-end';
  const chapterMl = MALAYALAM_CHAPTER[slide.chapter] ?? slide.chapter;

  const targetRatio = getNumericAspectRatio(aspectRatio, customRatioW, customRatioH);
  const isStacked = targetRatio !== null && targetRatio < 1.15;

  const containerRef = useRef<HTMLDivElement | null>(null);
  const [frameBox, setFrameBox] = useState<{ w: number; h: number } | null>(null);

  useEffect(() => {
    if (targetRatio === null) {
      setFrameBox(null);
      return;
    }
    const el = containerRef.current;
    if (!el) return;

    const compute = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      let w = rect.width;
      let h = w / targetRatio;
      if (h > rect.height) {
        h = rect.height;
        w = h * targetRatio;
      }
      setFrameBox({ w: Math.floor(w), h: Math.floor(h) });
    };

    compute();
    let rafId = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(compute);
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [targetRatio]);

  return (
    <div className="flex-1 w-full h-full min-h-0 bg-black flex flex-col overflow-hidden">
      {/* Stage Viewport respecting user-selected ratio on solid pure-black surround */}
      <div
        ref={containerRef}
        className="flex-1 min-h-0 w-full relative overflow-hidden flex items-center justify-center bg-black perspective-1200"
      >
        <div
          className={
            targetRatio === null
              ? 'w-full h-full relative overflow-hidden'
              : 'relative overflow-hidden shadow-2xl border border-white/12'
          }
          style={
            targetRatio !== null && frameBox
              ? { width: `${frameBox.w}px`, height: `${frameBox.h}px` }
              : undefined
          }
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={slide.id}
              initial={variants.initial}
              animate={variants.animate}
              exit={variants.exit}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className={`w-full h-full relative overflow-hidden bg-slate-950 flex flex-col ${
                isStacked ? 'px-5 py-5' : 'px-6 sm:px-10 lg:px-12 py-5 sm:py-6'
              }`}
            >
              {/* Pixel-exact Remote Laser Pointer Overlay aligned to the active slide frame */}
              <RemoteLaserOverlay remoteLaser={remoteLaser} />

              {/* Full-bleed crisp background photograph (zero blur) */}
              <img
                src={slide.imageUrl}
                alt={slide.imageAlt}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
                  isCover ? 'opacity-82' : 'opacity-26'
                }`}
              />
              <div
                className={`absolute inset-0 pointer-events-none ${
                  isCover
                    ? 'bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-slate-950/45'
                    : 'bg-gradient-to-r from-slate-950/95 via-slate-950/88 to-slate-950/80'
                }`}
              />

              {/* Cover Page Layout (Opening & Closing) */}
              {isCover ? (
                <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-4">
                  <div className="max-w-3xl p-8 sm:p-12 rounded-3xl bg-slate-950/78 border border-white/20 shadow-2xl flex flex-col items-center gap-4">
                    {slide.visualType === 'cover-start' && (
                      <div className="font-ml text-xs sm:text-sm tracking-wide text-amber-200">
                        ഗോളീയ ത്രികോണമിതി
                      </div>
                    )}

                    <h1 className="font-ml text-3xl sm:text-5xl lg:text-6xl font-bold leading-[1.2] text-white">
                      {slide.title.ml}
                    </h1>

                    <div className="w-16 h-0.5 bg-amber-300 rounded-full my-1" />

                    <p className="font-ml text-sm sm:text-lg text-white/90 leading-relaxed max-w-2xl">
                      {slide.lead.ml}
                    </p>

                    {slide.visualType === 'cover-start' && (
                      <button
                        type="button"
                        onClick={() => onSelectSlide(1)}
                        className="mt-3 px-7 py-3 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-semibold font-ml text-sm sm:text-base flex items-center gap-2 transition-colors cursor-pointer shadow-lg"
                      >
                        തുടങ്ങുക
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                /* Adaptive Content Slide: Side-by-side in landscape, stacked in portrait/square */
                <div
                  className={`relative z-10 flex-1 min-h-0 overflow-hidden ${
                    isStacked
                      ? 'flex flex-col gap-3.5'
                      : 'grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-stretch'
                  }`}
                >
                  {/* Text & Focus Bullets */}
                  <div
                    className={`flex flex-col justify-center gap-2.5 min-h-0 overflow-hidden ${
                      isStacked ? 'shrink-0 max-h-[45%]' : 'lg:col-span-5'
                    }`}
                  >
                    <div className={`font-ml text-xs font-bold tracking-wide ${theme.kickerText}`}>
                      {chapterMl}
                    </div>

                    <h1
                      className={`font-ml font-bold leading-[1.2] text-white ${
                        isStacked
                          ? 'text-xl sm:text-2xl'
                          : 'text-2xl sm:text-3xl lg:text-4xl'
                      }`}
                    >
                      {slide.title.ml}
                    </h1>

                    <p className="font-ml text-xs sm:text-sm text-white/88 leading-relaxed">
                      {slide.lead.ml}
                    </p>

                    <div className="flex flex-col gap-1.5 mt-0.5 overflow-y-auto pr-1 min-h-0">
                      {slide.bullets.map((bullet, idx) => {
                        const isCurrent = focusStep === idx;
                        return (
                          <button
                            key={bullet.id}
                            type="button"
                            onClick={() => onSelectFocusStep(idx)}
                            className={`text-left px-3 py-2 sm:py-2.5 rounded-xl border transition-all flex items-start justify-between gap-3 cursor-pointer ${
                              isCurrent
                                ? 'bg-slate-900 border-amber-300/80 text-white shadow-lg'
                                : 'bg-slate-950/70 border-white/15 text-white/85 hover:bg-slate-900/85'
                            }`}
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <span
                                className={`font-mono-num text-[11px] font-bold mt-0.5 shrink-0 ${theme.kickerText}`}
                              >
                                0{idx + 1}
                              </span>
                              <div className="min-w-0">
                                <div className="font-ml text-xs sm:text-[13px] font-semibold leading-snug">
                                  {bullet.label.ml}
                                </div>
                                {isCurrent && (
                                  <div className="font-ml text-[11px] sm:text-xs text-white/90 mt-1 leading-relaxed">
                                    {bullet.detail.ml}
                                  </div>
                                )}
                              </div>
                            </div>

                            {bullet.metric && (
                              <span
                                className={`font-mono-num text-[11px] font-bold px-2 py-0.5 rounded-lg border shrink-0 whitespace-nowrap ${theme.glassMetricCard}`}
                              >
                                {bullet.metric}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Reference Drawing for Spherical Triangle slide in landscape */}
                    {slide.visualType === 'spherical-triangle' && !isStacked && (
                      <div className="hidden lg:flex items-center gap-3 mt-1 rounded-xl border border-white/15 bg-slate-950/85 p-2 overflow-hidden shrink-0">
                        <img
                          src="/src/assets/images/diagram_spherical_triangle_draw_1797334150099.jpg"
                          alt="ഉത്തരധ്രുവം, മക്ക, കേരളം എന്നിവ ചേർത്ത ഗോളീയ ത്രികോണത്തിന്റെ ചിത്രീകരണം"
                          referrerPolicy="no-referrer"
                          className="w-24 h-14 object-cover rounded-lg border border-white/15 shrink-0"
                        />
                        <div className="font-ml text-[11px] text-white/85 leading-snug">
                          <div className="font-bold text-emerald-300">ഗോളീയ ത്രികോണ ചിത്രം</div>
                          <div>ഉത്തരധ്രുവം · മക്ക · കേരളം — മൂന്ന് കോണുകളും ചേർന്നാൽ 180° ൽ കൂടുതൽ</div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Full-Size Demo / Educational Illustration */}
                  <div
                    className={`flex flex-col overflow-hidden ${
                      isStacked ? 'flex-1 min-h-0' : 'lg:col-span-7 min-h-[260px] h-full'
                    }`}
                  >
                    <div className="w-full h-full rounded-2xl overflow-hidden border border-white/20 bg-slate-950/90 shadow-2xl">
                      <SlideVisuals
                        visualType={slide.visualType}
                        selectedCity={selectedCity}
                        onSelectCity={onSelectCity}
                        mapMode={mapMode}
                        onChangeMapMode={onChangeMapMode}
                        lang={lang}
                      />
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Minimal Bottom Prev/Next Navigation Bar */}
      <div className="shrink-0 w-full bg-black border-t border-white/10 px-4 sm:px-8 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onSelectSlide(Math.max(0, slideIndex - 1))}
          disabled={slideIndex === 0}
          className="px-4 py-1.5 rounded-xl text-xs font-semibold font-ml text-white bg-slate-900 hover:bg-slate-800 border border-white/20 disabled:opacity-35 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          മുമ്പത്തേത്
        </button>

        <div className="flex items-center gap-1.5 sm:gap-2">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectSlide(idx)}
              aria-label={s.shortTitle.ml}
              className={`h-1.5 rounded-full transition-all cursor-pointer ${
                idx === slideIndex ? 'w-7 bg-amber-300' : 'w-2 bg-white/30 hover:bg-white/60'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => onSelectSlide(Math.min(SLIDES.length - 1, slideIndex + 1))}
          disabled={slideIndex === SLIDES.length - 1}
          className="px-4 py-1.5 rounded-xl text-xs font-semibold font-ml text-slate-950 bg-amber-300 hover:bg-amber-200 disabled:opacity-35 disabled:cursor-not-allowed flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          അടുത്തത്
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

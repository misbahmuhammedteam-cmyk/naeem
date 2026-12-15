import { motion } from 'motion/react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'lucide-react';
import { SLIDES } from '../data/talkData';
import type { LanguageMode } from '../types/presentation';
import { BiText } from './BiText';

interface FocusDimmerDeckProps {
  slideIndex: number;
  focusStep: number;
  lang: LanguageMode;
  onSelectSlide: (idx: number) => void;
  onSelectStep: (step: number) => void;
}

export function FocusDimmerDeck({
  slideIndex,
  focusStep,
  lang,
  onSelectSlide,
  onSelectStep,
}: FocusDimmerDeckProps) {
  const slide = SLIDES[slideIndex] ?? SLIDES[0];
  const clampedStep = Math.max(0, Math.min(slide.bullets.length - 1, focusStep));

  return (
    <div className="h-full max-w-[1040px] mx-auto px-5 sm:px-8 py-6 sm:py-10 flex flex-col justify-between gap-6">
      {/* Header dims softly to 25% so audience focuses strictly on the lit bullet */}
      <div className="transition-opacity duration-300 opacity-35 hover:opacity-100">
        <div className="flex items-center justify-between text-xs font-mono-num text-slate-400">
          <span style={{ color: slide.accent }}>{slide.chapter} · Focus Dimmer Mode</span>
          <span>
            Point {clampedStep + 1} / {slide.bullets.length}
          </span>
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-100 mt-2">
          <BiText text={slide.title} lang={lang} inline />
        </h2>
      </div>

      {/* Focused Bullet Stack: Inactive rows automatically dim to 25% opacity */}
      <div className="flex-1 flex flex-col justify-center gap-4">
        {slide.bullets.map((bullet, idx) => {
          const isLit = idx === clampedStep;
          return (
            <motion.button
              key={bullet.id}
              onClick={() => onSelectStep(idx)}
              animate={{
                opacity: isLit ? 1 : 0.25,
                scale: isLit ? 1.02 : 0.985,
              }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className={`text-left w-full p-5 sm:p-7 rounded-2xl border transition-shadow cursor-pointer ${
                isLit
                  ? 'bg-[#0F172A]/95 border-slate-600/80 shadow-[0_0_55px_rgba(229,181,92,0.12)]'
                  : 'bg-[#0A101D]/50 border-slate-800/50 hover:opacity-60'
              }`}
              style={
                isLit
                  ? {
                      borderColor: `${slide.accent}88`,
                      boxShadow: `0 0 60px ${slide.accent}20`,
                    }
                  : undefined
              }
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span
                    className="font-mono-num text-sm sm:text-base font-semibold mt-1"
                    style={{ color: isLit ? slide.accent : '#64748B' }}
                  >
                    0{idx + 1}
                  </span>
                  <div>
                    <div className="text-lg sm:text-2xl font-semibold text-slate-50 leading-snug">
                      <BiText
                        text={bullet.label}
                        lang={lang}
                        secondaryClassName="text-sm sm:text-base text-slate-300 font-normal mt-1 block"
                      />
                    </div>
                    <p className="text-sm sm:text-[16px] text-slate-300 mt-2.5 leading-relaxed max-w-2xl">
                      <BiText
                        text={bullet.detail}
                        lang={lang}
                        secondaryClassName="text-slate-400 text-[0.9em] mt-1 block"
                      />
                    </p>
                  </div>
                </div>
                {bullet.metric && (
                  <span
                    className="font-mono-num text-xl sm:text-2xl font-bold shrink-0"
                    style={{ color: slide.accent }}
                  >
                    {bullet.metric}
                  </span>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/70">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectStep(Math.max(0, clampedStep - 1))}
            disabled={clampedStep === 0}
            className="px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0E1525] border border-slate-800 text-slate-200 hover:border-slate-600 disabled:opacity-30 flex items-center gap-1"
          >
            <ChevronUp className="w-4 h-4" />
            Prev Point
          </button>
          <button
            onClick={() => onSelectStep(Math.min(slide.bullets.length - 1, clampedStep + 1))}
            disabled={clampedStep === slide.bullets.length - 1}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-[#070B14] flex items-center gap-1 disabled:opacity-30"
            style={{ backgroundColor: slide.accent }}
          >
            Next Point
            <ChevronDown className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onSelectSlide(Math.max(0, slideIndex - 1))}
            disabled={slideIndex === 0}
            className="px-3 py-2 rounded-lg text-xs text-slate-300 border border-slate-800 hover:border-slate-600 disabled:opacity-30 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Slide {Math.max(1, slideIndex)}
          </button>
          <button
            onClick={() => onSelectSlide(Math.min(SLIDES.length - 1, slideIndex + 1))}
            disabled={slideIndex === SLIDES.length - 1}
            className="px-3 py-2 rounded-lg text-xs text-slate-300 border border-slate-800 hover:border-slate-600 disabled:opacity-30 flex items-center gap-1"
          >
            Slide {Math.min(SLIDES.length, slideIndex + 2)}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

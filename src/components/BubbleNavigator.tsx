import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { SLIDES } from '../data/talkData';
import type { LanguageMode } from '../types/presentation';
import { BiText } from './BiText';

interface BubbleNavigatorProps {
  slideIndex: number;
  lang: LanguageMode;
  onJumpToSlide: (idx: number) => void;
  onOpenStage: (idx: number) => void;
}

export function BubbleNavigator({
  slideIndex,
  lang,
  onJumpToSlide,
  onOpenStage,
}: BubbleNavigatorProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const expandedSlide = expandedId !== null ? SLIDES[expandedId] : null;

  // Constellation edges connecting the 6 topic bubbles
  const links: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [2, 5],
    [0, 3],
    [3, 4],
    [4, 2],
    [4, 5],
  ];

  return (
    <div className="relative w-full h-full min-h-[560px] max-w-[1400px] mx-auto px-5 sm:px-8 py-6 flex flex-col">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        <div>
          <div className="text-xs text-[#E5B55C] font-mono-num">Topic Constellation</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 headline-balance mt-1">
            Floating Bubble Navigator
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Click any glowing bubble to zoom in, reveal sub-points, or jump freely during audience Q&amp;A.
          </p>
        </div>
        {expandedSlide && (
          <button
            onClick={() => setExpandedId(null)}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-700 bg-slate-900/80 text-slate-200 hover:border-slate-500 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            Return to Constellation
          </button>
        )}
      </div>

      {/* Interactive Constellation Field (desktop absolute + responsive fallback grid on narrow screens) */}
      <div className="relative flex-1 rounded-2xl border border-slate-800/70 bg-[#080E1B]/55 overflow-hidden">
        {/* Desktop Constellation */}
        <div className="hidden md:block relative w-full h-full min-h-[480px]">
          <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
            {links.map(([a, b]) => {
              const sa = SLIDES[a];
              const sb = SLIDES[b];
              const isHighlighted = expandedId === a || expandedId === b;
              return (
                <line
                  key={`${a}-${b}`}
                  x1={sa.bubblePos.x}
                  y1={sa.bubblePos.y}
                  x2={sb.bubblePos.x}
                  y2={sb.bubblePos.y}
                  stroke={isHighlighted ? '#E5B55C' : 'rgba(148,163,184,0.18)'}
                  strokeWidth={isHighlighted ? 0.35 : 0.2}
                  strokeDasharray={isHighlighted ? undefined : '1 1.2'}
                />
              );
            })}
          </svg>

          {SLIDES.map((s, idx) => {
            const isActive = idx === slideIndex;
            const isExpanded = expandedId === idx;
            const isDimmed = expandedId !== null && !isExpanded;
            const size = s.bubbleSize;

            return (
              <motion.button
                key={s.id}
                onClick={() => {
                  onJumpToSlide(idx);
                  setExpandedId(isExpanded ? null : idx);
                }}
                animate={{
                  opacity: isDimmed ? 0.18 : 1,
                  scale: isExpanded ? 1.18 : isDimmed ? 0.86 : 1,
                }}
                whileHover={{ scale: isExpanded ? 1.2 : 1.07 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                style={{
                  left: `${s.bubblePos.x}%`,
                  top: `${s.bubblePos.y}%`,
                  width: size,
                  height: size,
                  marginLeft: -size / 2,
                  marginTop: -size / 2,
                  boxShadow: isActive || isExpanded
                    ? `0 0 42px ${s.accent}42, inset 0 0 28px ${s.accent}24`
                    : `0 0 28px ${s.accent}22, inset 0 0 18px ${s.accent}12`,
                  borderColor: isActive || isExpanded ? s.accent : `${s.accent}66`,
                }}
                className={`absolute rounded-full border bg-[#0B1426]/85 backdrop-blur-md flex flex-col items-center justify-center p-4 text-center cursor-pointer ${
                  idx % 2 === 0 ? 'animate-float-slow' : 'animate-float-slower'
                }`}
              >
                <span className="font-mono-num text-[11px] font-semibold" style={{ color: s.accent }}>
                  0{idx + 1}
                </span>
                <span className="text-xs sm:text-[13px] font-semibold text-slate-50 leading-snug mt-1">
                  <BiText
                    text={s.shortTitle}
                    lang={lang}
                    secondaryClassName="text-[10px] text-slate-400 font-normal block mt-0.5"
                  />
                </span>
              </motion.button>
            );
          })}

          {/* Zoomed Sub-Point Popover Drawer */}
          <AnimatePresence>
            {expandedSlide && (
              <motion.div
                key={expandedSlide.id}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 16, scale: 0.96 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="absolute right-6 top-6 bottom-6 w-[380px] max-w-[44%] rounded-2xl border border-slate-700/80 bg-[#0A1120]/95 backdrop-blur-xl p-6 flex flex-col justify-between shadow-2xl"
              >
                <div className="overflow-y-auto pr-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-xs" style={{ color: expandedSlide.accent }}>
                      {expandedSlide.chapter}
                    </span>
                    <button
                      onClick={() => setExpandedId(null)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                      aria-label="Close topic details"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <h3 className="font-display text-xl font-semibold text-slate-50 mt-2 leading-snug">
                    <BiText
                      text={expandedSlide.title}
                      lang={lang}
                      secondaryClassName="text-sm text-slate-400 font-normal mt-1 block"
                    />
                  </h3>

                  <p className="text-xs sm:text-sm text-slate-300 mt-3 leading-relaxed">
                    <BiText text={expandedSlide.lead} lang={lang} />
                  </p>

                  <div className="mt-5 flex flex-col gap-2.5">
                    {expandedSlide.bullets.map((b, bi) => (
                      <motion.div
                        key={b.id}
                        initial={{ opacity: 0, x: 14 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.06 * bi }}
                        className="p-3 rounded-xl border border-slate-800 bg-[#0F172A]/80"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-100">
                            <BiText text={b.label} lang={lang} inline />
                          </span>
                          {b.metric && (
                            <span className="font-mono-num text-[11px]" style={{ color: expandedSlide.accent }}>
                              {b.metric}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          <BiText text={b.detail} lang={lang} inline />
                        </p>
                      </motion.div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => onOpenStage(expandedSlide.id)}
                  className="mt-4 w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-[#070B14] flex items-center justify-center gap-2 transition-opacity hover:opacity-90"
                  style={{ backgroundColor: expandedSlide.accent }}
                >
                  Open Interactive Stage
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile/Compact Grid Fallback */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 md:hidden">
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => onOpenStage(idx)}
              className="text-left p-5 rounded-2xl border bg-[#0B1426]/85 flex flex-col gap-2"
              style={{ borderColor: idx === slideIndex ? s.accent : 'rgba(51,65,85,0.7)' }}
            >
              <span className="font-mono-num text-xs" style={{ color: s.accent }}>
                {s.chapter}
              </span>
              <span className="text-base font-semibold text-slate-100">
                <BiText text={s.shortTitle} lang={lang} />
              </span>
              <span className="text-xs text-slate-400 line-clamp-2">{s.lead.en}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

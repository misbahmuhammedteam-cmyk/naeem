import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, RotateCw } from 'lucide-react';
import { TIMELINE_MILESTONES } from '../data/talkData';
import type { LanguageMode } from '../types/presentation';
import { BiText } from './BiText';

function CountUpStat({ target, suffix }: { target: number; suffix: string }) {
  const [val, setVal] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 650;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);

  return (
    <span className="font-mono-num">
      {val.toLocaleString()}
      {suffix}
    </span>
  );
}

interface KineticTimelineProps {
  timelineIndex: number;
  timelineFlipped: boolean;
  lang: LanguageMode;
  onSelectIndex: (idx: number) => void;
  onToggleFlip: (flipped: boolean) => void;
}

export function KineticTimeline({
  timelineIndex,
  timelineFlipped,
  lang,
  onSelectIndex,
  onToggleFlip,
}: KineticTimelineProps) {
  const milestone = TIMELINE_MILESTONES[timelineIndex] ?? TIMELINE_MILESTONES[0];
  const progressPct = (timelineIndex / (TIMELINE_MILESTONES.length - 1)) * 100;

  return (
    <div className="h-full max-w-[1280px] mx-auto px-5 sm:px-8 py-6 flex flex-col justify-between gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-[#22D3EE] font-mono-num">Historical Deep-Dive</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 mt-1 headline-balance">
            Kinetic Timeline of Qibla Mathematics
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Advance along the glowing beam and flip any milestone card to inspect the underlying formula.
          </p>
        </div>

        <button
          onClick={() => onToggleFlip(!timelineFlipped)}
          className="px-4 py-2 rounded-lg text-xs font-medium bg-[#0E1525] border border-slate-700 hover:border-[#E5B55C] text-slate-100 flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCw className="w-3.5 h-3.5 text-[#E5B55C]" />
          {timelineFlipped ? 'Show Historical Story' : 'Flip for Math & Stat'}
        </button>
      </div>

      {/* Center 3D Flip Card */}
      <div className="flex-1 flex items-center justify-center min-h-[300px]">
        <div
          className="w-full max-w-[780px] h-[310px] sm:h-[340px] perspective-1200 cursor-pointer"
          onClick={() => onToggleFlip(!timelineFlipped)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggleFlip(!timelineFlipped);
            }
          }}
        >
          <motion.div
            key={milestone.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1, rotateY: timelineFlipped ? 180 : 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full h-full preserve-3d"
          >
            {/* Front Face: Story */}
            <div className="absolute inset-0 backface-hidden rounded-2xl border border-slate-700/80 bg-gradient-to-br from-[#0F192D] to-[#0A101D] p-7 sm:p-9 flex flex-col justify-between shadow-2xl">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono-num text-[#E5B55C] text-sm font-semibold">{milestone.year}</span>
                <span>{milestone.location}</span>
              </div>

              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 leading-tight headline-balance">
                  <BiText
                    text={milestone.title}
                    lang={lang}
                    secondaryClassName="text-base sm:text-lg text-slate-400 font-normal mt-1.5 block"
                  />
                </h3>
                <p className="text-sm sm:text-base text-slate-300 mt-4 leading-relaxed max-w-2xl">
                  <BiText text={milestone.summary} lang={lang} />
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-800/80">
                <span className="font-mono-num">
                  Milestone {timelineIndex + 1} of {TIMELINE_MILESTONES.length}
                </span>
                <span className="text-[#22D3EE] flex items-center gap-1.5">
                  Click card to flip <RotateCw className="w-3 h-3" />
                </span>
              </div>
            </div>

            {/* Back Face: Math Formula + Count-Up Stat */}
            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border border-[#E5B55C]/50 bg-gradient-to-br from-[#141E30] to-[#090F1B] p-7 sm:p-9 flex flex-col justify-between shadow-2xl">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#E5B55C] font-medium">
                  <BiText text={milestone.mathBack.heading} lang={lang} inline />
                </span>
                <span className="font-mono-num text-slate-400">{milestone.year}</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-8">
                  <div className="font-mono-num text-lg sm:text-2xl text-cyan-200 bg-[#070B14] border border-slate-800 rounded-xl px-4 py-4 overflow-x-auto">
                    {milestone.mathBack.formula}
                  </div>
                  <p className="text-sm text-slate-300 mt-3 leading-relaxed">
                    <BiText text={milestone.mathBack.explanation} lang={lang} />
                  </p>
                </div>

                <div className="sm:col-span-4 text-center sm:border-l sm:border-slate-800 sm:pl-5">
                  <div className="text-3xl sm:text-4xl font-bold text-[#E5B55C]">
                    <CountUpStat
                      key={`${milestone.id}-${timelineFlipped}`}
                      target={milestone.mathBack.statValue}
                      suffix={milestone.mathBack.statSuffix}
                    />
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{milestone.mathBack.statLabel}</div>
                </div>
              </div>

              <div className="text-xs text-slate-400 text-right pt-2 border-t border-slate-800/80">
                Click card to return to narrative
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Horizontal Glowing Timeline Track */}
      <div className="flex flex-col gap-4">
        <div className="relative pt-4 pb-2 px-2">
          <div className="h-1 bg-slate-800 rounded-full relative overflow-hidden">
            <motion.div
              className="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-[#E5B55C] via-[#22D3EE] to-[#34D399]"
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              style={{ boxShadow: '0 0 18px rgba(34,211,238,0.8)' }}
            />
          </div>

          <div className="grid grid-cols-6 gap-2 mt-3">
            {TIMELINE_MILESTONES.map((m, idx) => {
              const isCurrent = idx === timelineIndex;
              const isPast = idx < timelineIndex;
              return (
                <button
                  key={m.id}
                  onClick={() => {
                    onSelectIndex(idx);
                    onToggleFlip(false);
                  }}
                  className="text-center flex flex-col items-center gap-1 group cursor-pointer"
                >
                  <span
                    className={`w-3.5 h-3.5 -mt-[21px] rounded-full border-2 transition-transform ${
                      isCurrent
                        ? 'bg-[#22D3EE] border-white scale-125 shadow-[0_0_16px_rgba(34,211,238,0.9)]'
                        : isPast
                        ? 'bg-[#E5B55C] border-[#E5B55C]'
                        : 'bg-[#0B1220] border-slate-600 group-hover:border-slate-300'
                    }`}
                  />
                  <span
                    className={`font-mono-num text-[11px] sm:text-xs font-semibold ${
                      isCurrent ? 'text-[#22D3EE]' : isPast ? 'text-slate-200' : 'text-slate-500'
                    }`}
                  >
                    {m.year}
                  </span>
                  <span className="hidden sm:block text-[11px] text-slate-400 truncate max-w-full">
                    {m.location}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-800/70">
          <button
            onClick={() => {
              onSelectIndex(Math.max(0, timelineIndex - 1));
              onToggleFlip(false);
            }}
            disabled={timelineIndex === 0}
            className="px-4 py-2 rounded-lg text-xs font-medium text-slate-200 bg-[#0E1525] border border-slate-800 hover:border-slate-600 disabled:opacity-35 flex items-center gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous Era
          </button>
          <button
            onClick={() => {
              onSelectIndex(Math.min(TIMELINE_MILESTONES.length - 1, timelineIndex + 1));
              onToggleFlip(false);
            }}
            disabled={timelineIndex === TIMELINE_MILESTONES.length - 1}
            className="px-4 py-2 rounded-lg text-xs font-medium text-[#070B14] bg-[#22D3EE] hover:bg-[#5ce1f7] disabled:opacity-35 flex items-center gap-1.5"
          >
            Next Era
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

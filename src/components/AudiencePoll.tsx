import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Heart, Lightbulb, PartyPopper, RotateCcw, Sparkles } from 'lucide-react';
import { POLLS } from '../data/talkData';
import type { LanguageMode, ReactionKind } from '../types/presentation';
import { BiText } from './BiText';

interface AudiencePollProps {
  activePollIndex: number;
  pollVotes: number[][];
  pollRevealed: boolean;
  lang: LanguageMode;
  onSelectPoll: (idx: number) => void;
  onVote: (pollIndex: number, optionIndex: number) => void;
  onToggleReveal: (revealed: boolean) => void;
  onResetPoll: (pollIndex: number) => void;
  onTriggerReaction: (kind: ReactionKind) => void;
}

export function AudiencePoll({
  activePollIndex,
  pollVotes,
  pollRevealed,
  lang,
  onSelectPoll,
  onVote,
  onToggleReveal,
  onResetPoll,
  onTriggerReaction,
}: AudiencePollProps) {
  const poll = POLLS[activePollIndex] ?? POLLS[0];
  const votes = pollVotes[activePollIndex] ?? poll.options.map(() => 0);
  const totalVotes = votes.reduce((a, b) => a + b, 0);
  const confettiRef = useRef<HTMLCanvasElement | null>(null);

  // Celebratory particle burst when revealing the correct answer!
  useEffect(() => {
    if (!pollRevealed) return;
    const canvas = confettiRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(rect.width * dpr));
    canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#E5B55C', '#34D399', '#22D3EE', '#A78BFA', '#FDE68A'];
    const particles = Array.from({ length: 68 }, () => ({
      x: rect.width * 0.5,
      y: rect.height * 0.4,
      vx: (Math.random() - 0.5) * 10,
      vy: -Math.random() * 8 - 2,
      size: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
      rot: Math.random() * Math.PI * 2,
    }));

    let raf = 0;
    const tick = () => {
      ctx.clearRect(0, 0, rect.width, rect.height);
      let alive = false;
      for (const p of particles) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.2;
        p.life -= 0.015;
        p.rot += 0.1;
        ctx.save();
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
        ctx.restore();
      }
      if (alive) raf = requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, rect.width, rect.height);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [pollRevealed, activePollIndex]);

  return (
    <div className="relative h-full max-w-[1100px] mx-auto px-5 sm:px-8 py-6 flex flex-col justify-between gap-6">
      <canvas ref={confettiRef} className="absolute inset-0 w-full h-full pointer-events-none z-20" />

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs text-emerald-400 font-mono-num">Live Audience Poll · Synced with Remote</div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-50 mt-1 headline-balance">
            <BiText
              text={poll.question}
              lang={lang}
              secondaryClassName="text-base sm:text-lg text-slate-400 font-normal mt-1.5 block"
            />
          </h2>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#0B1220] border border-slate-800 rounded-lg">
          {POLLS.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => onSelectPoll(idx)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                idx === activePollIndex ? 'bg-[#E5B55C] text-[#070B14]' : 'text-slate-400 hover:text-white'
              }`}
            >
              Poll {idx + 1}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Bars & Option Triggers */}
      <div className="flex-1 flex flex-col justify-center gap-3.5">
        {poll.options.map((opt, idx) => {
          const count = votes[idx] ?? 0;
          const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
          const highlightCorrect = pollRevealed && opt.isCorrect;

          return (
            <button
              key={idx}
              onClick={() => onVote(activePollIndex, idx)}
              className={`relative overflow-hidden text-left p-4 sm:p-5 rounded-xl border transition-all group cursor-pointer ${
                highlightCorrect
                  ? 'border-emerald-400 bg-emerald-500/10'
                  : 'border-slate-800 bg-[#0B1220]/80 hover:border-slate-600'
              }`}
            >
              {/* Animated rising percentage bar */}
              <motion.div
                className={`absolute inset-y-0 left-0 pointer-events-none ${
                  highlightCorrect ? 'bg-emerald-500/25' : 'bg-[#22D3EE]/15'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              />

              <div className="relative z-10 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono-num text-xs w-6 h-6 rounded-md bg-slate-900 border border-slate-700 flex items-center justify-center text-slate-300 shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="text-sm sm:text-base font-medium text-slate-100">
                    <BiText text={opt.label} lang={lang} inline />
                  </span>
                  {highlightCorrect && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  )}
                </div>

                <div className="font-mono-num text-right shrink-0">
                  <span className={`text-lg font-bold ${highlightCorrect ? 'text-emerald-300' : 'text-slate-100'}`}>
                    {pct}%
                  </span>
                  <span className="text-xs text-slate-400 ml-2">{count}</span>
                </div>
              </div>
            </button>
          );
        })}

        {pollRevealed && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 p-4 rounded-xl border border-emerald-500/40 bg-emerald-500/10 text-sm text-emerald-100"
          >
            <BiText text={poll.explanation} lang={lang} />
          </motion.div>
        )}
      </div>

      {/* Footer Actions & Live Reaction Triggers */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800/70">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              const next = !pollRevealed;
              onToggleReveal(next);
              if (next) onTriggerReaction('applause');
            }}
            className="px-4 py-2 rounded-lg text-xs font-semibold text-[#070B14] bg-emerald-400 hover:bg-emerald-300 transition-colors whitespace-nowrap shrink-0"
          >
            {pollRevealed ? 'Hide Answer' : 'Reveal Answer'}
          </button>
          <button
            onClick={() => onResetPoll(activePollIndex)}
            className="px-3.5 py-2 rounded-lg text-xs font-medium text-slate-300 bg-[#0E1525] border border-slate-800 hover:border-slate-600 flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset ({totalVotes})
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-500 mr-1 hidden sm:inline">Reactions:</span>
          {(
            [
              ['applause', PartyPopper, 'Applause'],
              ['mindblown', Sparkles, 'Whoa'],
              ['idea', Lightbulb, 'Aha!'],
              ['heart', Heart, 'Love'],
            ] as const
          ).map(([kind, Icon, label]) => (
            <button
              key={kind}
              onClick={() => onTriggerReaction(kind)}
              className="px-2.5 py-2 rounded-lg text-xs text-slate-200 bg-[#0E1525] border border-slate-800 hover:border-[#E5B55C]/60 flex items-center gap-1 transition-transform active:scale-95"
              title={label}
            >
              <Icon className="w-3.5 h-3.5 text-[#E5B55C]" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

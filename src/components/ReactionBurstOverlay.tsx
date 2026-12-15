import { AnimatePresence, motion } from 'motion/react';
import { Heart, Lightbulb, PartyPopper, Sparkles } from 'lucide-react';
import type { ReactionEvent, ReactionKind } from '../types/presentation';

const REACTION_MAP: Record<ReactionKind, { icon: typeof Heart; color: string }> = {
  applause: { icon: PartyPopper, color: '#E5B55C' },
  mindblown: { icon: Sparkles, color: '#22D3EE' },
  idea: { icon: Lightbulb, color: '#FDE68A' },
  heart: { icon: Heart, color: '#FB7185' },
};

export function ReactionBurstOverlay({ reactions }: { reactions: ReactionEvent[] }) {
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {reactions.map((r, i) => {
          const meta = REACTION_MAP[r.kind];
          const Icon = meta.icon;
          const xPct = 68 + ((i * 11) % 24);
          return (
            <motion.div
              key={r.id}
              initial={{ opacity: 0, y: 0, scale: 0.6 }}
              animate={{ opacity: [0, 1, 1, 0], y: -260, scale: [0.6, 1.25, 1, 0.9] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.9, ease: [0.16, 1, 0.3, 1] }}
              style={{ left: `${xPct}%`, bottom: '12%' }}
              className="absolute p-3 rounded-full bg-[#0B1220]/90 border border-slate-700/80 shadow-xl"
            >
              <Icon className="w-6 h-6" style={{ color: meta.color }} />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

import type { SlideThemeKey } from '../types/presentation';

export interface SlideThemeConfig {
  stageBg: string;
  outerTint: string;
  kickerText: string;
  progressFill: string;
  glassMetricCard: string;
  remoteCardTint: string;
  remoteTextAccent: string;
  activeBorder: string;
  pptxBgHex: string;
  pptxAccentHex: string;
  pptxSubTextHex: string;
}

export const SLIDE_THEMES: Record<SlideThemeKey, SlideThemeConfig> = {
  oceanAmber: {
    stageBg: 'bg-gradient-to-br from-slate-900 via-blue-950 to-amber-950',
    outerTint: 'bg-gradient-to-br from-amber-50 via-slate-50 to-sky-50',
    kickerText: 'text-amber-300',
    progressFill: 'bg-gradient-to-r from-amber-300 via-yellow-200 to-sky-300',
    glassMetricCard: 'bg-amber-400/15 border-amber-200/30 text-amber-100',
    remoteCardTint: 'bg-amber-50/90 border-amber-200 hover:border-amber-400',
    remoteTextAccent: 'text-amber-700',
    activeBorder: 'border-amber-300/70',
    pptxBgHex: '0F172A',
    pptxAccentHex: 'FCD34D',
    pptxSubTextHex: 'CBD5E1',
  },
  sapphireCyan: {
    stageBg: 'bg-gradient-to-br from-blue-950 via-indigo-950 to-cyan-950',
    outerTint: 'bg-gradient-to-br from-sky-50 via-blue-50 to-cyan-50',
    kickerText: 'text-cyan-300',
    progressFill: 'bg-gradient-to-r from-cyan-300 via-sky-200 to-amber-200',
    glassMetricCard: 'bg-cyan-400/15 border-cyan-200/30 text-cyan-100',
    remoteCardTint: 'bg-sky-50/90 border-sky-200 hover:border-sky-400',
    remoteTextAccent: 'text-sky-700',
    activeBorder: 'border-cyan-300/70',
    pptxBgHex: '1E3A8A',
    pptxAccentHex: '67E8F9',
    pptxSubTextHex: 'E0F2FE',
  },
  amberSunset: {
    stageBg: 'bg-gradient-to-br from-amber-950 via-orange-950 to-slate-950',
    outerTint: 'bg-gradient-to-br from-orange-50 via-amber-50 to-rose-50',
    kickerText: 'text-amber-200',
    progressFill: 'bg-gradient-to-r from-amber-300 via-orange-300 to-rose-300',
    glassMetricCard: 'bg-orange-400/15 border-orange-200/30 text-orange-100',
    remoteCardTint: 'bg-orange-50/90 border-orange-200 hover:border-orange-400',
    remoteTextAccent: 'text-orange-700',
    activeBorder: 'border-amber-300/70',
    pptxBgHex: '78350F',
    pptxAccentHex: 'FDE68A',
    pptxSubTextHex: 'FFEDD5',
  },
  emeraldTeal: {
    stageBg: 'bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-950',
    outerTint: 'bg-gradient-to-br from-emerald-50 via-teal-50 to-lime-50',
    kickerText: 'text-lime-200',
    progressFill: 'bg-gradient-to-r from-lime-300 via-emerald-300 to-cyan-300',
    glassMetricCard: 'bg-emerald-400/15 border-emerald-200/30 text-emerald-100',
    remoteCardTint: 'bg-emerald-50/90 border-emerald-200 hover:border-emerald-400',
    remoteTextAccent: 'text-emerald-700',
    activeBorder: 'border-emerald-300/70',
    pptxBgHex: '064E3B',
    pptxAccentHex: 'A7F3D0',
    pptxSubTextHex: 'ECFDF5',
  },
  royalViolet: {
    stageBg: 'bg-gradient-to-br from-indigo-950 via-violet-950 to-slate-950',
    outerTint: 'bg-gradient-to-br from-violet-50 via-indigo-50 to-slate-50',
    kickerText: 'text-violet-200',
    progressFill: 'bg-gradient-to-r from-violet-300 via-fuchsia-200 to-amber-200',
    glassMetricCard: 'bg-violet-400/15 border-violet-200/30 text-violet-100',
    remoteCardTint: 'bg-violet-50/90 border-violet-200 hover:border-violet-400',
    remoteTextAccent: 'text-violet-700',
    activeBorder: 'border-violet-300/70',
    pptxBgHex: '312E81',
    pptxAccentHex: 'DDD6FE',
    pptxSubTextHex: 'EDE9FE',
  },
  skyIndigo: {
    stageBg: 'bg-gradient-to-br from-sky-950 via-slate-900 to-blue-950',
    outerTint: 'bg-gradient-to-br from-cyan-50 via-slate-50 to-indigo-50',
    kickerText: 'text-sky-200',
    progressFill: 'bg-gradient-to-r from-sky-300 via-cyan-200 to-emerald-300',
    glassMetricCard: 'bg-sky-400/15 border-sky-200/30 text-sky-100',
    remoteCardTint: 'bg-cyan-50/90 border-cyan-200 hover:border-cyan-400',
    remoteTextAccent: 'text-cyan-700',
    activeBorder: 'border-sky-300/70',
    pptxBgHex: '0C4A6E',
    pptxAccentHex: '7DD3FC',
    pptxSubTextHex: 'E0F2FE',
  },
};

import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Compass, Maximize2, Smartphone, Tv } from 'lucide-react';
import type { StageAspectRatio } from '../types/presentation';
import {
  RATIO_PRESETS,
  clampRatioDim,
  getNumericAspectRatio,
  getRatioDisplayLabel,
} from '../utils/aspectRatio';
import { PWAInstallButton } from './PWAInstallButton';

interface LauncherScreenProps {
  connectedClients: number;
  roomId: string;
  aspectRatio: StageAspectRatio;
  customRatioW: number;
  customRatioH: number;
  onChangeRatio: (ratio: StageAspectRatio, customW?: number, customH?: number) => void;
  onOpenTv: () => void;
  onOpenRemote: () => void;
  offlineReady?: boolean;
  isOnline?: boolean;
}

export function LauncherScreen({
  connectedClients,
  roomId,
  aspectRatio,
  customRatioW,
  customRatioH,
  onChangeRatio,
  onOpenTv,
  onOpenRemote,
  offlineReady = false,
  isOnline = true,
}: LauncherScreenProps) {
  const numericRatio = getNumericAspectRatio(aspectRatio, customRatioW, customRatioH);
  const previewRatio = numericRatio ?? 16 / 9;
  const maxBoxW = 54;
  const maxBoxH = 34;
  let previewW = maxBoxW;
  let previewH = maxBoxW / previewRatio;
  if (previewH > maxBoxH) {
    previewH = maxBoxH;
    previewW = maxBoxH * previewRatio;
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden flex flex-col justify-between px-5 sm:px-10 py-6 sm:py-9 text-white bg-slate-950">
      <img
        src="/src/assets/images/slide_ocean_dhow_1797267279919.jpg"
        alt="ഇന്ത്യൻ മഹാസമുദ്രത്തിലെ സൂര്യാസ്തമയ കപ്പൽ"
        referrerPolicy="no-referrer"
        className="fixed inset-0 w-full h-full object-cover scale-105"
      />
      <div className="fixed inset-0 bg-gradient-to-br from-slate-950/78 via-blue-950/58 to-amber-950/55 backdrop-blur-[3px]" />

      {/* Glass Header */}
      <header className="relative z-10 max-w-[1160px] w-full mx-auto flex items-center justify-between gap-4 glass-panel rounded-2xl px-5 py-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-300/20 border border-amber-200/40 flex items-center justify-center backdrop-blur-md">
            <Compass className="w-5 h-5 text-amber-200" />
          </div>
          <span className="font-ml text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0">
            നടുക്കടലിലെ ചോദ്യം
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <span className="hidden lg:inline font-mono-num text-xs text-white/80">
            {!isOnline ? 'ഓഫ്‌ലൈൻ' : `${roomId} · ${connectedClients} കണക്റ്റഡ്`}
          </span>
          <PWAInstallButton variant="accent" compact />
        </div>
      </header>

      {/* 2-Role Selection Cards + User-Configurable Screen Ratio */}
      <main className="relative z-10 max-w-[1160px] w-full mx-auto my-auto py-7 flex flex-col gap-7">
        <div className="max-w-2xl">
          <div className="font-ml text-xs text-amber-200 mb-2">
            ഗോളീയ ത്രികോണമിതി പ്രസന്റേഷൻ
          </div>
          <h1 className="font-ml text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.15] text-white drop-shadow-sm">
            നടുക്കടലിലെ ചോദ്യം
          </h1>
          <p className="font-ml text-sm sm:text-base text-white/85 mt-3 leading-relaxed">
            തുടങ്ങാൻ താഴെയുള്ള രണ്ട് ഓപ്ഷനുകളിൽ ഒന്ന് തിരഞ്ഞെടുക്കുക.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.99 }}
            onClick={onOpenTv}
            className="group text-left rounded-3xl bg-white/12 hover:bg-white/18 backdrop-blur-2xl border border-white/30 hover:border-amber-200/80 p-7 sm:p-9 glass-frame-prism transition-all cursor-pointer flex flex-col justify-between gap-7 min-h-[235px]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-300/22 border border-amber-200/45 flex items-center justify-center">
                <Tv className="w-7 h-7 text-amber-200" />
              </div>
              <span className="font-ml text-xs text-amber-100/90 tabular-nums">
                {getRatioDisplayLabel(aspectRatio, customRatioW, customRatioH)}
              </span>
            </div>

            <div>
              <h2 className="font-ml text-2xl sm:text-3xl font-bold text-white">
                മെയിൻ ടിവി സ്ലൈഡ്‌ഷോ
              </h2>
              <p className="font-ml text-sm text-white/80 mt-2 leading-relaxed">
                കവർ പേജുകളും ഭൂപട ചിത്രീകരണങ്ങളും കോമ്പസ് പ്രവർത്തനവും ഇന്ററാക്ടീവ് ഗ്ലോബ് ഡെമോകളും തുറക്കുക.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 text-base font-bold font-ml text-amber-200 group-hover:translate-x-1 transition-transform">
              <span>സ്ലൈഡ്‌ഷോ തുടങ്ങുക</span>
              <ArrowRight className="w-5 h-5" />
            </div>
          </motion.button>

          <motion.button
            type="button"
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.99 }}
            onClick={onOpenRemote}
            className="group text-left rounded-3xl bg-emerald-500/18 hover:bg-emerald-500/26 backdrop-blur-2xl border border-white/30 hover:border-emerald-200/80 p-7 sm:p-9 glass-frame-prism transition-all cursor-pointer flex flex-col justify-between gap-7 min-h-[235px]"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-300/25 border border-emerald-200/50 flex items-center justify-center">
                <Smartphone className="w-7 h-7 text-emerald-100" />
              </div>
              <span className="font-ml text-xs text-emerald-100/90">
                QR · ലേസർ
              </span>
            </div>

            <div>
              <h2 className="font-ml text-2xl sm:text-3xl font-bold text-white">
                ഫോൺ റിമോട്ട് കൺട്രോൾ
              </h2>
              <p className="font-ml text-sm text-white/85 mt-2 leading-relaxed">
                ഫോണിൽ പൂർണ്ണ സ്ലൈഡ് കണ്ടുകൊണ്ട് സ്ലൈഡ് മാറ്റാനും ലേസർ പോയിന്റർ നിയന്ത്രിക്കാനും ഉപയോഗിക്കുക.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 text-base font-bold font-ml text-emerald-200 group-hover:translate-x-1 transition-transform">
              <span>റിമോട്ട് തുറക്കുക</span>
              <ArrowRight className="w-5 h-5" />
            </div>
          </motion.button>
        </div>

        {/* Clean Screen Ratio Selector on Home Screen */}
        <section
          aria-label="സ്ക്രീൻ അനുപാതം"
          className="rounded-2xl bg-slate-950/65 backdrop-blur-xl border border-white/20 px-5 py-4 flex flex-col gap-3.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Maximize2 className="w-4 h-4 text-amber-200 shrink-0" />
              <div>
                <h2 className="font-ml text-sm font-bold text-white leading-tight">
                  സ്ക്രീൻ അനുപാതം മാറ്റാം
                </h2>
                <p className="font-ml text-[11px] text-white/70">
                  ടിവി സ്ലൈഡ്‌ഷോയ്ക്കും ഫോൺ റിമോട്ട് പ്രിവ്യൂവിനും നിങ്ങളുടെ പ്രൊജക്ടർ അല്ലെങ്കിൽ സ്ക്രീനിന് അനുയോജ്യമായ അനുപാതം തിരഞ്ഞെടുക്കുക.
                </p>
              </div>
            </div>

            {/* Live Miniature Frame Preview */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="w-[62px] h-[40px] flex items-center justify-center rounded-lg bg-slate-900/90 border border-white/15">
                <div
                  className="rounded-[3px] border border-amber-300 bg-amber-300/20 transition-all duration-200"
                  style={{ width: `${Math.round(previewW)}px`, height: `${Math.round(previewH)}px` }}
                />
              </div>
              <span className="font-mono-num text-xs font-bold text-amber-200 min-w-[68px] text-right tabular-nums">
                {getRatioDisplayLabel(aspectRatio, customRatioW, customRatioH)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {RATIO_PRESETS.map((preset) => {
              const active = aspectRatio === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onChangeRatio(preset.id)}
                  className={`min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-ml font-semibold transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-amber-300 text-slate-950 border-amber-200 shadow-sm'
                      : 'bg-white/8 text-white/85 border-white/15 hover:bg-white/16 hover:border-white/30'
                  }`}
                >
                  <span className="font-mono-num tabular-nums">{preset.label}</span>
                  {preset.id !== 'custom' && (
                    <span className={`text-[10px] ${active ? 'text-slate-800' : 'text-white/60'}`}>
                      {preset.sublabel}
                    </span>
                  )}
                </button>
              );
            })}

            {aspectRatio === 'custom' && (
              <div className="flex items-center gap-2 pl-2 border-l border-white/20">
                <label className="flex items-center gap-1.5 text-[11px] font-ml text-white/80">
                  <span>വീതി</span>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={customRatioW}
                    onChange={(e) =>
                      onChangeRatio(
                        'custom',
                        clampRatioDim(Number(e.target.value), customRatioW),
                        customRatioH
                      )
                    }
                    className="w-14 h-9 px-2 rounded-lg bg-slate-900 border border-white/25 text-white font-mono-num text-xs font-bold text-center tabular-nums focus:outline-none focus:border-amber-300"
                  />
                </label>
                <span className="font-mono-num text-white/60 font-bold">:</span>
                <label className="flex items-center gap-1.5 text-[11px] font-ml text-white/80">
                  <span>ഉയരം</span>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={customRatioH}
                    onChange={(e) =>
                      onChangeRatio(
                        'custom',
                        customRatioW,
                        clampRatioDim(Number(e.target.value), customRatioH)
                      )
                    }
                    className="w-14 h-9 px-2 rounded-lg bg-slate-900 border border-white/25 text-white font-mono-num text-xs font-bold text-center tabular-nums focus:outline-none focus:border-amber-300"
                  />
                </label>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="relative z-10 max-w-[1160px] w-full mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-white/75 font-ml">
        <span>10 സ്ലൈഡുകൾ (കവർ + 8 സ്ലൈഡ് + നന്ദി)</span>
        <div className="flex items-center gap-3">
          {offlineReady && (
            <span className="inline-flex items-center gap-1 text-emerald-200 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              ഓഫ്‌ലൈൻ തയ്യാർ
            </span>
          )}
          <span className="hidden sm:inline">സ്ക്രോൾ ചെയ്തോ ←/→ ഉപയോഗിച്ചോ സ്ലൈഡ് മാറ്റാം</span>
        </div>
      </footer>
    </div>
  );
}

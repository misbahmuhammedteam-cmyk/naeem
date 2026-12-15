import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, ExternalLink, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'glass' | 'light' | 'accent';
  compact?: boolean;
}

export function PWAInstallButton({
  variant = 'glass',
  compact = false,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isInIframe, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Only hide when the app is already running as an installed standalone PWA
  if (isInstalled) {
    return null;
  }

  const baseClass =
    variant === 'accent'
      ? 'bg-emerald-400 hover:bg-emerald-300 text-slate-950 border border-emerald-200/80 shadow-md'
      : variant === 'light'
        ? 'bg-emerald-600 hover:bg-emerald-700 text-white border border-emerald-700 shadow-sm'
        : 'bg-emerald-400/20 hover:bg-emerald-400/30 text-emerald-100 border border-emerald-200/45 backdrop-blur-md';

  const padClass = compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3.5 py-2 text-xs';

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) return;
      return;
    }
    setShowGuide(true);
  };

  const fullUrl =
    typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '/';

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void handleClick();
        }}
        className={`rounded-xl font-ml font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${baseClass} ${padClass}`}
      >
        {isIOS ? <Share className="w-3.5 h-3.5" /> : <Download className="w-3.5 h-3.5" />}
        <span>ആപ്പ് ഇൻസ്റ്റാൾ</span>
      </button>

      {showGuide &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
            role="dialog"
            aria-modal="true"
            aria-label="ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യാൻ"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-3xl bg-slate-900 border border-white/25 p-6 text-white shadow-2xl">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-emerald-400/20 border border-emerald-300/40 flex items-center justify-center shrink-0">
                    <Smartphone className="w-5 h-5 text-emerald-200" />
                  </div>
                  <h3 className="font-ml text-lg font-bold text-white">
                    ആപ്പ് ഇൻസ്റ്റാൾ ചെയ്യുക
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="അടയ്ക്കുക"
                  className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {isInIframe && (
                <div className="mt-4 rounded-2xl bg-amber-400/15 border border-amber-300/40 p-3.5 flex flex-col gap-2.5">
                  <p className="font-ml text-xs text-amber-100 leading-relaxed">
                    പ്രിവ്യൂ വിൻഡോയ്ക്കുള്ളിൽ ബ്രൗസർ വൺ-ക്ലിക്ക് ഇൻസ്റ്റാൾ തടയുന്നുണ്ട്. നേരിട്ട് ഇൻസ്റ്റാൾ ചെയ്യാൻ ആദ്യം പുതിയ ടാബിൽ തുറക്കുക.
                  </p>
                  <a
                    href={fullUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-ml font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    പുതിയ ടാബിൽ തുറക്കുക
                  </a>
                </div>
              )}

              {isIOS ? (
                <ol className="mt-4 space-y-2.5 font-ml text-sm text-white/85 leading-relaxed list-decimal list-inside">
                  <li>
                    Safari-യുടെ താഴെയുള്ള <strong className="text-amber-200">Share</strong> ബട്ടൺ അമർത്തുക.
                  </li>
                  <li>
                    താഴേക്ക് സ്ക്രോൾ ചെയ്ത്{' '}
                    <strong className="text-amber-200">Add to Home Screen</strong> തിരഞ്ഞെടുക്കുക.
                  </li>
                  <li>
                    മുകളിൽ വലതുവശത്തെ <strong className="text-emerald-300">Add</strong> അമർത്തിയാൽ ഓഫ്‌ലൈനായി ഉപയോഗിക്കാം.
                  </li>
                </ol>
              ) : (
                <ol className="mt-4 space-y-2.5 font-ml text-sm text-white/85 leading-relaxed list-decimal list-inside">
                  <li>
                    Chrome അല്ലെങ്കിൽ Edge-ൽ മുകളിൽ വലതുവശത്തെ <strong className="text-amber-200">⋮ മെനു</strong> അല്ലെങ്കിൽ അഡ്രസ് ബാറിലെ <strong className="text-amber-200">Install</strong> ഐക്കൺ അമർത്തുക.
                  </li>
                  <li>
                    <strong className="text-emerald-300">Install app / Add to Home screen</strong> തിരഞ്ഞെടുക്കുക.
                  </li>
                  <li>
                    ഇൻസ്റ്റാൾ ചെയ്താൽ ഇന്റർനെറ്റ് ഇല്ലാതെയും സ്ലൈഡുകൾ പൂർണ്ണമായി പ്രവർത്തിക്കും.
                  </li>
                </ol>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 font-ml font-bold text-sm cursor-pointer"
              >
                മനസ്സിലായി
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

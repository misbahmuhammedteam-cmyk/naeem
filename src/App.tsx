import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Home,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { SLIDES } from './data/talkData';
import type {
  ReactionEvent,
  RemoteLaserPoint,
} from './types/presentation';
import { usePresentationSync } from './hooks/usePresentationSync';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useOfflineSlideCache } from './hooks/useOfflineSlideCache';
import { LauncherScreen } from './components/LauncherScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ReactionBurstOverlay } from './components/ReactionBurstOverlay';
import { StageStoryteller } from './components/StageStoryteller';
import { RemoteControlView } from './components/RemoteControlView';

type RoleView = 'launcher' | 'tv' | 'remote';

function getInitialQueryParams() {
  const params = new URLSearchParams(window.location.search);
  const rawRoom = params.get('room') || 'MAIN';
  const room = rawRoom.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16) || 'MAIN';
  const isRemoteView = params.get('view') === 'remote';
  return { room, isRemoteView };
}

export default function App() {
  const [initParams] = useState(getInitialQueryParams);
  const [roomId, setRoomId] = useState(initParams.room);
  const [roleView, setRoleView] = useState<RoleView>(initParams.isRemoteView ? 'remote' : 'launcher');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isOnline = useOnlineStatus();
  const offlineReady = useOfflineSlideCache(isOnline);

  const [remoteLaser, setRemoteLaser] = useState<RemoteLaserPoint | null>(null);
  const [reactions, setReactions] = useState<ReactionEvent[]>([]);
  const lastWheelRef = useRef(0);

  const handleIncomingReaction = useCallback((evt: ReactionEvent) => {
    setReactions((prev) => [...prev.slice(-14), evt]);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((item) => item.id !== evt.id));
    }, 2100);
  }, []);

  const {
    state,
    clients,
    connected,
    sendPatch,
    sendVote,
    sendLaser,
    sendReaction,
    sendClearAnnotations,
  } = usePresentationSync({
    roomId,
    role: roleView === 'remote' || initParams.isRemoteView ? 'remote' : 'stage',
    onReaction: handleIncomingReaction,
    onRemoteLaser: setRemoteLaser,
  });

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if iframe restricts fullscreen
    }
  };

  // Smooth wheel scroll directly moves Next / Previous slide
  useEffect(() => {
    if (roleView !== 'tv') return;

    const onWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target) {
        let el: HTMLElement | null = target;
        while (el && el !== document.body) {
          const style = window.getComputedStyle(el);
          const isScrollableY =
            (style.overflowY === 'auto' || style.overflowY === 'scroll') &&
            el.scrollHeight > el.clientHeight + 4;
          if (isScrollableY) return;
          el = el.parentElement;
        }
      }

      if (Math.abs(e.deltaY) < 28) return;
      const now = Date.now();
      if (now - lastWheelRef.current < 560) return;
      lastWheelRef.current = now;

      const forward = e.deltaY > 0;
      const nextIdx = forward
        ? Math.min(SLIDES.length - 1, state.slideIndex + 1)
        : Math.max(0, state.slideIndex - 1);

      if (nextIdx !== state.slideIndex) {
        sendPatch({ slideIndex: nextIdx, focusStep: 0 });
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    return () => window.removeEventListener('wheel', onWheel);
  }, [roleView, state.slideIndex, sendPatch]);

  // Keyboard shortcuts on Main TV
  useEffect(() => {
    if (roleView !== 'tv') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const key = e.key.toLowerCase();
      if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        sendPatch({ slideIndex: Math.min(SLIDES.length - 1, state.slideIndex + 1), focusStep: 0 });
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        sendPatch({ slideIndex: Math.max(0, state.slideIndex - 1), focusStep: 0 });
      } else if (e.key === 'ArrowDown') {
        const maxBullet = Math.max(0, (SLIDES[state.slideIndex]?.bullets.length ?? 1) - 1);
        sendPatch({ focusStep: Math.min(maxBullet, state.focusStep + 1) });
      } else if (e.key === 'ArrowUp') {
        sendPatch({ focusStep: Math.max(0, state.focusStep - 1) });
      } else if (key === 'b') {
        sendPatch({ blackout: !state.blackout });
      } else if (e.key === 'Escape') {
        sendPatch({ blackout: false });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [roleView, state.slideIndex, state.focusStep, state.blackout, sendPatch]);

  if (roleView === 'launcher') {
    return (
      <>
        <LauncherScreen
          connectedClients={clients.total}
          roomId={roomId}
          aspectRatio={state.aspectRatio}
          customRatioW={state.customRatioW}
          customRatioH={state.customRatioH}
          onChangeRatio={(aspectRatio, customRatioW, customRatioH) => {
            sendPatch({
              aspectRatio,
              ...(customRatioW !== undefined ? { customRatioW } : {}),
              ...(customRatioH !== undefined ? { customRatioH } : {}),
            });
          }}
          offlineReady={offlineReady}
          isOnline={isOnline}
          onOpenTv={() => {
            sendPatch({ mode: 'stage', lang: 'ml' });
            setRoleView('tv');
          }}
          onOpenRemote={() => setRoleView('remote')}
        />
        <OfflineIndicator isOnline={isOnline} />
      </>
    );
  }

  if (roleView === 'remote') {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-900">
        {!initParams.isRemoteView && (
          <div className="sticky top-0 z-30 h-12 px-4 sm:px-8 bg-white/90 backdrop-blur-md border-b border-slate-200 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setRoleView('launcher')}
              className="text-xs font-ml font-semibold text-slate-700 hover:text-slate-950 flex items-center gap-1.5 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              തിരികെ
            </button>
            <span className="font-mono-num text-[11px] text-slate-500">{roomId}</span>
          </div>
        )}
        <RemoteControlView
          roomId={roomId}
          isOnline={isOnline}
          onChangeRoom={setRoomId}
          state={state}
          clients={clients}
          connected={connected}
          isStandaloneMobileRemote={initParams.isRemoteView}
          onPatch={sendPatch}
          onVote={sendVote}
          onLaser={sendLaser}
          onReaction={sendReaction}
          onClearAnnotations={sendClearAnnotations}
        />
        <OfflineIndicator isOnline={isOnline} />
      </div>
    );
  }

  // Main TV Slideshow Role (Full Landscape, Pure Malayalam, Zero Blur, All Demos Full)
  return (
    <div className="relative h-screen max-h-screen flex flex-col bg-black text-white overflow-hidden">
      <ReactionBurstOverlay reactions={reactions} />

      {state.blackout && (
        <button
          type="button"
          onClick={() => sendPatch({ blackout: false })}
          className="fixed inset-0 z-50 bg-black cursor-pointer"
          aria-label="സ്ക്രീൻ തെളിക്കുക"
        />
      )}

      <header className="relative z-30 h-12 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-white/10 bg-black shrink-0">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setRoleView('launcher')}
            title="പ്രധാന പേജ്"
            className="p-1.5 rounded-lg hover:bg-white/15 text-white/85 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
          <span className="font-ml text-base font-bold tracking-tight whitespace-nowrap shrink-0">
            നടുക്കടലിലെ ചോദ്യം
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <PWAInstallButton variant="glass" compact />

          <button
            type="button"
            onClick={toggleFullscreen}
            className="px-3.5 py-1.5 rounded-lg text-xs font-ml font-semibold bg-amber-300 text-slate-950 hover:bg-amber-200 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isFullscreen ? 'പുറത്തുകടക്കുക' : 'ഫുൾസ്ക്രീൻ'}</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col min-h-0">
        <StageStoryteller
          slideIndex={state.slideIndex}
          focusStep={state.focusStep}
          lang="ml"
          selectedCity={state.selectedCity}
          mapMode={state.mapMode}
          transition={state.transition}
          aspectRatio={state.aspectRatio}
          customRatioW={state.customRatioW}
          customRatioH={state.customRatioH}
          remoteLaser={remoteLaser}
          onSelectSlide={(idx) => sendPatch({ slideIndex: idx, focusStep: 0 })}
          onSelectFocusStep={(step) => sendPatch({ focusStep: step })}
          onSelectCity={(city) => sendPatch({ selectedCity: city })}
          onChangeMapMode={(mode) => sendPatch({ mapMode: mode })}
        />
      </main>
      <OfflineIndicator isOnline={isOnline} />
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ClientCounts,
  ReactionEvent,
  ReactionKind,
  RemoteLaserPoint,
  RoomState,
} from '../types/presentation';
import { loadSavedRatio, saveRatio } from '../utils/aspectRatio';

const DEFAULT_STATE: RoomState = {
  mode: 'stage',
  slideIndex: 0,
  focusStep: 0,
  selectedCity: 'kerala',
  mapMode: 'compare',
  timelineIndex: 0,
  timelineFlipped: false,
  activePollIndex: 0,
  pollRevealed: false,
  pollVotes: [
    [0, 0, 0, 0],
    [0, 0, 0],
    [0, 0, 0, 0],
  ],
  lang: 'ml',
  transition: 'slide',
  blackout: false,
  laserEnabled: true,
  spotlightEnabled: false,
  annotationTool: 'none',
  aspectRatio: 'full',
  customRatioW: 16,
  customRatioH: 9,
  updatedAt: Date.now(),
};

interface UsePresentationSyncOptions {
  roomId: string;
  role: 'stage' | 'remote';
  onReaction?: (event: ReactionEvent) => void;
  onRemoteLaser?: (point: RemoteLaserPoint) => void;
  onClearAnnotations?: () => void;
}

export function usePresentationSync({
  roomId,
  role,
  onReaction,
  onRemoteLaser,
  onClearAnnotations,
}: UsePresentationSyncOptions) {
  const [state, setState] = useState<RoomState>(() => ({
    ...DEFAULT_STATE,
    ...loadSavedRatio(),
  }));
  const [clients, setClients] = useState<ClientCounts>({ total: 1, stage: 1, remote: 0 });
  const [connected, setConnected] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const retryCountRef = useRef(0);
  const callbacksRef = useRef({ onReaction, onRemoteLaser, onClearAnnotations });
  callbacksRef.current = { onReaction, onRemoteLaser, onClearAnnotations };

  useEffect(() => {
    let disposed = false;

    // BroadcastChannel mirror for same-browser instant tab sync fallback
    let bc: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(`qibla-room-${roomId}`);
      bcRef.current = bc;
      bc.onmessage = (evt) => {
        const data = evt.data;
        if (!data || typeof data !== 'object') return;
        if (data.type === 'state' && data.state) {
          setState((prev) =>
            data.state.updatedAt >= prev.updatedAt ? data.state : prev
          );
        } else if (data.type === 'laser') {
          callbacksRef.current.onRemoteLaser?.({
            x: data.x,
            y: data.y,
            active: data.active,
            ts: Date.now(),
          });
        } else if (data.type === 'reaction') {
          callbacksRef.current.onReaction?.({ id: data.id, kind: data.kind });
        } else if (data.type === 'clearAnnotations') {
          callbacksRef.current.onClearAnnotations?.();
        }
      };
    }

    const connect = () => {
      if (disposed) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        if (disposed) return;
        retryCountRef.current = 0;
        setConnected(true);
        ws.send(JSON.stringify({ type: 'join', room: roomId, role }));
      };

      ws.onmessage = (evt) => {
        let msg: Record<string, unknown>;
        try {
          msg = JSON.parse(String(evt.data));
        } catch {
          return;
        }
        if (msg.type === 'state' && msg.state) {
          const incoming = msg.state as RoomState;
          setState(incoming);
          if (msg.clients) setClients(msg.clients as ClientCounts);
        } else if (msg.type === 'presence' && msg.clients) {
          setClients(msg.clients as ClientCounts);
        } else if (msg.type === 'laser') {
          callbacksRef.current.onRemoteLaser?.({
            x: Number(msg.x ?? 0.5),
            y: Number(msg.y ?? 0.5),
            active: Boolean(msg.active),
            ts: Date.now(),
          });
        } else if (msg.type === 'reaction') {
          callbacksRef.current.onReaction?.({
            id: String(msg.id ?? Date.now()),
            kind: (msg.kind as ReactionKind) || 'idea',
          });
        } else if (msg.type === 'clearAnnotations') {
          callbacksRef.current.onClearAnnotations?.();
        }
      };

      ws.onclose = () => {
        if (disposed) return;
        setConnected(false);
        const delay = Math.min(4000, 600 * Math.pow(1.5, retryCountRef.current++));
        reconnectTimerRef.current = window.setTimeout(connect, delay);
      };

      ws.onerror = () => {
        // Close triggers reconnect cleanly
      };
    };

    connect();

    return () => {
      disposed = true;
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      if (bc) {
        bc.close();
        bcRef.current = null;
      }
    };
  }, [roomId, role]);

  const sendPatch = useCallback((patch: Partial<RoomState>) => {
    const updatedAt = Date.now();
    setState((prev) => {
      const next = { ...prev, ...patch, updatedAt };
      if (
        'aspectRatio' in patch ||
        'customRatioW' in patch ||
        'customRatioH' in patch
      ) {
        saveRatio(next.aspectRatio, next.customRatioW, next.customRatioH);
      }
      bcRef.current?.postMessage({ type: 'state', state: next });
      return next;
    });
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'patch', patch }));
    }
  }, []);

  const sendVote = useCallback((pollIndex: number, optionIndex: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'vote', pollIndex, optionIndex }));
    } else {
      // Optimistic fallback if momentarily disconnected
      setState((prev) => {
        const nextVotes = prev.pollVotes.map((row, idx) =>
          idx === pollIndex
            ? row.map((v, oIdx) => (oIdx === optionIndex ? v + 1 : v))
            : row
        );
        const next = { ...prev, pollVotes: nextVotes, updatedAt: Date.now() };
        bcRef.current?.postMessage({ type: 'state', state: next });
        return next;
      });
    }
  }, []);

  const resetPoll = useCallback((pollIndex: number) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'resetPoll', pollIndex }));
    } else {
      setState((prev) => {
        const nextVotes = prev.pollVotes.map((row, idx) =>
          idx === pollIndex ? row.map(() => 0) : row
        );
        const next = { ...prev, pollVotes: nextVotes, pollRevealed: false, updatedAt: Date.now() };
        bcRef.current?.postMessage({ type: 'state', state: next });
        return next;
      });
    }
  }, []);

  const sendLaser = useCallback((x: number, y: number, active: boolean) => {
    const payload = { type: 'laser', x, y, active };
    bcRef.current?.postMessage(payload);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload));
    }
  }, []);

  const sendReaction = useCallback((kind: ReactionKind) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    callbacksRef.current.onReaction?.({ id, kind });
    bcRef.current?.postMessage({ type: 'reaction', kind, id });
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'reaction', kind }));
    }
  }, []);

  const sendClearAnnotations = useCallback(() => {
    callbacksRef.current.onClearAnnotations?.();
    bcRef.current?.postMessage({ type: 'clearAnnotations' });
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'clearAnnotations' }));
    }
  }, []);

  return {
    state,
    clients,
    connected,
    sendPatch,
    sendVote,
    resetPoll,
    sendLaser,
    sendReaction,
    sendClearAnnotations,
  };
}

import express from 'express';
import http from 'http';
import path from 'path';
import os from 'os';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type PresentationMode = 'bubbles' | 'stage' | 'timeline' | 'focus' | 'poll';
type LanguageMode = 'dual' | 'ml' | 'en';
type MapMode = 'compare' | 'flat' | 'globe';
type AnnotationTool = 'none' | 'pen' | 'circle' | 'underline' | 'rect';
type CityId = 'kerala' | 'new_york' | 'chennai' | 'london' | 'tokyo' | 'sydney';
type TransitionStyle = 'slide' | 'fade' | 'zoom' | 'flip';
type StageAspectRatio = 'full' | '16:9' | '4:3' | '3:4' | '1:1' | '9:16' | 'custom';

interface RoomState {
  mode: PresentationMode;
  slideIndex: number;
  focusStep: number;
  selectedCity: CityId;
  mapMode: MapMode;
  timelineIndex: number;
  timelineFlipped: boolean;
  activePollIndex: number;
  pollRevealed: boolean;
  pollVotes: number[][];
  lang: LanguageMode;
  transition: TransitionStyle;
  blackout: boolean;
  laserEnabled: boolean;
  spotlightEnabled: boolean;
  annotationTool: AnnotationTool;
  aspectRatio: StageAspectRatio;
  customRatioW: number;
  customRatioH: number;
  updatedAt: number;
}

interface ClientInfo {
  ws: WebSocket;
  roomId: string;
  role: 'stage' | 'remote';
}

const VALID_MODES = new Set<PresentationMode>(['bubbles', 'stage', 'timeline', 'focus', 'poll']);
const VALID_LANGS = new Set<LanguageMode>(['dual', 'ml', 'en']);
const VALID_MAP_MODES = new Set<MapMode>(['compare', 'flat', 'globe']);
const VALID_TOOLS = new Set<AnnotationTool>(['none', 'pen', 'circle', 'underline', 'rect']);
const VALID_CITIES = new Set<CityId>(['kerala', 'new_york', 'chennai', 'london', 'tokyo', 'sydney']);
const VALID_TRANSITIONS = new Set<TransitionStyle>(['slide', 'fade', 'zoom', 'flip']);
const VALID_RATIOS = new Set<StageAspectRatio>(['full', '16:9', '4:3', '3:4', '1:1', '9:16', 'custom']);
const POLL_OPTION_COUNTS = [4, 3, 4];

const MAX_ROOMS = 250;
const rooms = new Map<string, RoomState>();
const roomClients = new Map<string, Set<ClientInfo>>();



function sanitizeRoomId(raw: unknown): string {
  if (typeof raw !== 'string') return 'MAIN';
  const cleaned = raw.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 16);
  return cleaned || 'MAIN';
}

function createDefaultRoomState(): RoomState {
  return {
    mode: 'stage',
    slideIndex: 0,
    focusStep: 0,
    selectedCity: 'kerala',
    mapMode: 'compare',
    timelineIndex: 0,
    timelineFlipped: false,
    activePollIndex: 0,
    pollRevealed: false,
    pollVotes: POLL_OPTION_COUNTS.map((len) => Array(len).fill(0)),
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
}

function getOrCreateRoom(roomId: string): RoomState {
  let state = rooms.get(roomId);
  if (!state) {
    if (rooms.size >= MAX_ROOMS) {
      const oldestKey = rooms.keys().next().value;
      if (oldestKey) {
        rooms.delete(oldestKey);
        roomClients.delete(oldestKey);
      }
    }
    state = createDefaultRoomState();
    rooms.set(roomId, state);
  }
  return state;
}

function getClientCounts(roomId: string) {
  const clients = roomClients.get(roomId);
  let stageCount = 0;
  let remoteCount = 0;
  if (clients) {
    for (const c of clients) {
      if (c.ws.readyState === WebSocket.OPEN) {
        if (c.role === 'remote') remoteCount++;
        else stageCount++;
      }
    }
  }
  return { total: stageCount + remoteCount, stage: stageCount, remote: remoteCount };
}

function broadcast(roomId: string, payload: unknown, exclude?: WebSocket) {
  const clients = roomClients.get(roomId);
  if (!clients) return;
  const serialized = JSON.stringify(payload);
  for (const client of clients) {
    if (client.ws !== exclude && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(serialized);
    }
  }
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.round(val)));
}

function applyPatch(state: RoomState, patch: Record<string, unknown>): RoomState {
  if (typeof patch.mode === 'string' && VALID_MODES.has(patch.mode as PresentationMode)) {
    state.mode = patch.mode as PresentationMode;
  }
  if ('slideIndex' in patch) {
    state.slideIndex = clampInt(patch.slideIndex, 0, 9, state.slideIndex);
  }
  if ('focusStep' in patch) {
    state.focusStep = clampInt(patch.focusStep, 0, 6, state.focusStep);
  }
  if (typeof patch.selectedCity === 'string' && VALID_CITIES.has(patch.selectedCity as CityId)) {
    state.selectedCity = patch.selectedCity as CityId;
  }
  if (typeof patch.mapMode === 'string' && VALID_MAP_MODES.has(patch.mapMode as MapMode)) {
    state.mapMode = patch.mapMode as MapMode;
  }
  if ('timelineIndex' in patch) {
    state.timelineIndex = clampInt(patch.timelineIndex, 0, 5, state.timelineIndex);
  }
  if (typeof patch.timelineFlipped === 'boolean') {
    state.timelineFlipped = patch.timelineFlipped;
  }
  if ('activePollIndex' in patch) {
    state.activePollIndex = clampInt(patch.activePollIndex, 0, POLL_OPTION_COUNTS.length - 1, state.activePollIndex);
  }
  if (typeof patch.pollRevealed === 'boolean') {
    state.pollRevealed = patch.pollRevealed;
  }
  if (typeof patch.lang === 'string' && VALID_LANGS.has(patch.lang as LanguageMode)) {
    state.lang = patch.lang as LanguageMode;
  }
  if (typeof patch.transition === 'string' && VALID_TRANSITIONS.has(patch.transition as TransitionStyle)) {
    state.transition = patch.transition as TransitionStyle;
  }
  if (typeof patch.blackout === 'boolean') {
    state.blackout = patch.blackout;
  }
  if (typeof patch.laserEnabled === 'boolean') {
    state.laserEnabled = patch.laserEnabled;
  }
  if (typeof patch.spotlightEnabled === 'boolean') {
    state.spotlightEnabled = patch.spotlightEnabled;
  }
  if (typeof patch.annotationTool === 'string' && VALID_TOOLS.has(patch.annotationTool as AnnotationTool)) {
    state.annotationTool = patch.annotationTool as AnnotationTool;
  }
  if (typeof patch.aspectRatio === 'string' && VALID_RATIOS.has(patch.aspectRatio as StageAspectRatio)) {
    state.aspectRatio = patch.aspectRatio as StageAspectRatio;
  }
  if ('customRatioW' in patch) {
    state.customRatioW = clampInt(patch.customRatioW, 1, 40, state.customRatioW);
  }
  if ('customRatioH' in patch) {
    state.customRatioH = clampInt(patch.customRatioH, 1, 40, state.customRatioH);
  }
  state.updatedAt = Date.now();
  return state;
}

function getLocalLanIp(): string | null {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] ?? []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return null;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const server = http.createServer(app);

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/room/:roomId', (req, res) => {
    const roomId = sanitizeRoomId(req.params.roomId);
    const state = getOrCreateRoom(roomId);
    res.json({ roomId, state, clients: getClientCounts(roomId) });
  });

  app.get('/api/network', (_req, res) => {
    const lanIp = getLocalLanIp();
    res.json({
      appUrl: process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL' ? process.env.APP_URL : null,
      lanUrl: lanIp ? `http://${lanIp}:${PORT}` : null,
    });
  });

  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let clientInfo: ClientInfo | null = null;

    ws.on('message', (raw) => {
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'ping') {
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: 'pong', ts: Date.now() }));
        }
        return;
      }

      if (msg.type === 'join') {
        // Leave previous room if any
        if (clientInfo) {
          const prevSet = roomClients.get(clientInfo.roomId);
          prevSet?.delete(clientInfo);
          broadcast(clientInfo.roomId, {
            type: 'presence',
            clients: getClientCounts(clientInfo.roomId),
          });
        }

        const roomId = sanitizeRoomId(msg.room);
        const role: 'stage' | 'remote' = msg.role === 'remote' ? 'remote' : 'stage';
        clientInfo = { ws, roomId, role };
        let set = roomClients.get(roomId);
        if (!set) {
          set = new Set();
          roomClients.set(roomId, set);
        }
        set.add(clientInfo);

        const state = getOrCreateRoom(roomId);
        const clients = getClientCounts(roomId);
        ws.send(JSON.stringify({ type: 'state', roomId, state, clients }));
        broadcast(roomId, { type: 'presence', clients }, ws);
        return;
      }

      if (!clientInfo) return;
      const roomId = clientInfo.roomId;
      const state = getOrCreateRoom(roomId);

      if (msg.type === 'patch' && msg.patch && typeof msg.patch === 'object') {
        applyPatch(state, msg.patch as Record<string, unknown>);
        broadcast(roomId, {
          type: 'state',
          roomId,
          state,
          clients: getClientCounts(roomId),
        });
        return;
      }

      if (msg.type === 'vote') {
        const pollIndex = clampInt(msg.pollIndex, 0, POLL_OPTION_COUNTS.length - 1, -1);
        if (pollIndex < 0) return;
        const maxOpt = POLL_OPTION_COUNTS[pollIndex] - 1;
        const optionIndex = clampInt(msg.optionIndex, 0, maxOpt, -1);
        if (optionIndex < 0) return;
        state.pollVotes[pollIndex][optionIndex] += 1;
        state.updatedAt = Date.now();
        broadcast(roomId, {
          type: 'state',
          roomId,
          state,
          clients: getClientCounts(roomId),
        });
        return;
      }

      if (msg.type === 'resetPoll') {
        const pollIndex = clampInt(msg.pollIndex, 0, POLL_OPTION_COUNTS.length - 1, -1);
        if (pollIndex < 0) return;
        state.pollVotes[pollIndex] = Array(POLL_OPTION_COUNTS[pollIndex]).fill(0);
        state.pollRevealed = false;
        state.updatedAt = Date.now();
        broadcast(roomId, {
          type: 'state',
          roomId,
          state,
          clients: getClientCounts(roomId),
        });
        return;
      }

      if (msg.type === 'laser') {
        const x = typeof msg.x === 'number' && Number.isFinite(msg.x) ? Math.max(0, Math.min(1, msg.x)) : 0.5;
        const y = typeof msg.y === 'number' && Number.isFinite(msg.y) ? Math.max(0, Math.min(1, msg.y)) : 0.5;
        const active = Boolean(msg.active);
        broadcast(roomId, { type: 'laser', x, y, active }, ws);
        return;
      }

      if (msg.type === 'clearAnnotations') {
        broadcast(roomId, { type: 'clearAnnotations' });
        return;
      }

      if (msg.type === 'reaction') {
        const allowedKinds = new Set(['applause', 'mindblown', 'idea', 'heart']);
        const kind = typeof msg.kind === 'string' && allowedKinds.has(msg.kind) ? msg.kind : 'idea';
        broadcast(roomId, { type: 'reaction', kind, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}` });
        return;
      }
    });

    ws.on('close', () => {
      if (clientInfo) {
        const set = roomClients.get(clientInfo.roomId);
        set?.delete(clientInfo);
        broadcast(clientInfo.roomId, {
          type: 'presence',
          clients: getClientCounts(clientInfo.roomId),
        });
      }
    });

    ws.on('error', () => {
      // Ignore transient socket disconnects
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    process.env.DISABLE_HMR = 'true';
    // In Vite 8 middlewareMode with HMR disabled, /@vite/client still attempts
    // a failing WebSocket connection to port 24678 behind the proxy. Provide the
    // exact client exports with CSS injection intact and zero HMR socket traffic.
    app.get('/@vite/client', (_req, res) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheets = new Map();
export function updateStyle(id, content) {
  let style = sheets.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheets.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheets.get(id);
  if (style) {
    document.head.removeChild(style);
    sheets.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    invalidate() {},
    decline() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url, queryToInject) {
  if (!url.startsWith('.') && !url.startsWith('/')) return url;
  const [pathPart, hashPart] = url.split('#');
  const sep = pathPart.includes('?') ? '&' : '?';
  return pathPart + sep + queryToInject + (hashPart ? '#' + hashPart : '');
}
export class ErrorOverlay extends HTMLElement {}
`);
    });
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Presentation server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

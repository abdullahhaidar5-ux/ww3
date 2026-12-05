// 100-Client Multiplayer Stress Test & Chaos Latency Harness for World War 3
// Spins up:
//   1. Local WW3 Battle Server running the real BattleHost + bundled src/ simulation
//   2. WebSocket Network Chaos Proxy (40ms -> 400-800ms RTT spikes +-150ms jitter, 8% drop, 15% out-of-order)
//   3. 1 Instrumented Playwright Browser Client (Team 0, real WebGL/Three.js client)
//   4. 99 Headless WebSocket Bot Clients issuing 10-20 cmd/sec + 20-bot connection churn + adversarial packets
//
// Usage:
//   node stress-test-swarm.mjs [--label before|after] [--duration 25] [--bots 99] [--out report.json]

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const argS = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const ROOT = path.resolve(argS('root', SCRIPT_DIR));
const req = createRequire(import.meta.url);
const pw = req('/opt/pyenv/versions/3.12.16/lib/python3.12/site-packages/playwright/driver/package');
const { ws: WSClient, wsServer: WebSocketServer } = req('/opt/pyenv/versions/3.12.16/lib/python3.12/site-packages/playwright/driver/package/lib/utilsBundle');

const [{ simSource }, { BattleHost }, { BATTLE_DRIVER }, { buildSim }] = await Promise.all([
  import(pathToFileURL(path.join(ROOT, 'orch', 'headless.mjs')).href),
  import(pathToFileURL(path.join(ROOT, 'server', 'src', 'battle.js')).href),
  import(pathToFileURL(path.join(ROOT, 'server', 'src', 'battle-driver.js')).href),
  import(pathToFileURL(path.join(ROOT, 'server', 'build-sim.mjs')).href),
]);

const LABEL = argS('label', 'run');
const DURATION_S = Math.max(10, Number(argS('duration', '25')));
const BOT_COUNT = Math.max(7, Number(argS('bots', '99')));
const OUT_FILE = argS('out', '');
const FACS = ['US', 'RU', 'IR', 'CN', 'TR', 'IL', 'PK', 'SA'];

const CHROMIUM_EXE = '/opt/ms-playwright/chromium-1255/chrome-linux64/chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));

function percentile(arr, p) {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(3);
}
function avg(arr) {
  if (!arr.length) return 0;
  let t = 0;
  for (let i = 0; i < arr.length; i++) t += arr[i];
  return +(t / arr.length).toFixed(3);
}

// ---- Compile instrumented battle simulation from current src/ + server/src/battle-driver.js
function createInstrumentedBattleSim() {
  buildSim();
  const src = simSource(path.join(ROOT, 'src'), { host: true });
  const BROWSER_NAMES = ['window', 'self', 'document', 'localStorage', 'matchMedia', 'navigator', 'performance'];
  const harnessFn = function HARNESS_DRIVER(B) {
    const legacyBots = new Map();
    const isLegacy = typeof B.coJoin !== 'function';
    if (isLegacy) {
      const origCmd = B.cmd;
      B.cmd = (peer, d) => {
        const slot = legacyBots.get(peer);
        if (slot != null && NET.peers && NET.peers[slot]) {
          return origCmd(NET.peers[slot], d);
        }
        return origCmd(peer, d);
      };
    }
    B._harness = {
      isLegacy,
      attachLegacyBot(peer, slot) {
        legacyBots.set(peer, slot);
        NET.isSpec = NET.isSpec || {};
        NET.isSpec[peer] = 1;
        NET.specs = NET.specs || [];
        if (!NET.specs.some(s => s.peer === peer)) NET.specs.push({ peer, sv: slot });
        const si = NET.startInfo;
        if (si) {
          NET.game.emit('start', Object.assign({
            pv: si.st ? NET_PVS : NET_PV, seed: si.seed, facs: si.facs, slot,
            to: peer, map: si.map, tm: si.tm, w: si.w | 0, bm: si.bm ? 1 : 0, sp: 1, sv: 1
          }, si.st ? { st: si.st } : {}, si.pc ? { pc: si.pc } : {})).catch(() => {});
        }
        if (NET.kf) NET.kf['s:' + peer] = 0;
      },
      detachLegacyBot(peer) {
        legacyBots.delete(peer);
      },
      seedSwarm() {
        if (!G || G.over) return null;
        const cx = MAPW / 2, cy = MAPH / 2;
        const N = Math.min(8, G.teams.length - (G.reb != null ? 1 : 0));
        const kinds = ['inf', 'at', 'tank', 'arty', 'aa', 'heli', 'drone'];
        let spawned = 0;
        for (let t = 0; t < N; t++) {
          const T = G.teams[t];
          if (!T || T.reb) continue;
          T.credits = 500000;
          const [bx, by] = BASES[t] || [cx, cy];
          for (let k = 0; k < 2; k++) {
            const p1 = nearestPassXY('ground', bx + (k ? 110 : -110), by + 110);
            if (p1) addBld(t, 'barracks', p1[0], p1[1], true);
            const p2 = nearestPassXY('ground', bx + (k ? 130 : -130), by - 110);
            if (p2) addBld(t, 'factory', p2[0], p2[1], true);
          }
          const validKinds = kinds.filter(k => {
            try { return !!stats(T.fac, k) && allUnits(T.fac).includes(k); } catch { return false; }
          });
          const ang = Math.atan2(by - cy, bx - cx);
          for (let i = 0; i < 160; i++) {
            const kind = validKinds[i % validKinds.length] || 'inf';
            const s = stats(T.fac, kind);
            const isNearCenter = i < 10;
            const r = isNearCenter ? (95 + (i % 6) * 28) : (520 + (i % 16) * 44);
            const spread = ((i % 13) - 6) * 0.14;
            const a = ang + spread;
            let ux = Math.max(80, Math.min(MAPW - 80, cx + Math.cos(a) * r));
            let uy = Math.max(80, Math.min(MAPH - 80, cy + Math.sin(a) * r));
            if (s.dom === 'ground') {
              const p = nearestPassXY('ground', ux, uy);
              if (p) { ux = p[0]; uy = p[1]; }
            } else if (s.dom === 'naval') continue;
            const u = addUnit(t, kind, ux, uy);
            if (u) {
              const tx = cx + ((i % 7) - 3) * 40;
              const ty = cy + ((Math.floor(i / 7) % 7) - 3) * 40;
              setMove(u, tx, ty, 'amove');
              spawned++;
            }
          }
        }
        return { spawned, ents: G.ents.length, mapW: MAPW, mapH: MAPH };
      },
      counts() {
        return {
          t: G ? G.t : 0,
          ents: G ? G.ents.length : 0,
          liveEnts: G ? G.ents.filter(e => !e.dead).length : 0,
          proj: G && G.proj ? G.proj.length : 0,
          out: G && G.out ? G.out.length : 0,
          timers: G && G.timers ? G.timers.length : 0,
        };
      },
      positions(ids) {
        const out = {};
        if (!G || !G.byId) return out;
        for (const id of ids) {
          const e = G.byId.get(id);
          if (e && !e.dead) out[id] = [e.x, e.y];
        }
        return out;
      },
      teamUnits(slot) {
        const own = [], enemy = [];
        if (!G) return { own, enemy };
        for (const e of G.ents) {
          if (e.dead || e.isB) continue;
          if (e.team === slot) { if (own.length < 40) own.push(e.id); }
          else if (e.team >= 0 && !ally(e.team, slot)) { if (enemy.length < 30) enemy.push(e.id); }
        }
        return { own, enemy };
      },
      leakStats() {
        const len = o => (!o ? 0 : o instanceof Map || o instanceof Set ? o.size : Array.isArray(o) ? o.length : Object.keys(o).length);
        return {
          seen: len(NET.seen),
          lastHi: len(NET.lastHi),
          lastPg: len(NET.lastPg),
          lastKr: len(NET.lastKr),
          lastKrT: len(NET.lastKrT),
          edOf: len(NET.edOf),
          hpOf: len(NET.hpOf),
          ldOf: len(NET.ldOf),
          pings: len(NET.pings),
          cseq: len(NET.cseq),
          vp: len(NET.vp),
          sc: len(NET.sc),
          cs: len(NET.cs),
          sseq: len(NET.sseq),
          offT: len(NET.offT),
          coPeers: len(NET.coPeers),
          peerTeam: len(NET.peerTeam),
          isSpec: len(NET.isSpec),
          specs: len(NET.specs),
        };
      },
    };
    return B;
  };
  const body = `${src}\nconst __B = (${BATTLE_DRIVER.toString()})();\nreturn (${harnessFn.toString()})(__B);`;
  const factory = new vm.Script(`(function(${BROWSER_NAMES.join(',')}){\n${body}\n})`, { filename: 'ww3-swarm-sim.js' }).runInThisContext();
  const noop = () => {};
  const ctx2d = new Proxy({}, { get: (t, k) => (k in t ? t[k] : noop), set: () => true });
  const canvas = () => ({ width: 0, height: 0, style: {}, getContext: () => ctx2d });
  const store = new Map();
  const env = {
    window: undefined,
    self: undefined,
    document: { createElement: canvas, getElementById: () => null, hidden: true, addEventListener: noop },
    localStorage: { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) },
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    navigator: { userAgent: 'ww3-swarm-server', hardwareConcurrency: 4 },
    performance: globalThis.performance,
  };
  return factory(...BROWSER_NAMES.map(k => env[k]));
}

// ---- Battle Server (HTTP static + Lobby WS + BattleHost WS)
function startBattleServer() {
  const MIME = {
    '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
    '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp',
    '.mp3': 'audio/mpeg', '.gz': 'application/gzip', '.webmanifest': 'application/manifest+json',
    '.css': 'text/css', '.svg': 'image/svg+xml'
  };
  const rooms = new Map();
  const socksByRoom = new Map();
  const metrics = {
    measuring: false,
    measureStartMs: 0,
    measureEndMs: 0,
    tickDurations: [],
    frameDurations: [],
    txBytesById: new Map(),
    txFramesById: new Map(),
    rxFramesById: new Map(),
    oversizedClosed: 0,
    serverErrors: [],
    peakEnts: 0,
    peakProj: 0,
    peakRssMB: 0,
    rssSamples: [],
  };

  const jsonRes = (res, status, obj) => {
    res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*' });
    res.end(JSON.stringify(obj));
  };

  const server = http.createServer((req, res) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    if (u.pathname === '/health') return jsonRes(res, 200, { ok: true, service: 'ww3-swarm', battles: true, budget: { reqPct: 1, gbsPct: 1, battles: rooms.size, maxBattles: 3 } });
    if (u.pathname === '/turn') return jsonRes(res, 200, { configured: false, iceServers: [] });
    if (u.pathname === '/games') {
      const battles = [];
      for (const [code, h] of rooms) {
        const e = h.entry();
        if (e) battles.push(['b-' + code, { g: e }]);
      }
      return jsonRes(res, 200, { games: [], battles });
    }
    let p = decodeURIComponent(u.pathname);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      res.writeHead(404); return res.end();
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });

  const wss = new WebSocketServer({ noServer: true });
  const activeTimers = new Set();

  function runHostLoop(code, host) {
    let timer = null;
    const step = () => {
      timer = null;
      if (host.phase === 'closed') return;
      const t0 = performance.now();
      let next = -1;
      try {
        next = host.tick();
      } catch (e) {
        metrics.serverErrors.push('tick: ' + String(e && e.stack || e));
        next = host.shut('error');
      }
      const dur = performance.now() - t0;
      if (metrics.measuring) {
        metrics.tickDurations.push(dur);
        const c = host.sim._harness.counts();
        if (c.liveEnts > metrics.peakEnts) metrics.peakEnts = c.liveEnts;
        if (c.proj > metrics.peakProj) metrics.peakProj = c.proj;
      }
      if (next >= 0 && host.phase !== 'closed') {
        timer = setTimeout(step, next);
        activeTimers.add(timer);
      }
    };
    timer = setTimeout(step, 0);
    activeTimers.add(timer);
  }

  server.on('upgrade', (req, sock, head) => {
    const u = new URL(req.url, 'http://127.0.0.1');
    wss.handleUpgrade(req, sock, head, ws => {
      if (u.pathname === '/lobby') {
        ws.send('!w vlobby1');
        ws.send('l|[]');
        ws.send('b|[]');
        ws.on('message', raw => { if (String(raw) === 'ping') ws.send('pong'); });
        return;
      }
      const m = /^\/battle\/([a-z0-9]+)$/.exec(u.pathname);
      if (!m) { ws.send('!e bad'); ws.close(1008); return; }
      const code = m[1];
      const id = u.searchParams.get('id') || ('u-' + Math.random().toString(36).slice(2, 10));
      const own = u.searchParams.get('own') || '';
      const botSlot = u.searchParams.has('slot') ? Number(u.searchParams.get('slot')) : -1;

      let host = rooms.get(code);
      if (!host) {
        if (!own) { ws.send('!e nohost'); ws.close(4000, 'nohost'); return; }
        const sim = createInstrumentedBattleSim();
        const socks = new Map();
        socksByRoom.set(code, socks);
        host = new BattleHost({
          sim,
          code,
          ownKey: own,
          now: () => Date.now(),
          readyMs: 180000,
          maxClients: 140,
          allowCoop: true,
          log: () => {},
          send: (pid, frame) => {
            const w = socks.get(pid);
            if (!w || w.readyState !== 1) return;
            w.send(frame);
            if (metrics.measuring) {
              metrics.txBytesById.set(pid, (metrics.txBytesById.get(pid) || 0) + Buffer.byteLength(frame));
              metrics.txFramesById.set(pid, (metrics.txFramesById.get(pid) || 0) + 1);
            }
          },
          close: (pid, c, why) => {
            const w = socks.get(pid);
            socks.delete(pid);
            if (w) try { w.close(c, why); } catch {}
          },
        });
        rooms.set(code, host);
        runHostLoop(code, host);
      }

      const socks = socksByRoom.get(code);
      const why = host.admit(id, own);
      const isLegacyCoop = why === 'full' && host.sim._harness.isLegacy && botSlot >= 0 && host.phase === 'battle';
      if (why && !isLegacyCoop) {
        ws.send('!e ' + why);
        ws.close(4000, why);
        return;
      }

      socks.set(id, ws);
      if (isLegacyCoop) {
        const now = Date.now();
        host.players.set(id, { id, pres: {}, f: null, tok: null, at: now, heard: now, own: false, full: 0 });
        host.sendRaw(id, '!w ' + host.hostId);
        host.sim._harness.attachLegacyBot(id, botSlot);
      } else {
        host.join(id, own);
      }

      ws.on('message', raw => {
        const msg = String(raw);
        if (msg === 'ping') {
          if (ws.readyState === 1) ws.send('pong');
          host.heard(id);
          return;
        }
        if (msg.length > 16 * 1024) {
          metrics.oversizedClosed++;
          try { ws.close(1009, 'frame too big'); } catch {}
          return;
        }
        if (metrics.measuring) metrics.rxFramesById.set(id, (metrics.rxFramesById.get(id) || 0) + 1);
        const f0 = performance.now();
        try {
          host.frame(id, msg);
        } catch (e) {
          metrics.serverErrors.push('frame: ' + String(e && e.stack || e));
        }
        if (metrics.measuring) metrics.frameDurations.push(performance.now() - f0);
      });

      const bye = () => {
        if (socks.get(id) !== ws) return;
        socks.delete(id);
        if (isLegacyCoop) host.sim._harness.detachLegacyBot(id);
        host.leave(id);
      };
      ws.on('close', bye);
      ws.on('error', bye);
    });
  });

  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      resolve({
        url: `http://127.0.0.1:${port}`,
        wsUrl: `ws://127.0.0.1:${port}`,
        rooms,
        metrics,
        stop() {
          for (const t of activeTimers) clearTimeout(t);
          for (const h of rooms.values()) { try { h.shut('stop'); } catch {} }
          wss.close();
          server.close();
        }
      });
    });
  });
}

// ---- WebSocket Network Chaos Proxy (Latency Spikes + Jitter + Packet Loss + Out-of-Order)
function startChaosProxy(upstreamHttpUrl) {
  const up = new URL(upstreamHttpUrl);
  const upWsBase = upstreamHttpUrl.replace(/^http/, 'ws');
  const wss = new WebSocketServer({ noServer: true });
  let chaosEnabled = false;
  let chaosEpoch = 0;
  const stats = {
    framesForwarded: 0,
    framesDropped: 0,
    framesReordered: 0,
    maxInjectedDelayMs: 0,
  };
  const activeProxies = new Set();

  function oneWayDelayMs() {
    if (!chaosEnabled) return 20;
    const elapsedSec = (Date.now() - chaosEpoch) / 1000;
    const spikePhase = (Math.floor(elapsedSec / 4) % 2) === 1;
    // Normal: ~20ms one-way (40ms RTT); Spike: 200-400ms one-way +-75ms jitter (= 400-800ms RTT +-150ms jitter)
    const d = spikePhase
      ? (200 + Math.random() * 200) + (Math.random() * 150 - 75)
      : 20 + (Math.random() * 16 - 8);
    const clamped = Math.max(10, Math.round(d));
    if (clamped > stats.maxInjectedDelayMs) stats.maxInjectedDelayMs = clamped;
    return clamped;
  }

  const server = http.createServer((req, res) => {
    const r = http.request({
      host: up.hostname, port: up.port, method: req.method, path: req.url,
      headers: { ...req.headers, host: up.host }
    }, ur => {
      res.writeHead(ur.statusCode, ur.headers);
      ur.pipe(res);
    });
    r.on('error', () => { try { res.writeHead(502); res.end(); } catch {} });
    req.pipe(r);
  });

  server.on('upgrade', (req, sock, head) => {
    wss.handleUpgrade(req, sock, head, clientWs => {
      const upWs = new WSClient(upWsBase + req.url, { headers: { Origin: req.headers.origin || upstreamHttpUrl } });
      const pendingC2S = [];
      let upOpen = false;
      let holdFrame = null;
      let closed = false;
      const timers = new Set();
      const later = (ms, fn) => {
        const t = setTimeout(() => { timers.delete(t); if (!closed) fn(); }, ms);
        timers.add(t);
      };
      const entry = {
        close() {
          closed = true;
          for (const t of timers) clearTimeout(t);
          try { clientWs.close(); } catch {}
          try { upWs.close(); } catch {}
        }
      };
      activeProxies.add(entry);

      const deliverToClient = raw => {
        if (closed || clientWs.readyState !== 1) return;
        clientWs.send(raw);
        stats.framesForwarded++;
      };

      upWs.on('open', () => {
        upOpen = true;
        while (pendingC2S.length) {
          const m = pendingC2S.shift();
          later(oneWayDelayMs(), () => { if (upWs.readyState === 1) upWs.send(m); });
        }
      });

      clientWs.on('message', raw => {
        const s = String(raw);
        if (!upOpen) { pendingC2S.push(s); return; }
        later(oneWayDelayMs(), () => { if (upWs.readyState === 1) upWs.send(s); });
      });

      upWs.on('message', raw => {
        const s = String(raw);
        const isControl = s[0] === '!' || s === 'pong' || s.includes('"t":"start"') || s.includes('"t":"blob"') || s.includes('"t":"lobby"');
        const delay = oneWayDelayMs();

        if (!chaosEnabled || isControl) {
          later(delay, () => deliverToClient(s));
          return;
        }
        // 8% packet loss on state/event updates
        if (Math.random() < 0.08) {
          stats.framesDropped++;
          return;
        }
        // 15% out-of-order: hold frame and emit it 35-110ms AFTER the next frame arrives
        if (!holdFrame && Math.random() < 0.15) {
          holdFrame = s;
          stats.framesReordered++;
          return;
        }
        later(delay, () => {
          deliverToClient(s);
          if (holdFrame) {
            const delayed = holdFrame;
            holdFrame = null;
            later(35 + Math.random() * 85, () => deliverToClient(delayed));
          }
        });
      });

      const done = () => {
        if (closed) return;
        closed = true;
        activeProxies.delete(entry);
        for (const t of timers) clearTimeout(t);
        try { if (clientWs.readyState === 1) clientWs.close(); } catch {}
        try { if (upWs.readyState === 1) upWs.close(); } catch {}
      };
      clientWs.on('close', done); clientWs.on('error', done);
      upWs.on('close', done); upWs.on('error', done);
    });
  });

  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      const port = server.address().port;
      resolve({
        url: `http://127.0.0.1:${port}`,
        wsUrl: `ws://127.0.0.1:${port}`,
        stats,
        setChaos(on) { chaosEnabled = !!on; if (on) chaosEpoch = Date.now(); },
        stop() {
          for (const e of activeProxies) e.close();
          wss.close();
          server.close();
        }
      });
    });
  });
}

// ---- Bot Client Factory
function spawnBot({ wsUrl, origin, code, id, slot, faction, primary, onCmdCount }) {
  const q = `role=client&id=${encodeURIComponent(id)}&slot=${slot}`;
  const ws = new WSClient(`${wsUrl}/battle/${code}?${q}`, { headers: { Origin: origin } });
  const bot = { id, slot, ws, opened: false, started: false, closed: false, cmdTimer: null, kaTimer: null, seq: 1 };

  const sendRecs = recs => {
    if (bot.closed || ws.readyState !== 1) return;
    ws.send(recs.map(r => '|' + JSON.stringify(r)).join('\n'));
  };

  ws.on('open', () => {
    bot.opened = true;
    sendRecs([
      { k: 'p', p: { hi: { f: faction, n: 1, tok: 'tok-' + id, ed: 1, hp: 200, ...(primary ? {} : { co: slot }) }, ld: 1 } },
      { k: 'e', t: 'hello', d: { f: faction, ...(primary ? {} : { co: slot }) } }
    ]);
    bot.kaTimer = setInterval(() => {
      if (!bot.closed && ws.readyState === 1) ws.send('ping');
    }, 10000);
  });

  ws.on('message', raw => {
    const s = String(raw);
    if (!bot.started && (s.includes('"t":"start"') || s.includes('["start",'))) {
      bot.started = true;
      sendRecs([{ k: 'p', p: { rd: 1, ld: 0, pg: Date.now(), pi: 45, vp: [200, 200, 2800, 1800] } }]);
    }
  });

  ws.on('close', () => { bot.closed = true; if (bot.cmdTimer) clearInterval(bot.cmdTimer); if (bot.kaTimer) clearInterval(bot.kaTimer); });
  ws.on('error', () => {});

  bot.startSpam = (getUnits, adversarial) => {
    if (bot.cmdTimer) return;
    const intervalMs = 60 + Math.floor(Math.random() * 35); // ~10.5 - 16.6 actions/sec per bot
    let tick = 0;
    bot.cmdTimer = setInterval(() => {
      if (bot.closed || ws.readyState !== 1) return;
      tick++;
      const { own, enemy } = getUnits(slot);
      if (adversarial && tick % 4 === 0) {
        // Send malformed/flood payloads to verify defensive parsing and token-bucket rate limiting
        const badBatch = [];
        for (let j = 0; j < 28; j++) badBatch.push({ s: bot.seq++, a: { t: 'go', ids: [own[0] || 1], x: NaN, y: Infinity } });
        sendRecs([
          { k: 'p', p: { kr: Date.now(), cq: badBatch, vp: ['bad', null] } },
          { k: 'e', t: 'cmd', d: JSON.parse('{"t":"hack_cheat","__proto__":{"polluted":1},"ids":["x",-5],"x":999999,"y":-999}') }
        ]);
        onCmdCount(29);
        return;
      }
      if (!own.length) return;
      const pick = [];
      for (let i = 0; i < Math.min(5, own.length); i++) pick.push(own[(tick + i * 3) % own.length]);
      let a;
      if (tick % 9 === 0) {
        a = { t: 'q', k: ['inf', 'tank', 'at', 'aa'][tick % 4] };
      } else if (tick % 5 === 0 && enemy.length) {
        a = { t: 'atk', ids: pick, tid: enemy[tick % enemy.length] };
      } else if (tick % 17 === 0) {
        a = { t: 'stance', ids: pick, v: tick % 3 };
      } else {
        // Group of 5 units triggers sharePath & formMove
        const cx = 1400 + ((tick * 173) % 600) - 300;
        const cy = 1000 + ((tick * 211) % 500) - 250;
        a = { t: 'go', ids: pick, x: cx, y: cy, mode: 'amove' };
      }
      if (tick % 12 === 0 && !primary) {
        const vx = Math.max(0, 600 + ((tick * 137) % 1400));
        const vy = Math.max(0, 400 + ((tick * 193) % 900));
        sendRecs([
          { k: 'p', p: { pg: Date.now(), pi: 45, vp: [vx, vy, vx + 700, vy + 500], cq: [{ s: bot.seq++, a }] } }
        ]);
      } else if (tick % 6 === 0) {
        sendRecs([{ k: 'p', p: { cq: [{ s: bot.seq++, a }] } }]);
      } else {
        sendRecs([{ k: 'e', t: 'cmd', d: a }]);
      }
      onCmdCount(1);
    }, intervalMs);
  };

  bot.kill = () => {
    bot.closed = true;
    if (bot.cmdTimer) clearInterval(bot.cmdTimer);
    if (bot.kaTimer) clearInterval(bot.kaTimer);
    try { ws.terminate(); } catch {}
  };
  return bot;
}

// ---- Main Orchestration
async function main() {
  const SRV = await startBattleServer();
  const PROXY = await startChaosProxy(SRV.url);
  console.log(`[${LABEL}] Server: ${SRV.url} | Chaos Proxy: ${PROXY.url}`);

  let browser = null;
  const pageErrors = [];
  const consoleErrors = [];
  const rssTimer = setInterval(() => {
    const mb = +(process.memoryUsage().rss / 1048576).toFixed(1);
    SRV.metrics.rssSamples.push(mb);
    if (mb > SRV.metrics.peakRssMB) SRV.metrics.peakRssMB = mb;
  }, 1000);
  const rss0 = +(process.memoryUsage().rss / 1048576).toFixed(1);
  SRV.metrics.peakRssMB = rss0;

  const allBots = [];
  try {
    browser = await pw.chromium.launch({
      executablePath: CHROMIUM_EXE,
      args: [
        '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
        '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--renderer-process-limit=1'
      ]
    });
    const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
    // Point Playwright exclusively to the Chaos Proxy
    await ctx.addInitScript((proxyUrl) => {
      window.WW3_SERVER = proxyUrl;
      class BlockedPeer {
        constructor() {
          this._h = {}; this.destroyed = false; this.open = false;
          setTimeout(() => this._emit('error', Object.assign(new Error('p2p disabled'), { type: 'network' })), 20);
        }
        on(t, f) { (this._h[t] = this._h[t] || []).push(f); return this; }
        _emit(t, ...a) { for (const f of (this._h[t] || []).slice()) try { f(...a); } catch {} }
        connect() { return { on() {}, open: false, send() {} }; }
        destroy() { this.destroyed = true; } disconnect() {} reconnect() {}
      }
      Object.defineProperty(window, 'Peer', { configurable: false, get: () => BlockedPeer, set: () => {} });
      Object.defineProperty(window, 'Trystero', { configurable: false, get: () => undefined, set: () => {} });

      // Install WebGL draw-swallow early on prototypes (same rationale as orch/smooth.mjs L146) so SwiftShader doesn't stall rAF
      for (const C of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
        if (!C || !C.prototype) continue;
        for (const fn of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced', 'drawRangeElements']) {
          if (C.prototype[fn]) C.prototype[fn] = function () {};
        }
      }

      // Client telemetry + Tab-Blur instrumentation
      let simHidden = false;
      const origHiddenDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'hidden');
      Object.defineProperty(document, 'hidden', {
        configurable: true,
        get() { return simHidden || (origHiddenDesc && origHiddenDesc.get ? origHiddenDesc.get.call(this) : false); }
      });

      const M = window.__swarmMetrics = {
        active: false,
        frameDts: [],
        allDts: [],
        loopWorkMs: [],
        rafCalls: 0,
        loopCalls: 0,
        hardSnaps: 0,
        maxFrameJump: 0,
        prevPos: new Map(),
        lastFrameAt: 0,
        lastLoopAt: 0,
        suppressSnapUntil: 0,
        krSentAt: [],
        preResumeLoops: 0,
        awaitingResumeDt: false,
        postBlurFirstDt: null,
      };

      const origRaf = window.requestAnimationFrame.bind(window);
      let holdRaf = false;
      const heldCbs = [];
      window.requestAnimationFrame = (cb) => {
        if (holdRaf) { heldCbs.push(cb); return 0; }
        const isMainLoop = cb && cb.name === 'loop';
        return origRaf((ts) => {
          M.rafCalls++;
          if (isMainLoop) {
            M.loopCalls++;
            if (M.active && M.lastLoopAt && !simHidden) {
              const dt = (ts - M.lastLoopAt) / 1000;
              if (dt > 0 && dt < 20) M.frameDts.push(dt);
            }
            M.lastLoopAt = ts;
          }
          if (M.active && M.lastFrameAt && !simHidden) {
            const dt = (ts - M.lastFrameAt) / 1000;
            if (dt > 0 && dt < 20) M.allDts.push(dt);
          }
          M.lastFrameAt = ts;
          const _lw0 = isMainLoop && M.active && !simHidden ? performance.now() : 0;
          const gtBefore = isMainLoop && M.awaitingResumeDt && typeof G !== 'undefined' && G ? G.t : null;
          cb(ts);
          if (gtBefore != null && typeof G !== 'undefined' && G) {
            M.postBlurFirstDt = +Math.max(0, G.t - gtBefore).toFixed(4);
            M.awaitingResumeDt = false;
          }
          if (_lw0) M.loopWorkMs.push(performance.now() - _lw0);
          if (isMainLoop && M.active && typeof G !== 'undefined' && G && Array.isArray(G.ents)) {
            const nowP = performance.now();
            const canSnapCheck = nowP > M.suppressSnapUntil;
            for (let i = 0; i < G.ents.length; i++) {
              const e = G.ents[i];
              if (e.isB || e.dead) continue;
              const prev = M.prevPos.get(e.id);
              if (prev && canSnapCheck) {
                const j = Math.hypot(e.x - prev[0], e.y - prev[1]);
                if (j > 18) M.hardSnaps++;
                if (j > M.maxFrameJump) M.maxFrameJump = j;
              }
              if (prev) { prev[0] = e.x; prev[1] = e.y; } else M.prevPos.set(e.id, [e.x, e.y]);
            }
          }
        });
      };

      window.__simTabBlur = (on) => {
        simHidden = !!on;
        holdRaf = !!on;
        if (on) {
          M.suppressSnapUntil = performance.now() + 2500;
          document.dispatchEvent(new Event('visibilitychange'));
        } else {
          M.lastFrameAt = 0;
          M.lastLoopAt = 0;
          M.preResumeLoops = M.loopCalls;
          M.awaitingResumeDt = true;
          M.postBlurFirstDt = null;
          M.suppressSnapUntil = performance.now() + 1200;
          document.dispatchEvent(new Event('visibilitychange'));
          const cbs = heldCbs.splice(0);
          for (const cb of cbs) origRaf(cb);
        }
      };
    }, PROXY.url);

    await ctx.route('**/*', r => {
      const u = r.request().url();
      return (u.startsWith(PROXY.url) || u.startsWith(SRV.url)) ? r.continue() : r.abort();
    });

    const page = await ctx.newPage();
    page.on('pageerror', e => pageErrors.push(String(e && e.stack || e)));
    page.on('console', m => {
      if (m.type() !== 'error') return;
      const t = m.text();
      if (/ERR_FAILED|net::|WebSocket|AudioContext|autoplay|speechSynthesis/i.test(t)) return;
      consoleErrors.push(t);
    });

    await page.goto(PROXY.url + '/index.html', { waitUntil: 'load', timeout: 180000 });
    await page.waitForFunction(() => typeof newBattle === 'function' && typeof NET !== 'undefined' && NET.room, null, { timeout: 60000 });
    await page.waitForFunction(() => MODELS.ready || !MODELS.loading, null, { timeout: 180000 }).catch(() => {});
    await page.evaluate(() => {
      if (typeof SET !== 'undefined') { SET.gfx = 'low'; try { saveSet(); } catch {} try { applyGfx(); } catch {} }
      initAudio(); setup.p = 'US'; setup.map = 'fulda'; newBattle();
    });
    await page.waitForFunction(() => NET.via === 'wsb' && NET.cf && NET.cf.own && NET.cf.blob && NET.jcode, null, { timeout: 30000 });
    const code = await page.evaluate(() => NET.jcode);
    const host = SRV.rooms.get(code);
    const isLegacy = host.sim._harness.isLegacy;
    console.log(`[${LABEL}] Lobby opened (${code}), mode=${isLegacy ? 'BEFORE (unpatched)' : 'AFTER (patched)'}`);

    // Join 7 primary bots (seats 1..7)
    for (let k = 1; k < 8; k++) {
      const useProxy = k <= 2; // 2 of primary bots via proxy, 5 direct
      const b = spawnBot({
        wsUrl: useProxy ? PROXY.wsUrl : SRV.wsUrl,
        origin: useProxy ? PROXY.url : SRV.url,
        code,
        id: `bot-p${k}`,
        slot: k,
        faction: FACS[k],
        primary: true,
        onCmdCount: () => {},
      });
      allBots.push(b);
    }
    // Wait until all 8 seats appear in lobby
    const tLob = Date.now();
    while (host.order.length < 8 && Date.now() - tLob < 15000) await sleep(50);
    if (host.order.length < 8) throw new Error(`Only ${host.order.length}/8 lobby seats joined`);

    // Start the match on fulda, 4v4
    await page.evaluate(() => {
      NET.game.emit('bset', { map: 'fulda', w: 0, tm: [0, 1, 0, 1, 0, 1, 0, 1], ais: [], start: 1, seed: 1337 });
    });
    const tLoad0 = Date.now();
    while (Date.now() - tLoad0 < 240000) {
      const st = await page.evaluate(() => ({
        mode: typeof MODE !== 'undefined' ? MODE : null,
        hasG: typeof G !== 'undefined' && !!G,
        loading: !!window.LOADING,
        terr: !!(typeof G !== 'undefined' && G && G.terrain),
        paused: !!(typeof G !== 'undefined' && G && G.paused),
        modelsReady: typeof MODELS !== 'undefined' ? !!MODELS.ready : null,
        loadStep: document.querySelector('#loadLbl, #loadStep, .loadLbl')?.textContent || '',
      }));
      if (st.mode === 'client' && st.hasG && !st.loading && st.terr && !st.paused) break;
      if (((Date.now() - tLoad0) % 10000) < 550) {
        console.log(`[${LABEL}] Waiting load (${((Date.now() - tLoad0) / 1000).toFixed(0)}s): host=${host.phase} go=${!!host.go} client=${JSON.stringify(st)} errs=${pageErrors.length}`);
        if (pageErrors.length) console.log('  pageErrors:', pageErrors.slice(-3));
      }
      await sleep(500);
    }
    {
      const ok = await page.evaluate(() => MODE === 'client' && typeof G !== 'undefined' && G && !window.LOADING && G.terrain && !G.paused);
      if (!ok) throw new Error('Timed out waiting for Playwright battle load; host.phase=' + host.phase + ' pageErrors=' + JSON.stringify(pageErrors));
    }
    while (!host.go) await sleep(50);

    // Install WebGL draw-swallow (same technique as orch/smooth.mjs L146) so SwiftShader pixel fill doesn't stall rAF
    await page.evaluate(() => {
      window.__swarmMetrics.loopCalls = 0;
      if (typeof R3 !== 'undefined' && R3) {
        const gl = R3.getContext();
        for (const fn of ['drawElements', 'drawElementsInstanced', 'drawArrays', 'drawArraysInstanced', 'drawRangeElements']) {
          if (gl && gl[fn]) gl[fn] = function () {};
        }
      }
    });
    const seedInfo = host.sim._harness.seedSwarm();
    const warmupStart = Date.now();
    await page.evaluate(([w, h]) => {
      if (typeof centerOn === 'function') centerOn(w / 2, h / 2, true);
      cam.dist = 380; cam.td = 380;
    }, [seedInfo.mapW, seedInfo.mapH]);
    await page.waitForFunction(() => window.__swarmMetrics.loopCalls >= 4, null, { timeout: 30000 }).catch(() => {});
    const initialSyncWarmupMs = Date.now() - warmupStart;
    console.log(`[${LABEL}] Initial post-seed sync+mesh warmup: ${initialSyncWarmupMs} ms`);

    // Connect remaining 92 bots in batches so all 100 clients connect reliably
    let totalCmdsIssued = 0;
    for (let k = 8; k <= BOT_COUNT; k++) {
      const slot = 1 + ((k - 8) % 7); // teams 1..7 so Team 0 stays Playwright's own army
      const useProxy = k <= 35;
      const b = spawnBot({
        wsUrl: useProxy ? PROXY.wsUrl : SRV.wsUrl,
        origin: useProxy ? PROXY.url : SRV.url,
        code,
        id: `bot-c${k}`,
        slot,
        faction: FACS[slot],
        primary: false,
        onCmdCount: n => { totalCmdsIssued += n; },
      });
      allBots.push(b);
      if (k % 20 === 0) await sleep(30);
    }
    const tJoin = Date.now();
    while (host.players.size < 1 + BOT_COUNT && Date.now() - tJoin < 30000) await sleep(100);
    console.log(`[${LABEL}] Connected clients=${host.players.size}/${1 + BOT_COUNT}, seeded=${seedInfo.ents} entities`);

    // Test oversized packet close (1009) on a separate probe socket
    await new Promise(res => {
      const probe = new WSClient(`${SRV.wsUrl}/battle/${code}?role=client&id=probe-big&slot=1`, { headers: { Origin: SRV.url } });
      probe.on('open', () => { probe.send('|' + 'x'.repeat(20 * 1024)); });
      probe.on('close', () => res());
      setTimeout(res, 1500);
    });

    // Enable Chaos Proxy & Measurement Window
    const baseWsStats = await page.evaluate(() => ({ ...window.__ww3WsStats }));
    SRV.metrics.txBytesById.clear();
    SRV.metrics.txFramesById.clear();
    SRV.metrics.rxFramesById.clear();
    SRV.metrics.tickDurations.length = 0;
    SRV.metrics.frameDurations.length = 0;
    SRV.metrics.measuring = true;
    SRV.metrics.measureStartMs = Date.now();
    PROXY.setChaos(true);

    await page.evaluate(() => {
      const M = window.__swarmMetrics;
      M.frameDts.length = 0;
      M.allDts.length = 0;
      M.loopWorkMs.length = 0;
      M.loopCalls = 0;
      M.rafCalls = 0;
      M.hardSnaps = 0;
      M.maxFrameJump = 0;
      M.prevPos.clear();
      M.lastFrameAt = 0;
      M.lastLoopAt = 0;
      if (typeof FT_N !== 'undefined') { FT_N = 0; FT_I = 0; }
      M.active = true;
    });

    // Start 10-20 cmd/sec spam on all 99 bots (first 5 non-primary bots also inject malformed packets)
    const getUnits = slot => host.sim._harness.teamUnits(slot);
    allBots.forEach((b, idx) => b.startSpam(getUnits, idx >= 7 && idx < 12));

    const desyncRaw = [];
    const desyncComp = [];
    let churnWaves = 0;
    let tabBlurResult = null;
    let pwOrders = 0;

    // Measurement loop
    const startT = Date.now();
    let nextDesyncAt = startT + 300;
    let nextOrderAt = startT + 1200;
    let churn1Done = false, churn2Done = false, blurDone = false;

    while (Date.now() - startT < DURATION_S * 1000) {
      const now = Date.now();
      const elapsedS = (now - startT) / 1000;

      // Connection Churn Wave 1 (t=7s) and Wave 2 (t=15s): drop 20 bots abruptly and reconnect 20 fresh bots
      if (!churn1Done && elapsedS >= 7) {
        churn1Done = true;
        const victims = allBots.slice(20, 40);
        for (const v of victims) v.kill();
        await sleep(350);
        for (let j = 0; j < victims.length; j++) {
          const old = victims[j];
          const nb = spawnBot({
            wsUrl: SRV.wsUrl, origin: SRV.url, code,
            id: `bot-r1-${j}`, slot: old.slot, faction: FACS[old.slot], primary: false,
            onCmdCount: n => { totalCmdsIssued += n; },
          });
          nb.startSpam(getUnits, false);
          allBots[20 + j] = nb;
        }
        churnWaves++;
      }
      if (!churn2Done && elapsedS >= 15) {
        churn2Done = true;
        const victims = allBots.slice(50, 70);
        for (const v of victims) v.kill();
        await sleep(350);
        for (let j = 0; j < victims.length; j++) {
          const old = victims[j];
          const nb = spawnBot({
            wsUrl: SRV.wsUrl, origin: SRV.url, code,
            id: `bot-r2-${j}`, slot: old.slot, faction: FACS[old.slot], primary: false,
            onCmdCount: n => { totalCmdsIssued += n; },
          });
          nb.startSpam(getUnits, false);
          allBots[50 + j] = nb;
        }
        churnWaves++;
      }

      // Tab-blur & resume check at t = DURATION_S - 5s
      if (!blurDone && elapsedS >= DURATION_S - 5) {
        blurDone = true;
        await page.evaluate(() => window.__simTabBlur(true));
        await sleep(1400);
        const preBlur = await page.evaluate(() => ({
          lastRx: NET.lastRx || 0,
          liveUnits: G.ents.filter(e => !e.isB && !e.dead && !e.gone).length,
          krW: NET.krW || 0,
          frames: window.__swarmMetrics.frameDts.length,
          loopCalls: window.__swarmMetrics.loopCalls,
        }));
        const resumeWall = Date.now();
        await page.evaluate(() => window.__simTabBlur(false));
        await sleep(900);
        const postBlur = await page.evaluate(() => {
          const M = window.__swarmMetrics;
          const dts = M.frameDts;
          return {
            lastRx: NET.lastRx || 0,
            liveUnits: G.ents.filter(e => !e.isB && !e.dead && !e.gone).length,
            krW: NET.krW || 0,
            newFrames: M.loopCalls - (M.preResumeLoops || 0),
            firstClientDt: M.postBlurFirstDt,
            lastDt: dts.length ? dts[dts.length - 1] : 0,
          };
        });
        tabBlurResult = {
          keyframeRequested: postBlur.krW > preBlur.krW,
          newSnapshotApplied: postBlur.lastRx > preBlur.lastRx,
          unitDropPct: preBlur.liveUnits > 0 ? +(((preBlur.liveUnits - postBlur.liveUnits) / preBlur.liveUnits) * 100).toFixed(1) : 0,
          resumedFrames: postBlur.newFrames,
          firstClientDt: postBlur.firstClientDt,
          firstFrameDtClamped: postBlur.newFrames > 0 && (postBlur.firstClientDt != null ? postBlur.firstClientDt <= 0.055 : postBlur.lastDt <= 0.055),
          elapsedMs: Date.now() - resumeWall,
        };
      }

      // Playwright issues real Team-0 orders & gentle camera pan
      if (now >= nextOrderAt) {
        nextOrderAt = now + 1200;
        pwOrders++;
        await page.evaluate((k) => {
          const us = G.ents.filter(e => !e.isB && e.team === ME && !e.dead).slice(0, 8).map(e => e.id);
          if (us.length) {
            const x = MAPW / 2 + ((k % 3) - 1) * 140;
            const y = MAPH / 2 + (((k + 1) % 3) - 1) * 120;
            doAct({ t: 'go', ids: us, x, y, mode: 'amove' });
          }
          cam.tx = MAPW / 2 + Math.sin(k * 0.7) * 180;
          cam.ty = MAPH / 2 + Math.cos(k * 0.5) * 140;
        }, pwOrders);
      }

      // Desync measurement (compare Playwright moving units vs authoritative server positions)
      if (now >= nextDesyncAt && !blurDone) {
        nextDesyncAt = now + 250;
        const clientSample = await page.evaluate(() => {
          if (!G || !G.ents) return null;
          const rows = [];
          for (let i = 0; i < G.ents.length && rows.length < 40; i++) {
            const e = G.ents[i];
            if (e.isB || e.dead || e.gone) continue;
            if (Math.abs(e.x - cam.x) > 550 || Math.abs(e.y - cam.y) > 450) continue;
            rows.push([e.id, e.x, e.y, e.authX ?? null, e.authY ?? null]);
          }
          return { rows, t: G.t, interpD: NET.interpD || 0 };
        });
        if (clientSample && clientSample.rows.length) {
          const authPos = host.sim._harness.positions(clientSample.rows.map(r => r[0]));
          for (const [id, cx, cy, ax, ay] of clientSample.rows) {
            const sp = authPos[id];
            if (!sp) continue;
            const rawD = Math.hypot(cx - sp[0], cy - sp[1]);
            desyncRaw.push(rawD);
            if (ax != null && ay != null) {
              desyncComp.push(Math.hypot(ax - sp[0], ay - sp[1]));
            } else {
              desyncComp.push(rawD);
            }
          }
        }
      }

      await sleep(50);
    }

    SRV.metrics.measuring = false;
    SRV.metrics.measureEndMs = Date.now();
    const measSec = (SRV.metrics.measureEndMs - SRV.metrics.measureStartMs) / 1000;

    // Collect Playwright client final telemetry
    const endWsStats = await page.evaluate(() => ({ ...window.__ww3WsStats }));
    const pwSummary = await page.evaluate(() => {
      const M = window.__swarmMetrics;
      const dts = M.frameDts.length ? M.frameDts.slice() : M.allDts.slice();
      let fpsAvg = 0, fps1Low = 0, frameP99 = 0;
      if (dts.length >= 2) {
        const total = dts.reduce((s, d) => s + d, 0);
        fpsAvg = +(dts.length / total).toFixed(1);
        const s = dts.slice().sort((a, b) => a - b);
        const n1 = Math.max(1, Math.floor(s.length * 0.01));
        let slowSum = 0;
        for (let i = s.length - n1; i < s.length; i++) slowSum += s[i];
        fps1Low = +(n1 / slowSum).toFixed(1);
        frameP99 = +(s[Math.min(s.length - 1, Math.floor(0.99 * s.length))] * 1000).toFixed(2);
      }
      const w = M.loopWorkMs.slice();
      let loopCpuAvgMs = 0, loopCpuP99Ms = 0, loopCpu1LowFps = 0;
      if (w.length >= 2) {
        loopCpuAvgMs = +(w.reduce((s, x) => s + x, 0) / w.length).toFixed(2);
        const ws = w.slice().sort((a, b) => a - b);
        loopCpuP99Ms = +ws[Math.min(ws.length - 1, Math.floor(0.99 * ws.length))].toFixed(2);
        const n1 = Math.max(1, Math.floor(ws.length * 0.01));
        let slowMs = 0;
        for (let i = ws.length - n1; i < ws.length; i++) slowMs += Math.max(16.67, ws[i]);
        loopCpu1LowFps = +(1000 / (slowMs / n1)).toFixed(1);
      }
      return {
        frames: M.frameDts.length,
        allRafFrames: M.allDts.length,
        rafCalls: M.rafCalls,
        loopCalls: M.loopCalls,
        ftN: typeof FT_N !== 'undefined' ? FT_N : 0,
        fpsAvg,
        fps1Low,
        frameP99Ms: frameP99,
        loopCpuAvgMs,
        loopCpuP99Ms,
        loopCpu1LowFps,
        qualFps: typeof QUAL !== 'undefined' ? Math.round(QUAL.fps || 0) : 0,
        qualLv: typeof QUAL !== 'undefined' ? (QUAL.lv || 0) : 0,
        hardSnaps: M.hardSnaps,
        maxFrameJump: +M.maxFrameJump.toFixed(2),
        dropCnt: NET.dropCnt || 0,
        oooDropCnt: NET.oooDropCnt || 0,
        lastSeq: NET.lastSeq || 0,
        interpD: +(NET.interpD || 0).toFixed(3),
        clientEnts: G ? G.ents.length : 0,
      };
    });

    // Disconnect all bots and measure post-churn leak stats
    for (const b of allBots) b.kill();
    const tClose = Date.now();
    while (host.players.size > 1 && Date.now() - tClose < 2500) await sleep(50);
    await sleep(200);
    const leaks = host.sim._harness.leakStats();
    const leakTotal = Object.values(leaks).reduce((s, v) => s + (v || 0), 0);
    const counts = host.sim._harness.counts();

    // Bandwidth calculations
    const pwId = host.order[0];
    const pwTxBytes = SRV.metrics.txBytesById.get(pwId) || 0;
    const pwKbps = +(pwTxBytes / 1024 / measSec).toFixed(2);
    const pwClientRxKbps = +((endWsStats.rxB - baseWsStats.rxB) / 1024 / measSec).toFixed(2);

    let totalTxBytes = 0;
    const botKbpsList = [];
    for (const [pid, bytes] of SRV.metrics.txBytesById) {
      totalTxBytes += bytes;
      if (pid !== pwId) botKbpsList.push(bytes / 1024 / measSec);
    }
    const clientCount = Math.max(1, SRV.metrics.txBytesById.size);
    const avgClientKbps = +(totalTxBytes / 1024 / measSec / clientCount).toFixed(2);
    const avgBotKbps = avg(botKbpsList);
    const totalServerKbps = +(totalTxBytes / 1024 / measSec).toFixed(1);
    const rssEnd = +(process.memoryUsage().rss / 1048576).toFixed(1);

    const report = {
      label: LABEL,
      mode: isLegacy ? 'before' : 'after',
      timestamp: new Date().toISOString(),
      config: { totalClients: 1 + BOT_COUNT, durationSec: +measSec.toFixed(2), map: 'fulda', churnWaves },
      battle: {
        peakEnts: SRV.metrics.peakEnts,
        endEnts: counts.liveEnts,
        peakProj: SRV.metrics.peakProj,
        simTimeSec: +counts.t.toFixed(2),
        totalCmdsIssued,
        rlStats: host.rlStats || null,
        oversizedClosed: SRV.metrics.oversizedClosed,
      },
      server: {
        tickCount: SRV.metrics.tickDurations.length,
        tickAvgMs: avg(SRV.metrics.tickDurations),
        tickP95Ms: percentile(SRV.metrics.tickDurations, 0.95),
        tickP99Ms: percentile(SRV.metrics.tickDurations, 0.99),
        tickMaxMs: SRV.metrics.tickDurations.length ? +Math.max(...SRV.metrics.tickDurations).toFixed(3) : 0,
        frameAvgMs: avg(SRV.metrics.frameDurations),
        frameP99Ms: percentile(SRV.metrics.frameDurations, 0.99),
        rssStartMB: rss0,
        rssPeakMB: SRV.metrics.peakRssMB,
        rssEndMB: rssEnd,
        rssGrowthMB: +(SRV.metrics.peakRssMB - rss0).toFixed(1),
        leakTotalKeys: leakTotal,
        leakStatsAfterDisconnect: leaks,
        remainingPlayersInHost: host.players.size,
      },
      bandwidth: {
        playwrightServerTxKbps: pwKbps,
        playwrightClientRxKbps: pwClientRxKbps,
        avgBotKbps: +avgBotKbps.toFixed(2),
        avgPerClientKbps: avgClientKbps,
        totalServerEgressKbps: totalServerKbps,
        clientsMeasured: clientCount,
      },
      client: {
        initialSyncWarmupMs,
        ...pwSummary,
        desyncRawMean: avg(desyncRaw),
        desyncRawP95: percentile(desyncRaw, 0.95),
        desyncRawMax: desyncRaw.length ? +Math.max(...desyncRaw).toFixed(2) : 0,
        desyncAuthMean: avg(desyncComp),
        desyncAuthP95: percentile(desyncComp, 0.95),
        desyncAuthMax: desyncComp.length ? +Math.max(...desyncComp).toFixed(2) : 0,
        tabBlurRecovery: tabBlurResult,
      },
      chaos: PROXY.stats,
      errors: {
        serverErrors: SRV.metrics.serverErrors,
        pageErrors,
        consoleErrors,
        totalUncaughtErrors: SRV.metrics.serverErrors.length + pageErrors.length + consoleErrors.length,
      },
    };

    console.log(`\n=== SWARM BENCHMARK [${LABEL}] ===`);
    console.log(JSON.stringify(report, null, 2));
    if (OUT_FILE) {
      fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
      fs.writeFileSync(OUT_FILE, JSON.stringify(report, null, 2));
      console.log(`Saved telemetry to ${OUT_FILE}`);
    }
  } finally {
    clearInterval(rssTimer);
    for (const b of allBots) try { b.kill(); } catch {}
    if (browser) try { await browser.close(); } catch {}
    try { PROXY.stop(); } catch {}
    try { SRV.stop(); } catch {}
  }
}

main().catch(e => {
  console.error('SWARM HARNESS ERROR:', e);
  process.exit(1);
});

// 8-player global online multiplayer stress & sync test (runs in plain Node, ~20-30 s).
// Runs a real BattleHost (server/src/battle.js + server/gen/battle-sim.js) with 8 simulated human clients
// executing the real client netcode (src/07-net.js applySnap/clientTick/applyEvents/applyTeam/doAct + 07b-ckpt.js)
// across realistic cross-world latencies, jitter, TCP bursts/stalls, mid-game disconnect/rejoin, and server restart.
//
//   node orch/mp8-global.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildSim } from '../server/build-sim.mjs';
import { BattleHost, STEP } from '../server/src/battle.js';
import { simSource } from './headless.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
buildSim();
const { createBattleSim } = await import('../server/gen/battle-sim.js');

// 8 global regions: one-way latency (ms), jitter (ms), periodic stall chance, region label
const REGIONS = [
  { name: 'ME-Beirut',    rtt: 30,  jit: 6,  stallP: 0.000, loadMs: 400 },
  { name: 'EU-London',    rtt: 100, jit: 14, stallP: 0.002, loadMs: 700 },
  { name: 'NA-NewYork',   rtt: 175, jit: 20, stallP: 0.003, loadMs: 900 },
  { name: 'AS-Singapore', rtt: 195, jit: 25, stallP: 0.004, loadMs: 1100 },
  { name: 'NA-LosAngeles',rtt: 260, jit: 30, stallP: 0.005, loadMs: 1200 },
  { name: 'SA-SaoPaulo',  rtt: 310, jit: 45, stallP: 0.006, loadMs: 1400 },
  { name: 'OC-Sydney',    rtt: 345, jit: 40, stallP: 0.006, loadMs: 1500 },
  { name: 'AF-Mobile',    rtt: 410, jit: 85, stallP: 0.015, loadMs: 1800 },
];

// Build a lightweight real-client sandbox that runs src/01..03 + 07a + 07b + 07-net client functions
const simSrc = simSource(path.join(ROOT, 'src'), { host: true });
const netSrc = fs.readFileSync(path.join(ROOT, 'src', '07-net.js'), 'utf8');

function createClientInstance(slotIndex, region) {
  const noop = () => {};
  const ctx2d = new Proxy({}, { get: (t, k) => (k in t ? t[k] : noop), set: () => true });
  const canvas = () => ({ width: 200, height: 140, style: {}, getContext: () => ctx2d });
  const store = new Map();
  const els = new Map();
  const mkEl = id => {
    const e = { id, textContent: '', innerHTML: '', value: '', hidden: false, disabled: false, style: {},
      classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
      append: noop, appendChild: noop, remove: noop, setAttribute: noop, querySelector: () => null, querySelectorAll: () => [] };
    els.set(id, e);
    return e;
  };
  const document = {
    createElement: k => (k === 'canvas' ? canvas() : mkEl('')),
    getElementById: id => els.get(id) || mkEl(id),
    body: { classList: { add: noop, remove: noop }, appendChild: noop, append: noop },
    hidden: false, addEventListener: noop, referrer: ''
  };
  const $ = id => document.getElementById(id);
  const localStorage = { getItem: k => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: k => store.delete(k) };
  const sessionStorage = { getItem: k => (store.has('s:' + k) ? store.get('s:' + k) : null), setItem: (k, v) => store.set('s:' + k, String(v)), removeItem: k => store.delete('s:' + k) };
  const location = { protocol: 'https:', hostname: 'worldwar3.abdullah-haidar5.workers.dev', href: 'https://worldwar3.abdullah-haidar5.workers.dev/', hash: '' };
  const matchMedia = () => ({ matches: false, addEventListener: noop });
  const navigator = { userAgent: 'ww3-test', hardwareConcurrency: 4 };
  const FXH = new Proxy({}, { get: () => noop });
  const RP = { on: false };
  const LK = { watch: noop, forget: noop, invite: () => null, cd: { t0: 0, off: 0 }, cdLine: () => null, empty: () => mkEl('') };
  const GLB = { me: { f: null, t: -1, r: 0, c: -1 }, roster: null };
  const setup = { p: 'US', map: 'fulda', w: 0 };
  const windowObj = { WW3_P2P: true, LOADING: false };
  let simClock = 0;
  const fakePerf = { now: () => simClock };

  const wrapped = `
    ${simSrc}
    var pushLog = typeof pushLog === 'function' ? pushLog : () => {};
    var showElim = typeof showElim === 'function' ? showElim : () => {};
    var initAudio = typeof initAudio === 'function' ? initAudio : () => {};
    var facCards = typeof facCards === 'function' ? facCards : () => {};
    var pcLoad = typeof pcLoad === 'function' ? pcLoad : () => -1;
    var pcSave = typeof pcSave === 'function' ? pcSave : () => {};
    var idPayload = typeof idPayload === 'function' ? idPayload : () => null;
    var idClean = typeof idClean === 'function' ? idClean : x => x;
    var idLobbyIds = typeof idLobbyIds === 'function' ? idLobbyIds : () => [];
    var mplShow = () => ({ play: { disabled: false, classList: { contains: () => false } }, foot: { append: () => {} } });
    var mplHide = () => {}, glBroadcast = () => {}, glSend = () => {}, glLanding = () => {};
    var persCode = typeof persCode === 'function' ? persCode : x => x | 0;
    var persSel = () => null, spotsKey = () => '', spotsDraw = () => {}, spotsHit = () => -1, spotsCycle = x => x, spotsNote = () => '';
    var pcTakenOf = () => new Set(), pcFree = () => -1;
    function startMP(mode, seed, facs, slot, map, tm, aiD, st, ids, rl, bm, pc) {
      NET.lastSnapT = 0; NET.sc = {}; NET.kf = {}; NET.kt = {}; NET.cseq = {}; NET.cseqSlot = [];
      NET.ckAk = null; NET.ckOut = null; NET.sbSlot = null; NET.iaDev = 0; NET.tgC = null; NET.tgS = null;
      NET.ver = null; NET.sk = null; NET.gq = []; NET.civQ = []; NET.snapTo = []; NET.ia = 0; NET.rxW = 0; NET.prevT = 0;
      MODE = mode; ME = slot | 0;
      TERR_DEFER = true;
      try { newGame(Object.assign({ seed, facs, ai: facs.map(() => false), map, tm, w: 0 }, st ? { st } : {}, pc ? { pc } : {})); }
      finally { TERR_DEFER = false; }
      G.headless = true;
    }
    ${netSrc}
    return {
      setClock: ms => { simClock = ms; },
      getG: () => G,
      getNET: () => NET,
      getMODE: () => MODE,
      getME: () => ME,
      getFKEYS: () => FKEYS,
      setSetup: (f, m) => { setup.p = f; if (m) setup.map = m; },
      startClient: (d) => {
        NET.sv = d.sv ? 1 : 0; NET.spec = 0; NET.specAll = 0;
        startMP('client', d.seed | 0, d.facs, d.slot | 0, d.map, d.tm, null, stClean(d.st, d.facs.length), null, 0, 0, pcClean(d.pc, d.facs.length));
      },
      applySnap: d => applySnap(d),
      applyEvents: d => applyEvents(d),
      applyTeam: d => applyTeam(d),
      clientTick: dt => clientTick(dt),
      ckReceive: d => ckReceive(d),
      ckUnpack: s => ckUnpack(s),
      ckRestore: ck => ckRestore(ck),
      doAct: a => doAct(a),
      askKeyframe: () => askKeyframe(),
      bindRoom: r => { NET.game = r; NET.hostPeer = 'ww3-test8p'; NET.myPeer = r.myId; NET.jcode = 'test8p'; NET.baseCode = 'test8p'; NET.via = 'wsb'; NET.tok = 'tok' + ${slotIndex}; NET.cq = []; NET.cs = 1000 * (${slotIndex} + 1); },
      stats: () => ({
        ents: G ? G.ents.length : 0,
        t: G ? G.t : 0,
        lastSnapT: NET.lastSnapT || 0,
        ia: NET.ia || 0,
        iaDev: NET.iaDev || 0,
        iv: NET.iv || 0,
        ping: NET.ping || 0,
        isStandby: !!NET.isStandby,
        hasCk: !!NET.lastCk,
        cqLen: (NET.cq || []).length,
        credits: G && G.teams[ME] ? Math.floor(G.teams[ME].credits) : 0,
        view: G ? G.ents.filter(e => !e.dead && !e.gone).map(e => [e.id, e.kind, e.team, Math.round(e.x), Math.round(e.y), Math.round(e.hp), e.isB ? 1 : 0]) : []
      })
    };
  `;
  const factory = new Function(
    'window', 'self', 'document', 'localStorage', 'sessionStorage', 'location',
    'matchMedia', 'navigator', 'performance', 'FXH', 'RP', 'LK', 'GLB', 'simClockRef',
    wrapped
  );
  const api = factory(windowObj, windowObj, document, localStorage, sessionStorage, location, matchMedia, navigator, fakePerf, FXH, RP, LK, GLB, null);
  // Also override Date.now? We only need performance.now synced with virtual clock.
  return { slot: slotIndex, id: 'ww3p-reg' + slotIndex, region, api, setClock: ms => { simClock = ms; api.setClock(ms); } };
}

// Deterministic PRNG for network jitter/stalls
let rngS = 424242;
const rand = () => { rngS = (rngS + 0x6d2b79f5) | 0; let t = Math.imul(rngS ^ (rngS >>> 15), 1 | rngS); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

// Simulated ordered reliable WebSocket pipe per player (models TCP head-of-line blocking + cross-world RTT + jitter + periodic stalls)
class GlobalLink {
  constructor(region) {
    this.region = region;
    this.c2s = []; // { at, msg }
    this.s2c = []; // { at, msg }
    this.c2sLastAt = 0;
    this.s2cLastAt = 0;
    this.downUntil = 0;
    this.rxBytes = 0;
    this.txBytes = 0;
    this.rxFrames = 0;
    this.txFrames = 0;
    this.maxFrameBytes = 0;
    this.stalls = 0;
  }
  delay(dir) {
    const oneWay = this.region.rtt / 2;
    const jit = (rand() * 2 - 1) * this.region.jit;
    let stall = 0;
    if (rand() < this.region.stallP) { stall = 180 + rand() * 320; this.stalls++; }
    return Math.max(5, oneWay + jit + stall);
  }
  sendC2S(now, msg) {
    if (now < this.downUntil) return;
    const at = Math.max(this.c2sLastAt, now + this.delay('c2s'));
    this.c2sLastAt = at;
    this.txBytes += msg.length;
    this.txFrames++;
    this.c2s.push({ at, msg });
  }
  sendS2C(now, msg) {
    if (now < this.downUntil) return;
    const at = Math.max(this.s2cLastAt, now + this.delay('s2c'));
    this.s2cLastAt = at;
    this.rxBytes += msg.length;
    this.rxFrames++;
    if (msg.length > this.maxFrameBytes) this.maxFrameBytes = msg.length;
    this.s2c.push({ at, msg });
  }
  drainC2S(now) {
    const out = [];
    while (this.c2s.length && this.c2s[0].at <= now) out.push(this.c2s.shift().msg);
    return out;
  }
  drainS2C(now) {
    const out = [];
    while (this.s2c.length && this.s2c[0].at <= now) out.push(this.s2c.shift().msg);
    return out;
  }
}

console.log('=== 8-PLAYER GLOBAL MULTIPLAYER STRESS TEST ===');
const sim = createBattleSim();
const FACS = sim.facs.slice(0, 8);
let vNow = 10000;
let savedCk = null;
const links = new Map();
const clients = [];

const host = new BattleHost({
  sim,
  code: 'test8p',
  ownKey: 'ownerkey12345',
  seed: 12345,
  now: () => vNow,
  overrunGuard: true,
  send: (id, frame) => { const L = links.get(id); if (L) L.sendS2C(vNow, frame); },
  close: (id, code, why) => { const L = links.get(id); if (L) L.closed = { code, why }; },
  save: rec => { savedCk = rec; },
  log: m => console.log('  [server]', m),
});

// Create 8 clients in 8 global regions
const clientMetrics = [];
for (let i = 0; i < 8; i++) {
  const c = createClientInstance(i, REGIONS[i]);
  c.api.setSetup(FACS[i], 'fulda');
  const L = new GlobalLink(REGIONS[i]);
  links.set(c.id, L);
  const myPres = {};
  const room = {
    myId: c.id,
    emit: (t, d) => { L.sendC2S(vNow, '|' + JSON.stringify({ k: 'e', t, d })); return Promise.resolve(); },
    presence: p => { for (const k in p) { if (p[k] === null) delete myPres[k]; else myPres[k] = p[k]; } L.sendC2S(vNow, '|' + JSON.stringify({ k: 'p', p: myPres })); return Promise.resolve(); },
    buffered: () => 0,
    peers: () => [],
  };
  c.api.bindRoom(room);
  c.room = room;
  c.link = L;
  c.started = false;
  c.readySent = false;
  c.lastRx = 0;
  c.maxGapMs = 0;
  c.maxJumpPx = 0;
  c.flickerDrops = 0;
  c.krRequests = 0;
  c.prevPos = new Map();
  c.prevAlive = new Set();
  c.ordersSent = 0;
  clients.push(c);
}

// Helper: deliver incoming server frames to a client
function deliverToClient(c, frame) {
  if (frame.startsWith('!')) return;
  for (const r of frame.indexOf('\n') < 0 ? [frame] : frame.split('\n')) {
    const idx = r.indexOf('|'); if (idx < 0) continue;
    let m; try { m = JSON.parse(r.slice(idx + 1)); } catch { continue; }
    if (m.k !== 'e') continue;
    const t = m.t, d = m.d;
    if (t === 'start') {
      if (!c.started) {
        c.started = true;
        c.startAt = vNow;
        c.api.startClient(d);
      }
    } else if (t === 'b' && d && Array.isArray(d.m)) {
      if (c.lastRx) c.maxGapMs = Math.max(c.maxGapMs, vNow - c.lastRx);
      c.lastRx = vNow;
      for (const [mt, md] of d.m) {
        if (mt === 'snap') {
          const prevKr = c.api.getNET().krW || 0;
          c.api.applySnap(md);
          if ((c.api.getNET().krW || 0) !== prevKr) c.krRequests++;
        } else if (mt === 'evt') c.api.applyEvents(md);
        else if (mt === 'team') c.api.applyTeam(md);
      }
    } else if (t === 'snap') {
      if (c.lastRx) c.maxGapMs = Math.max(c.maxGapMs, vNow - c.lastRx);
      c.lastRx = vNow;
      c.api.applySnap(d);
    } else if (t === 'evt') c.api.applyEvents(d);
    else if (t === 'team') c.api.applyTeam(d);
    else if (t === 'ck') c.api.ckReceive(d);
    else if (t === 'pong') {
      const rtt = vNow - (+d.t || 0);
      if (rtt >= 0 && rtt < 20000) {
        const N = c.api.getNET();
        N.ping = N.ping ? N.ping * 0.7 + rtt * 0.3 : rtt;
      }
    }
  }
}

// Phase 1: 8 players join lobby across the world
const tSetup0 = performance.now();
for (let i = 0; i < 8; i++) {
  const c = clients[i];
  const why = host.admit(c.id, i === 0 ? 'ownerkey12345' : '');
  if (why) throw new Error(`admit p${i} failed: ${why}`);
  host.join(c.id, i === 0 ? 'ownerkey12345' : '');
  c.room.presence({ hi: { f: FACS[i], n: 1, tok: 'tok' + i, ed: 1, hp: 300 - i * 20 } });
}

// Advance virtual time for all 8 global clients + BattleHost
async function stepWorld(durationMs, onTick) {
  const end = vNow + durationMs;
  let nextHostAt = vNow;
  let nextPingAt = vNow + 1000;
  let hostCpuMs = 0, hostMaxTickMs = 0, hostTicks = 0, iter = 0;
  while (vNow < end) {
    vNow += 16.6666667;
    if (++iter % 30 === 0) await new Promise(r => setTimeout(r, 0));
    // Deliver client -> server frames
    for (const c of clients) {
      c.setClock(vNow);
      for (const msg of c.link.drainC2S(vNow)) host.frame(c.id, msg);
    }
    // Run server tick when due
    if (vNow >= nextHostAt) {
      const t0 = performance.now();
      const wait = host.tick();
      const dt = performance.now() - t0;
      hostCpuMs += dt; hostTicks++;
      if (dt > hostMaxTickMs) hostMaxTickMs = dt;
      if (wait < 0) throw new Error('BattleHost shut down prematurely!');
      nextHostAt = vNow + wait;
    }
    // Deliver server -> client frames + clientTick
    for (const c of clients) {
      for (const msg of c.link.drainS2C(vNow)) deliverToClient(c, msg);
      if (c.started) {
        if (!c.readySent && vNow - c.startAt >= c.region.loadMs) {
          c.readySent = true;
          c.room.presence({ rd: 1, ld: 0 });
        }
        c.api.clientTick(STEP);
        // Track flicker drops & frame-to-frame jumps on client units
        const G = c.api.getG();
        const curAlive = new Set();
        for (const e of G.ents) {
          if (e.isB || e.dead || e.gone) continue;
          curAlive.add(e.id);
          const p = c.prevPos.get(e.id);
          if (p) {
            const jmp = Math.hypot(e.x - p[0], e.y - p[1]);
            if (jmp > c.maxJumpPx) c.maxJumpPx = jmp;
          }
          c.prevPos.set(e.id, [e.x, e.y]);
        }
        // Check if an own unit disappeared from client view while alive on server!
        const svView = new Set(sim.test.view(c.slot).list.map(r => r[0]));
        for (const id of c.prevAlive) {
          if (!curAlive.has(id) && svView.has(id)) c.flickerDrops++;
        }
        c.prevAlive = curAlive;
      }
    }
    // Client keep-alive pings every 1s
    if (vNow >= nextPingAt) {
      nextPingAt += 1000;
      for (const c of clients) {
        if (vNow < c.link.downUntil) continue;
        const N = c.api.getNET();
        c.room.presence({ pg: Math.round(vNow), pi: N.ping ? Math.round(N.ping) : null, ld: c.started && !c.readySent ? 1 : 0 });
      }
    }
    if (onTick) onTick(vNow);
  }
  await new Promise(r => setTimeout(r, 10));
  return { hostCpuMs, hostMaxTickMs, hostTicks };
}

await stepWorld(1500);
if (host.order.length !== 8) throw new Error(`Expected 8 players in lobby, got ${host.order.length}`);
console.log(`1. Lobby: all 8 global players seated (${host.seats().map(s => s.f).join(', ')})`);

// Owner sets fulda (8p map), 4v4 teams, and starts battle!
const tStart0 = performance.now();
clients[0].room.emit('bset', { map: 'fulda', w: 0, tm: [0, 0, 0, 0, 1, 1, 1, 1], ais: [], start: 1 });
await stepWorld(3000); // wait for start + all 8 players loading (max loadMs = 1800ms)
if (host.phase !== 'battle' || !host.go) throw new Error(`Battle did not start/go: phase=${host.phase} go=${host.go}`);
console.log(`2. Battle started & all 8 players past loading screen (wall ${(performance.now() - tStart0).toFixed(0)} ms)`);

// Phase 2: Play 30 game-seconds with all 8 humans issuing real build/train/move commands!
let cmdTick = 0;
const p2 = await stepWorld(30000, () => {
  cmdTick++;
  if (cmdTick % 120 === 0) { // every 2s, every human issues an order!
    for (const c of clients) {
      if (vNow < c.link.downUntil) continue;
      const G = c.api.getG();
      if (!G) continue;
      const mine = G.ents.filter(e => !e.isB && e.team === c.slot && !e.dead);
      const dz = mine.find(e => e.kind === 'dozer');
      const hq = G.ents.find(e => e.isB && e.team === c.slot && e.kind === 'hq');
      if (cmdTick === 120 && dz && hq) {
        c.api.doAct({ t: 'bld', k: 'power', x: hq.x + 110, y: hq.y + 40, dz: dz.id });
        c.ordersSent++;
      } else if (cmdTick === 360 && dz && hq) {
        c.api.doAct({ t: 'bld', k: 'barr', x: hq.x - 110, y: hq.y + 40, dz: dz.id });
        c.ordersSent++;
      } else {
        const fighters = mine.filter(e => e.kind !== 'dozer' && e.kind !== 'harv');
        if (fighters.length) {
          c.api.doAct({ t: 'go', ids: fighters.map(e => e.id), x: G.map ? 2000 + (c.slot - 3.5) * 140 : 1600, y: 1200 + ((c.slot % 2) - 0.5) * 200, mode: 'amove' });
          c.ordersSent++;
        }
      }
    }
  }
});
console.log(`3. 30s active 8-human battle: server ${p2.hostCpuMs.toFixed(0)} ms CPU (${(p2.hostCpuMs/30).toFixed(1)} ms/gs), maxTick ${p2.hostMaxTickMs.toFixed(1)} ms, sim t=${sim.info().t.toFixed(1)}s, ents=${sim.info().ents}`);

// Phase 3: Mid-game disconnect & reconnect of highest-latency player (P7 AF-Mobile, 410ms RTT!)
const p7 = clients[7];
console.log('4. Simulating 3s network drop & reconnect for P7 (410ms RTT)...');
host.leave(p7.id);
p7.link.downUntil = vNow + 3000;
await stepWorld(3500);
// Reconnect with new peer id & same token
const p7NewId = 'ww3p-reg7r';
links.set(p7NewId, p7.link);
host.join(p7NewId, '');
p7.id = p7NewId;
p7.room.myId = p7NewId;
p7.api.getNET().myPeer = p7NewId;
p7.room.presence({ hi: { f: FACS[7], n: 99, tok: 'tok7', ed: 1, hp: 160 }, rd: 1 });
await stepWorld(3000);
const t7 = sim.test.team(7);
if (t7.ai || t7.disc) throw new Error(`P7 reconnect failed: ${JSON.stringify(t7)}`);
console.log(`   P7 reconnected cleanly: ai=${t7.ai}, disc=${t7.disc}, client ents=${p7.api.stats().ents}`);

// Phase 4: Verify sync accuracy across ALL 8 global clients after settling 1.5s
await stepWorld(1500);
console.log('\n=== PER-CLIENT GLOBAL METRICS ===');
let fails = [];
for (const c of clients) {
  const st = c.api.stats();
  const sv = sim.test.view(c.slot);
  const svMap = new Map(sv.list.map(r => [r[0], r]));
  const clMap = new Map(st.view.map(r => [r[0], r]));
  let missing = 0, extra = 0, maxPosErr = 0;
  for (const [id, r] of svMap) {
    const cr = clMap.get(id);
    if (!cr) missing++;
    else maxPosErr = Math.max(maxPosErr, Math.hypot(cr[3] - r[3], cr[4] - r[4]));
  }
  for (const id of clMap.keys()) if (!svMap.has(id)) extra++;
  const downKBs = +(c.link.rxBytes / 1024 / 38).toFixed(1);
  const upKBs = +(c.link.txBytes / 1024 / 38).toFixed(1);
  const P = Math.max(0.1, Math.min(0.6, Math.max(st.iv || 0.1, (st.ia || st.iv || 0.2) + 2 * (st.iaDev || 0))));
  console.log(
    `  P${c.slot} ${c.region.name.padEnd(13)} RTT=${String(c.region.rtt).padStart(3)}ms (meas ${Math.round(st.ping).toString().padStart(3)}ms) | ` +
    `down=${downKBs}KB/s up=${upKBs}KB/s maxFrm=${(c.link.maxFrameBytes/1024).toFixed(1)}KB | ` +
    `ia=${(st.ia*1000).toFixed(0)}ms dev=${(st.iaDev*1000).toFixed(0)}ms P=${(P*1000).toFixed(0)}ms | ` +
    `flicker=${c.flickerDrops} kr=${c.krRequests} jump=${c.maxJumpPx.toFixed(1)}px | ` +
    `sync: miss=${missing} extra=${extra} posErr=${maxPosErr.toFixed(0)}px cred=${st.credits}/${sv.credits}` +
    (st.isStandby ? ' [STANDBY]' : '')
  );
  if (missing > 0 || extra > 0) fails.push(`P${c.slot} entity mismatch (miss=${missing}, extra=${extra})`);
  if (c.flickerDrops > 0) fails.push(`P${c.slot} had ${c.flickerDrops} unit flicker-drops`);
  if (Math.abs(st.credits - sv.credits) > 300) fails.push(`P${c.slot} credits out of sync (${st.credits} vs ${sv.credits})`);
}

// Phase 5: Verify checkpoint saved & standby can unpack + BattleHost.restore works!
if (!savedCk) fails.push('No checkpoint saved by BattleHost');
else {
  const standby = clients.find(c => c.api.stats().isStandby);
  if (!standby) fails.push('No standby player received a checkpoint');
  else {
    const ck = await standby.api.ckUnpack(standby.api.getNET().lastCk);
    console.log(`\n5. Checkpoint & failover: standby=P${standby.slot} (${standby.region.name}), ckSize=${(savedCk.s.length/1024).toFixed(1)}KB, ck.t=${ck.g.t.toFixed(1)}s, ents=${ck.ents.length}`);
    const sim2 = createBattleSim();
    const restored = await BattleHost.restore({
      sim: sim2, now: () => vNow, send: () => {}, close: () => {}, log: m => console.log('  [restore]', m)
    }, savedCk);
    if (restored.phase !== 'battle' || Math.abs(sim2.info().t - ck.g.t) > 0.2) fails.push('BattleHost.restore failed');
    else console.log(`   BattleHost.restore OK: restored t=${sim2.info().t.toFixed(1)}s, ents=${sim2.info().ents}`);
  }
}

if (fails.length) {
  console.log('\nMP8-GLOBAL ISSUES FOUND:\n  - ' + fails.join('\n  - '));
  process.exit(1);
}
console.log('\nMP8-GLOBAL PASS');

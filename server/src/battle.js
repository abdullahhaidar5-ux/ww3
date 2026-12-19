// Battle host core: one World War 3 battle hosted by the server (a Cloudflare Durable Object, or Node for the tests).
// Runtime-neutral: no Cloudflare or Node APIs. The caller passes a battle (createBattleSim() from gen/battle-sim.js),
// a way to send a text frame to a player, and a clock. Protocol: orch/STAGE2.md section 8 "Cloudflare battle protocol".
//
// Players speak the relay-room wire format: player -> server "|<json>" records (joined by "\n"), server -> player
// "ww3-<code>|<json>" records; <json> = {"k":"e","t":topic,"d":data} (emit) or {"k":"p","p":presence}.

export const STEP = 1 / 60;                  // the battle steps at 60 Hz, as in the browser
export const MAX_STEPS_PER_TICK = 1;         // one timer callback runs one 1/60 s step (keeps CPU per event small); when
                                             // behind, the next callback comes at once (timers are not billed)
export const READY_MAX_MS = 20000;           // after Start, wait this long at most for every player's loading screen (rd)
export const LOBBY_MAX_MS = 30 * 60000;      // an unstarted lobby closes after 30 minutes
export const EMPTY_MS = 60000;               // no player connected for this long: the room closes (during the battle:
                                             // no socket that holds a side; review R3)
export const NO_GREET_MS = 20000;            // a lobby nobody has greeted (no human seat) closes after 20 s (review R2)
export const UNSEATED_MS = 30000;            // during the battle a socket without a side (told "full") is closed after 30 s
export const SILENT_MS = 150000;             // a socket silent this long is closed (pages send a keep-alive every 1 s;
                                             // not while the battle waits for loading screens, which can freeze a page)
export const AFTER_END_MS = 120000;          // battle over: the room closes this much later
export const MAX_BATTLE_MS = 45 * 60000;     // free-plan cap: after 45 minutes the server hands the battle to a player
                                             // (it closes; the standby player takes over as a browser host, as when a
                                             // host leaves)
// Overrun guard: if the battle falls behind real time (the server can't keep up: less than OVERRUN_RATIO game-seconds
// per real second over OVERRUN_WINDOW_MS, OVERRUN_WINDOWS windows in a row), the server hands the battle to the
// strongest player PC (the standby, src/07b-ckpt.js ckTick picks it by its benchmark and ping), exactly as at the
// free-plan guard: it closes and the standby takes over from its checkpoint. (On Cloudflare the clock stands still
// while code runs, so the CPU of one step can't be read; how far the battle falls behind can.)
export const OVERRUN_RATIO = 0.8;
export const OVERRUN_WINDOW_MS = 15000;
export const OVERRUN_WINDOWS = 2;
// A battle picked up again RESUME_MAX times within RESUME_WINDOW_MS (e.g. Cloudflare keeps stopping it for using too
// much CPU) is not picked up again: the players' standby takes it over instead (server/src/index.js resume)
export const RESUME_MAX = 2;
export const RESUME_WINDOW_MS = 10 * 60000;
const MAX_PLAYERS = 8;
const SPEC_MAX = 4;                          // spectators per battle (src/07a-hostsnap.js SPEC_MAX)
const MAX_FRAME = 16 * 1024;                 // a player's frame (presence with its order queue is capped ~3.5 KB)

const int = (v, lo, hi, d) => (typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : d);

export class BattleHost {
  // sim: createBattleSim(); code: game code; ownKey: the creator's key; send(id, frame); close(id, code, why);
  // now(): ms clock; publish(entry|null): the game-list entry changed; save(record|null): keep (or drop) the battle's
  // latest checkpoint so it can be picked up after a server restart (BattleHost.restore); log(msg)
  // pw: a password-protected battle's salted hash ({s,h,i}, server/src/password.js), checked by the caller at connect
  // overrunGuard: hand the battle to the standby player when it falls behind real time (OVERRUN_RATIO; the Durable Object)
  // claim(): async, true when one of the battle slots is free for this battle; asked at Start (a lobby holds no slot, so
  // idle lobbies can't lock everyone out of battles: review R2). Without it Start is immediate (tests).
  constructor({ sim, code, ownKey, send, close, now, buffered = null, publish = () => {}, save = () => {}, log = () => {}, seed, readyMs = READY_MAX_MS, pw = null, claim = null, overrunGuard = false, maxClients = MAX_PLAYERS + SPEC_MAX, allowCoop = false }) {
    Object.assign(this, { sim, code, ownKey, sendRaw: send, closeRaw: close, now, publish, save, log, readyMs, pw, claim, overrunGuard, maxClients, allowCoop: !!allowCoop });
    this.bufferedRaw = typeof buffered === 'function' ? buffered : null;
    this.hostId = 'ww3-' + code;
    this.phase = 'lobby';                    // lobby -> battle -> over -> closed
    this.players = new Map();                // id -> {id, pres, f, tok, at, seat}
    this.order = [];                         // ids of humans in seat order (join order, owner first)
    this.owner = null;                       // id of the owner (configures and starts)
    this.map = 'strait'; this.bm = 0; this.w = 0; this.tm = []; this.ais = [];
    this.seed = seed;
    this.created = now(); this.emptySince = now(); this.endAt = 0;
    this.out = new Map();                    // id -> pre-prefixed frames queued this turn ('' = everyone)
    this.lastStep = 0; this.acc = 0; this.steps = 0; this.lastPub = '';
    this.rd = [];                            // sides whose page is past the loading screen (presence rd)
    this.coTeam = new Map();                 // co-commander peer id -> team slot
    this.rlStats = { droppedFrames: 0, droppedCmds: 0, badFrames: 0 };
    this._lobPend = false;
    sim.room({
      emit: (t, d) => { this.emit(t, d); return Promise.resolve(); },
      emitRaw: (to, t, raw) => this.emitRaw(to, t, raw),
      buffered: id => {
        let n = this.bufferedRaw ? (this.bufferedRaw(id) || 0) : 0;
        if (this.out.size) {
          const q = this.out.get(id); if (q) for (let i = 0; i < q.length; i++) n += q[i].length;
          const a = this.out.get(''); if (a) for (let i = 0; i < a.length; i++) n += a[i].length;
        }
        return n;
      },
    });
    this.specs = new Set();                  // spectators' ids (no seat, no side; at most SPEC_MAX, src/07a-hostsnap.js)
    if (sim.onSpec) sim.onSpec(id => this.spec(id), id => this.specs.delete(id));
  }

  // ---- sending
  emit(t, d) {
    const to = d && typeof d === 'object' && typeof d.to === 'string' ? d.to : '';
    const rec = this.hostId + '|' + JSON.stringify({ k: 'e', t, d });
    let q = this.out.get(to); if (!q) this.out.set(to, q = []); q.push(rec);
  }
  emitRaw(to, t, rawJson) {
    const dest = typeof to === 'string' ? to : '';
    const rec = this.hostId + '|{"k":"e","t":' + JSON.stringify(t) + ',"d":' + rawJson + '}';
    let q = this.out.get(dest); if (!q) this.out.set(dest, q = []); q.push(rec);
  }
  flush() {
    if (!this.out.size) return;
    const allQ = this.out.get('');
    const allStr = allQ && allQ.length ? allQ.join('\n') : '';
    if (allStr) {
      for (const id of this.players.keys()) {
        const own = this.out.get(id);
        this.sendRaw(id, own && own.length ? allStr + '\n' + own.join('\n') : allStr);
      }
    } else {
      for (const [id, own] of this.out) {
        if (id && own.length && this.players.has(id)) this.sendRaw(id, own.join('\n'));
      }
    }
    this.out.clear();
  }
  _take(b, rate, burst, now) {
    const dt = Math.max(0, (now - b.at) / 1000);
    b.t = Math.min(burst, b.t + dt * rate);
    b.at = now;
    if (b.t >= 1) { b.t -= 1; return true; }
    b.drop++;
    return false;
  }

  // ---- players
  // a socket wants in: null = welcome, else the refusal reason
  admit(id, own) {
    if (this.phase === 'closed' || this.phase === 'over') return 'nohost';
    if (this.players.has(id)) return 'taken';
    if (own && own !== this.ownKey) return 'taken';
    if (this.players.size >= this.maxClients) return 'full';   // seats are checked at the greeting (lobby {full:1})
    return null;
  }
  join(id, own) {
    const now = this.now();
    const p = { id, pres: {}, f: null, tok: null, at: now, heard: now, own: !!own && own === this.ownKey, full: this.phase === 'battle' ? 1 : 0,
      fb: { t: 60, at: now, drop: 0 }, cb: { t: 40, at: now, drop: 0 } };   // full: no side (yet); fb/cb: frame & cmd token buckets
    this.players.set(id, p);
    if (p.own) this.owner = id;
    this.emptySince = 0;
    this.sendRaw(id, '!w ' + this.hostId);
    if (this.phase === 'lobby') this.sendLobby();
  }
  leave(id) {
    const p = this.players.get(id); if (!p) return;
    this.players.delete(id);
    this.out.delete(id);
    if (this.coTeam.delete(id) && this.sim.coGone) this.sim.coGone(id);
    this.sim.forget(id);
    if (this.specs.delete(id)) { if (this.sim.specGone) this.sim.specGone(id); if (this.phase === 'lobby') this.sendLobby(); else this.list(); if (!this.players.size && !this.emptySince) this.emptySince = this.now(); return; }
    if (this.phase === 'lobby') {
      const i = this.order.indexOf(id);
      if (i >= 0) { this.order.splice(i, 1); this.tm.splice(i, 1); }
      if (this.owner === id) this.owner = this.order[0] || null;
      this.sendLobby();
    } else if (this.phase === 'battle') this.sim.gone(id);
    if (!this.players.size && !this.emptySince) this.emptySince = this.now();
  }
  heard(id) { const P = this.players.get(id); if (P) P.heard = this.now(); }   // a keep-alive ('ping') from the socket
  // a frame from a player: "|<json>" records joined by "\n"
  frame(id, msg) {
    const P = this.players.get(id);
    if (typeof msg !== 'string' || msg.length > MAX_FRAME || !P) { this.rlStats.badFrames++; return; }
    const now = this.now();
    P.heard = now;
    if (!this._take(P.fb, 30, 60, now)) {
      this.rlStats.droppedFrames++;
      if (P.fb.drop > 400) { this.closeRaw(id, 1008, 'rate limit'); this.leave(id); }
      return;
    }
    const recs = msg.indexOf('\n') < 0 ? [msg] : msg.split('\n', 33);
    if (recs.length > 32) { this.rlStats.badFrames++; recs.length = 32; }
    for (const r of recs) {
      const i = r.indexOf('|'); if (i < 0) continue;
      let m; try { m = JSON.parse(r.slice(i + 1)); } catch (e) { this.rlStats.badFrames++; continue; }
      if (!m || typeof m !== 'object' || Array.isArray(m)) { this.rlStats.badFrames++; continue; }
      try { if (m.k === 'p') this.presence(id, m.p); else if (m.k === 'e') this.event(id, m.t, m.d); else this.rlStats.badFrames++; } catch (e) { this.log('player message: ' + (e && e.stack || e)); }
    }
    if (this.out.size) this.flush();
  }
  presence(id, p) {
    if (!p || typeof p !== 'object' || Array.isArray(p)) { this.rlStats.badFrames++; return; }
    const P = this.players.get(id);
    let pres = p;
    if (Array.isArray(p.cq) && p.cq.length) {
      const now = this.now(), cq = [];
      for (let i = 0; i < p.cq.length; i++) {
        if (this._take(P.cb, 25, 40, now)) cq.push(p.cq[i]);
        else this.rlStats.droppedCmds++;
      }
      if (cq.length !== p.cq.length) pres = { ...p, cq: cq.length ? cq : undefined };
    }
    P.pres = pres;
    if (pres.hi && typeof pres.hi === 'object' && pres.hi.id && typeof pres.hi.id === 'object') {   // cosmetic only: the player's colour + emblem, cleaned here and sent with 'start'
      const q = pres.hi.id, c = typeof q.c === 'string' && /^#[0-9a-fA-F]{6}$/.test(q.c) ? q.c.toLowerCase() : '', e = typeof q.e === 'string' && /^[a-z]{3,10}$/.test(q.e) ? q.e : '';
      P.idc = c || e ? { c, e } : null;
    }
    this.sim.pres(id, pres, (peer, by, f, tok) => this.hello(peer, f, tok));
    // this player's loading screen has closed: noted for their side (a page that reconnected keeps its side)
    if (pres.rd) { P.rd = 1; if (this.phase === 'battle') { const k = this.sim.teamOf(id); if (k >= 0) this.rd[k] = 1; } }
  }
  event(id, t, d) {
    if (t === 'hello') { if (d && typeof d === 'object' && !Array.isArray(d)) { if (d.sp) this.spec(id); else this.hello(id, d.f, null); } else this.rlStats.badFrames++; }
    else if (t === 'cmd') {
      if (this.phase !== 'battle') return;
      if (!d || typeof d !== 'object' || Array.isArray(d)) { this.rlStats.badFrames++; return; }
      const P = this.players.get(id);
      if (P && !this._take(P.cb, 25, 40, this.now())) { this.rlStats.droppedCmds++; return; }
      this.sim.cmd(id, d);
    }
    else if (t === 'pick') { if (this.phase === 'lobby' && d && typeof d === 'object' && !Array.isArray(d)) this.pick(id, d); }
    else if (t === 'bset') { if (this.phase === 'lobby' && id === this.owner) this.configure(d || {}); }
  }
  // a friend in the lobby: nation, wanted team and Ready (the page's 'pick'); the leader's Start waits for everyone's Ready
  // is player colour v (0-11) already held by another seat (a human other than `id`, or a computer player)?
  pcTaken(id, v) { return this.order.some(o => o !== id && this.players.get(o).c === v) || this.ais.some(a => a.c === v); }
  // the leader sent the whole setup: later seats lose a colour an earlier seat already holds
  pcDedupe() { const seen = new Set(), seats = [...this.order.map(id => this.players.get(id)), ...this.ais]; for (const x of seats) { if (x.c >= 0 && seen.has(x.c)) x.c = -1; if (x.c >= 0) seen.add(x.c); } }
  pick(id, d) {
    const P = this.players.get(id), i = this.order.indexOf(id); if (!P || i < 0) return;
    if (typeof d.f === 'string' && this.sim.facs.includes(d.f)) P.f = d.f;
    P.r = d.r ? 1 : 0;
    if (d.c !== undefined) { const v = int(d.c, -1, 11, -1); if (v < 0 || !this.pcTaken(id, v)) P.c = v; }   // player colour (PCOLS index, -1 = nation colour); one colour per seat
    if (typeof d.t === 'number' && d.t >= 0 && d.t < 12 && i > 0) this.tm[i] = d.t | 0;
    this.sendLobby();
  }
  // a player's greeting (presence hi, or the 'hello' emit): takes a seat in the lobby / reconnects during the battle
  hello(id, f, tok) {
    const P = this.players.get(id); if (!P) return;
    if (tok) P.tok = String(tok).slice(0, 16);
    if (this.phase === 'battle') {   // a reconnect; co-commander if allowCoop; anyone else is told the game is full
      if (P.tok && this.sim.hasTok(P.tok)) { P.full = 0; this.sim.rejoin(id, P.tok); return; }
      if (this.allowCoop && this.sim.coJoin) {
        const n = Math.max(1, (this.facs && this.facs.length) || 2);
        let slot = P.pres && P.pres.hi && Number.isInteger(P.pres.hi.co) ? P.pres.hi.co : -1;
        if (slot < 0 || slot >= n) { const cur = this.coTeam.get(id); slot = cur != null ? cur : (n === 1 ? 0 : 1 + (this.coTeam.size % (n - 1))); }
        P.full = 0; P.co = slot; this.coTeam.set(id, slot); this.sim.coJoin(id, slot);
        return;
      }
      P.full = 1; this.emit('lobby', { n: 0, to: id, full: 1 });
      return;
    }
    if (this.phase !== 'lobby') return;
    let changed = false;
    const prevF = P.f;
    if (typeof f === 'string' && this.sim.facs.includes(f)) P.f = f; else if (!P.f) P.f = this.sim.facs[0];
    if (P.f !== prevF) changed = true;
    if (!this.order.includes(id)) {
      if (this.order.length >= this.mx()) { this.emit('lobby', { n: 0, to: id, full: 1 }); return; }
      this.greeted = this.now();
      changed = true;
      if (P.own) { this.order.unshift(id); this.tm.unshift(0); } else { this.order.push(id); this.tm.push(this.order.length - 1); }
      if (!this.owner) this.owner = id;
      // a joining human takes a computer seat if the map is full
      while (this.order.length + this.ais.length > this.mx() && this.ais.length) this.ais.pop();
    }
    this.emit('lobby', { n: this.seats().length, to: id });
    if (changed || !P.lobSent) this.sendLobby();
  }

  // a spectator's greeting (presence hi.sp or a 'hello' emit with sp): watches the battle, never takes a seat. Players
  // are unaffected: a spectator is not in the seat order, holds no side and does not keep an empty battle alive.
  spec(id) {
    const P = this.players.get(id); if (!P) return;
    if (this.order.includes(id)) return;   // a seated player stays a player
    if (!this.specs.has(id)) {
      if (this.specs.size >= SPEC_MAX) { this.emit('lobby', { n: 0, to: id, full: 1, spec: 1 }); return; }
      this.specs.add(id); P.spec = 1; P.full = 0; this.list();
    }
    if (this.phase === 'lobby') { this.emit('lobby', { n: this.seats().length, to: id, spec: 1 }); this.sendLobby(); }
    else if (this.phase === 'battle' && this.sim.specJoin) this.sim.specJoin(id);
  }

  // ---- lobby
  mx() { return Math.min(MAX_PLAYERS, this.sim.mapMax(this.map)); }
  seats() {
    // st: the seat's picked start spot, only when one is picked (lobbies without picks look as before)
    const sp = v => (v >= 0 ? { st: v } : {}), cc = v => (v >= 0 ? { c: v } : {});   // c: the seat's picked player colour
    return [...this.order.map((id, i) => ({ h: 1, f: this.players.get(id).f, tm: this.tm[i] | 0, r: this.players.get(id).r | 0, ...sp(this.players.get(id).st), ...cc(this.players.get(id).c) })), ...this.ais.map(a => ({ ai: 1, f: a.f, d: a.d, tm: a.tm, ...sp(a.st), ...cc(a.c) }))];
  }
  check() {
    const s = this.seats();
    // one person may start alone against computer players (Abdullah 2026-11-14 17:18 "a single player can get the multiplayer lobby started")
    if (this.order.length < 1 || this.order.length + this.ais.length < 2) return 'Add a computer player or wait for someone to join.';
    if (this.order.length > this.mx()) return 'Too many players for this battlefield: pick a bigger one.';   // review R4
    if (new Set(s.map(x => x.tm)).size < 2) return 'Everyone is on one team: put someone on another team to start.';
    return '';
  }
  configure(d) {
    // a custom map (map editor) arrives with its code; the key is a hash of the code, so it must match the key announced
    if (typeof d.cm === 'string' && d.cm.length <= 40000 && /^cm_/.test(d.map || '')) { const k = this.sim.regMap(d.cm); if (k && k === d.map) this.cmCode = d.cm; }
    // a battlefield with fewer seats than the players already in the lobby is refused, so the lobby never lists more
    // sides than the map holds (review R4); the leader is told why
    if (this.sim.mapOk(d.map) && d.map !== this.map) {
      const n = Math.min(MAX_PLAYERS, this.sim.mapMax(d.map));
      if (n >= this.order.length) { this.map = d.map; if (!/^cm_/.test(d.map)) this.cmCode = ''; if (/^That battlefield/.test(this.note || '')) this.note = ''; }
      else this.note = `That battlefield holds only ${n} players: pick a bigger one.`;
    }
    if (typeof d.w === 'number') this.w = int(d.w, -1, 31, 0);
    if (d.bm !== undefined) this.bm = d.bm ? 1 : 0;   // old lobby field (0 = Conquest): ignored since 2026-11-14 - every game is Battle
    if (Array.isArray(d.ais)) this.ais = d.ais.slice(0, MAX_PLAYERS).map(a => ({ f: this.sim.facs.includes(a && a.f) ? a.f : this.sim.facs[0], d: int(a && a.d, 0, 2, 1), p: int(a && a.p, 0, 9, 0), tm: int(a && a.tm, 0, 11, 1), st: int(a && a.st, -1, 7, -1), c: int(a && a.c, -1, 11, -1) }));
    if (Array.isArray(d.tm)) this.tm = this.order.map((_, i) => int(d.tm[i], 0, 11, this.tm[i] | 0));
    // start spots picked for the players (the owner always sends the whole setup: no 'st' = everyone on Random)
    this.order.forEach((id, i) => { const P = this.players.get(id); if (P) P.st = Array.isArray(d.st) ? int(d.st[i], -1, 7, -1) : -1; });
    // the leader's own colour (pc0) and the computer players' (ais[].c); the guests' colours come from their own picks
    { const P0 = this.order.length && this.players.get(this.order[0]); if (P0) P0.c = int(d.pc0, -1, 11, -1); this.pcDedupe(); }
    const mx = this.mx();
    if (this.order.length + this.ais.length > mx) this.ais.splice(Math.max(0, mx - this.order.length));
    if (d.start) { const why = this.check(); if (!why) { if (!this.claim) { this.startBattle(); return; } this.askStart(); return; } }
    this.sendLobby();
  }
  // Start on the server: first a battle slot (claim); if all are in use, the leader is told and can press Start again
  askStart() {
    if (this.claiming) return;
    this.claiming = true;
    const done = ok => {
      this.claiming = false;
      if (this.phase !== 'lobby') return;
      if (ok && !this.check()) { this.note = ''; this.startBattle(); this.flush(); return; }
      if (!ok) this.note = 'The game\'s servers are full right now. Press Start again in a minute.';
      this.sendLobby();
    };
    Promise.resolve().then(() => this.claim()).then(ok => done(ok === true), () => done(false));
  }
  sendLobby() {
    if (this._lobPend || this.phase !== 'lobby') return;
    this._lobPend = true;
    queueMicrotask(() => {
      this._lobPend = false;
      if (this.phase !== 'lobby') return;
      const seats = this.seats(), why = this.check();
      const cm = this.cmCode && /^cm_/.test(this.map) ? { cm: this.cmCode } : {};
      const mx = this.mx(), ns = this.specs.size;
      for (const id of this.players.keys()) {
        const P = this.players.get(id);
        if (P && this.order.includes(id)) P.lobSent = 1;
        this.emit('blob', { to: id, c: this.code, pv: this.sim.pv, own: id === this.owner ? 1 : 0, you: this.order.indexOf(id), map: this.map, ...cm, mx, w: this.w, bm: this.bm, seats, ok: why ? 0 : 1, why: why || this.note || '', ns, ...(this.specs.has(id) ? { sp: 1 } : {}) });
      }
      this.flush();
      this.list();
    });
  }
  // the game-list entry (published to /lobby by the caller)
  entry() {
    if (this.phase === 'closed' || this.phase === 'over') return null;
    const o = this.owner && this.players.get(this.owner), n = this.phase === 'battle' ? this.facs.length : this.seats().length;
    return { c: this.code, f: (o && o.f) || (this.facs && this.facs[0]) || 'US', s: this.phase === 'lobby' && n < this.mx() ? 'open' : 'full', n: Math.max(1, n), m: this.map, mx: this.mx(), cf: 1, sp: 1, ns: this.specs.size, ...(this.pw ? { pw: 1 } : {}) };
  }
  list(force) { const e = this.entry(), s = JSON.stringify(e); if (force || s !== this.lastPub) { this.lastPub = s; this.publish(e); } }

  // close sockets gone silent (a phone that dropped off the network without closing), and during the battle sockets
  // that hold no side (told "full"; a real reconnect greets with its token and gets its side back at once)
  sweep(now) {
    this.swept = now;
    let drop = null;
    for (const [id, P] of this.players) {
      const unseated = this.phase === 'battle' && P.full && !P.spec && now - P.at > UNSEATED_MS;
      if ((now - P.heard > SILENT_MS && (this.phase !== 'battle' || this.go)) || unseated) {
        (drop || (drop = [])).push(id, unseated ? 'full' : 'silent');
      }
    }
    if (drop) for (let i = 0; i < drop.length; i += 2) { this.closeRaw(drop[i], 4003, drop[i + 1]); this.leave(drop[i]); }
  }

  // ---- battle
  startBattle() {
    this._lobPend = false;
    const ais = this.ais.slice(0, Math.max(0, this.mx() - this.order.length));
    const facs = [...this.order.map(id => this.players.get(id).f), ...ais.map(a => a.f)];
    const tm = [...this.order.map((_, i) => this.tm[i] | 0), ...ais.map(a => a.tm | 0)];
    const peers = [...this.order, ...ais.map(() => null)], toks = [...this.order.map(id => this.players.get(id).tok || null), ...ais.map(() => null)];
    const aiD = [...this.order.map(() => null), ...ais.map(a => a.d + 10 * (a.p | 0))];
    const seed = this.seed != null ? this.seed : (Math.random() * 1e9) | 0;
    // picked start spots (null when everyone is on Random): sent with every start, kept for restarts
    const st = this.sim.stClean([...this.order.map(id => this.players.get(id).st), ...ais.map(a => a.st)], facs.length), sp = st ? { st } : {};
    // picked player colours (null when nobody picked): visual only, sent with every start and kept for restarts
    const pc = this.sim.pcClean ? this.sim.pcClean([...this.order.map(id => this.players.get(id).c), ...ais.map(a => a.c)], facs.length) : null; if (pc) sp.pc = pc;
    const ids = [...this.order.map(id => this.players.get(id).idc || 0), ...ais.map(() => 0)];
    const aiFlags = ais.length ? [...this.order.map(() => 0), ...ais.map(() => 1)] : null;
    const aiS = aiFlags ? { ai: aiFlags } : {};
    const cmS = this.cmCode && /^cm_/.test(this.map) ? { cm: this.cmCode } : {};
    this.facs = facs; this.si = { seed, facs, map: this.map, tm, w: this.w | 0, bm: this.bm, code: this.code, ids, ...sp, ...aiS, ...cmS };
    this.order.forEach((id, i) => this.emit('start', { pv: st ? this.sim.pvs : this.sim.pv, seed, facs, slot: i, to: id, map: this.map, tm, w: this.w | 0, bm: this.bm, sv: 1, ids, ...sp, ...aiS, ...cmS }));
    this.flush();
    this.sim.start({ seed, facs, map: this.map, tm, w: this.w, bm: this.bm, aiD, peers, toks, code: this.code, ids, ...sp, ...aiS, ...cmS });
    this.phase = 'battle'; this.lastStep = this.now(); this.acc = 0; this.startedAt = this.now();
    // sockets still in the lobby without a seat (never greeted, or told the lobby was full) hold no side: like late
    // joiners they are closed after UNSEATED_MS, so they can't keep an abandoned battle (and its slot) alive (review R12)
    for (const [id, P] of this.players) if (!this.order.includes(id) && !this.specs.has(id)) { P.full = 1; P.at = this.now(); }
    for (const id of this.specs) this.sim.specJoin(id);   // spectators get the battle's start too
    this.flush();
    this.go = false; this.goBy = this.now() + this.readyMs; this.rd = [];   // hold until every player is past the loading screen
    this.log(`battle ${this.code} started: ${facs.join(' ')} on ${this.map}`);
    this.list();
  }
  // Called by the caller's timer. Runs the steps that are due (at most MAX_STEPS_PER_TICK) and the send loop, and returns
  // how many ms until the next step is due (or -1 when the room should close now).
  tick() {
    const now = this.now();
    if (this.phase === 'closed') return -1;
    if (this.phase === 'lobby') {
      if (now - this.created > LOBBY_MAX_MS || (this.emptySince && now - this.emptySince > EMPTY_MS)) return this.shut('lobby closed');
      if (!this.order.length && now - (this.greeted || this.created) > NO_GREET_MS) return this.shut('lobby closed');
      this.sweep(now);
      return 1000;
    }
    if (this.phase === 'over') return now >= this.endAt ? this.shut('battle over') : 1000;
    if (now - (this.swept || 0) > 1000) {   // once a second: sockets told "full" (no side) don't keep the battle going
      this.sweep(now);
      // spectators don't keep a battle going: with no player left it ends (EMPTY_MS later) and the spectators are let go
      let any = false;
      for (const P of this.players.values()) if (!P.full && !P.spec) { any = true; break; }
      if (any) this.emptySince = 0; else if (!this.emptySince) this.emptySince = now;
    }
    if (this.emptySince && now - this.emptySince > EMPTY_MS) return this.shut('everyone left');
    if (now - this.startedAt > MAX_BATTLE_MS) return this.shut('time limit');
    if (!this.go) {   // after Start: no steps, no snapshots until every human seat's page says rd (at most 20 s)
      // (a side whose player dropped meanwhile does not hold it)
      const pr = this.sim.test.peers(), ready = k => { const q = pr[k], P = q && this.players.get(q); return this.rd[k] || !q || (P && P.rd); };
      if (now < this.goBy && !this.order.every((id, k) => ready(k))) return 100;
      this.go = true; this.lastStep = now; this.acc = 0;
      this.log(`battle ${this.code} running (${((now - this.startedAt) / 1000).toFixed(1)} s after Start)`);
    }
    if (this.paused) { this.lastStep = now; return 50; }   // test hook only (orch/cfbattle.mjs)
    const real = Math.min(1, Math.max(0, (now - this.lastStep) / 1000)); this.lastStep = now;
    // (test hook only: `slow` = the battle gets only 1/slow of the real time, so it falls behind as on an overloaded server)
    this.acc = Math.min(0.25, this.acc + (this.slow > 1 ? real / this.slow : real));   // more than 0.25 s behind: the battle slows down rather than spiking
    let n = 0;
    while (this.acc >= STEP - 1e-6 && n < MAX_STEPS_PER_TICK) { this.sim.step(STEP); this.acc -= STEP; n++; this.steps++; }
    if (this.overrunGuard && this.overrun(now, real, n)) return this.shut('server busy');
    if (real > 0) this.sim.net(real);
    if (this.out.size) this.flush();
    const ck = this.sim.ckFresh();
    if (ck) this.save({ code: this.code, own: this.ownKey, si: this.si, s: ck, at: now, pw: this.pw, rz: this.rz || [] });
    const info = n && this.sim.over() ? this.sim.info() : null;   // (info() walks every entity: only once, at the end)
    if (info && info.over) { this.phase = 'over'; this.endAt = now + AFTER_END_MS; this.save(null); this.log(`battle ${this.code} over, winner slot ${info.winner}`); this.list(); }
    return Math.max(0, Math.ceil((STEP - this.acc) * 1000));
  }
  // The overrun guard (see OVERRUN_RATIO): true when the battle has fallen behind real time for long enough and a
  // standby player holds a checkpoint to take it over. Keeps its numbers in this.ovr (shown by the test hooks).
  overrun(now, real, n) {
    const W = this.ovr || (this.ovr = { t0: now, real: 0, game: 0, bad: 0, last: null, why: null });
    W.real += real; W.game += n * STEP;
    if (now - W.t0 < OVERRUN_WINDOW_MS) return false;
    const ratio = W.real > 0 ? W.game / W.real : 1;
    W.last = +ratio.toFixed(3); W.bad = ratio < OVERRUN_RATIO ? W.bad + 1 : 0; W.t0 = now; W.real = 0; W.game = 0;
    if (W.bad < OVERRUN_WINDOWS) return false;
    const sb = this.sim.test.ck().sb;
    if (sb == null) { this.log(`battle ${this.code}: behind real time (${ratio.toFixed(2)}x) but no standby player holds a checkpoint yet`); return false; }
    W.why = `behind real time ${ratio.toFixed(2)}x for ${OVERRUN_WINDOWS * OVERRUN_WINDOW_MS / 1000} s`;
    this.log(`battle ${this.code}: ${W.why}; handing it to the standby player (slot ${sb})`);
    return true;
  }
  // A battle picked up from its last kept checkpoint after the server restarted (rec: what save() was given). Players
  // reconnect as usual (same /battle/ address, their token); each human side has 30 s before the AI takes over.
  static async restore(opts, rec) {
    const h = new BattleHost({ ...opts, code: rec.code, ownKey: rec.own, pw: rec.pw || null });
    await h.sim.restore(rec.si, rec.s);
    h.si = rec.si; h.facs = rec.si.facs.slice(); h.map = rec.si.map; h.w = rec.si.w | 0; h.cmCode = rec.si.cm || '';
    h.phase = 'battle'; h.startedAt = h.lastStep = h.emptySince = h.now(); h.acc = 0; h.go = true;
    h.rz = [...(Array.isArray(rec.rz) ? rec.rz : []), h.now()].filter(t => h.now() - t < RESUME_WINDOW_MS).slice(-4);   // recent pick-ups (index.js resume)
    h.log(`battle ${rec.code} picked up from its checkpoint (${Math.round((h.now() - rec.at) / 1000)} s old)`);
    h.list(true);
    return h;
  }
  shut(why) {
    if (this.phase === 'battle') this.save(null);
    this.phase = 'closed';
    this._lobPend = false;
    this.out.clear();
    this.coTeam.clear();
    for (const id of this.players.keys()) { this.sendRaw(id, '!l ' + this.hostId); this.closeRaw(id, 4002, why); }
    this.players.clear();
    this.list(true);
    return -1;
  }
}

// ------------------------------------------------------------------------------------------------ bench
// One AI battle, all sides played by the AI, with the full host netcode sending to every side as a connected player
// (each message JSON-encoded, as for a real socket). Steps `batch` 1/60 s steps per event, then yields to the runtime
// (yieldFn), and times each event by the clock reading at the start of the next one: on Cloudflare the clock stands
// still while code runs and moves on between events, so this is the event's wall time (CPU + scheduling).
// write(line) gets a progress line every game-minute. Returns the summary.
// per-event time percentiles (ms): p50, p90, p99
const pctl = a => { if (!a.length) return {}; const s = a.slice().sort((x, y) => x - y), q = f => +s[Math.min(s.length - 1, Math.floor(f * s.length))].toFixed(3);
  return { p50EventMs: q(0.5), p90EventMs: q(0.9), p99EventMs: q(0.99) }; };
export async function runBench(sim, o, { now, yieldFn, write = () => {}, cpu = null }) {
  const facs = o.facs.slice(0, o.players);
  let msgs = 0, bytes = 0;
  sim.room({ emit: (t, d) => { msgs++; bytes += JSON.stringify(d).length; return Promise.resolve(); }, emitRaw: (to, t, raw) => { msgs++; bytes += raw.length + 14; }, buffered: () => 0 });
  const t0 = now();
  const st = sim.benchStart({ seed: o.seed, facs, map: o.map, diff: o.diff });
  await yieldFn();
  const setupMs = now() - t0;
  write(`setup: ${facs.length} sides (${facs.join(' ')}) on ${o.map}, seed ${o.seed}, AI difficulty ${o.diff}, ${o.batch} step(s) per event; battle set up in ${setupMs} ms`);
  const steps = Math.round(o.minutes * 60 / STEP), per = Math.max(1, o.batch | 0);
  const rows = []; let minute = { wall: 0, cpu: 0, events: 0, maxEv: 0, steps: 0 }, total = { wall: 0, cpu: 0, events: 0, steps: 0 }, maxEv = 0;
  let done = 0, last = now(), c0 = cpu ? cpu() : 0; const evs = [], worst = [];   // worst: [ms, game-s] of the slowest events
  while (done < steps) {
    const evStart = now();
    for (let k = 0; k < per && done < steps; k++) { sim.step(STEP); sim.benchNet(STEP); done++; minute.steps++; }
    await yieldFn();
    const t = now(), ev = t - evStart; last = t; evs.push(ev);
    if (ev >= 20) { worst.push([ev, +(done * STEP).toFixed(2)]); worst.sort((x, y) => y[0] - x[0]); worst.length = Math.min(worst.length, 12); }
    minute.wall += ev; minute.events++; if (ev > minute.maxEv) minute.maxEv = ev;
    const info = done % 3600 === 0 || done >= steps ? sim.info() : null;
    if (info) {
      const c1 = cpu ? cpu() : 0; minute.cpu = c1 - c0; c0 = c1;
      const gs = minute.steps * STEP;
      const row = { min: rows.length + 1, t: Math.round(info.t), ents: info.ents, wallMsPerGameS: +(minute.wall / gs).toFixed(1), cpuMsPerGameS: cpu ? +(minute.cpu / gs).toFixed(1) : null, maxEventMs: minute.maxEv, events: minute.events };
      rows.push(row);
      write(`game-min ${row.min}: ${row.ents} entities, ${row.wallMsPerGameS} ms wall per game-second${cpu ? `, ${row.cpuMsPerGameS} ms CPU` : ''}, slowest event ${row.maxEventMs} ms, ${row.events} events`);
      total.wall += minute.wall; total.cpu += minute.cpu; total.events += minute.events; total.steps += minute.steps; if (minute.maxEv > maxEv) maxEv = minute.maxEv;
      minute = { wall: 0, cpu: 0, events: 0, maxEv: 0, steps: 0 };
      if (info.over) { write(`battle over at ${(info.t / 60).toFixed(1)} game-min (winner slot ${info.winner})`); break; }
    }
  }
  const info = sim.info(), gs = total.steps * STEP;
  return { players: facs.length, map: o.map, seed: o.seed, diff: o.diff, batch: per, setupMs, gameSeconds: +gs.toFixed(1), wallMs: total.wall,
    wallMsPerGameS: +(total.wall / Math.max(1e-9, gs)).toFixed(1), cpuMsPerGameS: cpu ? +(total.cpu / Math.max(1e-9, gs)).toFixed(1) : null,
    // zeroShare: events whose clock reading did not move. On Cloudflare the clock advances only with I/O, so a run of
    // events reads 0 ms each and their summed time lands on one event: maxEventMs there is an upper bound, not one step
    maxEventMs: maxEv, events: total.events, zeroShare: +(evs.filter(v => v === 0).length / Math.max(1, evs.length)).toFixed(3), ...pctl(evs), peakEnts: Math.max(0, ...rows.map(r => r.ents)), endEnts: info.ents, over: info.over,
    msgs, kbSent: Math.round(bytes / 1024), kbPerGameS: +(bytes / 1024 / Math.max(1e-9, gs)).toFixed(1), worst, rows };
}

/* ===== WW3 RTS — 8 Core Systems, Economy/Tech/Doctrine/Upgrades & 5 Option Layers (03o-asym.js) =====
   Deterministic, zero-GC hot-loop simulation layer (uses simRnd/simRand only, pre-allocated pools).
   State:
     T.asym  — per-team plain JSON state (auto-saved by ckEncode)
     G.asym* — craters, neutral map toys (fuel/radar), modular revetments, decoys, silos, wreck tunnels
               (registered in CK_G in src/07b-ckpt.js and synced via asymPack/asymApply).
   Phase 3 extends this module with all 22 faction whileAlive perks, signatures, fairness tells & Last Stand. */

const _AS_NB = [];
const _AS_F32 = new Float32Array(256);
const ASYM_CRATER_MAX = 96;
const ASYM_TOY_MAX = 12;
const ASYM_REV_MAX = 40;
const ASYM_DECOY_MAX = 32;
const ASYM_SILO_MAX = 12;
const ASYM_WTUN_MAX = 12;

function _asRnd() {
  return typeof simRand === 'function' ? simRand() : 0.5;
}
function _asRndRange(a, b) {
  return typeof simRnd === 'function' ? simRnd(a, b) : (a + b) * 0.5;
}
function _asBldCost(bKind, T) {
  if (!T || !T.asym) return 1;
  return 1;
}

function asymMkTeam(T) {
  if (!T) return null;
  const bloc = typeof asymBlocOf === 'function' ? asymBlocOf(T.fac) : 'WST';
  if (!T.asym) {
    T.asym = {
      bloc,
      tier: 1,
      fHeavy: 0,
      fAir: 0,
      plan: '',
      planCd: 0,
      posture: '',
      bp: 0,
      docR: 0,
      docCd: [0, 0, 0],
      upg: {},
      surgeT: 0,
      stallT: 0,
      surgeCd: 0,
      resPenT: 0,
      resCd: 0,
      denyCd: 0,
      cashBlds: 0,
      cashAcc: 0,
      cashT: 0,
      sigCd: 0,
      vets: [],
      buildCnt: 0,
      aidT: 0,
      theater: null,
      openStr: 0,
      vetLeft: 0,
      cnMode: 0,
      cnRetool: 0,
      krGridT: 0,
      pkBoxT: 0,
      trTeth: 0,
      rsTunCash: 0,
      lastSt: 0,
      raidedPts: 0,
      gv: 0
    };
  }
  return T.asym;
}

function asymEnsureG() {
  if (!G) return;
  if (!Array.isArray(G.asymCrater)) G.asymCrater = [];
  if (!Array.isArray(G.asymToy)) G.asymToy = [];
  if (!Array.isArray(G.asymRev)) G.asymRev = [];
  if (!Array.isArray(G.asymDecoy)) G.asymDecoy = [];
  if (!Array.isArray(G.asymSilo)) G.asymSilo = [];
  if (!Array.isArray(G.asymWtun)) G.asymWtun = [];
  if (!Array.isArray(G.asymTrap)) G.asymTrap = [];
  if (G.asymT == null) G.asymT = 0;
  if (G.asymId == null) G.asymId = 1;
  if (G.asymV == null) G.asymV = 0;
}

function asymBump() {
  if (G) G.asymV = ((G.asymV | 0) + 1) & 0x3fffffff;
}

function asymApplyTheater(team, regionIds) {
  if (!G || !G.teams || !G.teams[team] || typeof asymTheaterMods !== 'function') return false;
  const T = G.teams[team], A = asymMkTeam(T), m = asymTheaterMods(regionIds);
  A.theater = m;
  if (m.startCashBonus > 0 && !G.sandbox) T.credits += m.startCashBonus;
  if (m.openingStrike) A.openStr = 1;
  if (m.vetArmor) A.vetLeft = 2;
  if (m.cbrStart) G.cbrTeams = (G.cbrTeams | 0) | (1 << T.id);
  if (m.baseHpMul > 1) {
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (e.isB && !e.dead && e.team === team) {
        e.max = Math.round(e.max * m.baseHpMul);
        e.hp = e.max;
      }
    }
  }
  return true;
}

function asymInit(theaterByTeam) {
  if (!G || !G.teams) return;
  asymEnsureG();
  G.asymCrater.length = 0;
  G.asymToy.length = 0;
  G.asymRev.length = 0;
  G.asymDecoy.length = 0;
  G.asymSilo.length = 0;
  G.asymWtun.length = 0;
  G.asymTrap.length = 0;
  G.asymT = 0;
  G.asymId = 1;
  for (let i = 0; i < G.teams.length; i++) {
    const T = G.teams[i];
    if (!T || T.reb || T.neutral) continue;
    const A = asymMkTeam(T);
    const E = ASYM_ECON[A.bloc] || ASYM_ECON.WST;
    // Set Battle starting cash to bloc economy (preserve territorial overhaul / sandbox / campaign setups)
    if (G.battle && !G.sandbox && !G.camp && typeof ECON_TERR === 'undefined') {
      const sc = Math.round(E.start * (G.bs || 1) / 100) * 100;
      T.credits = sc;
      if (typeof stOf === 'function') stOf(T).c0 = sc;
    }
    if (theaterByTeam && Array.isArray(theaterByTeam[i])) {
      asymApplyTheater(i, theaterByTeam[i]);
    }
  }
  // Spawn symmetric pairs of Neutral Map Toys (Fuel Depots + Radar Towers) on Battle maps
  if (G.battle && !G.camp && typeof MAPW === 'number' && typeof MAPH === 'number') {
    const cx = MAPW * 0.5, cy = MAPH * 0.5;
    const spots = [
      { k: 'fuel', x: cx - 220, y: cy - 110 },
      { k: 'fuel', x: cx + 220, y: cy + 110 },
      { k: 'fuel', x: cx - 180, y: cy - 135 },
      { k: 'fuel', x: cx + 180, y: cy + 135 },
      { k: 'radar', x: cx - 260, y: cy + 200 },
      { k: 'radar', x: cx + 260, y: cy - 200 }
    ];
    for (let i = 0; i < spots.length; i++) {
      if (G.asymToy.length >= ASYM_TOY_MAX) break;
      const sp = spots[i];
      const pt = typeof nearestPassXY === 'function' ? nearestPassXY('ground', sp.x, sp.y) : [sp.x, sp.y];
      if (!pt) continue;
      G.asymToy.push({
        id: G.asymId++,
        k: sp.k,
        x: Math.round(pt[0]),
        y: Math.round(pt[1]),
        owner: -1,
        hp: sp.k === 'fuel' ? 180 : 420,
        max: sp.k === 'fuel' ? 180 : 420,
        dead: 0,
        cap: 0,
        pingT: 0
      });
    }
  }
  asymBump();
}

// ---------- Passive Economy & Supply-Line Raids ----------
function asymPassiveRate(T) {
  if (!T || T.reb || T.neutral || T.out || !T.asym) return 0;
  const A = T.asym;
  const E = ASYM_ECON[A.bloc] || ASYM_ECON.WST;
  let r = (G && G.battle && !G.camp && typeof ECON_TERR !== 'undefined') ? 0 : E.passive;
  // Living commander income perks (Section 4)
  const ld = typeof ldAlive === 'function' && ldAlive(T.id);
  if (ld) {
    if (T.fac === 'CN') r += 3;
    else if (T.fac === 'SA') r += 4;
    else if (T.fac === 'RS') r += Math.min(10, A.rsTunCash || 0);
    else if (T.fac === 'RV') r += Math.min(6, A.cashBlds ? 2 : 1);
  }
  // Late-game cash buildings (max 4; WST pays periodic burst instead of trickle)
  if (E.cashBld && E.cashBld.inc > 0 && A.cashBlds > 0) {
    const raided = A.raidedPts || 0;
    const active = Math.max(0, A.cashBlds - raided);
    r += active * E.cashBld.inc;
  }
  if (A.resPenT > G.t) r *= 0.5;
  return r;
}

function asymHarvCost(T, baseCost) {
  if (!T || !T.asym) return baseCost;
  const E = ASYM_ECON[T.asym.bloc];
  return E && E.carrier ? E.carrier.cost : baseCost;
}

function asymHarvLoad(T, baseLoad) {
  if (!T || !T.asym) return baseLoad;
  const E = ASYM_ECON[T.asym.bloc];
  let load = E && E.carrier ? Math.round(E.carrier.load * 0.5) : baseLoad;
  if (T.asym.theater && T.asym.theater.logiMul > 1) load = Math.round(load * T.asym.theater.logiMul);
  return load;
}

// ---------- Breakable Battlefields: Craters & Shoving Wrecks ----------
function asymCoverAt(x, y) {
  const L = G && G.asymCrater;
  if (!L || !L.length) return 0;
  for (let i = 0; i < L.length; i++) {
    const c = L[i], dx = x - c.x, dy = y - c.y;
    if (dx <= c.r && dx >= -c.r && dy <= c.r && dy >= -c.r && dx * dx + dy * dy <= c.r * c.r) {
      return c.burn > G.t ? 1 : 2;
    }
  }
  return 0;
}

function asymOnExplode(x, y, r, d, team, wpn) {
  if (!G || MODE === 'client' || r < 24) return;
  asymEnsureG();
  // Create persistent crater cover on shell/bomb/missile/rocket hits
  if (wpn === 'shell' || wpn === 'bomb' || wpn === 'missile' || wpn === 'super' || r >= 34) {
    const burn = (team != null && G.teams[team] && G.teams[team].fac === 'RU' && typeof ldAlive === 'function' && ldAlive(team) && (wpn === 'missile' || wpn === 'shell' || r >= 48)) ? G.t + 16 : 0;
    const L = G.asymCrater;
    let merged = 0;
    for (let i = 0; i < L.length; i++) {
      const c = L[i], dx = c.x - x, dy = c.y - y;
      if (dx * dx + dy * dy < 400) {
        if (burn > c.burn) c.burn = burn;
        if (r * 0.55 > c.r) c.r = Math.min(44, Math.round(r * 0.55));
        merged = 1;
        break;
      }
    }
    if (!merged) {
      if (L.length >= ASYM_CRATER_MAX) L.shift();
      L.push({ id: G.asymId++, x: Math.round(x), y: Math.round(y), r: Math.max(18, Math.min(42, Math.round(r * 0.52))), burn, t: G.t });
    }
    asymBump();
  }
  // Chain-reaction blast on Neutral Explosive Fuel Depots
  const TYS = G.asymToy;
  for (let i = 0; i < TYS.length; i++) {
    const ty = TYS[i];
    if (ty.dead || ty.k !== 'fuel') continue;
    const dx = ty.x - x, dy = ty.y - y, lim = r + 26;
    if (dx * dx + dy * dy <= lim * lim) {
      ty.hp -= d * 0.9;
      if (ty.hp <= 0) asymBlowFuel(ty, team);
    }
  }
  // Damage Modular Revetments in blast radius
  const REVS = G.asymRev;
  for (let i = REVS.length - 1; i >= 0; i--) {
    const rv = REVS[i], dx = rv.x - x, dy = rv.y - y, lim = r + 18;
    if (dx * dx + dy * dy <= lim * lim) {
      rv.hp -= d * (wpn === 'bomb' ? 1.15 : 0.75);
      if (rv.hp <= 0) {
        REVS.splice(i, 1);
        FXE('boom', [rv.x | 0, rv.y | 0, 14, 0]);
        asymBump();
      }
    }
  }
  // Damage Decoys & Silos in blast radius (decoy pops in 1 hit)
  for (let i = G.asymDecoy.length - 1; i >= 0; i--) {
    const dc = G.asymDecoy[i], dx = dc.x - x, dy = dc.y - y;
    if (dx * dx + dy * dy <= (r + 16) * (r + 16)) {
      G.asymDecoy.splice(i, 1);
      FXE('txt', [dc.x | 0, dc.y | 0, 'DECOY!', dc.team, -2]);
      asymBump();
    }
  }
  for (let i = G.asymSilo.length - 1; i >= 0; i--) {
    const sl = G.asymSilo[i], dx = sl.x - x, dy = sl.y - y;
    if (dx * dx + dy * dy <= (r + 24) * (r + 24)) {
      const mul = sl.openT > G.t ? 1.0 : 0.5; // -50% damage while sealed
      sl.hp -= d * mul;
      if (sl.hp <= 0) {
        G.asymSilo.splice(i, 1);
        FXE('boom', [sl.x | 0, sl.y | 0, 26, 0]);
        asymBump();
      }
    }
  }
}

function asymBlowFuel(ty, team) {
  if (!ty || ty.dead) return;
  ty.dead = 1;
  ty.hp = 0;
  asymBump();
  FXE('boom', [ty.x | 0, ty.y | 0, 32, 0]);
  FXE('txt', [ty.x | 0, ty.y | 0, 'FUEL BLAST!', team == null ? -1 : team, -2]);
  if (typeof explode === 'function') {
    explode(ty.x, ty.y, 130, 360, (team != null && team >= 0) ? team : null, 'bomb', 'fuel', null);
  }
}

function asymShoveWrecks(u) {
  if (!G || !G.bfHulk || !G.bfHulk.length || u.isB || !u.s || u.s.dom !== 'ground') return;
  const heavy = u.s.cls === 'tank' || u.refit === 'blade' || u.refit === 'roller';
  if (!heavy || (u.v || 0) < 6) return;
  const L = G.bfHulk;
  for (let i = L.length - 1; i >= 0; i--) {
    const h = L[i];
    const dx = h.x - u.x, dy = h.y - u.y;
    if (dx * dx + dy * dy < 32 * 32) {
      if (u.refit === 'blade' || (G.teams[u.team] && G.teams[u.team].fac === 'DE' && typeof ldAlive === 'function' && ldAlive(u.team))) {
        if (typeof hulkGone === 'function') hulkGone(h.k, true);
        FXE('txt', [h.x | 0, h.y | 0, 'CLEARED', u.team, -2]);
        // Fairness: shoving wreck crushes hidden OB wreck tunnel underneath
        for (let w = G.asymWtun.length - 1; w >= 0; w--) {
          const wt = G.asymWtun[w];
          if ((wt.x - h.x) * (wt.x - h.x) + (wt.y - h.y) * (wt.y - h.y) < 42 * 42) {
            G.asymWtun.splice(w, 1);
            FXE('txt', [wt.x | 0, wt.y | 0, 'TUNNEL CRUSHED', u.team, -2]);
          }
        }
      }
    }
  }
}

// ---------- Multipliers Called by 03-sim.js ----------
function asymDmgOut(src) {
  if (!src || src.isB || !G || !G.teams) return 1;
  const T = G.teams[src.team], A = T && T.asym;
  if (!A) return 1;
  const s = src.s, inf = isInf(s), veh = isVeh(s);
  let m = 1;
  // Tier 3 infantry upgrade (auto AT + body armor)
  if (A.tier >= 3 && inf) m *= 1.15;
  // Live Battle Plans
  if (A.plan === 'blitz') m *= 1.05;
  else if (A.plan === 'deep' && src.target && src.target.mark > G.t) m *= 1.12;
  // Strategic Posture: Deep-Strike Doctrine
  if (A.posture === 'deepstrike' && (s.cls === 'arty' || s.rocket || s.dom === 'air')) m *= 1.22;
  // Bloc Upgrades
  if (A.upg.tandem && (src.kind === 'at' || src.kind === 'atk' || s.rocket || src.refit === 'atrock')) m *= 1.22;
  if (A.upg.killchain && src.target && src.target.mark > G.t) m *= 1.15;
  if (A.upg.guidedmun && (s.cls === 'arty' || s.dom === 'air')) m *= 1.2;
  if (A.upg.hvyboost && (s.cls === 'arty' || s.rocket)) m *= 1.15;
  if (A.upg.dronesens && s.cls === 'arty' && src.target && src.target.mark > G.t) m *= 1.18;
  // Bolt-On Refits
  if (src.refit === 'thermo' && src.target && src.target.isB && (src.target.kind === 'garrison' || src.target.kind === 'bunker')) m *= 1.45;
  if (src.refit === 'atrock' && src.target && !src.target.isB && src.target.s && src.target.s.armor === 'heavy') m *= 1.35;
  // Tactical Stance: Ambush opening shot bonus
  if (src.stance === 'ambush' && G.t - (src.lastFire || -99) > 6) m *= 1.22;
  // Faction whileAlive damage perks (Phase 3 ready)
  if (typeof ldAlive === 'function' && ldAlive(T.id)) {
    const f = T.fac;
    if (f === 'GB' && inf && G.t - (src.lastFire || -99) > 6 && G.t - (src.mv || -9) > 2) m *= 1.3;
    else if (f === 'PK' && (src.kind === 'at' || src.kind === 'atk') && G.t - (src.lastFire || -99) > 5) m *= 1.28;
    else if (f === 'IN' && typeof groundH === 'function' && groundH(src.x, src.y) > 10) m *= 1.14;
    else if (f === 'TR' && src.target && src.target.mark > G.t) m *= 1.18;
  }
  return m;
}

function asymDmgIn(e, wpn, src) {
  if (!e || !G || !G.teams) return 1;
  const T = G.teams[e.team], A = T && T.asym;
  if (!A) return 1;
  let m = 1;
  if (e.isB) {
    if (A.plan === 'hold') m *= 0.85;
    if (A.upg.tunliners && (e.kind === 'tunnel' || e.kind === 'fort' || e.kind === 'bunker')) m *= 0.7;
    if (T.fac === 'KP' && (e.kind === 'bunker' || e.kind === 'turret' || e.kind === 'sam') && typeof ldAlive === 'function' && ldAlive(T.id)) m *= 0.82;
    if (e.frPacked) m *= 1.4; // Fairness: packed expeditionary base vulnerable while moving
    return m;
  }
  const s = e.s, inf = isInf(s), veh = isVeh(s);
  if (A.tier >= 3 && inf) m *= 0.85;
  if (A.plan === 'hold') m *= 0.8;
  // Bloc Upgrades
  if (A.upg.imprsmoke && inf && G.smokes && G.smokes.length) {
    for (let i = 0; i < G.smokes.length; i++) {
      const S = G.smokes[i];
      if (S.t > G.t && ally(S.team, e.team) && (e.x - S.x) * (e.x - S.x) + (e.y - S.y) * (e.y - S.y) < S.r * S.r) { m *= 0.85; break; }
    }
  }
  if (A.upg.compkit && (s.cls === 'tank' || e.kind === 'apc')) m *= 0.86;
  if (A.upg.erabricks && veh && (wpn === 'at' || wpn === 'missile')) m *= 0.78;
  if (A.upg.convoyplate && (e.kind === 'harv' || e.kind === 'apc')) m *= 0.82;
  if (A.upg.laserpods && (veh || s.dom === 'air') && wpn === 'missile') m *= 0.84;
  // Bolt-On Refits
  if (e.refit === 'blade' && src && !src.isB) {
    const rel = Math.abs(angDiff(e.hd ?? e.ang, Math.atan2(e.y - src.y, e.x - src.x)));
    if (rel > 2.1) m *= 0.85;
  }
  if (e.refit === 'slat' && (wpn === 'at' || (src && src.kind === 'drone'))) m *= 0.75;
  // Tactical Stance: Armored Push frontal armor angle bonus
  if (e.stance === 'push' && src && !src.isB) {
    const rel = Math.abs(angDiff(e.hd ?? e.ang, Math.atan2(e.y - src.y, e.x - src.x)));
    if (rel > 2.0) m *= 0.86;
  }
  // Faction whileAlive defense perks
  if (typeof ldAlive === 'function' && ldAlive(T.id)) {
    const f = T.fac;
    if (f === 'RV' && inf && (wpn === 'shell' || wpn === 'bomb' || wpn === 'missile') && typeof _ldNearFriendlyBld === 'function' && _ldNearFriendlyBld(e, 140)) m *= 0.5;
    if (f === 'DE' && s.cls === 'tank' && wpn === 'at' && src && !src.isB && Math.abs(angDiff(e.hd ?? e.ang, Math.atan2(e.y - src.y, e.x - src.x))) > 2.1) m *= 0.72;
    if (f === 'DW' && (e.v || 0) > 10 && /Technical/.test(s.name || '')) m *= 0.85;
    if (f === 'CN' && e.cnElite) m *= 0.86;
  }
  // UAE Active Defense Pod (1 incoming missile every 30 s; never stops direct tank cannon)
  if (T.fac === 'AE' && wpn === 'missile' && (veh || s.dom === 'air') && (e.aePodT || 0) <= G.t && typeof ldAlive === 'function' && ldAlive(T.id)) {
    e.aePodT = G.t + (A.upg.laserpods ? 20 : 30);
    FXE('txt', [e.x | 0, e.y | 0, 'POD INTERCEPT', e.team, -2]);
    return 0;
  }
  return m;
}

function asymRofMul(u) {
  if (!u || u.isB || !G || !G.teams) return 1;
  const T = G.teams[u.team], A = T && T.asym;
  if (!A) return 1;
  const s = u.s;
  let m = 1;
  if (A.plan === 'blitz') m *= 0.87;
  if (A.upg.autooptics && (s.cls === 'tank' || s.cls === 'aa' || s.dom === 'naval')) m *= 0.88;
  if (A.upg.rapidturn && isVeh(s)) m *= 0.9;
  // EW Revetment & IR AA reload slowdown fairness
  if ((u.aaSatT || 0) > G.t) m *= 1.35;
  if ((u.kpSlowT || 0) > G.t) m *= 1.6;
  if (typeof ldAlive === 'function' && ldAlive(T.id)) {
    if (T.fac === 'KP' && u.max > 0) {
      const dmgFrac = Math.max(0, 1 - u.hp / u.max);
      m *= 1 - Math.min(0.4, dmgFrac * 0.45);
    }
    if (T.fac === 'KR' && (A.krGridT || 0) > G.t) m *= 0.82;
    if (T.fac === 'DE' && s.cls === 'tank' && (u.v || 0) > 4) m *= 0.9;
  }
  return m;
}

function asymRngMul(e) {
  if (!e || !G || !G.teams) return 1;
  const T = G.teams[e.team], A = T && T.asym;
  if (!A) return 1;
  const s = e.s;
  let m = 1;
  if (A.fAir && s && (s.cls === 'arty' || s.dom === 'air' || s.cls === 'drone')) m *= 1.1;
  if (A.plan === 'deep') m *= 1.2;
  if (A.upg.hvyboost && s && (s.cls === 'arty' || s.rocket)) m *= 1.18;
  if (A.upg.actradar && (e.kind === 'sam' || (s && s.cls === 'aa'))) m *= 1.12;
  if (A.upg.jampods && e.kind === 'ew') m *= 1.2;
  if (e.trOverT > G.t) m *= 1.15;
  return m;
}

function asymSpdMul(u) {
  if (!u || u.isB || !G || !G.teams) return 1;
  const T = G.teams[u.team], A = T && T.asym;
  if (!A) return 1;
  const s = u.s;
  let m = 1;
  if (u.retreat) m *= 1.25; // Pull Back! sprint boost
  if (A.plan === 'blitz') m *= 1.15;
  if (A.upg.alltreads && s.dom === 'ground' && isVeh(s)) m *= 1.12;
  if (A.theater && A.theater.vehSpdMul > 1 && isVeh(s)) m *= A.theater.vehSpdMul;
  if (u.towing) m *= 0.35; // DE recovery towing crawl
  if (u.frPacked) m *= 0.55; // FR packed expeditionary base crawl
  if (u.aeOffNet) m *= 0.65; // AE robot degraded without HQ/jammed
  if (typeof ldAlive === 'function' && ldAlive(T.id)) {
    const f = T.fac;
    if (f === 'DW' && /Technical/.test(s.name || '')) m *= 1.15;
    if (f === 'IN' && typeof groundH === 'function' && groundH(u.x, u.y) > 10) m *= 1.14;
    if (f === 'TR' && s.cls === 'drone') m *= 1.15;
    if (f === 'EG' && s.dom === 'ground') m *= 1.08;
    if (f === 'FR' && (u.kind === 'apc' || u.kind === 'atgm')) m *= 1.14;
  }
  return m;
}

function asymProdMul(T, b, s) {
  if (!T || !T.asym) return 1;
  const A = T.asym;
  if (A.stallT > G.t) return 0; // Surge Production retooling pause
  if (b && b.cnRetool > G.t) return 0; // CN Dual-Mode retooling pause
  if (b && b.frPacked) return 0; // FR cannot produce while packed
  let m = 1;
  if (A.surgeT > G.t) m *= 2.0; // -50% build time
  if (A.posture === 'totalmob') m *= 1.25;
  if (A.upg.dualshift && s && s.from === 'factory') m *= 1.18;
  if ((A.brThroughT || 0) > G.t && s && s.from === 'factory') m *= 1.35;
  if (b && b.cnMode === 1) m *= 1.35; // CN Surge Mode
  if (typeof ldAlive === 'function' && ldAlive(T.id)) {
    if (T.fac === 'KP' && s && isInf(s)) m *= 1.2;
    if (T.fac === 'KR' && s && s.from === 'factory') m *= 1.18;
  }
  return m;
}

function asymCostMul(T, s) {
  if (!T || !T.asym || !s) return 1;
  const A = T.asym;
  let m = 1;
  if (A.theater && A.theater.droneCostMul < 1 && (s.cls === 'drone' || s.kind === 'uav')) m *= A.theater.droneCostMul;
  if (A.cnMode === 1 && s.from === 'factory') m *= 0.85;
  if (typeof ldAlive === 'function' && ldAlive(T.id)) {
    const f = T.fac;
    if (f === 'RU' && (s.cls === 'tank' || s.cls === 'arty')) m *= 0.88;
    if (f === 'KP' && isInf(s)) m *= 0.88;
    if (f === 'PK' && (s.kind === 'at' || s.kind === 'atk')) m *= 0.88;
    if (f === 'TR' && (s.cls === 'drone' || s.kind === 'uav')) m *= 0.85;
    if (f === 'EG' && (isInf(s) || s.cls === 'tank')) m *= 0.9;
  }
  return m;
}

function asymOnSpawn(T, b, u) {
  if (!T || !u) return;
  const A = asymMkTeam(T);
  // Strategic Posture: Total Mobilization -> Veteran Rank 1
  if (A.posture === 'totalmob' && (u.rank || 0) < 1) u.rank = 1;
  // Theater hook: first 2 tanks start Veteran Rank 1
  if (A.vetLeft > 0 && u.s && u.s.cls === 'tank') {
    A.vetLeft--;
    if ((u.rank || 0) < 1) u.rank = 1;
  }
  // Surviving Veteran Crew transfer from War Factory
  if (b && b.kind === 'factory' && u.s && (u.s.cls === 'tank' || isVeh(u.s)) && A.vets.length) {
    let bi = 0;
    for (let i = 1; i < A.vets.length; i++) if (A.vets[i] > A.vets[bi]) bi = i;
    const vr = A.vets.splice(bi, 1)[0];
    if (vr > (u.rank || 0)) {
      u.rank = vr;
      FXE('txt', [u.x | 0, u.y | 0, 'VETERAN CREW!', T.id, -2]);
    }
  }
  //CN Dual-Mode Elite Mode & While-Alive every 6th bonus copy
  if (b && b.cnMode === 2 && u.s && isVeh(u.s)) {
    u.cnElite = 1;
    u.max = Math.round(u.max * 1.18);
    u.hp = u.max;
  }
  if (T.fac === 'CN' && typeof ldAlive === 'function' && ldAlive(T.id) && b && (b.kind === 'barracks' || b.kind === 'factory') && u.s && (isInf(u.s) || u.s.armor === 'light')) {
    A.buildCnt = (A.buildCnt | 0) + 1;
    if (A.buildCnt % 6 === 0 && typeof addUnit === 'function') {
      const nu = addUnit(T.id, u.kind, u.x + 14, u.y + 14);
      if (nu) FXE('txt', [nu.x | 0, nu.y | 0, 'BONUS COPY', T.id, -2]);
    }
  }
  // Track spawning factory for Smart Auto-Replace
  if (b && b.id) u.fromBid = b.id;
  if (u.kind === 'harv') {
    const E = ASYM_ECON[A.bloc];
    if (E && E.carrier && E.carrier.hpMul) {
      u.max = Math.round(u.max * E.carrier.hpMul);
      u.hp = u.max;
    }
  }
  // Tank/APC HP boost from Heavy Ground fork
  if (A.fHeavy && u.s && (u.s.cls === 'tank' || u.kind === 'apc')) {
    u.max = Math.round(u.max * 1.1);
    u.hp = u.max;
  }
  // UAE Unmanned Vanguard flag
  if (T.fac === 'AE' && u.s && u.s.cls === 'tank') {
    u.aeRobot = 1;
  }
}

function asymOnKill(e, killerTeam, src) {
  if (!e || MODE === 'client' || !G) return;
  asymEnsureG();
  // Award Battle Points (BP) for Doctrine track
  if (killerTeam != null && killerTeam >= 0 && G.teams[killerTeam] && !ally(killerTeam, e.team)) {
    const KT = G.teams[killerTeam], KA = asymMkTeam(KT);
    const val = e.isB ? 18 : (e.s && e.s.cls === 'tank' ? 14 : e.s && e.s.dom === 'air' ? 12 : 5);
    KA.bp = (KA.bp || 0) + val;
    if (KA.docR < 3 && KA.bp >= ASYM_DOCTRINES.bpCosts[KA.docR]) {
      KA.docR++;
      const tr = ASYM_DOCTRINES.tracks[KA.bloc][KA.docR - 1];
      log(killerTeam, `Doctrine Rank ${KA.docR} unlocked: ${tr.name}!`, 'g');
      FXE('txt', [e.x | 0, e.y | 0, `DOCTRINE R${KA.docR}!`, killerTeam, -2]);
    }
    // Faction kill bounties (US tank/air kills, DW supply trucks, IR AA slowdown on Shahed)
    if (typeof ldAlive === 'function' && ldAlive(killerTeam)) {
      if (KT.fac === 'US' && !e.isB && e.s && (e.s.cls === 'tank' || e.s.dom === 'air')) {
        KT.credits += 120;
        FXE('txt', [e.x | 0, e.y | 0, '+$120', killerTeam, -3]);
      } else if (KT.fac === 'DW' && !e.isB && e.kind === 'harv') {
        KT.credits += 350;
        FXE('txt', [e.x | 0, e.y | 0, '2x RAID +$350', killerTeam, -3]);
      }
    }
    if (e.team != null && G.teams[e.team] && G.teams[e.team].fac === 'IR' && e.kind === 'drone' && src && !src.isB) {
      src.aaSatT = G.t + 6; // Fairness: enemy AA shooting down Shaheds suffers temporary reload slowdown
    }
  }
  const VT = e.team != null && G.teams[e.team];
  if (!VT || VT.reb || VT.neutral) return;
  const VA = asymMkTeam(VT);
  // OB Ruins Salvage: destroyed building drops scrap cash & booby-trapped rubble
  if (e.isB && VT.fac === 'OB' && typeof ldAlive === 'function' && ldAlive(VT.id)) {
    VT.credits += 180;
    if (G.asymTrap.length < 24) G.asymTrap.push({ id: G.asymId++, team: VT.id, x: Math.round(e.x), y: Math.round(e.y), dmg: 140, r: 58, arm: G.t + 1.5 });
    FXE('txt', [e.x | 0, e.y | 0, 'SCRAP +$180', VT.id, -3]);
  }
  // RV Instant Strongpoint RPG spawn (30s cooldown per grid cell)
  if (e.isB && e.rvStrong && (!VA.rvCd || VA.rvCd < G.t) && typeof addUnit === 'function') {
    VA.rvCd = G.t + 30;
    const sp = (typeof nearestPassXY === 'function' && nearestPassXY('ground', e.x + 12, e.y + 12)) || [e.x + 12, e.y + 12];
    const nu = addUnit(VT.id, 'at', sp[0], sp[1]);
    if (nu) FXE('txt', [e.x | 0, e.y | 0, 'STRONGPOINT RPG!', VT.id, -2]);
  }
  // Surviving Veteran Crew bailout on destroyed veteran tanks
  if (!e.isB && !e.sold && e.s && e.s.cls === 'tank' && (e.rank || 0) >= 1 && (typeof msOf !== 'function' || msOf(VT.fac).rout !== 0) && (typeof passXY !== 'function' || passXY('ground', e.x, e.y))) {
    if (VA.vets.length < 8 && typeof addUnit === 'function') {
      const cr = addUnit(VT.id, 'inf', e.x, e.y);
      if (cr) {
        cr.vetCrew = e.rank;
        cr.hp = Math.max(1, Math.round(cr.max * 0.55));
        cr.retreat = 1;
        const facB = G.ents.find(b => b.isB && !b.dead && b.team === VT.id && b.kind === 'factory');
        if (facB) setMove(cr, facB.x, facB.y + facB.size * 0.5 + 14, 'move');
        FXE('txt', [e.x | 0, e.y | 0, 'VETERAN CREW BAILOUT', VT.id, -2]);
      }
    }
  }
  // Smart Auto-Pilot: Factory Auto-Replace
  if (!e.isB && !e.sold && e.fromBid && !VT.ai && !VT.out) {
    const fb = G.byId && G.byId.get(e.fromBid);
    if (fb && !fb.dead && fb.autoRep && (!fb.q || fb.q.length < 3) && typeof enqueue === 'function') {
      enqueue(VT.id, e.kind, fb.id);
    }
  }
}

// ---------- Tactical Stances, Shoot & Scoot, Living War Radio hooks ----------
function asymOnFire(src, t) {
  if (!src || src.isB || !G) return;
  const T = G.teams[src.team];
  if (!T) return;
  // OB AT hunters auto-pop smoke after firing
  if (T.fac === 'OB' && (src.kind === 'at' || src.kind === 'atk') && typeof ldAlive === 'function' && ldAlive(T.id) && G.t - (src._obSmkT || -99) > 16) {
    src._obSmkT = G.t;
    (G.smokes = G.smokes || []).push({ team: src.team, x: src.x, y: src.y, r: 70, t: G.t + 8 });
    FXE('smoke', [src.x | 0, src.y | 0, 70], src.team);
  }
  // Shoot & Scoot stance OR KR K9 auto-relocate OR FR transport reverse burst
  if (src.stance === 'scoot' || (T.fac === 'KR' && src.s && src.s.cls === 'arty' && (T.asym && T.asym.krGridT > G.t))) {
    const a = Math.atan2(src.y - (t ? t.y : src.y + 1), src.x - (t ? t.x : src.x + 1));
    if (typeof hasSmoke === 'function' && hasSmoke(src) && typeof popSmoke === 'function') popSmoke(src);
    const rx = Math.max(40, Math.min(MAPW - 40, src.x + Math.cos(a) * 58));
    const ry = Math.max(40, Math.min(MAPH - 40, src.y + Math.sin(a) * 58));
    setMove(src, rx, ry, 'move');
    FXE('txt', [src.x | 0, src.y | 0, 'SCOOT!', src.team, -2]);
  }
  // Living War Radio state cue
  if (src.stance === 'ambush') FXE('asymrad', ['whisper', src.x | 0, src.y | 0, src.team], src.team);
  else if ((src.supp || 0) > 0.5) FXE('asymrad', ['static', src.x | 0, src.y | 0, src.team], src.team);
  // TR Drone laser mark
  if (T.fac === 'TR' && src.s && src.s.cls === 'drone' && t && !t.dead) {
    t.mark = Math.max(t.mark || 0, G.t + 6);
  }
}

// ---------- Per-Tick Simulation Update ----------
function asymTick(dt) {
  if (!G || MODE === 'client' || !G.teams || G.over) return;
  asymEnsureG();
  G.asymT += dt;
  if (G.asymT < 1.0) return;
  const st = G.asymT;
  G.asymT = 0;
  const E = G.ents, TS = G.teams;

  // 1. Passive economy, cash buildings, battle plans, faction passive timers
  for (let i = 0; i < TS.length; i++) {
    const T = TS[i];
    if (!T || T.reb || T.neutral || T.out) continue;
    const A = asymMkTeam(T);
    const EC = ASYM_ECON[A.bloc] || ASYM_ECON.WST;
    // Check supply line raid count
    A.raidedPts = 0;
    if (A.cashBlds > 0 && G.oil && G.oil.length) {
      for (let oi = 0; oi < G.oil.length; oi++) {
        const o = G.oil[oi];
        if (o.owner === T.id && !o.dead && typeof lgOilCut === 'function' && lgOilCut(o)) A.raidedPts++;
      }
    }
    if (!G.sandbox) {
      const rate = asymPassiveRate(T);
      if (rate > 0) T.credits += rate * st;
      // WST Supply Drop Zone periodic $1,500 burst
      if (A.bloc === 'WST' && A.cashBlds > 0) {
        A.cashT += st;
        if (A.cashT >= 120) {
          A.cashT = 0;
          const bonus = A.cashBlds * 1500;
          T.credits += bonus;
          log(T.id, `Supply Drop Zone delivered +$${bonus}!`, 'g');
        }
      }
    }
    // Surge Production retooling transition
    if (A.surgeT > 0 && G.t >= A.surgeT) {
      A.surgeT = 0;
      A.stallT = G.t + 20;
      log(T.id, 'Surge complete — 20 s factory retooling pause.', 'w');
    }
    // UA periodic allied aid drop
    if (T.fac === 'UA' && typeof ldAlive === 'function' && ldAlive(T.id)) {
      A.aidT = (A.aidT || 0) + st;
      if (A.aidT >= 45) {
        A.aidT = 0;
        T.credits += 300;
        FXE('txt', [MAPW * 0.5, MAPH * 0.5, 'ALLIED AID +$300', T.id, -3]);
      }
    }
    // IR Drone Workshop auto-replace Shahed pair
    if (T.fac === 'IR' && typeof ldAlive === 'function' && ldAlive(T.id) && !G.sandbox) {
      A.irDrT = (A.irDrT || 0) + st;
      if (A.irDrT >= 32) {
        A.irDrT = 0;
        const dc = E.find(u => !u.dead && !u.isB && u.team === T.id && (u.kind === 'dcarrier' || u.kind === 'factory'));
        if (dc && typeof addUnit === 'function' && typeof popFull === 'function' && !popFull(T, 'drone', 1, T.fac)) {
          addUnit(T.id, 'drone', dc.x + 18, dc.y + 18);
          addUnit(T.id, 'drone', dc.x - 18, dc.y + 18);
        }
      }
    }
    // RS connected tunnel cash count (cap +$10/s)
    if (T.fac === 'RS') {
      let tn = 0;
      for (let ei = 0; ei < E.length; ei++) {
        const b = E[ei];
        if (b.isB && !b.dead && b.team === T.id && b.kind === 'tunnel' && b.built >= 1) tn++;
      }
      A.rsTunCash = Math.min(10, tn * 2);
    }
  }

  // 2. Neutral Map Toys (Radar Towers capture + ping)
  const TYS = G.asymToy;
  for (let i = 0; i < TYS.length; i++) {
    const ty = TYS[i];
    if (ty.dead || ty.k !== 'radar') continue;
    let capTm = -1, mixed = 0;
    const nn = typeof nearbyN === 'function' ? nearbyN(ty.x, ty.y, 90, _AS_NB) : 0;
    for (let j = 0; j < nn; j++) {
      const u = _AS_NB[j];
      if (u.dead || u.isB || !u.s || !isInf(u.s)) continue;
      if (capTm < 0) capTm = u.team;
      else if (capTm !== u.team) { mixed = 1; break; }
    }
    if (capTm >= 0 && !mixed && capTm !== ty.owner) {
      ty.cap += st * 25;
      if (ty.cap >= 100) {
        ty.owner = capTm;
        ty.cap = 0;
        asymBump();
        log(capTm, 'Radar Tower captured — periodic stealth sweep active!', 'g', ty.x, ty.y);
      }
    }
    if (ty.owner >= 0 && G.teams[ty.owner] && !G.teams[ty.owner].out) {
      ty.pingT += st;
      if (ty.pingT >= 10) {
        ty.pingT = 0;
        const RT = G.teams[ty.owner];
        RT.reveals = RT.reveals || [];
        RT.reveals.push({ x: ty.x, y: ty.y, r: 440, t: 4 });
        for (let ei = 0; ei < E.length; ei++) {
          const foe = E[ei];
          if (foe.dead || ally(foe.team, ty.owner)) continue;
          if ((foe.x - ty.x) * (foe.x - ty.x) + (foe.y - ty.y) * (foe.y - ty.y) < 440 * 440) foe.detT = Math.max(foe.detT || 0, G.t + 4);
        }
      }
    }
  }

  // 3. Modular Forward Revetments tick (AA fire, AT fire, Repair/Rearm, EW jam)
  const REVS = G.asymRev;
  for (let i = 0; i < REVS.length; i++) {
    const rv = REVS[i];
    if (rv.k === 'rep') {
      const nn = typeof nearbyN === 'function' ? nearbyN(rv.x, rv.y, 160, _AS_NB) : 0;
      for (let j = 0; j < nn; j++) {
        const u = _AS_NB[j];
        if (u.dead || u.isB || u.team !== rv.team || !u.s || !isVeh(u.s)) continue;
        if (u.hp < u.max) u.hp = Math.min(u.max, u.hp + 12 * st);
        if (u.crit) u.crit = 0;
        if (u.amx && u.am < u.amx) u.am = Math.min(u.amx, u.am + 2);
      }
    } else if (rv.k === 'ew') {
      const nn = typeof nearbyN === 'function' ? nearbyN(rv.x, rv.y, 290, _AS_NB) : 0;
      for (let j = 0; j < nn; j++) {
        const u = _AS_NB[j];
        if (u.dead || u.isB || ally(u.team, rv.team)) continue;
        u.jamSlow = Math.max(u.jamSlow || 0, G.t + 2.2);
        if (u.kind === 'drone') applyDmg(u, 14 * st, 'flak', rv.team, null);
      }
    } else if (rv.k === 'aa' || rv.k === 'at') {
      rv.cd = (rv.cd || 0) - st;
      if (rv.cd <= 0) {
        const rng = rv.k === 'aa' ? 380 : 300;
        const nn = typeof nearbyN === 'function' ? nearbyN(rv.x, rv.y, rng, _AS_NB) : 0;
        let best = null;
        for (let j = 0; j < nn; j++) {
          const u = _AS_NB[j];
          if (u.dead || u.isB || ally(u.team, rv.team) || !u.s) continue;
          if (rv.k === 'aa' && u.s.dom !== 'air') continue;
          if (rv.k === 'at' && u.s.dom !== 'ground') continue;
          best = u;
          break;
        }
        if (best) {
          rv.cd = rv.k === 'aa' ? 1.0 : 2.2;
          applyDmg(best, rv.k === 'aa' ? 38 : 95, rv.k === 'aa' ? 'flak' : 'at', rv.team, null);
          FXE('tr', [rv.x | 0, rv.y | 0, 10, best.x | 0, best.y | 0, 12, rv.k === 'aa' ? 1 : 0]);
        }
      }
    }
  }

  // 4. OB Booby-trapped Rubble triggers
  for (let i = G.asymTrap.length - 1; i >= 0; i--) {
    const tr = G.asymTrap[i];
    if (tr.arm > G.t) continue;
    const nn = typeof nearbyN === 'function' ? nearbyN(tr.x, tr.y, 44, _AS_NB) : 0;
    let hit = 0;
    for (let j = 0; j < nn; j++) {
      const u = _AS_NB[j];
      if (!u.dead && !u.isB && !ally(u.team, tr.team) && u.s && u.s.dom === 'ground') { hit = 1; break; }
    }
    if (hit) {
      G.asymTrap.splice(i, 1);
      if (typeof explode === 'function') explode(tr.x, tr.y, tr.r, tr.dmg, tr.team, 'at', 'trap', null);
    }
  }

  // 5. Unit-level ticks: Veteran Crew return, Support Auto-Follow, Burning craters, Hold-the-Line/Nanocoat/IN/JP heal, Slat jammer, IL zero-loss auto-retreat
  for (let i = 0; i < E.length; i++) {
    const u = E[i];
    if (u.dead || u.isB || !u.s) continue;
    const T = TS[u.team], A = T && T.asym;
    if (!T || !A) continue;
    // Veteran crew returns to War Factory and deposits stars
    if (u.vetCrew) {
      const fb = E.find(b => b.isB && !b.dead && b.team === u.team && b.kind === 'factory');
      if (fb && (u.x - fb.x) * (u.x - fb.x) + (u.y - fb.y) * (u.y - fb.y) < (fb.size * 0.6 + 30) * (fb.size * 0.6 + 30)) {
        if (A.vets.length < 8) A.vets.push(u.vetCrew);
        FXE('txt', [fb.x | 0, fb.y | 0, `VET ★${u.vetCrew} STORED`, u.team, -2]);
        u.dead = true;
        G.byId.delete(u.id);
        continue;
      }
    }
    // Crater cover healing (Hold the Line plan / IN whileAlive) + burning crater damage
    const cov = asymCoverAt(u.x, u.y);
    if (cov === 1 && u.s.dom === 'ground') {
      applyDmg(u, 8 * st, 'gun', null, null);
      u.supp = Math.min(1, (u.supp || 0) + 0.15 * st);
    } else if (cov === 2 && isInf(u.s) && u.hp < u.max) {
      const hRate = (A.plan === 'hold' ? 4 : 0) + (T.fac === 'IN' && typeof ldAlive === 'function' && ldAlive(T.id) ? 5 : 0);
      if (hRate > 0) u.hp = Math.min(u.max, u.hp + hRate * st);
    }
    // Self-Repair Nanocoating (IND) & JP auto-repair out of combat
    const calm = G.t - (u.lastHit || -99) > 5;
    if (calm && isVeh(u.s) && u.hp < u.max && (A.upg.nanocoat || (T.fac === 'JP' && typeof ldAlive === 'function' && ldAlive(T.id)))) {
      u.hp = Math.min(u.max, u.hp + 4 * st);
    }
    // Slat Cage & Roof Jammer / Anti-Drone Jammer Rifle
    if (u.refit === 'slat' || u.refit === 'jamrifle') {
      const jr = u.refit === 'jamrifle' ? 180 : 120;
      const nn = typeof nearbyN === 'function' ? nearbyN(u.x, u.y, jr, _AS_NB) : 0;
      for (let j = 0; j < nn; j++) {
        const d = _AS_NB[j];
        if (!d.dead && !d.isB && !ally(d.team, u.team) && d.kind === 'drone') {
          applyDmg(d, (u.refit === 'jamrifle' ? 28 : 16) * st, 'flak', u.team, u);
        }
      }
    }
    // IL Zero-Loss auto-smoke + Pull Back at 15% HP
    if (T.fac === 'IL' && isVeh(u.s) && !u.retreat && u.hp < u.max * 0.15 && u.hp > 0 && typeof ldAlive === 'function' && ldAlive(T.id)) {
      if (typeof hasSmoke === 'function' && hasSmoke(u) && typeof popSmoke === 'function') popSmoke(u);
      const hq = typeof hqCached === 'function' ? hqCached(u.team) : null;
      if (hq) { setMove(u, hq.x, hq.y, 'move'); u.retreat = 1; FXE('txt', [u.x | 0, u.y | 0, 'SAVING CREW', u.team, -2]); }
    }
    // Support Vehicle Auto-Follow (repair dozer, EW, CBR hold formation behind armor when idle)
    if (!T.ai && !u.order && (u.kind === 'ew' || u.kind === 'cbr') && u.suppAuto !== 0) {
      const tk = E.find(f => !f.dead && !f.isB && f.team === u.team && f.s && f.s.cls === 'tank');
      if (tk && (tk.x - u.x) * (tk.x - u.x) + (tk.y - u.y) * (tk.y - u.y) > 220 * 220) {
        setMove(u, tk.x - 95, tk.y - 45, 'move');
      }
    }
  }
}

// ---------- Phase 3 Hooks: Faction Signature & Last Stand ----------
function asymSig(team, x, y, tid) {
  const T = G && G.teams && G.teams[team];
  if (!T || T.out) return false;
  const A = asymMkTeam(T), F = ASYM_FACTIONS[T.fac];
  if (!F || !F.signature) return false;
  if (A.sigCd > G.t) { if (!T.ai) log(team, `${F.signature.name} ready in ${Math.ceil(A.sigCd - G.t)} s.`, 'w'); return false; }
  const cost = F.signature.cost || 0;
  if (!G.sandbox && T.credits < cost) { if (!T.ai) log(team, '', 'ann:funds'); return false; }
  const tx = x > 0 ? x : MAPW * 0.5, ty = y > 0 ? y : MAPH * 0.5;
  if (!G.sandbox) T.credits -= cost;
  A.sigCd = G.t + (F.signature.cd || 60);
  const f = T.fac;
  const _gsp = (px, py) => (typeof nearestPassXY === 'function' ? nearestPassXY('ground', px, py) : [px, py]);
  if (f === 'IR') {
    if (G.asymSilo.length >= ASYM_SILO_MAX) G.asymSilo.shift();
    G.asymSilo.push({ id: G.asymId++, team, x: Math.round(tx), y: Math.round(ty), hp: 600, max: 600, openT: G.t + 10 });
    // Fairness: 10 s hatch reveal for all enemies
    for (let i = 0; i < G.teams.length; i++) if (!ally(i, team)) (G.teams[i].reveals = G.teams[i].reveals || []).push({ x: tx, y: ty, r: 160, t: 10 });
    // 2-stage salvo: Shahed wave then ballistic missile 2 s later
    for (let i = 0; i < 3; i++) addUnit(team, 'drone', tx - 40 + i * 40, ty);
    _tmPush(2, () => { if (typeof addStrike === 'function') addStrike(tx, ty, 1.5, 95, 320, team, ''); });
    FXE('txt', [tx | 0, ty | 0, 'HATCH OPEN 10s!', team, -2]);
  } else if (f === 'RS') {
    FXE('txt', [tx | 0, ty | 0, 'TUNNEL RUMBLE 3s!', team, -2]);
    _tmPush(3, () => {
      if (typeof addUnit === 'function') for (let i = 0; i < 3; i++) { const p = _gsp(tx + _asRndRange(-25, 25), ty + _asRndRange(-25, 25)); if (p) addUnit(team, 'inf', p[0], p[1]); }
      const bp = _gsp(tx, ty);
      if (bp && typeof addBld === 'function') addBld(team, 'tunnel', bp[0], bp[1], true);
    });
  } else if (f === 'DW') {
    if (typeof addStrike === 'function') addStrike(tx, ty, 1.8, 85, 280, team, '');
    FXE('txt', [tx | 0, ty | 0, 'PHANTOM SALVO!', team, -2]);
  } else if (f === 'RV') {
    const bp = _gsp(tx, ty);
    const b = (bp && typeof addBld === 'function') ? addBld(team, 'bunker', bp[0], bp[1], true) : null;
    if (b) b.rvStrong = 1;
    FXE('txt', [tx | 0, ty | 0, 'STRONGPOINT!', team, -2]);
  } else if (f === 'OB') {
    if (G.asymWtun.length < ASYM_WTUN_MAX) G.asymWtun.push({ id: G.asymId++, team, x: Math.round(tx), y: Math.round(ty) });
    FXE('txt', [tx | 0, ty | 0, 'DEMO CHARGE 2s!', team, -2]);
    _tmPush(2, () => { if (typeof explode === 'function') explode(tx, ty, 95, 280, team, 'bomb', 'obdemo', null); });
  } else if (f === 'US') {
    // Fairness: 4 s visible flare before drop
    for (let i = 0; i < G.teams.length; i++) (G.teams[i].reveals = G.teams[i].reveals || []).push({ x: tx, y: ty, r: 150, t: 4 });
    FXE('txt', [tx | 0, ty | 0, 'AIR-BRIDGE FLARE 4s', team, -2]);
    _tmPush(4, () => {
      if (typeof addUnit === 'function') {
        for (let i = 0; i < 4; i++) { const p = _gsp(tx + _asRndRange(-30, 30), ty + _asRndRange(-30, 30)); if (p) addUnit(team, 'inf', p[0], p[1]); }
        const ap = _gsp(tx, ty);
        if (ap) addUnit(team, 'apc', ap[0], ap[1]);
      }
    });
  } else if (f === 'GB') {
    if (G.asymDecoy.length >= ASYM_DECOY_MAX) G.asymDecoy.shift();
    G.asymDecoy.push({ id: G.asymId++, team, k: 'beacon', x: Math.round(tx), y: Math.round(ty), hp: 1 });
    FXE('txt', [tx | 0, ty | 0, 'DECOY BEACON', team, -2]);
  } else if (f === 'FR') {
    const fb = G.ents.find(b => b.isB && !b.dead && b.team === team && b.kind === 'factory');
    if (fb) { fb.frPacked = fb.frPacked ? 0 : 1; FXE('txt', [fb.x | 0, fb.y | 0, fb.frPacked ? 'PACKED' : 'DEPLOYED', team, -2]); }
  } else if (f === 'DE') {
    const h = G.bfHulk && G.bfHulk.length ? G.bfHulk[0] : null;
    if (h) {
      if (typeof hulkGone === 'function') hulkGone(h.k, true);
      const hp = _gsp(h.x, h.y);
      if (hp && typeof addUnit === 'function') addUnit(team, 'tank', hp[0], hp[1]);
      FXE('txt', [h.x | 0, h.y | 0, 'RECOVERED TANK!', team, -2]);
    }
  } else if (f === 'IL') {
    for (const e of G.ents) if (!e.dead && !e.isB && e.team === team && isVeh(e.s) && e.hp < e.max * 0.4) {
      if (typeof hasSmoke === 'function' && hasSmoke(e) && typeof popSmoke === 'function') popSmoke(e);
      e.retreat = 1;
    }
  } else if (f === 'UA') {
    for (let i = 0; i < 4; i++) if (typeof addUnit === 'function') addUnit(team, 'drone', tx + _asRndRange(-20, 20), ty + _asRndRange(-20, 20));
    FXE('txt', [tx | 0, ty | 0, 'FPV PACK!', team, -2]);
  } else if (f === 'RU') {
    for (let i = 0; i < 3; i++) {
      if (G.asymDecoy.length >= ASYM_DECOY_MAX) G.asymDecoy.shift();
      G.asymDecoy.push({ id: G.asymId++, team, k: 'tank', x: Math.round(tx + (i - 1) * 32), y: Math.round(ty), hp: 1 });
    }
    FXE('txt', [tx | 0, ty | 0, 'MASKIROVKA DECOYS', team, -2]);
  } else if (f === 'CN') {
    A.cnMode = A.cnMode === 1 ? 2 : 1;
    for (const b of G.ents) if (b.isB && !b.dead && b.team === team && b.kind === 'factory') {
      b.cnMode = A.cnMode;
      b.cnRetool = G.t + 10; // Fairness: 10 s retooling downtime
      FXE('txt', [b.x | 0, b.y | 0, A.cnMode === 1 ? 'SURGE (10s RETOOL)' : 'ELITE (10s RETOOL)', team, -2]);
    }
  } else if (f === 'KP') {
    let cnt = 0;
    for (const e of G.ents) if (!e.dead && !e.isB && e.team === team && e.s && e.s.cls === 'arty' && cnt < 4) {
      cnt++;
      e.kpSlowT = G.t + 12; // Fairness: long reload after synchronized volley
      if (typeof addStrike === 'function') addStrike(tx + _asRndRange(-40, 40), ty + _asRndRange(-40, 40), 1.6, 75, 240, team, '');
    }
    if (!cnt && typeof addStrike === 'function') addStrike(tx, ty, 1.8, 75, 220, team, '');
  } else if (f === 'IN') {
    const bp = _gsp(tx, ty);
    if (bp && typeof addBld === 'function') addBld(team, 'bunker', bp[0], bp[1], true);
    FXE('txt', [tx | 0, ty | 0, 'ALTITUDE OUTPOST', team, -2]);
  } else if (f === 'JP') {
    if (typeof addStrike === 'function') {
      addStrike(tx, ty, 1.5, 80, 260, team, '');
      addStrike(tx + 25, ty - 25, 1.7, 80, 260, team, '');
    }
    FXE('txt', [tx | 0, ty | 0, 'STAND-OFF SALVO', team, -2]);
  } else if (f === 'KR') {
    A.krGridT = G.t + 25;
    FXE('txt', [tx | 0, ty | 0, 'KILL-GRID ONLINE', team, -2]);
  } else if (f === 'PK') {
    for (const e of G.ents) if (!e.dead && !e.isB && e.team === team && (e.kind === 'at' || (e.s && e.s.cls === 'tank'))) {
      e.stlT = G.t + 18;
    }
    FXE('txt', [tx | 0, ty | 0, 'KILLBOX CLOAK', team, -2]);
  } else if (f === 'SA') {
    if (typeof addUnit === 'function') {
      const p1 = _gsp(tx, ty), p2 = _gsp(tx + 28, ty), p3 = _gsp(tx - 28, ty);
      if (p1) addUnit(team, 'tank', p1[0], p1[1]);
      if (p2) addUnit(team, 'tank', p2[0], p2[1]);
      if (p3) addUnit(team, 'aa', p3[0], p3[1]);
    }
    FXE('txt', [tx | 0, ty | 0, 'CONTRACT CALL-IN', team, -2]);
  } else if (f === 'AE') {
    for (const b of G.ents) if (b.isB && !b.dead && b.team === team && b.q && b.q.length) {
      b.q[0].t += 12;
    }
    FXE('txt', [tx | 0, ty | 0, 'QUEUE RUSHED', team, -2]);
  } else if (f === 'TR') {
    const tk = G.ents.find(e => !e.dead && !e.isB && e.team === team && e.s && e.s.cls === 'tank');
    if (tk) {
      tk.trOverT = G.t + 25;
      if (typeof addUnit === 'function') addUnit(team, 'drone', tk.x, tk.y - 25);
      FXE('txt', [tk.x | 0, tk.y | 0, 'OVERWATCH TETHERED', team, -2]);
    }
  } else if (f === 'EG') {
    for (let i = -1; i <= 1; i++) {
      (G.smokes = G.smokes || []).push({ team, x: tx + i * 85, y: ty, r: 120, t: G.t + 20 });
      FXE('smoke', [(tx + i * 85) | 0, ty | 0, 120], team);
    }
    if (G.map && G.map.bridges && typeof lgBrApply === 'function') {
      for (let bi = 0; bi < G.map.bridges.length; bi++) lgBrApply(bi, false);
    }
    FXE('txt', [tx | 0, ty | 0, 'CROSSING SMOKE!', team, -2]);
  }
  asymBump();
  log(team, `${F.signature.name} activated!`, 'g', tx, ty);
  return true;
}

function _asSpawn(team, kind, px, py) {
  if (typeof addUnit !== 'function') return null;
  const T = G && G.teams && G.teams[team];
  if (!T || T.out) return null;
  const st = typeof stats === 'function' ? stats(T.fac, kind) : null;
  if (!st) return null;
  if (st.dom === 'ground' && typeof nearestPassXY === 'function') {
    const p = nearestPassXY('ground', px, py);
    if (!p) return null;
    return addUnit(team, kind, p[0], p[1]);
  }
  return addUnit(team, kind, px, py);
}

function asymOnLastStand(team, fac, u, x, y) {
  if (!G || !u) return;
  const T = G.teams[team];
  if (!T || T.out) return;
  const clamp = (v, lim) => Math.max(60, Math.min(lim - 60, v));
  const tx = clamp(x > 0 ? x : u.x + 120, MAPW), ty = clamp(y > 0 ? y : u.y, MAPH);
  const foeVeh = () => {
    let best = null, bd = 1e18;
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (e.dead || e.isB || ally(e.team, team) || !e.s || e.s.dom !== 'ground' || !isVeh(e.s)) continue;
      const d = (e.x - u.x) * (e.x - u.x) + (e.y - u.y) * (e.y - u.y);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  };
  if (fac === 'IR') {
    for (let i = 0; i < 4; i++) _asSpawn(team, 'inf', u.x + (i - 1.5) * 18, u.y + 22);
    for (let i = 0; i < 4; i++) _asSpawn(team, 'drone', u.x + _asRndRange(-30, 30), u.y + _asRndRange(-30, 30));
    _tmPush(1.8, () => { if (G && !G.over && typeof addStrike === 'function') { addStrike(tx, ty, 1.5, 80, 260, team, ''); addStrike(clamp(tx + 35, MAPW), clamp(ty - 25, MAPH), 1.7, 80, 260, team, ''); } });
  } else if (fac === 'RS') {
    for (let i = 0; i < 3; i++) _asSpawn(team, 'inf', u.x + (i - 1) * 18, u.y + 18);
    for (let i = 0; i < 2; i++) _asSpawn(team, 'at', u.x + (i ? 20 : -20), u.y - 18);
    (G.smokes = G.smokes || []).push({ team, x: u.x, y: u.y, r: 110, t: G.t + 14 });
    FXE('smoke', [u.x | 0, u.y | 0, 110], team);
    let tn = null;
    for (let i = 0; i < G.ents.length; i++) {
      const b = G.ents[i];
      if (b.isB && !b.dead && b.team === team && b.kind === 'tunnel') { tn = b; if (Math.hypot(b.x - u.x, b.y - u.y) > 90) break; }
    }
    if (tn) { u.x = clamp(tn.x, MAPW); u.y = clamp(tn.y + 30, MAPH); }
  } else if (fac === 'DW') {
    for (let i = 0; i < 2; i++) _asSpawn(team, 'tank', u.x + (i ? 26 : -26), u.y + 20);
    if (typeof addStrike === 'function') addStrike(tx, ty, 1.6, 85, 290, team, '');
  } else if (fac === 'RV') {
    if (typeof addBld === 'function') {
      const p = typeof nearestPassXY === 'function' ? nearestPassXY('ground', u.x, u.y) : [u.x, u.y];
      if (p) addBld(team, 'bunker', p[0], p[1], true);
    }
    for (let i = 0; i < 3; i++) _asSpawn(team, 'inf', u.x + (i - 1) * 18, u.y + 22);
    _asSpawn(team, 'at', u.x, u.y - 22);
    for (let i = 0; i < G.ents.length; i++) {
      const b = G.ents[i];
      if (b.isB && !b.dead && b.team === team && (b.x - u.x) * (b.x - u.x) + (b.y - u.y) * (b.y - u.y) <= 360 * 360) b.ldrRofT = G.t + 12;
    }
  } else if (fac === 'OB') {
    for (let i = -1; i <= 1; i++) {
      const sx = clamp(u.x + i * 70, MAPW);
      (G.smokes = G.smokes || []).push({ team, x: sx, y: u.y, r: 90, t: G.t + 14 });
      FXE('smoke', [sx | 0, u.y | 0, 90], team);
    }
    for (let i = 0; i < 4; i++) if (G.asymTrap.length < 24) G.asymTrap.push({ id: G.asymId++, team, x: Math.round(u.x + (i - 1.5) * 35), y: Math.round(u.y + 35), dmg: 160, r: 58, arm: G.t + 1 });
    const fv = foeVeh(), ax = fv ? clamp(fv.x - Math.cos(fv.ang || 0) * 44, MAPW) : u.x, ay = fv ? clamp(fv.y - Math.sin(fv.ang || 0) * 44, MAPH) : u.y;
    for (let i = 0; i < 4; i++) _asSpawn(team, 'inf', ax + (i - 1.5) * 14, ay + (i % 2 ? 12 : -12));
  } else if (fac === 'US') {
    for (let i = 0; i < 4; i++) _asSpawn(team, 'inf', tx + (i - 1.5) * 18, ty + (i % 2 ? 14 : -14));
    FXE('txt', [tx | 0, ty | 0, 'AC-130 OVERWATCH', team, -2]);
    for (let i = 0; i < 4; i++) {
      const ox = clamp(tx + _asRndRange(-48, 48), MAPW), oy = clamp(ty + _asRndRange(-48, 48), MAPH);
      _tmPush(2 + i * 3, () => { if (G && !G.over && typeof addStrike === 'function') addStrike(ox, oy, 1.1, 68, 220, team, ''); });
    }
  } else if (fac === 'GB') {
    for (let i = 0; i < 2; i++) _asSpawn(team, 'recon', u.x + (i ? 22 : -22), u.y - 16);
    for (let i = 0; i < 2; i++) _asSpawn(team, 'inf', u.x + (i ? 18 : -18), u.y + 18);
    (T.reveals = T.reveals || []).push({ x: tx, y: ty, r: 380, t: 15 });
    let struck = 0;
    for (let i = 0; i < G.ents.length && struck < 3; i++) {
      const e = G.ents[i];
      if (!e.dead && !ally(e.team, team) && e.s && (e.x - tx) * (e.x - tx) + (e.y - ty) * (e.y - ty) <= 420 * 420) {
        if (typeof addStrike === 'function') addStrike(e.x, e.y, 1.2 + struck * 0.25, 58, 190, team, '');
        struck++;
      }
    }
  } else if (fac === 'FR') {
    const tk = _asSpawn(team, 'tank', u.x + 25, u.y);
    if (tk) tk.ldrSpdT = G.t + 12;
    for (let i = 0; i < 3; i++) { const r = _asSpawn(team, 'inf', u.x + (i - 1) * 18, u.y + 20); if (r) r.ldrSpdT = G.t + 12; }
    (G.smokes = G.smokes || []).push({ team, x: u.x, y: u.y, r: 95, t: G.t + 10 });
    FXE('smoke', [u.x | 0, u.y | 0, 95], team);
  } else if (fac === 'DE') {
    _asSpawn(team, 'tank', u.x + 26, u.y);
    _asSpawn(team, 'dozer', u.x - 26, u.y);
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (!e.dead && !e.isB && e.team === team && e.s && isVeh(e.s)) { e.hp = Math.min(e.max, e.hp + e.max * 0.25); e.crit = 0; }
    }
  } else if (fac === 'IL') {
    (G.shields = G.shields || []).push({ team, x: u.x, y: u.y, r: 220, t: G.t + 12, k: 0.25 });
    for (let i = 0; i < 3; i++) _asSpawn(team, 'inf', u.x + (i - 1) * 18, u.y + 18);
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (!e.dead && !e.isB && e.team === team && e.kind === 'jet' && e.s) { e.ammo = e.s.ammo; e.rt = 0; }
    }
  } else if (fac === 'UA') {
    for (let i = 0; i < 4; i++) _asSpawn(team, 'drone', u.x + _asRndRange(-30, 30), u.y + _asRndRange(-30, 30));
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (!e.dead && !e.isB && !ally(e.team, team) && e.kind === 'drone' && (e.x - u.x) * (e.x - u.x) + (e.y - u.y) * (e.y - u.y) <= 360 * 360) {
        if (typeof applyDmg === 'function') applyDmg(e, 999, 'flak', team, u);
      }
    }
  } else if (fac === 'RU') {
    _asSpawn(team, 'tank', u.x + 28, u.y);
    for (let i = 0; i < 2; i++) _asSpawn(team, 'inf', u.x + (i ? 16 : -16), u.y + 20);
    for (let i = 0; i < 3; i++) if (G.asymDecoy.length < ASYM_DECOY_MAX) G.asymDecoy.push({ id: G.asymId++, team, k: 'tank', x: Math.round(u.x + (i - 1) * 30), y: Math.round(u.y + 20), hp: 1 });
    (G.smokes = G.smokes || []).push({ team, x: u.x, y: u.y, r: 120, t: G.t + 14 });
    FXE('smoke', [u.x | 0, u.y | 0, 120], team);
    if (typeof addStrike === 'function') { addStrike(tx, ty, 1.5, 72, 220, team, ''); addStrike(clamp(tx + 36, MAPW), clamp(ty - 24, MAPH), 1.8, 72, 220, team, ''); }
  } else if (fac === 'CN') {
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (!e.dead && !ally(e.team, team) && (e.x - u.x) * (e.x - u.x) + (e.y - u.y) * (e.y - u.y) < 320 * 320) e.stun = Math.max(e.stun || 0, G.t + 5);
    }
    for (let i = 0; i < 4; i++) _asSpawn(team, 'inf', u.x + (i - 1.5) * 16, u.y + 20);
    _asSpawn(team, 'apc', u.x + 28, u.y);
  } else if (fac === 'KP') {
    FXE('txt', [u.x | 0, u.y | 0, 'LAST STAND SIREN!', team, -2]);
    for (let i = 0; i < 6; i++) _asSpawn(team, 'inf', u.x + (i - 2.5) * 14, u.y + (i % 2 ? 16 : -16));
  } else if (fac === 'IN') {
    for (let i = 0; i < 4; i++) { const r = _asSpawn(team, 'inf', u.x + (i - 1.5) * 16, u.y + 18); if (r) { r.insT = G.t + 16; r.ldrSpdT = G.t + 16; } }
    const tk = _asSpawn(team, 'tank', u.x + 26, u.y);
    if (tk) { tk.insT = G.t + 16; tk.ldrSpdT = G.t + 16; }
  } else if (fac === 'JP') {
    if (G.asymToy.length < ASYM_TOY_MAX) G.asymToy.push({ id: G.asymId++, k: 'radar', x: Math.round(clamp(u.x + 30, MAPW)), y: Math.round(u.y), owner: team, hp: 420, max: 420, dead: 0, cap: 0, pingT: 0 });
    for (let i = 0; i < 2; i++) _asSpawn(team, 'at', u.x + (i ? 18 : -18), u.y + 20);
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (!e.dead && !e.isB && !ally(e.team, team) && (e.x - u.x) * (e.x - u.x) + (e.y - u.y) * (e.y - u.y) <= 460 * 460) e.mark = Math.max(e.mark || 0, G.t + 16);
    }
  } else if (fac === 'KR') {
    _asSpawn(team, 'arty', u.x + 28, u.y);
    for (let i = 0; i < 3; i++) _asSpawn(team, 'inf', u.x + (i - 1) * 16, u.y + 20);
  } else if (fac === 'PK') {
    G.mines = G.mines || [];
    for (let i = 0; i < 4; i++) G.mines.push({ x: Math.round(u.x + Math.cos(i * 1.57) * 44), y: Math.round(u.y + Math.sin(i * 1.57) * 44), team, arm: G.t + 1, dt: {} });
    G.mineV = (G.mineV | 0) + 1;
    for (let i = 0; i < 3; i++) { const a = _asSpawn(team, 'at', u.x + (i - 1) * 18, u.y + 22); if (a) a.stlT = G.t + 14; }
  } else if (fac === 'SA') {
    T.credits += 800;
    _asSpawn(team, 'aa', u.x + 28, u.y);
    for (let i = 0; i < 3; i++) _asSpawn(team, 'inf', u.x + (i - 1) * 16, u.y + 20);
  } else if (fac === 'AE') {
    for (let i = 0; i < 2; i++) _asSpawn(team, 'tank', u.x + (i ? 26 : -26), u.y + 18);
    for (let i = 0; i < G.ents.length; i++) {
      const b = G.ents[i];
      if (b.isB && !b.dead && b.team === team && b.q && b.q.length) {
        const bf = (b.ofac && FACTIONS[b.ofac]) ? b.ofac : T.fac, st = stats(bf, b.q[0].kind);
        if (st && typeof prodTime === 'function') b.q[0].t += prodTime(T, st) * 0.35;
      }
    }
  } else if (fac === 'TR') {
    for (let i = 0; i < 2; i++) _asSpawn(team, 'drone', u.x + _asRndRange(-20, 20), u.y - 20);
    for (let i = 0; i < 3; i++) _asSpawn(team, 'inf', u.x + (i - 1) * 16, u.y + 20);
    for (let i = 0; i < G.ents.length; i++) {
      const e = G.ents[i];
      if (!e.dead && !e.isB && !ally(e.team, team) && (e.x - tx) * (e.x - tx) + (e.y - ty) * (e.y - ty) <= 320 * 320) e.mark = Math.max(e.mark || 0, G.t + 20);
    }
  } else if (fac === 'EG') {
    for (let i = -1; i <= 1; i++) {
      const sx = clamp(u.x + i * 75, MAPW);
      (G.smokes = G.smokes || []).push({ team, x: sx, y: u.y, r: 95, t: G.t + 16 });
      FXE('smoke', [sx | 0, u.y | 0, 95], team);
    }
    const tk = _asSpawn(team, 'tank', u.x + 26, u.y);
    if (tk) { tk.insT = G.t + 20; tk.ldrDmgT = G.t + 20; tk.ldrDmgK = 1.2; }
    for (let i = 0; i < 4; i++) { const r = _asSpawn(team, 'inf', u.x + (i - 1.5) * 16, u.y + 20); if (r) { r.insT = G.t + 20; r.ldrDmgT = G.t + 20; r.ldrDmgK = 1.2; } }
  }
  asymBump();
}

// ---------- Network Command Dispatcher (case 'asym') ----------
function asymAct(team, a) {
  if (!G || !a || G.over) return false;
  const T = G.teams[team];
  if (!T || T.out) return false;
  const A = asymMkTeam(T);
  asymEnsureG();
  const op = a.op;

  if (op === 'fork') {
    const f = a.k === 'airfire' ? 'airfire' : 'heavy';
    const has = f === 'heavy' ? A.fHeavy : A.fAir;
    if (has) return false;
    const other = f === 'heavy' ? A.fAir : A.fHeavy;
    const cost = other ? ASYM_TECH.forks[f].secondCost : ASYM_TECH.forks[f].cost;
    if (!G.sandbox && T.credits < cost) { if (!T.ai) log(team, '', 'ann:funds'); return false; }
    if (!G.sandbox) T.credits -= cost;
    if (f === 'heavy') A.fHeavy = 1; else A.fAir = 1;
    if (A.tier < 2) A.tier = 2;
    log(team, `Tech Fork unlocked: ${ASYM_TECH.forks[f].name}!`, 'g');
    return true;
  }
  if (op === 'tier3') {
    if (A.tier >= 3 || (!A.fHeavy && !A.fAir)) return false;
    const cost = ASYM_TECH.tiers[3].cost;
    if (!G.sandbox && T.credits < cost) { if (!T.ai) log(team, '', 'ann:funds'); return false; }
    if (!G.sandbox) T.credits -= cost;
    A.tier = 3;
    for (let i = 0; i < G.teams.length; i++) log(i, `${T.F.name} reached Tier 3: TOTAL WAR! Infantry auto-equipped.`, i === team ? 'g' : 'w');
    return true;
  }
  if (op === 'plan') {
    if (A.tier < 3 || !ASYM_TECH.plans[a.k] || A.planCd > G.t) return false;
    A.plan = a.k;
    A.planCd = G.t + ASYM_TECH.planCd;
    log(team, `Battle Plan active: ${ASYM_TECH.plans[a.k].name}!`, 'g');
    return true;
  }
  if (op === 'posture') {
    if (A.tier < 3 || A.posture || !ASYM_TECH.postures[a.k]) return false;
    A.posture = a.k;
    log(team, `Strategic Posture locked: ${ASYM_TECH.postures[a.k].name}!`, 'g');
    return true;
  }
  if (op === 'upg') {
    const list = ASYM_BLOC_UPG[A.bloc] || [];
    const u = list.find(x => x.id === a.k);
    if (!u || A.upg[u.id] || A.tier < u.tier) return false;
    if (!G.sandbox && T.credits < u.cost) { if (!T.ai) log(team, '', 'ann:funds'); return false; }
    if (!G.sandbox) T.credits -= u.cost;
    A.upg[u.id] = 1;
    log(team, `Bloc Upgrade complete: ${u.name}!`, 'g');
    return true;
  }
  if (op === 'doc') {
    const r = (a.r | 0) - 1;
    if (r < 0 || r > 2 || A.docR < r + 1 || (A.docCd[r] || 0) > G.t) return false;
    const d = ASYM_DOCTRINES.tracks[A.bloc][r];
    if (!d) return false;
    A.docCd[r] = G.t + d.cd;
    const tx = a.x > 0 ? a.x : MAPW * 0.5, ty = a.y > 0 ? a.y : MAPH * 0.5;
    if (d.id === 'res_r1') { for (const e of G.ents) if (!e.dead && !e.isB && e.team === team && isInf(e.s)) e.stlT = G.t + 22; }
    else if (d.id === 'res_r2') { for (let i = 0; i < 4; i++) if (typeof addStrike === 'function') addStrike(tx + _asRndRange(-65, 65), ty + _asRndRange(-65, 65), 1.4 + i * 0.35, 68, 210, team, ''); }
    else if (d.id === 'res_r3') { const hq = typeof hqCached === 'function' ? hqCached(team) : null; if (hq) for (let i = 0; i < 6; i++) { const p = typeof nearestPassXY === 'function' ? nearestPassXY('ground', hq.x + _asRndRange(-50, 50), hq.y + 50) : [hq.x + _asRndRange(-50, 50), hq.y + 50]; if (p) addUnit(team, 'inf', p[0], p[1]); } }
    else if (d.id === 'wst_r1') { (T.reveals = T.reveals || []).push({ x: tx, y: ty, r: 420, t: 20 }); }
    else if (d.id === 'wst_r2') { for (let i = 0; i < 2; i++) if (typeof addStrike === 'function') addStrike(tx + (i ? 25 : -25), ty, 1.5 + i * 0.3, 75, 320, team, ''); }
    else if (d.id === 'wst_r3') { if (typeof addUnit === 'function') addUnit(team, 'ac130', tx, ty); }
    else if (d.id === 'eur_r1') { (G.smokes = G.smokes || []).push({ team, x: tx, y: ty, r: 150, t: G.t + 18 }); FXE('smoke', [tx | 0, ty | 0, 150], team); }
    else if (d.id === 'eur_r2') { for (let i = 0; i < 4; i++) if (typeof addStrike === 'function') addStrike(tx + _asRndRange(-60, 60), ty + _asRndRange(-60, 60), 1.4 + i * 0.3, 75, 220, team, ''); }
    else if (d.id === 'eur_r3') { A.brThroughT = G.t + 20; for (let i = 0; i < 4; i++) if (typeof addStrike === 'function') addStrike(tx + _asRndRange(-70, 70), ty + _asRndRange(-70, 70), 1.5 + i * 0.3, 80, 260, team, ''); }
    else if (d.id === 'ind_r1') { for (const e of G.ents) if (!e.dead && !ally(e.team, team)) e.detT = Math.max(e.detT || 0, G.t + 15); }
    else if (d.id === 'ind_r2') { for (let i = 0; i < 3; i++) if (typeof addStrike === 'function') addStrike(tx + _asRndRange(-45, 45), ty + _asRndRange(-45, 45), 1.2 + i * 0.25, 70, 240, team, ''); }
    else if (d.id === 'ind_r3') { for (let i = 0; i < 4; i++) if (typeof addStrike === 'function') addStrike(tx + _asRndRange(-65, 65), ty + _asRndRange(-65, 65), 1.8 + i * 0.35, 90, 300, team, ''); }
    else if (d.id === 'mec_r1') { T.credits += 750; for (const e of G.ents) if (!e.dead && !e.isB && e.team === team && e.amx) e.am = e.amx; }
    else if (d.id === 'mec_r2') { for (const e of G.ents) if (!e.dead && !ally(e.team, team) && (e.x - tx) * (e.x - tx) + (e.y - ty) * (e.y - ty) < 220 * 220) e.mark = Math.max(e.mark || 0, G.t + 14); for (let i = 0; i < 2; i++) if (typeof addStrike === 'function') addStrike(tx, ty, 1.5 + i * 0.4, 80, 280, team, ''); }
    else if (d.id === 'mec_r3') { for (const e of G.ents) if (!e.dead && !e.isB && e.team === team && (e.kind === 'jet' || e.s.cls === 'aa')) { e.ldrRngT = G.t + 25; e.ldrRofT = G.t + 25; if (e.kind === 'jet' && e.s.ammo) e.ammo = e.s.ammo; } }
    log(team, `Doctrine cast: ${d.name}!`, 'g', tx, ty);
    return true;
  }
  if (op === 'cashBld') {
    const cb = (ASYM_ECON[A.bloc] || ASYM_ECON.WST).cashBld;
    if (!cb || A.cashBlds >= cb.max) { if (!T.ai) log(team, `Max ${cb.max} ${cb.name}s built.`, 'w'); return false; }
    if (!G.sandbox && T.credits < cb.cost) { if (!T.ai) log(team, '', 'ann:funds'); return false; }
    if (!G.sandbox) T.credits -= cb.cost;
    A.cashBlds++;
    log(team, `${cb.name} online (${A.cashBlds}/${cb.max})!`, 'g');
    return true;
  }
  if (op === 'refit') {
    const ids = a.ids || [];
    const rf = a.k;
    const isMbt = ASYM_REFITS.mbt.options.some(o => o.id === rf);
    const isInfR = ASYM_REFITS.inf.options.some(o => o.id === rf);
    if (!isMbt && !isInfR) return false;
    const cost = isMbt ? ASYM_REFITS.mbt.cost : ASYM_REFITS.inf.cost;
    let applied = 0;
    for (let i = 0; i < ids.length; i++) {
      const u = G.byId && G.byId.get(ids[i]);
      if (!u || u.dead || u.isB || u.team !== team || u.refit === rf) continue;
      if (isMbt && u.s.cls !== 'tank') continue;
      if (isInfR && !isInf(u.s)) continue;
      if (!G.sandbox && T.credits < cost) break;
      if (!G.sandbox) T.credits -= cost;
      u.refit = rf;
      applied++;
      FXE('txt', [u.x | 0, u.y | 0, rf.toUpperCase(), team, -2]);
    }
    return applied > 0;
  }
  if (op === 'revet') {
    const rv = ASYM_REVETMENTS[a.k];
    if (!rv || G.asymRev.length >= ASYM_REV_MAX) return false;
    if (!G.sandbox && T.credits < rv.cost) { if (!T.ai) log(team, '', 'ann:funds'); return false; }
    const tx = a.x > 0 ? a.x : MAPW * 0.5, ty = a.y > 0 ? a.y : MAPH * 0.5;
    if (!G.sandbox) T.credits -= rv.cost;
    G.asymRev.push({ id: G.asymId++, team, k: rv.id, x: Math.round(tx), y: Math.round(ty), hp: rv.hp, max: rv.hp, cd: 0 });
    FXE('txt', [tx | 0, ty | 0, rv.name.toUpperCase(), team, -2]);
    asymBump();
    return true;
  }
  if (op === 'order') {
    if (a.k === 'surge') {
      if (A.surgeCd > G.t) return false;
      A.surgeCd = G.t + ASYM_ORDERS.surge.cd;
      A.surgeT = G.t + ASYM_ORDERS.surge.dur;
      log(team, 'SURGE PRODUCTION! -50% build time for 30 s.', 'g');
      return true;
    }
    if (a.k === 'reserve') {
      if (A.resCd > G.t) return false;
      A.resCd = G.t + ASYM_ORDERS.reserve.cd;
      T.credits += ASYM_ORDERS.reserve.cash;
      A.resPenT = G.t + ASYM_ORDERS.reserve.pen;
      log(team, 'Emergency Reserve Fund: +$2,000 (-50% passive for 60 s).', 'w');
      return true;
    }
    if (a.k === 'deny') {
      if (A.denyCd > G.t) return false;
      A.denyCd = G.t + ASYM_ORDERS.deny.cd;
      const tx = a.x > 0 ? a.x : 0, ty = a.y > 0 ? a.y : 0;
      if (G.map && G.map.bridges) {
        for (let bi = 0; bi < G.map.bridges.length; bi++) {
          const br = G.map.bridges[bi];
          if ((br.x - tx) * (br.x - tx) + (br.y - ty) * (br.y - ty) < 120 * 120 && typeof lgBridgeDown === 'function') {
            lgBridgeDown(bi, 1);
            if (typeof explode === 'function') explode(br.x, br.y, 120, 280, team, 'bomb', 'deny', null);
            return true;
          }
        }
      }
      const bld = G.ents.find(b => b.isB && !b.dead && b.team === team && (b.x - tx) * (b.x - tx) + (b.y - ty) * (b.y - ty) < 90 * 90);
      if (bld) {
        if (typeof explode === 'function') explode(bld.x, bld.y, 130, 320, team, 'bomb', 'deny', null);
        kill(bld, team, null);
        return true;
      }
      return false;
    }
  }
  if (op === 'stance') {
    if (!ASYM_STANCES[a.k]) return false;
    for (const id of a.ids || []) {
      const u = G.byId && G.byId.get(id);
      if (!u || u.dead || u.isB || u.team !== team) continue;
      u.stance = a.k;
      if (a.k === 'ambush') u.stlT = Math.max(u.stlT || 0, G.t + 1);
      FXE('txt', [u.x | 0, u.y | 0, ASYM_STANCES[a.k].name.toUpperCase(), team, -2]);
    }
    return true;
  }
  if (op === 'autoRep') {
    const b = G.byId && G.byId.get(a.bid);
    if (!b || !b.isB || b.team !== team) return false;
    b.autoRep = b.autoRep ? 0 : 1;
    FXE('txt', [b.x | 0, b.y | 0, b.autoRep ? 'AUTO-REPLACE ON' : 'AUTO-REPLACE OFF', team, -2]);
    return true;
  }
  if (op === 'pontoon') {
    if (!G.map || !G.map.bridges || typeof lgBrApply !== 'function') return false;
    for (let bi = 0; bi < G.map.bridges.length; bi++) lgBrApply(bi, false);
    log(team, 'Engineers deployed pontoon bridges!', 'g');
    return true;
  }
  if (op === 'sig') {
    return asymSig(team, +a.x || 0, +a.y || 0, a.tid | 0);
  }
  return false;
}

// ---------- Multiplayer Client Sync ----------
function asymPack(team) {
  if (!G || !G.teams || !G.teams[team]) return null;
  const A = G.teams[team].asym;
  if (!A) return null;
  return {
    v: G.asymV | 0,
    cr: (G.asymCrater || []).slice(-32).map(c => [c.x | 0, c.y | 0, c.r | 0, c.burn > G.t ? 1 : 0]),
    ty: (G.asymToy || []).map(t => [t.id, t.k === 'fuel' ? 0 : 1, t.x | 0, t.y | 0, t.owner, t.dead | 0, Math.round(t.hp)]),
    rv: (G.asymRev || []).map(r => [r.id, r.team, r.k, r.x | 0, r.y | 0, Math.round(r.hp)]),
    dc: (G.asymDecoy || []).map(d => [d.id, d.team, d.k === 'beacon' ? 1 : 0, d.x | 0, d.y | 0]),
    sl: (G.asymSilo || []).map(s => [s.id, s.team, s.x | 0, s.y | 0, s.openT > G.t ? 1 : 0])
  };
}

function asymApply(d) {
  if (!G || !d) return;
  asymEnsureG();
  if (Array.isArray(d.cr)) G.asymCrater = d.cr.map((c, i) => ({ id: i, x: c[0], y: c[1], r: c[2], burn: c[3] ? G.t + 5 : 0 }));
  if (Array.isArray(d.ty)) G.asymToy = d.ty.map(t => ({ id: t[0], k: t[1] ? 'radar' : 'fuel', x: t[2], y: t[3], owner: t[4], dead: t[5], hp: t[6], max: t[1] ? 420 : 180 }));
  if (Array.isArray(d.rv)) G.asymRev = d.rv.map(r => ({ id: r[0], team: r[1], k: r[2], x: r[3], y: r[4], hp: r[5], max: 560 }));
  if (Array.isArray(d.dc)) G.asymDecoy = d.dc.map(x => ({ id: x[0], team: x[1], k: x[2] ? 'beacon' : 'tank', x: x[3], y: x[4], hp: 1 }));
  if (Array.isArray(d.sl)) G.asymSilo = d.sl.map(s => ({ id: s[0], team: s[1], x: s[2], y: s[3], openT: s[4] ? G.t + 5 : 0 }));
}

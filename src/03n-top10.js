/* ===== Top 10 Fun Overhaul — Authoritative Simulation (03n-top10.js) =====
   1) Steal Enemy Tanks & Capture Enemy Factories (snipeDrv, hijack, capBld, preserved ofac)
   2) Live Sky Missile Wars (real interceptor magazines, decoy salvo saturation, blast doors)
   3) Giant Boss Super-Units (Overlord roof add-ons, AC-130 orbit gunship, Drone Carrier 8x swarm, Battle Train)
   4) Direct Control steering & firing ("Take Control")
   5) Strategic Cargo Planes & Parachute Tank Airdrops (G.pdrops)
   6) Pop-Up Ambush Traps (G.atraps) & Moveable Fake Decoy Platoons
   7) Chain-Reaction Secondary Detonations, Flying Tank Turrets & Pipeline Domino Lines (G.pipes)
   8) Urban Destruction: Rooftop Squads, Wall-Smashing Heavy Armor, Falling Skyscrapers
   9) Capturable Map Landmarks That Actually Fight (G.lmarks: Rail Station -> Battle Train, Coastal Radar / Mountain Silo)
   10) Test Range Battle Simulator (sbPaint, sbSave, sbReset)
   Deterministic (uses simRand/simRnd only, zero Math.random). Pure sim (runs in Node headless + servers). */

const T10_CONST = {
  DECOY_COST: 350, DECOY_CD: 35,
  BLAST_COST: 250, BLAST_CD: 60, BLAST_DUR: 8,
  ADDON_COST: 650,
  DW_CD: 36, DW_N: 5,
  TRAP_COST: 450, TRAP_MAX: 4, TRAP_R: 115,
  DP_COST: 300, DP_CD: 30,
  SNIPE_CD: 25,
  HIJACK_T: 1.5,
  CAP_T: 5.0,
  TRAIN_CD: 95,
  LM_STRIKE_CD: 115
};

const T10_CHAIN_K = { arty: 1, bmt: 1, dcarrier: 1, harv: 1, overlord: 1, btrain: 1 };
const T10_CAP_BLDS = { barracks: 1, factory: 1, airfield: 1, shipyard: 1 };
const T10_IC_MAG = { idome: 6, sam: 4, dsam: 4, ship: 3 };
let _T10_SB_CK = null; // Test Range snapshot for instant rematch (local solo only, never networked)
const _T10_NB = [];

function t10CountCarrierDrones(uid) {
  let n = 0;
  const E = G && G.ents;
  if (!E) return 0;
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (!e.dead && !e.isB && e.dcSrc === uid) n++;
  }
  return n;
}

function t10LaunchDrone(u, tx, ty, tgt, railIdx) {
  if (!u || u.dead || !G) return null;
  const ang = u.ang || 0;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const side = ((railIdx | 0) % 5 - 2) * 3.6;
  const rx = Math.max(24, Math.min(MAPW - 24, u.x - ca * 6 - sa * side));
  const ry = Math.max(24, Math.min(MAPH - 24, u.y - sa * 6 + ca * side));
  const d = addUnit(u.team, 'drone', rx, ry);
  if (!d) return null;
  const lAng = Math.atan2(ty - ry, tx - rx);
  d.ang = d.va = lAng;
  d.dcSrc = u.id;
  if (tgt && !tgt.dead) {
    d.target = tgt;
    d.order = { type: 'attack', target: tgt };
  } else {
    setMove(d, Math.max(30, Math.min(MAPW - 30, tx + simRnd(-36, 36))), Math.max(30, Math.min(MAPH - 30, ty + simRnd(-36, 36))), 'amove');
  }
  FXE('muz', [rx | 0, ry | 0, 18, +lAng.toFixed(2), 14]);
  FXE('tr', [rx | 0, ry | 0, 18, (rx + Math.cos(lAng) * 44) | 0, (ry + Math.sin(lAng) * 44) | 0, 42, 1]);
  return d;
}

function t10Init() {
  if (!G) return;
  G.atraps = [];
  G.pipes = [];
  G.pdrops = [];
  G.lmarks = [];
  G.t10T = 0;
  G.t10Id = 1;
  if (MODE === 'client') return;
  // Build pipeline / fuel tank domino lines near map oil derricks (never modifies G.oil)
  const OL = G.oil || [];
  let pId = 1;
  for (let i = 0; i < OL.length && G.pipes.length < 48; i++) {
    const o = OL[i];
    if (!o || o.sea || o.tb || o.pw) continue;
    const dx0 = MAPW / 2 - o.x, dy0 = MAPH / 2 - o.y;
    const len = Math.hypot(dx0, dy0) || 1;
    const ux = dx0 / len, uy = dy0 / len;
    let prev = 0;
    for (let s = 1; s <= 4; s++) {
      const px = Math.max(80, Math.min(MAPW - 80, o.x + ux * (48 + s * 46)));
      const py = Math.max(80, Math.min(MAPH - 80, o.y + uy * (48 + s * 46)));
      if (!passXY('ground', px, py)) break;
      const id = pId++;
      G.pipes.push({ id, x: Math.round(px), y: Math.round(py), dead: 0, link: prev, i: G.pipes.length });
      if (prev) {
        const pr = G.pipes.find(q => q.id === prev);
        if (pr) pr.link2 = id;
      }
      prev = id;
    }
  }
  // Place symmetric neutral capturable landmarks on Battle maps (never touches G.oil / TB)
  if (G.battle && !G.camp && G.map) {
    const N = G.teams.filter(T => !T.reb && !T.neutral).length;
    const mx = MAPW / 2, my = MAPH / 2;
    const pickLand = (tx, ty) => {
      for (const r of [0, 60, 120, 190, 270, 360]) {
        for (let k = 0; k < 12; k++) {
          const a = k * 0.5236;
          const x = Math.max(160, Math.min(MAPW - 160, tx + Math.cos(a) * r));
          const y = Math.max(160, Math.min(MAPH - 160, ty + Math.sin(a) * r));
          if (!passXY('ground', x, y)) continue;
          if (BASES.some(([bx, by]) => Math.hypot(x - bx, y - by) < 420)) continue;
          if (G.oil.some(o => Math.hypot(x - o.x, y - o.y) < 110)) continue;
          return [Math.round(x), Math.round(y)];
        }
      }
      return null;
    };
    let px = 0, py = -1;
    if (typeof BASES !== 'undefined' && BASES.length >= 2) {
      const dx = BASES[1][0] - BASES[0][0], dy = BASES[1][1] - BASES[0][1];
      const L = Math.hypot(dx, dy) || 1;
      px = -dy / L; py = dx / L;
    }
    const tx1 = Math.max(220, Math.min(MAPW - 220, mx + px * 260));
    const ty1 = Math.max(220, Math.min(MAPH - 220, my + py * 260));
    const rPos = pickLand(tx1, ty1);
    if (rPos) {
      G.lmarks.push({
        id: 1, type: 'rail', name: 'Armored Rail Station', x: rPos[0], y: rPos[1],
        owner: -1, cp: new Array(G.teams.length).fill(0), cd: 0, trainCd: 0
      });
    }
    const hasWater = !!(G.map.rivers && G.map.rivers.length);
    const tx2 = Math.max(220, Math.min(MAPW - 220, mx - px * 260));
    const ty2 = Math.max(220, Math.min(MAPH - 220, my - py * 260));
    const sPos = pickLand(tx2, ty2);
    if (sPos && Math.hypot(sPos[0] - (rPos ? rPos[0] : -999), sPos[1] - (rPos ? rPos[1] : -999)) > 160) {
      G.lmarks.push({
        id: 2, type: hasWater ? 'navy_radar' : 'mtn_silo',
        name: hasWater ? 'Battleship Radar Dish' : 'Mountain Missile Silo',
        x: sPos[0], y: sPos[1],
        owner: -1, cp: new Array(G.teams.length).fill(0), cd: 0, trainCd: 0
      });
    }
  }
}

function t10OnSpawnBoss(u) {
  if (!u || u.isB || !u.s || !u.s.boss) return;
  if (u.kind === 'btrain') return;
  if (u.kind === 'overlord') u.bossAdd = u.bossAdd || 0;
  FXE('boss', [u.id, u.x | 0, u.y | 0, u.team, u.kind]);
  for (const O of G.teams) {
    if (O.reb || O.neutral) continue;
    if (O.id === u.team || ally(O.id, u.team)) {
      log(O.id, `${u.s.name} deployed!`, 'g', u.x, u.y);
    } else {
      log(O.id, `WARNING: Enemy ${u.s.name} deployed!`, 'r:msl', u.x, u.y);
    }
  }
}

function t10IcMax(e) {
  return T10_IC_MAG[e.kind] || 0;
}

// Intercept check for incoming strikes (replaces simple roll with real magazines + decoy saturation)
function t10StrikeIntercept(s, i, w, L, add) {
  if (!(G.battle && (s.kind === 'sup' || s.kind === 'bm' || s.decoy) && !s.beam && s.t > 0 && !s.icRolled && s.t <= (s.icAt || 0.7))) {
    return false;
  }
  s.icRolled = 1;
  let md = 0, nb = null, nd = 1e9, samMask = 0;
  const interceptors = [];
  const list = G.hash ? nearby(s.x, s.y, MD_R * 1.35 + 60, _ST_N) : G.ents;
  for (let j = 0; j < list.length; j++) {
    const e = list[j];
    if (e.dead || ally(e.team, s.team) || e.dis > G.t || e.icCd > G.t) continue;
    const magMax = t10IcMax(e);
    if (magMax > 0 && e.icMag === undefined) e.icMag = magMax;
    const hasMag = !magMax || e.icMag > 0;
    if (!hasMag) continue;
    if (e.isB && e.kind === 'sam' && e.built >= 1) {
      const d = Math.hypot(e.x - s.x, e.y - s.y);
      if (d < MD_R * (e.nwT > G.t ? 1.35 : e.cbrLink > G.t ? 1.2 : 1)) {
        md += (e.cbrLink > G.t ? 2 : 1); samMask |= 1 << e.team; interceptors.push(e);
        if (d < nd) { nd = d; nb = e; }
      }
    } else if (!e.isB && e.team >= 0 && e.s) {
      if (e.kind === 'idome') {
        const d = Math.hypot(e.x - s.x, e.y - s.y);
        if (d < MD_R * (e.nwT > G.t ? 1.35 : e.cbrLink > G.t ? 1.2 : 1)) {
          md += (e.cbrLink > G.t ? 3 : 2); samMask |= 1 << e.team; interceptors.push(e);
          if (d < nd) { nd = d; nb = e; }
        }
      } else if ((s.kind === 'bm' || s.sub || s.decoy) && e.s.cls === 'aa' && e.s.wpn === 'flak' && e.s.aa >= 2) {
        const d = Math.hypot(e.x - s.x, e.y - s.y);
        if (d < MD_R * 0.6 * (e.nwT > G.t ? 1.35 : 1)) {
          md++; samMask |= 1 << e.team; interceptors.push(e);
          if (d < nd) { nd = d; nb = e; }
        }
      }
    }
  }
  if (!md) return false;
  // Decoy rockets strongly draw interceptor shots and drain magazines!
  if (nb) {
    if (nb.icMag > 0) nb.icMag--;
    nb.icCd = G.t + (s.decoy ? 0.25 : nb.kind === 'idome' ? 0.5 : nb.isB ? 0.85 : 1.1);
  }
  const [ix, iy, ih] = strikeAirPos(s);
  const gh0 = typeof groundH === 'function' ? groundH : () => 0;
  const alt = Math.max(90, Math.min(220, ih - gh0(ix, iy))) | 0;
  let p = s.decoy ? 0.9 : s.hvy ? MD_P * 0.45 : s.sub ? MD_P * 0.72 : MD_P;
  let cap = s.decoy ? 0.95 : s.hvy ? 0.50 : 0.80;
  if (s.hyp) { p *= 0.45; cap = Math.min(cap, 0.40); }
  if (s.cm) { p *= 0.65; cap = Math.min(cap, 0.60); }
  const hit = simRand() < Math.min(cap, 1 - Math.pow(1 - p, md));
  // Always emit visible streaking interceptor trail for live sky missile wars
  FXE('icpt2', [(nb ? nb.x : s.x) | 0, (nb ? nb.y : s.y) | 0, ix | 0, iy | 0, alt, s.mid | 0, s.decoy ? 1 : 0, hit ? 1 : 0]);
  if (hit) {
    s.done = true;
    FXE('icpt', [(nb ? nb.x : s.x) | 0, (nb ? nb.y : s.y) | 0, ix | 0, iy | 0, alt, s.mid | 0, s.x | 0, s.y | 0]);
    for (const T of G.teams) {
      if (!T.reb && !ally(T.id, s.team) && (samMask & (1 << T.id))) {
        if (G.t - (T._icLog ?? -9) > 2) {
          T._icLog = G.t;
          log(T.id, s.decoy ? 'Air defense engaged a decoy rocket (magazine spent)!' : 'Missile defense intercepted an incoming missile!', 'g');
        }
      }
    }
    bdaCheck(s, i, w, L, add);
    return true;
  }
  if (s.cm) FXE('chf', [ix | 0, iy | 0, ih | 0, 1]);
  return false;
}

function t10DmgMod(e, wpn) {
  let m = 1;
  if (e.isB && e.team >= 0 && G.teams[e.team] && (G.teams[e.team].blastT || 0) > G.t) {
    if (wpn === 'super' || wpn === 'bb' || wpn === 'missile' || wpn === 'bomb') m *= 0.55;
  }
  if (e.isB && e.kind === 'garrison' && e.civ && e.civ.roof) {
    if (wpn === 'bomb' || wpn === 'shell' || wpn === 'super') m *= 1.2;
  }
  if (e.fakePlt && !e.isB) m = 1;
  return m;
}

function t10OnExplode(x, y, r, d, team, wpn) {
  if (!G || MODE === 'client') return;
  const P = G.pipes;
  if (!P || !P.length) return;
  const rr = r + 26, rr2 = rr * rr;
  for (let i = 0; i < P.length; i++) {
    const p = P[i];
    if (p.dead) continue;
    const dx = p.x - x, dy = p.y - y;
    if (dx * dx + dy * dy <= rr2) t10PipeIgnite(p, team);
  }
}

function t10PipeIgnite(p, team) {
  if (!p || p.dead) return;
  p.dead = 1;
  FXE('chain', [p.x | 0, p.y | 0, 74]);
  try {
    if (typeof fireHit === 'function') fireHit(p.x, p.y, 70, 'thermo');
    if (typeof bfSmkAdd === 'function') bfSmkAdd(p.x, p.y, 1.4);
  } catch (_) {}
  const prevD = G._chD || 0;
  if (prevD < 5) {
    G._chD = prevD + 1;
    try { explode(p.x, p.y, 68, 220, team != null ? team : -1, 'boom', 'pipe'); } finally { G._chD = prevD; }
  }
  const nxt = [];
  if (p.link) nxt.push(p.link);
  if (p.link2) nxt.push(p.link2);
  for (const nid of nxt) {
    const q = G.pipes.find(k => k.id === nid && !k.dead);
    if (q) {
      const qRef = q;
      _tmPush(0.26, () => t10PipeIgnite(qRef, team));
    }
  }
}

function t10OnKill(e, team, src) {
  if (!G || e.sold || MODE === 'client') return;
  // Flying tank turret cook-off!
  if (!e.isB && e.s && (e.s.cls === 'tank' || e.kind === 'overlord') && e.kind !== 'btrain') {
    if (simRand() < 0.58) {
      FXE('turret', [e.x | 0, e.y | 0, Math.round((e.ang || 0) * 100), e.team, e.kind === 'overlord' ? 2 : 1]);
    }
  }
  // Secondary chain-reaction explosions for ammo/fuel/missile carriers & parked jets
  const isChain = !e.isB && (T10_CHAIN_K[e.kind] || (e.kind === 'jet' && e.landed));
  if (isChain && (G._chD || 0) < 4) {
    const ex = e.x, ey = e.y, boss = !!e.s.boss;
    const rad = boss ? 130 : 88, dmg = boss ? 420 : 250;
    const tm = team != null ? team : -1;
    _tmPush(0.35, () => {
      if (!G) return;
      G._chD = (G._chD || 0) + 1;
      try {
        FXE('chain', [ex | 0, ey | 0, rad]);
        FXE('txt', [ex | 0, ey | 0, 'COOK-OFF!', tm, -2]);
        explode(ex, ey, rad, dmg, tm, 'boom', 'chain');
      } finally {
        G._chD = Math.max(0, (G._chD || 0) - 1);
      }
    });
  }
}

function t10OnCollapseCiv(c, team) {
  if (!G || !c || (c.h || 0) < 15 || c.dug || MODE === 'client') return;
  // Deterministic fall angle (away from center or seeded)
  const ang = (((c.i || 1) * 2.39996 + (G.seed || 7) * 0.37) % 6.2832);
  const w = Math.round(c.w || 28), d = Math.round(c.d || 28), h = Math.round(c.h || 24);
  FXE('fallb', [c.x | 0, c.y | 0, w, d, h, Math.round(ang * 100)]);
  const cx = c.x, cy = c.y, ux = Math.cos(ang), uy = Math.sin(ang), fallLen = h * 1.45;
  _tmPush(1.05, () => {
    if (!G) return;
    const mx = Math.max(30, Math.min(MAPW - 30, cx + ux * fallLen * 0.55));
    const my = Math.max(30, Math.min(MAPH - 30, cy + uy * fallLen * 0.55));
    explode(mx, my, Math.max(36, w * 0.9), 480, team != null ? team : -1, 'demo', 'fallb');
    FXE('txt', [mx | 0, my | 0, 'BUILDING TOPPLED!', team != null ? team : -1, -2]);
  });
}

// Per-unit orders for Top 10 (called early inside updUnit)
function t10UnitTick(u, dt) {
  if (!u || u.dead || u.isB) return false;
  // Direct Control active steering (bypass stall/auto)
  if ((u.dcT || 0) > G.t) {
    u.order = null;
    u.target = null;
    if (u.dcMx != null && u.dcMy != null) {
      const dx = u.dcMx - u.x, dy = u.dcMy - u.y;
      if (dx * dx + dy * dy > 16) {
        const ang = Math.atan2(dy, dx);
        u.ang = ang;
        u.va = ang;
        if (u.kind !== 'jet') u.tang = ang;
        const spd = u.s.spd * 1.12;
        const nx = u.x + Math.cos(ang) * spd * dt, ny = u.y + Math.sin(ang) * spd * dt;
        if (u.s.dom === 'air' || passXY(u.s.dom, nx, ny)) {
          u.x = Math.max(24, Math.min(MAPW - 24, nx));
          u.y = Math.max(24, Math.min(MAPH - 24, ny));
          u.mv = G.t;
        }
      }
    }
    return true;
  }
  // Fake Decoy Platoon: fires harmless muzzle flashes while marching!
  if (u.fakePlt && !u.dead) {
    u.fpT = (u.fpT || 0) - dt;
    if (u.fpT <= 0) {
      u.fpT = 1.4;
      const e = nearestEnemy(u, 280);
      if (e) {
        const ang = Math.atan2(e.y - u.y, e.x - u.x);
        u.tang = ang;
        FXE('muz', [u.x | 0, u.y | 0, 10, +ang.toFixed(2), 9]);
      }
    }
  }
  // AC-130 Heavy Gunship smooth circling orbit & alternating 105mm/30mm cannon fire
  if (u.kind === 'ac130' && !u.landed) {
    if (u.order && (u.order.type === 'move' || u.order.type === 'amove')) {
      u.orbitX = u.order.x; u.orbitY = u.order.y; u.orbitT = G.t + 45;
    } else if (u.order && u.order.type === 'attack' && u.order.target && !u.order.target.dead) {
      u.orbitX = u.order.target.x; u.orbitY = u.order.target.y; u.orbitT = G.t + 45;
    }
    if ((u.orbitT || 0) > G.t && u.orbitX != null) {
      u.orbA = (u.orbA || 0) + dt * 0.52;
      const ox = u.orbitX + Math.cos(u.orbA) * 150, oy = u.orbitY + Math.sin(u.orbA) * 150;
      const dx = ox - u.x, dy = oy - u.y, d = Math.hypot(dx, dy) || 1;
      const spd = u.s.spd * Math.min(1.2, Math.max(0.6, d / 100));
      u.ang = u.va = Math.atan2(dy, dx);
      u.x = Math.max(30, Math.min(MAPW - 30, u.x + dx / d * spd * dt));
      u.y = Math.max(30, Math.min(MAPH - 30, u.y + dy / d * spd * dt));
      u.mv = G.t;
      u.cd -= dt;
      if (u.cd <= 0) {
        const tg = nearestEnemy(u, u.s.rng + 110);
        if (tg) {
          u.orbShot = (u.orbShot || 0) + 1;
          if (u.orbShot % 3 === 0) {
            u.cd = 1.6;
            const gh = typeof groundH === 'function' ? groundH(u.x, u.y) : 0;
            FXE('tr', [u.x | 0, u.y | 0, (gh + 120) | 0, tg.x | 0, tg.y | 0, tgtH(tg) | 0, 1]);
            explode(tg.x, tg.y, 54, 170, u.team, 'shell', 'ac130', u);
          } else {
            u.cd = 0.42;
            const gh = typeof groundH === 'function' ? groundH(u.x, u.y) : 0;
            FXE('tr', [u.x | 0, u.y | 0, (gh + 120) | 0, tg.x | 0, tg.y | 0, tgtH(tg) | 0, 0]);
            applyDmg(tg, 32, 'gun', u.team, u, 0);
          }
          u.lastFire = G.t;
        }
      }
      return true;
    }
  }
  // #3 Heavy Drone-Carrier Truck: actually launches real Shahed/loitering drone units off its 5-rail rack
  if (u.kind === 'dcarrier' && !u.aband) {
    u.shCd = Math.max(0, (u.shCd || 0) - dt);
    if ((u.shQ || 0) > 0) {
      u.shStg = (u.shStg || 0) - dt;
      if (u.shStg <= 0) {
        u.shQ--;
        u.shStg = 0.38;
        const tg = u.shTgId ? G.byId.get(u.shTgId) : null;
        const okTg = tg && !tg.dead ? tg : null;
        u.shIdx = ((u.shIdx || 0) + 1) % 5;
        t10LaunchDrone(u, okTg ? okTg.x : u.shTx, okTg ? okTg.y : u.shTy, okTg, u.shIdx);
        u.lastFire = G.t;
      }
    }
    const o = u.order;
    if (o && o.type === 'move') {
      const dx = o.x - u.x, dy = o.y - u.y;
      if (dx * dx + dy * dy < 256 || stalled(u, o)) u.order = null;
      else navTo(u, o.x, o.y, dt, true);
      return true;
    }
    if (o && o.type === 'attack') {
      const tg = o.target;
      if (!tg || tg.dead || ally(tg.team, u.team) || !seenBy(u.team, tg)) { u.order = null; u.target = null; return true; }
      const d = Math.hypot(tg.x - u.x, tg.y - u.y) - (tg.r || 0);
      if (d > 600) { navTo(u, tg.x, tg.y, dt, false); return true; }
      u.ang = lerpA(u.ang || 0, Math.atan2(tg.y - u.y, tg.x - u.x), Math.min(1, dt * 3.5));
      if (u.shCd <= 0 && (u.shQ || 0) <= 0 && t10CountCarrierDrones(u.id) < 6) {
        u.shIdx = ((u.shIdx || 0) + 1) % 5;
        t10LaunchDrone(u, tg.x, tg.y, tg, u.shIdx);
        u.shCd = 5.5 * rofMult(u);
        u.lastFire = G.t;
      }
      return true;
    }
    u.scT = (u.scT || 0) - dt;
    if (u.scT <= 0) {
      u.scT = 0.35;
      if (u.target && (u.target.dead || ally(u.target.team, u.team) || !seenBy(u.team, u.target) || Math.hypot(u.target.x - u.x, u.target.y - u.y) > 640)) u.target = null;
      if (!u.target) u.target = nearestEnemy(u, 620);
    }
    if (u.target && !u.target.dead && seenBy(u.team, u.target)) {
      u.ang = lerpA(u.ang || 0, Math.atan2(u.target.y - u.y, u.target.x - u.x), Math.min(1, dt * 3.5));
      if (u.shCd <= 0 && (u.shQ || 0) <= 0 && t10CountCarrierDrones(u.id) < 6) {
        u.shIdx = ((u.shIdx || 0) + 1) % 5;
        t10LaunchDrone(u, u.target.x, u.target.y, u.target, u.shIdx);
        u.shCd = 5.5 * rofMult(u);
        u.lastFire = G.t;
      }
      return true;
    }
    if (o && o.type === 'amove') {
      const dx = o.x - u.x, dy = o.y - u.y;
      if (dx * dx + dy * dy < 256 || stalled(u, o)) u.order = null;
      else navTo(u, o.x, o.y, dt, true);
    }
    return true;
  }
  const o = u.order;
  if (!o) return false;
  // #1 Snipe Driver
  if (o.type === 't10snipe') {
    const t = o.target;
    if (!t || t.dead || t.isB || t.aband || ally(t.team, u.team)) { u.order = null; return true; }
    const d = Math.hypot(t.x - u.x, t.y - u.y);
    const R = Math.max(220, rngOf(u));
    if (d > R) { navTo(u, t.x, t.y, dt, false); return true; }
    u.ang = u.tang = Math.atan2(t.y - u.y, t.x - u.x);
    u.snDrvCd = G.t + T10_CONST.SNIPE_CD;
    // Flip vehicle abandoned directly without morale bailCheck (preserves Zealous invariant)
    t.aband = 1; t.sniped = 1; t.cp = 0; t.cpT = 0; t.target = null; t.order = null; t.guard = null;
    FXE('tr', [u.x | 0, u.y | 0, 9, t.x | 0, t.y | 0, tgtH(t) | 0, 0]);
    FXE('txt', [t.x | 0, t.y | 0, 'DRIVER SNIPED!', u.team, t.team]);
    log(u.team, `Driver sniped out of enemy ${t.s.name}! Send infantry to steal it.`, 'g', t.x, t.y);
    log(t.team, `Warning: driver sniped out of your ${t.s.name}!`, 'w', t.x, t.y);
    u.order = null;
    return true;
  }
  // #1 Hijack Enemy Vehicle
  if (o.type === 't10hijack') {
    const t = o.target;
    if (!t || t.dead || t.isB || ally(t.team, u.team)) { u.order = null; return true; }
    const d = Math.hypot(t.x - u.x, t.y - u.y);
    if (d > t.r + u.r + 22) { navTo(u, t.x, t.y, dt, false); return true; }
    u.hjP = (u.hjP || 0) + dt;
    if (u.hjP >= T10_CONST.HIJACK_T) {
      u.hjP = 0;
      const prev = t.team;
      const pf = t.ofac || G.teams[prev].fac;
      t.ofac = pf;
      t.team = u.team;
      t.aband = 0; t.cp = 0; t.order = null; t.target = null; t.guard = null; t.rout = 0; t.fear = 0; t.sq = 0;
      t.vs = new Array(G.teams.length).fill(false);
      FXE('txt', [t.x | 0, t.y | 0, 'VEHICLE HIJACKED!', u.team, prev]);
      log(u.team, `Hijacked enemy ${t.s.name} (${FACTIONS[pf].name})!`, 'g', t.x, t.y);
      log(prev, `Alert: the enemy hijacked your ${t.s.name}!`, 'bad', t.x, t.y);
      u.order = null;
    }
    return true;
  }
  // #1 Capture Enemy Production Building (Hybrid Armies)
  if (o.type === 't10cap') {
    const b = o.target;
    if (!b || b.dead || !b.isB || !T10_CAP_BLDS[b.kind] || ally(b.team, u.team)) { u.order = null; return true; }
    const d = Math.hypot(b.x - u.x, b.y - u.y);
    if (d > b.size * 0.65 + u.r + 24) { navTo(u, b.x, b.y, dt, false); return true; }
    const need = b.hp < b.max * 0.5 ? T10_CONST.CAP_T * 0.5 : T10_CONST.CAP_T;
    b.t10Cap = (b.t10Cap || 0) + dt;
    if (b.t10Cap >= need) {
      const prev = b.team;
      const pf = b.ofac || G.teams[prev].fac;
      b.team = u.team;
      b.ofac = pf;
      b.q = [];
      b.t10Cap = 0;
      G.bdirty = true;
      G.vsN = -1;
      FXE('txt', [b.x | 0, b.y | 0, 'BUILDING CAPTURED!', u.team, prev]);
      log(u.team, `Captured enemy ${b.s.name} — you can now train ${FACTIONS[pf].name} units!`, 'g', b.x, b.y);
      log(prev, `Alert: the enemy captured your ${b.s.name}!`, 'bad', b.x, b.y);
      u.order = null;
    }
    return true;
  }
  // #5 C-17 / Heavy Lift Parachute Airdrop
  if (o.type === 't10drop') {
    const dx = o.x - u.x, dy = o.y - u.y, d = Math.hypot(dx, dy) || 1;
    if (d <= 85) {
      t10ReleaseDrop(u, o.x, o.y);
      const hq = hqOf(u.team);
      if (hq) setMove(u, hq.x, hq.y, 'move');
      else u.order = null;
      return true;
    }
    u.landed = false;
    u.altK = 1;
    u.ang = u.va = Math.atan2(dy, dx);
    const spd = u.s.spd * 1.1;
    u.x = Math.max(20, Math.min(MAPW - 20, u.x + dx / d * spd * dt));
    u.y = Math.max(20, Math.min(MAPH - 20, u.y + dy / d * spd * dt));
    u.mv = G.t;
    return true;
  }
  return false;
}

function t10ReleaseDrop(tr, tx, ty) {
  if (!tr || !tr.cargo || !tr.cargo.length) return;
  G.pdrops = G.pdrops || [];
  const C = tr.cargo.slice();
  tr.cargo = [];
  for (let i = 0; i < C.length; i++) {
    const u = C[i];
    if (!u || u.dead) continue;
    const ang = i / Math.max(1, C.length) * 6.2832;
    const ox = tx + Math.cos(ang) * (16 + (i % 3) * 18);
    const oy = ty + Math.sin(ang) * (16 + (i % 3) * 18);
    const p = nearestPassXY('ground', ox, oy) || [tx, ty];
    const id = G.t10Id = (G.t10Id || 1) + 1;
    G.pdrops.push({
      id, team: u.team, kind: u.kind, ofac: u.ofac || G.teams[u.team].fac,
      hp: u.hp, max: u.max, rank: u.rank || 0, xp: u.xp || 0,
      x: Math.round(p[0]), y: Math.round(p[1]), h: 165, t: 0, dur: 3.2
    });
    u.dead = true;
    G.byId.delete(u.id);
    FXE('pdrop', [id, p[0] | 0, p[1] | 0, u.team, u.kind]);
  }
  log(tr.team, `${C.length} airborne unit${C.length > 1 ? 's' : ''} parachuting into the drop zone!`, 'g', tx, ty);
}

// Per-tick Top 10 simulation update (called inside simUpdate)
function t10Tick(dt) {
  if (!G || MODE === 'client') return;
  // Test Range God Mode cheats (strictly sandbox only; keeps 03-sim.js Battle rules clean)
  if (G.sandbox && G.sbGod) {
    const gm = G.sbGod, T0 = G.teams && G.teams[0], E0 = G.ents;
    if (T0 && (gm.inv || gm.ammo || gm.fast)) {
      if (gm.fast && T0.rq) {
        for (const cat in T0.rq) { const r = T0.rq[cat]; if (r) r.t = 9999; }
      }
      for (let i = 0; i < E0.length; i++) {
        const e = E0[i];
        if (!e || e.dead || e.team !== 0) continue;
        if (gm.inv) {
          e.hp = e.max; e.stun = 0; e.crit = 0; e.fear = 0; e.rout = 0; e.supp = 0; e.aband = 0;
        }
        if (e.isB) {
          if (gm.fast) {
            if (e.built < 1) { e.built = 1; e.hp = e.max; G.bdirty = true; }
            if (e.q && e.q.length) e.q[0].t = 9999;
          }
        } else if (gm.ammo) {
          if (e.amx) e.am = e.amx;
          e.sup = true;
          if (typeof FL_MAX === 'number') e.fl = FL_MAX;
        }
      }
    }
  }
  // Active parachute drops fall every tick
  const PD = G.pdrops;
  if (PD && PD.length) {
    for (let i = PD.length - 1; i >= 0; i--) {
      const p = PD[i];
      p.t += dt;
      p.h = Math.max(0, 165 * (1 - p.t / p.dur));
      if (p.t >= p.dur) {
        PD.splice(i, 1);
        const T = G.teams[p.team];
        if (!T || T.out) continue;
        const n = addUnit(p.team, p.kind, p.x, p.y, p.ofac);
        if (n) {
          n.hp = Math.max(1, Math.min(n.max, p.hp || n.max));
          n.rank = p.rank || 0;
          n.xp = p.xp || 0;
          FXE('txt', [n.x | 0, n.y | 0, 'TOUCHDOWN', p.team, -2]);
        }
      }
    }
  }
  // Overlord add-ons & wall-smashing run smoothly at 0.25s cadence
  G.t10T = (G.t10T || 0) - dt;
  if (G.t10T > 0) return;
  G.t10T = 0.25;
  const st = 0.25;
  const E = G.ents;
  for (let i = 0; i < E.length; i++) {
    const e = E[i];
    if (e.dead) continue;
    // Refill interceptor magazines slowly (1 every 3.5s)
    const mm = t10IcMax(e);
    if (mm > 0) {
      if (e.icMag === undefined) e.icMag = mm;
      if (e.icMag < mm) {
        e.icRef = (e.icRef || 0) + st;
        if (e.icRef >= 3.5) { e.icRef = 0; e.icMag++; }
      }
    }
    if (e.isB) continue;
    // Overlord roof add-ons
    if (e.kind === 'overlord' && e.bossAdd > 0 && !e.aband) {
      if (e.bossAdd === 2) {
        // Roof SAM Pod auto-fires at air/drones
        e.samT = (e.samT || 0) - st;
        if (e.samT <= 0) {
          let tg = null, bd = 380 * 380;
          const nn = nearbyN(e.x, e.y, 380, _T10_NB);
          for (let j = 0; j < nn; j++) {
            const o = _T10_NB[j];
            if (o.dead || o.isB || ally(o.team, e.team) || !o.s || o.s.dom !== 'air') continue;
            const d2 = (o.x - e.x) ** 2 + (o.y - e.y) ** 2;
            if (d2 < bd) { bd = d2; tg = o; }
          }
          if (tg) {
            e.samT = 1.6;
            fire(e, tg, 95 * dmgOut(e), 'missile', 0);
          }
        }
      } else if (e.bossAdd === 3) {
        // Command Speaker Tower heals & buffs nearby allies (+15% dmg/ROF)
        const nn = nearbyN(e.x, e.y, 220, _T10_NB);
        for (let j = 0; j < nn; j++) {
          const o = _T10_NB[j];
          if (o.dead || o.isB || !ally(o.team, e.team)) continue;
          if ((o.x - e.x) ** 2 + (o.y - e.y) ** 2 <= 220 * 220) {
            if (o.hp < o.max) o.hp = Math.min(o.max, o.hp + 14 * st);
            o.t10Buff = G.t + 1.2;
          }
        }
      }
    }
    // #8 Wall-Smashing Heavy Armor
    if ((e.v || 0) > 6 && e.s && (e.s.cls === 'tank' || e.kind === 'overlord' || e.kind === 'btrain')) {
      const nn = nearbyN(e.x, e.y, e.r + 24, _T10_NB);
      for (let j = 0; j < nn; j++) {
        const w = _T10_NB[j];
        if (w.dead || !w.isB || (w.kind !== 'wall' && w.kind !== 'gate') || ally(w.team, e.team)) continue;
        if ((w.x - e.x) ** 2 + (w.y - e.y) ** 2 <= (e.r + 22) ** 2) {
          FXE('smash', [w.x | 0, w.y | 0]);
          kill(w, e.team, e);
        }
      }
    }
  }
  // #6 Pop-Up Ambush Traps
  const AT = G.atraps;
  if (AT && AT.length) {
    for (let i = AT.length - 1; i >= 0; i--) {
      const tr = AT[i];
      if (tr.armed > G.t) continue;
      let hit = null;
      const nn = nearbyN(tr.x, tr.y, T10_CONST.TRAP_R, _T10_NB);
      for (let j = 0; j < nn; j++) {
        const o = _T10_NB[j];
        if (o.dead || o.isB || ally(o.team, tr.team) || !o.s || o.s.dom !== 'ground') continue;
        if (o.s.armor === 'heavy' || isVeh(o.s)) { hit = o; break; }
      }
      if (hit) {
        AT.splice(i, 1);
        FXE('ambpop', [tr.x | 0, tr.y | 0, tr.team]);
        FXE('txt', [tr.x | 0, tr.y | 0, 'AMBUSH!', tr.team, hit.team]);
        explode(tr.x, tr.y, 75, 140, tr.team, 'at', 'amb');
        const T = G.teams[tr.team];
        if (T && !T.out) {
          const spKinds = blocOf(T.fac) === 'RES' ? ['at', 'at', 'inf', 'drone', 'drone'] : ['at', 'at', 'inf'];
          for (const k of spKinds) {
            const p = nearestPassXY('ground', tr.x + simRnd(-28, 28), tr.y + simRnd(-28, 28)) || [tr.x, tr.y];
            const nu = addUnit(tr.team, k, p[0], p[1]);
            if (nu) nu.ambT = G.t + 4;
          }
        }
        log(tr.team, 'Hidden ambush trap erupted on enemy armor!', 'g', tr.x, tr.y);
      }
    }
  }
  // #9 Capturable Map Landmarks
  const LM = G.lmarks;
  if (LM && LM.length) {
    const N = G.teams.length;
    for (let i = 0; i < LM.length; i++) {
      const lm = LM[i];
      if (!lm.cp || lm.cp.length !== N) lm.cp = new Array(N).fill(0);
      const here = [];
      let mB = 0, sB = 0, hI = 0, hV = 0;
      const nn = nearbyN(lm.x, lm.y, 92, _T10_NB);
      for (let j = 0; j < nn; j++) {
        const o = _T10_NB[j];
        if (o.dead || o.isB || !o.s || o.s.dom !== 'ground' || o.team < 0 || G.teams[o.team].reb) continue;
        const bp = typeof tcUnitCapBps === 'function' ? tcUnitCapBps(o) : (isInf(o.s) && !o.s.noAttack ? 10000 : 0);
        if (bp > 0 && (o.x - lm.x) ** 2 + (o.y - lm.y) ** 2 <= 85 * 85) {
          if (!here.includes(o.team)) here.push(o.team);
          if (lm.owner < 0 || !ally(o.team, lm.owner)) {
            if (bp > mB) mB = bp;
            sB += bp;
            if (isInf(o.s)) hI = 1; else hV = 1;
          }
        }
      }
      const allA = here.length > 0 && here.every(t => ally(t, here[0]));
      if (allA) {
        const tm = here[0];
        if (!ally(lm.owner, tm)) {
          const sp = (typeof tcGroupCapBps === 'function' && mB > 0) ? tcGroupCapBps(mB, sB, hI, hV, 0, 26000) / 10000 : 1;
          lm.cp[tm] = (lm.cp[tm] || 0) + st * sp;
          if (lm.cp[tm] >= 8) {
            const prev = lm.owner;
            lm.owner = tm;
            lm.cp.fill(0);
            lm.cd = lm.type === 'rail' ? G.t + 3 : G.t + 10;
            FXE('txt', [lm.x | 0, lm.y | 0, lm.name.toUpperCase() + ' CAPTURED!', tm, prev >= 0 ? prev : -2]);
            log(tm, `Captured ${lm.name}!`, 'g', lm.x, lm.y);
            if (prev >= 0) log(prev, `Lost control of ${lm.name}!`, 'bad', lm.x, lm.y);
          }
        }
      } else {
        for (let t = 0; t < N; t++) if (!here.includes(t)) lm.cp[t] = Math.max(0, (lm.cp[t] || 0) - st * 0.5);
      }
      // Rail Station dispatches autonomous Armored Battle Train!
      if (lm.type === 'rail' && lm.owner >= 0 && G.teams[lm.owner] && !G.teams[lm.owner].out && G.t >= (lm.cd || 0)) {
        const alive = E.some(e => !e.dead && e.kind === 'btrain' && e.team === lm.owner);
        if (!alive) {
          lm.cd = G.t + T10_CONST.TRAIN_CD;
          const p = nearestPassXY('ground', lm.x, lm.y + 34) || [lm.x, lm.y];
          const tr = addUnit(lm.owner, 'btrain', p[0], p[1]);
          if (tr) {
            FXE('boss', [tr.id, tr.x | 0, tr.y | 0, lm.owner, 'btrain']);
            const foe = G.teams.find(O => !O.out && !O.reb && !O.neutral && !ally(O.id, lm.owner));
            const ehq = foe ? hqOf(foe.id) : null;
            setMove(tr, ehq ? ehq.x : MAPW / 2, ehq ? ehq.y : MAPH / 2, 'amove');
            log(lm.owner, 'Armored Battle Train rolling out of the Rail Station!', 'g', tr.x, tr.y);
          }
        }
      }
    }
  }
}

// Player / UI action router for all Top 10 commands
function t10Act(team, a) {
  if (!G || !a) return;
  const T = G.teams[team];
  if (!T || T.out) return;
  const own = ids => (ids || []).map(i => G.byId.get(i)).filter(u => u && !u.dead && u.team === team);
  switch (a.op) {
    case 'snipeDrv': {
      const t = G.byId.get(a.tid);
      if (!t || t.dead || t.isB || t.aband || ally(t.team, team) || !t.s || t.s.dom !== 'ground' || !isVeh(t.s)) break;
      const us = own(a.ids).filter(u => (u.kind === 'hero' || u.kind === 'champ' || u.s.wpn === 'snipe') && (u.snDrvCd || 0) <= G.t);
      if (!us.length) { log(team, 'Driver-snipe is recharging.', 'w'); break; }
      us[0].order = { type: 't10snipe', target: t };
      us[0].path = null;
      break;
    }
    case 'hijack': {
      const t = G.byId.get(a.tid);
      if (!t || t.dead || t.isB || ally(t.team, team) || !t.s || t.s.dom !== 'ground' || !isVeh(t.s)) break;
      const us = own(a.ids).filter(u => u.kind === 'hero' || u.kind === 'champ' || u.kind === 'spy');
      if (!us.length) break;
      us[0].order = { type: 't10hijack', target: t };
      us[0].path = null;
      break;
    }
    case 'capBld': {
      const b = G.byId.get(a.tid);
      if (!b || b.dead || !b.isB || !T10_CAP_BLDS[b.kind] || ally(b.team, team)) break;
      const us = own(a.ids).filter(u => isInf(u.s) && !u.s.noAttack || u.kind === 'spy');
      for (const u of us) { u.order = { type: 't10cap', target: b }; u.path = null; }
      break;
    }
    case 'decoySalvo': {
      if ((T.decoyCd || 0) > G.t) { log(team, 'Decoy salvo recharging.', 'w'); break; }
      if (T.credits < T10_CONST.DECOY_COST) { log(team, '', 'ann:funds'); break; }
      const hq = hqOf(team);
      if (!hq) break;
      T.credits -= T10_CONST.DECOY_COST;
      T.decoyCd = G.t + T10_CONST.DECOY_CD;
      const tx = Math.max(40, Math.min(MAPW - 40, +a.x || MAPW / 2));
      const ty = Math.max(40, Math.min(MAPH - 40, +a.y || MAPH / 2));
      for (let k = 0; k < 6; k++) {
        const ox = tx + simRnd(-55, 55), oy = ty + simRnd(-55, 55);
        const ft = +(2.0 + Math.hypot(ox - hq.x, oy - hq.y) / 360 + k * 0.14).toFixed(2);
        const mid = G.nextMid = (G.nextMid || 0) + 1;
        G.strikes.push({
          x: ox, y: oy, t: ft, ft, r: 18, dmg: 8, team, kind: 'bm', decoy: 1,
          mid, sx: hq.x, sy: hq.y, cruise: 0, icRolled: 0, icAt: simRnd(0.45, Math.min(0.85, ft * 0.7))
        });
        FXE('bmis', [hq.x | 0, hq.y | 0, ox | 0, oy | 0, ft, k, mid, 0]);
      }
      log(team, 'Launched 6 decoy rockets to drain enemy missile defenses!', 'g', tx, ty);
      break;
    }
    case 'blastDoor': {
      if ((T.blastCd || 0) > G.t) { log(team, 'Blast doors recharging.', 'w'); break; }
      if (T.credits < T10_CONST.BLAST_COST) { log(team, '', 'ann:funds'); break; }
      T.credits -= T10_CONST.BLAST_COST;
      T.blastT = G.t + T10_CONST.BLAST_DUR;
      T.blastCd = G.t + T10_CONST.BLAST_CD;
      const hq = hqOf(team);
      FXE('bdoor', [hq ? hq.x | 0 : 0, hq ? hq.y | 0 : 0, team]);
      log(team, 'BLAST DOORS SEALED — buildings take 45% less heavy blast damage for 8 s!', 'g');
      break;
    }
    case 'bossAdd': {
      const m = a.m | 0;
      if (m < 1 || m > 3) break;
      const u = G.byId.get(a.tid);
      if (!u || u.dead || u.team !== team || u.kind !== 'overlord' || u.bossAdd) break;
      if (T.credits < T10_CONST.ADDON_COST) { log(team, '', 'ann:funds'); break; }
      T.credits -= T10_CONST.ADDON_COST;
      u.bossAdd = m;
      if (m === 1) {
        u.s = Object.assign({}, u.s, { cap: 4, firePorts: 1 });
        log(team, `${u.s.name} upgraded: Battle Bunker (4 infantry fire out while moving)!`, 'g', u.x, u.y);
      } else if (m === 2) {
        log(team, `${u.s.name} upgraded: Roof SAM Pod (auto air defense)!`, 'g', u.x, u.y);
      } else {
        log(team, `${u.s.name} upgraded: Command Speaker Tower (heals & +15% ally power)!`, 'g', u.x, u.y);
      }
      FXE('txt', [u.x | 0, u.y | 0, m === 1 ? 'BUNKER MOUNTED' : m === 2 ? 'SAM MOUNTED' : 'TOWER MOUNTED', team, -2]);
      break;
    }
    case 'droneWave': {
      const u = G.byId.get(a.tid);
      if (!u || u.dead || u.team !== team || u.kind !== 'dcarrier') break;
      if ((u.dwCd || 0) > G.t) { log(team, 'Drone racks reloading.', 'w'); break; }
      u.dwCd = G.t + T10_CONST.DW_CD;
      const tx = Math.max(30, Math.min(MAPW - 30, +a.x || u.x));
      const ty = Math.max(30, Math.min(MAPH - 30, +a.y || u.y));
      u.shIdx = 0;
      u.shTx = tx;
      u.shTy = ty;
      u.shTgId = 0;
      u.shQ = Math.max(0, T10_CONST.DW_N - 1);
      u.shStg = 0.35;
      t10LaunchDrone(u, tx, ty, null, 0);
      u.lastFire = G.t;
      FXE('txt', [u.x | 0, u.y | 0, 'SWARM LAUNCHED!', team, -2]);
      log(team, 'Launched 5-drone saturation wave!', 'g', u.x, u.y);
      break;
    }
    case 'dcCtrl': {
      const u = G.byId.get(a.tid);
      if (!u || u.dead || u.isB || u.team !== team) break;
      u.dcT = G.t + 0.55;
      u.dcMx = +a.mx; u.dcMy = +a.my;
      if (a.dive && (u.kind === 'drone' || u.kind === 'uav' || u.kind === 'fpvt')) {
        explode(+a.tx || u.x, +a.ty || u.y, 70, 260, team, 'boom', 'fpv', u);
        kill(u, -1, null);
        break;
      }
      if (a.fire && (u.cd || 0) <= 0 && !u.s.noAttack) {
        const tx = +a.tx || u.x, ty = +a.ty || u.y;
        const dummyT = { isB: 0, dead: 0, x: tx, y: ty, r: 10, team: -1, hp: 99999, max: 99999, s: { armor: 'heavy', dom: 'ground' } };
        const near = nearestEnemy({ x: tx, y: ty, team, s: u.s }, 48);
        const tgt = near || dummyT;
        if (near) {
          fire(u, near, u.s.dmg * dmgOut(u) * 1.15, u.s.wpn, u.s.splash || 0);
        } else if (u.s.splash) {
          explode(tx, ty, u.s.splash, u.s.dmg * dmgOut(u) * 1.15, team, u.s.wpn, 'dc', u);
        } else {
          FXE('tr', [u.x | 0, u.y | 0, 10, tx | 0, ty | 0, 4, 0]);
        }
        u.cd = Math.max(0.25, u.s.rof * rofMult(u));
        u.lastFire = G.t;
      }
      break;
    }
    case 'airdrop': {
      const u = G.byId.get(a.tid);
      if (!u || u.dead || u.isB || u.team !== team || !u.s.airdrop) break;
      if (!u.cargo || !u.cargo.length) { log(team, 'Load units or tanks first before dropping!', 'w'); break; }
      u.order = { type: 't10drop', x: Math.max(40, Math.min(MAPW - 40, +a.x || u.x)), y: Math.max(40, Math.min(MAPH - 40, +a.y || u.y)) };
      u.landed = false;
      log(team, `${u.s.name} en route to parachute drop zone.`, 'g', u.order.x, u.order.y);
      break;
    }
    case 'ambushTrap': {
      G.atraps = G.atraps || [];
      const cur = G.atraps.filter(q => q.team === team).length;
      if (cur >= T10_CONST.TRAP_MAX) { log(team, `Max ${T10_CONST.TRAP_MAX} ambush traps active.`, 'w'); break; }
      if (T.credits < T10_CONST.TRAP_COST) { log(team, '', 'ann:funds'); break; }
      const x = Math.max(60, Math.min(MAPW - 60, +a.x || 0));
      const y = Math.max(60, Math.min(MAPH - 60, +a.y || 0));
      if (!passXY('ground', x, y)) { log(team, 'Pick open ground for an ambush trap.', 'w'); break; }
      T.credits -= T10_CONST.TRAP_COST;
      const id = G.t10Id = (G.t10Id || 1) + 1;
      G.atraps.push({ id, team, x: Math.round(x), y: Math.round(y), armed: G.t + 3, hp: 220 });
      FXE('txt', [x | 0, y | 0, 'AMBUSH TRAP BURIED', team, -2]);
      break;
    }
    case 'decoyPlatoon': {
      if ((T.dpCd || 0) > G.t) { log(team, 'Decoy platoon recharging.', 'w'); break; }
      if (T.credits < T10_CONST.DP_COST) { log(team, '', 'ann:funds'); break; }
      const facB = G.ents.find(e => e.isB && !e.dead && e.team === team && (e.kind === 'factory' || e.kind === 'hq') && e.built >= 1);
      if (!facB) break;
      T.credits -= T10_CONST.DP_COST;
      T.dpCd = G.t + T10_CONST.DP_CD;
      const tx = Math.max(40, Math.min(MAPW - 40, +a.x || MAPW / 2));
      const ty = Math.max(40, Math.min(MAPH - 40, +a.y || MAPH / 2));
      const ks = ['dtank', 'dtank', 'dtank', 'darty'];
      const spawned = [];
      for (let k = 0; k < ks.length; k++) {
        const p = nearestPassXY('ground', facB.x + simRnd(-75, 75), facB.y + simRnd(-75, 75)) || [facB.x, facB.y];
        const u = addUnit(team, ks[k], p[0], p[1]);
        if (u) { u.fakePlt = 1; spawned.push(u); }
      }
      if (spawned.length) formMove(spawned, tx, ty, 'move', false);
      log(team, 'Decoy armor column advancing toward target!', 'g', tx, ty);
      break;
    }
    case 'rooftop': {
      const b = G.byId.get(a.tid);
      if (!b || b.dead || !b.isB || b.kind !== 'garrison' || b.team !== team || !b.civ || (b.civ.h || 0) < 10) break;
      b.civ.roof = b.civ.roof ? 0 : 1;
      FXE('txt', [b.x | 0, b.y | 0, b.civ.roof ? 'ROOFTOP (+28% RNG)' : 'INSIDE WINDOWS', team, -2]);
      break;
    }
    case 'lmStrike': {
      const lm = (G.lmarks || []).find(q => q.id === (a.lid | 0) && q.owner === team && q.type !== 'rail');
      if (!lm || (lm.cd || 0) > G.t) { log(team, 'Landmark weapon recharging.', 'w'); break; }
      lm.cd = G.t + T10_CONST.LM_STRIKE_CD;
      const tx = Math.max(50, Math.min(MAPW - 50, +a.x || MAPW / 2));
      const ty = Math.max(50, Math.min(MAPH - 50, +a.y || MAPH / 2));
      if (lm.type === 'navy_radar') {
        for (let k = 0; k < 8; k++) {
          const sx = tx + (k - 3.5) * 42, sy = ty + simRnd(-38, 38);
          addStrike(sx, sy, 1.5 + k * 0.22, 72, 340, team, 'bar');
        }
        log(team, 'Offshore battleship broadside inbound!', 'g', tx, ty);
      } else {
        for (let k = 0; k < 4; k++) {
          const ox = tx + simRnd(-48, 48), oy = ty + simRnd(-48, 48);
          const ft = +(2.2 + k * 0.35).toFixed(2), mid = G.nextMid = (G.nextMid || 0) + 1;
          G.strikes.push({ x: ox, y: oy, t: ft, ft, r: 82, dmg: 460, team, kind: 'bm', mid, sx: lm.x, sy: lm.y, cruise: 1, icRolled: 0, icAt: simRnd(0.45, 0.72) });
          FXE('bmis', [lm.x | 0, lm.y | 0, ox | 0, oy | 0, ft, k, mid, 0]);
        }
        log(team, 'Mountain silo cruise volley launched!', 'g', tx, ty);
      }
      break;
    }
    // #10 Test Range God Mode Simulator (strictly sandbox only)
    case 'sbAi': {
      if (!G.sandbox) break;
      const D = G.teams[1];
      if (!D) break;
      if (a.d != null) D.sbDiff = Math.max(0, Math.min(DIFF.length - 1, a.d | 0));
      const mode = a.mode || D.sbMode || 'passive';
      D.sbMode = mode;
      if (mode === 'passive') {
        D.dummy = true; D.fight = false; D.ai = null;
        for (const e of G.ents) {
          if (e.team !== 1 || e.dead) continue;
          if (!e.isB) { e.target = null; e.order = null; e.guard = null; }
          else if (e.q && e.q.length) e.q.length = 0;
        }
        log(0, 'Enemy set to Passive (will not fight back).', 'g');
      } else if (mode === 'defend') {
        D.dummy = true; D.fight = true; D.ai = null;
        D._lastActiveMode = 'defend';
        log(0, 'Enemy set to Defend (returns fire without AI base-building).', 'g');
      } else {
        const diff = D.sbDiff ?? 1;
        D.dummy = false; D.fight = true; D._lastActiveMode = 'ai';
        D.credits = Math.max(D.credits || 0, 3000);
        if (!D.gdoc) D.gdoc = (typeof GDOC_AI !== 'undefined' && GDOC_AI[D.fac]) || 'arm';
        let dh = G.ents.find(e => e.team === 1 && e.kind === 'hq' && !e.dead);
        if (!dh && typeof sbSpot === 'function') {
          const hp = sbSpot(1, 'hq', { x: BASES[1][0], y: BASES[1][1] }, 0, 220);
          if (hp) dh = addBld(1, 'hq', hp[0], hp[1], true);
        }
        if (G.battle && dh && !G.ents.some(e => e.team === 1 && e.kind === 'gen' && !e.dead) && typeof sbSpot === 'function') {
          const gp = sbSpot(1, 'gen', dh, 140, 380);
          if (gp) addBld(1, 'gen', gp[0], gp[1], true);
        }
        if (D.ai) {
          D.ai.d = diff; D.ai.inc = DIFF[diff].inc;
          D.ai.wave = Math.max(4, Math.round(DIFF[diff].wave * ((G && G.bs) || 1)));
        } else {
          D.ai = mkAI(diff);
        }
        if (G.aiTT && G.aiTT.length > 1) G.aiTT[1] = 0.05;
        const nm = ['Easy', 'Normal', 'Hard', 'Brutal'][diff] || 'Normal';
        log(0, `Enemy AI active: ${nm} intelligence.`, 'g');
      }
      break;
    }
    case 'sbGod': {
      if (!G.sandbox) break;
      if (!G.sbGod) G.sbGod = { inv: 0, ammo: 0, fast: 1 };
      const k = a.k;
      if (k !== 'inv' && k !== 'ammo' && k !== 'fast') break;
      G.sbGod[k] = a.v ? 1 : 0;
      const lbl = k === 'inv' ? 'God Units (Invincible)' : k === 'ammo' ? 'Infinite Ammo & Fuel' : 'Instant Build & Train';
      log(0, `${lbl}: ${G.sbGod[k] ? 'ON' : 'OFF'}.`, 'g');
      break;
    }
    case 'sbPaint': {
      if (!G.sandbox || typeof a.k !== 'string') break;
      const tTm = a.tt | 0;
      if (tTm < 0 || tTm > 1) break;
      const cnt = Math.max(1, Math.min(10, a.n | 0));
      const tx = Math.max(40, Math.min(MAPW - 40, +a.x || MAPW / 2));
      const ty = Math.max(40, Math.min(MAPH - 40, +a.y || MAPH / 2));
      const T = G.teams[tTm];
      if (!T) break;
      const fac = T.fac;
      if (a.k.startsWith('b:')) {
        const bk = a.k.slice(2);
        if (!STRUCT[bk] || (typeof BUILD_ORDER !== 'undefined' && !BUILD_ORDER.includes(bk)) || (typeof bldAllowed === 'function' && !bldAllowed(fac, bk))) {
          log(0, `${(T.F && T.F.name) || fac} cannot build ${(STRUCT[bk] && STRUCT[bk].name) || bk}.`, 'w');
          break;
        }
        const bCnt = Math.min(5, cnt), bCols = Math.ceil(Math.sqrt(bCnt));
        const sp = Math.max(70, (STRUCT[bk].size || 56) + 22);
        let placed = 0;
        for (let i = 0; i < bCnt; i++) {
          const rx = tx + ((i % bCols) - (bCols - 1) / 2) * sp;
          const ry = ty + (Math.floor(i / bCols) - Math.floor((bCnt - 1) / bCols) / 2) * sp;
          let p = null;
          if (STRUCT[bk].shore) {
            if (!G.map || !G.map.hasWater) { log(0, 'This map has no coastline for shore buildings.', 'w'); break; }
            p = typeof sbSpot === 'function' ? sbSpot(tTm, bk, { x: rx, y: ry }, 0, 500) : null;
          } else {
            p = nearestPassXY('ground', rx, ry) || [rx, ry];
          }
          if (p) { addBld(tTm, bk, p[0], p[1], true); placed++; }
        }
        if (placed && tTm === 1) G._sbNoAuto = 1;
        break;
      }
      const noHarv = G.battle && !G.camp && !G.noTe && typeof ECON_TERR !== 'undefined' && !ECON_TERR.startingFob.harvestersEnabled;
      if (!BASE[a.k] || (noHarv && a.k === 'harv') || (typeof allUnits === 'function' && !allUnits(fac).includes(a.k))) {
        log(0, `${(T.F && T.F.name) || fac} cannot spawn ${(BASE[a.k] && BASE[a.k].name) || a.k}.`, 'w');
        break;
      }
      const dom = BASE[a.k].dom || 'ground';
      if (dom === 'naval' && !nearestPassXY('naval', tx, ty)) {
        log(0, 'This map has no water for naval units.', 'w');
        break;
      }
      const cols = Math.ceil(Math.sqrt(cnt));
      for (let i = 0; i < cnt; i++) {
        const rx = tx + ((i % cols) - (cols - 1) / 2) * 34;
        const ry = ty + (Math.floor(i / cols) - Math.floor((cnt - 1) / cols) / 2) * 34;
        const p = dom === 'air' ? [rx, ry] : nearestPassXY(dom, rx, ry);
        if (p) addUnit(tTm, a.k, p[0], p[1]);
      }
      if (tTm === 1) G._sbNoAuto = 1;
      break;
    }
    case 'sbClearSide': {
      if (!G.sandbox) break;
      const tt = a.tt | 0;
      for (const e of G.ents) {
        if (e.dead || e.isB) continue;
        if (tt === 2 ? (e.team === 0 || e.team === 1) : e.team === tt) {
          e.dead = true; G.byId.delete(e.id);
          FXE('die', [e.id, e.x | 0, e.y | 0, KINDS.indexOf(e.kind), 0, e.team]);
        }
      }
      if (tt === 1 || tt === 2) G._sbNoAuto = 1;
      break;
    }
    case 'sbReady': {
      if (!G.sandbox) break;
      const P = G.teams[0];
      if (!P) break;
      if (typeof upgList === 'function' && typeof applyUpgrade === 'function') {
        for (const k of upgList(P.fac)) if (!P.upg[k]) applyUpgrade(P, k);
      }
      P.gxp = RANKS[RANKS.length - 1]; promoteGeneral(P);
      P.ldDead = 0; P.rebuy = 0;
      for (const k in P.pw) P.pw[k].cd = 0;
      P.charge = P.sup.charge;
      if (P.asym) { P.asym.tier = 3; P.asym.fHeavy = 1; P.asym.fAir = 1; P.asym.bp = Math.max(P.asym.bp || 0, 2000); }
      for (const e of G.ents) if (e.team === 0 && !e.dead) { e.hp = e.max; e.stun = 0; e.crit = 0; e.fear = 0; e.rout = 0; e.supp = 0; }
      log(0, 'Max Tech, Upgrades, Superweapon & Powers ready!', 'g');
      break;
    }
    case 'sbVet': {
      if (!G.sandbox) break;
      const ids = Array.isArray(a.ids) && a.ids.length ? new Set(a.ids) : null;
      let n = 0;
      for (const e of G.ents) {
        if (e.dead || e.isB) continue;
        if (ids ? !ids.has(e.id) : e.team !== 0) continue;
        e.hp = e.max; e.stun = 0; e.crit = 0; e.fear = 0; e.rout = 0; e.supp = 0; e.aband = 0;
        e.rank = 3; e.xp = Math.max(e.xp || 0, Math.max(300, (e.s && e.s.cost) || 300) * 6);
        FXE('rank', [e.id, 3, e.x | 0, e.y | 0]); n++;
      }
      log(0, n ? `Healed & promoted ${n} unit${n === 1 ? '' : 's'} to Elite ★3.` : 'No units to promote.', n ? 'g' : 'w');
      break;
    }
    case 'sbKillSel': {
      if (!G.sandbox || !Array.isArray(a.ids) || !a.ids.length) break;
      let n = 0;
      for (const id of a.ids) {
        const e = G.byId.get(id);
        if (!e || e.dead) continue;
        if (e.isB && e.kind === 'hq' && G.ents.filter(q => !q.dead && q.isB && q.kind === 'hq' && q.team === e.team).length <= 1) continue;
        e.dead = true; G.byId.delete(e.id);
        if (e.isB) G.bdirty = true;
        FXE('gone', [e.id, e.x | 0, e.y | 0, -1, 1]); n++;
      }
      if (n) log(0, `Removed ${n} selected unit${n === 1 ? '' : 's'}/building${n === 1 ? '' : 's'}.`, 'g');
      break;
    }
    case 'sbSave': {
      if (!G.sandbox || typeof ckEncode !== 'function') break;
      _T10_SB_CK = ckEncode(0);
      log(0, 'Battle setup saved — click Rematch anytime!', 'g');
      break;
    }
    case 'sbReset': {
      if (!G.sandbox || !_T10_SB_CK || typeof ckRestore !== 'function') {
        log(0, 'Click Save Setup first before resetting.', 'w');
        break;
      }
      ckRestore(_T10_SB_CK);
      G.paused = true;
      log(0, 'Arena reset to saved setup! Press Fight to run again.', 'g');
      break;
    }
  }
}

// Compact host -> client sync payload (delta-safe)
function t10Pack(team) {
  if (!G) return null;
  const lm = (G.lmarks || []).map(l => [l.id, l.type === 'rail' ? 0 : l.type === 'navy_radar' ? 1 : 2, l.x | 0, l.y | 0, l.owner | 0, Math.max(0, Math.round((l.cd || 0) - G.t)), l.name]);
  const pd = (G.pdrops || []).map(p => [p.id, p.x | 0, p.y | 0, Math.round(p.h), p.team | 0, p.kind]);
  const pp = (G.pipes || []).filter(p => !p.dead).map(p => [p.id, p.x | 0, p.y | 0]);
  const at = (G.atraps || []).filter(q => q.team === team || ally(q.team, team)).map(q => [q.id, q.x | 0, q.y | 0, q.team | 0]);
  const T = G.teams[team];
  const cds = T ? [
    Math.max(0, Math.round((T.decoyCd || 0) - G.t)),
    Math.max(0, Math.round((T.blastCd || 0) - G.t)),
    Math.max(0, Math.round((T.blastT || 0) - G.t)),
    Math.max(0, Math.round((T.dpCd || 0) - G.t))
  ] : [0, 0, 0, 0];
  return { lm, pd, pp, at, cds };
}

function t10Apply(d) {
  if (!G || !d) return;
  if (Array.isArray(d.lm)) {
    G.lmarks = d.lm.map(([id, tk, x, y, owner, cd, name]) => ({
      id, type: tk === 0 ? 'rail' : tk === 1 ? 'navy_radar' : 'mtn_silo', x, y, owner, cd: G.t + cd, name
    }));
  }
  if (Array.isArray(d.pd)) {
    G.pdrops = d.pd.map(([id, x, y, h, team, kind]) => ({ id, x, y, h, team, kind }));
  }
  if (Array.isArray(d.pp)) {
    G.pipes = d.pp.map(([id, x, y]) => ({ id, x, y, dead: 0 }));
  }
  if (Array.isArray(d.at)) {
    G.atraps = d.at.map(([id, x, y, team]) => ({ id, x, y, team }));
  }
  if (Array.isArray(d.cds) && G.teams && G.teams[ME]) {
    const T = G.teams[ME];
    T.decoyCd = G.t + d.cds[0];
    T.blastCd = G.t + d.cds[1];
    T.blastT = G.t + d.cds[2];
    T.dpCd = G.t + d.cds[3];
  }
}

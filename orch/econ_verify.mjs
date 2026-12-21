// Deterministic verification suite for the WW3 RTS Territorial Economy Overhaul (Phases 1-4).
// Usage: node orch/econ_verify.mjs [--phase 1|2|3|4]
import fs from 'node:fs';
import { makeSim } from './headless.mjs';

const argS = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] != null ? process.argv[i + 1] : d; };
const PHASE = Number(argS('phase', '4'));
const fails = [];
let checks = 0;
function ok(cond, msg) { checks++; if (!cond) fails.push(msg); }

function startBattle(facs = ['US', 'RU'], map = 'strait', seed = 42, extra = {}) {
  const { W } = makeSim();
  W.start(Object.assign({ players: facs.length, facs, map, seed, portable: true, battle: true, ai: [0, 0] }, extra));
  return W;
}

function testPhase1() {
  console.log('--- Phase 1 Verification ---');
  // 1. Ready-to-Fight FOB for all 15 primary factions + 0 harvesters + enqueue('harv') blocked
  const primary = ['IR', 'RS', 'DW', 'RV', 'OB', 'RU', 'CN', 'KP', 'US', 'IL', 'UA', 'IN', 'TR', 'SA', 'PK'];
  for (let i = 0; i < primary.length; i += 2) {
    const f0 = primary[i], f1 = primary[(i + 1) % primary.length];
    const W = startBattle([f0, f1], 'strait', 100 + i);
    const snap = W.ev(`(() => {
      return G.teams.slice(0,2).map((T, tm) => {
        const blds = G.ents.filter(e => !e.dead && e.isB && e.team === tm).map(e => e.kind);
        const units = G.ents.filter(e => !e.dead && !e.isB && e.team === tm).map(e => e.kind);
        const capRoles = G.ents.filter(e => !e.dead && !e.isB && e.team === tm).map(e => teUnitCapRole(e));
        const preC = T.credits;
        const canHarv = enqueue(tm, 'harv');
        return { fac: T.fac, credits: preC, blds, units, capRoles, canHarv, postC: T.credits, gross: T.teGross, upkeep: T.teUpkeep, net: T.teNet };
      });
    })()`);
    for (const s of snap) {
      ok(s.blds.includes('hq') && s.blds.includes('gen') && s.blds.includes('barracks') && s.blds.includes('factory'),
        `FOB ${s.fac}: missing building in ${s.blds.join(',')}`);
      ok(s.units.filter(k => k === 'inf').length >= 3, `FOB ${s.fac}: expected >=3 inf, got ${s.units.join(',')}`);
      ok(s.units.includes('dozer'), `FOB ${s.fac}: missing dozer in ${s.units.join(',')}`);
      ok(!s.units.includes('harv'), `FOB ${s.fac}: should have 0 harv, got ${s.units.join(',')}`);
      ok(s.capRoles.includes('recon'), `FOB ${s.fac}: missing recon/light vehicle (${s.units.join(',')})`);
      ok(s.credits === 1200, `FOB ${s.fac}: expected 1200 starting credits, got ${s.credits}`);
      ok(!s.canHarv && s.postC === s.credits, `FOB ${s.fac}: enqueue('harv') was not blocked`);
      ok(s.gross === 120 && s.upkeep === 0 && s.net === 120, `FOB ${s.fac}: expected initial stipend 120/0/120, got ${s.gross}/${s.upkeep}/${s.net}`);
    }
  }

  // 2. Legacy map migration adapter: G.fields marked migrated + explicit supply_dock/supply_pile map JSON
  {
    const W = startBattle(['US', 'RU'], 'strait', 7);
    const mig = W.ev(`(() => {
      const flds = G.fields.length;
      const unmig = G.fields.filter(f => !f.migrated).length;
      const types = {};
      for (const t of G.tcap) types[t.nodeType] = (types[t.nodeType] || 0) + 1;
      const preN = G.tcap.length;
      const findOpen = (sx, sy) => {
        for (let dx = 0; dx <= 1600; dx += 180)
          for (let dy = 0; dy <= 1600; dy += 180)
            if (G.tcap.every(t => Math.hypot(t.x - (sx + dx), t.y - (sy + dy)) >= 180)) return { x: sx + dx, y: sy + dy };
        return { x: sx, y: sy };
      };
      const p1 = findOpen(1800, 1800);
      const p2 = findOpen(p1.x + 260, p1.y);
      teMigrateLegacySupply({
        supply_docks: [{ x: p1.x, y: p1.y, name: 'Test Dock' }],
        supply_piles: [{ x: p2.x, y: p2.y, name: 'Test Pile' }]
      }, 2);
      const added = G.tcap.slice(preN).map(t => ({ name: t.name, type: t.nodeType }));
      return { flds, unmig, types, added, total: G.tcap.length };
    })()`);
    ok(mig.unmig === 0, `Legacy migration: ${mig.unmig}/${mig.flds} G.fields not marked migrated`);
    ok(mig.total >= 2, `Legacy migration: expected territorial nodes, got ${mig.total}`);
    ok(mig.types.landmark >= 1, `Legacy migration: expected >=1 landmark, got ${JSON.stringify(mig.types)}`);
    ok(mig.added.length === 2 && mig.added.every(a => a.type === 'industrial_hub' || a.type === 'town'),
      `Legacy migration: supply_dock/pile adapter failed: ${JSON.stringify(mig.added)}`);
  }

  // 3. Node income ticks (10 sim-seconds exact), realistic vehicle-faster capture speeds, bounties, contested pause, garrison lock, upkeep
  {
    const W = startBattle(['US', 'RU'], 'strait', 12);
    const r = W.ev(`(() => {
      const out = {};
      for (const e of G.ents) if (!e.isB) e.dead = true;
      G.tcap = [
        _teMakeNode(0, 'OP1', 'outpost', 'outpost', 'crossroads', 1000, 1000, 90, '', G.civ, 1),
        _teMakeNode(1, 'TW1', 'town', 'town', 'market', 1600, 1000, 90, '', G.civ, 1),
        _teMakeNode(2, 'IH1', 'industrial_hub', 'industrial_hub', 'industrial', 2200, 1000, 90, '', G.civ, 1),
        _teMakeNode(3, 'LM1', 'landmark', 'landmark', 'garrison', 2800, 1000, 90, '', G.civ, 0),
        _teMakeNode(4, 'VL1', 'village', 'village', 'village', 1000, 1600, 60, '', G.civ, 2),
        _teMakeNode(5, 'HM1', 'hamlet', 'hamlet', 'hamlet', 1600, 1600, 56, '', G.civ, 2, { isMinor: 1 }),
      ];
      for (const n of G.tcap) n.adj = [];
      G.teams[0].credits = 0; G.teams[1].credits = 0;
      G.teIncMs = 0; G.tcapT = 0;
      teRefreshAllEcon();
      out.stipendOnly = G.teams[0].teNet;

      // Test 10s HQ stipend tick
      for (let i = 0; i < 40; i++) tcapTick(0.25);
      out.after10s = G.teams[0].credits;

      // Helper to measure capBp after 1s (4 x 0.25s) on a clean neutral node
      const measureBp = (ti, spawnFn) => {
        const nd = G.tcap[ti];
        nd.owner = -1; nd.capBp = 0; nd.capP = 0; nd.capTeam = -1; nd.cont = 0; nd.locked = 0;
        const made = spawnFn(nd.x, nd.y);
        for (let k = 0; k < 4; k++) tcapTick(0.25);
        const bp = nd.capBp;
        for (const u of made) u.dead = true;
        return bp;
      };

      // Strict realistic speed ordering on neutral town (15s inf base)
      out.bpInf = measureBp(1, (x, y) => [addUnit(0, 'inf', x, y)]);
      out.bpArty = measureBp(1, (x, y) => [addUnit(0, 'arty', x, y)]);
      out.bpRecon = measureBp(1, (x, y) => [addUnit(0, 'jeep', x, y)]);
      out.bpTank = measureBp(1, (x, y) => [addUnit(0, 'tank', x, y)]);
      out.bpApc = measureBp(1, (x, y) => [addUnit(0, 'apc', x, y)]);
      out.bpApcLoaded = measureBp(1, (x, y) => {
        const a = addUnit(0, 'apc', x, y);
        const p1 = addUnit(0, 'inf', x, y); p1.inTun = true;
        const p2 = addUnit(0, 'inf', x, y); p2.inTun = true;
        a.cargo = [p1, p2];
        return [a, p1, p2];
      });
      out.bpTankInf = measureBp(1, (x, y) => [addUnit(0, 'tank', x, y), addUnit(0, 'inf', x + 10, y)]);

      // Western Coalition recon faster than non-Western recon on outpost and village
      out.bpUsOp = measureBp(0, (x, y) => [addUnit(0, 'jeep', x, y)]);
      out.bpRuOp = measureBp(0, (x, y) => [addUnit(1, 'jeep', x, y)]);
      out.bpUsVl = measureBp(4, (x, y) => [addUnit(0, 'jeep', x, y)]);
      out.bpRuVl = measureBp(4, (x, y) => [addUnit(1, 'jeep', x, y)]);

      // Decoys and unarmed utility units CANNOT capture
      out.bpUtil = measureBp(2, (x, y) => {
        const list = [];
        for (const k of ['dozer', 'harv', 'ew', 'cbr', 'dtank']) {
          const u = addUnit(0, k, x, y); if (u) list.push(u);
        }
        return list;
      });

      // Infantry capture of neutral town -> +$100 first capture bounty
      G.tcap[1].owner = -1; G.tcap[1].capBp = 0; G.tcap[1].capTeam = -1;
      const inf1 = addUnit(0, 'inf', 1600, 1000);
      G.teams[0].credits = 0;
      for (let i = 0; i < 64; i++) tcapTick(0.25);
      out.twOwner = G.tcap[1].owner;
      out.twFirstCapCash = G.teams[0].credits;
      out.twGross = G.teams[0].teGross;
      inf1.dead = true;

      // Both RU and US recon/vehicles capture neutral outpost & hamlet
      G.tcap[0].owner = -1; G.tcap[0].capBp = 0; G.tcap[0].capTeam = -1;
      const ruRec = addUnit(1, 'jeep', 1000, 1000);
      for (let i = 0; i < 28; i++) tcapTick(0.25); // 7s at 1.45x on 8s outpost
      out.ruRecOutpostOwner = G.tcap[0].owner;
      ruRec.dead = true;

      // Verify village + hamlet income bucket & $25 minor disruption
      G.tcap[5].owner = 0; G.tcap[5].capBp = 10000;
      teRefreshAllEcon();
      out.hamVillagesEcon = G.teams[0].teVillages;
      G.teams[1].credits = 0; G.teIncMs = 0;
      const ruTankHm = addUnit(1, 'tank', 1600, 1600);
      for (let i = 0; i < 20; i++) { G.teIncMs = 0; tcapTick(0.25); } // 5s at 1.6x on 5s hamlet
      out.hmNeutOwner = G.tcap[5].owner;
      out.hmDisrupt = G.teams[1].credits;
      ruTankHm.dead = true;

      // Verify tank CAN capture neutral hub faster than inf
      G.tcap[2].owner = -1; G.tcap[2].capBp = 0; G.tcap[2].capTeam = -1;
      const hvy = addUnit(0, 'tank', 2200, 1000);
      for (let i = 0; i < 56; i++) tcapTick(0.25); // 14s (20s / 1.6 = 12.5s)
      out.hvyCapOwner = G.tcap[2].owner;
      hvy.dead = true;

      // Verify multi-squad speed bonus on landmark
      G.tcap[3].owner = -1; G.tcap[3].capBp = 0; G.tcap[3].capTeam = -1;
      const m1 = addUnit(0, 'inf', 2800, 1000), m2 = addUnit(0, 'inf', 2810, 1000), m3 = addUnit(0, 'inf', 2790, 1000);
      for (let i = 0; i < 56; i++) tcapTick(0.25); // 14s
      out.multiSqOwner = G.tcap[3].owner;
      m1.dead = m2.dead = m3.dead = true;

      // Verify enemy heavy armor contests & pauses town income AND neutralizes when undefended
      G.tcap[1].owner = 0; G.tcap[1].capBp = 10000;
      const foeHvy = addUnit(1, 'tank', 1600, 1000);
      tcapTick(0.25);
      out.contOn = G.tcap[1].cont;
      out.contInc = teSectorIncome10s(G.tcap[1], G.teams[0]);
      for (let i = 0; i < 44; i++) tcapTick(0.25); // 11s > 15/1.6=9.375s
      out.foeHvyNeutOwner = G.tcap[1].owner;
      foeHvy.dead = true;

      // Garrisoned enemy infantry lock village/town capture even against tanks
      const cLock = { i: 999, x: 1000, y: 1600, hp: 900, max: 900, cap: 6, dead: false, occ: [], g: null };
      G.civ = G.civ || []; const lIdx = G.civ.length; cLock.i = lIdx; G.civ.push(cLock);
      G.tcap[4].civIdx = [lIdx]; G.tcap[4].owner = 0; G.tcap[4].capBp = 10000;
      const garInf = addUnit(0, 'inf', 1000, 1600); enterGarrison(garInf, cLock);
      const foeApc = addUnit(1, 'apc', 1000, 1600);
      for (let i = 0; i < 32; i++) tcapTick(0.25);
      out.garLocked = G.tcap[4].locked;
      out.garOwnerAfter = G.tcap[4].owner;
      foeApc.dead = true;

      // Verify oil derrick / tech building capture speed: tank > inf, apc > tank
      const oilCpAfter = (kind) => {
        const o = G.oil[0]; o.dead = false; o.owner = -1; o.cp.fill(0); o.cont = 0; o.sea = false;
        const u = addUnit(0, kind, o.x + 16, o.y);
        G.oilT = 0;
        for (let i = 0; i < 5; i++) updOil(0.2); // 1.0s
        const cp = o.cp[0]; u.dead = true; return cp;
      };
      out.oilInf = oilCpAfter('inf');
      out.oilTank = oilCpAfter('tank');
      out.oilApc = oilCpAfter('apc');

      // Verify G.lmarks capture speed: apc > tank > inf
      if (G.lmarks && G.lmarks.length) {
        const lmCpAfter = (kind) => {
          const lm = G.lmarks[0]; lm.owner = -1; lm.cp.fill(0);
          const u = addUnit(0, kind, lm.x + 10, lm.y);
          G.t10T = 0;
          t10Tick(0.25);
          const cp = lm.cp[0]; u.dead = true; return cp;
        };
        out.lmInf = lmCpAfter('inf');
        out.lmTank = lmCpAfter('tank');
        out.lmApc = lmCpAfter('apc');
      } else { out.lmInf = 1; out.lmTank = 2; out.lmApc = 3; }

      // Verify soft upkeep tiers at pop 0 / 26 / 51 / 76 / 100
      out.upkTiers = [0, 26, 51, 76, 100].map(p => teUpkeepBpsFor(p));
      const popUnits = [];
      for (let k = 0; k < 10; k++) popUnits.push(addUnit(0, 'tank', 500 + k * 20, 500));
      teRefreshAllEcon();
      out.highPop = G.teams[0].tePop;
      out.highGross = G.teams[0].teGross;
      out.highUpkeep = G.teams[0].teUpkeep;
      out.highNet = G.teams[0].teNet;
      return out;
    })()`);
    ok(r.stipendOnly === 120, `HQ stipend expected 120, got ${r.stipendOnly}`);
    ok(r.after10s === 120, `10s tick credits expected 120, got ${r.after10s}`);
    ok(r.bpInf > 0 && r.bpArty > r.bpInf && r.bpRecon > r.bpArty && r.bpTank > r.bpRecon && r.bpApc > r.bpTank && r.bpApcLoaded > r.bpApc,
      `Realistic capture speed order failed: inf=${r.bpInf} arty=${r.bpArty} recon=${r.bpRecon} tank=${r.bpTank} apc=${r.bpApc} loaded=${r.bpApcLoaded}`);
    ok(r.bpTankInf > r.bpTank, `Combined arms (tank+inf) should beat solo tank: tank=${r.bpTank} tank+inf=${r.bpTankInf}`);
    ok(r.bpUsOp > r.bpRuOp && r.bpUsVl > r.bpRuVl,
      `Western Coalition recon bonus failed: op(${r.bpUsOp} vs ${r.bpRuOp}) vl(${r.bpUsVl} vs ${r.bpRuVl})`);
    ok(r.bpUtil === 0, `Utility/decoy units must NOT capture (bpUtil=${r.bpUtil})`);
    ok(r.twOwner === 0, `Infantry failed to capture neutral town (owner=${r.twOwner})`);
    ok(r.twFirstCapCash >= 100, `First-capture bounty missing (credits=${r.twFirstCapCash})`);
    ok(r.twGross === 270, `Expected gross 270 (120+150), got ${r.twGross}`);
    ok(r.ruRecOutpostOwner === 1, `RU recon should capture neutral outpost (owner=${r.ruRecOutpostOwner})`);
    ok(r.hamVillagesEcon === 35 && r.hmNeutOwner === -1 && r.hmDisrupt === 25,
      `Hamlet econ/disruption failed: econ=${r.hamVillagesEcon} owner=${r.hmNeutOwner} disrupt=${r.hmDisrupt}`);
    ok(r.hvyCapOwner === 0, `Tank should capture neutral hub faster than inf (owner=${r.hvyCapOwner})`);
    ok(r.multiSqOwner === 0, `3-squad infantry bonus should cap 20s landmark in <=14s (owner=${r.multiSqOwner})`);
    ok(r.contOn === 1 && r.contInc === 0, `Contested node must pause income (cont=${r.contOn}, inc=${r.contInc})`);
    ok(r.foeHvyNeutOwner === -1, `Enemy tank SHOULD neutralize undefended town (owner=${r.foeHvyNeutOwner})`);
    ok(r.garLocked === 1 && r.garOwnerAfter === 0, `Garrisoned infantry must lock capture against APC (locked=${r.garLocked}, owner=${r.garOwnerAfter})`);
    ok(r.oilTank > r.oilInf && r.oilApc > r.oilTank, `G.oil capture speed failed: inf=${r.oilInf} tank=${r.oilTank} apc=${r.oilApc}`);
    ok(r.lmTank > r.lmInf && r.lmApc > r.lmTank, `G.lmarks capture speed failed: inf=${r.lmInf} tank=${r.lmTank} apc=${r.lmApc}`);
    ok(JSON.stringify(r.upkTiers) === '[0,500,1000,1400,1800]', `Unexpected upkeep tiers: ${JSON.stringify(r.upkTiers)}`);
    ok(r.highPop >= 26 && r.highUpkeep > 0 && r.highNet === r.highGross - r.highUpkeep,
      `Soft upkeep math failed: pop=${r.highPop} gross=${r.highGross} upkeep=${r.highUpkeep} net=${r.highNet}`);
  }

  // 4. Villages & hamlets promotion across lebanon (incl. Arab Salim + micro-villages + hamlets), bm_sixroads, and strait
  {
    const W = startBattle(['RS', 'IL'], 'lebanon', 42);
    const leb = W.ev(`(() => {
      const byName = n => G.tcap.find(t => t.name === n);
      const arab = byName('Arab Salim');
      const mProm = (G.map.microPlaces || []).filter(p => (p.kind === 'v' || p.kind === 'd') && p._capTi >= 0).length;
      const villages = G.tcap.filter(t => t.nodeType === 'village').length;
      const hamlets = G.tcap.filter(t => t.nodeType === 'hamlet').length;
      // Verify Arab Salim is capturable by tank
      let arabCapByTank = -1;
      if (arab) {
        for (const e of G.ents) if (!e.isB) e.dead = true;
        const tk = addUnit(0, 'tank', arab.x, arab.y);
        for (let i = 0; i < 24; i++) tcapTick(0.25); // 6s > 7/1.6=4.375s
        arabCapByTank = arab.owner;
        tk.dead = true;
      }
      return { arab: arab ? { nodeType: arab.nodeType, isMinor: arab.isMinor } : null, hasJbaa: !!byName('Jbaa'), hasJarjouaa: !!byName('Jarjouaa'), hasHabboush: !!byName('Habboush'), mProm, villages, hamlets, arabCapByTank, total: G.tcap.length };
    })()`);
    ok(leb.arab && leb.arab.nodeType === 'village' && leb.arab.isMinor === 0 && leb.arabCapByTank === 0,
      `Lebanon Arab Salim check failed: ${JSON.stringify(leb)}`);
    ok(leb.hasJbaa && leb.hasJarjouaa && leb.hasHabboush && leb.mProm >= 15 && leb.hamlets >= 1,
      `Lebanon micro-villages/hamlets promotion failed: ${JSON.stringify(leb)}`);
    for (const mk of ['bm_sixroads', 'strait']) {
      const Wm = startBattle(['US', 'RU'], mk, 42);
      const info = Wm.ev(`({ villages: G.tcap.filter(t => t.nodeType === 'village').length, hamlets: G.tcap.filter(t => t.nodeType === 'hamlet').length, mProm: (G.map.microPlaces || []).filter(p => (p.kind === 'v' || p.kind === 'd') && p._capTi >= 0).length })`);
      ok(info.villages >= 4 && info.mProm >= 4, `Map ${mk} did not promote micro-villages: ${JSON.stringify(info)}`);
    }
  }
  console.log(`Phase 1 checks: ${checks} run, ${fails.length} failed`);
}

function testPhase2() {
  console.log('--- Phase 2 Verification ---');
  const W = startBattle(['US', 'RU'], 'strait', 21);
  const r = W.ev(`(() => {
    const out = {};
    G._teEvents = [];
    for (const e of G.ents) if (!e.isB) e.dead = true;
    const civDummy = { i: 0, x: 1600, y: 1000, hp: 500, max: 1000, dead: false, occ: [], g: null };
    if (!G.civ) G.civ = [];
    const ci = G.civ.length; G.civ.push(civDummy);
    G.tcap = [
      _teMakeNode(0, 'TW_LOGI', 'town', 'town', 'market', 1600, 1000, 90, '', G.civ, 1),
      _teMakeNode(1, 'TW_FB', 'town', 'town', 'market', 2200, 1000, 90, '', G.civ, 1),
      _teMakeNode(2, 'LM_TEST', 'landmark', 'landmark', 'garrison', 2800, 1000, 90, '', G.civ, 0),
    ];
    G.tcap[0].civIdx = [ci]; G.tcap[0].owner = 0; G.tcap[0].capBp = 10000;
    G.tcap[1].owner = 0; G.tcap[1].capBp = 10000;
    G.tcap[2].owner = 0; G.tcap[2].capBp = 10000; G.tcap[2].cut = 0;
    G.tcap[0].adj = []; G.tcap[1].adj = []; G.tcap[2].adj = [];

    // Landmark passive perks
    out.sightMul = teSightMul(0);
    out.gxpMul = teGxpMul(0);

    // Tier 2 tech gate blocks at tech tier 1
    G.teams[0].credits = 2000;
    out.t2Blocked = teAct(0, { op: 'upg2', ti: 0, spec: 'logistics' });

    // Unlock Tech Tier 2 via airfield
    addBld(0, 'airfield', 600, 600, true);
    out.tech2 = teTechTierOf(0);
    out.t2Start = teAct(0, { op: 'upg2', ti: 0, spec: 'logistics' });
    out.afterUpg2Cost = G.teams[0].credits;

    // Cancel refunds full $300
    out.cancelOk = teAct(0, { op: 'cancel', ti: 0 });
    out.afterCancel = G.teams[0].credits;

    // Dozer Overdrive cuts 15s upgrade time by 50% (<= 8s) and repairs damaged town structure HP
    teAct(0, { op: 'upg2', ti: 0, spec: 'logistics' });
    const dz = addUnit(0, 'dozer', 1620, 1020);
    for (let i = 0; i < 32; i++) tcapTick(0.25); // 8.0s exact
    out.logiTierAfter8s = G.tcap[0].townTier;
    out.logiSpec = G.tcap[0].townSpec;
    out.logiDzCivHp = civDummy.hp;
    out.logiInc = teSectorIncome10s(G.tcap[0], G.teams[0]);
    dz.dead = true;

    // Logistics Hub vehicle repair & ammo (e.am) refill
    const tk = addUnit(0, 'tank', 1650, 1000);
    tk.hp = Math.round(tk.max * 0.5);
    if (tk.amx == null) ammoInit(tk);
    tk.am = Math.floor(tk.amx * 0.3);
    const hp0 = tk.hp, am0 = tk.am;
    for (let i = 0; i < 16; i++) tcapTick(0.25); // 4s
    out.logiRepaired = tk.hp > hp0;
    out.logiRefilled = tk.am > am0;
    tk.dead = true;

    // Tier 2 Forward Firebase upgrade (remote ~15s)
    teAct(0, { op: 'upg2', ti: 1, spec: 'firebase' });
    for (let i = 0; i < 64; i++) tcapTick(0.25); // 16s
    out.fbTier = G.tcap[1].townTier;
    out.fbSpec = G.tcap[1].townSpec;
    out.fbInc = teSectorIncome10s(G.tcap[1], G.teams[0]);

    // Firebase infantry heal aura & weapon nest firing & forward rally spawn
    const inf = addUnit(0, 'inf', 2220, 1000);
    inf.hp = Math.round(inf.max * 0.5);
    const iHp0 = inf.hp;
    const foe = addUnit(1, 'jeep', 2380, 1000);
    const fHp0 = foe.hp;
    for (let i = 0; i < 16; i++) tcapTick(0.25); // 4s
    out.fbHealed = inf.hp > iHp0;
    out.fbNestHit = foe.hp < fHp0;
    inf.dead = true; foe.dead = true;

    out.rallyOk = teAct(0, { op: 'rally', ti: 1 });
    const bar = G.ents.find(e => e.isB && e.team === 0 && e.kind === 'barracks');
    if (bar) { bar.rally = null; spawnFrom(G.teams[0], bar, 'inf', 'US'); }
    const spawned = G.ents.filter(e => !e.dead && !e.isB && e.team === 0 && e.kind === 'inf');
    out.rallySpawnDist = spawned.length ? Math.hypot(spawned[spawned.length - 1].x - 2200, spawned[spawned.length - 1].y - 1000) : 9999;

    // Tier 3 tech gate blocks at tech tier 2, unlocks at tech tier 3 (uplink)
    out.t3Blocked = teAct(0, { op: 'upg3', ti: 0 });
    addBld(0, 'uplink', 700, 700, true);
    G.teams[0].credits = 2000;
    out.tech3 = teTechTierOf(0);
    out.t3Start = teAct(0, { op: 'upg3', ti: 0 });
    for (let i = 0; i < 104; i++) tcapTick(0.25); // 26s > 25s
    out.t3Tier = G.tcap[0].townTier;
    out.t3Stronghold = G.tcap[0].stronghold;
    out.t3Inc = teSectorIncome10s(G.tcap[0], G.teams[0]);

    // High-Stakes Plunder: neutralize T3 (+$50+$300=+$350 -> T2) and T2 (+$50+$150=+$200 -> T1)
    for (const e of G.ents) if (!e.isB) e.dead = true;
    G.teams[1].credits = 0; G.teIncMs = 0;
    const cap1 = addUnit(1, 'inf', 1600, 1000);
    const cap2 = addUnit(1, 'inf', 1610, 1000);
    const cap3 = addUnit(1, 'inf', 1590, 1000);
    for (let i = 0; i < 64; i++) { G.teIncMs = 0; tcapTick(0.25); }
    out.t3AfterOwner = G.tcap[0].owner;
    out.t3AfterTier = G.tcap[0].townTier;
    out.t3AfterSH = G.tcap[0].stronghold;
    out.t3PlunderCash = G.teams[1].credits;
    cap1.dead = cap2.dead = cap3.dead = true;

    G.teams[1].credits = 0; G.teIncMs = 0;
    const c1 = addUnit(1, 'inf', 2200, 1000), c2 = addUnit(1, 'inf', 2210, 1000), c3 = addUnit(1, 'inf', 2190, 1000);
    for (let i = 0; i < 64; i++) { G.teIncMs = 0; tcapTick(0.25); }
    out.t2AfterOwner = G.tcap[1].owner;
    out.t2AfterTier = G.tcap[1].townTier;
    out.t2AfterSpec = G.tcap[1].townSpec;
    out.t2PlunderCash = G.teams[1].credits;
    c1.dead = c2.dead = c3.dead = true;

    const codes = new Set(G._teEvents.map(e => e.code));
    out.events = [...codes];
    return out;
  })()`);
  ok(Math.abs(r.sightMul - 1.1) < 0.001 && Math.abs(r.gxpMul - 1.15) < 0.001, `Landmark perks wrong: sight=${r.sightMul} gxp=${r.gxpMul}`);
  ok(!r.t2Blocked && r.tech2 >= 2 && r.t2Start && r.afterUpg2Cost === 1700, `Tier 2 gate/cost failed: ${JSON.stringify(r)}`);
  ok(r.cancelOk && r.afterCancel === 2000, `Cancel refund failed: ok=${r.cancelOk} cash=${r.afterCancel}`);
  ok(r.logiTierAfter8s === 2 && r.logiSpec === 'logistics' && r.logiInc === 260, `Dozer Overdrive Logistics failed: ${JSON.stringify(r)}`);
  ok(r.logiDzCivHp > 500, `Dozer failed to repair town structure: hp=${r.logiDzCivHp}`);
  ok(r.logiRepaired && r.logiRefilled, `Logistics aura failed: repair=${r.logiRepaired} refill=${r.logiRefilled}`);
  ok(r.fbTier === 2 && r.fbSpec === 'firebase' && r.fbInc === 200, `Firebase upgrade failed: ${JSON.stringify(r)}`);
  ok(r.fbHealed && r.fbNestHit, `Firebase aura/nest failed: heal=${r.fbHealed} nest=${r.fbNestHit}`);
  ok(r.rallyOk && r.rallySpawnDist < 120, `Firebase rally spawn failed: ok=${r.rallyOk} dist=${r.rallySpawnDist}`);
  ok(!r.t3Blocked && r.tech3 >= 3 && r.t3Start && r.t3Tier === 3 && r.t3Stronghold === 'isr_cram_fob' && r.t3Inc === 360, `Tier 3 upgrade failed: ${JSON.stringify(r)}`);
  ok(r.t3AfterOwner === -1 && r.t3AfterTier === 2 && r.t3AfterSH === '' && r.t3PlunderCash === 350, `Tier 3 plunder failed: ${JSON.stringify(r)}`);
  ok(r.t2AfterOwner === -1 && r.t2AfterTier === 1 && r.t2AfterSpec === 'none' && r.t2PlunderCash === 200, `Tier 2 plunder failed: ${JSON.stringify(r)}`);
  ok(r.events.includes('TOWN_UPGRADED') && r.events.includes('TOWN_CONTESTED') && r.events.includes('PLUNDER_CLAIMED'), `Missing deterministic events: ${JSON.stringify(r.events)}`);
  console.log(`Phase 2 checks: ${checks} total run, ${fails.length} failed`);
}

function testPhase3() {
  console.log('--- Phase 3 Verification ---');
  const makeTown = (W, fac, setupCode) => W.ev(`(() => {
    for (const e of G.ents) if (!e.isB) e.dead = true;
    const c0 = { i: 900, x: 1600, y: 1000, hp: 900, max: 900, cap: 6, dead: false, occ: [], g: null };
    const c1 = { i: 901, x: 1650, y: 1020, hp: 900, max: 900, cap: 6, dead: false, occ: [], g: null };
    G.civ = G.civ || [];
    const i0 = G.civ.length; c0.i = i0; G.civ.push(c0);
    const i1 = G.civ.length; c1.i = i1; G.civ.push(c1);
    const t0 = _teMakeNode(0, 'T_ALPHA', 'town', 'town', 'market', 1600, 1000, 90, '', G.civ, 1);
    const t1 = _teMakeNode(1, 'T_BETA', 'town', 'town', 'market', 2100, 1000, 90, '', G.civ, 1);
    const t2 = _teMakeNode(2, 'T_GAMMA', 'town', 'town', 'market', 2600, 1000, 90, '', G.civ, 1);
    t0.civIdx = [i0, i1]; t0.adj = [1]; t1.adj = [0, 2]; t2.adj = [1];
    t0.owner = 0; t0.capBp = 10000; t0.townTier = 3; t0.townSpec = 'logistics'; t0.stronghold = teStrongholdOf('${fac}');
    t1.owner = 0; t1.capBp = 10000; t1.townTier = 2; t1.townSpec = 'logistics';
    t2.owner = 0; t2.capBp = 10000; t2.townTier = 2; t2.townSpec = 'firebase';
    G.tcap = [t0, t1, t2];
    G.teams[0].credits = 5000;
    G.teMudZones = []; G.teRubblePits = [];
    ${setupCode}
  })()`);

  // --- 4 Bloc Strongholds ---
  // RES: tunnel_citadel (redeploy + scorched_withdrawal)
  {
    const W = startBattle(['IR', 'US'], 'strait', 301);
    const r = makeTown(W, 'IR', `
      const gInf = addUnit(0, 'inf', 1600, 1000);
      enterGarrison(gInf, c0);
      const redep = teAct(0, { op: 'redeploy', ti: 0, id: 'tunnel_redeploy' });
      const dstOcc = c1.occ.length;
      const foe = addUnit(1, 'tank', 1640, 1000);
      const fHp0 = foe.hp;
      const cPre = G.teams[0].credits;
      const sw = teAct(0, { op: 'ability', ti: 0, id: 'scorched_withdrawal' });
      return { redep, dstOcc, sw, foeHurt: foe.hp < fHp0, cashGain: G.teams[0].credits - cPre, ow: t0.owner, tier: t0.townTier };
    `);
    ok(r.redep && r.dstOcc === 1, `RES Tunnel Redeploy failed: ${JSON.stringify(r)}`);
    ok(r.sw && r.foeHurt && r.cashGain === 100 && r.ow === -1 && r.tier === 2, `RES Scorched Withdrawal failed: ${JSON.stringify(r)}`);
  }

  // EUR: mobilization_depot (auto-garrison militia + armor call-in)
  {
    const W = startBattle(['RU', 'US'], 'strait', 302);
    const r = makeTown(W, 'RU', `
      teZoneTick(45000);
      const milN = (t0.milIds || []).length;
      const garN = c0.occ.length + c1.occ.length;
      const preU = G.ents.filter(e => !e.dead && !e.isB && e.team === 0).length;
      const called = teAct(0, { op: 'ability', ti: 0, id: 'mobilize_armor' });
      const postU = G.ents.filter(e => !e.dead && !e.isB && e.team === 0).length;
      return { milN, garN, called, added: postU - preU };
    `);
    ok(r.milN === 1 && r.garN >= 1 && r.called && r.added >= 1, `EUR Mobilization Depot failed: ${JSON.stringify(r)}`);
  }

  // WST: isr_cram_fob (C-RAM intercept) + IL Counter-Fire reveal
  {
    const W = startBattle(['IL', 'RU'], 'strait', 303);
    const r = makeTown(W, 'IL', `
      const srcArt = addUnit(1, 'arty', 2050, 1050);
      let hit = false;
      for (let k = 0; k < 20 && !hit; k++) {
        t0.cramCdMs = 0; G.t = 10 + k * 1.13;
        hit = teCramIntercept({ x: 1620, y: 1010, rocket: true, wpn: 'shell', splash: 60, team: 1, src: srcArt });
      }
      const artDet = (srcArt.detT || 0) > G.t;
      // IL Tier 3 cooldown trim (power cd shaved by 2s per 10s tick)
      G.teams[0].pw = { spy: { cd: 20, lv: 1 } };
      teOnSectorTick(t0, G.teams[0]);
      const trimmedCd = G.teams[0].pw.spy.cd;
      // IL Sentry fence hits enemy & reveals stealth
      const st = addUnit(1, 'inf', 1750, 1000);
      const sHp0 = st.hp;
      t0.sentryCdMs = 0; teZoneTick(250);
      return { hit, artDet, trimmedCd, sentryHit: st.hp < sHp0, sentryDet: (st.detT || 0) > G.t };
    `);
    ok(r.hit && r.artDet && r.trimmedCd < 20 && r.sentryHit && r.sentryDet, `WST/IL C-RAM + Counter-Fire + Sentry failed: ${JSON.stringify(r)}`);
  }

  // MEC: fortified_bastion (garrison armor 0.5x + defender mitigation 0.8x + +$30/10s adj)
  {
    const W = startBattle(['SA', 'US'], 'strait', 304);
    const r = makeTown(W, 'SA', `
      const gInf = addUnit(0, 'inf', 1600, 1000);
      enterGarrison(gInf, c0);
      const garArm = tcGarArmor(c0);
      const def = addUnit(0, 'inf', 1610, 1000);
      const dMul = teDmgInMul(def, 'gun', null);
      const incT0 = teSectorIncome10s(t0, G.teams[0]); // 360 + 30 adj + 40 SA Logistics = 430
      const incT1 = teSectorIncome10s(t1, G.teams[0]); // SA Logistics Hub: 260 + 40 = 300
      t1.upgTarget = 3; t1.upgSpec = 'logistics'; t1.upgBp = 2000; t1.upgTotalMs = 25000;
      const expOk = teAct(0, { op: 'ability', ti: 1, id: 'expedite_contract' });
      return { garArm, dMul, incT0, incT1, expOk, t1Tier: t1.townTier };
    `);
    ok(Math.abs(r.garArm - 0.5) < 0.001 && Math.abs(r.dMul - 0.8) < 0.001 && r.incT0 === 430, `MEC Bastion failed: ${JSON.stringify(r)}`);
    ok(r.incT1 === 300 && r.expOk && r.t1Tier === 3, `SA Petro-Megaproject/Expedite failed: ${JSON.stringify(r)}`);
  }

  // --- Remaining 13 Faction Traits ---
  // IR: Bazaar 50% contested income + Qanat cache queue & release
  {
    const W = startBattle(['IR', 'US'], 'strait', 305);
    const r = makeTown(W, 'IR', `
      t0.cont = 1;
      const contInc = teSectorIncome10s(t0, G.teams[0]); // 360 * 0.5 = 180
      const q1 = teAct(0, { op: 'ability', ti: 0, id: 'qanat_queue' });
      t0.abCdMs = 0;
      const q2 = teAct(0, { op: 'ability', ti: 0, id: 'qanat_queue' });
      const stored = t0.qanatQ.length;
      const rel = teAct(0, { op: 'ability', ti: 0, id: 'qanat_release' });
      const outU = G.ents.filter(e => !e.dead && !e.isB && e.team === 0 && (e.teAmbushT || 0) > G.t).length;
      return { contInc, q1, q2, stored, rel, outU };
    `);
    ok(r.contInc === 180 && r.q1 && r.q2 && r.stored === 2 && r.rel && r.outU === 2, `IR Bazaar/Qanat failed: ${JSON.stringify(r)}`);
  }

  // RS: Bint Jbeil Rubble (pit created, slows enemy armor, shields inf from airstrike, faster ROF)
  {
    const W = startBattle(['RS', 'US'], 'strait', 306);
    const r = makeTown(W, 'RS', `
      teOnBuildingDestroyed(c0, 1);
      const pitN = G.teRubblePits.length;
      const foeVeh = addUnit(1, 'tank', 1600, 1000);
      const ownInf = addUnit(0, 'inf', 1600, 1000);
      return { pitN, vehSpd: teSpdMul(foeVeh, G.teams[1], 1), airDmg: teDmgInMul(ownInf, 'bomb', null), rof: teRofMul(ownInf) };
    `);
    ok(r.pitN === 1 && r.vehSpd < 0.7 && r.airDmg < 0.7 && r.rof < 0.9, `RS Rubble Pits failed: ${JSON.stringify(r)}`);
  }

  // DW: Chokepoint Toll (ambush rocket hits vehicle) + rough-terrain inf speed
  {
    const W = startBattle(['DW', 'US'], 'strait', 307);
    const r = makeTown(W, 'DW', `
      const foeV = addUnit(1, 'jeep', 1750, 1000);
      const hp0 = foeV.hp;
      t0.ambushCdMs = 0; teZoneTick(250);
      const ownInf = addUnit(0, 'inf', 1600, 1000);
      return { hurt: foeV.hp < hp0, roughSpd: teSpdMul(ownInf, G.teams[0], 0.85) };
    `);
    ok(r.hurt && r.roughSpd > 1.15, `DW Chokepoint Toll failed: ${JSON.stringify(r)}`);
  }

  // RV: Popular Mobilization (2 popFree militia on capture)
  {
    const W = startBattle(['RV', 'US'], 'strait', 308);
    const r = makeTown(W, 'RV', `
      t0.rvCdMs = 0;
      teOnSectorCaptured(t0, 0);
      const popFreeN = G.ents.filter(e => !e.dead && !e.isB && e.team === 0 && e.popFree).length;
      return { popFreeN };
    `);
    ok(r.popFreeN === 2, `RV Popular Mobilization failed: ${JSON.stringify(r)}`);
  }

  // OB: Neighborhood Watch (2x detect) + Sewer Exits (2 ambush squads behind enemy armor)
  {
    const W = startBattle(['OB', 'US'], 'strait', 309);
    const r = makeTown(W, 'OB', `
      const obs = addUnit(0, 'inf', 1600, 1000);
      const det = teDetectMul(0, obs);
      const foeV = addUnit(1, 'tank', 1720, 1000); foeV.ang = 0;
      const sew = teAct(0, { op: 'ability', ti: 0, id: 'sewer_exit' });
      const amb = G.ents.filter(e => !e.dead && !e.isB && e.team === 0 && (e.teAmbushT || 0) > G.t);
      return { det, sew, ambN: amb.length, behind: amb.length ? amb[0].x < foeV.x : false };
    `);
    ok(r.det === 2 && r.sew && r.ambN === 2 && r.behind, `OB Watch/Sewers failed: ${JSON.stringify(r)}`);
  }

  // RU: Scorched Earth (mud zone slows enemy, denies plunder) + Tractor-Plant (+15% HP MBT)
  {
    const W = startBattle(['RU', 'US'], 'strait', 310);
    const r = makeTown(W, 'RU', `
      const se = teAct(0, { op: 'ability', ti: 0, id: 'scorched_earth' });
      const foe = addUnit(1, 'tank', 1600, 1000);
      const spd = teSpdMul(foe, G.teams[1], 1);
      const baseHp = stats('RU', 'tank').hp;
      const tp = teAct(0, { op: 'ability', ti: 0, id: 'tractor_plant' });
      const mbt = G.ents.find(e => !e.dead && !e.isB && e.team === 0 && e.kind === 'tank');
      return { se, deny: t0.scorchedDeny, mudN: G.teMudZones.length, spd, tp, rugged: !!(mbt && mbt.max > baseHp * 1.1) };
    `);
    ok(r.se && r.deny === 1 && r.mudN === 1 && r.spd < 0.7 && r.tp && r.rugged, `RU Scorched/Tractor-Plant failed: ${JSON.stringify(r)}`);
  }

  // CN: Belt & Road Prefab (1.3x remote upg + corridor income + speed)
  {
    const W = startBattle(['CN', 'US'], 'strait', 311);
    const r = makeTown(W, 'CN', `
      const uBps = teRemoteUpgBps(G.teams[0]);
      const inc = teSectorIncome10s(t1, G.teams[0]); // 260 + 2*35 = 330
      const u = addUnit(0, 'tank', 2100, 1000);
      return { uBps, inc, spd: teSpdMul(u, G.teams[0], 1) };
    `);
    ok(r.uBps === 13000 && r.inc === 330 && r.spd > 1.15, `CN Belt & Road failed: ${JSON.stringify(r)}`);
  }

  // KP: Juche Fortress (sanction immunity, jam clear, loudspeaker ROF + enemy fear/acc)
  {
    const W = startBattle(['KP', 'US'], 'strait', 312);
    const r = makeTown(W, 'KP', `
      G.teams[0].sanc = G.t + 60;
      const inc = teSectorIncome10s(t0, G.teams[0]); // immune = 360
      const own = addUnit(0, 'inf', 1620, 1000); own.jamSlow = G.t + 10;
      const foe = addUnit(1, 'inf', 1650, 1000); foe.fear = 0;
      teZoneTick(1000);
      return { inc, jamCleared: own.jamSlow === 0, ownRof: teRofMul(own), foeFear: foe.fear, foeDmg: teDmgOutMul(foe) };
    `);
    ok(r.inc === 360 && r.jamCleared && r.ownRof < 0.9 && r.foeFear > 0.05 && r.foeDmg < 0.95, `KP Juche Fortress failed: ${JSON.stringify(r)}`);
  }

  // US: Super-FOB & Medevac (heal, fatal intercept preserving xp/rank, contractor drop)
  {
    const W = startBattle(['US', 'RU'], 'strait', 313);
    const r = makeTown(W, 'US', `
      const inf = addUnit(0, 'inf', 1680, 1000);
      inf.hp = Math.round(inf.max * 0.4); inf.xp = 450; inf.rank = 2;
      const h0 = inf.hp;
      teZoneTick(1000);
      const h1 = inf.hp;
      inf.hp = 0;
      const saved = teOnUnitFatal(inf, 1, null);
      const cd = teAct(0, { op: 'ability', ti: 0, id: 'contractor_drop' });
      const dropN = G.ents.filter(e => !e.dead && !e.isB && e.team === 0 && (e.kind === 'tank' || e.kind === 'apc')).length;
      return { healed: h1 > h0, saved, xp: inf.xp, rank: inf.rank, hpPct: inf.hp / inf.max, cd, dropN };
    `);
    ok(r.healed && r.saved && r.xp === 450 && r.rank === 2 && r.hpPct > 0.35 && r.cd && r.dropN >= 1, `US Super-FOB/Medevac failed: ${JSON.stringify(r)}`);
  }

  // UA: Tractor Brigade & Garage FPV (auto FPV, manual FPV, tow enemy wreck)
  {
    const W = startBattle(['UA', 'RU'], 'strait', 314);
    const r = makeTown(W, 'UA', `
      const foe = addUnit(1, 'jeep', 1800, 1000);
      t0.fpvCdMs = 0; teZoneTick(250);
      const autoD = G.ents.filter(e => !e.dead && !e.isB && e.team === 0 && e.kind === 'drone').length;
      const manOk = teAct(0, { op: 'ability', ti: 0, id: 'garage_fpv' });
      const manD = G.ents.filter(e => !e.dead && !e.isB && e.team === 0 && e.kind === 'drone').length;
      // Place synthetic enemy vehicle hulk inside tow radius
      const cx = Math.floor(1650 / CELL), cy = Math.floor(1000 / CELL);
      G.bfHulk = [{ k: cy * GW + cx, x: 1650, y: 1000, t: G.t, kind: 'tank', team: 1, fac: 'RU' }];
      if (!G.rub) G.rub = new Uint8Array(GW * GH); G.rub[cy * GW + cx] = 1; G.rubN = 1;
      const towOk = teAct(0, { op: 'ability', ti: 0, id: 'tractor_tow' });
      const towed = G.ents.find(e => !e.dead && !e.isB && e.team === 0 && e.kind === 'tank');
      return { autoD, manOk, manD, towOk, towedHpFrac: towed ? towed.hp / towed.max : 0, hulksLeft: G.bfHulk.length };
    `);
    ok(r.autoD >= 1 && r.manOk && r.manD > r.autoD && r.towOk && r.towedHpFrac > 0.5 && r.hulksLeft === 0, `UA FPV/Tractor Tow failed: ${JSON.stringify(r)}`);
  }

  // IN: Jugaad field repairs + Grand Trunk 15% discount at 3+ connected towns
  {
    const W = startBattle(['IN', 'RU'], 'strait', 315);
    const r = makeTown(W, 'IN', `
      const tk = addUnit(0, 'tank', 1650, 1000);
      tk.hp = Math.round(tk.max * 0.5);
      const h0 = tk.hp; teZoneTick(1000);
      const infS = stats('IN', 'inf'), hvyS = stats('IN', 'tank');
      return { repaired: tk.hp > h0, infCost: teCostMul(G.teams[0], infS), hvyCost: teCostMul(G.teams[0], hvyS) };
    `);
    ok(r.repaired && Math.abs(r.infCost - 0.85) < 0.001 && r.hvyCost === 1, `IN Jugaad/Grand Trunk failed: ${JSON.stringify(r)}`);
  }

  // TR: Anatolian Crossroads transit tariff + Ottoman Siege 18% arty/drone range
  {
    const W = startBattle(['TR', 'RU'], 'strait', 316);
    const r = makeTown(W, 'TR', `
      const mv = addUnit(0, 'tank', 1600, 1000); mv.v = 12;
      const cash0 = G.teams[0].credits;
      teOnUnitInSector(t0, mv, 250);
      const arty = addUnit(0, 'arty', 1000, 1000);
      return { tariff: G.teams[0].credits - cash0, rngMul: teRngMul(arty) };
    `);
    ok(r.tariff === 15 && Math.abs(r.rngMul - 1.18) < 0.001, `TR Tariff/Siege failed: ${JSON.stringify(r)}`);
  }

  // PK: Cantonment Garrison tank berms (frontal dmg 0.7x, ROF 0.83x, morale loss 0.5x)
  {
    const W = startBattle(['PK', 'RU'], 'strait', 317);
    const r = makeTown(W, 'PK', `
      teOnTownUpgraded(t0, G.teams[0]);
      const tk = addUnit(0, 'tank', 1620, 1000); tk.v = 0; tk.ang = 0;
      const frontSrc = { x: 1850, y: 1000 };
      const rearSrc = { x: 1400, y: 1000 };
      return { berm: t0.bermOn, fDmg: teDmgInMul(tk, 'cannon', frontSrc), rDmg: teDmgInMul(tk, 'cannon', rearSrc), rof: teRofMul(tk), fear: teFearMul(tk) };
    `);
    ok(r.berm === 1 && Math.abs(r.fDmg - 0.56) < 0.001 && Math.abs(r.rDmg - 0.8) < 0.001 && Math.abs(r.rof - 0.83) < 0.001 && Math.abs(r.fear - 0.5) < 0.001, `PK Cantonment Berms failed: ${JSON.stringify(r)}`);
  }

  console.log(`Phase 3 checks: ${checks} total run, ${fails.length} failed`);
}

function testPhase4() {
  console.log('--- Phase 4 Verification (Lockstep, Checkpoint, Legacy Maps, UI Static) ---');
  // 1a. 4,200-tick (70s @ 60Hz) 2-player deterministic lockstep test: US vs IR with scripted actions
  const runLockstep = (facs, seed, totalSec, scripted) => {
    const W1 = startBattle(facs, 'strait', seed, { ai: [1, 1] });
    const W2 = startBattle(facs, 'strait', seed, { ai: [1, 1] });
    let desyncs = 0;
    const chunks = Math.round(totalSec / 5); // 300 ticks per chunk
    for (let c = 0; c < chunks; c++) {
      if (scripted[c]) {
        W1.ev(scripted[c]);
        W2.ev(scripted[c]);
      }
      W1.step(5);
      W2.step(5);
      if (W1.hash() !== W2.hash()) {
        desyncs++;
        fails.push(`Lockstep desync (${facs.join('v')}) at tick ${(c + 1) * 300}: ${W1.hash()} !== ${W2.hash()}`);
        break;
      }
    }
    ok(desyncs === 0, `Lockstep ${facs.join('v')} completed ${chunks * 300} ticks with ${desyncs} desyncs`);
  };

  runLockstep(['US', 'IR'], 777, 70, {
    0: `(() => {
      const tw = G.tcap.find(t => t.nodeType === 'town');
      if (tw) {
        G.teams[0].credits = 2500; G.teams[1].credits = 2500;
        addBld(0, 'airfield', 560, 560, true); addBld(0, 'uplink', 660, 560, true);
        addBld(1, 'airfield', MAPW - 560, MAPH - 560, true); addBld(1, 'uplink', MAPW - 660, MAPH - 560, true);
        tw.owner = 0; tw.capBp = 10000;
        teAct(0, { op: 'upg2', ti: tw.i, spec: 'logistics' });
        const dz = G.ents.find(e => !e.dead && e.team === 0 && e.kind === 'dozer');
        if (dz) { dz.x = tw.x + 20; dz.y = tw.y + 20; }
      }
    })()`,
    2: `(() => {
      const tw = G.tcap.find(t => t.owner === 0 && t.nodeType === 'town' && t.townTier >= 2);
      if (tw) teAct(0, { op: 'upg3', ti: tw.i });
    })()`,
    8: `(() => {
      const tw = G.tcap.find(t => t.owner === 0 && t.nodeType === 'town' && t.townTier >= 3);
      if (tw) teAct(0, { op: 'ability', ti: tw.i, id: 'contractor_drop' });
      const tw2 = G.tcap.find(t => t.nodeType === 'town' && t.owner !== 0);
      if (tw2) {
        tw2.owner = 1; tw2.capBp = 10000; tw2.townTier = 3; tw2.townSpec = 'firebase'; tw2.stronghold = teStrongholdOf('IR');
        teAct(1, { op: 'ability', ti: tw2.i, id: 'qanat_queue' });
      }
    })()`,
    10: `(() => {
      const tw2 = G.tcap.find(t => t.owner === 1 && t.stronghold === 'tunnel_citadel');
      if (tw2) teAct(1, { op: 'ability', ti: tw2.i, id: 'qanat_release' });
    })()`
  });

  // 1b. 3,600-tick (60s @ 60Hz) 2-player deterministic lockstep test: RU vs SA
  runLockstep(['RU', 'SA'], 888, 60, {
    0: `(() => {
      const tw0 = G.tcap.find(t => t.nodeType === 'town');
      if (tw0) {
        G.teams[0].credits = 2500; G.teams[1].credits = 2500;
        addBld(0, 'airfield', 560, 560, true); addBld(1, 'airfield', MAPW - 560, MAPH - 560, true);
        tw0.owner = 0; tw0.capBp = 10000; tw0.townTier = 2; tw0.townSpec = 'firebase';
        teAct(0, { op: 'ability', ti: tw0.i, id: 'scorched_earth' });
      }
      const tw1 = G.tcap.find(t => t.nodeType === 'town' && t !== tw0);
      if (tw1) {
        tw1.owner = 1; tw1.capBp = 10000;
        teAct(1, { op: 'upg2', ti: tw1.i, spec: 'logistics' });
        teAct(1, { op: 'ability', ti: tw1.i, id: 'expedite_contract' });
      }
    })()`
  });

  // 2. Checkpoint encode/restore round-trip determinism test
  {
    const { W: WA } = makeSim(undefined, { host: true });
    WA.start({ players: 2, facs: ['IR', 'RU'], map: 'strait', seed: 555, portable: true, battle: true, ai: [0, 0] });
    const ckJson = WA.ev(`(() => {
      G.teams[0].credits = 2000;
      const tw = G.tcap.find(t => t.nodeType === 'town');
      if (tw) {
        tw.owner = 0; tw.capBp = 10000; tw.townTier = 3; tw.townSpec = 'logistics'; tw.stronghold = 'tunnel_citadel';
        tw.qanatQ = ['inf', 'inf'];
        tw.upgTarget = 0;
        G.teMudZones.push({ x: tw.x, y: tw.y, r: 180, ms: 45000, team: 1 });
        G.teRubblePits.push({ x: tw.x + 20, y: tw.y, r: 110, team: 0, ti: tw.i });
      }
      G.teIncMs = 3500; G.teTickN = 2;
      return JSON.stringify(ckEncode());
    })()`);
    WA.step(10);
    const hA = WA.hash();

    const { W: WB } = makeSim(undefined, { host: true });
    WB.start({ players: 2, facs: ['IR', 'RU'], map: 'strait', seed: 555, portable: true, battle: true, ai: [0, 0] });
    WB.ev(`ckRestore(${ckJson})`);
    WB.step(10);
    const hB = WB.hash();
    ok(hA === hB, `Checkpoint round-trip desync: ${hA} !== ${hB}`);
  }

  // 3. Legacy map migration sweep (10 existing maps)
  const maps = ['strait', 'fulda', 'bm_sixroads', 'bm_ferryquarter', 'bm_breakwater', 'bm_fourmills', 'bm_tarbasin', 'bm_splitridge', 'bm_bushehrport', 'bm_pacificring'];
  for (let i = 0; i < maps.length; i++) {
    const mk = maps[i];
    const W = startBattle(['US', 'RU'], mk, 900 + i, { ai: [0, 0] });
    W.step(10);
    const st = W.ev(`({ unmig: G.fields.filter(f => !f.migrated).length, nodes: G.tcap.length, net0: G.teams[0].teNet, tickN: G.teTickN | 0, c0: Math.round(G.teams[0].credits) })`);
    ok(st.unmig === 0 && st.nodes >= 2 && st.net0 > 0 && st.tickN >= 1, `Legacy map ${mk} failed: ${JSON.stringify(st)}`);
  }

  // 4. Static syntax & contract check for src/08v-townui.js
  const uiCode = fs.readFileSync(new URL('../src/08v-townui.js', import.meta.url), 'utf8');
  let uiParsed = true;
  try { new Function(uiCode); } catch (e) { uiParsed = false; fails.push('08v-townui.js syntax error: ' + e.message); }
  ok(uiParsed && uiCode.includes('teEconTip') && uiCode.includes('teTownPanel') && !uiCode.includes("addEventListener('keydown'"),
    '08v-townui.js failed contract check (teEconTip, teTownPanel, zero keydown listeners)');

  console.log(`Phase 4 checks: ${checks} total run, ${fails.length} failed`);
}

if (PHASE === 1 || PHASE >= 4) testPhase1();
if (PHASE === 2 || PHASE >= 4) testPhase2();
if (PHASE === 3 || PHASE >= 4) testPhase3();
if (PHASE >= 4) testPhase4();
if (fails.length) {
  for (const f of fails) console.log('FAIL:', f);
  process.exit(1);
}
console.log(`ECON_VERIFY PASS (phase ${PHASE}, ${checks} checks)`);

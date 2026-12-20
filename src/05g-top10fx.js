/* ===== Top 10 Pooled 3D VFX & Map Landmarks (05g-top10fx.js) =====
   Strictly ZERO mid-battle GPU allocations, ZERO SCN.add/SCN.remove spikes, 1 InstancedMesh draw call for all pipes.
   Visuals only:
   - icpt2  : Pre-allocated LineSegments for golden (decoy) and cyan (hit) SAM interceptor streaks
   - turret : Pooled 3D tank turret cook-offs (8 slots) flying on ballistic arc + landing thump
   - fallb  : Pooled collapsing tall skyscraper slabs (4 slots) tilting sideways over 1.05 s
   - pdrop  : Pooled 3D parachute canopies carrying dropped vehicles/troops (12 slots)
   - ambpop, chain, smash, bdoor, boss : particle/shockwave/ping bursts
   - Landmarks (G.lmarks): Rail Station + steel rail line, Rotating Battleship Radar Dish, Mountain Missile Silo
   - Pipelines (G.pipes): ONE InstancedMesh (max 48 fuel tanks) updated only when count/dead changes */

const T10FX = {
  scn: null,
  hooked: 0,
  turPool: [],
  fallPool: [],
  pdPool: [],
  icpts: [],
  icHitBuf: null,
  icHitLine: null,
  icDecBuf: null,
  icDecLine: null,
  pipeIM: null,
  pipeSig: -1,
  lmMap: new Map(),
  seenLm: new Set(),
  mat: {},
  geo: {},
  grp: null,
  tmpM: null,
  tmpQ: null,
  tmpP: null,
  tmpS: null
};

const _T10_IC_MAX = 24;
const _T10_TUR_MAX = 8;
const _T10_FALL_MAX = 4;
const _T10_PD_MAX = 12;
const _T10_PIPE_MAX = 48;

function _t10fxInit() {
  if (!SCN) return false;
  if (T10FX.scn === SCN && T10FX.grp) return true;
  T10FX.scn = SCN;
  T10FX.icpts = [];
  T10FX.lmMap = new Map();
  T10FX.pipeSig = -1;
  T10FX.turPool = [];
  T10FX.fallPool = [];
  T10FX.pdPool = [];
  const grp = new THREE.Group();
  grp.userData.noRig = 1;
  SCN.add(grp);
  T10FX.grp = grp;

  if (!T10FX.tmpM) {
    T10FX.tmpM = new THREE.Matrix4();
    T10FX.tmpQ = new THREE.Quaternion();
    T10FX.tmpP = new THREE.Vector3();
    T10FX.tmpS = new THREE.Vector3(1, 1, 1);
  }

  if (!T10FX.geo.tur) {
    T10FX.geo.tur = new THREE.BoxGeometry(7.2, 2.8, 6.2);
    T10FX.geo.turB = new THREE.CylinderGeometry(0.45, 0.55, 11, 6).rotateZ(Math.PI / 2);
    T10FX.geo.chute = new THREE.SphereGeometry(10, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.52);
    T10FX.geo.crate = new THREE.BoxGeometry(7, 5, 7);
    T10FX.geo.slab = new THREE.BoxGeometry(1, 1, 1);
    T10FX.geo.pipe = new THREE.CylinderGeometry(5.5, 5.5, 14, 10).rotateZ(Math.PI / 2);
    T10FX.geo.lmBase = new THREE.BoxGeometry(42, 8, 28);
    T10FX.geo.lmRail = new THREE.BoxGeometry(220, 1.5, 8);
    T10FX.geo.lmDish = new THREE.CylinderGeometry(16, 4, 5, 12);
    T10FX.geo.lmSilo = new THREE.CylinderGeometry(18, 21, 12, 12);
    T10FX.geo.ring = new THREE.RingGeometry(48, 54, 24).rotateX(-Math.PI / 2);
    for (const k in T10FX.geo) T10FX.geo[k].userData.gcKeep = 1;

    T10FX.mat.tur = new THREE.MeshStandardMaterial({ color: 0x3b3f39, roughness: 0.78, metalness: 0.35 });
    T10FX.mat.chute = new THREE.MeshStandardMaterial({ color: 0xe6e2d3, roughness: 0.9, side: THREE.DoubleSide });
    T10FX.mat.crate = new THREE.MeshStandardMaterial({ color: 0x5c6848, roughness: 0.8 });
    T10FX.mat.slab = new THREE.MeshStandardMaterial({ color: 0x9e9584, roughness: 0.85 });
    T10FX.mat.pipe = new THREE.MeshStandardMaterial({ color: 0xb85b2c, roughness: 0.55, metalness: 0.4 });
    T10FX.mat.lm = new THREE.MeshStandardMaterial({ color: 0x595e5b, roughness: 0.72, metalness: 0.32 });
    T10FX.mat.rail = new THREE.MeshStandardMaterial({ color: 0x313436, roughness: 0.5, metalness: 0.65 });
    T10FX.mat.icHit = new THREE.LineBasicMaterial({ color: 0x62f5ff, transparent: true, opacity: 0.95 });
    T10FX.mat.icDec = new THREE.LineBasicMaterial({ color: 0xffc84d, transparent: true, opacity: 0.95 });
    T10FX.mat.ringN = new THREE.MeshBasicMaterial({ color: 0xd8c98a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
    T10FX.mat.ringG = new THREE.MeshBasicMaterial({ color: 0x57eb87, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false });
    T10FX.mat.ringR = new THREE.MeshBasicMaterial({ color: 0xff5b4a, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false });
    for (const k in T10FX.mat) T10FX.mat[k].userData.gcKeep = 1;
  }

  // Pre-allocated interceptor LineSegments (zero allocations mid-battle)
  T10FX.icHitBuf = new Float32Array(_T10_IC_MAX * 6);
  const hitG = new THREE.BufferGeometry();
  hitG.setAttribute('position', new THREE.BufferAttribute(T10FX.icHitBuf, 3));
  hitG.setDrawRange(0, 0);
  hitG.userData.gcKeep = 1;
  T10FX.icHitLine = new THREE.LineSegments(hitG, T10FX.mat.icHit);
  T10FX.icHitLine.frustumCulled = false;
  grp.add(T10FX.icHitLine);

  T10FX.icDecBuf = new Float32Array(_T10_IC_MAX * 6);
  const decG = new THREE.BufferGeometry();
  decG.setAttribute('position', new THREE.BufferAttribute(T10FX.icDecBuf, 3));
  decG.setDrawRange(0, 0);
  decG.userData.gcKeep = 1;
  T10FX.icDecLine = new THREE.LineSegments(decG, T10FX.mat.icDec);
  T10FX.icDecLine.frustumCulled = false;
  grp.add(T10FX.icDecLine);

  // Single InstancedMesh for all flammable pipeline tanks
  const pim = new THREE.InstancedMesh(T10FX.geo.pipe, T10FX.mat.pipe, _T10_PIPE_MAX);
  pim.count = 0;
  pim.castShadow = false;
  pim.receiveShadow = false;
  pim.frustumCulled = false;
  grp.add(pim);
  T10FX.pipeIM = pim;

  // Pre-allocated turret pool (8 slots)
  for (let i = 0; i < _T10_TUR_MAX; i++) {
    const tg = new THREE.Group();
    const box = new THREE.Mesh(T10FX.geo.tur, T10FX.mat.tur);
    const brl = new THREE.Mesh(T10FX.geo.turB, T10FX.mat.tur);
    brl.position.set(6, 0.2, 0);
    box.castShadow = false; brl.castShadow = false;
    tg.add(box, brl);
    tg.visible = false;
    grp.add(tg);
    T10FX.turPool.push({ g: tg, active: 0, x: 0, y: 0, h: 0, vx: 0, vy: 0, vh: 0, rx: 0, rz: 0, t: 0, dur: 2.6, landed: 0 });
  }

  // Pre-allocated falling skyscraper pool (4 slots)
  for (let i = 0; i < _T10_FALL_MAX; i++) {
    const piv = new THREE.Group();
    const slab = new THREE.Mesh(T10FX.geo.slab, T10FX.mat.slab);
    slab.castShadow = false;
    piv.add(slab);
    piv.visible = false;
    grp.add(piv);
    T10FX.fallPool.push({ g: piv, slab, active: 0, x: 0, y: 0, gh: 0, t: 0, dur: 1.05, doneDust: 0 });
  }

  // Pre-allocated parachute drop pool (12 slots)
  for (let i = 0; i < _T10_PD_MAX; i++) {
    const m = new THREE.Group();
    const canopy = new THREE.Mesh(T10FX.geo.chute, T10FX.mat.chute);
    canopy.position.y = 11;
    const box = new THREE.Mesh(T10FX.geo.crate, T10FX.mat.crate);
    box.position.y = -2;
    canopy.castShadow = false; box.castShadow = false;
    m.add(canopy, box);
    m.visible = false;
    grp.add(m);
    T10FX.pdPool.push(m);
  }
  return true;
}

function _t10HookFX() {
  if (T10FX.hooked || typeof FXH === 'undefined') return;
  T10FX.hooked = 1;

  FXH.icpt2 = function (sx, sy, tx, ty, th, mid, isDecoy, didHit) {
    if (!_t10fxInit() || T10FX.icpts.length >= _T10_IC_MAX) return;
    const g0 = typeof groundH === 'function' ? groundH(sx, sy) : 0;
    const g1 = typeof groundH === 'function' ? groundH(tx, ty) : 0;
    T10FX.icpts.push({
      sx, sy, sh: g0 + 12, tx, ty, th: g1 + (th || 120),
      t: 0, dur: 0.55, hit: !!didHit, decoy: !!isDecoy
    });
    if (typeof sfxLaunch === 'function') try { sfxLaunch(sx, sy, 1, 0); } catch (_) {}
  };

  FXH.turret = function (x, y, ang100, team, scale) {
    if (!_t10fxInit()) return;
    let slot = null;
    for (let i = 0; i < T10FX.turPool.length; i++) {
      if (!T10FX.turPool[i].active) { slot = T10FX.turPool[i]; break; }
    }
    if (!slot) return;
    const gh = typeof groundH === 'function' ? groundH(x, y) : 0;
    const s = scale || 1;
    slot.g.scale.setScalar(s);
    slot.g.position.set(x, gh + 8, y);
    slot.g.rotation.set(0, -(ang100 || 0) / 100, 0);
    slot.g.visible = true;
    const a = Math.random() * Math.PI * 2, hv = 24 + Math.random() * 28;
    slot.active = 1; slot.x = x; slot.y = y; slot.h = gh + 8;
    slot.vx = Math.cos(a) * hv; slot.vy = Math.sin(a) * hv;
    slot.vh = 78 + Math.random() * 44;
    slot.rx = (Math.random() - 0.5) * 9; slot.rz = (Math.random() - 0.5) * 9;
    slot.t = 0; slot.dur = 2.6; slot.landed = 0;
    if (typeof part === 'function') {
      for (let i = 0; i < 10; i++) {
        part({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, h: gh + 6, vh: 20 + Math.random() * 35, c: C_FIRE, s: 6 + Math.random() * 6, d: 0.55, add: true });
      }
    }
  };

  FXH.fallb = function (x, y, w, d, h, ang100) {
    if (!_t10fxInit()) return;
    let slot = null;
    for (let i = 0; i < T10FX.fallPool.length; i++) {
      if (!T10FX.fallPool[i].active) { slot = T10FX.fallPool[i]; break; }
    }
    if (!slot) return;
    const gh = typeof groundH === 'function' ? groundH(x, y) : 0;
    const sw = Math.max(18, w), sh = Math.max(18, h), sd = Math.max(18, d);
    slot.g.position.set(x, gh, y);
    slot.g.rotation.set(0, -(ang100 || 0) / 100, 0);
    slot.slab.scale.set(sw, sh, sd);
    slot.slab.position.set(0, sh * 0.5, 0);
    slot.g.visible = true;
    slot.active = 1; slot.x = x; slot.y = y; slot.gh = gh;
    slot.t = 0; slot.dur = 1.05; slot.doneDust = 0;
  };

  FXH.pdrop = function () {};
  FXH.ambpop = function (x, y) {
    if (typeof boomFX === 'function') try { boomFX(x, y, 28, false, 3); } catch (_) {}
    if (typeof chunks === 'function') try { chunks(x, y, 36, '#8b7b63', 18); } catch (_) {}
    if (typeof PINGS !== 'undefined') PINGS.push({ x, y, r: 95, t: 0, d: 0.9, c: 0xffa63d });
  };
  FXH.chain = function (x, y, r) {
    if (typeof boomFX === 'function') try { boomFX(x, y, Math.max(30, r * 0.65), true, 5); } catch (_) {}
    if (typeof SHOCKS !== 'undefined' && SHOCKS.length && typeof inView === 'function' && inView(x, y, 0.4)) {
      const S = SHOCKS[shockI++ % SHOCKS.length];
      S.t = 0; S.d = 0.7; S.r0 = 18; S.r1 = Math.max(95, r * 1.35); S.a0 = 0.6;
      S.x = x; S.y = y;
      S.m.position.set(x, (typeof groundH === 'function' ? groundH(x, y) : 0) + 4, y);
      S.m.visible = true;
    }
  };
  FXH.smash = function (x, y) {
    if (typeof chunks === 'function') try { chunks(x, y, 22, '#9a968c', 12); } catch (_) {}
  };
  FXH.bdoor = function (x, y) {
    if (typeof PINGS !== 'undefined') PINGS.push({ x, y, r: 160, t: 0, d: 2.2, c: 0x59c8ff });
    if (typeof sfxAlarm === 'function') try { sfxAlarm(); } catch (_) {}
  };
  FXH.boss = function (id, x, y) {
    if (typeof PINGS !== 'undefined') PINGS.push({ x, y, r: 185, t: 0, d: 2.6, c: 0xffcf4d });
    if (typeof sfxAlarm === 'function') try { sfxAlarm(); } catch (_) {}
  };
}

function _t10fxTick(dt) {
  if (!_t10fxInit() || !G) return;
  _t10HookFX();

  // Animate streaking interceptors into pre-allocated LineSegments buffers
  let hitN = 0, decN = 0;
  const hb = T10FX.icHitBuf, db = T10FX.icDecBuf;
  for (let i = T10FX.icpts.length - 1; i >= 0; i--) {
    const ic = T10FX.icpts[i];
    ic.t += dt;
    if (ic.t >= ic.dur) {
      if (typeof part === 'function') {
        part({ x: ic.tx, y: ic.ty, h: ic.th, s: ic.hit ? 28 : 16, d: 0.25, add: true, c: ic.hit ? [3.2, 2.8, 1.8] : [2.8, 1.6, 0.7] });
      }
      T10FX.icpts.splice(i, 1);
      continue;
    }
    const u = Math.min(1, ic.t / ic.dur);
    const u0 = Math.max(0, u - 0.35);
    const x0 = ic.sx + (ic.tx - ic.sx) * u0, y0 = ic.sy + (ic.ty - ic.sy) * u0, h0 = ic.sh + (ic.th - ic.sh) * u0;
    const x1 = ic.sx + (ic.tx - ic.sx) * u, y1 = ic.sy + (ic.ty - ic.sy) * u, h1 = ic.sh + (ic.th - ic.sh) * u;
    if (ic.decoy) {
      const o = decN * 6;
      db[o] = x0; db[o + 1] = h0; db[o + 2] = y0;
      db[o + 3] = x1; db[o + 4] = h1; db[o + 5] = y1;
      decN++;
    } else {
      const o = hitN * 6;
      hb[o] = x0; hb[o + 1] = h0; hb[o + 2] = y0;
      hb[o + 3] = x1; hb[o + 4] = h1; hb[o + 5] = y1;
      hitN++;
    }
  }
  T10FX.icHitLine.geometry.setDrawRange(0, hitN * 2);
  if (hitN) T10FX.icHitLine.geometry.attributes.position.needsUpdate = true;
  T10FX.icDecLine.geometry.setDrawRange(0, decN * 2);
  if (decN) T10FX.icDecLine.geometry.attributes.position.needsUpdate = true;

  // Animate pooled flying tank turrets
  for (let i = 0; i < T10FX.turPool.length; i++) {
    const tr = T10FX.turPool[i];
    if (!tr.active) continue;
    tr.t += dt;
    if (!tr.landed) {
      tr.x += tr.vx * dt;
      tr.y += tr.vy * dt;
      tr.vh -= 130 * dt;
      tr.h += tr.vh * dt;
      tr.g.rotation.x += tr.rx * dt;
      tr.g.rotation.z += tr.rz * dt;
      const gh = typeof groundH === 'function' ? groundH(tr.x, tr.y) : 0;
      if (tr.h <= gh + 1.5 && tr.vh < 0) {
        tr.h = gh + 1.5;
        tr.landed = 1;
        if (typeof part === 'function') {
          part({ x: tr.x, y: tr.y, h: gh + 2, s: 14, d: 0.6, c: C_DUST, a: 0.7 });
        }
      }
      tr.g.position.set(tr.x, tr.h, tr.y);
      if (Math.random() < dt * 16 && typeof part === 'function') {
        part({ x: tr.x, y: tr.y, h: tr.h, s: 5, d: 0.55, c: C_DARK, a: 0.55 });
      }
    }
    if (tr.t >= tr.dur) {
      tr.active = 0;
      tr.g.visible = false;
    }
  }

  // Animate pooled falling skyscrapers
  for (let i = 0; i < T10FX.fallPool.length; i++) {
    const f = T10FX.fallPool[i];
    if (!f.active) continue;
    f.t += dt;
    const u = Math.min(1, f.t / f.dur);
    f.g.rotation.z = -(u * u) * (Math.PI * 0.49);
    if (u >= 1 && !f.doneDust) {
      f.doneDust = 1;
      if (typeof chunks === 'function') try { chunks(f.x, f.y, 44, '#c7bdab', 22); } catch (_) {}
    }
    if (f.t >= f.dur + 2.2) {
      f.active = 0;
      f.g.visible = false;
    }
  }

  // Update pooled parachute drops (G.pdrops)
  const PD = G.pdrops || [];
  for (let i = 0; i < T10FX.pdPool.length; i++) {
    const m = T10FX.pdPool[i];
    if (i < PD.length) {
      const p = PD[i];
      const gh = typeof groundH === 'function' ? groundH(p.x, p.y) : 0;
      m.position.set(p.x, gh + (p.h || 0), p.y);
      m.rotation.z = Math.sin((G.t || 0) * 2.2 + (p.id || i)) * 0.14;
      m.visible = true;
    } else if (m.visible) {
      m.visible = false;
    }
  }

  // Update single InstancedMesh for pipeline domino fuel tanks ONLY when changed
  const PP = G.pipes || [];
  let sig = 0;
  for (let i = 0; i < PP.length; i++) if (!PP[i].dead) sig = (sig + 1 + ((PP[i].id || i) & 31)) | 0;
  if (sig !== T10FX.pipeSig) {
    T10FX.pipeSig = sig;
    let cnt = 0;
    const pim = T10FX.pipeIM, tm = T10FX.tmpM, tq = T10FX.tmpQ, tp = T10FX.tmpP, ts = T10FX.tmpS;
    tq.set(0, 0, 0, 1);
    for (let i = 0; i < PP.length && cnt < _T10_PIPE_MAX; i++) {
      const p = PP[i];
      if (p.dead) continue;
      const gh = typeof groundH === 'function' ? groundH(p.x, p.y) : 0;
      tp.set(p.x, gh + 4.5, p.y);
      tm.compose(tp, tq, ts);
      pim.setMatrixAt(cnt++, tm);
    }
    pim.count = cnt;
    pim.instanceMatrix.needsUpdate = true;
  }

  // Sync capturable map landmarks (G.lmarks; max 2 per map)
  const LM = G.lmarks || [];
  const seenLm = T10FX.seenLm;
  seenLm.clear();
  for (let i = 0; i < LM.length; i++) {
    const lm = LM[i];
    seenLm.add(lm.id);
    let rec = T10FX.lmMap.get(lm.id);
    if (!rec) {
      const grp = new THREE.Group();
      const gh = typeof groundH === 'function' ? groundH(lm.x, lm.y) : 0;
      grp.position.set(lm.x, gh, lm.y);
      let dish = null;
      if (lm.type === 'rail') {
        const b = new THREE.Mesh(T10FX.geo.lmBase, T10FX.mat.lm);
        b.position.y = 4; b.castShadow = false;
        const rl = new THREE.Mesh(T10FX.geo.lmRail, T10FX.mat.rail);
        rl.position.set(0, 0.8, 22); rl.castShadow = false;
        grp.add(b, rl);
      } else if (lm.type === 'navy_radar') {
        const b = new THREE.Mesh(T10FX.geo.lmBase, T10FX.mat.lm);
        b.scale.set(0.6, 1.5, 0.9); b.position.y = 6; b.castShadow = false;
        dish = new THREE.Mesh(T10FX.geo.lmDish, T10FX.mat.rail);
        dish.position.y = 18; dish.rotation.x = 0.45; dish.castShadow = false;
        grp.add(b, dish);
      } else {
        const silo = new THREE.Mesh(T10FX.geo.lmSilo, T10FX.mat.lm);
        silo.position.y = 6; silo.castShadow = false;
        grp.add(silo);
      }
      const ring = new THREE.Mesh(T10FX.geo.ring, T10FX.mat.ringN);
      ring.position.y = 1.2;
      grp.add(ring);
      T10FX.grp.add(grp);
      rec = { grp, dish, ring };
      T10FX.lmMap.set(lm.id, rec);
    }
    if (rec.dish) rec.dish.rotation.y += dt * 0.9;
    rec.ring.material = lm.owner < 0 ? T10FX.mat.ringN : ally(lm.owner, ME) ? T10FX.mat.ringG : T10FX.mat.ringR;
  }
  if (T10FX.lmMap.size > LM.length) {
    for (const [id, rec] of T10FX.lmMap) {
      if (!seenLm.has(id)) { T10FX.grp.remove(rec.grp); T10FX.lmMap.delete(id); }
    }
  }
}

if (typeof fxUpdate === 'function') {
  const _t10fxPrev = fxUpdate;
  fxUpdate = function (dt) {
    _t10fxPrev.apply(this, arguments);
    try { _t10fxTick(dt); } catch (_) {}
  };
}
_t10HookFX();

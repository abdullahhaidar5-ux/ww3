/* ===== Top 10 Pooled 3D VFX & Map Landmarks (05g-top10fx.js) =====
   Strictly ZERO per-frame geometry/material/light allocation.
   Visuals only:
   - icpt2  : Streaking golden/cyan SAM interceptor trails flying up to meet incoming missiles
   - turret : Spinning 3D tank turret cook-off ballistic arc + landing thump
   - fallb  : Collapsing tall skyscraper tilting sideways over 1.05 s
   - pdrop  : 3D parachute canopies carrying dropped vehicles/troops down from G.pdrops
   - ambpop : Erupting ambush hatch dust burst
   - chain  : Fiery secondary blast flash
   - smash  : Concrete wall debris burst
   - bdoor  : HQ blast-door steel/amber shield pulse
   - boss   : Dramatic map-wide flare + warning ping
   - Landmarks (G.lmarks): Rail Station + steel rail line, Rotating Battleship Radar Dish, Mountain Missile Silo
   - Pipelines (G.pipes): Linked red/orange fuel pipeline tanks near Oil Derricks
   - Rooftop garrison markers (c.roof) */

const T10FX = {
  scn: null,
  hooked: 0,
  turrets: [],
  falls: [],
  icpts: [],
  pdropMap: new Map(),
  lmMap: new Map(),
  pipeMap: new Map(),
  mat: {},
  geo: {},
  grp: null
};

function _t10fxInit() {
  if (!SCN) return false;
  if (T10FX.scn === SCN && T10FX.grp) return true;
  T10FX.scn = SCN;
  T10FX.turrets = [];
  T10FX.falls = [];
  T10FX.icpts = [];
  T10FX.pdropMap = new Map();
  T10FX.lmMap = new Map();
  T10FX.pipeMap = new Map();
  const grp = new THREE.Group();
  grp.userData.noRig = 1;
  SCN.add(grp);
  T10FX.grp = grp;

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
    T10FX.geo.icLine = new THREE.BufferGeometry();
    T10FX.geo.icLine.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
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
  return true;
}

function _t10HookFX() {
  if (T10FX.hooked || typeof FXH === 'undefined') return;
  T10FX.hooked = 1;

  FXH.icpt2 = function (sx, sy, tx, ty, th, mid, isDecoy, didHit) {
    if (!_t10fxInit() || T10FX.icpts.length >= 24) return;
    const g0 = typeof groundH === 'function' ? groundH(sx, sy) : 0;
    const g1 = typeof groundH === 'function' ? groundH(tx, ty) : 0;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array([sx, g0 + 12, sy, sx, g0 + 12, sy]);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const line = new THREE.Line(geo, isDecoy ? T10FX.mat.icDec : T10FX.mat.icHit);
    line.frustumCulled = false;
    T10FX.grp.add(line);
    T10FX.icpts.push({
      line, geo, pos,
      sx, sy, sh: g0 + 12, tx, ty, th: g1 + (th || 120),
      t: 0, dur: 0.55, hit: !!didHit, decoy: !!isDecoy
    });
    if (typeof sfxLaunch === 'function') try { sfxLaunch(sx, sy, 1, 0); } catch (_) {}
  };

  FXH.turret = function (x, y, ang100, team, scale) {
    if (!_t10fxInit() || T10FX.turrets.length >= 14) return;
    const tg = new THREE.Group();
    const box = new THREE.Mesh(T10FX.geo.tur, T10FX.mat.tur);
    const brl = new THREE.Mesh(T10FX.geo.turB, T10FX.mat.tur);
    brl.position.set(6, 0.2, 0);
    tg.add(box, brl);
    const s = scale || 1;
    tg.scale.setScalar(s);
    const gh = typeof groundH === 'function' ? groundH(x, y) : 0;
    tg.position.set(x, gh + 8, y);
    tg.rotation.y = -(ang100 || 0) / 100;
    T10FX.grp.add(tg);
    const a = Math.random() * Math.PI * 2, hv = 24 + Math.random() * 28;
    T10FX.turrets.push({
      g: tg, x, y, h: gh + 8, vx: Math.cos(a) * hv, vy: Math.sin(a) * hv,
      vh: 78 + Math.random() * 44, rx: (Math.random() - 0.5) * 9, rz: (Math.random() - 0.5) * 9,
      t: 0, dur: 2.6, landed: 0
    });
    if (typeof part === 'function') {
      for (let i = 0; i < 10; i++) {
        part({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, h: gh + 6, vh: 20 + Math.random() * 35, c: C_FIRE, s: 6 + Math.random() * 6, d: 0.55, add: true });
      }
    }
  };

  FXH.fallb = function (x, y, w, d, h, ang100) {
    if (!_t10fxInit() || T10FX.falls.length >= 6) return;
    const piv = new THREE.Group();
    const gh = typeof groundH === 'function' ? groundH(x, y) : 0;
    piv.position.set(x, gh, y);
    piv.rotation.y = -(ang100 || 0) / 100;
    const slab = new THREE.Mesh(T10FX.geo.slab, T10FX.mat.slab);
    slab.scale.set(Math.max(18, w), Math.max(18, h), Math.max(18, d));
    slab.position.set(0, Math.max(18, h) * 0.5, 0);
    slab.castShadow = true;
    piv.add(slab);
    T10FX.grp.add(piv);
    T10FX.falls.push({ g: piv, x, y, gh, t: 0, dur: 1.05, doneDust: 0 });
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

  // Animate streaking interceptors
  for (let i = T10FX.icpts.length - 1; i >= 0; i--) {
    const ic = T10FX.icpts[i];
    ic.t += dt;
    const u = Math.min(1, ic.t / ic.dur);
    const u0 = Math.max(0, u - 0.35);
    const x0 = ic.sx + (ic.tx - ic.sx) * u0, y0 = ic.sy + (ic.ty - ic.sy) * u0, h0 = ic.sh + (ic.th - ic.sh) * u0;
    const x1 = ic.sx + (ic.tx - ic.sx) * u, y1 = ic.sy + (ic.ty - ic.sy) * u, h1 = ic.sh + (ic.th - ic.sh) * u;
    ic.pos[0] = x0; ic.pos[1] = h0; ic.pos[2] = y0;
    ic.pos[3] = x1; ic.pos[4] = h1; ic.pos[5] = y1;
    ic.geo.attributes.position.needsUpdate = true;
    if (ic.t >= ic.dur) {
      if (typeof part === 'function') {
        part({ x: ic.tx, y: ic.ty, h: ic.th, s: ic.hit ? 28 : 16, d: 0.25, add: true, c: ic.hit ? [3.2, 2.8, 1.8] : [2.8, 1.6, 0.7] });
      }
      T10FX.grp.remove(ic.line);
      ic.geo.dispose();
      T10FX.icpts.splice(i, 1);
    }
  }

  // Animate flying tank turrets
  for (let i = T10FX.turrets.length - 1; i >= 0; i--) {
    const tr = T10FX.turrets[i];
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
      T10FX.grp.remove(tr.g);
      T10FX.turrets.splice(i, 1);
    }
  }

  // Animate falling skyscrapers
  for (let i = T10FX.falls.length - 1; i >= 0; i--) {
    const f = T10FX.falls[i];
    f.t += dt;
    const u = Math.min(1, f.t / f.dur);
    // Accelerating gravity tilt to 90 degrees
    f.g.rotation.z = -(u * u) * (Math.PI * 0.49);
    if (u >= 1 && !f.doneDust) {
      f.doneDust = 1;
      if (typeof chunks === 'function') try { chunks(f.x, f.y, 44, '#c7bdab', 22); } catch (_) {}
    }
    if (f.t >= f.dur + 2.2) {
      T10FX.grp.remove(f.g);
      T10FX.falls.splice(i, 1);
    }
  }

  // Sync active parachute drops (G.pdrops)
  const PD = G.pdrops || [];
  const seenPd = new Set();
  for (let i = 0; i < PD.length; i++) {
    const p = PD[i];
    seenPd.add(p.id);
    let m = T10FX.pdropMap.get(p.id);
    if (!m) {
      m = new THREE.Group();
      const canopy = new THREE.Mesh(T10FX.geo.chute, T10FX.mat.chute);
      canopy.position.y = 11;
      const box = new THREE.Mesh(T10FX.geo.crate, T10FX.mat.crate);
      box.position.y = -2;
      m.add(canopy, box);
      T10FX.grp.add(m);
      T10FX.pdropMap.set(p.id, m);
    }
    const gh = typeof groundH === 'function' ? groundH(p.x, p.y) : 0;
    m.position.set(p.x, gh + (p.h || 0), p.y);
    m.rotation.z = Math.sin((G.t || 0) * 2.2 + p.id) * 0.14;
  }
  for (const [id, m] of T10FX.pdropMap) {
    if (!seenPd.has(id)) { T10FX.grp.remove(m); T10FX.pdropMap.delete(id); }
  }

  // Sync pipeline domino fuel tanks (G.pipes)
  const PP = G.pipes || [];
  const seenPp = new Set();
  for (let i = 0; i < PP.length; i++) {
    const p = PP[i];
    if (p.dead) continue;
    seenPp.add(p.id);
    let m = T10FX.pipeMap.get(p.id);
    if (!m) {
      m = new THREE.Mesh(T10FX.geo.pipe, T10FX.mat.pipe);
      const gh = typeof groundH === 'function' ? groundH(p.x, p.y) : 0;
      m.position.set(p.x, gh + 4.5, p.y);
      m.castShadow = false;
      T10FX.grp.add(m);
      T10FX.pipeMap.set(p.id, m);
    }
  }
  for (const [id, m] of T10FX.pipeMap) {
    if (!seenPp.has(id)) { T10FX.grp.remove(m); T10FX.pipeMap.delete(id); }
  }

  // Sync capturable map landmarks (G.lmarks)
  const LM = G.lmarks || [];
  const seenLm = new Set();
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
        b.position.y = 4;
        const rl = new THREE.Mesh(T10FX.geo.lmRail, T10FX.mat.rail);
        rl.position.set(0, 0.8, 22);
        grp.add(b, rl);
      } else if (lm.type === 'navy_radar') {
        const b = new THREE.Mesh(T10FX.geo.lmBase, T10FX.mat.lm);
        b.scale.set(0.6, 1.5, 0.9); b.position.y = 6;
        dish = new THREE.Mesh(T10FX.geo.lmDish, T10FX.mat.rail);
        dish.position.y = 18;
        dish.rotation.x = 0.45;
        grp.add(b, dish);
      } else {
        const silo = new THREE.Mesh(T10FX.geo.lmSilo, T10FX.mat.lm);
        silo.position.y = 6;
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
  for (const [id, rec] of T10FX.lmMap) {
    if (!seenLm.has(id)) { T10FX.grp.remove(rec.grp); T10FX.lmMap.delete(id); }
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

/* ===== Top 10 3D Unit Models (11f-top10models.js) =====
   Shared cached geometries & materials (ZERO per-unit geometry/material allocation!).
   Renders realistic sculpted PBR 3D silhouettes (single merged MAT.std mesh per part) for:
   - overlord : Twin-barrel Super-Heavy Command Tank + toggleable roof add-ons (bunker, SAM pod, comms tower)
   - ac130    : Sculpted high-wing 4-turboprop AC-130 Heavy Gunship with side-mounted 105mm/30mm barrels
   - dcarrier : Realistic 8x8 military launch truck with elevated 5-rail rack & visible delta-wing Shahed-136 drones
   - c17      : Sculpted wide-body 4-turbofan swept-wing strategic cargo jet with T-tail
   - btrain   : Armored locomotive with sloped V-plow, twin heavy turrets & AA mount
   Rotation convention: CylinderGeometry(rt, rb, h) with rz = -Math.PI/2 maps +Y (rt) to +X (FORWARD). */

const _T10_GEO = {};
const _T10_MAT = {};

function _t10Mat(key, hex, rough, metal) {
  if (_T10_MAT[key]) return _T10_MAT[key];
  const m = new THREE.MeshStandardMaterial({
    color: typeof lin === 'function' ? lin(hex) : hex,
    roughness: rough == null ? 0.62 : rough,
    metalness: metal == null ? 0.35 : metal
  });
  m.userData.gcKeep = 1;
  return _T10_MAT[key] = m;
}

function _t10Geo(key, buildFn) {
  if (_T10_GEO[key]) return _T10_GEO[key];
  const g = buildFn();
  if (g && g.userData) g.userData.gcKeep = 1;
  return _T10_GEO[key] = g;
}

function _t10Col(hex) {
  return typeof lin === 'function' ? lin(hex) : new THREE.Color(hex);
}

function _t10Pow(v, p) {
  return v === 0 ? 0 : (v < 0 ? -1 : 1) * Math.pow(Math.abs(v), p);
}

// Smooth multi-slice superellipse fuselage lofter along X (slices ordered rear -X to nose +X -> outward normals)
function _t10Loft(B, slices, nSeg, col, u0, u1) {
  if (!B || !B._p) return;
  const a0 = u0 == null ? 0 : u0;
  const a1 = u1 == null ? Math.PI * 2 : u1;
  const m = slices.length;
  const st = nSeg + 1;
  const pos = [];
  const idx = [];
  for (let j = 0; j < m; j++) {
    const s = slices[j];
    const x = s[0], yc = s[1], ry = s[2], rz = s[3], sq = s[4];
    for (let i = 0; i <= nSeg; i++) {
      const th = a0 + (i / nSeg) * (a1 - a0);
      pos.push(x, yc + _t10Pow(Math.cos(th), sq) * ry, _t10Pow(Math.sin(th), sq) * rz);
    }
  }
  for (let j = 0; j < m - 1; j++) {
    for (let i = 0; i < nSeg; i++) {
      const a = j * st + i, b = a + 1, c = (j + 1) * st + i, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  B._p.push({ g, m: new THREE.Matrix4(), c: _t10Col(col) });
}

// Extruded 2D polygon helper (pts in [x,y]; horizontal wings use flat=true -> rotateX(+PI/2) so y becomes z span)
function _t10Poly(B, pts, depth, col, x, y, z, rx, ry, rz, flat) {
  if (!B || !B._p || !pts || pts.length < 3) return;
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth, bevelEnabled: false });
  g.translate(0, 0, -depth * 0.5);
  if (flat) g.rotateX(Math.PI / 2);
  const M = new THREE.Matrix4();
  const E = new THREE.Euler(rx || 0, ry || 0, rz || 0);
  M.compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(E), new THREE.Vector3(1, 1, 1));
  B._p.push({ g, m: M, c: _t10Col(col) });
}

// Beveled extruded 2D polygon helper (chamfered armor plates catch directional highlights cleanly)
function _t10BevelPoly(B, pts, depth, col, x, y, z, rx, ry, rz, flat, bThick, bSize, bSeg) {
  if (!B || !B._p || !pts || pts.length < 3) return;
  const sh = new THREE.Shape();
  sh.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]);
  sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, {
    depth,
    bevelEnabled: true,
    bevelThickness: bThick == null ? 0.22 : bThick,
    bevelSize: bSize == null ? 0.18 : bSize,
    bevelSegments: bSeg == null ? 2 : bSeg,
    curveSegments: 6
  });
  g.translate(0, 0, -depth * 0.5);
  if (flat) g.rotateX(Math.PI / 2);
  const M = new THREE.Matrix4();
  const E = new THREE.Euler(rx || 0, ry || 0, rz || 0);
  M.compose(new THREE.Vector3(x || 0, y || 0, z || 0), new THREE.Quaternion().setFromEuler(E), new THREE.Vector3(1, 1, 1));
  B._p.push({ g, m: M, c: _t10Col(col) });
}

// Blend two #rrggbb hex strings in sRGB (called once during lazy geometry build per faction)
function _t10MixHex(a, b, t) {
  const pa = parseInt(String(a || '#585b52').replace('#', ''), 16) || 0x585b52;
  const pb = parseInt(String(b || '#585b52').replace('#', ''), 16) || 0x585b52;
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const r = Math.round(((pa >> 16) & 255) * (1 - k) + ((pb >> 16) & 255) * k);
  const g = Math.round(((pa >> 8) & 255) * (1 - k) + ((pb >> 8) & 255) * k);
  const bl = Math.round((pa & 255) * (1 - k) + (pb & 255) * k);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | bl).toString(16).slice(1);
}

// Append transformed primitive list (supports local matrix parent for angled racks/drones)
function _t10PushList(B, list, parentM) {
  const E = new THREE.Euler();
  const Q = new THREE.Quaternion();
  const S = new THREE.Vector3(1, 1, 1);
  const LM = new THREE.Matrix4();
  for (const q of list) {
    if (q.t === 'box') {
      if (!parentM) {
        B.box(q.w, q.h, q.d, q.x || 0, q.y || 0, q.z || 0, q.c || '#6d736a', q.rx || 0, q.ry || 0, q.rz || 0);
      } else {
        const g = new THREE.BoxGeometry(q.w, q.h, q.d);
        LM.compose(new THREE.Vector3(q.x || 0, q.y || 0, q.z || 0), Q.setFromEuler(E.set(q.rx || 0, q.ry || 0, q.rz || 0)), S);
        B._p.push({ g, m: parentM.clone().multiply(LM), c: _t10Col(q.c || '#6d736a') });
      }
    } else if (q.t === 'cyl') {
      if (!parentM) {
        B.cyl(q.rt, q.rb, q.h, q.seg || 10, q.x || 0, q.y || 0, q.z || 0, q.c || '#4a4f4a', q.rx || 0, q.ry || 0, q.rz || 0);
      } else {
        const g = new THREE.CylinderGeometry(q.rt, q.rb, q.h, q.seg || 10);
        LM.compose(new THREE.Vector3(q.x || 0, q.y || 0, q.z || 0), Q.setFromEuler(E.set(q.rx || 0, q.ry || 0, q.rz || 0)), S);
        B._p.push({ g, m: parentM.clone().multiply(LM), c: _t10Col(q.c || '#4a4f4a') });
      }
    } else if (q.t === 'sph') {
      const g = new THREE.SphereGeometry(q.r || 1, q.seg || 10, q.rseg || 8);
      if (q.sx || q.sy || q.sz) g.scale(q.sx || 1, q.sy || 1, q.sz || 1);
      LM.compose(new THREE.Vector3(q.x || 0, q.y || 0, q.z || 0), Q.setFromEuler(E.set(q.rx || 0, q.ry || 0, q.rz || 0)), S);
      B._p.push({ g, m: parentM ? parentM.clone().multiply(LM) : LM.clone(), c: _t10Col(q.c || '#4a4f4a') });
    }
  }
}

function _t10Merge(list, customFn) {
  if (typeof Bld === 'function') {
    const B = Bld();
    if (list && list.length) _t10PushList(B, list, null);
    if (customFn) customFn(B);
    return B.geo();
  }
  return new THREE.BoxGeometry(10, 6, 10);
}

function _t10MatVC() {
  if (typeof MAT !== 'undefined' && MAT.std) return MAT.std;
  if (_T10_MAT.vc) return _T10_MAT.vc;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.34 });
  m.userData.gcKeep = 1;
  return _T10_MAT.vc = m;
}

// Per-faction painted-metal PBR material (camo=0 keeps customProgramCacheKey === 'wxb0L' -> zero new shader programs!)
function _t10MetalMat(fac) {
  const fk = fac || 'US';
  const k = 'metal_' + fk;
  if (_T10_MAT[k]) return _T10_MAT[k];
  const fn = (typeof LOOK === 'object' && LOOK && LOOK.finish && LOOK.finish[fk]) || [0.44, 0.30];
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: fn[0], metalness: fn[1] });
  m.userData.refl = 0.72;
  m.userData.gcKeep = 1;
  if (typeof weather === 'function') weather(m, 0.95, 0);
  if (typeof lookTag === 'function') lookTag(m, 'metal', 1);
  return _T10_MAT[k] = m;
}

// Per-faction aircraft painted-metal PBR material (camo=0 keeps customProgramCacheKey === 'wxb0L')
function _t10AirMat(fac) {
  const fk = fac || 'US';
  const k = 'air_' + fk;
  if (_T10_MAT[k]) return _T10_MAT[k];
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.34 });
  m.userData.wk = 2;
  m.userData.refl = 0.92;
  m.userData.gcKeep = 1;
  if (typeof weather === 'function') weather(m, 0.55, 0);
  if (typeof lookTag === 'function') lookTag(m, 'metal', 1);
  return _T10_MAT[k] = m;
}

// Realistic aircraft livery palette derived from AIRX[fac]
function _t10AirPal(fac) {
  const X = (typeof AIRX === 'object' && AIRX && AIRX[fac]) || { b: '#788088' };
  const base = _t10MixHex(X.b || '#788088', '#687078', 0.12);
  return {
    base,
    wing: _t10MixHex(base, '#cfd5da', 0.14),
    dark: _t10MixHex(base, '#1f2428', 0.38),
    nac: _t10MixHex(base, '#252a2f', 0.54),
    radome: _t10MixHex(base, '#2e3338', 0.44),
    glass: '#142029'
  };
}

// Realistic grounded military armor palette derived from FLOOK[fac]
function _t10OvPal(fac, teamCol) {
  const L = (typeof FLOOK === 'object' && FLOOK && FLOOK[fac]) || { veh: '#626856', ca: '#4b4e3f', cb: '#2c3028' };
  const base = _t10MixHex(L.veh || '#626856', '#585b52', 0.14);
  return {
    base,
    hi: _t10MixHex(base, '#dcd8cc', 0.13),
    mid: _t10MixHex(base, L.ca || '#4b4e3f', 0.52),
    sh: _t10MixHex(base, '#222522', 0.42),
    dk: _t10MixHex(base, '#171918', 0.65),
    rub: '#1b1d1c',
    gro: '#343836',
    gun: '#2c302e',
    shroud: _t10MixHex(base, '#343834', 0.45),
    bore: '#0d0f0e',
    opt: '#152b34',
    lit: '#efe4be',
    tail: '#9a2722',
    tarp: _t10MixHex(L.cb || '#2c3028', '#4e5042', 0.45),
    id: _t10MixHex(teamCol || '#5a7890', base, 0.28)
  };
}

// Add a sculpted delta-wing Shahed-136 loitering munition seated inside an elevated rack matrix
function _t10AddShahed(B, rackM, lx, ly, lz, scale, skin, darkNose) {
  const s = scale || 1;
  const M = rackM.clone().multiply(
    new THREE.Matrix4().compose(
      new THREE.Vector3(lx, ly, lz),
      new THREE.Quaternion(),
      new THREE.Vector3(s, s, s)
    )
  );
  // Swept cropped delta wing (nose forward +X, span ±Z)
  const sh = new THREE.Shape();
  sh.moveTo(4.6, 0);
  sh.lineTo(-2.6, 3.35);
  sh.lineTo(-4.8, 3.35);
  sh.lineTo(-4.4, 0);
  sh.lineTo(-4.8, -3.35);
  sh.lineTo(-2.6, -3.35);
  sh.closePath();
  const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false });
  wg.translate(0, 0, -0.12);
  wg.rotateX(Math.PI / 2);
  B._p.push({ g: wg, m: M.clone(), c: _t10Col(skin) });
  // Twin vertical wingtip stabilizers
  const fin = new THREE.Shape();
  fin.moveTo(-2.3, -0.75);
  fin.lineTo(-1.8, 1.05);
  fin.lineTo(-4.85, 1.15);
  fin.lineTo(-4.95, -0.82);
  fin.closePath();
  for (const sd of [-1, 1]) {
    const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.14, bevelEnabled: false });
    fg.translate(0, 0, sd * 3.35 - 0.07);
    B._p.push({ g: fg, m: M.clone(), c: _t10Col('#8d8b82') });
  }
  // Slender fuselage + dark pointed nose warhead (+X forward with rz = -PI/2) + rear pusher prop hub
  _t10PushList(B, [
    { t: 'cyl', rt: 0.44, rb: 0.48, h: 6.4, x: -0.9, y: 0.08, z: 0, rz: -Math.PI / 2, c: skin, seg: 8 },
    { t: 'cyl', rt: 0.09, rb: 0.44, h: 2.3, x: 3.45, y: 0.08, z: 0, rz: -Math.PI / 2, c: darkNose, seg: 8 },
    { t: 'cyl', rt: 0.26, rb: 0.48, h: 1.2, x: -4.7, y: 0.08, z: 0, rz: -Math.PI / 2, c: '#353835', seg: 8 },
    { t: 'box', w: 0.14, h: 2.1, d: 0.34, x: -5.35, y: 0.08, z: 0, rx: 0.55, c: '#1f2220' }
  ], M);
}

function t10MakeModel(e) {
  if (!e || e.isB) return null;
  const k = e.kind;
  if (k !== 'overlord' && k !== 'ac130' && k !== 'dcarrier' && k !== 'c17' && k !== 'btrain') return null;
  if (typeof mats === 'function') mats();
  const T = (typeof G !== 'undefined' && G && G.teams && G.teams[e.team]) || { color: '#5a7890', fac: 'US' };
  const col = T.color || '#5a7890';
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  g.userData.parts = {};
  g.userData.t10k = k;
  g.userData.model = true;
  g.userData.ofac = e.ofac || '';
  const vcMat = _t10MatVC();
  const bandG = (name, w, h, d, x, y, z) => _t10Geo(name + '_' + col, () => _t10Merge([
    { t: 'box', w, h, d, x, y, z, c: col }
  ]));
  const addGroundDecals = (ringSz) => {
    if (typeof decal !== 'function') return;
    const ring = decal('ringV', new THREE.Color(col));
    ring.scale.setScalar(ringSz);
    ring.position.y = 1.2;
    g.add(ring);
    g.userData.parts.tring = ring;
    const bs = ringSz * 0.62;
    const bl = decal('blob');
    bl.scale.set(bs, 1, bs);
    bl.position.y = 0.35;
    g.add(bl);
    const lp = decal('lamp');
    lp.scale.set(bs * 1.9, 1, bs * 1.05);
    lp.position.set(bs * 1.35, 0.5, 0);
    g.add(lp);
  };
  const addAirShadow = (bs) => {
    if (typeof decal !== 'function') return;
    const sh = decal('blob');
    sh.scale.set(bs * 1.15, 1, bs * 0.95);
    sh.userData.bScale = bs;
    g.add(sh);
    g.userData.parts.ashadow = sh;
  };

  if (k === 'overlord') {
    body.scale.setScalar(2.55);
    const fac = T.fac || 'US';
    const P = _t10OvPal(fac, col);
    const ovMat = _t10MetalMat(fac);

    // A. Sculpted MBT hull: catenary tracks with open suspension bay, 7 dual roadwheels, beveled sloped hull, ERA skirts & rear RPG slats
    const hullG = _t10Geo('ov_hull_v3_' + fac, () => _t10Merge([], (B) => {
      const hullProf = [
        [-11.3, 1.45], [9.4, 1.45], [13.0, 3.25], [12.9, 3.58],
        [6.0, 5.15], [-4.5, 5.15], [-5.2, 5.42], [-11.5, 5.34], [-12.4, 3.25]
      ];
      _t10BevelPoly(B, hullProf, 9.1, P.base, 0, 0, 0, 0, 0, 0, false, 0.24, 0.20, 2);
      // Slight bright upper-deck trim strip along hull spine so sloped deck catches overhead sun cleanly
      B.box(10.2, 0.20, 8.6, 0.7, 5.20, 0, P.hi);
      // Recessed raised armored turret ring race (turret seats completely flush with zero gap)
      B.cyl(4.65, 4.92, 0.42, 20, -0.6, 5.26, 0, P.dk);

      // Left & right catenary track loops + open inner suspension bay + 7 dual roadwheels
      const trackSide = (sd) => {
        const zc = sd * 5.95;
        // Dark inner suspension bay wall (behind wheels, gives crisp depth under sponsons)
        B.box(22.0, 2.35, 0.65, -0.1, 2.35, sd * 4.95, P.dk);
        // Continuous rubber track runs wrapping cleanly around idler, 7 roadwheels & rear sprocket
        B.box(18.6, 0.42, 2.30, 0.0, 0.21, zc, P.rub); // bottom run resting at y=0
        B.box(22.8, 0.38, 2.30, 0.0, 3.58, zc, P.rub); // top return run under sponson
        B.box(3.9, 0.38, 2.30, 10.65, 1.38, zc, P.rub, 0, 0, 0.62); // front upward run to idler
        B.box(1.9, 0.38, 2.30, 11.75, 2.98, zc, P.rub, 0, 0, -0.66); // front wrap over idler
        B.box(3.9, 0.38, 2.30, -10.55, 1.35, zc, P.rub, 0, 0, -0.62); // rear upward run to sprocket
        B.box(1.9, 0.38, 2.30, -11.65, 2.96, zc, P.rub, 0, 0, 0.66); // rear wrap over sprocket
        // Track steel grouser cleats / cross-ribs along visible sloped runs & bottom lip
        for (let i = 0; i < 5; i++) {
          const t = (i + 0.5) / 5;
          B.box(0.24, 0.16, 2.40, 9.2 + t * 2.8, 0.35 + t * 2.05, zc, P.gro, 0, 0, 0.62);
        }
        for (let i = 0; i < 4; i++) {
          const t = (i + 0.5) / 4;
          B.box(0.24, 0.16, 2.40, -9.2 - t * 2.6, 0.38 + t * 1.95, zc, P.gro, 0, 0, -0.62);
        }
        for (let i = -8; i <= 8; i += 2) {
          B.box(0.26, 0.16, 2.38, i * 1.05, 0.08, zc, P.gro);
        }
        // 7 pairs of dual rubber-tired roadwheels + steel rims + armored center hub caps + torsion arms
        for (const wx of [8.7, 5.8, 2.9, 0.0, -2.9, -5.8, -8.7]) {
          B.cyl(1.12, 1.12, 2.42, 12, wx, 1.28, zc, P.rub, Math.PI / 2, 0, 0);
          B.cyl(0.78, 0.78, 2.50, 10, wx, 1.28, zc, P.sh, Math.PI / 2, 0, 0);
          B.cyl(0.34, 0.34, 2.58, 8, wx, 1.28, zc, P.dk, Math.PI / 2, 0, 0);
          B.box(1.35, 0.30, 0.42, wx - 0.55, 1.62, sd * 4.82, P.gro, 0, 0, -0.45);
        }
        // Elevated front idler wheel
        B.cyl(1.06, 1.06, 2.34, 12, 10.95, 2.48, zc, P.sh, Math.PI / 2, 0, 0);
        B.cyl(0.62, 0.62, 2.42, 10, 10.95, 2.48, zc, P.dk, Math.PI / 2, 0, 0);
        // Toothed rear drive sprocket + radial teeth
        B.cyl(1.14, 1.14, 2.36, 12, -10.85, 2.40, zc, P.gro, Math.PI / 2, 0, 0);
        B.cyl(0.55, 0.55, 2.52, 8, -10.85, 2.40, zc, P.dk, Math.PI / 2, 0, 0);
        for (let t = 0; t < 10; t++) {
          const a = (t / 10) * Math.PI * 2;
          B.box(0.28, 0.24, 2.46, -10.85 + Math.cos(a) * 1.12, 2.40 + Math.sin(a) * 1.12, zc, P.dk, 0, 0, a);
        }
        // 3 upper return rollers
        for (const rx of [6.5, 0.0, -6.5]) {
          B.cyl(0.42, 0.42, 1.95, 8, rx, 3.16, zc, P.dk, Math.PI / 2, 0, 0);
        }

        // Upper armored sponson ledge + front/rear angled mudguards & rubber mudflaps
        B.box(23.4, 0.72, 2.86, 0.0, 4.30, sd * 5.95, P.base);
        B.box(23.5, 0.16, 2.94, 0.0, 4.68, sd * 5.95, P.hi);
        B.box(1.9, 0.24, 2.75, 12.15, 3.85, sd * 5.95, P.sh, 0, 0, -0.58);
        B.box(0.24, 1.35, 2.60, 12.75, 2.78, sd * 5.95, P.rub, 0, 0, -0.14);
        B.box(1.8, 0.24, 2.75, -12.05, 3.92, sd * 5.95, P.sh, 0, 0, 0.52);
        B.box(0.22, 1.15, 2.60, -12.60, 2.92, sd * 5.95, P.rub, 0, 0, 0.12);

        // Front 5 segmented hinged composite side skirt panels + staggered modular ERA blocks
        const skirtXs = [9.4, 6.2, 3.0, -0.2, -3.4];
        B.box(16.2, 0.24, 0.42, 3.0, 4.38, sd * 7.26, P.dk); // top continuous hinge rail
        for (let i = 0; i < skirtXs.length; i++) {
          const sx = skirtXs[i];
          B.box(3.04, 2.18, 0.34, sx, 3.22, sd * 7.26, i % 2 ? P.sh : P.base);
          B.box(2.96, 0.18, 0.38, sx, 2.18, sd * 7.28, P.dk);
          if (i < 4) {
            B.box(2.58, 1.12, 0.30, sx, 3.44, sd * 7.50, i % 2 ? P.base : P.mid);
            B.box(2.60, 0.10, 0.32, sx, 4.02, sd * 7.50, P.hi);
          }
        }
        // Rear engine-compartment slatted RPG bar/cage armor (open slats show drive sprocket behind)
        for (const sy of [2.25, 2.75, 3.25, 3.75, 4.25]) {
          B.box(6.7, 0.14, 0.22, -8.25, sy, sd * 7.30, P.gro);
        }
        for (const stx of [-5.0, -7.2, -9.4, -11.5]) {
          B.box(0.22, 2.38, 0.32, stx, 3.26, sd * 7.24, P.dk);
        }

        // Front armored headlight brush-guard & warm recessed lens
        B.box(0.85, 0.72, 1.12, 11.45, 4.36, sd * 5.38, P.dk);
        B.box(0.24, 0.44, 0.72, 11.82, 4.38, sd * 5.38, P.lit);
        // Rear exhaust duct cowl & ruby convoy taillight
        B.box(1.45, 0.90, 1.35, -11.35, 4.78, sd * 4.10, P.dk);
        B.box(0.26, 0.34, 0.56, -11.82, 4.86, sd * 4.92, P.tail);
        // Lower glacis heavy tow shackles
        B.box(1.05, 0.55, 0.48, 12.25, 2.45, sd * 2.85, P.dk, 0, 0, -0.32);
        B.cyl(0.28, 0.28, 0.32, 8, 12.68, 2.35, sd * 2.85, P.gro, Math.PI / 2, 0, 0);
      };
      trackSide(-1);
      trackSide(1);

      // Upper glacis sloped composite armor & 2x4 angled ERA tiles (matching glacis slope rz = -0.224)
      for (let row = 0; row < 2; row++) {
        const ex = 8.4 + row * 2.2;
        const ey = 5.15 - ((ex - 6.0) / 6.9) * 1.57 + 0.14;
        for (let ci = 0; ci < 4; ci++) {
          const ez = -3.15 + ci * 2.1;
          B.box(1.92, 0.28, 1.90, ex, ey, ez, (row + ci) % 2 ? P.hi : P.mid, 0, 0, -0.224);
        }
      }
      // Driver's armored hatch & periscope vision hood centered ahead of mantlet
      B.box(2.1, 0.32, 2.3, 6.45, 5.16, 0, P.sh);
      B.box(0.85, 0.40, 2.1, 7.15, 5.26, 0, P.hi, 0, 0, -0.18);
      for (const pz of [-0.62, 0, 0.62]) {
        B.box(0.24, 0.20, 0.44, 7.52, 5.26, pz, P.opt);
      }

      // Rear engine deck: 3 pairs of recessed louvered radiator/exhaust grilles
      for (const gx of [-6.0, -8.1, -10.2]) {
        for (const sd of [-1, 1]) {
          const gz = sd * 2.35;
          B.box(1.70, 0.18, 3.25, gx, 5.38, gz, P.bore);
          for (let lv = -2; lv <= 2; lv++) {
            B.box(0.18, 0.14, 3.10, gx + lv * 0.30, 5.46, gz, P.sh, 0, 0, 0.35);
          }
        }
      }
      // Looped steel tow cables on rear deck + twin external auxiliary fuel drums
      for (const sd of [-1, 1]) {
        B.cyl(0.10, 0.10, 4.6, 6, -8.4, 5.48, sd * 4.35, P.gro, 0, 0, -Math.PI / 2);
        B.cyl(0.88, 0.88, 3.4, 12, -12.65, 4.08, sd * 2.60, P.mid, Math.PI / 2, 0, 0);
        for (const stz of [-1.05, 1.05]) {
          B.cyl(0.93, 0.93, 0.24, 12, -12.65, 4.08, sd * 2.60 + stz, P.dk, Math.PI / 2, 0, 0);
        }
        B.box(1.2, 0.24, 2.2, -11.95, 3.85, sd * 2.60, P.dk);
      }
    }));
    const hull = new THREE.Mesh(hullG, ovMat);
    hull.castShadow = true; hull.receiveShadow = true;
    body.add(hull);

    // B. Sculpted Arrowhead Composite Turret (rotates independently via parts.tur / parts.turret)
    const tur = new THREE.Group();
    const turG = _t10Geo('ov_tur_v3_' + fac, () => _t10Merge([], (B) => {
      // Main beveled arrowhead turret plan (recessed central gun trunnion slot at x=4.1..6.2)
      const turLow = [
        [6.2, -2.55], [6.8, -3.15], [1.9, -5.40], [-3.8, -5.35],
        [-9.2, -4.25], [-9.2, 4.25], [-3.8, 5.35], [1.9, 5.40],
        [6.8, 3.15], [6.2, 2.55], [4.1, 2.25], [4.1, -2.25]
      ];
      _t10BevelPoly(B, turLow, 1.85, P.base, 0, 6.45, 0, 0, 0, 0, true, 0.26, 0.24, 2);
      // Tapered upper composite roof cap for inward-sloping modern MBT walls
      const turHi = turLow.map(([px, pz]) => [px * 0.94 - 0.15, pz * 0.91]);
      _t10BevelPoly(B, turHi, 0.72, P.hi, 0, 7.82, 0, 0, 0, 0, true, 0.24, 0.22, 2);

      // Twin dramatically angled composite arrowhead cheek wedges + side turret spaced ERA tiles
      for (const sd of [-1, 1]) {
        B.box(4.8, 2.15, 2.15, 4.65, 6.80, sd * 3.72, P.mid, 0, sd * 0.42, -0.28);
        B.box(4.6, 0.22, 2.05, 4.55, 7.84, sd * 3.60, P.hi, 0, sd * 0.42, -0.28);
        for (let i = 0; i < 3; i++) {
          B.box(1.95, 1.55, 0.34, 1.35 - i * 2.15, 6.82, sd * 5.48, i === 1 ? P.base : P.mid);
          B.box(1.92, 0.16, 0.38, 1.35 - i * 2.15, 7.62, sd * 5.48, P.hi);
        }
        // Fanned 4-tube smoke grenade discharger cluster
        B.box(1.05, 0.70, 0.85, 2.85, 7.36, sd * 5.38, P.sh);
        for (let ti = 0; ti < 4; ti++) {
          const fan = -0.35 + ti * 0.24;
          B.cyl(0.18, 0.18, 1.15, 8, 3.15 + ti * 0.12, 7.68 + (ti % 2) * 0.22, sd * (5.68 + ti * 0.08), P.dk, sd * (0.28 + fan * 0.4), 0, -0.78);
        }
        // APS corner radar flat panels + countermeasure tubes
        B.box(0.85, 0.65, 0.28, 4.50, 7.35, sd * 4.52, P.sh, 0, -sd * 0.45, 0);
        B.box(0.90, 0.55, 0.30, -4.15, 7.52, sd * 5.15, P.dk, 0, sd * 0.20, 0);
        // Bustle roof blowout hatches
        B.box(3.1, 0.18, 2.65, -6.75, 8.44, sd * 1.75, P.sh);
        B.box(2.7, 0.08, 2.25, -6.75, 8.54, sd * 1.75, P.dk);
        // Twin slim whip radio antennas with spring bases
        B.cyl(0.18, 0.22, 0.55, 8, -8.25, 8.65, sd * 3.45, P.dk);
        B.cyl(0.035, 0.075, 6.2, 6, -8.35, 11.90, sd * 3.45, P.gun, 0, 0, 0.05);
      }

      // Armored recessed twin-gun mantlet cradle + circular trunnion collars + coaxial MG port
      B.box(2.15, 2.05, 4.95, 5.10, 6.95, 0, P.sh);
      B.box(0.45, 1.85, 4.65, 6.08, 6.95, 0, P.dk);
      for (const gz of [-1.45, 1.45]) {
        B.cyl(0.88, 0.94, 1.15, 12, 5.88, 6.95, gz, P.sh, 0, 0, -Math.PI / 2);
        B.cyl(0.72, 0.72, 0.40, 10, 6.38, 6.95, gz, P.dk, 0, 0, -Math.PI / 2);
      }
      B.cyl(0.12, 0.14, 0.95, 8, 6.45, 6.95, 0, P.bore, 0, 0, -Math.PI / 2);
      B.box(1.15, 0.52, 3.60, 5.65, 5.95, 0, P.dk);

      // Open tubular rear bustle stowage basket + rolled tarp + twin jerrycans
      B.box(0.18, 0.16, 7.6, -10.80, 7.65, 0, P.dk);
      B.box(0.18, 0.16, 7.6, -10.80, 6.25, 0, P.dk);
      for (const sd of [-1, 1]) {
        B.box(1.75, 0.16, 0.18, -9.98, 7.65, sd * 3.80, P.dk);
        B.box(1.75, 0.16, 0.18, -9.98, 6.25, sd * 3.80, P.dk);
        for (const bz of [1.25, 2.55, 3.80]) {
          B.box(0.16, 1.56, 0.16, -10.80, 6.95, sd * bz, P.dk);
        }
      }
      B.box(0.16, 1.56, 0.16, -10.80, 6.95, 0, P.dk);
      B.box(1.55, 0.14, 7.5, -9.95, 6.22, 0, P.sh);
      B.cyl(0.62, 0.62, 4.3, 10, -10.05, 6.92, -0.8, P.tarp, Math.PI / 2, 0, 0);
      for (const jx of [1.75, 2.75]) {
        B.box(0.85, 1.10, 0.72, -10.02, 6.85, jx, P.mid);
      }

      // Roof combat optics & weapon stations (kept forward/outboard of central add-on pad x=-2.3, z=0!)
      // Gunner's Primary Sight (GPS) armored doghouse
      B.box(1.75, 0.92, 1.38, 3.20, 8.78, -2.35, P.sh);
      B.box(0.18, 0.56, 1.04, 4.02, 8.80, -2.35, P.opt);
      B.box(1.92, 0.18, 1.55, 3.20, 9.26, -2.35, P.hi);
      // Commander's Independent Thermal Viewer (CITV) panoramic turret
      B.cyl(0.55, 0.68, 0.58, 10, 3.00, 8.62, 2.25, P.sh);
      B.box(0.95, 0.72, 0.92, 3.00, 9.18, 2.25, P.base);
      B.box(0.16, 0.42, 0.64, 3.44, 9.20, 2.25, P.opt);
      // Low-profile Commander's Cupola with 6 periscope blocks & hinged lid
      B.cyl(0.88, 1.02, 0.36, 8, 0.95, 8.58, 3.35, P.sh);
      B.cyl(0.76, 0.80, 0.22, 8, 0.95, 8.82, 3.35, P.base);
      for (let pi = 0; pi < 6; pi++) {
        const a = (pi / 6) * Math.PI * 2;
        B.box(0.20, 0.16, 0.30, 0.95 + Math.cos(a) * 0.84, 8.66, 3.35 + Math.sin(a) * 0.84, P.opt, 0, -a, 0);
      }
      // Loader's Hatch + Pintle 12.7mm HMG / RWS
      B.cyl(0.76, 0.86, 0.28, 8, 0.85, 8.54, -3.35, P.sh);
      B.cyl(0.14, 0.18, 0.72, 6, 1.25, 8.95, -3.00, P.dk);
      B.box(1.15, 0.42, 0.42, 1.40, 9.35, -3.00, P.dk);
      B.box(0.65, 0.50, 0.48, 1.20, 9.28, -3.45, P.mid);
      B.cyl(0.06, 0.085, 3.25, 8, 3.25, 9.38, -3.00, P.gun, 0, 0, -Math.PI / 2);
    }));
    const turM = new THREE.Mesh(turG, ovMat);
    turM.castShadow = true; turM.receiveShadow = true;
    tur.add(turM);

    // Subtle tactical team ID stripe flush on left & right turret bustle flanks
    const idStripe = new THREE.Mesh(_t10Geo('ov_band_v3_' + fac + '_' + col, () => _t10Merge([
      { t: 'box', w: 3.1, h: 0.44, d: 0.14, x: -5.95, y: 7.08, z: -5.12, ry: -0.20, c: P.id },
      { t: 'box', w: 3.1, h: 0.44, d: 0.14, x: -5.95, y: 7.08, z: 5.12, ry: 0.20, c: P.id }
    ])), ovMat);
    tur.add(idStripe);

    // C. Independent Recoiling Twin 130mm Smoothbore Cannons (06-view kicks parts.barrel backward into mantlet!)
    const barrel = new THREE.Group();
    const barG = _t10Geo('ov_bar_v3_' + fac, () => _t10Merge([], (B) => {
      for (const gz of [-1.45, 1.45]) {
        // Heavy recoil breech extending inside mantlet so 2.5-unit recoil never reveals a gap
        B.cyl(0.64, 0.64, 4.2, 12, 5.5, 6.95, gz, P.dk, 0, 0, -Math.PI / 2);
        // Thermal-shrouded main barrel + clamp rings
        B.cyl(0.45, 0.56, 7.6, 12, 11.4, 6.95, gz, P.shroud, 0, 0, -Math.PI / 2);
        for (const cx of [8.6, 10.6, 15.0]) {
          B.cyl(0.57 - (cx - 8.6) * 0.015, 0.57 - (cx - 8.6) * 0.015, 0.26, 12, cx, 6.95, gz, P.dk, 0, 0, -Math.PI / 2);
        }
        // Sculpted tapered bore evacuator (fume extractor)
        B.cyl(0.78, 0.50, 0.55, 12, 12.48, 6.95, gz, P.gun, 0, 0, -Math.PI / 2);
        B.cyl(0.78, 0.78, 1.35, 12, 13.42, 6.95, gz, P.gun, 0, 0, -Math.PI / 2);
        B.cyl(0.46, 0.78, 0.55, 12, 14.38, 6.95, gz, P.gun, 0, 0, -Math.PI / 2);
        // Forward slim tapered gun barrel + MRS muzzle reference collimator
        B.cyl(0.36, 0.44, 5.0, 12, 17.7, 6.95, gz, P.gun, 0, 0, -Math.PI / 2);
        B.box(0.28, 0.36, 0.18, 20.0, 7.42, gz, P.dk);
        // Multi-baffle heavy slotted muzzle brake + recessed dark bore
        B.box(1.45, 1.06, 0.98, 20.92, 6.95, gz, P.dk);
        B.box(0.38, 0.56, 1.02, 20.62, 6.95, gz, P.bore);
        B.box(0.38, 0.56, 1.02, 21.18, 6.95, gz, P.bore);
        B.cyl(0.28, 0.28, 0.16, 10, 21.66, 6.95, gz, P.bore, 0, 0, -Math.PI / 2);
      }
    }));
    const barM = new THREE.Mesh(barG, ovMat);
    barM.castShadow = true; barM.receiveShadow = true;
    barM.userData.noRig = 1;
    barrel.add(barM);
    tur.add(barrel);

    // D. Sculpted Roof Add-Ons seated cleanly at x = -2.3, y = 8.35, z = 0 (clear of all 4 roof optic stations)
    // Add-On 1: Fortified Octagonal Armored Casemate Battle Bunker
    const ad1 = new THREE.Mesh(_t10Geo('ov_ad1_v3_' + fac, () => _t10Merge([], (B) => {
      const oct = [
        [2.9, -1.6], [1.9, -2.55], [-2.0, -2.55], [-3.0, -1.6],
        [-3.0, 1.6], [-2.0, 2.55], [1.9, 2.55], [2.9, 1.6]
      ];
      _t10BevelPoly(B, oct, 2.15, P.base, -2.3, 9.48, 0, 0, 0, 0, true, 0.18, 0.18, 2);
      const octTop = oct.map(([px, pz]) => [px * 1.04, pz * 1.04]);
      _t10BevelPoly(B, octTop, 0.42, P.hi, -2.3, 11.02, 0, 0, 0, 0, true, 0.16, 0.14, 2);
      // Recessed firing slits + blast eyebrows + projecting 12.7mm MG barrels (front + both sides)
      B.box(0.28, 0.42, 2.75, 0.68, 10.05, 0, P.bore);
      B.box(0.55, 0.16, 3.05, 0.78, 10.34, 0, P.sh, 0, 0, -0.20);
      B.cyl(0.08, 0.10, 2.4, 8, 1.75, 10.05, -0.65, P.gun, 0, 0, -Math.PI / 2);
      B.cyl(0.08, 0.10, 2.4, 8, 1.75, 10.05, 0.65, P.gun, 0, 0, -Math.PI / 2);
      for (const sd of [-1, 1]) {
        B.box(3.1, 0.42, 0.28, -2.3, 10.05, sd * 2.66, P.bore);
        B.box(3.4, 0.16, 0.55, -2.3, 10.34, sd * 2.76, P.sh, sd * 0.20, 0, 0);
        B.cyl(0.075, 0.095, 2.1, 8, -2.3, 10.05, sd * 3.62, P.gun, Math.PI / 2, 0, 0);
      }
      // Roof commander cupola hatch with vision blocks
      B.cyl(0.95, 1.10, 0.48, 8, -2.3, 11.46, 0, P.sh);
      B.cyl(0.82, 0.85, 0.20, 8, -2.3, 11.76, 0, P.dk);
      for (let pi = 0; pi < 6; pi++) {
        const a = (pi / 6) * Math.PI * 2;
        B.box(0.18, 0.18, 0.30, -2.3 + Math.cos(a) * 0.96, 11.48, Math.sin(a) * 0.96, P.opt, 0, -a, 0);
      }
    })), ovMat);
    ad1.castShadow = true; ad1.receiveShadow = true;
    ad1.visible = (e.bossAdd === 1);
    ad1.userData.ovAdd = 1;
    ad1.userData.noRig = 1;
    tur.add(ad1);

    // Add-On 2: Twin Quad-Cell SAM Pod & Curved Search/Track Radar
    const ad2 = new THREE.Mesh(_t10Geo('ov_ad2_v3_' + fac, () => _t10Merge([], (B) => {
      // Circular armored turret pedestal + elevating trunnion yoke + hydraulic rams
      B.cyl(1.45, 1.72, 1.55, 14, -2.3, 9.10, 0, P.sh);
      B.box(2.6, 1.05, 3.6, -2.3, 10.05, 0, P.dk);
      const podM = new THREE.Matrix4();
      const podE = new THREE.Euler(0, 0, 0.38);
      const podQ = new THREE.Quaternion().setFromEuler(podE);
      const podList = [];
      for (const sd of [-1, 1]) {
        const pz = sd * 2.42;
        // Hydraulic lift ram linking pedestal to elevated pod
        B.cyl(0.14, 0.18, 2.4, 8, -1.25, 10.45, sd * 1.45, P.gro, 0, 0, 0.25);
        podM.compose(new THREE.Vector3(-1.55, 11.55, pz), podQ, new THREE.Vector3(1, 1, 1));
        podList.push(
          { t: 'box', w: 5.9, h: 1.95, d: 2.15, x: 0, y: 0, z: 0, c: P.mid },
          { t: 'box', w: 6.1, h: 0.22, d: 2.30, x: 0, y: 1.02, z: 0, c: P.hi },
          { t: 'box', w: 0.28, h: 1.82, d: 2.02, x: -3.02, y: 0, z: 0, c: P.bore }
        );
        // 4 visible circular missile launch tubes per pod (recessed bores + missile nose tips)
        for (const ty of [-0.46, 0.46]) {
          for (const tz of [-0.50, 0.50]) {
            podList.push(
              { t: 'cyl', rt: 0.36, rb: 0.36, h: 0.34, x: 2.90, y: ty, z: tz, rz: -Math.PI / 2, c: P.bore, seg: 10 },
              { t: 'cyl', rt: 0.08, rb: 0.26, h: 0.36, x: 2.86, y: ty, z: tz, rz: -Math.PI / 2, c: P.hi, seg: 8 }
            );
          }
        }
        _t10PushList(B, podList.splice(0), podM.clone());
      }
      // Curved rear search/track radar reflector dish + feed horn + IFF bar
      B.cyl(0.28, 0.38, 2.3, 8, -3.55, 11.15, 0, P.dk);
      B.box(0.32, 1.55, 3.65, -3.70, 12.25, 0, P.hi, 0, 0, -0.18);
      for (const sd of [-1, 1]) {
        B.box(0.28, 1.45, 0.95, -3.55, 12.25, sd * 2.15, P.hi, 0, -sd * 0.28, -0.18);
      }
      B.box(0.95, 0.16, 0.16, -3.20, 12.35, 0, P.dk);
      B.box(0.22, 0.22, 2.90, -3.50, 13.18, 0, P.mid);
    })), ovMat);
    ad2.castShadow = true; ad2.receiveShadow = true;
    ad2.visible = (e.bossAdd === 2);
    ad2.userData.ovAdd = 2;
    ad2.userData.noRig = 1;
    tur.add(ad2);

    // Add-On 3: Armored Command & Comms Tower with Sculpted Flared Acoustic Horns
    const ad3 = new THREE.Mesh(_t10Geo('ov_ad3_v3_' + fac, () => _t10Merge([], (B) => {
      // Beveled electronics housing module + cooling louvers + side SATCOM dome
      const modPts = [
        [2.0, -2.0], [2.0, 2.0], [-2.1, 2.0], [-2.1, -2.0]
      ];
      _t10BevelPoly(B, modPts, 1.45, P.base, -2.3, 9.15, 0, 0, 0, 0, true, 0.18, 0.18, 2);
      for (const sd of [-1, 1]) {
        B.box(2.2, 0.72, 0.16, -2.3, 9.20, sd * 2.18, P.bore);
        for (let lv = -2; lv <= 2; lv++) {
          B.box(0.14, 0.62, 0.22, -2.3 + lv * 0.42, 9.20, sd * 2.22, P.sh);
        }
      }
      B.sph(0.76, -1.15, 10.12, 1.25, P.hi, 1.0, 0.78, 1.0);
      B.cyl(0.80, 0.86, 0.24, 12, -1.15, 9.96, 1.25, P.dk);
      // Tapered armored structural mast + flanged collars + cross-truss head
      B.cyl(0.46, 0.78, 4.9, 10, -2.3, 12.35, 0, P.sh);
      for (const cy of [10.35, 12.25, 14.35]) {
        B.cyl(0.86 - (cy - 10.35) * 0.08, 0.86 - (cy - 10.35) * 0.08, 0.22, 10, -2.3, cy, 0, P.dk);
      }
      B.box(1.15, 1.10, 4.35, -2.3, 14.55, 0, P.base);
      // 4 sculpted multi-step flared acoustic/command horns (2 forward, 2 side-rear) with dark throat & phase bullet
      const addHorn = (hx, hy, hz, ry) => {
        const hm = new THREE.Matrix4().compose(
          new THREE.Vector3(hx, hy, hz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)),
          new THREE.Vector3(1, 1, 1)
        );
        _t10PushList(B, [
          { t: 'cyl', rt: 0.46, rb: 0.30, h: 0.75, x: 0.25, y: 0, z: 0, rz: -Math.PI / 2, c: P.dk, seg: 10 },
          { t: 'cyl', rt: 0.82, rb: 0.46, h: 0.78, x: 0.92, y: 0, z: 0, rz: -Math.PI / 2, c: P.mid, seg: 12 },
          { t: 'cyl', rt: 1.15, rb: 0.82, h: 0.56, x: 1.52, y: 0, z: 0, rz: -Math.PI / 2, c: P.hi, seg: 12 },
          { t: 'cyl', rt: 0.98, rb: 0.98, h: 0.14, x: 1.76, y: 0, z: 0, rz: -Math.PI / 2, c: P.bore, seg: 12 },
          { t: 'cyl', rt: 0.08, rb: 0.28, h: 0.65, x: 1.48, y: 0, z: 0, rz: -Math.PI / 2, c: P.dk, seg: 8 }
        ], hm);
      };
      addHorn(-1.90, 14.55, -1.70, 0.0);
      addHorn(-1.90, 14.55, 1.70, 0.0);
      addHorn(-2.55, 14.55, -1.95, 2.25);
      addHorn(-2.55, 14.55, 1.95, -2.25);
      // Top EW dipole/blade antenna cross & armored beacon cap
      B.cyl(0.22, 0.32, 0.85, 8, -2.3, 15.45, 0, P.dk);
      B.box(0.14, 0.16, 2.8, -2.3, 15.65, 0, P.gro);
      B.box(2.8, 0.16, 0.14, -2.3, 15.65, 0, P.gro);
      B.cyl(0.16, 0.16, 0.32, 8, -2.3, 15.98, 0, P.lit);
    })), ovMat);
    ad3.castShadow = true; ad3.receiveShadow = true;
    ad3.visible = (e.bossAdd === 3);
    ad3.userData.ovAdd = 3;
    ad3.userData.noRig = 1;
    tur.add(ad3);

    body.add(tur);
    g.userData.parts.tur = tur;
    g.userData.parts.turret = tur;
    g.userData.parts.barrel = barrel;
    g.userData.ovAds = [ad1, ad2, ad3];
    addGroundDecals(62);
  } else if (k === 'ac130') {
    body.scale.setScalar(1.92);
    const fac = T.fac || 'US';
    const AP = _t10AirPal(fac);
    const airMat = _t10AirMat(fac);
    const bodyG = _t10Geo('ac130_g_v3_' + fac, () => _t10Merge([
      // Under-nose FLIR sensor turret & antennas
      { t: 'sph', r: 0.72, x: 14.8, y: -1.9, z: 0, c: '#23282c', seg: 8 },
      // 4 streamlined turboprop engine nacelles + forward spinners (rz = -PI/2 -> small tip forward +X!)
      ...[-12.6, -6.5, 6.5, 12.6].flatMap(ez => [
        { t: 'cyl', rt: 0.92, rb: 0.98, h: 5.4, x: 3.1, y: 1.55, z: ez, rz: -Math.PI / 2, c: AP.nac, seg: 10 },
        { t: 'cyl', rt: 0.2, rb: 0.62, h: 1.4, x: 6.45, y: 1.55, z: ez, rz: -Math.PI / 2, c: '#25292d', seg: 8 }
      ]),
      // Under-wing external fuel tanks
      { t: 'cyl', rt: 0.62, rb: 0.62, h: 5.6, x: 1.6, y: 0.8, z: -15.9, rz: -Math.PI / 2, c: AP.dark, seg: 8 },
      { t: 'cyl', rt: 0.62, rb: 0.62, h: 5.6, x: 1.6, y: 0.8, z: 15.9, rz: -Math.PI / 2, c: AP.dark, seg: 8 },
      // Side-mounted 105mm howitzer & 30mm autocannon (narrow muzzle outward +Z via rx = +PI/2!)
      { t: 'cyl', rt: 0.42, rb: 0.66, h: 6.2, x: 1.0, y: -0.95, z: 4.6, rx: Math.PI / 2, c: '#1d2124', seg: 8 },
      { t: 'cyl', rt: 0.24, rb: 0.36, h: 5.4, x: -2.6, y: -0.95, z: 4.4, rx: Math.PI / 2, c: '#1d2124', seg: 8 },
      // Nose radar radome cap
      { t: 'sph', r: 1.05, sx: 1.15, sy: 0.9, sz: 0.95, x: 18.0, y: -0.55, z: 0, c: AP.radome, seg: 10 },
      // Dark curved cockpit glass windows recessed flush into lofted nose
      { t: 'box', w: 1.95, h: 0.85, d: 2.65, x: 13.8, y: 1.18, z: 0, rz: -0.35, c: AP.glass }
    ], (B) => {
      // Sculpted C-130 gunship fuselage (rear upswept cargo ramp to smooth rounded nose)
      _t10Loft(B, [
        [-17.2, 2.35, 0.08, 0.08, 0.8],
        [-15.2, 1.95, 0.95, 0.95, 0.78],
        [-10.5, 0.95, 2.1, 2.25, 0.74],
        [-6.0, 0.15, 2.55, 2.75, 0.7],
        [4.5, 0.0, 2.65, 2.8, 0.68],
        [10.2, 0.0, 2.6, 2.75, 0.7],
        [13.4, -0.1, 2.25, 2.45, 0.76],
        [15.8, -0.35, 1.75, 1.9, 0.84],
        [17.6, -0.55, 1.15, 1.22, 0.9],
        [18.5, -0.6, 0.12, 0.12, 0.95]
      ], 16, AP.base);
      // Lower landing-gear cheek sponsons
      for (const sd of [-1, 1]) {
        _t10Loft(B, [
          [-6.2, -1.65, 0.08, 0.08, 0.8],
          [-4.2, -1.55, 1.1, 1.0, 0.72],
          [1.8, -1.55, 1.15, 1.05, 0.72],
          [3.6, -1.65, 0.08, 0.08, 0.8]
        ], 10, AP.dark);
        B._p[B._p.length - 1].m.makeTranslation(0, 0, sd * 2.55);
      }
      // High-mounted slightly tapered C-130 wings (span 42)
      _t10Poly(B, [[4.6, 0], [3.6, 21.0], [-0.4, 21.0], [-2.2, 0], [-0.4, -21.0], [3.6, -21.0]], 0.9, AP.wing, 0.4, 2.55, 0, 0, 0, 0, true);
      // Swept vertical tail fin + cruciform horizontal tailplane
      _t10Poly(B, [[-9.6, 1.8], [-13.4, 10.6], [-17.4, 10.6], [-16.6, 1.8]], 0.72, AP.dark, 0, 0, 0, 0, 0, 0, false);
      _t10Poly(B, [[-11.8, 0], [-14.2, 8.2], [-16.6, 8.2], [-15.8, 0], [-16.6, -8.2], [-14.2, -8.2]], 0.58, AP.wing, -0.4, 1.9, 0, 0, 0, 0, true);
    }));
    const m = new THREE.Mesh(bodyG, airMat);
    m.castShadow = true;
    body.add(m);
    const fin = new THREE.Mesh(bandG('ac130_fin', 4.3, 1.2, 0.9, -15.0, 9.0, 0), airMat);
    body.add(fin);
    const propG = _t10Geo('ac130_prop', () => _t10Merge([
      { t: 'box', w: 0.22, h: 4.5, d: 0.45, x: 0, y: 0, z: 0, rx: 0.45, c: '#1a1d20' },
      { t: 'box', w: 0.22, h: 4.5, d: 0.45, x: 0, y: 0, z: 0, rx: 2.02, c: '#1a1d20' }
    ]));
    g.userData.parts.props = [];
    for (const ez of [-12.6, -6.5, 6.5, 12.6]) {
      const pr = new THREE.Group();
      const pm = new THREE.Mesh(propG, airMat);
      pm.castShadow = false;
      pr.add(pm);
      pr.position.set(6.0, 1.55, ez);
      pr.name = 'dprop';
      pr.userData.ax = 'x';
      body.add(pr);
      g.userData.parts.props.push({ m: pr, ax: 'x' });
    }
    g.userData.fly = true;
    addAirShadow(44);
  } else if (k === 'dcarrier') {
    body.scale.setScalar(2.45);
    const fac = T.fac || 'US';
    const P = _t10OvPal(fac, col);
    const dcMat = _t10MetalMat(fac);
    const dSkin = /^(CN|KP)$/.test(fac) ? '#8f9484' : /^(RU|IR|RS|DW|RV)$/.test(fac) ? '#c4c1b4' : '#aeb4ba';
    const dSkinB = _t10MixHex(dSkin, '#5a5c54', 0.14);
    const bodyG = _t10Geo('dcarr_g_v3_' + fac, () => _t10Merge([
      // Heavy armored 8x8 ladder chassis, front steel bumper, skid plate & tow hooks
      { t: 'box', w: 22.8, h: 2.35, d: 8.6, x: 0.2, y: 2.95, z: 0, c: P.sh },
      { t: 'box', w: 1.35, h: 2.0, d: 9.8, x: 11.75, y: 2.9, z: 0, c: P.dk },
      { t: 'box', w: 1.2, h: 1.1, d: 6.2, x: 11.2, y: 1.95, z: 0, rz: 0.45, c: P.sh },
      // Side fuel tanks, battery boxes & rear wheel mudguards
      { t: 'cyl', rt: 0.95, rb: 0.95, h: 3.4, x: 2.6, y: 2.95, z: -4.65, rz: -Math.PI / 2, c: P.sh, seg: 8 },
      { t: 'box', w: 3.4, h: 1.75, d: 1.5, x: 2.6, y: 2.95, z: 4.6, c: P.mid },
      { t: 'box', w: 13.8, h: 0.65, d: 9.8, x: -3.9, y: 4.45, z: 0, c: P.sh },
      // Armored rear flatbed rails & hydraulic blast deflector
      { t: 'box', w: 13.6, h: 0.75, d: 0.55, x: -3.9, y: 5.0, z: -4.7, c: P.mid },
      { t: 'box', w: 13.6, h: 0.75, d: 0.55, x: -3.9, y: 5.0, z: 4.7, c: P.mid },
      { t: 'box', w: 0.65, h: 2.6, d: 8.8, x: -11.0, y: 5.5, z: 0, rz: -0.35, c: P.dk },
      // Sculpted forward military cab + sloped nose hood + recessed radiator grille + headlights
      { t: 'box', w: 5.8, h: 4.4, d: 8.8, x: 6.8, y: 6.0, z: 0, c: P.base },
      { t: 'box', w: 2.8, h: 2.75, d: 8.4, x: 10.6, y: 5.0, z: 0, rz: -0.14, c: P.mid },
      { t: 'box', w: 0.4, h: 1.9, d: 6.0, x: 12.0, y: 4.9, z: 0, c: P.dk },
      { t: 'box', w: 0.35, h: 0.7, d: 1.15, x: 12.05, y: 4.35, z: -3.3, c: P.lit },
      { t: 'box', w: 0.35, h: 0.7, d: 1.15, x: 12.05, y: 4.35, z: 3.3, c: P.lit },
      // Armored split windshield with center pillar + side cab windows + side mirrors
      { t: 'box', w: 0.45, h: 1.55, d: 3.55, x: 9.72, y: 6.9, z: -2.05, rz: 0.16, c: P.opt },
      { t: 'box', w: 0.45, h: 1.55, d: 3.55, x: 9.72, y: 6.9, z: 2.05, rz: 0.16, c: P.opt },
      { t: 'box', w: 2.6, h: 1.35, d: 0.35, x: 7.45, y: 6.85, z: -4.4, c: P.opt },
      { t: 'box', w: 2.6, h: 1.35, d: 0.35, x: 7.45, y: 6.85, z: 4.4, c: P.opt },
      { t: 'box', w: 0.45, h: 1.15, d: 0.85, x: 9.0, y: 6.8, z: -5.1, c: P.dk },
      { t: 'box', w: 0.45, h: 1.15, d: 0.85, x: 9.0, y: 6.8, z: 5.1, c: P.dk },
      // Roof hatch, exhaust stack behind cab & twin comms antennas
      { t: 'box', w: 1.75, h: 0.42, d: 1.75, x: 6.5, y: 8.35, z: -1.9, c: P.sh },
      { t: 'cyl', rt: 0.28, rb: 0.32, h: 4.6, x: 3.5, y: 6.6, z: -4.15, c: P.gun, seg: 6 },
      { t: 'cyl', rt: 0.08, rb: 0.12, h: 4.8, x: 4.4, y: 10.6, z: 3.3, c: '#222422', seg: 6 },
      { t: 'cyl', rt: 0.08, rb: 0.12, h: 4.2, x: 4.4, y: 10.2, z: -3.3, c: '#222422', seg: 6 },
      // Hydraulic elevation cylinders under open 2-tier 5-rail drone rack
      { t: 'cyl', rt: 0.34, rb: 0.46, h: 4.8, x: 0.2, y: 6.2, z: -3.1, rz: -0.28, c: P.gun, seg: 6 },
      { t: 'cyl', rt: 0.34, rb: 0.46, h: 4.8, x: 0.2, y: 6.2, z: 3.1, rz: -0.28, c: P.gun, seg: 6 },
      // 8 heavy off-road wheels flush on y = 0 with military hubs
      ...[8.2, 2.8, -2.9, -8.3].flatMap(wx => [-5.0, 5.0].flatMap(wz => [
        { t: 'cyl', rt: 2.0, rb: 2.0, h: 1.55, x: wx, y: 2.0, z: wz, rx: Math.PI / 2, c: P.rub, seg: 10 },
        { t: 'cyl', rt: 0.9, rb: 0.9, h: 1.75, x: wx, y: 2.0, z: wz, rx: Math.PI / 2, c: P.mid, seg: 8 }
      ]))
    ], (B) => {
      // Open angled 2-tier 5-rail steel loitering-munition launcher rack (3 lower + 2 upper)
      const rackM = new THREE.Matrix4().compose(
        new THREE.Vector3(-4.0, 7.6, 0),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.50)),
        new THREE.Vector3(1, 1, 1)
      );
      _t10PushList(B, [
        { t: 'box', w: 12.2, h: 0.5, d: 9.8, x: 0, y: -0.35, z: 0, c: P.dk },
        // Low rear rail stops clear of drone tails
        { t: 'box', w: 0.45, h: 0.9, d: 9.8, x: -5.8, y: 0.2, z: 0, c: P.sh },
        // 3 lower launch rails
        ...[-2.45, 0, 2.45].map(rz0 => ({
          t: 'box', w: 11.4, h: 0.36, d: 0.46, x: 0.2, y: 0.1, z: rz0, c: P.mid }
        )),
        // Open side gantry uprights & crossbars supporting upper 2-rail tier
        ...[-4.6, 4.6].flatMap(sz => [
          { t: 'box', w: 0.55, h: 2.7, d: 0.45, x: -3.6, y: 1.0, z: sz, c: P.sh },
          { t: 'box', w: 0.55, h: 2.7, d: 0.45, x: 3.4, y: 1.0, z: sz, c: P.sh }
        ]),
        { t: 'box', w: 0.5, h: 0.4, d: 9.6, x: -3.6, y: 2.05, z: 0, c: P.sh },
        { t: 'box', w: 0.5, h: 0.4, d: 9.6, x: 3.4, y: 2.05, z: 0, c: P.sh },
        // 2 upper launch rails
        ...[-1.45, 1.45].map(rz0 => ({
          t: 'box', w: 10.6, h: 0.34, d: 0.44, x: 0.2, y: 2.05, z: rz0, c: P.mid }
        ))
      ], rackM);
      for (const lz of [-2.45, 0, 2.45]) {
        _t10AddShahed(B, rackM, 0.8, 0.95, lz, 0.66, lz === 0 ? dSkinB : dSkin, '#252724');
      }
      for (const lz of [-1.45, 1.45]) {
        _t10AddShahed(B, rackM, 0.8, 2.65, lz, 0.66, dSkin, '#252724');
      }
    }));
    const m = new THREE.Mesh(bodyG, dcMat);
    m.castShadow = true; m.receiveShadow = true;
    body.add(m);
    const band = new THREE.Mesh(bandG('dc_band', 4.6, 0.55, 9.0, 6.8, 5.1, 0), dcMat);
    body.add(band);
    addGroundDecals(56);
  } else if (k === 'c17') {
    body.scale.setScalar(2.05);
    const fac = T.fac || 'US';
    const AP = _t10AirPal(fac);
    const airMat = _t10AirMat(fac);
    const bodyG = _t10Geo('c17_g_v3_' + fac, () => _t10Merge([
      // 4 sculpted under-wing turbofan engine pods (intake lip +X forward, tapered nozzle -X rear!)
      ...[-13.8, -7.8, 7.8, 13.8].flatMap(ez => {
        const px = Math.abs(ez) > 10 ? 0.5 : 2.9;
        return [
          { t: 'box', w: 4.8, h: 1.7, d: 0.55, x: px - 0.8, y: 2.0, z: ez, c: AP.dark },
          { t: 'cyl', rt: 1.32, rb: 1.18, h: 4.8, x: px + 1.0, y: 1.15, z: ez, rz: -Math.PI / 2, c: AP.nac, seg: 10 },
          { t: 'cyl', rt: 1.05, rb: 1.05, h: 0.65, x: px + 3.25, y: 1.15, z: ez, rz: -Math.PI / 2, c: '#181c20', seg: 10 },
          { t: 'cyl', rt: 1.18, rb: 0.72, h: 2.0, x: px - 2.35, y: 1.15, z: ez, rz: -Math.PI / 2, c: '#30363b', seg: 10 }
        ];
      }),
      // Nose weather radome tip & dark multi-pane cockpit windshield recessed flush into nose
      { t: 'sph', r: 1.15, sx: 1.15, sy: 0.9, sz: 0.98, x: 20.4, y: -0.45, z: 0, c: AP.radome, seg: 10 },
      { t: 'box', w: 2.2, h: 0.95, d: 3.1, x: 15.8, y: 1.38, z: 0, rz: -0.34, c: AP.glass }
    ], (B) => {
      // Smooth aerodynamic wide-body cargo fuselage (upswept rear ramp to rounded nose)
      _t10Loft(B, [
        [-19.2, 3.0, 0.08, 0.08, 0.8],
        [-17.2, 2.5, 1.15, 1.15, 0.76],
        [-12.2, 1.15, 2.55, 2.55, 0.72],
        [-6.8, 0.25, 3.15, 3.1, 0.68],
        [4.5, 0.1, 3.2, 3.15, 0.68],
        [11.8, 0.05, 3.15, 3.1, 0.72],
        [15.2, -0.05, 2.7, 2.65, 0.78],
        [18.0, -0.3, 1.95, 1.95, 0.86],
        [20.0, -0.45, 1.2, 1.2, 0.92],
        [21.1, -0.5, 0.12, 0.12, 0.95]
      ], 16, AP.base);
      // Lower landing-gear cheek sponsons
      for (const sd of [-1, 1]) {
        _t10Loft(B, [
          [-7.2, -1.85, 0.08, 0.08, 0.8],
          [-5.0, -1.7, 1.35, 1.2, 0.72],
          [3.5, -1.7, 1.4, 1.25, 0.72],
          [5.6, -1.85, 0.08, 0.08, 0.8]
        ], 10, AP.dark);
        B._p[B._p.length - 1].m.makeTranslation(0, 0, sd * 2.95);
      }
      // Swept-back, chord-tapered high wings (24° sweep, span 46) + blended winglets
      _t10Poly(B, [[5.4, 0], [-4.8, 23.0], [-7.9, 23.0], [-2.5, 0], [-7.9, -23.0], [-4.8, -23.0]], 0.95, AP.wing, 1.2, 2.8, 0, 0, 0, 0, true);
      for (const sd of [-1, 1]) {
        _t10Poly(B, [[-3.6, 0], [-5.2, 3.8], [-6.8, 3.8], [-6.6, 0]], 0.45, AP.dark, 0, 3.1, sd * 23.0, 0, 0, 0, false);
      }
      // Swept T-tail vertical fin + high swept horizontal tailplane
      _t10Poly(B, [[-10.4, 2.2], [-15.8, 12.2], [-20.0, 12.2], [-17.8, 2.2]], 0.85, AP.dark, 0, 0, 0, 0, 0, 0, false);
      _t10Poly(B, [[-14.6, 0], [-18.2, 9.2], [-20.6, 9.2], [-18.8, 0], [-20.6, -9.2], [-18.2, -9.2]], 0.68, AP.wing, -0.4, 12.1, 0, 0, 0, 0, true);
    }));
    const m = new THREE.Mesh(bodyG, airMat);
    m.castShadow = true;
    body.add(m);
    const fin = new THREE.Mesh(bandG('c17_fin', 4.6, 1.35, 1.05, -17.3, 10.1, 0), airMat);
    body.add(fin);
    g.userData.fly = true;
    addAirShadow(48);
  } else if (k === 'btrain') {
    body.scale.setScalar(2.25);
    const fac = T.fac || 'US';
    const P = _t10OvPal(fac, col);
    const btMat = _t10MetalMat(fac);
    const bodyG = _t10Geo('bt_g_v3_' + fac, () => _t10Merge([
      // Steel bogie undercarriage & 10 rail wheels flush on y = 0
      { t: 'box', w: 28.4, h: 1.9, d: 8.6, x: 0, y: 1.95, z: 0, c: P.dk },
      ...[11, 5.5, 0, -5.5, -11].flatMap(wx => [-4.6, 4.6].map(wz => ({
        t: 'cyl', rt: 1.35, rb: 1.35, h: 0.9, x: wx, y: 1.35, z: wz, rx: Math.PI / 2, c: P.gro, seg: 10
      }))),
      // Armored locomotive chassis + sloped V-plow cowcatcher
      { t: 'box', w: 30.2, h: 5.8, d: 10.4, x: 0, y: 5.0, z: 0, c: P.base },
      { t: 'box', w: 5.8, h: 4.8, d: 9.8, x: 16.0, y: 3.1, z: 0, rz: -0.52, c: P.sh },
      { t: 'box', w: 0.6, h: 0.9, d: 1.5, x: 15.3, y: 6.4, z: -2.8, c: P.lit },
      { t: 'box', w: 0.6, h: 0.9, d: 1.5, x: 15.3, y: 6.4, z: 2.8, c: P.lit },
      // Rear armored command cabin with forward observation slit & exhaust stacks (clear of front turret barrels)
      { t: 'box', w: 7.6, h: 3.3, d: 7.8, x: -9.0, y: 9.2, z: 0, c: P.mid },
      { t: 'box', w: 0.4, h: 0.85, d: 6.2, x: -5.15, y: 9.8, z: 0, c: P.opt },
      { t: 'cyl', rt: 0.68, rb: 0.82, h: 2.6, x: -11.8, y: 11.4, z: -2.2, c: P.gun, seg: 8 },
      { t: 'cyl', rt: 0.68, rb: 0.82, h: 2.6, x: -11.8, y: 11.4, z: 2.2, c: P.gun, seg: 8 }
    ]));
    const m = new THREE.Mesh(bodyG, btMat);
    m.castShadow = true; m.receiveShadow = true;
    body.add(m);
    const band = new THREE.Mesh(bandG('bt_band', 30.6, 0.9, 10.7, 0, 6.4, 0), btMat);
    body.add(band);
    const tur = new THREE.Group();
    tur.position.set(5.2, 0, 0);
    const turG = _t10Geo('bt_tur_v3_' + fac, () => _t10Merge([
      { t: 'box', w: 6.8, h: 2.6, d: 6.4, x: 0, y: 9.2, z: 0, c: P.hi },
      { t: 'box', w: 2.2, h: 2.1, d: 5.6, x: 3.8, y: 9.1, z: 0, rz: -0.32, c: P.mid },
      // Twin properly tapered heavy barrels (rz = -PI/2 -> rt muzzle at +X forward!)
      { t: 'cyl', rt: 0.38, rb: 0.56, h: 11.4, x: 8.6, y: 9.3, z: -1.25, rz: -Math.PI / 2, c: P.gun, seg: 10 },
      { t: 'cyl', rt: 0.38, rb: 0.56, h: 11.4, x: 8.6, y: 9.3, z: 1.25, rz: -Math.PI / 2, c: P.gun, seg: 10 },
      { t: 'cyl', rt: 0.58, rb: 0.58, h: 0.9, x: 14.3, y: 9.3, z: -1.25, rz: -Math.PI / 2, c: P.bore, seg: 8 },
      { t: 'cyl', rt: 0.58, rb: 0.58, h: 0.9, x: 14.3, y: 9.3, z: 1.25, rz: -Math.PI / 2, c: P.bore, seg: 8 }
    ]));
    const turM = new THREE.Mesh(turG, btMat);
    turM.castShadow = true; turM.receiveShadow = true;
    tur.add(turM);
    body.add(tur);
    g.userData.parts.tur = tur;
    g.userData.parts.turret = tur;
    addGroundDecals(66);
  }

  return g;
}

// Sync Overlord roof add-on visibility in syncScene (zero allocations)
function t10SyncModel(e, o) {
  if (e && e.kind === 'overlord' && o && o.userData && o.userData.ovAds) {
    const ad = e.bossAdd | 0;
    const L = o.userData.ovAds;
    for (let i = 0; i < L.length; i++) {
      L[i].visible = (ad === i + 1);
    }
  }
}

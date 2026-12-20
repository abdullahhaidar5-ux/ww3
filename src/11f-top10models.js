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
    body.scale.setScalar(2.65);
    const hullG = _t10Geo('ov_hull_v2', () => _t10Merge([
      // Tracks & side armored composite skirts
      { t: 'box', w: 22.4, h: 4.0, d: 3.4, x: 0, y: 2.0, z: -6.8, c: '#232624' },
      { t: 'box', w: 22.4, h: 4.0, d: 3.4, x: 0, y: 2.0, z: 6.8, c: '#232624' },
      { t: 'box', w: 21.6, h: 2.9, d: 1.15, x: 0, y: 3.6, z: -8.55, c: '#545a50' },
      { t: 'box', w: 21.6, h: 2.9, d: 1.15, x: 0, y: 3.6, z: 8.55, c: '#545a50' },
      // Segmented skirt seams & lower fender mudflaps
      { t: 'box', w: 22.0, h: 0.45, d: 1.35, x: 0, y: 4.95, z: -8.5, c: '#3d423a' },
      { t: 'box', w: 22.0, h: 0.45, d: 1.35, x: 0, y: 4.95, z: 8.5, c: '#3d423a' },
      // Main sloped hull + glacis plate + rear engine deck
      { t: 'box', w: 19.6, h: 4.0, d: 12.6, x: -0.4, y: 4.4, z: 0, c: '#63695f' },
      { t: 'box', w: 6.0, h: 2.4, d: 12.4, x: 9.3, y: 3.85, z: 0, rz: -0.38, c: '#585e54' },
      { t: 'box', w: 5.8, h: 0.65, d: 9.6, x: -6.9, y: 6.55, z: 0, c: '#2b2f2c' },
      // Headlights & front tow shackles
      { t: 'box', w: 0.7, h: 0.65, d: 1.1, x: 10.7, y: 4.95, z: -5.2, c: '#e8dfb8' },
      { t: 'box', w: 0.7, h: 0.65, d: 1.1, x: 10.7, y: 4.95, z: 5.2, c: '#e8dfb8' },
      { t: 'box', w: 1.2, h: 0.8, d: 0.55, x: 11.4, y: 2.9, z: -3.2, c: '#333633' },
      { t: 'box', w: 1.2, h: 0.8, d: 0.55, x: 11.4, y: 2.9, z: 3.2, c: '#333633' },
      // Rear external fuel drums
      { t: 'cyl', rt: 1.15, rb: 1.15, h: 3.8, x: -11.4, y: 5.1, z: -3.2, rx: Math.PI / 2, c: '#4c5247', seg: 10 },
      { t: 'cyl', rt: 1.15, rb: 1.15, h: 3.8, x: -11.4, y: 5.1, z: 3.2, rx: Math.PI / 2, c: '#4c5247', seg: 10 },
      // Road wheels & sprockets
      ...[8.8, 5.2, 1.7, -1.8, -5.3, -8.8].flatMap(wx => [-6.9, 6.9].map(wz => ({
        t: 'cyl', rt: 1.45, rb: 1.45, h: 2.1, x: wx, y: 1.5, z: wz, rx: Math.PI / 2, c: '#353835', seg: 8
      })))
    ]));
    const hull = new THREE.Mesh(hullG, vcMat);
    hull.castShadow = true; hull.receiveShadow = true;
    body.add(hull);
    const band = new THREE.Mesh(bandG('ov_band', 2.0, 0.5, 13.0, -2.5, 6.55, 0), vcMat);
    body.add(band);

    // Turret group (rotates independently via parts.turret / parts.tur)
    const tur = new THREE.Group();
    const turG = _t10Geo('ov_tur_v2', () => _t10Merge([
      // Main composite turret body + sloped wedge cheeks + bustle stowage
      { t: 'box', w: 12.2, h: 3.6, d: 10.2, x: -0.9, y: 8.35, z: 0, c: '#60665c' },
      { t: 'box', w: 4.0, h: 2.9, d: 9.2, x: 5.6, y: 8.15, z: 0, rz: -0.32, c: '#545a50' },
      { t: 'box', w: 2.8, h: 2.2, d: 9.0, x: -7.8, y: 8.4, z: 0, c: '#3f443d' },
      // Commander cupola & gunner sight
      { t: 'cyl', rt: 1.45, rb: 1.65, h: 1.0, x: -1.4, y: 10.55, z: 2.2, c: '#484e45', seg: 10 },
      { t: 'box', w: 1.8, h: 1.1, d: 1.4, x: 2.5, y: 10.45, z: -2.6, c: '#262b2c' },
      // Twin smoke discharger banks
      { t: 'box', w: 1.4, h: 1.0, d: 1.4, x: 3.0, y: 9.2, z: -5.4, rz: 0.25, c: '#2e322e' },
      { t: 'box', w: 1.4, h: 1.0, d: 1.4, x: 3.0, y: 9.2, z: 5.4, rz: 0.25, c: '#2e322e' },
      // Gun mantlet + twin properly tapered 130mm main barrels (rz = -PI/2 -> rt muzzle at +X forward!)
      { t: 'box', w: 2.6, h: 2.2, d: 6.4, x: 5.8, y: 8.4, z: 0, c: '#40453f' },
      { t: 'cyl', rt: 0.46, rb: 0.72, h: 15.6, x: 12.6, y: 8.5, z: -1.95, rz: -Math.PI / 2, c: '#333834', seg: 10 },
      { t: 'cyl', rt: 0.46, rb: 0.72, h: 15.6, x: 12.6, y: 8.5, z: 1.95, rz: -Math.PI / 2, c: '#333834', seg: 10 },
      // Bore evacuators + muzzle brakes
      { t: 'cyl', rt: 0.88, rb: 0.88, h: 2.4, x: 12.0, y: 8.5, z: -1.95, rz: -Math.PI / 2, c: '#242825', seg: 10 },
      { t: 'cyl', rt: 0.88, rb: 0.88, h: 2.4, x: 12.0, y: 8.5, z: 1.95, rz: -Math.PI / 2, c: '#242825', seg: 10 },
      { t: 'cyl', rt: 0.68, rb: 0.68, h: 1.1, x: 20.4, y: 8.5, z: -1.95, rz: -Math.PI / 2, c: '#1f2220', seg: 8 },
      { t: 'cyl', rt: 0.68, rb: 0.68, h: 1.1, x: 20.4, y: 8.5, z: 1.95, rz: -Math.PI / 2, c: '#1f2220', seg: 8 }
    ]));
    const turM = new THREE.Mesh(turG, vcMat);
    turM.castShadow = true; turM.receiveShadow = true;
    tur.add(turM);

    // Roof Add-On 1: Armored Casemate Battle Bunker
    const ad1 = new THREE.Mesh(_t10Geo('ov_ad1_v2', () => _t10Merge([
      { t: 'box', w: 8.2, h: 3.1, d: 7.4, x: -1.2, y: 11.7, z: 0, c: '#545a50' },
      { t: 'box', w: 8.6, h: 0.55, d: 7.8, x: -1.2, y: 11.6, z: 0, c: '#1b1f1d' },
      { t: 'box', w: 8.8, h: 0.65, d: 8.0, x: -1.2, y: 13.45, z: 0, c: '#696f65' },
      { t: 'cyl', rt: 1.1, rb: 1.25, h: 0.6, x: -1.2, y: 14.0, z: 0, c: '#3f443d', seg: 8 }
    ])), vcMat);
    ad1.visible = (e.bossAdd === 1);
    ad1.userData.ovAdd = 1;
    ad1.userData.noRig = 1;
    tur.add(ad1);

    // Roof Add-On 2: Twin 4-cell SAM Pod + Target Radar
    const ad2 = new THREE.Mesh(_t10Geo('ov_ad2_v2', () => _t10Merge([
      { t: 'box', w: 3.0, h: 2.0, d: 3.2, x: -1.6, y: 11.2, z: 0, c: '#363b38' },
      { t: 'box', w: 6.8, h: 2.1, d: 2.4, x: -0.6, y: 13.2, z: -2.85, rz: 0.36, c: '#5d655a' },
      { t: 'box', w: 6.8, h: 2.1, d: 2.4, x: -0.6, y: 13.2, z: 2.85, rz: 0.36, c: '#5d655a' },
      { t: 'box', w: 0.4, h: 1.65, d: 1.9, x: 2.5, y: 14.3, z: -2.85, rz: 0.36, c: '#1b1e1c' },
      { t: 'box', w: 0.4, h: 1.65, d: 1.9, x: 2.5, y: 14.3, z: 2.85, rz: 0.36, c: '#1b1e1c' },
      { t: 'box', w: 0.8, h: 1.7, d: 3.8, x: -2.5, y: 13.8, z: 0, c: '#7a8078' }
    ])), vcMat);
    ad2.visible = (e.bossAdd === 2);
    ad2.userData.ovAdd = 2;
    ad2.userData.noRig = 1;
    tur.add(ad2);

    // Roof Add-On 3: Command Comms / Speaker Mast (horns flare outward +X with rz = -PI/2)
    const ad3 = new THREE.Mesh(_t10Geo('ov_ad3_v2', () => _t10Merge([
      { t: 'cyl', rt: 0.42, rb: 0.82, h: 7.8, x: -2.2, y: 14.1, z: 0, c: '#484e48', seg: 8 },
      { t: 'box', w: 1.6, h: 2.0, d: 4.8, x: -2.2, y: 17.2, z: 0, c: '#6e7368' },
      { t: 'cyl', rt: 1.25, rb: 0.44, h: 1.6, x: -1.1, y: 17.8, z: -2.4, rz: -Math.PI / 2, c: '#9e8a52', seg: 10 },
      { t: 'cyl', rt: 1.25, rb: 0.44, h: 1.6, x: -1.1, y: 17.8, z: 2.4, rz: -Math.PI / 2, c: '#9e8a52', seg: 10 }
    ])), vcMat);
    ad3.visible = (e.bossAdd === 3);
    ad3.userData.ovAdd = 3;
    ad3.userData.noRig = 1;
    tur.add(ad3);

    body.add(tur);
    g.userData.parts.tur = tur;
    g.userData.parts.turret = tur;
    g.userData.ovAds = [ad1, ad2, ad3];
    addGroundDecals(62);
  } else if (k === 'ac130') {
    body.scale.setScalar(1.92);
    const bodyG = _t10Geo('ac130_g_v2', () => _t10Merge([
      // Under-nose FLIR sensor turret & antennas
      { t: 'sph', r: 0.72, x: 14.8, y: -1.9, z: 0, c: '#23282c', seg: 8 },
      // 4 streamlined turboprop engine nacelles + forward spinners (rz = -PI/2 -> small tip forward +X!)
      ...[-12.6, -6.5, 6.5, 12.6].flatMap(ez => [
        { t: 'cyl', rt: 0.92, rb: 0.98, h: 5.4, x: 3.1, y: 1.55, z: ez, rz: -Math.PI / 2, c: '#353a3f', seg: 10 },
        { t: 'cyl', rt: 0.2, rb: 0.62, h: 1.4, x: 6.45, y: 1.55, z: ez, rz: -Math.PI / 2, c: '#25292d', seg: 8 },
        { t: 'box', w: 0.22, h: 4.5, d: 0.45, x: 6.0, y: 1.55, z: ez, rx: 0.45, c: '#1a1d20' },
        { t: 'box', w: 0.22, h: 4.5, d: 0.45, x: 6.0, y: 1.55, z: ez, rx: 2.02, c: '#1a1d20' }
      ]),
      // Under-wing external fuel tanks
      { t: 'cyl', rt: 0.62, rb: 0.62, h: 5.6, x: 1.6, y: 0.8, z: -15.9, rz: -Math.PI / 2, c: '#474e54', seg: 8 },
      { t: 'cyl', rt: 0.62, rb: 0.62, h: 5.6, x: 1.6, y: 0.8, z: 15.9, rz: -Math.PI / 2, c: '#474e54', seg: 8 },
      // Side-mounted 105mm howitzer & 30mm autocannon (narrow muzzle outward +Z via rx = +PI/2!)
      { t: 'cyl', rt: 0.42, rb: 0.66, h: 6.2, x: 1.0, y: -0.95, z: 4.6, rx: Math.PI / 2, c: '#1d2124', seg: 8 },
      { t: 'cyl', rt: 0.24, rb: 0.36, h: 5.4, x: -2.6, y: -0.95, z: 4.4, rx: Math.PI / 2, c: '#1d2124', seg: 8 },
      // Nose radar radome cap
      { t: 'sph', r: 1.05, sx: 1.15, sy: 0.9, sz: 0.95, x: 18.0, y: -0.55, z: 0, c: '#232629', seg: 10 },
      // Dark curved cockpit glass windows recessed flush into lofted nose
      { t: 'box', w: 1.95, h: 0.85, d: 2.65, x: 13.8, y: 1.18, z: 0, rz: -0.35, c: '#142029' }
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
      ], 16, '#484f55');
      // Lower landing-gear cheek sponsons
      for (const sd of [-1, 1]) {
        _t10Loft(B, [
          [-6.2, -1.65, 0.08, 0.08, 0.8],
          [-4.2, -1.55, 1.1, 1.0, 0.72],
          [1.8, -1.55, 1.15, 1.05, 0.72],
          [3.6, -1.65, 0.08, 0.08, 0.8]
        ], 10, '#3a4046');
        B._p[B._p.length - 1].m.makeTranslation(0, 0, sd * 2.55);
      }
      // High-mounted slightly tapered C-130 wings (span 42)
      _t10Poly(B, [[4.6, 0], [3.6, 21.0], [-0.4, 21.0], [-2.2, 0], [-0.4, -21.0], [3.6, -21.0]], 0.9, '#535a61', 0.4, 2.55, 0, 0, 0, 0, true);
      // Swept vertical tail fin + cruciform horizontal tailplane
      _t10Poly(B, [[-9.6, 1.8], [-13.4, 10.6], [-17.4, 10.6], [-16.6, 1.8]], 0.72, '#3d4349', 0, 0, 0, 0, 0, 0, false);
      _t10Poly(B, [[-11.8, 0], [-14.2, 8.2], [-16.6, 8.2], [-15.8, 0], [-16.6, -8.2], [-14.2, -8.2]], 0.58, '#4d545a', -0.4, 1.9, 0, 0, 0, 0, true);
    }));
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true;
    body.add(m);
    const fin = new THREE.Mesh(bandG('ac130_fin', 4.3, 1.2, 0.9, -15.0, 9.0, 0), vcMat);
    body.add(fin);
    g.userData.fly = true;
    addAirShadow(44);
  } else if (k === 'dcarrier') {
    body.scale.setScalar(2.45);
    const bodyG = _t10Geo('dcarr_g_v2', () => _t10Merge([
      // Heavy armored 8x8 ladder chassis, front steel bumper, skid plate & tow hooks
      { t: 'box', w: 22.8, h: 2.35, d: 8.6, x: 0.2, y: 2.95, z: 0, c: '#3a3e35' },
      { t: 'box', w: 1.35, h: 2.0, d: 9.8, x: 11.75, y: 2.9, z: 0, c: '#262925' },
      { t: 'box', w: 1.2, h: 1.1, d: 6.2, x: 11.2, y: 1.95, z: 0, rz: 0.45, c: '#31352e' },
      // Side fuel tanks, battery boxes & rear wheel mudguards
      { t: 'cyl', rt: 0.95, rb: 0.95, h: 3.4, x: 2.6, y: 2.95, z: -4.65, rz: -Math.PI / 2, c: '#33372f', seg: 8 },
      { t: 'box', w: 3.4, h: 1.75, d: 1.5, x: 2.6, y: 2.95, z: 4.6, c: '#393d35' },
      { t: 'box', w: 13.8, h: 0.65, d: 9.8, x: -3.9, y: 4.45, z: 0, c: '#343830' },
      // Armored rear flatbed rails & hydraulic blast deflector
      { t: 'box', w: 13.6, h: 0.75, d: 0.55, x: -3.9, y: 5.0, z: -4.7, c: '#4c5146' },
      { t: 'box', w: 13.6, h: 0.75, d: 0.55, x: -3.9, y: 5.0, z: 4.7, c: '#4c5146' },
      { t: 'box', w: 0.65, h: 2.6, d: 8.8, x: -11.0, y: 5.5, z: 0, rz: -0.35, c: '#2e322c' },
      // Sculpted forward military cab + sloped nose hood + recessed radiator grille + headlights
      { t: 'box', w: 5.8, h: 4.4, d: 8.8, x: 6.8, y: 6.0, z: 0, c: '#636757' },
      { t: 'box', w: 2.8, h: 2.75, d: 8.4, x: 10.6, y: 5.0, z: 0, rz: -0.14, c: '#595d4e' },
      { t: 'box', w: 0.4, h: 1.9, d: 6.0, x: 12.0, y: 4.9, z: 0, c: '#1c201d' },
      { t: 'box', w: 0.35, h: 0.7, d: 1.15, x: 12.05, y: 4.35, z: -3.3, c: '#e6deb4' },
      { t: 'box', w: 0.35, h: 0.7, d: 1.15, x: 12.05, y: 4.35, z: 3.3, c: '#e6deb4' },
      // Armored split windshield with center pillar + side cab windows + side mirrors
      { t: 'box', w: 0.45, h: 1.55, d: 3.55, x: 9.72, y: 6.9, z: -2.05, rz: 0.16, c: '#162128' },
      { t: 'box', w: 0.45, h: 1.55, d: 3.55, x: 9.72, y: 6.9, z: 2.05, rz: 0.16, c: '#162128' },
      { t: 'box', w: 2.6, h: 1.35, d: 0.35, x: 7.45, y: 6.85, z: -4.4, c: '#162128' },
      { t: 'box', w: 2.6, h: 1.35, d: 0.35, x: 7.45, y: 6.85, z: 4.4, c: '#162128' },
      { t: 'box', w: 0.45, h: 1.15, d: 0.85, x: 9.0, y: 6.8, z: -5.1, c: '#262926' },
      { t: 'box', w: 0.45, h: 1.15, d: 0.85, x: 9.0, y: 6.8, z: 5.1, c: '#262926' },
      // Roof hatch, exhaust stack behind cab & twin comms antennas
      { t: 'box', w: 1.75, h: 0.42, d: 1.75, x: 6.5, y: 8.35, z: -1.9, c: '#484d41' },
      { t: 'cyl', rt: 0.28, rb: 0.32, h: 4.6, x: 3.5, y: 6.6, z: -4.15, c: '#2b2d2a', seg: 6 },
      { t: 'cyl', rt: 0.08, rb: 0.12, h: 4.8, x: 4.4, y: 10.6, z: 3.3, c: '#222422', seg: 6 },
      { t: 'cyl', rt: 0.08, rb: 0.12, h: 4.2, x: 4.4, y: 10.2, z: -3.3, c: '#222422', seg: 6 },
      // Hydraulic elevation cylinders under open 2-tier 5-rail Shahed rack
      { t: 'cyl', rt: 0.34, rb: 0.46, h: 4.8, x: 0.2, y: 6.2, z: -3.1, rz: -0.28, c: '#2f3430', seg: 6 },
      { t: 'cyl', rt: 0.34, rb: 0.46, h: 4.8, x: 0.2, y: 6.2, z: 3.1, rz: -0.28, c: '#2f3430', seg: 6 },
      // 8 heavy off-road wheels flush on y = 0 with military hubs
      ...[8.2, 2.8, -2.9, -8.3].flatMap(wx => [-5.0, 5.0].flatMap(wz => [
        { t: 'cyl', rt: 2.0, rb: 2.0, h: 1.55, x: wx, y: 2.0, z: wz, rx: Math.PI / 2, c: '#1c1e1d', seg: 10 },
        { t: 'cyl', rt: 0.9, rb: 0.9, h: 1.75, x: wx, y: 2.0, z: wz, rx: Math.PI / 2, c: '#666b5d', seg: 8 }
      ]))
    ], (B) => {
      // Open angled 2-tier 5-rail steel Shahed-136 launcher rack (3 lower + 2 upper, fits cleanly inside bed width!)
      const rackM = new THREE.Matrix4().compose(
        new THREE.Vector3(-4.0, 7.6, 0),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, 0.50)),
        new THREE.Vector3(1, 1, 1)
      );
      _t10PushList(B, [
        { t: 'box', w: 12.2, h: 0.5, d: 9.8, x: 0, y: -0.35, z: 0, c: '#2f342d' },
        // Low rear rail stops clear of drone tails
        { t: 'box', w: 0.45, h: 0.9, d: 9.8, x: -5.8, y: 0.2, z: 0, c: '#3d4239' },
        // 3 lower launch rails
        ...[-2.45, 0, 2.45].map(rz0 => ({
          t: 'box', w: 11.4, h: 0.36, d: 0.46, x: 0.2, y: 0.1, z: rz0, c: '#4c5247'
        })),
        // Open side gantry uprights & crossbars supporting upper 2-rail tier
        ...[-4.6, 4.6].flatMap(sz => [
          { t: 'box', w: 0.55, h: 2.7, d: 0.45, x: -3.6, y: 1.0, z: sz, c: '#383d35' },
          { t: 'box', w: 0.55, h: 2.7, d: 0.45, x: 3.4, y: 1.0, z: sz, c: '#383d35' }
        ]),
        { t: 'box', w: 0.5, h: 0.4, d: 9.6, x: -3.6, y: 2.05, z: 0, c: '#3c4138' },
        { t: 'box', w: 0.5, h: 0.4, d: 9.6, x: 3.4, y: 2.05, z: 0, c: '#3c4138' },
        // 2 upper launch rails
        ...[-1.45, 1.45].map(rz0 => ({
          t: 'box', w: 10.6, h: 0.34, d: 0.44, x: 0.2, y: 2.05, z: rz0, c: '#4c5247'
        }))
      ], rackM);
      // 3 lower + 2 upper delta-wing Shahed-136 drones (scale 0.66 -> wing half-span 2.21, max |z| = 4.66 < 4.9 bed!)
      for (const lz of [-2.45, 0, 2.45]) {
        _t10AddShahed(B, rackM, 0.8, 0.95, lz, 0.66, lz === 0 ? '#b9b7ad' : '#c6c4ba', '#252724');
      }
      for (const lz of [-1.45, 1.45]) {
        _t10AddShahed(B, rackM, 0.8, 2.65, lz, 0.66, '#c6c4ba', '#252724');
      }
    }));
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true; m.receiveShadow = true;
    body.add(m);
    const band = new THREE.Mesh(bandG('dc_band', 4.6, 0.55, 9.0, 6.8, 5.1, 0), vcMat);
    body.add(band);
    addGroundDecals(56);
  } else if (k === 'c17') {
    body.scale.setScalar(2.05);
    const bodyG = _t10Geo('c17_g_v2', () => _t10Merge([
      // 4 sculpted under-wing turbofan engine pods (intake lip +X forward, tapered nozzle -X rear!)
      ...[-13.8, -7.8, 7.8, 13.8].flatMap(ez => {
        const px = Math.abs(ez) > 10 ? 0.5 : 2.9;
        return [
          { t: 'box', w: 4.8, h: 1.7, d: 0.55, x: px - 0.8, y: 2.0, z: ez, c: '#5c646b' },
          { t: 'cyl', rt: 1.32, rb: 1.18, h: 4.8, x: px + 1.0, y: 1.15, z: ez, rz: -Math.PI / 2, c: '#485057', seg: 10 },
          { t: 'cyl', rt: 1.05, rb: 1.05, h: 0.65, x: px + 3.25, y: 1.15, z: ez, rz: -Math.PI / 2, c: '#181c20', seg: 10 },
          { t: 'cyl', rt: 1.18, rb: 0.72, h: 2.0, x: px - 2.35, y: 1.15, z: ez, rz: -Math.PI / 2, c: '#30363b', seg: 10 }
        ];
      }),
      // Nose weather radome tip & dark multi-pane cockpit windshield recessed flush into nose
      { t: 'sph', r: 1.15, sx: 1.15, sy: 0.9, sz: 0.98, x: 20.4, y: -0.45, z: 0, c: '#4e555c', seg: 10 },
      { t: 'box', w: 2.2, h: 0.95, d: 3.1, x: 15.8, y: 1.38, z: 0, rz: -0.34, c: '#142029' }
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
      ], 16, '#6e767d');
      // Lower landing-gear cheek sponsons
      for (const sd of [-1, 1]) {
        _t10Loft(B, [
          [-7.2, -1.85, 0.08, 0.08, 0.8],
          [-5.0, -1.7, 1.35, 1.2, 0.72],
          [3.5, -1.7, 1.4, 1.25, 0.72],
          [5.6, -1.85, 0.08, 0.08, 0.8]
        ], 10, '#5a6168');
        B._p[B._p.length - 1].m.makeTranslation(0, 0, sd * 2.95);
      }
      // Swept-back, chord-tapered high wings (24° sweep, span 46) + blended winglets
      _t10Poly(B, [[5.4, 0], [-4.8, 23.0], [-7.9, 23.0], [-2.5, 0], [-7.9, -23.0], [-4.8, -23.0]], 0.95, '#7a8289', 1.2, 2.8, 0, 0, 0, 0, true);
      for (const sd of [-1, 1]) {
        _t10Poly(B, [[-3.6, 0], [-5.2, 3.8], [-6.8, 3.8], [-6.6, 0]], 0.45, '#5b636a', 0, 3.1, sd * 23.0, 0, 0, 0, false);
      }
      // Swept T-tail vertical fin + high swept horizontal tailplane
      _t10Poly(B, [[-10.4, 2.2], [-15.8, 12.2], [-20.0, 12.2], [-17.8, 2.2]], 0.85, '#646c73', 0, 0, 0, 0, 0, 0, false);
      _t10Poly(B, [[-14.6, 0], [-18.2, 9.2], [-20.6, 9.2], [-18.8, 0], [-20.6, -9.2], [-18.2, -9.2]], 0.68, '#7a8289', -0.4, 12.1, 0, 0, 0, 0, true);
    }));
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true;
    body.add(m);
    const fin = new THREE.Mesh(bandG('c17_fin', 4.6, 1.35, 1.05, -17.3, 10.1, 0), vcMat);
    body.add(fin);
    g.userData.fly = true;
    addAirShadow(48);
  } else if (k === 'btrain') {
    body.scale.setScalar(2.25);
    const bodyG = _t10Geo('bt_g_v2', () => _t10Merge([
      // Steel bogie undercarriage & 10 rail wheels flush on y = 0
      { t: 'box', w: 28.4, h: 1.9, d: 8.6, x: 0, y: 1.95, z: 0, c: '#232625' },
      ...[11, 5.5, 0, -5.5, -11].flatMap(wx => [-4.6, 4.6].map(wz => ({
        t: 'cyl', rt: 1.35, rb: 1.35, h: 0.9, x: wx, y: 1.35, z: wz, rx: Math.PI / 2, c: '#353837', seg: 10
      }))),
      // Armored locomotive chassis + sloped V-plow cowcatcher
      { t: 'box', w: 30.2, h: 5.8, d: 10.4, x: 0, y: 5.0, z: 0, c: '#444845' },
      { t: 'box', w: 5.8, h: 4.8, d: 9.8, x: 16.0, y: 3.1, z: 0, rz: -0.52, c: '#2f3331' },
      { t: 'box', w: 0.6, h: 0.9, d: 1.5, x: 15.3, y: 6.4, z: -2.8, c: '#e8dfb8' },
      { t: 'box', w: 0.6, h: 0.9, d: 1.5, x: 15.3, y: 6.4, z: 2.8, c: '#e8dfb8' },
      // Rear armored command cabin with forward observation slit & exhaust stacks (clear of front turret barrels)
      { t: 'box', w: 7.6, h: 3.3, d: 7.8, x: -9.0, y: 9.2, z: 0, c: '#545954' },
      { t: 'box', w: 0.4, h: 0.85, d: 6.2, x: -5.15, y: 9.8, z: 0, c: '#161e24' },
      { t: 'cyl', rt: 0.68, rb: 0.82, h: 2.6, x: -11.8, y: 11.4, z: -2.2, c: '#2a2d2b', seg: 8 },
      { t: 'cyl', rt: 0.68, rb: 0.82, h: 2.6, x: -11.8, y: 11.4, z: 2.2, c: '#2a2d2b', seg: 8 }
    ]));
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true; m.receiveShadow = true;
    body.add(m);
    const band = new THREE.Mesh(bandG('bt_band', 30.6, 0.9, 10.7, 0, 6.4, 0), vcMat);
    body.add(band);
    const tur = new THREE.Group();
    tur.position.set(5.2, 0, 0);
    const turG = _t10Geo('bt_tur_v2', () => _t10Merge([
      { t: 'box', w: 6.8, h: 2.6, d: 6.4, x: 0, y: 9.2, z: 0, c: '#585d57' },
      { t: 'box', w: 2.2, h: 2.1, d: 5.6, x: 3.8, y: 9.1, z: 0, rz: -0.32, c: '#484d47' },
      // Twin properly tapered heavy barrels (rz = -PI/2 -> rt muzzle at +X forward!)
      { t: 'cyl', rt: 0.38, rb: 0.56, h: 11.4, x: 8.6, y: 9.3, z: -1.25, rz: -Math.PI / 2, c: '#2a2d2b', seg: 10 },
      { t: 'cyl', rt: 0.38, rb: 0.56, h: 11.4, x: 8.6, y: 9.3, z: 1.25, rz: -Math.PI / 2, c: '#2a2d2b', seg: 10 },
      { t: 'cyl', rt: 0.58, rb: 0.58, h: 0.9, x: 14.3, y: 9.3, z: -1.25, rz: -Math.PI / 2, c: '#1b1d1c', seg: 8 },
      { t: 'cyl', rt: 0.58, rb: 0.58, h: 0.9, x: 14.3, y: 9.3, z: 1.25, rz: -Math.PI / 2, c: '#1b1d1c', seg: 8 }
    ]));
    const turM = new THREE.Mesh(turG, vcMat);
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

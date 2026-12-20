/* ===== Top 10 3D Unit Models (11f-top10models.js) =====
   Shared cached geometries & materials (ZERO per-unit geometry/material allocation!).
   Renders true PBR 3D silhouettes for:
   - overlord : Super-Heavy Twin-Barrel Command Tank + toggleable roof add-ons (addon1 bunker, addon2 SAM pod, addon3 speaker tower)
   - ac130    : High-wing 4-engine Heavy Gunship with side-mounted 105mm/30mm cannon barrels
   - dcarrier : Heavy 8x8 armored carrier truck with angled 8-cell drone launcher rack
   - c17      : 4-engine high-wing strategic transport jet with T-tail
   - btrain   : Heavy armored locomotive with twin turrets + AA mount */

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

function _t10Box(w, h, d, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x || 0, y || 0, z || 0);
  return g;
}

function _t10Cyl(rt, rb, h, seg, x, y, z, rx, rz) {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg || 10);
  if (rx) g.rotateX(rx);
  if (rz) g.rotateZ(rz);
  g.translate(x || 0, y || 0, z || 0);
  return g;
}

function _t10Merge(list) {
  if (typeof Bld === 'function') {
    const B = Bld();
    for (const q of list) {
      if (q.t === 'box') B.box(q.w, q.h, q.d, q.x || 0, q.y || 0, q.z || 0, q.c || '#6d736a', q.rx || 0, q.ry || 0, q.rz || 0);
      else if (q.t === 'cyl') B.cyl(q.rt, q.rb, q.h, q.seg || 10, q.x || 0, q.y || 0, q.z || 0, q.c || '#4a4f4a', q.rx || 0, q.ry || 0, q.rz || 0);
    }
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
    const hullG = _t10Geo('ov_hull', () => _t10Merge([
      // Heavy wide tracks
      { t: 'box', w: 22, h: 4.4, d: 3.4, x: 0, y: 2.2, z: -6.8, c: '#262928' },
      { t: 'box', w: 22, h: 4.4, d: 3.4, x: 0, y: 2.2, z: 6.8, c: '#262928' },
      // Side armored skirts
      { t: 'box', w: 21, h: 3.2, d: 1.2, x: 0, y: 3.5, z: -8.6, c: '#5b6159' },
      { t: 'box', w: 21, h: 3.2, d: 1.2, x: 0, y: 3.5, z: 8.6, c: '#5b6159' },
      // Main sloped hull
      { t: 'box', w: 20, h: 4.2, d: 12.6, x: 0, y: 4.4, z: 0, c: '#6a7066' },
      { t: 'box', w: 5.5, h: 2.6, d: 12.2, x: 9.2, y: 3.8, z: 0, rz: -0.35, c: '#5f655c' },
      // Engine deck vents
      { t: 'box', w: 5.5, h: 0.7, d: 9.0, x: -6.8, y: 6.7, z: 0, c: '#2f3330' }
    ]));
    const hull = new THREE.Mesh(hullG, vcMat);
    hull.castShadow = true; hull.receiveShadow = true;
    body.add(hull);
    const band = new THREE.Mesh(bandG('ov_band', 2.2, 0.7, 13.0, -2.5, 6.65, 0), vcMat);
    body.add(band);

    // Turret group (rotates independently via parts.turret / parts.tur)
    const tur = new THREE.Group();
    const turG = _t10Geo('ov_tur', () => _t10Merge([
      { t: 'box', w: 12.5, h: 4.0, d: 10.6, x: -0.6, y: 8.5, z: 0, c: '#676d63' },
      { t: 'box', w: 3.4, h: 2.8, d: 9.6, x: 5.8, y: 8.4, z: 0, rz: -0.28, c: '#5a6056' },
      // Twin massive main barrels
      { t: 'cyl', rt: 0.55, rb: 0.72, h: 15.5, x: 12.0, y: 8.6, z: -2.0, rz: Math.PI / 2, c: '#383d39', seg: 8 },
      { t: 'cyl', rt: 0.55, rb: 0.72, h: 15.5, x: 12.0, y: 8.6, z: 2.0, rz: Math.PI / 2, c: '#383d39', seg: 8 },
      // Bore evacuators
      { t: 'cyl', rt: 0.9, rb: 0.9, h: 2.2, x: 12.5, y: 8.6, z: -2.0, rz: Math.PI / 2, c: '#292c29', seg: 8 },
      { t: 'cyl', rt: 0.9, rb: 0.9, h: 2.2, x: 12.5, y: 8.6, z: 2.0, rz: Math.PI / 2, c: '#292c29', seg: 8 }
    ]));
    const turM = new THREE.Mesh(turG, vcMat);
    turM.castShadow = true; turM.receiveShadow = true;
    tur.add(turM);

    // Roof Add-On 1: Battle Bunker
    const ad1 = new THREE.Mesh(_t10Geo('ov_ad1', () => _t10Merge([
      { t: 'box', w: 8.4, h: 3.4, d: 7.4, x: -1.0, y: 12.2, z: 0, c: '#565c52' },
      { t: 'box', w: 8.8, h: 0.5, d: 7.8, x: -1.0, y: 11.9, z: 0, c: '#202422' },
      { t: 'box', w: 9.0, h: 0.7, d: 8.0, x: -1.0, y: 14.0, z: 0, c: '#70766c' }
    ])), vcMat);
    ad1.visible = (e.bossAdd === 1);
    ad1.userData.ovAdd = 1;
    ad1.userData.noRig = 1;
    tur.add(ad1);

    // Roof Add-On 2: Twin SAM Pod
    const ad2 = new THREE.Mesh(_t10Geo('ov_ad2', () => _t10Merge([
      { t: 'box', w: 3.2, h: 2.2, d: 3.2, x: -1.5, y: 11.5, z: 0, c: '#3a3f3c' },
      { t: 'box', w: 6.8, h: 2.0, d: 2.2, x: -0.5, y: 13.6, z: -2.8, rz: 0.35, c: '#6e766b' },
      { t: 'box', w: 6.8, h: 2.0, d: 2.2, x: -0.5, y: 13.6, z: 2.8, rz: 0.35, c: '#6e766b' }
    ])), vcMat);
    ad2.visible = (e.bossAdd === 2);
    ad2.userData.ovAdd = 2;
    ad2.userData.noRig = 1;
    tur.add(ad2);

    // Roof Add-On 3: Command Speaker / Comms Tower
    const ad3 = new THREE.Mesh(_t10Geo('ov_ad3', () => _t10Merge([
      { t: 'cyl', rt: 0.5, rb: 0.9, h: 8.2, x: -2.2, y: 14.6, z: 0, c: '#4c524d', seg: 8 },
      { t: 'box', w: 1.8, h: 2.2, d: 4.8, x: -2.2, y: 17.8, z: 0, c: '#7b8072' },
      { t: 'cyl', rt: 1.4, rb: 0.5, h: 1.6, x: -1.2, y: 18.6, z: -2.4, rz: Math.PI / 2, c: '#b89f55', seg: 8 },
      { t: 'cyl', rt: 1.4, rb: 0.5, h: 1.6, x: -1.2, y: 18.6, z: 2.4, rz: Math.PI / 2, c: '#b89f55', seg: 8 }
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
    body.scale.setScalar(1.95);
    const bodyG = _t10Geo('ac130_g', () => _t10Merge([
      // Heavy fuselage
      { t: 'cyl', rt: 2.6, rb: 2.6, h: 28, x: 0, y: 0, z: 0, rz: Math.PI / 2, c: '#545b61', seg: 10 },
      { t: 'cyl', rt: 0.6, rb: 2.6, h: 6.5, x: 17.0, y: -0.3, z: 0, rz: Math.PI / 2, c: '#3f454a', seg: 10 },
      // High wing
      { t: 'box', w: 6.2, h: 1.0, d: 40, x: 1.5, y: 2.5, z: 0, c: '#5c646a' },
      // 4 turboprop engines
      { t: 'cyl', rt: 1.1, rb: 1.1, h: 5.5, x: 3.4, y: 1.4, z: -13, rz: Math.PI / 2, c: '#2e3338', seg: 8 },
      { t: 'cyl', rt: 1.1, rb: 1.1, h: 5.5, x: 3.4, y: 1.4, z: -6.8, rz: Math.PI / 2, c: '#2e3338', seg: 8 },
      { t: 'cyl', rt: 1.1, rb: 1.1, h: 5.5, x: 3.4, y: 1.4, z: 6.8, rz: Math.PI / 2, c: '#2e3338', seg: 8 },
      { t: 'cyl', rt: 1.1, rb: 1.1, h: 5.5, x: 3.4, y: 1.4, z: 13, rz: Math.PI / 2, c: '#2e3338', seg: 8 },
      // Tailplane + huge vertical stabilizer
      { t: 'box', w: 4.5, h: 0.7, d: 15, x: -12.5, y: 1.6, z: 0, c: '#545b61' },
      { t: 'box', w: 5.8, h: 9.0, d: 0.8, x: -12.5, y: 5.2, z: 0, c: '#484f54' },
      // Side-mounted 105mm howitzer & 30mm gun barrels!
      { t: 'cyl', rt: 0.45, rb: 0.6, h: 6.2, x: 1.5, y: -1.0, z: 4.6, rx: Math.PI / 2, c: '#232629', seg: 8 },
      { t: 'cyl', rt: 0.3, rb: 0.38, h: 5.2, x: -2.0, y: -1.0, z: 4.4, rx: Math.PI / 2, c: '#232629', seg: 8 }
    ]));
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true;
    body.add(m);
    const fin = new THREE.Mesh(bandG('ac130_fin', 5.9, 1.4, 1.0, -12.5, 8.2, 0), vcMat);
    body.add(fin);
    g.userData.fly = true;
    addAirShadow(44);
  } else if (k === 'dcarrier') {
    body.scale.setScalar(2.45);
    const bodyG = _t10Geo('dcarr_g', () => {
      const P = [
        // Heavy 8x8 armored chassis & front bumper
        { t: 'box', w: 22.0, h: 2.8, d: 9.4, x: 0, y: 3.1, z: 0, c: '#464a42' },
        { t: 'box', w: 1.2, h: 2.2, d: 10.2, x: 11.1, y: 2.9, z: 0, c: '#272a26' },
        // Rear flatbed armored deck
        { t: 'box', w: 14.2, h: 0.8, d: 9.8, x: -3.7, y: 4.8, z: 0, c: '#393e36' },
        { t: 'box', w: 14.0, h: 0.9, d: 0.6, x: -3.7, y: 5.4, z: -4.8, c: '#545a4f' },
        { t: 'box', w: 14.0, h: 0.9, d: 0.6, x: -3.7, y: 5.4, z: 4.8, c: '#545a4f' },
        // Armored cab, dark windshield, side windows, roof hatch & light bar
        { t: 'box', w: 6.4, h: 4.8, d: 9.2, x: 7.4, y: 6.2, z: 0, c: '#65695b' },
        { t: 'box', w: 0.5, h: 1.8, d: 7.8, x: 10.5, y: 7.1, z: 0, c: '#182229' },
        { t: 'box', w: 2.6, h: 1.5, d: 0.4, x: 8.1, y: 7.1, z: -4.55, c: '#182229' },
        { t: 'box', w: 2.6, h: 1.5, d: 0.4, x: 8.1, y: 7.1, z: 4.55, c: '#182229' },
        { t: 'box', w: 1.8, h: 0.5, d: 1.8, x: 6.9, y: 8.85, z: -2.0, c: '#3b4037' },
        { t: 'box', w: 0.8, h: 0.5, d: 4.4, x: 9.4, y: 8.85, z: 0, c: '#d8aa38' },
        // Hydraulic lift struts under the angled launcher rack
        { t: 'cyl', rt: 0.35, rb: 0.45, h: 5.2, x: -0.2, y: 6.2, z: -3.2, rz: -0.25, c: '#2e332f', seg: 6 },
        { t: 'cyl', rt: 0.35, rb: 0.45, h: 5.2, x: -0.2, y: 6.2, z: 3.2, rz: -0.25, c: '#2e332f', seg: 6 },
        // Angled 8-cell drone launcher rack frame
        { t: 'box', w: 12.6, h: 1.1, d: 9.2, x: -3.2, y: 5.9, z: 0, rz: 0.42, c: '#484f45' },
        // Rear comms / datalink dish mast
        { t: 'cyl', rt: 0.22, rb: 0.32, h: 5.8, x: -9.8, y: 7.8, z: -3.6, c: '#323632', seg: 6 },
        { t: 'cyl', rt: 1.35, rb: 0.35, h: 0.8, x: -9.5, y: 10.6, z: -3.6, rz: -1.1, c: '#8b9288', seg: 10 }
      ];
      // 2 rows x 4 distinct launch canisters/tubes with dark launch muzzles
      const cA = Math.cos(0.42), sA = Math.sin(0.42);
      for (const lz of [-3.15, -1.05, 1.05, 3.15]) {
        for (const ly of [1.55, 3.35]) {
          const cx = -3.2 - ly * sA, cy = 5.9 + ly * cA;
          P.push({ t: 'box', w: 11.4, h: 1.55, d: 1.72, x: cx, y: cy, z: lz, rz: 0.42, c: '#5c6358' });
          P.push({ t: 'box', w: 0.45, h: 1.2, d: 1.36, x: cx + 5.65 * cA, y: cy + 5.65 * sA, z: lz, rz: 0.42, c: '#161917' });
        }
      }
      // 8 heavy wheels with rim hubs
      for (const wx of [7.5, 2.2, -3.2, -8.2]) {
        for (const wz of [-5.1, 5.1]) {
          P.push({ t: 'cyl', rt: 2.0, rb: 2.0, h: 1.6, x: wx, y: 2.0, z: wz, rx: Math.PI / 2, c: '#1d1f1e', seg: 10 });
          P.push({ t: 'cyl', rt: 0.92, rb: 0.92, h: 1.78, x: wx, y: 2.0, z: wz, rx: Math.PI / 2, c: '#6e7366', seg: 8 });
        }
      }
      return _t10Merge(P);
    });
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true; m.receiveShadow = true;
    body.add(m);
    const band = new THREE.Mesh(bandG('dc_band', 6.6, 0.75, 9.4, 7.4, 8.65, 0), vcMat);
    body.add(band);
    addGroundDecals(56);
  } else if (k === 'c17') {
    body.scale.setScalar(2.05);
    const bodyG = _t10Geo('c17_g', () => _t10Merge([
      // Wide strategic fuselage
      { t: 'cyl', rt: 3.1, rb: 3.1, h: 30, x: 0, y: 0, z: 0, rz: Math.PI / 2, c: '#6f777d', seg: 10 },
      { t: 'cyl', rt: 0.7, rb: 3.1, h: 7.2, x: 18.0, y: -0.4, z: 0, rz: Math.PI / 2, c: '#5b6369', seg: 10 },
      // High swept wings + winglets
      { t: 'box', w: 6.5, h: 1.0, d: 44, x: 1.0, y: 2.8, z: 0, c: '#7a8288' },
      { t: 'box', w: 2.4, h: 4.5, d: 0.6, x: -1.0, y: 4.6, z: -22, c: '#5d646b' },
      { t: 'box', w: 2.4, h: 4.5, d: 0.6, x: -1.0, y: 4.6, z: 22, c: '#5d646b' },
      // 4 turbofan pods
      { t: 'cyl', rt: 1.35, rb: 1.25, h: 5.8, x: 3.0, y: 1.1, z: -13.5, rz: Math.PI / 2, c: '#30363b', seg: 8 },
      { t: 'cyl', rt: 1.35, rb: 1.25, h: 5.8, x: 3.0, y: 1.1, z: -7.5, rz: Math.PI / 2, c: '#30363b', seg: 8 },
      { t: 'cyl', rt: 1.35, rb: 1.25, h: 5.8, x: 3.0, y: 1.1, z: 7.5, rz: Math.PI / 2, c: '#30363b', seg: 8 },
      { t: 'cyl', rt: 1.35, rb: 1.25, h: 5.8, x: 3.0, y: 1.1, z: 13.5, rz: Math.PI / 2, c: '#30363b', seg: 8 },
      // T-tail
      { t: 'box', w: 6.2, h: 10.2, d: 1.0, x: -13.5, y: 6.0, z: 0, c: '#656c72' },
      { t: 'box', w: 4.6, h: 0.9, d: 16.5, x: -14.2, y: 11.2, z: 0, c: '#7a8288' }
    ]));
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true;
    body.add(m);
    const fin = new THREE.Mesh(bandG('c17_fin', 6.4, 1.5, 1.2, -13.5, 9.2, 0), vcMat);
    body.add(fin);
    g.userData.fly = true;
    addAirShadow(48);
  } else if (k === 'btrain') {
    body.scale.setScalar(2.25);
    const bodyG = _t10Geo('bt_g', () => _t10Merge([
      // Armored locomotive chassis
      { t: 'box', w: 30, h: 6.4, d: 10.6, x: 0, y: 4.2, z: 0, c: '#414542' },
      // Sloped armored plow front
      { t: 'box', w: 5.5, h: 5.0, d: 10.2, x: 16.2, y: 3.0, z: 0, rz: -0.5, c: '#2f3331' },
      // Command cabin
      { t: 'box', w: 8.5, h: 3.8, d: 8.2, x: 5.5, y: 9.0, z: 0, c: '#545954' },
      // Steel bogie undercarriage
      { t: 'box', w: 28, h: 2.2, d: 8.6, x: 0, y: 1.2, z: 0, c: '#222423' }
    ]));
    const m = new THREE.Mesh(bodyG, vcMat);
    m.castShadow = true; m.receiveShadow = true;
    body.add(m);
    const band = new THREE.Mesh(bandG('bt_band', 30.4, 1.1, 10.9, 0, 6.2, 0), vcMat);
    body.add(band);
    const tur = new THREE.Group();
    tur.position.set(-7.0, 0, 0);
    const turG = _t10Geo('bt_tur', () => _t10Merge([
      { t: 'box', w: 6.5, h: 2.6, d: 6.2, x: 0, y: 8.6, z: 0, c: '#585d57' },
      { t: 'cyl', rt: 0.42, rb: 0.55, h: 11.0, x: 5.5, y: 8.8, z: -1.2, rz: Math.PI / 2, c: '#2a2d2b', seg: 8 },
      { t: 'cyl', rt: 0.42, rb: 0.55, h: 11.0, x: 5.5, y: 8.8, z: 1.2, rz: Math.PI / 2, c: '#2a2d2b', seg: 8 }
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

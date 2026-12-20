/* ===== Top 10 Direct Control & Ride-Missile Camera (06g-top10view.js) =====
   - Direct Control ("Take Control"): smooth chase camera behind a selected tank, attack heli, or FPV drone.
     Uses ONLY Arrow keys + Mouse + Left-Click + Escape (zero WASD / zero extra letter keys — obeys 06z-keys guard).
   - Ride-on-the-Missile Cam: rides along behind the newest live missile in BMIS (exits on Esc or impact).
   Purely view/input; sends throttled {t:'t10', op:'dcCtrl', ...} actions through doAct(). */

const T10CAM = {
  dcId: 0,
  rideOn: 0,
  keys: Object.create(null),
  sendT: 0,
  hud: null,
  savedDist: 0,
  savedTilt: 0,
  savedFree: 0,
  fireReq: 0,
  diveReq: 0
};

function _t10CamHud() {
  if (T10CAM.hud) return T10CAM.hud;
  const d = document.createElement('div');
  d.id = 't10CamHud';
  d.hidden = true;
  d.style.cssText = 'position:fixed;left:50%;top:56px;transform:translateX(-50%);z-index:38;padding:6px 14px;border-radius:6px;background:rgba(12,16,20,.88);border:1px solid rgba(255,204,77,.65);color:#ffe28a;font:700 12px/1.35 system-ui,sans-serif;letter-spacing:.03em;pointer-events:auto;display:flex;gap:12px;align-items:center;box-shadow:0 4px 18px rgba(0,0,0,.55)';
  d.innerHTML = '<span id="t10CamTxt"></span><button type="button" id="t10CamExit" style="background:#3a241f;color:#ffd0c2;border:1px solid #d96b52;border-radius:4px;padding:3px 9px;cursor:pointer;font:700 11px system-ui,sans-serif">Exit (Esc)</button>';
  document.body.append(d);
  const xb = d.querySelector('#t10CamExit');
  if (xb) xb.onclick = () => t10CamExit();
  T10CAM.hud = d;
  return d;
}

function t10EnterDC(u) {
  if (!u || u.dead || u.isB || u.team !== ME) return false;
  if (!T10CAM.dcId && !T10CAM.rideOn && typeof cam !== 'undefined') {
    T10CAM.savedDist = cam.dist;
    T10CAM.savedTilt = cam.tilt || 0;
    T10CAM.savedFree = cam.free ? 1 : 0;
  }
  T10CAM.rideOn = 0;
  T10CAM.dcId = u.id;
  T10CAM.fireReq = 0;
  T10CAM.diveReq = 0;
  const h = _t10CamHud();
  h.hidden = false;
  const isDrone = u.kind === 'drone' || u.kind === 'uav' || u.kind === 'fpvt';
  const tx = h.querySelector('#t10CamTxt');
  if (tx) tx.textContent = isDrone
    ? `DIRECT CONTROL: ${u.s.name} · Arrow Keys steer · Left-Click DIVE STRIKE · Esc exit`
    : `DIRECT CONTROL: ${u.s.name} · Arrow Keys drive · Left-Click FIRE · Esc exit`;
  return true;
}

function t10ToggleRide() {
  if (T10CAM.rideOn) { t10CamExit(); return false; }
  if (!T10CAM.dcId && typeof cam !== 'undefined') {
    T10CAM.savedDist = cam.dist;
    T10CAM.savedTilt = cam.tilt || 0;
    T10CAM.savedFree = cam.free ? 1 : 0;
  }
  T10CAM.dcId = 0;
  T10CAM.rideOn = 1;
  const h = _t10CamHud();
  h.hidden = false;
  const tx = h.querySelector('#t10CamTxt');
  if (tx) tx.textContent = 'MISSILE RIDE-CAM: Waiting for or tracking live missile · Esc exit';
  return true;
}

function t10CamExit() {
  const was = T10CAM.dcId || T10CAM.rideOn;
  T10CAM.dcId = 0;
  T10CAM.rideOn = 0;
  T10CAM.fireReq = 0;
  T10CAM.diveReq = 0;
  if (T10CAM.hud) T10CAM.hud.hidden = true;
  if (was && typeof cam !== 'undefined') {
    cam.free = !!T10CAM.savedFree;
    cam.dist = cam.td = T10CAM.savedDist || 560;
    cam.tilt = T10CAM.savedTilt || 0;
  }
}

window.addEventListener('keydown', e => {
  if (!T10CAM.dcId && !T10CAM.rideOn) return;
  if (e.key === 'Escape') { t10CamExit(); e.stopPropagation(); return; }
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    T10CAM.keys[e.key] = 1;
    e.preventDefault();
  }
}, true);

window.addEventListener('keyup', e => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown' || e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    T10CAM.keys[e.key] = 0;
  }
}, true);

window.addEventListener('pointerdown', e => {
  if (!T10CAM.dcId || e.button !== 0) return;
  const t = e.target;
  if (t && t.closest && t.closest('#t10CamHud,#t10Bar,#sbx,#panel,#side')) return;
  T10CAM.fireReq = 1;
  T10CAM.diveReq = 1;
}, true);

function t10CamTick(dt) {
  if (!G || G.over) { if (T10CAM.dcId || T10CAM.rideOn) t10CamExit(); return; }
  if (T10CAM.rideOn) {
    if (typeof BMIS !== 'undefined' && BMIS.length) {
      const m = BMIS[BMIS.length - 1];
      if (m && m.g && m.g.position) {
        const p = m.g.position;
        cam.x = cam.tx = p.x;
        cam.y = cam.ty = p.z;
        cam.dist = cam.td = 210;
        if (typeof _t10CamHud === 'function') {
          const tx = _t10CamHud().querySelector('#t10CamTxt');
          if (tx) tx.textContent = 'MISSILE RIDE-CAM: LOCKED ON IN FLIGHT · Esc exit';
        }
      }
    }
    return;
  }
  if (!T10CAM.dcId) return;
  const u = G.byId && G.byId.get(T10CAM.dcId);
  if (!u || u.dead || u.team !== ME) { t10CamExit(); return; }
  cam.x = cam.tx = u.x;
  cam.y = cam.ty = u.y;
  cam.dist = cam.td = u.s && u.s.dom === 'air' ? 230 : 185;
  T10CAM.sendT -= dt;
  if (T10CAM.sendT <= 0 || T10CAM.fireReq) {
    T10CAM.sendT = 0.1;
    let dx = 0, dy = 0;
    if (T10CAM.keys.ArrowUp) dy -= 1;
    if (T10CAM.keys.ArrowDown) dy += 1;
    if (T10CAM.keys.ArrowLeft) dx -= 1;
    if (T10CAM.keys.ArrowRight) dx += 1;
    const w = (typeof mouse !== 'undefined' && typeof screenToWorld === 'function') ? screenToWorld(mouse.x, mouse.y) : null;
    const mx = (dx || dy) ? (u.x + dx * 120) : (w ? w.x : u.x);
    const my = (dx || dy) ? (u.y + dy * 120) : (w ? w.y : u.y);
    const isDrone = u.kind === 'drone' || u.kind === 'uav' || u.kind === 'fpvt';
    const actObj = {
      t: 't10', op: 'dcCtrl', tid: u.id,
      mx: Math.round(mx), my: Math.round(my),
      fire: T10CAM.fireReq ? 1 : 0,
      dive: (T10CAM.diveReq && isDrone) ? 1 : 0,
      tx: Math.round(w ? w.x : mx), ty: Math.round(w ? w.y : my)
    };
    T10CAM.fireReq = 0;
    T10CAM.diveReq = 0;
    if (typeof doAct === 'function') doAct(actObj);
  }
}

if (typeof renderFrame === 'function') {
  const _t10rfPrev = renderFrame;
  renderFrame = function (dt) {
    try { t10CamTick(dt); } catch (_) {}
    return _t10rfPrev.apply(this, arguments);
  };
}

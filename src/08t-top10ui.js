/* ===== Top 10 Tactical Command Strip & Test Range Battle Simulator (08t-top10ui.js) =====
   - Zero per-frame layout reads
   - Zero unbound letter keys (uses buttons + Standard right-click targeting)
   - Fits cleanly inside viewport at 130% text size
   - Context buttons appear only when relevant units/buildings are selected
   - Test Range Simulator integrates directly inside #sbx (Freeze & Paint, Brush, Save/Reset, Time-Scale, Ride-Cam) */

const T10UI = {
  bar: null,
  lmBtn: null,
  sig: '',
  lmSig: '',
  paintOn: 0,
  paintSide: 1,
  paintQty: 1,
  paintKind: 'tank',
  sbInit: 0
};

function _t10UiStyle() {
  if (document.getElementById('t10UiCss')) return;
  const st = document.createElement('style');
  st.id = 't10UiCss';
  st.textContent = `
    #t10Bar{position:fixed;left:50%;bottom:calc(168px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:34;display:flex;flex-wrap:wrap;justify-content:center;gap:5px;max-width:min(94vw,680px);pointer-events:auto}
    #t10Bar[hidden]{display:none!important}
    #t10Bar button{background:linear-gradient(180deg,rgba(36,44,48,.94),rgba(18,23,26,.95));color:#f2ead2;border:1px solid rgba(232,194,82,.55);border-radius:4px;padding:4px 9px;font:700 11px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.5)}
    #t10Bar button:hover{background:#2d3c42;border-color:#ffd86b}
    #t10Bar button.on{background:#5a4416;border-color:#ffd86b;color:#fff4cc}
    #t10LmBtn{position:fixed;right:14px;top:92px;z-index:36;background:linear-gradient(180deg,#6e4e12,#3d2a09);color:#ffe9a6;border:1px solid #ffd86b;border-radius:6px;padding:6px 12px;font:700 11.5px system-ui,sans-serif;cursor:pointer;box-shadow:0 3px 12px rgba(0,0,0,.55)}
    #t10LmBtn[hidden]{display:none!important}
    #t10Sb{margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.15);display:flex;flex-direction:column;gap:5px}
    #t10Sb .t10r{display:flex;flex-wrap:wrap;gap:4px;align-items:center}
    #t10Sb button,#t10Sb select{font:600 11px system-ui,sans-serif;padding:3px 7px;border-radius:4px;background:#1c2428;color:#ecf2ee;border:1px solid rgba(255,255,255,.24);cursor:pointer}
    #t10Sb button.on{background:#2d5a34;border-color:#74e08a;color:#fff}
    #t10Sb button.red.on{background:#662621;border-color:#ff8473}
    @media(max-width:720px){#t10Bar{bottom:12px}}
  `;
  document.head.append(st);
}

function _t10EnsureBar() {
  _t10UiStyle();
  if (!T10UI.bar) {
    const b = document.createElement('div');
    b.id = 't10Bar';
    b.hidden = true;
    document.body.append(b);
    T10UI.bar = b;
  }
  if (!T10UI.lmBtn) {
    const lb = document.createElement('button');
    lb.id = 't10LmBtn';
    lb.type = 'button';
    lb.hidden = true;
    document.body.append(lb);
    T10UI.lmBtn = lb;
  }
}

function t10FireAim(k, w) {
  if (!G || !w) return false;
  const sel = G.sel || [];
  const uIds = sel.filter(u => !u.isB && u.team === ME && !u.dead).map(u => u.id);
  const tgt = (typeof pickAt === 'function') ? pickAt(mouse.x, mouse.y, false) : null;
  if (k === 't10_snipe' && tgt && !tgt.isB) doAct({ t: 't10', op: 'snipeDrv', ids: uIds, tid: tgt.id });
  else if (k === 't10_hijack' && tgt && !tgt.isB) doAct({ t: 't10', op: 'hijack', ids: uIds, tid: tgt.id });
  else if (k === 't10_cap' && tgt && tgt.isB) doAct({ t: 't10', op: 'capBld', ids: uIds, tid: tgt.id });
  else if (k === 't10_dw') {
    const dcs = sel.filter(u => !u.isB && u.team === ME && !u.dead && u.kind === 'dcarrier');
    const rdy = dcs.filter(u => (u.dwCd || 0) <= G.t);
    for (const u of (rdy.length ? rdy : dcs.slice(0, 1))) {
      doAct({ t: 't10', op: 'droneWave', tid: u.id, x: w.x, y: w.y });
    }
  } else if (k === 't10_drop') {
    const tr = sel.find(u => !u.isB && u.team === ME && !u.dead && u.s && u.s.airdrop);
    if (tr) doAct({ t: 't10', op: 'airdrop', tid: tr.id, x: w.x, y: w.y });
  } else if (k === 't10_decoy') doAct({ t: 't10', op: 'decoySalvo', x: w.x, y: w.y });
  else if (k === 't10_trap') doAct({ t: 't10', op: 'ambushTrap', x: w.x, y: w.y });
  else if (k === 't10_dplt') doAct({ t: 't10', op: 'decoyPlatoon', x: w.x, y: w.y });
  else if (k && k.startsWith('t10_lm:')) {
    const lid = +k.split(':')[1] || 0;
    doAct({ t: 't10', op: 'lmStrike', lid, x: w.x, y: w.y });
  } else return false;
  if (typeof mark === 'function') mark({ x: w.x, y: w.y, r: 65, t: 0, d: 0.7, c: 0xffcf4d });
  return true;
}

function _t10SbBuild() {
  const sb = document.getElementById('sbx');
  if (!sb || T10UI.sbInit || document.getElementById('t10Sb')) return;
  T10UI.sbInit = 1;
  _t10UiStyle();
  const wrap = document.createElement('div');
  wrap.id = 't10Sb';
  wrap.innerHTML = `
    <div class="t10r">
      <button type="button" id="t10PaintBtn">Paint: OFF</button>
      <button type="button" id="t10Side0">Blue</button>
      <button type="button" id="t10Side1" class="red on">Red</button>
      <select id="t10UnitSel">
        <option value="inf">Infantry</option>
        <option value="at">AT Team</option>
        <option value="tank" selected>Tank</option>
        <option value="arty">Artillery</option>
        <option value="aa">AA / Flak</option>
        <option value="idome">Air Defense</option>
        <option value="drone">FPV Drone</option>
        <option value="heli">Attack Heli</option>
        <option value="jet">Fighter Jet</option>
        <option value="overlord">Overlord Boss Tank</option>
        <option value="ac130">AC-130 Gunship</option>
        <option value="dcarrier">Drone Carrier</option>
        <option value="c17">C-17 Cargo Plane</option>
      </select>
      <button type="button" id="t10Qty1" class="on">1x</button>
      <button type="button" id="t10Qty5">5x</button>
      <button type="button" id="t10Qty10">10x</button>
    </div>
    <div class="t10r">
      <button type="button" id="t10SaveBtn">Save Setup</button>
      <button type="button" id="t10ResetBtn">Instant Rematch</button>
      <button type="button" id="t10FreezeBtn">Pause / Fight</button>
      <button type="button" id="t10RideBtn">Ride Missile</button>
    </div>
    <div class="t10r" id="t10SpdRow">
      <button type="button" data-sp="0.15">0.15x</button>
      <button type="button" data-sp="0.5">0.5x</button>
      <button type="button" data-sp="1" class="on">1x</button>
      <button type="button" data-sp="2">2x</button>
      <button type="button" data-sp="4">4x</button>
    </div>
  `;
  sb.append(wrap);

  const pb = wrap.querySelector('#t10PaintBtn');
  pb.onclick = () => {
    T10UI.paintOn = T10UI.paintOn ? 0 : 1;
    pb.textContent = T10UI.paintOn ? 'Paint: ON (click map)' : 'Paint: OFF';
    pb.classList.toggle('on', !!T10UI.paintOn);
  };
  const s0 = wrap.querySelector('#t10Side0'), s1 = wrap.querySelector('#t10Side1');
  s0.onclick = () => { T10UI.paintSide = 0; s0.classList.add('on'); s1.classList.remove('on'); };
  s1.onclick = () => { T10UI.paintSide = 1; s1.classList.add('on'); s0.classList.remove('on'); };
  wrap.querySelector('#t10UnitSel').onchange = e => { T10UI.paintKind = e.target.value; };
  for (const q of [1, 5, 10]) {
    const qb = wrap.querySelector('#t10Qty' + q);
    qb.onclick = () => {
      T10UI.paintQty = q;
      for (const k of [1, 5, 10]) wrap.querySelector('#t10Qty' + k).classList.toggle('on', k === q);
    };
  }
  wrap.querySelector('#t10SaveBtn').onclick = () => { if (G && G.sandbox) doAct({ t: 't10', op: 'sbSave' }); };
  wrap.querySelector('#t10ResetBtn').onclick = () => { if (G && G.sandbox) doAct({ t: 't10', op: 'sbReset' }); };
  wrap.querySelector('#t10FreezeBtn').onclick = () => { if (G && G.sandbox) { G.paused = !G.paused; updateUI(); } };
  wrap.querySelector('#t10RideBtn').onclick = () => { if (typeof t10ToggleRide === 'function') t10ToggleRide(); };
  wrap.querySelectorAll('#t10SpdRow button').forEach(btn => {
    btn.onclick = () => {
      if (!G || !G.sandbox) return;
      GSPD = +btn.dataset.sp || 1;
      wrap.querySelectorAll('#t10SpdRow button').forEach(b => b.classList.toggle('on', b === btn));
    };
  });
}

// Left-click army paint hook in Test Range (runs cleanly only while Paint: ON)
window.addEventListener('pointerdown', e => {
  if (!T10UI.paintOn || !G || !G.sandbox || e.button !== 0) return;
  const t = e.target;
  if (t && t.closest && t.closest('#sbx,#t10Bar,#panel,#side,#t10CamHud,#menu')) return;
  if (typeof screenToWorld !== 'function' || typeof mouse === 'undefined') return;
  const w = screenToWorld(mouse.x, mouse.y);
  if (!w) return;
  e.stopImmediatePropagation();
  e.preventDefault();
  doAct({ t: 't10', op: 'sbPaint', k: T10UI.paintKind, tt: T10UI.paintSide, n: T10UI.paintQty, x: w.x, y: w.y });
}, true);

function _t10UiTick() {
  if (!G || G.over || !G.teams || !G.teams[ME] || (document.getElementById('menu') && !document.getElementById('menu').hidden)) {
    if (T10UI.bar && !T10UI.bar.hidden) T10UI.bar.hidden = true;
    if (T10UI.lmBtn && !T10UI.lmBtn.hidden) T10UI.lmBtn.hidden = true;
    if (G && !G.sandbox && typeof GSPD === 'number' && GSPD !== 1) GSPD = 1;
    return;
  }
  _t10EnsureBar();
  if (G.sandbox) _t10SbBuild();

  // Held Landmark Strike button (Battleship Radar / Mountain Silo)
  const lm = (G.lmarks || []).find(l => l.owner === ME && l.type !== 'rail');
  if (lm) {
    const cd = Math.max(0, Math.ceil((lm.cd || 0) - G.t));
    const sig = `${lm.id}:${lm.type}:${cd}`;
    if (sig !== T10UI.lmSig) {
      T10UI.lmSig = sig;
      T10UI.lmBtn.hidden = false;
      const lbl = lm.type === 'navy_radar' ? 'Battleship Broadside' : 'Cruise Volley';
      T10UI.lmBtn.textContent = cd > 0 ? `${lbl} (${cd}s)` : `${lbl} READY`;
      T10UI.lmBtn.disabled = cd > 0;
      T10UI.lmBtn.onclick = () => {
        if (cd > 0) return;
        G.uaim = 't10_lm:' + lm.id;
        pushLog(`Right-click target for ${lbl}!`, 'g');
      };
    }
  } else if (!T10UI.lmBtn.hidden) {
    T10UI.lmBtn.hidden = true;
    T10UI.lmSig = '';
  }

  // Contextual tactical buttons for current selection
  const sel = (G.sel || []).filter(e => e && !e.dead && e.team === ME);
  const btns = [];
  const T = G.teams[ME];
  const hasHeroOrSnipe = sel.some(u => !u.isB && (u.kind === 'hero' || u.kind === 'champ' || (u.s && u.s.wpn === 'snipe')));
  const hasHijack = sel.some(u => !u.isB && (u.kind === 'hero' || u.kind === 'champ' || u.kind === 'spy'));
  const hasInfCap = sel.some(u => !u.isB && ((u.s && isInf(u.s) && !u.s.noAttack) || u.kind === 'spy'));
  const ov = sel.find(u => !u.isB && u.kind === 'overlord' && !u.bossAdd);
  const dcs = sel.filter(u => !u.isB && u.kind === 'dcarrier');
  const dc = dcs.length ? dcs.reduce((a, b) => (a.dwCd || 0) <= (b.dwCd || 0) ? a : b) : null;
  const tr = sel.find(u => !u.isB && u.s && u.s.airdrop && u.cargo && u.cargo.length);
  const hq = sel.find(b => b.isB && (b.kind === 'hq' || b.kind === 'uplink'));
  const fac = sel.find(b => b.isB && b.kind === 'factory');
  const doz = sel.some(u => !u.isB && u.kind === 'dozer');
  const gar = sel.find(b => b.isB && b.kind === 'garrison' && b.civ && (b.civ.h || 0) >= 10);
  const dcUnit = sel.length === 1 && !sel[0].isB && sel[0].s && (sel[0].s.cls === 'tank' || sel[0].s.cls === 'heli' || sel[0].kind === 'drone' || sel[0].kind === 'uav' || sel[0].kind === 'fpvt') ? sel[0] : null;

  if (hasHeroOrSnipe) btns.push(['snipe', 'Snipe Driver (R-click)', () => { G.uaim = 't10_snipe'; pushLog('Right-click enemy vehicle to snipe its driver.', 'g'); }]);
  if (hasHijack) btns.push(['hijack', 'Hijack Vehicle (R-click)', () => { G.uaim = 't10_hijack'; pushLog('Right-click enemy vehicle to hijack it.', 'g'); }]);
  if (hasInfCap && sel.length <= 6) btns.push(['cap', 'Capture Factory (R-click)', () => { G.uaim = 't10_cap'; pushLog('Right-click enemy Barracks/Factory/Airfield to capture.', 'g'); }]);
  if (ov) {
    btns.push(['ov1', 'Roof: Bunker ($650)', () => doAct({ t: 't10', op: 'bossAdd', tid: ov.id, m: 1 })]);
    btns.push(['ov2', 'Roof: SAM ($650)', () => doAct({ t: 't10', op: 'bossAdd', tid: ov.id, m: 2 })]);
    btns.push(['ov3', 'Roof: Tower ($650)', () => doAct({ t: 't10', op: 'bossAdd', tid: ov.id, m: 3 })]);
  }
  if (dc) {
    const dw = Math.max(0, Math.ceil((dc.dwCd || 0) - G.t));
    btns.push(['dw' + dw, dw > 0 ? `Drone Wave (${dw}s)` : 'Launch 5x Drones', () => { if (dw <= 0) { G.uaim = 't10_dw'; pushLog('Right-click target for 5-drone wave.', 'g'); } }]);
  }
  if (tr) btns.push(['drop', 'Parachute Drop (R-click)', () => { G.uaim = 't10_drop'; pushLog('Right-click drop zone to parachute cargo.', 'g'); }]);
  if (hq) {
    const dcd = Math.max(0, Math.ceil((T.decoyCd || 0) - G.t));
    const bcd = Math.max(0, Math.ceil((T.blastCd || 0) - G.t));
    btns.push(['dec' + dcd, dcd > 0 ? `Decoys (${dcd}s)` : 'Decoy Salvo ($350)', () => { if (dcd <= 0) { G.uaim = 't10_decoy'; pushLog('Right-click target to fire 6 decoy rockets.', 'g'); } }]);
    btns.push(['bld' + bcd, bcd > 0 ? `Blast Doors (${bcd}s)` : 'Blast Doors ($250)', () => { if (bcd <= 0) doAct({ t: 't10', op: 'blastDoor' }); }]);
  }
  if (fac) {
    const pcd = Math.max(0, Math.ceil((T.dpCd || 0) - G.t));
    btns.push(['dplt' + pcd, pcd > 0 ? `Fake Column (${pcd}s)` : 'Decoy Column ($300)', () => { if (pcd <= 0) { G.uaim = 't10_dplt'; pushLog('Right-click where decoy tank column should march.', 'g'); } }]);
  }
  if (doz) btns.push(['trap', 'Ambush Trap ($450)', () => { G.uaim = 't10_trap'; pushLog('Right-click open ground to bury ambush trap.', 'g'); }]);
  if (gar) btns.push(['roof' + (gar.civ.roof ? 1 : 0), gar.civ.roof ? 'Move Inside' : 'Go Rooftop (+28% Rng)', () => doAct({ t: 't10', op: 'rooftop', tid: gar.id })]);
  if (dcUnit) btns.push(['dc' + dcUnit.id, 'Take Control', () => { if (typeof t10EnterDC === 'function') t10EnterDC(dcUnit); }]);

  const sig = btns.map(b => b[0]).join('|');
  if (sig !== T10UI.sig) {
    T10UI.sig = sig;
    T10UI.bar.innerHTML = '';
    if (!btns.length) {
      T10UI.bar.hidden = true;
    } else {
      T10UI.bar.hidden = false;
      for (const [, label, fn] of btns) {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = label;
        b.onclick = fn;
        T10UI.bar.append(b);
      }
    }
  }
}

setInterval(() => { try { _t10UiTick(); } catch (_) {} }, 250);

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
  sbInit: 0,
  sbTab: 'spawn',
  unitSig: '',
  filter: ''
};

function _t10UiStyle() {
  if (document.getElementById('t10UiCss')) return;
  const st = document.createElement('style');
  st.id = 't10UiCss';
  st.textContent = `
    #t10Bar{position:fixed;left:50%;bottom:calc(var(--barh,180px) + 32px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:34;display:flex;flex-wrap:wrap;justify-content:center;gap:5px;max-width:min(94vw,680px);pointer-events:auto}
    #t10Bar[hidden]{display:none!important}
    #t10Bar button{background:linear-gradient(180deg,rgba(36,44,48,.94),rgba(18,23,26,.95));color:#f2ead2;border:1px solid rgba(232,194,82,.55);border-radius:4px;padding:4px 9px;font:700 11px/1.2 system-ui,sans-serif;cursor:pointer;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.5)}
    #t10Bar button:hover{background:#2d3c42;border-color:#ffd86b}
    #t10Bar button.on{background:#5a4416;border-color:#ffd86b;color:#fff4cc}
    #t10LmBtn{position:fixed;right:148px;top:52px;z-index:35;background:linear-gradient(180deg,#6e4e12,#3d2a09);color:#ffe9a6;border:1px solid #ffd86b;border-radius:5px;padding:5px 10px;font:700 11.5px Saira Condensed,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.45)}
    body.inSandbox #t10LmBtn{right:calc(min(300px,100vw - 16px) + 150px);top:46px}
    body.inSandbox.sbFolded #t10LmBtn{right:344px;top:46px}
    @media(max-width:680px){body.inSandbox #t10LmBtn,body.inSandbox.sbFolded #t10LmBtn{right:auto;left:142px;top:46px}}
    #t10LmBtn[hidden]{display:none!important}
    #sbx{width:min(300px,calc(100vw - 16px))!important;max-height:calc(100vh - var(--barh,180px) - 86px);overflow-y:auto;background:rgba(12,17,15,.94)!important;border:1px solid rgba(232,194,82,.55)!important;border-radius:7px;padding:8px 9px!important;gap:7px!important;box-shadow:0 8px 24px rgba(0,0,0,.55)!important;scrollbar-width:thin}
    #sbx.fold{width:auto!important;min-width:170px;max-height:none;overflow:visible}
    #sbx.fold>:not(#sbFold){display:none!important}
    #sbx #sbFold{display:flex;align-items:center;gap:5px;font:700 11.5px var(--mono,monospace);letter-spacing:.1em;color:#f2c94c}
    #sbx #sbFold>i.ic{width:15px!important;height:15px!important;margin:0!important;flex:none}
    #sbx .t10Tabs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2px;background:rgba(255,255,255,.05);padding:2px;border-radius:5px;border:1px solid rgba(255,255,255,.08)}
    #sbx .t10Tab{background:transparent!important;border:1px solid transparent!important;color:#aebdb4!important;font:700 10.5px/1.2 Saira Condensed,system-ui,sans-serif!important;letter-spacing:.06em;text-transform:uppercase;padding:4px 4px!important;min-height:24px!important;border-radius:4px!important}
    #sbx .t10Tab:hover{color:#f2ead2!important;background:rgba(255,255,255,.06)!important}
    #sbx .t10Tab.on{background:rgba(232,194,82,.18)!important;border-color:rgba(232,194,82,.65)!important;color:#ffe7a3!important}
    #sbx .t10Pane{display:flex;flex-direction:column;gap:6px}
    #sbx .t10Pane[hidden]{display:none!important}
    #sbx .sbLbl{font:700 9.5px/1 Saira Condensed,system-ui,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#d6b868;display:flex;justify-content:space-between;align-items:center;margin-top:1px}
    #sbx .sbc{font:600 9.5px var(--mono,monospace);color:#c7d4cc;background:rgba(255,255,255,.07);padding:1.5px 6px;border-radius:9px;white-space:nowrap}
    #sbx .t10r{display:flex;flex-wrap:nowrap;gap:5px;align-items:center}
    #sbx .t10g2{display:grid;grid-template-columns:1fr 1fr;gap:5px}
    #sbx .t10g3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:5px}
    #sbx .t10g4{display:grid;grid-template-columns:repeat(4,1fr);gap:4px}
    #sbx button:not(.sbt),#sbx select,#sbx input[type=text]{display:inline-flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font:600 11px/1.2 system-ui,sans-serif;padding:5px 7px;border-radius:5px;background:#1a2326;color:#edf3ee;border:1px solid rgba(255,255,255,.18);cursor:pointer;min-height:27px;box-sizing:border-box}
    #sbx button:not(.sbt)>i.ic{width:14px!important;height:14px!important;margin:0!important;flex:none}
    #sbx input[type=text]{display:block;width:100%;cursor:text;background:#101618;color:#f0f5f2;padding:5px 8px;font-size:11px;min-height:27px}
    #sbx input[type=text]::placeholder{color:#8fa096}
    #sbx select{display:block;width:100%;background:#131b1d;padding:4px 7px;font-size:11px;min-height:28px}
    #sbx button:not(.sbt):hover{background:#253337;border-color:#e8c252}
    #sbx button#sbFight{width:100%;font-weight:700;padding:5px 8px;background:#1e2624;color:#c2d0c7;border-color:rgba(255,255,255,.2)}
    #sbx button#sbFight.on{background:rgba(150,42,32,.36)!important;border-color:#ff7b6b!important;color:#ffd4cd!important}
    #sbx #t10AiRow button.on[data-m="defend"]{background:#2a4250;border-color:#74c0e8;color:#e6f6ff}
    #sbx #t10AiRow button.on[data-d="0"]{background:#254e30;border-color:#6ed888;color:#e8ffed}
    #sbx #t10AiRow button.on[data-d="1"]{background:#594816;border-color:#f0c44d;color:#fff5d4}
    #sbx #t10AiRow button.on[data-d="2"]{background:#6b3614;border-color:#ff9447;color:#ffead8}
    #sbx #t10AiRow button.on[data-d="3"]{background:#6e1d1b;border-color:#ff5e52;color:#ffe2de}
    #sbx #t10AiHint{font:500 10.5px/1.35 system-ui,sans-serif;color:#9fb0a6;background:rgba(255,255,255,.04);border-radius:4px;padding:5px 7px;min-height:16px}
    #sbx #t10Side0.on{background:#1b4363;border-color:#68b8ff;color:#e4f3ff}
    #sbx #t10Side1.on{background:#662621;border-color:#ff8473;color:#ffe5e0}
    #sbx .t10Qty button{flex:0 0 auto;padding:4px 9px;font-size:11px}
    #sbx .t10Qty button.on,#sbx #t10SpdRow button.on{background:#2d5a34;border-color:#74e08a;color:#fff}
    #sbx #t10DropBtn{flex:1;background:#2d5c36;border-color:#74e08a;color:#fff;font-weight:700}
    #sbx #t10DropBtn:hover{background:#387243}
    #sbx #t10PaintBtn.on{background:#6b4f12;border-color:#ffd86b;color:#fff3cc}
    #sbx .t10GodBtn.on{background:#2d5932;border-color:#78e88c;color:#eaffed}
    #sbx .t10Danger{background:#301d1c;border-color:rgba(255,120,104,.35);color:#ffc8c0}
    #sbx .t10Danger:hover{background:#4d2321;border-color:#ff8473}
    #sbx #t10SpdRow button{flex:1;padding:4px 3px;font-size:10.5px}
    #sbx #sbNations{width:100%}
    #sbx #t10WxDet summary{cursor:pointer;font:700 9.5px/1.6 Saira Condensed,system-ui,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#d6b868;user-select:none;list-style:none}
    #sbx #t10WxDet summary::before{content:"▸ ";color:#f2c94c}
    #sbx #t10WxDet[open] summary::before{content:"▾ "}
    #sbx #sbCond{margin-top:4px;gap:3px}
    #sbx #sbCond button{flex:1 1 30%;padding:3px 2px;font-size:10px;min-height:24px}
    #sbx #sbCond button>i.ic{width:13px!important;height:13px!important;margin:0 auto 1px!important}
    @media(max-width:720px){#t10Bar{bottom:calc(var(--barh,56px) + 12px)}}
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

function _t10UnitLabel(fac, k) {
  let s = null;
  try { s = stats(fac, k); } catch (_) { s = BASE[k]; }
  const rawNm = (k === 'cleric' && typeof ldrName === 'function') ? ldrName(fac) : ((s && s.name) || k);
  const nm = (s && s.fake && !/^Decoy\b/i.test(rawNm)) ? ('Decoy ' + rawNm) : rawNm;
  const cost = (s && s.cost > 0) ? ` ($${s.cost})` : (k === 'btrain' ? ' (Landmark)' : '');
  return { nm, cost, s: s || BASE[k] || {} };
}

function _t10RebuildUnitList(force) {
  const sel = document.getElementById('t10UnitSel');
  if (!sel || !G || !G.teams || !G.teams[0] || !G.teams[1]) return;
  const side = T10UI.paintSide === 0 ? 0 : 1;
  const fac = G.teams[side].fac;
  const flt = (T10UI.filter || '').trim().toLowerCase();
  const sig = `${G.teams[0].fac}|${G.teams[1].fac}|${side}|${flt}`;
  if (!force && sig === T10UI.unitSig) return;
  T10UI.unitSig = sig;
  const prev = T10UI.paintKind;

  const groups = {
    boss: { label: 'Super-Heavy & Bosses', items: [] },
    inf: { label: 'Infantry & Leaders', items: [] },
    veh: { label: 'Armor & Vehicles', items: [] },
    air: { label: 'Air & Drones', items: [] },
    nav: { label: 'Naval', items: [] },
    bld: { label: 'Buildings (Instant)', items: [] }
  };

  const noHarv = G.battle && !G.camp && !G.noTe && typeof ECON_TERR !== 'undefined' && !ECON_TERR.startingFob.harvestersEnabled;
  const native = new Set();
  const rKeys = (typeof allUnits === 'function' ? allUnits(fac) : []);
  for (const k of rKeys) {
    if (!BASE[k] || native.has(k) || (noHarv && k === 'harv')) continue;
    native.add(k);
    const { nm, cost, s } = _t10UnitLabel(fac, k);
    if (flt && !(`${nm} ${k}`).toLowerCase().includes(flt)) continue;
    const g = (s.boss || k === 'carrier' || k === 'btrain') ? 'boss'
      : (s.dom === 'naval') ? 'nav'
      : (s.dom === 'air') ? 'air'
      : (isInf(s) || k === 'cleric' || k === 'champ' || k === 'spy') ? 'inf'
      : 'veh';
    groups[g].items.push([k, nm + cost]);
  }
  const bKeys = typeof BUILD_ORDER !== 'undefined' ? BUILD_ORDER : (typeof STRUCT === 'object' && STRUCT ? Object.keys(STRUCT) : []);
  if (typeof STRUCT === 'object' && STRUCT) {
    for (const bk of bKeys) {
      if (bk === 'garrison' || bk === 'civ' || (typeof bldAllowed === 'function' && !bldAllowed(fac, bk))) continue;
      const S = (typeof bstats === 'function' ? bstats(fac, bk) : STRUCT[bk]) || STRUCT[bk];
      if (!S) continue;
      const nm = S.name || bk;
      const cost = S.cost > 0 ? ` ($${S.cost})` : '';
      if (flt && !(`${nm} ${bk} building`).toLowerCase().includes(flt)) continue;
      groups.bld.items.push(['b:' + bk, nm + cost]);
    }
  }

  sel.innerHTML = '';
  let found = false, firstVal = '';
  for (const gk of ['boss', 'inf', 'veh', 'air', 'nav', 'bld']) {
    const gr = groups[gk];
    if (!gr.items.length) continue;
    const og = document.createElement('optgroup');
    og.label = `${gr.label} (${gr.items.length})`;
    for (const [val, txt] of gr.items) {
      const opt = document.createElement('option');
      opt.value = val;
      opt.textContent = txt;
      if (!firstVal) firstVal = val;
      if (val === prev) { opt.selected = true; found = true; }
      og.append(opt);
    }
    sel.append(og);
  }
  if (!found) {
    if (firstVal) sel.value = firstVal;
    T10UI.paintKind = firstVal || '';
  }
}

function _t10SbBuild() {
  const sb = document.getElementById('sbx');
  if (!sb || T10UI.sbInit || document.getElementById('t10Sb')) return;
  T10UI.sbInit = 1;
  _t10UiStyle();

  const sbFold = document.getElementById('sbFold');
  const sbCount = document.getElementById('sbCount');
  const sbFight = document.getElementById('sbFight');
  const sbTargets = document.getElementById('sbTargets');
  const sbClear = document.getElementById('sbClear');
  const sbNations = document.getElementById('sbNations');
  const sbCond = document.getElementById('sbCond');

  if (sbFold) sbFold.textContent = 'TEST RANGE';
  if (sbCount) sbCount.classList.add('sbc');

  const wrap = document.createElement('div');
  wrap.id = 't10Sb';
  wrap.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  wrap.innerHTML = `
    <div id="t10FightSlot"></div>
    <div class="t10Tabs" id="t10Tabs" role="tablist">
      <button type="button" class="t10Tab on" data-tab="spawn" role="tab" aria-selected="true">Spawn</button>
      <button type="button" class="t10Tab" data-tab="ai" role="tab" aria-selected="false">Enemy AI</button>
      <button type="button" class="t10Tab" data-tab="god" role="tab" aria-selected="false">God Mode</button>
    </div>
    <div class="t10Pane" data-pane="spawn">
      <div class="sbLbl"><span>Side &amp; Roster</span><span id="t10CountSlot"></span></div>
      <div class="t10g2">
        <button type="button" id="t10Side0">Blue</button>
        <button type="button" id="t10Side1" class="on">Red</button>
      </div>
      <input type="text" id="t10UnitFilter" placeholder="Search units or buildings…" autocomplete="off" spellcheck="false">
      <select id="t10UnitSel" aria-label="Select unit or building to spawn"></select>
      <div class="t10r t10Qty">
        <button type="button" id="t10Qty1" class="on">1x</button>
        <button type="button" id="t10Qty5">5x</button>
        <button type="button" id="t10Qty10">10x</button>
        <button type="button" id="t10DropBtn" title="Spawn instantly at the center of the camera">Spawn</button>
      </div>
      <div class="t10g2">
        <button type="button" id="t10PaintBtn" title="Toggle click-on-map spawning">Click Map: OFF</button>
        <span id="t10WaveSlot" style="display:contents"></span>
      </div>
      <div class="t10g2">
        <span id="t10Clr1Slot" style="display:contents"></span>
        <button type="button" id="t10Clear0" class="t10Danger" title="Remove all Blue units">Clear Blue</button>
      </div>
    </div>
    <div class="t10Pane" data-pane="ai" hidden>
      <div class="sbLbl"><span>AI Intelligence</span><span id="t10AiBadge">Passive</span></div>
      <div id="t10AiRow" style="display:flex;flex-direction:column;gap:5px">
        <div class="t10g4">
          <button type="button" data-m="ai" data-d="0" title="Easy AI: slow waves, simple tactics">Easy</button>
          <button type="button" data-m="ai" data-d="1" title="Normal AI: balanced economy and attacks">Normal</button>
          <button type="button" data-m="ai" data-d="2" title="Hard AI: flanking, focus fire, cover & air/naval">Hard</button>
          <button type="button" data-m="ai" data-d="3" title="Brutal AI: fastest reactions, sharp flanking & raids (no cash cheats)">Brutal</button>
        </div>
        <button type="button" data-m="defend" title="Enemy units and turrets fire back locally without AI base-building">Defend Only (No Base Building)</button>
      </div>
      <div id="t10AiHint">Enemy stands still and will not shoot back.</div>
    </div>
    <div class="t10Pane" data-pane="god" hidden>
      <div class="sbLbl"><span>Cheats (Team Blue)</span></div>
      <div class="t10g3">
        <button type="button" id="t10GodInv" class="t10GodBtn" title="Blue units & buildings stay at full HP and never rout">Invincible</button>
        <button type="button" id="t10GodAmmo" class="t10GodBtn" title="Blue units keep full ammo, supply, and fuel">Inf Ammo</button>
        <button type="button" id="t10GodFast" class="t10GodBtn on" title="Buildings, units, and research finish instantly">Inst Build</button>
      </div>
      <div class="t10g2">
        <button type="button" id="t10ReadyBtn" title="Unlock all upgrades, max rank, fill superweapon & zero power cooldowns">Max Tech &amp; Pow</button>
        <button type="button" id="t10VetBtn" title="Heal & promote selected (or all Blue) units to Elite ★3">Heal &amp; Elite ★3</button>
      </div>
      <div class="t10g2">
        <button type="button" id="t10KillBtn" class="t10Danger" title="Delete currently selected units or buildings">Delete Selected</button>
        <button type="button" id="t10RideBtn">Ride Missile</button>
      </div>
      <div class="sbLbl"><span>Speed &amp; Arena</span></div>
      <div class="t10r" id="t10SpdRow">
        <button type="button" id="t10FreezeBtn" style="flex:1.3">Pause</button>
        <button type="button" data-sp="0.25">0.25x</button>
        <button type="button" data-sp="1" class="on">1x</button>
        <button type="button" data-sp="2">2x</button>
        <button type="button" data-sp="4">4x</button>
      </div>
      <div class="t10g2">
        <button type="button" id="t10SaveBtn" title="Save current battlefield layout">Save Setup</button>
        <button type="button" id="t10ResetBtn" title="Restore saved battlefield layout">Rematch</button>
      </div>
      <div id="t10NatSlot"></div>
      <details id="t10WxDet"><summary>Weather &amp; Time</summary><div id="t10WxSlot"></div></details>
    </div>
  `;

  // Move existing required DOM nodes cleanly into the new sections (keeps all IDs intact!)
  sb.querySelectorAll('.sbr').forEach(el => el.remove());
  sb.append(wrap);
  if (sbFight) wrap.querySelector('#t10FightSlot').append(sbFight);
  if (sbCount) wrap.querySelector('#t10CountSlot').append(sbCount);
  if (sbTargets) { sbTargets.textContent = 'Send Wave'; sbTargets.title = 'Spawn a default enemy target wave'; wrap.querySelector('#t10WaveSlot').append(sbTargets); }
  if (sbClear) { sbClear.textContent = 'Clear Red'; sbClear.classList.add('t10Danger'); sbClear.title = 'Remove all Red units'; wrap.querySelector('#t10Clr1Slot').append(sbClear); }
  if (sbNations) wrap.querySelector('#t10NatSlot').append(sbNations);
  if (sbCond) wrap.querySelector('#t10WxSlot').append(sbCond);

  // Tab switching
  wrap.querySelectorAll('#t10Tabs .t10Tab').forEach(tb => {
    tb.onclick = () => {
      const k = tb.dataset.tab;
      T10UI.sbTab = k;
      wrap.querySelectorAll('#t10Tabs .t10Tab').forEach(b => {
        const on = b.dataset.tab === k;
        b.classList.toggle('on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      wrap.querySelectorAll('.t10Pane').forEach(p => { p.hidden = p.dataset.pane !== k; });
    };
  });

  // Enemy AI intelligence buttons
  wrap.querySelectorAll('#t10AiRow button').forEach(btn => {
    btn.onclick = () => {
      if (!G || !G.sandbox) return;
      const m = btn.dataset.m;
      if (m === 'defend') doAct({ t: 't10', op: 'sbAi', mode: 'defend' });
      else doAct({ t: 't10', op: 'sbAi', mode: 'ai', d: +btn.dataset.d });
      if (typeof updateUI === 'function') updateUI();
    };
  });

  // Spawner controls
  const pb = wrap.querySelector('#t10PaintBtn');
  pb.onclick = () => {
    T10UI.paintOn = T10UI.paintOn ? 0 : 1;
    pb.textContent = T10UI.paintOn ? 'Click Map: ON' : 'Click Map: OFF';
    pb.classList.toggle('on', !!T10UI.paintOn);
  };
  const s0 = wrap.querySelector('#t10Side0'), s1 = wrap.querySelector('#t10Side1');
  s0.onclick = () => { T10UI.paintSide = 0; s0.classList.add('on'); s1.classList.remove('on'); _t10RebuildUnitList(true); };
  s1.onclick = () => { T10UI.paintSide = 1; s1.classList.add('on'); s0.classList.remove('on'); _t10RebuildUnitList(true); };
  wrap.querySelector('#t10UnitFilter').oninput = e => { T10UI.filter = e.target.value || ''; _t10RebuildUnitList(true); };
  wrap.querySelector('#t10UnitSel').onchange = e => { T10UI.paintKind = e.target.value; };
  for (const q of [1, 5, 10]) {
    const qb = wrap.querySelector('#t10Qty' + q);
    qb.onclick = () => {
      T10UI.paintQty = q;
      for (const k of [1, 5, 10]) wrap.querySelector('#t10Qty' + k).classList.toggle('on', k === q);
    };
  }
  wrap.querySelector('#t10DropBtn').onclick = () => {
    if (!G || !G.sandbox) return;
    const cx = (typeof cam !== 'undefined' && cam) ? cam.x : MAPW / 2;
    const cy = (typeof cam !== 'undefined' && cam) ? cam.y : MAPH / 2;
    doAct({ t: 't10', op: 'sbPaint', k: T10UI.paintKind, tt: T10UI.paintSide, n: T10UI.paintQty, x: cx, y: cy });
    if (typeof updateUI === 'function') updateUI();
  };
  wrap.querySelector('#t10Clear0').onclick = () => { if (G && G.sandbox) { doAct({ t: 't10', op: 'sbClearSide', tt: 0 }); if (typeof updateUI === 'function') updateUI(); } };
  wrap.querySelector('#t10KillBtn').onclick = () => {
    if (!G || !G.sandbox) return;
    const ids = (G.sel || []).filter(e => e && !e.dead).map(e => e.id);
    if (!ids.length) { pushLog('Select unit(s) or building(s) first to delete.', 'w'); return; }
    doAct({ t: 't10', op: 'sbKillSel', ids });
    if (typeof updateUI === 'function') updateUI();
  };

  // God Mode cheat buttons
  for (const [id, key] of [['#t10GodInv', 'inv'], ['#t10GodAmmo', 'ammo'], ['#t10GodFast', 'fast']]) {
    wrap.querySelector(id).onclick = () => {
      if (!G || !G.sandbox) return;
      const cur = G.sbGod ? !!G.sbGod[key] : (key === 'fast');
      doAct({ t: 't10', op: 'sbGod', k: key, v: cur ? 0 : 1 });
    };
  }
  wrap.querySelector('#t10ReadyBtn').onclick = () => { if (G && G.sandbox) { doAct({ t: 't10', op: 'sbReady' }); if (typeof updateUI === 'function') updateUI(); } };
  wrap.querySelector('#t10VetBtn').onclick = () => {
    if (!G || !G.sandbox) return;
    const ids = (G.sel || []).filter(e => e && !e.dead && !e.isB).map(e => e.id);
    doAct({ t: 't10', op: 'sbVet', ids });
  };

  // Arena & Speed buttons
  wrap.querySelector('#t10SaveBtn').onclick = () => { if (G && G.sandbox) doAct({ t: 't10', op: 'sbSave' }); };
  wrap.querySelector('#t10ResetBtn').onclick = () => { if (G && G.sandbox) doAct({ t: 't10', op: 'sbReset' }); };
  wrap.querySelector('#t10FreezeBtn').onclick = () => { if (G && G.sandbox) { G.paused = !G.paused; updateUI(); } };
  wrap.querySelector('#t10RideBtn').onclick = () => { if (typeof t10ToggleRide === 'function') t10ToggleRide(); };
  wrap.querySelectorAll('#t10SpdRow button[data-sp]').forEach(btn => {
    btn.onclick = () => {
      if (!G || !G.sandbox) return;
      GSPD = +btn.dataset.sp || 1;
      wrap.querySelectorAll('#t10SpdRow button[data-sp]').forEach(b => b.classList.toggle('on', b === btn));
    };
  });

  _t10RebuildUnitList(true);
}

// Left-click army paint hook in Test Range (runs cleanly only while Paint: ON)
window.addEventListener('pointerdown', e => {
  if (!T10UI.paintOn || !G || !G.sandbox || e.button !== 0) return;
  const t = e.target;
  if (t && t.closest && t.closest('#sbx,#t10Bar,#panel,#side,#t10CamHud,#menu,#asymToggleBtn,#asymDrawer,#asymBar')) return;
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
    if (T10UI.paintOn) T10UI.paintOn = 0;
    if (G && !G.sandbox && typeof GSPD === 'number' && GSPD !== 1) GSPD = 1;
    return;
  }
  _t10EnsureBar();
  if (G.sandbox) {
    _t10SbBuild();
    const wrap = document.getElementById('t10Sb');
    if (wrap) {
      // Re-attach #sbCond if sbCond() ran after _t10SbBuild()
      const sbCond = document.getElementById('sbCond'), wxSlot = wrap.querySelector('#t10WxSlot');
      if (sbCond && wxSlot && sbCond.parentElement !== wxSlot) wxSlot.append(sbCond);

      // Keep unit roster synced with current Blue/Red nations + filter
      _t10RebuildUnitList(false);
      const s0 = wrap.querySelector('#t10Side0'), s1 = wrap.querySelector('#t10Side1');
      if (s0 && G.teams[0]) { const t0 = `Blue · ${(G.teams[0].F && G.teams[0].F.name) || G.teams[0].fac}`; if (s0.textContent !== t0) s0.textContent = t0; }
      if (s1 && G.teams[1]) { const t1 = `Red · ${(G.teams[1].F && G.teams[1].F.name) || G.teams[1].fac}`; if (s1.textContent !== t1) s1.textContent = t1; }

      // Sync Enemy AI mode pills
      const D = G.teams[1], mode = D.ai ? 'ai' : D.fight ? 'defend' : 'passive', diff = D.ai ? (D.ai.d ?? 1) : -1;
      const badge = wrap.querySelector('#t10AiBadge');
      if (badge) {
        const bt = mode === 'passive' ? 'Passive' : mode === 'defend' ? 'Defend' : (['Easy AI', 'Normal AI', 'Hard AI', 'Brutal AI'][diff] || 'AI');
        if (badge.textContent !== bt) badge.textContent = bt;
      }
      const hint = wrap.querySelector('#t10AiHint');
      if (hint) {
        const ht = mode === 'passive' ? 'Enemy stands still and will not shoot back.'
          : mode === 'defend' ? 'Enemy units and turrets shoot back without building.'
          : ['Easy AI: slow expansion, light waves, basic tactics.',
             'Normal AI: balanced economy, mixed armies, steady attacks.',
             'Hard AI: smart flanking, focus fire, cover, air & naval support.',
             'Brutal AI: fastest reactions, sharp flanks & raids (no cash cheats).'][diff] || '';
        if (hint.textContent !== ht) hint.textContent = ht;
      }
      wrap.querySelectorAll('#t10AiRow button').forEach(btn => {
        const bm = btn.dataset.m;
        const on = bm === 'defend' ? mode === 'defend' : (mode === 'ai' && (+btn.dataset.d) === diff);
        btn.classList.toggle('on', on);
      });

      // Sync God Mode toggles & Pause button
      const gm = G.sbGod || { inv: 0, ammo: 0, fast: 1 };
      wrap.querySelector('#t10GodInv').classList.toggle('on', !!gm.inv);
      wrap.querySelector('#t10GodAmmo').classList.toggle('on', !!gm.ammo);
      wrap.querySelector('#t10GodFast').classList.toggle('on', !!gm.fast);
      const fb = wrap.querySelector('#t10FreezeBtn');
      if (fb) { const ft = G.paused ? 'Resume' : 'Pause'; if (fb.textContent !== ft) fb.textContent = ft; fb.classList.toggle('on', !!G.paused); }
    }
  } else if (T10UI.paintOn) {
    T10UI.paintOn = 0;
  }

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

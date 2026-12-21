/* ===== WW3 RTS — Zero Hour-Style Asymmetric Systems HUD (08u-asymui.js) =====
   Exposes cleanly in the existing HUD:
   - Collapsible "Doctrine & Tech" drawer: Tier 1/2 Fork/3 Total War, Battle Plans, Strategic Posture,
     3-Rank Doctrine Bar with live BP meter, 4 Bloc Upgrades, Late-Game Cash Building, High-Stakes Orders,
     Faction Signature button & General's View toggle.
   - Selection context strip: Tactical Stances (Ambush / Shoot & Scoot / Armored Push) & Pull Back! for units;
     Bolt-On Field Refits (1-of-3) for MBTs & Infantry; Modular Revetments & Pontoon Bridge for Engineers;
     Auto-Replace / Surge-Elite / Pack Base for production buildings.
   Zero unbound letter hotkeys; strictly signature-guarded DOM updates; hidden on menus (body.inMenu). */

const ASYM_UI = {
  open: 0,
  btn: null,
  drawer: null,
  bar: null,
  dSig: '',
  bSig: ''
};

function _asymUiCss() {
  if (document.getElementById('asymUiCss')) return;
  const st = document.createElement('style');
  st.id = 'asymUiCss';
  st.textContent = `
    body.inMenu #asymToggleBtn,body.inMenu #asymDrawer,body.inMenu #asymBar{display:none!important}
    #asymToggleBtn{position:fixed;right:14px;top:52px;z-index:35;background:linear-gradient(180deg,rgba(28,36,42,.95),rgba(14,20,24,.96));color:#f2ead2;border:1px solid rgba(232,194,82,.6);border-radius:5px;padding:5px 10px;font:700 11.5px Saira Condensed,system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.45)}
    #asymToggleBtn:hover{background:#2a3a42;border-color:#ffd86b}
    #asymDrawer{position:fixed;right:14px;top:86px;z-index:36;width:min(310px,92vw);max-height:calc(100vh - var(--barh,180px) - 122px);overflow-y:auto;background:rgba(12,17,20,.96);border:1px solid rgba(232,194,82,.45);border-radius:6px;padding:8px;color:#e8efe8;font:11px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.6)}
    body.inSandbox #asymToggleBtn{right:calc(min(300px,100vw - 16px) + 16px);top:46px}
    body.inSandbox #asymDrawer{right:calc(min(300px,100vw - 16px) + 16px);top:80px}
    body.inSandbox.sbFolded #asymToggleBtn{right:210px;top:46px}
    body.inSandbox.sbFolded #asymDrawer{right:210px;top:80px}
    @media(max-width:680px){body.inSandbox #asymToggleBtn,body.inSandbox.sbFolded #asymToggleBtn{right:auto;left:8px;top:46px}body.inSandbox #asymDrawer,body.inSandbox.sbFolded #asymDrawer{right:auto;left:8px;top:80px}}
    #asymDrawer[hidden],#asymBar[hidden]{display:none!important}
    #asymDrawer .asSec{margin:6px 0;padding-top:5px;border-top:1px solid rgba(255,255,255,.12)}
    #asymDrawer .asSec h5{margin:0 0 4px;font:700 10.5px Saira Condensed,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#f2c94c}
    #asymDrawer .asRow{display:flex;flex-wrap:wrap;gap:4px}
    #asymDrawer button,#asymBar button{background:#1f2a30;color:#eef4ec;border:1px solid rgba(255,255,255,.22);border-radius:4px;padding:3px 7px;font:600 10.5px system-ui,sans-serif;cursor:pointer;white-space:nowrap}
    #asymDrawer button:hover,#asymBar button:hover{background:#2e3f47;border-color:#f2c94c}
    #asymDrawer button.on,#asymBar button.on{background:#345a36;border-color:#74e08a;color:#fff}
    #asymDrawer button:disabled{opacity:.48;cursor:default}
    #asymBar{position:fixed;left:50%;bottom:calc(var(--barh,180px) + 64px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);z-index:33;display:flex;flex-wrap:wrap;justify-content:center;gap:4px;max-width:min(94vw,860px);pointer-events:auto}
    body:has(#t10Bar[hidden]) #asymBar{bottom:calc(var(--barh,180px) + 32px + env(safe-area-inset-bottom,0px))}
    @media(max-width:720px){#asymBar{bottom:calc(var(--barh,56px) + 46px)}body:has(#t10Bar[hidden]) #asymBar{bottom:calc(var(--barh,56px) + 12px)}}
  `;
  document.head.append(st);
}

function _asymEnsureUi() {
  _asymUiCss();
  if (!ASYM_UI.btn) {
    const b = document.createElement('button');
    b.id = 'asymToggleBtn';
    b.type = 'button';
    b.textContent = 'Doctrine & Tech';
    b.addEventListener('click', () => { ASYM_UI.open = ASYM_UI.open ? 0 : 1; ASYM_UI.dSig = ''; asymUiTick(); });
    document.body.append(b);
    ASYM_UI.btn = b;
  }
  if (!ASYM_UI.drawer) {
    const d = document.createElement('div');
    d.id = 'asymDrawer';
    d.hidden = true;
    d.addEventListener('click', e => {
      const btn = e.target.closest('button[data-op]');
      if (!btn || btn.disabled) return;
      const op = btn.dataset.op, k = btn.dataset.k, r = btn.dataset.r | 0;
      if (op === 'gv') { if (typeof asymGvToggle === 'function') asymGvToggle(); ASYM_UI.dSig = ''; return; }
      if (op === 'aim') { if (typeof G !== 'undefined' && G) { G.uaim = k; if (typeof updateUI === 'function') updateUI(); } return; }
      doAct({ t: 'asym', op, k, r });
      ASYM_UI.dSig = '';
    });
    document.body.append(d);
    ASYM_UI.drawer = d;
  }
  if (!ASYM_UI.bar) {
    const bar = document.createElement('div');
    bar.id = 'asymBar';
    bar.hidden = true;
    bar.addEventListener('click', e => {
      const btn = e.target.closest('button[data-op]');
      if (!btn || btn.disabled) return;
      const op = btn.dataset.op, k = btn.dataset.k;
      const ids = (G.sel || []).filter(u => !u.isB && u.team === ME && !u.dead).map(u => u.id);
      if (op === 'aim') { G.uaim = k; if (typeof updateUI === 'function') updateUI(); return; }
      if (op === 'ret') { doAct({ t: 'ret', ids }); return; }
      if (op === 'autoRep') { const bid = btn.dataset.bid | 0; doAct({ t: 'asym', op: 'autoRep', bid }); ASYM_UI.bSig = ''; return; }
      doAct({ t: 'asym', op, k, ids });
      ASYM_UI.bSig = '';
    });
    document.body.append(bar);
    ASYM_UI.bar = bar;
  }
}

function asymFireAim(k, w) {
  if (!G || !w) return false;
  if (k === 'asym_sig') doAct({ t: 'asym', op: 'sig', x: w.x, y: w.y });
  else if (k === 'asym_deny') doAct({ t: 'asym', op: 'order', k: 'deny', x: w.x, y: w.y });
  else if (k && k.startsWith('asym_doc:')) doAct({ t: 'asym', op: 'doc', r: +k.split(':')[1] || 1, x: w.x, y: w.y });
  else if (k && k.startsWith('asym_rv:')) doAct({ t: 'asym', op: 'revet', k: k.split(':')[1], x: w.x, y: w.y });
  else return false;
  if (typeof mark === 'function') mark({ x: w.x, y: w.y, r: 60, t: 0, d: 0.7, c: 0xf2c94c });
  return true;
}

function asymUiTick() {
  if (typeof G === 'undefined' || !G || G.over || !G.teams || !G.teams[ME] || (typeof onMenu === 'function' && onMenu())) {
    if (ASYM_UI.btn) ASYM_UI.btn.hidden = true;
    if (ASYM_UI.drawer) ASYM_UI.drawer.hidden = true;
    if (ASYM_UI.bar) ASYM_UI.bar.hidden = true;
    return;
  }
  const inSb = !!(G && G.sandbox && !G.over);
  document.body.classList.toggle('inSandbox', inSb);
  const sbxEl = inSb ? document.getElementById('sbx') : null;
  document.body.classList.toggle('sbFolded', !!(sbxEl && sbxEl.classList.contains('fold')));
  _asymEnsureUi();
  ASYM_UI.btn.hidden = false;
  const T = G.teams[ME], A = T.asym;
  if (!A || typeof ASYM_BLOCS === 'undefined') return;

  // 1. Update button & collapsible drawer
  const gvOn = typeof ASYM_GV !== 'undefined' && ASYM_GV.on ? 1 : 0;
  ASYM_UI.drawer.hidden = !ASYM_UI.open;
  if (ASYM_UI.open) {
    const tq = Math.floor(G.t);
    const sig = [T.fac, A.tier, A.fHeavy, A.fAir, A.plan, A.posture, A.docR, A.bp | 0, A.cashBlds, Object.keys(A.upg || {}).join(','), Math.floor(T.credits / 100), tq, gvOn].join('|');
    if (sig !== ASYM_UI.dSig) {
      ASYM_UI.dSig = sig;
      const E = ASYM_ECON[A.bloc] || ASYM_ECON.WST;
      const F = ASYM_FACTIONS[T.fac];
      const tracks = ASYM_DOCTRINES.tracks[A.bloc] || [];
      const upgs = ASYM_BLOC_UPG[A.bloc] || [];
      const nextBp = A.docR < 3 ? ASYM_DOCTRINES.bpCosts[A.docR] : ASYM_DOCTRINES.bpCosts[2];
      let h = `<div class="asRow" style="justify-content:space-between;align-items:center"><b>${ASYM_BLOCS[A.bloc].name} · T${A.tier}</b><button type="button" data-op="gv" class="${gvOn ? 'on' : ''}">General's View</button></div>`;
      // Tech Ladder
      h += `<div class="asSec"><h5>Tech Ladder</h5><div class="asRow">`;
      if (!A.fHeavy) h += `<button type="button" data-op="fork" data-k="heavy" title="${ASYM_TECH.forks.heavy.desc}">Heavy Ground ($${A.fAir ? 1400 : 1200})</button>`;
      else h += `<button type="button" class="on" disabled>Heavy Ground ✓</button>`;
      if (!A.fAir) h += `<button type="button" data-op="fork" data-k="airfire" title="${ASYM_TECH.forks.airfire.desc}">Air/Drones/Fire ($${A.fHeavy ? 1400 : 1200})</button>`;
      else h += `<button type="button" class="on" disabled>Air/Drones/Fire ✓</button>`;
      if (A.tier < 3) h += `<button type="button" data-op="tier3" ${(!A.fHeavy && !A.fAir) ? 'disabled' : ''} title="${ASYM_TECH.tiers[3].desc}">Tier 3 Total War ($2400)</button>`;
      h += `</div>`;
      if (A.tier >= 3) {
        h += `<div class="asRow" style="margin-top:4px">`;
        for (const pk of ['blitz', 'hold', 'deep']) {
          const pl = ASYM_TECH.plans[pk];
          h += `<button type="button" data-op="plan" data-k="${pk}" class="${A.plan === pk ? 'on' : ''}" title="${pl.desc}">${pl.name}</button>`;
        }
        h += `</div>`;
        if (!A.posture) {
          h += `<div class="asRow" style="margin-top:4px">`;
          for (const po of ['deepstrike', 'totalmob']) {
            const pObj = ASYM_TECH.postures[po];
            h += `<button type="button" data-op="posture" data-k="${po}" title="${pObj.desc}">${pObj.name}</button>`;
          }
          h += `</div>`;
        } else {
          h += `<div style="margin-top:3px;color:#8ee8a4">Posture: ${ASYM_TECH.postures[A.posture].name}</div>`;
        }
      }
      h += `</div>`;
      // Economy Cash Building + Orders
      const cb = E.cashBld;
      h += `<div class="asSec"><h5>Economy & High-Stakes Orders</h5><div class="asRow">`;
      h += `<button type="button" data-op="cashBld" ${A.cashBlds >= cb.max ? 'disabled' : ''} title="${cb.desc}">${cb.name} (${A.cashBlds}/${cb.max}) $${cb.cost}</button>`;
      h += `<button type="button" data-op="order" data-k="surge" ${A.surgeCd > G.t ? 'disabled' : ''} title="${ASYM_ORDERS.surge.desc}">${A.surgeCd > G.t ? 'Surge ' + Math.ceil(A.surgeCd - G.t) + 's' : 'Surge Prod'}</button>`;
      h += `<button type="button" data-op="order" data-k="reserve" ${A.resCd > G.t ? 'disabled' : ''} title="${ASYM_ORDERS.reserve.desc}">${A.resCd > G.t ? 'Reserve ' + Math.ceil(A.resCd - G.t) + 's' : '+$2000 Fund'}</button>`;
      h += `<button type="button" data-op="aim" data-k="asym_deny" ${A.denyCd > G.t ? 'disabled' : ''} title="${ASYM_ORDERS.deny.desc}">Deny Position</button>`;
      h += `</div></div>`;
      // Doctrine Ranks
      h += `<div class="asSec"><h5>Doctrine Track (${A.bp | 0}/${nextBp} BP)</h5><div class="asRow">`;
      for (let i = 0; i < tracks.length; i++) {
        const d = tracks[i], unlocked = A.docR >= d.r, cd = Math.max(0, Math.ceil((A.docCd[i] || 0) - G.t));
        const op = d.aim ? 'aim' : 'doc';
        h += `<button type="button" data-op="${op}" data-k="asym_doc:${d.r}" data-r="${d.r}" ${(!unlocked || cd > 0) ? 'disabled' : ''} title="${d.desc}">R${d.r} ${d.name}${cd > 0 ? ' (' + cd + 's)' : ''}</button>`;
      }
      h += `</div></div>`;
      // Bloc Upgrades
      h += `<div class="asSec"><h5>Bloc Upgrades</h5><div class="asRow">`;
      for (const u of upgs) {
        const owned = !!(A.upg && A.upg[u.id]);
        h += `<button type="button" data-op="upg" data-k="${u.id}" class="${owned ? 'on' : ''}" ${(owned || A.tier < u.tier) ? 'disabled' : ''} title="${u.desc}">T${u.tier} ${u.name}${owned ? ' ✓' : ' $' + u.cost}</button>`;
      }
      h += `</div></div>`;
      // Faction Signature
      if (F && F.signature) {
        const scd = Math.max(0, Math.ceil((A.sigCd || 0) - G.t));
        h += `<div class="asSec"><h5>${T.F.name} Signature</h5><div class="asRow">`;
        h += `<button type="button" data-op="${F.signature.aim ? 'aim' : 'sig'}" data-k="asym_sig" ${scd > 0 ? 'disabled' : ''} title="${F.signature.desc} Fairness: ${F.fairness}">${F.signature.name}${scd > 0 ? ' (' + scd + 's)' : F.signature.cost ? ' $' + F.signature.cost : ''}</button>`;
        h += `</div></div>`;
      }
      ASYM_UI.drawer.innerHTML = h;
    }
  }

  // 2. Context strip for selected units/factories
  const sel = (G.sel || []).filter(e => !e.dead && e.team === ME);
  if (!sel.length) {
    ASYM_UI.bar.hidden = true;
    ASYM_UI.bSig = '';
    return;
  }
  const hasTank = sel.some(u => !u.isB && u.s && u.s.cls === 'tank');
  const hasInf = sel.some(u => !u.isB && u.s && isInf(u.s));
  const hasEng = sel.some(u => !u.isB && u.kind === 'dozer');
  const hasUnit = sel.some(u => !u.isB && u.s && u.s.spd > 0);
  const b0 = sel.length === 1 && sel[0].isB && (sel[0].kind === 'factory' || sel[0].kind === 'barracks' || sel[0].kind === 'airfield') ? sel[0] : null;
  const bSig = [sel.map(e => e.id + ':' + (e.refit || '') + ':' + (e.stance || '') + ':' + (e.autoRep || 0)).join(',')].join('|');
  if (bSig !== ASYM_UI.bSig) {
    ASYM_UI.bSig = bSig;
    let bh = '';
    if (hasUnit) {
      for (const sk of ['ambush', 'scoot', 'push']) {
        const st = ASYM_STANCES[sk];
        const on = sel.some(u => !u.isB && u.stance === sk);
        bh += `<button type="button" data-op="stance" data-k="${sk}" class="${on ? 'on' : ''}" title="${st.desc}">${st.name.split(' ')[0]}</button>`;
      }
      bh += `<button type="button" data-op="ret" title="Sprint battered units back to base (+25% speed)">Pull Back!</button>`;
    }
    if (hasTank) {
      for (const rf of ASYM_REFITS.mbt.options) {
        bh += `<button type="button" data-op="refit" data-k="${rf.id}" title="${rf.desc} ($${ASYM_REFITS.mbt.cost})">${rf.name.split(' ')[0]} $${ASYM_REFITS.mbt.cost}</button>`;
      }
    } else if (hasInf) {
      for (const rf of ASYM_REFITS.inf.options) {
        bh += `<button type="button" data-op="refit" data-k="${rf.id}" title="${rf.desc} ($${ASYM_REFITS.inf.cost})">${rf.name.split(' ')[0]} $${ASYM_REFITS.inf.cost}</button>`;
      }
    }
    if (hasEng) {
      for (const rk of ['aa', 'at', 'rep', 'ew']) {
        const rv = ASYM_REVETMENTS[rk];
        bh += `<button type="button" data-op="aim" data-k="asym_rv:${rk}" title="${rv.desc} ($${rv.cost})">Rev:${rk.toUpperCase()} $${rv.cost}</button>`;
      }
      bh += `<button type="button" data-op="pontoon" title="Repair/deploy pontoon bridges">Pontoon</button>`;
    }
    if (b0) {
      bh += `<button type="button" data-op="autoRep" data-bid="${b0.id}" class="${b0.autoRep ? 'on' : ''}" title="Automatically queue replacements when units from this building fall">Auto-Replace: ${b0.autoRep ? 'ON' : 'OFF'}</button>`;
    }
    ASYM_UI.bar.innerHTML = bh;
    ASYM_UI.bar.hidden = !bh;
  }
  if (!ASYM_UI.bar.hidden) {
    const mob = typeof innerWidth === 'number' && innerWidth <= 720;
    const t10b = document.getElementById('t10Bar');
    const t10h = (t10b && !t10b.hidden && t10b.offsetHeight > 0) ? t10b.offsetHeight + 8 : 0;
    const bot = `calc(var(--barh,${mob ? '56px' : '180px'}) + ${(mob ? 12 : 32) + t10h}px + env(safe-area-inset-bottom,0px))`;
    if (ASYM_UI._bot !== bot) { ASYM_UI._bot = bot; ASYM_UI.bar.style.bottom = bot; }
  }
}

setInterval(() => { try { asymUiTick(); } catch (_) {} }, 350);

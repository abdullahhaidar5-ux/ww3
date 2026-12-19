// QA: 4-player online lobby (oasis default, 8 rows, footer layout at 640x360/390x844/1366x768),
// battle launch checks (mapKey, neutral team 4, rivals/vsText, goal banner "3 left", zero errors/warnings),
// and mid-battle Client 1 reload + Rejoin check (no toScreen0/matrixWorldInverse crash, entities & goal synced).
//   PLAYWRIGHT_BROWSERS_PATH=/opt/ms-playwright node orch/qa-mp4-rejoin.mjs
import { startServer as startStatic, launch, toMenu, sleep } from './qa-lib.mjs';
import { startServer as startGameServer, guardContext } from './serverdev.mjs';

const BAD_WARN_RE = /kit prop with broken geometry hidden|Source has been renamed to TextureSource/;
const VP_BASE = { width: 640, height: 360 };

function blockedPeerShim(url) {
  window.WW3_SERVER = url;
  class BlockedPeer {
    constructor() {
      this._h = {};
      this.destroyed = false;
      this.open = false;
      setTimeout(() => this._emit('error', Object.assign(new Error('browser-to-browser blocked (test)'), { type: 'network' })), 50);
    }
    on(t, f) { (this._h[t] = this._h[t] || []).push(f); return this; }
    _emit(t, ...a) { for (const f of (this._h[t] || []).slice()) try { f(...a); } catch (e) {} }
    connect() { return { on() {}, open: false, send() {} }; }
    destroy() { this.destroyed = true; }
    disconnect() {}
    reconnect() {}
  }
  Object.defineProperty(window, 'Peer', { configurable: false, get: () => BlockedPeer, set: () => {} });
  Object.defineProperty(window, 'Trystero', { configurable: false, get: () => undefined, set: () => {} });
}

const SRV = await startGameServer();
console.log('game server ' + SRV.url);
const { server, origin, url } = await startStatic();
const browser = await launch();

const bugs = [];
const pageLogs = {};
const bug = s => { bugs.push(s); console.log('  ✗ ' + s); };
const note = s => console.log('  ' + s);
const allowHosts = [SRV.url, SRV.url.replace('http', 'ws')];

async function mk(tag) {
  const ctx = await browser.newContext({ viewport: { ...VP_BASE }, deviceScaleFactor: 1 });
  await guardContext(ctx, SRV.url);
  const page = await ctx.newPage();
  const log = { pageErrors: [], badWarns: [], otherErrors: [] };
  pageLogs[tag] = log;
  await page.route('**/*', r => {
    const u = r.request().url();
    return u.startsWith(origin) || allowHosts.some(h => u.startsWith(h)) ? r.continue() : r.abort();
  });
  page.on('pageerror', e => {
    const msg = (e.stack || e.message || String(e)).split('\n').slice(0, 3).join(' | ');
    log.pageErrors.push(msg);
  });
  page.on('console', m => {
    const t = m.text();
    if ((m.type() === 'warning' || m.type() === 'error') && BAD_WARN_RE.test(t)) {
      log.badWarns.push(`[${m.type()}] ${t.slice(0, 300)}`);
      return;
    }
    if (m.type() === 'error') {
      if (/ERR_FAILED|net::ERR_|peer|PeerJS|ICE|AudioContext|autoplay|speechSynthesis|GPU stall|WebGL|GL_/i.test(t)) return;
      log.otherErrors.push(t.slice(0, 300));
    }
  });
  page.on('response', r => {
    if (r.url().startsWith(origin) && r.status() >= 400) {
      log.otherErrors.push(`HTTP ${r.status()} ${r.url().slice(origin.length)}`);
    }
  });
  page.on('crash', () => bug(`${tag} page crashed`));
  await ctx.addInitScript(blockedPeerShim, SRV.url);
  await ctx.addInitScript(() => { try { localStorage.setItem('ww3_touchGuide', '1'); } catch (e) {} });
  return { tag, ctx, page, log };
}

async function openMultiplayer(p) {
  const btn = p.page.locator('#mxmenu button, #menu button').filter({ hasText: /^Multiplayer$/i }).first();
  await btn.waitFor({ state: 'visible', timeout: 30000 });
  await btn.scrollIntoViewIfNeeded();
  await btn.click();
}

async function waitMplLobby(p, ms = 30000) {
  await p.page.waitForFunction(() => document.body.classList.contains('mplon') && !!document.querySelector('#mplTable'), null, { timeout: ms, polling: 250 });
}

async function auditHostLobby(hostPage, vp) {
  await hostPage.setViewportSize(vp);
  await sleep(300);
  const res = await hostPage.evaluate(() => {
    const rows = [...document.querySelectorAll('#mplTable tbody tr')];
    const rowCount = rows.length;
    let scrolledOk = false;
    let scrollNote = '';
    if (rowCount === 8) {
      const r8 = rows[7];
      // Walk up to find scrollable container(s) and scroll them to bottom so row 8 is reached
      const scrollers = [];
      for (let el = r8.parentElement; el && el !== document.body; el = el.parentElement) {
        const s = getComputedStyle(el);
        if (/(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1) scrollers.push(el);
      }
      for (const sc of scrollers) sc.scrollTop = sc.scrollHeight;
      r8.scrollIntoView({ block: 'end' });
      const rect8 = r8.getBoundingClientRect();
      // Verify row 8 sits inside every ancestor clipping rect and viewport
      let top = 0, bottom = innerHeight, left = 0, right = innerWidth;
      for (let el = r8.parentElement; el && el !== document.body; el = el.parentElement) {
        const s = getComputedStyle(el);
        if (s.overflowY !== 'visible') {
          const er = el.getBoundingClientRect();
          top = Math.max(top, er.top);
          bottom = Math.min(bottom, er.bottom);
        }
        if (s.overflowX !== 'visible') {
          const er = el.getBoundingClientRect();
          left = Math.max(left, er.left);
          right = Math.min(right, er.right);
        }
      }
      scrolledOk = rect8.height > 0 && rect8.top >= top - 2 && rect8.bottom <= bottom + 2 && rect8.bottom <= innerHeight + 2 && rect8.top >= -2;
      scrollNote = `row8=${Math.round(rect8.top)}..${Math.round(rect8.bottom)} clipY=${Math.round(top)}..${Math.round(bottom)} vp=${innerWidth}x${innerHeight} scrollers=${scrollers.length}`;
    }

    const vis = el => {
      if (!el) return false;
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const visNoFade = el => {
      if (!el) return false;
      const s = getComputedStyle(el);
      if (s.display === 'none' || s.visibility === 'hidden') return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    };
    const playEl = document.querySelector('#mplPlay');
    const lkcdEl = document.querySelector('#mpl .mft .lkcd');
    const mmidEl = document.querySelector('#mpl .mft .mmid');
    const midEl = visNoFade(lkcdEl) ? lkcdEl : mmidEl;
    const midName = visNoFade(lkcdEl) ? '.lkcd' : '.mmid';
    const backEl = document.querySelector('#mplBack');

    const items = [
      ['#mplPlay', playEl],
      [midName, midEl],
      ['#mplBack', backEl],
    ].map(([name, el]) => {
      const ok = name === '.lkcd' ? visNoFade(el) : vis(el);
      if (!ok) return { name, visible: false };
      const r = el.getBoundingClientRect();
      return {
        name,
        visible: true,
        left: +r.left.toFixed(1),
        top: +r.top.toFixed(1),
        right: +r.right.toFixed(1),
        bottom: +r.bottom.toFixed(1),
        width: +r.width.toFixed(1),
        height: +r.height.toFixed(1),
      };
    });

    const overlaps = [];
    const outside = [];
    for (const it of items) {
      if (!it.visible) continue;
      if (it.left < -2 || it.top < -2 || it.right > innerWidth + 2 || it.bottom > innerHeight + 2) {
        outside.push(`${it.name}(${it.left},${it.top},${it.right},${it.bottom} vs ${innerWidth}x${innerHeight})`);
      }
    }
    for (let i = 0; i < items.length; i++) {
      for (let j = i + 1; j < items.length; j++) {
        const a = items[i], b = items[j];
        if (!a.visible || !b.visible) continue;
        const ix = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const iy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (ix > 2 && iy > 2) overlaps.push(`${a.name} x ${b.name} (${ix.toFixed(1)}x${iy.toFixed(1)})`);
      }
    }
    const midInfo = items[1];
    return { rowCount, scrolledOk, scrollNote, items, overlaps, outside, midName, midWidth: midInfo?.visible ? midInfo.width : 0 };
  });

  const tag = `${vp.width}x${vp.height}`;
  note(`lobby audit ${tag}: rows=${res.rowCount} scrollOk=${res.scrolledOk} ${res.scrollNote} mid=${res.midName}:${res.midWidth}px`);
  if (res.rowCount !== 8) bug(`host lobby ${tag}: expected 8 rows in #mplTable tbody, got ${res.rowCount}`);
  if (!res.scrolledOk) bug(`host lobby ${tag}: scrolling did not reach row 8 (${res.scrollNote})`);
  for (const it of res.items) if (!it.visible) bug(`host lobby ${tag}: footer element ${it.name} not visible`);
  if (res.outside.length) bug(`host lobby ${tag}: footer element outside viewport: ${res.outside.join(', ')}`);
  if (res.overlaps.length) bug(`host lobby ${tag}: footer overlap: ${res.overlaps.join(', ')}`);
  if (res.midWidth < 180) bug(`host lobby ${tag}: ${res.midName} width ${res.midWidth}px < 180px`);
}

async function waitGoalCount(p, expected, timeoutMs = 15000) {
  const t0 = Date.now();
  let last = '';
  const want = `${expected} left`;
  while (Date.now() - t0 < timeoutMs) {
    last = await p.page.evaluate(() => {
      if (typeof cqBanner === 'function') cqBanner();
      const b = document.getElementById('cqBn');
      return b ? b.innerText.replace(/\s+/g, ' ').trim() : '';
    });
    if (last.includes(want)) return last;
    await sleep(400);
  }
  return last;
}

const H = await mk('host');
const C1 = await mk('c1');
const C2 = await mk('c2');
const C3 = await mk('c3');
const ALL = [H, C1, C2, C3];

try {
  // Open menus on all 4 pages
  note('opening menu on 4 pages...');
  await Promise.all(ALL.map(p => toMenu(p.page, url)));

  // Host clicks Multiplayer -> #playOnline
  await openMultiplayer(H);
  const po = H.page.locator('#playOnline');
  await po.waitFor({ state: 'visible', timeout: 30000 });
  await H.page.waitForFunction(() => { const b = document.getElementById('playOnline'); return b && !b.disabled; }, null, { timeout: 30000 });
  await po.click();
  await waitMplLobby(H, 40000);
  await sleep(1000);

  // Verify default map is oasis (mx === 8, NOT bm_splitridge / 1 / 2)
  const lobbyMeta = await H.page.evaluate(() => {
    const dd = document.getElementById('mplMapDd');
    const selOpt = dd && dd.selectedIndex >= 0 ? dd.options[dd.selectedIndex].textContent : '';
    const mapTitle = document.querySelector('#mpl .mmap')?.textContent || '';
    const mapSub = document.querySelector('#mpl .mmapn')?.textContent || '';
    const shown = `${mapTitle} | ${mapSub} | ${selOpt}`.replace(/\s+/g, ' ').trim();
    const hdr = (document.querySelector('#mpl .mhd')?.textContent || '').replace(/\s+/g, ' ').trim();
    const mapKey = (typeof setup !== 'undefined' && setup && setup.map) || null;
    const mx = typeof setup !== 'undefined' && setup && typeof MAPS !== 'undefined' && MAPS[setup.map] ? MAPS[setup.map].max : null;
    return { ddVal: dd ? dd.value : null, mapKey, mx, hasOasis: /oasis/i.test(shown), hasSplitRidge: /split\s*ridge|bm_splitridge/i.test(shown), has1of2: /\b1\s*\/\s*2\b/.test(hdr + ' ' + shown), shown, hdr };
  });
  note('host lobby meta: ' + JSON.stringify(lobbyMeta));
  if (lobbyMeta.ddVal !== 'oasis' || lobbyMeta.mapKey !== 'oasis') bug(`host lobby default map expected oasis, got dd=${lobbyMeta.ddVal} setup.map=${lobbyMeta.mapKey}`);
  if (lobbyMeta.mx !== 8) bug(`host lobby expected mx===8, got ${lobbyMeta.mx}`);
  if (!lobbyMeta.hasOasis || lobbyMeta.hasSplitRidge || lobbyMeta.has1of2) bug(`host lobby text wrong: ${lobbyMeta.shown}`);

  // Clients 1, 2, 3 join open game
  for (const c of [C1, C2, C3]) {
    await openMultiplayer(c);
    let joined = false;
    for (let i = 0; i < 45 && !joined; i++) {
      const j = c.page.locator('#games button:not([disabled])').filter({ hasText: /^Join$/i }).first();
      if (await j.count()) {
        await j.scrollIntoViewIfNeeded();
        await j.click();
        joined = true;
        break;
      }
      await sleep(1000);
    }
    if (!joined) {
      const gamesTxt = await c.page.evaluate(() => (document.getElementById('games')?.innerText || '').replace(/\s+/g, ' '));
      bug(`${c.tag}: open game Join button never appeared (45s): ${gamesTxt}`);
      throw new Error('stop');
    }
    await waitMplLobby(c, 40000);
    note(`${c.tag} joined lobby`);
  }

  // Wait until host sees 4 humans in lobby
  await H.page.waitForFunction(() => document.querySelectorAll('#mplTable tbody tr').length === 8 && (typeof NET !== 'undefined' && NET.lobby && NET.lobby.length >= 3), null, { timeout: 20000, polling: 500 }).catch(() => {});

  // Clients 1 and 2 press READY (keep Client 3 unready during layout audit to avoid 5s auto-start race)
  for (const c of [C1, C2]) {
    const rdy = c.page.locator('#mplReady');
    await rdy.waitFor({ state: 'visible', timeout: 20000 });
    await rdy.click();
    note(`${c.tag} pressed READY`);
  }
  await sleep(600);

  // Audit host lobby layout at 640x360, 390x844, 1366x768, then restore to 640x360
  for (const vp of [{ width: 640, height: 360 }, { width: 390, height: 844 }, { width: 1366, height: 768 }]) {
    await auditHostLobby(H.page, vp);
  }
  await H.page.setViewportSize({ ...VP_BASE });
  await sleep(300);

  // Client 3 presses READY
  const rdy3 = C3.page.locator('#mplReady');
  await rdy3.waitFor({ state: 'visible', timeout: 20000 });
  await rdy3.click();
  note('c3 pressed READY');

  // Start match immediately via #mplPlay if countdown hasn't already launched it
  await sleep(600);
  try {
    const lkcdPresent = await H.page.locator('#mpl .mft .lkcd').count();
    if (lkcdPresent) await auditHostLobby(H.page, { ...VP_BASE });
  } catch {}
  try {
    const playBtn = H.page.locator('#mplPlay');
    if (await playBtn.count() && await playBtn.isVisible() && await playBtn.isEnabled()) {
      await playBtn.click();
      note('host clicked #mplPlay');
    } else {
      note('countdown already launched or #mplPlay not clickable');
    }
  } catch {
    note('countdown launched during #mplPlay click');
  }

  async function assertBattlePage(p) {
    const waitBcd = Date.now();
    while (Date.now() - waitBcd < 15000) {
      const hasBcd = await p.page.evaluate(() => Array.isArray(G.bcd) && G.bcd.length >= 4).catch(() => false);
      if (hasBcd) break;
      await sleep(400);
    }
    const info = await p.page.evaluate(() => {
      if (typeof cqBanner === 'function') cqBanner();
      const t4 = G.teams[4];
      const enemy = T => !T.reb && !T.neutral && !T.out && !ally(T.id, ME);
      let exp = null;
      if (Array.isArray(G.bcd)) {
        exp = 0;
        for (let i = 0; i < G.teams.length; i++) {
          const T = G.teams[i];
          if (T && enemy(T)) exp += (G.bcd[i] | 0);
        }
      }
      const bn = document.getElementById('cqBn')?.innerText.replace(/\s+/g, ' ').trim() || '';
      return {
        t: +G.t.toFixed(1),
        mapKey: G.mapKey,
        me: ME,
        mode: MODE,
        teamsLen: G.teams.length,
        t4: t4 ? { neutral: t4.neutral, reb: t4.reb, tm: t4.tm } : null,
        rivalsLen: typeof rivals === 'function' ? rivals().length : -1,
        vs: typeof vsText === 'function' ? vsText() : null,
        bcd: Array.isArray(G.bcd) ? G.bcd : null,
        exp,
        bn,
      };
    });
    const bn = info.exp != null && info.bn.includes(`${info.exp} left`)
      ? info.bn
      : await waitGoalCount(p, info.exp != null ? info.exp : 3, 15000);
    note(`${p.tag} battle: ${JSON.stringify({ ...info, bn: undefined })} | #cqBn="${bn}"`);
    if (info.mapKey !== 'oasis') bug(`${p.tag}: expected G.mapKey==='oasis', got ${info.mapKey}`);
    if (info.teamsLen !== 5) bug(`${p.tag}: expected G.teams.length===5, got ${info.teamsLen}`);
    if (!info.t4 || info.t4.neutral !== true || info.t4.reb !== true || info.t4.tm !== 900) {
      bug(`${p.tag}: expected G.teams[4]={neutral:true,reb:true,tm:900}, got ${JSON.stringify(info.t4)}`);
    }
    if (info.rivalsLen !== 3) bug(`${p.tag}: expected rivals().length===3, got ${info.rivalsLen}`);
    if (info.vs !== '3 rivals') bug(`${p.tag}: expected vsText()==='3 rivals', got ${JSON.stringify(info.vs)}`);
    if (!Array.isArray(info.bcd) || info.exp == null || info.exp < 3) {
      bug(`${p.tag}: expected real enemy building count >=3 from G.bcd, got bcd=${JSON.stringify(info.bcd)} exp=${info.exp}`);
    } else if (info.bcd[4] !== 0) {
      bug(`${p.tag}: expected neutral team 4 bcd===0, got ${info.bcd[4]}`);
    }
    const want = info.exp != null ? info.exp : 3;
    if (!bn.includes(`${want} left`)) bug(`${p.tag}: expected #cqBn to include "${want} left", got "${bn}"`);
    if (p.log.pageErrors.length) bug(`${p.tag}: pageerror(s) before rejoin: ${p.log.pageErrors.join(' || ')}`);
    if (p.log.badWarns.length) bug(`${p.tag}: bad console warning(s) before rejoin: ${p.log.badWarns.join(' || ')}`);
  }

  // Wait for all 4 pages to finish loading (400s timeout, polling every 5s).
  // Once a page has loaded and passed its battle assertions, stop its render loop (keeping network alive on host)
  // so SwiftShader isn't starved by already-verified tabs while the remaining tabs and c1's rejoin load.
  const t0 = Date.now();
  const readyMap = new Map();
  while (Date.now() - t0 < 400000) {
    const states = [];
    for (const p of ALL) {
      if (readyMap.has(p.tag)) { states.push(`${p.tag}:DONE`); continue; }
      const st = await p.page.evaluate(() => ({
        G: !!(typeof G !== 'undefined' && G),
        loading: !!window.LOADING,
        t: typeof G !== 'undefined' && G ? +G.t.toFixed(1) : null,
        map: typeof G !== 'undefined' && G ? G.mapKey : null,
        me: typeof ME !== 'undefined' ? ME : null,
        mode: typeof MODE !== 'undefined' ? MODE : null,
      })).catch(e => ({ err: e.message.slice(0, 60) }));
      const ok = st.G && !st.loading && st.t > 0.3;
      states.push(`${p.tag}:${ok ? 'OK' : 'wait'}(t=${st.t},l=${st.loading ? 1 : 0},m=${st.mode || '-'},me=${st.me ?? '-'})`);
      if (ok) {
        readyMap.set(p.tag, true);
        await assertBattlePage(p);
        await p.page.evaluate((keepNet) => {
          window.__stopLoop = true;
          if (keepNet && !window.__qaNetIv) {
            window.__qaNetIv = setInterval(() => {
              try { if (G && !G.over && MODE === 'client') clientTick(0.1); if (G) netTick(0.1); } catch (e) {}
            }, 250);
          }
        }, p.tag === 'host').catch(() => {});
      }
    }
    console.log(`   [${((Date.now() - t0) / 1000) | 0}s] ${states.join(' | ')}`);
    if (readyMap.size === 4) break;
    await sleep(5000);
  }
  if (readyMap.size !== 4) {
    bug(`not all 4 pages loaded within 400s (ready: ${[...readyMap.keys()].join(',') || 'none'})`);
    throw new Error('stop');
  }

  // Free c2/c3 SwiftShader tabs after verifying all 4 battle pages so c1 rejoin gets full CPU/GPU
  await C2.ctx.close().catch(() => {});
  await C3.ctx.close().catch(() => {});

  // Mid-battle Client 1 reload + Rejoin test (c1 keeps full real WebGL render loop!)
  const c1MeBefore = await C1.page.evaluate(() => ME);
  note(`reloading ${C1.tag} (ME=${c1MeBefore}) for Rejoin test...`);
  await C1.page.reload({ waitUntil: 'load', timeout: 120000 });
  await C1.page.waitForFunction(() => typeof startSingle === 'function', null, { timeout: 60000 });
  await openMultiplayer(C1);

  let rejoinedClick = false;
  for (let i = 0; i < 45 && !rejoinedClick; i++) {
    const rb = C1.page.locator('#games button:not([disabled])').filter({ hasText: /^Rejoin$/i }).first();
    if (await rb.count()) {
      await rb.scrollIntoViewIfNeeded();
      await rb.click();
      rejoinedClick = true;
      note('c1 clicked Rejoin');
      break;
    }
    await sleep(1000);
  }
  if (!rejoinedClick) {
    const gamesTxt = await C1.page.evaluate(() => (document.getElementById('games')?.innerText || '').replace(/\s+/g, ' '));
    bug(`c1 after reload: Rejoin button never appeared in #games (45s): ${gamesTxt}`);
    throw new Error('stop');
  }

  // Wait up to 400s for Client 1 to load back into battle
  const tr = Date.now();
  let c1Back = false;
  while (Date.now() - tr < 400000) {
    const st = await C1.page.evaluate(() => ({
      G: !!(typeof G !== 'undefined' && G),
      loading: !!window.LOADING,
      t: typeof G !== 'undefined' && G ? +G.t.toFixed(1) : null,
      me: typeof ME !== 'undefined' ? ME : null,
      mode: typeof MODE !== 'undefined' ? MODE : null,
    })).catch(e => ({ err: e.message.slice(0, 60) }));
    console.log(`   [rejoin ${((Date.now() - tr) / 1000) | 0}s] c1: ${JSON.stringify(st)}`);
    if (st.G && !st.loading && st.t > 1) { c1Back = true; break; }
    await sleep(5000);
  }
  if (!c1Back) {
    bug('c1 clicked Rejoin but never loaded back into battle within 400s');
    throw new Error('stop');
  }

  // Give Client 1 a couple seconds to render real frames (catches toScreen0/matrixWorldInverse crashes)
  await sleep(2500);
  const c1After = await C1.page.evaluate(() => ({
    t: +G.t.toFixed(1),
    me: ME,
    mapKey: G.mapKey,
    ownEnts: G.ents.filter(e => e.team === ME && !e.dead).length,
    teamsLen: G.teams.length,
    bcd: Array.isArray(G.bcd) ? G.bcd : null,
  }));
  const hostEnemyCount = await H.page.evaluate(me => {
    try { if (G && MODE === 'client') clientTick(0.1); } catch (e) {}
    const enemy = T => !T.reb && !T.neutral && !T.out && !ally(T.id, me);
    if (MODE === 'client' && Array.isArray(G.bcd)) {
      let n = 0;
      for (let i = 0; i < G.teams.length; i++) {
        const T = G.teams[i];
        if (T && enemy(T)) n += (G.bcd[i] | 0);
      }
      return n;
    }
    let n = 0;
    for (const e of G.ents) {
      if (e.isB && !e.dead && e.built >= 1 && e.kind !== 'garrison' && e.team >= 0 && G.teams[e.team] && enemy(G.teams[e.team])) n++;
    }
    return n;
  }, c1After.me);
  const bnAfter = await waitGoalCount(C1, hostEnemyCount, 15000);
  note(`c1 rejoined: ${JSON.stringify(c1After)} | hostEnemyCount=${hostEnemyCount} | #cqBn="${bnAfter}"`);
  if (c1After.ownEnts <= 0) bug(`c1 after rejoin has 0 own live entities (ME=${c1After.me})`);
  if (!bnAfter.includes(`${hostEnemyCount} left`)) bug(`c1 after rejoin: expected #cqBn to include "${hostEnemyCount} left", got "${bnAfter}"`);
  if (c1After.mapKey !== 'oasis') bug(`c1 after rejoin: expected G.mapKey==='oasis', got ${c1After.mapKey}`);
  if (C1.log.pageErrors.length) bug(`c1 pageerror(s) after rejoin: ${C1.log.pageErrors.join(' || ')}`);
  if (C1.log.badWarns.length) bug(`c1 bad console warning(s) after rejoin: ${C1.log.badWarns.join(' || ')}`);
} catch (e) {
  if (e.message !== 'stop') bug('run aborted: ' + (e.stack || e.message).split('\n').slice(0, 2).join(' | '));
} finally {
  await browser.close().catch(() => {});
  server.close();
  SRV.stop();
}

const allPageErrors = [];
const allBadWarns = [];
const allOtherErrors = [];
for (const [tag, log] of Object.entries(pageLogs)) {
  for (const e of log.pageErrors) allPageErrors.push(`[${tag}] ${e}`);
  for (const w of log.badWarns) allBadWarns.push(`[${tag}] ${w}`);
  for (const e of log.otherErrors) allOtherErrors.push(`[${tag}] ${e}`);
}
if (allOtherErrors.length) note('other console/HTTP errors: ' + [...new Set(allOtherErrors)].join(' | '));

if (bugs.length === 0 && allPageErrors.length === 0 && allBadWarns.length === 0) {
  console.log('QA-MP4-REJOIN PASS');
  process.exit(0);
} else {
  console.log('BUGS:\n' + bugs.join('\n'));
  console.log('PAGEERRORS:\n' + [...new Set(allPageErrors)].join('\n'));
  console.log('BAD_WARNS:\n' + [...new Set(allBadWarns)].join('\n'));
  process.exit(1);
}

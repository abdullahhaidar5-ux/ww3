// Input test: does every mouse (and basic touch) control do what it should?
// Serves the repo locally, opens the game in headless Chromium, starts a skirmish, freezes the battle clock and places
// a few test units, then drives the real mouse/keyboard/touch events (Playwright) and checks what happened: the
// selection, the orders sent to the battle (every doAct call is recorded), the rally point, the camera.
//
//   node orch/controls.mjs            # desktop: Standard scheme (default) + mouse lock + Generals scheme; phone: basic taps
//   node orch/controls.mjs --no-lock  # skip the machine-wide browser lock (see browserlock.mjs)
//
// Screenshots go to orch/out/controls-*.png. Never talks to the live game servers (guardContext + page.route).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { acquireBrowserLock } from './browserlock.mjs';
import { guardContext } from './serverdev.mjs';
import { enterExitChecks } from './enterexit.mjs';
import { stanceChecks } from './stances.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'orch', 'out');
fs.mkdirSync(OUT, { recursive: true });

async function loadPlaywright() {
  try { return await import('playwright'); } catch {}
  const req = createRequire(import.meta.url);
  for (const p of ['/opt/npm-tools/node_modules/playwright', '/home/claude/.npm-global/lib/node_modules/playwright']) {
    try { return req(p); } catch {}
  }
  throw new Error('playwright not found (npm i -g playwright, then npx playwright install chromium)');
}
function findChromium() {
  const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers';
  try {
    for (const d of fs.readdirSync(base).filter(d => d.startsWith('chromium-')).sort().reverse()) {
      const exe = path.join(base, d, 'chrome-linux64', 'chrome');
      if (fs.existsSync(exe)) return exe;
    }
  } catch {}
  return undefined;
}

await acquireBrowserLock();
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
  '.mp3': 'audio/mpeg', '.gz': 'application/gzip', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

const results = [], errors = [];
const check = (name, ok, info = '') => { results.push({ name, ok: !!ok }); console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${name}${ok || !info ? '' : '  — ' + info}`); };
const { chromium } = await loadPlaywright();
const browser = await chromium.launch({ executablePath: findChromium(),
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });

async function openGame(ctxOpts, saved) {
  const ctx = await browser.newContext(ctxOpts);
  await guardContext(ctx);
  if (saved) await ctx.addInitScript(s => { try { if (!sessionStorage.getItem('__saved')) { localStorage.setItem('ww3_settings', JSON.stringify(s)); sessionStorage.setItem('__saved', '1'); } } catch (e) {} }, saved);
  // the phone's first-time touch guide (a card near the top) is tested in orch/touch.mjs; here it would cover test units
  await ctx.addInitScript(() => { try { localStorage.setItem('ww3_touchGuide', '1'); } catch (e) {} });
  const page = await ctx.newPage();
  await page.route('**/*', r => r.request().url().startsWith(ORIGIN) ? r.continue() : r.abort());
  page.on('pageerror', e => errors.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
  page.on('console', m => {
    if (m.type() !== 'error') return;
    const t = m.text();
    if (!/ERR_FAILED|net::|Failed to load resource|peer|PeerJS|WebSocket|ICE|AudioContext|autoplay|speechSynthesis/i.test(t)) errors.push('console error: ' + t.slice(0, 300));
  });
  await page.goto(ORIGIN + '/index.html', { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof startSingle === 'function', null, { timeout: 60000 });
  await page.evaluate(() => { setup.n = 1; try { initAudio(); } catch (e) {} startSingle(); });
  await page.waitForFunction(() => G && !window.LOADING, null, { timeout: 600000, polling: 250 });
  // Freeze the battle (drawing and input keep running), place the test units, record every order sent to the battle.
  await page.evaluate(() => {
    G.paused = true; SET.edge = 0;
    window.__acts = []; const o = doAct; doAct = function (a) { __acts.push(JSON.parse(JSON.stringify(a))); return o(a); };
    const hq = G.ents.find(b => b.team === ME && b.kind === 'hq'), eq = G.ents.find(b => b.team !== ME && b.kind === 'hq');
    // a patch of open, passable ground between the two bases
    const ok = (x, y) => x > 60 && y > 60 && x < MAPW - 60 && y < MAPH - 60 && passXY('ground', x, y) && fieldAt({ x, y }) < 0 && oilAt({ x, y }, true) < 0 && !civAtXYAny(x, y);
    let P = null;
    for (let f = .18; f < .6 && !P; f += .02) for (let s = -1; s <= 1 && !P; s += .5) {
      const x = hq.x + (eq.x - hq.x) * f + (eq.y - hq.y) * .08 * s, y = hq.y + (eq.y - hq.y) * f - (eq.x - hq.x) * .08 * s;
      let good = true; for (let dx = -200; dx <= 200 && good; dx += 25) for (let dy = -200; dy <= 200 && good; dy += 25) if (!ok(x + dx, y + dy)) good = false;
      if (good) P = { x, y };
    }
    if (!P) P = { x: hq.x + (eq.x - hq.x) * .3, y: hq.y + (eq.y - hq.y) * .3 };
    window.__P = P;
    window.__U = [addUnit(ME, 'inf', P.x - 70, P.y), addUnit(ME, 'inf', P.x, P.y), addUnit(ME, 'inf', P.x + 70, P.y)].map(u => u.id);
    const e = addUnit(1, 'tank', P.x, P.y - 130); e.vis = true; e.hid = false; for (const v of G.ents) if (v.team === 1 && !v.isB) v.vis = true;
    window.__E = e.id; window.__HQ = hq.id;
    G.sel = []; updateUI();
  });
  return { ctx, page };
}

// screen (page) coordinates of a unit, a world point, and the camera
async function view(page, at) {
  return page.evaluate(async (at) => {
    const P = window.__P, c = at === 'hq' ? G.byId.get(window.__HQ) : P;
    camTarget(); cam.td = cam.dist = 520; centerOn(c.x, c.y + (at === 'hq' ? 0 : -40), true); renderFrame(0.016);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); renderFrame(0.016);
    const R = cv.getBoundingClientRect();
    const sc = e => { const p = toScreen(e.x, unitH(e) + entHeightMid(e) * .6, e.y); return { x: R.left + p.x, y: R.top + p.y }; };
    const free = (wx, wy) => { const p = toScreen(wx, groundH(wx, wy), wy); const x = R.left + p.x, y = R.top + p.y;
      const el = document.elementFromPoint(x, y), pk = pickAt(p.x, p.y, false); return { x, y, ok: el === cv && !pk, el: el && (el.id || el.tagName), pk: pk && pk.kind }; };
    const out = { U: window.__U.map(id => sc(G.byId.get(id))), E: sc(G.byId.get(window.__E)), HQ: sc(G.byId.get(window.__HQ)),
      ground: [], line: null, hqGround: null, onScreen: true };
    // open ground on screen (not under the command bar or a unit), nearest to the test units first; the layout differs
    // between screens and machines, so search instead of using fixed spots
    const cand = [];
    for (let dy = -220; dy <= 220; dy += 40) for (let dx = -240; dx <= 240; dx += 60) if (Math.abs(dy) >= 60 || Math.abs(dx) > 150) cand.push([dx, dy]);
    cand.sort((a, b) => Math.hypot(a[0], a[1] * 1.3) - Math.hypot(b[0], b[1] * 1.3));
    for (const [dx, dy] of cand) { const f = free(P.x + dx, P.y + dy); if (f.ok && out.ground.every(q => Math.hypot(q.x - f.x, q.y - f.y) > 40)) out.ground.push(f); if (out.ground.length >= 4) break; }
    for (const dy of [60, -60, 100, -100, 140, 180, -180]) { const a = free(P.x - 160, P.y + dy), b = free(P.x + 160, P.y + dy); if (a.ok && b.ok) { out.line = [a, b]; break; } }
    const hq = G.byId.get(window.__HQ); for (const fr of [.35, .25, .18, .12, .08]) { out.hqGround = free(hq.x + (P.x - hq.x) * fr, hq.y + (P.y - hq.y) * fr); if (out.hqGround.ok) break; }
    for (const p of [...out.U, out.E]) if (document.elementFromPoint(p.x, p.y) !== cv) out.onScreen = false;
    return out;
  }, at);
}
const sel = page => page.evaluate(() => G.sel.filter(e => !e.dead).map(e => e.id).sort((a, b) => a - b));
const acts = page => page.evaluate(() => { const a = window.__acts; window.__acts = []; return a; });
const clear = page => page.evaluate(() => { G.sel = []; G.amove = G.defm = false; G.place = G.aim = null; window.__acts = []; updateUI(); });


// Cancel button / Backspace (Abdullah 2026-10-31): queue item, unfinished building, placement.
async function cancelChecks(page, { mode, ck }) {
  const press = async sel => { if (mode === 'touch') { await page.evaluate(() => { TC.stripK = null; tcStrip(true); }); const b = await page.$(sel); const r = await b.boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); } else await page.$eval(sel, el => el.click()); await wait(150); };
  const btn = mode === 'touch' ? '#tstrip button[data-k="cn"]' : '#info .cnBtn';
  await page.evaluate(() => { try { MLOCK.broken = true; mlockOff(); } catch (e) {} G.place = G.aim = null; window.__acts = [];
    const T = G.teams[ME]; T.credits = 5000; let b = G.ents.find(e => e.team === ME && e.isB && e.kind === 'barracks' && e.built >= 1);
    if (!b) { const h = G.byId.get(window.__HQ); b = addBld(ME, 'barracks', h.x + 150, h.y + 150, true); }
    b.q = []; enqueue(ME, 'inf', b.id); enqueue(ME, 'inf', b.id); window.__CB = b.id;   /* every production building has its own queue */
    window.__C0 = T.credits; G.sel = [b]; updateUI(); });
  await wait(300);
  if (mode === 'touch') await page.evaluate(() => { TC.stripK = null; tcStrip(true); });
  if (mode === 'touch') {
    ck(mode + ' Cancel is enabled with a queued building selected', !!(await page.$(btn)), JSON.stringify(await page.evaluate(() => ({ ui: TOUCHUI, t: TC.touch, ci: cancelInfo(), st: document.getElementById('tstrip') && document.getElementById('tstrip').className, hid: document.getElementById('tstrip') && document.getElementById('tstrip').hidden, menu: document.getElementById('menu').hidden, load: !!window.LOADING }))));
    await press(btn);
  } else {
    // Generals: a building's queue is cancelled by RIGHT-clicking a queued icon (CLAUDE.md Controls; the ✕ Cancel button is for Construction Vehicles only, Abdullah 2026-11-14 21:05)
    const q = await page.evaluate(() => { pqRender(true); const el = document.querySelector('#pq .pqs:not(.e)'); if (!el) return false; el.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, button: 2 })); return true; });
    ck(mode + ' a queued building shows its queue icons (right-click one cancels it)', q);
    await wait(150);
  }
  let r = await page.evaluate(() => ({ n: (G.byId.get(window.__CB).q || []).length, c: G.teams[ME].credits, c0: window.__C0 }));
  ck(mode + ' Cancel removes the last queued unit and refunds it', r.n === 1 && r.c > r.c0, JSON.stringify(r));
  if (mode !== 'touch') {
    await page.keyboard.press('Backspace'); await wait(100);
    r = await page.evaluate(() => ({ n: (G.byId.get(window.__CB).q || []).length }));
    ck('Backspace cancels too', r.n === 0, JSON.stringify(r));
  }
  // a builder constructing a building
  await page.evaluate(() => { const T = G.teams[ME], h = G.byId.get(window.__HQ); const d = addUnit(ME, 'dozer', h.x + 60, h.y + 60);
    const b = addBld(ME, 'barracks', h.x - 160, h.y + 160, false); T.credits -= bstats(T.fac, 'barracks').cost; d.order = { type: 'build', target: b };
    window.__CB = b.id; window.__C0 = T.credits; G.sel = [d]; updateUI(); window.__acts = []; });
  await wait(300);
  await press(btn);
  r = await page.evaluate(() => { const b = G.byId.get(window.__CB); return { gone: !b || b.dead, c: G.teams[ME].credits, c0: window.__C0 }; });
  ck(mode + ' Cancel on a constructing builder removes the building and refunds it', r.gone && r.c > r.c0, JSON.stringify(r));
  // placement
  await page.evaluate(() => { const d = G.ents.find(e => e.kind === 'dozer' && e.team === ME && !e.dead); G.sel = d ? [d] : []; G.place = 'barracks'; updateUI(); });   /* placing needs a Construction Vehicle selected */
  await wait(300);
  if (mode === 'touch') { await page.evaluate(() => { TC.stripK = null; tcStrip(true); }); await press('#tstrip button[data-k="no"]'); }
  else await press(btn);
  ck(mode + ' Cancel exits placement', await page.evaluate(() => !G.place));
  await page.evaluate(() => { G.sel = []; updateUI(); });
}
async function powerChecks(page, { mode, ck, tap }) {
  const click = async (x, y) => tap ? tap(x, y) : page.mouse.click(x, y);
  await page.evaluate(() => { try { MLOCK.broken = true; mlockOff(); if (MLOCK.on) { MLOCK.on = false; VCUR.hidden = true; document.body.classList.remove('mlock'); } } catch (e) {} });
  await page.evaluate(() => { const T = G.teams[ME]; T.pw.barrage = { lv: 1, cd: 0 }; T.pw.sanc = { lv: 1, cd: 0 }; G.sel = []; G.place = G.aim = null; window.__acts = []; updateUI(); });
  const pw = a => a.filter(x => x.t === 'pow').map(x => x.k);
  const btn = k => page.evaluate(k => { const b = document.querySelector('#qpow button[data-pow="' + k + '"]'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, k);
  const bb = await btn('barrage'), bs = await btn('sanc');
  ck(mode + ' power buttons on the bar', !!bb && !!bs);
  if (!bb || !bs) return;
  await click(bs.x, bs.y); ck(mode + ' no-target power fires on one click', pw(await acts(page)).includes('sanc'));
  /* the right-edge column shows READY powers only (Abdullah 2026-11-21 13:03): a used power leaves it while it recharges and comes back when ready */
  { const r = await page.evaluate(() => { G.teams[ME].pw.sanc.cd = 30; QPSIG = ''; updateUI(); const gone = !document.querySelector('#qpow button[data-pow="sanc"]'); G.teams[ME].pw.sanc.cd = 0; QPSIG = ''; updateUI(); const back = !!document.querySelector('#qpow button[data-pow="sanc"]'); return [gone, back]; });
    ck(mode + ' used power leaves the ready column and returns when recharged', r[0] && r[1], JSON.stringify(r)); }
  await page.waitForTimeout(600); await page.evaluate(() => updateUI());
  const bb2 = await btn('barrage'); await click(bb2.x, bb2.y); ck(mode + ' targeted power arms on button click', await page.evaluate(() => G.aim === 'barrage'), await page.evaluate(() => JSON.stringify({ aim: G.aim, pw: G.teams[ME].pw.barrage, paused: G.paused, el: document.elementFromPoint(innerWidth/2, 60)?.outerHTML.slice(0, 80) })));
  const vp = await page.evaluate(() => { for (let y = innerHeight * .5; y < innerHeight * .9; y += 20) for (let x = innerWidth * .3; x < innerWidth * .7; x += 20) { if (document.elementFromPoint(x, y) === cv && screenToWorld(x, y)) return { width: x * 2, height: y / 0.6 }; } return { width: innerWidth, height: innerHeight }; });
  if (tap) await click(vp.width / 2, vp.height * 0.6); else await page.mouse.click(vp.width / 2, vp.height * 0.6, { button: 'right' });   // powers deploy on RIGHT-click (tap on touch), left-click cancels
  { const ac = await acts(page); ck(mode + ' targeted power fires after one map ' + (tap ? 'tap' : 'right-click'), pw(ac).includes('barrage') && await page.evaluate(() => !G.aim), JSON.stringify([ac, vp, await page.evaluate(() => [JSON.stringify(window.__pd), MLOCK.on, LASTPT, G.aim, G.place, G.over, mouse.x, mouse.y, !!screenToWorld(mouse.x, mouse.y)])])); }
  if (!tap) {
    await page.evaluate(() => { G.teams[ME].pw.barrage.cd = 0; updateUI(); window.__acts = []; });
    await page.keyboard.press('b'); await page.mouse.click(vp.width / 2, vp.height * 0.6, { button: 'right' });
    ck(mode + ' hotkey + one right-click fires', pw(await acts(page)).includes('barrage'));
    await page.evaluate(() => { G.teams[ME].pw.barrage.cd = 0; updateUI(); });
    await page.keyboard.press('b'); const armed = await page.evaluate(() => { G.paused = false; return G.aim === 'barrage'; }); await page.keyboard.press('Escape');
    ck(mode + ' Esc cancels the armed power', armed && await page.evaluate(() => !G.aim));
  } else {
    await page.evaluate(() => { G.teams[ME].pw.barrage.cd = 0; updateUI(); }); const b2 = await btn('barrage'); await click(b2.x, b2.y);
    await page.evaluate(() => { G.aim = null; updateUI(); }); ck(mode + ' cancel clears the armed power', await page.evaluate(() => !G.aim));
  }
  await clear(page);
}

const wait = ms => new Promise(r => setTimeout(r, ms));
async function rdrag(page, a, b, holdMs = 0) {
  await page.mouse.move(a.x, a.y); await page.mouse.down({ button: 'right' });
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 4 }); await page.mouse.move(b.x, b.y, { steps: 4 });
  if (holdMs) await wait(holdMs);
  await page.mouse.up({ button: 'right' });
}
const sameIds = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

const t0 = Date.now();
try {
  /* ================= desktop mouse ================= */
  console.log('desktop (1600×900, mouse)');
  // a player who saved the old Generals default before 2026-10-29: moved to the new Standard scheme once
  const { page } = await openGame({ viewport: { width: 1600, height: 900 } },
    { mLG: 'move', mRC: 'cancel', mRDU: 'line', mRDN: 'scroll', mAK: 'a', mRS: 100, mCur: 1, mPing: 1 });
  const scheme = await page.evaluate(() => ({ pre: mPreset(), mAK: SET.mAK, saved: JSON.parse(localStorage.getItem('ww3_settings') || '{}'), hint: $('hint').textContent }));
  check('default mouse scheme is Standard (right-click orders/attacks/powers + hold right-click & drag lines up units)', scheme.pre === 'std' && scheme.saved.mRC === 'order' && scheme.saved.mRDU === 'line' && scheme.saved.mRDN === 'scroll' && scheme.saved.ctl4 === 1, JSON.stringify(scheme).slice(0, 220));
  check('on-screen hint: left selects/builds, right orders/attacks/powers/rallies, hold right-click & drag lines up units, F then right-click attack-move', /Left-click or drag: select/.test(scheme.hint) && /Right-click: move \/ attack/.test(scheme.hint) && /Hold right-click & drag: line up units/.test(scheme.hint) && /F then right-click: attack-move/.test(scheme.hint), scheme.hint.slice(0, 220));
  { const txt = await page.evaluate(() => [...document.querySelectorAll('#hint,#settings,#side,#info')].map(e => e.textContent).join(' '));
    check('no text says A attack-moves or S stops', !/\bA\b[^·]{0,12}(then click|attack-move)|\bS: stop|Attack \(A\)/.test(txt), (txt.match(/.{30}\bA\b.{30}/) || [''])[0]); }
  let V = await view(page);
  check('test units are on screen', V.onScreen, JSON.stringify(V.U));
  const g = V.ground;
  check('open ground to click on', g.length >= 3 && V.line, JSON.stringify(V.ground));
  const [A, B, C] = await page.evaluate(() => window.__U.slice().sort((a, b) => a - b));
  const E = await page.evaluate(() => window.__E);
  const setSel = ids => page.evaluate(ids => { G.sel = ids.map(i => G.byId.get(i)); updateUI(); window.__acts = []; }, ids);
  let a, s;

  console.log(' Standard scheme (default)');
  await clear(page);
  // After an order the units deselect (Abdullah 2026-10-30 20:54); Shift keeps them; Settings toggle mKeep keeps them
  await page.evaluate(() => { SET.mKeep = 0; });
  await setSel([A, B]);
  await page.mouse.click(g[1].x, g[1].y, { button: 'right' });
  a = await acts(page);
  check('right-click move gives the order', a.some(x => x.t === 'go'), JSON.stringify(a));
  check('…and the selection is empty afterwards', (await sel(page)).length === 0, JSON.stringify(await sel(page)));
  await setSel([A, B]);
  await page.keyboard.down('Shift'); await page.mouse.click(g[2].x, g[2].y, { button: 'right' }); await page.keyboard.up('Shift');
  a = await acts(page);
  check('Shift+right-click keeps the selection', a.some(x => x.t === 'go') && sameIds(await sel(page), [A, B]), JSON.stringify({ a, s: await sel(page) }));
  await page.evaluate(() => { SET.mKeep = 1; });
  await setSel([A, B]);
  await page.mouse.click(g[1].x, g[1].y, { button: 'right' });
  a = await acts(page);
  check('with "Keep units selected" on, the selection stays', a.some(x => x.t === 'go') && sameIds(await sel(page), [A, B]), JSON.stringify({ a, s: await sel(page) }));
  // (SET.mKeep stays on below: the older checks chain several orders on one selection)
  await clear(page);
  await page.mouse.click(V.U[0].x, V.U[0].y);
  check('left-click own unit selects it', sameIds(await sel(page), [A]), JSON.stringify(await sel(page)));
  await page.keyboard.down('Shift'); await page.mouse.click(V.U[1].x, V.U[1].y); await page.keyboard.up('Shift');
  check('Shift+click adds to the selection', sameIds(await sel(page), [A, B]), JSON.stringify(await sel(page)));
  await acts(page);
  await page.mouse.click(g[0].x, g[0].y, { button: 'right' });
  a = await acts(page);
  check('right-click ground = move order', a.some(x => x.t === 'go' && x.mode === 'move' && sameIds(x.ids.slice().sort((p, q) => p - q), [A, B])), JSON.stringify(a));
  check('…and keeps the selection', sameIds(await sel(page), [A, B]));
  await page.mouse.click(V.E.x, V.E.y, { button: 'right' });
  a = await acts(page);
  check('right-click enemy = attack order', a.some(x => x.t === 'atk' && x.tid === E), JSON.stringify(a));
  await page.mouse.click(V.E.x, V.E.y);
  a = await acts(page);
  check('left-click enemy selects it (no order)', !a.length && sameIds(await sel(page), [E]), JSON.stringify({ a, s: await sel(page) }));
  await setSel([A, B]);
  await page.mouse.click(g[0].x, g[0].y);
  a = await acts(page);
  check('left-click empty ground deselects (no order)', (await sel(page)).length === 0 && !a.length, JSON.stringify(a));
  await page.mouse.dblclick(V.U[0].x, V.U[0].y);
  s = await sel(page);
  check('double-click selects every unit of that type on screen', [A, B, C].every(id => s.includes(id)), JSON.stringify(s));
  await clear(page);
  { const xs = [V.U[0].x, V.U[1].x], ys = [V.U[0].y, V.U[1].y];
    await page.mouse.move(Math.min(...xs) - 25, Math.min(...ys) - 25); await page.mouse.down();
    await page.mouse.move(Math.max(...xs) + 25, Math.max(...ys) + 25, { steps: 6 }); await page.mouse.up(); }
  s = await sel(page);
  check('left-drag draws a selection box', s.includes(A) && s.includes(B) && !s.includes(C), JSON.stringify(s));
  // F + right-click = attack-move; left-click cancels; A does nothing
  await setSel([A, B]);
  await page.keyboard.press('a');
  a = await acts(page);
  check('A does nothing (no attack-move, no order)', await page.evaluate(() => !G.amove) && !a.length, JSON.stringify(a));
  await page.keyboard.press('f');
  check('F arms attack-move', await page.evaluate(() => G.amove === true));
  await page.mouse.click(g[1].x, g[1].y);
  a = await acts(page);
  check('F then left-click ground cancels attack-move (no order)', !a.length && await page.evaluate(() => !G.amove), JSON.stringify(a));
  check('…selection kept after the cancel', sameIds(await sel(page), [A, B]));
  await page.keyboard.press('f');
  await page.mouse.click(g[2].x, g[2].y, { button: 'right' });
  a = await acts(page);
  check('F then right-click ground = attack-move order', a.some(x => x.t === 'go' && x.mode === 'amove'), JSON.stringify(a));
  // Ctrl / Alt / G / X
  await page.keyboard.down('Control'); await page.mouse.click(V.E.x, V.E.y); await page.keyboard.up('Control');
  a = await acts(page);
  check('Ctrl+left-click does not attack in Standard scheme', !a.some(x => x.t === 'atk'), JSON.stringify(a));
  await setSel([A, B]);
  await page.keyboard.down('Control'); await page.mouse.click(V.E.x, V.E.y, { button: 'right' }); await page.mouse.click(g[1].x, g[1].y, { button: 'right' }); await page.keyboard.up('Control');
  a = await acts(page);
  check('Ctrl+right-click enemy = force-fire on it', a.some(x => x.t === 'atk' && x.tid === E), JSON.stringify(a));
  check('Ctrl+right-click empty ground does not move the units', !a.some(x => x.t === 'go'), JSON.stringify(a));
  check('…selection kept after Ctrl+right-click', sameIds(await sel(page), [A, B]));
  await page.keyboard.down('Alt'); await page.mouse.click(g[0].x, g[0].y, { button: 'right' }); await page.keyboard.up('Alt');
  a = await acts(page);
  check('Alt+right-click = waypoint (queued move)', a.some(x => x.t === 'go' && x.q === 1), JSON.stringify(a));
  await page.keyboard.press('g');
  check('G arms guard', await page.evaluate(() => G.defm === true));
  await page.mouse.click(g[1].x, g[1].y);
  a = await acts(page);
  check('G then left-click cancels guard (no order)', !a.length && await page.evaluate(() => !G.defm), JSON.stringify(a));
  await page.keyboard.press('g');
  await page.mouse.click(g[2].x, g[2].y, { button: 'right' });
  a = await acts(page);
  check('G then right-click ground = guard-area order', a.some(x => x.t === 'def'), JSON.stringify(a));
  { // T = Type: every own unit of the selected type(s) on the whole map; nothing selected = all own combat units
    const r = await page.evaluate(([A]) => { const u = G.byId.get(A), far = addUnit(u.team, u.kind, 90, 90); G.sel = [u]; return { id: far.id, kind: u.kind }; }, [A]);
    await page.keyboard.press('t');
    check('T selects ALL own units of the same type on the whole map (even off screen)', await page.evaluate(([id, k]) => G.sel.some(u => u.id === id) && G.sel.every(u => u.kind === k && u.team === ME), [r.id, r.kind]));
    await page.evaluate(() => { G.sel = []; });
    await page.keyboard.press('t');
    check('T with nothing selected selects all own combat units', await page.evaluate(() => G.sel.length > 0 && G.sel.every(u => !u.isB && u.team === ME && !['harv', 'hacker', 'dozer'].includes(u.kind))));
    await page.evaluate(([A, B]) => { G.sel = [G.byId.get(A), G.byId.get(B)].filter(Boolean); updateUI(); }, [A, B]);
    // the Type / Resupply / stance buttons were removed from the orders row (Abdullah 2026-11-14 19:18); the T hotkey stays
    check('orders row has no Same type button any more (T hotkey only)', await page.evaluate(() => ![...document.querySelectorAll('.cmdrow button')].some(b => /type \(T\)/i.test(b.getAttribute('aria-label') || b.textContent))));
  }
  await page.keyboard.press('x');
  a = await acts(page);
  check('X stops the selected units', a.some(x => x.t === 'stop'), JSON.stringify(a));
  // placing needs a Construction Vehicle selected (without one the placement is dropped and right-click is a plain move)
  await page.evaluate(() => { const h = G.byId.get(window.__HQ) || G.ents.find(e => e.team === ME && e.isB); const d = G.ents.find(e => e.kind === 'dozer' && e.team === ME && !e.dead) || addUnit(ME, 'dozer', h.x + 60, h.y + 60); G.sel = [d]; G.place = 'barracks'; updateUI(); window.__acts = []; });
  await page.mouse.click(g[0].x, g[0].y, { button: 'right' });
  a = await acts(page);
  check('right-click cancels building placement (no order)', await page.evaluate(() => !G.place) && !a.length, JSON.stringify(a));
  // Default right-drag: with units selected lines them up; with nothing selected rapid-scrolls camera
  V = await view(page);
  await setSel([A, B, C]);
  await page.mouse.move(V.line[0].x, V.line[0].y); await page.mouse.down({ button: 'right' });
  await page.mouse.move((V.line[0].x + V.line[1].x) / 2, V.line[0].y + 4, { steps: 4 }); await page.mouse.move(V.line[1].x, V.line[1].y, { steps: 4 });
  await page.evaluate(() => renderFrame(0.016)); await wait(200);
  try { await page.screenshot({ path: path.join(OUT, 'controls-line.png'), timeout: 120000 }); } catch (e) { console.log('  (screenshot skipped: ' + String(e.message).split('\n')[0] + ')'); }
  await page.mouse.up({ button: 'right' });
  a = await acts(page);
  check('right-drag with units selected lines units up', a.some(x => x.t === 'line' && x.ids.length === 3), JSON.stringify(a));
  check('…selection kept after the line order', (await sel(page)).length === 3);
  await clear(page);
  { const c0 = await page.evaluate(() => { camTarget(); return { x: cam.tx, y: cam.ty }; });
    await page.mouse.move(700, 380); await page.mouse.down({ button: 'right' });
    await page.mouse.move(960, 380, { steps: 4 });
    await page.evaluate(() => { for (let i = 0; i < 15; i++) scroll(1 / 30); });
    await page.mouse.up({ button: 'right' });
    const c1 = await page.evaluate(() => ({ x: cam.tx, y: cam.ty }));
    a = await acts(page);
    check('right-drag with nothing selected rapid-scrolls the camera', Math.hypot(c1.x - c0.x, c1.y - c0.y) > 20 && !a.length && !(await sel(page)).length, JSON.stringify({ c0, c1, a })); }
  // Optional Rapid scroll setting in Settings > Mouse still works when selected
  await page.evaluate(() => { SET.mRDU = 'scroll'; });
  await setSel([A, B, C]);
  { const c0 = await page.evaluate(() => { camTarget(); return { x: cam.tx, y: cam.ty }; });
    await page.mouse.move(700, 380); await page.mouse.down({ button: 'right' });
    await page.mouse.move(960, 380, { steps: 4 });
    await page.evaluate(() => { for (let i = 0; i < 15; i++) scroll(1 / 30); });
    await page.mouse.up({ button: 'right' });
    const c1 = await page.evaluate(() => ({ x: cam.tx, y: cam.ty }));
    a = await acts(page);
    check('optional Settings > Mouse rapid-scroll right-drag with units selected still works', Math.hypot(c1.x - c0.x, c1.y - c0.y) > 20 && !a.length && (await sel(page)).length === 3, JSON.stringify({ c0, c1, a })); }
  await page.evaluate(() => { SET.mRDU = 'line'; });
  // rally point (Generals Alternative: right-click sets rally & keeps building selected; left-click empty ground deselects)
  V = await view(page, 'hq');
  await clear(page);
  const hqId = await page.evaluate(() => window.__HQ);
  await page.mouse.click(V.HQ.x, V.HQ.y);
  check('left-click own building selects it', sameIds(await sel(page), [hqId]), JSON.stringify(await sel(page)));
  check('rally-point ground is clickable', V.hqGround.ok, JSON.stringify(V.hqGround));
  await page.mouse.click(V.hqGround.x, V.hqGround.y, { button: 'right' });
  a = await acts(page);
  check('right-click ground with a production building selected sets its rally point', a.some(x => x.t === 'rally'), JSON.stringify(a));
  check('…and keeps the building selected', sameIds(await sel(page), [hqId]), JSON.stringify(await sel(page)));
  await page.mouse.click(V.hqGround.x, V.hqGround.y);
  check('left-click empty ground deselects the building', (await sel(page)).length === 0, JSON.stringify(await sel(page)));

  /* ---- mouse kept inside the game window (Pointer Lock) ---- */
  console.log(' mouse kept inside the game window');
  V = await view(page);
  await clear(page);
  // Headless Chromium has no real pointer lock, so the browser side is stood in for: requestPointerLock / exitPointerLock
  // flip document.pointerLockElement and fire pointerlockchange. Playwright's mouse sends real (trusted) events with
  // movementX/Y, which drive the game's own cursor exactly as under a real lock. (Under automation the game only asks for
  // the lock when __mlockTest is set.)
  await page.evaluate(() => { let L = null; window.__lockReq = 0; window.__mlockTest = true;
    Object.defineProperty(Document.prototype, 'pointerLockElement', { configurable: true, get() { return L; } });
    HTMLCanvasElement.prototype.requestPointerLock = function () { __lockReq++; L = this; setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0); return Promise.resolve(); };
    Document.prototype.exitPointerLock = function () { if (!L) return; L = null; setTimeout(() => document.dispatchEvent(new Event('pointerlockchange')), 0); }; });
  const lk = () => page.evaluate(() => ({ on: MLOCK.on, x: MLOCK.x, y: MLOCK.y, req: __lockReq, vis: !$('vcur').hidden, img: !!$('vcur').style.backgroundImage, el: !!document.pointerLockElement }));
  await page.mouse.click(V.U[0].x, V.U[0].y); await wait(150);
  let L = await lk();
  check('lock: a click on the battlefield locks the mouse (and still selects)', L.req === 1 && L.on && L.el && sameIds(await sel(page), [A]), JSON.stringify(L));
  check('lock: the game draws its own cursor', L.vis && L.img, JSON.stringify(L));
  await page.mouse.move(V.U[0].x + 60, V.U[0].y + 30, { steps: 3 }); L = await lk();
  check('lock: the game cursor follows the mouse movement', Math.abs(L.x - (V.U[0].x + 60)) < 2 && Math.abs(L.y - (V.U[0].y + 30)) < 2, JSON.stringify(L));
  await page.mouse.click(g[0].x, g[0].y, { button: 'right' }); a = await acts(page);
  check('lock: right-click ground still gives a move order', a.some(x => x.t === 'go' && x.mode === 'move'), JSON.stringify(a));
  // pushed past the left edge: the cursor stops at the edge and the camera scrolls
  await page.evaluate(() => { SET.edge = 1; });
  const cx0 = await page.evaluate(() => cam.tx);
  // (the test mouse can't leave the page, so the game cursor is first put 5 px from the edge, then the mouse moves 60 px left)
  await page.mouse.move(400, 450, { steps: 2 }); await page.evaluate(() => { MLOCK.x = 5; MLOCK.y = 450; });
  await page.mouse.move(340, 450, { steps: 3 }); await wait(700);
  // the camera now speeds up gently (controlsfeel camGlide), and slow CI renders few frames (dt is capped at 0.05 s): give it up to 3 s more
  for (let i = 0; i < 15 && (await page.evaluate(() => cam.tx)) > cx0 - 20; i++) await wait(200);
  L = await lk(); const cx1 = await page.evaluate(() => cam.tx);
  check('lock: the cursor stays inside the window at the edge', L.x === 0 && L.on, JSON.stringify(L));
  check('lock: edge scrolling works at the window edge', cx1 < cx0 - 20, JSON.stringify({ cx0, cx1 }));
  await page.mouse.move(800, 450); await page.evaluate(() => { SET.edge = 0; MLOCK.x = 800; MLOCK.y = 450; });
  // the command bar still works: a click on the ★ (generals' powers) button goes to the button under the game cursor
  //   (Zero Hour bar: the grid follows the selection, so there are no clickable tabs any more; the ★ is the one bar button always there)
  { const tb = await page.evaluate(() => { const b = document.getElementById('zhStar'); if (!b) return null; const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, s0: ZH.star }; });
    if (tb) { await page.mouse.move(tb.x, tb.y, { steps: 3 }); await page.mouse.click(tb.x, tb.y); await wait(100); }
    const r = await page.evaluate(() => ({ star: ZH.star, on: MLOCK.on }));
    check('lock: clicking a command-bar button under the game cursor works', !!tb && r.star !== tb.s0 && r.on, JSON.stringify({ tb, r }));
    if (tb && r.star !== tb.s0) await page.evaluate(() => { document.getElementById('zhStar').click(); }); }
  await page.mouse.move(V.U[0].x, V.U[0].y, { steps: 3 });
  await setSel([A, B]); await page.keyboard.press('f');
  await page.keyboard.press('Escape'); await wait(150); L = await lk();
  check('lock: Esc releases the mouse and cancels attack-move (selection kept)', !L.on && !L.el && !L.vis && await page.evaluate(() => !G.amove) && (await sel(page)).length === 2, JSON.stringify(L));
  await page.mouse.click(V.U[1].x, V.U[1].y); await wait(150); L = await lk();
  check('lock: clicking the battlefield again locks again', L.on && L.req === 2, JSON.stringify(L));
  await wait(500); await page.evaluate(() => { G.amove = true; document.exitPointerLock(); }); await wait(150);
  check('lock: when the browser itself releases it (Esc), attack-move is cancelled too', await page.evaluate(() => !MLOCK.on && !G.amove));
  await page.mouse.click(V.U[1].x, V.U[1].y); await wait(150);
  { const mb = await page.evaluate(() => { const r = $('aMenu').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await page.mouse.move(mb.x, mb.y, { steps: 3 }); await page.mouse.click(mb.x, mb.y); await wait(300); L = await lk();
    check('lock: the ☰ menu opens under the game cursor and releases the mouse', await page.evaluate(() => menuOpen()) && !L.on, JSON.stringify(L));
    await page.evaluate(() => menuOpen(false)); }
  await page.evaluate(() => { SET.mLock = 0; }); const r0 = (await lk()).req;
  await page.mouse.click(V.U[1].x, V.U[1].y); await wait(150); L = await lk();
  check('lock: Settings toggle off = the mouse is never locked', !L.on && L.req === r0, JSON.stringify(L));
  await page.evaluate(() => { SET.mLock = 1; });

  /* ---- camera feel (controlsfeel): the wheel eases the zoom, the pan glides the same at any frame rate, selection pulses ---- */
  console.log(' camera feel');
  { const r = await page.evaluate(() => { const o = {}; SET.mCam = 1; camTarget(); const d0 = cam.dist;
      cv.dispatchEvent(new WheelEvent('wheel', { deltaY: 240, clientX: innerWidth / 2, clientY: innerHeight / 2, bubbles: true, cancelable: true }));
      o.jump = cam.dist !== d0; o.moved = Math.abs(cam.td - d0) > 5; for (let i = 0; i < 90; i++) camTick(1 / 60); o.settled = Math.abs(cam.dist - cam.td) < 1;
      const run = (fps, secs, held) => { const x0 = cam.tx; CAMS.vx = CAMS.vy = 0; keys.d = held; for (let i = 0; i < fps * secs; i++) scroll(1 / fps); keys.d = false; const dx = cam.tx - x0; return dx; };
      const sx = cam.tx, sy = cam.ty; centerOn(MAPW / 2, MAPH / 2, true); const x0 = cam.tx;
      CAMS.vx = CAMS.vy = 0; keys.d = true; scroll(1 / 60); keys.d = false; o.first = cam.tx - x0; o.full = cam.td * 1.1 / 60 * (SET.scr || 100) / 100;
      centerOn(MAPW / 2, MAPH / 2, true); const a = run(30, .5, true); centerOn(MAPW / 2, MAPH / 2, true); const b = run(144, .5, true); o.fps = [a, b];
      centerOn(MAPW / 2, MAPH / 2, true); run(60, .5, true); const xr = cam.tx; for (let i = 0; i < 60; i++) scroll(1 / 60); o.coast = cam.tx - xr; o.stopped = CAMS.vx === 0 && CAMS.vy === 0;
      centerOn(sx, sy, true); return o; });
    check('camera: the wheel moves the zoom target and the camera eases there (no jump)', !r.jump && r.moved && r.settled, JSON.stringify(r));
    check('camera: WASD pan starts gently (first frame well under full speed)', r.first > 0 && r.first < r.full * .5, JSON.stringify(r));
    check('camera: pan glide is frame-rate independent (30 vs 144 fps within 6%)', r.fps[0] > 0 && Math.abs(r.fps[0] - r.fps[1]) / r.fps[1] < .06, JSON.stringify(r));
    check('camera: letting go coasts a little, then stops', r.coast > 0 && r.stopped, JSON.stringify(r)); }
  { await setSel([A, B]); const p = await page.evaluate(() => { selRings(); return { ts: SELR.ts.size, n: SELR.n }; });
    check('selection: newly selected units get the pick-up pulse (tracked in SELR.ts)', p.ts >= 2 && p.n >= 2, JSON.stringify(p)); await clear(page); }

  /* ---- Settings > Mouse > Generals ---- */
  console.log(' Generals scheme (chosen in Settings > Mouse)');
  await page.evaluate(() => openSettings());
  // settings buttons are pressed from inside the page: the 3D battle behind the panel renders slowly under SwiftShader,
  // and Playwright's wait-for-a-stable-frame before a click can time out on it
  const press = q => page.evaluate(q => { const b = document.querySelector(q); b.scrollIntoView({ block: 'center' }); b.click(); }, q);
  check('lock: no lock while Settings is open', await page.evaluate(() => !MLOCK.on));
  await press('#sMpre button[data-v="gen"]');
  try { await page.locator('#sMpre').evaluate(e => e.previousElementSibling.previousElementSibling.scrollIntoView({ block: 'start' }));
    await page.screenshot({ path: path.join(OUT, 'controls-settings.png'), timeout: 120000 }); } catch (e) { console.log('  (screenshot skipped)'); }
  const gen = await page.evaluate(() => ({ pre: mPreset(), mLG: SET.mLG, mRC: SET.mRC, saved: JSON.parse(localStorage.getItem('ww3_settings') || '{}').mRC, hint: $('hint').textContent, lockRow: !!$('sMLock') }));
  check('Settings > Mouse switches to Generals and saves it', gen.pre === 'gen' && gen.mRC === 'cancel' && gen.saved === 'cancel', JSON.stringify(gen));
  check('Settings > Mouse has the "keep the mouse inside the game window" toggle', gen.lockRow);
  check('hint shows the Generals controls with F attack-move', /left-click ground to move/.test(gen.hint) && /Right-click: deselect/.test(gen.hint) && /F then left-click: attack-move/.test(gen.hint), gen.hint.slice(0, 180));
  await press('#sDone');
  V = await view(page);
  await clear(page);
  await page.mouse.click(V.U[0].x, V.U[0].y);
  await page.keyboard.down('Shift'); await page.mouse.click(V.U[1].x, V.U[1].y); await page.keyboard.up('Shift');
  await acts(page);
  await page.mouse.click(g[0].x, g[0].y);
  a = await acts(page);
  check('gen: left-click ground = move order', a.some(x => x.t === 'go' && x.mode === 'move' && x.ids.length === 2), JSON.stringify(a));
  await page.mouse.click(V.E.x, V.E.y);
  a = await acts(page);
  check('gen: left-click enemy = attack order', a.some(x => x.t === 'atk' && x.tid === E), JSON.stringify(a));
  await page.keyboard.press('a');
  check('gen: A does nothing', await page.evaluate(() => !G.amove));
  await page.keyboard.press('f');
  await page.mouse.click(g[1].x, g[1].y);
  a = await acts(page);
  check('gen: F then click = attack-move', a.some(x => x.t === 'go' && x.mode === 'amove'), JSON.stringify(a));
  await page.mouse.click(g[0].x, g[0].y, { button: 'right' });
  a = await acts(page);
  check('gen: right-click deselects', (await sel(page)).length === 0 && !a.length, JSON.stringify({ sel: await sel(page), a }));
  await page.evaluate(() => openSettings());
  await press('#sMLG button[data-v="desel"]');
  const cu = await page.evaluate(() => ({ pre: mPreset(), mLG: SET.mLG }));
  check('per-function choice works (custom mix)', cu.pre === 'custom' && cu.mLG === 'desel', JSON.stringify(cu));
  await press('#sMreset');
  check('Reset mouse settings returns to Standard', await page.evaluate(() => mPreset() === 'std' && SET.mLock === 1));
  await press('#sDone');
  // getting in and out of transports, buildings and tunnels with no button (orch/enterexit.mjs)
  await enterExitChecks(page, { mode: 'mouse', ck: check });
  await cancelChecks(page, { mode: 'mouse', ck: check });
  await powerChecks(page, { mode: 'mouse', ck: check });
  // army stance was removed on purpose (Abdullah 2026-11-14 18:31 "Remove army stance option"): no stance checks
  // one-click powers: hotkey + 1 right-click, no-target = 1 press, Esc / left-click cancels
  await page.evaluate(() => { const T = G.teams[ME]; T.pw.barrage = { lv: 1, cd: 0 }; T.pw.sanc = { lv: 1, cd: 0 }; updateUI(); });
  await clear(page); await page.keyboard.press('b'); await wait(100);
  check('power: B aims the barrage', await page.evaluate(() => G.aim === 'barrage'));
  await page.keyboard.press('Escape'); await wait(100);
  check('power: Esc cancels aiming, nothing fired', await page.evaluate(() => !G.aim) && !(await acts(page)).some(x => x.t === 'pow'));
  await page.keyboard.press('b'); await wait(100); await page.mouse.click(640, 360); await wait(150);
  check('power: left-click cancels aiming, nothing fired', await page.evaluate(() => !G.aim) && !(await acts(page)).some(x => x.t === 'pow'));
  await page.keyboard.press('b'); await wait(100); await page.mouse.click(640, 360, { button: 'right' }); await wait(150);
  { const a = await acts(page); check('power: hotkey + ONE right-click fires the barrage', a.some(x => x.t === 'pow' && x.k === 'barrage') && await page.evaluate(() => !G.aim), JSON.stringify(a)); }
  await clear(page);
  // U is the auto-build list (key table row 'abuild'); Sanctions is not offered in Battle (src/01-data.js POWERS note), so it has no hotkey
  //   (no dead power keys, UI audit 2026-11-14) - a no-target power still fires on one click of its button (powerChecks above)
  { const o0 = await page.evaluate(() => !!AB.open); await page.keyboard.press('u'); await wait(150); const a = await acts(page); const o1 = await page.evaluate(() => !!AB.open);
    check('U opens / closes the auto-build list and fires no power', o1 !== o0 && !a.some(x => x.t === 'pow'), JSON.stringify({ o0, o1, a }));
    if (o1 !== o0) { await page.keyboard.press('u'); await wait(100); } }
  await page.context().close();

  /* ================= phone (touch) ================= */
  console.log('phone (390×844, touch)');
  const T = await openGame({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const tp = T.page;
  await tp.evaluate(() => { window.__lockReq = 0; const o = HTMLCanvasElement.prototype.requestPointerLock; HTMLCanvasElement.prototype.requestPointerLock = function () { __lockReq++; return o && o.call(this); }; });
  V = await view(tp);
  const tg = V.ground;
  check('phone: test units and open ground are on screen', V.onScreen && tg.length >= 1, JSON.stringify({ U: V.U, E: V.E, g: V.ground }));
  await clear(tp);
  await tp.touchscreen.tap(V.U[1].x, V.U[1].y);
  check('phone: tap a unit selects it', sameIds(await sel(tp), [B]), JSON.stringify(await sel(tp)));
  if (tg.length) { await wait(400); await tp.touchscreen.tap(tg[0].x, tg[0].y);
    a = await acts(tp);
    check('phone: tap the ground with units selected = move order', a.some(x => x.t === 'go'), JSON.stringify(a)); }
  check('phone: taps never lock the mouse', await tp.evaluate(() => __lockReq === 0 && !MLOCK.on));
  try { await tp.screenshot({ path: path.join(OUT, 'controls-phone.png'), timeout: 120000 }); } catch (e) {}
  await enterExitChecks(tp, { mode: 'touch', ck: check, tap: (x, y) => tp.touchscreen.tap(x, y) });
  await cancelChecks(tp, { mode: 'touch', ck: check });
  await powerChecks(tp, { mode: 'touch', ck: check, tap: (x, y) => tp.touchscreen.tap(x, y) });
  await T.ctx.close();
} catch (e) {
  errors.push(String(e && e.stack || e).split('\n').slice(0, 4).join(' | '));
}
await browser.close();
server.close();
for (const e of [...new Set(errors)]) check(e, false);
const bad = results.filter(r => !r.ok);
console.log(`\n${bad.length ? 'CONTROLS FAIL' : 'CONTROLS PASS'} — ${results.length - bad.length}/${results.length} checks (${((Date.now() - t0) / 1000).toFixed(0)}s); screenshots orch/out/controls-*.png`);
process.exit(bad.length ? 1 : 0);

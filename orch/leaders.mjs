// Leader abilities test (leadersC, Abdullah 2026-11-07 22:5x): Ayatollah and Dear Leader kits, cooldowns, checkpoint, AI. node orch/leaders.mjs -> LEADERS PASS
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { acquireBrowserLock } from './browserlock.mjs';
import { guardContext } from './serverdev.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHOTS = path.join(ROOT, 'orch', 'shots', 'leaders');
const fails = [];
const ck = (c, m) => { if (!c) fails.push(m); };
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
async function loadPW() { try { return await import('playwright'); } catch {} const r = createRequire(import.meta.url);
  for (const p of ['/opt/npm-tools/node_modules/playwright', '/home/claude/.npm-global/lib/node_modules/playwright']) { try { return r(p); } catch {} } throw new Error('no playwright'); }
function chromiumPath() { const b = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers'; try { for (const d of fs.readdirSync(b).filter(d => d.startsWith('chromium-')).sort().reverse()) { const e = path.join(b, d, 'chrome-linux64', 'chrome'); if (fs.existsSync(e)) return e; } } catch {} }
{
await acquireBrowserLock();
fs.mkdirSync(SHOTS, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.mp3': 'audio/mpeg', '.glb': 'model/gltf-binary', '.gz': 'application/gzip', '.webmanifest': 'application/manifest+json' };
const server = http.createServer((q, r) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL0 = `http://127.0.0.1:${server.address().port}/index.html`;
const { chromium: cr } = await loadPW();
const browser = await cr.launch({ executablePath: chromiumPath(), args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } }); await guardContext(ctx);
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', e => errs.push('page error: ' + (e.stack || e.message).split('\n').slice(0, 3).join(' | ')));
await page.route('**/*', r => r.request().url().startsWith(URL0.replace('/index.html', '')) ? r.continue() : r.abort());
const shot = async n => { await page.waitForTimeout(300); await page.screenshot({ path: path.join(SHOTS, n + '.png'), timeout: 120000 }).catch(() => console.log('  (screenshot skipped ' + n + ')')); };
const ev = (fn, a) => page.evaluate(fn, a);
// text a player can actually see: visible elements only
const SEEN = () => { const out = []; const vis = e => { if (!e.isConnected) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (n.hidden || s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let t; (t = w.nextNode());) { const s = t.nodeValue.trim(); if (s && t.parentElement && vis(t.parentElement)) out.push(s); }
  for (const e of document.querySelectorAll('[title]')) if (vis(e)) out.push(e.title); return out.join(' ¶ '); };
try {
  await page.goto(URL0, { waitUntil: 'load', timeout: 120000 });
  await page.waitForFunction(() => typeof startSingle === 'function' && typeof MODELS !== 'undefined', null, { timeout: 60000 });
  await page.waitForFunction(() => MODELS.ready || !MODELS.loading, null, { timeout: 180000 }).catch(() => {});
  for (const nat of ['IR', 'RS', 'DW', 'RV', 'KP', 'US', 'RU', 'CN', 'IL', 'UA']) {
    await ev(n => { setup.p = n; setup.a = n === 'IR' ? 'US' : 'IR'; setup.n = 1; try { initAudio(); } catch (e) {} startSingle(); }, nat);
    await page.waitForFunction(() => typeof G !== 'undefined' && !!G && !window.LOADING, null, { timeout: 600000, polling: 250 }).catch(() => fails.push('battle never loaded'));
    await page.waitForTimeout(1200);
    const r = await ev(n => {
      const T = G.teams[ME]; G.setupEnd = 0; T.credits = 30000;
      const hq = G.ents.find(e => e.isB && e.team === ME && e.kind === 'hq'); const L = addUnit(ME, 'cleric', hq.x + 120, hq.y + 120); ldTick(.2); ldTick(.6);
      const S = LDS[n];
      const out = { kind: LDKT[ME], hasLeader: !!LDU[ME] && LDU[ME] === L, name: L.s.name, aura: !!L.s.aura };
      const foe = G.teams.findIndex((t, i) => i !== ME && !t.reb);
      const near = []; for (let i = 0; i < 6; i++) near.push(addUnit(ME, 'inf', L.x + 40 + i * 12, L.y));
      const arty = []; for (let i = 0; i < 3; i++) arty.push(addUnit(ME, 'arty', L.x - 60, L.y + i * 20));
      const far = addUnit(ME, 'inf', L.x + 900, L.y);
      const tg = { x: L.x + 300, y: L.y };
      out.cast = S.a.aim ? ldCast(ME, 'a', tg.x, tg.y) : ldCast(ME, 'a');
      out.cast2 = S.a.aim ? ldCast(ME, 'a', tg.x, tg.y) : ldCast(ME, 'a');
      out.cd = T.ld.c1 - G.t;
      out.ult = ldCast(ME, 'u');
      out.ultCd = T.ld.c2 - G.t;
      if (n === 'IR') {
        out.ins = near.every(u => u.insT > G.t) && far.insT > G.t;
        near[1].hp = 1; applyDmg(near[1], 999, 'gun', foe, null); out.ph = T.ld.ph.length; out.mban = (G.mban || []).length;
        out.tk = ldTaken(near[2], 'shell', null); out.tkFar = ldTaken(far, 'shell', null); out.sup2 = ldSupp(near[2]); out.sup1 = ldSupp(far);
      } else if (n === 'RS') {
        out.tk = ldTaken(near[2], 'shell', null); out.sup2 = ldSupp(near[2]);
      } else if (n === 'DW') {
        near[2].mv = G.t; out.spd = ldSpd(near[2]); out.tk = ldTaken(near[2], 'gun', null);
      } else if (n === 'RV') {
        near[1].hp = 1; applyDmg(near[1], 999, 'gun', foe, null); out.ph = T.ld.ph.length; out.tk = ldTaken(near[2], 'shell', null);
      } else if (n === 'KP') {
        out.ord = arty.every(u => u.ordT > G.t); out.mm = T.ld.mm > G.t;
        const v = addUnit(ME, 'tank', L.x + 30, L.y); v.hp = v.max * .3; v.crit = 3; const h0 = v.hp; for (let i = 0; i < 6; i++) ldTick(.6);
        out.heal = v.hp > h0; out.critCleared = !(v.crit & 3);
      }
      out.drawn = (() => { try { G.sel = [L]; updateUI(); return [...document.querySelectorAll('button.btn.wide')].map(b => b.textContent).filter(t => t.includes(S.a.n) || t.includes(S.u.n)); } catch (e) { return String(e); } })();
      kill(L, null, null); ldTick(.2); if (n === 'IR') { out.tkDead = ldTaken(far, 'shell', null); out.supDead = ldSupp(far); } out.ldDead = !!T.ldDead; out.rebuyBlocked = enqueue(ME, 'cleric') === false;
      cam.x = hq.x; cam.y = hq.y; return out; }, nat);
    console.log(nat, JSON.stringify(r));
    ck(r.hasLeader && r.kind === nat, nat + ': leader not found / wrong kind: ' + r.kind);
    ck(!r.aura, nat + ': old never-break morale aura is still on the leader');
    ck(r.cast && !r.cast2 && r.cd > 0, nat + ': active ability or cooldown failed');
    ck(r.ult && r.ultCd > 0, nat + ': ultimate failed');
    ck(r.ldDead && r.rebuyBlocked, nat + ': permanent death did not block rebuy');
    ck(Array.isArray(r.drawn) && r.drawn.length === 2, nat + ': the two leader buttons are not shown: ' + JSON.stringify(r.drawn));
    if (nat === 'IR') { ck(r.ins && r.ph >= 1 && r.mban >= 1 && Math.abs(r.tk - .85) < 1e-6 && Math.abs(r.tkFar - .85) < 1e-6 && r.sup2 === 2 && r.sup1 === 2 && r.tkDead === 1 && r.supDead === 1, 'IR twist checks failed'); }
    if (nat === 'RS') { ck(r.sup2 === 2, 'RS Steadfast suppression recovery wrong'); }
    if (nat === 'DW') { ck(r.spd >= 1.14 && r.tk <= .87, 'DW raider tempo wrong: ' + JSON.stringify([r.spd, r.tk])); }
    if (nat === 'RV') { ck(r.ph >= 1 && Math.abs(r.tk - .85) < 1e-6, 'RV banner/blast resist wrong'); }
    if (nat === 'KP') { ck(r.ord && r.mm && r.heal && r.critCleared, 'KP checks failed'); }
    if (nat === 'IR' || nat === 'KP' || nat === 'US') {
      await ev(() => { for (let i = 0; i < 3; i++) simUpdate(1 / 60); G.paused = false; });
      await page.waitForTimeout(500); await shot('leaders-' + nat);
    }
    const ck2 = await ev(() => { try { const c = ckEncode(); return { ok: !!c, ld: c.teams[ME] && c.teams[ME].ld ? 1 : 0, dd: c.teams[ME] && c.teams[ME].ldDead ? 1 : 0 }; } catch (e) { return { err: String(e) }; } });
    ck(ck2.ok && ck2.ld && ck2.dd, nat + ': checkpoint lost leader state / permanent death ' + JSON.stringify(ck2));
  }
} catch (e) { fails.push('leaders run crashed: ' + String(e && e.stack || e).split('\n').slice(0, 3).join(' | ')); }
for (const e of errs) fails.push(e);
await browser.close(); server.close();
}
for (const f of fails) console.log('FAIL: ' + f);
console.log(fails.length ? 'LEADERS FAIL (' + fails.length + ')' : 'LEADERS PASS');
process.exit(fails.length ? 1 : 0);

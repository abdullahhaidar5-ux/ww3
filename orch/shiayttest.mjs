// Real headless Chrome CDP test for both YouTube playlists (src/09e-shia-yt.js):
//   - Shia factions (IR, RS, DW, RV) in battle -> PLreyAaM31kZdPOp3JmoIlBzHbdw6a8sYJ
//   - Menus & all other factions in battle -> RDGUDgc5_MJj0 (seed GUDgc5_MJj0)
// Run: node orch/shiayttest.mjs -> "SHIA YT PASS"
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png',
  '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.glb': 'model/gltf-binary',
  '.gz': 'application/gzip', '.webmanifest': 'application/manifest+json' };

function findChrome() {
  for (const p of ['/opt/google/chrome/chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']) {
    if (fs.existsSync(p)) return p;
  }
  const base = process.env.PLAYWRIGHT_BROWSERS_PATH || '/opt/pw-browsers';
  try {
    for (const d of fs.readdirSync(base).filter(d => d.startsWith('chromium-')).sort().reverse()) {
      const exe = path.join(base, d, 'chrome-linux64', 'chrome');
      if (fs.existsSync(exe)) return exe;
    }
  } catch {}
  throw new Error('Chrome/Chromium binary not found');
}

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  const type = MIME[path.extname(f)] || 'application/octet-stream';
  const size = fs.statSync(f).size;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) {
    const a = m[1] ? +m[1] : size - +m[2], b = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    res.writeHead(206, { 'content-type': type, 'accept-ranges': 'bytes', 'content-range': `bytes ${a}-${b}/${size}`, 'content-length': b - a + 1 });
    return fs.createReadStream(f, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { 'content-type': type, 'accept-ranges': 'bytes', 'content-length': size });
  fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const userDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ww3-shiayt-'));
const chrome = spawn(findChrome(), [
  '--headless=new', '--no-sandbox', '--disable-gpu-sandbox',
  '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist',
  '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', `--user-data-dir=${userDir}`, 'about:blank'
], { stdio: ['ignore', 'pipe', 'pipe'] });

const port = await new Promise((res, rej) => {
  const to = setTimeout(() => rej(new Error('Chrome DevTools timeout')), 20000);
  let buf = '';
  const onData = d => {
    buf += d.toString();
    const m = /DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//.exec(buf);
    if (m) { clearTimeout(to); chrome.stderr.off('data', onData); res(+m[1]); }
  };
  chrome.stderr.on('data', onData);
  chrome.once('exit', code => { clearTimeout(to); rej(new Error('Chrome exited early: ' + code)); });
});

class CDP {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.id = 0;
    this.pending = new Map();
    this.listeners = new Map();
    this.ready = new Promise((res, rej) => {
      this.ws.addEventListener('open', res, { once: true });
      this.ws.addEventListener('error', rej, { once: true });
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(ev.data);
      if (msg.id) {
        const p = this.pending.get(msg.id);
        if (p) {
          this.pending.delete(msg.id);
          if (msg.error) p.rej(new Error(msg.error.message));
          else p.res(msg.result);
        }
      } else if (msg.method) {
        const ls = this.listeners.get(msg.method);
        if (ls) for (const fn of ls) fn(msg.params);
      }
    });
  }
  on(method, fn) {
    let ls = this.listeners.get(method);
    if (!ls) this.listeners.set(method, ls = []);
    ls.push(fn);
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((res, rej) => {
      this.pending.set(id, { res, rej });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async ev(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) {
      const d = r.exceptionDetails;
      throw new Error((d.exception && d.exception.description) || d.text || 'JS error');
    }
    return r.result ? r.result.value : undefined;
  }
  close() { try { this.ws.close(); } catch {} }
}

const MOCK_YT_JS = `(() => {
  const M = window.__YT_MOCK = window.__YT_MOCK || { apiLoads: 0, ctor: 0, destroys: 0, opts: [], calls: [], players: [] };
  M.apiLoads++;
  const PS = { UNSTARTED: -1, ENDED: 0, PLAYING: 1, PAUSED: 2, BUFFERING: 3, CUED: 5 };
  function setListFor(p, listId, videoId, playlistCsv) {
    if (listId === 'RDGUDgc5_MJj0') {
      p._playlist = ['gen_vid_1', 'gen_vid_2'];
      p._titles = ['Main Track 1', 'Main Track 2'];
    } else if (listId === 'PLreyAaM31kZdPOp3JmoIlBzHbdw6a8sYJ') {
      p._playlist = ['shia_vid_1', 'shia_vid_2', 'shia_vid_3'];
      p._titles = ['Shia Track 1', 'Shia Track 2', 'Shia Track 3'];
    } else if (!listId && playlistCsv && String(playlistCsv).includes(',')) {
      const ids = String(playlistCsv).split(',').map(s => s.trim()).filter(Boolean);
      p._playlist = ids;
      p._titles = ids.map((id, i) => 'Shia Track ' + (i + 1) + ' (' + id + ')');
    } else if (listId) {
      p._playlist = [listId + '_v1', listId + '_v2'];
      p._titles = ['Custom List ' + listId + ' 1', 'Custom List ' + listId + ' 2'];
    } else if (videoId) {
      p._playlist = [videoId];
      p._titles = ['Custom Video ' + videoId];
    } else {
      p._playlist = ['shia_vid_1', 'shia_vid_2', 'shia_vid_3'];
      p._titles = ['Shia Track 1', 'Shia Track 2', 'Shia Track 3'];
    }
  }
  class MockPlayer {
    constructor(el, opts) {
      M.ctor++;
      const cleanOpts = { width: opts.width, height: opts.height, videoId: opts.videoId || '', playerVars: opts.playerVars };
      M.opts.push(cleanOpts);
      this._opts = opts || {};
      this._el = typeof el === 'string' ? document.getElementById(el) : el;
      this._ifr = document.createElement('div');
      this._ifr.id = 'mockYtIfr_' + M.ctor;
      if (this._el && this._el.parentNode) this._el.parentNode.replaceChild(this._ifr, this._el);
      setListFor(this, (opts.playerVars && opts.playerVars.list) || '', opts.videoId || '', (opts.playerVars && opts.playerVars.playlist) || '');
      this._idx = 0;
      this._state = PS.UNSTARTED;
      this._vol = 100;
      this._muted = false;
      this._loop = false;
      this._destroyed = false;
      this._nullPlaylist = false;
      M.players.push(this);
      const delay = typeof window.__YT_MOCK_DELAY_READY === 'number' && window.__YT_MOCK_DELAY_READY > 0 ? window.__YT_MOCK_DELAY_READY : 25;
      setTimeout(() => {
        if (!this._destroyed && this._opts.events && this._opts.events.onReady) {
          this._opts.events.onReady({ target: this });
        }
      }, delay);
    }
    destroy() {
      if (this._destroyed) return;
      this._destroyed = true;
      M.destroys++;
      if (this._ifr && this._ifr.parentNode) this._ifr.parentNode.removeChild(this._ifr);
    }
    getIframe() { return this._ifr; }
    setLoop(v) { this._loop = !!v; M.calls.push(['setLoop', !!v]); }
    mute() { this._muted = true; M.calls.push(['mute']); }
    unMute() { this._muted = false; M.calls.push(['unMute']); }
    setVolume(v) { this._vol = v; M.calls.push(['setVolume', v]); }
    getVolume() { return this._vol; }
    playVideo() {
      M.calls.push(['playVideo']);
      this._state = PS.PLAYING;
      setTimeout(() => {
        if (!this._destroyed && this._state === PS.PLAYING && this._opts.events && this._opts.events.onStateChange) {
          this._opts.events.onStateChange({ target: this, data: PS.PLAYING });
        }
      }, 15);
    }
    pauseVideo() {
      M.calls.push(['pauseVideo']);
      this._state = PS.PAUSED;
      setTimeout(() => {
        if (!this._destroyed && this._state === PS.PAUSED && this._opts.events && this._opts.events.onStateChange) {
          this._opts.events.onStateChange({ target: this, data: PS.PAUSED });
        }
      }, 10);
    }
    loadPlaylist(arg) {
      M.calls.push(['loadPlaylist', arg && arg.list]);
      setListFor(this, arg && arg.list);
      this._idx = (arg && arg.index) || 0;
      this._state = PS.PLAYING;
      setTimeout(() => {
        if (!this._destroyed && this._opts.events && this._opts.events.onStateChange) {
          this._opts.events.onStateChange({ target: this, data: PS.PLAYING });
        }
      }, 15);
    }
    cuePlaylist(arg) {
      M.calls.push(['cuePlaylist', arg && arg.list]);
      setListFor(this, arg && arg.list);
      this._idx = (arg && arg.index) || 0;
      this._state = PS.CUED;
    }
    loadVideoById(arg) {
      const vid = (arg && arg.videoId) || arg || '';
      M.calls.push(['loadVideoById', vid]);
      this._playlist = [vid];
      this._titles = ['Seed Video ' + vid];
      this._idx = 0;
      this._state = PS.PLAYING;
      setTimeout(() => {
        if (!this._destroyed && this._opts.events && this._opts.events.onStateChange) {
          this._opts.events.onStateChange({ target: this, data: PS.PLAYING });
        }
      }, 15);
    }
    seekTo(t) { M.calls.push(['seekTo', t]); }
    nextVideo() {
      if (this._playlist.length) this._idx = (this._idx + 1) % this._playlist.length;
      M.calls.push(['nextVideo', this._idx]);
      this._state = PS.PLAYING;
      setTimeout(() => {
        if (!this._destroyed && this._opts.events && this._opts.events.onStateChange) {
          this._opts.events.onStateChange({ target: this, data: PS.PLAYING });
        }
      }, 15);
    }
    previousVideo() {
      if (this._playlist.length) this._idx = (this._idx - 1 + this._playlist.length) % this._playlist.length;
      M.calls.push(['previousVideo', this._idx]);
      this._state = PS.PLAYING;
      setTimeout(() => {
        if (!this._destroyed && this._opts.events && this._opts.events.onStateChange) {
          this._opts.events.onStateChange({ target: this, data: PS.PLAYING });
        }
      }, 15);
    }
    playVideoAt(i) {
      if (this._playlist.length) this._idx = i % this._playlist.length;
      M.calls.push(['playVideoAt', i]);
      this.playVideo();
    }
    getPlaylist() { return this._nullPlaylist ? null : this._playlist.slice(); }
    getPlaylistIndex() { return this._nullPlaylist ? -1 : this._idx; }
    getVideoData() { return { video_id: this._playlist[this._idx] || '', title: this._titles[this._idx] || '' }; }
    getPlayerState() { return this._state; }
    _fireError(code) {
      if (!this._destroyed && this._opts.events && this._opts.events.onError) {
        this._opts.events.onError({ target: this, data: code });
      }
    }
  }
  window.YT = { Player: MockPlayer, PlayerState: PS };
  if (typeof window.onYouTubeIframeAPIReady === 'function') window.onYouTubeIframeAPIReady();
})();`;

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function until(cdp, fnExpr, ms = 15000, step = 100) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const v = await cdp.ev(fnExpr);
    if (v) return v;
    await sleep(step);
  }
  return null;
}

const tStart = Date.now();
const log = msg => console.log(`[+${((Date.now() - tStart) / 1000).toFixed(1)}s] ${msg}`);

const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
const pageTarget = targets.find(t => t.type === 'page') || targets[0];
const cdp = new CDP(pageTarget.webSocketDebuggerUrl);
await cdp.ready;

const pageErrs = [];
let ytMode = 'mock'; // 'mock' | 'fail'
cdp.on('Runtime.exceptionThrown', p => {
  const d = p.exceptionDetails;
  const txt = (d.exception && d.exception.description) || d.text || 'uncaught exception';
  log('PAGEERR: ' + txt);
  pageErrs.push(txt);
});
cdp.on('Runtime.consoleAPICalled', p => {
  if (p.type === 'error' || p.type === 'warning') {
    const txt = (p.args || []).map(a => a.value ?? a.description ?? '').join(' ');
    if (/loading watchdog|3D graphics|models|sound|YouTube/i.test(txt)) log(`CONSOLE(${p.type}): ${txt.slice(0, 200)}`);
  }
});
cdp.on('Fetch.requestPaused', async p => {
  const u = p.request.url;
  if (u.startsWith('https://www.youtube.com/iframe_api')) {
    log(`FETCH ${ytMode}: ${u}`);
    if (ytMode === 'mock') {
      await cdp.send('Fetch.fulfillRequest', {
        requestId: p.requestId,
        responseCode: 200,
        responseHeaders: [{ name: 'content-type', value: 'application/javascript' }],
        body: Buffer.from(MOCK_YT_JS, 'utf8').toString('base64')
      }).catch(() => {});
      return;
    }
    await cdp.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'Failed' }).catch(() => {});
    return;
  }
  await cdp.send('Fetch.failRequest', { requestId: p.requestId, errorReason: 'Aborted' }).catch(() => {});
});

let loadWaiters = [];
cdp.on('Page.loadEventFired', () => {
  const ws = loadWaiters; loadWaiters = [];
  for (const r of ws) r();
});

await cdp.send('Runtime.enable');
await cdp.send('Page.enable');
await cdp.send('Network.enable');
await cdp.send('Network.setBypassServiceWorker', { bypass: true }).catch(() => {});
await cdp.send('Fetch.enable', { patterns: [{ urlPattern: 'https://*' }] });

const res = [], fails = [];
const ok = (name, cond, info) => {
  const line = `${cond ? 'ok  ' : 'FAIL'} ${name}${info ? ' — ' + info : ''}`;
  log(line);
  res.push(line);
  if (!cond) fails.push(name);
};

async function openAndBoot() {
  log('navigating to index.html');
  const loaded = new Promise(r => loadWaiters.push(r));
  await cdp.send('Page.navigate', { url: BASE + '/index.html' });
  await loaded;
  await until(cdp, `typeof SET === 'object' && typeof startSingle === 'function' && typeof YT_MUS === 'object' && typeof ST === 'object'`, 30000);
  await cdp.ev(`try{localStorage.removeItem('ww3_sndtrk');localStorage.removeItem('ww3_settings');localStorage.removeItem('ww3_audio');}catch(e){}
    SET.gfx='low'; SET.mus=70; SET.ytMus=1; SET.shiaYt=1; SET.ytDyn=1; SET.ytShiaCalm=''; SET.ytShiaCombat=''; SET.ytGenCalm=''; SET.ytGenCombat=''; AU.musicOn=true; try{applyGfx();}catch(e){}
    try{warmShadersChunked=null;}catch(e){}
    if(!window.__lhHooked){window.__lhHooked=1;const _lh=loadHide;loadHide=function(){window.__stopLoop=true;return _lh.apply(this,arguments);};}`);
  log('booted menu');
}

async function startBattleAs(fac) {
  log(`starting battle as ${fac}`);
  await cdp.ev(`window.__stopLoop=false; setup.p=${JSON.stringify(fac)};setup.a='US';setup.n=1;setup.map='strait';startSingle();`);
  const t0 = Date.now();
  let nextLog = t0 + 5000;
  while (Date.now() - t0 < 300000) {
    const st = await cdp.ev(`({hasG:typeof G!=='undefined'&&!!G,loading:!!window.LOADING,step:(document.querySelector('#loadOv .lo-s')||{}).textContent,times:typeof LOAD!=='undefined'&&LOAD.times})`).catch(() => null);
    if (st && st.hasG && !st.loading) {
      await cdp.ev(`window.__stopLoop=true;`);
      log(`battle ${fac} loaded`);
      return;
    }
    if (st && !st.hasG && !st.loading && Date.now() - t0 > 2000) {
      throw new Error(`Battle for ${fac} aborted during load: ${JSON.stringify(st)}`);
    }
    if (Date.now() >= nextLog) {
      nextLog = Date.now() + 5000;
      log(`loading ${fac}: ${JSON.stringify(st)}`);
    }
    await sleep(250);
  }
  const info = await cdp.ev(`({hasG:typeof G!=='undefined'&&!!G,loading:!!window.LOADING,step:(document.querySelector('#loadOv .lo-s')||{}).textContent,times:typeof LOAD!=='undefined'&&LOAD.times})`).catch(() => ({}));
  throw new Error(`Battle for ${fac} did not finish loading: ${JSON.stringify(info)}`);
}

try {
  // ===== Phase A: Mocked YouTube IFrame API =====
  ytMode = 'mock';
  await openAndBoot();

  // 1) Before gesture/initAudio: nothing loaded, #ytMus hidden
  const preSt = await cdp.ev(`({loads:(window.__YT_MOCK&&window.__YT_MOCK.apiLoads)||0, want:YT_MUS.want, hid:!document.getElementById('ytMus')||document.getElementById('ytMus').hidden})`);
  ok('A1) Menu before initAudio loads nothing and keeps #ytMus hidden', preSt.loads === 0 && !preSt.want && preSt.hid, JSON.stringify(preSt));

  // 2) Menu after initAudio(); menuMusic(): plays Main soundtrack (RDGUDgc5_MJj0)
  await cdp.ev(`initAudio(); menuMusic();`);
  const menuOk = await until(cdp, `YT_MUS.want&&YT_MUS.playing&&YT_MUS.kind==='gen'&&YT_MUS.calm&&ST.mode===null`, 10000);
  const menuSt = await cdp.ev(`({
    kind:YT_MUS.kind, loadedKind:YT_MUS.loadedKind, calm:YT_MUS.calm, playing:YT_MUS.playing, stMode:ST.mode,
    opts:window.__YT_MOCK&&window.__YT_MOCK.opts[0],
    vis:!!(document.getElementById('ytMus')&&!document.getElementById('ytMus').hidden),
    inMenu:document.body.classList.contains('inMenu'),
    top:getComputedStyle(document.getElementById('ytMus')).top,
    wrapW:getComputedStyle(document.getElementById('ytWrap')).width,
    wrapH:getComputedStyle(document.getElementById('ytWrap')).height,
    allow:document.querySelector('#ytWrap [id^="mockYtIfr_"]')?.getAttribute('allow')||'',
    ref:document.querySelector('#ytWrap [id^="mockYtIfr_"]')?.getAttribute('referrerpolicy')||'',
    tit:document.getElementById('ytTit').textContent
  })`);
  const goodGenOpts = menuSt.opts && menuSt.opts.videoId === 'GUDgc5_MJj0' && menuSt.opts.playerVars && menuSt.opts.playerVars.listType === 'playlist' && menuSt.opts.playerVars.list === 'RDGUDgc5_MJj0';
  ok('A2) Menu plays main YouTube mix (RDGUDgc5_MJj0) at top-left with 200x200 wrap and ST halted',
    !!menuOk && goodGenOpts && menuSt.vis && menuSt.inMenu && menuSt.top === '14px' &&
    menuSt.wrapW === '200px' && menuSt.wrapH === '200px' && /autoplay/.test(menuSt.allow) &&
    menuSt.ref === 'strict-origin-when-cross-origin' && /Main Track/.test(menuSt.tit),
    JSON.stringify(menuSt));

  // 3) startBattleAs('US') in default Match-action mode: starts in built-in calm, detects combat heat, crossfades to YouTube
  await startBattleAs('US');
  const stbOk = await until(cdp, `YT_MUS.want&&YT_MUS.standby&&YT_MUS.phase==='calm'&&ST.mode==='battle'&&ST.pool==='calm'&&!YT_MUS.playing`, 10000);
  const stbSt = await cdp.ev(`({ctor:window.__YT_MOCK.ctor, kind:YT_MUS.kind, standby:YT_MUS.standby, phase:YT_MUS.phase, playing:YT_MUS.playing, pool:ST.pool, vis:!document.getElementById('ytMus').hidden, top:getComputedStyle(document.getElementById('ytMus')).top, tit:document.getElementById('ytTit').textContent})`);
  const heatProbe = await cdp.ev(`(() => {
    AU.heat=0; sfxShot(cam.x,cam.y,10); const shot=AU.heat;
    AU.heat=0; sfxLaunch(cam.x,cam.y,false); const launch=AU.heat;
    AU.heat=0; sfxMega(cam.x,cam.y,40); const mega=AU.heat;
    AU.heat=0; sfxAlarm(); const alarm=AU.heat;
    AU.heat=0; pushLog('Our base is under attack!','r:base'); const base=AU.heat;
    return { shot, launch, mega, alarm, base };
  })()`);
  const combOk = await until(cdp, `YT_MUS.want&&!YT_MUS.standby&&YT_MUS.phase==='combat'&&YT_MUS.playing&&!YT_MUS.xfade&&YT_MUS.fade===1&&ST.mode===null`, 10000);
  const usSt = await cdp.ev(`({ctor:window.__YT_MOCK.ctor, kind:YT_MUS.kind, phase:YT_MUS.phase, playing:YT_MUS.playing, st:ST.mode, fade:YT_MUS.fade, energy:YT_MUS.energy, hotCls:document.getElementById('ytMus').classList.contains('hot')})`);
  ok('A3) Match-action US battle starts in calm score, detects shots/missiles/base attacks, and crossfades to YouTube combat',
    !!stbOk && stbSt.ctor === 1 && stbSt.standby && stbSt.pool === 'calm' && /Calm/.test(stbSt.tit) && stbSt.top === '6px' &&
    heatProbe.shot > 0 && heatProbe.launch >= 0.25 && heatProbe.mega >= 0.44 && heatProbe.alarm >= 0.34 && heatProbe.base >= 0.54 &&
    !!combOk && usSt.ctor === 1 && usSt.kind === 'gen' && usSt.phase === 'combat' && usSt.playing && usSt.st === null && usSt.hotCls,
    JSON.stringify({ stbSt, heatProbe, usSt }));

  // 3b) Combat -> Calm cooldown crossfade
  await cdp.ev(`AU.heat=0; YT_MUS.phaseAt-=50000;`);
  const coolOk = await until(cdp, `YT_MUS.want&&YT_MUS.standby&&YT_MUS.phase==='calm'&&!YT_MUS.playing&&!YT_MUS.fadingOut&&ST.mode==='battle'&&ST.pool==='calm'`, 10000);
  ok('A3b) Cooling AU.heat after combat dwell fades back to built-in calm score and puts YouTube on standby', !!coolOk, coolOk ? 'calm standby' : 'timeout');

  // 3c) Manual ▶ click during calm standby enters YouTube combat immediately
  await cdp.ev(`document.getElementById('ytPlay').click();`);
  const manOk = await until(cdp, `YT_MUS.want&&YT_MUS.manualCombat&&YT_MUS.phase==='combat'&&YT_MUS.playing&&!YT_MUS.standby&&!YT_MUS.xfade&&YT_MUS.fade===1&&ST.mode===null`, 10000);
  ok('A3c) Clicking #ytPlay in calm standby launches YouTube combat manually', !!manOk, manOk ? 'manual combat active' : 'timeout');

  // 4) Switching to OB stays on 'gen'
  await cdp.ev(`G.teams[ME].fac='OB'; startMusic('OB');`);
  await sleep(100);
  const obSt = await cdp.ev(`({ctor:window.__YT_MOCK.ctor, kind:YT_MUS.kind, loadedKind:YT_MUS.loadedKind, playing:YT_MUS.playing, st:ST.mode})`);
  ok('A4) OB battle stays on main YouTube mix', obSt.ctor === 1 && obSt.kind === 'gen' && obSt.loadedKind === 'gen' && obSt.playing && obSt.st === null, JSON.stringify(obSt));

  // 5) IR starts in calm standby (destroying stale gen player), then combat crossfades into fresh Shia player; RS/DW/RV reuse it
  const REMOVED_ORCH = ['n2ZrQpkkWCw','5qQkTGqZeTk','yRfpkg4MaL4','eziF3uA_Oww','y5eA2Zt78Rs','ezPXLi5WYVs','Hu877fewFK4','Q4vyFOyGyJ8','tX2XvmlZ4OY'];
  const VERIFIED_ORCH = ['YQBxw8Hs6Bg','w1GyakG2zxQ','ivtSZjipgAk','xZ7U5x4r5K4'];
  await cdp.ev(`AU.heat=0; YT_MUS.manualCombat=false; G.teams[ME].fac='IR'; startMusic('IR');`);
  const irCalmOk = await until(cdp, `YT_MUS.want&&YT_MUS.standby&&YT_MUS.kind==='shia'&&!YT_MUS.player&&ST.pool==='calm'`, 5000);
  await cdp.ev(`pushLog('Our base is under attack!','r:base');`);
  for (let i = 0; i < 4; i++) {
    const fac = ['IR', 'RS', 'DW', 'RV'][i];
    if (i > 0) await cdp.ev(`window.__YT_MOCK.calls.length=0; G.teams[ME].fac=${JSON.stringify(fac)}; startMusic(${JSON.stringify(fac)});`);
    const p = await until(cdp, `YT_MUS.want&&!YT_MUS.standby&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.playing&&!YT_MUS.xfade&&ST.mode===null`, 10000);
    const sInfo = await cdp.ev(`({tit:document.getElementById('ytTit').textContent, ctor:window.__YT_MOCK.ctor, destroys:window.__YT_MOCK.destroys, opt:window.__YT_MOCK.opts[window.__YT_MOCK.opts.length-1]})`);
    const csvIds = (sInfo.opt && sInfo.opt.playerVars && sInfo.opt.playerVars.playlist ? sInfo.opt.playerVars.playlist.split(',').filter(Boolean) : []);
    const curatedOk = csvIds.length === 47 &&
      new Set(csvIds).size === 47 &&
      ['yt8gGhjz5DQ','D5XZ8PrK3FY','fb6ZgnoRLJE','YQBxw8Hs6Bg','w1GyakG2zxQ'].every(id => csvIds.includes(id)) &&
      REMOVED_ORCH.every(id => !csvIds.includes(id)) &&
      sInfo.opt.videoId && csvIds[0] === sInfo.opt.videoId && csvIds.includes(sInfo.opt.videoId);
    const freshCheck = i === 0
      ? (!!irCalmOk && sInfo.ctor === 2 && sInfo.destroys === 1 && curatedOk)
      : (sInfo.ctor === 2);
    ok(`A5) ${fac} switches to curated 47-track Shia YouTube pool`, !!p && freshCheck && /Shia Track/.test(sInfo.tit), JSON.stringify({ fac, len: csvIds.length, vid: sInfo.opt && sInfo.opt.videoId, ctor: sInfo.ctor, destroys: sInfo.destroys }));
  }

  // 5d) 3-way Shia mode toggle (orch / latmiya / mix) & curated sad-title filter bypass
  await cdp.ev(`ytCycleShiaMode('orch');`);
  const orchOk = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.playing&&YT_MUS.shiaMode==='orch'`, 8000);
  const orchIds = await cdp.ev(`(window.__YT_MOCK.opts[window.__YT_MOCK.opts.length-1].playerVars.playlist||'').split(',').filter(Boolean)`);
  await cdp.ev(`ytCycleShiaMode('latmiya');`);
  const latOk = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.playing&&YT_MUS.shiaMode==='latmiya'`, 8000);
  const latIds = await cdp.ev(`(window.__YT_MOCK.opts[window.__YT_MOCK.opts.length-1].playerVars.playlist||'').split(',').filter(Boolean)`);
  // Curated RDyt8gGhjz5DQ track with sad title must NOT be auto-skipped; uncurated ID MUST be auto-skipped
  const sadBypass = await cdp.ev(`(() => {
    const p = window.__YT_MOCK.players.at(-1);
    const oldPl = p._playlist.slice(), oldTi = p._titles.slice(), oldIx = p._idx;
    window.__YT_MOCK.calls.length = 0; YT_MUS._sadSkips = 0;
    p._idx = 0; p._playlist[0] = 'yt8gGhjz5DQ'; p._titles[0] = 'sad lament test';
    p._opts.events.onStateChange({ target: p, data: 1 });
    const curatedSkipped = window.__YT_MOCK.calls.some(c => c[0] === 'nextVideo');
    window.__YT_MOCK.calls.length = 0; YT_MUS._sadSkips = 0;
    p._idx = 0; p._playlist[0] = 'uncurated99'; p._titles[0] = 'sad lament test';
    p._opts.events.onStateChange({ target: p, data: 1 });
    const uncuratedSkipped = window.__YT_MOCK.calls.some(c => c[0] === 'nextVideo');
    p._playlist = oldPl; p._titles = oldTi; p._idx = oldIx; YT_MUS._sadSkips = 0;
    return { curatedSkipped, uncuratedSkipped };
  })()`);
  await cdp.ev(`ytCycleShiaMode('mix');`);
  const mixOk = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.playing&&YT_MUS.shiaMode==='mix'`, 8000);
  const mixIds = await cdp.ev(`(window.__YT_MOCK.opts[window.__YT_MOCK.opts.length-1].playerVars.playlist||'').split(',').filter(Boolean)`);
  ok('A5d) 3-way Shia mode toggle switches orch(4)/latmiya(43)/mix(47) and bypasses sad-filter for curated IDs only',
    !!orchOk && orchIds.length === 4 && VERIFIED_ORCH.every(id => orchIds.includes(id)) &&
    !!latOk && latIds.length === 43 && ['yt8gGhjz5DQ','WiGaf_RbxT0','D5XZ8PrK3FY','k1lD6wSA5xg','vKwUSgYTb8c','C1ZujKAa2Bo'].every(id => latIds.includes(id)) &&
    VERIFIED_ORCH.every(id => !latIds.includes(id)) &&
    !!mixOk && mixIds.length === 47 &&
    !sadBypass.curatedSkipped && sadBypass.uncuratedSkipped,
    JSON.stringify({ orchLen: orchIds.length, latLen: latIds.length, mixLen: mixIds.length, sadBypass }));

  // 5e) Intelligent on-screen adaptive soundtrack (fog safety, tension, combat/strike boost, cool-down, Last Stand)
  const adap = await cdp.ev(`(() => {
    window.__a5eSaved = { ents: G.ents, strikes: G.strikes, proj: G.proj, t: G.t, heat: AU.heat, scrHeat: YT_MUS.scrHeat };
    G.t = 20; G.ents = []; G.strikes = []; G.proj = []; AU.heat = 0; YT_MUS.scrHeat = 0;
    YT_MUS.imp = { strike: 0, siege: 0, push: 0, loss: 0 }; YT_MUS.manualCombat = false; YT_MUS.loseHist = null;
    ytResetMood('calm'); SET.ytDyn = 1; G.teams[ME].fac = 'IR'; startMusic('IR');
    return { standby: YT_MUS.standby, phase: YT_MUS.phase, camX: cam.x, camY: cam.y };
  })()`);
  await until(cdp, `YT_MUS.want&&YT_MUS.standby&&YT_MUS.phase==='calm'`, 5000);
  const a5e1 = await cdp.ev(`(() => {
    // 1) Fog-hidden enemy far from camera must keep scrHeat === 0
    G.ents = [{ team: 1, vis: false, dead: false, x: cam.x + 9000, y: cam.y + 9000, lastFire: G.t, lastHit: G.t, s: { dom: 'ground', cls: 'tank' } }];
    AU.heat = 0; ytHeatTick();
    const fogHeat = YT_MUS.scrHeat, fogAu = AU.heat;
    // 2) Visible friendly + enemy units near camera (not firing yet) -> tension
    G.ents = [
      { team: ME, vis: true, dead: false, x: cam.x - 40, y: cam.y, lastFire: 0, lastHit: 0, s: { dom: 'ground', cls: 'tank' } },
      { team: ME, vis: true, dead: false, x: cam.x + 40, y: cam.y, lastFire: 0, lastHit: 0, s: { dom: 'ground', cls: 'tank' } },
      { team: 1, vis: true, dead: false, x: cam.x - 40, y: cam.y + 50, lastFire: 0, lastHit: 0, s: { dom: 'ground', cls: 'tank' } },
      { team: 1, vis: true, dead: false, x: cam.x + 40, y: cam.y + 50, lastFire: 0, lastHit: 0, s: { dom: 'ground', cls: 'tank' } }
    ];
    AU.heat = 0; YT_MUS.scrHeat = 0; ytHeatTick();
    const tensionMood = YT_MUS.mood;
    const tensionCls = document.getElementById('ytMus').classList.contains('tension');
    const tensionTit = document.getElementById('ytTit').textContent;
    // 3) Active on-screen combat + strike
    for (const e of G.ents) { e.lastFire = G.t; e.lastHit = G.t; }
    G.strikes = [{ x: cam.x, y: cam.y, team: ME, r: 100 }];
    ytHeatTick(); ytHeatTick(); ytHeatTick();
    YT_MUS.phaseAt -= 6000;
    return { fogHeat, fogAu, tensionMood, tensionCls, tensionTit, scrHeatHot: YT_MUS.scrHeat, auHot: AU.heat, preMood: YT_MUS.mood };
  })()`);
  const a5eCombOk = await until(cdp, `YT_MUS.want&&!YT_MUS.standby&&YT_MUS.phase==='combat'&&YT_MUS.playing`, 8000);
  const a5e3 = await cdp.ev(`(() => {
    ytHeatTick();
    const hotMood = YT_MUS.mood, hotScr = YT_MUS.scrHeat, hotE = ytDesiredEnergy();
    // 4) Remove combat/strikes -> scrHeat & desired energy drop
    G.ents = []; G.strikes = []; G.proj = []; AU.heat = 0;
    ytHeatTick(); ytHeatTick();
    const coolMood = YT_MUS.mood, coolScr = YT_MUS.scrHeat, coolE = ytDesiredEnergy();
    // 5) Trigger ytShiaLosing() -> Last Stand (shia_sad)
    YT_MUS.loseHist = null; G.t = 25;
    G.ents = [
      { team: ME, hp: 100, max: 1000, isB: true, kind: 'hq', built: 1, dead: false, vis: true, x: cam.x, y: cam.y },
      { team: 1, hp: 5000, max: 5000, isB: true, built: 1, dead: false, vis: true, x: cam.x + 200, y: cam.y }
    ];
    const isLosing = ytShiaLosing();
    if (isLosing) ytEnterLosing();
    return { hotMood, hotScr, hotE, coolMood, coolScr, coolE, isLosing };
  })()`);
  const a5eSadOk = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia_sad'&&YT_MUS.loadedKind==='shia_sad'&&YT_MUS.playing`, 8000);
  const a5eSadIds = await cdp.ev(`(window.__YT_MOCK.opts[window.__YT_MOCK.opts.length-1].playerVars.playlist||'').split(',').filter(Boolean)`);
  await cdp.ev(`(() => {
    const sv = window.__a5eSaved;
    if (sv) { G.ents = sv.ents; G.strikes = sv.strikes; G.proj = sv.proj; G.t = sv.t; delete window.__a5eSaved; }
    AU.heat = 0; YT_MUS.loseHist = null; YT_MUS.manualCombat = false; ytResetMood('calm'); SET.ytDyn = 1;
  })()`);
  ok('A5e) Adaptive on-screen soundtrack honors fog, tension, combat/strike boost, cool-down, and Last Stand pool',
    a5e1.fogHeat === 0 && a5e1.fogAu === 0 &&
    a5e1.tensionMood === 'tension' && a5e1.tensionCls && /tension/i.test(a5e1.tensionTit) &&
    !!a5eCombOk && a5e3.hotScr > 0 && ['battle','climax','siege','push'].includes(a5e3.hotMood) && a5e3.hotE > 0.84 &&
    a5e3.coolScr < a5e3.hotScr && a5e3.coolE < a5e3.hotE &&
    a5e3.isLosing && !!a5eSadOk &&
    ['yt8gGhjz5DQ','ixdTcdErp-Y','cYjer9zOzIM','YQBxw8Hs6Bg'].every(id => a5eSadIds.includes(id)) &&
    REMOVED_ORCH.every(id => !a5eSadIds.includes(id)),
    JSON.stringify({ adap, a5e1, a5e3, sadLen: a5eSadIds.length }));

  // 5b) Switching gen -> shia while gen onReady is still pending still switches to Shia playlist cleanly
  await cdp.ev(`SET.ytDyn=0; ytDestroyPlayer(); ytStop(); window.__YT_MOCK_DELAY_READY=250; G.teams[ME].fac='US'; startMusic('US');`);
  await sleep(30);
  await cdp.ev(`G.teams[ME].fac='IR'; startMusic('IR');`);
  const raceOk = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.playing&&ST.mode===null`, 5000);
  const raceSt = await cdp.ev(`({tit:document.getElementById('ytTit').textContent, kind:YT_MUS.kind, loadedKind:YT_MUS.loadedKind, playing:YT_MUS.playing, destroys:window.__YT_MOCK.destroys})`);
  await cdp.ev(`window.__YT_MOCK_DELAY_READY=0; SET.ytDyn=1;`);
  ok('A5b) Switching to IR before gen onReady completes cleanly loads Shia playlist',
    !!raceOk && raceSt.kind === 'shia' && raceSt.loadedKind === 'shia' && raceSt.playing && /Shia Track/.test(raceSt.tit),
    JSON.stringify(raceSt));

  // 5c) Custom Calm & Combat YouTube URLs in Settings > Audio
  await cdp.ev(`AU.heat=0; YT_MUS.manualCombat=false; openSettings();
    document.getElementById('ytInShiaCalm').value='https://www.youtube.com/playlist?list=PLcustomCalm999';
    document.getElementById('ytInShiaComb').value='https://www.youtube.com/watch?v=abcDEF12345';
    document.getElementById('ytCustApply').click();
    document.getElementById('settings').hidden=true;`);
  const custCalmOk = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia_calm'&&YT_MUS.loadedKind==='shia_calm'&&YT_MUS.playing&&ST.mode===null`, 8000);
  const custCalmSt = await cdp.ev(`({kind:YT_MUS.kind, phase:YT_MUS.phase, tit:document.getElementById('ytTit').textContent, inAud:!!(document.getElementById('setBody')._ukP&&document.getElementById('setBody')._ukP.aud.contains(document.getElementById('sYtDyn')))})`);
  await cdp.ev(`AU.heat=1; YT_MUS.phaseAt-=10000;`);
  const custCombOk = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.playing&&!YT_MUS.xfade&&YT_MUS.vid==='abcDEF12345'`, 10000);
  const custCombSt = await cdp.ev(`({kind:YT_MUS.kind, phase:YT_MUS.phase, tit:document.getElementById('ytTit').textContent, opt:window.__YT_MOCK.opts[window.__YT_MOCK.opts.length-1]})`);
  await cdp.ev(`openSettings(); document.getElementById('ytCustReset').click(); document.querySelector('#sYtDyn button[data-v="0"]').click(); document.getElementById('settings').hidden=true;`);
  await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.vid!=='abcDEF12345'&&YT_MUS.playing`, 8000);
  ok('A5c) Custom Calm playlist + single-video Combat links work in Settings > Audio and Reset restores defaults',
    !!custCalmOk && custCalmSt.inAud && /PLcustomCalm999/.test(custCalmSt.tit) &&
    !!custCombOk && /Custom Video abcDEF12345/.test(custCombSt.tit) &&
    custCombSt.opt && custCombSt.opt.playerVars && custCombSt.opt.playerVars.playlist === 'abcDEF12345' &&
    await cdp.ev(`SET.ytShiaCalm===''&&SET.ytShiaCombat===''&&SET.ytDyn===0`),
    JSON.stringify({ custCalmSt, custCombSt }));

  // 6) Switching back to US destroys Shia player and builds fresh gen player (RDGUDgc5_MJj0)
  const ctorBeforeUs = await cdp.ev(`window.__YT_MOCK.ctor`);
  const destBeforeUs = await cdp.ev(`window.__YT_MOCK.destroys`);
  await cdp.ev(`window.__YT_MOCK.calls.length=0; G.teams[ME].fac='US'; startMusic('US');`);
  const backUs = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.loadedKind==='gen'&&YT_MUS.playing&&ST.mode===null`, 5000);
  const lpUs = await cdp.ev(`({tit:document.getElementById('ytTit').textContent, ctor:window.__YT_MOCK.ctor, destroys:window.__YT_MOCK.destroys, opt:window.__YT_MOCK.opts[window.__YT_MOCK.opts.length-1]})`);
  ok('A6) Switching back to US rebuilds fresh main YouTube mix player (RDGUDgc5_MJj0)',
    !!backUs && /Main Track/.test(lpUs.tit) && lpUs.ctor === ctorBeforeUs + 1 && lpUs.destroys === destBeforeUs + 1 &&
    lpUs.opt && lpUs.opt.videoId === 'GUDgc5_MJj0' && lpUs.opt.playerVars && lpUs.opt.playerVars.list === 'RDGUDgc5_MJj0',
    JSON.stringify(lpUs));

  // 7) RD Mix seed-video fallback: error 150 with empty playlist loads seed video GUDgc5_MJj0
  await cdp.ev(`window.__YT_MOCK.calls.length=0; window.__YT_MOCK.players.at(-1)._playlist=[]; window.__YT_MOCK.players.at(-1)._fireError(150);`);
  const seedOk = await until(cdp, `YT_MUS.want&&YT_MUS.seedFallback&&YT_MUS.playing&&YT_MUS.vid==='GUDgc5_MJj0'&&ST.mode===null`, 5000);
  const seedSt = await cdp.ev(`({seed:YT_MUS.seedFallback, vid:YT_MUS.vid, tit:document.getElementById('ytTit').textContent, calls:window.__YT_MOCK.calls.filter(c=>c[0]==='loadVideoById')})`);
  ok('A7) RD Mix error falls back to seed video GUDgc5_MJj0 without dropping to ST',
    !!seedOk && seedSt.seed && seedSt.calls.some(c => c[1] === 'GUDgc5_MJj0') && /GUDgc5_MJj0/.test(seedSt.tit),
    JSON.stringify(seedSt));

  // 8) Switch back to IR ('shia') and verify volume, mute, ducking, swell, pause, mini-player, Settings > Audio
  await cdp.ev(`G.teams[ME].fac='IR'; startMusic('IR');`);
  await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.loadedKind==='shia'&&YT_MUS.playing`, 5000);

  // Volume & mute
  await cdp.ev(`window.__YT_MOCK.calls.length=0; SET.mus=40; applyAudio();`);
  const v40 = await cdp.ev(`window.__YT_MOCK.calls.filter(c=>c[0]==='setVolume').map(c=>c[1])`);
  await cdp.ev(`window.__YT_MOCK.calls.length=0; AU.musicOn=false; applyAudio();`);
  await until(cdp, `!YT_MUS.playing`, 3000);
  const muted = await cdp.ev(`({calls:window.__YT_MOCK.calls.slice(), playing:YT_MUS.playing})`);
  await cdp.ev(`window.__YT_MOCK.calls.length=0; AU.musicOn=true; SET.mus=80; applyAudio();`);
  await until(cdp, `YT_MUS.playing`, 5000);
  const unmuted = await cdp.ev(`({calls:window.__YT_MOCK.calls.slice(), playing:YT_MUS.playing})`);
  ok('A8a) SET.mus and AU.musicOn sync setVolume/mute/pause/unMute/play',
    v40.includes(40) && muted.calls.some(c => c[0] === 'mute') && muted.calls.some(c => c[0] === 'pauseVideo') && !muted.playing &&
    unmuted.calls.some(c => c[0] === 'unMute') && unmuted.calls.some(c => c[0] === 'setVolume' && c[1] === 80) && unmuted.playing,
    JSON.stringify({ v40, muted, unmuted }));

  // Ducking & swell
  await cdp.ev(`window.__YT_MOCK.calls.length=0; duck(0.6);`);
  const duckedVol = await cdp.ev(`window.__YT_MOCK.calls.filter(c=>c[0]==='setVolume').map(c=>c[1])`);
  await sleep(1400);
  const restoredVol = await cdp.ev(`window.__YT_MOCK.calls.filter(c=>c[0]==='setVolume').map(c=>c[1])`);
  await cdp.ev(`window.__YT_MOCK.calls.length=0; AU.swellT=0; martyrSwell(ME);`);
  const swellVol = await cdp.ev(`window.__YT_MOCK.calls.filter(c=>c[0]==='setVolume').map(c=>c[1])`);
  await cdp.ev(`clearTimeout(YT_MUS.swellT); YT_MUS.swell=1; ytSyncAudio();`);
  ok('A8b) duck() lowers volume and restores; martyrSwell() swells volume',
    duckedVol.includes(67) && restoredVol[restoredVol.length - 1] === 80 && swellVol.includes(100),
    JSON.stringify({ duckedVol, restoredVol, swellVol }));

  // Battle pause / resume
  await cdp.ev(`window.__YT_MOCK.calls.length=0; togglePause(true);`);
  await until(cdp, `!YT_MUS.playing&&YT_MUS.held`, 3000);
  const pz = await cdp.ev(`({playing:YT_MUS.playing, held:YT_MUS.held, calls:window.__YT_MOCK.calls.map(c=>c[0])})`);
  await cdp.ev(`window.__YT_MOCK.calls.length=0; togglePause(false);`);
  await until(cdp, `YT_MUS.playing&&!YT_MUS.held`, 5000);
  const rs = await cdp.ev(`({playing:YT_MUS.playing, held:YT_MUS.held, calls:window.__YT_MOCK.calls.map(c=>c[0])})`);
  ok('A8c) togglePause(true/false) pauses and resumes YouTube',
    !pz.playing && pz.held && pz.calls.includes('pauseVideo') && rs.playing && !rs.held && rs.calls.includes('playVideo'),
    JSON.stringify({ pz, rs }));

  // Mini-player controls
  const tit0 = await cdp.ev(`document.getElementById('ytTit').textContent`);
  await cdp.ev(`window.__YT_MOCK.calls.length=0; document.getElementById('ytNext').click();`);
  await sleep(80);
  const afterNx = await cdp.ev(`({tit:document.getElementById('ytTit').textContent, calls:window.__YT_MOCK.calls.map(c=>c[0])})`);
  await cdp.ev(`window.__YT_MOCK.calls.length=0; document.getElementById('ytPrev').click();`);
  await sleep(80);
  const afterPr = await cdp.ev(`({tit:document.getElementById('ytTit').textContent, calls:window.__YT_MOCK.calls.map(c=>c[0])})`);
  await cdp.ev(`document.getElementById('ytVid').click();`);
  const open1 = await cdp.ev(`document.getElementById('ytWrap').classList.contains('open')`);
  await cdp.ev(`document.getElementById('ytVid').click();`);
  const open2 = await cdp.ev(`document.getElementById('ytWrap').classList.contains('open')`);
  await cdp.ev(`document.getElementById('ytPlay').click();`);
  await until(cdp, `!YT_MUS.playing&&YT_MUS.userPaused`, 2000);
  await cdp.ev(`AU.musicOn=false; applyAudio(); document.getElementById('ytPlay').click();`);
  const playedFromOff = await until(cdp, `AU.musicOn&&YT_MUS.playing&&!YT_MUS.userPaused`, 3000);
  ok('A8d) #ytNext, #ytPrev, #ytVid, #ytPlay controls (incl. unmuting) work',
    afterNx.calls.includes('nextVideo') && afterNx.tit !== tit0 && afterPr.calls.includes('previousVideo') && afterPr.tit === tit0 && open1 === true && open2 === false && !!playedFromOff,
    JSON.stringify({ tit0, afterNx, afterPr, open1, open2, playedFromOff }));

  // Settings > Audio tab & On/Off toggle in battle
  await cdp.ev(`openSettings();`);
  const inAud = await cdp.ev(`!!(document.getElementById('setBody')._ukP && document.getElementById('setBody')._ukP.aud.contains(document.getElementById('ytMusRow')))`);
  await cdp.ev(`document.querySelector('#sYtMus button[data-v="0"]').click();`);
  await until(cdp, `ST.mode==='battle'`, 5000);
  const offSt = await cdp.ev(`({ytMus:SET.ytMus, want:YT_MUS.want, hid:document.getElementById('ytMus').hidden, st:ST.mode})`);
  await cdp.ev(`document.querySelector('#sYtMus button[data-v="1"]').click();`);
  await until(cdp, `YT_MUS.want&&YT_MUS.playing`, 5000);
  const onSt = await cdp.ev(`({ytMus:SET.ytMus, want:YT_MUS.want, playing:YT_MUS.playing, hid:document.getElementById('ytMus').hidden, st:ST.mode})`);
  await cdp.ev(`document.getElementById('settings').hidden=true;`);
  ok('A8e) Settings > Audio #ytMusRow toggles YouTube vs ST cleanly in battle',
    inAud && offSt.ytMus === 0 && !offSt.want && offSt.hid && offSt.st === 'battle' &&
    onSt.ytMus === 1 && onSt.want && onSt.playing && !onSt.hid && onSt.st === null,
    JSON.stringify({ inAud, offSt, onSt }));

  // 9) Shia error 101 skip and repeated-error fallback
  await cdp.ev(`window.__YT_MOCK.calls.length=0; window.__YT_MOCK.players.at(-1)._fireError(101);`);
  await sleep(450);
  const err1 = await cdp.ev(`({want:YT_MUS.want, skipped:window.__YT_MOCK.calls.some(c=>c[0]==='nextVideo'||c[0]==='playVideoAt'), auErr:AU.err||''})`);
  await cdp.ev(`for(let i=0;i<16;i++) if(YT_MUS.want) window.__YT_MOCK.players.at(-1)._fireError(101);`);
  await until(cdp, `!YT_MUS.want&&ST.mode==='battle'`, 5000);
  const errFall = await cdp.ev(`({want:YT_MUS.want, st:ST.mode, auErr:AU.err||''})`);
  await cdp.ev(`YT_MUS.api='idle'; YT_MUS.failKind={}; startMusic('IR');`);
  await until(cdp, `YT_MUS.want&&YT_MUS.playing`, 5000);
  ok('A9) Shia unavailable video (101) skips once; repeated errors fall back to ST without AU.err',
    err1.want && err1.skipped && !err1.auErr && !errFall.want && errFall.st === 'battle' && !errFall.auErr,
    JSON.stringify({ err1, errFall }));

  // 9b) Shia error 150 with null getPlaylist() still skips via playVideoAt/loadVideoById before falling back
  await cdp.ev(`window.__YT_MOCK.calls.length=0; window.__YT_MOCK.players.at(-1)._nullPlaylist=true; window.__YT_MOCK.players.at(-1)._fireError(150);`);
  await sleep(450);
  const nullErr1 = await cdp.ev(`({want:YT_MUS.want, calls:window.__YT_MOCK.calls.slice(), auErr:AU.err||''})`);
  await cdp.ev(`for(let i=0;i<6;i++) if(YT_MUS.want) window.__YT_MOCK.players.at(-1)._fireError(150);`);
  await until(cdp, `!YT_MUS.want&&ST.mode==='battle'`, 5000);
  const nullFall = await cdp.ev(`({want:YT_MUS.want, st:ST.mode, auErr:AU.err||''})`);
  ok('A9b) Shia error 150 with null getPlaylist() skips via playVideoAt/loadVideoById before falling back to ST',
    nullErr1.want && nullErr1.calls.some(c => (c[0] === 'playVideoAt' && c[1] === 1) || c[0] === 'loadVideoById') && !nullErr1.auErr &&
    !nullFall.want && nullFall.st === 'battle' && !nullFall.auErr,
    JSON.stringify({ nullErr1, nullFall }));
  await cdp.ev(`YT_MUS.api='idle'; YT_MUS.failKind={}; startMusic('IR');`);
  await until(cdp, `YT_MUS.want&&YT_MUS.playing`, 5000);

  // 10) showEnd(ME), quitGame() from Shia combat, US combat, and Match-action Calm standby -> menu 'gen'
  await cdp.ev(`showEnd(ME);`);
  await until(cdp, `ST.pool==='victory'`, 5000);
  const endSt = await cdp.ev(`({want:YT_MUS.want, hid:document.getElementById('ytMus').hidden, pool:ST.pool})`);
  await cdp.ev(`G.over=false; document.getElementById('end').hidden=true; document.getElementById('menu').hidden=true; ST.endG=null; startMusic('IR');`);
  await until(cdp, `YT_MUS.want&&YT_MUS.kind==='shia'&&YT_MUS.playing`, 5000);
  await cdp.ev(`quitGame();`);
  const qtShia = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.loadedKind==='gen'&&YT_MUS.calm&&YT_MUS.playing`, 5000);

  // Settings > Audio Off/On on menu
  await cdp.ev(`openSettings(); document.querySelector('#sYtMus button[data-v="0"]').click();`);
  await until(cdp, `!YT_MUS.want&&ST.mode==='menu'`, 5000);
  const menuOff = await cdp.ev(`({want:YT_MUS.want, st:ST.mode})`);
  await cdp.ev(`document.querySelector('#sYtMus button[data-v="1"]').click(); document.getElementById('settings').hidden=true;`);
  const menuBack = await until(cdp, `YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.calm&&YT_MUS.playing&&ST.mode===null`, 5000);

  // Quit from US combat battle (Always YouTube) keeps 'gen' continuously playing without recreating player
  await cdp.ev(`document.getElementById('menu').hidden=true; G={teams:[{fac:'US'}],over:false,paused:false,t:0}; ME=0; startMusic('US');`);
  await until(cdp, `YT_MUS.want&&YT_MUS.kind==='gen'&&!YT_MUS.calm&&YT_MUS.playing`, 5000);
  const ctorBeforeQt = await cdp.ev(`window.__YT_MOCK.ctor`);
  await cdp.ev(`quitGame();`);
  await sleep(100);
  const qtUs = await cdp.ev(`({want:YT_MUS.want, kind:YT_MUS.kind, calm:YT_MUS.calm, playing:YT_MUS.playing, ctor:window.__YT_MOCK.ctor})`);

  // Quit from Match-action Calm standby halts ST and resumes menu YouTube
  await cdp.ev(`SET.ytDyn=1; AU.heat=0; document.getElementById('menu').hidden=true; G={teams:[{fac:'IR'}],over:false,paused:false,t:1}; ME=0; startMusic('IR');`);
  await until(cdp, `YT_MUS.want&&YT_MUS.standby&&ST.pool==='calm'`, 5000);
  await cdp.ev(`quitGame();`);
  const qtStb = await until(cdp, `YT_MUS.want&&!YT_MUS.standby&&YT_MUS.kind==='gen'&&YT_MUS.calm&&YT_MUS.playing&&ST.mode===null`, 5000);

  ok('A10) showEnd plays victory; quitGame handles Shia/US combat and calm standby cleanly; menu Off/On works',
    !endSt.want && endSt.hid && endSt.pool === 'victory' && !!qtShia && !menuOff.want && menuOff.st === 'menu' && !!menuBack &&
    qtUs.want && qtUs.kind === 'gen' && qtUs.calm && qtUs.playing && qtUs.ctor === ctorBeforeQt && !!qtStb,
    JSON.stringify({ endSt, qtShia: !!qtShia, menuOff, menuBack: !!menuBack, qtUs, qtStb: !!qtStb }));

  // ===== Phase B: Offline / Blocked YouTube =====
  ytMode = 'fail';
  await openAndBoot();
  await cdp.ev(`initAudio(); menuMusic();`);
  const fbMenu = await until(cdp, `YT_MUS.api==='fail'&&ST.mode==='menu'&&ST.decks[ST.cur]&&ST.decks[ST.cur].started`, 15000);
  const bmSt = await cdp.ev(`({api:YT_MUS.api, want:YT_MUS.want, st:ST.mode, hid:!document.getElementById('ytMus')||document.getElementById('ytMus').hidden, auErr:AU.err||''})`);
  ok('B1) Blocked YouTube on menu falls back silently to ST.mode=menu without AU.err', !!fbMenu && bmSt.api === 'fail' && !bmSt.want && bmSt.st === 'menu' && bmSt.hid && bmSt.auErr === '', JSON.stringify(bmSt));

  await startBattleAs('IR');
  const fbBat = await until(cdp, `YT_MUS.api==='fail'&&ST.mode==='battle'`, 15000);
  await cdp.ev(`AU.heat=1; ST.since-=31000;`);
  const fbComb = await until(cdp, `ST.mode==='battle'&&ST.pool==='combat'`, 5000);
  const bbSt = await cdp.ev(`({api:YT_MUS.api, want:YT_MUS.want, st:ST.mode, pool:ST.pool, hid:!document.getElementById('ytMus')||document.getElementById('ytMus').hidden, auErr:AU.err||''})`);
  ok('B2) Blocked YouTube in IR battle falls back silently to ST calm->combat without AU.err', !!fbBat && !!fbComb && bbSt.api === 'fail' && !bbSt.want && bbSt.st === 'battle' && bbSt.pool === 'combat' && bbSt.hid && bbSt.auErr === '', JSON.stringify(bbSt));

  ok('Zero uncaught page errors', pageErrs.length === 0, pageErrs.join(' ; '));
} catch (e) {
  fails.push('exception: ' + (e.stack || e));
} finally {
  for (const r of res) console.log(r);
  cdp.close();
  try { chrome.kill('SIGKILL'); } catch {}
  server.close();
  try { fs.rmSync(userDir, { recursive: true, force: true }); } catch {}
}

if (fails.length) {
  console.log('SHIA YT FAIL: ' + fails.join('; '));
  process.exit(1);
}
console.log('SHIA YT PASS');
process.exit(0);

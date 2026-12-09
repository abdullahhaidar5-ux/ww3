# Infantry + vehicle lineup close-ups for one nation (role / vehicle-type readability check) and per-unit height report.
# python3 orch/lineupshots.py --fac IR --enemy IL --map golan --out /tmp/shots [--tag after]
# Serves the repo over http, loads index.html in headless Chrome (python playwright), stages a paused lineup next to
# the player's base, prints each infantry kind's rendered height (world units, skinned bbox) and writes 3 PNGs.
import argparse, functools, http.server, json, os, threading
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--fac', default='IR'); ap.add_argument('--enemy', default='IL'); ap.add_argument('--map', default='golan')
ap.add_argument('--out', default='/tmp/lineup'); ap.add_argument('--tag', default='after')
A, _rest = ap.parse_known_args()
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
os.makedirs(A.out, exist_ok=True)

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path.startswith('/sw.js'): self.send_response(404); self.end_headers(); return
        return super().do_GET()
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_address[1]}/index.html'

INF = ['inf', 'at', 'atk', 'hacker', 'fpvt', 'mortar', 'recon', 'medic', 'sapper', 'guer', 'saka', 'officer', 'commissar', 'hero', 'champ', 'cleric']
VEH = ['tank', 'arty', 'aa', 'krb', 'bmt', 'atgm', 'jeep', 'raidlead', 'ew', 'cbr', 'idome', 'harv', 'ammot', 'dozer']
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = b.new_page(viewport={'width': 1280, 'height': 720})
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.on('console', lambda m: m.type == 'error' and errs.append(m.text[:200]))
    pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith(URL.rsplit('/', 1)[0]) else r.abort())
    print('loading', URL, flush=True)
    pg.goto(URL, wait_until='domcontentloaded', timeout=300000)
    print('loaded', flush=True)
    pg.wait_for_function("typeof startSingle==='function'&&typeof MODELS!=='undefined'", timeout=120000)
    pg.evaluate("()=>{window.__stopLoop=true;try{AU.musicOn=false;AU.sfxOn=false;AU.voiceOn=false;}catch(e){}}")
    pg.evaluate("""([map,p,a])=>{if(window.G)G.over=true;Object.assign(setup,{map,n:1,p,a,others:[],tm:[],slot:-1,seed:4242});startSingle();}""", [A.map, A.fac, A.enemy])
    import time
    for i in range(600):
        st = pg.evaluate("()=>[!!window.LOADING,!!MODELS.ready,typeof G!=='undefined'&&!!G&&!!G.teams]")
        if i % 10 == 0: print('state', i, st, flush=True)
        if not st[0] and st[1] and st[2]: break
        time.sleep(1)
    pg.evaluate("()=>{for(let i=0;i<120;i++)simUpdate(1/60);G.paused=true;}")
    rep = pg.evaluate("""([INF,VEH])=>{G.ents=G.ents.filter(e=>e.isB);const [bx,by]=BASES[0];const x=Math.max(700,Math.min(MAPW-700,bx+260)),y=Math.max(700,Math.min(MAPH-700,by+80));
      const put=(kd,px,py,a)=>{try{const u=addUnit(0,kd,px,py);u.ox=u.x;u.oy=u.y;u.ang=u.va=(a===undefined?-Math.PI/2:a);return u;}catch(e){return null;}};
      const ui=INF.map((k,i)=>[k,put(k,x-8*44+i*44,y+40,Math.PI/2)]),uv=VEH.map((k,i)=>[k,put(k,x-3*80+(i%7)*80,y+190+Math.floor(i/7)*90,0.35)]);window.__at=[x,y];window.__ui=ui;return ui.filter(q=>!q[1]).map(q=>q[0]).concat(uv.filter(q=>!q[1]).map(q=>'veh:'+q[0]));}""", [INF, VEH])
    print('missing kinds:', rep, flush=True)
    def frames(n=4): pg.evaluate("n=>{for(let i=0;i<n;i++)renderFrame(1/60);}", n)
    def cam(dx, dy, d): pg.evaluate("([dx,dy,d])=>{const [x,y]=window.__at;cam.dist=cam.td=d;cam.x=cam.tx=x+dx;cam.y=cam.ty=y+dy;cam._xl=cam.x;cam._yl=cam.y;cam._dl=cam.dist;}", [dx, dy, d])
    cam(0, 30, 420); frames(6)
    hs = pg.evaluate("""()=>{const out={};for(const [k,u] of window.__ui){if(!u)continue;const o=OBJ.get(u.id);if(!o){out[k]='noobj';continue;}o.updateMatrixWorld(true);let best=0;
      o.traverse(m=>{if(!(m.isSkinnedMesh&&(m.name==='soldier'||m.name==='')))return;const bb=new THREE.Box3().setFromObject(m,true);if(isFinite(bb.max.y))best=Math.max(best,(bb.max.y-bb.min.y)/o.scale.y);});out[k]=+best.toFixed(2);}return out;}""")
    print('infantry heights:', json.dumps(hs), flush=True)
    import base64
    def shot(name):
        frames(3)
        d = pg.evaluate("()=>{renderFrame(1/60);return R3.domElement.toDataURL('image/png');}")
        open(f'{A.out}/{A.tag}-{A.fac}-{name}.png', 'wb').write(base64.b64decode(d.split(',', 1)[1])); print('shot', name, flush=True)
    import sys
    if '--veh' in sys.argv: cam(0, 235, 420); shot('veh'); cam(-120, 235, 230); shot('veh-left'); cam(120, 235, 230); shot('veh-right'); b.close(); srv.shutdown(); sys.exit(0)
    shot('inf-wide')
    cam(0, 30, 560); shot('inf-default-cam')
    cam(-260, 30, 130); shot('inf-1')
    cam(-90, 30, 130); shot('inf-2')
    cam(90, 30, 130); shot('inf-3')
    cam(260, 30, 130); shot('inf-4')
    cam(0, 235, 420); shot('veh')
    cam(-120, 235, 230); shot('veh-left')
    cam(120, 235, 230); shot('veh-right')
    b.close()
srv.shutdown()
if errs: print('\n'.join(errs[:10]))

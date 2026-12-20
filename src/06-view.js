/* ================= VIEW: scene sync, camera, HUD, fog, minimap ================= */
const OBJ=new Map();let GHOST=null,GHOSTK=null,RALLY=null,fogT=0,PPU=1;const RV={rc:'',ss:'',fl:0};
const QUAL={lv:0,fx:0,t:0,wait:10,ema:1/60,bad:0,good:0,caps:[1,.94,.88,.82,.76,.70],hz:60,dts:new Float32Array(180),dtTmp:new Float32Array(180),dtI:0,dtN:0,n:0,cost:1/120,fps:60};  // resolution steps relative to the screen's own pixel density (the old absolute steps 2/1.5/1.25/1 changed nothing on ordinary screens)
// Frame-rate governor: aims for the chosen target (default 120 FPS) or the screen's own refresh rate if lower (a 60 Hz
// screen can never show more than 60). Missed frames step the render resolution and effects down; when frames are
// finishing with plenty of time to spare it steps back up.
/* default 60 (was 120): Abdullah's RTX 2070 ran at 154 FPS yet the governor had cut the picture to half resolution and the fewest effects
   ('detail 5/5' in his Performance log, 2026-11-21) chasing 120 - 'graphics really bad, blurry'. A smooth 60 keeps the full picture. */
let _fpsTCache=null;
function fpsTarget(inv){if(inv===true){_fpsTCache=null;return;}if(_fpsTCache==null){let t=60;try{t=+(localStorage.getItem('ww3_fpsT')||60)||60;}catch(e){}_fpsTCache=t;}return Math.min(_fpsTCache,QUAL.hz*.97);}
// One governor (this function is tested by orch/qualgov.mjs, which cuts it out between the QUALGOV markers).
// Two ladders: lv = resolution + effects (when drawing is the bottleneck), fx = effects only (when game code is the
// bottleneck, a lower resolution would only blur the picture). Stepping down needs 1.5 s of missed frames; stepping up
// needs a calm spell (10 s, doubling up to 80 s whenever the last step up had to be undone, so it never flickers between
// two steps) and at least 2 s since any step. Returns true when a step happened. View only: touches no simulation state.
/*QUALGOV*/function qualGov(Q,dt,T){Q.t=(Q.t||0)+dt;const slow=Q.ema>1/(T*.88),cpu=Q.cost>=.75/T,room=Q.cost<.45/T,fx=Q.fx||0,wait=Q.wait||10;
  if(slow){Q.bad+=dt;Q.good=0;}else if(room){Q.good+=dt;Q.bad=0;}else{Q.bad=Math.max(0,Q.bad-dt);Q.good=0;}
  if(Q.t-(Q.stepAt||-99)<2)return false;
  if(Q.bad>1.5&&(cpu?fx<5:Q.lv<5)){if(cpu)Q.fx=fx+1;else Q.lv++;if(Q.t-(Q.upAt||-99)<25)Q.wait=Math.min(80,wait*2);Q.bad=0;Q.ema=1/T;Q.stepAt=Q.t;return true;}
  if(Q.good>wait&&(fx>0||Q.lv>(Q.min||0))){if(fx>0)Q.fx=fx-1;else Q.lv--;Q.good=0;Q.stepAt=Q.upAt=Q.t;return true;}
  return false;}/*QUALGOV*/
function fxLv(){return Math.max(QUAL.lv,QUAL.fx||0);}   // effect level: what particles, shadows and ambient occlusion follow
function qualTick(dt){if(!(dt>0)||window.LOADING)return;QUAL.dts[QUAL.dtI]=dt;QUAL.dtI=(QUAL.dtI+1)%180;if(QUAL.dtN<180)QUAL.dtN++;if(QUAL.dtN>=60&&(++QUAL.n%30)===0){const s=QUAL.dtTmp.subarray(0,QUAL.dtN);s.set(QUAL.dts.subarray(0,QUAL.dtN));s.sort();QUAL.hz=Math.max(30,Math.min(360,1/s[Math.floor(QUAL.dtN*.1)]));}
  QUAL.ema+=(dt-QUAL.ema)*.05;QUAL.fps=1/QUAL.ema;if(QUAL.lock){if(QDRS.s<1){QDRS.s=1;applyQual();}return;}
  if(QDRS.s<1)QUAL.good=0;   /* the governor only climbs back up once dynamic resolution is back at full size (no tug of war between the two) */
  if(qualGov(QUAL,dt,fpsTarget())){const down=QUAL.stepAt!==QUAL.upAt;applyQual();if(down&&!QUAL.hinted&&G&&!G.over){QUAL.hinted=1;try{pushLog('Switched to lighter graphics to stay smooth');}catch(e){}}}
  drsTick(dt);}
/* Dynamic resolution (Stalingrad lane A, 2026-12-19): the last rung under the governor. Only once the governor has used up its own
   ladder (lightest level) AND the frame is still late while the game code has time to spare (the graphics card is the bottleneck),
   the render size steps down in 7.5% steps to 70% of that level's size (about 60% of full on the lightest level); it steps back up
   after a calm spell (4 s, doubling up to 40 s whenever a step up had to be undone soon after, so it never oscillates), never more
   often than every 1.8 s across both qualGov and QDRS. Auto/Low only (High/Medium/Ultra are fixed), never on phones. View only. */
const QDRS={s:1,bad:0,good:0,at:-99,upAt:-99,wait:4,MIN:.7,STEP:.075};
function drsTick(dt){const D=QDRS,t=QUAL.t||0;let ph=false;try{ph=!!GFX_PHONE;}catch(e){}
  const top=QUAL.lv>=QUAL.caps.length-1;if(ph||!top){D.bad=D.good=0;if(D.s<1){D.s=1;D.at=t;applyQual();}return;}
  const T=fpsTarget(),slow=QUAL.ema>1/(T*.9),gpu=QUAL.cost<.6/T,calm=QUAL.ema<=1/(T*.99)&&QUAL.cost<.55/T;
  if(slow&&gpu){D.bad+=dt;D.good=0;}else if(calm){D.good+=dt;D.bad=Math.max(0,D.bad-dt);}else{D.bad=Math.max(0,D.bad-dt);D.good=0;}
  if(D.s>=1&&t-D.at>60)D.wait=4;
  if(t-Math.max(D.at,QUAL.stepAt||-99)<1.8)return;
  if(D.bad>1.2&&D.s>D.MIN+1e-3){D.s=Math.max(D.MIN,Math.round((D.s-D.STEP)*1000)/1000);if(t-D.upAt<15)D.wait=Math.min(40,D.wait*2);D.bad=D.good=0;D.at=t;QUAL.ema=1/T;applyQual();return;}
  if(D.good>D.wait&&D.s<1){D.s=Math.min(1,Math.round((D.s+D.STEP)*1000)/1000);D.good=0;D.at=D.upAt=t;applyQual();}}
/* one heavy periodic job per frame (panel refresh, fog-of-war repaint, minimap, production badges, top bar): they used to land in the
   same frame now and then and make one long frame (a visible hitch). Each job takes the token; a job that finds it taken waits for a
   later frame unless it is overdue. Reset at the top of every frame in loop() (08-ui.js). View only. */
const FJ={n:0,hold:0};let _rfStart=0;
function applyQual(){POST.aoOn=fxLv()<2;const k=QUAL.lv+'|'+QUAL.caps[QUAL.lv]+'|'+QDRS.s;if(QUAL.rk===k&&R3)return;QUAL.rk=k;resize();}   // an effects-only step keeps the resolution: no need to rebuild the picture buffers (that cost one long frame per step)
let CV_RECT=null,hdpr=1;function cvRect(){return CV_RECT||(CV_RECT=cv.getBoundingClientRect());}function cvRectInv(){CV_RECT=null;}
const _RSZ={w:0,h:0,d:0,r3:null};
function resize(){const r=cv.getBoundingClientRect();CV_RECT=r;const rawDpr=window.devicePixelRatio||1;hdpr=Math.min(2,rawDpr);const _rg=(typeof SET!=='undefined'&&SET)?SET.gfx:'';let ph=false;try{ph=!!GFX_PHONE;}catch(e){}const dprCap=ph?2:(_rg==='ultra'?2:_rg==='high'?1.5:1.25);const baseDpr=Math.min(dprCap,rawDpr);dpr=Math.max(.5,baseDpr*(ph?Math.max(.85,QUAL.caps[QUAL.lv]):QUAL.caps[QUAL.lv]*QDRS.s));/* phones stay sharp (Abdullah 2026-10-29: Low looked bad); Auto caps 3D DPR at 1.25x so 1440p/4K/HiDPI laptops stay silky while HUD stays native hdpr */VW=Math.max(1,r.width);VH=Math.max(1,r.height);
  /* nothing changed (a layout observer firing at the same size): keep the drawing buffers instead of reallocating them (one long frame each time) */
  if(R3&&_RSZ.r3===R3&&_RSZ.w===VW&&_RSZ.h===VH&&_RSZ.d===dpr&&_RSZ.lv===QUAL.lv&&_RSZ.g===_rg&&_RSZ.rt===POST.rt&&hud.width===Math.round(VW*hdpr)&&hud.height===Math.round(VH*hdpr))return;
  if(R3){R3.setPixelRatio(dpr);R3.setSize(VW,VH,false);if(POST.rt)sizePost();CAM.aspect=VW/VH;CAM.updateProjectionMatrix();_RSZ.r3=R3;_RSZ.w=VW;_RSZ.h=VH;_RSZ.d=dpr;_RSZ.lv=QUAL.lv;_RSZ.g=_rg;_RSZ.rt=POST.rt;}
  {const hw=Math.round(VW*hdpr),hh=Math.round(VH*hdpr);if(hud.width!==hw)hud.width=hw;if(hud.height!==hh)hud.height=hh;}}
// the player can pull the camera higher (ZMAX) and tilt it (cam.tilt: Shift+wheel, Page Up/Down, two fingers up/down) - Abdullah 2026-10-29
const ZMIN=90;const ZMAX=3400;function zmax(){try{return Math.max(ZMAX,Math.min(6200,Math.round(MAPW*.55)));}catch(e){return ZMAX;}}function tiltBy(v){cam.tilt=Math.max(-.75,Math.min(1.3,(cam.tilt||0)+v));}
const CAMK={x:0,y:0,vx:0,vy:0};function camKick(dx,dy,s){if(!s)return;const len=Math.hypot(dx,dy);if(len<1e-4)return;const cs=Math.min(4.5,Math.abs(s))*(s<0?-1:1);CAMK.vx=Math.max(-24,Math.min(24,CAMK.vx+(dx/len)*cs*2.2));CAMK.vy=Math.max(-24,Math.min(24,CAMK.vy+(dy/len)*cs*2.2));}
const CAMI={on:0,t:0,d:2.0,x0:0,y0:0,x1:0,y1:0,d0:460,d1:300,yaw0:0,yaw1:0};
function startCamIntro(x,y){if(typeof KC!=='undefined'&&KC.on)return;CAMI.on=1;CAMI.t=0;CAMI.x1=x;CAMI.y1=y;CAMI.x0=x+65;CAMI.y0=y+95;CAMI.d0=Math.max(460,cam.dist*1.48);CAMI.d1=cam.dist;CAMI.yaw0=CAMI.yaw1=cam.yaw||0;cam.x=cam.tx=CAMI.x0;cam.y=cam.ty=CAMI.y0;cam.dist=cam.td=CAMI.d0;cam.yaw=cam.tyaw=CAMI.yaw0;}
function cancelCamIntro(){CAMI.on=0;}
function placeCam(){const d=cam.dist,kz=Math.max(0,Math.min(1,(d-110)/(700-110)));/* cinematic default (presentation, Abdullah 2026-11-13 21:24 "Lower & closer, free zoom"): low pitch up close, the old high view far out; never below ~10 units over the ground */let p=Math.max(.15+kz*.63,Math.asin(Math.min(1,10/d)));p=cam.free?Math.max(.08,Math.min(1.5,cam.pitch)):Math.max(.2,Math.min(1.55,p+(cam.tilt||0)));{const nn=Math.max(2,Math.min(80,d*.04));if(Math.abs(CAM.near-nn)>.25){CAM.near=nn;CAM.updateProjectionMatrix();}}if(typeof SCN!=='undefined'&&SCN&&SCN.fog){const f=SCN.fog,ex=Math.max(0,d-1300)*1.45;if(f._set!==f.near){f.n0=f.near;f.f0=f.far;f._zoomEx=-1;}if(f._zoomEx!==ex){f.near=f.n0+ex;f.far=f.f0+ex;f._set=f.near;f._zoomEx=ex;if(typeof WATER!=='undefined'&&WATER&&WATER.material&&WATER.material.uniforms.fogNF)WATER.material.uniforms.fogNF.value.set(f.near,f.far);}}/* zoomed far out, push the haze back so the battlefield stays clear */cam.x=Math.max(0,Math.min(MAPW,cam.x));cam.y=Math.max(Math.min(60+cam.dist*.5,MAPH/2),Math.min(MAPH+120,cam.y));{const lo=Math.min(cam.dist*.55,MAPW/2);cam.x=Math.max(lo,Math.min(MAPW-lo,cam.x));}
  const shA=shake>.15?Math.min(4.5,shake)*Math.min(1,d/360):0,sx=(shA>0?rnd(-shA,shA):0)+CAMK.x,sy=(shA>0?rnd(-shA,shA):0)+CAMK.y;
  const gh0=(typeof G!=='undefined'&&G&&G.hgrid&&typeof groundH==='function')?Math.max(0,groundH(cam.x,cam.y)):0;
  {const ry=camYaw(),hd=Math.cos(p)*d,cx=cam.x+sx+Math.sin(ry)*hd,cz=cam.y+Math.cos(ry)*hd+sy;
    const ghC=(typeof G!=='undefined'&&G&&G.hgrid&&typeof groundH==='function')?Math.max(0,groundH(cx,cz)):0;
    CAM.position.set(cx,Math.max(gh0+Math.sin(p)*d,ghC+12),cz);}/* battle view turns with cam.yaw (Q), photo mode orbits with cam.ryaw */CAM.lookAt(cam.x+sx,gh0,cam.y+sy);CAM.updateMatrixWorld();if(window.SKY)SKY.position.copy(CAM.position);
  SUN.position.set(cam.x+SUNOFF[0],SUNOFF[1],cam.y+SUNOFF[2]);SUN.target.position.set(cam.x,gh0,cam.y);if(typeof FILL!=='undefined'&&FILL){FILL.position.set(cam.x-SUNOFF[0],Math.max(520,SUNOFF[1]*.85),cam.y-SUNOFF[2]);FILL.target.position.set(cam.x,gh0,cam.y);}const hs=d<450?Math.max(150,d*.82+Math.max(0,d-260)*.48):Math.min(2800,d*1.05),hq=Math.pow(2,Math.ceil(Math.log2(hs)*8)/8),sc=SUN.shadow.camera;if(sc.right!==hq){sc.left=-hq;sc.right=hq;sc.top=hq;sc.bottom=-hq;sc.updateProjectionMatrix();SUN.shadow.normalBias=hq<250?.58:.85;}
  {const rv=camVec(100,0);TMP.set(cam.x+sx,gh0,cam.y+sy).project(CAM);const ax=TMP.x,ay=TMP.y;TMP.set(cam.x+sx+rv.x,gh0,cam.y+sy+rv.y).project(CAM);PPU=Math.max(.02,Math.hypot((TMP.x-ax)*VW/2,(TMP.y-ay)*VH/2)/100);}}
// Smooth camera: jumps (minimap, Home, squad hotkeys), scrolling and zoom set a target and the camera eases toward it
// every frame (frame-rate independent). Anything that moves the camera directly is respected.
// Camera rotation (Q, Abdullah 2026-11-07): cam.yaw = battle view heading in radians (0 = north up, negative = turned
// clockwise), eased toward cam.tyaw; photo mode orbits with its own cam.ryaw (starting from cam.yaw). View only.
function camYaw(){return cam.free?cam.ryaw||0:cam.yaw||0;}
// a screen-space offset (r = to the right, u = up the screen) as a world offset for the current view rotation
const _camV={x:0,y:0};
function camVec(r,u){const a=camYaw(),c=Math.cos(a),n=Math.sin(a);_camV.x=r*c-u*n;_camV.y=-r*n-u*c;return _camV;}
const CAMS={vx:0,vy:0,acc:7,dec:8};   // camera pan glide velocity (camGlide in 08-ui; controlsfeel)
function centerOn(x,y,instant){cancelCamIntro();camTarget();CAMS.vx=CAMS.vy=0;/* a jump stops any glide */{const o=camVec(0,cam.td*.08);cam.tx=x+o.x;cam.ty=y+o.y;}if(instant||!G||G.t<.6){cam.x=cam.tx;cam.y=cam.ty;cam._xl=cam.x;cam._yl=cam.y;}}
function camTarget(){if(cam.tx==null||cam.x!==cam._xl||cam.y!==cam._yl){cam.tx=cam.x;cam.ty=cam.y;}if(cam.td==null||cam.dist!==cam._dl)cam.td=cam.dist;}
function camTick(dt){if(CAMI.on){CAMI.t+=dt;const k=Math.min(1,CAMI.t/CAMI.d),e=1-Math.pow(1-k,3);cam.x=cam.tx=CAMI.x0+(CAMI.x1-CAMI.x0)*e;cam.y=cam.ty=CAMI.y0+(CAMI.y1-CAMI.y0)*e;cam.dist=cam.td=CAMI.d0+(CAMI.d1-CAMI.d0)*e;cam.yaw=cam.tyaw=CAMI.yaw0+(CAMI.yaw1-CAMI.yaw0)*e;cam._xl=cam.x;cam._yl=cam.y;cam._dl=cam.dist;if(k>=1)CAMI.on=0;}
  camTarget();const k=1-Math.exp(-dt*9),kz=1-Math.exp(-dt*(SET.mCam===0?11:8));/* wheel zoom eases toward the cursor (controlsfeel: a touch softer with Camera smoothing on) */if(cam.tyaw!=null&&cam.tyaw!==cam.yaw){cam.yaw=(cam.yaw||0)+(cam.tyaw-(cam.yaw||0))*(1-Math.exp(-dt*10));if(Math.abs(cam.tyaw-cam.yaw)<.002)cam.yaw=cam.tyaw;}cam.x+=(cam.tx-cam.x)*k;cam.y+=(cam.ty-cam.y)*k;cam.dist+=(cam.td-cam.dist)*kz;
  if(CAMK.x||CAMK.y||CAMK.vx||CAMK.vy){const kdt=Math.min(dt,.04);CAMK.vx+=(-CAMK.x*64-CAMK.vx*14)*kdt;CAMK.vy+=(-CAMK.y*64-CAMK.vy*14)*kdt;CAMK.x=Math.max(-5.5,Math.min(5.5,CAMK.x+CAMK.vx*kdt));CAMK.y=Math.max(-5.5,Math.min(5.5,CAMK.y+CAMK.vy*kdt));if(Math.hypot(CAMK.x,CAMK.y,CAMK.vx,CAMK.vy)<.02)CAMK.x=CAMK.y=CAMK.vx=CAMK.vy=0;}
  if(Math.abs(cam.tx-cam.x)<.05)cam.x=cam.tx;if(Math.abs(cam.ty-cam.y)<.05)cam.y=cam.ty;if(Math.abs(cam.td-cam.dist)<.05)cam.dist=cam.td;cam._xl=cam.x;cam._yl=cam.y;cam._dl=cam.dist;}
// which city building is under the cursor (rooftops included)
const _swV=new THREE.Vector2(),_swO=new THREE.Vector3(),_hudP={x:0,y:0,z:0},_hudP2={x:0,y:0,z:0};
function civUnder(sx,sy,w){if(!G.civ||!G.civ.length)return null;
  if(G.civAt&&CAM){_swV.set(sx/VW*2-1,-(sy/VH)*2+1);RAY.setFromCamera(_swV,CAM);const o=RAY.ray.origin,d=RAY.ray.direction;
    if(d.y<-1e-4){const t0=Math.max(0,(150-o.y)/d.y),t1=Math.max(t0,(-20-o.y)/d.y),dt=(t1-t0)/18;
      for(let i=0;i<=18;i++){const t=t0+dt*i,px=o.x+d.x*t,py=o.y+d.y*t,pz=o.z+d.z*t;
        if(px<0||pz<0||px>=MAPW||pz>=MAPH)continue;const c=civAtXY(px,pz);
        if(c&&py<=groundH(c.x,c.y)+(c.h||18)+2&&Math.abs(px-c.x)<=c.w*.55+4&&Math.abs(pz-c.y)<=c.d*.55+4)return c;}}}
  return w?civAtXY(w.x,w.y):null;}
// the ground point under a screen pixel. orderfeel 2026-11-13: it used to hit a flat plane at height 0, so on raised ground a
// click (and its order marker) landed well beyond the cursor; now it walks the ray down onto the real terrain height
function screenToWorld(sx,sy){if(!CAM)return null;_swV.set(sx/VW*2-1,-(sy/VH)*2+1);RAY.setFromCamera(_swV,CAM);if(!RAY.ray.intersectPlane(GPLANE,_swO))return null;
  const o=RAY.ray.origin,d=RAY.ray.direction;if(d.y>-1e-4)return{x:_swO.x,y:_swO.z};let h=0,x=_swO.x,y=_swO.z;
  for(let i=0;i<8;i++){const g=Math.max(groundH(x,y),typeof WL==="number"?WL:-1e9);if(!isFinite(g))break;const nh=h+(g-h)*.85;if(Math.abs(nh-h)<.3)break;h=nh;const t=(h-o.y)/d.y;if(!(t>0))break;x=o.x+d.x*t;y=o.z+d.z*t;}
  return{x,y};}
function toScreen0(x,h,y,out){if(!CAM){out.x=-1e9;out.y=-1e9;out.z=2;return out;}TMP.set(x,h,y).project(CAM);out.x=(TMP.x+1)/2*VW;out.y=(1-TMP.y)/2*VH;out.z=TMP.z;return out;}
function toScreen(x,h,y){if(!CAM)return{x:-1e9,y:-1e9,z:2};TMP.set(x,h,y).project(CAM);return{x:(TMP.x+1)/2*VW,y:(1-TMP.y)/2*VH,z:TMP.z};}
function vis(e){return e.team===ME||e.vis;}
function entHeightMid(e){return e.isB?BH[e.kind]*.6:(e.s.dom==='air'?10:6);}
const _OS=new THREE.Vector3();function onScr(x,h,y,m){if(!CAM)return true;_OS.set(x,h,y).project(CAM);return _OS.z<1&&Math.abs(_OS.x)<1+m&&Math.abs(_OS.y)<1+m;}
// Posture target for a standing squad (render only): pinned down = prone, firing from cover = crouched. The cover lookup is
// cached for a second per squad.
function SET_POSTURE(){return !window.NOPOSTURE;}
function squadPost(e,o){if((e.supp||0)>.5)return 1;if(G.t-(e.lastFire||-9)>3)return 0;const ud=o.userData;if(!(G.t-(ud.cvT||-9)<1)){ud.cvT=G.t;try{ud.cv=coverAt(e.x,e.y)?1:0;}catch(_){ud.cv=0;}}return ud.cv?.5:0;}
/* soldiers who step out of sight into a house, dugout, tunnel or vehicle keep their 3D figure (hidden) for up to 90 s: rebuilding
   it when they come out made a new skeleton texture and re-sent the soldier shape to the card - a squad leaving a shelled
   house in the middle of a strike was several new GPU objects in one frame (view only, nothing here touches the battle) */
const PARK=new Map();
/* smoothaudit (2026-11-17): three.js r186 still walks every child of an object whose matrixWorldAutoUpdate is off (it only skips that
   object's own world matrix), so the ~340 units off screen still had all their parts and bones recomputed every frame (~65 000 of
   ~73 000 matrix updates in an 8-player battle, the biggest single cost of a frame). A hidden unit/building now skips its whole
   subtree; it is marked so the first frame it shows again recomputes everything. View only. */
/* smoothaudit: a soldier figure has ~49 bones but the walk/posture code only ever turns the 9 in its legs table (legs, hips, spine,
   chest); the other ~40 (arms, hands, fingers, head) keep the pose they were built with, yet three.js re-composed their matrices
   every frame for every visible soldier. They are now computed once (the first frame the figure is drawn) and then left alone. */
function boneKeep(){this.matrixWorldNeedsUpdate=true;}   // the local matrix stays as composed; the world matrix still follows the parent (render and updateWorldMatrix paths)
function boneFreeze(m,W){const keep=new Set();for(const k in W){const j=W[k];if(j&&j.b)keep.add(j.b);}m.traverse(q=>{if(q.isBone&&!keep.has(q)&&q.matrixAutoUpdate){q.updateMatrix();q.updateMatrix=boneKeep;}});boneHide(m);m.userData.bfz=1;}
/* smooth-render: a bone with no mesh anywhere below it draws nothing, but three.js still walked it in every pass (depth pre-pass, shadow pass,
   colour pass, soft-shadow pass: ~35 of a soldier's ~41 objects x 4 walks). Hidden bones are skipped by all of them at the first check; their
   matrices are still updated (skinning reads them) because updateMatrixWorld does not look at 'visible'. View only. */
function boneHide(m){const f=q=>{let has=!!q.isMesh;const c=q.children;for(let i=0;i<c.length;i++)if(f(c[i]))has=true;if(q.isBone&&!has)q.visible=false;return has;};f(m);}
/* smooth-render B (rigid figures): a soldier standing still (nothing turned his bones this frame or last) is one solid piece. His ~40 bone
   matrices and ~40 tree visits were still recomputed every frame (about 40% of a big fight's frame). Once a figure has been still for two
   frames its bones are measured once against the figure (K = bone x inverse-bind, kept in RGS per skinned mesh) and its drawn parts
   (skinned body, helmet/pack meshes) once (RGC); then three.js only recomputes the figure's own matrix and the few drawn parts, and the
   instanced soldier batch (solbFill) builds the bone texture rows as figure matrix x K. Any pose change (walk, crouch, reload...) switches
   it back at once; a material swap, SOLB off or an animated (mixer) figure never goes rigid. View only; same pictures as before. */
const RG={on:true},RGS=new WeakMap();let WCH=0,RGQ=0;   // RGQ: figures measured this frame (at most 12, so a whole wave settling at once never makes one slow frame)
function rgUMW(force){const f=RGS.get(this);
  if(!f||!SOLB.on){Object.getPrototypeOf(this).updateMatrixWorld.call(this,force);return;}
  if(this.matrixAutoUpdate)this.updateMatrix();
  if(this.matrixWorldNeedsUpdate||force){if(this.matrixWorldAutoUpdate===true){if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);}this.matrixWorldNeedsUpdate=false;force=true;}
  const L=f.L,mw=this.matrixWorld;
  for(let i=0;i<L.length;i+=2){const n=L[i];if(n.isSkinnedMesh&&n.material!==n.userData.solMat){/* not drawn by the batch: needs real bones */rgOff(this,this.userData);Object.getPrototypeOf(this).updateMatrixWorld.call(this,true);return;}}
  if(force)for(let i=0;i<L.length;i+=2){const n=L[i];n.matrixWorld.multiplyMatrices(mw,L[i+1]);}}
function rgOff(m,ud){if(ud.rgA){ud.rgA=0;delete m.updateMatrixWorld;}ud.rgS=0;}
const _RG_INV=new THREE.Matrix4(),_RG_R=new THREE.Matrix4();
function rgBuild(m){m.updateWorldMatrix(true,true);if(!m.matrixWorld.determinant())return false;_RG_INV.copy(m.matrixWorld).invert();const inv=_RG_INV,R=_RG_R,prev=RGS.get(m);let mi=0,ki=0;
  let ok=!!(prev&&prev.L&&prev.K);if(ok){const L=prev.L,K=prev.K;m.traverse(q=>{if(q===m||!q.isMesh||!ok)return;if(mi>=L.length||L[mi]!==q){ok=false;return;}L[mi+1].multiplyMatrices(inv,q.matrixWorld);mi+=2;
    if(q.isSkinnedMesh&&q.skeleton){const B=q.skeleton.bones,I=q.skeleton.boneInverses,n16=B.length*16;if(ki>=K.length||K[ki]!==q||K[ki+1].length!==n16){ok=false;return;}const a=K[ki+1];for(let j=0;j<B.length;j++){R.multiplyMatrices(inv,B[j].matrixWorld).multiply(I[j]);R.toArray(a,j*16);}ki+=2;}});
  if(ok&&mi===L.length&&ki===K.length)return true;}
  const L=[],K=[];
  m.traverse(q=>{if(q===m||!q.isMesh)return;L.push(q,new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld));
    if(q.isSkinnedMesh&&q.skeleton){const B=q.skeleton.bones,I=q.skeleton.boneInverses,a=new Float32Array(B.length*16);for(let j=0;j<B.length;j++){R.multiplyMatrices(inv,B[j].matrixWorld).multiply(I[j]);R.toArray(a,j*16);}K.push(q,a);}});
  if(!K.length)return false;const f={L,K};RGS.set(m,f);for(let i=0;i<K.length;i+=2)RGS.set(K[i],{f:m,K:K[i+1]});return true;}
function rgTick(m,ud,W,on,c0,o){
  if(!RG.on||!W||o.userData.mixers||!SOLB.on){if(ud.rgA)rgOff(m,ud);return;}
  if(WCH!==c0){rgOff(m,ud);return;}   // a bone turned this frame: back to the normal path
  if(!on){if(!ud.rgA)ud.rgS=0;return;}
  if(ud.rgA)return;if((ud.rgS=(ud.rgS||0)+1)<2||RGQ>=12)return;RGQ++;
  if(rgBuild(m)){ud.rgA=1;m.updateMatrixWorld=rgUMW;}else ud.rgS=-60;}   // rebuilt every time a figure settles: the pose it settles in is the one measured
function umwVis(f){if(!this.visible){this.matrixWorldNeedsUpdate=true;return;}Object.getPrototypeOf(this).updateMatrixWorld.call(this,f);}
const _liveSet=new Set(),_selSet=new Set(),_INF_CLS=new Set(['inf','at','hero','hacker']),_mkE=[],_mkD=[],_mkU=[],_mkD2=[],_ashQ=new THREE.Quaternion(),_ashYq=new THREE.Quaternion(),_ashV=new THREE.Vector3(),_ashUp=new THREE.Vector3(0,1,0);let _syncFr=0;const MK_BUDGET=3;
function syncEnt(e,o,dt,d2C,on,ghIn){
    o.visible=true;o.matrixWorldAutoUpdate=true;if(o.updateMatrixWorld!==umwVis)o.updateMatrixWorld=umwVis;
    if(MODE==='client'&&!e.isB&&e.s&&e.s.dom==='air'&&e.s.cap){const tgt=e.landed?0:1;if(e.altK==null)e.altK=tgt;else if(e.altK>tgt)e.altK=Math.max(tgt,e.altK-dt*.85);else if(e.altK<tgt)e.altK=Math.min(tgt,e.altK+dt*.95);}
    const P=o.userData.parts;let gh=ghIn!==undefined?ghIn:unitH(e),iva=e.va,itang=e.tang,ialt=e.altK;{let ex=e.x,ey=e.y;if(MODE!=='client'&&!e.isB&&e.ox!=null){const dx=e.x-e.ox,dy=e.y-e.oy;if(dx*dx+dy*dy<900){const a=G.alpha??1;ex=e.ox+dx*a;ey=e.oy+dy*a;if(e._ova!=null)iva=lerpA(e._ova,e.va,a);if(e._otang!=null&&e.tang!=null)itang=lerpA(e._otang,e.tang,a);if(e._oalt!=null&&e.altK!=null){ialt=e._oalt+(e.altK-e._oalt)*a;if(e.s&&e.s.dom==='air'&&e.s.cap){const g0=groundH(ex,ey),b0=g0+1,ek=Math.max(0,Math.min(1,e.altK)),ik=Math.max(0,Math.min(1,ialt)),es=ek*ek*(3-2*ek),is=ik*ik*(3-2*ik);if(es>1e-4)gh=b0+(gh-b0)*(is/es);else gh=b0+(55+Math.sin(G.t*2+e.id)*2)*is;}}}}if(!e.isB&&e.s&&e.s.dom==='air'&&!e.landed){const ud=o.userData;if(ud.airH==null||Math.abs(gh-ud.airH)>95)ud.airH=gh;else ud.airH+=(gh-ud.airH)*Math.min(1,dt*(e.kind==='jet'?4.5:5.5));gh=ud.airH;}o.position.set(ex,gh-(G.dugN&&!e.isB?holeDrop(e):0),ey);if(o.userData.walker&&!o.userData.toss){/* drawing only: foot soldiers glide through small position/height jitter (crowd pushes, bridge ends, snapshot steps) - never touches the simulation */const ud=o.userData;if(ud.sx===undefined||Math.abs(ud.sx-ex)>24||Math.abs(ud.sz-ey)>24){ud.sx=ex;ud.sz=ey;ud.sh=gh;}else{const k=1-Math.exp(-dt*26);ud.sx+=(ex-ud.sx)*k;ud.sz+=(ey-ud.sz)*k;const dh=gh-ud.sh;ud.sh=Math.abs(dh)>9?gh:ud.sh+dh*(1-Math.exp(-dt*16));}o.position.set(ud.sx,ud.sh,ud.sz);}}{const ts=o.userData.toss;if(ts){ts.vh-=260*dt;ts.h+=ts.vh*dt;ts.r+=ts.sp*dt;if(ts.h<=0){o.userData.toss=null;if(P.body)P.body.rotation.z=0;}else{o.position.y+=ts.h;if(P.body)P.body.rotation.z=ts.r;}}}
    if(!e.isB&&P.pennant&&d2C<520*520&&((e.id^_syncFr)&1)===0){const g=P.pennant.geometry.attributes.position,b=P.pennant.userData.base,t=G.t*(7+(e.v||0)*.08)+e.id;for(let i=0;i<g.count;i++){const x=b[i*3];g.array[i*3+2]=Math.sin(x*.9-t)*x*.12;}g.needsUpdate=true;}
    if(e.isB&&P.flag&&d2C<650*650&&((e.id^_syncFr)&1)===0){const g=P.flag.geometry.attributes.position,b=P.flag.userData.base||(P.flag.userData.base=Float32Array.from(g.array)),t=G.t*4+e.id;for(let i=0;i<g.count;i++){const x=b[i*3];g.array[i*3+2]=Math.sin(x*.55-t)*x*.09;}g.needsUpdate=true;P.flag.rotation.y=.5+Math.sin(G.t*.3+e.id)*.25;}
    if(e.isB&&e.built>=1){const f=e.hp/e.max,lv=f<.3?2:f<.6?1:0,ud=o.userData;if((ud.dmg||0)<lv){mats();for(let q=ud.dmg||0;q<lv;q++){const h=e.size/2;for(let j=0;j<3;j++){const a=Math.random()*6.28,r=h*(1+Math.random()*.35),x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r;scorch(x,y,rnd(12,18));const gD=typeof addonGeo==='function'?addonGeo('bld_dmg_'+((q*3+j)%3),()=>{const B=Bld(),R=mulberry((q*3+j+1)*97);for(let c=0;c<6;c++){const sz=3+R()*4;B.box(sz,sz*.6,sz*(.6+R()*.8),(R()-.5)*12,sz*.3,(R()-.5)*12,R()<.5?'#4a4640':'#1f1d1a',(R()-.5)*.8,R()*6,(R()-.5)*.8);}return B.geo();}):(()=>{const B=Bld();for(let c=0;c<6;c++){const sz=rnd(3,7);B.box(sz,sz*.6,sz*rnd(.6,1.4),rnd(-6,6),sz*.3,rnd(-6,6),Math.random()<.5?'#4a4640':'#1f1d1a',rnd(-.4,.4),rnd(0,6),rnd(-.4,.4));}return B.geo();})();const m=mesh(gD);m.position.set(Math.cos(a)*r,0,Math.sin(a)*r);m.rotation.y=Math.random()*6.28;m.castShadow=true;o.add(m);(ud.debris=ud.debris||[]).push(m);}}ud.dmg=lv;}
      else if((ud.dmg||0)>lv&&f>.95){for(const m of ud.debris||[])o.remove(m);ud.debris=[];ud.dmg=0;}}
    if(e.isB){const k=e.built<1,bs=e.kind==='garrison'?1:BSC;o.scale.set(bs,(k?Math.max(.12,e.built):1)*bs,bs);P.scaf.visible=k;P.scaf.scale.y=bs/o.scale.y;P.scaf.position.y=0;if(k&&!e.stall&&typeof bfWeldTick==='function')bfWeldTick(e,gh,dt);{const dl=o.userData.dmg|0;if(dl>=2&&!k){o.scale.y*=.94;o.rotation.z=((e.id%5)-2)*.007;o.rotation.x=((e.id%3)-1)*.006;}else if(o.rotation.z||o.rotation.x){o.rotation.z=0;o.rotation.x=0;}}   // stage 3: the roof sags and the walls lean
      if(P.gun)P.gun.rotation.y=-e.ang;if(e.kind==='sam'&&(P.rail||P.gun)){const sf=(G.t-(e.lastFire||-9)<3||!!e.lastV||((e.icCd||0)>G.t))?1:0,sk=o.userData.samP=(o.userData.samP||0)+(sf-(o.userData.samP||0))*Math.min(1,dt*4.5);if(P.rail){const r0=P.rail.userData.r0??.62,r1=P.rail.userData.r1??.88;P.rail.rotation.z=r0+(r1-r0)*sk;}else P.gun.rotation.z=.22*sk;}if(P.dish)P.dish.rotation.y+=dt*(o.userData.parts.dish.isGroup?.5:1.6);if(P.crane)P.crane.rotation.y=Math.sin(G.t*.2+e.id)*1.1;
      if(e.surgeT>G.t&&!k&&inView(e.x,e.y,.25)&&Math.random()<dt*10)part({x:e.x+rnd(-e.size*.3,e.size*.3),y:e.y+rnd(-e.size*.3,e.size*.3),h:gh+22,vx:rnd(-8,8),vy:rnd(-8,8),vh:rnd(14,28),add:true,c:[.45,1.4,2.8],s:rnd(2,3.5),d:.45,a:.8});
      if(P.da){const T=G.teams[e.team],f=e.chg!=null?e.chg:(T.charge/T.sup.charge);P.da.position.x=-9-f*16;P.db.position.x=9+f*16;P.missile.position.y=-20+f*24+(P.hy||0);
        if(P.siloGlow){const sg=Math.max(0,Math.min(1,(f-.35)/.55))*(.85+.15*Math.sin(G.t*4.2+e.id));P.siloGlow.visible=sg>.01&&!k;if(P.siloGlow.visible&&P.siloGlow.userData.mats){const ms=P.siloGlow.userData.mats;ms[0].opacity=sg*.92;if(ms[1])ms[1].opacity=sg*.52;}}
        if(f>.72&&!k&&inView(e.x,e.y,.25)&&Math.random()<dt*16){const sy=gh+((P.hy||0)+28.5)*bs;part({x:e.x+rnd(-10,10),y:e.y+rnd(-10,10),h:sy,vx:rnd(-6,6),vy:rnd(-6,6),vh:rnd(8,16),rise:rnd(16,26),c:[.92,.95,.99],c2:[.80,.84,.90],ck:.4,s:rnd(5.5,10.5),g:10,d:rnd(1.2,1.9),a:.46*Math.min(1,(f-.72)/.28),fxk:1});}}
      if(!k){const f=e.hp/e.max,ud=o.userData;
        if(e.built>=1&&f<.6){const burn=f<.4;
          if(ud.fT==null||e.hp<(ud.fHp??e.max)-.5||(burn&&!ud.fBurn))ud.fT=G.t;ud.fHp=e.hp;ud.fBurn=burn;
          const fk=burn?Math.max(0,Math.min(1,(7-(G.t-ud.fT))/2.2)):0,sk=Math.max(0,Math.min(1,(7.5-(G.t-ud.fT))/2.2));
          if(burn&&inView(e.x,e.y,.2)){if(!e.fires){const R=mulberry(e.id*17+3);e.fires=[];for(let q=0;q<3;q++){const edge=q===2;e.fires.push([(R()-.5)*e.size*(edge?.9:.5),(R()-.5)*e.size*(edge?.9:.5),edge?BH[e.kind]*(.3+R()*.3):BH[e.kind]*(.85+R()*.25)]);}}
            const nf=f<.2?3:f<.3?2:1;for(let q=0;q<nf;q++){const [fx,fy,fh]=e.fires[q];if(fk>0&&Math.random()<dt*16*fk){part({x:e.x+fx+rnd(-3,3),y:e.y+fy+rnd(-3,3),h:gh+fh,vh:rnd(12,26),rise:rnd(16,26),add:true,c:Math.random()<.5?C_FIRE:C_FIRE2,s:rnd(7,13)*(.5+.5*fk),g:-3,d:rnd(.4,.8),a:.9*fk});}
              if(sk>0&&Math.random()<dt*5*sk)part({x:e.x+fx,y:e.y+fy,h:gh+fh+6,vx:3,rise:rnd(36,50),c:C_DARK,c2:[.36,.35,.33],ck:.35,s:rnd(7,11)*(.6+.4*sk),g:10,d:rnd(.8,1.3),a:.4*sk});
              if(fk>0&&Math.random()<dt*2.5*fk)part({x:e.x+fx,y:e.y+fy,h:gh+fh,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(30,70),add:true,c:C_SPARK,s:1.3,f:.6,grav:1,d:rnd(.4,.8)});}
            if(fk>0&&e.fires&&Math.random()<dt*1.2*fk){const L=LIGHTS&&LIGHTS.find(l=>l.intensity<.05*LUX);if(L){L.position.set(e.x+e.fires[0][0],gh+e.fires[0][2]+6,e.y+e.fires[0][1]);L.color.setRGB(1,.55,.2);L.intensity=1.6*LUX*fk;L.distance=120;L.userData.d=.9;L.userData.t=0;}}}
          if(fk>0&&f<.3&&Math.random()<dt*7*fk)part({x:e.x+rnd(-e.size*.3,e.size*.3),y:e.y+rnd(-e.size*.3,e.size*.3),h:gh+BH[e.kind]*rnd(.4,1),rise:20,add:true,c:C_FIRE,s:rnd(6,12)*(.5+.5*fk),g:-5,d:rnd(.3,.6),a:.9*fk});
          if(sk>0&&Math.random()<dt*(f<.3?9:4)*sk)part({x:e.x+rnd(-e.size*.3,e.size*.3),y:e.y+rnd(-e.size*.3,e.size*.3),h:gh+BH[e.kind]*rnd(.5,1),rise:rnd(30,44),c:f<.3?C_DARK:C_SMOKE,c2:[.46,.44,.41],ck:.35,s:rnd(7,11)*(.6+.4*sk),g:10,d:rnd(.7,1.2),a:.4*sk});
        }else{ud.fT=null;ud.fHp=e.hp;ud.fBurn=false;}
        if(e.kind==='factory'&&(e.busy||(e.q&&e.q.length))&&Math.random()<dt*5)part({x:e.x+28,y:e.y-26,h:gh+46,vx:rnd(2,8),rise:24,c:C_SMOKE,s:rnd(5,9),g:14,d:rnd(1.8,2.6),a:.45});
        if(P.bayGlow){const busy=!!(e.busy||(e.q&&e.q.length)),rollOn=typeof BFX!=='undefined'&&BFX.rolls&&(BFX.rolls.get(e.id)||0)>_syncNow,tg=rollOn?.85:busy?.22:0;const bg=o.userData.bglow=(o.userData.bglow||0)+(tg-(o.userData.bglow||0))*Math.min(1,dt*(rollOn?8:3.5));P.bayGlow.visible=bg>.01;if(P.bayGlow.visible&&P.bayGlow.userData.mats){const ms=P.bayGlow.userData.mats;ms[0].opacity=bg*.72;ms[1].opacity=bg*.42;ms[2].opacity=Math.min(1,bg*1.1);}}
        if(e.dis>G.t||e.disv){if(Math.random()<dt*10)part({x:e.x+rnd(-e.size*.4,e.size*.4),y:e.y+rnd(-e.size*.4,e.size*.4),h:gh+rnd(4,BH[e.kind]),vh:rnd(10,30),add:true,c:[.3,1,.5],s:rnd(2,3.5),d:rnd(.4,.9)});}
        if(e.charge||e.chv){if(Math.random()<dt*14)part({x:e.x+e.size*.45,y:e.y+e.size*.45,h:gh+4,add:true,c:[1,.2,.1],s:4,d:.12});}}
      if(P.padLights){const pl=P.padLights;
        if(k){pl.g.visible=false;}
        else{pl.g.visible=true;
          const off=!!(e.dis>G.t||e.disv||(e.team===ME&&_syncPwLow));
          let col=0x38ff7a,op=.5;
          if(off){col=0xea3c2c;op=.18+.16*(.5+.5*Math.sin(G.t*11+e.id*2.1));}
          else if(e.kind==='uplink'){const T=G.teams[e.team],f=e.chg!=null?e.chg:(T&&T.sup?T.charge/Math.max(1,T.sup.charge):0);
            if(f>=.995){col=0x38ff7a;op=.55+.30*Math.sin(G.t*6.5+e.id);}
            else{col=0xf2a830;op=.24+f*.32;}}
          else if(e.kind==='airfield'){
            if(e.busy||(e.q&&e.q.length)){col=0xf2b238;op=.34+.22*(.5+.5*Math.sin(G.t*5.5+e.id));}
            else{col=0x38f278;op=.42+.22*(.5+.5*Math.sin(G.t*3.2+e.id));}}
          pl.bm.color.setHex(col);pl.hm.color.setHex(col);pl.hm.opacity=op;}}}
    else{const s=e.s,c=s.cls,ud0=o.userData;
      // Purely visual shot detection & spring-damped recoil/suspension kick for heavy ground vehicles (never mutates sim state)
      if(s.dom==='ground'&&!_INF_CLS.has(s.cls)){
        const lf=e.lastFire,cdNow=e.cd||0;
        const fired=(lf!=null&&lf!==ud0._fireT&&G.t-lf<.28)||(cdNow>.35&&(ud0._pcd??0)<=.12&&G.t-(ud0._fireAt||-9)>.22);
        ud0._fireT=lf;ud0._pcd=cdNow;
        if(fired){ud0._fireAt=G.t;const kw=(s.wpn==='cannon'||c==='tank'||c==='arty')?1.0:(s.rocket?.58:s.armor==='heavy'?.72:.22),da=(itang??iva)-iva;
          ud0._rkPv=(ud0._rkPv||0)+Math.cos(da)*1.28*kw;ud0._rkRv=(ud0._rkRv||0)+Math.sin(da)*1.16*kw;
          ud0._rkB=Math.max(ud0._rkB||0,2.5*kw);ud0._rkBack=Math.max(ud0._rkBack||0,1.35*kw);ud0._rkDa=da;}
        if(ud0._rkP||ud0._rkPv||ud0._rkR||ud0._rkRv||ud0._rkB||ud0._rkBack){
          const kdt=Math.min(dt,.04);
          ud0._rkPv=(ud0._rkPv||0)+(-(ud0._rkP||0)*54-(ud0._rkPv||0)*9.2)*kdt;ud0._rkP=(ud0._rkP||0)+ud0._rkPv*kdt;
          ud0._rkRv=(ud0._rkRv||0)+(-(ud0._rkR||0)*54-(ud0._rkRv||0)*9.2)*kdt;ud0._rkR=(ud0._rkR||0)+ud0._rkRv*kdt;
          ud0._rkB=(ud0._rkB||0)*Math.exp(-kdt*11.5);ud0._rkBack=(ud0._rkBack||0)*Math.exp(-kdt*16);
          if(Math.abs(ud0._rkP)<1e-4&&Math.abs(ud0._rkPv)<1e-4){ud0._rkP=0;ud0._rkPv=0;}
          if(Math.abs(ud0._rkR)<1e-4&&Math.abs(ud0._rkRv)<1e-4){ud0._rkR=0;ud0._rkRv=0;}
          if(ud0._rkB<1e-3)ud0._rkB=0;if(ud0._rkBack<1e-3)ud0._rkBack=0;
          if(ud0._rkBack){const ang=itang??iva;o.position.x-=Math.cos(ang)*ud0._rkBack;o.position.z-=Math.sin(ang)*ud0._rkBack;}}}
      if(s.dom==='naval'){o.rotation.z=Math.sin(G.t*1.1+e.id)*.025;o.rotation.x=Math.sin(G.t*.8+e.id*2)*.02;o.position.y+=Math.sin(G.t*1.4+e.id)*.6;}const mv0=G.t-(e.mv||-9)<.15||(e.mvC>0);let yawT=iva;if(o.userData.model&&!P.turret&&!mv0&&itang!=null&&G.t-(e.lastFire||-9)<4&&s.dom!=='air')yawT=itang;
      if(o.userData.yaw==null||o.userData._off){o.userData.yaw=yawT;o.userData._off=0;}else o.userData.yaw=lerpA(o.userData.yaw,yawT,Math.min(1,dt*3.5));o.rotation.y=-o.userData.yaw;
      if(P.turret){const da=(itang??iva)-iva;P.turret.rotation.y=-da;if(s.dom==='ground'&&(s.armor==='heavy'||c==='tank'||c==='arty')){const tu=P.barrel||P.turret,bx0=tu.userData.bx0??(tu.userData.bx0=tu.position.x),bz0=tu.userData.bz0??(tu.userData.bz0=tu.position.z),rb=ud0._rkB||0;if(rb>1e-3){const rda=P.barrel?0:da;tu.position.x=bx0-Math.cos(rda)*rb;tu.position.z=bz0-Math.sin(rda)*rb;}else{tu.position.x=bx0;tu.position.z=bz0;}}}
      if(P.rail||P.jacks){const wantDep=(!mv0&&(!!e.target||(G.t-(e.lastFire||-9)<8)||!!e.lastV||((e.icCd||0)>G.t)))?1:0,d0=o.userData.dep??0,dep=o.userData.dep=d0+(wantDep-d0)*Math.min(1,dt*3.2);
        if(P.rail){const r0=P.rail.userData.r0??.14,r1=P.rail.userData.r1??.7;P.rail.rotation.z=r0+(r1-r0)*dep;}
        if(P.jacks&&P.jacks.userData.legs){for(const l of P.jacks.userData.legs)l.g.rotation.x=l.side*1.12*(1-dep);
          if(d0<.85&&dep>=.85&&inView(e.x,e.y,.2))for(let q=0;q<6;q++){const a=q/6*6.283+rnd(-.3,.3),rr=(e.r||14)*.85;part({x:e.x+Math.cos(a)*rr,y:e.y+Math.sin(a)*rr,h:gh+1.5,vx:Math.cos(a)*rnd(12,26),vy:Math.sin(a)*rnd(12,26),rise:rnd(4,10),c:C_DUST,s:rnd(4,7),g:8,d:rnd(.5,.9),a:.38});}}}
      if(P.ramp){const onR=typeof BFX!=='undefined'&&BFX.ramps&&(BFX.ramps.get(e.id)||0)>_syncNow,rmp=o.userData.rmp=(o.userData.rmp||0)+((onR?1:0)-(o.userData.rmp||0))*Math.min(1,dt*(onR?6:2.5));P.ramp.rotation.z=-1.32*rmp;if(!onR&&rmp<.01&&typeof BFX!=='undefined'&&BFX.ramps&&BFX.ramps.has(e.id))BFX.ramps.delete(e.id);}
      // ground vehicles: follow the terrain slope, squat under acceleration, dip when braking, lean into turns, and rock on recoil spring
      if(s.dom==='ground'&&!_INF_CLS.has(s.cls)){const ud=o.userData,v=e.v||0,lv=typeof isLightVeh==='function'&&isLightVeh(e),rkOn=!!(ud._rkP||ud._rkR||ud._rkPv||ud._rkRv);
        if(ud.model){
          const needSl=!ud._slOk||rkOn||((v>=1||Math.abs(ud.sp||0)>1e-3||Math.abs(ud.sr||0)>1e-3)&&(d2C<450*450||((e.id^_syncFr)&1)===0));
          if(needSl){const ca=Math.cos(iva),sa=Math.sin(iva),L=Math.max(10,e.r*1.1);
            const fr=viewH(e.x+ca*L,e.y+sa*L),bk=viewH(e.x-ca*L,e.y-sa*L),lf=viewH(e.x-sa*L*.7,e.y+ca*L*.7),rt=viewH(e.x+sa*L*.7,e.y-ca*L*.7);
            ud._tp=Math.atan2(fr-bk,2*L);ud._tr=Math.atan2(lf-rt,1.4*L);ud._slOk=1;
            const acc=(v-(ud.pv??v))/Math.max(dt,1e-3);ud.pv=v;
            const yr=angDiff(ud.pyaw2??ud.yaw,ud.yaw)/Math.max(dt,1e-3);ud.pyaw2=ud.yaw;
            const pm=lv?.085:.065,rm=lv?.078:.058,pk=lv?.0015:.00115,rk=lv?.0013:.0009;
            ud.sp=(ud.sp||0)+((Math.max(-pm,Math.min(pm,acc*pk)))-(ud.sp||0))*Math.min(1,dt*(lv?7.5:5.2));ud.sr=(ud.sr||0)+((Math.max(-rm,Math.min(rm,yr*v*rk)))-(ud.sr||0))*Math.min(1,dt*(lv?6.5:4.5));
            const hMesh=ud.hull||P.hull,fz=ud._rkP||0,fx=ud._rkR||0;
            o.rotation.order="YZX";
            if(hMesh&&hMesh!==o){o.rotation.z=ud._tp+ud.sp;o.rotation.x=-ud._tr+ud.sr;hMesh.rotation.z=fz;hMesh.rotation.x=fx;}
            else{o.rotation.z=ud._tp+ud.sp+fz;o.rotation.x=-ud._tr+ud.sr+fx;}
            ud.rock=fz;}
          if(v>2)o.position.y+=Math.sin(G.t*(lv?28:20)+e.id)*(lv?.22:.11)*Math.min(1,v/40);}
        else if(rkOn||ud.rock){const hMesh=ud.hull||P.hull||P.body||o;hMesh.rotation.z=ud._rkP||0;hMesh.rotation.x=ud._rkR||0;ud.rock=ud._rkP||0;}}
      if(P.mods){const md=e.mod|0;for(let mi=0;mi<3;mi++)P.mods[mi].visible=(md===mi+1);}
      if(e.jamSlow>G.t&&inView(e.x,e.y,.25)&&Math.random()<dt*7)part({x:e.x+rnd(-7,7),y:e.y+rnd(-7,7),h:gh+rnd(6,12),vh:rnd(8,18),add:true,c:[.4,1.2,2.8],s:rnd(2,3.4),d:.4,a:.75});
      const hAk=s.cap&&ialt!=null?ialt:(e.landed?0:1),hGnd=e.landed&&hAk<.05;
      if(s.cls==='heli'){const ud=o.userData;o.rotation.order='YZX';const prev=ud.pyaw??ud.yaw,tr=angDiff(prev,ud.yaw)/Math.max(dt,1e-3);ud.pyaw=ud.yaw;
        const hv=e.v||0,ha=(hv-(ud.phv??hv))/Math.max(dt,1e-3);ud.phv=hv;
        const hov=1-Math.min(1,hv/Math.max(40,e.s.spd)),ptT=e.landed?0:Math.max(-.26,Math.min(.28,hv/Math.max(60,e.s.spd)*.22+ha*.0022)),rlT=e.landed?0:Math.max(-.42,Math.min(.42,tr*.36));
        ud.pt=(ud.pt||0)+(ptT-(ud.pt||0))*Math.min(1,dt*2.4);ud.rl=(ud.rl||0)+(rlT-(ud.rl||0))*Math.min(1,dt*3.2);
        o.rotation.z=-ud.pt+(e.landed?0:Math.sin(G.t*1.1+e.id)*.022*hov);o.rotation.x=ud.rl+(e.landed?0:Math.cos(G.t*.9+e.id)*.028*hov);if(!hGnd){o.position.y+=Math.sin(G.t*1.3+e.id)*1.2*hAk;}}
      if((e.kind==='heli'||e.kind==='heavylift'||e.kind==='airlift')&&!hGnd){rotorWash(e,o,dt);if(s.cap&&hAk<.65&&hAk>.05&&Math.random()<dt*10)part({x:e.x+rnd(-26,26),y:e.y+rnd(-26,26),h:groundH(e.x,e.y)+1.5,vx:rnd(-55,55),vy:rnd(-55,55),c:C_DUST,s:rnd(3.2,5.5),g:6,d:.55,a:.16});}
      if(s.dom==='naval')shipWake(e,o,dt);
      if(e.kind==='sub'){const ud=o.userData;ud.sk=(ud.sk||0)+((e.hid?-6:0)-(ud.sk||0))*Math.min(1,dt*1.5);o.position.y+=ud.sk;} // submerged: sinks under the water, surfaces when it fires
      if(s.dom==='ground'&&!_INF_CLS.has(s.cls))dustTrail(e,o,dt);// RF13: every moving ground vehicle, not just heavy armour
      if(P.props)for(const p of P.props)p.m.rotation[p.ax]+=dt*(p.ax==='x'?55:70);
      if(e.kind==='drone'||e.kind==='uav'||e.kind==='tb2'){const ud=o.userData,prev=ud.pyd??ud.yaw,tr=angDiff(prev,ud.yaw)/Math.max(dt,1e-3);ud.pyd=ud.yaw;const t=e.target,d=t&&!t.dead?Math.hypot(t.x-e.x,t.y-e.y):1e9;
        const dsp=Math.hypot(e.x-(ud.dpx??e.x),e.y-(ud.dpy??e.y))/Math.max(dt,1e-3);ud.dpx=e.x;ud.dpy=e.y;ud.dsv=(ud.dsv||0)+(Math.min(1,dsp/Math.max(40,e.s.spd))-(ud.dsv||0))*Math.min(1,dt*3);
        const fw=ud.dtype==='delta'||ud.dtype==='tb2'||ud.dtype==='mq'||ud.dtype==='lancet'||e.kind==='uav'||e.kind==='tb2'||!!e.fw;
        const vy=(gh-(ud.pdgh??gh))/Math.max(dt,1e-3);ud.pdgh=gh;
        const dpT=(e.s&&e.s.wpn==='boom'&&d<170?.55*(1-d/170):0)+(fw?Math.max(-.42,Math.min(.42,-Math.atan2(vy,Math.max(50,e.s.spd)))):.05+.30*ud.dsv);
        ud.dp=(ud.dp||0)+(dpT-(ud.dp||0))*Math.min(1,dt*4);ud.drl=(ud.drl||0)+((Math.max(-.85,Math.min(.85,tr*(fw?.62:.20))))-(ud.drl||0))*Math.min(1,dt*4);
        if(!fw)o.position.y+=Math.sin(G.t*3.1+e.id)*1.1*(1-ud.dsv*.6);
        if(ud.dtype==='delta'&&Math.random()<dt*6){const bx=e.x-Math.cos(ud.yaw)*12,by=e.y-Math.sin(ud.yaw)*12;part({x:bx,y:by,h:o.position.y,c:[.6,.6,.58],s:rnd(1.5,2.2),g:0,d:rnd(.4,.65),a:.09,rise:.5});}
        o.rotation.order='YZX';o.rotation.z=-ud.dp;o.rotation.x=ud.drl;
        if(P.dshadow){const gy=groundH(e.x,e.y);_ashQ.copy(o.quaternion).invert();_ashV.set(0,gy-o.position.y+.8,0).applyQuaternion(_ashQ);P.dshadow.position.copy(_ashV);_ashYq.setFromAxisAngle(_ashUp,o.rotation.y);P.dshadow.quaternion.copy(_ashQ).multiply(_ashYq);}}
      {const udR=o.userData,rpm=udR.rpm=(udR.rpm??(hGnd?.15:1))+((hGnd?.14:1)-(udR.rpm??(hGnd?.15:1)))*Math.min(1,dt*1.8);
        if(P.rotor)P.rotor.rotation.y+=dt*(s.cap?22:28)*rpm;if(P.rotor2)P.rotor2.rotation.y-=dt*(s.cap?22:28)*rpm;if(P.blades){P.blades.rotation.y+=dt*(s.cap?12:14)*rpm;if(P.rotor)P.rotor.visible=rpm>.38;}if(P.blades2){P.blades2.rotation.y-=dt*(s.cap?12:14)*rpm;if(P.rotor2)P.rotor2.visible=rpm>.38;}if(P.tailR)P.tailR.rotation.z+=dt*(s.cap?34:42)*rpm;if(P.tailR0)P.tailR0.rotation.x+=dt*(s.cap?34:42)*rpm;}
      if(P.glow)P.glow.visible=!e.landed;
      if(P.radar)P.radar.rotation.y+=dt*2.4;
      if(P.cargo){if(e.kind==='ammot'){const f=e.amx?Math.max(0,e.am/e.amx):1;P.cargo.visible=f>.01;if(P.cargo.visible)P.cargo.scale.set(1,f>.7?1:f>.35?.68:.38,1);}else P.cargo.visible=Array.isArray(e.cargo)?e.cargo.length>0:!!e.cargo;}
      if((e.kind==='ew'||e.kind==='cbr')&&P.crane)P.crane.rotation.y+=dt*(e.kind==='ew'?2.2:.9);
      if(e.kind==='dozer'){const cr=P.crane;if(cr){cr.rotation.y=e.building?.5+Math.sin(G.t*1.3+e.id)*.9:lerpA(cr.rotation.y,.5,dt*2);}if(e.building&&Math.random()<dt*9){const ca=Math.cos(e.va),sa=Math.sin(e.va),hx=e.x+ca*30+rnd(-10,10),hy=e.y+sa*30+rnd(-10,10),gh=groundH(hx,hy)+rnd(4,14);part({x:hx,y:hy,h:gh,s:2.2,d:.08,add:true,c:[3,2.6,1.6]});for(let q=0;q<3;q++)part({x:hx,y:hy,h:gh,vx:rnd(-50,50),vy:rnd(-50,50),vh:rnd(30,90),add:true,c:C_SPARK,s:1.1,f:.6,grav:1,d:rnd(.25,.5)});if(Math.random()<.3)part({x:hx,y:hy,h:gh,vx:rnd(-6,6),vy:rnd(-6,6),rise:12,c:C_DUST,s:rnd(4,7),g:8,d:1.2,a:.3});}}
      if(P.padLights){const pl=P.padLights;pl.g.visible=true;
        const rdy=(e.cd||0)<=.05&&(e.am==null||e.am>0)&&(!(e.s&&e.s.ammo)||e.ammo>0);
        const col=rdy?0x38ff7a:0xf2a630,op=rdy?(.62+.14*Math.sin(G.t*5.5+e.id)):.26;
        pl.bm.color.setHex(col);pl.hm.color.setHex(col);pl.hm.opacity=op;}
      const moving=G.t-(e.mv||-9)<.15||(e.mvC>0);
      if(e.hp<e.max*.75&&!_INF_CLS.has(c))unitDamageFX(e,o,s,gh,dt);
      if(o.userData.mixers)playAnim(o,c==='hero'?(moving?'run':(G.t-(e.lastFire||-9)<1?'shoot':'aim')):'stand',dt);
      if(P.body&&(o.userData.walker||_INF_CLS.has(c))){if(o.userData.walker){const near=true;o.userData.wa=Math.max(0,Math.min(1,(o.userData.wa||0)+(moving?dt*3.8:-dt*3.8)));const wa=o.userData.wa;{const far=cam.dist>285;if(o.userData.farS!==far){o.userData.farS=far;o.traverse(q=>{if(q.userData&&q.userData.gear===2)q.visible=!far;if(q.name==='soldier')q.visible=!far;else if(q.name==='soldierLo')q.visible=far;});}}{const ud=o.userData,px=o.position.x,pz=o.position.z;if(ud.gpx!==undefined&&dt>0)ud.gv+=(Math.min(150,Math.hypot(px-ud.gpx,pz-ud.gpz)/dt)-ud.gv)*Math.min(1,dt*8);else ud.gv=0;ud.gpx=px;ud.gpz=pz;}const gv=Math.max(o.userData.gv,moving?8:0),run0=Math.max(0,Math.min(1,(gv-10)/30)),ga0=.43+.19*run0,gs0=.48-.29*run0,pose=near&&cam.dist<760,br=!moving&&pose&&cam.dist<480;const pt=pose&&!moving?squadPost(e,o):0,pf=G.t-(e.lastFire||-9)<2.5;const sqn=P.body.children.length,sqal=sqn>1?Math.max(1,Math.min(sqn,Math.ceil(sqn*e.hp/Math.max(1,e.max)))):9;let k=0;for(const m of P.body.children){const W=m.userData.legs,ud=m.userData;if(W&&!ud.bfz&&!o.userData.mixers)boneFreeze(m,W);
        if(sqn>1&&k>=sqal){/* squad: a fallen soldier tips over, lies a few seconds, then is gone (view only; hp decides) */if(ud.sdd===undefined)ud.sdd=ud.sseen?G.t:G.t-99;const dt2=G.t-ud.sdd;m.visible=dt2<6;if(ud.blob)ud.blob.visible=false;if(!ud.dth){m.position.y=0;m.rotation.x=0;m.rotation.z=0;if(ud.bz!==undefined)m.position.z=ud.bz;ud.dth=deathMk(m,0);if(dt2>5)ud.dth.dl=-9;}if(m.visible)deathStep(ud.dth,dt2);k++;continue;}
        if(sqn>1){ud.sseen=1;ud.sdd=undefined;m.visible=true;if(ud.blob)ud.blob.visible=true;}if(ud.wph===undefined)ud.wph=(e.id*.618+k*.31)%1;
        const isLdr=!!m.userData.ldr,sv=isLdr?1:1+(Math.abs(e.id*13+k*29)%7-3)*.012,runM=isLdr?0:run0,gaM=(isLdr?.26:ga0)*sv,gsM=isLdr?.52:gs0;
        if(wa>0&&W)ud.wph=(ud.wph+dt*(isLdr?Math.min(.72,.34*gv/Math.max(1,gSweep(W,gaM,0))):.90*gsM*gv/Math.max(1,gSweep(W,gaM,runM))))%1;
        if(ud.dth){ud.dth=null;ud.sdd=undefined;if(W)for(const q in W){const j=W[q];if(j&&j.b)j.b.quaternion.copy(j.q0);}WCH++;}m.position.y=0;m.rotation.x=0;m.rotation.z=0;if(ud.bz!==undefined)m.position.z=ud.bz;const b=br?.003*Math.round(.018*Math.sin(G.t*1.7+e.id+k*2.1)/.003):0;/* breath in 0.003 rad steps (a quarter of a degree: not visible) so a standing soldier is only re-posed every ~0.2 s and can stay rigid in between */const c0=WCH;if(pose&&W&&(wa>0||ud.wl||b!==(ud.pb||0)))m.position.y=ud.py=walkPose(m,ud.wph,wa,gaM,gsM,runM,b);else if(b)m.position.y=ud.py||0;ud.pb=b;ud.wl=wa>0||b!==0;if(pose&&W&&SET_POSTURE()&&postApply(m,ud,e,k,dt,pt,moving,pf))ud.wl=true;const hDt=G.t-(e.lastHit||-9);if(hDt>=0&&hDt<.22)m.rotation.x-=Math.sin((hDt/.22)*Math.PI)*.18;rgTick(m,ud,W,on,c0,o);k++;}}else if(o.userData.cleric){P.body.position.y=moving?Math.abs(Math.sin(G.t*5+e.id))*.22:0;P.body.rotation.x=moving?Math.sin(G.t*5+e.id)*.03:0;}else P.body.position.y=moving&&!o.userData.mixers?Math.abs(Math.sin(G.t*12+e.id))*1.2:0;
        // Infantry suppression dust: pinned/suppressed squads taking fire kick up crisp dirt/concrete puffs around their boots
        if((e.supp||0)>.48&&((G.t-(e.lastHit||-9)<1.3)||(e.supp||0)>.68)&&fxLv()<2&&typeof suppDustFX==='function'){ud0._supDustT=(ud0._supDustT||0)-dt;if(ud0._supDustT<=0){ud0._supDustT=rnd(.24,.46);suppDustFX(o.position.x+rnd(-9,9),o.position.z+rnd(-9,9),1);}}}
      if(P.eye){const on=!!e.hid&&e.team===ME&&!e.dead;P.eye.visible=on;if(on)P.eye.quaternion.copy(o.quaternion).invert().multiply(CAM.quaternion);}// hidden Infiltrator: its owner (only) sees a small eye above it, always facing the screen
      if(c==='hero'&&P.body&&!o.userData.model){const hid=e.hid;P.body.material=hid?(MAT.stealth||(MAT.stealth=new THREE.MeshStandardMaterial({vertexColors:true,color:0x5a6878})/* hidden: solid, cool-tinted (was 35% see-through) */)):MAT.std;}
      if(c==='jet'&&!e.landed){const ud=o.userData;o.rotation.order='YZX';const tr=angDiff(ud.pjy??e.va,e.va)/Math.max(dt,1e-3);ud.pjy=e.va;ud.bk=(ud.bk||0)+((Math.max(-1.05,Math.min(1.05,tr*.52)))-(ud.bk||0))*Math.min(1,dt*3);
        const vy=(gh-(ud.pgh??gh))/Math.max(dt,1e-3);ud.pgh=gh;let pcT=Math.max(-.6,Math.min(.6,Math.atan2(vy,Math.max(60,e.s.spd))));if(e.ld!=null&&e.ld<.35)pcT=Math.max(pcT,.14*(1-e.ld/.35));ud.pc=(ud.pc||0)+(pcT-(ud.pc||0))*Math.min(1,dt*3);o.rotation.x=ud.bk;o.rotation.z=ud.pc;
        if(P.glow){const ab=(e.toT!=null&&G.t-e.toT<4)||vy>25,ud2=o.userData,k=ud2.abk=(ud2.abk||0)+((ab?1:0)-(ud2.abk||0))*Math.min(1,dt*4);const sx=.22+.78*k,sr=.75+.25*k;if(P.glow.name==='exhaust'){for(const ch of P.glow.children){const r=ch.userData.r||1;ch.scale.set(r*sx,r*sr,r*sr);}}else P.glow.scale.setScalar(ab?1.6:1);}
        {const yw=e.va||0,cx=Math.cos(yw),sx=Math.sin(yw),hard=Math.abs(ud.bk)>.55||Math.abs(ud.pc)>.35;for(const sd of [-1,1]){if(Math.random()<dt*(hard?24:5)){const wx=e.x-cx*6-sx*sd*15,wy=e.y-sx*6+cx*sd*15;part({x:wx,y:wy,h:gh+sd*Math.sin(ud.bk)*8,c:[.93,.94,.96],s:hard?1.5:1,g:0,d:hard?.42:.22,a:hard?.16:.07,f:0});}}
          if(Math.random()<dt*15)part({x:e.x-cx*24,y:e.y-sx*24,h:gh+1,c:[.55,.54,.52],s:rnd(1.4,2.2),g:0,d:rnd(.2,.35),a:.08,f:0});}}
      if((e.kind==='heli'||e.kind==='heavylift'||e.kind==='airlift')&&!e.landed&&gh-groundH(e.x,e.y)<70&&Math.random()<dt*2)part({x:e.x+rnd(-20,20),y:e.y+rnd(-20,20),h:groundH(e.x,e.y)+1,vx:rnd(-40,40),vy:rnd(-40,40),c:C_DUST,s:rnd(2.8,4.5),g:5,d:.45,a:.1});
      if(P.ashadow){const gy=Math.max(groundH(e.x,e.y),typeof WL==='number'?WL:0),alt=Math.max(0,o.position.y-gy),bs=P.ashadow.userData.bScale||32,sc=bs*Math.max(.52,1-alt/360);P.ashadow.visible=!e.landed;
        if(P.ashadow.visible){_ashQ.copy(o.quaternion).invert();_ashV.set(0,gy-o.position.y+.75,0).applyQuaternion(_ashQ);P.ashadow.position.copy(_ashV);_ashYq.setFromAxisAngle(_ashUp,o.rotation.y);P.ashadow.quaternion.copy(_ashQ).multiply(_ashYq);P.ashadow.scale.set(sc*1.15,1,sc*.95);}}
      if(moving){const dx=e.x-(e.lx??e.x),dy=e.y-(e.ly??e.y),dd=Math.hypot(dx,dy);e.odo=(e.odo||0)+dd;
        if(s.dom==='ground'&&(e.kind==='tank'||e.kind==='arty'||e.kind==='dozer'||e.kind==='sam'||e.kind==='ifv'||c==='tank'||c==='arty'||(s.armor==='heavy'&&!_INF_CLS.has(c)&&e.kind!=='harv'&&e.kind!=='ammot'))){
          const rx=o.position.x,rz=o.position.z;
          if(ud0._rutX==null){ud0._rutX=rx;ud0._rutZ=rz;ud0._rutD=0;}
          else{const rd=Math.hypot(rx-ud0._rutX,rz-ud0._rutZ);ud0._rutX=rx;ud0._rutZ=rz;if(rd<80){ud0._rutD=(ud0._rutD||0)+rd;if(ud0._rutD>=20){ud0._rutD%=20;if(typeof stampRut==='function')stampRut(rx,rz,ud0.yaw??iva,Math.max(12,(e.r||12)*1.55),22);}}}}
        if(s.dom==='ground'&&s.armor==='heavy'&&Math.floor(e.odo/8)!==Math.floor((e.odo-dd)/8)){const ca=Math.cos(e.va),sa=Math.sin(e.va),w=e.r*.68;track(e.x-sa*w,e.y+ca*w,e.va);track(e.x+sa*w,e.y-ca*w,e.va);if(Math.random()<.22)for(let q=0;q<2;q++)part({x:e.x-ca*e.r,y:e.y-sa*e.r,h:gh+2,vx:-ca*rnd(20,50)+rnd(-15,15),vy:-sa*rnd(20,50)+rnd(-15,15),vh:rnd(40,90),c:[.25,.2,.14],s:rnd(1.2,2.2),f:.8,grav:1,d:rnd(.35,.6),a:.55});}
        if(s.dom==='ground'&&s.armor==='heavy'&&Math.random()<dt*3.5){const ca=Math.cos(e.va),sa=Math.sin(e.va);part({x:e.x-ca*e.r*1.1,y:e.y-sa*e.r*1.1,h:gh+7,vx:-ca*10,vy:-sa*10,rise:14,c:[.3,.29,.27],c2:[.5,.48,.45],ck:.3,s:rnd(1.4,2.2),g:3.5,d:rnd(.35,.55),a:.12});}
        if(e.kind==='ship'&&dd>0&&Math.random()<dt*(fxPH()?1.5:3)){const ca=Math.cos(e.va),sa=Math.sin(e.va);part({x:e.x-ca*e.r*.1,y:e.y-sa*e.r*.1,h:WL+e.r*.75,vx:-ca*6,vy:-sa*6,rise:rnd(10,16),c:[.36,.35,.34],c2:[.55,.55,.54],ck:.4,s:rnd(2,3.2),g:4,d:rnd(.9,1.5),a:.09});}
        if(s.dom==='naval'&&dd>0&&Math.random()<dt*14){const ca=Math.cos(e.va),sa=Math.sin(e.va),sp=Math.min(1,dd/Math.max(dt,1e-3)/60),big=e.r>18?1.6:1;for(const sd of [-1,1])part({x:e.x-ca*e.r+sa*sd*e.r*.4,y:e.y-sa*e.r-ca*sd*e.r*.4,h:WL+1,vx:sa*sd*14,vy:-ca*sd*14,c:[.85,.92,.95],s:rnd(2.2,3.5)*big,g:5,d:.75,a:.34});
          part({x:e.x-ca*e.r*1.05+rnd(-2,2),y:e.y-sa*e.r*1.05+rnd(-2,2),h:WL+.6,vx:-ca*8,vy:-sa*8,f:.6,c:[.8,.88,.9],s:rnd(2.2,3.5)*big,g:3*big,d:rnd(.45,.7),a:.13*(.4+sp*.6)});
          if(sp>.4)for(const sd of [-1,1])part({x:e.x+ca*e.r*.75+sa*sd*e.r*.25,y:e.y+sa*e.r*.75-ca*sd*e.r*.25,h:WL+2,vx:sa*sd*rnd(20,40)+ca*10,vy:-ca*sd*rnd(20,40)+sa*10,vh:rnd(10,30),grav:1,f:.7,c:[.92,.96,1],s:rnd(1.5,2.5)*big,g:6,d:rnd(.3,.5),a:.32});}}
      e.lx=e.x;e.ly=e.y;}}
let _syncNow=0,_syncPwLow=false;
function syncScene(dt){_liveSet.clear();_selSet.clear();for(let i=0;i<G.sel.length;i++)_selSet.add(G.sel[i]);const live=_liveSet;RGQ=0;_syncFr++;_syncNow=performance.now();_syncPwLow=!!(G.battle&&typeof pwView==='function'&&pwView().low);
  _mkE.length=0;_mkD.length=0;_mkU.length=0;_mkD2.length=0;
  const unlim=!!window.LOADING||!G._syncInit;
  const camX=typeof cam!=='undefined'?cam.x:CAM.position.x,camY=typeof cam!=='undefined'?cam.y:CAM.position.z;
  /* haze limit (Abdullah 2026-11-15 00:40 "Keep camera, add haze limit"): with the low cinematic camera the view reaches the horizon, so units and
     buildings deep in the haze (75% fogged and beyond) are not drawn - nor shadowed or depth-passed. View only. */
  const FGo=SCN&&SCN.fog,fdCap=Math.max(3850,Math.round(cam.dist*1.95)),FDc=Math.min(fdCap,FGo&&FGo.far>FGo.near?FGo.near+(FGo.far-FGo.near)*.75:fdCap),FD2=FDc*FDc,CPx=CAM.position.x,CPz=CAM.position.z;
  // one object that fails to update must never freeze the whole picture: skip it (logged once) and draw the rest
  for(const e of G.ents){try{if(e.dead)continue;live.add(e.id);
    const v=vis(e),dxC=e.x-CPx,dzC=e.y-CPz,d2C=dxC*dxC+dzC*dzC;
    // off-screen units and buildings are neither drawn nor have their 3D parts (49 bones per soldier) recomputed; the
    // margin keeps shadows cast from just outside the view
    let on=false,ugh;
    if(v&&(d2C<FD2||_selSet.has(e))){
      let eh;if(e.isB){ugh=groundH(e.x,e.y);eh=ugh+12;}else if(e.s&&e.s.dom==='air'){eh=ugh=unitH(e);}else{eh=groundH(e.x,e.y)+8;}
      on=onScr(e.x,eh,e.y,VW<VH?1.15:(e.isB?.65:(cam.dist<280?.75:.4)));
    }
    let o=OBJ.get(e.id);if(o&&((o.userData.tm!==undefined&&o.userData.tm!==e.team)||(o.userData.ofac!==(e.ofac||'')))){SCN.remove(o);OBJ.delete(e.id);o=null;}
    if(!on){if(o){o.visible=false;o.matrixWorldAutoUpdate=false;if(o.updateMatrixWorld!==umwVis)o.updateMatrixWorld=umwVis;o.userData._off=1;o.userData.sx=undefined;}if(!e.isB){e.lx=e.x;e.ly=e.y;}continue;}
    if(!o&&PARK.size){const pk=PARK.get(e.id);if(pk){PARK.delete(e.id);if(pk.o.userData.tm===e.team&&pk.o.userData.ofac===(e.ofac||'')){o=pk.o;o.visible=true;OBJ.set(e.id,o);}else SCN.remove(pk.o);}}
    if(!o){if(unlim){o=makeObj(e);o.userData.tm=e.team;o.userData.ofac=e.ofac||'';if(!e.isB)boneTake(o);if(!e.isB&&!o.userData.model)o.userData.bg=MODELS.gen|0;OBJ.set(e.id,o);}
      else{const dx=e.x-camX,dy=e.y-camY;_mkE.push(e);_mkD.push(dx*dx+dy*dy);_mkU.push(null);_mkD2.push(d2C);if(!e.isB){e.lx=e.x;e.ly=e.y;}continue;}}
    // a unit that had to start as a simple box figure (its 3D model was still loading - slow PC or connection) gets the real model as soon as it lands
    else if(o.userData.bg!==undefined&&o.userData.bg!==(MODELS.gen|0)){if(unlim){o.userData.bg=MODELS.gen|0;const m2=makeObj(e);if(m2&&m2.userData.model){SCN.remove(o);o=m2;o.userData.tm=e.team;o.userData.ofac=e.ofac||'';OBJ.set(e.id,o);}else if(m2)SCN.remove(m2);}
      else{const dx=e.x-camX,dy=e.y-camY;_mkE.push(e);_mkD.push(dx*dx+dy*dy);_mkU.push(o);_mkD2.push(d2C);}}
    syncEnt(e,o,dt,d2C,on,ugh);if(typeof t10SyncModel==='function')t10SyncModel(e,o);}catch(err){if(!e._drawErr){e._drawErr=1;console.warn('draw skipped',e.kind,err);}}}
  const qn=_mkE.length;
  if(qn){const lim=qn<=MK_BUDGET?qn:MK_BUDGET,mkT0=performance.now();let mkBld=0;
    for(let step=0;step<lim;step++){if(step>0&&performance.now()-mkT0>4)break;
      let bi=step;
      if(qn>MK_BUDGET){let bd=_mkD[step];for(let j=step+1;j<qn;j++)if(_mkD[j]<bd){bd=_mkD[j];bi=j;}
        if(bi!==step){const te=_mkE[step],td=_mkD[step],tu=_mkU[step],t2=_mkD2[step];_mkE[step]=_mkE[bi];_mkD[step]=_mkD[bi];_mkU[step]=_mkU[bi];_mkD2[step]=_mkD2[bi];_mkE[bi]=te;_mkD[bi]=td;_mkU[bi]=tu;_mkD2[bi]=t2;}}
      const e=_mkE[step],prev=_mkU[step],d2C=_mkD2[step];
      if(e.isB&&!prev&&mkBld>=1)continue;
      try{let o;if(!prev){o=makeObj(e);o.userData.tm=e.team;o.userData.ofac=e.ofac||'';if(!e.isB)boneTake(o);if(!e.isB&&!o.userData.model)o.userData.bg=MODELS.gen|0;OBJ.set(e.id,o);if(e.isB)mkBld++;syncEnt(e,o,dt,d2C,true);}
        else{prev.userData.bg=MODELS.gen|0;const m2=makeObj(e);if(m2&&m2.userData.model){SCN.remove(prev);o=m2;o.userData.tm=e.team;o.userData.ofac=e.ofac||'';OBJ.set(e.id,o);syncEnt(e,o,dt,d2C,true);}else if(m2)SCN.remove(m2);}}
      catch(err){if(!e._drawErr){e._drawErr=1;console.warn('draw skipped',e.kind,err);}}if(mkBld>=1)break;}}
  if(!window.LOADING&&OBJ.size>0)G._syncInit=true;
  for(const [id,o] of OBJ)if(!live.has(id)){OBJ.delete(id);const _pe=G.byId&&G.byId.get(id);if(o.userData.walker&&!o.userData.sinking&&_pe&&!_pe.dead&&PARK.size<48){o.visible=false;PARK.set(id,{o,t:performance.now()});}else SCN.remove(o);}
  if(PARK.size){const now=performance.now();for(const [id,p] of PARK)if(now-p.t>25000){SCN.remove(p.o);PARK.delete(id);}}
  sdDumpTick();
  if(G.sceneryPos)for(const [sx,sy,k,wx,wy] of G.sceneryPos){if(k!==2||wx==null||Math.random()>dt*5||!inView(sx,sy,.2))continue;part({x:wx+rnd(-3,3),y:wy+rnd(-3,3),h:groundH(wx,wy)+10,vx:2,rise:rnd(40,52),c:C_SMOKE,c2:[.5,.48,.45],ck:.35,s:rnd(4,6),g:7,d:rnd(3,4),a:.2});}
  if(G.oilObj)for(let i=0,ol=G.oil.length;i<ol;i++){const o=G.oil[i],v=G.oilObj[i];const ph=G.t*1.6+i;
    if(o.dead!==v.wasDead){v.wasDead=o.dead;v.grp.rotation.x=o.dead&&!o.pw&&!o.tb?.32:0;v.grp.rotation.z=o.dead&&!o.pw&&!o.tb?-.22:0;v.grp.position.y=groundH(o.x,o.y)-(o.dead&&!o.pw&&!o.tb?5:0);v.grp.traverse(c=>{if(c.isMesh&&c.material&&c.material.color){if(!c.userData.oc)c.userData.oc=c.material.color.clone();if(c.material===MAT.std)return;c.material=c.material.clone();c.material.color.copy(o.dead?c.userData.oc.clone().multiplyScalar(.22):c.userData.oc);}});if(o.dead&&typeof scorch==='function')scorch(o.x,o.y,34);}
    if(o.dead){const gh=groundH(o.x,o.y);if(inView(o.x,o.y,.2)){const fk=o.burn>0?Math.min(1,o.burn/3):0;if(fk>0&&Math.random()<dt*14*fk)part({x:o.x+rnd(-10,10),y:o.y+rnd(-10,10),h:gh+rnd(4,14),vh:rnd(10,30),rise:rnd(14,24),add:true,c:Math.random()<.5?C_FIRE:C_FIRE2,s:rnd(5,11)*(.5+.5*fk),g:-2,d:rnd(.4,.8),a:.9*fk});
      if(fk>0&&Math.random()<dt*9*fk)part({x:o.x+rnd(-8,8),y:o.y+rnd(-8,8),h:gh+16,vx:4,rise:rnd(30,44),c:C_DARK,c2:[.3,.29,.27],ck:.35,s:rnd(8,13)*(.6+.4*fk),g:12,d:rnd(.85,1.4),a:.42*fk});}continue;}
    if(v._own!==o.owner){v._own=o.owner;const T=o.owner>=0?G.teams[o.owner]:null;let mp=null;try{if(T&&typeof idFlagTex==='function')mp=idFlagTex(T);}catch(e){}v.flag.material.map=mp;v.flag.material.color.set(mp?'#ffffff':(T?T.color:'#8a8a80'));v.flag.material.needsUpdate=true;}
    if(o.tb)continue;
    if(o.pw){if(o.owner>=0&&inView(o.x,o.y,.05)&&Math.random()<dt*2.2){const c=v.grp.position,a=v.grp.rotation.y;part({x:c.x+Math.cos(-a)*-24+Math.sin(-a)*-18,y:c.z-Math.sin(-a)*-24+Math.cos(-a)*-18,h:c.y+27,rise:15,c:[.9,.9,.9],s:7,g:-1,d:2.6,a:.28});}continue;}
    {const dry=o.res0&&o.res<=0;if(dry!==!!v.wasDry){v.wasDry=dry;v.grp.traverse(c=>{if(c.isMesh&&c.material&&c.material.color&&c!==v.flag){if(!c.userData.oc)c.userData.oc=c.material.color.clone();if(c.material===MAT.std)return;if(!c.userData.ownM){c.material=c.material.clone();c.userData.ownM=1;}c.material.color.copy(dry?c.userData.oc.clone().multiplyScalar(.55):c.userData.oc);}});}if(dry){v.arm.rotation.z=.18;continue;}}
    if(inView(o.x,o.y,.12)){v.arm.rotation.z=Math.sin(ph)*.24;if(v.crank)v.crank.rotation.z=ph+Math.PI/2;if(o.owner>=0&&Math.random()<dt*1.5)part({x:o.x+10,y:o.y+6,h:groundH(o.x,o.y)+12,rise:12,c:C_DARK,s:4,g:6,d:1.5,a:.35});}}
  // selection rings + order markers + right-drag line ghost: one instanced mesh each (06d-orderfeel)
  selRings();ordMarks();
  // rally flag
  // Abdullah 2026-11-11 19:45 "Once I click this should disappear": the rally flag (one per army, never two) stands only while a production building of yours is selected, plus a 1.5 s flash right after the point is set; clicking away or selecting something else takes it down at once
  const T=G.teams[ME];const selB=G.sel.find(b=>b.isB&&b.team===ME&&!b.dead&&b.built>=1&&CATS.includes(b.kind)),RR=(selB&&selB.rally)||(T&&T.rally);const rcK=T&&T.rally?(T.rally.x|0)+','+(T.rally.y|0):'',ssK=G.sel.length+':'+(G.sel[0]?G.sel[0].id:0),nowR=performance.now();
  if(rcK!==RV.rc){RV.rc=rcK;RV.ss=ssK;RV.fl=rcK?nowR+1500:0;}else if(ssK!==RV.ss){RV.ss=ssK;RV.fl=0;}
  const rShow=!!(RR&&(nowR<RV.fl||selB));
  if(rShow){if(!RALLY){RALLY=new THREE.Group();const pole=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,24,5),new THREE.MeshBasicMaterial({color:0x2a2b26}));pole.position.y=12;RALLY.add(pole);const fl=new THREE.Mesh(new THREE.PlaneGeometry(12,7),new THREE.MeshBasicMaterial({color:0x74d08f,side:THREE.DoubleSide}));fl.position.set(6,20,0);RALLY.add(fl);SCN.add(RALLY);}
    RALLY.visible=true;RALLY.position.set(RR.x,groundH(RR.x,RR.y),RR.y);RALLY.children[1].rotation.y=Math.sin(G.t*3)*.3;}else if(RALLY)RALLY.visible=false;
  // placement ghost
  if(G.place){if(GHOSTK!==G.place){if(GHOST)SCN.remove(GHOST);GHOST=makeGhost(G.place);GHOST.scale.setScalar(BSC);GHOSTK=G.place;}const w=screenToWorld(mouse.x,mouse.y);if(w){const ok=validSpot(ME,G.place,w.x,w.y);G.placeWhy=ok?(ok===2?'dz':''):validSpot.why;pwPlaceTip(G.place);GHOST.visible=true;GHOST.position.set(w.x,groundH(w.x,w.y),w.y);
    GHOST.traverse(c=>{if(c.isMesh&&c!==GHOST.userData.ring)c.material=ok?MAT.ghostOk:MAT.ghostBad;});const rg=STRUCT[G.place].rng||0;GHOST.userData.ring.visible=!!rg;GHOST.userData.ring.scale.set(rg/BSC,1,rg/BSC);GHOST.userData.ring.position.y=2;}}
  else if(GHOST){SCN.remove(GHOST);GHOST=null;GHOSTK=null;pwPlaceTip(null);}
  // pings
  for(const p of PINGS){if(!p.m){const m=(typeof _PGPOOL!=='undefined'&&_PGPOOL.length)?_PGPOOL.pop():new THREE.Mesh(pingGeo(),new THREE.MeshBasicMaterial({color:p.c,transparent:true,depthWrite:false}));m.material.color.setHex(p.c);m.visible=true;m.position.set(p.x,groundH(p.x,p.y)+3,p.y);if(!m.parent)SCN.add(m);p.m=m;}
    const k=p.t/p.d;p.m.scale.setScalar(p.r*(.2+k*.8));p.m.material.opacity=1-k;if(k>=.98)p.m.visible=false;}
}
/* Generals-style fog (Abdullah 2026-11-13 21:28): never-explored ground is black, ground you have seen but cannot see now is grey (terrain and buildings stay readable, units are hidden by the normal sight rules), ground in sight is clear.
   View only: FOGC.x remembers what has been seen (painted every 5th refresh, ~1.6x the old cost at most); FOGC.b is the live mask that becomes the fog texture. Fog alpha: 255 = black, FOG_SEEN = grey. */
const FOG_SEEN=140;
/* Superweapon warning + countdown for everybody (Generals style, view only): one line per Strike Center in the match, red for an enemy's, green for yours or an ally's. Reads sim state, keeps none. */
let SWB={el:null,t:-9,h:'',top:-1,disp:'none',rt:0,iw:0,ih:0,cqH:'',hbHid:null,cqVis:'',topC:40,ro:null,cqBot:0};
function swBanner(){if(!G||!G.battle||G.over||window.LOADING||(typeof document!=='undefined'&&document.body&&document.body.classList.contains('inMenu'))){if(SWB.el&&SWB.disp!=='none'){SWB.disp='none';SWB.el.style.display='none';}return;}
  const now=performance.now(),age=now-SWB.t;if(age<400||(FJ.n&&age<750))return;SWB.t=now;const L=[];
  if(typeof vsLists==='function')vsLists();const _sb=G.vsB||G.ents;
  for(const T of G.teams){if(T.reb||T.dummy||T.out||!T.sup)continue;let _up=false;for(let i=0;i<_sb.length;i++){const e=_sb[i];if(e.isB&&e.team===T.id&&e.kind==='uplink'&&e.built>=1&&!e.dead){_up=true;break;}}if(!_up)continue;
    const mine=T.id===ME||ally(T.id,ME),left=Math.max(0,Math.ceil(T.sup.charge-T.charge)),txt=left>0?Math.floor(left/60)+':'+String(left%60).padStart(2,'0'):'READY';
    L.push(`<div style="color:${mine?'#9fe3a0':'#ff8a7a'};font-weight:${left>0?500:800};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%">${mine?'':'\u26A0 '}${T.F.name} \u00b7 ${T.sup.name} \u00b7 ${txt}</div>`);}
  const h=L.join('');
  if(!h){if(SWB.h!==''){SWB.h='';if(SWB.el)SWB.el.innerHTML='';}if(SWB.el&&SWB.disp!=='none'){SWB.disp='none';SWB.el.style.display='none';}return;}
  const cq=document.getElementById('cqBn'),hb=document.getElementById('hudBar'),cqH=cq?cq.dataset.h||'':'',hbHid=!(hb&&!hb.hidden),cqVis=cq?cq.style.visibility||'':'';
  if(cq&&!SWB.ro&&typeof ResizeObserver==='function'){SWB.ro=new ResizeObserver(()=>{SWB.cqBot=(cq.firstChild&&cq.style.visibility!=='hidden')?Math.ceil(cq.getBoundingClientRect().bottom+4):0;});SWB.ro.observe(cq);}
  const cqOn=!!(cq&&cq.firstChild&&cqVis!=='hidden');
  if(!cqOn)SWB.cqBot=0;
  let topPx=40;
  if(!hbHid)topPx=Math.max(topPx,typeof GOAL!=='undefined'&&GOAL.hbTop>40?GOAL.hbTop:40);
  if(cqOn)topPx=Math.max(topPx,SWB.cqBot||40);
  if(SWB.iw!==innerWidth||SWB.ih!==innerHeight||SWB.hbHid!==hbHid||SWB.cqVis!==cqVis||(cqOn&&!SWB.cqBot)){
    SWB.iw=innerWidth;SWB.ih=innerHeight;SWB.hbHid=hbHid;SWB.cqVis=cqVis;SWB.cqH=cqH;
    if(!hbHid&&!(typeof GOAL!=='undefined'&&GOAL.hbTop>40)){const r=hb.getBoundingClientRect();if(r.height>0)topPx=Math.max(topPx,Math.ceil(r.bottom+4));}
    if(cqOn&&!SWB.cqBot){const r=cq.getBoundingClientRect();if(r.height>0){SWB.cqBot=Math.ceil(r.bottom+4);topPx=Math.max(topPx,SWB.cqBot);}}
    SWB.topC=topPx;}
  else if(SWB.topC>topPx&&cqOn&&SWB.cqBot)topPx=Math.max(40,typeof GOAL!=='undefined'&&GOAL.hbTop>40?GOAL.hbTop:40,SWB.cqBot);
  SWB.topC=topPx;
  if(!SWB.el){const d=document.createElement('div');d.id='swBanner';d.style.cssText='position:fixed;top:40px;left:50%;transform:translateX(-50%);z-index:54;pointer-events:none;text-align:center;display:none;flex-direction:column;align-items:center;gap:2px;max-width:min(680px,calc(100vw - 260px));font:600 12px/1.3 system-ui,sans-serif;letter-spacing:.04em;padding:4px 14px;border-radius:6px;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);background:linear-gradient(180deg,rgba(24,33,40,.86),rgba(11,16,20,.90));border:1px solid rgba(165,194,216,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 6px 20px rgba(0,0,0,.48);text-shadow:0 1px 2px #000';document.body.appendChild(d);SWB.el=d;}
  if(h!==SWB.h){SWB.h=h;SWB.el.innerHTML=h;}
  if(SWB.top!==topPx){SWB.top=topPx;SWB.el.style.top=topPx+'px';}
  if(SWB.disp!=='flex'){SWB.disp='flex';SWB.el.style.display='flex';}}
let _fogSeenStamp=null,_fogLiveStamp=null;const _fogHs=[];
function _fogStamps(){if(_fogSeenStamp)return;const mk=(r0,rgb)=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const q=cv.getContext('2d'),g=q.createRadialGradient(64,64,64*r0,64,64,64);g.addColorStop(0,'rgba('+rgb+',1)');g.addColorStop(.6,'rgba('+rgb+',.45)');g.addColorStop(1,'rgba('+rgb+',0)');q.fillStyle=g;q.fillRect(0,0,128,128);return cv;};_fogSeenStamp=mk(.48,FOG_SEEN+','+FOG_SEEN+','+FOG_SEEN);_fogLiveStamp=mk(.38,'0,0,0');}
function updateFog(){const c=FOGC._ctx||(FOGC._ctx=FOGC.getContext('2d')),W=FOGC.width,H=FOGC.height,sx=W/MAPW,sy=H/MAPH;c.globalCompositeOperation='source-over';
  // a replay or a spectator showing everything: no fog at all
  /* the whole map revealed (Test range, a full-map reveal): the fog picture is plain clear - drawn and sent to the graphics card once, not 8 times a second */
  {const D=Math.hypot(MAPW,MAPH),all=(G.teams[ME].reveals||[]).some(r=>r.r>=D&&r.t>0);if(all&&FOGC.allG===G)return;FOGC.allG=all?G:null;if(all){c.fillStyle='#000';c.fillRect(0,0,W,H);FOGC._g=null;FOGT.needsUpdate=true;FOGC._v=(FOGC._v|0)+1;return;}}
  if((RP.on&&!RP.fog)||(NET.spec&&NET.specAll)){if(FOGC._specG===G)return;FOGC._specG=G;FOGC._g=null;c.fillStyle='#000';c.fillRect(0,0,W,H);FOGT.needsUpdate=true;FOGC._v=(FOGC._v|0)+1;return;}FOGC._specG=null;
  let X=FOGC.x;if(!X){X=FOGC.x=document.createElement('canvas');X.width=W;X.height=H;FOGC.xN=0;}
  _fogStamps();const hs=_fogHs;hs.length=0;{const sk=(G.teams[ME].F.mods.sight||1)*1.08,E=G.ents;for(let i=0,en=E.length;i<en;i++){const e=E[i];if(e.team===ME&&!e.dead)hs.push(e.x,e.y,(!e.isB&&e.s.vis?e.s.vis:e.isB?340:e.s.dom==='air'?340:e.s.dom==='naval'?380:280)*sk);}}
  const revs=G.teams[ME].reveals;if(revs)for(let i=0;i<revs.length;i++){const r=revs[i];hs.push(r.x,r.y,r.r);}
  let fh=hs.length|0;for(let i=0;i<hs.length;i+=3){fh=Math.imul(fh^(hs[i]>>2),0x85ebca6b);fh=Math.imul(fh^(hs[i+1]>>2),0xc2b2ae35);fh=Math.imul(fh^(hs[i+2]>>2),0x27d4eb2f);}
  const bake=(FOGC.xN++%5)===0&&(FOGC._xbG!==G||FOGC._xbH!==fh);
  if(!bake&&FOGC._g===G&&FOGC._h===fh)return;
  if(bake){const xc=X._ctx||(X._ctx=X.getContext('2d'));xc.globalCompositeOperation='source-over';for(let i=0;i<hs.length;i+=3){const rr=hs[i+2]*sx;xc.drawImage(_fogSeenStamp,hs[i]*sx-rr,hs[i+1]*sy-rr,rr*2,rr*2);}FOGC._xbG=G;FOGC._xbH=fh;}
  c.fillStyle='rgb(255,255,255)';c.fillRect(0,0,W,H);c.drawImage(X,0,0);
  for(let i=0;i<hs.length;i+=3){const rr=hs[i+2]*sx;c.drawImage(_fogLiveStamp,hs[i]*sx-rr,hs[i+1]*sy-rr,rr*2,rr*2);}
  FOGC._g=G;FOGC._h=fh;c.globalCompositeOperation='source-over';FOGT.needsUpdate=true;FOGC._v=(FOGC._v|0)+1;}
const VGL={};function vetGlow(r){const k=r>2?3:2;if(VGL[k])return VGL[k];const cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d'),g=x.createRadialGradient(32,32,4,32,32,31),c=k===3?'255,205,90':'150,200,255';g.addColorStop(0,'rgba('+c+',.0)');g.addColorStop(.55,'rgba('+c+',.28)');g.addColorStop(.8,'rgba('+c+',.55)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,64,64);return VGL[k]=cv;}
const RKV=new Map();   // rank-up flash: last rank seen per unit (view only)
const SHORTN={inf:'INF',at:'ANTI-TANK',aa:'ANTI-AIR',tank:'TANK',arty:'ARTILLERY',apc:'CARRIER',hero:'HERO',champ:'HERO',hacker:'HACKER',dozer:'DOZER',demo:'DEMO',sniper:'SNIPER',mlrs:'MLRS',ifv:'CARRIER'};
/* Supply area: progressive disclosure via GPU terrain contour + Ammo Truck tethers/auras */
let SUPC={t:-9,P:null},SUP_PULSE=null;
function ringOn(c,x,y,r,col,fill){c.beginPath();for(let i=0;i<=18;i++){const a=i/18*6.2832,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r,p=toScreen0(px,groundH(px,py)+2,py,_hudP);if(p.z>1)return;if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);}if(fill){c.fillStyle=fill;c.fill();}c.strokeStyle=col;c.stroke();}
function supplyWanted(){return false;}
let KEYO=false,_bbT=0;
function drawSupplyTowns(c){if(!G||G.over)return;if(typeof SUPU!=='undefined'&&SUPU.a)SUPU.a.value=0;try{const _now=performance.now(),ba=_now-_bbT;if(ba>250&&(!FJ.n||ba>600)){_bbT=_now;battleBanner();}hudTick();edgeTick();}catch(e){}}
// small pictograms on the health bar: broken track (orange), jammed turret (blue), engine fire (red)
function critIcons(c,x,y,crit){let i=0;for(let b=1;b<=4;b<<=1){if(!(crit&b))continue;const cx=x-i*14;i++;c.fillStyle='rgba(0,0,0,.78)';c.beginPath();c.arc(cx,y,6.2,0,7);c.fill();
    if(b===1){c.fillStyle='#f0a040';for(let q=-1;q<=1;q++)c.fillRect(cx-4.5+q*3.2+1.6,y-1.6,2.4,3.2);c.strokeStyle='#ff5a40';c.lineWidth=1.4;c.beginPath();c.moveTo(cx-4,y+4);c.lineTo(cx+4,y-4);c.stroke();}
    else if(b===2){c.strokeStyle='#8fc4ff';c.lineWidth=1.6;c.beginPath();c.arc(cx-.5,y+.5,2.6,Math.PI,0);c.moveTo(cx+1,y-1);c.lineTo(cx+5,y-3);c.stroke();c.strokeStyle='#ff5a40';c.lineWidth=1.3;c.beginPath();c.moveTo(cx-4,y+4);c.lineTo(cx+4,y-4);c.stroke();}
    else{c.fillStyle='#ff6a2a';c.beginPath();c.moveTo(cx,y-5);c.quadraticCurveTo(cx+4.5,y,cx+2.4,y+4);c.lineTo(cx-2.4,y+4);c.quadraticCurveTo(cx-4.5,y,cx,y-5);c.fill();c.fillStyle='#ffd35a';c.beginPath();c.moveTo(cx,y-1);c.quadraticCurveTo(cx+2,y+1.5,cx+1,y+3.4);c.lineTo(cx-1,y+3.4);c.quadraticCurveTo(cx-2,y+1.5,cx,y-1);c.fill();}}}
const BLD_TITLE={hq:'COMMAND HQ',barracks:'BARRACKS',gen:'POWER GENERATOR',factory:'WAR FACTORY',airfield:'AIRFIELD',shipyard:'SHIPYARD',bunker:'BUNKER',turret:'DEFENSE GUN',sam:'AA MISSILE SITE',coast:'COASTAL BATTERY',tunnel:'TUNNEL',radio:'RADIO & TV',uplink:'STRIKE CENTER',depot:'SUPPLY DEPOT',econ:'REVENUE CENTER',fort:'MOUNTAIN FORTRESS'};
const _BLD_TW={};
function drawBldGlyph(c,k,x,y,col){c.strokeStyle=col;c.fillStyle=col;c.lineWidth=1.35;c.lineCap='round';c.lineJoin='round';
  if(k==='hq'){c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?2.1:4.8;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();c.fill();}
  else if(k==='barracks'){c.beginPath();c.moveTo(x-4.5,y+3.5);c.lineTo(x-4.5,y-.5);c.lineTo(x,y-4.5);c.lineTo(x+4.5,y-.5);c.lineTo(x+4.5,y+3.5);c.closePath();c.stroke();c.fillRect(x-1.2,y+.5,2.4,3);}
  else if(k==='gen'){c.beginPath();c.moveTo(x+1,y-4.8);c.lineTo(x-3,y+.4);c.lineTo(x+.2,y+.4);c.lineTo(x-1.2,y+4.8);c.lineTo(x+3,y-.6);c.lineTo(x-.2,y-.6);c.closePath();c.fill();}
  else if(k==='factory'){c.beginPath();c.moveTo(x-4.5,y+3.8);c.lineTo(x-4.5,y-.5);c.lineTo(x-1.5,y-3.5);c.lineTo(x-1.5,y-.5);c.lineTo(x+1.5,y-3.5);c.lineTo(x+1.5,y+3.8);c.closePath();c.stroke();c.fillRect(x+2.4,y-4.2,1.8,8);}
  else if(k==='airfield'){c.beginPath();c.moveTo(x,y-4.8);c.lineTo(x+1.4,y-1.2);c.lineTo(x+4.8,y+1.2);c.lineTo(x+1.2,y+1.2);c.lineTo(x+1,y+4);c.lineTo(x+2.4,y+4.8);c.lineTo(x-2.4,y+4.8);c.lineTo(x-1,y+4);c.lineTo(x-1.2,y+1.2);c.lineTo(x-4.8,y+1.2);c.lineTo(x-1.4,y-1.2);c.closePath();c.fill();}
  else if(k==='shipyard'){c.beginPath();c.moveTo(x,y-4.5);c.lineTo(x,y+2.5);c.moveTo(x-2.8,y-2);c.lineTo(x+2.8,y-2);c.moveTo(x-4,y+.8);c.quadraticCurveTo(x,y+5,x+4,y+.8);c.stroke();}
  else if(k==='bunker'){c.beginPath();c.moveTo(x-4.8,y+3.6);c.lineTo(x-3.5,y-2.5);c.lineTo(x+3.5,y-2.5);c.lineTo(x+4.8,y+3.6);c.closePath();c.stroke();c.fillRect(x-2.6,y-.8,5.2,1.6);}
  else if(k==='turret'||k==='coast'){c.beginPath();c.arc(x-1,y+1.5,2.8,Math.PI,0);c.lineTo(x+1.8,y+3.8);c.lineTo(x-3.8,y+3.8);c.closePath();c.fill();c.beginPath();c.moveTo(x+.5,y);c.lineTo(x+4.8,y-3);c.stroke();}
  else if(k==='sam'){c.beginPath();c.moveTo(x-3.8,y+3.8);c.lineTo(x+2.8,y-2.8);c.moveTo(x+2.8,y-2.8);c.lineTo(x+.5,y-3);c.moveTo(x+2.8,y-2.8);c.lineTo(x+3,y-.5);c.moveTo(x-4.2,y+.8);c.lineTo(x+4.2,y+4.2);c.stroke();}
  else if(k==='tunnel'||k==='fort'){c.beginPath();c.moveTo(x-4.5,y+3.5);c.lineTo(x-4.5,y);c.arc(x,y,4.5,Math.PI,0);c.lineTo(x+4.5,y+3.5);c.stroke();c.fillRect(x-2.2,y,4.4,3.5);}
  else if(k==='radio'){c.beginPath();c.moveTo(x,y-3.5);c.lineTo(x-2.8,y+4);c.moveTo(x,y-3.5);c.lineTo(x+2.8,y+4);c.moveTo(x-1.8,y+1);c.lineTo(x+1.8,y+1);c.stroke();c.beginPath();c.arc(x,y-3.5,2.2,-2.5,-.6);c.stroke();c.beginPath();c.arc(x,y-3.5,4.2,-2.5,-.6);c.stroke();}
  else if(k==='uplink'){c.beginPath();c.arc(x,y,3.5,0,7);c.moveTo(x-5,y);c.lineTo(x+5,y);c.moveTo(x,y-5);c.lineTo(x,y+5);c.stroke();}
  else if(k==='depot'){c.strokeRect(x-4,y-1,3.6,4);c.strokeRect(x+.4,y-1,3.6,4);c.strokeRect(x-2,y-4.2,4,3);}
  else if(k==='supply'){c.strokeRect(x-4.5,y-.2,4.2,3.8);c.strokeRect(x-3.2,y-3.8,3.6,3.2);c.beginPath();c.moveTo(x+2.6,y-3.6);c.lineTo(x+2.6,y+3.8);c.moveTo(x+4.2,y-2.2);c.lineTo(x+1.2,y-2.2);c.lineTo(x+1.2,y);c.lineTo(x+4.2,y);c.lineTo(x+4.2,y+2.2);c.lineTo(x+1,y+2.2);c.stroke();}
  else if(k==='quarry'){c.beginPath();c.moveTo(x-4.5,y+3.8);c.lineTo(x-4.5,y+.8);c.lineTo(x-2,y+.8);c.lineTo(x-2,y-2);c.lineTo(x+.8,y-2);c.lineTo(x+.8,y-4.2);c.lineTo(x+4.5,y-4.2);c.lineTo(x+4.5,y+3.8);c.closePath();c.fill();}
  else if(k==='mine'){c.beginPath();c.moveTo(x-3.8,y-1.5);c.quadraticCurveTo(x,y-5.2,x+3.8,y-1.5);c.moveTo(x,y-3.2);c.lineTo(x,y+4.2);c.stroke();c.beginPath();c.moveTo(x+2.2,y+1.2);c.lineTo(x+4.2,y+2.8);c.lineTo(x+2.6,y+4.4);c.lineTo(x+.8,y+2.8);c.closePath();c.fill();}
  else if(k==='hosp'){c.fillRect(x-1.2,y-4,2.4,8);c.fillRect(x-4,y-1.2,8,2.4);}
  else if(k==='econ'){c.beginPath();c.arc(x,y,4.2,0,7);c.stroke();c.beginPath();c.moveTo(x,y-2.8);c.lineTo(x,y+2.8);c.moveTo(x+1.8,y-1.6);c.lineTo(x-1.4,y-1.6);c.lineTo(x-1.4,y);c.lineTo(x+1.4,y);c.lineTo(x+1.4,y+1.6);c.lineTo(x-1.8,y+1.6);c.stroke();}
  else if(k==='oil'){c.beginPath();c.moveTo(x,y-4.6);c.lineTo(x-3.5,y+4);c.moveTo(x,y-4.6);c.lineTo(x+3.5,y+4);c.moveTo(x-2.2,y+1);c.lineTo(x+2.2,y+1);c.moveTo(x-1.3,y-1.6);c.lineTo(x+1.3,y-1.6);c.stroke();}
  else{c.strokeRect(x-4,y-3.2,8,6.8);c.fillRect(x-1.5,y,3,3.6);}
  c.lineCap='butt';c.lineJoin='miter';}
function incomeRateOf(o){
  if(!o||o.dead||o.pw||(o.res0&&o.res<=0)||(o.tb&&(!TB[o.tb]||!TB[o.tb].inc)))return 0;
  const T=o.owner>=0&&G.teams[o.owner];
  const im=(T&&typeof incMul==='function')?incMul(T):1;
  if(o.tb)return Math.round(TB[o.tb].inc*(G.bs||1)*im/2);
  return Math.round(14*((T&&T.F&&T.F.mods&&T.F.mods.oil)||1)*(G.bs||1)*im/2);}
const _hTun=[],_hBld=[],_hGar=[],_hBun=[],_hCbr=[],_hHq=[],_carrAct=new Map(),_ecPer={},_hudP3={x:0,y:0,z:0},_hudPts=[{x:0,y:0,z:0},{x:0,y:0,z:0},{x:0,y:0,z:0},{x:0,y:0,z:0}],_hudPb=[{x:0,y:0,z:0},{x:0,y:0,z:0},{x:0,y:0,z:0},{x:0,y:0,z:0}],_tunTmp=[];
const _AMMO_PIP_CLS=new Set(['tank','arty','aa','at']),_D_MV=[5,5],_D_AM=[6,4],_D_AP=[7,5],_D_NO=[],_D_MN=[2,2],_CORN4=[[-1,-1],[1,-1],[-1,1],[1,1]],_AIM_ANG=[0,1.5708,3.1416,4.7124],_defPosts=new Map(),_patSeen=new Set(),_HUD_TW={};
function _hudTxt(c,t,x,y,col){c.lineJoin='round';c.lineWidth=2.6;c.strokeStyle='rgba(0,0,0,.86)';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y);}
function drawHUD(){const c=hx;c.setTransform(hdpr,0,0,hdpr,0,0);c.clearRect(0,0,VW,VH);
  try{drawSupplyTowns(c);}catch(_){}
  _selSet.clear();for(let i=0;i<G.sel.length;i++)_selSet.add(G.sel[i]);
  _hTun.length=0;_hBld.length=0;_hGar.length=0;_hBun.length=0;_hCbr.length=0;_hHq.length=0;_carrAct.clear();let carrInit=false;
  for(const k in _ecPer)_ecPer[k]=0;
  const nowMs=performance.now(),amOn=ammoOn(),pwLow=!!(G.battle&&pwView().low),showBld=cam.dist<=1400;
  for(let ei=0,elen=G.ents.length;ei<elen;ei++){const e=G.ents[ei];if(e.dead)continue;
    const o=OBJ.get(e.id),off=!!(o&&!o.visible),v=vis(e);
    if(!(e.dis>G.t)){
      if(!e.isB&&e.kind==='cbr'&&e.team===ME&&(_selSet.has(e)||HOVE===e))_hCbr.push(e);
      else if(e.isB&&e.kind==='hq'&&e.built>=1&&!e.disv)_hHq.push(e);
    }
    if(e.isB){
      const ek=(showBld&&v&&e.kind==='econ'&&e.built>=1)?(_ecPer[e.team]=(_ecPer[e.team]||0)+1):0;
      if(!off){
        if(e.team===ME&&isTun(e)&&e.built>=1)_hTun.push(e);
        else if(showBld&&v&&e.kind!=='garrison')_hBld.push(e,ek);
        if(e.kind==='garrison'&&ally(e.team,ME))_hGar.push(e);
        else if(e.kind==='bunker'&&e.built>=1&&ally(e.team,ME))_hBun.push(e);
      }
    }
    if(off||!v)continue;
    const sel=_selSet.has(e);if(G.battle&&e.isB&&e.built>=1&&POWER.use[e.kind]&&(e.disv||e.dis>G.t)){const q=toScreen0(e.x,unitH(e)+BH[e.kind]+24,e.y,_hudP2);if(q.z<=1){const lp=ally(e.team,ME)&&pwLow,qx=Math.round(q.x),qy=Math.round(q.y);c.textAlign='center';c.font='700 10px system-ui,sans-serif';c.fillStyle='rgba(0,0,0,.78)';c.fillRect(qx-30,qy-9,60,14);_hudTxt(c,'\u26A1 '+(lp?'NO POWER':'OFFLINE'),qx,qy+2,lp?'#ff6a55':'#7fd0ff');c.strokeStyle=c.fillStyle;c.lineWidth=1.4;c.beginPath();c.moveTo(qx-26,qy+3);c.lineTo(qx-18,qy-7);c.stroke();}}   /* Battle: small no-power marker on an electronic building that is switched off */
    let mo;
    const trLoaded=!e.isB&&e.s&&e.s.cap&&ally(e.team,ME)&&(MODE==='client'?(e.cargoN>0||!!e.cargo):(e.cargo&&e.cargo.length>0));
    if(SET.hp!=='all'&&!sel&&!trLoaded&&!(!e.isB&&e.s&&e.s.carrier&&ally(e.team,ME))&&!(e.isB&&e.sell)&&e.hp>=e.max&&!(e.rank>0)&&!(e.isB&&e.built<1)&&!e.hacking&&!e.planting&&!(e.building&&e.team===ME)&&!((e.supp||0)>.5&&!e.isB)&&!(e.rout>G.t||e.routV)&&!(e.team===ME&&!e.isB&&(mo=moraleOf(e),mo&&mo.v<.995))&&!(e.team===ME&&G.sqOf&&G.sqOf[e.id])&&!(e.mark>G.t||e.markV)&&!(e.am!==undefined&&e.amx&&ally(e.team,ME)&&(e.am<e.amx*.3||(e.sup&&e.am<e.amx*.99)))&&!(e.crit&&!e.isB)&&!(e.isB?(e.cap?e.cap.p:e.capP)>0:e.capP>0))continue;
    const top=e.isB?BH[e.kind]+8:entHeightMid(e)+(e.s.dom==='air'?14:16);const p=toScreen0(e.x,unitH(e)+top,e.y,_hudP);if(p.z>1||p.x<-40||p.y<-40||p.x>VW+40||p.y>VH+40)continue;
    const w=Math.max(e.isB?24:14,Math.min(e.isB?80:46,(e.isB?e.size*.7:e.r*2)*PPU)),px=Math.round(p.x),py=Math.round(p.y),rw=Math.round(w),bx=Math.round(px-rw/2);   /* orderfeel: small bars, not clutter */
    if(sel||e.hp<e.max||SET.hp==='all'){const f=Math.max(0,e.hp/e.max),fw=Math.round(rw*f),tc=G.teams[e.team]&&G.teams[e.team].color;c.fillStyle='rgba(4,7,6,.86)';c.fillRect(bx-1,py-1,rw+2,5);if(tc){c.fillStyle=tc;c.fillRect(bx-3,py-1,3,5);}c.fillStyle='rgba(255,255,255,.07)';c.fillRect(bx,py,rw,3);c.fillStyle=f>.5?'#74d08f':f>.25?'#e3b341':'#ea5a40';c.fillRect(bx,py,fw,3);if(fw>=4){c.fillStyle='rgba(255,255,255,.24)';c.fillRect(bx,py,fw,1);}if(rw>=30){c.fillStyle='rgba(0,0,0,.48)';for(let i=1;i<5;i++)c.fillRect(bx+Math.round(rw*i/5),py,1,3);}}
    if(e.crit&&!e.isB)critIcons(c,bx-8,py+2,e.crit);
    {const cp=e.isB?(e.cap?e.cap.p:e.capP):(e.capP||0);if(cp>0){const cw=Math.max(46,rw),cx=Math.round(px-cw/2),cy=py-17,cf=Math.round((cw-2)*Math.min(1,cp));c.fillStyle='rgba(8,12,10,.88)';c.fillRect(cx,cy,cw,6);c.fillStyle=e.isB?'#4fe0b5':'#ffd166';c.fillRect(cx+1,cy+1,cf,4);if(cf>=4){c.fillStyle='rgba(255,255,255,.22)';c.fillRect(cx+1,cy+1,cf,1);}c.font='700 10px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,(e.isB?'CAPTURING ':'HIJACKING ')+Math.round(cp*100)+'%',px,cy-3,e.isB?'#74f0c8':'#ffe27a');}}
    if(amOn&&e.am!==undefined&&e.amx&&!e.isB&&ally(e.team,ME)){const fa=e.am/e.amx,low=fa<.3,refill=!!(e.sup&&fa<.99),oos=!e.sup&&e.am<=0;
      const hot=MODE==='client'?(!!e.sup&&((G.amCaches&&G.amCaches.some(q=>!q.dead&&q.kind!=='salvage'&&ally(q.team,e.team)&&(q.x-e.x)*(q.x-e.x)+(q.y-e.y)*(q.y-e.y)<=q.r*q.r))||false)):((e.hotT||0)>G.t);
      if(sel||low||refill||hot){const y=py+(sel||e.hp<e.max||SET.hp==='all'?9:4),fw=Math.max(e.am<=0?rw:2,Math.round(rw*fa));c.fillStyle='rgba(4,7,6,.84)';c.fillRect(bx-1,y-1,rw+2,4);
        const fl=e.am<=0&&((nowMs/260)|0)%2;
        c.fillStyle=e.am<=0?(fl?'#ff5a40':'#8a2a20'):refill?'#62e884':hot?'#ffd166':low?'#f2d14a':'#c9b784';
        c.fillRect(bx,y,fw,2);
        if(rw>=20&&e.s&&_AMMO_PIP_CLS.has(e.s.cls)){c.fillStyle='rgba(0,0,0,.55)';for(let i=1;i<4;i++)c.fillRect(bx+Math.round(rw*i/4),y,1,2);}
        if(hot&&sel){c.fillStyle='#ffe27a';c.beginPath();c.moveTo(bx-6,y+3);c.lineTo(bx-3,y-1.5);c.lineTo(bx,y+3);c.closePath();c.fill();}
        if(refill){const ry=y+((nowMs/140)%4);c.fillStyle='#96ffad';c.beginPath();c.moveTo(bx+rw+4,ry-2);c.lineTo(bx+rw+7,ry+2);c.lineTo(bx+rw+1,ry+2);c.closePath();c.fill();}}
      if(oos){const ix=bx+rw+8,iy=py+(sel?3:2),fl=((nowMs/340)|0)%2;c.fillStyle='rgba(16,8,6,.85)';c.beginPath();c.arc(ix,iy,7,0,7);c.fill();c.strokeStyle=fl?'#ff5a40':'#f0a040';c.lineWidth=1.5;c.stroke();
        c.fillStyle=fl?'#ff7a60':'#ffd27a';c.fillRect(ix-1.3,iy-3.5,2.6,4.5);c.beginPath();c.moveTo(ix-1.3,iy-3.5);c.lineTo(ix,iy-5.2);c.lineTo(ix+1.3,iy-3.5);c.fill();
        c.strokeStyle='#ff4a38';c.lineWidth=1.6;c.beginPath();c.moveTo(ix-4.5,iy+4.5);c.lineTo(ix+4.5,iy-4.5);c.stroke();
        if(mouse.in&&Math.hypot(mouse.x-ix,mouse.y-iy)<10){const tx='Out of ammo - press R to resupply or summon an Ammo Truck';c.font='600 11px system-ui,sans-serif';c.textAlign='left';const tw=_HUD_TW[tx]||(_HUD_TW[tx]=c.measureText(tx).width);c.fillStyle='rgba(0,0,0,.85)';c.fillRect(ix+9,iy-10,tw+10,19);c.fillStyle='#ffb090';c.fillText(tx,ix+14,iy+3);}}}
    if(e.aband&&!e.isB){c.font='bold 10px system-ui,sans-serif';c.textAlign='center';_hudTxt(c,'ABANDONED',px,py-5,ally(e.team,ME)?'#e3b341':'#ffd166');c.textAlign='left';}
    {if(mo===undefined)mo=!e.isB?moraleOf(e):null;if(mo&&(mo.v<.995||mo.st==='routing')&&(ally(e.team,ME)||sel||mo.v<.66)){const y=py+(sel||e.hp<e.max||SET.hp==='all'?5:0);c.fillStyle='rgba(4,7,6,.82)';c.fillRect(bx-1,y-1,rw+2,4);c.fillStyle=MOR_COL[mo.st];c.fillRect(bx,y,Math.max(2,Math.round(rw*mo.v)),2);if(mo.st==='fearless'){c.fillStyle='#5fd38a';c.beginPath();c.arc(bx+rw+5,y+1,2.2,0,7);c.fill();}}}
    if(!e.isB&&e.team===ME&&G.sqOf&&G.sqOf[e.id]){const q=G.sqOf[e.id];c.fillStyle='rgba(5,8,7,.84)';c.fillRect(bx-13,py-3,10,10);c.strokeStyle='rgba(227,179,65,.38)';c.lineWidth=1;c.strokeRect(bx-12.5,py-2.5,9,9);c.fillStyle='#e3b341';c.font='700 10px IBM Plex Mono, monospace';c.textAlign='center';c.fillText(q,bx-8,py+5);}
    if(e.rank>1&&!e.isB){const gs=vetGlow(e.rank),fp=toScreen0(e.x,unitH(e),e.y,_hudP2);if(fp.z<=1){const R=Math.max(14,Math.min(70,e.r*PPU*3.2)),pu=.6+.4*Math.sin(nowMs/(e.rank>2?380:620)+e.id);c.globalCompositeOperation='lighter';c.globalAlpha=(sel?1:.8)*pu;c.drawImage(gs,fp.x-R,fp.y-R*.62,R*2,R*1.24);c.globalCompositeOperation='source-over';c.globalAlpha=1;}}   // elite = cool silver-blue shimmer, heroic = gold (one cached sprite each, drawn only for ranks 2-3)
    if(e.rank>0&&!e.isB){const rk=RKV.get(e.id);const fl=rk?Math.max(0,1-(nowMs-rk.t)/1600):0;
      // rank chevrons (gold V's, 1-3) above the unit, with a short gold flash + ring when it levels up
      const cx=px,cy=py-9;c.lineJoin='round';
      if(fl>0){c.strokeStyle='rgba(255,224,120,'+(.8*fl)+')';c.lineWidth=2;c.beginPath();c.arc(cx,cy-3,6+16*(1-fl),0,7);c.stroke();}
      c.fillStyle=fl>0?'#fff3b0':'#f2c94c';c.strokeStyle='rgba(0,0,0,.75)';c.lineWidth=1;c.beginPath();
      for(let i=0;i<e.rank;i++){const y=cy-i*4.5;c.moveTo(cx-5,y);c.lineTo(cx,y+3.6);c.lineTo(cx+5,y);c.lineTo(cx+5,y-2.2);c.lineTo(cx,y+1.4);c.lineTo(cx-5,y-2.2);c.closePath();}
      c.fill();c.stroke();}
    else if(e.rank>0){c.fillStyle='#f2c94c';c.strokeStyle='rgba(0,0,0,.7)';c.lineWidth=1;c.beginPath();for(let i=0;i<e.rank;i++){const x=bx+rw+4,y=py+4-i*4;c.moveTo(x,y);c.lineTo(x+4,y-3);c.lineTo(x+8,y);c.lineTo(x+8,y+2);c.lineTo(x+4,y-1);c.lineTo(x,y+2);c.closePath();}c.fill();c.stroke();}
    if(!e.isB&&e.kind==='champ'){const cx=px,cy=py-(e.rank>0?9+e.rank*4.5+7:19);c.fillStyle=(e.team===ME&&(e.habT||0)<=G.t)?'#ffe27a':'#d6a93a';c.strokeStyle='rgba(0,0,0,.85)';c.lineWidth=1.3;c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?3.6:8;c.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);}c.closePath();c.fill();c.stroke();}   // hero squad: gold star (brighter when the ability is ready)
    // CoH cover shield (emerald heavy/dug-in, amber light) & 3px suppression meter + pinned/suppressed pill
    if(!e.isB&&e.s&&isInf(e.s)){let cv=e._hcv|0;if(nowMs-(e._hcvT||0)>350){e._hcvT=nowMs;try{cv=typeof coverKind==='function'?coverKind(e.x,e.y):(e.cov|0);}catch(_){cv=0;}e._hcv=cv;}
      if(cv>0){const ix=bx+rw+7,iy=py-2,hv=cv>=2;c.fillStyle=hv?'rgba(16,46,28,.88)':'rgba(48,36,12,.88)';c.beginPath();c.moveTo(ix-4,iy-4);c.lineTo(ix+4,iy-4);c.lineTo(ix+4,iy+1);c.lineTo(ix,iy+5.5);c.lineTo(ix-4,iy+1);c.closePath();c.fill();c.strokeStyle=hv?'#5ee292':'#f2c94c';c.lineWidth=1.2;c.stroke();c.fillStyle=c.strokeStyle;if(hv)c.fillRect(ix-2,iy-2,4,4);else{c.beginPath();c.arc(ix,iy,1.6,0,7);c.fill();}}}
    {const sup=e.supp||0;if(!e.isB&&sup>.08&&e.s&&e.s.dom!=='air'){const sy=py+((sel||e.hp<e.max||SET.hp==='all')?5:0)+((mo&&(mo.v<.995||mo.st==='routing'))?4:0);c.fillStyle='rgba(4,7,6,.84)';c.fillRect(bx-1,sy-1,rw+2,4);c.fillStyle=sup>=.72?(Math.sin(nowMs/115)>0?'#ff4c3b':'#ff8a62'):sup>.5?'#ea5a40':'#f2b830';c.fillRect(bx,sy,Math.max(2,Math.round(rw*Math.min(1,sup))),3);}
      if(!e.isB&&sup>.5&&e.s&&e.s.dom!=='air'){const f=toScreen0(e.x,unitH(e),e.y,_hudP2),pu=.5+.5*Math.sin(nowMs/160);
      if(f.z<=1){c.strokeStyle='rgba(234,90,64,'+(.35+.35*pu)+')';c.lineWidth=1.6;c.beginPath();c.ellipse(f.x,f.y,Math.max(7,e.r*PPU*1.1),Math.max(3.5,e.r*PPU*.55),0,0,7);c.stroke();}
      const ix=bx-8,iy=py-2;c.fillStyle='rgba(30,10,8,.8)';c.beginPath();c.moveTo(ix-5,iy-5);c.lineTo(ix+5,iy-5);c.lineTo(ix+5,iy+2);c.lineTo(ix,iy+7);c.lineTo(ix-5,iy+2);c.closePath();c.fill();c.strokeStyle=sup>=.72?'#ff4c3b':'#ea5a40';c.lineWidth=1.2;c.stroke();c.beginPath();c.moveTo(ix,iy-3);c.lineTo(ix,iy+2);c.moveTo(ix-2.5,iy);c.lineTo(ix,iy+3);c.lineTo(ix+2.5,iy);c.stroke();}}
    if(e.isB&&e.rep&&e.hp<e.max){const bob=Math.sin(nowMs/260)*2,wx=bx+rw+9,wy=py-3+bob;c.save();c.translate(wx,wy);c.rotate(-.7);c.fillStyle='rgba(12,22,32,.85)';c.beginPath();c.arc(0,0,9,0,7);c.fill();c.strokeStyle='#8fd0ff';c.lineWidth=1.3;c.stroke();c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(0,6);c.lineTo(0,-2);c.stroke();c.lineWidth=2;c.beginPath();c.arc(0,-4.5,3,.5,Math.PI*2-.5);c.stroke();c.restore();}   // Zero Hour: a wrench floats over a building that repairs itself
    if(e.isB&&e.sell){c.font='700 12px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,'SELLING'+(MODE==='client'?'':' '+Math.max(0,Math.ceil(e.sell-G.t))+'s'),px,py+22,'#f2d35a');}
    if(e.isB&&e.built<1){const fw=Math.round(rw*e.built);c.fillStyle='rgba(4,7,6,.86)';c.fillRect(bx-1,py+6,rw+2,6);c.fillStyle='#e3b341';c.fillRect(bx,py+7,fw,4);if(fw>=4){c.fillStyle='rgba(255,255,255,.25)';c.fillRect(bx,py+7,fw,1);}if(e.stall&&e.team===ME){c.font='600 11px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,'WAITING FOR CONSTRUCTION VEHICLE',px,py+24,'#e3b341');}}
    if(!e.isB&&e.team!==ME&&(e.mark>G.t||e.markV)){c.strokeStyle='#ea5a40';c.lineWidth=1.5;c.beginPath();c.arc(px,py-14,6,0,7);c.moveTo(px-9,py-14);c.lineTo(px+9,py-14);c.moveTo(px,py-23);c.lineTo(px,py-5);c.stroke();}
    {const rt=MODE==='client'?e.routV:e.rout>G.t,sh=!rt&&(MODE==='client'?e.shakV:(!e.isB&&e.s&&canRout(e)&&!fearlessT(G.teams[e.team],e)&&(e.fear||0)>courageOf(e)*.65)),sp=e.supp||0;
     if(!e.isB&&rt){c.font='700 11px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,'ROUTING',px,py-6,ally(e.team,ME)?'#ea5a40':'#f2c94c');}
     else if(!e.isB&&e.team===ME&&sh){c.font='600 10px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,'SHAKEN',px,py-6,'#e3b341');}
     else if(!e.isB&&sp>=.72&&e.s&&e.s.dom!=='air'){c.font='700 10px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,'PINNED',px,py-6,Math.sin(nowMs/120)>0?'#ff4c3b':'#ffa07a');}
     else if(!e.isB&&e.team===ME&&sp>.35&&e.s&&e.s.dom!=='air'){c.font='600 10px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,'SUPPRESSED',px,py-6,'#f2c94c');}}
    if((e.kind==='dozer'||e.kind==='sapper')&&e.building&&e.team===ME){c.font='600 11px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,e.kind==='sapper'?'REPAIRING':'BUILDING',px,py-6,'#e3b341');}
    if(!e.isB&&e.s&&e.s.cap&&ally(e.team,ME)){const cn=MODE==='client'?(e.cargoN!=null?e.cargoN:(e.cargo?e.s.cap:0)):cargoLoad(e);
      if(cn>0||sel){const lbl=cn+'/'+e.s.cap;c.font='700 10.5px IBM Plex Mono, monospace';const tw=Math.round((_HUD_TW['c'+lbl]||(_HUD_TW['c'+lbl]=c.measureText(lbl).width))+10),cx0=Math.round(px-tw/2),py0=py-16;
        c.fillStyle='rgba(8,12,10,.84)';c.fillRect(cx0,py0-11,tw,14);c.strokeStyle=cn>=e.s.cap?'#e3b341':cn?'#74d08f':'#55655c';c.lineWidth=1;c.strokeRect(cx0+.5,py0-10.5,tw-1,13);
        c.fillStyle=cn>=e.s.cap?'#ffe27a':cn?'#9ee07a':'#9aa79f';c.textAlign='center';c.fillText(lbl,px,py0-1);}}
    if(!e.isB&&e.s&&e.s.carrier&&ally(e.team,ME)){if(!carrInit){carrInit=true;for(let ci=0;ci<G.ents.length;ci++){const x=G.ents[ci];if(!x.isB&&!x.dead&&x._carr)_carrAct.set(x._carr,(_carrAct.get(x._carr)||0)+1);}}const act=_carrAct.get(e.id)||0,rdy=e._sorties==null?4:Math.max(0,Math.min(4,e._sorties));
      if(sel||act>0||rdy<4){const pw=6,pg=2,tot=4,aw=tot*(pw+pg)-pg+24,ax0=Math.round(px-aw/2),by=py-29;
        c.fillStyle='rgba(8,12,10,.84)';c.fillRect(ax0,by,aw,14);c.strokeStyle=sel?'#ffe27a':'rgba(120,210,170,.6)';c.lineWidth=1;c.strokeRect(ax0+.5,by+.5,aw-1,13);
        c.font='700 9.5px Saira Condensed, sans-serif';c.fillStyle='#9be6ff';c.textAlign='left';c.textBaseline='middle';c.fillText('AIR',ax0+4,by+7.5);c.textBaseline='alphabetic';
        for(let q=0;q<tot;q++){const px0=ax0+21+q*(pw+pg);if(q<rdy){c.fillStyle='#74e0a8';c.fillRect(px0,by+4,pw,6);}else if(q<rdy+act){c.fillStyle='#f2c94c';c.fillRect(px0,by+4,pw,6);}else{c.strokeStyle='rgba(200,215,205,.45)';c.lineWidth=1;c.strokeRect(px0+.5,by+4.5,pw-1,5);}}}}
    if(e.hacking||e.planting){c.font='600 11px Saira Condensed, sans-serif';c.textAlign='center';_hudTxt(c,e.planting?'PLANTING':(e.order&&e.order.type==='hack'||e.hk)?'HACKING':'+$ ONLINE',px,py-6,e.planting?'#ea5a40':'#74d08f');}}
  if(_hTun.length){const T=G.teams[ME];if(T){const nT=MODE==='client'?(T.tunN|0):(T.tun||[]).length,KT=MODE==='client'?(T.tunK||{}):tunKinds(T),nF=MODE==='client'?(T.fortN|0):fortN(ME),KF=MODE==='client'?(T.fortK||{}):fortKinds(ME);
   for(let ti=0;ti<_hTun.length;ti++){const e=_hTun[ti],FT=e.kind==='fort',n=FT?nF:nT,K=FT?KF:KT,CAP=FT?FORT_CAP:(MODE==='client'?(T.tunCap||TUN_CAP):tunCap(ME));const p=toScreen0(e.x,groundH(e.x,e.y)+BH.tunnel+14,e.y,_hudP);if(p.z>1||p.x<-80||p.y<-40||p.x>VW+80||p.y>VH+40)continue;
     let t2='empty';if(n){_tunTmp.length=0;for(const k in K)if(K[k])_tunTmp.push([k,K[k]]);_tunTmp.sort((a,b)=>b[1]-a[1]);t2='';for(let i=0;i<_tunTmp.length;i++)t2+=(i?' \u00b7 ':'')+_tunTmp[i][1]+' '+(SHORTN[_tunTmp[i][0]]||_tunTmp[i][0].toUpperCase());}const t1=(e.kind==='fort'?'MOUNTAIN FORTRESS ':'TUNNEL ')+n+'/'+CAP;
     c.font='700 12px Saira Condensed, sans-serif';const w1=c.measureText(t1).width;c.font='500 10px IBM Plex Mono, monospace';const w2=c.measureText(t2).width;const W=Math.round(Math.max(w1,w2)+14),H=n?31:29,tx=Math.round(p.x),ty=Math.round(p.y),rx=Math.round(tx-W/2),ry=ty-H;
     c.fillStyle='rgba(8,12,10,.84)';c.fillRect(rx,ry,W,H);c.strokeStyle=n>=CAP?'#ea5a40':n?'#74d08f':'#55655c';c.lineWidth=1.5;c.strokeRect(rx+.5,ry+.5,W-1,H-1);
     c.fillStyle=n>=CAP?'#ea5a40':'#e8efe9';c.textAlign='center';c.font='700 12px Saira Condensed, sans-serif';c.fillText(t1,tx,ry+13);c.font='500 10px IBM Plex Mono, monospace';c.fillStyle=n?'#b9d8c2':'#7f8f86';c.fillText(t2,tx,ry+25);
     c.fillStyle='rgba(0,0,0,.5)';c.fillRect(rx+3,ty-3,W-6,2);c.fillStyle=n>=CAP?'#ea5a40':'#74d08f';c.fillRect(rx+3,ty-3,Math.round((W-6)*n/CAP),2);}}}
  if(showBld&&_hBld.length){c.save();c.font='bold 11px system-ui,sans-serif';c.textAlign='left';c.textBaseline='middle';
    for(let bi=0;bi<_hBld.length;bi+=2){const e=_hBld[bi],ek=_hBld[bi+1];
      const T=e.team>=0&&G.teams[e.team];
      const lbl0=BLD_TITLE[e.kind]||(STRUCT[e.kind]&&STRUCT[e.kind].name.toUpperCase())||e.kind.toUpperCase();
      const lbl=(e.ofac&&T&&e.ofac!==T.fac)?lbl0+' ['+e.ofac+']':lbl0;
      const top=(BH[e.kind]||28)+12,p=toScreen0(e.x,unitH(e)+top,e.y,_hudP);if(p.z>1||p.x<-110||p.y<-40||p.x>VW+110||p.y>VH+40)continue;
      let sub='';
      if(e.kind==='depot'&&e.built>=1&&e.team>=0)sub=' $';
      else if(ek){const es=e.s||(T&&bstats(T.fac,'econ'));const r=es?Math.round(es.inc*(ECON_RATE[ek-1]||0)*((e.dis>G.t||e.disv)?0:1)*(T&&typeof incMul==='function'?incMul(T):1)):0;if(r>0)sub=' +$'+r+'/s';}
      const tw=_BLD_TW[lbl]||(_BLD_TW[lbl]=Math.ceil(c.measureText(lbl).width)),sw=sub?(_BLD_TW[sub]||(_BLD_TW[sub]=Math.ceil(c.measureText(sub).width))):0,bw=tw+sw+26,bh=17,bx=p.x-bw/2;
      const pwOff=G.battle&&e.built>=1&&POWER.use[e.kind]&&(e.disv||e.dis>G.t);
      const by=p.y-(pwOff?42:26),col=T?T.color:'#b9c2b3',gcol=e.kind==='depot'&&e.team>=0?'#f2c94c':col,sel=_selSet.has(e);
      c.globalAlpha=e.mem?.65:1;
      c.fillStyle='rgba(8,12,10,.80)';c.fillRect(bx,by,bw,bh);
      c.strokeStyle=sel?'#ffe27a':'rgba(255,255,255,.16)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      c.fillStyle=col;c.fillRect(bx,by,4,bh);
      drawBldGlyph(c,e.kind,bx+12,by+bh/2,gcol);
      c.fillStyle='#e8f2e8';c.fillText(lbl,bx+20,by+bh/2+1);
      if(sub){c.fillStyle='#ffe27a';c.fillText(sub,bx+20+tw,by+bh/2+1);}}
    c.restore();}
  // garrison prompt: with infantry selected, outline the city building under the cursor and say how many fit
  {const inf=G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&typeof canGarrison==='function'&&canGarrison(u));if(inf&&!G.place&&!G.aim){if(nowMs-(drawHUD.ht||0)>90){drawHUD.ht=nowMs;const w=screenToWorld(mouse.x,mouse.y);drawHUD.hc=civUnder(mouse.x,mouse.y,w);}
    const cv=drawHUD.hc;if(cv&&!cv.dead){const own=cv.g&&!cv.g.dead,mine=own&&ally(cv.g.team,ME),enemy=own&&!mine;const n=MODE==='client'?(own?(cv.g.occN|0):0):cv.occ.length,cap=cv.cap;const bh=cv.h,g0=groundH(cv.x,cv.y),hw=cv.dug?16:CELL/2;
      const pts=_hudPts,pb=_hudPb;
      toScreen0(cv.x-hw,g0+bh+1,cv.y-hw,pts[0]);toScreen0(cv.x+hw,g0+bh+1,cv.y-hw,pts[1]);toScreen0(cv.x+hw,g0+bh+1,cv.y+hw,pts[2]);toScreen0(cv.x-hw,g0+bh+1,cv.y+hw,pts[3]);
      toScreen0(cv.x-hw,g0,cv.y-hw,pb[0]);toScreen0(cv.x+hw,g0,cv.y-hw,pb[1]);toScreen0(cv.x+hw,g0,cv.y+hw,pb[2]);toScreen0(cv.x-hw,g0,cv.y+hw,pb[3]);
      c.strokeStyle=enemy?'#ea5a40':n>=cap?'#e3b341':'#74d08f';c.lineWidth=2;c.setLineDash(_D_NO);c.beginPath();c.moveTo(pts[0].x,pts[0].y);c.lineTo(pts[1].x,pts[1].y);c.lineTo(pts[2].x,pts[2].y);c.lineTo(pts[3].x,pts[3].y);c.closePath();for(let i=0;i<4;i++){c.moveTo(pts[i].x,pts[i].y);c.lineTo(pb[i].x,pb[i].y);}c.stroke();
      let top=pts[0];for(let i=1;i<4;i++)if(pts[i].y<top.y)top=pts[i];const t=cv.dug?(enemy?'ENEMY DUGOUT':n>=cap?'DUGOUT FULL '+n+'/'+cap:'CLICK TO ENTER DUGOUT  '+n+'/'+cap):enemy?'ENEMY-HELD BUILDING':n>=cap?'BUILDING FULL '+n+'/'+cap:'CLICK TO GARRISON  '+n+'/'+cap;c.font='700 12px Saira Condensed, sans-serif';const tw=c.measureText(t).width+12;c.fillStyle='rgba(8,12,10,.85)';c.fillRect(top.x-tw/2,top.y-24,tw,17);c.fillStyle=c.strokeStyle;c.textAlign='center';c.fillText(t,top.x,top.y-11);}}}
  // own garrisons: troop count over the building
  if(_hGar.length){c.font='700 11px Saira Condensed, sans-serif';c.textAlign='center';
    for(let gi=0;gi<_hGar.length;gi++){const e=_hGar[gi];const cv=civAtXYAny(e.x,e.y);const bh=cv?cv.h:20;const p=toScreen0(e.x,groundH(e.x,e.y)+bh+22,e.y,_hudP);if(p.z>1||p.x<-40||p.y<-40||p.x>VW+40||p.y>VH+40)continue;const n=MODE==='client'?(e.occN|0):(cv?cv.occ.length:0),cap=MODE==='client'?(e.capN|0):(cv?cv.cap:0);
      const dg=cv&&cv.dug,t=(dg?'DUGOUT ':'GARRISON ')+n+'/'+cap,tw=(_HUD_TW['g'+t]||(_HUD_TW['g'+t]=c.measureText(t).width))+10;c.fillStyle='rgba(8,12,10,.8)';c.fillRect(p.x-tw/2,p.y-13,tw,15);c.fillStyle=e.team===ME?'#74d08f':'#7fb6e8';c.fillText(t,p.x,p.y-2);
      if(dg&&cap>0){const pw=7,pg=2,W=cap*(pw+pg)-pg;c.fillStyle='rgba(8,12,10,.8)';c.fillRect(p.x-W/2-3,p.y+3,W+6,10);for(let q=0;q<cap;q++){const px=p.x-W/2+q*(pw+pg);if(q<n){c.fillStyle=e.team===ME?'#74d08f':'#7fb6e8';c.fillRect(px,p.y+5,pw,6);c.fillRect(px+2,p.y+4,pw-4,2);}else{c.strokeStyle='rgba(200,210,200,.45)';c.lineWidth=1;c.strokeRect(px+.5,p.y+5.5,pw-1,5);}}}}}
  // own/allied bunkers: troop count & pips above the bunker (and prompt when hovering with infantry)
  if(_hBun.length){c.font='700 11px Saira Condensed, sans-serif';c.textAlign='center';
    for(let bi=0;bi<_hBun.length;bi++){const e=_hBun[bi];const n=MODE==='client'?(e.occN|0):(e.gar?e.gar.length:0),cap=MODE==='client'?(e.capN||BUNKER_CAP):BUNKER_CAP;
      if(!n&&!_selSet.has(e))continue;
      const p=toScreen0(e.x,groundH(e.x,e.y)+BH.bunker+20,e.y,_hudP);if(p.z>1||p.x<-40||p.y<-40||p.x>VW+40||p.y>VH+40)continue;
      const t='BUNKER '+n+'/'+cap,tw=(_HUD_TW['b'+t]||(_HUD_TW['b'+t]=c.measureText(t).width))+10;c.fillStyle='rgba(8,12,10,.82)';c.fillRect(p.x-tw/2,p.y-13,tw,15);c.fillStyle=n>=cap?'#e3b341':e.team===ME?'#74d08f':'#7fb6e8';c.fillText(t,p.x,p.y-2);
      const pw=7,pg=2,W=cap*(pw+pg)-pg;c.fillStyle='rgba(8,12,10,.82)';c.fillRect(p.x-W/2-3,p.y+3,W+6,10);for(let q=0;q<cap;q++){const px=p.x-W/2+q*(pw+pg);if(q<n){c.fillStyle=e.team===ME?'#74d08f':'#7fb6e8';c.fillRect(px,p.y+5,pw,6);c.fillRect(px+2,p.y+4,pw-4,2);}else{c.strokeStyle='rgba(200,210,200,.45)';c.lineWidth=1;c.strokeRect(px+.5,p.y+5.5,pw-1,5);}}}}
  // subtle tactical ring/marker for friendly or detected anti-tank landmines (batched by style, no per-mine save/restore)
  if(G.mines&&G.mines.length&&OVL.mines!==false){let mOwn=0,mArm=0,mFoe=0;
    const drawMineBatch=(want)=>{c.beginPath();let cnt=0;
      for(let mi=0;mi<G.mines.length;mi++){const m=G.mines[mi];if(m.nav)continue;const own=ally(m.team,ME),det=!own&&!!(m.dt&&m.dt[ME]>G.t);if(!own&&!det)continue;
        const k=own?(m.arm>G.t?1:0):2;if(k!==want)continue;
        const p=toScreen0(m.x,groundH(m.x,m.y)+1,m.y,_hudP);if(p.z>1||p.x<-14||p.y<-14||p.x>VW+14||p.y>VH+14)continue;
        const r=own?5:6;c.moveTo(p.x+r,p.y);c.arc(p.x,p.y,r,0,6.2832);cnt++;
        if(want===2&&cam.dist<900){if(!mFoe){c.font='700 9.5px Saira Condensed, sans-serif';c.fillStyle='#ea5a40';c.textAlign='center';}c.fillText('MINE',p.x,p.y-9);mFoe++;}}
      if(cnt)c.stroke();};
    c.strokeStyle='rgba(227,179,65,.68)';c.lineWidth=1.1;c.setLineDash(_D_NO);drawMineBatch(0);
    c.strokeStyle='rgba(227,179,65,.42)';c.lineWidth=1.1;c.setLineDash(_D_MN);drawMineBatch(1);
    c.strokeStyle='#ea5a40';c.lineWidth=1.4;c.setLineDash(_D_NO);drawMineBatch(2);}
  if((G.aim==='sup'||G.aim==='barrage')&&G._supDrag){const D=G._supDrag,dx=D.x2-D.x,dy=D.y2-D.y,dd=Math.hypot(dx,dy),bar=G.aim==='barrage';
    if(!bar||dd>=30){const cl=dd>=(bar?30:20)?Math.min(420,dd):(bar?180:360),ex=dd>=(bar?30:20)?D.x+dx/dd*cl:D.x+cl,ey=dd>=(bar?30:20)?D.y+dy/dd*cl:D.y;
      const p1=toScreen0(D.x,groundH(D.x,D.y)+6,D.y,_hudP),p2=toScreen0(ex,groundH(ex,ey)+6,ey,_hudP2);
      if(p1.z<=1&&p2.z<=1){c.save();c.strokeStyle=bar?'rgba(255,192,72,.92)':'rgba(92,232,255,.88)';c.lineWidth=4;c.setLineDash([8,6]);c.beginPath();c.moveTo(p1.x,p1.y);c.lineTo(p2.x,p2.y);c.stroke();c.setLineDash(_D_NO);
        c.fillStyle=bar?'rgba(255,192,72,.95)':'rgba(92,232,255,.95)';c.beginPath();c.arc(p1.x,p1.y,5,0,7);c.arc(p2.x,p2.y,5,0,7);c.fill();
        c.font='700 11px Saira Condensed, sans-serif';c.textAlign='center';c.fillStyle=bar?'#ffd478':'#8ef2ff';c.fillText((bar?'ARTILLERY CORRIDOR ':'BEAM CORRIDOR ')+Math.round(cl)+'m',(p1.x+p2.x)*.5,Math.min(p1.y,p2.y)-10);c.restore();}}}
  {const wRing=(wx,wy,r,col,lbl,dash)=>{c.save();c.strokeStyle=col;c.lineWidth=1.7;if(dash)c.setLineDash(dash);c.beginPath();let ok=false;
    for(let i=0;i<=32;i++){const a=i/32*6.283,qx=wx+Math.cos(a)*r,qy=wy+Math.sin(a)*r,p=toScreen0(qx,groundH(qx,qy)+3,qy,_hudP2);if(p.z<=1)ok=true;i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);}
    if(ok){c.stroke();c.setLineDash(_D_NO);if(lbl){const pc=toScreen0(wx,groundH(wx,wy)+24,wy,_hudP2);if(pc.z<=1){c.font='700 10px Saira Condensed, sans-serif';c.fillStyle=col;c.textAlign='center';c.fillText(lbl,pc.x,pc.y);}}}c.restore();};
    if(G.repSt&&G.repSt.length)for(const R of G.repSt)if(!R.dead&&!(R.t<=G.t)&&inView(R.x,R.y,.6))wRing(R.x,R.y,R.r,'rgba(116,208,143,.78)',ally(R.team,ME)?`REPAIR ${Math.max(1,Math.ceil(R.t-G.t))}s`:'',[6,5]);
    const aimBaf=G.aim&&typeof BAFFLE_BAN!=='undefined'&&BAFFLE_BAN.has(G.aim)&&!(G.teams[ME]&&G.teams[ME].upg&&G.teams[ME].upg.pierce);
    const bR=typeof BAFFLE_R==='number'?BAFFLE_R:440;
    const cR=typeof CBR_IADS_R==='number'?CBR_IADS_R:480;
    for(let ci=0;ci<_hCbr.length;ci++){const e=_hCbr[ci];
      wRing(e.x,e.y,cR,'rgba(255,158,66,.58)','IADS DATALINK 480m',[8,5]);
      const p0=toScreen0(e.x,groundH(e.x,e.y)+10,e.y,_hudP);if(p0.z<=1){c.save();c.strokeStyle='rgba(255,178,92,.72)';c.lineWidth=1.6;c.setLineDash([5,4]);c.beginPath();
        for(let oi=0,ol=G.ents.length;oi<ol;oi++){const o=G.ents[oi];if(o.dead||o.dis>G.t||(o.isB&&o.built<1)||!ally(o.team,e.team))continue;if(!(o.kind==='sam'||o.kind==='aa'||o.kind==='dsam'||o.kind==='idome'))continue;const dx=o.x-e.x,dy=o.y-e.y;if(dx*dx+dy*dy>cR*cR)continue;
          const p1=toScreen0(o.x,groundH(o.x,o.y)+(o.isB?14:8),o.y,_hudP2);if(p1.z<=1){c.moveTo(p0.x,p0.y);c.lineTo(p1.x,p1.y);}}
        c.stroke();c.setLineDash(_D_NO);c.restore();}}
    for(let hi=0;hi<_hHq.length;hi++){const e=_hHq[hi];
      if(e.team===ME&&_selSet.has(e))wRing(e.x,e.y,bR,'rgba(116,198,255,.55)','JAMMING DOME 440m',[8,6]);
      else if(aimBaf&&!ally(e.team,ME)&&(vis(e)||e.mem))wRing(e.x,e.y,bR,'rgba(244,104,78,.72)','JAMMED BY ENEMY HQ',[8,6]);}
    if(G.radScans&&G.radScans.length){for(const S of G.radScans){if(S.t<=G.t||!ally(S.team,ME))continue;const a0=S.a-S.arc*.5,a1=S.a+S.arc*.5;c.save();c.strokeStyle='rgba(255,168,76,.78)';c.fillStyle='rgba(255,158,66,.12)';c.lineWidth=1.8;c.beginPath();const pc=toScreen0(S.x,groundH(S.x,S.y)+6,S.y,_hudP);if(pc.z<=1){c.moveTo(pc.x,pc.y);for(let k=0;k<=14;k++){const aa=a0+(a1-a0)*k/14,qx=S.x+Math.cos(aa)*S.r,qy=S.y+Math.sin(aa)*S.r,p=toScreen0(qx,groundH(qx,qy)+4,qy,_hudP2);if(p.z<=1)c.lineTo(p.x,p.y);}c.closePath();c.fill();c.stroke();const am=(S.a),qx=S.x+Math.cos(am)*S.r*.5,qy=S.y+Math.sin(am)*S.r*.5,pm=toScreen0(qx,groundH(qx,qy)+16,qy,_hudP2);if(pm.z<=1){c.font='700 10px Saira Condensed, sans-serif';c.fillStyle='#ffc478';c.textAlign='center';c.fillText(`SCAN ${Math.max(1,Math.ceil(S.t-G.t))}s`,pm.x,pm.y);}}c.restore();}}
    const selLow=G.sel.some(u=>!u.isB&&u.team===ME&&u.am!==undefined&&u.amx&&u.am<u.amx*.45);
    const selAmmot=G.sel.some(u=>u.kind==='ammot'&&u.team===ME);
    if(G.amCaches&&G.amCaches.length&&cam.dist<=1800){
      const slvSeen=(typeof _AM_LBL==='undefined')?(window._AM_LBL=[]):_AM_LBL;slvSeen.length=0;
      for(let i=0;i<G.amCaches.length;i++){const q=G.amCaches[i];if(!q||q.dead||q.am<=0)continue;
        if(!ally(q.team,ME)&&q.stealth&&!(q.det&(1<<ME)))continue;
        if(!inView(q.x,q.y,.2))continue;
        const isSlv=q.kind==='salvage';
        const mine=q.team<0||ally(q.team,ME),showR=mine&&!isSlv&&(selLow||G.uaim==='airdrop'||selAmmot);
        if(showR)wRing(q.x,q.y,q.r,'rgba(98,232,132,.46)','',[6,5]);
        if(isSlv&&cam.dist>820&&!selLow&&!selAmmot)continue;
        const p=toScreen0(q.x,groundH(q.x,q.y)+(isSlv?12:18),q.y,_hudP);if(p.z>1||p.x<-90||p.y<-40||p.x>VW+90||p.y>VH+40)continue;
        if(isSlv){let skip=0;for(let k=0;k<slvSeen.length;k+=2){if(Math.abs(p.x-slvSeen[k])<48&&Math.abs(p.y-slvSeen[k+1])<16){skip=1;break;}}if(skip)continue;slvSeen.push(p.x,p.y);}
        const pct=Math.max(0,Math.min(1,q.am/Math.max(1,q.amx))),lbl=isSlv?'SALVAGE':(q.cap>0?`CAPTURING ${Math.round(q.cap*100)}%`:(q.kind==='air'?'AIR DROP ':'AMMO PILE ')+Math.round(pct*100)+'%'+(q.stealth&&mine?' · HIDDEN':''));
        const col=q.cap>0?'#ffd166':isSlv?'#e3c96e':mine?'#74e898':'#ff7a60';
        c.save();c.font=isSlv?'700 9px Saira Condensed, sans-serif':'700 10px Saira Condensed, sans-serif';const tw=c.measureText(lbl).width,bw=tw+(isSlv?10:12),bh=isSlv?12:14,bx=p.x-bw/2,by=p.y-(isSlv?16:20);
        c.fillStyle=isSlv?'rgba(8,12,10,.70)':'rgba(8,12,10,.82)';c.fillRect(bx,by,bw,bh);c.fillStyle=col;c.fillRect(bx,by,isSlv?2:3,bh);
        c.textAlign='center';c.textBaseline='middle';c.fillText(lbl,p.x+1.5,by+bh*.5+.5);
        if(!isSlv){c.fillStyle='rgba(0,0,0,.7)';c.fillRect(bx,by+15,bw,3);c.fillStyle=q.cap>0?'#ffd166':pct<.25?'#ff5a40':col;c.fillRect(bx,by+15,bw*pct,3);}
        c.restore();}}
    for(let i=0;i<G.sel.length;i++){const u=G.sel[i];if(!u||u.dead||u.team!==ME)continue;
      if(!u.isB&&u.kind==='ammot'&&!u.smug){wRing(u.x,u.y,typeof AMMOT_R==='number'?AMMOT_R:175,u.amMode==='shuttle'?'rgba(242,209,74,.55)':'rgba(98,232,132,.55)',u.amMode==='shuttle'?'AUTO-SHUTTLE':'AMMO +15% ROF',[6,5]);
        if(u.amEsc){const t=G.byId.get(u.amEsc);if(t&&!t.dead){const p0=toScreen0(u.x,groundH(u.x,u.y)+10,u.y,_hudP),p1=toScreen0(t.x,groundH(t.x,t.y)+10,t.y,_hudP2);if(p0.z<=1&&p1.z<=1){c.save();c.strokeStyle='rgba(98,232,192,.72)';c.lineWidth=1.8;c.setLineDash([5,4]);c.beginPath();c.moveTo(p0.x,p0.y);c.lineTo(p1.x,p1.y);c.stroke();c.setLineDash(_D_NO);c.restore();}}}}
      else if(u.isB&&u.built>=1&&(selLow||G.uaim==='airdrop')&&(u.kind==='depot'||u.kind==='hq')){wRing(u.x,u.y,u.kind==='hq'?380:320,'rgba(98,232,132,.42)','',[7,6]);}}}
  try{drawNavy2(c);}catch(e){}
  {const now=performance.now();c.textAlign='center';let lf=0;for(let i=FLOATS.length-1;i>=0;i--){const f=FLOATS[i],k=(now-f.t0)/(f.dur||1100);if(k>=1){FLOATS.splice(i,1);continue;}const sz=f.sz||13;if(sz!==lf){lf=sz;c.font='700 '+sz+'px Saira Condensed, sans-serif';}const p=toScreen0(f.x,groundH(f.x,f.y)+26+k*28,f.y,_hudP);if(p.z>1)continue;c.globalAlpha=1-k*k;c.fillStyle='rgba(0,0,0,.7)';c.fillText(f.s,p.x+1,p.y+1);c.fillStyle=f.c;c.fillText(f.s,p.x,p.y);}c.globalAlpha=1;}
  if(G.fields&&cam.dist<=1650){
    const hiSup=G.sel.some(u=>u.team===ME&&(u.kind==='harv'||u.kind==='dozer'));
    for(let fi=0;fi<G.fields.length;fi++){
      const f=G.fields[fi];if(!f||!inView(f.x,f.y,.12))continue;
      const a0=(G.fieldObj&&G.fieldObj[fi]&&G.fieldObj[fi].a0)||9000,amt=Math.max(0,Math.round(f.amt||0)),frac=Math.max(0,Math.min(1,amt/Math.max(1,a0)));
      if(amt>0&&cam.dist<=1000){c.save();c.lineWidth=hiSup?2:1.4;c.setLineDash([7,5]);ringOn(c,f.x,f.y,(f.r||46)+4,hiSup?'rgba(255,226,122,.82)':'rgba(242,201,76,.48)');c.restore();}
      const fh=f._gh??(f._gh=groundH(f.x,f.y)),p=toScreen0(f.x,fh+26,f.y,_hudP);
      if(p.z<=1&&p.x>=-120&&p.y>=-50&&p.x<=VW+120&&p.y<=VH+50){
        c.save();c.font='bold 11px system-ui,sans-serif';c.textAlign='left';c.textBaseline='middle';
        const t1=amt>0?'SUPPLIES':'SUPPLIES \u00b7 EMPTY';if(f._la!==amt){f._la=amt;f._lt2=amt>0?' $'+amt.toLocaleString('en-US'):'';f._lw2=f._lt2?Math.ceil(c.measureText(f._lt2).width):0;}
        const t2=f._lt2,w1=_BLD_TW[t1]||(_BLD_TW[t1]=Math.ceil(c.measureText(t1).width)),w2=f._lw2;
        const bw=w1+w2+28,bh=19,bx=p.x-bw/2,by=p.y-bh/2;
        c.fillStyle='rgba(8,12,10,.84)';c.fillRect(bx,by,bw,bh);
        c.strokeStyle=amt>0?'rgba(242,201,76,.65)':'rgba(255,255,255,.16)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
        c.fillStyle=amt>0?'#f2c94c':'#777';c.fillRect(bx,by,4,bh);
        drawBldGlyph(c,'supply',bx+12,by+bh/2,amt>0?'#f2c94c':'#8a928a');
        c.fillStyle=amt>0?'#e8f2e8':'#8a928a';c.fillText(t1,bx+20,by+bh/2-(amt>0?1:0));
        if(t2){c.fillStyle=frac<.25?'#ffae52':'#ffe27a';c.fillText(t2,bx+20+w1,by+bh/2-1);}
        if(amt>0){c.fillStyle='rgba(0,0,0,.55)';c.fillRect(bx+4,by+bh-3,bw-5,2);c.fillStyle=frac<.25?'#ffae52':'#f2c94c';c.fillRect(bx+4,by+bh-3,Math.max(0,(bw-5)*frac),2);}
        if(mouse.in&&Math.hypot(mouse.x-p.x,mouse.y-p.y)<58){
          const hd=amt>0?'Supply Pile \u2014 $'+amt.toLocaleString('en-US')+' remaining':'Supply Pile \u2014 Depleted';
          const body='Send Supply Trucks or build a Supply Depot nearby to harvest.';
          c.font='bold 12px system-ui,sans-serif';const hw=c.measureText(hd).width;c.font='12px system-ui,sans-serif';const bdW=c.measureText(body).width;
          const tw=Math.max(hw,bdW)+24,th=42,tx=Math.max(4,Math.min(c.canvas.width-tw-4,p.x-tw/2)),ty=by-th-6;
          c.fillStyle='rgba(8,12,10,.92)';c.fillRect(tx,ty,tw,th);c.strokeStyle='rgba(242,201,76,.55)';c.lineWidth=1;c.strokeRect(tx+.5,ty+.5,tw-1,th-1);
          c.fillStyle='#f2c94c';c.fillRect(tx,ty,4,th);c.textAlign='left';c.textBaseline='alphabetic';
          c.fillStyle='#ffe27a';c.font='bold 12px system-ui,sans-serif';c.fillText(hd,tx+12,ty+16);
          c.fillStyle='#e8f2e8';c.font='12px system-ui,sans-serif';c.fillText(body,tx+12,ty+33);}
        c.restore();}}}
  for(const o of G.oil){const oh=o._gh??(o._gh=groundH(o.x,o.y)),p=toScreen0(o.x,oh+48,o.y,_hudP3);if(p.z>1||p.x<-160||p.x>VW+160||p.y<-90||p.y>VH+90)continue;let cp=0,t=-1;if(o.cp&&o.cp.size)o.cp.forEach((q,k)=>{if(q>cp){cp=q;t=k;}});
    if(!o.dead&&cam.dist<=1250&&((!o.tb&&!o.pw)||o.tb==='quarry'||o.tb==='mine')){
      const T=o.owner>=0&&G.teams[o.owner];c.save();c.lineWidth=1.5;c.setLineDash([7,5]);ringOn(c,o.x,o.y,56,T?T.color:'rgba(242,184,64,.55)');c.restore();}
    if(o.tb&&TB[o.tb]&&cam.dist<=1650){const T=o.owner>=0&&G.teams[o.owner],isInc=o.tb==='quarry'||o.tb==='mine',rate=isInc?incomeRateOf(o):0,neu=o.owner<0&&!o.dead,col=o.dead?'#ea5a40':T?T.color:isInc?'#f2b840':'#b9c2b3';
      c.save();c.font='bold 11px system-ui,sans-serif';c.textAlign='left';c.textBaseline='middle';
      const t1=TB[o.tb].name.toUpperCase()+(o.dead?' - DESTROYED':''),t2=(!o.dead&&rate>0)?'  +$'+rate+'/s':'';
      const w1=_BLD_TW[t1]||(_BLD_TW[t1]=Math.ceil(c.measureText(t1).width)),w2=t2?(_BLD_TW[t2]||(_BLD_TW[t2]=Math.ceil(c.measureText(t2).width))):0;
      const bw=w1+w2+26,bh=18,bx=p.x-bw/2,by=p.y-bh-18;
      c.fillStyle='rgba(8,12,10,.82)';c.fillRect(bx,by,bw,bh);c.strokeStyle=neu&&isInc?'rgba(242,184,64,.6)':'rgba(255,255,255,.16)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      c.fillStyle=col;c.fillRect(bx,by,4,bh);drawBldGlyph(c,o.tb==='plant'?'gen':o.tb,bx+12,by+bh/2,col);
      c.fillStyle=o.dead?'#ea5a40':'#e8f2e8';c.fillText(t1,bx+20,by+bh/2+1);if(t2){c.fillStyle='#ffe27a';c.fillText(t2,bx+20+w1,by+bh/2+1);}
      if(neu&&isInc&&cp<=0){c.font='bold 9.5px system-ui,sans-serif';const cw=50,ch=12,cx=p.x-cw/2,cy=by+bh+2;c.fillStyle='rgba(8,12,10,.85)';c.fillRect(cx,cy,cw,ch);c.strokeStyle='rgba(242,184,64,.55)';c.strokeRect(cx+.5,cy+.5,cw-1,ch-1);c.fillStyle='#f2b840';c.textAlign='center';c.fillText('CAPTURE',p.x,cy+ch/2+.5);}
      const hov=(mouse.x>=bx-6&&mouse.x<=bx+bw+6&&mouse.y>=by-6&&mouse.y<=by+bh+18)||Math.hypot(mouse.x-p.x,mouse.y-(p.y+30))<72;
      if(mouse.in&&hov){const D=TB[o.tb],hd=(T?'Held by '+T.F.name+(rate>0?' \u2014 +$'+rate+'/s steady income':''):o.dead?'Destroyed - repair it with a Construction Vehicle and infantry':'Neutral - move troops next to it to capture'+(rate>0?' (+$'+rate+'/s steady income)':'')),words=D.eff.split(' '),ln=[];let cur='';c.font='12px system-ui,sans-serif';for(const wd of words){if(c.measureText(cur+' '+wd).width>250&&cur){ln.push(cur);cur=wd;}else cur=cur?cur+' '+wd:wd;}if(cur)ln.push(cur);
        c.font='bold 12px system-ui,sans-serif';const hdW=c.measureText(hd).width;const bbw=Math.max(270,hdW+24),bbh=24+ln.length*15,bbx=Math.max(4,Math.min(c.canvas.width-bbw-4,p.x-bbw/2)),bby=by-bbh-6;
        c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='rgba(8,12,10,.92)';c.fillRect(bbx,bby,bbw,bbh);c.fillStyle=col;c.fillRect(bbx,bby,4,bbh);c.fillStyle='#ffe27a';c.fillText(hd,bbx+12,bby+16);c.fillStyle='#e8f2e8';c.font='12px system-ui,sans-serif';ln.forEach((l,i)=>c.fillText(l,bbx+12,bby+32+i*15));}
      c.restore();}
    if(o.pw){const T=o.owner>=0&&G.teams[o.owner];c.save();c.font='bold 11px system-ui,sans-serif';c.textAlign='center';const txt=o.dead?'POWER PLANT - DESTROYED':'POWER PLANT',w=c.measureText(txt).width+18,h=18;c.fillStyle='rgba(8,12,10,.78)';c.fillRect(p.x-w/2,p.y-h-18,w,h);c.fillStyle=T?T.color:'#b9c2b3';c.fillRect(p.x-w/2,p.y-h-18,4,h);c.fillStyle=o.dead?'#ea5a40':'#ffe27a';c.fillText('\u26A1',p.x-w/2+13,p.y-23);c.fillStyle='#e8f2e8';c.fillText(txt,p.x+8,p.y-23);c.restore();}
    if(!o.tb&&!o.pw&&cam.dist<=1650){const T=o.owner>=0&&G.teams[o.owner],rate=incomeRateOf(o),neu=o.owner<0&&!o.dead,col=o.dead?'#ea5a40':T?T.color:'#f2b840',t1=o.dead?'OIL DERRICK - DESTROYED':'OIL DERRICK',t2=(!o.dead&&rate>0)?'  +$'+rate+'/s':'';
      c.save();c.font='bold 11px system-ui,sans-serif';c.textAlign='left';c.textBaseline='middle';
      const w1=_BLD_TW[t1]||(_BLD_TW[t1]=Math.ceil(c.measureText(t1).width)),w2=t2?(_BLD_TW[t2]||(_BLD_TW[t2]=Math.ceil(c.measureText(t2).width))):0,bw=w1+w2+26,bh=18,bx=p.x-bw/2,by=p.y-bh-18;
      c.fillStyle='rgba(8,12,10,.82)';c.fillRect(bx,by,bw,bh);c.strokeStyle=neu?'rgba(242,184,64,.6)':'rgba(255,255,255,.16)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      c.fillStyle=col;c.fillRect(bx,by,4,bh);drawBldGlyph(c,'oil',bx+12,by+bh/2,col);
      c.fillStyle=o.dead?'#ea5a40':'#e8f2e8';c.fillText(t1,bx+20,by+bh/2+1);if(t2){c.fillStyle='#ffe27a';c.fillText(t2,bx+20+w1,by+bh/2+1);}
      if(neu&&cp<=0){c.font='bold 9.5px system-ui,sans-serif';const cw=50,ch=12,cx=p.x-cw/2,cy=by+bh+2;c.fillStyle='rgba(8,12,10,.85)';c.fillRect(cx,cy,cw,ch);c.strokeStyle='rgba(242,184,64,.55)';c.strokeRect(cx+.5,cy+.5,cw-1,ch-1);c.fillStyle='#f2b840';c.textAlign='center';c.fillText('CAPTURE',p.x,cy+ch/2+.5);}
      const hov=(mouse.x>=bx-6&&mouse.x<=bx+bw+6&&mouse.y>=by-6&&mouse.y<=by+bh+18)||Math.hypot(mouse.x-p.x,mouse.y-(p.y+24))<68;
      if(mouse.in&&hov){const hd=o.dead?'Destroyed Oil Derrick \u2014 Move troops beside it to repair & capture':T?'Held by '+T.F.name+' \u2014 +$'+rate+'/s steady income':'Neutral Oil Derrick \u2014 Move troops beside it to capture (+$'+rate+'/s steady income)';
        const body='Steady passive cash while held. Capture with any ground combat unit.';
        c.font='bold 12px system-ui,sans-serif';const hw=c.measureText(hd).width;c.font='12px system-ui,sans-serif';const bdW=c.measureText(body).width;
        const tw=Math.max(hw,bdW)+24,th=42,tx=Math.max(4,Math.min(c.canvas.width-tw-4,p.x-tw/2)),ty=by-th-6;
        c.textAlign='left';c.textBaseline='alphabetic';c.fillStyle='rgba(8,12,10,.92)';c.fillRect(tx,ty,tw,th);c.strokeStyle='rgba(242,184,64,.55)';c.lineWidth=1;c.strokeRect(tx+.5,ty+.5,tw-1,th-1);
        c.fillStyle=col;c.fillRect(tx,ty,4,th);c.fillStyle='#ffe27a';c.font='bold 12px system-ui,sans-serif';c.fillText(hd,tx+12,ty+16);
        c.fillStyle='#e8f2e8';c.font='12px system-ui,sans-serif';c.fillText(body,tx+12,ty+33);}
      c.restore();}
    if(o.res0&&!o.dead){const r=Math.max(0,o.res/o.res0);c.textAlign='center';if(r<=0){c.font='700 12px Saira Condensed, sans-serif';c.fillStyle='rgba(0,0,0,.6)';c.fillRect(p.x-22,p.y+14,44,15);c.fillStyle='#b9b2a2';c.fillText('DRY',p.x,p.y+26);}else{c.fillStyle='rgba(0,0,0,.72)';c.fillRect(p.x-26,p.y+14,52,15);c.fillStyle=r<.2?'#ea5a40':r<.5?'#e3b341':'#c9a24a';c.fillRect(p.x-25,p.y+25,50*r,3);c.font='600 10px IBM Plex Mono, monospace';c.fillStyle='#e8e2cf';c.fillText('OIL '+Math.ceil(r*100)+'%',p.x,p.y+23);}}
    if(!o.dead&&o.hp<o.max){const f=Math.max(0,o.hp/o.max);c.fillStyle='rgba(0,0,0,.75)';c.fillRect(p.x-25,p.y+8,50,5);c.fillStyle=f>.5?'#74d08f':f>.25?'#e3b341':'#ea5a40';c.fillRect(p.x-24,p.y+9,48*f,3);}
    if(cp<=0||t<0)continue;const need=o.dead?12:6;c.fillStyle='rgba(0,0,0,.75)';c.fillRect(p.x-25,p.y-1,50,6);c.fillStyle=G.teams[t].color;c.fillRect(p.x-24,p.y,48*Math.min(1,cp/need),4);c.font='600 11px Saira Condensed, sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText(o.dead?'REPAIRING':'CAPTURING',p.x,p.y-4);}
  for(const m of MARKERS){const mh=groundH(m.x,m.y),p=toScreen0(m.x,mh,m.y,_hudP);if(p.z>1)continue;
    const pu=.5+.5*Math.sin(nowMs/(m.t<1.6?60:120)),rP=toScreen0(m.x+m.r,mh,m.y,_hudP2),sr=rP.z<=1?Math.max(18,Math.min(180,Math.hypot(rP.x-p.x,rP.y-p.y))):24,k=Math.max(6,sr*.24);
    c.strokeStyle=`rgba(255,105,66,${.55+.35*pu})`;c.lineWidth=2;c.beginPath();
    for(let ci=0;ci<4;ci++){const sx=_CORN4[ci][0],sy=_CORN4[ci][1],bx=p.x+sx*sr,by=p.y+sy*sr*.62;c.moveTo(bx-sx*k,by);c.lineTo(bx,by);c.lineTo(bx,by-sy*k*.72);}
    c.stroke();if(m.t>0){c.font='700 13px IBM Plex Mono, monospace';c.textAlign='center';c.fillStyle='#ff8a62';c.fillText('! '+m.t.toFixed(1)+'s',p.x,p.y+4);}}
  if(G.sel.length){let oc=0,lastDash=_D_NO;c.save();c.lineCap='round';
    for(let i=0;i<G.sel.length&&oc<36;i++){const u=G.sel[i];if(!u||u.dead||u.isB||u.team!==ME)continue;
      const uh=unitH(u),p0=toScreen0(u.x,uh,u.y,_hudP);
      if(u.s&&u.s.dom==='air'&&!u.landed&&p0.z<=1){const gh=groundH(u.x,u.y),pg=toScreen0(u.x,gh+1,u.y,_hudP2);
        if(pg.z<=1&&pg.y-p0.y>8){c.strokeStyle='rgba(125,212,255,.36)';c.lineWidth=1.1;c.setLineDash([3,4]);lastDash=null;c.beginPath();c.moveTo(p0.x,p0.y);c.lineTo(pg.x,pg.y);c.stroke();
          c.fillStyle='rgba(125,212,255,.65)';c.beginPath();c.arc(pg.x,pg.y,2.2,0,6.2832);c.fill();
          if(oc<8){c.font='600 9.5px IBM Plex Mono, monospace';c.fillStyle='rgba(175,232,255,.82)';c.textAlign='left';c.fillText(Math.round(Math.max(0,uh-gh))+'m',pg.x+5,pg.y+3);}}}
      const o=u.order;if(!o||p0.z>1)continue;
      let gx=o.x,gy=o.y,col=null,dash=_D_NO;
      if(o.type==='attack'&&o.target&&!o.target.dead){gx=o.target.x;gy=o.target.y;col='rgba(255,105,80,.72)';dash=_D_NO;}
      else if(o.type==='amove'){col='rgba(255,165,90,.66)';dash=_D_AM;}
      else if(o.type==='airpat'){col='rgba(95,205,255,.64)';dash=_D_AP;}
      else if(u.wq&&u.wq.length){col='rgba(255,205,86,.72)';dash=_D_AM;}
      if(!col||!isFinite(gx)||!isFinite(gy))continue;
      oc++;
      let p1=toScreen0(gx,o.target&&!o.target.dead?unitH(o.target)+4:groundH(gx,gy)+2,gy,_hudP2);if(p1.z>1)continue;
      c.strokeStyle=col;c.lineWidth=1.4;if(lastDash!==dash){c.setLineDash(dash);lastDash=dash;}c.beginPath();c.moveTo(p0.x,p0.y);c.lineTo(p1.x,p1.y);
      if(u.wq&&u.wq.length){let wx,wy;for(let q=0;q<u.wq.length&&q<5;q++){const wq=u.wq[q];wx=wq.x;wy=wq.y;const pw=toScreen0(wx,groundH(wx,wy)+2,wy,_hudP2);if(pw.z<=1)c.lineTo(pw.x,pw.y);}}
      c.stroke();c.fillStyle=col;c.beginPath();c.arc(p1.x,p1.y,3,0,6.2832);c.fill();}
    c.restore();}
  if(G.sel.length){_defPosts.clear();for(let i=0;i<G.sel.length;i++){const u=G.sel[i];if(u.defend&&u.team===ME&&!u.dead){const k=(u.defend.x|0)+','+(u.defend.y|0);if(!_defPosts.has(k))_defPosts.set(k,u.defend);}}if(_defPosts.size)for(const D of _defPosts.values()){c.strokeStyle='rgba(111,178,255,.75)';c.lineWidth=1.5;c.setLineDash([6,5]);c.beginPath();for(let i=0;i<=40;i++){const a=i/40*6.2832,p=toScreen0(D.x+Math.cos(a)*D.r,groundH(D.x+Math.cos(a)*D.r,D.y+Math.sin(a)*D.r)+2,D.y+Math.sin(a)*D.r,_hudP);i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);}c.stroke();c.setLineDash(_D_NO);const p=toScreen0(D.x,groundH(D.x,D.y)+3,D.y,_hudP2);c.fillStyle='#6fb2ff';c.font='bold 11px system-ui,sans-serif';c.textAlign='center';c.fillText('\uD83D\uDEE1 DEFEND',p.x,p.y);c.textAlign='left';}}
  const drawAimRing=(wx,wy,rad,col,lbl,lw)=>{c.save();c.beginPath();let on=false;
    for(let i=0;i<=48;i++){const a=i/48*6.2832,qx=wx+Math.cos(a)*rad,qy=wy+Math.sin(a)*rad,p=toScreen0(qx,groundH(qx,qy)+2.5,qy,_hudP);if(p.z>1){on=false;continue;}if(!on){c.moveTo(p.x,p.y);on=true;}else c.lineTo(p.x,p.y);}
    c.lineCap='round';c.lineWidth=(lw||1.5)+2;c.strokeStyle='rgba(0,0,0,.62)';c.stroke();c.lineWidth=lw||1.5;c.strokeStyle=col;c.stroke();
    if(lbl){const ry=Math.max(10,wy-rad),pn=toScreen0(wx,groundH(wx,ry)+5,ry,_hudP),pm=(pn.z<=1&&pn.x>48&&pn.x<VW-48&&pn.y>24&&pn.y<VH-36)?pn:toScreen0(wx,groundH(wx,wy)+6,wy,_hudP2);
      if(pm.z<=1){c.font='700 10.5px Saira Condensed, sans-serif';const tw=c.measureText(lbl).width+10;c.fillStyle='rgba(8,12,10,.82)';c.fillRect(pm.x-tw/2,pm.y-13,tw,15);c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=1;c.strokeRect(pm.x-tw/2+.5,pm.y-12.5,tw-1,14);c.fillStyle=col;c.textAlign='center';c.fillText(lbl,pm.x,pm.y-2);}}
    c.restore();};
  if(G.sel.length){_patSeen.clear();for(let i=0;i<G.sel.length;i++){const e=G.sel[i];if(!e||e.dead||e.isB||e.kind!=='jet'||!e.airPat||!ally(e.team,ME))continue;const k=(e.airPat.x|0)+','+(e.airPat.y|0);if(_patSeen.has(k))continue;_patSeen.add(k);
    const pm=toScreen0(e.airPat.x,groundH(e.airPat.x,e.airPat.y)+6,e.airPat.y,_hudP);if(pm.z<=1){const lbl='\u2708 AIR PATROL';c.font='700 10.5px Saira Condensed, sans-serif';const tw=_HUD_TW[lbl]||(_HUD_TW[lbl]=c.measureText(lbl).width+10);c.fillStyle='rgba(8,12,10,.82)';c.fillRect(pm.x-tw/2,pm.y-13,tw,15);c.strokeStyle='rgba(89,200,255,.55)';c.lineWidth=1;c.strokeRect(pm.x-tw/2+.5,pm.y-12.5,tw-1,14);c.fillStyle='#59c8ff';c.textAlign='center';c.fillText(lbl,pm.x,pm.y-2);}}}
  if(typeof wallPreview==='function')wallPreview(c);
  if(drag&&drag.box)selBox(c);
  if(!drag&&!(RDRAG&&RDRAG.moved)&&(MODK.shift||MODK.alt)&&mouse.in&&!G.place&&!G.aim&&!G.uaim)wayPreview(c);
  if(G.place&&mouse.in&&STRUCT[G.place]){const w=screenToWorld(mouse.x,mouse.y);if(w)plFoot(c,w,!G.placeWhy||G.placeWhy==='dz');}   // placement footprint (Zero Hour grid)
  if(G.aim||G.uaim){const w=screenToWorld(mouse.x,mouse.y);if(w){
    const k=G.uaim||G.aim;let r=60,col='#ff6a4c',lbl='TARGET';
    if(G.uaim==='radscan'){const u=G.sel.find(e=>e&&!e.dead&&!e.isB&&e.team===ME&&e.kind==='cbr');if(u){const rR=typeof RADSCAN_R==='number'?RADSCAN_R:950,arc=typeof RADSCAN_ARC==='number'?RADSCAN_ARC:1.22,ang=Math.atan2(w.y-u.y,w.x-u.x),a0=ang-arc*.5,a1=ang+arc*.5,pc=toScreen0(u.x,groundH(u.x,u.y)+8,u.y,_hudP);if(pc.z<=1){c.save();c.strokeStyle='rgba(255,158,66,.88)';c.fillStyle='rgba(255,158,66,.16)';c.lineWidth=2;c.beginPath();c.moveTo(pc.x,pc.y);for(let i=0;i<=16;i++){const aa=a0+(a1-a0)*i/16,qx=u.x+Math.cos(aa)*rR,qy=u.y+Math.sin(aa)*rR,p=toScreen0(qx,groundH(qx,qy)+4,qy,_hudP2);if(p.z<=1)c.lineTo(p.x,p.y);}c.closePath();c.fill();c.stroke();const qm=toScreen0(u.x+Math.cos(ang)*rR*.55,groundH(u.x+Math.cos(ang)*rR*.55,u.y+Math.sin(ang)*rR*.55)+18,u.y+Math.sin(ang)*rR*.55,_hudP2);if(qm.z<=1){c.font='700 11px Saira Condensed, sans-serif';c.fillStyle='#ffc478';c.textAlign='center';c.fillText('RADAR SCAN 70° · 950m',qm.x,qm.y);}c.restore();}}}
    else{
    if(G.uaim){r=k==='wp'?(typeof WP_R!=='undefined'?WP_R:105):k==='swarm'?55:k==='navb'?Math.round((typeof NAVB_R!=='undefined'?NAVB_R:115)*(G.teams[ME]&&G.teams[ME].upg&&G.teams[ME].upg.navfc?1.2:1)):k==='airpat'?(typeof AIRPAT_R!=='undefined'?AIRPAT_R:260):65;
      if(k==='wp'){col='#ffd24c';lbl='WHITE PHOSPHORUS';}
      else if(k==='swarm'){col='#ff8a4c';lbl='ROCKET SWARM';}
      else if(k==='navb'){col='#ff9b3d';lbl='NAVAL BARRAGE';}
      else if(k==='airpat'){col='#59c8ff';lbl='AIR PATROL';}
      else{col='#ffd24c';lbl='TARGET LOCATION';}}
    else{r=G.aim==='sup'?G.teams[ME].sup.r+G.teams[ME].sup.spread:(powInfo(G.aim,G.teams[ME].fac).r||60);lbl=(G.aim==='sup'?G.teams[ME].sup.name:powInfo(G.aim,G.teams[ME].fac).name).toUpperCase();}
    let inRng=true;if(G.uaim==='wp'||G.uaim==='swarm'||G.uaim==='navb'){inRng=false;let cnt=0;
      for(const u of G.sel){if(!u||u.dead||u.isB||u.team!==ME)continue;const ok=(G.uaim==='wp'&&u.kind==='arty')||(G.uaim==='swarm'&&u.kind==='heli'&&!u.landed)||(G.uaim==='navb'&&u.kind==='ship');if(!ok)continue;
        const mr=G.uaim==='wp'?Math.max(420,(typeof rngOf==='function'?rngOf(u):420)*1.25):G.uaim==='swarm'?560:Math.max(850,(typeof rngOf==='function'?rngOf(u):620)*1.55);
        cnt++;if(Math.hypot(w.x-u.x,w.y-u.y)<=mr)inRng=true;}if(!cnt)inRng=true;}
    if(!inRng)col='#f2c94c';
    drawAimRing(w.x,w.y,r,col,lbl+(inRng?'':' \u00b7 MOVE TO RANGE')+' \u00b7 '+Math.round(r)+'m',1.8);
    const ir=Math.max(14,Math.min(42,r*.24));drawAimRing(w.x,w.y,ir,col,'',1.4);
    c.save();c.lineCap='round';for(let ai=0;ai<4;ai++){const a=_AIM_ANG[ai],dx=Math.cos(a),dy=Math.sin(a),p1=toScreen0(w.x+dx*ir,groundH(w.x+dx*ir,w.y+dy*ir)+2.5,w.y+dy*ir,_hudP),p2=toScreen0(w.x+dx*r*1.12,groundH(w.x+dx*r*1.12,w.y+dy*r*1.12)+2.5,w.y+dy*r*1.12,_hudP2);
      if(p1.z<=1&&p2.z<=1){c.beginPath();c.moveTo(p1.x,p1.y);c.lineTo(p2.x,p2.y);c.lineWidth=3.6;c.strokeStyle='rgba(0,0,0,.68)';c.stroke();c.lineWidth=1.7;c.strokeStyle=col;c.stroke();}}
    c.restore();}}}
  try{if(typeof drawLogiWorld==='function')drawLogiWorld(c);}catch(_){}}
/* Box select (controlsfeel): a dark outline under a bright line plus corner brackets, so the rectangle reads on sand, snow and grass alike. */
function selBox(c){const w=Math.abs(mouse.x-drag.x0),h=Math.abs(mouse.y-drag.y0),x=Math.min(drag.x0,mouse.x)+.5,y=Math.min(drag.y0,mouse.y)+.5;
  c.fillStyle='rgba(138,240,166,.12)';c.fillRect(x,y,w,h);c.lineWidth=3;c.strokeStyle='rgba(0,0,0,.5)';c.strokeRect(x,y,w,h);c.lineWidth=1.25;c.strokeStyle='#b8ffcb';c.strokeRect(x,y,w,h);
  const k=Math.min(14,w/3,h/3);if(k<3)return;c.lineWidth=2.5;c.strokeStyle='#eafff0';c.beginPath();
  c.moveTo(x+k,y);c.lineTo(x,y);c.lineTo(x,y+k);
  c.moveTo(x+w-k,y);c.lineTo(x+w,y);c.lineTo(x+w,y+k);
  c.moveTo(x+k,y+h);c.lineTo(x,y+h);c.lineTo(x,y+h-k);
  c.moveTo(x+w-k,y+h);c.lineTo(x+w,y+h);c.lineTo(x+w,y+h-k);c.stroke();}
/* Shift (queue) / Alt (waypoint) held with own units selected: a thin dashed white line from where the group's path ends now to the cursor,
   so you see the next leg before you click. Averages at most 60 units; canvas only, view only. */
function wayPreview(c){if(!(leftOrders()||rightOrders()))return;let x=0,y=0,n=0;for(const u of G.sel){if(n>=60)break;if(u.team!==ME||u.dead||u.isB)continue;const q=u.wq&&u.wq.length?u.wq[u.wq.length-1]:u.order&&u.order.target&&!u.order.target.dead?u.order.target:u.order&&isFinite(u.order.x)?u.order:u;x+=q.x;y+=q.y;n++;}
  if(!n)return;const w=screenToWorld(mouse.x,mouse.y);if(!w)return;x/=n;y/=n;const a=toScreen0(x,groundH(x,y)+2,y,_hudP);if(a.z>1)return;
  c.save();c.lineCap='round';c.setLineDash([4,4]);c.lineDashOffset=-(performance.now()/60%8);
  c.lineWidth=2.5;c.strokeStyle='rgba(0,0,0,.32)';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(mouse.x,mouse.y);c.stroke();
  c.lineWidth=1;c.strokeStyle='rgba(255,255,255,.82)';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(mouse.x,mouse.y);c.stroke();
  c.setLineDash(_D_NO);c.fillStyle='rgba(255,255,255,.9)';c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=1.2;
  c.beginPath();c.moveTo(mouse.x,mouse.y-4.5);c.lineTo(mouse.x+4.5,mouse.y);c.lineTo(mouse.x,mouse.y+4.5);c.lineTo(mouse.x-4.5,mouse.y);c.closePath();c.stroke();c.fill();
  c.beginPath();c.arc(mouse.x,mouse.y,1.3,0,6.2832);c.fillStyle='rgba(0,0,0,.6)';c.fill();c.restore();}
/* Placement footprint (Zero Hour): a grid of CELL/2 squares under the ghost, green where the building can stand, red where the ground (water, bridge, cliff) or the spot is wrong. Only while placing; <=64 cells. View only. */
function plFoot(c,w,ok){const s=bstats(G.teams[ME].fac,G.place),n=Math.max(2,Math.min(8,Math.round(s.size/(CELL/2)))),st=s.size/n,x0=w.x-s.size/2,y0=w.y-s.size/2;c.save();c.lineWidth=1;
  const pa=_hudPts[0],pb=_hudPts[1],pd=_hudPts[2],pe=_hudPts[3];
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const wx=x0+i*st,wy=y0+j*st,cx=Math.floor((wx+st/2)/CELL),cy=Math.floor((wy+st/2)/CELL),bad=!ok||cx<0||cy<0||cx>=GW||cy>=GH||G.grid[cy*GW+cx]!==0;
    toScreen0(wx,groundH(wx,wy)+1,wy,pa);if(pa.z>1)continue;toScreen0(wx+st,groundH(wx+st,wy)+1,wy,pb);toScreen0(wx+st,groundH(wx+st,wy+st)+1,wy+st,pd);toScreen0(wx,groundH(wx,wy+st)+1,wy+st,pe);
    c.beginPath();c.moveTo(pa.x,pa.y);c.lineTo(pb.x,pb.y);c.lineTo(pd.x,pd.y);c.lineTo(pe.x,pe.y);c.closePath();c.fillStyle=bad?'rgba(234,70,50,.38)':'rgba(90,230,120,.30)';c.fill();c.strokeStyle=bad?'rgba(255,120,100,.7)':'rgba(150,255,170,.6)';c.stroke();}
  c.restore();}
// Tactical minimap: desaturated terrain with contour-style mountains, grid squares (A-H / 1-6), fog of war,
// unit symbols by type (dot infantry, square armour, triangle aircraft, hull ships), contact flashes where your units
// are taking fire, strike warning rings, squad tags, a radar sweep and a bracketed camera box.
const MMG={cols:8,rows:6};
function mmBase(){const W=mm.width,H=mm.height,sx=W/MAPW,sy=H/MAPH;const c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d');
  q.drawImage(G.thumb,0,0,W,H);q.globalCompositeOperation='saturation';q.fillStyle='hsla(0,0%,50%,.66)';q.fillRect(0,0,W,H);q.globalCompositeOperation='multiply';q.fillStyle='#84a093';q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';
  const id=q.getImageData(0,0,W,H),D=id.data;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const wx=(i+.5)/sx,wy=(j+.5)/sy,k=(j*W+i)*4;const e=G.map.edge?G.map.edge(wx,wy):-99;
    if(e>0){const d=Math.min(1,e/120);D[k]=Math.round(20+10*(1-d));D[k+1]=Math.round(60+22*(1-d));D[k+2]=Math.round(78+24*(1-d));continue;}
    if(e>-8){D[k]=148;D[k+1]=174;D[k+2]=156;continue;}
    const mt=G.map.mtn?G.map.mtn(wx,wy):0;if(mt>0){if(mt<5){D[k]=42;D[k+1]=48;D[k+2]=44;}else{const v=mt>44?.56:mt>22?.67:.78;D[k]=Math.round(D[k]*v);D[k+1]=Math.round(D[k+1]*v+3);D[k+2]=Math.round(D[k+2]*v+5);}}}
  q.putImageData(id,0,0);
  for(const b of G.map.bridges){q.save();q.translate(b.x*sx,b.y*sy);q.rotate(Math.atan2(b.n[1]*sy,b.n[0]*sx));const hw=Math.max(4.5,b.h*sx);
    if(b.dead){q.fillStyle='#ea5a40';q.fillRect(-hw,-2.2,hw*.35,4.4);q.fillRect(hw*.65,-2.2,hw*.35,4.4);q.restore();
      q.strokeStyle='#dc2626';q.lineWidth=1.8;q.beginPath();q.moveTo(b.x*sx-4,b.y*sy-4);q.lineTo(b.x*sx+4,b.y*sy+4);q.moveTo(b.x*sx+4,b.y*sy-4);q.lineTo(b.x*sx-4,b.y*sy+4);q.stroke();
    }else{q.fillStyle='#111613';q.fillRect(-hw-1,-3,hw*2+2,6);q.fillStyle='#dfd0a8';q.fillRect(-hw,-2,hw*2,4);q.restore();}}
  q.strokeStyle='rgba(190,235,210,.10)';q.lineWidth=1;q.beginPath();for(let i=1;i<MMG.cols;i++){const x=Math.round(i*W/MMG.cols)+.5;q.moveTo(x,0);q.lineTo(x,H);}for(let j=1;j<MMG.rows;j++){const y=Math.round(j*H/MMG.rows)+.5;q.moveTo(0,y);q.lineTo(W,y);}q.stroke();
  q.font='600 9px IBM Plex Mono, monospace';q.fillStyle='rgba(200,238,216,.48)';q.textBaseline='top';for(let i=0;i<MMG.cols;i++)q.fillText('ABCDEFGH'[i],i*W/MMG.cols+3,2);for(let j=1;j<MMG.rows;j++)q.fillText(String(j+1),2,j*H/MMG.rows+2);
  return c;}
function mmGrid(x,y){return 'ABCDEFGH'[Math.max(0,Math.min(7,Math.floor(x/MAPW*MMG.cols)))]+(Math.max(0,Math.min(5,Math.floor(y/MAPH*MMG.rows)))+1);}
function _mmRRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.lineTo(x+w-r,y);c.quadraticCurveTo(x+w,y,x+w,y+r);c.lineTo(x+w,y+h-r);c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);c.lineTo(x+r,y+h);c.quadraticCurveTo(x,y+h,x,y+h-r);c.lineTo(x,y+r);c.quadraticCurveTo(x,y,x+r,y);c.closePath();}
function _mmStar(c,x,y,rO,rI){c.beginPath();for(let i=0;i<10;i++){const a=-1.5708+i*0.62832,r=i&1?rI:rO;if(i)c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);else c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();}
function _mmDrop(c,x,y,r){c.beginPath();c.moveTo(x,y-r*1.12);c.bezierCurveTo(x+r*.95,y-r*.1,x+r*.95,y+r*.95,x,y+r*.95);c.bezierCurveTo(x-r*.95,y+r*.95,x-r*.95,y-r*.1,x,y-r*1.12);c.closePath();}
function _mmBolt(c,x,y,s){c.beginPath();c.moveTo(x+s*.35,y-s);c.lineTo(x-s*.58,y+s*.1);c.lineTo(x-s*.04,y+s*.1);c.lineTo(x-s*.35,y+s);c.lineTo(x+s*.58,y-s*.12);c.lineTo(x+s*.04,y-s*.12);c.closePath();}
function _mmHex(c,x,y,r){c.beginPath();for(let i=0;i<6;i++){const a=-1.5708+i*1.0472;if(i)c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);else c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}c.closePath();}
function _mmHoverTip(c,W,H,sx,sy){const hv=window._mmHov;if(!hv||!G)return;const hx=hv.x,hy=hv.y;let bd=121,lbl='',acc='#e8d58a';
  const chk=(wx,wy,txt,col,prio)=>{const dx=wx*sx-hx,dy=wy*sy-hy,d2=dx*dx+dy*dy+(prio||0);if(d2<bd){bd=d2;lbl=txt;acc=col;}};
  if(G.lmarks)for(let i=0;i<G.lmarks.length;i++){const l=G.lmarks[i];const ow=l.owner>=0&&G.teams[l.owner]?G.teams[l.owner].F.name:'Neutral';chk(l.x,l.y,l.name.toUpperCase()+' · '+ow,l.owner>=0&&G.teams[l.owner]?G.teams[l.owner].color:'#ffd85a',-12);}
  if(G.oil)for(let i=0;i<G.oil.length;i++){const o=G.oil[i];const ow=o.dead?'Destroyed':o.owner>=0&&G.teams[o.owner]?G.teams[o.owner].F.name:'Neutral';
    const nm=o.tb&&TB[o.tb]?TB[o.tb].name.toUpperCase()+(o.tb==='plant'?' · +Power':o.tb==='hosp'?' · Heals Infantry':''):o.pw?'POWER PLANT · +Power':'OIL DERRICK';
    chk(o.x,o.y,nm+' · '+ow,o.dead?'#ea5a40':o.owner>=0&&G.teams[o.owner]?G.teams[o.owner].color:o.tb==='hosp'?'#f4f7f5':o.pw||o.tb==='plant'?'#ffe45e':'#f2b840',-8);}
  if(G.tcap)for(let i=0;i<G.tcap.length;i++){const t=G.tcap[i],T=t.owner>=0&&G.teams[t.owner],R=typeof TC_ROLE!=='undefined'&&TC_ROLE[t.role];const tLbl=t.tier==='city'?'BIG CITY':t.tier==='suburb'?'SUBURB':t.tier==='village'?'VILLAGE':'TOWN';
    chk(t.x,t.y,tLbl+(R?' · '+R.name:'')+' · '+(T?T.F.name:'Neutral'),T?T.color:'#dfe4dc',-4);}
  if(G.fields)for(let i=0;i<G.fields.length;i++){const f=G.fields[i];if(f.amt>0)chk(f.x,f.y,'SUPPLY PILE · Cash','#ffd84a',0);}
  for(let i=0;i<G.ents.length;i++){const e=G.ents[i];if(e.dead||!vis(e))continue;
    if(e.isB&&e.kind==='hq')chk(e.x,e.y,'COMMAND CENTER · '+G.teams[e.team].F.name,G.teams[e.team].color,-6);
    else if(!e.isB&&e.kind==='cleric')chk(e.x,e.y,'LEADER · '+(e.s&&e.s.name||G.teams[e.team].F.name),G.teams[e.team].color,-5);
    else if(!e.isB&&e.s&&e.s.boss)chk(e.x,e.y,(e.s.name||'HEAVY UNIT').toUpperCase(),G.teams[e.team].color,-2);}
  if(!lbl)return;
  c.font='700 9.5px system-ui,sans-serif';const tw=Math.min(W-16,Math.ceil(c.measureText(lbl).width)+16),tx=Math.round((W-tw)/2),ty=14,th=16;
  c.fillStyle='rgba(7,12,10,.92)';_mmRRect(c,tx,ty,tw,th,4);c.fill();c.strokeStyle=acc;c.lineWidth=1;c.stroke();
  c.fillStyle='#f4f8f5';c.textAlign='center';c.textBaseline='middle';c.fillText(lbl,W/2,ty+th/2+.5,tw-10);c.textAlign='left';c.textBaseline='alphabetic';}
const MMC=[];let mmFogT=0;
/* Radar events (Zero Hour): a pulsing ring on the minimap where your side is attacked (red), a strike is launched (yellow) or something finishes (green). Ring pool of 12, no allocation per frame. View only. */
const MMP=[];const MMP_C={a:'255,80,60',s:'255,214,70',g:'110,230,140'};
function mmPing(x,y,k){if(!k)return;const t=performance.now()/1000;if(MMP.length>=12)MMP.shift();MMP.push({x,y,k,t});}
// Electronic warfare on the minimap (view only). Where an enemy jamming truck covers our units the minimap there turns
// to static and hides every contact under it; radar-spoof ghosts show as enemy armour moving toward us. A working
// Strike Center sees through them: drawn faded with a "?". Our own spoof's ghosts show as faint outlines.
function ewMine(){return MODE==='client'?G.ewv:(typeof ewView==='function'&&G.teams[ME]?ewView(ME):null);}
function mmEW(c,sx,sy,now){const V=ewMine();if(!V)return;const el=G.t-(V.rt||G.t);
  for(const [x,y,r] of V.j||[]){const X=x*sx,Y=y*sy,R=Math.max(6,r*sx);c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip();c.fillStyle='#0d110f';c.fillRect(X-R,Y-R,R*2,R*2);
    const f=(now*12)|0;for(let i=0;i<70;i++){const h=((i*2654435761+f*40503)>>>0)%10007,px=X-R+(h%97)/97*R*2,py=Y-R+((h/97|0)%103)/103*R*2,v=60+(h%7)*22;c.fillStyle=`rgb(${v},${v+8},${v})`;c.fillRect(px,py,1.6,1.2);}
    c.fillStyle='rgba(150,170,160,.18)';for(let k=0;k<4;k++){const yy=Y-R+((f*3+k*37)%100)/100*R*2;c.fillRect(X-R,yy,R*2,1);}c.restore();
    c.strokeStyle='rgba(234,90,64,.7)';c.lineWidth=1;c.setLineDash([2,2]);c.beginPath();c.arc(X,Y,R,0,7);c.stroke();c.setLineDash([]);
    if(R>12){c.font='700 8px IBM Plex Mono, monospace';c.fillStyle='rgba(234,90,64,.9)';c.textAlign='center';c.fillText('JAM',X,Y+3);c.textAlign='left';}}
  for(const q of V.g||[]){if(q[4]-el<=0)continue;const x=(q[0]+q[2]*el)*sx,y=(q[1]+q[3]*el)*sy,col=(G.teams[q[6]]||{}).color||'#ea5a40';
    if(q[5]===2){c.strokeStyle=col;c.globalAlpha=.45;c.lineWidth=1;c.setLineDash([2,1.5]);c.strokeRect(x-2.7,y-2.7,5.4,5.4);c.setLineDash([]);c.globalAlpha=1;continue;}
    if(q[5]===1){c.globalAlpha=.35;c.fillStyle=col;c.fillRect(x-2.2,y-2.2,4.4,4.4);c.globalAlpha=1;c.font='700 8px IBM Plex Mono, monospace';c.fillStyle='#e3b341';c.fillText('?',x+3,y-2);continue;}
    c.fillStyle=col;c.strokeStyle='#050807';c.lineWidth=1;c.fillRect(x-2.2,y-2.2,4.4,4.4);c.strokeRect(x-2.7,y-2.7,5.4,5.4);}}
// command-card button for the EW truck's radar spoof (08-ui puts it on the card; works by click or tap)
function spoofBtn(u){const V=ewMine(),cd=MODE==='client'?((V&&V.cd||[]).find(r=>r[0]===u.id)||[0,0])[1]-(G.t-((V&&V.rt)||G.t)):(u.spfT||0)-G.t;
  const b=document.createElement('button');b.className='btn wide';b.style.marginTop='6px';const left=Math.ceil(cd);
  b.textContent=left>0?'📡 Radar spoof (ready in '+left+' s)':'📡 Radar spoof';b.disabled=left>0;
  b.title='For 20 seconds 3-4 fake contacts appear on enemy radar near this truck and move toward them like an attacking column. Enemies with a Strike Center see they are fake. Recharges in 60 s.';
  b.onpointerdown=ev=>{ev.preventDefault();if(!b.disabled)doAct({t:'spoof',tid:u.id});};return b;}
/* hero squad ability button (command card); E does the same. The cooldown is host-synced (hc in the team message). */
/* leader button (03i-leaders): one Last Stand [E] ability with army-wide passive perks in tooltip */
function ldrBtns(u){const k=ldKind(G.teams[ME].fac);if(!k)return[];const S=LDS[k],L=G.teams[ME].ld||{c1:0},A=S.a,left=Math.ceil((L.c1||0)-G.t),b=document.createElement('button');b.className='btn wide';b.style.marginTop='6px';
  b.textContent=(left>0?`★ ${A.n} (ready in ${left} s)`:`★ ${A.n} [E]`);b.disabled=left>0;b.title=LD_TIPS[k].a+' '+LD_TIPS[k].p;
  b.onpointerdown=ev=>{ev.preventDefault();if(!b.disabled)ldrUse();};return[b];}
function ldrUse(){const k=ldKind(G.teams[ME].fac);if(!k)return;doAct({t:'ldr',k:'a'});}
function ldrKey(){ldrUse();}
function habBtn(u){const A=HAB[u.s.hab]||{n:'Ability',d:''},left=Math.ceil((u.habT||0)-G.t);const b=document.createElement('button');b.className='btn wide';b.style.marginTop='6px';
  b.textContent=(left>0?`★ ${A.n} (ready in ${left} s)`:`★ ${A.n} [E]`);b.disabled=left>0;b.title=A.d+` Cooldown ${HERO_CD} s.`;b.onpointerdown=ev=>{ev.preventDefault();if(!b.disabled)doAct({t:'hab',tid:u.id});};return b;}
function drawMini(){const W=mm.width,H=mm.height,sx=W/MAPW,sy=H/MAPH,now=performance.now()/1000,c=mx;
  if(!G.mmBase)G.mmBase=mmBase();c.drawImage(G.mmBase,0,0);
  // fog of war: hidden ground darker
  if(FOGC){const fv=FOGC._v||0;if(!G.mmFog||G.mmFogV!==fv){G.mmFogV=fv;const f=G.mmFog||(G.mmFog=document.createElement('canvas')),q=f._ctx||(f._ctx=f.getContext('2d'));if(f.width!==W||f.height!==H){f.width=W;f.height=H;}else q.clearRect(0,0,W,H);q.drawImage(FOGC,0,0,W,H);q.globalCompositeOperation='difference';q.fillStyle='#fff';q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over';}
    c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.56;c.drawImage(G.mmFog,0,0);c.restore();}
  // resources: bright gold coin with dark $ (cash/supply piles)
  if(G.fields&&G.fields.length){c.font='900 8px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<G.fields.length;i++){const f=G.fields[i];if(f.amt<=0)continue;const fx=f.x*sx,fy=f.y*sy;
      c.fillStyle='#ffd84a';c.strokeStyle='#090d0b';c.lineWidth=1.5;c.beginPath();c.arc(fx,fy,5.2,0,6.2832);c.fill();c.stroke();
      c.fillStyle='#1d1504';c.fillText('$',fx,fy+.6);}
    c.textAlign='left';c.textBaseline='alphabetic';}
  if(G.civ)for(let i=0;i<G.civ.length;i++){const k=G.civ[i];if(k.dead||!(k.ow>=0||k.cp>0)||k.ti>=0)continue;const x=k.x*sx,y=k.y*sy,t=k.ow>=0?k.ow:k.cpT;if(!G.teams[t])continue;c.fillStyle='#090d0b';c.fillRect(x-2.6,y-2.6,5.2,5.2);c.fillStyle=G.teams[t].color;if(k.ow>=0)c.fillRect(x-1.8,y-1.8,3.6,3.6);else c.fillRect(x-1.8,y-1.8,3.6,Math.max(1,3.6*Math.min(1,k.cp)));}
  // oil derricks, power plants & capturable tech buildings
  for(let i=0;i<G.oil.length;i++){const o=G.oil[i],x=o.x*sx,y=o.y*sy;if(o.tb){tbMini(c,x,y,o);continue;}
    if(o.pw){const own=o.owner>=0&&G.teams[o.owner];_mmRRect(c,x-5.2,y-5.2,10.5,10.5,2);c.fillStyle=o.dead?'#5a2a20':own?own.color:'#2f3b44';c.fill();c.strokeStyle='#090d0b';c.lineWidth=1.5;c.stroke();c.fillStyle=o.dead?'#caa':'#ffe45e';_mmBolt(c,x,y,3.9);c.fill();continue;}
    const own=o.owner>=0&&G.teams[o.owner];c.fillStyle=o.dead?'#5a2a20':(o.res0&&o.res<=0)?'#555852':own?own.color:'#e8a832';c.strokeStyle='#090d0b';c.lineWidth=1.6;c.beginPath();c.arc(x,y,5.8,0,6.2832);c.fill();c.stroke();
    c.fillStyle=o.dead?'#caa':own?'#ffffff':'#14120c';_mmDrop(c,x,y,3.1);c.fill();}
  // settlements & road supply links drawn BELOW player bases, units & viewport
  if(typeof tcvDrawMini==='function')try{tcvDrawMini(c,sx,sy);}catch(e){}
  // Top-10 capturable landmarks (gold-rimmed hexagon)
  if(G.lmarks&&G.lmarks.length){for(let i=0;i<G.lmarks.length;i++){const l=G.lmarks[i],x=l.x*sx,y=l.y*sy,own=l.owner>=0&&G.teams[l.owner];
    _mmHex(c,x,y,6.2);c.fillStyle=own?own.color:'#2e373d';c.fill();c.strokeStyle='#ffd85a';c.lineWidth=1.4;c.stroke();
    c.strokeStyle='#fff';c.fillStyle='#fff';c.lineWidth=1.3;
    if(l.type==='rail'){c.beginPath();c.moveTo(x-3.1,y-1.2);c.lineTo(x+3.1,y-1.2);c.moveTo(x-3.1,y+1.2);c.lineTo(x+3.1,y+1.2);c.moveTo(x-1.6,y-2.2);c.lineTo(x-1.6,y+2.2);c.moveTo(x+1.6,y-2.2);c.lineTo(x+1.6,y+2.2);c.stroke();}
    else if(l.type==='navy_radar'){c.beginPath();c.arc(x,y+1,3,Math.PI*1.15,Math.PI*1.85);c.stroke();c.beginPath();c.arc(x,y+1.5,1.2,0,6.2832);c.fill();}
    else{c.beginPath();c.moveTo(x-2.8,y+1.8);c.lineTo(x,y-2.8);c.lineTo(x+2.8,y+1.8);c.stroke();}}}
  try{drawNavy2Mini(c,sx,sy,now);}catch(e){}
  if(G.map&&G.map.bridges)for(let i=0;i<G.map.bridges.length;i++){const b=G.map.bridges[i],st=G.lgd&&G.lgd.bd&&G.lgd.bd[i];if(!b.dead&&!(st&&st.dead))continue;
    const bx=b.x*sx,by=b.y*sy,ang=Math.atan2(b.n[1]*sy,b.n[0]*sx),hw=Math.max(4.5,b.h*sx);
    c.save();c.translate(bx,by);c.rotate(ang);c.fillStyle='#143846';c.fillRect(-hw*.65,-2.5,hw*1.3,5);
    c.fillStyle='#ea5a40';c.fillRect(-hw,-2,hw*.35,4);c.fillRect(hw*.65,-2,hw*.35,4);c.restore();
    c.strokeStyle='#dc2626';c.lineWidth=1.8;c.beginPath();c.moveTo(bx-4,by-4);c.lineTo(bx+4,by+4);c.moveTo(bx+4,by-4);c.lineTo(bx-4,by+4);c.stroke();}
  if(OVL.mines!==false)for(const m of (G.mines||[])){if(m.nav)continue;const own=ally(m.team,ME),det=!!(m.dt&&m.dt[ME]>G.t);if(!own&&!det)continue;c.fillStyle=own?'rgba(227,179,65,.85)':'#ea5a40';c.fillRect(m.x*sx-1,m.y*sy-1,2,2);}
  // strike warnings
  for(const st of (G.strikes||[])){const x=st.x*sx,y=st.y*sy,r=Math.max(4,st.r*sx);c.strokeStyle=ally(st.team,ME)?'rgba(116,208,143,.9)':'rgba(234,90,64,.95)';c.lineWidth=1.5;c.setLineDash([3,2]);c.beginPath();c.arc(x,y,r,0,7);c.stroke();c.setLineDash([]);c.beginPath();c.moveTo(x-r-3,y);c.lineTo(x+r+3,y);c.moveTo(x,y-r-3);c.lineTo(x,y+r+3);c.stroke();}
  // units and buildings (batched by team for minimal Canvas2D state switches / draw calls)
  _selSet.clear();for(let i=0;i<G.sel.length;i++)_selSet.add(G.sel[i]);const sel=_selSet;
  const radOff=!!(G.battle&&pwView().low);   /* Battle low power: the minimap radar shows only your own side */
  let vis2=0;
  const TBK=drawMini._bk||(drawMini._bk=[]),SELX=drawMini._sx||(drawMini._sx=[]),DISX=drawMini._dx||(drawMini._dx=[]),LOCA=drawMini._la||(drawMini._la=[]),LOCB=drawMini._lb||(drawMini._lb=[]);
  const tn=G.teams.length;while(TBK.length<tn)TBK.push({inf:[],veh:[],air:[],dr:[],nav:[],ldr:[],boss:[]});
  for(let t=0;t<tn;t++){const b=TBK[t];b.inf.length=0;b.veh.length=0;b.air.length=0;b.dr.length=0;b.nav.length=0;b.ldr.length=0;b.boss.length=0;}
  SELX.length=0;DISX.length=0;LOCA.length=0;LOCB.length=0;
  for(let ei=0,el=G.ents.length;ei<el;ei++){const e=G.ents[ei];if(e.dead||!vis(e))continue;if(!e.isB&&e.team!==ME&&!ally(e.team,ME))vis2++;if(radOff&&!ally(e.team,ME))continue;
    const x=e.x*sx,y=e.y*sy,own=e.team===ME;
    if(e.isB){const col=G.teams[e.team].color,kd=e.kind,isHq=kd==='hq',isWall=kd==='wall'||kd==='gate';
      const s=isHq?10:isWall?2.5:(kd==='barracks'||kd==='factory'||kd==='airfield'||kd==='shipyard'||kd==='uplink'||kd==='depot'||kd==='econ')?6.5:4.2;
      c.fillStyle=col;c.fillRect(x-s/2,y-s/2,s,s);c.strokeStyle='#060a08';c.lineWidth=isHq?1.5:isWall?.6:1;c.strokeRect(x-s/2,y-s/2,s,s);
      if(isHq){c.fillStyle='#ffffff';_mmStar(c,x,y,3.5,1.5);c.fill();}
      else if(kd==='uplink'||kd==='airfield'){c.fillStyle='#f4f8f5';c.fillRect(x-1,y-1,2,2);}
      if(SET.cb)idMiniMark(c,x,y,e.team,1);
      if(e.built<1){c.fillStyle='rgba(0,0,0,.48)';c.fillRect(x-s/2,y-s/2,s,s*(1-e.built));}continue;}
    const bk=TBK[e.team];
    if(bk){const d=e.s.dom;
      if(e.kind==='cleric')bk.ldr.push(x,y);
      else if(e.s&&e.s.boss)bk.boss.push(x,y);
      else if(d==='air'){if(e._dr||e.s.cls==='drone')bk.dr.push(x,y,e.ang||0);else bk.air.push(x,y,e.ang||0);}
      else if(d==='naval')bk.nav.push(x,y,e.ang||0);
      else if(isInf(e.s))bk.inf.push(x,y);
      else bk.veh.push(x,y);}
    if(e.disv||(MODE!=='client'&&koLeft(e)>0))DISX.push(x,y);
    {const lc=e.loc||(e.team===G.reb?'reb':null);if(lc){(lc==='reb'||lc==='neu'?LOCA:LOCB).push(x,y);}}
    if(SET.cb)idMiniMark(c,x,y,e.team,0);if(sel.has(e))SELX.push(x,y);
    if(own&&G.t-(e.lastHit||-99)<1.2&&Math.random()<.04)MMC.push({x:e.x,y:e.y,t:now});}
  // Crisp dark outlines on ALL units (eliminates muddy white-green blobs)
  for(let t=0;t<tn;t++){const b=TBK[t];if(!b.inf.length&&!b.veh.length&&!b.air.length&&!b.dr.length&&!b.nav.length&&!b.ldr.length&&!b.boss.length)continue;
    c.fillStyle=G.teams[t].color;c.strokeStyle='#070b09';
    if(b.inf.length){const A=b.inf;c.lineWidth=.9;c.beginPath();for(let i=0;i<A.length;i+=2){const x=A[i],y=A[i+1];c.moveTo(x+2,y);c.arc(x,y,2,0,6.2832);}c.fill();c.stroke();}
    if(b.veh.length){const A=b.veh;c.lineWidth=1;c.beginPath();for(let i=0;i<A.length;i+=2)c.rect(A[i]-2.1,A[i+1]-2.1,4.2,4.2);c.fill();c.stroke();}
    if(b.dr.length){const A=b.dr;c.lineWidth=1;c.beginPath();for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],ca=Math.cos(A[i+2]),sa=Math.sin(A[i+2]);c.moveTo(x+4*ca,y+4*sa);c.lineTo(x-2.4*ca-2.4*sa,y-2.4*sa+2.4*ca);c.lineTo(x-1.2*ca,y-1.2*sa);c.lineTo(x-2.4*ca+2.4*sa,y-2.4*sa-2.4*ca);c.closePath();}c.fill();c.stroke();}
    if(b.air.length){const A=b.air;c.lineWidth=1;c.beginPath();for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],ca=Math.cos(A[i+2]),sa=Math.sin(A[i+2]);c.moveTo(x+5.4*ca,y+5.4*sa);c.lineTo(x-3.2*ca-3.4*sa,y-3.2*sa+3.4*ca);c.lineTo(x-1.6*ca,y-1.6*sa);c.lineTo(x-3.2*ca+3.4*sa,y-3.2*sa-3.4*ca);c.closePath();}c.fill();c.stroke();}
    if(b.nav.length){const A=b.nav;c.lineWidth=1;c.beginPath();for(let i=0;i<A.length;i+=3){const x=A[i],y=A[i+1],ca=Math.cos(A[i+2]),sa=Math.sin(A[i+2]);c.moveTo(x+6.2*ca,y+6.2*sa);c.lineTo(x+1.2*ca-2.6*sa,y+1.2*sa+2.6*ca);c.lineTo(x-4.6*ca-2.2*sa,y-4.6*sa+2.2*ca);c.lineTo(x-4.6*ca+2.2*sa,y-4.6*sa-2.2*ca);c.lineTo(x+1.2*ca+2.6*sa,y+1.2*sa-2.6*ca);c.closePath();}c.fill();c.stroke();}
    if(b.boss.length){const A=b.boss;c.strokeStyle='#ffd85a';c.lineWidth=1.3;for(let i=0;i<A.length;i+=2){const x=A[i],y=A[i+1];c.beginPath();c.moveTo(x,y-4.6);c.lineTo(x+4.6,y);c.lineTo(x,y+4.6);c.lineTo(x-4.6,y);c.closePath();c.fill();c.stroke();}}
    if(b.ldr.length){const A=b.ldr;c.strokeStyle='#ffd85a';c.lineWidth=1.2;for(let i=0;i<A.length;i+=2){_mmStar(c,A[i],A[i+1],4.6,2.1);c.fill();c.stroke();}}}
  if(DISX.length){c.strokeStyle='#7fd0ff';c.lineWidth=1.2;c.beginPath();for(let i=0;i<DISX.length;i+=2){const x=DISX[i],y=DISX[i+1];c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);}c.stroke();}
  if(LOCA.length){c.strokeStyle='#d9a441';c.lineWidth=1.1;c.beginPath();for(let i=0;i<LOCA.length;i+=2){const x=LOCA[i],y=LOCA[i+1];c.moveTo(x+3.7,y);c.arc(x,y,3.7,0,6.2832);}c.stroke();}
  if(LOCB.length){c.strokeStyle='#ffffffaa';c.lineWidth=1.1;c.beginPath();for(let i=0;i<LOCB.length;i+=2){const x=LOCB[i],y=LOCB[i+1];c.moveTo(x+3.7,y);c.arc(x,y,3.7,0,6.2832);}c.stroke();}
  if(SELX.length){c.strokeStyle='rgba(255,255,255,.88)';c.lineWidth=.9;c.beginPath();for(let i=0;i<SELX.length;i+=2){const x=SELX[i],y=SELX[i+1];c.moveTo(x+3.1,y);c.arc(x,y,3.1,0,6.2832);}c.stroke();}
  mmEW(c,sx,sy,now);
  if(radOff){c.fillStyle='rgba(10,14,12,.5)';c.fillRect(0,0,W,H);c.fillStyle='#ff6a55';c.font='700 11px system-ui,sans-serif';c.textAlign='center';c.fillText('RADAR OFFLINE - LOW POWER',W/2,H/2);c.textAlign='left';}
  // contact flashes where we're under fire
  for(let i=MMC.length-1;i>=0;i--){const m=MMC[i],a=now-m.t;if(a>1.4){MMC.splice(i,1);continue;}c.strokeStyle=`rgba(255,80,60,${1-a/1.4})`;c.lineWidth=1.5;c.beginPath();c.arc(m.x*sx,m.y*sy,3+a*9,0,7);c.stroke();}
  if(MMC.length>40)MMC.splice(0,MMC.length-40);
  for(let i=MMP.length-1;i>=0;i--){const m=MMP[i],a=now-m.t;if(a>3.2){MMP.splice(i,1);continue;}const col=MMP_C[m.k];for(let j=0;j<2;j++){const q=(a*1.1+j*.5)%1;c.strokeStyle='rgba('+col+','+((1-a/3.2)*(1-q)).toFixed(2)+')';c.lineWidth=2;c.beginPath();c.arc(m.x*sx,m.y*sy,3+q*14,0,7);c.stroke();}c.fillStyle='rgba('+col+','+(1-a/3.2).toFixed(2)+')';c.beginPath();c.arc(m.x*sx,m.y*sy,2.4,0,7);c.fill();}
  if((now*4|0)%2&&MARKERS.length){c.fillStyle='#ea5a40';c.beginPath();for(let i=0;i<MARKERS.length;i++){const x=MARKERS[i].x*sx,y=MARKERS[i].y*sy;c.moveTo(x+5,y);c.arc(x,y,5,0,6.2832);}c.fill();}
  // squad tags (zero array allocations)
  if(G.sq){let sqF=false;for(let i=1;i<=5;i++){const ids=G.sq[i];if(!ids||!ids.length)continue;let ax=0,ay=0,n=0;for(let j=0;j<ids.length;j++){const u=G.byId.get(ids[j]);if(u&&!u.dead){ax+=u.x;ay+=u.y;n++;}}if(!n)continue;const x=ax/n*sx,y=ay/n*sy;c.fillStyle='rgba(5,8,7,.8)';c.fillRect(x+5,y-12,10,10);c.fillStyle='#e3b341';if(!sqF){sqF=true;c.font='700 9px IBM Plex Mono, monospace';c.textAlign='center';c.textBaseline='middle';}c.fillText(i,x+10,y-6.5);}if(sqF){c.textAlign='left';c.textBaseline='alphabetic';}}
  // subtle radar sweep (pre-baked gradient sprite rotated; low opacity keeps icons super crisp)
  try{const a=(now*.9)%(Math.PI*2),R=Math.ceil(Math.hypot(W,H)*.5)+2;
    if(!drawMini._sw||drawMini._swW!==R*2){const sw=drawMini._sw=document.createElement('canvas');sw.width=sw.height=R*2;drawMini._swW=R*2;const q=sw.getContext('2d'),g=q.createConicGradient(0,R,R);g.addColorStop(0,'rgba(120,255,170,.065)');g.addColorStop(.08,'rgba(120,255,170,0)');g.addColorStop(1,'rgba(120,255,170,0)');q.fillStyle=g;q.fillRect(0,0,R*2,R*2);}
    c.save();c.translate(W*.5,H*.5);c.rotate(a);c.drawImage(drawMini._sw,-R,-R);c.restore();}catch(_){}
  // camera box with corner brackets
  const ck=cam.x.toFixed(1)+'|'+cam.y.toFixed(1)+'|'+cam.dist.toFixed(1)+'|'+camYaw().toFixed(3)+'|'+(cam.tilt||0).toFixed(3)+'|'+(cam.pitch||0).toFixed(3)+'|'+(cam.free?1:0)+'|'+VW+'|'+VH;
  if(drawMini._g!==G||drawMini._ck!==ck){drawMini._g=G;drawMini._ck=ck;drawMini._pts=[screenToWorld(0,0),screenToWorld(VW,0),screenToWorld(VW,VH),screenToWorld(0,VH)];const cw=screenToWorld(VW/2,VH/2);drawMini._grid=cw?'GRID '+mmGrid(cw.x,cw.y)+'  ':'';}
  const pts=drawMini._pts;
  if(pts[0]&&pts[1]&&pts[2]&&pts[3]){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1;c.beginPath();c.moveTo(pts[0].x*sx,pts[0].y*sy);c.lineTo(pts[1].x*sx,pts[1].y*sy);c.lineTo(pts[2].x*sx,pts[2].y*sy);c.lineTo(pts[3].x*sx,pts[3].y*sy);c.closePath();c.stroke();
    if(Math.abs(Math.sin((cam.yaw||0)/2))>.01){c.strokeStyle='rgba(255,226,140,.9)';c.lineWidth=2;c.beginPath();c.moveTo(pts[0].x*sx,pts[0].y*sy);c.lineTo(pts[1].x*sx,pts[1].y*sy);c.stroke();}/* rotated view (Q): the far edge of the view (screen top) in gold so the minimap shows which way you face */
    c.strokeStyle='#e3b341';c.lineWidth=2;c.beginPath();
    for(let i=0;i<4;i++){const p=pts[i],n=pts[(i+1)&3],m=pts[(i+3)&3],px=p.x*sx,py=p.y*sy;const dx1=n.x*sx-px,dy1=n.y*sy-py,L1=Math.hypot(dx1,dy1)||1,dx2=m.x*sx-px,dy2=m.y*sy-py,L2=Math.hypot(dx2,dy2)||1;
      c.moveTo(px+dx1/L1*6,py+dy1/L1*6);c.lineTo(px,py);c.lineTo(px+dx2/L2*6,py+dy2/L2*6);}
    c.stroke();}
  // hover callout pill (top center)
  _mmHoverTip(c,W,H,sx,sy);
  // frame + readout
  c.strokeStyle='rgba(190,235,205,.5)';c.lineWidth=2;const k=10;c.beginPath();
  c.moveTo(1+k,1);c.lineTo(1,1);c.lineTo(1,1+k);c.moveTo(W-1-k,1);c.lineTo(W-1,1);c.lineTo(W-1,1+k);c.moveTo(1+k,H-1);c.lineTo(1,H-1);c.lineTo(1,H-1-k);c.moveTo(W-1-k,H-1);c.lineTo(W-1,H-1);c.lineTo(W-1,H-1-k);c.stroke();
  c.font='600 9px IBM Plex Mono, monospace';const txt=drawMini._grid+'CONTACTS '+vis2;const tw=drawMini._ltxt===txt?drawMini._ltw:(drawMini._ltxt=txt,drawMini._ltw=c.measureText(txt).width);c.fillStyle='rgba(5,8,7,.75)';c.fillRect(W-tw-10,H-15,tw+8,13);c.fillStyle='#bfe9cd';c.textBaseline='alphabetic';c.fillText(txt,W-tw-6,H-5);}
let _wqSkip=0;
function renderFrame(dt){if(!G||!G.terrain||!R3||window.GLLOST)return;const _rf0=performance.now();_rfStart=_rf0;try{tactFxTick(dt);}catch(_){}try{bfFxTick(dt);}catch(_){}try{lgTick3D(dt);}catch(_){}if(G.civDirty&&_rf0-(G.civRb||0)>80){G.civDirty=false;G.civRb=_rf0;try{buildCity(1);}catch(e){console.warn(e);}}try{droneAudio(dt);}catch(_){}if(window.SKY)SKY.material.uniforms.t.value=G.t;if(window.WINDU){WINDU.value=_rf0/1000;{const wk=(G.wx&&G.wx.k)||'clear',tg=wk==='sandstorm'||wk==='blizzard'?1.8:wk==='rain'?1.4:wk==='snow'?1.15:wk==='fog'?.8:1;WINDS.value+=(tg-WINDS.value)*Math.min(1,dt*.5);}}placeCam();syncScene(dt);fxUpdate(dt);try{realTick(dt);}catch(_){}WATER.material.uniforms.t.value=G.t;WATER.material.uniforms.cpos.value.copy(CAM.position);if(SCN.fog){const wu=WATER.material.uniforms;if(wu.fogC)wu.fogC.value.copy(SCN.fog.color);if(wu.fogNF)wu.fogNF.value.set(SCN.fog.near,SCN.fog.far);}
  renderPost();const _rf1=performance.now(),_rfBusy=_rf1-_rf0>24;if(!FJ.n&&!_rfBusy){try{aarTick();}catch(_){}}if(WRECKQ.length){if((!FJ.n&&!_rfBusy)||_wqSkip>=2){_wqSkip=0;FJ.n++;wreckTick();}else _wqSkip++;}else _wqSkip=0;if(!FJ.n&&!_rfBusy&&typeof scarStep==='function'&&scarStep())FJ.n++;fogT-=dt;if(fogT<=0&&((!POST._aoRan&&!_rfBusy&&!FJ.n)||fogT<-.35)){fogT=.22;FJ.n++;updateFog();}drawHUD();swBanner();{const ma=_rf1-(G.mmT||0),sd=$('side'),mmHid=!!(sd&&sd.classList.contains('min'));if(!mmHid&&ma>=70&&((!POST._aoRan&&!_rfBusy&&!FJ.n)||ma>=180)){G.mmT=_rf1;FJ.n++;drawMini();}}}  // minimap at ~14 Hz, skipped when bar is minimized, staggered off AO frames and periodic jobs (FJ)


/* minimap icon of a capturable tech building (distinct unmistakable symbols: red/white medical cross, yellow lightning bolt, rock peak, gem diamond) */
function tbMini(c,x,y,o){const own=o.owner>=0&&G.teams[o.owner],isH=o.tb==='hosp',isP=o.tb==='plant';
  _mmRRect(c,x-5.5,y-5.5,11,11,2);
  c.fillStyle=o.dead?'#5a2a20':own?own.color:isH?'#f4f7f5':isP?'#2f3b44':'#e2a83c';
  c.fill();c.strokeStyle='#090d0b';c.lineWidth=1.5;c.stroke();
  if(isH){c.fillStyle=o.dead?'#caa':own?'#ffffff':'#e0342c';c.fillRect(x-1.2,y-3.6,2.4,7.2);c.fillRect(x-3.6,y-1.2,7.2,2.4);}
  else if(isP){c.fillStyle=o.dead?'#caa':'#ffe45e';_mmBolt(c,x,y,4.0);c.fill();}
  else if(o.tb==='quarry'){c.fillStyle=o.dead?'#caa':own?'#ffffff':'#1f1809';c.beginPath();c.moveTo(x-3.6,y+3.1);c.lineTo(x-1.1,y-2.2);c.lineTo(x+.4,y+1.0);c.lineTo(x+1.9,y-3.1);c.lineTo(x+3.6,y+3.1);c.closePath();c.fill();}
  else{c.fillStyle=o.dead?'#caa':own?'#ffffff':'#1f1809';c.beginPath();c.moveTo(x,y-3.6);c.lineTo(x+3.3,y-.6);c.lineTo(x,y+3.6);c.lineTo(x-3.3,y-.6);c.closePath();c.fill();}}

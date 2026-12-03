/* ---------- SUPPLY LINES interface (Battle, Abdullah 2026-11-13 20:19 "Bring supply lines into battle"): overlay (key L), craters, cut-off depots ---------- */
const LGU={on:false,btn:null,rs:null,rk:''};
function lgToggle(){LGU.on=!LGU.on;lgBtnSync();}
function lgBtnSync(){if(LGU.btn){LGU.btn.className=LGU.on?'on':'';}}
// the road overlay on the ground shows while it is switched on (L), with a Construction Vehicle selected, or on the minimap always
function lgWanted(){return LGU.on||!!(G.sel&&G.sel.some(u=>u.kind==='dozer'&&u.team===ME))||(typeof supplyWanted==='function'&&supplyWanted());}
function lgStroke(c,pts,sc){let on=false;c.beginPath();for(const p of pts){const q=toScreen(p[0],groundH(p[0],p[1])+3,p[1]);if(q.z>1){on=false;continue;}if(!on){c.moveTo(q.x,q.y);on=true;}else c.lineTo(q.x,q.y);}c.stroke();}
function lgDensify(pts,step){const o=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(L/step));for(let j=1;j<=k;j++)o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}return o;}
/* ROAD COLORS (Abdullah 2026-11-11 20:12 "a neutral road is one color. Captured road one color. Enemy road another color", 20:13 "Green for your team"):
   a stretch on your (or an ally's) supply lines is green, on an enemy's red, nobody's light gray; a supply line that runs into a crater, a blown
   bridge or an enemy checkpoint is dashed in its owner's color up to the break. Same sets feed the minimap and the ground. View only. */
const LG_COL={mine:'#4ddc6a',foe:'#ff5a4a',neu:'#c9ced2'},LG_CLS=['mine','foe','neu'];
function lgRoadCol(k){if(typeof SET!=='undefined'&&SET.cb&&typeof ID_CB!=='undefined')return k==='mine'?ID_CB[6]:k==='foe'?ID_CB[3]:LG_COL.neu;return LG_COL[k];}   // colour-blind mode: Okabe-Ito bluish green vs vermillion
function lgTeamCls(o){return o==null||o<0||o>=G.teams.length?2:(!G.teams[o].reb&&ally(o,ME))?0:1;}
// who supplies road edge i at distance s along it: 0 mine/ally, 1 enemy, 2 nobody; dash = that owner's line is closed on this road
function lgSegCls(i,s,L0){const C=G.lg.cov;if(!C)return [2,0];const inn=(V,x)=>V.some(q=>x>=q[0]-1&&x<=q[1]+1);let foe=null,fd=null;
  for(let k=0;k<C.length;k++){const c=C[k]&&C[k][i];if(!c||G.teams[k].reb)continue;const on=inn(c.v,s),dd=!on&&inn(c.d,s);if(!on&&!dd)continue;if(ally(k,ME)){if(on)return [0,0];fd=fd||[0,1];}else if(on)foe=foe||[1,0];else fd=fd||[1,1];}
  return foe||fd||[2,0];}
function lgRoadSets(){const L=G.lg,D=G.lgd;if(!L||!D||!L.cov)return null;
  const key=(G.lgv|0)+'|'+L.E.length+'|'+ME;if(LGU.rs&&LGU.rk===key)return LGU.rs;
  const S=[[],[],[],[],[],[]];
  L.E.forEach((e,i)=>{const P=e.pts,cm=e.cum;let cur=null,ck=-1;
    for(let j=1;j<P.length;j++){const a=P[j-1],b=P[j],[cl,dash]=lgSegCls(i,(cm[j-1]+cm[j])/2,e.len),k=cl*2+dash;
      if(k!==ck){cur={p:[a],bb:[a[0],a[1],a[0],a[1]]};S[k].push(cur);ck=k;}
      cur.p.push(b);const q=cur.bb;q[0]=Math.min(q[0],b[0]);q[1]=Math.min(q[1],b[1]);q[2]=Math.max(q[2],b[0]);q[3]=Math.max(q[3],b[1]);}});
  const dots=[];for(const n of L.N){if(!(n.e||n.b>=0))continue;const o=n.e?n.tm:n.b;dots.push([n.x,n.y,lgTeamCls(o)]);}
  LGU.rs={S,dots};LGU.rk=key;return LGU.rs;}
function lgDrawRoadsMini(c,sx,sy){const R=lgRoadSets();if(!R)return;c.lineCap='round';c.lineJoin='round';
  for(let k=0;k<6;k++){if(!R.S[k].length)continue;c.strokeStyle=lgRoadCol(LG_CLS[k>>1]);c.lineWidth=k>>1===2?1:1.6;c.setLineDash(k&1?[3,3]:[]);c.beginPath();for(const pl of R.S[k])pl.p.forEach((p,i)=>i?c.lineTo(p[0]*sx,p[1]*sy):c.moveTo(p[0]*sx,p[1]*sy));c.stroke();}
  c.setLineDash([]);for(const d of R.dots){c.fillStyle=lgRoadCol(LG_CLS[d[2]]);c.beginPath();c.arc(d[0]*sx,d[1]*sy,2.2,0,7);c.fill();}}
function lgDrawRoadsWorld(c){const R=lgRoadSets();if(!R)return;
  for(let k=0;k<6;k++){const col=lgRoadCol(LG_CLS[k>>1]),dash=k&1?[10,8]:[];
    for(const pl of R.S[k]){const b=pl.bb,p=pl.p;if(!inView((b[0]+b[2])/2,(b[1]+b[3])/2,.9)&&!inView(p[0][0],p[0][1],.4)&&!inView(p[p.length-1][0],p[p.length-1][1],.4))continue;
      const P=lgDensify(p,140);c.setLineDash([]);c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=4;lgStroke(c,P);c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=2;lgStroke(c,P);}}
  c.setLineDash([]);for(const d of R.dots){if(!inView(d[0],d[1],.1))continue;const q=toScreen(d[0],groundH(d[0],d[1])+3,d[1]);if(q.z>1)continue;c.fillStyle=lgRoadCol(LG_CLS[d[2]]);c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,5,0,7);c.fill();c.stroke();}}
function drawLogiWorld(c){if(!G||!G.lg||!G.lgd||G.over)return;
  lgUiTick();battleBanner();
  if(G.roadV!==G.roadVS){G.roadVS=G.roadV;try{roadTexRefresh();}catch(e){}}
  const L=G.lg,D=G.lgd,me=G.teams[ME];if(!me)return;c.save();c.lineCap='round';c.lineJoin='round';
  if(lgWanted())lgDrawRoadsWorld(c);
  // craters
  for(const k in D.cr){const q=D.cr[k];if(q.t<=G.t||!inView(q.x,q.y,.1))continue;const p=toScreen(q.x,groundH(q.x,q.y)+20,q.y);if(p.z>1)continue;
    c.fillStyle='rgba(0,0,0,.75)';c.fillRect(p.x-34,p.y-22,68,17);c.fillStyle='#ff6a55';c.font='bold 11px system-ui,sans-serif';c.textAlign='center';c.fillText('ROAD CUT '+Math.ceil(q.t-G.t)+'s',p.x,p.y-9);
    c.strokeStyle='#ff5a4a';c.lineWidth=3;c.beginPath();c.moveTo(p.x-7,p.y-2);c.lineTo(p.x+7,p.y+12);c.moveTo(p.x+7,p.y-2);c.lineTo(p.x-7,p.y+12);c.stroke();}
  // roads under construction: finished part solid, the rest dashed
  for(const j of D.job){if(j.team!==ME&&!ally(j.team,ME))continue;const P=lgDensify(j.pts,100);let acc=0,done=[],todo=[];P.forEach((p,i)=>{if(i)acc+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);(acc<=j.prog?done:todo).push(p);});if(done.length&&todo.length)todo.unshift(done[done.length-1]);
    c.setLineDash([]);if(done.length>1){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=6;lgStroke(c,done);c.strokeStyle='#d9c27a';c.lineWidth=3;lgStroke(c,done);}
    if(todo.length>1){c.setLineDash([6,8]);c.strokeStyle='#f0d060';c.lineWidth=2;lgStroke(c,todo);c.setLineDash([]);}
    const fp=lgPoint(j,j.prog),p=toScreen(fp[0],groundH(fp[0],fp[1])+60,fp[1]);if(p.z<=1){c.fillStyle='rgba(0,0,0,.75)';c.fillRect(p.x-38,p.y-16,76,16);c.fillStyle='#f0d060';c.font='bold 11px system-ui,sans-serif';c.textAlign='center';c.fillText('ROAD '+Math.round(100*j.prog/Math.max(1,j.len))+'%',p.x,p.y-4);}}
  // capturable road checkpoint rings & badges on every road section (view only)
  {const ps=lgRcPosts();for(const p of ps){if(!inView(p.mx,p.my,.2))continue;const q=D.rc&&D.rc[p.ei],cap=q&&q.p>0&&q.c>=0,own=lgRcOwner(p.ei),cls=lgTeamCls(own),col=lgRoadCol(LG_CLS[cls]);
    if(typeof ringOn==='function'){c.lineWidth=cap?2.2:1.5;c.setLineDash(cap?[]:[6,5]);ringOn(c,p.mx,p.my,55,cap?lgRoadCol(lgTeamCls(q.c)===0?'mine':'foe'):col,cls===0?'rgba(77,220,106,.08)':cls===1?'rgba(255,90,74,.10)':'rgba(201,206,210,.08)');c.setLineDash([]);}
    const sp=toScreen(p.x,p.h+34,p.y);if(sp.z>1)continue;
    if(cap){const cc=lgRoadCol(lgTeamCls(q.c)===0?'mine':'foe');c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.6)';c.beginPath();c.arc(sp.x,sp.y,14,0,6.2832);c.stroke();
      c.lineWidth=3;c.strokeStyle=cc;c.beginPath();c.arc(sp.x,sp.y,14,-1.5708,-1.5708+6.2832*Math.min(1,q.p));c.stroke();
      lgTag(c,p.x,p.y,54,'CAPTURING '+Math.round(100*Math.min(1,q.p))+'%',cc);}
    else if(cls!==0||lgWanted()){lgTag(c,p.x,p.y,36,cls===0?'⚑ ROAD HELD':cls===1?'⚑ ENEMY POST':'⚑ CAPTURE ROAD',col);}}}
  try{drawLogi2(c);}catch(e){}
  c.restore();}
function drawLogiMini(c,sx,sy){if(!G||!G.lg||!G.lgd)return;c.save();c.lineCap='round';
  lgDrawRoadsMini(c,sx,sy);
  try{drawLogiMini2(c,sx,sy);}catch(e){}
  c.restore();}
/* the one-line Battle banner at the top: what wins, and when each side's missile strike is ready */
function strikeSecs(T){let f;if(MODE==='client'&&G.sfd)f=G.sfd[T.id];else f=T._upl?100*T.charge/T.sup.charge:-1;if(f==null||f<0)return -1;return Math.max((1-f/100)*T.sup.charge,0);}
function battleBanner(){if(!G||!G.battle)return;if(typeof cqBanner==='function'){cqBanner();return;}}
function lgUiInit(){if(LGU.btn||typeof document==='undefined')return;const b=document.createElement('button');b.id='lgBtn';b.textContent='Supply lines (L)';b.title='Show or hide the supply lines on the ground: green = yours (units on them refill ammo), red = the enemy\'s, gray = nobody\'s, dashed = cut off by a crater, a blown bridge or a checkpoint. L key.';
  b.style.cssText='position:fixed;right:8px;bottom:222px;z-index:55;padding:5px 9px;font:600 12px system-ui,sans-serif;color:#e8f2e8;background:rgba(10,16,12,.86);border:1px solid #4a6a52;border-radius:6px;cursor:pointer;display:none';
  b.onclick=()=>lgToggle();document.body.appendChild(b);LGU.btn=b;}
function lgUiTick(){lgUiInit();if(G&&G.lgM&&!(G.sel||[]).some(u=>!u.dead&&u.team===ME&&(u.kind==='dozer'||u.kind==='airlift'))){G.lgM=null;lgHint();}
  if(G&&MODE==='client'&&G.lg&&G.lg.nS!=null&&performance.now()-(LGU.dt||0)>1000){LGU.dt=performance.now();const s0=G.lg.dsig;lgDyn();if(G.lg.dsig!==s0)try{lgCompute();}catch(e){}else if(G.lg.reach)try{const cs=lgCoverSig();if(cs!==G.lg.cvs){G.lg.cvs=cs;lgCover();}}catch(e){}}
  if(!LGU.btn)return;const show=!!(G&&G.lgd&&!G.sandbox&&!G.over);const d=show?'block':'none';if(LGU.btn.style.display!==d){LGU.btn.style.display=d;LGU.rt=0;}
  /* smoothaudit: the minimap's place is read twice a second, not every frame (each read forced the browser to lay out the page again after the HUD's DOM changes) */
  if(show){const nw=performance.now();if(nw-(LGU.rt||0)<500&&innerWidth===LGU.iw&&innerHeight===LGU.ih)return;LGU.rt=nw;LGU.iw=innerWidth;LGU.ih=innerHeight;const mmEl=document.getElementById('mm');if(mmEl){const r=mmEl.getBoundingClientRect();if(r.width){const y=Math.max(8,innerHeight-r.top+6);LGU.btn.style.bottom=y+'px';LGU.btn.style.right=Math.max(8,innerWidth-r.right)+'px';}}}}
/* ---------- LOGISTICS stage 5b-9 interface (orch/logistics3): engineer jobs, airlift, depot panel, bridges, ports ---------- */
const BRGRP=new WeakMap(),LGG={g:null,bv:-1,n:-1,pg:null,pn:-1,ps:[],rcG:null,rcN:-1,rcM:-1,rcV:-1,rcMe:-1,rcGrp:null,rcFlags:[],rcBeacons:[],rcMats:null,rcDry:[]};
function lgDepCut(e){return MODE==='client'?!!(G.lgDc&&G.lgDc.has(e.id)):!!e.lcut;}
function lgBlkd(e){return MODE==='client'?!!(G.lgPb&&G.lgPb.has(e.id)):!!e.blk;}
// midpoint roadside checkpoint positions for each static road section (cached per match; view only)
function lgRcPosts(){const L=G&&G.lg;if(!L||!L.E)return [];const n=L.n0||0;if(LGG.pg===G&&LGG.pn===n)return LGG.ps;
  LGG.pg=G;LGG.pn=n;const out=[],M=G.map;
  for(let i=0;i<n;i++){const e=L.E[i];if(!e||e.a===e.b||e.len<80)continue;const m=lgPoint(e,e.len/2),pr=lgProj(e,m[0],m[1]),a=pr.a,nx=-Math.sin(a),ny=Math.cos(a);
    let side=1,bx=m[0]+nx*38,by=m[1]+ny*38;if(M&&M.isWater&&M.isWater(bx,by)){side=-1;bx=m[0]-nx*38;by=m[1]-ny*38;}
    const water=!!(M&&M.isWater&&(M.isWater(m[0],m[1])||M.isWater(bx,by)));if(water){bx=m[0];by=m[1];}
    out.push({ei:i,mx:m[0],my:m[1],x:bx,y:by,a,side,h:groundH(bx,by),water});}
  LGG.ps=out;return out;}
// realistic military roadside checkpoints: PBR concrete & corrugated steel guardhouse, tinted windows, GLB sandbags/crates/barrels, striped barrier boom, waving cloth flag (merged via mergeKit)
function lgRcMats(){if(LGG.rcMats)return LGG.rcMats;const bm=typeof bkMat==='function';
  const mk=(k,c,r,ro,me)=>bm?bkMat(k,lin(c),r):new THREE.MeshStandardMaterial({color:lin(c),roughness:ro,metalness:me||0});
  const flagG=new THREE.PlaneGeometry(13.5,8,7,2),pa=flagG.attributes.position;
  for(let i=0;i<pa.count;i++){const x=pa.getX(i)+6.75,u=x/13.5;pa.setX(i,x);pa.setZ(i,Math.sin(u*Math.PI*2.4)*1.1*u);pa.setY(i,pa.getY(i)-u*u*.6);}
  flagG.computeVertexNormals();
  let neuT=null;if(typeof flagClothOverlay==='function'){const c=document.createElement('canvas');c.width=150;c.height=90;const x=c.getContext('2d');x.fillStyle='#cfd4d8';x.fillRect(0,0,150,90);x.fillStyle='#9aa3aa';x.fillRect(0,36,150,18);x.drawImage(flagClothOverlay(),0,0,150,90);neuT=new THREE.CanvasTexture(c);neuT.colorSpace=THREE.SRGBColorSpace;}
  return LGG.rcMats={conc:mk('concrete','#aba495',1.5,.94),wall:mk('plaster','#c2baa8',1.2,.9),tin:mk('tin','#50585e',2.2,.58,.4),
    steel:new THREE.MeshStandardMaterial({color:lin('#383f45'),roughness:.5,metalness:.55}),
    glass:new THREE.MeshStandardMaterial({color:lin('#1c2a34'),roughness:.14,metalness:.75}),
    red:new THREE.MeshStandardMaterial({color:lin('#c42e24'),roughness:.6}),
    white:new THREE.MeshStandardMaterial({color:lin('#e4e0d6'),roughness:.7}),
    yel:new THREE.MeshStandardMaterial({color:lin('#d8a62a'),roughness:.55}),
    flagG,neuT};}
function lgRcGfx(){const L=G&&G.lg;if(!L||typeof THREE==='undefined'||typeof WORLD==='undefined'||!WORLD)return;
  const n=L.n0||0,mr=(typeof MODELS!=='undefined'&&MODELS&&MODELS.ready)?1:0;
  if(LGG.rcG!==G||LGG.rcN!==n||LGG.rcM!==mr){LGG.rcG=G;LGG.rcN=n;LGG.rcM=mr;LGG.rcV=-1;
    if(LGG.rcGrp&&LGG.rcGrp.parent)LGG.rcGrp.parent.remove(LGG.rcGrp);
    LGG.rcGrp=null;LGG.rcFlags=[];LGG.rcBeacons=[];LGG.rcDry=[];
    const dry=lgRcPosts().filter(p=>!p.water);if(!dry.length)return;
    const M=lgRcMats(),grp=new THREE.Group(),hasProp=mr&&typeof propObj==='function';
    const box=(par,w,h,d,x,y,z,mat,rx,ry,rz,sh)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(ry)m.rotation.y=ry;if(rz)m.rotation.z=rz;if(sh){m.castShadow=true;m.receiveShadow=true;}par.add(m);return m;};
    const cyl=(par,rt,rb,h,s,x,y,z,mat,rx,rz)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,s),mat);m.position.set(x,y,z);if(rx)m.rotation.x=rx;if(rz)m.rotation.z=rz;m.castShadow=true;par.add(m);return m;};
    for(const p of dry){const u=new THREE.Group();u.position.set(p.x,p.h,p.y);u.rotation.y=-p.a+(p.side<0?Math.PI:0);
      // Concrete foundation pad with slope skirt + blast-wall curb
      box(u,24,4.2,20,0,-1.5,0,M.conc,0,0,0,1);
      // Guardhouse lower armored concrete bunker + corner pilasters + recessed dark observation windows
      box(u,12.5,5.2,10.5,0,3.2,1,M.conc,0,0,0,1);
      box(u,11.6,3.4,9.6,0,7.5,1,M.wall,0,0,0,1);
      box(u,12.0,2.5,9.9,0,7.7,1,M.glass,0,0,0,0);
      for(const sx of [-5.9,5.9])for(const sz of [-3.9,5.9])box(u,1.1,9.8,1.1,sx,5.5,sz,M.conc,0,0,0,1);
      // Sloped corrugated metal overhang canopy + eaves + roof AC box + whip radio antenna
      box(u,17.2,1.1,14.8,0,10.9,1,M.tin,.11,0,0,1);
      box(u,17.6,.7,15.2,0,10.3,1,M.steel,.11,0,0,0);
      box(u,3.4,2.1,2.8,-4.2,12.2,2.6,M.steel,0,0,0,1);
      cyl(u,.12,.18,12,5,-5.4,17,3.2,M.steel,0,0);
      // Hinged red-and-white striped checkpoint barrier gate beside the road lane (angled up so traffic passes)
      box(u,2.8,5.2,2.8,-9.2,3.2,-7.2,M.yel,0,0,0,1);
      box(u,3.2,.8,3.2,-9.2,6.0,-7.2,M.steel,0,0,0,0);
      const arm=new THREE.Group();arm.position.set(-9.2,5.0,-7.2);arm.rotation.z=.58;arm.rotation.y=Math.PI/2;
      for(let s=0;s<6;s++)box(arm,3.4,.65,.55,1.7+s*3.4,0,0,s%2?M.white:M.red,0,0,0,1);
      u.add(arm);
      // Jersey concrete barriers flanking the road edge
      for(const bx of [-5.5,5.5]){box(u,7.5,2.8,2.2,bx,2.0,-8.5,M.conc,0,0,0,1);box(u,7.5,1.2,1.0,bx,3.8,-8.5,M.conc,0,0,0,1);}
      // Real sculpted GLB sandbags, crates & barrels around the post
      if(hasProp){propObj('sandbag',0,-9.2,0,u);propObj('sandbag',9.5,-3.2,Math.PI/2,u);propObj('sandbag',9.5,4.2,Math.PI/2,u);
        propObj('crate',-9.2,4.5,.25,u);propObj('barrel',8.8,7.2,0,u);propObj('barrel',6.2,8.2,0,u);}
      // Tall steel flagpole + waving cloth flag + glowing roof status beacon (kept unmerged for live team color/flag swap)
      cyl(u,.32,.52,27,7,8.8,14.0,0,M.steel,0,0);
      const fm=new THREE.MeshStandardMaterial({color:0xffffff,map:M.neuT,roughness:.75,side:THREE.DoubleSide});
      const fl=new THREE.Mesh(M.flagG,fm);fl.name='flag';fl.userData.noMerge=true;fl.position.set(8.8,23.2,0);u.add(fl);
      const bm=new THREE.MeshBasicMaterial({color:0xffffff});
      const bc=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.3,1.5,10),bm);bc.name='beacon';bc.userData.noMerge=true;bc.position.set(4.5,12.2,-1.5);u.add(bc);
      grp.add(u);LGG.rcFlags.push(fl);LGG.rcBeacons.push(bc);}
    if(typeof mergeKit==='function')try{mergeKit(grp);}catch(e){}
    WORLD.add(grp);LGG.rcGrp=grp;LGG.rcDry=dry;}
  const v=(G.lgv|0);if(!LGG.rcFlags.length||!LGG.rcDry.length||(LGG.rcV===v&&LGG.rcMe===ME))return;LGG.rcV=v;LGG.rcMe=ME;
  const M=lgRcMats();
  for(let i=0;i<LGG.rcDry.length;i++){const o=lgRcOwner(LGG.rcDry[i].ei),col=lgRoadCol(LG_CLS[lgTeamCls(o)]);
    const fl=LGG.rcFlags[i],bc=LGG.rcBeacons[i];
    if(bc)bc.material.color.set(col);
    if(fl){const T=o>=0&&G.teams[o];const tex=T&&typeof flagTex==='function'?flagTex(T.fac):M.neuT;
      if(fl.material.map!==tex){fl.material.map=tex;fl.material.needsUpdate=true;}
      fl.material.color.set(T?'#ffffff':col);}}}
// 3D: hide the deck of a blown bridge (the piers stay standing), build / show pontoon bridges
function lgPontMesh(b){const g=new THREE.Group();g.position.set(b.x,0,b.y);g.rotation.y=-Math.atan2(b.n[1],b.n[0]);const L=b.h*2+30;
  const fm=new THREE.MeshStandardMaterial({color:lin('#3d4430'),roughness:.8}),dm=new THREE.MeshStandardMaterial({color:lin('#6b5d48'),roughness:.95});
  const fg=new THREE.BoxGeometry(10,5,52);for(let s=-L/2+6;s<L/2;s+=13){const f=new THREE.Mesh(fg,fm);f.position.set(s,WL+2,0);f.castShadow=true;g.add(f);}
  const dm2=new THREE.MeshStandardMaterial({color:lin('#57503f'),roughness:.95}),sg=new THREE.BoxGeometry(12.2,1.4,44);let k=0;for(let s=-L/2+6.5;s<L/2;s+=13,k++){const d=new THREE.Mesh(sg,k%2?dm:dm2);d.position.set(s,4,0);d.castShadow=d.receiveShadow=true;g.add(d);}
  for(const z of [-11,11]){const tr=new THREE.Mesh(new THREE.BoxGeometry(L,.3,7),dm2);tr.position.set(0,4.85,z);g.add(tr);}
  for(const z of [-23,23]){const r=new THREE.Mesh(new THREE.BoxGeometry(L,.8,.8),fm);r.position.set(0,6.6,z);g.add(r);for(let s=-L/2+4;s<L/2;s+=26){const p=new THREE.Mesh(new THREE.BoxGeometry(.8,3,.8),fm);p.position.set(s,5.2,z);g.add(p);}}
  return g;}
function lgGfx(){const D=G.lgd,B=G.map&&G.map.bridges;if(!D||!B||typeof THREE==='undefined'||typeof WORLD==='undefined'||!WORLD)return;lgRcGfx();if(LGG.g===G&&LGG.bv===D.bv&&LGG.n===B.length)return;LGG.g=G;LGG.bv=D.bv;LGG.n=B.length;
  for(const b of B){let grp=BRGRP.get(b);if(!grp&&b.pont){try{grp=lgPontMesh(b);BRGRP.set(b,grp);WORLD.add(grp);}catch(e){}}if(!grp)continue;
    if(b.pont){grp.visible=!b.dead;continue;}for(const c of grp.children)if(c.position.y>-5)c.visible=!b.dead;}}
function lgTag(c,x,y,h,txt,col,bg){const p=toScreen(x,groundH(x,y)+h,y);if(p.z>1)return;c.font='bold 11px system-ui,sans-serif';c.textAlign='center';const w=c.measureText(txt).width+12;c.fillStyle=bg||'rgba(0,0,0,.78)';c.fillRect(p.x-w/2,p.y-12,w,16);c.fillStyle=col;c.fillText(txt,p.x,p.y);}
function drawLogi2(c){const D=G.lgd,B=G.map.bridges||[];if(!D.mn)return;lgGfx();
  for(const m of D.mn)if(ally(m.team,ME)&&inView(m.x,m.y,.1)){const p=toScreen(m.x,groundH(m.x,m.y)+2,m.y);if(p.z>1)continue;c.fillStyle='rgba(0,0,0,.7)';c.beginPath();c.moveTo(p.x,p.y-8);c.lineTo(p.x+8,p.y);c.lineTo(p.x,p.y+8);c.lineTo(p.x-8,p.y);c.fill();c.fillStyle='#ffb04a';c.beginPath();c.moveTo(p.x,p.y-5);c.lineTo(p.x+5,p.y);c.lineTo(p.x,p.y+5);c.lineTo(p.x-5,p.y);c.fill();if(lgWanted())lgTag(c,m.x,m.y,26,'MINE','#ffb04a');}
  for(const q of D.ck)if(inView(q.x,q.y,.1))lgTag(c,q.x,q.y,46,'CHECKPOINT',ally(q.team,ME)?'#7ee88f':'#ff6a55');
  for(let i=0;i<B.length;i++){const b=B[i],s=D.bd[i];if(!inView(b.x,b.y,.2))continue;
    if(b.dead)lgTag(c,b.x,b.y,30,b.pont?'PONTOON DESTROYED':'BRIDGE DOWN','#ff6a55');
    else if(s&&s.ch){const left=Math.max(0,Math.ceil(s.ch.t-G.t)),fl=(G.t*3|0)%2;lgTag(c,s.ch.x,s.ch.y,40,'CHARGES '+left+'s',fl?'#fff':'#ff6a55',fl?'rgba(160,20,10,.85)':'rgba(0,0,0,.8)');}
    else if(b.pont&&lgWanted())lgTag(c,b.x,b.y,24,'PONTOON',ally(b.team,ME)?'#d9c27a':'#ff9a7a');}
  for(const e of G.ents){if(e.dead||!e.isB||(e.kind!=='depot'&&e.kind!=='shipyard')||!inView(e.x,e.y,.1))continue;const mine=ally(e.team,ME);
    if(e.kind==='shipyard'){if(lgBlkd(e))lgTag(c,e.x,e.y,70,'BLOCKADED',mine?'#ff6a55':'#ffd27a');else if(mine&&lgWanted())lgTag(c,e.x,e.y,70,'PORT · SUPPLY','#7ee88f');continue;}
    if(!mine||e.built<1)continue;if(lgDepCut(e))lgTag(c,e.x,e.y,64,'CUT OFF','#ff6a55');else if(lgWanted())lgTag(c,e.x,e.y,64,'ON NETWORK','#7ee88f');}
  if(MODE!=='client')for(const u of G.ents)if(u.alq&&!u.dead&&ally(u.team,ME)&&inView(u.x,u.y,.1))lgTag(c,u.x,u.y,unitH(u)+30,'AIRLIFT','#7ee88f');}
function drawLogiMini2(c,sx,sy){const D=G.lgd,B=G.map.bridges||[];if(!D.mn)return;
  for(const p of lgRcPosts()){const x=p.mx*sx,y=p.my*sy;c.fillStyle='rgba(0,0,0,.8)';c.fillRect(x-2.6,y-2.6,5.2,5.2);c.fillStyle=lgRoadCol(LG_CLS[lgTeamCls(lgRcOwner(p.ei))]);c.fillRect(x-1.7,y-1.7,3.4,3.4);}
  for(const b of B)if(b.dead){c.strokeStyle='#ff4a3a';c.lineWidth=2;const x=b.x*sx,y=b.y*sy;c.beginPath();c.moveTo(x-4,y-4);c.lineTo(x+4,y+4);c.moveTo(x+4,y-4);c.lineTo(x-4,y+4);c.stroke();}
  for(const q of D.ck){c.fillStyle=ally(q.team,ME)?'#7ee88f':'#ff6a55';c.fillRect(q.x*sx-2,q.y*sy-2,4,4);}
  for(const m of D.mn)if(ally(m.team,ME)){c.fillStyle='#ffb04a';c.fillRect(m.x*sx-1.5,m.y*sy-1.5,3,3);}
  for(const e of G.ents)if(!e.dead&&e.isB&&e.kind==='shipyard'&&lgBlkd(e)){c.strokeStyle='#ff4a3a';c.lineWidth=1.5;c.beginPath();c.arc(e.x*sx,e.y*sy,6,0,7);c.stroke();}}
// command bar buttons + one-click targeting (left-click picks the spot, right-click cancels)
function lgMode(k){G.lgM=G.lgM===k?null:k;G.wallM=null;G.wallP=null;G.amove=false;G.defm=false;G.place=null;G.aim=null;try{sfxUI(560);}catch(e){}updateUI();}
const LG_HINT={mine:'Mine a road: right-click a spot on a road',ckpt:'Checkpoint: right-click a spot on a road',demo:'Blow a bridge: right-click the bridge',fixb:'Rebuild a bridge: right-click the blown bridge',pont:'Pontoon bridge: right-click on a narrow river',alift:'Airlift: right-click one of your Supply Depots'};
function lgHint(){const h=typeof wallHintEl==='function'?wallHintEl():null;if(!h)return;if(G&&G.lgM){h.hidden=false;h.textContent=LG_HINT[G.lgM]+' · left-click or Esc cancels';}else if(!G||!G.wallM)h.hidden=true;}
function lgRow(el,s){if(!G||G.sandbox||!G.lgd)return;const own=s.filter(u=>u.team===ME&&!u.dead);
  const doz=own.filter(u=>!u.isB&&u.kind==='dozer'),hel=own.filter(u=>!u.isB&&u.kind==='airlift'),dep=own.length===1&&own[0].isB&&(own[0].kind==='depot'||own[0].kind==='shipyard')&&!(own[0].built<1)?own[0]:null;
  if(G.lgM&&!(G.lgM==='alift'?hel.length:doz.length))G.lgM=null;lgHint();if(!doz.length&&!hel.length&&!dep)return;
  const r=document.createElement('div');r.className='cmdrow lgr';el.append(r);   /* placed in the one order dock by ordDock() (08-ui) */
  const mk=(t,ti,fn,on)=>{const b=document.createElement('button');b.textContent=t;b.title=ti;b.onclick=fn;if(on)b.classList.add('on');r.append(b);return b;};
  if(doz.length){mk('✹ Mine road',`Lay a hidden mine on a road ($${LGC.mine}): the first enemy vehicle over it is hit. Enemy engineers can clear it. Up to ${LG_MINE_MAX}.`,()=>lgMode('mine'),G.lgM==='mine');
    mk('⛔ Checkpoint',`Set up a checkpoint on a road ($${LGC.ckpt}): enemy supply lines can't use that road while it stands. Up to ${LG_CK_MAX}.`,()=>lgMode('ckpt'),G.lgM==='ckpt');
    mk('💥 Blow bridge',`Rig a bridge with charges ($${LGC.demo}): it blows ${LG_CHG} s later. Enemy infantry or engineers on the charges can clear them.`,()=>lgMode('demo'),G.lgM==='demo');
    mk('🌉 Rebuild',`Rebuild a blown bridge ($${LGC.fixb}, ${LGT.fixb} s of work).`,()=>lgMode('fixb'),G.lgM==='fixb');
    mk('≋ Pontoon',`Lay a pontoon bridge across a narrow river ($${LGC.pont}, ${LGT.pont} s). Up to ${LG_PONT_MAX}.`,()=>lgMode('pont'),G.lgM==='pont');}
  if(hel.length)mk('📦 Airlift supplies',`Fly supplies to one of your Supply Depots ($${LG_AIRC} on delivery): troops there refill, and a cut-off depot counts as supplied for 2 minutes.`,()=>lgMode('alift'),G.lgM==='alift');
  if(dep){const st=dep.kind==='shipyard'?(lgBlkd(dep)?'BLOCKADED - break it with warships':'Port: supply lines run from here'):lgDepCut(dep)?'CUT OFF - build a road to it':'On the supply network';
    const sp=document.createElement('span');sp.style.cssText='font:600 12px system-ui,sans-serif;align-self:center;padding:0 6px;color:'+(/CUT|BLOCK/.test(st)?'#ff8a75':'#9fe8a8');sp.textContent=st;r.append(sp);
    if(dep.kind==='depot')mk('⚑ Rally here','New units from your barracks and factories gather at this depot.',()=>{doAct({t:'rally',x:dep.x,y:dep.y});try{mark({x:dep.x,y:dep.y,r:22,t:0,d:.8,c:0x7ee88f});sfxUI(560);}catch(e){}});
    mk('🛣 Road to here','Build a road from your network to this '+(dep.kind==='depot'?'depot':'port')+' (selected or nearest Construction Vehicle).',()=>{doAct({t:'lg',k:'droad',tid:dep.id,ids:[]});try{sfxUI(560);}catch(e){}});}}
function lgPointer(e){if(!G||G.over||!G.lgM)return;if(e.button===1)return;if(e.button===0){e.stopImmediatePropagation();e.preventDefault();G.lgM=null;updateUI();return;}e.stopImmediatePropagation();e.preventDefault();   /* road jobs: RIGHT-click does it, left-click cancels (Abdullah 2026-11-15 00:26 "Make road jobs and launch right click") */   /* road jobs: left-click does it, right-click cancels (Abdullah 2026-11-14 21:17 specials with left-click) */e.stopImmediatePropagation();e.preventDefault();
  mpos(e);const w=screenToWorld(mouse.x,mouse.y);if(!w)return;const k=G.lgM;
  if(k==='alift'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&u.kind==='airlift'&&!u.dead).map(u=>u.id);let tid=0,ti=-1,bd=1e9;
    for(const b of G.ents)if(b.isB&&!b.dead&&b.team===ME&&b.kind==='depot'){const d=Math.hypot(b.x-w.x,b.y-w.y);if(d<130&&d<bd){bd=d;tid=b.id;}}
    if(!tid&&ti<0){try{sfxUI(220);}catch(err){}return;}doAct({t:'lg',k,ids,tid,ti:Math.max(0,ti)});}
  else{const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&u.kind==='dozer'&&!u.dead).map(u=>u.id);doAct({t:'lg',k,ids,x:w.x,y:w.y});}
  try{speak(1);mark({x:w.x,y:w.y,r:14,t:0,d:.7,c:0xd9b97a});}catch(err){}G.lgM=null;updateUI();}
if(typeof cv!=='undefined'&&cv){cv.addEventListener('pointerdown',lgPointer,true);cv.addEventListener('contextmenu',e=>{if(G&&G.lgM)e.preventDefault();});}

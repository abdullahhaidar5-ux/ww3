/* ---------- SUPPLY LINES interface (Battle): GPU terrain lens (L), 3D roadside outposts, flow chevrons, cut causes ---------- */
const LGU={on:false,btn:null,rs:null,rk:'',hov:-1};
function lgToggle(){LGU.on=!LGU.on;lgBtnSync();if(typeof hudTick==='function')try{hudTick(true);}catch(_){}}
function lgBtnSync(){if(LGU.btn){LGU.btn.className=LGU.on?'on':'';}const hs=typeof document!=='undefined'&&document.getElementById('hudS');if(hs)hs.classList.toggle('on',!!LGU.on);}
function lgWanted(){return LGU.on||(typeof supplyWanted==='function'&&supplyWanted());}
function lgStroke(c,pts){let on=false;c.beginPath();for(const p of pts){const q=toScreen(p[0],groundH(p[0],p[1])+3,p[1]);if(q.z>1){on=false;continue;}if(!on){c.moveTo(q.x,q.y);on=true;}else c.lineTo(q.x,q.y);}c.stroke();}
function lgDensify(pts,step){const o=[pts[0]];for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=Math.hypot(b[0]-a[0],b[1]-a[1]),k=Math.max(1,Math.ceil(L/step));for(let j=1;j<=k;j++)o.push([a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k]);}return o;}
const LG_COL={mine:'#4ddc6a',cut:'#f0b840',foe:'#ff5a4a',neu:'#c9ced2'},LG_CLS=['mine','foe','neu'];
function lgRoadCol(k){if(typeof SET!=='undefined'&&SET.cb&&typeof ID_CB!=='undefined')return k==='mine'?ID_CB[6]:k==='foe'?ID_CB[3]:k==='cut'?'#e69f00':LG_COL.neu;return LG_COL[k]||LG_COL.neu;}
function lgTeamCls(o){return o==null||o<0||o>=G.teams.length?2:(!G.teams[o].reb&&ally(o,ME))?0:1;}
// who supplies road edge i at distance s along it: 0 mine/ally, 1 enemy, 2 nobody; dash = cut off or isolated
function lgSegCls(i,s,L0){const C=G.lg.cov;if(!C)return [2,0];const inn=(V,x)=>V.some(q=>x>=q[0]-1&&x<=q[1]+1);let foe=null,fd=null;
  for(let k=0;k<C.length;k++){const c=C[k]&&C[k][i];if(!c||G.teams[k].reb)continue;const on=inn(c.v,s),dd=!on&&inn(c.d,s);if(!on&&!dd)continue;if(ally(k,ME)){if(on)return [0,c.iso?1:0];fd=fd||[0,1];}else if(on)foe=foe||[1,0];else fd=fd||[1,1];}
  return foe||fd||[2,0];}
function lgRoadSets(){const L=G.lg,D=G.lgd;if(!L||!D||!L.cov)return null;
  const key=(G.lgv|0)+'|'+L.E.length+'|'+ME;if(LGU.rs&&LGU.rk===key)return LGU.rs;
  const S=[[],[],[],[],[],[]];
  L.E.forEach((e,i)=>{const P=e.pts,cm=e.cum;let cur=null,ck=-1;
    for(let j=1;j<P.length;j++){const a=P[j-1],b=P[j],[cl,dash]=lgSegCls(i,(cm[j-1]+cm[j])/2,e.len),k=cl*2+dash;
      if(k!==ck){cur={p:[a],bb:[a[0],a[1],a[0],a[1]],ei:i};S[k].push(cur);ck=k;}
      cur.p.push(b);const q=cur.bb;q[0]=Math.min(q[0],b[0]);q[1]=Math.min(q[1],b[1]);q[2]=Math.max(q[2],b[0]);q[3]=Math.max(q[3],b[1]);}});
  const dots=[];for(const n of L.N){if(!(n.e||n.b>=0))continue;const o=n.e?n.tm:n.b;dots.push([n.x,n.y,lgTeamCls(o)]);}
  LGU.rs={S,dots};LGU.rk=key;return LGU.rs;}
function lgSeen(x,y){if(!G||!G.teams||!G.teams[ME])return true;
  if((typeof RP!=='undefined'&&RP.on&&!RP.fog)||(typeof NET!=='undefined'&&NET.spec&&NET.specAll))return true;
  const D=Math.hypot(MAPW,MAPH);for(const r of (G.teams[ME].reveals||[]))if(r.r>=D&&r.t>0)return true;
  for(const r of (G.teams[ME].reveals||[]))if(Math.hypot(r.x-x,r.y-y)<r.r)return true;
  if(typeof _fogHs!=='undefined'&&_fogHs.length){for(let i=0;i<_fogHs.length;i+=3){const dx=_fogHs[i]-x,dy=_fogHs[i+1]-y,r=_fogHs[i+2];if(dx*dx+dy*dy<r*r)return true;}return false;}
  for(const e of G.ents)if(!e.dead&&ally(e.team,ME)&&Math.hypot(e.x-x,e.y-y)<420)return true;
  return false;}
function lgDrawRoadsMini(c,sx,sy){const R=lgRoadSets();if(!R)return;c.lineCap='round';c.lineJoin='round';
  for(let k=0;k<6;k++){if(!R.S[k].length)continue;c.strokeStyle=k===1?lgRoadCol('cut'):lgRoadCol(LG_CLS[k>>1]);c.lineWidth=k>>1===2?1:k===0?1.8:1.4;c.setLineDash(k&1?[3,3]:[]);c.beginPath();for(const pl of R.S[k])pl.p.forEach((p,i)=>i?c.lineTo(p[0]*sx,p[1]*sy):c.moveTo(p[0]*sx,p[1]*sy));c.stroke();}
  c.setLineDash([]);for(const d of R.dots){c.fillStyle=lgRoadCol(LG_CLS[d[2]]);c.beginPath();c.arc(d[0]*sx,d[1]*sy,2.4,0,7);c.fill();}}
// GPU terrain-draped merged supply zone updater (called from drawSupplyTowns / drawLogiWorld)
function supTexSync(dt,wanted){if(typeof SUP_CV==='undefined'||!SUP_CV||typeof SUP_TEX==='undefined'||!SUP_TEX||!G||!G.lg)return;
  const tg=wanted?1:0;SUPU.a.value+=(tg-SUPU.a.value)*Math.min(1,(dt||.016)*7);SUPU.t.value=performance.now()/1000;
  SUPU.cb.value=(typeof SET!=='undefined'&&SET.cb)?1:0;
  if(SUPU.a.value<=.005&&tg<=0)return;
  const now=performance.now();if(now-SUPU.at<180&&SUPU.sig)return;SUPU.at=now;
  let trSig='';for(const e of G.ents)if(!e.dead&&!e.isB&&e.kind==='ammot'&&ally(e.team,ME)&&(e.am==null||e.am>0))trSig+=e.id+':'+(e.x/20|0)+','+(e.y/20|0)+';';
  const sig=(G.lgv|0)+'|'+ME+'|'+(LGU.on?1:0)+'|'+trSig;if(sig===SUPU.sig)return;SUPU.sig=sig;
  const x=SUP_CV.getContext('2d'),W=256,H=256,sx=W/MAPW,sy=H/MAPH;
  x.globalCompositeOperation='source-over';x.fillStyle='#000';x.fillRect(0,0,W,H);
  x.globalCompositeOperation='lighten';
  const radFill=(wx,wy,r,cCore,cMid)=>{const px=wx*sx,py=wy*sy,pr=Math.max(4,r*sx),g=x.createRadialGradient(px,py,pr*.72,px,py,pr);
    g.addColorStop(0,cCore);g.addColorStop(.55,cMid);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,pr,0,7);x.fill();};
  for(const e of G.ents){if(e.dead||e.inTun||!ally(e.team,ME))continue;
    if(e.isB){if(e.built<1||(typeof SUP_NOB!=='undefined'&&SUP_NOB.includes(e.kind)))continue;
      const cut=e.kind==='depot'&&lgDepCut(e);const r=e.kind==='hq'?380:e.kind==='depot'?320*(cut?.5:1):170;
      radFill(e.x,e.y,r,cut?'#00ff00':'#ff0000',cut?'#008000':'#800000');}
    else if(e.kind==='ammot'&&(e.am==null||e.am>0)){radFill(e.x,e.y,typeof AMMOT_R!=='undefined'?AMMOT_R:170,'#ff0000','#800000');}}
  for(const o of G.oil||[])if(!o.dead&&o.owner>=0&&ally(o.owner,ME))radFill(o.x,o.y,o.tb==='ammo'?340:170,'#ff0000','#800000');
  const R=lgRoadSets();if(R){const rw=Math.max(3,(typeof LG_ROADW!=='undefined'?LG_ROADW:120)*sx);x.lineCap='round';x.lineJoin='round';
    const strokeArr=(arr,cLo,cHi)=>{if(!arr.length)return;x.strokeStyle=cLo;x.lineWidth=rw*2.15;x.beginPath();for(const pl of arr)pl.p.forEach((p,i)=>i?x.lineTo(p[0]*sx,p[1]*sy):x.moveTo(p[0]*sx,p[1]*sy));x.stroke();
      x.strokeStyle=cHi;x.lineWidth=rw*1.45;x.beginPath();for(const pl of arr)pl.p.forEach((p,i)=>i?x.lineTo(p[0]*sx,p[1]*sy):x.moveTo(p[0]*sx,p[1]*sy));x.stroke();};
    strokeArr(R.S[0],'#680000','#ff0000');
    strokeArr(R.S[1],'#006800','#00ff00');
    if(LGU.on){strokeArr(R.S[2],'#000068','#0000ff');strokeArr(R.S[3],'#000048','#0000b8');}}
  SUP_TEX.needsUpdate=true;}
function lgDrawChev(c,pts,col,phase,step){let acc=0,next=phase%step;for(let i=1;i<pts.length;i++){const ax=pts[i-1][0],ay=pts[i-1][1],bx=pts[i][0],by=pts[i][1],L=Math.hypot(bx-ax,by-ay);if(L<1e-3)continue;
  while(next<=acc+L){const f=(next-acc)/L,x=ax+(bx-ax)*f,y=ay+(by-ay)*f,p=toScreen(x,groundH(x,y)+4,y);if(p.z<=1&&p.x>=-20&&p.y>=-20&&p.x<=VW+20&&p.y<=VH+20){
    const p2=toScreen(x+(bx-ax)/L*18,groundH(x,y)+4,y+(by-ay)/L*18);if(p2.z<=1){const a=Math.atan2(p2.y-p.y,p2.x-p.x);
      c.save();c.translate(p.x,p.y);c.rotate(a);c.strokeStyle=col;c.lineWidth=2;c.beginPath();c.moveTo(-4,-4);c.lineTo(3,0);c.lineTo(-4,4);c.stroke();c.restore();}}
    next+=step;}acc+=L;}}
function lgDrawRoadsWorld(c){const R=lgRoadSets();if(!R)return;const ph=(performance.now()/1000)*55;
  for(let k=0;k<6;k++){const isCut=k===1,col=isCut?lgRoadCol('cut'):lgRoadCol(LG_CLS[k>>1]),dash=k&1?[10,8]:[];
    for(const pl of R.S[k]){const b=pl.bb,p=pl.p;if(!inView((b[0]+b[2])/2,(b[1]+b[3])/2,.9)&&!inView(p[0][0],p[0][1],.4)&&!inView(p[p.length-1][0],p[p.length-1][1],.4))continue;
      const P=lgDensify(p,140);if(k===0){c.setLineDash([]);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=3.6;lgStroke(c,P);c.strokeStyle='rgba(77,220,106,.55)';c.lineWidth=2.2;lgStroke(c,P);lgDrawChev(c,P,'rgba(175,255,195,.85)',ph,160);continue;}
      if(k===1){c.setLineDash([8,8]);c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=4;lgStroke(c,P);c.strokeStyle=col;c.lineWidth=2.2;lgStroke(c,P);c.setLineDash([]);continue;}
      if(!LGU.on&&k>1)continue;c.setLineDash([]);c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=3.5;lgStroke(c,P);c.setLineDash(dash);c.strokeStyle=col;c.lineWidth=1.8;lgStroke(c,P);}}
  c.setLineDash([]);
  // junction boundary ticks so players see exact road section splits
  if(LGU.on){const L=G.lg;if(L&&L.N)for(const nd of L.N){if(!inView(nd.x,nd.y,.15)||!lgSeen(nd.x,nd.y))continue;const q=toScreen(nd.x,groundH(nd.x,nd.y)+4,nd.y);if(q.z>1)continue;
    c.fillStyle=nd.b>=0||nd.e?lgRoadCol(LG_CLS[lgTeamCls(nd.e?nd.tm:nd.b)]):'rgba(220,228,232,.75)';c.strokeStyle='rgba(0,0,0,.7)';c.lineWidth=1.5;c.beginPath();c.arc(q.x,q.y,nd.b>=0||nd.e?5:3.2,0,7);c.fill();c.stroke();}}}
function drawLogiWorld(c){if(!G||!G.lg||!G.lgd||G.over)return;
  lgUiTick();battleBanner();
  if(G.roadV!==G.roadVS){G.roadVS=G.roadV;try{roadTexRefresh();}catch(e){}}
  const L=G.lg,D=G.lgd,me=G.teams[ME];if(!me)return;c.save();c.lineCap='round';c.lineJoin='round';
  const ps=lgRcPosts();
  // detect hovered road post (only when mouse is on battlefield)
  let hov=-1;if(typeof mouse!=='undefined'&&mouse.in&&!G.place&&!G.aim){let bd=38;for(const p of ps){if(!inView(p.mx,p.my,.2))continue;const sp=toScreen(p.mx,p.h+8,p.my);if(sp.z>1)continue;const d=Math.hypot(mouse.x-sp.x,mouse.y-sp.y);if(d<bd){bd=d;hov=p.ei;}}}
  LGU.hov=hov;
  if(lgWanted())lgDrawRoadsWorld(c);
  // craters
  for(const k in D.cr){const q=D.cr[k];if(q.t<=G.t||!inView(q.x,q.y,.1))continue;const p=toScreen(q.x,groundH(q.x,q.y)+20,q.y);if(p.z>1)continue;
    lgTag(c,q.x,q.y,30,'✕ CRATER '+Math.ceil(q.t-G.t)+'s','#ff7a68','rgba(28,8,6,.86)');}
  // cut-cause badges along friendly lines (roadblocks, rubble, enemy blocks, ambushes)
  if(lgWanted()&&L.cutPts&&L.cutPts[ME])for(const q of L.cutPts[ME]){if(q.why==='CRATER'||q.why==='BRIDGE DOWN'||!inView(q.x,q.y,.15)||!lgSeen(q.x,q.y))continue;
    lgTag(c,q.x,q.y,34,'✕ '+q.why,'#ffb84a','rgba(28,18,6,.86)');}
  // roads under construction: finished part solid, the rest dashed
  for(const j of D.job){if(j.team!==ME&&!ally(j.team,ME))continue;const P=lgDensify(j.pts,100);let acc=0,done=[],todo=[];P.forEach((p,i)=>{if(i)acc+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);(acc<=j.prog?done:todo).push(p);});if(done.length&&todo.length)todo.unshift(done[done.length-1]);
    c.setLineDash([]);if(done.length>1){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=6;lgStroke(c,done);c.strokeStyle='#d9c27a';c.lineWidth=3;lgStroke(c,done);}
    if(todo.length>1){c.setLineDash([6,8]);c.strokeStyle='#f0d060';c.lineWidth=2;lgStroke(c,todo);c.setLineDash([]);}
    const fp=lgPoint(j,j.prog);lgTag(c,fp[0],fp[1],56,'ROAD '+Math.round(100*j.prog/Math.max(1,j.len))+'%','#f0d060');}
  // highlight whole road section when hovered, capturing, contested, or newly captured ripple
  const now=performance.now();
  for(const p of ps){const q=D.rc&&D.rc[p.ei],cap=q&&q.p>0&&q.c>=0,ct=!!(q&&q.ct),ripT=LGG.rip&&LGG.rip[p.ei],rip=ripT&&(now-ripT<1600);
    if(!(hov===p.ei||cap||ct||rip))continue;
    const e=L.E[p.ei];if(!e||!inView(p.mx,p.my,.7))continue;
    const seen=lgSeen(p.mx,p.my)||ally(lgRcOwner(p.ei),ME);if(!seen)continue;
    const pu=.55+.45*Math.sin(now/180),sc=ct?'rgba(245,180,55,'+(.45+.35*pu)+')':rip?'rgba(105,245,145,'+(1-(now-ripT)/1600)*.85+')':cap?(lgTeamCls(q.c)===0?'rgba(85,235,120,'+(.45+.3*pu)+')':'rgba(255,95,75,'+(.45+.3*pu)+')'):'rgba(255,230,130,.52)';
    const P=lgDensify(e.pts,140);c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=9;lgStroke(c,P);c.strokeStyle=sc;c.lineWidth=4.5;lgStroke(c,P);}
  // roadside outpost HUD: clean progress arc / contested lock / hover info (NO permanent text wall)
  for(const p of ps){if(!inView(p.mx,p.my,.2))continue;const own=lgRcOwner(p.ei),mine=own>=0&&ally(own,ME);
    const q=D.rc&&D.rc[p.ei],cap=q&&q.p>0&&q.c>=0,ct=!!(q&&q.ct);
    if(!mine&&!lgSeen(p.mx,p.my))continue;
    const cls=lgTeamCls(own),col=lgRoadCol(LG_CLS[cls]),isHov=hov===p.ei;
    if((cap||ct||isHov||LGU.on)&&typeof ringOn==='function'){
      c.lineWidth=cap||ct?2.2:1.4;c.setLineDash(cap||ct?[]:[6,5]);
      const rc=ct?'#f0b840':cap?lgRoadCol(lgTeamCls(q.c)===0?'mine':'foe'):col;
      ringOn(c,p.mx,p.my,55,rc,ct?'rgba(240,184,64,.10)':cls===0?'rgba(77,220,106,.06)':cls===1?'rgba(255,90,74,.08)':'rgba(201,206,210,.06)');c.setLineDash([]);}
    const sp=toScreen(p.x,p.h+34,p.y);if(sp.z>1)continue;
    if(ct){lgTag(c,p.x,p.y,44,'⚔ CONTESTED','#f5c04a','rgba(28,20,6,.86)');}
    else if(cap){const cc=lgRoadCol(lgTeamCls(q.c)===0?'mine':'foe');c.lineWidth=5;c.strokeStyle='rgba(0,0,0,.65)';c.beginPath();c.arc(sp.x,sp.y,14,0,6.2832);c.stroke();
      c.lineWidth=3;c.strokeStyle=cc;c.beginPath();c.arc(sp.x,sp.y,14,-1.5708,-1.5708+6.2832*Math.min(1,q.p));c.stroke();
      lgTag(c,p.x,p.y,54,'CAPTURING '+Math.round(100*Math.min(1,q.p))+'%',cc);}
    else if(isHov){const iso=mine&&L.cov&&L.cov[ME]&&L.cov[ME][p.ei]&&L.cov[ME][p.ei].iso;
      const lb=cls===0?(iso?'CUT OFF · LOCAL SUPPLY':'✓ SUPPLY ROAD'):cls===1?'⚑ ENEMY ROAD · CAPTURE':'⚑ CAPTURE ROAD';
      lgTag(c,p.x,p.y,42,lb,iso?'#f0b840':col);}}
  try{drawLogi2(c);}catch(e){}
  c.restore();}
function drawLogiMini(c,sx,sy){if(!G||!G.lg||!G.lgd)return;c.save();c.lineCap='round';
  lgDrawRoadsMini(c,sx,sy);
  try{drawLogiMini2(c,sx,sy);}catch(e){}
  c.restore();}
/* the one-line Battle banner at the top: what wins, and when each side's missile strike is ready */
function strikeSecs(T){let f;if(MODE==='client'&&G.sfd)f=G.sfd[T.id];else f=T._upl?100*T.charge/T.sup.charge:-1;if(f==null||f<0)return -1;return Math.max((1-f/100)*T.sup.charge,0);}
function battleBanner(){if(!G||!G.battle)return;if(typeof cqBanner==='function'){cqBanner();return;}}
function lgUiInit(){}
function lgUiTick(){if(G&&G.lgM&&!(G.sel||[]).some(u=>!u.dead&&u.team===ME&&(u.kind==='dozer'||u.kind==='airlift'))){G.lgM=null;lgHint();}
  if(G&&MODE==='client'&&G.lg&&G.lg.nS!=null&&performance.now()-(LGU.dt||0)>1000){LGU.dt=performance.now();const s0=G.lg.dsig;lgDyn();if(G.lg.dsig!==s0)try{lgCompute();}catch(e){}else if(G.lg.reach)try{const cs=lgCoverSig();if(cs!==G.lg.cvs){G.lg.cvs=cs;lgCover();}}catch(e){}}}
/* ---------- LOGISTICS stage 5b-9 interface: 3D roadside outposts, bridges, ports, roadblocks ---------- */
const BRGRP=new WeakMap(),LGG={g:null,bv:-1,n:-1,pg:null,pn:-1,ps:[],rcG:null,rcGrp:null,rcV:[],rip:{}};
function lgDepCut(e){return MODE==='client'?!!(G.lgDc&&G.lgDc.has(e.id)):!!e.lcut;}
function lgBlkd(e){return MODE==='client'?!!(G.lgPb&&G.lgPb.has(e.id)):!!e.blk;}
function lgRcPosts(){const L=G&&G.lg;if(!L||!L.E)return [];const n=L.n0||0;if(LGG.pg===G&&LGG.pn===n)return LGG.ps;
  LGG.pg=G;LGG.pn=n;const out=[];
  for(let i=0;i<n;i++){const e=L.E[i];if(!e||e.a===e.b||e.len<80)continue;const m=lgPoint(e,e.len/2),q=lgProj(e,m[0],m[1],true),a=q.a||0;
    let sx=m[0]-Math.sin(a)*20,sy=m[1]+Math.cos(a)*20;if(typeof G.map.isWater==='function'&&G.map.isWater(sx,sy)){sx=m[0]+Math.sin(a)*20;sy=m[1]-Math.cos(a)*20;if(G.map.isWater(sx,sy)){sx=m[0];sy=m[1];}}
    out.push({ei:i,mx:m[0],my:m[1],x:sx,y:sy,h:groundH(sx,sy),ang:a});}
  LGG.ps=out;return out;}
function lgPostAt(w,rad=68){if(!w)return null;const ps=lgRcPosts();let best=null,bd=rad;for(const p of ps){const d=Math.min(Math.hypot(w.x-p.mx,w.y-p.my),Math.hypot(w.x-p.x,w.y-p.y));if(d<bd){bd=d;best=p;}}return best;}
function lgRcGfx(){if(typeof THREE==='undefined'||typeof WORLD==='undefined'||!WORLD||typeof mats!=='function')return;
  const ps=lgRcPosts(),D=G&&G.lgd;if(!D)return;
  if(LGG.rcG!==G){if(LGG.rcGrp&&LGG.rcGrp.parent)LGG.rcGrp.parent.remove(LGG.rcGrp);LGG.rcG=G;LGG.rcV=[];LGG.rip={};mats();
    const grp=LGG.rcGrp=new THREE.Group();const B=Bld();
    B.box(16,1.2,12,0,.6,0,'#7c7b72');B.box(11,3.1,2.2,0,2.1,-5,'#929088');B.box(11,2.2,1.8,0,1.7,5,'#6a6452');B.box(5.5,2.2,3.4,-4,2.2,1.5,'#a4916a');
    B.cyl(.45,.55,26,6,4.5,13,0,'#d0d4d8');B.cyl(.3,.35,18,6,-5.5,9,-2,'#62676b');
    const baseGeo=B.geo(),flagGeo=new THREE.PlaneGeometry(11,6.5);flagGeo.translate(5.5,0,0);const lampGeo=new THREE.SphereGeometry(1.4,8,6);
    for(const p of ps){const g=new THREE.Group();g.position.set(p.x,p.h,p.y);g.rotation.y=-p.ang;
      const bm=new THREE.Mesh(baseGeo,MAT.std);bm.castShadow=bm.receiveShadow=true;g.add(bm);
      const fm=new THREE.Mesh(flagGeo,new THREE.MeshBasicMaterial({color:0x9aa0a4,side:THREE.DoubleSide}));fm.position.set(4.5,13.5,0);g.add(fm);
      const lm=new THREE.Mesh(lampGeo,new THREE.MeshBasicMaterial({color:0x889096}));lm.position.set(-5.5,18.5,-2);g.add(lm);
      grp.add(g);LGG.rcV.push({p,g,fm,lm,own:-9,prevOwn:-9,col:0});}
    WORLD.add(grp);}
  const now=performance.now();
  for(const v of LGG.rcV){const p=v.p,own=lgRcOwner(p.ei),q=D.rc&&D.rc[p.ei],cap=q&&q.p>0&&q.c>=0,ct=!!(q&&q.ct);
    const seen=ally(own,ME)||lgSeen(p.mx,p.my);v.g.visible=seen;if(!seen)continue;
    if(v.prevOwn!==-9&&v.prevOwn!==own&&own>=0&&ally(own,ME)){LGG.rip[p.ei]=now;try{sfxUI(640);}catch(_){}}
    v.prevOwn=own;
    const dispOwn=cap?q.c:own;
    if(v.own!==dispOwn){v.own=dispOwn;const T=dispOwn>=0?G.teams[dispOwn]:null;let mp=null;try{if(T&&typeof idFlagTex==='function')mp=idFlagTex(T);}catch(_){}
      v.fm.material.map=mp;v.fm.material.color.set(mp?'#ffffff':(T?T.color:'#90969a'));v.fm.material.needsUpdate=true;}
    const fy=cap?(6.5+16*Math.min(1,q.p)):own>=0?22.5:13.5;
    v.fm.position.y+=(fy-v.fm.position.y)*.18;
    v.fm.rotation.y=.35+Math.sin(G.t*3.1+p.ei)*.22;v.fm.rotation.z=Math.sin(G.t*4.3+p.ei)*.04;
    const iso=own>=0&&ally(own,ME)&&G.lg&&G.lg.cov&&G.lg.cov[ME]&&G.lg.cov[ME][p.ei]&&G.lg.cov[ME][p.ei].iso;
    const lc=ct?0xf5b840:cap?(lgTeamCls(q.c)===0?0x4ddc6a:0xff5a4a):own<0?0x889096:ally(own,ME)?(iso?0xf0b840:0x4ddc6a):0xff5a4a;
    if(v.col!==lc){v.col=lc;v.lm.material.color.setHex(lc);}}}
// 3D: hide the deck of a blown bridge (the piers stay standing), build / show pontoon bridges
function lgPontMesh(b){const g=new THREE.Group();g.position.set(b.x,0,b.y);g.rotation.y=-Math.atan2(b.n[1],b.n[0]);const L=b.h*2+30;
  const fm=new THREE.MeshStandardMaterial({color:lin('#3d4430'),roughness:.8}),dm=new THREE.MeshStandardMaterial({color:lin('#6b5d48'),roughness:.95});
  const fg=new THREE.BoxGeometry(10,5,52);for(let s=-L/2+6;s<L/2;s+=13){const f=new THREE.Mesh(fg,fm);f.position.set(s,WL+2,0);f.castShadow=true;g.add(f);}
  const dm2=new THREE.MeshStandardMaterial({color:lin('#57503f'),roughness:.95}),sg=new THREE.BoxGeometry(12.2,1.4,44);let k=0;for(let s=-L/2+6.5;s<L/2;s+=13,k++){const d=new THREE.Mesh(sg,k%2?dm:dm2);d.position.set(s,4,0);d.castShadow=d.receiveShadow=true;g.add(d);}
  for(const z of [-11,11]){const tr=new THREE.Mesh(new THREE.BoxGeometry(L,.3,7),dm2);tr.position.set(0,4.85,z);g.add(tr);}
  for(const z of [-23,23]){const r=new THREE.Mesh(new THREE.BoxGeometry(L,.8,.8),fm);r.position.set(0,6.6,z);g.add(r);for(let s=-L/2+4;s<L/2;s+=26){const p=new THREE.Mesh(new THREE.BoxGeometry(.8,3,.8),fm);p.position.set(s,5.2,z);g.add(p);}}
  return g;}
function lgGfx(){const D=G.lgd,B=G.map&&G.map.bridges;if(!D||!B||typeof THREE==='undefined'||typeof WORLD==='undefined'||!WORLD)return;if(LGG.g===G&&LGG.bv===D.bv&&LGG.n===B.length)return;LGG.g=G;LGG.bv=D.bv;LGG.n=B.length;
  for(const b of B){let grp=BRGRP.get(b);if(!grp&&b.pont){try{grp=lgPontMesh(b);BRGRP.set(b,grp);WORLD.add(grp);}catch(e){}}if(!grp)continue;
    if(b.pont){grp.visible=!b.dead;continue;}for(const c of grp.children)if(c.position.y>-5)c.visible=!b.dead;}}
function lgTag(c,x,y,h,txt,col,bg){const p=toScreen(x,groundH(x,y)+h,y);if(p.z>1)return;c.font='bold 11px system-ui,sans-serif';c.textAlign='center';const w=c.measureText(txt).width+14;
  c.fillStyle=bg||'rgba(8,12,10,.84)';c.beginPath();if(c.roundRect)c.roundRect(p.x-w/2,p.y-13,w,17,4);else c.rect(p.x-w/2,p.y-13,w,17);c.fill();
  c.strokeStyle=col;c.lineWidth=1;c.stroke();c.fillStyle=col;c.fillText(txt,p.x,p.y-1);}
function drawLogi2(c){const D=G.lgd,B=G.map.bridges||[];if(!D.mn)return;lgGfx();lgRcGfx();
  for(const m of D.mn)if(ally(m.team,ME)&&inView(m.x,m.y,.1)){const p=toScreen(m.x,groundH(m.x,m.y)+2,m.y);if(p.z>1)continue;c.fillStyle='rgba(0,0,0,.7)';c.beginPath();c.moveTo(p.x,p.y-8);c.lineTo(p.x+8,p.y);c.lineTo(p.x,p.y+8);c.lineTo(p.x-8,p.y);c.fill();c.fillStyle='#ffb04a';c.beginPath();c.moveTo(p.x,p.y-5);c.lineTo(p.x+5,p.y);c.lineTo(p.x,p.y+5);c.lineTo(p.x-5,p.y);c.fill();if(lgWanted())lgTag(c,m.x,m.y,26,'MINE','#ffb04a');}
  for(const q of D.ck)if(inView(q.x,q.y,.1)&&(ally(q.team,ME)||lgSeen(q.x,q.y)))lgTag(c,q.x,q.y,46,'ROADBLOCK',ally(q.team,ME)?'#7ee88f':'#ff6a55');
  for(let i=0;i<B.length;i++){const b=B[i],s=D.bd[i];if(!inView(b.x,b.y,.2))continue;
    if(b.dead)lgTag(c,b.x,b.y,30,b.pont?'PONTOON DESTROYED':'BRIDGE DOWN','#ff6a55');
    else if(s&&s.ch){const left=Math.max(0,Math.ceil(s.ch.t-G.t)),fl=(G.t*3|0)%2;lgTag(c,s.ch.x,s.ch.y,40,'CHARGES '+left+'s',fl?'#fff':'#ff6a55',fl?'rgba(160,20,10,.85)':'rgba(0,0,0,.8)');}
    else if(b.pont&&lgWanted())lgTag(c,b.x,b.y,24,'PONTOON',ally(b.team,ME)?'#d9c27a':'#ff9a7a');}
  for(const e of G.ents){if(e.dead||!e.isB||(e.kind!=='depot'&&e.kind!=='shipyard')||!inView(e.x,e.y,.1))continue;const mine=ally(e.team,ME);
    if(e.kind==='shipyard'){if(lgBlkd(e))lgTag(c,e.x,e.y,70,'BLOCKADED',mine?'#ff6a55':'#ffd27a');else if(mine&&lgWanted())lgTag(c,e.x,e.y,70,'PORT · SUPPLY','#7ee88f');continue;}
    if(!mine||e.built<1)continue;if(lgDepCut(e))lgTag(c,e.x,e.y,64,'CUT OFF','#ff6a55');else if(lgWanted())lgTag(c,e.x,e.y,64,'ON NETWORK','#7ee88f');}
  if(MODE!=='client')for(const u of G.ents)if(u.alq&&!u.dead&&ally(u.team,ME)&&inView(u.x,u.y,.1))lgTag(c,u.x,u.y,unitH(u)+30,'AIRLIFT','#7ee88f');}
function drawLogiMini2(c,sx,sy){const D=G.lgd,B=G.map.bridges||[];if(!D.mn)return;
  const now=performance.now();
  for(const p of lgRcPosts()){const own=lgRcOwner(p.ei);if(!ally(own,ME)&&!lgSeen(p.mx,p.my))continue;const x=p.mx*sx,y=p.my*sy,q=D.rc&&D.rc[p.ei],cap=q&&q.p>0&&q.c>=0,ct=!!(q&&q.ct);
    c.fillStyle='rgba(0,0,0,.85)';c.beginPath();c.moveTo(x,y-3.4);c.lineTo(x+3.4,y);c.lineTo(x,y+3.4);c.lineTo(x-3.4,y);c.closePath();c.fill();
    c.fillStyle=ct?'#f0b840':lgRoadCol(LG_CLS[lgTeamCls(own)]);c.beginPath();c.moveTo(x,y-2.2);c.lineTo(x+2.2,y);c.lineTo(x,y+2.2);c.lineTo(x-2.2,y);c.closePath();c.fill();
    if((cap||ct)&&((now/240|0)%2)){c.strokeStyle=ct?'#f0b840':lgRoadCol(LG_CLS[lgTeamCls(q.c)]);c.lineWidth=1.2;c.beginPath();c.arc(x,y,5,0,7);c.stroke();}}
  for(const k in D.cr){const q=D.cr[k];if(q.t<=G.t)continue;c.strokeStyle='#ff6a55';c.lineWidth=1.8;const x=q.x*sx,y=q.y*sy;c.beginPath();c.moveTo(x-3,y-3);c.lineTo(x+3,y+3);c.moveTo(x+3,y-3);c.lineTo(x-3,y+3);c.stroke();}
  for(const b of B)if(b.dead){c.strokeStyle='#ff4a3a';c.lineWidth=2;const x=b.x*sx,y=b.y*sy;c.beginPath();c.moveTo(x-4,y-4);c.lineTo(x+4,y+4);c.moveTo(x+4,y-4);c.lineTo(x-4,y+4);c.stroke();}
  for(const q of D.ck){c.fillStyle=ally(q.team,ME)?'#7ee88f':'#ff6a55';c.fillRect(q.x*sx-2,q.y*sy-2,4,4);}
  for(const m of D.mn)if(ally(m.team,ME)){c.fillStyle='#ffb04a';c.fillRect(m.x*sx-1.5,m.y*sy-1.5,3,3);}
  for(const e of G.ents)if(!e.dead&&e.isB&&e.kind==='shipyard'&&lgBlkd(e)){c.strokeStyle='#ff4a3a';c.lineWidth=1.5;c.beginPath();c.arc(e.x*sx,e.y*sy,6,0,7);c.stroke();}}
// command bar buttons + one-click targeting (left-click cancels, right-click picks the spot)
function lgMode(k){G.lgM=G.lgM===k?null:k;G.wallM=null;G.wallP=null;G.amove=false;G.defm=false;G.place=null;G.aim=null;try{sfxUI(560);}catch(e){}updateUI();}
const LG_HINT={mine:'Mine a road: right-click a spot on a road',ckpt:'Roadblock: right-click a spot on a road',demo:'Blow a bridge: right-click the bridge',fixb:'Rebuild a bridge: right-click the blown bridge',pont:'Pontoon bridge: right-click on a narrow river',alift:'Airlift: right-click one of your Supply Depots'};
function lgHint(){const h=typeof wallHintEl==='function'?wallHintEl():null;if(!h)return;if(G&&G.lgM){h.hidden=false;h.textContent=LG_HINT[G.lgM]+' · left-click or Esc cancels';}else if(!G||!G.wallM)h.hidden=true;}
function lgRow(el,s){if(!G||G.sandbox||!G.lgd)return;const own=s.filter(u=>u.team===ME&&!u.dead);
  const doz=own.filter(u=>!u.isB&&u.kind==='dozer'),hel=own.filter(u=>!u.isB&&u.kind==='airlift'),dep=own.length===1&&own[0].isB&&(own[0].kind==='depot'||own[0].kind==='shipyard')&&!(own[0].built<1)?own[0]:null;
  if(G.lgM&&!(G.lgM==='alift'?hel.length:doz.length))G.lgM=null;lgHint();if(!doz.length&&!hel.length&&!dep)return;
  const r=document.createElement('div');r.className='cmdrow lgr';el.append(r);   /* placed in the one order dock by ordDock() (08-ui) */
  const mk=(t,ti,fn,on)=>{const b=document.createElement('button');b.textContent=t;b.title=ti;b.onclick=fn;if(on)b.classList.add('on');r.append(b);return b;};
  if(doz.length){mk('✹ Mine road',`Lay a hidden mine on a road ($${LGC.mine}): the first enemy vehicle over it is hit. Enemy engineers can clear it. Up to ${LG_MINE_MAX}.`,()=>lgMode('mine'),G.lgM==='mine');
    mk('⛔ Roadblock',`Build a fortified roadblock ($${LGC.ckpt}): enemy supply lines can't use that road while it stands. Up to ${LG_CK_MAX}.`,()=>lgMode('ckpt'),G.lgM==='ckpt');
    mk('💥 Blow bridge',`Rig a bridge with charges ($${LGC.demo}): it blows ${LG_CHG} s later. Enemy infantry or engineers on the charges can clear them.`,()=>lgMode('demo'),G.lgM==='demo');
    mk('🌉 Rebuild',`Rebuild a blown bridge ($${LGC.fixb}, ${LGT.fixb} s of work).`,()=>lgMode('fixb'),G.lgM==='fixb');
    mk('≋ Pontoon',`Lay a pontoon bridge across a narrow river ($${LGC.pont}, ${LGT.pont} s). Up to ${LG_PONT_MAX}.`,()=>lgMode('pont'),G.lgM==='pont');}
  if(hel.length)mk('📦 Airlift supplies',`Fly supplies to one of your Supply Depots ($${LG_AIRC} on delivery): troops there refill, and a cut-off depot counts as supplied for 2 minutes.`,()=>lgMode('alift'),G.lgM==='alift');
  if(dep){const st=dep.kind==='shipyard'?(lgBlkd(dep)?'BLOCKADED - break it with warships':'Port: supply lines run from here'):lgDepCut(dep)?'CUT OFF - build a road to it':'On the supply network';
    const sp=document.createElement('span');sp.style.cssText='font:600 12px system-ui,sans-serif;align-self:center;padding:0 6px;color:'+(/CUT|BLOCK/.test(st)?'#ff8a75':'#9fe8a8');sp.textContent=st;r.append(sp);
    if(dep.kind==='depot')mk('⚑ Rally here','New units from your barracks and factories gather at this depot.',()=>{doAct({t:'rally',x:dep.x,y:dep.y});try{mark({x:dep.x,y:dep.y,r:22,t:0,d:.8,c:0x7ee88f});sfxUI(560);}catch(e){}});
    mk('🛣 Road to here','Build a road from your network to this '+(dep.kind==='depot'?'depot':'port')+' (selected or nearest Construction Vehicle).',()=>{doAct({t:'lg',k:'droad',tid:dep.id,ids:[]});try{sfxUI(560);}catch(e){}});}}
function lgPointer(e){if(!G||G.over||!G.lgM)return;if(e.button===1)return;if(e.button===0){e.stopImmediatePropagation();e.preventDefault();G.lgM=null;updateUI();return;}e.stopImmediatePropagation();e.preventDefault();
  mpos(e);const w=screenToWorld(mouse.x,mouse.y);if(!w)return;const k=G.lgM;
  if(k==='alift'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&u.kind==='airlift'&&!u.dead).map(u=>u.id);let tid=0,ti=-1,bd=1e9;
    for(const b of G.ents)if(b.isB&&!b.dead&&b.team===ME&&b.kind==='depot'){const d=Math.hypot(b.x-w.x,b.y-w.y);if(d<130&&d<bd){bd=d;tid=b.id;}}
    if(!tid&&ti<0){try{sfxUI(220);}catch(err){}return;}doAct({t:'lg',k,ids,tid,ti:Math.max(0,ti)});}
  else{const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&u.kind==='dozer'&&!u.dead).map(u=>u.id);doAct({t:'lg',k,ids,x:w.x,y:w.y});}
  try{speak(1);mark({x:w.x,y:w.y,r:14,t:0,d:.7,c:0xd9b97a});}catch(err){}G.lgM=null;updateUI();}
if(typeof cv!=='undefined'&&cv){cv.addEventListener('pointerdown',lgPointer,true);cv.addEventListener('contextmenu',e=>{if(G&&G.lgM)e.preventDefault();});}

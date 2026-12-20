/* ---------- Destructible Bridges, Supply-Line Cut, Bridge Repair & Anti-Tank Landmines ---------- */
const LG_REACH=1500,LG_ROADW=120,LG_SEC=1100;
const LG_COST=.09,LG_SPD=60,LG_CRATER_T=150,LG_CRATER_HP=240;
const LG_ATTACH=260,LG_CUTR=55,LG_RCT=10;
const LGC={mine:40,ckpt:250,demo:200,fixb:350,pont:300},LGT={mine:1.8,ckpt:8,demo:4,fixb:12,pont:20};
const LG_MINE_CAP=24,LG_MINE_MAX=LG_MINE_CAP,LG_CK_MAX=3,LG_PONT_MAX=2,LG_CHG=30,LG_AIRC=150,LG_AIRT=120,LG_N=[];
function lgSlice(){return [];}
function lgInit(){G.lg={N:[],V:[],E:[],n0:0,nS:0,reach:null,trade:null,sig:'',cov:{},cut:{},cSig:'',bead:null,cutPts:{}};
  G.lgd={v:0,rb:[],cr:{},job:[],dm:{},id:1,mn:[],ck:[],bd:{},pt:[],ch:[],bv:0,rc:{}};}
function lgBuild(){lgInit();lgBridges();}
function lgEdge(a,b,pts,team){return{a,b,pts:pts||[],cum:[0],len:0,team:team??-1,bb:[0,0,0,0]};}
function lgStamp(){}
function lgGrid(){}
function lgEdgesNear(){return [];}
function lgSegD(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l2=dx*dx+dy*dy;if(l2<=1e-6)return Math.hypot(px-ax,py-ay);
  const t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l2));return Math.hypot(px-(ax+dx*t),py-(ay+dy*t));}
function lgBrMax(b){return Math.round(1800+Math.min(1200,((b&&b.h)||80)*6));}
function lgBrCells(b){if(!b||!G||!G.grid)return [];if(b._cells&&b._g===G)return b._cells;
  const cells=[],R=(b.h||80)+48;
  const x0=Math.max(0,Math.floor((b.x-R)/CELL)),x1=Math.min(GW-1,Math.floor((b.x+R)/CELL));
  const y0=Math.max(0,Math.floor((b.y-R)/CELL)),y1=Math.min(GH-1,Math.floor((b.y+R)/CELL));
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){
    const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2,dx=x-b.x,dy=y-b.y;
    const along=Math.abs(dx*b.t[0]+dy*b.t[1]),acr=Math.abs(dx*b.n[0]+dy*b.n[1]);
    if(along>=36||acr>=b.h+10)continue;
    const k=cy*GW+cx,v=G.grid[k];
    if(v===2||(v===1&&(!G.map||!G.map.edge||G.map.edge(x,y)>0)))cells.push(k);}
  b._cells=cells;b._g=G;return cells;}
function lgBridges(){if(!G||!G.map)return;if(!G.lgd)lgInit();const bd=G.lgd.bd||(G.lgd.bd={});const bs=G.map.bridges||[];
  for(let i=0;i<bs.length;i++){const b=bs[i];b.i=i;b.max=lgBrMax(b);lgBrCells(b);
    const st=bd[i]||(bd[i]={hp:b.max,max:b.max,dead:0,rep:0});
    if(!st.max)st.max=b.max;if(st.hp==null)st.hp=b.max;if(st.dead==null)st.dead=0;if(st.rep==null)st.rep=0;
    b.hp=st.hp;b.dead=!!st.dead;}}
function lgBrApply(i,dead){const bs=G&&G.map&&G.map.bridges,b=bs&&bs[i];if(!b)return;
  const cells=lgBrCells(b),v=dead?1:2;for(let q=0;q<cells.length;q++)G.grid[cells[q]]=v;
  b.dead=!!dead;if(G.lgd&&G.lgd.bd&&G.lgd.bd[i])G.lgd.bd[i].dead=dead?1:0;
  G.gridV=(G.gridV|0)+1;if(G.lgd)G.lgd.bv=(G.lgd.bv|0)+1;G._nvm=null;G._nvp=null;}
function lgBridgeDown(i,team){const bs=G&&G.map&&G.map.bridges,b=bs&&bs[i],st=G&&G.lgd&&G.lgd.bd&&G.lgd.bd[i];
  if(!b||!st||st.dead)return;
  st.hp=0;st.dead=1;st.rep=0;b.hp=0;
  lgBrApply(i,true);
  for(const e of G.ents.slice()){
    if(e.isB||e.dead||e.inTun||!e.s||e.s.dom!=='ground')continue;
    const dx=e.x-b.x,dy=e.y-b.y,along=dx*b.t[0]+dy*b.t[1],acr=dx*b.n[0]+dy*b.n[1];
    if(Math.abs(along)<38&&Math.abs(acr)<b.h+6){
      FXE('txt',[e.x|0,e.y|0,'DROPPED IN RIVER',team!=null?team:-2,e.team]);
      kill(e,team,null);}
    else if(Math.abs(along)<76&&Math.abs(acr)<b.h+48&&!passXY('ground',e.x,e.y)){const np=nearestPass('ground',Math.floor(e.x/CELL),Math.floor(e.y/CELL));if(np){e.x=np[0]*CELL+CELL/2;e.y=np[1]*CELL+CELL/2;e.path=null;e.ffx=null;}else kill(e,team,null);}}
  FXE('br',[i,1,b.x|0,b.y|0,Math.round(b.h),Math.round(Math.atan2(b.n[1],b.n[0])*1000)]);
  lgCover();
  for(const T of G.teams)if(!T.out&&!T.reb)log(T.id,(team!=null&&ally(team,T.id))?'Bridge destroyed!':'Warning: a bridge was destroyed! Send a Construction Vehicle or Combat Engineers to repair it.','w',b.x,b.y);}
function lgCover(){if(!G||!G.lg)return;const bs=G.map&&G.map.bridges;
  if(!bs||!bs.some(b=>b.dead)){G.lg.cut={};G.lg.cSig='';return;}
  const gr=regions('ground'),hqByTeam=new Map();
  const regAt=(x,y)=>{const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);
    let r=(cx>=0&&cy>=0&&cx<GW&&cy<GH)?gr[cy*GW+cx]:0;
    if(!r){const c=nearestPass('ground',cx,cy);if(c)r=gr[c[1]*GW+c[0]];}return r;};
  for(const e of G.ents){if(!e.isB||e.dead||e.kind!=='hq'||e.built<1)continue;
    const r=regAt(e.x,e.y);if(!r)continue;
    let S=hqByTeam.get(e.team);if(!S)hqByTeam.set(e.team,S=new Set());S.add(r);}
  const cut={};
  for(const e of G.ents){if(!e.isB||e.dead||e.kind!=='depot'||e.built<1)continue;
    const hqRegs=hqByTeam.get(e.team);if(!hqRegs||!hqRegs.size)continue;
    const r=regAt(e.x,e.y);if(r&&!hqRegs.has(r))(cut[e.team]||(cut[e.team]={d:[],o:[]})).d.push(e.id);}
  for(const o of (G.oil||[])){if(o.dead||o.sea||o.pw||!(o.owner>=0))continue;
    const hqRegs=hqByTeam.get(o.owner);if(!hqRegs||!hqRegs.size)continue;
    const r=regAt(o.x,o.y);if(r&&!hqRegs.has(r))(cut[o.owner]||(cut[o.owner]={d:[],o:[]})).o.push(o.i);}
  G.lg.cut=cut;}
function lgDepCut(b){if(!b||b.dead||b.kind!=='depot'||!G||!G.lg||!G.lg.cut)return false;
  const c=G.lg.cut[b.team];return !!(c&&c.d&&c.d.includes(b.id));}
function lgOilCut(o){if(!o||o.dead||o.sea||!(o.owner>=0)||!G||!G.lg||!G.lg.cut)return false;
  const c=G.lg.cut[o.owner];return !!(c&&c.o&&c.o.includes(o.i));}
function lgBlast(x,y,r,d,wpn,team){if(!G||!G.lgd||!G.lgd.bd||!G.map||!G.map.bridges||!G.map.bridges.length||d<=0)return;
  const bs=G.map.bridges,bm=(typeof VS!=='undefined'&&VS[wpn]&&VS[wpn].bld!=null)?VS[wpn].bld:1;
  if(bm<=0)return;
  const hf=(wpn==='demo'||wpn==='bb'||wpn==='super')?2.2:(wpn==='bomb'||wpn==='shell')?1.35:1.0;
  for(let i=0;i<bs.length;i++){const b=bs[i],st=G.lgd.bd[i];if(!b||!st||b.dead||st.dead)continue;
    const dist=lgSegD(x,y,b.a[0],b.a[1],b.b[0],b.b[1]);if(dist>r+34)continue;
    const dd=Math.max(0,dist-34),fall=1-0.5*dd/Math.max(1,r),dmg=d*bm*hf*fall;
    const t0=Math.floor(Math.max(0,st.hp)/b.max*5);
    st.hp=Math.max(0,st.hp-dmg);b.hp=st.hp;
    if(st.hp<=0){lgBridgeDown(i,team);continue;}
    if(Math.floor(st.hp/b.max*5)!==t0)G.lgd.bv=(G.lgd.bv|0)+1;}}
function lgNearBr(x,y,maxD=260){const bs=G&&G.map&&G.map.bridges;if(!bs||!bs.length)return -1;
  let best=-1,bs2=1e18;
  for(let i=0;i<bs.length;i++){const b=bs[i],st=G.lgd&&G.lgd.bd&&G.lgd.bd[i];
    const d=lgSegD(x,y,b.a[0],b.a[1],b.b[0],b.b[1]);if(d>maxD)continue;
    const dead=!!(b.dead||(st&&st.dead)),dam=!dead&&st&&st.hp<b.max;
    const sc=d-(dead?90:dam?45:0);if(sc<bs2){bs2=sc;best=i;}}
  return best;}
function lgSync(){if(!G||!G.map)return;if(!G.lg)G.lg={N:[],V:[],E:[],n0:0,nS:0,reach:null,trade:null,sig:'',cov:{},cut:{},cSig:'',bead:null,cutPts:{}};
  if(!G.lgd)G.lgd={v:0,rb:[],cr:{},job:[],dm:{},id:1,mn:[],ck:[],bd:{},pt:[],ch:[],bv:0,rc:{}};
  lgBridges();
  const bs=G.map.bridges||[];
  for(let i=0;i<bs.length;i++){const b=bs[i],st=G.lgd.bd[i];if(!b||!st)continue;
    const cells=lgBrCells(b),v=st.dead?1:2;for(let q=0;q<cells.length;q++)G.grid[cells[q]]=v;
    b.hp=st.hp;b.dead=!!st.dead;}
  G.gridV=(G.gridV|0)+1;G._nvm=null;G._nvp=null;lgCover();}
function lgPack(){if(!G||!G.lgd||!G.map||!G.map.bridges||!G.map.bridges.length)return null;
  const bs=G.map.bridges,bd=bs.map((b,i)=>{const st=(G.lgd.bd&&G.lgd.bd[i])||{hp:b.max||lgBrMax(b),dead:0,rep:0};
    return[Math.round(st.hp),st.dead?1:0,Math.round((st.rep||0)*100)];});
  return{bv:G.lgd.bv|0,bd,cut:(G.lg&&G.lg.cut)?G.lg.cut:{}};}
function lgApply(d){if(!d||!G||!G.lgd||!G.map||!G.map.bridges)return;
  if(!G.lg)G.lg={N:[],V:[],E:[],n0:0,nS:0,reach:null,trade:null,sig:'',cov:{},cut:{},cSig:'',bead:null,cutPts:{}};
  lgBridges();let ch=false;
  if(Array.isArray(d.bd)){const bs=G.map.bridges;
    for(let i=0;i<bs.length&&i<d.bd.length;i++){const b=bs[i],st=G.lgd.bd[i],v=d.bd[i];if(!b||!st||!Array.isArray(v))continue;
      const was=!!st.dead,dead=!!v[1];st.hp=+v[0]||0;st.dead=dead?1:0;st.rep=(+v[2]||0)/100;b.hp=st.hp;b.dead=dead;
      if(was!==dead){lgBrApply(i,dead);ch=true;}}}
  G.lgd.bv=d.bv|0;
  if(d.cut)G.lg.cut=d.cut;else if(ch)lgCover();}
const _LG_NB=[];
function lgTick(dt){if(MODE==='client'||!G||!G.map)return;
  G.lgT=(G.lgT||0)-dt;if(G.lgT>0)return;G.lgT=0.5;
  const bs=G.map.bridges||[];let anyDead=false;for(let i=0;i<bs.length;i++)if(bs[i].dead){anyDead=true;break;}
  if(!anyDead){if(G.lg&&G.lg.cSig)lgCover();}
  else{let oh=0;const OL=G.oil;if(OL)for(let i=0;i<OL.length;i++){const o=OL[i];oh=(Math.imul(oh,31)+(o.dead?-1:o.owner+2))|0;}
    const sig=(G.lgd.bv|0)+':'+(G.boccV|0)+':'+(G.supBv|0)+':'+(G.gridV|0)+':'+oh;
    if(G.lg&&G.lg.cSig!==sig){lgCover();G.lg.cSig=sig;}}
  // AI bridge/trap demolition charges: detonate when enemy ground armor crosses a rigged bridge
  if(G.lgd&&G.lgd.ch&&G.lgd.ch.length){const ch=G.lgd.ch;
    for(let ci=ch.length-1;ci>=0;ci--){const c=ch[ci];if(!c||c.arm>G.t)continue;const T=G.teams[c.team];if(!T||!T.ai||T.out||T.reb)continue;
      if(c.bi>=0&&bs[c.bi]&&!bs[c.bi].dead){const b=bs[c.bi];let hit=0;
        const nn=G.hash?nearbyN(b.x,b.y,b.h+50,_LG_NB):G.ents.length,arr=G.hash?_LG_NB:G.ents;
        for(let ei=0;ei<nn;ei++){const e=arr[ei];if(e.dead||e.isB||ally(e.team,T.id)||!e.s||e.s.dom!=='ground')continue;
          const dx=e.x-b.x,dy=e.y-b.y,along=dx*b.t[0]+dy*b.t[1],acr=dx*b.n[0]+dy*b.n[1];
          if(Math.abs(along)<38&&Math.abs(acr)<b.h+12){hit++;if(hit>=2)break;}}
        if(hit>=2)lgCmd(T.id,{k:'det',tid:c.id});}}}
  // AI Guerrilla / Hard+ occasionally rigs an intact bridge near the front with a remote charge
  if(G.t>180&&bs.length&&G.lgd&&G.lgd.ch){
    for(let ti=0;ti<G.teams.length;ti++){const T=G.teams[ti];if(!T.ai||T.out||T.reb||T.ai.d<2||T.credits<LGC.demo+450)continue;
      if((T.ai.t%19)!==5||(T.ai.p!==2&&(T.ai.d<3)))continue;
      let hasCh=false;for(let ci=0;ci<G.lgd.ch.length;ci++)if(G.lgd.ch[ci].team===T.id){hasCh=true;break;}if(hasCh)continue;
      let eng=null;for(let ei=0;ei<G.ents.length;ei++){const u=G.ents[ei];if(!u.dead&&!u.isB&&u.team===T.id&&u.kind==='sapper'&&!u.order&&!u.target&&!u.inTun){eng=u;break;}}
      if(!eng)continue;
      let b=null;for(let i=0;i<bs.length;i++){const q=bs[i];if(q.dead)continue;let rigged=false;for(let ci=0;ci<G.lgd.ch.length;ci++)if(G.lgd.ch[ci].team===T.id&&G.lgd.ch[ci].bi===i){rigged=true;break;}
        if(!rigged&&(q.x-eng.x)*(q.x-eng.x)+(q.y-eng.y)*(q.y-eng.y)<950*950){b=q;break;}}
      if(b)lgCmd(T.id,{k:'demo',bi:b.i,ids:[eng.id],x:b.x,y:b.y});}}
  if(!anyDead)return;
  const gr=regions('ground');
  for(const T of G.teams){if(!T.ai||T.out||T.reb||T.credits<LGC.fixb+200)continue;
    for(let i=0;i<bs.length;i++){const b=bs[i],st=G.lgd.bd&&G.lgd.bd[i];if(!b||!st||!st.dead)continue;
      if(G.ents.some(u=>!u.dead&&u.team===T.id&&u.order&&u.order.type==='lgj'&&u.order.k==='fixb'&&u.order.bi===i))continue;
      const eng=G.ents.filter(u=>!u.dead&&!u.isB&&u.team===T.id&&(u.kind==='dozer'||u.kind==='sapper')&&!u.order&&!u.target&&!u.inTun&&Math.hypot(u.x-b.x,u.y-b.y)<=1400).sort((p,q)=>dist(p,b)-dist(q,b));
      if(!eng.length)continue;
      const pa=nearestPassXY('ground',b.a[0]-b.n[0]*18,b.a[1]-b.n[1]*18),pb=nearestPassXY('ground',b.b[0]+b.n[0]*18,b.b[1]+b.n[1]*18);
      let pick=null;
      for(const u of eng){const uc=nearestPass('ground',Math.floor(u.x/CELL),Math.floor(u.y/CELL)),ur=uc?gr[uc[1]*GW+uc[0]]:0;
        for(const p of [pa,pb])if(p&&(!ur||gr[Math.floor(p[1]/CELL)*GW+Math.floor(p[0]/CELL)]===ur)){pick=u;break;}
        if(pick)break;}
      if(pick){lgCmd(T.id,{k:'fixb',bi:i,ids:[pick.id],x:b.x,y:b.y});break;}}}}
function lgNodeOwn(){return false;}
function lgNodeFoe(){return false;}
function lgCompute(){}
function lgIvAdd(){}
function lgIvNorm(L){return L||[];}
function lgUnitSnap(){return{u:[],ei:[],s:[]};}
function lgCuts(){return {};}
function lgCoverSig(){return '';}
function lgRubK(){return -1;}
function lgBlkWhy(){return null;}
function lgBlk(){return false;}
function lgPortBlk(){return false;}
function lgRcFoe(){return false;}
function lgRcOwner(){return -1;}
function lgRoadCap(){}
function lgPoint(){return [0,0];}
function dozeRoad(){return false;}
function lgJobs(){}
function lgJobDone(){}
function lgAI(){}
function lgAI2(){}
function lgFix(){}
function lgProj(){return{d:1e9,s:0,x:0,y:0,a:0};}
function lgEdgeBr(){return [];}
function lgLinks(){}
function lgDyn(){}
function lgBrObj(){return null;}
function lgPontSync(){}
function lgNearRoad(){return null;}
function lgPontPlan(){return null;}
function lgPorts(){}
function lgCkTick(){}
function lgMines(){}
function lgAirTick(){}
function lgAirDrop(){}
function lgRoadTo(){}
function lgCost(o){return LGC[(o&&o.k)||o]||0;}
function lgCmd(team,a){if(!G||!a)return;const T=G.teams[team];if(!T)return;
  if(a.k==='det'){if(!G.lgd)lgInit();const ch=G.lgd.ch||(G.lgd.ch=[]);
    const ready=ch.filter(c=>c.team===team&&c.arm<=G.t&&(!a.tid||c.id===a.tid));
    if(!ready.length){if(!T.ai)log(team,'No armed demolition charges ready to detonate.','w');return;}
    const bs=G.map&&G.map.bridges||[];let hitFoe=null;
    for(const c of ready){const idx=ch.indexOf(c);if(idx>=0)ch.splice(idx,1);
      if(c.bi>=0&&bs[c.bi]&&!bs[c.bi].dead){const b=bs[c.bi];lgBridgeDown(c.bi,team);explode(b.x,b.y,90,520,team,'demo');hitFoe=b;}
      else if(c.ci>=0&&G.civ&&G.civ[c.ci]&&!G.civ[c.ci].dead){collapseCiv(G.civ[c.ci],team);explode(c.x,c.y,95,580,team,'demo');hitFoe=c;}
      else{explode(c.x,c.y,95,620,team,'demo');hitFoe=c;}
      FXE('txt',[c.x|0,c.y|0,'DETONATED!',team,-2]);G.lgd.bv=(G.lgd.bv|0)+1;}
    if(!T.ai)log(team,`Detonated ${ready.length} demolition charge${ready.length>1?'s':''}!`,'g',ready[0].x,ready[0].y);
    if(hitFoe&&typeof aiTaunt==='function')for(const O of G.teams)if(O.ai&&!O.out&&!O.reb&&!ally(O.id,team))aiTaunt(O,team,'mine',hitFoe.x,hitFoe.y);
    return;}
  if(a.k==='demo'){if(!G.lgd)lgInit();const ch=G.lgd.ch||(G.lgd.ch=[]);
    const c=LGC.demo;if(!(G.sandbox&&team===0)&&T.credits<c){log(team,`Not enough supplies ($${c} needed).`,'w');return;}
    let x=+a.x||0,y=+a.y||0;if(!Number.isFinite(x)||!Number.isFinite(y))return;
    x=Math.max(30,Math.min(MAPW-30,x));y=Math.max(30,Math.min(MAPH-30,y));
    const bs=G.map&&G.map.bridges||[];const bi=(a.bi!=null&&bs[a.bi|0]&&!bs[a.bi|0].dead)?(a.bi|0):lgNearBr(x,y,160);
    let ci=-1,tx=x,ty=y,ax=x,ay=y;
    if(bi>=0&&bs[bi]&&!bs[bi].dead){const b=bs[bi];tx=b.x;ty=b.y;
      const eng0=(a.ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&(u.kind==='sapper'||u.kind==='dozer'));
      const pa=nearestPassXY('ground',b.a[0]-b.n[0]*18,b.a[1]-b.n[1]*18),pb=nearestPassXY('ground',b.b[0]+b.n[0]*18,b.b[1]+b.n[1]*18);
      const ends=[pa,pb].filter(Boolean);if(!ends.length){log(team,'No reachable bridgehead to rig.','w');return;}
      const ref=eng0[0]||b;const ep=ends.sort((p,q)=>Math.hypot(p[0]-ref.x,p[1]-ref.y)-Math.hypot(q[0]-ref.x,q[1]-ref.y))[0];ax=ep[0];ay=ep[1];}
    else{if(G.civ){const cv=G.civ.find(q=>!q.dead&&!q.ruin&&Math.hypot(q.x-x,q.y-y)<44);if(cv){ci=cv.i;tx=cv.x;ty=cv.y;const p=nearestPassXY('ground',cv.x,cv.y);if(p){ax=p[0];ay=p[1];}}}
      if(ci<0&&!passXY('ground',x,y)){const p=nearestPassXY('ground',x,y);if(!p||Math.hypot(p[0]-x,p[1]-y)>90){log(team,'Pick a bridge, building or passable chokepoint to rig.','w');return;}tx=ax=p[0];ty=ay=p[1];}}
    let eng=(a.ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&u.kind==='sapper');
    if(!eng.length)eng=(a.ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&u.kind==='dozer');
    if(!eng.length){let best=null,bd=1e18;for(const u of G.ents)if(u.team===team&&(u.kind==='sapper'||u.kind==='dozer')&&!u.dead&&!(u.order&&u.order.type!=='move')){const d=Math.hypot(u.x-ax,u.y-ay);if(d<bd){bd=d;best=u;}}if(best)eng=[best];}
    if(!eng.length){log(team,'No free Combat Engineers or Construction Vehicle to rig the charge.','w');return;}
    const u=eng.sort((p,q)=>(p.kind==='sapper'?0:1)-(q.kind==='sapper'?0:1)||Math.hypot(p.x-ax,p.y-ay)-Math.hypot(q.x-ax,q.y-ay))[0];
    if(u.kind==='dozer')u.bq=[];
    u.order={type:'lgj',k:'demo',bi:bi>=0?bi:-1,ci,tx:Math.round(tx),ty:Math.round(ty),x:Math.round(ax),y:Math.round(ay),p:0,age:0};u.target=null;u.path=null;u.wl=null;
    log(team,`${u.kind==='sapper'?'Combat Engineers':'Construction Vehicle'} moving to rig remote demolition charge ($${c}).`,'g');return;}
  if(a.k==='fixb'){
    const bs=G.map&&G.map.bridges;if(!bs||!bs.length)return;
    let x=+a.x||0,y=+a.y||0;
    const bi=(a.bi!=null&&bs[a.bi|0])?(a.bi|0):lgNearBr(x,y,260);
    if(bi<0){log(team,'Click near a damaged or destroyed bridge to repair it.','w');return;}
    const b=bs[bi],st=G.lgd&&G.lgd.bd&&G.lgd.bd[bi];
    if(!b||!st||(!st.dead&&st.hp>=b.max)){log(team,'That bridge is already intact.','w');return;}
    const cost=st.dead?LGC.fixb:Math.round(LGC.fixb*0.4);
    if(!(G.sandbox&&team===0)&&T.credits<cost){log(team,`Not enough supplies ($${cost} needed).`,'w');return;}
    let eng=(a.ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&(u.kind==='dozer'||u.kind==='sapper'));
    if(!eng.length){let best=null,bd=1e18;for(const u of G.ents)if(u.team===team&&(u.kind==='dozer'||u.kind==='sapper')&&!u.dead&&!(u.order&&u.order.type!=='move')){const d=Math.hypot(u.x-b.x,u.y-b.y);if(d<bd){bd=d;best=u;}}if(best)eng=[best];}
    if(!eng.length){log(team,'No free Construction Vehicle or Combat Engineers to repair the bridge.','w');return;}
    const pa=nearestPassXY('ground',b.a[0]-b.n[0]*18,b.a[1]-b.n[1]*18),pb=nearestPassXY('ground',b.b[0]+b.n[0]*18,b.b[1]+b.n[1]*18);
    const ends=[pa,pb].filter(Boolean);if(!ends.length){log(team,'No passable bridgehead found for repair.','w');return;}
    const gr=regions('ground');let pickU=null,pickP=null,bestD=1e18;
    for(const u of eng){const uc=nearestPass('ground',Math.floor(u.x/CELL),Math.floor(u.y/CELL)),ur=uc?gr[uc[1]*GW+uc[0]]:0;
      for(const p of ends){const pr=gr[Math.floor(p[1]/CELL)*GW+Math.floor(p[0]/CELL)];if(ur&&pr&&pr!==ur)continue;
        const d=Math.hypot(p[0]-u.x,p[1]-u.y);if(d<bestD){bestD=d;pickU=u;pickP=p;}}}
    if(!pickU){log(team,'Bridgehead is not reachable on foot or wheels from that side.','w');return;}
    const u=pickU,[ax,ay]=pickP;if(u.kind==='dozer')u.bq=[];
    u.order={type:'lgj',k:'fixb',bi,x:Math.round(ax),y:Math.round(ay),p:0,age:0,cost};u.target=null;u.path=null;u.wl=null;
    log(team,`${u.kind==='sapper'?'Combat Engineers':'Construction Vehicle'} moving to repair bridge ($${cost}).`,'g');return;}
  if(a.k!=='mine')return;
  let x=+a.x,y=+a.y;if(!Number.isFinite(x)||!Number.isFinite(y))return;
  x=Math.max(30,Math.min(MAPW-30,x));y=Math.max(30,Math.min(MAPH-30,y));
  if(!passXY('ground',x,y)){const p=nearestPassXY('ground',x,y);if(!p||Math.hypot(p[0]-x,p[1]-y)>90){log(team,'Pick passable ground to lay an anti-tank mine.','w');return;}x=p[0];y=p[1];}
  if(!G.mines)G.mines=[];
  if(G.mines.some(m=>!m.nav&&Math.hypot(m.x-x,m.y-y)<28)){log(team,'A mine is already planted there.','w');return;}
  const c=LGC.mine;if(!(G.sandbox&&team===0)&&T.credits<c){log(team,`Not enough supplies ($${c} needed).`,'w');return;}
  let dz=(a.ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&u.kind==='dozer');
  if(!dz.length){let best=null,bd=1e18;for(const u of G.ents)if(u.team===team&&u.kind==='dozer'&&!u.dead&&!(u.order&&u.order.type!=='move')){const d=Math.hypot(u.x-x,u.y-y);if(d<bd){bd=d;best=u;}}if(best)dz=[best];}
  if(!dz.length){log(team,'No free Construction Vehicle to lay a mine.','w');return;}
  const u=dz[0];u.bq=[];u.order={type:'lgj',k:'mine',x:Math.round(x),y:Math.round(y),p:0,age:0};u.target=null;u.path=null;u.wl=null;
  log(team,`Construction Vehicle moving to lay an anti-tank mine ($${c}).`,'g');}
function lgDoze(u,dt){const o=u.order;if(!o||o.type!=='lgj')return false;
  if(o.k==='demo'){
    o.age=(o.age||0)+dt;if(o.age>360){u.order=null;u.planting=false;return true;}
    const d=Math.hypot(o.x-u.x,o.y-u.y);if(d>36){navTo(u,o.x,o.y,dt,true);return true;}
    if(!o.paid){const T=G.teams[u.team],c=LGC.demo;if(!(G.sandbox&&u.team===0)&&T.credits<c){log(u.team,`Not enough supplies ($${c} needed).`,'w');u.order=null;u.planting=false;return true;}
      if(T.credits>=c){T.credits-=c;stSp(T,c);}else if(G.sandbox&&u.team===0)T.credits=0;o.paid=1;}
    o.p=(o.p||0)+dt*(u.kind==='sapper'?1.5:1);u.v=0;u.path=null;u.planting=true;u.hd=u.ang=Math.atan2((o.ty||o.y)-u.y,(o.tx||o.x)-u.x);u.lastFire=G.t;
    if(o.p<LGT.demo)return true;
    u.order=null;u.planting=false;lgDone(u,o);return true;}
  if(o.k==='fixb'){
    const b=G.map&&G.map.bridges&&G.map.bridges[o.bi],st=G.lgd&&G.lgd.bd&&G.lgd.bd[o.bi];
    if(!b||!st||(!st.dead&&st.hp>=b.max)){u.order=null;u.building=false;return true;}
    o.age=(o.age||0)+dt;if(o.age>420){u.order=null;u.building=false;return true;}
    const d=Math.hypot(o.x-u.x,o.y-u.y);if(d>42){navTo(u,o.x,o.y,dt,true);return true;}
    if(!o.paid){const T=G.teams[u.team],c=o.cost!=null?o.cost:(st.dead?LGC.fixb:Math.round(LGC.fixb*0.4));
      if(!(G.sandbox&&u.team===0)&&T.credits<c){log(u.team,`Not enough supplies ($${c} needed).`,'w');u.order=null;u.building=false;return true;}
      if(T.credits>=c){T.credits-=c;stSp(T,c);}else if(G.sandbox&&u.team===0)T.credits=0;o.paid=1;}
    const dur=st.dead?LGT.fixb:LGT.fixb*0.5;
    o.p=(o.p||0)+dt*(u.kind==='sapper'?1.45:1);
    u.v=0;u.path=null;u.building=true;u.hd=u.ang=Math.atan2(b.y-u.y,b.x-u.x);u.lastFire=G.t;
    const rep=Math.min(1,o.p/dur);
    if(Math.abs((st.rep||0)-rep)>=0.05||(rep>0&&!st.rep)){st.rep=rep;G.lgd.bv=(G.lgd.bv|0)+1;}else st.rep=rep;
    if(o.p<dur)return true;
    u.order=null;u.building=false;
    st.hp=b.max;st.dead=0;st.rep=0;b.hp=b.max;
    lgBrApply(o.bi,false);lgCover();
    FXE('br',[o.bi,0,b.x|0,b.y|0,Math.round(b.h),Math.round(Math.atan2(b.n[1],b.n[0])*1000)]);
    FXE('txt',[b.x|0,b.y|0,'BRIDGE REPAIRED',u.team,-2]);
    log(u.team,'Bridge repaired.','g',b.x,b.y);return true;}
  if(o.k!=='mine')return false;
  o.age=(o.age||0)+dt;if(o.age>360){u.order=null;return true;}
  const d=Math.hypot(o.x-u.x,o.y-u.y);if(d>28){navTo(u,o.x,o.y,dt);return true;}
  if(!o.paid){const T=G.teams[u.team],c=LGC.mine;if(!(G.sandbox&&u.team===0)&&T.credits<c){log(u.team,`Not enough supplies ($${c} needed).`,'w');u.order=null;return true;}if(T.credits>=c){T.credits-=c;stSp(T,c);}else if(G.sandbox&&u.team===0)T.credits=0;o.paid=1;}
  o.p=(o.p||0)+dt;u.v=0;u.path=null;u.building=true;u.hd=u.ang=Math.atan2(o.y-u.y,o.x-u.x);u.lastFire=G.t;
  if(o.p<LGT.mine)return true;
  u.order=null;lgDone(u,o);return true;}
function lgDone(u,o){if(!o)return;
  if(o.k==='demo'){if(!G.lgd)lgInit();const ch=G.lgd.ch||(G.lgd.ch=[]);const my=ch.filter(c=>c.team===u.team);
    while(my.length>=4){const old=my.shift(),idx=ch.indexOf(old);if(idx>=0)ch.splice(idx,1);}
    const id=G.lgd.id=(G.lgd.id|0)+1,cx=Math.round(o.tx!=null?o.tx:o.x),cy=Math.round(o.ty!=null?o.ty:o.y);
    ch.push({id,x:cx,y:cy,team:u.team,bi:o.bi>=0?o.bi:-1,ci:o.ci>=0?o.ci:-1,arm:G.t+1.5,dt:{}});G.lgd.bv=(G.lgd.bv|0)+1;
    FXE('txt',[cx,cy,'CHARGE RIGGED',u.team,-2],u.team);
    log(u.team,'Remote demolition charge rigged — click Detonate when the enemy crosses!','g',cx,cy);return;}
  if(o.k!=='mine')return;if(!G.mines)G.mines=[];
  const my=G.mines.filter(m=>!m.nav&&m.team===u.team);
  while(my.length>=LG_MINE_CAP){const old=my.shift(),idx=G.mines.indexOf(old);if(idx>=0)G.mines.splice(idx,1);}
  G.mines.push({x:o.x|0,y:o.y|0,team:u.team,arm:G.t+2,dt:{}});G.mineV=(G.mineV|0)+1;
  FXE('txt',[o.x|0,o.y|0,'MINE LAID',u.team,-2],u.team);
  log(u.team,`Anti-tank landmine laid ($${LGC.mine}).`,'g');}
function lgInArea(){return false;}
function lgRoadBonus(){return 0;}

/* ---------- SUPPLY LINES: the road network, craters, your supply area (orch/logistics 2026-11-05; Battle 2026-11-13 20:19 "Bring supply lines into battle") ----------
   The map's roads (M.roadNet) and the roads engineers build form a graph: nodes = bases, road junctions (the old town centres) and every finished
   Supply Depot / Shipyard; edges = road polylines. A team's NETWORK (L.reach) = every node reachable from its base over open roads without
   crossing an enemy base or depot; a depot outside it is CUT OFF (half supply range). Its SUPPLY LINES (lgCover) = the stretch of road within
   LG_REACH of road-travel from its Command Center and Supply Depots (cut-off depots reach half as far): units on them (120 either side) are in
   your supply area and refill ammo (03-sim updSupply). Craters (big shell / bomb / missile blasts, ~150 s; a friendly Construction Vehicle nearby
   repairs it 6x faster), blown bridges and enemy checkpoints close a road: the stretch behind them is cut (drawn dashed).
   Everything here is deterministic (no random numbers); the host computes, clients get G.lgd in teamGlobals and recompute the rest.
   State: G.lg (static graph, rebuilt from the map) and G.lgd (dynamic: built roads rb, craters cr, jobs job, blast damage dm). */
const LG_REACH=1500,LG_ROADW=120,LG_SEC=1100;
const LG_COST=.09,LG_SPD=60,LG_CRATER_T=150,LG_CRATER_HP=240;
// slice a road polyline by arc length [s0,s1] so long roads become ~LG_SEC capturable sections instead of one map-wide edge
function lgSlice(pts,cum,s0,s1){const o=[],at=s=>{let m=1;while(m<cum.length-1&&cum[m]<s)m++;const d=cum[m]-cum[m-1],f=d>0?Math.max(0,Math.min(1,(s-cum[m-1])/d)):0;return[pts[m-1][0]+(pts[m][0]-pts[m-1][0])*f,pts[m-1][1]+(pts[m][1]-pts[m-1][1])*f];};
  o.push(s0<=0?pts[0]:at(s0));for(let i=1;i<pts.length-1;i++)if(cum[i]>s0+1&&cum[i]<s1-1)o.push(pts[i]);o.push(s1>=cum[cum.length-1]?pts[pts.length-1]:at(s1));return o;}
function lgInit(){const M=G.map,L=G.lg={N:[],E:[],reach:null,trade:null,sig:'',ref:null,cov:null,bead:null,cvT:.5,rcA:0,eg:null,egVer:0,_us:null,_bProj:null,_bProjLen:-1,_bProjEg:-1};G.lgd={v:0,rb:[],cr:{},job:[],dm:{},id:1,mn:[],ck:[],bd:{},pt:[],bv:0};
  BASES.forEach((b,i)=>L.N.push({x:b[0],y:b[1],b:i,t:-1}));
  for(const c of (M.cities||[]))L.N.push({x:c.x,y:c.y,b:-1,t:-1});   // road junctions (old town centres): neutral
  const nodeAt=(p,lim)=>{let b=-1,bd=300;const n=lim==null?L.N.length:lim;for(let i=0;i<n;i++){const nd=L.N[i],d=Math.hypot(nd.x-p[0],nd.y-p[1]);if(d<bd){bd=d;b=i;}}return b;};
  // Battle maps carry hand-laid roads (M.roads, map-kit units x WK) and no town road net: those roads are the graph; an end that meets no base or crossroad makes a node of its own
  let RN=M.roadNet||[];if(!RN.length&&M.roads&&M.roads.length){RN=M.roads.map(r=>r.map(q=>[q[0]*WK,q[1]*WK]));for(const rp of RN)for(const q of [rp[0],rp[rp.length-1]])if(nodeAt(q)<0)L.N.push({x:q[0],y:q[1],b:-1,t:-1});}
  const nEnd=L.N.length;
  for(const rp of RN){if(!rp||rp.length<2)continue;const a=nodeAt(rp[0],nEnd),b=nodeAt(rp[rp.length-1],nEnd);if(a<0||b<0||a===b)continue;
    const cum=[0];for(let i=1;i<rp.length;i++)cum.push(cum[i-1]+Math.hypot(rp[i][0]-rp[i-1][0],rp[i][1]-rp[i-1][1]));
    const len=cum[cum.length-1],k=len>LG_SEC?Math.max(2,Math.round(len/LG_SEC)):1;
    if(k<=1){L.E.push(lgEdge(a,b,rp,-1));continue;}
    let prev=a;for(let j=1;j<=k;j++){const sub=lgSlice(rp,cum,len*(j-1)/k,len*j/k);let next=b;if(j<k){const p=sub[sub.length-1];L.N.push({x:p[0],y:p[1],b:-1,t:-1});next=L.N.length-1;}L.E.push(lgEdge(prev,next,sub,-1));prev=next;}}
  L.n0=L.E.length;L.nS=L.N.length;L.nB0=(M.bridges||[]).length;L.bvA=0;L.en={};L.dsig='';L.dl=[];}
function lgEdge(a,b,pts,team){const cum=[0];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let i=0;i<pts.length;i++){if(i)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));x0=Math.min(x0,pts[i][0]);y0=Math.min(y0,pts[i][1]);x1=Math.max(x1,pts[i][0]);y1=Math.max(y1,pts[i][1]);}return{a,b,pts,cum,len:cum[cum.length-1],team,bb:[x0,y0,x1,y1]};}
// stamp a polyline into the road mask (same footprint as the map's roads) so units drive faster on it and the ground shows gravel
function lgStamp(pts){const rm=G.roadMask;if(!rm)return;const C=rm.C,w=rm.w,h=rm.h;
  const cells=[];for(let i=1;i<pts.length;i++){const L=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]),k=Math.max(1,Math.ceil(L/8));for(let j=(i>1?1:0);j<=k;j++)cells.push([(pts[i-1][0]+(pts[i][0]-pts[i-1][0])*j/k)/C|0,(pts[i-1][1]+(pts[i][1]-pts[i-1][1])*j/k)/C|0]);}
  for(const [ci,cj] of cells){for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){const x=ci+i,y=cj+j;if(x>=0&&y>=0&&x<w&&y<h&&Math.hypot(i,j)<=2)rm.d[y*w+x]=1;}}
  if(rm.f)for(const [ci,cj] of cells){for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){const x=ci+i,y=cj+j;if(x<0||y<0||x>=w||y>=h)continue;const v=1-Math.max(0,(Math.hypot(i,j)-2)/5);if(v>rm.f[y*w+x])rm.f[y*w+x]=v;}}
  G.roadV=(G.roadV|0)+1;}
const LG_EC=256,_LG_EA=[],_LG_EMPTY={};let _LG_MK=new Uint32Array(128),_LG_ST=1;
function lgGrid(){const L=G&&G.lg;if(!L)return;const ew=Math.ceil(MAPW/LG_EC)+2,eh=Math.ceil(MAPH/LG_EC)+2,nc=ew*eh;
  let C=L.eg&&L.eg.C;if(!C||C.length!==nc){C=new Array(nc);for(let i=0;i<nc;i++)C[i]=[];}else for(let i=0;i<nc;i++)if(C[i].length)C[i].length=0;
  for(let i=0;i<L.E.length;i++){const b=L.E[i].bb,x0=Math.max(0,Math.min(ew-1,Math.floor(b[0]/LG_EC)+1)),x1=Math.max(0,Math.min(ew-1,Math.floor(b[2]/LG_EC)+1)),y0=Math.max(0,Math.min(eh-1,Math.floor(b[1]/LG_EC)+1)),y1=Math.max(0,Math.min(eh-1,Math.floor(b[3]/LG_EC)+1));
    for(let yy=y0;yy<=y1;yy++){const row=yy*ew;for(let xx=x0;xx<=x1;xx++)C[row+xx].push(i);}}
  L.eg={C,ew,eh};L.egVer=(L.egVer|0)+1;if(L._bProj){L._bProj.clear();L._bProjLen=-1;}}
function lgEdgesNear(x,y,R){const L=G.lg;if(!L.eg)lgGrid();const eg=L.eg,C=eg.C,ew=eg.ew,eh=eg.eh,out=_LG_EA;out.length=0;
  const x0=Math.max(0,Math.min(ew-1,Math.floor((x-R)/LG_EC)+1)),x1=Math.max(0,Math.min(ew-1,Math.floor((x+R)/LG_EC)+1)),y0=Math.max(0,Math.min(eh-1,Math.floor((y-R)/LG_EC)+1)),y1=Math.max(0,Math.min(eh-1,Math.floor((y+R)/LG_EC)+1));
  if(_LG_MK.length<L.E.length)_LG_MK=new Uint32Array(L.E.length+64);
  if(++_LG_ST>=0x7fffffff){_LG_MK.fill(0);_LG_ST=1;}const st=_LG_ST,mk=_LG_MK;
  for(let yy=y0;yy<=y1;yy++){const row=yy*ew;for(let xx=x0;xx<=x1;xx++){const a=C[row+xx];for(let k=0;k<a.length;k++){const ei=a[k];if(mk[ei]!==st){mk[ei]=st;out.push(ei);}}}}
  return out;}
// rebuild the derived edge list after the dynamic state changed (new built road, checkpoint restore, client update)
function lgSync(){const L=G.lg,D=G.lgd;if(!L||!D)return;lgPontSync();L.E.length=L.n0;for(const r of D.rb)L.E.push(lgEdge(r.a,r.dp?(L.en[r.dp]??r.a):r.b,r.pts,r.team));{const nN=L.N.length;for(const e of L.E)if(!(e.a>=0&&e.a<nN&&e.b>=0&&e.b<nN))e.a=e.b=0;}   /* a road whose depot node is gone (depot destroyed, node list rebuilt) becomes inert instead of crashing the sim */
  lgGrid();lgLinks();lgBrApply();
  const keep=L.ref===D?(L.stamped|0):0;for(let i=keep;i<D.rb.length;i++)lgStamp(D.rb[i].pts);L.stamped=D.rb.length;L.ref=D;L.sig='';}
function lgNodeOwn(n,k){if(n.e)return ally(n.tm,k);if(n.b>=0)return n.b<G.teams.length&&!G.teams[n.b].reb&&ally(n.b,k)&&!G.teams[n.b].out;return false;}
function lgNodeFoe(n,k){if(n.e)return !ally(n.tm,k);if(n.b>=0)return n.b!==k&&n.b<G.teams.length&&!ally(n.b,k)&&!G.teams[n.b].reb&&!G.teams[n.b].out;return false;}
// recompute reach (permissive: over neutral nodes too) and trade (own nodes only) per team; only when something changed
function lgCompute(){const L=G.lg,D=G.lgd,n=L.N.length,Nt=G.teams.length;
  L.reach=[];L.trade=[];const adj=L.N.map(()=>[]);const ad=(a,b,i)=>{if(a===b||a==null||b==null)return;adj[a].push([b,i]);adj[b].push([a,i]);};
  L.E.forEach((e,i)=>ad(e.a,e.b,i));for(let j=L.nS;j<n;j++)for(const [m,i] of (L.dl[j]||[]))ad(j,m,i);
  for(let k=0;k<Nt;k++){const T=G.teams[k];if(T.reb||T.out){L.reach.push(null);L.trade.push(null);continue;}
    for(const mode of [0,1]){const seen=new Uint8Array(n),q=[];for(let i=0;i<n;i++){const nd=L.N[i];if((nd.b>=0||(nd.port&&!lgPortBlk(nd)))&&lgNodeOwn(nd,k)){seen[i]=1;q.push(i);}}
      while(q.length){const i=q.pop();for(const [j,ei] of adj[i]){if(seen[j])continue;if(ei>=0&&lgBlk(ei,k))continue;const nd=L.N[j];if(mode?!lgNodeOwn(nd,k):lgNodeFoe(nd,k))continue;seen[j]=1;q.push(j);}}
      (mode?L.trade:L.reach).push(seen);}}
  for(let j=L.nS;j<n;j++){const nd=L.N[j],e=G.byId.get(nd.e);if(!e)continue;const r=L.reach[nd.tm];e.lcut=r&&!r[j]&&!(e.air>G.t)?1:0;}
  lgCover();G.lgv=(G.lgv|0)+1;}
// SUPPLY LINES per team (Abdullah 2026-11-13 20:19 / 20:43 "If you own a road do units get automatically supplied" - yes / 20:53 captured
// buildings resupply). Sources: the team's base node (while its Command Center stands) and its depots/ports (graph nodes), and every other
// finished building of the team and every map building it holds (derrick, power plant, quarry, mine, hospital... = G.oil rows) that stands
// within LG_ATTACH of a road: the road is covered from there. Each source reaches LG_REACH along the roads (a cut-off depot or blockaded port half),
// over neutral junctions, never through an enemy base/depot. A road is CUT for team k at a crater, a blown bridge, an enemy checkpoint
// (lgBlk: the whole edge) and wherever an enemy ground unit stands on it (lgCuts): coverage stops there and the stretch the line would
// have reached beyond the cut is marked dashed. L.cov[k][i] = {v:[[s0,s1],..] covered, d:[[s0,s1],..] cut} along edge i (road length from
// end a); L.bead[k] = circles along the covered road = the road part of the supply area (03-sim supplyPoints). Deterministic, host and client alike.
const LG_ATTACH=260,LG_CUTR=55;
function lgIvAdd(L,a,b){if(b-a<1)return;L.push([a,b]);}
function lgIvNorm(L){if(L.length<2)return L;L.sort((p,q)=>p[0]-q[0]);const o=[L[0].slice()];for(let i=1;i<L.length;i++){const t=o[o.length-1];if(L[i][0]<=t[1]+1)t[1]=Math.max(t[1],L[i][1]);else o.push(L[i].slice());}return o;}
function lgUnitSnap(){const L=G.lg;if(!L.eg)lgGrid();
  const us=L._us||(L._us={g:null,up:-1,t:-1,ne:-1,ev:-1,u:[],ei:[],s:[]});
  if(L._inTick&&us.g===G&&us.up===(G.upN|0)&&us.t===G.t&&us.ne===L.E.length&&us.ev===(L.egVer|0))return us;
  us.g=G;us.up=G.upN|0;us.t=G.t;us.ne=L.E.length;us.ev=L.egVer|0;
  const su=us.u,sei=us.ei,ss=us.s;su.length=0;sei.length=0;ss.length=0;
  const E=L.E;if(!E.length)return us;
  for(let idx=0,len=G.ents.length;idx<len;idx++){const u=G.ents[idx];
    if(u.dead||u.isB||u.inTun||!u.s||u.s.dom!=='ground')continue;
    const near=lgEdgesNear(u.x,u.y,LG_CUTR);
    for(let j=0;j<near.length;j++){const i=near[j],e=E[i],b=e.bb;
      if(u.x<b[0]-LG_CUTR||u.x>b[2]+LG_CUTR||u.y<b[1]-LG_CUTR||u.y>b[3]+LG_CUTR)continue;
      const q=lgProj(e,u.x,u.y);if(q.d<LG_CUTR){su.push(u);sei.push(i);ss.push(q.s);}}}
  return us;}
// enemy ground units standing on a road cut it: for team k, edge index -> sorted road positions of the cuts
function lgCuts(k){const us=lgUnitSnap(),su=us.u,sei=us.ei,ss=us.s,out={};
  for(let idx=0,n=su.length;idx<n;idx++){const u=su[idx];
    if(u.team==null||u.team<0||u.s.noAttack||u.kind==='harv'||u.kind==='dozer'||ally(u.team,k))continue;
    const i=sei[idx];(out[i]||(out[i]=[])).push(ss[idx]);}
  for(const i in out)out[i].sort((a,b)=>a-b);return out;}
function lgCover(){const L=G.lg,D=G.lgd,n=L.N.length,Nt=G.teams.length,adj=L.N.map(()=>[]);L.cov=[];L.bead=[];L.conn=[];L.cutPts=[];
  L.E.forEach((e,i)=>{if(e.a===e.b)return;adj[e.a].push([e.b,i,0]);adj[e.b].push([e.a,i,1]);});
  const us=lgUnitSnap(),su=us.u,sei=us.ei,ss=us.s,allCuts=new Array(Nt);
  for(let k=0;k<Nt;k++)allCuts[k]=null;
  for(let idx=0,nu=su.length;idx<nu;idx++){const u=su[idx];
    if(u.team==null||u.team<0||u.s.noAttack||u.kind==='harv'||u.kind==='dozer')continue;
    const ei=sei[idx],sVal=ss[idx];
    for(let k=0;k<Nt;k++){const T=G.teams[k];if(T.reb||T.out||!L.reach||ally(u.team,k))continue;
      const Ck=allCuts[k]||(allCuts[k]={});(Ck[ei]||(Ck[ei]=[])).push(sVal);}}
  for(let k=0;k<Nt;k++){const Ck=allCuts[k];if(Ck)for(const ei in Ck)Ck[ei].sort((a,b)=>a-b);}
  if(!L._bProj||L._bProjLen!==L.E.length||L._bProjEg!==(L.egVer|0)){L._bProj=new Map();L._bProjLen=L.E.length;L._bProjEg=L.egVer|0;}
  const BP=L._bProj;
  for(let k=0;k<Nt;k++){const T=G.teams[k];if(T.reb||T.out||!L.reach){L.cov.push(null);L.bead.push(null);L.conn.push(null);L.cutPts.push([]);continue;}
    const left=new Float64Array(n).fill(-1),cLeft=new Float64Array(n).fill(-1),C={},cut=allCuts[k]||_LG_EMPTY,cv=i=>C[i]||(C[i]={v:[],d:[]}),connEdge=new Set(),cutMap=new Map();
    const recCut=(ei,pos,why)=>{if(!cutMap.has(ei)){const e=L.E[ei],p=pos||(e?lgPoint(e,e.len/2):[0,0]);cutMap.set(ei,{ei,x:Math.round(p[0]),y:Math.round(p[1]),why});}};
    // walk edge ei from road position s0 in direction dir (+1 = toward end b) with budget r: returns how far it got and whether it reached the end
    const walk=(ei,s0,dir,r,isC)=>{const e=L.E[ei],c=cv(ei),len=e.len;if(lgBlk(ei,k)||lgRcFoe(ei,k)){const a=Math.min(r,dir>0?len-s0:s0);lgIvAdd(c.d,dir>0?s0:s0-a,dir>0?s0+a:s0);const bw=lgBlkWhy(ei,k);if(bw)recCut(ei,[bw.x,bw.y],bw.why);return -1;}
      const cs=cut[ei]||[];let lim=dir>0?len:0;for(const x of cs){if(dir>0&&x>s0+1){lim=x;break;}if(dir<0&&x<s0-1)lim=x;}
      const room=dir>0?lim-s0:s0-lim,go=Math.min(r,room);lgIvAdd(c.v,dir>0?s0:s0-go,dir>0?s0+go:s0);if(isC&&go>0)connEdge.add(ei);
      if(go<r&&lim!==(dir>0?len:0)){const more=Math.min(r-go,dir>0?len-lim:lim);lgIvAdd(c.d,dir>0?lim:lim-more,dir>0?lim+more:lim);recCut(ei,lgPoint(e,lim),'ENEMY ON ROAD');return -1;}
      return go>=room?r-room:-1;};
    // node sources: the base (while its Command Center stands), own depots and ports
    for(let i=0;i<n;i++){const nd=L.N[i];if(!lgNodeOwn(nd,k))continue;let r=0,isC=false;
      if(nd.b>=0){if(G.ents.some(e=>e.kind==='hq'&&!e.dead&&e.built>=1&&ally(e.team,k)&&Math.hypot(e.x-nd.x,e.y-nd.y)<700)){r=LG_REACH;isC=true;}}
      else if(nd.e){const e=G.byId.get(nd.e);if(e&&!e.dead){const cutN=!!(e.lcut||(nd.port&&lgPortBlk(nd)));r=LG_REACH*(cutN?.5:1);isC=!cutN;}}
      if(r>left[i])left[i]=r;if(isC&&r>cLeft[i])cLeft[i]=r;}
    // building / captured-building sources: local coverage (Ammo Dump gets full LG_REACH; other buildings 0.45*LG_REACH)
    const src=[];for(const e of G.ents){if(e.dead||!e.isB||e.built<1||e.team==null||!ally(e.team,k)||e.kind==='hq'||e.kind==='depot'||e.kind==='shipyard'||e.kind==='wall'||e.kind==='gate'||e.kind==='mine'||e.kind==='garrison'||e.kind==='tunnel')continue;src.push(e);}
    for(const o of G.oil||[])if(!o.dead&&o.owner>=0&&ally(o.owner,k))src.push(o);
    for(const b of src){const bk=b.id!=null?b.id:(-1-(b.i|0));let hit=BP.get(bk);
      if(hit===undefined){let bd=LG_ATTACH,bestS=0,bi=-1;const near=lgEdgesNear(b.x,b.y,LG_ATTACH);
        for(let ni=0;ni<near.length;ni++){const i=near[ni],e=L.E[i],q0=e.bb;if(b.x<q0[0]-LG_ATTACH||b.x>q0[2]+LG_ATTACH||b.y<q0[1]-LG_ATTACH||b.y>q0[3]+LG_ATTACH)continue;const q=lgProj(e,b.x,b.y);if(q.d<bd){bd=q.d;bestS=q.s;bi=i;}}
        hit=bi>=0?{bi,s:bestS}:null;BP.set(bk,hit);}
      if(!hit)continue;const e=L.E[hit.bi],rng=b.tb==='ammo'?LG_REACH:LG_REACH*.45,ra=walk(hit.bi,hit.s,-1,rng,false),rb=walk(hit.bi,hit.s,1,rng,false);
      if(ra>left[e.a]&&!lgNodeFoe(L.N[e.a],k))left[e.a]=ra;if(rb>left[e.b]&&!lgNodeFoe(L.N[e.b],k))left[e.b]=rb;}
    // spread over the network from hubs/buildings first (tracking cLeft for main-network connectivity)
    const spread=()=>{const done=new Uint8Array(n);
      for(;;){let b=-1,bv=0;for(let i=0;i<n;i++)if(!done[i]&&left[i]>bv){bv=left[i];b=i;}if(b<0)break;done[b]=1;const isC=cLeft[b]>0,cbv=cLeft[b];
        for(const [j,ei,rev] of adj[b]){const e=L.E[ei],rest=walk(ei,rev?e.len:0,rev?-1:1,bv,isC&&cbv>0);
          if(rest>0&&!lgNodeFoe(L.N[j],k)){if(rest>left[j]){left[j]=rest;done[j]=0;}
            if(isC&&cbv>0){const crest=rest-(bv-cbv);if(crest>0&&crest>cLeft[j]){cLeft[j]=crest;done[j]=0;}}}}}};
    spread();
    // captured road sections: connected ones chain full supply + 0.55*LG_REACH past ends; cut-off ones keep local supply only
    if(D.rc){const capIds=[];for(const ei in D.rc){const q=D.rc[ei];if(!(q.o>=0)||!ally(q.o,k))continue;const e=L.E[ei];if(!e||e.a===e.b||lgBlk(+ei,k))continue;capIds.push(+ei);}
      const capConn=new Set();let grew=true;
      while(grew){grew=false;for(const ei of capIds){if(capConn.has(ei))continue;const e=L.E[ei];if(cLeft[e.a]>0||cLeft[e.b]>0){capConn.add(ei);grew=true;connEdge.add(ei);
        const ra=walk(ei,e.len,-1,e.len+LG_REACH*.55,true),rb=walk(ei,0,1,e.len+LG_REACH*.55,true);
        if(ra>left[e.a]&&!lgNodeFoe(L.N[e.a],k))left[e.a]=ra;if(rb>left[e.b]&&!lgNodeFoe(L.N[e.b],k))left[e.b]=rb;
        if(ra>cLeft[e.a]&&!lgNodeFoe(L.N[e.a],k))cLeft[e.a]=ra;if(rb>cLeft[e.b]&&!lgNodeFoe(L.N[e.b],k))cLeft[e.b]=rb;}}
        if(grew)spread();}
      for(const ei of capIds){if(capConn.has(ei))continue;const e=L.E[ei];walk(ei,0,1,e.len,false);}}
    const bead=[];for(const ei in C){const c=C[ei];c.v=lgIvNorm(c.v);c.d=lgIvNorm(c.d);const isC=connEdge.has(+ei);if(!isC&&c.v.length)c.iso=1;else c.iso=0;
      const e=L.E[ei],cm=e.cum,P=e.pts,fk=isC?1.45:.75;
      for(const [a,b2] of c.v)for(let s=a;s<=b2+.5;s+=LG_ROADW){let m=1;while(m<cm.length-1&&cm[m]<s)m++;const f=cm[m]>cm[m-1]?Math.max(0,Math.min(1,(s-cm[m-1])/(cm[m]-cm[m-1]))):0;
        bead.push({x:P[m-1][0]+(P[m][0]-P[m-1][0])*f,y:P[m-1][1]+(P[m][1]-P[m-1][1])*f,r:LG_ROADW,rd:1,f:fk,conn:isC?1:0,iso:isC?0:1});}}
    L.cov.push(C);L.bead.push(bead);L.conn.push(connEdge);L.cutPts.push([...cutMap.values()]);}
  let sg='';for(let k=0;k<Nt;k++){const C=L.cov[k];if(C)for(const ei in C){const c=C[ei];sg+=k+':'+ei+':'+(c.iso?1:0)+':'+c.v.map(q=>(q[0]|0)+'-'+(q[1]|0)).join(',')+'/'+c.d.length+';';}}if(sg!==L.csig){L.csig=sg;G.lgv=(G.lgv|0)+1;}}
// cheap test: has anything that moves the supply lines changed since the last lgCover? (enemy units on roads, buildings, captures)
function lgCoverSig(){const us=lgUnitSnap();let s='r'+(G.rubN|0)+',';
  for(let i=0,n=G.ents.length;i<n;i++){const e=G.ents[i];if(!e.dead&&e.isB&&e.built>=1&&e.team!=null)s+='b'+e.id+',';}
  const su=us.u,sei=us.ei,ss=us.s;
  for(let k=0,n=su.length;k<n;k++){const e=su[k];if(e.s.noAttack)continue;s+='u'+e.team+':'+sei[k]+':'+((ss[k]/60)|0)+',';}
  for(const o of G.oil||[])s+=o.dead?'x':(o.owner+1);if(G.lgd&&G.lgd.rc)for(const i in G.lgd.rc)s+='r'+i+':'+G.lgd.rc[i].o;return s;}
// is road edge i closed for team k: cratered, over a blown bridge, or held by an enemy roadblock
// fallen buildings on a road close it for supply until a Construction Vehicle clears the rubble (cached per rubble change)
function lgRubK(i){if(!G.rubN)return-1;const D=G.lgd,e=G.lg.E[i];if(!e)return-1;const ck=(G.gridV|0)+':'+(G.rubV|0)+':'+G.rubN;if(!D.rk||D.rkS!==ck){D.rk={};D.rkS=ck;}if(D.rk[i]!==undefined)return D.rk[i];let r=-1;const P=e.pts;for(let j=1;j<P.length&&r<0;j++){const L=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]),n=Math.max(1,Math.ceil(L/20));for(let q=0;q<=n;q++){const x=P[j-1][0]+(P[j][0]-P[j-1][0])*q/n,y=P[j-1][1]+(P[j][1]-P[j-1][1])*q/n;if(rubAt(x,y)){r=Math.floor(y/CELL)*GW+Math.floor(x/CELL);break;}}}D.rk[i]=r;return r;}
function lgBlkWhy(i,k){const D=G.lgd,c=D.cr[i];if(c&&c.t>G.t)return{why:'CRATER',x:c.x,y:c.y};
  if(G.rubN){const rk=lgRubK(i);if(rk>=0)return{why:'RUBBLE',x:(rk%GW)*CELL+CELL/2,y:((rk/GW)|0)*CELL+CELL/2};}
  const e=G.lg.E[i],B=G.map.bridges;if(e&&e.br)for(const b of e.br)if(B[b]&&B[b].dead)return{why:'BRIDGE DOWN',x:B[b].x,y:B[b].y};
  if(D.ck)for(const q of D.ck)if(q.ei===i&&!ally(q.team,k))return{why:'ROADBLOCK',x:q.x,y:q.y};
  if(lgRcFoe(i,k)&&e){const m=lgPoint(e,e.len/2);return{why:'ENEMY BLOCK',x:m[0],y:m[1]};}return null;}
function lgBlk(i,k){const D=G.lgd,c=D.cr[i];if(c&&c.t>G.t)return true;if(G.rubN&&lgRubK(i)>=0)return true;const e=G.lg.E[i],B=G.map.bridges;if(e&&e.br)for(const b of e.br)if(B[b]&&B[b].dead)return true;
  if(D.ck)for(const q of D.ck)if(q.ei===i&&!ally(q.team,k))return true;return false;}
function lgPortBlk(nd){if(MODE==='client')return !!(G.lgPb&&G.lgPb.has(nd.e));const e=G.byId.get(nd.e);return !!(e&&e.blk);}
function lgTick(st){if(!G.lg||!G.lgd)return;const L=G.lg,D=G.lgd;lgFix(D);L._inTick=true;if(L._us)L._us.t=-1;try{if(L.ref!==D||L.E.length!==L.n0+D.rb.length)lgSync();lgDyn();lgBridges(st);lgPorts();lgCkTick();lgAirTick();
  // craters heal on their own, six times faster with a friendly construction vehicle next to them
  for(const k of Object.keys(D.cr)){const c=D.cr[k];let rate=1;for(const e of nearby(c.x,c.y,170,LG_N))if(e.kind==='dozer'&&!e.dead&&Math.hypot(e.x-c.x,e.y-c.y)<170){rate=6;break;}c.t-=(rate-1)*st;if(c.t<=G.t){delete D.cr[k];D.v++;D.dm[k]=0;}}
  let s='';for(const k of Object.keys(D.cr))s+='c'+k;for(const t2 of G.teams)s+=t2.out?'o':'';s+='|'+D.rb.length+'|'+L.dsig+'|'+D.bv+'|';for(const q of D.ck)s+=q.id+',';for(let j=L.nS;j<L.N.length;j++)s+=lgPortBlk(L.N[j])?'b':'.';for(let j=L.nS;j<L.N.length;j++){const e=G.byId.get(L.N[j].e);if(e&&e.air>G.t)s+='a'+j;}for(const T of G.teams)s+=hqOf(T.id)?'h':'-';
  if(s!==L.sig||!L.reach){L.sig=s;lgCompute();
    for(let j=L.nS;j<L.N.length;j++){const e=G.byId.get(L.N[j].e);if(!e||e.kind!=='depot')continue;if(e.lcut&&!e.lcut0)log(e.team,'A forward Supply Depot is CUT OFF from your supply network - half range until a road links it again.','bad');else if(!e.lcut&&e.lcut0)log(e.team,'Your forward Supply Depot is back on the supply network.','g');e.lcut0=e.lcut;}}
  if(L.reach){L.cvT=(L.cvT||0)+st;if(L.cvT>=1){L.cvT=0;const cs=lgCoverSig();if(cs!==L.cvs){L.cvs=cs;lgCover();}}}
  lgRoadCap(st);lgJobs(st);}finally{L._inTick=false;}}

/* ---------- CAPTURABLE ROADS (Abdullah 2026-11-14 18:40 "Make it so that units can capture roads": sections, any ground unit) ----------
   A SECTION = one edge of the road graph (between two crossroads / bases / depots / road ends). D.rc[edge] = {o: owner team or -1, c: team now capturing,
   p: progress 0..1, ct: contested 0/1}. Ground units of one side standing within LG_CUTR of a section nobody of theirs holds, with no enemy ground unit on it, capture it in
   ~10 s (LG_RCT; more units = faster, like derricks; contested = paused; progress fades when left alone). A section covered by a side's HQ/depot reach counts as that side's
   until someone takes it. A held section connected to a hub is full supply area (lgCover) and passes reach forward; an isolated held section keeps local supply only.
   Host only, once a second, no RNG; clients get D.rc in the lg pack. */
const LG_RCT=10;
function lgRcFoe(i,k){const D=G.lgd,q=D&&D.rc&&D.rc[i];return !!(q&&q.o>=0&&q.o<G.teams.length&&!ally(q.o,k));}
// who holds section i right now: explicit owner, else the sole side whose HQ/depot reach covers the whole section, else -1
function lgRcOwner(i){const D=G.lgd,q=D.rc&&D.rc[i];if(q&&q.o>=0)return q.o;const L=G.lg,C=L.cov,e=L.E[i];if(C&&e){let o=-1,full=false;for(let k=0;k<C.length;k++){const c=C[k]&&C[k][i];if(!c||!c.v.length||G.teams[k].reb)continue;if(o>=0&&!ally(o,k))return -1;o=k;if(c.v.some(v=>v[0]<=2&&v[1]>=e.len-2))full=true;}return full?o:-1;}return -1;}
function lgRoadCap(st){if(MODE==='client')return;const L=G.lg,D=G.lgd;if(!L||!D||!L.E.length)return;lgFix(D);L.rcA=(L.rcA||0)+st;if(L.rcA<1)return;const dt=L.rcA;L.rcA=0;
  const Nt=G.teams.length,NE=L.E.length;if(!L.rcN||L.rcN.length!==NE*Nt)L.rcN=new Int16Array(NE*Nt);const N=L.rcN;N.fill(0);let any=false;
  const us=lgUnitSnap(),su=us.u,sei=us.ei,E=L.E;
  for(let idx=0,nu=su.length;idx<nu;idx++){const u=su[idx],t=u.team;if(t==null||t<0||t>=Nt||G.teams[t].reb||G.teams[t].out)continue;
    const i=sei[idx];if(E[i].a===E[i].b)continue;N[i*Nt+t]++;any=true;}
  let ch=false;
  for(const k of Object.keys(D.rc)){const q=D.rc[k];q.ct=0;if(q.p>0&&!(any&&N[k*Nt+q.c]>0)){q.p=Math.max(0,q.p-.05*dt);if(q.p<=0)q.c=-1;}}
  if(any)for(let i=0;i<NE;i++){let a=-1,na=0,foe=false;for(let t=0;t<Nt;t++){const n=N[i*Nt+t];if(n>na){na=n;a=t;}}if(a<0)continue;
    for(let t=0;t<Nt;t++)if(N[i*Nt+t]&&!ally(t,a)){foe=true;break;}
    if(foe){const q=D.rc[i]||(D.rc[i]={o:-1,c:-1,p:0,ct:0});q.ct=1;continue;}   // contested: paused
    const own=lgRcOwner(i);if(own>=0&&ally(own,a))continue;
    let q=D.rc[i];if(!q)q=D.rc[i]={o:-1,c:-1,p:0,ct:0};
    if(q.c!==a&&q.c>=0&&!ally(q.c,a)){q.p=Math.max(0,q.p-.25*dt);if(q.p<=0)q.c=a;continue;}
    q.c=a;q.p+=dt/LG_RCT*(1+.5*(Math.min(na,6)-1));
    if(q.p>=1){const prev=own;q.o=a;q.p=0;q.c=-1;q.ct=0;ch=true;D.v++;log(a,'Road captured.','g');if(prev>=0&&!ally(prev,a))log(prev,'Road lost.','bad');}}
  if(ch){L.cvs=null;if(L.reach&&L.cov)lgCover();}}
// ---- building roads (to a forward depot: lgRoadTo) ----
function lgPoint(job,s){const P=job.pts;let acc=0;for(let i=1;i<P.length;i++){const L=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(acc+L>=s){const f=L?(s-acc)/L:0;return[P[i-1][0]+(P[i][0]-P[i-1][0])*f,P[i-1][1]+(P[i][1]-P[i-1][1])*f];}acc+=L;}return P[P.length-1];}
function dozeRoad(u,dt){const o=u.order;if(!o||o.type!=='road')return false;const D=G.lgd,job=D&&D.job.find(j=>j.id===o.job);if(!job||job.done){u.order=null;return false;}
  const fp=lgPoint(job,job.prog),d=Math.hypot(fp[0]-u.x,fp[1]-u.y);if(d>70){navTo(u,fp[0],fp[1],dt);return true;}
  const T=G.teams[u.team],cost=LG_COST*LG_SPD*dt;if(T.credits<cost){u.rn=(u.rn||0)+dt;if(u.rn>8){u.order=null;log(u.team,'Not enough supplies to keep building the road.','w');}return true;}u.rn=0;
  T.credits-=cost;job.prog=Math.min(job.len,job.prog+LG_SPD*dt);job.t=G.t;u.building=true;u.ang=Math.atan2(fp[1]-u.y,fp[0]-u.x);u.lastFire=G.t;return true;}
function lgJobs(st){const D=G.lgd;let ch=0;for(const j of D.job){if(j.done)continue;if(j.prog>=j.len-.5){j.done=1;ch=1;D.rb.push({a:j.a,b:j.b,pts:j.pts,team:j.team});D.v++;lgSync();
      log(j.team,'Road finished - the depot is on your supply network.','g');for(const u of G.ents)if(u.order&&u.order.type==='road'&&u.order.job===j.id)u.order=null;}
    else if(G.t-(j.t||G.t)>200&&!G.ents.some(u=>!u.dead&&u.order&&u.order.type==='road'&&u.order.job===j.id)){j.dead=1;ch=1;}}
  if(ch){D.job=D.job.filter(j=>!j.done&&!j.dead);D.v++;}}
// ---- road warfare: big blasts crater a road ----
function lgBlast(x,y,r,dmg,wpn,team){const L=G.lg,D=G.lgd;if(!L||!D||r<22||dmg<25)return;const K=wpn==='bomb'||wpn==='super'||wpn==='missile'||wpn==='shell'||wpn==='boom'?1:.35;lgFix(D);
  {const B=G.map.bridges||[],KB=wpn==='bomb'||wpn==='super'||wpn==='missile'?1:wpn==='shell'||wpn==='boom'?.45:.15;for(let i=0;i<B.length;i++){const b=B[i];if(b.dead)continue;const dx=x-b.x,dy=y-b.y;
    if(Math.abs(dx*b.t[0]+dy*b.t[1])>44+r*.3||Math.abs(dx*b.n[0]+dy*b.n[1])>b.h+r*.3)continue;const s=D.bd[i]||(D.bd[i]={});if(s.hp==null)s.hp=lgBrMax(b);s.hp-=Math.min(400,dmg)*KB;D.v++;if(s.hp<=0)lgBridgeDown(i,team==null?-1:team);}}
  for(let i=0;i<L.E.length;i++){const e=L.E[i],b=e.bb,m=r*.7+14;if(x<b[0]-m||x>b[2]+m||y<b[1]-m||y>b[3]+m)continue;if(D.cr[i])continue;let bd=1e9,bx=0,by=0;const P=e.pts;
    for(let j=1;j<P.length;j++){const ax=P[j-1][0],ay=P[j-1][1],dx=P[j][0]-ax,dy=P[j][1]-ay,l2=dx*dx+dy*dy||1;const f=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),px=ax+dx*f,py=ay+dy*f,d=Math.hypot(px-x,py-y);if(d<bd){bd=d;bx=px;by=py;}}
    if(bd>m)continue;D.dm[i]=(D.dm[i]||0)+Math.min(300,dmg)*K;
    if(D.dm[i]>=LG_CRATER_HP){D.dm[i]=0;D.cr[i]={x:Math.round(bx),y:Math.round(by),t:G.t+LG_CRATER_T};D.v++;FXE('boom',[bx|0,by|0,18,1]);
      for(let k=0;k<G.teams.length;k++){const C=L.cov&&L.cov[k];if(C&&C[i]&&C[i].v.length&&!G.teams[k].reb)log(k,'A road on your supply lines is cratered - the line is cut behind it. A Construction Vehicle repairs it fast.','w',bx,by);}}}}
// ---- AI: keeps its supply lines open (Battle AI plans around supply) ----
function lgAI(T){lgAI2(T);}
function lgAI2(T){if(!G.lgd||!G.lg.reach||T.ai.d<1||G.t<200)return;const D=G.lgd,L=G.lg,id=T.id,t=T.ai.t;lgFix(D);
  const idleDoz=()=>G.ents.filter(u=>u.team===id&&u.kind==='dozer'&&!u.dead&&!u.order);
  // a crater on its own supply lines: send an idle Construction Vehicle to fill it (6x faster than waiting)
  if(t%6===1){const C=L.cov&&L.cov[id];if(C)for(const k of Object.keys(D.cr)){const c=D.cr[k];if(!(c.t>G.t)||!C[k]||!(C[k].v.length||C[k].d.length))continue;let nearDz=false;for(const u of nearby(c.x,c.y,200,LG_N))if(u.team===id&&u.kind==='dozer'&&!u.dead&&Math.hypot(u.x-c.x,u.y-c.y)<200){nearDz=true;break;}if(nearDz)continue;const dz=idleDoz();if(dz.length){setMove(dz[0],c.x,c.y,'move');break;}}}
  // rubble on its own supply roads: an idle Construction Vehicle goes and clears it
  if(t%6===4&&G.rubN){const hq=hqOf(id);if(hq)for(let i=0;i<L.E.length;i++){const k=lgRubK(i);if(k<0)continue;const x=(k%GW)*CELL+CELL/2,y=((k/GW)|0)*CELL+CELL/2;if(Math.hypot(x-hq.x,y-hq.y)>1500)continue;if(G.ents.some(u=>u.team===id&&u.kind==='dozer'&&!u.dead&&u.order&&u.order.type==='clr'&&u.order.k===k))break;const dz=idleDoz();if(dz.length){dz[0].order={type:'clr',k};dz[0].path=null;}break;}}
  // guard its own supply lines: enemy troops standing on one of its roads -> a few idle soldiers attack-move there (Abdullah 2026-11-13 20:43)
  // cut the enemy's: now and then a small idle squad goes to stand on an enemy supply road away from the enemy base
  if(t%5===2&&L.cov&&L.cov[id]){const idle=G.ents.filter(u=>u.team===id&&!u.dead&&!u.isB&&!u.inTun&&u.s&&u.s.dom==='ground'&&!u.s.noAttack&&u.kind!=='harv'&&u.kind!=='dozer'&&!u.order&&!u.target&&!u.amb&&!(u.rout>G.t));
    if(idle.length){const C=L.cov[id],cut=lgCuts(id);let gp=null;for(const ei in cut){const c=C[ei];if(!c)continue;const x=cut[ei].find(q=>c.d.some(v=>Math.abs(v[0]-q)<4)||c.v.some(v=>Math.abs(v[1]-q)<4));if(x!=null){gp=lgPoint(L.E[ei],x);break;}}
      if(gp){for(const u of idle.slice(0,4))setMove(u,gp[0]+((u.id%5)-2)*16,gp[1]+((u.id%3)-1)*16,'amove');}
      else if(T.ai.d>=1&&t%15===7&&idle.length>=4){const hq=hqOf(id);let best=null,bd=1e18;
        for(let k=0;k<G.teams.length;k++){if(ally(k,id)||!L.cov[k]||G.teams[k].reb)continue;const eh=hqOf(k);for(const ei in L.cov[k]){const c=L.cov[k][ei];for(const v of c.v){const p=lgPoint(L.E[ei],(v[0]+v[1])/2);if(eh&&Math.hypot(p[0]-eh.x,p[1]-eh.y)<900)continue;const d=hq?Math.hypot(p[0]-hq.x,p[1]-hq.y):0;if(d<bd){bd=d;best=p;}}}}
        if(best)for(const u of idle.filter(u=>isInf(u.s)).slice(0,3))setMove(u,best[0]+((u.id%5)-2)*14,best[1]+((u.id%3)-1)*14,'amove');}}}
  // capture roads (lgRoadCap): retake a section the enemy holds near its base, else walk a small idle squad onto the nearest section toward the enemy that is not yet its own
  if(t%7===3&&G.lg.E.length){const hq=hqOf(id);if(hq){const idle=G.ents.filter(u=>u.team===id&&!u.dead&&!u.isB&&!u.inTun&&u.s&&u.s.dom==='ground'&&!u.s.noAttack&&u.kind!=='harv'&&u.kind!=='dozer'&&!u.order&&!u.target&&!u.amb&&!(u.rout>G.t));
      if(idle.length>=3){let eh=null,ed=1e18;for(let k=0;k<G.teams.length;k++){if(ally(k,id)||G.teams[k].reb||G.teams[k].out)continue;const h=hqOf(k),d=h?Math.hypot(h.x-hq.x,h.y-hq.y):1e18;if(h&&d<ed){ed=d;eh=h;}}
        let best=null,bs=1e18;for(let i=0;i<L.E.length;i++){const e=L.E[i];if(e.a===e.b||lgBlk(i,id))continue;const o=lgRcOwner(i);if(o>=0&&ally(o,id))continue;const p=lgPoint(e,e.len/2),dh=Math.hypot(p[0]-hq.x,p[1]-hq.y);if(dh>2200)continue;
          const q=D.rc[i],lost=q&&q.o>=0&&!ally(q.o,id);const sc=lost?dh-5000:(eh?Math.hypot(p[0]-eh.x,p[1]-eh.y):dh);if(sc<bs){bs=sc;best=p;}}
        if(best)for(const u of idle.slice(0,4))setMove(u,best[0]+((u.id%5)-2)*14,best[1]+((u.id%3)-1)*14,'amove');}}}
  // a forward depot that is cut off or not linked: build a road to it
  if(t%17===8&&T.credits>1000&&!D.job.some(j=>j.team===id)){for(let j=L.nS;j<L.N.length;j++){const nd=L.N[j];if(nd.tm!==id||nd.port)continue;const e=G.byId.get(nd.e);if(e&&e.lcut){lgCmd(id,{k:'droad',tid:e.id,ids:[]});break;}}}
  // rebuild a blown bridge in its own (or neutral) land
  if(t%9===4&&T.credits>1300){const B=G.map.bridges;for(let i=0;i<B.length;i++){const b=B[i];if(!b.dead)continue;const C=L.cov&&L.cov[id];if(!C||!L.E.some((e,ei)=>C[ei]&&(C[ei].v.length||C[ei].d.length)&&e.br&&e.br.includes(i)))continue;
      if(G.ents.some(u=>u.order&&u.order.type==='lgj'&&u.order.bi===i))continue;const dz=idleDoz();if(dz.length){lgCmd(id,{k:'fixb',x:b.x,y:b.y,ids:[dz[0].id]});break;}}}
  // checkpoints and mines on the roads leaving its base and depots toward an enemy
  if((t%11===5&&T.credits>1500&&D.ck.filter(q=>q.team===id).length<2)||(t%13===7&&T.credits>1700&&D.mn.filter(m=>m.team===id).length<4)){const ck=t%11===5;
    const dz=idleDoz();if(dz.length){let best=null,bs=1e18;
      for(let i=0;i<L.E.length;i++){const e=L.E[i];if(e.a===e.b||lgBlk(i,id))continue;for(const [mn,on] of [[e.a,e.b],[e.b,e.a]]){const A=L.N[mn],Bn=L.N[on];if(!((A.b>=0||A.e)&&lgNodeOwn(A,id))||lgNodeOwn(Bn,id))continue;if(!ck&&!lgNodeFoe(Bn,id))continue;
          const f=ck?.3:.45,sp=mn===e.a?e.len*f:e.len*(1-f),p=lgPoint(e,sp);if(D.ck.some(q=>Math.hypot(q.x-p[0],q.y-p[1])<300)||D.mn.some(m=>Math.hypot(m.x-p[0],m.y-p[1])<200))continue;
          const sc=Math.hypot(p[0]-dz[0].x,p[1]-dz[0].y)+i;if(sc<bs){bs=sc;best=p;}}}
      if(best)lgCmd(id,{k:ck?'ckpt':'mine',x:best[0],y:best[1],ids:[dz[0].id]});}}
  // Hard: blow a bridge in its own land when a big enemy force is about to cross and few of its own troops are near
  if(T.ai.d>=2&&t%10===6&&T.credits>800){const B=G.map.bridges;for(let i=0;i<B.length;i++){const b=B[i],s=D.bd[i];if(b.dead||(s&&s.ch)||!(L.cov&&L.cov[id]&&L.E.some((e,ei)=>L.cov[id][ei]&&L.cov[id][ei].v.length&&e.br&&e.br.includes(i))))continue;let en=0,fr=0;
      for(const e of nearby(b.x,b.y,700,LG_N)){if(e.dead||e.isB||!e.s||e.s.dom!=='ground'||e.team==null||e.team<0)continue;if(ally(e.team,id)){if(Math.hypot(e.x-b.x,e.y-b.y)<400)fr++;}else en++;}
      if(en>=6&&fr<3&&!G.ents.some(u=>u.order&&u.order.type==='lgj'&&u.order.bi===i)){const dz=G.ents.filter(u=>u.team===id&&u.kind==='dozer'&&!u.dead&&Math.hypot(u.x-b.x,u.y-b.y)<1600);if(dz.length){lgCmd(id,{k:'demo',x:b.x,y:b.y,ids:[dz[0].id]});break;}}}}}

// ---- network packs (host -> clients, only the dynamic part; lives in teamGlobals) ----
function lgPack(){const D=G.lgd;if(!D)return 0;lgFix(D);const L=G.lg,B=G.map.bridges||[],dy=[];for(let j=L.nS;j<L.N.length;j++){const e=G.byId.get(L.N[j].e);if(e)dy.push(e);}return{rb:D.rb.map(r=>[r.a,r.b,r.team,r.pts.flat(),r.dp||0]),mn:D.mn.map(m=>[m.id,m.team,m.x,m.y]),ck:D.ck.map(q=>[q.id,q.team,q.x,q.y,q.ei]),pt:D.pt.map(p=>[p.x,p.y,p.h,p.nx,p.ny,p.team]),bv:D.bv,bd:Object.keys(D.bd).map(k=>{const q=D.bd[k],c=q.ch;return[+k,q.dead?1:0,q.hp==null?100:Math.round(100*q.hp/lgBrMax(B[k])),c?Math.max(0,Math.ceil(c.t-G.t)):-1,c?c.team:-1,c?c.x:0,c?c.y:0];}),dc:dy.filter(e=>e.lcut).map(e=>e.id),pb:dy.filter(e=>e.blk).map(e=>e.id),cr:Object.keys(D.cr).map(k=>[+k,D.cr[k].x,D.cr[k].y,Math.round(D.cr[k].t-G.t)]),rc:Object.keys(D.rc).map(k=>{const q=D.rc[k];return[+k,q.o,q.c,Math.round(q.p*100),q.ct?1:0];}),jb:D.job.map(j=>[j.id,j.team,j.a,j.b,Math.round(j.len),Math.round(j.prog/20)*20,j.pts.flat()])};}
function lgApply(d){const D=G.lgd;if(!D||!d||typeof d!=='object')return;const un=a=>{const o=[];for(let i=0;i+1<a.length;i+=2)o.push([a[i],a[i+1]]);return o;};
  lgFix(D);let rs=0;if((d.rb||[]).length!==D.rb.length){D.rb=d.rb.map(r=>({a:r[0],b:r[1],team:r[2],pts:un(r[3]),dp:r[4]||0}));D.v++;rs=1;}
  D.mn=(d.mn||[]).map(m=>({id:m[0],team:m[1],x:m[2],y:m[3]}));D.ck=(d.ck||[]).map(q=>({id:q[0],team:q[1],x:q[2],y:q[3],ei:q[4],dg:[]}));
  if((d.pt||[]).length!==D.pt.length){D.pt=(d.pt||[]).map(p=>({x:p[0],y:p[1],h:p[2],nx:p[3],ny:p[4],team:p[5]}));rs=1;}
  D.bd={};for(const b of d.bd||[])D.bd[b[0]]={dead:b[1],hpp:b[2],ch:b[3]>=0?{t:G.t+b[3],team:b[4],x:b[5],y:b[6]}:null};if((d.bv|0)!==D.bv){D.bv=d.bv|0;rs=1;}
  G.lgDc=new Set(d.dc||[]);G.lgPb=new Set(d.pb||[]);if(rs)lgSync();
  {const o={};for(const q of d.rc||[])o[q[0]]={o:q[1],c:q[2],p:q[3]/100,ct:q[4]?1:0};D.rc=o;}
  D.cr={};for(const c of d.cr||[])D.cr[c[0]]={x:c[1],y:c[2],t:G.t+c[3]};D.job=(d.jb||[]).map(j=>({id:j[0],team:j[1],a:j[2],b:j[3],len:j[4],prog:j[5],pts:un(j[6]),done:0}));
  if(MODE==='client'&&G.lg.nS!=null){lgDyn();lgCompute();for(let j=G.lg.nS;j<G.lg.N.length;j++){const e=G.byId.get(G.lg.N[j].e);if(e)e.lcut=G.lgDc.has(e.id)?1:0;}lgCover();}
  G.lgv=(G.lgv|0)+1;}

/* ---------- LOGISTICS stage 5b-9 (orch/logistics3, 2026-11-05) ----------
   5b DEPOTS + PORTS as network nodes: every finished Supply Depot and Shipyard is a node. It joins the road graph on its own when it stands
      within 240 of a road (linked to both ends of that road) or 320 of a town/base; otherwise build a road to it (depot panel). A depot that
      can't reach your base is CUT OFF (half supply range, weaker territory). Convoys also deliver to depots: a STOCKED depot patches up
      troops and vehicles around it. The depot panel can make it the army's rally point (new units gather there).
   6  ROAD WARFARE (Construction Vehicle): MINES on a road (hidden from the enemy, blow up the first enemy vehicle; enemy engineers clear them),
      CHECKPOINTS (sandbags both sides of a road: enemy supply can't use that road while it stands; it collects a toll while the road is
      on your network).
   7  BRIDGES: every bridge has hit points (bombs / missiles / shells wear it down) and engineers can rig one with charges that blow after
      30 s (enemy infantry or engineers standing on the charges for 5 s clear them). A blown bridge drops everything on it into the river,
      closes the crossing for ground units (the path grid flips its cells to water, the route caches rebuild, ships can pass) and cuts
      any road over it. Engineers rebuild it (40 s) or lay a PONTOON bridge across any narrow river away from other bridges (20 s).
   8  PORTS + BLOCKADE: an unblockaded port is a supply source for the road network and earns sea trade; enemy warships near it with none
      of yours = BLOCKADED (no trade, no sea supply).
   9  AIRLIFT: a Transport Helicopter flies supplies to one of your towns or depots: it is stocked, and a cut-off one counts as supplied for 2 min.
   All host-side and deterministic (no random numbers); clients get it all in the lg pack. Same numbers for every nation. */
const LGC={mine:100,ckpt:250,demo:200,fixb:500,pont:300},LGT={mine:3,ckpt:8,demo:4,fixb:40,pont:20};
const LG_MINE_MAX=8,LG_CK_MAX=3,LG_PONT_MAX=2,LG_CHG=30,LG_AIRC=150,LG_AIRT=120,LG_N=[];
function lgFix(D){if(!D.mn){D.mn=[];D.ck=[];D.bd={};D.pt=[];D.bv=0;}if(!D.rc)D.rc={};}
function lgBrMax(b){return b&&b.pont?800:2400;}
// closest point of a road polyline: distance, arc-length position, point, direction
const _LG_P={d:0,s:0,x:0,y:0,a:0};
function lgProj(e,x,y,ang){const P=e.pts;let bd=1e18,bs=0,bx=0,by=0,bdx=0,bdy=0;for(let j=1;j<P.length;j++){const ax=P[j-1][0],ay=P[j-1][1],dx=P[j][0]-ax,dy=P[j][1]-ay,l2=dx*dx+dy*dy||1;
    const f=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),px=ax+dx*f,py=ay+dy*f,dd=(px-x)*(px-x)+(py-y)*(py-y);if(dd<bd){bd=dd;bs=e.cum[j-1]+Math.sqrt(l2)*f;bx=px;by=py;bdx=dx;bdy=dy;}}
  const o=_LG_P;o.d=Math.sqrt(bd);o.s=bs;o.x=bx;o.y=by;o.a=ang?Math.atan2(bdy,bdx):0;return o;}
function lgEdgeBr(e,B){const o=[];for(let i=0;i<B.length;i++){const b=B[i],bb=e.bb,m=b.h+50;if(b.x<bb[0]-m||b.x>bb[2]+m||b.y<bb[1]-m||b.y>bb[3]+m)continue;const P=e.pts;let hit=false;
    for(let j=1;j<P.length&&!hit;j++){const L=Math.hypot(P[j][0]-P[j-1][0],P[j][1]-P[j-1][1]),k=Math.max(1,Math.ceil(L/16));for(let q=0;q<=k;q++){const x=P[j-1][0]+(P[j][0]-P[j-1][0])*q/k,y=P[j-1][1]+(P[j][1]-P[j-1][1])*q/k,dx=x-b.x,dy=y-b.y;
        if(Math.abs(dx*b.t[0]+dy*b.t[1])<40&&Math.abs(dx*b.n[0]+dy*b.n[1])<b.h-20){hit=true;break;}}}if(hit)o.push(i);}return o;}
// implicit links of depot / port nodes: to both ends of any road passing within 240, and to towns / bases within 320
function lgLinks(){const L=G.lg,B=(G.map&&G.map.bridges)||[];L.dl=[];for(const e of L.E)e.br=lgEdgeBr(e,B);
  for(let j=L.nS;j<L.N.length;j++){const nd=L.N[j],o=[],near=lgEdgesNear(nd.x,nd.y,240);
    for(let ni=0;ni<near.length;ni++){const i=near[ni],e=L.E[i],b=e.bb;if(e.a===e.b||e.a===j||e.b===j)continue;if(nd.x<b[0]-240||nd.x>b[2]+240||nd.y<b[1]-240||nd.y>b[3]+240)continue;const q=lgProj(e,nd.x,nd.y);if(q.d<240){o.push([e.a,i,q.s]);o.push([e.b,i,q.s]);}}
    for(let m=0;m<L.nS;m++)if(Math.hypot(L.N[m].x-nd.x,L.N[m].y-nd.y)<320)o.push([m,-1,0]);
    L.dl[j]=o;}}
// dynamic nodes: finished depots and shipyards (rebuilt only when that set changes)
function lgDyn(){const L=G.lg;if(L.nS==null)return;const list=[];for(const e of G.ents){if(e.dead||!e.isB||(e.kind!=='depot'&&e.kind!=='shipyard')||e.built<1||e.team==null||e.team<0||e.team>=G.teams.length||G.teams[e.team].reb)continue;list.push(e);}
  list.sort((a,b)=>a.id-b.id);let sg='';for(const e of list)sg+=e.id+',';if(sg===L.dsig)return;L.dsig=sg;L.N.length=L.nS;L.en={};
  for(const e of list){L.N.push({x:e.x,y:e.y,b:-1,t:-1,e:e.id,tm:e.team,port:e.kind==='shipyard'?1:0});L.en[e.id]=L.N.length-1;}
  lgSync();L.sig='';}
// ---- bridges ----
function lgBrObj(p){const n=[p.nx,p.ny],t=[p.ny,-p.nx];return{x:p.x,y:p.y,h:p.h,n,t,a:[p.x-n[0]*p.h,p.y-n[1]*p.h],b:[p.x+n[0]*p.h,p.y+n[1]*p.h],pont:1,team:p.team};}
function lgPontSync(){const L=G.lg,D=G.lgd,B=G.map&&G.map.bridges;if(!B||L.nB0==null)return;for(let i=B.length-L.nB0;i<D.pt.length;i++)B.push(lgBrObj(D.pt[i]));}
// the path-grid cells a bridge deck covers (same rule the map uses when it lays the bridges)
function lgBrCells(b){if(b._c)return b._c;const o=[],M=G.map,R=b.h+60;const x0=Math.max(0,Math.floor((b.x-R)/CELL)),x1=Math.min(GW-1,Math.floor((b.x+R)/CELL)),y0=Math.max(0,Math.floor((b.y-R)/CELL)),y1=Math.min(GH-1,Math.floor((b.y+R)/CELL));
  for(let cy=y0;cy<=y1;cy++)for(let cx=x0;cx<=x1;cx++){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;if(!M.isWater(x,y))continue;const dx=x-b.x,dy=y-b.y;if(Math.abs(dx*b.t[0]+dy*b.t[1])<36&&Math.abs(dx*b.n[0]+dy*b.n[1])<b.h+10)o.push(cy*GW+cx);}
  return b._c=o;}
// write the bridge states into the path grid (2 = deck, 4 = blown: water for ships, closed to ground units); idempotent, only on change
function lgBrApply(){const D=G.lgd,L=G.lg,B=G.map&&G.map.bridges,g=G.grid;if(!B||!g||!D||L.bvA===D.bv)return;L.bvA=D.bv;
  for(let i=0;i<B.length;i++){const s=D.bd[i];B[i].dead=s&&s.dead?1:0;}
  const v0=G.gridV|0,v1=v0+1;
  for(let i=0;i<B.length;i++)if(B[i].dead)for(const c of lgBrCells(B[i]))if(g[c]===2)g[c]=4;
  for(let i=0;i<B.length;i++)if(!B[i].dead)for(const c of lgBrCells(B[i]))if(g[c]===4||g[c]===1)g[c]=2;
  G.gridV=v1;if(typeof P_REG!=='undefined'){const RN=P_REG.naval;if(RN&&RN.g===g&&RN.v===v0&&RN.a.length===GW*GH)RN.v=v1;}
  if(L.E)for(const e of L.E)e.br=lgEdgeBr(e,B);L.sig='';}
function lgNearBr(x,y,R){const B=G.map.bridges||[];let bi=-1,bd=R;for(let i=0;i<B.length;i++){const b=B[i],dx=x-b.x,dy=y-b.y,u=Math.max(0,Math.abs(dx*b.n[0]+dy*b.n[1])-b.h),w=Math.abs(dx*b.t[0]+dy*b.t[1]),d=Math.hypot(u,w);if(d<bd){bd=d;bi=i;}}return bi;}
function lgNearRoad(x,y,R){const L=G.lg;let best=null,bd=R;const near=lgEdgesNear(x,y,R);for(let ni=0;ni<near.length;ni++){const i=near[ni],e=L.E[i],b=e.bb;if(x<b[0]-R||x>b[2]+R||y<b[1]-R||y>b[3]+R)continue;const q=lgProj(e,x,y,true);if(q.d<bd){bd=q.d;best={d:q.d,s:q.s,x:q.x,y:q.y,a:q.a,i};}}
  if(best&&!passXY('ground',best.x,best.y))return null;return best;}
// a pontoon crossing: perpendicular to the nearest river, short enough, not next to another bridge
function lgPontPlan(x,y){const M=G.map;if(!M.isWater(x,y))return null;let bt=null,bd=1e18;for(const rv of M.rivers||[]){const P=rv.pts;for(let i=1;i<P.length;i++){const ax=P[i-1][0],ay=P[i-1][1],dx=P[i][0]-ax,dy=P[i][1]-ay,l2=dx*dx+dy*dy||1,f=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/l2)),d=Math.hypot(ax+dx*f-x,ay+dy*f-y);if(d<bd){bd=d;const l=Math.sqrt(l2);bt=[dx/l,dy/l];}}}
  if(!bt||bd>420)return null;const n=[+(-bt[1]).toFixed(4),+bt[0].toFixed(4)];let h=40;while(h<300&&(M.edge(x+n[0]*h,y+n[1]*h)>-8||M.edge(x-n[0]*h,y-n[1]*h)>-8))h+=8;if(h>=300)return null;h+=26;
  for(const b of M.bridges)if(Math.hypot(b.x-x,b.y-y)<260)return null;
  for(const s of [-1,1])if(!passXY('ground',x+n[0]*h*s,y+n[1]*h*s)&&!nearestPassXY('ground',x+n[0]*h*s,y+n[1]*h*s))return null;
  return{x:Math.round(x),y:Math.round(y),h,n};}
function lgBridgeDown(i,team){const D=G.lgd,b=G.map.bridges[i];if(!b)return;const s=D.bd[i]||(D.bd[i]={});if(s.dead)return;s.dead=1;s.hp=0;s.ch=null;D.bv++;D.v++;lgBrApply();
  const cs=new Set(lgBrCells(b));for(const e of G.ents){if(e.dead||e.isB||!e.s||e.s.dom!=='ground'||e.inTun)continue;const c=Math.floor(e.y/CELL)*GW+Math.floor(e.x/CELL);if(cs.has(c))applyDmg(e,e.hp+999,'bomb',team,null,1);else if(e.path&&Math.abs(e.x-b.x)<2600&&Math.abs(e.y-b.y)<2600)e.path=null;}
  for(const f of [-.6,0,.6])FXE('boom',[Math.round(b.x+b.n[0]*b.h*f),Math.round(b.y+b.n[1]*b.h*f),26,1]);
  for(const T of G.teams)if(!T.reb&&!T.out){log(T.id,(b.pont?'A pontoon bridge':'A bridge')+' has been destroyed - that crossing is closed to ground forces.',team>=0&&ally(T.id,team)?'g':'bad');FXE('tping',[T.id,b.x|0,b.y|0,0]);}}
function lgBridges(st){const D=G.lgd;for(const k of Object.keys(D.bd)){const s=D.bd[k],c=s.ch;if(!c||s.dead)continue;let df=false;
    for(const e of nearby(c.x,c.y,60,LG_N))if(!e.dead&&!e.isB&&e.team!=null&&e.team>=0&&!ally(e.team,c.team)&&e.s&&e.s.dom==='ground'&&(e.kind==='dozer'||isInf(e.s))&&Math.hypot(e.x-c.x,e.y-c.y)<60){df=true;break;}
    if(df){c.df=(c.df||0)+st;if(c.df>=5){s.ch=null;D.v++;log(c.team,'The enemy cleared our charges from the bridge.','w');FXE('txt',[c.x|0,c.y|0,'CHARGES CLEARED',c.team,-2]);continue;}}else c.df=0;
    if(G.t>=c.t)lgBridgeDown(+k,c.team);}}
// ---- ports + blockade ----
function lgPorts(){for(const e of G.ents){if(e.dead||!e.isB||e.kind!=='shipyard'||e.built<1)continue;let en=0,fr=0;
    for(const u of nearby(e.x,e.y,650,LG_N)){if(u.dead||u.isB||!u.s||u.s.dom!=='naval'||u.team==null||u.team<0)continue;if(Math.hypot(u.x-e.x,u.y-e.y)>650)continue;if(ally(u.team,e.team))fr++;else en++;}
    const b=en>0&&fr===0?1:0;if(b!==(e.blk|0)){e.blk=b;G.lgd.v++;log(e.team,b?'Your port is BLOCKADED by enemy warships - its supply lines are cut to half until you break it.':'The blockade of your port is broken - its supply lines are back.',b?'bad':'g');if(b)FXE('tping',[e.team,e.x|0,e.y|0,0]);}}}
// ---- roadblocks ----
function lgCkTick(){const D=G.lgd;if(!D.ck.length)return;const ids=new Set();for(const d of G.dug||[])ids.add(d.id);const n0=D.ck.length;
  D.ck=D.ck.filter(q=>{const ok=q.dg.some(i=>ids.has(i));if(!ok)log(q.team,'One of your roadblocks was destroyed.','w');return ok;});if(D.ck.length!==n0)D.v++;}
// ---- mines: checked every step (vehicles are fast) ----
function lgMines(dt){const D=G.lgd;if(!D||!D.mn||!D.mn.length)return;for(let i=D.mn.length-1;i>=0;i--){const m=D.mn[i];let hit=null,clr=false;
    for(const e of nearby(m.x,m.y,70,LG_N)){if(e.dead||e.isB||e.team==null||e.team<0||ally(e.team,m.team)||!e.s||e.s.dom!=='ground'||e.inTun)continue;const d=Math.hypot(e.x-m.x,e.y-m.y);
      if(e.kind==='dozer'){if(d<70){m.cl=(m.cl||0)+dt;if(m.cl>3){clr=e.team;break;}}continue;}if(isInf(e.s))continue;if(d<e.r+14){hit=e;break;}}
    if(clr!==false){D.mn.splice(i,1);D.v++;log(clr,'Engineers cleared an enemy mine from the road.','g');log(m.team,'The enemy cleared one of our road mines.','w');FXE('txt',[m.x|0,m.y|0,'MINE CLEARED',clr,-2]);continue;}
    if(hit){D.mn.splice(i,1);D.v++;const ht=hit.team;explode(m.x,m.y,34,230,m.team,'boom','mine');log(ht,'A vehicle hit a mine on the road!','bad');log(m.team,'One of our road mines hit an enemy vehicle.','g');}}}
// ---- airlift ----
function lgAirTick(){for(const u of G.ents){if(!u.alq)continue;if(u.dead){u.alq=null;continue;}const q=u.alq,o=u.order;if(Math.hypot(u.x-q.x,u.y-q.y)<170){u.alq=null;lgAirDrop(u,q);continue;}
    if(!o||o.type!=='move'||Math.hypot(o.x-q.x,o.y-q.y)>90){u.alq=null;log(u.team,'Airlift canceled.','w');}}}
function lgAirDrop(u,q){let tg=null,nm='';if(q.dp){const e=G.byId.get(q.dp);if(e&&!e.dead&&e.team===u.team){tg=e;nm='the forward depot';}}
  if(!tg)return;const T=G.teams[u.team];if(T.credits<LG_AIRC){log(u.team,`Not enough supplies to unload the airlift ($${LG_AIRC}).`,'w');return;}T.credits-=LG_AIRC;
  tg.air=G.t+LG_AIRT;G.lgd.v++;G.lg.sig='';for(const e of nearby(tg.x,tg.y,SUP_R.depot,LG_N))if(!e.isB&&!e.dead&&e.team===u.team&&e.am!==undefined)e.am=e.amx;
  log(u.team,`Airlift delivered to ${nm}: troops there refilled, and it counts as supplied for 2 min even if it is cut off.`,'g');FXE('txt',[tg.x|0,tg.y|0,'AIRLIFT',u.team,-2]);}
// ---- roads to depots / ports ----
function lgRoadTo(team,tn,name,ids,dp){const L=G.lg,D=G.lgd;if(tn==null)return;if(L.reach&&L.reach[team]&&L.reach[team][tn]&&L.trade&&L.trade[team]&&L.trade[team][tn]){log(team,'Already joined to your network.','w');return;}
  let job=D.job.find(j=>j.team===team&&j.dp===dp&&!j.done);const to=L.N[tn];
  if(!job){let from=-1,bd=1e18;const tr=L.trade&&L.trade[team];for(let i=0;i<L.nS;i++){const nd=L.N[i];const ok=nd.b===team;if(!ok)continue;const d=Math.hypot(nd.x-to.x,nd.y-to.y);if(d<bd){bd=d;from=i;}}
    if(from<0){log(team,'No route for a road to there.','w');return;}const fn=L.N[from];let pts=roadRoute(G.grid,fn.x,fn.y,to.x,to.y,60000);if(!pts||pts.length<2){log(team,'No route for a road to there.','w');return;}
    pts=pts.map(p=>[Math.round(p[0]),Math.round(p[1])]);pts[0]=[Math.round(fn.x),Math.round(fn.y)];pts[pts.length-1]=[Math.round(to.x),Math.round(to.y)];let len=0;for(let i=1;i<pts.length;i++)len+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);
    job={id:D.id++,team,a:from,b:-1,dp,pts,len,prog:0,done:0,t:G.t};D.job.push(job);D.v++;log(team,`Road to ${name}: ${Math.round(len/10)} m, about $${Math.round(len*LG_COST)}. Engineers build it - protect them.`,'g');}
  let us=(ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&u.kind==='dozer');
  if(!us.length){let best=null,b2=1e18;for(const u of G.ents)if(u.team===team&&u.kind==='dozer'&&!u.dead&&!(u.order&&(u.order.type==='road'||u.order.type==='lgj'))){const d=Math.hypot(u.x-job.pts[0][0],u.y-job.pts[0][1]);if(d<b2){b2=d;best=u;}}if(best)us=[best];}
  for(const u of us){u.order={type:'road',job:job.id};u.target=null;u.path=null;u.wl=null;}}
// ---- the 'lg' command: engineer jobs, roads to depots, airlift ----
function lgCost(o){return o.k==='fixb'&&G.map.bridges[o.bi]&&G.map.bridges[o.bi].pont?LGC.pont:LGC[o.k];}
function lgCmd(team,a){const D=G.lgd,L=G.lg;if(!D||!L)return;lgFix(D);const k=a.k,T=G.teams[team];if(!T)return;
  if(k==='droad'){const e=G.byId.get(a.tid);if(e&&!e.dead&&e.isB&&e.team===team&&(e.kind==='depot'||e.kind==='shipyard'))lgRoadTo(team,L.en[e.id],e.kind==='depot'?'the forward depot':'the port',a.ids,e.id);return;}
  if(k==='alift'){const hs=(a.ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&u.kind==='airlift');if(!hs.length)return;let q=null,nm='';
    if(a.tid>0){const e=G.byId.get(a.tid);if(e&&!e.dead&&e.isB&&e.team===team&&e.kind==='depot'){q={dp:e.id,x:e.x,y:e.y};nm='the forward depot';}}
    if(!q){log(team,'Airlift: pick one of your Supply Depots.','w');return;}if(T.credits<LG_AIRC){log(team,`Not enough supplies for an airlift ($${LG_AIRC}).`,'w');return;}
    const h=hs[0];setMove(h,q.x,q.y,'move');h.alq=q;log(team,`Transport Helicopter flying supplies to ${nm} ($${LG_AIRC} on delivery).`,'g');return;}
  let o=null;
  if(k==='mine'||k==='ckpt'){const q=lgNearRoad(a.x,a.y,110);if(!q){log(team,'Pick a spot on a road.','w');return;}
    if(k==='ckpt'&&D.ck.some(c=>Math.hypot(c.x-q.x,c.y-q.y)<180)){log(team,'There is already a roadblock there.','w');return;}o={type:'lgj',k,x:Math.round(q.x),y:Math.round(q.y),ei:q.i,a:+q.a.toFixed(3)};}
  else if(k==='demo'||k==='fixb'){const i=lgNearBr(a.x,a.y,260);if(i<0){log(team,'Pick a bridge.','w');return;}const b=G.map.bridges[i],s=D.bd[i];
    if(k==='demo'&&(b.dead||(s&&s.ch))){log(team,b.dead?'That bridge is already down.':'Charges are already set on that bridge.','w');return;}if(k==='fixb'&&!b.dead){log(team,'That bridge is not destroyed.','w');return;}o={type:'lgj',k,bi:i};}
  else if(k==='pont'){if(D.pt.filter(p=>p.team===team).length>=LG_PONT_MAX){log(team,`At most ${LG_PONT_MAX} pontoon bridges per army.`,'w');return;}const p=lgPontPlan(a.x,a.y);
    if(!p){log(team,'A pontoon needs a narrow river crossing away from other bridges - click on the river.','w');return;}o={type:'lgj',k,pb:p};}
  if(!o)return;const c=lgCost(o);if(T.credits<c){log(team,`Not enough supplies ($${c} needed).`,'w');return;}
  let dz=(a.ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.dead&&u.team===team&&u.kind==='dozer');const tx=o.x!=null?o.x:o.pb?o.pb.x:G.map.bridges[o.bi].x,ty=o.y!=null?o.y:o.pb?o.pb.y:G.map.bridges[o.bi].y;
  if(!dz.length){let best=null,bd=1e18;for(const u of G.ents)if(u.team===team&&u.kind==='dozer'&&!u.dead&&!(u.order&&u.order.type!=='move')){const d=Math.hypot(u.x-tx,u.y-ty);if(d<bd){bd=d;best=u;}}if(best)dz=[best];}
  if(!dz.length){log(team,'No free Construction Vehicle for that job.','w');return;}
  const u=dz[0];u.order=Object.assign({p:0,age:0},o);u.target=null;u.path=null;u.wl=null;
  log(team,{mine:'Engineers on the way to mine the road.',ckpt:'Engineers on the way to set up a roadblock.',demo:'Engineers on the way to rig the bridge.',fixb:'Engineers on the way to rebuild the bridge.',pont:'Engineers on the way to lay a pontoon bridge.'}[k]+` ($${c})`,'g');}
function lgDoze(u,dt){const o=u.order;if(!o||o.type!=='lgj')return false;const D=G.lgd,B=G.map.bridges;if(!D){u.order=null;return true;}o.age+=dt;if(o.age>360){u.order=null;return true;}
  if(o.bi!=null){const b=B[o.bi],s=D.bd[o.bi];if(!b||(o.k==='demo'&&(b.dead||(s&&s.ch)))||(o.k==='fixb'&&!b.dead)){u.order=null;return true;}}
  if(o.x==null){const p=o.bi!=null?B[o.bi]:lgBrObj({x:o.pb.x,y:o.pb.y,h:o.pb.h,nx:o.pb.n[0],ny:o.pb.n[1]});const A=p.a,Bp=p.b,pick=Math.hypot(A[0]-u.x,A[1]-u.y)<=Math.hypot(Bp[0]-u.x,Bp[1]-u.y)?A:Bp;
    const q=nearestPassXY('ground',pick[0],pick[1])||pick;o.x=Math.round(q[0]);o.y=Math.round(q[1]);o.cx=p.x;o.cy=p.y;}
  const d=Math.hypot(o.x-u.x,o.y-u.y);if(d>(o.k==='mine'?26:64)){navTo(u,o.x,o.y,dt);return true;}
  if(!o.paid){const T=G.teams[u.team],c=lgCost(o);if(T.credits<c){log(u.team,`Not enough supplies ($${c} needed).`,'w');u.order=null;return true;}T.credits-=c;o.paid=1;}
  o.p+=dt;u.building=true;u.ang=Math.atan2((o.cy!=null?o.cy:o.y)-u.y,(o.cx!=null?o.cx:o.x)-u.x);u.lastFire=G.t;if(o.p<LGT[o.k])return true;
  u.order=null;lgDone(u,o);return true;}
function lgDone(u,o){const D=G.lgd,L=G.lg,team=u.team,k=o.k;
  if(k==='mine'){const my=D.mn.filter(m=>m.team===team);if(my.length>=LG_MINE_MAX)D.mn.splice(D.mn.indexOf(my[0]),1);D.mn.push({id:D.id++,team,x:o.x,y:o.y});D.v++;
    log(team,'Mine laid on the road: the first enemy vehicle over it is hit. Enemy engineers can clear it.','g');}
  else if(k==='ckpt'){const my=D.ck.filter(c=>c.team===team);if(my.length>=LG_CK_MAX)D.ck.splice(D.ck.indexOf(my[0]),1);
    const nx=-Math.sin(o.a),ny=Math.cos(o.a),dg=[];for(const off of [-58,-34,34,58]){const d=dugAdd(team,'trench',o.x+nx*off,o.y+ny*off,o.a);if(d)dg.push(d.id);}
    D.ck.push({id:D.id++,team,x:o.x,y:o.y,ei:o.ei,dg});D.v++;L.sig='';log(team,`Roadblock up: enemy supply lines can't use this road while it stands.`,'g');}
  else if(k==='demo'){const b=G.map.bridges[o.bi];const s=D.bd[o.bi]||(D.bd[o.bi]={hp:lgBrMax(b)});s.ch={team,t:G.t+LG_CHG,x:o.x,y:o.y,df:0};D.v++;
    for(const T of G.teams)if(!T.reb&&!T.out){const fr=ally(T.id,team);log(T.id,fr?`Charges set - the bridge blows in ${LG_CHG} s.`:`Enemy engineers have rigged a bridge to blow in ${LG_CHG} s! Put infantry or a Construction Vehicle on the charges to clear them.`,fr?'g':'bad');FXE('tping',[T.id,o.x|0,o.y|0,0]);}}
  else if(k==='fixb'){const b=G.map.bridges[o.bi];if(!b||!b.dead)return;D.bd[o.bi]={hp:lgBrMax(b)};D.bv++;D.v++;lgBrApply();for(const e of G.ents)if(!e.isB&&e.path&&e.s&&e.s.dom!=='air')e.path=null;
    for(const T of G.teams)if(!T.reb&&!T.out)log(T.id,'A bridge has been rebuilt - the crossing is open again.',ally(T.id,team)?'g':'w');}
  else if(k==='pont'){const p=o.pb;if(G.map.bridges.some(b=>Math.hypot(b.x-p.x,b.y-p.y)<240)||D.pt.filter(q=>q.team===team).length>=LG_PONT_MAX){G.teams[team].credits+=LGC.pont;log(team,'Pontoon canceled - the crossing is taken.','w');return;}
    D.pt.push({x:p.x,y:p.y,h:p.h,nx:p.n[0],ny:p.n[1],team});lgPontSync();D.bd[G.map.bridges.length-1]={hp:800};D.bv++;D.v++;lgSync();for(const e of G.ents)if(!e.isB&&e.path&&e.s&&e.s.dom!=='air')e.path=null;
    for(const T of G.teams)if(!T.reb&&!T.out){log(T.id,ally(T.id,team)?'Pontoon bridge laid - ground forces can cross here now.':'The enemy has laid a pontoon bridge across the river!',ally(T.id,team)?'g':'bad');if(!ally(T.id,team))FXE('tping',[T.id,p.x,p.y,0]);}}}

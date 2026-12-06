/* ---------- Dozer Anti-Tank Landmines (supply lines / roads removed; only mine-laying remains in 03c/08c) ---------- */
const LG_REACH=1500,LG_ROADW=120,LG_SEC=1100;
const LG_COST=.09,LG_SPD=60,LG_CRATER_T=150,LG_CRATER_HP=240;
const LG_ATTACH=260,LG_CUTR=55,LG_RCT=10;
const LGC={mine:40,ckpt:250,demo:200,fixb:500,pont:300},LGT={mine:1.8,ckpt:8,demo:4,fixb:40,pont:20};
const LG_MINE_CAP=24,LG_MINE_MAX=LG_MINE_CAP,LG_CK_MAX=3,LG_PONT_MAX=2,LG_CHG=30,LG_AIRC=150,LG_AIRT=120,LG_N=[];
function lgSlice(){return [];}
function lgInit(){G.lg={N:[],V:[],E:[],n0:0,nS:0,reach:null,trade:null,sig:'',cov:{},cut:{},bead:null,cutPts:{}};
  G.lgd={v:0,rb:[],cr:{},job:[],dm:{},id:1,mn:[],ck:[],bd:{},pt:[],ch:[],bv:0,rc:{}};}
function lgBuild(){lgInit();}
function lgEdge(a,b,pts,team){return{a,b,pts:pts||[],cum:[0],len:0,team:team??-1,bb:[0,0,0,0]};}
function lgStamp(){}
function lgGrid(){}
function lgEdgesNear(){return [];}
function lgSync(){}
function lgNodeOwn(){return false;}
function lgNodeFoe(){return false;}
function lgCompute(){}
function lgIvAdd(){}
function lgIvNorm(L){return L||[];}
function lgUnitSnap(){return{u:[],ei:[],s:[]};}
function lgCuts(){return {};}
function lgCover(){}
function lgCoverSig(){return '';}
function lgRubK(){return -1;}
function lgBlkWhy(){return null;}
function lgBlk(){return false;}
function lgPortBlk(){return false;}
function lgTick(){}
function lgRcFoe(){return false;}
function lgRcOwner(){return -1;}
function lgRoadCap(){}
function lgPoint(){return [0,0];}
function dozeRoad(){return false;}
function lgJobs(){}
function lgJobDone(){}
function lgBlast(){}
function lgAI(){}
function lgAI2(){}
function lgPack(){return null;}
function lgApply(){}
function lgFix(){}
function lgBrMax(){return 2400;}
function lgProj(){return{d:1e9,s:0,x:0,y:0,a:0};}
function lgEdgeBr(){return [];}
function lgLinks(){}
function lgDyn(){}
function lgBrObj(){return null;}
function lgPontSync(){}
function lgBrCells(){return [];}
function lgBrApply(){}
function lgNearBr(){return -1;}
function lgNearRoad(){return null;}
function lgPontPlan(){return null;}
function lgBridgeDown(){}
function lgBridges(){}
function lgPorts(){}
function lgCkTick(){}
function lgMines(){}
function lgAirTick(){}
function lgAirDrop(){}
function lgRoadTo(){}
function lgCost(o){return LGC[(o&&o.k)||o]||0;}
function lgCmd(team,a){if(!G||!a||a.k!=='mine')return;const T=G.teams[team];if(!T)return;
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
function lgDoze(u,dt){const o=u.order;if(!o||o.type!=='lgj'||o.k!=='mine')return false;
  o.age=(o.age||0)+dt;if(o.age>360){u.order=null;return true;}
  const d=Math.hypot(o.x-u.x,o.y-u.y);if(d>28){navTo(u,o.x,o.y,dt);return true;}
  if(!o.paid){const T=G.teams[u.team],c=LGC.mine;if(!(G.sandbox&&u.team===0)&&T.credits<c){log(u.team,`Not enough supplies ($${c} needed).`,'w');u.order=null;return true;}if(T.credits>=c){T.credits-=c;stSp(T,c);}else if(G.sandbox&&u.team===0)T.credits=0;o.paid=1;}
  o.p=(o.p||0)+dt;u.v=0;u.path=null;u.building=true;u.hd=u.ang=Math.atan2(o.y-u.y,o.x-u.x);u.lastFire=G.t;
  if(o.p<LGT.mine)return true;
  u.order=null;lgDone(u,o);return true;}
function lgDone(u,o){if(!o||o.k!=='mine')return;if(!G.mines)G.mines=[];
  const my=G.mines.filter(m=>!m.nav&&m.team===u.team);
  while(my.length>=LG_MINE_CAP){const old=my.shift(),idx=G.mines.indexOf(old);if(idx>=0)G.mines.splice(idx,1);}
  G.mines.push({x:o.x|0,y:o.y|0,team:u.team,arm:G.t+2,dt:{}});G.mineV=(G.mineV|0)+1;
  FXE('txt',[o.x|0,o.y|0,'MINE LAID',u.team,-2],u.team);
  log(u.team,`Anti-tank landmine laid ($${LGC.mine}).`,'g');}
function lgInArea(){return false;}
function lgRoadBonus(){return 0;}

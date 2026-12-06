/* ---------- SUPPLY LINES / ROAD SYSTEM REMOVED: deterministic no-op stubs kept for caller/MP compatibility ---------- */
const LG_REACH=1500,LG_ROADW=120,LG_SEC=1100;
const LG_COST=.09,LG_SPD=60,LG_CRATER_T=150,LG_CRATER_HP=240;
const LG_ATTACH=260,LG_CUTR=55,LG_RCT=10;
const LGC={mine:100,ckpt:250,demo:200,fixb:500,pont:300},LGT={mine:3,ckpt:8,demo:4,fixb:40,pont:20};
const LG_MINE_MAX=8,LG_CK_MAX=3,LG_PONT_MAX=2,LG_CHG=30,LG_AIRC=150,LG_AIRT=120,LG_N=[];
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
function lgCost(){return 0;}
function lgCmd(){}
function lgDoze(){return false;}
function lgDone(){}
function lgInArea(){return false;}
function lgRoadBonus(){return 0;}

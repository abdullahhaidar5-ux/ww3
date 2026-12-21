/* ================= SIMULATION (authoritative; runs in single-player and on the host) ================= */
let G=null,MODE='single',ME=0;
// Battle events and the end of a battle, kept here so the simulation runs on its own (a server needs only 01-03).
// FXE: in host mode every effect is queued for the clients (own: optional team that caused it, e.g. a general's power;
// its side always gets it, even into the fog; kept as a property of the event array, so JSON drops it). fxPlay (05-fx3d)
// then plays it on this screen; it is missing on a server.
/* redfixE: effects and sounds played from inside the simulation draw from their OWN random numbers - they used to take numbers from the battle's
   stream, so whether the sounds had finished loading changed what happened next (a loaded save played on differently: gate/save) */
const FX_RND=(()=>{let a=0x2545F491;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})();
function simRand(){if(!G)return srand();let x=(G.rng|0)||0x9E3779B9;x^=x<<13;x^=x>>>17;x^=x<<5;G.rng=(x>>>0)||1;return G.rng/4294967296;}
function simRnd(a,b){return a+simRand()*(b-a);}
function FXE(type,args,own){if(MODE==='host'&&G&&G.out){const lo=type==='muz'||type==='tr'||type==='smoke';if((!lo&&G.out.length<1400)||(lo&&G.out.length<700)){const v=[type,...args];if(own!=null)v.own=own;G.out.push(v);}}if(typeof fxPlay==='function'){const r=Math.random;Math.random=FX_RND;try{fxPlay(type,args);}finally{Math.random=r;}}}
function log(team,msg,kind,x,y){FXE('log',x==null?[team,msg,kind||'']:[team,msg,kind||'',x|0,y|0]);}   // x,y (optional) = where it happened: view only - the radio feed and the edge arrows point there
// public headline for the news ticker (host-broadcast to every player; view-only, nothing in the simulation reads it)
function pubNews(k,a,b,tx){if(MODE==='host')FXE('hl',[k,a,b==null?-1:b,tx||'']);}
/* ---------- match stats (counting only: nothing here feeds back into the battle) ----------
   T.st per side: ku/kb enemy units/structures destroyed, lb own structures lost, vd/vl value destroyed/lost, sp money
   spent (net of cancels), got money received from allies, c0 starting money, fk time of first kill, bk/bn the unit type
   with the most kills by a single unit, pw general powers used by key, pk biggest army (units), ar army value every 10 s. */
function stNew(){return{ku:0,kb:0,lb:0,vd:0,vl:0,sp:0,got:0,c0:null,fk:-1,bk:'',bn:0,pw:{},pk:0,ar:[],mr:[],out:null};}
function stOf(T){return T&&(T.st||(T.st=stNew()));}
function stSp(T,n){const s=stOf(T);s.sp+=n||0;}
function stKill(T,e,val,src){const s=stOf(T);if(e.isB)s.kb++;else s.ku++;s.vd+=val||0;if(s.fk<0)s.fk=G.t;if(src&&!src.isB&&src.s){src.kc=(src.kc||0)+1;if(src.kc>s.bn){s.bn=src.kc;s.bk=src.kind;}}}
function stLost(e){const T=e&&e.team!=null&&G.teams[e.team];if(!T)return;const s=stOf(T);if(e.isB)s.lb++;s.vl+=(e.s&&e.s.cost)||0;}
function stDt(){const T=G.teams[0],s=T&&T.st;return s&&s.dt||10;}
function stSample(f){if(!G||!G.teams)return;if(!f&&G.stT!=null&&G.t<G.stT+stDt()-.01)return;G.stT=G.t;const n=G.teams.map(()=>0),v=G.teams.map(()=>0);
  for(const e of G.ents){if(e.dead||e.isB||e.team==null||e.team<0||!e.s||e.civ||e.inTun)continue;if(n[e.team]==null)continue;n[e.team]++;v[e.team]+=e.s.cost||0;}
  G.teams.forEach((T,i)=>{if(T.reb||T.neutral)return;const s=stOf(T);if(n[i]>s.pk)s.pk=n[i];const m=s.mr||(s.mr=s.ar.map(()=>0));if(s.ar.length>=720){const h=[],hm=[];for(let k=0;k+1<s.ar.length;k+=2){h.push(Math.round((s.ar[k]+s.ar[k+1])/2));hm.push(m[k+1]|0);}s.ar=h;s.mr=hm;s.dt=(s.dt||10)*2;}else{s.ar.push(Math.round(v[i]/100));m.push(Math.max(0,Math.round(((T.credits||0)-(s.c0!=null?s.c0:3000)+s.sp+(T.gave||0)-s.got)/100)));}});}
/* endscreen 2026-11-18: mr = money earned so far (/100) at each army sample, for the score screen's Money timeline; counters only, rides in T.st (checkpointed with the team) */
// ghostslot 2026-11-14: only real participants are listed - the hidden local-militia team (T.reb, always last) is never a scoreboard column
function endStats(w){const N=G.teams.length,TS=G.teams.filter(T=>!T.reb&&!T.neutral);return{v:1,t:Math.round(G.t),w,bt:G.battle?1:0,dt:stDt(),p:TS.map(T=>{const s=stOf(T),c0=s.c0!=null?s.c0:3000;
  let pk='',pn=0,pt=0;for(const k in s.pw){pt+=s.pw[k];if(s.pw[k]>pn){pn=s.pw[k];pk=k;}}
  return{f:T.fac,gd:T.gdoc||'',n:(typeof NET!=='undefined'&&NET.pnames&&NET.pnames[T.id]?String(NET.pnames[T.id]).slice(0,24):undefined),c:T.color,tm:T.tm,ai:T.ai?1:0,b:T.built|0,lu:Math.max(0,(T.lost|0)-s.lb),lb:s.lb,ku:s.ku,kb:s.kb,
    me:Math.max(0,Math.round((T.credits||0)-c0+s.sp+(T.gave||0)-s.got)),ms:Math.round(s.sp),r:T.rank|0,ta:Math.round(T.out&&s.out!=null?s.out:G.t),
    vd:Math.round(s.vd),vl:Math.round(s.vl),fk:s.fk<0?-1:Math.round(s.fk),bk:s.bk,bn:s.bn,pk,pn,pt,ap:s.pk,out:T.out?1:0,bb:s.bb|0,sc:s.sc|0,sco:Math.round(s.vd/10+(s.sc|0)/20+s.kb*40+s.ku*5+(s.bb|0)*10)};}),a:TS.map(T=>stOf(T).ar.slice()),m:TS.map(T=>(stOf(T).mr||[]).slice())};}
// Battle over: the host tells the clients right away; showEnd (08-ui) shows the result screen in a browser.
// The end-of-match stats (summary page) are sent just before it, in one 'est' event, so every player sees the host's numbers.
function endGame(winner,reason){if(!G||G.over)return;try{stSample(1);G.endStats=endStats(winner);}catch(e){G.endStats=null;}if(MODE==='host'&&G.out){if(G.endStats)G.out.push(['est',G.endStats]);G.out.push(['end',winner]);if(typeof NET!=='undefined')NET.evT=0;}G.over=true;if(typeof showEnd==='function')showEnd(winner,reason);}
// '#rrggbb' -> {r,g,b} in 0..1, the same values THREE.Color gives (no Three.js needed by the simulation)
function hexRGB(h){const n=parseInt(String(h).slice(1),16);return{r:(n>>16&255)/255,g:(n>>8&255)/255,b:(n&255)/255};}
// One battle scale for every game (the old Standard/Large/Massive choice is gone); AI strength comes from difficulty.
const BATTLE=1;
// AI difficulty: Easy is slow to build and attack with small waves and no tricks (and earns less). Hard earns exactly
// what Normal earns (Abdullah: smarter, never richer) but thinks faster and fights smarter: flanking columns that
// converge on the main attack's target, focus fire on weakened targets, infantry that take cover behind walls,
// woods and buildings while advancing, damaged vehicles pulled back earlier and further, and amphibious landings.
const DIFF=[{wave:4,inc:.7,first:420,think:1.6,flank:0,retreat:0,focus:0,cover:0,land:0,maxWave:10,q:1,nvAt:480,nvCap:1,nvShare:.08,nvShip:0,nvSortie:2},
  {wave:6,inc:1,first:270,think:1,flank:1,retreat:1,focus:0,cover:0,land:1,maxWave:22,q:2,nvAt:150,nvCap:4,nvShare:.15,nvShip:1,nvSortie:2},
  {wave:6,inc:1,first:220,think:.6,flank:2,retreat:2,focus:1,cover:1,land:2,pick:1,rg:0,hm:1,probe:1,ap:1,ca:1,air:1,maxWave:26,q:3,nvAt:90,nvCap:6,nvShare:.18,nvShip:1,nvSortie:3}];
// Brutal (Abdullah 2026-11-13 21:28 "Easy/Medium/Hard/Brutal"): Hard's whole toolbox, used sharper - thinks almost twice as fast, first attack earlier, bigger waves, half the column flanks, hunts the weakest enemy and raids supply trucks more often, pulls damaged units back to repair earlier. TACTICS ONLY: inc stays 1 (never more money than Medium/Hard) and there is no extra vision; guard in orch/decisions.mjs.
DIFF.push(Object.assign({},DIFF[2],{think:.45,first:200,wave:7,maxWave:30,retreat:3,flank:3,focus:2,raid:1}));
// wave is scaled by the battle size here, so an AI made mid-game (host migration, a commander who never came back) matches a fresh one
// AI personalities (data only): ord = buildings it builds first, first/wave = attack timing and wave size multipliers,
// mix = how much it favours each class when buying units (inf, veh, arty, air; 1 = normal), amb = ambush pickets,
// raid = hit-and-run raiders sent at enemy supply trucks. Code 0 = Balanced (the old AI, unchanged); 9 = pick one at start.
const PERS=[{k:'bal',name:'Balanced',d:'Even mix, attacks when ready'},
  {k:'tank',name:'Tank Rush',d:'Early armor pushes',ord:['barracks','factory','factory','turret'],first:.8,wave:.85,mix:{veh:3,inf:.6,arty:.7}},
  {k:'guer',name:'Guerrilla',d:'Raids trucks, ambushes, hides in cover',ord:['barracks','tunnel','factory'],first:.85,wave:.95,mix:{inf:1.3,veh:1,arty:.8},amb:1,raid:1},
  {k:'arty',name:'Artillery Turtle',d:'Defenses and long-range fire, late push',ord:['barracks','factory','turret','sam'],first:1.05,wave:1,mix:{arty:2.5,veh:1.5,inf:1}},
  {k:'air',name:'Air Power',d:'Early airfield, helicopters and jets',ord:['barracks','factory','airfield','sam','airfield'],first:.95,wave:.95,mix:{air:3.5,veh:1,inf:.9}},
  {k:'nav',name:'Naval & Coastal',d:'Early shipyard, fast gunboats and shore firepower',ord:['barracks','shipyard','factory','coast','shipyard'],first:.9,wave:.95,mix:{veh:1.2,inf:1,arty:1.2}}];
function aiPers(T){return PERS[T.ai&&T.ai.p|0]||PERS[0];}
function aiFirst(T){return DIFF[T.ai.d??1].first*(aiPers(T).first||1);}
function aiCls(s){return s.dom==='air'?'air':isInf(s)?'inf':s.dom==='ground'&&(s.rng>=450||s.kind==='arty')?'arty':isVeh(s)?'veh':'inf';}
// wave is scaled by the battle size here, so an AI made mid-game (host migration, a commander who never came back) matches a fresh one.
// d = difficulty 0-2, plus 10 x personality code (so the existing difficulty channel carries it to clients' hosts and the server).
function mkAI(d){d|=0;let p=d>=10?Math.floor(d/10):0;d=Math.max(0,Math.min(DIFF.length-1,d%10));if(p===9)p=1+Math.floor(simRand()*(PERS.length-1));if(!PERS[p])p=0;const D=DIFF[d];return{bi:0,wave:Math.max(4,Math.round(D.wave*((G&&G.bs)||BATTLE)*(PERS[p].wave||1))),inc:D.inc,t:0,d,p};}
const setup={p:'IR',a:'US',d:1,n:1,bs:BATTLE};
function swSup(fac){const S=FACTIONS[fac].sup;return swBattle()?Object.assign({},S,{charge:SW_CHARGE,name:SW_NAME[fac]||S.name}):S;}
function mkTeam(id,fac,ai){const F=FACTIONS[fac];return{id,fac,F,sup:swSup(fac),credits:3000,charge:0,tun:[],rq:{},upg:{},rally:null,
  color:F.color,dark:shade(F.color,.45),built:0,lost:0,kills:0,gxp:0,rank:1,spent:0,pw:{},gdoc:'',gperk:{},reveals:[],ai:ai?mkAI(setup.d):null,st:stNew(),_ms:msOf(fac),_uv:1};}
// Alliances: players on the same team never fight, share vision and win together.
// Allies can send each other money (in steps of $50, never more than you have).
function giveMoney(from,to,amt){return ctGive(from,to,amt);}   // allied aid: fee + delay live in 03d-command
function ally(a,b){if(a===b)return true;if(a==null||b==null||a<0||b<0||!G||!G.teams[a]||!G.teams[b])return false;return G.teams[a].tm===G.teams[b].tm||(!!G.truce&&G.truce[a<b?a*32+b:b*32+a]>G.t);}   // a running truce (03d-command) counts as friendly for fire; sameTm() is the strict team test (vision, victory, aid)
/* a picked player colour (01-data PCOLS) replaces the nation colour of that team; visual only, same on host, clients and servers */
function pcApply(pc){const P=pcClean(pc,G.teams.length)||G.teams.map(()=>-1);G.pcP=P;G.teams.forEach((T,i)=>{if(P[i]>=0){T.color=PCOLS[P[i]].c;T.dark=shade(T.color,.45);}});}
function newGame(o){const N=o.facs.length;if((o.battle||o.sandbox)&&!o.camp&&!o.keepMap&&typeof battleMapFix==='function'&&MAPS[o.map]&&!MAPS[o.map].custom)o.map=battleMapFix(o.map,N);const mk=MAPS[o.map]&&(N<=(MAPS[o.map].maxFull||MAPS[o.map].max)||o.camp)?o.map:'strait';setWorld(worldScaleFor(N,mk));setBases(N,mk,mk===o.map?(Array.isArray(o.st)?o.st:o.slot):-1);if(o.camp)while(BASES.length<N)BASES.push(BASES[BASES.length-1]);
  const ssn=wxSsn(o.w)||seasonOf(mk),wB=condFit(wxBase(o.w),condTheme(mk,o.w),o.seed);if(o.sandbox)o.battle=1;/* Test range = a Battle game with test tools on top (Abdullah 2026-11-14 13:51) */NO_TOWNS=!!o.battle&&!o.camp&&!o.grand;let M;try{M=mkMap(o.seed,mk,ssn);}finally{NO_TOWNS=false;}
  G=new GameState(ssn,M,mk,o.seed,N);if(o.tut){G.tut=true;G.noTe=true;}G.amCaches=[];G.amCacheId=1;ffcClear();initCiv();initDams();initRoads();for(let i=0;i<G.oil.length;i++){const ol=G.oil[i];ol.i=i;ol.hp=ol.max=OIL_HP;ol.dead=false;ol.burn=0;ol.rep=0;ol.tg=oilTarget(ol);}G.battle=!o.camp;if(G.battle){tbAdd(M,N);if(!o.tut&&typeof tcInit==='function')tcInit(M,N);}
  G.bs=BATTLE;G.real=o.real?1:0;G.teams=o.facs.map((f,i)=>mkTeam(i,f,o.ai[i]));pcApply(o.pc);{const R=mkTeam(N,'DW',false);R.neutral=true;R.reb=true;R.tm=900;R.color='#8c7b58';R.dark=shade(R.color,.45);R.credits=0;G.teams.push(R);G.reb=N;}G.real=o.real?1:0;const _teStart=(G.battle&&!o.camp&&!o.tut&&typeof ECON_TERR!=='undefined')?ECON_TERR.startingFob.startingCredits:3000;G.teams.forEach(T=>{T.credits=T.reb||T.neutral?0:Math.round(_teStart*(G.bs||1)/100)*100;stOf(T).c0=T.credits;});G.teams.forEach((T,i)=>{if(T.ai)T.gdoc=({tank:'arm',guer:'gue',arty:'art',air:'air',nav:'art'})[PERS[T.ai.p|0]&&PERS[T.ai.p|0].k]||GDOC_AI[T.fac]||'arm';else if(Array.isArray(o.gd)&&GDOC[o.gd[i]])T.gdoc=o.gd[i];});G.teams.forEach((T,i)=>{if(T.reb||T.neutral)T.tm=900;else T.tm=Array.isArray(o.tm)&&o.tm[i]!=null?o.tm[i]|0:100+i;});
  {const ALT=['#e8e8e8','#d98c3a','#36c2c9','#d94fa0','#a3d13a','#8b6cf6','#f2d14a','#e2483d','#4a80e8','#3fae5c','#c97b4a'];const cd=(p,q)=>{const a=hexRGB(p),b=hexRGB(q);return Math.abs(a.r-b.r)+Math.abs(a.g-b.g)+Math.abs(a.b-b.b);};
   /* a picked player colour (G.pcP) is never changed; the other teams move away from it (and from earlier teams) when too close */
   for(let i=0;i<N;i++){if(G.pcP[i]>=0)continue;const T=G.teams[i],pv=G.teams.filter((Q,k)=>k!==i&&!Q.reb&&!Q.neutral&&(G.pcP[k]>=0||k<i));if(pv.some(P=>cd(P.color,T.color)<.45)){const c=ALT.find(c=>pv.every(P=>cd(P.color,c)>=.45))||ALT[i%ALT.length];T.color=c;T.dark=shade(c,.45);}}}
  paintTerrain(M);
  G.cover=new Uint8Array(GW*GH);for(const [x,y] of (G.treePos||[])){const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);if(cx>=0&&cy>=0&&cx<GW&&cy<GH)G.cover[cy*GW+cx]=Math.min(255,G.cover[cy*GW+cx]+1);}
  G.wood=G.cover.slice(); // trees per cell (before city cover is added): woods slow vehicles
  for(const b of (M.cityBlds||[])){const cx=Math.floor(b.x/CELL),cy=Math.floor(b.y/CELL);for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Y=cy+j;if(X>=0&&Y>=0&&X<GW&&X<GH&&G.grid[Y*GW+X]!==3)G.cover[Y*GW+X]=Math.min(255,G.cover[Y*GW+X]+2);}}
  G.wxB=wB;todSetup(wB);G.flares=[];{const fx=[0,3,4].includes(wB)?'clear':{6:'sandstorm',7:'rain',8:'snow'}[wB];if(fx){G.fixWx=fx;G.wx={k:fx,t:0,next:1e9};}}wxNow();   // a picked Day/Dusk/Night/weather stays as picked (no random weather on top)
  if(o.sandbox)G.sandbox=true;
  if(MODE!=='client'){
    if(o.camp)campSetup(o.camp);else for(let t=0;t<N;t++){if(typeof teSpawnStartingFOB==='function'&&G.battle&&!o.tut&&typeof ECON_TERR!=='undefined')teSpawnStartingFOB(t);else{const [bx,by]=BASES[t];const a=baseFacing(t),cx=Math.cos(a),cy=Math.sin(a);addBld(t,'hq',bx,by,true);addUnit(t,'harv',bx+cx*150-cy*60,by+cy*150+cx*60);addUnit(t,'dozer',bx+cx*120-cy*110,by+cy*120+cx*110);addUnit(t,'inf',bx+cx*130+cy*90,by+cy*130-cx*90);addUnit(t,'inf',bx+cx*150+cy*70,by+cy*150-cx*70);}}
    if(G.sandbox)sandboxSetup();
    wallCost();const S=navSizes(),gr=regions('ground'),M2=G._nvm||(G._nvm={a:S.a,g:gr,sp:new Map(),rc:new Map(),sh:null});navCoast(M2,S);if(typeof bfFuel==='function')bfFuel();if(typeof t10Init==='function')t10Init();if(typeof asymInit==='function')asymInit(o.theater);if(!o.tut&&typeof teRefreshAllEcon==='function')teRefreshAllEcon();   // route & coast caches built now behind the loading screen
  }
}
// Fixed-shape classes for G, Unit, and Building keep V8 fast properties (%HasFastProperties === true) instead of transitioning through dictionary mode.
class GameState{
  constructor(ssn,M,mk,seed,N){
    this.t=0;this.ssn=ssn;this.ents=[];this.byId=new Map();this.proj=[];this.strikes=[];this.timers=[];this.planes=[];
    this.nid=1;this.sel=[];this.place=null;this.aim=null;this.amove=false;this.msgs=[];this.aiT=2;this.visT=0;this.endT=3;
    this.over=false;this.uiT=0;this.out=[];this.map=M;this.mapKey=mk;this.grid=M?M.grid:null;
    this.fields=M?M.fields.map(f=>({...f})):[];this.oil=M?M.oil.map(f=>({...f,cp:new Array(N).fill(0)})):[];
    this.seed=seed;this.rng=((seed|0)^0x9E3779B9)>>>0||1;this._ffQ=undefined;this.N=N;this.gridV=0;this.rubV=0;this.supBv=0;this.oilT=0;
    this._wxK=null;this._mBuilt=false;this._allVM=0;this._allM=0;this.upN=undefined;this.wx=undefined;this._wx=undefined;this.wxN=undefined;
    this.teams=undefined;this.hash=undefined;this.bmaxH=undefined;this.rmax=undefined;this.bocc=undefined;this.boccV=undefined;this.boccU=undefined;this.boccS=undefined;
    this.vsT=undefined;this.vsN=undefined;this.vsB=undefined;this.vsD=undefined;this.hqC=undefined;this.bs=undefined;this.real=undefined;
    this.pcP=undefined;this.reb=undefined;this.cover=undefined;this.wood=undefined;this.wxB=undefined;this.fixWx=undefined;this.sandbox=undefined;
    this.todM=undefined;this.live=undefined;this.todH0=undefined;this.tod=undefined;this.wxv=undefined;this.treePos=undefined;this.roadMask=undefined;this.roadV=undefined;
    this.civ=undefined;this.civAt=undefined;this.ruins=undefined;this.ewv=undefined;this.sfd=undefined;this.bcd=undefined;this._vsm=undefined;this.noShout=undefined;this.headless=undefined;
    this.battle=undefined;this.camp=undefined;this.tut=undefined;this.noTe=undefined;this.pfTok=undefined;this.pfMs=undefined;this.pfN=undefined;this.mines=undefined;this.mineV=undefined;
    this.nextSid=undefined;this.nextMid=undefined;this.curSid=undefined;this.aur=undefined;this.mban=undefined;this.mbanN=undefined;this.cbrTeams=undefined;
    this.mT=undefined;this.prT=undefined;this.bg=undefined;this.bgSig=undefined;this.sg=undefined;this.ecT=undefined;this.aiTT=undefined;
    this.dug=undefined;this.dugN=undefined;this.dugV=undefined;this.dugId=undefined;this.dugBd=undefined;this.lg=undefined;this.lgd=undefined;this.lgv=undefined;
    this._supC=undefined;this._mwT=undefined;this._tauntT=undefined;this.repSt=undefined;this.wpZones=undefined;this.radScans=undefined;this.amCaches=undefined;this.amCacheId=undefined;
    this._rallyT=undefined;this._rallyN=undefined;this._rallyB=undefined;this._commsT=undefined;this._commsM=undefined;this._commsS=undefined;
    this.bdirty=undefined;this.civDirty=undefined;this.terrain=undefined;this.tctx=undefined;this.thumb=undefined;this.stT=undefined;this.endStats=undefined;
    this.flares=undefined;this.smokes=undefined;this.bfSmS=undefined;this.bfN=undefined;this._spT=undefined;this._spN=undefined;
    this.rub=undefined;this.rubN=undefined;this._afT=undefined;this._af=undefined;this.shields=undefined;this.smugs=undefined;this.gprT=undefined;this.spoofs=undefined;
    this._ewv=undefined;this._nvs=undefined;this._nvp=undefined;this._nvm=undefined;this.lastWhy=undefined;this.n2T=undefined;
    this.visB=undefined;this.tbT=undefined;this.supT=undefined;this.sbT=undefined;this.pwT=undefined;this.dgT=undefined;this.radT=undefined;this.rad=undefined;this.lgT=undefined;
    this.tOff=undefined;this.truce=undefined;this.aidQ=undefined;this.tWarn=undefined;this.polA=undefined;this.dams=undefined;
    this.wnd=undefined;this.wndN=undefined;this.wndV=undefined;this.wndId=undefined;this.wndS=undefined;this.fln=undefined;this.damV=undefined;this.flS=undefined;
    this.bfW=undefined;this.bfH=undefined;this.bfD=undefined;this.bfD2=undefined;this.bfFire=undefined;this.bfScorch=undefined;this.bfHulk=undefined;
    this.bfT=undefined;this.bfFN=undefined;this.bfFuel=undefined;this.bfBurn=undefined;this.bfNewSc=undefined;this.bfWd=undefined;this.bfFxT=undefined;this.bfSent=undefined;
    this.auT=undefined;this._fmQ=undefined;this._visAM=undefined;this._allyM=undefined;this._foeM=undefined;
    this.craters=undefined;this.sqOf=undefined;this.refs=undefined;this.leaf=undefined;this.refId=undefined;this.ec=undefined;this.humA=undefined;this.rebT=undefined;this.sq=undefined;
    this.acc=0;this.alpha=0;this._syncInit=false;this.civRb=0;this.sceneryPos=undefined;this.oilObj=undefined;this.placeWhy='';
    this.tcap=undefined;this.tcapT=undefined;this.tcapV=undefined;this.tcapSupT=undefined;this.tcapAiT=undefined;this.tcapIncT=undefined;this.tcapRevT=undefined;
    this.teIncMs=0;this.teTickN=0;this.teMudZones=[];this.teRubblePits=[];this.teEventSeq=0;
  }
}
function baseFacing(t){const b=BASES[t]||BASES[0];return Math.atan2(MAPH/2-b[1],MAPW/2-b[0]);}
class Unit{
  constructor(id,team,kind,s,x,y,a,hp,max,r,vs){
    this.id=id;this.isB=false;this.team=team;this.kind=kind;this.s=s;this.x=x;this.y=y;this.ang=a;this.va=a;this.tang=a;
    this.hp=hp;this.max=max;this.r=r;this.cd=0;this.lastHit=-99;this.lastFire=-99;this.order=null;this.target=null;
    this.state='go';this.cargo=0;this.xp=0;this.rank=0;this.ammo=(s&&s.ammo)||0;this.vs=vs;this.kc=undefined;this._vsm=-1;
    this._ova=undefined;this._otang=undefined;this._oalt=undefined;
    this._vr=undefined;this._inf=undefined;this._veh=undefined;this._dr=undefined;this._vm=undefined;this._whl=undefined;this._lv=undefined;
    this._foot=undefined;this._ms=undefined;this._tur=undefined;this._cr=undefined;this.fw=undefined;
    this.hd=undefined;this.v=undefined;this.vt=undefined;this.mv=undefined;this.dead=undefined;this.inTun=undefined;this.inBun=undefined;
    this.aband=undefined;this.landed=undefined;this.altK=undefined;this.smk=undefined;this.fl=undefined;this.am=undefined;this.amx=undefined;
    this.fear=undefined;this.rout=undefined;this.last=undefined;this.supp=undefined;this.mT=undefined;this.scT=undefined;this.bt=undefined;
    this.dgT=undefined;this.dfT=undefined;this.kx=undefined;this.ky=undefined;this.path=undefined;this.pgx=undefined;this.pgy=undefined;
    this.prt=undefined;this.npW=undefined;this.npD=undefined;this.npT=undefined;this.stckN=0;this._pGv=undefined;this._pBv=undefined;this._pRv=undefined;
    this._pSt=undefined;this._pFail=undefined;this.ffx=undefined;this.ffy=undefined;this.ffP=undefined;this.ffw=undefined;this.ffwT=undefined;
    this.so=undefined;this.sbD=undefined;this.sbT=undefined;this.srp=undefined;this._sl=undefined;this.avO=undefined;this.avT=undefined;
    this.stun=undefined;this.crit=undefined;this.vis=undefined;this.hid=undefined;this.detT=undefined;this.stlT=undefined;this.mod=undefined;
    this.ofac=undefined;this._apB=undefined;this._apBv=undefined;this._apT=undefined;this._apX=undefined;this._apY=undefined;
    this._dzB=undefined;this._dzBv=undefined;this._dzT=undefined;this._dzX=undefined;this._dzY=undefined;this._arT=undefined;this._dryT=undefined;
    this.crT=undefined;this.cv=undefined;this.gr=undefined;this.habT=undefined;this.insT=undefined;this.ordT=undefined;this.hambT=undefined;
    this.apsT=undefined;this.rlyT=undefined;this.sup=undefined;this.amW=undefined;this.fldT=undefined;this.field=undefined;
    this.px=undefined;this.py=undefined;this.si=undefined;this.building=undefined;this.odds=undefined;this.sur=undefined;this.rz=undefined;
    this.mz=undefined;this.ms=undefined;this.guard=undefined;this.gt=undefined;this.drop=undefined;this.dropT=undefined;this.retreat=undefined;
    this.lc=undefined;this.rt=undefined;this.rtTo=undefined;this.cvT=undefined;this.tagT=undefined;this.hlT=undefined;this.hl=undefined;
    this.cbrT=undefined;this.cbpT=undefined;this.cbrLink=undefined;this.radCd=undefined;this.low=undefined;this._dv=undefined;this._dvT=undefined;this._dvTg=undefined;
    this.cp=undefined;this.cpT=undefined;this.crew=undefined;this._dsT=undefined;this._dsV=undefined;this.mark=undefined;this.sq=undefined;
    this.flank=undefined;this.flT=undefined;this._fc=undefined;this._cov=undefined;this._hT=undefined;this.cvRes=undefined;this.cvRx=undefined;this.cvRy=undefined;this.amb=undefined;
    this.spT=undefined;this.wxw=undefined;this.toT=undefined;this.icCd=undefined;this.smkCd=undefined;this.dlk=undefined;this.jammed=undefined;
    this.djT=undefined;this.ricoT=undefined;this.capP=undefined;this.popFree=undefined;this._carr=undefined;this._sortieEnd=undefined;
    this._sorties=undefined;this._sortieCd=undefined;this._retCarr=undefined;this.rwsT=undefined;this.repT=undefined;this.swarmT=undefined;
    this.wpT=undefined;this.navbT=undefined;this.airPat=undefined;this.towT=undefined;this.jamT=undefined;this.jamSlow=undefined;this.bWait=undefined;
    this.hm=undefined;this.nsup=undefined;this.iadsT=undefined;this.nwT=undefined;this.aiSt=undefined;this.aiPrev=undefined;this.opW=undefined;
    this.fxT=undefined;this.dgS=undefined;this.dgv=undefined;this.dgDig=undefined;this.drg=undefined;this.ko=undefined;this.ox=undefined;
    this.oy=undefined;this.bq=undefined;this._rep=undefined;this.faceA=undefined;this.reT=undefined;this.hacking=undefined;this.ulO=undefined;
    this.dgTg=undefined;this.st=undefined;this.hk=undefined;this.still=undefined;this.inc=undefined;this.planting=undefined;this.pt=undefined;
    this.ldrDmgT=undefined;this.ldrDmgK=undefined;this.ldrRofT=undefined;this.ldrRngT=undefined;this.ldrSpdT=undefined;this.ldrDefT=undefined;
    this.ld=undefined;this.smug=undefined;this.defend=undefined;this.resupRet=undefined;this.escort=undefined;this._rld=undefined;this.wq=undefined;
    this.wl=undefined;this.spfT=undefined;this.raid=undefined;this.mineT=undefined;this.trn=undefined;this.ambT=undefined;this.inGar=undefined;
    this.idl=undefined;this.rpT=undefined;this.dpP=undefined;this.pingT=undefined;this.mlOut=undefined;this.sj=undefined;this.sjMv=undefined;
    this.spCd=undefined;this.spSeen=undefined;this.sjOx=undefined;this.sjOy=undefined;this.rcT=undefined;this.code=undefined;this._cvT=undefined;
    this._cvK=undefined;this.domeT=undefined;this._sSid=undefined;this._sDmg=undefined;this.wndF=undefined;this.gar=undefined;this.mor=undefined;
    this.rofT=undefined;this.sn=undefined;this.crewT=undefined;this.critT=undefined;this.fireT=undefined;this.cap=undefined;this._shT=undefined;
    this._bsT=undefined;this._bsV=undefined;this.dzFlee=undefined;this._lfS=undefined;this._uk=undefined;this._uv=undefined;
    this.hotT=0;this._hotK=0;this.amMode=undefined;this.amEsc=0;this.amCacheId=0;this.amSrv=0;this.amAx=undefined;this.amAy=undefined;
    this._amT=0;this._amGoA=0;this._amFxT=0;this._amReqT=undefined;this.adCd=0;
  }
}
class Building{
  constructor(id,team,kind,s,x,y,size,r,max,hp,built,ang,vs,pas){
    this.id=id;this.isB=true;this.team=team;this.kind=kind;this.s=s;this.x=x;this.y=y;this.size=size;this.r=r;
    this.max=max;this.hp=hp;this.built=built;this.cd=0;this.target=null;this.ang=ang;this.lastHit=-99;this.dis=0;this.vs=vs;
    this._vsm=-1;this._pas=pas;this.civ=undefined;
    this._vr=undefined;this.vis=undefined;this.hid=undefined;this.nd=undefined;this.stall=undefined;this.scT=undefined;this.sn=undefined;
    this.lastFire=undefined;this._dsT=undefined;this._dsV=undefined;this._dv=undefined;this._dvT=undefined;this._sSid=undefined;this._sDmg=undefined;
    this.gar=undefined;this.icCd=undefined;this.dead=undefined;this.ofac=undefined;this.cap=undefined;this._mwT=undefined;this.surgeT=undefined;
    this.surgeCd=undefined;this.q=undefined;this.paid=undefined;this.rally=undefined;this.sell=undefined;this.rep=undefined;this.sold=undefined;
    this.charge=undefined;this.gprE=undefined;this.acc=undefined;this.detT=undefined;this.ko=undefined;this.stlT=undefined;
    this._cvT=undefined;this._cvK=undefined;this.domeT=undefined;this.ricoT=undefined;this.mark=undefined;this.wndF=undefined;this.rofT=undefined;
    this._bsT=undefined;this._bsV=undefined;this.iadsT=undefined;this.nwT=undefined;this.airSupT=undefined;
  }
}
function uFlags(u){const s=u.s;u._inf=isInf(s);u._veh=isVeh(s);u._dr=!!(u.kind==='drone'||u.kind==='uav'||u.kind==='tb2'||u.kind==='fpvt'||(s&&s.uav));const M=vehMove(u);u._vm=M;u._foot=M[0]>=8;u._whl=s.dom==='ground'&&M[0]<8&&isWheeled(u);u._lv=s.dom==='ground'&&M[0]<8&&isLightVeh(u);u._ms=massOf(u);u._tur=(s.cls==='tank'||s.cls==='arty'||s.cls==='aa'||s.cls==='ship'||s.cls==='boat');u._cr=!!(s&&s.dom==='ground'&&!s.noAttack&&u.kind!=='hero'&&u.kind!=='champ'&&u.kind!=='harv'&&u.kind!=='dozer'&&u.kind!=='hacker');u._tech=/Technical/.test((s&&s.name)||'');}
function addUnit(team,kind,x,y,ofac){const T=G.teams[team],fac=(ofac&&FACTIONS[ofac])?ofac:T.fac,s0=stats(fac,kind),sm=kind===T.F.special&&fac===T.fac?specMult(T):1,s=sm>1?Object.assign({},s0,{hp:Math.round(s0.hp*sm),dmg:s0.dmg*sm,name:s0.name+(sm>=1.4?' (Elite)':' (Veteran)')}):s0;const a=baseFacing(team);
  const u=new Unit(G.nid++,team,kind,s,x,y,a,s.hp,s.hp,s.r,new Array(G.teams.length).fill(false));
  if(fac!==T.fac)u.ofac=fac;uFlags(u);
  u.max=Math.round(s.hp*hpMult(team,kind));u.hp=u.max;if(s.cls==='inf'&&G.oil&&tbHeld(team,'hosp')){u.rank=1;u.xp=Math.max(300,s.cost||0);}if(hasSmoke(u))u.smk=SMK_MAX;if(ammoOn()&&(hasAmmo(u)||kind==='ammot'))ammoInit(u);G.ents.push(u);G.byId.set(u.id,u);if(kind==='champ')heroSpawned(u);if(typeof t10OnSpawnBoss==='function')t10OnSpawnBoss(u);return u;}
function addBld(team,kind,x,y,built){const T=G.teams[team],s=bstats(T.fac,kind);G.bdirty=true;G.vsN=-1;
  const pas=kind!=='garrison'&&kind!=='bunker'&&kind!=='turret'&&kind!=='sam'&&kind!=='coast'&&kind!=='tunnel'&&kind!=='fort';
  const b=new Building(G.nid++,team,kind,s,x,y,s.size,s.size/2,s.hp,built?s.hp:s.hp*.1,built?1:0,baseFacing(team),new Array(G.teams.length).fill(false),pas);
  G.ents.push(b);G.byId.set(b.id,b);return b;}
const done=(t,k)=>{vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const e=B[i];if(e.team===t&&e.kind===k&&e.built>=1&&!e.dead)return true;}return false;};
/* KNOCKED OUT FOR A WHILE (integrate1, SYSTEMS.md): ONE status for EMP / cyber hack / spy sabotage / blackout / vehicle crits. Buildings keep e.dis, units e.stun, power plants o.sab (all 'until' times,
   already saved + synced); koSet writes them, koLeft reads them, e.ko names the source. One minimap marker (06-view). */
function koSet(e,secs,src){const f=e.pw!==undefined&&e.owner!==undefined?'sab':e.isB?'dis':'stun',u=G.t+secs;e[f]=Math.max(e[f]||0,u);e.ko=src||'';return u;}
function koLeft(e){const v=Math.max(e.dis||0,e.stun||0,e.sab||0)-G.t;return v>0?v:0;}
const working=(t,k)=>{vsLists();const B=G.vsB,tNow=G.t;for(let i=0;i<B.length;i++){const e=B[i];if(e.team===t&&e.kind===k&&e.built>=1&&!e.dead&&!(e.dis>tNow))return true;}return false;};
const reqMet=(t,k)=>{const fac=G&&G.teams&&G.teams[t]&&G.teams[t].fac,rq=k==='uplink'&&swBattle()?(fac&&FACTIONS[fac]&&FACTIONS[fac].noAir?'factory':SW_REQ):STRUCT[k].req;return !rq||(G&&G.sandbox&&t===0)||done(t,rq);};   /* Test range: every building is open from the start (Abdullah 2026-11-14 18:03) */
function isInf(s){return s.armor==='light'&&s.dom==='ground';}
function isVeh(s){return s.armor==='heavy'&&s.dom==='ground';}
// Upgrade effects: each nation's own upgrades (UPG[k].fx = [stat, unit group, value]) folded into one multiplier per stat,
// cached per team and unit type and rebuilt whenever that team finishes an upgrade
function upgAgg(T,kind){const c=T._uk||(T._uk=Object.create(null));let r=c[kind];if(r)return r;r={hp:1,dmg:1,taken:1,mis:1,rng:1,rof:1,spd:1,build:1,splash:1,regen:0,courage:1};
  const b=!BASE[kind]&&!!STRUCT[kind],s=b?bstats(T.fac,kind):stats(T.fac,kind);if(s)for(const k in T.upg){const U=T.upg[k]&&UPG[k];if(!U||!U.fx)continue;for(const f of U.fx){const st=f[0];if(!(st in r)||!upgMatch(f[1],s,b,kind))continue;if(st==='regen')r[st]+=f[2];else r[st]*=f[2];}}{const D=GDOC[T.gdoc];if(D&&s)for(const p of D.perks){if(!p.fx||!gdHas(T,p.k))continue;for(const f of p.fx){const st=f[0];if(!(st in r)||!upgMatch(f[1],s,b))continue;r[st]*=f[2];}}}return c[kind]=r;}
function upgK(T,kind,st){return T?upgAgg(T,kind)[st]:(st==='regen'?0:1);}
function uUpg(T,u,st){if(!T)return st==='regen'?0:1;const tv=T._uv||(T._uv=1);let r=u._uk;if(!r||u._uv!==tv){r=u._uk=upgAgg(T,u.kind);u._uv=tv;}return r[st];}
// team-wide effects: harv (supply carried), xp (rank speed), detect (stealth detection range), camo, salvage
function upgT(T,st){const c=T._ut||(T._ut=Object.create(null));if(st in c)return c[st];let v=st==='salvage'?0:st==='camo'?false:1;for(const k in T.upg){const U=T.upg[k]&&UPG[k];if(!U||!U.fx)continue;for(const f of U.fx)if(f[0]===st){if(st==='salvage')v+=f[2];else if(st==='camo')v=true;else v*=f[2];}}return c[st]=v;}
function upgReset(T){T._uk=null;T._ut=null;T._uv=(T._uv|0)+1;}
function hpMult(team,kind){return upgK(G.teams[team],kind,'hp');}
// National special effects: auras (officer morale, commissar rate of fire, medic healing, raid leader), Iron Dome
// interception, EW jamming, counter-battery radar, laser marking, hidden mines and ambushes.
function auraNear(u,t){const L=G.aur&&G.aur[t];if(!L||!L.length)return false;const ux=u.x,uy=u.y,ut=u.team,ui=u.id;for(let i=0;i<L.length;i++){const a=L[i];if(a.team===ut&&a.id!==ui){const dx=a.x-ux,dy=a.y-uy,r=a.r;if(Math.abs(dx)<r&&Math.abs(dy)<r&&dx*dx+dy*dy<r*r)return true;}}return false;}
function auraProtect(e,t){const L=G.aur&&G.aur[t];if(!L||!L.length)return false;const ex=e.x,ey=e.y,et=e.team;for(let i=0;i<L.length;i++){const a=L[i];if(ally(a.team,et)){const dx=a.x-ex,dy=a.y-ey;if(dx*dx+dy*dy<a.r*a.r)return true;}}return false;}
const _RANK_M=[1,1.2,1.35,1.5],_MOV_WPN={cannon:1,at:1,tower:1,snipe:1,gun:1},_VET_NEED=[1,2.5,5],_BNT_K=[.15,.22,.3];
const _RWS_D={dmg:11,rng:225,rof:.38,wpn:'gun',aa:1,ground:true},_TOW_D={wpn:'at',ground:true,aa:0};
const _FP_W={dmg:0,rng:0,rof:0,wpn:'gun',aa:0,ground:false,vehOnly:false,navalOnly:false},_DEF_U={x:0,y:0,team:0,s:null},_ST_ADD=[];
function dmgOut(src){const wx=wxNow();if(src.isB)return wx.acc;const T=G.teams[src.team],c=src.s.cls,inf=src._inf!==undefined?src._inf:isInf(src.s),veh=src._veh!==undefined?src._veh:isVeh(src.s),ms=T._ms||(T._ms=msOf(T.fac));let m=_RANK_M[src.rank||0]*wx.acc;if(src.rlyT>G.t)m*=1.25;if(src.last>G.t)m*=1.25;/* RF10 last stand: surrounded troops fight with desperate +25% damage (cost: pinned down, supp .75) */if(ms.sup&&(c==='arty'||src.s.dom==='air'))m*=ms.sup;if(inf&&auraNear(src,'morale'))m*=1.2;m*=ldDmg(src);if(veh&&auraNear(src,'raid'))m*=1.2;
  if((T.mart||0)>G.t)m*=1.15;/* mourning: +15% damage for 40 s after the Ayatollah / Dear Leader falls (rebuy wait is 180 s, so dying never pays) */ /* martyrdom banner: Shia infantry fighting where a comrade fell hit 10% harder while it flies (Abdullah 2026-10-30) */if(inf&&auraNear(src,'mart'))m*=1.1;if((T.fervor||0)>G.t&&(!T.fervInf||inf))m*=T.fervK||1.15;{const D=DOCT[T.fac];if(D){if(D.shock&&src.order&&(src.order.type==='amove'||src.order.type==='attack'||G.t-(src.mv||-9)<4))m*=1.15;
    if(D.ambush&&(inf||c==='drone')&&(G.t-(src.mv||-9)>3||coverAt(src.x,src.y)))m*=1.2;
    if(D.homeland){if(G.t-(src.hlT||-9)>2){src.hlT=G.t;src.hl=false;const hn=nearbyN(src.x,src.y,700,MOR_H);for(let i=0;i<hn;i++){const b=MOR_H[i];if(b.isB&&b.team===src.team&&!b.dead){src.hl=true;break;}}}if(src.hl)m*=1.15;}}}
  if(T.gdoc&&((c==='tank'&&gdHas(T,'a3'))||(inf&&gdHas(T,'g2')))&&(G.t-(src.mv||-9)>3||coverAt(src.x,src.y)))m*=1.25;
  if(c==='arty'&&src.target&&blocSpot(src))m*=1.15;/* Eurasian bloc: target marked by an ally's drone / recon team */
  if(src.jamSlow>G.t)m*=.75;m*=uUpg(T,src,'dmg');if((src.t10Buff||0)>G.t)m*=1.15;if(typeof ffDmgOut==='function')m*=ffDmgOut(src,T);if(typeof asymDmgOut==='function')m*=asymDmgOut(src);if(typeof teDmgOutMul==='function')m*=teDmgOutMul(src);return m;}
function dmgIn(e,wpn,src){if(e.isB){const TB=G.teams[e.team];return TB?upgK(TB,e.kind,'taken')*(e.s&&e.s.dugout&&TB.F.mods.dugIn?TB.F.mods.dugIn:1)*(typeof ffDmgIn==='function'?ffDmgIn(e,wpn,TB):1):1;}const T=G.teams[e.team],inf=e._inf!==undefined?e._inf:isInf(e.s),ms=T._ms||(T._ms=msOf(T.fac));let m=e.retreat?.7:1;if(e.hambT>G.t)m*=.67;/* martyr bonus also hardens them: -10% damage taken under a martyrdom banner, and after the Ayatollah / Dear Leader falls */if(inf&&auraNear(e,'mart'))m*=.9;if((T.mart||0)>G.t)m*=.9;if(e.rlyT>G.t)m*=.85;if((T.fervor||0)>G.t&&T.fervInf&&inf)m*=.85;if(G.shields&&G.shields.length){const SH=G.shields;for(let i=0;i<SH.length;i++){const S=SH[i];if(S.t>G.t&&S.team===e.team){const dx=e.x-S.x,dy=e.y-S.y;if(dx*dx+dy*dy<S.r*S.r){m*=S.k||.4;break;}}}}if(e.rout>G.t)m*=1.25;m*=uUpg(T,e,'taken')*(ms.taken||1);
  if(wpn==='at'||wpn==='missile')m*=uUpg(T,e,'mis')*(e.mod===2?.75:1);if(typeof ffDmgIn==='function')m*=ffDmgIn(e,wpn,T);if(typeof asymDmgIn==='function')m*=asymDmgIn(e,wpn,src);if(typeof teDmgInMul==='function')m*=teDmgInMul(e,wpn,src);return m;}
function rofMult(u){const T=G.teams[u.team],inf=u._inf!==undefined?u._inf:isInf(u.s),veh=u._veh!==undefined?u._veh:isVeh(u.s);return (u.crit&2?1.6:1)*((u.crewT||0)>G.t?4:1)*uUpg(T,u,'rof')*((u.rofT||0)>G.t?.8:1)*((u.hotT||0)>G.t?(u._hotK||.85):1)*((u.supp||0)>.5?1.75:1)*(inf&&auraNear(u,'rof')?.8:1)*(inf&&auraNear(u,'mart')?.91:1)*ldRof(u)*(inf&&u.s.wpn==='gun'&&u.am!==undefined&&u.am<=0?1.5:1)*(u.jamSlow>G.t?1.35:1)*(veh&&(u.mod===3||auraNear(u,'cmd'))?.9:1)*(u.s&&u.s.carrier&&T&&T.upg&&T.upg.navfc?.82:1)*(u._dr===false?1:typeof droneLinkK==='function'?droneLinkK(u).rof:1)*((u.t10Buff||0)>G.t?.87:1)*(typeof ffRofMul==='function'?ffRofMul(u,T):1)*(typeof asymRofMul==='function'?asymRofMul(u):1)*(typeof teRofMul==='function'?teRofMul(u):1);}
function rngOf(e){return e.s.rng*(e.cbrLink>G.t?1.15:e.iadsT>G.t?1.1:1)*(e.ordT>G.t?1.15:1)*(e.isB?upgK(G.teams[e.team],e.kind,'rng'):uUpg(G.teams[e.team],e,'rng'))*(e.s.droneSpot&&e.target&&droneSees(e.team,e.target)?1.4:1)*(e.s.cls==='arty'&&e.target&&blocSpot(e)?1.25:1)*ldRng(e)*(typeof ffRngMul==='function'?ffRngMul(e,G.teams[e.team]):1)*(typeof asymRngMul==='function'?asymRngMul(e):1)*(typeof teRngMul==='function'?teRngMul(e):1);}
const DS_N=[];function droneSees(team,t){if(t._dsT===G.t+team*.001)return t._dsV;let v=false;const dn=nearbyN(t.x,t.y,360,DS_N);for(let i=0;i<dn;i++){const o=DS_N[i];if(!o.dead&&o.team===team&&(o.kind==='drone'||o.kind==='uav'||o.kind==='tb2'||o.kind==='recon')){const dx=o.x-t.x,dy=o.y-t.y;if(dx*dx+dy*dy<129600){v=true;break;}}}t._dsT=G.t+team*.001;t._dsV=v;return v;}
function saSpotted(team,t){const dn=nearbyN(t.x,t.y,500,DS_N);for(let i=0;i<dn;i++){const o=DS_N[i];if(!o.dead&&o.team===team&&o.s&&o.s.airSpot){const dx=o.x-t.x,dy=o.y-t.y,r=o.s.vis||480;if(dx*dx+dy*dy<r*r)return true;}}return false;}
function canTarget(s,e){if(!e||e.dead)return false;if(s.vehOnly&&!(!e.isB&&e.s&&isVeh(e.s)&&!e.landed))return false;   /* UA FPV team: its drones only go for vehicles */if(s.navalOnly&&!(e.s&&e.s.dom==='naval'&&!e.isB))return false;if(e.s&&e.s.sub&&!e.isB&&!(s.dom==='naval'||s.cls==='heli'||s.sonar))return false;const air=!e.isB&&e.s.dom==='air'&&!e.landed;if(air){if(e.low&&s.wpn==='missile'&&s.aa>=2)return false;   /* nap-of-the-earth: long-range SAM cannot lock a low flyer */return s.aa>=(e.s.alt==='high'?2:1);}return s.ground!==false;}
function seenBy(team,e){return e.team===team||(e.vs&&e.vs[team]);}
const SMOKE_DIRECT={gun:1,cannon:1,at:1,snipe:1,tower:1,flak:1,missile:1};
function smokeBlocksFire(src,t,s){if(!src||!t)return false;if(!src.isB&&src.s&&src.s.dom==='air'&&!src.landed)return false;if(!t.isB&&t.s&&t.s.dom==='air'&&!t.landed)return false;const w=(s&&s.wpn)||(src.s&&src.s.wpn);return !!(SMOKE_DIRECT[w]&&smokeBlock(src.x,src.y,t.x,t.y));}
function hasSmoke(u){if(!u||u.isB||!u.s||u.s.fake)return false;const k=u.kind;return k==='tank'||k==='lander'||k==='atgm'||k==='ew'||k==='idome'||k==='cbr'||k==='ifv'||k==='apc'||(k==='aa'&&!/Technical/.test(u.s.name||''));}
const SMK_MAX=2,SMK_CD=16,SMK_DUR=14;
function popSmoke(u){if(!hasSmoke(u)||u.dead||u.aband||u.inTun||u.stun>G.t||u.smkCd>G.t)return false;if(u.smk===undefined)u.smk=SMK_MAX;if(u.smk<=0)return false;u.smk--;u.smkCd=G.t+SMK_CD;const a=u.hd??u.ang??0,off=u.kind==='lander'?28:22,x=Math.max(20,Math.min(MAPW-20,u.x+Math.cos(a)*off)),y=Math.max(20,Math.min(MAPH-20,u.y+Math.sin(a)*off)),r=u.kind==='lander'?125:95;(G.smokes=G.smokes||[]).push({team:u.team,x,y,r,t:G.t+SMK_DUR});if(typeof bfInit==='function'){bfInit();for(const [ox,oy] of [[0,0],[r*.45,0],[-r*.45,0],[0,r*.45],[0,-r*.45]])bfSmkAdd(x+ox,y+oy,.75);{const S=[],D=G.bfD;let n=0;for(let k=0;k<D.length;k++)if(D[k]>0){S.push(k,D[k]);if(D[k]>.08)n++;}G.bfSmS=S;G.bfN=n;}}FXE('smoke',[x|0,y|0,r],u.team);FXE('txt',[u.x|0,u.y|0,'SMOKE',u.team,-2]);return true;}
// Time of day (battle setup "Conditions": 3 Dusk, 4 Night, 5 Changing = day>dusk>night>dawn over 20 game-minutes). Night cuts
// sight; thermal optics (tanks, aircraft, drones, commandos/snipers, recon) keep most of it. Pure function of G.t: deterministic.
// "Random" Conditions: the battle's seed picks one of Clear/Golden/Overcast/Dusk/Night. Only Night changes the simulation (sight); the rest stay visual, as before.
function wxRandIdx(sd){sd=(sd|0)>>>0;return (Math.imul(sd^0x9e3779b9,2654435761)>>>16)%5;}
function todMode(w){return w===3?1:w===4?2:(w===5||w===9)?3:0;}
// LIVE DAY (Conditions "Live day", w=9; pack-battlefield 2026-11-18): the hour runs on from a start picked by the seed, one full day = TOD_DAY game seconds (48 min).
// G.tod() -> 0..24 hour; G.wxv() -> {kind,k} with k 0..1 how strongly the weather is in (eases in/out over 20 s). Pure functions of seed + G.t + the seeded weather: every copy agrees.
const TOD_DAY=2880,TOD_HA=[0,10,11.5,12,13,21.5,22.5,23,24],TOD_TA=[1120,1460,1600,1660,1780,2000,2130,2200,2320];
function todStart(sd){sd=(sd|0)>>>0;return 7+((Math.imul(sd^0x85ebca6b,2246822519)>>>8)%900)/100;}
function todSetup(b){G.todM=todMode(b);G.live=b===9?1:0;G.todH0=todStart(G.seed);G.tod=todHour;G.wxv=wxView;}
function todHour(){if(G.live)return(((G.todH0||7)+(G.t||0)/TOD_DAY*24)%24+24)%24;const m=G.todM|0;return m===1?18.3:m===2?0:m===3?(7+((G.t%1200)/1200)*24)%24:12;}
function todLive(t){const h=((((G.todH0||7)+t/TOD_DAY*24)%24)+24)%24,q=(h-7+24)%24;let i=0;while(i<TOD_HA.length-2&&q>=TOD_HA[i+1])i++;return(TOD_TA[i]+(TOD_TA[i+1]-TOD_TA[i])*(q-TOD_HA[i])/(TOD_HA[i+1]-TOD_HA[i]))%1200;}
function todClockSec(){return G.live?todLive(G.t):((G.t%1200)+1200)%1200;}
function wxView(){const W=G.wx,k=(W&&W.k)||'clear';if(k==='clear'||!W)return{kind:'clear',k:0};const f=Math.min(1,W.t/20,Math.max(0,(W.next-W.t))/20);return{kind:k,k:+Math.max(0,Math.min(1,f)).toFixed(3)};}
function todClockText(){const h=todHour(),H=Math.floor(h),M=Math.floor((h-H)*60);return(H<10?'0':'')+H+':'+(M<10?'0':'')+M;}
// a storm (air factor 0) sends helicopters and drones home and holds them there; jets already park (updJet)
function stormAir(u){const s=u.s;if(!s||s.dom!=='air'||s.cls==='jet'||u.landed||wxNow().air!==0)return false;const hq=hqOf(u.team);if(!hq)return false;
  if(!u.wxw){u.wxw=1;log(u.team,'Aircraft are grounded until the storm passes - they are heading home.','w');}
  u.target=null;const dx=hq.x-u.x,dy=hq.y-u.y;if(dx*dx+dy*dy>8100){if(!u.order||u.order.type!=='move'||u.order.wx!==1){setMove(u,hq.x+((u.id%5)-2)*24,hq.y+((u.id%3)-1)*24,'move');if(u.order)u.order.wx=1;}return false;}u.order=null;return true;}
// Day/night cycle (lobby 'Day-night cycle'): one smooth 1200 s day. Keyframes [second, look-preset, darkness]: day -> dusk -> night -> dawn -> day.
// Pure function of G.t, so every player (and the Cloudflare host) sees the same hour. todDark() 0..1 drives vision; the look blends between presets.
const TOD_KF=[[0,0,0],[260,0,0],[400,3,.6],[460,3,.6],[580,4,1],[800,4,1],[930,1,.25],[1000,1,.25],[1120,0,0],[1200,0,0]];
function todSeg(t){if(typeof G!=='undefined'&&G&&G.live)t=todLive(t);t=((t%1200)+1200)%1200;let i=0;while(i<TOD_KF.length-2&&t>=TOD_KF[i+1][0])i++;const a=TOD_KF[i],b=TOD_KF[i+1];return{a:a[1],b:b[1],f:Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]))),d:a[2]+(b[2]-a[2])*Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0])))};}
function todDark(){const m=G.todM|0;if(m<3)return m===2?1:m===1?.6:0;return todSeg(G.t).d;}
function todLvl(){const m=G.todM|0;if(m<3)return m;const d=todSeg(G.t).d;return d<.2?0:d<.8?1:2;}
function todThermal(m){if(m.isB)return false;const c=m.s.cls;return c==='tank'||c==='heli'||c==='jet'||c==='drone'||c==='hero'||!!m.s.camo;}
// night vision: each nation's special-forces unit and the recon teams / patrols see as well at night as by day
function todNV(m){return !m.isB&&(m.kind==='recon'||m.kind==='uav'||m.kind==='jeep'||m.kind===G.teams[m.team].F.special);}
function todVis(m,lvl){const l=lvl!==undefined?lvl:(G.todM?todLvl():0);if(l===2&&todNV(m))return 1;return l===0?1:l===1?(todThermal(m)?.97:.9):(todThermal(m)?.95:.75);}   // a little less sight, not a lot (2026-11-14)
function visR(m,wxVis,lvl){const wv=wxVis!==undefined?wxVis:wxNow().vis;const k=(G.teams[m.team].F.mods.sight||1)*(m.isB?Math.max(.75,wv):wv)*todVis(m,lvl)*((!m.isB&&m._dr!==false&&typeof droneLinkK==='function')?droneLinkK(m).vis:1)*(typeof teSightMul==='function'?teSightMul(m.team):1);if(!m.isB&&m.s.vis)return m.s.vis*k;return (m.isB?340:m.s.dom==='air'?340:m.s.dom==='naval'?380:280)*k;}
function detR(team,m,tgt){const c=m.s&&m.s.cls;let r=m.isB?(m.kind==='hq'||m.kind==='uplink'?210:170):(m.kind==='cbr'||(m.s&&m.s.airSpot)?360:m.s&&m.s.uav?340:c==='drone'||c==='heli'||c==='jet'||(m.s&&m.s.recon)?260:145);if(tgt&&!tgt.isB&&tgt.s){if(tgt.kind==='spy'||tgt.kind==='hero'||tgt.s.wpn==='snipe')r*=m.kind==='cbr'||(m.s&&(m.s.recon||m.s.uav))?1:.7;else if(tgt.s.camo&&!m.isB&&m.kind!=='cbr'&&!(m.s&&(m.s.recon||m.s.uav)))r*=.82;}return r*upgT(G.teams[team],'detect')*(typeof ldDet==='function'?ldDet(team):1)*(typeof teDetectMul==='function'?teDetectMul(team,m):1);}
function hiddenNow(e,anySmk){if((e.detT||0)>G.t)return false;if(e.isB)return (isTun(e)||isPost(e))&&e.built>=1&&G.t-(e.lastFire||-9)>3;if(e.stlT){if(G.t-(e.mv||-99)<1&&e.mv!=null||e.lastFire>0)e.stlT=0;else return true;}if((anySmk!==undefined?anySmk:(G.smokes&&G.smokes.length))&&G.t-(e.lastFire||-9)>1.5){const SM=G.smokes;for(let i=0;i<SM.length;i++){const S=SM[i];if(S.t>G.t&&ally(S.team,e.team)){const dx=e.x-S.x,dy=e.y-S.y;if(dx*dx+dy*dy<S.r*S.r)return true;}}}if(e.s.camo&&G.t-e.lastFire>3&&G.t-(e.mv||-9)>3)return true;if(G.t-e.lastFire<=(e.s.sub?6:2.5)||e.planting)return false;if(e.s.stealth)return true;const inf=e._inf!==undefined?e._inf:isInf(e.s);if(inf&&G.t-(e.mv||-9)>2&&G.t-e.lastFire>4){if(!(e._cvT>G.t-.6)){e._cvT=G.t;e._cvK=coverKind(e.x,e.y);}if(e._cvK===1)return true;}return !!(inf&&G.t-(e.mv||-9)>3&&upgT(G.teams[e.team],'camo'));}

/* ---------- production, research, building ---------- */
function unitCount(team,kind){let n=0;const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(!e.isB&&e.team===team&&e.kind===kind)n++;}const Q=qItems(G.teams[team],BASE[kind].from);for(let i=0;i<Q.length;i++)if(Q[i].kind===kind)n++;return n;}
/* Population cap (Battle, Generals-style): infantry 1, light vehicles 2, tanks/heavy 3, aircraft 3 (small drones 1), boats 2, ships 3. Supply trucks and construction vehicles are free. Derived from live units + queues, so it needs no saved state and stays identical on host, clients and after a checkpoint. */
const POP_CAP=Infinity,POP_CAP_SMALL=Infinity;   /* Abdullah 2026-12-20: remove all building/unit caps except leaders */
function popOf(s){if(!s||s.cls==='harv'||s.cls==='dozer')return 0;if(s.dom==='air')return s.uav?2:s.cls==='drone'?1:3;if(s.dom==='naval')return s.cls==='boat'?2:3;if(isInf(s))return 1;return(s.cls==='tank'||s.cls==='arty'||s.cost>=800)?3:2;}
function popCap(){return Infinity;}   /* Abdullah 2026-12-20: no global unit cap */
function popUsed(team,noQ){const T=G.teams[team];let n=0;const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(!e.isB&&!e.dead&&e.team===team&&!e.popFree)n+=popOf(e.s);}if(!noQ){vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const b=B[i];if(b.team===team&&b.built>=1&&!b.dead&&b.q)for(let j=0;j<b.q.length;j++)n+=popOf(stats(b.ofac||T.fac,b.q[j].kind));}}return n;}
function popFull(T,kind,noQ,fac){const c=popCap();if(c===Infinity)return false;return popUsed(T.id,noQ)+popOf(stats(fac||T.fac,kind))>c;}
function popWarn(T){if(T.ai)return;if((T._popMsg||-99)>G.t-8)return;T._popMsg=G.t;log(T.id,'Unit limit reached ('+popCap()+').','w');}
function rebuyFmt(s){s=Math.ceil(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
/* Per-building production (Abdullah 2026-11-13 20:15 "make units que and must be built in their home building for instance infantry in barracks like generals"):
   every production building has ITS OWN queue b.q = [{kind,t,c}] (unlimited, c = what was paid, refunded in full), builds one unit at a time, and the unit
   comes out of that building's door and walks to that building's rally point (b.rally, else the army's T.rally). Two Barracks = two queues in parallel. */
function prodBlds(team,cat){vsLists();const r=[],B=G.vsB;for(let i=0;i<B.length;i++){const e=B[i];if(e.team===team&&e.kind===cat&&e.built>=1&&!e.dead)r.push(e);}return r;}
function qItems(T,cat){const r=[],P=prodBlds(T.id,cat);for(let i=0;i<P.length;i++){const e=P[i];if(e.q)for(let j=0;j<e.q.length;j++)r.push(e.q[j]);}return r;}
function qPick(team,cat,kind){let best=null,bs=1e9;const nf=G.teams[team].fac,P=prodBlds(team,cat);for(let i=0;i<P.length;i++){const e=P[i],bf=e.ofac||nf;if(kind&&!allUnits(bf).includes(kind))continue;const n=(e.q?e.q.length:0)+(e.dis>G.t?50:0)+(kind&&bf!==nf?.5:0);if(n<bs){bs=n;best=e;}}return best;}
function bldName(b){const L=G.ents.filter(e=>e.isB&&e.team===b.team&&e.kind===b.kind&&e.built>=1&&!e.dead).sort((x,y)=>x.id-y.id);const nm=STRUCT[b.kind].name;return L.length>1?nm+' '+(L.indexOf(b)+1):nm;}
function qRefund(b){if(!b.q||!b.q.length)return;const T=G.teams[b.team];let sum=0;for(const i of b.q)sum+=i.c||0;b.q=[];if(!T||!sum)return;T.credits+=sum;stSp(T,-sum);if(!T.ai)log(T.id,`${STRUCT[b.kind].name} lost - its queue was refunded ($${sum}).`,'w',b.x,b.y);}
function enqueue(team,kind,bid){if(!BASE[kind])return false;if(kind==='harv'&&G&&G.battle&&!G.camp&&!G.noTe&&typeof ECON_TERR!=='undefined'&&!ECON_TERR.startingFob.harvestersEnabled)return false;const T=G.teams[team];let b=null;if(bid){const o=G.byId.get(bid);if(o&&o.isB&&o.team===team&&o.kind===BASE[kind].from&&o.built>=1&&!o.dead)b=o;}
  if(!b)b=qPick(team,BASE[kind].from,kind);if(!b)return false;const fac=(b.ofac&&FACTIONS[b.ofac])?b.ofac:T.fac,s=stats(fac,kind);
  if(kind==='champ'&&!heroOk(team,s))return false;if(kind==='cleric'&&(T.ldDead||(T.rebuy||0)>G.t)){if(!T.ai)log(team,T.ldDead?`${s.name} has fallen and cannot be replaced this battle.`:`A new ${s.name} can be chosen in ${rebuyFmt(T.rebuy-G.t)}.`,'w');return false;}if(!allUnits(fac).includes(kind))return false;if(kind===T.F.special&&fac===T.fac&&T.rank<SPEC_RANK){if(!T.ai)log(team,`${s.name} unlocks at general rank ${SPEC_RANK}.`,'w');return false;}const gcm=gdCostK(T,s,false),cst=Math.round(s.cost*gcm*(G.ec?ecCostMul(team,s.from):1)*ldCost(T,s)*(typeof ffDecoyCostMul==='function'?ffDecoyCostMul(T,s):1)*(typeof asymCostMul==='function'?asymCostMul(T,s):1)*(typeof teCostMul==='function'?teCostMul(T,s):1));if(T.credits<cst){if(!T.ai)log(team,'','ann:funds');return false;}
  if(s.limit&&unitCount(team,kind)>=s.limit){log(team,`Only one ${s.name} at a time.`,'w');return false;}
  if(popFull(T,kind,false,fac)){popWarn(T);return false;}
  const q=b.q||(b.q=[]);T.credits-=cst;stSp(T,cst);q.push({kind,t:0,c:cst});return true;}
// cancel one queued item with a full refund: by building + slot (right-click on the queued icon), else the newest item of that kind anywhere
function dequeue(team,kind,bid,idx){const T=G.teams[team];let b=bid?G.byId.get(bid):null,i=-1;if(b&&b.isB&&b.team===team&&b.q&&b.q.length){i=idx!=null&&b.q[idx]&&(!kind||b.q[idx].kind===kind)?idx:-1;if(i<0&&kind)for(let j=b.q.length-1;j>=0;j--)if(b.q[j].kind===kind){i=j;break;} }
  else{b=null;const s=BASE[kind];if(!s)return;const L=prodBlds(team,s.from).reverse();for(const o of L){if(!o.q)continue;for(let j=o.q.length-1;j>=0;j--)if(o.q[j].kind===kind){b=o;i=j;break;}if(b)break;}}
  if(!b||i<0)return;const it=b.q.splice(i,1)[0];T.credits+=it.c||0;stSp(T,-(it.c||0));}
function prodTime(T,s){let t=s.time/(1+((G&&G.bs)||1)*.6-.6);if(s.from!=='hq')t*=econBT(T.fac);t*=upgK(T,s.kind,'build');if(typeof ffProdTimeMul==='function')t*=ffProdTimeMul(T,s);if(typeof tcProdMul==='function')t*=tcProdMul(T,s);return t;}   /* L3 light economy: rich nations train slower, poorer ones faster */
const _PR_B1=[null];
function production(dt){vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const b=B[i];if(!b.q||!b.q.length)continue;if(b.dead){qRefund(b);continue;}if(b.built<1||b.dis>G.t||b.sell)continue;const T=G.teams[b.team];if(!T)continue;
    const bf=(b.ofac&&FACTIONS[b.ofac])?b.ofac:T.fac,it=b.q[0],s=stats(bf,it.kind);_PR_B1[0]=b;it.t+=dt*(G.ec?ecSpeedMul(T.id,_PR_B1):1)*ldProd(T,_PR_B1,s)*(typeof asymProdMul==='function'?asymProdMul(T,b,s):1)*(b.surgeT>G.t?(typeof ffSurgeRate==='function'?ffSurgeRate(b):1.5):1);if(it.t>=prodTime(T,s)){if(popFull(T,it.kind,1,bf)){it.t=prodTime(T,s);popWarn(T);continue;}b.q.shift();spawnFrom(T,b,it.kind,bf);}}
  _PR_B1[0]=null;
  const ts=G.teams;for(let ti=0;ti<ts.length;ti++){const T=ts[ti];
  for(const cat in T.rq){const r=T.rq[cat];if(!r)continue;if(!working(T.id,cat))continue;r.t+=dt;if(r.t>=UPG[r.key].time){T.rq[cat]=null;applyUpgrade(T,r.key);}}}}
function spawnFrom(T,b,kind,bf){const fac=(bf&&FACTIONS[bf])?bf:(b.ofac&&FACTIONS[b.ofac])?b.ofac:T.fac,s=stats(fac,kind);let a=Math.atan2(MAPH/2-b.y,MAPW/2-b.x),x=b.x+Math.cos(a)*(b.size/2+16),y=b.y+Math.sin(a)*(b.size/2+16),_teFb=null;
  if(s.dom==='naval'){const w=nearestPassXY('naval',b.x,b.y);if(!w)return;x=w[0];y=w[1];}
  else if(s.dom==='ground'){if(kind!=='harv'&&!b.rally&&T.teRallyTi>=0&&G.tcap&&G.tcap[T.teRallyTi]){const rt=G.tcap[T.teRallyTi];if(rt.owner===T.id&&rt.nodeType==='town'&&rt.townTier>=2&&rt.townSpec==='firebase'&&!rt.cont){const rp=nearestPassXY('ground',rt.x+24,rt.y+24);if(rp){x=rp[0];y=rp[1];_teFb=rt;}}}if(!_teFb){const p=nearestPassXY('ground',x,y);if(p){x=p[0];y=p[1];}}}
  const u=addUnit(T.id,kind,x,y,fac);T.built++;(T.made=T.made||{})[kind]=(T.made[kind]||0)+1;if(typeof ffOnSpawn==='function')ffOnSpawn(T,b,u);if(typeof asymOnSpawn==='function')asymOnSpawn(T,b,u);
  if(kind==='jet'){u.state='park';u.landed=true;const p=padPos(b,u);u.x=p.x;u.y=p.y;u.ang=u.va=-1.57;}
  else if(s.dom==='naval'){const dp=G.map.deeper(x,y,120);const rl=b.rally||T.rally,R=rl&&passXY('naval',rl.x,rl.y)?rl:{x:dp[0],y:dp[1]};setMove(u,R.x+simRnd(-30,30),R.y+simRnd(-30,30),'move');}
  else if(kind!=='harv'){const R=_teFb?{x:_teFb.x,y:_teFb.y}:(b.rally||T.rally||{x:b.x+Math.cos(a)*(b.size/2+70),y:b.y+Math.sin(a)*(b.size/2+70)});setMove(u,R.x+simRnd(-35,35),R.y+simRnd(-35,35),'move');}
  if(!_teFb&&b.kind==='factory'&&s.dom==='ground')FXE('roll',[b.id,u.id,b.x|0,b.y|0,x|0,y|0]);
  log(T.id,`${s.name} ready.`,'',x,y);}
function padPos(b,u){const o=[[-26,-22],[26,-22],[-26,22],[26,22]][u.id%4];return{x:b.x+o[0],y:b.y+o[1]};}
function startResearch(team,key){const T=G.teams[team],U=UPG[key];if(!U||T.upg[key]||(U.fac&&U.fac!==T.fac)||(U.bloc&&U.bloc!==blocOf(T.fac))||(U.req&&!T.upg[U.req]))return false;if(T.rq[U.at]||!done(team,U.at)||T.credits<U.cost)return false;
  if(Object.values(T.rq).some(r=>r&&r.key===key))return false;T.credits-=U.cost;stSp(T,U.cost);T.rq[U.at]={key,t:0};return true;}
function applyUpgrade(T,key){T.upg[key]=true;upgReset(T);log(T.id,'','ann:upgrade');log(T.id,`${upgName(T.fac,key)} complete.`,'g');
  for(const e of G.ents)if(!e.isB&&e.team===T.id){const nm=Math.round(e.s.hp*hpMult(T.id,e.kind));if(nm!==e.max){e.hp*=nm/e.max;e.max=nm;}}}
// Build rules. Every structure is built by a Construction Vehicle: returns 0 (not allowed) or 2 (allowed; a
// Construction Vehicle drives there and builds it). Near an enemy base a Construction Vehicle has to be on
// the spot before the foundation can even be laid.
const ZONE_R=460,ENEMY_R=380,FRONT_R=620,ONSITE_R=360;
// per-tick lists of live buildings and construction vehicles (validSpot is called 100+ times per AI placement search and
// used to scan every entity twice per call)
const _VS_OX=[0,-1,1,-1,1,0,0,-1,1],_VS_OY=[0,-1,-1,1,1,-1,1,0,0];
function vsLists(){if(G.vsT!==G.t||G.vsN!==G.ents.length){G.vsT=G.t;G.vsN=G.ents.length;const B=G.vsB||(G.vsB=[]),D=G.vsD||(G.vsD=[]);B.length=0;D.length=0;const E=G.ents,en=E.length;for(let i=0;i<en;i++){const e=E[i];if(e.dead)continue;if(e.isB)B.push(e);else if(e.kind==='dozer')D.push(e);}}return G;}
function validSpot(team,kind,x,y){validSpot.why='';const s=bstats(G.teams[team].fac,kind),size=s.size,h=size/2;const no=w=>{validSpot.why=w;return 0;};
  if(x<h+10||y<h+10||x>MAPW-h-10||y>MAPH-h-10)return no('Too close to the edge of the map.');
  for(let i=0;i<9;i++){const cx=Math.floor((x+_VS_OX[i]*h)/CELL),cy=Math.floor((y+_VS_OY[i]*h)/CELL);if(G.grid[cy*GW+cx]!==0)return no(STRUCT[kind].shore?(kind==='coast'?'Coastal batteries go on dry land right next to the water.':'Shipyards go on dry land right next to the water.'):'Cannot build on water or bridges.');}
  {let lo=1e9,hi=-1e9;for(let i=0;i<9;i++){const g=groundH(x+_VS_OX[i]*h,y+_VS_OY[i]*h);if(g<lo)lo=g;if(g>hi)hi=g;}if(hi-lo>7)return no('The ground is too rough there.');}
  let own=0,shoreOwn=false,enemy=1e9;vsLists();
  const B=G.vsB;for(let i=0;i<B.length;i++){const e=B[i];if(e.dead||!e.isB)continue;const g=(e.size+size)/2+14;if(Math.abs(e.x-x)<g&&Math.abs(e.y-y)<g)return no('Too close to another building.');const dx=e.x-x,dy=e.y-y,d2=dx*dx+dy*dy;if(e.team===team){if(e.built>=1){if(d2<ZONE_R*ZONE_R)own=1;if(d2<1690000)shoreOwn=true;}}else if(!ally(e.team,team)){const d=Math.sqrt(d2);if(d<enemy)enemy=d;}}
  const F=G.fields,fEx=h+(kind==='depot'?6:16);for(let i=0;i<F.length;i++){const f=F[i],dx=f.x-x,dy=f.y-y,mr=f.r+fEx;if(dx*dx+dy*dy<mr*mr)return no('Too close to a supply field.');}
  const O=G.oil,oR=h+40,oR2=oR*oR;for(let i=0;i<O.length;i++){const o=O[i],dx=o.x-x,dy=o.y-y;if(dx*dx+dy*dy<oR2)return no('Too close to an oil derrick.');}
  if(STRUCT[kind].shore){let wet=false;for(let a=0;a<6.28;a+=.4){const px=x+Math.cos(a)*(h+60),py=y+Math.sin(a)*(h+60);if(passXY('naval',px,py)&&!passXY('ground',px,py)){wet=true;break;}}
    if(!wet)return no((kind==='coast'?'Coastal batteries go on dry land right next to the water.':'Shipyards go on dry land right next to the water.'));}
  let hasDz=false,nearDz=false;for(let i=0,L=G.vsD,n=L.length;i<n;i++){const u=L[i];if(u.team!==team||u.dead)continue;hasDz=true;if(enemy<FRONT_R&&(u.x-x)*(u.x-x)+(u.y-y)*(u.y-y)<ONSITE_R*ONSITE_R){nearDz=true;break;}}
  if(!hasDz)return no('You need a Construction Vehicle to build. Train one at your Command HQ.');
  if(enemy<FRONT_R&&!nearDz)return no('Too close to an enemy base. Drive a Construction Vehicle there first.');
  return 2;}
// Cancel an unfinished building (Abdullah 2026-10-31): the whole price comes back, builders stand down.
/* Zero Hour SELL and REPAIR (zhfeel 2026-11-15). Sell: 3 s sell-off, then the building is removed and 50% of its cost comes back. Repair: a toggle; the building heals
   over REP_T seconds and the whole repair costs REP_COST of its price, paid as it heals (stops while you are broke). b.sell = sim time the sale completes; b.rep = 1. */
const SELL_T=3,SELL_PCT=.5,REP_T=40,REP_COST=.25;
function sellBld(team,ids){const T=G.teams[team];if(!T)return;for(const i of ids||[]){const b=G.byId.get(i);if(!b||b.dead||!b.isB||b.team!==team||b.built<1||b.sell||b.civ||b.kind==='garrison'||!STRUCT[b.kind])continue;
  b.sell=G.t+SELL_T;b.rep=0;const sum=(b.q||[]).reduce((s,q)=>s+(q.c||0),0);if(sum){T.credits+=sum;stSp(T,-sum);}b.q=[];}}
function repBld(team,ids,on){for(const i of ids||[]){const b=G.byId.get(i);if(!b||b.dead||!b.isB||b.team!==team||b.built<1||b.sell||b.civ||b.kind==='garrison'||!STRUCT[b.kind])continue;b.rep=(on===undefined?!b.rep:!!on)&&b.hp<b.max?1:0;}}
function sellTick(dt){for(const b of G.ents){if(!b.isB||b.dead||(!b.sell&&!b.rep))continue;const T=G.teams[b.team];if(!T)continue;
  if(b.sell){if(G.t>=b.sell){const r=Math.floor(bstats(T.fac,b.kind).cost*SELL_PCT);b.sold=1;T.credits+=r;stSp(T,-r);log(b.team,`${bstats(T.fac,b.kind).name} sold for $${r}.`,'g');kill(b,null);}continue;}
  if(b.hp>=b.max||b.built<1){b.rep=0;continue;}const h=Math.min(b.max-b.hp,b.max*dt/REP_T),c=h/b.max*bstats(T.fac,b.kind).cost*REP_COST;if(T.credits>=c){T.credits-=c;stSp(T,c);b.hp+=h;if(b.hp>=b.max-.01){b.hp=b.max;b.rep=0;}}}}
function cancelBld(team,tid){const b=G.byId.get(tid);if(!b||b.dead||!b.isB||b.team!==team||b.built>=1||b.kind==='hq')return;const T=G.teams[team],s=bstats(T.fac,b.kind),ref=b.paid!=null?b.paid:Math.round(s.cost*gdCostK(T,s,true,b.kind));for(const u of G.ents){if(u.bq&&u.bq.length)u.bq=u.bq.filter(id=>id!==b.id);if(u.order&&u.order.type==='build'&&u.order.target===b){u.order=null;u.path=null;dzNext(u);}}b.sold=1;kill(b,null);if(G.sel&&G.sel.length)G.sel=G.sel.filter(x=>x!==b);T.credits+=ref;stSp(T,-ref);log(team,`${s.name} canceled - refunded $${ref}.`);}
function placeBld(team,kind,x,y,dzId,queue){const T=G.teams[team],s=bstats(T.fac,kind);if(!bldAllowed(T.fac,kind))return false;if(!T.ai&&BUILD_ORDER.includes(kind)&&reqMet(team,kind)&&T.credits<Math.round(s.cost*gdCostK(T,s,true,kind))){log(team,'','ann:funds');return false;}if(!BUILD_ORDER.includes(kind)||!reqMet(team,kind)||T.credits<Math.round(s.cost*gdCostK(T,s,true,kind)))return false;if(s.limit&&G.ents.filter(e=>!e.dead&&e.isB&&e.team===team&&e.kind===kind).length>=s.limit){log(team,`You can have at most ${s.limit} ${s.name}s.`,'w');return false;}
  let m=validSpot(team,kind,x,y);if(!m){log(team,validSpot.why||'Cannot build there.','w');if(!T.ai)log(team,'','ann:cantBuild');return false;}
  const b=addBld(team,kind,x,y,false);if(!T.ai)log(team,'','ann:building');{const bc=Math.round(s.cost*gdCostK(T,s,true,kind));b.paid=bc;T.credits-=bc;stSp(T,bc);}
  if(m===2){b.nd=true;const dz=G.ents.filter(u=>u.kind==='dozer'&&u.team===team&&!u.dead);let pick=dz.find(u=>u.id===dzId);
    if(!pick){const idle=dz.filter(u=>!u.order||u.order.type!=='build');pick=(idle.length?idle:dz).reduce((p,q)=>Math.hypot(q.x-x,q.y-y)<Math.hypot(p.x-x,p.y-y)?q:p);}
    if(queue&&pick.order&&pick.order.type==='build'&&pick.order.target&&!pick.order.target.dead&&pick.order.target.built<1){(pick.bq||(pick.bq=[])).push(b.id);log(team,`${s.name} queued for the ${pick.s.name}.`);}
    else{pick.bq=[];pick.order={type:'build',target:b};pick.path=null;log(team,`${pick.s.name} on the way to build the ${s.name}.`);}}
  return true;}
// next foundation in a dozer's shift-queue (ids; skips finished/destroyed ones)
function dzNext(u){while(u.bq&&u.bq.length){const b=G.byId.get(u.bq.shift());if(b&&b.isB&&!b.dead&&b.built<1&&b.team===u.team){u.order={type:'build',target:b};u.path=null;return;}}}
// dozers that are actually working on a foundation (parked at an edge/corner with a build order on it)
function bldEdgeD(b,u){const dx=Math.max(0,Math.abs(b.x-u.x)-b.size/2),dy=Math.max(0,Math.abs(b.y-u.y)-b.size/2);return Math.sqrt(dx*dx+dy*dy);}
const _BA_C=new Float64Array(11),_BA_S=new Float64Array(11),_BA_OUT=[0,0];for(let i=0;i<11;i++){const a=i*Math.PI*2/11;_BA_C[i]=Math.cos(a);_BA_S[i]=Math.sin(a);}
function bldApproach(u,b){const pb=P_B;if(G.boccU!==G.upN||!G.bocc||G.bdirty)bocc();P_B=true;try{const rad=Math.max(b.size/2+Math.max((u.r||12)+8,22),b.size/2+20),a0=Math.atan2(u.y-b.y,u.x-b.x),p0x=b.x+Math.cos(a0)*rad,p0y=b.y+Math.sin(a0)*rad;
  if((u.x!==b.x||u.y!==b.y)&&passXY('ground',p0x,p0y)){_BA_OUT[0]=p0x;_BA_OUT[1]=p0y;return _BA_OUT;}
  let bx=0,by=0,bd=1e18;for(let i=1;i<12;i++){const px=b.x+_BA_C[i-1]*rad,py=b.y+_BA_S[i-1]*rad;if(!passXY('ground',px,py))continue;const d=(px-u.x)**2+(py-u.y)**2;if(d<bd){bd=d;bx=px;by=py;}}
  if(bd<1e18){_BA_OUT[0]=bx;_BA_OUT[1]=by;return _BA_OUT;}const p=nearestPassXY('ground',b.x,b.y);if(p){_BA_OUT[0]=p[0];_BA_OUT[1]=p[1];return _BA_OUT;}_BA_OUT[0]=b.x;_BA_OUT[1]=b.y;return _BA_OUT;}finally{P_B=pb;}}
function _dzOk(px,py,r,b){if(px<r+10||py<r+10||px>MAPW-r-10||py>MAPH-r-10||!passXY('ground',px,py))return false;const B=G.vsB;for(let i=0;i<B.length;i++){const e=B[i];if(e===b||e.dead)continue;const m=e.size/2+r+2;if(Math.abs(px-e.x)<m&&Math.abs(py-e.y)<m)return false;}return true;}
function _dzBusy(px,py,r,u){const D=G.vsD,r2=4*r*r;for(let i=0;i<D.length;i++){const d=D[i];if(d!==u&&!d.dead&&d.building){const dx=px-d.x,dy=py-d.y;if(dx*dx+dy*dy<r2)return true;}}return false;}
const _DZ_PX=new Float64Array(16),_DZ_PY=new Float64Array(16),_DZ_OUT=[0,0];
function dzBuildSpot(u,b){const h=b.size/2,r=u.r||12,off=r+10;vsLists();
  const dx=u.x-b.x,dy=u.y-b.y,ex=b.x+Math.max(-h,Math.min(h,dx)),ey=b.y+Math.max(-h,Math.min(h,dy));
  const sx=dx>h?1:dx<-h?-1:0,sy=dy>h?1:dy<-h?-1:0,L=sx&&sy?1.4142135623730951:1;
  if(sx||sy){const px=ex+sx/L*off,py=ey+sy/L*off;if(_dzOk(px,py,r,b)&&!_dzBusy(px,py,r,u)){_DZ_OUT[0]=px;_DZ_OUT[1]=py;return _DZ_OUT;}}
  const pad=h+off,cpad=h+Math.ceil(off*.75),bx=b.x,by=b.y,h5=h*.5;
  _DZ_PX[0]=bx;_DZ_PY[0]=by-pad;_DZ_PX[1]=bx+pad;_DZ_PY[1]=by;_DZ_PX[2]=bx;_DZ_PY[2]=by+pad;_DZ_PX[3]=bx-pad;_DZ_PY[3]=by;
  _DZ_PX[4]=bx-h5;_DZ_PY[4]=by-pad;_DZ_PX[5]=bx+h5;_DZ_PY[5]=by-pad;_DZ_PX[6]=bx+pad;_DZ_PY[6]=by-h5;_DZ_PX[7]=bx+pad;_DZ_PY[7]=by+h5;
  _DZ_PX[8]=bx+h5;_DZ_PY[8]=by+pad;_DZ_PX[9]=bx-h5;_DZ_PY[9]=by+pad;_DZ_PX[10]=bx-pad;_DZ_PY[10]=by+h5;_DZ_PX[11]=bx-pad;_DZ_PY[11]=by-h5;
  _DZ_PX[12]=bx-cpad;_DZ_PY[12]=by-cpad;_DZ_PX[13]=bx+cpad;_DZ_PY[13]=by-cpad;_DZ_PX[14]=bx+cpad;_DZ_PY[14]=by+cpad;_DZ_PX[15]=bx-cpad;_DZ_PY[15]=by+cpad;
  let bi=-1,bd=1e18,bki=-1,bkd=1e18;
  for(let i=0;i<16;i++){const px=_DZ_PX[i],py=_DZ_PY[i];if(!_dzOk(px,py,r,b))continue;const ox=px-u.x,oy=py-u.y,d2=ox*ox+oy*oy;if(!_dzBusy(px,py,r,u)){if(d2<bd){bd=d2;bi=i;}}else if(d2<bkd){bkd=d2;bki=i;}}
  if(bi>=0){_DZ_OUT[0]=_DZ_PX[bi];_DZ_OUT[1]=_DZ_PY[bi];return _DZ_OUT;}
  if(bki>=0){_DZ_OUT[0]=_DZ_PX[bki];_DZ_OUT[1]=_DZ_PY[bki];return _DZ_OUT;}
  const pad2=h+r+18;
  if(_dzOk(bx,by-pad2,r,b)){_DZ_OUT[0]=bx;_DZ_OUT[1]=by-pad2;return _DZ_OUT;}
  if(_dzOk(bx+pad2,by,r,b)){_DZ_OUT[0]=bx+pad2;_DZ_OUT[1]=by;return _DZ_OUT;}
  if(_dzOk(bx,by+pad2,r,b)){_DZ_OUT[0]=bx;_DZ_OUT[1]=by+pad2;return _DZ_OUT;}
  if(_dzOk(bx-pad2,by,r,b)){_DZ_OUT[0]=bx-pad2;_DZ_OUT[1]=by;return _DZ_OUT;}
  _DZ_OUT[0]=bx;_DZ_OUT[1]=by;return _DZ_OUT;}
function dzClear(u,b,tx,ty){const dx=tx-u.x,dy=ty-u.y,d=Math.sqrt(dx*dx+dy*dy);if(d>140||!los('ground',u.x,u.y,tx,ty))return false;
  vsLists();const r=u.r||12,n=Math.max(1,Math.ceil(d/14)),B=G.vsB,bn=B.length;
  for(let i=1;i<=n;i++){const t=i/n,qx=u.x+dx*t,qy=u.y+dy*t;
    for(let j=0;j<bn;j++){const e=B[j];if(e.dead)continue;const m=e.size/2+(e===b?r*.5:r);if(Math.abs(qx-e.x)<m&&Math.abs(qy-e.y)<m)return false;}}
  return true;}
function bldWorkers(b){let n=0;const ds=vsLists().vsD;for(let i=0;i<ds.length;i++){const u=ds[i];if(!u.dead&&u.team===b.team&&u.order&&u.order.type==='build'&&u.order.target===b&&bldEdgeD(b,u)<=54)n++;}return n;}
function updDozer(u,dt){u.building=false;const o=u.order;
  if(o&&o.type==='build'){const b=o.target;if(b.dead||b.built>=1){u.order=null;dzNext(u);return;}
    if(bldEdgeD(b,u)>36){let sx,sy;if(u._dzB===b.id&&u._dzBv===(G.boccV|0)&&G.t<(u._dzT||0)){sx=u._dzX;sy=u._dzY;}else{const sp=dzBuildSpot(u,b);sx=sp[0];sy=sp[1];u._dzB=b.id;u._dzBv=G.boccV|0;u._dzT=G.t+.4;u._dzX=sx;u._dzY=sy;}if(dzClear(u,b,sx,sy))stepTo(u,sx,sy,dt,true);else navTo(u,sx,sy,dt,true);return;}
    u.v=0;u.path=null;u.building=true;u.hd=u.ang=Math.atan2(b.y-u.y,b.x-u.x);u.lastFire=G.t;return;}
  if(o&&o.type==='clr'&&rubClear(u,dt))return;
  if(o&&o.type==='road'&&dozeRoad(u,dt))return;
  if(o&&o.type==='lgj'&&lgDoze(u,dt))return;
  if(o&&o.type==='fix'){const v=o.target;if(!v||v.dead||!v.crit){u.order=null;return;}const vx=v.x-u.x,vy=v.y-u.y,vr=v.r+u.r+24;if(vx*vx+vy*vy>vr*vr){navTo(u,v.x,v.y,dt,true);return;}u.v=0;u.path=null;u.building=true;u.hd=u.ang=Math.atan2(vy,vx);u.lastFire=G.t;critFix(v,dt);return;}
  if(o&&o.type==='move'){const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy<196||stalled(u,o))u.order=null;else{navTo(u,o.x,o.y,dt,true);return;}}
  // idle: fix a hurt vehicle nearby, then finish a nearby foundation, otherwise patch up damaged buildings close by
  u.fxT=(u.fxT||0)-dt;if(u.fxT<=0){u.fxT=1;const v=critNear(u,300);if(v){u.order={type:'fix',target:v};return;}if(rubIdle(u))return;
    u._rep=null;const dn=nearbyN(u.x,u.y,360,_DZ_N);for(let i=0;i<dn;i++){const b=_DZ_N[i];if(!b.isB||b.team!==u.team||b.dead)continue;if(b.built<1&&b.nd){const dx=b.x-u.x,dy=b.y-u.y;if(dx*dx+dy*dy<102400){u.order={type:'build',target:b};return;}}if(b.built>=1&&b.hp<b.max&&G.t-b.lastHit>4&&bldEdgeD(b,u)<70&&!u._rep)u._rep=b;}}
  const hurt=u._rep;if(hurt&&!hurt.dead&&hurt.built>=1&&hurt.hp<hurt.max&&G.t-hurt.lastHit>4&&bldEdgeD(hurt,u)<70){hurt.hp=Math.min(hurt.max,hurt.hp+hurt.max*.012*dt);u.building=true;}else u._rep=null;}
const _DZ_N=[];

/* ---------- movement ---------- */
// Vehicle-style motion: each unit has a heading that turns at a limited rate, accelerates and brakes,
// slows down to turn, and eases into its final stop. Infantry turn and accelerate quickly; tanks pivot; ships are slow to answer the helm.
const MOVE={inf:[9,140],at:[9,140],hacker:[9,140],hero:[10,160],harv:[2.8,65],ammot:[3.0,70],dozer:[2.8,65],apc:[3.4,92],tank:[2.1,52],aa:[2.8,70],arty:[1.95,46],boat:[1.6,40],ship:[.55,10],heli:[2.3,55],drone:[3,80]};
// Vehicle handling: tracked vehicles pivot on the spot, wheeled ones need speed to turn (a turning circle) and slow
// into tight corners; everything ground-based labours uphill and runs a little faster downhill.
const WHEELED=new Set(['bmt','ammot','harv','apc','jeep','ew','krb','cbr','raidlead','idome','aa']);
const _SFL=new WeakMap(),_VM_APC=[3.5,96],_VM_WL=[4.2,130],_VM_LT=[2.95,82],_VM_DEF=[4,80];
function _sfl(s){let f=_SFL.get(s);if(f===undefined){const n=s.name||'';f=(/Technical/.test(n)?1:0)|(/Technical|Patrol|Humvee|Scout|Truck|Jeep/i.test(n)?2:0);_SFL.set(s,f);}return f;}
function isWheeled(u){const s=u.s;return WHEELED.has(u.kind)||(u.kind==='arty'&&s.rocket)||!!(_sfl(s)&1);}
const LIGHT_VEH=new Set(['jeep','raidlead','atgm','apc','ew','ammot','harv']);
function isLightVeh(u){const s=u&&u.s;if(!s||s.dom!=='ground')return false;return LIGHT_VEH.has(u.kind)||!!(_sfl(s)&2);}
function vehMove(u){const s=u&&u.s;if(!s)return _VM_DEF;const base=MOVE[s.cls]||_VM_DEF;if(s.dom!=='ground'||base[0]>=8)return base;if(u.kind==='apc')return _VM_APC;if(isWheeled(u)&&isLightVeh(u))return _VM_WL;if(isLightVeh(u))return _VM_LT;return base;}
// Fixed-wing flight (Shahed/fixed-wing drones, UAVs, TB2s, carrier drones): they hold cruise airspeed and bank into turns.
function isFW(u){if(!u||!u.s||u.s.dom!=='air'||u.kind==='heli'||u.kind==='jet')return false;if(u.kind==='uav'||u.kind==='tb2'||u._carr)return true;if(u.kind!=='drone')return false;const f=G.teams[u.team].fac;return u.fw!==undefined?u.fw:(u.fw=(f==='IR'||f==='RS'||f==='DW'||f==='US'||f==='IL'||f==='RU'));}
function flyFW(u,x,y,dt,terminal){const dx=x-u.x,dy=y-u.y,want=Math.atan2(dy,dx);if(u.hd==null)u.hd=u.ang||0;const cr=u.s.spd*(.75+.25*wxNow().air)*(u._dr===false?1:typeof droneLinkK==='function'?droneLinkK(u).spd:1);if(u.v==null||u.v<cr*.5)u.v=cr*.7;
  u.v+=(cr-u.v)*Math.min(1,dt*1.2);const dg=Math.sqrt(dx*dx+dy*dy),w=terminal?(dg<120?6:4):1.35;if(terminal&&dg<120)u.hd+=angDiff(u.hd,want)*Math.min(1,dt*10);u.hd+=Math.max(-w*dt,Math.min(w*dt,angDiff(u.hd,want)));u.ang=u.hd;
  u.x+=Math.cos(u.hd)*u.v*dt;u.y+=Math.sin(u.hd)*u.v*dt;u.x=Math.max(-60,Math.min(MAPW+60,u.x));u.y=Math.max(-60,Math.min(MAPH+60,u.y));u.mv=G.t;u.vt=G.t;}
// idle fixed-wing craft orbit continuously around their station instead of hovering in place
function loiter(u,dt){if(!u.lc){u.lc={x:u.x,y:u.y};}else{const lx=u.lc.x-u.x,ly=u.lc.y-u.y;if(lx*lx+ly*ly>490000){u.lc.x=u.x;u.lc.y=u.y;}}const R=u.kind==='uav'||u.kind==='tb2'?190:150,dx=u.x-u.lc.x,dy=u.y-u.lc.y,dc=Math.sqrt(dx*dx+dy*dy),dir=(u.id&1)?1:-1,a=Math.atan2(dy,dx)+(dc>R*1.3?0:.55*dir);const rr=dc>R*1.3?R*.6:R;flyFW(u,u.lc.x+Math.cos(a)*rr,u.lc.y+Math.sin(a)*rr,dt,false);}
// Roads (Conquest): units on a road drive/walk faster - wheeled +30%, tracked and infantry +15% - so the bigger maps don't feel slow.
// Reads the road mask the map painter builds (same on host and clients), so it is deterministic.
const ROAD_W=1.3,ROAD_T=1.15;
// Seasons: Autumn mud slows wheeled vehicles (a lot) and tracked ones (a little) off the roads; Winter snow slows infantry (and a little the
// vehicles) off the roads. Roads are never slowed, so they matter more. Deterministic: depends only on G.ssn and the road mask.
function ssnK(u,whl,foot){const s=G.ssn;if(s!==2&&s!==3)return 1;return s===2?(whl?.72:foot?1:.9):(foot?.84:whl?.88:.94);}
function roadK(u,whl,foot){const rm=G&&G.roadMask;if(!rm||!rm.d)return 1;const ix=(u.x/rm.C)|0,iy=(u.y/rm.C)|0;if(ix<0||iy<0||ix>=rm.w||iy>=rm.h)return 1;const t=rm.d[iy*rm.w+ix];if(!t)return 1;if(t>=3)return whl?1.20:foot?1.08:1.10;if(t===2)return whl?1.12:foot?1.04:1.06;return whl?1.05:1.02;}
function stepTo(u,x,y,dt,fin,dPre){if(u.s.dom==='air'&&(u.fw!==undefined?u.fw:isFW(u))){const t=u.target;let gx=x,gy=y,term=false;
    if(t&&!t.dead){const tx=t.x-u.x,ty=t.y-u.y,td2=tx*tx+ty*ty;if(t.x===x&&t.y===y&&td2>176400){const dd=Math.sqrt(td2),a=Math.atan2(ty,tx)+Math.PI/2,off=((u.id%5)-2)*Math.min(90,(dd-260)*.35);gx=t.x+Math.cos(a)*off;gy=t.y+Math.sin(a)*off;}term=u.s.wpn==='boom'&&td2<67600;}
    flyFW(u,gx,gy,dt,term);return;}
  const sx=x-u.x,sy=y-u.y,dist2=dPre!==undefined?dPre:Math.sqrt(sx*sx+sy*sy);
  const want=Math.atan2(sy,sx)+((u.avT||0)>G.t&&dist2>60?u.avO||0:0),M=u._vm||vehMove(u),d=u.s.dom;
  if(u.hd==null||(M[0]>=8&&G.t-(u.vt??-9)>.3))u.hd=u.ang;if(u.v==null)u.v=0;const err0=angDiff(u.hd,want);const whl=u._whl!==undefined?u._whl:(d==='ground'&&M[0]<8&&isWheeled(u)),lveh=u._lv!==undefined?u._lv:(d==='ground'&&M[0]<8&&isLightVeh(u));
  let tr=M[0]*dt;if(whl){tr*=Math.min(1.25,.25+u.v/Math.max(20,u.s.spd*.45));if(u.v<6&&Math.abs(err0)>.6)u.v=Math.max(u.v,7);}
  const err=err0;u.hd+=Math.max(-tr,Math.min(tr,err));
  const ae=Math.abs(angDiff(u.hd,want)),foot=u._foot!==undefined?u._foot:(M[0]>=8);let f=foot?(ae<1.2?1:.35):Math.max(.14,Math.cos(Math.min(ae,1.42)));
  if(whl)f=Math.max(.34,Math.cos(Math.min(ae,1.22)));if(!foot&&u.v>12&&ae>.22)f*=Math.max(.38,1-(ae/3.14)*(lveh?.28:.56))*(ae>1.0?.86:1);
  let ca=0,sa=0,trigOk=false,sl=1;
  if(d==='ground'){if(u._sl==null||((u.id+G.upN)&3)===0){ca=Math.cos(u.hd);sa=Math.sin(u.hd);trigOk=true;const g0=groundH(u.x,u.y),g1=groundH(u.x+ca*14,u.y+sa*14),gr=(g1-g0)/14;u._sl=Math.max(.45,Math.min(1.15,1-gr*(foot?.9:1.6)));}sl=u._sl;}
  const wx=wxNow(),T0=G.teams[u.team];let smk=1;if(G.smokes&&G.smokes.length){const SM=G.smokes;for(let i=0;i<SM.length;i++){const S=SM[i];if(S.t>G.t&&S.team===u.team){const dx=u.x-S.x,dy=u.y-S.y;if(dx*dx+dy*dy<S.r*S.r){smk=1.25;break;}}}}
  const veh=u._veh!==undefined?u._veh:isVeh(u.s);
  let top=u.s.spd*f*sl*(u.drg?.6:1)*(G.fln&&d==='ground'?floodSlow(u):1)*(G.bfFN&&d==='ground'?fireSlow(u):1)*(G.rubN&&d==='ground'?rubSlow(u):1)*(d==='ground'&&G.wood?woodSlow(u):1)*uUpg(T0,u,'spd')*(d==='ground'?wx.spd*roadK(u,whl,foot)*ssnK(u,whl,foot):d==='air'?(.75+.25*wx.air):1)*((u.supp||0)>.5?.52:1)*(u.crit?critSpd(u):1)*(u.dgS||1)*(u.jamSlow>G.t?.55:1)*(veh&&auraNear(u,'raid')?1.2:1)*((T0.raidT||0)>G.t&&u.s.armor==='heavy'?1.35:1)*smk*(d==='ground'&&u.s.armor!=='heavy'&&G.t-(u.lastFire||-9)<3&&(DOCT[T0.fac]||{}).hitrun?1.25:1)*(u._dr===false?1:typeof droneLinkK==='function'?droneLinkK(u).spd:1);if(u.order&&u.order.cap)top=Math.min(top,u.order.cap*f);if(fin){const brake=M[1]*1.4;top=Math.min(top,Math.sqrt(2*brake*Math.max(0,dist2-2))+4);}
  if(u.retreat)top*=1.15;if(u.insT>G.t)top*=1.15;top*=ldSpd(u);if(u.kind==='ammot'&&!u.smug&&_amBloc(u.team)==='MEC')top*=1.18;if(typeof ffSpdMul==='function')top*=ffSpdMul(u,T0,whl,foot);if(typeof tcSpdMul==='function')top*=tcSpdMul(u,T0);if(typeof asymSpdMul==='function')top*=asymSpdMul(u);if(typeof teSpdMul==='function')top*=teSpdMul(u,T0,sl);
  if(d==='ground'&&!foot&&G.hash&&u.v>4){if(!trigOk){ca=Math.cos(u.hd);sa=Math.sin(u.hd);trigOk=true;}const la=u.r*2+12,px=u.x+ca*la,py=u.y+sa*la,an=nearbyN(px,py,34,AV_N),um=u._ms||massOf(u);for(let i=0;i<an;i++){const o=AV_N[i];if(o===u||o.dead||o.isB||!o.s||o.s.dom!=='ground'||(!o.order&&o.team===u.team&&u.order))continue;if(u.order&&u.order.type==='enter'&&o.order&&o.order.type==='enter'&&o.order.target===u.order.target&&bldEdgeD(u.order.target,u)<110)continue;/* a comrade standing still is shoved aside (separate), not driven around */const dx=o.x-px,dy=o.y-py,rm=o.r+u.r*.8;if(dx*dx+dy*dy>rm*rm)continue;const om=o._ms||massOf(o);
    if((o.v||0)>4&&Math.abs(angDiff(u.hd,o.ang||0))>2.2&&om>=um*.5){u.hd+=Math.min(2.2*dt,.16);trigOk=false;top*=.85;}else if((o.v||0)>4&&Math.abs(angDiff(u.hd,o.ang||0))<.6)top=Math.min(top,Math.max(8,(o.v||0)*.95));else if(om>=um*.5){const ah=angDiff(u.hd,Math.atan2(o.y-u.y,o.x-u.x));u.hd-=Math.sign(ah||1)*Math.min(1.8*dt,.12);trigOk=false;top*=.75;/* a vehicle in the way (a dozer at work, a parked truck): steer clearly around it for a moment instead of leaning on it */if((o.v||0)<=4){u.avO=-Math.sign(ah||1)*.85;u.avT=G.t+.8;}}break;}}
  const brakeMul=d==='ground'&&M[0]<8?(lveh?2.65:1.55):2.2;const acc=(u.v<top?M[1]:M[1]*brakeMul)*dt;u.v+=Math.max(-acc,Math.min(acc,top-u.v));u.vt=G.t;
  const st=Math.min(u.v*dt,dist2+.5);if(!trigOk){ca=Math.cos(u.hd);sa=Math.sin(u.hd);}const nx=u.x+ca*st,ny=u.y+sa*st;u.ang=u.hd;
  {const ph=P_H;P_H=!!(G.rubN&&d==='ground'&&rubHeavy(u)&&!rubAt(u.x,u.y));   // a heavy vehicle can't climb onto rubble (one already on it may drive off)
  if(passXY(d,nx,ny)){u.x=nx;u.y=ny;}else if(passXY(d,nx,u.y)){u.x=nx;u.v*=.97;}else if(passXY(d,u.x,ny)){u.y=ny;u.v*=.97;}else{u.v*=.3;u.hd+=.6*dt*Math.sign(err||1);}P_H=ph;}
  if(st>.01){u.mv=G.t;if(typeof asymShoveWrecks==='function')asymShoveWrecks(u);}}
// A move that stops making progress ends instead of pushing forever: close to the spot (crowded by other units or a
// building) it counts as arrived; further away the unit re-plans its route, then gives up after a while.
// the goal lies under a building (a support unit sent to an enemy factory, a truck to the HQ) and the unit stands against
// that building: it is as close as it can get, so the move ends (it used to lean on the wall for 16 s)
function touchGoalB(u,o){if(u.s.dom!=='ground')return false;if(G.boccU!==G.upN||!G.bocc||G.bdirty)bocc();if(o.gb===undefined||o.gbv!==G.boccV){o.gbv=G.boccV;const cx=Math.floor(o.x/CELL),cy=Math.floor(o.y/CELL);o.gb=0;
    if(cx>=0&&cy>=0&&cx<GW&&cy<GH&&G.bocc[cy*GW+cx]){vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const b=B[i];if(!b.dead&&Math.abs(b.x-o.x)<=b.size/2&&Math.abs(b.y-o.y)<=b.size/2){o.gb=b.id;break;}}}}
  const b=o.gb&&G.byId.get(o.gb);if(!b||b.dead)return false;return Math.max(Math.abs(u.x-b.x),Math.abs(u.y-b.y))-b.size/2<u.r+30;}
function stalled(u,o){const dx=o.x-u.x,dy=o.y-u.y,d=Math.sqrt(dx*dx+dy*dy);if(u.so!==o){u.so=o;u.sbD=d;u.sbT=G.t;u.srp=0;return false;}
  if(d<u.sbD-4){u.sbD=d;u.sbT=G.t;return false;}const w=G.t-u.sbT;if(d<70&&w>2.5)return true;if(w>2.5&&d<400&&touchGoalB(u,o))return true;if(w>7&&!u.srp){u.srp=1;u.path=null;}if(w>16){u.srp=0;return true;}return false;}
function smoothP(d,x0,y0,P){if(!P||P.length<3)return P;const out=[];let cx=x0,cy=y0,i=0;while(i<P.length){let j=Math.min(P.length-1,i+14);while(j>i&&!los(d,cx,cy,P[j][0],P[j][1]))j--;out.push(P[j]);cx=P[j][0];cy=P[j][1];i=j+1;}return out;}
// group moves: one shared route for the whole group instead of one search per unit; each unit joins it and peels
// off to its own formation slot at the end
/* ---------- Flow fields ----------
   For a big group move, one search outward from the destination gives every grid cell its distance to the goal; each
   unit then just walks "downhill" (smoothed by line of sight), so a whole army costs one search instead of one per unit,
   and units spread over every good route instead of queueing on one. Same passability and costs as findPath.
   Fields are cached per destination and rebuilt when the map or buildings change. */
const FFC=new Map(),FF_POOL=[],FF_DIR_POOL=[],_FFB_POOL=[],_FFB_LIVE=new Map();
const FF_DX=[0,1,1,1,0,-1,-1,-1],FF_DY=[-1,-1,0,1,1,1,0,-1],FF_DD=[1,1.414,1,1.414,1,1.414,1,1.414];
const _FF_NP=[0,0];let FFH=null,FFI=null,FFCL=null;
function ffBuf(){while(FF_POOL.length){const a=FF_POOL.pop();if(a.length===PN)return a.fill(Infinity);}return new Float32Array(PN).fill(Infinity);}
function ffDirBuf(){while(FF_DIR_POOL.length){const a=FF_DIR_POOL.pop();if(a.length===PN)return a.fill(-1);}return new Int8Array(PN).fill(-1);}
function ffRet(f){if(!f)return;if(f.d&&f.d.length===PN&&FF_POOL.length<12)FF_POOL.push(f.d);if(f.dir&&f.dir.length===PN&&FF_DIR_POOL.length<12)FF_DIR_POOL.push(f.dir);}
function ffBRet(b){if(!b)return;b.stale=null;if(_FFB_POOL.length<4)_FFB_POOL.push(b);}
function ffcClear(){for(const F of FFC.values())if(F)ffRet(F.f);FFC.clear();for(const b of _FFB_LIVE.values()){if(b){ffRet(b);ffBRet(b);}}_FFB_LIVE.clear();if(G&&G._ffQ)G._ffQ.length=0;}
function ffDirBake(f){if(!f||!f.d||!f.dir)return;const d=f.d,dir=f.dir,goal=f.goal,gw=GW,gh=GH,pc=pathCache(false,!!P_B,!!P_H),pass=pc.pass;
  for(let cy=0;cy<gh;cy++){const r=cy*gw;for(let cx=0;cx<gw;cx++){const ci=r+cx;if(ci===goal||!(d[ci]<Infinity)){dir[ci]=-1;continue;}
    let bk=-1,bd=d[ci];
    for(let k=0;k<8;k++){const dx=FF_DX[k],dy=FF_DY[k],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;
      const ni=ny*gw+nx;if(!(d[ni]<bd))continue;
      if(dx&&dy&&(!pass[r+nx]||!pass[ny*gw+cx]))continue;
      bd=d[ni];bk=k;}
    dir[ci]=bk;}}}
function _ffMakeB(key,goal,gv,bv,stale){
  const cap=Math.min(PN*8,72000);let b=_FFB_POOL.pop();
  if(!b)b={d:null,dir:null,goal:0,key:0,hf:new Float32Array(cap),hi:new Int32Array(cap),cl:new Uint8Array(PN),hn:0,it:0,cap,gv:0,bv:0,pn:0,done:false,stale:null};
  else{if(b.hf.length<cap){b.hf=new Float32Array(cap);b.hi=new Int32Array(cap);}if(b.cl.length!==PN)b.cl=new Uint8Array(PN);else b.cl.fill(0,0,PN);b.cap=cap;}
  b.d=ffBuf();b.dir=ffDirBuf();b.goal=goal;b.key=key;b.hn=1;b.it=0;b.gv=gv;b.bv=bv;b.pn=PN;b.done=false;b.stale=stale||null;
  b.d[goal]=0;b.hf[0]=0;b.hi[0]=goal;return b;}
function ffAdvance(b,budget){const d=b.d,HF=b.hf,HI=b.hi,cl=b.cl,cap=b.cap,gw=GW,gh=GH;
  const pc=pathCache(false,!!P_B,!!P_H),pass=pc.pass,cost=pc.cost;
  let HN=b.hn,it=0;
  while(HN>0&&HN<cap-9&&b.it<8500&&it<budget){
    const cur=HI[0];HN--;
    if(HN>0){const f=HF[HN],v=HI[HN];let k=0;for(;;){const l=2*k+1,r=l+1;let m=-1,mf=f;if(l<HN&&HF[l]<mf){m=l;mf=HF[l];}if(r<HN&&HF[r]<mf){m=r;}if(m<0)break;HF[k]=HF[m];HI[k]=HI[m];k=m;}HF[k]=f;HI[k]=v;}
    if(cl[cur])continue;cl[cur]=1;b.it++;it++;const cx=cur%gw,cy=(cur/gw)|0,cd=d[cur];
    for(let k=0;k<8;k++){const dx=FF_DX[k],dy=FF_DY[k],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=gw||ny>=gh)continue;
      const ni=ny*gw+nx;if(!pass[ni]||cl[ni])continue;if(dx&&dy&&(!pass[cy*gw+nx]||!pass[ny*gw+cx]))continue;
      const nd=cd+FF_DD[k]*cost[ni];if(nd<d[ni]){d[ni]=nd;
        let kk=HN++;while(kk>0){const p=(kk-1)>>1;if(HF[p]<=nd)break;HF[kk]=HF[p];HI[kk]=HI[p];kk=p;}HF[kk]=nd;HI[kk]=ni;}}}
  b.hn=HN;G.pfN=(G.pfN||0)+it;
  if(HN===0||HN>=cap-9||b.it>=8500){ffDirBake(b);b.done=true;}
  return b.done;}
function _ffCommit(b){const old=FFC.get(b.key);if(old&&old.f)ffRet(old.f);if(old)FFC.delete(b.key);
  FFC.set(b.key,{f:{d:b.d,dir:b.dir,goal:b.goal},gv:b.gv,bv:b.bv,t:G.t,pn:b.pn});
  while(FFC.size>8){const ek=FFC.keys().next().value,ev=FFC.get(ek);FFC.delete(ek);if(ev)ffRet(ev.f);}
  _FFB_LIVE.delete(b.key);b.d=null;b.dir=null;ffBRet(b);}
function ffStart(gx,gy,key,stale){if(!nearestPassOut('ground',Math.floor(gx/CELL),Math.floor(gy/CELL),_FF_NP))return false;
  const goal=_FF_NP[1]*GW+_FF_NP[0],gv=G.gridV|0,bv=G.boccV|0;
  if(key==null)key=goal;
  if(_FFB_LIVE.has(key)){const ex=_FFB_LIVE.get(key);if(ex.gv===gv&&ex.bv===bv&&ex.pn===PN)return false;_FFB_LIVE.delete(key);ffRet(ex);ffBRet(ex);}
  const q=G._ffQ||(G._ffQ=[]);
  while(q.length>=4){const dk=q.shift(),db=_FFB_LIVE.get(dk);if(db){P_B=true;try{ffAdvance(db,8500);}finally{P_B=false;}_ffCommit(db);}}
  const b=_ffMakeB(key,goal,gv,bv,stale);
  _FFB_LIVE.set(key,b);q.push(key);
  P_B=true;try{ffAdvance(b,2400);}finally{P_B=false;}
  if(b.done){const qi=q.indexOf(key);if(qi>=0)q.splice(qi,1);_ffCommit(b);return true;}
  return false;}
function ffTick(){const q=G&&G._ffQ;if(!q||!q.length)return;if(G.boccU!==G.upN||!G.bocc||G.bdirty)bocc();
  const gv=G.gridV|0,bv=G.boccV|0;let ran=0,i=0;
  while(i<q.length&&ran<2){const key=q[i],b=_FFB_LIVE.get(key);
    if(!b||b.gv!==gv||b.bv!==bv||b.pn!==PN){q.splice(i,1);if(b){_FFB_LIVE.delete(key);ffRet(b);ffBRet(b);}continue;}
    ran++;P_B=true;try{ffAdvance(b,2400);}finally{P_B=false;}
    if(b.done){q.splice(i,1);_ffCommit(b);}else i++;}}
function ffFlushAll(){const q=G&&G._ffQ;if(!q||!q.length)return;if(G.boccU!==G.upN||!G.bocc||G.bdirty)bocc();
  P_B=true;try{while(q.length){const key=q.shift(),b=_FFB_LIVE.get(key);if(!b)continue;ffAdvance(b,8500);_ffCommit(b);}}finally{P_B=false;}}
function ffBuild(gx,gy){if(!nearestPassOut('ground',Math.floor(gx/CELL),Math.floor(gy/CELL),_FF_NP))return false;
  const gw=GW,gh=GH,goal=_FF_NP[1]*gw+_FF_NP[0],cap=Math.min(PN*8,72000),d=ffBuf(),dir=ffDirBuf();
  if(!FFCL||FFCL.length<PN)FFCL=new Uint8Array(PN);else FFCL.fill(0,0,PN);const cl=FFCL;
  if(!FFH||FFH.length<cap){FFH=new Float32Array(cap);FFI=new Int32Array(cap);}const HF=FFH,HI=FFI;let HN=0;
  const pc=pathCache(false,!!P_B,!!P_H),pass=pc.pass,cost=pc.cost;d[goal]=0;HF[0]=0;HI[0]=goal;HN=1;let it=0;
  while(HN>0&&HN<cap-9&&it<8500){
    const cur=HI[0];HN--;
    if(HN>0){const f=HF[HN],v=HI[HN];let k=0;for(;;){const l=2*k+1,r=l+1;let m=-1,mf=f;if(l<HN&&HF[l]<mf){m=l;mf=HF[l];}if(r<HN&&HF[r]<mf){m=r;}if(m<0)break;HF[k]=HF[m];HI[k]=HI[m];k=m;}HF[k]=f;HI[k]=v;}
    if(cl[cur])continue;cl[cur]=1;it++;const cx=cur%gw,cy=(cur/gw)|0,cd=d[cur];
    for(let k=0;k<8;k++){const dx=FF_DX[k],dy=FF_DY[k],nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;
      const ni=ny*GW+nx;if(!pass[ni]||cl[ni])continue;
      if(dx&&dy&&(!pass[cy*GW+nx]||!pass[ny*GW+cx]))continue;
      const nd=cd+FF_DD[k]*cost[ni];if(nd<d[ni]){d[ni]=nd;
        let kk=HN++;while(kk>0){const p=(kk-1)>>1;if(HF[p]<=nd)break;HF[kk]=HF[p];HI[kk]=HI[p];kk=p;}HF[kk]=nd;HI[kk]=ni;}}}
  G.pfN=(G.pfN||0)+it;const f={d,dir,goal};ffDirBake(f);return f;}
const _FF_HOLD=[0,0,false];
function ffGet(gx,gy){if(!nearestPassOut('ground',Math.floor(gx/CELL),Math.floor(gy/CELL),_FF_NP))return false;const key=_FF_NP[1]*GW+_FF_NP[0];if(G.boccU!==G.upN||!G.bocc||G.bdirty)bocc();
  let F=FFC.get(key);if(F&&F.gv===(G.gridV|0)&&F.bv===(G.boccV|0)&&G.t-F.t<30&&F.pn===PN)return F.f;
  const pend=_FFB_LIVE.get(key);if(pend&&pend.gv===(G.gridV|0)&&pend.bv===(G.boccV|0)&&pend.pn===PN)return F&&F.pn===PN?F.f:_FF_HOLD;
  if((G.pfTok||0)<1||(G.pfN||0)>=PF_N)return F&&F.pn===PN?F.f:null;
  G.pfTok-=2;const stale=F&&F.pn===PN?F.f:null;const doneNow=ffStart(gx,gy,key,stale);
  if(doneNow){const nw=FFC.get(key);return nw?nw.f:false;}
  return stale||_FF_HOLD;}
// next point for a unit following the field toward (x,y); null = fall back to an individual route (also used for the
// last 220 px, where each unit heads for its own formation slot rather than the group's centre)
const _FF_SX=new Float64Array(10),_FF_SY=new Float64Array(10),_FF_OUT=[0,0,false];
function ffStep(u,x,y){const gx=x-u.x,gy=y-u.y,dd=Math.sqrt(gx*gx+gy*gy);P_B=true;try{
    if(dd<520&&los('ground',u.x,u.y,x,y)){u.ffw=null;_FF_OUT[0]=x;_FF_OUT[1]=y;_FF_OUT[2]=true;return _FF_OUT;}
    // no progress for 3.5 s (wedged against something) -> individual routing and the unstick logic take over
    if(!u.ffP)u.ffP={d:dd,t:G.t};else if(dd<u.ffP.d-4){u.ffP.d=dd;u.ffP.t=G.t;}else if(G.t-u.ffP.t>3.5){u.ffx=null;u.ffP=null;return null;}
    if(u.ffw&&G.t<u.ffwT){const wx=u.ffw[0]-u.x,wy=u.ffw[1]-u.y;if(wx*wx+wy*wy>484){_FF_OUT[0]=u.ffw[0];_FF_OUT[1]=u.ffw[1];_FF_OUT[2]=false;return _FF_OUT;}}
    const F=ffGet(u.ffx,u.ffy);if(F===false){u.ffx=null;return null;}
    if(F===_FF_HOLD){if(u.ffw){_FF_OUT[0]=u.ffw[0];_FF_OUT[1]=u.ffw[1];_FF_OUT[2]=false;return _FF_OUT;}return _FF_HOLD;}
    if(!F){if(u.ffw){_FF_OUT[0]=u.ffw[0];_FF_OUT[1]=u.ffw[1];_FF_OUT[2]=false;return _FF_OUT;}return null;}
    let cx=Math.floor(u.x/CELL),cy=Math.floor(u.y/CELL);if(!(F.d[cy*GW+cx]<Infinity)){if(!nearestPassOut('ground',cx,cy,_FF_NP)||!(F.d[_FF_NP[1]*GW+_FF_NP[0]]<Infinity)){u.ffx=null;return null;}cx=_FF_NP[0];cy=_FF_NP[1];}
    let sn=0;const fd=F.d,fdir=F.dir;
    if(fdir){for(let k=0;k<10;k++){const ci=cy*GW+cx,dir=fdir[ci];if(dir<0)break;cx+=FF_DX[dir];cy+=FF_DY[dir];_FF_SX[sn]=cx*CELL+CELL/2;_FF_SY[sn]=cy*CELL+CELL/2;sn++;if(fd[cy*GW+cx]===0)break;}}
    else{for(let k=0;k<10;k++){const ci=cy*GW+cx;let best=-1,bd=fd[ci];
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const ni=ny*GW+nx;if(!(fd[ni]<bd))continue;if(dx&&dy&&(!passC('ground',cx+dx,cy)||!passC('ground',cx,cy+dy)))continue;bd=fd[ni];best=ni;}
      if(best<0)break;cx=best%GW;cy=(best/GW)|0;_FF_SX[sn]=cx*CELL+CELL/2;_FF_SY[sn]=cy*CELL+CELL/2;sn++;if(bd===0)break;}}
    if(!sn){u.ffw=null;_FF_OUT[0]=x;_FF_OUT[1]=y;_FF_OUT[2]=true;return _FF_OUT;}
    let wi=0;for(let j=sn-1;j>0;j--)if(los('ground',u.x,u.y,_FF_SX[j],_FF_SY[j])){wi=j;break;}
    const wx=_FF_SX[wi],wy=_FF_SY[wi];if(u.ffw){u.ffw[0]=wx;u.ffw[1]=wy;}else u.ffw=[wx,wy];u.ffwT=G.t+.6;_FF_OUT[0]=wx;_FF_OUT[1]=wy;_FF_OUT[2]=false;return _FF_OUT;}finally{P_B=false;}}
const _SP_G=[];
function sharePath(us,x,y){let gn=0;for(let i=0;i<us.length;i++){const u=us[i];if(u.s.dom==='ground'&&u.order&&!u.dead&&!(G.rubN&&rubHeavy(u)))_SP_G[gn++]=u;}
  if(gn<4){_SP_G.length=0;return;}
  if(gn>=4){let cx0=0,cy0=0;for(let i=0;i<gn;i++){cx0+=_SP_G[i].x;cy0+=_SP_G[i].y;}cx0/=gn;cy0/=gn;
    if(!los('ground',cx0,cy0,x,y)){for(let i=0;i<gn;i++){const u=_SP_G[i];u.ffx=x;u.ffy=y;u.ffP=null;u.ffw=null;}_SP_G.length=0;return;}
    for(let i=0;i<gn;i++){const u=_SP_G[i];u.ffx=x;u.ffy=y;u.ffP=null;u.ffw=null;}_SP_G.length=0;}}
// Route searches are budgeted per tick (a big army ordered at once used to search every unit's route in the same
// tick - a visible hitch); a unit waiting its turn keeps its current route, or briefly holds if it has none. Routes are
// re-planned every few seconds (that keeps a big army fanning out instead of queueing on one route) and when stuck.
// PF_N: route-search work per tick, in search steps (purely deterministic tick cap).
const PF_RATE=60,PF_BURST=4,PF_N=5000,_UST_DA=[1.57,-1.57,2.3,-2.3,1.57],_UST_R=[45,45,60,60,80];
function navTo(u,x,y,dt,fin){if(G.rubN&&rubHeavy(u)){u.ffx=null;P_H=true;try{navTo0(u,x,y,dt,fin);}finally{P_H=false;}}else navTo0(u,x,y,dt,fin);}
function losB(d,x0,y0,x1,y1,rad){if(d!=='ground')return los(d,x0,y0,x1,y1);const pb=P_B;if(G.boccU!==G.upN||!G.bocc||G.bdirty)bocc();P_B=true;try{return losWide(d,x0,y0,x1,y1,rad||0);}finally{P_B=pb;}}
function findBridgeDetour(sx,sy,tx,ty,wRad){const bs=G&&G.map&&G.map.bridges;if(!bs||!bs.length)return null;
  let water=false;const gw=GW,gh=GH,grid=G.grid;
  for(let i=1;i<=20;i++){const t=i/21,cx=Math.floor((sx+(tx-sx)*t)/CELL),cy=Math.floor((sy+(ty-sy)*t)/CELL);if(cx>=0&&cy>=0&&cx<gw&&cy<gh&&grid[cy*gw+cx]===1){water=true;break;}}
  if(!water)return null;
  const s0=nearestPass('ground',Math.floor(sx/CELL),Math.floor(sy/CELL));if(!s0)return null;
  const g0=nearestPass('ground',Math.floor(tx/CELL),Math.floor(ty/CELL),s0[0],s0[1]);if(!g0)return null;
  const R=regions('ground'),rs=R[s0[1]*gw+s0[0]];if(!rs||R[g0[1]*gw+g0[0]]!==rs)return null;
  let best=null,bd=1e18;const bdMap=G.lgd&&G.lgd.bd;
  for(let i=0;i<bs.length;i++){const b=bs[i];if(!b||b.dead||(bdMap&&bdMap[i]&&bdMap[i].dead)||!b.a||!b.b)continue;
    const bc=nearestPass('ground',Math.floor(b.x/CELL),Math.floor(b.y/CELL));if(!bc||R[bc[1]*gw+bc[0]]!==rs)continue;
    const d=Math.hypot(sx-b.x,sy-b.y)+Math.hypot(tx-b.x,ty-b.y);if(d<bd){bd=d;best=b;}}
  if(!best)return null;
  const dA=Math.hypot(sx-best.a[0],sy-best.a[1]),dB=Math.hypot(sx-best.b[0],sy-best.b[1]);
  const near0=dA<dB?best.a:best.b,far0=dA<dB?best.b:best.a;
  const near=nearestPassXY('ground',near0[0],near0[1])||near0,far=nearestPassXY('ground',far0[0],far0[1])||far0;
  let P1;if(Math.hypot(sx-near[0],sy-near[1])<=120||losB('ground',sx,sy,near[0],near[1],wRad))P1=[[near[0],near[1]]];
  else P1=findPath('ground',sx,sy,near[0],near[1]);
  if(!P1||!P1.length)return null;
  const e1=P1[P1.length-1];if(Math.hypot(e1[0]-near[0],e1[1]-near[1])>160)return P1;
  if(best.h>400)P1.push([(near[0]+best.x)*.5,(near[1]+best.y)*.5]);
  P1.push([best.x,best.y]);
  if(best.h>400)P1.push([(best.x+far[0])*.5,(best.y+far[1])*.5]);
  P1.push([far[0],far[1]]);
  if(losB('ground',far[0],far[1],tx,ty,wRad))P1.push([tx,ty]);
  else{const P2=findPath('ground',far[0],far[1],tx,ty);if(P2&&P2.length)for(let k=0;k<P2.length;k++)P1.push(P2[k]);}
  return P1;}
function navTo0(u,x,y,dt,fin){const d=u.s.dom;if(d==='air'){stepTo(u,x,y,dt,fin);return;}
  if(d==='ground'&&u.ffx!=null){const fx=u.ffx-x,fy=u.ffy-y,gx=x-u.x,gy=y-u.y;if(fx*fx+fy*fy>202500||gx*gx+gy*gy<48400)u.ffx=null;else{const r=ffStep(u,x,y);if(r===_FF_HOLD){u.v=(u.v||0)*.88;return;}if(r){stepTo(u,r[0],r[1],dt,r[2]&&fin);return;}}}
  if(d==='ground'&&(G.boccU!==G.upN||!G.bocc||G.bdirty))bocc();
  const foot=u._foot!==undefined?u._foot:((MOVE[u.s.cls]||[4])[0]>=8),wRad=d==='ground'&&!foot?Math.min(11,u.r*.75):0;
  const gv=G.gridV|0,bv=G.boccV|0,rv=P_H?(G.rubV|0):-1;
  const goalMoved=!u.path||(u.pgx-x)*(u.pgx-x)+(u.pgy-y)*(u.pgy-y)>3600;
  const dirty=!goalMoved&&(u._pGv!==gv||(d==='ground'&&(u._pBv!==bv||u._pRv!==rv)));
  if(dirty&&u.prt>G.t+1.5)u.prt=G.t+(u.id%20)*.05;
  const due=G.t>(u.prt??-1);
  if(goalMoved||(due&&(dirty||u._pSt||u._pFail))){
    const stag=10+(u.id%40)*.05;
    if(losB(d,u.x,u.y,x,y,wRad)){u.path=[[x,y]];u.pgx=x;u.pgy=y;u._pGv=gv;u._pBv=bv;u._pRv=rv;u._pSt=0;u._pFail=0;u.prt=G.t+stag;}   // a straight line counts only when no building stands on it (vehicles used to drive into a building and lean on it)
    else if((G.pfTok||0)>=1&&(G.pfN||0)<PF_N){G.pfTok-=1;if(d==='ground')P_B=true;let P;try{P_ROAD=false;P=findPath(d,u.x,u.y,x,y);if(!P&&d==='ground')P=findBridgeDetour(u.x,u.y,x,y,wRad);}finally{P_ROAD=false;P_B=false;}
      u.path=P||[[x,y]];u.pgx=x;u.pgy=y;u._pGv=gv;u._pBv=bv;u._pRv=rv;u._pSt=0;u._pFail=P?0:1;u.prt=G.t+stag;}
    else if(goalMoved){u.v=(u.v||0)*.85;return;}
    else u.prt=G.t+.25+(u.id%10)*.03;}
  else if(due){
    if(u.path.length>1&&losB(d,u.x,u.y,x,y,wRad)){u.path=[[x,y]];u.pgx=x;u.pgy=y;u._pGv=gv;u._pBv=bv;u._pRv=rv;}
    u.prt=G.t+10+(u.id%40)*.05;}
  const sk=foot?12:Math.max(26,u.r*2),sk2=sk*sk;while(u.path.length>1){const wx=u.path[0][0]-u.x,wy=u.path[0][1]-u.y,wd2=wx*wx+wy*wy;if(wd2<sk2||(!u._pSt&&wd2<8100&&((G.upN+u.id)&3)===0&&losB(d,u.x,u.y,u.path[1][0],u.path[1][1],wRad)))u.path.shift();else break;}
  if(u.path.length===1&&!goalMoved&&!u._pFail){const lp=u.path[0],gdx=lp[0]-x,gdy=lp[1]-y,udx=lp[0]-u.x,udy=lp[1]-u.y;if(gdx*gdx+gdy*gdy>3600&&udx*udx+udy*udy<10000){u._pSt=1;u.prt=Math.min(u.prt,G.t);}}
  // unstick: no progress toward the next waypoint for 1.4s (jammed on a corner or in a crowd) -> sidestep, then re-plan
  const wp=u.path[0],wx=wp[0]-u.x,wy=wp[1]-u.y,dd=Math.sqrt(wx*wx+wy*wy);let hadOk=false;
  if(u.npW!==wp){u.npW=wp;u.npD=dd;u.npT=G.t;u.stckN=0;}else if(dd<u.npD-3){u.npD=dd;u.npT=G.t;u.stckN=0;}
   else if(G.t-u.npT>1.4&&dd>20){u.npT=G.t;const sn=u.stckN=(u.stckN|0)+1,wasSt=!!u._pSt;u._pSt=1;const base=Math.atan2(wy,wx),sg=(u.id&1)?1:-1;let ok=null;
     if(sn<=2){for(let i=0;i<5;i++){const x2=u.x+Math.cos(base+_UST_DA[i]*sg)*_UST_R[i],y2=u.y+Math.sin(base+_UST_DA[i]*sg)*_UST_R[i];if(passXY(d,x2,y2)&&losB(d,u.x,u.y,x2,y2,0)){ok=[x2,y2];break;}}
       u.prt=wasSt?G.t:Math.min(u.prt,G.t+1.2);}
     else if(sn===3){const np=nearestPassXY(d,u.x+Math.cos(base+1.57*sg)*96,u.y+Math.sin(base+1.57*sg)*96);if(np&&losB(d,u.x,u.y,np[0],np[1],0))ok=np;u.prt=G.t;}
     else{if(u.path.length===1&&dd<=u.r+48){u.stckN=0;u._pSt=0;}else{const np=nearestPassXY(d,u.x+Math.cos(base)*24,u.y+Math.sin(base)*24);if(np&&passXY(d,np[0],np[1])&&(np[0]-u.x)*(np[0]-u.x)+(np[1]-u.y)*(np[1]-u.y)<=1296){u.x=np[0];u.y=np[1];u.npD=1e9;}u.stckN=0;u.prt=G.t;}}
     if(ok){u.path.unshift(ok);u.npW=ok;u.npD=1e9;hadOk=true;}}
  stepTo(u,u.path[0][0],u.path[0][1],dt,u.path.length===1&&fin,hadOk?undefined:dd);}
// Formations: a group moving together lines up facing its destination - armour in front, infantry behind it, support
// (AA, artillery, builders) at the back. Squads (a.fm) also travel at the pace of their slowest member so they arrive together.
const FROW={tank:0,hero:1,inf:1,at:1,hacker:2,aa:2,drone:2,arty:3,harv:4,dozer:4,boat:0,ship:0,heli:0,jet:0},_FM_S=[];
function formMove(us,x,y,type,squad,colW){const n=us.length;if(!n)return;if(n===1){setMove(us[0],x,y,type);return;}
  let cx=0,cy=0,sp=26,cap=Infinity;_FM_S.length=n;
  for(let i=0;i<n;i++){const u=us[i];_FM_S[i]=u;cx+=u.x;cy+=u.y;if(u.r*2+8>sp)sp=u.r*2+8;if(squad&&u.s.dom!=='air'&&u.s.spd<cap)cap=u.s.spd;}
  cx/=n;cy/=n;const dir=Math.atan2(y-cy,x-cx),fx=Math.cos(dir),fy=Math.sin(dir),px=-fy,py=fx;
  _FM_S.sort((p,q)=>(FROW[p.s.cls]??2)-(FROW[q.s.cls]??2)||p.id-q.id);const cols=colW||Math.max(2,Math.ceil(Math.sqrt(n*1.6)));
  for(let i=0;i<n;i++){const u=_FM_S[i],row=Math.floor(i/cols),inRow=Math.min(cols,n-row*cols),col=i%cols-(inRow-1)/2;const tx=x+px*col*sp-fx*row*sp,ty=y+py*col*sp-fy*row*sp;setMove(u,tx,ty,type);if(squad&&u.s.dom!=='air'&&isFinite(cap))u.order.cap=cap*.97;u.sq=squad?1:0;}
  _FM_S.length=0;}
/* ---------- battle formations (Abdullah 2026-11-07 20:37 "auto build formations in battle") ----------
   One slot engine for the preset formations, the right-drag line and the AI's attack groups. Units get a role - S scouts
   (ahead), A armour (front), I infantry (behind/beside the armour), F anti-tank teams (flanks), R artillery + AA (rear) -
   and each role fills its own slots; inside a role, units take the slot on their own side so paths do not cross. Slots are
   in the group's frame: f = forward, s = sideways. Pure function of unit positions/ids, so every machine agrees. */
const FM_TYPES=['line','column','wedge','box','spread'];
function fmRole(u){const c=u.s.cls;if(c==='arty')return 'R';if(c==='aa')return u.s.wpn==='at'?'F':'R';if(c==='drone'||c==='hacker'||u.kind==='recon')return 'S';if(c==='at')return 'F';if(c==='tank')return 'A';if(c==='inf'||c==='hero')return 'I';return isVeh(u.s)?'A':'I';}
function fmLayout(type,n,sp,W,lat){const S={S:[],A:[],I:[],F:[],R:[]},put=(r,f,s)=>S[r].push([f,s]);
  const rows=(r,f0,w,ls,rs)=>{const m=n[r];for(let i=0;i<m;i++){const q=Math.floor(i/w),k=i%w,c=Math.min(w,m-q*w);put(r,f0-q*rs,(k-(c-1)/2)*ls);}return f0-Math.ceil(m/w)*rs;};
  const chev=(r,f0,ls,rs)=>{const m=n[r];let k=0;for(let i=0;i<m;i++){k=Math.ceil(i/2);put(r,f0-k*rs*.9,(i%2?1:-1)*k*ls*.9);}return f0-(k+1)*rs*.9-(m?rs*.2:0);};
  if(type==='column'){const o=['S','A','I','F','R'];let i=0;for(const r of o)for(let j=0;j<n[r];j++,i++)put(r,(r==='S'?sp*2:0)-Math.floor(i/2)*sp*1.15,(i%2?1:-1)*sp*.5);}
  else if(type==='wedge'){const ls=sp*1.1,rs=sp*1.1;let d=chev('A',0,ls,rs);if(!n.A)d=0;const d2=chev('I',d,ls,rs);const mk=Math.max(1,Math.ceil(Math.max(n.A,n.I)/2));
    for(let i=0;i<n.F;i++)put('F',-mk*rs*.9,(i%2?1:-1)*(mk+1.2+Math.floor(i/2))*ls*.9);rows('R',d2-rs*.5,Math.min(W,4),ls*1.3,rs*1.3);rows('S',rs*2.2,Math.min(W,3),ls*1.6,rs);}
  else if(type==='box'){const P=n.A+n.F,rad=Math.max(sp*2,P*sp*1.1/6.283),ao=[];for(let k=0;k<P;k++)ao.push((k%2?1:-1)*Math.ceil(k/2)*6.283/P);
    ao.sort((a,b)=>Math.abs(a)-Math.abs(b)||b-a);ao.forEach((a,k)=>put(k<n.A?'A':'F',Math.cos(a)*rad,Math.sin(a)*rad));
    for(const r of ['I','R']){const m=n[r],rr=r==='I'?Math.max(sp*.9,Math.min(rad*.6,m*sp/6.283)):rad*.25;for(let i=0;i<m;i++){const a=i*6.283/Math.max(1,m)+(r==='R'?3.1416:0);put(r,m===1?(r==='R'?-rad*.3:0):Math.cos(a)*rr,m===1?0:Math.sin(a)*rr);}}
    rows('S',rad+sp*2,Math.min(W,3),sp*1.6,sp);}
  else{const sd=type==='spread',ls=sd?sp*2.6:Math.max(sp,lat||sp),rs=sd?sp*2.6:sp*1.1;if(n.S)rows('S',rs*1.8,W,ls,rs);let d=rows('A',0,W,ls,rs);if(!n.A)d=0;
    const cF=Math.min(W,Math.max(n.A,n.I,1));for(let i=0;i<n.F;i++)put('F',-Math.floor(i/2)*rs,(i%2?1:-1)*((cF-1)/2*ls+ls));
    d=rows('I',d,W,ls,rs);rows('R',d-rs*.3,W,ls*(sd?1:1.4),rs*(sd?1:1.3));}
  return S;}
// us = movers; destination centre (cx,cy), facing (fx,fy); lat = sideways spacing wanted (drag lines); keep = hold slots at the slowest unit's pace
/* every selected unit that can move takes a place in the formation - infantry, vehicles, trucks, aircraft and boats (Abdullah 2026-11-14 18:15 "units can all form a formation") */
function fmApply(us,type,cx,cy,fx,fy,mode,keep,lat,wid){const m=us.filter(u=>u&&!u.isB&&u.s&&u.s.spd>0);const n=m.length;if(!n)return;
  if(!FM_TYPES.includes(type))type='line';const L=Math.hypot(fx,fy)||1;fx/=L;fy/=L;const px=-fy,py=fx,gnd=m,oth=[];
  const by={S:[],A:[],I:[],F:[],R:[]};for(const u of gnd)by[fmRole(u)].push(u);const cnt={};for(const r in by)cnt[r]=by[r].length;
  const sp=Math.max(18,...gnd.map(u=>u.r*2.6),20);const W=wid||Math.max(3,Math.ceil(Math.sqrt(gnd.length)*1.7));const S=fmLayout(type,cnt,sp,W,lat);
  let ox=0,oy=0;for(const u of gnd){ox+=u.x;oy+=u.y;}if(gnd.length){ox/=gnd.length;oy/=gnd.length;}
  let cap=Infinity;if(keep)for(const u of gnd)cap=Math.min(cap,u.s.spd);
  for(const r in by){const us2=by[r];if(!us2.length)continue;const sl=S[r].slice().sort((a,b)=>a[1]-b[1]||b[0]-a[0]);
    const q=us2.map(u=>[u,(u.x-ox)*px+(u.y-oy)*py]).sort((a,b)=>a[1]-b[1]||a[0].id-b[0].id);
    q.forEach(([u],i)=>{const k=sl[i];let x=cx+fx*k[0]+px*k[1],y=cy+fy*k[0]+py*k[1];setMove(u,x,y,mode);u.faceA=Math.atan2(fy,fx);u.sq=keep?1:0;if(keep&&isFinite(cap))u.order.cap=cap*.97;});}
  oth.sort((a,b)=>a.id-b.id).forEach((u,i)=>setMove(u,cx+px*(i-(oth.length-1)/2)*40,cy+py*(i-(oth.length-1)/2)*40,mode));}
// the AI sends its ground attack groups in a formation too: a wedge when armour leads, else a line
function aiForm(g,x,y){const cx=g.reduce((s,u)=>s+u.x,0)/g.length,cy=g.reduce((s,u)=>s+u.y,0)/g.length,nA=g.filter(u=>fmRole(u)==='A').length;
  if(g.length<3){formMove(g,x,y,'amove',1,4);return;}fmApply(g,nA*3>=g.length?'wedge':'line',x,y,x-cx,y-cy,'amove',true);}
// a goal the unit cannot reach (a formation slot in a pocket walled in by houses, on an island, across water) moves to the
// nearest spot it CAN reach, so it arrives there instead of waiting at the end of a half route (stuck units 2026-11-18)
function reachXY(u,x,y){const d=u.s.dom;if(d!=='ground'&&d!=='naval')return null;const s0=nearestPass(d,Math.floor(u.x/CELL),Math.floor(u.y/CELL)),g0=nearestPass(d,Math.floor(x/CELL),Math.floor(y/CELL));if(!s0||!g0)return null;
  const R=regions(d),rs=R[s0[1]*GW+s0[0]];if(!rs||R[g0[1]*GW+g0[0]]===rs)return null;const q=nearestInRegion(R,rs,g0[0],g0[1]);return q?[q[0]*CELL+CELL/2,q[1]*CELL+CELL/2]:null;}
function setMove(u,x,y,type){if(u.dgv||u.dgDig)return;u.cvRx=u.cvRy=undefined;u.cvRes=undefined;if(u.s.dom!=='air'){const gb=u.s.dom==='ground',pb=P_B;if(gb){bocc();P_B=true;}let p;try{p=nearestPassXY(u.s.dom,x,y);}finally{P_B=pb;}/* a spot under a building (a slot that lands in the HQ) moves just outside it */if(p){x=p[0];y=p[1];}const q=reachXY(u,x,y);if(q){x=q[0];y=q[1];}}u.order={type,x,y};u.target=null;u.guard=null;u.path=null;u.ffx=null;if(u.kind==='jet'&&u.state!=='fly'){u.state='fly';u.landed=false;}if(u.s.dom==='air'&&u.s.cap){u.landed=false;u.bWait=0;}}

/* ---------- combat ---------- */
// Spatial hash (rebuilt every tick) so target searches and vision only look at nearby cells, not every entity on the map.
const HC=160;let HW=Math.ceil(MAPW/HC)+2;
// Flat typed-array intrusive spatial hash (preserving exact FIFO cell order + team/vision bitmasks).
// Snapshots entity references in ref[] so post-tick G.ents compaction cannot corrupt indices.
function buildHash(){const gh=Math.ceil(MAPH/HC)+3,gw=HW,n=gw*gh,E=G.ents,en=E.length,NT=G.teams.length;
  const vAM=G._visAM||(G._visAM=new Uint16Array(Math.max(16,NT)));
  const aAM=G._allyM||(G._allyM=new Uint16Array(Math.max(16,NT)));
  const fM=G._foeM||(G._foeM=new Uint16Array(Math.max(16,NT)));
  if(!G._mBuilt||G.truce||vAM.length<NT){
    let allVM=0,allM=0;
    for(let a=0;a<NT;a++){let vm=0,am=0;for(let b=0;b<NT;b++){if(sameTm(a,b))vm|=1<<b;if(ally(a,b))am|=1<<b;}vm|=1<<a;am|=1<<a;vAM[a]=vm;aAM[a]=am;allVM|=vm;allM|=1<<a;}
    allM|=0x8000;for(let a=0;a<NT;a++)fM[a]=allM&~aAM[a];
    G._allVM=allVM;G._allM=allM;G._mBuilt=true;}
  const allVM=G._allVM,allM=G._allM;
  let H=G.hash;
  if(!H||H.n!==n||!H.head){const head=new Int32Array(n);head.fill(-1);const cap=Math.max(256,en+128);
    H=G.hash={head,tail:new Int32Array(n),next:new Int32Array(cap),ref:new Array(cap),D:new Int32Array(n),M:new Uint16Array(n),VM:new Uint16Array(n),dn:0,n,gw,gh,O:new Map(),allVM,allM};}
  else{const head=H.head,D=H.D,M=H.M,VM=H.VM;for(let i=0;i<H.dn;i++){const c=D[i];head[c]=-1;M[c]=0;VM[c]=0;}H.dn=0;if(H.O.size)H.O.clear();H.allVM=allVM;H.allM=allM;
    if(en>H.next.length){const cap=Math.max(en+256,H.next.length*2);H.next=new Int32Array(cap);H.ref=new Array(cap);}}
  let bm=0,rm=0,dn=0;const head=H.head,tail=H.tail,next=H.next,ref=H.ref,D=H.D,M=H.M,VM=H.VM;
  for(let i=0;i<en;i++){const e=E[i];if(e.dead)continue;if(e.isB){if(e.size>bm)bm=e.size;}else if(e.r>rm)rm=e.r;
    const k=Math.floor(e.x/HC)+1+(Math.floor(e.y/HC)+1)*gw;
    if(k>=0&&k<n){ref[i]=e;next[i]=-1;if(head[k]<0){head[k]=tail[k]=i;D[dn++]=k;}else{next[tail[k]]=i;tail[k]=i;}
      const tm=e.team;if(tm>=0&&tm<NT){M[k]|=1<<tm;VM[k]|=vAM[tm];}else M[k]|=0x8000;}
    else{const a=H.O.get(k);if(a)a.push(e);else H.O.set(k,[e]);}}
  H.dn=dn;G.bmaxH=bm/2;G.rmax=rm||20;}
function nearbyN(x,y,R,out){const H=G.hash;if(!H){const E=G.ents,en=E.length;for(let i=0;i<en;i++)out[i]=E[i];return en;}const x0=Math.floor((x-R)/HC)+1,x1=Math.floor((x+R)/HC)+1,y0=Math.floor((y-R)/HC)+1,y1=Math.floor((y+R)/HC)+1;
  const head=H.head,next=H.next,ref=H.ref,n=H.n,hasO=H.O.size>0;let c=0;
  for(let cy=y0;cy<=y1;cy++){const row=cy*HW;for(let cx=x0;cx<=x1;cx++){const k=cx+row;
    if(k>=0&&k<n){for(let i=head[k];i!==-1;i=next[i])out[c++]=ref[i];}
    else if(hasO){const a=H.O.get(k);if(a)for(let i=0;i<a.length;i++)out[c++]=a[i];}}}
  return c;}
function nearby(x,y,R,out){out.length=nearbyN(x,y,R,out);return out;}
const NB=[],NB2=[];
function nearestEnemy(src,range,s,minEff,foc){s=s||src.s;let best=null,bd=1e9;const sx=src.x,sy=src.y,sd=src.kind==='drone',st=src.team,H=G.hash,gt=G.t;
  if(!H){const nn=nearbyN(sx,sy,range+60,NB);for(let i=0;i<nn;i++){const e=NB[i];if(e.dead||e.aband||ally(e.team,st)||!canTarget(s,e))continue;const dx=e.x-sx,dy=e.y-sy,rm=range+e.r+1e-6;if(dx*dx+dy*dy>rm*rm||!seenBy(st,e))continue;const d=Math.sqrt(dx*dx+dy*dy)-e.r;if(d>range)continue;const eff=minEff?effOn(s,e):-1;if(minEff&&eff<minEff)continue;
    let sc=d;if(s.wpn)sc-=(eff>=0?eff:effOn(s,e))*90;sc-=(1-Math.max(0,e.hp)/e.max)*70;if(!e.isB&&e.s.dmg&&canTarget(e.s,src))sc-=35;if(e.isB)sc+=e.kind==='turret'||e.kind==='sam'||e.kind==='coast'?60:180;if(e.kind==='harv'||e.kind==='dozer')sc+=30;if(foc&&!e.isB&&gt-(e._fc??-9)<2)sc-=20;if(sd&&gt-(e._dvT??-9)<3&&src._dvTg!==e)sc+=(e._dv||0)*55;if(sc>=bd||smokeBlocksFire(src,e,s))continue;bd=sc;best=e;}}
  else{const R=range+60,x0=Math.floor((sx-R)/HC)+1,x1=Math.floor((sx+R)/HC)+1,y0=Math.floor((sy-R)/HC)+1,y1=Math.floor((sy+R)/HC)+1;
    const head=H.head,next=H.next,ref=H.ref,M=H.M,n=H.n,hasO=H.O.size>0,foeM=(st>=0&&G._foeM&&st<G.teams.length)?G._foeM[st]:0xffff,wpn=s.wpn;
    for(let cy=y0;cy<=y1;cy++){const row=cy*HW;for(let cx=x0;cx<=x1;cx++){const k=cx+row;
      if(k>=0&&k<n){if(!(M[k]&foeM))continue;for(let i=head[k];i!==-1;i=next[i]){const e=ref[i];
        if(e.dead||e.aband||ally(e.team,st)||!canTarget(s,e))continue;const dx=e.x-sx,dy=e.y-sy,rm=range+e.r+1e-6;if(dx*dx+dy*dy>rm*rm||!seenBy(st,e))continue;const d=Math.sqrt(dx*dx+dy*dy)-e.r;if(d>range)continue;const eff=minEff?effOn(s,e):-1;if(minEff&&eff<minEff)continue;
        let sc=d;if(wpn)sc-=(eff>=0?eff:effOn(s,e))*90;sc-=(1-Math.max(0,e.hp)/e.max)*70;if(!e.isB&&e.s.dmg&&canTarget(e.s,src))sc-=35;if(e.isB)sc+=e.kind==='turret'||e.kind==='sam'||e.kind==='coast'?60:180;if(e.kind==='harv'||e.kind==='dozer')sc+=30;if(foc&&!e.isB&&gt-(e._fc??-9)<2)sc-=20;if(sd&&gt-(e._dvT??-9)<3&&src._dvTg!==e)sc+=(e._dv||0)*55;if(sc>=bd||smokeBlocksFire(src,e,s))continue;bd=sc;best=e;}}
      else if(hasO){const a=H.O.get(k);if(a)for(let i=0;i<a.length;i++){const e=a[i];
        if(e.dead||e.aband||ally(e.team,st)||!canTarget(s,e))continue;const dx=e.x-sx,dy=e.y-sy,rm=range+e.r+1e-6;if(dx*dx+dy*dy>rm*rm||!seenBy(st,e))continue;const d=Math.sqrt(dx*dx+dy*dy)-e.r;if(d>range)continue;const eff=minEff?effOn(s,e):-1;if(minEff&&eff<minEff)continue;
        let sc=d;if(wpn)sc-=(eff>=0?eff:effOn(s,e))*90;sc-=(1-Math.max(0,e.hp)/e.max)*70;if(!e.isB&&e.s.dmg&&canTarget(e.s,src))sc-=35;if(e.isB)sc+=e.kind==='turret'||e.kind==='sam'||e.kind==='coast'?60:180;if(e.kind==='harv'||e.kind==='dozer')sc+=30;if(foc&&!e.isB&&gt-(e._fc??-9)<2)sc-=20;if(sd&&gt-(e._dvT??-9)<3&&src._dvTg!==e)sc+=(e._dv||0)*55;if(sc>=bd||smokeBlocksFire(src,e,s))continue;bd=sc;best=e;}}}}}
  if(best&&sd&&src._dvTg!==best){src._dvTg=best;if(gt-(best._dvT??-9)>=3)best._dv=0;best._dv=(best._dv||0)+1;best._dvT=gt;}return best;}
const _FLEN={inf:8,at:10,hero:10,tank:24,arty:27,aa:16,boat:16,ship:30,heli:14,jet:10},_TMPOOL=[];
function _tmPush(t,fn,kind,a,b,c,d,e){const o=_TMPOOL.length?_TMPOOL.pop():{t:0,done:false,fn:null,kind:0,a:null,b:null,c:0,d:null,e:0};o.t=t;o.done=false;o.fn=fn||null;o.kind=kind||0;o.a=a||null;o.b=b||null;o.c=c||0;o.d=d||null;o.e=e||0;G.timers.push(o);}
function fire(src,t,dmg,wpn,splash){if(!src.isB&&src.s&&src.s.carrier&&wpn==='bomb'){if(src._sorties==null)src._sorties=CARR_MAX;let act=0;const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(!e.isB&&!e.dead&&e._carr===src.id)act++;}
    const n=Math.min(2,src._sorties,Math.max(0,CARR_MAX-act));if(n<=0)return;const T=G.teams[src.team],fc=!!(T&&T.upg&&T.upg.navfc),ca=src.hd??src.ang??0,fx=Math.cos(ca),fy=Math.sin(ca),rx=-fy,ry=fx;
    for(let i=0;i<n;i++){const lx=src.x+fx*(12+i*8)+rx*(i===0?-7:7),ly=src.y+fy*(12+i*8)+ry*(i===0?-7:7),p=addUnit(src.team,'drone',lx,ly);if(p){p._carr=src.id;p._sortieEnd=G.t+26;p.popFree=1;p._retCarr=0;p.ang=p.va=ca;const shp=fc?135:115;p.s=Object.assign({},p.s,{name:'Carrier Strike Craft',dmg:Math.round(dmg*(fc?.78:.65)),spd:fc?210:190,hp:shp,splash:splash||60});uFlags(p);p.max=p.hp=shp;setMove(p,t.x+simRnd(-20,20),t.y+simRnd(-20,20),'amove');p.target=t;FXE('muz',[lx|0,ly|0,19,+ca.toFixed(2),11]);FXE('salvo',[lx|0,ly|0,19,t.x|0,t.y|0,+ca.toFixed(2)]);src._sorties=Math.max(0,src._sorties-1);}}
    src.lastFire=G.t;return;}
  if(src.s&&src.s.missile&&!src.isB){bmLaunch(src,t,dmg,splash);return;}if(!src.isB)try{bfShoutFire(src,t,wpn,splash);}catch(_){}if(!src.isB&&!src._rip&&splash&&src.s.cls==='arty'&&wpn==='shell'){const gap=G.t-(src._arT??-99);src._arT=G.t;if(gap>25){dmg*=.3;if(t.team!=null&&t.team>=0&&G.teams[t.team]&&G.t-(G.teams[t.team].spotWarn??-99)>12){G.teams[t.team].spotWarn=G.t;log(t.team,'Spotting round! Artillery is zeroing in - move out before the salvo.','r');}}}  /* RF3: a new fire mission opens with a weak spotting round; the full salvo follows after the shells' flight time, so the target can run */
  if(!src.isB&&!src._rip&&hasAmmo(src)){if(src.am===undefined)ammoInit(src);if(src.am<=0){if(!(src._inf!==undefined?src._inf:isInf(src.s))){if(G.t-(src._dryT??-99)>12){src._dryT=G.t;FXE('txt',[src.x|0,src.y|0,'OUT OF AMMO',src.team,-1]);}const T0=G.teams[src.team];if(T0&&!T0.ai&&G.t-(T0.amWarn??-99)>35){T0.amWarn=G.t;log(src.team,'Units out of ammo — press R to resupply or summon an Ammo Truck.','w',src.x,src.y);}return;}dmg*=(src.s.wpn==='gun'||src.s.wpn==='snipe')?.55:.2;}else src.am=Math.max(0,src.am-1);}if(!src.isB){const ss=src.s;if(ss.finisher&&!t.isB&&t.s&&(t._veh!==undefined?t._veh:isVeh(t.s))&&t.hp<t.max*.5)dmg*=1.4;if(ss.dom==='air'&&!t.isB&&saSpotted(src.team,t))dmg*=1.3;
  if(ss.ripple&&!src._rip&&G.timers.length<600){for(let k=1;k<ss.ripple;k++)_tmPush(.16*k,null,1,src,t,dmg,wpn,splash);}}
  if(!src.isB&&src.s.ambush&&hiddenNow(src)){dmg*=2;FXE('txt',[t.x|0,t.y|0,'AMBUSH',src.team,t.team]);}else if(!src.isB&&src.s.camo&&(DOCT[G.teams[src.team].fac]||{}).covert&&hiddenNow(src)){dmg*=1.5;FXE('txt',[t.x|0,t.y|0,'AMBUSH',src.team,t.team]);}src.lastFire=G.t;if(typeof asymOnFire==='function')asymOnFire(src,t);if(!src.isB&&(wpn==='shell'&&src.s.dom==='ground'||src.s.cls==='arty')){src.cbrT=G.t+10;if(G.cbrTeams&&G.t-(src.cbpT??-99)>8&&src.s.cls==='arty'){src.cbpT=G.t;const ts=G.teams;for(let i=0;i<ts.length;i++){const O=ts[i];if(G.cbrTeams&(1<<O.id)&&!ally(O.id,src.team))FXE('ping',[src.x|0,src.y|0,70],O.id);}}}
  const ang=src.isB?src.ang:((src._tur!==undefined?src._tur:(src.s.cls==='tank'||src.s.cls==='arty'||src.s.cls==='aa'||src.s.cls==='ship'||src.s.cls==='boat'))?src.tang:Math.atan2(t.y-src.y,t.x-src.x));
  const len=src.isB?20:(_FLEN[src.s.cls]||10);
  const ox=src.x+Math.cos(ang)*len,oy=src.y+Math.sin(ang)*len,h=srcH(src);
  FXE('muz',[ox|0,oy|0,h|0,+ang.toFixed(2),wpn==='gun'||wpn==='snipe'?5:wpn==='at'||wpn==='missile'?8:wpn==='flak'?7:13]);
  if(wpn==='gun'||wpn==='tower'||wpn==='snipe'||wpn==='flak'){applyDmg(t,dmg,wpn,src.team,src);FXE('tr',[ox|0,oy|0,h|0,(t.x+simRnd(-4,4))|0,(t.y+simRnd(-4,4))|0,tgtH(t)|0,wpn==='flak'?1:0]);return;}
  if(src.kind==='heli')FXE('salvo',[ox|0,oy|0,h|0,t.x|0,t.y|0,+ang.toFixed(2)]);
  const fx=t.x-ox,fy=t.y-oy,d=Math.sqrt(fx*fx+fy*fy),spd=wpn==='torp'?170:wpn==='shell'?280:wpn==='at'||wpn==='missile'?430:wpn==='bomb'?380:640;
  let p=_PRJPOOL.length?_PRJPOOL.pop():{};p.x=ox;p.y=oy;p.tx=t.x;p.ty=t.y;p.tgt=t;p.p=0;p.len=Math.max(d,1);p.spd=spd;p.dmg=dmg;p.wpn=wpn;p.splash=splash||0;p.team=src.team;p.src=src;p.done=false;p.jm=0;p.rocket=src.s&&src.s.rocket?1:0;p.icChk=0;p.wp=0;p.iads=(wpn==='missile'&&src&&src.cbrLink>G.t)?1:0;p._retried=0;G.proj.push(p);mwJam(p,t);
  FXE('pj',[ox|0,oy|0,h|0,p.tx|0,p.ty|0,tgtH(t)|0,spd,wpn,src.s.rocket?1:0]);}
const _PRJPOOL=[],_TC={m:1,tag:null},_EXP_N=[[],[],[],[]],_AURP=[];let _expD=0,_aurPi=0;
function _aurPush(arr,team,x,y,r,v,id){let o=_AURP[_aurPi];if(!o)o=_AURP[_aurPi]={team:0,x:0,y:0,r:0,v:0,id:0};_aurPi++;o.team=team;o.x=x;o.y=y;o.r=r;o.v=v;o.id=id;arr.push(o);}
function srcH(e){if(e.isB)return BH[e.kind]*.8+6;if(e.s.dom==='air')return e.landed?4:(e.s.alt==='high'?110:55);return e.s.dom==='naval'?10:8;}
function tgtH(e){if(e.oil)return 16;return e.isB?BH[e.kind]*.5:e.s.dom==='air'?(e.landed?4:(e.s.alt==='high'?110:55)):6;}
// Tactics: armour is thickest at the front (side hits x1.2, rear hits x1.6), infantry in woods or beside buildings take
// less damage, firing downhill helps and uphill hurts, moving targets are harder to hit, and infantry under heavy fire
// get suppressed (they shoot slower and move slower until it wears off).
/* COVER (integrate1): ONE query. coverKind -> 4 rubble / hulk, 3 dug in deep, 2 dug in, 1 walls / trees / sandbags, 0 open ground. coverAt = any cover. Damage, fear and AI all read this. */
function coverAt(x,y){return coverKind(x,y)>0;}
function coverKind(x,y){if(G.rubN&&rubAt(x,y))return 4;const g=G.cover;if(!g)return 0;if(G.dugN){const q=dugCov(x,y);if(q)return q===2?3:2;}if(typeof asymCoverAt==='function'&&G.asymCrater&&G.asymCrater.length){const ac=asymCoverAt(x,y);if(ac===2)return 2;}const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);let n=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Y=cy+j;if(X>=0&&Y>=0&&X<GW&&Y<GH)n+=g[Y*GW+X];}
  if(n>=2)return 1;if(G.bg&&G.bgSig!=null){const BC=160,BW=Math.ceil(MAPW/BC)+2,L=G.bg.get(Math.floor(x/BC)+1+(Math.floor(y/BC)+1)*BW);if(L)for(let k=0;k<L.length;k++){const b=L[k];if(!b.dead&&b.hp>b.max*.35&&Math.abs(b.x-x)<b.size/2+34&&Math.abs(b.y-y)<b.size/2+34)return 1;}return 0;}
  for(const b of nearby(x,y,(G.bmaxH||160)+34,CV_N))if(b.isB&&!b.dead&&b.hp>b.max*.35&&Math.abs(b.x-x)<b.size/2+34&&Math.abs(b.y-y)<b.size/2+34)return 1;return 0;}
const CV_N=[],MN_N=[],CV_U=[],HV_N=[];
/* ---------- Rubble: a fallen city block changes the map ----------
   Its cell stays open to infantry and light vehicles (slowly) but tanks, artillery and heavy trucks can't climb it
   and route around (P_H in passC). Infantry inside it get heavy cover. G.rub is created on the first collapse only, so
   a battle where no city block falls runs exactly as before; it is rebuilt from the civ list (c.dead) on clients,
   rejoins and checkpoint restores, so every copy agrees. */
function rubMark(c){if(!c||c.ruin||c.k==null)return;if(!G.rub||G.rub.length!==GW*GH){G.rub=new Uint8Array(GW*GH);G.rubN=0;}if(!G.rub[c.k]){G.rub[c.k]=1;G.rubN++;G.rubV=(G.rubV|0)+1;}}
function rubSync(){G.rub=null;G.rubN=0;let ch=false;for(const c of (G.civ||[]))if(c.dead&&!c.ruin&&!c.clr){if(G.grid[c.k]===3){G.grid[c.k]=0;ch=true;}rubMark(c);}if(ch)G.gridV=(G.gridV|0)+1;G.rubV=(G.rubV|0)+1;}
function rubAt(x,y){const R=G.rub;if(!R)return 0;const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);return cx>=0&&cy>=0&&cx<GW&&cy<GH?R[cy*GW+cx]:0;}
function rubHeavy(u){const s=u.s;return !!s&&s.dom==='ground'&&s.armor==='heavy'&&u.kind!=='dozer'&&(s.cls==='tank'||s.cls==='arty'||s.cls==='harv'||(s.r||0)>=13);}
// speed on rubble: infantry pick their way through, light vehicles crawl
// woods: vehicles slow down among the trees (two or more in a cell), infantry move through freely
function woodSlow(u){if(isInf(u.s))return 1;const cx=Math.floor(u.x/CELL),cy=Math.floor(u.y/CELL);return cx>=0&&cy>=0&&cx<GW&&cy<GH&&G.wood[cy*GW+cx]>=2?.7:1;}
function rubSlow(u){if(!rubAt(u.x,u.y))return 1;return isInf(u.s)?.7:.5;}
// AI tactics tally (flanks, cover, retreats, landings...): read by orch/aitourney.mjs; never feeds back into the battle
function aiStat(A,k,v){const S=A.st||(A.st={});S[k]=(S[k]||0)+(v==null?1:v);}
function tactic(e,wpn,src,splash){let m=1,tag=null;if(e.isB||!src||src.isB&&!src.s){_TC.m=1;_TC.tag=null;return _TC;}const air=e.s.dom==='air'&&!e.landed,sair=!src.isB&&src.s.dom==='air';
  if(!air&&(isVeh(e.s)||e.s.dom==='naval')&&!splash&&wpn!=='bomb'){const a=Math.atan2(e.y-src.y,e.x-src.x),rel=Math.abs(angDiff(e.hd??e.ang,a));
    if(rel<.95){m*=1.6;tag='REAR HIT';}else if(rel<2.1){m*=1.2;tag='SIDE HIT';}else m*=.8;}
  if(e.dgv&&!air&&isVeh(e.s)&&!splash&&wpn!=='bomb'){const a2=Math.atan2(e.y-src.y,e.x-src.x),rl=Math.abs(angDiff(e.hd??e.ang,a2));if(rl>=.95){m*=rl>=2.1?.5:.6;tag='HULL DOWN';}}
  if(isInf(e.s)&&!air){const ck=coverKind(e.x,e.y);if(ck){const hv=wpn==='shell'||wpn==='boom'||splash;m*=ck>=3?(hv?.3:.45):ck===2?(hv?.5:.6):(hv?.8:.65);   /* Abdullah 2026-11-07 21:24 'like a real fox hole or trench': dug-in troops shrug off most blast and fragments from artillery, tank HE, bombs and rockets (only near-direct hits kill) and are hard to hit with bullets; trenches/fortification lines > foxholes */tag=tag||(ck===4?'IN RUBBLE':ck===3?'DUG IN':'IN COVER');}if(e.supp>.5)m*=.72;}
  if(!air&&!sair){const dh=groundH(src.x,src.y)-groundH(e.x,e.y);if(dh>10){m*=1.15;tag=tag||'HIGH GROUND';}else if(dh<-10)m*=.9;}
  if(!air&&G.t-(e.mv||-9)<.35&&_MOV_WPN[wpn])m*=.85;
  _TC.m=m;_TC.tag=tag;return _TC;}
function specialMult(e,wpn,src){let m=1;if(src&&src.ambT>G.t)m*=1.5;if(src&&src.hambT>G.t)m*=2;  // tunnel ambush: +50% damage for 3 s after leaving a tunnel
  if(e.mark>G.t)m*=1.25;if((wpn==='shell'||wpn==='missile'||wpn==='bomb'||wpn==='super'||src&&src.s&&src.s.rocket)&&auraProtect(e,'dome')){m*=.45;if(G.t-(e.domeT||-9)>1.2){e.domeT=G.t;FXE('boom',[(e.x+simRnd(-20,20))|0,(e.y+simRnd(-20,20))|0,6,0]);}}
  if(src&&!src.isB&&(src.kind==='apc'||src.kind==='jeep'||src.kind==='raidlead'||src.kind==='atgm')&&G.teams[src.team]&&G.teams[src.team].upg&&G.teams[src.team].upg.tow&&(e.isB||(e.s&&e.s.armor==='heavy')))m*=1.35;
  if(!e.isB&&e.low&&e.s.dom==='air'&&(wpn==='gun'||wpn==='flak'))m*=1.35;   /* low flyers are exposed to guns and MANPADS */
  if(src&&!src.isB&&(src.s.dom==='air'||src.kind==='drone'||wpn==='missile')&&auraProtect(e,'jam'))m*=.5;m*=navalMult(e,src);m*=ldTaken(e,wpn,src);return m;}
function isSmallArmsBounce(e,wpn){return (wpn==='gun'||wpn==='snipe')&&!!e&&!e.isB&&e.kind==='tank'&&e.s&&e.s.armor==='heavy'&&!(e._tech!==undefined?e._tech:/Technical/.test(e.s.name||''));}
function applyDmg(e,d,wpn,team,src,splash){if(e.dead)return;if(e.amCache){const ac=e.amCache;if(!ac.dead&&!ally(ac.team,team)){ac.hp-=d;if(ac.hp<=0){ac.dead=true;const am=ac.am;ac.am=0;if(ac.kind!=='salvage')detonateAmmo(ac.x,ac.y,am,ac.team,team);}}return;}if(e.kind==='fort'){if(wpn!=='bb')return;e.hp-=e.max*.55;e.lastHit=G.t;if(e.hp<=0)kill(e,team,src);return;}if(e.civ&&e.kind==='civb'){const m=VS[wpn]&&VS[wpn].bld;if(m)damageCiv(e.civ,d*m,team);return;}if(e.oil){const m=VS[wpn]&&VS[wpn].bld;if(m)damageOil(e.oil,d*m,team);return;}if(e.dam&&e.kind==='dam'){const m=VS[wpn]&&VS[wpn].bld;if(m)damDamage(e.dam,d*m,team);return;}if(isSmallArmsBounce(e,wpn)){if(G.t>=(e.ricoT||0)){e.ricoT=G.t+.14;FXE('rico',[src?src.x|0:(e.x-20)|0,src?src.y|0:e.y|0,e.x|0,e.y|0]);}return;}if(e.isB&&team!=null&&!ally(team,e.team)){const V=G.teams[e.team];if(G.t-(V.atkWarn??-99)>25){V.atkWarn=G.t;log(e.team,'Our base is under attack!','r:base',e.x,e.y);}}else if(!e.isB&&e.s&&!e.civ&&team!=null&&e.team!=null&&!ally(team,e.team)&&G.teams[e.team]){const V=G.teams[e.team];if(G.t-(V.fireWarn??-99)>14){V.fireWarn=G.t;log(e.team,'Our troops are under fire!','v5',e.x,e.y);}}const ar=e.isB?'bld':(e.landed?'heavy':e.s.armor);const m=VS[wpn][ar];if(!m)return;const tc=tactic(e,wpn,src,splash);let dd=d*m*dmgIn(e,wpn,src)*tc.m*specialMult(e,wpn,src)*(e.cv&&e.cv.esc?.55:1)*(typeof t10DmgMod==='function'?t10DmgMod(e,wpn):1);if(splash&&!e.isB&&e.s&&isInf(e.s)&&G.teams[e.team]&&G.teams[e.team].upg&&G.teams[e.team].upg.nbc)dd*=.8;if(wpn==='super'&&G.curSid>0&&e.isB&&e.kind==='hq'){if(e._sSid!==G.curSid){e._sSid=G.curSid;e._sDmg=0;}const room=Math.max(0,.65*e.max-(e._sDmg||0));dd=Math.min(dd,room);e._sDmg=(e._sDmg||0)+dd;}
  if(e.isB&&(e.kind==='garrison'||e.kind==='bunker')){if(e.kind==='garrison'&&e.civ&&typeof tcGarArmor==='function')dd*=tcGarArmor(e.civ);const clr=(src&&!src.isB&&src.s&&(src.s.clearGar||(src.kind==='arty'&&src.s.rocket)))||wpn==='demo'||wpn==='bb';
    if(clr){dd*=2.1;const occ=e.kind==='garrison'&&e.civ?e.civ.occ:e.gar;if(occ&&occ.length)for(let oi=occ.length-1;oi>=0;oi--){const o=occ[oi];o.hp-=dd*.18;if(o.hp<=0){occ.splice(oi,1);o.dead=true;if(G.teams[o.team]){G.teams[o.team].lost++;stLost(o);}}}}}
  if(src&&!src.isB&&src.s.mark&&!e.isB)e.mark=G.t+6;e.hp-=dd;e.lastHit=G.t;if(G._stHit&&team!=null&&!ally(team,e.team))G._stHit.dmg+=dd;if(!e.isB&&e.hp>0&&e.s&&e.s.armor==='heavy'&&e.s.dom==='ground')critRoll(e,dd,wpn,src,splash);
  if(!e.isB&&canRout(e)&&!fearlessT(G.teams[e.team],e)){e.fear=(e.fear||0)+(dd/e.max*(isInf(e.s)?1.25:.7)*(coverAt(e.x,e.y)&&isInf(e.s)?.7:1)*(auraNear(e,'morale')?.5:1)+(splash?.05:.02))*(typeof teFearMul==='function'?teFearMul(e):1);}
  if(!e.isB&&isInf(e.s)&&!auraNear(e,'morale')&&!auraNear(e,'rof')&&!(e.insT>G.t)){const bk=team!=null&&G.teams[team]&&(DOCT[G.teams[team].fac]||{}).barrage&&(wpn==='shell'||wpn==='rocket'||splash)?1.5:1;e.supp=Math.min(1,(e.supp||0)+(dd/e.max*1.4+(wpn==='gun'||wpn==='tower'?.06:.12))*bk*(G.rubN&&rubAt(e.x,e.y)?.6:1)*((wpn==='shell'||wpn==='rocket'||splash)?(msOf(G.teams[e.team].fac).art||1):1));if(bk>1&&canRout(e)&&!fearlessT(G.teams[e.team],e))e.fear=(e.fear||0)+.04;}
  if(tc.tag&&tc.m>1.05&&G.t-(e.tagT||-9)>1.6&&(tc.tag==='REAR HIT'||tc.tag==='SIDE HIT'||tc.tag==='HIGH GROUND')){e.tagT=G.t;FXE('txt',[e.x|0,e.y|0,tc.tag,team,e.team]);}
  if(e.hp>0&&e.hp<e.max*.45&&e.isB&&(e.kind==='garrison'&&e.civ&&e.civ.occ&&e.civ.occ.length||e.kind==='bunker'&&e.gar&&e.gar.length)){const occ=e.kind==='garrison'?leaveGarrison(e.civ):unloadBunker(e);
    if(occ&&occ.length){for(const u of occ){u.hp=Math.max(1,u.hp*.85);if(canRout(u)&&!fearlessT(G.teams[u.team],u))u.fear=Math.min(1,(u.fear||0)+.45);}FXE('txt',[e.x|0,e.y|0,'GARRISON FLUSHED!',team==null?e.team:team,e.team]);if(e.kind==='garrison')return;}}
  if(e.hp<=0){if(typeof teOnUnitFatal==='function'&&teOnUnitFatal(e,team,src))return;const wd=wndMake(e,wpn,splash);if(wd){e.wndF=1;kill(e,team,src);wndAdd(wd);}else kill(e,team,src);}}
const MOURN_T=40,REBUY_T=180;/* mourning buff 40 s < rebuy wait 180 s */
function kill(e,team,src){if(e.dead)return;if(e.kind==='garrison'&&e.civ){collapseCiv(e.civ,team);return;}e.dead=true;if(!e.sold&&e.kind==='ammot'&&!e.smug&&(e.am||0)>120){const am=e.am;e.am=0;detonateAmmo(e.x,e.y,am,e.team,team);}else if(!e.sold&&((e.s&&(e.s.cls==='tank'||e.s.cls==='arty'))||(e.isB&&e.kind==='depot'))&&simRand()<.4&&(!G.amCaches||G.amCaches.length<24))amCacheAdd({team:-1,x:e.x,y:e.y,am:220,amx:220,hp:90,max:90,r:58,kind:'salvage',ttl:G.t+75});try{if(!e.sold)hulkAdd(e);bfShoutDown(e);if(typeof t10OnKill==='function')t10OnKill(e,team,src);if(typeof asymOnKill==='function')asymOnKill(e,team,src);}catch(_){}if(e.s&&e.s.fake&&!e.sold)polKill(e,team);if(e.kind==='bunker'&&e.gar&&e.gar.length){if(e.sold){try{unloadBunker(e);}catch(_){}}else{const n=e.gar.length;for(const c of e.gar){c.dead=true;G.teams[c.team].lost++;stLost(c);}e.gar=[];log(e.team,`Bunker destroyed - ${n} soldier${n>1?'s':''} inside were lost.`,'bad');}}if((e.kind==='fort'||e.kind==='tunnel')&&e.gar&&e.gar.length){try{unloadTunnel(e);log(e.team,e.kind==='fort'?'The Mountain Fortress fell - its garrison came out alive.':'The firing post fell - its soldiers got out alive.','w');}catch(_){}}if(!e.isB&&!e.civ&&e.s&&e.team!=null&&G.teams[e.team]&&G.t-(G.teams[e.team].lostWarn??-99)>7){G.teams[e.team].lostWarn=G.t;log(e.team,'Unit lost.','r:lost',e.x,e.y);}if(!e.isB&&e.s&&isInf(e.s)&&!e.s.noAttack&&(e.s.cost||0)<=600&&!e.crew&&!e.wndF&&simRand()<.35){let md=null;const dn=nearbyN(e.x,e.y,170,DS_N);for(let di=0;di<dn;di++){const o=DS_N[di];if(!o.dead&&o.team===e.team&&o.s&&o.s.revive){const dx=o.x-e.x,dy=o.y-e.y;if(dx*dx+dy*dy<28900){md=o;break;}}}if(md){const kd=e.kind,tm=e.team;_tmPush(8,()=>{if(md.dead||G.teams[tm].out)return;const p=nearestPassXY('ground',md.x+simRnd(-14,14),md.y+simRnd(-14,14));if(!p)return;const n=addUnit(tm,kd,p[0],p[1]);if(n){n.hp=n.max*.3;FXE('txt',[n.x|0,n.y|0,'BACK IN ACTION',tm,-2]);}});}}if(e.kind==='champ'&&!e.isB)heroFell(e);if(e.kind==='cleric'){const T=G.teams[e.team],nm=ldrName(T.fac),z=msOf(T.fac).rout===0;T.ldDead=1;T.rebuy=1e9;T.clr=false;ldLeaderDied(e);if(z){T.mart=G.t+MOURN_T;}else{const sn=nearbyN(e.x,e.y,360,MOR_K);for(let si=0;si<sn;si++){const o=MOR_K[si];if(!o.dead&&!o.isB&&o.team===e.team&&o.s&&o.s.dom==='ground'&&canRout(o)&&!fearlessT(T,o))o.fear=Math.min(courageOf(o)*.9,(o.fear||0)+.35);}}for(const O of G.teams)log(O.id,O.id===e.team||ally(O.id,e.team)?(z?`${nm} has fallen! His loss is PERMANENT for this battle. MOURNING: +15% damage, 10% less damage taken for 40 seconds.`:`${nm} has fallen! His loss is PERMANENT for this battle — all commander perks are gone and nearby troops are shaken.`):(z?`The enemy ${nm} has fallen permanently — expect zealous followers to fight harder for 40 seconds (mourning).`:`The enemy ${nm} has fallen permanently!`),O.id===e.team?'bad':'w');}if(!e.isB&&!e.civ&&e.s&&isInf(e.s)&&!e.s.noAttack&&!e.inTun&&e.team!=null&&G.teams[e.team]&&msOf(G.teams[e.team].fac).zeal)martyrBanner(e);if(!e.isB&&e.s&&isInf(e.s)&&!e.inTun&&e.team!=null&&G.teams[e.team])ldFell(e);if(!e.isB&&e.s.dom==='ground'){const eInf=e._inf!==undefined?e._inf:isInf(e.s),mn=nearbyN(e.x,e.y,240,MOR_K);for(let mi=0;mi<mn;mi++){const o=MOR_K[mi];if(o.dead||o.isB||o===e||!canRout(o)||fearlessT(G.teams[o.team],o))continue;if(o.team===e.team){const mo=G.teams[o.team]._ms||(G.teams[o.team]._ms=msOf(G.teams[o.team].fac));o.fear=Math.max(0,(o.fear||0)+(eInf?.16:.26)*(mo.loss||1)-(mo.ferv||0));}else if(team!=null&&ally(o.team,team))o.fear=Math.max(0,(o.fear||0)-.08);}}if(e.cargo&&e.cargo.length){log(e.team,`The ${e.s.name} was destroyed with ${e.cargo.length} aboard.`,'bad');for(const c of e.cargo){c.dead=true;G.teams[c.team].lost++;stLost(c);}e.cargo=[];}if(e.isB){G.bdirty=true;qRefund(e);}G.byId.delete(e.id);if(e.sold)FXE('gone',[e.id,e.x|0,e.y|0,-1,1]);else{FXE('die',[e.id,e.x|0,e.y|0,KINDS.indexOf(e.kind),e.isB?1:0,e.team]);G.teams[e.team].lost++;stLost(e);}
  if(!e.isB&&e.s){const V=G.teams[e.team];if(V&&V.pw&&V.pw.bounty&&((GPOW[V.fac]||{}).bounty||{}).fx==='salvage')V.credits+=Math.round((e.s.cost||0)*.15);}
  if(e.isB&&!e.sold)log(e.team,`${e.s.name} destroyed.`,'w');
  if(team!=null&&!ally(team,e.team)){const T=G.teams[team],val=e.isB?(e.kind==='hq'?2000:Math.max(400,e.s.cost)):e.s.cost;T.kills++;stKill(T,e,val,src);T.gxp+=Math.round(val*(typeof teGxpMul==='function'?teGxpMul(team):1));promoteGeneral(T);if(typeof ffOnKill==='function')ffOnKill(e,team,src,val);
    if(G._stHit){G._stHit.kills++;if(e.isB)G._stHit.blds++;}
    let cashPop=0;
    if(T.pw.bounty){const gb=(GPOW[T.fac]||{}).bounty||{};const b=Math.round(val*_BNT_K[(T.pw.bounty.lv||1)-1]*(gb.m||1)/(gb.fx?1.1:1));T.credits+=b;cashPop+=b;}{const sv=upgT(T,'salvage');if(sv&&!e.isB&&e.s.armor==='heavy'){const sb=Math.round(val*sv);T.credits+=sb;cashPop+=sb;}}
    if(cashPop>0)FXE('txt',[e.x|0,e.y|0,'+$'+cashPop,team,-3]);
    if(e.isB&&e.vs[team])log(team,`Enemy ${e.s.name} destroyed.`,'g');
    if(src&&!src.isB&&!src.dead){src.xp+=val*upgT(T,'xp')*ldXp(src);const base=Math.max(300,src.s.cost);let r=0;while(r<3&&src.xp>=base*_VET_NEED[r])r++;if(r>src.rank){src.rank=r;src.hp=src.max;log(src.team,`${src.s.name} promoted to ${VET[r]}.`,'g');FXE('rank',[src.id,r,src.x|0,src.y|0]);}}}}
function promoteGeneral(T){let r=1;while(r<RANKS.length&&T.gxp>=RANKS[r])r++;if(r>T.rank){T.rank=r;log(T.id,`General promoted to rank ${r}. Spend your new point in Powers.`,'g');}}
/* Splash-only friendly fire (Abdullah 2026-11-13 21:28 "Splash only"): in Battle every explosion (shell, rocket, bomb, grenade, superweapon, general's power) also hurts your own and allied UNITS in its radius at half strength; bullets never hit friendlies, buildings are spared. */
const FF_SPLASH=.5;
function explode(x,y,r,d,team,wpn,kind,src){if(G.dams)damBlast(x,y,r,d,wpn,team);if(r>=14)try{fireHit(x,y,r,wpn);}catch(_){}if(G.wndN)wndBlast(x,y,r);if(G.dugN&&r>=14)dugBlast(x,y,r,d,wpn);if(G.lgd&&r>=22)lgBlast(x,y,r,d,wpn,team);if(typeof t10OnExplode==='function')t10OnExplode(x,y,r,d,team,wpn);if(typeof asymOnExplode==='function')asymOnExplode(x,y,r,d,team,wpn);
  const _ebBuf=_EXP_N[_expD<4?_expD:3],_ebN=G.hash?nearbyN(x,y,r+(G.rmax||40)+(G.bmaxH||80),_ebBuf):G.ents.length,_eb=G.hash?_ebBuf:G.ents;_expD++;
  try{for(let i=0;i<_ebN;i++){const e=_eb[i];if(e.dead)continue;const fr=ally(e.team,team);if(fr&&!(G.battle&&FF_SPLASH&&!e.isB&&team>=0))continue;const air=!e.isB&&e.s.dom==='air'&&!e.landed;if(air&&!VS[wpn].air)continue;
    const dx=e.x-x,dy=e.y-y,rr=r+e.r,d2=dx*dx+dy*dy;if(d2>rr*rr)continue;const L0=Math.sqrt(d2),dd=L0-e.r;let m=1-.5*Math.max(0,dd)/r;if(fr)m*=FF_SPLASH;if(kind==='sup')m*=(FACTIONS[G.teams[e.team].fac].mods.supResist||1);applyDmg(e,d*m,wpn,team,src,1);
    if(!e.isB&&!e.dead&&!air){const L=L0||1;physImpulse(e,dx/L,dy/L,Math.min(d,900)*.55*(1-Math.max(0,dd)/r)*(kind==='sup'?1.6:1));}}}finally{_expD--;}
  const mm=VS[wpn]&&VS[wpn].bld;
  if(G.civAt&&mm){const R=r+CELL,c0=Math.floor((x-R)/CELL),c1=Math.floor((x+R)/CELL),r0=Math.floor((y-R)/CELL),r1=Math.floor((y+R)/CELL),rm2=(r+16)*(r+16);for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const c=G.civAt.get(cy*GW+cx);if(!c||c.dead||c.g)continue;const dx=c.x-x,dy=c.y-y,d2=dx*dx+dy*dy;if(d2>rm2)continue;const dd=Math.sqrt(d2)-16;damageCiv(c,d*(1-.5*Math.max(0,dd)/r)*mm,team);}}
  if(G.repSt&&G.repSt.length){const rm2=(r+14)*(r+14);for(let ri=0;ri<G.repSt.length;ri++){const R=G.repSt[ri];if(R.dead||ally(R.team,team))continue;const dx=R.x-x,dy=R.y-y,d2=dx*dx+dy*dy;if(d2>rm2)continue;const dd=Math.sqrt(d2)-14;R.hp-=d*(1-.4*Math.max(0,dd)/r);if(R.hp<=0){R.dead=true;FXE('boom',[R.x|0,R.y|0,12,0]);}}}
  if(G.amCaches&&G.amCaches.length){const rm2=(r+16)*(r+16);for(let ci=0;ci<G.amCaches.length;ci++){const c=G.amCaches[ci];if(c.dead||c.kind==='salvage'||(c.team>=0&&ally(c.team,team)&&kind!=='cookoff'))continue;const dx=c.x-x,dy=c.y-y,d2=dx*dx+dy*dy;if(d2>rm2)continue;const dd=Math.sqrt(d2)-16;c.hp-=d*(1-.4*Math.max(0,dd)/r);if(c.hp<=0){c.dead=true;const am=c.am;c.am=0;detonateAmmo(c.x,c.y,am,c.team,team);}}}
  if(mm&&G.oil){const rm2=(r+18)*(r+18);for(let oi=0;oi<G.oil.length;oi++){const o=G.oil[oi];if(o.dead)continue;const dx=o.x-x,dy=o.y-y,d2=dx*dx+dy*dy;if(d2>rm2)continue;const dd=Math.sqrt(d2)-18;damageOil(o,d*(1-.5*Math.max(0,dd)/r)*mm,team);}}
  FXE('boom',[x|0,y|0,+(kind==='sup'?r*.62:Math.max(9,r*.42)).toFixed(1),kind==='sup'?1:0]);}

// Morale. Fear builds from damage taken, comrades dying nearby and being badly outnumbered, and drains away out of
// combat. When it passes the unit's courage it breaks: it drops its orders and runs for the nearest friendly
// building for a few seconds (ignoring commands), then rallies at reduced fear.
const MOR_K=[],MOR_N=[],MOR_H=[];const SEP_G={ground:[],naval:[],air:[]},SEP_S={nc:0,cap:0,st:null,ord:null,cel:null,fill:null};
// morale as the player sees it: 0..1 plus a state word; null for units that never break
function moraleOf(e){if(!e||e.isB||e.dead)return null;if(MODE==='client'){if(e.aband||e.mor==null||e.mor<0)return null;if(e.mor>100)return{v:1,st:'fearless'};const v=e.mor/100;return{v,st:e.routV?'routing':e.lastV?'last':v>.66?'steady':v>.35?'shaken':'breaking'};}
  if(!e.s||!canRout(e)||e.aband)return null;const T=G.teams[e.team];if(fearlessT(T,e))return{v:1,st:'fearless'};if(e.last>G.t)return{v:1,st:'last'};if(e.rout>G.t)return{v:0,st:'routing'};const v=Math.max(0,Math.min(1,1-(e.fear||0)/courageOf(e)));return{v,st:v>.66?'steady':v>.35?'shaken':'breaking'};}
const MOR_COL={last:'#c98bff',fearless:'#5fd38a',steady:'#6fb2ff',shaken:'#e3b341',breaking:'#ef7a3a',routing:'#ea5a40'};
const MOR_TXT={last:'Last stand',fearless:'Fearless',steady:'Steady',shaken:'Shaken',breaking:'Breaking',routing:'Routing'};
function canRout(u){return (u._cr!==undefined?u._cr:(u._cr=!!(u.s&&u.s.dom==='ground'&&!u.s.noAttack&&u.kind!=='hero'&&u.kind!=='champ'&&u.kind!=='harv'&&u.kind!=='dozer'&&u.kind!=='hacker')))&&!u.inTun&&!G.teams[u.team].dummy;}
const NOBREAK={};/* KP's never-break now comes from the Dear Leader (Abdullah 2026-10-30), like the Ayatollah */
// Martyrdom / Zealous banner (IR, RS, DW, RV crimson; OB green; KP red): where one of their soldiers falls, a banner
// stands for 8 s. Their own fearless infantry near it clear pinning faster (0.36/s) and fight harder (+10% damage,
// 10% less damage taken, ~10% faster fire). One banner per area: another death inside an existing banner's radius
// renews it instead of planting a second. Sim state (G.mban) read through 'mart' aura; clients see it via 'flag'.
const MBAN_R=130,MBAN_T=8;
function martyrBanner(e,dur){const MT=dur||MBAN_T;if(!G.mban)G.mban=[];const mb=G.mban,mr2=MBAN_R*MBAN_R;for(let i=0;i<mb.length;i++){const b=mb[i];if(b.team===e.team){const dx=b.x-e.x,dy=b.y-e.y;if(Math.abs(dx)<MBAN_R&&Math.abs(dy)<MBAN_R&&dx*dx+dy*dy<mr2){b.t=Math.max(b.t,G.t+MT);FXE('flag',[b.x|0,b.y|0,b.team,MT],b.team);return;}}}
  if(G.mban.length>=32)return;const b={x:e.x,y:e.y,team:e.team,t:G.t+MT};G.mban.push(b);G.mbanN=(G.mbanN||0)+1;FXE('flag',[b.x|0,b.y|0,b.team,MT],b.team);FXE('txt',[b.x|0,b.y|0,G.teams[e.team].fac==='KP'?'PARTY BANNER':'MARTYR',b.team,-2]);}
function martyrTick(){const L=G.mban;if(!L||!L.length)return;const A=G.aur.mart||(G.aur.mart=[]);for(let i=L.length-1;i>=0;i--){const b=L[i];if(b.t<=G.t||G.teams[b.team].out){L.splice(i,1);continue;}_aurPush(A,b.team,b.x,b.y,MBAN_R,0,-1);}}
function fearlessT(T,u){return !!(NOBREAK[T.fac]||(T._ms||(T._ms=msOf(T.fac))).rout===0||(T.mart||0)>G.t||((T.fervor||0)>G.t&&(!T.fervInf||(u._inf!==undefined?u._inf:isInf(u.s)))));}
// Rally zones: troops near their HQ, a friendly-held building or an officer steady themselves much faster
const RZ_N=[];
function rallyZone(u){if(G._rallyT!==G.t||G._rallyN!==G.ents.length){G._rallyT=G.t;G._rallyN=G.ents.length;const rb=G._rallyB||(G._rallyB=[]);rb.length=0;const bs=vsLists().vsB;for(let i=0;i<bs.length;i++){const o=bs[i];if(!o.dead&&(o.kind==='hq'||(o.kind==='garrison'&&o.civ)))rb.push(o);}}
  const rb=G._rallyB;let hq=0,gar=0;for(let i=0;i<rb.length;i++){const o=rb[i];if(o.dead||!ally(o.team,u.team))continue;const dx=o.x-u.x,dy=o.y-u.y;if(o.kind==='hq'){const r=(o.size||80)/2+260;if(Math.abs(dx)<r&&Math.abs(dy)<r&&dx*dx+dy*dy<r*r)hq=1;}else if(o.civ.occ&&o.civ.occ.length&&Math.abs(dx)<210&&Math.abs(dy)<210&&dx*dx+dy*dy<44100)gar=1;}
  if(hq&&!gar)return 'HQ';if(gar&&!hq)return 'stronghold';
  if(hq&&gar){const rn=nearbyN(u.x,u.y,380,RZ_N);for(let i=0;i<rn;i++){const o=RZ_N[i];if(o.dead||!ally(o.team,u.team))continue;const dx=o.x-u.x,dy=o.y-u.y,d2=dx*dx+dy*dy;if(o.kind==='hq'&&o.isB){const r=(o.size||80)/2+260;if(d2<r*r)return 'HQ';}if(o.kind==='garrison'&&o.civ&&o.civ.occ&&o.civ.occ.length&&d2<44100)return 'stronghold';}}
  return auraNear(u,'morale')?'officer':null;}
function moraleTick(u,dt){const T0=G.teams[u.team];if(fearlessT(T0,u)){u.fear=0;u.last=0;u.mz=false;if(u.rout){u.rout=0;FXE('txt',[u.x|0,u.y|0,'RALLIED',u.team,-2]);}return false;}
  let f=u.fear||0;if(!f&&!(u.rout>G.t)&&!u.rout&&!(u.last>G.t)&&(u.mT||0)>dt&&G.t-u.lastHit>4&&u._cov!==undefined){u.mT-=dt;return false;}
  const ms=T0._ms||(T0._ms=msOf(T0.fac)),inf=u._inf!==undefined?u._inf:isInf(u.s);
  u.mT=(u.mT||0)-dt;if(u.mT<=0){u.mT=1+(u.id%5)*.05;let fr=0,en=0,q=0,qn=0,sp=0;const mn=nearbyN(u.x,u.y,300,MOR_N);for(let i=0;i<mn;i++){const o=MOR_N[i];if(o.dead||o.isB||o.s.dom==='air')continue;if(ally(o.team,u.team)){fr+=o.s.cost||300;if(o.s.cls==='tank'||o.s.cls==='arty')sp=1;}else{en+=o.s.cost||300;if(!o.s.noAttack){qn++;q|=1<<((o.x>u.x?1:0)+(o.y>u.y?2:0));}}}u.odds=en/Math.max(1,fr);u.nsup=!sp&&ms.lone?1:0;if(ms.home){try{const h=hqOf(u.team);if(h){const dx=u.x-h.x,dy=u.y-h.y;u.hm=dx*dx+dy*dy<902500;}else u.hm=false;}catch(_){u.hm=false;}}else u.hm=false;
    u.sur=qn>=4&&((q&1)+(q>>1&1)+(q>>2&1)+(q>>3&1))>=3;u.rz=rallyZone(u);u.mz=inf&&auraNear(u,'mart');u._cov=inf&&coverAt(u.x,u.y)?1:0;}
  if(u._cov===undefined)u._cov=inf&&coverAt(u.x,u.y)?1:0;
  if(u.rout>G.t){u.target=null;u.order=null;u.guard=null;const R=u.rtTo;if(R){const dx=R.x-u.x,dy=R.y-u.y;if(dx*dx+dy*dy>900)navTo(u,R.x,R.y,dt,true);}f=Math.max(0,f-dt*(u.rz||u.mz?.3:.04));u.fear=f;
    if((u.rz||u.mz)&&f<courageOf(u)*.6){u.rout=0;FXE('txt',[u.x|0,u.y|0,'RALLIED',u.team,-2]);return false;}return true;}
  if(u.rout){const C=courageOf(u);u.rout=0;u.fear=f=C*.45;FXE('txt',[u.x|0,u.y|0,'RALLIED',u.team,-2]);}
  if(u.last>G.t){u.fear=Math.min(f,courageOf(u)*.85);u.supp=Math.max(u.supp||0,.75);return false;}
  const calm=G.t-u.lastHit>4;f+=((u.odds||0)>2.2&&!calm?.03*Math.min(3,u.odds-1.2):0)*dt;f-=dt*(.025+(calm?.07:0)+(u.rz?(u.rz==='officer'?.1*(ms.off||1):.14):0)+(u.mz?.1:0)+(u._cov?.02:0));u.fear=f=Math.max(0,f);
  if(f>0){const C=courageOf(u);if(f>C){const T=G.teams[u.team];
    // Last stand: surrounded with nowhere to run - they stop caring about fear but are pinned down
    if(u.sur){u.last=G.t+10;u.fear=C*.85;u.supp=Math.max(u.supp||0,.75);FXE('txt',[u.x|0,u.y|0,'LAST STAND',u.team,-2]);return false;}
    // Crews bail out of badly damaged vehicles; enemy infantry can then capture the hull
    if((u._veh!==undefined?u._veh:isVeh(u.s))&&u.hp<u.max*.3&&!u.s.noCrew){bailOut(u);return true;}
    let best=null,bd=1e12;const bs=vsLists().vsB;for(let i=0;i<bs.length;i++){const b=bs[i];if(b.dead||b.team!==u.team||b.built<1)continue;const d=(b.x-u.x)**2+(b.y-u.y)**2;if(d<bd&&d>140*140){bd=d;best=b;}}
    if(!best){u.last=G.t+10;u.fear=C*.85;u.supp=Math.max(u.supp||0,.75);FXE('txt',[u.x|0,u.y|0,'LAST STAND',u.team,-2]);return false;}const a=Math.atan2(u.y-best.y,u.x-best.x);u.rtTo={x:best.x+Math.cos(a)*(best.size/2+60),y:best.y+Math.sin(a)*(best.size/2+60)};
    u.rout=G.t+Math.max(4,9-3*(C-.9));u.target=null;u.order=null;u.guard=null;FXE('txt',[u.x|0,u.y|0,'ROUTED',u.team,-2]);
    if(u.team===ME&&G.t-(T.routWarn??-99)>15){T.routWarn=G.t;log(u.team,`Our ${u.s.name} broke under fire and is falling back.`,'w');}return true;}}
  return false;}
function bailOut(u){const T=G.teams[u.team];u.aband=1;u.cp=0;u.cpT=0;u.target=null;u.order=null;u.guard=null;u.rout=0;u.fear=0;u.last=0;
  FXE('txt',[u.x|0,u.y|0,'CREW BAILED OUT',u.team,-2]);
  try{let nc=0;const E=G.ents;for(let i=0;i<E.length;i++){const q=E[i];if(q.crew&&!q.dead&&q.team===u.team)nc++;}if(nc>=4)throw 0;const a=(u.id*2.399)%6.28,c=addUnit(u.team,'inf',u.x+Math.cos(a)*(u.r+10),u.y+Math.sin(a)*(u.r+10));if(c){c.hp=c.max*.5;c.crew=1;c.crT=G.t+16;c.fear=courageOf(c)*1.05;}}catch(err){}
  if(u.team===ME)log(u.team,`The crew of our ${u.s.name} bailed out - send infantry to re-crew it before the enemy takes it.`,'w');}
const AB_N=[];
function updAband(u,dt){u.target=null;u.order=null;u.guard=null;u.cpT=(u.cpT||0)-dt;if(u.cpT>0)return;u.cpT=.5;let own=0,foe=-1;
  const an=nearbyN(u.x,u.y,u.r+50,AB_N),r2=(u.r+42)*(u.r+42);for(let i=0;i<an;i++){const o=AB_N[i];if(o.dead||o.isB||!(o._inf!==undefined?o._inf:isInf(o.s))||o.s.noAttack||o.kind==='hacker'||o.inTun||o.aband)continue;const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy>r2)continue;if(ally(o.team,u.team))own++;else if(foe===-1)foe=o.team;else if(foe>=0&&!ally(foe,o.team))foe=-2;}
  if(own&&foe===-1){u.cp=(u.cp||0)+.5;if(u.cp>=3){u.aband=0;u.cp=0;u.hp=Math.max(u.hp,u.max*.25);u.reT=G.t;FXE('txt',[u.x|0,u.y|0,'RE-CREWED',u.team,-2]);}return;}
  if(foe>=0&&!own){u.cp=(u.cp||0)+.5;if(u.cp>=5){const prev=u.team,pf=u.ofac||G.teams[prev].fac,fr=u.hp/u.max;u.ofac=pf;u.team=foe;try{const ns=stats(pf,u.kind);if(ns&&ns.hp){u.s=ns;u.max=ns.hp;u.hp=Math.max(1,ns.hp*fr);u._uv=0;u.fw=undefined;u.ms=undefined;uFlags(u);}}catch(err){}
      u.aband=0;u.cp=0;u.fear=0;u.rout=0;u.last=0;u.rank=0;u.sq=0;FXE('txt',[u.x|0,u.y|0,'CAPTURED',foe,-2]);log(foe,`Our infantry captured an abandoned enemy ${u.s.name}!`,'g');log(prev,`The enemy captured one of our abandoned vehicles.`,'w');}return;}
  u.cp=Math.max(0,(u.cp||0)-.25);}
// ---------- physics ----------
// Every ground unit has a mass. Explosions push units away with an impulse (lighter units fly further; infantry caught
// close to a big blast are thrown off their feet), the resulting momentum bleeds off with ground friction, collisions
// share the push by mass (a tank shoves soldiers aside, soldiers can't shove a tank), and heavy vehicles moving at speed
// crush enemy infantry they drive into. Everything runs in the deterministic host simulation, so multiplayer agrees.
function massOf(u){if(u.ms)return u.ms;const s=u.s;let m=1;if(s.dom==='ground'&&!(isInf(s)&&s.cls!=='tank'&&s.cls!=='aa'&&s.cls!=='arty'&&u.kind!=='harv'&&u.kind!=='dozer'))m=s.armor==='heavy'?12+s.hp/60:5+s.hp/120;if(s.dom==='naval')m=40;return u.ms=m;}
function physImpulse(e,nx,ny,J){if(e.isB||e.dead||!e.s||e.s.dom!=='ground')return;const m=massOf(e),kv=Math.min(240,J/m);if(kv<4)return;e.kx=(e.kx||0)+nx*kv;e.ky=(e.ky||0)+ny*kv;
  if(m<2&&kv>70){koSet(e,.8+Math.min(.8,kv/300),'crit');FXE('toss',[e.id,Math.min(110,kv*.55)|0]);}}
function physTick(u,dt){if(!u.kx&&!u.ky)return;const d=u.s.dom==='ground'?(massOf(u)<2?5.5:7.5):6,k=Math.exp(-d*dt);const nx=u.x+u.kx*dt,ny=u.y+u.ky*dt;
  if(passXY(u.s.dom,nx,ny)){u.x=nx;u.y=ny;}else{u.kx*=-.3;u.ky*=-.3;}u.kx*=k;u.ky*=k;if(Math.abs(u.kx)+Math.abs(u.ky)<2){u.kx=u.ky=0;}}
function updUnit(u,dt){if(u.kx||u.ky)physTick(u,dt);if(u.s.dom==='air'&&wxNow().air===0&&!u.aband&&stormAir(u))return;if(u.crT&&G.t>u.crT&&!u.inTun){u.dead=true;G.byId.delete(u.id);FXE('gone',[u.id,u.x|0,u.y|0,-1,1]);return;}if(u._sortieEnd&&G.t>u._sortieEnd&&!u.inTun){u.dead=true;G.byId.delete(u.id);FXE('gone',[u.id,u.x|0,u.y|0,-1,1]);return;}
  if(u._carr&&!u.inTun){if(!u._retCarr&&(((u._sortieEnd&&u._sortieEnd-G.t<8)||!u.order)&&(!u.target||u.target.dead))){const c=G.byId.get(u._carr);if(c&&!c.dead){u._retCarr=1;u.target=null;u.order=null;}}
    if(u._retCarr){const c=G.byId.get(u._carr);if(c&&!c.dead){const dx=c.x-u.x,dy=c.y-u.y;if(dx*dx+dy*dy<2304){u.dead=true;G.byId.delete(u.id);FXE('gone',[u.id,u.x|0,u.y|0,-1,1]);c._sorties=Math.min(CARR_MAX,(c._sorties??0)+1);return;}navTo(u,c.x,c.y,dt,true);return;}u._retCarr=0;}}
  if(u.crit)critTick(u,dt);if(u.aband)return updAband(u,dt);if(typeof t10UnitTick==='function'&&t10UnitTick(u,dt))return;if(G.dugN&&u.s.armor==='heavy'&&u.s.dom==='ground'&&G.t>(u.dgT||0)){u.dgT=G.t+.25;dugVeh(u);}if(u.dgDig)vposTick(u);if(u.hp<u.max*.2&&u.s.armor==='heavy'&&bailCheck(u))return;const s=u.s,T=G.teams[u.team],m=T.F.mods;if(u.stun>G.t){u.cd=Math.max(u.cd,.5);return;}if(u._dr!==false&&typeof updDroneLink==='function'&&updDroneLink(u,dt))return;u.cd-=dt;if(T.dummy&&!T.fight){const o=u.order;u.target=null;if(o&&(o.type==='move'||o.type==='amove')&&u.kind!=='jet'){const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy<196)u.order=null;else navTo(u,o.x,o.y,dt,true);}return;}if(u.supp)u.supp=Math.max(0,u.supp-dt*(((u._inf!==undefined?u._inf:isInf(u.s))&&auraNear(u,'mart'))?.36:.22)*ldSupp(u));
  if(s.carrier&&!u.inTun){if(u._sorties==null)u._sorties=CARR_MAX;let act=0;if(u._sorties<CARR_MAX){const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(!e.isB&&!e.dead&&e._carr===u.id)act++;}}
    if(u._sorties+act<CARR_MAX){const rearm=(T.upg&&T.upg.navfc)?CARR_REARM*.7:CARR_REARM;if(!u._sortieCd||u._sortieCd<=0)u._sortieCd=G.t+rearm;else if(G.t>=u._sortieCd){u._sorties=Math.min(CARR_MAX-act,u._sorties+1);u._sortieCd=(u._sorties+act<CARR_MAX)?G.t+rearm:0;}}else u._sortieCd=0;}
  if(G.t-u.lastHit>5&&u.hp<u.max){let rg=(m.regen||0)+(u.rank>=3?5:0)+uUpg(T,u,'regen');if(rg)u.hp=Math.min(u.max,u.hp+rg*dt);}
  if(canRout(u)&&moraleTick(u,dt))return;
  let o=u.order;
  if(o&&o.type==='board'){const tr=o.target;if(!tr||tr.dead){u.order=null;return;}if(u.kind==='dozer')u.building=false;if(u.kind==='hacker')u.hacking=false;if(tr.s.dom==='air')tr.bWait=G.t+.5;
    const gx=tr.s.dom==='air'&&tr.order&&tr.order.type==='pickup'?tr.order.x:tr.x,gy=tr.s.dom==='air'&&tr.order&&tr.order.type==='pickup'?tr.order.y:tr.y;
    const reach=tr.r+u.r+(tr.s.dom==='naval'?95:tr.s.heavylift?64:38);
    const tx=tr.x-u.x,ty=tr.y-u.y;if(tx*tx+ty*ty<reach*reach){if(tr.s.dom==='air'&&(!tr.landed||(tr.altK??1)>.12)){u.v=0;u.ang=Math.atan2(ty,tx);return;}boardTransport(u,tr);return;}
    if(tr.s.dom==='air'&&(!tr.landed||(tr.altK??1)>.12)){const dx=gx-u.x,dy=gy-u.y;if(dx*dx+dy*dy<676){u.v=0;u.ang=Math.atan2(ty,tx);return;}}
    navTo(u,gx,gy,dt);return;}
  if(u.kind==='harv')return u.cv?updConvoy(u,dt):updHarv(u,dt);if(u.kind==='ammot'&&!u.smug)return updAmmoTruck(u,dt);if(u.kind==='dozer')return updDozer(u,dt);if(u.kind==='sapper'){u.building=false;if(o&&o.type==='lgj'&&lgDoze(u,dt))return;}if(u.kind==='jet')return updJet(u,dt);if(u.kind==='hacker')return updHacker(u,dt);
  if(o&&o.type==='airdrop'){u.landed=false;u.altK=Math.min(1,(u.altK??1)+dt*.95);const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy>2116){navTo(u,o.x,o.y,dt,true);return;}
    const isW=_amBloc(u.team)==='WST',cost=isW?100:AM_DROP_COST;
    if(!(u.adCd>G.t)){if(!(G.sandbox&&u.team===0)&&T.credits<cost){log(u.team,`Not enough supplies ($${cost} needed for Ammo Drop).`,'w');}
      else{if(T.credits>=cost){T.credits-=cost;stSp(T,cost);}else if(G.sandbox&&u.team===0)T.credits=0;
        u.adCd=G.t+(isW?20:AM_DROP_CD);const p=nearestPassXY('ground',o.x,o.y)||[o.x,o.y];
        amCacheAdd({team:u.team,x:p[0],y:p[1],am:isW?950:750,amx:isW?950:750,hp:180,max:180,r:185,kind:'air',ttl:G.t+180});
        vsLists();const VB=G.vsB;for(let bi=0;bi<VB.length;bi++){const b=VB[bi];if(!b.dead&&b.kind==='depot'&&ally(b.team,u.team)&&Math.hypot(b.x-p[0],b.y-p[1])<240){b.airSupT=G.t+120;FXE('txt',[b.x|0,b.y|0,'AIRLIFTED',u.team,-2]);}}
        FXE('amdrop',[p[0]|0,p[1]|0,u.team]);FXE('txt',[p[0]|0,p[1]|0,'AMMO AIR-DROP!',u.team,-2]);if(!T.ai)log(u.team,'Ammo crate parachuted onto the frontline.','g',p[0],p[1]);}}
    u.order=null;return;}
  if(o&&o.type==='atkCache'){const c=G.amCaches&&G.amCaches.find(q=>q.id===o.cid&&!q.dead&&q.am>0);if(!c||ally(c.team,u.team)){u.order=null;return;}
    const dx=c.x-u.x,dy=c.y-u.y,d=Math.sqrt(dx*dx+dy*dy)-16,R=rngOf(u);if(d>R){navTo(u,c.x,c.y,dt);return;}
    const want=Math.atan2(dy,dx);if(!(u._tur!==undefined?u._tur:(s.cls==='tank'||s.cls==='arty'||s.cls==='aa'||s.cls==='ship'||s.cls==='boat')))u.ang=want;u.tang=want;
    if(u.cd<=0){const vt={amCache:c,x:c.x,y:c.y,r:16,dead:false,team:c.team,isB:false,s:{name:'Ammo Pile',armor:'light',dom:'ground'}};fire(u,vt,s.dmg*dmgOut(u),s.wpn,(s.splash||0)*uUpg(T,u,'splash'));u.cd=s.rof*rofMult(u);}return;}
  if(o&&o.type==='demo')return updDemo(u,dt);
  if(o&&o.type==='mw'){const tg=o.target;if(!tg||tg.dead||!tg.isB||ally(tg.team,u.team)){u.order=null;return;}const tr=tg.r||18,rng=(s.mwRng||250)-tr>0?(s.mwRng||250):250,mr=rng-12+tr,dx=tg.x-u.x,dy=tg.y-u.y;if(dx*dx+dy*dy>mr*mr)navTo(u,tg.x,tg.y,dt,false);else u.ang=Math.atan2(dy,dx);return;}
  if(s.dom==='air'&&s.cap){if(u.altK==null)u.altK=u.landed?0:1;const full=cargoLoad(u)>=s.cap,wantLand=(u.bWait||0)>G.t&&!full;
    if(o&&o.type==='pickup'){if(!wantLand){u.order=o=null;u.landed=false;u.altK=Math.min(1,u.altK+dt*.95);}else{const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy>576){u.landed=false;u.altK=Math.min(1,u.altK+dt*.95);navTo(u,o.x,o.y,dt,true);return;}u.v=0;u.landed=true;u.altK=Math.max(0,u.altK-dt*.85);return;}}
    else if(wantLand&&!o){if(passXY('ground',u.x,u.y)){u.v=0;u.landed=true;u.altK=Math.max(0,u.altK-dt*.85);return;}const lz=nearestPassXY('ground',u.x,u.y);if(lz){u.order=o={type:'pickup',x:lz[0],y:lz[1]};u.landed=false;}}
    else{if(u.landed)u.landed=false;if(u.altK<1)u.altK=Math.min(1,u.altK+dt*.95);}}
  // drive-then-unload (Alt+right-click with a transport): unload once the move ends; any other order cancels it
  if(u.ulO){if(!o)unloadTransport(u);if(!o||!o.ul)u.ulO=0;}
  // transport helicopters' door gunners fire at nearby infantry, light vehicles and low aircraft while the helicopter
  // flies its route (it never stops or turns to fight)
  if(s.door&&!u.landed){const D=s.door;u.dgT=(u.dgT||0)-dt;if(u.dgT<=0){let t=u.dgTg;if(t){const dx=t.x-u.x,dy=t.y-u.y,mr=D.rng+t.r;if(t.dead||!canTarget(D,t)||dx*dx+dy*dy>mr*mr||smokeBlocksFire(u,t,D))t=null;}if(!t)t=nearestEnemy(u,D.rng,D);u.dgTg=t;u.dgT=t?D.rof*rofMult(u)*(.85+simRand()*.3):.25;if(t&&!smokeBlocksFire(u,t,D))fire(u,t,D.dmg*dmgOut(u),D.wpn,0);}}
  if(s.firePorts&&!u.inTun&&Array.isArray(u.cargo)&&u.cargo.length){let shot=0;const cg=u.cargo,pr=_FP_W;for(let i=0;i<cg.length;i++){const p=cg[i];if(!p||p.dead||!p.s||p.s.noAttack||p.s.dom!=='ground')continue;p.cd=(p.cd||0)-dt;if(p.cd>0)continue;
    const ps=p.s;pr.dmg=ps.dmg*.75;pr.rng=Math.min(260,(ps.rng||170)+25);pr.rof=(ps.rof||.5)*1.15;pr.wpn=ps.wpn==='gun'||ps.wpn==='snipe'||ps.wpn==='at'?ps.wpn:'gun';pr.aa=ps.aa||0;pr.ground=ps.ground;pr.vehOnly=ps.vehOnly;pr.navalOnly=ps.navalOnly;
    let tg=p.target;if(tg){const dx=tg.x-u.x,dy=tg.y-u.y,mr=pr.rng+tg.r;if(tg.dead||!canTarget(pr,tg)||dx*dx+dy*dy>mr*mr||smokeBlocksFire(u,tg,pr))tg=null;}if(!tg)tg=nearestEnemy(u,pr.rng,pr);p.target=tg;
    if(tg&&!smokeBlocksFire(u,tg,pr)){p.cd=pr.rof*rofMult(u)*(.9+simRand()*.2);const ang=Math.atan2(tg.y-u.y,tg.x-u.x),ox=u.x+Math.cos(ang)*(u.r+2),oy=u.y+Math.sin(ang)*(u.r+2);
      if(pr.wpn==='gun'||pr.wpn==='snipe'){FXE('muz',[ox|0,oy|0,9,+ang.toFixed(2),4]);applyDmg(tg,pr.dmg*dmgOut(p),pr.wpn,u.team,u);FXE('tr',[ox|0,oy|0,9,tg.x|0,tg.y|0,tgtH(tg)|0,0]);u.lastFire=G.t;}
      else fire(u,tg,pr.dmg*dmgOut(p),pr.wpn,0);if(++shot>=2)break;}}}
  if(u.mod===1&&!u.inTun&&!(u.stun>G.t)){u.rwsT=(u.rwsT||0)-dt;if(u.rwsT<=0){const D=_RWS_D;let t=nearestEnemy(u,D.rng,D);u.rwsT=t?D.rof*rofMult(u)*(.88+simRand()*.24):.28;
    if(t&&!smokeBlocksFire(u,t,D)){const ang=Math.atan2(t.y-u.y,t.x-u.x),ox=u.x+Math.cos(ang)*10,oy=u.y+Math.sin(ang)*10;FXE('muz',[ox|0,oy|0,13,+ang.toFixed(2),4]);applyDmg(t,D.dmg*dmgOut(u),D.wpn,u.team,u);FXE('tr',[ox|0,oy|0,13,t.x|0,t.y|0,tgtH(t)|0,0]);u.lastFire=G.t;}}}
  if((u.kind==='apc'||u.kind==='jeep'||u.kind==='raidlead')&&!u.inTun&&!(u.stun>G.t)&&T.upg&&T.upg.tow){u.towT=(u.towT||0)-dt;if(u.towT<=0){const R=Math.max(255,rngOf(u)*1.15),D=_TOW_D;
    let tg=u.target;if(tg){const dx=tg.x-u.x,dy=tg.y-u.y,mr=R+tg.r;if(tg.dead||!(tg.isB||(tg.s&&tg.s.armor==='heavy'))||dx*dx+dy*dy>mr*mr||!seenBy(u.team,tg)||smokeBlocksFire(u,tg,D))tg=null;}
    if(!tg){let bd=1e9;const an=nearbyN(u.x,u.y,R+40,_AI_N);for(let i=0;i<an;i++){const e=_AI_N[i];if(e.dead||e.aband||ally(e.team,u.team)||!seenBy(u.team,e)||!(e.isB||(e.s&&e.s.armor==='heavy'))||!canTarget(D,e)||smokeBlocksFire(u,e,D))continue;const dx=e.x-u.x,dy=e.y-u.y,mr=R+e.r;if(dx*dx+dy*dy<=mr*mr){const dd=Math.sqrt(dx*dx+dy*dy)-e.r;if(dd<bd){bd=dd;tg=e;}}}}
    if(tg){fire(u,tg,68*dmgOut(u),'at',0);u.towT=5.2*rofMult(u);}else u.towT=.4;}}
  if(u.mod===3&&!u.inTun&&u.hp<u.max&&G.t-(u.lastHit||-99)>4){u.hp=Math.min(u.max,u.hp+6*dt);}
  if(s.noAttack||s.mines||s.markAura){specialTick(u,dt,o);if(s.noAttack){if(o&&(o.type==='move'||o.type==='amove')){const fw=u.fw!==undefined?u.fw:isFW(u),dx=o.x-u.x,dy=o.y-u.y,lim=fw?3600:196;if(dx*dx+dy*dy<lim||(!fw&&stalled(u,o))){if(fw)u.lc={x:o.x,y:o.y};u.order=null;}else navTo(u,o.x,o.y,dt,true);}else if(o&&(o.type==='enter'||o.type==='board')){}else{if(!o&&!u.target&&(u.fw!==undefined?u.fw:isFW(u)))loiter(u,dt);return;}if(!o||(o.type!=='enter'&&o.type!=='board'))return;}}
  if(o&&o.type==='garrison'){const c=G.civ&&G.civ[o.ci];if(!c||c.dead||(c.g&&!ally(c.g.team,u.team))||(c.dug&&!ally(c.dteam,u.team))){u.order=null;return;}const dx=c.x-u.x,dy=c.y-u.y,gd=Math.sqrt(dx*dx+dy*dy);if(gd<CELL*1.85||(gd<CELL*2.3&&G.t-(u.mv||-9)>.6)){if(dugoutWait(c,u))return;enterGarrison(u,c);return;}if(stalled(u,o)&&gd>CELL*2.3){u.order=null;return;}navTo(u,c.x,c.y,dt);return;}
  if(o&&o.type==='enter'){const b=o.target;if(b.dead||b.built<1){u.order=null;return;}const ed=bldEdgeD(b,u),bx=b.x-u.x,by=b.y-u.y,mr=b.size/2+u.r+14;if(ed<=u.r+18||bx*bx+by*by<mr*mr){if(b.kind==='bunker')enterBunker(u,b);else enterTunnel(u,b);return;}if(ed<=u.r+48&&los('ground',u.x,u.y,b.x,b.y)){stepTo(u,b.x,b.y,dt,false);return;}let ax,ay;if(u._apB===b.id&&u._apBv===(G.boccV|0)&&G.t<(u._apT||0)){ax=u._apX;ay=u._apY;}else{const ap=bldApproach(u,b);ax=ap[0];ay=ap[1];u._apB=b.id;u._apBv=G.boccV|0;u._apT=G.t+.4;u._apX=ax;u._apY=ay;}navTo(u,ax,ay,dt,false);return;}
  if(o&&o.type==='attack'){if(o.target.dead||!canTarget(s,o.target)||!seenBy(u.team,o.target)||smokeBlocksFire(u,o.target,s)){u.order=o=null;u.target=null;}else u.target=o.target;}
  if(u.target&&(u.target.dead||!seenBy(u.team,u.target)||!canTarget(s,u.target)||smokeBlocksFire(u,u.target,s)))u.target=null;
  if(!u.target&&(!o||o.type==='amove'||o.type==='move')&&((u.scT=(u.scT||0)-dt)<=0||u.lastHit>G.t-dt*1.5)){u.scT=.2+(u.id%7)*.02;autoEngage(u,o,T);}
  if(u.defend&&!o){const D=u.defend;if(!u.target&&((u.dfT=(u.dfT||0)-dt)<=0)){u.dfT=.4+(u.id%5)*.03;_DEF_U.x=D.x;_DEF_U.y=D.y;_DEF_U.team=u.team;_DEF_U.s=u.s;const e=nearestEnemy(_DEF_U,D.r);if(e){u.target=e;u.guard={x:D.x,y:D.y};}}
    if(u.target){const dx=u.target.x-D.x,dy=u.target.y-D.y,mr=D.r+160;if(dx*dx+dy*dy>mr*mr)u.target=null;}if(!u.target&&(u.s.dom!=='air'||!(u.fw!==undefined?u.fw:isFW(u)))){const dx=u.x-D.x,dy=u.y-D.y;if(dx*dx+dy*dy>4900){navTo(u,D.x,D.y,dt,true);return;}}}
  if(unitBrain(u,dt,o))return;
  if(u.target){const t=u.target;
    if(!o&&u.st!==1&&u.guard){const gx=u.x-u.guard.x,gy=u.y-u.guard.y;if(gx*gx+gy*gy>176400){u.target=null;setMove(u,u.guard.x,u.guard.y,'move');return;}}
    /* AI ambush picket: fight only what is within its weapon range of its post; never chase, slip back into position */
    if(u.amb&&!o&&u.guard){const tx=t.x-u.guard.x,ty=t.y-u.guard.y,mr=rngOf(u)+50+t.r;if(tx*tx+ty*ty>mr*mr){u.target=null;const gx=u.x-u.guard.x,gy=u.y-u.guard.y;if(gx*gx+gy*gy>576)setMove(u,u.guard.x,u.guard.y,'move');return;}}
    const tx=t.x-u.x,ty=t.y-u.y,d=Math.sqrt(tx*tx+ty*ty)-t.r,R=rngOf(u),fw=u.fw!==undefined?u.fw:isFW(u);
    if(d>R&&u.st>=2&&!o){u.target=null;return;}/* Hold / Guerrilla: fire only at what is in range, never chase */
    if(u.st===3&&!o&&d>R*.6&&!(u.lastHit>G.t-1.5)){u.target=null;return;}/* Guerrilla never keeps a target beyond its close range (one set before the stance changed, or by an aid/AI path) unless it was just hit */
    if(d>R){if(o&&o.type==='move'){u.target=null;navTo(u,o.x,o.y,dt,true);return;}navTo(u,t.x,t.y,dt);return;}
    if(!(u._tur!==undefined?u._tur:(s.cls==='tank'||s.cls==='arty'||s.cls==='aa'||s.cls==='ship'||s.cls==='boat'))&&!fw)u.ang=Math.atan2(ty,tx);
    if(s.minr&&d<s.minr){if(s.dom!=='naval')stepTo(u,u.x*2-t.x,u.y*2-t.y,dt);return;}
    if(s.wpn==='boom'){explode(u.x,u.y,s.splash*uUpg(T,u,'splash'),s.dmg*dmgOut(u),u.team,'boom',null,u);u.dead=true;G.byId.delete(u.id);FXE('die',[u.id,u.x|0,u.y|0,KINDS.indexOf(u.kind),0,u.team]);return;}
    if(u.cd<=0&&!(u.kind==='fpvt'&&(u.dlk||0)>=12)&&!smokeBlocksFire(u,t,s)&&(fw||Math.abs(angDiff(u.tang,Math.atan2(ty,tx)))<.35)){fire(u,t,s.dmg*dmgOut(u),s.wpn,(s.splash||0)*uUpg(T,u,'splash'));u.cd=s.rof*rofMult(u);}
    if(fw){const orbR=Math.max(85,R*.72),dir=(u.id&1)?1:-1,oa=Math.atan2(u.y-t.y,u.x-t.x)+.55*dir;flyFW(u,t.x+Math.cos(oa)*orbR,t.y+Math.sin(oa)*orbR,dt,false);}return;}
  if(o&&(o.type==='move'||o.type==='amove')){const ox=o.x-u.x,oy=o.y-u.y,od=Math.sqrt(ox*ox+oy*oy),fw=u.fw!==undefined?u.fw:isFW(u),ft=u._foot!==undefined?u._foot:(MOVE[s.cls]||[4])[0]>=8;if(od<(fw?60:(ft?8:14))||(!fw&&od<40&&G.t-(u.mv||-9)>1.2)||(!fw&&stalled(u,o))){if(fw)u.lc={x:o.x,y:o.y};if(u.wq&&u.wq.length){const n=u.wq.shift();setMove(u,n.x,n.y,n.m);}else{u.order=null;u.guard=null;u.retreat=0;}}else navTo(u,o.x,o.y,dt,true);}
  else if(!o&&!u.target&&(u.fw!==undefined?u.fw:isFW(u)))loiter(u,dt);}
// Automatic engagement - units fight on their own when it makes tactical sense:
// - idle units engage enemies they can see and can actually hurt, and come to the aid of nearby friends under fire
// - they hold position (fire only at what is in range) instead of charging when heavily outnumbered
// - they ignore targets their weapons barely scratch (rifles vs tanks) unless nothing better is near
// - units on a plain move order keep moving, but turn and fight if ambushed while they clearly have the upper hand
//   (the move becomes an attack-move to the same spot, so they carry on afterwards)
const AE_N=[],AV_N=[];function hqCached(team){const C=G.hqC||(G.hqC={});const c=C[team];if(c&&G.t-c.t<1&&!(c.h&&c.h.dead))return c.h;vsLists();const B=G.vsB;let h=null;for(let i=0;i<B.length;i++){const e=B[i];if(e.team===team&&e.kind==='hq'&&!e.dead){h=e;break;}}if(c){c.t=G.t;c.h=h;}else C[team]={t:G.t,h};return h;}
function effOn(s,e){if(!s.wpn||isSmallArmsBounce(e,s.wpn))return 0;const ar=e.isB?'bld':(e.landed?'heavy':e.s.armor);return (VS[s.wpn]||{})[ar]||0;}
function friendsUnderFire(u){const an=nearbyN(u.x,u.y,320,AE_N),gt=G.t-2.5,ux=u.x,uy=u.y,utm=u.team;for(let i=0;i<an;i++){const o=AE_N[i];if(o.dead||o.isB||o===u||o.team!==utm||o.lastHit<=gt)continue;const dx=o.x-ux,dy=o.y-uy;if(dx*dx+dy*dy<102400)return true;}return false;}
function autoEngage(u,o,T){const s=u.s;if(s.noAttack||u.rout>G.t||u.retreat)return;if(u.amb&&!(T&&T.ai))u.amb=undefined;/* a player took back their side: no AI posts left */if(u.amb&&!o){const e=nearestEnemy(u,rngOf(u)+10);if(e){u.target=e;if(!u.guard)u.guard={x:u.x,y:u.y};}return;}/* lying in ambush: hold still, fire only at what is in range */if(u.stlT&&!(u.lastHit>G.t-1.5)&&!(o&&o.type==='amove'))return;const base=s.aggro*uUpg(T,u,'rng'),hit=u.lastHit>G.t-1.5,odds=u.odds||0;
  if(u.stance==='ambush'&&!o){const rg=rngOf(u),e=nearestEnemy(u,hit?rg:rg*.9);if(e)u.target=e;return;}if(u.stance==='push'&&o&&o.type==='move'){return;}if(u.st>=2&&!o){const rg=rngOf(u),e=nearestEnemy(u,u.st===3&&!hit?rg*.6:rg);if(e)u.target=e;return;}/* Hold: shoot what is in range. Guerrilla: hold fire until they are close (or we were hit), then fire */
  if(o&&o.type==='move'){if(o.hold||(u._veh!==undefined?u._veh:isVeh(s))&&u.hp<u.max*.3)return;
    // ambushed and clearly stronger: return fire at whoever is shooting
    if(hit&&odds<=.9){const e=nearestEnemy(u,rngOf(u));if(e&&effOn(s,e)>=.4)u.target=e;return;}
    // enemies in the unit's path: stop and shoot when it can hurt them and isn't outmatched - but not when it is
    // falling back toward its own base (a retreat), and never chase: once out of range the unit carries on moving
    if(odds>1.5)return;const hq=hqCached(u.team);if(hq){const hx=o.x-hq.x,hy=o.y-hq.y,ux=u.x-hq.x,uy=u.y-hq.y;if(Math.sqrt(hx*hx+hy*hy)<Math.sqrt(ux*ux+uy*uy)-200)return;}
    const e=nearestEnemy(u,rngOf(u)+10,null,.5);if(!e||e.isB)return;if((u._ms||massOf(u))>=10&&(e._ms||massOf(e))<2){const dx=e.x-u.x,dy=e.y-u.y;if(dx*dx+dy*dy<25600)return;}/* tanks just run infantry over */const ah=Math.atan2(o.y-u.y,o.x-u.x),ae=Math.atan2(e.y-u.y,e.x-u.x);
    if(Math.abs(angDiff(ah,ae))<1.05||hit)u.target=e;return;}
  const help=!o&&friendsUnderFire(u),R=base+(o||u.st===1?60:0)+(help?160:0);let e=nearestEnemy(u,R);if(!e)return;
  if(effOn(s,e)<.35&&!(e.isB&&s.wpn!=='gun')){const alt=nearestEnemy(u,R,null,.35);if(alt)e=alt;else if(!hit&&!(o&&o.type==='amove')){const dx=e.x-u.x,dy=e.y-u.y,mr=rngOf(u)+10+(e.r||0);if(dx*dx+dy*dy>mr*mr)return;}}
  // (a weak match is still fought on attack-move, or when it is already within range - patrol boats duel, riflemen
  // shoot at a technical driving past - but idle units do not charge armour they can barely scratch)
  if(!o&&u.st!==1&&odds>2.6){const dx=e.x-u.x,dy=e.y-u.y,mr=rngOf(u)+10+(e.r||0);if(dx*dx+dy*dy>mr*mr)return;} // outnumbered: hold and fire, don't charge
  u.target=e;if(!o&&!u.guard)u.guard={x:u.x,y:u.y};}
// Unit intelligence (applies whenever the player hasn't given a direct move order):
// - re-picks the best target every second (switches to a much better one in range)
// - dodges incoming artillery and missile strikes
// - badly damaged units pull back out of the fight toward home
// - infantry under fire automatically seek nearby terrain, rubble, or building cover (CoH tactics)
// - units that outrange their target keep their distance (kiting)
// - vehicles turn their thick front armour toward whoever is shooting at them
// hard AI: focus fire - the usual smart pick (weapon vs armour, threats, damaged first), tie-broken toward what squad-mates already shoot
// (it used to pick whatever had the least health left, even a tank its rifles couldn't hurt: Hard lost to Normal 39/61)
function weakestEnemy(u,R){const e=nearestEnemy(u,R,null,0,1);if(e&&!e.isB)e._fc=G.t;return e;}
function unitBrain(u,dt,o){const s=u.s;if(o&&o.type==='move'&&!o.auto)return false;u.bt=(u.bt||0)-dt;
  if(u.bt<=0){u.bt=.9+simRand()*.3;
    if(s.dom!=='air'&&G.strikes.length){const S=G.strikes;for(let i=0;i<S.length;i++){const st=S[i];if(st.kind==='resdrone'||st.t<.4||st.team===u.team||ally(st.team,u.team))continue;const dx=u.x-st.x,dy=u.y-st.y,rr=st.r+26;if(dx*dx+dy*dy<rr*rr){const dd=Math.sqrt(dx*dx+dy*dy),a=Math.atan2(dy,dx)||simRand()*6.28,k=st.r+60-dd;setMove(u,u.x+Math.cos(a)*k,u.y+Math.sin(a)*k,'move');u.order.auto=1;return true;}}}
    const T0=G.teams[u.team],RAI=T0.ai,RD=RAI?DIFF[RAI.d??1].retreat:1,veh=u._veh!==undefined?u._veh:isVeh(s),inf=u._inf!==undefined?u._inf:isInf(s),RH=RD>2?(veh?.5:.38):RD>1?(veh?.4:.3):.25;
    if(u.hp<u.max*RH&&!u.rt&&s.dom!=='air'&&G.t-u.lastHit<3&&u.target&&!(RAI&&!RD)&&(T0._ms||(T0._ms=msOf(T0.fac))).rout!==0){/* Zealous (rout:0) never pull back - Abdullah 2026-11-07 22:5x */vsLists();const B=G.vsB,amp=G.map.amphib,ux=u.x,uy=u.y,utm=u.team;
      if(RAI&&u.kind!=='harv'&&u.kind!=='dozer'&&T0.tun.length<tunCap(utm)){let tn=null,tbd=562500;for(let i=0;i<B.length;i++){const b=B[i];if(b.dead||b.team!==utm||b.kind!=='tunnel'||b.built<1)continue;const dx=b.x-ux,dy=b.y-uy,d2=dx*dx+dy*dy;if(d2<tbd&&(!amp||aiSameLand(ux,uy,b.x,b.y))){tbd=d2;tn=b;}}if(tn){if(hasSmoke(u))popSmoke(u);u.rt=G.t;u.order={type:'enter',target:tn,auto:1};u.target=null;u.path=null;return true;}}
      let home=null,hbd=1e18;for(let i=0;i<B.length;i++){const b=B[i];if(b.dead||b.team!==utm)continue;const dx=b.x-ux,dy=b.y-uy,d2=dx*dx+dy*dy;if(d2<hbd&&(!amp||s.dom!=='ground'||aiSameLand(ux,uy,b.x,b.y))){hbd=d2;home=b;}}if(home&&hbd>67600){if(RAI&&hasSmoke(u))popSmoke(u);u.rt=G.t;const hd=Math.sqrt(hbd),a=Math.atan2(home.y-uy,home.x-ux),k=RD>1?Math.min(480,hd-200):260;setMove(u,ux+Math.cos(a)*k,uy+Math.sin(a)*k,'move');u.order.auto=1;if(RAI)aiStat(RAI,'retreat');log(utm,`${s.name} is badly damaged and pulling back.`);return true;}}
    if(u.rt&&G.t-u.rt>12)u.rt=0;
    const isAm=!!(o&&o.type==='amove'&&!o.nv&&((u.target&&!u.target.dead&&((u.target.x-u.x)**2+(u.target.y-u.y)**2)<=(rngOf(u)+15+u.target.r)**2)||(u.supp||0)>.35));
    const HR=!!(G.rubN&&inf&&(!o||isAm)&&!rubAt(u.x,u.y)),RO=HR&&coverAt(u.x,u.y);
    const underF=G.t-u.lastHit<2.2||(u.supp||0)>.30;
    if(inf&&!s.noAttack&&(!o||isAm)&&!u.retreat&&!(u.rout>G.t)&&!u.amb&&underF&&(!coverAt(u.x,u.y)||HR)&&G.cover&&G.t-(u.cvT||-9)>(isAm?7.5:u.st===3?3:5.5)){
      u.cvT=G.t;let bx=0,by=0,hasBest=false,bd=1e9;const cx=Math.floor(u.x/CELL),cy=Math.floor(u.y/CELL),limD=isAm?105:140;
      const ox0=isAm?o.x-u.x:0,oy0=isAm?o.y-u.y:0,ol0=isAm?Math.sqrt(ox0*ox0+oy0*oy0):0;
      for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const X=cx+i,Y=cy+j;if(X<0||Y<0||X>=GW||Y>=GH)continue;const ci=Y*GW+X;const rb=HR&&G.rub&&G.rub[ci];if(!rb&&!G.cover[ci])continue;if(RO&&!rb)continue;const x=X*CELL+CELL/2,y=Y*CELL+CELL/2;if(!passXY('ground',x,y)||(!rb&&!coverAt(x,y)))continue;const dx=x-u.x,dy=y-u.y,d0=Math.sqrt(dx*dx+dy*dy),d=d0*(rb?.6:1);if(d>=bd||d>=limD)continue;if(isAm&&ol0>1e-3&&dx*ox0+dy*oy0<-.25*ol0*d0)continue;bd=d;bx=x;by=y;hasBest=true;}
      if(!RO){const cn=nearbyN(u.x,u.y,230,CV_U);for(let i=0;i<cn;i++){const b=CV_U[i];if(!b.isB||b.dead||(b.team>=0&&!ally(b.team,u.team)))continue;const a=Math.atan2(u.y-b.y,u.x-b.x),r=b.size/2+20,x=b.x+Math.cos(a)*r,y=b.y+Math.sin(a)*r;const dx=x-u.x,dy=y-u.y,d2=dx*dx+dy*dy;if(d2<limD*limD){const d=Math.sqrt(d2);if(d<bd&&(!isAm||ol0<=1e-3||dx*ox0+dy*oy0>=-.25*ol0*d)&&passXY('ground',x,y)&&coverAt(x,y)){bd=d;bx=x;by=y;hasBest=true;}}}}
      if(hasBest&&isAm){const rx=o.x,ry=o.y;setMove(u,bx,by,'move');u.order.auto=1;u.cvRx=rx;u.cvRy=ry;if(RAI)aiStat(RAI,'cover');return true;}
      if(hasBest){setMove(u,bx,by,'move');u.order.auto=1;if(!u.defend)u.guard={x:bx,y:by};return true;}}
    if(u.cvRx!=null&&!o&&!u.target&&(u.supp||0)<.25&&G.t-u.cvT>3){const rx=u.cvRx,ry=u.cvRy;u.cvRx=u.cvRy=undefined;setMove(u,rx,ry,'amove');return true;}
    if(u.target&&(!o||o.type==='amove')){const b=RAI&&DIFF[RAI.d??1].focus?weakestEnemy(u,rngOf(u)+20):nearestEnemy(u,rngOf(u)+20);if(b&&b!==u.target)u.target=b;}}
  const t=u.target;if(!t||t.dead)return false;const tx=t.x-u.x,ty=t.y-u.y,d=Math.sqrt(tx*tx+ty*ty)-t.r,R=rngOf(u);
  if(!t.isB&&t.s&&t.s.rng&&s.dom==='ground'&&!s.minr&&R>t.s.rng*1.3&&d<Math.min(R*.6,t.s.rng+30)&&canTarget(t.s,u)){const a=Math.atan2(-ty,-tx);stepTo(u,u.x+Math.cos(a)*60,u.y+Math.sin(a)*60,dt);if(u.cd<=0&&!(u.kind==='fpvt'&&(u.dlk||0)>=12)&&!smokeBlocksFire(u,t,s)&&Math.abs(angDiff(u.tang,Math.atan2(ty,tx)))<.35){fire(u,t,s.dmg*dmgOut(u),s.wpn,s.splash||0);u.cd=s.rof*rofMult(u);}return true;}
  if(((u._veh!==undefined?u._veh:isVeh(s))||s.dom==='naval')&&d<=R&&G.t-(u.mv||-9)>.4){const want=Math.atan2(ty,tx),M=u._vm||MOVE[s.cls]||[2,40];const e=angDiff(u.hd??u.ang,want);if(Math.abs(e)>.35){u.hd=(u.hd??u.ang)+Math.max(-M[0]*.5*dt,Math.min(M[0]*.5*dt,e));u.ang=u.hd;}}
  return false;}
function angDiff(a,b){return((b-a+Math.PI*3)%(Math.PI*2))-Math.PI;}
const _HV_D=[];
function updHarv(u,dt){const T=G.teams[u.team];
  if(u.order){const dx=u.order.x-u.x,dy=u.order.y-u.y;if(dx*dx+dy*dy<100)u.order=null;else{navTo(u,u.order.x,u.order.y,dt);return;}}
  if(u.state==='ret'){let best=u.drop&&!u.drop.dead&&G.t<(u.dropT||0)?u.drop:null;if(!best){let bd2=1e18;vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const e=B[i];if(!e.dead&&e.team===u.team&&(e.kind==='hq'||e.kind==='depot')&&e.built>=1){const d2=dist2(e,u);if(d2<bd2){bd2=d2;best=e;}}}u.drop=best;u.dropT=G.t+1.5;}
    if(!best)return;if(Math.hypot(Math.max(0,Math.abs(best.x-u.x)-best.size/2),Math.max(0,Math.abs(best.y-u.y)-best.size/2))<26){/* unload by distance to the building's EDGE (it is square): a truck that reached a corner used to stay 'returning' forever (mapfix2) */const cut=lgDepCut(best),g=Math.round(u.cargo*(T.ai?T.ai.inc:1)*(G.bs||1)*incMul(T)*(cut?.6:1)),s=stOf(T);s.sc=(s.sc|0)+g;T.credits+=g;if(g>0)FXE('txt',[best.x|0,best.y|0,(cut?'SUPPLY CUT +$':'+$')+g,u.team,-3],u.team);u.cargo=0;u.state='go';}else if(bldEdgeD(best,u)<62&&los('ground',u.x,u.y,best.x,best.y))stepTo(u,best.x,best.y,dt,false);else{let ax,ay;if(u._apB===best.id&&u._apBv===(G.boccV|0)&&G.t<(u._apT||0)){ax=u._apX;ay=u._apY;}else{const ap=bldApproach(u,best);ax=ap[0];ay=ap[1];u._apB=best.id;u._apBv=G.boccV|0;u._apT=G.t+.4;u._apX=ax;u._apY=ay;}navTo(u,ax,ay,dt);}return;}
  if(!u.field||u.field.amt<=0){if(G.t<(u.fldT||0))return;u.fldT=G.t+1.5;vsLists();const B=G.vsB;let dn=0;for(let i=0;i<B.length;i++){const e=B[i];if(!e.dead&&e.team===u.team&&(e.kind==='hq'||e.kind==='depot')&&e.built>=1)_HV_D[dn++]=e;}let best=null,bd=1e9;const gr=regions('ground'),rg=gr[Math.floor(u.y/CELL)*GW+Math.floor(u.x/CELL)];let bdd=0;const F=G.fields;for(let i=0;i<F.length;i++){const f=F[i];if(f.amt<=0)continue;{const fr=gr[Math.floor(f.y/CELL)*GW+Math.floor(f.x/CELL)];if(rg&&fr&&fr!==rg)continue;}/* never a field this truck can't drive to */let dd2=1e18;for(let j=0;j<dn;j++){const dx=_HV_D[j].x-f.x,dy=_HV_D[j].y-f.y,d2=dx*dx+dy*dy;if(d2<dd2)dd2=d2;}const dd=dn?Math.sqrt(dd2):1e9;let foe=0;if(T.ai){const hn=nearbyN(f.x,f.y,700,HV_N);for(let j=0;j<hn;j++){const b=HV_N[j];if(b.isB&&!b.dead&&b.team>=0&&!ally(b.team,u.team)){foe=1500;break;}}}/* AI trucks keep out of enemy bases while any other field is left */const d=Math.sqrt(dist2(f,u))*.6+(dn?dd:0)+(los('ground',u.x,u.y,f.x,f.y)?0:900)+foe;if(d<bd){bd=d;best=f;bdd=dd;}}u.field=best;if(!best)return;if(T.ai&&bdd>900&&bdd<1e9)T.ai.depF=best;}
  const f=u.field;if(u.state==='go'){const fr=f.r+6;if(dist2(f,u)<fr*fr){u.state='gather';u.gt=0;}else navTo(u,f.x,f.y,dt);}
  else if(u.state==='gather'){u.gt+=dt;if(u.gt>=3){const take=Math.min(Math.round((typeof asymHarvLoad==='function'?asymHarvLoad(T,160):160)*upgT(T,'harv')*(T.F.mods.harv||1)),f.amt);f.amt-=take;u.cargo=take;u.state='ret';}}}
function updHacker(u,dt){const T=G.teams[u.team],o=u.order;u.hacking=false;
  if(o&&o.type==='hack'){const t=o.target;if(t.dead||!seenBy(u.team,t)){u.order=null;return;}const dx=t.x-u.x,dy=t.y-u.y,mr=u.s.rng+t.r;
    if(dx*dx+dy*dy>mr*mr){navTo(u,t.x,t.y,dt);u.hk=0;return;}u.ang=Math.atan2(dy,dx);u.hk=(u.hk||0)+dt;u.hacking=true;u.lastFire=G.t;
    if(u.hk>=4){koSet(t,20,'hack');u.order=null;u.hk=0;log(u.team,`${t.s.name} disabled for 20 seconds.`,'g');log(t.team,`Warning: your ${t.s.name} has been hacked!`,'w');FXE('hack',[t.x|0,t.y|0]);}return;}
  if(o&&o.type==='move'){const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy<100||stalled(u,o))u.order=null;else{navTo(u,o.x,o.y,dt);u.still=0;return;}}
  u.still=(u.still||0)+dt;if(u.still>2){u.hacking=true;u.inc=(u.inc||0)+dt;if(u.inc>=1.5){u.inc=0;T.credits+=6;}}}
function updDemo(u,dt){const o=u.order,t=o.target;if(t.dead){u.order=null;u.planting=false;return;}const dx=t.x-u.x,dy=t.y-u.y,mr=u.r+22+t.size/2;
  // close enough to plant once at the wall (buildings push units out to about their edge + the unit's own radius)
  if(dx*dx+dy*dy>mr*mr){navTo(u,t.x,t.y,dt);u.pt=0;u.planting=false;return;}u.planting=true;u.pt=(u.pt||0)+dt;if(u.pt>=2){t.charge={t:6,team:u.team,src:u};u.order=null;u.planting=false;log(u.team,'Charges planted. Detonation in 6 seconds.','g');log(t.team,`Warning: explosives planted on your ${t.s.name}!`,'w');}}
const _ST_N=[];
function _teamPads(team){if(G._afT!==G.upN){G._afT=G.upN;const A=G._af||(G._af=[]);for(let i=0;i<G.teams.length;i++){if(!A[i])A[i]=[];else A[i].length=0;}for(let i=0;i<G.ents.length;i++){const b=G.ents[i];if(b.isB&&b.kind==='airfield'&&b.built>=1&&!b.dead&&A[b.team])A[b.team].push(b);}}return G._af[team]||SEP_E;}
function updJet(u,dt){const s=u.s,wx=wxNow();if(wx.air===0&&u.state==='park'){if(u.order&&!u.wxw){u.wxw=1;log(u.team,'Jets are grounded until the storm passes.','w');}return;}u.wxw=0;const pads=_teamPads(u.team),T=G.teams[u.team],rtNeed=(T&&T.upg&&T.upg.lgm)?2.8:4;
  let home=null,hd=1e18;for(let i=0;i<pads.length;i++){const b=pads[i],dx=b.x-u.x,dy=b.y-u.y,d2=dx*dx+dy*dy;if(d2<hd){hd=d2;home=b;}}
  if(u.state!=='park'&&u.landed===false&&u.toT==null)u.toT=G.t;
  if(u.state==='park'){u.toT=null;if(!home){u.state='fly';u.landed=false;}else{const p=padPos(home,u);u.x=p.x;u.y=p.y;if(u.ammo<s.ammo){u.rt=(u.rt||0)+dt;if(u.rt>=rtNeed){u.ammo=s.ammo;u.rt=0;}}if(u.ammo<=0)return;if(!u.order&&u.airPat&&wx.air!==0)u.order={type:'airpat',x:u.airPat.x,y:u.airPat.y};if(!u.order)return;u.state='fly';u.landed=false;u.toT=G.t;u.ang=u.va=u.tang=-1.57;}}
  let o=u.order,goal=null;if(wx.air===0&&o&&o.type==='airpat'){u.target=null;o=u.order=null;}
  if(o&&o.type==='attack'){if(o.target.dead||!seenBy(u.team,o.target)||!canTarget(s,o.target)){u.order=o=null;u.target=null;}else{u.target=o.target;goal=o.target;}}
  else if(o&&o.type==='airpat'&&u.ammo>0){const P=u.airPat||(u.airPat={x:o.x,y:o.y,r:AIRPAT_R,a:((u.id*1.7)%6.2832)});
    if(u.target){const px=u.target.x-P.x,py=u.target.y-P.y,pr=P.r+240;if(u.target.dead||u.target.isB||ally(u.team,u.target.team)||!(u.target.s&&u.target.s.dom==='air')||u.target.landed||!seenBy(u.team,u.target)||px*px+py*py>pr*pr)u.target=null;}
    if(!u.target){let bd2=1e18,best=null;const nn=nearbyN(P.x,P.y,P.r+180,NB);for(let i=0;i<nn;i++){const e=NB[i];if(e.dead||e.isB||e.aband||ally(u.team,e.team)||!(e.s&&e.s.dom==='air')||e.landed||!seenBy(u.team,e))continue;const dx=e.x-u.x,dy=e.y-u.y,d2=dx*dx+dy*dy;if(d2<bd2){bd2=d2;best=e;}}u.target=best;}
    P.a=(P.a||0)+dt*.62;goal=u.target||{x:P.x+Math.cos(P.a)*220,y:P.y+Math.sin(P.a)*220};}
  else if(o&&(o.type==='move'||o.type==='amove')){if(o.type==='amove'&&!u.target&&u.ammo>0){const e=nearestEnemy(u,s.aggro);if(e)u.target=e;}
    if(u.target&&(u.target.dead||!seenBy(u.team,u.target)))u.target=null;goal=u.target||o;if(!u.target){const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy<4900){o.hold=(o.hold||0)+dt;if(o.hold>8){u.order=null;}}}}
  if(u.ammo<=0||!o){u.target=null;if(home){const p=padPos(home,u);goal=p;const dx=p.x-u.x,dy=p.y-u.y;if(dx*dx+dy*dy<1024){u.state='park';u.landed=true;u.order=null;u.ang=u.va=-1.57;return;}}else goal={x:u.x+Math.cos(u.ang+.6)*80,y:u.y+Math.sin(u.ang+.6)*80};}
  const tk=u.toT!=null?G.t-u.toT:9,rolling=tk<.75,gx=goal.x-u.x,gy=goal.y-u.y,want=Math.atan2(gy,gx),df=angDiff(u.ang,want),turnR=rolling?.45:2.6;
  u.ang+=Math.max(-turnR*dt,Math.min(turnR*dt,df));u.va=u.ang;u.tang=u.ang;
  const gd=Math.sqrt(gx*gx+gy*gy),landing=(!o||u.ammo<=0)&&home,near=landing&&gd<220;
  u.ld=landing?Math.max(0,Math.min(1,gd/420)):1;
  const thr=u.toT!=null?(rolling?.22+.78*(tk/.75):Math.min(1,.55+(tk-.75)/1.8)):1;
  const sp=s.spd*upgK(T,u.kind,'spd')*(near?.42+.35*(gd/220):1)*thr;u.v=sp;u.x+=Math.cos(u.ang)*sp*dt;u.y+=Math.sin(u.ang)*sp*dt;u.x=Math.max(-100,Math.min(MAPW+100,u.x));u.y=Math.max(-100,Math.min(MAPH+100,u.y));
  if(u.target&&u.ammo>0&&u.cd<=0){const tx=u.target.x-u.x,ty=u.target.y-u.y,d=Math.sqrt(tx*tx+ty*ty)-u.target.r,airT=!u.target.isB&&u.target.s&&u.target.s.dom==='air';
    if(o&&o.type==='airpat'&&airT){if(d<Math.max(rngOf(u)*1.15,290)&&Math.abs(angDiff(u.ang,Math.atan2(ty,tx)))<.65){fire(u,u.target,165*dmgOut(u),'missile',0);u.ammo--;u.cd=s.rof*rofMult(u);if(u.ammo<=0){u.order=null;u.target=null;}}}
    else if(d<rngOf(u)&&Math.abs(angDiff(u.ang,Math.atan2(ty,tx)))<.5){fire(u,u.target,s.dmg*dmgOut(u),'bomb',s.splash);u.ammo--;u.cd=s.rof*rofMult(u);if(u.ammo<=0)u.order=null;}}}
function updBld(b,dt){if(b.kind==='garrison')return updGarrison(b,dt);if(G.teams[b.team].dummy&&!G.teams[b.team].fight&&b.built>=1)return;if(b.built<1){const wk=bldWorkers(b);b.stall=wk<1;if(b.stall)return;const bk=(G.sandbox&&b.team===0?6:1)*(1+.35*(Math.min(wk,4)-1));b.built=Math.min(1,b.built+bk*dt/b.s.time);b.hp=Math.min(b.max,b.hp+bk*b.max*.9*dt/b.s.time);if(b.built>=1){G.supBv=(G.supBv|0)+1;{const s=stOf(G.teams[b.team]);s.bb=(s.bb|0)+1;}(b.team===ME&&!G.teams[b.team].ai?log(b.team,'','ann:complete'):0,log(b.team,`${b.s.name} complete.`,'g',b.x,b.y));log(b.team,'Building ready.','v7');}return;}
  if(b.charge){b.charge.t-=dt;if(b.charge.t<=0){const c=b.charge;b.charge=null;applyDmg(b,3000,'demo',c.team,c.src);FXE('boom',[b.x|0,b.y|0,b.size*.5,1]);}}
  if(b.kind==='bunker'){if(b.gar&&b.gar.length){const gar=b.gar;for(let i=0;i<gar.length;i++){const u=gar[i];u.x=b.x;u.y=b.y;u.cd-=dt;u.hp=Math.min(u.max,u.hp+2*dt);u.fear=Math.max(0,(u.fear||0)-dt*.1);const R=rngOf(u)*1.2;let t=u.target;if(t){const dx=t.x-b.x,dy=t.y-b.y,mr=R+t.r;if(t.dead||dx*dx+dy*dy>mr*mr||!seenBy(b.team,t)||!canTarget(u.s,t)||smokeBlocksFire(u,t,u.s))t=null;}if(!t&&((u.scT=(u.scT||0)-dt)<=0||b.lastHit>G.t-dt*1.5)){u.scT=.25+(u.id%5)*.03;_DEF_U.x=b.x;_DEF_U.y=b.y;_DEF_U.team=u.team;_DEF_U.s=u.s;t=nearestEnemy(_DEF_U,R);u.target=t;}if(t&&u.cd<=0&&!smokeBlocksFire(u,t,u.s)){fire(u,t,u.s.dmg*dmgOut(u),u.s.wpn,(u.s.splash||0)*upgK(G.teams[u.team],u.kind,'splash'));u.cd=u.s.rof*rofMult(u);b.lastFire=G.t;}}}return;}
  if(b.dis>G.t)return;
  if(b.kind!=='turret'&&b.kind!=='sam'&&b.kind!=='coast'&&!isTun(b)&&!isPost(b))return;b.cd-=dt;const t=b.target;
  if(t){const dx=t.x-b.x,dy=t.y-b.y,mr=rngOf(b)+t.r;if(t.dead||dx*dx+dy*dy>mr*mr||!seenBy(b.team,t)||!canTarget(b.s,t)||smokeBlocksFire(b,t,b.s))b.target=null;}
  if(!b.target&&((b.scT=(b.scT||0)-dt)<=0||b.lastHit>G.t-dt*1.5)){b.scT=.2+(b.id%7)*.02;b.target=nearestEnemy(b,rngOf(b));}
  if(b.target){b.ang=Math.atan2(b.target.y-b.y,b.target.x-b.x);if(b.cd<=0&&!smokeBlocksFire(b,b.target,b.s)){fire(b,b.target,b.s.dmg,b.s.wpn,0);b.cd=b.s.rof/(b.gar&&b.gar.length&&isPost(b)?1+.3*b.gar.length:1);}}}   /* L2: each soldier inside a Hidden Firing Post speeds its fire by 30% */
// Flares and chaff: jets and helicopters pop decoys at an incoming SAM missile. Each decoy charge makes it miss about half the time
// (heat-seekers are fooled by flares, radar missiles by chaff). Charges refill while the aircraft sits landed at its airfield.
function flareDecoy(p){const t=p.tgt;if(p.wpn!=='missile'||t.isB||!t.s||t.landed||(t.s.cls!=='heli'&&t.s.cls!=='jet'))return false;
  if(p.iads){FXE('txt',[t.x|0,t.y|0,'IADS LOCK',p.team,t.team]);return false;}
  if(t.fl===undefined)t.fl=FL_MAX;if(t.fl<=0||simRand()>=.5)return false;t.fl--;FXE('chf',[t.x|0,t.y|0,(t.s.alt==='high'?110:55)|0,t.s.cls==='jet'?1:0]);
  if(t.fl===0)FXE('txt',[t.x|0,t.y|0,'OUT OF DECOYS',t.team,-1]);return true;}
function updProj(dt){const L=G.proj;let w=0;for(let i=0;i<L.length;i++){const p=L[i];if(p.wpn!=='shell'&&p.wpn!=='bomb'&&!p.jm&&p.tgt&&!p.tgt.dead){p.tx=p.tgt.x;p.ty=p.tgt.y;}
  else if(p.iads&&p.wpn==='missile'&&!p.jm&&(!p.tgt||p.tgt.dead)){let nb=null,bd=78400;const ln=G.hash?nearbyN(p.x,p.y,280,_ST_N):G.ents.length,list=G.hash?_ST_N:G.ents;for(let j=0;j<ln;j++){const e=list[j];if(e.dead||e.isB||!e.s||e.s.dom!=='air'||e.landed||ally(e.team,p.team))continue;if(e.low&&(!p.src||!p.src.s||(p.src.s.aa>=2&&p.src.s.wpn==='missile')))continue;const dx=e.x-p.x,dy=e.y-p.y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;nb=e;}}if(nb){p.tgt=nb;p.tx=nb.x;p.ty=nb.y;if(!p._retried){p._retried=1;FXE('txt',[p.x|0,p.y|0,'RETARGET',p.team,-3]);}}}
  const dx=p.tx-p.x,dy=p.ty-p.y,st=p.spd*dt,rem=Math.sqrt(dx*dx+dy*dy);p.p+=st;
  const canIc=p.rocket||(p.wpn==='shell'&&p.splash>=40);
  if(canIc&&!p.icChk&&p.p>=p.len*.55&&rem>st*1.5){p.icChk=1;
    let nb=null,bd=1e9,bestCd=0,bestHitP=0;
    const ln=G.hash?nearbyN(p.x,p.y,380,_ST_N):G.ents.length,list=G.hash?_ST_N:G.ents;
    for(let j=0;j<ln;j++){const e=list[j];if(e.dead||ally(e.team,p.team)||e.dis>G.t||e.icCd>G.t)continue;
      let r=0,cd=0,hp=0;
      if(e.kind==='idome'&&!e.isB&&e.team>=0){r=280*(e.nwT>G.t?1.35:e.cbrLink>G.t?1.15:1);cd=.55;hp=.78;}
      else if(!e.isB&&e.team>=0&&e.s&&e.s.cls==='aa'&&e.s.wpn==='flak'&&e.s.aa>=2){r=210;cd=1.35;hp=.58;}
      else if(e.kind==='ship'&&!e.isB&&e.team>=0&&e.s&&e.s.door){r=220;cd=1.10;hp=.62;}
      else if(e.isB&&e.kind==='sam'&&e.built>=1){r=260*(e.cbrLink>G.t?1.15:1);cd=1.60;hp=.50;}
      if(!r)continue;
      const ex=e.x-p.x,ey=e.y-p.y,d2=ex*ex+ey*ey;
      if(d2<r*r){const d=Math.sqrt(d2);if(d<bd){bd=d;nb=e;bestCd=cd;bestHitP=hp;}}}
    if(nb){nb.icCd=G.t+bestCd;const gh=typeof groundH==='function'?groundH:()=>0;const rh=Math.round(gh(p.x,p.y)+26+Math.sin(Math.min(1,p.p/p.len)*Math.PI)*p.len*.22);
      FXE('tr',[nb.x|0,nb.y|0,Math.round(gh(nb.x,nb.y)+(nb.isB?16:10)),p.x|0,p.y|0,rh,1]);
      if(simRand()<(p.rocket?bestHitP:bestHitP*.55)){p.done=true;p.tgt=null;p.src=null;p.wp=0;p.iads=0;p._retried=0;if(_PRJPOOL.length<2048)_PRJPOOL.push(p);FXE('boom',[p.x|0,p.y|0,8,0,Math.max(20,rh-gh(p.x,p.y))|0]);FXE('txt',[p.x|0,p.y|0,'INTERCEPT!',nb.team,p.team]);continue;}}
    if(typeof teCramIntercept==='function'&&teCramIntercept(p)){p.done=true;p.tgt=null;p.src=null;p.wp=0;p.iads=0;p._retried=0;if(_PRJPOOL.length<2048)_PRJPOOL.push(p);continue;}}
  if(rem<=st){p.done=true;const src=p.src&&!p.src.dead?p.src:null;if(p.wp){(G.wpZones=G.wpZones||[]).push({team:p.team,x:p.tx,y:p.ty,r:WP_R,t:G.t+WP_DUR,dps:16});(G.smokes=G.smokes||[]).push({team:p.team,x:p.tx,y:p.ty,r:WP_R*.85,t:G.t+WP_DUR});FXE('wp',[p.tx|0,p.ty|0,WP_R,WP_DUR]);FXE('smoke',[p.tx|0,p.ty|0,WP_R*.85|0],p.team);log(p.team,'White Phosphorus shell impacted: suppressing enemy forces.','g');}if(p.splash)explode(p.tx,p.ty,p.splash,p.dmg,p.team,p.wpn,null,src);else if(p.jm){FXE('boom',[p.tx|0,p.ty|0,7,0]);}else if(p.tgt&&!p.tgt.dead&&flareDecoy(p)){}else if(p.tgt&&!p.tgt.dead){applyDmg(p.tgt,p.dmg,p.wpn,p.team,src);FXE('boom',[p.tx|0,p.ty|0,p.wpn==='at'||p.wpn==='missile'?9:7,0]);}
    p.tgt=null;p.src=null;p.wp=0;p.iads=0;p._retried=0;if(_PRJPOOL.length<2048)_PRJPOOL.push(p);}
  else{const inv=st/rem;p.x+=dx*inv;p.y+=dy*inv;L[w++]=p;}}L.length=w;}
/* Conquest missile rules: no strike before minute 8, each launch costs money, ~5 min recharge (charge fills at half speed), one salvo can take
   at most 40% of any building's max HP, missile-defence batteries (SAM sites) intercept part of a salvo, strikes near a town raise its unrest. */
const MD_P=.28,MD_R=520;
/* Battle superweapon announcements (Generals style): everybody is told when a Strike Center comes online (with the ~6 minute timer) and again when it is ready to fire. The on-screen countdown banner is view-only (06-view swBanner). */
function swTick(T){if(T.reb||T.dummy||T.out)return;const nm=T.F.name,lg=(m,k)=>{for(const O of G.teams)if(!O.reb&&!O.dummy)log(O.id,m,O.id===T.id||ally(O.id,T.id)?'g':k||'r:msl');};
  if(T._upl&&!T._swA){T._swA=1;if(T.charge<T.sup.charge)lg(`${nm} Strike Center is online: ${T.sup.name} in ${Math.round((T.sup.charge-T.charge)/60*10)/10} min. Destroy it!`,'r:msl');}
  else if(!T._upl&&T._swA){T._swA=0;T._swR=0;lg(`${nm} Strike Center destroyed.`,'g');}
  if(T._upl&&T.charge>=T.sup.charge&&!T._swR){T._swR=1;lg(`${nm} ${T.sup.name} is READY to fire!`,'r:msl');}else if(T.charge<T.sup.charge)T._swR=0;}
function strikeAirPos(s){
  const u=Math.max(.1,Math.min(.95,1-s.t/Math.max(.5,s.ft||2.8))),sx=s.sx??s.x,sy=s.sy??s.y,gh=(x,y)=>typeof groundH==='function'?groundH(x,y):0;
  let mx,my,mh;
  if(s.sub){mx=sx+(s.x-sx)*u;my=sy+(s.y-sy)*u;mh=Math.max(90,(s.sh||220)*(1-u)+gh(mx,my)*u);}
  else if(s.cruise){mx=sx+(s.x-sx)*u;my=sy+(s.y-sy)*u;const A=Math.min(120,36+Math.hypot(s.x-sx,s.y-sy)*.014);mh=Math.max(90,gh(mx,my)+A*4*u*(1-u)*Math.sqrt(1-u)+30);}
  else{const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2,pk=Math.max(380,Math.min(1100,Math.hypot(s.x-sx,s.y-sy)*.4));mx=sx+(s.x-sx)*e;my=sy+(s.y-sy)*e;mh=Math.max(95,gh(mx,my)+pk*4*u*(1-u));}
  return [mx,my,mh];}
function launch(team,x,y,x2,y2){const T=G.teams[team];if(!working(team,'uplink'))return false;
  const up=G.ents.find(e=>e.team===team&&e.kind==='uplink'&&!e.dead&&e.built>=1&&!(e.dis>G.t));
  const fac=(up&&up.ofac&&FACTIONS[up.ofac])?up.ofac:T.fac,S=up&&up.ofac?swSup(up.ofac):T.sup;
  if(T.charge<T.sup.charge)return false;
  const sid=G.nextSid=(G.nextSid||0)+1,hvy=S.n<=2?1:0,sty=(UPLINK[fac]||[])[1],arc=up&&sty&&sty!=='air';
  const swk=typeof swKindOf==='function'?swKindOf(fac):'';
  const ft=swk==='eur'||S.hyp?1.9:(sty==='vls'?2.6:3.0);
  if(swk==='wst'){
    const a0=baseFacing(team)+Math.PI;let ex,ey;
    if(x2==null||y2==null||Math.hypot(x2-x,y2-y)<20){ex=Math.max(40,Math.min(MAPW-40,x+Math.cos(a0)*360));ey=Math.max(40,Math.min(MAPH-40,y+Math.sin(a0)*360));}
    else{const dd=Math.hypot(x2-x,y2-y),cl=Math.min(420,dd);ex=Math.max(40,Math.min(MAPW-40,x+(x2-x)/dd*cl));ey=Math.max(40,Math.min(MAPH-40,y+(y2-y)/dd*cl));}
    for(let i=0;i<7;i++){const f=i/6,bx=x+(ex-x)*f,by=y+(ey-y)*f,t=1.6+i*.42,mid=G.nextMid=(G.nextMid||0)+1;
      G.strikes.push({x:bx,y:by,t,ft:t,r:78,dmg:Math.round(S.dmg*.42),team,kind:'sup',sid,hvy:0,beam:1,mid});}
    FXE('dbeam',[x|0,y|0,ex|0,ey|0,team]);FXE('strike',[x|0,y|0,1.6,90,1,1]);
  }else{
    for(let i=0;i<S.n;i++){const a=simRnd(0,6.28),r=S.n>1?simRnd(0,S.spread):0,tx=x+Math.cos(a)*r,ty=y+Math.sin(a)*r,t=ft+i*.35;
      const mid=G.nextMid=(G.nextMid||0)+1,icAt=S.mirv?Math.max(ft*.30,simRnd(.68,.92)):simRnd(.50,.90);
      G.strikes.push({x:tx,y:ty,t,ft,r:S.r,dmg:S.dmg,team,kind:'sup',sid,hvy,mid,sx:up?up.x:tx,sy:up?up.y:ty,cruise:sty==='vls'?1:0,hyp:(S.hyp||swk==='eur')?1:0,thermo:swk==='eur'?1:0,cm:S.cm?1:0,mirv:S.mirv?{n:S.mirv.n,spread:S.mirv.spread,r:S.mirv.r,dmg:S.mirv.dmg}:null,splitDone:0,icRolled:0,icAt});
      FXE('strike',[tx|0,ty|0,+t.toFixed(2),S.r|0,1,arc?1:0]);
      if(arc)FXE('bmis',[(up.x+simRnd(-14,14))|0,(up.y+simRnd(-14,14))|0,tx|0,ty|0,+t.toFixed(2),i,mid,(S.hyp||swk==='eur')?1:0]);}
    if(swk==='res'){
      const ox=up?up.x:(hqOf(team)?hqOf(team).x:x),oy=up?up.y:(hqOf(team)?hqOf(team).y:y);
      for(let i=0;i<6;i++)G.strikes.push({kind:'resdrone',team,t:.45+i*.45,r:0,dmg:0,ox:ox+simRnd(-35,35),oy:oy+simRnd(-35,35),x:x+simRnd(-140,140),y:y+simRnd(-140,140)});
    }else if(swk==='mec'){
      for(let i=0;i<2;i++){const sx=x+(i===0?-75:75),sy=y+simRnd(-60,60),t=Math.max(1.1,ft-1.2+i*.15),mid=G.nextMid=(G.nextMid||0)+1;
        G.strikes.push({x:sx,y:sy,t,ft:t,r:Math.round(S.r*1.25),dmg:120,team,kind:'sup',sid,hvy:0,sead:1,hyp:1,cm:1,mid,sx:up?up.x:sx,sy:up?up.y:sy,cruise:1,icRolled:0,icAt:.5});
        FXE('strike',[sx|0,sy|0,+t.toFixed(2),Math.round(S.r*1.25),1,arc?1:0]);
        if(arc)FXE('bmis',[(up.x+simRnd(-10,10))|0,(up.y+simRnd(-10,10))|0,sx|0,sy|0,+t.toFixed(2),i,mid,1]);}}
  }
  if(G.battle&&up)for(const O of G.teams)if(!O.reb&&!ally(O.id,team)){O.reveals.push({x:up.x,y:up.y,r:170,t:45});FXE('ping',[up.x|0,up.y|0,150,'s'],O.id);}   // the launch site is exposed on the enemy's map for 45 s
  FXE('ping',[x|0,y|0,120,'s'],team);
  T.charge=0;log(team,`${S.name} launched - warheads in flight!`,'g');for(const O of G.teams)if(O.id!==team)log(O.id,`Warning: enemy ${S.name} inbound. Move your units!`,'r:msl',x,y);
  if(typeof aiTaunt==='function')for(const O of G.teams)if(O.ai&&!O.out&&!O.reb&&!ally(O.id,team))aiTaunt(O,team,'sup',x,y);
  return true;}
function addStrike(x,y,t,r,dmg,team,kind,sid){G.strikes.push({x,y,t,r,dmg,team,kind,sid:sid||0});FXE('strike',[x|0,y|0,+t.toFixed(2),r|0,kind==='sup'?1:0],team);}
function strikeBDA(team,kind,x,y,B){const lb=kind==='sup'?'Strike BDA':kind==='bb'?'Bunker Buster BDA':'Barrage BDA';
  if(B&&(B.k>0||B.b>0||B.d>=80)){const parts=[];if(B.b>0)parts.push(`${B.b} structure${B.b>1?'s':''} destroyed`);if(B.k>B.b)parts.push(`${B.k-B.b} enemy unit${B.k-B.b>1?'s':''} eliminated`);else if(!parts.length)parts.push(`${Math.round(B.d)} damage confirmed`);
    log(team,`${lb}: ${parts.join(', ')}.`,'g',x,y);if(B.k>0)FXE('txt',[x|0,y|0,`${B.k} KILL${B.k>1?'S':''}!`,team,-3]);
  }else if(kind==='sup'||kind==='bb')log(team,`${lb}: impacts confirmed — area clear.`,'',x,y);}
function bdaCheck(s,i,w,L,add){if(!s.sid||!G.teams[s.team])return;const BT=G.teams[s.team],BM=BT._stBda;if(!BM||!BM[s.sid])return;
  for(let k=i+1;k<L.length;k++)if(!L[k].done&&L[k].sid===s.sid)return;
  for(let k=0;k<w;k++)if(!L[k].done&&L[k].sid===s.sid)return;
  for(let k=0;k<add.length;k++)if(add[k].sid===s.sid)return;
  const B=BM[s.sid];delete BM[s.sid];strikeBDA(s.team,s.kind,s.x,s.y,B);}
function updStrikes(dt){const L=G.strikes;if(!L.length)return;const add=_ST_ADD;add.length=0;let w=0;for(let i=0;i<L.length;i++){const s=L[i];s.t-=dt;
  if(s.kind==='resdrone'){if(s.t<=0){s.done=true;const d=addUnit(s.team,'drone',s.ox,s.oy);if(d){d.popFree=1;d.s=Object.assign({},d.s,{name:'Salvo Drone',spd:165});setMove(d,s.x,s.y,'amove');}}else L[w++]=s;continue;}
  if(typeof t10StrikeIntercept==='function'&&t10StrikeIntercept(s,i,w,L,add))continue;if(G.battle&&(s.kind==='sup'||s.kind==='bm')&&!s.beam&&s.t>0&&!s.icRolled&&s.t<=(s.icAt||.7)){s.icRolled=1;
    let md=0,nb=null,nd=1e9,samMask=0;const list=G.hash?nearby(s.x,s.y,MD_R*1.35+60,_ST_N):G.ents;
    for(let j=0;j<list.length;j++){const e=list[j];if(e.dead||ally(e.team,s.team)||e.dis>G.t||e.icCd>G.t)continue;
      if(e.isB&&e.kind==='sam'&&e.built>=1){const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<MD_R*(e.nwT>G.t?1.35:e.cbrLink>G.t?1.2:1)){md+=(e.cbrLink>G.t?2:1);samMask|=1<<e.team;if(d<nd){nd=d;nb=e;}}}
      else if(!e.isB&&e.team>=0&&e.s){
        if(e.kind==='idome'){const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<MD_R*(e.nwT>G.t?1.35:e.cbrLink>G.t?1.2:1)){md+=(e.cbrLink>G.t?3:2);samMask|=1<<e.team;if(d<nd){nd=d;nb=e;}}}
        else if((s.kind==='bm'||s.sub)&&e.s.cls==='aa'&&e.s.wpn==='flak'&&e.s.aa>=2){const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<MD_R*.6*(e.nwT>G.t?1.35:1)){md++;samMask|=1<<e.team;if(d<nd){nd=d;nb=e;}}}}}
    let p=s.hvy?MD_P*.45:s.sub?MD_P*.72:MD_P,cap=s.hvy?.50:.80;
    if(s.hyp){p*=.45;cap=Math.min(cap,.40);}
    if(s.cm){p*=.65;cap=Math.min(cap,.60);}
    const [ix,iy,ih]=strikeAirPos(s);
    if(md&&simRand()<Math.min(cap,1-Math.pow(1-p,md))){
      if(nb)nb.icCd=G.t+(nb.kind==='idome'?.55:nb.isB?.9:1.2);
      s.done=true;
      const gh0=typeof groundH==='function'?groundH:()=>0;
      FXE('icpt',[(nb?nb.x:s.x)|0,(nb?nb.y:s.y)|0,ix|0,iy|0,Math.max(90,Math.min(220,ih-gh0(ix,iy)))|0,s.mid|0,s.x|0,s.y|0]);
      for(const T of G.teams)if(!T.reb&&!ally(T.id,s.team)&&(samMask&(1<<T.id)))if(G.t-(T._icLog??-9)>2){T._icLog=G.t;log(T.id,'Missile defense intercepted an incoming missile.','g');}
      bdaCheck(s,i,w,L,add);continue;}
    else if(md&&s.cm)FXE('chf',[ix|0,iy|0,ih|0,1]);}
  if(s.mirv&&!s.splitDone&&s.t>0&&s.t<=(s.ft||3)*.28){s.splitDone=1;s.done=true;
    const [mx,my,mh]=strikeAirPos(s),N=s.mirv.n,subs=[];
    for(let k=0;k<N;k++){const ang=k/N*6.283+simRnd(-.25,.25),rad=simRnd(.25,1)*s.mirv.spread;
      const subX=Math.max(40,Math.min(MAPW-40,s.x+Math.cos(ang)*rad)),subY=Math.max(40,Math.min(MAPH-40,s.y+Math.sin(ang)*rad));
      const subT=+(Math.max(.55,s.t*simRnd(.92,1.18))).toFixed(2),subMid=G.nextMid=(G.nextMid||0)+1;
      subs.push(subMid,subX|0,subY|0,subT);
      add.push({x:subX,y:subY,t:subT,ft:subT,r:s.mirv.r,dmg:s.mirv.dmg,team:s.team,kind:'sup',sid:s.sid,hvy:0,sub:1,mid:subMid,sx:mx,sy:my,sh:mh,hyp:s.hyp||0,cm:s.cm||0,icRolled:0,icAt:simRnd(.42,Math.min(.65,subT*.75))});}
    FXE('msplit',[s.mid|0,mx|0,my|0,mh|0,subs,s.hyp?1:0]);
    {const AT=G.teams[s.team];if(AT&&G.t-(AT._splT??-9)>1.5){AT._splT=G.t;log(s.team,'Warheads separated — submunitions tracking targets!','g');for(const O of G.teams)if(!O.reb&&!O.dummy&&!ally(O.id,s.team))log(O.id,'Warning: enemy missile split into multiple warheads!','r:msl');}}
    continue;}
  if(s.t<=0){s.done=true;
    const stHit=(s.sid&&(s.kind==='sup'||s.kind==='bar'||s.kind==='bb'))?{dmg:0,kills:0,blds:0}:null;
    G.curSid=s.kind==='sup'?(s.sid||0):0;G._stHit=stHit;try{explode(s.x,s.y,s.r,s.dmg,s.team,s.kind==='sup'?'super':s.kind==='bb'?'bb':'shell',s.kind);
      if(s.thermo){const tr=s.r*1.15;if(G.civAt){const R=tr+CELL,c0=Math.floor((s.x-R)/CELL),c1=Math.floor((s.x+R)/CELL),r0=Math.floor((s.y-R)/CELL),r1=Math.floor((s.y+R)/CELL);for(let cy=r0;cy<=r1;cy++)for(let cx=c0;cx<=c1;cx++){const c=G.civAt.get(cy*GW+cx);if(c&&!c.dead&&Math.hypot(c.x-s.x,c.y-s.y)<tr)collapseCiv(c,s.team);}}else for(const c of G.civ||[])if(!c.dead&&Math.hypot(c.x-s.x,c.y-s.y)<tr)collapseCiv(c,s.team);
        for(const e of nearby(s.x,s.y,s.r*1.2+(G.rmax||40),_ST_N))if(!e.dead&&!ally(e.team,s.team)&&(e.isB||isVeh(e.s)||e.s.dom==='naval')&&Math.hypot(e.x-s.x,e.y-s.y)<s.r*1.2)koSet(e,6,'emp');
        FXE('emp',[s.x|0,s.y|0,Math.round(s.r*1.1)]);}
      if(s.sead){for(const e of nearby(s.x,s.y,s.r+(G.rmax||40),_ST_N))if(!e.dead&&!ally(e.team,s.team)&&(e.kind==='sam'||e.kind==='idome'||e.kind==='uplink'||e.kind==='airfield'||e.kind==='coast')&&Math.hypot(e.x-s.x,e.y-s.y)<s.r)koSet(e,14,'emp');
        FXE('emp',[s.x|0,s.y|0,Math.round(s.r*.85)]);}}finally{G.curSid=0;G._stHit=null;}
    if(stHit&&s.sid&&G.teams[s.team]){const BT=G.teams[s.team],BM=BT._stBda||(BT._stBda={});let B=BM[s.sid];if(!B)B=BM[s.sid]={d:0,k:0,b:0};B.d+=stHit.dmg;B.k+=stHit.kills;B.b+=stHit.blds;bdaCheck(s,i,w,L,add);}}
  else L[w++]=s;}
  L.length=w;if(add.length){for(let i=0;i<add.length;i++)L.push(add[i]);add.length=0;}}

/* ---------- general's powers ---------- */
function hqOf(team){vsLists();const B=G.vsB;let fb=null;for(let i=0;i<B.length;i++){const e=B[i];if(e.dead||e.team!==team)continue;if(e.kind==='hq')return e;if(!fb)fb=e;}return fb;}
function natPower(team,P,x,y){const T=G.teams[team],hq=hqOf(team),en=e=>!e.dead&&!ally(e.team,team)&&e.team>=0;
  switch(P.type){
    case 'strafe':{const a=Math.atan2(y-(hq?hq.y:y),x-(hq?hq.x:x)),c=Math.cos(a),s=Math.sin(a);for(let i=0;i<9;i++){const d=-160+i*40;addStrike(x+c*d,y+s*d,1.2+i*.12,i%3===1?70:45,(i%3===1?380:200)*P.M,team,'bar');}FXE('plane',[(x-c*1200)|0,(y-s*1200)|0,x|0,y|0,team]);return true;}
    case 'drones':{if(!hq)return false;let nn=P.n+2*(P.lv-1);for(let i=0;i<nn;i++){const u=addUnit(team,'drone',hq.x+simRnd(-40,40),hq.y+simRnd(-40,40));setMove(u,x+simRnd(-60,60),y+simRnd(-60,60),'amove');}return true;}
    case 'intel':{for(const O of G.teams)if(!ally(O.id,team))for(const b of G.ents)if(b.isB&&b.team===O.id&&!b.dead)T.reveals.push({x:b.x,y:b.y,r:90,t:20+5*P.lv});for(const e of G.ents)if(en(e)&&!e.isB&&Math.hypot(e.x-x,e.y-y)<P.r)e.mark=G.t+25;FXE('ping',[x|0,y|0,P.r],team);return true;}
    case 'supply':{T.credits+=Math.round(1200*P.M);for(const e of G.ents)if(e.team===team&&Math.hypot(e.x-x,e.y-y)<P.r)e.hp=Math.min(e.max,e.hp+e.max*.4);FXE('heal',[x|0,y|0,P.r],team);return true;}
    case 'partisans':{const p=nearestPassXY('ground',x,y);if(!p)return false;for(let i=0;i<P.n+3*(P.lv-1);i++){const q=nearestPassXY('ground',p[0]+simRnd(-50,50),p[1]+simRnd(-50,50))||p;const u=addUnit(team,i%3===2?'at':'inf',q[0],q[1]);u.guard={x:q[0],y:q[1]};}return true;}
    case 'thermo':{addStrike(x,y,3,P.r,900*P.M,team,'sup');return true;}
    case 'cash':{T.credits+=Math.round(2000*P.M);return true;}
    case 'mercs':{if(!hq)return false;for(const k of ['tank','tank','aa','aa','tank','arty','tank','aa'].slice(0,4+2*(P.lv-1))){const q=nearestPassXY('ground',hq.x+simRnd(-140,140),hq.y+simRnd(-140,140))||[hq.x,hq.y];addUnit(team,k,q[0],q[1]);}return true;}
    case 'emp':{addStrike(x,y,2.2,90,420,team,'sup');_tmPush(2.3,()=>{for(const e of G.ents){if(!en(e)||Math.hypot(e.x-x,e.y-y)>P.r)continue;if(e.isB)koSet(e,10*P.M,'emp');else if(isVeh(e.s)||e.s.dom!=='ground')koSet(e,10*P.M,'emp');}FXE('heal',[x|0,y|0,P.r],team);});return true;}
    case 'shield':{(G.shields=G.shields||[]).push({team,x,y,r:P.r,t:G.t+20*P.M});FXE('heal',[x|0,y|0,P.r],team);return true;}
    case 'cyber':{for(const e of G.ents)if(en(e)&&e.isB&&Math.hypot(e.x-x,e.y-y)<P.r)koSet(e,18*P.M,'cyber');T.reveals.push({x,y,r:P.r,t:18*P.M});FXE('ping',[x|0,y|0,P.r],team);return true;}
    case 'wave':{if(!hq)return false;for(let i=0;i<Math.round(P.n*P.M);i++){const q=nearestPassXY('ground',hq.x+simRnd(-120,120),hq.y+simRnd(-120,120))||[hq.x,hq.y];const u=addUnit(team,'inf',q[0],q[1]);setMove(u,x+simRnd(-80,80),y+simRnd(-80,80),'amove');}return true;}
    case 'precise':{for(let i=0;i<Math.round(8*P.M);i++){const a=simRnd(0,6.28),r=simRnd(0,P.r);addStrike(x+Math.cos(a)*r,y+Math.sin(a)*r,1.4+i*.25,55,260,team,'bar');}return true;}
    case 'smoke':{(G.smokes=G.smokes||[]).push({team,x,y,r:P.r,t:G.t+20*P.M});FXE('smoke',[x|0,y|0,P.r],team);return true;}
    case 'fervor':{T.fervor=G.t+25*P.M;T.fervK=1.1+.05*P.lv;return true;}
    case 'labbayk':{T.fervor=G.t+25*P.M;T.fervK=1.15+.05*P.lv;T.fervInf=1;for(const e of G.ents)if(e.team===team&&!e.isB&&isInf(e.s)){e.hp=Math.min(e.max,e.hp+e.max*.5);e.supp=0;}return true;}
    case 'raid':{T.raidT=G.t+25*P.M;T.reveals.push({x,y,r:P.r,t:25*P.M});FXE('ping',[x|0,y|0,P.r],team);return true;}}
  return false;}
// ---------- General Doctrines: pick (free, first GDOC_LATE seconds, before any perk), buy perks (1 rank point each), recon flights ----------
/* Abdullah 2026-11-14 16:54 "Remove doctrines": no General Doctrine or doctrine tree can be picked (old saves keep none) */
function gdPick(team,k){return false;const T=G.teams[team];if(!T||T.out||!GDOC[k]||T.gdoc===k)return false;if(Object.keys(T.gperk).length||(G.t>GDOC_LATE&&!G.sandbox))return false;T.gdoc=k;upgReset(T);log(team,`Doctrine: ${GDOC[k].name}. Buy its perks with general-rank points.`,'g');return true;}
function gdBuy(team,k){const T=G.teams[team],p=GDOC_PERKS[k];if(!T||T.out||!p||p.doc!==T.gdoc||T.gperk[k]||T.rank-T.spent<1||(p.req&&!T.gperk[p.req]))return false;T.spent+=1;T.gperk[k]=1;upgReset(T);log(team,`${p.name}: ${p.desc}.`,'g');return true;}
function aiPerk(id){const T=G.teams[id],D=GDOC[T.gdoc];if(!D)return false;for(const p of D.perks)if(!T.gperk[p.k]&&(!p.req||T.gperk[p.req]))return gdBuy(id,p.k);return false;}
function gdRecon(dt){for(const T of G.teams){if(T.out||!T.gdoc||!gdHas(T,'i2'))continue;T.rcT=(T.rcT||0)-dt;if(T.rcT>0)continue;T.rcT=75;const en=G.teams.filter(O=>O.id!==T.id&&!ally(O.id,T.id)&&!O.out);if(!en.length)continue;T.rcN=((T.rcN||0)+1);const O=en[T.rcN%en.length];const hq=hqOf(O.id);if(!hq)continue;const a=T.rcN*2.4;T.reveals.push({x:hq.x+Math.cos(a)*180,y:hq.y+Math.sin(a)*180,r:320,t:10});if(!T.ai)log(T.id,'Recon flight: enemy area revealed.','g');}}
function powCost(T,key){const w=T.pw[key];return powLvCost(key,w?(w.lv||1):0);}
function buyPower(team,key){const T=G.teams[team];if(sigBan(T.fac,key)||!POWERS[key])return false;const c=powCost(T,key);if(T.rank-T.spent<c)return false;T.spent+=c;if(!T.pw[key]){T.pw[key]={cd:Math.max(0,(key==='bb'?300:POW_OPEN)-G.t),lv:1};log(team,`${powInfo(key,T.fac).name} unlocked.`,'g');}else{T.pw[key].lv=(T.pw[key].lv||1)+1;log(team,`${powInfo(key,T.fac).name} upgraded to level ${T.pw[key].lv}.`,'g');}return true;}
// unique per-nation effects layered on the shared general powers (GPOW .fx)
function gpowFx(team,P,x,y,dur){const fx=P.fx,inR=e=>Math.hypot(e.x-x,e.y-y)<P.r;
  if(fx==='mark'){for(const e of G.ents)if(!e.dead&&!e.isB&&!ally(e.team,team)&&inR(e))e.mark=G.t+dur;}
  else if(fx==='detect'){for(const e of G.ents)if(!e.dead&&!ally(e.team,team)&&inR(e))e.detT=G.t+dur;}
  else if(fx==='fire'){let n=0;const tick=()=>{for(const e of G.ents)if(!e.dead&&!ally(e.team,team)&&!(e.s&&e.s.dom==='air')&&inR(e))applyDmg(e,(e.isB?14:22)*P.M,'boom',team,null,1);for(let q=0;q<3;q++){const a=simRand()*6.28,r=Math.sqrt(simRand())*P.r*.85;FXE('boom',[(x+Math.cos(a)*r)|0,(y+Math.sin(a)*r)|0,5,0],team);}if(n%3===0)FXE('smoke',[x|0,y|0,(P.r*.7)|0],team);if(++n<8)_tmPush(1,tick);};_tmPush(4,tick);}
  else if(fx==='emp'){_tmPush(3.5,()=>{for(const e of G.ents)if(!e.dead&&!e.isB&&e.s&&isVeh(e.s)&&!ally(e.team,team)&&inR(e))koSet(e,4*P.M,'emp');});}
  else if(fx==='smoke'){(G.smokes=G.smokes||[]).push({team,x,y,r:P.r,t:G.t+14*P.M});_tmPush(3,()=>FXE('smoke',[x|0,y|0,P.r|0],team));}
  else if(fx==='rearm'){for(const e of G.ents)if(!e.dead&&!e.isB&&e.team===team&&inR(e))e.rofT=G.t+12*P.M;}
  else if(fx==='rally'){for(const e of G.ents)if(!e.dead&&!e.isB&&e.team===team&&inR(e)){e.fear=0;e.rout=0;e.rlyT=Math.max(e.rlyT||0,G.t+12*P.M);e.supp=0;}}
  else if(fx==='shield'){(G.shields=G.shields||[]).push({team,x,y,r:P.r,t:G.t+12*P.M,k:.75});}}
// Fund Militia: the neutral spot (oil derrick not held by us or an ally) nearest an enemy HQ; else the midpoint toward the nearest enemy base
function militiaSpot(team){const hq=hqOf(team);if(!hq)return null;let eh=null,ed=1e9;for(const O of G.teams){if(O.id===team||ally(O.id,team)||O.out)continue;const h=hqOf(O.id);if(!h)continue;const d=Math.hypot(h.x-hq.x,h.y-hq.y);if(d<ed){ed=d;eh=h;}}if(!eh)return null;
  let best=null,bd=1e9;for(const o of G.oil||[]){if(o.dead||(o.owner>=0&&(o.owner===team||ally(o.owner,team))))continue;const d=Math.hypot(o.x-eh.x,o.y-eh.y);if(d<bd){bd=d;best=o;}}
  const x=best?best.x:(hq.x+eh.x)/2,y=best?best.y:(hq.y+eh.y)/2;return nearestPassXY('ground',x,y)||null;}
// economy pack: a chosen spot snaps near your HQ or nearest friendly building
function supSnap(team,x,y){let b=hqOf(team);if(!b){let bd=1e18;for(const e of G.ents)if(!e.dead&&e.isB&&e.team===team&&e.built>=1){const d=(e.x-x)**2+(e.y-y)**2;if(d<bd){bd=d;b=e;}}}if(!b)return null;
  const r=b.kind==='hq'?380:220,d=Math.hypot(b.x-x,b.y-y);if(d>r){const k=r*.85/d;x=b.x+(x-b.x)*k;y=b.y+(y-b.y)*k;}
  return nearestPassXY('ground',x,y)||null;}
// Smuggling Route: a smuggler truck pays cash every 2 s until it expires or the enemy destroys it (G.smugs = [{team,id,t,lv}], in the checkpoint)
function smugOn(team){return (G.smugs||[]).some(m=>m.team===team&&m.t>G.t&&G.byId.get(m.id)&&!G.byId.get(m.id).dead);}
function smugTick(){if(!G.smugs||!G.smugs.length)return;for(let i=G.smugs.length-1;i>=0;i--){const m=G.smugs[i],e=G.byId.get(m.id),T=G.teams[m.team];
  if(!e||e.dead||m.t<=G.t||!T||T.out){if(e&&!e.dead){e.dead=true;e.hp=0;}G.smugs.splice(i,1);continue;}
  T.credits+=Math.round(powLvVal('smug','inc',m.lv,16)*(T.sanc>G.t?1.5:1)*(G.bs||1));}}
// Ground-Penetrating Radar: teams with the upgrade reveal enemy tunnel entrances near their HQ / Strike Centers (uses detT, host-side only)
const _GPR_R=[];
function gprTick(dt){G.gprT=(G.gprT||0)-dt;if(G.gprT>0)return;G.gprT=.5;const ts=G.teams;let any=false;for(let i=0;i<ts.length;i++){const T=ts[i];if(T.upg&&T.upg.gpr){any=true;break;}}if(!any)return;
  vsLists();const B=G.vsB,R2=GPR_R*GPR_R,gt=G.t;let rn=0;
  for(let i=0;i<B.length;i++){const r=B[i];if(!r.dead&&r.built>=1&&(r.kind==='hq'||r.kind==='uplink')&&!(r.dis>gt)){const T=ts[r.team];if(T&&T.upg&&T.upg.gpr)_GPR_R[rn++]=r;}}
  if(!rn)return;
  for(let i=0;i<B.length;i++){const e=B[i];if(e.dead||!(isTun(e)||isPost(e))||e.built<1)continue;const ex=e.x,ey=e.y,et=e.team;
    for(let j=0;j<rn;j++){const r=_GPR_R[j];if(r.team===et||ally(r.team,et))continue;const dx=r.x-ex,dy=r.y-ey;if(dx*dx+dy*dy<=R2){if((e.detT||0)<gt+1)e.detT=gt+1;break;}}}
  _GPR_R.length=0;}
// Ground-Penetrating Radar also hears movement under the ground: when enemy units go into or come out of a tunnel (or fort/post) within radar range of
// your HQ / Strike Center, you get a warning ping and the units that come out stay revealed for 8 s. Pure function of game state; host-side only like gprTick.
function gprHears(b,units,out){if(!b||!units||!units.length)return;for(const T of G.teams){if(!T.upg||!T.upg.gpr||T.id===b.team||ally(T.id,b.team))continue;let ok=false;for(const r of G.ents){if(r.dead||!r.isB||r.team!==T.id||r.built<1||(r.kind!=='hq'&&r.kind!=='uplink')||r.dis>G.t)continue;if(Math.hypot(r.x-b.x,r.y-b.y)<=GPR_R){ok=true;break;}}if(!ok)continue;
  if(out)for(const u of units)u.detT=Math.max(u.detT||0,G.t+8);b.detT=Math.max(b.detT||0,G.t+8);log(T.id,out?'Ground radar: enemy troops coming out of a tunnel!':'Ground radar: enemy troops moving underground.','w');try{FXE('tping',[T.id,b.x|0,b.y|0,2]);}catch(_){}}}
const BAFFLE_R=440,BAFFLE_BAN=new Set(['barrage','para','recon','nat','hack','emp']);
function baffleAt(team,x,y){const T=G.teams&&G.teams[team];if(T&&T.upg&&T.upg.pierce)return null;if(!G||!G.ents)return null;
  for(const e of G.ents){if(e.dead||!e.isB||e.kind!=='hq'||e.built<1||e.dis>G.t||ally(e.team,team)||e.team<0)continue;if((e.x-x)**2+(e.y-y)**2<=BAFFLE_R*BAFFLE_R)return e;}return null;}
function usePower(team,key,x,y,x2,y2){const ok=usePower0(team,key,x,y,x2,y2);if(ok&&G.teams[team]){const s=stOf(G.teams[team]);s.pw[key]=(s.pw[key]||0)+1;}return ok;}
function usePower0(team,key,x,y,x2,y2){const T=G.teams[team],P0=powInfo(key,T.fac),w=T.pw[key];if(sigBan(T.fac,key))return false;if(!P0||P0.passive||!w||w.cd>0)return false;if(key==='bb'&&(G.t<300||T.credits<P0.cash)){log(team,G.t<300?'Bunker Buster is not available in the first 5 minutes.':'Bunker Buster costs $'+P0.cash+'.','w');return false;}const L=Math.max(1,Math.min(3,w.lv||1)),M=PLV[L-1],P=Object.assign({},P0,{lv:L,M,cd:Math.round(P0.cd*PCD[L-1]),r:P0.r?Math.round(P0.r*powLvVal(key,'rm',L,1+.2*(L-1))):P0.r});
  if(BAFFLE_BAN.has(key)&&!(key==='nat'&&(P.self||['shield','smoke','supply'].includes(P.type)))){const dl=x2!=null&&y2!=null?Math.hypot(x2-x,y2-y):0;const cl=Math.min(420,dl),ux=dl>1?(x2-x)/dl:0,uy=dl>1?(y2-y)/dl:0;
    const hq=baffleAt(team,x,y)||(dl>=30&&(baffleAt(team,x+ux*cl*.5,y+uy*cl*.5)||baffleAt(team,x+ux*cl,y+uy*cl)));
    if(hq){T._baffHit=1;FXE('ping',[x|0,y|0,110],team);FXE('ewjam',[hq.x|0,hq.y|0,BAFFLE_R]);log(team,'Power blocked by enemy HQ Jamming Dome! Research Counter-Jam Uplink at HQ to penetrate.','w');log(hq.team,'HQ Jamming Dome deflected an enemy tactical power!','g');return false;}}
  if(key==='nat'){if(!natPower(team,P,x,y))return false;w.cd=P.cd;log(team,`${P.name}!`,'g');for(const O of G.teams)if(O.id!==team&&!ally(O.id,team))log(O.id,`Enemy ${T.F.name} used ${P.name}.`,'w');pubNews('pow',team,-1,P.name);return true;}
  const dur=powLvVal(key,'dur',L,25+10*(L-1))*(P.tm||1);if(P.fx)gpowFx(team,P,x,y,dur);
  if(key==='recon'){T.reveals.push({x,y,r:P.r,t:dur});FXE('ping',[x|0,y|0,P.r],team);}
  else if(key==='flare'){const d=Math.round(30*(1+.15*(L-1)));for(const O of G.teams)O.reveals.push({x,y,r:P.r,t:d});(G.flares=G.flares||[]).push({x,y,r:P.r,t:G.t+d});FXE('flare',[x|0,y|0,P.r|0,d]);log(team,'Illumination flares lit the field.','g');}
  else if(key==='barrage'){const bid=G.nextSid=(G.nextSid||0)+1,nS=Math.max(3,Math.round(powLvVal('barrage','n',L,10)*(P.nm||1))),dl=x2!=null&&y2!=null?Math.hypot(x2-x,y2-y):0;
    if(dl>=30){const len=Math.min(420,dl),ux=(x2-x)/dl,uy=(y2-y)/dl;for(let i=0;i<nS;i++){const f=(i+simRnd(.15,.85))/nS,lat=simRnd(-48,48),px=Math.max(40,Math.min(MAPW-40,x+ux*len*f-uy*lat)),py=Math.max(40,Math.min(MAPH-40,y+uy*len*f+ux*lat));addStrike(px,py,1.4+i*.26*Math.min(1,10/nS*1.2),60,Math.round(230*(P.dm||1)),team,'bar',bid);}}
    else{for(let i=0;i<nS;i++){const a=simRnd(0,6.28),r=simRnd(0,P.r);addStrike(x+Math.cos(a)*r,y+Math.sin(a)*r,1.5+i*.3*Math.min(1,10/nS*1.2),60,Math.round(230*(P.dm||1)),team,'bar',bid);}}
    log(team,'Artillery battery firing - shells inbound!','g');
    for(const O of G.teams)if(O.id!==team&&G.ents.some(e=>e.team===O.id&&!e.dead&&Math.hypot(e.x-x,e.y-y)<P.r+360))log(O.id,'Warning: incoming artillery barrage!','w');}
  else if(key==='bb'){T.credits-=P.cash;const bid=G.nextSid=(G.nextSid||0)+1;addStrike(x,y,3,P.r,powLvVal('bb','dmg',L,1500),team,'bb',bid);addStrike(x,y,4.2,P.r,powLvVal('bb','dmg',L,1500),team,'bb',bid);log(team,'Bunker Buster strike aircraft inbound!','g');for(const O of G.teams)if(O.id!==team&&G.ents.some(e=>e.team===O.id&&!e.dead&&Math.hypot(e.x-x,e.y-y)<P.r+200))log(O.id,'Warning: incoming Bunker Buster!','w');}
  else if(key==='mil'){let sp=(x||y)?[x,y]:militiaSpot(team);if(!sp)return false;sp=supSnap(team,sp[0],sp[1]);if(!sp)return false;
    const mk=(k,n)=>{for(let i=0;i<n;i++){const q=nearestPassXY('ground',sp[0]+simRnd(-55,55),sp[1]+simRnd(-55,55))||sp;addUnit(team,k,q[0],q[1]);}};mk('inf',powLvVal('mil','n',L,4));mk('at',powLvVal('mil','at',L,1));mk('jeep',powLvVal('mil','jeep',L,0));
    FXE('ping',[sp[0]|0,sp[1]|0,90],team);log(team,`${P0.name} have arrived.`,'g');for(const O of G.teams)if(O.id!==team&&!ally(O.id,team))log(O.id,`Enemy ${T.F.name} called in a militia.`,'w');}
  else if(key==='smug'){let sp=(x||y)?[x,y]:(()=>{const h=hqOf(team);return h?[h.x,h.y]:null;})();if(!sp)return false;sp=supSnap(team,sp[0],sp[1]);if(!sp)return false;
    const u=addUnit(team,'ammot',sp[0],sp[1]);if(!u)return false;u.smug=1;(G.smugs=G.smugs||[]).push({team,id:u.id,t:G.t+powLvVal('smug','dur',L,60),lv:L});
    FXE('ping',[sp[0]|0,sp[1]|0,90],team);log(team,'Smuggling route open: the smuggler truck is bringing in cash. Protect it.','g');for(const O of G.teams)if(O.id!==team&&!ally(O.id,team))log(O.id,`Enemy ${T.F.name} opened a smuggling route. Destroy its smuggler truck.`,'w');}
  else if(key==='reinf'){if(T.credits<P0.cash){log(team,'Reinforcements cost $'+P0.cash+'.','w');return false;}const bb=BASES[team]||BASES[0],hq=hqOf(team);if(!hq)return false;
    const dl=bb[0],dr=MAPW-bb[0],dt2=bb[1],db=MAPH-bb[1],m=Math.min(dl,dr,dt2,db);let ex=m===dl?70:m===dr?MAPW-70:Math.max(70,Math.min(MAPW-70,bb[0])),ey=m===dt2?70:m===db?MAPH-70:Math.max(70,Math.min(MAPH-70,bb[1]));
    const ep=nearestPassXY('ground',ex,ey)||[ex,ey];T.credits-=P0.cash;log(team,'Reinforcements inbound from the map edge: about 12 seconds.','g');FXE('ping',[ep[0]|0,ep[1]|0,90],team);
    for(const O of G.teams)if(O.id!==team&&!ally(O.id,team))log(O.id,`Enemy ${T.F.name} is calling in reinforcements.`,'w');
    _tmPush(12,()=>{if(T.out)return;const h2=hqOf(team);if(!h2)return;const mx=(MAPW/2-h2.x),my=(MAPH/2-h2.y),ml=Math.hypot(mx,my)||1,gx=h2.x+mx/ml*230,gy=h2.y+my/ml*230;
      ['tank','tank','aa','inf','inf','inf','inf','at'].forEach(k=>{const q=nearestPassXY('ground',ep[0]+simRnd(-50,50),ep[1]+simRnd(-50,50))||ep;const u=addUnit(team,k,q[0],q[1]);if(u){const g=nearestPassXY('ground',gx+simRnd(-60,60),gy+simRnd(-60,60))||[gx,gy];setMove(u,g[0],g[1],'amove');}});
      FXE('ping',[ep[0]|0,ep[1]|0,90],team);log(team,'Reinforcements have arrived.','g');});}
  else if(key==='sanc'){let tg=null;for(const O of G.teams)if(O.id!==team&&!ally(O.id,team)&&!O.out&&!O.dummy&&(!tg||O.credits>tg.credits))tg=O;if(!tg)return false;
    const SD=60+10*(L-1);tg.sanc=G.t+SD;tg.sancSeen=true;log(team,`Sanctions imposed on ${tg.F.name}: their income is cut for ${SD} seconds.`,'g');log(tg.id,`SANCTIONED by ${T.F.name}! Income -${tg.upg.smug?8:20}% for ${SD} seconds.${tg.upg.smug?'':' Research Smuggling Routes to soften it.'}`,'w');}
  else if(key==='repair'){for(const e of G.ents)if(e.team===team&&Math.hypot(e.x-x,e.y-y)<P.r)e.hp=Math.min(e.max,e.hp+e.max*powLvVal('repair','heal',L,.4+.2*L)*(P.pm||1));FXE('heal',[x|0,y|0,P.r],team);}
  else if(key==='para'){const p=nearestPassXY('ground',x,y);if(!p)return false;const bb=BASES[team]||BASES[0],sx=bb[0]<MAPW/2?-100:MAPW+100,sy=bb[1]<MAPH/2?-100:MAPH+100;FXE('plane',[sx,sy,p[0]|0,p[1]|0,team]);log(team,'Transport inbound - paratroopers dropping in 2.6 s!','g');
    _tmPush(2.6,()=>{const R=roster(T.fac).barracks;(()=>{const mx=P.mix||['inf','inf','inf','at','at','inf','at','inf','inf','at','inf'],nP=Math.max(2,Math.round(powLvVal('para','n',L,2+3*L)*(P.nm||1)));return Array.from({length:nP},(_,i)=>mx[i%mx.length]).concat(Array(powLvVal('para','at',L,0)).fill('at'));})().forEach((k,i)=>{const q=nearestPassXY('ground',p[0]+simRnd(-40,40),p[1]+simRnd(-40,40))||p;const n=addUnit(team,k,q[0],q[1]);if(n&&P.fx==='vet'){n.rank=Math.max(n.rank||0,1);n.xp=Math.max(300,n.s.cost);}if(n&&P.fx==='stealth')n.stlT=1;});FXE('txt',[p[0]|0,p[1]|0,'AIRBORNE LANDED',team,-3]);log(team,'Paratroopers on the ground - weapons free!','g');});}
  else if(key==='hack'||key==='emp'){if(!mwPower(team,key,x,y,P,L,M))return false;}
  w.cd=P.cd;log(team,`${P.name} used.`);return true;}

/* ---------- player actions (local input, AI and network commands all go through here) ---------- */
function act(team,a){if(!G||G.over)return;const own=ids=>(ids||[]).map(i=>G.byId.get(i)).filter(u=>u&&!u.isB&&u.team===team);if(a.ids&&a.t!=='def'&&['go','atk','atkOil','stop','gar','tun','bun','board','atkCiv','fld','line','ret','form'].includes(a.t))for(const u of own(a.ids)){u.defend=null;u.airPat=null;u.resupRet=null;u.escort=0;u._rld=0;if(u.kind==='ammot'&&(a.t==='go'||a.t==='stop')){u.amEsc=0;u.amCacheId=0;u.amSrv=0;u.amMode='idle';u._amGoA=0;if(a.t==='go'){u.amAx=a.x;u.amAy=a.y;}}if(!a.q){u.wq=null;u.cvRx=u.cvRy=undefined;}if(a.t!=='ret')u.retreat=0;if(a.t!=='line'&&a.t!=='form'&&!(a.t==='go'&&a.fp))u.faceA=null;}
  switch(a.t){
    case 'go':{const goF=(l,a,md)=>{if(a.fp&&l.length>1&&FM_TYPES.includes(a.fp)){const cx=l.reduce((s,u)=>s+u.x,0)/l.length,cy=l.reduce((s,u)=>s+u.y,0)/l.length;fmApply(l,a.fp,a.x,a.y,a.x-cx,a.y-cy,md,!!a.fm);}else formMove(l,a.x,a.y,md,!!a.fm);};const us=own(a.ids).filter(u=>!((u.kind==='harv'||u.kind==='dozer')&&a.mode==='amove'));const md=a.mode==='amove'?'amove':'move';
      if(a.q){for(const u of us)if(u.dgv||u.dgDig)vposLeave(u);const busy=us.filter(u=>u.order&&(u.order.type==='move'||u.order.type==='amove'));for(const u of busy){(u.wq=u.wq||[]).push({x:a.x,y:a.y,m:md});if(u.wq.length>8)u.wq.shift();}const idle=us.filter(u=>!busy.includes(u));if(idle.length)goF(idle,a,md);break;}
      for(const u of us){u.wq=null;if(u.dgv||u.dgDig)vposLeave(u);}goF(us,a,md);sharePath(us,a.x,a.y);break;}
    case 'atk':{const t=G.byId.get(a.tid);if(!t||ally(t.team,team))break;for(const u of own(a.ids)){
      if(u.kind==='hacker'){if(t.isB){u.order={type:'hack',target:t};u.hk=0;}continue;}
      if(u.s.demo&&t.isB){u.order={type:'demo',target:t};u.pt=0;continue;}
      if(u.kind==='ew'&&t.isB){u.order={type:'mw',target:t};u.guard=null;u.path=null;continue;}
      if(u.kind==='harv'||u.kind==='dozer'||!canTarget(u.s,t))continue;u.order={type:'attack',target:t};u.guard=null;u.path=null;if(u.kind==='jet'){u.state='fly';u.landed=false;}}
      for(const i of a.ids||[]){const g=G.byId.get(i);if(g&&g.isB&&g.kind==='garrison'&&g.team===team&&g.civ){for(const u of g.civ.occ)if(canTarget(u.s,t))u.target=t;}else if(g&&g.isB&&g.kind==='bunker'&&g.team===team&&g.gar){for(const u of g.gar)if(canTarget(u.s,t))u.target=t;}}break;}
    case 'atkOil':{const o=G.oil[a.fi];if(!o||o.dead||ally(o.owner,team))break;for(const u of own(a.ids)){if(u.kind==='harv'||u.kind==='dozer'||u.kind==='hacker'||!canTarget(u.s,o.tg))continue;u.order={type:'attack',target:o.tg};u.guard=null;u.path=null;if(u.kind==='jet'){u.state='fly';u.landed=false;}}break;}
    case 'fld':{const f=G.fields[a.fi];if(f)for(const u of own(a.ids))if(u.kind==='harv'){u.field=f;u.state='go';u.order=null;}break;}
    case 'q':enqueue(team,a.k,a.tid);break;
    case 'auto':autoCmd(team,a);break;
    case 'dq':dequeue(team,a.k,a.tid,a.tid?a.ti:null);break;
    case 'cb':cancelBld(team,a.tid);break;
    case 'sell':sellBld(team,a.ids);break;
    case 'rep':repBld(team,a.ids,a.on);break;
    case 'bld':placeBld(team,a.k,a.x,a.y,a.dz,a.q);break;
    case 'bldGo':{const b=G.byId.get(a.tid);if(!b||!b.isB||b.team!==team||b.built>=1)break;for(const u of own(a.ids))if(u.kind==='dozer'){if(a.q&&u.order&&u.order.type==='build'&&u.order.target&&!u.order.target.dead&&u.order.target.built<1&&u.order.target!==b)(u.bq||(u.bq=[])).push(b.id);else{u.bq=[];u.order={type:'build',target:b};u.path=null;}}break;}
    case 'up':startResearch(team,a.k);break;
    case 'sup':launch(team,a.x,a.y,a.x2,a.y2);break;
    case 'buy':buyPower(team,a.k);break;
    case 'doc':gdPick(team,a.k);break;
    case 'dbuy':gdBuy(team,a.k);break;
    case 'pow':usePower(team,a.k,a.x,a.y,a.x2,a.y2);break;
    case 'rally':{let n=0;for(const i of a.ids||[]){const b=G.byId.get(i);if(b&&b.isB&&b.team===team&&CATS.includes(b.kind)&&!b.dead){b.rally={x:a.x,y:a.y};n++;}}if(!n)G.teams[team].rally={x:a.x,y:a.y};break;}
    case 'town':{if(typeof teAct==='function')teAct(team,a);break;}
    case 'give':{giveMoney(team,a.to|0,a.amt);break;}
    case 'cf':cfOffer(team,a.to|0,a.d|0);break;
    case 'cfa':cfAnswer(team,a.f|0,true);break;
    case 'cfd':cfAnswer(team,a.f|0,false);break;
    case 'cfb':cfBreak(team,a.o|0);break;
    case 'mp':ctPing(team,a.k,a.x,a.y);break;
    case 'md':ctDraw(team,a.c,a.p);break;
    case 'say':ctSay(team,a.i);break;
    case 'gift':ctGift(team,a.ids,a.to|0);break;
    case 'tun':{const b=G.byId.get(a.tid);if(!b||!b.isB||b.built<1)break;if(b.kind==='bunker'){if(!ally(b.team,team))break;for(const u of own(a.ids))if(canGarrison(u)){u.order={type:'enter',target:b};u.target=null;u.path=null;}break;}if((b.team!==team&&!tunLinkEnter(team,b))||!(isTun(b)||isPost(b)))break;for(const u of own(a.ids))if(u.s.dom==='ground'&&u.kind!=='harv'&&u.kind!=='hacker'){u.order={type:'enter',target:b};u.target=null;u.path=null;}break;}
    case 'bun':{const b=G.byId.get(a.tid);if(!b||!b.isB||b.kind!=='bunker'||!ally(b.team,team)||b.built<1)break;for(const u of own(a.ids))if(canGarrison(u)){u.order={type:'enter',target:b};u.target=null;u.path=null;}break;}
    case 'gar':{const c=G.civ&&G.civ[a.ci|0];if(!c||c.dead||(c.g&&!ally(c.g.team,team))||(c.dug&&!ally(c.dteam,team)))break;for(const u of own(a.ids))if(canGarrison(u)){u.order={type:'garrison',ci:c.i,x:c.x,y:c.y};u.target=null;u.guard=null;u.path=null;}break;}
    case 'atkCiv':{const c=G.civ&&G.civ[a.ci|0];if(!c||c.dead||c.g)break;const t=civTarget(c);for(const u of own(a.ids)){if(u.kind==='harv'||u.kind==='dozer'||u.kind==='hacker'||!canTarget(u.s,t))continue;u.order={type:'attack',target:t};u.guard=null;u.path=null;}break;}
    // at=1: leave toward the point x,y (garrison / tunnel: everyone comes out and moves there; transport: drive there, then unload)
    case 'ungar':{const b=G.byId.get(a.tid);if(b&&b.kind==='garrison'&&b.team===team&&b.civ){const out=leaveGarrison(b.civ);if(a.at&&out&&out.length)formMove(out,a.x,a.y,'move',false);}break;}
    case 'unl':{const b=G.byId.get(a.tid);if(a.pool&&b&&b.isB){if(tunLinkExit(team,b)){const out=unloadTunnel(b,team);if(a.at&&out&&out.length)formMove(out,a.x,a.y,'move',false);}}   /* Resistance bloc: our tunnel units surface at an allied exit */
      else if(b&&b.isB&&b.team===team&&b.kind==='bunker'&&b.built>=1){const out=unloadBunker(b);if(a.at&&out&&out.length)formMove(out,a.x,a.y,'move',false);}
      else if(b&&b.isB&&b.team===team&&(isTun(b)||isPost(b))&&b.built>=1){const out=unloadTunnel(b);if(a.at&&out&&out.length)formMove(out,a.x,a.y,'move',false);}
      else if(b&&!b.isB&&b.team===team&&b.s.cap){if(a.at){b.wq=null;setMove(b,a.x,a.y,'move');b.order.ul=1;b.ulO=1;}else{b.ulO=0;unloadTransport(b);}}break;}
    case 'board':{const tr=G.byId.get(a.tid);if(!tr||tr.isB||tr.team!==team||!tr.s.cap)break;let sx=0,sy=0,cn=0;for(const u of own(a.ids))if(canBoard(tr,u)){if(u.kind==='dozer'){u.bq=[];u.building=false;}u.order={type:'board',target:tr};u.target=null;u.path=null;sx+=u.x;sy+=u.y;cn++;}
      if(cn&&tr.s.dom==='air'&&cargoLoad(tr)<tr.s.cap){tr.bWait=G.t+1.5;const gx=sx/cn,gy=sy/cn,lz=(passXY('ground',tr.x,tr.y)&&Math.hypot(tr.x-gx,tr.y-gy)<120)?[tr.x,tr.y]:(nearestPassXY('ground',gx,gy)||nearestPassXY('ground',tr.x,tr.y)||[tr.x,tr.y]);tr.order={type:'pickup',x:lz[0],y:lz[1]};tr.wq=null;tr.ulO=0;}break;}
    case 'spoof':{const u=G.byId.get(a.tid);if(u&&u.team===team)doSpoof(u);break;}
    case 'ping':{for(const u of own(a.ids))sonarPing(u);break;}
    case 'ldr':{if(a.k==='a')ldCast(team,'a',+a.x||0,+a.y||0);break;}
    case 'hab':{const u=G.byId.get(a.tid);if(u&&u.team===team&&!u.dead)heroAbility(u);break;}
    case 'stance':{const v=a.v|0;if(v>=0&&v<=3)for(const u of own(a.ids))if(!u.s.noAttack)u.st=v;break;}
    case 'lg':{lgCmd(team,a);break;}
    case 'spy':{polSpyCmd(team,a);break;}
    case 'resup':{const us=own(a.ids);if(!us.length)break;
      if(a.k==='escort'){const t=G.byId.get(a.tid);if(!t||t.dead||t.isB||t.kind==='ammot'||!ally(t.team,team))break;for(const u of us)if(u.kind==='ammot'&&!u.smug){u.amEsc=t.id;u.amCacheId=0;u.amSrv=0;u.amMode='escort';u.order=null;}}
      else if(a.k==='refill'){for(const u of us)if(u.kind==='ammot'&&!u.smug){u.amMode='shuttle';u.order=null;u._amGoA=0;}}
      else if(a.k==='drop'){const cl=G.amCaches||(G.amCaches=[]);for(const u of us)if(u.kind==='ammot'&&!u.smug&&(u.am||0)>=150){
        const mineC=cl.filter(q=>!q.dead&&q.kind==='cache'&&q.team===team);
        while(mineC.length>=AM_CACHE_MAX){mineC.sort((p,q)=>p.am-q.am);const old=mineC.shift();old.dead=true;old.am=0;}
        const p=nearestPassXY('ground',u.x,u.y)||[u.x,u.y],st=_amBloc(team)==='RES'?1:0;
        const c=amCacheAdd({team,x:p[0],y:p[1],am:u.am,amx:u.amx||AMMOT_CAP,hp:260,max:260,r:175,kind:'cache',stealth:st});
        u.am=0;u.amCacheId=c.id;u.amEsc=0;u.amSrv=0;u.amAx=c.x;u.amAy=c.y;u.amMode='shuttle';u.order=null;
        FXE('txt',[c.x|0,c.y|0,st?'HIDDEN AMMO PILE':'AMMO PILE DROPPED',team,-2]);if(!G.teams[team].ai)log(team,st?'Camouflaged ammo pile deployed — truck returning to refill it.':'Forward ammo pile deployed — truck returning to refill it.','g',c.x,c.y);}}
      else if(a.k==='airdrop'){const x=Math.max(40,Math.min(MAPW-40,+a.x||0)),y=Math.max(40,Math.min(MAPH-40,+a.y||0));
        for(const u of us)if((u.kind==='airlift'||u.kind==='heavylift')&&!(u.adCd>G.t)){u.order={type:'airdrop',x,y};u.wq=null;u.ulO=0;u.landed=false;}}
      else if(a.k==='toSupply'){const x=+a.x||0,y=+a.y||0;for(const u of us){if(u.kind==='ammot'&&!u.smug&&a.cid){u.amCacheId=a.cid|0;u.amEsc=0;u.amSrv=0;u.amMode=(u.am||0)<=(u.amx||AMMOT_CAP)*.15?'shuttle':'cache';u.order=null;continue;}if(!u.isB&&u.kind!=='ammot'){if(hasAmmo(u)&&u.am!==undefined&&u.am<u.amx*.95)u.resupRet={x:u.x,y:u.y};setMove(u,x,y,'move');}}}
      else if(a.k==='atkCache'){const cid=a.cid|0;for(const u of us)if(u.kind!=='harv'&&u.kind!=='dozer'&&u.kind!=='ammot'&&!u.s.noAttack){u.order={type:'atkCache',cid};u.target=null;u.path=null;}}
      break;}
    case 'low':{const v=a.v?1:0;for(const u of own(a.ids))if(!u.isB&&u.s.dom==='air'&&(u.s.cls==='heli'||u.s.cls==='jet'))u.low=v;break;}
    case 'smk':for(const u of own(a.ids))popSmoke(u);break;
    case 'stop':for(const u of own(a.ids)){u.order=null;u.target=null;u.path=null;u.wl=null;u.bWait=0;u.airPat=null;if(u.s.dom==='air'&&u.s.cap)u.landed=false;}break;
    case 'dig':break;
    case 'wall':break;
    case 'clr':for(const u of own(a.ids)){if(u.kind!=='dozer')continue;let k=-1;if(a.k!=null&&G.rub&&G.rub[a.k|0])k=a.k|0;else k=rubFind(u,900);if(k>=0){u.order={type:'clr',k};u.path=null;}}break;
    case 'atkDam':{const d=G.dams&&G.dams[a.fi];if(!d||d.dead)break;for(const u of own(a.ids)){if(u.kind==='harv'||u.kind==='dozer'||u.kind==='hacker'||!canTarget(u.s,d.tg))continue;u.order={type:'attack',target:d.tg};u.guard=null;u.path=null;}break;}
    case 'fix':for(const u of own(a.ids)){if(u.kind!=='dozer')continue;const v=critNear(u,900);if(v){u.order={type:'fix',target:v};u.path=null;}}break;
    // right-drag line formation: units spread evenly along the dragged line (extra units form ranks behind it),
    // assigned in order along the line so their paths do not cross
    case 'line':{const us=own(a.ids).filter(u=>!u.isB&&u.s&&u.s.spd>0&&u.kind!=='harv');if(!us.length)break;const x2=a.x2,y2=a.y2,dx=x2-a.x,dy=y2-a.y,L=Math.max(1,Math.hypot(dx,dy)),ux=dx/L,uy=dy/L;
      let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y;}cx/=us.length;cy/=us.length;
      let nx=-uy,ny=ux;if(((a.x+x2)/2-cx)*nx+((a.y+y2)/2-cy)*ny<0){nx=-nx;ny=-ny;}
      const sp=Math.max(18,...us.map(u=>u.r*2.6)),per=Math.max(2,Math.floor(L/sp)+1);   // facing = away from the group, ranks form behind the dragged line
      fmApply(us,'line',(a.x+x2)/2,(a.y+y2)/2,nx,ny,a.mode==='amove'?'amove':'move',false,L/Math.max(1,per-1),per);break;}
    // formation preset for the selection right where it stands (bar / O key): faces the nearest enemy building
    case 'form':{const us=own(a.ids).filter(u=>u.s&&u.s.spd>0);if(us.length<2||!FM_TYPES.includes(a.f))break;let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y;}cx/=us.length;cy/=us.length;
      let tx=MAPW/2,ty=MAPH/2,bd=1e18;for(const e of G.ents)if(!e.dead&&e.isB&&!ally(e.team,team)&&e.team>=0){const d=(e.x-cx)**2+(e.y-cy)**2;if(d<bd){bd=d;tx=e.x;ty=e.y;}}
      fmApply(us,a.f,cx,cy,tx-cx,ty-cy,'move',!!a.fm);break;}
    // retreat (Company of Heroes style): selected units run back to the nearest HQ, barracks or factory; low-ammo units smart-resupply or summon an Ammo Truck
    case 'ret':for(const u of own(a.ids)){if(u.isB||!u.s||!(u.s.spd>0))continue;
      if(u.kind==='ammot'&&!u.smug){u.amMode='shuttle';u.order=null;u._amGoA=0;continue;}
      if(ammoOn()&&hasAmmo(u)&&u.am!==undefined&&u.am<u.amx*.65&&u.hp>u.max*.35){
        if((u.s.cls==='arty'||u.s.wpn==='shell'||u.s.cls==='aa')&&G.t-(u._amReqT??-99)>3){let bt=null,bd=1e18;const amp=G.map&&G.map.amphib;
          for(let i=0;i<G.ents.length;i++){const tr=G.ents[i];if(tr.dead||tr.isB||tr.kind!=='ammot'||tr.smug||!ally(tr.team,team)||(tr.am||0)<=150||tr.amMode==='shuttle')continue;if(amp&&!aiSameLand(u.x,u.y,tr.x,tr.y))continue;const d=(tr.x-u.x)*(tr.x-u.x)+(tr.y-u.y)*(tr.y-u.y);if(d<bd){bd=d;bt=tr;}}
          if(bt){bt.amMode='serve';bt.amSrv=u.id;bt.order=null;u._amReqT=G.t;FXE('txt',[u.x|0,u.y|0,'AMMO INBOUND',team,-2]);continue;}}
        const sp=amFindSupply(u);if(sp){u.resupRet={x:u.x,y:u.y};u.target=null;u.wq=null;setMove(u,sp.x,sp.y,'move');u.retreat=1;continue;}}
      let best=null,bd=1e18;for(const e of G.ents){if(e.dead||!e.isB||e.team!==u.team||!(e.kind==='hq'||e.kind==='barracks'||e.kind==='factory'))continue;const d=(e.x-u.x)**2+(e.y-u.y)**2;if(d<bd){bd=d;best=e;}}
      if(!best)continue;let x=best.x+((u.id*37)%120-60),y=best.y+((u.id*53)%120-60);if(u.s.dom==='ground'){const p=nearestPassXY('ground',x,y);if(p){x=p[0];y=p[1];}}u.target=null;u.wq=null;setMove(u,x,y,'move');u.retreat=1;}break;
    // defend an area: go there, then hold it - engage anything that comes within range of the spot and return afterwards
    case 'def':{const us=own(a.ids).filter(u=>!u.s.noAttack&&u.kind!=='harv'&&u.kind!=='dozer');formMove(us,a.x,a.y,'amove',false);for(const u of us){u.airPat=null;u.defend={x:u.order?u.order.x:a.x,y:u.order?u.order.y:a.y,r:Math.max(260,(u.s.aggro||240)+80)};}break;}
    case 'repst':break;
    case 'surge':doSurge(team,a.ids);break;
    case 'wp':doWpShell(team,a.ids,+a.x||0,+a.y||0);break;
    case 'ewjam':for(const u of own(a.ids))if(u.kind==='ew')doEwJam(u);break;
    case 'tmod':buyTankMod(team,a.ids,a.m|0);break;
    case 'swarm':doRocketSwarm(team,a.ids,+a.x||0,+a.y||0);break;
    case 'navb':doNavalBarrage(team,a.ids,+a.x||0,+a.y||0);break;
    case 'airpat':doAirPatrol(team,a.ids,+a.x||0,+a.y||0);break;
    case 'radscan':doRadScan(team,a.ids,+a.x||0,+a.y||0);break;
    case 'fstance':if(typeof ffSetStance==='function')ffSetStance(team,a.m);break;
    case 't10':if(typeof t10Act==='function')t10Act(team,a);break;
    case 'asym':if(typeof asymAct==='function')asymAct(team,a);break;
  }}

const REPST_CD=45,REPST_DUR=35,REPST_R=155,REPST_HEAL=18,REPST_HP=260;
const SURGE_COST=200,SURGE_CD=45,SURGE_DUR=20;
const WP_CD=32,WP_DUR=10,WP_R=105,EWJAM_CD=28,EWJAM_DUR=9,EWJAM_R=270;
const TMOD_COST=250,SWARM_CD=25,NAVB_CD=38,NAVB_R=115,AIRPAT_R=260,CARR_MAX=4,CARR_REARM=11;
const RADSCAN_CD=22,RADSCAN_DUR=8,RADSCAN_R=950,RADSCAN_ARC=1.22;
function doRadScan(team,ids,x,y){let did=false;for(const id of ids||[]){const u=G.byId.get(id);
    if(!u||u.dead||u.isB||u.team!==team||u.kind!=='cbr'||u.inTun||u.stun>G.t||u.dis>G.t||(u.radCd||0)>G.t)continue;
    u.radCd=G.t+RADSCAN_CD;const a=Math.atan2(y-u.y,x-u.x);u.ang=u.tang=a;
    (G.radScans=G.radScans||[]).push({team,id:u.id,x:u.x,y:u.y,a,r:RADSCAN_R,arc:RADSCAN_ARC,t:G.t+RADSCAN_DUR});
    u.detT=Math.max(u.detT||0,G.t+10);FXE('txt',[u.x|0,u.y|0,'ACTIVE SCAN',team,-3]);
    for(const O of G.teams)if(!O.reb&&!ally(O.id,team)){O.reveals.push({x:u.x,y:u.y,r:130,t:12});if(G.t-(u._rsPingT??-9)>8)FXE('ping',[u.x|0,u.y|0,90,'s'],O.id);}
    u._rsPingT=G.t;did=true;}
  if(did)log(team,'Mobile Radar scanning: 70° / 950 m directional sweep uncovering stealth (emitter exposed).','g');return did;}
function radScanTick(dt){const L=G.radScans;if(!L||!L.length)return;let w=0;for(let i=0;i<L.length;i++){const S=L[i];if(S.t<=G.t)continue;const u=G.byId&&G.byId.get(S.id);if(!u||u.dead||u.inTun||u.dis>G.t||u.stun>G.t)continue;S.x=u.x;S.y=u.y;L[w++]=S;}L.length=w;}
function deployRepSt(u){return false;}
function repStTick(dt){const L=G.repSt;if(!L||!L.length)return;let w=0;for(let i=0;i<L.length;i++){const R=L[i];if(R.dead||R.t<=G.t||R.hp<=0)continue;L[w++]=R;
    const list=G.hash?nearby(R.x,R.y,R.r,_AI_N):G.ents;for(let j=0;j<list.length;j++){const e=list[j];if(e.dead||e.isB||!ally(e.team,R.team)||!isVeh(e.s)||e.inTun)continue;
      if((e.x-R.x)**2+(e.y-R.y)**2<=R.r*R.r){if(e.hp<e.max)e.hp=Math.min(e.max,e.hp+REPST_HEAL*dt);if(e.crit)e.crit=0;}}}L.length=w;}
function doSurge(team,ids){const T=G.teams[team];if(!T)return false;let did=false;const si=typeof ffSurgeInfo==='function'?ffSurgeInfo(T.fac):{n:'On the Double',d:'+50% build speed for 20 s'};for(const id of ids||[]){const b=G.byId.get(id);
    if(!b||b.dead||!b.isB||b.team!==team||b.built<1||b.dis>G.t||!CATS.includes(b.kind)||(b.surgeCd||0)>G.t)continue;
    if(T.credits<SURGE_COST){log(team,`${si.n} requires $${SURGE_COST}.`,'w');break;}
    T.credits-=SURGE_COST;stSp(T,SURGE_COST);b.surgeT=G.t+SURGE_DUR;b.surgeCd=G.t+SURGE_CD;did=true;
    if(typeof ffOnSurge==='function')ffOnSurge(T,b);
    FXE('txt',[b.x|0,b.y|0,si.n.toUpperCase(),team,-2]);FXE('halo',[b.x|0,b.y|0,b.r+18,0x49b6ff],team);log(team,`${b.s.name}: ${si.n} (${si.d}).`,'g');}return did;}
function doWpShell(team,ids,x,y){let did=false,warn=false;const ai=typeof ffArtyInfo==='function'&&G.teams[team]?ffArtyInfo(G.teams[team].fac):{n:'White Phosphorus shell'};for(const id of ids||[]){const u=G.byId.get(id);
    if(!u||u.dead||u.isB||u.team!==team||u.kind!=='arty'||u.inTun||u.stun>G.t||(u.wpT||0)>G.t)continue;
    const d=Math.hypot(x-u.x,y-u.y),mr=Math.max(420,rngOf(u)*1.25);if(d>mr){setMove(u,x,y,'move');if(!warn){warn=true;log(team,`Artillery moving into range for ${ai.n}.`,'w');}continue;}
    u.wpT=G.t+WP_CD;const ang=Math.atan2(y-u.y,x-u.x);u.ang=u.tang=ang;u.lastFire=G.t;
    const ox=u.x+Math.cos(ang)*26,oy=u.y+Math.sin(ang)*26,h=srcH(u);FXE('muz',[ox|0,oy|0,h|0,+ang.toFixed(2),13]);
    if(typeof ffArtySpecial==='function'&&ffArtySpecial(u,team,x,y,ang,ox,oy,h)){did=true;continue;}
    const p=_PRJPOOL.length?_PRJPOOL.pop():{};p.x=ox;p.y=oy;p.tx=x;p.ty=y;p.tgt=null;p.p=0;p.len=Math.max(Math.hypot(x-ox,y-oy),1);p.spd=310;p.dmg=95;p.wpn='shell';p.splash=WP_R;p.team=team;p.src=u;p.done=false;p.jm=0;p.rocket=0;p.icChk=0;p.wp=1;p.iads=0;p._retried=0;G.proj.push(p);
    FXE('pj',[ox|0,oy|0,h|0,x|0,y|0,Math.round(typeof groundH==='function'?groundH(x,y):0),310,'shell',0]);did=true;}return did;}
function wpZoneTick(dt){const L=G.wpZones;if(!L||!L.length)return;let w=0;for(let i=0;i<L.length;i++){const Z=L[i];if(Z.t<=G.t)continue;L[w++]=Z;
    const list=G.hash?nearby(Z.x,Z.y,Z.r+50,_AI_N):G.ents;for(let j=0;j<list.length;j++){const e=list[j];if(e.dead||ally(e.team,Z.team)||e.inTun)continue;if(!e.isB&&e.s&&e.s.dom==='air'&&!e.landed)continue;
      if((e.x-Z.x)**2+(e.y-Z.y)**2<=(Z.r+e.r)**2){const nbc=!e.isB&&e.s&&isInf(e.s)&&!!(G.teams[e.team]&&G.teams[e.team].upg&&G.teams[e.team].upg.nbc);applyDmg(e,Z.dps*dt*(nbc?.44:1),'shell',Z.team,null,1);if(!e.isB){if(e.s&&isInf(e.s)){const nk=nbc?.35:1;e.supp=Math.min(1,(e.supp||0)+.65*dt*nk);if(canRout(e))e.fear=(e.fear||0)+.18*dt*nk;}else if(e.crit===0&&simRand()<dt*.06)e.crit|=1;}}}
    if(G.civ)for(const c of G.civ)if(c&&!c.dead&&c.g&&!ally(c.g.team,Z.team)&&(c.x-Z.x)**2+(c.y-Z.y)**2<=(Z.r+38)**2){damageCiv(c,24*dt,Z.team);if(!c.dead&&c.g&&simRand()<dt*.7)leaveGarrison(c);}}L.length=w;}
function doEwJam(u){if(!u||u.dead||u.isB||u.kind!=='ew'||u.inTun||u.stun>G.t||(u.jamT||0)>G.t)return false;u.jamT=G.t+EWJAM_CD;
  const jr=(typeof ffHasSt==='function'&&ffHasSt(G.teams[u.team],'mask'))?EWJAM_R*1.2:EWJAM_R;
  const list=G.hash?nearby(u.x,u.y,jr+40,_AI_N):G.ents;let hit=0;for(let j=0;j<list.length;j++){const e=list[j];if(e.dead||e.isB||e.team<0||ally(e.team,u.team)||e.s.dom==='naval')continue;
    if(!(isVeh(e.s)||e.s.dom==='air')||(e.s.dom==='air'&&!e.low))continue;if((e.x-u.x)**2+(e.y-u.y)**2<=jr*jr){e.jamSlow=G.t+EWJAM_DUR;hit++;}}
  FXE('ewjam',[u.x|0,u.y|0,jr|0]);FXE('txt',[u.x|0,u.y|0,hit?`EW PULSE (${hit})`:'EW PULSE',u.team,-2]);return true;}
function buyTankMod(team,ids,mod){if(!(mod>=1&&mod<=3))return false;const T=G.teams[team];if(!T)return false;let did=false;const tag=['','RWS POD','APS CAGE','CMD RELAY'][mod];
  for(const id of ids||[]){const u=G.byId.get(id);if(!u||u.dead||u.isB||u.team!==team||u.inTun||u.mod>0)continue;
    if(typeof ffTechModOk==='function'?!ffTechModOk(u):(u.kind!=='tank'||(u.s&&/Technical/i.test(u.s.name||''))))continue;
    if(T.credits<TMOD_COST){log(team,`Field module costs $${TMOD_COST}.`,'w');break;}
    T.credits-=TMOD_COST;stSp(T,TMOD_COST);u.mod=mod;if(typeof ffApplyMod==='function')ffApplyMod(u,mod,T);else{if(mod===2){const add=Math.round(u.max*.15);u.max+=add;u.hp=Math.min(u.max,u.hp+add);}FXE('txt',[u.x|0,u.y|0,tag,team,-2]);}did=true;
    FXE('heal',[u.x|0,u.y|0,26],team);}return did;}
function doRocketSwarm(team,ids,x,y){let did=false,warn=false;const launch1=(u,i)=>{if(u.dead||u.landed)return;const tx=x+simRnd(-34,34),ty=y+simRnd(-34,34),ang=Math.atan2(ty-u.y,tx-u.x);u.ang=u.hd=ang;u.lastFire=G.t;
    const ox=u.x+Math.cos(ang)*14,oy=u.y+Math.sin(ang)*14,h=srcH(u);FXE('muz',[ox|0,oy|0,h|0,+ang.toFixed(2),8]);if(i%2===0)FXE('salvo',[ox|0,oy|0,h|0,tx|0,ty|0,+ang.toFixed(2)]);
    const p=_PRJPOOL.length?_PRJPOOL.pop():{};p.x=ox;p.y=oy;p.tx=tx;p.ty=ty;p.tgt=null;p.p=0;p.len=Math.max(Math.hypot(tx-ox,ty-oy),1);p.spd=450;p.dmg=72*dmgOut(u);p.wpn='at';p.splash=24;p.team=team;p.src=u;p.done=false;p.jm=0;p.rocket=1;p.icChk=0;p.wp=0;p.iads=0;p._retried=0;G.proj.push(p);
    FXE('pj',[ox|0,oy|0,h|0,tx|0,ty|0,Math.round(typeof groundH==='function'?groundH(tx,ty):0),450,'at',1]);};
  const T=G.teams[team],swCd=SWARM_CD*(T&&T.upg&&T.upg.lgm?.75:1);
  for(const id of ids||[]){const u=G.byId.get(id);if(!u||u.dead||u.isB||u.team!==team||u.kind!=='heli'||u.landed||u.stun>G.t||(u.swarmT||0)>G.t)continue;
    const d=Math.hypot(x-u.x,y-u.y);if(d>560){setMove(u,x,y,'move');if(!warn){warn=true;log(team,'Gunship moving into Rocket Swarm range.','w');}continue;}
    u.swarmT=G.t+swCd;did=true;launch1(u,0);for(let i=1;i<6;i++)_tmPush(.08*i,()=>launch1(u,i));}return did;}
function doNavalBarrage(team,ids,x,y){x=Math.max(10,Math.min(MAPW-10,x));y=Math.max(10,Math.min(MAPH-10,y));let did=false,warn=false;const T=G.teams[team],fc=!!(T&&T.upg&&T.upg.navfc),spl=Math.round(NAVB_R*(fc?1.2:1));
  const launch1=(u,dmg)=>{if(u.dead||u.stun>G.t)return;const tx=Math.max(10,Math.min(MAPW-10,x+simRnd(-spl*.55,spl*.55))),ty=Math.max(10,Math.min(MAPH-10,y+simRnd(-spl*.55,spl*.55))),ang=Math.atan2(ty-u.y,tx-u.x);
    u.tang=ang;u.lastFire=G.t;const ox=u.x+Math.cos(ang)*30,oy=u.y+Math.sin(ang)*30,h=srcH(u);FXE('muz',[ox|0,oy|0,h|0,+ang.toFixed(2),14]);
    const p=_PRJPOOL.length?_PRJPOOL.pop():{};p.x=ox;p.y=oy;p.tx=tx;p.ty=ty;p.tgt=null;p.p=0;p.len=Math.max(Math.hypot(tx-ox,ty-oy),1);p.spd=330;p.dmg=dmg;p.wpn='shell';p.splash=spl;p.team=team;p.src=u;p.done=false;p.jm=0;p.rocket=0;p.icChk=0;p.wp=0;p.iads=0;p._retried=0;G.proj.push(p);
    FXE('pj',[ox|0,oy|0,h|0,tx|0,ty|0,Math.round(typeof groundH==='function'?groundH(tx,ty):0),330,'shell',0]);};
  for(const id of ids||[]){const u=G.byId.get(id);if(!u||u.dead||u.isB||u.team!==team||u.kind!=='ship'||u.inTun||u.stun>G.t||(u.navbT||0)>G.t)continue;
    const d=Math.hypot(x-u.x,y-u.y),mr=Math.max(850,rngOf(u)*1.55);if(d>mr){setMove(u,x,y,'move');if(!warn){warn=true;log(team,'Warship moving into naval bombardment range.','w');}continue;}
    u.navbT=G.t+NAVB_CD;const sdmg=105*(fc?1.2:1)*dmgOut(u);did=true;launch1(u,sdmg);for(let i=1;i<5;i++)_tmPush(.28*i,()=>launch1(u,sdmg));FXE('txt',[u.x|0,u.y|0,'NAVAL BARRAGE',team,-2]);log(team,`${u.s.name}: firing offshore naval bombardment salvo!`,'g');}return did;}
function doAirPatrol(team,ids,x,y){const px=Math.max(80,Math.min(MAPW-80,x)),py=Math.max(80,Math.min(MAPH-80,y));let did=false;
  for(const id of ids||[]){const u=G.byId.get(id);if(!u||u.dead||u.isB||u.team!==team||u.kind!=='jet'||u.inTun)continue;
    u.defend=null;u.target=null;u.guard=null;u.airPat={x:px,y:py,r:AIRPAT_R,a:(u.id*1.7)%6.2832};u.order={type:'airpat',x:px,y:py};
    if(u.state==='park'&&u.ammo>0&&!(u.stun>G.t)&&wxNow().air!==0){u.state='fly';u.landed=false;}did=true;}
  if(did)log(team,'Fighters scrambled to guard airspace (CAP patrol).','g');return did;}

/* ---------- electronic warfare: minimap jamming + radar spoof ----------
   VIEW DATA ONLY. The spoof's ghost contacts and the jamming blackout only change what enemy players see on their
   minimap: no unit is created, nothing can target a ghost, and the AI never reads them. The spoof itself is a normal
   player order ('spoof', host-authoritative); ewView(team) is what each team sees, sent to clients in the team message. */
const SPOOF_CD=60,SPOOF_T=20,SPOOF_SPD=38;
function doSpoof(u){if(!u||u.dead||u.isB||!u.s||!u.s.jam||u.inTun||u.spfT>G.t)return false;
  // the fake column heads for the nearest enemy building (map centre if none is known)
  let tx=MAPW/2,ty=MAPH/2,bd=1e18;for(const e of G.ents){if(e.dead||!e.isB||ally(e.team,u.team))continue;const d=(e.x-u.x)**2+(e.y-u.y)**2;if(d<bd){bd=d;tx=e.x;ty=e.y;}}
  const dx=tx-u.x,dy=ty-u.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,n=3+(simRand()<.5?1:0),g=[];
  for(let i=0;i<n;i++){const side=(i-(n-1)/2)*34+simRnd(-10,10),ahead=simRnd(90,150)-i*22,v=SPOOF_SPD*simRnd(.9,1.1);
    g.push([Math.max(0,Math.min(MAPW,u.x+ux*ahead-uy*side)),Math.max(0,Math.min(MAPH,u.y+uy*ahead+ux*side)),ux*v,uy*v]);}
  (G.spoofs=G.spoofs||[]).push({team:u.team,t0:G.t,t1:G.t+SPOOF_T,g});u.spfT=G.t+SPOOF_CD;
  log(u.team,'Radar spoof active: fake contacts are moving on the enemy radar for 20 seconds.','');return true;}
function ewTick(dt){if(typeof mwActiveTick==='function')mwActiveTick(dt);if(G.spoofs&&G.spoofs.length){const S=G.spoofs;let w=0;for(let i=0;i<S.length;i++)if(S[i].t1>G.t)S[w++]=S[i];S.length=w;}
  // AI: now and then an EW truck near the enemy spoofs (roughly once a minute while in contact)
  if(G.aur&&G.aur.jam.length&&simRand()<dt*G.aur.jam.length/25)for(let ai=0;ai<G.aur.jam.length;ai++){const a=G.aur.jam[ai],T=G.teams[a.team];if(!T||!T.ai)continue;const u=G.byId.get(a.id);if(!u||u.spfT>G.t)continue;
    const nn=G.hash?nearbyN(u.x,u.y,900,_AI_N):G.ents.length,arr=G.hash?_AI_N:G.ents;
    for(let ei=0;ei<nn;ei++){const e=arr[ei];if(!e.dead&&!ally(e.team,a.team)&&e.team>=0&&Math.abs(e.x-u.x)<900&&Math.abs(e.y-u.y)<900){doSpoof(u);break;}}}}
// what team tm's minimap shows: j = enemy jamming bubbles that cover any of its side's units or buildings (blacked out),
// g = ghost contacts [x,y,vx,vy,secondsLeft,flag,team]; flag 1 = recognised as fake (the team has a working Strike
// Center), 2 = the team's own spoof (shown faintly so the player sees it working)
function ewView(tm){const C=G._ewv||(G._ewv=[]);const h=C[tm];if(h&&h.t===G.t)return h;const j=[],g=[],cd=[];
  const E=G.ents,en=E.length;
  if(G.aur&&G.aur.jam.length){const jm=G.aur.jam;for(let ai=0;ai<jm.length;ai++){const a=jm[ai];if(ally(a.team,tm))continue;const r2=a.r*a.r,nn=G.hash?nearbyN(a.x,a.y,a.r,_AI_N):en,arr=G.hash?_AI_N:E;for(let ei=0;ei<nn;ei++){const e=arr[ei];if(!e.dead&&ally(e.team,tm)&&(e.x-a.x)*(e.x-a.x)+(e.y-a.y)*(e.y-a.y)<r2){const J=G.byId.get(a.id);if(J&&seenBy(tm,J))j.push([a.x|0,a.y|0,a.r]);else j.push([Math.round(e.x/100)*100,Math.round(e.y/100)*100,a.r]);break;}}}}
  const spf=G.spoofs;if(spf&&spf.length){let anyUpl=false;for(let ti=0;ti<G.teams.length;ti++){const A=G.teams[ti];if(A&&A._upl&&ally(A.id,tm)){anyUpl=true;break;}}
    for(let pi=0;pi<spf.length;pi++){const p=spf[pi],fr=ally(p.team,tm)?2:(anyUpl?1:0),dt=G.t-p.t0,pg=p.g;for(let qi=0;qi<pg.length;qi++){const q=pg[qi];g.push([Math.round(q[0]+q[2]*dt),Math.round(q[1]+q[3]*dt),+q[2].toFixed(1),+q[3].toFixed(1),+(p.t1-G.t).toFixed(1),fr,p.team]);}}}
  for(let ei=0;ei<en;ei++){const e=E[ei];if(e.team===tm&&!e.dead&&e.spfT>G.t)cd.push([e.id,+(e.spfT-G.t).toFixed(1)]);}
  return C[tm]={t:G.t,rt:G.t,j,g,cd};}

/* ---------- vision ---------- */
const VISMAX=720,_visAM=[],_AI_N=[],_AI_N2=[];
function updateVis(slice){if(slice===undefined||!G.hash)buildHash();const N=G.teams.length,E=G.ents,en=E.length,H=G.hash,TS=G.teams;
  const wxVis=wxNow().vis,tl=G.todM?todLvl():0;let maxVR=0,maxSpotBase=170;
  for(let i=0;i<en;i++){const e=E[i];if(!e.dead){if(slice===undefined||e._vr===undefined||((i&3)===slice))e._vr=visR(e,wxVis,tl);if(e._vr>maxVR)maxVR=e._vr;
    if(!e.isB&&e.s){if(e.kind==='cbr'||e.s.airSpot){if(360>maxSpotBase)maxSpotBase=360;}else if(e.s.uav){if(340>maxSpotBase)maxSpotBase=340;}else if(maxSpotBase<260&&(e.s.cls==='drone'||e.s.cls==='heli'||e.s.cls==='jet'||e.s.recon))maxSpotBase=260;if(e.s.sonar&&e.s.sonar>maxSpotBase)maxSpotBase=Math.min(VISMAX,e.s.sonar);}}}
  let maxDetM=1;for(let o=0;o<N;o++){const dm=upgT(TS[o],'detect')*(typeof ldDet==='function'?ldDet(o):1);if(dm>maxDetM)maxDetM=dm;}
  const maxDet=Math.min(VISMAX,maxSpotBase*maxDetM);
  let vAM=G._visAM;if(!H||!vAM){_visAM.length=N;for(let a=0;a<N;a++){let m=0;for(let b=0;b<N;b++)if(sameTm(a,b))m|=1<<b;_visAM[a]=m;}vAM=_visAM;}
  const ALL=(1<<N)-1,allVM=H?H.allVM:ALL,hasAnySmk=!!(G.bfN||(G.smokes&&G.smokes.length)),anySmk=!!(G.smokes&&G.smokes.length);
  const head=H&&H.head,next=H&&H.next,ref=H&&H.ref,VM=H&&H.VM,hn=H?H.n:0,hasO=H?H.O.size>0:false,srB=Math.min(VISMAX,maxVR);
  for(let i=0;i<en;i++){const e=E[i];if(e.dead)continue;
    if(slice!==undefined&&e.vs&&e.vs.length===N&&((i&3)!==slice))continue;
    if(!e.vs||e.vs.length!==N){e.vs=new Array(N).fill(false);e._vsm=-1;}
    let seen=e.team>=0?(vAM[e.team]|(1<<e.team)):(1<<-1);const hid=hiddenNow(e,anySmk);
    if(seen!==ALL){
      if((seen&allVM)!==allVM){const sr=(hid?(e.s&&e.s.sub?VISMAX:maxDet):srB)+e.r;
        if(!H){const nn=nearbyN(e.x,e.y,sr,NB2);for(let j=0;j<nn;j++){const m=NB2[j],need=m.team>=0?(vAM[m.team]&~seen):0;if(!need)continue;const dx=m.x-e.x,dy=m.y-e.y,d2=dx*dx+dy*dy;
          if(!hid){const R=(m._vr||visR(m,wxVis,tl))+e.r;if(d2<R*R&&!(hasAnySmk&&m.s&&m.s.dom!=='air'&&smokeBlock(m.x,m.y,e.x,e.y)))seen|=need;}else{for(let o=0;o<N;o++)if(need&(1<<o)){const R=(e.s.sub?(sonarOf(m)||detR(o,m,e)):e.s.spy?(m.isB?0:m.s&&(m._inf!==undefined?m._inf:isInf(m.s))?POL.SPY_SPOT:m.s&&(m.s.recon||m.s.uav)?detR(o,m,e):0):detR(o,m,e))+e.r;if(R>e.r&&d2<R*R)seen|=1<<o;}}
          if((seen&allVM)===allVM)break;}}
        else{const x0=Math.floor((e.x-sr)/HC)+1,x1=Math.floor((e.x+sr)/HC)+1,y0=Math.floor((e.y-sr)/HC)+1,y1=Math.floor((e.y+sr)/HC)+1;
          for(let cy=y0;cy<=y1&&(seen&allVM)!==allVM;cy++){const row=cy*HW;for(let cx=x0;cx<=x1&&(seen&allVM)!==allVM;cx++){const k=cx+row;
            if(k>=0&&k<hn){if(!(VM[k]&~seen))continue;for(let j=head[k];j!==-1;j=next[j]){const m=ref[j],need=m.team>=0?(vAM[m.team]&~seen):0;if(!need)continue;const dx=m.x-e.x,dy=m.y-e.y,d2=dx*dx+dy*dy;
              if(!hid){const R=(m._vr||visR(m,wxVis,tl))+e.r;if(d2<R*R&&!(hasAnySmk&&m.s&&m.s.dom!=='air'&&smokeBlock(m.x,m.y,e.x,e.y)))seen|=need;}else{for(let o=0;o<N;o++)if(need&(1<<o)){const R=(e.s.sub?(sonarOf(m)||detR(o,m,e)):e.s.spy?(m.isB?0:m.s&&(m._inf!==undefined?m._inf:isInf(m.s))?POL.SPY_SPOT:m.s&&(m.s.recon||m.s.uav)?detR(o,m,e):0):detR(o,m,e))+e.r;if(R>e.r&&d2<R*R)seen|=1<<o;}}
              if((seen&allVM)===allVM)break;}}
            else if(hasO){const a=H.O.get(k);if(a)for(let j=0;j<a.length;j++){const m=a[j],need=m.team>=0?(vAM[m.team]&~seen):0;if(!need)continue;const dx=m.x-e.x,dy=m.y-e.y,d2=dx*dx+dy*dy;
              if(!hid){const R=(m._vr||visR(m,wxVis,tl))+e.r;if(d2<R*R&&!(hasAnySmk&&m.s&&m.s.dom!=='air'&&smokeBlock(m.x,m.y,e.x,e.y)))seen|=need;}else{for(let o=0;o<N;o++)if(need&(1<<o)){const R=(e.s.sub?(sonarOf(m)||detR(o,m,e)):e.s.spy?(m.isB?0:m.s&&(m._inf!==undefined?m._inf:isInf(m.s))?POL.SPY_SPOT:m.s&&(m.s.recon||m.s.uav)?detR(o,m,e):0):detR(o,m,e))+e.r;if(R>e.r&&d2<R*R)seen|=1<<o;}}
              if((seen&allVM)===allVM)break;}}}}}}
      if(seen!==ALL)for(let o=0;o<N;o++){if(seen&(1<<o))continue;const rv=TS[o].reveals;for(let j=0;j<rv.length;j++){const r=rv[j],dx=r.x-e.x,dy=r.y-e.y;if(dx*dx+dy*dy<r.r*r.r){seen|=1<<o;break;}}
        if(!(seen&(1<<o))&&e.cbrT>G.t&&(G.cbrTeams&(1<<o)))seen|=1<<o;
        if(!(seen&(1<<o))&&G.radScans&&G.radScans.length&&!(e.s&&e.s.sub))for(let j=0;j<G.radScans.length;j++){const rs=G.radScans[j];if(rs.t>G.t&&ally(rs.team,o)){const dx=e.x-rs.x,dy=e.y-rs.y,rr=rs.r+e.r;if(dx*dx+dy*dy<=rr*rr&&Math.abs(angDiff(rs.a,Math.atan2(dy,dx)))<=rs.arc*.5){seen|=1<<o;break;}}}}}
    if(seen!==ALL&&!e.isB&&e.team>=0&&e.s&&e.s.dom==='air')seen|=blocRadar(e);   /* Western bloc shared radar picture */
    if(G.sandbox)seen|=1;
    if(e._vsm!==seen){e._vsm=seen;for(let o=0;o<N;o++){const v=!!(seen&(1<<o));e.vs[o]=v;if(v&&e.isB&&o!==e.team)e.sn=(e.sn|0)|(1<<o);}}
    e.vis=!!(seen&(1<<ME))||(e.isB&&!!((e.sn|0)&(1<<ME)));e.hid=hid;}}

/* ---------- AI ---------- */
const AIORDER=['barracks','factory','turret','tunnel','airfield','sam','uplink','shipyard','tunnel','turret','factory','barracks','sam','sam','turret','turret'];
function aiFindSpot(id,kind,anchor){const s=bstats(G.teams[id].fac,kind);
  if(STRUCT[kind].shore){for(let k=0;k<160;k++){const x=anchor.x+simRnd(-1200,1200),y=anchor.y+simRnd(-1200,1200);if(validSpot(id,kind,x,y))return[x,y];}return null;}
  const h=s.size/2,lanes=[],own=[];vsLists();const VB=G.vsB;
  for(let i=0;i<VB.length;i++){const e=VB[i];if(e.dead||e.team!==id)continue;own.push(e);if(e.kind==='hq'||e.kind==='depot')for(let fi=0;fi<G.fields.length;fi++){const f=G.fields[fi];if(f.amt>0&&dist2(e,f)<562500)lanes.push([e.x,e.y,f.x,f.y]);}}
  const roomy=(x,y)=>{for(let li=0;li<lanes.length;li++){const L=lanes[li];if(segDist(x,y,L[0],L[1],L[2],L[3])[0]<h+40)return false;}for(let oi=0;oi<own.length;oi++){const e=own[oi],g=(e.size+s.size)/2+44;if(Math.abs(e.x-x)<g&&Math.abs(e.y-y)<g)return false;}return true;};
  for(let k=0;k<110;k++){const a=simRnd(0,6.28),r=simRnd(130,k<50?430:720),x=anchor.x+Math.cos(a)*r,y=anchor.y+Math.sin(a)*r;if((k>=80||roomy(x,y))&&validSpot(id,kind,x,y))return[x,y];}return null;}
function aiSameLand(x0,y0,x1,y1){const gr=regions('ground');const c0=nearestPass('ground',Math.floor(x0/CELL),Math.floor(y0/CELL)),c1=nearestPass('ground',Math.floor(x1/CELL),Math.floor(y1/CELL));return !!(c0&&c1&&gr[c0[1]*GW+c0[0]]===gr[c1[1]*GW+c1[0]]);}
function aiExpand(T,mine,hq){const id=T.id,dz=mine.filter(e=>e.kind==='dozer'),hqs=mine.filter(e=>e.kind==='hq');
  if(hq&&dz.length<(G.t>150?2:1)&&T.credits>(dz.length?1400:800)&&!qItems(T,'hq').some(i=>i.kind==='dozer')&&T.ai.t%4===0)enqueue(id,'dozer');
  T.ai.saveHq=false;if(mine.some(e=>e.isB&&e.nd&&e.built<1))return;if(G.map.amphib&&bldAllowed(T.fac,'shipyard')&&!mine.some(e=>e.kind==='shipyard'&&e.built>=1))return;const want=1+(G.t>230?1:0)+(G.t>700?1:0);
  if(!dz.length||hqs.length>=want)return;T.ai.saveHq=true;if(T.credits<bstats(T.fac,'hq').cost+150||T.ai.t%3)return;
  const dzr=dz.find(u=>!u.order)||dz[0];vsLists();const blds=G.vsB;
  const opts=G.fields.filter(f=>f.amt>2500&&(!G.map.amphib||aiSameLand(dzr.x,dzr.y,f.x,f.y))&&blds.every(b=>(b.x-f.x)*(b.x-f.x)+(b.y-f.y)*(b.y-f.y)>422500)).sort((p,q)=>dist2(p,dzr)-dist2(q,dzr));
  for(const f of opts.slice(0,4)){for(let k=0;k<30;k++){const a=simRnd(0,6.28),r=simRnd(150,260),x=f.x+Math.cos(a)*r,y=f.y+Math.sin(a)*r;if(validSpot(id,'hq',x,y)===2){placeBld(id,'hq',x,y,dzr.id);T.ai.exp=(T.ai.exp||0)+1;return;}}}}
function aiTroops(team,ok){let best=null,bs=3;const E=G.ents,en=E.length;for(let ai=0;ai<en;ai++){const a=E[ai];if(a.dead||a.isB||a.team!==team||a.s.dom!=='ground')continue;let s=0;const nn=nearbyN(a.x,a.y,170,_AI_N);for(let i=0;i<nn;i++){const b=_AI_N[i];if(!b.dead&&!b.isB&&b.team===team&&b.s.dom==='ground'&&(a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y)<28900)s++;}if(s>bs&&(!ok||ok(a))){bs=s;best=a;}}return best;}
function aiShellOk(id){const T=G.teams[id],P=powInfo('barrage',T.fac),w=T.pw.barrage,L=Math.max(1,Math.min(3,(w&&w.lv)||1)),R=((P&&P.r)||180)*powLvVal('barrage','rm',L,1+.2*(L-1))+100,R2=R*R;
  return p=>{if(baffleAt(id,p.x,p.y))return false;const nn=nearbyN(p.x,p.y,R,_AI_N2);for(let i=0;i<nn;i++){const e=_AI_N2[i];if(!e.dead&&!e.isB&&e.s.dom==='ground'&&ally(e.team,id)&&(e.x-p.x)*(e.x-p.x)+(e.y-p.y)*(e.y-p.y)<R2)return false;}return true;};}
function aiAmbush(T,army,anchor,pb){if(T.ai.t%2||!pb.length)return;const id=T.id;let n=0;const cand=[];
  for(let i=0;i<army.length;i++){const u=army[i];if(u.amb){if(G.t-u.amb>60&&G.t-(u.lastFire||-99)>25&&G.t-(u.lastHit||-99)>20)u.amb=undefined;else n++;}
    else if(!u.order&&!u.target&&u.s.camo&&(u.x-anchor.x)*(u.x-anchor.x)+(u.y-anchor.y)*(u.y-anchor.y)<810000)cand.push(u);}
  const cap=Math.min(Math.round(4*(G.bs||1)),Math.floor(army.length*.2));if(n+2>cap||cand.length<2)return;
  let inc=null,bd=1800;const E=G.ents,en=E.length;for(let i=0;i<en;i++){const e=E[i];if(e.dead||e.isB||ally(e.team,id)||e.s.dom!=='ground'||e.s.noAttack||!e.order)continue;const d=Math.hypot(e.x-anchor.x,e.y-anchor.y);if(d<=650||d>=bd)continue;
    const g=e.order.target||e.order;if(g.x==null||Math.hypot(g.x-anchor.x,g.y-anchor.y)>d-250)continue;bd=d;inc=e;}
  let x,y,sp;if(inc&&G.t-(T.ai.ambT||-99)>20){T.ai.ambT=G.t;const f=.3,ang=Math.atan2(inc.y-anchor.y,inc.x-anchor.x),side=simRnd(-70,70);x=anchor.x+Math.cos(ang)*bd*f-Math.sin(ang)*side;y=anchor.y+Math.sin(ang)*bd*f+Math.cos(ang)*side;sp=ang;}
  else if(n+2<=Math.min(4,Math.floor((army.length-T.ai.wave)/2))&&G.t>aiFirst(T)*.6){const t=pb.find(e=>e.kind==='hq')||pb[0],ang=Math.atan2(t.y-anchor.y,t.x-anchor.x)+simRnd(-.6,.6),D=Math.min(simRnd(300,460),Math.hypot(t.x-anchor.x,t.y-anchor.y)*.4);x=anchor.x+Math.cos(ang)*D;y=anchor.y+Math.sin(ang)*D;sp=ang+1.57;}
  else return;const p=nearestPassXY('ground',x,y);if(!p)return;
  const take=Math.min(cand.length,Math.min(4,cap-n));for(let i=0;i<take;i++){const u=cand[i],o=(i-1.5)*30;setMove(u,p[0]-Math.sin(sp)*o,p[1]+Math.cos(sp)*o,'move');u.amb=G.t;u.guard=undefined;}}
function aiCluster(team,ok){let best=null,bs=-1;const E=G.ents,en=E.length;for(let ai=0;ai<en;ai++){const a=E[ai];if(a.dead||a.team!==team)continue;let s=0;const nn=nearbyN(a.x,a.y,170,_AI_N);for(let i=0;i<nn;i++){const b=_AI_N[i];if(!b.dead&&b.team===team&&(a.x-b.x)*(a.x-b.x)+(a.y-b.y)*(a.y-b.y)<28900)s+=b.isB?3:1;}if(s>bs&&(!ok||ok(a))){bs=s;best=a;}}return best;}
function aiRaid(T,army,anchor){if(T.ai.t%6!==3||G.t<150)return;const id=T.id;
  let rn=0;for(let i=0;i<army.length;i++){const u=army[i];if(u.raid&&!u.dead){if(!u.order&&!u.target)u.raid=0;else rn++;}}
  if(rn>=4)return;let hv=null,hbd=1e18;const E=G.ents,en=E.length;for(let i=0;i<en;i++){const e=E[i];if(e.dead||e.kind!=='harv'||ally(e.team,id)||!seenBy(id,e))continue;const d=dist2(e,anchor);if(d<hbd&&(!G.map.amphib||aiSameLand(anchor.x,anchor.y,e.x,e.y))){hbd=d;hv=e;}}if(!hv)return;
  const cand=[];for(let i=0;i<army.length&&cand.length<4;i++){const u=army[i];if(!u.order&&!u.target&&!u.amb&&!u.raid&&u.s.dom==='ground'&&!u.s.noAttack&&(u.x-anchor.x)*(u.x-anchor.x)+(u.y-anchor.y)*(u.y-anchor.y)<810000)cand.push(u);}
  if(cand.length<3)return;for(let i=0;i<cand.length;i++){cand[i].raid=1;setMove(cand[i],hv.x,hv.y,'amove');}aiStat(T.ai,'raid');}
function aiFoe(T,anchor){vsLists();const VB=G.vsB,TS=G.teams,alive=[];
  for(let ti=0;ti<TS.length;ti++){const O=TS[ti];if(ally(O.id,T.id))continue;for(let bi=0;bi<VB.length;bi++){const b=VB[bi];if(!b.dead&&b.team===O.id){alive.push(b);break;}}}
  if(!alive.length)return T.id===0?1:0;
  if(T.ai.foe!=null&&T.ai.t%20){for(let i=0;i<alive.length;i++)if(alive[i].team===T.ai.foe)return T.ai.foe;}
  let best=alive[0].team,bd=1e18;for(let i=0;i<alive.length;i++){const b=alive[i],dx=b.x-anchor.x,dy=b.y-anchor.y,d=dx*dx+dy*dy;if(d<bd){bd=d;best=b.team;}}return T.ai.foe=best;}
const NV_MINW=110,NV_SEA=600;
function navSizes(){const a=regions('naval');if(G._nvs&&G._nvs.a===a)return G._nvs;const n=[];for(let i=0;i<a.length;i++)if(a[i])n[a[i]]=(n[a[i]]||0)+1;return G._nvs={a,n};}
function bodyAt(x,y){const a=regions('naval'),cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);for(let r=0;r<=2;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const X=cx+dx,Y=cy+dy;if(X<0||Y<0||X>=GW||Y>=GH)continue;const l=a[Y*GW+X];if(l)return l;}return 0;}
function coastSpot(b,x,y,R){const a=regions('naval'),g=G.grid,rc=Math.ceil(R/CELL),cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);let best=null,bd=R*R,lim=rc;
  const chk=(X,Y)=>{const i=Y*GW+X;if(a[i]!==b||g[i]!==1)return;const px=X*CELL+CELL/2,py=Y*CELL+CELL/2,d=(px-x)**2+(py-y)**2;if(d<bd){bd=d;best=[px,py];lim=Math.min(rc,Math.ceil(Math.sqrt(bd)/CELL)+1);}};
  for(let r=0;r<=lim;r++){const x0=Math.max(0,cx-r),x1=Math.min(GW-1,cx+r),y0=cy-r,y1=cy+r;
    if(y0>=0&&y0<GH)for(let X=x0;X<=x1;X++)chk(X,y0);
    if(r>0&&y1>=0&&y1<GH&&y1!==y0)for(let X=x0;X<=x1;X++)chk(X,y1);
    if(r>0){const ry0=Math.max(0,y0+1),ry1=Math.min(GH-1,y1-1),lx=cx-r,rx=cx+r;
      if(lx>=0&&lx<GW)for(let Y=ry0;Y<=ry1;Y++)chk(lx,Y);
      if(rx>=0&&rx<GW&&rx!==lx)for(let Y=ry0;Y<=ry1;Y++)chk(rx,Y);}}
  return best;}
function navCoast(M,S){if(M.sh)return M.sh;const n=S.n;let any=false;for(let b=1;b<n.length;b++)if(n[b]>=NV_MINW){any=true;break;}
  if(!any)return M.sh=[];
  const g=G.grid,a=S.a,seen=new Uint8Array(GW*GH),sh=[];
  for(let cy=0;cy<GH;cy++){const row=cy*GW;for(let cx=0;cx<GW;cx++){const i=row+cx;if(g[i]!==1)continue;const b=a[i];if(!(n[b]>=NV_MINW))continue;
    if(cx>0&&cx<GW-1&&cy>0&&cy<GH-1&&g[i-1]===1&&g[i+1]===1&&g[i-GW]===1&&g[i+GW]===1)continue;
    for(let dy=-2;dy<=2;dy++){const ny=cy+dy;if(ny<2||ny>GH-3)continue;for(let dx=-2;dx<=2;dx++){const nx=cx+dx;if(nx<2||nx>GW-3)continue;const ni=ny*GW+nx;if(g[ni]===0&&!seen[ni]){seen[ni]=1;sh.push(ni,b);}}}}}
  return M.sh=sh;}
function aiNavyPlan(T,anchor){const C=G._nvp||(G._nvp={});let P=C[T.id];if(P&&T.ai.t-P.t<30&&P.ax===anchor.x&&P.ay===anchor.y)return P;
  const S=navSizes(),gr=regions('ground');let M=G._nvm;if(!M||M.a!==S.a||M.g!==gr)M=G._nvm={a:S.a,g:gr,sp:new Map(),rc:new Map(),sh:null};
  const sk=anchor.x+','+anchor.y;let spots=M.sp.get(sk);if(!spots){spots=aiNavySpots(S,gr,anchor,M);M.sp.set(sk,spots);}
  const b=spots.length?spots[0][3]:0,size=b?S.n[b]:0;
  let reach=size>=NV_SEA;if(b&&!reach)for(const e of G.ents){if(e.dead||!e.isB||ally(e.team,T.id))continue;const rk=b+':'+e.id;let r=M.rc.get(rk);if(r===undefined){r=!!coastSpot(b,e.x,e.y,520);M.rc.set(rk,r);}if(r){reach=true;break;}}
  return C[T.id]={t:T.ai.t,ax:anchor.x,ay:anchor.y,b,big:size>=NV_SEA,ok:!!b&&reach&&!(P&&P.fail>4),fail:P?P.fail:0,
    spots:spots.filter(s=>s[3]===b).slice(0,90).map(s=>[s[1],s[2]]),home:b?coastSpot(b,anchor.x,anchor.y,2300*WK):null};}
const _NVS_D=new Float64Array(90),_NVS_X=new Float64Array(90),_NVS_Y=new Float64Array(90);
function aiNavySpots(S,gr,anchor,M){const R=2100*WK,R2=R*R,gh=nearestPassXY('ground',anchor.x,anchor.y),home=gh?gr[Math.floor(gh[1]/CELL)*GW+Math.floor(gh[0]/CELL)]:0,sh=navCoast(M||G._nvm,S),ax=anchor.x,ay=anchor.y;
  let bestD2=R2+1,bestB=0;
  for(let k=0;k<sh.length;k+=2){const i=sh[k],b=sh[k+1];if(home&&gr[i]!==home)continue;
    const px=(i%GW)*CELL+CELL*.5,py=((i/GW)|0)*CELL+CELL*.5,dx=px-ax,dy=py-ay,d2=dx*dx+dy*dy;
    if(d2<=R2&&d2<bestD2){bestD2=d2;bestB=b;}}
  if(!bestB)return [];
  let n=0,maxD2=-1,maxI=0;
  for(let k=0;k<sh.length;k+=2){if(sh[k+1]!==bestB)continue;const i=sh[k];if(home&&gr[i]!==home)continue;
    const px=(i%GW)*CELL+CELL*.5,py=((i/GW)|0)*CELL+CELL*.5,dx=px-ax,dy=py-ay,d2=dx*dx+dy*dy;
    if(d2>R2)continue;
    if(n<90){_NVS_D[n]=d2;_NVS_X[n]=px;_NVS_Y[n]=py;if(d2>maxD2){maxD2=d2;maxI=n;}n++;}
    else if(d2<maxD2){_NVS_D[maxI]=d2;_NVS_X[maxI]=px;_NVS_Y[maxI]=py;maxD2=-1;for(let q=0;q<90;q++)if(_NVS_D[q]>maxD2){maxD2=_NVS_D[q];maxI=q;}}}
  const spots=new Array(n);for(let q=0;q<n;q++)spots[q]=[Math.sqrt(_NVS_D[q]),_NVS_X[q],_NVS_Y[q],bestB];
  spots.sort((p,q)=>p[0]-q[0]);return spots;}
function aiNavyBuild(T,mine,anchor){T.ai.nvW=false;const D=DIFF[T.ai.d??1],id=T.id;const nvCap=G.map.amphib?Math.max(D.nvCap,3):D.nvCap,nvAt=G.map.amphib?Math.min(D.nvAt,25):D.nvAt;if(!G.map.hasWater||!nvCap||!bldAllowed(T.fac,'shipyard')||G.t<nvAt)return;
  if(mine.some(e=>e.kind==='shipyard')||!reqMet(id,'shipyard')||!mine.some(e=>e.kind==='dozer'))return;const P=aiNavyPlan(T,anchor);if(!P.ok)return;
  T.ai.nvW=true;if(mine.some(e=>e.isB&&e.built<1)||T.credits<bstats(T.fac,'shipyard').cost||(!G.map.amphib&&T.ai.t%3))return;
  for(const [x,y] of P.spots)if(validSpot(id,'shipyard',x,y)){placeBld(id,'shipyard',x,y);if(!(T.ai.st&&T.ai.st.yardT))aiStat(T.ai,'yardT',Math.round(G.t));return;}if(++P.fail>4)P.ok=false;}
// One coastal missile battery (two on Hard) beside the AI's shipyard once its navy is under way
function aiCoastBuild(T,mine,anchor){const D=DIFF[T.ai.d??1];const nvCap=G.map.amphib?Math.max(D.nvCap,3):D.nvCap,nvAt=G.map.amphib?Math.min(D.nvAt,25):D.nvAt;if(!G.map.hasWater||!nvCap||!bldAllowed(T.fac,'coast')||T.ai.t%5||G.t<nvAt+60)return;const yd=mine.find(e=>e.kind==='shipyard'&&e.built>=1);if(!yd)return;
  if(mine.filter(e=>e.kind==='coast').length>=(nvCap>6?2:1)||!reqMet(T.id,'coast')||T.credits<bstats(T.fac,'coast').cost+400||!mine.some(e=>e.kind==='dozer')||mine.some(e=>e.isB&&e.built<1))return;
  const P=aiNavyPlan(T,anchor);if(!P.ok)return;for(const [x,y] of P.spots){const d=Math.hypot(x-yd.x,y-yd.y);if(d>420||d<100)continue;if(validSpot(T.id,'coast',x,y)){placeBld(T.id,'coast',x,y);return;}}}
// what the Shipyard should build next (null = fleet is big enough)
function aiNavyPick(T,mine,opts,anchor){const D=DIFF[T.ai.d??1],P=(G._nvp||{})[T.id]||aiNavyPlan(T,anchor),nvCap=G.map.amphib?Math.max(D.nvCap,3):D.nvCap;
  const fleet=mine.filter(e=>!e.isB&&e.s.dom==='naval'&&!e.s.noAttack),land=mine.filter(e=>!e.isB&&e.s.dom==='ground'&&!e.s.noAttack&&e.kind!=='harv').length;
  const cap=Math.max(1,Math.floor(Math.min(nvCap*(P.big?1:.5)*(G.bs||1),1+land*D.nvShare)));if(fleet.length+qItems(T,'shipyard').length>=cap)return null;
  {const n2=aiNavy2Pick(T,mine,opts,fleet);if(n2)return n2;}
  const foeNav=G.ents.filter(e=>!e.dead&&!e.isB&&e.s.dom==='naval'&&!e.s.noAttack&&!ally(e.team,T.id)).length,ships=fleet.filter(e=>e.s.cls==='ship').length+qItems(T,'shipyard').filter(i=>i.kind==='ship').length;
  const subs=fleet.filter(e=>e.s.sub).length+qItems(T,'shipyard').filter(i=>i.kind==='sub').length;if(opts.includes('sub')&&fleet.length>=2&&subs<Math.ceil(fleet.length*.25)&&(foeNav>0||G.t>600))return ['sub'];
  return [D.nvShip&&opts.includes('ship')&&ships<Math.floor((fleet.length+1)*(foeNav>fleet.length?.25:.45))?'ship':'boat'];}
function aiNavyAct(T,mine){if(T.ai.t%2)return;aiNavy2(T,mine);const fleet=mine.filter(e=>!e.isB&&e.s.dom==='naval'&&!e.s.noAttack);if(!fleet.length)return;if(!(T.ai.st&&T.ai.st.fleetT))aiStat(T.ai,'fleetT',Math.round(G.t));
  const D=DIFF[T.ai.d??1],id=T.id,P=(G._nvp||{})[id],go=(u,x,y)=>{if(u.target)return;const o=u.order;if(o&&!o.nv)return;if(o&&Math.hypot(o.x-x,o.y-y)<160)return;if(!o&&Math.hypot(u.x-x,u.y-y)<120)return;setMove(u,x+simRnd(-40,40),y+simRnd(-40,40),'amove');u.order.nv=1;};
  const myB=mine.filter(m=>m.isB),byB=new Map();for(const u of fleet){const b=bodyAt(u.x,u.y);if(!b)continue;if(!byB.has(b))byB.set(b,[]);byB.get(b).push(u);}
  for(const [b,F] of byB){let cx=0,cy=0;for(const u of F){cx+=u.x;cy+=u.y;}cx/=F.length;cy/=F.length;
    // 1) enemy vessels on this water: go get them
    let foe=null,fd=1e18;for(const e of G.ents){if(e.dead||e.isB||e.s.dom!=='naval'||ally(e.team,id))continue;const d=(e.x-cx)**2+(e.y-cy)**2;if(d<fd&&bodyAt(e.x,e.y)===b){fd=d;foe=e;}}
    if(foe&&(F.length>=2||fd<900*900||foe.s.noAttack)){for(const u of F)go(u,foe.x,foe.y);continue;}
    // 2) enemies hitting our coastline: defend it
    let thr=null;if(P&&P.b===b)for(const e of G.ents){if(e.dead||e.isB||ally(e.team,id)||e.s.dom==='air')continue;if(!myB.some(m=>Math.abs(m.x-e.x)<600&&Math.abs(m.y-e.y)<600))continue;const w=coastSpot(b,e.x,e.y,240);if(w){thr=w;break;}}
    if(thr){for(const u of F)go(u,thr[0],thr[1]);continue;}
    // 3) flotilla strong enough: shell the nearest coastal enemy structure
    if(F.length>=D.nvSortie){if(!T.ai.nvTg||T.ai.nvTg.dead||T.ai.nvTb!==b||T.ai.t%20===0){T.ai.nvTg=null;const tg=G.ents.filter(e=>e.isB&&!e.dead&&!ally(e.team,id)).sort((p,q)=>((p.x-cx)**2+(p.y-cy)**2)-((q.x-cx)**2+(q.y-cy)**2));
        for(const e of tg.slice(0,40))if(coastSpot(b,e.x,e.y,470)){T.ai.nvTg=e;T.ai.nvTb=b;break;}}
      const t=T.ai.nvTg;if(t){const far=coastSpot(b,t.x,t.y,470),near=coastSpot(b,t.x,t.y,200);for(const u of F){const w=u.s.rng>=400?far:(near||far);if(w)go(u,w[0],w[1]);}continue;}}
    // 3b) offshore oil rigs nobody on our side holds: park a gunboat beside the nearest one (ships capture rigs on rock pads)
    const away=new Set();{let so=null,sd=1e18;for(const o of G.oil)if(o.sea&&!o.dead&&!ally(o.owner,id)&&bodyAt(o.x,o.y)===b){const d=(o.x-cx)**2+(o.y-cy)**2;if(d<sd){sd=d;so=o;}}
      if(so){const w=coastSpot(b,so.x,so.y,170),pick=F.filter(u=>!u.s.sub&&u.s.noAttack!==1).sort((p,q)=>((p.x-so.x)**2+(p.y-so.y)**2)-((q.x-so.x)**2+(q.y-so.y)**2))[0];if(w&&pick){go(pick,w[0],w[1]);away.add(pick);}}}
    // 4) otherwise hold on our own coast
    if(P&&P.b===b&&P.home)for(const u of F)if(!away.has(u))go(u,P.home[0],P.home[1]);}}
// Amphibious landings (Normal and Hard): on a map with open sea (not rivers), once the Shipyard stands and the army is big enough,
// the AI builds one Landing Craft, loads idle troops from home, sails to the open water closest to the enemy base and
// lands them there; they then storm the enemy HQ while the craft goes home for the next load. Hard starts sooner,
// lands more often and times the landing with its main attack. State lives in T.ai.ld (AI state; never checkpointed).
function aiLanding(T,mine,anchor,pb,launched){const D=DIFF[T.ai.d??1],id=T.id;T.ai.nvL=false;const landLv=D.land||(G.map.amphib?1:0);if(!landLv||!G.map.hasWater||!pb.length||T.ai.t%2)return;
  const P=(G._nvp||{})[id];if(!P||!P.b||!P.big||!done(id,'shipyard'))return;/* open sea only: a river crossing is a bridge's job */const R=roster(T.fac);if(!(R.shipyard||[]).includes('lander'))return;
  const amphib=!!G.map.amphib,maxTr=amphib?2:1,minArmy=amphib?5:(landLv>1?8:12),minT=amphib?75:(landLv>1?240:360),waitT=amphib?25:(landLv>1?45:80);
  const beachR=Math.max(1100,Math.round(700*WK)),tg=pb.find(e=>e.kind==='hq')||pb[0];
  const w=coastSpot(P.b,tg.x,tg.y,beachR);
  let w2=null;if(w){const a0=Math.atan2(w[1]-tg.y,w[0]-tg.x),d0=Math.max(260,Math.hypot(w[0]-tg.x,w[1]-tg.y));
    for(const sg of [1,-1]){const c2=coastSpot(P.b,tg.x+Math.cos(a0+sg*.9)*d0,tg.y+Math.sin(a0+sg*.9)*d0,beachR);
      if(c2&&Math.hypot(c2[0]-w[0],c2[1]-w[1])>=220){w2=c2;break;}}}
  const defs=[];
  if(w)for(const e of G.ents){if(e.dead||ally(e.team,id)||e.team<0)continue;
    if(e.isB&&e.kind!=='turret'&&e.kind!=='coast'&&e.kind!=='sam'&&e.kind!=='bunker')continue;
    if(!e.isB&&(e.s.noAttack||e.s.dom==='air'))continue;
    if(Math.hypot(e.x-w[0],e.y-w[1])<=480||(w2&&Math.hypot(e.x-w2[0],e.y-w2[1])<=480))defs.push(e);}
  if(defs.length&&w)defs.sort((a,b)=>Math.hypot(a.x-w[0],a.y-w[1])-Math.hypot(b.x-w[0],b.y-w[1]));
  const def=defs[0]||null;
  const trs=mine.filter(e=>e.kind==='lander'&&!e.dead),lds=T.ai.lds||(T.ai.lds={});
  for(const lid of Object.keys(lds))if(!trs.some(t=>t.id===+lid)){aiStat(T.ai,'landLost');delete lds[lid];}
  const army=mine.filter(e=>!e.isB&&e.s.dom==='ground'&&!e.s.noAttack&&!['harv','dozer','hacker'].includes(e.kind)).length;
  const qL=qItems(T,'shipyard').filter(i=>i.kind==='lander').length;
  if(trs.length+qL<maxTr&&(!T.ai.ldCd||G.t-T.ai.ldCd>=waitT)&&army>=minArmy&&G.t>=minT&&w){
    if(amphib)T.ai.nvL=true;const minCred=stats(T.fac,'lander').cost+(amphib&&!trs.length?100:300);
    if(T.credits>=minCred&&enqueue(id,'lander')){T.ai.ldCd=G.t;T.ai.nvL=false;T.ai.ld={ph:'build',t:G.t};}}
  for(const tr of trs){
    const L=lds[tr.id]||(lds[tr.id]={ph:'load',t:G.t,tr});L.tr=tr;T.ai.ld=L;
    if(L.ph==='wait'){if(G.t-L.t>=waitT&&army>=minArmy&&w){L.ph='load';L.t=G.t;}continue;}
    if(L.ph==='ret'){if(!P.home||Math.hypot(tr.x-P.home[0],tr.y-P.home[1])<320||(!tr.order&&G.t-L.t>10)||G.t-L.t>60){L.ph='load';L.t=G.t;}else if(!tr.order)setMove(tr,P.home[0],P.home[1],'move');continue;}
    if(L.ph==='load'){
      if(P.home&&!tr.order&&Math.hypot(tr.x-P.home[0],tr.y-P.home[1])>75)setMove(tr,P.home[0],P.home[1],'move');
      const cap=tr.s.cap,load=cargoLoad(tr);let want=cap-load;
      const pend=mine.filter(u=>u.order&&u.order.type==='board'&&u.order.target===tr);
      for(const u of pend)want-=cargoNeed(tr,u);
      if(want>0&&(!launched||amphib)){
        const cand=mine.filter(u=>!u.isB&&!u.order&&!u.target&&!u.amb&&!u.opW&&u.kind!=='hacker'&&u.kind!=='dozer'&&canBoard(tr,u)&&(!amphib||aiSameLand(anchor.x,anchor.y,u.x,u.y))&&Math.hypot(u.x-anchor.x,u.y-anchor.y)<1200).sort((p,q)=>dist(p,tr)-dist(q,tr));
        for(const u of cand){const need=cargoNeed(tr,u);if(need>want)continue;u.order={type:'board',target:tr,auto:1};u.target=null;u.path=null;want-=need;if(want<=0)break;}}
      if(load>=cap-1||(load>=Math.ceil(cap/2)&&(G.t-L.t>(amphib?30:50)||landLv>1&&launched))||(amphib&&load>0&&G.t-L.t>55)){
        if(!w){L.ph='wait';L.t=G.t;continue;}
        for(const u of pend)u.order=null;
        L.ph='stage';L.w=w;L.t=G.t;}
      else if(G.t-L.t>120){for(const u of pend)u.order=null;L.ph='wait';L.t=G.t;}}}
  {const staged=trs.filter(t=>lds[t.id]&&lds[t.id].ph==='stage'),loading=trs.filter(t=>lds[t.id]&&lds[t.id].ph==='load');
    if(staged.length&&w&&(!amphib||trs.length<2||staged.length>=2||loading.length===0||staged.some(t=>G.t-lds[t.id].t>=18))){
      staged.forEach((tr,idx)=>{const L=lds[tr.id],dst=(idx%2===1&&w2)?w2:w;setMove(tr,dst[0],dst[1],'move');L.ph='sail';L.w=dst;L.t=G.t;aiStat(T.ai,'landSail');});}}
  const anyWave=trs.some(t=>lds[t.id]&&(lds[t.id].ph==='stage'||lds[t.id].ph==='sail'));
  if(anyWave&&w){
    for(const u of mine){if(u.isB||u.dead||u.inTun||(u.kind!=='arty'&&u.kind!=='krb'))continue;
      if(u.target||(u.order&&!u.order.amp&&!u.order.auto))continue;
      const R=rngOf(u);let bt=null;
      for(const d of defs)if(seenBy(id,d)&&Math.hypot(d.x-u.x,d.y-u.y)<=R+320){bt=d;break;}
      if(!bt)for(const e of G.ents)if(!e.dead&&!ally(e.team,id)&&e.team>=0&&seenBy(id,e)&&Math.hypot(e.x-w[0],e.y-w[1])<560&&Math.hypot(e.x-u.x,e.y-u.y)<=R+320){bt=e;break;}
      if(bt){const dd=Math.hypot(bt.x-u.x,bt.y-u.y)-(bt.r||0);
        let ok=dd<=R+20||aiSameLand(u.x,u.y,bt.x,bt.y);
        if(!ok){const dx=bt.x-u.x,dy=bt.y-u.y,L2=Math.hypot(dx,dy)||1;
          for(const stp of [120,240,360]){const p=nearestPassXY('ground',u.x+dx/L2*stp,u.y+dy/L2*stp);
            if(p&&aiSameLand(u.x,u.y,p[0],p[1])&&Math.hypot(bt.x-p[0],bt.y-p[1])-(bt.r||0)<=R){ok=true;break;}}}
        if(ok){u.order={type:'attack',target:bt,amp:1};u.path=null;aiStat(T.ai,'ampSoften');}}
      else if(!u.order&&Math.hypot(u.x-w[0],u.y-w[1])<=R+140){setMove(u,w[0],w[1],'amove');u.order.amp=1;aiStat(T.ai,'ampSoften');}}
    const nearApp=trs.some(t=>{const l=lds[t.id];return l&&l.ph==='sail'&&l.w&&Math.hypot(t.x-l.w[0],t.y-l.w[1])<520;});
    if(T.pw&&T.pw.barrage&&T.pw.barrage.cd<=0&&(defs.length>0||nearApp)){
      const bx=def?def.x:w[0],by=def?def.y:w[1];
      if(aiShellOk(id)({x:bx,y:by})&&usePower(id,'barrage',bx,by))aiStat(T.ai,'ampSoften');}
    const ew=coastSpot(P.b,def?def.x:w[0],def?def.y:w[1],340)||w;
    for(const u of mine){if(u.isB||u.dead||u.s.dom!=='naval'||u.s.noAttack||u.s.sub||(u.s.cls!=='ship'&&u.s.cls!=='boat')||bodyAt(u.x,u.y)!==P.b)continue;
      if(def&&seenBy(id,def)&&canTarget(u.s,def)&&Math.hypot(u.x-def.x,u.y-def.y)-def.r<=rngOf(u)+200){if(!u.target)u.target=def;}
      if(!u.target&&(!u.order||u.order.nv)&&Math.hypot(u.x-ew[0],u.y-ew[1])>220){setMove(u,ew[0]+simRnd(-40,40),ew[1]+simRnd(-40,40),'amove');u.order.nv=1;u.order.amp=1;}}}
  for(const tr of trs){const L=lds[tr.id];if(!L||L.ph!=='sail')continue;
    const lw=L.w||w;if(!lw)continue;const dB=Math.hypot(tr.x-lw[0],tr.y-lw[1]),near=dB<120;
    const hotB=()=>defs.some(e=>Math.hypot(e.x-lw[0],e.y-lw[1])<=480)||pb.some(b=>Math.hypot(b.x-lw[0],b.y-lw[1])<=Math.max(600,Math.round(420*WK)));
    const hot=()=>tr.lastHit>G.t-8||nearestEnemy(tr,480,Object.assign({},tr.s,{wpn:'gun',aa:0}))||hotB();
    if(hasSmoke(tr)&&dB<280&&hot()&&popSmoke(tr))aiStat(T.ai,'ampSmokeWave');
    if(near||(!tr.order&&G.t-L.t>4)||G.t-L.t>150){if(hasSmoke(tr)&&hot()&&popSmoke(tr))aiStat(T.ai,'ampSmokeWave');const C=(tr.cargo||[]).slice();unloadTransport(tr);const off=C.filter(u=>!u.inTun);
      for(const u of off){setMove(u,tg.x+simRnd(-80,80),tg.y+simRnd(-80,80),'amove');u.flank=G.t;
        if(hasSmoke(u)&&(u.lastHit>G.t-8||nearestEnemy(u,420)||defs.some(e=>Math.hypot(e.x-u.x,e.y-u.y)<=460))&&popSmoke(u))aiStat(T.ai,'ampSmokeWave');}
      if(off.length){aiStat(T.ai,'landed');aiStat(T.ai,'landTroops',off.length);}
      if(!(tr.cargo||[]).length){if(P.home)setMove(tr,P.home[0],P.home[1],'move');L.ph=P.home?'ret':'wait';L.t=G.t;}
      else if(G.t-L.t>150){if(P.home)setMove(tr,P.home[0],P.home[1],'move');L.ph='ret';L.t=G.t;}}}}
// AI sends the nearest infantry to re-crew its own abandoned vehicles or capture the enemy's
function aiSalvage(T,mine){if(T.ai.t%3)return;for(const v of G.ents){if(v.dead||!v.aband)continue;let best=null,bd=650*650;for(const u of nearby(v.x,v.y,650,_AI_N)){if(u.isB||u.dead||u.team!==T.id||!isInf(u.s)||u.s.noAttack||u.kind==='hacker'||u.rout>G.t||u.inTun)continue;const d=(u.x-v.x)**2+(u.y-v.y)**2;if(d<bd){bd=d;best=u;}}if(best&&!(best.order&&best.order.salv===v.id)){setMove(best,v.x,v.y,'move');best.order.salv=v.id;}}}
/* ---- Hard AI plays Conquest like a smart human (DIFF.hm; Easy/Normal never run any of this). Tactics only: no money, no vision -
   it only reacts to enemy troops it can see (seenBy); enemy base buildings and towns are public map knowledge, as for the other AIs. */
const HM_CRIT={gen:1,hq:1,barracks:1,factory:1,airfield:1,shipyard:1};
function aiHmFree(army,anchor,r){return army.filter(u=>!u.order&&!u.target&&!u.amb&&!u.opW&&!u.inTun&&u.s.dom==='ground'&&!(u.rout>G.t)&&dist(u,anchor)<r);}
function aiHmSeenVal(id,x,y,r){let v=0;for(const e of nearby(x,y,r,NB))if(!e.dead&&!e.isB&&e.team>=0&&!ally(e.team,id)&&e.s&&!e.s.noAttack&&e.s.dom!=='air'&&seenBy(id,e)&&Math.hypot(e.x-x,e.y-y)<r)v+=e.s.cost||300;return v;}
function aiHmPick(free,x,y,need,max){const L=free.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)),out=[];let v=0;for(const u of L){if(out.length>=max||v>=need)break;out.push(u);v+=u.s.cost||300;}return{out,v};}
/* Missile defence + launch-site raids + coherent research (Hard) */
function aiHmSmart(T,mine,anchor,army,en,pb){const id=T.id,A=T.ai,H=A.hm||(A.hm={own:{},rs:{},rd:0});if(A.t%5!==1)return;
  const eup=pb.find(e=>e.kind==='uplink'&&e.built>=1);
  if(eup&&bldAllowed(T.fac,'sam')&&reqMet(id,'sam')&&mine.filter(e=>e.kind==='sam').length<2&&!mine.some(e=>e.isB&&e.built<1)&&T.credits>=bstats(T.fac,'sam').cost+300){const p=aiFindSpot(id,'sam',anchor);if(p&&placeBld(id,'sam',p[0],p[1]))aiStat(A,'hmSam');}
  const E=G.teams[en];if(eup&&E&&E.sup&&E.charge>=E.sup.charge*.55&&G.t>(H.upT||0)){const P=aiHmPick(aiHmFree(army,anchor,1200).filter(u=>aiCls(u.s)!=='arty'),eup.x,eup.y,3000,7);if(P.out.length>=4){H.upT=G.t+60;for(const u of P.out){u.order={type:'attack',target:eup};u.path=null;}aiStat(A,'hmUplinkRaid');}}
  if(T.credits>1500&&!(A.t%15)){const ups=upgList(T.fac).filter(k=>k!=='smug'&&k!=='gpr'&&!T.upg[k]&&(!UPG[k].req||T.upg[UPG[k].req])&&done(id,UPG[k].at)&&!T.rq[UPG[k].at]);if(ups.length){const w={barracks:0,factory:0,airfield:0};for(const u of army){const c=aiCls(u.s);w[c==='inf'?'barracks':c==='air'?'airfield':'factory']+=u.s.cost||300;}
    ups.sort((a,b)=>(w[UPG[b].at]||200)-(w[UPG[a].at]||200)||UPG[a].cost-UPG[b].cost);startResearch(id,ups[0]);}}}
/* Coordinated assault: the main body waits at a staging point until the flankers reach their swing points, then everyone hits at once */
function aiHmOp(T,pb){const A=T.ai,op=A.op;if(!op){if(A.t%10===0)for(const u of G.ents)if(u.opW&&u.team===T.id)u.opW=0;return;}const get=ids=>ids.map(i=>G.byId.get(i)).filter(u=>u&&!u.dead);const fl=get(op.fl),mn=get(op.mn);
  const tg=G.byId.get(op.tg)&&!G.byId.get(op.tg).dead?G.byId.get(op.tg):pb.find(b=>HM_CRIT[b.kind])||pb[0];
  const ready=fl.length?fl.filter(u=>!u.order).length>=fl.length*.6:true,stg=mn.filter(u=>!u.order).length>=mn.length*.5;
  if(!tg||(ready&&stg)||G.t-op.t>80||mn.some(u=>u.lastHit>G.t-2)){A.op=null;for(const u of fl.concat(mn))u.opW=0;if(!tg)return;
    const gnd=mn.filter(u=>u.s.dom==='ground');if(gnd.length)aiForm(gnd,tg.x,tg.y);for(const u of mn)if(u.s.dom!=='ground')setMove(u,tg.x+simRnd(-60,60),tg.y+simRnd(-60,60),'amove');
    for(const u of fl){setMove(u,tg.x+simRnd(-60,60),tg.y+simRnd(-60,60),'amove');u.flT=null;}aiStat(A,'hmHammer');}}
// Hard, combined arms (DIFF.ap / DIFF.ca; tactics only, no extra money or vision - it reacts only to what it can see).
// ap = protect the artillery: when enemy ground troops it can see close inside 240 of a gun, the two nearest fighting
// units turn on them and the gun steps back toward its own side to keep firing from range. Zealous nations never pull
// back (standing rule): their guns stand, only the escorts react.
// ca = air works with the ground attack: aiAirTarget gives ready jets the armed defences around the wave's target, then
// enemy guns they can see, instead of a random building.
function aiHmArms(T,army,anchor){const id=T.id,A=T.ai;if(!DIFF[A.d??1].ap||A.t%2!==1)return;const stand=msOf(T.fac).rout===0;
  for(const u of army){if(u.rt||u.inTun||u.dead||u.s.dom!=='ground'||aiCls(u.s)!=='arty'||u.rout>G.t)continue;const ur=rngOf(u);
    let th=null,td=240*240;for(const e of nearby(u.x,u.y,240,NB)){if(e.dead||e.isB||e.team<0||ally(e.team,id)||!e.s||e.s.noAttack||e.s.dom!=='ground'||!seenBy(id,e)||rngOf(e)>=ur*.8)continue;const d=(e.x-u.x)*(e.x-u.x)+(e.y-u.y)*(e.y-u.y);if(d<td){td=d;th=e;}}
    if(!th)continue;aiStat(A,'artyGuard');
    const esc=army.filter(f=>f!==u&&!f.dead&&!f.inTun&&!f.amb&&f.s.dom==='ground'&&aiCls(f.s)!=='arty'&&!(f.rout>G.t)&&f.target!==th&&canTarget(f.s,th)&&Math.abs(f.x-u.x)<450&&Math.abs(f.y-u.y)<450).sort((a,b)=>dist(a,u)-dist(b,u)||a.id-b.id).slice(0,2);
    for(const f of esc){f.order={type:'attack',target:th};f.path=null;}
    if(stand)continue;
    let ax=u.x-th.x,ay=u.y-th.y,al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;const hx=anchor.x-u.x,hy=anchor.y-u.y,hl=Math.hypot(hx,hy);if(hl>300){ax+=hx/hl*.6;ay+=hy/hl*.6;al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;}
    u.rt=G.t;setMove(u,u.x+ax*220,u.y+ay*220,'move');u.order.auto=1;aiStat(A,'artyBack');}}
function aiAirTarget(T,u,pb){const id=T.id,A=T.ai;if(!DIFF[A.d??1].ca)return null;
  const lt=A.lt&&G.t-A.lt.t<150?G.byId.get(A.lt.id):null;
  if(lt&&!lt.dead){let b=null,bd=1e9;for(const e of pb){if(e.dead||!(e.s.dmg>0)||e.kind==='sam'||!canTarget(u.s,e))continue;const d=dist(e,lt);if(d<460&&d<bd){bd=d;b=e;}}if(b){aiStat(A,'airDef');return b;}}
  let g=null,gd=1e9;for(const e of G.ents){if(e.dead||e.isB||e.team<0||ally(e.team,id)||!e.s||e.s.dom!=='ground'||aiCls(e.s)!=='arty'||isInf(e.s)||!seenBy(id,e)||!canTarget(u.s,e))continue;const d=dist(e,u);if(d<gd){gd=d;g=e;}}
  if(g){aiStat(A,'airGun');return g;}
  if(lt&&!lt.dead&&canTarget(u.s,lt)){aiStat(A,'airWave');return lt;}return null;}
// Which side is thinner for a flanking move from anchor against t: 1 / -1, or 0 = no clear difference (or not Hard).
function aiProbeSide(T,anchor,t){const id=T.id;if(!DIFF[T.ai.d??1].probe)return 0;const ang=Math.atan2(t.y-anchor.y,t.x-anchor.x),D=Math.hypot(t.x-anchor.x,t.y-anchor.y);
  const cB=Math.cos(ang)*D*.62,sB=Math.sin(ang)*D*.62,lat=Math.min(650,D*.35),lpx=Math.cos(ang+1.57)*lat,lpy=Math.sin(ang+1.57)*lat;
  const f0x=anchor.x+cB+lpx,f0y=anchor.y+sB+lpy,m0x=(f0x+t.x)*.5,m0y=(f0y+t.y)*.5;
  const f1x=anchor.x+cB-lpx,f1y=anchor.y+sB-lpy,m1x=(f1x+t.x)*.5,m1y=(f1y+t.y)*.5;
  let w0=0,w1=0;const E=G.ents;
  for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||e.team<0||ally(e.team,id)||!e.s||e.s.dom==='air')continue;
    if(e.isB?!(e.s.dmg>0):(e.s.noAttack||!seenBy(id,e)))continue;const cst=e.s.cost||300;
    const dx0=e.x-f0x,dy0=e.y-f0y,mx0=e.x-m0x,my0=e.y-m0y;
    if((dx0*dx0+dy0*dy0<314000&&Math.hypot(dx0,dy0)<560)||(mx0*mx0+my0*my0<177000&&Math.hypot(mx0,my0)<420))w0+=cst;
    const dx1=e.x-f1x,dy1=e.y-f1y,mx1=e.x-m1x,my1=e.y-m1y;
    if((dx1*dx1+dy1*dy1<314000&&Math.hypot(dx1,dy1)<560)||(mx1*mx1+my1*my1<177000&&Math.hypot(mx1,my1)<420))w1+=cst;}
  return Math.abs(w0-w1)>300?(w0<w1?1:-1):0;}
const _AI_UC=Object.create(null),_AI_FOEA=[],_AI_ORDC=new Map(),_AI_CAT_A=['shipyard','factory','barracks','airfield'],_AI_CAT_B=['shipyard','barracks','factory','airfield'],_AI_CAT_R=['airfield','shipyard','factory','barracks'],
  _AI_PW0=['nat','barrage','bounty','repair','para','recon'],_AI_PW1=['nat','bounty','barrage','repair','para','recon'],_AI_PW2=['mil','smug'],_AI_PW3=['barrage','nat','repair'],_AI_PW4=['nat','barrage','repair'],
  _AI_OPTS=[],_AI_OPTS2=[],_AI_W=[],_AI_MINE=[],_AI_FND=[],_AI_DZS=[],_AI_PB=[],_AI_ARMY=[],_AI_IDLE=[],_AI_HOME=[];
function _aiOrd(T){const d2=(T.ai.d>=2)?1:0,bt=G.battle?1:0,k=T.fac+'|'+d2+'|'+bt+'|'+(T.ai.pers||'');let v=_AI_ORDC.get(k);if(v)return v;const po=aiPers(T).ord;let o=po?[...po,...AIORDER]:AIORDER;if(bt)o=[...o.filter(x=>x!=='uplink'),...(d2?['uplink']:[])];_AI_ORDC.set(k,o);return o;}
function aiThink(T){const id=T.id,E=G.ents,enL=E.length,mine=_AI_MINE;mine.length=0;
  let hq=null,anchor=null;for(const k in _AI_UC)_AI_UC[k]=0;
  for(let i=0;i<enL;i++){const e=E[i];if(!e.isB&&e.team===id)_AI_UC[e.kind]=(_AI_UC[e.kind]|0)+1;if(e.dead||e.team!==id)continue;mine.push(e);if(e.isB){if(!anchor)anchor=e;if(e.kind==='hq'&&!hq){hq=e;anchor=e;}}}
  if(!anchor)return;const en=aiFoe(T,anchor);
  vsLists();const VB=G.vsB;for(let i=0;i<VB.length;i++){const b=VB[i];if(!b.dead&&b.team===id&&b.built>=1&&b.q&&b.q.length)for(let j=0;j<b.q.length;j++){const k=b.q[j].kind;_AI_UC[k]=(_AI_UC[k]|0)+1;}}
  T.ai.t++;aiSalvage(T,mine);aiDam(T,mine);aiMedic(T,mine);lgAI(T);
  const uc=_AI_UC;
  let harvs=0,dzN=0;for(let i=0;i<mine.length;i++){const e=mine[i];if(e.kind==='harv'&&!e.cv)harvs++;else if(e.kind==='dozer')dzN++;}
  const _teNoHarv=G&&G.battle&&!G.camp&&!G.noTe&&typeof ECON_TERR!=='undefined'&&!ECON_TERR.startingFob.harvestersEnabled;
  if(hq&&!qItems(T,'hq').length){if(_teNoHarv){if(!dzN)enqueue(id,'dozer');}else if(!harvs)enqueue(id,'harv');else if(!dzN)enqueue(id,'dozer');else if(harvs<3+(G.t>300?1:0))enqueue(id,'harv');}
  aiExpand(T,mine,hq);
  {const fnd=_AI_FND,dzs=_AI_DZS;fnd.length=0;dzs.length=0;for(let i=0;i<mine.length;i++){const e=mine[i];if(e.isB&&e.nd&&e.built<1)fnd.push(e);else if(e.kind==='dozer')dzs.push(e);}
    for(let bi=0;bi<fnd.length;bi++){const b=fnd[bi];let busy=false,fr=null,bd=1e18;for(let di=0;di<dzs.length;di++){const u=dzs[di];if(u.order&&u.order.type==='build'&&u.order.target===b){busy=true;break;}if((!u.order||u.order.type!=='build')&&!(u.dzFlee>G.t)){const d=(u.x-b.x)*(u.x-b.x)+(u.y-b.y)*(u.y-b.y);if(d<bd){bd=d;fr=u;}}}if(!busy&&fr){fr.order={type:'build',target:b};fr.path=null;}}}
  // protect the builders: while an AI Construction Vehicle works on a foundation, up to 3 idle fighters stand guard at it; a dozer under fire backs off to the HQ (its building pauses) and returns when clear
  if(T.ai.t%3===1){for(let di=0;di<mine.length;di++){const d=mine[di];if(d.kind!=='dozer'||!d.order||d.order.type!=='build')continue;const b=d.order.target;if(!b||b.dead)continue;let foe=null,fd=260*260;const nn=nearbyN(d.x,d.y,260,_AI_N);for(let i=0;i<nn;i++){const e=_AI_N[i];if(e.dead||e.isB||e.team===id||ally(e.team,id)||e.team<0||!e.s||e.s.noAttack)continue;const q=(e.x-d.x)*(e.x-d.x)+(e.y-d.y)*(e.y-d.y);if(q<fd){fd=q;foe=e;}}
    if(foe&&hq&&(hq.x-d.x)*(hq.x-d.x)+(hq.y-d.y)*(hq.y-d.y)>40000){d.dzFlee=G.t+8;d.order={type:'move',x:hq.x,y:hq.y};d.path=null;continue;}
    let g=0;for(let ui=0;ui<mine.length;ui++){if(g>=3)break;const u=mine[ui];if(u.isB||u.kind==='dozer'||u.kind==='harv'||u.kind==='hacker'||u.s.noAttack||u.s.dom!=='ground'||u.order||u.target)continue;const dd=(u.x-b.x)*(u.x-b.x)+(u.y-b.y)*(u.y-b.y);if(dd<490000){g++;if(dd>22500)setMove(u,b.x+((u.id%5)-2)*30,b.y+((u.id%3)-1)*40,'amove');}}}}
  const ORD=_aiOrd(T);   /* Battle: only Hard and Brutal build the late $5000 Strike Center, after everything else */
  while(ORD[T.ai.bi]&&(!bldAllowed(T.fac,ORD[T.ai.bi])||ORD[T.ai.bi]==='shipyard'))T.ai.bi++;
  while(ORD[T.ai.bi]&&STRUCT[ORD[T.ai.bi]]){const k=ORD[T.ai.bi];let had=0,before=0;for(let i=0;i<mine.length;i++)if(mine[i].isB&&mine[i].kind===k)had++;for(let i=0;i<T.ai.bi;i++)if(ORD[i]===k)before++;if(had<=before)break;T.ai.bi++;}
  let hasBar=false,hasFac=false,anyBuild=false,hasHarv=false,hasGenBuild=false;
  for(let i=0;i<mine.length;i++){const e=mine[i];if(e.isB){if(e.kind==='barracks')hasBar=true;else if(e.kind==='factory')hasFac=true;if(e.built<1){anyBuild=true;if(e.kind==='gen')hasGenBuild=true;}}else if(e.kind==='harv')hasHarv=true;}
  if(T.ai.bi>1&&!hasBar)T.ai.re='barracks';else if(T.ai.bi>2&&!hasFac)T.ai.re='factory';else T.ai.re=null;
  if(G.battle&&bldAllowed(T.fac,'gen')){const pw=pwrOf(id),nx=POWER.use[ORD[T.ai.bi]]||0;if(!hasGenBuild&&(pw.use>pw.make||(nx&&pw.use+nx>pw.make)))T.ai.re='gen';}   /* Battle power: a Generator before the first electronic building, keep power positive, rebuild lost ones */
  if(T.ai.re&&!anyBuild){const s=bstats(T.fac,T.ai.re);if(T.credits>=s.cost){const p=aiFindSpot(id,T.ai.re,anchor);if(p)placeBld(id,T.ai.re,p[0],p[1]);}}
  {const dps=[];let nDep=0;for(let i=0;i<mine.length;i++){const e=mine[i];if(e.kind==='depot'){dps.push(e);nDep++;}else if(e.kind==='hq')dps.push(e);}
   const dF=T.ai.depF,dc=bstats(T.fac,'depot').cost;
   let haulOk=!!(dF&&dF.amt>800&&nDep<5);
   if(haulOk)for(let i=0;i<dps.length;i++)if((dps[i].x-dF.x)*(dps[i].x-dF.x)+(dps[i].y-dF.y)*(dps[i].y-dF.y)<=360000){haulOk=false;break;}
   if(haulOk)for(let i=0;i<VB.length;i++){const e=VB[i];if(!e.dead&&!ally(e.team,id)&&(e.x-dF.x)*(e.x-dF.x)+(e.y-dF.y)*(e.y-dF.y)<640000){haulOk=false;break;}}
   const haulF=haulOk?dF:null;
   if(T.ai.t%11===5&&dps.length&&(nDep<3||haulF)&&T.credits>dc+(haulF?100:400)&&!anyBuild&&hasHarv){
     let far=haulF;if(!far){let bd=1e18;for(let fi=0;fi<G.fields.length;fi++){const f=G.fields[fi];if(f.amt<=2500)continue;const da=(f.x-anchor.x)*(f.x-anchor.x)+(f.y-anchor.y)*(f.y-anchor.y);if(da>=2250000||da>=bd)continue;let ok=true;for(let bi=0;bi<dps.length;bi++)if((dps[bi].x-f.x)*(dps[bi].x-f.x)+(dps[bi].y-f.y)*(dps[bi].y-f.y)<=270400){ok=false;break;}if(ok){bd=da;far=f;}}}
     if(haulF){T.ai.depF=null;aiStat(T.ai,'haulDepot');}if(far){const p=aiFindSpot(id,'depot',{x:far.x,y:far.y});if(p&&(p[0]-far.x)*(p[0]-far.x)+(p[1]-far.y)*(p[1]-far.y)<67600)placeBld(id,'depot',p[0],p[1]);}}}
  {let ec=0,left=0;for(let i=0;i<mine.length;i++)if(mine[i].kind==='econ')ec++;for(let i=0;i<G.fields.length;i++)left+=Math.max(0,G.fields[i].amt);left/=Math.max(1,G.fields.length*9000);
   if(T.ai.t%13===7&&ec<4&&reqMet(id,'econ')&&!anyBuild&&(G.t>480+ec*240||left<.35)&&T.credits>bstats(T.fac,'econ').cost+(left<.35?200:900)){const p=aiFindSpot(id,'econ',anchor);if(p)placeBld(id,'econ',p[0],p[1]);}}
  if(T.ai.t%15===8&&T.credits>2500){let poor=null;for(let i=0;i<G.teams.length;i++){const O=G.teams[i];if(O.id!==id&&!O.out&&sameTm(O.id,id)&&O.credits<500){if(!poor||(poor.ai&&!O.ai))poor=O;}}if(poor)giveMoney(id,poor.id,Math.min(1500,Math.round(T.credits*.3)));}
  aiNavyBuild(T,mine,anchor);aiCoastBuild(T,mine,anchor);
  const nk=T.ai.re?null:ORD[T.ai.bi];if(nk&&!reqMet(id,nk)){if(++T.ai.rq>45){T.ai.bi++;T.ai.rq=0;}}else T.ai.rq=0;if(!(G.map.amphib&&T.ai.nvW&&T.ai.bi>=1)&&nk&&reqMet(id,nk)&&!anyBuild){const s=bstats(T.fac,nk);if(T.credits>=s.cost){const p=aiFindSpot(id,nk,anchor);if(p){placeBld(id,nk,p[0],p[1]);T.ai.bi++;T.ai.nf=0;}else if(STRUCT[nk].shore||++T.ai.nf>8){T.ai.bi++;T.ai.nf=0;}}}
  let armyN=0,airN=0,vV=0,lV=0,enemyAir=0,ev=0,hasFoeFort=false,visFoeFort=null;
  const pb=_AI_PB;pb.length=0;_AI_FOEA.length=0;
  for(let i=0;i<enL;i++){const e=E[i];if(e.dead)continue;const et=e.team;
    if(et===en){if(e.isB)pb.push(e);else{if(e.s.dom==='air')enemyAir++;if(!e.s.noAttack&&e.kind!=='harv'&&e.kind!=='dozer'){_AI_FOEA.push(e);if(e.s.dom!=='naval')ev+=e.s.cost||300;}}}
    if(e.kind==='fort'&&!ally(et,id)){hasFoeFort=true;if(!visFoeFort&&e.built>=1&&seenBy(id,e))visFoeFort=e;}}
  for(let i=0;i<mine.length;i++){const e=mine[i];if(e.isB)continue;const s=e.s,k=e.kind;
    if(!s.noAttack&&s.dom!=='naval'&&k!=='harv'&&k!=='hacker'&&k!=='dozer')armyN++;
    if(s.dom==='air'&&k!=='drone'&&!s.uav&&k!=='tb2'&&!s.noAttack)airN++;
    if(s.dom==='ground'&&!s.noAttack&&k!=='harv'&&k!=='dozer'&&k!=='hacker'){lV+=s.cost;if(isVeh(s))vV+=s.cost;}}
  const thin=armyN<Math.max(6,Math.round(T.ai.wave*.5));
  const reserve=Math.max((!(G.map.amphib&&T.ai.nvW&&T.ai.bi>=1)&&nk&&reqMet(id,nk)&&(!thin||nk==='barracks'||nk==='factory'))?bstats(T.fac,nk).cost*(T.ai.bi<6?1:.6):0,T.ai.saveHq&&!thin?bstats(T.fac,'hq').cost*.8:0,T.ai.nvW&&(G.map.amphib||!thin)?bstats(T.fac,'shipyard').cost*(G.map.amphib?1:.8):0,T.ai.nvL?stats(T.fac,'lander').cost+100:0);
  const DC=DOCT[T.fac]||{},R=roster(T.fac);
  for(let ci=0;ci<2;ci++){const bs=prodBlds(id,ci===0?'barracks':'factory');for(let bi=0;bi<bs.length;bi++){const q=bs[bi].q;if(q)for(let qi=0;qi<q.length;qi++){const s=stats(T.fac,q[qi].kind);if(s.dom!=='ground'||s.noAttack)continue;lV+=s.cost;if(isVeh(s))vV+=s.cost;}}}
  const wantVeh=!thin&&done(id,'factory')&&vV<lV*.33;let vSv=0;
  const wantAir=!!DIFF[T.ai.d??1].air&&!thin&&G.t>300&&done(id,'airfield')&&armyN>=10&&airN<Math.max(1,Math.min(Math.round(3*(G.bs||1)),Math.floor(armyN/8)));let aSv=0;
  const catOrd=wantAir?_AI_CAT_R:wantVeh?_AI_CAT_A:_AI_CAT_B;
  const persMix=aiPers(T).mix;
  const _AI_ONCE={cbr:1,overlord:1,ac130:1,dcarrier:1,carrier:1,hero:1,cleric:1,idome:2,ew:2,recon:2,officer:2,commissar:2,raidlead:2,tb2:2,medic:3,sapper:3,mortar:3,krb:3,atgm:4,saka:4,atk:4,fpvt:4};
  for(let coi=0;coi<4;coi++){const cat=catOrd[coi],qb=qPick(id,cat);if(!qb||(qb.q?qb.q.length:0)>=Math.ceil(DIFF[T.ai.d??1].q*(G.bs||1)))continue;const qbFac=(qb.ofac&&FACTIONS[qb.ofac])?qb.ofac:T.fac,RQ=qbFac===T.fac?R:roster(qbFac),rCat=RQ[cat];
    let on=0,hasBmt=false;for(let i=0;i<rCat.length;i++){const k=rCat[i];if(k==='champ'||k==='spy'||BASE[k].fake)continue;if(k==='hacker'&&(uc.hacker||0)>=3)continue;if(k==='lander'||k==='airlift'||k==='ammot'||k==='c17')continue;if(_AI_ONCE[k]&&(uc[k]||0)>=1)continue;if((k==='uav'||k==='bmt')&&(uc[k]||0)>=2)continue;if(k==='bmt')hasBmt=true;_AI_OPTS[on++]=k;}
    _AI_OPTS.length=on;let opts=hasBmt?_AI_OPTS.filter(k=>k!=='bmt'||T.credits>2600):_AI_OPTS;
    if(cat==='factory'){if(enemyAir>=2){opts.unshift('aa','aa');}else{let w=0;for(let i=0;i<opts.length;i++){const k=opts[i];if(k!=='aa'||simRand()<.2)opts[w++]=k;}opts.length=w;}
      if(DC.barrage&&opts.includes('arty')&&(uc.arty||0)<Math.min(Math.round(8*(G.bs||1)),Math.max(2,Math.round(armyN*.2))))opts.unshift('arty','arty','arty');
      if(G.map.amphib){if(opts.includes('arty')&&(uc.arty||0)<Math.max(2,Math.round(armyN*.2)))opts.unshift('arty','arty');
        if(opts.includes('krb')&&T.rank>=SPEC_RANK&&(uc.krb||0)<2)opts.unshift('krb','krb');}}
    if(cat==='airfield'&&simRand()<(persMix&&persMix.air>1?.1:.5)&&!wantAir)continue;
    if(cat==='airfield'&&wantAir){_AI_OPTS2.length=0;for(let i=0;i<opts.length;i++){const o=opts[i];if(o==='jet'||o==='heli')_AI_OPTS2.push(o);}if(_AI_OPTS2.length){opts=_AI_OPTS2;}}
    if(cat==='shipyard'){opts=aiNavyPick(T,mine,opts,anchor)||[];}
    if(cat==='factory'||cat==='airfield'){let w=0;for(let i=0;i<opts.length;i++){const k=opts[i];if(k!=='drone'||simRand()<.35)opts[w++]=k;}opts.length=w;}
    if(!opts.length)continue;
    {const SG=aiSigWant(T,id,cat,armyN);if(SG.length){let pn=0;for(let i=0;i<SG.length;i++)if(opts.includes(SG[i]))_AI_OPTS2[pn++]=SG[i];if(pn){for(let i=pn-1;i>=0;i--)opts.unshift(_AI_OPTS2[i]);}}}   /* signature units (L1): the AI buys KN-25, Shahed truck, Bayraktar, FPV team on purpose */
    if(persMix&&opts.length>1){let on2=0;for(let i=0;i<opts.length;i++){const o=opts[i],w=persMix[aiCls(stats(qbFac,o))]??1,n=Math.max(1,Math.round(w*2));for(let q=0;q<n;q++)_AI_OPTS2[on2++]=o;}_AI_OPTS2.length=on2;opts=_AI_OPTS2;}
    let k=opts[Math.floor(simRand()*opts.length)];
    if((DIFF[T.ai.d??1].pick||(cat==='barracks'&&(qbFac==='CN'||qbFac==='RU')))&&(cat==='barracks'||cat==='factory')&&opts.length>1){const A=_AI_FOEA;if(A.length>=3){let tot=0;for(let oi=0;oi<opts.length;oi++){const S=stats(qbFac,opts[oi]);let v=0,c=0;for(let ai=0;ai<A.length;ai++){const e=A[ai],ec=e.s.cost||300;c+=ec;if(canTarget(S,e))v+=effOn(S,e)*ec;}const x=.25+v/Math.max(1,c);_AI_W[oi]=x*x;tot+=x*x;}
        let r=simRand()*tot;for(let i=0;i<opts.length;i++){r-=_AI_W[i];if(r<=0){k=opts[i];break;}}}}
    const sv=(cat!=='shipyard'&&T.ai.nvSv>G.t-25?stats(T.fac,'ship').cost*.7:0)+(cat==='barracks'||cat==='airfield'?vSv:0)+(cat!=='airfield'?aSv:0);if(k&&T.credits-reserve-sv>=stats(qbFac,k).cost){if(enqueue(id,k,qb.id))uc[k]=(uc[k]|0)+1;if(wantAir&&cat==='airfield')aiStat(T.ai,'airBuy');}else if(k==='ship')T.ai.nvSv=G.t;else if(wantAir&&cat==='airfield'&&k){aSv=stats(qbFac,k).cost;}else if(wantVeh&&cat==='factory'&&isVeh(stats(qbFac,k))&&!stats(qbFac,k).noAttack)vSv=stats(qbFac,k).cost;}
  if(T.credits>1700&&T.ai.t%5===0&&!DIFF[T.ai.d??1].hm){const ul=upgList(T.fac),ups=[];for(let i=0;i<ul.length;i++){const k=ul[i];if(k!=='smug'&&k!=='gpr'&&!T.upg[k]&&(!UPG[k].req||T.upg[UPG[k].req])&&done(id,UPG[k].at)&&!T.rq[UPG[k].at])ups.push(k);}if(ups.length)startResearch(id,ups[Math.floor(simRand()*ups.length)]);}
  if(!T.upg.gpr&&!FACTIONS[T.fac].tunnels&&!T.rq.hq&&done(id,'hq')&&T.credits>=UPG.gpr.cost+300){let hasTunFoe=false;for(let i=0;i<G.teams.length;i++){const O=G.teams[i];if(O.id!==id&&!ally(O.id,id)&&FACTIONS[O.fac].tunnels){hasTunFoe=true;break;}}if(hasTunFoe)startResearch(id,'gpr');}  // enemy digs tunnels: buy the radar
  if(T.sancSeen&&!T.upg.smug&&!T.rq.hq&&done(id,'hq')&&T.credits>=UPG.smug.cost+300)startResearch(id,'smug');  // sanctioned once: buy Smuggling Routes
  if(T.pw.bb&&T.pw.bb.cd<=0&&T.ai.d>=1&&T.ai.t%5===4&&G.t>=300&&T.credits>=2700&&visFoeFort)usePower(id,'bb',visFoeFort.x,visFoeFort.y);
  if(T.pw.reinf&&T.pw.reinf.cd<=0&&T.ai.d>=1&&T.ai.t%5===3&&G.t>240&&T.credits>2600){let gC=0;for(let i=0;i<mine.length;i++){const e=mine[i];if(!e.isB&&e.s.dom==='ground'&&!e.s.noAttack)gC++;}if(gC<14)usePower(id,'reinf',0,0);}   // AI calls in reinforcements when its army is thin
  if(T.pw.mil&&T.pw.mil.cd<=0&&T.ai.d>=1&&T.ai.t%5===1&&G.t>360)usePower(id,'mil',0,0);  // AI funds a militia after 6 minutes
  if(T.pw.smug&&T.pw.smug.cd<=0&&T.ai.d>=1&&T.ai.t%5===3&&G.t>240&&!smugOn(id))usePower(id,'smug',0,0);  // AI opens a smuggling route (more eagerly when sanctioned)
  aiModern(id,T,mine,en);
  if(T.rank-T.spent>0){{let did=false;if(T.pw.nat&&aiPerk(id))did=true;if(!T.pw.bb&&T.ai.d>=1&&hasFoeFort)did=buyPower(id,'bb');const po=DC.barrage?_AI_PW0:_AI_PW1;if(!did)for(let i=0;i<po.length;i++){const k=po[i];if(!T.pw[k]){did=buyPower(id,k);break;}}let allSix=true;for(let i=0;i<_AI_PW1.length;i++)if(!T.pw[_AI_PW1[i]]){allSix=false;break;}if(!did&&T.ai.d>=1&&!T.pw.sanc&&allSix)did=buyPower(id,'sanc');if(!did&&T.ai.d>=1&&allSix){for(let i=0;i<_AI_PW2.length;i++){const k=_AI_PW2[i];if(!T.pw[k]){did=buyPower(id,k);break;}}}if(!did&&T.ai.d>=1&&T.pw.mil&&T.pw.smug)for(let i=0;i<_AI_PW2.length;i++){const k=_AI_PW2[i];if(T.pw[k].lv<2&&buyPower(id,k))break;}if(!did){const pr=DC.barrage?_AI_PW3:_AI_PW4;for(let i=0;i<pr.length;i++){const k=pr[i];if(T.pw[k]&&buyPower(id,k))break;}}}}
  let _cl0=undefined;const getCl=ok=>{if(_cl0===undefined||(_cl0&&_cl0.dead))_cl0=aiCluster(en);if(!ok)return _cl0;if(_cl0&&ok(_cl0))return _cl0;return aiCluster(en,ok);};
  if(T.pw.nat&&T.pw.nat.cd<=0&&T.ai.t%5===2){const N=natPow(T.fac);const c=getCl();let hasTgt=false,gtX=0,gtY=0,gtN=0;for(let i=0;i<mine.length;i++){const u=mine[i];if(!u.isB&&u.target){hasTgt=true;if(!gtN){gtX=u.x;gtY=u.y;}gtN++;}}
    if(N.self){if(N.type==='cash'||N.type==='mercs'||hasTgt)usePower(id,'nat',0,0);}
    else if(N.type==='shield'||N.type==='smoke'||N.type==='supply'){if(gtN>=4)usePower(id,'nat',gtX,gtY);}
    else if(N.type==='partisans'){if(c)usePower(id,'nat',c.x+simRnd(-150,150),c.y+simRnd(-150,150));}
    else if(c&&(N.type!=='cyber'&&N.type!=='intel'||true))usePower(id,'nat',c.x,c.y);}
  if(T.pw.barrage&&T.pw.barrage.cd>0)T.ai.bw=null;if(T.pw.barrage&&T.pw.barrage.cd<=0&&T.ai.t%(DC.barrage?3:7)===0){const ok=aiShellOk(id),c=getCl(ok);let nearC=false;if(c)for(let i=0;i<mine.length;i++){const e=mine[i];if((e.x-c.x)*(e.x-c.x)+(e.y-c.y)*(e.y-c.y)<810000){nearC=true;break;}}if(c&&nearC)usePower(id,'barrage',c.x,c.y);
    else if(DC.barrage){if(T.ai.bw==null)T.ai.bw=G.t;const u=aiTroops(en,ok);if(u)usePower(id,'barrage',u.x,u.y);else if(c&&G.t-T.ai.bw>40)usePower(id,'barrage',c.x,c.y);if(T.pw.barrage.cd>0)T.ai.bw=null;}}
  aiHero(id,T,mine,en);ldAI(id,T,mine,en);
  if(T.pw.repair&&T.pw.repair.cd<=0){let hurtN=0,hx=0,hy=0;for(let i=0;i<mine.length;i++){const e=mine[i];if(!e.isB&&e.hp<e.max*.45){if(!hurtN){hx=e.x;hy=e.y;}hurtN++;if(hurtN>=4)break;}}if(hurtN>=4)usePower(id,'repair',hx,hy);}
  const army=_AI_ARMY;army.length=0;for(let i=0;i<mine.length;i++){const e=mine[i];if(!e.isB&&e.s.dom!=='naval'&&e.kind!=='harv'&&e.kind!=='hacker'&&e.kind!=='jet'&&e.kind!=='dozer'&&e.kind!=='ammot')army.push(e);}
  let threat=null;for(let bi=0;bi<mine.length&&!threat;bi++){const b=mine[bi];if(!b.isB)continue;const nn=nearbyN(b.x,b.y,560,_AI_N);for(let i=0;i<nn;i++){const e=_AI_N[i];if(e.dead||e.isB||ally(e.team,id))continue;if((b.x-e.x)*(b.x-e.x)+(b.y-e.y)*(b.y-e.y)<313600){threat=e;break;}}}
  if(threat)for(let i=0;i<army.length;i++){const u=army[i];if(!u.order&&!u.amb&&(u.x-anchor.x)*(u.x-anchor.x)+(u.y-anchor.y)*(u.y-anchor.y)<1210000&&canTarget(u.s,threat))setMove(u,threat.x,threat.y,'amove');}
  if((T.ai.d??1)>=1&&T.ai.t%2===0)for(let i=0;i<army.length;i++){const u=army[i],w=u.amb?3:(!u.order&&!u.target&&(u.x-anchor.x)*(u.x-anchor.x)+(u.y-anchor.y)*(u.y-anchor.y)<250000&&!u.s.noAttack&&u.s.dom==='ground'?2:0);
    if(w&&(u.aiSt==null||u.aiSt!==w)&&(u.aiSt!=null||!(u.st>=2))){if(u.aiSt==null)u.aiPrev=u.st||0;u.aiSt=w;u.st=w;}
    else if(!w&&u.aiSt!=null){u.st=u.aiPrev||0;u.aiSt=null;}}
  if(DC.covert||aiPers(T).amb)aiAmbush(T,army,anchor,pb);
  if(aiPers(T).raid)aiRaid(T,army,anchor);
  const HM=DIFF[T.ai.d??1].hm;if(HM){aiHmSmart(T,mine,anchor,army,en,pb);aiHmOp(T,pb);aiHmArms(T,army,anchor);}
  aiDugRelease(T,army);
  const idle=_AI_IDLE,home=_AI_HOME;idle.length=0;home.length=0;let hasCritPb=false;if(HM)for(let i=0;i<pb.length;i++)if(HM_CRIT[pb[i].kind]){hasCritPb=true;break;}
  for(let i=0;i<army.length;i++){const u=army[i];if(u.order||u.target||u.amb||u.opW)continue;idle.push(u);
    if(u.flT&&!u.flT.dead&&G.t-u.flank<150){setMove(u,u.flT.x+simRnd(-60,60),u.flT.y+simRnd(-60,60),'amove');u.flT=null;aiStat(T.ai,'flankIn');continue;}
    const da=(u.x-anchor.x)*(u.x-anchor.x)+(u.y-anchor.y)*(u.y-anchor.y);
    if(da>810000&&pb.length){let t=null,bd=1e18;for(let bi=0;bi<pb.length;bi++){const b=pb[bi];if(hasCritPb&&!HM_CRIT[b.kind])continue;const d=(b.x-u.x)*(b.x-u.x)+(b.y-u.y)*(b.y-u.y);if(d<bd){bd=d;t=b;}}if(t&&(!G.map.amphib||u.s.dom!=='ground'||aiSameLand(u.x,u.y,t.x,t.y)))setMove(u,t.x,t.y,'amove');}
    else if(da<=810000&&u.s.dom!=='naval')home.push(u);}
  const SM=DIFF[T.ai.d??1].retreat>1;let go=home.length>=T.ai.wave;
  if(SM&&pb.length&&G.t>aiFirst(T)){let hv=0;for(let i=0;i<home.length;i++)hv+=home[i].s.cost||300;
    if(go&&hv<ev*.8&&home.length<T.ai.wave*1.6){go=false;if(T.ai.t%10===0)aiStat(T.ai,'hold');}else if(!go&&home.length>=Math.max(6,T.ai.wave*.6)&&hv>=ev*1.3){go=true;aiStat(T.ai,'early');}}
  if(SM&&T.ai.t%2===0)for(let i=0;i<army.length;i++){const u=army[i];if(fearlessT(T,u)||u.rt||u.inTun||u.s.dom!=='ground')continue;
    const lowVeh=isVeh(u.s)&&u.hp<u.max*.28&&u.order&&u.order.type==='amove'&&!u.order.nv;
    const rgOut=DIFF[T.ai.d??1].rg&&u.order&&u.order.type==='amove'&&!u.order.nv&&(u.odds||0)>=2.5;
    if(!lowVeh&&!rgOut)continue;
    const dh2=(u.x-anchor.x)*(u.x-anchor.x)+(u.y-anchor.y)*(u.y-anchor.y);if(dh2<(lowVeh?490000:1000000))continue;
    let inBase=false;for(let bi=0;bi<pb.length;bi++)if(Math.abs(pb[bi].x-u.x)<260&&Math.abs(pb[bi].y-u.y)<260){inBase=true;break;}if(inBase)continue;
    const dh=Math.sqrt(dh2),a=Math.atan2(anchor.y-u.y,anchor.x-u.x),k=Math.min(dh-(lowVeh?420:650),520);u.rt=G.t;u.flT=null;u.cvRes=undefined;setMove(u,u.x+Math.cos(a)*k,u.y+Math.sin(a)*k,'move');u.order.auto=1;aiStat(T.ai,lowVeh?'pullback':'regroup');}
  let launched=false;if(go&&pb.length&&G.t>aiFirst(T)&&!T.ai.op){let t=null,bd=1e18;if(hasCritPb)for(let bi=0;bi<pb.length;bi++){const b=pb[bi];if(!HM_CRIT[b.kind])continue;const d=(b.x-anchor.x)*(b.x-anchor.x)+(b.y-anchor.y)*(b.y-anchor.y);if(d<bd){bd=d;t=b;}}
      if(!t){for(let bi=0;bi<pb.length;bi++)if(pb[bi].kind==='hq'){t=pb[bi];break;}if(!t)t=pb[0];}
      const landOk=!G.map.amphib||aiSameLand(anchor.x,anchor.y,t.x,t.y);
      if(!landOk){let othN=0;for(let i=0;i<home.length;i++){const u=home[i];if(u.s.dom!=='ground'){setMove(u,t.x+simRnd(-60,60),t.y+simRnd(-60,60),'amove');othN++;}}if(othN){T.ai.lt={id:t.id,t:G.t};log(en,'Enemy air force spotted moving out.','w');}}
      else{launched=true;const ang=Math.atan2(t.y-anchor.y,t.x-anchor.x),D=Math.hypot(t.x-anchor.x,t.y-anchor.y);
      const FL=DIFF[T.ai.d??1].flank,fl=FL&&home.length>=6&&D>(FL>1?700:900)?(FL>2?home.filter((u,i)=>i%2===1):home.filter((u,i)=>i%3===2&&isVeh(u.s)||i%4===3)):[];let side=simRand()<.5?1:-1,PW=0;
      if(fl.length){const ps=aiProbeSide(T,anchor,t);if(ps){side=ps;PW=1;aiStat(T.ai,'probe');}}
      const pin=FL>1&&fl.length>=6,flSet=fl.length?new Set(fl):null;
      fl.forEach((u,i)=>{const sd=pin&&(PW?i%3===2:i%2)?-side:side,fx=anchor.x+Math.cos(ang)*D*.62+Math.cos(ang+sd*1.57)*Math.min(650,D*.35),fy=anchor.y+Math.sin(ang)*D*.62+Math.sin(ang+sd*1.57)*Math.min(650,D*.35);
        setMove(u,fx+simRnd(-50,50),fy+simRnd(-50,50),'amove');u.flank=G.t;u.flT=FL>1?t:null;});if(fl.length){aiStat(T.ai,'flank');aiStat(T.ai,'flankers',fl.length);if(pin)aiStat(T.ai,'pincer');}
      const main=flSet?home.filter(u=>!flSet.has(u)):home,gnd=[],oth=[];for(let i=0;i<main.length;i++){const u=main[i];if(u.s.dom==='ground')gnd.push(u);else oth.push(u);}
      if(HM&&fl.length){const sx=anchor.x+Math.cos(ang)*D*.45,sy=anchor.y+Math.sin(ang)*D*.45;aiForm(gnd,sx,sy);for(let i=0;i<oth.length;i++)setMove(oth[i],sx+simRnd(-60,60),sy+simRnd(-60,60),'amove');for(let i=0;i<home.length;i++){home[i].opW=1;home[i].flT=null;}T.ai.op={t:G.t,tg:t.id,fl:fl.map(u=>u.id),mn:main.map(u=>u.id)};aiStat(T.ai,'hmStage');}
      else{if(gnd.length)aiForm(gnd,t.x,t.y);for(let i=0;i<oth.length;i++)setMove(oth[i],t.x+simRnd(-60,60),t.y+simRnd(-60,60),'amove');}
      T.ai.lt={id:t.id,t:G.t};if(fl.length)T.ai.flanks=(T.ai.flanks||0)+1;T.ai.wave=Math.min(T.ai.wave+Math.round(2*(G.bs||1)),Math.round(DIFF[T.ai.d??1].maxWave*(G.bs||1)));log(en,'Enemy attack force spotted moving out.','w');}}
  aiNavyAct(T,mine);aiLanding(T,mine,anchor,pb,launched);
  if(T.ai.t%6===0&&pb.length)for(let i=0;i<mine.length;i++){const u=mine[i];if(u.kind==='jet'&&u.state==='park'&&u.ammo>=u.s.ammo){const t=aiAirTarget(T,u,pb)||pb[Math.floor(simRand()*pb.length)];u.order={type:'attack',target:t};u.state='fly';u.landed=false;}}
  if(T.ai.t%4===0){let free=null,bd=1700*1700;for(let i=0;i<G.oil.length;i++){const o=G.oil[i];if(ally(o.owner,id))continue;const d=(o.x-anchor.x)*(o.x-anchor.x)+(o.y-anchor.y)*(o.y-anchor.y);if(d<bd&&(!G.map.amphib||aiSameLand(anchor.x,anchor.y,o.x,o.y))){bd=d;free=o;}}if(free){let pick=null,bestB=-1;for(let i=0;i<mine.length;i++){const u=mine[i];if(u.isB||u.order||u.target||u.amb)continue;const bp=typeof tcUnitCapBps==='function'?tcUnitCapBps(u):(u.kind==='inf'?10000:0);if(bp>bestB&&bp>0){bestB=bp;pick=u;}}if(pick)setMove(pick,free.x,free.y,'move');}}
  if(T.ai.t%7===3){let mineB=null;for(let i=0;i<G.oil.length&&!mineB;i++){const o=G.oil[i];if(!o.tb||o.owner!==id||o.dead)continue;const nn=nearbyN(o.x,o.y,220,_AI_N);for(let j=0;j<nn;j++){const e=_AI_N[j];if(!e.dead&&!e.isB&&e.team>=0&&e.team!==G.reb&&!ally(e.team,id)&&e.s.dom==='ground'&&(e.x-o.x)*(e.x-o.x)+(e.y-o.y)*(e.y-o.y)<48400){mineB=o;break;}}}
    if(mineB){let sent=0;for(let i=0;i<army.length&&sent<5;i++){const u=army[i];if(!u.order&&!u.target&&!u.amb&&u.s.dom==='ground'&&u.s.cls==='inf'&&(u.x-mineB.x)*(u.x-mineB.x)+(u.y-mineB.y)*(u.y-mineB.y)<1440000&&(!G.map.amphib||aiSameLand(u.x,u.y,mineB.x,mineB.y))){setMove(u,mineB.x,mineB.y,'amove');sent++;}}}}
  if(T.ai.t%9===0){let tgt=null,bd=1500*1500;for(let i=0;i<G.oil.length;i++){const o=G.oil[i];if(o.dead||o.owner<0||ally(o.owner,id))continue;const d=(o.x-anchor.x)*(o.x-anchor.x)+(o.y-anchor.y)*(o.y-anchor.y);if(d<bd&&(!G.map.amphib||aiSameLand(anchor.x,anchor.y,o.x,o.y))){bd=d;tgt=o;}}if(tgt){let sent=0;for(let i=0;i<army.length&&sent<4;i++){const u=army[i];if(!u.order&&!u.target&&!u.amb&&u.s.dom==='ground'&&canTarget(u.s,tgt.tg)){u.order={type:'attack',target:tgt.tg};u.path=null;sent++;}}}}
  if(T.ai.t%7===0&&DIFF[T.ai.d??1].focus){let tk=null,tc=null,bd=1500*1500;for(let i=0;i<enL;i++){const e=E[i];if(e.dead||e.isB||(e.kind!=='harv'&&e.kind!=='ammot')||e.team===id||ally(e.team,id))continue;const d=(e.x-anchor.x)*(e.x-anchor.x)+(e.y-anchor.y)*(e.y-anchor.y)-(e.kind==='ammot'?220000:0);if(d<bd&&(!G.map.amphib||aiSameLand(anchor.x,anchor.y,e.x,e.y))){bd=d;tk=e;}}
    if(!tk&&G.amCaches)for(let i=0;i<G.amCaches.length;i++){const c=G.amCaches[i];if(c.dead||c.kind==='salvage'||c.team<0||ally(c.team,id)||(c.stealth&&!(c.det&(1<<id))))continue;const d=(c.x-anchor.x)*(c.x-anchor.x)+(c.y-anchor.y)*(c.y-anchor.y);if(d<bd&&(!G.map.amphib||aiSameLand(anchor.x,anchor.y,c.x,c.y))){bd=d;tc=c;}}
    if(tk){let sent=0;for(let i=0;i<army.length&&sent<3;i++){const u=army[i];if(!u.order&&!u.target&&!u.amb&&u.s.dom==='ground'&&canTarget(u.s,tk)&&u.am!==0){u.order={type:'attack',target:tk};u.path=null;sent++;}}}
    else if(tc){let sent=0;for(let i=0;i<army.length&&sent<2;i++){const u=army[i];if(!u.order&&!u.target&&!u.amb&&u.s.dom==='ground'&&!u.s.noAttack&&u.am!==0){u.order={type:'atkCache',cid:tc.id};u.path=null;sent++;}}}}
  if(ammoOn()&&T.ai.t%5===2){const heavyN=(uc.tank|0)+(uc.arty|0)+(uc.atgm|0)+(uc.aa|0),wantAm=done(id,'factory')&&armyN>=6&&heavyN>=3?Math.min(2,1+Math.floor(heavyN/8)):0;
    if(wantAm&&(uc.ammot|0)<wantAm&&T.credits-reserve>=550){const fb=qPick(id,'factory');if(fb&&(!fb.q||fb.q.length<3)&&enqueue(id,'ammot',fb.id))uc.ammot=(uc.ammot|0)+1;}
    let bestHV=null,bhc=-1;for(let i=0;i<army.length;i++){const e=army[i];if(e.dead||e.isB||e.s.dom!=='ground')continue;const sc=(e.s.cls==='arty'?500:0)+(e.s.cls==='tank'?200:0)+(e.s.cost||0);if(sc>bhc){bhc=sc;bestHV=e;}}
    for(let i=0;i<mine.length;i++){const tr=mine[i];if(tr.dead||tr.isB||tr.kind!=='ammot'||tr.smug||tr.order||tr.amMode==='shuttle'||tr.amMode==='cache')continue;
      if(T.ai.d>=1&&(tr.am||0)>(tr.amx||1000)*.7&&Math.hypot(tr.x-anchor.x,tr.y-anchor.y)>600){
        const hasC=G.amCaches&&G.amCaches.some(c=>!c.dead&&c.kind==='cache'&&ally(c.team,id)&&Math.hypot(c.x-tr.x,c.y-tr.y)<450);
        if(!hasC){let near=0;for(let j=0;j<army.length;j++)if(Math.hypot(army[j].x-tr.x,army[j].y-tr.y)<260&&++near>=3)break;if(near>=3){act(id,{t:'resup',k:'drop',ids:[tr.id]});continue;}}}
      if(bestHV&&!tr.amEsc){tr.amEsc=bestHV.id;tr.amMode='escort';}}
    const zeal=fearlessT(T);for(let i=0;i<army.length;i++){const u=army[i];if(u.dead||u.isB||!hasAmmo(u)||u.am===undefined||u.am>0||u.resupRet||u.retreat)continue;
      if(zeal){if(u.s.cls==='arty'||u.s.wpn==='shell'||u.s.cls==='aa'){let bt=null,bd=1e18;for(let j=0;j<mine.length;j++){const tr=mine[j];if(!tr.dead&&!tr.isB&&tr.kind==='ammot'&&!tr.smug&&(tr.am||0)>150&&tr.amMode!=='shuttle'){const d=(tr.x-u.x)*(tr.x-u.x)+(tr.y-u.y)*(tr.y-u.y);if(d<bd){bd=d;bt=tr;}}}if(bt&&bt.amMode!=='serve'){bt.amMode='serve';bt.amSrv=u.id;bt.order=null;}}}
      else if(!isInf(u.s)&&!u.order){act(id,{t:'ret',ids:[u.id]});}}}
  if(T.ai.d>=1&&T.ai.t%17===9&&done(id,'barracks')&&!anyBuild){let nBk=0;for(let i=0;i<mine.length;i++)if(mine[i].kind==='bunker')nBk++;if(nBk<2&&T.credits>bstats(T.fac,'bunker').cost+500){let eh=null;for(let i=0;i<pb.length;i++)if(pb[i].kind==='hq'){eh=pb[i];break;}const ang=eh?Math.atan2(eh.y-anchor.y,eh.x-anchor.x):baseFacing(id);const p=aiFindSpot(id,'bunker',{x:anchor.x+Math.cos(ang)*260,y:anchor.y+Math.sin(ang)*260})||aiFindSpot(id,'bunker',anchor);if(p)placeBld(id,'bunker',p[0],p[1]);}}
  if(T.ai.t%11===5){let bk=null;for(let i=0;i<mine.length;i++){const b=mine[i];if(b.kind==='bunker'&&b.built>=1&&(!b.gar||b.gar.length<4)){bk=b;break;}}
    if(bk){let left=Math.min(2,BUNKER_CAP-(bk.gar?bk.gar.length:0));for(let i=0;i<mine.length&&left>0;i++){const u=mine[i];if(!u.isB&&u.kind==='inf'&&!u.order&&!u.target&&!u.amb&&canGarrison(u)&&(!G.map.amphib||aiSameLand(u.x,u.y,bk.x,bk.y))){u.order={type:'enter',target:bk};u.path=null;left--;}}}}
  if(T.ai.t%11===0&&G.civ){let inf0=null;for(let i=0;i<mine.length;i++){const u=mine[i];if(!u.isB&&u.kind==='inf'&&!u.order&&!u.target&&!u.amb&&canGarrison(u)){inf0=u;break;}}
    if(inf0){let bc=null,bd=1500*1500;for(let i=0;i<G.civ.length;i++){const c=G.civ[i];if(c.dead||c.ruin||(c.g&&!ally(c.g.team,id))||(c.occ&&c.occ.length))continue;const d=(c.x-anchor.x)*(c.x-anchor.x)+(c.y-anchor.y)*(c.y-anchor.y);if(d<bd&&(!G.map.amphib||aiSameLand(anchor.x,anchor.y,c.x,c.y))){bd=d;bc=c;}}
      if(bc){inf0.order={type:'garrison',ci:bc.i,x:bc.x,y:bc.y};inf0.path=null;}}}
  if(T.tun.length&&T.ai.t%3===0){const tns=[];for(let i=0;i<mine.length;i++){const e=mine[i];if(e.kind==='tunnel'&&e.built>=1)tns.push(e);}let pick=null;
    for(let bi=0;bi<tns.length&&!pick;bi++){const b=tns[bi],nn=nearbyN(b.x,b.y,300,_AI_N);for(let i=0;i<nn;i++){const e=_AI_N[i];if(!e.dead&&!ally(e.team,id)&&!e.isB&&e.s.dom==='ground'&&(e.x-b.x)*(e.x-b.x)+(e.y-b.y)*(e.y-b.y)<90000){pick=b;break;}}}
    if(!pick&&T.tun.length){let okHp=true;for(let i=0;i<T.tun.length;i++)if(T.tun[i].hp<T.tun[i].max*.9){okHp=false;break;}if(okHp&&tns.length){let best=tns[0],bd=1e18;for(let ti=0;ti<tns.length;ti++){const p=tns[ti];let d=0;if(pb.length){d=1e18;for(let bi=0;bi<pb.length;bi++){const dd=(pb[bi].x-p.x)*(pb[bi].x-p.x)+(pb[bi].y-p.y)*(pb[bi].y-p.y);if(dd<d)d=dd;}}if(d<bd){bd=d;best=p;}}pick=best;}}
    if(pick&&T.tun.length)unloadTunnel(pick);}
  if(T.charge>=T.sup.charge&&working(id,'uplink')){const c=getCl();if(c)launch(id,c.x,c.y);}}

// Realistic defeat. A nation doesn't have to lose every last truck - it capitulates when its war-fighting capacity
// is gone. Checked every second against the most it ever had:
//  - collapse: 90% of its base (by value) destroyed AND its army is down to a handful (4 or fewer combat units, or
//    under 12% of its largest army) -> 30 s warning, then it capitulates unless it recovers in time;
//  - cut off: no buildings and no bulldozer left to rebuild -> its remaining army has 45 s before it surrenders;
//  - wiped out: nothing left at all -> immediately.
// A war always has a winner: if the last sides would all fall on the same tick, the strongest of them is spared.
// The warning goes to everyone so the attacker knows to keep up the pressure and the defender knows to rebuild.
function forceOf(T){let bv=0,bn=0,uv=0,un=0,dz=0;for(const e of G.ents){if(e.dead||e.team!==T.id)continue;
    if(e.isB){if(e.kind==='garrison'||e.built<1)continue;bv+=e.kind==='hq'?2000:Math.max(300,e.s.cost||0);bn++;}
    else if(e.kind==='dozer')dz++;else if(!e.s.noAttack&&e.kind!=='harv'&&e.kind!=='hacker'&&!e.aband){uv+=e.s.cost||300;un++;}}
  for(const u of T.tun||[])if(!u.dead){uv+=u.s.cost||300;un++;}for(const f of G.ents)if((f.kind==='fort'||f.kind==='tunnel'||f.kind==='bunker')&&f.team===T.id&&f.gar)for(const u of f.gar)if(!u.dead){uv+=u.s.cost||300;un++;}
  if(G.civ)for(const c of G.civ)if(!c.dead&&c.occ)for(const u of c.occ)if(!u.dead&&u.team===T.id){uv+=u.s.cost||300;un++;}
  return{bv,bn,uv,un,dz};}
/* Conquest win rule: a side's BASE is its Command HQ plus every barracks, war factory, airfield and shipyard. When none of them is
   left standing (and none is under construction) the side is defeated at once, whatever units it still has. */
function baseDestroyed(T){for(const e of G.ents)if(!e.dead&&e.isB&&e.team===T.id&&(e.kind==='hq'||e.kind==='barracks'||e.kind==='factory'||e.kind==='airfield'||e.kind==='shipyard'))return false;return true;}
function capitulate(T,why){T.out=true;stOf(T).out=G.t;T.whyOut=why;for(const O of G.teams)if(!O.reb&&!O.neutral)log(O.id,O.id===T.id?`We have capitulated: ${why}`:`${T.F.name} has capitulated - ${why}`,O.id===T.id?'bad':'w');
  for(const e of G.ents)if(!e.dead&&e.team===T.id&&e.kind!=='garrison'){if(e.isB)kill(e,null);else{e.dead=true;G.byId.delete(e.id);FXE('die',[e.id,e.x|0,e.y|0,KINDS.indexOf(e.kind),0,e.team]);}}
  if(T.tun)for(const u of T.tun)u.dead=true;for(const f of G.ents)if((f.kind==='fort'||f.kind==='tunnel')&&f.team===T.id&&f.gar){for(const u of f.gar)u.dead=true;f.gar=[];}if(G.civ)for(const c of G.civ)if(c.occ&&c.occ.some(u=>u.team===T.id)){for(const u of c.occ)if(u.team===T.id)u.dead=true;c.occ=c.occ.filter(u=>!u.dead);}FXE('elim',[T.id]);G.lastWhy=why;}
const _CE_FF=[],_CE_FALL=[];
function checkEnd(){if(G.sandbox||G.camp)return;_CE_FALL.length=0;const fall=_CE_FALL;
  const N=G.teams.length,FF=_CE_FF;while(FF.length<N)FF.push({bv:0,bn:0,uv:0,un:0,dz:0});for(let i=0;i<N;i++){const F=FF[i];F.bv=0;F.bn=0;F.uv=0;F.un=0;F.dz=0;}
  for(let i=0;i<G.ents.length;i++){const e=G.ents[i];if(e.dead)continue;const F=FF[e.team];
    if(F){if(e.isB){if(e.kind!=='garrison'&&e.built>=1){F.bv+=e.kind==='hq'?2000:Math.max(300,e.s.cost||0);F.bn++;}}
      else if(e.kind==='dozer')F.dz++;else if(!e.s.noAttack&&e.kind!=='harv'&&e.kind!=='hacker'&&!e.aband){F.uv+=e.s.cost||300;F.un++;}}
    if((e.kind==='fort'||e.kind==='tunnel'||e.kind==='bunker')&&e.gar&&F)for(let j=0;j<e.gar.length;j++){const u=e.gar[j];if(!u.dead){F.uv+=u.s.cost||300;F.un++;}}}
  for(let i=0;i<N;i++){const T=G.teams[i],F=FF[i];if(T.tun)for(let j=0;j<T.tun.length;j++){const u=T.tun[j];if(!u.dead){F.uv+=u.s.cost||300;F.un++;}}}
  if(G.civ)for(let i=0;i<G.civ.length;i++){const c=G.civ[i];if(!c.dead&&c.occ)for(let j=0;j<c.occ.length;j++){const u=c.occ[j];if(!u.dead&&FF[u.team]){FF[u.team].uv+=u.s.cost||300;FF[u.team].un++;}}}
  for(const T of G.teams){if(T.out||T.reb||T.neutral)continue;const F=FF[T.id];let lf=T.lastF;if(!lf)lf=T.lastF={bv:0,bn:0,uv:0,un:0,dz:0};lf.bv=F.bv;lf.bn=F.bn;lf.uv=F.uv;lf.un=F.un;lf.dz=F.dz;T.pkB=Math.max(T.pkB||0,F.bv);T.pkU=Math.max(T.pkU||0,F.uv);
    if(!F.bn&&!F.dz&&!F.un){fall.push([T,'every unit and building has been destroyed.']);continue;}
    if(G.battle&&!F.bn){fall.push([T,'every building has been destroyed.']);continue;}   /* Battle (Generals rule): lose your last structure and you are out */
    const baseGone=(T.pkB||0)>=2000&&F.bv<=T.pkB*.1,armyGone=F.un<=4||F.uv<=(T.pkU||0)*.12;
    let cond=null,limit=0;if(!F.bn&&!F.dz){cond=`no base left and no way to rebuild - its last ${F.un} unit${F.un===1?'':'s'} ran out of supplies.`;limit=45;}
    else if(baseGone&&armyGone){cond=`${Math.round(100-F.bv/T.pkB*100)}% of its base destroyed and only ${F.un} combat unit${F.un===1?'':'s'} left.`;limit=30;}
    if(cond){if(T.colT==null){T.colT=G.t;for(const O of G.teams)if(!O.reb&&!O.neutral)log(O.id,O.id===T.id?(F.bn||F.dz?`Our nation is collapsing! 90% of our base is destroyed and our army is nearly gone - rebuild and reinforce within ${limit} seconds or we capitulate.`:`We have lost every building and bulldozer! Our army will surrender in ${limit} seconds.`):`${T.F.name} is collapsing and will capitulate in ${limit} seconds unless it recovers.`,O.id===T.id?'bad':'w');}
      else{const left=limit-(G.t-T.colT);if(T.id===ME&&left>0&&left<=10&&Math.abs(left-Math.round(left/5)*5)<.6&&T.colW!==Math.round(left)){T.colW=Math.round(left);log(T.id,`Capitulation in ${Math.round(left)} seconds!`,'bad');}if(left<=0)fall.push([T,cond]);}}
    else if(T.colT!=null){T.colT=null;T.colW=null;for(const O of G.teams)if(!O.reb&&!O.neutral)log(O.id,O.id===T.id?'We have recovered - the collapse is averted.':`${T.F.name} has recovered from the brink.`,O.id===T.id?'g':'w');}}
  // Decide every fall first, then apply them. If the last sides standing would all go down on the same tick (two
  // armies bleeding out together, both 45 s timers expiring at once), nobody may lose the war together: the side with
  // the most left on the field (base + army value, then kills, then the bigger peak force, then slot order) holds on
  // and wins. Pure sim state, no RNG, so host and every client agree.
  if(fall.length&&!G.teams.some(T=>!T.out&&!T.reb&&!T.neutral&&!fall.some(f=>f[0]===T))){
    const sc=T=>{const F=T.lastF||{bv:0,uv:0,dz:0};return F.bv+F.uv+F.dz*500;};
    const better=(a,b)=>sc(a)!==sc(b)?sc(a)>sc(b):(a.kills|0)!==(b.kills|0)?(a.kills|0)>(b.kills|0):((a.pkB||0)+(a.pkU||0))>((b.pkB||0)+(b.pkU||0));
    let best=fall[0][0];for(const [T] of fall)if(better(T,best))best=T;
    for(const f of fall)if(ally(f[0].id,best.id)){f[2]=1;f[0].colT=null;f[0].colW=null;}}
  for(const [T,why,spared] of fall)if(!spared)capitulate(T,why);
  const alive=G.teams.filter(T=>!T.out&&!T.reb&&!T.neutral).map(T=>T.id);
  if(alive.length<=1||alive.every(t=>sameTm(t,alive[0])))endGame(alive.length?alive[0]:-1,G.lastWhy?`The last enemy capitulated: ${G.lastWhy}`:'');}

function specialTick(u,dt,o){const s=u.s;u.spT=(u.spT||0)-dt;if(u.spT>0)return;u.spT=1.2;if(s.minelay||s.sweep)navy2Special(u,o);
  if(s.markAura){const r2=s.markAura*s.markAura,nn=G.hash?nearbyN(u.x,u.y,s.markAura,_AI_N):G.ents.length,arr=G.hash?_AI_N:G.ents;for(let i=0;i<nn;i++){const e=arr[i];if(!e.dead&&!e.isB&&!ally(e.team,u.team)&&seenBy(u.team,e)&&(e.x-u.x)*(e.x-u.x)+(e.y-u.y)*(e.y-u.y)<r2)e.mark=G.t+3;}}
  if((s.mines||(isInf(s)&&gdHas(G.teams[u.team],'g3')))&&!o&&!u.target&&G.t-(u.mineT||-9)>5&&G.t-u.lastHit>3){let mc=0,near=false;const M=G.mines;for(let i=0;i<M.length;i++){const m=M[i];if(!m.nav&&m.team===u.team)mc++;const dx=m.x-u.x,dy=m.y-u.y;if(dx*dx+dy*dy<900)near=true;}if(mc<LG_MINE_CAP&&!near){u.mineT=G.t;M.push({x:u.x|0,y:u.y|0,team:u.team,arm:G.t+2,dt:{}});G.mineV=(G.mineV|0)+1;}}}
function landMineDetect(){const ms=G.mines,cs=G.lgd&&G.lgd.ch,hm=ms&&ms.some(m=>!m.nav),hc=cs&&cs.length;if(!hm&&!hc)return;
  if(G.hash){
    if(hm)for(let mi=0;mi<ms.length;mi++){const m=ms[mi];if(m.nav)continue;const nn=nearbyN(m.x,m.y,230,_AI_N);for(let i=0;i<nn;i++){const e=_AI_N[i];if(e.dead||e.isB||!e.s||ally(m.team,e.team))continue;const R=e.s.mdet||(e.s.mines?190:e.kind==='recon'||e.s.recon?220:e.kind==='dozer'||e.kind==='sapper'?120:0);if(!R)continue;const dx=m.x-e.x,dy=m.y-e.y;if(dx*dx+dy*dy<R*R)markMine(m,e.team);}}
    if(hc)for(let ci=0;ci<cs.length;ci++){const c=cs[ci];if(c.dead)continue;const nn=nearbyN(c.x,c.y,230,_AI_N);for(let i=0;i<nn;i++){const e=_AI_N[i];if(e.dead||e.isB||!e.s||ally(c.team,e.team))continue;const R=e.s.mdet||(e.s.mines?190:e.kind==='recon'||e.s.recon?220:e.kind==='dozer'||e.kind==='sapper'?120:0);if(!R)continue;const dx=c.x-e.x,dy=c.y-e.y;if(dx*dx+dy*dy<R*R)(c.dt=c.dt||{})[e.team]=G.t+4;}}
    return;}
  for(const e of G.ents){if(e.dead||e.isB||!e.s)continue;const R=e.s.mdet||(e.s.mines?190:e.kind==='recon'||e.s.recon?220:e.kind==='dozer'||e.kind==='sapper'?120:0);if(!R)continue;const R2=R*R;
    if(hm)for(const m of ms)if(!m.nav&&!ally(m.team,e.team)&&(m.x-e.x)*(m.x-e.x)+(m.y-e.y)*(m.y-e.y)<R2)markMine(m,e.team);
    if(hc)for(const c of cs)if(!c.dead&&!ally(c.team,e.team)&&(c.x-e.x)*(c.x-e.x)+(c.y-e.y)*(c.y-e.y)<R2)(c.dt=c.dt||{})[e.team]=G.t+4;}}
function updMines(){if(G.t>=(G.n2T||0)){G.n2T=G.t+.5;navy2Detect();landMineDetect();}const M=G.mines;if(!M.length)return;let anyDone=false;for(let mi=0;mi<M.length;mi++){const m=M[mi];if(m.arm>G.t)continue;if(m.nav){navMineBlast(m);if(m.done)anyDone=true;continue;}const mn=nearbyN(m.x,m.y,22+(G.rmax||40),MN_N);for(let ei=0;ei<mn;ei++){const e=MN_N[ei];if(e.dead||e.isB||ally(e.team,m.team)||e.s.dom!=='ground'||!isVeh(e.s))continue;const dx=e.x-m.x,dy=e.y-m.y;if(dx>-22&&dx<22&&dy>-22&&dy<22&&dx*dx+dy*dy<484){m.done=true;anyDone=true;explode(m.x,m.y,40,260,m.team,'at');FXE('txt',[m.x,m.y,'MINE',m.team,e.team]);break;}}}if(anyDone){let w=0;for(let i=0;i<M.length;i++)if(!M[i].done)M[w++]=M[i];M.length=w;G.mineV=(G.mineV|0)+1;}}
const TUN_CAP=12,FORT_CAP=20;const BUNKER_CAP=5;function tunCap(id){return TUN_CAP;}
// Mountain Fortress: infantry waiting in the tunnel network slowly heal (3 HP/s) while the team has a finished fortress
function fortHeal(dt){vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const f=B[i];if(f.kind!=='fort'||!f.gar||!f.gar.length||f.dead||f.built<1)continue;const gar=f.gar;for(let j=0;j<gar.length;j++){const u=gar[j];if(isInf(u.s)&&u.hp<u.max)u.hp=Math.min(u.max,u.hp+3*dt);}}}
function isPost(e){return e.kind==='tunnel'&&!!FACTIONS[G.teams[e.team].fac].post;}   /* RV Hidden Firing Post: a hidden gun, no network (Hamas has real tunnels) */
function isTun(e){return(e.kind==='tunnel'&&!isPost(e))||e.kind==='fort';}
const POST_CAP=4;   /* a Hidden Firing Post holds up to 4 infantry in its own list (b.gar, saved like the Mountain Fortress garrison) */
// what is waiting in a team's tunnel network, by unit type (shown on every tunnel entrance)
function fortOf(id){return G.ents.find(e=>e.kind==='fort'&&e.team===id&&!e.dead&&e.built>=1);}
function fortN(id){const f=fortOf(id);return f&&f.gar?f.gar.length:0;}
function fortKinds(id){const o={},f=fortOf(id);if(f&&f.gar)for(const u of f.gar)o[u.kind]=(o[u.kind]||0)+1;return o;}
function tunKinds(T){const o={};for(const u of T.tun||[])o[u.kind]=(o[u.kind]||0)+1;return o;}
// ---- transports & bunkers ----
function enterBunker(u,b){if(!b||b.dead||b.kind!=='bunker'||b.built<1||!ally(b.team,u.team)){u.order=null;return;}if(!canGarrison(u)){u.order=null;log(u.team,'Only armed infantry can enter a bunker.','w');return;}
  const L=fortUnits(b);if(L.length>=BUNKER_CAP){u.order=null;log(u.team,`Bunker is full (${BUNKER_CAP} troops).`,'w');return;}
  u.order=null;u.target=null;u.guard=null;u.inTun=true;u.inBun=b.id;u.x=b.x;u.y=b.y;G.byId.delete(u.id);L.push(u);}
function unloadBunker(b){const L=b&&b.gar;if(!L||!L.length)return[];const n=L.length,out=L.slice();
  L.forEach((u,i)=>{const a=i/n*6.283,r=b.size/2+20+(i%2)*10;const p=nearestPassXY('ground',b.x+Math.cos(a)*r,b.y+Math.sin(a)*r)||[b.x,b.y];u.x=p[0];u.y=p[1];u.inTun=false;u.inBun=0;u.mv=G.t;u.order=null;u.target=null;G.ents.push(u);G.byId.set(u.id,u);});
  b.gar=[];log(b.team,`${n} soldier${n>1?'s':''} evacuated the bunker.`,'g');return out;}
function cargoNeed(tr,u){if(tr&&tr.s&&tr.s.heavylift)return 1;if(isInf(u.s)&&u.kind!=='ammot')return 1;if(u.s.cls==='tank'||u.s.cls==='arty')return 4;return 3;}
function canBoard(tr,u){return u.team===tr.team&&!u.dead&&u.s.dom==='ground'&&((isInf(u.s)&&u.kind!=='ammot'&&(!tr.s.boss||(tr.kind==='overlord'&&tr.bossAdd===1)))||(!!tr.s.carryVeh&&(isVeh(u.s)||u.kind==='dozer'||u.kind==='harv'||u.kind==='ammot')));}
function cargoLoad(tr){return (tr.cargo||[]).reduce((a,u)=>a+cargoNeed(tr,u),0);}
function boardTransport(u,tr){const need=cargoNeed(tr,u);if(cargoLoad(tr)+need>tr.s.cap){u.order=null;log(u.team,`The ${tr.s.name} is full.`,'w');return;}
  u.order=null;u.target=null;u.inTun=true;u.trn=tr.id;if(u.kind==='dozer'){u.building=false;u.bq=[];}G.byId.delete(u.id);(tr.cargo=tr.cargo||[]).push(u);}
function unloadTransport(tr){const C=tr.cargo||[];if(!C.length)return;const dom='ground';
  if(tr.s.dom==='air'){let dry=passXY(dom,tr.x,tr.y);if(!dry)for(let r=20;r<=tr.r+56&&!dry;r+=18)for(let k=0;k<12;k++){const a=k*(Math.PI*2/12);if(passXY(dom,tr.x+Math.cos(a)*r,tr.y+Math.sin(a)*r)){dry=true;break;}}
    if(!dry){log(tr.team,'Fly over dry land to offload cargo.','w');return;}}
  const rads=tr.s.heavylift?[tr.r+18,tr.r+44,tr.r+72,tr.r+104]:tr.s.dom==='air'?[tr.r+12,tr.r+32,tr.r+56]:[tr.r+16,tr.r+40,tr.r+70,tr.r+110,tr.r+160,tr.r+220,tr.r+290];
  let placed=0;
  for(let i=0;i<C.length;i++){const u=C[i];let p=null;for(const rr of rads){for(let k=0;k<12&&!p;k++){const a=(i*1.7+k*.63);const x=tr.x+Math.cos(a)*rr,y=tr.y+Math.sin(a)*rr;if(passXY(dom,x,y))p=[x,y];}if(p)break;}
    if(!p)continue;u.x=p[0];u.y=p[1];u.inTun=false;u.trn=0;u.mv=G.t;u.order=null;u.target=null;if(u.kind==='dozer'){u.building=null;u.bq=[];}else if(u.kind==='harv'){u.state='idle';u.field=null;u.drop=null;}G.ents.push(u);G.byId.set(u.id,u);C[i]=null;placed++;}
  tr.cargo=C.filter(Boolean);if(placed){log(tr.team,`${placed} unit${placed>1?'s':''} unloaded.`,'g');if(tr.kind==='lander')FXE('ramp',[tr.id,tr.x|0,tr.y|0]);}if(tr.cargo.length)log(tr.team,'Move closer to land to unload the rest.','w');}
function fortUnits(b){return b.gar||(b.gar=[]);}
// The Mountain Fortress is standalone: it keeps its own garrison (FORT_CAP), apart from the shared tunnel network
function enterTunnel(u,b){const f=b&&b.kind==='fort',p=!!b&&isPost(b);if(p&&!isInf(u.s)){u.order=null;log(u.team,'Only infantry fit inside a firing post.','w');return;}const T=G.teams[u.team],L=(f||p)?fortUnits(b):T.tun,cap=f?FORT_CAP:p?POST_CAP:tunCap(u.team);if(L.length>=cap){u.order=null;log(u.team,f?`The Mountain Fortress is full (${cap} units).`:p?`The firing post is full (${cap} soldiers).`:`The tunnel network is full (${cap} units).`,'w');return;}u.order=null;u.target=null;u.inTun=true;G.byId.delete(u.id);L.push(u);if(b&&!(b.gprE>G.t)){b.gprE=G.t+4;gprHears(b,[u],false);}}
function unloadTunnel(b,tm){const pool=tm!=null,f=!pool&&b.kind==='fort',p=!pool&&isPost(b);const T=G.teams[pool?tm:b.team];const L=(f||p)?fortUnits(b):T.tun;const n=L.length;if(!n)return;L.forEach((u,i)=>{const a=i/n*6.283+(f?(i*.37)%.3:simRand()*.3),r=b.size/2+22+(i%3)*16;const p=nearestPassXY('ground',b.x+Math.cos(a)*r,b.y+Math.sin(a)*r)||[b.x,b.y];u.x=p[0];u.y=p[1];u.inTun=false;u.mv=G.t;u.ambT=G.t+(u.s.tunAmb?SIG.tunAmbT:3);G.ents.push(u);G.byId.set(u.id,u);});
  const out=L.slice();gprHears(b,out,true);if(f||p)b.gar=[];else T.tun=[];log(T.id,`${n} unit${n>1?'s':''} came out of the ${f?'Mountain Fortress':p?'firing post':'tunnel'}.`,'g');return out;}
function wxNow(){const wk=(G&&G.wx&&G.wx.k)||'clear';if(G){if(G._wx&&G._wxK===wk)return G._wx;const w=WEATHER[wk]||WEATHER.clear;G._wx=w;G._wxK=wk;return w;}return WEATHER[wk]||WEATHER.clear;}
function _wxR(){const n=G.wxN=(G.wxN|0)+1;return mulberry(((G.seed||1)*7919+13+n*104729)|0)();}
function weatherTick(dt){if(G.fixWx){if(!G.wx||G.wx.k!==G.fixWx)G.wx={k:G.fixWx,t:0,next:1e9};G._wx=wxNow();return;}
  if(!G.wx){G.wxN=(G.wxN|0)+1;G.wx={k:'clear',t:0,next:150+mulberry(((G.seed||1)*7919+13+G.wxN*104729)|0)()*90,nk:null,fc:0};}/* every draw is a pure function of (seed, draw number) */
  const W=G.wx;W.t+=dt;const ks=weatherKinds(G.map.mud?'green':G.map.theme,G.live);
  if(!W.nk)W.nk=W.k==='clear'?ks[1+Math.floor(_wxR()*(ks.length-1))]:'clear';
  if(!W.fc&&W.t>=W.next-25){W.fc=1;const w=WEATHER[W.nk];for(let i=0;i<G.teams.length;i++)log(G.teams[i].id,W.nk==='clear'?'Forecast: the weather is about to clear.':`Forecast: ${w.name.toLowerCase()} rolling in within 25 seconds.`,'w');}
  if(W.t<W.next){G._wx=wxNow();return;}W.t=0;W.fc=0;W.k=W.nk;W.nk=null;W.next=W.k==='clear'?170+_wxR()*120:55+_wxR()*45;G._wx=wxNow();
  for(let i=0;i<G.teams.length;i++){const w=WEATHER[W.k];log(G.teams[i].id,W.k==='clear'?'The weather is clearing.':`Weather: ${w.name}. ${w.tip}`,'w');}}
const _SH_KEYS=['smokes','shields'];
function simUpdate(dt){G.t+=dt;G.upN=(G.upN|0)+1;/* seat fairness: team order alternates every tick (unit loop direction, AI think order), so start position 1 never shoots/thinks first */if(typeof fmTick==='function')fmTick(dt);if(typeof fflTick==='function')fflTick(dt);gdRecon(dt);ctTick(dt);stSample();G.pfTok=Math.min(PF_BURST,(G.pfTok==null?PF_BURST:G.pfTok)+dt*PF_RATE);G.pfN=0;ffTick();weatherTick(dt);if(G.sandbox)sandboxTick(dt);wxNow();if(G.camp)campTick(dt);ldTick(dt);production(dt);sellTick(dt);fortHeal(dt);dugTick();buildHash();if(!G.mines)G.mines=[];
  let A=G.aur;if(!A)A=G.aur={morale:[],rof:[],heal:[],raid:[],dome:[],jam:[],mart:[],cmd:[]};A.morale.length=A.rof.length=A.heal.length=A.raid.length=A.dome.length=A.jam.length=A.mart.length=A.cmd.length=0;_aurPi=0;G.cbrTeams=0;
  const E=G.ents,en=E.length,TS=G.teams,NT=TS.length;
  for(let i=0;i<en;i++){const e=E[i];if(e.dead||e.isB)continue;const s=e.s;if(e.fl<FL_MAX&&e.landed)e.fl=FL_MAX;if(s.aura)_aurPush(A[s.aura.t],e.team,e.x,e.y,s.aura.r,s.aura.v,e.id);if(s.intercept)_aurPush(A.dome,e.team,e.x,e.y,s.intercept,0,e.id);if(s.jam)_aurPush(A.jam,e.team,e.x,e.y,s.jam,0,e.id);if(e.mod===3){_aurPush(A.cmd,e.team,e.x,e.y,175,0,e.id);_aurPush(A.heal,e.team,e.x,e.y,165,6,e.id);}if(s.cbr||(s.cls==='arty'&&gdHas(TS[e.team],'r1')))G.cbrTeams|=1<<e.team;}
  martyrTick();
  {const up=G.upN,hl=A.heal;
  if(hl.length)for(let ai=0;ai<hl.length;ai++){const a=hl[ai],r2=a.r*a.r,nn=nearbyN(a.x,a.y,a.r,_AI_N);for(let ei=0;ei<nn;ei++){const e=_AI_N[ei];if(e.dead||e.isB||e._hT===up||e.team!==a.team||e.hp>=e.max||e.s.dom==='air')continue;const dx=a.x-e.x,dy=a.y-e.y;if(dx*dx+dy*dy<r2){e._hT=up;e.hp=Math.min(e.max,e.hp+a.v*dt);}}}}
  ewTick(dt);gprTick(dt);try{radioScan();}catch(_){}if(typeof aiTauntCheck==='function')aiTauntCheck(dt);
  G.mT=(G.mT||0)-dt;if(G.mT<=0){G.mT=.2;updMines();}
  for(let i=0;i<NT;i++){TS[i]._upl=false;TS[i]._tun=false;}
  vsLists();const VB=G.vsB;for(let i=0;i<VB.length;i++){const e=VB[i];if(e.dead||e.built<1)continue;const T=TS[e.team];if(!T)continue;if(e.kind==='tunnel'&&!isPost(e))T._tun=true;else if(e.kind==='uplink'&&!(e.dis>G.t))T._upl=true;}
  blocTunShare();
  for(let i=0;i<NT;i++){const T=TS[i];if(T.tun.length){const tl=T.tun;for(let j=0;j<tl.length;j++){const u=tl[j];u.hp=Math.min(u.max,u.hp+12*dt);}if(!T._tun){log(T.id,`Our last tunnel was destroyed. ${tl.length} units inside were lost.`,'w');T.tun=[];}}
    if(T._upl)T.charge=Math.min(T.sup.charge,T.charge+dt*(G.sandbox&&T.id===0?30:1));if(G.battle)swTick(T);for(const k in T.pw)if(T.pw[k].cd>0)T.pw[k].cd=Math.max(0,T.pw[k].cd-dt);
    const rev=T.reveals;if(rev.length){let j=0;for(let k=0;k<rev.length;k++){const r=rev[k];r.t-=dt;if(r.t>0)rev[j++]=r;}rev.length=j;}}
  // expired smoke screens and shields are dropped once a second (they were kept for the whole match and scanned every frame)
  if(!(G.prT>G.t)){G.prT=G.t+1;for(let ki=0;ki<2;ki++){const k=_SH_KEYS[ki],SA=G[k];if(Array.isArray(SA)&&SA.length){let j=0;for(let i=0;i<SA.length;i++){const S=SA[i];if(S.t>G.t)SA[j++]=S;}SA.length=j;}}}
  {const TM=G.timers,tn=TM.length;if(tn){for(let i=0;i<tn;i++){const tm=TM[i];tm.t-=dt;if(tm.t<=0){tm.done=true;if(tm.kind===1){const src=tm.a,t=tm.b;if(src&&!src.dead&&!src.inTun&&t&&!t.dead){src._rip=1;fire(src,t,tm.c,tm.d,tm.e);src._rip=0;}}else{const fn=tm.fn;tm.fn=null;if(fn)fn();}}}let j=0;for(let i=0;i<TM.length;i++){const t=TM[i];if(!t.done)TM[j++]=t;else{t.fn=t.a=t.b=t.d=null;t.kind=t.c=t.e=0;if(_TMPOOL.length<512)_TMPOOL.push(t);}}TM.length=j;}}
  const n=E.length,rv=G.upN&1;for(let k=0;k<n;k++){const e=G.ents[rv?n-1-k:k];if(e.dead)continue;if(e.isB){if(!(e._pas&&e.built>=1&&!e.charge))updBld(e,dt);}else{if(e.kind!=='jet'){if(e.va!==e.ang)e.va=lerpA(e.va,e.ang,dt*7);const tgt=e.target&&!e.target.dead?e.target:(e.order&&e.order.target&&!e.order.target.dead?e.order.target:null);const tt=tgt?Math.atan2(tgt.y-e.y,tgt.x-e.x):e.va;if(e.tang!==tt)e.tang=lerpA(e.tang,tt,dt*(e.crit&2?1.4:8));}updUnit(e,dt);if(e.v&&e.vt!==G.t){const M=e._vm||vehMove(e),airC=e.s.dom==='air'&&e.kind!=='jet'&&!e.landed&&!(e.fw!==undefined?e.fw:isFW(e)),cDrag=airC?.9:e.s.dom==='ground'&&M[0]<8?((e._lv!==undefined?e._lv:isLightVeh(e))?2.8:1.45):2.5;e.v=Math.max(0,e.v-M[1]*cDrag*dt);if(e.v>1&&e.kind!=='jet'&&(e.s.dom!=='air'||airC)){const nx=e.x+Math.cos(e.hd)*e.v*dt,ny=e.y+Math.sin(e.hd)*e.v*dt;if(passXY(e.s.dom,nx,ny)){e.x=nx;e.y=ny;e.mv=G.t;}}}}}
  updProj(dt);updStrikes(dt);separate();updOil(dt);repStTick(dt);wpZoneTick(dt);radScanTick(dt);tbTick(dt);if(typeof tcapTick==='function')tcapTick(dt);battlePower(dt);updSupply(dt);lgTick(dt);bfTick(dt);if(typeof t10Tick==='function')t10Tick(dt);if(typeof asymTick==='function')asymTick(dt);
  {let j=0;for(let i=0;i<E.length;i++){const e=E[i];if(!e.dead&&!e.inTun)E[j++]=e;}E.length=j;}
  for(let i=0;i<NT;i++)TS[i].clr=false;/* no cleric morale in battles any more (integrate1) */
  {let thought=false;for(let q=0;q<NT;q++){const T=G.teams[(q+G.upN)%NT];if(T.ai&&!T.out){if(!G.aiTT)G.aiTT=G.teams.map((_,i)=>i*.13);G.aiTT[T.id]-=dt;if(G.aiTT[T.id]<=0&&!thought){thought=true;G.aiTT[T.id]=DIFF[T.ai.d??1].think;aiThink(T);}}}}
  G.visT-=dt;if(G.visT<=0){G.visT=.05;G.visB=((G.visB|0)+1)&3;updateVis(G.visB);}
  G.endT-=dt;if(G.endT<=0){G.endT=1;checkEnd();}}
const SEP_E=[],SEP_DOMS=['ground','naval','air'],_SG_N=[0,0,0];
/* Bridges: soldiers keep inside the parapets (the deck is 66 wide) and file into lanes 2-4 abreast; vehicles are kept off the parapets.
   Deterministic (pure function of positions), runs on whoever runs the simulation. */
function mkBgGrid(n){return{A:Array.from({length:n},()=>[]),D:[],O:new Map(),n,
  get(k){return k>=0&&k<this.n?this.A[k]:this.O.get(k);},
  push(k,b){if(k>=0&&k<this.n){const L=this.A[k];if(!L.length)this.D.push(k);L.push(b);}else{let L=this.O.get(k);if(!L){L=[];this.O.set(k,L);}L.push(b);}},
  clear(){const A=this.A,D=this.D;for(let i=0;i<D.length;i++)A[D[i]].length=0;D.length=0;if(this.O.size)this.O.clear();}};}
function bridgeLanes(U,n){const B=G.map.bridges;if(!B||!B.length||!n)return;const grid=G.grid,gw=GW;
  for(let ui=0;ui<n;ui++){const a=U[ui];if(a.landed||a.inTun)continue;if(grid[Math.floor(a.y/CELL)*gw+Math.floor(a.x/CELL)]!==2)continue;
    for(let i=0;i<B.length;i++){const b=B[i];if(b.dead)continue;const dx=a.x-b.x,dy=a.y-b.y,limB=b.h+52;if(Math.abs(dx)>limB||Math.abs(dy)>limB)continue;const u=dx*b.n[0]+dy*b.n[1],w=dx*b.t[0]+dy*b.t[1];if(Math.abs(u)>b.h+8||Math.abs(w)>44)continue;
      if(Math.abs(w)>30&&Math.abs(u)<b.h-4)continue;
      if(Math.abs(u)>b.h-40)continue;
      const foot=a._foot!==undefined?a._foot:(a.s.cls&&MOVE[a.s.cls]&&MOVE[a.s.cls][0]>=8),lim=Math.max(6,30-a.r);let nw=w;
      if(foot&&Math.abs(w)<=lim&&Math.abs(u)<b.h-4){const lane=((a.id%4)-1.5)*Math.min(15,(lim*2)/4);nw=w+Math.max(-.35,Math.min(.35,(lane-w)*.03));}
      if(nw>lim)nw=lim;else if(nw<-lim)nw=-lim;
      if(nw!==w){const k=Math.max(-.9,Math.min(.9,nw-w)),cx=a.x+b.t[0]*k,cy=a.y+b.t[1]*k;if(passXY('ground',cx,cy)){a.x=cx;a.y=cy;}}break;}}}
function separate(){const groups=SEP_G,gg=groups.ground,gn=groups.naval,ga=groups.air;let ng=0,nn=0,na=0,bn=0,bsum=0;const E=G.ents,en=E.length;
  for(let i=0;i<en;i++){const e=E[i];if(e.dead)continue;if(e.isB){bn++;bsum+=e.id;continue;}if(!e.landed&&e.kind!=='jet'){const d=e.s.dom;if(d==='ground')gg[ng++]=e;else if(d==='naval')gn[nn++]=e;else ga[na++]=e;}}
  _SG_N[0]=ng;_SG_N[1]=nn;_SG_N[2]=na;
  const BC=160,BW=Math.ceil(MAPW/BC)+2,BN=BW*(Math.ceil(MAPH/BC)+3);let BG=G.bg;if(!BG||BG.n!==BN||!BG.push)BG=G.bg=mkBgGrid(BN);
  const bsig=bn*1e7+bsum+BW;if(G.bgSig!==bsig){G.bgSig=bsig;BG.clear();vsLists();const B=G.vsB;for(let bi=0;bi<B.length;bi++){const b=B[bi];if(b.dead)continue;const r=b.size*.5+34,x0=Math.floor((b.x-r)/BC)+1,x1=Math.floor((b.x+r)/BC)+1,y0=Math.floor((b.y-r)/BC)+1,y1=Math.floor((b.y+r)/BC)+1;for(let yy=y0;yy<=y1;yy++)for(let xx=x0;xx<=x1;xx++)BG.push(xx+yy*BW,b);}}
  for(let di=0;di<3;di++){const dom=SEP_DOMS[di],U=groups[dom],n=_SG_N[di];if(!n)continue;const k=dom==='air'?.3:.5;for(let i=0;i<n;i++){const a=U[i];a.px=a.x;a.py=a.y;}
    if(n>1&&n<=24){
      for(let i=0;i<n;i++){const a=U[i],ar=a.r,ma0=a._ms!==undefined?a._ms:massOf(a),aOrd=!a.order,aTm=a.team;let ax=a.x,ay=a.y;
        for(let j=i+1;j<n;j++){const b=U[j],dx=b.x-ax,dy=b.y-ay,m=ar+b.r;if(dx>m||dx<-m||dy>m||dy<-m)continue;const d2=dx*dx+dy*dy;if(d2>=m*m)continue;const d=Math.sqrt(d2)||.01;{let ma=ma0,mb=b._ms!==undefined?b._ms:massOf(b);const ov=m-d,soft=dom==='ground'&&ma<2&&mb<2;if(dom==='ground'&&aOrd!==!b.order&&aTm===b.team){if(!aOrd)mb*=.15;else ma*=.15;}if(dom==='ground'&&aTm===b.team&&a.order&&a.order.type==='enter'&&b.order&&b.order.type==='enter'&&a.order.target===b.order.target){const tb=a.order.target,da=(ax-tb.x)*(ax-tb.x)+(ay-tb.y)*(ay-tb.y),db=(b.x-tb.x)*(b.x-tb.x)+(b.y-tb.y)*(b.y-tb.y);if(da<db)mb*=.25;else ma*=.25;}if(soft&&ov<=.7)continue;const p=soft?(ov-.7)*.7:ov*k*2,inv=p/d,nx=dx*inv,ny=dy*inv,im=1/(ma+mb),wa=mb*im,wb=ma*im;ax-=nx*wa;ay-=ny*wa;b.x+=nx*wb;b.y+=ny*wb;if(dom==='ground'&&aTm===b.team&&ma>=2&&mb>=2&&!aOrd&&b.order&&(a.v||0)>4&&(b.v||0)>4){const vaX=Math.cos(a.hd||0),vaY=Math.sin(a.hd||0),dot=vaX*Math.cos(b.hd||0)+vaY*Math.sin(b.hd||0);if(dot<-.3){const l=ov*.38/d;ax-=dy*l*wa;ay+=dx*l*wa;b.x+=dy*l*wb;b.y-=dx*l*wb;}else if(dot>.5&&Math.abs((a.v||0)-(b.v||0))>6){const side=dx*(-vaY)+dy*vaX,sg=Math.abs(side)>1e-3?(side>0?1:-1):(a.id<b.id?1:-1),l=ov*.28;ax-=sg*(-vaY)*l*wa;ay-=sg*vaX*l*wa;b.x+=sg*(-vaY)*l*wb;b.y+=sg*vaX*l*wb;}}
          if(dom==='ground'&&(ma>=10||mb>=10)&&!ally(aTm,b.team)){const V=ma>=10?a:b,I=V===a?b:a;if((I._ms!==undefined?I._ms:massOf(I))<2&&(V.v||0)>22&&!I.dead&&!I.inTun)applyDmg(I,I.max*3,'boom',V.team,V,0);}}}
        a.x=ax;a.y=ay;}
    }else if(n>24){
    const SC=64,SW=Math.ceil(MAPW/SC)+2,SH=Math.ceil(MAPH/SC)+3,NC=SW*SH;let SS=SEP_S;if(SS.nc!==NC){SS.nc=NC;SS.head=new Int32Array(NC);SS.head.fill(-1);SS.tail=new Int32Array(NC);SS.tail.fill(-1);}if(SS.cap<n){SS.cap=n+256;SS.next=new Int32Array(SS.cap);SS.cel=new Int32Array(SS.cap);SS.dirty=new Int32Array(SS.cap);}
    const head=SS.head,tail=SS.tail,next=SS.next,cel=SS.cel,dirty=SS.dirty;let dn=0;
    for(let i=0;i<n;i++){const a=U[i];a.si=i;let cx=Math.floor(a.x/SC)+1,cy=Math.floor(a.y/SC)+1;cx=cx<0?0:cx>=SW?SW-1:cx;cy=cy<0?0:cy>=SH?SH-1:cy;const c=cx+cy*SW;cel[i]=c;next[i]=-1;
      if(head[c]<0){head[c]=tail[c]=i;dirty[dn++]=c;}else{next[tail[c]]=i;tail[c]=i;}}
    for(let i=0;i<n;i++){const a=U[i],ci=cel[i],cx=ci%SW,cy=(ci/SW)|0,ar=a.r,ma0=a._ms!==undefined?a._ms:massOf(a),aOrd=!a.order,aTm=a.team;let ax=a.x,ay=a.y;
      const y0=cy>0?cy-1:0,y1=cy+1<SH?cy+1:SH-1,x0=cx>0?cx-1:0,x1=cx+1<SW?cx+1:SW-1;
      for(let yy=y0;yy<=y1;yy++){const row=yy*SW;for(let xx=x0;xx<=x1;xx++){const c=xx+row;if(tail[c]<=i)continue;for(let j=c===ci?next[i]:head[c];j!==-1;j=next[j]){if(j<=i)continue;const b=U[j],dx=b.x-ax,dy=b.y-ay,m=ar+b.r;if(dx>m||dx<-m||dy>m||dy<-m)continue;const d2=dx*dx+dy*dy;if(d2>=m*m)continue;const d=Math.sqrt(d2)||.01;{let ma=ma0,mb=b._ms!==undefined?b._ms:massOf(b);const ov=m-d,soft=dom==='ground'&&ma<2&&mb<2;if(dom==='ground'&&aOrd!==!b.order&&aTm===b.team){if(!aOrd)mb*=.15;else ma*=.15;}if(dom==='ground'&&aTm===b.team&&a.order&&a.order.type==='enter'&&b.order&&b.order.type==='enter'&&a.order.target===b.order.target){const tb=a.order.target,da=(ax-tb.x)*(ax-tb.x)+(ay-tb.y)*(ay-tb.y),db=(b.x-tb.x)*(b.x-tb.x)+(b.y-tb.y)*(b.y-tb.y);if(da<db)mb*=.25;else ma*=.25;}if(soft&&ov<=.7)continue;const p=soft?(ov-.7)*.7:ov*k*2,inv=p/d,nx=dx*inv,ny=dy*inv,im=1/(ma+mb),wa=mb*im,wb=ma*im;ax-=nx*wa;ay-=ny*wa;b.x+=nx*wb;b.y+=ny*wb;if(dom==='ground'&&aTm===b.team&&ma>=2&&mb>=2&&!aOrd&&b.order&&(a.v||0)>4&&(b.v||0)>4){const vaX=Math.cos(a.hd||0),vaY=Math.sin(a.hd||0),dot=vaX*Math.cos(b.hd||0)+vaY*Math.sin(b.hd||0);if(dot<-.3){const l=ov*.38/d;ax-=dy*l*wa;ay+=dx*l*wa;b.x+=dy*l*wb;b.y-=dx*l*wb;}else if(dot>.5&&Math.abs((a.v||0)-(b.v||0))>6){const side=dx*(-vaY)+dy*vaX,sg=Math.abs(side)>1e-3?(side>0?1:-1):(a.id<b.id?1:-1),l=ov*.28;ax-=sg*(-vaY)*l*wa;ay-=sg*vaX*l*wa;b.x+=sg*(-vaY)*l*wb;b.y+=sg*vaX*l*wb;}}
          if(dom==='ground'&&(ma>=10||mb>=10)&&!ally(aTm,b.team)){const V=ma>=10?a:b,I=V===a?b:a;if((I._ms!==undefined?I._ms:massOf(I))<2&&(V.v||0)>22&&!I.dead&&!I.inTun)applyDmg(I,I.max*3,'boom',V.team,V,0);}}}}}
      a.x=ax;a.y=ay;}
    for(let k2=0;k2<dn;k2++){const dc=dirty[k2];head[dc]=-1;tail[dc]=-1;}}
    if(dom==='ground')for(let i=0;i<n;i++){const a=U[i],ar=a.r;let ax=a.x,ay=a.y,ch=false;const bk=Math.floor(ax/BC)+1+(Math.floor(ay/BC)+1)*BW,L=bk>=0&&bk<BG.n?BG.A[bk]:(BG.O.size?BG.O.get(bk):null);if(L&&L.length){for(let bi=0;bi<L.length;bi++){const b=L[bi],ent=a.order&&a.order.type==='enter'&&a.order.target===b,h=ent?Math.max(6,b.size/2-4):(b.size/2+ar),dx=ax-b.x,dy=ay-b.y;if(dx<h&&dx>-h&&dy<h&&dy>-h){const px=h-Math.abs(dx),py=h-Math.abs(dy);if(px<py)ax+=Math.sign(dx||1)*px;else ay+=Math.sign(dy||1)*py;ch=true;}}if(ch){a.x=ax;a.y=ay;}}}
    if(dom!=='air')for(let i=0;i<n;i++){const a=U[i];if(a.x===a.px&&a.y===a.py)continue;if(!passXY(dom,a.x,a.y)){const nx=a.x,ny=a.y;if(passXY(dom,nx,a.py)){a.y=a.py;}else if(passXY(dom,a.px,ny)){a.x=a.px;}else{a.x=a.px;a.y=a.py;}}}
    if(dom==='ground')bridgeLanes(U,n);}
  for(let i=0;i<en;i++){const e=E[i];if(e.dead||e.kind==='jet')continue;e.x=Math.max(10,Math.min(MAPW-10,e.x));e.y=Math.max(10,Math.min(MAPH-10,e.y));}}

/* ---------- oil derricks (capture with infantry, Generals-style) ---------- */

/* ---------- oil derricks: capturable, and destructible ---------- */
const OIL_HP=1500;
/* ---------- capturable buildings of Battle (Abdullah 2026-11-13 20:21 + 20:24 "Keep capturable quarries and mines and power plants and field hospitals") ----------
   ONE system with the derricks: they are G.oil rows with o.tb = the type, so capture (infantry stand next to it ~6 s), the owner
   flag, shooting it down and the Construction Vehicle repair (8 s) are the code in updOil below. Neutral at the start; the effect
   goes ONLY to the owner (not allies), is the same for every nation, and the numbers are only here (TB). Income and healing run on
   the host (clients see the result in the snapshot). Map data: tb:[[x,y,'quarry'|'mine'|'plant'|'hosp']] in 02d-battlemaps.js.
   - Quarry: steady income, the same as an oil derrick.   - Mine: steady income, 30% more (14 vs 18 per 2 s, times the Battle income scale).
   - Power plant: while you hold it alive the owner has the extra power it makes (tbPlants(team), read by the Battle power meter).
   - Field Hospital: heals your infantry within 260 m (1.5% of their health per second), and infantry you train while you hold it
     come out as veterans (rank 1). */
const TB_HP=1200;
const TB={
  quarry:{name:'Quarry',inc:14,eff:'Pays you steady income, as much as an oil derrick, while you hold it.'},
  mine:{name:'Mine',inc:18,eff:'Pays you steady income, 30% more than a quarry or an oil derrick, while you hold it.'},
  plant:{name:'Power plant',pwr:1,eff:'Gives you its power on top of your own generators. Lose it and that power is gone.'},
  hosp:{name:'Field Hospital',r:260,heal:.015,eff:'Heals your infantry within 260 m (1.5% of their health every second). Infantry you train come out as veterans (rank 1) while you hold it.'}};
function tbOf(o){return o&&o.tb&&TB[o.tb]||null;}
function tbHeld(team,k){if(!G||!G.oil)return false;for(const o of G.oil)if(o.tb===k&&!o.dead&&o.owner===team)return true;return false;}
function tbPlants(team){let n=0;if(G&&G.oil)for(const o of G.oil)if(o.tb==='plant'&&!o.dead&&o.owner===team)n++;return n;}   // live power plants held by this team (the Battle power meter adds them)
function tbAdd(M,N){for(const q of (M.tech||[])){if(!TB[q.k])continue;const o={x:q.x,y:q.y,owner:-1,cp:new Array(N).fill(0),inc:0,tb:q.k};o.i=G.oil.length;o.hp=o.max=TB_HP;o.dead=false;o.burn=0;o.rep=0;G.oil.push(o);o.tg=oilTarget(o);o.tg.kind='techb';o.tg.s.name=TB[q.k].name;}}
// RESUPPLY (ORCH note, Abdullah 20:53 "Shouldnt these resupply"): EVERY captured map building (quarry, mine, plant, hospital, oil derricks, later the rest) is a
// small forward supply point for its owner while it stands. ONE list for the "your area" system of orch/ammozone to read - this is not a second supply system.
const TB_SUP_R=170;   // the same small circle a base building gives
function tbSupplyPts(team){const out=[];if(G&&G.oil)for(const o of G.oil)if(!o.dead&&o.owner===team&&!o.pw)out.push({x:o.x,y:o.y,r:(o.tb&&TB[o.tb].supR)||TB_SUP_R});return out;}
const TBNB=[];
function tbTick(dt){if(MODE==='client'||!G.oil)return;G.tbT=(G.tbT||0)+dt;if(G.tbT<.5)return;const st=G.tbT;G.tbT=0;
  for(let oi=0;oi<G.oil.length;oi++){const o=G.oil[oi];if(o.tb!=='hosp'||o.dead||o.owner<0)continue;const T=G.teams[o.owner];if(!T||T.out||T.reb)continue;const D=TB.hosp,rate=D.heal*st,r2=D.r*D.r,tn=nearbyN(o.x,o.y,D.r,TBNB);
    for(let ei=0;ei<tn;ei++){const e=TBNB[ei];if(e.dead||e.isB||e.team!==o.owner||e.hp>=e.max||e.s.dom!=='ground'||e.s.cls!=='inf'||e.inTun)continue;const dx=e.x-o.x,dy=e.y-o.y;if(dx*dx+dy*dy>r2)continue;e.hp=Math.min(e.max,e.hp+e.max*rate);}}}
/* ---------- City buildings: infantry can garrison them; any of them can be shot or shelled down ----------
   Each street-grid lot is one building. Up to 4-10 infantry (more in taller blocks) move in: they are safe inside
   and fire out at 20% longer range, while the building soaks up the damage. Rifles barely scratch it; shells,
   rockets, bombs and tank guns bring it down - and anyone inside is thrown out hurt. Rubble is passable. */
function initCiv(){const M=G.map;G.civ=[];G.civAt=new Map();(M.cityBlds||[]).forEach((b,i)=>{const k=Math.floor(b.y/CELL)*GW+Math.floor(b.x/CELL);let c=G.civAt.get(k);
    if(!c){c={i:G.civ.length,k,x:(k%GW)*CELL+CELL/2,y:Math.floor(k/GW)*CELL+CELL/2,b:[],h:0,dead:false,occ:[],g:null};G.civAt.set(k,c);G.civ.push(c);}c.b.push(i);c.h=Math.max(c.h,b.h);});
  for(const c of G.civ){c.max=c.hp=Math.round(600+c.h*16);c.cap=Math.min(10,4+Math.floor(c.h/18));}
  // ruined farmhouses in the countryside: low walls that 5 infantry can hold
  const R=mulberry((G.seed||1)*29+5),want=3+Math.round(2*WK);G.ruins=[];
  const ok=(x,y)=>{if(x<160||y<160||x>MAPW-160||y>MAPH-160)return false;if(Math.abs(M.depth(x,y))<M.hw(x)+120||M.mtn(x,y)>-60)return false;if(BASES.some(([bx,by])=>Math.hypot(x-bx,y-by)<560))return false;if(G.fields.some(f=>Math.hypot(f.x-x,f.y-y)<f.r+130))return false;if(G.oil.some(o=>Math.hypot(o.x-x,o.y-y)<150))return false;if(M.cityNear(x,y,90))return false;if(G.ruins.some(q=>Math.hypot(q.x-x,q.y-y)<500))return false;const k=Math.floor(y/CELL)*GW+Math.floor(x/CELL);return G.grid[k]===0;};
  for(let t=0;t<600&&G.ruins.length<want;t++){const x=R()*MAPW,y=R()*MAPH;if(!ok(x,y))continue;const c={i:G.civ.length,k:Math.floor(y/CELL)*GW+Math.floor(x/CELL),x,y,b:[],h:10,ruin:true,rot:R()*6.28,dead:false,occ:[],g:null,max:900,hp:900,cap:5};G.civ.push(c);G.ruins.push(c);
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const kk=c.k+dy*GW+dx;if(!G.civAt.has(kk))G.civAt.set(kk,c);}}}
function civAtXY(x,y){if(!G.civAt)return null;const c=G.civAt.get(Math.floor(y/CELL)*GW+Math.floor(x/CELL));return c&&!c.dead?c:null;}
function canGarrison(u){return !u.isB&&!u.dead&&isInf(u.s)&&!u.s.noAttack&&u.kind!=='hacker'&&u.kind!=='harv'&&u.kind!=='dozer';}
function civTarget(c){const ALL=new Array(16).fill(true);return c.tg||(c.tg={civ:c,isB:true,kind:'civb',x:c.x,y:c.y,r:16,size:32,team:-1,vs:ALL,s:{name:'City building',armor:'bld'},get dead(){return c.dead||!!c.g;},get hp(){return c.hp;},get max(){return c.max;}});}
function damageCiv(c,d,team){if(c.dead||d<=0||c.g)return;c.hp-=d;c.hit=G.t;if(c.hp<=0)collapseCiv(c,team);else civStage(c);}
function collapseCiv(c,team){if(c.dead)return;if(c.dug){dugoutBreak(c,team);return;}c.dead=true;c.ow=-1;c.cp=0;c.hp=0;if(G.grid[c.k]===3)gridOpen(c.k);rubMark(c);if(G.cover)G.cover[c.k]=Math.min(255,(G.cover[c.k]||0)+2);G.civDirty=true;
  const g=c.g;c.g=null;const occ=c.occ;c.occ=[];occ.forEach((u,i)=>{const a=i/Math.max(1,occ.length)*6.283;const p=nearestPassXY('ground',c.x+Math.cos(a)*30,c.y+Math.sin(a)*30)||[c.x,c.y];u.x=p[0];u.y=p[1];u.inTun=false;u.inGar=null;u.mv=G.t;u.order=null;u.target=null;u.hp*=.6;u.fear=(u.fear||0)+.5;G.ents.push(u);G.byId.set(u.id,u);});
  if(g&&!g.dead){g.dead=true;G.byId.delete(g.id);FXE('die',[g.id,g.x|0,g.y|0,KINDS.indexOf(g.kind),1,g.team]);}FXE('civd',[c.i]);if(typeof t10OnCollapseCiv==='function')t10OnCollapseCiv(c,team);if(typeof teOnBuildingDestroyed==='function')teOnBuildingDestroyed(c,team);if(occ.length)log(occ[0].team,`A building we held collapsed - ${occ.length} soldier${occ.length>1?'s':''} thrown clear.`,'w');}
function enterGarrison(u,c){if(c.dead){u.order=null;return;}if(c.g&&!ally(c.g.team,u.team)){u.order=null;return;}if(c.occ.length>=c.cap){u.order=null;log(u.team,c.dug?`That dugout is full (${c.cap} troops).`:`That building is full (${c.cap} troops).`,'w');return;}
  if(!c.g){const T=G.teams[u.team],s=bstats(T.fac,'garrison');const g=new Building(G.nid++,u.team,'garrison',s,c.x,c.y,s.size,s.size/2,c.max,c.hp,1,0,new Array(G.teams.length).fill(false),false);g.civ=c;if(c.dug){g.s=Object.assign({},s,{name:'Dugout',size:26,dugout:1});g.size=26;g.r=13;}G.vsN=-1;G.ents.push(g);G.byId.set(g.id,g);c.g=g;}
  u.order=null;u.target=null;u.guard=null;u.inTun=true;u.inGar=c;u.x=c.x;u.y=c.y;G.byId.delete(u.id);c.occ.push(u);}
function leaveGarrison(c){const g=c.g;if(!g)return;const occ=c.occ;c.occ=[];occ.forEach((u,i)=>{const a=i/Math.max(1,occ.length)*6.283;const p=nearestPassXY('ground',c.x+Math.cos(a)*30,c.y+Math.sin(a)*30)||[c.x,c.y];u.x=p[0];u.y=p[1];u.inTun=false;u.inGar=null;u.mv=G.t;u.order=null;G.ents.push(u);G.byId.set(u.id,u);});
  c.hp=Math.max(1,g.hp);if(c.dug)c.fd=G.t+DUGOUT.fade;g.dead=true;G.byId.delete(g.id);c.g=null;FXE('gone',[g.id,g.x|0,g.y|0,-1,1]);return occ;}
// the soldiers inside shoot from the windows
function updGarrison(g,dt){const c=g.civ;if(!c||c.dead){g.dead=true;return;}c.hp=g.hp;civStage(c);if(!c.occ.length){leaveGarrison(c);return;}
  let maxR=0;const occ=c.occ;
  for(let i=0;i<occ.length;i++){const u=occ[i];u.x=c.x;u.y=c.y;u.cd-=dt;u.hp=Math.min(u.max,u.hp+2*dt);u.fear=Math.max(0,(u.fear||0)-dt*.1);if(u.cd<=0){const r=u.s.rng*(c.roof?1.28:1.2);if(r>maxR)maxR=r;}}
  if(!maxR)return;
  let hasFoe=true;const H=G.hash;
  if(H&&!H.O.size&&G._foeM){let fm=0;for(let i=0;i<occ.length;i++){const ut=occ[i].team;if(ut>=0&&ut<G.teams.length)fm|=G._foeM[ut];}
    if(fm){hasFoe=false;const SR=maxR+60,x0=Math.floor((c.x-SR)/HC)+1,x1=Math.floor((c.x+SR)/HC)+1,y0=Math.floor((c.y-SR)/HC)+1,y1=Math.floor((c.y+SR)/HC)+1,M=H.M,hn=H.n;
      for(let cy=y0;cy<=y1&&!hasFoe;cy++){const row=cy*HW;for(let cx=x0;cx<=x1;cx++){const k=cx+row;if(k>=0&&k<hn&&(M[k]&fm)){hasFoe=true;break;}}}}}
  for(let i=0;i<occ.length;i++){const u=occ[i];if(u.cd>0)continue;const R=u.s.rng*(c.roof?1.28:1.2);
    let t=u.target&&!u.target.dead&&((u.target.x-c.x)*(u.target.x-c.x)+(u.target.y-c.y)*(u.target.y-c.y))<(R+u.target.r)*(R+u.target.r)&&seenBy(u.team,u.target)&&!smokeBlocksFire(u,u.target,u.s)?u.target:null;if(!t){t=hasFoe?nearestEnemy(u,R):null;u.target=t;}
    if(t&&!smokeBlocksFire(u,t,u.s)){fire(u,t,u.s.dmg*dmgOut(u),u.s.wpn,u.s.splash||0);u.cd=u.s.rof*rofMult(u);g.lastFire=G.t;}}}
function oilTarget(o){const ALL=new Array(16).fill(true);return{oil:o,isB:true,kind:'derrick',x:o.x,y:o.y,r:18,size:36,team:-1,vs:ALL,s:{name:'Oil derrick',armor:'bld'},get dead(){return o.dead;},get hp(){return o.hp;},get max(){return o.max;}};}
/* ---------- Ammo & SUPPLY LINES (Abdullah 2026-11-03; for Battle 2026-11-13 20:06 + 20:19 "Bring supply lines into battle") ----------
   Ground combat units carry u.am shots (max u.amx); every shot spends one. At 0 vehicles can't fire and infantry only plink with a sidearm
   (12% damage). YOUR AREA - where units refill (7% of a full load per second) - is: a circle around each of your finished buildings (Command
   Center 380, Supply Depot 320 - half while the depot is cut off from your network -, any other base building 170), every map building you
   hold (derricks, power plants, quarries, mines, hospitals: 170; an ammo dump 340 and twice as fast), and your SUPPLY
   LINES: the roads that run out from those buildings (lgCover in 03c-logistics: up to LG_REACH of road from each, over neutral junctions, never
   through an enemy base or depot; craters, blown bridges, enemy checkpoints and enemy troops standing on a road cut it; 120 either side).
   Outside it units fight on until their ammo is empty, then they must come back or get an Ammo Truck (kind 'ammot', updAmmoTrucks; the money truck 'harv' never refills ammo) - there are no timers.
   Test range: unlimited ammo, no badge. Host-only; clients get am/supply as bits of the unit snapshot. */
const AMMOT_R=175,AMMOT_CAP=1000,AMMOT_FILL=.25,AMMOT_RATE=.28,AMMOT_N=6,AM_CACHE_MAX=3,AM_DROP_COST=150,AM_DROP_CD=30;   /* Ammo Truck: serve radius, class-weighted stock, refill/sec inside depot, share of mag/sec, units served at once */
const SUP_R={hq:380,depot:320,airfield:280,base:170,road:120,ammo:340};
const SUP_NOB=new Set(['wall','gate','mine','tunnel']);
function ammoOn(){return !!(G&&!G.over);}
function hasAmmo(u){if(!u||u.isB||!u.s||u.s.noAttack||u.s.fake||u.popFree||u.s.cap)return false;const k=u.kind,s=u.s;if(k==='ammot'||k==='jet'||k==='drone'||k==='fpvt'||k==='bmt'||k==='dcarrier'||s.wpn==='boom'||s.dom==='naval')return false;return s.dom==='ground'||s.cls==='heli';}
function isHeavyAmmo(u){const s=u&&u.s;return !!s&&(s.cls==='arty'||s.wpn==='missile'||s.cls==='tank'||s.cls==='at'||s.wpn==='at'||s.cls==='aa'||s.cls==='heli'||s.wpn==='shell');}
function ammoCap(s,fac){const b=fac&&typeof blocOf==='function'?blocOf(fac):'';if(s.cls==='ammot')return b==='EUR'?1350:AMMOT_CAP;if(s.amCap)return s.amCap;if(s.cls==='arty'||s.wpn==='missile')return b==='EUR'?22:16;if(s.cls==='heli')return 18;if(s.cls==='tank')return 22;if(s.cls==='at'||s.wpn==='at')return 12;if(s.cls==='aa')return s.wpn==='missile'?16:40;if(isInf(s)&&s.wpn==='shell')return 16;if(isInf(s)&&s.wpn==='gun')return Math.max(55,Math.min(240,Math.round(130/Math.max(.25,s.rof||.5))));return Math.max(20,Math.min(200,Math.round(100/Math.max(.25,s.rof||.5))));}
function ammoWeight(u){const s=u.s;if(!s)return 75;if(s.cls==='arty'||s.wpn==='missile')return 180;if(s.cls==='tank'||s.cls==='heli')return 120;if(s.cls==='at'||s.wpn==='at'||s.cls==='aa'||s.cls==='shell')return 85;if(isInf(s)&&s.wpn==='gun')return 40;return 75;}
function ammoInit(u){const T=G&&G.teams&&G.teams[u.team];u.amx=ammoCap(u.s,T&&T.fac);u.am=u.amx;}
function amCacheAdd(o){if(!G.amCaches)G.amCaches=[];const id=G.amCacheId=(G.amCacheId|0)+1;const c={id,team:o.team,x:Math.round(o.x),y:Math.round(o.y),am:Math.round(o.am),amx:Math.round(o.amx||o.am),hp:o.hp||260,max:o.max||o.hp||260,r:o.r||175,kind:o.kind||'cache',stealth:o.stealth?1:0,cap:0,capT:-1,det:0,ttl:o.ttl||0,dead:false,_fxT:0};G.amCaches.push(c);return c;}
function detonateAmmo(x,y,am,ownerTeam,killerTeam){if(!G||G.over||am<=120)return;
  if(_expD>0){_tmPush(.14,()=>{if(!G||G.over)return;detonateAmmo(x,y,am,ownerTeam,killerTeam);});return;}
  const f=Math.min(1,am/1000),rad=Math.round(70+115*f),dmg=Math.round(180+520*f),kt=killerTeam!=null?killerTeam:-1;
  FXE('txt',[x|0,y|0,'AMMO COOK-OFF!',kt,ownerTeam]);
  explode(x,y,rad,dmg,kt,'shell','cookoff');
  for(const [dl,ox,oy,sc,dm] of [[.28,simRnd(-28,28),simRnd(-28,28),.6,.45],[.62,simRnd(-28,28),simRnd(-28,28),.5,.38]]){
    const bx=x+ox,by=y+oy;
    _tmPush(dl,()=>{if(!G||G.over)return;explode(bx,by,Math.round(rad*sc),Math.round(dmg*dm),kt,'shell','cookoff');});}
  const O=ownerTeam>=0&&G.teams[ownerTeam];if(O&&!O.ai&&G.t-(O.amCookW??-99)>10){O.amCookW=G.t;log(ownerTeam,'An ammo load cooked off in a massive explosion!','bad',x,y);}
  const K=kt>=0&&kt!==ownerTeam&&G.teams[kt];if(K&&!K.ai&&!ally(kt,ownerTeam)&&G.t-(K.amCookW??-99)>10){K.amCookW=G.t;log(kt,'Direct hit! Enemy ammo cooked off!','g',x,y);}}
const _AM_NB=[],_AM_CAND=[],_AM_P=[];
function _amPrio(u){if(u.am<=0)return isHeavyAmmo(u)?0:2;if(u.am<u.amx*.45)return isHeavyAmmo(u)?1:2;return 3;}
function _amFeedCmp(a,b){const pa=_amPrio(a),pb=_amPrio(b);if(pa!==pb)return pa-pb;return (a.am/Math.max(1,a.amx))-(b.am/Math.max(1,b.amx));}
function _amBloc(team){const T=G&&G.teams&&G.teams[team];return T&&typeof blocOf==='function'?blocOf(T.fac):'';}
function amNearDepot(u,preferConn){vsLists();const B=G.vsB;let best=null,bd=1e18,bestC=null,bdC=1e18;const amp=G.map&&G.map.amphib;
  for(let i=0;i<B.length;i++){const b=B[i];if(b.dead||b.built<1||!ally(b.team,u.team))continue;if(b.kind!=='depot'&&b.kind!=='hq')continue;if(amp&&!aiSameLand(u.x,u.y,b.x,b.y))continue;
    const dx=b.x-u.x,dy=b.y-u.y,d2=dx*dx+dy*dy+(b.kind==='depot'?-12000:0);
    if(preferConn&&b.kind==='depot'&&!lgDepCut(b)&&d2<bdC){bdC=d2;bestC=b;}
    if(d2<bd){bd=d2;best=b;}}
  return bestC||best;}
function amFindSupply(u){const isHeli=u.s&&u.s.cls==='heli';let best=null,bd=1e18;const amp=G.map&&G.map.amphib&&!isHeli;
  if(!isHeli){
    const L=G.amCaches;if(L)for(let i=0;i<L.length;i++){const c=L[i];if(c.dead||c.kind==='salvage'||c.am<=80||!ally(c.team,u.team))continue;if(amp&&!aiSameLand(u.x,u.y,c.x,c.y))continue;const d2=(c.x-u.x)*(c.x-u.x)+(c.y-u.y)*(c.y-u.y);if(d2<bd){bd=d2;best={x:c.x,y:c.y};}}
    const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||e.isB||e.kind!=='ammot'||e.smug||e.am<=120||!ally(e.team,u.team))continue;if(amp&&!aiSameLand(u.x,u.y,e.x,e.y))continue;const d2=(e.x-u.x)*(e.x-u.x)+(e.y-u.y)*(e.y-u.y);if(d2<bd){bd=d2;best={x:e.x,y:e.y};}}}
  vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const b=B[i];if(b.dead||b.built<1||!ally(b.team,u.team))continue;if(isHeli?(b.kind!=='airfield'&&b.kind!=='hq'):(b.kind!=='depot'&&b.kind!=='hq'))continue;if(amp&&!aiSameLand(u.x,u.y,b.x,b.y))continue;
    const d2=(b.x-u.x)*(b.x-u.x)+(b.y-u.y)*(b.y-u.y);if(d2<bd){bd=d2;best={x:b.x,y:b.y};}}
  return best;}
function amStandoff(tr,t){const tx=t.target&&!t.target.dead?t.target:null;const a=tx?Math.atan2(t.y-tx.y,t.x-tx.x):(t.ang!=null?t.ang+Math.PI:0);
  const wx=Math.max(40,Math.min(MAPW-40,t.x+Math.cos(a)*130)),wy=Math.max(40,Math.min(MAPH-40,t.y+Math.sin(a)*130));
  return passXY('ground',wx,wy)?[wx,wy]:(nearestPassXY('ground',wx,wy)||[t.x,t.y]);}
function updAmmoTruck(u,dt){const o=u.order;
  if(o&&(o.type==='move'||o.type==='amove')){const dx=o.x-u.x,dy=o.y-u.y;if(dx*dx+dy*dy<625||stalled(u,o)){u.amAx=u.x;u.amAy=u.y;u.order=null;}else navTo(u,o.x,o.y,dt,true);return;}
  if(u.am===undefined)ammoInit(u);
  u._amT=(u._amT||0)-dt;const think=u._amT<=0;if(think)u._amT=.5+(u.id%5)*.06;
  if(think&&u.amMode!=='shuttle'){
    const empty=u.am<=u.amx*.15;
    let lowNeed=false;if(!empty&&u.am<u.amx*.55){const nn=G.hash?nearbyN(u.x,u.y,260,_AM_NB):G.ents.length,arr=G.hash?_AM_NB:G.ents;for(let i=0;i<nn;i++){const e=arr[i];if(!e.dead&&!e.isB&&ally(e.team,u.team)&&hasAmmo(e)&&e.am!==undefined&&e.am<e.amx*.85){lowNeed=true;break;}}if(!lowNeed){u.amMode='shuttle';if(u.amAx==null&&!u.amEsc&&!u.amCacheId){u.amAx=u.x;u.amAy=u.y;}}}
    if(empty){if(u.amAx==null&&!u.amEsc&&!u.amCacheId){u.amAx=u.x;u.amAy=u.y;}u.amMode='shuttle';}}
  if(u.amMode==='shuttle'){if(u.am>=u.amx*.99){u.amMode=u.amEsc&&G.byId.get(u.amEsc)&&!G.byId.get(u.amEsc).dead?'escort':(u.amCacheId&&G.amCaches&&G.amCaches.some(c=>c.id===u.amCacheId&&!c.dead&&ally(c.team,u.team)))?'cache':'idle';if(u.amMode==='idle'&&u.amAx!=null)u._amGoA=1;}
    else{const dp=amNearDepot(u,true);if(dp){const d2=(dp.x-u.x)*(dp.x-u.x)+(dp.y-u.y)*(dp.y-u.y);if(d2>48400)navTo(u,dp.x,dp.y,dt,true);else u.v=0;}return;}}
  if(u.amMode==='escort'){const t=u.amEsc?G.byId.get(u.amEsc):null;if(!t||t.dead||t.inTun||!ally(t.team,u.team)){u.amEsc=0;u.amMode='idle';}
    else{const sp=amStandoff(u,t),dx=sp[0]-u.x,dy=sp[1]-u.y;if(dx*dx+dy*dy>2025)navTo(u,sp[0],sp[1],dt,true);else u.v=0;return;}}
  if(u.amMode==='cache'){const c=u.amCacheId&&G.amCaches?G.amCaches.find(q=>q.id===u.amCacheId&&!q.dead&&ally(q.team,u.team)):null;
    if(!c){u.amCacheId=0;u.amMode='idle';}
    else{const dx=c.x-u.x,dy=c.y-u.y;if(dx*dx+dy*dy>4225)navTo(u,c.x,c.y,dt,true);else u.v=0;return;}}
  if(u.amMode==='serve'){const t=u.amSrv?G.byId.get(u.amSrv):null;
    if(!t||t.dead||!ally(t.team,u.team)||(t.am!==undefined&&t.am>=t.amx*.95)){u.amSrv=0;u.amMode=u.amEsc&&G.byId.get(u.amEsc)&&!G.byId.get(u.amEsc).dead?'escort':'idle';}
    else{const sp=amStandoff(u,t),dx=sp[0]-u.x,dy=sp[1]-u.y;if(dx*dx+dy*dy>3600)navTo(u,sp[0],sp[1],dt,true);else u.v=0;return;}}
  if(u._amGoA&&u.amAx!=null){const dx=u.amAx-u.x,dy=u.amAy-u.y;if(dx*dx+dy*dy<2025)u._amGoA=0;else{navTo(u,u.amAx,u.amAy,dt,true);return;}}
  if(think&&u.am>u.amx*.25&&!u.order){const nn=G.hash?nearbyN(u.x,u.y,750,_AM_NB):G.ents.length,arr=G.hash?_AM_NB:G.ents;let best=null,bp=9,bd=1e18;const amp=G.map&&G.map.amphib;
    for(let i=0;i<nn;i++){const e=arr[i];if(e.dead||e.isB||!ally(e.team,u.team)||!hasAmmo(e)||e.am===undefined||e.am>=e.amx*.45)continue;if(amp&&!aiSameLand(u.x,u.y,e.x,e.y))continue;const p=_amPrio(e),d2=(e.x-u.x)*(e.x-u.x)+(e.y-u.y)*(e.y-u.y);if(p<bp||(p===bp&&d2<bd)){bp=p;bd=d2;best=e;}}
    if(best&&bd>25600){u.amSrv=best.id;u.amMode='serve';}}}
function supplyData(){const N=G.teams.length,P=_AM_P;if(P.length!==N){P.length=0;for(let i=0;i<N;i++)P.push([]);}else for(let i=0;i<N;i++)P[i].length=0;
  vsLists();const B=G.vsB;
  for(let i=0;i<B.length;i++){const b=B[i];if(b.dead||b.built<1||b.team<0||b.team>=N||SUP_NOB.has(b.kind))continue;
    const isDep=b.kind==='depot',isHq=b.kind==='hq',isAf=b.kind==='airfield';
    const r=isHq?SUP_R.hq:isDep?SUP_R.depot:isAf?SUP_R.airfield:SUP_R.base;
    const cut=isDep&&lgDepCut(b)&&!((b.airSupT||0)>G.t);
    const rate=isHq?.14:isDep?(cut?.055:.14):isAf?(_amBloc(b.team)==='MEC'?.175:.14):.08;
    const trkRate=isHq?.25:isDep?(cut?.10:.25):0;
    P[b.team].push({x:b.x,y:b.y,r,rate,trkRate});}
  const OL=G.oil;if(OL)for(let i=0;i<OL.length;i++){const o=OL[i];if(o.dead||o.owner<0||o.owner>=N)continue;const cut=!o.sea&&lgOilCut(o);P[o.owner].push({x:o.x,y:o.y,r:SUP_R.base,rate:cut?.04:.09,trkRate:0});}
  return{n:N,P};}
function supplyPoints(){return supplyData().P;}
function _amFeedGroup(ox,oy,team,rad,rate,st,stockObj,hotK){
  const r2=rad*rad,nn=G.hash?nearbyN(ox,oy,rad,_AM_NB):G.ents.length,arr=G.hash?_AM_NB:G.ents;_AM_CAND.length=0;
  for(let i=0;i<nn;i++){const e=arr[i];if(e.dead||e.isB||!ally(e.team,team)||!hasAmmo(e))continue;const dx=e.x-ox,dy=e.y-oy;if(dx*dx+dy*dy>r2)continue;if(e.am===undefined)ammoInit(e);if(hotK){e.hotT=G.t+1.4;e._hotK=e._hotK?Math.min(e._hotK,hotK):hotK;}if(e.am<e.amx*.999)_AM_CAND.push(e);else e.sup=1;}
  if(!_AM_CAND.length)return;
  if(_AM_CAND.length>AMMOT_N)_AM_CAND.sort(_amFeedCmp);
  const lim=Math.min(AMMOT_N,_AM_CAND.length);
  for(let i=0;i<lim;i++){const e=_AM_CAND[i];if(stockObj.am<=0)break;
    const need=e.amx-e.am,step=Math.min(need,e.amx*rate*st),wt=ammoWeight(e),cost=Math.max(.5,step/Math.max(1,e.amx)*wt);
    const k=cost>stockObj.am?stockObj.am/cost:1;
    e.am=Math.min(e.amx,e.am+step*k);stockObj.am=Math.max(0,stockObj.am-cost*k);e.sup=1;
    if(i<2&&G.t>(stockObj._fxT||0)){FXE('amfx',[ox|0,oy|0,e.x|0,e.y|0]);stockObj._fxT=G.t+.45;}}}
function updAmmo(st){if(!ammoOn())return;const E=G.ents,en=E.length,TS=G.teams,NT=TS.length;
  for(let i=0;i<en;i++){const e=E[i];if(!e.dead&&!e.isB){e.sup=0;e._hotK=0;if(e.am===undefined&&(hasAmmo(e)||e.kind==='ammot'))ammoInit(e);}}
  const SP=supplyData().P;
  // 1) Static buildings & captured map buildings (+ depot refill for Ammo Trucks)
  for(let ti=0;ti<NT;ti++){const list=SP[ti];if(!list||!list.length)continue;
    for(let si=0;si<list.length;si++){const p=list[si],r2=p.r*p.r,nn=G.hash?nearbyN(p.x,p.y,p.r,_AM_NB):en,arr=G.hash?_AM_NB:E;
      for(let i=0;i<nn;i++){const e=arr[i];if(e.dead||e.isB||!ally(e.team,ti))continue;const dx=e.x-p.x,dy=e.y-p.y;if(dx*dx+dy*dy>r2)continue;
        if(e.kind==='ammot'&&!e.smug){if(p.trkRate>0){e.am=Math.min(e.amx,e.am+e.amx*p.trkRate*st);e.sup=1;}}
        else if(hasAmmo(e)){e.sup=1;if(e.am<e.amx)e.am=Math.min(e.amx,e.am+e.amx*p.rate*st);}}}}
  // 2) Tunnels & Bunkers (RES bloc reloads 2x faster inside tunnels/posts)
  for(let ti=0;ti<NT;ti++){const T=TS[ti],tunR=_amBloc(ti)==='RES'?.28:.14;
    if(T.tun&&T.tun.length)for(let j=0;j<T.tun.length;j++){const u=T.tun[j];if(hasAmmo(u)){if(u.am===undefined)ammoInit(u);u.am=Math.min(u.amx,u.am+u.amx*tunR*st);u.sup=1;}}}
  vsLists();const VB=G.vsB;for(let bi=0;bi<VB.length;bi++){const b=VB[bi];if(b.dead||b.built<1||!b.gar||!b.gar.length)continue;const rt=(isTun(b)||isPost(b))&&_amBloc(b.team)==='RES'?.28:.14;
    for(let j=0;j<b.gar.length;j++){const u=b.gar[j];if(hasAmmo(u)){if(u.am===undefined)ammoInit(u);u.am=Math.min(u.amx,u.am+u.amx*rt*st);u.sup=1;}}}
  // 3) APC built-in small-arms reserve (dismounted + riding infantry)
  for(let i=0;i<en;i++){const e=E[i];if(e.dead||e.isB||e.kind!=='apc')continue;const isWst=_amBloc(e.team)==='WST';
    if(Array.isArray(e.cargo))for(let j=0;j<e.cargo.length;j++){const p=e.cargo[j];if(hasAmmo(p)&&isInf(p.s)){if(p.am===undefined)ammoInit(p);p.am=Math.min(p.amx,p.am+p.amx*.12*st);p.sup=1;}}
    const nn=G.hash?nearbyN(e.x,e.y,155,_AM_NB):en,arr=G.hash?_AM_NB:E;
    for(let j=0;j<nn;j++){const u=arr[j];if(u.dead||u.isB||!ally(u.team,e.team)||!hasAmmo(u)||!isInf(u.s))continue;const dx=u.x-e.x,dy=u.y-e.y;if(dx*dx+dy*dy>24025)continue;u.sup=1;if(u.am<u.amx)u.am=Math.min(u.amx,u.am+u.amx*.10*st);if(isWst){u.hotT=G.t+1.4;u._hotK=.82;}}}
  // 4) Field Ammo Caches, Air-Drops & Salvage Crates
  const CL=G.amCaches;if(CL&&CL.length){let w=0;for(let i=0;i<CL.length;i++){const c=CL[i];if(c.dead||c.am<=0||(c.ttl&&G.t>c.ttl))continue;
    if(c.kind==='salvage'){const nn=G.hash?nearbyN(c.x,c.y,c.r,_AM_NB):en,arr=G.hash?_AM_NB:E;let took=false;
      for(let j=0;j<nn;j++){const u=arr[j];if(u.dead||u.isB||!hasAmmo(u)||u.s.dom!=='ground'||u.am>=u.amx*.98)continue;const dx=u.x-c.x,dy=u.y-c.y;if(dx*dx+dy*dy>c.r*c.r)continue;
        const gain=u.amx*(_amBloc(u.team)==='RES'?.55:.35);u.am=Math.min(u.amx,u.am+gain);u.sup=1;FXE('txt',[u.x|0,u.y|0,'+AMMO SCAVENGED',u.team,-2]);took=true;break;}
      if(took)continue;CL[w++]=c;continue;}
    // Stealth detection for RES camouflaged caches
    if(c.stealth){let det=0;const dn=G.hash?nearbyN(c.x,c.y,340,_AM_NB):en,da=G.hash?_AM_NB:E;
      for(let j=0;j<dn;j++){const u=da[j];if(u.dead||u.isB||u.team<0||ally(u.team,c.team))continue;const d2=(u.x-c.x)*(u.x-c.x)+(u.y-c.y)*(u.y-c.y);const rec=u.kind==='recon'||u.kind==='uav'||u.kind==='drone'||u.kind==='cbr';if(d2<(rec?115600:25600))det|=1<<u.team;}c.det=det;}
    // Enemy ground combat capture (3 s inf baseline; vehicles capture faster)
    let def=false,capTeam=-1,capMix=false,cMaxB=0,cSumB=0,cHInf=0,cHVeh=0;const cn=G.hash?nearbyN(c.x,c.y,95,_AM_NB):en,ca=G.hash?_AM_NB:E;
    for(let j=0;j<cn;j++){const u=ca[j];if(u.dead||u.isB||u.team<0||u.s.dom!=='ground')continue;const d2=(u.x-c.x)*(u.x-c.x)+(u.y-c.y)*(u.y-c.y);
      if(ally(u.team,c.team)){if(d2<=9025)def=true;}
      else if(d2<=4900){const bp=typeof tcUnitCapBps==='function'?tcUnitCapBps(u):(isInf(u.s)&&!u.s.noAttack?10000:0);if(bp>0){if(capTeam<0)capTeam=u.team;else if(!ally(capTeam,u.team))capMix=true;if(bp>cMaxB)cMaxB=bp;cSumB+=bp;if(isInf(u.s))cHInf=1;else cHVeh=1;}}}
    if(!def&&capTeam>=0&&!capMix&&cMaxB>0){const sp=typeof tcGroupCapBps==='function'?tcGroupCapBps(cMaxB,cSumB,cHInf,cHVeh,0,26000)/10000:1;c.capT=capTeam;c.cap=(c.cap||0)+(st/3)*sp;if(c.cap>=1){const old=c.team;c.team=capTeam;c.cap=0;c.capT=-1;c.stealth=_amBloc(capTeam)==='RES'?1:0;c.det=0;FXE('txt',[c.x|0,c.y|0,'AMMO CAPTURED!',capTeam,old]);log(capTeam,'Captured an enemy ammo pile!','g',c.x,c.y);log(old,'Enemy forces captured our ammo pile!','bad',c.x,c.y);}}
    else c.cap=Math.max(0,(c.cap||0)-st*.3);
    // Serve nearby allied units + Hot-Loaded bonus
    _amFeedGroup(c.x,c.y,c.team,c.r,.26,st,c,_amBloc(c.team)==='WST'?.82:.85);
    if(c.am>0)CL[w++]=c;}CL.length=w;}
  // 5) Ammo Trucks (pour into friendly cache if parked beside it, else feed up to 6 units + Hot-Loaded)
  for(let i=0;i<en;i++){const u=E[i];if(u.dead||u.isB||u.kind!=='ammot'||u.smug||u.am<=0||u.amMode==='shuttle')continue;
    if(CL&&CL.length)for(let j=0;j<CL.length;j++){const c=CL[j];if(c.dead||c.kind==='salvage'||!ally(c.team,u.team)||c.am>=c.amx*.92)continue;const dx=c.x-u.x,dy=c.y-u.y;if(dx*dx+dy*dy<=8100){const mv=Math.min(u.am,c.amx-c.am,300*st);c.am+=mv;u.am-=mv;if(G.t>(u._amFxT||0)){FXE('amfx',[u.x|0,u.y|0,c.x|0,c.y|0]);u._amFxT=G.t+.5;}}}
    if(u.am>0)_amFeedGroup(u.x,u.y,u.team,AMMOT_R,AMMOT_RATE,st,u,_amBloc(u.team)==='WST'?.82:.85);}
  // 6) Auto-return units that pressed R to resupply once full
  for(let i=0;i<en;i++){const u=E[i];if(u.dead||u.isB||!u.resupRet||!hasAmmo(u))continue;if(u.am>=u.amx*.98){const rx=u.resupRet.x,ry=u.resupRet.y;u.resupRet=null;u.retreat=0;setMove(u,rx,ry,'amove');}}}
function updAmmoTrucks(){}
function updSupply(dt){G.supT=(G.supT||0)+dt;if(G.supT<.5)return;const st=G.supT;G.supT=0;updAmmo(st);polTick(st);}
/* Roads: the map's road network is the supply-line graph (03c-logistics). Battle has no towns: the old town and hamlet buildings are plain
   civilian buildings any infantry can garrison (G.civ, c.ti=-1). */
function initRoads(){for(const c of G.civ)c.ti=-1;lgInit();lgBridges();}
function damageOil(o,d,team){if(o.dead||d<=0)return;if(team!=null&&ally(team,o.owner))return;o.hp-=d;o.hit=G.t;if(o.hp<=0)destroyOil(o,team);}
function destroyOil(o,team){const prev=o.owner;o.dead=true;o.hp=0;o.owner=-1;o.cp.fill(0);o.burn=9;o.rep=0;
  FXE('boom',[o.x|0,o.y|0,30,1]);FXE('boom',[(o.x+14)|0,(o.y-6)|0,18,0]);
  if(team!=null&&team>=0)log(team,o.tb?TB[o.tb].name+' destroyed.':o.pw?'Power plant destroyed.':'Oil derrick destroyed.','g');if(prev>=0&&prev!==team)log(prev,o.tb?'Our '+TB[o.tb].name+' was destroyed! Repair it with the Construction Vehicle.':o.pw?'One of our power plants was destroyed! Repair it with the Construction Vehicle.':'One of our oil derricks was destroyed!','w');}
const OILNB=[],OIL_PRES=[];let OIL_HERE=[],OIL_MAX=new Int32Array(16),OIL_SUM=new Int32Array(16),OIL_INF=new Uint8Array(16),OIL_VEH=new Uint8Array(16);
function updOil(dt){G.oilT=(G.oilT||0)+dt;if(G.oilT>=.2){const odt=G.oilT;G.oilT=0;const N=G.teams.length,OL=G.oil;
  const here=OIL_HERE.length===N?OIL_HERE:(OIL_HERE=new Array(N).fill(0));
  if(N>OIL_MAX.length){OIL_MAX=new Int32Array(N);OIL_SUM=new Int32Array(N);OIL_INF=new Uint8Array(N);OIL_VEH=new Uint8Array(N);}
  for(let oi=0;oi<OL.length;oi++){const o=OL[oi];if(o.cp.length!==N)o.cp=new Array(N).fill(0);
    for(let t=0;t<N;t++)here[t]=0;
    OIL_MAX.fill(0,0,N);OIL_SUM.fill(0,0,N);OIL_INF.fill(0,0,N);OIL_VEH.fill(0,0,N);
    const nn=G.hash?nearbyN(o.x,o.y,o.sea?135:85,OILNB):G.ents.length,arr=G.hash?OILNB:G.ents;
    for(let i=0;i<nn;i++){const e=arr[i];if(e.dead||e.isB||e.inTun||e.kind==='harv'||e.kind==='ammot'||e.team===G.reb||e.team<0||e.team>=N)continue;const dx=e.x-o.x,dy=e.y-o.y;
      if(e.s.dom!=='ground'){if(!(o.sea&&e.s.dom==='naval'&&!e.s.sub&&dx*dx+dy*dy<15625))continue;
        const bp=(e.s.cls==='ship'||e.s.carrier)?16000:13500,tm=e.team;here[tm]+=bp;OIL_SUM[tm]+=bp;if(bp>OIL_MAX[tm])OIL_MAX[tm]=bp;OIL_VEH[tm]=1;continue;}
      if(e.kind==='dozer'&&!o.dead)continue;
      const capR=o.dead?PW_R:75;
      if(dx>-capR&&dx<capR&&dy>-capR&&dy<capR&&dx*dx+dy*dy<capR*capR){
        const bp=(o.dead&&e.kind==='dozer')?10000:(typeof tcUnitCapBps==='function'?tcUnitCapBps(e):10000);
        if(bp<=0)continue;const tm=e.team;here[tm]+=bp;OIL_SUM[tm]+=bp;if(bp>OIL_MAX[tm])OIL_MAX[tm]=bp;
        if(isInf(e.s)||e.kind==='dozer')OIL_INF[tm]=1;else OIL_VEH[tm]=1;}}
    let np=0;for(let t=0;t<N;t++)if(here[t])OIL_PRES[np++]=t;
    let allA=np>0;if(allA){const p0=OIL_PRES[0];for(let i=1;i<np;i++)if(!ally(OIL_PRES[i],p0)){allA=false;break;}}
    o.cont=(np>1&&!allA)?1:0;
    if(o.dead){o.burn=Math.max(0,o.burn-odt);let hasDz=false;
      if((o.pw||o.tb)&&np){const p0=OIL_PRES[0],dn=G.hash?nearbyN(o.x,o.y,PW_R,_DZ_N):G.ents.length,da=G.hash?_DZ_N:G.ents;
        for(let i=0;i<dn;i++){const e=da[i];if(e.kind==='dozer'&&!e.dead&&e.team===p0&&(e.x-o.x)*(e.x-o.x)+(e.y-o.y)*(e.y-o.y)<PW_R*PW_R){hasDz=true;break;}}}
      const pwOk=!(o.pw||o.tb)||hasDz;
      if(pwOk&&allA){const t=OIL_PRES[0];o.cp[t]+=odt;if(o.cp[t]>=((o.pw||o.tb)?PW_FIX:12)){o.dead=false;o.hp=o.max*.4;o.owner=t;o.cp.fill(0);o.cont=0;log(t,o.tb?TB[o.tb].name+' repaired.':o.pw?'Power plant repaired.':'Oil derrick repaired and captured.','g',o.x,o.y);}}
      else if(!o.cont)for(let t=0;t<N;t++)if(!here[t])o.cp[t]=Math.max(0,o.cp[t]-odt*.5);
      continue;}
    if(!o.cont){
      if(allA&&np>0){
        let t=OIL_PRES[0],bestP=here[t];for(let i=1;i<np;i++){const tm=OIL_PRES[i];if(here[tm]>bestP){bestP=here[tm];t=tm;}}
        let mB=0,sB=0,hI=0,hV=0;for(let i=0;i<np;i++){const tm=OIL_PRES[i];if(ally(tm,t)){if(OIL_MAX[tm]>mB)mB=OIL_MAX[tm];sB+=OIL_SUM[tm];if(OIL_INF[tm])hI=1;if(OIL_VEH[tm])hV=1;}}
        if(!ally(o.owner,t)&&mB>0){
          const sp=typeof tcGroupCapBps==='function'?tcGroupCapBps(mB,sB,hI,hV,0,26000)/10000:1;
          o.cp[t]+=odt*sp;
          if(o.cp[t]>=6){const prev=o.owner;o.owner=t;o.cp.fill(0);
            const nm=o.tb?TB[o.tb].name:o.pw?'Power plant':'Oil derrick';
            FXE('halo',[o.x|0,o.y|0,68,0xf2c94c]);FXE('txt',[o.x|0,o.y|0,nm.toUpperCase()+' SECURED!',t,prev]);
            log(t,o.tb?TB[o.tb].name+' captured. '+TB[o.tb].eff:o.pw?'Power plant captured.':'Oil derrick captured.','g',o.x,o.y);
            if(prev>=0&&prev!==t){log(prev,o.tb?'The enemy captured our '+TB[o.tb].name+'!':o.pw?'The enemy captured one of our power plants!':'An oil derrick was captured by the enemy!','w',o.x,o.y);if(!o.pw&&!o.tb)pubNews('oil',t,prev);}}
        }
        for(let k=0;k<N;k++)if(k!==t)o.cp[k]=Math.max(0,o.cp[k]-odt*.5);
      }else for(let k=0;k<N;k++)o.cp[k]=Math.max(0,o.cp[k]-odt*.5);
    }
    if(o.hp<o.max&&G.t-(o.hit??-99)>8)o.hp=Math.min(o.max,o.hp+o.max*.01*odt);
    if(o.owner>=0&&!o.pw&&(!o.tb||TB[o.tb].inc)){o.inc+=odt;if(o.inc>=2){o.inc=0;const T=G.teams[o.owner],cut=!o.sea&&lgOilCut(o)?.6:1;T.credits+=o.tb?Math.round(TB[o.tb].inc*(G.bs||1)*incMul(T)*cut):Math.round(14*(T.F.mods.oil||1)*(G.bs||1)*incMul(T)*cut);}}}}
  econTick(dt);}
// income buildings pay every 2 seconds; a team's extra ones earn less each
// Sanctions: income multiplier for a team (1 normally; 0.8 while sanctioned, 0.92 with Smuggling Routes). T.sanc = sim time it ends.
function incMul(T){return (T.sanc>G.t?(T.upg.smug?.92:.8):1)*econUp(T.fac)*(typeof ffIncomeMul==='function'?ffIncomeMul(T):1);}
let _EC_PER=new Uint16Array(16);
function econTick(dt){G.ecT=(G.ecT||0)+dt;if(G.ecT<2)return;G.ecT-=2;smugTick();for(let i=0;i<G.teams.length;i++){const T=G.teams[i];if(T.sanc>G.t&&T.upg.smug&&!T.dummy)T.credits+=6;}  // smuggling trickle: 3 cash/s while sanctioned
vsLists();const tn=G.teams.length,per=_EC_PER.length>=tn?_EC_PER:(_EC_PER=new Uint16Array(tn));per.fill(0,0,tn);const B=G.vsB;for(let i=0;i<B.length;i++){const b=B[i];if(b.dead||b.kind!=='econ'||b.built<1)continue;const k=++per[b.team];const T=G.teams[b.team];if(T.dummy)continue;
  const v=b.s.inc*2*ECON_RATE[Math.min(k-1,ECON_RATE.length-1)]*((b.dis||0)>G.t?0:1)*incMul(T);b.acc=(b.acc||0)+v;const w=Math.floor(b.acc);if(w>0){b.acc-=w;T.credits+=w;}}}

/* ---------- Test Range: unlimited money, everything unlocked and fast to build, and a passive target enemy ---------- */
function sbSpot(team,kind,anchor,r0,r1){for(let k=0;k<160;k++){const a=simRnd(0,6.28),r=simRnd(r0,r1),x=anchor.x+Math.cos(a)*r,y=anchor.y+Math.sin(a)*r;if(validSpot(team,kind,x,y))return[x,y];}return null;}
function sandboxSetup(){const P=G.teams[0],D=G.teams[1];P.credits=999999;P.gxp=RANKS[RANKS.length-1];promoteGeneral(P);D.dummy=true;D.fight=false;D.ai=null;D.sbDiff=1;D.sbMode='passive';
  const dh=G.ents.find(e=>e.team===1&&e.kind==='hq');for(const k of ['barracks','factory','turret','sam']){if(!STRUCT[k]||!bldAllowed(D.fac,k))continue;const p=sbSpot(1,k,dh,170,380);if(p)addBld(1,k,p[0],p[1],true);}
  /* Test range: all buildings and units available at once (Abdullah 2026-11-14 18:03 "in test range all buildings and units are available"): no tech requirements for you, and your production buildings + power stand ready */
  {const hq=G.ents.find(e=>e.team===0&&e.kind==='hq');if(hq)for(const k of ['gen','gen','barracks','factory','airfield','shipyard']){if(!STRUCT[k]||!bldAllowed(P.fac,k))continue;if(k==='shipyard'&&!G.map.hasWater)continue;const p=STRUCT[k].shore?sbSpot(0,k,hq,150,900):sbSpot(0,k,hq,170,440);if(p)addBld(0,k,p[0],p[1],true);}}
  sandboxTargets();P.reveals.push({x:MAPW/2,y:MAPH/2,r:Math.ceil(Math.hypot(MAPW,MAPH))+200,t:1e12});log(0,'TEST RANGE (God Mode): unlimited money, instant build, every unit & building open. Toggle God Mode cheats and Enemy AI (Passive / Defend / Easy-Brutal) in the top-right panel.','g');}
function sandboxTargets(){G._sbNoAuto=0;const dh=G.ents.find(e=>e.team===1&&e.isB&&!e.dead)||{x:BASES[1][0],y:BASES[1][1]};const a=Math.atan2(MAPH/2-dh.y,MAPW/2-dh.x);
  const cx=dh.x+Math.cos(a)*330,cy=dh.y+Math.sin(a)*330,dFac=G.teams[1].fac,dAvail=allUnits(dFac);const put=(k,n)=>{if(!dAvail.includes(k))return;for(let i=0;i<n;i++){const p=nearestPassXY(stats(dFac,k).dom,cx+simRnd(-150,150),cy+simRnd(-150,150));if(p){const u=addUnit(1,k,p[0],p[1]);u.ang=u.va=u.hd=a+Math.PI;}}};
  put('inf',6);put('at',2);put(dAvail.includes('tank')?'tank':'apc',3);put('aa',1);put('arty',1);put('heli',1);if(G.map.hasWater&&dAvail.includes('boat')){const w=nearestPassXY('naval',cx,cy);if(w){const u=addUnit(1,'boat',w[0],w[1]);}}
  if(!G.ents.some(e=>e.team===1&&e.kind==='hq'&&!e.dead)){const p=sbSpot(1,'hq',{x:BASES[1][0],y:BASES[1][1]},0,200);if(p)addBld(1,'hq',p[0],p[1],true);}}
function sandboxTick(dt){const P=G.teams[0];if(P.credits<900000)P.credits=999999;for(const k in P.pw)if(P.pw[k].cd>0)P.pw[k].cd=0;if(working(0,'uplink'))P.charge=P.sup.charge;
  const left=G.ents.filter(e=>e.team===1&&!e.dead&&!e.isB).length;if(left===0&&!G.teams[1].ai&&!G._sbNoAuto){G.sbT=(G.sbT||0)+dt;if(G.sbT>4){G.sbT=0;sandboxTargets();log(0,'New targets have arrived.','g');}}else G.sbT=0;}

const PW_R=60,PW_FIX=8;
/* BATTLE POWER (Abdullah 2026-11-13 20:11, table POWER in 01-data): Battle has no map power plants. Built Generators make power, buildings use it.
   Used > made = LOW POWER: every powered building (POWER.use: air defense, coastal missiles, Strike Center, Radio & TV, Airfield) goes offline (b.dis, the same flag as blackout/EMP/hack), the minimap radar is off; production speed is never changed.
   State is derived from the buildings every 0.5 s (T.pwM made, T.pwU used, T.pwLow, T.pwW warn time), so saves, clients and host migration agree. */
function pwrOf(team){vsLists();const B=G.vsB,tNow=G.t;let make=0,use=0;for(let i=0;i<B.length;i++){const e=B[i];if(e.dead||e.team!==team||e.built<1)continue;const k=e.kind;if(!(e.dis>tNow))make+=POWER.make[k]||0;use+=POWER.use[k]||0;}if(typeof tbPlants==='function')make+=tbPlants(team)*POWER.plant;return{make,use};}
function pwrLow(team){const T=G.teams[team];return !!(G.battle&&T&&T.pwLow);}
const _PW_M=new Int32Array(16),_PW_U=new Int32Array(16);
function battlePower(dt){if(!G.battle||MODE==='client')return;G.pwT=(G.pwT||0)+dt;if(G.pwT<.5)return;G.pwT=0;
  vsLists();const N=G.teams.length,B=G.vsB,tNow=G.t;_PW_M.fill(0,0,N);_PW_U.fill(0,0,N);
  for(let i=0;i<B.length;i++){const e=B[i];if(e.dead||e.built<1||e.team<0||e.team>=N)continue;const k=e.kind;if(!(e.dis>tNow))_PW_M[e.team]+=POWER.make[k]||0;_PW_U[e.team]+=POWER.use[k]||0;}
  if(G.oil)for(let i=0;i<G.oil.length;i++){const o=G.oil[i];if(o.tb==='plant'&&!o.dead&&o.owner>=0&&o.owner<N)_PW_M[o.owner]+=POWER.plant;}
  let anyLow=0;
  for(let ti=0;ti<N;ti++){const T=G.teams[ti];if(T.reb||T.out)continue;const mk=_PW_M[ti],us=_PW_U[ti];T.pwM=mk;T.pwU=us;const low=us>mk;
    if(low&&!T.pwLow){T.pwLow=1;if(tNow-(T.pwW??-999)>90){T.pwW=tNow;log(ti,'Low power - build a Generator. Air defense, Strike Center, radio and Airfield are offline.','bad');for(let oi=0;oi<N;oi++){const O=G.teams[oi];if(oi!==ti&&!O.reb&&!ally(oi,ti)&&!O.ai&&tNow>60)log(oi,`Enemy ${T.F.name} is on low power - its air defense and Strike Center are offline.`,'g');}}}
    else if(!low&&T.pwLow){T.pwLow=0;if(T.pwW!=null)log(ti,'Power is back - everything online.','g');}
    if(T.pwLow)anyLow|=1<<ti;}
  if(anyLow)for(let i=0;i<B.length;i++){const e=B[i];if(!e.dead&&e.team>=0&&(anyLow&(1<<e.team))&&POWER.use[e.kind]&&!(e.dis>tNow+1.2))koSet(e,1.2,'lowpower');}}
const AI_TAUNTS={
  cap:{tank:['Stealing my base won\'t stop my armor roll!','You captured empty concrete — tanks are inbound.'],guer:['My saboteurs were already inside yours, commander.','Enjoy the wiring while it still stands.'],arty:['Zeroing grid coordinates on my own lost facility.'],air:['My gunships will flatten that captured lot cleanly.'],nav:['Take that shed — the coast belongs to my fleet.'],def:['Enjoy the building while your crews last.']},
  hijack:{tank:['My tank column is turning back to reclaim that chassis!'],guer:['Wait till you see what we rig on your flight deck!'],nav:['You seized one hull — watch the escorts close in!'],def:['That craft wasn\'t yours to drive, commander!']},
  mine:{guer:['Watch every bridge and choke point — charges are everywhere.'],def:['Every crossing is rigged. Think twice before advancing!']},
  sup:{tank:['Throws a long-range strike instead of meeting armor head-on?'],arty:['Oh, you built a Strike Center? Cute. Return salvo loading.'],air:['Clear the skies — heavy ordnance incoming!'],def:['A big strike won\'t win a ground war, commander!']},
  air:{air:['Trying to out-fly me? My interceptors own this airspace.'],arty:['So many aircraft — let my SAM rings introduce themselves.'],def:['Swarming the sky? My anti-air crews needed target practice.']},
  gar:{guer:['Hiding troops in city blocks? My rocket trucks love tall walls!'],arty:['Stay inside those apartments — my howitzers are dialing in.'],def:['Barricaded in civilian towers? We\'ll flush you out cleanly.']},
  push:{tank:['You bring a spearhead to my front gate? Armor forward!'],nav:['My coastal batteries and fleet are locking onto your push.'],def:['Holding the perimeter! Push back every last vehicle!']}
};
function aiTaunt(aiT,tgtTeam,key,x,y){const T=typeof aiT==='number'?G.teams[aiT]:aiT;if(!T||!T.ai||T.out||T.reb||tgtTeam==null||ally(T.id,tgtTeam))return;
  if(G.t-(T._tauntT||-99)<35)return;T._tauntT=G.t;
  const pk=(PERS[T.ai.p|0]&&PERS[T.ai.p|0].k)||'bal',tbl=AI_TAUNTS[key]||AI_TAUNTS.push;
  const lines=tbl[pk]||tbl.def;if(!lines||!lines.length)return;
  const txt=lines[(G.upN+T.id)%lines.length];FXE('taunt',[T.id,tgtTeam,key,txt,x|0,y|0]);}
const _TA_AIR=new Uint16Array(16),_TA_GAR=new Uint16Array(16),_TA_PUSH=new Uint16Array(16);
function aiTauntCheck(dt){if((G._tauntT||0)>G.t)return;G._tauntT=G.t+8;if(G.t<45)return;
  const TS=G.teams,N=TS.length,E=G.ents;
  _TA_AIR.fill(0,0,N);_TA_GAR.fill(0,0,N);
  for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||e.team<0||e.team>=N)continue;
    if(!e.isB&&e.s&&e.s.dom==='air'&&!e.s.noAttack&&!e.popFree)_TA_AIR[e.team]++;
    else if(e.isB&&e.kind==='garrison')_TA_GAR[e.team]++;}
  for(let ti=0;ti<N;ti++){const T=TS[ti];if(!T.ai||T.out||T.reb||G.t-(T._tauntT||-99)<35)continue;const hq=hqOf(T.id);if(!hq)continue;
    _TA_PUSH.fill(0,0,N);
    const pn=G.hash?nearbyN(hq.x,hq.y,1100,_AI_N):E.length,arr=G.hash?_AI_N:E;
    for(let ei=0;ei<pn;ei++){const e=arr[ei];if(e.dead||e.isB||e.team<0||e.team>=N||!e.s)continue;
      if((e._veh!==undefined?e._veh:isVeh(e.s))||e.s.dom==='naval'){const dx=e.x-hq.x,dy=e.y-hq.y;if(dx*dx+dy*dy<1210000)_TA_PUSH[e.team]++;}}
    for(let vi=0;vi<N;vi++){const V=TS[vi];if(V.id===T.id||V.out||V.reb||ally(T.id,V.id))continue;
      if(_TA_PUSH[vi]>=6){aiTaunt(T,V.id,'push',hq.x,hq.y);break;}
      if(_TA_AIR[vi]>=4){aiTaunt(T,V.id,'air',hq.x,hq.y);break;}
      if(_TA_GAR[vi]>=2){aiTaunt(T,V.id,'gar',hq.x,hq.y);break;}}}}
function simChecksum(){if(!G)return 0;let h=2166136261>>>0;const mix=v=>{h^=v|0;h=Math.imul(h,16777619)>>>0;};mix(Math.round(G.t*60));const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(e.dead)continue;mix(e.id);mix(e.team);mix(Math.round(e.x*4));mix(Math.round(e.y*4));mix(Math.round(e.hp));}const TS=G.teams;for(let i=0;i<TS.length;i++){const T=TS[i];mix(Math.floor(T.credits||0));mix(T.out?1:0);}return h>>>0;}

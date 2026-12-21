/* ===== WW3 RTS Territorial Control Economy, 3-Tier Town Development & Migration Adapter (03m-towncap.js) =====
   Pure deterministic simulation layer (zero Math.random, zero Date.now, zero performance.now, zero DOM/window/THREE).
   Runs in headless Node and Cloudflare battle servers via orch/headless.mjs SIM_FILES.
   All economy ticks, capture progress (capBp 0..10000), upkeep math (bps), upgrade progress (upgBp 0..10000),
   bounties, plunder, and timers run exclusively on integer millisecond accumulators. */

const TC_CAP_R=105,TC_CAP_T=15,TC_FIX_T=6,TC_VOL_T=55,TC_VOL_MAX=4,TC_LINK_R=1700;

const TC_TIER={
  city:{label:'Urban Sector',short:'TOWN',incMul:1.0,libMul:1.0,req:1,capT:15,capR:120,volT:55,col:'#6ae6a4',
    blur:'Capturable Urban Sector (upgradable to Tier 2 & Tier 3 Stronghold).'},
  suburb:{label:'Urban Sector',short:'TOWN',incMul:1.0,libMul:1.0,req:1,capT:15,capR:120,volT:55,col:'#6ae6a4',
    blur:'Capturable Urban Sector (upgradable to Tier 2 & Tier 3 Stronghold).'},
  town:{label:'Urban Sector',short:'TOWN',incMul:1.0,libMul:1.0,req:1,capT:15,capR:120,volT:55,col:'#6ae6a4',
    blur:'Capturable Urban Sector (upgradable to Tier 2 & Tier 3 Stronghold).'},
  village:{label:'Crossroads Outpost',short:'OUTPOST',incMul:0.4,libMul:0.0,req:1,capT:8,capR:105,volT:65,col:'#6cb6ff',
    blur:'Fast-capture Crossroads Outpost extending supply routes.'},
  industrial_hub:{label:'Industrial Hub',short:'IND HUB',incMul:1.6,libMul:1.0,req:1,capT:20,capR:115,volT:60,col:'#f09a4a',
    blur:'High-income Oil/Rail Industrial Hub (+$240/10s).'},
  landmark:{label:'Strategic Landmark',short:'LANDMARK',incMul:0.67,libMul:0.0,req:1,capT:20,capR:115,volT:60,col:'#ffd460',
    blur:'Strategic Landmark granting income and passive command perks.'}
};

const TC_ROLE={
  market:{name:'Urban Sector',short:'TOWN',sub:'+$150/10s · Upgradable',inc:15,lib:100,col:'#6ae6a4',
    desc:'Territorial urban sector. Tier 1 pays +$150/10s and upgrades into Logistics Hub or Forward Firebase.'},
  crossroads:{name:'Crossroads Outpost',short:'OUTPOST',sub:'+$60/10s · Fast Cap',inc:6,lib:0,spd:1.12,col:'#6cb6ff',
    desc:'Fast-capture crossroads outpost (+$60/10s, 8s cap). Western Coalition recon/IFVs can claim outposts.'},
  industrial:{name:'Industrial Hub',short:'IND HUB',sub:'+$240/10s · Heavy Yield',inc:24,lib:100,repR:220,repRate:0.025,col:'#f09a4a',
    desc:'Oil and rail industrial hub (+$240/10s, 20s cap). First capture pays a $100 bounty.'},
  garrison:{name:'Strategic Landmark',short:'LANDMARK',sub:'+$100/10s · Command Perk',inc:10,lib:0,healR:240,healRate:0.02,mom:0.5,col:'#ffd460',
    desc:'Strategic landmark (+$100/10s, 20s cap). Grants +15% general XP and +10% vision range.'}
};

const _TC_NB=[];
let _TC_INF=new Int16Array(16),_TC_REC=new Int16Array(16),_TC_HVY=new Int16Array(16),_TC_GAR=new Uint8Array(16);

function teCfg(){return typeof ECON_TERR!=='undefined'?ECON_TERR:null;}
function tcTierOf(t){
  const C=teCfg();
  if(t&&t.nodeType&&C&&C.nodes[t.nodeType]){
    const nd=C.nodes[t.nodeType];
    return {label:nd.label,short:nd.short,capT:nd.capSec,capR:nd.capRadius,col:nd.col,incMul:1,libMul:1,req:1,volT:55,blur:TC_TIER[t.nodeType]?TC_TIER[t.nodeType].blur:''};
  }
  return TC_TIER[t&&t.tier]||TC_TIER.town;
}
function tcReqOf(){return 1;}
function tcCapTimeOf(t){
  const C=teCfg();
  if(t&&t.nodeType&&C&&C.nodes[t.nodeType])return C.nodes[t.nodeType].capSec;
  return tcTierOf(t).capT||TC_CAP_T;
}
function teIsWesternCoalition(fac){
  const C=teCfg(),cap=C&&C.capture;
  if(!cap)return false;
  if(cap.westernOutpostFactions&&cap.westernOutpostFactions.includes(fac))return true;
  const b=typeof blocOf==='function'?blocOf(fac):null;
  return !!(b&&cap.westernOutpostBlocs&&cap.westernOutpostBlocs.includes(b));
}
// Classify ground units for capture rules: 'inf' | 'recon' | 'heavy' | ''
function teUnitCapRole(e){
  if(!e||e.dead||e.isB||e.inTun||!e.s||e.s.dom!=='ground')return '';
  const k=e.kind,s=e.s;
  if(k==='harv'||k==='dozer'||k==='ammot'||k==='hacker'||k==='spy')return '';
  if(isInf(s)&&!s.noAttack)return 'inf';
  if(isVeh(s)){
    const isLight=(k==='jeep'||k==='raidlead'||k==='apc'||k==='atgm'||k==='aa'||/Technical/i.test(s.name||''));
    return isLight?'recon':'heavy';
  }
  return '';
}
function tcUnitPower(e){
  const role=teUnitCapRole(e);
  if(role==='inf')return 1;
  if(role==='recon')return 1;
  return 0;
}

function teEmit(code,t,team,val,extra){
  G.teEventSeq=(G.teEventSeq|0)+1;
  if(G._teEvents)G._teEvents.push({seq:G.teEventSeq,t:Math.round(G.t*1000),code,ti:t?t.i:-1,team:team|0,val:val|0,extra:extra||''});
  if(typeof FXE==='function')FXE('tevt',[code,t?t.i:-1,t?(t.x|0):0,t?(t.y|0):0,team|0,val|0,extra||'']);
}

function _teBldClear(t,x,y,sz){
  const h=sz*0.5+14;
  if(x<h+20||y<h+20||x>MAPW-h-20||y>MAPH-h-20)return false;
  for(const [ox,oy] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,0]]){
    const cx=Math.floor((x+ox*sz*0.42)/CELL),cy=Math.floor((y+oy*sz*0.42)/CELL);
    if(cx<0||cy<0||cx>=GW||cy>=GH||G.grid[cy*GW+cx]!==0)return false;
  }
  for(let i=0;i<G.ents.length;i++){
    const e=G.ents[i];if(!e||e.dead||!e.isB)continue;
    const g=(e.size+sz)*0.5+18;
    if(Math.abs(e.x-x)<g&&Math.abs(e.y-y)<g)return false;
  }
  return true;
}

function _tePlaceBld(t,kind,bx,by,fx,fy,rx,ry,df,dr){
  const sz=(bstats(G.teams[t].fac,kind)||STRUCT[kind]).size||60;
  const tx=bx+fx*df+rx*dr,ty=by+fy*df+ry*dr;
  if(_teBldClear(t,tx,ty,sz))return addBld(t,kind,tx,ty,true);
  for(let rad=40;rad<=440;rad+=36){
    for(let s=0;s<12;s++){
      const a=s*0.5235987756;
      const px=tx+Math.cos(a)*rad,py=ty+Math.sin(a)*rad;
      if(_teBldClear(t,px,py,sz))return addBld(t,kind,px,py,true);
    }
  }
  const p=nearestPassXY('ground',tx,ty)||[bx,by];
  return addBld(t,kind,p[0],p[1],true);
}

// Ready-to-Fight FOB opening: HQ, Power Generator, Barracks, War Factory (all operational)
// + 3x Line Infantry, 1x Recon/Light Vehicle, 1x Core Armor/IFV, 1x Dozer. Zero harvesters.
function teSpawnStartingFOB(t){
  const T=G.teams[t],[bx,by]=BASES[t],a=baseFacing(t),fx=Math.cos(a),fy=Math.sin(a),rx=-fy,ry=fx;
  const cfg=teCfg(),sf=cfg&&cfg.startingFob,unitsCfg=(sf&&sf.units)||{};
  const hq=addBld(t,'hq',bx,by,true);
  _tePlaceBld(t,'gen',bx,by,fx,fy,rx,ry,-105,-115);
  _tePlaceBld(t,'barracks',bx,by,fx,fy,rx,ry,105,-120);
  _tePlaceBld(t,'factory',bx,by,fx,fy,rx,ry,115,120);
  const avail=allUnits(T.fac);
  const pick=list=>{for(let i=0;i<(list||[]).length;i++)if(avail.includes(list[i])&&BASE[list[i]])return list[i];return 'inf';};
  const spawnU=(kind,df,dr)=>{
    const p=nearestPassXY('ground',bx+fx*df+rx*dr,by+fy*df+ry*dr)||[bx+fx*df,by+fy*df];
    addUnit(t,kind,p[0],p[1]);
  };
  const infN=unitsCfg.infCount!=null?unitsCfg.infCount:3;
  for(let i=0;i<infN;i++)spawnU('inf',165+(i%2)*18,-35+i*32);
  const reconK=pick(unitsCfg.reconOrder||['jeep','raidlead','apc']);
  spawnU(reconK,205,72);
  const armorK=pick(unitsCfg.coreArmorOrder||['tank','apc']);
  spawnU(armorK,195,-72);
  const dzN=unitsCfg.dozerCount!=null?unitsCfg.dozerCount:1;
  for(let i=0;i<dzN;i++)spawnU('dozer',-95,110+i*32);
  return hq;
}

function _teMakeNode(idx,name,nodeType,tier,role,x,y,r,note,civs,ring){
  const C=teCfg(),nd=(C&&C.nodes&&C.nodes[nodeType])||{capRadius:110,capSec:15};
  const capR=Math.round(Math.max(nd.capRadius||TC_CAP_R,nodeType==='town'?120:105));
  const sr=Math.max(140,(r||90)+65),civIdx=[];
  for(let j=0;j<civs.length;j++){const c=civs[j];if(!c||c.dug||c.dead)continue;if(Math.hypot(c.x-x,c.y-y)<=sr)civIdx.push(j);}
  return {
    i:idx,name:name||('Sector '+(idx+1)),
    nodeType,tier:tier||nodeType,ring:ring|0,role:role||(nodeType==='outpost'?'crossroads':nodeType==='industrial_hub'?'industrial':nodeType==='landmark'?'garrison':'market'),
    note:note||'',x:Math.round(x),y:Math.round(y),r:Math.round(r||90),capR,civIdx,
    owner:-1,capTeam:-1,capBp:0,capP:0,curPow:0,curTm:-1,
    townTier:1,townSpec:'none',stronghold:'',
    upgTarget:0,upgSpec:'',upgBp:0,upgTotalMs:0,dzBoost:0,
    cut:0,linkTo:-2,damaged:0,repaired:0,fixP:0,holdT:0,volId:0,firstCap:0,locked:0,cont:0,reg:0,
    abCdMs:0,ab2CdMs:0,redeployCdMs:0,scorchedDeny:0,qanatQ:[],nestCdMs:0,ambushCdMs:0,cramCdMs:0,
    milMs:0,milIds:[],fpvCdMs:0,towCdMs:0,sentryCdMs:0,rvCdMs:0,transitAcc:0,bermOn:0,
    adj:[],_trSeen:null
  };
}

// Non-destructive adapter: convert legacy supply_dock / supply_pile / G.fields into industrial_hub or town nodes
function teMigrateLegacySupply(M,N){
  const list=G.tcap,civs=G.civ||[],wk=typeof WK!=='undefined'?WK:1;
  const nearNode=(x,y,minD)=>{for(let i=0;i<list.length;i++)if(Math.hypot(list[i].x-x,list[i].y-y)<minD)return true;return false;};
  const nearBase=(x,y,minD)=>{for(let i=0;i<BASES.length;i++)if(Math.hypot(BASES[i][0]-x,BASES[i][1]-y)<minD)return true;return false;};
  const civCountNear=(x,y,rad)=>{let n=0;for(let j=0;j<civs.length;j++){const c=civs[j];if(c&&!c.dead&&!c.dug&&Math.hypot(c.x-x,c.y-y)<=rad)n++;}return n;};
  const addLegacy=(x,y,label,isExplicit)=>{
    if(!Number.isFinite(x)||!Number.isFinite(y))return false;
    if(!isExplicit&&nearBase(x,y,420*wk))return false;
    if(nearNode(x,y,isExplicit?120:240))return false;
    const isTown=civCountNear(x,y,160)>=2;
    const nt=isTown?'town':'industrial_hub';
    const nm=label||(isTown?('Depot Town '+(list.length+1)):('Industrial Hub '+(list.length+1)));
    list.push(_teMakeNode(list.length,nm,nt,nt,isTown?'market':'industrial',x,y,92,'Migrated supply sector',civs,1));
    return true;
  };
  if(M){
    const docks=M.supply_docks||M.supplyDocks;
    if(Array.isArray(docks))for(let i=0;i<docks.length;i++){const d=docks[i];addLegacy(d.x??d[0],d.y??d[1],d.name||('Supply Hub '+(i+1)),true);}
    const piles=M.supply_piles||M.supplyPiles;
    if(Array.isArray(piles))for(let i=0;i<piles.length;i++){const d=piles[i];addLegacy(d.x??d[0],d.y??d[1],d.name||('Supply Sector '+(i+1)),true);}
    if(Array.isArray(M.nodes))for(let i=0;i<M.nodes.length;i++){const d=M.nodes[i];if(d&&(d.type==='supply_dock'||d.type==='supply_pile'))addLegacy(d.x,d.y,d.name,true);}
  }
  const flds=G.fields||[];
  for(let i=0;i<flds.length;i++){
    const f=flds[i];if(!f)continue;
    addLegacy(f.x,f.y,f.name||('Rail Hub '+(i+1)),false);
    f.migrated=1;
  }
  // Ensure at least one strategic landmark node exists on the map
  const hasLm=list.some(t=>t.nodeType==='landmark');
  if(!hasLm&&typeof MAPW==='number'&&typeof MAPH==='number'){
    const mp=(M&&M.microPlaces||[]).find(p=>p&&p.kind==='l'&&!nearNode(p.x,p.y,180));
    if(mp)list.push(_teMakeNode(list.length,mp.name||'Strategic Landmark','landmark','landmark','garrison',mp.x,mp.y,95,'Strategic command landmark',civs,0));
    else{
      const pt=typeof nearestPassXY==='function'?nearestPassXY('ground',MAPW*0.5,MAPH*0.5):[MAPW*0.5,MAPH*0.5];
      if(pt&&!nearNode(pt[0],pt[1],140))list.push(_teMakeNode(list.length,'Central Command Landmark','landmark','landmark','garrison',pt[0],pt[1],95,'Strategic command landmark',civs,0));
    }
  }
  // Precompute deterministic adjacency list (up to 3 nearest neighbors within 1700*WK)
  const maxAdj=1700*wk;
  for(let i=0;i<list.length;i++){
    const a=list[i],cands=[];
    for(let j=0;j<list.length;j++){if(i===j)continue;const b=list[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<=maxAdj)cands.push([d,j]);}
    cands.sort((p,q)=>p[0]-q[0]||p[1]-q[1]);
    a.adj=cands.slice(0,3).map(x=>x[1]);
  }
  void N;
}

function tcInit(M,N){
  G.tcap=[];G.tcapT=0;G.tcapV=1;G.tcapSupT=0;G.tcapAiT=0;G.tcapIncT=0;G.tcapRevT=0;
  G.teIncMs=0;G.teTickN=0;G.teMudZones=[];G.teRubblePits=[];G.teEventSeq=0;
  let src=(M&&M.settlements&&M.settlements.length)?M.settlements:null;
  if(!src&&M&&M.cities&&M.cities.length){
    const roles=['market','crossroads','industrial','garrison'];
    src=M.cities.slice(0,9).map((c,i)=>({name:c.name||('Sector '+(i+1)),tier:c.tier||(i===0?'city':c.ham?'village':'town'),role:c.role||roles[i%4],ring:c.ring|0,x:c.x,y:c.y,r:c.r||90,capR:c.capR||TC_CAP_R}));
  }
  const civs=G.civ||[];
  if(src&&src.length){
    for(let i=0;i<src.length;i++){
      const s=src[i];
      let nt='town';
      if(s.nodeType&&TC_TIER[s.nodeType])nt=s.nodeType;
      else if(s.tier==='village'||s.role==='crossroads')nt='outpost';
      else if(s.role==='industrial')nt='industrial_hub';
      else if(s.role==='landmark')nt='landmark';
      const tier=nt==='town'?(s.tier||'town'):nt;
      const role=nt==='outpost'?'crossroads':nt==='industrial_hub'?'industrial':nt==='landmark'?'garrison':'market';
      G.tcap.push(_teMakeNode(G.tcap.length,s.name||('Sector '+(i+1)),nt,tier,role,s.x,s.y,s.r||90,s.note||'',civs,s.ring|0));
    }
  }
  teMigrateLegacySupply(M,N);
  G.tcapSupT=1.0;
}

function _tcRegAt(gr,x,y){
  const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);
  let r=(cx>=0&&cy>=0&&cx<GW&&cy<GH)?gr[cy*GW+cx]:0;
  if(!r){const c=nearestPass('ground',cx,cy);if(c)r=gr[c[1]*GW+c[0]];}
  return r;
}

function tcSupplyTick(quiet){
  const list=G&&G.tcap;if(!list||!list.length||!G.teams||!G.teams.length)return;
  const gr=regions('ground');if(!gr)return;
  for(let i=0;i<list.length;i++)list[i].reg=_tcRegAt(gr,list[i].x,list[i].y);
  const wk=typeof WK!=='undefined'?WK:1,maxL=TC_LINK_R*wk,nT=G.teams.length;
  const hqs=Array.from({length:nT},()=>[]);
  for(let i=0;i<G.ents.length;i++){const e=G.ents[i];if(!e.dead&&e.isB&&e.kind==='hq'&&e.built>=1&&e.team>=0&&e.team<nT)hqs[e.team].push({x:e.x,y:e.y,reg:_tcRegAt(gr,e.x,e.y)});}
  let changed=false;
  for(let i=0;i<list.length;i++){const t=list[i];t._nCut=t.owner>=0?1:0;t._nLink=t.owner>=0?-2:-1;}
  for(let tm=0;tm<nT;tm++){
    const T=G.teams[tm];if(!T||T.reb||T.neutral||T.out)continue;
    const mine=[];for(let i=0;i<list.length;i++)if(list[i].owner>=0&&ally(list[i].owner,tm))mine.push(list[i]);
    if(!mine.length)continue;
    const q=[];
    for(let i=0;i<hqs.length;i++)if(ally(i,tm))for(let j=0;j<hqs[i].length;j++)q.push({x:hqs[i][j].x,y:hqs[i][j].y,reg:hqs[i][j].reg,pi:-1});
    const seen=new Set();let qi=0;
    while(qi<q.length){
      const cur=q[qi++];
      for(let mi=0;mi<mine.length;mi++){
        const t=mine[mi];if(seen.has(t.i))continue;
        if(cur.reg&&t.reg&&cur.reg!==t.reg)continue;
        const d=Math.hypot(t.x-cur.x,t.y-cur.y);if(d>maxL)continue;
        let blk=false;const mx=(t.x+cur.x)*.5,my=(t.y+cur.y)*.5;
        for(let ei=0;ei<list.length;ei++){
          const e=list[ei];if(e.owner<0||ally(e.owner,tm)||e.i===t.i)continue;
          if(Math.hypot(e.x-mx,e.y-my)<220&&Math.hypot(e.x-cur.x,e.y-cur.y)<d*.78&&Math.hypot(e.x-t.x,e.y-t.y)<d*.78){blk=true;break;}
        }
        if(blk)continue;
        seen.add(t.i);if(t.owner===tm){t._nCut=0;t._nLink=cur.pi;}
        q.push({x:t.x,y:t.y,reg:t.reg,pi:t.i});
      }
    }
  }
  for(let i=0;i<list.length;i++){
    const t=list[i],nc=t.owner>=0?t._nCut:0,nl=t.owner>=0?t._nLink:-2;
    if(nc!==t.cut||nl!==t.linkTo){
      if(!quiet&&t.owner>=0&&nc===1&&t.cut===0)log(t.owner,'Supply line cut to '+t.name+'! Reopen the road or repair the bridge.','w',t.x,t.y);
      t.cut=nc;t.linkTo=nl;changed=true;
    }
    delete t._nCut;delete t._nLink;
  }
  if(changed)G.tcapV=(G.tcapV|0)+1;
}

// Base 10-second income of one territorial node (integer math)
function teSectorIncome10s(t,T){
  const C=teCfg();if(!C||!t||t.owner<0)return 0;
  let base=0;
  if(t.nodeType==='town'){
    const td=C.townDevelopment;
    if(t.townTier>=3)base=td.tier3.income10s;
    else if(t.townTier===2)base=(td.tier2.forks[t.townSpec]||td.tier2.forks.logistics).income10s;
    else base=td.tier1.income10s;
  }else if(C.nodes[t.nodeType]){
    base=C.nodes[t.nodeType].income10s;
  }else base=100;
  if(typeof teExtraSectorInc10s==='function')base+=teExtraSectorInc10s(t,T);
  if(t.damaged)base=Math.floor(base/2);
  // Contested pause unless Iran Tier 2+ Sanction-Proof Bazaar
  if(t.cont){
    if(T&&T.fac==='IR'&&t.nodeType==='town'&&t.townTier>=2){
      const bps=(C.factions.IR&&C.factions.IR.contestedIncomeBps)||5000;
      base=Math.floor(base*bps/10000);
    }else return 0;
  }
  if(t.cut&&T&&T.fac==='IR'&&t.nodeType==='town'&&t.townTier>=2){
    const bps=(C.factions.IR&&C.factions.IR.contestedIncomeBps)||5000;
    base=Math.floor(base*bps/10000);
  }
  const jucheImmune=!!(T&&T.fac==='KP'&&t.nodeType==='town'&&t.townTier>=3);
  if(!jucheImmune&&T&&T.sanc>G.t)base=Math.floor(base*(T.upg&&T.upg.smug?92:80)/100);
  return Math.max(0,Math.round(base*(G.bs||1)));
}

function teUpkeepBpsFor(pop){
  const C=teCfg(),tiers=(C&&C.upkeep&&C.upkeep.tiers)||[];
  let bps=0;
  for(let i=0;i<tiers.length;i++)if(pop>=tiers[i].minPop)bps=tiers[i].bps;
  return bps;
}

function teComputeTeamEcon(T){
  const C=teCfg();
  if(!C||!T||T.reb||T.neutral||T.out)return {gross:0,upkeep:0,net:0,upkeepPct:0,stipend:0,outposts:0,towns:0,hubs:0,landmarks:0,bonus:0,pop:0};
  const hasHq=G.ents.some(e=>e.isB&&!e.dead&&e.team===T.id&&e.kind==='hq'&&e.built>=1);
  const stipend=hasHq?Math.round(C.hqStipend10s*(G.bs||1)):0;
  let outposts=0,towns=0,hubs=0,landmarks=0,bonus=0;
  const list=G.tcap||[];
  for(let i=0;i<list.length;i++){
    const t=list[i];if(t.owner!==T.id)continue;
    const v=teSectorIncome10s(t,T);
    if(t.nodeType==='outpost')outposts+=v;
    else if(t.nodeType==='town')towns+=v;
    else if(t.nodeType==='industrial_hub')hubs+=v;
    else if(t.nodeType==='landmark')landmarks+=v;
    else bonus+=v;
  }
  const gross=stipend+outposts+towns+hubs+landmarks+bonus;
  const pop=typeof popUsed==='function'?popUsed(T.id,1):0;
  const bps=teUpkeepBpsFor(pop);
  const upkeep=Math.floor(gross*bps/10000);
  const net=Math.max(0,gross-upkeep);
  return {gross,upkeep,net,upkeepPct:Math.round(bps/100),stipend,outposts,towns,hubs,landmarks,bonus,pop};
}

function teRefreshAllEcon(){
  if(!G||!G.teams)return;
  for(let i=0;i<G.teams.length;i++){
    const T=G.teams[i];if(!T||T.reb||T.neutral)continue;
    const ec=teComputeTeamEcon(T);
    T.teGross=ec.gross;T.teUpkeep=ec.upkeep;T.teNet=ec.net;T.teUpkeepPct=ec.upkeepPct;
    T.teStipend=ec.stipend;T.teOutposts=ec.outposts;T.teTowns=ec.towns;T.teHubs=ec.hubs;T.teLandmarks=ec.landmarks;T.tePop=ec.pop;
  }
}

function tcIncOf(t,T){return Math.round(teSectorIncome10s(t,T)/10);}
function tcPassiveInc(team){
  if(!G||!G.teams||!G.teams[team])return 0;
  const T=G.teams[team];if(T.out||T.dummy||T.reb)return 0;
  return Math.round((T.teNet||0)/10);
}
function tcProdMul(T,s){
  if(!G||!G.tcap||!G.tcap.length||!T||!s||s.from!=='factory')return 1;
  let b=0;
  for(let i=0;i<G.tcap.length;i++){const t=G.tcap[i];if(t.owner===T.id&&t.nodeType==='industrial_hub'&&!t.cont)b+=t.cut?0.04:0.08;}
  return Math.max(0.84,1-b);
}
function tcSpdMul(u){return (u&&G&&u.tcSpdT>G.t)?1.12:1;}
function _teHasLandmark(team){
  const list=G&&G.tcap;if(!list||!list.length)return false;
  for(let i=0;i<list.length;i++){const t=list[i];if(t.owner===team&&t.nodeType==='landmark'&&!t.cont&&!t.cut)return true;}
  return false;
}
function teSightMul(team){
  const C=teCfg();if(!C||!C.nodes||!C.nodes.landmark||!_teHasLandmark(team))return 1;
  return 1+(C.nodes.landmark.sightBonusPct||10)/100;
}
function teGxpMul(team){
  const C=teCfg();if(!C||!C.nodes||!C.nodes.landmark||!_teHasLandmark(team))return 1;
  return 1+(C.nodes.landmark.gxpBonusPct||15)/100;
}
function tcGarArmor(c){
  if(!c||!c.g||!G||!G.tcap||!G.tcap.length)return 1;
  const C=teCfg(),mMul=(C&&C.blocs&&C.blocs.MEC&&C.blocs.MEC.garArmorMul)||0.5;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];if(t.owner<0||!ally(t.owner,c.g.team))continue;
    if(t.civIdx&&t.civIdx.includes(c.i)){
      if(t.stronghold==='fortified_bastion')return mMul;
      if(t.nodeType==='town'&&t.townTier>=2&&t.townSpec==='firebase')return 0.85;
    }
  }
  return 1;
}

function tcPack(){
  const list=G&&G.tcap;if(!list||!list.length)return [];
  const out=new Array(list.length);
  for(let i=0;i<list.length;i++){
    const t=list[i],fl=(t.cut?1:0)|(t.damaged?2:0)|(t.locked?4:0)|(t.cont?8:0)|(t.dzBoost?16:0)|(t.scorchedDeny?32:0)|(t.bermOn?64:0);
    out[i]=[t.owner,t.capBp|0,t.capTeam,fl,t.linkTo,t.townTier|0,t.townSpec||'none',t.stronghold||'',t.upgTarget|0,t.upgSpec||'',t.upgBp|0,t.abCdMs|0,t.ab2CdMs|0,(t.qanatQ&&t.qanatQ.length)|0,t.curPow|0,t.curTm!=null?t.curTm:-1];
  }
  return out;
}

function tcApply(arr){
  const list=G&&G.tcap;if(!list||!Array.isArray(arr))return;
  let ch=false;
  for(let i=0;i<list.length&&i<arr.length;i++){
    const t=list[i],r=arr[i];if(!r)continue;
    const ow=r[0],fl=r[3]|0,ct=fl&1,dm=fl&2?1:0,lt=r[4],tt=r[5]||1,ts=r[6]||'none',sh=r[7]||'';
    if(t.owner!==ow||t.cut!==ct||t.damaged!==dm||t.linkTo!==lt||t.townTier!==tt||t.townSpec!==ts||t.stronghold!==sh)ch=true;
    t.owner=ow;t.capBp=r[1]|0;t.capP=t.capBp/10000;t.capTeam=r[2];t.cut=ct;t.damaged=dm;t.locked=fl&4?1:0;t.cont=fl&8?1:0;t.dzBoost=fl&16?1:0;t.scorchedDeny=fl&32?1:0;t.bermOn=fl&64?1:0;
    t.linkTo=lt;t.townTier=tt;t.townSpec=ts;t.stronghold=sh;t.upgTarget=r[8]|0;t.upgSpec=r[9]||'';t.upgBp=r[10]|0;t.abCdMs=r[11]|0;t.ab2CdMs=r[12]|0;t.qanatN=r[13]|0;t.curPow=r[14]|0;t.curTm=r[15]!=null?r[15]:-1;
  }
  if(ch)G.tcapV=(G.tcapV|0)+1;
}

function _tcRefreshReveal(T,x,y,r){
  const rx=x|0,ry=y|0;
  for(let i=0;i<T.reveals.length;i++){const v=T.reveals[i];if(v.tc&&v.x===rx&&v.y===ry){v.t=2.6;v.r=r;return;}}
  T.reveals.push({x:rx,y:ry,r,t:2.6,tc:1});
}

function teTechTierOf(team){
  const T=G&&G.teams&&G.teams[team];if(!T)return 1;
  if(G.sandbox&&team===ME)return 3;
  const uN=T.upg?Object.keys(T.upg).length:0;
  if((T.asym&&T.asym.tier>=3)||done(team,'uplink')||uN>=3)return 3;
  if((T.asym&&T.asym.tier>=2)||done(team,'airfield')||done(team,'shipyard')||done(team,'uplink')||uN>=1)return 2;
  return 1;
}

function teAct(team,a){
  if(!G||!G.tcap||!G.teams||!a)return false;
  const C=teCfg(),td=C&&C.townDevelopment,T=G.teams[team];
  if(!C||!td||!T||T.out||T.reb)return false;
  const ti=a.ti|0,t=G.tcap[ti];
  if(!t||t.owner!==team)return false;
  const op=a.op||'';
  if(op==='upg2'){
    if(t.nodeType!=='town'||t.townTier!==1||t.upgTarget>0)return false;
    const spec=(a.spec==='firebase'||a.spec==='logistics')?a.spec:'';
    if(!spec)return false;
    if(teTechTierOf(team)<(td.tier2.reqTechTier||2)){if(!T.ai)log(team,'Tier 2 town upgrade requires Mid-Game / Tier 2 tech (Airfield, Shipyard, Strike Center, or 1 upgrade).','w',t.x,t.y);return false;}
    const cost=td.tier2.cost||300;
    if(T.credits<cost){if(!T.ai)log(team,'','ann:funds');return false;}
    T.credits-=cost;stSp(T,cost);
    t.upgTarget=2;t.upgSpec=spec;t.upgBp=0;t.upgTotalMs=(td.tier2.timeSec||15)*1000;t.dzBoost=0;
    G.tcapV=(G.tcapV|0)+1;
    log(team,t.name+': Upgrading to Tier 2 '+((td.tier2.forks[spec]||{}).name||spec)+'…','',t.x,t.y);
    return true;
  }
  if(op==='upg3'){
    if(t.nodeType!=='town'||t.townTier!==2||t.upgTarget>0)return false;
    if(teTechTierOf(team)<(td.tier3.reqTechTier||3)){if(!T.ai)log(team,'Tier 3 Stronghold requires Late-Game / Tier 3 tech (Strike Center or 3 upgrades).','w',t.x,t.y);return false;}
    const cost=td.tier3.cost||600;
    if(T.credits<cost){if(!T.ai)log(team,'','ann:funds');return false;}
    T.credits-=cost;stSp(T,cost);
    t.upgTarget=3;t.upgSpec=t.townSpec||'logistics';t.upgBp=0;t.upgTotalMs=(td.tier3.timeSec||25)*1000;t.dzBoost=0;
    G.tcapV=(G.tcapV|0)+1;
    log(team,t.name+': Upgrading to Tier 3 Bloc Stronghold…','',t.x,t.y);
    return true;
  }
  if(op==='cancel'){
    if(!(t.upgTarget>0))return false;
    const refund=t.upgTarget>=3?(td.tier3.cost||600):(td.tier2.cost||300);
    T.credits+=refund;stSp(T,-refund);
    t.upgTarget=0;t.upgSpec='';t.upgBp=0;t.upgTotalMs=0;t.dzBoost=0;
    G.tcapV=(G.tcapV|0)+1;
    log(team,t.name+': Town upgrade canceled (+$'+refund+' refunded).','',t.x,t.y);
    return true;
  }
  if(op==='rally'){
    if(t.nodeType!=='town'||t.townTier<2||t.townSpec!=='firebase')return false;
    T.teRallyTi=(T.teRallyTi===ti?-1:ti);
    log(team,T.teRallyTi===ti?(t.name+' set as Forward Firebase rally spawn.'):'Forward Firebase rally cleared.','',t.x,t.y);
    return true;
  }
  if(op==='redeploy'||op==='ability'){
    return typeof teTraitAbility==='function'?!!teTraitAbility(team,t,a):false;
  }
  return false;
}

function teCompleteUpgrade(t,T){
  const C=teCfg(),td=C&&C.townDevelopment;
  if(!t||!T||!(t.upgTarget>0))return;
  const target=t.upgTarget|0;
  if(target===2){
    t.townTier=2;t.townSpec=t.upgSpec||'logistics';
  }else if(target>=3){
    t.townTier=3;
    t.stronghold=typeof teStrongholdOf==='function'?teStrongholdOf(T.fac):'';
  }
  t.upgTarget=0;t.upgSpec='';t.upgBp=0;t.upgTotalMs=0;t.dzBoost=0;
  G.tcapV=(G.tcapV|0)+1;
  teEmit('TOWN_UPGRADED',t,t.owner,t.townTier,t.townTier>=3?t.stronghold:t.townSpec);
  if(typeof teOnTownUpgraded==='function')teOnTownUpgraded(t,T);
  const label=t.townTier>=3?((C.blocs[typeof teBlocOf==='function'?teBlocOf(T.fac):'RES']||{}).name||'Stronghold'):((td.tier2.forks[t.townSpec]||{}).name||t.townSpec);
  log(t.owner,t.name+' upgraded to Tier '+t.townTier+' ('+label+')!','g',t.x,t.y);
  teRefreshAllEcon();
}

function teEconTick(){
  const C=teCfg();if(!C||!G||!G.teams)return;
  G.teTickN=(G.teTickN|0)+1;
  teRefreshAllEcon();
  for(let tm=0;tm<G.teams.length;tm++){
    const T=G.teams[tm];if(!T||T.reb||T.neutral||T.out)continue;
    if(!G.sandbox&&T.teNet>0){T.credits+=T.teNet;stOf(T).sc=(stOf(T).sc|0)+T.teNet;}
  }
  const list=G.tcap||[];
  for(let i=0;i<list.length;i++){
    const t=list[i];t.transitAcc=0;
    if(t.owner>=0&&G.teams[t.owner]&&!G.teams[t.owner].out){
      if(typeof teOnSectorTick==='function')teOnSectorTick(t,G.teams[t.owner]);
    }
  }
}

function tcapTick(dt){
  if(MODE==='client'||!G||!G.tcap||!G.tcap.length)return;
  const C=teCfg();if(!C)return;
  const dtMs=Math.max(0,Math.round(dt*1000));
  G.teIncMs=(G.teIncMs|0)+dtMs;
  if(G.teIncMs>=C.tickIntervalMs){
    G.teIncMs-=C.tickIntervalMs;
    teEconTick();
  }
  G.tcapT=(G.tcapT||0)+dtMs;
  if(G.tcapT<250)return;
  const stMs=G.tcapT;G.tcapT=0;
  const st=stMs/1000;
  const list=G.tcap,N=G.teams.length,civs=G.civ||[];
  let needSup=false;

  if(N>_TC_INF.length){_TC_INF=new Int16Array(N);_TC_REC=new Int16Array(N);_TC_HVY=new Int16Array(N);_TC_GAR=new Uint8Array(N);}
  const capCfg=C.capture,td=C.townDevelopment;
  const dzR=td.dozerOverdrive.radius||165,dzR2=dzR*dzR;
  const logCfg=td.tier2.forks.logistics,fbCfg=td.tier2.forks.firebase;
  const scanRMax=Math.max(360,dzR,logCfg.repairRadius||240,fbCfg.nestRange||300);

  for(let i=0;i<list.length;i++){
    const t=list[i],capR=t.capR||TC_CAP_R,capR2=capR*capR;
    // Tick node integer cooldowns
    if(t.abCdMs>0)t.abCdMs=Math.max(0,t.abCdMs-stMs);
    if(t.ab2CdMs>0)t.ab2CdMs=Math.max(0,t.ab2CdMs-stMs);
    if(t.redeployCdMs>0)t.redeployCdMs=Math.max(0,t.redeployCdMs-stMs);
    if(t.nestCdMs>0)t.nestCdMs=Math.max(0,t.nestCdMs-stMs);
    if(t.ambushCdMs>0)t.ambushCdMs=Math.max(0,t.ambushCdMs-stMs);
    if(t.cramCdMs>0)t.cramCdMs=Math.max(0,t.cramCdMs-stMs);
    if(t.fpvCdMs>0)t.fpvCdMs=Math.max(0,t.fpvCdMs-stMs);
    if(t.towCdMs>0)t.towCdMs=Math.max(0,t.towCdMs-stMs);
    if(t.sentryCdMs>0)t.sentryCdMs=Math.max(0,t.sentryCdMs-stMs);
    if(t.rvCdMs>0)t.rvCdMs=Math.max(0,t.rvCdMs-stMs);

    _TC_INF.fill(0,0,N);_TC_REC.fill(0,0,N);_TC_HVY.fill(0,0,N);_TC_GAR.fill(0,0,N);
    const qRad=Math.max(capR+25,t.owner>=0&&t.nodeType==='town'&&t.townTier>=2?scanRMax:0);
    const nn=G.hash?nearbyN(t.x,t.y,qRad,_TC_NB):G.ents.length,arr=G.hash?_TC_NB:G.ents;
    let hasDz=0,nestTgt=null,nestBd=1e18;
    const isLog=t.owner>=0&&t.nodeType==='town'&&t.townTier>=2&&t.townSpec==='logistics'&&!t.cont;
    const isFb=t.owner>=0&&t.nodeType==='town'&&t.townTier>=2&&t.townSpec==='firebase';
    const logR2=(logCfg.repairRadius||240)*(logCfg.repairRadius||240);
    const fbHealR2=(fbCfg.healRadius||240)*(fbCfg.healRadius||240);
    const fbRng2=(fbCfg.nestRange||300)*(fbCfg.nestRange||300);

    for(let ei=0;ei<nn;ei++){
      const e=arr[ei];if(e.dead||e.isB||e.inTun||!e.s||e.s.dom!=='ground'||e.team<0||e.team>=N||e.team===G.reb)continue;
      const dx=e.x-t.x,dy=e.y-t.y,d2=dx*dx+dy*dy;
      if(e.kind==='dozer'&&e.team===t.owner&&d2<=dzR2)hasDz=1;
      // Tier 2 Logistics Hub repair & resupply aura (vehicles)
      if(isLog&&ally(e.team,t.owner)&&d2<=logR2&&isVeh(e.s)){
        if(e.hp<e.max)e.hp=Math.min(e.max,e.hp+(logCfg.repairHpPerSec||12)*st);
        if(e.am!==undefined&&e.amx&&e.am<e.amx)e.am=Math.min(e.amx,e.am+Math.max(1,Math.round(e.amx*(logCfg.resupplyPerSec||0.14)*st)));
        if(e.s.ammo&&e.ammo<e.s.ammo)e.ammo=Math.min(e.s.ammo,(e.ammo||0)+e.s.ammo*(logCfg.resupplyPerSec||0.14)*st);
      }
      // Tier 2 Forward Firebase heal aura (infantry) & ATGM/HMG weapon nest target scan
      if(isFb){
        if(ally(e.team,t.owner)&&d2<=fbHealR2&&isInf(e.s)&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+(fbCfg.healHpPerSec||8)*st);
        else if(!ally(e.team,t.owner)&&d2<=fbRng2&&d2<nestBd&&(!hiddenNow(e)||d2<=140*140)){nestBd=d2;nestTgt=e;}
      }
      if(d2>capR2)continue;
      const role=teUnitCapRole(e);
      if(role==='inf')_TC_INF[e.team]++;
      else if(role==='recon')_TC_REC[e.team]++;
      else if(role==='heavy')_TC_HVY[e.team]++;
      if(t.owner>=0&&e.team===t.owner&&typeof teOnUnitInSector==='function')teOnUnitInSector(t,e,stMs);
    }

    // Forward Firebase weapon nest firing
    if(isFb&&nestTgt&&t.nestCdMs<=0){
      t.nestCdMs=fbCfg.nestRofMs||1350;
      applyDmg(nestTgt,fbCfg.nestDmg||34,'at',t.owner,null,0);
      teEmit('AMBUSH_SHOT',t,t.owner,0,'nest');
    }

    let deadN=0;
    for(let ci=0;ci<t.civIdx.length;ci++){
      const c=civs[t.civIdx[ci]];if(!c)continue;
      if(c.dead){deadN++;continue;}
      // Friendly dozer in town radius repairs damaged town structures
      if(t.owner>=0&&hasDz&&c.hp<c.max)c.hp=Math.min(c.max,c.hp+(td.dozerOverdrive.repairHpPerSec||25)*st);
      if(c.g&&!c.g.dead&&c.g.team>=0&&c.g.team<N&&c.g.team!==G.reb){
        const gp=Math.max(1,(c.occ&&c.occ.length)||1);
        _TC_INF[c.g.team]+=gp;_TC_GAR[c.g.team]=1;
      }
    }

    // Determine presence per team: any ground unit (inf, recon, or heavy) contests!
    let ownerPres=0,bestAtt=-1,bestAttInf=0,bestAttRec=0,bestAttScore=0,foeAny=0;
    for(let tm=0;tm<N;tm++){
      const tot=_TC_INF[tm]+_TC_REC[tm]+_TC_HVY[tm];
      if(tot<=0)continue;
      if(t.owner>=0&&ally(tm,t.owner)){ownerPres+=tot;continue;}
      foeAny=1;
      const canAct=_TC_INF[tm]+_TC_REC[tm];
      if(canAct>bestAttScore){bestAttScore=canAct;bestAtt=tm;bestAttInf=_TC_INF[tm];bestAttRec=_TC_REC[tm];}
    }
    const prevCont=t.cont|0;
    const nowCont=(t.owner>=0&&foeAny)?1:((t.owner<0&&bestAtt>=0&&(() => {
      for(let tm=0;tm<N;tm++)if((_TC_INF[tm]+_TC_REC[tm]+_TC_HVY[tm])>0&&!ally(tm,bestAtt))return true;
      return false;
    })())?1:0);
    t.cont=nowCont;
    if(t.owner>=0&&nowCont&&!prevCont)teEmit('TOWN_CONTESTED',t,t.owner,0,t.nodeType);

    // Damage & dozer repair
    const nowDmg=(t.civIdx.length>=2&&!t.repaired&&deadN/t.civIdx.length>=0.6)?1:0;
    if(nowDmg&&!t.damaged){t.damaged=1;G.tcapV=(G.tcapV|0)+1;if(t.owner>=0)log(t.owner,t.name+' is heavily damaged (-50% cash). Send a Dozer to rebuild!','w',t.x,t.y);}
    if(t.damaged&&t.owner>=0&&hasDz){
      t.fixP+=st;
      if(t.fixP>=TC_FIX_T){t.damaged=0;t.repaired=1;t.fixP=0;G.tcapV=(G.tcapV|0)+1;log(t.owner,t.name+' rebuilt! Full income restored.','g',t.x,t.y);}
    }else if(t.damaged&&!hasDz)t.fixP=Math.max(0,t.fixP-st*0.25);

    // Town Tier 2 / Tier 3 upgrade progression (Dozer Overdrive cuts time by 50%)
    if(t.owner>=0&&t.upgTarget>0&&t.upgTotalMs>0){
      const ownT=G.teams[t.owner];
      t.dzBoost=hasDz?1:0;
      const rateBps=hasDz?(td.dozerOverdrive.speedMulBps||20000):(typeof teRemoteUpgBps==='function'?teRemoteUpgBps(ownT):10000);
      const deltaBp=Math.max(1,Math.floor(stMs*rateBps/t.upgTotalMs));
      t.upgBp=Math.min(10000,(t.upgBp|0)+deltaBp);
      if(t.upgBp>=10000){teCompleteUpgrade(t,ownT);needSup=true;}
    }else t.dzBoost=0;

    const capSec=tcCapTimeOf(t),capMs=Math.max(1000,capSec*1000);
    const hasGarLock=t.owner>=0&&_TC_GAR[t.owner]>0;
    t.locked=hasGarLock&&foeAny?1:0;

    if(t.owner>=0){
      // Neutralize step: owner/ally absent, attacker has inf or recon (heavy armor cannot neutralize!)
      if(ownerPres===0&&!hasGarLock&&bestAtt>=0&&(bestAttInf>0||bestAttRec>0)){
        const spdBps=bestAttInf>0?Math.min(capCfg.maxSpeedBps,10000+capCfg.infMultiBonusBps*Math.max(0,bestAttInf-1)):capCfg.neutralizeBpsMul;
        const deltaBp=Math.max(1,Math.floor(stMs*10000*spdBps/(capMs*10000)));
        t.capTeam=bestAtt;t.curTm=bestAtt;t.curPow=bestAttInf+bestAttRec;
        t.capBp=Math.max(0,(t.capBp|0)-deltaBp);
        if(t.capBp<=0){
          const prev=t.owner,attT=G.teams[bestAtt];
          let plunder=0,downTo=t.townTier;
          if(t.nodeType==='town'&&t.townTier>=2){
            downTo=t.townTier>=3?td.plunder.tier3.downgradeTo:td.plunder.tier2.downgradeTo;
            if(t.scorchedDeny){t.scorchedDeny=0;log(bestAtt,t.name+': Scorched Earth denied plunder!','w',t.x,t.y);}
            else plunder=t.townTier>=3?td.plunder.tier3.cash:td.plunder.tier2.cash;
          }
          const disBonus=capCfg.disruptionBonus||50;
          if(attT){
            attT.credits+=disBonus+plunder;stOf(attT).sc=(stOf(attT).sc|0)+disBonus+plunder;
            teEmit('PLUNDER_CLAIMED',t,bestAtt,disBonus+plunder,plunder>0?'PLUNDER':'DISRUPTION');
          }
          if(t.townTier>=2){t.townTier=downTo;if(downTo<3)t.stronghold='';if(downTo<2)t.townSpec='none';}
          if(G.teams[prev]&&G.teams[prev].teRallyTi===t.i)G.teams[prev].teRallyTi=-1;
          t.owner=-1;t.capTeam=-1;t.capBp=0;t.upgTarget=0;t.upgSpec='';t.upgBp=0;t.upgTotalMs=0;t.dzBoost=0;t.holdT=0;t.locked=0;
          needSup=true;G.tcapV=(G.tcapV|0)+1;
          if(typeof teOnSectorNeutralized==='function')teOnSectorNeutralized(t,bestAtt,prev);
          log(bestAtt,t.name+' neutralized! +$'+disBonus+' Disruption'+(plunder>0?' +$'+plunder+' Plunder':''),'g',t.x,t.y);
          log(prev,t.name+' was neutralized!','bad',t.x,t.y);
        }
      }else if(ownerPres>0&&!foeAny&&t.capBp<10000){
        t.capBp=Math.min(10000,(t.capBp|0)+Math.floor(stMs*capCfg.decayPerSecBp/1000));
        if(t.capBp>=10000)t.capTeam=-1;
      }
    }else{
      // Neutral claim step: inf can claim any node; Western Coalition recon/IFV can claim outposts; heavy cannot claim
      const canClaim=bestAtt>=0&&!nowCont&&(bestAttInf>0||(bestAttRec>0&&t.nodeType==='outpost'&&teIsWesternCoalition(G.teams[bestAtt].fac)));
      if(canClaim){
        if(t.capTeam!==bestAtt){t.capTeam=bestAtt;t.capBp=0;}
        const spdBps=bestAttInf>0?Math.min(capCfg.maxSpeedBps,10000+capCfg.infMultiBonusBps*Math.max(0,bestAttInf-1)):10000;
        const deltaBp=Math.max(1,Math.floor(stMs*10000*spdBps/(capMs*10000)));
        t.curTm=bestAtt;t.curPow=bestAttInf+bestAttRec;
        t.capBp=Math.min(10000,(t.capBp|0)+deltaBp);
        if(t.capBp>=10000){
          t.owner=bestAtt;t.capTeam=-1;t.capBp=10000;t.holdT=0;t.locked=0;
          needSup=true;G.tcapV=(G.tcapV|0)+1;
          const T=G.teams[bestAtt];
          if(T){
            if(!t.firstCap&&(t.nodeType==='town'||t.nodeType==='industrial_hub')){
              t.firstCap=1;const bnty=capCfg.firstCaptureBounty||100;
              T.credits+=bnty;stOf(T).sc=(stOf(T).sc|0)+bnty;
              teEmit('PLUNDER_CLAIMED',t,bestAtt,bnty,'FIRST_CAPTURE');
            }
            T.mom=Math.min(100,(T.mom||0)+6);
          }
          if(typeof teOnSectorCaptured==='function')teOnSectorCaptured(t,bestAtt);
          log(bestAtt,t.name+' captured! ('+tcTierOf(t).label+')','g',t.x,t.y);
          if(typeof radio==='function'){try{radio(bestAtt,'town_taken',t.x,t.y);}catch(_){}}
        }
      }else if(!nowCont&&t.capBp>0){
        t.capBp=Math.max(0,(t.capBp|0)-Math.floor(stMs*capCfg.decayPerSecBp/1000));
        if(t.capBp<=0)t.capTeam=-1;
        t.curTm=-1;t.curPow=0;
      }
    }
    t.capP=t.capBp/10000;
  }

  G.tcapSupT=(G.tcapSupT||0)+st;
  if(needSup||G.tcapSupT>=1.0){G.tcapSupT=0;tcSupplyTick(false);}

  // Keep HUD economy snapshot fresh every 0.5s or on ownership/tier change
  G.tcapRevT=(G.tcapRevT||0)+stMs;
  if(needSup||G.tcapRevT>=500){
    G.tcapRevT=0;
    teRefreshAllEcon();
    for(let i=0;i<list.length;i++){
      const t=list[i];if(t.owner<0)continue;
      const T=G.teams[t.owner];if(!T||T.out||T.reb)continue;
      if(t.nodeType==='landmark'&&!t.cut&&T.reveals)_tcRefreshReveal(T,t.x,t.y,560);
      else if(t.stronghold==='isr_cram_fob'&&T.reveals)_tcRefreshReveal(T,t.x,t.y,(C.blocs.WST&&C.blocs.WST.radarRadius)||620);
    }
  }
  if(typeof teZoneTick==='function')teZoneTick(stMs);

  // Simple AI capture & town-upgrade nudge (every 8s after t >= 25s)
  G.tcapAiT=(G.tcapAiT||0)+stMs;
  if(G.t>=25&&G.tcapAiT>=8000){
    G.tcapAiT=0;const wk=typeof WK!=='undefined'?WK:1,lim=2200*wk;
    for(let tm=0;tm<N;tm++){
      const T=G.teams[tm];if(!T||!T.ai||T.reb||T.out)continue;
      const tech=teTechTierOf(tm);
      for(let i=0;i<list.length;i++){
        const t=list[i];if(t.owner!==tm||t.nodeType!=='town'||t.upgTarget>0||t.cont)continue;
        if(t.townTier===1&&tech>=2&&T.credits>=(td.tier2.cost||300)+400){teAct(tm,{op:'upg2',ti:i,spec:(i&1)?'firebase':'logistics'});break;}
        if(t.townTier===2&&tech>=3&&T.credits>=(td.tier3.cost||600)+500){teAct(tm,{op:'upg3',ti:i});break;}
      }
      const hq=G.ents.find(e=>e.isB&&e.team===tm&&e.kind==='hq'&&!e.dead);if(!hq)continue;
      let best=null,bd=1e18;
      for(let i=0;i<list.length;i++){
        const t=list[i];if(t.owner>=0&&ally(t.owner,tm))continue;
        const d=Math.hypot(t.x-hq.x,t.y-hq.y);if(d<lim&&d<bd){bd=d;best=t;}
      }
      if(!best)continue;
      let sent=0;
      for(let i=0;i<G.ents.length&&sent<2;i++){
        const u=G.ents[i];if(u.dead||u.isB||u.team!==tm||u.order||u.target||u.inTun)continue;
        if(teUnitCapRole(u)==='inf'){setMove(u,best.x,best.y,'amove');sent++;}
      }
    }
  }
}

/* ===== Battle Settlement Capture (Big Cities, Suburbs, Towns, Villages) & Simple Road Supply Lines =====
   Pure deterministic simulation layer (zero Math.random, zero DOM/window/THREE).
   Runs in headless Node and Cloudflare battle servers via orch/headless.mjs SIM_FILES.
   Units capture by walking in uncontested: villages/hamlets need 1 unit, towns/suburbs need 3 force, big cities need 6 force.
   No ammo counting is added: settlements link back to HQs along passable roads and intact bridges. */

const TC_CAP_R=95,TC_CAP_T=8,TC_FIX_T=6,TC_VOL_T=55,TC_VOL_MAX=4,TC_LINK_R=1300;

const TC_TIER={
  city:{label:'Big City',short:'BIG CITY',incMul:1.5,libMul:1.5,req:6,capT:14,capR:135,volT:45,col:'#ffd460',
    blur:'Major urban hub (+50% income & +$150 first capture).'},
  suburb:{label:'Suburb',short:'SUBURB',incMul:1.15,libMul:1.1,req:3,capT:10,capR:115,volT:55,col:'#7ec8ff',
    blur:'Inner ring district (+15% income).'},
  town:{label:'Town',short:'TOWN',incMul:1.0,libMul:1.0,req:3,capT:9,capR:110,volT:55,col:'#6ae6a4',
    blur:'Regional hub linking roads and outer villages.'},
  village:{label:'Village',short:'VILLAGE',incMul:0.75,libMul:0.6,req:1,capT:6,capR:95,volT:65,col:'#d8b88a',
    blur:'Outer ring hamlet with fast flank value.'}
};

const TC_ROLE={
  market:{name:'Market',short:'MARKET',sub:'Bonus Cash & First Capture',inc:6,lib:180,col:'#f2c94c',
    desc:'Steady cash flow (scaled by settlement size) plus an instant liberation payout on first capture. Keep linked to your Command Center for full income.'},
  crossroads:{name:'Crossroads',short:'CROSSROADS',sub:'Supply Hub & +14% Road Speed',inc:4,spd:1.14,col:'#6cb6ff',
    desc:'Extends your road supply network forward and boosts nearby friendly vehicles by +14% speed.'},
  industrial:{name:'Industrial',short:'INDUSTRIAL',sub:'Auto-Repairs & +10% Factory',inc:4,repR:220,repRate:0.025,col:'#f09a4a',
    desc:'Field workshops auto-repair nearby friendly vehicles and speed up your War Factories by +10% (up to +20%).'},
  garrison:{name:'Garrison',short:'GARRISON',sub:'Heals Infantry & Momentum',inc:3,healR:240,healRate:0.025,mom:0.7,col:'#5ee39a',
    desc:'Field medics heal nearby infantry, reinforce buildings (+20% armor), and charge War Momentum faster.'}
};

const _TC_NB=[];
let _TC_POW=new Int16Array(16),_TC_OPEN=new Int16Array(16),_TC_GAR=new Uint8Array(16);

function tcTierOf(t){return TC_TIER[t&&t.tier]||TC_TIER.town;}
function tcReqOf(t){return tcTierOf(t).req||1;}
function tcCapTimeOf(t){return tcTierOf(t).capT||TC_CAP_T;}
function tcUnitPower(e){
  if(!e||e.dead||e.isB||e.inTun||!e.s)return 0;
  const k=e.kind,s=e.s,c=s.cls;
  if(k==='harv'||k==='dozer'||k==='ammot')return 0;
  if(k==='overlord'||k==='boss'||c==='hero'||k==='cleric')return 2;
  if(c==='tank'&&(s.hp>=460||s.cost>=680))return 2;
  if(c==='apc'&&(s.cap>=4||s.hp>=380))return 2;
  return 1;
}

function tcInit(M,N){
  G.tcap=[];G.tcapT=0;G.tcapV=1;G.tcapSupT=0;G.tcapAiT=0;G.tcapIncT=0;G.tcapRevT=0;
  let src=(M&&M.settlements&&M.settlements.length)?M.settlements:null;
  if(!src&&M&&M.cities&&M.cities.length){
    const roles=['market','crossroads','industrial','garrison'];
    src=M.cities.slice(0,9).map((c,i)=>({name:c.name||('Outpost '+(i+1)),tier:c.tier||(i===0?'city':c.ham?'village':'town'),role:c.role||roles[i%4],ring:c.ring|0,x:c.x,y:c.y,r:c.r||90,capR:c.capR||TC_CAP_R}));
  }
  if(!src||!src.length)return;
  const civs=G.civ||[];
  for(let i=0;i<src.length;i++){
    const s=src[i],tier=TC_TIER[s.tier]?s.tier:'town',TM=TC_TIER[tier];
    const sr=Math.max(130,(s.r||90)+55),civIdx=[];
    for(let j=0;j<civs.length;j++){const c=civs[j];if(!c||c.dug||c.dead)continue;if(Math.hypot(c.x-s.x,c.y-s.y)<=sr)civIdx.push(j);}
    G.tcap.push({i:G.tcap.length,name:s.name||('Point '+(i+1)),tier,ring:s.ring|0,role:TC_ROLE[s.role]?s.role:'market',note:s.note||'',
      x:Math.round(s.x),y:Math.round(s.y),r:Math.round(s.r||90),capR:Math.round(Math.max(s.capR||0,TM.capR||TC_CAP_R)),civIdx,
      owner:-1,capTeam:-1,capP:0,curPow:0,curTm:-1,cut:0,linkTo:-2,damaged:0,repaired:0,fixP:0,holdT:0,volId:0,firstCap:0,locked:0,cont:0,reg:0});
  }
  G.tcapSupT=1.0;
  void N;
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
    const seen=new Set();
    let qi=0;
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

function tcIncOf(t,T){
  const R=TC_ROLE[t.role];if(!R||!R.inc)return 0;
  const TM=tcTierOf(t),im=T&&typeof incMul==='function'?incMul(T):1,bs=(G&&G.bs)||1;
  return R.inc*TM.incMul*bs*im*(t.cut?.5:1)*(t.damaged?.5:1);
}

function tcPassiveInc(team){
  if(!G||!G.tcap||!G.tcap.length||!G.teams||!G.teams[team])return 0;
  const T=G.teams[team];if(T.out||T.dummy)return 0;
  let tot=0;
  for(let i=0;i<G.tcap.length;i++){const t=G.tcap[i];if(t.owner===team)tot+=tcIncOf(t,T);}
  return Math.round(tot);
}

function tcProdMul(T,s){
  if(!G||!G.tcap||!G.tcap.length||!T||!s||s.from!=='factory')return 1;
  let b=0;
  for(let i=0;i<G.tcap.length;i++){const t=G.tcap[i];if(t.owner===T.id&&t.role==='industrial')b+=t.cut?.05:.1;}
  return Math.max(.8,1-b);
}

function tcSpdMul(u){return (u&&G&&u.tcSpdT>G.t)?1.14:1;}

function tcGarArmor(c){
  if(!c||!c.g||!G||!G.tcap||!G.tcap.length)return 1;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];if(t.role!=='garrison'||t.owner<0||!ally(t.owner,c.g.team))continue;
    if(t.civIdx&&t.civIdx.includes(c.i))return t.cut?.9:.8;
  }
  return 1;
}

function tcPack(){
  const list=G&&G.tcap;if(!list||!list.length)return [];
  const out=new Array(list.length);
  for(let i=0;i<list.length;i++){
    const t=list[i],fl=(t.cut?1:0)|(t.damaged?2:0)|(t.locked?4:0)|(t.cont?8:0),vt=tcTierOf(t).volT||TC_VOL_T;
    out[i]=[t.owner,+t.capP.toFixed(2),t.capTeam,fl,t.linkTo,Math.min(vt,t.holdT|0),t.curPow|0,t.curTm!=null?t.curTm:-1];
  }
  return out;
}

function tcApply(arr){
  const list=G&&G.tcap;if(!list||!Array.isArray(arr))return;
  let ch=false;
  for(let i=0;i<list.length&&i<arr.length;i++){
    const t=list[i],r=arr[i];if(!r)continue;
    const ow=r[0],fl=r[3]|0,ct=fl&1,dm=fl&2?1:0,lt=r[4];
    if(t.owner!==ow||t.cut!==ct||t.damaged!==dm||t.linkTo!==lt)ch=true;
    t.owner=ow;t.capP=r[1];t.capTeam=r[2];t.cut=ct;t.damaged=dm;t.locked=fl&4?1:0;t.cont=fl&8?1:0;t.linkTo=lt;t.holdT=r[5]|0;t.curPow=r[6]|0;t.curTm=r[7]!=null?r[7]:-1;
  }
  if(G.teams&&G.teams.length){
    const N=G.teams.length,heldCnt=new Array(N).fill(0);
    for(let i=0;i<list.length;i++){const ow=list[i].owner;if(ow>=0&&ow<N)heldCnt[ow]++;}
    for(let tm=0;tm<N;tm++){const T=G.teams[tm];if(!T||T.out||T.reb)continue;T.tcAdv=heldCnt[tm]*2>list.length?1:0;}
  }
  if(ch)G.tcapV=(G.tcapV|0)+1;
}

function _tcRefreshReveal(T,x,y,r){
  const rx=x|0,ry=y|0;
  for(let i=0;i<T.reveals.length;i++){const v=T.reveals[i];if(v.tc&&v.x===rx&&v.y===ry){v.t=2.6;v.r=r;return;}}
  T.reveals.push({x:rx,y:ry,r,t:2.6,tc:1});
}

function tcapTick(dt){
  if(MODE==='client'||!G||!G.tcap||!G.tcap.length)return;
  G.tcapT=(G.tcapT||0)+dt;if(G.tcapT<.25)return;
  const st=G.tcapT;G.tcapT=0;
  const list=G.tcap,N=G.teams.length,civs=G.civ||[];
  let needSup=false;

  // 1. Walk-in scaled capture (villages 1, towns/suburbs 3, cities 6), garrison force & lockdown, damage & repair
  if(N>_TC_POW.length){_TC_POW=new Int16Array(N);_TC_OPEN=new Int16Array(N);_TC_GAR=new Uint8Array(N);}
  for(let i=0;i<list.length;i++){
    const t=list[i],capR=t.capR||TC_CAP_R,capR2=capR*capR;
    _TC_POW.fill(0,0,N);_TC_OPEN.fill(0,0,N);_TC_GAR.fill(0,0,N);
    const nn=G.hash?nearbyN(t.x,t.y,capR+25,_TC_NB):G.ents.length,arr=G.hash?_TC_NB:G.ents;
    let hasDz=0;
    for(let ei=0;ei<nn;ei++){
      const e=arr[ei];if(e.dead||e.isB||e.inTun||!e.s||e.s.dom!=='ground'||e.team<0||e.team>=N||e.team===G.reb)continue;
      const dx=e.x-t.x,dy=e.y-t.y,d2=dx*dx+dy*dy;
      if(e.kind==='dozer'&&e.team===t.owner&&d2<=(capR+20)*(capR+20))hasDz=1;
      if(d2>capR2)continue;
      const pw=tcUnitPower(e);
      if(pw>0){_TC_POW[e.team]+=pw;_TC_OPEN[e.team]+=pw;}
    }
    let deadN=0;
    for(let ci=0;ci<t.civIdx.length;ci++){
      const c=civs[t.civIdx[ci]];if(!c)continue;
      if(c.dead){deadN++;continue;}
      if(c.g&&!c.g.dead&&c.g.team>=0&&c.g.team<N&&c.g.team!==G.reb){
        const gp=Math.max(1,(c.occ&&c.occ.length)||1);
        _TC_POW[c.g.team]+=gp;_TC_GAR[c.g.team]=1;
      }
    }
    let firstTm=-1,bestP=0;
    for(let tm=0;tm<N;tm++){const pw=_TC_POW[tm];if(pw>bestP){bestP=pw;firstTm=tm;}}
    let cont=0,locked=0;
    if(firstTm>=0){
      let foeOpen=0,foeGar=0;
      for(let tm=0;tm<N;tm++){
        if(_TC_POW[tm]<=0||ally(tm,firstTm))continue;
        if(_TC_OPEN[tm]>0)foeOpen=1;
        else if(_TC_GAR[tm])foeGar=1;
      }
      if(foeOpen)cont=1;
      else if(foeGar)locked=1;
    }
    const nowDmg=(t.civIdx.length>=2&&!t.repaired&&deadN/t.civIdx.length>=.6)?1:0;
    if(nowDmg&&!t.damaged){t.damaged=1;G.tcapV=(G.tcapV|0)+1;if(t.owner>=0)log(t.owner,t.name+' is heavily damaged (-50% cash). Send a Construction Vehicle to rebuild!','w',t.x,t.y);}
    if(t.damaged&&t.owner>=0&&hasDz){
      t.fixP+=st;
      if(t.fixP>=TC_FIX_T){t.damaged=0;t.repaired=1;t.fixP=0;G.tcapV=(G.tcapV|0)+1;
        FXE('txt',[t.x|0,t.y|0,'REBUILT!',t.owner,-1]);FXE('halo',[t.x|0,t.y|0,88,0x5ee39a]);
        log(t.owner,t.name+' rebuilt! Full income restored.','g',t.x,t.y);}
    }else if(t.damaged&&!hasDz)t.fixP=Math.max(0,t.fixP-st*.25);

    t.cont=cont;t.locked=locked;
    if(firstTm>=0&&!cont&&!locked){
      let totPow=0;for(let tm=0;tm<N;tm++)if(ally(tm,firstTm))totPow+=_TC_POW[tm];
      t.curTm=firstTm;t.curPow=totPow;
      if(t.owner<0||!ally(firstTm,t.owner)){
        const req=tcReqOf(t);
        if(totPow>=req){
          const T=G.teams[firstTm],capT=tcCapTimeOf(t);
          const spdMul=Math.min(2.0,1+Math.max(0,totPow-req)*.15);
          const rm=(typeof FFL_BLOC!=='undefined'&&T&&FFL_BLOC[T.fac]==='RES')?1.25:1.0;
          if(t.capTeam!==firstTm){t.capTeam=firstTm;t.capP=0;}
          t.capP+=st*spdMul*rm/capT;
          if(t.capP>=1){
            const prev=t.owner;
            t.owner=firstTm;t.capTeam=-1;t.capP=0;t.holdT=0;t.volId=0;t.locked=0;
            needSup=true;G.tcapV=(G.tcapV|0)+1;
            const R=TC_ROLE[t.role],TM=tcTierOf(t);
            if(T){
              if(!t.firstCap){
                t.firstCap=1;
                const bonus=t.role==='market'?Math.round((R.lib||180)*TM.libMul):(t.tier==='city'?150:0);
                if(bonus>0){T.credits+=bonus;FXE('txt',[t.x|0,t.y|0,'+$'+bonus+' LIBERATED',firstTm,-1]);}
              }
              T.mom=Math.min(100,(T.mom||0)+(t.tier==='city'?9:5));
            }
            FXE('halo',[t.x|0,t.y|0,capR,0xf2c94c]);FXE('txt',[t.x|0,t.y|0,t.name.toUpperCase()+' SECURED!',firstTm,prev]);
            log(firstTm,t.name+' captured! ('+TM.label+' · '+R.name+')','g',t.x,t.y);
            if(prev>=0)log(prev,t.name+' was lost!','bad',t.x,t.y);
            if(typeof radio==='function'){try{radio(firstTm,'town_taken',t.x,t.y);}catch(_){}if(prev>=0)try{radio(prev,'town_lost',t.x,t.y);}catch(_){}}
          }
        }else{
          t.capP=Math.max(0,t.capP-st*.08);
          if(t.capP<=0)t.capTeam=-1;
        }
      }else{
        t.capP=Math.max(0,t.capP-st*.25);
        if(t.capP<=0)t.capTeam=-1;
      }
    }else if(cont||locked){
      t.curTm=firstTm;t.curPow=firstTm>=0?_TC_POW[firstTm]:0;
    }else{
      t.curTm=-1;t.curPow=0;
      t.capP=Math.max(0,t.capP-st*.12);
      if(t.capP<=0)t.capTeam=-1;
    }
  }

  // 2. Simple road supply lines (every 1.0 s or immediately on capture)
  G.tcapSupT=(G.tcapSupT||0)+st;
  if(needSup||G.tcapSupT>=1.0){G.tcapSupT=0;tcSupplyTick(false);}

  // 3. Steady settlement income (every 2.0 s)
  G.tcapIncT=(G.tcapIncT||0)+st;
  if(G.tcapIncT>=2.0){
    const dtI=G.tcapIncT;G.tcapIncT=0;
    for(let i=0;i<list.length;i++){
      const t=list[i];if(t.owner<0)continue;
      const T=G.teams[t.owner];if(!T||T.out||T.reb)continue;
      T.credits+=tcIncOf(t,T)*dtI;
    }
  }

  // 4. Perks, local volunteers (capped at 4 live squads per team), Frontline Advantage & High-Tech radar
  G.tcapRevT=(G.tcapRevT||0)+st;
  if(G.tcapRevT>=.5){
    const pDt=Math.min(1.0,G.tcapRevT);G.tcapRevT=0;
    const heldCnt=new Array(N).fill(0),volCnt=new Array(N).fill(0);
    for(let i=0;i<list.length;i++){
      const t=list[i];if(t.owner<0||t.owner>=N)continue;
      if(t.volId&&G.byId){const lv=G.byId.get(t.volId);if(lv&&!lv.dead)volCnt[t.owner]++;else t.volId=0;}
    }
    for(let i=0;i<list.length;i++){
      const t=list[i];if(t.owner<0)continue;
      const T=G.teams[t.owner];if(!T||T.out||T.reb)continue;
      heldCnt[t.owner]++;
      const mul=t.cut?.5:1,R=TC_ROLE[t.role],TM=tcTierOf(t);
      const sr=t.role==='crossroads'?420:t.role==='garrison'?240:t.role==='industrial'?220:260;
      const nn=G.hash?nearbyN(t.x,t.y,sr,_TC_NB):G.ents.length,arr=G.hash?_TC_NB:G.ents;
      let foeNear=0;
      for(let ei=0;ei<nn;ei++){
        const e=arr[ei];if(e.dead||e.isB||e.inTun||!e.s||e.s.dom!=='ground')continue;
        const d2=(e.x-t.x)*(e.x-t.x)+(e.y-t.y)*(e.y-t.y);
        if(!ally(e.team,t.owner)&&e.team!==G.reb&&d2<=260*260){foeNear=1;continue;}
        if(e.team!==t.owner)continue;
        if(t.role==='crossroads'&&isVeh(e.s)&&d2<=420*420)e.tcSpdT=G.t+1.2;
        else if(t.role==='industrial'&&isVeh(e.s)&&e.hp<e.max&&d2<=220*220)e.hp=Math.min(e.max,e.hp+e.max*R.repRate*pDt*mul);
        else if(t.role==='garrison'&&isInf(e.s)&&e.hp<e.max&&d2<=240*240)e.hp=Math.min(e.max,e.hp+e.max*R.healRate*pDt*mul);
      }
      if(t.role==='garrison')T.mom=Math.min(100,(T.mom||0)+R.mom*pDt*mul);
      if(!t.cut&&typeof FFL_BLOC!=='undefined'&&FFL_BLOC[T.fac]!=='RES'&&T.reveals)_tcRefreshReveal(T,t.x,t.y,t.tier==='city'?540:440);
      if(!t.cut&&!t.damaged&&!foeNear){
        if(t.volId)t.holdT=0;
        else if(volCnt[t.owner]<TC_VOL_MAX){
          t.holdT+=pDt;
          if(t.holdT>=(TM.volT||TC_VOL_T)){
            t.holdT=0;
            if(typeof popUsed!=='function'||popUsed(t.owner,1)+1<=popCap()){
              const sp=nearestPassXY('ground',t.x+28,t.y+18)||[t.x,t.y];
              const v=addUnit(t.owner,'inf',sp[0],sp[1]);
              if(v){if(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[T.fac]==='RES')v.rank=Math.max(v.rank||0,1);t.volId=v.id;volCnt[t.owner]++;FXE('txt',[t.x|0,t.y|0,'VOLUNTEERS JOINED',t.owner,-1]);}
            }
          }
        }
      }
    }
    for(let tm=0;tm<N;tm++){
      const T=G.teams[tm];if(!T||T.out||T.reb)continue;
      const adv=heldCnt[tm]*2>list.length?1:0;
      T.tcAdv=adv;
      if(adv)T.mom=Math.min(100,(T.mom||0)+1.4*pDt);
    }
  }

  // 5. Force-aware AI settlement-contesting nudge (every 8.0 s after G.t >= 35)
  G.tcapAiT=(G.tcapAiT||0)+st;
  if(G.t>=35&&G.tcapAiT>=8.0){
    G.tcapAiT=0;const wk=typeof WK!=='undefined'?WK:1,lim=1800*wk;
    for(let tm=0;tm<N;tm++){
      const T=G.teams[tm];if(!T||!T.ai||T.reb||T.out)continue;
      const hq=G.ents.find(e=>e.isB&&e.team===tm&&e.kind==='hq'&&!e.dead);if(!hq)continue;
      let idlePow=0;
      for(let i=0;i<G.ents.length;i++){
        const u=G.ents[i];if(u.dead||u.isB||u.team!==tm||u.order||u.target||u.inTun||!u.s||u.s.dom!=='ground')continue;
        idlePow+=tcUnitPower(u);
      }
      if(idlePow<=0)continue;
      let best=null,bd=1e18,fb=null,fd=1e18;
      for(let i=0;i<list.length;i++){
        const t=list[i];if(t.owner>=0&&ally(t.owner,tm))continue;
        const d=Math.hypot(t.x-hq.x,t.y-hq.y);if(d>=lim)continue;
        if(d<fd){fd=d;fb=t;}
        if(tcReqOf(t)<=idlePow&&d<bd){bd=d;best=t;}
      }
      best=best||fb;
      if(!best)continue;
      const needPow=tcReqOf(best),maxSent=Math.max(3,needPow+1);
      let sent=0,sentPow=0;
      for(let i=0;i<G.ents.length&&sent<maxSent&&sentPow<needPow;i++){
        const u=G.ents[i];if(u.dead||u.isB||u.team!==tm||u.order||u.target||u.inTun||!u.s||u.s.dom!=='ground')continue;
        const pw=tcUnitPower(u);if(pw<=0)continue;
        setMove(u,best.x,best.y,'amove');sent++;sentPow+=pw;
      }
    }
  }
}

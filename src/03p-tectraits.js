/* ===== Territorial Economy: 4-Bloc Strongholds & 15-Faction Cultural Traits (03p-tectraits.js) =====
   Pure deterministic simulation layer (zero Math.random, zero Date.now, zero performance.now, zero DOM/window/THREE).
   Driven strictly by ECON_TERR (synced from data/economy_territorial.json). */

function _teHash(a,b,c){
  let h=Math.imul((a|0)^0x9e3779b9,0x85ebca6b);
  h=Math.imul(h^(b|0),0xc2b2ae35);
  h=Math.imul(h^(c|0),0x27d4eb2f);
  h^=h>>>15;
  return (h>>>0)%10000;
}

function teBlocOf(fac){
  const b=typeof blocOf==='function'?blocOf(fac):null;
  if(b&&ECON_TERR.blocs[b])return b;
  return (ECON_TERR.fallbackBloc&&ECON_TERR.fallbackBloc[fac])||'WST';
}
function teStrongholdSpec(fac){return ECON_TERR.blocs[teBlocOf(fac)]||ECON_TERR.blocs.WST;}
function teStrongholdOf(fac){const s=teStrongholdSpec(fac);return (s&&s.id)||'isr_cram_fob';}
function teTraitOf(fac){return (ECON_TERR.factions&&ECON_TERR.factions[fac])||null;}

function teConnectedTownCount(team){
  if(!G||!G.tcap)return 0;
  let n=0;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner===team&&t.nodeType==='town'&&!t.cut)n++;
  }
  return n;
}

function _teHasT3Town(team){
  const list=G&&G.tcap;if(!list)return false;
  for(let i=0;i<list.length;i++){
    const t=list[i];
    if(t.owner===team&&t.nodeType==='town'&&t.townTier>=3)return true;
  }
  return false;
}

function teCdScale(T,ms){
  const m=ms|0;
  if(T&&T.fac==='IL'&&_teHasT3Town(T.id)){
    const tr=teTraitOf('IL'),trim=(tr&&tr.t3CdTrimBps)||2000;
    return Math.max(250,Math.floor(m*(10000-trim)/10000));
  }
  return m;
}

function teIsLightArmor(s){
  if(!s||s.dom!=='ground'||isInf(s))return false;
  const k=s.cls||'';
  return k==='jeep'||k==='apc'||k==='ifv'||k==='atgm'||k==='aa'||s.armor==='light'||(s.cost||0)<=650;
}

function _teSpawnAtTown(team,t,kind,opts){
  const T=G&&G.teams&&G.teams[team];if(!T)return null;
  const avail=typeof allUnits==='function'?allUnits(T.fac):[];
  let k=kind;
  if(!BASE[k]||(avail.length&&!avail.includes(k)&&k!=='inf'&&k!=='drone')){
    k=(opts&&opts.fallback&&BASE[opts.fallback]&&(!avail.length||avail.includes(opts.fallback)))?opts.fallback:'inf';
  }
  const ox=(opts&&opts.x!=null)?opts.x:(t.x+((opts&&opts.dx)||28));
  const oy=(opts&&opts.y!=null)?opts.y:(t.y+((opts&&opts.dy)||20));
  const p=typeof nearestPassXY==='function'?nearestPassXY(BASE[k]&&BASE[k].dom==='air'?'air':'ground',ox,oy):[ox,oy];
  const u=addUnit(team,k,p?p[0]:ox,p?p[1]:oy);
  if(!u)return null;
  if(opts&&opts.popFree)u.popFree=1;
  if(opts&&opts.ambushSec)u.teAmbushT=G.t+opts.ambushSec;
  if(opts&&opts.hpMul){u.max=Math.round(u.max*opts.hpMul);u.hp=u.max;}
  if(opts&&opts.hpPct)u.hp=Math.max(1,Math.round(u.max*opts.hpPct/100));
  return u;
}

function teRemoteUpgBps(T){
  if(T&&T.fac==='CN'){
    const tr=teTraitOf('CN');
    return (tr&&tr.remoteUpgMulBps)||13000;
  }
  return 10000;
}

function teExtraSectorInc10s(t,T){
  if(!t||!T||t.owner!==T.id||t.nodeType!=='town')return 0;
  let extra=0;
  // Mecca Alliance Tier 3 Fortified Bastion: +$30/10s per adjacent friendly sector
  if(t.stronghold==='fortified_bastion'&&t.adj&&t.adj.length){
    const bCfg=ECON_TERR.blocs.MEC;
    const per=(bCfg&&bCfg.adjBonus10s)||30;
    for(let i=0;i<t.adj.length;i++){
      const nb=G.tcap[t.adj[i]];
      if(nb&&nb.owner>=0&&ally(nb.owner,T.id))extra+=per;
    }
  }
  // Saudi Arabia Petro-Megaproject: Tier 2+ Logistics Hubs pay +$40/10s extra
  if(T.fac==='SA'&&t.townTier>=2&&t.townSpec==='logistics'){
    const tr=teTraitOf('SA');
    extra+=(tr&&tr.logisticsBonus10s)||40;
  }
  // China Belt & Road Prefab: adjacent Tier 2+ towns form an income corridor (+$35/10s per linked T2+ town)
  if(T.fac==='CN'&&t.townTier>=2&&t.adj&&t.adj.length){
    const tr=teTraitOf('CN');
    const per=(tr&&tr.corridorBonus10s)||35;
    for(let i=0;i<t.adj.length;i++){
      const nb=G.tcap[t.adj[i]];
      if(nb&&nb.owner===T.id&&nb.nodeType==='town'&&nb.townTier>=2)extra+=per;
    }
  }
  return extra;
}

function teOnTownUpgraded(t,T){
  if(!t||!T||t.nodeType!=='town')return;
  // Pakistan Cantonment Garrison: digging tank berms on Tier 2+ upgrade
  if(T.fac==='PK'&&t.townTier>=2)t.bermOn=1;
  // Mecca Alliance Fortified Bastion: reinforce existing town buildings on Tier 3
  if(t.stronghold==='fortified_bastion'&&G.civ){
    for(let i=0;i<t.civIdx.length;i++){
      const c=G.civ[t.civIdx[i]];
      if(c&&!c.dead)c.hp=c.max;
    }
  }
}

function teOnSectorTick(t,T){
  if(!t||!T||t.owner!==T.id)return;
  // Israel Tier 3 cooldown trim: shave extra power cooldown & research progress every 10s econ tick
  if(T.fac==='IL'&&t.nodeType==='town'&&t.townTier>=3){
    const tr=teTraitOf('IL'),frac=((tr&&tr.t3CdTrimBps)||2000)/10000;
    if(T.pw)for(const k in T.pw)if(T.pw[k]&&T.pw[k].cd>0)T.pw[k].cd=Math.max(0,T.pw[k].cd-10*frac);
    if(T.rq)for(const c in T.rq)if(T.rq[c])T.rq[c].t+=10*frac;
  }
}

function teOnSectorCaptured(t,team){
  const T=G&&G.teams&&G.teams[team];
  if(!t||!T||t.nodeType!=='town')return;
  // Iraq (Hashd Al Shaabi) Popular Mobilization: rally 2 zero-upkeep militia on town capture
  if(T.fac==='RV'&&(t.rvCdMs|0)<=0){
    const tr=teTraitOf('RV');
    t.rvCdMs=teCdScale(T,(tr&&tr.rallyCdMs)||60000);
    const n=(tr&&tr.rallyCount)||2;
    for(let i=0;i<n;i++)_teSpawnAtTown(team,t,'inf',{popFree:!!(tr&&tr.popFree),dx:i?26:-26,dy:18});
    log(team,t.name+': Popular Mobilization rallied '+n+' local militia squads.','g',t.x,t.y);
  }
}

function teOnSectorNeutralized(t,attTeam,prevTeam){
  void attTeam;void prevTeam;
  if(!t)return;
  t.bermOn=0;
  if(t.milIds)t.milIds=[];
}

function teOnBuildingDestroyed(c,attTeam){
  void attTeam;
  if(!c||!G||!G.tcap)return;
  // Hezbollah Bint Jbeil Rubble: destroyed buildings in RS Tier 2+ towns become Fortified Rubble Pits
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner<0||t.nodeType!=='town'||t.townTier<2)continue;
    const T=G.teams[t.owner];
    if(!T||T.fac!=='RS')continue;
    if(t.civIdx&&t.civIdx.includes(c.i)){
      const tr=teTraitOf('RS');
      const pits=G.teRubblePits||(G.teRubblePits=[]);
      if(pits.length>=24)pits.shift();
      pits.push({x:c.x|0,y:c.y|0,r:(tr&&tr.pitRadius)||110,team:t.owner,ti:t.i});
      log(t.owner,t.name+': Fortified Rubble Pit formed!','',c.x,c.y);
      break;
    }
  }
}

function teOnUnitInSector(t,e,stMs){
  void stMs;
  if(!t||!e||e.dead||t.owner<0||e.team!==t.owner)return;
  const T=G.teams[t.owner];if(!T)return;
  // Turkey Anatolian Crossroads: tariff when moving friendly units transit Tier 2+ towns
  if(T.fac==='TR'&&t.nodeType==='town'&&t.townTier>=2&&(e.v||0)>2){
    const tr=teTraitOf('TR'),cap=(tr&&tr.transitCap10s)||90,cash=(tr&&tr.transitCash)||15;
    if((e.teTrCd||0)<=G.t&&(t.transitAcc|0)<cap){
      e.teTrCd=G.t+((tr&&tr.transitUnitCdMs)||30000)/1000;
      t.transitAcc=(t.transitAcc|0)+cash;
      T.credits+=cash;stOf(T).sc=(stOf(T).sc|0)+cash;
      if(typeof FXE==='function')FXE('txt',[e.x|0,e.y|0,'+$'+cash+' TARIFF',t.owner,-3]);
    }
  }
}

function teCramIntercept(p){
  if(!p||!G||!G.tcap||!(p.rocket||(p.wpn==='shell'&&p.splash>=40)))return false;
  const bCfg=ECON_TERR.blocs.WST;if(!bCfg)return false;
  const rad=bCfg.cramRadius||340,rad2=rad*rad;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner<0||t.stronghold!=='isr_cram_fob'||(t.cramCdMs|0)>0)continue;
    if(ally(t.owner,p.team))continue;
    const dx=p.x-t.x,dy=p.y-t.y;
    if(dx*dx+dy*dy>rad2)continue;
    const ownT=G.teams[t.owner];
    t.cramCdMs=teCdScale(ownT,bCfg.cramCdMs||1000);
    const roll=_teHash(Math.round(G.t*1000),i,Math.round(p.x+p.y));
    if(roll<(bCfg.cramHitBps||7200)){
      teEmit('AMBUSH_SHOT',t,t.owner,0,'cram');
      if(typeof FXE==='function')FXE('txt',[p.x|0,p.y|0,'C-RAM!',t.owner,p.team]);
      // Israel Counter-Fire: C-RAM intercepts ping enemy artillery coordinates
      if(ownT&&ownT.fac==='IL'&&p.src&&!p.src.dead){
        const il=teTraitOf('IL'),sec=(il&&il.counterRevealSec)||10;
        p.src.detT=Math.max(p.src.detT||0,G.t+sec);
        if(ownT.reveals&&typeof _tcRefreshReveal==='function')_tcRefreshReveal(ownT,p.src.x,p.src.y,220);
        teEmit('TOWN_CONTESTED',t,t.owner,0,'COUNTER_FIRE');
        log(t.owner,t.name+': Counter-Fire radar located enemy artillery!','g',p.src.x,p.src.y);
      }
      return true;
    }
  }
  return false;
}

function teDmgOutMul(src){
  if(!src||src.isB||!G)return 1;
  let m=1;
  if((src.teAmbushT||0)>G.t)m*=1.25;
  // North Korea Juche Fortress: propaganda loudspeakers rattle enemy infantry (-10% damage output)
  if(G.tcap&&src.s&&isInf(src.s)){
    const kp=teTraitOf('KP'),r=(kp&&kp.auraRadius)||280,r2=r*r;
    for(let i=0;i<G.tcap.length;i++){
      const t=G.tcap[i];
      if(t.owner<0||t.nodeType!=='town'||t.townTier<3||ally(t.owner,src.team))continue;
      const ownT=G.teams[t.owner];if(!ownT||ownT.fac!=='KP')continue;
      const dx=src.x-t.x,dy=src.y-t.y;
      if(dx*dx+dy*dy<=r2){m*=(kp&&kp.enemyAccMul)||0.9;break;}
    }
  }
  return m;
}

function teDmgInMul(e,wpn,src){
  if(!e||e.dead||e.isB||!G)return 1;
  let m=1;
  const isAirOrExp=(wpn==='bomb'||wpn==='super'||wpn==='shell'||(src&&src.s&&src.s.dom==='air'));
  // Hezbollah Bint Jbeil Rubble: shields friendly infantry inside rubble pits from airstrikes/shells
  if(G.teRubblePits&&G.teRubblePits.length&&isAirOrExp&&e.s&&isInf(e.s)){
    for(let i=0;i<G.teRubblePits.length;i++){
      const p=G.teRubblePits[i];
      if(!ally(p.team,e.team))continue;
      const dx=e.x-p.x,dy=e.y-p.y;
      if(dx*dx+dy*dy<=p.r*p.r){const tr=teTraitOf('RS');m*=(tr&&tr.airstrikeDmgMul)||0.55;break;}
    }
  }
  if(!G.tcap||!G.tcap.length)return m;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner<0||!ally(t.owner,e.team)||t.nodeType!=='town')continue;
    const dx=e.x-t.x,dy=e.y-t.y,d2=dx*dx+dy*dy;
    // Mecca Alliance Tier 3 Fortified Bastion defender mitigation
    if(t.stronghold==='fortified_bastion'&&d2<=(t.capR||120)*(t.capR||120)){
      m*=(ECON_TERR.blocs.MEC&&ECON_TERR.blocs.MEC.defenderDmgInMul)||0.8;
    }
    // Pakistan Cantonment Garrison: hull-down tank berms reduce frontal damage on parked MBTs
    if(t.bermOn&&e.kind==='tank'&&(e.v||0)<6&&src&&d2<=260*260){
      const pk=teTraitOf('PK');
      const angTo=Math.atan2(src.y-e.y,src.x-e.x);
      if(Math.abs(angDiff(e.ang||0,angTo))<1.15)m*=(pk&&pk.mbtFrontDmgMul)||0.7;
    }
  }
  return m;
}

function teRofMul(u){
  if(!u||u.dead||u.isB||!G)return 1;
  let m=1;
  // Hezbollah Bint Jbeil Rubble: boosts defender fire rate inside rubble pits
  if(G.teRubblePits&&G.teRubblePits.length&&u.s&&isInf(u.s)){
    for(let i=0;i<G.teRubblePits.length;i++){
      const p=G.teRubblePits[i];
      if(!ally(p.team,u.team))continue;
      const dx=u.x-p.x,dy=u.y-p.y;
      if(dx*dx+dy*dy<=p.r*p.r){const tr=teTraitOf('RS');m*=(tr&&tr.defenderRofMul)||0.82;break;}
    }
  }
  if(!G.tcap||!G.tcap.length)return m;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner<0||!ally(t.owner,u.team)||t.nodeType!=='town'||t.townTier<2)continue;
    const ownT=G.teams[t.owner];if(!ownT)continue;
    const dx=u.x-t.x,dy=u.y-t.y,d2=dx*dx+dy*dy;
    // North Korea Juche Fortress loudspeakers boost friendly fire rate
    if(ownT.fac==='KP'&&t.townTier>=3){
      const kp=teTraitOf('KP'),r=(kp&&kp.auraRadius)||280;
      if(d2<=r*r)m*=(kp&&kp.allyRofMul)||0.86;
    }
    // Pakistan Cantonment Garrison tank berms boost reload rate for parked MBTs
    if(t.bermOn&&u.kind==='tank'&&(u.v||0)<6){
      const pk=teTraitOf('PK'),r=(pk&&pk.bermRadius)||260;
      if(d2<=r*r)m*=(pk&&pk.mbtRofMul)||0.83;
    }
  }
  return m;
}

function teRngMul(e){
  if(!e||!e.s||!G||!G.teams||!G.teams[e.team])return 1;
  const T=G.teams[e.team];
  // Turkey Ottoman Siege: Tier 3 extends friendly artillery & drone range by 18%
  if(T.fac==='TR'&&(e.s.cls==='arty'||e.s.cls==='drone'||e.s.uav)&&_teHasT3Town(T.id)){
    const tr=teTraitOf('TR');
    return (tr&&tr.siegeRngMul)||1.18;
  }
  return 1;
}

function teSpdMul(u,T0,sl){
  if(!u||u.dead||u.isB||!G||!u.s||u.s.dom!=='ground')return 1;
  let m=1;
  const veh=isVeh(u.s),inf=isInf(u.s);
  // Russia Scorched Earth mud/crater slow zone (slows enemy ground units)
  if(G.teMudZones&&G.teMudZones.length){
    for(let i=0;i<G.teMudZones.length;i++){
      const z=G.teMudZones[i];
      if(ally(z.team,u.team))continue;
      const dx=u.x-z.x,dy=u.y-z.y;
      if(dx*dx+dy*dy<=z.r*z.r){const ru=teTraitOf('RU');m*=(ru&&ru.mudSlowMul)||0.55;break;}
    }
  }
  // Hezbollah Bint Jbeil Rubble pits slow enemy armor
  if(veh&&G.teRubblePits&&G.teRubblePits.length){
    for(let i=0;i<G.teRubblePits.length;i++){
      const p=G.teRubblePits[i];
      if(ally(p.team,u.team))continue;
      const dx=u.x-p.x,dy=u.y-p.y;
      if(dx*dx+dy*dy<=p.r*p.r){const rs=teTraitOf('RS');m*=(rs&&rs.armorSlowMul)||0.55;break;}
    }
  }
  // Ansarallah rough-terrain infantry boost
  if(inf&&T0&&T0.fac==='DW'){
    const rough=(sl!=null&&sl<0.96)||(typeof coverAt==='function'&&coverAt(u.x,u.y)>0);
    if(rough){const dw=teTraitOf('DW');m*=(dw&&dw.roughInfSpdMul)||1.2;}
  }
  // China Belt & Road Prefab speed corridor near linked Tier 2+ towns
  if(T0&&T0.fac==='CN'&&G.tcap){
    const cn=teTraitOf('CN'),cr=(cn&&cn.corridorRadius)||240,cr2=cr*cr;
    for(let i=0;i<G.tcap.length;i++){
      const t=G.tcap[i];
      if(t.owner!==T0.id||t.nodeType!=='town'||t.townTier<2||!t.adj||!t.adj.length)continue;
      const dx=u.x-t.x,dy=u.y-t.y;if(dx*dx+dy*dy>cr2)continue;
      let linked=false;
      for(let j=0;j<t.adj.length;j++){const nb=G.tcap[t.adj[j]];if(nb&&nb.owner===T0.id&&nb.nodeType==='town'&&nb.townTier>=2){linked=true;break;}}
      if(linked){m*=(cn&&cn.corridorSpdMul)||1.18;break;}
    }
  }
  return m;
}

function teDetectMul(team,m){
  if(!m||!G||!G.tcap)return 1;
  let mul=1;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner<0||!ally(t.owner,team)||t.nodeType!=='town'||t.townTier<2)continue;
    const ownT=G.teams[t.owner];if(!ownT)continue;
    const dx=m.x-t.x,dy=m.y-t.y,d2=dx*dx+dy*dy;
    // Palestine Neighborhood Watch: double stealth detection range inside Tier 2+ sector
    if(ownT.fac==='OB'){
      const ob=teTraitOf('OB'),r=(ob&&ob.detectRadius)||360;
      if(d2<=r*r)mul=Math.max(mul,(ob&&ob.detectMul)||2.0);
    }
    if(t.stronghold==='isr_cram_fob'){
      const wst=ECON_TERR.blocs.WST,r=(wst&&wst.stealthDetectRadius)||380;
      if(d2<=r*r)mul=Math.max(mul,1.8);
    }
  }
  return mul;
}

function teCostMul(T,s){
  if(!T||!s||!G)return 1;
  // India Grand Trunk: holding 3+ connected towns slashes infantry and light-armor build costs 15%
  if(T.fac==='IN'&&(isInf(s)||teIsLightArmor(s))){
    const tr=teTraitOf('IN');
    if(teConnectedTownCount(T.id)>=((tr&&tr.minConnectedTowns)||3)){
      return (10000-((tr&&tr.costDiscountBps)||1500))/10000;
    }
  }
  return 1;
}

function teFearMul(e){
  if(!e||e.isB||!G||!G.tcap)return 1;
  // Pakistan Cantonment Garrison: Hold the Line aura halves morale loss near Tier 2+ towns
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(!t.bermOn||t.owner<0||!ally(t.owner,e.team))continue;
    const pk=teTraitOf('PK'),r=(pk&&pk.bermRadius)||260;
    const dx=e.x-t.x,dy=e.y-t.y;
    if(dx*dx+dy*dy<=r*r)return (pk&&pk.moraleResistMul)||0.5;
  }
  return 1;
}
function teMoraleResMul(e){return teFearMul(e);}

function teOnUnitFatal(e,attTeam,src){
  void attTeam;void src;
  if(!e||e.isB||!e.s||!isInf(e.s)||!G||!G.tcap)return false;
  const T=G.teams[e.team];
  // United States Super-FOB & Medevac: extract fatally wounded infantry preserving veterancy
  if(!T||T.fac!=='US'||(e.teMedCd||0)>G.t)return false;
  const tr=teTraitOf('US'),r=(tr&&tr.healRadius)||280,r2=r*r;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner!==e.team||t.nodeType!=='town'||t.townTier<3)continue;
    const dx=e.x-t.x,dy=e.y-t.y;
    if(dx*dx+dy*dy<=r2){
      e.hp=Math.max(1,Math.round(e.max*((tr&&tr.medevacHpPct)||45)/100));
      e.teMedCd=G.t+45;
      const p=typeof nearestPassXY==='function'?nearestPassXY('ground',t.x+16,t.y+16):[t.x+16,t.y+16];
      if(p){e.x=p[0];e.y=p[1];}
      e.order=null;e.target=null;e.path=null;
      if(typeof FXE==='function')FXE('txt',[e.x|0,e.y|0,'MEDEVAC',e.team,-2]);
      log(e.team,t.name+': Medevac extracted wounded infantry (veterancy preserved)!','g',t.x,t.y);
      return true;
    }
  }
  return false;
}

function teTraitAbility(team,t,a){
  const T=G&&G.teams&&G.teams[team];
  if(!T||!t||t.owner!==team||t.nodeType!=='town')return false;
  const op=a.op||'',id=a.id||'';
  const bloc=teBlocOf(T.fac),bCfg=ECON_TERR.blocs[bloc]||{},tr=teTraitOf(T.fac)||{};

  // Axis of Resistance Tunnel Citadel: redeploy garrisoned infantry between buildings in town
  if((op==='redeploy'||id==='tunnel_redeploy')&&t.stronghold==='tunnel_citadel'){
    if((t.redeployCdMs|0)>0)return false;
    let srcC=null,dstC=null;
    for(let i=0;i<t.civIdx.length;i++){
      const c=G.civ&&G.civ[t.civIdx[i]];if(!c||c.dead)continue;
      if(!srcC&&c.g&&c.g.team===team&&c.occ&&c.occ.length)srcC=c;
      else if(!dstC&&(!c.g||(c.g.team===team&&c.occ.length<c.cap)))dstC=c;
    }
    if(!srcC||!dstC)return false;
    const moved=srcC.occ.slice();
    srcC.occ=[];
    if(srcC.g){srcC.g.dead=true;G.byId.delete(srcC.g.id);srcC.g=null;}
    for(let i=0;i<moved.length;i++){
      const u=moved[i];
      if(!dstC.g){const s=bstats(T.fac,'garrison');const g=new Building(G.nid++,team,'garrison',s,dstC.x,dstC.y,s.size,s.size/2,dstC.max,dstC.hp,1,0,new Array(G.teams.length).fill(false),false);g.civ=dstC;G.vsN=-1;G.ents.push(g);G.byId.set(g.id,g);dstC.g=g;}
      u.inGar=dstC;u.x=dstC.x;u.y=dstC.y;dstC.occ.push(u);
    }
    t.redeployCdMs=bCfg.redeployCdMs||10000;
    log(team,t.name+': Tunnel Citadel redeployed '+moved.length+' squad(s) underground.','g',dstC.x,dstC.y);
    return true;
  }

  // Axis of Resistance Tunnel Citadel: active Scorched Withdrawal
  if(id==='scorched_withdrawal'&&t.stronghold==='tunnel_citadel'){
    const rad=bCfg.withdrawalRadius||165,dmg=bCfg.withdrawalDmg||320,cash=bCfg.withdrawalCash||100;
    const rr2=rad*rad;
    for(let i=0;i<G.ents.length;i++){
      const e=G.ents[i];if(e.dead||ally(e.team,team))continue;
      const dx=e.x-t.x,dy=e.y-t.y;
      if(dx*dx+dy*dy<=rr2)applyDmg(e,dmg,'boom',team,null,1);
    }
    T.credits+=cash;stOf(T).sc=(stOf(T).sc|0)+cash;
    teEmit('PLUNDER_CLAIMED',t,team,cash,'WITHDRAWAL');
    if(typeof FXE==='function')FXE('boom',[t.x|0,t.y|0,rad*0.55,1]);
    t.townTier=2;t.stronghold='';t.owner=-1;t.capTeam=-1;t.capBp=0;t.capP=0;t.upgTarget=0;t.upgSpec='';t.upgBp=0;
    G.tcapV=(G.tcapV|0)+1;
    log(team,t.name+': Scorched Withdrawal detonated (+$'+cash+')!','w',t.x,t.y);
    return true;
  }

  // Eurasian Pact Mobilization Depot: call in ground armor from town road edge
  if(id==='mobilize_armor'&&t.stronghold==='mobilization_depot'){
    const cost=bCfg.armorCallCost||650;
    if((t.abCdMs|0)>0||T.credits<cost)return false;
    T.credits-=cost;stSp(T,cost);
    t.abCdMs=teCdScale(T,bCfg.armorCallCdMs||35000);
    _teSpawnAtTown(team,t,'tank',{fallback:'apc',dx:55,dy:20});
    log(team,t.name+': Mobilization Depot dispatched armored column!','g',t.x,t.y);
    return true;
  }

  // Iran Qanat Caches: queue & release underground ambush squads
  if(id==='qanat_queue'&&T.fac==='IR'&&t.townTier>=3){
    const maxQ=tr.maxQueue||3,cost=tr.queueCost||150;
    if(!t.qanatQ)t.qanatQ=[];
    if(t.qanatQ.length>=maxQ||(t.abCdMs|0)>0||T.credits<cost)return false;
    T.credits-=cost;stSp(T,cost);
    t.qanatQ.push('inf');
    t.abCdMs=teCdScale(T,(tr.active&&tr.active.cdMs)||6000);
    log(team,t.name+': Qanat Cache stored squad ('+t.qanatQ.length+'/'+maxQ+').','',t.x,t.y);
    return true;
  }
  if(id==='qanat_release'&&T.fac==='IR'&&t.townTier>=3){
    if(!t.qanatQ||!t.qanatQ.length||(t.ab2CdMs|0)>0)return false;
    const n=t.qanatQ.length;
    for(let i=0;i<n;i++)_teSpawnAtTown(team,t,t.qanatQ[i],{ambushSec:tr.ambushSec||4,dx:-24+i*24,dy:28});
    t.qanatQ=[];
    t.ab2CdMs=teCdScale(T,(tr.active2&&tr.active2.cdMs)||10000);
    log(team,t.name+': Qanat Caches released '+n+' ambush squad(s)!','g',t.x,t.y);
    return true;
  }

  // Palestinian Resistance Sewer Exits: emerge ambush squads behind advancing armor
  if(id==='sewer_exit'&&T.fac==='OB'&&t.townTier>=2){
    const cost=tr.sewerCost||200;
    if((t.abCdMs|0)>0||T.credits<cost)return false;
    let foeVeh=null,bd=380*380;
    for(let i=0;i<G.ents.length;i++){
      const e=G.ents[i];if(e.dead||e.isB||ally(e.team,team)||!e.s||!isVeh(e.s))continue;
      const dx=e.x-t.x,dy=e.y-t.y,d2=dx*dx+dy*dy;
      if(d2<bd){bd=d2;foeVeh=e;}
    }
    T.credits-=cost;stSp(T,cost);
    t.abCdMs=teCdScale(T,tr.sewerCdMs||30000);
    const sx=foeVeh?(foeVeh.x-Math.cos(foeVeh.ang||0)*45):(t.x-36);
    const sy=foeVeh?(foeVeh.y-Math.sin(foeVeh.ang||0)*45):(t.y+36);
    const cnt=tr.sewerCount||2;
    for(let i=0;i<cnt;i++)_teSpawnAtTown(team,t,'inf',{x:sx+(i?18:-18),y:sy,ambushSec:tr.ambushSec||4});
    log(team,t.name+': Sewer Exits deployed '+cnt+' ambush squads behind enemy lines!','g',sx,sy);
    return true;
  }

  // Russia Scorched Earth: deny plunder & leave 60s mud slow zone
  if(id==='scorched_earth'&&T.fac==='RU'&&t.townTier>=2){
    if((t.abCdMs|0)>0)return false;
    t.scorchedDeny=1;
    t.abCdMs=teCdScale(T,tr.cdMs||25000);
    const zones=G.teMudZones||(G.teMudZones=[]);
    zones.push({x:t.x|0,y:t.y|0,r:tr.mudRadius||180,ms:tr.mudDurationMs||60000,team});
    log(team,t.name+': Scorched Earth armed (plunder denied + 60s mud zone).','w',t.x,t.y);
    return true;
  }
  // Russia Tractor-Plant: fast-build rugged MBT (+15% HP)
  if(id==='tractor_plant'&&T.fac==='RU'&&t.townTier>=3){
    const cost=tr.armorCost||550;
    if((t.ab2CdMs|0)>0||T.credits<cost)return false;
    T.credits-=cost;stSp(T,cost);
    t.ab2CdMs=teCdScale(T,tr.armorCdMs||22000);
    _teSpawnAtTown(team,t,'tank',{fallback:'apc',hpMul:tr.armorHpMul||1.15,dx:42,dy:-20});
    log(team,t.name+': Tractor-Plant rolled out rugged armor!','g',t.x,t.y);
    return true;
  }

  // United States Defense Contractor Pad: rush-drop heavy armor
  if(id==='contractor_drop'&&T.fac==='US'&&t.townTier>=3){
    const cost=tr.dropCost||950;
    if((t.abCdMs|0)>0||T.credits<cost)return false;
    T.credits-=cost;stSp(T,cost);
    t.abCdMs=teCdScale(T,tr.dropCdMs||25000);
    _teSpawnAtTown(team,t,'tank',{fallback:'apc',dx:36,dy:30});
    if(typeof FXE==='function')FXE('amdrop',[t.x|0,t.y|0]);
    log(team,t.name+': Contractor air-drop delivered heavy armor!','g',t.x,t.y);
    return true;
  }

  // Ukraine Garage FPV: launch workshop FPV strike drone
  if(id==='garage_fpv'&&T.fac==='UA'&&t.townTier>=2){
    const cost=tr.manualFpvCost||120;
    if((t.abCdMs|0)>0||T.credits<cost)return false;
    T.credits-=cost;stSp(T,cost);
    t.abCdMs=teCdScale(T,tr.manualFpvCdMs||18000);
    _teSpawnAtTown(team,t,'drone',{fallback:'inf',dx:14,dy:14});
    log(team,t.name+': Garage FPV drone launched!','g',t.x,t.y);
    return true;
  }
  // Ukraine Tractor Tow: recover wrecked enemy vehicle inside sector into friendly unit (65% HP)
  if(id==='tractor_tow'&&T.fac==='UA'&&t.townTier>=2){
    const cost=tr.towCost||150;
    if((t.ab2CdMs|0)>0||T.credits<cost)return false;
    const hulks=G.bfHulk||[],rr2=(tr.towRadius||320)*(tr.towRadius||320);
    let pick=null,bd=1e18;
    for(let i=0;i<hulks.length;i++){
      const h=hulks[i];
      if(!h||h.b||!h.kind||h.team==null||ally(h.team,team))continue;
      const dx=h.x-t.x,dy=h.y-t.y,d2=dx*dx+dy*dy;
      if(d2<=rr2&&d2<bd){bd=d2;pick=h;}
    }
    if(!pick)return false;
    T.credits-=cost;stSp(T,cost);
    t.ab2CdMs=teCdScale(T,tr.towCdMs||25000);
    if(typeof hulkGone==='function')hulkGone(pick.k,false);
    _teSpawnAtTown(team,t,pick.kind,{fallback:'tank',x:pick.x,y:pick.y,hpPct:tr.towHpPct||65});
    log(team,t.name+': Tractor Brigade towed & repaired enemy armor!','g',pick.x,pick.y);
    return true;
  }

  // Saudi Arabia Expedite Contract: finish active town upgrade OR repair all town structures
  if(id==='expedite_contract'&&T.fac==='SA'){
    const cost=tr.expediteCost||200;
    if((t.abCdMs|0)>0||T.credits<cost)return false;
    const hasUpg=t.upgTarget>0;
    let hasDmg=!!t.damaged;
    if(!hasDmg&&G.civ)for(let i=0;i<t.civIdx.length;i++){const c=G.civ[t.civIdx[i]];if(c&&!c.dead&&c.hp<c.max){hasDmg=true;break;}}
    if(!hasUpg&&!hasDmg)return false;
    T.credits-=cost;stSp(T,cost);
    t.abCdMs=teCdScale(T,tr.expediteCdMs||15000);
    if(hasUpg&&typeof teCompleteUpgrade==='function')teCompleteUpgrade(t,T);
    if(G.civ)for(let i=0;i<t.civIdx.length;i++){const c=G.civ[t.civIdx[i]];if(c&&!c.dead)c.hp=c.max;}
    t.damaged=0;t.fixP=0;G.tcapV=(G.tcapV|0)+1;
    log(team,t.name+': Expedite Contract completed!','g',t.x,t.y);
    return true;
  }

  return false;
}

function teZoneTick(stMs){
  if(!G||!G.tcap)return;
  const st=stMs/1000;
  // Tick & expire Scorched Earth mud slow zones
  if(G.teMudZones&&G.teMudZones.length){
    for(let i=G.teMudZones.length-1;i>=0;i--){
      G.teMudZones[i].ms-=stMs;
      if(G.teMudZones[i].ms<=0)G.teMudZones.splice(i,1);
    }
  }
  const N=G.teams.length,nb=[];
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    if(t.owner<0||t.nodeType!=='town')continue;
    const T=G.teams[t.owner];if(!T||T.out||T.reb)continue;

    // Eurasian Pact Tier 3 Mobilization Depot: periodic free auto-garrisoning militia
    if(t.stronghold==='mobilization_depot'){
      const eCfg=ECON_TERR.blocs.EUR;
      t.milMs=(t.milMs|0)+stMs;
      if(t.milMs>=((eCfg&&eCfg.militiaIntervalMs)||45000)){
        t.milMs=0;
        const alive=(t.milIds||[]).filter(id=>{const e=G.byId.get(id);return e&&!e.dead;});
        t.milIds=alive;
        if(alive.length<((eCfg&&eCfg.maxMilitia)||3)){
          const u=_teSpawnAtTown(t.owner,t,'inf',{popFree:true,dx:18,dy:-18});
          if(u){
            alive.push(u.id);
            if(G.civ&&typeof enterGarrison==='function'){
              for(let ci=0;ci<t.civIdx.length;ci++){
                const c=G.civ[t.civIdx[ci]];
                if(c&&!c.dead&&(!c.g||(c.g.team===t.owner&&c.occ.length<c.cap))){enterGarrison(u,c);break;}
              }
            }
          }
        }
      }
    }

    if(t.townTier<2)continue;
    const fac=T.fac,tr=teTraitOf(fac)||{};
    const scanR=fac==='UA'?600:380;
    const nn=G.hash?nearbyN(t.x,t.y,scanR,nb):G.ents.length,arr=G.hash?nb:G.ents;
    let dwTgt=null,dwBd=1e18,ilTgt=null,ilBd=1e18,uaSawFoe=false;
    for(let ei=0;ei<nn;ei++){
      const e=arr[ei];if(!e||e.dead||e.isB||e.inTun||!e.s||e.s.dom!=='ground')continue;
      const dx=e.x-t.x,dy=e.y-t.y,d2=dx*dx+dy*dy;
      const isAlly=ally(e.team,t.owner);
      if(isAlly){
        // North Korea Tier 3 immune to EW jamming
        if(fac==='KP'&&t.townTier>=3&&d2<=280*280)e.jamSlow=0;
        // United States Tier 3 Super-FOB heals friendly infantry (14 HP/s)
        if(fac==='US'&&t.townTier>=3&&isInf(e.s)&&d2<=((tr.healRadius||280)*(tr.healRadius||280))&&e.hp<e.max){
          e.hp=Math.min(e.max,e.hp+(tr.healHpPerSec||14)*st);
        }
        // India Tier 2+ Jugaad free field-repairs (10 HP/s)
        if(fac==='IN'&&d2<=((tr.repairRadius||260)*(tr.repairRadius||260))&&e.hp<e.max){
          e.hp=Math.min(e.max,e.hp+(tr.repairHpPerSec||10)*st);
        }
      }else{
        if(d2<=600*600)uaSawFoe=true;
        // WST Stronghold & OB Watch & IL Sentry passive stealth reveal
        if(t.stronghold==='isr_cram_fob'&&d2<=380*380)e.detT=Math.max(e.detT||0,G.t+1.5);
        if(fac==='OB'&&d2<=((tr.detectRadius||360)*(tr.detectRadius||360)))e.detT=Math.max(e.detT||0,G.t+1.5);
        if(fac==='IL'&&d2<=((tr.sentryRadius||320)*(tr.sentryRadius||320))){
          e.detT=Math.max(e.detT||0,G.t+1.5);
          if(d2<ilBd){ilBd=d2;ilTgt=e;}
        }
        // Ansarallah Chokepoint Toll ambush target
        if(fac==='DW'&&isVeh(e.s)&&d2<=((tr.ambushRange||260)*(tr.ambushRange||260))&&d2<dwBd){dwBd=d2;dwTgt=e;}
        // North Korea loudspeakers rattle enemy infantry
        if(fac==='KP'&&t.townTier>=3&&isInf(e.s)&&d2<=((tr.auraRadius||280)*(tr.auraRadius||280))){
          e.fear=Math.min(1,(e.fear||0)+(tr.enemyFearPerSec||0.12)*st);
        }
      }
    }
    if(fac==='DW'&&dwTgt&&(t.ambushCdMs|0)<=0){
      t.ambushCdMs=teCdScale(T,tr.ambushCdMs||7000);
      applyDmg(dwTgt,tr.ambushDmg||75,'at',t.owner,null,0);
      teEmit('AMBUSH_SHOT',t,t.owner,0,'toll');
    }
    if(fac==='IL'&&ilTgt&&(t.sentryCdMs|0)<=0){
      t.sentryCdMs=teCdScale(T,tr.sentryCdMs||1800);
      applyDmg(ilTgt,tr.sentryDmg||16,'gun',t.owner,null,0);
      teEmit('AMBUSH_SHOT',t,t.owner,0,'sentry');
    }
    if(fac==='UA'){
      if(uaSawFoe&&(t.fpvCdMs|0)<=0){
        t.fpvCdMs=teCdScale(T,tr.autoFpvCdMs||35000);
        _teSpawnAtTown(t.owner,t,'drone',{fallback:'inf',dx:14,dy:-14});
      }
    }
  }
  void N;
}

function teTraitUiSpec(t,T){
  if(!t||!T||t.nodeType!=='town')return null;
  const bloc=teBlocOf(T.fac),bCfg=ECON_TERR.blocs[bloc]||{},tr=teTraitOf(T.fac)||{};
  const actions=[];
  const pushAct=(op,id,label,cost,cdMs,minTier,desc)=>{
    if((t.townTier||1)<minTier)return;
    const cdSec=Math.ceil((cdMs||0)/1000);
    actions.push({op,id,label,cost:cost|0,cdSec,ready:cdSec<=0&&T.credits>=(cost|0),desc:desc||''});
  };
  if(t.owner===T.id){
    if(t.stronghold==='tunnel_citadel'){
      pushAct('redeploy','tunnel_redeploy','Tunnel Redeploy',0,t.redeployCdMs,3,'Move garrisoned infantry between intact buildings in this town.');
      pushAct('ability','scorched_withdrawal','Scorched Withdrawal',0,0,3,'Blast capture ring for 320 dmg, gain $100, and drop town to neutral Tier 2.');
    }else if(t.stronghold==='mobilization_depot'){
      pushAct('ability','mobilize_armor','Call Armor Column',bCfg.armorCallCost||650,t.abCdMs,3,'Dispatch core armor from the town road edge.');
    }
    if(tr.active)pushAct('ability',tr.active.id,tr.active.label,tr.active.cost||0,(tr.active.id==='sewer_exit'||tr.active.id==='scorched_earth'||tr.active.id==='qanat_queue'||tr.active.id==='contractor_drop'||tr.active.id==='garage_fpv'||tr.active.id==='expedite_contract')?t.abCdMs:0,tr.active.minTier||1,tr.active.desc||'');
    if(tr.active2)pushAct('ability',tr.active2.id,tr.active2.label,tr.active2.cost||0,t.ab2CdMs,tr.active2.minTier||2,tr.active2.desc||'');
  }
  return {
    blocName:bCfg.name||'Stronghold',
    blocDesc:bCfg.desc||'',
    traitName:tr.name||'Sector Doctrine',
    traitDesc:tr.desc||'',
    actions
  };
}

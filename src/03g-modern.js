/* ---------- modern war, simulation side (data in 01c-modern.js) ----------
   Cyber Attack and EMP Strike are normal general powers (host-authoritative, order 'pow'). They only set timers that
   already exist and are already saved/synced: building e.dis (offline until), unit e.stun, power plant o.sab.
   GPS jamming extends the EW truck (G.aur.jam): guided shots at anything near an enemy jammer can drift off target. */
function mwFw(team){const T=G.teams[team];return T&&T.upg&&T.upg.fw?MW.FW_K:1;}
function mwPower(team,key,x,y,P,L,M){const T=G.teams[team],en=e=>!e.dead&&e.team>=0&&!ally(e.team,team);
  if(key==='hack'){let best=null,bd=P.r;
    for(const e of G.ents){if(!e.isB||!en(e)||e.built<1||!MW.HACKABLE.includes(e.kind))continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;best=e;}}
    let plant=null;for(const o of G.oil||[]){if(!o.pw||o.dead||o.owner<0||ally(o.owner,team))continue;const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;plant=o;best=null;}}
    if(!best&&!plant){log(team,'Nothing to hack there: aim near an enemy radio tower, Strike Center, SAM site, Defense Gun, Generator or power plant.','w');return false;}
    const vt=best?best.team:plant.owner,dur=Math.round(MW.HACK_T*M*mwFw(vt)),tx=best?best.x:plant.x,ty=best?best.y:plant.y,nm=best?(bstats(G.teams[vt].fac,best.kind).name||best.kind):'power plant';
    koSet(best||plant,dur,'hack');G.teams[vt].mwHit=1;
    FXE('cyb',[tx|0,ty|0,dur,vt,best?best.id:-1]);
    if(best&&(best.kind==='radio'||best.kind==='uplink'))FXE('mmst',[vt,dur]);
    log(team,`Cyber attack: enemy ${nm} is offline for ${dur} seconds.`,'g');
    log(vt,`CYBER ATTACK! Our ${nm} was hacked and is offline for ${dur} seconds.${G.teams[vt].upg&&G.teams[vt].upg.fw?'':' Research Hardened Firewall to halve it.'}`,'bad');
    pubNews('pow',team,vt,'Cyber Attack');return true;}
  if(key==='emp'){const R=P.r;FXE('emp',[x|0,y|0,R|0]);
    for(const O of G.teams)if(O.id!==team&&!ally(O.id,team)&&G.ents.some(e=>e.team===O.id&&!e.dead&&Math.hypot(e.x-x,e.y-y)<R+250))log(O.id,'Warning: electromagnetic pulse incoming!','w');
    G.timers.push({t:1.4,fn:()=>{let n=0;for(const e of G.ents){if(!en(e)||Math.hypot(e.x-x,e.y-y)>R)continue;const k=mwFw(e.team);G.teams[e.team].mwHit=1;
      if(e.isB){if(MW.EMPB.includes(e.kind)&&e.built>=1){koSet(e,MW.EMP_T.bld*M*k,'emp');n++;}}
      else if(e.s.dom==='air'){koSet(e,MW.EMP_T.air*M*k,'emp');n++;}
      else if(isVeh(e.s)||e.s.dom==='naval'){koSet(e,MW.EMP_T.veh*M*k,'emp');n++;}}
      log(team,`EMP Strike: ${n} enemy vehicles, aircraft and electronics knocked out.`,'g');pubNews('pow',team,-1,'EMP Strike');}});return true;}
  return false;}
// GPS jamming: a guided shot (missile, ATGM, guided bomb) at anything inside an enemy EW truck's bubble may drift off target
function mwJam(p,t){if(!G.aur||!G.aur.jam.length||!(p.wpn==='missile'||p.wpn==='at'||p.wpn==='bomb')||!auraProtect(t,'jam'))return;
  if(simRand()>=MW.JAM_MISS)return;const a=simRand()*6.283,d=MW.JAM_D[0]+simRand()*(MW.JAM_D[1]-MW.JAM_D[0]);p.tx+=Math.cos(a)*d;p.ty+=Math.sin(a)*d;p.jm=1;
  if(G.t-(t.jmT||-9)>3){t.jmT=G.t;FXE('txt',[p.x|0,p.y|0,'JAMMED',p.team,t.team]);}}
// AI: buys these only after its core powers, then uses them sensibly (hack a SAM/turret/radio near its army, EMP a vehicle cluster)
function aiModern(id,T,mine,en){if(G.t<180)return;
  if(T.rank-T.spent>0&&T.pw.nat&&T.pw.barrage&&T.pw.recon&&T.ai.d>=1){if(!T.pw.hack)buyPower(id,'hack');else if(!T.pw.emp)buyPower(id,'emp');}
  if(!T.upg.fw&&!T.rq.hq&&done(id,'hq')&&T.credits>=UPG.fw.cost+600&&T.mwHit)startResearch(id,'fw');
  if(!T.upg.pierce&&!T.rq.hq&&done(id,'hq')&&T.credits>=UPG.pierce.cost+500&&T._baffHit)startResearch(id,'pierce');
  if(T.ai.d>=1&&T.credits>=950&&T.ai.t%5===2){const tk=mine.find(e=>!e.dead&&!e.isB&&e.kind==='tank'&&!e.mod&&!(e.s&&/Technical/i.test(e.s.name||'')));if(tk)buyTankMod(id,[tk.id],1+(T.ai.t%3));}
  const army=mine.filter(e=>!e.isB&&e.s.dom==='ground'&&!e.s.noAttack);if(army.length<4)return;
  if(T.ai.d>=1&&T.ai.t%4===0){for(const u of mine)if(!u.dead&&!u.isB&&u.kind==='ew'&&!(u.jamT>G.t)){let n=0;for(const e of G.ents)if(!e.dead&&!e.isB&&e.team>=0&&!ally(e.team,id)&&isVeh(e.s)&&(e.x-u.x)**2+(e.y-u.y)**2<=270*270)n++;if(n>=2){doEwJam(u);break;}}}
  if(T.ai.d>=1&&T.ai.t%6===4){for(const u of mine)if(!u.dead&&!u.isB&&u.kind==='arty'&&!(u.wpT>G.t)){const tg=u.target&&!u.target.dead?u.target:null;if(tg&&Math.hypot(tg.x-u.x,tg.y-u.y)<=rngOf(u)*1.2){doWpShell(id,[u.id],tg.x,tg.y);break;}}}
  if(T.ai.d>=1&&T.ai.t%4===2){for(const u of mine)if(!u.dead&&!u.isB&&u.kind==='heli'&&!u.landed&&!(u.swarmT>G.t)){const tg=u.target&&!u.target.dead?u.target:G.ents.find(e=>!e.dead&&!ally(e.team,id)&&e.team>=0&&seenBy(id,e)&&Math.hypot(e.x-u.x,e.y-u.y)<=460);if(tg&&Math.hypot(tg.x-u.x,tg.y-u.y)<=520){doRocketSwarm(id,[u.id],tg.x,tg.y);break;}}}
  if(G.t<240)return;
  if(T.pw.hack&&T.pw.hack.cd<=0&&T.ai.t%5===1){let tg=null,bd2=490000;const E=G.ents;for(let bi=0;bi<E.length;bi++){const e=E[bi];if(!e.isB||e.dead||ally(e.team,id)||e.team<0||e.built<1||!MW.HACKABLE.includes(e.kind)||!seenBy(id,e))continue;let md2=1e18,cnt=0;for(let ai=0;ai<mine.length&&cnt<6;ai++){const u=mine[ai];if(u.isB)continue;cnt++;const dx=u.x-e.x,dy=u.y-e.y,d2=dx*dx+dy*dy;if(d2<md2)md2=d2;}if(md2<bd2){bd2=md2;tg=e;}}if(tg)usePower(id,'hack',tg.x,tg.y);}
  if(T.pw.emp&&T.pw.emp.cd<=0&&T.ai.t%5===3){const V=aiModern._v||(aiModern._v=[]),E=G.ents;let vn=0;for(let i=0;i<E.length;i++){const e=E[i];if(!e.dead&&!e.isB&&e.team>=0&&!ally(e.team,id)&&isVeh(e.s)&&seenBy(id,e))V[vn++]=e;}
    let best=null,bn=4;const lim=Math.min(24,vn),R2=190*190;for(let i=0;i<lim;i++){const v=V[i];let n=0;for(let j=0;j<vn;j++){const w=V[j],dx=w.x-v.x,dy=w.y-v.y;if(dx*dx+dy*dy<R2)n++;}if(n>bn){bn=n;best=v;}}V.length=0;if(best)usePower(id,'emp',best.x,best.y);}}
/* ---- signature unit hooks (lane L1; data rows in 01d-signatures.js) ---- */
const _SM_N=[];
{const _sm=specialMult;specialMult=function(e,wpn,src){let m=_sm(e,wpn,src);
  if(src&&src.s&&src.s.tunAmb&&src.ambT>G.t)m*=SIG.tunAmbK;                       // RS Kornet team: first shots out of a tunnel hit double
  const s=e.s;if(!e.isB&&s){
    if(s.aps&&wpn==='at'&&!(src&&src.s&&src.s.dom==='air')&&G.t>=(e.apsT||0)){e.apsT=G.t+s.aps;m*=.05;FXE('boom',[e.x|0,e.y|0,8,0]);}   // APS soaks one anti-tank hit per 8 s
    else if(e.mod===2&&(wpn==='at'||wpn==='missile')&&G.t>=(e.apsT||0)){e.apsT=G.t+10;m*=.15;FXE('boom',[e.x|0,e.y|0,8,0]);FXE('txt',[e.x|0,e.y|0,'APS',e.team,-2]);}
    if(s.mass){let n=0;const rr=SIG.massR+1e-6,rr2=rr*rr,sn=nearbyN(e.x,e.y,SIG.massR,_SM_N);for(let si=0;si<sn;si++){const v=_SM_N[si];if(v!==e&&!v.dead&&!v.isB&&v.team===e.team&&v.s&&v.s.mass){const dx=v.x-e.x,dy=v.y-e.y;if(dx*dx+dy*dy<rr2&&++n>=SIG.massN)break;}}if(n>=SIG.massN)m*=SIG.massK;}}
  return m;};}

/* ---- Drone Link Counterplay (Phase 3): comms loss + EW jamming degrade drones/UAVs/FPVs ---- */
const DRONE_LINK_MAX=12,_DLK1={spd:1,rof:1,vis:1},_DLK_OUT={spd:1,rof:1,vis:1};
function isDroneUnit(u){return !!u&&!u.isB&&(u.kind==='drone'||u.kind==='uav'||u.kind==='tb2'||u.kind==='fpvt'||!!(u.s&&u.s.uav));}
function hasDroneComms(team){const T=G&&G.teams&&G.teams[team];if(!T||T.out||(G.battle&&T.blk))return false;
  if(G._commsT!==G.upN){G._commsT=G.upN;let bm=0,bs=0;vsLists();const B=G.vsB,tNow=G.t;
    for(let i=0;i<B.length;i++){const b=B[i];if(b.dead||b.built<1||b.dis>tNow)continue;
      const bit=1<<b.team,k=b.kind;if(k==='hq'||k==='factory'||k==='radio')bm|=bit;if(k==='factory'||k==='airfield'||k==='radio')bs|=bit;}
    G._commsM=bm;G._commsS=bs;}
  return !!(((T.F&&T.F.noAir?G._commsM:G._commsS)>>team)&1);}
function ewJamming(u){if(!u||!G||!G.aur||!G.aur.jam||!G.aur.jam.length)return null;
  for(const a of G.aur.jam){if(ally(a.team,u.team))continue;const dx=a.x-u.x,dy=a.y-u.y;if(dx*dx+dy*dy<=a.r*a.r)return a;}return null;}
function droneLinkK(u){if(!u||!(u.dlk>0)||!isDroneUnit(u))return _DLK1;
  const k=Math.max(0,Math.min(1,u.dlk/DRONE_LINK_MAX));_DLK_OUT.spd=1-.4*k;_DLK_OUT.rof=1+.6*k;_DLK_OUT.vis=1-.45*k;return _DLK_OUT;}
function updDroneLink(u,dt){if(!u||u.dead||u.inTun||(u._dr===false)||(u._dr===undefined&&!isDroneUnit(u)))return false;
  const ew=ewJamming(u),comms=(u._carr&&G.byId.get(u._carr)&&!G.byId.get(u._carr).dead)||hasDroneComms(u.team);
  if(ew||!comms){u.jammed=ew?2:1;u.dlk=Math.min(DRONE_LINK_MAX,(u.dlk||0)+dt*(ew?2.2:1));
    if(ew){
      if(u.s&&u.s.dom==='air'){u.x=Math.max(10,Math.min(MAPW-10,u.x+simRnd(-55,55)*dt));u.y=Math.max(10,Math.min(MAPH-10,u.y+simRnd(-55,55)*dt));const j=simRnd(-1.8,1.8)*dt;if(u.hd!=null)u.hd+=j;u.ang=(u.ang||0)+j;}
      if(u.kind==='drone'){applyDmg(u,22*dt,'flak',ew.team,null);if(u.dead)return true;}
    }
    if(G.t>=(u.djT||0)){u.djT=G.t+.45;FXE('dj',[u.x|0,u.y|0,u.id,ew?1:0,Math.round(u.dlk/DRONE_LINK_MAX*100)]);}
    if(u.dlk>=DRONE_LINK_MAX){
      if(u.kind==='fpvt'){u.cd=Math.max(u.cd||0,.5);return false;}
      FXE('txt',[u.x|0,u.y|0,ew?'JAMMED DOWN':'LINK LOST',u.team,ew?ew.team:-1]);kill(u,ew?ew.team:null,null);return true;
    }
  }else{u.jammed=0;if((u.dlk||0)>0)u.dlk=Math.max(0,u.dlk-dt*2.5);}
  return false;}

/* ---- AI buys the signature units on purpose (L1/polishD; pure sim state, no RNG) ---- */
const AI_SIG=[['krb','factory',2,10],['tb2','factory',2,8],['uav','factory',1,8],['fpvt','barracks',3,6]];
function aiSigWant(T,id,cat,armyN){const o=[];for(const [k,c,mx,ma] of AI_SIG){if(c!==cat||armyN<ma||!allUnits(T.fac).includes(k))continue;if(SIGU[k]&&T.rank<SPEC_RANK)continue;if(unitCount(id,k)>=mx)continue;o.push(k,k,k);}return o;}

/* ---- Active Microwave Disruption on EW Trucks (03g-modern.js, called from ewTick) ---- */
const MW_B={'turret':1,'sam':1,'coast':1,'garrison':1,'bunker':1,'uplink':1,'factory':1,'barracks':1,'airfield':1,'gen':1,'radio':1};
function mwActiveTick(dt){if(!G||G.t<(G._mwT||0))return;G._mwT=G.t+0.5;
  const E=G.ents;for(let ei=0;ei<E.length;ei++){const u=E[ei];if(u.dead||u.isB||u.kind!=='ew'||u.inTun||u.stun>G.t||u.dis>G.t)continue;
    const rng=(u.s&&u.s.mwRng)||250;let tg=null;
    if(u.order&&u.order.type==='mw'&&u.order.target&&!u.order.target.dead&&u.order.target.isB&&!ally(u.order.target.team,u.team)){const mt=u.order.target,mr=rng+(mt.r||18),dx=mt.x-u.x,dy=mt.y-u.y;if(dx*dx+dy*dy<=mr*mr)tg=mt;}
    if(!tg&&!((u.v||0)>10)){let bd=1e18;const nn=nearbyN(u.x,u.y,rng+50,_AI_N);for(let i=0;i<nn;i++){const b=_AI_N[i];if(!b.isB||b.dead||b.team<0||ally(b.team,u.team)||!MW_B[b.kind]||(b.built<1))continue;
      const dx=b.x-u.x,dy=b.y-u.y,d=Math.sqrt(dx*dx+dy*dy)-(b.r||18);if(d<=rng&&d<bd){bd=d;tg=b;}}}
    if(!tg)continue;
    if(tg.kind==='uplink'){if(G.t-(tg._mwAt||-9)>1.2)tg._mwU=0;tg._mwAt=G.t;tg._mwU=(tg._mwU||0)+0.5;if(tg._mwU>=1.0)koSet(tg,3.0,'emp');}
    else koSet(tg,3.0,'emp');
    if(tg.kind==='garrison'&&tg.civ&&tg.civ.occ&&tg.civ.occ.length){
      tg._mwT=(tg._mwT||0)+0.5;
      if(tg._mwT>=2.5){tg._mwT=0;const vt=tg.team,bx=tg.x|0,by=tg.y|0,out=leaveGarrison(tg.civ);
        for(const s of out){s.hp=Math.max(1,s.hp*0.82);s.fear=(s.fear||0)+0.45;}
        FXE('txt',[bx,by,'MICROWAVE FLUSH!',u.team,vt]);
        log(u.team,'EW microwave beam flushed enemy garrison!','g',bx,by);
        if(vt>=0)log(vt,'Enemy EW microwave beam forced our garrison to evacuate!','bad',bx,by);}
    }else if(tg.kind==='bunker'&&tg.gar&&tg.gar.length){
      tg._mwT=(tg._mwT||0)+0.5;
      if(tg._mwT>=2.5){tg._mwT=0;const vt=tg.team,bx=tg.x|0,by=tg.y|0,out=unloadBunker(tg);
        for(const s of out){s.hp=Math.max(1,s.hp*0.82);s.fear=(s.fear||0)+0.45;}
        FXE('txt',[bx,by,'MICROWAVE FLUSH!',u.team,vt]);
        log(u.team,'EW microwave beam flushed enemy bunker!','g',bx,by);
        if(vt>=0)log(vt,'Enemy EW microwave beam forced our bunker to evacuate!','bad',bx,by);}
    }
    FXE('mw',[u.x|0,u.y|0,tg.x|0,tg.y|0]);}}


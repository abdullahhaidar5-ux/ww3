/* ---------- Spies & decoys (Abdullah 2026-11-05 18:55; orch/reports/politics-intel.md) ----------
   The Infiltrator (BASE.spy) steals money or research from an enemy Command Center, or sabotages a Strike Center or power plant;
   decoy vehicles (dtank/dsam/darty) look real until enemy troops get close. World opinion, refugees, the radio station, leaflets and
   local militias were Conquest systems and went with it (Abdullah 2026-11-13 20:18). "Knocked out for a while" = the building's `dis`
   (o.sab on power plants); deception = decoys here + EW spoofs in 03-sim.
   Host-authoritative and deterministic: no Math.random, fixed update order, constants in POL (01-data). Unit fields sj/spCd/exp ride in the checkpoint. */
/* ---- spies & sabotage ---- */
const SPY_KINDS={steal:['hq'],upg:['hq','barracks','factory','airfield','uplink'],sab:['uplink'],cap:['gen','barracks','factory','airfield','shipyard','depot','econ','turret','sam','coast','uplink'],hijack:true};
// where a spy has to go for a job; null when the target is gone / no longer an enemy
function polJobTarget(j,team){
  if(j.fi>=0&&j.k==='sab'){const o=G.oil[j.fi|0];return o&&o.pw&&!o.dead&&o.owner>=0&&!ally(o.owner,team)?{x:o.x,y:o.y,r:30,o,vt:o.owner}:null;}
  if(j.k==='hijack'){const u=G.byId.get(j.tid);if(!u||u.dead||u.isB||ally(u.team,team)||u.team<0||G.teams[u.team].reb)return null;
    if(!(u.s&&(isVeh(u.s)&&!u.s.fake||u.kind==='carrier'||u.kind==='ship')))return null;
    return{x:u.x,y:u.y,r:(u.s?u.s.r:16)+(u.s&&u.s.dom==='naval'?74:16),u,vt:u.team};}
  const b=G.byId.get(j.tid);if(!b||b.dead||!b.isB||ally(b.team,team)||b.team<0||G.teams[b.team].reb||!Array.isArray(SPY_KINDS[j.k])||!SPY_KINDS[j.k].includes(b.kind)||b.built<1)return null;
  return{x:b.x,y:b.y,r:(b.size||40)/2,b,vt:b.team};}
function polSpyCmd(team,a){const T=G.teams[team];if(!T||T.out||T.reb)return;
  const k=a.k==='sabo'?'sab':a.k;if(!['steal','upg','sab','cap','hijack'].includes(k))return;
  const j={k,tid:a.tid|0,fi:a.k==='sabo'?(a.fi|0):-1};
  if(!polJobTarget(j,team))return;let n=0;
  for(const id of a.ids||[]){const u=G.byId.get(id);if(!u||u.dead||u.team!==team||u.kind!=='spy')continue;
    if(G.t<(u.spCd||0)){if(!T.ai)log(team,'Our agent is still lying low after the last job.','w');continue;}
    if(u.sj&&u.sj.tid){const oldB=G.byId.get(u.sj.tid);if(oldB&&oldB.cap&&oldB.cap.u===u.id)oldB.cap=null;if(oldB&&!oldB.isB)oldB.capP=0;}
    u.capP=0;u.sj=Object.assign({},j);u.sjMv=0;n++;}
  if(n&&!T.ai)log(team,k==='cap'?'Agent moving to capture enemy structure (6 s channel).':k==='hijack'?'Agent moving to hijack enemy craft (2.5 s channel).':'Agent on the way. It stays disguised until it acts - keep it away from enemy infantry.','');}
function polSpyAct(u,j,tg){const team=u.team,T=G.teams[team],V=G.teams[tg.vt];if(!V)return;const bx=u.x|0,by=u.y|0;let done=false,msgV='';
  if(j.k==='steal'){const amt=Math.min(Math.round(POL.SPY_STEAL_MAX*(G.bs||1)),Math.floor(V.credits*POL.SPY_STEAL));
    if(amt<80){log(team,'The enemy vault is nearly empty - nothing worth stealing yet.','w');u.spCd=G.t+10;return;}
    V.credits-=amt;T.credits+=amt;done=true;log(team,`Our agent emptied part of the enemy treasury: +$${amt}.`,'g');msgV=`An enemy agent robbed our treasury: -$${amt}!`;}
  else if(j.k==='upg'){const c=Object.keys(V.upg||{}).filter(k=>V.upg[k]&&!T.upg[k]&&UPG[k]).sort((p,q)=>UPG[q].cost-UPG[p].cost||(p<q?-1:1));
    if(!c.length){log(team,'No technology here that we do not already have.','w');u.spCd=G.t+10;return;}
    const k=c[0];T.upg[k]=true;upgReset(T);done=true;const nm=(typeof upgName==='function'&&upgName(V.fac,k))||UPG[k].name||'research';log(team,`Our agent stole the plans for ${nm}!`,'g');msgV=`An enemy agent copied our ${nm} research!`;}
  else if(j.k==='sab'){if(tg.o){koSet(tg.o,POL.SPY_SAB_T,'sabotage');done=true;log(team,`Sabotage! The enemy power plant is down for ${POL.SPY_SAB_T} s.`,'g');msgV='Sabotage! One of our power plants is knocked out for a while.';}
    else{koSet(tg.b,POL.SPY_SAB_T,'sabotage');done=true;log(team,`Sabotage! The enemy Strike Center is knocked out for ${POL.SPY_SAB_T} s.`,'g');msgV=`Sabotage! Our ${bstats(V.fac,tg.b.kind).name} is knocked out for a while.`;}}
  else if(j.k==='cap'){const b=tg.b;if(b&&!b.dead&&!ally(b.team,team)){qRefund(b);const prevFac=b.ofac||V.fac;b.ofac=(prevFac!==T.fac)?prevFac:null;b.team=team;b.cap=null;b.rally=null;b.sell=0;b.rep=0;b.q=[];
    const ns=bstats(b.ofac||T.fac,b.kind);if(ns)b.s=ns;G.bdirty=true;if(b.kind==='uplink')T.charge=Math.max(T.charge,(T.sup?T.sup.charge:360)*.25);
    done=true;log(team,`Captured enemy ${bstats(prevFac,b.kind).name}!`,'g',b.x,b.y);msgV=`Our ${bstats(prevFac,b.kind).name} was captured!`;
    FXE('halo',[b.x|0,b.y|0,58,0x74d08f]);FXE('txt',[b.x|0,b.y|0,'CAPTURED!',team,tg.vt]);
    if(typeof aiTaunt==='function')aiTaunt(V,team,'cap',b.x,b.y);if((T.fac==='IR'||T.fac==='CN')&&!T.revEng){T.revEng=1;log(team,'Reverse Engineering unlocked: +8% combat bonus for the match!','g');}}}
  else if(j.k==='hijack'){const v=tg.u;if(v&&!v.dead&&!ally(v.team,team)){const prevFac=v.ofac||V.fac;v.ofac=(prevFac!==T.fac)?prevFac:null;v.team=team;v.order=null;v.target=null;v.sq=null;v.capP=0;v.aband=0;v.hijackT=G.t;
    if(T.fac==='UA'){v.hp=v.max;v.rank=Math.max(v.rank||0,1);}if((T.fac==='IR'||T.fac==='CN')&&!T.revEng){T.revEng=1;log(team,'Reverse Engineering unlocked: +8% combat bonus for the match!','g');}
    done=true;const nm=v.s?v.s.name:v.kind;log(team,v.kind==='carrier'?`Aircraft Carrier seized: ${nm}!`:`Hijacked enemy ${nm}!`,'g',v.x,v.y);msgV=`Enemy infiltrator hijacked our ${nm}!`;
    FXE('halo',[v.x|0,v.y|0,46,0xf2c94c]);FXE('txt',[v.x|0,v.y|0,v.kind==='carrier'?'CARRIER SEIZED!':'HIJACKED!',team,tg.vt]);
    if(typeof aiTaunt==='function')aiTaunt(V,team,'hijack',v.x,v.y);}}
  if(done){u.spCd=G.t+POL.SPY_CD;u.detT=G.t+POL.SPY_EXPOSE;u.capP=0;if(msgV&&!V.reb)log(tg.vt,msgV,'bad',bx,by);FXE('tping',[tg.vt,bx,by,2]);FXE('txt',[bx,by,'AGENT',team,tg.vt]);}}
const _POL_NB=[];
function polSpies(){
  let hasSpy=false,hasCap=false;const E=G.ents,en=E.length;
  for(let i=0;i<en;i++){const e=E[i];if(e.dead)continue;if(e.kind==='spy')hasSpy=true;if(e.isB&&e.cap){hasCap=true;const sp=G.byId.get(e.cap.u);if(!sp||sp.dead||!sp.sj||sp.sj.k!=='cap'||sp.sj.tid!==e.id)e.cap=null;}else if(!e.isB&&e.capP>0){hasCap=true;let ok=false;for(let j=0;j<en;j++){const s=E[j];if(!s.dead&&s.kind==='spy'&&s.sj&&s.sj.k==='hijack'&&s.sj.tid===e.id){ok=true;break;}}if(!ok)e.capP=0;}}
  if(!hasSpy)return;
  for(let ui=0;ui<en;ui++){const u=E[ui];if(u.dead||u.kind!=='spy')continue;
    let seenBy=-1;const nn=G.hash?nearbyN(u.x,u.y,POL.SPY_SPOT+20,_POL_NB):en,arr=G.hash?_POL_NB:E;
    for(let ei=0;ei<nn;ei++){const e=arr[ei];if(e.dead||e.isB||e.team===u.team||ally(e.team,u.team)||e.team===G.reb||!e.s||e.s.noAttack||e.s.dom!=='ground'||e.inTun)continue;
      if(u.sj&&u.sj.k==='hijack'&&u.sj.tid===e.id)continue;
      const R=isInf(e.s)?POL.SPY_SPOT:POL.SPY_SPOT*.5,dx=e.x-u.x,dy=e.y-u.y;if(Math.abs(dx)>R||Math.abs(dy)>R)continue;if(dx*dx+dy*dy<=R*R){seenBy=e.team;break;}}
    if(seenBy>=0){u.detT=Math.max(u.detT||0,G.t+3);if(G.t>=(u.spSeen||0)){u.spSeen=G.t+20;log(seenBy,'Enemy spy spotted - shoot it!','w');log(u.team,'Our agent has been spotted!','bad');FXE('tping',[seenBy,u.x|0,u.y|0,1]);}}
    if(u.sj){if(u.sjOx!=null&&u.order&&(u.order.x!==u.sjOx||u.order.y!==u.sjOy)){const old=G.byId.get(u.sj.tid);if(old&&old.cap&&old.cap.u===u.id)old.cap=null;if(old&&!old.isB)old.capP=0;u.sj=null;u.sjOx=null;u.capP=0;continue;}
      const tg=polJobTarget(u.sj,u.team);if(!tg){if(u.sj.tid){const old=G.byId.get(u.sj.tid);if(old&&old.cap&&old.cap.u===u.id)old.cap=null;}u.sj=null;u.capP=0;continue;}
      const dx=tg.x-u.x,dy=tg.y-u.y,lim=tg.r+POL.SPY_ACT;
      if(dx*dx+dy*dy<=lim*lim){const j=u.sj;
        if(j.k==='cap'||j.k==='hijack'){u.order=null;u.path=null;u.v=0;const dur=j.k==='cap'?(POL.SPY_CAP_T||6):(POL.SPY_HIJ_T||2.5);
          j.ch=(j.ch||0)+.5;const p=Math.min(1,j.ch/dur);u.capP=p;
          if(j.k==='cap'&&tg.b){tg.b.cap={team:u.team,p,u:u.id};if(!j.warned){j.warned=1;const V=G.teams[tg.vt];if(V){log(tg.vt,`ALERT: Enemy infiltrator capturing our ${bstats(tg.b.ofac||V.fac,tg.b.kind).name}!`,'bad',tg.b.x,tg.b.y);FXE('tping',[tg.vt,tg.b.x|0,tg.b.y|0,2]);FXE('txt',[tg.b.x|0,tg.b.y|0,'CAPTURING!',u.team,tg.vt]);}}}
          else if(j.k==='hijack'&&tg.u){tg.u.capP=p;if(!j.warned){j.warned=1;log(tg.vt,`ALERT: Enemy infiltrator hijacking our ${tg.u.s?tg.u.s.name:tg.u.kind}!`,'bad',tg.u.x,tg.u.y);FXE('tping',[tg.vt,tg.u.x|0,tg.u.y|0,2]);FXE('txt',[tg.u.x|0,tg.u.y|0,'HIJACKING!',u.team,tg.vt]);}}
          if(j.ch>=dur){u.sj=null;polSpyAct(u,j,tg);}}
        else{u.sj=null;polSpyAct(u,j,tg);}}
      else if(G.t>=(u.sjMv||0)){u.sjMv=G.t+1.5;const dp=(tg.u&&tg.u.s&&tg.u.s.dom==='naval')?(nearestPassXY('ground',tg.x,tg.y)||[tg.x,tg.y]):[tg.x,tg.y];setMove(u,dp[0],dp[1],'move');u.sjOx=u.order?u.order.x:null;u.sjOy=u.order?u.order.y:null;}}}}

/* ---- decoys ---- */
function polDecoys(){const E=G.ents,en=E.length,R=POL.DEC_SPOT,R2=R*R;
  for(let di=0;di<en;di++){const d=E[di];if(d.dead||d.isB||!d.s||!d.s.fake)continue;
    const nn=G.hash?nearbyN(d.x,d.y,R+20,_POL_NB):en,arr=G.hash?_POL_NB:E;
    for(let ei=0;ei<nn;ei++){const e=arr[ei];if(e.dead||e.isB||e===d||ally(e.team,d.team)||e.team===G.reb||!e.s||e.s.fake||e.s.dom==='naval'||e.inTun)continue;
      const dx=e.x-d.x,dy=e.y-d.y;if(Math.abs(dx)>R||Math.abs(dy)>R||dx*dx+dy*dy>R2)continue;
      d.exp=d.exp||[];if(!d.exp.includes(e.team)){d.exp.push(e.team);log(e.team,`Decoy spotted: that ${d.s.name} is a fake (no gun, dies in one hit).`,'g');FXE('tping',[e.team,d.x|0,d.y|0,0]);}}}}
function polKill(e,team){if(!e.s||!e.s.fake||e.isB)return;FXE('txt',[e.x|0,e.y|0,'DECOY',e.team,team==null?-1:team]);
  if(team!=null&&team>=0&&!ally(team,e.team)&&G.teams[team]&&!(e.exp&&e.exp.includes(team)))log(team,`That ${e.s.name} was a decoy!`,'g');}

/* ---- the tick (from simUpdate on the host; does its work twice a second) ---- */
function polTick(dt){G.polA=(G.polA||0)+dt;if(G.polA<.5)return;G.polA=0;
  polSpies();polDecoys();
  for(const T of G.teams)if(T.ai&&!T.reb&&!T.out&&G.t>=(T.aiPolT||0)){T.aiPolT=G.t+6;polAI(T);}}
/* ---- AI: one spy, a few decoys ---- */
function polAI(T){const id=T.id;if(G.t<60)return;
  const hq=G.ents.find(e=>e.isB&&e.kind==='hq'&&e.team===id&&!e.dead);if(!hq)return;
  const mine=G.ents.filter(e=>e.team===id&&!e.dead),enemies=G.teams.filter(O=>O.id!==id&&!O.reb&&!O.out&&!ally(O.id,id));
  // one spy at a time
  const spies=mine.filter(e=>!e.isB&&e.kind==='spy'),inQ=qItems(T,'barracks').some(q=>q.kind==='spy');
  if(!spies.length&&!inQ&&G.t>(T.ai.p===2?160:240)&&T.credits>1300&&enemies.length&&done(id,'barracks'))enqueue(id,'spy');
  for(const u of spies){if(u.sj||G.t<(u.spCd||0))continue;
    let best=null,bd=1e18;for(const O of enemies){const h=G.ents.find(e=>e.isB&&e.kind==='hq'&&e.team===O.id&&!e.dead);if(!h)continue;const d=Math.hypot(h.x-u.x,h.y-u.y);if(d<bd){bd=d;best={O,h};}}
    if(!best)continue;const O=best.O;let job=null;
    if((T.ai.d>=2)&&O.id!=null){const capT=G.ents.find(e=>e.isB&&e.team===O.id&&!e.dead&&e.built>=1&&['factory','gen','econ'].includes(e.kind)&&Math.hypot(e.x-u.x,e.y-u.y)<950);
      if(capT)job={k:'cap',tid:capT.id};
      else{const hijT=G.ents.find(e=>!e.isB&&e.team===O.id&&!e.dead&&!e.inTun&&e.s&&isVeh(e.s)&&!e.s.fake&&!e.s.noAttack&&Math.hypot(e.x-u.x,e.y-u.y)<700);if(hijT)job={k:'hijack',tid:hijT.id};}}
    if(!job&&O.credits>1500)job={k:'steal',tid:best.h.id};
    else if(!job){const o=G.oil.findIndex(q=>q.pw&&!q.dead&&q.owner>=0&&ally(q.owner,O.id)&&!(q.sab>G.t));if(o>=0)job={k:'sab',fi:o};
      else if(Object.keys(O.upg||{}).some(k=>O.upg[k]&&!T.upg[k]&&UPG[k]))job={k:'upg',tid:best.h.id};}
    if(job)polSpyCmd(id,Object.assign({ids:[u.id]},job));}
  // a few decoys travel with the army
  const dec=mine.filter(e=>!e.isB&&e.s&&e.s.fake).length,decQ=qItems(T,'factory').filter(q=>BASE[q.kind]&&BASE[q.kind].fake).length;
  if(G.t>360&&dec+decQ<3&&T.credits>500&&done(id,'factory'))enqueue(id,['dtank','darty','dsam'][(dec+decQ)%3]);}

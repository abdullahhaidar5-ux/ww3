/* ---------- Tactics: digging in + vehicle critical damage (Abdullah, 2026-11-04) ----------
   DIG IN: infantry dig a foxhole in a few seconds (they sit low in it); Construction Vehicles lay sandbag lines and short
   trench segments along a dragged line (costs supplies per segment, takes time). All of them give cover through
   coverAt()/tactic(): foxholes and trenches take about half the damage, sandbags about a third off; vehicles driving over
   them are slowed, tanks crush them, and shells / bombs / missiles destroy them. State: G.dug (list of {id,x,y,a,k,team,hp,max}),
   G.dugN (count), G.dugV (version, bumps on every change). Clients get the list in the team panel (teamMsg 'dg').
   VEHICLE DAMAGE: hits on tanks/IFVs/APCs/trucks can knock out the tracks or wheels (crit bit 1: immobile), jam the turret
   (bit 2: slow traverse, slower fire) or start an engine fire (bit 4: damage over time, slower). Side and rear hits are
   far more likely to do it. The roll is seeded (map seed, unit id, tick) so host and checkpoints agree. Below 20% health
   the crew bails out (existing hulk / re-crew system). Construction Vehicles, and the war factory / HQ yard, fix criticals.
   crit bits ride in the unit snapshot (high bits of the morale field) so every screen shows the same icons. */
const DUGK=['fox','sand','trench','hole','vpos'];  // 'fox' only exists in old saves (the old Dig-in foxholes); 'hole' = a dugout (see below)
const DUG={fox:{hp:150,t:4,r:15,cost:0},hole:{hp:1,t:0,r:0,cost:0},vpos:{hp:1,t:7,r:0,cost:0},sand:{hp:230,t:3,r:14,cost:35},trench:{hp:320,t:5,r:18,cost:70}};
const DUG_MAX=150;
function dugInit(){if(!G.dug){G.dug=[];G.dugN=0;G.dugV=0;G.dugId=1;}}
function dugBump(){G.dugN=G.dug.length;G.dugV=(G.dugV|0)+1;}
// 0 = no cover, 1 = sandbags, 2 = foxhole / trench
function dugCov(x,y){const L=G.dug;if(!L)return 0;let best=0;for(let i=0;i<L.length;i++){const d=L[i];const dx=x-d.x,dy=y-d.y;if(dx>30||dx<-30||dy>30||dy<-30)continue;
  if(d.k==='hole'||d.k==='vpos')continue;if(d.k==='fox'){if(dx*dx+dy*dy<DUG.fox.r*DUG.fox.r)return 2;continue;}
  const ca=d.ca??(d.ca=Math.cos(d.a)),sa=d.sa??(d.sa=Math.sin(d.a)),u=dx*ca+dy*sa,v=-dx*sa+dy*ca;
  if(d.k==='trench'){if(Math.abs(u)<DUG.trench.r+3&&Math.abs(v)<13)return 2;}else if(Math.abs(u)<DUG.sand.r+2&&Math.abs(v)<11)best=1;}return best;}
// how far a soldier sinks into a hole (render only; clients derive it from the synced list)
function holeDrop(e){if(!G.dug||!e.s||!isInf(e.s))return 0;if(MODE==='client'?e.mvC:G.t-(e.mv||-9)<.5)return 0;return dugCov(e.x,e.y)===2?3.2:0;}
function dugAdd(team,k,x,y,a){dugInit();if(G.dug.length>=DUG_MAX){let o=-1;for(let i=0;i<G.dug.length;i++)if(G.dug[i].team===team&&G.dug[i].k!=='hole'&&G.dug[i].k!=='vpos'){o=i;break;}if(o<0)return null;G.dug.splice(o,1);}
  const a0=+a.toFixed(2),d={id:G.dugId++,x:Math.round(x),y:Math.round(y),a:a0,ca:Math.cos(a0),sa:Math.sin(a0),k,team,hp:DUG[k].hp,max:DUG[k].hp};G.dug.push(d);dugBump();return d;}
function dugKill(d){const i=G.dug.indexOf(d);if(i<0)return;G.dug.splice(i,1);dugBump();FXE('boom',[d.x,d.y,9,0]);}
// shells, bombs and missiles tear up fortifications near the blast
function dugBlast(x,y,r,dmg,wpn){const L=G.dug;if(!L||!L.length)return;const K=wpn==='bomb'||wpn==='super'?1.3:wpn==='shell'||wpn==='missile'||wpn==='boom'?1:.7,lim=r+14,lim2=lim*lim;
  for(let i=L.length-1;i>=0;i--){const d=L[i];if(d.k==='hole'||d.k==='vpos')continue;const dx=d.x-x,dy=d.y-y,d2=dx*dx+dy*dy;if(d2>lim2)continue;const dist=Math.sqrt(d2);d.hp-=dmg*K*(1-.5*Math.max(0,dist-8)/lim);if(d.hp<=0){L.splice(i,1);FXE('boom',[d.x,d.y,9,0]);G.dugBd=1;}}
  if(G.dugBd){G.dugBd=0;dugBump();}}
// vehicles driving over them: slowed (about half), and tanks flatten them
function dugVeh(u){const L=G.dug;let s=1;if(!L)return;const crush=u.s.cls==='tank'||u.s.cls==='arty'||u.s.r>=13;
  for(let i=L.length-1;i>=0;i--){const d=L[i];if(d.k==='hole'||d.k==='vpos')continue;const dx=u.x-d.x,dy=u.y-d.y;if(dx>34||dx<-34||dy>34||dy<-34)continue;if(dx*dx+dy*dy>(u.r+16)*(u.r+16))continue;
    s=.5;if(crush&&u.v>3){d.hp-=70*.25;if(d.hp<=0){L.splice(i,1);G.dugBd=1;}}}
  if(G.dugBd){G.dugBd=0;dugBump();}u.dgS=s;}
// ---- dugouts (Abdullah 2026-11-13 20:00: "Make it digging in like garrisoning units in that you have to remove them from the dugout") ----
// Dig in (I) = the squad builds a DUGOUT and goes inside it, exactly like garrisoning a building: the dugout is one more slot of the
// city-building garrison system (G.civ entry with dug:1; enterGarrison / leaveGarrison / updGarrison / damage / eject are the shared code).
// Its look + sync is a G.dug entry of kind 'hole' (d.ci = the G.civ index). Troops stay inside until the player takes them out.
const DUGOUT={cap:12,hp:420,t:4.5,fade:100,max:80};
/* Dig In & Fortification Lines replaced by C&C Zero Hour buildable Bunkers; save/checkpoint helpers (dugEnsure, dugRelink) remain for compatibility. */
function digCanInf(){return false;}
function vposCan(){return false;}
function digCan(){return false;}
function dugSiteOk(x,y){if(x<40||y<40||x>MAPW-40||y>MAPH-40||!passXY('ground',x,y))return false;const k=Math.floor(y/CELL)*GW+Math.floor(x/CELL);return G.grid[k]===0&&!(G.civAt&&G.civAt.get(k));}
function dugSite(cx,cy){if(dugSiteOk(cx,cy))return[cx,cy];for(const r of [22,44,66])for(let i=0;i<8;i++){const a=i*.785+r*.01,x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r;if(dugSiteOk(x,y))return[x,y];}return null;}
function dugoutSlot(){for(const c of G.civ)if(c.dug&&c.dead)return c;const c={i:G.civ.length,k:0,x:0,y:0,b:[],h:3,ruin:true,dug:1,dead:true,occ:[],g:null,max:1,hp:1,cap:DUGOUT.cap};G.civ.push(c);return c;}
function dugoutLive(team){let n=0;for(const c of G.civ)if(c.dug&&!c.dead&&c.dteam===team)n++;return n;}
function dugoutMake(){return null;}
function digIn(){return 0;}
// ---- hull-down vehicle positions (Abdullah 2026-11-13 20:43 "ground vehicles can dig in"): G.dug entry 'vpos' (d.u = the vehicle, d.a = hull heading) + u.dgv ----
function vposStart(u){if(!vposCan(u)||u.dgDig)return;u.order=null;u.target=null;u.path=null;u.dgDig=G.t+DUG.vpos.t;FXE('txt',[u.x|0,u.y|0,'DIGGING IN',u.team,-2]);}
function vposTick(u){if(!u.dgDig)return false;if(u.order||G.t-(u.mv||-9)<.35||u.aband||u.dead){u.dgDig=0;return false;}
  if(G.t<u.dgDig)return true;u.dgDig=0;dugInit();const d=dugAdd(u.team,'vpos',u.x,u.y,u.hd??u.ang??0);if(d){d.u=u.id;d.fd=G.t+DUGOUT.fade;u.dgv=d.id;FXE('txt',[u.x|0,u.y|0,'DUG IN',u.team,-2]);}return true;}
function vposLeave(u){if(!u.dgv&&!u.dgDig)return;u.dgDig=0;const id=u.dgv;u.dgv=0;if(!id||!G.dug)return;const d=G.dug.find(q=>q.id===id);if(d){d.u=0;d.fd=G.t+DUGOUT.fade;dugBump();}}
// every vehicle of this team in a hull-down position moves out (the AI when its wave is ready)
function vposRelease(team){for(const u of G.ents)if(!u.dead&&!u.isB&&u.team===team&&u.dgv)vposLeave(u);}
// the dugout is dug in a few seconds, and nobody but its owner's side may use it
function dugoutWait(c,u){return c.dug&&c.dg>G.t;}
function dugoutFree(c){if(!c||!c.dug||c.dead)return;if(c.g||c.occ.length){const occ=c.occ;if(c.g)leaveGarrison(c);else c.occ=[];for(const u of occ||[]){if(!u.dead&&!G.byId.has(u.id)){u.inTun=false;u.inGar=null;G.ents.push(u);G.byId.set(u.id,u);}}}
  c.dead=true;c.occ=[];c.g=null;if(G.civAt&&G.civAt.get(c.k)===c)G.civAt.delete(c.k);
  if(G.dug)for(let i=G.dug.length-1;i>=0;i--)if(G.dug[i].k==='hole'&&G.dug[i].ci===c.i)G.dug.splice(i,1);dugBump();}
// destroyed (shells, bombs, tank guns): the soldiers are thrown clear, hurt - same as a collapsing building
function dugoutBreak(c,team){if(c.dead)return;const g=c.g,occ=c.occ;c.g=null;c.occ=[];
  occ.forEach((u,i)=>{const a=i/Math.max(1,occ.length)*6.283;const p=nearestPassXY('ground',c.x+Math.cos(a)*26,c.y+Math.sin(a)*26)||[c.x,c.y];u.x=p[0];u.y=p[1];u.inTun=false;u.inGar=null;u.mv=G.t;u.order=null;u.target=null;u.hp*=.6;u.fear=(u.fear||0)+.5;G.ents.push(u);G.byId.set(u.id,u);});
  if(g&&!g.dead){g.dead=true;G.byId.delete(g.id);FXE('die',[g.id,g.x|0,g.y|0,KINDS.indexOf(g.kind),1,g.team]);}
  FXE('boom',[c.x,c.y,14,0]);if(occ.length)log(occ[0].team,`A dugout was destroyed - ${occ.length} soldier${occ.length>1?'s':''} thrown clear.`,'w');dugoutFree(c);}
// unused dugouts fade away after a while
function dugTick(){if(!G.civ||G.t<(G.dgT||0))return;G.dgT=G.t+1;if(G.dug&&G.dug.length)for(let i=G.dug.length-1;i>=0;i--){const d=G.dug[i];if(d.k!=='vpos')continue;const u=d.u?G.byId.get(d.u):null;
    if(d.u&&(!u||u.dead||(u.x-d.x)*(u.x-d.x)+(u.y-d.y)*(u.y-d.y)>144)){if(u&&!u.dead)u.dgv=0;d.u=0;d.fd=G.t+DUGOUT.fade;dugBump();}else if(!d.u&&G.t>(d.fd||0)){G.dug.splice(i,1);dugBump();}}
  if(G.dugN)for(let i=0,C=G.civ;i<C.length;i++){const c=C[i];if(!c.dug||c.dead)continue;if(c.occ.length||c.g){c.fd=G.t+DUGOUT.fade;continue;}if(G.t>c.fd)dugoutFree(c);}}
// AI infantry that have stood still a while dig in as one squad (at most 6 dugouts per AI team); they come out again when a wave is ready (aiDugRelease)
function aiDig(){}
const DUG_NB=[];
function aiDugRelease(T,army){let occ=0;const L=[];if(G.dugN){const C=G.civ;for(let i=0;i<C.length;i++){const c=C[i];if(c.dug&&!c.dead&&c.dteam===T.id&&c.g){L.push(c);occ+=c.occ.length;}}}
  for(let i=0;i<army.length;i++)if(army[i].dgv)occ++;if(!occ)return;
  let idleN=0;for(let i=0;i<army.length;i++){const u=army[i];if(!u.order&&!u.target&&!u.amb)idleN++;}if(idleN+occ<(T.ai.wave||8))return;
  for(let i=0;i<L.length;i++){const out=leaveGarrison(L[i]);if(out)for(let j=0;j<out.length;j++)out[j].idl=-40;}for(let i=0;i<army.length;i++){const u=army[i];if(u.dgv){vposLeave(u);u.idl=-40;}}}
function wallPlan(){return [];}
function dozeWall(){return false;}
function trenchSnap(team,x,y){return [x,y];}
function wallOrder(){}
// ---- vehicle criticals ----
const CRIT_TXT={1:'TRACKS OUT',2:'TURRET JAMMED',4:'ENGINE FIRE'};
function critSpd(u){if(u.dgv)return 0;const c=u.crit|0;return !c?1:((c&1)?0:1)*((c&4)?.6:1);}
function critOk(e){return !!e.s&&isVeh(e.s)&&e.kind!=='harv'&&!e.s.noCrew;}
function critRoll(e,dd,wpn,src,splash){if(!critOk(e)||e.hp<=0||dd<e.max*.012||G.t-(e.critT||-9)<2.5)return;
  let p;if(src&&!src.isB&&!splash&&wpn!=='bomb'){const a=Math.atan2(e.y-src.y,e.x-src.x),rel=Math.abs(angDiff(e.hd??e.ang,a));p=rel<.95?.30:rel<2.1?.17:.05;}else p=.10;
  if(wpn==='gun'||wpn==='tower'||wpn==='snipe')p*=.15;p*=Math.max(.4,Math.min(1.6,dd/(e.max*.12)));
  const R=mulberry((((G.seed|0)*2654435761)^(e.id*40503)^((G.t*60)|0))>>>0);if(dd>=e.max*.08&&e.s.dmg>0&&!e.s.noAttack&&(e.crewT||0)<G.t&&R()<p*.3){e.crewT=G.t+8;FXE('txt',[e.x|0,e.y|0,'CREW STUNNED',src&&src.team!=null?src.team:-2,e.team]);}  /* RF2: a hard hit (worst from the flank or rear) stuns the crew: no firing for 8 s */
  if(R()>=p)return;
  const turret=!!(e.s.dmg>0&&!e.s.noAttack),c=e.crit|0,opts=[];if(!(c&1))opts.push([1,45]);if(turret&&!(c&2))opts.push([2,30]);if(!(c&4))opts.push([4,25]);if(!opts.length)return;
  let tot=0;for(const o of opts)tot+=o[1];let r=R()*tot,pick=opts[0][0];for(const o of opts){if(r<o[1]){pick=o[0];break;}r-=o[1];}
  e.crit=c|pick;e.critT=G.t;if(pick===4)e.fireT=G.t+10+R()*6;
  FXE('txt',[e.x|0,e.y|0,pick===1&&isWheeled(e)?'WHEELS OUT':CRIT_TXT[pick],src&&src.team!=null?src.team:-2,e.team]);
  if(e.team===ME&&G.t-(G.teams[e.team].critWarn??-99)>6){G.teams[e.team].critWarn=G.t;log(e.team,`Our ${e.s.name}: ${(pick===1&&isWheeled(e)?'wheels knocked out':CRIT_TXT[pick].toLowerCase())} - a Construction Vehicle can fix it.`,'w');}}
function critTick(u,dt){if(u.crit&4){u.hp=Math.max(u.max*.05,u.hp-u.max*.012*dt);if(G.t>u.fireT)u.crit&=~4;}
  u.rpT=(u.rpT||0)-dt;if(u.rpT<=0){u.rpT=1;let depot=false;vsLists();const B=G.vsB;for(let i=0;i<B.length;i++){const b=B[i];if(!b.dead&&b.built>=1&&b.team===u.team&&(b.kind==='factory'||b.kind==='hq')){const r=b.size*.5+90,dx=b.x-u.x,dy=b.y-u.y;if(dx*dx+dy*dy<r*r){depot=true;break;}}}
    if(depot){u.dpP=(u.dpP||0)+1;if(u.dpP>=7){u.dpP=0;critClear(u);}}else u.dpP=0;}
  if(!u.crit)u.crit=0;}
function critClear(u){const c=u.crit|0;if(!c)return;const b=(c&4)?4:(c&1)?1:2;u.crit=c&~b;FXE('txt',[u.x|0,u.y|0,'REPAIRED',u.team,-2]);}
function critFix(v,dt){v.fixP=(v.fixP||0)+dt;if(v.fixP>=3.5){v.fixP=0;critClear(v);}}
function critNear(u,R){let b=null,bd=R*R;const nn=nearbyN(u.x,u.y,R,DUG_NB);for(let i=0;i<nn;i++){const v=DUG_NB[i];if(!v.isB&&!v.dead&&v.crit&&v.team===u.team&&v.s&&isVeh(v.s)){const dx=v.x-u.x,dy=v.y-u.y,d=dx*dx+dy*dy;if(d<bd){bd=d;b=v;}}}return b;}
// the crew bails out of a vehicle that is nearly dead (below 20% health), whether or not morale has broken
function bailCheck(u){if(msOf(G.teams[u.team].fac).rout===0)return false;/* Zealous crews fight to the last */if(u.aband||!critOk(u)||u.kind==='dozer'||u.hp>=u.max*.2||G.t-(u.reT||-99)<8)return false;if(u.s.cap&&u.cargo&&u.cargo.length)try{unloadTransport(u);}catch(_){}bailOut(u);return true;}
// client sync: the fortification list rides in the team panel when it changed (and every 12 s as a safety net)
function dgPack(T){if(!G.dug)return null;if(T.dgV===G.dugV&&G.t<(T.dgT||0))return null;T.dgV=G.dugV;T.dgT=G.t+12;return{dg:G.dug.map(d=>[d.id,d.x,d.y,DUGK.indexOf(d.k),Math.round(d.a*100),d.team,d.k==='hole'?d.ci:d.k==='vpos'?(d.u|0):-1])};}
function dgApply(L){G.dug=L.map(v=>{const a=v[4]/100;return{id:v[0],x:v[1],y:v[2],k:DUGK[v[3]]||'fox',a,ca:Math.cos(a),sa:Math.sin(a),team:v[5],hp:1,max:1,ci:v[6],u:v[6]};});G.dugN=G.dug.length;G.dugV=(G.dugV|0)+1;G.dugId=Math.max(G.dugId|0,1);dugRelink();}
// a screen that does not run the simulation learns where the dugouts are from the same list (and which G.civ slot each one is)
function dugEnsure(n){if(!G.civ)return;while(G.civ.length<n)G.civ.push({i:G.civ.length,k:0,x:-9999,y:-9999,b:[],h:3,ruin:true,dug:1,dead:true,occ:[],g:null,max:1,hp:1,cap:DUGOUT.cap});}
function dugAtRebuild(){if(!G.civ||!G.civAt)return;for(const c of G.civ)if(c.dug&&!c.dead)G.civAt.set(c.k,c);}
function dugRelink(){if(!G.civ||!G.civAt)return;const live=new Set();
  for(const d of G.dug||[])if(d.k==='hole'&&d.ci>=0){dugEnsure(d.ci+1);const c=G.civ[d.ci];if(!c||!c.dug)continue;live.add(c);if(MODE==='client'){c.dead=false;c.x=d.x;c.y=d.y;c.k=Math.floor(d.y/CELL)*GW+Math.floor(d.x/CELL);c.dteam=d.team;c.cap=DUGOUT.cap;}G.civAt.set(c.k,c);}
  for(const c of G.civ)if(c.dug&&!live.has(c)){if(MODE==='client')c.dead=true;if(c.dead&&G.civAt.get(c.k)===c)G.civAt.delete(c.k);}}
// AI: after the first four minutes an idle Construction Vehicle throws up a sandbag line (or trench) across the approach in front of a base building
function aiWalls(){}

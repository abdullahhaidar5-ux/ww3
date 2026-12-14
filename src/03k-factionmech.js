/* L2 Faction mechanics (orch/reports/factiondesign.md, Abdullah 2026-11-14 "Do all the dev work now"; answers = RECOMMENDED).
   1) Shia group: RV Hidden Firing Post (Hamas has real tunnels since 2026-12-04) (see FACTIONS.post, isPost in 03-sim), cheap fortifications x0.6 in Battle for IR RS DW RV OB (SHIA5 in 01-data).
   2) US / IL "fewer but stronger" (stats only, Q6a): cost +8%, hp +8%, unit build time +10% on top of their own mods.
   3) Gulf (SA AE) integrated air defence: SAM sites / AA vehicles with another one of the team within 300 m get +10% range (rngOf reads e.iadsT).
   (Europe perks and RU/CN platoon bonus belong to lane L1 / data already in place.) The iads flag is re-derived every second, so it is not saved in checkpoints. */
const FMECH={US:{cost:1.04,hp:1.08,time:1.05},IL:{cost:1.08,hp:1.08,time:1.1}};
const IADS_NAT={SA:1,AE:1},IADS_KIND={sam:1,aa:1,dsam:1},IADS_R=300,CBR_IADS_R=480;
/* Bloc passives (Abdullah 2026-12-04; BLOCS in 01-data). They only switch on when a team has an ally of the same bloc on its side (blocMask != 0).
   RES linked tunnels (enterTunnel/unloadTunnel + 'tun'/'unl' in 03-sim) · EUR shared artillery spotting (blocSpot in rngOf/dmgOut)
   WST shared radar (blocRadar in updateVis) + interceptors cover 35% further (e.nwT in updStrikes) · MEC air-defence link across allied teams (e.iadsT).
   Everything is derived from game state each second, so nothing new is saved in checkpoints. */
let _blQ=-1,_blG=null,_blMsgG=null,_blMsg=0;   /* one 'bloc link active' message per player per battle (module state, not game state) */
const _blM=[],BL_RADAR=[];BL_RADAR.g=null;
function blocMask(id){if(!G||!G.teams)return 0;const q=Math.floor(G.t);if(_blQ!==q||_blG!==G){_blQ=q;_blG=G;const N=G.teams.length;_blM.length=N;
  for(let a=0;a<N;a++){let m=0;const A=G.teams[a],b=A&&!A.reb&&!A.out&&blocOf(A.fac);if(b)for(let c=0;c<N;c++){const C=G.teams[c];if(c!==a&&C&&!C.reb&&!C.out&&blocOf(C.fac)===b&&sameTm(a,c))m|=1<<c;}_blM[a]=m;}}
  return _blM[id]|0;}
function blocLink(a,b){return a!==b&&a>=0&&b>=0&&!!(blocMask(a)&(1<<b));}
function blocOn(id,k){const T=G.teams[id];return !!T&&blocOf(T.fac)===k&&blocMask(id)!==0;}
// RES: go into an allied bloc tunnel (units join your own tunnel pool); come out of an allied tunnel / firing post, or your own firing post
function tunLinkEnter(team,b){return !!b&&b.isB&&!b.dead&&b.built>=1&&b.kind==='tunnel'&&!isPost(b)&&b.team!==team&&blocOn(team,'RES')&&blocLink(team,b.team);}
function tunLinkExit(team,b){if(!b||!b.isB||b.dead||b.built<1||b.kind!=='tunnel'||!blocOn(team,'RES'))return false;return b.team===team?isPost(b):blocLink(team,b.team);}
function blocTunShare(){for(const T of G.teams){if(T._tun||!T.tun||!T.tun.length||blocOf(T.fac)!=='RES')continue;const m=blocMask(T.id);for(let c=0;c<G.teams.length;c++)if((m&(1<<c))&&G.teams[c]._tun){T._tun=true;break;}}}
// EUR: the target is seen by an allied bloc drone / recon team (cached per target per tick, like droneSees)
const BS_N=[],_FM_L=[],_CBR_R=[],_CBR_AD=[];function blocSpot(u){const t=u.target;if(!t||t.dead)return false;const k=G.t+u.team*.001;if(t._bsT===k)return t._bsV;let v=false;const m=blocMask(u.team);
  if(m&&blocOf(G.teams[u.team].fac)==='EUR'){const nn=nearbyN(t.x,t.y,360,BS_N);for(let i=0;i<nn;i++){const o=BS_N[i];if(!o.dead&&!o.isB&&o.team>=0&&(m&(1<<o.team))&&(o.kind==='drone'||o.kind==='recon'||(o.s&&o.s.cls==='drone'))){const dx=o.x-t.x,dy=o.y-t.y;if(dx*dx+dy*dy<129600){v=true;break;}}}}
  t._bsT=k;t._bsV=v;return v;}
// WST: enemy aircraft inside any bloc radar cover are seen by the whole linked bloc group
function blocRadar(e){if(BL_RADAR.g!==G||!BL_RADAR.length)return 0;let s=0;for(let i=0;i<BL_RADAR.length;i++){const r=BL_RADAR[i];if(r.m&(1<<e.team))continue;const dx=r.x-e.x,dy=r.y-e.y;if(dx*dx+dy*dy<r.r2)s|=r.m;}return s;}
const BL_RADAR_R={sam:950,airfield:900,hq:800,unit:700};
function fmTick(dt){const q=Math.floor(G.t);if(G._fmQ===q)return;G._fmQ=q;   /* derived from G.t (no module accumulator) so host and clients stay in sync */
  const E=G.ents,en=E.length,TS=G.teams;let anyIads=false,anyWst=false;
  for(let i=0;i<TS.length;i++){const T=TS[i];if(T.reb||T.out)continue;if(IADS_NAT[T.fac]||blocOn(T.id,'MEC'))anyIads=true;if(blocOn(T.id,'WST'))anyWst=true;}
  _FM_L.length=0;_CBR_R.length=0;_CBR_AD.length=0;BL_RADAR.length=0;BL_RADAR.g=G;
  for(let i=0;i<en;i++){const e=E[i];if(e.dead||e.team<0||(e.isB&&e.built<1)||e.inTun)continue;const k=e.kind,isId=!!IADS_KIND[k],dis=(e.dis>G.t)||(e.ko>G.t),T=TS[e.team];
    if(k==='cbr'&&!e.isB&&!dis)_CBR_R.push(e);
    if((isId||k==='idome')&&!dis)_CBR_AD.push(e);
    if(isId&&anyIads&&T&&(IADS_NAT[T.fac]||blocOn(e.team,'MEC')))_FM_L.push(e);
    if(anyWst&&blocOn(e.team,'WST')){const def=isId||k==='idome',R=e.isB?BL_RADAR_R[k]:def?BL_RADAR_R.unit:0;if(def)e.nwT=G.t+1.5;if(R)BL_RADAR.push({x:e.x,y:e.y,r2:R*R,m:blocMask(e.team)|(1<<e.team)});}}
  if(_FM_L.length){const IR2=IADS_R*IADS_R;for(let i=0;i<_FM_L.length;i++){const e=_FM_L[i];let ok=false;const own=IADS_NAT[TS[e.team].fac];for(let j=0;j<_FM_L.length;j++){if(j===i)continue;const o=_FM_L[j];if(((own&&o.team===e.team)||blocLink(e.team,o.team))&&Math.abs(o.x-e.x)<IADS_R&&Math.abs(o.y-e.y)<IADS_R&&(o.x-e.x)*(o.x-e.x)+(o.y-e.y)*(o.y-e.y)<IR2){ok=true;break;}}if(ok)e.iadsT=G.t+1.5;}}
  if(_CBR_R.length&&_CBR_AD.length){const CR2=CBR_IADS_R*CBR_IADS_R;for(let i=0;i<_CBR_AD.length;i++){const e=_CBR_AD[i];for(let j=0;j<_CBR_R.length;j++){const r=_CBR_R[j];if((e.team===r.team||(typeof ally==='function'&&ally(e.team,r.team)))&&Math.abs(r.x-e.x)<CBR_IADS_R&&Math.abs(r.y-e.y)<CBR_IADS_R&&(r.x-e.x)*(r.x-e.x)+(r.y-e.y)*(r.y-e.y)<CR2){e.cbrLink=G.t+1.5;e.iadsT=Math.max(e.iadsT||0,G.t+1.5);break;}}}}
  if(_blMsgG!==G){_blMsgG=G;_blMsg=0;}if(typeof MODE==='undefined'||MODE!=='client')for(let i=0;i<TS.length;i++){const T=TS[i];if((_blMsg&(1<<T.id))||T.ai||!blocMask(T.id))continue;_blMsg|=1<<T.id;const B=BLOCS[blocOf(T.fac)];log(T.id,`${B.name} link active - ${B.pas} Bloc doctrine (${B.tree}) is at your HQ.`,'g');}}


/* ================= HOST NETCODE: snapshots, events, team panels (browser-free) =================
   Everything the authoritative side of a battle sends to its players: entity snapshots (encEnt, sendSnapP, …), the
   per-player event streams (visGrid, evWho, sendEvtP2P), team panels (teamMsg), order validation (cleanCmd),
   reconnects (hostRejoin, discTick), and the send loop (netTick). It uses only the battle (01-data, 02-map, 03-sim),
   the checkpoints in 07b-ckpt, and the room object NET.game ({emit(topic,data)->Promise, buffered?(to)}), so the
   same code can run in a host's browser today and in a server (Node or a Cloudflare Durable Object) for Stage 2.
   No DOM, no window, no Three.js here: orch/headless.mjs --hostsnap loads 01+02+03+07a+07b in plain Node.
   NET.p2p (true/false) overrides the transport style; unset = the page's own (window.WW3_P2P, the online edition). */
const NET={room:null,user:null,game:null,code:null,opp:null,hostPeer:null,myPeer:null,snapT:0,bT:0,evT:.05,teamT:.125,ckT:4.03,helloI:null,names:{}};
const FLG={built:1,cargo:2,dis:4,chg:8,hack:16,plant:32,land:64,hid:128,mem:256,mov:2048,busy:4096,nd:8192,stall:16384,supp:32768,mark:65536,rout:131072,shak:262144,last:524288,aband:1048576};
// per-player streams and bundles (online edition / servers) vs one broadcast per topic (claude.ai artifact room)
function hostP2P(){return NET.p2p!=null?!!NET.p2p:typeof window!=='undefined'&&!!window.WW3_P2P;}
const CMD_T=['ldr','go','atk','atkOil','fld','q','dq','cb','bld','bldGo','tun','unl','board','up','sup','buy','pow','rally','stop','gar','atkCiv','ungar','give','def','line','ret','spoof','stance','resup','doc','dbuy','dig','wall','clr','atkDam','fix','hab','lg','ping','spy','auto','smk','repst','surge','wp','ewjam','tmod','swarm','navb','airpat','radscan'];
const CMD_SET=new Set(CMD_T);
function cleanCmd(a){if(!a||typeof a!=='object'||!CMD_SET.has(a.t))return null;const o={t:a.t};const num=v=>typeof v==='number'&&Number.isFinite(v)?v:0;
  if(Array.isArray(a.ids)){const ids=[];for(let i=0;i<a.ids.length&&ids.length<300;i++){const v=a.ids[i];if(typeof v==='number'&&Number.isFinite(v)&&v>=0)ids.push(v|0);}if(ids.length)o.ids=ids;}
  o.x=Math.max(0,Math.min(MAPW,num(a.x)));o.y=Math.max(0,Math.min(MAPH,num(a.y)));o.tid=num(a.tid)|0;o.ti=Math.max(0,Math.min(15,num(a.ti)|0));o.r=Math.max(0,Math.min(3,num(a.r)|0));o.fi=num(a.fi)|0;o.dz=num(a.dz)|0;o.ci=Math.max(0,Math.min(256,num(a.ci)|0));o.to=Math.max(0,Math.min(15,num(a.to)|0));o.amt=Math.max(0,Math.min(1e6,num(a.amt)));
  if(typeof a.k==='string'&&a.k.length>0&&a.k.length<20)o.k=a.k;if(a.bi!=null)o.bi=num(a.bi)|0;if(a.m!=null)o.m=Math.max(0,Math.min(7,num(a.m)|0));o.mode=a.mode==='amove'?'amove':'move';o.fm=a.fm?1:0;o.q=a.q?1:0;o.at=a.at?1:0;if(a.x2!=null&&a.y2!=null){o.x2=Math.max(0,Math.min(MAPW,num(a.x2)));o.y2=Math.max(0,Math.min(MAPH,num(a.y2)));}return o;}
const NET_PV=9;   // 7 = Conquest (towns, tax command, rebel team); 9 = one game: Battle only, supply lines, no towns (2026-11-14)
// A 'start' message for a battle where players picked start spots ('st') carries NET_PVS instead: an older game, which
// would ignore the picks and put the bases elsewhere, refuses it as another version (close and reopen) instead.
const NET_PVS=NET_PV+100;
// picked start spots as sent: a spot per side (-1 = Random; a spot named twice counts once), or null when nobody picked
function stClean(st,n){if(!Array.isArray(st))return null;const o=[];for(let i=0;i<n;i++){const v=st[i];o.push(Number.isInteger(v)&&v>=0&&v<8&&!o.includes(v)?v:-1);}return o.some(v=>v>=0)?o:null;}
// A dropped player gets 30 s to reconnect (same team, same units) before the AI takes over their side. A player counts as
// dropped after 8 s without a word, or 90 s while their keep-alive says they are still on the loading screen (NET.ldOf).
// Reconnect tokens never leave the host in the clear: a checkpoint (sent to the standby player, kept by the server)
// carries only 'h:'+tokHash(token), so the standby can't use another player's token to take over their side
// (review R1). A host that picked the battle up from a checkpoint matches a returning player's token by its hash.
function tokHash(t){t='ww3tok|'+String(t);let a=0x811c9dc5|0,b=0x9e3779b9|0;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=Math.imul(b^c,0x5bd1e995);b^=b>>>13;}
  for(let r=0;r<4;r++){a=Math.imul(a^(a>>>15),0x85ebca6b)^b;b=Math.imul(b^(b>>>16),0xc2b2ae35)^a;}return (a>>>0).toString(36)+'.'+(b>>>0).toString(36);}
function tokIx(tok){if(!tok||typeof tok!=='string'||tok.startsWith('h:')||!NET.toks)return -1;let ix=NET.toks.indexOf(tok);if(ix<0){const h='h:'+tokHash(tok);ix=NET.toks.indexOf(h);}return ix;}
function tokSafe(){return NET.toks?NET.toks.map(t=>typeof t==='string'&&t?(t.startsWith('h:')?t:'h:'+tokHash(t)):null):null;}
function teamOfPeer(peer){if(NET.peerTeam&&NET.peerTeam.has(peer))return NET.peerTeam.get(peer);const ix=NET.peers?NET.peers.indexOf(peer):-1;if(ix>=0){if(!NET.peerTeam)NET.peerTeam=new Map();NET.peerTeam.set(peer,ix);}return ix;}
function netForgetPeer(peer){if(!peer)return;for(const k of ['seen','lastHi','lastPg','lastKr','lastKrT','edOf','hpOf','ldOf','pings','cseq','vp','isSpec','cs'])if(NET[k])delete NET[k][peer];
  if(NET.peerTeam)NET.peerTeam.delete(peer);if(NET.coPeers)for(const [k,S] of NET.coPeers){S.delete(peer);if(!S.size)NET.coPeers.delete(k);}
  const ck='c:'+peer,sk='s:'+peer;for(const m of ['sc','kf','kt','sseq'])if(NET[m]){delete NET[m][peer];delete NET[m][ck];delete NET[m][sk];}}
function hostCoJoin(peer,slot){if(MODE!=='host'||!G||!NET.startInfo||!NET.game)return false;if(!(slot>=0&&slot<G.teams.length)||G.teams[slot].reb||G.teams[slot].neutral||slot===ME)return false;
  if(!NET.peerTeam)NET.peerTeam=new Map();if(!NET.coPeers)NET.coPeers=new Map();NET.peerTeam.set(peer,slot);let S=NET.coPeers.get(slot);if(!S)NET.coPeers.set(slot,S=new Set());S.add(peer);
  const ck='c:'+peer;if(NET.cs)delete NET.cs[peer];if(NET.sc)delete NET.sc[ck];if(NET.kf)NET.kf[ck]=0;if(NET.kt)NET.kt[ck]=0;if(NET.sseq)delete NET.sseq[ck];if(NET.lastKrT)delete NET.lastKrT[peer];
  const si=NET.startInfo,st=Object.assign(Array.isArray(si.st)?{st:si.st}:{},Array.isArray(si.pc)?{pc:si.pc}:{});
  NET.game.emit('start',Object.assign({pv:st.st?NET_PVS:NET_PV,seed:si.seed,facs:si.facs,slot,to:peer,map:si.map,tm:si.tm,w:si.w|0,bm:si.bm?1:0},ME<0||si.sv?{sv:1}:{},st,si.ids?{ids:si.ids}:{},Array.isArray(si.ai)?{ai:si.ai}:{},si.cm?{cm:si.cm}:{})).catch(()=>{});return true;}
function hostCoGone(peer){netForgetPeer(peer);}
function hostRejoin(peer,tok){if(!tok||!NET.toks||!G)return;const ix=tokIx(tok);if(ix<0||ix===ME)return;const old=NET.peers[ix];if(old===peer)return;NET.peers[ix]=peer;NET.toks[ix]=tok;NET.cseq[peer]=Math.max(NET.cseq[peer]||0,NET.cseq[old]||0,((NET.cseqSlot||[])[ix]||0));
  if(old&&NET.peerTeam&&NET.peerTeam.get(old)===ix)NET.peerTeam.delete(old);if(old&&old!==peer)netForgetPeer(old);(NET.peerTeam||(NET.peerTeam=new Map())).set(peer,ix);if(NET.cs)delete NET.cs[peer];
  const T=G.teams[ix];T.discT=0;if(NET.tgS)delete NET.tgS[ix];if(T.aiTook){T.ai=null;T.aiTook=0;}if(NET.kf)NET.kf[ix]=0;if(NET.kf)NET.kf.all=0;const S=NET.startInfo;if(S)NET.game.emit('start',Object.assign({pv:S.st?NET_PVS:NET_PV,seed:S.seed,facs:S.facs,slot:ix,to:peer,map:S.map,tm:S.tm,w:S.w|0,bm:S.bm?1:0},S.sv?{sv:1}:{},S.st?{st:S.st}:{},S.pc?{pc:S.pc}:{},S.ids?{ids:S.ids}:{},Array.isArray(S.ai)?{ai:S.ai}:{},S.cm?{cm:S.cm}:{})).catch(()=>{});
  for(const O of G.teams)if(!O.reb&&!O.neutral)log(O.id,`${T.F.name}'s commander reconnected.`,'g');
  // P2P: the rejoined player starts from a fresh map, so collapsed city blocks are re-sent as they come into view
  if(hostP2P()){(NET.gq=NET.gq||[])[ix]=[];(NET.civQ=NET.civQ||[])[ix]=(G.civ||[]).map((c,i)=>c.dead?i:-1).filter(i=>i>=0);}}
function discTick(){if(!NET.peers||!G)return;const now=performance.now();if(NET._dtLast&&now-NET._dtLast<250)return;NET._dtLast=now;
  // the host's own page froze (loading, a slow PC): what queued up meanwhile is not the players' silence, so that gap is not counted
  if(NET.dtW&&now-NET.dtW>2500&&NET.seen){const gap=now-NET.dtW;for(const p in NET.seen)NET.seen[p]+=gap;}NET.dtW=now;for(let k=0;k<NET.peers.length;k++){const p=NET.peers[k],T=G.teams[k];if(k===ME||!p||!T||T.reb||T.neutral)continue;const ls=(NET.seen||{})[p];if(ls&&now-ls>((NET.ldOf||{})[p]?120000:12000)&&!T.discT&&!T.ai){NET.peers[k]=null;netForgetPeer(p);playerLeft(k);}}for(let k=0;k<NET.peers.length;k++){const T=G.teams[k];if(k!==ME&&T&&!T.reb&&!T.neutral&&T.discT&&G.t-T.discT>30&&!T.out){T.discT=0;T.ai=mkAI(1);T.aiTook=1;for(const O of G.teams)if(!O.reb&&!O.neutral)log(O.id,`${T.F.name}'s commander did not come back. The AI has taken over (they can still rejoin).`,'w');}}}
function playerLeft(ix){if(!G||G.over)return;const T=G.teams[ix];if(!T||T.out||T.ai||T.reb||T.neutral)return;T.discT=G.t;for(const O of G.teams)if(!O.reb&&!O.neutral)log(O.id,`${T.F.name}'s commander lost connection. Waiting up to 30 s for them to reconnect…`,'w');}
/* ---------- host: what players send (shared by the browser host's wireHost and the server host) ----------
   A server-hosted battle has no side of its own (ME=-1), so every slot is a player; a browser host is slot ME=0. */
// a player's order (their presence order queue, or a 'cmd' message): only for their own side, while it is in the battle
function hostCmd(peer,data){if(MODE!=='host')return;const ix=teamOfPeer(peer);if(ix<0||ix===ME)return;if(G&&G.teams[ix]&&G.teams[ix].out)return;const a=cleanCmd(data);if(a)act(ix,a);}
function parseVp(v){if(!Array.isArray(v)||v.length<4)return null;const x0=+v[0],y0=+v[1],x1=+v[2],y1=+v[3];
  if(!Number.isFinite(x0)||!Number.isFinite(y0)||!Number.isFinite(x1)||!Number.isFinite(y1)||!(x1>x0)||!(y1>y0))return null;
  return[Math.max(0,Math.min(MAPW,x0)),Math.max(0,Math.min(MAPH,y0)),Math.max(0,Math.min(MAPW,x1)),Math.max(0,Math.min(MAPH,y1))];}
// one player's presence (q: {peer,by,presence}): heard-from time, may-host flag, reconnects, the hello (hello(peer,by,
// nation,token): the lobby greeting, or a reconnect once the battle runs), ping answers, the numbered order queue
// (de-duplicated), and requests for a full snapshot
// (order numbers start at Date.now()/10, past 32 bits: never "|0" them, or acknowledgements and checkpoints garble them)
function hostPres(q,hello){if(!q||!q.peer||!q.presence||typeof q.presence!=='object')return;const pr=q.presence,now=performance.now();(NET.seen=NET.seen||{})[q.peer]=now;
  if(specIs(q.peer,pr)){specPres(q,pr);return;}
  if(pr.hi&&typeof pr.hi==='object'){if(pr.hi.ed!=null)(NET.edOf=NET.edOf||{})[q.peer]=pr.hi.ed?1:0;
    if(typeof pr.hi.hp==='number'&&Number.isFinite(pr.hi.hp)&&pr.hi.hp>0)(NET.hpOf=NET.hpOf||{})[q.peer]=Math.min(1e5,pr.hi.hp);}   // host benchmark (07b sbPick)
  if(pr.ld!=null)(NET.ldOf=NET.ldOf||{})[q.peer]=pr.ld?1:0;
  // a player the heartbeat marked as gone (e.g. their PC stalled while loading) is linked back as soon as they are heard from again
  if(MODE==='host'&&NET.peers&&pr.hi&&typeof pr.hi==='object'&&typeof pr.hi.tok==='string'&&teamOfPeer(q.peer)<0)hostRejoin(q.peer,pr.hi.tok.slice(0,16));
  if(pr.hi&&typeof pr.hi==='object'&&(MODE==='single'||MODE==='host')&&(NET.lastHi||{})[q.peer]!==pr.hi.n){(NET.lastHi=NET.lastHi||{})[q.peer]=pr.hi.n;hello(q.peer,q.by,pr.hi.f,typeof pr.hi.tok==='string'?pr.hi.tok.slice(0,16):null);}
  if(typeof pr.pg==='number'&&Number.isFinite(pr.pg)&&(NET.lastPg||{})[q.peer]!==pr.pg){(NET.lastPg=NET.lastPg||{})[q.peer]=pr.pg;NET.game.emit('pong',{to:q.peer,t:pr.pg}).catch(()=>{});if(typeof pr.pi==='number'&&Number.isFinite(pr.pi)&&pr.pi>=0&&pr.pi<60000)(NET.pings=NET.pings||{})[q.peer]=pr.pi|0;}
  if(pr.vp!==undefined){const vp=parseVp(pr.vp);if(vp)(NET.vp=NET.vp||{})[q.peer]=vp;}
  if(Array.isArray(pr.cq)&&MODE==='host'){let last=NET.cseq[q.peer]||0,cn=0;for(const c of pr.cq){if(++cn>24)break;if(!c||typeof c.s!=='number'||!Number.isFinite(c.s)||c.s<=last)continue;last=c.s;hostCmd(q.peer,c.a);}NET.cseq[q.peer]=last;const ix=teamOfPeer(q.peer);if(ix>=0&&ix!==ME)(NET.cseqSlot=NET.cseqSlot||[])[ix]=Math.max(((NET.cseqSlot||[])[ix]||0),last);}
  if(typeof pr.kr==='number'&&Number.isFinite(pr.kr)&&MODE==='host'&&NET.peers&&(NET.lastKr||{})[q.peer]!==pr.kr){(NET.lastKr=NET.lastKr||{})[q.peer]=pr.kr;const lkt=(NET.lastKrT=NET.lastKrT||{})[q.peer]||0;if(now-lkt>=1500){NET.lastKrT[q.peer]=now;const ix=teamOfPeer(q.peer);if(ix>=0&&ix!==ME&&NET.kf){if(NET.peers[ix]===q.peer)NET.kf[ix]=0;else NET.kf['c:'+q.peer]=0;}}}}
// a player's connection closed during the battle: 30 s to come back before the AI takes their side (playerLeft)
function hostGone(peer){specGone(peer);if(MODE!=='host')return;const ix=teamOfPeer(peer);if(NET.peers&&ix>=0&&ix!==ME&&NET.peers[ix]===peer){NET.peers[ix]=null;if(NET.sc)delete NET.sc[ix];if(NET.kt)delete NET.kt[ix];if(NET.kf)delete NET.kf[ix];if(NET.sseq)delete NET.sseq[ix];playerLeft(ix);}else if(NET.coPeers&&ix>=0){const S=NET.coPeers.get(ix);if(S)S.delete(peer);}netForgetPeer(peer);}
/* ---------- host: send ---------- */
let KIND_IX=null,KIND_N=0,FAC_IX=null,FAC_N=0;
function kindIx(k){if(!KIND_IX||KIND_N!==KINDS.length){KIND_IX=Object.create(null);for(let i=0;i<KINDS.length;i++)KIND_IX[KINDS[i]]=i;KIND_N=KINDS.length;}const i=KIND_IX[k];return i===undefined?-1:i;}
function facIx(f){if(!FAC_IX||FAC_N!==FKEYS.length){FAC_IX=Object.create(null);for(let i=0;i<FKEYS.length;i++)FAC_IX[FKEYS[i]]=i+1;FAC_N=FKEYS.length;}return FAC_IX[f]||0;}
function encEnt(e,mem,vm,mm){let f=0,x=0;const ofi=e.ofac?facIx(e.ofac):0;if(e.isB){if(e.rep)f|=FLG.rout;if(e.sell)f|=FLG.shak;if(e.built<1){f|=FLG.built;x=Math.round(e.built*100);}if(e.dis>G.t)f|=FLG.dis;if(e.charge)f|=FLG.chg;if(e.kind==='uplink'){x=Math.round(G.teams[e.team].charge/G.teams[e.team].sup.charge*100);}if(e.kind==='garrison'&&e.civ){x=e.civ.occ.length*16+e.civ.cap;}if(e.kind==='bunker'&&e.built>=1){x=(e.gar?e.gar.length:0)*16+BUNKER_CAP;}if(e.kind==='factory'&&(e.q&&e.q.length))f|=FLG.busy;if(mem)f|=FLG.mem;if(e.nd&&e.built<1)f|=FLG.nd;if(e.stall&&e.built<1)f|=FLG.stall;if(ofi>0)f|=(ofi&63)<<19;const cp=e.cap?Math.min(63,Math.max(1,Math.round((e.cap.p||0)*63))):0;if(cp)f|=(cp&63)<<25;}
  else{if(Array.isArray(e.cargo)?e.cargo.length>0:!!e.cargo)f|=FLG.cargo;if(e.hacking)f|=FLG.hack;if(e.planting)f|=FLG.plant;if(e.landed)f|=FLG.land;if(e.hid)f|=FLG.hid;if(G.t-(e.mv||-9)<.25)f|=FLG.mov;if(e.building)f|=FLG.busy;if((e.supp||0)>.5)f|=FLG.supp;const canR=e.s&&canRout(e),crg=canR?courageOf(e):0;if(e.rout>G.t)f|=FLG.rout;else if(canR&&!fearlessT(G.teams[e.team],e)&&(e.fear||0)>crg*.65)f|=FLG.shak;if(e.mark>G.t)f|=FLG.mark;if(e.last>G.t)f|=FLG.last;if(e.aband)f|=FLG.aband;f|=((e.st|0)&3)*2097152;f|=(e.rank||0)<<9;if(e.am!==undefined&&e.amx)f|=(e.am<=0?1:Math.max(2,1+Math.round(e.am/e.amx*126)))<<23;else if(e.s&&e.s.cap)f|=Math.min(127,cargoLoad(e))<<23;if(e.sup)f|=1<<30;let mx=-1;if(!e.dead&&canR&&!e.aband){if(MODE==='client'){if(e.mor!=null&&e.mor>=0)mx=e.mor>100?101:Math.round((e.mor/100)*20)*5;}else if(fearlessT(G.teams[e.team],e))mx=101;else if(e.last>G.t)mx=100;else if(e.rout>G.t)mx=0;else{const mv=Math.max(0,Math.min(1,1-(e.fear||0)/crg));mx=Math.round(mv*20)*5;}}const cp=e.capP>0?Math.min(15,Math.max(1,Math.round(e.capP*15))):0;x=(mx+1)+128*((e.crit|0)&7)+1024*((e.mod|0)&3)+4096*(ofi&63)+262144*(cp&15);}
  if(vm!==undefined)return[e.id,kindIx(e.kind),e.team,Math.round(e.x),Math.round(e.y),Math.round((e.va||0)*20)*5,Math.round((e.tang||0)*20)*5,Math.round(e.hp),Math.round(e.max),f,x,vm,mm];
  return[e.id,kindIx(e.kind),e.team,Math.round(e.x),Math.round(e.y),Math.round((e.va||0)*20)*5,Math.round((e.tang||0)*20)*5,Math.round(e.hp),Math.round(e.max),f,x];}
function sendSnap(key,to,items,bit){NET.sc=NET.sc||{};NET.kf=NET.kf||{};NET.kt=NET.kt||{};const sseq=NET.sseq||(NET.sseq={});const sq=(sseq[key]=(sseq[key]|0)+1);const full=!(NET.kf[key]>G.t);if(full)NET.kf[key]=G.t+(bit?4+((key|0)%8)*.25:2);const old=NET.sc[key];let c=old;if(!c||full)c=NET.sc[key]=new Map();
  // the keep-alive list (ids of unchanged entities) only needs to beat the client's expiry, so it goes out every 0.8 s, not every tick
  const sendKeep=full||!(NET.kt[key]>G.t);if(sendKeep)NET.kt[key]=G.t+(bit?.8:0);
  const ch=[],keep=[],seen=new Set();for(const a of items){seen.add(a[0]);const s=a.join(',');if(c.get(a[0])===s){if(sendKeep){if(bit)keep.push(a[0]);else keep.push(a[0],a[11]|a[12]);}}else{c.set(a[0],s);ch.push(a);}}
  const dr=[];if(old)for(const id of old.keys())if(!seen.has(id)){if(old===c)c.delete(id);dr.push(id);}
  const base={t:+G.t.toFixed(2),iv:+NET.snapT.toFixed(2),sq};if(to)base.to=to;if(full)base.f=1;
  if(ch.length||!keep.length&&sendKeep||dr.length)snapOut(base,ch,snapDrops(dr));const per=bit?1400:700;for(let i=0;i<keep.length;i+=per)NET.game.emit('snap',Object.assign({},base,{e:[],k:keep.slice(i,i+per)},bit?{kb:1}:{})).catch(()=>{});}
// P2P: each entity's state is encoded and compared ONCE per tick (full vs kinematic version per entity), then each player's
// cache only stores versions + remembered-bit and reuses pre-serialized full/delta JSON strings across all recipients.
const _VFV=[],_VKV=[],_VR=[];
function verItems(items){const V=NET.ver||(NET.ver=new Map());const st=NET.verSt=(NET.verSt|0)+1,n=items.length;_VFV.length=n;_VKV.length=n;_VR.length=n;
  for(let i=0;i<n;i++){const a=items[i];let r=V.get(a[0]);if(!r){r=[a,1,1,st,null,null,null];V.set(a[0],r);}
    else{const p=r[0];const fd=p[1]!==a[1]||p[2]!==a[2]||p[7]!==a[7]||p[8]!==a[8]||p[9]!==a[9]||p[10]!==a[10];
      const kd=p[3]!==a[3]||p[4]!==a[4]||p[5]!==a[5]||p[6]!==a[6];
      if(fd){r[0]=a;r[1]++;r[2]++;r[4]=null;r[5]=null;r[6]=null;}
      else if(kd){r[0]=a;r[2]++;r[4]=null;r[5]=null;r[6]=null;}
      r[3]=st;}
    _VFV[i]=r[1];_VKV[i]=r[2];_VR[i]=r;}
  if(V.size>n*1.5+64)for(const [id,r] of V)if(r[3]!==st)V.delete(id);}
function fullStr(a,r,mem){const idx=mem?5:4;let s=r[idx];if(s==null){const f9=mem?(a[9]|FLG.mem):(a[9]&~FLG.mem);s=r[idx]='['+a[0]+','+a[1]+','+a[2]+','+a[3]+','+a[4]+','+a[5]+','+a[6]+','+a[7]+','+a[8]+','+f9+','+a[10]+']';}return s;}
function deltaStr(a,r){return r[6]||(r[6]='['+a[0]+','+a[3]+','+a[4]+','+a[5]+','+a[6]+']');}
function _intArrLen(a){let l=2+Math.max(0,a.length-1);for(let i=0;i<a.length;i++){let v=a[i];if(v<0){l++;v=-v;}l+=v<10?1:v<100?2:v<1000?3:v<10000?4:v<100000?5:v<1000000?6:v<10000000?7:v<100000000?8:v<1000000000?9:10;}return l;}
function peerSeed(s){let h=0;const str=String(s);for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))|0;return Math.abs(h)%12;}
let _SS_ARR=new Int32Array(8192),_SS_ST=1;
const _SP_DV=new Set(),_SP_GQ=new Set(),_SP_CH=[],_SP_DE=[],_SP_KP=[],_SP_DR=[],_SP_CE=[],_SP_CD=[];
function sendSnapP(k,to,items,skey,vp,sg,sgW,sgH,bItems,ownList){const all=k<0,b=all?0:1<<k,key=all?skey:(skey!=null?skey:k);
  NET.sc=NET.sc||{};NET.kf=NET.kf||{};NET.kt=NET.kt||{};NET.pt=NET.pt||{};const sseq=NET.sseq||(NET.sseq={});const sq=(sseq[key]=(sseq[key]|0)+1);
  const full=!(NET.kf[key]>G.t);if(full)NET.kf[key]=G.t+16+(k>=0?((typeof key==='string'?peerSeed(key):(k%8)*1.5)):0);
  const old=NET.sc[key];let c=old;
  if(!c||!c.f)c=NET.sc[key]={f:new Map(),k:new Map(),rkf:null};
  else if(full){if(!c.rkf)c.rkf=new Set();for(const id of c.f.keys())c.rkf.add(id);}
  const rkf=c.rkf;
  const sendKeep=full||!(NET.kt[key]>G.t);if(sendKeep)NET.kt[key]=G.t+.8;
  if(++_SS_ST>2000000000){_SS_ARR.fill(0);_SS_ST=1;}const st=_SS_ST;
  const ch=_SP_CH,de=_SP_DE,keep=_SP_KP,dr=_SP_DR;ch.length=0;de.length=0;keep.length=0;dr.length=0;_SP_DV.clear();let n=0,kfB=0;
  const buf=NET.game&&NET.game.buffered,kfLim=(buf&&buf(to)>6000)?0:(items.length<=120?16000:3400);
  const rawOk=!!(NET.game&&typeof NET.game.emitRaw==='function');
  const step=idx=>{const a=items[idx];if(!all&&!((a[11]|a[12])&b))return;const id=a[0];if(id>=_SS_ARR.length){const na=new Int32Array(Math.max(id+1024,_SS_ARR.length*2));na.set(_SS_ARR);_SS_ARR=na;}if(_SS_ARR[id]===st)return;_SS_ARR[id]=st;n++;
    const mem=!all&&!(a[11]&b),fv=_VFV[idx],kv=_VKV[idx],vr=_VR[idx],curF=fv*2+(mem?1:0),prevF=c.f.get(id);
    if(prevF!==curF){
      if(prevF===undefined&&c.f.size>=20&&kfB>=kfLim)return;
      c.f.set(id,curF);c.k.set(id,kv);if(rkf)rkf.delete(id);
      if(rawOk){const s=fullStr(a,vr,mem);if(prevF===undefined)kfB+=s.length+1;ch.push(s);}
      else{const r=a.slice(0,11);r[9]=mem?(r[9]|FLG.mem):(r[9]&~FLG.mem);if(prevF===undefined)kfB+=60;ch.push(r);}}
    else if(rkf&&rkf.has(id)&&kfB<kfLim){
      rkf.delete(id);c.k.set(id,kv);
      if(rawOk){const s=fullStr(a,vr,mem);kfB+=s.length+1;ch.push(s);}
      else{const r=a.slice(0,11);r[9]=mem?(r[9]|FLG.mem):(r[9]&~FLG.mem);kfB+=60;ch.push(r);}}
    else if(c.k.get(id)!==kv){c.k.set(id,kv);if(rawOk)de.push(deltaStr(a,vr));else de.push([id,a[3],a[4],a[5],a[6]]);}
    else if(sendKeep)keep.push(id);};
  if(vp&&sg&&items.length>160){const pad=220,x0=vp[0]-pad,y0=vp[1]-pad,x1=vp[2]+pad,y1=vp[3]+pad;
    if(bItems)for(let i=0;i<bItems.length;i++)step(bItems[i]);
    if(!all&&ownList&&ownList.length<=200)for(let i=0;i<ownList.length;i++)step(ownList[i]);
    const cx0=Math.max(0,x0>>9),cy0=Math.max(0,y0>>9),cx1=Math.min(sgW-1,x1>>9),cy1=Math.min(sgH-1,y1>>9);
    for(let cy=cy0;cy<=cy1;cy++){const row=cy*sgW;for(let cx=cx0;cx<=cx1;cx++){const cell=sg[row+cx];if(!cell)continue;for(let i=0;i<cell.length;i++){const idx=cell[i],a=items[idx];if(a[3]>=x0&&a[3]<=x1&&a[4]>=y0&&a[4]<=y1)step(idx);}}}}
  else{for(let i=0;i<items.length;i++)step(i);}
  if(old&&old.f&&(old!==c||old.f.size>n)){for(const [id,ov] of old.f)if(id>=_SS_ARR.length||_SS_ARR[id]!==st){if(old===c){c.f.delete(id);c.k.delete(id);if(rkf)rkf.delete(id);}dr.push(id);if(ov%2===0)_SP_DV.add(id);}}
  if(rkf&&!rkf.size)c.rkf=null;
  // a remembered building that died out of this player's sight stays on their map until they see the spot ('gone' queue)
  if(!all&&dr.length&&NET.gq&&NET.gq[k]&&NET.gq[k].length){_SP_GQ.clear();const gq=NET.gq[k];for(let i=0;i<gq.length;i++)_SP_GQ.add(gq[i][0]);for(let i=dr.length-1;i>=0;i--)if(_SP_GQ.has(dr[i]))dr.splice(i,1);}
  const dy=dr.length?snapDrops(dr):null;
  const ivOut=+(NET.snapIv||NET.snapT).toFixed(2);
  const pulse=!(ch.length||de.length||dy||(!keep.length&&sendKeep))&&!(NET.pt[key]>G.t);
  if(ch.length||de.length||dy||sendKeep||pulse)NET.pt[key]=G.t+.2;
  if(rawOk){const baseStr='"t":'+(+G.t.toFixed(2))+',"iv":'+ivOut+',"sq":'+sq+(full?',"f":1':'');
    let firstDr=dy?'"dr":['+dy.dr.join(',')+']':null;
    if(ch.length||de.length||firstDr||(!keep.length&&sendKeep)||pulse){
      if(!ch.length&&!de.length){NET.game.emitRaw(to,'snap','{'+baseStr+(firstDr?','+firstDr:'')+',"e":[]}');}
      else{const emitC=(eArr,dArr)=>{let msg='{'+baseStr;if(firstDr){msg+=','+firstDr;firstDr=null;}msg+=',"e":['+eArr.join(',')+']';if(dArr.length)msg+=',"de":['+dArr.join(',')+']';NET.game.emitRaw(to,'snap',msg+'}');};
        const cE=_SP_CE,cD=_SP_CD;cE.length=0;cD.length=0;let len=firstDr?firstDr.length:0;
        for(let i=0;i<ch.length;i++){const s=ch[i],sl=s.length+1;if(len+sl>3400&&(cE.length||cD.length)){emitC(cE,cD);cE.length=0;cD.length=0;len=0;}cE.push(s);len+=sl;}
        for(let i=0;i<de.length;i++){const s=de[i],sl=s.length+1;if(len+sl>3400&&(cE.length||cD.length)){emitC(cE,cD);cE.length=0;cD.length=0;len=0;}cD.push(s);len+=sl;}
        if(cE.length||cD.length||firstDr)emitC(cE,cD);cE.length=0;cD.length=0;}}
    if(keep.length<=1400){if(keep.length)NET.game.emitRaw(to,'snap','{'+baseStr+',"e":[],"k":['+keep.join(',')+'],"kb":1}');}
    else for(let i=0;i<keep.length;i+=1400)NET.game.emitRaw(to,'snap','{'+baseStr+',"e":[],"k":['+keep.slice(i,i+1400).join(',')+'],"kb":1}');}
  else{const base={t:+G.t.toFixed(2),iv:ivOut,sq};if(to)base.to=to;if(full)base.f=1;
    if(ch.length||de.length||!keep.length&&sendKeep||dy||pulse){
      if(!ch.length&&!de.length)NET.game.emit('snap',Object.assign({},base,dy||{},{e:[]})).catch(()=>{});
      else{let first=dy,cE=[],cD=[],len=first?JSON.stringify(first).length:0;
        const fl=()=>{if(cE.length||cD.length||first){const msg=Object.assign({},base,first||{},{e:cE},cD.length?{de:cD}:{});NET.game.emit('snap',msg).catch(()=>{});first=null;cE=[];cD=[];len=0;}};
        for(let i=0;i<ch.length;i++){const it=ch[i],s=_intArrLen(it)+1;if(len+s>3400&&(cE.length||cD.length))fl();cE.push(it);len+=s;}
        for(let i=0;i<de.length;i++){const it=de[i],s=_intArrLen(it)+1;if(len+s>3400&&(cE.length||cD.length))fl();cD.push(it);len+=s;}fl();}}
    for(let i=0;i<keep.length;i+=1400)NET.game.emit('snap',Object.assign({},base,{e:[],k:keep.slice(i,i+1400),kb:1})).catch(()=>{});}
  // just-died units left out of the drop list are still on this player's screen until their 'die' arrives (dieWho)
  if(!all&&dr.length&&NET.dyC&&_SP_DV.size){const dye=NET.dyC.s;for(let i=0;i<dr.length;i++){const id=dr[i];if(dye.has(id)&&_SP_DV.has(id))dhSet(k).add(id);}}
  ch.length=0;de.length=0;keep.length=0;dr.length=0;}
function dhSet(k){if(NET.dhG!==G){NET.dhG=G;NET.dh=[];}const D=NET.dh;return D[k]||(D[k]=new Set());}
// P2P: one copy per player, so the two visibility masks are folded into that player's 'remembered' flag and dropped
function forPlayer(items,k){const b=1<<k,out=[];for(const a of items){if(!((a[11]|a[12])&b))continue;const c=a.slice(0,11);c[9]=(a[11]&b)?(c[9]&~FLG.mem):(c[9]|FLG.mem);out.push(c);}return out;}
// a player who sees nothing at all (their side was wiped out) still gets an empty snapshot every 0.8 s: it moves their
// clock on, so enemies that were in sight fade out instead of lingering as stale ghosts (it was sent as nothing)
function snapOut(base,ch,first){if(ch.length||first)sendChunks('snap',base,ch,first);else NET.game.emit('snap',{...base,e:[]}).catch(()=>{});}
// first (optional): extra fields carried by the first message only (a snapshot's drop list); sent even with no items
function sendChunks(topic,base,items,first){let cur=[],len=first?JSON.stringify(first).length:0;const flush=()=>{if(cur.length||first){NET.game.emit(topic,first?{...base,...first,e:cur}:{...base,e:cur}).catch(()=>{});first=null;cur=[];len=0;}};
  for(const it of items){const s=JSON.stringify(it).length+1;if(len+s>3500&&cur.length)flush();cur.push(it);len+=s;}flush();}
// Units that leave a player's view are named in that player's next snapshot ('dr': ids only, no position) so their
// screen drops them at once - before, they lingered up to ~1 s until the client's own expiry noticed the silence.
// Anything that just died is left out: its 'die' event (explosion, wreck) is still on its way and removes it.
function snapDrops(dr){if(!dr.length)return null;let c=NET.dyC;if(!c||c.t!==G.t||c.n!==G.out.length){const s=new Set();for(const v of G.out)if(Array.isArray(v)&&v[0]==='die')s.add(v[1]);c=NET.dyC={t:G.t,n:G.out.length,s};}const dy=c.s;
  const o=dr.filter(id=>!dy.has(id));return o.length?{dr:o.slice(0,600)}:null;}
// map-wide state (resource fields, oil derricks, who is out) is built once per flush and sent to a player only when it
// changed since what they last got, or once a second as a refresh - it was resent to everyone 4x a second
const _TG_EMPTY=[];
function teamGlobals(k){const g=NET.tgC;if(!g||g.t!==G.t){const fa=G.fields.map(f=>f.amt|0),oil=G.oil.map(o=>{const cp=o.cp,cn=cp.length,ocp=new Array(cn);for(let i=0;i<cn;i++)ocp[i]=+cp[i].toFixed(1);return[o.owner,ocp,o.dead?1:0,Math.round(o.hp),o.cont?1:0];}),out=G.teams.map(O=>O.out?1:0),lg=lgPack(),sf=G.teams.map(T=>T.reb||T.neutral||!T._upl||!T.sup?-1:Math.round(100*T.charge/T.sup.charge)),gd=G.teams.map(O=>O.gdoc||'');
    const bc=new Array(G.teams.length).fill(0);vsLists();const _tgB=G.vsB||G.ents;for(let i=0;i<_tgB.length;i++){const e=_tgB[i];if(!e.dead&&e.isB&&e.built>=1&&e.kind!=='garrison'&&e.team>=0&&e.team<bc.length&&!G.teams[e.team].reb&&!G.teams[e.team].neutral)bc[e.team]++;}
    let rs=_TG_EMPTY;const rSrc=G.repSt;if(rSrc&&rSrc.length){for(let i=0;i<rSrc.length;i++){const R=rSrc[i];if(!R.dead&&R.t>G.t){if(rs===_TG_EMPTY)rs=[];rs.push([R.team,R.x|0,R.y|0,R.r|0,+(R.t-G.t).toFixed(1)]);}}}
    let wpz=_TG_EMPTY;const wSrc=G.wpZones;if(wSrc&&wSrc.length){for(let i=0;i<wSrc.length;i++){const Z=wSrc[i];if(Z.t>G.t){if(wpz===_TG_EMPTY)wpz=[];wpz.push([Z.team,Z.x|0,Z.y|0,Z.r|0,+(Z.t-G.t).toFixed(1)]);}}}
    let rds=_TG_EMPTY;const r2=G.radScans;if(r2&&r2.length){for(let i=0;i<r2.length;i++){const S=r2[i];if(S.t>G.t){if(rds===_TG_EMPTY)rds=[];rds.push([S.team,S.x|0,S.y|0,S.r|0,+S.a.toFixed(2),+S.arc.toFixed(2),+(S.t-G.t).toFixed(1)]);}}}
    let amc=_TG_EMPTY;const aSrc=G.amCaches;if(aSrc&&aSrc.length){for(let i=0;i<aSrc.length;i++){const c=aSrc[i];if(!c.dead&&c.am>0&&(!c.ttl||c.ttl>G.t)){if(amc===_TG_EMPTY)amc=[];amc.push([c.id|0,c.team,c.x|0,c.y|0,c.am|0,c.amx|0,Math.round(c.hp),c.max|0,c.r|0,c.kind==='cache'?0:c.kind==='air'?1:2,c.stealth?1:0,+(c.cap||0).toFixed(2),c.capT??-1,c.det|0]);}}}
    const tc=typeof tcPack==='function'?tcPack():_TG_EMPTY;
    NET.tgC={t:G.t,v:{fa,oil,out,lg,sf,gd,bc,rs,wpz,rds,amc,tc},js:JSON.stringify([fa,oil,out,lg,sf,gd,bc,rs,wpz,rds,amc,tc])};}
  const C=NET.tgC,S=NET.tgS||(NET.tgS={}),last=S[k];if(last&&last.js===C.js&&G.t-last.t<1)return null;S[k]={js:C.js,t:G.t};return C.v;}
// EW minimap data for this team only (enemy bubbles over its units, ghost contacts, own spoof cooldowns); null when empty
function ewPack(k){const v=ewView(k);return v.j.length||v.g.length||v.cd.length?{j:v.j,g:v.g,cd:v.cd}:null;}
const _CAT_S=new Set(CATS);
function teamEntScan(){const N=G.teams.length,qs=Array.from({length:N},()=>({})),hcs=Array.from({length:N},()=>[]),ucds=Array.from({length:N},()=>[]),fns=new Int32Array(N),fks=Array.from({length:N},()=>({})),hasFort=new Uint8Array(N),gt=G.t;
  vsLists();const B=G.vsB;
  for(let i=0;i<B.length;i++){const e=B[i];if(e.dead)continue;const tid=e.team;if(!(tid>=0&&tid<N))continue;
    if(e.kind==='fort'&&e.built>=1&&!hasFort[tid]){hasFort[tid]=1;if(e.gar){fns[tid]=e.gar.length;const fk=fks[tid],fg=e.gar;for(let j=0;j<fg.length;j++){const u=fg[j];fk[u.kind]=(fk[u.kind]||0)+1;}}}
    if(_CAT_S.has(e.kind)&&((e.q&&e.q.length)||e.rally||(e.surgeT||0)>gt||(e.surgeCd||0)>gt)){const T=G.teams[tid];qs[tid][e.id]=[(e.q||[]).map(it=>[it.kind,+(it.t/prodTime(T,stats(e.ofac||T.fac,it.kind))).toFixed(2),it.c||0]),e.rally?[e.rally.x|0,e.rally.y|0]:0,[Math.max(0,+((e.surgeT||0)-gt).toFixed(1)),Math.max(0,+((e.surgeCd||0)-gt).toFixed(1))]];}}
  const E=G.ents;
  for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||e.isB)continue;const tid=e.team;if(!(tid>=0&&tid<N))continue;
    if(e.kind==='champ')hcs[tid].push([e.id,Math.max(0,+((e.habT||0)-gt).toFixed(1))]);
    if((e.repT||0)>gt||(e.swarmT||0)>gt||(e.wpT||0)>gt||(e.jamT||0)>gt||(e.navbT||0)>gt||(e.radCd||0)>gt||(e.adCd||0)>gt)ucds[tid].push([e.id,Math.max(0,+((e.repT||0)-gt).toFixed(1)),Math.max(0,+((e.swarmT||0)-gt).toFixed(1)),Math.max(0,+((e.wpT||0)-gt).toFixed(1)),Math.max(0,+((e.jamT||0)-gt).toFixed(1)),Math.max(0,+((e.navbT||0)-gt).toFixed(1)),Math.max(0,+((e.radCd||0)-gt).toFixed(1)),Math.max(0,+((e.adCd||0)-gt).toFixed(1))]);}
  return{qs,hcs,ucds,fns,fks};}
function teamMsg(T,pre,withTo,tgKey){let q,hc,ucd,fn,fk;if(pre){q=pre.qs[T.id]||{};hc=pre.hcs[T.id]||[];ucd=pre.ucds[T.id]||[];fn=pre.fns[T.id];fk=pre.fks[T.id];}else{fn=fortN(T.id);fk=fortKinds(T.id);q={};hc=[];ucd=[];for(const e of G.ents){if(e.dead||e.team!==T.id)continue;if(e.isB&&_CAT_S.has(e.kind)&&((e.q&&e.q.length)||e.rally||(e.surgeT||0)>G.t||(e.surgeCd||0)>G.t))q[e.id]=[(e.q||[]).map(i=>[i.kind,+(i.t/prodTime(T,stats(e.ofac||T.fac,i.kind))).toFixed(2),i.c||0]),e.rally?[e.rally.x|0,e.rally.y|0]:0,[Math.max(0,+((e.surgeT||0)-G.t).toFixed(1)),Math.max(0,+((e.surgeCd||0)-G.t).toFixed(1))]];else if(!e.isB){if(e.kind==='champ')hc.push([e.id,Math.max(0,+((e.habT||0)-G.t).toFixed(1))]);if((e.repT||0)>G.t||(e.swarmT||0)>G.t||(e.wpT||0)>G.t||(e.jamT||0)>G.t||(e.navbT||0)>G.t||(e.radCd||0)>G.t||(e.adCd||0)>G.t)ucd.push([e.id,Math.max(0,+((e.repT||0)-G.t).toFixed(1)),Math.max(0,+((e.swarmT||0)-G.t).toFixed(1)),Math.max(0,+((e.wpT||0)-G.t).toFixed(1)),Math.max(0,+((e.jamT||0)-G.t).toFixed(1)),Math.max(0,+((e.navbT||0)-G.t).toFixed(1)),Math.max(0,+((e.radCd||0)-G.t).toFixed(1)),Math.max(0,+((e.adCd||0)-G.t).toFixed(1))]);}}}
  const rq={};for(const c in T.rq)if(T.rq[c])rq[c]=[T.rq[c].key,+(T.rq[c].t/UPG[T.rq[c].key].time).toFixed(2)];
  const pw={};for(const k in T.pw)pw[k]=[Math.ceil(T.pw[k].cd),T.pw[k].lv||1];
  const ac=[];for(let i=0;i<G.teams.length;i++){const O=G.teams[i];if(O.id!==T.id&&ally(O.id,T.id))ac.push([O.id,Math.floor(O.credits)]);}
  const mn=[];if(G.mines&&G.mines.length){const gm=G.mines;for(let i=0;i<gm.length;i++){const mi=gm[i];if(mi.team===T.id||ally(mi.team,T.id)||(mi.dt&&mi.dt[T.id]>G.t))mn.push([mi.x,mi.y,mi.team,mi.nav?1:0,mi.team!==T.id&&!ally(mi.team,T.id)?1:0]);}}
  const dcg=[];if(G.lgd&&G.lgd.ch&&G.lgd.ch.length){const ch=G.lgd.ch;for(let i=0;i<ch.length;i++){const c=ch[i];if(!c.dead&&(c.team===T.id||ally(c.team,T.id)||(c.dt&&c.dt[T.id]>G.t)))dcg.push([c.id,c.x,c.y,c.team,c.bi!=null?c.bi:-1,c.team!==T.id&&!ally(c.team,T.id)?1:0]);}}
  const rv=[];for(let i=0;i<T.reveals.length;i++){const r=T.reveals[i];rv.push([r.x|0,r.y|0,r.r,+r.t.toFixed(1)]);}
  const m={au:bfAuPack(T),c:Math.floor(T.credits),te:[T.teGross|0,T.teUpkeep|0,T.teNet|0,T.teUpkeepPct|0,T.teRallyTi!=null?T.teRallyTi:-1],u:Object.keys(T.upg),ch:+T.charge.toFixed(1),gx:T.gxp,rk:T.rank,sp:T.spent,pw,ct:ctPack(T.id),wx:G.wx?G.wx.k:'clear',mg:NET.gen||0,sb:NET.sbSlot===T.id?1:0,gt:+G.t.toFixed(2),ak:NET.cseq&&NET.peers[T.id]?Math.min((NET.cseq[NET.peers[T.id]]||0),NET.ckAk?(NET.ckAk[T.id]||0):0):0};
  const sn=T.sanc>G.t?+(T.sanc-G.t).toFixed(1):0;if(sn)m.sn=sn;
  const mo=(T.mart||0)>G.t?+(T.mart-G.t).toFixed(1):0;if(mo)m.mo=mo;
  const rb=T.ldDead?-1:((T.rebuy||0)>G.t?+(T.rebuy-G.t).toFixed(1):0);if(rb)m.rb=rb;
  const hb=(T.hrb||0)>G.t?+(T.hrb-G.t).toFixed(1):0;if(hb)m.hb=hb;
  if(T.ld)m.ld=[Math.max(0,+(T.ld.c1-G.t).toFixed(1)),Math.max(0,+(T.ld.c2-G.t).toFixed(1)),Math.max(0,+((T.ld.mm||0)-G.t).toFixed(1))];
  if(hc.length)m.hc=hc;if(ucd.length)m.ucd=ucd;
  if(Object.keys(q).length)m.q=q;if(Object.keys(rq).length)m.rq=rq;
  if(T.gdoc)m.dc=T.gdoc;const dp=T.gperk?Object.keys(T.gperk).join(','):'';if(dp)m.dp=dp;
  if(rv.length)m.rv=rv;if(T.rally)m.rl=[T.rally.x|0,T.rally.y|0];
  if(T.tun.length){m.tn=T.tun.length;const tk=tunKinds(T);if(Object.keys(tk).length)m.tk=tk;}
  if(fn){m.fn=fn;if(fk&&Object.keys(fk).length)m.fk=fk;}
  if(ac.length)m.ac=ac;const ew=ewPack(T.id);if(ew)m.ew=ew;
  if(mn.length)m.mn=mn;if(dcg.length)m.dcg=dcg;
  const tg=teamGlobals(tgKey!=null?tgKey:T.id);if(tg)Object.assign(m,tg);
  const dg=dgPack(T);if(dg)Object.assign(m,dg);const wd=wdPack(T);if(wd)Object.assign(m,wd);const dm=damPack(T);if(dm)Object.assign(m,dm);if(typeof t10Pack==='function'){const t10=t10Pack(T.id);if(t10)m.t10=t10;}if(typeof asymPack==='function'){const as=asymPack(T.id);if(as)m.as=as;}
  if(withTo!==false)m.to=NET.peers[T.id];return m;}
// P2P: everything a player gets in one tick (snapshot chunks, effects, panel) travels as ONE bundle ('b') - about 10
// messages a second per connection instead of ~17-24, less per-message overhead, and effects arrive with their snapshot.
const _NET_B=new Map(),_NET_R=new Map();
function _stripTo(d){const o={};for(const k in d)if(k!=='to')o[k]=d[k];return o;}
function netTick(dt){if(!hostP2P()||MODE!=='host'||!NET.game||!NET.peers)return netTick0(dt);const g=NET.game,real=g.emit,realRaw=g.emitRaw,B=_NET_B,R=realRaw?_NET_R:null;
  B.clear();if(R)R.clear();
  const flB=(to)=>{if(R){const L=R.get(to);if(L&&L.length){realRaw.call(g,to,'b','{"m":['+L.join(',')+']}');L.length=0;}}const L=B.get(to);if(L&&L.length){real.call(g,'b',{to,m:L.slice()}).catch(()=>{});L.length=0;}};
  g.emit=(t,d)=>{const to=d&&typeof d==='object'&&d.to;if(!to||t==='ck')return real.call(g,t,d);
    if(R){let L=R.get(to);if(!L)R.set(to,L=[]);L.push('["'+t+'",'+JSON.stringify(_stripTo(d))+']');if(L.length>=4)flB(to);return Promise.resolve();}
    let L=B.get(to);if(!L)B.set(to,L=[]);L.push([t,_stripTo(d)]);if(L.length>=4)flB(to);return Promise.resolve();};
  if(realRaw)g.emitRaw=(to,t,raw)=>{if(!to)return;let L=R.get(to);if(!L)R.set(to,L=[]);L.push('["'+t+'",'+raw+']');if(L.length>=4)flB(to);};
  try{netTick0(dt);}finally{g.emit=real;if(realRaw)g.emitRaw=realRaw;if(R){for(const [to,L] of R)if(L.length){realRaw.call(g,to,'b','{"m":['+L.join(',')+']}');L.length=0;}}for(const [to,L] of B)if(L.length){real.call(g,'b',{to,m:L.slice()}).catch(()=>{});L.length=0;}}
  if(NET.ckOut)ckFlush();}
function netTick0(dt){if(MODE!=='host'||!NET.game||!G||!NET.peers)return;discTick();NET.snapT-=dt;NET.evT-=dt;NET.teamT-=dt;NET.bT-=dt;
  const live=[],coOn=NET.coPeers&&NET.coPeers.size>0;let hasLive=false,liveM=0;
  for(let k=0;k<NET.peers.length;k++){if(k===ME||!G.teams[k]||G.teams[k].ai||G.teams[k].reb||G.teams[k].neutral)continue;const p=NET.peers[k],co=coOn&&NET.coPeers.get(k);if(p||(co&&co.size)){live.push(k);hasLive=true;if(k>=0&&k<31)liveM|=1<<k;}}
  const SP=NET.specs&&NET.specs.length?NET.specs:null;if(!hasLive&&!SP){if(G.out.length>400)G.out.length=0;return;}try{ckTick(dt,live);}catch(e){}
  // The room allows each sender about 40 messages a second, so with many players the host BROADCASTS one snapshot and
  // one event stream to everyone (each entity tagged with which players can see it, each client keeps only its own)
  // instead of one copy per player; team panels go out round-robin.
  // Delta snapshots: an entity whose state has not changed since the last copy that player got is listed only by id
  // (keeps it alive on their screen); full copies go out only for what changed, plus a full keyframe every 2 s that
  // also repairs anything a dropped message missed. Typical armies are mostly idle, so this cuts traffic several-fold.
  if(NET.snapT<=0){const p2p=hostP2P(),VPs=p2p?(NET.vp||{}):null,items=[],SK=p2p?(NET.sk=NET.sk||new Map()):null;
    let useSg=false;
    if(p2p&&G.ents.length>160){for(let li=0;li<live.length;li++){const k=live[li];if(VPs[NET.peers[k]]){useSg=true;break;}const co=coOn&&NET.coPeers.get(k);if(co&&co.size)for(const cp of co)if(VPs[cp]){useSg=true;break;}if(useSg)break;}
      if(!useSg&&SP)for(let si=0;si<SP.length;si++)if(VPs[SP[si].peer]){useSg=true;break;}}
    const sgW=(MAPW>>9)+2,sgH=(MAPH>>9)+2,sgLen=sgW*sgH;
    let sg=null,bItems=null,ownItems=null;
    if(useSg){sg=NET._sg;if(!sg||sg.length!==sgLen){sg=NET._sg=Array.from({length:sgLen},()=>[]);}else{for(let i=0;i<sgLen;i++)if(sg[i].length)sg[i].length=0;}bItems=[];ownItems=[];}
    const E=G.ents,en=E.length;
    for(let i=0;i<en;i++){const e=E[i];if(e.dead)continue;
      let em=e._vsm;if(!(em>=0)){em=0;if(e.vs)for(let li=0;li<live.length;li++){const lk=live[li];if(e.vs[lk])em|=1<<lk;}}
      const tmBit=(e.team>=0&&e.team<31)?(1<<e.team):0,vm=(em|tmBit)&liveM,mm=e.isB?(((e.sn|0)&liveM)&~vm):0;
      if(!vm&&!mm&&!SP)continue;if(SK&&(vm||mm))skNote(SK,e,vm,mm,live);const a=encEnt(e,false,vm,mm);const idx=items.length;items.push(a);
      if(useSg){if(e.isB)bItems.push(idx);else{const t=a[2];(ownItems[t]||(ownItems[t]=[])).push(idx);const cx=Math.max(0,Math.min(sgW-1,a[3]>>9)),cy=Math.max(0,Math.min(sgH-1,a[4]>>9));sg[cy*sgW+cx].push(idx);}}}
    const iv=p2p?.1:Math.max(.2,Math.min(.6,Math.ceil(items.length/150)*.1));NET.snapIv=iv;NET.snapT=Math.max(.02,Math.min(iv,NET.snapT+iv));
    if(p2p){verItems(items);const buf=NET.game.buffered;
      for(let li=0;li<live.length;li++){const k=live[li],to=NET.peers[k];if(to&&(!buf||buf(to)<=12000)){sendSnapP(k,to,items,k,VPs[to],sg,sgW,sgH,bItems,ownItems?ownItems[k]:null);(NET.snapTo=NET.snapTo||[])[k]=G.t;}
        const co=coOn&&NET.coPeers.get(k);if(co&&co.size)for(const cp of co){if(buf&&buf(cp)>12000)continue;sendSnapP(k,cp,items,'c:'+cp,VPs[cp],sg,sgW,sgH,bItems,ownItems?ownItems[k]:null);}}
      if(SP)for(let si=0;si<SP.length;si++){const s=SP[si];if(buf&&buf(s.peer)>12000)continue;sendSnapP(-1,s.peer,items,'s:'+s.peer,VPs[s.peer],sg,sgW,sgH,bItems,null);}}
    else sendSnap('all',null,items);}
  if(NET.evT<=0){NET.evT=hostP2P()?.1:.15;let evs=G.out;G.out=[];
    // P2P: one filtered stream per player (sendEvtP2P); room mode: one broadcast stream as before
    if(hostP2P()){if(SP&&evs.length)specEvts(evs,SP);sendEvtP2P(evs,live);}else if(evs.length){let len=JSON.stringify(evs).length;if(len>3400){const imp=evs.filter(v=>v[0]!=='muz'&&v[0]!=='tr');const lo=evs.filter(v=>v[0]==='muz'||v[0]==='tr');evs=imp;len=JSON.stringify(evs).length;for(const v of lo){const s=JSON.stringify(v).length+1;if(len+s>3400)break;evs.push(v);len+=s;}}
    if(JSON.stringify(evs).length>3400)sendChunks('evt',{},evs);else if(evs.length)NET.game.emit('evt',{e:evs}).catch(()=>{});}}
  let pre=null;const rawOk=typeof NET.game.emitRaw==='function',rawHeads=rawOk&&SP?{}:null;
  if(NET.teamT<=0&&live.length){const baseIv=coOn?.3:.25,per=hostP2P()?Math.min(live.length,2):Math.min(live.length,3);NET.teamT=hostP2P()?(baseIv*per/live.length):baseIv;NET.trr=NET.trr||0;
    if(!NET._tePre||NET._teG!==G||G.t>=NET._teEnd){NET._tePre=teamEntScan();NET._teG=G;NET._teEnd=G.t+baseIv-.02;}pre=NET._tePre;
    for(let n=0;n<per;n++){const k=live[(NET.trr++)%live.length];const baseM=teamMsg(G.teams[k],pre,false);const prim=NET.peers[k];
      if(rawOk){delete baseM.ak;const sb=baseM.sb?1:0;delete baseM.sb;const head=JSON.stringify(baseM).slice(0,-1);
        if(rawHeads){const spS=NET.tgS&&NET.tgS['sp:'+k],C=NET.tgC;if(baseM.fa!==undefined){rawHeads[k]=head;NET.tgS['sp:'+k]=NET.tgS[k];}else if(spS&&C&&spS.js===C.js&&G.t-spS.t<1)rawHeads[k]=head;}
        if(prim){const ak=NET.cseq?Math.min((NET.cseq[prim]||0),NET.ckAk?(NET.ckAk[k]||0):0):0;NET.game.emitRaw(prim,'team',head+',"sb":'+sb+',"ak":'+ak+'}');}
        const co=coOn&&NET.coPeers.get(k);if(co&&co.size)for(const cp of co){const ak=(NET.cseq&&NET.cseq[cp])||0;NET.game.emitRaw(cp,'team',head+',"sb":'+sb+',"ak":'+ak+'}');}}
      else{if(prim)NET.game.emit('team',Object.assign({},baseM,{to:prim})).catch(()=>{});
        const co=coOn&&NET.coPeers.get(k);if(co&&co.size)for(const cp of co)NET.game.emit('team',Object.assign({},baseM,{ak:(NET.cseq&&NET.cseq[cp])||0,to:cp})).catch(()=>{});}}}
  if(SP){NET.specTT=(NET.specTT||0)-dt;if(NET.specTT<=0){NET.specTT=hostP2P()?.5:1;if(!pre)pre=teamEntScan();
    for(const s of SP){const T=G.teams[s.sv];if(!T)continue;
      if(rawOk){let head=rawHeads[s.sv];if(!head){const m=teamMsg(T,pre,false,'sp:'+s.sv);delete m.ak;delete m.sb;head=rawHeads[s.sv]=JSON.stringify(m).slice(0,-1);}NET.game.emitRaw(s.peer,'team',head+',"sb":0,"ak":0}');}
      else NET.game.emit('team',Object.assign(teamMsg(T,pre,false,'sp:'+s.sv),{to:s.peer,sb:0,ak:0})).catch(()=>{});}}}
  if(!hostP2P()&&NET.ckOut)ckFlush();}

/* ---------- host: per-player event streams (P2P only) ----------
   In P2P every player is sent their own copy of the event stream anyway, so each copy carries only what that player
   could perceive: effects inside their own or an ally's vision, messages addressed to them, their side's general's
   powers, and the few global announcements. Fights in the fog no longer reach (or give away) anyone who cannot see
   them. Vision is a coarse grid of team bitmasks rebuilt at each 0.15 s flush from the same sources as updateVis:
   every unit's and building's sight radius (shared with allies), each team's own reveals, plus the cell of anything a
   team currently sees (counter-battery reveals and the like). One lookup answers for all players at once. */
const VG={c:64,w:0,h:0,a:null,b:null,bg:null,bw:0,bh:0,bcnt:-1,bh1:0,bh2:0,t:-1,g:null,cnt:-1,h1:0,h2:0,AM:[]};
function visGrid(){if(VG.g===G&&VG.t===G.t&&VG.a)return;const c=VG.c,w=Math.ceil(MAPW/c)+1,h=Math.ceil(MAPH/c)+1,N=G.teams.length,AM=VG.AM;AM.length=N;
  let h1=N|0,h2=(w*73856093^h*19349663)|0,cnt=0,bh1=h1,bh2=h2,bcnt=0;
  for(let i=0;i<N;i++){let m=0;for(let j=0;j<N;j++)if(sameTm(i,j))m|=1<<j;AM[i]=m;h1=Math.imul(h1^m,0x9e3779b1);bh1=h1;}
  const E=G.ents;for(let i=0,n=E.length;i<n;i++){const e=E[i];if(e.dead||!(e.team>=0&&e.team<N))continue;cnt++;
    const r=Math.round(e._vr||visR(e))|0,ex=e.x>>5,ey=e.y>>5;
    let vm=e._vsm;if(!(vm>=0)){vm=0;if(e.vs)for(let k=0;k<N;k++)if(e.vs[k])vm|=1<<k;}
    h1=Math.imul(h1^e.id,0x85ebca6b);h1=Math.imul(h1^(ex^(ey<<12)),0xc2b2ae35);h1=Math.imul(h1^(r^(e.team<<16)^(vm<<20)),0x27d4eb2f);
    h2=Math.imul(h2^(e.id+ex*31+ey*131),0x165667b1);h2=Math.imul(h2^(r+vm*17+e.team*7),0x9e3779b1);
    if(e.isB){bcnt++;bh1=Math.imul(bh1^e.id,0x85ebca6b);bh1=Math.imul(bh1^(ex^(ey<<12)),0xc2b2ae35);bh1=Math.imul(bh1^(r^(e.team<<16)),0x27d4eb2f);bh2=Math.imul(bh2^(e.id+ex*31+ey*131+r),0x165667b1);}}
  for(let i=0;i<N;i++){const rv=G.teams[i].reveals;if(rv&&rv.length)for(let j=0;j<rv.length;j++){const r=rv[j];cnt++;
    const rx=Math.round(r.x)|0,ry=Math.round(r.y)|0,rr=Math.round(r.r)|0;
    h1=Math.imul(h1^(rx^(ry<<10)^(rr<<20)^i),0x9e3779b1);h2=Math.imul(h2^(rx*17+ry*31+rr+i),0x85ebca6b);}}
  if(VG.g===G&&VG.a&&VG.w===w&&VG.h===h&&VG.cnt===cnt&&VG.h1===h1&&VG.h2===h2){VG.t=G.t;return;}
  if(!VG.a||VG.w!==w||VG.h!==h){VG.a=new Uint8Array(w*h);VG.b=new Uint8Array(w*h);VG.w=w;VG.h=h;VG.bg=null;}
  const a=VG.a,bArr=VG.b;
  // a cell counts as seen when its centre is within sight radius + half a cell (the client's own fog hole is drawn 8%
  // wider than the sight radius with a soft edge, so this matches what the player actually sees within a few metres)
  const disc=(target,x,y,R,m)=>{if(!m||!(R>0))return;const R2=(R+c*.5)**2,x0=Math.max(0,Math.floor((x-R)/c)),x1=Math.min(w-1,Math.floor((x+R)/c)),y0=Math.max(0,Math.floor((y-R)/c)),y1=Math.min(h-1,Math.floor((y+R)/c));
    for(let cy=y0;cy<=y1;cy++){const dy=(cy+.5)*c-y,dy2=dy*dy;if(dy2>R2)continue;const lim=Math.sqrt(R2-dy2);let cx0=Math.max(x0,Math.floor((x-lim)/c-.5)),cx1=Math.min(x1,Math.ceil((x+lim)/c-.5));
      while(cx0<=cx1&&((cx0+.5)*c-x)**2+dy2>R2)cx0++;while(cx1>=cx0&&((cx1+.5)*c-x)**2+dy2>R2)cx1--;
      const row=cy*w;for(let cx=cx0;cx<=cx1;cx++)target[row+cx]|=m;}};
  if(VG.bg!==G||VG.bw!==w||VG.bh!==h||VG.bcnt!==bcnt||VG.bh1!==bh1||VG.bh2!==bh2){bArr.fill(0);
    for(let i=0,n=E.length;i<n;i++){const e=E[i];if(!e.dead&&e.isB&&e.team>=0&&e.team<N)disc(bArr,e.x,e.y,e._vr||visR(e),AM[e.team]);}
    VG.bg=G;VG.bw=w;VG.bh=h;VG.bcnt=bcnt;VG.bh1=bh1;VG.bh2=bh2;}
  a.set(bArr);
  for(let i=0,n=E.length;i<n;i++){const e=E[i];if(e.dead||!(e.team>=0&&e.team<N))continue;if(!e.isB)disc(a,e.x,e.y,e._vr||visR(e),AM[e.team]);
    let m=e._vsm;if(!(m>=0)){m=0;if(e.vs)for(let k=0;k<N;k++)if(e.vs[k])m|=1<<k;}
    const cx=Math.floor(e.x/c),cy=Math.floor(e.y/c);if(m&&cx>=0&&cy>=0&&cx<w&&cy<h)a[cy*w+cx]|=m;}
  for(const T of G.teams)for(const r of T.reveals||[])disc(a,r.x,r.y,r.r,1<<T.id);VG.g=G;VG.t=G.t;VG.cnt=cnt;VG.h1=h1;VG.h2=h2;}
// bitmask of the teams that see any part of the circle (x,y,m)
function visAt(x,y,m){const c=VG.c,w=VG.w,h=VG.h,a=VG.a,cx=Math.floor(x/c),cy=Math.floor(y/c);
  if(!(m>c*.5))return cx>=0&&cy>=0&&cx<w&&cy<h?a[cy*w+cx]:0;
  const r=Math.ceil(m/c),M2=(m+c*.5)**2;let o=0;
  for(let j=Math.max(0,cy-r),j1=Math.min(h-1,cy+r);j<=j1;j++)for(let i=Math.max(0,cx-r),i1=Math.min(w-1,cx+r);i<=i1;i++){const dx=(i+.5)*c-x,dy=(j+.5)*c-y;if(dx*dx+dy*dy<=M2)o|=a[j*w+i];}return o;}
// who gets each kind of event (v = [type,...FXH args]); anything not listed (end, elim, oilDry, new types) goes to all
function evWho(v){const AM=VG.AM,own=v.own!=null?AM[v.own]|0:0;
  switch(v[0]){
    case 'muz':return visAt(v[1],v[2],v[5]>=13?60:20);                     // gun position; big guns throw smoke and dust
    case 'tr':case 'pj':return visAt(v[1],v[2],16)|visAt(v[4],v[5],16);     // either end in sight: you see it fly in/out
    case 'salvo':return visAt(v[1],v[2],30)|visAt(v[4],v[5],60);
    case 'boom':return own|visAt(v[1],v[2],Math.min(400,20+(+v[3]||0)*(v[4]?2.5:1.5)));  // fireball, smoke column and flash reach past the fog edge
    case 'hack':return visAt(v[1],v[2],40);
    case 'ramp':return visAt(v[2],v[3],60);
    case 'roll':return visAt(v[3],v[4],90);
    case 'dj':return visAt(v[1],v[2],80);
    case 'rico':return visAt(v[3],v[4],30);
    case 'flag':return own|visAt(v[1],v[2],40);                                // martyr banner: its side and whoever sees the spot
    case 'rank':return visAt(v[3],v[4],30);
    case 'chf':return visAt(v[1],v[2],40);
    case 'flare':return 255;                                                 // everyone sees a flare go up
    case 'br':return 255;                                                    // bridge collapse / repair is global (changes passability)
    case 'ping':case 'heal':case 'smoke':case 'halo':return own|visAt(v[1],v[2],+v[3]||0);
    case 'vig':return own;
    case 'strike':return v[5]?255:own|visAt(v[1],v[2],(+v[4]||0)+40);      // superweapon-class warnings are global (alarm + "inbound" log)
    case 'bmis':return visAt(v[1],v[2],120);                                 // only where the launch is seen: never hands out the silo's position
    case 'plane':{const sx=v[1],sy=v[2],tx=v[3],ty=v[4],L=Math.hypot(tx-sx,ty-sy)||1,E=L*6/2.6,n=Math.min(24,Math.ceil(E/200));let m=AM[v[5]]|0;
      for(let i=0;i<=n;i++){const u=i/n*E/L;m|=visAt(sx+(tx-sx)*u,sy+(ty-sy)*u,150);}return m;}   // its whole flight path
    case 'toss':{const e=G.byId.get(v[1]);if(!e||e.dead||!e.vs)return 0;let m=AM[e.team]|0;for(let k=0;k<e.vs.length;k++)if(e.vs[k])m|=1<<k;return m;}
    case 'txt':{const t=v[4],w=v[5];let m=(t>=0?1<<t:0)|(w>=0?1<<w:0);if(w===-2)m|=(AM[t]|0)|visAt(v[1],v[2],0);return m;}
    case 'log':return v[1]>=0?1<<v[1]:0;
    case 'give':return (1<<v[1])|(1<<v[2]);
    case 'mping':case 'mdraw':case 'say':return ctMask(v[1]);                  // pings, drawings and quick lines: the sender's team only
    case 'cfo':return (1<<v[1])|(1<<v[2]);case 'cfs':case 'cfb':return (1<<v[1])|(1<<v[2]);
    case 'mw':return visAt(v[1],v[2],60)|visAt(v[3],v[4],60);
    case 'dbeam':return 255;
    case 'taunt':return v[2]>=0?(1<<v[2]):255;
    default:return 255;}}
// what each player was last sent of an entity: r.t[k] = when it was last in k's snapshot as visible, r.m = players
// that hold it as a remembered (fogged) building
function skNote(SK,e,vm,mm,live){let r=SK.get(e.id);if(!r)SK.set(e.id,r={t:[],m:0,s:0});for(const k of live)if(vm&(1<<k))r.t[k]=G.t;r.m|=mm;r.s=G.t;}
// 'die' goes to everyone who sees the spot, and to anyone who still has that entity on screen: it is in the last
// snapshot cache for that player (NET.sc[k]; a snapshot skipped for a congested link leaves it there), or it was
// dropped from that cache only because it had just died (dhSet). A unit that walked out of sight was already named in
// that player's drop list, so it dying later in the fog shows them nothing (8.5 s covers the client's absolute expiry).
// A remembered building never expires on the client, so if it dies out of sight it is queued as a silent 'gone'.
function dieWho(v,live){const id=v[1],x=v[2],y=v[3],ki=v[4],isB=v[5];let m=visAt(x,y,isB?120:30);const r=NET.sk&&NET.sk.get(id);
  const dh=NET.dhG===G?NET.dh:null;let held=0;if(dh)for(const k of live)if(dh[k]&&dh[k].delete(id))held|=1<<k;
  if(r){NET.sk.delete(id);const sc=NET.sc||{};for(const k of live){const b=1<<k;if(m&b)continue;const t=r.t[k],fk=sc[k]&&(sc[k].f?sc[k].f.get(id):sc[k].get(id));
    if(t!=null&&((held&b)||fk%2===0)&&G.t-t<=8.5)m|=b;
    else if(isB&&(r.m&b)){const q=NET.gq[k]=NET.gq[k]||[];q.push([id,x,y,ki]);if(q.length>300)q.shift();}}}
  return m;}
// a city block collapsing changes the map (passability, cover), so every player must get it eventually: now if they see
// it, otherwise quietly (no explosion) once they do
function civWho(v,live){const c=G.civ&&G.civ[v[1]];if(!c)return 255;const m=visAt(c.x,c.y,60);for(const k of live)if(!(m&(1<<k)))(NET.civQ[k]=NET.civQ[k]||[]).push(v[1]);return m;}
function evXY(v){const k=v[0];if(k==='muz'||k==='tr'||k==='pj'||k==='salvo'||k==='boom'||k==='smoke'||k==='heal'||k==='halo'||k==='hack'||k==='flag'||k==='chf'||k==='dj'||k==='mw'||(k==='ping'&&v[4]!=='s'))return[v[1],v[2]];if(k==='ramp')return[v[2],v[3]];if(k==='roll'||k==='rank'||k==='rico')return[v[3],v[4]];return null;}
function evInVp(xy,vp){if(!xy||!vp)return true;return xy[0]>=vp[0]-220&&xy[0]<=vp[2]+220&&xy[1]>=vp[1]-220&&xy[1]<=vp[3]+220;}
function evEmitList(to,L,rawOk){const cap=6200;let len=1,out=L;
  for(let i=0;i<L.length;i++)len+=L[i][1].length+1;
  if(len>cap){out=[];len=1;const lo=[];for(const x of L){const k=x[0][0];if(k==='muz'||k==='tr'||k==='smoke')lo.push(x);else{out.push(x);len+=x[1].length+1;}}
    for(const x of lo){if(len+x[1].length+1>cap)break;out.push(x);len+=x[1].length+1;}}
  if(!out.length)return;
  if(rawOk){let cur=[],cl=0;const flush=()=>{if(cur.length){NET.game.emitRaw(to,'evt','{"e":['+cur.join(',')+']}');cur=[];cl=0;}};
    for(const x of out){const s=x[1],sl=s.length+1;if(cl+sl>cap&&cur.length)flush();cur.push(s);cl+=sl;}flush();}
  else{const e=out.map(x=>x[0]);if(len>cap)sendChunks('evt',{to},e);else NET.game.emit('evt',{e,to}).catch(()=>{});}}
function sendEvtP2P(evs,live){const gq=NET.gq=NET.gq||[],vq=NET.civQ=NET.civQ||[];let lm=0,pend=evs.length;
  for(const k of live){lm|=1<<k;pend+=(gq[k]||[]).length+(vq[k]||[]).length;}if(!pend)return;
  visGrid();const per=[];for(const k of live)per[k]=[];
  for(const v of evs){if(!Array.isArray(v))continue;const m=(v[0]==='die'||v[0]==='gone'?dieWho(v,live):v[0]==='civd'?civWho(v,live):evWho(v))&lm;if(!m)continue;
    const s=JSON.stringify(v),xy=evXY(v);for(const k of live)if(m&(1<<k))per[k].push([v,s,xy]);}
  const rawOk=!!(NET.game&&typeof NET.game.emitRaw==='function'),VPs=NET.vp||{};
  for(const k of live){const b=1<<k,L=per[k],add=v=>L.push([v,JSON.stringify(v),evXY(v)]);
    if(gq[k]&&gq[k].length)gq[k]=gq[k].filter(g=>{if(!(visAt(g[1],g[2],40)&b))return true;add(['gone',...g]);return false;});
    if(vq[k]&&vq[k].length)vq[k]=vq[k].filter(i=>{const c=G.civ&&G.civ[i];if(!c)return false;if(!(visAt(c.x,c.y,60)&b))return true;add(['civd',i,1]);return false;});
    if(!L.length)continue;
    const prim=NET.peers&&NET.peers[k];if(prim){const vp=VPs[prim];evEmitList(prim,vp?L.filter(x=>evInVp(x[2],vp)):L,rawOk);}
    const co=NET.coPeers&&NET.coPeers.get(k);if(co&&co.size)for(const cp of co){const vp=VPs[cp];evEmitList(cp,vp?L.filter(x=>evInVp(x[2],vp)):L,rawOk);}}
  if(NET.sk&&!(NET.skP>G.t)){NET.skP=G.t+5;for(const [id,r] of NET.sk)if(G.t-r.s>15&&!G.byId.has(id))NET.sk.delete(id);}}

/* ---------- spectators (Abdullah 2026-11-03): friends watch an online battle, at most SPEC_MAX at a time ----------
   A spectator is a connection that greets with hi.sp. It is never in NET.peers, so it has no side, its orders are never
   read (hostCmd/hostPres look sides up in NET.peers), it never gets checkpoints and so can never be the standby or the
   next host (ckTick only picks from the players). The host sends each spectator the whole battle - every unit and
   building with nothing hidden (sendSnapP k=-1), every effect, and the team panel of the side they follow (sv) - from
   copies of what it already builds for the players, so a spectator joining or leaving changes nothing for them.
   Lobby bookkeeping is the host's own (NET.onSpec: the browser lobby in 07-net, the server's BattleHost.spec). */
const SPEC_MAX=4;
function specIs(peer,pr){if(teamOfPeer(peer)>=0)return false;if(pr&&pr.hi&&typeof pr.hi==='object'&&pr.hi.sp){(NET.isSpec=NET.isSpec||{})[peer]=1;return true;}return !!(NET.isSpec&&NET.isSpec[peer]);}
function specOf(peer){return (NET.specs||[]).find(s=>s.peer===peer)||null;}
// the battle is running: add the spectator (if there is room) and send them the battle's start
function specJoin(peer){if(MODE!=='host'||!G||!NET.startInfo||!NET.game)return false;if(teamOfPeer(peer)>=0)return false;NET.specs=NET.specs||[];
  if(!specOf(peer)){if(NET.specs.length>=SPEC_MAX){NET.game.emit('lobby',{n:0,to:peer,full:1,spec:1}).catch(()=>{});return false;}NET.specs.push({peer,sv:0});}
  const si=NET.startInfo,st=Object.assign(Array.isArray(si.st)?{st:si.st}:{},Array.isArray(si.pc)?{pc:si.pc}:{});
  NET.game.emit('start',Object.assign({pv:st.st?NET_PVS:NET_PV,seed:si.seed,facs:si.facs,slot:0,to:peer,map:si.map,tm:si.tm,w:si.w|0,bm:si.bm?1:0,sp:1},ME<0||si.sv?{sv:1}:{},st)).catch(()=>{});
  if(NET.kf)NET.kf['s:'+peer]=0;if(NET.tgS)delete NET.tgS['sp:0'];return true;}
function specGone(peer){if(NET.isSpec)delete NET.isSpec[peer];if(!NET.specs)return;const i=NET.specs.findIndex(s=>s.peer===peer);if(i<0)return;NET.specs.splice(i,1);
  const k='s:'+peer;for(const m of ['sc','kf','kt','sseq'])if(NET[m])delete NET[m][k];if(NET.vp)delete NET.vp[peer];if(NET.lastKrT)delete NET.lastKrT[peer];if(NET.onSpecGone)try{NET.onSpecGone(peer);}catch(e){}}
function specPres(q,pr){const peer=q.peer;if(!pr||typeof pr!=='object')return;const now=performance.now();
  if(pr.hi&&typeof pr.hi==='object'&&(NET.lastHi||{})[peer]!==pr.hi.n){(NET.lastHi=NET.lastHi||{})[peer]=pr.hi.n;if(NET.onSpec)NET.onSpec(peer);else if(MODE==='host')specJoin(peer);}
  if(typeof pr.pg==='number'&&Number.isFinite(pr.pg)&&(NET.lastPg||{})[peer]!==pr.pg&&NET.game){(NET.lastPg=NET.lastPg||{})[peer]=pr.pg;NET.game.emit('pong',{to:peer,t:pr.pg}).catch(()=>{});}
  const s=specOf(peer);if(!s)return;if(typeof pr.sv==='number'&&Number.isInteger(pr.sv)&&G&&pr.sv>=0&&pr.sv<G.teams.length&&!G.teams[pr.sv].reb&&!G.teams[pr.sv].neutral){const nv=pr.sv|0;if(s.sv!==nv){s.sv=nv;if(NET.tgS)delete NET.tgS['sp:'+nv];}}
  if(pr.vp!==undefined){const vp=parseVp(pr.vp);if(vp)(NET.vp=NET.vp||{})[peer]=vp;}
  if(typeof pr.kr==='number'&&Number.isFinite(pr.kr)&&(NET.lastKr||{})[peer]!==pr.kr){(NET.lastKr=NET.lastKr||{})[peer]=pr.kr;const lkt=(NET.lastKrT=NET.lastKrT||{})[peer]||0;if(now-lkt>=1500){NET.lastKrT[peer]=now;if(NET.kf)NET.kf['s:'+peer]=0;}}}
// every effect to every spectator (same ~3.4 KB budget per flush as a player's stream: muzzle flashes / tracers go first)
function specEvts(evs,SP){let L=[];for(const v of evs){if(!Array.isArray(v))continue;L.push([v,JSON.stringify(v),evXY(v)]);}if(!L.length)return;
  const rawOk=!!(NET.game&&typeof NET.game.emitRaw==='function'),VPs=NET.vp||{};
  for(const s of SP){const vp=VPs[s.peer];evEmitList(s.peer,vp?L.filter(x=>evInVp(x[2],vp)):L,rawOk);}}

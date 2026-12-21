/* ================= MULTIPLAYER: lobby + host-authoritative sync over the artifact room ================= */
// Address of the World War 3 servers (server/ in the repo, Cloudflare), e.g. 'https://ww3-servers.<name>.workers.dev'.
// Empty = no servers: the online edition works exactly as before (public PeerJS broker, P2P only). Read by the
// online-edition shim in the page shell (game list, relay rooms, TURN logins); unused in the claude.ai artifact.
const WW3_SERVER_URL='https://ww3-servers.abdullah-haidar5.workers.dev';
// Multiplayer messages need at least Contributor access to this game: anyone the owner invited from the Share menu
// as Contributor or Editor can play; plain view-only visitors can watch the lobby but cannot join or host.
function cancelHost(){leaveNet();if(NET._prevMap&&MAPS[NET._prevMap]){const pm=NET._prevMap;setup.map=pm;setup.slot=-1;setup.st=[];setup.stK=null;const ms=$('mapSel');if(ms&&[...ms.options].some(o=>o.value===pm))ms.value=pm;}NET._prevMap=null;renderGames();}
function noPerm(){$('mpstatus').innerHTML='';const d=document.createElement('div');d.className='empty';d.textContent='Starting a battle needs edit access to this game. You can still join a battle someone else started: pick it from the list and press Join. To start one, ask the game\'s owner to give you Editor access from the Share menu.';$('mpstatus').append(d);}
// the multiplayer buttons: Play online / New battle while on the menu, Leave while in a battle's lobby
function mpIn(on){for(const id of ['host','playOnline'])if($(id))$(id).hidden=!!on;if($('cancelHost'))$('cancelHost').hidden=!on;}
async function netInit(){
  const st=$('mpstatus');
  try{if(typeof claude!=='undefined'&&claude.use)NET.room=await claude.use('room');}catch(e){}
  if(!NET.room){$('games').innerHTML='<div class="empty">Multiplayer works when this game is opened from its claude.ai link. Skirmish works everywhere.</div>';$('host').disabled=true;if($('playOnline'))$('playOnline').disabled=true;return;}
  try{NET.user=await claude.use('user');}catch(e){}
  NET.room.onPeers(()=>renderGames(),()=>{$('games').innerHTML='<div class="empty">Multiplayer is unavailable for this viewer.</div>';$('host').disabled=true;if($('playOnline'))$('playOnline').disabled=true;});
  // the old remembered "where your battle runs" choice is gone: battles start on the game's servers when they can
  try{localStorage.removeItem('ww3_hostOn');}catch(e){}
  renderGames();pwField();
  if($('jbtn')){$('jbtn').onclick=()=>{initAudio();joinByCode($('jcode').value);};$('jcode').onkeydown=e=>{if(e.key==='Enter'){initAudio();joinByCode($('jcode').value);}};}
  try{const h=(location.hash||'')+' '+(document.referrer||'');const c=codeFrom(h.includes('join=')?h:'');const pw=window.WW3_P2P?pwFrom(location.hash):null;
    // an invite link's password (#join=<code>&pw=<password>, fragment only) is taken off the address bar at once
    if(pw!=null)try{history.replaceState(null,'',location.href.split('#')[0]+'#join='+(c||''));}catch(e){}
    if(c){$('jcode').value=c.toUpperCase();try{glLanding(c);}catch(e){}setTimeout(()=>joinByCode(c,true,pw),1500);}}catch(e){}
}
async function renderGames(){if(!NET.room)return;const el=$('games');const all=NET.room.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.g&&(p.presence.g.s==='open'||p.presence.g.s==='full')&&FKEYS.includes(p.presence.g.f));
  // open lobbies first (fullest first, so games fill up), then battles already under way
  const ps=all.filter(p=>p.presence.g.s==='open').sort((x,y)=>(y.presence.g.n|0)-(x.presence.g.n|0)),busy=all.filter(p=>p.presence.g.s==='full');
  if(!all.length){el.innerHTML=`<div class="empty">${NET.code?'Your battle is open. Waiting for players to join…':window.WW3_P2P?'No open games right now. Press Play online to start one, or type a friend\'s game code below.':'No open games right now. Press Play online to start one and share this game with a friend.'}</div>`;return;}
  let names={};try{if(NET.user){const ids=all.map(p=>p.by).filter(Boolean);if(ids.length)names=await NET.user.profiles(ids);}}catch(e){}
  el.innerHTML='';const hd=document.createElement('div');hd.className='empty';hd.textContent=`${ps.length} open game${ps.length===1?'':'s'} · ${busy.length} in progress`;el.append(hd);
  for(const p of [...ps,...busy]){const g=p.presence.g,row=document.createElement('div');row.className='game';const nm=(p.by&&names[p.by]&&names[p.by].name)||(p.isMe?'You (other tab)':window.WW3_P2P&&g.c?'game '+String(g.c).toUpperCase():'A player');
    const info=document.createElement('div');const b=document.createElement('b');b.textContent=(g.pw?'🔒 ':'')+'Battle · '+FACTIONS[g.f].name;if(g.pw)b.title='Password protected: you need the password to join';const s=document.createElement('span');s.textContent=` · ${nm} · ${(MAPS[g.m]||MAPS.strait).name} · ${g.n||1}${g.s==='full'?'':'/'+(g.mx||8)} players`;info.append(b,s);
    // a battle under way that this tab was playing in (its reconnect token survives a page reload): Rejoin gets the army back
    let mine=false;if(g.s==='full'&&window.WW3_P2P&&g.c)try{mine=!!sessionStorage.getItem('ww3_tok_'+g.c);}catch(e){}
    const btn=document.createElement('button');btn.textContent=mine?'Rejoin':g.s==='full'?'In battle':'Join';btn.disabled=!!NET.code||!!NET.game||(g.s==='full'&&!mine);btn.onclick=()=>{initAudio();NET.wantSpec=0;if(mine){joinByCode(g.c,false,'');return;}if(g.pw)askPw(p);else joinGame(p);};row.append(info,btn);
    // spectators (Abdullah 2026-11-03): watch any battle that supports it, lobby or under way, up to SPEC_MAX at a time (not password games)
    if(g.sp&&!g.pw&&!mine){const w=document.createElement('button');w.className='ghost';w.textContent=(g.ns|0)>=SPEC_MAX?'👁 Full':'👁 Watch';w.title='Watch this battle as a spectator: no army, you see everything';w.disabled=!!NET.code||!!NET.game||(g.ns|0)>=SPEC_MAX;w.onclick=()=>{initAudio();NET.wantSpec=1;joinGame(p).then(r=>{if(r!==true)NET.wantSpec=0;});};row.append(w);}
    el.append(row);}}
const GAME_URL=window.WW3_P2P?(()=>{try{const r=document.referrer||'';if(/itch\.io/.test(r))return r.split('#')[0];}catch(e){}return location.href.split('#')[0];})():'https://claude.ai/artifact/Qt3bimPhr31eZEUpqndGUi';
const AI_LEVELS=['Easy','Medium','Hard','Brutal'];// computer player levels shown in the lobby's slot menus
function lobbyCode(){return (NET.code&&NET.code!=='join'?NET.code:NET.jcode)||'';}
// a password-protected game's invite carries the password in the link's fragment (#…&pw=, never sent to any server),
// so a friend joins in one tap; the text also spells it out for anyone typing the code
// the invite points at join.html (own Discord preview card, then opens the game with the same #join= fragment)
function inviteBase(){try{if(/^https?:$/.test(location.protocol)&&!/itch\.io/.test(GAME_URL))return GAME_URL.replace(/[^\/]*$/,'')+'join.html';}catch(e){}return GAME_URL;}
function inviteLink(){const c=lobbyCode();return inviteBase()+'#join='+c+(NET.pw?'&pw='+encodeURIComponent(NET.pw):'');}
function inviteText(){const NETc=lobbyCode(),pwT=NET.pw?` and the password ${NET.pw}`:'';if(window.WW3_P2P&&location.protocol==='file:')return `Join my World War 3 battle! Open the World War 3 game file (ww3.html, from Discord) in Chrome or Edge, go to Multiplayer and enter game code ${NETc.toUpperCase()} in "Join by code"${pwT}.`;return window.WW3_P2P?(NET.pw?`Join my World War 3 battle (password protected)! Tap ${inviteLink()} , or open ${GAME_URL} , go to Multiplayer and enter game code ${NETc.toUpperCase()} in "Join by code"${pwT}.`:`Join my World War 3 battle! Tap ${inviteLink()} , or open ${GAME_URL} , go to Multiplayer and enter game code ${NETc.toUpperCase()} in "Join by code".`):`Join my World War 3 battle: ${GAME_URL}#join=${NETc} (game code ${NETc.toUpperCase()}). Open the link signed in to claude.ai, go to Multiplayer and press Join, or type the code into "Join by code".`;}
function copyText(t,btn){const done=()=>{if(btn){const o=btn.textContent;btn.textContent='Copied ✓';setTimeout(()=>btn.textContent=o,1600);}};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(t).then(done,()=>fallback());return;}}catch(e){}fallback();
  function fallback(){const ta=document.createElement('textarea');ta.value=t;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}ta.remove();if(ok)done();else if(btn)btn.textContent='Select the text and copy it';}}
// join a hosted game from its code (typed, pasted invite text, or the #join= part of an invite link)
// pasted invites: the #join= part of a link wins, then the word after "code", then a bare code, then a capitalised
// 6-character token outside any web address (codes are shown in capitals), and only last any 6-character word
function codeFrom(s){s=String(s||'');let m=s.toLowerCase().match(/join=([a-z0-9]{4,8})/);if(m)return m[1];
  m=s.match(/\bcode\s*[:#]?\s*([a-z0-9]{6})\b/i);if(m)return m[1].toLowerCase();
  const t=s.trim();if(/^[a-z0-9]{4,8}$/i.test(t))return t.toLowerCase();
  const w=s.replace(/\S*(\/\/|www\.|\.[a-z]{2,6}\/)\S*/gi,' ');
  m=w.match(/\b(?=[A-Z]*[0-9])[A-Z0-9]{6}\b/)||w.match(/\b[A-Z0-9]{6}\b/);if(m)return m[0].toLowerCase();
  const STOP=/^(battle|online|github|invite|friend|please|thanks|server)$/;for(const x of w.toLowerCase().match(/\b[a-z0-9]{6}\b/g)||[])if(!STOP.test(x))return x;return null;}
function joinByCode(raw,quiet,pw){if(!NET.room||NET.game)return;const code=codeFrom(raw);if(!code){if(!quiet)$('mpstatus').textContent='That is not a game code. Paste the invite or type the 6-character code.';return;}
  if(window.WW3_P2P){if(pw==null)pw=pwFrom(raw);const q=NET.room.peers().find(q=>!q.sameTab&&q.presence&&q.presence.g&&q.presence.g.c===code);const p={peer:'ww3-'+code,presence:{g:{c:code,s:'open',cf:q&&q.presence.g.cf?1:0,pw:q&&q.presence.g.pw?1:0}}};
    // a listed game that needs a password: ask for it first (a game not in the list asks when its host or the server does)
    if(pw==null&&p.presence.g.pw){askPw(p);return;}joinGame(p,pw!=null?{pw}:undefined);return;}
  let tries=0;const look=()=>{const p=NET.room.peers().find(q=>!q.sameTab&&q.presence&&q.presence.g&&q.presence.g.c===code);if(p){if(p.presence.g.s==='full'){$('mpstatus').textContent='That game is full or has already started.';return;}joinGame(p);return;}
    if(++tries<14){$('mpstatus').textContent='Looking for game '+code.toUpperCase()+'…';setTimeout(look,700);return;}
    $('mpstatus').textContent='Game '+code.toUpperCase()+' was not found. Check that the battle\'s leader still has the lobby open and has invited you from the game\'s Share menu, and that you are signed in to claude.ai.';};look();}
// Host-side handlers for a game room (also used when a standby player takes over as host)
function wireHost(g){
  NET.cseq=NET.cseq||{};const hostHello=(peer,by,f,tok,pw)=>{if(MODE==='host'){hostRejoin(peer,tok);return;}if(MODE!=='single')return;const cf=natFix(f);const m={peer,by};const p=NET.lobby.find(q=>q.peer===m.peer);
    // a password-protected game hosted in this browser: a newcomer must greet with the password (the server also checks
    // everyone who comes through its relay room; this covers direct browser-to-browser joins)
    if(!p&&NET.pw){if(pw===undefined){const q=NET.game&&NET.game.peers().find(x=>x.peer===peer);pw=q&&q.presence&&q.presence.hi?q.presence.hi.pw:undefined;}const why=pwHostCheck(peer,pw);if(why){NET.game.emit('lobby',{n:0,to:peer,pw:why}).catch(()=>{});return;}}
    if(p){p.f=cf;if(tok)p.tok=tok;}else{const mxS=(MAPS[setup.map]||MAPS.strait).max;NET.ais=NET.ais||[];if(NET.lobby.length+1+NET.ais.length>=mxS&&NET.ais.length)NET.ais.pop();if(NET.lobby.length>=mxS-1){NET.game.emit('lobby',{n:NET.lobby.length+1,to:m.peer,full:1}).catch(()=>{});return;}NET.lobby.push({peer:m.peer,by:m.by,f:cf,tok:tok||null,r:0});}
    NET.game.emit('lobby',{n:NET.lobby.length+1,to:m.peer}).catch(()=>{});renderLobby();};
  NET.onSpec=browserSpec;NET.onSpecGone=null;
  g.on('hello',m=>{if(m.sameTab)return;if(m.data&&m.data.sp){if(!(NET.peers&&NET.peers.indexOf(m.peer)>=0)&&!NET.lobby.some(p=>p.peer===m.peer)){(NET.isSpec=NET.isSpec||{})[m.peer]=1;browserSpec(m.peer);}return;}hostHello(m.peer,m.by,m.data&&m.data.f,null,m.data&&typeof m.data.pw==='string'?m.data.pw:'');});
  g.on('cmd',m=>hostCmd(m.peer,m.data));
  // a friend in the lobby picks their nation / team / Ready (08d-lobby); only the browser host's own lobby uses it
  g.on('pick',m=>{if(m.sameTab||MODE!=='single')return;const p=NET.lobby.find(q=>q.peer===m.peer),d=m.data;if(!p||!d||typeof d!=='object')return;if(typeof d.f==='string')p.f=natFix(d.f);p.r=d.r?1:0;if(typeof d.t==='number'&&d.t>=0&&d.t<12)NET.tm[NET.lobby.indexOf(p)+1]=d.t|0;if(d.c!==undefined){const k=NET.lobby.indexOf(p)+1,v=Number.isInteger(d.c)&&d.c>=0&&d.c<PCOLS.length?d.c:-1;if(v<0||!pcTakenOf(lobPc(),k).has(v))p.c=v;}renderLobby();});
  // the battle half (orders, pings, reconnects, keyframe requests) is shared with the server host (07a-hostsnap)
  g.onPeers(ch=>{for(const q of ch.joined.concat(ch.updated)){if(q.sameTab||!q.presence)continue;hostPres(q,hostHello);}});
  g.onPeers(ch=>{for(const q of ch.left){if(MODE==='single'){NET.lobby=NET.lobby.filter(p=>p.peer!==q.peer);if(NET.lobbySpec)NET.lobbySpec=NET.lobbySpec.filter(x=>x!==q.peer);if(NET.isSpec)delete NET.isSpec[q.peer];renderLobby();}else hostGone(q.peer);}});
}
// hostGame: start a battle in this browser (the artifact edition's way, and what the browser tests drive directly)
async function hostGame(){if(!NET.room||NET.code||NET.game)return;NET.hostNote='';NET.pw=pwVal();NET.pwBad=null;return hostBrowser();}
const MP_DEFAULT_MAP='oasis';
function mpDefaultMap(){
  if(setup.map&&MAPS[setup.map]&&MAPS[setup.map].custom)return setup.map;
  try{const m=SET&&SET.mpmap;if(m&&MAPS[m]&&(MAPS[m].custom||(typeof BM_KEYS!=='undefined'&&BM_KEYS.includes(m))))return m;}catch(e){}
  if(setup.map&&MAPS[setup.map]&&(MAPS[setup.map].max||0)>=8&&(typeof BM_KEYS==='undefined'||BM_KEYS.includes(setup.map)))return setup.map;
  if(MAPS[MP_DEFAULT_MAP])return MP_DEFAULT_MAP;
  const k=(typeof BM_KEYS!=='undefined'?BM_KEYS:Object.keys(MAPS)).find(q=>MAPS[q]&&(MAPS[q].max||0)>=8);
  return k||setup.map||'strait';
}
// "New battle": on the game's servers (Cloudflare) when they are configured; if they can't take it, quietly in this
// browser with exactly the same lobby. The player never chooses and is never told where it runs.
// A password typed under the buttons (online edition) makes it a private battle: only friends who know it can join.
async function newBattle(){if(!NET.room||NET.code||NET.game)return;NET.hostNote='';NET.pw=pwVal();NET.pwBad=null;const dm=mpDefaultMap();if(dm&&MAPS[dm]&&setup.map!==dm){NET._prevMap=setup.map;setup.map=dm;setup.slot=-1;setup.st=[];setup.stK=null;const ms=$('mapSel');if(ms&&[...ms.options].some(o=>o.value===dm))ms.value=dm;}else NET._prevMap=null;if(cfOK())return hostCF();return hostBrowser();}
// "Play online": join the open battle with the most players (one tap); if there is none (or it can't be joined), start
// a new one with the player's nation and map from the menu. A typed password means a new private battle: never join
// someone else's game then; password-protected games are joined from the list only (with their password).
// (battles on the game's servers first: they never go stale; a browser lobby that just closed can linger in the list)
function quickPick(){if(!NET.room)return [];return NET.room.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.g&&p.presence.g.s==='open'&&FKEYS.includes(p.presence.g.f)&&!p.presence.g.pw&&!p.presence.g.lk&&(p.presence.g.n|0)<(p.presence.g.mx||8)).sort((x,y)=>((y.presence.g.cf|0)-(x.presence.g.cf|0))||((y.presence.g.n|0)-(x.presence.g.n|0))).slice(0,2);}
async function playOnline(){if(!NET.room||NET.code||NET.game||NET.qp)return;NET.qp=1;try{for(const p of pwVal()?[]:quickPick()){const r=await joinGame(p);if(r===true||NET.game||NET.code)return;}if(!NET.code&&!NET.game)await newBattle();}finally{NET.qp=0;}}
// Host in this browser (today's way; also the fallback when Cloudflare can't host). note: shown at the top of the lobby
async function hostBrowser(note){if(!NET.room||NET.code||NET.game)return;NET.hostNote=note||'';NET.ais=[];NET.st=[];NET.stK=null;NET.pc0=pcLoad();const code=Math.random().toString(36).slice(2,8).replace(/[^a-z0-9]/g,'a');NET.code=code;NET.baseCode=code;NET.gen=0;NET.lobby=[];mpIn(1);
  $('mpstatus').textContent='Connecting…';
  // the matchmaking service can hang without ever answering: give up after 20 s with the same message as a refusal
  try{const g=await joinT('tc-'+code,20000,1);if(NET.code!==code){try{g.leave();}catch(e){}return;}NET.game=g;}catch(e){if(NET.code!==code)return;$('mpstatus').textContent=window.WW3_P2P?'Could not reach the online matchmaking service. Check your internet connection and try again.':'Could not open a game room. Try again in a moment.';cancelHost();return;}
  wireHost(NET.game);
  try{await NET.game.emit('lobby',{n:1,probe:1});}catch(e){if(e&&e.code==='not_permitted'){noPerm();cancelHost();return;}}
  await NET.room.presence({g:{c:code,f:setup.p,s:'open',n:1,pw:NET.pw?1:undefined}}).catch(()=>{});renderLobby();renderGames();}
/* ---------- Battles on Cloudflare (Stage 2: the battle runs on the World War 3 servers) ----------
   The creating player's page opens a battle room on the servers with its own key and sends its setup there; the
   server (a BattleRoom) becomes the host, and every human - the creator included - plays as an ordinary client: the
   same snapshots, orders, reconnects and host migration as with a browser host. Lobby edits (teams, computer players,
   map, Conditions, Start) go to the server as 'bset'; the server answers with the whole lobby ('blob'). Protocol:
   orch/STAGE2.md "Cloudflare battle protocol". Used only in the online edition with the servers configured; players
   are never asked or told where their battle runs (Abdullah, 2026-10-27 19:30). */
function cfOK(){try{return !!(NET.room&&typeof NET.room.cf==='function'&&NET.room.cf());}catch(e){return false;}}
async function hostCF(again){if(!NET.room||NET.code||NET.game)return;const code=Math.random().toString(36).slice(2,8).replace(/[^a-z0-9]/g,'a'),key=Math.random().toString(36).slice(2,12)+Math.random().toString(36).slice(2,10);
  NET.cf={own:1,key,blob:null,pend:null};mpIn(1);
  const r=await joinGame({peer:'ww3-'+code,presence:{g:{c:code,s:'open',cf:1}}},{via:'wsb',own:key});
  if(r===true){NET.lobby=[];NET.ais=[];NET.tm=[0];NET.st=[];NET.stK=null;NET.pc0=pcLoad();cfPush(true);return;}
  NET.cf=null;
  if(r&&r.why==='taken'&&!again){mpIn(0);return hostCF(1);}
  // the server is over today's free allowance, unreachable or refusing: the battle quietly starts in this browser
  // instead, with the same lobby and no message (NET.fb records why, for tests and the console only)
  NET.fb=r&&r.why||r&&r.type||'error';console.info('battle server unavailable ('+NET.fb+'): starting the battle in this browser');
  return hostBrowser();}
// the owner's lobby settings as the server wants them ('bset')
// (start spots, 'st', only when someone picked one: a lobby without picks sends exactly what it did before)
function cfCfg(){const nh=NET.lobby.length+1,st=lobSt(),o={map:setup.map||'strait',w:setup.w|0,tm:(NET.tm||[]).slice(0,nh).map(v=>v|0),ais:(NET.ais||[]).map((a,j)=>Object.assign({f:a.f,d:a.d|0,tm:a.tm|0},a.p?{p:persCode(a.p)}:{},st[nh+j]>=0?{st:st[nh+j]}:{},a.c>=0?{c:a.c}:{}))};if(NET.pc0>=0)o.pc0=NET.pc0;if(st.slice(0,nh).some(v=>v>=0))o.st=st.slice(0,nh);if(MAPS[o.map]&&MAPS[o.map].custom)o.cm=customMapCode(o.map);return o;}
function cfCfgOf(b){const hs=(b.seats||[]).filter(s=>s.h),as=(b.seats||[]).filter(s=>s.ai),o={map:b.map,w:b.w|0,tm:hs.map(s=>s.tm|0),ais:as.map(s=>Object.assign({f:s.f,d:s.d|0,tm:s.tm|0},s.p?{p:persCode(s.p)}:{},s.st>=0?{st:s.st|0}:{},s.c>=0?{c:s.c|0}:{}))};if(hs[0]&&hs[0].c>=0)o.pc0=hs[0].c|0;if(hs.some(s=>s.st>=0))o.st=hs.map(s=>s.st>=0?s.st|0:-1);if(b.cm&&MAPS[b.map]&&MAPS[b.map].custom)o.cm=b.cm;return o;}
// send the owner's edits (only real changes); until the server's answer reflects them, older lobby states are ignored
function cfPush(force){const C=NET.cf;if(!C||!C.own||!NET.game)return;const js=JSON.stringify(cfCfg());if(!force&&(C.blob&&JSON.stringify(cfCfgOf(C.blob))===js||C.pend&&C.pend.js===js))return;
  C.pend={js,until:performance.now()+2500};NET.game.emit('bset',JSON.parse(js)).catch(()=>{});}
// the lobby from the server: mirror it into the lobby the host screen draws (NET.lobby / NET.tm / NET.ais)
function cfApply(){const C=NET.cf,b=C&&C.blob;if(!b)return false;const js=JSON.stringify(cfCfgOf(b));if(C.pend){if(C.pend.js!==js&&performance.now()<C.pend.until)return false;C.pend=null;}
  const hs=(b.seats||[]).filter(s=>s.h);NET.lobby=hs.slice(1).map((s,i)=>({peer:'seat'+(i+1),by:null,f:FKEYS.includes(s.f)?s.f:'US',c:s.c>=0?s.c|0:-1}));NET.pc0=hs[0]&&hs[0].c>=0?hs[0].c|0:-1;if(typeof GLB!=='undefined'&&GLB.me)GLB.me.c=NET.pc0;NET.tm=hs.map(s=>s.tm|0);NET.st=hs.map(s=>s.st>=0?s.st|0:-1);NET.ais=(b.seats||[]).filter(s=>s.ai).map(s=>({f:FKEYS.includes(s.f)?s.f:FKEYS[0],d:s.d|0,p:persCode(s.p),tm:s.tm|0,st:s.st>=0?s.st|0:-1,c:s.c>=0?s.c|0:-1}));return true;}
// the lobby's connection line, the same wherever the battle runs: "Online · ping 42 ms" (in battle: fpsHud)
function cfNetText(){return 'Online'+(NET.ping?` · ping ${Math.round(NET.ping)} ms`:'');}
const TEAM_COL=['#7fb8e6','#ea5a40','#74d08f','#e3b341','#c58af0','#f08ab4','#6fe0d0','#c9c9c9'];
// Host lobby: game code and player count at the top, the Start button right under it, one row per seat (taken or
// open) with each player's nation and team, quick team presets, and the invite steps at the bottom.
async function renderLobby(){const cfb=NET.cf&&NET.cf.own&&NET.cf.blob;if(MODE!=='single'||!cfb&&(!NET.code||NET.code==='join'))return;const mk=MAPS[setup.map]?setup.map:cfb&&MAPS[cfb.map]?cfb.map:'strait',mx=cfb&&cfb.mx>1&&cfb.map===mk?Math.min(cfb.mx|0,(MAPS[mk]||MAPS.strait).max):(MAPS[mk]||MAPS.strait).max,mapN=(MAPS[mk]||MAPS.strait).name;
  NET.ais=NET.ais||[];if(NET.lobby.length+1+NET.ais.length>mx)NET.ais.splice(Math.max(0,mx-1-NET.lobby.length));
  if(NET.lobby.length+1>mx&&!cfb){const drop=NET.lobby.splice(mx-1);for(const p of drop)NET.game.emit('lobby',{n:0,to:p.peer,full:1}).catch(()=>{});}
  let names={};try{if(NET.user){const ids=NET.lobby.map(p=>p.by).filter(Boolean);if(ids.length)names=await NET.user.profiles(ids);}}catch(e){}
  NET.pnames={};NET.lobby.forEach((p,k)=>{const n=p.by&&names[p.by]&&names[p.by].name;if(n)NET.pnames[k+1]=n;});
  const nh=NET.lobby.length+1,nn=nh+NET.ais.length;NET.tm=(NET.tm||[]).slice(0,nh);while(NET.tm.length<nh)NET.tm.push(NET.tm.length%Math.max(2,nn));const tmAll=lobbyTeams();const teamsOk=new Set(tmAll).size>1;
  const el=$('mpstatus');el.innerHTML='';
  {const nm=['You'];NET.lobby.forEach((p,k)=>nm.push((p.by&&names[p.by]&&names[p.by].name)||'Friend '+(k+1)));LK.watch('b',nm.slice(1));}
  // ONE framed screen (08d-mplobby, Zero Hour skirmish layout): this function only describes the lobby and says what each control does
  const rdys=cfb?(cfb.seats||[]).filter(s=>s.h).slice(1).map(s=>s.r):NET.lobby.map(p=>p.r?1:0),waitN=rdys.filter(v=>v===0).length,blocked0=nh+NET.ais.length<2||!teamsOk||!!cfb&&!cfb.ok&&!(NET.cf.pend);
  const hint=cfb&&cfb.why&&!NET.cf.pend?String(cfb.why):nh+NET.ais.length<2?'Add a computer player to an open slot, or wait for someone to join.':!teamsOk?'Everyone is on one team: put someone on another team to start.':waitN>0?`Waiting for ${waitN} friend${waitN>1?'s':''} to press Ready…`:rdys.length?'Everyone is ready: press PLAY GAME!':'Everyone ready? Press PLAY GAME. Players can still join until you do.';
  const rows=[],push=()=>{renderLobby();},setTm=(get)=>(v)=>{get(v);push();};
  const myF=f=>{setup.p=f;try{facCards();}catch(e){}if(NET.cf&&NET.cf.own){try{GLB.me.f=f;GLB.me.c=NET.pc0>=0?NET.pc0:-1;glSend();}catch(e){}}push();};
  const hs=cfb?(cfb.seats||[]).filter(s=>s.h):null,pcA=lobPc();
  for(let k=0;k<nh;k++){const p=k?NET.lobby[k-1]:null,hv=hs?hs[k]:null,f=hv?(FKEYS.includes(hv.f)?hv.f:k===0?setup.p:'US'):k===0?setup.p:p.f;
    rows.push({kind:'human',you:k===0,host:k===0,name:k===0?'You':hv?'Friend '+k:(p.by&&names[p.by]&&names[p.by].name)||'Friend '+k,f,tm:NET.tm[k]|0,rd:k===0?1:hv?hv.r:p.r?1:0,pc:pcA[k],pcTaken:pcTakenOf(pcA,k),nat:(FACTIONS[f]||{}).color,ed:{c:k===0?(v=>{NET.pc0=v;if(typeof GLB!=='undefined'&&GLB.me)GLB.me.c=v;pcSave(v);push();}):null,f:k===0?myF:null,t:setTm(v=>{NET.tm[k]=v;})}});}
  const aiPers=(j,i)=>persSel(()=>persCode(NET.ais[j]&&NET.ais[j].p),v=>{if(NET.ais[j])NET.ais[j].p=v;if(NET.cf&&NET.cf.own)cfPush();},'Style of computer player '+(i+1));
  NET.ais.forEach((a,j)=>{const i=nh+j;rows.push({kind:'ai',d:a.d|0,f:a.f,tm:a.tm|0,pers:aiPers(j,i),pc:pcA[i],pcTaken:pcTakenOf(pcA,i),nat:(FACTIONS[a.f]||{}).color,ed:{c:v=>{if(NET.ais[j])NET.ais[j].c=v;push();},f:v=>{if(NET.ais[j])NET.ais[j].f=v;push();},t:setTm(v=>{if(NET.ais[j])NET.ais[j].tm=v;}),slot:d=>{if(d<0)NET.ais.splice(j,1);else if(NET.ais[j])NET.ais[j].d=d;push();}}});});
  for(let i=nn;i<mx;i++)rows.push({kind:'open',ed:{slot:d=>{const used=new Set([setup.p,...NET.lobby.map(p=>p.f),...NET.ais.map(a=>a.f)]);const f=FKEYS.find(k=>!used.has(k))||FKEYS[(Math.random()*FKEYS.length)|0];NET.ais.push({f,d,tm:nn%Math.max(2,nn+1),c:pcFree(lobPc(),99)});push();}}});
  const ms=$('mapSel'),sides=lobSides(nn),stv=lobSt();let spots=null;
  {const cv=document.createElement('canvas');cv.id='lobSpots';cv.width=384;cv.height=264;cv.setAttribute('aria-label','Start positions: click a numbered spot to choose who starts there');spotsDraw(cv,mk,sides,stv);cv.onclick=e=>{const k=spotsHit(cv,e,mk,nn);if(k<0)return;try{sfxUI(700);}catch(_){}lobSet(spotsCycle(lobSt(),k));};spots=cv;}
  const notes=[];if(NET.hostNote)notes.push(NET.hostNote);if(NET.pw)notes.push('🔒 Password protected');{const sw=cfb?cfb.ns|0:(NET.lobbySpec||[]).length;if(sw)notes.push('👁 '+sw+' watching');}
  const ui=mplShow({code:lobbyCode(),mk,mx,nn,rows,all:lobbyTeams(),st:stv,spots,spotNote:spotsNote(stv,sides),w:setup.w==null?0:setup.w|0,setW:v=>{setup.w=wxJoin(v,wxSsn(setup.w));try{condUI();}catch(e){}push();},
    onMap:ms&&typeof mapPickerOpen==='function'?()=>mapPickerOpen(ms,()=>{try{SET.mpmap=setup.map;NET._prevMap=null;saveSet();}catch(e){}try{renderLobby();}catch(e){}}):null,
    invite:LK.invite(lobbyCode(),inviteLink(),inviteText()),net:cfNetText(),notes,
    start:{label:nn>=2?`PLAY GAME · ${nn}`:'PLAY GAME',disabled:blocked0||waitN>0,glow:!(blocked0||waitN>0)&&rdys.length>0,fn:()=>launchMP(),anyway:waitN>0&&!blocked0?()=>launchMP():null,hint},
    back:()=>cancelHost()});
  {const cl=LK.cdLine(()=>ui&&ui.play&&!ui.play.disabled&&ui.play.classList.contains('rdyok'),launchMP);if(cl&&ui&&ui.foot&&!ui.foot.querySelector('.lkcd'))ui.foot.append(cl);}
  // a Cloudflare battle is listed in the game list by the server itself; the owner's edits go to the server
  if(cfb){cfPush();return;}
  try{glBroadcast(mk,mx);}catch(e){}
  NET.room.presence({g:{c:NET.code,f:setup.p,s:nn>=mx?'full':'open',n:nn,m:setup.map||'strait',mx,pw:NET.pw?1:undefined,sp:1,ns:(NET.lobbySpec||[]).length||undefined}}).catch(()=>{});}
// player colours per seat (humans, then computer players): a PCOLS index or -1 = nation colour (01-data PCOLS, 08d-mplobby picker)
function lobPc(){return [NET.pc0>=0?NET.pc0:-1,...NET.lobby.map(p=>p.c>=0?p.c:-1),...(NET.ais||[]).map(a=>a.c>=0?a.c:-1)];}
function lobbyTeams(){const nh=NET.lobby.length+1;return [...(NET.tm||[]).slice(0,nh),...(NET.ais||[]).map(a=>a.tm|0)];}
// Start spots in the lobby: one per seat (players then computer players; -1 = Random). Picks made for one set of spots
// (map and player count) are dropped when the set changes, so a number always means the spot the leader saw.
function lobMap(){const b=NET.cf&&NET.cf.own&&NET.cf.blob;return MAPS[setup.map]?setup.map:b&&MAPS[b.map]?b.map:'strait';}
function lobSt(){const nh=NET.lobby.length+1,ais=NET.ais||[],n=nh+ais.length,key=spotsKey(lobMap(),n);
  if(NET.stK&&NET.stK!==key){NET.st=[];ais.forEach(a=>a.st=-1);}NET.stK=key;
  const raw=[...Array.from({length:nh},(_,i)=>(NET.st||[])[i]),...ais.map(a=>a.st)],o=[];for(const v of raw)o.push(Number.isInteger(v)&&v>=0&&!o.includes(v)?v:-1);return o;}
function lobSet(st){const nh=NET.lobby.length+1;NET.st=st.slice(0,nh);(NET.ais||[]).forEach((a,j)=>a.st=st[nh+j]);renderLobby();}
function lobSides(n){const nh=NET.lobby.length+1,cfb=NET.cf&&NET.cf.own&&NET.cf.blob,you=cfb?cfb.you|0:0,tl=lobbyTeams();
  return Array.from({length:n},(_,i)=>({lab:i<nh?(i===you?'You':'P'+(i+1)):'AI '+(i+1),col:TEAM_COL[(tl[i]|0)%8]}));}
function launchMP(){if(NET.cf&&NET.cf.own){if(MODE!=='single'||!NET.game)return;const c=cfCfg();NET.cf.pend=null;NET.game.emit('bset',Object.assign(c,{seed:(Math.random()*1e9)|0,start:1})).catch(()=>{});$('mpstatus').querySelectorAll('.startbtn').forEach(b=>{b.disabled=true;b.textContent='Starting…';});return;}
  if(MODE!=='single'||!NET.lobby.length)return;const seed=(Math.random()*1e9)|0;const ais=(NET.ais||[]).slice(0,Math.max(0,(MAPS[setup.map]||MAPS.strait).max-1-NET.lobby.length)).map(a=>({f:FKEYS.includes(a.f)?a.f:FKEYS[0],d:Math.max(0,Math.min(3,a.d|0)),p:persCode(a.p),tm:Math.max(0,Math.min(11,a.tm|0))}));const facs=[setup.p,...NET.lobby.map(p=>p.f),...ais.map(a=>a.f)];NET.peers=[null,...NET.lobby.map(p=>p.peer),...ais.map(()=>null)];NET.toks=[null,...NET.lobby.map(p=>p.tok||null),...ais.map(()=>null)];
  const aiD=[null,...NET.lobby.map(()=>null),...ais.map(a=>(a.d|0)+10*persCode(a.p))];NET.opp=NET.peers[1];
  const map=setup.map||'strait',cmx=MAPS[map]&&MAPS[map].custom?{cm:customMapCode(map)}:{};const tm=lobbyTeams().slice(0,facs.length);while(tm.length<facs.length)tm.push(tm.length);const st=stClean(lobSt().slice(0,facs.length),facs.length),sp=st?{st}:{};const pcl=pcClean(lobPc().slice(0,facs.length),facs.length),pp=pcl?{pc:pcl}:{};const ids=idLobbyIds().slice(0,facs.length);const aiS=ais.length?{ai:[0,...NET.lobby.map(()=>0),...ais.map(()=>1)]}:{};NET.lobby.forEach((p,i)=>NET.game.emit('start',Object.assign({pv:st?NET_PVS:NET_PV,seed,facs,slot:i+1,to:p.peer,map,tm,w:setup.w|0,ids},sp,cmx,pp,aiS)).catch(()=>{}));NET.room.presence({g:{c:NET.code,f:setup.p,s:'full',n:facs.length,m:map,pw:NET.pw?1:undefined,sp:1}}).catch(()=>{});NET.startInfo=Object.assign({seed,facs,map,tm,w:setup.w|0,ids},sp,cmx,pp,aiS);const LS=(NET.lobbySpec||[]).slice();NET.lobbySpec=[];startMP('host',seed,facs,0,map,tm,aiD,st,ids,0,0,pcl);NET.specs=[];for(const q of LS)specJoin(q);}
// Joining: each player has a reconnect token for this game (kept for the browser tab), so if the link drops - or the
// page is reloaded - they rejoin as the same commander. Client handlers are wired by wireClient() so a reconnect can
// rebuild them on the new connection.
function joinTok(code){const k='ww3_tok_'+code;let t=null;try{t=sessionStorage.getItem(k);}catch(e){}if(!t){t=Math.random().toString(36).slice(2,12);try{sessionStorage.setItem(k,t);}catch(e){}}return t;}
function wireClient(g){
  g.on('hello',m=>{if(m.sameTab)NET.myPeer=m.peer;});
  g.on('lobby',m=>{if(m.peer===NET.hostPeer&&m.data&&m.data.to===NET.myPeer&&MODE==='single'){
    // a browser host refused our password (direct browser-to-browser join): ask again
    if(m.data.pw){clearInterval(NET.helloI);const jp=NET.joinP;leaveNet();pwRefused(jp,m.data.pw==='limit'?'pwlimit':m.data.pw==='need'?'needpw':'badpw');return;}
    NET.joined=1;if(m.data.full){clearInterval(NET.helloI);$('mpstatus').textContent=m.data.spec?`This battle already has ${SPEC_MAX} spectators.`:'That game is full.';leaveNet();return;}if(NET.cf&&NET.cf.own)return;$('mpstatus').textContent=NET.wantSpec?`👁 Watching. ${m.data.n} players in the lobby. The battle shows here when the leader starts it…`:`Joined. ${m.data.n} players in the lobby. Waiting for the leader to start the battle…`;}});
  // a battle hosted on Cloudflare: the whole lobby, from the server ('own': this player sets it up and starts it)
  g.on('lobr',m=>{if(m.peer===NET.hostPeer&&MODE==='single'&&m.data&&typeof m.data==='object'){GLB.roster=m.data;GLB.rg=NET.game;}});
  g.on('blob',m=>{if(m.peer!==NET.hostPeer||!m.data||m.data.to!==NET.myPeer||MODE!=='single')return;const b=m.data;NET.joined=1;if(typeof b.map==='string'&&/^cm_/.test(b.map)&&!acceptCustomMap(b.map,b.cm)){$('mpstatus').textContent='This battle uses a custom map that did not arrive intact. Try joining again.';leaveNet();return;}
    if((b.pv|0)!==NET_PV){$('mpstatus').textContent='You and the game server have different versions of the game. Close the game and open it again to update, then try again.';leaveNet();return;}
    NET.cf=NET.cf||{};NET.cf.blob=b;if(b.own){NET.cf.own=1;mpIn(1);if(cfApply())renderLobby();return;}NET.cf.own=0;
    const n=(b.seats||[]).filter(s=>s.h).length;$('mpstatus').textContent=NET.wantSpec?`👁 Watching. ${n} player${n===1?'':'s'} in the lobby. The battle shows here when the leader starts it…`:`Joined. ${n} player${n===1?'':'s'} in the lobby. Waiting for the leader to start the battle…`;});
  g.on('start',m=>{if(MODE==='client'){if(m.peer===NET.hostPeer&&m.data&&m.data.to&&m.data.to===NET.myPeer){NET.ackW=performance.now();NET.lastSeq=0;NET.srvT=0;if(!NET.recon&&G&&G.ents){for(const e of G.ents){e._ibN=0;e._ex=0;e._ey=0;if((G.t-(e.seenL??G.t))>.5)e._preRecon=1;}NET.reconSweep=1;NET.reconAge=0;}}return;} // mid-battle: the battle has linked this player back in (hostRejoin)
  if(m.peer!==NET.hostPeer||!m.data||m.data.to!==NET.myPeer||MODE!=='single')return;clearInterval(NET.helloI);const d=m.data;if((d.pv|0)!==NET_PV&&!((d.pv|0)===NET_PVS&&Array.isArray(d.st))){$('mpstatus').textContent='You and the battle\'s leader have different versions of the game. Both of you: close the game and open it again to update, then rejoin.';leaveNet();return;}if(!Array.isArray(d.facs)||d.facs.length<2||d.facs.length>8||!d.facs.every(f=>FKEYS.includes(f)))return;const sl=d.slot|0;if(sl<(d.sv||d.sp?0:1)||sl>=d.facs.length)return;if(!!d.sp!==!!NET.wantSpec)return;if(typeof d.map==='string'&&/^cm_/.test(d.map)&&!acceptCustomMap(d.map,d.cm)){$('mpstatus').textContent='This battle uses a custom map that did not arrive intact (its check code does not match yours). Ask the leader to start again.';leaveNet();return;}const map=MAPS[d.map]?d.map:'strait';const tm=Array.isArray(d.tm)&&d.tm.length===d.facs.length?d.tm.map(v=>Math.max(0,Math.min(11,v|0))):null;// the host's battle Conditions (light/weather look); Random (-1) resolves from the shared seed, so it matches too.
  // An old host sends no 'w': the player's own menu choice stays, as before.
  if(typeof d.w==='number'&&d.w>=-31&&d.w<=39){if(NET.ownW==null)NET.ownW=setup.w;wxSet(d.w|0);}
  // sv: the host is the game server (Cloudflare), which has no side of its own, so this player may be slot 0
  NET.aiFlags=Array.isArray(d.ai)?d.ai.slice():null;NET.sv=d.sv?1:0;NET.spec=d.sp?1:0;NET.specAll=NET.spec;NET.startW=performance.now();if(NET.game)NET.game.presence({ld:1}).catch(()=>{});startMP('client',d.seed|0,d.facs,sl,map,tm,null,stClean(d.st,d.facs.length),Array.isArray(d.ids)?d.ids.map(idClean):null,0,0,pcClean(d.pc,d.facs.length));});
  const ok=m=>m.peer===NET.hostPeer&&MODE==='client'&&(!m.data.to||m.data.to===NET.myPeer);
  g.on('snap',m=>{if(ok(m)){NET.lastRx=performance.now();if(m.data.to)NET.lastRxMe=NET.lastRx;applySnap(m.data);}});
  g.on('evt',m=>{if(ok(m)){NET.lastRx=performance.now();applyEvents(m.data);}});
  g.on('team',m=>{if(ok(m)){NET.lastRx=performance.now();applyTeam(m.data);}});
  g.on('b',m=>{if(!ok(m)||!Array.isArray(m.data.m))return;NET.lastRx=performance.now();for(const x of m.data.m){if(!Array.isArray(x))continue;const [t,d]=x;if(!d)continue;try{if(t==='snap')applySnap(d);else if(t==='evt')applyEvents(d);else if(t==='team')applyTeam(d);}catch(e){console.warn('bundle',t,e);}}});
  g.on('ck',m=>{if(m.peer===NET.hostPeer&&m.data&&m.data.to===NET.myPeer)ckReceive(m.data);});
  g.on('pong',m=>{if(m.peer!==NET.hostPeer||!m.data||m.data.to!==NET.myPeer)return;const rtt=Date.now()-(+m.data.t||0);if(rtt>=0&&rtt<20000)NET.ping=NET.ping?NET.ping*.7+rtt*.3:rtt;});
  g.onPeers(ch=>{if(!NET.myPeer){const me=ch.peers.find(q=>q.sameTab);if(me)NET.myPeer=me.peer;}if(NET.findHost){const h=ch.peers.find(q=>!q.sameTab&&q.presence&&q.presence.h);if(h){NET.hostPeer=h.peer;NET.findHost=false;}}if(g===NET.game&&ch.left.some(q=>q.peer===NET.hostPeer)){if(MODE==='client')clientReconnect();else if(MODE==='single'&&NET.code==='join'){clearInterval(NET.helloI);$('mpstatus').textContent=NET.via==='wsb'?'The connection was lost. Press Play online to find a battle again.':'The battle\'s leader closed the lobby.';leaveNet();}}});}
// Host lost: get back into the battle as fast as possible.
//  1. Rejoin the same room once (a short network blip: the host is still there).
//  2. If that fails, the standby player (holding a checkpoint) takes over at once (promoteToHost). Everyone else keeps
//     knocking on the follow-up room "<code>-m<gen+1>" every ~0.3 s until the new host opens it, instead of waiting a
//     fixed time and then going back to the dead old room. Only when the old room's answer was unclear (e.g. a
//     timeout rather than "nobody is hosting this") do we look back there now and then.
//  3. If the host of the room we just reached leaves while we wait for its first update, we stop waiting at once
//     (NET.reconKick) instead of sitting out the full wait.
// joinT: join a room, giving up after ms (a room that answers late is left at once). host: open it as its host (no 'via')
function joinT(name,ms,host){const p=NET.room.join(name,!host&&NET.via?{via:NET.via}:undefined);let late=false;
  return Promise.race([p,new Promise((_,rej)=>setTimeout(()=>{late=true;rej(Object.assign(new Error('timeout'),{type:'timeout'}));},ms))]).catch(e=>{if(late)p.then(g=>{try{g.leave().catch(()=>{});}catch(_){}},()=>{});throw e;});}
// is a Cloudflare battle still running? 'up' (the server lists it), 'gone' (the network works but the server doesn't run
// it, or can't be reached while this page's own site can), 'down' (this device has no network)
async function svAsk(code){const sig=ms=>{try{const c=new AbortController();setTimeout(()=>c.abort(),ms);return c.signal;}catch(e){return undefined;}};
  const srv=String(window.WW3_SERVER||(typeof WW3_SERVER_URL!=='undefined'?WW3_SERVER_URL:'')).replace(/\/+$/,'');
  if(srv)try{const r=await fetch(srv+'/games',{cache:'no-store',signal:sig(5000)});const j=await r.json();return ((j&&j.battles)||[]).some(x=>Array.isArray(x)&&x[0]==='b-'+code)?'up':'gone';}catch(e){}
  if(location.protocol==='file:')return 'gone';
  try{await fetch(location.href.split('#')[0],{method:'HEAD',cache:'no-store',signal:sig(5000)});return 'gone';}catch(e){return 'down';}}
async function clientReconnect(){if(NET.spec){oppLeft();return;}if(NET.recon){NET.reconKick=true;return;}if(!NET.jcode)return;NET.recon=true;NET.reconKick=false;pushLog('Connection lost. Reconnecting…','w');
  const gen0=NET.gen||0,p0=NET.myPeer,tA=performance.now(),slp=ms=>new Promise(r=>setTimeout(r,ms));let t0=tA,gone=false,here=false,n=0,newTries=0;
  // a battle hosted on Cloudflare: a server blip (restart, redeploy) or this player's own network drop is ridden out on
  // the server, which keeps the battle (and the side, 30 s) or picks it up again from its kept checkpoint. Only the
  // server's own "no such battle" (it handed the battle over, or could not pick it up) lets the standby take over: a
  // standby that merely can't reach the server must not start a second copy of the battle (review R6). If nobody hears
  // from the server for 40 s, it is gone for everyone and the standby takes over.
  // But 40 s of silence can just as well be this page's own network (a phone in a tunnel): then a takeover helps nobody and
  // splits the battle (review R11). So when the 40 s are up, ask once more (svAsk): while this page has no network, or
  // the server still lists the battle, keep riding it out (the 60 s budget counts from then on); take over only when
  // the network works and the server no longer runs the battle, or can't be reached while other sites can. 5 min at most.
  const svBlip=()=>NET.sv&&!(gen0>0)&&!gone&&performance.now()-t0<40000;
  while(MODE==='client'&&!(G&&G.over)&&performance.now()-t0<60000){
    if(n>0&&NET.sv&&!(gen0>0)&&!gone&&performance.now()-t0>=40000&&performance.now()-tA<300000){const st=await svAsk(NET.baseCode||NET.jcode);
      if(MODE!=='client'||(G&&G.over))break;if(st!=='gone'){t0=performance.now()-35000;if(st==='down'&&!NET.svDownSaid){NET.svDownSaid=1;pushLog('No network on this device. Waiting for it to come back…','w');}}}
    if(n>0&&NET.isStandby&&NET.lastCk&&(!here||performance.now()-t0>15000)&&!svBlip()){const pr=await promoteToHost();if(pr===true){NET.recon=false;NET.reconKick=false;return;}if(pr!=='retry')NET.isStandby=false;}
    if(MODE!=='client'||(G&&G.over))break;
    // which room: the old one first; then the follow-up room (with an occasional look back at the old room while it
    // is not certain that its host is gone)
    const old=n===0||svBlip()||(here&&!gone)||(!gone&&newTries>0&&newTries%4===0),gen=old?gen0:gen0+1,room=migRoom(gen);
    // knocking on the follow-up room backs off (0.5 s, then x1.4 each try up to 2.5 s, +-25% so players spread out): each
    // try opens a fresh connection to the matchmaking service, and 7 players knocking every 0.3 s could trip its limits
    await slp(n===0?250:!old?Math.min(2500,500*1.4**newTries)*(.75+Math.random()*.5):svBlip()?700:300);n++;if(!old)newTries++;if(MODE!=='client'||(G&&G.over))break;
    {const og=NET.game;NET.game=null;try{if(og)og.leave().catch(()=>{});}catch(e){}}
    let g=null;try{g=await joinT('tc-'+room,old?5500:6500);}catch(e){if(old){here=false;if(e&&e.type==='peer-unavailable')gone=true;}continue;}
    if(MODE!=='client'||(G&&G.over)){try{g.leave().catch(()=>{});}catch(e){}break;}
    NET.game=g;NET.myPeer=null;NET.reconKick=false;
    if(window.WW3_P2P)NET.hostPeer='ww3-'+room;else if(gen>0){NET.hostPeer=null;NET.findHost=true;}wireClient(g);
    if(NET.findHost){const h=g.peers().find(q=>!q.sameTab&&q.presence&&q.presence.h);if(h){NET.hostPeer=h.peer;NET.findHost=false;}}
    if(G&&G.ents)for(const e of G.ents){e._preRecon=1;e._ibN=0;e._ex=0;e._ey=0;}NET.reconSweep=0;NET.reconAge=0;
    NET.lastSnapT=0;NET.prevT=0;NET.rxW=0;NET.ia=0;NET.iaDev=0;NET.lastSeq=0;NET.srvT=0;NET.interpD=.125;NET.dropCnt=0;NET.oooDropCnt=0;NET._vpLast=null;NET._vpT=0;const t1=performance.now();
    // back in only once the host is sending to *this* player again: it linked us back in (its 'start' to us), or an update
    // addressed to us arrived, or (same connection as before) any update. Updates the host broadcasts to everyone also
    // reach a player it has dropped, and taking those as 'reconnected' left that player on an empty, frozen battle.
    const back=()=>gen>gen0?NET.lastRx>=t1:(NET.ackW>=t1||NET.lastRxMe>=t1||(NET.lastRx>=t1&&!!p0&&NET.myPeer===p0));
    for(let k=0;k<24&&!back()&&!NET.reconKick&&MODE==='client';k++){if(!NET.myPeer){const me=g.peers().find(q=>q.sameTab);if(me)NET.myPeer=me.peer;}
      if(k%3===0)g.presence({hi:{f:setup.p,n:Date.now()%1e6,tok:NET.tok,ed:NET.canEmit===false?0:1,hp:hostPower()},cq:NET.cq||[]}).catch(()=>{});await slp(300);}
    if(back()&&!NET.reconKick){for(const e of G.ents)e.seenAt=Math.min(e.seenAt,NET.lastSnapT||0);NET.reconSweep=1;NET.reconAge=0;NET.recon=false;NET.svDownSaid=0;NET.gen=Math.max(NET.gen||0,gen);pushLog(gen>(NET.gen0||0)?'Reconnected.':'Reconnected.','g');return;}
    // the host is not in its room any more (closed the game / lost its connection): it is gone, the standby takes over now.
    // While it is still there (it was just slow), keep knocking at its room, and the standby holds off for up to 15 s
    // instead of starting a second battle beside it. If its room can't be reached at all, the standby takes over at once.
    if(old){here=!NET.reconKick&&g.peers().some(q=>!q.sameTab&&(q.peer===NET.hostPeer||(q.presence&&q.presence.h)));if(!here)gone=true;}NET.reconKick=false;}
  NET.recon=false;NET.reconKick=false;if(MODE==='client')oppLeft();}
// o: {via:'wsb', own} = a battle hosted on Cloudflare (own: create it). Returns true, or the error when joining failed.
// o.pw: the password for a password-protected game (asked by askPw, or from an invite link)
async function joinGame(p,o){if(NET.game)return;const code=p.presence.g.c,jo=o&&o.via?o:(p.presence.g.cf?{via:'wsb'}:undefined),own=!!(o&&o.own);$('mpstatus').textContent=own?'Connecting…':'Joining…';NET.joined=0;
  if(!own){NET.pw=o&&typeof o.pw==='string'?o.pw:'';NET.joinP=p;}
  try{NET.game=await NET.room.join('tc-'+code,jo);}catch(e){NET.game=null;if(own)return e||{};if(e&&e.type==='password'){pwRefused(p,e.why);return e;}$('mpstatus').textContent=e&&e.why==='busy'?'The game server is busy right now. Try again later.':e&&e.why==='full'?'That game is full.':window.WW3_P2P?'No open battle with code '+code.toUpperCase()+' was found. Check the code and make sure the battle\'s lobby is still open.':'Could not join that game.';NET.game=null;return e||{};}
  mpIn(1);NET.hostPeer=p.peer;NET.code='join';NET.jcode=code;NET.baseCode=code;NET.gen=0;NET.via=NET.game.via||null;NET.tok=NET.wantSpec?null:joinTok(code);NET.lastRx=0;NET.lastSeq=0;NET.srvT=0;NET.interpD=.125;NET.dropCnt=0;NET.oooDropCnt=0;NET._vpLast=null;NET._vpT=0;NET._fxFrameN=0;wireClient(NET.game);NET.cq=[];NET.cs=Math.floor(Date.now()/10);
  // keep-alive + 'host lost' watchdog. The watchdog counts from the last update, or from the end of this player's loading
  // screen / the battle start if none came yet (before, a player who had heard nothing since the start never noticed, so a
  // host that had given up on them left them on a frozen battle: no army, starting money). The loading flag (ld) tells
  // the host this player is busy loading, so it doesn't count the silence of a slow load as a dropped connection.
  // When this page itself froze for a while (busy loading, a slow phone, a background tab), the silence is ours, not the
  // host's: the watchdog starts counting again from when the page came back (NET.stW). Before the first update ever
  // arrives the host may simply still be on its own loading screen, so that wait is much longer (45 s).
  clearInterval(NET.pingI);NET.pingI=setInterval(()=>{if(!NET.game&&!NET.recon){clearInterval(NET.pingI);return;}const w=performance.now(),ld=window.LOADING?1:0;if(ld)NET.ldW=w;if(NET.pgW&&w-NET.pgW>1800)NET.stW=w;NET.pgW=w;
    if(MODE==='client'&&!NET.recon&&!ld&&(NET.lastRx?w-Math.max(NET.lastRx,NET.ldW||0,NET.stW||0)>5000:w-Math.max(NET.ldW||0,NET.startW||0,NET.stW||0)>45000)){clientReconnect();return;}if($('cfNet'))$('cfNet').textContent=cfNetText();if(NET.game)NET.game.presence({pg:Date.now(),pi:NET.ping?Math.round(NET.ping):null,ld}).catch(()=>{});},1000);
  let n=0;const hello=()=>{if(MODE!=='single'){clearInterval(NET.helloI);return;}if(NET.joined&&NET.cf&&NET.cf.blob)return;if(n++>12&&!NET.joined&&!/Joined/.test($('mpstatus').textContent)){clearInterval(NET.helloI);$('mpstatus').textContent='The battle did not answer. It may have already started.';leaveNet();return;}if(n>14&&n%3)return;if(!NET.myPeer){const me=NET.game.peers().find(q=>q.sameTab);if(me)NET.myPeer=me.peer;}const hpw=NET.pw&&NET.via!=='wsb'?NET.pw:undefined;NET.game.presence({hi:NET.wantSpec?{sp:1,n:n,ed:0,pw:hpw}:{f:setup.p,n:n,tok:NET.tok,ed:NET.canEmit===false?0:1,pw:hpw,id:idPayload(),hp:hostPower()}}).catch(()=>{});if(NET.canEmit!==false)NET.game.emit('hello',NET.wantSpec?{sp:1,pw:hpw}:{f:setup.p,pw:hpw}).catch(e=>{if(e&&e.code==='not_permitted')NET.canEmit=false;});};
  hello();NET.helloI=setInterval(hello,1500);if(!own)$('mpstatus').textContent='Connecting…';return true;}
// Set the Conditions choice and light up its menu button. The host's choice is used only for that battle: the player's
// own menu choice (NET.ownW) comes back when they leave the battle, so their next solo battle uses their own Conditions.
function wxSet(w){setup.w=w;if(typeof ssnUI==='function')ssnUI();if(typeof condUI==='function')condUI();}
// How strong this device is as a battle host, should the battle have to move to a player (07b sbPick): a ~20 ms CPU
// test, run once, x0.35 on a touch-only device, a little more for more cores. Typical PC 150-600, phone 30-120.
function hostPower(){if(NET.hp>0)return NET.hp;let n=0,x=1;const a=new Float64Array(2048),t0=performance.now();
  while(performance.now()-t0<20&&n<1e5){for(let i=0;i<2048;i++){x=(x*1.0000001+a[i]+i)%1e6;a[i]=x*.5;}n++;}
  let coarse=false;try{coarse=matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches;}catch(e){}
  const cores=Math.min(16,(typeof navigator!=='undefined'&&navigator.hardwareConcurrency)||2);
  return NET.hp=Math.max(1,Math.min(1e5,Math.round(n*(coarse?.35:1)*(1+cores/16))));}
function leaveNet(){try{LK.forget('b');LK.forget('g');LK.cd.t0=0;LK.cd.off=0;}catch(e){}if(NET.ownW!=null){wxSet(NET.ownW);NET.ownW=null;}NET.spec=0;NET.specAll=0;NET.wantSpec=0;NET.specs=[];NET.lobbySpec=[];NET.isSpec={};document.body.classList.remove('spec');NET.cf=null;NET.aiFlags=null;NET.joined=0;NET.sv=0;NET.hostNote='';clearInterval(NET.helloI);clearInterval(NET.pingI);clearTimeout(NET._cqT);NET._cqT=0;NET.ping=0;NET.pings={};if(NET.game)NET.game.leave().catch(()=>{});NET.game=null;NET.code=null;NET.opp=null;NET.hostPeer=null;NET.lobby=[];NET.peers=null;if(NET.room)NET.room.presence({g:null}).catch(()=>{});mpIn(0);}
/* ---------- password-protected games (online edition only) ----------
   The creator may type a password under "Play online" / "New battle" (a new private battle). The game list shows a 🔒 and never carries the password; joiners
   are asked for it. The server checks it (relay room and Cloudflare battle: salted hash, rate-limited; server/src/
   password.js), and a browser host checks it too for players who reach it directly. NET.pw: this game's password. */
function pwVal(){const i=$('hostpw');return i&&window.WW3_P2P?String(i.value||'').trim().slice(0,64):'';}
function pwFrom(s){const m=String(s||'').match(/[#&?\s]pw=([^&\s#]*)/);if(!m)return null;try{return decodeURIComponent(m[1]).trim().slice(0,64);}catch(e){return null;}}
function pwField(){if(!window.WW3_P2P||!NET.room||$('hostpw'))return;const h=$('host');if(!h)return;const row=h.closest('.row')||h.parentNode,d=document.createElement('div');d.className='row joinrow pwrow';
  const i=document.createElement('input');i.id='hostpw';i.type='password';i.maxLength=64;i.placeholder='🔒 Password (optional): for a private battle';i.autocomplete='new-password';i.spellcheck=false;i.setAttribute('aria-label','Password for your game (optional): only friends who know it can join');i.title='Optional. Leave empty for a game anyone can join.';
  i.onkeydown=e=>{if(e.key==='Enter'){initAudio();newBattle();}};d.append(i);row.parentNode.insertBefore(d,row.nextSibling);
  // shown with the button only (not while this player is in a lobby)
  try{new MutationObserver(()=>{d.hidden=!!h.hidden;}).observe(h,{attributes:true,attributeFilter:['hidden']});}catch(e){}d.hidden=!!h.hidden;}
// the browser host's check of a newcomer's password: null = fine, else 'need' / 'bad' / 'limit' (wrong guesses: 10 a minute)
function pwHostCheck(peer,given){const now=Date.now(),B=NET.pwBad=NET.pwBad&&now-NET.pwBad.at<60000?NET.pwBad:{at:now,n:0,seen:{}};
  if(typeof given!=='string'||!given)return 'need';
  if(B.n>=10)return 'limit';
  const a=String(given),b=String(NET.pw);let d=a.length^b.length;for(let k=0;k<b.length;k++)d|=(a.charCodeAt(k)|0)^b.charCodeAt(k);
  if(!d)return null;if(!B.seen[peer]){B.seen[peer]=1;B.n++;}return 'bad';}
function pwRefused(p,why){if(why==='pwlimit'){$('mpstatus').textContent='Too many wrong passwords. Wait a minute, then try again.';return;}askPw(p,why==='badpw'?'Wrong password. Try again.':null);}
// ask for a game's password (inline, phone-friendly), then join with it
function askPw(p,msg){if(!p||NET.game)return;const code=String(p.presence.g.c||'').toUpperCase(),el=$('mpstatus');el.innerHTML='';const box=document.createElement('div');box.className='pwask';
  const t=document.createElement('div');t.className=msg?'pwmsg bad':'pwmsg';t.style.margin='4px 0';if(msg){t.style.color='#ea5a40';t.style.fontWeight='600';}t.textContent=msg||`🔒 Game ${code} is password protected. Enter its password to join.`;
  const r=document.createElement('div');r.className='row joinrow';const i=document.createElement('input');i.id='joinpw';i.type='password';i.maxLength=64;i.placeholder='Password';i.autocomplete='off';i.spellcheck=false;i.setAttribute('aria-label','Password for game '+code);
  const go=document.createElement('button');go.className='big';go.id='joinpwgo';go.textContent='Join';const no=document.createElement('button');no.className='big ghost';no.textContent='Cancel';
  const join=()=>{const v=String(i.value||'').trim().slice(0,64);if(!v){i.focus();return;}initAudio();joinGame(p,{pw:v});};
  go.onclick=join;i.onkeydown=e=>{if(e.key==='Enter')join();};no.onclick=()=>{el.textContent='';renderGames();};
  r.append(i,go,no);box.append(t,r);el.append(box);setTimeout(()=>{try{i.focus();}catch(e){}},0);}
function oppLeft(){if(!G||G.over)return;pushLog('The connection to the battle was lost.','w');showEnd(-1,'The connection to the battle was lost, so the battle has ended.');}
// a keep-alive list named units this client doesn't have (a missed update): ask the host for a full copy (at most every 2 s)
function askKeyframe(force){if(typeof RP!=='undefined'&&RP.on)return;const w=performance.now();if(!force&&NET.krW&&w-NET.krW<2000)return;NET.krW=w;if(NET.game)NET.game.presence({kr:Math.round(w)}).catch(()=>{});}
function doAct(a){if(RP.on||NET.spec)return;if(MODE==='client'){if(!NET.game)return;
    // orders travel in this player's presence (any invited player may set it): a rolling, numbered queue the host
    // reads and de-duplicates, trimmed to the presence size limit (first cmd immediate, bursts coalesced at 50ms)
    NET.cq=NET.cq||[];NET.cs=(NET.cs||0)+1;NET.cq.push({s:NET.cs,a});while(NET.cq.length>14||(NET.cq.length>1&&JSON.stringify(NET.cq).length>3300))NET.cq.shift();
    const now=performance.now();
    if(now-(NET._cqAt||0)>=50&&!NET._cqT){NET._cqAt=now;NET.game.presence({cq:NET.cq}).catch(()=>{});}
    else if(!NET._cqT){const g0=NET.game;NET._cqT=setTimeout(()=>{NET._cqT=0;NET._cqAt=performance.now();if(NET.game===g0&&MODE==='client'&&NET.cq&&NET.cq.length)g0.presence({cq:NET.cq}).catch(()=>{});},Math.max(8,50-(now-(NET._cqAt||0))));}
    orderFeedback(a);}else act(ME,a);}
// Far from the host an order takes a round trip before units move, so on this screen they turn toward the destination at
// once (held until the host's own update can have arrived); the host's state takes over from there.
function orderFeedback(a){if(!G||!a||!Array.isArray(a.ids)||!(a.t==='go'||a.t==='line'||a.t==='atk'))return;const until=G.t+Math.min(1.2,(NET.ping||250)/1000+.3);
  const tgt=a.t==='atk'?G.byId.get(a.tid):null;
  const n=a.ids.length;a.ids.forEach((id,i)=>{const e=G.byId.get(id);if(!e||e.team!==ME||e.isB)return;let tx=tgt?tgt.x:a.x,ty=tgt?tgt.y:a.y;if(a.t==='line'&&typeof a.x2==='number'&&n>1){const f=i/(n-1);tx=a.x+(a.x2-a.x)*f;ty=a.y+(a.y2-a.y)*f;}
    if(typeof tx!=='number'||typeof ty!=='number'||Math.hypot(tx-e.x,ty-e.y)<4)return;e.tva=Math.atan2(ty-e.y,tx-e.x);e.fbT=until;});}

/* ---------- client: receive ---------- */
const IB_CAP=6,_ibOut=new Float64Array(6),COSMETIC_FX=new Set(['muz','tr','pj','salvo','boom','smoke','heal','halo']);
function ibPush(e,t,x,y,va,ta){let b=e._ib;if(!b)b=e._ib=new Float64Array(IB_CAP*5);let h=e._ibH|0,n=e._ibN|0;
  if(n>0){const li=((h+n-1)%IB_CAP)*5,lt=b[li];if(t<lt-1e-4)return;
    if(Math.abs(t-lt)<=1e-4){b[li]=t;b[li+1]=x;b[li+2]=y;b[li+3]=va;b[li+4]=ta;return;}
    const gap=Math.max(.25,(NET.iv||.1)*2.5);
    if(t-lt>gap){const ax=b[li+1],ay=b[li+2],ava=b[li+3],ata=b[li+4],at=t-Math.max(.1,NET.iv||.1);
      let s0;if(n<IB_CAP){s0=((h+n)%IB_CAP)*5;n++;e._ibN=n;}else{s0=h*5;h=(h+1)%IB_CAP;e._ibH=h;}
      b[s0]=at;b[s0+1]=ax;b[s0+2]=ay;b[s0+3]=ava;b[s0+4]=ata;}}
  let slot;if(n<IB_CAP){slot=((h+n)%IB_CAP)*5;e._ibN=n+1;}else{slot=h*5;e._ibH=(h+1)%IB_CAP;}
  b[slot]=t;b[slot+1]=x;b[slot+2]=y;b[slot+3]=va;b[slot+4]=ta;}
function ibSample(e,rT,out){const b=e._ib,n=e._ibN|0;if(!b||!n)return false;const h=e._ibH|0;
  if(n===1){const p=h*5;out[0]=b[p+1];out[1]=b[p+2];out[2]=b[p+3];out[3]=b[p+4];out[4]=0;out[5]=0;return true;}
  const p0=h*5;
  if(rT<=b[p0]){const p1=((h+1)%IB_CAP)*5,dt=b[p1]-b[p0];out[0]=b[p0+1];out[1]=b[p0+2];out[2]=b[p0+3];out[3]=b[p0+4];
    out[4]=dt>1e-4?(b[p1+1]-b[p0+1])/dt:0;out[5]=dt>1e-4?(b[p1+2]-b[p0+2])/dt:0;return true;}
  for(let i=0;i<n-1;i++){const i0=((h+i)%IB_CAP)*5,i1=((h+i+1)%IB_CAP)*5,t0=b[i0],t1=b[i1];
    if(rT<=t1){const span=t1-t0,u=span>1e-4?Math.max(0,Math.min(1,(rT-t0)/span)):1,dx=b[i1+1]-b[i0+1],dy=b[i1+2]-b[i0+2];
      if(dx*dx+dy*dy>160000){out[0]=b[i1+1];out[1]=b[i1+2];out[2]=b[i1+3];out[3]=b[i1+4];out[4]=0;out[5]=0;return true;}
      out[0]=b[i0+1]+dx*u;out[1]=b[i0+2]+dy*u;
      let dva=(b[i1+3]-b[i0+3])%6.283185307179586;if(dva>3.141592653589793)dva-=6.283185307179586;else if(dva<-3.141592653589793)dva+=6.283185307179586;
      let dta=(b[i1+4]-b[i0+4])%6.283185307179586;if(dta>3.141592653589793)dta-=6.283185307179586;else if(dta<-3.141592653589793)dta+=6.283185307179586;
      out[2]=b[i0+3]+dva*u;out[3]=b[i0+4]+dta*u;out[4]=span>1e-4?dx/span:0;out[5]=span>1e-4?dy/span:0;return true;}}
  const l1=((h+n-1)%IB_CAP)*5,l0=((h+n-2)%IB_CAP)*5,dt=b[l1]-b[l0];let vx=0,vy=0;
  if(dt>1e-4&&dt<0.8){const dx=b[l1+1]-b[l0+1],dy=b[l1+2]-b[l0+2];if(dx*dx+dy*dy<25600){vx=dx/dt;vy=dy/dt;}}
  const exT=Math.min(.20,Math.max(0,rT-b[l1])),damp=exT>0?exT*(1-exT*1.8):0;
  out[0]=b[l1+1]+vx*damp;out[1]=b[l1+2]+vy*damp;out[2]=b[l1+3];out[3]=b[l1+4];out[4]=vx;out[5]=vy;return true;}
function netSyncVp(dt){if(MODE!=='client'||!NET.game||typeof cam==='undefined')return;NET._vpT=(NET._vpT||0)+dt;
  const d=Math.max(260,Math.min(1800,cam.dist||400)),hw=Math.max(420,Math.round(d*1.35)),hh=Math.max(340,Math.round(d*1.05));
  const cx=Math.round(cam.x||MAPW*.5),cy=Math.round(cam.y||MAPH*.5);
  const vp=[Math.max(0,cx-hw),Math.max(0,cy-hh),Math.min(MAPW,cx+hw),Math.min(MAPH,cy+hh)],L=NET._vpLast;
  const moved=!L||Math.abs(vp[0]-L[0])>90||Math.abs(vp[1]-L[1])>90||Math.abs(vp[2]-L[2])>90||Math.abs(vp[3]-L[3])>90;
  if(!L||(moved&&NET._vpT>=.15)||NET._vpT>=.6){NET._vpT=0;NET._vpLast=vp;NET.game.presence({vp}).catch(()=>{});}}
function clientTabResume(){if(MODE!=='client'||!G||G.over)return;const w=performance.now();NET.stW=w;NET.ldW=w;NET.rxW=0;NET.srvT=0;
  for(const e of G.ents){e.seenL=G.t;if(!e.isB){e._ibN=0;e._ex=0;e._ey=0;}}askKeyframe(true);}
function netInVp(x,y){const vp=NET._vpLast;if(vp)return x>=vp[0]-220&&x<=vp[2]+220&&y>=vp[1]-220&&y<=vp[3]+220;if(typeof cam==='undefined')return true;const d=Math.max(260,Math.min(1800,cam.dist||400)),hw=Math.max(420,Math.round(d*1.35))+220,hh=Math.max(340,Math.round(d*1.05))+220;return Math.abs(x-(cam.x||MAPW*.5))<=hw&&Math.abs(y-(cam.y||MAPH*.5))<=hh;}
function netCullNote(id){const C=NET._culled||(NET._culled=new Map());C.set(id,G?G.t:0);if(C.size>400){const cut=(G?G.t:0)-6;for(const [k,t] of C)if(t<cut||C.size>300)C.delete(k);}}
function applySnap(d){if(!G||!Array.isArray(d.e))return;const now=G.t;let needKf=false;
  if(typeof d.sq==='number'){if(d.f&&typeof d.t==='number'&&d.t>=(NET.lastSnapT||0)){NET.lastSeq=d.sq;NET.srvT=d.t;}else if(d.sq<(NET.lastSeq||0)){NET.oooDropCnt=(NET.oooDropCnt|0)+1;return;}else if(d.sq>(NET.lastSeq||0)){if(NET.lastSeq&&d.sq>NET.lastSeq+1)NET.dropCnt=(NET.dropCnt|0)+(d.sq-NET.lastSeq-1);if(NET.lastSeq&&d.sq-NET.lastSeq>=6)needKf=true;NET.lastSeq=d.sq;}}
  else if(typeof d.t==='number'&&d.t+1e-6<(NET.lastSnapT||0)&&!d.f){NET.oooDropCnt=(NET.oooDropCnt|0)+1;return;}
  if(typeof d.t==='number'){NET.lastSnapT=Math.max(NET.lastSnapT||0,d.t);
    if(!NET.srvT)NET.srvT=d.t;else if(d.t>NET.srvT){const dlt=d.t-NET.srvT;NET.srvT+=dlt>.6?dlt:dlt*.25;}
    const drift=d.t-G.t;if(Math.abs(drift)>.5)G.t+=Math.abs(drift)>3?drift:drift*.2;}
  if(d.iv>0)NET.iv=Math.min(3,+d.iv);
  const st=typeof d.t==='number'?d.t:(NET.lastSnapT||0);
  // arrival-interval & jitter estimate (for smooth interpolation): keep burst catch-up gaps so TCP stalls don't bias ia high
  {const w=performance.now()/1000;if(!(d.e.length===0&&!(d.de&&d.de.length)&&d.k)&&st>(NET.prevT||0)){if(NET.rxW&&st-(NET.prevT||0)<=1.5*Math.max(.1,NET.iv||.1)){const iv0=NET.iv||.1,gap=Math.max(0,Math.min(.6,w-NET.rxW));NET.iaDev=NET.ia?(NET.iaDev||0)*.88+Math.min(.2,Math.abs(gap-iv0))*.12:0;NET.ia=NET.ia?NET.ia*.88+gap*.12:Math.max(iv0,gap);}NET.rxW=w;NET.prevT=st;}}
  if(Array.isArray(d.dr))for(const id of d.dr){netCullNote(id);const e=G.byId.get(id);if(e&&!e.dead)e.gone=true;}
  if(Array.isArray(d.k)&&d.kb){const C=NET._culled;let miss=0;for(const id of d.k){const e=G.byId.get(id);if(e){e.seenAt=st;e.seenL=now;e._preRecon=0;}else if(!C||!C.has(id))miss++;}if(miss)needKf=true;}
  else if(Array.isArray(d.k)){const b=NET.spec?-1:1<<ME;for(let i=0;i+1<d.k.length;i+=2){if(!((d.k[i+1]|0)&b))continue;const e=G.byId.get(d.k[i]);if(e){e.seenAt=st;e.seenL=now;e._preRecon=0;}}}
  const rT=(NET.srvT||st)-(NET.interpD||.125);
  for(const a of d.e){if(!Array.isArray(a)||a.length<11)continue;let f=a[9];if(a.length>=13&&NET.spec)f&=~FLG.mem;else if(a.length>=13){const b=1<<ME;if(!(a[11]&b)&&!(a[12]&b)){netCullNote(a[0]);const o=G.byId.get(a[0]);if(o&&!o.dead)o.gone=true;continue;}f=(a[11]&b)?(f&~FLG.mem):(f|FLG.mem);}const [id,ki,team,x,y,va,ta,hp,mx_,,ex]=a;const kind=KINDS[ki];if(!kind||!(team>=0&&team<G.teams.length))continue;
    if(NET._culled)NET._culled.delete(id);
    let e=G.byId.get(id);const isB=!!STRUCT[kind];
    if(!e){const T=G.teams[team];const ofi=isB?(f>>>19)&63:(ex>>>12)&63;const ofac=ofi>0&&FKEYS[ofi-1]?FKEYS[ofi-1]:null;const s=isB?bstats(ofac||T.fac,kind):stats(ofac||T.fac,kind);e={id,isB,team,kind,s,x,y,va:va/100,tang:ta/100,hp,max:mx_,r:isB?s.size/2:s.r,size:isB?s.size:0,vs:new Array(G.teams.length).fill(true),_ex:0,_ey:0,tx:x,ty:y,authX:x,authY:y};if(ofac){e.ofac=ofac;e._ofac=ofac;}G.ents.push(e);G.byId.set(id,e);if(!isB)ibPush(e,st,x,y,va/100,ta/100);}
    else{e.gone=false;const ofi=isB?(f>>>19)&63:(ex>>>12)&63;const ofac=ofi>0&&FKEYS[ofi-1]?FKEYS[ofi-1]:null;
      if(e.team!==team||e._ofac!==ofac){e.team=team;e.ofac=ofac;e._ofac=ofac;const T=G.teams[team];try{e.s=isB?bstats(ofac||T.fac,kind):stats(ofac||T.fac,kind);}catch(err){}}
      if(!isB){e.tx=x;e.ty=y;e.authX=x;e.authY=y;const prevX=e.x,prevY=e.y,jx=x-prevX,jy=y-prevY;if(d.f||e._preRecon||jx*jx+jy*jy>19600){e._ibN=0;e.x=x;e.y=y;e._ex=0;e._ey=0;ibPush(e,st,x,y,va/100,ta/100);}else{ibPush(e,st,x,y,va/100,ta/100);if(ibSample(e,rT,_ibOut)){const dx=prevX-_ibOut[0],dy=prevY-_ibOut[1],d2=dx*dx+dy*dy;if(d2<14400){if(d2>.25){e._ex=Math.max(-100,Math.min(100,dx));e._ey=Math.max(-100,Math.min(100,dy));}else{e._ex=0;e._ey=0;}}}}}}
    if(!(e.fbT>G.t))e.tva=va/100;e.tta=ta/100;e.hp=hp;e.max=mx_;e.seenAt=st;e.seenL=now;e._preRecon=0;e.ut=st;e.vis=true;
    if(isB){e.built=f&FLG.built?ex/100:1;e.rep=f&FLG.rout?1:0;e.sell=f&FLG.shak?1:0;e.disv=!!(f&FLG.dis);e.dis=0;e.chv=!!(f&FLG.chg);e.mem=!!(f&FLG.mem);e.busy=!!(f&FLG.busy);e.nd=!!(f&FLG.nd);e.stall=!!(f&FLG.stall);{const cp=(f>>>25)&63;e.capP=cp>0?cp/63:0;}if(kind==='uplink')e.chg=ex/100;if(kind==='bunker'&&!(f&FLG.built)){e.occN=ex>>4;e.capN=ex&15;}if(kind==='garrison'){e.occN=ex>>4;e.capN=ex&15;e.built=1;{const cd=civAtXYAny(x,y);if(cd&&cd.dug){e.size=26;e.r=13;if(!e.s.dugout)e.s=Object.assign({},e.s,{name:'Dugout',size:26,dugout:1});}}}e.ang=e.tta;e.x=x;e.y=y;}
    else{e.cargo=f&FLG.cargo?1:0;e.hacking=!!(f&FLG.hack);e.planting=!!(f&FLG.plant);e.landed=!!(f&FLG.land);e.hid=!!(f&FLG.hid);e.mvC=f&FLG.mov?1:0;e.building=!!(f&FLG.busy);e.supp=f&FLG.supp?1:0;e.routV=!!(f&FLG.rout);e.shakV=!!(f&FLG.shak);e.markV=!!(f&FLG.mark);e.lastV=!!(f&FLG.last);e.aband=f&FLG.aband?1:0;e.rank=(f>>9)&3;{const q=(f>>>23)&127;if(e.s&&e.s.cap){e.cargoN=q;e.am=undefined;}else if(q){if(!e.amx)e.amx=ammoCap(e.s,G.teams[e.team]&&G.teams[e.team].fac);e.am=q<=1?0:(q-1)/126*e.amx;}else e.am=undefined;const sp=(f>>>30)&1;e.sup=sp;}e.st=(f>>21)&3;e.mor=(ex&127)-1;e.crit=(ex>>7)&7;e.mod=(ex>>>10)&3;{const cp=(ex>>>18)&15;e.capP=cp>0?cp/15:0;}}}
  if(Array.isArray(d.de)&&d.de.length){const C=NET._culled;for(const row of d.de){if(!Array.isArray(row)||row.length<5)continue;const [id,x,y,va,ta]=row;const e=G.byId.get(id);if(!e){if(netInVp(x,y)&&(!C||!C.has(id)))needKf=true;continue;}const wasPre=!!e._preRecon;e.gone=false;e.vis=true;e.seenAt=st;e.seenL=now;e._preRecon=0;
    if(e.isB){e.x=x;e.y=y;e.ang=ta/100;e.tta=e.ang;}else{e.tx=x;e.ty=y;e.authX=x;e.authY=y;if(!(e.fbT>G.t))e.tva=va/100;e.tta=ta/100;const prevX=e.x,prevY=e.y,jx=x-prevX,jy=y-prevY;if(d.f||wasPre||jx*jx+jy*jy>19600){e._ibN=0;e.x=x;e.y=y;e._ex=0;e._ey=0;ibPush(e,st,x,y,va/100,ta/100);}else{ibPush(e,st,x,y,va/100,ta/100);if(ibSample(e,rT,_ibOut)){const dx=prevX-_ibOut[0],dy=prevY-_ibOut[1],d2=dx*dx+dy*dy;if(d2<14400){if(d2>.25){e._ex=Math.max(-100,Math.min(100,dx));e._ey=Math.max(-100,Math.min(100,dy));}else{e._ex=0;e._ey=0;}}}}e.ut=st;e.mvC=1;}}}
  if(needKf&&(!NET.krW||performance.now()-NET.krW>=1500))askKeyframe();}
function clientTick(dt){dt=Math.min(.05,Math.max(0,dt||0));NET._fxFrameN=0;G.t+=dt;if(NET.srvT)NET.srvT+=dt;else if(NET.lastSnapT)NET.srvT=NET.lastSnapT;const now=G.t;
  let sweep=false;if(NET.reconSweep&&!NET.recon){NET.reconAge=(NET.reconAge||0)+dt;if(NET.reconAge>=1.5){sweep=true;NET.reconSweep=0;}}
  const targetD=Math.max(.10,Math.min(.34,Math.max(NET.iv||.1,NET.ia||.11)+1.8*(NET.iaDev||0)));
  NET.interpD=NET.interpD?NET.interpD+(targetD-NET.interpD)*Math.min(1,dt*2):targetD;
  const rT=(NET.srvT||NET.lastSnapT||0)-NET.interpD,errDecay=Math.exp(-dt*10),oneWay=Math.min(.22,Math.max(.02,(NET.ping||120)/2000));
  const ttl=Math.max(3.5,(NET.iv||.2)*8),ref=NET.lastSnapT||0,bTtl=Math.max(5,ttl*2),E=G.ents,en=E.length;let anyGone=false;
  for(let i=0;i<en;i++){const e=E[i];
    if(!e.isB){
      if(e._ibN&&ibSample(e,rT,_ibOut)){
        if(e._ex||e._ey){e._ex*=errDecay;e._ey*=errDecay;if(Math.abs(e._ex)<.05)e._ex=0;if(Math.abs(e._ey)<.05)e._ey=0;}
        e.x=_ibOut[0]+(e._ex||0);e.y=_ibOut[1]+(e._ey||0);
        if(!(e.fbT>now))e.tva=_ibOut[2];e.tta=_ibOut[3];
        const b=e._ib,h=e._ibH|0,n=e._ibN|0,l1=((h+n-1)%IB_CAP)*5,tL=b[l1],xL=b[l1+1],yL=b[l1+2];
        if(n>=2&&e.mvC){const l0=((h+n-2)%IB_CAP)*5,dtL=tL-b[l0];
          if(dtL>1e-4&&dtL<.45){let vx=(xL-b[l0+1])/dtL,vy=(yL-b[l0+2])/dtL;const sp=Math.sqrt(vx*vx+vy*vy),maxSpd=e.s&&e.s.spd?e.s.spd*1.35:180;
            if(sp>maxSpd){vx*=maxSpd/sp;vy*=maxSpd/sp;}
            const lead=Math.min(.35,Math.max(0,(NET.srvT-tL)+oneWay));e.authX=xL+vx*lead;e.authY=yL+vy*lead;}
          else{e.authX=xL;e.authY=yL;}}
        else{e.authX=xL;e.authY=yL;}
      }else if(e.authX==null){e.authX=e.x;e.authY=e.y;}
      e.va=lerpA(e.va,e.tva!=null?e.tva:e.va,dt*10);e.tang=lerpA(e.tang,e.tta!=null?e.tta:e.tang,dt*10);if(e.mvC)e.mv=now;
    }
    const sl=now-(e.seenL==null?now:e.seenL);if(e.isB){if(!e.mem&&(ref-e.seenAt>bTtl||sl>16))e.gone=true;}else if(ref-e.seenAt>ttl||sl>10)e.gone=true;if(sweep&&e._preRecon&&!e.mem)e.gone=true;if(e.gone)anyGone=true;}
  if(anyGone){for(let i=0;i<en;i++){const e=E[i];if(e.gone){if(G.byId.get(e.id)===e)G.byId.delete(e.id);if(!netInVp(e.x,e.y))netCullNote(e.id);}}G.ents=E.filter(e=>!e.gone);G.sel=G.sel.filter(e=>!e.gone);}
  netSyncVp(dt);}
function applyEvents(d){if(!d||!Array.isArray(d.e))return;const hasCam=typeof cam!=='undefined',cx=hasCam?cam.x:0,cy=hasCam?cam.y:0,chw=hasCam?Math.max(680,(cam.dist||400)*1.75):1e6,chh=hasCam?Math.max(540,(cam.dist||400)*1.4):1e6;
  const near=(x,y)=>!hasCam||(Math.abs(x-cx)<=chw&&Math.abs(y-cy)<=chh);
  for(const v of d.e){if(!Array.isArray(v))continue;const [type,...args]=v;if(type==='est'){if(G&&args[0]&&typeof args[0]==='object')G.endStats=args[0];continue;}if(!FXH[type]||type==='end'&&false)continue;
    if(type==='die'||type==='gone'){const e=G.byId.get(args[0]);if(e){e.dead=true;e.gone=true;G.byId.delete(e.id);if(G.sel.includes(e))G.sel=G.sel.filter(x=>x!==e);}}
    else if(type==='log'&&args[0]!==ME)continue;
    else if(COSMETIC_FX.has(type)){if(hasCam&&typeof args[0]==='number'&&!near(args[0],args[1])&&((type!=='tr'&&type!=='pj'&&type!=='salvo')||!near(args[3],args[4])))continue;if((NET._fxFrameN||0)>=45)continue;NET._fxFrameN=(NET._fxFrameN||0)+1;}
    try{FXH[type](...args);}catch(e){}}}
function applyTeam(d){if(!G||!d)return;if(d.ct!==undefined)ctApply(d.ct);if(Array.isArray(d.dg))dgApply(d.dg);if(Array.isArray(d.wd))wdApply(d.wd);if(Array.isArray(d.dm))damApply(d.dm);if(d.t10&&typeof t10Apply==='function')t10Apply(d.t10);if(d.as&&typeof asymApply==='function')asymApply(d.as);G.ewv=d.ew?Object.assign({},d.ew,{rt:G.t}):null;if(typeof d.ak==='number'&&NET.cq&&NET.cq.length&&NET.cq[0].s<=d.ak){NET.cq=NET.cq.filter(c=>c.s>d.ak);if(NET.game)NET.game.presence({cq:NET.cq}).catch(()=>{});}if(typeof d.mg==='number')NET.gen=Math.max(NET.gen||0,d.mg|0);if(d.sb===0&&NET.isStandby){NET.isStandby=false;NET.lastCk=null;}const T=G.teams[ME];T.credits=d.c|0;T.auto=bfAuUnpack(d.au);
  for(const e of G.ents)if(e.isB&&e.team===T.id&&CATS.includes(e.kind)){const z=d.q&&d.q[e.id];
    if(!z){if(!e.q||e.q.length)e.q=[];if(e.rally)e.rally=null;e.surgeT=0;e.surgeCd=0;}
    else{const q0=z[0];let qSame=e.q&&e.q.length===q0.length;
      if(qSame)for(let i=0;i<q0.length;i++){const a=e.q[i],b=q0[i];if(a.kind!==b[0]||a.p!==b[1]||a.c!==b[2]){qSame=false;break;}}
      if(!qSame){const nq=new Array(q0.length);for(let i=0;i<q0.length;i++){const [k,p,c]=q0[i];nq[i]={kind:k,t:p*prodTime(T,stats(e.ofac||T.fac,k)),p,c};}e.q=nq;}
      const r1=z[1];if(!r1){if(e.rally)e.rally=null;}else if(!e.rally||e.rally.x!==r1[0]||e.rally.y!==r1[1])e.rally={x:r1[0],y:r1[1]};
      const sg=z[2];if(Array.isArray(sg)){e.surgeT=sg[0]>0?G.t+sg[0]:0;e.surgeCd=sg[1]>0?G.t+sg[1]:0;}else{e.surgeT=0;e.surgeCd=0;}}}
  T.rq={};for(const c in (d.rq||{})){const [k,p]=d.rq[c];if(UPG[k])T.rq[c]={key:k,t:p*UPG[k].time};}
  {const uArr=Array.isArray(d.u)?d.u:[];let uCnt=0,uChg=false;
    for(let i=0;i<uArr.length;i++){const k=uArr[i];if(UPG[k]){uCnt++;if(!T.upg||!T.upg[k])uChg=true;}}
    if(!T.upg||uChg||uCnt!==(T._uCnt|0)){T.upg={};for(let i=0;i<uArr.length;i++){const k=uArr[i];if(UPG[k])T.upg[k]=true;}T._uCnt=uCnt;upgReset(T);}}
  T.charge=+d.ch||0;T.sanc=d.sn>0?G.t+d.sn:0;T.mart=d.mo>0?G.t+d.mo:0;if(d.rb===-1){T.ldDead=1;T.rebuy=1e9;}else{T.ldDead=0;T.rebuy=d.rb>0?G.t+d.rb:0;}T.hrb=d.hb>0?G.t+d.hb:0;if(Array.isArray(d.ld)){const L=ldState(T);L.c1=G.t+d.ld[0];L.c2=G.t+d.ld[1];L.mm=G.t+d.ld[2];}if(Array.isArray(d.hc))for(const [hi,hc] of d.hc){const hu=G.byId.get(hi);if(hu)hu.habT=G.t+hc;}if(Array.isArray(d.ucd)){const um=new Map();for(const r of d.ucd)um.set(r[0],r);for(const u of G.ents)if(!u.isB&&u.team===T.id){const r=um.get(u.id);if(r){u.repT=r[1]>0?G.t+r[1]:0;u.swarmT=r[2]>0?G.t+r[2]:0;u.wpT=r[3]>0?G.t+r[3]:0;u.jamT=r[4]>0?G.t+r[4]:0;u.navbT=r[5]>0?G.t+r[5]:0;u.radCd=r[6]>0?G.t+r[6]:0;u.adCd=r[7]>0?G.t+r[7]:0;}else{u.repT=0;u.swarmT=0;u.wpT=0;u.jamT=0;u.navbT=0;u.radCd=0;u.adCd=0;}}}T.tunN=d.tn|0;if(Array.isArray(d.ac))for(const [i,c] of d.ac)if(G.teams[i])G.teams[i].credits=+c||0;T.tunK=d.tk&&typeof d.tk==='object'?d.tk:{};T.fortN=d.fn|0;T.fortK=d.fk&&typeof d.fk==='object'?d.fk:{};if(WEATHER[d.wx]){G.wx=G.wx||{t:0,next:1e9};G.wx.k=d.wx;}
  {const mn=Array.isArray(d.mn)?d.mn:[];let mSame=G.mines&&G.mines.length===mn.length;
    if(mSame)for(let i=0;i<mn.length;i++){const m=G.mines[i],r=mn[i],tm=r[2]==null?ME:r[2];if(m.x!==r[0]||m.y!==r[1]||m.team!==tm||m.nav!==(r[3]?1:0)||!!(m.dt&&m.dt[ME])!==!!r[4]){mSame=false;break;}}
    if(!mSame){if(!mn.length)G.mines=[];else G.mines=mn.map(([x,y,tm,nv,det])=>({x,y,team:tm==null?ME:tm,arm:0,nav:nv?1:0,dt:det?{[ME]:1e9}:{}}));G.mineV=(G.mineV|0)+1;}}
  T.gxp=d.gx|0;T.rank=d.rk|0||1;T.spent=d.sp|0;{const nd=d.dc||'',np=d.dp?d.dp.split(','):[];if(nd!==T.gdoc||np.length!==Object.keys(T.gperk||{}).length){T.gdoc=nd;T.gperk={};for(const k of np)if(GDOC_PERKS[k])T.gperk[k]=1;T._uk=null;}}
  T.pw={};for(const k in (d.pw||{}))if(POWERS[k]){const v=d.pw[k];T.pw[k]=Array.isArray(v)?{cd:+v[0]||0,lv:+v[1]||1}:{cd:+v||0,lv:1};}
  if(!d.rv||!d.rv.length){if(!T.reveals||T.reveals.length)T.reveals=[];}else T.reveals=d.rv.map(([x,y,r,t])=>({x,y,r,t}));
  T.rally=d.rl?{x:d.rl[0],y:d.rl[1]}:null;
  if(Array.isArray(d.oil))d.oil.forEach((v,i)=>{const o=G.oil[i];if(o&&Array.isArray(v)){o.owner=v[0];if(Array.isArray(v[1]))o.cp=v[1].map(x=>+x||0);o.dead=!!v[2];o.hp=+v[3]||0;o.cont=v[4]?1:0;}});if(Array.isArray(d.out))d.out.forEach((x,i)=>{if(G.teams[i]&&x&&!G.teams[i].out){G.teams[i].out=true;if(i===ME&&!NET.spec)showElim();}});
  if(G.lgd){const ch=Array.isArray(d.dcg)?d.dcg:[];if(ch.length||(G.lgd.ch&&G.lgd.ch.length))G.lgd.ch=ch.map(([id,x,y,team,bi,det])=>({id,x,y,team,bi,dt:det?{[ME]:1e9}:{}}));}
  if(d.lg&&G.lgd)lgApply(d.lg);
  if(Array.isArray(d.sf))G.sfd=d.sf;
  if(Array.isArray(d.bc))G.bcd=d.bc;
  if(Array.isArray(d.rs))G.repSt=d.rs.map(([team,x,y,r,t])=>({team,x,y,r,t:G.t+t}));
  if(Array.isArray(d.wpz))G.wpZones=d.wpz.map(([team,x,y,r,t])=>({team,x,y,r,t:G.t+t}));
  if(Array.isArray(d.rds))G.radScans=d.rds.map(([team,x,y,r,a,arc,t])=>({team,x,y,r,a,arc,t:G.t+t}));
  if(Array.isArray(d.amc))G.amCaches=d.amc.map(([id,team,x,y,am,amx,hp,max,r,kk,st,cap,capT,det])=>({id,team,x,y,am,amx,hp,max,r,kind:kk===0?'cache':kk===1?'air':'salvage',stealth:st?1:0,cap:+cap||0,capT,det:det|0}));
  if(Array.isArray(d.tc)&&typeof tcApply==='function')tcApply(d.tc);
  if(Array.isArray(d.te)){T.teGross=d.te[0]|0;T.teUpkeep=d.te[1]|0;T.teNet=d.te[2]|0;T.teUpkeepPct=d.te[3]|0;T.teRallyTi=d.te[4]!=null?d.te[4]:-1;}
  if(Array.isArray(d.fa))d.fa.forEach((a,i)=>{if(G.fields[i])G.fields[i].amt=a;});if(Array.isArray(d.gd))d.gd.forEach((k,i)=>{const O=G.teams[i];if(O&&i!==ME&&O.gdoc!==k){O.gdoc=GDOC[k]?k:'';}});}


// the browser host's spectators: in the lobby they wait in NET.lobbySpec (they get the start with the players); once
// the battle runs they join at once (07a specJoin). Never more than SPEC_MAX, never a seated player.
function browserSpec(peer){if(!NET.game)return;if(NET.peers&&NET.peers.indexOf(peer)>=0)return;if(NET.lobby&&NET.lobby.some(p=>p.peer===peer))return;
  if(MODE==='host'){specJoin(peer);return;}if(MODE!=='single')return;NET.lobbySpec=NET.lobbySpec||[];
  if(!NET.lobbySpec.includes(peer)){if(NET.lobbySpec.length>=SPEC_MAX){NET.game.emit('lobby',{n:0,to:peer,full:1,spec:1}).catch(()=>{});return;}NET.lobbySpec.push(peer);}
  NET.game.emit('lobby',{n:NET.lobby.length+1,to:peer,spec:1}).catch(()=>{});renderLobby();}

/* ================= YOUTUBE MUSIC PLAYLISTS & ACTION MATCHING =================
   Streams Abdullah's YouTube playlists via the official YouTube IFrame Player API:
   - Shia factions (IR, RS, DW, RV) in Battle, Multiplayer, Missions, or Test Range play SHIA_YT_LIST (or custom Shia links).
   - Menus and all other factions in battle play YT_PLAYLISTS.gen (RDGUDgc5_MJj0 Mix, or custom Main links).
   - Action-matching mode (default, SET.ytDyn !== 0): calm base-building plays the built-in calm score (or an optional
     custom Calm YouTube link) and crossfades smoothly into Combat YouTube when fighting erupts, riding volume with battle
     heat (AU.heat) and cooling back down after heavy combat ends. "Always YouTube" keeps YouTube playing all battle.
   Local "My music" uploads still take priority when chosen with imported tracks, victory/defeat stings still play
   at battle end, and if YouTube is offline, blocked, or disabled in Settings > Audio, playback falls back silently
   to the built-in shared soundtrack (mus/st/) without raising AU.err. */
// Curated Shia battle soundtrack: ZERO sad/crying latmiyas — interleaves epic Iranian war symphonies
// (Majid Entezami & Tehran Symphonic Orchestra, Farya Faraji, Ali Aref) with high-energy hamasi/martial latmiyas.
const SHIA_EPIC_VIDS=[
  'n2ZrQpkkWCw', // Majid Entezami & Tehran Symphonic Orchestra — 3. Mvt. Preparation for War (Live)
  'C1ZujKAa2Bo', // Sayed Faqid Al-Mousawi — Qital Al-Arab (epic hamasi)
  '5qQkTGqZeTk', // Majid Entezami — Epic of Khorramshahr (Live)
  '9ukKVOCH4I4', // Morteza Harb — Kulluhum Mithl Abbas (رايتنا ما تطيح, epic hamasi)
  'w1GyakG2zxQ', // Farya Faraji — Immortals (Epic Iranian Music)
  'uEskvUIOoLQ', // Sayed Faqid Al-Mousawi & Sajjad Mohammadi — Hubb Haidar (epic hamasi)
  'yRfpkg4MaL4', // Majid Entezami — The Symphony of Resistance, 4th Mvt.
  '8uk7nvx3HOM', // Morteza Harb — Rayat Al-Imam Al-Abbas (epic martial)
  'Hu877fewFK4', // Farya Faraji — The Safavids (Epic Music of Iran)
  'hDxLyTNEaag', // Hassan Malallah — Ghadab Sarakh Min Ayn Al-Mafar (explosive faza'iya hamasiya)
  'eziF3uA_Oww', // Majid Entezami & Tehran Symphonic Orchestra — 6. Mvt. Victory and Celebration (Live)
  'L0b9Sh6kLRM', // Sayed Faqid Al-Mousawi — Shia Ali (يا حيدر مدد, rallying anthem)
  'ezPXLi5WYVs', // Ali Aref — Immortal Warriors Clash (Persian Epic Orchestral Warfare)
  'GhJUYlEH1Tg', // Ya Abbas Ya Sitr Al-Fawatim — Shayyal Al-Raya (high-energy hamasiya)
  'Q4vyFOyGyJ8', // Farya Faraji — Shapur the Great (Epic Iranian Music)
  'bFhH0uWm7qA', // Abbas Al-Mohammadawi — Ana Al-Wakif Hirasa Ana Al-Abbas (fierce martial)
  'y5eA2Zt78Rs', // Majid Entezami — The Symphony of Karoon, 4th Mvt.
  '3aClssmVRzE', // Morteza Harb — Abbas Qoom Li-Zainab (high-energy)
  'xZ7U5x4r5K4', // Farya Faraji — Valerian's Doom (Epic Iranian Music)
  'by1P3jpGrrI', // Emad Al-Hasnawi — Ajmal Latmiya Hamasiya
  'tX2XvmlZ4OY', // Farya Faraji — Glory of Persepolis (Epic Iranian Music)
  'JUES8MDqEZY', // Sayed Faqid Al-Mousawi — Abbas Hatha Nazla (hamasiya)
  'FGmCPjhh-QM', // Morteza Harb — Ya Abbas Al-Khiyam (hamasiya)
  'd47kfPTcCoI'  // Ali Al-Delfi & Haidar Al-Aboudi — Hamasiya
];
// Verified subsets of SHIA_EPIC_VIDS for the 3-way soundtrack mode toggle (zero invented IDs, zero sad tracks)
const SHIA_ORCH_VIDS=[
  'n2ZrQpkkWCw', // Majid Entezami & Tehran Symphonic Orchestra — 3. Mvt. Preparation for War (Live)
  '5qQkTGqZeTk', // Majid Entezami — Epic of Khorramshahr (Live)
  'w1GyakG2zxQ', // Farya Faraji — Immortals (Epic Iranian Music)
  'yRfpkg4MaL4', // Majid Entezami — The Symphony of Resistance, 4th Mvt.
  'Hu877fewFK4', // Farya Faraji — The Safavids (Epic Music of Iran)
  'eziF3uA_Oww', // Majid Entezami & Tehran Symphonic Orchestra — 6. Mvt. Victory and Celebration (Live)
  'ezPXLi5WYVs', // Ali Aref — Immortal Warriors Clash (Persian Epic Orchestral Warfare)
  'Q4vyFOyGyJ8', // Farya Faraji — Shapur the Great (Epic Iranian Music)
  'y5eA2Zt78Rs', // Majid Entezami — The Symphony of Karoon, 4th Mvt.
  'xZ7U5x4r5K4', // Farya Faraji — Valerian's Doom (Epic Iranian Music)
  'tX2XvmlZ4OY'  // Farya Faraji — Glory of Persepolis (Epic Iranian Music)
];
const SHIA_LATMIYA_VIDS=[
  'C1ZujKAa2Bo', // Sayed Faqid Al-Mousawi — Qital Al-Arab (epic hamasi)
  '9ukKVOCH4I4', // Morteza Harb — Kulluhum Mithl Abbas (رايتنا ما تطيح, epic hamasi)
  'uEskvUIOoLQ', // Sayed Faqid Al-Mousawi & Sajjad Mohammadi — Hubb Haidar (epic hamasi)
  '8uk7nvx3HOM', // Morteza Harb — Rayat Al-Imam Al-Abbas (epic martial)
  'hDxLyTNEaag', // Hassan Malallah — Ghadab Sarakh Min Ayn Al-Mafar (explosive faza'iya hamasiya)
  'L0b9Sh6kLRM', // Sayed Faqid Al-Mousawi — Shia Ali (يا حيدر مدد, rallying anthem)
  'GhJUYlEH1Tg', // Ya Abbas Ya Sitr Al-Fawatim — Shayyal Al-Raya (high-energy hamasiya)
  'bFhH0uWm7qA', // Abbas Al-Mohammadawi — Ana Al-Wakif Hirasa Ana Al-Abbas (fierce martial)
  '3aClssmVRzE', // Morteza Harb — Abbas Qoom Li-Zainab (high-energy)
  'by1P3jpGrrI', // Emad Al-Hasnawi — Ajmal Latmiya Hamasiya
  'JUES8MDqEZY', // Sayed Faqid Al-Mousawi — Abbas Hatha Nazla (hamasiya)
  'FGmCPjhh-QM', // Morteza Harb — Ya Abbas Al-Khiyam (hamasiya)
  'd47kfPTcCoI'  // Ali Al-Delfi & Haidar Al-Aboudi — Hamasiya
];
const SHIA_STAND_VIDS=[
  'n2ZrQpkkWCw', // Majid Entezami — 3. Mvt. Preparation for War (Live)
  'yRfpkg4MaL4', // Majid Entezami — The Symphony of Resistance, 4th Mvt.
  '5qQkTGqZeTk', // Majid Entezami — Epic of Khorramshahr (Live)
  'w1GyakG2zxQ', // Farya Faraji — Immortals
  '9ukKVOCH4I4', // Morteza Harb — Kulluhum Mithl Abbas (رايتنا ما تطيح)
  'Q4vyFOyGyJ8', // Farya Faraji — Shapur the Great
  'C1ZujKAa2Bo', // Sayed Faqid Al-Mousawi — Qital Al-Arab
  'Hu877fewFK4'  // Farya Faraji — The Safavids
];
const SHIA_STAND_ORCH_VIDS=[
  'n2ZrQpkkWCw', 'yRfpkg4MaL4', '5qQkTGqZeTk', 'w1GyakG2zxQ', 'Q4vyFOyGyJ8', 'Hu877fewFK4', 'ezPXLi5WYVs', 'y5eA2Zt78Rs'
];
const SHIA_STAND_LATMIYA_VIDS=[
  '9ukKVOCH4I4', 'C1ZujKAa2Bo', '8uk7nvx3HOM', 'hDxLyTNEaag', 'bFhH0uWm7qA', 'L0b9Sh6kLRM'
];
const SHIA_MODES=['mix','orch','latmiya'];
const SHIA_MODE_LBL={mix:'Mix',orch:'Orchestral',latmiya:'Latmiya'};
function shiaMode(){
  try{const v=localStorage.getItem('ww3_shia_mode');if(v==='orch'||v==='latmiya'||v==='mix')return v;}catch(e){}
  return 'mix';}
function setShiaMode(m){
  const v=(m==='orch'||m==='latmiya')?m:'mix';
  try{localStorage.setItem('ww3_shia_mode',v);}catch(e){}
  YT_MUS.shiaMode=v;return v;}
const YT_SAD_RX=/حزين|حزينة|حزنه|مبكي|مبكية|بكاء|بكية|نعي|دموع|فقدك|مصيبة|لطمية حزين|مؤثر|مؤثرة|\bsad\b|\bcry(?:ing)?\b|\bweep(?:ing)?\b|\bmourn(?:ing)?\b|\blament\b|\belegy\b|\bsorrow\b|\bheartbreak\b/i;
function ytIsSadTitle(t){return !!(t&&YT_SAD_RX.test(String(t)));}
function ytOrderVids(vids){
  if(!vids||vids.length<=1)return vids;
  const a=vids.slice();
  // Keep Preparation for War (or the mode's flagship opener) upfront often, shuffling the rest so every battle feels fresh
  const keepFirst=Math.random()<0.6?1:0;
  for(let i=a.length-1;i>keepFirst;i--){const j=keepFirst+Math.floor(Math.random()*(i-keepFirst+1));const t=a[i];a[i]=a[j];a[j]=t;}
  return a;}
const YT_PLAYLISTS={
  shia:{list:'',vid:'n2ZrQpkkWCw',vids:SHIA_EPIC_VIDS,url:'https://www.youtube.com/watch?v=n2ZrQpkkWCw',label:'Epic Latmiya & Iranian Orchestral'},
  shia_sad:{list:'',vid:'n2ZrQpkkWCw',vids:SHIA_STAND_VIDS,url:'https://www.youtube.com/watch?v=n2ZrQpkkWCw',label:'Iranian War Orchestral & Heroic Stand'},
  gen:{list:'RDGUDgc5_MJj0',vid:'GUDgc5_MJj0',url:'https://www.youtube.com/playlist?list=RDGUDgc5_MJj0&playnext=1',label:'Main soundtrack'}
};
const SHIA_YT_LIST=YT_PLAYLISTS.shia.list;
const SHIA_YT_URL=YT_PLAYLISTS.shia.url;
const SHIA_YT_FAC={IR:1,RS:1,DW:1,RV:1};
const YT_HOT=0.32,YT_URGENT=0.55,YT_COOL=0.08,YT_DWELL={calm:8000,combat:45000,losing:28000};
if(typeof SET!=='undefined'&&SET){
  if(SET.ytMus==null)SET.ytMus=(SET.shiaYt===0?0:1);
  if(SET.ytDyn==null)SET.ytDyn=1;
  if(SET.ytShiaCalm==null)SET.ytShiaCalm='';
  if(SET.ytShiaCombat==null)SET.ytShiaCombat='';
  if(SET.ytShiaSad==null)SET.ytShiaSad='';
  if(SET.ytGenCalm==null)SET.ytGenCalm='';
  if(SET.ytGenCombat==null)SET.ytGenCombat='';}
const YT_MUS={api:'idle',player:null,ready:false,want:false,on:false,playing:false,userPaused:false,held:false,needTap:false,
  expanded:false,kind:'gen',loadedKind:null,loadedSig:'',calm:false,seedFallback:false,failKind:{},fac:null,tok:0,t0:0,lticks:0,readyAt:0,
  pt0:0,pticks:0,cueAt:0,errIdx:0,logVid:'',shiaMode:shiaMode(),
  phase:'menu',phaseAt:0,loseSince:0,loseHist:null,standby:false,xfade:false,fadingOut:false,manualCombat:false,fade:1,fadeT:null,energy:1,lastVol:-1,hticks:0,
  failAt:0,nudgeAt:0,skips:0,duck:1,duckT:null,swell:1,swellT:null,endT:null,lastG:null,vid:'',title:'',st:'idle',el:null,wrap:null,_hooked:false};

function isShiaMusicFac(fac){return !!(fac&&SHIA_YT_FAC[fac]);}
function ytEnabled(){return typeof SET==='undefined'||!SET||(SET.ytMus!==0&&SET.shiaYt!==0);}
function ytDynOn(){return typeof SET==='undefined'||!SET||SET.ytDyn!==0;}
function ytSupported(){
  if(typeof window==='undefined'||typeof document==='undefined')return false;
  if(typeof location==='undefined'||!/^https?:$/.test(location.protocol||''))return false;
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return false;
  return true;}
function ytCombatKindFor(fac){return isShiaMusicFac(fac)?'shia':'gen';}

function ytParseUrl(raw){
  const s=String(raw||'').trim();
  if(!s)return null;
  let list='',vid='';
  if(/^[A-Za-z0-9_-]{11}$/.test(s)){
    vid=s;
  }else if(/^(PL|RD|UU|LL|FL|OLAK)[A-Za-z0-9_-]{8,}$/.test(s)){
    list=s;
  }else{
    try{
      const u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);
      const h=(u.hostname||'').toLowerCase();
      if(!/(^|\.)youtube\.com$|(^|\.)youtube-nocookie\.com$|^youtu\.be$/.test(h))return null;
      list=u.searchParams.get('list')||'';
      vid=u.searchParams.get('v')||'';
      if(!vid&&/^youtu\.be$/i.test(h))vid=u.pathname.replace(/^\//,'').split('/')[0]||'';
      if(!vid){const em=/^\/(?:embed|shorts|live)\/([A-Za-z0-9_-]{11})/.exec(u.pathname||'');if(em)vid=em[1];}
    }catch(e){
      const lm=/[?&]list=([A-Za-z0-9_-]+)/.exec(s);if(lm)list=lm[1];
      const vm=/[?&]v=([A-Za-z0-9_-]{11})/.exec(s)||/youtu\.be\/([A-Za-z0-9_-]{11})/.exec(s);if(vm)vid=vm[1];
    }
  }
  if(list&&!/^[A-Za-z0-9_-]{6,}$/.test(list))list='';
  if(vid&&!/^[A-Za-z0-9_-]{11}$/.test(vid))vid='';
  if(!list&&!vid)return null;
  const url=list?'https://www.youtube.com/playlist?list='+list:'https://www.youtube.com/watch?v='+vid;
  return{list,vid,url};}

function ytSlotConfig(slotKey){
  const s=(typeof SET!=='undefined'&&SET)||null;
  if(slotKey==='shia_calm'){
    const p=s&&ytParseUrl(s.ytShiaCalm);
    return p?{list:p.list,vid:p.vid,url:p.url,label:'Shia calm playlist',sig:p.list+'|'+p.vid}:null;}
  if(slotKey==='gen_calm'){
    const p=s&&ytParseUrl(s.ytGenCalm);
    return p?{list:p.list,vid:p.vid,url:p.url,label:'Main calm playlist',sig:p.list+'|'+p.vid}:null;}
  if(slotKey==='shia_sad'){
    const p=s&&ytParseUrl(s.ytShiaSad),d=YT_PLAYLISTS.shia_sad;
    if(p)return{list:p.list,vid:p.vid,url:p.url,label:d.label,sig:'sad|'+p.list+'|'+p.vid};
    const sm=YT_MUS.shiaMode||shiaMode();
    const vids=sm==='orch'?SHIA_STAND_ORCH_VIDS:sm==='latmiya'?SHIA_STAND_LATMIYA_VIDS:SHIA_STAND_VIDS;
    const lbl=sm==='orch'?'Iranian War Orchestral · Last Stand':sm==='latmiya'?'Epic Hamasi · Last Stand':d.label;
    return{list:'',vid:vids[0],vids,url:'https://www.youtube.com/watch?v='+vids[0],label:lbl,sig:'sad|'+sm+'|'+vids.join(',')};}
  if(slotKey==='shia'){
    const p=s&&ytParseUrl(s.ytShiaCombat),d=YT_PLAYLISTS.shia;
    if(p)return{list:p.list,vid:p.vid,url:p.url,label:d.label,sig:p.list+'|'+p.vid};
    const sm=YT_MUS.shiaMode||shiaMode();
    const vids=sm==='orch'?SHIA_ORCH_VIDS:sm==='latmiya'?SHIA_LATMIYA_VIDS:SHIA_EPIC_VIDS;
    const lbl=sm==='orch'?'Iranian War Orchestral':sm==='latmiya'?'Epic Hamasi Latmiyas':d.label;
    return{list:'',vid:vids[0],vids,url:'https://www.youtube.com/watch?v='+vids[0],label:lbl,sig:'shia|'+sm+'|'+vids.join(',')};}
  const p=s&&ytParseUrl(s.ytGenCombat),d=YT_PLAYLISTS.gen;
  return p?{list:p.list,vid:p.vid,url:p.url,label:d.label,sig:p.list+'|'+p.vid}:{list:d.list,vid:d.vid,url:d.url,label:d.label,sig:d.list+'|'+d.vid};}

function ytKindFor(fac,calm){
  if(calm)return'gen';
  const ck=ytCombatKindFor(fac);
  if(ytDynOn()&&!(typeof AU!=='undefined'&&AU&&AU.heat>=YT_HOT)&&!YT_MUS.manualCombat){
    const customCalm=ck+'_calm';
    if(ytSlotConfig(customCalm))return customCalm;}
  return ck;}

function ytUse(kind){
  const now=performance.now();
  if(YT_MUS.api==='fail'&&now-YT_MUS.failAt>120000)YT_MUS.api='idle';
  if(kind&&YT_MUS.failKind[kind]&&now-YT_MUS.failKind[kind]>120000)delete YT_MUS.failKind[kind];
  return YT_MUS.api!=='fail'&&!(kind&&YT_MUS.failKind[kind]);}
function ytWantFor(fac,calm){const k=ytKindFor(fac,calm);return ytEnabled()&&ytSupported()&&ytUse(k);}
function ytHandlesCombat(){
  if(!ytEnabled()||!ytSupported()||!ytDynOn()||YT_MUS.api==='fail')return false;
  if(YT_MUS.calm||typeof G==='undefined'||!G||G.over||(typeof onMenu==='function'&&onMenu()))return false;
  const fac=(G.teams&&G.teams[ME]&&G.teams[ME].fac)||YT_MUS.fac||'US';
  return ytUse(ytCombatKindFor(fac));}

function ytDesiredEnergy(){
  if(YT_MUS.calm||!ytDynOn())return 1;
  const h=typeof AU!=='undefined'&&AU?Math.max(0,Math.min(1,AU.heat||0)):0;
  return YT_MUS.phase==='combat'?(0.90+0.10*h):(0.85+0.10*h);}

function ytTargetVol(){
  if(typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0))return 0;
  return Math.max(0,Math.min(100,Math.round(SET.mus*1.0*YT_MUS.duck*YT_MUS.swell*YT_MUS.energy*YT_MUS.fade)));}

function ytRampFade(from,to,ms,onDone){
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  if(from!=null)YT_MUS.fade=from;
  const t0=performance.now(),dur=Math.max(120,ms||1600),v0=YT_MUS.fade;
  if(YT_MUS.ready&&YT_MUS.player){try{YT_MUS.player.setVolume(ytTargetVol());}catch(e){}}
  YT_MUS.fadeT=setInterval(()=>{
    const p=Math.min(1,(performance.now()-t0)/dur);
    YT_MUS.fade=v0+(to-v0)*p;
    const v=ytTargetVol();
    if(YT_MUS.ready&&YT_MUS.player){try{YT_MUS.player.setVolume(v);}catch(e){}}
    YT_MUS.lastVol=v;
    if(p>=1){
      clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
      YT_MUS.fade=to;
      if(onDone)try{onDone();}catch(e){}}
  },120);}

function ytSyncAudio(){
  if(!YT_MUS.want||YT_MUS.standby){
    if(YT_MUS.ready&&YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
    if(YT_MUS.standby)ytUI();
    return;}
  if(YT_MUS.api==='idle'&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&ytSupported()){ytLoadApi();return;}
  if(!YT_MUS.ready||!YT_MUS.player){ytUI();return;}
  const vol=ytTargetVol(),paused=typeof audioHeld==='function'&&audioHeld();
  if(typeof AU==='undefined'||!AU.musicOn||vol<=0||paused){
    try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}
    if(paused)YT_MUS.held=true;
  }else{
    try{YT_MUS.player.unMute();YT_MUS.player.setVolume(vol);YT_MUS.lastVol=vol;}catch(e){}
    if(!YT_MUS.userPaused&&!YT_MUS.playing&&!YT_MUS.fadingOut){YT_MUS.held=false;try{YT_MUS.player.playVideo();}catch(e){}}
  }
  ytUI();}

function ytDuck(holdSec){
  if(!YT_MUS.want||!YT_MUS.ready||YT_MUS.standby)return;
  YT_MUS.duck=0.84;ytSyncAudio();
  clearTimeout(YT_MUS.duckT);
  const ms=Math.max(500,(holdSec||1.5)*1000);
  YT_MUS.duckT=setTimeout(()=>{
    try{
      if(typeof voBusy==='function'&&(voBusy()||(typeof VOQ!=='undefined'&&VOQ.q.length))){ytDuck(0.45);return;}
      YT_MUS.duck=1;ytSyncAudio();
    }catch(e){}
  },ms);}

function ytSwell(){
  if(!YT_MUS.want||!YT_MUS.ready||YT_MUS.standby||typeof AU==='undefined'||!AU.musicOn)return;
  YT_MUS.swell=1.25;ytSyncAudio();
  clearTimeout(YT_MUS.swellT);
  YT_MUS.swellT=setTimeout(()=>{YT_MUS.swell=1;ytSyncAudio();},6000);}

function ytLoadApi(){
  if(YT_MUS.standby)return;
  if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();return;}
  if(YT_MUS.api==='loading')return;
  YT_MUS.api='loading';YT_MUS.t0=performance.now();YT_MUS.lticks=0;
  if(!YT_MUS._hooked){
    YT_MUS._hooked=true;
    const prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){
      try{if(typeof prev==='function')prev.apply(this,arguments);}catch(e){}
      if(YT_MUS.api==='loading'||YT_MUS.api==='idle')YT_MUS.api='ready';
      if(YT_MUS.want&&!YT_MUS.standby)ytEnsurePlayer();};}
  try{
    const old=document.getElementById('ytApiJs');if(old)old.remove();
    const s=document.createElement('script');s.id='ytApiJs';s.async=true;s.src='https://www.youtube.com/iframe_api';
    s.onerror=()=>{YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('YouTube unreachable');};
    (document.head||document.documentElement).appendChild(s);
  }catch(e){YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('YouTube blocked');}}

function ytDestroyPlayer(){
  clearTimeout(YT_MUS.endT);
  const p=YT_MUS.player;
  YT_MUS.player=null;YT_MUS.ready=false;YT_MUS.playing=false;YT_MUS.loadedKind=null;YT_MUS.loadedSig='';
  YT_MUS.seedFallback=false;YT_MUS.readyAt=0;YT_MUS.pt0=0;YT_MUS.pticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;YT_MUS.lastVol=-1;
  YT_MUS.vid='';YT_MUS.title='';YT_MUS.logVid='';
  if(p){try{p.mute();p.pauseVideo();}catch(e){}try{if(typeof p.destroy==='function')p.destroy();}catch(e){}}
  if(YT_MUS.wrap)YT_MUS.wrap.innerHTML='';}

function ytEnsurePlayer(){
  if(YT_MUS.standby)return;
  ytEnsureUI();
  if(YT_MUS.wrap&&YT_MUS.want)YT_MUS.wrap.classList.remove('off');
  const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.player&&YT_MUS.ready){ytApplyTarget();return;}
  if(YT_MUS.player){
    if(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig)ytDestroyPlayer();
    else return;}
  if(!window.YT||!window.YT.Player||!YT_MUS.wrap)return;
  YT_MUS.wrap.innerHTML='';
  const frame=document.createElement('div');frame.id='ytFrame';YT_MUS.wrap.appendChild(frame);
  const canPlay=typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused;
  const pv={autoplay:canPlay?1:0,controls:1,loop:1,rel:0,modestbranding:1,playsinline:1,enablejsapi:1,origin:location.origin};
  const playVids=(!P.list&&P.vids&&P.vids.length>1)?ytOrderVids(P.vids):null;
  if(P.list){pv.listType='playlist';pv.list=P.list;}
  else if(playVids){pv.playlist=playVids.join(',');}
  else if(P.vid){pv.playlist=P.vid;}
  const opts={
    width:'240',height:'200',
    playerVars:pv,
    events:{
      onReady(ev){
        if(YT_MUS.player&&ev.target!==YT_MUS.player){try{ev.target.mute();ev.target.pauseVideo();}catch(e){}return;}
        YT_MUS.ready=true;YT_MUS.player=ev.target;YT_MUS.readyAt=performance.now();YT_MUS.pt0=0;YT_MUS.pticks=0;
        try{
          const ifr=ev.target.getIframe&&ev.target.getIframe();
          if(ifr){
            ifr.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');
            ifr.setAttribute('referrerpolicy','strict-origin-when-cross-origin');}
        }catch(e){}
        if(!YT_MUS.want||YT_MUS.standby){try{ev.target.mute();ev.target.pauseVideo();}catch(e){}ytUI();return;}
        const curP=ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen,curSig=curP.sig||(curP.list+'|'+curP.vid);
        if((YT_MUS.kind||'gen')!==k||curSig!==sig){ytApplyTarget();return;}
        try{ev.target.setLoop(true);}catch(e){}
        YT_MUS.lastG=(!YT_MUS.calm&&typeof G!=='undefined'&&G)||null;
        YT_MUS.st='ready';
        ytSyncAudio();
        if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused&&!YT_MUS.standby){
          try{ev.target.unMute();ev.target.setVolume(ytTargetVol());ev.target.playVideo();}catch(e){}}
        ytUI();},
      onStateChange(ev){
        if(YT_MUS.player&&ev.target!==YT_MUS.player)return;
        const S=(window.YT&&window.YT.PlayerState)||{UNSTARTED:-1,ENDED:0,PLAYING:1,PAUSED:2,BUFFERING:3,CUED:5};
        if(ev.data===S.PLAYING){
          if(!YT_MUS.want||YT_MUS.standby||(!YT_MUS.calm&&typeof onMenu==='function'&&onMenu())||(typeof audioHeld==='function'&&audioHeld())||typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0)){
            try{ev.target.pauseVideo();}catch(e){}YT_MUS.playing=false;ytUI();return;}
          // Filter out sad/crying latmiyas automatically even if a custom Shia playlist is supplied
          try{
            const vd0=ev.target.getVideoData&&ev.target.getVideoData();
            if(vd0&&vd0.title&&(YT_MUS.kind==='shia'||YT_MUS.kind==='shia_sad')&&ytIsSadTitle(vd0.title)&&(YT_MUS._sadSkips||0)<8){
              YT_MUS._sadSkips=(YT_MUS._sadSkips||0)+1;
              if(typeof ev.target.nextVideo==='function'){ev.target.nextVideo();return;}}
            else YT_MUS._sadSkips=0;
          }catch(e){}
          YT_MUS.playing=true;YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;YT_MUS.skips=0;YT_MUS.st='playing';
          if(YT_MUS.xfade){
            YT_MUS.xfade=false;
            const fromF=Math.min(YT_MUS.fade,0.2);
            try{ev.target.unMute();ev.target.setVolume(ytTargetVol());}catch(e){}
            if(typeof stFadeOut==='function')stFadeOut(2.2);
            ytRampFade(fromF,1,2200);
          }else{
            if(typeof ST!=='undefined'&&ST.mode&&!YT_MUS.fadingOut&&typeof stHalt==='function')stHalt();
            try{ev.target.unMute();const v=ytTargetVol();ev.target.setVolume(v);YT_MUS.lastVol=v;}catch(e){}}
          try{
            const vd=ev.target.getVideoData&&ev.target.getVideoData();
            if(vd&&(vd.video_id||vd.title)&&(vd.video_id!==YT_MUS.vid||(vd.title&&vd.title!==YT_MUS.title))){
              YT_MUS.vid=vd.video_id||'';YT_MUS.title=vd.title||'';
              if(YT_MUS.title&&!YT_MUS.calm&&YT_MUS.logVid!==YT_MUS.vid&&typeof pushLog==='function'&&typeof G!=='undefined'&&G&&!G.over){
                YT_MUS.logVid=YT_MUS.vid;pushLog('♪ '+YT_MUS.title);}}}catch(e){}
          ytUI();
        }else if(ev.data===S.CUED){
          if(YT_MUS.want&&!YT_MUS.standby&&!YT_MUS.fadingOut&&!YT_MUS.userPaused&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())){
            if(performance.now()-YT_MUS.cueAt>1200){
              YT_MUS.cueAt=performance.now();
              try{ev.target.unMute();ev.target.setVolume(ytTargetVol());ev.target.playVideo();}catch(e){}}}
          ytUI();
        }else if(ev.data===S.PAUSED){
          YT_MUS.playing=false;
          if(YT_MUS.standby)YT_MUS.st='standby (calm)';
          else if(YT_MUS.st==='playing')YT_MUS.st=YT_MUS.held?'paused (battle paused)':'paused';
          ytUI();
        }else if(ev.data===S.ENDED){
          YT_MUS.playing=false;clearTimeout(YT_MUS.endT);
          if(YT_MUS.want&&!YT_MUS.standby&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())){
            const kEnd=YT_MUS.kind||'gen',PEnd=ytSlotConfig(kEnd)||YT_PLAYLISTS.gen;
            YT_MUS.endT=setTimeout(()=>{
              if(!YT_MUS.want||YT_MUS.standby||!YT_MUS.ready||YT_MUS.player!==ev.target)return;
              try{
                if((YT_MUS.seedFallback||(!PEnd.list&&!(PEnd.vids&&PEnd.vids.length>1)))&&PEnd.vid){ev.target.seekTo(0,true);ev.target.playVideo();}
                else{const st=ev.target.getPlayerState&&ev.target.getPlayerState();if(st===S.ENDED){if(PEnd.vids&&PEnd.vids.length>1&&typeof ev.target.nextVideo==='function')ev.target.nextVideo();else ev.target.playVideoAt(0);}}
              }catch(e){}
            },1200);}
          ytUI();
        }else if(ev.data===S.BUFFERING){
          if(!YT_MUS.standby)YT_MUS.st='loading';ytUI();}},
      onError(ev){
        if(!YT_MUS.want||YT_MUS.standby||(YT_MUS.player&&ev.target!==YT_MUS.player))return;
        const ek=YT_MUS.kind||'gen',EP=ytSlotConfig(ek)||YT_PLAYLISTS.gen;
        if(ev.data===153){YT_MUS.failKind[ek]=performance.now();ytFallback('player config error 153');return;}
        YT_MUS.skips++;
        let len=0,cur=-1;
        try{const pl=ev.target.getPlaylist&&ev.target.getPlaylist();if(Array.isArray(pl))len=pl.length;}catch(e){}
        try{if(typeof ev.target.getPlaylistIndex==='function'){const ix=ev.target.getPlaylistIndex();if(typeof ix==='number')cur=ix;}}catch(e){}
        const skipErr=ev.data===5||ev.data===100||ev.data===101||ev.data===150;
        const hasVids=!EP.list&&EP.vids&&EP.vids.length>1;
        const maxSkips=(!EP.list&&!hasVids)?0:(len>1?Math.min(len,15):(hasVids?EP.vids.length:(!EP.vid?5:0)));
        if(skipErr&&maxSkips>0&&YT_MUS.skips<=maxSkips){
          const step=YT_MUS.skips<=4?1:(len>30?Math.max(7,Math.floor(len/12)):2);
          const nextIdx=len>1?(((cur>=0?cur:YT_MUS.errIdx)+step)%len):YT_MUS.skips;
          YT_MUS.errIdx=nextIdx;
          YT_MUS.st='skipping unavailable track';ytUI();
          const tok2=YT_MUS.tok;
          setTimeout(()=>{
            if(YT_MUS.want&&!YT_MUS.standby&&YT_MUS.tok===tok2&&YT_MUS.player===ev.target){
              try{
                ev.target.unMute();ev.target.setVolume(ytTargetVol());
                if((len>1||(!EP.vid&&!hasVids))&&typeof ev.target.playVideoAt==='function')ev.target.playVideoAt(nextIdx);
                else if(hasVids&&typeof ev.target.loadVideoById==='function')ev.target.loadVideoById({videoId:EP.vids[YT_MUS.skips%EP.vids.length]});
                else ev.target.nextVideo();
                if(typeof ev.target.playVideo==='function')ev.target.playVideo();
              }catch(e){}}
          },350);
        }else if(EP.vid&&!YT_MUS.seedFallback&&EP.list&&ev.target&&typeof ev.target.loadVideoById==='function'){
          YT_MUS.seedFallback=true;YT_MUS.playing=false;YT_MUS.vid='';YT_MUS.title='';YT_MUS.skips=0;YT_MUS.st='loading';ytUI();
          try{ev.target.loadVideoById({videoId:EP.vid});}catch(e){YT_MUS.failKind[ek]=performance.now();ytFallback('seed error');}
        }else{
          YT_MUS.failKind[ek]=performance.now();ytFallback('playlist error '+ev.data);}}}};
  if(playVids)opts.videoId=playVids[0];
  else if(P.vid||(P.vids&&P.vids.length))opts.videoId=P.vid||P.vids[0];
  YT_MUS.loadedKind=k;YT_MUS.loadedSig=sig;YT_MUS.seedFallback=false;YT_MUS.pt0=performance.now();YT_MUS.pticks=0;YT_MUS.readyAt=0;YT_MUS.errIdx=0;
  try{
    YT_MUS.player=new window.YT.Player(frame,opts);
    try{
      const ifr=(YT_MUS.player.getIframe&&YT_MUS.player.getIframe())||(YT_MUS.wrap&&YT_MUS.wrap.querySelector('iframe'));
      if(ifr){
        ifr.setAttribute('allow','autoplay; encrypted-media; picture-in-picture');
        ifr.setAttribute('referrerpolicy','strict-origin-when-cross-origin');}
    }catch(e){}
  }catch(e){
    YT_MUS.player=null;YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('player init failed');}}

function ytShiaLosing(){
  if(typeof G==='undefined'||!G||G.over||G.sandbox||!Array.isArray(G.ents)||!G.ents.length||!G.teams||typeof ME==='undefined'||!G.teams[ME])return false;
  const fac=G.teams[ME].fac||YT_MUS.fac;
  if(!isShiaMusicFac(fac))return false;
  if((G.t||0)<12)return false;
  let H=YT_MUS.loseHist;
  if(!H||H.g!==G){H={g:G,peakTotal:0,hadHq:false,lastT:0,prevHp:0,dropFlash:0,evalAt:0,res:false};YT_MUS.loseHist=H;}
  const now=performance.now();
  if(H.evalAt&&now-H.evalAt<1250)return H.res;
  H.evalAt=now;
  let myHp=0,foeHp=0,myB=0,myHq=0,hqLow=false;
  const al=typeof ally==='function'?ally:(a,b)=>a===b;
  const E=G.ents;
  for(let i=0,n=E.length;i<n;i++){
    const e=E[i];
    if(!e||e.dead||e.team<0)continue;
    if(e.isB&&e.built<1)continue;
    const hp=e.hp>0?e.hp:0;
    if(al(e.team,ME)){
      myHp+=hp;
      if(e.isB&&!e.civ){myB++;if(e.kind==='hq'){myHq++;if(e.max&&hp<e.max*0.45)hqLow=true;}}
    }else if(e.isB||e.s){
      foeHp+=hp;}}
  if(myHq>0)H.hadHq=true;
  if(myHp>H.peakTotal)H.peakTotal=myHp;
  if(!H.lastT){H.lastT=now;H.prevHp=myHp;}
  else if(now-H.lastT>=5000){
    if(H.prevHp>0&&myHp<H.prevHp*0.68&&foeHp>myHp*1.1)H.dropFlash=now+YT_DWELL.losing;
    H.prevHp=myHp;H.lastT=now;}
  const underHeat=(typeof AU!=='undefined'&&AU&&(AU.heat||0)>=0.22);
  H.res=(H.hadHq&&myHq===0&&foeHp>0)||H.dropFlash>now||(H.peakTotal>400&&myHp<H.peakTotal*0.45&&foeHp>myHp*1.25)||(foeHp>Math.max(800,myHp*2.1))||((hqLow||myB<=1)&&myHp<foeHp*0.9&&underHeat);
  return H.res;}

function ytEnterLosing(){
  const fac=(YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US');
  if(!isShiaMusicFac(fac)||!ytUse('shia_sad'))return false;
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  const stWasOn=typeof ST!=='undefined'&&ST.mode==='battle';
  const wasPlayingActive=!YT_MUS.standby&&YT_MUS.ready&&YT_MUS.player&&(YT_MUS.phase==='combat'||YT_MUS.phase==='calm');
  YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.calm=false;YT_MUS.fac=fac;
  YT_MUS.phase='losing';YT_MUS.phaseAt=performance.now();
  YT_MUS.standby=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=false;YT_MUS.userPaused=false;
  YT_MUS.kind='shia_sad';YT_MUS.energy=ytDesiredEnergy();YT_MUS.needTap=false;YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;
  if(wasPlayingActive){
    YT_MUS.st='loading';ytEnsureUI();ytUI();
    YT_MUS.xfade=true;
    ytRampFade(null,0.05,800,()=>{
      if(!YT_MUS.want||YT_MUS.phase!=='losing')return;
      YT_MUS.fade=0.05;
      ytApplyTarget();});
    return true;}
  YT_MUS.xfade=stWasOn;YT_MUS.fade=stWasOn?0.05:1;
  YT_MUS.st='loading';ytEnsureUI();ytUI();
  if(!stWasOn&&typeof stHalt==='function')stHalt();
  const P=ytSlotConfig('shia_sad')||YT_PLAYLISTS.shia_sad,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!=='shia_sad'||YT_MUS.loadedSig!==sig))ytApplyTarget();
  else if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();}
  else ytLoadApi();
  return true;}

function ytEnterCombat(manual){
  const fac=(YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US');
  const ck=ytCombatKindFor(fac);
  if(!ytUse(ck))return false;
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  const stWasOn=typeof ST!=='undefined'&&ST.mode==='battle';
  const wasOtherTrack=!YT_MUS.standby&&YT_MUS.ready&&YT_MUS.player&&((YT_MUS.phase==='calm'&&YT_MUS.loadedKind&&/_calm$/.test(YT_MUS.loadedKind))||YT_MUS.phase==='losing');
  YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.calm=false;YT_MUS.fac=fac;
  YT_MUS.phase='combat';YT_MUS.phaseAt=performance.now();
  YT_MUS.standby=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=!!manual;YT_MUS.userPaused=false;
  YT_MUS.kind=ck;YT_MUS.energy=ytDesiredEnergy();YT_MUS.needTap=false;YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;
  if(wasOtherTrack){
    YT_MUS.st='loading';ytEnsureUI();ytUI();
    YT_MUS.xfade=true;
    ytRampFade(null,0.05,600,()=>{
      if(!YT_MUS.want||YT_MUS.phase!=='combat')return;
      YT_MUS.fade=0.05;
      ytApplyTarget();});
    return true;}
  YT_MUS.xfade=stWasOn;
  YT_MUS.fade=stWasOn?0.05:1;
  YT_MUS.st='loading';
  ytEnsureUI();ytUI();
  if(!stWasOn&&typeof stHalt==='function')stHalt();
  const P=ytSlotConfig(ck)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!==ck||YT_MUS.loadedSig!==sig))ytApplyTarget();
  else if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();}
  else ytLoadApi();
  return true;}

function ytEnterCalm(){
  const fac=(YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US');
  const ck=ytCombatKindFor(fac),calmKey=ck+'_calm',customCalm=ytSlotConfig(calmKey);
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  YT_MUS.phase='calm';YT_MUS.phaseAt=performance.now();YT_MUS.manualCombat=false;YT_MUS.xfade=false;
  if(customCalm&&ytUse(calmKey)){
    YT_MUS.fadingOut=true;
    ytRampFade(null,0.05,800,()=>{
      if(!YT_MUS.want||YT_MUS.phase!=='calm')return;
      YT_MUS.fadingOut=false;YT_MUS.kind=calmKey;YT_MUS.energy=ytDesiredEnergy();YT_MUS.fade=0.05;YT_MUS.xfade=true;
      ytApplyTarget();});
    return;}
  YT_MUS.fadingOut=true;
  if(typeof stUse==='function'&&stUse()&&typeof stGo==='function')stGo(fac,false,true);
  ytRampFade(null,0,2200,()=>{
    YT_MUS.fadingOut=false;
    if(!YT_MUS.want||YT_MUS.phase!=='calm')return;
    YT_MUS.standby=true;YT_MUS.playing=false;YT_MUS.fade=1;YT_MUS.st='standby (calm)';
    if(YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
    ytUI();});}

function ytStart(fac,calm){
  const curG=(!calm&&typeof G!=='undefined'&&G)||null;
  if(calm){
    const sameMenu=YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.calm&&!YT_MUS.standby&&!YT_MUS.fadingOut&&(YT_MUS.playing||YT_MUS.api==='loading');
    if(sameMenu){
      const P=ytSlotConfig('gen')||YT_PLAYLISTS.gen;
      if(YT_MUS.loadedSig===(P.sig||(P.list+'|'+P.vid)))return true;}
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    if(typeof stHalt==='function')stHalt();
    if(typeof myStop==='function')myStop();
    YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.kind='gen';YT_MUS.fac=fac||null;YT_MUS.calm=true;
    YT_MUS.phase='menu';YT_MUS.phaseAt=performance.now();YT_MUS.loseHist=null;
    YT_MUS.standby=false;YT_MUS.xfade=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=false;
    YT_MUS.fade=1;YT_MUS.energy=1;YT_MUS.lastVol=-1;
    YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;
    YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;
    const P=ytSlotConfig('gen')||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
    YT_MUS.st=(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)
      ?(YT_MUS.ready&&YT_MUS.loadedKind==='gen'&&YT_MUS.loadedSig===sig&&YT_MUS.playing?'playing':'loading'):'muted';
    ytEnsureUI();ytUI();
    if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!=='gen'||YT_MUS.loadedSig!==sig))ytApplyTarget();
    else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
    ytUI();return true;}

  const dyn=ytDynOn(),ck=ytCombatKindFor(fac),sameG=!!(curG&&YT_MUS.lastG===curG);
  if(!sameG){
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    YT_MUS.manualCombat=false;YT_MUS.fadingOut=false;YT_MUS.xfade=false;YT_MUS.fade=1;YT_MUS.loseHist=null;}
  const calmKey=ck+'_calm',customCalm=dyn?ytSlotConfig(calmKey):null;
  const losingNow=isShiaMusicFac(fac)&&ytUse('shia_sad')&&ytShiaLosing();
  const hotNow=!dyn||(typeof AU!=='undefined'&&AU&&AU.heat>=YT_HOT)||YT_MUS.manualCombat||(sameG&&YT_MUS.phase==='combat'&&!(typeof AU!=='undefined'&&AU&&AU.heat<YT_COOL));
  const k=losingNow?'shia_sad':((dyn&&!hotNow&&customCalm)?calmKey:ck);
  const P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  const wantStandby=!!(!losingNow&&dyn&&!hotNow&&!customCalm);

  if(YT_MUS.want&&YT_MUS.kind===k&&!YT_MUS.calm&&YT_MUS.standby===wantStandby&&YT_MUS.lastG===curG&&
     (wantStandby||(YT_MUS.loadedKind===k&&YT_MUS.loadedSig===sig&&(YT_MUS.playing||YT_MUS.api==='loading'))))return true;

  if(typeof myStop==='function')myStop();
  YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.kind=k;YT_MUS.fac=fac||null;YT_MUS.calm=false;
  YT_MUS.lastG=curG;YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;
  YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;
  YT_MUS.phase=losingNow?'losing':(hotNow?'combat':'calm');
  YT_MUS.phaseAt=performance.now();

  if(wantStandby){
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    YT_MUS.standby=true;YT_MUS.xfade=false;YT_MUS.fadingOut=false;YT_MUS.playing=false;
    YT_MUS.fade=1;YT_MUS.energy=ytDesiredEnergy();YT_MUS.st='standby (calm)';
    if(YT_MUS.player){
      if(YT_MUS.loadedKind!==ck||YT_MUS.loadedSig!==sig)ytDestroyPlayer();
      else{try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}}
    if(typeof stUse==='function'&&stUse()&&typeof stGo==='function')stGo(fac||'US',false,true);
    ytEnsureUI();ytUI();return true;}

  YT_MUS.standby=false;YT_MUS.fadingOut=false;YT_MUS.xfade=false;
  if(typeof stHalt==='function')stHalt();
  YT_MUS.fade=1;YT_MUS.energy=ytDesiredEnergy();YT_MUS.lastVol=-1;
  YT_MUS.st=(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)
    ?(YT_MUS.ready&&YT_MUS.loadedKind===k&&YT_MUS.loadedSig===sig&&YT_MUS.playing?'playing':'loading'):'muted';
  ytEnsureUI();ytUI();
  if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig))ytApplyTarget();
  else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
  ytUI();return true;}

function ytApplyTarget(){
  if(YT_MUS.standby){ytSyncAudio();return;}
  const curG=(!YT_MUS.calm&&typeof G!=='undefined'&&G)||null;
  const newBattle=!!(curG&&YT_MUS.lastG&&YT_MUS.lastG!==curG);
  YT_MUS.lastG=curG;
  const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  const canPlay=typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused;
  if(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig){
    ytDestroyPlayer();
    YT_MUS.lastG=curG;
    YT_MUS.st=canPlay?'loading':'paused';
    ytUI();
    if(window.YT&&window.YT.Player)ytEnsurePlayer();
    else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
    return;}
  try{YT_MUS.player.setLoop(true);}catch(e){}
  if(canPlay){
    YT_MUS.held=false;YT_MUS.needTap=false;YT_MUS.readyAt=performance.now();
    try{YT_MUS.player.unMute();const v=ytTargetVol();YT_MUS.player.setVolume(v);YT_MUS.lastVol=v;}catch(e){}
    let len=0;try{const pl=YT_MUS.player.getPlaylist&&YT_MUS.player.getPlaylist();if(Array.isArray(pl))len=pl.length;}catch(e){}
    if((k==='shia'||k==='shia_sad')&&newBattle&&len>1){try{YT_MUS.player.nextVideo();}catch(e){}}
    else if(!YT_MUS.playing){try{YT_MUS.player.playVideo();}catch(e){}}
  }else{
    ytSyncAudio();}
  ytUI();}

function ytStop(){
  const had=YT_MUS.want||YT_MUS.on||YT_MUS.standby||!!YT_MUS.el;
  clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
  YT_MUS.tok++;YT_MUS.want=false;YT_MUS.on=false;YT_MUS.playing=false;YT_MUS.held=false;YT_MUS.needTap=false;
  YT_MUS.expanded=false;YT_MUS.calm=false;YT_MUS.lastG=null;YT_MUS.st='idle';
  YT_MUS.standby=false;YT_MUS.xfade=false;YT_MUS.fadingOut=false;YT_MUS.manualCombat=false;YT_MUS.phase='menu';YT_MUS.fade=1;YT_MUS.energy=1;YT_MUS.lastVol=-1;
  clearTimeout(YT_MUS.endT);clearTimeout(YT_MUS.duckT);clearTimeout(YT_MUS.swellT);YT_MUS.duck=1;YT_MUS.swell=1;
  if(YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
  if(had)ytUI();}

function ytOnQuit(){
  const P=ytSlotConfig('gen')||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
  if(YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.loadedKind==='gen'&&YT_MUS.loadedSig===sig&&!YT_MUS.standby&&!YT_MUS.fadingOut){
    clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;
    YT_MUS.calm=true;YT_MUS.phase='menu';YT_MUS.manualCombat=false;YT_MUS.xfade=false;YT_MUS.fade=1;YT_MUS.energy=1;
    YT_MUS.lastG=null;YT_MUS.held=false;ytSyncAudio();ytUI();return;}
  if(typeof stHalt==='function')stHalt();
  ytStop();
  if(typeof menuMusic==='function')setTimeout(()=>{try{menuMusic();}catch(e){}},0);}

function ytFallback(reason){
  const fac=YT_MUS.fac,calm=YT_MUS.calm,want=YT_MUS.want;
  const inMenu=typeof onMenu==='function'&&onMenu();
  const liveBattle=!calm&&typeof G!=='undefined'&&G&&!G.over&&!inMenu;
  ytDestroyPlayer();
  ytStop();
  YT_MUS.st='fallback ('+(reason||'offline')+')';
  ytSetUI();
  if(want&&typeof stUse==='function'&&stUse()&&typeof stGo==='function'){
    if(calm&&inMenu)stGo(fac||'US',true);
    else if(liveBattle)stGo(fac||(G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US',false);}}

function ytNext(){
  if(!YT_MUS.want)return;
  if(YT_MUS.standby){ytEnterCombat(true);return;}
  if(!YT_MUS.ready||!YT_MUS.player)return;
  YT_MUS.userPaused=false;YT_MUS.needTap=false;
  try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.nextVideo();}catch(e){}
  ytUI();}

function ytPrev(){
  if(!YT_MUS.want||YT_MUS.standby||!YT_MUS.ready||!YT_MUS.player)return;
  YT_MUS.userPaused=false;YT_MUS.needTap=false;
  try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.previousVideo();}catch(e){}
  ytUI();}

function ytTogglePlay(){
  if(!YT_MUS.want)return;
  if(YT_MUS.standby){
    if(typeof AU!=='undefined'&&!AU.musicOn){
      AU.musicOn=true;
      if(typeof saveAudio==='function')saveAudio();
      if(typeof applyAudio==='function')applyAudio();}
    if(YT_MUS.api==='fail')YT_MUS.api='idle';
    delete YT_MUS.failKind[YT_MUS.kind||'gen'];
    ytEnterCombat(true);
    return;}
  if(YT_MUS.playing){
    YT_MUS.userPaused=true;YT_MUS.playing=false;
    try{if(YT_MUS.player)YT_MUS.player.pauseVideo();}catch(e){}
    YT_MUS.st='paused';ytUI();
  }else{
    YT_MUS.userPaused=false;YT_MUS.needTap=false;
    if(typeof AU!=='undefined'&&!AU.musicOn){
      AU.musicOn=true;
      if(typeof saveAudio==='function')saveAudio();
      if(typeof applyAudio==='function')applyAudio();}
    if(YT_MUS.api==='fail')YT_MUS.api='idle';
    delete YT_MUS.failKind[YT_MUS.kind||'gen'];
    const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
    if(YT_MUS.player&&(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig))ytApplyTarget();
    else if(!YT_MUS.ready){if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();}
    else{try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.playVideo();}catch(e){}}
    ytUI();}}

function ytToggleVideo(){
  if(!YT_MUS.want)return;
  YT_MUS.expanded=!YT_MUS.expanded;ytUI();}

function ytCycleShiaMode(mode){
  const cur=YT_MUS.shiaMode||shiaMode();
  const next=SHIA_MODES.includes(mode)?mode:SHIA_MODES[(SHIA_MODES.indexOf(cur)+1)%SHIA_MODES.length];
  setShiaMode(next);
  YT_MUS.needTap=false;
  YT_MUS.skips=0;YT_MUS.errIdx=0;YT_MUS._sadSkips=0;
  delete YT_MUS.failKind.shia;delete YT_MUS.failKind.shia_sad;
  if(YT_MUS.want&&(YT_MUS.kind==='shia'||YT_MUS.kind==='shia_sad')){
    const P=ytSlotConfig(YT_MUS.kind)||YT_PLAYLISTS.shia;
    if(YT_MUS.standby){
      if(YT_MUS.player&&YT_MUS.loadedSig!==P.sig)ytDestroyPlayer();
      ytUI();
    }else{
      YT_MUS.vid='';YT_MUS.title='';YT_MUS.logVid='';
      ytApplyTarget();
    }
  }else{
    ytUI();
  }
  return next;}
if(typeof window!=='undefined')window.ytCycleShiaMode=ytCycleShiaMode;

function ytAddHeat(v){if(typeof AU!=='undefined'&&AU)AU.heat=Math.min(1,(AU.heat||0)+v);}
function ytOnLogHeat(m,k){
  if(!m||m[0]==='♪'||typeof G==='undefined'||!G||G.over)return;
  if(k==='r:base'||/base is under attack/i.test(m))ytAddHeat(0.65);
  else if(k==='v5'||/troops are under fire/i.test(m))ytAddHeat(0.24);
  else if(k==='r:lost'||/^Unit lost\.| was destroyed\b/i.test(m))ytAddHeat(0.14);
  else if(/^Enemy .*destroyed/i.test(m))ytAddHeat(0.18);
  else if(/superweapon|bunker buster|cruise missile|ballistic|salvo|barrage|strike/i.test(m))ytAddHeat(0.25);}
/* ytOnLogHeat is called directly from pushLog in src/08-ui.js */

function ytHeatTick(){
  if(typeof G==='undefined'||!G||G.over||G.paused||(typeof onMenu==='function'&&onMenu())||!Array.isArray(G.ents))return;
  const t=G.t;if(!(t>0))return;
  let hits=0,bHits=0;
  for(let i=0;i<G.ents.length;i++){
    const e=G.ents[i];
    if(!e||e.dead)continue;
    if(e.lastHit>0&&t-e.lastHit<2.2){
      hits++;
      if(e.isB&&typeof ally==='function'&&typeof ME!=='undefined'&&ally(e.team,ME))bHits++;
      if(hits>=12&&bHits>=2)break;}}
  let inc=0;
  if(bHits>0)inc=0.14;
  else if(hits>0)inc=Math.min(0.07,0.018+hits*0.009);
  if(typeof AU!=='undefined'&&AU&&(AU.farH||0)>1.8)inc+=Math.min(0.04,(AU.farH-1.8)*0.012);
  if(inc>0)ytAddHeat(inc);}

function ytTick(){
  try{
    if(!YT_MUS.want&&!ytEnabled())return;
    if(++YT_MUS.hticks%2===0)ytHeatTick();
    if(!YT_MUS.want)return;
    if(!YT_MUS.calm&&(typeof G==='undefined'||!G||G.over||(typeof onMenu==='function'&&onMenu()))){
      if(YT_MUS.standby||YT_MUS.kind==='shia'||YT_MUS.kind==='shia_sad'||/_calm$/.test(YT_MUS.kind||'')||(typeof G!=='undefined'&&G&&G.over)){ytStop();return;}
      YT_MUS.calm=true;YT_MUS.phase='menu';YT_MUS.lastG=null;YT_MUS.energy=1;YT_MUS.fade=1;ytUI();}
    const now=performance.now();
    {const curFac=YT_MUS.fac||(typeof G!=='undefined'&&G&&G.teams&&G.teams[ME]&&G.teams[ME].fac);
    if(!YT_MUS.calm&&(ytDynOn()||isShiaMusicFac(curFac))&&!(typeof audioHeld==='function'&&audioHeld())){
      const heat=typeof AU!=='undefined'&&AU?(AU.heat||0):0;
      const losing=ytShiaLosing();
      if(losing){
        if(YT_MUS.phase!=='losing'&&!YT_MUS.fadingOut&&!(YT_MUS.manualCombat&&now-YT_MUS.phaseAt<8000)){
          if(ytEnterLosing())return;}
      }else if(YT_MUS.phase==='losing'&&!YT_MUS.fadingOut&&now-YT_MUS.phaseAt>=YT_DWELL.losing){
        if(!ytDynOn()||heat>=YT_HOT){if(ytEnterCombat(false))return;}
        else{ytEnterCalm();return;}
      }else if(ytDynOn()){
        if(YT_MUS.phase==='calm'&&!YT_MUS.fadingOut&&heat>=YT_HOT&&(heat>=YT_URGENT||now-YT_MUS.phaseAt>=YT_DWELL.calm)){
          if(ytEnterCombat(false))return;
        }else if(YT_MUS.phase==='combat'&&!YT_MUS.manualCombat&&!YT_MUS.fadingOut&&heat<YT_COOL&&now-YT_MUS.phaseAt>=YT_DWELL.combat){
          ytEnterCalm();return;}}}}
    if(YT_MUS.standby){
      const pausedStb=typeof audioHeld==='function'&&audioHeld();
      if(pausedStb&&!YT_MUS.held){YT_MUS.held=true;ytUI();}
      else if(!pausedStb&&YT_MUS.held){YT_MUS.held=false;ytUI();}
      return;}
    if(!YT_MUS.ready){
      if(YT_MUS.player){
        YT_MUS.pticks++;
        if(YT_MUS.pticks>=12&&YT_MUS.pt0&&now-YT_MUS.pt0>15000){
          YT_MUS.failKind[YT_MUS.kind||'gen']=now;ytFallback('player timeout');}
        return;}
      if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();return;}
      if(YT_MUS.api==='loading'){YT_MUS.lticks++;if(YT_MUS.lticks>=8&&now-YT_MUS.t0>15000){
        YT_MUS.api='fail';YT_MUS.failAt=now;ytFallback('load timeout');}}
      return;}
    const paused=typeof audioHeld==='function'&&audioHeld();
    if(paused){if(!YT_MUS.held){YT_MUS.held=true;ytSyncAudio();}return;}
    if(YT_MUS.held){
      if(YT_MUS.calm&&typeof onMenu==='function'&&!onMenu())return;
      YT_MUS.held=false;ytSyncAudio();}
    if(YT_MUS.playing&&!YT_MUS.fadingOut&&!YT_MUS.xfade){
      const tgtE=ytDesiredEnergy();
      if(Math.abs(tgtE-YT_MUS.energy)>0.01){
        YT_MUS.energy+=tgtE>YT_MUS.energy?Math.min(0.05,tgtE-YT_MUS.energy):Math.max(-0.015,tgtE-YT_MUS.energy);
        const v=ytTargetVol();
        if(v!==YT_MUS.lastVol&&(Math.abs(v-YT_MUS.lastVol)>=2||v===0)){
          YT_MUS.lastVol=v;try{YT_MUS.player.setVolume(v);}catch(e){}}}}
    if(!YT_MUS.playing&&!YT_MUS.fadingOut&&!YT_MUS.userPaused&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&YT_MUS.readyAt&&now-YT_MUS.readyAt>2500){
      let ps=-1;try{ps=YT_MUS.player&&YT_MUS.player.getPlayerState?YT_MUS.player.getPlayerState():-1;}catch(e){}
      if((ps===-1||ps===5||ps===2)&&!YT_MUS.needTap){YT_MUS.needTap=true;ytUI();}}
  }catch(e){}}
setInterval(ytTick,250);

for(const ev of ['pointerup','touchend','click','keydown']){
  window.addEventListener(ev,e=>{
    try{
      if(ev==='keydown'&&e&&e.target&&/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;
      if(!YT_MUS.want||YT_MUS.standby||YT_MUS.fadingOut||!YT_MUS.ready||!YT_MUS.player||YT_MUS.playing||YT_MUS.userPaused)return;
      if(typeof audioHeld==='function'&&audioHeld())return;
      if(typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0))return;
      const k=YT_MUS.kind||'gen',P=ytSlotConfig(k)||YT_PLAYLISTS.gen,sig=P.sig||(P.list+'|'+P.vid);
      if(YT_MUS.loadedKind!==k||YT_MUS.loadedSig!==sig){ytApplyTarget();return;}
      try{if(YT_MUS.player.getPlayerState&&YT_MUS.player.getPlayerState()===3)return;}catch(x){}
      const now=performance.now();if(now-YT_MUS.nudgeAt<1500)return;YT_MUS.nudgeAt=now;
      YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.playVideo();
    }catch(x){}
  },{capture:true,passive:true});}

function ytEnsureUI(){
  if(YT_MUS.el&&YT_MUS.wrap)return;
  if(typeof document==='undefined'||!document.body)return;
  if(!document.getElementById('ytMusCss')){
    const st=document.createElement('style');st.id='ytMusCss';
    st.textContent='#ytMus{position:fixed;top:6px;right:10px;z-index:55;display:flex;align-items:center;gap:4px;padding:3px 7px;background:linear-gradient(180deg,rgba(19,25,29,.95),rgba(11,15,18,.96));border:1px solid rgba(195,212,224,.22);border-radius:8px;font:600 12.5px/1.2 system-ui,sans-serif;color:#e6eef2;text-shadow:0 1px 2px #000;max-width:min(360px,calc(100vw - 32px));box-shadow:0 4px 16px rgba(0,0,0,.45)}#ytMus.hot{border-color:rgba(240,122,58,.85);box-shadow:0 4px 16px rgba(235,96,42,.38)}#ytMus.sad{border-color:rgba(176,120,232,.78);box-shadow:0 4px 16px rgba(130,70,210,.36)}#ytMus.calm{border-color:rgba(120,178,198,.48)}#ytMus[hidden]{display:none}#ytMus button{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border-radius:5px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#f4e9c2;cursor:pointer;flex:none}#ytMus button:hover{background:rgba(242,203,92,.22);border-color:rgba(242,203,92,.55)}#ytMus button.on{background:rgba(242,203,92,.28);border-color:#f2cb5c;color:#fff}#ytMus button#ytMode{width:auto;padding:0 7px;font:700 10.5px/1 system-ui,sans-serif;letter-spacing:.02em;white-space:nowrap;color:#f5d97e;border-color:rgba(242,203,92,.38);background:rgba(242,203,92,.12)}#ytMus button#ytMode:hover{background:rgba(242,203,92,.26);border-color:rgba(242,203,92,.7)}#ytMus button#ytMode[hidden]{display:none}#ytMus #ytTit{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:148px;padding:0 3px;color:#e7dfc0}#ytMus.sad #ytTit{color:#dfc8ff}#ytWrap{position:fixed;top:40px;right:10px;width:200px;height:200px;opacity:.01;pointer-events:none;z-index:1;overflow:hidden;border-radius:6px}#ytWrap iframe{width:100%;height:100%;border:0;display:block}#ytWrap.off{opacity:0;z-index:-1;left:-9999px;right:auto}#ytWrap.open{top:42px;right:10px;opacity:1;pointer-events:auto;z-index:57;width:256px;height:144px;background:#000;border:1px solid rgba(242,203,92,.45);box-shadow:0 8px 24px rgba(0,0,0,.7)}body.inMenu #ytMus{top:14px;left:16px;right:auto;bottom:auto;z-index:25}body.inMenu #ytWrap{top:48px;left:16px;right:auto;bottom:auto;z-index:21}body.inMenu #ytWrap.open{top:48px;left:16px;right:auto;bottom:auto;z-index:26}body.phOn #ytMus,body.phOn #ytWrap{visibility:hidden!important;pointer-events:none!important}#ytCustomBox{margin-top:6px;font-size:12px}#ytCustomBox summary{cursor:pointer;color:#e3d49b;opacity:.9}#ytCustGrid{display:grid;gap:5px;margin:6px 0}#ytCustGrid label{display:flex;flex-direction:column;gap:2px;font-size:11.5px;opacity:.88}#ytCustGrid input{background:rgba(0,0,0,.35);color:#f4e9c2;border:1px solid rgba(255,255,255,.2);border-radius:4px;padding:4px 6px;font:12px monospace;min-width:0;width:100%}body:not(.inMenu) #sbx,body:not(.inMenu) #allyBox{transition:top .16s ease}body:not(.inMenu).ytBarOn #sbx,body:not(.inMenu).ytBarOn #allyBox{top:46px!important;z-index:54}body:not(.inMenu).ytWrapOpen #sbx,body:not(.inMenu).ytWrapOpen #allyBox{top:194px!important}';
    document.head.appendChild(st);}
  const el=document.createElement('div');el.id='ytMus';el.hidden=true;
  el.innerHTML='<button id="ytPrev" type="button" title="Previous track" aria-label="Previous track"><svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M3 3h2v10H3zm3.5 5L14 3v10z"/></svg></button>'+
    '<button id="ytPlay" type="button" title="Play or pause" aria-label="Play or pause"></button>'+
    '<button id="ytNext" type="button" title="Next track" aria-label="Next track"><svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M11 3h2v10h-2zM2 3l7.5 5L2 13z"/></svg></button>'+
    '<span id="ytTit"></span>'+
    '<button id="ytMode" type="button" hidden title="Switch soundtrack mode (Mix / Orchestral / Latmiya)" aria-label="Soundtrack mode">Mix</button>'+
    '<button id="ytVid" type="button" title="Show or hide YouTube player" aria-label="Show or hide YouTube player"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.5" y="3" width="13" height="10" rx="1.8"/><polygon points="6.5,5.5 11,8 6.5,10.5" fill="currentColor" stroke="none"/></svg></button>';
  for(const b of el.querySelectorAll('button')){
    b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.addEventListener('mousedown',e=>e.stopPropagation());}
  el.querySelector('#ytPrev').onclick=e=>{e.stopPropagation();ytPrev();};
  el.querySelector('#ytPlay').onclick=e=>{e.stopPropagation();ytTogglePlay();};
  el.querySelector('#ytNext').onclick=e=>{e.stopPropagation();ytNext();};
  el.querySelector('#ytMode').onclick=e=>{e.stopPropagation();ytCycleShiaMode();};
  el.querySelector('#ytVid').onclick=e=>{e.stopPropagation();ytToggleVideo();};
  document.body.appendChild(el);YT_MUS.el=el;
  const wrap=document.createElement('div');wrap.id='ytWrap';wrap.className='off';
  document.body.appendChild(wrap);YT_MUS.wrap=wrap;}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ytEnsureUI);else ytEnsureUI();}

function ytUI(){
  const show=!!YT_MUS.want;
  if(!YT_MUS.el){if(!show){ytSetUI();return;}ytEnsureUI();}
  const hot=!!(show&&YT_MUS.phase==='combat'&&!YT_MUS.calm&&YT_MUS.playing&&!YT_MUS.fadingOut);
  const sad=!!(show&&YT_MUS.phase==='losing'&&!YT_MUS.calm&&YT_MUS.playing&&!YT_MUS.fadingOut);
  const calm=!!(show&&YT_MUS.standby);
  const hideWrap=!show||YT_MUS.standby;
  const openWrap=!!(!hideWrap&&YT_MUS.expanded);
  const pbOn=!!(YT_MUS.playing&&!YT_MUS.standby);
  const vbOn=!!(YT_MUS.expanded&&!YT_MUS.standby);
  const sm=YT_MUS.shiaMode||shiaMode();
  const hasCustShia=!!(typeof SET!=='undefined'&&SET&&SET.ytShiaCombat);
  const showMode=!!(show&&!YT_MUS.calm&&!hasCustShia&&(YT_MUS.kind==='shia'||YT_MUS.kind==='shia_sad'||isShiaMusicFac(YT_MUS.fac)));
  const modeLbl=SHIA_MODE_LBL[sm]||'Mix';
  const P=show?(ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen):null;
  const txt=show?(YT_MUS.standby?('Calm · '+P.label+' ready')
    :YT_MUS.needTap?'Tap ▶ for music'
    :YT_MUS.title||(YT_MUS.api==='loading'||!YT_MUS.ready?'Loading '+P.label+'…':P.label)):'';
  const sig=(show?1:0)+'|'+(hot?1:0)+(sad?1:0)+(calm?1:0)+(hideWrap?1:0)+(openWrap?1:0)+(pbOn?1:0)+(vbOn?1:0)+(showMode?1:0)+'|'+sm+'|'+txt;
  if(YT_MUS._uiSig!==sig){
    YT_MUS._uiSig=sig;
    if(YT_MUS.el.hidden!==!show)YT_MUS.el.hidden=!show;
    if(YT_MUS.el.classList.contains('hot')!==hot)YT_MUS.el.classList.toggle('hot',hot);
    if(YT_MUS.el.classList.contains('sad')!==sad)YT_MUS.el.classList.toggle('sad',sad);
    if(YT_MUS.el.classList.contains('calm')!==calm)YT_MUS.el.classList.toggle('calm',calm);
    if(YT_MUS.wrap){
      if(YT_MUS.wrap.classList.contains('off')!==hideWrap)YT_MUS.wrap.classList.toggle('off',hideWrap);
      if(YT_MUS.wrap.classList.contains('open')!==openWrap)YT_MUS.wrap.classList.toggle('open',openWrap);}
    if(typeof document!=='undefined'&&document.body){
      if(document.body.classList.contains('ytBarOn')!==show)document.body.classList.toggle('ytBarOn',show);
      if(document.body.classList.contains('ytWrapOpen')!==openWrap)document.body.classList.toggle('ytWrapOpen',openWrap);}
    if(show){
      const pb=YT_MUS._pb||(YT_MUS._pb=YT_MUS.el.querySelector('#ytPlay'));
      if(pb&&YT_MUS._pbOn!==pbOn){YT_MUS._pbOn=pbOn;pb.innerHTML=pbOn
        ?'<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 3h3v10H4zm5 0h3v10H9z"/></svg>'
        :'<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 2.5L13 8l-9 5.5z"/></svg>';}
      const mb=YT_MUS._mb||(YT_MUS._mb=YT_MUS.el.querySelector('#ytMode'));
      if(mb){
        if(mb.hidden!==!showMode)mb.hidden=!showMode;
        if(mb.textContent!==modeLbl)mb.textContent=modeLbl;
        mb.title='Soundtrack mode: '+modeLbl+' (click to switch Mix / Orchestral / Latmiya)';}
      const vb=YT_MUS._vb||(YT_MUS._vb=YT_MUS.el.querySelector('#ytVid'));
      if(vb&&vb.classList.contains('on')!==vbOn)vb.classList.toggle('on',vbOn);
      const tit=YT_MUS._tit||(YT_MUS._tit=YT_MUS.el.querySelector('#ytTit'));
      if(tit&&tit.textContent!==txt){tit.textContent=txt;tit.title=txt;}}}
  ytSetUI();}

function ytSetUI(){
  let E=YT_MUS._sEls;
  if(!E||!(E.seg&&E.seg.isConnected)){
    const g=id=>typeof $==='function'&&$(id);
    const seg=g('sYtMus'),dyn=g('sYtDyn'),smEl=g('sYtShiaMode'),nx=g('ytSetNext'),og=g('ytOpenGen'),os=g('ytOpenShia'),st=g('ytMusSt');
    if(!seg&&!dyn&&!smEl&&!nx&&!og&&!os&&!st)return;
    E=YT_MUS._sEls={seg,dyn,smEl,nx,og,os,st,segB:seg?[...seg.querySelectorAll('button')]:null,dynB:dyn?[...dyn.querySelectorAll('button')]:null,smB:smEl?[...smEl.querySelectorAll('button')]:null};}
  const en=ytEnabled()?1:0,dn=ytDynOn()?1:0,sm=YT_MUS.shiaMode||shiaMode(),nxDis=!(YT_MUS.want&&(YT_MUS.ready||YT_MUS.standby));
  const P=ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen;
  const ogUrl=(ytSlotConfig('gen')||YT_PLAYLISTS.gen).url,osUrl=(ytSlotConfig('shia')||YT_PLAYLISTS.shia).url;
  const facs=YT_MUS._facs||(YT_MUS._facs=Object.keys(SHIA_YT_FAC).map(k=>(typeof FACTIONS!=='undefined'&&FACTIONS[k])?FACTIONS[k].name:k).join(', '));
  const moodTag=YT_MUS.phase==='losing'?('Last Stand · '+(SHIA_MODE_LBL[sm]||'Mix')):(YT_MUS.phase==='combat'&&!YT_MUS.calm?(YT_MUS.kind==='shia'?P.label:'Combat'):'Playing');
  const stTxt=!en?'Off — built-in score plays everywhere'
    :YT_MUS.standby?('Calm (built-in score) · '+P.label+' ready for combat')
    :YT_MUS.want?(YT_MUS.playing&&YT_MUS.title?moodTag+' ('+P.label+'): '+YT_MUS.title:P.label+' ('+YT_MUS.st+')')
    :/^fallback/.test(YT_MUS.st||'')?(P.label+': '+YT_MUS.st+' · Built-in score playing')
    :'Menus & other factions: Main soundtrack · '+facs+': '+(ytSlotConfig('shia')||YT_PLAYLISTS.shia).label;
  const sig=en+'|'+dn+'|'+sm+'|'+(nxDis?1:0)+'|'+ogUrl+'|'+osUrl+'|'+stTxt;
  if(YT_MUS._setSig===sig)return;YT_MUS._setSig=sig;
  if(E.segB)for(let i=0;i<E.segB.length;i++){const b=E.segB[i],on=+b.dataset.v===en;if(b.classList.contains('on')!==on)b.classList.toggle('on',on);}
  if(E.dynB)for(let i=0;i<E.dynB.length;i++){const b=E.dynB[i],on=+b.dataset.v===dn;if(b.classList.contains('on')!==on)b.classList.toggle('on',on);}
  if(E.smB)for(let i=0;i<E.smB.length;i++){const b=E.smB[i],on=b.dataset.v===sm;if(b.classList.contains('on')!==on)b.classList.toggle('on',on);}
  if(E.nx&&E.nx.disabled!==nxDis)E.nx.disabled=nxDis;
  if(E.og&&E.og.getAttribute('href')!==ogUrl)E.og.href=ogUrl;
  if(E.os&&E.os.getAttribute('href')!==osUrl)E.os.href=osUrl;
  if(E.st&&E.st.textContent!==stTxt)E.st.textContent=stTxt;}

(function ytSettingsUI(){
  try{
    const myN=typeof $==='function'&&$('myN');if(!myN||document.getElementById('ytMusRow'))return;
    const w=document.createElement('div');w.id='ytMusRow';
    w.innerHTML='<div class="label">YouTube music playlists</div>'+
      '<div class="seg" id="sYtMus"><button type="button" data-v="1">On</button><button type="button" data-v="0">Off</button></div>'+
      '<div class="seg" id="sYtDyn" style="margin-top:6px"><button type="button" data-v="1">Match action</button><button type="button" data-v="0">Always YouTube</button></div>'+
      '<div class="seg" id="sYtShiaMode" style="margin-top:6px"><button type="button" data-v="mix">Mix</button><button type="button" data-v="orch">Orchestral</button><button type="button" data-v="latmiya">Latmiya</button></div>'+
      '<div class="myrow" style="margin-top:6px"><button type="button" id="ytSetNext" class="btn2">Next track</button>'+
      '<a id="ytOpenGen" class="btn2" href="'+YT_PLAYLISTS.gen.url+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Main playlist</a>'+
      '<a id="ytOpenShia" class="btn2" href="'+YT_PLAYLISTS.shia.url+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Shia epic playlist</a></div>'+
      '<details id="ytCustomBox"><summary>Custom Calm / Combat YouTube links</summary>'+
      '<div id="ytCustGrid">'+
      '<label>Shia Calm (optional — blank uses built-in calm)<input id="ytInShiaCalm" type="text" placeholder="Built-in calm score (default)"></label>'+
      '<label>Shia Combat / Epic Latmiya &amp; Iranian Orchestral<input id="ytInShiaComb" type="text" placeholder="Default: 24 Epic Latmiyas &amp; Iranian Symphonies"></label>'+
      '<label>Shia Last Stand / Heroic Orchestral<input id="ytInShiaSad" type="text" placeholder="Default: Preparation for War &amp; Resistance Symphonies"></label>'+
      '<label>Main / Menu Calm (optional — blank uses built-in calm)<input id="ytInGenCalm" type="text" placeholder="Built-in calm score (default)"></label>'+
      '<label>Main / Menu Combat<input id="ytInGenComb" type="text" placeholder="Default: RDGUDgc5_MJj0"></label>'+
      '</div><div class="myrow"><button type="button" id="ytCustApply" class="btn2">Apply links</button>'+
      '<button type="button" id="ytCustReset" class="btn2">Reset defaults</button></div>'+
      '<div class="sv" id="ytCustMsg" style="margin-top:4px;opacity:.85"></div></details>'+
      '<div class="sv" id="ytMusSt" style="margin:4px 0 6px;opacity:.8"></div>';
    myN.insertAdjacentElement('afterend',w);
    const syncInputs=()=>{
      const s=typeof SET!=='undefined'&&SET?SET:{};
      const map=[['ytInShiaCalm','ytShiaCalm'],['ytInShiaComb','ytShiaCombat'],['ytInShiaSad','ytShiaSad'],['ytInGenCalm','ytGenCalm'],['ytInGenComb','ytGenCombat']];
      for(const [id,k] of map){const el=document.getElementById(id);if(el)el.value=s[k]||'';}};
    syncInputs();
    const restartCurrent=()=>{
      YT_MUS.failKind={};YT_MUS.lastG=null;
      if(typeof G!=='undefined'&&G&&!G.over&&G.teams&&G.teams[ME]){
        if(typeof initAudio==='function')initAudio();
        if(typeof startMusic==='function')startMusic(G.teams[ME].fac);
      }else if(typeof onMenu==='function'&&onMenu()){
        if(typeof initAudio==='function')initAudio();
        if(ytEnabled()){if(typeof menuMusic==='function')menuMusic();}
        else{if(typeof stHalt==='function')stHalt();ytStop();if(typeof stGo==='function'&&typeof myMode==='function'&&myMode()!=='mine')stGo((typeof setup!=='undefined'&&setup.p)||'US',true);}}};
    const seg=document.getElementById('sYtMus');
    if(seg)for(const b of seg.querySelectorAll('button')){
      b.onclick=()=>{
        const on=+b.dataset.v;
        SET.ytMus=on;SET.shiaYt=on;if(typeof saveSet==='function')saveSet();
        if(on&&YT_MUS.api==='fail')YT_MUS.api='idle';
        if(!on){if(typeof stHalt==='function')stHalt();ytStop();}
        restartCurrent();ytSetUI();};}
    const dyn=document.getElementById('sYtDyn');
    if(dyn)for(const b of dyn.querySelectorAll('button')){
      b.onclick=()=>{
        SET.ytDyn=+b.dataset.v;if(typeof saveSet==='function')saveSet();
        clearInterval(YT_MUS.fadeT);YT_MUS.fadeT=null;YT_MUS.fadingOut=false;YT_MUS.xfade=false;YT_MUS.fade=1;YT_MUS.manualCombat=false;
        restartCurrent();ytSetUI();};}
    const smEl=document.getElementById('sYtShiaMode');
    if(smEl)for(const b of smEl.querySelectorAll('button')){
      b.onclick=()=>{ytCycleShiaMode(b.dataset.v);};}
    const ap=document.getElementById('ytCustApply'),rs=document.getElementById('ytCustReset'),msg=document.getElementById('ytCustMsg');
    if(ap)ap.onclick=()=>{
      const fields=[['ytInShiaCalm','ytShiaCalm'],['ytInShiaComb','ytShiaCombat'],['ytInShiaSad','ytShiaSad'],['ytInGenCalm','ytGenCalm'],['ytInGenComb','ytGenCombat']];
      const next={};
      for(const [id,k] of fields){
        const raw=(document.getElementById(id)?.value||'').trim();
        if(raw&&!ytParseUrl(raw)){if(msg)msg.textContent='Enter a valid YouTube playlist or video link/ID.';return;}
        next[k]=raw;}
      Object.assign(SET,next);if(typeof saveSet==='function')saveSet();
      if(msg)msg.textContent='Saved custom links.';
      restartCurrent();ytSetUI();};
    if(rs)rs.onclick=()=>{
      SET.ytShiaCalm='';SET.ytShiaCombat='';SET.ytShiaSad='';SET.ytGenCalm='';SET.ytGenCombat='';
      if(typeof saveSet==='function')saveSet();
      syncInputs();if(msg)msg.textContent='Restored default playlists.';
      restartCurrent();ytSetUI();};
    const nx=document.getElementById('ytSetNext');if(nx)nx.onclick=()=>ytNext();
    ytSetUI();
  }catch(e){}})();

if(typeof myUI==='function'){
  const _myUI0=myUI;
  myUI=function(){const r=_myUI0.apply(this,arguments);try{ytSetUI();}catch(e){}return r;};}
if(typeof sndStatus==='function'){
  const _snd0=sndStatus;
  sndStatus=function(){const s=_snd0.apply(this,arguments);return(YT_MUS.want||YT_MUS.st!=='idle')?s+' · YouTube ('+(ytSlotConfig(YT_MUS.kind||'gen')||YT_PLAYLISTS.gen).label+'): '+YT_MUS.st:s;};}

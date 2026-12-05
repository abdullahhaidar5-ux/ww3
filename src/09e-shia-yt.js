/* ================= YOUTUBE MUSIC PLAYLISTS =================
   Streams Abdullah's YouTube playlists via the official YouTube IFrame Player API:
   - Shia factions (IR, RS, DW, RV) in Battle, Multiplayer, Missions, or Test Range play SHIA_YT_LIST.
   - Menus and all other factions in battle play YT_PLAYLISTS.gen (RDGUDgc5_MJj0 Mix).
   Local "My music" uploads still take priority when chosen with imported tracks, victory/defeat stings still play
   at battle end, and if YouTube is offline, blocked, or disabled in Settings > Audio, playback falls back silently
   to the built-in shared soundtrack (mus/st/) without raising AU.err. */
const YT_PLAYLISTS={
  shia:{list:'PLreyAaM31kZdPOp3JmoIlBzHbdw6a8sYJ',vid:'',url:'https://www.youtube.com/playlist?list=PLreyAaM31kZdPOp3JmoIlBzHbdw6a8sYJ',label:'Shia playlist'},
  gen:{list:'RDGUDgc5_MJj0',vid:'GUDgc5_MJj0',url:'https://www.youtube.com/playlist?list=RDGUDgc5_MJj0&playnext=1',label:'Main soundtrack'}
};
const SHIA_YT_LIST=YT_PLAYLISTS.shia.list;
const SHIA_YT_URL=YT_PLAYLISTS.shia.url;
const SHIA_YT_FAC={IR:1,RS:1,DW:1,RV:1};
if(typeof SET!=='undefined'&&SET&&SET.ytMus==null)SET.ytMus=(SET.shiaYt===0?0:1);
const YT_MUS={api:'idle',player:null,ready:false,want:false,on:false,playing:false,userPaused:false,held:false,needTap:false,
  expanded:false,kind:'gen',loadedKind:null,calm:false,seedFallback:false,failKind:{},fac:null,tok:0,t0:0,lticks:0,readyAt:0,
  pt0:0,pticks:0,cueAt:0,errIdx:0,logVid:'',
  failAt:0,nudgeAt:0,skips:0,duck:1,duckT:null,swell:1,swellT:null,endT:null,lastG:null,vid:'',title:'',st:'idle',el:null,wrap:null,_hooked:false};

function isShiaMusicFac(fac){return !!(fac&&SHIA_YT_FAC[fac]);}
function ytEnabled(){return typeof SET==='undefined'||!SET||(SET.ytMus!==0&&SET.shiaYt!==0);}
function ytSupported(){
  if(typeof window==='undefined'||typeof document==='undefined')return false;
  if(typeof location==='undefined'||!/^https?:$/.test(location.protocol||''))return false;
  if(typeof navigator!=='undefined'&&navigator.onLine===false)return false;
  return true;}
function ytKindFor(fac,calm){return(!calm&&isShiaMusicFac(fac))?'shia':'gen';}
function ytUse(kind){
  const now=performance.now();
  if(YT_MUS.api==='fail'&&now-YT_MUS.failAt>120000)YT_MUS.api='idle';
  if(kind&&YT_MUS.failKind[kind]&&now-YT_MUS.failKind[kind]>120000)delete YT_MUS.failKind[kind];
  return YT_MUS.api!=='fail'&&!(kind&&YT_MUS.failKind[kind]);}
function ytWantFor(fac,calm){const k=ytKindFor(fac,calm);return ytEnabled()&&ytSupported()&&ytUse(k);}

function ytTargetVol(){
  if(typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0))return 0;
  return Math.max(0,Math.min(100,Math.round(SET.mus*0.85*YT_MUS.duck*YT_MUS.swell)));}

function ytSyncAudio(){
  if(!YT_MUS.want){
    if(YT_MUS.ready&&YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
    return;}
  if(YT_MUS.api==='idle'&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&ytSupported()){ytLoadApi();return;}
  if(!YT_MUS.ready||!YT_MUS.player){ytUI();return;}
  const vol=ytTargetVol(),paused=typeof audioHeld==='function'&&audioHeld();
  if(typeof AU==='undefined'||!AU.musicOn||vol<=0||paused){
    try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}
    if(paused)YT_MUS.held=true;
  }else{
    try{YT_MUS.player.unMute();YT_MUS.player.setVolume(vol);}catch(e){}
    if(!YT_MUS.userPaused&&!YT_MUS.playing){YT_MUS.held=false;try{YT_MUS.player.playVideo();}catch(e){}}
  }
  ytUI();}

function ytDuck(holdSec){
  if(!YT_MUS.want||!YT_MUS.ready)return;
  YT_MUS.duck=0.52;ytSyncAudio();
  clearTimeout(YT_MUS.duckT);
  const ms=Math.max(500,(holdSec||1.5)*1000);
  YT_MUS.duckT=setTimeout(()=>{
    try{
      if(typeof voBusy==='function'&&(voBusy()||(typeof VOQ!=='undefined'&&VOQ.q.length))){ytDuck(0.45);return;}
      YT_MUS.duck=1;ytSyncAudio();
    }catch(e){}
  },ms);}

function ytSwell(){
  if(!YT_MUS.want||!YT_MUS.ready||typeof AU==='undefined'||!AU.musicOn)return;
  YT_MUS.swell=1.25;ytSyncAudio();
  clearTimeout(YT_MUS.swellT);
  YT_MUS.swellT=setTimeout(()=>{YT_MUS.swell=1;ytSyncAudio();},6000);}

function ytLoadApi(){
  if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();return;}
  if(YT_MUS.api==='loading')return;
  YT_MUS.api='loading';YT_MUS.t0=performance.now();YT_MUS.lticks=0;
  if(!YT_MUS._hooked){
    YT_MUS._hooked=true;
    const prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=function(){
      try{if(typeof prev==='function')prev.apply(this,arguments);}catch(e){}
      if(YT_MUS.api==='loading'||YT_MUS.api==='idle')YT_MUS.api='ready';
      if(YT_MUS.want)ytEnsurePlayer();};}
  try{
    const old=document.getElementById('ytApiJs');if(old)old.remove();
    const s=document.createElement('script');s.id='ytApiJs';s.async=true;s.src='https://www.youtube.com/iframe_api';
    s.onerror=()=>{YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('YouTube unreachable');};
    (document.head||document.documentElement).appendChild(s);
  }catch(e){YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('YouTube blocked');}}

function ytDestroyPlayer(){
  clearTimeout(YT_MUS.endT);
  const p=YT_MUS.player;
  YT_MUS.player=null;YT_MUS.ready=false;YT_MUS.playing=false;YT_MUS.loadedKind=null;
  YT_MUS.seedFallback=false;YT_MUS.readyAt=0;YT_MUS.pt0=0;YT_MUS.pticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;
  YT_MUS.vid='';YT_MUS.title='';YT_MUS.logVid='';
  if(p){try{p.mute();p.pauseVideo();}catch(e){}try{if(typeof p.destroy==='function')p.destroy();}catch(e){}}
  if(YT_MUS.wrap)YT_MUS.wrap.innerHTML='';}

function ytEnsurePlayer(){
  ytEnsureUI();
  if(YT_MUS.wrap&&YT_MUS.want)YT_MUS.wrap.classList.remove('off');
  if(YT_MUS.player&&YT_MUS.ready){ytApplyTarget();return;}
  if(YT_MUS.player){
    if(YT_MUS.loadedKind!==(YT_MUS.kind||'gen'))ytDestroyPlayer();
    else return;}
  if(!window.YT||!window.YT.Player||!YT_MUS.wrap)return;
  YT_MUS.wrap.innerHTML='';
  const frame=document.createElement('div');frame.id='ytFrame';YT_MUS.wrap.appendChild(frame);
  const k=YT_MUS.kind||'gen',P=YT_PLAYLISTS[k];
  const canPlay=typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused;
  const opts={
    width:'240',height:'200',
    playerVars:{listType:'playlist',list:P.list,autoplay:canPlay?1:0,controls:1,loop:1,rel:0,modestbranding:1,playsinline:1,enablejsapi:1,origin:location.origin},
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
        if(!YT_MUS.want){try{ev.target.mute();ev.target.pauseVideo();}catch(e){}ytUI();return;}
        if((YT_MUS.kind||'gen')!==k){ytApplyTarget();return;}
        try{ev.target.setLoop(true);}catch(e){}
        YT_MUS.lastG=(!YT_MUS.calm&&typeof G!=='undefined'&&G)||null;
        YT_MUS.st='ready';
        ytSyncAudio();
        if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused){
          try{ev.target.unMute();ev.target.setVolume(ytTargetVol());ev.target.playVideo();}catch(e){}}
        ytUI();},
      onStateChange(ev){
        if(YT_MUS.player&&ev.target!==YT_MUS.player)return;
        const S=(window.YT&&window.YT.PlayerState)||{UNSTARTED:-1,ENDED:0,PLAYING:1,PAUSED:2,BUFFERING:3,CUED:5};
        if(ev.data===S.PLAYING){
          if(!YT_MUS.want||(!YT_MUS.calm&&typeof onMenu==='function'&&onMenu())||(typeof audioHeld==='function'&&audioHeld())||typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0)){
            try{ev.target.pauseVideo();}catch(e){}YT_MUS.playing=false;ytUI();return;}
          YT_MUS.playing=true;YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;YT_MUS.skips=0;YT_MUS.st='playing';
          if(typeof ST!=='undefined'&&ST.mode&&typeof stHalt==='function')stHalt();
          try{ev.target.unMute();ev.target.setVolume(ytTargetVol());}catch(e){}
          try{
            const vd=ev.target.getVideoData&&ev.target.getVideoData();
            if(vd&&(vd.video_id||vd.title)&&(vd.video_id!==YT_MUS.vid||(vd.title&&vd.title!==YT_MUS.title))){
              YT_MUS.vid=vd.video_id||'';YT_MUS.title=vd.title||'';
              if(YT_MUS.title&&!YT_MUS.calm&&YT_MUS.logVid!==YT_MUS.vid&&typeof pushLog==='function'&&typeof G!=='undefined'&&G&&!G.over){
                YT_MUS.logVid=YT_MUS.vid;pushLog('♪ '+YT_MUS.title);}}}catch(e){}
          ytUI();
        }else if(ev.data===S.CUED){
          if(YT_MUS.want&&!YT_MUS.userPaused&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())){
            if(performance.now()-YT_MUS.cueAt>1200){
              YT_MUS.cueAt=performance.now();
              try{ev.target.unMute();ev.target.setVolume(ytTargetVol());ev.target.playVideo();}catch(e){}}}
          ytUI();
        }else if(ev.data===S.PAUSED){
          YT_MUS.playing=false;
          if(YT_MUS.st==='playing')YT_MUS.st=YT_MUS.held?'paused (battle paused)':'paused';
          ytUI();
        }else if(ev.data===S.ENDED){
          YT_MUS.playing=false;clearTimeout(YT_MUS.endT);
          if(YT_MUS.want&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())){
            const kEnd=YT_MUS.kind||'gen',PEnd=YT_PLAYLISTS[kEnd];
            YT_MUS.endT=setTimeout(()=>{
              if(!YT_MUS.want||!YT_MUS.ready||YT_MUS.player!==ev.target)return;
              try{
                if(YT_MUS.seedFallback&&PEnd.vid){ev.target.seekTo(0,true);ev.target.playVideo();}
                else{const st=ev.target.getPlayerState&&ev.target.getPlayerState();if(st===S.ENDED)ev.target.playVideoAt(0);}
              }catch(e){}
            },1200);}
          ytUI();
        }else if(ev.data===S.BUFFERING){
          YT_MUS.st='loading';ytUI();}},
      onError(ev){
        if(!YT_MUS.want||(YT_MUS.player&&ev.target!==YT_MUS.player))return;
        const ek=YT_MUS.kind||'gen',EP=YT_PLAYLISTS[ek];
        if(ev.data===153){YT_MUS.failKind[ek]=performance.now();ytFallback('player config error 153');return;}
        YT_MUS.skips++;
        let len=0,cur=-1;
        try{const pl=ev.target.getPlaylist&&ev.target.getPlaylist();if(Array.isArray(pl))len=pl.length;}catch(e){}
        try{if(typeof ev.target.getPlaylistIndex==='function'){const ix=ev.target.getPlaylistIndex();if(typeof ix==='number')cur=ix;}}catch(e){}
        const skipErr=ev.data===5||ev.data===100||ev.data===101||ev.data===150;
        const maxSkips=len>1?Math.min(len,15):(!EP.vid?5:0);
        if(skipErr&&maxSkips>0&&YT_MUS.skips<=maxSkips){
          const step=YT_MUS.skips<=4?1:(len>30?Math.max(7,Math.floor(len/12)):2);
          const nextIdx=len>1?(((cur>=0?cur:YT_MUS.errIdx)+step)%len):YT_MUS.skips;
          YT_MUS.errIdx=nextIdx;
          YT_MUS.st='skipping unavailable track';ytUI();
          const tok2=YT_MUS.tok;
          setTimeout(()=>{
            if(YT_MUS.want&&YT_MUS.tok===tok2&&YT_MUS.player===ev.target){
              try{
                ev.target.unMute();ev.target.setVolume(ytTargetVol());
                if((len>1||!EP.vid)&&typeof ev.target.playVideoAt==='function')ev.target.playVideoAt(nextIdx);
                else ev.target.nextVideo();
                if(typeof ev.target.playVideo==='function')ev.target.playVideo();
              }catch(e){}}
          },350);
        }else if(EP.vid&&!YT_MUS.seedFallback&&ev.target&&typeof ev.target.loadVideoById==='function'){
          YT_MUS.seedFallback=true;YT_MUS.playing=false;YT_MUS.vid='';YT_MUS.title='';YT_MUS.skips=0;YT_MUS.st='loading';ytUI();
          try{ev.target.loadVideoById({videoId:EP.vid});}catch(e){YT_MUS.failKind[ek]=performance.now();ytFallback('seed error');}
        }else{
          YT_MUS.failKind[ek]=performance.now();ytFallback('playlist error '+ev.data);}}}};
  if(P.vid)opts.videoId=P.vid;
  YT_MUS.loadedKind=k;YT_MUS.seedFallback=false;YT_MUS.pt0=performance.now();YT_MUS.pticks=0;YT_MUS.readyAt=0;YT_MUS.errIdx=0;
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

function ytStart(fac,calm){
  const k=ytKindFor(fac,calm),curG=(!calm&&typeof G!=='undefined'&&G)||null;
  if(YT_MUS.want&&YT_MUS.kind===k&&YT_MUS.calm===!!calm&&(calm||YT_MUS.lastG===curG)&&(YT_MUS.playing||YT_MUS.api==='loading'))return true;
  if(typeof stHalt==='function')stHalt();
  if(typeof myStop==='function')myStop();
  YT_MUS.tok++;YT_MUS.want=true;YT_MUS.on=true;YT_MUS.kind=k;YT_MUS.fac=fac||null;YT_MUS.calm=!!calm;
  YT_MUS.t0=performance.now();YT_MUS.lticks=0;YT_MUS.skips=0;YT_MUS.errIdx=0;
  YT_MUS.userPaused=false;YT_MUS.held=false;YT_MUS.needTap=false;
  YT_MUS.st=(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)
    ?(YT_MUS.ready&&YT_MUS.loadedKind===k&&YT_MUS.playing?'playing':'loading'):'muted';
  ytEnsureUI();ytUI();
  if(YT_MUS.player&&(YT_MUS.ready||YT_MUS.loadedKind!==k))ytApplyTarget();
  else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
  ytUI();return true;}

function ytApplyTarget(){
  const curG=(!YT_MUS.calm&&typeof G!=='undefined'&&G)||null;
  const newBattle=!!(curG&&YT_MUS.lastG&&YT_MUS.lastG!==curG);
  YT_MUS.lastG=curG;
  const k=YT_MUS.kind||'gen';
  const canPlay=typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&!(typeof audioHeld==='function'&&audioHeld())&&!YT_MUS.userPaused;
  if(YT_MUS.loadedKind!==k){
    ytDestroyPlayer();
    YT_MUS.lastG=curG;
    YT_MUS.st=canPlay?'loading':'paused';
    ytUI();
    if(window.YT&&window.YT.Player)ytEnsurePlayer();
    else if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();
    return;
  }
  try{YT_MUS.player.setLoop(true);}catch(e){}
  if(canPlay){
    YT_MUS.held=false;YT_MUS.needTap=false;YT_MUS.readyAt=performance.now();
    try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());}catch(e){}
    let len=0;try{const pl=YT_MUS.player.getPlaylist&&YT_MUS.player.getPlaylist();if(Array.isArray(pl))len=pl.length;}catch(e){}
    if(k==='shia'&&newBattle&&len>1){try{YT_MUS.player.nextVideo();}catch(e){}}
    else if(!YT_MUS.playing){try{YT_MUS.player.playVideo();}catch(e){}}
  }else{
    ytSyncAudio();}
  ytUI();}

function ytStop(){
  const had=YT_MUS.want||YT_MUS.on||!!YT_MUS.el;
  YT_MUS.tok++;YT_MUS.want=false;YT_MUS.on=false;YT_MUS.playing=false;YT_MUS.held=false;YT_MUS.needTap=false;
  YT_MUS.expanded=false;YT_MUS.calm=false;YT_MUS.lastG=null;YT_MUS.st='idle';
  clearTimeout(YT_MUS.endT);clearTimeout(YT_MUS.duckT);clearTimeout(YT_MUS.swellT);YT_MUS.duck=1;YT_MUS.swell=1;
  if(YT_MUS.player){try{YT_MUS.player.mute();YT_MUS.player.pauseVideo();}catch(e){}}
  if(had)ytUI();}

function ytOnQuit(){
  if(YT_MUS.want&&YT_MUS.kind==='gen'&&YT_MUS.loadedKind==='gen'){
    YT_MUS.calm=true;YT_MUS.lastG=null;YT_MUS.held=false;ytSyncAudio();ytUI();return;}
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
  if(!YT_MUS.want||!YT_MUS.ready||!YT_MUS.player)return;
  YT_MUS.userPaused=false;YT_MUS.needTap=false;
  try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.nextVideo();}catch(e){}
  ytUI();}

function ytPrev(){
  if(!YT_MUS.want||!YT_MUS.ready||!YT_MUS.player)return;
  YT_MUS.userPaused=false;YT_MUS.needTap=false;
  try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.previousVideo();}catch(e){}
  ytUI();}

function ytTogglePlay(){
  if(!YT_MUS.want)return;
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
    if(YT_MUS.player&&YT_MUS.loadedKind!==(YT_MUS.kind||'gen'))ytApplyTarget();
    else if(!YT_MUS.ready){if(typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0)ytLoadApi();}
    else{try{YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.playVideo();}catch(e){}}
    ytUI();}}

function ytToggleVideo(){
  if(!YT_MUS.want)return;
  YT_MUS.expanded=!YT_MUS.expanded;ytUI();}

function ytTick(){
  try{
    if(!YT_MUS.want)return;
    if(!YT_MUS.calm&&(typeof G==='undefined'||!G||G.over||(typeof onMenu==='function'&&onMenu()))){
      if(YT_MUS.kind==='shia'||(typeof G!=='undefined'&&G&&G.over)){ytStop();return;}
      YT_MUS.calm=true;YT_MUS.lastG=null;ytUI();}
    if(!YT_MUS.ready){
      if(YT_MUS.player){
        YT_MUS.pticks++;
        if(YT_MUS.pticks>=12&&YT_MUS.pt0&&performance.now()-YT_MUS.pt0>15000){
          YT_MUS.failKind[YT_MUS.kind||'gen']=performance.now();ytFallback('player timeout');}
        return;}
      if(window.YT&&window.YT.Player){YT_MUS.api='ready';ytEnsurePlayer();return;}
      if(YT_MUS.api==='loading'){YT_MUS.lticks++;if(YT_MUS.lticks>=8&&performance.now()-YT_MUS.t0>15000){
        YT_MUS.api='fail';YT_MUS.failAt=performance.now();ytFallback('load timeout');}}
      return;}
    const paused=typeof audioHeld==='function'&&audioHeld();
    if(paused){if(!YT_MUS.held){YT_MUS.held=true;ytSyncAudio();}return;}
    if(YT_MUS.held){
      if(YT_MUS.calm&&typeof onMenu==='function'&&!onMenu())return;
      YT_MUS.held=false;ytSyncAudio();}
    if(!YT_MUS.playing&&!YT_MUS.userPaused&&typeof AU!=='undefined'&&AU.musicOn&&typeof SET!=='undefined'&&SET.mus>0&&YT_MUS.readyAt&&performance.now()-YT_MUS.readyAt>2500){
      let ps=-1;try{ps=YT_MUS.player&&YT_MUS.player.getPlayerState?YT_MUS.player.getPlayerState():-1;}catch(e){}
      if((ps===-1||ps===5||ps===2)&&!YT_MUS.needTap){YT_MUS.needTap=true;ytUI();}}
  }catch(e){}}
setInterval(ytTick,250);

for(const ev of ['pointerup','touchend','click','keydown']){
  window.addEventListener(ev,()=>{
    try{
      if(!YT_MUS.want||!YT_MUS.ready||!YT_MUS.player||YT_MUS.playing||YT_MUS.userPaused)return;
      if(typeof audioHeld==='function'&&audioHeld())return;
      if(typeof AU==='undefined'||!AU.musicOn||typeof SET==='undefined'||!(SET.mus>0))return;
      if(YT_MUS.loadedKind!==(YT_MUS.kind||'gen')){ytApplyTarget();return;}
      try{if(YT_MUS.player.getPlayerState&&YT_MUS.player.getPlayerState()===3)return;}catch(e){}
      const now=performance.now();if(now-YT_MUS.nudgeAt<1500)return;YT_MUS.nudgeAt=now;
      YT_MUS.player.unMute();YT_MUS.player.setVolume(ytTargetVol());YT_MUS.player.playVideo();
    }catch(e){}
  },{capture:true,passive:true});}

function ytEnsureUI(){
  if(YT_MUS.el&&YT_MUS.wrap)return;
  if(typeof document==='undefined'||!document.body)return;
  if(!document.getElementById('ytMusCss')){
    const st=document.createElement('style');st.id='ytMusCss';
    st.textContent='#ytMus{position:fixed;top:6px;right:10px;z-index:55;display:flex;align-items:center;gap:4px;padding:3px 7px;background:rgba(8,12,10,.82);border:1px solid rgba(242,203,92,.36);border-radius:8px;font:600 12.5px/1.2 system-ui,sans-serif;color:#f4e9c2;text-shadow:0 1px 2px #000;max-width:min(280px,calc(100vw - 40px));box-shadow:0 2px 10px rgba(0,0,0,.45)}#ytMus[hidden]{display:none}#ytMus button{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border-radius:5px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#f4e9c2;cursor:pointer;flex:none}#ytMus button:hover{background:rgba(242,203,92,.22);border-color:rgba(242,203,92,.55)}#ytMus button.on{background:rgba(242,203,92,.28);border-color:#f2cb5c;color:#fff}#ytMus #ytTit{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;max-width:148px;padding:0 3px;color:#e7dfc0}#ytWrap{position:fixed;top:40px;right:10px;width:200px;height:200px;opacity:.01;pointer-events:none;z-index:1;overflow:hidden;border-radius:6px}#ytWrap iframe{width:100%;height:100%;border:0;display:block}#ytWrap.off{opacity:0;z-index:-1;left:-9999px;right:auto}#ytWrap.open{opacity:1;pointer-events:auto;z-index:57;width:256px;height:144px;background:#000;border:1px solid rgba(242,203,92,.45);box-shadow:0 8px 24px rgba(0,0,0,.7)}body.inMenu #ytMus{top:14px;left:16px;right:auto;bottom:auto;z-index:25}body.inMenu #ytWrap{top:48px;left:16px;right:auto;bottom:auto;z-index:21}body.inMenu #ytWrap.open{top:48px;left:16px;right:auto;bottom:auto;z-index:26}body.phOn #ytMus,body.phOn #ytWrap{visibility:hidden!important;pointer-events:none!important}';
    document.head.appendChild(st);}
  const el=document.createElement('div');el.id='ytMus';el.hidden=true;
  el.innerHTML='<button id="ytPrev" type="button" title="Previous track" aria-label="Previous track"><svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M3 3h2v10H3zm3.5 5L14 3v10z"/></svg></button>'+
    '<button id="ytPlay" type="button" title="Play or pause" aria-label="Play or pause"></button>'+
    '<button id="ytNext" type="button" title="Next track" aria-label="Next track"><svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M11 3h2v10h-2zM2 3l7.5 5L2 13z"/></svg></button>'+
    '<span id="ytTit"></span>'+
    '<button id="ytVid" type="button" title="Show or hide YouTube player" aria-label="Show or hide YouTube player"><svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.5" y="3" width="13" height="10" rx="1.8"/><polygon points="6.5,5.5 11,8 6.5,10.5" fill="currentColor" stroke="none"/></svg></button>';
  for(const b of el.querySelectorAll('button')){
    b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.addEventListener('mousedown',e=>e.stopPropagation());}
  el.querySelector('#ytPrev').onclick=e=>{e.stopPropagation();ytPrev();};
  el.querySelector('#ytPlay').onclick=e=>{e.stopPropagation();ytTogglePlay();};
  el.querySelector('#ytNext').onclick=e=>{e.stopPropagation();ytNext();};
  el.querySelector('#ytVid').onclick=e=>{e.stopPropagation();ytToggleVideo();};
  document.body.appendChild(el);YT_MUS.el=el;
  const wrap=document.createElement('div');wrap.id='ytWrap';wrap.className='off';
  document.body.appendChild(wrap);YT_MUS.wrap=wrap;}

function ytUI(){
  const show=!!YT_MUS.want;
  if(!YT_MUS.el){if(!show){ytSetUI();return;}ytEnsureUI();}
  YT_MUS.el.hidden=!show;
  if(YT_MUS.wrap){
    YT_MUS.wrap.classList.toggle('off',!show);
    YT_MUS.wrap.classList.toggle('open',!!(show&&YT_MUS.expanded));}
  if(show){
    const pb=YT_MUS.el.querySelector('#ytPlay');
    if(pb)pb.innerHTML=YT_MUS.playing
      ?'<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 3h3v10H4zm5 0h3v10H9z"/></svg>'
      :'<svg viewBox="0 0 16 16" width="13" height="13" fill="currentColor"><path d="M4 2.5L13 8l-9 5.5z"/></svg>';
    const vb=YT_MUS.el.querySelector('#ytVid');if(vb)vb.classList.toggle('on',!!YT_MUS.expanded);
    const tit=YT_MUS.el.querySelector('#ytTit');
    if(tit){
      const P=YT_PLAYLISTS[YT_MUS.kind||'gen'];
      const txt=YT_MUS.needTap?'Tap ▶ for music':YT_MUS.title||(YT_MUS.api==='loading'||!YT_MUS.ready?'Loading '+P.label+'…':P.label);
      tit.textContent=txt;tit.title=txt;}}
  ytSetUI();}

function ytSetUI(){
  const seg=typeof $==='function'&&$('sYtMus');
  if(seg)for(const b of seg.querySelectorAll('button'))b.classList.toggle('on',+b.dataset.v===(ytEnabled()?1:0));
  const nx=typeof $==='function'&&$('ytSetNext');
  if(nx)nx.disabled=!(YT_MUS.want&&YT_MUS.ready);
  const st=typeof $==='function'&&$('ytMusSt');
  if(st){
    const P=YT_PLAYLISTS[YT_MUS.kind||'gen'];
    const facs=Object.keys(SHIA_YT_FAC).map(k=>(typeof FACTIONS!=='undefined'&&FACTIONS[k])?FACTIONS[k].name:k).join(', ');
    st.textContent=!ytEnabled()?'Off — built-in score plays everywhere'
      :YT_MUS.want?(YT_MUS.playing&&YT_MUS.title?'Playing ('+P.label+'): '+YT_MUS.title:P.label+' ('+YT_MUS.st+')')
      :/^fallback/.test(YT_MUS.st||'')?(P.label+': '+YT_MUS.st+' · Built-in score playing')
      :'Menus & other factions: Main soundtrack · '+facs+': Shia playlist';}}

(function ytSettingsUI(){
  try{
    const myN=typeof $==='function'&&$('myN');if(!myN||document.getElementById('ytMusRow'))return;
    const w=document.createElement('div');w.id='ytMusRow';
    w.innerHTML='<div class="label">YouTube music playlists</div>'+
      '<div class="seg" id="sYtMus"><button type="button" data-v="1">On</button><button type="button" data-v="0">Off</button></div>'+
      '<div class="myrow" style="margin-top:6px"><button type="button" id="ytSetNext" class="btn2">Next track</button>'+
      '<a id="ytOpenGen" class="btn2" href="'+YT_PLAYLISTS.gen.url+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Main playlist</a>'+
      '<a id="ytOpenShia" class="btn2" href="'+YT_PLAYLISTS.shia.url+'" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Shia playlist</a></div>'+
      '<div class="sv" id="ytMusSt" style="margin:4px 0 6px;opacity:.8"></div>';
    myN.insertAdjacentElement('afterend',w);
    const seg=document.getElementById('sYtMus');
    if(seg)for(const b of seg.querySelectorAll('button')){
      b.onclick=()=>{
        const on=+b.dataset.v;
        SET.ytMus=on;SET.shiaYt=on;if(typeof saveSet==='function')saveSet();
        if(on){if(YT_MUS.api==='fail')YT_MUS.api='idle';YT_MUS.failKind={};}
        ytSetUI();
        if(typeof G!=='undefined'&&G&&!G.over&&G.teams&&G.teams[ME]){
          if(typeof initAudio==='function')initAudio();
          if(typeof startMusic==='function')startMusic(G.teams[ME].fac);
        }else if(typeof onMenu==='function'&&onMenu()){
          if(typeof initAudio==='function')initAudio();
          if(on){if(typeof menuMusic==='function')menuMusic();}
          else{ytStop();if(typeof stGo==='function'&&typeof myMode==='function'&&myMode()!=='mine')stGo((typeof setup!=='undefined'&&setup.p)||'US',true);}}};}
    const nx=document.getElementById('ytSetNext');if(nx)nx.onclick=()=>ytNext();
    ytSetUI();
  }catch(e){}})();

if(typeof myUI==='function'){
  const _myUI0=myUI;
  myUI=function(){const r=_myUI0.apply(this,arguments);try{ytSetUI();}catch(e){}return r;};}
if(typeof sndStatus==='function'){
  const _snd0=sndStatus;
  sndStatus=function(){const s=_snd0.apply(this,arguments);return(YT_MUS.want||YT_MUS.st!=='idle')?s+' · YouTube ('+(YT_PLAYLISTS[YT_MUS.kind||'gen'].label)+'): '+YT_MUS.st:s;};}

/* ================= MOBILE UX REFACTOR & DEVICE-AWARE INTERACTIVE TUTORIAL =================
   View/UI only — zero simulation state, zero lockstep changes, desktop layout & controls preserved untouched.
   1. Smooth 60/120Hz feel: monotonic rAF delta-time zoom hold (mobRafTick), instant touch pointerdown feedback
      (zero 300ms click delay), 100dvh viewport lock, overscroll-behavior:none, touch-action:none, user-select:none.
   2. Thumb-friendly controls (#tpad & #tpadZoom): lower-third, touch-only, >=44x44px, subtle tap pulse.
   3. Clean mobile UI: decluttered corner HUD pills, env(safe-area-inset-*) everywhere, zero horizontal scroll,
      resilient resize/orientation handling without resetting G or camera state.
   4. Device-aware interactive tutorial: auto-detects touch/mobile (#tguide, 3 steps) vs desktop (#dtut, 4 steps),
      pauses single-player battle while open, remembers completion in localStorage, live glowing control spotlight,
      replayable anytime via HUD ?, menu ☰, Pause "How to Play", and Main Menu "? How to Play". */
(function(){
'use strict';

const LS_MOB_OLD='ww3_touchGuide',LS_MOB='ww3_tut_mobile_v1',LS_DESK='ww3_tut_desktop_v1';
const MOB={zoomDir:0,init:false,pnlPtr:null};
const DTUT={open:false,mode:'',i:0,didPause:false,fromPause:false,spotEl:null,spotSel:'',autoDeskDone:false,mobAutoDone:false};

function lsGet(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function lsSet(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function elId(id){return document.getElementById(id);}
function isSmallScreen(){try{return matchMedia('(max-width:760px),(max-height:520px)').matches;}catch(e){return innerWidth<=760||innerHeight<=520;}}

function mobIsTouchDevice(){
  try{
    if(typeof TOUCHUI!=='undefined'&&TOUCHUI)return true;
    if(typeof TC!=='undefined'&&TC.touch)return true;
    if(matchMedia('(hover:none) and (pointer:coarse)').matches)return true;
    if(matchMedia('(pointer:coarse)').matches&&(navigator.maxTouchPoints||0)>0)return true;
  }catch(e){}
  return false;
}

function mobPulseBtn(el){
  if(!el||!el.classList)return;
  el.classList.remove('mob-tap');
  void el.offsetWidth;
  el.classList.add('mob-tap');
  clearTimeout(el._mobTapT);
  el._mobTapT=setTimeout(()=>{el.classList.remove('mob-tap');},180);
  try{if(mobIsTouchDevice()&&navigator.vibrate)navigator.vibrate(8);}catch(e){}
}

function mobFastTap(el,fn){
  if(!el||el._mobBound)return;
  el._mobBound=1;
  el.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'||el.disabled)return;
    e.preventDefault();
    e.stopPropagation();
    el._mft=performance.now();
    el._mftActive=1;
    mobPulseBtn(el);
    fn(e);
  });
  el.addEventListener('touchend',e=>{
    if(el._mftActive){el._mftActive=0;e.preventDefault();}
  },{passive:false});
  el.addEventListener('click',e=>{
    if(el.disabled||e.pointerType==='touch'||(el._mft&&performance.now()-el._mft<1500))return;
    mobPulseBtn(el);
    fn(e);
  });
}

function mobCss(){
  if(elId('mobRefactorCss'))return;
  const st=document.createElement('style');
  st.id='mobRefactorCss';
  st.textContent=`
/* ---- Global viewport lock & touch polish ---- */
html,body{height:100%;height:100dvh;max-width:100vw;overflow:hidden;overscroll-behavior:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}
#app{width:100%;height:100%;height:100dvh;max-width:100vw;overflow:hidden;overscroll-behavior:none}
#stage,#cv,#hud,#mm{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.ms,#setBody,#hudFeed,#mpl .mfr,#panel,#info,#kbWin .kbbody{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}

/* Subtle press pulse feedback */
@keyframes mobTapPulse{0%{transform:scale(.92);opacity:.82}60%{transform:scale(1.03);opacity:1}100%{transform:scale(1);opacity:1}}
button.mob-tap,.tpad-btn.mob-tap,#tstrip button.mob-tap{animation:mobTapPulse .18s ease-out}
body.touchui button:active:not(:disabled){transform:scale(.94);opacity:.88}

/* ---- Lower-third thumb quick pad & zoom (touch devices ONLY) ---- */
#tpad,#tpadZoom{position:fixed;z-index:8;display:flex;gap:8px;pointer-events:none;
  bottom:calc(var(--barh,220px) + 10px);transition:opacity .14s ease,transform .14s ease}
#tpad{left:max(8px,env(safe-area-inset-left,0px));align-items:center}
#tpadZoom{right:max(8px,env(safe-area-inset-right,0px));flex-direction:column;align-items:center}
#tpad button,#tpadZoom button{pointer-events:auto;touch-action:manipulation;user-select:none;-webkit-user-select:none;
  -webkit-tap-highlight-color:transparent;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
  background:rgba(14,21,24,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
  border:1px solid rgba(195,216,210,.30);border-radius:11px;color:#edf5f0;cursor:pointer;
  box-shadow:0 4px 14px rgba(0,0,0,.48),inset 0 1px 0 rgba(255,255,255,.10);
  font:700 10px/1 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.03em;padding:0}
#tpad button{width:48px;height:46px;min-width:44px;min-height:44px}
#tpad button i{font-style:normal;font-size:17px;line-height:1;color:#d6eee0}
#tpad button.on{background:rgba(70,56,16,.90);border-color:#f2cb5c;color:#fff0b0;
  box-shadow:0 0 14px rgba(242,203,92,.48),inset 0 1px 0 rgba(255,255,255,.22)}
#tpad button.on i{color:#ffe28a}
#tpadZoom button{width:46px;height:46px;min-width:44px;min-height:44px;font:700 24px/1 system-ui,sans-serif;color:#eef6f2}
#tpadZoom button.held{background:rgba(38,68,52,.92);border-color:#7be08f;color:#c9ffda}

body:not(.touchui) #tpad,body:not(.touchui) #tpadZoom,
body.inMenu #tpad,body.inMenu #tpadZoom,
body.ovOpen #tpad,body.ovOpen #tpadZoom,
body.kcOn #tpad,body.kcOn #tpadZoom,
body.tstripOn #tpad,body.tconfOn #tpad,body.tconfOn #tpadZoom{display:none!important}
@media (max-width:560px),(max-width:760px) and (min-height:521px){
  body.tstripOn #tpadZoom{bottom:calc(var(--barh,220px) + 112px)}
}
@media (max-height:520px) and (min-width:561px){
  body.tstripOn #tpadZoom{display:none!important}
  #tpadZoom{flex-direction:row}
}

/* ---- Main Menu "How to Play" button (outside #mxmenu, no .mxi class) ---- */
#mxHowTo{position:absolute;left:28px;bottom:14px;z-index:5;display:inline-flex;align-items:center;justify-content:center;gap:6px;
  min-height:36px;padding:6px 14px;border-radius:999px;border:1px solid rgba(95,184,201,.48);
  background:rgba(12,22,28,.82);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
  color:#d9edf2;font:600 13px/1 var(--display,system-ui);letter-spacing:.08em;text-transform:uppercase;cursor:pointer;
  box-shadow:0 4px 14px rgba(0,0,0,.45);transition:border-color .14s,color .14s,background .14s}
#mxHowTo:hover,#mxHowTo:focus-visible{border-color:#f2cb5c;color:#f2cb5c;background:rgba(36,30,12,.88);outline:0}
#mxHowTo b{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:50%;
  background:rgba(242,203,92,.2);border:1px solid rgba(242,203,92,.65);color:#f2cb5c;font:800 12px/1 system-ui,sans-serif}

/* ---- Mobile Menu, Lobby & Overlays: full-width fit, safe areas, 44x44px buttons ---- */
@media (max-width:760px),(max-height:520px){
  #menu.m3,body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen){--mxw:100vw}
  #menu.m3 #mxbody{width:100vw;max-width:100vw;border-left:0!important;box-sizing:border-box}
  #menu.m3 .ms{padding:calc(max(12px,env(safe-area-inset-top,0px)) + 52px) max(16px,env(safe-area-inset-right,0px)) calc(max(16px,env(safe-area-inset-bottom,0px)) + 20px) max(16px,env(safe-area-inset-left,0px));box-sizing:border-box;overflow-x:hidden}
  #menu.m3 #ms-title{padding-top:max(20px,env(safe-area-inset-top,0px));padding-bottom:calc(max(18px,env(safe-area-inset-bottom,0px)) + 56px);justify-content:center}
  #menu.m3 #mxlogo{font-size:clamp(42px,11.5vw,68px)!important}
  #menu.m3 .mxi,#menu.m3 .mxgo,#menu.m3 .mxlink,#menu.m3 .mxplus{min-height:44px!important}
  #menu.m3 .mxfoot{margin:12px -16px 0;padding:12px max(16px,env(safe-area-inset-right,0px)) max(14px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
  #menu.m3 #mxtop .mxback{top:max(10px,env(safe-area-inset-top,0px));left:max(12px,env(safe-area-inset-left,0px));bottom:auto;z-index:6;
    min-height:44px;min-width:44px;padding:8px 16px;font-size:15px}
  #menu.m3 #mxcrumb{width:100vw;padding:calc(max(12px,env(safe-area-inset-top,0px)) + 52px) max(16px,env(safe-area-inset-right,0px)) 8px max(16px,env(safe-area-inset-left,0px))}
  #mxHowTo{left:max(16px,env(safe-area-inset-left,0px));bottom:max(12px,env(safe-area-inset-bottom,0px));min-height:44px;min-width:44px;padding:8px 16px;font-size:13.5px}
  #mxver{right:max(16px,env(safe-area-inset-right,0px));bottom:max(22px,calc(env(safe-area-inset-bottom,0px) + 12px))}
  #mpl{padding:max(6px,env(safe-area-inset-top,0px)) max(6px,env(safe-area-inset-right,0px)) max(6px,env(safe-area-inset-bottom,0px)) max(6px,env(safe-area-inset-left,0px))!important}
  #mpl .mfr{max-width:100vw;max-height:calc(100dvh - 12px);overflow-x:hidden}
  #mpl button,#mpl .mbtn,#mpl .mchip,.overlay button:not(.mxback){min-height:44px;min-width:44px}
  body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen):not([hidden]){
    width:100vw!important;max-width:100vw!important;
    padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(18px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))!important}
  .overlay{padding-top:max(14px,env(safe-area-inset-top,0px));padding-bottom:max(14px,env(safe-area-inset-bottom,0px));
    padding-left:max(12px,env(safe-area-inset-left,0px));padding-right:max(12px,env(safe-area-inset-right,0px))}
  #pauseOv .card,#quitOv .card,#end .card{max-width:min(540px,calc(100vw - 24px));box-sizing:border-box}
  #pauseOv .row button,#pauseOv.ukP .ukMenu button,#quitOv .row button,#end .esCard>.row>:is(button,a){min-height:44px!important;min-width:44px!important}
  #panel.grid:has(.zhEmpty:not([hidden])){display:flex!important;align-items:center!important;justify-content:center!important;overflow:hidden!important}
  #panel .zhEmpty{white-space:normal!important;overflow-wrap:break-word!important;width:100%!important;
    max-width:calc(100vw - 20px)!important;font-size:12px!important;line-height:1.35!important;
    padding:8px 10px!important;text-align:center!important;box-sizing:border-box!important}
  #menu.m3 #ms-t-range #pickP .fac{min-height:44px!important;height:auto!important;padding:6px 10px!important}

  /* ---- Decluttered Corner Battle HUD on Small Screens ---- */
  #hudBar{left:max(8px,env(safe-area-inset-left,0px))!important;right:max(8px,env(safe-area-inset-right,0px))!important;
    top:max(8px,env(safe-area-inset-top,0px))!important;transform:none!important;max-width:none!important;
    background:transparent!important;border:0!important;box-shadow:none!important;
    backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
    padding:0!important;gap:8px!important;justify-content:space-between!important;pointer-events:none!important}
  #hudBar #hudM{pointer-events:auto!important;height:44px!important;min-height:44px!important;box-sizing:border-box!important;display:inline-flex;align-items:center;
    padding:4px 12px!important;border-radius:10px!important;font:700 13.5px/1 var(--mono,monospace)!important;
    background:rgba(10,16,19,.76)!important;border:1px solid rgba(195,212,224,.22)!important;
    backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.42)}
  #hudBar #hudAl{margin-left:auto!important;pointer-events:auto!important;min-width:44px!important;min-height:44px!important;
    height:44px!important;padding:0 11px!important;border-radius:10px!important;font-size:13px!important;
    background:rgba(10,16,19,.78)!important;border:1px solid rgba(195,212,224,.24)!important;
    backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.42)}
  #hudBar #hudHelp{pointer-events:auto!important;min-width:44px!important;min-height:44px!important;
    width:44px!important;height:44px!important;padding:0!important;border-radius:10px!important;
    background:rgba(10,16,19,.78)!important;border:1px solid rgba(232,194,82,.44)!important;
    backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 4px 14px rgba(0,0,0,.42)}
  #hudBar #hudLy,#hudBar #hudWx,#news,#radPort,#fuiCompass,#fuiTicker,#fuiRadar,
  #zhStar,#zhTop,#zhIdleDz,#zhPow,#cqBn,#asymToggleBtn,#asymBar,#fuiMomWrap,#t10Bar{display:none!important}
  #hudFeed{left:max(8px,env(safe-area-inset-left,0px))!important;right:max(8px,env(safe-area-inset-right,0px))!important;
    transform:none!important;width:auto!important;max-height:42dvh!important}
  #log{top:calc(max(8px,env(safe-area-inset-top,0px)) + 52px)!important;left:max(8px,env(safe-area-inset-left,0px))!important;
    max-width:min(58vw,250px)!important;font-size:11px!important}
  #log>:nth-child(n+3){display:none!important}
  #qpow{top:calc(max(8px,env(safe-area-inset-top,0px)) + 54px)!important;left:max(8px,env(safe-area-inset-left,0px))!important;gap:8px!important}
  #qpow .qcol{gap:8px!important}
  #qpow .qcol button,#qpStrike{width:46px!important;height:46px!important;min-width:44px!important;min-height:44px!important}
  #mode{top:calc(max(8px,env(safe-area-inset-top,0px)) + 52px)!important;z-index:20!important}
  #mode .mcx{min-width:44px!important;min-height:44px!important;padding:0 12px!important;border-radius:6px}
  #amenu{gap:4px!important;padding:6px!important;border-radius:10px!important}
  #amenu button{min-height:44px!important;min-width:168px;padding:8px 14px!important;border-radius:7px!important}
}
@media (max-height:520px) and (min-width:561px){
  #menu.m3,body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen){--mxw:min(100vw,480px)}
  #menu.m3 #mxbody{width:var(--mxw);max-width:100vw;border-left:1px solid rgba(95,184,201,.35)!important}
}

/* ---- 44x44px Mobile Command Bar & Touch Strip ---- */
@media (max-width:560px),(max-width:760px) and (min-height:521px){
  #side{height:clamp(236px,33dvh,290px)!important;
    grid-template-columns:44px 66px minmax(0,1fr) 44px 44px!important;
    grid-template-rows:44px minmax(0,1fr) 44px minmax(92px,auto)!important;
    grid-template-areas:"grip tabs tabs pz mn" "mm mm info info info" "mm mm sq sq sq" "pan pan pan pan pan"!important;
    gap:5px 4px!important;
    padding:6px max(6px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(6px,env(safe-area-inset-left,0px))!important}
  #side #credits,#side #facname{display:none!important}
  #side .tabs{height:44px!important;margin:0!important;gap:2px!important;display:flex!important}
  #side .tabs button{flex:1 1 0!important;min-width:44px!important;min-height:44px!important;height:44px!important;padding:0 4px!important;font-size:12px!important}
  #barGrip,#aPause,#aMenu,#mmBtn{width:44px!important;min-width:44px!important;height:44px!important;min-height:44px!important}
  #aMenu{margin-left:0!important}
  #side .sqbar button{min-width:44px!important;min-height:44px!important}
  #panel.grid{grid-template-rows:repeat(2,minmax(44px,1fr))!important;gap:4px!important}
  #panel .btn{min-height:44px!important;min-width:44px!important}
  #supbtn{min-height:44px!important;min-width:44px!important}
  #side.min{height:auto!important;
    grid-template-columns:44px 44px minmax(0,1fr) 44px 44px!important;
    grid-template-rows:44px!important;
    grid-template-areas:"grip mmb tabs pz mn"!important;
    gap:4px 2px!important;padding:6px max(4px,env(safe-area-inset-right,0px)) max(6px,env(safe-area-inset-bottom,0px)) max(4px,env(safe-area-inset-left,0px))!important}
  #side.min #mmBtn{margin-left:0!important}
  #side.min .tabs{margin:0!important}
  #side.min .tabs button{min-width:44px!important;min-height:44px!important;font-size:11.5px!important}
  /* Two-row thumb-friendly command strip */
  #tstrip{left:max(8px,env(safe-area-inset-left,0px))!important;right:max(8px,env(safe-area-inset-right,0px))!important;
    bottom:calc(var(--barh,240px) + 8px)!important;gap:6px!important}
  #tstrip.cmd{display:grid!important;grid-template-columns:repeat(4,minmax(44px,1fr))!important;gap:6px!important}
  #tstrip button{min-width:44px!important;min-height:44px!important;max-width:none!important;border-radius:9px!important;
    padding:4px 2px!important;background:rgba(16,24,22,.92)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);
    font:700 10.5px/1.1 var(--display,system-ui)!important;border-color:rgba(145,175,160,.36)!important}
  #tstrip.conf{display:flex!important;justify-content:center!important;gap:10px!important}
  #tstrip.conf button{flex:0 1 132px!important;min-height:46px!important;font-size:13px!important}
}
@media (max-height:520px) and (min-width:561px){
  #side{--bh:144px;padding:4px max(6px,env(safe-area-inset-right,0px)) max(6px,env(safe-area-inset-bottom,0px)) max(6px,env(safe-area-inset-left,0px))!important}
  #side #credits,#side #facname{display:none!important}
  .cardhd,.tabs,.tabs button,.hdr button,#barGrip,#aPause,#aMenu,#mmBtn,.sqbar button,#supbtn{min-height:44px!important;height:44px!important}
  #barGrip,#aPause,#aMenu,#mmBtn,.tabs button,.sqbar button{min-width:44px!important}
  #panel.grid{grid-template-rows:repeat(2,minmax(44px,1fr))!important}
  #panel .btn{min-height:44px!important;min-width:44px!important}
  #tstrip{left:max(8px,env(safe-area-inset-left,0px))!important;right:max(8px,env(safe-area-inset-right,0px))!important;
    bottom:calc(var(--barh,144px) + 6px)!important;gap:6px!important}
  #tstrip button{min-width:44px!important;min-height:44px!important;border-radius:9px!important;
    background:rgba(16,24,22,.92)!important;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
  #tstrip.conf{justify-content:center!important;gap:10px!important}
  #tstrip.conf button{flex:0 1 132px!important;min-height:46px!important}
}
body.touchui #hint{display:none!important}

/* ---- Interactive Device-Aware Tutorial (Mobile #tguide + Desktop #dtut + Spotlight) ---- */
#dtutSpot{position:fixed;z-index:120;pointer-events:none;border:2.5px solid #f2cb5c;border-radius:12px;
  box-shadow:0 0 0 3px rgba(0,0,0,.38),0 0 22px 4px rgba(242,203,92,.62),inset 0 0 12px rgba(242,203,92,.22);
  animation:dtSpotPulse 1.35s ease-in-out infinite;transition:left .2s ease,top .2s ease,width .2s ease,height .2s ease}
#dtutSpot[hidden]{display:none!important}
#dtutSpot::after{content:attr(data-lbl);position:absolute;left:50%;bottom:calc(100% + 7px);transform:translateX(-50%);
  white-space:nowrap;padding:3px 9px;border-radius:999px;background:#f2cb5c;color:#141005;
  font:800 10.5px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:0 3px 10px rgba(0,0,0,.55)}
#dtutSpot.below::after{bottom:auto;top:calc(100% + 7px)}
@keyframes dtSpotPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.045);opacity:.8}}

/* Shared tutorial card polish */
.dt-dots{display:flex;align-items:center;gap:6px;margin-right:auto}
.dt-dots i{display:block;width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.22);transition:width .16s,background .16s}
.dt-dots i.on{width:20px;border-radius:999px;background:#f2cb5c}

/* Mobile tutorial (#tguide) */
#tguide{position:fixed!important;inset:0!important;z-index:130!important;display:flex!important;align-items:flex-start!important;justify-content:center!important;
  padding:calc(max(12px,env(safe-area-inset-top,0px)) + 48px) max(12px,env(safe-area-inset-right,0px)) max(12px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))!important;
  background:rgba(5,9,11,.38)!important;pointer-events:auto!important;box-sizing:border-box}
#tguide[hidden]{display:none!important}
#tguide .tgc{pointer-events:auto!important;width:min(380px,100%)!important;max-height:calc(100dvh - 80px);overflow-y:auto;
  border-radius:14px!important;background:linear-gradient(180deg,rgba(18,26,30,.96),rgba(10,15,18,.97))!important;
  backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);
  border:1px solid rgba(95,184,201,.36)!important;border-top:2px solid #f2cb5c!important;
  box-shadow:0 18px 46px rgba(0,0,0,.68),inset 0 1px 0 rgba(255,255,255,.08)!important;padding:16px 18px 14px!important}
#tguide .tghd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
#tguide .tgn{font:700 11.5px/1 var(--mono,monospace)!important;letter-spacing:.1em;color:#f2cb5c!important;
  padding:4px 9px;border-radius:999px;background:rgba(242,203,92,.14);border:1px solid rgba(242,203,92,.36)}
#tguide .tg-badge{font:700 10.5px/1 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;color:#8fc3cf}
#tguide .tg-anim{height:68px;display:flex;align-items:center;justify-content:center;margin:4px 0 10px;
  border-radius:10px;background:rgba(7,12,15,.65);border:1px solid rgba(255,255,255,.07);overflow:hidden}
#tguide b{font:700 20px/1.15 var(--display,system-ui)!important;letter-spacing:.04em;color:#f6f4ea;margin:0 0 6px!important;display:block}
#tguide p{font:400 13.5px/1.45 system-ui,-apple-system,sans-serif!important;color:#cdd9d6!important;margin:0 0 12px!important}
#tguide .tgb{display:flex!important;align-items:center!important;gap:10px!important;justify-content:flex-end!important;
  padding-top:10px;border-top:1px solid rgba(255,255,255,.08)}
#tguide .tgb button{min-width:86px!important;min-height:44px!important;padding:0 16px!important;border-radius:9px!important;
  font:700 14px/1 var(--display,system-ui)!important;letter-spacing:.06em;text-transform:uppercase;touch-action:manipulation}
#tguide .tgs{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.2)!important;color:#cbd6d2!important}
#tguide .tgx{background:rgba(242,203,92,.2)!important;border:1px solid rgba(242,203,92,.7)!important;color:#ffe694!important}
@media (max-height:520px){
  #tguide{align-items:center!important;padding:max(8px,env(safe-area-inset-top,0px)) max(12px,env(safe-area-inset-right,0px)) max(8px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px))!important}
  #tguide .tgc{padding:12px 16px 10px!important;width:min(480px,100%)!important}
  #tguide .tg-anim{height:50px;margin:2px 0 6px}
  #tguide p{margin:0 0 8px!important;font-size:13px!important}
}

/* Mobile SVG animated cues */
.tga{width:100%;height:100%;display:block}
.tga-hand{animation:tgaSwipe 2s ease-in-out infinite}
@keyframes tgaSwipe{0%{transform:translateX(-28px)}50%{transform:translateX(28px)}100%{transform:translateX(-28px)}}
.tga-pinL{animation:tgaPL 2s ease-in-out infinite}
.tga-pinR{animation:tgaPR 2s ease-in-out infinite}
@keyframes tgaPL{0%,100%{transform:translateX(0)}50%{transform:translateX(-12px)}}
@keyframes tgaPR{0%,100%{transform:translateX(0)}50%{transform:translateX(12px)}}
.tga-ring{transform-origin:center;transform-box:fill-box;animation:tgaRing 1.6s ease-out infinite}
.tga-ring2{transform-origin:center;transform-box:fill-box;animation:tgaRing 1.6s ease-out .55s infinite}
@keyframes tgaRing{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.65);opacity:0}}
.tga-box{animation:tgaBox 2.2s ease-in-out infinite}
@keyframes tgaBox{0%{width:16px;height:12px;opacity:.5}55%,80%{width:96px;height:36px;opacity:1}100%{width:16px;height:12px;opacity:.5}}
.tga-cursor{animation:tgaCur 2.2s ease-in-out infinite}
@keyframes tgaCur{0%{transform:translate(0,0)}55%,80%{transform:translate(80px,24px)}100%{transform:translate(0,0)}}

/* Desktop tutorial (#dtut) */
#dtut{position:fixed;inset:0;z-index:130;display:flex;align-items:center;justify-content:center;
  background:rgba(5,9,11,.42);backdrop-filter:blur(2px);-webkit-backdrop-filter:blur(2px);padding:20px;box-sizing:border-box}
#dtut[hidden]{display:none!important}
#dtut .dtc{width:min(540px,calc(100vw - 40px));box-sizing:border-box;border-radius:14px;
  background:linear-gradient(180deg,rgba(18,26,30,.97),rgba(10,15,18,.98));
  border:1px solid rgba(95,184,201,.38);border-top:2px solid #f2cb5c;
  box-shadow:0 22px 58px rgba(0,0,0,.72),inset 0 1px 0 rgba(255,255,255,.08);
  color:#e4ecea;font:14px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:22px 24px 18px}
#dtut .dthd{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px}
#dtut .dtn{font:700 12px/1 var(--mono,monospace);letter-spacing:.1em;color:#f2cb5c;
  padding:4px 10px;border-radius:999px;background:rgba(242,203,92,.14);border:1px solid rgba(242,203,92,.36)}
#dtut .dt-badge{font:700 11px/1 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#8fc3cf}
#dtut h2{margin:0 0 8px;font:700 24px/1.15 var(--display,system-ui);letter-spacing:.04em;color:#fff7de}
#dtut p{margin:0 0 14px;color:#cbd7d4;font-size:14.5px;line-height:1.5}
#dtut .dt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:0 0 16px}
#dtut .dt-row{display:flex;align-items:center;gap:9px;padding:8px 10px;border-radius:8px;
  background:rgba(255,255,255,.045);border:1px solid rgba(255,255,255,.08);font-size:13px;color:#dfe8e5}
#dtut kbd{display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;padding:0 6px;
  border-radius:5px;border:1px solid rgba(242,203,92,.48);border-bottom-width:2px;
  background:rgba(242,203,92,.10);color:#ffe798;font:700 11.5px/1 var(--mono,monospace);white-space:nowrap;flex:none}
#dtut .dt-obj{margin:0 0 14px;padding:9px 12px;border-radius:8px;border-left:3px solid #68d484;
  background:rgba(104,212,132,.10);color:#d7f6df;font-size:13.5px}
#dtut .dtft{display:flex;align-items:center;gap:10px;padding-top:12px;border-top:1px solid rgba(255,255,255,.09)}
#dtut .dtft button{min-height:44px;min-width:86px;padding:0 18px;border-radius:8px;cursor:pointer;
  font:700 14px/1 var(--display,system-ui);letter-spacing:.08em;text-transform:uppercase;
  background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.2);color:#d6e0dd}
#dtut .dtft button:hover:not(:disabled){border-color:#9fc6d0;color:#fff;background:rgba(255,255,255,.11)}
#dtut .dtft button:disabled{opacity:.36;cursor:default}
#dtut .dtft #dtNext{background:rgba(242,203,92,.22);border-color:rgba(242,203,92,.76);color:#ffe89c}
#dtut .dtft #dtNext:hover{background:rgba(242,203,92,.34);color:#fff}
@media (max-width:600px){#dtut .dt-grid{grid-template-columns:1fr}}
body.ovOpen #dtut,body.ovOpen #dtutSpot{display:none!important}
`;
  document.head.appendChild(st);
}

/* ---------- Mobile quick thumb pad & zoom ---------- */
function mobSelectDozer(){
  if(typeof G==='undefined'||!G||G.over)return;
  const dz=G.ents.filter(e=>!e.isB&&e.team===ME&&!e.dead&&e.kind==='dozer');
  if(!dz.length){const hq=G.ents.find(e=>e.isB&&e.team===ME&&!e.dead&&e.kind==='hq');if(hq)centerOn(hq.x,hq.y);return;}
  const pick=dz.find(d=>!d.buildTarget&&!d.order)||dz[0];
  G.sel=[pick];G.amove=false;G.defm=false;if(typeof TC!=='undefined')TC.boxArm=false;
  centerOn(pick.x,pick.y);
  if(typeof barMin==='function'&&barMin())barMin(false);
  if(typeof showTab==='function')showTab('build');
  if(typeof updateUI==='function')updateUI();
  mobPadSync();
}
function mobCenterBase(){
  if(typeof G==='undefined'||!G||G.over)return;
  const hq=G.ents.find(e=>e.isB&&e.team===ME&&!e.dead&&e.kind==='hq')||G.ents.find(e=>e.isB&&e.team===ME&&!e.dead);
  if(hq)centerOn(hq.x,hq.y);
}
function mobZoomStep(dir){
  if(typeof G==='undefined'||!G||typeof cam==='undefined')return;
  camTarget();
  const zm=typeof zmax==='function'?zmax():3400;
  cam.td=Math.max(180,Math.min(zm,cam.td*(dir<0?.78:1.28)));
}
function mobPadSync(){
  const bx=elId('tpBox');
  if(bx)bx.classList.toggle('on',!!(typeof TC!=='undefined'&&TC.boxArm));
}
function mobBuildPads(){
  if(!elId('tpad')){
    const p=document.createElement('div');
    p.id='tpad';
    p.setAttribute('aria-label','Quick touch controls');
    const mk=(id,ic,tx,ti,fn)=>{
      const b=document.createElement('button');
      b.type='button';b.id=id;b.className='tpad-btn';b.title=ti;b.setAttribute('aria-label',ti);
      b.innerHTML='<i>'+ic+'</i><span>'+tx+'</span>';
      mobFastTap(b,fn);
      p.appendChild(b);
    };
    mk('tpBase','⌂','Base','Jump to base HQ',mobCenterBase);
    mk('tpDozer','⚙','Build','Select Construction Vehicle and open Build tab',mobSelectDozer);
    mk('tpArmy','★','Army','Select whole army',()=>{if(typeof selectArmy==='function')selectArmy();});
    mk('tpBox','▭','Box','Arm one-finger box select',()=>{if(typeof TC==='undefined')return;TC.boxArm=!TC.boxArm;if(TC.boxArm){G.amove=false;G.defm=false;TC.lineArm=false;}mobPadSync();});
    document.body.appendChild(p);
  }
  if(!elId('tpadZoom')){
    const z=document.createElement('div');
    z.id='tpadZoom';
    z.setAttribute('aria-label','Camera zoom controls');
    const mkz=(id,tx,ti,dir)=>{
      const b=document.createElement('button');
      b.type='button';b.id=id;b.textContent=tx;b.title=ti;b.setAttribute('aria-label',ti);
      const start=e=>{
        if(e.pointerType==='touch')e.preventDefault();
        e.stopPropagation();
        if(typeof G==='undefined'||!G||G.over)return;
        MOB.zoomDir=dir;
        b.classList.add('held');
        mobPulseBtn(b);
        mobZoomStep(dir);
      };
      const stop=()=>{
        if(MOB.zoomDir===dir)MOB.zoomDir=0;
        b.classList.remove('held');
      };
      b.addEventListener('pointerdown',start);
      b.addEventListener('pointerup',stop);
      b.addEventListener('pointercancel',stop);
      b.addEventListener('pointerleave',stop);
      z.appendChild(b);
    };
    mkz('tzIn','+','Zoom in',-1);
    mkz('tzOut','−','Zoom out',1);
    document.body.appendChild(z);
  }
}

/* ---------- rAF-locked delta-time tick (zoom hold + live spotlight tracking) ---------- */
window.mobRafTick=function(dt){
  if(MOB.zoomDir&&typeof G!=='undefined'&&G&&!G.over&&typeof cam!=='undefined'){
    camTarget();
    const zm=typeof zmax==='function'?zmax():3400;
    cam.td=Math.max(180,Math.min(zm,cam.td*Math.exp(MOB.zoomDir*Math.min(.1,dt||0)*1.15)));
  }
  if(DTUT.open)dtutLayout();
};

/* ---------- Zero-lag touch bindings & bounce prevention ---------- */
const FAST_SEL='#aPause,#aMenu,#barGrip,#mmBtn,#supbtn,#hudHelp,#hudAl,#hudS,#mode .mcx,.tabs button,#amenu button,#sqAll,.sqbar button';
function mobBindTouchPerf(){
  if(MOB.init)return;
  MOB.init=true;
  // Block iOS rubber-band / Android pull-to-refresh on the game canvas & minimap
  const preventTouch=e=>{if(e.target===elId('cv')||e.target===elId('mm')||e.target===elId('hud')||e.target===elId('stage'))e.preventDefault();};
  for(const id of ['stage','cv','mm']){
    const n=elId(id);if(!n)continue;
    n.addEventListener('touchstart',preventTouch,{passive:false});
    n.addEventListener('touchmove',preventTouch,{passive:false});
  }
  // Instant pointerdown dispatch for fixed non-scrolling battle HUD controls
  let fastActive=0;
  document.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch')return;
    const btn=e.target&&e.target.closest?e.target.closest(FAST_SEL):null;
    if(!btn||btn.disabled)return;
    e.preventDefault();
    e.stopPropagation();
    fastActive=1;
    btn._mft=performance.now();
    mobPulseBtn(btn);
    btn.click();
  });
  document.addEventListener('touchend',e=>{
    if(fastActive){fastActive=0;e.preventDefault();}
  },{passive:false});
  document.addEventListener('click',e=>{
    if(!e.isTrusted)return;
    const btn=e.target&&e.target.closest?e.target.closest(FAST_SEL):null;
    if(btn&&(e.pointerType==='touch'||(btn._mft&&performance.now()-btn._mft<1500))){e.stopPropagation();e.preventDefault();}
  },true);
  // Scroll-safe instant pointerup tap for command-grid buttons in #panel
  const pnl=elId('panel');
  if(pnl){
    pnl.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch')return;
      const btn=e.target&&e.target.closest?e.target.closest('.btn'):null;
      if(!btn||btn.disabled)return;
      MOB.pnlPtr={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),btn};
    });
    pnl.addEventListener('pointerup',e=>{
      const p=MOB.pnlPtr;MOB.pnlPtr=null;
      if(!p||p.id!==e.pointerId||e.pointerType!=='touch')return;
      if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)return;
      if(performance.now()-p.t>420)return;
      if(typeof CTIP!=='undefined'&&CTIP.eat&&performance.now()-CTIP.eat<1000)return;
      if(p.btn.disabled||!p.btn.isConnected)return;
      e.preventDefault();
      p.btn._mft=performance.now();
      mobPulseBtn(p.btn);
      p.btn.click();
    });
    pnl.addEventListener('pointercancel',()=>{MOB.pnlPtr=null;});
  }
}

/* ---------- Resize / Orientation resilience (preserves G, camera, selection) ---------- */
function mobSyncViewport(){
  try{if(typeof cvRectInv==='function')cvRectInv();}catch(e){}
  try{if(typeof barH==='function')barH();}catch(e){}
  try{if(typeof resize==='function')resize();}catch(e){}
  try{if(typeof fitBtnNames==='function')fitBtnNames();}catch(e){}
  try{if(typeof topHudBottom==='function')topHudBottom(true);}catch(e){}
  try{if(typeof tcStrip==='function')tcStrip(true);}catch(e){}
  mobSyncGuideMenuItem();
  if(DTUT.open)dtutLayout();
}
function mobViewportWatch(){
  let t1=0;
  const onOrient=()=>{
    MOB.zoomDir=0;
    try{if(typeof tcAbort==='function')tcAbort();if(typeof TC!=='undefined'){TC.ids.clear();TC.pinch=null;TC.glide=false;}}catch(e){}
    mobSyncViewport();
    requestAnimationFrame(mobSyncViewport);
    clearTimeout(t1);
    t1=setTimeout(mobSyncViewport,180);
  };
  addEventListener('resize',onOrient);
  addEventListener('orientationchange',onOrient);
  try{if(screen&&screen.orientation&&screen.orientation.addEventListener)screen.orientation.addEventListener('change',onOrient);}catch(e){}
  try{if(window.visualViewport&&window.visualViewport.addEventListener)window.visualViewport.addEventListener('resize',onOrient);}catch(e){}
}

/* ---------- Device-Aware Interactive Tutorial ---------- */
const MOB_SVG=[
  '<svg class="tga" viewBox="0 0 220 64" fill="none" aria-hidden="true">'
    +'<line x1="36" y1="32" x2="104" y2="32" stroke="rgba(95,184,201,.4)" stroke-width="2" stroke-dasharray="4 4"/>'
    +'<g class="tga-hand"><circle cx="70" cy="32" r="11" fill="rgba(242,203,92,.25)" stroke="#f2cb5c" stroke-width="2"/><circle cx="70" cy="32" r="4" fill="#ffe694"/></g>'
    +'<g class="tga-pinL"><circle cx="152" cy="32" r="9" fill="rgba(123,224,143,.22)" stroke="#7be08f" stroke-width="2"/></g>'
    +'<g class="tga-pinR"><circle cx="178" cy="32" r="9" fill="rgba(123,224,143,.22)" stroke="#7be08f" stroke-width="2"/></g>'
    +'<text x="70" y="57" text-anchor="middle" fill="#9fb7c1" font-size="9" font-family="system-ui,sans-serif">SWIPE PAN</text>'
    +'<text x="165" y="57" text-anchor="middle" fill="#9fb7c1" font-size="9" font-family="system-ui,sans-serif">PINCH / TILT</text>'
  +'</svg>',
  '<svg class="tga" viewBox="0 0 220 64" fill="none" aria-hidden="true">'
    +'<circle cx="62" cy="30" r="12" stroke="#7be08f" stroke-width="2" class="tga-ring"/>'
    +'<circle cx="62" cy="30" r="5" fill="#7be08f"/>'
    +'<path d="M78 30 L132 30" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-dasharray="4 4"/>'
    +'<circle cx="152" cy="30" r="12" stroke="#ff6a55" stroke-width="2" class="tga-ring2"/>'
    +'<circle cx="152" cy="30" r="5" fill="#ff6a55"/>'
    +'<text x="62" y="56" text-anchor="middle" fill="#9fdba8" font-size="9" font-family="system-ui,sans-serif">TAP SELECT / MOVE</text>'
    +'<text x="152" y="56" text-anchor="middle" fill="#ff9e8e" font-size="9" font-family="system-ui,sans-serif">TAP ATTACK</text>'
  +'</svg>',
  '<svg class="tga" viewBox="0 0 220 64" fill="none" aria-hidden="true">'
    +'<rect x="46" y="12" width="96" height="36" rx="4" fill="rgba(242,203,92,.14)" stroke="#f2cb5c" stroke-width="2" stroke-dasharray="5 3" class="tga-box"/>'
    +'<g class="tga-cursor"><circle cx="46" cy="12" r="7" fill="rgba(242,203,92,.35)" stroke="#ffe694" stroke-width="2"/></g>'
    +'<text x="110" y="58" text-anchor="middle" fill="#ffe694" font-size="9" font-family="system-ui,sans-serif">BOX SELECT · BUILD · DESTROY ENEMY BASE</text>'
  +'</svg>'
];

const MOB_STEPS=[
  {h:'Pan, Zoom & Tilt',p:'Drag one finger to scroll and flick to glide. Pinch two fingers to zoom, or slide two fingers up/down to tilt. Use + / − in the corner anytime.',spot:'#tpadZoom',lbl:'Zoom'},
  {h:'Select & Command',p:'Tap a unit to select it, then tap ground to move or an enemy to attack. Double-tap a unit for all of that type on screen. Tap Base, Build, or Army on the left pad.',spot:'#tpad',lbl:'Quick Pad'},
  {h:'Orders, Build & Win',p:'Hold & drag (or tap Box) to box-select units, or draw a battle line. Use the strip above the bar for Attack-Move, Guard & Stop. Build Barracks and a War Factory, then destroy every enemy building to win!',spot:'#side',lbl:'Command Bar'}
];

const DESK_STEPS=[
  {h:'Camera & Battlefield',p:'Explore the battlefield quickly while keeping your mouse free for orders.',
    rows:[['W A S D','Scroll camera'],['Scroll','Zoom in / out'],['Q','Rotate view (Home: north-up)'],['Minimap','Click to jump anywhere']],
    spot:'#mm',lbl:'Minimap'},
  {h:'Select & Command',p:'Select units with the left mouse button and give fast orders with the right mouse button.',
    rows:[['Left-Click','Select unit / building'],['Left-Drag','Box-select a squad'],['Right-Click','Move, attack, or enter'],['Ctrl + A','Select entire army']],
    spot:'',lbl:''},
  {h:'Build, Train & Powers',p:'Select your Dozer (Construction Vehicle) to construct your base and unlock advanced forces.',
    rows:[['Left-Click','Place selected building'],['Right-Click','Cancel build / set rally'],['Barracks','Train infantry squads'],['War Factory','Build tanks & vehicles']],
    spot:'#side',lbl:'Command Bar'},
  {h:'Tactics & Objective',p:'Coordinate combined arms, keep Supply Trucks hauling, stay powered, and read battlefield alerts.',
    rows:[['F + R-Click','Attack-move into combat'],['G + R-Click','Guard target area'],['X','Stop selected units'],['Space / P','Jump to alert / Pause']],
    obj:'Objective: Build your economy, power your defenses, and destroy every enemy building to win.',
    spot:'#hudBar',lbl:'Money & Alerts'}
];

function dtutSeenCurrent(mode){
  mode=mode||(mobIsTouchDevice()?'mobile':'desktop');
  if(mode==='mobile')return lsGet(LS_MOB)==='1'||lsGet(LS_MOB_OLD)==='1';
  return lsGet(LS_DESK)==='1';
}
function dtutActive(){return !!DTUT.open;}

function dtutPauseEnter(){
  if(typeof G!=='undefined'&&G&&!G.over&&typeof MODE!=='undefined'&&MODE==='single'&&!window.LOADING){
    const m=elId('menu');
    if(m&&m.hidden&&!G.paused){
      DTUT.didPause=true;
      G.paused=true;
      try{if(typeof AU!=='undefined'&&AU.ctx&&AU.ctx.state==='running')AU.ctx.suspend();}catch(e){}
      try{if(window.speechSynthesis)speechSynthesis.pause();}catch(e){}
      try{if(typeof syncPause==='function')syncPause();}catch(e){}
    }
  }
}
function dtutPauseExit(){
  if(DTUT.didPause&&typeof G!=='undefined'&&G&&!G.over&&!DTUT.fromPause){
    DTUT.didPause=false;
    G.paused=false;
    try{if(typeof AU!=='undefined'&&AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();}catch(e){}
    try{if(window.speechSynthesis)speechSynthesis.resume();}catch(e){}
    try{if(typeof last!=='undefined')last=performance.now();}catch(e){}
    try{if(typeof syncPause==='function')syncPause();}catch(e){}
  }else{
    DTUT.didPause=false;
  }
  if(DTUT.fromPause){
    DTUT.fromPause=false;
    const po=elId('pauseOv');
    if(po&&typeof G!=='undefined'&&G&&!G.over)po.hidden=false;
  }
}

function dtutSpotEl(){
  let s=elId('dtutSpot');
  if(!s){s=document.createElement('div');s.id='dtutSpot';s.hidden=true;document.body.appendChild(s);}
  return s;
}
function dtutLayout(){
  const s=dtutSpotEl();
  const m=elId('menu');
  if(!DTUT.open||!DTUT.spotSel||(m&&!m.hidden)){s.hidden=true;return;}
  let target=document.querySelector(DTUT.spotSel);
  if(target&&(getComputedStyle(target).display==='none'||getComputedStyle(target).visibility==='hidden'))target=null;
  if(!target&&DTUT.mode==='mobile'&&DTUT.spotSel==='#tpadZoom')target=document.querySelector('#side');
  if(!target){s.hidden=true;return;}
  const r=target.getBoundingClientRect();
  if(r.width<6||r.height<6||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth){s.hidden=true;return;}
  const pad=5;
  s.hidden=false;
  s.style.left=Math.max(2,Math.round(r.left-pad))+'px';
  s.style.top=Math.max(2,Math.round(r.top-pad))+'px';
  s.style.width=Math.min(innerWidth-4,Math.round(r.width+pad*2))+'px';
  s.style.height=Math.min(innerHeight-4,Math.round(r.height+pad*2))+'px';
  s.dataset.lbl=DTUT.spotLbl||'';
  s.classList.toggle('below',r.top<46);
}

function ensureMobTutorial(){
  let o=elId('tguide');
  if(!o){
    o=document.createElement('div');
    o.id='tguide';
    o.setAttribute('role','dialog');
    o.setAttribute('aria-label','Touch controls');
    o.innerHTML='<div class="tgc"><div class="tghd"><div class="tgn"></div><div class="tg-badge">Mobile Tutorial</div></div><div class="tg-anim"></div><b></b><p></p><div class="tgb"><div class="dt-dots"></div><button type="button" class="tgs">Skip</button><button type="button" class="tgx">Next</button></div></div>';
    document.body.appendChild(o);
  }else if(!o.querySelector('.tg-anim')){
    o.innerHTML='<div class="tgc"><div class="tghd"><div class="tgn"></div><div class="tg-badge">Mobile Tutorial</div></div><div class="tg-anim"></div><b></b><p></p><div class="tgb"><div class="dt-dots"></div><button type="button" class="tgs">Skip</button><button type="button" class="tgx">Next</button></div></div>';
  }
  const skipBtn=o.querySelector('.tgs'),nextBtn=o.querySelector('.tgx');
  if(!o._dtWired){
    o._dtWired=1;
    mobFastTap(skipBtn,()=>dtutClose(true));
    mobFastTap(nextBtn,()=>{
      if(DTUT.i>=MOB_STEPS.length-1)dtutClose(true);
      else dtutRenderMob(DTUT.i+1);
    });
  }
  return o;
}

function dtutRenderMob(i){
  const o=ensureMobTutorial();
  DTUT.i=Math.max(0,Math.min(MOB_STEPS.length-1,i));
  const s=MOB_STEPS[DTUT.i];
  o.dataset.i=String(DTUT.i);
  o.querySelector('.tgn').textContent=(DTUT.i+1)+' / '+MOB_STEPS.length;
  o.querySelector('.tg-anim').innerHTML=MOB_SVG[DTUT.i]||'';
  o.querySelector('b').textContent=s.h;
  o.querySelector('p').textContent=s.p;
  o.querySelector('.tgx').textContent=DTUT.i===MOB_STEPS.length-1?'Got it':'Next';
  const dots=o.querySelector('.dt-dots');
  dots.innerHTML=MOB_STEPS.map((_,k)=>'<i class="'+(k===DTUT.i?'on':'')+'"></i>').join('');
  DTUT.spotSel=s.spot||'';
  DTUT.spotLbl=s.lbl||'';
  dtutLayout();
}

function ensureDeskTutorial(){
  let o=elId('dtut');
  if(!o){
    o=document.createElement('div');
    o.id='dtut';
    o.hidden=true;
    o.setAttribute('role','dialog');
    o.setAttribute('aria-label','How to Play');
    o.innerHTML='<div class="dtc"><div class="dthd"><span class="dtn" id="dtNum"></span><span class="dt-badge">Desktop Tutorial</span></div><h2 id="dtTitle"></h2><p id="dtDesc"></p><div class="dt-grid" id="dtRows"></div><div class="dt-obj" id="dtObj" hidden></div><div class="dtft"><div class="dt-dots" id="dtDots"></div><button type="button" id="dtBack">Back</button><button type="button" id="dtSkip">Skip</button><button type="button" id="dtNext">Next</button></div></div>';
    document.body.appendChild(o);
    o.querySelector('#dtBack').onclick=()=>{if(DTUT.i>0)dtutRenderDesk(DTUT.i-1);};
    o.querySelector('#dtSkip').onclick=()=>dtutClose(true);
    o.querySelector('#dtNext').onclick=()=>{
      if(DTUT.i>=DESK_STEPS.length-1)dtutClose(true);
      else dtutRenderDesk(DTUT.i+1);
    };
    o.addEventListener('pointerdown',e=>{if(e.target===o)dtutClose(true);});
  }
  return o;
}

function dtutRenderDesk(i){
  const o=ensureDeskTutorial();
  DTUT.i=Math.max(0,Math.min(DESK_STEPS.length-1,i));
  const s=DESK_STEPS[DTUT.i];
  o.dataset.i=String(DTUT.i);
  o.querySelector('#dtNum').textContent=(DTUT.i+1)+' / '+DESK_STEPS.length;
  o.querySelector('#dtTitle').textContent=s.h;
  o.querySelector('#dtDesc').textContent=s.p;
  o.querySelector('#dtRows').innerHTML=s.rows.map(([k,v])=>'<div class="dt-row"><kbd>'+k+'</kbd><span>'+v+'</span></div>').join('');
  const obj=o.querySelector('#dtObj');
  if(s.obj){obj.hidden=false;obj.textContent=s.obj;}else obj.hidden=true;
  o.querySelector('#dtDots').innerHTML=DESK_STEPS.map((_,k)=>'<i class="'+(k===DTUT.i?'on':'')+'"></i>').join('');
  o.querySelector('#dtBack').disabled=DTUT.i===0;
  o.querySelector('#dtNext').textContent=DTUT.i===DESK_STEPS.length-1?'Start Playing':'Next';
  DTUT.spotSel=s.spot||'';
  DTUT.spotLbl=s.lbl||'';
  dtutLayout();
}

function dtutOpen(mode){
  mode=mode||(mobIsTouchDevice()?'mobile':'desktop');
  if(DTUT.open&&DTUT.mode===mode)return;
  if(typeof fhClose==='function')try{fhClose(false);}catch(e){}
  const tg=elId('tguide'),dt=elId('dtut');
  if(tg)tg.hidden=true;
  if(dt)dt.hidden=true;
  DTUT.open=true;
  DTUT.mode=mode;
  DTUT.i=0;
  dtutPauseEnter();
  if(mode==='mobile'){
    if(typeof TC!=='undefined')TC.guideAuto=1;
    const o=ensureMobTutorial();
    o.hidden=false;
    if(typeof TC!=='undefined')TC.guideShown=(TC.guideShown||0)+1;
    dtutRenderMob(0);
  }else{
    const o=ensureDeskTutorial();
    o.hidden=false;
    dtutRenderDesk(0);
  }
}

function dtutClose(mark){
  const tg=elId('tguide'),dt=elId('dtut');
  if(tg)tg.hidden=true;
  if(dt)dt.hidden=true;
  const sp=elId('dtutSpot');if(sp)sp.hidden=true;
  const wasMode=DTUT.mode;
  DTUT.open=false;
  DTUT.spotSel='';
  if(mark){
    if(wasMode==='mobile'){
      lsSet(LS_MOB,'1');
      lsSet(LS_MOB_OLD,'1');
      try{if(typeof _tcSeen!=='undefined')_tcSeen=true;}catch(e){}
    }else if(wasMode==='desktop'){
      lsSet(LS_DESK,'1');
    }
  }
  dtutPauseExit();
}

function openDeviceTutorial(mode){
  dtutOpen(mode||(mobIsTouchDevice()?'mobile':'desktop'));
}

window.mobIsTouchDevice=mobIsTouchDevice;
window.mobPulseBtn=mobPulseBtn;
window.mobFastTap=mobFastTap;
window.mobPadSync=mobPadSync;
window.dtutOpen=dtutOpen;
window.dtutClose=dtutClose;
window.dtutActive=dtutActive;
window.dtutSeenCurrent=dtutSeenCurrent;
window.dtutLayout=dtutLayout;
window.openDeviceTutorial=openDeviceTutorial;

/* ---------- Wire Replayable "How to Play" Buttons ---------- */
function mobSyncGuideMenuItem(){
  const b=elId('aGuide');
  if(!b)return;
  const touch=mobIsTouchDevice();
  const txt=touch?'☝ Touch controls':'How to Play';
  if(b.textContent!==txt)b.textContent=txt;
}
function mobInstallHowToButtons(){
  // Main Menu title screen (outside #mxmenu, NO .mxi class)
  const title=elId('ms-title');
  if(title&&!elId('mxHowTo')){
    const b=document.createElement('button');
    b.type='button';b.id='mxHowTo';
    b.innerHTML='<b>?</b><span>How to Play</span>';
    b.title='Open the device-aware interactive tutorial';
    mobFastTap(b,()=>openDeviceTutorial());
    title.appendChild(b);
  }
  // Pause overlay button (08j-uikit replaces .row with .ukMenu)
  const pRow=document.querySelector('#pauseOv .ukMenu')||document.querySelector('#pauseOv .row');
  if(pRow&&!elId('pHowTo')){
    const b=document.createElement('button');
    b.type='button';b.id='pHowTo';
    if(!pRow.classList.contains('ukMenu'))b.className='big ghost';
    b.textContent='How to Play';
    b.title='Open the interactive controls tutorial';
    mobFastTap(b,()=>{
      const po=elId('pauseOv');
      DTUT.fromPause=!!(po&&!po.hidden);
      if(po)po.hidden=true;
      openDeviceTutorial();
    });
    const ref=elId('pRestart')||elId('pQuit');
    if(ref&&ref.parentNode===pRow)pRow.insertBefore(b,ref);else pRow.appendChild(b);
  }
  mobSyncGuideMenuItem();
}

/* ---------- Keyboard navigation (non-letter keys only!) ---------- */
addEventListener('keydown',e=>{
  if(!DTUT.open)return;
  if(e.key==='Escape'){
    e.preventDefault();e.stopImmediatePropagation();
    dtutClose(true);
  }else if(e.key==='ArrowRight'||e.key==='Enter'){
    e.preventDefault();e.stopImmediatePropagation();
    const max=(DTUT.mode==='mobile'?MOB_STEPS.length:DESK_STEPS.length)-1;
    if(DTUT.i>=max)dtutClose(true);
    else if(DTUT.mode==='mobile')dtutRenderMob(DTUT.i+1);
    else dtutRenderDesk(DTUT.i+1);
  }else if(e.key==='ArrowLeft'){
    e.preventDefault();e.stopImmediatePropagation();
    if(DTUT.i>0){
      if(DTUT.mode==='mobile')dtutRenderMob(DTUT.i-1);
      else dtutRenderDesk(DTUT.i-1);
    }
  }
},true);

/* ---------- Auto-launch matching tutorial once on first battle ---------- */
setInterval(()=>{
  try{
    mobInstallHowToButtons();
    if(typeof G==='undefined'||!G||G.over||G.tut||window.LOADING)return;
    const m=elId('menu');if(!m||!m.hidden)return;
    if(DTUT.open)return;
    const isTouch=mobIsTouchDevice();
    if(isTouch){
      if(!DTUT.mobAutoDone&&!dtutSeenCurrent('mobile')){
        DTUT.mobAutoDone=true;
        dtutOpen('mobile');
      }
    }else{
      const allow=!navigator.webdriver||lsGet('ww3_tut_test')==='1';
      if(allow&&!DTUT.autoDeskDone&&!dtutSeenCurrent('desktop')){
        DTUT.autoDeskDone=true;
        dtutOpen('desktop');
      }
    }
  }catch(e){}
},450);

function mobBoot(){
  mobCss();
  mobBuildPads();
  mobBindTouchPerf();
  mobViewportWatch();
  mobInstallHowToButtons();
  mobSyncViewport();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mobBoot);
else mobBoot();
})();

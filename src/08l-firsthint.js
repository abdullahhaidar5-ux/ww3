// FIRST-TEN-MINUTES HINT (polishE 2026-11-10): each mode opens with a short, skippable "what do I do first" card, shown once per mode
// (localStorage ww3_fh_<mode>), re-openable from the HUD "?" button. Esc / Got it closes. One card, text per mode; the guided lessons stay in the Tutorial system (08b-social).
const FH_TEXT={
  'Battle':['Battle: what to do first','Send the Supply Truck to a supply field: it hauls money back to your Command Center. Build a Supply Depot beside a far field.|Dozer: build Barracks, then a War Factory (Build tab), then train units there.|Build Generators to keep your base powered and capture oil derricks and map structures for extra bonuses.|Left-click selects, right-click moves or attacks. Destroy every enemy building to win.'],
  'Mission':['Mission: what to do first','Read the objective at the top of the screen.|Left-click selects your units, right-click moves or attacks.|The mission ends when the objective is done or your force is lost.'],
  'Test range':['Test range: what to do first','Nothing here counts: spawn any unit or building and try it out.|You picked both nations; "Change nations…" in the Test range box restarts with a new pair.|Left-click selects, right-click moves or attacks.|Press Esc for the menu when you are done.']};
function fhKey(m){return 'ww3_fh_'+String(m).replace(/\W/g,'');}
/* automated test browsers (navigator.webdriver) never get the auto-popup - it would sit over the units the tests click; orch/polishplay.mjs sets ww3_fh_test=1 to see it */
function fhBot(){try{return !!navigator.webdriver&&localStorage.getItem('ww3_fh_test')!=='1';}catch(e){return false;}}
function fhSeen(m){try{return localStorage.getItem(fhKey(m))==='1';}catch(e){return true;}}
function fhClose(mark){const el=document.getElementById('fhint');if(!el)return false;const m=el.dataset.m;el.remove();if(mark){try{localStorage.setItem(fhKey(m),'1');}catch(e){}}return true;}
function fhMode(){try{if(G&&!G.over&&!G.tut&&G.teams&&G.teams[ME]&&typeof modeName==='function'){const m=modeName();if(m)return m;}}catch(e){}
  return '';}
function fhShow(force,mode){mode=mode||fhMode();const T=FH_TEXT[mode];if(!T)return false;if(document.getElementById('fhint')){fhClose(true);if(force)return false;}
  if(typeof HUDS!=='undefined'&&HUDS.open){HUDS.open=false;HUDS.sig='';if(typeof hudTick==='function')hudTick(true);}
  const el=document.createElement('div');el.id='fhint';el.dataset.m=mode;el.setAttribute('role','dialog');
  let topY=typeof topHudBottom==='function'?topHudBottom()+8:68;
  const tutEl=document.getElementById('tut');if(tutEl&&!tutEl.hidden){const tr=tutEl.getBoundingClientRect();if(tr.height>0)topY=Math.max(topY,Math.ceil(tr.bottom+8));}
  el.style.cssText='position:fixed;left:50%;top:'+topY+'px;transform:translateX(-50%);width:min(500px,calc(100vw - 28px));z-index:8500;background:linear-gradient(180deg,rgba(19,25,29,.96),rgba(11,15,18,.97));backdrop-filter:blur(10px);border:1px solid rgba(195,212,224,.22);border-top:2px solid #e8c252;border-radius:10px;color:#cfd8de;font:13.5px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:14px 18px 12px;box-shadow:0 14px 36px rgba(0,0,0,.62),inset 0 1px 0 rgba(255,255,255,.07)';
  el.innerHTML='<div style="font-weight:700;font-size:15.5px;margin-bottom:7px;color:#f6f2e4;letter-spacing:.01em">'+T[0]+'</div>'+T[1].split('|').map(s=>'<div style="margin:4px 0;padding-left:10px;border-left:2px solid rgba(232,194,82,.35)">'+s+'</div>').join('')
    +'<div style="display:flex;align-items:center;justify-content:flex-end;gap:12px;margin-top:10px;padding-top:8px;border-top:1px solid rgba(255,255,255,.08)"><span style="opacity:.65;font-size:12px">Reopen any time with the ? button</span><button type="button" id="fhOk" style="padding:5px 15px;border-radius:6px;border:1px solid rgba(232,194,82,.55);background:rgba(232,194,82,.18);color:#f9e49e;cursor:pointer;font:600 13px system-ui,sans-serif">Got it</button></div>';
  document.body.appendChild(el);el.querySelector('#fhOk').onclick=()=>fhClose(true);return true;}
if(!window._fhInit){window._fhInit=1;
  addEventListener('keydown',ev=>{if(ev.key==='Escape'&&document.getElementById('fhint')){ev.stopPropagation();ev.preventDefault();fhClose(true);}},true);
  setInterval(()=>{try{const m=fhMode(),el=document.getElementById('fhint');
    if(el&&(!m||el.dataset.m!==m))fhClose(false);
    else if(m&&!el&&!fhSeen(m)&&!fhBot()&&(G&&!window.LOADING)&&document.getElementById('menu')&&document.getElementById('menu').hidden!==false&&!window._fhShown?.[m]&&(function(){try{if(localStorage.getItem('ww3_fh_test')==='1')return true;}catch(e){}if(typeof dtutActive==='function'&&dtutActive())return false;if(typeof dtutSeenCurrent==='function'&&!dtutSeenCurrent())return false;return true;})()){(window._fhShown=window._fhShown||{})[m]=1;fhShow(false,m);}}catch(e){}},1000);}

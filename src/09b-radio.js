/* ===== Commander radio + hero squad voice (2026-11-05) =====
   The host raises plain log events of kind 'r:<key>' (03c-heroes.js, 03-sim.js); pushLog (08-ui.js) calls radioCall(key) here.
   Each callout = one line in the commander's radio feed (English + the nation's own wording in small print) and, when the nation's radio sheet vo/CODE_h.mp3 is loaded,
   a short deep radio line. Throttled client-side as well, so it is never spammy. Data (VOH/RADT/RADE) is written by tools/voices/patch_map.py. */
const RADCLS={base:'w',air:'w',armL:'w',armR:'w',msl:'w',town_lost:'bad',town_taken:'g',lost:'',hero:'g',hab:'g'};
const RADGAP={base:25,air:45,armL:40,armR:40,msl:8,lost:25,town_lost:10,town_taken:10,hero:0,hab:0};
const RADS={last:{},any:-99,nat:''};
const VOHB={},VOHT={};
function vohLoad(fac){if(!AU.ctx||!VOH[fac])return null;if(VOHB[fac]==='fail'&&(VOHT[fac]||0)<3)delete VOHB[fac];if(VOHB[fac])return null;VOHB[fac]='loading';VOHT[fac]=(VOHT[fac]||0)+1;
  return fetch('vo/'+(VO_SHEET[fac]||fac)+'_h.mp3?v=7').then(r=>{if(!r.ok)throw new Error('HTTP '+r.status);return r.arrayBuffer();}).then(b=>decodeAB(AU.ctx,b)).then(buf=>{VOHB[fac]=buf;return buf;}).catch(e=>{VOHB[fac]='fail';audioErr('radio '+fac,e);return null;});}
/* plays one clip of the nation's radio sheet via the unified voice queue; never cuts off or talks over active speech */
function vohPlay(fac,key,over){const buf=VOHB[fac],M=VOH[fac];if(!buf||typeof buf==='string'||!M||!M[key]||!AU.ctx)return false;
  const susp=AU.ctx.state==='suspended'&&!(typeof audioHeld==='function'&&audioHeld());if(!auOn()&&!susp)return false;
  if(susp){const p=AU.ctx.resume();if(p&&p.catch)p.catch(()=>{});}
  const ent=M[key].find(a=>a&&a.length);if(!ent)return false;
  const prio=over?3:(key==='hsel'||key==='hmove'||key==='hatk')?1:2;
  const [o,d]=ent[Math.floor(Math.random()*ent.length)];
  const play=()=>{const b=VOHB[fac];if(!b||typeof b==='string'||!auOn()||!AU.voiceOn)return false;
    if(typeof sfxRadioSquelch==='function')sfxRadioSquelch(true);
    const vol=Math.max(0,Math.min(.88,SET.vo/100*.76));
    return typeof voPlayBuf==='function'?voPlayBuf(b,o,d,vol,1,{radio:true}):false;};
  return typeof voEnqueue==='function'?voEnqueue({prio,tag:'rad:'+key,ttl:prio>=2?5500:2600,waitReady:susp,play}):play();}
/* ===== Commander's radio feed (idea 10, 2026-11-11): the ONE short text feed of the battle (#log, top left). Every report that reaches
   pushLog() - spoken or not - becomes one line here: a kind icon, the English text, and (for a spoken callout) the nation's own wording in
   small print. At most 3 lines, each fades after ~6 s. A line that knows where it happened (log(team,msg,kind,x,y) from the sim, or the
   town ping raised next to it) can be clicked to move the camera there; Space jumps to the newest such place. View only. ===== */
const RADF={pos:null,tp:null,last:null,n:0};
const RAD_KIND=[[/under attack|under fire|assault|inbound|incoming|REVOLT|turn on us|take cover/i,'atk','⚠'],[/spotted|sighted|detected|flank|moving out|contact/i,'eye','◉'],[/\blost\b|destroyed|killed|CUT OFF|casualt|shrinking/i,'lost','✖'],[/ ready\.$|complete\.|secured|captured|is ours|taken up arms/i,'done','✔'],[/reinforcement|arrived|airborne|drop/i,'plus','✚']];
function radKind(m){for(const r of RAD_KIND)if(r[0].test(m))return r;return [null,'msg','›'];}
function radCss(){if(document.getElementById('radCss'))return;const st=document.createElement('style');st.id='radCss';
  st.textContent='#log div{display:flex;align-items:baseline;gap:6px;font-size:12.5px;padding:3px 9px 3px 6px}#log div i{font-style:normal;flex:none;width:13px;text-align:center;font-size:11px;color:#9fb0a6}#log div i.atk{color:#ff8a70}#log div i.eye{color:#ffd27a}#log div i.lost{color:#ff8a70}#log div i.done{color:#8fe3a4}#log div i.plus{color:#8fc7ff}#log div small{font:500 11px/1.2 system-ui,sans-serif;color:#9aa79f;margin-left:4px}#log div.go{pointer-events:auto;cursor:pointer}#log div.go:hover,#log div.go.vhov{background:rgba(30,40,34,.9);color:#fff}#log div.go:after{content:"\\25B8";color:#c9a227;margin-left:2px;font-size:10px}';document.head.append(st);}
function radFeed(m,k,x,y,nat){const el=document.getElementById('log');if(!el||!m||SET.radio===0)return null;radCss();const now=performance.now();
  if(x==null&&RADF.tp&&now-RADF.tp.t<400&&(k==='bad'||k==='w'||k==='g')){x=RADF.tp.x;y=RADF.tp.y;}
  const d=document.createElement('div'),K=radKind(m),i=document.createElement('i');d.className=k||'';i.className=K[1];i.textContent=K[2];d.append(i,document.createTextNode(m));d._t=now;d._k=k;
  if(nat&&nat!==m){const sm=document.createElement('small');sm.textContent=nat;d.append(sm);}
  if(x!=null&&y!=null){radPin(d,x,y);try{mmPing(x,y,K[1]==='atk'?'a':/strike|missile|launch|bomb|barrage/i.test(m)?'s':(k==='g'||/ready|complete|finished|built|captured|done/i.test(m))?'g':'');}catch(e){}}
  setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),700);},6000);el.append(d);while(el.children.length>3)el.firstChild.remove();RADF.last=d;RADF.n++;return d;}
function radPin(d,x,y){d._p={x,y};d.classList.add('go');d.title='Click to look there (or press Space)';d.addEventListener('click',e=>{e.stopPropagation();radGo(d._p);});RADF.pos={x,y,g:G};}
/* the town ping raised beside a town report tells where it happened */
function radAt(x,y){const now=performance.now(),d=RADF.last;RADF.tp={x,y,t:now};if(d&&d.isConnected&&!d._p&&now-d._t<400&&(d._k==='bad'||d._k==='w'||d._k==='g'))radPin(d,x,y);}
function radGo(p){if(!p||!G||typeof centerOn!=='function')return false;centerOn(p.x,p.y);try{if(typeof mark==='function')mark({x:p.x,y:p.y,r:26,t:0,d:.7,c:0xc9a227});}catch(e){}return true;}
/* Space: look at the place of the newest report */
function radJump(){const p=RADF.pos;return !!(p&&p.g===G&&radGo(p));}
/* returns true when the callout was handled (subtitle shown, and voiced or deliberately skipped); false = the caller may use its old voice cue */
function radioCall(key){if(!G||!G.teams[ME])return false;const fac=G.teams[ME].fac,now=performance.now()/1000,gap=RADGAP[key]??15;
  if(now-(RADS.last[key]||-99)<gap)return true;if(key!=='hab'&&key!=='hero'&&now-RADS.any<5)return true;   // never spammy
  RADS.last[key]=now;if(key!=='hab'&&key!=='hero')RADS.any=now;
  RADS.nat=(typeof SET==='undefined'||SET.subs!==false)&&RADT[fac]&&RADT[fac][key]?RADT[fac][key]:'';
  if(!AU.voiceOn)return true;if(!VOH[fac]||VOHB[fac]==='fail')return true;vohLoad(fac);if(VOHB[fac]==='fail')return true;vohPlay(fac,key,key==='hab'||key==='msl');return true;}
/* hero squad lines: when a hero squad is among the selected units, select / move / attack use its own 3 lines */
function heroSpeak(fac,kind){if(!G||!G.sel||!VOH[fac])return false;const h=G.sel.find(u=>!u.isB&&u.kind==='champ'&&u.team===ME&&!u.dead);if(!h)return false;
  const key=['hsel','hmove','hatk'][kind];return !!key&&vohPlay(fac,key,false);}

/* Promotion cue (presentation, 2026-11-14): a rising two-note chime for your own units (louder per rank); Elite and Heroic also get the nation's existing
   "ready" hero line (vo radio sheet key hsel) - a dedicated "promoted" line per nation does not exist yet (see orch/HANDOFF-presentation.md). View/audio only. */
const VETC={t:0};
function vetCue(id,r){if(!G||!G.byId||!AU.ctx||!auOn())return;const u=G.byId.get(id);if(!u||u.team!==ME)return;try{if(typeof FLOATS!=='undefined'&&VET[r]&&FLOATS.length<40)FLOATS.push({x:u.x,y:u.y,s:'PROMOTED · '+VET[r].toUpperCase(),t0:performance.now(),c:'#ffd84a',sz:16,dur:1450});}catch(e){}const n=performance.now();if(n-VETC.t<350)return;VETC.t=n;
  try{if(typeof sfxFanfare==='function')sfxFanfare(r);else sfxUI(560+r*160);}catch(e){}if(r>=2&&AU.voiceOn){const fac=G.teams[ME].fac;vohLoad(fac);try{vohPlay(fac,'hsel',false);}catch(e){}}}

/* Top-right AI commander radio portrait strip (taunts on capture, hijack, trap, air wave, superweapon, or push) */
function radPortCss(){
  if(typeof document==='undefined'||document.getElementById('radPortCss'))return;
  const st=document.createElement('style');st.id='radPortCss';
  st.textContent='#radPort{position:fixed;right:12px;top:66px;z-index:12;width:min(306px,calc(100vw - 24px));display:flex;align-items:center;gap:10px;padding:8px 11px;border-radius:6px;background:linear-gradient(180deg,rgba(16,22,26,.94),rgba(9,13,16,.96));border:1px solid rgba(195,212,224,.24);border-left:4px solid var(--rpc,#c9a227);box-shadow:0 8px 24px rgba(0,0,0,.6);color:#eef3ee;font:500 12px/1.32 system-ui,sans-serif;cursor:pointer;pointer-events:auto;transition:opacity .28s ease,transform .28s ease}'
    +'#radPort[hidden]{display:none!important}#radPort.out{opacity:0;transform:translateX(14px)}#radPort:hover{border-color:rgba(242,201,76,.75);background:linear-gradient(180deg,rgba(24,33,38,.96),rgba(12,18,22,.98))}'
    +'#radPort .rpAv{flex:none;width:38px;height:38px;border-radius:4px;background:rgba(0,0,0,.45);border:1px solid color-mix(in srgb,var(--rpc,#c9a227) 65%,#000);display:flex;align-items:center;justify-content:center;color:var(--rpc,#e3b341)}'
    +'#radPort .rpBd{min-width:0;flex:1}#radPort .rpHd{font:800 11px/1.2 system-ui,sans-serif;letter-spacing:.03em;text-transform:uppercase;color:#f4e6b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    +'#radPort .rpTx{margin-top:2px;font-style:italic;color:#dce6df}#radPort .rpGo{margin-top:2px;font:600 10px system-ui,sans-serif;color:#93a99c;letter-spacing:.02em}';
  document.head.append(st);
}
function radPortEl(){
  if(typeof document==='undefined'||!document.body)return null;
  let el=radPortrait._el||document.getElementById('radPort');
  if(!el){
    el=document.createElement('div');el.id='radPort';el.hidden=true;
    el.innerHTML='<div class="rpAv"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13v-2a8 8 0 0 1 16 0v2"/><rect x="2" y="13" width="4" height="6" rx="1.5"/><rect x="18" y="13" width="4" height="6" rx="1.5"/><path d="M18 19a4 4 0 0 1-4 3h-2"/><circle cx="12" cy="11" r="2.2"/></svg></div><div class="rpBd"><div class="rpHd"></div><div class="rpTx"></div><div class="rpGo">Click to inspect sector ▸</div></div>';
    el._hd=el.querySelector('.rpHd');el._tx=el.querySelector('.rpTx');
    document.body.append(el);radPortrait._el=el;
  }
  return el;
}
if(typeof document!=='undefined'){const _init=()=>{radCss();radPortCss();radPortEl();};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',_init);else _init();}
function radPortrait(aiId,tgtTeam,key,txt,x,y){
  if(!G||G.over||SET.radio===0||typeof document==='undefined')return;
  if(tgtTeam!==ME&&!(typeof NET!=='undefined'&&NET.spec))return;
  const T=G.teams[aiId];if(!T||!T.F)return;
  const g0=G;clearTimeout(radPortrait._d);
  radPortrait._d=setTimeout(()=>{
    if(!G||G!==g0||G.over||SET.radio===0)return;
    radPortCss();
    const el=radPortEl();if(!el)return;
    const pNm=(typeof PERS!=='undefined'&&T.ai&&PERS[T.ai.p|0]&&PERS[T.ai.p|0].n)||'Commander';
    el.style.setProperty('--rpc',T.color||'#c9a227');
    (el._hd||el.querySelector('.rpHd')).textContent=T.F.name+' · '+pNm;
    (el._tx||el.querySelector('.rpTx')).textContent='"'+txt+'"';
    el.onclick=e=>{e.stopPropagation();if(Number.isFinite(x)&&Number.isFinite(y))radGo({x,y});el.hidden=true;};
    el.classList.remove('out');el.hidden=false;
    if(typeof sfxRadioSquelch==='function')sfxRadioSquelch(true);
    clearTimeout(radPortrait._t);clearTimeout(radPortrait._t2);
    radPortrait._t=setTimeout(()=>{el.classList.add('out');radPortrait._t2=setTimeout(()=>{el.hidden=true;},300);},3800);
  },180);
}

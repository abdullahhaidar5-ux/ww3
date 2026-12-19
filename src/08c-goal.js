/* ---------- Battle goal line + power meter numbers (was inside the Conquest town file; Conquest and the town UI are gone, 2026-11-14) ---------- */
/* Battle power meter numbers (same derivation on host and clients, refreshed twice a second) */
function pwView(){const k=Math.floor(G.t*2),c=G._pwv;if(c&&c.k===k)return c;const p=pwrOf(ME);return G._pwv={k,make:p.make,use:p.use,low:p.use>p.make};}
/* THE goal line (Abdullah 2026-11-13 17:31 "clearer goals on screen"): one calm line under the top bar that says what wins this
   game and how far along it is, updated live; a short flash when it moves (a base building falls, a town is taken).
   Battle: Destroy every enemy building (N left). Missions: the current objective with its check state (replaces the old
   mission objectives box). Missile / uplink countdowns stay as a small second line under it. */
const GOAL={pk:{},key:'',fl:0,top:-1,hbT:0,hbW:0,hbH:0,hbHid:null,hbTop:40};
function goalText(){if(GOAL.g!==G){GOAL.g=G;GOAL.pk={};GOAL.key='';GOAL.top=-1;}const me=G.teams[ME];if(!me)return null;const enemy=T=>!T.reb&&!T.neutral&&!T.out&&!ally(T.id,ME);const B=['hq','barracks','factory','airfield','shipyard'];
  if(G.camp){const c=G.camp,m=c.m,done=m.obj.filter(o=>c.o[o[0]]).length,cur=m.obj.find(o=>!c.o[o[0]]);
    return{k:'m'+done+(cur?cur[0]:''),h:`<b>${m.title}</b><i>·</i>`+(cur?`<span class="gb">☐</span> ${cur[1]}`:`<span class="gk">☑</span> All objectives complete`)+`<i>·</i><span class="gn">${done} of ${m.obj.length} done</span>`+(c.status?`<i>·</i><span class="gs">${c.status}</span>`:'')};}
  if(G.battle&&!G.sandbox){let n;
    if(MODE==='client'){if(!Array.isArray(G.bcd))return{k:'bu',h:`<b>Battle</b><i>·</i>Destroy every enemy building`};
      n=0;for(let i=0;i<G.teams.length;i++){const T=G.teams[i];if(T&&enemy(T))n+=(G.bcd[i]|0);}}
    else{n=0;for(const e of G.ents)if(e.isB&&!e.dead&&e.built>=1&&e.kind!=='garrison'&&e.team>=0&&G.teams[e.team]&&enemy(G.teams[e.team]))n++;}
    return{k:'b'+n,h:`<b>Battle</b><i>·</i>Destroy every enemy building <span class="gn">(${n} left)</span>`};}
  return null;}
function goalCss(){if(typeof document==='undefined'||$('goalCss'))return;const st=document.createElement('style');st.id='goalCss';st.textContent=`#cqBn{position:fixed;top:40px;left:50%;transform:translateX(-50%);z-index:55;pointer-events:none;text-align:center;max-width:min(680px,calc(100vw - 260px));color:#e6e1cc;font:500 12px/1.35 system-ui,sans-serif;letter-spacing:.01em;text-shadow:0 1px 2px #000,0 0 6px rgba(0,0,0,.6);display:flex;flex-direction:column;align-items:center;gap:3px}
#cqBn .gl{display:inline-block;padding:3px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%;border-radius:7px;background:linear-gradient(180deg,rgba(16,22,26,.88),rgba(9,13,16,.9));backdrop-filter:blur(8px);border:1px solid rgba(195,212,224,.22);box-shadow:0 4px 16px rgba(0,0,0,.45)}
#cqBn b{font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:10.5px;color:#d9c48a}#cqBn i{font-style:normal;opacity:.45;margin:0 8px}#cqBn .gn{color:#f3dc8c}#cqBn .gs{color:#ffd77a}#cqBn .gk{color:#9fd36b}#cqBn .gb{opacity:.8}
#cqBn .gl.fl{animation:goalFl 1.3s ease-out}@keyframes goalFl{0%{background:rgba(243,220,140,.45);color:#fff}100%{background:linear-gradient(180deg,rgba(16,22,26,.88),rgba(9,13,16,.9))}}
#cqBn .sl{font-size:11.5px;margin-top:1px}`;document.head.appendChild(st);}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',goalCss);else goalCss();}
function cqBanner(){if(!G||!(G.battle||G.camp)||window.LOADING){const o=$('cqBn');if(o&&o.dataset.h){o.dataset.h='';o.innerHTML='';}return;}
  if(G.over){const o=$('cqBn');if(o&&o.dataset.h){o.dataset.h='';o.innerHTML='';}return;}let b=$('cqBn');
  if(!b){goalCss();b=document.createElement('div');b.id='cqBn';document.body.appendChild(b);}
  const g=goalText();if(!g){if(b.dataset.h){b.dataset.h='';b.innerHTML='';}return;}
  if(g.k!==GOAL.key){if(GOAL.key&&GOAL.key[0]===g.k[0])GOAL.fl=performance.now();GOAL.key=g.k;}
  let topPx=40;const hb=document.getElementById('hudBar');
  if(hb&&!hb.hidden){if(!GOAL.ro&&typeof ResizeObserver==='function'){GOAL.ro=new ResizeObserver(()=>{if(!hb.hidden){const r=hb.getBoundingClientRect();GOAL.hbTop=r.height>0?Math.ceil(r.bottom+4):40;GOAL.hbInit=true;}});GOAL.ro.observe(hb);}
    if((GOAL.hbTop===40&&!GOAL.hbInit)||GOAL.hbW!==innerWidth||GOAL.hbH!==innerHeight){GOAL.hbW=innerWidth;GOAL.hbH=innerHeight;GOAL.hbInit=true;const r=hb.getBoundingClientRect();GOAL.hbTop=r.height>0?Math.ceil(r.bottom+4):40;}
    GOAL.hbHid=false;topPx=GOAL.hbTop;}else GOAL.hbHid=true;
  let h=`<div class="gl${performance.now()-GOAL.fl<1300?' fl':''}">${g.h}</div>`;
  if(G.battle){const pw=pwView(),pc=pw.low?'#ff6a55':'#7fe08a',fr=Math.min(1,pw.make/Math.max(1,pw.use,pw.make));h+=`<div id="pwMeter" style="margin-top:3px;display:inline-flex;align-items:center;gap:8px;font:700 12px system-ui,sans-serif;color:${pc};background:rgba(8,12,10,.72);border:1px solid ${pc};border-radius:6px;padding:2px 10px"><span>&#9889; POWER ${pw.make} produced &middot; ${pw.use} used</span><span style="display:inline-block;width:70px;height:7px;background:rgba(255,255,255,.18);border-radius:4px;overflow:hidden"><i style="display:block;height:100%;width:${Math.round(fr*100)}%;background:${pc}"></i></span>${pw.low?'<span>LOW POWER - build a Generator</span>':''}</div>`;}
  if(b.dataset.h!==h){b.dataset.h=h;b.innerHTML=h;}
  if(GOAL.top!==topPx){GOAL.top=topPx;b.style.top=topPx+'px';}}
function strikeSecs(T){let f;if(MODE==='client'&&G.sfd)f=G.sfd[T.id];else f=T._upl?100*T.charge/T.sup.charge:-1;if(f==null||f<0)return -1;return (1-f/100)*T.sup.charge/.5;}
setInterval(()=>{try{if(G&&!G.camp&&(!G.battle||G.paused||(!window.LOADING&&!document.getElementById('cqBn'))))cqBanner();}catch(e){}},400);

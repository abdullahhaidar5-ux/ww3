/* ================= UI: sidebar, input, menu, main loop ================= */
const mouse={x:0,y:0,in:false};const keys={};let drag=null,TAB='build';
// Touch screens: TOUCHUI turns on touch wording and layout tweaks; PICKMIN is the smallest tap radius (px) around a unit.
let TOUCHUI=false,PICKMIN=10,LASTPT='mouse',HINTDEV='mouse';
function pushLog(m,k,x,y){if(!G)return;try{ytOnLogHeat(m,k);}catch(e){}try{if(annFromLog(m,k))return;}catch(e){}try{hlLog(m,k);}catch(e){}try{hudAlert(m,k);}catch(e){}if(x!=null)try{edgeAlert(m,k,x,y);}catch(e){}
  /* commander radio (2026-11-05): kind 'r:<key>' = a log line that also triggers the callout (voice, see 09b-radio.js).
     Every line goes to the ONE commander's radio feed (radFeed, 09b-radio.js): icon + text, click / Space = look there. */
  let nat='';
  if(k&&k[1]===':'&&k[0]==='r'){const rk=k.slice(2);k=RADCLS[rk]||'';let ok=false;RADS.nat='';try{ok=radioCall(rk);}catch(e){}nat=RADS.nat;RADS.nat='';
    if(!m){if(nat&&RADF.last&&RADF.last.isConnected&&!RADF.last.querySelector('small')&&performance.now()-RADF.last._t<400){const sm=document.createElement('small');sm.textContent=nat;RADF.last.append(sm);}return;}
    if(!ok)try{const sp={base:4,lost:6,hero:3}[rk];if(sp)speak(sp);}catch(e){}
    try{tkFeed(m,k);}catch(e){}}
  else{try{tkFeed(m,k);}catch(e){}if(k&&k.length===2&&k[0]==='v'){try{speak(+k[1]);}catch(e){}return;}if(!(typeof ANNS!=='undefined'&&ANNS.said))try{if(/ ready\.$/.test(m))speak(3);else if(/under attack/i.test(m))speak(4);}catch(e){}}
  G.msgs.unshift({m,k});G.msgs.length=Math.min(G.msgs.length,5);try{radFeed(m,k,x,y,nat);}catch(e){}}
function rivals(){return G.teams.filter(T=>!T.reb&&!T.neutral&&!ally(T.id,ME)).map(T=>T.F.name);}
function vsText(){const r=rivals();return r.length<=2?r.join(' and '):`${r.length} rivals`;}
/* the mode's name for the HUD, pause and end screens */
function modeName(){return !G?'':G.battle?'Battle':G.camp?'Mission':G.sandbox?'Test range':'';}
function modeTag(){const n=modeName();return n?n+' · ':'';}
function showEnd(winner,reason){if(!G)return;G.over=true;const T=G.teams.filter(q=>!q.reb&&!q.neutral),me=T[ME],m=Math.floor(G.t/60),s=Math.floor(G.t%60);
  const won=winner>=0&&ally(winner,ME);try{idFinish(winner,won);}catch(e){console.warn('medals',e);}
  // the sim's reason is written from the winner's side ("The last enemy capitulated: …"); the losers read their own fall
  if(!won&&reason&&/^The last enemy capitulated/.test(reason)){const why=me.whyOut||String(reason).replace(/^The last enemy capitulated:\s*/,'');reason=`${me.F.name} has been defeated${why?': '+why:'.'}`;if(!/[.!]$/.test(reason))reason+='.';}
  const wn=winner>=0?T.filter(Q=>ally(Q.id,winner)).map(Q=>Q.F.name):[];$('endt').textContent=won?'Victory':'Defeat';$('ends').textContent=modeTag()+(reason?reason+' ':'')+(winner>=0&&!won?`${wn.join(' and ')} won. `:won&&wn.length>1?`Your alliance (${wn.join(', ')}) won. `:'')+`${me.F.name} vs ${vsText()} · ${m}:${String(s).padStart(2,'0')}`+(MODE==='client'||G.endStats?'':` · You trained ${me.built} units, destroyed ${me.kills} enemy units and structures, and reached general rank ${me.rank}.`);
  $('again').hidden=MODE!=='single';if($('watch'))$('watch').hidden=true;try{esPage(G.endStats||null);}catch(e){console.warn('end stats',e);}try{aarPage();}catch(e){console.warn('aar',e);}
  // the kill-cam replays the battle's biggest moment first (Skip: tap, click or Esc), then this score screen
  const g0=G,show=()=>{$('end').hidden=false;try{esDraw();}catch(e){}};let kc=false;try{kc=kcStart(()=>{if(G===g0&&G.over)show();});}catch(e){console.warn('kill-cam',e);}if(!kc)show();}
function showElim(){if(!G||G.over)return;   // (the 'out' list can arrive after the battle's end: keep the summary)
  const left=G.teams.filter(T=>!T.out&&!T.reb&&!T.neutral&&T.id!==ME).length;$('endt').textContent='Defeat';const why=G.teams[ME].whyOut;$('ends').textContent=`${G.teams[ME].F.name} has capitulated${why?': '+why:'.'} ${left} rival${left===1?'':'s'} still fighting. You can keep watching the battle.`;
  $('again').hidden=MODE!=='single';if($('watch'))$('watch').hidden=false;try{esPage(null);}catch(e){}$('end').hidden=false;}
/* ---------- end-of-match summary page: scoreboard, awards, army-strength graph and a Share picture ----------
   Every player sees the same numbers: the host (or the Cloudflare server) builds them in endStats() (03-sim) when the
   battle ends and sends them to the clients in one 'est' event just before 'end' (07-net applyEvents keeps G.endStats). */
const ES={blob:null,S:null};
/* rank stripes (1-3 gold chevrons) for the bar portrait; Elite shimmers silver-blue, Heroic gold (CSS in 08o-genbar) */
function vetStripes(r){let p='';for(let i=0;i<r;i++){const y=3+i*6;p+='<polygon points="1,'+(y+4)+' 8,'+y+' 15,'+(y+4)+' 15,'+(y+7)+' 8,'+(y+3)+' 1,'+(y+7)+'"/>';}return '<svg class="vsvg" width="16" height="'+(6*r+4)+'" viewBox="0 0 16 '+(6*r+4)+'" style="vertical-align:middle">'+p+'</svg>';}
function esT(t){t=Math.max(0,Math.round(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function esM(n){n=Math.round(n||0);return '$'+(n>=100000?Math.round(n/1000)+'k':n>=10000?(n/1000).toFixed(1)+'k':String(n).replace(/\B(?=(\d{3})+(?!\d))/g,','));}
function esFlag(f){try{const t=flagTex(f);return t&&t.image||null;}catch(e){return null;}}
function esUnit(f,k){try{return stats(f,k).name;}catch(e){return k||'';}}
function esPow(f,k){try{const P=powInfo(k,f);return P&&P.name||k;}catch(e){return k||'';}}
function esName(p){const F=FACTIONS[p.f];return p.n||(F?F.name:String(p.f||'?'));}
function esWin(S,i){const w=S.w;if(w==null||w<0||!S.p[w])return false;return i===w||S.p[i].tm===S.p[w].tm;}
function esWho(S,i){const q=S.p[i],F=FACTIONS[q.f];return (q.n&&F?q.n+' · '+F.name:esName(q))+(i===ME?' (you)':'');}
function esAwards(S){const P=S.p,A=[],K=p=>p.ku+p.kb,cnt=P.map(()=>0),cap=P.length<=2?3:2;A.push=function(a){cnt[a[1]]++;return Array.prototype.push.call(this,a);};
  const best=(val,ok,low)=>{let bi=-1,bv=0;P.forEach((p,i)=>{if(ok&&!ok(p))return;if(cnt[i]>=cap)return;const v=val(p);if(bi<0||(low?v<bv:v>bv)||(v===bv&&K(p)>K(P[bi]))){bi=i;bv=v;}});return bi;};
  let i;
  i=best(p=>p.vd);if(i>=0&&P[i].vd>0)A.push(['MVP',i,esM(P[i].vd)+' of enemy forces destroyed']);
  i=best(K);if(i>=0&&K(P[i])>0)A.push(['Top Killer',i,K(P[i])+' kills']);
  i=best(p=>p.bn);if(i>=0&&P[i].bn>1)A.push(['Best Unit',i,'One '+esUnit(P[i].f,P[i].bk)+' got '+P[i].bn+' kills']);
  i=best(p=>p.lu,p=>p.b>=5,true);if(i>=0)A.push(['Iron Wall',i,'Only '+P[i].lu+' unit'+(P[i].lu===1?'':'s')+' lost']);
  i=best(p=>p.fk,p=>p.fk>=0,true);if(i>=0)A.push(['Quick Draw',i,'First kill at '+esT(P[i].fk)]);
  i=best(p=>p.ap);if(i>=0&&P[i].ap>0)A.push(['Biggest Army',i,P[i].ap+' units in the field at once']);
  i=best(p=>p.ms);if(i>=0&&P[i].ms>0)A.push(['Big Spender',i,esM(P[i].ms)+' spent']);
  i=best(p=>p.me);if(i>=0&&P[i].me>0)A.push(['War Economy',i,esM(P[i].me)+' earned']);
  i=best(p=>p.pt);if(i>=0&&P[i].pt>0)A.push(['Power Player',i,P[i].pt+' general power'+(P[i].pt===1?'':'s')+' used'+(P[i].pk?' (most: '+esPow(P[i].f,P[i].pk)+')':'')]);
  return A;}
/* endscreen (Abdullah 2026-11-17 17:27): the Zero Hour-style score screen in the war-room steel-teal look. One job per tab:
   Score (one row per side: units / buildings / money / powers / best unit / score), Timeline (army or money every ~10 s),
   Awards, Map (after-action map). Esc goes back to the Score tab. Small buttons: Continue, Rematch (skirmish), replay, Share.
   ES_ROWS is the full list each row shows on hover (Supplies collected, General rank, Time alive ...). */
const ES_ROWS=[['Units built',p=>p.b],['Units lost',p=>p.lu],['Enemy units destroyed',p=>p.ku],['Buildings built',p=>p.bb==null?'-':p.bb],['Structures destroyed',p=>p.kb],['Structures lost',p=>p.lb],['Supplies collected',p=>p.sc==null?'-':esM(p.sc)],["General's powers used",p=>p.pt|0],['Score',p=>p.sco==null?'-':p.sco],
  ['Enemy value destroyed',p=>esM(p.vd)],['Money earned',p=>esM(p.me)],['Money spent',p=>esM(p.ms)],['General rank',p=>p.r],['Time alive',p=>esT(p.ta)]];
const ES_COLS=[['Units','Built',p=>p.b|0],['Units','Lost',p=>p.lu|0],['Units','Killed',p=>p.ku|0],['Buildings','Built',p=>p.bb|0],['Buildings','Lost',p=>p.lb|0],['Buildings','Destroyed',p=>p.kb|0],
  ['Money','Earned',p=>esM(p.me)],['Money','Spent',p=>esM(p.ms)],['Powers','Used',p=>p.pt|0],['Best unit','',p=>p.bn>0?esUnit(p.f,p.bk)+' · '+p.bn:'-'],['Score','',p=>p.sco==null?'-':p.sco]];
// ghostslot 2026-11-14: stats from an older server/save may still carry the hidden militia team (tm 900, always last) - drop it
function esClean(S){if(!S||!Array.isArray(S.p))return S;const keep=S.p.map(p=>!(p&&(p.tm===900||p.rb)));if(keep.every(Boolean))return S;const C=Object.assign({},S);C.p=S.p.filter((_,i)=>keep[i]);if(Array.isArray(S.a))C.a=S.a.filter((_,i)=>keep[i]);if(Array.isArray(S.m))C.m=S.m.filter((_,i)=>keep[i]);return C;}
// players in table order: winners first, then by score
function esOrder(S){return S.p.map((p,i)=>i).sort((a,b)=>(esWin(S,b)-esWin(S,a))||((S.p[b].sco|0)-(S.p[a].sco|0))||(S.p[b].vd-S.p[a].vd)||a-b);}
function esCss(){if($('esCss'))return;const st=document.createElement('style');st.id='esCss';st.textContent=`
#end.esWR{place-items:start center;z-index:60;background:radial-gradient(ellipse at 50% -10%,rgba(40,74,88,.55),transparent 62%),rgba(3,7,9,.97)}
.esCard,.esTbl{--st1:#2b3c46;--st2:#1a262d;--st3:#0d151a;--hi:#5fb8c9;--gold:#f2cb5c;--red:#e0705f}
#end .card.esCard{width:min(1180px,100%);max-width:none;margin-block:auto;padding:20px 26px 16px;box-sizing:border-box;text-align:left;border:0;border-radius:0;clip-path:polygon(0 0,calc(100% - 18px) 0,100% 18px,100% 100%,18px 100%,0 calc(100% - 18px));background:linear-gradient(180deg,rgba(17,29,36,.98),rgba(6,12,15,.99));box-shadow:inset 0 0 0 1px rgba(95,184,201,.35),inset 0 2px 0 rgba(95,184,201,.65)}
.esBan{display:flex;align-items:center;gap:18px;padding-bottom:14px;background:linear-gradient(90deg,var(--hi),rgba(95,184,201,.15) 60%,transparent) left bottom/100% 1px no-repeat}
#esEmb{display:flex;align-items:center;gap:8px;flex:none}#esEmb canvas{display:block;box-shadow:0 0 0 1px rgba(0,0,0,.7),0 0 18px rgba(95,184,201,.25)}#esEmb canvas:first-child{width:64px;height:38px}
.esBanT{min-width:0;flex:1}
#end .esCard #endt{font:700 clamp(40px,6.4vh,66px)/1 var(--display);letter-spacing:.14em;text-transform:uppercase;margin:0;color:var(--gold);text-shadow:0 0 26px rgba(242,203,92,.35),0 3px 0 #05080a}
#end .esCard.lose #endt{color:var(--red);text-shadow:0 0 26px rgba(224,112,95,.3),0 3px 0 #05080a}
#end .esCard #ends{margin:6px 0 0;color:#9fb7c1;font:500 15px/1.4 var(--display);letter-spacing:.04em;max-width:none}
.esClock{margin-left:auto;text-align:right;flex:none;font:700 32px/1 var(--display);color:#e4edf0;font-variant-numeric:tabular-nums}.esClock small{display:block;font:600 11px var(--display);letter-spacing:.18em;color:#8fc3cf;text-transform:uppercase;margin-bottom:4px}
#endStats{display:block;text-align:left;font:500 15px/1.35 var(--display);color:#e4edf0}#endStats[hidden]{display:none}
.esTabs{display:flex;flex-wrap:wrap;gap:2px;margin:12px 0 14px;border-bottom:1px solid rgba(95,184,201,.22)}
.esTabs button{background:none!important;border:0!important;border-bottom:2px solid transparent!important;border-radius:0;color:#9fb7c1;font:600 14px var(--display);letter-spacing:.16em;text-transform:uppercase;padding:8px 16px;min-height:0;cursor:pointer;box-shadow:none!important}
.esTabs button:hover{color:#e4edf0}.esTabs button.on{color:var(--gold);border-bottom-color:var(--gold)!important}
.esPane[hidden]{display:none}.esPane{min-height:min(440px,50vh)}
body:has(#end.esWR:not([hidden])) #app{visibility:hidden}
.esTw{overflow-x:auto}
.esTbl{width:100%;border-collapse:separate;border-spacing:0 4px;font:500 15px var(--display);font-variant-numeric:tabular-nums;color:#e4edf0;text-align:left}
.esTbl th{font:600 11px var(--display);letter-spacing:.16em;text-transform:uppercase;color:#8fc3cf;padding:2px 10px;white-space:nowrap;text-align:right}
.esTbl thead tr:first-child th{color:var(--gold);opacity:.85;text-align:center}.esTbl thead tr:first-child th.r2{text-align:right;vertical-align:bottom}.esTbl th.g{border-left:1px solid rgba(95,184,201,.25)}.esTbl th:first-child{text-align:left}
.esTbl td{padding:8px 9px;text-align:right;white-space:nowrap;background:linear-gradient(180deg,rgba(43,60,70,.55),rgba(14,22,27,.7))}
.esTbl td.g{border-left:1px solid rgba(95,184,201,.18)}.esTbl td.bu{font-size:13px;color:#cfe3ea;white-space:normal;max-width:150px;line-height:1.2}.esTbl td.sc{font-weight:700;color:var(--gold);font-size:17px}
.esTbl td:first-child{text-align:left;border-left:5px solid var(--c);min-width:170px;white-space:normal}
.esTbl tr.win td{background:linear-gradient(180deg,rgba(92,76,26,.55),rgba(30,25,9,.7))}
.esTbl tr.me td{box-shadow:inset 0 1px 0 rgba(242,203,92,.55),inset 0 -1px 0 rgba(242,203,92,.55)}
.esPl{display:flex;align-items:center;gap:10px}.esPl canvas{flex:none;box-shadow:0 0 0 1px rgba(0,0,0,.6)}
.esN{font-weight:700;font-size:17px;line-height:1.15;letter-spacing:.03em}.esTag{font-size:12px;color:#9fb7c1;letter-spacing:.06em}.esTag b{color:var(--gold);font-weight:700;letter-spacing:.12em}
.esA{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.esAw{clip-path:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,0 100%);padding:10px 14px;background:linear-gradient(180deg,rgba(43,60,70,.6),rgba(14,22,27,.75));box-shadow:inset 0 0 0 1px rgba(242,203,92,.3),inset 4px 0 0 var(--c)}
.esAw b{display:block;color:var(--gold);font-size:12px;letter-spacing:.16em;text-transform:uppercase}.esAw .who{font-weight:700;font-size:17px;margin:2px 0}.esAw .what{font-size:14px;color:#cfe3ea}
.esSeg{display:flex;gap:4px;margin-bottom:8px}.esSeg button{background:rgba(22,32,38,.9)!important;border:0!important;border-radius:0;box-shadow:inset 0 0 0 1px rgba(95,184,201,.3)!important;color:#9fb7c1;font:600 12px var(--display);letter-spacing:.14em;text-transform:uppercase;padding:5px 12px;min-height:0;cursor:pointer}
.esSeg button.on{color:var(--gold);box-shadow:inset 0 0 0 1px var(--gold)!important}
#esGraph{width:100%;height:270px;display:block;background:rgba(4,9,12,.6);box-shadow:inset 0 0 0 1px rgba(95,184,201,.18)}
.esLeg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:14px;margin-top:8px}.esLeg i{display:inline-block;width:16px;height:4px;margin-right:6px;vertical-align:middle;background:var(--c)}
.esNote{font-size:12px;color:#8fc3cf;margin-top:4px;letter-spacing:.04em}
#esPrev{max-width:100%;margin-top:6px}#esPrevBox p{font-size:13px;color:#9fb7c1;margin:4px 0}
#esPane-map #aarBox{margin:0 auto!important}
#end .esCard>.row{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin:14px 0 0;padding-top:12px;border-top:1px solid rgba(95,184,201,.22)}
#end .esCard>.row>:is(button,a){flex:0 0 auto!important;width:auto!important;min-width:0!important;min-height:0!important;font:600 14px/1 var(--display)!important;letter-spacing:.12em;text-transform:uppercase;padding:10px 18px!important;border:0!important;border-radius:0!important;clip-path:polygon(0 0,calc(100% - 8px) 0,100% 8px,100% 100%,8px 100%,0 calc(100% - 8px));background:linear-gradient(180deg,rgba(43,60,70,.95),rgba(22,32,38,.95) 55%,rgba(12,19,23,.97))!important;box-shadow:inset 0 0 0 1px rgba(95,184,201,.35)!important;color:#e4edf0!important;text-decoration:none;cursor:pointer}
#end .esCard>.row>:is(button,a):hover{color:var(--gold)!important;box-shadow:inset 0 0 0 1px var(--gold),0 0 14px rgba(95,184,201,.25)!important}
#end .esCard>.row>#change{order:99;color:#1a1406!important;background:linear-gradient(180deg,#ffe28a,#f2cb5c 45%,#b98a26)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6)!important}
#end .esCard>.row>#change:hover{background:linear-gradient(180deg,#fff0b8,#ffd56a 45%,#d29e2c)!important;color:#000!important}
#campScreen .esTw{margin:6px 0 14px}`;document.head.append(st);}
function esFlagEl(f,w,h){const c=document.createElement('canvas');c.width=Math.round(w*2);c.height=Math.round(h*2);c.style.width=w+'px';c.style.height=h+'px';const im=esFlag(f);const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';if(im)try{x.drawImage(im,0,0,c.width,c.height);}catch(e){}else{x.fillStyle=(FACTIONS[f]||{}).color||'#888';x.fillRect(0,0,c.width,c.height);}return c;}
function esShareBtn(){let b=$('endShare');if(b)return b;const row=$('again')&&$('again').parentNode;if(!row)return null;b=document.createElement('button');b.id='endShare';b.className='big ghost';b.type='button';b.textContent='Share';b.hidden=true;b.onclick=esShare;row.insertBefore(b,$('change'));return b;}
// the score table (also used by the Missions debrief): one row per side, Zero Hour columns
function esTable(S){esCss();const w=document.createElement('div');w.className='esTw';const t=document.createElement('table');t.className='esTbl';w.append(t);
  const h=t.createTHead(),r1=h.insertRow(),r2=h.insertRow();const g1=document.createElement('th');g1.rowSpan=2;g1.className='r2';g1.style.textAlign='left';g1.textContent='Side';r1.append(g1);
  let last='';ES_COLS.forEach(([g,k])=>{if(!k){const c1=document.createElement('th');c1.className='g r2';c1.rowSpan=2;c1.textContent=g;r1.append(c1);last=g;return;}const c2=document.createElement('th');c2.textContent=k;if(g!==last){c2.className='g';const c1=document.createElement('th');c1.className='g';c1.textContent=g;c1.colSpan=ES_COLS.filter(c=>c[0]===g).length;r1.append(c1);last=g;}r2.append(c2);});
  const b=t.createTBody(),team=i=>S.p.some((q,j)=>j!==i&&q.tm===S.p[i].tm);
  for(const i of esOrder(S)){const p=S.p[i],tr=b.insertRow();tr.className='esRow'+(esWin(S,i)?' win':'')+(i===ME?' me':'');tr.style.setProperty('--c',p.c||'#888');tr.title=ES_ROWS.map(([k,f])=>k+': '+f(p)).join('\n');
    const td=tr.insertCell(),pl=document.createElement('div');pl.className='esPl';pl.append(esFlagEl(p.f,36,22));try{const GT=G&&G.teams&&G.teams[i];if(GT&&GT.emb&&GT.emb!=='flag')pl.append(idEmbEl(GT,22));}catch(e){}
    const nm=document.createElement('div');nm.innerHTML='<div class="esN"></div><div class="esTag"></div>';nm.querySelector('.esN').textContent=esName(p);
    const tg=nm.querySelector('.esTag');if(esWin(S,i)){const wb=document.createElement('b');wb.textContent='WINNER';tg.append(wb,document.createTextNode(' · '));}
    tg.append(document.createTextNode([i===ME?'You':p.ai?'AI':'Player',GDOC[p.gd]?GDOC[p.gd].name:'',team(i)?'Team '+(p.tm<100?p.tm+1:i+1):'',esWin(S,i)?'':p.out?'Defeated':''].filter(Boolean).join(' · ')));pl.append(nm);td.append(pl);
    last='';for(const [g,k,f] of ES_COLS){const c=tr.insertCell();c.textContent=f(p);if(g!==last){c.className='g';last=g;}if(g==='Best unit')c.className+=' bu';if(g==='Score')c.className+=' sc';}}
  return w;}
// banner + tabs wrapped around the shell's #endt / #ends once (the shell markup stays as it is)
function esShell(){esCss();const card=$('endt').parentNode;card.classList.add('esCard');$('end').classList.add('esWR');let ban=$('esBan');
  if(!ban){ban=document.createElement('div');ban.id='esBan';ban.className='esBan';const em=document.createElement('div');em.id='esEmb';const tx=document.createElement('div');tx.className='esBanT';card.insertBefore(ban,$('endt'));tx.append($('endt'),$('ends'));const ck=document.createElement('div');ck.id='esClock';ck.className='esClock';ban.append(em,tx,ck);}
  const won=/^Victory$/i.test($('endt').textContent.trim());card.classList.toggle('lose',/^Defeat$/i.test($('endt').textContent.trim()));
  const em=$('esEmb');em.innerHTML='';try{const T=G&&G.teams&&G.teams[ME];if(T){em.append(esFlagEl(T.fac,64,38));if(T.emb&&T.emb!=='flag')em.append(idEmbEl(T,38));}}catch(e){}
  const mp=G&&MAPS[G.mapKey];$('esClock').innerHTML='<small></small><span></span>';$('esClock').querySelector('small').textContent=(mp&&mp.name?mp.name+' · ':'')+'Battle time';$('esClock').querySelector('span').textContent=esT(G?G.t:0);
  $('change').textContent='Continue';$('again').textContent='Rematch';$('again').title='The same battle again: same map, nations and AI';return won;}
function esTab(k){ES.tab=k;const box=$('endStats');if(!box)return;for(const b of box.querySelectorAll('.esTabs button')){const p=$('esPane-'+b.dataset.k);b.hidden=!p||!p.childElementCount;b.classList.toggle('on',b.dataset.k===k);}
  for(const p of box.querySelectorAll('.esPane'))p.hidden=p.id!=='esPane-'+k;if(k==='time')esDraw();}
// fills (or with S=null hides) the score screen under the banner
function esPage(S){S=esClean(S);esShell();let box=$('endStats');if(!box){box=document.createElement('div');box.id='endStats';$('esBan').after(box);}
  const sb=esShareBtn();ES.S=S;ES.blob=null;ES.tab='score';ES.gm=ES.gm||'a';box.innerHTML='';if(!S||!Array.isArray(S.p)||!S.p.length){box.hidden=true;if(sb)sb.hidden=true;return;}box.hidden=false;if(sb)sb.hidden=false;
  const ord=esOrder(S),tabs=document.createElement('div');tabs.className='esTabs';box.append(tabs);
  const pane=(k,t)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.k=k;b.onclick=()=>esTab(k);tabs.append(b);const s=document.createElement('section');s.className='esPane';s.id='esPane-'+k;box.append(s);return s;};
  pane('score','Score').append(esTable(S));
  // timeline: army value or money earned, one line per side, sampled every ~10 s by the sim (stSample)
  {const s=pane('time','Timeline');if(S.a&&S.a.some(a=>a&&a.length>1)){const sg=document.createElement('div');sg.className='esSeg';const nt=document.createElement('div');nt.className='esNote';
    const say=()=>{nt.textContent=ES.gm==='m'?'Money each side has earned so far.':'Value of each side\'s units in the field.';for(const b of sg.children)b.classList.toggle('on',b.dataset.m===ES.gm);};
    for(const [m,t] of [['a','Army strength'],['m','Money']]){if(m==='m'&&!(S.m&&S.m.some(a=>a&&a.length>1)))continue;const b=document.createElement('button');b.type='button';b.dataset.m=m;b.textContent=t;b.onclick=()=>{ES.gm=m;say();esDraw();};sg.append(b);}
    const c=document.createElement('canvas');c.id='esGraph';const lg=document.createElement('div');lg.className='esLeg';
    for(const i of ord){const sp=document.createElement('span'),k=document.createElement('i');k.style.setProperty('--c',S.p[i].c);sp.append(k,document.createTextNode(esWho(S,i)));lg.append(sp);}s.append(sg,c,lg,nt);if(!(S.m&&S.m.length))ES.gm='a';say();}}
  {const A=esAwards(S),s=pane('awards','Awards');if(A.length){const g=document.createElement('div');g.className='esA';for(const [t,i,w] of A){const d=document.createElement('div');d.className='esAw';d.style.setProperty('--c',S.p[i].c);d.innerHTML='<b></b><div class="who"></div><div class="what"></div>';d.querySelector('b').textContent=t;d.querySelector('.who').textContent=esWho(S,i);d.querySelector('.what').textContent=w;g.append(d);}s.append(g);}}
  pane('map','Map');   // aarPage (08b-aar) puts the after-action map here
  esTab('score');
  // the Share picture is drawn now, so tapping Share can open the share sheet straight away (iPhone needs that)
  try{const cv=esImage(S);if(cv.toBlob)cv.toBlob(b=>{if(ES.S===S)ES.blob=b;},'image/png');}catch(e){console.warn('share image',e);}}
// Esc on the score screen = one step back: to the Score tab (never straight out of the screen)
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const o=$('end');if(!o||o.hidden||!ES.tab||ES.tab==='score'||(typeof KC!=='undefined'&&KC.on))return;e.preventDefault();e.stopImmediatePropagation();esTab('score');},true);
function esDraw(){const c=$('esGraph'),S=ES.S;if(!c||!S||$('end').hidden)return;const r=c.getBoundingClientRect();if(!r.width||!r.height)return;const d=Math.min(2,window.devicePixelRatio||1);
  c.width=Math.round(r.width*d);c.height=Math.round(r.height*d);const x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);esGraph(x,S,0,0,c.width,c.height,d,ES.gm==='m'&&S.m?S.m:S.a);}
addEventListener('resize',()=>{try{esDraw();}catch(e){}});
function esNice(v){const p=Math.pow(10,Math.floor(Math.log10(Math.max(1,v))));for(const m of [1,2,2.5,5,10])if(m*p>=v)return m*p;return 10*p;}
// army-value lines, one per side (yours drawn last and thicker); sc = pixels per CSS pixel
function esGraph(x,S,x0,y0,w,h,sc,A){A=A||S.a||[];const dt=S.dt||10,T=Math.max(1,S.t||1);let mx=1;for(const a of A)for(const v of (a||[]))if(v>mx)mx=v;
  const top=esNice(mx*100/4)*4,pl=58*sc,pb=24*sc,pt=10*sc,pr=10*sc,gx=x0+pl,gy=y0+pt,gw=w-pl-pr,gh=h-pt-pb;
  x.save();x.font=`${12*sc}px system-ui,-apple-system,sans-serif`;x.textBaseline='middle';x.lineWidth=sc;
  for(let k=0;k<=4;k++){const yy=gy+gh-gh*k/4;x.strokeStyle='rgba(255,255,255,.12)';x.beginPath();x.moveTo(gx,yy);x.lineTo(gx+gw,yy);x.stroke();x.fillStyle='rgba(255,255,255,.65)';x.textAlign='right';x.fillText(esM(top*k/4),gx-6*sc,yy);}
  const mins=T/60,step=[1,2,5,10,15,20,30,60].find(s=>mins/s<=6)||60;x.textAlign='center';x.textBaseline='top';
  for(let m=0;m<=mins+1e-6;m+=step){const xx=gx+gw*(m*60/T);x.fillText(m+' min',Math.min(gx+gw-14*sc,Math.max(gx+14*sc,xx)),gy+gh+6*sc);}
  const ord=S.p.map((p,i)=>i).sort((a,b)=>(a===ME)-(b===ME));x.lineJoin='round';x.lineCap='round';
  for(const i of ord){const a=A[i];if(!a||!a.length)continue;x.strokeStyle=S.p[i].c||'#ccc';x.lineWidth=(i===ME?3.6:2.4)*sc;x.globalAlpha=i===ME?1:.9;x.beginPath();
    a.forEach((v,j)=>{const xx=gx+gw*Math.min(1,j*dt/T),yy=gy+gh-gh*Math.min(1,v*100/top);if(j)x.lineTo(xx,yy);else x.moveTo(xx,yy);});x.stroke();}
  x.restore();}
// the whole summary as one picture (1080 px wide) for Discord
function esImage(S){const W=1080,P=S.p,ord=esOrder(S),A=esAwards(S),rowH=74,awH=96,awRows=Math.ceil(A.length/2),grH=S.a&&S.a.some(a=>a&&a.length>1)?360:0;
  const H=40+120+44+rowH*P.length+(A.length?60+awRows*(awH+12):0)+(grH?70+grH:0)+96;const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const F=(wt,sz)=>`${wt} ${sz}px system-ui,-apple-system,"Segoe UI",sans-serif`;const fit=(t,mw)=>{t=String(t);if(x.measureText(t).width<=mw)return t;while(t.length>1&&x.measureText(t+'…').width>mw)t=t.slice(0,-1);return t+'…';};
  const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#141a15');g.addColorStop(1,'#0b0e0c');x.fillStyle=g;x.fillRect(0,0,W,H);
  let y=40;x.textBaseline='alphabetic';x.fillStyle='#e3b341';x.font=F(800,24);x.fillText('WORLD WAR 3 · BATTLE REPORT',40,y+24);
  const wi=P.map((p,i)=>i).filter(i=>esWin(S,i));x.fillStyle='#fff';x.font=F(800,50);x.fillText(fit(wi.length?wi.map(i=>esName(P[i])).join(' & ')+' won':'No winner',W-80),40,y+84);
  x.font=F(500,24);x.fillStyle='rgba(255,255,255,.7)';x.fillText(P.length+' sides · battle lasted '+esT(S.t),40,y+118);y+=150;
  const cols=[['Kills',p=>p.ku+p.kb],['Lost',p=>p.lu+p.lb],['Built',p=>p.b],['Destroyed',p=>esM(p.vd)],['Rank',p=>p.r]],cx=[560,660,760,900,1040];
  x.font=F(700,18);x.fillStyle='rgba(255,255,255,.6)';x.textAlign='left';x.fillText('NATION',40,y+20);x.textAlign='right';cols.forEach((k,j)=>x.fillText(k[0].toUpperCase(),cx[j],y+20));y+=44;
  for(const i of ord){const p=P[i],win=esWin(S,i);x.fillStyle=win?'rgba(227,179,65,.12)':i%2?'rgba(255,255,255,.03)':'rgba(255,255,255,.06)';x.fillRect(30,y,W-60,rowH-8);x.fillStyle=p.c;x.fillRect(30,y,8,rowH-8);
    const fl=esFlag(p.f);if(fl)try{x.drawImage(fl,54,y+(rowH-8-34)/2,57,34);}catch(e){}
    x.textAlign='left';x.fillStyle='#fff';x.font=F(700,26);x.fillText(fit(esName(p),330),126,y+32);x.font=F(500,18);x.fillStyle=win?'#e3b341':'rgba(255,255,255,.65)';
    x.fillText([win?'WINNER':p.out?'Defeated':'',i===ME?'You':p.ai?'AI':'Player'].filter(Boolean).join(' · '),126,y+56);
    x.textAlign='right';x.fillStyle='#fff';x.font=F(700,26);cols.forEach((k,j)=>x.fillText(String(k[1](p)),cx[j],y+42));y+=rowH;}
  x.textAlign='left';
  if(A.length){y+=24;x.fillStyle='#e3b341';x.font=F(800,22);x.fillText('AWARDS',40,y+22);y+=36;const bw=(W-80-16)/2;
    A.forEach(([t,i,w],k)=>{const bx=40+(k%2)*(bw+16),by=y+Math.floor(k/2)*(awH+12);x.fillStyle='rgba(227,179,65,.09)';x.fillRect(bx,by,bw,awH);x.fillStyle=P[i].c;x.fillRect(bx,by,6,awH);
      x.fillStyle='#e3b341';x.font=F(800,17);x.fillText(t.toUpperCase(),bx+20,by+26);x.fillStyle='#fff';x.font=F(700,24);x.fillText(fit(esWho(S,i),bw-36),bx+20,by+56);x.fillStyle='rgba(255,255,255,.8)';x.font=F(500,19);x.fillText(fit(w,bw-36),bx+20,by+82);});
    y+=awRows*(awH+12);}
  if(grH){y+=24;x.fillStyle='#e3b341';x.font=F(800,22);x.fillText('ARMY STRENGTH OVER TIME',40,y+22);y+=46;x.fillStyle='rgba(255,255,255,.04)';x.fillRect(40,y,W-80,grH);esGraph(x,S,40,y,W-80,grH,1.6);y+=grH;}
  x.fillStyle='rgba(255,255,255,.5)';x.font=F(500,18);x.fillText('ww3rts.pages.dev',40,H-28);return c;}
async function esShare(){const S=ES.S;if(!S)return;let b=ES.blob;
  if(!b){try{b=await new Promise(r=>esImage(S).toBlob(r,'image/png'));}catch(e){b=null;}}if(!b)return;
  const f=typeof File==='function'?new File([b],'ww3-battle-report.png',{type:'image/png'}):null;
  try{if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'World War 3 battle report'});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  // no share sheet (most PCs, the claude.ai copy): download it, and show the picture under the buttons to save by hand
  const u=URL.createObjectURL(b);try{const a=document.createElement('a');a.href=u;a.download='ww3-battle-report.png';document.body.append(a);a.click();a.remove();}catch(e){}
  let bx=$('esPrevBox');if(!bx){bx=document.createElement('div');bx.id='esPrevBox';$('endStats').append(bx);}bx.innerHTML='<p>Battle report picture: '+(TOUCHUI?'press and hold':'right-click')+' it to save or copy.</p>';const im=document.createElement('img');im.id='esPrev';im.alt='Battle report';im.src=u;bx.append(im);im.scrollIntoView({block:'nearest'});}

/* ---------- panels ---------- */
/* One language, idea 3: every button says what it beats (matchUp in 01-data is the one source). foeFac = the nation the
   buttons are compared against; ctrTick lights up the buttons that beat the enemy unit under the mouse or selected. */
function foeFac(){if(!G)return null;const t=G.teams.find(t=>t.id!==ME&&!ally(t.id,ME)&&!t.out&&t.F)||G.teams.find(t=>t.id!==ME&&!ally(t.id,ME)&&t.F);return t?t.fac:G.teams[ME].fac;}
const CTR={id:0,ks:''};
function ctrTarget(){const s=G.sel;if(s.length===1&&!s[0].dead&&!ally(s[0].team,ME)&&s[0].team>=0)return s[0];if(!mouse.in||G.place||G.aim)return null;let e=null;try{e=pickAt(mouse.x,mouse.y,false);}catch(_){}return e&&!e.dead&&e.team>=0&&!ally(e.team,ME)&&G.teams[e.team]?e:null;}
function ctrTick(){if(!G||G.over)return;const e=ctrTarget(),L=e?matchBeaters(G.teams[ME].fac,e.s,e.isB):[],ks=e?L.map(x=>x.k).join(','):'';if((e?e.id:0)===CTR.id&&ks===CTR.ks)return;CTR.id=e?e.id:0;CTR.ks=ks;const on=new Set(L.map(x=>'u_'+x.k));
  for(const b of document.querySelectorAll('#panel .btn[data-tab="units"]'))b.classList.toggle('ctr',on.has(b.id));const tb=document.querySelector('.tabs button[data-tab="units"]');if(tb)tb.classList.toggle('ctr',on.size>0);}
function btnHTML(id,name,cost,desc){return `<button class="btn" id="${id}"><span class="n"></span><span class="c"></span>${desc!=null?'<span class="d"></span>':''}<span class="q"></span><span class="p"></span></button>`;}
function buildPanels(){fitCols._k='';fitBtnNames._v=(fitBtnNames._v||0)+1;const T=G.teams[ME],el=$('panel');el.innerHTML='';const mk=(tab,id,name,cost,desc,on,onR,wide)=>{const b=document.createElement('button');b.className='btn'+(wide?' wide':'');b.id=id;b.dataset.tab=tab;
    b.innerHTML=`<span class="n"></span><span class="c"></span>${desc?'<span class="d"></span>':''}<span class="q"></span><span class="p"></span>`;b.querySelector('.n').textContent=name;b.querySelector('.c').textContent=cost;if(desc)b.querySelector('.d').textContent=desc;b.dataset.nm=name;if(desc)b.dataset.desc=desc;
    b.onclick=on;if(onR)b.oncontextmenu=e=>{e.preventDefault();onR();};if(tab==='build'||tab==='units'){const cv=document.createElement('canvas');cv.className='uic';cv.width=144;cv.height=112;try{const k=id.slice(2),x=cv.getContext('2d');if(tab==='build')UK.drawBld(x,k,144,112,bstats(T.fac,k),T.fac,true,T.color);else UK.drawUnit(x,k,144,112,T.color||'#7a8a6a',stats(T.fac,k),T.fac,true);}catch(e){}b.prepend(cv);b.classList.add('hasic');try{const k=id.slice(2);if(tab==='units'||STRUCT[k].dmg>0){const mu=UK.match(T.fac,k,foeFac(),{mini:1});if(mu){b.append(mu);b.classList.add('hasmu');}}}catch(e){}if(tab==='units'){const k=id.slice(2),qx=document.createElement('span');qx.className='qx';qx.title='Left-click: cancel one (full refund) · Shift+click: cancel 5';qx.textContent='✕';qx.onclick=e=>{e.stopPropagation();e.preventDefault();pqCancelKind(k,e.shiftKey?5:1);};b.append(qx);}}el.append(b);return b;};   /* one language 3: every button says what it beats */   /* ingameui slice 2: silhouette icon cards */
  const sub=(tab,txt)=>{const d=document.createElement('div');d.className='sub';d.dataset.tab=tab;d.textContent=txt;el.append(d);};
  const BG=[['Base',['hq','gen','barracks','factory','airfield','shipyard','depot']],['Support',['econ','radio','uplink']],['Defense',['bunker','turret','sam','coast','fort','tunnel']]],bo=[];for(const [n,L] of BG){const ks=L.filter(k=>BUILD_ORDER.includes(k));if(ks.length)bo.push([n,ks]);}const rest=BUILD_ORDER.filter(k=>!bo.some(g=>g[1].includes(k)));if(rest.length)bo.push(['Other',rest]);   /* ingameui: BUILD grouped like UNITS */
  for(const [gn,ks] of bo){sub('build',gn);for(const k of ks){const s=bstats(T.fac,k);{const bb=mk('build','b_'+k,s.name,'$'+s.cost,null,()=>{if(T.credits<s.cost||!reqMet(ME,k))return;G.aim=null;G.uaim=null;G.amove=false;G.defm=false;G.lgM=null;G._supDrag=null;G.place=G.place===k?null:k;});const pn=pwNeed(k);if(pn){bb.dataset.pw=String(pn);const sp=document.createElement('span');sp.className='pw';sp.textContent='\u26A1'+Math.abs(pn);sp.style.cssText='position:absolute;top:2px;right:3px;font-size:11px;font-weight:700;color:'+(pn<0?'#7ee08a':'#ffd24a')+';text-shadow:0 0 3px #000';bb.append(sp);}}}}
  const R=roster(T.fac);for(const c of CATS){sub('units',STRUCT[c].name);for(const k of R[c]){   /* Ayatollah/Dear Leader live on the grand map (Abdullah 23:14 "why is the ayatollah unit still in battle") */
    const s=stats(T.fac,k);mk('units','u_'+k,s.fake?'Decoy '+s.name:s.name,'$'+s.cost,null,ev=>pqAdd(k,ev&&ev.shiftKey?5:1),()=>pqCancelKind(k));}}
  const ups=upgList(T.fac);for(const c of CATS){const list=ups.filter(k=>UPG[k].at===c);if(!list.length)continue;sub('upg',STRUCT[c].name);for(const k of list){const U=UPG[k];{const ub=mk('upg','g_'+k,upgName(T.fac,k)+(U.sp?' ★':''),'$'+U.cost,U.desc,()=>doAct({t:'up',k}),null,true);ub.dataset.from=U.at;}}}
  for(const k in POWERS){if(sigBan(T.fac,k))continue;const P=powInfo(k,T.fac);mk('pow','p_'+k,P.name,'',P.desc,()=>{if(!T.pw[k]){doAct({t:'buy',k});}/* owned powers are used from the side rail / hotkey */},null,true);}
  sub('pow','Level up');for(const k in POWERS){if(sigBan(T.fac,k))continue;const P=powInfo(k,T.fac);mk('pow','pu_'+k,'▲ '+P.name,'','Raise this power to its next level: stronger, wider, shorter cooldown.',()=>doAct({t:'buy',k}),null,true);}
  /* doctrines removed (Abdullah 2026-11-14 "Remove doctrines") */
  
  try{icoWatch();}catch(e){}
  showTab(TAB);try{PQ.fk=null;PQ.sig='';PQ.tabFor='';}catch(e){}updateUI();}
// General Doctrine picker: a big touch-friendly card for the first 2 minutes, plus the buttons in the Powers tab
function docUI(T){{const ov=$('docPick');if(ov)ov.hidden=true;}return;if(!G||!T)return;const lock=Object.keys(T.gperk||{}).length>0||(G.t>GDOC_LATE&&!G.sandbox),pts=T.rank-T.spent;
  for(const d of GDOC_KEYS){setBtn('dc_'+d,{dis:lock||T.gdoc===d,done:T.gdoc===d,cost:T.gdoc===d?'Your doctrine':lock?'Locked':'Pick (free)'});for(const p of GDOC[d].perks){const b=$('dp_'+p.k);if(!b)continue;const sh=T.gdoc===d,dv=sh?'':'none';if(b.style.display!==dv){b.style.display=dv;if(sh)fitBtnNames();}if(sh){const own=!!(T.gperk&&T.gperk[p.k]);const rq=gdReq(T,p);setBtn('dp_'+p.k,{dis:own||pts<1||!rq,done:own,cost:own?'Active':!rq?'Needs '+gdName(T.fac,GDOC_PERKS[p.req]):'1 point'});}}}
  if(!G.docSent&&setup.gdoc&&!T.gdoc&&G.t>.5&&!G.sandbox){G.docSent=1;doAct({t:'doc',k:setup.gdoc});}
  let ov=$('docPick');const show=!T.gdoc&&!lock&&!T.out&&!G.sandbox&&!G.docDis&&G.t>1&&!G.over&&!G.sel.length;
  if(!show){if(ov)ov.hidden=true;return;}
  if(!ov){ov=document.createElement('div');ov.id='docPick';ov.style.cssText='pointer-events:none;position:fixed;left:50%;top:6%;transform:translateX(-50%);z-index:40;background:rgba(10,14,12,.92);border:1px solid #8a9a6a;border-radius:10px;padding:6px 8px;max-width:min(96vw,520px);font:14px system-ui,sans-serif;color:#e8eedb;box-shadow:0 4px 24px #000a;text-align:center';
    ov.innerHTML='<div style="font-weight:700;margin-bottom:4px;font-size:13px">Choose your General Doctrine <span style="font-weight:400;opacity:.7">(free, a 5-perk tree each)</span></div><div id="docBtns" style="display:flex;gap:6px;align-items:stretch"></div>';
    document.body.append(ov);const bx=ov.querySelector('#docBtns');for(const d of GDOC_KEYS){const b=document.createElement('button');b.style.cssText='pointer-events:auto;flex:1;min-height:44px;padding:4px 6px;background:#2c3a26;border:1px solid #8a9a6a;color:#f0f5e6;border-radius:8px;font:13px system-ui,sans-serif;touch-action:manipulation';b.textContent=GDOC[d].name;b.title=GDOC[d].blurb;b.onclick=()=>{doAct({t:'doc',k:d});ov.hidden=true;};bx.append(b);}
    const lb=document.createElement('button');lb.textContent='✕';lb.title='Later';lb.setAttribute('aria-label','Later');lb.style.cssText='pointer-events:auto;min-width:44px;min-height:44px;background:none;border:1px solid #667;color:#cbd;border-radius:8px';lb.onclick=()=>{G.docDis=1;ov.hidden=true;};bx.append(lb);}
  ov.hidden=false;}
// One-click powers (Abdullah 2026-10-31): a no-target power fires at once; a targeted one aims (circle follows the cursor) and left-click fires it. Hotkeys below; right-click or Esc cancels.
const POW_KEY={recon:'e',para:'c',barrage:'b',repair:'y',bb:'n',nat:'j'};   /* only the powers Battle offers (upgsimple); L = supply lines, no longer also Flares (UI audit 2026-11-14) */
function powGo(k){if(!G||G.over)return false;const T=G.teams[ME],P=T&&powInfo(k,T.fac);if(!P||!T.pw[k]||P.passive||T.pw[k].cd>0)return false;if(P.self){doAct({t:'pow',k,x:0,y:0});return true;}G.place=null;G.amove=false;G.defm=false;G.uaim=null;G.lgM=null;G._supDrag=null;G.aim=k;updateUI();return true;}
/* ---------- one-click powers: a strip of buttons always on screen; hotkey/button arms, next map click fires ---------- */
let QPSIG='',QPEL=null,QPDRAG=null,QPSEEN=null,QPRDY=null,QPTIP=null,QPTK=null,QPLP=0,QPOFF=false;
/* power rail (Abdullah 2026-10-31): square icon buttons docked on the left edge, vertically centred; full name + effect only in a tooltip (hover) / long-press (touch) */
const QPIC={flare:'<path d="M12 3v3M12 18v3M3 12h3M18 12h3M6 6l2 2M16 16l2 2M18 6l-2 2M8 16l-2 2"/><circle cx="12" cy="12" r="3"/>',recon:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 12L19 6"/>',para:'<path d="M3 11a9 8 0 0 1 18 0c-1.5-1.5-3-1.5-4.5 0-1.5-1.5-3-1.5-4.5 0-1.5-1.5-3-1.5-4.5 0C6 9.5 4.5 9.5 3 11zM4 11l8 10M20 11l-8 10M12 11v10"/>',barrage:'<path d="M14 3c4 0 7 3 7 7-3 1-6 3-8 6l-5-5c3-2 5-5 6-8z"/><path d="M8 11l-4 1-1 4 4-1M13 16l-1 4 4-1 1-4M5 19l-2 2"/><circle cx="15.5" cy="8.5" r="1.5"/>',repair:'<path d="M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-3 2-2-2z"/>',mil:'<path d="M8 21v-6l-3-3V7a2 2 0 0 1 4 0v3h1V5a2 2 0 0 1 4 0v5h1V6a2 2 0 0 1 4 0v8c0 4-2 7-6 7z"/>',bb:'<circle cx="11" cy="14" r="7"/><path d="M15 8l3-3M17 3l4 4M17 3l-1 3 2 2 3-1"/>',sanc:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><path d="M12 14v4M14 15h-3a1 1 0 0 0 0 2h2a1 1 0 0 1 0 2h-3" stroke-width="1.4"/>',nat:'<path d="M12 2l3 7 7 .6-5.3 4.7 1.7 7.2L12 17.8 5.6 21.5l1.7-7.2L2 9.6 9 9z"/>'};
function qpIcon(k){return '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(QPIC[k]||QPIC.nat)+'</svg>';}
function qpTip(k,btn){const T=G&&G.teams[ME];if(!k||!T||!btn){if(QPTIP)QPTIP.hidden=true;QPTK=null;return;}if(typeof ctipHide==='function')ctipHide();if(typeof UK!=='undefined'&&UK.tipHide)UK.tipHide();const P=powInfo(k,T.fac),hk=POW_KEY[k];
  if(!QPTIP){QPTIP=document.createElement('div');QPTIP.id='qptip';document.body.append(QPTIP);}
  const d=String(P.desc||'').split(/(?<=[.!?])\s/)[0];QPTIP.textContent='';const a=document.createElement('b');a.textContent=P.name+(hk?' ['+hk.toUpperCase()+']':'')+(P.cash?' · $'+P.cash:'');const c=document.createElement('span');c.textContent=d;QPTIP.append(a,c);
  QPTK=k;QPTIP.hidden=false;const r=btn.getBoundingClientRect();QPTIP.style.left=Math.min(innerWidth-(QPTIP.offsetWidth||220)-8,Math.round(r.right+8))+'px';QPTIP.style.top=Math.max(Math.round((QPTIP.offsetHeight||44)/2+6),Math.round(r.top+r.height/2))+'px';}
let _qpCssDone=false;
function qpUpdate(){const T=G&&G.teams[ME];if(!T)return;const ks=Object.keys(POWERS).filter(k=>T.pw[k]&&!powInfo(k,T.fac).passive);
    if(!QPEL){QPEL=document.createElement('div');QPEL.id='qpow';QPEL.innerHTML='<div class="qcol"></div><button type="button" class="qtab" aria-label="Show or hide powers"></button>';document.body.append(QPEL);QPEL._col=QPEL.querySelector('.qcol');
    try{QPOFF=localStorage.getItem('ww3qpoff')==='1';}catch(e){}
    const tb=QPEL.querySelector('.qtab');tb.textContent=QPOFF?'⚡':'‹';QPEL.classList.toggle('off',QPOFF);
    tb.onclick=()=>{QPOFF=!QPOFF;QPEL.classList.toggle('off',QPOFF);tb.textContent=QPOFF?'⚡':'‹';qpTip(null);try{localStorage.setItem('ww3qpoff',QPOFF?'1':'0');}catch(e){}};
    window.addEventListener('pointerup',e=>{const q=QPDRAG;QPDRAG=null;if(!q||!G||!G.aim||document.elementFromPoint(e.clientX,e.clientY)!==cv)return;mpos(e);const w=screenToWorld(mouse.x,mouse.y);if(w)placeOrAim(w,false);});}
  const col=QPEL._col||(QPEL._col=QPEL.querySelector('.qcol'));
  const now=Date.now();QPSEEN=QPSEEN||{};QPRDY=QPRDY||{};
  const info=ks.map(k=>{const P=powInfo(k,T.fac),w=T.pw[k],cd=Math.max(0,w.cd||0),L=Math.max(1,Math.min(3,w.lv||1)),tot=Math.max(cd,QPSEEN[k]||0,Math.round((P.cd||0)*(typeof PCD!=='undefined'?PCD[L-1]:1)));
    if(cd>0){QPSEEN[k]=Math.max(QPSEEN[k]||0,cd);QPRDY[k]=-1;}else if(QPRDY[k]===-1)QPRDY[k]=now;
    const locked=k==='bb'&&G.t<300,poor=!!P.cash&&T.credits<P.cash,pulse=cd<=0&&QPRDY[k]>0&&now-QPRDY[k]<2000;return{k,P,cd,tot,locked,poor,pulse};}).filter(o=>!(o.cd>0||o.locked));   /* ready power buttons appear in the top-left corner */
  const colH=!info.length;if(col.hidden!==colH)col.hidden=colH;
  const qpStr=document.getElementById('qpStrike'),qpH=colH&&!(qpStr&&!qpStr.hidden);if(QPEL.hidden!==qpH)QPEL.hidden=qpH;
  if(!_qpCssDone){_qpCssDone=true;if(!document.getElementById('qpcss')){const st=document.createElement('style');st.id='qpcss';st.textContent='@keyframes qpp{0%,100%{box-shadow:0 0 0 0 rgba(120,255,140,0)}50%{box-shadow:0 0 12px 4px rgba(120,255,140,.9)}}'
    +'#qpow{position:fixed;z-index:90;left:max(14px,env(safe-area-inset-left,0px));top:max(14px,env(safe-area-inset-top,0px));display:flex;flex-direction:column;align-items:flex-start;gap:6px;pointer-events:none;max-height:calc(100vh - var(--barh,180px) - 36px)}#qpow[hidden],#qpow .qcol[hidden],#qpow .qstr[hidden]{display:none!important}#qpow .qtab{display:none!important}#qpow.off .qcol:not([hidden]),#qpow.off .qstr:not([hidden]){display:flex!important}#qpow .qcol button,#qpStrike{animation:qpIn .35s cubic-bezier(.2,.9,.3,1.2)}@keyframes qpIn{from{opacity:0;box-shadow:0 0 18px 6px rgba(255,210,80,.9)}}body:has(#qpow:not([hidden])) #log{left:max(80px,calc(env(safe-area-inset-left,0px) + 80px))}'
    +'#qpow .qcol{display:flex;flex-direction:column;flex-wrap:wrap;gap:6px;max-height:inherit;align-content:flex-start}#qpow.off .qcol{display:none}'
    +'#qpow .qtab{pointer-events:auto;width:20px;height:44px;padding:0;border:1px solid #5d6b54;border-radius:0 8px 8px 0;background:rgba(24,30,22,.9);color:#cfe3c0;font:700 15px sans-serif;cursor:pointer}'
    +'#qpow .qcol button{pointer-events:auto;position:relative;overflow:hidden;width:56px;height:56px;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#d6e6c4;background:linear-gradient(160deg,#3b4636,#232b21);border:1px solid #9fc27f;border-radius:7px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.5);cursor:pointer;touch-action:manipulation}'
    +'#qpow .qcol button svg{position:relative;margin-top:-6px;pointer-events:none}#qpow .qf{position:absolute;left:0;top:0;width:100%;height:100%!important;pointer-events:none}'
    +'#qpow .qk{position:absolute;left:3px;top:2px;min-width:14px;padding:0 3px;font:800 11px/14px sans-serif;background:rgba(0,0,0,.7);color:#e8f5d8;border-radius:3px;pointer-events:none;z-index:2}'
    +'#qpow .qc{position:absolute;left:0;right:0;bottom:2px;text-align:center;font:800 11px/12px sans-serif;color:#fff;text-shadow:0 1px 2px #000;pointer-events:none;z-index:2}'
    +'#qpow .qcol button.rdy{border-color:#7dff8c}#qpow .qcol button.arm{border-color:#ea5a40;background:linear-gradient(160deg,#7a2a1c,#4a1a12)}#qpow .qcol button:disabled,#qpow .qcol button.poor{filter:grayscale(.8);opacity:.7;cursor:default}#qpow .qc.bad{color:#ff9a8a}'
    +'#qptip{position:fixed;z-index:95;transform:translateY(-50%);max-width:min(280px,60vw);padding:9px 13px;background:linear-gradient(180deg,rgba(19,25,29,.96),rgba(11,15,18,.97));backdrop-filter:blur(10px);border:1px solid rgba(195,212,224,.22);border-top:2px solid #e8c252;border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,.58),inset 0 1px 0 rgba(255,255,255,.08);color:#cfd8de;font:13px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;pointer-events:none}#qptip[hidden]{display:none}#qptip b{display:block;font:700 14px/1.2 system-ui,sans-serif;color:#f6f2e4;margin-bottom:3px}'
    +'@media(max-width:760px),(max-height:520px){#qpow .qcol button,#qpStrike{width:48px;height:48px}#qpow .qcol button svg,#qpStrike svg{width:26px;height:26px}#qpow .qcol,#qpow .qstr{gap:5px}}';document.head.append(st);}}
  const sig=info.map(o=>o.k+(G.aim===o.k?'*':'')+(o.cd>0?Math.ceil(o.cd):'')+(o.pulse?'p':'')+(o.poor?'$':'')+(o.locked?'L':'')).join();if(sig===QPSIG)return;QPSIG=sig;col.innerHTML='';
  info.forEach(({k,P,cd,tot,locked,poor,pulse})=>{const hk=POW_KEY[k],b=document.createElement('button'),off=cd>0||locked;b.type='button';b.setAttribute('aria-label',P.name);
    b.className=(G.aim===k?'arm ':'')+(!off&&!poor?'rdy ':'')+(poor?'poor':'');if(pulse)b.style.animation='qpp .5s 3';
    const f=document.createElement('div');f.className='qf';f.style.height=(cd>0?Math.min(100,100*cd/tot):0)+'%';f.style.background=cd>0?'conic-gradient(rgba(0,0,0,.68) '+Math.round(360*Math.min(1,cd/tot))+'deg,transparent 0)':'none';b.append(f);
    b.insertAdjacentHTML('beforeend',qpIcon(k));
    if(hk){const kb=document.createElement('span');kb.className='qk';kb.textContent=hk.toUpperCase();b.append(kb);}
    const m=document.createElement('span');m.className='qc'+(poor&&!off?' bad':'');m.textContent=cd>0?Math.ceil(cd)+'s':locked?'🔒 5:00':P.cash?'$'+P.cash:'';b.append(m);
    b.dataset.pow=k;b.dataset.cd=Math.ceil(cd);b.disabled=off;
    b.onpointerenter=e=>{if(e.pointerType==='mouse')qpTip(k,b);};b.onpointerleave=e=>{if(e.pointerType==='mouse')qpTip(null);};
    b.onpointerdown=e=>{e.preventDefault();if(e.pointerType==='mouse'||e.pointerType===''){QPDRAG=P.self?null:k;powGo(k);return;}
      /* touch/pen: fire on release; holding ~0.45 s shows the name + effect instead */
      QPLP=0;const t0=setTimeout(()=>{QPLP=1;qpTip(k,b);setTimeout(()=>{if(QPTK===k)qpTip(null);},3500);},450);
      const cx=()=>{clearTimeout(t0);b.removeEventListener('pointerup',up);b.removeEventListener('pointercancel',cx);};
      const up=()=>{cx();if(!QPLP){QPDRAG=P.self?null:k;powGo(k);}};b.addEventListener('pointerup',up);b.addEventListener('pointercancel',cx);};
    col.append(b);});
  if(QPTK){const bb=col.querySelector('[data-pow="'+QPTK+'"]');qpTip(bb?QPTK:null,bb);}}
function showTab(t){TAB=t;const pn=$('panel');if(pn)pn.scrollLeft=0;document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===t));document.querySelectorAll('#panel>[data-tab]').forEach(b=>b.hidden=b.dataset.tab!==t);fitBtnNames();}
// phones: a command-button name that still doesn't fit in two lines gets a smaller font (down to 8.5 px) instead of "…"
const PHONE_BAR=typeof matchMedia==='function'?matchMedia('(max-width:560px),(max-width:760px) and (min-height:521px),(max-height:520px)'):null;
function fitBtnNames(){const pn=$('panel');if(!pn)return;const on=PHONE_BAR&&PHONE_BAR.matches;fitCols(pn,on);const wKey=(pn.clientWidth|0)+'|'+(on?1:0)+'|'+TAB+'|'+(fitBtnNames._v|0);
  for(const n of pn.querySelectorAll('.btn:not([hidden]) .n')){const b=n.parentNode,nm=b.dataset.nm||n.textContent,fk=nm+'|'+wKey;if(n.dataset.fk===fk)continue;n.style.fontSize='';n.style.overflowWrap='';if(b.dataset.nm&&n.textContent!==b.dataset.nm)n.textContent=b.dataset.nm;if(!n.clientWidth)continue;let f=parseFloat(getComputedStyle(n).fontSize)||11;const fmin=on?10:12;while(f>fmin&&(n.scrollHeight>n.clientHeight+1||n.scrollWidth>n.clientWidth+1)){f-=.5;n.style.fontSize=f+'px';}const sh=on&&PHONE_NM[n.textContent];if(sh&&(n.scrollHeight>n.clientHeight+1||n.scrollWidth>n.clientWidth+1))n.textContent=sh;if(n.scrollWidth>n.clientWidth+1)n.style.overflowWrap='anywhere';n.dataset.fk=fk;}
  for(const c of pn.querySelectorAll('.btn:not([hidden]) .c')){const fk=c.textContent+'|'+wKey;if(c.dataset.fk===fk)continue;if(c.clientWidth){fitText(c,on?9.5:11);c.dataset.fk=fk;}}
  for(const el of [$('facname'),...document.querySelectorAll('#side .sup .lbl>span:first-child')]){if(!el)continue;const fk=el.textContent+'|'+wKey;if(el.dataset.fk===fk)continue;if(el.clientWidth){fitText(el,10);el.dataset.fk=fk;}}}
// a one-line label that doesn't fit gets a smaller font (down to min px) instead of "…"
function fitText(el,min){if(!el)return;const cw=el.clientWidth;if(!cw)return;const k=(el.textContent||'')+'|'+min+'|'+(el.parentElement?el.parentElement.clientWidth:0);if(el._ftK===k)return;el._ftK=k;el.style.fontSize='';if(el.scrollWidth<=cw+1)return;let f=parseFloat(getComputedStyle(el).fontSize)||13;while(f>min&&el.scrollWidth>el.clientWidth+1){f-=.5;el.style.fontSize=f+'px';}}
// the command grid shows whole buttons only: the button width is stretched a little so a whole number of columns fills
// the grid (no last column half hidden at the edge or under the panel beside it), the building labels between them counted
const BW_MIN={up:80,land:100,desk:150};
function fitCols(pn){const W=pn.clientWidth;if(!W)return;const up=matchMedia('(max-width:560px),(max-width:760px) and (min-height:521px)').matches,land=!up&&matchMedia('(max-height:520px)').matches;
  const ck=W+'|'+(up?1:0)+'|'+(land?1:0)+'|'+TAB+'|'+(fitBtnNames._v|0);if(fitCols._k===ck)return;fitCols._k=ck;
  const base=up?BW_MIN.up:land?BW_MIN.land:BW_MIN.desk;
  const P=pn.getBoundingClientRect();for(let k=0;k<2;k++){let subW=0;for(const d of pn.querySelectorAll('.sub:not([hidden])')){const r=d.getBoundingClientRect();if(r.left-P.left+pn.scrollLeft<W)subW+=r.width+3;}
    const w=W-subW,cols=Math.max(1,Math.floor((w+3)/(base+3))),bw=Math.min(base*1.45,Math.floor(((w+3)/cols-3)*4)/4);pn.style.setProperty('--bw',bw+'px');}}
const PHONE_NM={'Hetman Sahaidachny Frigate':'Sahaidachny Frigate'}; // phones only, when even the smallest font can't fit the full name (the tooltip keeps it)
addEventListener('resize',()=>{fitCols._k='';fitBtnNames._v=(fitBtnNames._v||0)+1;clearTimeout(fitBtnNames.t);fitBtnNames.t=setTimeout(fitBtnNames,150);});
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{if(barMin())barMin(false);showTab(b.dataset.tab);});
function specLock(T,k){return k==='champ'?T.rank<HERO_RANK:(k===T.F.special||k==='ew'||SIGU[k])&&T.rank<SPEC_RANK;}
const _ftQ=new Map();let _ftRaf=0;
function _ftFlush(){_ftRaf=0;if(!_ftQ.size)return;_ftQ.forEach((m,el)=>{if(el.isConnected)fitText(el,m);});_ftQ.clear();}
function fitTextDefer(el,min){if(!el)return;_ftQ.set(el,min);if(!_ftRaf&&typeof requestAnimationFrame==='function')_ftRaf=requestAnimationFrame(_ftFlush);}
// the full text of a button (what it does, what it needs, what it counters) lives in data-tip and shows in the command
// tooltip (hover with a mouse; tap or long-press on a touch screen) instead of on the button itself
function setBtn(id,o){const b=$(id);if(!b)return;
  const dis=!!o.dis,on=!!o.on,done=!!o.done,rdy=!!o.rdy,t=o.title||'',qn=o.q?String(o.q).replace(/^×/,''):'';
  const pr=Math.min(1,Math.max(0,o.p||0)),key=(pr>0||o.q)?Math.round(pr*100)+1:0,cs=o.cost!=null?String(o.cost):null;
  const sk=((dis?1:0)|(on?2:0)|(done?4:0)|(rdy?8:0))+'|'+(cs===null?'':cs)+'|'+qn+'|'+key+'|'+t;
  if(b._sk===sk&&CTIP.b!==b)return;b._sk=sk;
  if(b.disabled!==dis)b.disabled=dis;
  const ce=b._c!==undefined?b._c:(b._c=b.querySelector('.c'));
  const qe=b._q!==undefined?b._q:(b._q=b.querySelector('.q'));
  const pe=b._p!==undefined?b._p:(b._p=b.querySelector('.p'));
  if(cs!==null&&ce&&ce.textContent!==cs){ce.textContent=cs;if(!b.hidden&&b.dataset.tab===TAB)fitTextDefer(ce,PHONE_BAR&&PHONE_BAR.matches?7.5:8.5);}
  if(qe&&qe.textContent!==qn)qe.textContent=qn;
  if(b.classList.contains('hasq')!==!!qn)b.classList.toggle('hasq',!!qn);
  /* Zero Hour build clock: a dark sector that sweeps away clockwise as the item completes (one conic-gradient, rewritten only when the whole percent changes) */
  if(pe&&pe._k!==key){pe._k=key;pe.style.width=key?'100%':'0';pe.style.setProperty('background',key?'conic-gradient(transparent '+((key-1)*3.6).toFixed(1)+'deg,rgba(0,0,0,.62) 0)':'none','important');}
  if(b.classList.contains('on')!==on)b.classList.toggle('on',on);
  if(b.classList.contains('done')!==done)b.classList.toggle('done',done);
  if(b.classList.contains('rdy')!==rdy)b.classList.toggle('rdy',rdy);
  if(b.dataset.tip!==t){b.dataset.tip=t;b.setAttribute('aria-label',[b.dataset.nm,b.dataset.desc,t].filter(Boolean).join('. '));}
  if(CTIP.b===b&&CTIP.sig!==(CTIP.sig=b.id+'|'+b.dataset.tip+'|'+(ce?ce.textContent:'')+'|'+(qe?qe.textContent:'')))ctipFill(b);}
const CTIP={el:null,b:null,hideT:0,lp:null,eat:0};
function ctipEl(){if(!CTIP.el){const d=document.createElement('div');d.id='ctip';d.hidden=true;d.setAttribute('role','tooltip');document.body.append(d);CTIP.el=d;}return CTIP.el;}
function ctipFill(b){const d=ctipEl();d.innerHTML='';const ne=b.querySelector('.n'),ce=b.querySelector('.c'),qe=b.querySelector('.q'),ke=b.querySelector('kbd');
  const hd=document.createElement('div');hd.className='ct-hd';const n=document.createElement('b');n.textContent=b.dataset.nm||(ne&&ne.textContent)||b.getAttribute('aria-label')||'';hd.append(n);
  const meta=[ce&&ce.textContent,qe&&qe.textContent?'queued '+qe.textContent:'',b.dataset.hk||(ke&&ke.textContent)||''].filter(Boolean).join(' · ');
  if(meta){const c=document.createElement('span');c.className='tc';c.textContent=meta;hd.append(c);}d.append(hd);
  let tip=b.dataset.tip||'';if(tip){if(TOUCHUI)tip=tip.replace(/Right-click/g,'Tap').replace(/right-click/g,'tap');else if(leftOrders())tip=tip.replace(/Right-click/g,'Click').replace(/right-click/g,'click');}
  const pm=/^(Gives power:\s*\d+|Needs power:\s*\d+)\.\s*/i.exec(tip);
  if(pm){const pw=document.createElement('div');pw.className='ct-pw '+(/^Gives/i.test(pm[1])?'pos':'neg');pw.textContent='\u26A1 '+pm[1];d.append(pw);tip=tip.slice(pm[0].length);}
  if(b.dataset.desc){const s=document.createElement('span');s.className='td';s.textContent=b.dataset.desc;d.append(s);}
  if(tip){const s=document.createElement('span');const isWarn=/^Requires\s/i.test(tip)||(b.disabled&&/^(Requires|Unlocks at|Not available|This faction has no|A new leader can be chosen|Nothing to cancel|Select combat units)/i.test(tip));s.className=isWarn?'tw':'td';s.textContent=tip;d.append(s);}
  if(G&&(b.dataset.tab==='units'||b.dataset.tab==='build'))try{const mu=UK.match(G.teams[ME].fac,b.id.slice(2),foeFac());if(mu)d.append(mu);}catch(e){}}
function ctipShow(b,ms){const d=ctipEl();clearTimeout(CTIP.hideT);if(typeof UK!=='undefined'&&UK.tipHide)UK.tipHide();if(typeof qpTip==='function')qpTip(null);CTIP.b=b;ctipFill(b);d.hidden=false;
  const r=b.getBoundingClientRect(),w=d.offsetWidth;d.style.left=Math.max(10,Math.min(innerWidth-w-10,Math.round(r.left+r.width/2-w/2)))+'px';
  const sd=$('side');let topEdge=sd&&!sd.hidden?sd.getBoundingClientRect().top:(r.height>0?r.top:innerHeight-180);if(r.width>0&&r.height>0)topEdge=Math.min(topEdge,r.top);
  const od=b.closest&&b.closest('.orddock');if(od){const or=od.getBoundingClientRect();if(or.width>0&&or.height>0)topEdge=Math.min(topEdge,or.top);}
  for(const id of ['zhTop','barGrip','zhStar']){const e=document.getElementById(id);if(e&&!e.hidden){const er=e.getBoundingClientRect();if(er.width>0&&er.height>0)topEdge=Math.min(topEdge,er.top);}}
  const hl=document.getElementById('tutHL');if(hl&&hl.style.display!=='none'&&hl.classList.contains('box')){const hr=hl.getBoundingClientRect();if(hr.width>0&&hr.top>=topEdge-60)topEdge=Math.min(topEdge,hr.top-28);}
  const bot=Math.round(innerHeight-topEdge+12);d.style.bottom=Math.max(10,Math.min(bot,Math.max(10,innerHeight-d.offsetHeight-10)))+'px';
  if(ms)CTIP.hideT=setTimeout(ctipHide,ms);}
function ctipHide(){clearTimeout(CTIP.hideT);CTIP.b=null;if(CTIP.el)CTIP.el.hidden=true;}
// which command button is under a point (disabled buttons let events through to the grid, so look them up by position)
function btnAt(x,y,tgt){
  if(tgt&&tgt.closest){const b=tgt.closest('#panel>.btn,#info .orddock:not(.empty) button');if(b&&!b.hidden&&b.style.display!=='none')return b;}
  for(const b of document.querySelectorAll('#info .orddock:not(.empty) button')){if(b.hidden||b.style.display==='none')continue;const r=b.getBoundingClientRect();if(r.width>0&&r.height>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return b;}
  const pn=$('panel');if(pn)for(const b of pn.children){if(!b.classList.contains('btn')||b.hidden||b.style.display==='none')continue;const r=b.getBoundingClientRect();if(r.width>0&&r.height>0&&x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return b;}
  return null;}
{const pn=$('panel'),sd=$('side')||pn;
  sd.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const b=btnAt(e.clientX,e.clientY,e.target);if(b&&b!==CTIP.b)ctipShow(b);else if(!b&&CTIP.b)ctipHide();});
  sd.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')ctipHide();});
  // touch: a long press shows the full description without pressing the button; a tap presses it and shows it briefly
  pn.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;const b=btnAt(e.clientX,e.clientY,e.target);if(!b)return;clearTimeout(CTIP.lp&&CTIP.lp.t);const L={x:e.clientX,y:e.clientY,b,fired:false};L.t=setTimeout(()=>{L.fired=true;ctipShow(b);try{navigator.vibrate&&navigator.vibrate(12);}catch(_){}},450);CTIP.lp=L;});
  pn.addEventListener('pointermove',e=>{const L=CTIP.lp;if(L&&e.pointerType!=='mouse'&&Math.hypot(e.clientX-L.x,e.clientY-L.y)>10){clearTimeout(L.t);CTIP.lp=null;}});
  const up=e=>{const L=CTIP.lp;if(!L||e.pointerType==='mouse')return;clearTimeout(L.t);CTIP.lp=null;if(L.fired){CTIP.eat=performance.now();if(CTIP.b)CTIP.hideT=setTimeout(ctipHide,2500);}else if(e.type==='pointerup'&&L.b)ctipShow(L.b,2600);};
  pn.addEventListener('pointerup',up);pn.addEventListener('pointercancel',up);
  // after a long press the finger lifts: swallow the click (and the long-press context menu) so nothing is bought
  pn.addEventListener('click',e=>{if(CTIP.eat&&performance.now()-CTIP.eat<1000){CTIP.eat=0;e.stopPropagation();e.preventDefault();}},true);
  pn.addEventListener('contextmenu',e=>{if((CTIP.lp&&CTIP.lp.fired)||CTIP.eat&&performance.now()-CTIP.eat<1000){e.stopPropagation();e.preventDefault();}},true);
  // mouse wheel scrolls the command grid sideways
  pn.addEventListener('wheel',e=>{if(pn.scrollWidth<=pn.clientWidth+1||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;e.preventDefault();pn.scrollLeft+=(e.deltaMode===1?e.deltaY*33:e.deltaY);},{passive:false});
  pn.addEventListener('scroll',()=>{if(CTIP.b&&!CTIP.lp)ctipHide();},{passive:true});}
function renderAllies(){const el=$('allyBox');if(!el||!G)return;const T=G.teams[ME];const A=G.teams.filter(O=>O.id!==ME&&ally(O.id,ME)&&!O.out);const hid=!A.length||!!G.sandbox;if(el.hidden!==hid)el.hidden=hid;if(hid)return;
  const key=A.map(O=>O.id).join(',');if(el.dataset.k!==key){el.dataset.k=key;el.innerHTML='<div class="lbl"><span>Allies</span><span id="allyt" style="font:12px var(--mono);color:var(--dim)">send money</span></div>';el._sms=[];el._btns=[];
    for(const O of A){const r=document.createElement('div');r.className='ar';r.innerHTML=`<b style="color:${O.color}">${typeof cbGlyph==='function'&&cbGlyph(O.id)?cbGlyph(O.id)+' ':''}${O.F.name}</b>`+(GDOC[O.gdoc]?` <small style="opacity:.7">${GDOC[O.gdoc].short}</small>`:'');const sm=document.createElement('small');sm.dataset.c=O.id;r.append(sm);el._sms.push(sm);
      for(const v of [250,1000,'½']){const b=document.createElement('button');b.textContent=v==='½'?'Half':'+$'+v;b.dataset.v=v;b.title=v==='½'?'Send half of your money (10% fee, arrives after 4 s)':`Send $${v} (10% fee, arrives after 4 s)`;b.onpointerdown=ev=>{ev.preventDefault();const amt=v==='½'?Math.floor(G.teams[ME].credits/2):v;doAct({t:'give',to:O.id,amt});};r.append(b);el._btns.push(b);}el.append(r);}}
  const sms=el._sms||el.querySelectorAll('small[data-c]');for(let i=0;i<sms.length;i++){const sm=sms[i],O=G.teams[+sm.dataset.c],tx='$'+Math.floor(O.credits);if(sm.textContent!==tx)sm.textContent=tx;}
  const btns=el._btns||el.querySelectorAll('button');for(let i=0;i<btns.length;i++){const b=btns[i],d=b.dataset.v==='½'?T.credits<100:T.credits<+b.dataset.v;if(b.disabled!==d)b.disabled=d;}}
// Sanctions & Mourning banners: stack cleanly below #hudBar / #cqBn / #swBanner so top-center HUD never overlaps
let _thbT=-1,_thbY=40,_thbW=0,_thbH=0;
function topHudBottom(force){const now=performance.now();if(!force&&_thbT>=0&&now-_thbT<250&&_thbW===innerWidth&&_thbH===innerHeight)return _thbY;_thbT=now;_thbW=innerWidth;_thbH=innerHeight;let y=40;for(const id of ['hudBar','cqBn','swBanner']){const n=document.getElementById(id);if(n&&!n.hidden&&n.style.display!=='none'&&n.style.visibility!=='hidden'){const r=n.getBoundingClientRect();if(r.height>0)y=Math.max(y,Math.ceil(r.bottom+4));}}return _thbY=y;}
function mournBanner(T){let el=$('mournB');const left=(T.mart||0)>G.t?Math.ceil(T.mart-G.t):0;if(!left){if(el&&!el.hidden)el.hidden=true;return;}if(!el){el=document.createElement('div');el.id='mournB';el.style.cssText='position:fixed;z-index:53;left:50%;top:114px;transform:translateX(-50%);padding:6px 14px;background:linear-gradient(180deg,rgba(24,26,30,.94),rgba(14,16,20,.96));backdrop-filter:blur(8px);color:#f2f5f7;font:700 13px system-ui,sans-serif;border:1px solid rgba(255,255,255,.28);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.5);pointer-events:none;text-align:center;max-width:min(680px,calc(100vw - 260px))';document.body.append(el);}const wasH=el.hidden;let y=topHudBottom(wasH);const sb=$('sancB');if(sb&&!sb.hidden)y=Math.max(y,Math.ceil(sb.getBoundingClientRect().bottom+6));const yp=y+'px';if(el.hidden)el.hidden=false;if(el.style.top!==yp)el.style.top=yp;const t='Mourning: '+left+' s · no fear · +15% damage';if(el.textContent!==t)el.textContent=t;}
function sancBanner(T){let el=$('sancB');const left=T.sanc>G.t?Math.ceil(T.sanc-G.t):0;
  if(!left){if(el&&!el.hidden)el.hidden=true;return;}
  if(!el){el=document.createElement('div');el.id='sancB';el.style.cssText='position:fixed;z-index:53;left:50%;top:114px;transform:translateX(-50%);padding:6px 14px;background:linear-gradient(180deg,rgba(140,22,26,.94),rgba(95,14,18,.96));backdrop-filter:blur(8px);color:#ffecea;font:700 13px system-ui,sans-serif;border:1px solid rgba(255,138,128,.55);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.5);pointer-events:none;text-align:center;max-width:min(680px,calc(100vw - 260px))';document.body.append(el);}
  const yp=topHudBottom(el.hidden)+'px';if(el.hidden)el.hidden=false;if(el.style.top!==yp)el.style.top=yp;const t='SANCTIONED · income −'+(T.upg.smug?8:20)+'% · '+left+' s'+(T.upg.smug?' · smuggling routes open':'');if(el.textContent!==t)el.textContent=t;}
// Cancel (Abdullah 2026-10-31): one button + Backspace/Delete. Placing a building -> stop placing; a production building with a queue
// -> remove its last item (refunded; Shift = 5); a builder / unfinished building -> cancel it (refunded).
function cancelInfo(){if(!G||G.over)return null;if(G.place)return{k:'place',tip:'Stop placing the building'};const T=G.teams[ME];
  for(const e of G.sel){if(e.dead||e.team!==ME)continue;
    if(e.isB&&e.built>=1&&CATS.includes(e.kind)&&e.q&&e.q.length)return{k:'q',tip:'Remove the last queued item of this building and refund it (Shift: 5)'};
    const b=e.isB?e:e.kind==='dozer'&&e.order&&e.order.type==='build'?e.order.target:null;
    if(b&&b.isB&&!b.dead&&b.team===ME&&b.built<1&&b.kind!=='hq')return{k:'bld',tid:b.id,tip:'Cancel the unfinished building and get the money back'};}
  return null;}
function doCancel(sh){const c=cancelInfo();if(!c)return false;
  if(c.k==='place'){G.place=null;TC.pick=null;}
  else if(c.k==='q')pqCancelLast(sh);
  else doAct({t:'cb',tid:c.tid});
  try{sfxUI(380);}catch(_){}updateUI();return true;}
/* Campaign (grand) battle: army only — no build/units/upgrade/power tabs, no money, no tax (Abdullah 2026-11-07 21:21). */
// BUILD tab only while a Construction Vehicle is selected (C&C Generals; Abdullah 2026-11-14 "You can only build a building using the construction vehicle")
function dozerTab(){const has=!!(G&&G.sel.some(u=>u.kind==='dozer'&&u.team===ME&&!u.dead)),tb=(dozerTab._tb&&dozerTab._tb.isConnected)?dozerTab._tb:(dozerTab._tb=document.querySelector('.tabs button[data-tab="build"]'));if(!tb)return;const was=dozerTab.had;dozerTab.had=has;if(tb.hidden!==!has)tb.hidden=!has;if(has&&!was)showTab('build');else if(!has){if(G.place)G.place=null;if(TAB==='build')showTab('units');}}
/* sweepfixB (2026-11-13): the order buttons read as icon + whole word + hotkey chip, and every order row the selection can use
   (army orders, dig in / fortification line / fix vehicles, road tools) sits in ONE dock above the command bar, never stacked rows */
/* sweepfixB: on PC the nation nameplate is a one-line caption on the minimap's top edge (full name, the nation's color), so
   it never wraps into the cash readout; small screens keep it in the header row where it started */
function plateHome(fn){const st=$('sideTop'),desk=innerWidth>760&&innerHeight>520;if(!st)return;if(!fn._home&&fn.parentElement!==st)fn._home=[fn.parentElement,fn.previousElementSibling];if(desk&&fn.parentElement!==st)st.append(fn);else if(!desk&&fn._home&&fn.parentElement===st){const [hd,pv]=fn._home;if(pv&&pv.parentElement===hd)pv.after(fn);else hd.prepend(fn);}}
const ORD_O={'⚔':'atk','🛡':'grd','✓ 🛡':'grd','■':'stp','↩':'ret','⛏':'dig','✕':'cnl','⬆':'fly','⬇':'fly','🔧':'fix','🧹':'clr','✹':'mine','⛔':'ckpt','💣':'demo','💥':'demo','🌉':'fixb','≋':'pont','📦':'alift','⚑':'rally','▣':'same','⛽':'fuel','☁':'cloud','🛠':'repst','🚀':'swarm','🔥':'wp','⚡':'ewjam','⚓':'navb','✈':'airpat','◎':'radscan','🔫':'mrws','⛨':'maps','📡':'mcmd','🎯':'target','✦':'cluster','⏱':'timer','🪂':'alift','↻':'fuel'};
const ICON_SVG={"atk": "<svg viewBox='0 0 48 48' fill='none' stroke='#ff6a50' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='24' r='13'/><path d='M24 4v10M24 34v10M4 24h10M34 24h10'/><circle cx='24' cy='24' r='2.6' fill='#ff6a50'/></svg>", "grd": "<svg viewBox='0 0 48 48' fill='none' stroke='#6fbaff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 5l15 5v11c0 10-6.5 17-15 22C15.5 38 9 31 9 21V10z'/><path d='M17 24l5 5 9-10'/></svg>", "stp": "<svg viewBox='0 0 48 48' fill='none' stroke='#ffb43a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M17 5h14l12 12v14L31 43H17L5 31V17z'/><path d='M16 24h16'/></svg>", "ret": "<svg viewBox='0 0 48 48' fill='none' stroke='#ffe066' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M26 12L14 24l12 12'/><path d='M38 12L26 24l12 12'/></svg>", "dig": "<svg viewBox='0 0 48 48' fill='none' stroke='#9be070' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M33 6l7 7'/><path d='M36.5 9.5L22 24'/><path d='M22 24l-4-4-9 9c-3 3-3 8 0 10s7 3 10 0l9-9z' fill='rgba(155,224,112,.25)'/></svg>", "cnl": "<svg viewBox='0 0 48 48' fill='none' stroke='#e07a6a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M12 12l24 24M36 12L12 36'/></svg>", "fly": "<svg viewBox='0 0 48 48' fill='none' stroke='#8fe6ff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 5v34M24 5l-6 8M24 5l6 8'/><path d='M8 30l16-7 16 7'/><path d='M17 41l7-3 7 3'/></svg>", "fix": "<svg viewBox='0 0 48 48' fill='none' stroke='#9fd8ff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M30 6a9 9 0 0 0-8 12L8 32a4 4 0 0 0 6 6l14-14a9 9 0 0 0 12-8l-6 2-4-4z'/></svg>", "clr": "<svg viewBox='0 0 48 48' fill='none' stroke='#e6c27a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M30 6L20 24'/><path d='M12 26h18l4 16H8z'/><path d='M16 32v8M22 32v8M28 32v8'/></svg>", "mine": "<svg viewBox='0 0 48 48' fill='none' stroke='#ff8a5a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='26' r='9'/><path d='M24 9v6M24 37v6M7 26h6M35 26h6M12 14l4 4M36 14l-4 4'/></svg>", "ckpt": "<svg viewBox='0 0 48 48' fill='none' stroke='#ffcc4a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M6 22h36v8H6z'/><path d='M10 22v18M38 22v18'/><path d='M14 22l6 8M26 22l6 8'/></svg>", "demo": "<svg viewBox='0 0 48 48' fill='none' stroke='#ff6a48' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 4l4 10 10-4-4 10 10 4-10 4 4 10-10-4-4 10-4-10-10 4 4-10-10-4 10-4-4-10 10 4z'/></svg>", "fixb": "<svg viewBox='0 0 48 48' fill='none' stroke='#8fe6c8' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 30h40'/><path d='M8 30c4-12 28-12 32 0'/><path d='M14 30v10M34 30v10'/></svg>", "pont": "<svg viewBox='0 0 48 48' fill='none' stroke='#7fd0ff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 34c5-4 9-4 14 0s9 4 14 0 9-4 12 0'/><path d='M8 26h32'/><path d='M12 26v6M20 26v6M28 26v6M36 26v6'/></svg>", "alift": "<svg viewBox='0 0 48 48' fill='none' stroke='#e8d48a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M10 18h28v20H10z'/><path d='M10 18l14-8 14 8'/><path d='M24 18v20'/></svg>", "rally": "<svg viewBox='0 0 48 48' fill='none' stroke='#7ee88f' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M14 42V6'/><path d='M14 8h22l-5 7 5 7H14'/></svg>", "wall": "<svg viewBox='0 0 48 48' fill='none' stroke='#c9b27a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M4 36h40'/><path d='M6 36c0-6 4-9 9-9s9 3 9 9M24 36c0-6 4-9 9-9s9 3 9 9'/><path d='M14 27c0-5 4-8 10-8s10 3 10 8'/></svg>", "repst": "<svg viewBox='0 0 48 48' fill='none' stroke='#74d08f' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><rect x='8' y='14' width='32' height='26' rx='4'/><path d='M24 19v16M16 27h16M16 14V9h16v5'/></svg>", "swarm": "<svg viewBox='0 0 48 48' fill='none' stroke='#ff965a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M12 36L26 10l4 4L16 40zM26 38L38 16l4 4L30 42zM8 22l10-12 3 3L11 25z'/></svg>", "wp": "<svg viewBox='0 0 48 48' fill='none' stroke='#ffd466' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 6c4 8 11 12 11 21a11 11 0 1 1-22 0c0-5 3-10 6-13 0 4 2 6 5 6-2-5 0-10 0-14z'/></svg>", "ewjam": "<svg viewBox='0 0 48 48' fill='none' stroke='#6fc3ff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M27 5L11 26h12l-3 17 17-21H25z'/></svg>", "navb": "<svg viewBox='0 0 48 48' fill='none' stroke='#ffae52' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='11' r='4'/><path d='M24 15v23M16 20h16M10 30a14 14 0 0 0 28 0'/><path d='M8 28l2 2 3-3M40 28l-2 2-3-3'/></svg>", "airpat": "<svg viewBox='0 0 48 48' fill='none' stroke='#6fd4ff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 6l5 14 13 6-13 3-3 12-2-7-2 7-3-12-13-3 13-6z'/><circle cx='24' cy='24' r='19' stroke-dasharray='5 5' stroke-opacity='.55'/></svg>", "radscan": "<svg viewBox='0 0 48 48' fill='none' stroke='#ff9e42' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='24' r='4' fill='#ff9e42'/><path d='M24 24L40 12'/><path d='M13 13a16 16 0 0 1 22 0M10 35a20 20 0 0 1 0-22'/><path d='M36 10a22 22 0 0 1 6 14'/></svg>", "mrws": "<svg viewBox='0 0 48 48' fill='none' stroke='#e6d27a' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='24' r='9'/><path d='M24 5v10M24 33v10M5 24h10M33 24h10'/></svg>", "maps": "<svg viewBox='0 0 48 48' fill='none' stroke='#74d08f' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 6l14 6v11c0 10-6 16-14 20-8-4-14-10-14-20V12z'/><path d='M14 20h20M16 28h16'/></svg>", "mcmd": "<svg viewBox='0 0 48 48' fill='none' stroke='#7fb8e6' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 40V18'/><circle cx='24' cy='15' r='3.5'/><path d='M14 24a12 12 0 0 1 0-18M34 6a12 12 0 0 1 0 18'/></svg>", "cloud": "<svg viewBox='0 0 48 48' fill='none' stroke='#d5e2ea' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M14 34h21a8 8 0 0 0 1-16 11 11 0 0 0-21-2A7 7 0 0 0 14 34z'/></svg>", "same": "<svg viewBox='0 0 48 48' fill='none' stroke='#a8d8ff' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><rect x='8' y='8' width='13' height='13' rx='2'/><rect x='27' y='8' width='13' height='13' rx='2'/><rect x='8' y='27' width='13' height='13' rx='2'/><rect x='27' y='27' width='13' height='13' rx='2'/></svg>", "fuel": "<svg viewBox='0 0 48 48' fill='none' stroke='#f2c94c' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M10 40V10a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v30H10z'/><path d='M14 14h12v9H14zM30 16l6 4v12a3 3 0 0 1-6 0'/></svg>", "target": "<svg viewBox='0 0 48 48' fill='none' stroke='#ff7c54' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='24' r='16'/><circle cx='24' cy='24' r='9'/><circle cx='24' cy='24' r='3' fill='#ff7c54'/><path d='M24 4v6M24 38v6M4 24h6M38 24h6'/></svg>", "cluster": "<svg viewBox='0 0 48 48' fill='none' stroke='#f2cb5c' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><path d='M24 6l4 10 10 4-10 4-4 10-4-10-10-4 10-4z'/><circle cx='12' cy='36' r='3'/><circle cx='36' cy='36' r='3'/><circle cx='36' cy='12' r='2.5'/></svg>", "timer": "<svg viewBox='0 0 48 48' fill='none' stroke='#8fe6c8' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'><circle cx='24' cy='27' r='14'/><path d='M18 6h12M24 6v7M24 27l7-6'/></svg>"};   /* order icons drawn inline (no image decode = no flicker when the bar is rebuilt; Abdullah 2026-11-14 21:28) */
 function ordLab(b,ic,w,k){b.textContent='';{let o=ORD_O[ic]||ORD_O[String(ic).replace(/^✓\s*/,'').replace(/\uFE0F/g,'')];if(o==='dig'&&/Fortification/i.test(w))o='wall';if(o==='maps'&&/Mine/i.test(w))o='mine';if(o)b.dataset.o=o;}const i=document.createElement('i');if(b.dataset.o&&ICON_SVG[b.dataset.o])i.innerHTML=ICON_SVG[b.dataset.o];else i.textContent=ic;b.append(i,document.createTextNode(w));if(k){const q=document.createElement('kbd');q.textContent=k;b.append(q);}b.setAttribute('aria-label',w+(k?' ('+k+')':''));}
 function ordDock(el){const rows=[...el.querySelectorAll(':scope>.cmdrow')];if(!rows.length)return;const d=document.createElement('div');d.className='orddock';
   for(const k of ['','tact','lgr'])for(const r of rows)if(k?r.classList.contains(k):!r.classList.contains('tact')&&!r.classList.contains('lgr')){for(const b of r.querySelectorAll('button')){if(b.querySelector('i'))continue;const m=/^(\S+)\s+(.*?)(?:\s+\((\w+)\))?$/u.exec(b.textContent.trim());if(m)ordLab(b,m[1],m[2],m[3]);}d.append(r);}
   {const o=d.querySelector('.cmdrow:not(.tact):not(.lgr):not(.off)'),t=d.querySelector('.cmdrow.tact');if(o&&t){for(const b of [...t.querySelectorAll('button')])if(b.dataset.dock==='1'||/^(Dig in|Fly (low|high)|Pop Smoke|Smoke|Repair Stn|Swarm|WP Shell|EW Jam|Naval Barrage|Barrage|Air Patrol|Radar Scan|Scan|Ammo Drop)/.test(b.getAttribute('aria-label')||''))o.insertBefore(b,o.querySelector('.cnBtn'));if(!t.children.length)t.remove();}}   /* Dig in / Fly low / Pop Smoke / active abilities join the army orders: two rows, not three */
  if(!d.querySelector('.cmdrow:not(.off)'))d.classList.add('empty');
  /* keep the SAME buttons while nothing changed (Abdullah 2026-11-14 21:24/21:38 "Buttons keep flashing"): the panel is rebuilt on every UI update, so new
     buttons lost their hover glow under the mouse and redrew; now an unchanged dock (same selection, same buttons/states) is moved back as it was */
  {const sig=(G.sel||[]).map(u=>u.id).join(',')+'#'+[...d.querySelectorAll('button')].map(b=>b.textContent+'|'+(b.disabled?1:0)+'|'+b.className+'|'+(b.title||'')).join('~')+'#'+d.className;
   if(ORDK.sig===sig&&ORDK.node){el.append(ORDK.node);return;}ORDK.sig=sig;ORDK.node=d;}
  for(const b of d.querySelectorAll('button')){if(b.title){b.dataset.tip=b.title;b.removeAttribute('title');}if(!b.dataset.nm){const al=b.getAttribute('aria-label');b.dataset.nm=al?al.replace(/\s*\([^)]+\)\s*$/,''):[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();}const kb=b.querySelector('kbd');if(kb&&kb.textContent)b.dataset.hk=kb.textContent.trim();}
  el.append(d);}
const ORDK={sig:'',node:null};
function teamPassiveInc(team){if(!G||!G.teams||!G.teams[team])return 0;const T=G.teams[team];if(T.out||T.dummy)return 0;const im=typeof incMul==='function'?incMul(T):1,bs=G.bs||1;let tot=0;
  for(const o of (G.oil||[])){if(o.dead||o.pw||o.owner!==team||(o.res0&&o.res<=0))continue;if(o.tb){if(typeof TB!=='undefined'&&TB[o.tb]&&TB[o.tb].inc)tot+=Math.round(TB[o.tb].inc*bs*im/2);}else tot+=Math.round(14*((T.F&&T.F.mods&&T.F.mods.oil)||1)*bs*im/2);}
  let ek=0;for(const e of (G.ents||[])){if(e.dead||e.team!==team)continue;if(e.isB){if(e.kind==='econ'&&e.built>=1){ek++;const es=e.s||bstats(T.fac,'econ');if(es)tot+=es.inc*ECON_RATE[Math.min(ek-1,ECON_RATE.length-1)]*((e.dis>G.t||e.disv)?0:1)*im;}}
    else if(e.kind==='hacker'&&(e.still>2||(MODE==='client'&&e.hacking&&!(e.order&&e.order.type==='hack'))))tot+=4;}
  if(T.sanc>G.t&&T.upg&&T.upg.smug)tot+=3;
  for(const m of (G.smugs||[])){if(m.team!==team||m.t<=G.t)continue;const e=G.byId&&G.byId.get(m.id);if(e&&!e.dead&&typeof powLvVal==='function')tot+=Math.round(powLvVal('smug','inc',m.lv,16)*(T.sanc>G.t?1.5:1)*bs)/2;}
  if(typeof tcPassiveInc==='function')tot+=tcPassiveInc(team);
  if(typeof asymPassiveRate==='function'&&G.teams[team])tot+=asymPassiveRate(G.teams[team]);
  return Math.round(tot);}
function _objSig(o){let s='';if(o)for(const k in o)s+=k+':'+o[k]+';';return s;}
function updateUI(){if(!G)return;if(CTIP.b&&(!CTIP.b.isConnected||CTIP.b.hidden||G.over||(CTIP.b.dataset.tab&&CTIP.b.dataset.tab!==TAB)))ctipHide();try{idTick();}catch(e){}qpUpdate();renderSquads();renderAllies();const T=G.teams[ME];dozerTab();sancBanner(T);mournBanner(T);sbPanel();{const fn=$('facname'),k=T.F.name+'|'+innerWidth+'|'+innerHeight;if(fn.dataset.k!==k){fn.dataset.k=k;plateHome(fn);fn.textContent=T.F.name;fn.title=T.F.name;fitText(fn,11);}if(fn.dataset.col!==T.color){fn.dataset.col=T.color;fn.style.color=T.color;}}{const isTe=!G.sandbox&&G.battle&&!G.camp&&!G.noTe&&typeof ECON_TERR!=='undefined';const inc=!G.sandbox&&!isTe?teamPassiveInc(ME):0;const cr=$('credits'),ct=G.sandbox&&ME===0?(innerWidth<561?'∞':'∞ Unlimited'):isTe?('$'+Math.floor(T.credits).toLocaleString()+' (+$'+(T.teNet|0)+'/10s)'):('$'+Math.floor(T.credits).toLocaleString()+(inc>0?' (+$'+inc+'/s)':''));if(cr.textContent!==ct)cr.textContent=ct;const cTip=G.sandbox&&ME===0?'Test range: unlimited funds.':isTe?('Gross +$'+(T.teGross|0)+'/10s · Upkeep -$'+(T.teUpkeep|0)+'/10s ('+(T.teUpkeepPct|0)+'%) · Net +$'+(T.teNet|0)+'/10s'):('Cash & passive income'+(inc>0?' (+$'+inc+'/s from towns, oil derricks, quarries, mines, revenue centers & hackers)':'')+'. Earn cash from Towns, Oil Derricks, Quarries, Mines & Revenue Centers.');if(cr.title!==cTip)cr.title=cTip;let pe=$('popCap');if(cr){if(!pe){pe=document.createElement('span');pe.id='popCap';pe.style.cssText='font-size:12px;margin-left:10px;font-weight:600;white-space:nowrap';cr.parentNode.insertBefore(pe,cr.nextSibling);}const u=popUsed(ME,1),c=popCap(),noCap=c===Infinity,pt=noCap?'units '+u:'units '+u+'/'+c,pc=noCap?'#cfd8dc':u>=c?'#ff8a78':u>=c*.9?'#ffd27a':'#cfd8dc',pTip=noCap?'Active units (no cap).':'Unit limit: infantry 1, light vehicles 2, tanks and heavy vehicles 3, aircraft 3. Supply trucks and construction vehicles are free.';if(pe.title!==pTip)pe.title=pTip;if(pe.dataset.pt!==pt){pe.dataset.pt=pt;pe.textContent=pt;}if(pe.dataset.col!==pc){pe.dataset.col=pc;pe.style.color=pc;}}}
  if(typeof vsLists==='function')vsLists();const _bList=G.vsB||G.ents;
  for(const k of BUILD_ORDER){const s=bstats(T.fac,k),ok=reqMet(ME,k);if(!bldAllowed(T.fac,k)){if(k==='gen'||k==='radio'||G.sandbox){const hb=$('b_'+k);if(hb){if(!hb.hidden)hb.hidden=true;if(!hb.disabled)hb.disabled=true;if(G.sandbox&&hb.style.display!=='none')hb.style.display='none';}continue;}setBtn('b_'+k,{dis:true,cost:'Not available',title:k==='econ'?'Conquest: towns and hamlets pay the money - capture them and set their tax.':k==='tunnel'?'This faction does not use tunnels.':k==='fort'?'This faction cannot build a Mountain Fortress.':'This faction has no air force'});continue;}let lim=false;if(s.limit){let cnt=0;for(let i=0;i<_bList.length;i++){const e=_bList[i];if(!e.dead&&e.isB&&e.team===ME&&e.kind===k&&++cnt>=s.limit){lim=true;break;}}}setBtn('b_'+k,{dis:!ok||T.credits<s.cost||lim,cost:lim?'Max '+s.limit:'$'+s.cost,on:G.place===k,title:(pwNeed(k)?(pwNeed(k)<0?`Gives power: ${-pwNeed(k)}. `:`Needs power: ${pwNeed(k)}. `):'')+(ok?(STRUCT[k].desc||(STRUCT[k].shore?'Place on the shore':'')):`Requires ${STRUCT[s.req||STRUCT[k].req].name}`)});}
  const selProd=typeof pqSel==='function'?pqSel():[];
  for(const k of allUnits(T.fac)){if(k==='harv'&&G.battle&&!G.camp&&!G.noTe&&typeof ECON_TERR!=='undefined'&&!ECON_TERR.startingFob.harvestersEnabled){const hb=$('u_harv');if(hb){if(!hb.hidden)hb.hidden=true;hb.disabled=true;hb.style.display='none';}continue;}const s=stats(T.fac,k),selB=selProd.filter(b=>b.kind===s.from&&!(b.ofac&&b.ofac!==T.fac)),pool=selB.length?selB:prodBlds(ME,s.from),has=selB.length>0||done(ME,s.from);let n=0,first=0;for(const b of pool){if(!b.q||!b.q.length)continue;for(const x of b.q)if(x.kind===k)n++;const q=b.q[0];if(q&&q.kind===k)first=Math.max(first,q.p!=null&&MODE==='client'?q.p:q.t/prodTime(T,s));}
    const lk=specLock(T,k);const ldDead=k==='cleric'&&!!T.ldDead;const rbw=k==='cleric'&&(ldDead||(T.rebuy||0)>G.t)?(ldDead?-1:Math.ceil(T.rebuy-G.t)):0;const ldTip=k==='cleric'&&typeof LD_TIPS==='object'&&LD_TIPS[T.fac]?LD_TIPS[T.fac].p+' Only one per battle — losing him is permanent. ':'';setBtn('u_'+k,{dis:lk||!has||rbw!==0||(T.credits<s.cost&&!n),cost:ldDead?'Fallen':rbw>0?'Wait '+rebuyFmt(rbw):lk?`General rank ${k==='champ'?HERO_RANK:SPEC_RANK}`:k===T.F.special?'$'+s.cost+(T.rank>=6?' · Elite':T.rank>=4?' · Veteran':''):'$'+s.cost,q:n?'×'+n:'',p:first,title:(ldDead?`${s.name} has fallen and cannot be replaced this battle. `:rbw>0?`A new leader can be chosen in ${rebuyFmt(rbw)}. `:'')+(lk?(k==='champ'?`Unlocks at general rank ${HERO_RANK}. `:`Unlocks at general rank ${SPEC_RANK}; gets Veteran (+20%) at rank 4 and Elite (+40%) at rank 6. `):'')+(k==='champ'&&s.hab&&HAB[s.hab]?`Ability: ${HAB[s.hab].n} - ${HAB[s.hab].d} Cooldown ${HERO_CD} s; press E. `:'')+ldTip+(has?'':`Requires ${STRUCT[s.from].name}. `)+(k===T.F.special&&SPECIAL_TIP[k]?SPECIAL_TIP[k](s)+' ':'')+(UNOTE[k]||UNOTE[s.cls]||'')});}
  for(const k of upgList(T.fac)){const U=UPG[k],r=T.rq[U.at],mine=r&&r.key===k;const rq=U.req&&!T.upg[U.req];setBtn('g_'+k,{dis:T.upg[k]||!done(ME,U.at)||rq||(!!r&&!mine)||T.credits<U.cost&&!mine,done:T.upg[k],cost:T.upg[k]?'Researched':mine?'Researching…':'$'+U.cost,p:mine?r.t/U.time:0,title:!done(ME,U.at)?`Requires ${STRUCT[U.at].name}`:rq?`Requires ${UPG[U.req].name}`:''});}
  docUI(T);const pts=T.rank-T.spent;for(const k in POWERS){const P=powInfo(k,T.fac),w=T.pw[k];const lv=w?(w.lv||1):0;setBtn('p_'+k,{dis:w?true:pts<powLvCost(k,0),done:!!w,on:G.aim===k,cost:w?('Lv '+lv+' · '+(P.passive?'Active':'use it on the side rail'+(POW_KEY[k]?' ['+POW_KEY[k].toUpperCase()+']':''))):`Unlock · ${powLvCost(k,0)} point${powLvCost(k,0)>1?'s':''}`});{const pb=$('p_'+k);if(pb){const nxv=w?powNext(k,lv):'Level 2: '+powNext(k,1)+'. Level 3: '+powNext(k,2);if(pb.dataset.nx!==nxv)pb.dataset.nx=nxv;}}
    {const b=$('pu_'+k);if(b){const c=lv>=1&&lv<3?powLvCost(k,lv):0;const dv=c?'':'none';if(b.style.display!==dv){b.style.display=dv;if(c)fitBtnNames();}if(c)setBtn('pu_'+k,{dis:pts<c,cost:`To level ${lv+1} · ${c} points`});}}}
  const dot=$('pdot');const tb=(updateUI._powTab&&updateUI._powTab.isConnected)?updateUI._powTab:(updateUI._powTab=document.querySelector('.tabs button[data-tab="pow"]'));if(tb){let d=tb._dot&&tb._dot.isConnected?tb._dot:tb.querySelector('.dot');if(pts>0&&!d){d=document.createElement('span');d.className='dot';tb.append(d);tb._dot=d;}else if(pts<=0&&d){d.remove();tb._dot=null;}}
  const up=done(ME,'uplink');let upB=null;if(up)for(let i=0;i<_bList.length;i++){const e=_bList[i];if(e.isB&&e.team===ME&&e.kind==='uplink'&&!e.dead&&e.built>=1&&!(e.dis>G.t)){upB=e;break;}}
  const swFac=(upB&&upB.ofac)||T.fac,swK=typeof swKindOf==='function'?swKindOf(swFac):'std',swSupObj=(upB&&upB.ofac&&typeof swSup==='function')?swSup(upB.ofac):T.sup,swName=(swSupObj&&swSupObj.name)||T.sup.name;
  const f=T.charge/T.sup.charge,rem=Math.max(0,Math.ceil(T.sup.charge-T.charge));
  {const sn=$('supname'),sdEl=$('side'),sbEl=$('supbar'),stEl=$('supt'),sbtn=$('supbtn');if(sn.textContent!==swName)sn.textContent=swName;if(sdEl.classList.contains('hasUp')!==!!up)sdEl.classList.toggle('hasUp',!!up);const sw=(up?f*100:0)+'%';if(sbEl.style.width!==sw)sbEl.style.width=sw;
    const swTitle=(typeof SW_DESC!=='undefined'&&SW_DESC[swK])||swName;if(sbtn.title!==swTitle)sbtn.title=swTitle;
    const stT=!up?'needs Strike Center':f>=1?'READY':`${Math.floor(rem/60)}:${String(rem%60).padStart(2,'0')}`;if(stEl.textContent!==stT)stEl.textContent=stT;const sDis=!(up&&f>=1);if(sbtn.disabled!==sDis)sbtn.disabled=sDis;}
  {const nx=RANKS[T.rank]||null,pr=RANKS[T.rank-1],rn=$('rankname'),rb=$('rankbar'),rt=$('rankt');
    const rnt=`General rank ${T.rank}`+(pts>0?` · ${pts} point${pts>1?'s':''} to spend`:'');if(rn.textContent!==rnt)rn.textContent=rnt;
    const rbw=(nx?Math.min(1,(T.gxp-pr)/(nx-pr))*100:100)+'%';if(rb.style.width!==rbw)rb.style.width=rbw;
    const rtt=nx?`${Math.floor(T.gxp)}/${nx} XP`:'Max rank';if(rt.textContent!==rtt)rt.textContent=rtt;}
  const md=$('mode'),mdSet=v=>{if(TOUCHUI){if(md.dataset.d!==v)md.dataset.d=v;}else{if(md.textContent!==v)md.textContent=v;}};if(G.place){if(md.hidden)md.hidden=false;mdSet(`Place ${STRUCT[G.place].name}`+(STRUCT[G.place].shore?' on the shore':'')+' · a Construction Vehicle will drive here and build it'+' · left-click to place (Shift: several) · right-click or Esc cancels');}else if(G.aim){if(md.hidden)md.hidden=false;mdSet(G.aim==='sup'&&swK==='wst'?`Right-click or right-drag a beam corridor for ${swName} · left-click or Esc cancels`:G.aim==='barrage'?`Right-click for circular barrage, or right-drag for a linear firing corridor · left-click or Esc cancels`:`Right-click a target for ${G.aim==='sup'?swName:powInfo(G.aim,G.teams[ME].fac).name} · left-click or Esc cancels`);}else if(G.uaim){if(md.hidden)md.hidden=false;const _ai=typeof ffArtyInfo==='function'?ffArtyInfo(T.fac):{n:'White Phosphorus shell'};let _ua='';if(G.uaim==='wp')_ua=`${_ai.n}: right-click a target area · left-click or Esc cancels`;else if(G.uaim==='swarm')_ua='Gunship Rocket Swarm: right-click a target area · left-click or Esc cancels';else if(G.uaim==='navb')_ua='Naval Bombardment: right-click a distant target area · left-click or Esc cancels';else if(G.uaim==='airpat')_ua='Guard Airspace (CAP): right-click an airspace zone to patrol · left-click or Esc cancels';else if(G.uaim==='radscan')_ua='Active Radar Scan: right-click a bearing to sweep for 8 s (exposes radar) · left-click or Esc cancels';else if(G.uaim==='airdrop')_ua='Ammo Drop: right-click a frontline spot or cut-off Supply Depot to parachute ammo crates · left-click or Esc cancels';else if(G.uaim==='asym_sig'){const _sf=typeof ASYM_FACTIONS!=='undefined'&&ASYM_FACTIONS[T.fac]&&ASYM_FACTIONS[T.fac].signature&&ASYM_FACTIONS[T.fac].signature.name;_ua=`${_sf||'Signature Ability'}: right-click a target · left-click or Esc cancels`;}else if(G.uaim==='asym_deny')_ua='Deny Position: right-click a target area · left-click or Esc cancels';else if(G.uaim.startsWith('asym_doc:')){const _dr=+G.uaim.slice(9),_ad=typeof ASYM_DOCTRINES!=='undefined'&&typeof asymBlocOf==='function'&&(ASYM_DOCTRINES.tracks[asymBlocOf(T.fac)]||[]).find(x=>x.r===_dr);_ua=`${_ad?_ad.name:'Doctrine Ability'}: right-click a target · left-click or Esc cancels`;}else if(G.uaim.startsWith('asym_rv:')){const _rv=typeof ASYM_REVETMENTS!=='undefined'&&ASYM_REVETMENTS[G.uaim.slice(8)];_ua=`${_rv?_rv.name:'Revetment'}: right-click a spot to build · left-click or Esc cancels`;}else if(G.uaim==='t10_snipe')_ua='Snipe Driver: right-click an enemy vehicle · left-click or Esc cancels';else if(G.uaim==='t10_hijack')_ua='Hijack Vehicle: right-click an enemy vehicle · left-click or Esc cancels';else if(G.uaim==='t10_cap')_ua='Capture Building: right-click an enemy production building · left-click or Esc cancels';else if(G.uaim==='t10_dw')_ua='Drone Wave (5x): right-click a target area · left-click or Esc cancels';else _ua=`${(LDS[ldKind(T.fac)]&&LDS[ldKind(T.fac)].a&&LDS[ldKind(T.fac)].a.n)||'Commander Ability'}: right-click a target · left-click or Esc cancels`;mdSet(_ua);}else if(G.amove){if(md.hidden)md.hidden=false;mdSet('Attack-move: right-click a destination (hold & drag to line up) · left-click or Esc cancels');}else if(G.defm){if(md.hidden)md.hidden=false;mdSet('Defend area: right-click the spot to hold · left-click or Esc cancels');}else if(!md.hidden)md.hidden=true;if(TOUCHUI)touchHud(md);
  const s=G.sel.filter(e=>!e.dead);const el=$('info');
  const e0=s.length===1?s[0]:null;
  const pBld=!!(e0&&e0.isB&&e0.team===ME&&e0.built>=1&&CATS.includes(e0.kind));
  let cTxt='';if(e0&&!e0.isB&&e0.s&&e0.s.carrier){let act=0;for(const x of G.ents)if(!x.isB&&!x.dead&&x._carr===e0.id)act++;const rdy=e0._sorties==null?4:e0._sorties;cTxt=` · Air Wing ${rdy}/4`+(act?` (${act} airborne)`:'');}
  let spTxt='';if(e0){const _e0f=(G.teams[e0.team]&&G.teams[e0.team].fac)||T.fac,_mi=e0.mod>0&&typeof ffModInfo==='function'?ffModInfo(_e0f,e0.mod):null,_si=e0.isB&&e0.surgeT>G.t&&typeof ffSurgeInfo==='function'?ffSurgeInfo(_e0f):null;spTxt=` ${Math.ceil(e0.hp)} / ${e0.max} HP`+(e0.isB&&e0.built<1?` · building ${Math.floor(e0.built*100)}%`:'')+((e0.dis>G.t||e0.disv)?(G.teams[e0.team]&&G.teams[e0.team].blk&&['sam','turret','coast','uplink'].includes(e0.kind)?' · NO POWER':' · HACKED'):'')+(pBld?(e0.q&&e0.q.length?` · Queue: ${e0.q.length}`:' · Idle'):'')+(e0.kind==='jet'?` · ${e0.landed?'parked':e0.airPat?'CAP patrol':'airborne'}`:'')+cTxt+(e0.mod>0?(_mi?` · ${_mi.s}`:(['',' · RWS Pod',' · APS Cage',' · Cmd Relay'][e0.mod]||'')):'')+(e0.isB&&e0.surgeT>G.t?` · ${_si?_si.n:'Surge'} (${Math.ceil(e0.surgeT-G.t)}s)`:'');}
  else if(s.length){const c={};for(const e of s)c[e.s.name]=(c[e.s.name]||0)+1;spTxt=' '+Object.entries(c).map(([n,v])=>`${v}× ${n}`).join(' · ');}
  else{spTxt=TOUCHUI?'Tap a unit or building to select it. Double-tap a unit to select all of that type on screen.':'Click to select units or a building. Double-click selects all of a type on screen.';}
  const ms=s.filter(e=>!e.isB).map(moraleOf).filter(Boolean);
  let mor=null;if(ms.length){const avg=ms.reduce((a,m)=>a+m.v,0)/ms.length,fl=ms.every(m=>m.st==='fearless'),ls=ms.filter(m=>m.st==='last').length,rt=ms.filter(m=>m.st==='routing').length;const T0=G.teams[s[0].team],why=(T0.mart||0)>G.t?'martyrdom':(T0.fervor||0)>G.t?'fervor':(NOBREAK[T0.fac]||msOf(T0.fac).rout===0)?'zealous':'fervor';const st=fl?'fearless':ls>ms.length/2?'last':rt>ms.length/2?'routing':avg>.66?'steady':avg>.35?'shaken':'breaking';
    mor={w:Math.round(avg*100)+'%',col:MOR_COL[st],txt:(fl?'Fearless ('+why+')':MOR_TXT[st]+(st==='last'?'':' '+Math.round(avg*100)+'%'))+(rt&&!fl?' · '+rt+' routing':'')+(ls&&st!=='last'?' · '+ls+' last stand':''),fl,why};}
  const ah=ammoRowHTML(s);
  const ci=cancelInfo(),ownAirLow=s.some(u=>!u.isB&&u.team===ME&&u.s.dom==='air'&&typeof LOWSET!=='undefined'&&LOWSET.has(u.id))?1:0;
  const spU=s.find(u=>!u.isB&&u.kind==='spy'&&u.team===ME);
  const hu=s.find(u=>!u.isB&&u.kind==='champ'&&u.team===ME&&!u.dead);
  const lu=s.find(u=>!u.isB&&u.kind==='cleric'&&u.team===ME&&!u.dead);
  const ps=s.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.s&&u.s.dom==='naval'&&u.s.sonar);
  const g0=e0&&e0.isB&&e0.kind==='garrison'&&e0.team===ME?civAtXYAny(e0.x,e0.y):null;
  const garSig=e0&&e0.isB&&e0.kind==='garrison'&&e0.team===ME?((MODE==='client'?(e0.occN|0):(g0?g0.occ.length:0))+'|'+(g0&&g0.dug?1:0)):'';
  const bunSig=e0&&e0.isB&&e0.kind==='bunker'&&e0.team===ME&&e0.built>=1?(MODE==='client'?(e0.occN|0):(e0.gar?e0.gar.length:0)):'';
  const tunSig=e0&&e0.isB&&isTun(e0)&&e0.team===ME&&e0.built>=1?(e0.kind==='fort'?(MODE==='client'?(T.fortN|0):fortN(ME)):(MODE==='client'?(T.tunN|0):T.tun.length))+'|'+_objSig(e0.kind==='fort'?(MODE==='client'?(T.fortK||{}):fortKinds(ME)):(MODE==='client'?(T.tunK||{}):tunKinds(ME))):'';
  const depSig=e0&&e0.isB&&(e0.kind==='depot'||e0.kind==='shipyard')&&!(e0.built<1)?(e0.kind==='shipyard'?lgBlkd(e0):lgDepCut(e0)):'';
  const smkSig=typeof hasSmoke==='function'?s.filter(u=>!u.isB&&u.team===ME&&hasSmoke(u)).map(u=>(u.smk??2)+'|'+Math.max(0,Math.ceil((u.smkCd||0)-G.t))).join(','):'';
  const iKey=[s.map(e=>e.id).join(','),T.fac,TOUCHUI?1:0,leftOrders()?1:0,MODE,G.amove?1:0,G.defm?1:0,G.aim||'',G.uaim||'',G.lgM||'',G.rubN?1:0,((T.credits||0)>=250||(G.sandbox&&ME===0))?1:0,
    ci?ci.k+':'+(ci.tid||''):'',s.some(u=>u.defend)?1:0,s.some(u=>u.retreat)?1:0,s.some(u=>u.airPat)?1:0,ownAirLow,mor?1:0,ah?1:0,s.some(u=>!u.isB&&u.team===ME&&u.kind==='ammot'&&!u.smug&&(u.am||0)>=150)?1:0,s.some(u=>!u.isB&&u.team===ME&&(u.kind==='airlift'||u.kind==='heavylift')&&!(u.adCd>G.t))?1:0,smkSig,
    e0?[e0.team,e0.rank|0,e0.aband?1:0,e0.crit|0,e0.mod|0,Math.max(0,Math.ceil((e0.repT||0)-G.t)),Math.max(0,Math.ceil((e0.swarmT||0)-G.t)),Math.max(0,Math.ceil((e0.wpT||0)-G.t)),Math.max(0,Math.ceil((e0.navbT||0)-G.t)),Math.max(0,Math.ceil((e0.jamT||0)-G.t)),Math.max(0,Math.ceil((e0.radCd||0)-G.t)),Math.max(0,Math.ceil((e0.adCd||0)-G.t)),Math.max(0,Math.ceil((e0.surgeT||0)-G.t)),Math.max(0,Math.ceil((e0.surgeCd||0)-G.t)),e0.isB&&e0.built>=1?1:0,e0.stall?1:0,(e0.dis>G.t||e0.disv)?1:0,e0.kind==='jet'?(e0.landed?1:0):'',e0.s&&e0.s.carrier?cTxt:'',pBld?bldName(e0)+'|'+(e0.q?e0.q.length:0):'',e0.s&&e0.s.cap&&e0.team===ME?(MODE==='client'?(e0.cargoN|0)+'|'+(e0.cargo?1:0):cargoLoad(e0)+'|'+((e0.cargo&&e0.cargo.length)||0)):'',
      e0.s&&e0.s.jam&&e0.team===ME?Math.max(0,Math.ceil((MODE==='client'?(((ewMine()&&ewMine().cd||[]).find(r=>r[0]===e0.id)||[0,0])[1]-(G.t-((ewMine()&&ewMine().rt)||G.t))):(e0.spfT||0)-G.t))):'',
      garSig,bunSig,tunSig,depSig].join(':'):'',
    spU?Math.max(0,Math.ceil((spU.spCd||0)-G.t)):'',hu?Math.max(0,Math.ceil((hu.habT||0)-G.t)):'',
    (G.lgd&&G.lgd.ch?G.lgd.ch.filter(c=>c.team===ME).length:0),
    lu?(T.ld?((T.ld.c1|0)+'|'+(T.ld.c2|0)+'|'+(T.ld.mm|0)):'0|0|0')+(G.t>((T.ld&&T.ld.c1)||0)?1:0)+'|'+Math.max(0,Math.ceil(((T.ld&&T.ld.c1)||0)-G.t))+'|'+Math.max(0,Math.ceil(((T.ld&&T.ld.c2)||0)-G.t)):'',
    ps.length?ps.map(u=>Math.max(0,Math.ceil((u.pingT||0)-G.t))+'|'+Math.max(0,Math.ceil((u.navbT||0)-G.t))).join(','):''].join('#');
  if(el.dataset.iKey===iKey&&el.firstChild){
    if(el._sp&&el._sp.textContent!==spTxt)el._sp.textContent=spTxt;
    if(el._hpb&&e0&&!e0.isB){const hp=Math.max(0,Math.min(1,e0.hp/e0.max)),hw=Math.round(hp*100)+'%',hc=hp>.66?'#6fc24a':hp>.33?'#e3b83a':'#d9503f';if(el._hpb.style.width!==hw)el._hpb.style.width=hw;if(el._hpb.dataset.c!==hc){el._hpb.dataset.c=hc;el._hpb.style.background=hc;}}
    if(el._mbi&&el._mt&&mor){if(el._mbi.style.width!==mor.w)el._mbi.style.width=mor.w;if(el._mbi.dataset.c!==mor.col){el._mbi.dataset.c=mor.col;el._mbi.style.background=mor.col;}if(el._mt.textContent!==mor.txt)el._mt.textContent=mor.txt;if(el._mt.dataset.c!==mor.col){el._mt.dataset.c=mor.col;el._mt.style.color=mor.col;}}
    if(el._ar&&el._ar.dataset.h!==ah){el._ar.dataset.h=ah;el._ar.innerHTML=ah;}
    const net=$('net');if(MODE!=='single'){const nt=`<b>●</b> Online · vs ${vsText()}`;if(net.hidden)net.hidden=false;if(net.dataset.h!==nt){net.dataset.h=nt;net.innerHTML=nt;}}else if(!net.hidden)net.hidden=true;
    return;}
  el.dataset.iKey=iKey;el.innerHTML='';const b=document.createElement('b'),sp=document.createElement('span'),tip=document.createElement('span');tip.className='tip';
  if(s.length===1){const e=s[0];b.textContent=(pBld?bldName(e):e.s.name)+(e.s.fake&&e.team===ME?' (decoy)':'')+(e.rank?` · ${VET[e.rank]}`:'');sp.textContent=spTxt;
    tip.textContent=e.kind==='ammot'&&!e.smug?'Refills nearby friendly units (+15% faster firing while stocked). Right-click a friendly unit to escort it, right-click a Supply Depot to reload, or press [E] to drop a Forward Ammo Pile. Explodes violently if destroyed while loaded!':e.kind==='spy'?'Plain clothes, no weapon. Hidden from the enemy until it acts or is spotted (the eye above it means: hidden). Pick a job in the card above, then right-click a target.':e.s.fake&&e.team===ME?'A fake: looks, moves and shows up like the real thing, but has no gun and dies in one hit. Enemies right next to it see through it.':e.kind==='hacker'?'Right-click an enemy building to disable it. Idle hackers earn cash.':e.s.demo?'Stealthed. Right-click an enemy building to plant explosives.':e.kind==='hero'?'Stealthed until it fires. Snipes infantry from long range.':e.kind==='jet'?'Right-click a target to strike. Jets return to the airfield to rearm.':e.kind==='harv'?'Right-click a supply field to send it there.':e.kind==='dozer'?'Builds everything: pick a building under Build, then left-click the map. Right-click an unfinished building to help. Repairs buildings it stands next to.':e.isB&&e.kind==='bunker'&&e.team===ME?`Reinforced concrete bunker (${BUNKER_CAP} infantry slots). Select infantry and ${TOUCHUI?'tap':'right-click'} this to garrison. ${TOUCHUI?'Tap':'Right-click'} the ground to evacuate there, or ${TOUCHUI?'tap':'right-click'} an enemy to focus fire.`:e.isB&&isTun(e)&&e.team===ME?`Units inside: ${MODE==='client'?(T.tunN|0):T.tun.length} of 12. Select units and right-click a tunnel to send them in; they heal inside and can come out of any tunnel. With the tunnel selected, ${TOUCHUI?'tap':'right-click'} the ground to bring them out there.`:e.isB&&e.kind==='garrison'&&e.team===ME?`Troops inside fire from the ${e.s&&e.s.dugout?'dugout':'windows'}. ${TOUCHUI?'Tap':'Right-click'} the ground to bring them out and send them there; ${TOUCHUI?'tap':'right-click'} an enemy to focus fire.`:!e.isB&&e.s&&e.s.cap&&e.team===ME?(e.s.firePorts?'Infantry inside shoot out of firing ports while moving (right-click to board/unload; Alt+right-click to drive & unload).':e.s.heavylift?(TOUCHUI?'Select infantry or vehicles and tap this (or select it and tap troops): it lands to board them (holds up to 6 vehicles or infantry squads). Tap it again to unload on dry land.':'Select infantry or vehicles and right-click this (or select it and right-click troops): it lands to board them (holds up to 6 vehicles or infantry squads). Right-click it to unload on dry land, or Alt+right-click dry land to fly there and unload.'):(e.s.dom==='air'?(TOUCHUI?'Select infantry and tap this (or select it and tap infantry): it lands on dry ground to board them. Tap it again to unload on dry land.':'Select infantry and right-click this (or select it and right-click infantry): it lands on dry ground to board them. Right-click it to unload on dry land, or Alt+right-click dry land to fly there and unload.'):(TOUCHUI?'Select infantry and tap this to board. With it selected, tap it again to unload here.':'Select infantry and right-click this to board. With it selected, right-click it to unload here, or Alt+right-click a spot to drive there and unload.'))):e.isB&&e.nd&&e.built<1?(e.stall?'Waiting for a Construction Vehicle to arrive and build it.':'A Construction Vehicle is building this.'):e.isB&&e.team===ME&&CATS.includes(e.kind)?'Right-click the ground to set the rally point.':'';}
  else if(s.length){b.textContent=`${s.length} selected`;sp.textContent=spTxt;}
  else{sp.textContent=spTxt;}
  if(s.length===1&&!s[0].isB&&s[0].aband)tip.textContent=ally(s[0].team,ME)?'Abandoned - the crew bailed out. Select infantry and right-click it to re-crew it before the enemy captures it.':'Abandoned enemy vehicle - select infantry and right-click it to capture it.';
  if(s.length===1&&!s[0].isB&&!s[0].aband&&SPECIAL_TIP[s[0].kind]&&(s[0].kind===G.teams[s[0].team].F.special||s[0].kind==='ew'||SIGU[s[0].kind]||s[0].kind==='fpvt'))tip.textContent=SPECIAL_TIP[s[0].kind](s[0].s);
  if(s.length===1&&!s[0].isB&&!tip.textContent&&G.teams[s[0].team])try{const e=s[0],mine=ally(e.team,ME),by=mine?null:matchBeaters(G.teams[ME].fac,e.s);tip.textContent=[mine?matchText(G.teams[e.team].fac,e.kind,foeFac()):by.length?'Beaten by your '+by.slice(0,3).map(x=>x.n).join(', '):'',mine?UNOTE[e.kind]||UNOTE[e.s.cls]:''].filter(Boolean).join(' · ');}catch(_){}
  let mbi=null,mtEl=null;if(mor){const T0=G.teams[s[0].team];
    const mb=document.createElement('div');mb.className='morale';mb.innerHTML=`<span class="ml">Morale</span><span class="mbar"><i style="width:${mor.w};background:${mor.col}"></i></span><span class="mt" style="color:${mor.col}">${mor.txt}</span>`;
    mb.title='Morale falls when units take fire, see comrades die or are outnumbered, and recovers out of combat. At zero they break and run back to base, ignoring orders, and take 25% extra damage while running. They rally fast near their HQ, a friendly-held building or an officer. Surrounded troops make a last stand instead (fearless but pinned). Crews bail out of badly damaged vehicles, which infantry can re-crew or capture. '+(mor.fl?(NOBREAK[T0.fac]?'North Korean troops never break.':'Zealous troops fight on and never break.'):'Veterans, heroes, officers and cover help.');sp.after(mb);mbi=mb.querySelector('.mbar i');mtEl=mb.querySelector('.mt');if(mbi)mbi.dataset.c=mor.col;if(mtEl)mtEl.dataset.c=mor.col;}
  let arEl=null;if(ah){const ar=document.createElement('div');ar.className='morale';ar.id='ammoRow';ar.dataset.h=ah;ar.innerHTML=ah;ar.title='Ammo: heavy weapons spend shells/missiles; empty infantry drop to Conserving Fire (slower, weaker shots). Refill near Command HQ, Supply Depots, captured buildings, tunnels, bunkers, APCs (infantry), Ammo Trucks, or air-dropped crates. Standing beside an Ammo Truck or Ammo Pile grants +15% faster firing. Press R to resupply or summon a truck.';el.append(ar);arEl=ar;}
  if(TOUCHUI&&tip.textContent)tip.textContent=tip.textContent.replace(/Right-click/g,'Tap').replace(/right-click/g,'tap');
  else if(leftOrders()&&tip.textContent)tip.textContent=tip.textContent.replace(/Right-click/g,'Click').replace(/right-click/g,'click');
  let hpb=null;
  if(s.length===1){const e=s[0],u=document.createElement('div'),tx=document.createElement('div'),hp=Math.max(0,Math.min(1,e.hp/e.max)),hc=hp>.66?'#6fc24a':hp>.33?'#e3b83a':'#d9503f';u.className='ukU';tx.className='ukUt';u.append(UK.icon(e.kind,(G.teams[e.team]||{}).color,e.isB?1:0,e.s,e.ofac||(G.teams[e.team]||{}).fac),tx);   /* ingameui slice 2: selected-unit/building card */
    if(!e.isB&&e.rank)b.textContent=b.textContent.replace(' · '+VET[e.rank],'');tx.append(b);if(!e.isB&&e.rank){const v=document.createElement('span');v.className='ukV vet'+e.rank;v.innerHTML=vetStripes(e.rank)+' ';v.append(document.createTextNode(VET[e.rank]));tx.append(v);}const hb=document.createElement('i');hb.className='ukHp';hb.innerHTML='<b style="width:'+Math.round(hp*100)+'%;background:'+hc+'"></b>';hpb=hb.firstChild;if(hpb)hpb.dataset.c=hc;tx.append(hb,sp);el.append(u);}
  else if(s.length>1&&s.every(e=>!e.isB)){const c={};for(const e of s)c[e.kind]=(c[e.kind]||0)+1;const g=document.createElement('div');g.className='ukG';for(const k of Object.keys(c).slice(0,8)){const sk=s.find(e=>e.kind===k),w=document.createElement('span'),n=document.createElement('em');n.textContent='×'+c[k];w.append(UK.icon(k,(G.teams[s[0].team]||{}).color,0,sk&&sk.s,(sk&&sk.ofac)||(G.teams[s[0].team]||{}).fac),n);w.dataset.tt=c[k]+'× '+(sk.s.name);g.append(w);}el.append(g,b,sp);}
  else el.append(b,sp);if(tip.textContent)el.append(tip);
  el._sp=sp;el._hpb=hpb;el._mbi=mbi;el._mt=mtEl;el._ar=arEl;el._ammoH=ah;
  {const can=s.some(u=>!u.isB&&u.team===ME&&!u.s.noAttack);const r=document.createElement('div');r.className='cmdrow'+(can?'':' off');const bd=document.createElement('button');bd.textContent=(s.some(u=>u.defend)?'✓ ':'')+'Guard (G)';bd.onclick=()=>{G.defm=!G.defm;G.amove=false;G.place=null;G.aim=null;G.uaim=null;G.lgM=null;G._supDrag=null;updateUI();};const ba=document.createElement('button');ba.textContent='Attack (F)';ba.title='Advance to the spot you right-click and fight everything on the way';ba.onclick=()=>{G.amove=!G.amove;G.defm=false;G.place=null;G.aim=null;G.uaim=null;G.lgM=null;G._supDrag=null;updateUI();};if(G.amove){ba.classList.add('on');ba.textContent=TOUCHUI?'⚔ Attack: tap map…':'⚔ Attack: right-click target…';}bd.textContent=G.defm?(TOUCHUI?'🛡 Guard: tap map…':'🛡 Guard: right-click spot…'):'🛡 '+bd.textContent;if(G.defm)bd.classList.add('on');bd.title='Hold the spot you right-click: engage anything that comes near it, then return';const bs=document.createElement('button');bs.textContent='■ Halt (X)';bs.onclick=()=>{doAct({t:'stop',ids:s.filter(u=>!u.isB&&u.team===ME).map(u=>u.id)});};const br=document.createElement('button');br.textContent=s.some(u=>u.retreat)?'↩ Retreating…':'↩ Retreat (R)';br.title='Run back to the nearest HQ, barracks or factory: a bit faster and harder to hit, no stopping to fight';br.onclick=()=>{retSel();};const bv=document.createElement('button');bv.className='stanceBtn';bv.textContent=stanceLabel()+' (V)';bv.title='Army stance — click or press V to cycle Assault / Hold / Guerrilla';bv.onclick=cycleStance;const bcn=document.createElement('button');bcn.className='cnBtn';bcn.textContent='✕ Cancel';{bcn.disabled=!ci;bcn.title=ci?ci.tip+' (Backspace / Delete)':'Nothing to cancel (select a building with a queue or a builder)';bcn.onclick=e=>doCancel(e.shiftKey);}const bt=document.createElement('button');bt.textContent='▣ Type (T)';bt.title='Select every one of your units on the map that is the same type as the selection (hotkey T)';bt.onclick=selectTypes;{const df=s.some(u=>u.defend),rt=s.some(u=>u.retreat),sl=stanceLabel(),sm=/^(\S+) (.*)$/.exec(sl)||['','◈',sl||'Stance'];ordLab(ba,'⚔',G.amove?(TOUCHUI?'Tap map…':'Right-click…'):'Attack','F');ordLab(bd,(df&&!G.defm?'✓ ':'')+'🛡',G.defm?(TOUCHUI?'Tap map…':'Right-click…'):'Guard','G');ordLab(bt,'▣','Same type','T');ordLab(bs,'■','Halt','X');ordLab(br,'↩',rt?'Retreating…':'Retreat','R');ordLab(bv,sm[1],sm[2],'V');ordLab(bcn,'✕','Cancel','Del');}const bldOnly=(()=>{const o=s.filter(u=>!u.isB&&u.team===ME&&!u.dead);return o.length>0&&o.every(u=>u.kind==='dozer');})();
  /* order: Attack, Guard, Halt, Retreat (Dig in joins after them in ordDock); Construction Vehicles get Cancel instead (Abdullah 2026-11-14 21:05) */
  if(bldOnly){r.className='cmdrow';r.append(bcn);}else r.append(ba,bd,bs,br);/* Type, Resupply and stance buttons removed (Abdullah 2026-11-14 19:18); T and Z hotkeys stay */if(!can&&!bldOnly){const why='Select combat units to use orders';for(const x of r.children){if(x===bcn)continue;x.disabled=true;x.title=why;}}else{ba.title+=' (hotkey F)';bs.title='Halt: stop moving and hold position (hotkey X)';}if(can)el.append(r);else el.append(r);try{tactRow(el,s);if(typeof lgRow==='function')lgRow(el,s);}catch(_){}ordDock(el);}
  {const ap=$('app'),o=!!el.querySelector('.cmdrow:not(.off)');if(ap.classList.contains('orders')!==o)ap.classList.toggle('orders',o);}
  {const trs=s.filter(u=>!u.isB&&u.s&&u.s.cap&&u.team===ME&&!u.dead);if(trs.length>1&&trs.length===s.filter(u=>!u.isB).length){const ub=document.createElement('button');ub.className='btn wide';ub.style.marginTop='6px';ub.textContent='Unload all '+trs.length+' transports';ub.title=(TOUCHUI?'Or tap one of them again':'Or right-click one of them')+' to unload them all';ub.onpointerdown=ev=>{ev.preventDefault();for(const tr of trs)doAct({t:'unl',tid:tr.id});};el.append(ub);}}
  if(s.length===1&&!s[0].isB&&s[0].s.cap&&s[0].team===ME){const tr=s[0],n=MODE==='client'?(tr.cargoN!=null?tr.cargoN:(tr.cargo?tr.s.cap:0)):cargoLoad(tr);
    const d=document.createElement('div');d.className='tunlist';
    if(MODE==='client'){d.innerHTML=`<b>Cargo: ${n} / ${tr.s.cap}</b><br>`+(n?'Units aboard.':'Empty.');}
    else{const cnt={};for(const u of (tr.cargo||[]))cnt[u.s.name]=(cnt[u.s.name]||0)+1;
      d.innerHTML=`<b>Cargo: ${n} / ${tr.s.cap}</b>`+(n?'<br>'+Object.entries(cnt).map(([nm,v])=>`${v} × ${nm}`).join('<br>'):'<br>Empty.');}
    el.append(d);
    const ub=document.createElement('button');ub.className='btn wide';ub.style.marginTop='6px';ub.disabled=!n;ub.textContent='Unload cargo here'+` (${n}/${tr.s.cap})`;const tid=tr.id;ub.onpointerdown=ev=>{ev.preventDefault();if(!ub.disabled)doAct({t:'unl',tid});};el.append(ub);}
  if(s.length===1&&!s[0].isB&&s[0].s&&s[0].s.jam&&s[0].team===ME)el.append(spoofBtn(s[0]));
  if(s.some(u=>!u.isB&&u.kind==='spy'&&u.team===ME&&!u.dead))el.prepend(spyCard(s));
  {if(hu)el.prepend(habBtn(hu));if(lu)for(const b of ldrBtns(lu).reverse())el.prepend(b);}
  {if(ps.length)el.prepend(pingBtn(ps));}
  if(s.length===1&&s[0].isB&&s[0].kind==='garrison'&&s[0].team===ME){const c=civAtXYAny(s[0].x,s[0].y),n=MODE==='client'?(s[0].occN|0):(c?c.occ.length:0),cap=MODE==='client'?(s[0].capN|0):(c?c.cap:0);const d=document.createElement('div');d.className='tunlist';const dgo=c&&c.dug;d.innerHTML='<b>Troops inside: '+n+' / '+cap+'</b><br>'+(dgo?'Dugout: strong cover against rifles and shrapnel, firing out at 20% longer range. Shells, rockets, tank guns and flame bring it down. Right-click the ground to bring them out, or right-click the dugout with more infantry to add them.':'Safe inside, firing out at 20% longer range. Shells, rockets and tank guns can bring the building down.');el.append(d);const ub=document.createElement('button');ub.className='btn wide';ub.style.marginTop='6px';ub.textContent='Bring troops out';const tid=s[0].id;ub.onpointerdown=ev=>{ev.preventDefault();doAct({t:'ungar',tid});};el.append(ub);}
  if(s.length===1&&s[0].isB&&s[0].kind==='bunker'&&s[0].team===ME&&s[0].built>=1){const b0=s[0],n=MODE==='client'?(b0.occN|0):(b0.gar?b0.gar.length:0),cap=MODE==='client'?(b0.capN||BUNKER_CAP):BUNKER_CAP;const d=document.createElement('div');d.className='tunlist';
    if(MODE==='client'){d.innerHTML=`<b>Inside the bunker: ${n} / ${cap}</b><br>`+(n?'Infantry firing from armored firing slits (+20% range).':'Empty. Select infantry and right-click the bunker to garrison.');}
    else{const cnt={};for(const u of (b0.gar||[]))cnt[u.s.name]=(cnt[u.s.name]||0)+1;d.innerHTML=`<b>Inside the bunker: ${n} / ${cap}</b>`+(n?'<br>'+Object.entries(cnt).map(([nm,v])=>`${v} × ${nm}`).join('<br>'):'<br>Empty. Select infantry and '+(TOUCHUI?'tap':leftOrders()?'click':'right-click')+' the bunker to garrison.');}
    el.append(d);if(n){const ub=document.createElement('button');ub.className='btn wide';ub.style.marginTop='6px';ub.textContent='Evacuate bunker';const tid=b0.id;ub.onpointerdown=ev=>{ev.preventDefault();doAct({t:'unl',tid});};el.append(ub);}}
  if(s.length===1&&s[0].isB&&isTun(s[0])&&s[0].team===ME&&s[0].built>=1){const FT=s[0].kind==='fort',n=FT?(MODE==='client'?(T.fortN|0):fortN(ME)):(MODE==='client'?(T.tunN|0):T.tun.length),K=FT?(MODE==='client'?(T.fortK||{}):fortKinds(ME)):(MODE==='client'?(T.tunK||{}):tunKinds(T));const d=document.createElement('div');d.className='tunlist';d.innerHTML='<b>'+(FT?'Inside the Mountain Fortress: '+n+' / '+FORT_CAP:'In the tunnel network: '+n+' / '+tunCap(ME))+'</b>'+(n?'<br>'+Object.entries(K).sort((a,b)=>b[1]-a[1]).map(([k,v])=>v+' × '+((()=>{try{return stats(T.fac,k).name}catch(_){return k}})())).join('<br>'):'<br>Empty. '+(TOUCHUI?'Tap':leftOrders()?'Click':'Right-click')+(FT?' the fortress':' a tunnel')+' with units selected to send them in.'+(FT?' Units inside heal and only leave through the fortress.':''));el.append(d);}
  if(s.length===1&&s[0].isB&&isTun(s[0])&&s[0].team===ME&&s[0].built>=1&&(s[0].kind==='fort'?(MODE==='client'?T.fortN:fortN(ME)):(MODE==='client'?T.tunN:T.tun.length))){const ub=document.createElement('button');ub.className='btn wide';ub.style.marginTop='6px';ub.textContent='Bring units out here';const tid=s[0].id;ub.onpointerdown=ev=>{ev.preventDefault();doAct({t:'unl',tid});};el.append(ub);}
  if(s.length===1&&tunLinkExit(ME,s[0])&&(MODE==='client'?T.tunN:T.tun.length)){const ub=document.createElement('button');ub.className='btn wide';ub.style.marginTop='6px';ub.textContent='Bring my tunnel units out here (linked tunnels)';const tid=s[0].id;ub.onpointerdown=ev=>{ev.preventDefault();doAct({t:'unl',tid,pool:1});};el.append(ub);}   /* Resistance bloc */
  const net=$('net');if(MODE!=='single'){const nt=`<b>●</b> Online · vs ${vsText()}`;if(net.hidden)net.hidden=false;if(net.dataset.h!==nt){net.dataset.h=nt;net.innerHTML=nt;}}else if(!net.hidden)net.hidden=true;}
$('supbtn').onclick=()=>{G.place=null;G.uaim=null;G.amove=false;G.defm=false;G.lgM=null;G._supDrag=null;G.aim='sup';updateUI();};


/* ---------- squads: group units so they move together ---------- */
// Up to 5 squads. "Group selected" (or Ctrl/Shift + 1-5) puts the selection in a squad; click a squad button or press 1-5 to
// select it, click twice to jump the camera to it. A squad moves in formation at the pace of its slowest unit.
const SQN=9;function sqList(i){if(!G||!G.sq)return[];const ids=G.sq[i]||[];return ids.map(id=>G.byId.get(id)).filter(u=>u&&!u.dead&&u.team===ME);}
function sqOfSel(){const own=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);if(own.length<2)return -1;for(let i=1;i<=SQN;i++){const L=sqList(i);if(L.length&&L.length===own.length&&own.every(u=>L.includes(u)))return i;}return -1;}
// Formation presets (Abdullah 2026-11-07): the bar under Squads (or the O key) arranges the selection and then every move/attack-move
// order keeps that formation (units match the slowest pace). "Free" = the old behaviour.
let FMP=null,FMKEEP=1;const FMINFO={line:['Line','Wide front: most guns bear at once, thin in depth - breaks if hit from the side or air.'],column:['Column','Road march: fast and compact, but strung out and easy to ambush - deploy before contact.'],wedge:['Wedge','Armor spearhead with infantry behind: punch through a point, but the flanks are exposed.'],box:['Box','Defensive ring: armor and AT teams face out, infantry and artillery inside - safe from all sides, slow and fires less ahead.'],spread:['Spread','Wide gaps: far fewer losses to artillery and air, but weak concentrated fire and slow to support each other.']};
function fmGoX(){const s=sqOfSel()>0;return {fm:(s||(FMP&&FMKEEP))?1:0,fp:FMP||undefined};}
function fmPick(k){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead).map(u=>u.id);FMP=k;if(k&&ids.length>1){doAct({t:'form',ids,f:k,fm:FMKEEP?1:0});speak(1);}sfxUI(520);fmBar();}
function fmCycle(){const o=[null,...Object.keys(FMINFO)];fmPick(o[(o.indexOf(FMP)+1)%o.length]);pushLog('Formation: '+(FMP?FMINFO[FMP][0]:'Free'),'g');}
function fmBar(){return;/* formations removed (Abdullah 2026-11-14 19:18 "Remove formations"); squads and the right-drag infantry line stay */const sb=document.querySelector('.sqbar');if(!sb)return;let el=document.getElementById('fmb');if(!el){el=document.createElement('div');el.id='fmb';el.style.cssText='display:flex;flex-wrap:wrap;gap:3px;margin-top:4px;font:12px system-ui,sans-serif';sb.append(el);}
  el.textContent='';const add=(t,k,tip)=>{const b=document.createElement('button');b.textContent=t;b.title=tip;b.style.cssText='padding:2px 6px;border:1px solid #556;border-radius:4px;background:'+((k===FMP&&k!==undefined)?'#3d5a3a':'#1d2420')+';color:#e8efe6;cursor:pointer;font:inherit';b.onclick=()=>{if(k==='keep'){FMKEEP=FMKEEP?0:1;fmBar();}else fmPick(k);};el.append(b);};
  add('Free',null,'No formation: units go where you send them (O cycles formations).');for(const k in FMINFO)add(FMINFO[k][0],k,FMINFO[k][0]+': '+FMINFO[k][1]+' The game puts armor in front, infantry beside/behind, anti-tank teams on the flanks, artillery and AA at the rear.');
  add(FMKEEP?'Hold: on':'Hold: off','keep','Hold formation while moving: units match the slowest unit\'s speed and keep their slots on move and attack-move orders.');}
function sqAssign(i){const own=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);if(!own.length)return false;G.sq=G.sq||{};for(let k=1;k<=SQN;k++)if(k!==i&&G.sq[k])G.sq[k]=G.sq[k].filter(id=>!own.some(u=>u.id===id));G.sq[i]=own.map(u=>u.id);pushLog(`Squad ${i} formed: ${own.length} unit${own.length>1?'s':''}. It will move in formation.`,'g');sfxUI(520);renderSquads();return true;}
let sqLast={i:0,t:0};function sqSelect(i){const L=sqList(i);if(!L.length)return;const now=performance.now();if(sqLast.i===i&&now-sqLast.t<450){const x=L.reduce((s,u)=>s+u.x,0)/L.length,y=L.reduce((s,u)=>s+u.y,0)/L.length;centerOn(x,y);}sqLast={i,t:now};G.sel=L.slice();speak(0);updateUI();renderSquads();}
function renderSquads(){const el=$('sqs');if(!el||!G)return;
  const own=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead),ownN=own.length;
  if(!el.children.length)for(let i=1;i<=SQN;i++){const b=document.createElement('button');b.dataset.i=i;b.onclick=e=>{const ow=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);if(e.shiftKey||e.ctrlKey||(!sqList(i).length&&ow.length))sqAssign(i);else sqSelect(i);};el.append(b);}
  const lists=[];for(let i=1;i<=SQN;i++)lists[i]=sqList(i);
  let cur=-1;if(ownN>=2){for(let i=1;i<=SQN;i++){const L=lists[i];if(L.length&&L.length===ownN&&own.every(u=>L.includes(u))){cur=i;break;}}}
  G.sqOf={};const bks=[];let shown=false;
  for(let i=1;i<=SQN;i++){const L=lists[i];if(G.sq)G.sq[i]=L.map(u=>u.id);for(const u of L)G.sqOf[u.id]=i;
    if(L.length){const ms=L.map(moraleOf).filter(Boolean);let pct=-1,st='',rt=0;
      if(ms.length){const avg=ms.reduce((a,m)=>a+m.v,0)/ms.length,fl=ms.every(m=>m.st==='fearless');rt=ms.some(m=>m.st==='routing')?1:0;st=fl?'fearless':rt?'routing':avg>.66?'steady':avg>.35?'shaken':'breaking';pct=Math.round(avg*100);}
      bks[i]='u|'+L.length+'|'+pct+'|'+st+'|'+rt+'|'+(cur===i?1:0);}
    else if(!shown){shown=true;bks[i]='p|'+(cur===i?1:0);}
    else bks[i]='h';}
  const sig=bks.slice(1).join(';')+'#'+(ownN<1?1:0);
  if(el.dataset.sqSig===sig)return;el.dataset.sqSig=sig;
  for(let i=1;i<=SQN;i++){const b=el.children[i-1],bk=bks[i];if(b.dataset.bk===bk)continue;b.dataset.bk=bk;const L=lists[i];
    if(bk[0]==='u'){
      if(b.style.display!=='')b.style.display='';
      if(!b._sm){b.innerHTML='';b._n=document.createTextNode(String(i));b._sm=document.createElement('small');b._q=document.createElement('span');b._q.className='sqm';b._qi=document.createElement('i');b._q.append(b._qi);b.append(b._n,b._sm,b._q);}
      const smT=`${L.length} unit${L.length>1?'s':''}`;if(b._sm.textContent!==smT)b._sm.textContent=smT;
      const p=bk.split('|'),pct=+p[2],st=p[3],rt=+p[4];
      if(pct>=0){b._q.hidden=false;b._qi.style.width=pct+'%';b._qi.style.background=MOR_COL[st];b._q.title='Squad morale: '+MOR_TXT[st];}else b._q.hidden=true;
      b.classList.toggle('rout',!!rt);b.classList.toggle('on',cur===i);b.classList.remove('empty');
      b.title=`Squad ${i}: click to select, click again to find it. Shift+click to replace it with the selection.`;
    }else if(bk[0]==='p'){
      b._sm=null;if(b.style.display!=='')b.style.display='';b.textContent='+ Squad';b.classList.toggle('on',cur===i);b.classList.add('empty');b.classList.remove('rout');
      b.title='Put the selected units in a new squad (or Ctrl+'+i+')';
    }else{if(b.style.display!=='none')b.style.display='none';}}
  const mk=$('sqMake');if(mk)mk.disabled=ownN<1;}
function selectTypes(){if(!G||G.over)return;const mine=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead),ks=new Set(mine.map(u=>u.kind));G.sel=G.ents.filter(u=>u.team===ME&&!u.isB&&!u.dead&&(ks.size?ks.has(u.kind):!['harv','hacker','dozer'].includes(u.kind)));if(G.sel.length)speak(0);updateUI();}
function selectArmy(){if(!G)return;G.sel=G.ents.filter(u=>u.team===ME&&!u.isB&&!['harv','hacker','dozer','ammot'].includes(u.kind)&&!u.dead);if(G.sel.length)speak(0);updateUI();}
{const mk=$('sqMake');if(mk&&!$('sqAll')){const w=document.createElement('span');w.className='sqbtns';const a=document.createElement('button');a.id='sqAll';a.textContent='All army';a.title='Select every combat unit you have (Ctrl+A)';a.onclick=selectArmy;mk.replaceWith(w);w.append(a,mk);}}
if($('sqMake'))$('sqMake').onclick=()=>{if(!G)return;let i=0;for(let k=1;k<=SQN;k++)if(!sqList(k).length){i=k;break;}if(!i)i=1;sqAssign(i);};
/* ---------- input ---------- */
function mpos(e){const r=typeof cvRect==='function'?cvRect():cv.getBoundingClientRect();mouse.x=e.clientX-r.left;mouse.y=e.clientY-r.top;}
if(typeof cvRectInv==='function'){addEventListener('resize',cvRectInv);addEventListener('scroll',cvRectInv,{passive:true});try{new ResizeObserver(cvRectInv).observe(cv);}catch(e){}}
function pickAt(sx,sy,own){let best=null,bd=1e9;for(const e of G.ents){if(e.dead||!vis(e))continue;if(own&&e.team!==ME)continue;if(e.team!==ME&&e.hid)continue;const p=toScreen(e.x,unitH(e)+entHeightMid(e)*.6,e.y);const rad=Math.max(PICKMIN,(e.isB?e.size*.55:e.r+3)*PPU);const d=Math.hypot(p.x-sx,p.y-sy);if(d<rad&&d<bd){bd=d;best=e;}}return best;}
function fieldAt(w){const i=G.fields.findIndex(f=>Math.hypot(f.x-w.x,f.y-w.y)<f.r+10);return i;}
cv.addEventListener('mouseenter',e=>{mpos(e);mouse.in=true;});cv.addEventListener('mouseleave',()=>{mouse.in=false;});
cv.addEventListener('mousemove',e=>{mpos(e);});
cv.addEventListener('pointerdown',()=>{RV.fl=0;if(typeof cancelCamIntro==='function')cancelCamIntro();},true);   // any click on the battlefield ends the rally flag's flash at once (06-view)
cv.addEventListener('wheel',e=>{e.preventDefault();if(typeof cancelCamIntro==='function')cancelCamIntro();if(e.shiftKey){const v=e.deltaY||e.deltaX;if(v)tiltBy(v>0?.045:-.045);return;}const dy=(e.deltaMode===1?e.deltaY*33:e.deltaY)*(SET.inv?-1:1)*(SET.zm||100)/100;camTarget();const od=cam.td,nd=Math.max(ZMIN,Math.min(zmax(),cam.td*Math.exp(dy*.0012)));cam.td=nd;{const w=screenToWorld(mouse.x,mouse.y);if(w){const f=1-nd/od;const o=camVec(0,cam.dist*.08);cam.tx+=(w.x-(cam.tx-o.x))*f*.9;cam.ty+=(w.y-(cam.ty-o.y))*f*.9;}}},{passive:false});
// After an order the ordered units deselect so the next click selects fresh (Abdullah 2026-10-30 20:54). Kept when Shift
// queues, when Settings > Mouse > mKeep is on, or when a targeting mode is active. Production-building rally points never count.
function houseThru(t,units){return !!t&&!t.isB&&!t.aband&&ally(t.team,ME)&&units.some(u=>u!==t&&canGarrison(u));}   // t = a plain friendly unit under the cursor while other infantry is selected
function ordDone(shift){if(!G||SET.mKeep||shift||G.place||G.aim)return;if(G.sel.some(u=>!u.isB&&u.team===ME))G.sel=[];}
function issueCmdD(w,t,rally){const had=G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead);const ok=issueCmd(w,t,rally);if(ok&&had)ordDone(G.qShift);return ok;}
function issueCmd(w,t,rally){
    {const x=exitIntent(t,MODK.alt);if(x)return doExit(x,w,t);}
    const units=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);
    if(rally&&!units.length&&prodSel()){doAct({t:'rally',x:w.x,y:w.y,ids:G.sel.filter(b=>b.isB&&b.team===ME&&!b.dead&&CATS.includes(b.kind)&&b.built>=1).map(b=>b.id)});pushLog('Rally point set for the selected building.');try{RV.fl=performance.now()+1500;sfxUI(560);mark({x:w.x,y:w.y,r:20,t:0,d:.6,c:0x38dcff});}catch(e){}return true;}   /* C&C Generals: right-click sets rally point and keeps the production building selected */
    if(!units.length)return false;const ids=units.map(u=>u.id);
    if(spyIssue(w,t,units))return true;
    if(!t&&G.rubN&&rubAt(w.x,w.y)&&units.some(u=>u.kind==='dozer')){const dz=units.filter(u=>u.kind==='dozer');doAct({t:'clr',ids:dz.map(u=>u.id),k:Math.floor(w.y/CELL)*GW+Math.floor(w.x/CELL)});const rest=units.filter(u=>u.kind!=='dozer');if(rest.length)doAct({t:'go',ids:rest.map(u=>u.id),x:w.x,y:w.y,mode:'move'});speak(1);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0x74d08f});pushLog('Clearing the rubble.');return true;}
    if(!t){const di=damAt(w);if(di>=0){doAct({t:'atkDam',ids,fi:di});speak(2);markT(G.dams[di].x,G.dams[di].y,40,null,'atk');pushLog('Attacking the dam - if it breaks, the valley floods.');return true;}}
    if(!t){const oi=G.oil.findIndex(o=>!o.dead&&!ally(o.owner,ME)&&o.owner>=0&&Math.hypot(o.x-w.x,o.y-w.y)<38);if(oi>=0){doAct({t:'atkOil',ids,fi:oi});speak(2);markT(G.oil[oi].x,G.oil[oi].y,30,null,'atk');return true;}}
    if(!t){const ac=cacheAt(w);if(ac){if(ally(ac.team,ME)){doAct({t:'resup',k:'toSupply',ids,x:ac.x,y:ac.y,cid:ac.id});speak(1);mark({x:ac.x,y:ac.y,r:24,t:0,d:.5,c:0x74d08f});pushLog(units.every(u=>u.kind==='ammot'&&!u.smug)?'Ammo Truck assigned to refill ammo pile.':'Moving to reload at ammo pile.');return true;}
      const inf=units.filter(u=>isInf(u.s)&&!u.s.noAttack),rest=units.filter(u=>!isInf(u.s)&&u.kind!=='harv'&&u.kind!=='dozer'&&u.kind!=='ammot'&&!u.s.noAttack);
      if(inf.length){doAct({t:'go',ids:inf.map(u=>u.id),x:ac.x,y:ac.y,mode:'move'});pushLog('Infantry moving to capture enemy ammo pile.');}
      if(rest.length){doAct({t:'resup',k:'atkCache',ids:rest.map(u=>u.id),cid:ac.id});pushLog('Attacking enemy ammo pile.');}
      if(inf.length||rest.length){speak(inf.length?1:2);mark({x:ac.x,y:ac.y,r:24,t:0,d:.5,c:inf.length?0x74d08f:0xea5a40});return true;}}}
    // units that can't go in (too big, aircraft, the transport itself) just move up next to it
    const nextTo=(rest,x,y)=>{if(rest.length)doAct({t:'go',ids:rest.map(u=>u.id),x,y,mode:'move'});};
    if(t&&ally(t.team,ME)&&t.isB&&(t.kind==='depot'||t.kind==='hq')&&units.some(u=>u.kind==='ammot'&&!u.smug)){const trs=units.filter(u=>u.kind==='ammot'&&!u.smug);doAct({t:'resup',k:'refill',ids:trs.map(u=>u.id)});nextTo(units.filter(u=>!trs.includes(u)),t.x,t.y);speak(1);markT(t.x,t.y,30,t,'wp');pushLog('Ammo Truck returning to refill.');return true;}
    if(t&&ally(t.team,ME)&&!t.isB&&t.kind==='ammot'&&!t.smug&&units.some(u=>u!==t&&u.kind!=='ammot'&&!u.s.noAttack)){const cu=units.filter(u=>u!==t&&u.kind!=='ammot');doAct({t:'resup',k:'toSupply',ids:cu.map(u=>u.id),x:t.x,y:t.y});speak(1);markT(t.x,t.y,26,t,'wp');pushLog('Moving to reload at Ammo Truck.');return true;}
    if(t&&ally(t.team,ME)&&!t.isB&&t.kind!=='ammot'&&units.some(u=>u!==t&&u.kind==='ammot'&&!u.smug)){const trs=units.filter(u=>u!==t&&u.kind==='ammot'&&!u.smug);doAct({t:'resup',k:'escort',ids:trs.map(u=>u.id),tid:t.id});nextTo(units.filter(u=>!trs.includes(u)),t.x,t.y);speak(1);markT(t.x,t.y,26,t,'wp');pushLog('Ammo Truck escorting unit.');return true;}
    if(t&&t.team===ME&&!t.isB&&t.s.cap&&units.some(u=>u!==t&&canBoard(t,u))){const inn=units.filter(u=>u!==t&&canBoard(t,u));doAct({t:'board',ids:inn.map(u=>u.id),tid:t.id});nextTo(units.filter(u=>u!==t&&!inn.includes(u)&&u.s.dom!=='naval'),t.x,t.y);speak(1);markT(t.x,t.y,30,t,'gar');return true;}
    if(t&&t.team===ME&&!t.isB&&units.every(u=>u.s&&u.s.cap)&&units.some(u=>u!==t&&canBoard(u,t))){const tr=units.find(u=>u!==t&&canBoard(u,t)&&cargoLoad(u)+cargoNeed(u,t)<=u.s.cap)||units.find(u=>u!==t&&canBoard(u,t));if(tr){doAct({t:'board',ids:[t.id],tid:tr.id});speak(1);markT(t.x,t.y,30,t,'gar');return true;}}
    if(t&&ally(t.team,ME)&&t.isB&&t.kind==='bunker'&&t.built>=1&&units.some(u=>canGarrison(u))){const inn=units.filter(u=>canGarrison(u));doAct({t:'bun',ids:inn.map(u=>u.id),tid:t.id});nextTo(units.filter(u=>!inn.includes(u)&&u.s.dom!=='naval'),t.x,t.y);speak(1);markT(t.x,t.y,30,t,'gar');return true;}
    if(t&&(t.team===ME||tunLinkEnter(ME,t))&&t.isB&&(isTun(t)||isPost(t))&&t.built>=1&&units.some(u=>!isPost(t)||isInf(u.s))&&units.some(u=>u.s.dom==='ground'&&u.kind!=='harv')){const inn=units.filter(u=>u.s.dom==='ground'&&u.kind!=='harv');doAct({t:'tun',ids:inn.map(u=>u.id),tid:t.id});nextTo(units.filter(u=>!inn.includes(u)&&u.s.dom!=='naval'),t.x,t.y);speak(1);markT(t.x,t.y,30,t,'gar');return true;}
    if(t&&t.team===ME&&t.isB&&t.built<1&&units.some(u=>u.kind==='dozer')){doAct({t:'bldGo',ids:units.filter(u=>u.kind==='dozer').map(u=>u.id),tid:t.id,q:MODK.shift?1:0});speak(1);markT(t.x,t.y,30,t,'wp');return true;}
    if(t&&!ally(t.team,ME)&&t.aband&&units.some(u=>isInf(u.s)&&!u.s.noAttack)){const inf=units.filter(u=>isInf(u.s)&&!u.s.noAttack);doAct({t:'go',ids:inf.map(u=>u.id),x:t.x,y:t.y,mode:'move'});const rest=units.filter(u=>!inf.includes(u));if(rest.length)doAct({t:'go',ids:rest.map(u=>u.id),x:t.x,y:t.y,mode:'amove'});speak(1);markT(t.x,t.y,30,t,'wp');pushLog('Infantry moving to capture the abandoned vehicle.');return true;}
    if(t&&ally(t.team,ME)&&t.aband&&!t.isB&&units.some(u=>isInf(u.s)&&!u.s.noAttack)){doAct({t:'go',ids:units.filter(u=>isInf(u.s)&&!u.s.noAttack).map(u=>u.id),x:t.x,y:t.y,mode:'move'});speak(1);markT(t.x,t.y,30,t,'wp');return true;}
    if(t&&!ally(t.team,ME)){doAct({t:'atk',ids,tid:t.id});speak(2);markT(t.x,t.y,24,t,'atk');return true;}
    // a friendly soldier standing in front of a house must not swallow the click: with infantry selected, a right-click on
    // him over a house still means "go into that house" (found by the tutorial test: soldiers thrown out by a revolt stand
    // at the door, and the click on the ringed house only shuffled the squad). houseThru is shared with the cursor (clickIntent).
    {const c=(!t||(t.kind==='garrison'&&ally(t.team,ME))||houseThru(t,units))?(t&&t.kind==='garrison'?civAtXYAny(t.x,t.y):civUnder(mouse.x,mouse.y,w)):null;
     if(c&&!c.dead){const inf=units.filter(u=>canGarrison(u));const rest=units.filter(u=>!canGarrison(u)&&u.kind!=='harv'&&u.kind!=='dozer'&&u.kind!=='hacker');
       if(inf.length){doAct({t:'gar',ids:inf.map(u=>u.id),ci:c.i});speak(1);markT(c.x,c.y,30,null,'gar');if(!rest.length)return true;}
       if(inf.length&&rest.length){nextTo(rest,c.x,c.y);return true;}
       if(rest.length&&!(t&&t.kind==='garrison')){doAct({t:'atkCiv',ids:rest.map(u=>u.id),ci:c.i});speak(2);markT(c.x,c.y,24,null,'atk');return true;}
       if(inf.length)return true;}}
    const fi=fieldAt(w);if(fi>=0&&units.some(u=>u.kind==='harv')){doAct({t:'fld',ids,fi});const rest=units.filter(u=>u.kind!=='harv').map(u=>u.id);if(rest.length)doAct({t:'go',ids:rest,x:w.x,y:w.y,mode:'move'});return true;}
    doAct({t:'go',ids,x:w.x,y:w.y,mode:'move',...fmGoX(),q:G.qShift?1:0});speak(1);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:G.qShift?0xe3b341:0x74d08f});return true;
}
// Controls (mouse), default "Standard" scheme:
//   LEFT selects & builds - click a unit/building (Shift+click adds/removes, double-click selects all of that type on
//   screen, drag a box to select units); empty ground deselects or cancels an armed attack/power/special/mode. Left-click deploys armed buildings.
//   RIGHT orders, attacks, rallies, powers/specials & line-up - click the ground to move, an enemy to attack, your own
//   transport/tunnel/building to go in, aim armed powers/Strike, specials, Attack-Move (F), Guard (G), Force-Fire
//   (Ctrl+right-click), waypoints/unload (Alt+right-click), or set rally point for a selected production building;
//   right-click also cancels building placement. Hold right-click & drag with units selected lines them up (nothing selected:
//   rapid-scrolls the camera; Settings > Mouse lets you switch right-drag back to rapid scroll).
// Settings > Mouse lets each function be chosen (saved in SET): mLG left-click on the ground with units selected
// (move | desel), mRC right-click (cancel = deselect & cancel | order = move & attack), mRDU right-drag with units
// (line | scroll), mRDN right-drag with nothing selected (scroll | box | none), mRS rapid-scroll speed, mCur contextual
// cursor, mPing order markers, mLock keep the mouse inside the game window (pointer lock, see MLOCK). Two presets:
// Standard (default) and Classic left-click (2003 Generals: left orders, right cancels/deselects, right-drag scrolls).
// Returning players migrate once (ctl4) so Standard right-drag with units selected uses line-up.
// Touch and pen have no right button, so a tap selects or orders as before. The cursor shows what a click will do.
let lastR={t:0,id:0},rDown=0;
const MDEF={mLG:'desel',mRC:'order',mRDU:'line',mRDN:'scroll',mAK:'f',mRS:100,mCur:1,mPing:1,mLock:1,mKeep:1,mCam:1};
const MPRE={std:{mLG:'desel',mRC:'order',mRDU:'line',mRDN:'scroll'},gen:{mLG:'move',mRC:'cancel',mRDU:'scroll',mRDN:'scroll'}};
if(SET.ctl3!==1){Object.assign(SET,MPRE.std,{mKeep:1});SET.ctl2=1;SET.ctl3=1;SET.ctl4=1;SET.keep3=1;try{saveSet();}catch(_){}}if(SET.ctl4!==1){if(SET.mRC==='order'&&SET.mRDU==='scroll')SET.mRDU='line';SET.ctl4=1;try{saveSet();}catch(_){}}for(const k in MDEF)if(SET[k]==null)SET[k]=MDEF[k];SET.mAK='f';delete SET.alt;SET.tk=0;   /* Breaking-news ticker and its corner clip removed (Abdullah 2026-11-14 18:32 "Remove breaking news clip") */
function mPreset(){for(const p in MPRE)if(Object.keys(MPRE[p]).every(k=>SET[k]===MPRE[p][k]))return p;return 'custom';}
function stdMouse(){return mPreset()==='std';}
function leftOrders(){return SET.mLG==='move';}
function rightOrders(){return SET.mRC==='order';}
// order markers (ground pings for move / attack orders), Settings > Mouse > Order markers
// order markers on the ground (Settings > Mouse > Order markers): both go to the one order-marker system ORDM (06d-orderfeel)
const MARKC={0x74d08f:'mv',0xea5a40:'am',0x6fb2ff:'gd',0xe3b341:'wp',0x38dcff:'rl'};
function mark(o){const k=MARKC[o.c];ordMark(k||'use',o.x,o.y,null,{r:k==='gd'?o.r:k?16:o.r,c:k?undefined:o.c});}
function markT(x,y,r,e,k){ordMark(k||'use',x,y,e||null,{r});}
const MODK={ctrl:false,alt:false,shift:false};
function selfSel(){return G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);}
function prodSel(){return G.sel.some(b=>b.isB&&b.team===ME&&!b.dead&&CATS.includes(b.kind)&&b.built>=1);}
function selectClick(t,shift){if(t&&t.team===ME){if(shift&&!t.isB){const i=G.sel.indexOf(t);i>=0?G.sel.splice(i,1):G.sel.push(t);}else G.sel=[t];}else if(t&&!shift)G.sel=[t];else if(!shift)G.sel=[];}
// a click on one of your own units/buildings that the selection can use (board, enter, garrison, build, re-crew) instead of selecting it
function helpOn(t,sel){return !!t&&ally(t.team,ME)&&((t.isB&&(t.kind==='depot'||t.kind==='hq')&&sel.some(u=>!u.isB&&u.team===ME&&u.kind==='ammot'&&!u.smug))||(!t.isB&&t.kind==='ammot'&&!t.smug&&sel.some(u=>!u.isB&&u!==t&&u.kind!=='ammot'&&!u.s.noAttack))||(!t.isB&&t.kind!=='ammot'&&sel.some(u=>!u.isB&&u!==t&&u.kind==='ammot'&&!u.smug))||(t.isB&&((t.team===ME&&t.built<1&&sel.some(u=>u.kind==='dozer'&&u.team===ME&&!u.dead))||(t.kind==='bunker'&&t.built>=1&&sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&canGarrison(u)))||(t.team===ME&&(isTun(t)||isPost(t))&&t.built>=1&&sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.s.dom==='ground'))))||(t.team===ME&&!t.isB&&t.s&&t.s.cap&&sel.some(u=>u!==t&&!u.isB&&canBoard(t,u)))||(t.team===ME&&!t.isB&&sel.length>0&&sel.every(u=>!u.isB&&u.team===ME&&!u.dead&&u.s&&u.s.cap)&&sel.some(u=>u!==t&&canBoard(u,t)))||(t.team===ME&&t.kind==='garrison'&&sel.some(u=>u.team===ME&&canGarrison(u)))||(t.team===ME&&!t.isB&&t.aband&&sel.some(u=>!u.isB&&u.team===ME&&isInf(u.s)&&!u.s.noAttack)));}
// Getting out needs no button (Abdullah 2026-10-28): with a loaded transport selected, right-click (tap) the transport
// itself to unload there, Alt+right-click a spot to drive there and unload; with a garrisoned building, bunker, or tunnel
// selected, right-click (tap) the ground and everyone comes out and runs there (an enemy: the garrison/bunker fires at it).
function ldTr(u){return !!u&&!u.isB&&u.team===ME&&!u.dead&&!!u.s&&!!u.s.cap&&(MODE==='client'?!!u.cargo:(u.cargo||[]).length>0);}
function garSel(){return G.sel.filter(b=>b.isB&&b.kind==='garrison'&&b.team===ME&&!b.dead);}
function bunSel(){return G.sel.filter(b=>b.isB&&b.kind==='bunker'&&b.team===ME&&!b.dead&&b.built>=1&&(MODE==='client'?(b.occN|0):(b.gar&&b.gar.length)));}
function tunSel(){const T=G.teams[ME],n=MODE==='client'?(T.tunN|0):(T.tun||[]).length,nf=MODE==='client'?(T.fortN|0):fortN(ME);const ps=G.sel.filter(b=>b.isB&&isPost(b)&&b.team===ME&&!b.dead&&b.built>=1&&(MODE==='client'||(b.gar&&b.gar.length)));return ((n||nf)?G.sel.filter(b=>b.isB&&isTun(b)&&b.team===ME&&!b.dead&&b.built>=1&&(b.kind==='fort'?nf:n)):[]).concat(ps);}
function exitIntent(t,alt){if(!G||G.over||G.place||G.aim||G.uaim||G.lgM||G.amove||G.defm)return null;const units=selfSel();
  if(t&&!alt&&G.sel.includes(t)&&ldTr(t)&&!units.some(u=>u!==t&&canBoard(t,u)))return{k:'unload',trs:units.filter(ldTr)};
  if(alt&&!t){const trs=units.filter(ldTr);if(trs.length)return{k:'unloadAt',trs,rest:units.filter(u=>!trs.includes(u))};}
  if(!units.length){const gs=garSel(),bs=bunSel(),ts=tunSel();if(t&&!ally(t.team,ME)&&(gs.length||bs.length))return{k:'fire',gs:gs.concat(bs)};if(!t&&(gs.length||bs.length||ts.length))return{k:'exit',gs,bs,ts};}
  return null;}
function doExit(x,w,t){if(x.k==='unload'){for(const tr of x.trs)doAct({t:'unl',tid:tr.id});speak(1);markT(t.x,t.y,30,t,'gar');pushLog(x.trs.length>1?'Transports unloading.':'Unloading here.');return true;}
  if(x.k==='unloadAt'){for(const tr of x.trs)doAct({t:'unl',tid:tr.id,at:1,x:w.x,y:w.y});if(x.rest.length)doAct({t:'go',ids:x.rest.map(u=>u.id),x:w.x,y:w.y,mode:'move'});speak(1);markT(w.x,w.y,22,null,'gar');pushLog('Driving there to unload.');return true;}
  if(x.k==='fire'){doAct({t:'atk',ids:x.gs.map(g=>g.id),tid:t.id});sfxUI(660);markT(t.x,t.y,24,t,'atk');return true;}
  for(const g of x.gs)doAct({t:'ungar',tid:g.id,at:1,x:w.x,y:w.y});for(const b of (x.bs||[]))doAct({t:'unl',tid:b.id,at:1,x:w.x,y:w.y});if(x.ts.length)doAct({t:'unl',tid:x.ts[0].id,at:1,x:w.x,y:w.y});
  sfxUI(660);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0x74d08f});return true;}
function exitClick(alt){if(!G||G.over)return false;const w=screenToWorld(mouse.x,mouse.y);if(!w)return false;const t=pickAt(mouse.x,mouse.y,false),x=exitIntent(t,alt!=null?alt:MODK.alt);if(!x)return false;doExit(x,w,t);updateUI();return true;}
function oilAt(w,neutralToo){return G.oil.findIndex(o=>!o.dead&&!ally(o.owner,ME)&&(neutralToo||o.owner>=0)&&Math.hypot(o.x-w.x,o.y-w.y)<38);}
// nowhere any selected unit can go (water for tanks, cliffs and mountains for everything on the ground)
function noGo(units,w){return units.length>0&&units.every(u=>!passXY(u.s.dom,w.x,w.y));}
// Ctrl+click: fire on what is under the cursor even if the unit would not pick it. The battle supports forcing an attack on
// enemies, enemy or neutral oil derricks and empty city buildings; firing at the ground or at friendly units is not available.
function forceTarget(t,w){if(t&&!t.dead)return ally(t.team,ME)?null:{t:'atk',tid:t.id,x:t.x,y:t.y};
  const di=damAt(w);if(di>=0)return{t:'atkDam',fi:di,x:G.dams[di].x,y:G.dams[di].y};
  const oi=oilAt(w,true);if(oi>=0)return{t:'atkOil',fi:oi,x:G.oil[oi].x,y:G.oil[oi].y};
  const c=civUnder(mouse.x,mouse.y,w);if(c&&!c.dead){if(c.g&&!c.g.dead)return ally(c.g.team,ME)?null:{t:'atk',tid:c.g.id,x:c.x,y:c.y};return{t:'atkCiv',ci:c.i,x:c.x,y:c.y};}return null;}
function forceFire(w,t,units){const f=forceTarget(t,w);if(!f){pushLog(t?'Force-fire on your own or allied units is not available.':`Force-fire on empty ground is not available - Ctrl+${leftOrders()?'left':'right'}-click an enemy, a derrick or a building.`,'w');try{sfxUI(220);}catch(_){}return false;}
  const ids=units.map(u=>u.id),a={t:f.t,ids};if(f.tid!=null)a.tid=f.tid;if(f.fi!=null)a.fi=f.fi;if(f.ci!=null)a.ci=f.ci;doAct(a);speak(2);markT(f.x,f.y,24,f.tid!=null?G.byId.get(f.tid):null,'atk');return true;}
// Alt+click: add a waypoint (units finish their current move first)
function waypoint(w,units){if(noGo(units,w)){try{sfxUI(220);}catch(_){}return false;}doAct({t:'go',ids:units.map(u=>u.id),x:w.x,y:w.y,mode:'move',...fmGoX(),q:1});speak(1);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0xe3b341});return true;}
/* ---------- contextual cursor (C&C Generals tactical RTS set, pre-encoded once at startup, zero per-frame allocations) ---------- */
const _curSvg=body=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">'+body+'</svg>');
const _CUR_PTR='<path d="M2 2L2 24.5L8.2 19L12.6 28.5L16.4 26.7L12 17.4L20.5 17.4Z" fill="#060a08" stroke="#060a08" stroke-width="2.4" stroke-linejoin="round"/><path d="M3.2 4.2L3.2 22L8.4 17.4L13 26.8L15 25.8L10.4 16.2L18 16.2Z" fill="#eef3ec"/><path d="M3.2 4.2L18 16.2L14.8 16.2L4.6 7.8L4.6 20.6L3.2 22Z" fill="#f4c444"/><path d="M4.6 7.8L14.8 16.2" stroke="#b57a14" stroke-width=".9"/>';
const _curFlag=(col,star)=>'<path d="M5 29.5V3.5" stroke="#060a08" stroke-width="4.4" stroke-linecap="round"/><path d="M5 29.5V3.5" stroke="#dde2da" stroke-width="2" stroke-linecap="round"/><path d="M6.5 4.5H26.5L21 10.5L26.5 16.5H6.5Z" fill="'+col+'" stroke="#060a08" stroke-width="2.4" stroke-linejoin="round"/>'+(star||'<path d="M9 7H22" stroke="#fff6d6" stroke-width="1.2" opacity=".7"/>');
const CURD={
  arrow:[2,2,'default',_curSvg(_CUR_PTR)],
  sel:[2,2,'default',_curSvg(_CUR_PTR+'<g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M19 23V20H22M27 20H30V23M30 27V30H27M22 30H19V27" stroke="#060a08" stroke-width="3.8"/><path d="M19 23V20H22M27 20H30V23M30 27V30H27M22 30H19V27" stroke="#48f58a" stroke-width="1.8"/></g>')],
  move:[16,16,'pointer',_curSvg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#041208" stroke-width="4.6"><path d="M11 4L16 9.5L21 4M11 28L16 22.5L21 28M4 11L9.5 16L4 21M28 11L22.5 16L28 21"/><circle cx="16" cy="16" r="4.2"/></g><g stroke="#34f57a" stroke-width="2.2"><path d="M11 4L16 9.5L21 4M11 28L16 22.5L21 28M4 11L9.5 16L4 21M28 11L22.5 16L28 21"/><circle cx="16" cy="16" r="4.2"/></g></g><circle cx="16" cy="16" r="1.5" fill="#dcffe8"/>')],
  attack:[16,16,'crosshair',_curSvg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#090303" stroke-width="4.6"><circle cx="16" cy="16" r="9.5"/><path d="M16 2V9M16 23V30M2 16H9M23 16H30M6 10V6H10M22 6H26V10M26 22V26H22M10 26H6V22"/></g><g stroke="#ff382c" stroke-width="2.2"><circle cx="16" cy="16" r="9.5"/><path d="M16 2V9M16 23V30M2 16H9M23 16H30"/></g><path d="M6 10V6H10M22 6H26V10M26 22V26H22M10 26H6V22" stroke="#ff7a5c" stroke-width="1.6"/></g><circle cx="16" cy="16" r="2.6" fill="#090303"/><circle cx="16" cy="16" r="1.5" fill="#fff0eb"/>')],
  force:[16,16,'crosshair',_curSvg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#0a0602" stroke-width="4.6"><circle cx="16" cy="16" r="8.8"/><path d="M16 2.5V9M16 23V29.5M2.5 16H9M23 16H29.5"/></g><g stroke="#ffaa22" stroke-width="2.2"><circle cx="16" cy="16" r="8.8"/><path d="M16 2.5V9M16 23V29.5M2.5 16H9M23 16H29.5"/></g></g><circle cx="16" cy="16" r="2.2" fill="#0a0602"/><circle cx="16" cy="16" r="1.3" fill="#fff4d6"/><path d="M23.5 30V22.5H29M23.5 26H28" fill="none" stroke="#0a0602" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M23.5 30V22.5H29M23.5 26H28" fill="none" stroke="#ffd257" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>')],
  amove:[16,16,'crosshair',_curSvg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#090303" stroke-width="4.6"><circle cx="16" cy="16" r="8.8"/><path d="M16 2V8.5M16 23.5V30M2 16H8.5M23.5 16H30M21.5 3.5H29.5V11.5M29.5 3.5L22.5 10.5"/></g><g stroke="#ff4526" stroke-width="2.2"><circle cx="16" cy="16" r="8.8"/><path d="M16 2V8.5M16 23.5V30M2 16H8.5M23.5 16H30"/></g><path d="M21.5 3.5H29.5V11.5M29.5 3.5L22.5 10.5" stroke="#ffd447" stroke-width="2.1"/></g><circle cx="16" cy="16" r="2.4" fill="#090303"/><circle cx="16" cy="16" r="1.3" fill="#ffe6d6"/>')],
  nogo:[16,16,'not-allowed',_curSvg('<g fill="none" stroke-linecap="round"><g stroke="#090202" stroke-width="5.6"><circle cx="16" cy="16" r="11"/><path d="M9.5 9.5L22.5 22.5M22.5 9.5L9.5 22.5"/></g><g stroke="#ff3028" stroke-width="3.1"><circle cx="16" cy="16" r="11"/><path d="M9.5 9.5L22.5 22.5M22.5 9.5L9.5 22.5"/></g></g>')],
  guard:[16,16,'crosshair',_curSvg('<path d="M16 3L27 7Q27 21.5 16 29Q5 21.5 5 7Z" fill="#081018" stroke="#081018" stroke-width="3.2" stroke-linejoin="round"/><path d="M16 4.6L25.4 8.2Q25.4 20.6 16 27.2Q6.6 20.6 6.6 8.2Z" fill="#ffb838" stroke="#ffe599" stroke-width="1"/><path d="M16 9V22M10.5 14.5H21.5M12 18.5L16 22.2L20 18.5" fill="none" stroke="#0a1218" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')],
  rally:[5,29,'pointer',_curSvg(_curFlag('#38dcff'))],
  way:[5,29,'pointer',_curSvg(_curFlag('#f2bd3a')+'<circle cx="24" cy="25.5" r="4.5" fill="#060a08"/><circle cx="24" cy="25.5" r="2.8" fill="#f2bd3a"/><circle cx="14.5" cy="28.5" r="2.8" fill="#060a08"/><circle cx="14.5" cy="28.5" r="1.5" fill="#f2bd3a"/>')],
  capture:[5,29,'pointer',_curSvg(_curFlag('#ffd43b','<path d="M13 7.4L14.2 10L17 10.3L14.9 12.1L15.5 14.8L13 13.4L10.5 14.8L11.1 12.1L9 10.3L11.8 10Z" fill="#3a2500"/>'))],
  resup:[16,16,'pointer',_curSvg('<circle cx="16" cy="16" r="11" fill="#08140c" stroke="#040a06" stroke-width="4"/><circle cx="16" cy="16" r="11" fill="none" stroke="#48f084" stroke-width="2"/><path d="M16 10V22M10 16H22" stroke="#8cffb0" stroke-width="3.6" stroke-linecap="round"/>')],
  enter:[16,16,'pointer',_curSvg('<path d="M4 15.5L16 4L28 15.5V28.5H4Z" fill="#061216" stroke="#040c10" stroke-width="3" stroke-linejoin="round"/><path d="M6 15.8L16 6.2L26 15.8V26.8H6Z" fill="#2ee8d4"/><rect x="12" y="18.5" width="8" height="8.5" fill="#051318"/><path d="M16 9.5V19M11.5 14.5L16 19.5L20.5 14.5" fill="none" stroke="#051318" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M16 9.5V19M11.5 14.5L16 19.5L20.5 14.5" fill="none" stroke="#e4fffb" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>')],
  exit:[16,16,'pointer',_curSvg('<path d="M3 15.5L13 5L23 15.5V28.5H3Z" fill="#06140c" stroke="#040a06" stroke-width="3" stroke-linejoin="round"/><path d="M5 15.8L13 7.2L21 15.8V26.8H5Z" fill="#4ce886"/><path d="M10 21H28.5M23.5 16L28.5 21L23.5 26" fill="none" stroke="#051208" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 21H28.5M23.5 16L28.5 21L23.5 26" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>')],
  place:[16,16,'copy',_curSvg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#060a08" stroke-width="4.4"><path d="M5 11V5H11M21 5H27V11M27 21V27H21M11 27H5V21M16 10V22M10 16H22"/></g><path d="M5 11V5H11M21 5H27V11M27 21V27H21M11 27H5V21" stroke="#42f584" stroke-width="2.1"/><path d="M16 10V22M10 16H22" stroke="#ffd447" stroke-width="2.1"/></g>')],
  aim:[16,16,'crosshair',_curSvg('<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#0a0302" stroke-width="4.6"><circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="6.5"/><path d="M16 1.5V6.5M16 25.5V30.5M1.5 16H6.5M25.5 16H30.5"/></g><circle cx="16" cy="16" r="12" stroke="#ff5220" stroke-width="2.2" stroke-dasharray="10 8.85"/><circle cx="16" cy="16" r="6.5" stroke="#ffaa28" stroke-width="2"/><path d="M16 1.5V6.5M16 25.5V30.5M1.5 16H6.5M25.5 16H30.5" stroke="#ff5220" stroke-width="2.2"/></g><circle cx="16" cy="16" r="2.6" fill="#0a0302"/><circle cx="16" cy="16" r="1.5" fill="#fff2d6"/>')],
  sell:[16,16,'pointer',c=>{c.beginPath();c.arc(16,16,12.5,0,7);c.lineWidth=3.8;c.strokeStyle='#051408';c.stroke();c.fillStyle='#2de066';c.fill();c.beginPath();c.arc(16,16,10.2,0,7);c.lineWidth=1.8;c.strokeStyle='#ffd447';c.stroke();c.font='900 18px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3.4;c.strokeStyle='#051408';c.strokeText('$',16,17.2);c.fillStyle='#f6fff4';c.fillText('$',16,17.2);}],
  repair:[16,16,'pointer',c=>{const w=()=>{c.beginPath();c.moveTo(6.5,25.5);c.lineTo(17.5,14.5);c.stroke();c.beginPath();c.arc(21.2,10.8,5.8,.75,Math.PI*2-.75);c.stroke();};c.lineCap='round';c.lineWidth=7;c.strokeStyle='#0a0602';w();c.lineWidth=3.6;c.strokeStyle='#ffb833';w();c.lineWidth=1.2;c.strokeStyle='#fff0b8';c.beginPath();c.moveTo(8,24);c.lineTo(16.5,15.5);c.stroke();}],
  scroll:[16,16,'all-scroll',_curSvg('<g stroke="#060a08" stroke-width="2.6" stroke-linejoin="round"><path d="M16 2L21 9H11Z" fill="#f4c444"/><path d="M16 30L21 23H11Z" fill="#f4c444"/><path d="M2 16L9 11V21Z" fill="#f4c444"/><path d="M30 16L23 11V21Z" fill="#f4c444"/><circle cx="16" cy="16" r="3.4" fill="#eef5ee"/></g>')],
  line:[16,16,'crosshair',_curSvg('<path d="M3 24L29 8" stroke="#041208" stroke-width="4.6" stroke-linecap="round"/><path d="M3 24L29 8" stroke="#34f57a" stroke-width="2.2" stroke-linecap="round"/><g stroke="#041208" stroke-width="1.6" fill="#dcffe8"><circle cx="6" cy="22" r="2.6"/><circle cx="12.5" cy="18" r="2.6"/><circle cx="19" cy="14" r="2.6"/><circle cx="25.5" cy="10" r="2.6"/></g>')]};
const CURS={},CURIMG={};
// pre-encode & cache EVERY cursor once at startup so gameplay/pointermove does zero canvas/string allocations
(function initCursors(){let c=null,x=null;for(const k in CURD){const [hx,hy,fb,src]=CURD[k];
  if(typeof src==='string'){CURIMG[k]=src;CURS[k]='url("'+src+'") '+hx+' '+hy+', '+fb;}
  else if(typeof src==='function'){try{if(!c){c=document.createElement('canvas');c.width=c.height=32;x=c.getContext('2d');}else x.clearRect(0,0,32,32);src(x);CURIMG[k]=c.toDataURL('image/png');CURS[k]='url("'+CURIMG[k]+'") '+hx+' '+hy+', '+fb;}catch(e){CURS[k]=fb;}}}})();
function curCss(k){return(k&&CURS[k])||'';}
// what a click on the battlefield would do right now (left click in the Generals scheme, right click in the alternate one)
function cursorIntent(){HOVE=null;if(!G||G.over)return '';const lo=leftOrders(),ro=rightOrders();
  if(RDRAG&&RDRAG.moved)return !RDRAG.gen||RDRAG.line?'line':RDRAG.mode==='scroll'?'scroll':'';
  if(G.sell)return 'sell';
  if(G.place){const w=screenToWorld(mouse.x,mouse.y);return w&&validSpot(ME,G.place,w.x,w.y)?'place':'nogo';}
  if(G.aim||G.uaim||G.lgM)return 'aim';if(G.amove)return 'amove';if(G.defm)return 'guard';
  const units=selfSel(),t=pickAt(mouse.x,mouse.y,false);HOVE=t;
  {const x=(ro||!units.length)?exitIntent(t,MODK.alt):null;if(x)return x.k==='fire'?'attack':'exit';}
  if(!units.length){if(t)return t.team===ME?'sel':'';return '';}   /* no flag-shaped mouse with a production building selected (Abdullah 2026-11-21 'The flag also stays'): the pointer stays normal; a click on the ground still sets the rally point and the rally flag on the ground shows it */
  if(!lo&&(MODK.ctrl||MODK.alt)){const w=screenToWorld(mouse.x,mouse.y);if(MODK.ctrl)return w&&forceTarget(t,w)?'force':'nogo';return w&&!noGo(units,w)?'way':'nogo';}
  if(!lo&&!ro)return t&&t.team===ME?'sel':'';
  const w=screenToWorld(mouse.x,mouse.y);
  if(lo&&MODK.ctrl)return w&&forceTarget(t,w)?'force':'nogo';
  if(lo&&MODK.alt)return w&&!noGo(units,w)?'way':'nogo';
  if(t&&ally(t.team,ME)){
    if(t.team===ME&&t.isB&&t.built<1&&units.some(u=>u.kind==='dozer'))return 'repair';
    if(t.isB&&(t.kind==='depot'||t.kind==='hq')&&units.some(u=>u.kind==='ammot'&&!u.smug))return 'resup';
    if(!t.isB&&t.kind==='ammot'&&!t.smug&&units.some(u=>u!==t&&u.kind!=='ammot'&&!u.s.noAttack))return 'resup';
    if(!t.isB&&t.kind!=='ammot'&&units.some(u=>u!==t&&u.kind==='ammot'&&!u.smug))return 'resup';
    if(helpOn(t,units))return t.aband?'capture':'enter';
    if(t.team===ME&&t.hp<t.max&&units.some(u=>u.kind==='dozer'&&u!==t))return 'repair';
    if(t.team===ME)return(ro&&w&&houseThru(t,units)&&groundIntent(units,w)==='enter')?'enter':'sel';}
  if(t&&!ally(t.team,ME))return t.aband&&units.some(u=>isInf(u.s))?'capture':(units.some(u=>!u.s||!u.s.noAttack)?'attack':'nogo');
  if(t&&t.aband&&!t.isB&&units.some(u=>isInf(u.s)))return 'capture';
  if(!w)return '';
  return t?'move':groundIntent(units,w);}
// empty ground (or a city building / derrick / supply field) under the cursor with units selected
function groundIntent(units,w){const ac=cacheAt(w);if(ac){if(ally(ac.team,ME))return 'resup';return units.some(u=>typeof tcUnitCapBps==='function'?tcUnitCapBps(u)>0:(isInf(u.s)&&!u.s.noAttack))?'capture':(units.some(u=>!u.s||!u.s.noAttack)?'attack':'nogo');}
  const c=civUnder(mouse.x,mouse.y,w);if(c&&!c.dead&&(!c.g||ally(c.g.team,ME))){if(units.some(u=>canGarrison(u)))return 'enter';if(!c.g&&units.some(u=>u.kind!=='harv'&&u.kind!=='dozer'&&u.kind!=='hacker'))return 'attack';}
  const oi=oilAt(w,true);if(oi>=0){const o=G.oil[oi];if(o.owner<0&&units.some(u=>u.kind==='dozer'||(typeof tcUnitCapBps==='function'?tcUnitCapBps(u)>0:isInf(u.s))))return 'capture';if(o.owner>=0)return units.some(u=>!u.s||!u.s.noAttack)?'attack':(units.some(u=>u.kind==='dozer')?'capture':'nogo');}
  if(fieldAt(w)>=0&&units.some(u=>u.kind==='harv'))return 'move';
  if(G.rubN&&rubAt(w.x,w.y)&&units.some(u=>u.kind==='dozer'))return 'repair';
  return noGo(units,w)?'nogo':'move';}
const CURST={k:null,t:0,x:-1,y:-1,m:''};
function cursorTick(force){const now=performance.now();if(!force&&now-CURST.t<32)return;
  if(!G||G.over||!mouse.in||LASTPT==='touch'||SET.mCur===0){if(CURST.k!==null){CURST.k=null;cv.style.cursor='';cv.dataset.cur='';}return;}
  const m=(G.place||'')+(G.aim||'')+(G.uaim||'')+(G.lgM||'')+(+!!G.amove)+(+!!G.defm)+(+!!G.sell)+(+MODK.ctrl)+(+MODK.alt)+G.sel.length+(RDRAG?(RDRAG.moved?2:1):0);
  if(!force&&mouse.x===CURST.x&&mouse.y===CURST.y&&m===CURST.m&&now-CURST.t<250)return;
  CURST.t=now;CURST.x=mouse.x;CURST.y=mouse.y;CURST.m=m;try{ctrTick();}catch(_){}let k='';try{k=cursorIntent();}catch(_){k='';}
  if(k!==CURST.k){CURST.k=k;cv.style.cursor=CURS[k||'arrow']||'';cv.dataset.cur=k;if(typeof vcurDraw==='function'&&MLOCK.on)vcurDraw();}}
setInterval(()=>cursorTick(false),50);
function fireUnitAim(w){if(!w||!G.uaim)return false;const k=G.uaim;G.uaim=null;
  if(k==='wp'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='arty').map(u=>u.id);if(ids.length)doAct({t:'wp',ids,x:w.x,y:w.y});}
  else if(k==='swarm'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='heli'&&!u.landed).map(u=>u.id);if(ids.length)doAct({t:'swarm',ids,x:w.x,y:w.y});}
  else if(k==='navb'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='ship').map(u=>u.id);if(ids.length)doAct({t:'navb',ids,x:w.x,y:w.y});}
  else if(k==='airpat'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='jet').map(u=>u.id);if(ids.length)doAct({t:'airpat',ids,x:w.x,y:w.y});}
  else if(k==='radscan'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='cbr'&&!(u.dis>G.t)).map(u=>u.id);if(ids.length)doAct({t:'radscan',ids,x:w.x,y:w.y});}
  else if(k==='airdrop'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&(u.kind==='airlift'||u.kind==='heavylift')&&!(u.adCd>G.t)).map(u=>u.id);if(ids.length)doAct({t:'resup',k:'airdrop',ids,x:w.x,y:w.y});}
  else if(k==='ldrA'){doAct({t:'ldr',k:'a',x:w.x,y:w.y});}
  else if(k.startsWith('t10_')&&typeof t10FireAim==='function'){t10FireAim(k,w);updateUI();return true;}
  else if(k.startsWith('asym_')&&typeof asymFireAim==='function'){asymFireAim(k,w);updateUI();return true;}
  speak(2);mark({x:w.x,y:w.y,r:k==='wp'?105:k==='swarm'?55:k==='navb'?115:k==='airpat'?260:k==='radscan'?140:k==='airdrop'?185:60,t:0,d:k==='airpat'?.8:.5,c:k==='airpat'?0x59c8ff:k==='airdrop'?0x62e884:k==='radscan'?0xff9e42:k==='navb'?0xff9b3d:0xe3b341});updateUI();return true;}
function defendAt(w){const sh0=MODK.shift;const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead).map(u=>u.id);G.defm=false;if(!ids.length){updateUI();return;}doAct({t:'def',ids,x:w.x,y:w.y});speak(1);mark({x:w.x,y:w.y,r:300,t:0,d:1.1,c:0x6fb2ff});pushLog('Units moving to defend the area.');ordDone(sh0);updateUI();}
function rightPress(e){const w=screenToWorld(mouse.x,mouse.y);if(!w)return false;rDown=performance.now();if(G.defm){defendAt(w);return false;}
  if(G.place||G.aim){G.place=null;G.aim=null;return false;}if(G.uaim){fireUnitAim(w);return false;}
  if(G.amove){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind!=='harv'&&u.kind!=='dozer').map(u=>u.id);if(ids.length){doAct({t:'go',ids,x:w.x,y:w.y,mode:'amove',...fmGoX()});speak(2);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0xea5a40});}G.amove=false;ordDone((e&&e.shiftKey)||MODK.shift);updateUI();return false;}
  return true;}
function orderClick(sh,ctrl,alt){if(!G||G.over)return;G.qShift=!!sh;
  if(G.place){G.place=null;updateUI();return;}
  const w=screenToWorld(mouse.x,mouse.y);if(!w)return;
  if(G.aim){placeOrAim(w,sh);return;}
  if(G.uaim){fireUnitAim(w);return;}
  if(G.defm){defendAt(w);return;}
  const units=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);
  if(G.amove&&units.length){const ids=units.filter(u=>u.kind!=='harv'&&u.kind!=='dozer').map(u=>u.id);if(ids.length){doAct({t:'go',ids,x:w.x,y:w.y,mode:'amove',...fmGoX()});speak(2);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0xea5a40});}G.amove=false;ordDone(sh);updateUI();return;}
  G.amove=false;const bsel=!units.length&&prodSel();if(!units.length&&!bsel)return;
  const t=pickAt(mouse.x,mouse.y,false);
  if(units.length&&(ctrl||MODK.ctrl)){if(forceFire(w,t,units))ordDone(sh);updateUI();return;}
  if(units.length&&(alt||MODK.alt)){if(waypoint(w,units))ordDone(sh);updateUI();return;}
  if(issueCmdD(w,t,bsel))updateUI();}
// Generals scheme, a left click with the mouse: orders for the selection, or a rally point for a production building.
// Returns false when the click should simply select what is under the cursor.
function genClick(d,t){const units=selfSel(),w=screenToWorld(mouse.x,mouse.y);if(!w)return false;
  if(units.length){if(d.ctrl){if(forceFire(w,t,units))ordDone(d.shift);updateUI();return true;}
    if(d.alt){waypoint(w,units);updateUI();return true;}
    if(t&&t.team===ME&&!helpOn(t,units))return false;
    if(!t&&groundIntent(units,w)==='nogo'){try{sfxUI(220);}catch(_){}return true;}
    G.qShift=!!d.shift;const ok=issueCmdD(w,t,false);G.qShift=false;if(ok){updateUI();return true;}return false;}
  if(!t&&!d.shift&&prodSel()){issueCmd(w,null,true);updateUI();return true;}
  return false;}
// Standard scheme (Generals Alternative), a left click with the mouse: Alt+click adds a waypoint; empty ground deselects (rally is right-click). False = just select/deselect.
function selClick(d,t){const units=selfSel(),w=screenToWorld(mouse.x,mouse.y);if(!w)return false;
  if(units.length&&d.alt){waypoint(w,units);updateUI();return true;}
  return false;}
function rightRelease(d){if(!G)return;
  if(d.box){if(typeof TCV!=='undefined'&&TCV.sel>=0){TCV.sel=-1;if(typeof teTownUiSync==='function')teTownUiSync(true);}const x0=Math.min(d.x0,mouse.x),x1=Math.max(d.x0,mouse.x),y0=Math.min(d.y0,mouse.y),y1=Math.max(d.y0,mouse.y);
    const got=G.ents.filter(u=>u.team===ME&&!u.isB&&!u.dead&&(()=>{const p=toScreen(u.x,unitH(u)+4,u.y);return p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1;})());G.sel=d.shift?[...new Set([...G.sel,...got])]:got;}
  else{const t=pickAt(mouse.x,mouse.y,false),now=performance.now();
    if(t&&t.team===ME&&!t.isB&&SET.dbl>0&&lastR.id===t.id&&now-lastR.t<SET.dbl&&!d.ctrl&&!d.alt){if(typeof TCV!=='undefined')TCV.sel=-1;G.sel=G.ents.filter(u=>u.team===ME&&u.kind===t.kind&&!u.dead&&(()=>{const p=toScreen(u.x,unitH(u),u.y);return p.x>0&&p.y>0&&p.x<VW&&p.y<VH;})());lastR={t:0,id:0};updateUI();return;}
    lastR={t:now,id:t?t.id:0};
    const mine=G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead),bsel=!mine&&G.sel.some(b=>b.isB&&b.team===ME);
    if(!t&&!d.shift&&typeof tePickTown==='function'){const ti=tePickTown(mouse.x,mouse.y);if(ti>=0&&(!mine&&!bsel)){if(typeof TCV!=='undefined')TCV.sel=ti;G.sel=[];if(typeof teTownUiSync==='function')teTownUiSync(true);try{sfxUI(680);}catch(_){}updateUI();return;}}
    const dzHelp=t&&ally(t.team,ME)&&((t.team===ME&&t.isB&&((t.built<1&&G.sel.some(u=>u.kind==='dozer'&&u.team===ME&&!u.dead))||((isTun(t)||isPost(t))&&t.built>=1&&G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.s.dom==='ground'))))||(t.isB&&t.kind==='bunker'&&t.built>=1&&G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&canGarrison(u)))||(t.team===ME&&!t.isB&&t.s&&t.s.cap&&G.sel.some(u=>u!==t&&!u.isB&&canBoard(t,u)))||(t.team===ME&&!t.isB&&G.sel.length>0&&G.sel.every(u=>!u.isB&&u.team===ME&&!u.dead&&u.s&&u.s.cap)&&G.sel.some(u=>u!==t&&canBoard(u,t)))||(t.team===ME&&t.kind==='garrison'&&G.sel.some(u=>u.team===ME&&canGarrison(u))));
    if(d.pt==='mouse'&&(leftOrders()?genClick(d,t):selClick(d,t)))return;
    if(d.pt!=='mouse'&&(mine||bsel)&&!d.shift&&(!(t&&t.team===ME)||dzHelp)){const w=screenToWorld(mouse.x,mouse.y);if(w&&issueCmdD(w,t,bsel)){updateUI();return;}}
    if(typeof TCV!=='undefined'&&TCV.sel>=0){TCV.sel=-1;if(typeof teTownUiSync==='function')teTownUiSync(true);}
    selectClick(t,d.shift);}
  if(G.sel.some(u=>!u.isB&&u.team===ME))speak(0);else if(G.sel.length)sfxUI(660);updateUI();}
// Touch screens (phones, tablets). One finger works like the left mouse button: tap selects, tap the ground or an enemy
// with units selected moves or attacks, drag draws a selection box. Two fingers move the camera: slide to pan, pinch to
// zoom. With a building or power chosen, touch the map, slide to adjust and lift to build or fire there (a two-finger
// pan in between cancels nothing), so the camera can be moved without placing by accident.
const TCH=new Map(),TIGN=new Set();let PINCH=null,TPEND=null;
function tMid(){const a=[...TCH.values()],r=cv.getBoundingClientRect();return{x:(a[0].x+a[1].x)/2-r.left,y:(a[0].y+a[1].y)/2-r.top,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};}
function supIsBeam(){if(!G||G.aim!=='sup')return false;const T=G.teams[ME];if(!T)return false;const upB=G.ents.find(e=>e.isB&&e.team===ME&&e.kind==='uplink'&&!e.dead&&e.built>=1&&!(e.dis>G.t));const f=(upB&&upB.ofac)||T.fac;return typeof swKindOf==='function'&&swKindOf(f)==='wst';}
function placeOrAim(w,shift){
  if(G.place){const m=validSpot(ME,G.place,w.x,w.y);if(m){const dz=G.sel.find(u=>u.kind==='dozer'&&u.team===ME&&!u.dead);if(!dz){pushLog('Select a Construction Vehicle to build.','w');G.place=null;return;}doAct({t:'bld',k:G.place,x:w.x,y:w.y,dz:dz?dz.id:0,q:shift?1:0});speak(1);if(!shift)G.place=null;}else pushLog(validSpot.why||'Cannot build there.','w');}
  else if(G.aim){if(G.aim==='sup')doAct({t:'sup',x:w.x,y:w.y});else doAct({t:'pow',k:G.aim,x:w.x,y:w.y});G.aim=null;G._supDrag=null;}
  updateUI();}
function touchDown(e){TCH.set(e.pointerId,{x:e.clientX,y:e.clientY});try{cv.setPointerCapture(e.pointerId);}catch(_){}
  if(TCH.size>=2){drag=null;RDRAG=null;TPEND=null;for(const id of TCH.keys())TIGN.add(id);if(!PINCH)PINCH=tMid();return true;}
  if(G.place||G.aim||G.uaim){mpos(e);TPEND={id:e.pointerId};return true;}
  return false;}
function touchMove(e){if(!TCH.has(e.pointerId))return false;TCH.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!PINCH||TCH.size<2)return false;
  const m=tMid(),P=PINCH;camTarget();
  if(P.d>24&&m.d>24){const od=cam.td,nd=Math.max(200,Math.min(zmax(),od*P.d/m.d));cam.td=nd;const w=screenToWorld(m.x,m.y);if(w){const f=1-nd/od;cam.tx+=(w.x-cam.tx)*f*.9;cam.ty+=(w.y-(cam.ty+cam.dist*.08))*f*.9;}}
  const a=screenToWorld(P.x,P.y),b=screenToWorld(m.x,m.y);if(a&&b){cam.tx+=a.x-b.x;cam.ty+=a.y-b.y;}
  PINCH={x:m.x,y:m.y,d:m.d};return true;}
function touchUp(e){TCH.delete(e.pointerId);if(TCH.size<2)PINCH=null;
  if(TIGN.has(e.pointerId)){TIGN.delete(e.pointerId);if(drag&&drag.id===e.pointerId)drag=null;return true;}
  if(TPEND&&TPEND.id===e.pointerId){TPEND=null;if(!G||G.over)return true;mpos(e);if(mouse.x<0||mouse.y<0||mouse.x>VW||mouse.y>VH)return true;const w=screenToWorld(mouse.x,mouse.y);if(w&&G.uaim){fireUnitAim(w);return true;}if(w&&(G.place||G.aim))placeOrAim(w,false);return true;}
  return false;}
function touchCancel(e){TCH.delete(e.pointerId);TIGN.delete(e.pointerId);if(TCH.size<2)PINCH=null;if(TPEND&&TPEND.id===e.pointerId)TPEND=null;}
// Generals scheme, right button: a click without dragging cancels the current mode (placement, power, attack-move,
// guard) or, if there is none, deselects everything. Right-drag with units selected draws the line formation.
function rightCancel(){if(!G||G.over)return;if(G.place||G.aim||G.uaim||G.amove||G.defm||G.lgM){G.place=null;G.aim=null;G.uaim=null;G._supDrag=null;G.amove=false;G.defm=false;G.lgM=null;}else G.sel=[];updateUI();}
function rightClickAct(sh,ctrl,alt){if(!G||G.over)return;
  if(rightOrders()){if(G.place){G.place=null;updateUI();return;}if(G.aim||G.uaim||G.defm||G.amove){orderClick(sh,ctrl,alt);return;}if(exitClick(alt))return;orderClick(sh,ctrl,alt);return;}
  if(G.place||G.aim||G.uaim||G.amove||G.defm||G.lgM){rightCancel();return;}
  if(exitClick(alt))return;rightCancel();}
function lineOrder(r){const w1=screenToWorld(mouse.x,mouse.y);const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead).map(u=>u.id);if(!w1||!ids.length)return;doAct({t:'line',ids,x:r.w0.x,y:r.w0.y,x2:w1.x,y2:w1.y,mode:r.am?'amove':'move'});G.amove=false;speak(1);ordMark(r.am?'lna':'ln',r.w0.x,r.w0.y,null,{x2:w1.x,y2:w1.y});ordDone(MODK.shift);updateUI();}
let mpan=null,RDRAG=null;cv.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault();});cv.addEventListener('pointerdown',e=>{if(!G||G.over)return;LASTPT=e.pointerType||'mouse';hintDev(LASTPT);if(LASTPT==='touch'){if(!TOUCHUI)touchUI();PICKMIN=18;if(touchDown(e))return;}else if(LASTPT==='mouse')PICKMIN=10;mpos(e);if(e.button===1&&SET.mpan){e.preventDefault();mpan={x:e.clientX,y:e.clientY,id:e.pointerId};try{cv.setPointerCapture(e.pointerId);}catch(_){}return;}if(e.button===2){e.preventDefault();MODK.ctrl=e.ctrlKey||e.metaKey;MODK.alt=e.altKey;MODK.shift=e.shiftKey;const own=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);const w0=screenToWorld(mouse.x,mouse.y);if(rightOrders()&&((G.aim==='sup'&&supIsBeam())||G.aim==='barrage')&&w0){G._supDrag={x:w0.x,y:w0.y,x2:w0.x,y2:w0.y,id:e.pointerId};try{cv.setPointerCapture(e.pointerId);}catch(_){}return;}if(LASTPT==='mouse'){const lineUnits=own.filter(u=>u.kind!=='harv'&&u.s&&u.s.spd>0);let mode=own.length?SET.mRDU:SET.mRDN;if(G.place||G.aim||G.uaim||G.defm||G.lgM||MODK.ctrl)mode='none';else if(G.amove)mode=(mode==='line'&&lineUnits.length>=(rightOrders()?2:1)&&w0)?'line':'none';else if(mode==='line'&&!(lineUnits.length>=(rightOrders()?2:1)&&w0))mode='none';try{cv.setPointerCapture(e.pointerId);}catch(_){}if(mode==='box'){drag={x0:mouse.x,y0:mouse.y,box:false,shift:e.shiftKey,ctrl:MODK.ctrl,alt:MODK.alt,id:e.pointerId,pt:'mouse',rb:1};return;}RDRAG={x0:mouse.x,y0:mouse.y,w0,id:e.pointerId,shift:e.shiftKey,ctrl:MODK.ctrl,alt:MODK.alt,am:G.amove,moved:false,gen:1,mode,line:mode==='line'};return;}if(own.length>=2&&w0&&!G.place&&!G.aim&&!G.uaim&&!G.defm&&!G.lgM&&!MODK.ctrl){RDRAG={x0:mouse.x,y0:mouse.y,w0,id:e.pointerId,shift:e.shiftKey,ctrl:MODK.ctrl,alt:MODK.alt,am:G.amove,moved:false};try{cv.setPointerCapture(e.pointerId);}catch(_){}}else orderClick(e.shiftKey,MODK.ctrl,MODK.alt);return;}if(e.button!==0){e.preventDefault();return;}
  const w=screenToWorld(mouse.x,mouse.y);if(!w)return;
  if(leftOrders()&&((G.aim==='sup'&&supIsBeam())||G.aim==='barrage')){G._supDrag={x:w.x,y:w.y,x2:w.x,y2:w.y,id:e.pointerId};try{cv.setPointerCapture(e.pointerId);}catch(_){}return;}
  if(G.place){placeOrAim(w,e.shiftKey);return;}   /* buildings deploy on LEFT-click; right-click or Esc cancels */
  if(G.aim){if(leftOrders()){placeOrAim(w,e.shiftKey);return;}G.aim=null;G._supDrag=null;updateUI();return;}   /* powers and Strike deploy on RIGHT-click (LEFT-click or Esc cancels; Classic leftOrders() uses left-click) */
  if((G.amove||G.defm||G.uaim)&&!leftOrders()){G.amove=false;G.defm=false;G.uaim=null;updateUI();return;}   /* Attack / Guard / unit-special targets are given with RIGHT-click; left-click cancels */
  if(!rightPress(e))return;try{cv.setPointerCapture(e.pointerId);}catch(_){}
  drag={x0:mouse.x,y0:mouse.y,box:false,shift:e.shiftKey,ctrl:e.ctrlKey||e.metaKey,alt:e.altKey,id:e.pointerId,pt:e.pointerType||'mouse'};});
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'){LASTPT='mouse';mouse.in=true;MODK.ctrl=e.ctrlKey||e.metaKey;MODK.alt=e.altKey;MODK.shift=e.shiftKey;}else if(e.pointerType==='touch'&&touchMove(e))return;mpos(e);if(G&&G._supDrag&&e.pointerId===G._supDrag.id){const w=screenToWorld(mouse.x,mouse.y);if(w){G._supDrag.x2=w.x;G._supDrag.y2=w.y;}return;}if(RDRAG&&e.pointerId===RDRAG.id){if(!RDRAG.moved&&Math.hypot(mouse.x-RDRAG.x0,mouse.y-RDRAG.y0)>(RDRAG.mode==='scroll'?6:(RDRAG.line?12:(SET.tol||8)))){RDRAG.moved=true;cursorTick(true);}return;}if(mpan&&e.pointerId===mpan.id){const k=cam.dist/700*(SET.scr||100)/100;cam.x-=(e.clientX-mpan.x)*k;cam.y-=(e.clientY-mpan.y)*k*1.4;mpan.x=e.clientX;mpan.y=e.clientY;return;}if(drag&&Math.hypot(mouse.x-drag.x0,mouse.y-drag.y0)>(drag.pt==='touch'?Math.max(SET.tol||8,16):(SET.tol||8)))drag.box=true;if(e.pointerType==='mouse')cursorTick(false);});
window.addEventListener('pointerup',e=>{if(e.pointerType==='touch'&&touchUp(e))return;if(G&&G._supDrag&&e.pointerId===G._supDrag.id){const D=G._supDrag,wasBar=G.aim==='barrage';G._supDrag=null;mpos(e);const w=screenToWorld(mouse.x,mouse.y);if(w){D.x2=w.x;D.y2=w.y;}G.aim=null;if(wasBar){if(Math.hypot(D.x2-D.x,D.y2-D.y)>=30)doAct({t:'pow',k:'barrage',x:D.x,y:D.y,x2:D.x2,y2:D.y2});else doAct({t:'pow',k:'barrage',x:D.x,y:D.y});}else doAct({t:'sup',x:D.x,y:D.y,x2:D.x2,y2:D.y2});try{speak(1);}catch(_){}updateUI();return;}if(mpan&&e.pointerId===mpan.id){mpan=null;return;}if(RDRAG&&e.pointerId===RDRAG.id&&RDRAG.gen){const r=RDRAG;RDRAG=null;if(r.moved&&r.line)lineOrder(r);else if(!(r.moved&&r.mode==='scroll'))rightClickAct(r.shift,r.ctrl,r.alt);cursorTick(true);return;}if(RDRAG&&e.pointerId===RDRAG.id){const r=RDRAG;RDRAG=null;const w1=screenToWorld(mouse.x,mouse.y);const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead).map(u=>u.id);if(r.moved&&w1&&ids.length){doAct({t:'line',ids,x:r.w0.x,y:r.w0.y,x2:w1.x,y2:w1.y,mode:r.am?'amove':'move'});G.amove=false;speak(1);ordMark(r.am?'lna':'ln',r.w0.x,r.w0.y,null,{x2:w1.x,y2:w1.y});updateUI();}else orderClick(r.shift,r.ctrl,r.alt);return;}if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(d.rb&&!d.box){rightClickAct(d.shift,d.ctrl,d.alt);return;}rightRelease(d);});
window.addEventListener('pointercancel',e=>{touchCancel(e);if(G&&G._supDrag&&e.pointerId===G._supDrag.id)G._supDrag=null;if(RDRAG&&e.pointerId===RDRAG.id)RDRAG=null;if(drag&&e.pointerId===drag.id)drag=null;});
cv.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{if(e.target&&(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'))return;const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=true;MODK.ctrl=e.ctrlKey||e.metaKey||k==='Control'||k==='Meta';MODK.alt=e.altKey||k==='Alt';MODK.shift=e.shiftKey;if(!G||$('menu').hidden===false)return;if(k==='Alt')e.preventDefault();
  if(typeof cancelCamIntro==='function'&&((k.length===1&&'wasdqh'.includes(k))||k==='Home'||/^Arrow/.test(e.code)))cancelCamIntro();
  const gk=genKeys()&&!e.ctrlKey&&!e.metaKey&&!e.altKey;/* W A S D only scroll the camera in every scheme (Abdullah 2026-10-28): no A attack-move, no S stop (X stops) */
  if(/^Digit[1-9]$/.test(e.code)){const i=+e.code.slice(5);if(e.ctrlKey||e.metaKey||e.shiftKey){e.preventDefault();sqAssign(i);}else sqSelect(i);}
  if(k==='p'&&!G.over){e.preventDefault();togglePause();return;}
  if(k==='Escape'&&MLOCK.on){MLOCK.escK=performance.now();mlockCancelModes();mlockOff();return;}
  if(k==='Escape'&&menuOpen()){menuOpen(false);return;}
  if(k==='Escape'){if(G.lgM){G.lgM=null;updateUI();if(mouse.in)cursorTick(true);return;}if(G.defm){G.defm=false;if(mouse.in)cursorTick(true);return;}if(typeof TCV!=='undefined'&&TCV.sel>=0){TCV.sel=-1;if(typeof teTownUiSync==='function')teTownUiSync(true);return;}if(G.paused){togglePause(false);return;}if(!G.place&&!G.aim&&!G.uaim&&!G.amove&&!G.sel.length&&!G.over){togglePause(true);return;}if(!G.place&&!G.aim&&!G.uaim&&!G.amove)G.sel=[];G.place=null;G.aim=null;G.uaim=null;G._supDrag=null;G.amove=false;if(mouse.in)cursorTick(true);}
  /* Ctrl+A = select your whole army (was Q until 2026-11-07; Q now rotates the camera - Abdullah 19:54/19:55) */
  if(k==='a'&&(e.ctrlKey||e.metaKey)&&!e.altKey){e.preventDefault();keys.a=false;selectArmy();}
  if(k==='q'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!CROT.hold&&!G.over){CROT.hold=true;CROT.t0=e.timeStamp||performance.now();CROT.mv=0;CROT.sh=e.shiftKey;}
  if(e.key==='Home'){e.preventDefault();camRotReset();cam.tilt=0;}   /* Home also levels the camera tilt (a view tilted up into the sky looked like a blank white screen) */
  if(k==='t'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){selectTypes();}
  if(k==='f'&&G.sel.some(u=>!u.isB)){G.amove=true;G.defm=false;G.uaim=null;G.place=null;G.aim=null;G.lgM=null;G._supDrag=null;if(mouse.in)cursorTick(true);}if(k==='g'&&G.sel.some(u=>!u.isB&&u.team===ME)){G.defm=true;G.amove=false;G.uaim=null;G.place=null;G.aim=null;G.lgM=null;G._supDrag=null;if(mouse.in)cursorTick(true);}
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&!G.over)for(const pk in POW_KEY)if(POW_KEY[pk]===k){powGo(pk);if(mouse.in)cursorTick(true);break;}
  if(k==='v'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)sellSel();
  if(k==='o'&&!e.ctrlKey&&!e.metaKey&&!e.altKey)repairSel();
  if((k==='Backspace'||k==='Delete')&&doCancel(e.shiftKey))e.preventDefault();
  if(k==='e'){const lu=G.sel.find(u=>!u.isB&&u.kind==='cleric'&&u.team===ME&&!u.dead);if(lu){ldrKey();return;}}
  if(k==='e'){const hu=G.sel.find(u=>!u.isB&&u.kind==='champ'&&u.team===ME&&!u.dead);if(hu)doAct({t:'hab',tid:hu.id});else{const ps=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.s&&u.s.dom==='naval'&&u.s.sonar);if(ps.length)doAct({t:'ping',ids:ps.map(u=>u.id)});else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='sapper')){if(G.lgd&&G.lgd.ch&&G.lgd.ch.some(c=>c.team===ME))doAct({t:'lg',k:'det'});else if(typeof lgMode==='function')lgMode('demo');}else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='ammot'&&!u.smug)){if(typeof amDropPileSel==='function')amDropPileSel();}else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&(u.kind==='airlift'||u.kind==='heavylift'))){if(typeof airdropSel==='function')airdropSel();}else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='heli'&&!u.landed)){if(typeof swarmSel==='function')swarmSel();}else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='arty')){if(typeof wpSel==='function')wpSel();}else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='ew')){if(typeof ewJamSel==='function')ewJamSel();}else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='cbr'&&!(u.dis>G.t))){if(typeof radScanSel==='function')radScanSel();}else if(G.sel.some(e=>e.isB&&e.team===ME&&!e.dead&&e.built>=1&&!(e.dis>G.t)&&CATS.includes(e.kind))){if(typeof surgeSel==='function')surgeSel();}else if(G.sel.some(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind==='jet')){if(typeof airpatSel==='function')airpatSel();}}}
  if(k==='x'){const ids=G.sel.filter(u=>!u.isB&&u.team===ME).map(u=>u.id);if(ids.length)doAct({t:'stop',ids});}
  if(k==='k'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&typeof popSmokeSel==='function')popSmokeSel();
  if(k==='r'&&!e.ctrlKey&&!e.metaKey)retSel();
  if(k==='h'){const hq=G.ents.find(b=>b.team===ME&&b.kind==='hq');if(hq)centerOn(hq.x,hq.y);}
  if(k===' '&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.repeat&&!G.over)radJump();
  if(e.key==='PageUp'){tiltBy(-.06);e.preventDefault();}if(e.key==='PageDown'){tiltBy(.06);e.preventDefault();}if(k==='='||k==='+'){camTarget();cam.td=Math.max(ZMIN,cam.td/1.15);}if(k==='-'||k==='_'){camTarget();cam.td=Math.min(zmax(),cam.td*1.15);}
  if(k.startsWith('Arrow')||k===' ')e.preventDefault();updateUI();});
window.addEventListener('keyup',e=>{const k=e.key.length===1?e.key.toLowerCase():e.key;keys[k]=false;if(k==='q')camRotUp(e);MODK.ctrl=e.ctrlKey||e.metaKey;MODK.alt=e.altKey;MODK.shift=e.shiftKey;if(k==='Alt'&&G&&$('menu').hidden)e.preventDefault();});
window.addEventListener('blur',()=>{MODK.ctrl=MODK.alt=MODK.shift=false;CROT.hold=false;RDRAG=null;drag=null;});
// Camera rotation (Abdullah 2026-11-07 19:54 "rotate camera in battle", 19:55 "Use Q"): hold Q and move the mouse left /
// right to turn the view around the screen centre (pointer lock: movementX, the cursor stays put); a quick tap of Q turns
// 45 degrees clockwise, Shift+Q counter-clockwise; Home or a double-tap of Q turns back to north-up. View only: cam.yaw /
// cam.tyaw (06-view placeCam/camVec), never the simulation, so multiplayer sync is untouched.
const CROT={hold:false,t0:0,mv:0,sh:false,tap:0};
function camRotBy(d){cam.yaw=(cam.yaw||0)+d;cam.tyaw=cam.yaw;}
function camRotSnap(dir){const q=Math.PI/4,b=cam.tyaw!=null?cam.tyaw:(cam.yaw||0);cam.tyaw=(Math.round(b/q)-dir)*q;}
function camRotReset(){const T=Math.PI*2;cam.tyaw=Math.round((cam.yaw||0)/T)*T;}
function camRotMouse(dx){if(!CROT.hold||!G||(window.PHX&&PHX.on))return false;CROT.mv+=Math.abs(dx);if(CROT.mv>3)camRotBy(-dx*.006);return true;}
function camRotUp(e){if(!CROT.hold)return;CROT.hold=false;if(!G||G.over)return;const now=e.timeStamp||performance.now();/* event times: a slow frame must not merge two taps into a double-tap */
  if(CROT.mv<=3&&now-CROT.t0<500){if(now-CROT.tap<350){CROT.tap=0;camRotReset();}else{CROT.tap=now;camRotSnap(CROT.sh||e.shiftKey?-1:1);}}}
window.addEventListener('pointermove',e=>{if(!MLOCK.on&&e.pointerType==='mouse')camRotMouse(e.movementX||0);},true);
// Keys: F arms attack-move, G guard, X stops, R retreats in every mouse scheme; WASD and the arrow keys always scroll
// (A no longer arms attack-move - Abdullah, 2026-10-28).
function genKeys(){return false;}
function mmJump(e){const r=mm.getBoundingClientRect();centerOn((e.clientX-r.left)/r.width*MAPW,(e.clientY-r.top)/r.height*MAPH);}
// Minimap: left-click / tap / drag moves the view there; right-click sends the selected units there.
// Pointer events so it works the same with a mouse, trackpad, touch screen or pen.
let mmDown=null;mm.style.touchAction='none';mm.style.cursor='crosshair';
function mmSend(w){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead).map(u=>u.id);if(!ids.length)return false;doAct({t:'go',ids,x:w.x,y:w.y,mode:'move',...fmGoX()});speak(1);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0x74d08f});return true;}
function mmWorld(e){const r=mm.getBoundingClientRect();return{x:Math.max(0,Math.min(MAPW,(e.clientX-r.left)/r.width*MAPW)),y:Math.max(0,Math.min(MAPH,(e.clientY-r.top)/r.height*MAPH))};}
mm.addEventListener('pointerdown',e=>{if(!G)return;e.preventDefault();if(typeof cancelCamIntro==='function')cancelCamIntro();const w=mmWorld(e);
  if(e.button===2){if(G.place||G.lgM){G.place=null;G.lgM=null;updateUI();return;}if(rightOrders()){if(G.aim){placeOrAim(w,e.shiftKey);return;}if(G.uaim){fireUnitAim(w);return;}if(G.defm){defendAt(w);return;}if(G.amove){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind!=='harv'&&u.kind!=='dozer').map(u=>u.id);if(ids.length){doAct({t:'go',ids,x:w.x,y:w.y,mode:'amove',...fmGoX()});speak(2);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0xea5a40});}G.amove=false;ordDone(e.shiftKey);updateUI();return;}}if(!mmSend(w)&&prodSel()){issueCmd(w,null,true);updateUI();}return;}
  if(e.button!==0)return;if(leftOrders()){if(G.aim){placeOrAim(w,e.shiftKey);return;}if(G.uaim){fireUnitAim(w);return;}if(G.defm){defendAt(w);return;}if(G.amove){const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.kind!=='harv'&&u.kind!=='dozer').map(u=>u.id);if(ids.length){doAct({t:'go',ids,x:w.x,y:w.y,mode:'amove',...fmGoX()});speak(2);mark({x:w.x,y:w.y,r:16,t:0,d:.4,c:0xea5a40});}G.amove=false;ordDone(e.shiftKey);updateUI();return;}}else if(G.aim||G.uaim||G.defm||G.amove){G.aim=null;G.uaim=null;G._supDrag=null;G.defm=false;G.amove=false;updateUI();return;}if(SET.mmc==='units'&&mmSend(w))return;mmDown=e.pointerId;try{mm.setPointerCapture(e.pointerId);}catch(_){}centerOn(w.x,w.y);});
mm.addEventListener('pointermove',e=>{const r=mm.getBoundingClientRect();if(r.width>0&&r.height>0)window._mmHov={x:(e.clientX-r.left)/r.width*mm.width,y:(e.clientY-r.top)/r.height*mm.height};if(mmDown!==e.pointerId)return;const w=mmWorld(e);centerOn(w.x,w.y);});
mm.addEventListener('pointerleave',()=>{window._mmHov=null;});
mm.addEventListener('pointerup',e=>{if(mmDown===e.pointerId)mmDown=null;});mm.addEventListener('pointercancel',()=>{mmDown=null;window._mmHov=null;});
mm.addEventListener('contextmenu',e=>e.preventDefault());
/* ---------- phones and touch screens ---------- */
// The command bar's own phone layouts (portrait strip + fold handle, short landscape bar) live with its styles in the
// page shell; here: touch wording, finger-sized buttons, and small-screen placement of the battlefield chips.
{const st=document.createElement('style');st.id='phoneCss';st.textContent=`
#app,.overlay button,.overlay select{touch-action:manipulation}
#app{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}
#settings{background:#080b0a}
@media (min-width:761px) and (min-height:521px){#sideTop{position:relative}#sideTop>#facname{position:absolute;z-index:2;left:1px;top:1px;max-width:calc(100% - 2px);box-sizing:border-box;display:block;white-space:nowrap;-webkit-line-clamp:none;line-clamp:none;overflow:hidden;text-overflow:ellipsis;padding:3px 9px 3px 7px;border-left:3px solid currentColor;background:linear-gradient(90deg,rgba(6,10,8,.94),rgba(6,10,8,.78));font-size:12px;line-height:1.15;letter-spacing:.07em;pointer-events:none;text-shadow:0 1px 2px #000}#side .hdr>#credits{flex:1 1 auto}} /* sweepfixB: the nation nameplate = one-line caption on the minimap, never wrapping into the cash */
#setBody{display:flex;flex-direction:column;gap:14px;overflow-y:auto;min-height:0;flex:1 1 auto;padding-right:6px;overscroll-behavior:contain}
#settings .card>.row:last-child{flex:none;border-top:1px solid rgba(255,255,255,.12);padding:12px 0 2px}
body.touchui #mode{white-space:normal;text-align:left;width:max-content;max-width:calc(100% - 20px);box-sizing:border-box;font-size:12px;letter-spacing:.02em;line-height:1.2;padding:5px;display:flex;align-items:center;gap:6px;z-index:5}
body.touchui #mode>span{flex:1 1 auto;min-width:0;overflow-wrap:anywhere;padding-left:4px}
body.touchui #mode[hidden]{display:none}
#mode .mcx{pointer-events:auto;cursor:pointer;flex:none;background:var(--warn);color:#160806;border:0;font:700 13px var(--display);letter-spacing:.04em;text-transform:uppercase;padding:0 8px;min-height:34px}
#hint{right:max(10px,min(46%,500px));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:12px;color:#d3dcd6;background:linear-gradient(90deg,rgba(8,11,10,.62),rgba(8,11,10,.3));padding:3px 8px;border-radius:4px;width:fit-content;max-width:calc(100% - 520px)}
body.touchui #hint{font-size:12px;color:#c9d4ce;background:rgba(8,11,10,.55);padding:4px 6px;left:6px;right:6px;bottom:6px}
@media (max-width:760px),(max-height:520px){
  #wxchip{top:6px;left:auto;right:6px;transform:none;white-space:normal;text-align:right;max-width:calc(62% - 16px);font-size:10px;padding:3px 7px}
  #net{top:auto;bottom:6px;right:6px;font-size:10px;padding:2px 6px}
}
/* phone bar: command-button names wrap onto two lines instead of ending in "…" (fitBtnNames shrinks the longest) */
@media (max-width:560px),(max-width:760px) and (min-height:521px),(max-height:520px){
  #panel .btn{padding:2px 4px 3px;gap:0}
  #panel .btn .n{white-space:normal;overflow-wrap:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;line-clamp:2;text-overflow:clip;font-size:11px;line-height:1.05;letter-spacing:-.015em;padding-right:7px}
  #panel .btn .c{font-size:9.5px;line-height:1.05}
}
@media (max-width:560px){
  .facs{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .fac{grid-template-columns:34px minmax(0,1fr);gap:8px;padding:8px 7px}
  .fac .ins{width:34px;height:21px;font-size:11px}.fac .ins canvas{width:34px!important;height:21px!important}
  .fac .nm{font-size:15px}
  .fac:not(.on) .dc,.fac:not(.on) .sp,.fac:not(.on) .sw{display:none}
  .card h1{font-size:clamp(34px,11vw,48px)}
  #pauseOv .row .big,#quitOv .row .big,#end .row .big{flex:1 1 auto}
}
@media (pointer:coarse){
  #allyBox button,.sbx button{min-height:36px}
  .trow select,.seat select,.mapsel select,#aiFac,.seg button,.chip,.mapsel .rndmap,.seatx{min-height:38px}
  .game button,.joinrow .big,.joinrow input{min-height:40px}
}`;document.body.append(st);}
const HINT_TOUCH='Tap: select · tap ground: move · tap enemy: attack · drag: scroll · pinch: zoom · two fingers up/down: tilt';/* one short line on phones (Abdullah 2026-10-29: the long hint covered the battlefield); the full guide is in ☰ > Touch controls */
function touchUI(){TOUCHUI=true;HINTDEV='touch';document.body.classList.add('touchui');setHint();try{updateUI();}catch(e){}}
// on touch: the banner says how to place, and tapping it cancels; the long hint steps aside after the opening
function touchHud(md){if(!md.hidden){const t=G.place?`Place ${STRUCT[G.place].name}${STRUCT[G.place].shore?' on the shore':''}: tap a spot (drag scrolls), then ✓ Build`:(G.aim||G.uaim)?(md.dataset.d||'').replace(/^(Choose|Left-click|Right-click) a target/,'Tap a target').replace(/ · (right-click|left-click) or Esc cancels/i,'' )+', then ✓ Fire':(md.dataset.d||'').replace(/click/g,'tap');
    if(md.dataset.t!==t){md.dataset.t=t;md.innerHTML='<span></span><button class="mcx" type="button">✕ Cancel</button>';md.firstChild.textContent=t;}}else md.dataset.t='';
  const h=$('hint');if(h)h.hidden=!md.hidden||G.t>40;}
$('mode').onclick=e=>{if(!G||!e.target.closest('.mcx'))return;G.place=null;G.aim=null;G.uaim=null;G.lgM=null;G._supDrag=null;G.amove=false;G.defm=false;updateUI();};
try{if(matchMedia('(hover:none) and (pointer:coarse)').matches)touchUI();}catch(e){}
// (removed, Abdullah 2026-10-29: "removing the floating play online or AI button — looks cheap") phones held upright used to
// get a floating Deploy / Play online bar at the bottom of the menu; the real buttons in the menu are the only ones now
{const card=document.querySelector('#menu>.card');if(false&&card&&!$('qDeploy')){const q=document.createElement('div');q.id='qDeploy';
  for(const [id,t] of [['start','▶ Deploy vs AI'],['playOnline','Play online']]){const b=document.createElement('button');b.type='button';b.className='big'+(id==='start'?'':' ghost');b.textContent=t;b.onclick=()=>{const r=$(id);if(r&&!r.disabled&&!r.hidden)r.click();};b.dataset.for=id;q.append(b);}
  card.append(q);const st=document.createElement('style');st.textContent=`#qDeploy{display:none}
@media (max-width:560px){#qDeploy{display:flex;gap:6px;position:sticky;bottom:0;z-index:4;margin:0 -4px;padding:8px 4px max(6px,env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(8,11,10,0),rgba(8,11,10,.96) 28%)}#qDeploy button{flex:1 1 0;min-height:44px}#qDeploy.near{display:none}}`;document.head.append(st);
  // stepped aside while the real buttons are on screen
  try{const io=new IntersectionObserver(es=>{const vis=es.some(e=>e.isIntersecting);q.classList.toggle('near',vis);},{root:$('menu')});io.observe($('start'));}catch(e){}
  setInterval(()=>{if($('menu').hidden)return;for(const b of q.children){const r=$(b.dataset.for);b.hidden=!r||r.hidden;b.disabled=!!(r&&r.disabled);}},700);}}
/* ================= TOUCH CONTROLS (phones, tablets) — touch only ================= */
// Everything in this block acts only on touch (pointerType 'touch'). Touches on the battlefield are taken here in the
// capture phase and stopped, so they never reach the mouse handlers above, and a mouse or pen never reaches this code:
// the desktop mouse scheme is unchanged. (touchDown/touchMove/touchUp above are the older touch code, no longer reached.)
//   one finger drag ........ scrolls the map like a maps app (it follows the finger and glides on after a flick)
//   two fingers ............ pinch to zoom, slide to pan
//   tap .................... selects a unit or building; with units selected, tap the ground to move, an enemy to
//                            attack, or your own transport / tunnel / building they can use to go in. A production
//                            building selected: tap the ground for its rally point. A ring flashes where the order went.
//   double-tap a unit ...... selects all of that type on screen
//   hold, then drag ........ box-select; with units selected it draws the infantry line formation instead
//   command strip .......... above the bar while units are selected: attack-move, guard, stop, line, same type, all army,
//                            retreat, deselect
//   building or power ...... tap to choose the spot (one finger still scrolls), then ✓ to build / fire or ✕ to cancel
//   first battle ........... a 3-step guide shows once (remembered on this device); ☰ > Touch controls shows it again
const TC={ids:new Map(),g:null,pinch:null,vel:{x:0,y:0},glide:false,lastTap:null,pick:null,lineArm:false,boxArm:false,lpT:0,last:performance.now(),
  touch:false,stripK:'',stripT:0,marks:0,seen:{}};
try{TC.touch=matchMedia('(hover:none) and (pointer:coarse)').matches;}catch(e){}
const TC_LP=380,TC_SLOP=10,TC_DBL=420;
const STANCES=[null,['Assault','⚔','Attack-move: chase and fight everything'],['Hold','■','Hold position: fire only at enemies in range'],['Guerrilla','◈','Hold fire until the enemy is close, then fire; fall back to cover when hit']];
const STANCE_COL=[0,0x8af0a6,0x6fb4ff,0xffb347];
function stDisp(u){return u.st>=2?u.st:1;}
function stUnits(){if(!G)return[];const m=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&!u.s.noAttack);return m.length?m:G.ents.filter(u=>!u.isB&&u.team===ME&&!u.dead&&!u.s.noAttack&&u.kind!=='harv'&&u.kind!=='dozer');}
function stanceLabel(){const us=stUnits();if(!us.length)return'';const d=stDisp(us[0]),mixed=us.some(u=>stDisp(u)!==d);return STANCES[d][1]+' '+STANCES[d][0]+(mixed?'+':'');}
/* ---- retreat & stubs ---- */
function retSel(){if(!G||G.over)return;const own=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);if(!own.length)return;doAct({t:'ret',ids:own.map(u=>u.id)});try{speak(2);}catch(_){}}
function resupplySel(){}
function cacheAt(w){if(!w||!G||!G.amCaches||!G.amCaches.length)return null;let best=null,bd=32;for(let i=0;i<G.amCaches.length;i++){const c=G.amCaches[i];if(!c||c.dead||c.am<=0||c.kind==='salvage')continue;if(!ally(c.team,ME)&&c.stealth&&!(c.det&(1<<ME)))continue;const d=Math.hypot(c.x-w.x,c.y-w.y);if(d<bd){bd=d;best=c;}}return best;}
function ammoRowHTML(s){if(!G||!s||!s.length)return '';const us=s.filter(u=>u&&!u.dead&&!u.isB&&ally(u.team,ME)&&(u.kind==='ammot'||(u.am!==undefined&&u.amx>0)));if(!us.length)return '';
  if(us.length===1){const u=us[0];if(u.kind==='ammot'&&!u.smug){const pct=Math.round(Math.max(0,u.am||0)/Math.max(1,u.amx||1000)*100),md=u.amMode==='shuttle'?'Auto-shuttle to depot':u.amMode==='escort'?'Escorting':u.amMode==='cache'?'Supplying pile':u.amMode==='serve'?'Inbound':'Ready';
    return `<span class="ml" style="color:${pct<20?'#ff6a55':'#74e898'}">Ammo Stock</span><span class="mbar"><i style="width:${pct}%;background:${pct<20?'#ea5a40':pct<50?'#f2d14a':'#62e884'}"></i></span><span style="font-size:12px;opacity:.92">${Math.round(u.am||0)}/${u.amx||1000} · ${md}</span>`;}
    const f=Math.max(0,Math.min(1,(u.am||0)/Math.max(1,u.amx))),pct=Math.round(f*100),dry=(u.am||0)<=0,hot=MODE==='client'?(!!u.sup&&G.amCaches&&G.amCaches.some(q=>!q.dead&&q.kind!=='salvage'&&ally(q.team,u.team)&&(q.x-u.x)*(q.x-u.x)+(q.y-u.y)*(q.y-u.y)<=q.r*q.r)):((u.hotT||0)>G.t);
    const st=dry?(isInf(u.s)?'Conserving Fire':'Out of Ammo · Press R'):(hot?'Hot-Loaded +15% Fire Rate':(u.sup?'In Supply':(pct<30?'Low Ammo · Press R':'Ready')));
    const col=dry?'#ff5a40':hot?'#ffd166':u.sup?'#62e884':pct<30?'#f2d14a':'#c9b784';
    return `<span class="ml" style="color:${col}">Ammo</span><span class="mbar"><i style="width:${pct}%;background:${col}"></i></span><span style="font-size:12px;opacity:.92">${Math.round(u.am||0)}/${u.amx} · ${st}</span>`;}
  const combat=us.filter(u=>u.kind!=='ammot');if(!combat.length)return '';
  let sum=0,low=0,dry=0;for(const u of combat){const f=(u.am||0)/Math.max(1,u.amx);sum+=f;if((u.am||0)<=0)dry++;else if(f<.3)low++;}
  const avg=Math.round(sum/combat.length*100),col=dry?'#ff5a40':low?'#f2d14a':'#c9b784';
  const ex=(dry?` · ${dry} empty`:'')+(low?` · ${low} low`:'');
  return `<span class="ml" style="color:${col}">Ammo</span><span class="mbar"><i style="width:${avg}%;background:${col}"></i></span><span style="font-size:12px;opacity:.92">${avg}% avg${ex}</span>`;}
let AMT=0;function ammoRowTick(){}
function cycleStance(){return;/* army stance removed (Abdullah 2026-11-14 18:31 "Remove army stance option") */const us=stUnits();if(!us.length)return;const c=stDisp(us[0]),n=c===1?2:c===2?3:1;doAct({t:'stance',ids:us.map(u=>u.id),v:n});sfxUI(480+n*40);if(typeof updateUI==='function')updateUI();}
function tcOwn(){return G?G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead):[];}
function tcXY(e){const r=typeof cvRect==='function'?cvRect():cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};}
function tcMid(){const a=[...TC.ids.values()];return{x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2,d:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)};}
function tcOnScreen(u,h){const p=toScreen(u.x,unitH(u)+(h||0),u.y);return p.x>0&&p.y>0&&p.x<VW&&p.y<VH;}
// move the camera by a world offset, at once (no easing), kept on the map
function tcCam(dx,dy){camTarget();const ox=cam.tx,oy=cam.ty;cam.tx=Math.max(0,Math.min(MAPW,cam.tx+dx));cam.ty=Math.max(0,Math.min(MAPH,cam.ty+dy));
  const mx=cam.tx-ox,my=cam.ty-oy;cam.x+=mx;cam.y+=my;cam._xl=cam.x;cam._yl=cam.y;return Math.abs(mx)+Math.abs(my)>1e-3;}
// a ring that flashes where an order went (move green, attack red, attack-move orange, guard blue, rally, line, blocked)
function tcMark(x,y,k){TC.marks++;TC.seen[k]=(TC.seen[k]||0)+1;if(SET.mPing===0)return;const r=cv.getBoundingClientRect(),d=document.createElement('div');d.className='tmark '+k;d.style.left=(x+r.left)+'px';d.style.top=(y+r.top)+'px';document.body.append(d);setTimeout(()=>d.remove(),750);}
function tcHold(x,y){let h=$('thold');if(x==null){if(h)h.hidden=true;return;}if(!h){h=document.createElement('div');h.id='thold';document.body.append(h);}const r=cv.getBoundingClientRect();h.style.left=(x+r.left)+'px';h.style.top=(y+r.top)+'px';h.hidden=false;}
// your own unit or building that the selection can use (board, enter a tunnel, garrison, help build, re-crew)
function tcUse(t,own){if(!t||t.team!==ME||t.dead)return false;
  if(t.kind==='garrison'&&own.some(u=>canGarrison(u)))return true;
  if(t.isB)return(t.built<1&&own.some(u=>u.kind==='dozer'))||((isTun(t)||isPost(t))&&t.built>=1&&own.some(u=>u.s.dom==='ground'&&u.kind!=='harv'));
  return!!(t.s&&t.s.cap&&own.some(u=>u!==t&&canBoard(t,u)))||(own.length>0&&own.every(u=>u.s&&u.s.cap)&&own.some(u=>u!==t&&canBoard(u,t)))||(!!t.aband&&own.some(u=>isInf(u.s)&&!u.s.noAttack));}
function tcProd(){return G.sel.some(b=>b.isB&&b.team===ME&&!b.dead&&CATS.includes(b.kind)&&b.built>=1);}
function tcSelSound(){if(G.sel.some(u=>!u.isB&&u.team===ME))speak(0);else if(G.sel.length)sfxUI(660);}
function tcAbort(){clearTimeout(TC.lpT);tcHold();const g=TC.g;TC.g=null;if(!g)return;if(drag&&drag.id===g.id)drag=null;if(RDRAG&&RDRAG.id===g.id)RDRAG=null;}
function tcTap(x,y,ts){if(ts==null)ts=performance.now();if(TC.boxArm){TC.boxArm=false;if(typeof mobPadSync==='function')mobPadSync();}mouse.x=x;mouse.y=y;const w=screenToWorld(x,y);if(!w)return;
  if(G.aim&&!G.place){placeOrAim(w,false);tcMark(x,y,'am');TC.pick=null;return;}
  if(G.place||G.aim){TC.pick=w;sfxUI(520);updateUI();return;}
  const own=tcOwn();
  if(G.defm){if(own.length){defendAt(w);tcMark(x,y,'gd');}G.defm=false;updateUI();return;}
  if(G.amove&&own.length){const ids=own.filter(u=>u.kind!=='harv'&&u.kind!=='dozer').map(u=>u.id);if(ids.length){doAct({t:'go',ids,x:w.x,y:w.y,mode:'amove',...fmGoX()});speak(2);ordMark('am',w.x,w.y);tcMark(x,y,'am');}G.amove=false;updateUI();return;}
  G.amove=false;
  const t=pickAt(x,y,false),now=ts,L=TC.lastTap;
  TC.tapLog={x:Math.round(x),y:Math.round(y),t:t?t.kind+'/'+t.team:null,own:own.length};
  if(t&&t.team===ME&&!t.isB&&L&&now-L.t<TC_DBL&&L.kind===t.kind&&Math.hypot(x-L.x,y-L.y)<60){TC.lastTap=null;
    G.sel=G.ents.filter(u=>u.team===ME&&u.kind===t.kind&&!u.dead&&tcOnScreen(u));tcMark(x,y,'sel');tcSelSound();updateUI();return;}
  TC.lastTap=t&&t.team===ME&&!t.isB?{t:now,kind:t.kind,x,y}:null;
  {const xi=exitIntent(t,false);if(xi){doExit(xi,w,t);tcMark(x,y,xi.k==='fire'?'atk':'mv');updateUI();return;}}
  if(own.length&&!(t&&t.team===ME&&!tcUse(t,own))){
    if(!t&&typeof noGo==='function'&&noGo(own,w)){try{sfxUI(220);}catch(_){}tcMark(x,y,'no');return;}
    if(issueCmdD(w,t,false)){tcMark(x,y,t&&!ally(t.team,ME)?'atk':'mv');updateUI();return;}}
  if(!t&&!own.length&&tcProd()){issueCmd(w,null,true);tcMark(x,y,'rl');updateUI();return;}
  selectClick(t,false);if(t)tcMark(x,y,'sel');tcSelSound();updateUI();}
function tcBox(g){TC.boxArm=false;if(typeof mobPadSync==='function')mobPadSync();const x0=Math.min(g.x0,g.x),x1=Math.max(g.x0,g.x),y0=Math.min(g.y0,g.y),y1=Math.max(g.y0,g.y);
  G.sel=G.ents.filter(u=>u.team===ME&&!u.isB&&!u.dead&&(()=>{const p=toScreen(u.x,unitH(u)+4,u.y);return p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1;})());tcSelSound();updateUI();}
function tcLine(g){const w0=g.w0,w1=screenToWorld(g.x,g.y),ids=tcOwn().map(u=>u.id);TC.lineArm=false;if(!w0||!w1||!ids.length)return;
  doAct({t:'line',ids,x:w0.x,y:w0.y,x2:w1.x,y2:w1.y,mode:G.amove?'amove':'move'});G.amove=false;speak(1);ordMark('ln',w0.x,w0.y,null,{x2:w1.x,y2:w1.y});
  tcMark(g.x0,g.y0,'ln');tcMark(g.x,g.y,'ln');ordDone(false);updateUI();}
function tcStartDrag(g,ts){const own=tcOwn();
  if(TC.boxArm&&!G.place&&!G.aim){g.mode='box';drag={x0:g.x0,y0:g.y0,box:true,shift:false,id:g.id,pt:'touch',tc:1};TC.boxArm=false;if(typeof mobPadSync==='function')mobPadSync();}
  else if(own.length&&!G.place&&!G.aim&&(g.mode==='hold'||TC.lineArm)){g.mode='line';g.w0=screenToWorld(g.x0,g.y0);RDRAG={x0:g.x0,y0:g.y0,w0:g.w0,id:g.id,am:G.amove,moved:true,line:true,tc:1};}
  else if(g.mode==='hold'&&!G.place&&!G.aim){g.mode='box';drag={x0:g.x0,y0:g.y0,box:true,shift:false,id:g.id,pt:'touch',tc:1};}
  else{g.mode='pan';g.lt=ts;TC.vel={x:0,y:0};}
  tcHold();}
function tcLong(){const g=TC.g;if(!g||g.mode!=='tap')return;g.mode='hold';tcHold(g.x,g.y);try{navigator.vibrate&&navigator.vibrate(15);}catch(_){}}
window.addEventListener('pointerdown',e=>{const wasT=TC.touch;TC.touch=e.pointerType==='touch';if(wasT&&!TC.touch)try{tcStrip(false);}catch(_){}TC.nd=(TC.nd||0)+1;TC.lastDown=e.pointerType+':'+(e.target&&(e.target.id||e.target.tagName));if(e.pointerType!=='touch'||e.target!==cv)return;
  if(typeof menuOpen==='function'&&menuOpen())return; // the menu's own handler closes it and swallows the tap
  e.stopPropagation();e.preventDefault();if(!G||G.over)return;
  LASTPT='touch';if(!TOUCHUI)touchUI();else hintDev('touch');PICKMIN=20;mouse.in=false;try{cv.setPointerCapture(e.pointerId);}catch(_){}
  TC.glide=false;const p=tcXY(e);TC.ids.set(e.pointerId,p);
  if(TC.ids.size>=2){TC.boxArm=false;if(typeof mobPadSync==='function')mobPadSync();tcAbort();if(!TC.pinch&&TC.ids.size===2)TC.pinch=tcMid();return;}
  TC.g={id:e.pointerId,x0:p.x,y0:p.y,x:p.x,y:p.y,mode:'tap',t0:e.timeStamp};clearTimeout(TC.lpT);TC.lpT=setTimeout(tcLong,TC_LP);},true);
window.addEventListener('pointermove',e=>{if(e.pointerType==='touch')TC.nm=(TC.nm||0)+1;if(e.pointerType!=='touch'||!TC.ids.has(e.pointerId))return;e.stopPropagation();if(!G)return;
  const p=tcXY(e),q=TC.ids.get(e.pointerId);TC.ids.set(e.pointerId,p);
  if(TC.pinch&&TC.ids.size>=2){const m=tcMid(),P=TC.pinch;camTarget();
    if(P.d>24&&m.d>24){const od=cam.td,nd=Math.max(200,Math.min(zmax(),od*P.d/m.d));cam.td=nd;const w=screenToWorld(m.x,m.y);if(w){const f=1-nd/od;cam.tx+=(w.x-cam.tx)*f*.9;cam.ty+=(w.y-(cam.ty+cam.dist*.08))*f*.9;}}
    // two fingers moving up/down together (not pinching) tilt the camera; sideways they still pan
    {const dy=m.y-P.y,dd=Math.abs(m.d-P.d);if(Math.abs(dy)>Math.abs(m.x-P.x)&&dd<Math.abs(dy)*.6){tiltBy(dy*.004);TC.pinch={x:m.x,y:m.y,d:m.d};return;}}
    const a=screenToWorld(P.x,P.y),b=screenToWorld(m.x,m.y);if(a&&b){cam.tx+=a.x-b.x;cam.ty+=a.y-b.y;}TC.pinch={x:m.x,y:m.y,d:m.d};return;}
  const g=TC.g;if(!g||g.id!==e.pointerId)return;g.x=p.x;g.y=p.y;
  if(g.mode==='tap'||g.mode==='hold'){if(Math.hypot(p.x-g.x0,p.y-g.y0)<=TC_SLOP)return;clearTimeout(TC.lpT);
    // held or not is decided by how long the finger rested before it moved (event times), not by when the timer ran
    g.mode=e.timeStamp-g.t0>=TC_LP?'hold':'tap';tcStartDrag(g,e.timeStamp);if(g.mode==='pan')q.x=g.x0,q.y=g.y0;}
  if(g.mode==='pan'){const a=screenToWorld(q.x,q.y),b=screenToWorld(p.x,p.y);if(!a||!b)return;let dx=a.x-b.x,dy=a.y-b.y;const cap=cam.dist*1.5,n=Math.hypot(dx,dy);if(n>cap){dx*=cap/n;dy*=cap/n;}
    tcCam(dx,dy);const now=e.timeStamp,dt=Math.max(.004,(now-g.lt)/1000);g.lt=now;const ix=dx/dt,iy=dy/dt;
    TC.vel=dt>.1?{x:ix,y:iy}:{x:TC.vel.x*.45+ix*.55,y:TC.vel.y*.45+iy*.55};return;}
  mouse.x=p.x;mouse.y=p.y;},true);
function tcEnd(e,cancel){if(e.pointerType!=='touch'||!TC.ids.has(e.pointerId))return;e.stopPropagation();TC.ids.delete(e.pointerId);if(TC.ids.size<2)TC.pinch=null;
  const g=TC.g;if(!g||g.id!==e.pointerId)return;clearTimeout(TC.lpT);tcHold();TC.g=null;TC.endLog={mode:g.mode,ms:Math.round(e.timeStamp-g.t0),d:Math.round(Math.hypot(g.x-g.x0,g.y-g.y0))};
  if(g.mode==='line'&&RDRAG&&RDRAG.id===g.id)RDRAG=null;if(g.mode==='box'&&drag&&drag.id===g.id)drag=null;
  if(g.mode==='box'&&typeof mobPadSync==='function')mobPadSync();
  if(cancel||!G||G.over)return;
  if(g.mode==='tap'||g.mode==='hold')tcTap(g.x0,g.y0,e.timeStamp);
  else if(g.mode==='box')tcBox(g);
  else if(g.mode==='line')tcLine(g);
  else if(g.mode==='pan'){const sp=Math.hypot(TC.vel.x,TC.vel.y),cap=cam.dist*4;if(e.timeStamp-g.lt<90&&sp>cam.dist*.35){if(sp>cap){TC.vel.x*=cap/sp;TC.vel.y*=cap/sp;}TC.glide=true;}}}
window.addEventListener('pointerup',e=>tcEnd(e,false),true);
window.addEventListener('pointercancel',e=>tcEnd(e,true),true);
/* ---- command strip (touch only, while units are selected) and build / fire confirm ---- */
const TC_BTN=[['am','⚔','Attack','Attack-move: tap a spot, they fight everything on the way'],['gd','🛡','Guard','Guard: tap the spot to hold'],['st','■','Stop','Stop'],
  ['ln','╱','Line','Line: drag on the map to draw the battle line'],['ty','◎','Type','Select all your units of the selected types on the whole map (T)'],['all','★','Army','Select your whole army (Ctrl+A)'],
  ['rt','↩','Retreat','Retreat to the nearest base building'],['ds','✕','Clear','Deselect']];
const TC_CN=['cn','✕','Cancel','Cancel: stop placing, remove the last queued item, or cancel the unfinished building'];
function tcCmd(k){if(!G||G.over)return;const own=tcOwn(),ids=own.map(u=>u.id);
  if(k==='am'){G.amove=!G.amove;G.defm=false;TC.lineArm=false;}
  else if(k==='gd'){G.defm=!G.defm;G.amove=false;TC.lineArm=false;}
  else if(k==='sn'){cycleStance();TC.stripK=null;}
  else if(k==='st'){if(ids.length)doAct({t:'stop',ids});sfxUI(520);}
  else if(k==='ln'){TC.lineArm=!TC.lineArm;G.amove=false;G.defm=false;}
  else if(k==='ty'){selectTypes();tcSelSound();}
  else if(k==='all'){selectArmy();}
  else if(k==='rt'){if(ids.length){doAct({t:'ret',ids});speak(2);}}
  else if(k==='ds'){G.sel=[];G.amove=false;G.defm=false;TC.lineArm=false;}
  else if(k==='ok'){if(TC.pick&&(G.place||G.aim)){const p=toScreen(TC.pick.x,0,TC.pick.y);placeOrAim(TC.pick,false);if(!G.place&&!G.aim){tcMark(p.x,p.y,'am');TC.pick=null;}}}
  else if(k==='cn'){doCancel(false);}
  else if(k==='no'){G.place=null;G.aim=null;TC.pick=null;}
  TC.stripK='';updateUI();tcStrip(true);}
function tcNeedSup(){return false;}
function tcStrip(force){const now=performance.now();if(!force&&now-TC.stripT<120)return;TC.stripT=now;
  let s=$('tstrip');if(!s){s=document.createElement('div');s.id='tstrip';s.hidden=true;s.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;const b=e.target.closest('button');if(!b||b.disabled)return;e.preventDefault();e.stopPropagation();s._pdt=performance.now();s._pda=1;if(typeof mobPulseBtn==='function')mobPulseBtn(b);tcCmd(b.dataset.k);});s.addEventListener('touchend',e=>{if(s._pda){s._pda=0;e.preventDefault();}},{passive:false});s.addEventListener('click',e=>{if(e.pointerType==='touch'||(s._pdt&&performance.now()-s._pdt<1500))return;const b=e.target.closest('button');if(b&&!b.disabled){if(typeof mobPulseBtn==='function')mobPulseBtn(b);tcCmd(b.dataset.k);}});document.body.append(s);}
  const on=TOUCHUI&&TC.touch&&G&&!G.over&&!window.LOADING&&$('menu').hidden;const own=on?tcOwn():[];
  const cnl=on&&!G.place&&!G.aim&&!!cancelInfo();const mode=!on?'':(G.place||G.aim)?'conf':own.length?'cmd':cnl?'cn':'';
  const ok=mode==='conf'&&!!TC.pick&&(G.aim||!!validSpot(ME,G.place,TC.pick.x,TC.pick.y));
  const key=mode+'|'+(mode==='cmd'?[cnl,G.amove,G.defm,TC.lineArm,own.some(u=>u.retreat),stanceLabel(),0,own.some(u=>u.kind==='dozer')].join():mode==='conf'?(G.place?'b':'f')+ok:'');
  document.body.classList.toggle('tstripOn',mode==='cmd'||mode==='cn');document.body.classList.toggle('tconfOn',mode==='conf');
  if(key===TC.stripK)return;TC.stripK=key;s.hidden=!mode;s.className=mode==='cn'?'conf':mode;s.innerHTML='';if(!mode)return;
  const mk=(k,ic,tx,ti,cl)=>{const b=document.createElement('button');b.type='button';b.dataset.k=k;b.title=ti;b.setAttribute('aria-label',ti);if(cl)b.className=cl;const i=document.createElement('i');if(b.dataset.o&&ICON_SVG[b.dataset.o])i.innerHTML=ICON_SVG[b.dataset.o];else i.textContent=ic;const t=document.createElement('span');t.textContent=tx;b.append(i,t);{const hid={am:'amove',gd:'guard',st:'stop',ty:'seltype',rt:'ret',sn:'stance'}[k],hk=hid?kbKey(hid):k==='all'?'Ctrl+A':'';if(hk){const h=document.createElement('em');h.className='hk';h.textContent=String(hk).toUpperCase().replace('CTRL+A','Ctrl+A');b.append(h);}}s.append(b);return b;};
  if(mode==='cn'){mk(...TC_CN,'cx');return;}
  if(mode==='conf'){const b=mk('ok','✓',G.place?'Build here':'Fire here',G.place?'Build it at the marked spot':'Fire at the marked spot','go');b.disabled=!ok;mk('no','✕','Cancel','Cancel','cx');return;}
  for(const [k,ic,tx,ti] of TC_BTN){const b=k==='sn'?mk(k,'◈',(stanceLabel().replace(/^\S+ /,'').replace('Guerrilla','Guerr.'))||'Stance',ti):mk(k,ic,tx,ti);if((k==='am'&&G.amove)||(k==='gd'&&G.defm)||(k==='ln'&&TC.lineArm)||(k==='rt'&&own.some(u=>u.retreat)))b.classList.add('on');}if(cnl)mk(...TC_CN,'cx');}
/* ---- first-time guide: three steps, shown once, remembered; ☰ > Touch controls shows it again. A card near the top,
   not a full-screen cover: the battle keeps running (multiplayer can't pause) and stays playable around it ---- */
const TC_GUIDE=[['☝','Move the map','Drag one finger to scroll the battlefield; flick to glide. Pinch with two fingers to zoom.'],
  ['◉','Select and command','Tap a unit to select it, then tap the ground to move or an enemy to attack: a ring shows where the order went. Double-tap a unit to select all of that type on screen.'],
  ['▭','Hold, then drag','Hold a finger still for a moment, then drag to box-select a group. With units selected, hold and drag to draw a battle line. The buttons above the bar give attack-move, guard, stop and more.']];
let _tcSeen=null;
function tcGuideSeen(){if(_tcSeen===null){_tcSeen=false;try{_tcSeen=localStorage.getItem('ww3_touchGuide')==='1';}catch(e){}}return _tcSeen;}
function tcGuide(show){if(show===false){if(typeof dtutClose==='function'){dtutClose(true);return;}let o=$('tguide');if(o)o.hidden=true;return;}
  if(typeof dtutOpen==='function'){dtutOpen('mobile');return;}
  let o=$('tguide');
  if(!o){o=document.createElement('div');o.id='tguide';o.setAttribute('role','dialog');o.setAttribute('aria-label','Touch controls');o.innerHTML='<div class="tgc"><div class="tgn"></div><div class="tgi"></div><b></b><p></p><div class="tgb"><button type="button" class="tgs">Skip</button><button type="button" class="tgx">Next</button></div></div>';document.body.append(o);
    o.querySelector('.tgs').onclick=()=>tcGuide(false);o.querySelector('.tgx').onclick=()=>{if(o.dataset.i>=TC_GUIDE.length-1)tcGuide(false);else tcGuideStep(+o.dataset.i+1);};}
  _tcSeen=true;try{localStorage.setItem('ww3_touchGuide','1');}catch(e){}TC.guideShown=(TC.guideShown||0)+1;o.hidden=false;tcGuideStep(0);}
function tcGuideStep(i){const o=$('tguide'),[ic,h,p]=TC_GUIDE[i];o.dataset.i=i;o.querySelector('.tgn').textContent=`${i+1} / ${TC_GUIDE.length}`;o.querySelector('.tgi').textContent=ic;o.querySelector('b').textContent=h;o.querySelector('p').textContent=p;o.querySelector('.tgx').textContent=i===TC_GUIDE.length-1?'Got it':'Next';}
{const m=$('amenu'),s=$('aSet');if(m&&s&&!$('aGuide')){const b=document.createElement('button');b.id='aGuide';b.className='on';b.setAttribute('role','menuitem');b.textContent='How to Play';b.title='Show the interactive controls tutorial';b.onclick=()=>{menuOpen(false);if(typeof openDeviceTutorial==='function')openDeviceTutorial();else tcGuide(true);};s.after(b);}}
/* ---- every frame: flick glide, the build / fire marker stays on its spot while the map scrolls, strip, guide ---- */
function tcTick(dt){if(!G)return;TC.frames=(TC.frames||0)+1;
  try{if(TC.glide){if(!tcCam(TC.vel.x*dt,TC.vel.y*dt))TC.glide=false;const k=Math.exp(-dt*4.2);TC.vel.x*=k;TC.vel.y*=k;if(Math.hypot(TC.vel.x,TC.vel.y)<cam.dist*.04)TC.glide=false;}
    if((G.place||G.aim)&&TC.touch&&!G.over){if(!TC.pick)TC.pick=screenToWorld(VW/2,VH*.42);if(TC.pick){const p=toScreen(TC.pick.x,0,TC.pick.y);mouse.x=p.x;mouse.y=p.y;}}else TC.pick=null;
    tcStrip(false);
    if(TOUCHUI&&TC.touch&&!G.over&&!window.LOADING&&$('menu').hidden&&!G.tut&&!TC.guideAuto&&!(typeof dtutActive==='function'&&dtutActive())&&!tcGuideSeen()){TC.guideAuto=1;tcGuide(true);}}catch(e){TC.err=String(e&&e.stack||e).slice(0,300);}}
{const st=document.createElement('style');st.id='touchCss';st.textContent=`
.tmark{position:fixed;z-index:7;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;border:3px solid #7be08f;box-shadow:0 0 0 2px rgba(0,0,0,.55),inset 0 0 0 2px rgba(0,0,0,.4);pointer-events:none;animation:tmk .7s ease-out forwards}
.tmark::after{content:"";position:absolute;left:50%;top:50%;width:8px;height:8px;margin:-4px;border-radius:50%;background:currentColor;color:inherit}
.tmark.mv{border-color:#7be08f;color:#7be08f}.tmark.atk{border-color:#ff4a3a;color:#ff4a3a}.tmark.am{border-color:#ffb02e;color:#ffb02e}.tmark.gd{border-color:#6fb2ff;color:#6fb2ff}
.tmark.rl{border-color:#7be08f;color:#7be08f;border-style:dashed}.tmark.ln{border-color:#d6f7de;color:#d6f7de;width:30px;height:30px;margin:-15px}.tmark.sel{border-color:#e9f5ec;color:transparent;border-radius:6px}.tmark.no{border-color:#ff3b30;color:#ff3b30}
@keyframes tmk{from{transform:scale(.35);opacity:1}60%{opacity:1}to{transform:scale(1.35);opacity:0}}
#thold{position:fixed;z-index:7;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;border:2px solid rgba(233,245,236,.9);background:rgba(123,224,143,.14);pointer-events:none}
#thold[hidden]{display:none}
#tstrip{position:fixed;z-index:7;left:max(4px,env(safe-area-inset-left,0px));right:max(4px,env(safe-area-inset-right,0px));bottom:calc(var(--barh,180px) + 6px);display:flex;justify-content:center;gap:2px;pointer-events:none}
#tstrip[hidden]{display:none}
#tstrip button{pointer-events:auto;flex:1 1 0;min-width:40px;max-width:76px;overflow:hidden;min-height:44px;padding:2px 1px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;background:rgba(24,32,28,.94);border:1px solid #3d4d44;color:var(--fg,#e9f5ec);font:600 10px var(--display,system-ui);letter-spacing:.02em;box-shadow:0 2px 8px rgba(0,0,0,.5);touch-action:manipulation;cursor:pointer}
#tstrip button i{font-style:normal;font-size:16px;line-height:1}
#tstrip button.on{border-color:var(--accent,#7be08f);color:var(--accent,#7be08f);background:rgba(40,60,46,.96)}
#tstrip.conf{justify-content:flex-end}
#tstrip.conf button{flex:0 1 96px;max-width:none;font-size:12px}
#tstrip.conf button.go{border-color:var(--ok,#7be08f);color:var(--ok,#7be08f)}#tstrip.conf button.go:disabled{opacity:.45}
#tstrip.conf button.cx{border-color:var(--warn,#ea5a40);color:var(--warn,#ea5a40)}
body.tstripOn #info .cmdrow{display:none!important}
body.tstripOn #info .orddock{display:none!important}
#info .orddock{pointer-events:none;position:fixed;z-index:7;right:max(8px,env(safe-area-inset-right,0px));bottom:calc(var(--barh,170px) + 8px);width:min(700px,calc(100vw - 340px));min-width:min(470px,calc(100vw - 16px));box-sizing:border-box;display:flex;flex-direction:column-reverse;gap:5px;padding:6px;background:rgba(10,14,12,.86);border:1px solid rgba(255,255,255,.12);border-top:2px solid rgba(227,179,65,.55);border-radius:6px;box-shadow:0 6px 22px rgba(0,0,0,.5)}
#info .orddock.empty{display:none}
#info .orddock .cmdrow{position:static;width:auto;margin:0;display:flex;flex-wrap:wrap;gap:4px}
#info .orddock .cmdrow:not(.tact):not(.lgr){display:grid;grid-template-columns:repeat(5,minmax(0,1fr))}#info .orddock .cmdrow>*{pointer-events:auto}
#info .orddock .cmdrow.tact,#info .orddock .cmdrow.lgr{padding-bottom:5px;border-bottom:1px solid rgba(255,255,255,.09)}
#info .orddock .cmdrow button{flex:1 0 auto;min-width:0;min-height:30px;padding:3px 8px;display:flex;align-items:center;justify-content:flex-start;gap:6px;font:600 13px/1.1 system-ui,'Segoe UI',sans-serif;letter-spacing:.01em;white-space:nowrap;overflow:visible;text-overflow:clip;border-radius:4px;background:rgba(30,40,35,.96);box-shadow:none}
#info .orddock .cmdrow button>i{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;flex:none;font-style:normal;font-size:14px;line-height:1;opacity:.95}
#info .orddock .cmdrow button>i svg{width:100%;height:100%;display:block}
#info .orddock .cmdrow button>kbd{font:700 11px/1 var(--mono,monospace);padding:2px 4px;border-radius:3px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#c9d3cc;margin-left:auto}
#info .orddock .cmdrow button.on>kbd{border-color:#74d08f;color:#c9f5d6}
#info .orddock .cmdrow button:hover{border-color:#6f8f77;background:rgba(40,54,46,.98)}
#info .orddock .cmdrow button:disabled{opacity:.5}
#info .orddock .cmdrow.lgr>span{flex:1 0 100%;text-align:right;padding:2px 4px!important}
#tguide{position:fixed;left:0;right:0;top:max(44px,calc(env(safe-area-inset-top,0px) + 38px));z-index:30;display:flex;justify-content:center;padding:0 10px;pointer-events:none}
#tguide[hidden]{display:none}
#tguide .tgc{pointer-events:auto;width:min(360px,100%);box-sizing:border-box;background:rgba(18,24,21,.98);border:1px solid #3d4d44;box-shadow:0 10px 30px rgba(0,0,0,.6);padding:16px 16px 12px;color:var(--fg,#e9f5ec);font:14px/1.4 system-ui,sans-serif}
#tguide .tgn{font:600 11px var(--mono,monospace);color:var(--dim,#9aa8a0);letter-spacing:.08em}
#tguide .tgi{font-size:34px;line-height:1.2;margin:4px 0;color:var(--accent,#7be08f)}
#tguide b{display:block;font:700 18px var(--display,system-ui);letter-spacing:.03em;margin-bottom:4px}
#tguide p{margin:0 0 12px;color:#c9d4ce}
#tguide .tgb{display:flex;gap:8px;justify-content:flex-end}
#tguide .tgb button{min-height:44px;min-width:88px;padding:0 14px;background:var(--panel2,#1d2622);border:1px solid #3d4d44;color:var(--fg,#e9f5ec);font:600 14px var(--display,system-ui);cursor:pointer}
#tguide .tgx{border-color:var(--accent,#7be08f)!important;color:var(--accent,#7be08f)!important}
@media (max-height:520px){#tguide .tgi{font-size:26px}#tguide .tgc{padding:10px 14px 8px}#tguide p{margin-bottom:8px}}`;document.body.append(st);}
setTimeout(setHint,0);
function scroll(dt){camTarget();const sp=cam.td*1.1*dt*(SET.scr||100)/100,gk=genKeys();let rx=0,dn=0;/* screen-space pan (right / down), turned by the view rotation (camVec) */if(keys.ArrowLeft||(keys.a&&!gk))rx-=sp;if(keys.ArrowRight||keys.d)rx+=sp;if(keys.ArrowUp||keys.w)dn-=sp;if(keys.ArrowDown||(keys.s&&!gk))dn+=sp;
  const rScr=!!(RDRAG&&RDRAG.gen&&RDRAG.mode==='scroll'&&RDRAG.moved);
  if(MLOCK.on&&!mouse.in&&!drag&&!rScr&&SET.edge&&!CROT.hold){const W=innerWidth-1,H=innerHeight-1;if(MLOCK.x<=0)rx-=sp;if(MLOCK.x>=W)rx+=sp;if(MLOCK.y<=0)dn-=sp;if(MLOCK.y>=H)dn+=sp;}
  if(mouse.in&&!drag&&!rScr&&SET.edge&&LASTPT!=='touch'&&!CROT.hold){if(mouse.x<14)rx-=sp;if(mouse.x>VW-14)rx+=sp;if(mouse.y<14)dn-=sp;if(mouse.y>VH-14)dn+=sp;}
  if(dt>0){const g=camGlide(rx/dt,dn/dt,dt);rx=g[0];dn=g[1];}
  // Pure Generals rapid scroll: right-drag pans smoothly and immediately toward the drag (faster the farther you pull, stops cleanly on release)
  if(rScr){const dx=mouse.x-RDRAG.x0,dy=mouse.y-RDRAG.y0,d=Math.hypot(dx,dy);if(d>5){const v=sp*Math.min(5.5,.35+(d-5)/55)*(SET.mRS||100)/100;rx+=dx/d*v;dn+=dy/d*v;}}
  if(rx||dn){const v=camVec(rx,-dn);cam.tx+=v.x;cam.ty+=v.y;}cam.tx=Math.max(0,Math.min(MAPW,cam.tx));cam.ty=Math.max(0,Math.min(MAPH,cam.ty));camTick(dt);}
/* Camera smoothing (controlsfeel, Abdullah 2026-11-17 "polish queue"): WASD / arrows / edge-scroll / rapid scroll speed up and slow down gently
   instead of starting and stopping dead. CAMS holds the pan velocity in screen space (world units per second); it eases toward what the keys and
   edges ask for with exp(-dt*rate), so it is the same at any frame rate. Settings > Mouse "Camera smoothing" Off = the old instant pan. View only. */
const _cgOut=[0,0];   /* reused: the camera glide ran every frame and returned a fresh array each time */
function camGlide(wx,wy,dt){const o=_cgOut;if(SET.mCam===0){CAMS.vx=CAMS.vy=0;o[0]=wx*dt;o[1]=wy*dt;return o;}const on=wx||wy,r=1-Math.exp(-dt*(on?CAMS.acc:CAMS.dec));CAMS.vx+=(wx-CAMS.vx)*r;CAMS.vy+=(wy-CAMS.vy)*r;
  if(!on&&Math.hypot(CAMS.vx,CAMS.vy)<cam.td*.03)CAMS.vx=CAMS.vy=0;o[0]=CAMS.vx*dt;o[1]=CAMS.vy*dt;return o;}

/* ---------- game start / reset ---------- */
function resetScene(){if(typeof PARK!=='undefined'){for(const p of PARK.values())SCN.remove(p.o);PARK.clear();}if(typeof WRECKQ!=="undefined")WRECKQ.length=0;if(typeof FXQ!=="undefined")FXQ.length=0;for(const [,o] of OBJ)SCN.remove(o);OBJ.clear();for(const b of BODIES)SCN.remove(b.o);BODIES.length=0;for(const x of WRECKS)if(x.o)SCN.remove(x.o);for(const x of PLANES)if(x.o)SCN.remove(x.o);for(const x of MARKERS){if(x.objs)for(const o of x.objs)SCN.remove(o);if(x.fall&&x.fall.M&&x.fall.M.g)SCN.remove(x.fall.M.g);}WRECKS.length=MARKERS.length=PLANES.length=0;
  for(const p of PINGS)if(p.m)SCN.remove(p.m);PINGS.length=0;if(typeof _CP!=='undefined'){for(const d of _CP)if(d.m)SCN.remove(d.m);_CP.length=0;}if(typeof _PGPOOL!=='undefined'){for(const m of _PGPOOL)SCN.remove(m);_PGPOOL.length=0;}if(typeof _MKPOOL!=='undefined'){for(const mk of _MKPOOL)if(mk.objs)for(const o of mk.objs)SCN.remove(o);_MKPOOL.length=0;}if(typeof RIGB!=='undefined'){RIGB.reg.clear();for(const b of RIGB.list){b.n=0;if(b.im){b.im.count=0;b.im.visible=false;}}}if(typeof FIRES!=='undefined'){FIRES.length=0;for(const S of SHOCKS){S.t=S.d;S.m.material.opacity=0;S.m.scale.setScalar(.001);}}PARTS.length=0;TRACERS.length=0;VPROJ.length=0;
  if(typeof CAS_L!=='undefined')CAS_L.length=0;if(typeof CASINGS!=='undefined'&&CASINGS)CASINGS.count=0;if(typeof PROJ_MSL!=='undefined'&&PROJ_MSL)PROJ_MSL.count=0;if(typeof PROJ_FLM!=='undefined'&&PROJ_FLM)PROJ_FLM.count=0;if(typeof PROJ_SHL!=='undefined'&&PROJ_SHL)PROJ_SHL.count=0;if(typeof RUIN_IM!=='undefined'&&RUIN_IM){RUIN_IM.count=0;RUIN_N=0;if(RUIN_IM.userData&&RUIN_IM.userData.pts)RUIN_IM.userData.pts.length=0;}if(typeof _BL_L!=='undefined')_BL_L.length=0;if(typeof POST_FX!=='undefined'){POST_FX.bT=POST_FX.cT=9;POST_FX.cS=0;}if(typeof CAMK!=='undefined')CAMK.x=CAMK.y=CAMK.vx=CAMK.vy=0;if(typeof cancelCamIntro==='function')cancelCamIntro();
  ofReset();if(GHOST){SCN.remove(GHOST);GHOST=null;GHOSTK=null;}if(RALLY){SCN.remove(RALLY);RALLY=null;}for(const l of LIGHTS)l.intensity=0;}
/* ---------- loading screen: shown the moment a battle starts (Test Range, Deploy vs AI, Play again, multiplayer) ---------- */
// The battle itself (map, bases, units, AI) is set up at once and exactly as before; the slow drawing work (ground
// texture, 3D world, shader warm-up) then runs in steps with a frame in between, so the screen shows the theatre, the
// nations, a progress bar and a tip instead of freezing. The battle clock is held until the battlefield is on screen.
const LOAD={tok:0,tipI:0,tipT:null,cv:null};
const LOAD_TIPS=['Armor is thickest at the front: hits on a vehicle\'s side do 20% more damage, from behind 60% more. Flank them.',
  'Infantry in woods or beside buildings take less damage. Fight from cover.',
  'Firing downhill helps and firing uphill hurts. Take the high ground.',
  'Infantry under heavy fire get suppressed: they shoot and move slower until it wears off.',
  'Moving targets are harder to hit. Keep your vehicles moving under fire.',
  'Capture oil derricks with infantry or vehicles for extra income.',
  'Quarries and mines pay income, a captured Field Hospital heals your infantry nearby, and a power plant adds power: move vehicles or infantry next to them to capture them (vehicles capture faster). Hover one to read what it does.',
  'Only your Construction Vehicle builds: select it, open Build, place a Barracks, then a War Factory. Shift queues more.',
  'Pull damaged units back instead of losing them. Survivors gain rank and fight better.',
  'Infantry can garrison city buildings and turn them into strongholds.',
  'Every nation has its own special unit and its own strike power. Check the sidebar.'];
// Loading-screen quotes, one set per nation: the player always sees a line from their own nation's history.
// q: English, a: who and where, o: the original line (only where it is certain), l: its language. Only lines with a
// documented source (lines known only by tradition were left out); no living leaders.
const LOAD_QUOTES={
 US:[{q:'In war there is no substitute for victory.',a:'Douglas MacArthur, address to Congress, 1951'},
  {q:'Wars may be fought with weapons, but they are won by men. It is the spirit of the men who follow and of the man who leads that gains the victory.',a:'George S. Patton, Cavalry Journal, 1933'},
  {q:'I propose to fight it out on this line if it takes all summer.',a:'Ulysses S. Grant, dispatch from Spotsylvania, 1864'},
  {q:'These are the times that try men\'s souls.',a:'Thomas Paine, The American Crisis, 1776'},
  {q:'To be prepared for war is one of the most effectual means of preserving peace.',a:'George Washington, first annual address to Congress, 1790'},
  {q:'Nuts!',a:'Brig. Gen. Anthony McAuliffe, reply to the German surrender demand at Bastogne, 1944'}],
 TR:[{q:'Armies! Your first objective is the Mediterranean. Forward!',a:'Mustafa Kemal Atatürk, order of 1 September 1922',o:'Ordular! İlk hedefiniz Akdeniz\'dir. İleri!',l:'tr'},
  {q:'I do not order you to attack. I order you to die. In the time it takes us to die, other troops and commanders can come and take our places.',a:'Mustafa Kemal, Gallipoli, 1915',o:'Ben size taarruzu emretmiyorum, ölmeyi emrediyorum.',l:'tr'},
  {q:'There is no line of defense, there is a surface of defense. That surface is the whole homeland.',a:'Mustafa Kemal Atatürk, Battle of Sakarya, 1921',o:'Hatt-ı müdafaa yoktur, sath-ı müdafaa vardır. O satıh bütün vatandır.',l:'tr'},
  {q:'Peace at home, peace in the world.',a:'Mustafa Kemal Atatürk, 1931',o:'Yurtta sulh, cihanda sulh.',l:'tr'}],
 IL:[{q:'A time to love, and a time to hate; a time of war, and a time of peace.',a:'Ecclesiastes 3:8',o:'עֵת לֶאֱהֹב וְעֵת לִשְׂנֹא, עֵת מִלְחָמָה וְעֵת שָׁלוֹם',l:'he'},
  {q:'Masada shall not fall again.',a:'Yitzhak Lamdan, "Masada", 1927',o:'שֵׁנִית מְצָדָה לֹא תִּפֹּל',l:'he'},
  {q:'We shall fight the war as if there were no White Paper, and the White Paper as if there were no war.',a:'David Ben-Gurion, 1939'},
  {q:'We are a generation of settlement, and without the steel helmet and the cannon\'s muzzle we will not be able to plant a tree and build a house.',a:'Moshe Dayan, eulogy for Roi Rotberg, 1956'}],
 FR:[{q:'France has lost a battle! But France has not lost the war!',a:'Charles de Gaulle, 1940',o:'La France a perdu une bataille ! Mais la France n\'a pas perdu la guerre !',l:'fr'},
  {q:'Boldness, more boldness, always boldness!',a:'Georges Danton, 1792',o:'De l\'audace, encore de l\'audace, toujours de l\'audace !',l:'fr'}],
 DE:[{q:'Whoever fights monsters should see to it that in the process he does not become a monster.',a:'Friedrich Nietzsche, 1886',o:'Wer mit Ungeheuern kämpft, mag zusehen, dass er nicht dabei zum Ungeheuer wird.',l:'de'}],
 EU:[{q:'We shall fight on the beaches, we shall fight on the landing grounds, we shall fight in the fields and in the streets, we shall fight in the hills; we shall never surrender.',a:'Winston Churchill, House of Commons, 4 June 1940'},
  {q:'Never in the field of human conflict was so much owed by so many to so few.',a:'Winston Churchill, House of Commons, 20 August 1940'},
  {q:'War is merely the continuation of policy by other means.',a:'Carl von Clausewitz, On War',o:'Der Krieg ist eine bloße Fortsetzung der Politik mit anderen Mitteln.',l:'de'},
  {q:'Everything in war is very simple, but the simplest thing is difficult.',a:'Carl von Clausewitz, On War',o:'Es ist im Kriege alles sehr einfach, aber das Einfachste ist schwierig.',l:'de'},
  {q:'Let him who desires peace prepare for war.',a:'Vegetius, Epitoma rei militaris, Book III',o:'Igitur qui desiderat pacem, praeparet bellum.',l:'la'},
  {q:'In war, three quarters turns on morale; the balance of manpower and materiel counts only for the remaining quarter.',a:'Napoleon Bonaparte, 1808',o:'À la guerre, les trois quarts sont des affaires morales ; la balance des forces réelles n\'est que pour un autre quart.',l:'fr'},
  {q:'Whatever happens, the flame of French resistance must not and shall not die.',a:'Charles de Gaulle, Appeal of 18 June 1940',o:'Quoi qu\'il arrive, la flamme de la résistance française ne doit pas s\'éteindre et ne s\'éteindra pas.',l:'fr'},
  {q:'Nothing except a battle lost can be half so melancholy as a battle won.',a:'The Duke of Wellington, after Waterloo, 1815'}],
 UA:[{q:'Fight, and you will win!',a:'Taras Shevchenko, "The Caucasus", 1845',o:'Борітеся — поборете!',l:'uk'},
  {q:'Bury me, then rise up and break your heavy chains.',a:'Taras Shevchenko, "Testament", 1845',o:'Поховайте та вставайте, кайдани порвіте',l:'uk'},
  {q:'Soul and body we shall lay down for our freedom.',a:'Pavlo Chubynsky, "Ukraine Has Not Yet Perished", 1862',o:'Душу й тіло ми положим за нашу свободу',l:'uk'},
  {q:'The eternal revolutionary: the spirit that drives the body into battle.',a:'Ivan Franko, "The Eternal Revolutionary", 1880',o:'Вічний революцьонер — дух, що тіло рве до бою',l:'uk'},
  {q:'Without hope, I hope.',a:'Lesya Ukrainka, "Contra spem spero", 1890',o:'Без надії сподіваюсь!',l:'uk'},
  {q:'Glory to Ukraine! Glory to the heroes!',a:'Traditional Ukrainian salute',o:'Слава Україні! Героям слава!',l:'uk'}],
 RU:[{q:'Hard in training, easy on the march.',a:'Alexander Suvorov, The Science of Victory',o:'Тяжело в ученье — легко в походе.',l:'ru'},
  {q:'The bullet is a fool, the bayonet a fine fellow.',a:'Alexander Suvorov, The Science of Victory',o:'Пуля — дура, штык — молодец.',l:'ru'},
  {q:'Our cause is just. The enemy will be defeated. Victory will be ours.',a:'Vyacheslav Molotov, radio address, 22 June 1941',o:'Наше дело правое. Враг будет разбит. Победа будет за нами.',l:'ru'},
  {q:'Whoever comes to us with the sword shall perish by the sword.',a:'Alexander Nevsky (1938 film), after Matthew 26:52',o:'Кто с мечом к нам придёт, от меча и погибнет.',l:'ru'}],
 IR:[{q:'Humiliation is far from us!',a:'Imam Hussein ibn Ali, Karbala, 680',o:'هيهات منا الذلة',l:'ar'},
  {q:'I see death as nothing but happiness, and life with oppressors as nothing but misery.',a:'Imam Hussein ibn Ali, on the road to Karbala, 680',o:'إني لا أرى الموت إلا سعادة، ولا الحياة مع الظالمين إلا برما',l:'ar'},
  {q:'Mountains may move, but you must not. Grit your teeth. Lend your skull to God. Plant your feet firmly in the earth.',a:'Imam Ali ibn Abi Talib, to his son at the Battle of the Camel, Nahj al-Balagha, Sermon 11',o:'تَزُولُ الْجِبَالُ وَلَا تَزُلْ، عَضَّ عَلَى نَاجِذِكَ، أَعِرِ اللَّهَ جُمْجُمَتَكَ، تِدْ فِي الْأَرْضِ قَدَمَكَ',l:'ar'},
  {q:'Mighty is he who is wise.',a:'Ferdowsi, Shahnameh',o:'توانا بود هر که دانا بود',l:'fa'},
  {q:'Death lies in living as the conquered, and life lies in dying as the victors.',a:'Imam Ali ibn Abi Talib, at Siffin, Nahj al-Balagha, Sermon 51',o:'فَالْمَوْتُ فِي حَيَاتِكُمْ مَقْهُورِينَ، وَالْحَيَاةُ فِي مَوْتِكُمْ قَاهِرِينَ',l:'ar'}],
 RS:[{q:'Here I am, O Hussein!',a:'Pledge of the mourners of Karbala',o:'لبيك يا حسين',l:'ar'},
  {q:'Plot your plots, strive your utmost, spare no effort: by God, you will never erase our remembrance.',a:'Sayyida Zaynab bint Ali, to Yazid in Damascus, 680',o:'فكِدْ كيدك، واسعَ سعيك، وناصب جهدك، فوالله لا تمحو ذكرنا',l:'ar'},
  {q:'If the religion of Muhammad stands only by my death, then, O swords, take me!',a:'Shaykh Muhsin Abu al-Hab, in the voice of Imam Hussein',o:'إن كان دين محمد لم يستقم إلا بقتلي فيا سيوف خذيني',l:'ar'},
  {q:'Death lies in living as the conquered, and life lies in dying as the victors.',a:'Imam Ali ibn Abi Talib, at Siffin, Nahj al-Balagha, Sermon 51',o:'فَالْمَوْتُ فِي حَيَاتِكُمْ مَقْهُورِينَ، وَالْحَيَاةُ فِي مَوْتِكُمْ قَاهِرِينَ',l:'ar'},
  {q:'I am the son of Mecca and Mina; I am the son of Zamzam and Safa.',a:'Imam Ali Zayn al-Abidin (al-Sajjad), sermon in Damascus, 680',o:'أنا ابن مكة ومنى، أنا ابن زمزم والصفا',l:'ar'},
  {q:'Humiliation is far from us!',a:'Imam Hussein ibn Ali, Karbala, 680',o:'هيهات منا الذلة',l:'ar'}],
 DW:[{q:'I did not rise out of arrogance or vanity, nor to spread corruption or oppression. I rose to seek reform in the nation of my grandfather.',a:'Imam Hussein ibn Ali, testament, 680',o:'إني لم أخرج أشِرًا ولا بطِرًا ولا مفسدًا ولا ظالمًا، وإنما خرجت لطلب الإصلاح في أمة جدي',l:'ar'},
  {q:'By God, never was a people attacked in the heart of their homes but they were humiliated.',a:'Imam Ali ibn Abi Talib, Nahj al-Balagha, Sermon 27',o:'فَوَاللَّهِ مَا غُزِيَ قَوْمٌ قَطُّ فِي عُقْرِ دَارِهِمْ إِلَّا ذَلُّوا',l:'ar'},
  {q:'Opportunity passes like the passing of clouds.',a:'Imam Ali ibn Abi Talib, Nahj al-Balagha, Saying 21',o:'الْفُرْصَةُ تَمُرُّ مَرَّ السَّحَابِ',l:'ar'},
  {q:'I saw nothing but beauty.',a:'Sayyida Zaynab bint Ali, to Ibn Ziyad in Kufa, 680',o:'ما رأيت إلا جميلا',l:'ar'}],
 SA:[{q:'I have come to you with men who love death as you love life.',a:'Khalid ibn al-Walid, letter to the Persian commanders, 633',o:'جئتكم بقوم يحبون الموت كما تحبون الحياة',l:'ar'},
  {q:'The horse, the night and the desert know me; and the sword, the lance, the paper and the pen.',a:'Al-Mutanabbi',o:'الخيل والليل والبيداء تعرفني، والسيف والرمح والقرطاس والقلم',l:'ar'},
  {q:'Do not kill a child, a woman or an old man. Do not cut down fruit-bearing trees, and do not destroy a dwelling.',a:'Abu Bakr al-Siddiq, orders to the army marching to Syria, 634'}],
 AE:[{q:'When you see the lion\'s fangs bared, do not think the lion is smiling.',a:'Al-Mutanabbi',o:'إذا رأيتَ نُيوبَ اللّيثِ بارِزَةً فَلا تَظُنّنّ أنّ اللّيثَ يَبْتَسِمُ',l:'ar'},
  {q:'Great resolves come in the measure of the resolute.',a:'Al-Mutanabbi',o:'على قَدْرِ أهْلِ العَزْمِ تأتي العَزائِمُ',l:'ar'},
  {q:'I have come to you with men who love death as you love life.',a:'Khalid ibn al-Walid, letter to the Persian commanders, 633',o:'جئتكم بقوم يحبون الموت كما تحبون الحياة',l:'ar'},
  {q:'Do not kill a child, a woman or an old man. Do not cut down fruit-bearing trees, and do not destroy a dwelling.',a:'Abu Bakr al-Siddiq, orders to the army marching to Syria, 634'}],
 PK:[{q:'Unity, Faith, Discipline.',a:'Muhammad Ali Jinnah'},
  {q:'There is no power on earth that can undo Pakistan.',a:'Muhammad Ali Jinnah, Lahore, 30 October 1947'},
  {q:'You are a falcon: flight is your calling. There are other skies before you.',a:'Allama Muhammad Iqbal, Bal-e-Jibril, 1935',o:'تو شاہیں ہے، پرواز ہے کام تیرا — ترے سامنے آسماں اور بھی ہیں',l:'ur'},
  {q:'Raise your selfhood so high that before every decree, God Himself asks you: tell me, what is your will?',a:'Allama Muhammad Iqbal, Bal-e-Jibril, 1935',o:'خودی کو کر بلند اتنا کہ ہر تقدیر سے پہلے — خدا بندے سے خود پوچھے بتا تیری رضا کیا ہے',l:'ur'}],
 IN:[{q:'Slain, you will win heaven; victorious, you will enjoy the earth. So rise, son of Kunti, resolved to fight.',a:'Bhagavad Gita 2.37',o:'हतो वा प्राप्स्यसि स्वर्गं जित्वा वा भोक्ष्यसे महीम्। तस्मादुत्तिष्ठ कौन्तेय युद्धाय कृतनिश्चयः॥',l:'sa'},
  {q:'You have a right to your actions, but never to their fruits.',a:'Bhagavad Gita 2.47',o:'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन',l:'sa'},
  {q:'Truth alone triumphs.',a:'Mundaka Upanishad 3.1.6',o:'सत्यमेव जयते',l:'sa'},
  {q:'An arrow shot by an archer may kill one man or may not; but intellect applied by a wise man can kill even those in the womb.',a:'Kautilya (Chanakya), Arthashastra, Book 10'}],
 CN:[{q:'Know the enemy and know yourself; in a hundred battles you will never be in peril.',a:'Sun Tzu, The Art of War',o:'知彼知己，百战不殆',l:'zh'},
  {q:'All warfare is based on deception.',a:'Sun Tzu, The Art of War',o:'兵者，诡道也',l:'zh'},
  {q:'To subdue the enemy without fighting is the supreme excellence.',a:'Sun Tzu, The Art of War',o:'不战而屈人之兵，善之善者也',l:'zh'},
  {q:'Swift as the wind, silent as the forest, fierce as fire, immovable as the mountain.',a:'Sun Tzu, The Art of War',o:'其疾如风，其徐如林，侵掠如火，不动如山',l:'zh'},
  {q:'In war, let your great object be victory, not lengthy campaigns.',a:'Sun Tzu, The Art of War',o:'兵贵胜，不贵久',l:'zh'},
  {q:'Political power grows out of the barrel of a gun.',a:'Mao Zedong, 1927',o:'枪杆子里面出政权',l:'zh'}],
 KP:[{q:'Your divine plans have plumbed the heavens; your subtle reckoning has spanned the earth. You have won every battle and your merit is great. Now be content, and stop.',a:'General Eulji Mundeok, poem to the Sui general Yu Zhongwen, 612',o:'神策究天文 妙算窮地理 戰勝功旣高 知足願云止',l:'zh-Hant'},
  {q:'Seeing profit, think of what is right; seeing danger, offer your life.',a:'Ahn Jung-geun, calligraphy written in prison, 1910',o:'見利思義 見危授命',l:'zh-Hant'},
  {q:'Even if the sky falls, there is a hole to rise through.',a:'Korean proverb',o:'하늘이 무너져도 솟아날 구멍이 있다',l:'ko'},
  {q:'Even a sheet of paper is lighter when two lift it together.',a:'Korean proverb',o:'백지장도 맞들면 낫다',l:'ko'}],
 KR:[{q:'Those who seek to die shall live; those who seek to live shall die.',a:'Admiral Yi Sun-sin, before the Battle of Myeongnyang, 1597',o:'必死則生 必生則死',l:'zh-Hant'},
  {q:'Your servant still has twelve warships.',a:'Admiral Yi Sun-sin, report to King Seonjo, 1597',o:'今臣戰船 尙有十二',l:'zh-Hant'},
  {q:'One man holding a narrow pass can strike fear into a thousand.',a:'Admiral Yi Sun-sin, war diary, 1597',o:'一夫當逕 足懼千夫',l:'zh-Hant'},
  {q:'The battle is at its height. Do not announce my death.',a:'Admiral Yi Sun-sin, Battle of Noryang, 1598',o:'戰方急 愼勿言我死',l:'zh-Hant'},
  {q:'To give one\'s life for one\'s country is the duty of a soldier.',a:'Ahn Jung-geun, calligraphy written in prison, 1910',o:'爲國獻身 軍人本分',l:'zh-Hant'}],
 EG:[{q:'What was taken by force can only be restored by force.',a:'Gamal Abdel Nasser, 1967',o:'ما أُخذ بالقوة لا يُسترد بغير القوة',l:'ar'},
  {q:'Goals are not won by wishing; the world is taken by struggle.',a:'Ahmed Shawqi',o:'وما نيلُ المطالبِ بالتمنّي، ولكن تؤخَذُ الدنيا غِلابا',l:'ar'},
  {q:'All creation stood watching how I alone lay the foundations of glory.',a:'Hafez Ibrahim, "Egypt Speaks of Herself"',o:'وقف الخلقُ ينظرون جميعًا كيف أبني قواعدَ المجدِ وحدي',l:'ar'},
  {q:'I have come to you with men who love death as you love life.',a:'Khalid ibn al-Walid, letter to the Persian commanders, 633',o:'جئتكم بقوم يحبون الموت كما تحبون الحياة',l:'ar'}],
 CU:[{q:'Trenches of ideas are worth more than trenches of stone.',a:'José Martí, "Our America", 1891',o:'Trincheras de ideas valen más que trincheras de piedra.',l:'es'},
  {q:'To die for the homeland is to live.',a:'Pedro Figueredo, "La Bayamesa", 1868',o:'Morir por la patria es vivir.',l:'es'},
  {q:'Whoever tries to seize Cuba will gather only the dust of her soil drenched in blood, if he does not perish in the struggle.',a:'Antonio Maceo',o:'Quien intente apropiarse de Cuba recogerá el polvo de su suelo anegado en sangre, si no perece en la lucha.',l:'es'},
  {q:'Homeland is humanity.',a:'José Martí',o:'Patria es humanidad.',l:'es'}],
 GB:[{q:'We shall defend our island, whatever the cost may be. We shall never surrender.',a:'Winston Churchill, House of Commons, 4 June 1940'},
  {q:'Never in the field of human conflict was so much owed by so many to so few.',a:'Winston Churchill, House of Commons, 20 August 1940'},
  {q:'England expects that every man will do his duty.',a:'Admiral Horatio Nelson, signal at Trafalgar, 1805'},
  {q:'Who dares wins.',a:'Motto of the Special Air Service'},
  {q:'Nothing except a battle lost can be half so melancholy as a battle won.',a:'The Duke of Wellington, after Waterloo, 1815'}],
 JP:[{q:'The fate of the Empire rests on this battle; let every man do his utmost.',a:'Admiral Tōgō Heihachirō, Tsushima, 1905',o:'皇国ノ興廃此ノ一戦ニ在リ、各員一層奮励努力セヨ',l:'ja'},
  {q:'Do nothing that is of no use.',a:'Miyamoto Musashi, The Book of Five Rings, 1645',o:'役に立たぬ事をせざる事',l:'ja'},
  {q:'Fall seven times, stand up eight.',a:'Japanese proverb',o:'七転び八起き',l:'ja'},
  {q:'After victory, tighten the strings of your helmet.',a:'Japanese proverb',o:'勝って兜の緒を締めよ',l:'ja'}],
 RV:[{q:'Do not be the slave of another, when God has made you free.',a:'Imam Ali ibn Abi Talib, Nahj al-Balagha',o:'لا تكن عبد غيرك وقد جعلك الله حرًّا',l:'ar'},
  {q:'The mountains may move, but do not you move. Lend God your skull, plant your feet in the earth.',a:'Imam Ali to his son at the Battle of the Camel, 656',o:'تزول الجبال ولا تزل، أعر الله جمجمتك، تِد في الأرض قدمك',l:'ar'},
  {q:'Humiliation is far from us!',a:'Imam Hussein ibn Ali, Karbala, 680',o:'هيهات منا الذلة',l:'ar'},
  {q:'Patience is to faith what the head is to the body.',a:'Imam Ali ibn Abi Talib, Nahj al-Balagha',o:'الصبر من الإيمان بمنزلة الرأس من الجسد',l:'ar'}],
 OB:[{q:'We have on this earth what makes life worth living.',a:'Mahmoud Darwish, "On This Earth", 1986',o:'على هذه الأرض ما يستحق الحياة',l:'ar'},
  {q:'Here we shall stay, like a wall upon your chest.',a:'Tawfiq Zayyad, "Here We Shall Stay", 1966',o:'هنا على صدوركم، باقون كالجدار',l:'ar'},
  {q:'Record! I am an Arab.',a:'Mahmoud Darwish, "Identity Card", 1964',o:'سجِّل! أنا عربي',l:'ar'},
  {q:'Fighting is prescribed for you, though you dislike it; perhaps you dislike a thing and it is good for you.',a:'Qur\'an 2:216',o:'كُتِبَ عَلَيْكُمُ الْقِتَالُ وَهُوَ كُرْهٌ لَّكُمْ ۖ وَعَسَىٰ أَن تَكْرَهُوا شَيْئًا وَهُوَ خَيْرٌ لَّكُمْ',l:'ar'}],
 _:[{q:'Let him who desires peace prepare for war.',a:'Vegetius, Epitoma rei militaris, Book III',o:'Igitur qui desiderat pacem, praeparet bellum.',l:'la'},
  {q:'Know the enemy and know yourself; in a hundred battles you will never be in peril.',a:'Sun Tzu, The Art of War'},
  {q:'Everything in war is very simple, but the simplest thing is difficult.',a:'Carl von Clausewitz, On War'}]};
function loadQuote(fac){const set=(LOAD_QUOTES[fac]&&LOAD_QUOTES[fac].length?LOAD_QUOTES[fac]:LOAD_QUOTES._);let last=-1;try{const v=JSON.parse(localStorage.getItem('ww3_lastq')||'null');if(v&&v.f===fac)last=v.i|0;}catch(e){}
  let i=Math.floor(Math.random()*set.length);if(set.length>1&&i===last)i=(i+1+Math.floor(Math.random()*(set.length-1)))%set.length;try{localStorage.setItem('ww3_lastq',JSON.stringify({f:fac,i}));}catch(e){}return set[i];}
function loadUI(){if(LOAD.el)return LOAD.el;const st=document.createElement('style');st.textContent=`
#loadOv{position:fixed;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#0a0e0c;color:var(--fg);
  padding:max(16px,env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) max(16px,env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px))}
#loadOv::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 38%,rgba(227,179,65,.09),transparent 62%),repeating-linear-gradient(135deg,rgba(255,255,255,.018) 0 2px,transparent 2px 9px);pointer-events:none}
#loadOv .lo{position:relative;width:min(560px,100%);display:flex;flex-direction:column;gap:12px}
#loadOv .lo-k{font:600 12px var(--mono);letter-spacing:.24em;text-transform:uppercase;color:var(--accent)}
#loadOv .lo-t{margin:0;font:700 clamp(28px,7vw,44px)/1 var(--display);letter-spacing:.04em;text-transform:uppercase}
#loadOv .lo-d{color:var(--dim);font-size:12px;line-height:1.45;margin-top:-4px}
#loadOv .lo-map{display:block;width:100%;aspect-ratio:384/264;height:auto;border:1px solid #3d5247;background:#141a16;box-shadow:0 0 0 1px #050807,0 10px 30px rgba(0,0,0,.55)}
#loadOv .lo-v{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}
#loadOv .lo-tm{display:flex;flex-direction:column;gap:5px;min-width:0;flex:1 1 0}
#loadOv .lo-tm:last-child .lo-f{flex-direction:row-reverse;text-align:right}
#loadOv .lo-f{display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden;padding:5px 8px;background:rgba(22,29,26,.92);border:1px solid var(--line);border-left:3px solid var(--c)}
#loadOv .lo-tm:last-child .lo-f{border-left-width:1px;border-right:3px solid var(--c)}
#loadOv .lo-f i{flex:none;display:grid;place-items:center;width:42px;height:26px;background:transparent;color:#0b0f0d;font:700 12px var(--display);font-style:normal;overflow:hidden;border-radius:2px;box-shadow:0 1px 3px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.15)}
#loadOv .lo-f i canvas{width:42px;height:26px;display:block}
#loadOv .lo-f b{display:block;font:700 17px/1.05 var(--display);letter-spacing:.03em;text-transform:uppercase;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#loadOv .lo-f small{display:block;font:500 10px var(--mono);color:var(--accent);letter-spacing:.12em}
#loadOv .lo-vs{flex:none;font:800 22px var(--display);color:var(--warn);letter-spacing:.06em}
#loadOv .lo-v.multi{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px 8px;align-items:stretch}
#loadOv .lo-v.multi .lo-vs{display:none}
#loadOv .lo-v.multi .lo-tm{flex:none;gap:4px}
#loadOv .lo-v.multi .lo-tm:last-child .lo-f{flex-direction:row;text-align:left;border-left:3px solid var(--c);border-right:1px solid var(--line)}
#loadOv .lo-bar{height:14px;border:1px solid #4a5a3a;background:#0b0f0d;padding:2px;box-sizing:border-box}
#loadOv .lo-bar i{display:block;height:100%;width:0;background:repeating-linear-gradient(90deg,var(--accent) 0 10px,transparent 10px 13px);transition:width .35s ease-out}
#loadOv .lo-s{display:flex;justify-content:space-between;gap:10px;font:500 12px var(--mono);color:var(--fg);text-transform:uppercase;letter-spacing:.08em;margin-top:-6px}
#loadOv .lo-s span:last-child{color:var(--accent);font-variant-numeric:tabular-nums}
#loadOv .lo-q{margin:4px 0 2px;padding:6px 6px 0 30px;position:relative;opacity:0}
#loadOv .lo-q.in{animation:loQ 1.1s ease-out forwards}
@keyframes loQ{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
#loadOv .lo-q::before{content:"\\201C";position:absolute;left:-2px;top:-14px;font:700 74px/1 var(--display);color:var(--accent);opacity:.35}
#loadOv .lo-qt{margin:0;font:600 clamp(19px,4.8vw,27px)/1.18 var(--display);letter-spacing:.01em;color:#f1ece0;text-wrap:balance}
#loadOv .lo-qo{margin-top:6px;font:500 clamp(14px,3.6vw,17px)/1.45 var(--display);color:#c9c2b0;unicode-bidi:plaintext}
#loadOv .lo-qo[dir=rtl]{text-align:right;font-family:'Noto Naskh Arabic','Geeza Pro','Segoe UI',Tahoma,sans-serif}
#loadOv .lo-qa{display:block;margin-top:7px;font:600 12px/1.35 var(--mono);font-style:normal;letter-spacing:.08em;font-variant:small-caps;color:var(--accent)}
#loadOv .lo-qa::before{content:"\\2014\\00a0"}
#loadOv .lo-tip{min-height:2.6em;padding:6px 10px;border:1px solid var(--line);background:rgba(22,29,26,.85);font-size:11px;line-height:1.45;color:var(--fg)}
#loadOv .lo-tip b{color:var(--accent);font:700 13px var(--display);letter-spacing:.1em;margin-right:6px}
#loadOv{overflow-y:auto;align-items:safe center}
@media (max-width:600px){#loadOv .lo{gap:9px}#loadOv .lo-map{max-height:24vh;width:auto;max-width:100%;margin-inline:auto}#loadOv .lo-f b{font-size:15px}#loadOv .lo-d{display:none}#loadOv .lo-v.multi{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-height:820px){#loadOv{padding-block:10px}#loadOv .lo{width:min(760px,100%);gap:7px}#loadOv .lo-t{font-size:clamp(22px,4.5vw,32px)}#loadOv .lo-d{font-size:11px;line-height:1.3;margin-top:-2px}#loadOv .lo-map{max-height:22vh;width:auto;max-width:100%;margin-inline:auto}#loadOv .lo-f{padding:3px 7px;gap:6px}#loadOv .lo-f i,#loadOv .lo-f i canvas{width:34px;height:21px}#loadOv .lo-f b{font-size:14px}#loadOv .lo-tm{gap:4px}#loadOv .lo-q{margin:2px 0 0;padding:2px 4px 0 24px}#loadOv .lo-q::before{font-size:48px;top:-10px}#loadOv .lo-qt{font-size:clamp(15px,2.2vw,19px);line-height:1.15}#loadOv .lo-qo{margin-top:3px;font-size:clamp(12px,1.8vw,14px);line-height:1.3}#loadOv .lo-qa{margin-top:4px;font-size:11px}#loadOv .lo-tip{min-height:0;padding:4px 8px}}
@media (max-height:640px){#loadOv .lo-map{max-height:28vh;width:auto;margin-inline:auto}#loadOv .lo{gap:8px}}`;document.head.append(st);
  const o=document.createElement('div');o.id='loadOv';o.hidden=true;o.setAttribute('role','status');o.setAttribute('aria-live','polite');
  o.innerHTML='<div class="lo"><div class="lo-k"></div><h1 class="lo-t"></h1><div class="lo-d"></div><canvas class="lo-map" width="384" height="264" aria-hidden="true"></canvas><div class="lo-v"></div><blockquote class="lo-q"><p class="lo-qt"></p><div class="lo-qo"></div><cite class="lo-qa"></cite></blockquote><div class="lo-bar"><i></i></div><div class="lo-s"><span></span><span></span></div><div class="lo-tip"><b>TIP</b><span></span></div></div>';
  document.body.append(o);LOAD.el=o;LOAD.cv=o.querySelector('.lo-map');return o;}
// draw the theatre: the real ground once it is painted, else the menu's map preview; start positions in each side's colour
function loadMap(mk,bases,cols,me,thumb){const cv=LOAD.cv;if(!cv)return;const c=cv.getContext('2d'),W=cv.width,H=cv.height;c.fillStyle='#141a16';c.fillRect(0,0,W,H);
  try{if(thumb)c.drawImage(thumb,0,0,W,H);else if(PREV[mk])c.putImageData(PREV[mk].img,0,0);}catch(e){}
  c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,0,W,H);
  (bases||[]).forEach(([x,y],i)=>{const X=x/MAPW*W,Y=y/MAPH*H,r=i===me?9:7;c.beginPath();c.arc(X,Y,r+3,0,7);c.fillStyle='rgba(8,10,9,.8)';c.fill();c.beginPath();c.arc(X,Y,r,0,7);c.fillStyle=cols[i]||'#888';c.fill();
    if(i===me){c.font='bold 11px sans-serif';c.textAlign='center';const tw=c.measureText('YOU').width+8;c.fillStyle='#e3b341';c.fillRect(X-tw/2,Y-r-19,tw,13);c.fillStyle='#111';c.textBaseline='middle';c.fillText('YOU',X,Y-r-12.5);}});}
// o: {mode, map, facs, tm, me, cols?, bases?}
function loadShow(o){const el=loadUI(),D=MAPS[o.map]||MAPS.strait;
  el.querySelector('.lo-k').textContent='World War 3 · '+({sandbox:'Test Range',single:'Skirmish vs AI',host:'Multiplayer battle',client:'Multiplayer battle'}[o.mode]||'Battle');
  el.querySelector('.lo-t').textContent=D.name;{let d=D.desc||'';el.querySelector('.lo-d').textContent=d;}
  const v=el.querySelector('.lo-v');v.innerHTML='';const tms=[];o.facs.forEach((f,i)=>{const t=o.tm&&o.tm[i]!=null?o.tm[i]:i;let g=tms.find(q=>q.t===t);if(!g)tms.push(g={t,m:[]});g.m.push(i);});
  tms.sort((a,b)=>(b.m.includes(o.me)?1:0)-(a.m.includes(o.me)?1:0));
  v.classList.toggle('multi',tms.length>2);
  tms.forEach((g,k)=>{if(k){const vs=document.createElement('div');vs.className='lo-vs';vs.textContent='VS';v.append(vs);}const col=document.createElement('div');col.className='lo-tm';
    for(const i of g.m){const f=o.facs[i],F=FACTIONS[f]||{name:f,color:'#888'},row=document.createElement('div');row.className='lo-f';row.style.setProperty('--c',(o.cols&&o.cols[i])||F.color);
      const ic=document.createElement('i');try{ic.append(esFlagEl(f,42,26));}catch(e){ic.textContent=f;}
      const tx=document.createElement('span');tx.style.minWidth='0';const b=document.createElement('b');b.textContent=F.name;const s=document.createElement('small');s.textContent=i===o.me?'YOU':o.mode==='sandbox'?'TARGETS':o.mode==='single'||o.ai&&o.ai[i]?'AI':'PLAYER';tx.append(b,s);row.append(ic,tx);try{const GT=G&&G.teams&&G.teams[i];if(GT&&GT.emb&&GT.emb!=='flag')row.append(idEmbEl(GT,20));}catch(e){}col.append(row);}
    v.append(col);});
  loadMap(o.map,o.bases||null,o.cols||[],o.me);
  {const fac=o.facs[o.me];if(el.hidden||LOAD.qf!==fac){LOAD.qf=fac;const Q=loadQuote(fac),qe=el.querySelector('.lo-q');qe.classList.remove('in');el.querySelector('.lo-qt').textContent=Q.q;
    const og=el.querySelector('.lo-qo');og.textContent=Q.o||'';og.hidden=!Q.o;og.lang=Q.l||'';og.dir=/^(ar|fa|he|ur)$/.test(Q.l||'')?'rtl':'ltr';el.querySelector('.lo-qa').textContent=(Q.at?'attributed to ':'')+Q.a;void qe.offsetWidth;qe.classList.add('in');}}
  if(el.hidden){LOAD.tipI=Math.floor(Math.random()*LOAD_TIPS.length);clearInterval(LOAD.tipT);const tip=()=>{el.querySelector('.lo-tip span').textContent=LOAD_TIPS[LOAD.tipI++%LOAD_TIPS.length];};tip();LOAD.tipT=setInterval(tip,4500);}
  el.hidden=false;window.LOADING=true;}
function loadFromG(mode){if(!G)return;const pt=G.teams.filter(T=>!T.reb&&!T.neutral);loadShow({mode,map:G.mapKey,facs:pt.map(T=>T.fac),tm:pt.map(T=>T.tm),me:ME,cols:pt.map(T=>T.color),ai:pt.map((T,i)=>!!T.ai||!!(mode==='client'&&NET.aiFlags&&NET.aiFlags[i])),bases:BASES.slice(0,G.N||pt.length)});}
function loadStep(label,p){const el=LOAD.el;if(!el)return;const s=el.querySelectorAll('.lo-s span');s[0].textContent=label;s[1].textContent=Math.round(p*100)+'%';el.querySelector('.lo-bar i').style.width=(p*100).toFixed(1)+'%';}
function loadHide(){clearInterval(LOAD.tipT);LOAD.tipT=null;if(LOAD.el)LOAD.el.hidden=true;window.LOADING=false;
  NET.ldW=performance.now();NET.stW=performance.now();
  // a battle hosted on Cloudflare waits (up to 20 s) until every player is past the loading screen ('rd' in their presence)
  // (the presence carries the player's token, so a server that gave up on a player who was silent while loading links
  // them back at once)
  if(MODE==='client'&&NET.sv&&NET.game)NET.game.presence({rd:1}).catch(()=>{});}
// wait until the browser has painted (falls back to a timer when the tab is in the background and frames stop)
function loadFrame(){return new Promise(r=>{let d=0;const go=()=>{if(!d){d=1;r();}};try{requestAnimationFrame(()=>setTimeout(go,0));}catch(e){}setTimeout(go,document.hidden?0:300);});}
const LOAD_WD=20000,LOAD_WDMAX=60000;   // a step is given up after 20 s without progress (LOAD.beat; only the shader warm-up beats) and after 60 s in any case (his RTX 2070 needed 30 s one-at-a-time)
async function afterStart(){try{if(typeof voReset==='function')voReset();}catch(_){}try{idBattleReset();idStart();}catch(e){console.warn('identity',e);}const tok=++LOAD.tok,g=G,mode=MODE==='single'?(g.sandbox?'sandbox':'single'):MODE;
  // the 3D models of the shared scenery and of the nations in this battle (only those) download while the ground is painted
  const mp=modelsFor(g.teams.filter(T=>!T.reb&&!T.neutral).map(T=>T.fac),(d,n)=>{if(tok===LOAD.tok)loadStep('Loading 3D models… '+d+' of '+n,.08+.3*d/n);});
  mp.then(r=>setTimeout(()=>{if(G!==g||typeof pushLog!=='function')return;if(!MODELS.ready)pushLog('Detailed 3D models could not load on this device ('+(MODELS.err||'unknown')+'). Showing simple shapes.','bad');
    else if(r.bad.length)pushLog(r.bad.length+' of '+r.n+' 3D models did not load ('+r.bad.join(', ')+'). Those units show simpler shapes.','bad');},500));
  initAudio();loadFromG(mode);g.paused=true;
  const live=()=>tok===LOAD.tok&&G===g;let tc=null;
  // [label, progress, work, is3dStart]; the battle clock stays held through every step
  // (the painted ground is held back from G.terrain until the end: the view draws nothing while G.terrain is unset)
  const steps=[['Generating terrain…',.08,()=>{paintTerrainNow();tc=g.terrain;g.terrain=null;const pt=g.teams.filter(T=>!T.reb&&!T.neutral);loadMap(g.mapKey,BASES.slice(0,pt.length),pt.map(T=>T.color),ME,g.thumb);
      // bake the tactical map's ground now, while the GPU is idle: baked on the first battle frame it has to read pixels
      // back after all the 3D work queued ahead of it, which froze that frame for seconds on phones and slow PCs
      try{if(G===g&&g.thumb&&!g.mmBase)g.mmBase=mmBase();}catch(e){}}],
    ['Loading 3D models…',.38,()=>mp],
    ['Building the battlefield…',.42,()=>{if(!R3)initGfx();else resetScene();},1],
    ['Building the battlefield…',.52,()=>{buildWorld(tc||g.terrain);if(typeof ofInit==='function')ofInit();resize();cam.yaw=0;cam.tyaw=0;/* every battle starts north-up */const [bx,by]=BASES[ME];{const fa=Math.atan2(MAPH/2-by,MAPW/2-bx);centerOn(bx+Math.cos(fa)*200,by+Math.sin(fa)*160);}cam.dist=300;cam.td=300;}],
    ['Preparing graphics…',.78,()=>{try{if(typeof sfxEnsure==='function')sfxEnsure();}catch(e){}/* the battle's sound echo (seconds of noise built in JS) and the effects clip start loading now, not on the first explosion */LOAD.wstop=0;LOAD.wt=[performance.now(),0];LOAD.warm=null;
      // chunked on every device: a few models per frame, progress on the loading screen; the watchdog below starts the battle even if it is unfinished
      // (what is left then goes through the same queue in the background)
      if(typeof warmShadersChunked!=='function')return;const r=warmShadersChunked((d,n)=>{if(live())loadStep('Preparing graphics… '+d+' of '+n,.78+.11*d/n);},()=>!live(),()=>!!LOAD.wstop);
      return r.then(()=>{LOAD.wt[1]=performance.now();});}],
    ['Deploying forces…',.9,()=>{buildPanels();}],
    // the first battle frame creates every unit, building and the fog of war on the GPU, by far the slowest frame
    // of the battle: pre-build all starting entities in small chunks under the loading screen, then draw frame 1
    ['Deploying forces…',.97,async()=>{try{qualReset();try{applyQual();}catch(e){}try{updateUI();}catch(e){}
      let t0=performance.now();
      for(let i=0;i<g.ents.length;i++){const e=g.ents[i];if(!e||e.dead||OBJ.has(e.id))continue;
        if(i>0&&performance.now()-t0>18){LOAD.beat=performance.now();await loadFrame();if(!live())return;t0=performance.now();}
        try{const o=makeObj(e);if(o){o.userData.tm=e.team;o.userData.ofac=e.ofac||'';if(!e.isB)boneTake(o);if(!e.isB&&!o.userData.model)o.userData.bg=MODELS.gen|0;OBJ.set(e.id,o);syncEnt(e,o,0,0,true);}}catch(err){if(!e._drawErr){e._drawErr=1;console.warn('draw skipped',e.kind,err);}}}
      g._syncInit=true;g.terrain=tc;renderFrame(1/60);}finally{g.terrain=null;}
      LOAD.beat=performance.now();await new Promise(r=>{let d=0;const go=()=>{if(!d){d=1;r();}};try{requestAnimationFrame(()=>setTimeout(go,0));}catch(e){}setTimeout(go,document.hidden?0:10000);});}]];
  const T0=performance.now(),TL=LOAD.times=[];
  // every step has a watchdog: a step still not done after LOAD_WD ms (a download or a phone's shader compile that never
  // finishes) is logged and the loading moves on, so the loading screen can never hang for ever
  for(const [label,p,fn,gl] of steps){loadStep(label,p);await loadFrame();if(!live()){if(tok===LOAD.tok)loadHide();return;}g.paused=true;const t1=performance.now();
    try{const r=fn();if(r&&r.then){let wt=null;const to=await Promise.race([r.then(()=>0,e=>{throw e;}),new Promise(z=>{LOAD.beat=t1;const chk=()=>{const n=performance.now();if(n-LOAD.beat>LOAD_WD||n-t1>LOAD_WDMAX)z(1);else wt=setTimeout(chk,250);};wt=setTimeout(chk,250);})]);clearTimeout(wt);
        if(to){LOAD.wstop=1;console.warn('loading watchdog: "'+label.replace('…','')+'" still not done after '+Math.round((performance.now()-t1)/1000)+' s, moving on');}}
      TL.push([label,Math.round(performance.now()-t1)]);}catch(err){if(!gl){console.error(err);continue;}
      console.error('3D graphics failed to start',err);R3=null;loadHide();$('mpstatus').textContent='';$('menu').hidden=false;$('games').innerHTML='<div class="empty">This browser could not start 3D graphics (WebGL). Try another browser or turn on hardware acceleration.</div>';G=null;return;}}
  g.terrain=tc;loadStep('Ready',1);$('menu').hidden=true;$('end').hidden=true;
  TL.push(['total',Math.round(performance.now()-T0)]);console.log('battle start: '+TL.map(([a,b])=>a.replace('…','')+' '+b+' ms').join(', '));
  // multiplayer client: its battle clock stood still under the loading screen while the host's kept running; catch up
  // to the host's latest snapshot time so this player isn't permanently behind (host snapshots arrived meanwhile)
  if(MODE==='client'&&(NET.lastSnapT||0)>g.t)g.t=NET.lastSnapT;
  g.paused=!!g.ldHold;last=performance.now();g.acc=(!g.ldHold&&MODE!=='client')?1/60:0;{const _rk=QUAL.rk;qualReset();QUAL.rk=_rk;}try{applyQual();}catch(e){}loadHide();
  if(!g.ldHold&&!(typeof RP!=='undefined'&&RP.on)&&!(typeof NET!=='undefined'&&NET.spec)&&typeof startCamIntro==='function')startCamIntro(cam.x,cam.y);
  if(!g.ldHold)pushLog(`${g.teams[ME].F.name} forces deployed. Select your Construction Vehicle, then build a Barracks, then send infantry or vehicles to capture oil derricks.`,'g');
  // music and this nation's voice lines start once the battlefield is up, staggered so frame 1 never sees a decodeAudioData storm
  const aStep=(ms,fn)=>setTimeout(()=>{if(G!==g)return;try{fn();}catch(e){}},ms);
  aStep(200,()=>{startMusic(g.teams[ME].fac);voLoad(g.teams[ME].fac);});
  aStep(450,()=>{vohLoad(g.teams[ME].fac);voRLoad(g.teams[ME].fac);});
  aStep(700,()=>{if(typeof vosLoad==='function')vosLoad(g.teams[ME].fac);});
  aStep(950,()=>{if(typeof annWarm==='function')annWarm();});
  /* the engine loops (tank, truck, heli, jet) are fetched and decoded staggered at zero volume, not all on frame 1 or when the first tank or aircraft shows up */
  {const ks=['wind','rumble','tank','truck','heli','jet'];let wt=0,ki=0;const warm=()=>{if(G!==g||++wt>48)return;try{if(!sfxEnsure()||SFX.st!=='ok'){setTimeout(warm,400);return;}
    if(ki<ks.length){const k=ks[ki++];envLoop(k,.01);setTimeout(warm,180);return;}
    if(typeof annWarm==='function')annWarm();}catch(_){}};setTimeout(warm,320);}}
function startSingle(){MODE='single';ME=0;if(typeof NET!=='undefined')NET.aiFlags=null;const facs=rollAis();if(new Set(setup.tm).size<2)setup.tm=facs.map((_,i)=>i);TERR_DEFER=true;try{newGame({battle:1,w:setup.w|0,seed:setup.seed||((Math.random()*1e9)|0),facs,ai:facs.map((_,i)=>i>0),map:setup.map,tm:setup.tm.slice(),bs:setup.bs,slot:setup.slot==null?-1:setup.slot,st:skSt(facs.length),pc:pcClean(skPc(facs.length),facs.length)});G.teams.forEach((T,i)=>{if(T.ai){const di=(setup.aiD&&Number.isInteger(setup.aiD[i]))?setup.aiD[i]:(setup.d|0);T.ai=mkAI(Math.max(0,Math.min(3,di))+10*persCode((setup.pers||[])[i]));}});}finally{TERR_DEFER=false;}afterStart();}
// Test Range: you against a passive target enemy on a 2-player map, with unlimited money and everything unlocked
/* Test range (Abdullah 2026-11-13 19:59 "Why can't I choose nations in test range"): the nations come from the Test range window (src/14-menu.js, screen t-range); the old auto-pick is gone. */
const TR_KEY='ww3_testrange';
function trBmap(k){return MAPS[k]&&(MAPS[k].bm||(typeof BM_KEYS!=='undefined'&&BM_KEYS.includes(k)))&&MAPS[k].min<=2&&MAPS[k].max>=2?k:   /* every map the Test range list offers is accepted (13 of 18 picks fell back to the first map; Abdullah 2026-11-14 21:07) */(typeof BM_KEYS!=='undefined'?BM_KEYS.find(m=>MAPS[m]&&MAPS[m].min<=2&&MAPS[m].max>=2):null)||k;}   /* the Test range plays on Battle maps only */
function trLoad(){let o=null;try{o=JSON.parse(localStorage.getItem(TR_KEY)||'null');}catch(e){}o=o||{};return {p:FACTIONS[o.p]?o.p:setup.p,a:FACTIONS[o.a]?o.a:(FACTIONS[setup.a]?setup.a:'US'),map:trBmap(MAPS[o.map]?o.map:setup.map)};}
function trSave(c){try{localStorage.setItem(TR_KEY,JSON.stringify(c));}catch(e){}}
function startSandbox(c){c=c&&c.p?c:trLoad();setup.p=c.p;setup.a=c.a;if(MAPS[c.map])setup.map=trBmap(c.map);trSave({p:setup.p,a:setup.a,map:setup.map});
  if(G&&!G.over&&G.sandbox){G.over=true;G.paused=false;}
  const facs=[setup.p,setup.a];
  MODE='single';ME=0;
  TERR_DEFER=true;try{newGame({seed:setup.seed||((Math.random()*1e9)|0),facs,ai:[false,false],map:setup.map,w:setup.w|0,tm:[0,1],bs:1,slot:setup.slot==null?-1:setup.slot,sandbox:true});}finally{TERR_DEFER=false;}afterStart();}
function startMP(mode,seed,facs,slot,map,tm,aiD,st,ids,rl,bm,pc){IDS_PEND=Array.isArray(ids)&&ids.length===facs.length?ids:null;NET.lastSnapT=0;NET.sc={};NET.kf={};NET.kt={};NET.cseq={};NET.cseqSlot=[];NET.ckAk=null;NET.ckOut=null;NET.sbSlot=null;NET.iaDev=0;NET.tgC=null;NET.tgS=null;NET.ver=null;NET.sk=null;NET.gq=[];NET.civQ=[];NET.snapTo=[];NET.ia=0;NET.rxW=0;NET.prevT=0;NET.lastSeq=0;NET.srvT=0;NET.interpD=.125;NET.dropCnt=0;NET.oooDropCnt=0;NET._vpLast=null;NET._vpT=0;NET._fxFrameN=0;NET._culled=null;NET.snapT=0;NET.evT=.05;NET.teamT=.125;NET.ckT=4.03;MODE=mode;ME=slot|0;const isAI=i=>mode==='host'&&Array.isArray(aiD)&&aiD[i]!=null;TERR_DEFER=true;try{newGame(Object.assign({seed,facs,ai:facs.map((_,i)=>isAI(i)),map,tm,w:setup.w|0,real:rl?1:0,battle:bm?1:0},st?{st}:{},pc?{pc}:{}));}finally{TERR_DEFER=false;}if(mode==='host')G.teams.forEach((T,i)=>{if(!T.reb&&isAI(i))T.ai=mkAI(aiD[i]);});afterStart();$('mpstatus').textContent='';}

/* ---------- menu ---------- */
function facCards(){const el=$('pickP');if(!el)return;const fk=FKEYS.join(','),flReady=!!esFlag(FKEYS[0]);
  if(el.dataset.fk===fk&&el.children.length===FKEYS.length){
    if(el.dataset.fl!=='1'&&flReady){for(const x of el.children){const ins=x.querySelector('.ins');if(ins){ins.textContent='';ins.style.background='';ins.append(esFlagEl(x.dataset.k,42,26));}}el.dataset.fl='1';}
    for(const x of el.children)x.classList.toggle('on',x.dataset.k===setup.p);return;}
  el.dataset.fk=fk;el.dataset.fl=flReady?'1':'0';el.innerHTML='';for(const k of FKEYS){const F=FACTIONS[k],b=document.createElement('button');b.className='fac'+(setup.p===k?' on':'');b.dataset.k=k;
    const sp=`Special: ${stats(k,F.special).name}`;b.innerHTML=`<span class="ins"></span><span><div class="nm"></div><div class="dc"></div><div class="full"></div><div class="sp"></div><div class="sw"></div></span>`;
    b.querySelector('.nm').textContent=F.name;{const ins=b.querySelector('.ins');try{ins.append(esFlagEl(k,42,26));}catch(e){ins.style.background=F.color;ins.textContent=k;}}b.querySelector('.dc').textContent=F.docShort||F.doctrine;b.querySelector('.full').textContent=F.doctrine;b.querySelector('.sp').textContent=sp+' · '+upgName(k,F.fup);b.querySelector('.sw').textContent='Strike: '+F.sup.name;b.onclick=()=>{setup.p=k;{const hm=mapBattleMode()?null:MAP_KEYS.find(m=>(MAPS[m].home||[]).includes(k));if(hm&&$('mapSel')&&setup.map!==hm){$('mapSel').value=hm;$('mapSel').onchange();}}for(const x of el.children)x.classList.toggle('on',x.dataset.k===k);renderTeams();if(NET.code&&NET.code!=='join'&&NET.room)NET.room.presence({g:{c:NET.code,f:k,s:'open'}}).catch(()=>{});};el.append(b);}}
const PREV={};
/* ---------- start positions (Abdullah 2026-10-30: "select where AI will be based on the map") ----------
   The skirmish setup and the multiplayer lobby both show the map with its numbered start spots. Every side (you, each
   AI, each friend) has a Start menu (Random or a spot number), and tapping a spot hands it to the next side in turn
   (You, AI 1, AI 2 ... then free again). Two sides never share a spot; sides left on Random are placed by slotOrder
   (02-map) exactly as the battle will place them, so the preview shows where everyone really starts. */
// the start spots of a battle of n sides on map mk, as a key: picks made for one set of spots are dropped when it changes
function spotsKey(mk,n){return mk+':'+startSpots(mk,n).map(p=>p.join(',')).join(';');}
// sides: [{lab, col}] in battle order; st: a spot per side (-1 = Random). Picked spots: solid ring and a label in the
// side's team colour; spots Random will fill: dashed ring, grey label; unused spots: dim.
function spotsDraw(cv,mk,sides,st){const c=cv.getContext('2d'),W=cv.width,H=cv.height;let P=PREV[mk];
  if((!P||P.img.width!==W||P.img.height!==H)&&MAPS[mk]&&!cv._spGen){cv._spGen=1;try{mapPreview(mk,cv,true);}catch(_){}finally{cv._spGen=0;}P=PREV[mk];}
  if(P&&P.img.width===W&&P.img.height===H)c.putImageData(P.img,0,0);
  else if(P){const oc=document.createElement('canvas');oc.width=P.img.width;oc.height=P.img.height;oc.getContext('2d').putImageData(P.img,0,0);c.drawImage(oc,0,0,W,H);}
  else{c.fillStyle='#1d2420';c.fillRect(0,0,W,H);}
  const n=sides.length,used=slotOrder(MAPS[mk]||MAPS.strait,n,st).slice(0,n);/* a lobby of one: slotOrder always places two */c.textAlign='center';c.textBaseline='middle';
  startSpots(mk,n).forEach(([fx,fy],i)=>{const X=fx*W,Y=fy*H,u=used.indexOf(i),pk=u>=0&&st[u]===i,r=pk?12:10;
    c.globalAlpha=u<0?.55:1;c.fillStyle='rgba(8,10,9,.82)';c.beginPath();c.arc(X,Y,r,0,7);c.fill();c.lineWidth=pk?3:2;c.strokeStyle=u<0?'rgba(220,220,220,.5)':sides[u].col;
    if(u>=0&&!pk)c.setLineDash([3,2.5]);c.stroke();c.setLineDash([]);c.font='bold 12px sans-serif';c.fillStyle='#f2f2f2';c.fillText(i+1,X,Y+.5);
    if(u>=0){const lab=sides[u].lab;c.font='bold 10px sans-serif';const tw=c.measureText(lab).width+8,lx=Math.max(tw/2,Math.min(W-tw/2,X)),ly=Y-r-9<7?Y+r+9:Y-r-9;
      c.fillStyle=pk?sides[u].col:'rgba(8,10,9,.78)';c.fillRect(lx-tw/2,ly-6,tw,12);c.fillStyle=pk?'#101010':'#c9cfcb';c.fillText(lab,lx,ly+.5);}
    c.globalAlpha=1;});}
// the spot a click/tap on the preview landed on (finger-sized: within 22 px or 9% of its width), or -1
function spotsHit(cv,e,mk,n){const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=-1,bd=1e9;startSpots(mk,n).forEach(([fx,fy],i)=>{const d=Math.hypot(fx*r.width-x,fy*r.height-y);if(d<bd){bd=d;best=i;}});return bd<Math.max(22,r.width*.09)?best:-1;}
// tapping spot k: it goes to the side after the one holding it (a side that moves here leaves its old spot), after the last side it is free
function spotsCycle(st,k){const o=st.slice(),cur=o.indexOf(k);if(cur>=0)o[cur]=-1;if(cur+1<o.length)o[cur+1]=k;return o;}
// a side's Start menu: picking a spot another side holds swaps the two (get: the picks as they are now, since the lobby
// may have been redrawn from the server's copy since this menu was made)
function spotsPick(st,i,k){const o=st.slice(),j=k>=0?o.indexOf(k):-1;if(j>=0&&j!==i)o[j]=o[i];o[i]=k;return o;}
function spotsSel(i,mk,sides,st,set,get){const s=document.createElement('select');s.className='stsel';s.setAttribute('aria-label','Start position for '+sides[i].lab);
  const add=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);};add(-1,'Random');
  startSpots(mk,sides.length).forEach((_,k)=>{const j=st.indexOf(k);add(k,'Start '+(k+1)+(j>=0&&j!==i?' · '+sides[j].lab:''));});s.value=st[i]>=0?st[i]:-1;s.onchange=()=>set(spotsPick(get?get():st,i,+s.value));return s;}
function spotsNote(st,sides){const k=st.filter(v=>v>=0).length;return (k?`${k} of ${sides.length} start spots picked; the rest are Random (dashed). `:'Start spots: all Random (dashed). ')+'Tap a numbered spot on the map to claim it; tap again to pass it to the next player or AI.';}
{const st=document.createElement('style');st.id='spotsCss';st.textContent=`
.trow.sp{grid-template-columns:minmax(0,1fr) 104px 104px}
.trow .stsel{background:var(--panel2);color:var(--fg);border:1px solid var(--line);padding:4px;font:inherit;width:100%}
.seat .sel2{display:flex;flex-direction:column;gap:4px;min-width:0}.seat .sel2 select{width:100%;min-width:0}
.spcv{display:block;width:100%;max-width:384px;height:auto;aspect-ratio:32/22;border:1px solid var(--line);cursor:pointer;touch-action:manipulation;margin-top:6px}
.spnote{color:var(--dim);font-size:12px;margin:4px 0 2px;max-width:640px}
@media (max-width:560px){.trow.sp{grid-template-columns:minmax(0,1fr) 88px 92px;gap:5px}.trow .stsel,.trow select{font-size:12px;padding:3px}}
@media (pointer:coarse){.trow .stsel{min-height:38px}}`;document.head.append(st);}
// Skirmish: you are side 0, the main opponent side 1, the other AIs 2+ (rollAis). Your own spot stays in setup.slot (as
// before); setup.st holds a spot per side; setup.stK the set of spots they were picked on.
function skSides(){const f=rollAis();return f.map((_,i)=>({lab:i?'AI '+i:'You',col:TEAM_COL[(setup.tm[i]|0)%8]}));}
function skSt(n){if(setup.stK&&setup.stK!==spotsKey(setup.map,n)){setup.slot=-1;setup.st=[];setup.stK=null;}const o=[];for(let i=0;i<n;i++){const v=i?(setup.st||[])[i]:setup.slot;o.push(Number.isInteger(v)&&v>=0&&!o.includes(v)?v:-1);}return o;}
function skSet(st){setup.slot=st[0];setup.st=st.slice();setup.stK=spotsKey(setup.map,st.length);renderTeams();}
function prevMarks(){try{condUI();}catch(e){}const cv=$('mapCv'),k=setup.map;if(!cv||!PREV[k])return;const sides=skSides(),st=skSt(sides.length);spotsDraw(cv,k,sides,st);const note=$('slotNote');if(note)note.textContent=spotsNote(st,sides);}
/* the Conquest setup box's map preview (a full map generation, ~0.6 s) is drawn a few seconds after page load, never during a battle (orch/loadF) */
function mapPrevWhenSeen(cv,fn){cv._pv=fn;if(cv._pt)return;const t=()=>{cv._pt=0;if(typeof G!=='undefined'&&G&&!G.over){cv._pt=setTimeout(t,2000);return;}const f=cv._pv;cv._pv=null;if(f)f();};cv._pt=setTimeout(t,Math.max(20,4500-performance.now()));}
function mapPreview(k,cv,noMarks){const c=cv.getContext('2d'),W=cv.width,H=cv.height;const old=srand;const M=(()=>{const keepB=BASES,keepS=BASE_SLOTS;setBases(MAPS[k].max,k);NO_TOWNS=!!MAPS[k].bm;const m=mkMap(4242,k);NO_TOWNS=false;const sl=BASES.slice();BASES=keepB;BASE_SLOTS=keepS;return{m,sl};})();srand=old;
  const id=c.createImageData(W,H),tp=M.m.gmTopo,bio=tp&&tp.bio,sn=M.m.theme==='snow',wp=(typeof GM_WATER_PAL!=='undefined'&&tp&&GM_WATER_PAL[tp.water])||null;
  const isGr=!sn&&(M.m.theme==='green'||M.m.theme==='temperate'||bio==='euro_green'||bio==='levant_karst'||bio==='marsh_wetland'||bio==='east_asia');
  const hBuf=new Float32Array(W*H),eBuf=new Float32Array(W*H),mBuf=new Float32Array(W*H);
  let wa=0,mo=0;
  for(let j=0;j<H;j++){const wy=(j+.5)/H*MAPH,row=j*W;for(let i=0;i<W;i++){const wx=(i+.5)/W*MAPW,e=M.m.edge(wx,wy),mt=M.m.mtn(wx,wy);eBuf[row+i]=e;mBuf[row+i]=mt;if(e>0){wa++;hBuf[row+i]=-4;continue;}if(mt>0)mo++;const ed=-e,far=Math.max(0,Math.min(1,(ed-90)/260));let h=tp&&typeof gmTopoHeight==='function'?gmTopoHeight(M.m,wx,wy,ed,far,1,0):6;if(mt>-110){const kk=Math.max(0,Math.min(1,(mt+110)/145)),sk=kk*kk*(3-2*kk),ms=typeof gmMtnScale==='function'?gmMtnScale(tp):1;h+=(sk*(64+.68*Math.min(Math.max(mt,0),240)))*ms;}hBuf[row+i]=h;}}
  const spX=2*MAPW/W,spY=2*MAPH/H,lx=-0.58,ly=-0.58,lz=0.57;
  for(let j=0;j<H;j++){const row=j*W,jm=j>0?j-1:0,jp=j+1<H?j+1:H-1;for(let i=0;i<W;i++){const im=i>0?i-1:0,ip=i+1<W?i+1:W-1,e=eBuf[row+i],mt=mBuf[row+i],h=hBuf[row+i],q=(row+i)*4;let r,g,b;
    if(e>0){const wc=wp?(e>75?wp.w2:e>25?wp.w1:wp.w0):(sn?[150,180,196]:[44,92,102]);r=wc[0];g=wc[1];b=wc[2];}
    else if(mt>0){const cap=sn?20:bio==='alpine_granite'?56:75;if(mt>cap){r=234;g=238;b=244;}else if(sn){r=148;g=156;b=168;}else if(bio==='golan_basalt'){r=68;g=64;b=60;}else if(bio==='red_canyon'){r=146;g=92;b=66;}else if(bio==='levant_karst'){r=132;g=128;b=116;}else{r=112;g=102;b=90;}}
    else if(e>-30){const sc=wp?wp.s1:(sn?[220,226,234]:isGr?[150,160,104]:[201,174,124]);r=sc[0];g=sc[1];b=sc[2];}
    else{if(sn){r=206;g=214;b=224;}else if((bio==='riparian_desert'||bio==='marsh_wetland')&&M.m.hasWater&&-e<190){r=84;g=116;b=66;}else if(bio==='levant_karst'){r=116;g=126;b=84;}else if(bio==='red_canyon'){r=174;g=126;b=92;}else if(bio==='golan_basalt'){r=108;g=102;b=90;}else if(isGr){r=104;g=132;b=80;}else{r=176;g=146;b=104;}}
    if(e<=0){const dhx=(hBuf[row+ip]-hBuf[row+im])/spX,dhy=(hBuf[jp*W+i]-hBuf[jm*W+i])/spY,il=1/Math.hypot(dhx,dhy,0.45),sh=((-dhx*il)*lx+(-dhy*il)*ly+(0.45*il)*lz-0.57)*1.4;const mul=Math.max(0.68,Math.min(1.26,1+sh*0.85));r*=mul;g*=mul;b*=mul;
      if(h>4&&mt<=0){const m14=Math.abs(((h+7)%14)-7);if(m14<0.55){r*=0.84;g*=0.84;b*=0.82;}}}
    id.data[q]=r<0?0:r>255?255:r;id.data[q+1]=g<0?0:g>255?255:g;id.data[q+2]=b<0?0:b>255?255:b;id.data[q+3]=255;}}
  c.putImageData(id,0,0);
  c.fillStyle='#8a7b63';for(const b of M.m.bridges){c.save();c.translate(b.x/MAPW*W,b.y/MAPH*H);c.rotate(Math.atan2(b.n[1]*H/MAPH,b.n[0]*W/MAPW));c.fillRect(-b.h/MAPW*W,-1,b.h*2/MAPW*W,2);c.restore();}
  {const X=x=>x/MAPW*W,Y=y=>y/MAPH*H,RN=M.m.roadNet||[],SS=M.m.settlements||[];
    c.save();c.lineCap='round';c.lineJoin='round';
    const pathR=pts=>{c.beginPath();c.moveTo(X(pts[0][0]),Y(pts[0][1]));for(let i=1;i<pts.length;i++)c.lineTo(X(pts[i][0]),Y(pts[i][1]));};
    for(const tier of [1,2,3])for(const r of RN){if(r.tier!==tier||!r.pts||r.pts.length<2)continue;
      if(tier===3){pathR(r.pts);c.strokeStyle='rgba(40,34,26,.65)';c.lineWidth=2.6;c.stroke();pathR(r.pts);c.strokeStyle='#f2c66d';c.lineWidth=1.4;c.stroke();}
      else if(tier===2){pathR(r.pts);c.strokeStyle='rgba(48,44,38,.45)';c.lineWidth=1.6;c.stroke();pathR(r.pts);c.strokeStyle='#e8e4da';c.lineWidth=.9;c.stroke();}
      else{pathR(r.pts);c.strokeStyle='rgba(220,214,198,.48)';c.lineWidth=.65;c.stroke();}}
    for(const mp of (M.m.microPlaces||[])){c.fillStyle='rgba(236,232,218,.52)';c.beginPath();c.arc(X(mp.x),Y(mp.y),.85,0,6.283);c.fill();}
    for(const s of SS){const sr=Math.max(2,(s.r||70)/MAPW*W),scx=X(s.x),scy=Y(s.y);
      c.fillStyle=s.tier==='city'?'rgba(232,196,110,.32)':s.tier==='suburb'?'rgba(148,196,232,.26)':'rgba(180,180,170,.22)';
      c.beginPath();c.arc(scx,scy,sr,0,6.283);c.fill();
      if(s.tier==='city'&&sr>=4){
        c.strokeStyle='rgba(20,24,26,.42)';c.lineWidth=.7;
        c.beginPath();c.moveTo(scx-sr*.78,scy);c.lineTo(scx+sr*.78,scy);c.moveTo(scx,scy-sr*.78);c.lineTo(scx,scy+sr*.78);
        c.moveTo(scx-sr*.5,scy-sr*.45);c.lineTo(scx+sr*.5,scy-sr*.45);c.moveTo(scx-sr*.5,scy+sr*.45);c.lineTo(scx+sr*.5,scy+sr*.45);
        c.stroke();
      }
      c.fillStyle=s.tier==='city'?'#ffd460':s.tier==='suburb'?'#7ec8ff':s.tier==='town'?'#6ae6a4':'#d8b88a';
      c.strokeStyle='#16181a';c.lineWidth=.7;
      const dr=s.tier==='city'?2.8:s.tier==='suburb'?2.1:s.tier==='town'?1.8:1.3;
      c.beginPath();c.arc(scx,scy,dr,0,6.283);c.fill();c.stroke();}
    if(W>=260&&SS.length){
      const boxes=[];
      const okBox=(x0,y0,x1,y1)=>{for(let bi=0;bi<boxes.length;bi++){const b=boxes[bi];if(x0<b[2]&&x1>b[0]&&y0<b[3]&&y1>b[1])return false;}return true;};
      const order=SS.slice().sort((a,b)=>{
        const pa=a.name==='Arab Salim'?0:a.tier==='city'?1:a.tier==='suburb'?2:a.tier==='town'?3:4;
        const pb=b.name==='Arab Salim'?0:b.tier==='city'?1:b.tier==='suburb'?2:b.tier==='town'?3:4;
        return pa-pb;
      });
      c.font='700 8px system-ui,sans-serif';c.textAlign='center';c.textBaseline='bottom';c.lineWidth=2.2;c.strokeStyle='rgba(10,14,16,.88)';
      let drawn=0;
      for(let i=0;i<order.length&&drawn<6;i++){
        const s=order[i],px=X(s.x),py=Y(s.y)-4,tw=c.measureText(s.name).width;
        const x0=Math.max(2,Math.min(W-tw-2,px-tw/2))-2,y0=py-9,x1=x0+tw+4,y1=py+2;
        if(y0<2||!okBox(x0,y0,x1,y1))continue;
        const tx=x0+tw/2+2;
        c.strokeText(s.name,tx,py);c.fillStyle=s.name==='Arab Salim'?'#ffe89c':'#f4f7f2';c.fillText(s.name,tx,py);
        boxes.push([x0,y0,x1,y1]);drawn++;
      }
      const HS=M.m.hwyShields||[];
      if(HS.length){
        const st=(M.m.gmMeta&&M.m.gmMeta.style)||'mideast';
        c.font='700 7px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
        let shN=0;
        for(let i=0;i<HS.length&&shN<3;i++){
          const sh=HS[i],px=X(sh.x),py=Y(sh.y),pw=Math.max(18,Math.ceil(c.measureText(sh.code).width)+7),ph=10;
          const x0=px-pw/2,y0=py-ph/2,x1=x0+pw,y1=y0+ph;
          if(x0<2||y0<2||x1>W-2||y1>H-18||!okBox(x0,y0,x1,y1))continue;
          const isEuY=st==='europe'&&/^B\d/i.test(sh.code);
          c.fillStyle=st==='america'?'#1c4c8c':(st==='europe'&&!isEuY)?'#1a5496':isEuY?'#e4be36':(st==='russia'||st==='gulfcity')?'#1a548e':'#1b6e3c';
          c.fillRect(x0,y0,pw,ph);
          if(st==='america'){c.fillStyle='#b82c2c';c.fillRect(x0,y0,pw,2.5);}
          c.strokeStyle=isEuY?'#181c20':'#eaf6ee';c.lineWidth=.65;c.strokeRect(x0,y0,pw,ph);
          c.fillStyle=isEuY?'#181c20':'#ffffff';c.fillText(sh.code,px,py+.4);
          boxes.push([x0-2,y0-2,x1+2,y1+2]);shN++;
        }
      }
    }
    if(W>=240&&tp){
      const kmW=tp.km||40,scKm=kmW>=60?20:kmW>=30?10:5,barW=Math.max(26,Math.min(72,Math.round((scKm/kmW)*W)));
      const txt=scKm+' km',y0=H-10;
      c.font='700 8.5px system-ui,sans-serif';const tw=c.measureText(txt).width,bx=W-barW-tw-14;
      c.fillStyle='rgba(8,12,14,.74)';c.fillRect(bx-4,H-18,barW+tw+14,14);
      c.strokeStyle='#eef4f0';c.lineWidth=1.2;c.beginPath();c.moveTo(bx,y0-3);c.lineTo(bx,y0);c.lineTo(bx+barW,y0);c.lineTo(bx+barW,y0-3);c.stroke();
      c.textAlign='left';c.textBaseline='middle';c.fillStyle='#ffe89c';c.fillText(txt,bx+barW+4,H-11);
    }
    c.restore();}
  if(MAPS[k].bm){/* a Battle map's picture also shows what the map is about: supply sources (green), oil derricks (black), start spots (red) */
    const X=x=>x/MAPW*W,Y=y=>y/MAPH*H,u=Math.max(1.5,W/130);c.fillStyle='rgba(60,48,40,.8)';for(const b of M.m.cityBlds||[]){const w=Math.max(1,(b.w||30)/MAPW*W),h=Math.max(1,(b.d||30)/MAPH*H);c.fillRect(X(b.x)-w/2,Y(b.y)-h/2,w,h);}
    for(const f of M.m.fields){c.fillStyle='#2fae4a';c.fillRect(X(f.x)-u,Y(f.y)-u,u*2,u*2);c.strokeStyle='#fff';c.lineWidth=Math.max(.6,u/3);c.strokeRect(X(f.x)-u,Y(f.y)-u,u*2,u*2);}
    for(const o of M.m.oil){c.beginPath();c.moveTo(X(o.x),Y(o.y)-u*1.5);c.lineTo(X(o.x)-u*1.3,Y(o.y)+u);c.lineTo(X(o.x)+u*1.3,Y(o.y)+u);c.closePath();c.fillStyle='#151515';c.fill();c.strokeStyle='#ffd23c';c.lineWidth=Math.max(.6,u/3);c.stroke();}
    for(const [x,y] of M.sl){c.beginPath();c.arc(X(x),Y(y),u*1.7,0,6.283);c.fillStyle='#c62828';c.fill();c.strokeStyle='#fff';c.lineWidth=Math.max(.8,u/2.5);c.stroke();}}
  if(!PREV[k]||W>=PREV[k].img.width)PREV[k]={img:c.getImageData(0,0,W,H),sl:M.sl};if(!noMarks)prevMarks();
  const n=W*H;
  return{water:wa/n,mtn:mo/n,bridges:M.m.bridges.length};}
function syncAiN(){const mx=(MAPS[setup.map]||MAPS.strait).max-1;if($('aiN'))$('aiN').querySelectorAll('button').forEach(b=>{b.disabled=+b.dataset.n>mx;});if(setup.n>mx){setup.n=mx;if($('aiN'))$('aiN').querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.n===setup.n));if($('start'))$('start').textContent=setup.n>1?`Deploy vs ${setup.n} AI`:'Deploy vs AI';}}
/* ---- Battlefield picker window ---- */
const MP_REG={'Middle East':'TR IL SA AE IR IQ SY JO RS DW RV OB BI KD EG OM AZ','Europe':'UA RU FR DE PL GB IT GR ES SE EU','Asia':'CN KP KR JP IN PK TW VN PH ID TH KZ AF AU','Africa':'DZ MA NG ZA ET LY SD','Americas':'US CU BR VE MX CA AR CO CL'};
function mpRegion(k){const D=MAPS[k];if(D.bm)return 'Battle maps';for(const f of D.home||[])for(const r in MP_REG)if(MP_REG[r].split(' ').includes(f))return r;const t=((D.name||'')+' '+(D.tag||'')+' '+(D.desc||'')).toLowerCase();if(/desert|dune|gulf|persian|arab|sinai|levant|nile|tehran|baghdad/.test(t))return 'Middle East';if(/europe|alps|baltic|rhine|ukrain|siberia|steppe/.test(t))return 'Europe';if(/asia|himalaya|korea|china|pacific|jungle|island/.test(t))return 'Asia';if(/africa|sahara|savanna/.test(t))return 'Africa';if(/america|caribbean|amazon/.test(t))return 'Americas';return 'Other';}
function mpTerrain(k){const D=MAPS[k],t=((D.tag||'')+' '+(D.name||'')+' '+(D.desc||'')).toLowerCase(),o=[];if(/desert|dune/.test(t))o.push('desert');if(/city|urban|town|ruble|rubble|street|istanbul|ghetto/.test(t))o.push('urban');if(/mount|hill|plateau|alps|ridge|peak|pass/.test(t))o.push('mountain');if(/coast|sea|island|strait|bay|naval|river|lake|shore/.test(t))o.push('coast');return o;}
function mpSize(k){const D=MAPS[k];if(D.bm&&typeof bmInfo==='function')return bmInfo(k).size;return D.max>=8?'Large':D.max>=5?'Medium':'Small';}
/* The Battle map list (one game since 2026-11-14): ONE allow-list (BATTLE_MAPS, src/02d-battlemaps.js) of tested Battle maps; nothing else is offered. */
function mapBattleMode(){return typeof BM_KEYS!=='undefined'&&BM_KEYS.length>0;}
function mapListKeys(){return mapBattleMode()?BM_KEYS:MAP_KEYS;}
function mapFacts(k){const D=MAPS[k];if(D.bm&&typeof bmInfo==='function'){const I=bmInfo(k);return I.players+' players · '+I.size+' · '+I.theme;}return (D.min===D.max?D.max:D.min+'–'+D.max)+' players · '+mpSize(k);}
function mapFixForMode(){const D=MAPS[setup.map];if(D&&D.custom)return;if(mapBattleMode()&&(!D||!BM_KEYS.includes(setup.map))){let b='';try{b=SET.bmap;}catch(e){}setup.map=BM_KEYS.includes(b)?b:BM_KEYS[0];setup.slot=-1;setup.st=[];setup.stK=null;}}
function mapPickerOpen(sel,done){
  const old=document.getElementById('mapPickW');if(old)old.remove();
  let fav=[],rec=[];try{fav=JSON.parse(localStorage.getItem('ww3.mapFav')||'[]');rec=JSON.parse(localStorage.getItem('ww3.mapRec')||'[]');}catch(e){}
  const save=()=>{try{localStorage.setItem('ww3.mapFav',JSON.stringify(fav));localStorage.setItem('ww3.mapRec',JSON.stringify(rec));}catch(e){}};
  const ov=document.createElement('div');ov.id='mapPickW';ov.style.cssText='position:fixed;inset:0;z-index:60;background:rgba(8,10,12,.94);color:var(--fg,#eee);display:flex;flex-direction:column;padding:14px 16px;gap:8px;font:14px system-ui,sans-serif';
  ov.innerHTML='<div style="display:flex;gap:8px;align-items:center"><button type="button" class="rndmap" id="mpBack">← Back</button><b style="flex:1" id="mpTitle">Choose a battlefield</b><span id="mpCount" style="opacity:.7;font-size:12px"></span></div><input id="mpQ" type="search" placeholder="Search by map, country or region…" aria-label="Search maps" style="padding:8px;background:var(--panel2,#222);color:inherit;border:1px solid var(--line,#444);font:inherit"><div id="mpChips" style="display:flex;flex-wrap:wrap;gap:6px"></div><div id="mpList" style="flex:1;overflow:auto"></div><div id="mpPg" style="display:flex;gap:10px;justify-content:center;align-items:center"></div>';
  document.body.append(ov);
  const F={q:'',reg:'',pl:0,size:'',ter:'',page:0},open={},PER=18;let sub=[],cur=0;
  const BMODE=mapBattleMode(),bOnly=()=>BMODE;if(BMODE)ov.querySelector('#mpTitle').textContent='Choose a Battle map';
  const chipDefs0=[['reg','Region',Object.keys(MP_REG)],['pl','Players',[2,4,6,8]],['size','Size',['Small','Medium','Large']],['ter','Terrain',['desert','urban','mountain','coast']]];let chipDefs=chipDefs0;
  const chips=ov.querySelector('#mpChips');
  const match=k=>{const D=MAPS[k];const hay=(D.name+' '+(D.tag||'')+' '+(D.desc||'')+' '+mpRegion(k)+' '+(D.home||[]).map(f=>FKEYS.includes(f)?FACTIONS[f].name:'').join(' ')).toLowerCase();return(!F.q||F.q.split(/\s+/).every(w=>hay.includes(w)))&&(!F.reg||mpRegion(k)===F.reg)&&(!F.pl||(D.min<=F.pl&&D.max>=F.pl))&&(!F.size||mpSize(k)===F.size)&&(!F.ter||mpTerrain(k).includes(F.ter));};
  const pick=k=>{if(![...sel.options].some(o=>o.value===k)){const o=document.createElement('option');o.value=k;o.textContent=MAPS[k].name;sel.append(o);}sel.value=k;rec=[k,...rec.filter(x=>x!==k)].slice(0,6);save();ov.remove();document.removeEventListener('keydown',kd,true);if(sel.onchange)sel.onchange();if(done)done();};
  const card=(k,i)=>{const D=MAPS[k],b=document.createElement('div');b.setAttribute('role','button');b.tabIndex=0;b.dataset.k=k;b.dataset.i=i;const sn=D.theme==='snow'?'#9fb8c8':D.theme==='green'?'#5f8a4e':/desert|dune/.test(D.tag||'')?'#c3a56a':'#7d8a74';b.style.cssText='display:flex;gap:8px;align-items:center;padding:6px 8px;border:1px solid '+(k===setup.map?'var(--accent,#d9a441)':'var(--line,#444)')+';background:var(--panel,#181a1c);cursor:pointer;min-width:0';
    b.innerHTML='<span style="width:34px;height:24px;flex:none;background:'+sn+';border:1px solid #0006"></span><span style="flex:1;min-width:0"><span style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+D.name.replace(/</g,'&lt;')+'</span><span style="font-size:11px;opacity:.7">'+(D.min===D.max?D.max:D.min+'–'+D.max)+' players · '+mpSize(k)+'</span></span>';
    if(D.bm||BMODE){/* a Battle map row: small picture made from the map data, name, players · size · theme, one line */
      b.style.alignItems='flex-start';b.innerHTML='<span style="flex:1;min-width:0"><span style="display:block;font-weight:600">'+D.name.replace(/</g,'&lt;')+'</span><span style="display:block;font-size:11px;opacity:.75">'+mapFacts(k)+'</span><span style="display:block;font-size:11px;opacity:.6;margin-top:3px;line-height:1.3">'+String(D.desc||'').replace(/</g,'&lt;')+'</span></span>';
      const cv=document.createElement('canvas');cv.width=192;cv.height=132;cv.style.cssText='width:96px;height:66px;flex:none;border:1px solid #0006;background:'+sn;b.prepend(cv);setTimeout(()=>{try{if(cv.isConnected)mapPreview(k,cv);}catch(e){}},30+i*40);}
    const st=document.createElement('button');st.type='button';st.textContent=fav.includes(k)?'★':'☆';st.title='Favorite';st.style.cssText='background:none;border:0;color:#e8c250;font-size:16px;cursor:pointer';st.onclick=e=>{e.stopPropagation();fav=fav.includes(k)?fav.filter(x=>x!==k):[k,...fav];save();render();};b.append(st);
    b.onclick=()=>pick(k);b.onkeydown=e=>{if(e.key==='Enter')pick(k);};return b;};
  function render(){
    chipDefs=bOnly()?[['pl','Players',[2,4,6,8].filter(n=>BM_KEYS.some(k=>MAPS[k].min<=n&&MAPS[k].max>=n))],['size','Size',['Small','Medium','Large']],['ter','Terrain',['desert','urban','mountain','coast']]]:chipDefs0;
    chips.innerHTML='';for(const[f,lab,vals]of chipDefs){const g=document.createElement('span');g.style.cssText='display:inline-flex;gap:4px;align-items:center;margin-right:8px';g.append(Object.assign(document.createElement('i'),{textContent:lab,style:'opacity:.6;font-size:12px;font-style:normal'}));for(const v of vals){const c=document.createElement('button');c.type='button';c.className='chip';c.textContent=f==='pl'?v:v;const on=F[f]===v;c.style.cssText='padding:3px 8px;font-size:12px;cursor:pointer;border:1px solid var(--line,#555);background:'+(on?'var(--accent,#d9a441)':'var(--panel2,#222)')+';color:'+(on?'#111':'inherit');c.onclick=()=>{F[f]=on?(f==='pl'?0:''):v;F.page=0;render();};g.append(c);}chips.append(g);}
    const all=mapListKeys().filter(match);const L=ov.querySelector('#mpList');L.innerHTML='';const grid=()=>{const d=document.createElement('div');d.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax('+(bOnly()?300:220)+'px,1fr));gap:6px;margin-bottom:10px';return d;};
    const browse=!F.q&&!F.reg&&!F.pl&&!F.size&&!F.ter;sub=[];
    const head=(t,n,key)=>{const h=document.createElement('div');h.style.cssText='cursor:pointer;margin:4px 0;font-weight:700;opacity:.85';h.textContent=(open[key]===false?'▸ ':'▾ ')+t+' ('+n+')';h.onclick=()=>{open[key]=open[key]===false;render();};L.append(h);};
    const sect=(t,ks,key)=>{if(!ks.length)return;head(t,ks.length,key);if(open[key]===false)return;const g=grid();ks.forEach(k=>{const c=card(k,sub.length);sub.push(k);g.append(c);});L.append(g);};
    if(browse){sect('★ Favorites',fav.filter(k=>MAPS[k]),'fav');sect('Recently played',rec.filter(k=>MAPS[k]),'rec');}
    const pages=Math.max(1,Math.ceil(all.length/PER));F.page=Math.min(F.page,pages-1);const part=all.slice(F.page*PER,F.page*PER+PER);
    if(bOnly()){for(const n of [...new Set(part.map(k=>MAPS[k].max))].sort((a,b)=>a-b))sect(n===2?'2 players':'Up to '+n+' players',part.filter(k=>MAPS[k].max===n),'n'+n);}
    else for(const r of['Battle maps',...Object.keys(MP_REG),'Other']){sect(r,part.filter(k=>mpRegion(k)===r),'r'+r);}
    if(!all.length)L.textContent='No battlefield matches. Clear a filter or change the search.';
    ov.querySelector('#mpCount').textContent=all.length+' of '+mapListKeys().length+' maps';
    const pg=ov.querySelector('#mpPg');pg.innerHTML='';if(pages>1){const mk=(t,d)=>{const b=document.createElement('button');b.type='button';b.className='rndmap';b.textContent=t;b.disabled=F.page+d<0||F.page+d>=pages;b.onclick=()=>{F.page+=d;render();};return b;};pg.append(mk('‹ Prev',-1),Object.assign(document.createElement('span'),{textContent:'Page '+(F.page+1)+' / '+pages}),mk('Next ›',1));}
    cur=Math.min(cur,Math.max(0,sub.length-1));hl();}
  function hl(){ov.querySelectorAll('[data-i]').forEach(e=>{e.style.outline=+e.dataset.i===cur?'2px solid var(--accent,#d9a441)':'';});const e=ov.querySelector('[data-i="'+cur+'"]');if(e&&e.scrollIntoView)e.scrollIntoView({block:'nearest'});}
  const q=ov.querySelector('#mpQ');q.oninput=()=>{F.q=q.value.trim().toLowerCase();F.page=0;cur=0;render();};
  const close=()=>{ov.remove();document.removeEventListener('keydown',kd,true);};ov.querySelector('#mpBack').onclick=close;
  function kd(e){if(!document.getElementById('mapPickW')){document.removeEventListener('keydown',kd,true);return;}
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();return;}
    if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();cur=Math.max(0,Math.min(sub.length-1,cur+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1)));hl();return;}
    if(e.key==='Enter'&&sub[cur]&&document.activeElement===q){e.preventDefault();pick(sub[cur]);return;}
    if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&document.activeElement!==q){q.focus();}}
  document.addEventListener('keydown',kd,true);render();q.focus();}
function mapCards(){const el=$('pickMap');if(!el)return;if(!setup.map)setup.map=(typeof SET!=='undefined'&&SET.map&&MAPS[SET.map])?SET.map:'strait';mapFixForMode();el.className='';el.innerHTML='';const box=document.createElement('div');box.className='mapsel';
  const cv=document.createElement('canvas');cv.id='mapCv';cv.width=384;cv.height=264;cv.setAttribute('aria-label','Map preview: tap a numbered spot to choose who starts there');cv.onclick=e=>{if(!PREV[setup.map])return;const n=skSides().length,k=spotsHit(cv,e,setup.map,n);if(k<0)return;try{sfxUI(700);}catch(_){}skSet(spotsCycle(skSt(n),k));};const right=document.createElement('div');const sel=document.createElement('select');sel.id='mapSel';sel.setAttribute('aria-label','Battlefield');
  for(const k of mapListKeys()){const o=document.createElement('option');o.value=k;const hm=(MAPS[k].home||[]).map(f=>FKEYS.includes(f)&&FACTIONS[f].name).filter(Boolean);o.textContent=MAPS[k].bm?`${MAPS[k].name} (${mapFacts(k)})`:`${MAPS[k].name}${hm.length?' · Home turf: '+hm.join(' & '):''} (${MAPS[k].min}–${MAPS[k].max} players)`;sel.append(o);}if(typeof editorAddMaps==='function')editorAddMaps(sel);sel.value=setup.map;
  { /* Battlefield picker (Abdullah 2026-11-07 21:29): the <select> stays hidden as the value holder; a small button opens a searchable, filterable, grouped, paged window. */
    sel.style.display='none';const pb=document.createElement('button');pb.type='button';pb.id='mapPick';pb.className='rndmap';pb.style.cssText='display:block;width:100%;text-align:left;margin:0 0 6px;padding:7px 9px;font-size:14px';
    const upd=()=>{pb.textContent='▾ '+(MAPS[setup.map]?MAPS[setup.map].name:mapBattleMode()?'Choose a Battle map':'Choose a battlefield');};upd();pb.onclick=()=>mapPickerOpen(sel,upd);right.append(pb);box.addEventListener('mapchanged',upd);sel.addEventListener('change',upd);}
  const pl=document.createElement('div');pl.className='pl';const dc=document.createElement('div');dc.className='dc';const sn=document.createElement('div');sn.className='dc';sn.id='slotNote';right.append(sel,pl,dc,sn);box.append(cv,right);el.append(box);
  const show=()=>{const D=MAPS[setup.map];const tp=(typeof GM_TOPO!=='undefined'&&GM_TOPO[setup.map])||null;const geo=tp?` · ${tp.km} km wide · ${tp.el[0].toLocaleString()}–${tp.el[1].toLocaleString()} m`:'';const base=(D.bm?mapFacts(setup.map).replace(' · '+D.tag,''):(D.min===D.max?`${D.max} players`:`${D.min}–${D.max} players`)+(D.theme==='snow'?' · snow & ice':''))+geo;pl.textContent=base+(D.tag?' · '+D.tag:'');dc.textContent=D.desc;
    mapPrevWhenSeen(cv,()=>{try{const r=mapPreview(setup.map,cv);if(r){const t=[base];if(D.tag)t.push(D.tag);else if(r.water>.28)t.push('naval-heavy');else if(r.water>.06)t.push('rivers & coast');else t.push(r.bridges?'rivers':'open land');if(!D.tag&&r.mtn>.05)t.push('mountain passes');if(r.bridges)t.push(r.bridges+(r.bridges>1?' bridges':' bridge'));pl.textContent=t.join(' · ');}}catch(e){}},20);};
  const rb=document.createElement('button');rb.type='button';rb.className='rndmap';rb.textContent='Random battlefield';rb.title='Pick a random map that fits your player count';rb.onclick=()=>{const need=(setup.n||1)+1;const ks=mapListKeys().filter(k=>k!==setup.map&&(mapBattleMode()?MAPS[k].min<=Math.min(need,8)&&MAPS[k].max>=Math.min(need,Math.max(...BM_KEYS.map(q=>MAPS[q].max))):MAPS[k].max>=Math.min(need,8)));const k=ks[Math.floor(Math.random()*ks.length)]||setup.map;sel.value=k;sel.onchange();};right.insertBefore(rb,pl);
  sel.onchange=()=>{setup.map=sel.value;setup.slot=-1;setup.st=[];setup.stK=null;try{if(MAPS[setup.map]&&(MAPS[setup.map].bm||(typeof BM_KEYS!=='undefined'&&mapBattleMode()&&BM_KEYS.includes(setup.map))))SET.bmap=setup.map;else SET.map=setup.map;saveSet();}catch(e){}show();syncAiN();renderTeams();if(typeof renderLobby==='function')renderLobby();};show();syncAiN();}
// Skirmish roster: you, the main opponent and the other AIs (rolled once so you can see who they are), each with a team.
function rollAis(){const n=Math.max(1,Math.min((MAPS[setup.map]||MAPS.strait).max-1,setup.n||1));const facs=[setup.p,setup.a];const pool=FKEYS.filter(k=>!facs.includes(k)&&!(setup.others||[]).includes(k));
  setup.others=(setup.others||[]).filter(k=>FKEYS.includes(k)).slice(0,n-1);while(setup.others.length<n-1){const k=pool.splice(Math.floor(Math.random()*pool.length),1)[0]||FKEYS[setup.others.length%FKEYS.length];setup.others.push(k);}
  const tm=(setup.tm||[]).slice(0,n+1);while(tm.length<n+1)tm.push(tm.length);setup.tm=tm;return[...facs,...setup.others];}
// AI personality picker (Balanced, Tank Rush, Guerrilla, Artillery Turtle, Air Power, Random=9) shared by the skirmish and lobby seat menus
function persSel(get,set,label){const s=document.createElement('select');s.className='persel';s.setAttribute('aria-label',label);s.title='AI style';PERS.forEach((P,i)=>{const o=document.createElement('option');o.value=i;o.textContent=P.name;o.title=P.d;s.append(o);});const r=document.createElement('option');r.value=9;r.textContent='Random style';s.append(r);s.value=get();s.onchange=()=>set(+s.value);return s;}
function persCode(p){p=p|0;return p===9||(p>0&&p<PERS.length)?p:0;}
/* player colours of the single-player Battle (Players step): setup.pc[i] = PCOLS index or -1 (nation colour). You start on the colour you picked last time; every computer player takes the first free colour. */
function skPc(n){const o=[],P=setup.pc=setup.pc||[];if(P.init!==1){P.init=1;P[0]=pcLoad();}for(let i=0;i<n;i++){const raw=P[i];let v=Number.isInteger(raw)&&raw>=0&&raw<PCOLS.length&&!o.includes(raw)?raw:-1;if(v<0&&i>0&&raw!==-2)v=pcFree(o,99);o.push(v);}for(let i=0;i<n;i++)if(!(o[i]<0&&P[i]===-2))P[i]=o[i];return o;}
function renderTeams(){const el=$('teamList');if(!el)return;const facs=rollAis();el.innerHTML='';const N=facs.length,sides=skSides(),st=skSt(N),pcs=skPc(N);
  facs.forEach((f,i)=>{const row=document.createElement('div');row.className='trow sp';const nm=document.createElement('span');nm.textContent=(i===0?'You · ':`AI ${i} · `)+FACTIONS[f].name;
    const s=document.createElement('select');s.setAttribute('aria-label','Team for '+nm.textContent);for(let t=0;t<Math.max(2,N);t++){const o=document.createElement('option');o.value=t;o.textContent='Team '+(t+1);s.append(o);}s.value=setup.tm[i];
    s.onchange=()=>{setup.tm[i]=+s.value;checkTeams();prevMarks();};if(i>0){setup.pers=setup.pers||[];row.append(nm,persSel(()=>persCode(setup.pers[i]),v=>{setup.pers[i]=v;},'AI style for '+nm.textContent),s,spotsSel(i,setup.map,sides,st,skSet,()=>skSt(N)));}else row.append(nm,s,spotsSel(i,setup.map,sides,st,skSet,()=>skSt(N)));{const cb=pcPicker(pcs[i],pcTakenOf(pcs,i),FACTIONS[f].color,v=>{setup.pc[i]=v<0&&i>0?-2:v;if(i===0)pcSave(v);renderTeams();},'Color for '+nm.textContent,true);cb.title='Player color';row.insertBefore(cb,row.firstChild.nextSibling);}el.append(row);});
  if(N>=2){const pr=document.createElement('div');pr.className='presets';const pb=(lab,fn)=>{const b=document.createElement('button');b.className='chip';b.textContent=lab;b.title={'Me vs all':'You against every other player','Free for all':'Everyone fights everyone','Co-op: me + allies vs AI':'You and half the players vs the rest'}[lab]||'';b.onclick=()=>{setup.tm=facs.map((_,i)=>fn(i));renderTeams();};pr.append(b);};pb('Me vs all',i=>i?1:0);pb('Free for all',i=>i);if(N>=3)pb('Co-op: me + allies vs AI',i=>i<Math.ceil(N/2)?0:1);el.append(pr);}
  checkTeams();prevMarks();}
function checkTeams(){const ok=new Set(setup.tm).size>1;const b=$('start');if(!b)return;b.disabled=!ok;b.title=ok?'':'Put at least one player on a different team.';}
mapCards();
facCards();setTimeout(facCards,0);const sel=$('aiFac');for(const k of FKEYS){const o=document.createElement('option');o.value=k;o.textContent=FACTIONS[k].name;sel.append(o);}sel.value=setup.a;setTimeout(renderTeams,0);sel.onchange=()=>{setup.a=sel.value;renderTeams();};if($('aiN'))$('aiN').querySelectorAll('button').forEach(b=>b.onclick=()=>{setup.n=+b.dataset.n;setTimeout(prevMarks,0);$('aiN').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));$('start').textContent=setup.n>1?`Deploy vs ${setup.n} AI`:'Deploy vs AI';renderTeams();});if($('watch'))$('watch').onclick=()=>{$('end').hidden=true;};
// Conditions picker (weathergfx 2026-11-14): the seven CONDS buttons are built here from the one table in 01-data; options that do not fit the
// chosen map (snow on a desert map, sandstorm on a snow map...) are greyed out, and a choice that stops fitting falls back to Day.
function condUI(){const wr=$('wx');if(!wr)return;if(!wr.dataset.cond){wr.dataset.cond=1;wr.textContent='';for(const c of CONDS){const b=document.createElement('button');b.type='button';b.dataset.w=c.w;b.textContent=c.n;b.dataset.t=c.t;b.onclick=()=>{if(b.disabled)return;setup.w=wxJoin(c.w,wxSsn(setup.w));condUI();};wr.append(b);}}
  const th=condTheme(setup.map,setup.w);if(!condFits(wxBase(setup.w),th))setup.w=wxJoin(0,wxSsn(setup.w));const cur=wxBase(setup.w);
  wr.querySelectorAll('button').forEach(b=>{const w=+b.dataset.w,fit=condFits(w,th);b.disabled=!fit;b.classList.toggle('on',w===cur);b.title=fit?b.dataset.t:b.dataset.t.split('.').pop().trim()||'Does not fit this map';if(!fit)b.title='Does not fit this map';});}
condUI();
// Season row (Summer / Autumn mud / Winter snow): rides in the tens digit of setup.w, so it reaches clients, the server and checkpoints with the weather.
function ssnSet(v){setup.w=wxJoin(wxBase(setup.w),v);ssnUI();condUI();}
function ssnUI(){const r=$('ssnRow');if(r)r.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.s===wxSsn(setup.w)));}
{const wr=$('wx');if(wr&&wr.parentNode&&!$('ssnRow')){const lb=document.createElement('div');lb.className='label';lb.textContent='Season';const row=document.createElement('div');row.className='seg';row.id='ssnRow';
  [[0,'Map default','Each map starts in its own season (snow maps in winter, the rest in summer)'],[1,'Summer','Dry ground, green foliage'],[2,'Autumn mud','Mud and puddles: wheeled vehicles slow a lot off the roads, tanks a little. Roads matter more'],[3,'Winter snow','Snow: infantry slow down off the roads, vehicles a little. Roofs and trees are white']].forEach(([v,n,t])=>{const b=document.createElement('button');b.type='button';b.dataset.s=v;b.textContent=n;b.title=t;b.onclick=()=>ssnSet(v);row.append(b);});
  wr.after(lb,row);ssnUI();}}
{const dr=null;if(dr&&dr.parentNode&&!$('gdocSel')){const w=document.createElement('div');w.id='gdocSel';w.style.cssText='margin:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center';const l=document.createElement('span');l.textContent='Doctrine:';l.style.cssText='font-size:13px;opacity:.85;margin-right:4px';w.append(l);
  for(const d of ['',...GDOC_KEYS]){const b=document.createElement('button');b.type='button';b.textContent=d?GDOC[d].name:'Pick in battle';b.title=d?GDOC[d].blurb:'Choose in the first 2 minutes of the battle';b.style.cssText='min-height:40px;padding:0 12px;border-radius:6px;border:1px solid #667;background:#222;color:#eee;touch-action:manipulation';b.onclick=()=>{setup.gdoc=d;w.querySelectorAll('button').forEach(x=>x.style.background=x===b?'#4a5a38':'#222');};if((setup.gdoc||'')===d)b.style.background='#4a5a38';w.append(b);}
  dr.parentNode.insertBefore(w,dr.nextSibling);}}
{const dd=$('diff');if(dd&&!dd.querySelector('[data-d="3"]')){const b=document.createElement('button');b.dataset.d='3';b.textContent='Brutal';b.title='Hard\'s tactics, sharper: faster thinking, more flanking, focus fire, raids on supply trucks, damaged units pulled back to repair. No extra money and no extra vision';dd.append(b);}}
$('diff').querySelectorAll('button').forEach(b=>b.onclick=()=>{setup.d=+b.dataset.d;$('diff').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));});
$('start').onclick=()=>{initAudio();startSingle();};if($('sandbox'))$('sandbox').onclick=()=>{initAudio();startSandbox();};$('host').onclick=()=>{initAudio();newBattle();};if($('playOnline'))$('playOnline').onclick=()=>{initAudio();playOnline();};
{const tk=$('sTrk');if(tk)for(const b of tk.querySelectorAll('button'))b.onclick=()=>{initAudio();setMyMode(b.dataset.v);myUI();if(G&&!G.over)myStart();};
  const f=$('myF');if(f)f.onchange=async()=>{initAudio();const n=await myAdd(f.files);f.value='';if(n){setMyMode('mine');if(G&&!G.over)myStart();}myUI();};
  if($('myNx'))$('myNx').onclick=()=>{initAudio();if(myMode()==='mine'&&MYM.list.length&&G&&!G.over)myNext();};if($('myCl'))$('myCl').onclick=async()=>{await myClear();setMyMode('score');if(G&&!G.over)myStart();myUI();};
  myList().then(l=>{MYM.list=l;myUI();});}
if(window.WW3_P2P&&$('relayBox')){$('relayBox').hidden=false;let r={};try{r=JSON.parse(localStorage.getItem('ww3_relay')||'{}')||{};}catch(e){}$('relayU').value=r.urls||'';$('relayN').value=r.username||'';$('relayP').value=r.credential||'';
  const sv=()=>{try{const u=$('relayU').value.trim();if(u)localStorage.setItem('ww3_relay',JSON.stringify({urls:u,username:$('relayN').value.trim(),credential:$('relayP').value}));else localStorage.removeItem('ww3_relay');$('relayS').textContent='Saved. Takes effect for the next battle you start or join (reload the page).';}catch(e){}};for(const id of ['relayU','relayN','relayP'])$(id).onchange=sv;}
{const seg=(id,key,def)=>{const el=$(id);if(!el)return;let v=def;try{v=localStorage.getItem(key)||def;}catch(e){}const paint=()=>{for(const b of el.querySelectorAll('button'))b.classList.toggle('on',b.dataset.v===v);};paint();for(const b of el.querySelectorAll('button'))b.onclick=()=>{v=b.dataset.v;try{localStorage.setItem(key,v);}catch(e){}if(key==='ww3_fpsT'&&typeof fpsTarget==='function')fpsTarget(true);paint();QUAL.bad=QUAL.good=0;};};seg('sFpsT','ww3_fpsT','60');seg('sHideIp','ww3_hideip','0');seg('sFpsS','ww3_fpsShow','0');}
$('aMus').onclick=()=>{initAudio();AU.musicOn=!AU.musicOn;saveAudio();applyAudio();};$('aSfx').onclick=()=>{initAudio();AU.sfxOn=!AU.sfxOn;saveAudio();applyAudio();};$('aVoc').onclick=()=>{initAudio();AU.voiceOn=!AU.voiceOn;saveAudio();applyAudio();};$('cancelHost').onclick=cancelHost;
// settings panel (main menu and in game)
// Phones (touch screen, no mouse): render at most 1.5 pixels per screen point instead of the full 2 (about half the
// pixels to shade at the start level), ambient occlusion only at the top level, lighter edge smoothing below it, and
// Auto starts one level down so the battle is smooth from its first frame; Auto still steps up when frames have time
// to spare and down when they don't. Desktop and the High setting are unchanged.
const GFX_PHONE=(()=>{try{return matchMedia('(pointer:coarse)').matches&&!matchMedia('(pointer:fine)').matches;}catch(e){return false;}})();
const QCAPS0=QUAL.caps.slice();
// phones start on Low graphics (Abdullah 2026-10-29: iPhones froze on the battle loading screen with Auto, Low worked);
// done once, so a player who later picks Medium/High/Auto in Settings keeps that choice
if(GFX_PHONE&&SET.gfx==='auto'&&!SET.phLow){SET.gfx='low';SET.phLow=1;try{saveSet();}catch(e){}}
function gfxPhone(){return GFX_PHONE&&SET.gfx!=='high';}
function qualStartLv(){return SET.gfx==='auto'?(gfxPhone()?1:0):({high:0,med:1,low:3}[SET.gfx]??0);}
// a fresh start for the frame-rate governor (a new battle, or a settings change): the long frames of the loading
// screen must not count as stutter
function qualReset(){QUAL.lv=qualStartLv();QUAL.fx=0;QUAL.rk=null;QUAL.wait=10;QUAL.stepAt=QUAL.upAt=-99;QUAL.bad=QUAL.good=0;QUAL.ema=1/60;QUAL.dtI=0;QUAL.dtN=0;QUAL.n=0;if(typeof QDRS!=='undefined'){QDRS.s=1;QDRS.bad=QDRS.good=0;QDRS.at=QDRS.upAt=-99;QDRS.wait=4;}}
function applyGfx(){if(typeof QUAL==='undefined')return;const ph=gfxPhone(),base=Math.min(2,window.devicePixelRatio||1);
  QUAL.caps=ph?QCAPS0.map((c,i)=>Math.min(c,[1.5,1.35,1.25,1.1,1,.9][i]/base)):QCAPS0.slice();if(SET.gfx==='ultra'&&!ph)QUAL.caps[0]=Math.min(1.5,2.5/base);try{if(typeof SUN!=='undefined'&&SUN){const sm=ph?1024:SET.gfx==='ultra'?4096:2048;if(SUN.shadow.mapSize.x!==sm){SUN.shadow.mapSize.set(sm,sm);if(SUN.shadow.map){SUN.shadow.map.dispose();SUN.shadow.map=null;}}}}catch(e){}POST.aoLv=ph?1:2;POST.phone=ph;
  /* Auto and Low both let the governor lighten things when frames are missed (phones are set to Low: it used to be locked, so nothing ever got lighter); High/Medium stay fixed. Low never goes back above its own level. */QUAL.lock=(SET.gfx==='high'||SET.gfx==='med'||SET.gfx==='ultra')?1:0;QUAL.min=SET.gfx==='low'?qualStartLv():0;QUAL.hinted=0;qualReset();try{applyQual();}catch(e){}}
// One game speed for everyone, a little brisker than real time so battles keep moving.
const GSPD=1.2;
// Graphics presets (weathergfx 2026-11-14), one row in Settings: Low (lightest effects, lower resolution) / Medium (today's default: the frame-rate
// governor starts at full quality and steps down only when frames are missed) / High (fixed full quality) / Ultra (High plus a sharper 1.5x picture, 4096 shadow map, 40% more dust and smoke).
const GFX_PRESETS=[['low','Low','Lightest look: fewer effects and a lower-resolution picture. For older PCs and laptops.'],['auto','Medium','The default look. Stays smooth by itself: it lightens up only when frames are missed.'],['high','High','Always full quality: every effect, native resolution.'],['ultra','Ultra','High plus a sharper picture (rendered above screen resolution), crisper shadows and denser dust and smoke. Needs a strong graphics card.']];
function gfxRow(){const r=$('sGfx');if(!r||r.dataset.pre)return;r.dataset.pre=1;r.textContent='';for(const [v,n,t] of GFX_PRESETS){const b=document.createElement('button');b.type='button';b.dataset.v=v;b.textContent=n;b.title=t;r.append(b);}}
function syncSettings(){gfxRow();const segs=[['sGfx','gfx',String],['sHp','hp',String],['sEdge','edge',Number],['sTxt','txt',Number],['sInv','inv',Number],['sDbl','dbl',Number],['sTol','tol',Number],['sMmc','mmc',String],['sMpan','mpan',Number],['sTk','tk',Number]];
  for(const [id,k,cv] of segs){const el=$(id);if(!el)continue;el.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',cv(b.dataset.v)===SET[k]);b.onclick=()=>{SET[k]=cv(b.dataset.v);saveSet();syncSettings();if(k==='gfx')applyGfx();if(k==='tk')tkApply();};});}
  for(const [id,k] of [['sMus','mus'],['sFx','fx'],['sVo','vo'],['sScr','scr'],['sZm','zm']]){const el=$(id);if(!el)continue;el.value=SET[k];let out=$(id+'V');if(!out&&(id==='sMus'||id==='sFx'||id==='sVo')){out=document.createElement('span');out.id=id+'V';out.style.marginLeft='8px';el.insertAdjacentElement('afterend',out);}else if(out&&(id==='sMus'||id==='sFx'||id==='sVo')&&el.nextElementSibling!==out){el.insertAdjacentElement('afterend',out);}if(out)out.textContent=SET[k]+'%';el.oninput=()=>{SET[k]=+el.value;if(out)out.textContent=SET[k]+'%';saveSet();if(k!=='scr'&&k!=='zm')applyAudio();};}
  syncMouseUI();}
// Settings > Mouse: a scheme preset (Generals / Alternate mouse setup / Custom) and a choice for each mouse function
const MOPT=[['sMpre','Mouse scheme',null,[['std','Standard (default)'],['gen','Classic left-click'],['custom','Custom']]],
  ['sMLock','Keep the mouse inside the game window (PC, during a battle)','mLock',[['1','On'],['0','Off']]],
  ['sMLG','Left-click on the ground with units selected','mLG',[['move','Move'],['desel','Deselect']]],
  ['sMRC','Right-click','mRC',[['cancel','Deselect & cancel'],['order','Move & attack']]],
  ['sMRDU','Right-drag with units selected','mRDU',[['line','Line up units'],['scroll','Rapid scroll']]],
  ['sMRDN','Right-drag with nothing selected','mRDN',[['scroll','Rapid scroll'],['box','Box select'],['none','Nothing']]],
  ['sMCur','Cursor shows what a click will do','mCur',[['1','On'],['0','Off']]],
  ['sMPing','Order markers on the ground','mPing',[['1','On'],['0','Off']]],
  ['sMCam','Camera smoothing (scrolling and zoom speed up and slow down gently)','mCam',[['1','On'],['0','Off']]],
  ['sMKeep','Keep units selected after giving an order','mKeep',[['1','On'],['0','Off']]]];
{const hd=[...document.querySelectorAll('#settings h2.sethd')].find(h=>/mouse/i.test(h.textContent));if(hd&&!$('sMpre')){const els=[];
  for(const [id,txt,,opts] of MOPT){const lb=document.createElement('div');lb.className='label';lb.textContent=txt;const sg=document.createElement('div');sg.className='seg';sg.id=id;for(const [v,t] of opts){const b=document.createElement('button');b.dataset.v=v;b.textContent=t;sg.append(b);}els.push(lb,sg);
    if(id==='sMpre'){const n=document.createElement('div');n.className='sv';n.id='sMpreN';n.style.cssText='opacity:.8;margin:2px 0 4px';els.push(n);}
    if(id==='sMRDN'){const lr=document.createElement('div');lr.className='label';lr.innerHTML='<label for="sMRS">Rapid-scroll speed</label> <span class="sv" id="sMRSV"></span>';const r=document.createElement('input');r.type='range';r.id='sMRS';r.min=40;r.max=300;r.step=10;els.push(lr,r);}}
  const wn=document.createElement('div');wn.className='sv';wn.id='sMwarn';wn.style.cssText='color:var(--warn);margin:4px 0';wn.hidden=true;wn.textContent='Neither mouse button gives move orders now - set Left-click to Move or Right-click to Move & attack.';els.push(wn);
  hd.after(...els);
  const rs=document.createElement('button');rs.className='btn2';rs.id='sMreset';rs.type='button';rs.textContent='Reset mouse settings to defaults';rs.style.margin='10px 0 4px';const sb=$('setBody');if(sb)sb.append(rs);else{const last=$('settings').querySelector('.card>.row:last-child');if(last)last.before(rs);}}}
function syncMouseUI(){const pre=mPreset();
  for(const [id,,k] of MOPT){const el=$(id);if(!el)continue;for(const b of el.querySelectorAll('button')){const v=b.dataset.v;b.classList.toggle('on',k?String(SET[k])===v:v===pre);if(id==='sMpre'&&v==='custom')b.disabled=pre!=='custom';
      b.onclick=()=>{if(k)SET[k]=(k==='mCur'||k==='mPing'||k==='mLock'||k==='mKeep'||k==='mCam')?+v:v;if(k==='mLock'&&!SET.mLock)try{mlockOff();}catch(_){}else if(MPRE[v])Object.assign(SET,MPRE[v]);else return;saveSet();syncMouseUI();mouseScheme();};}}
  const n=$('sMpreN');if(n)n.textContent=pre==='std'?'Standard: left-click selects and builds; right-click moves, attacks, sets rally and fires powers/specials; hold right-click & drag lines units up (nothing selected: scrolls camera). F then right-click: attack-move.':pre==='gen'?'Classic left-click: left-click selects and gives orders, right-click deselects and cancels, right-drag scrolls.':'Custom: your own mix of the choices below.';
  const r=$('sMRS');if(r){r.value=SET.mRS;const o=$('sMRSV');if(o)o.textContent=SET.mRS+'%';r.oninput=()=>{SET.mRS=+r.value;if(o)o.textContent=SET.mRS+'%';saveSet();};}
  const w=$('sMwarn');if(w)w.hidden=leftOrders()||rightOrders();
  const rb=$('sMreset');if(rb)rb.onclick=()=>{Object.assign(SET,MDEF,{scr:100,zm:100,inv:0,dbl:350,tol:8,mmc:'cam',mpan:1,edge:1});saveSet();syncSettings();mouseScheme();};}
const HINT_STD='Left-click or drag: select · build (Shift adds, double-click: all of a type) · Right-click: move / attack / fire powers & specials / rally · Hold right-click & drag: line up units (nothing selected: scroll camera) · Right-click your building / transport / tunnel: go in · Get out: right-click the selected transport (Alt+right-click a spot: drive there, unload), or the ground with a held building / tunnel selected · F then right-click: attack-move · G then right-click: defend area · X: stop · R: retreat · Ctrl+right-click: force-fire · Alt+right-click: waypoint · Ctrl+A: army · Q: rotate view (hold + mouse; tap: 45°; Home: north) · H: home · Wheel: zoom · Shift+wheel / PgUp PgDn: tilt · WASD/arrows: scroll · Esc: cancel / deselect';
// the on-screen hint follows the chosen mouse functions (the Standard preset has its own fixed text)
function hintText(){if(stdMouse())return HINT_STD;const L=leftOrders(),R=rightOrders(),P=[];
  P.push(L?'Left-click: select · with units selected, left-click ground to move, enemy to attack · build · fire powers · Shift+click: add':'Left-click or drag: select · build (click empty ground to deselect or cancel armed attack)');
  P.push('Double-click: all of a type');P.push((L?'Ctrl+click':'Ctrl+right-click')+': force-fire · '+(L?'Alt+click':'Alt+right-click')+': waypoint');
  P.push((L?'F then left-click':'F then right-click')+': attack-move · '+(L?'G then left-click':'G then right-click')+': defend area · X: stop');P.push('R: retreat');
  P.push(R?'Right-click: move / attack / fire powers / rally':'Right-click: deselect / cancel');
  const nm={line:'line up units',scroll:'rapid scroll',box:'box-select'},U=nm[SET.mRDU],N=nm[SET.mRDN]||'nothing';P.push('Right-drag: '+U+(N!==U?' (nothing selected: '+N+')':''));
  P.push('Get out: right-click your selected transport (Alt+right-click a spot: drive there, unload) · building or tunnel selected, right-click the ground');
  P.push('Ctrl+A: army · Q: rotate (hold + mouse) · H: home · Wheel: zoom · Arrows/WASD: scroll');return P.join(' · ');}
// the hint line speaks to what the player last used: touch wording after a tap, the active mouse scheme after a click
// (a touchscreen laptop switches back and forth)
function setHint(){const h=$('hint');if(h)h.textContent=TOUCHUI&&HINTDEV==='touch'?HINT_TOUCH:hintText();}
function hintDev(t){const d=t==='touch'?'touch':t==='mouse'?'mouse':null;if(d&&d!==HINTDEV){HINTDEV=d;setHint();}}
function mouseScheme(){setHint();CURST.k=null;try{cursorTick(true);}catch(_){}if(G)updateUI();}
// Keep the mouse inside the game window (PC, Abdullah 2026-10-28; Settings > Mouse, SET.mLock, default on). During a
// battle a mouse click on the battlefield takes the browser's Pointer Lock on the canvas: the system cursor is hidden and
// the game draws its own (#vcur, the same pictures as the contextual cursor), moved by movementX/Y and clamped to the
// window, so pushing against an edge scrolls the camera. While locked every mouse event gets the virtual position as
// clientX/Y (window, capture phase); over the command bar, minimap or ☰ button the press / release / click / wheel / hover
// are re-sent to the element under the virtual cursor, so the bar works as usual. Esc (the browser itself releases the
// lock), the ☰ menu, pause, settings and the end screen release it; the next click on the battlefield locks again.
// Never on touch, never in the menus; a browser that refuses the lock (or an embedding frame without allow-pointer-lock)
// simply keeps the normal cursor. Esc while locked only cancels the current mode (attack-move, guard, placement, power).
const MLOCK={on:false,x:0,y:0,self:false,escK:0,cap:null,down:null,hov:null,hovB:null,img:'',req:0,cx:null,cy:null,bad:0,broken:false};
const VCUR=document.createElement('div');VCUR.id='vcur';VCUR.hidden=true;VCUR.setAttribute('aria-hidden','true');
VCUR.style.cssText='position:fixed;left:0;top:0;width:32px;height:32px;z-index:2147483000;pointer-events:none;background:no-repeat 0 0/32px 32px;will-change:transform';
document.body.append(VCUR);
function mlockOk(){return !!G&&!G.over&&!RP.on&&!window.LOADING&&SET.mLock!==0&&$('menu').hidden&&!document.querySelector('.overlay:not([hidden])')&&!menuOpen();}
function mlockOff(){if(document.pointerLockElement){MLOCK.self=true;try{document.exitPointerLock();}catch(_){}}}
// (not under browser automation - the test harness stands in for the lock itself, see orch/controls.mjs - and not after a
// browser showed it does not really lock: the cursor kept moving freely with no movementX/Y)
function mlockReq(e){if(MLOCK.on||MLOCK.broken||e.pointerType!=='mouse'||!e.isTrusted||!mlockOk()||!cv.requestPointerLock||(navigator.webdriver&&!window.__mlockTest))return;
  MLOCK.x=e.clientX;MLOCK.y=e.clientY;MLOCK.req++;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{});}catch(_){}}
function mlockCancelModes(){if(!G)return;if(G.place||G.aim||G.uaim||G.amove||G.defm||G.lgM){G.place=null;G.aim=null;G.uaim=null;G._supDrag=null;G.amove=false;G.defm=false;G.lgM=null;try{updateUI();}catch(_){}}}
function vcurDraw(){if(!MLOCK.on)return;const k=mouse.in?CURST.k:'';let img,hx=2,hy=2;if(k&&CURD[k]){img=CURIMG[k];hx=CURD[k][0];hy=CURD[k][1];}if(!img){img=CURIMG.arrow;hx=CURD.arrow[0];hy=CURD.arrow[1];}
  if(img!==MLOCK.img){MLOCK.img=img;VCUR.style.backgroundImage=img?`url("${img}")`:'';}
  VCUR.style.transform=`translate(${MLOCK.x-hx}px,${MLOCK.y-hy}px)`;}
document.addEventListener('pointerlockchange',()=>{const on=document.pointerLockElement===cv;const was=MLOCK.on;MLOCK.on=on;VCUR.hidden=!on;document.body.classList.toggle('mlock',on);
  if(on){MLOCK.img='';MLOCK.cx=null;MLOCK.bad=0;mouse.x=MLOCK.x-cv.getBoundingClientRect().left;mouse.y=MLOCK.y-cv.getBoundingClientRect().top;mouse.in=true;CURST.k=null;try{cursorTick(true);}catch(_){}vcurDraw();}
  else{if(MLOCK.hovB)MLOCK.hovB.classList.remove('vhov');MLOCK.hov=MLOCK.hovB=null;MLOCK.cap=null;
    if(was&&!MLOCK.self&&performance.now()-MLOCK.escK>400)mlockCancelModes(); // Esc released it and the key itself never reached the page
    MLOCK.self=false;}});
document.addEventListener('pointerlockerror',()=>{MLOCK.on=false;VCUR.hidden=true;});
setInterval(()=>{if(MLOCK.on&&!mlockOk())mlockOff();},100);
function mlPatch(e,x,y){for(const [k,v] of [['clientX',x],['clientY',y],['pageX',x],['pageY',y],['x',x],['y',y]])try{Object.defineProperty(e,k,{value:v,configurable:true});}catch(_){}}
function mlSend(el,ty,e,x,y,bub){const o={bubbles:bub!==false,cancelable:true,composed:true,clientX:x,clientY:y,screenX:x,screenY:y,button:e.button||0,buttons:e.buttons||0,ctrlKey:e.ctrlKey,shiftKey:e.shiftKey,altKey:e.altKey,metaKey:e.metaKey,view:window};
  let ev;if(ty.startsWith('pointer'))ev=new PointerEvent(ty,Object.assign(o,{pointerId:e.pointerId||1,pointerType:'mouse',isPrimary:true}));else if(ty==='wheel')ev=new WheelEvent(ty,Object.assign(o,{deltaX:e.deltaX,deltaY:e.deltaY,deltaMode:e.deltaMode}));else ev=new MouseEvent(ty,o);
  el.dispatchEvent(ev);return ev;}
function mlHover(el,e,x,y){const old=MLOCK.hov;if(el===old)return;
  if(MLOCK.hovB){MLOCK.hovB.classList.remove('vhov');MLOCK.hovB=null;}
  if(old){mlSend(old,'pointerout',e,x,y);mlSend(old,'mouseout',e,x,y);for(let a=old;a&&a!==document.body&&!(el&&a.contains(el));a=a.parentElement){mlSend(a,'pointerleave',e,x,y,false);mlSend(a,'mouseleave',e,x,y,false);}}
  MLOCK.hov=el;if(el){const b=el.closest('button,.btn,a');if(b){b.classList.add('vhov');MLOCK.hovB=b;}mlSend(el,'pointerover',e,x,y);mlSend(el,'mouseover',e,x,y);for(let a=el;a&&a!==document.body&&!(old&&a.contains(old));a=a.parentElement){mlSend(a,'pointerenter',e,x,y,false);mlSend(a,'mouseenter',e,x,y,false);}}}
function mlEv(e){if(!MLOCK.on||!e.isTrusted)return;const ty=e.type;
  if(ty==='pointermove'){const cx=e.clientX,cy=e.clientY;if(!e.movementX&&!e.movementY&&MLOCK.cx!=null&&(cx!==MLOCK.cx||cy!==MLOCK.cy)){if(++MLOCK.bad>3){MLOCK.broken=true;mlockOff();}}else MLOCK.bad=0;MLOCK.cx=cx;MLOCK.cy=cy;}
  if((ty==='pointermove'||(ty==='mousemove'&&!window.PointerEvent))&&!camRotMouse(e.movementX||0)){MLOCK.x=Math.max(0,Math.min(innerWidth-1,MLOCK.x+(e.movementX||0)));MLOCK.y=Math.max(0,Math.min(innerHeight-1,MLOCK.y+(e.movementY||0)));}
  const x=MLOCK.x,y=MLOCK.y;mlPatch(e,x,y);
  if(ty==='contextmenu'){e.preventDefault();e.stopImmediatePropagation();return;}
  const under=document.elementFromPoint(x,y);let el=MLOCK.cap||under;
  if(ty==='pointerdown')MLOCK.cap=MLOCK.down=el;
  if(ty==='mouseup'||ty==='pointerup')setTimeout(()=>{MLOCK.cap=null;},0);
  const onCv=!el||el===cv;
  if(ty==='pointermove'||ty==='mousemove'){mouse.in=!!under&&under===cv&&!MLOCK.cap||MLOCK.cap===cv;mlHover(onCv?null:under,e,x,y);vcurDraw();}
  if(onCv)return; // the battlefield: the game's own handlers run with the virtual position
  e.stopImmediatePropagation();
  if(ty==='wheel'){e.preventDefault();const w=mlSend(el,'wheel',e,x,y);if(!w.defaultPrevented)for(let a=el;a;a=a.parentElement){const cs=getComputedStyle(a);if(/(auto|scroll)/.test(cs.overflowY+cs.overflowX)&&(a.scrollHeight>a.clientHeight||a.scrollWidth>a.clientWidth)){a.scrollBy(e.deltaX,e.deltaY);break;}}return;}
  if(ty==='click'||ty==='dblclick'||ty==='auxclick'){const d=MLOCK.down;if(d&&(d===under||d.contains(under)||under&&under.contains(d)))mlSend(under||d,ty,e,x,y);return;}
  mlSend(el,ty,e,x,y);}
for(const t of ['pointerdown','pointermove','pointerup','mousedown','mousemove','mouseup','click','dblclick','auxclick','contextmenu','wheel'])window.addEventListener(t,mlEv,{capture:true,passive:false});
cv.addEventListener('pointerdown',mlockReq);
function openSettings(){try{myUI();}catch(e){}syncSettings();$('settings').hidden=false;}
if($('openSettings'))$('openSettings').onclick=openSettings;if($('aSet'))$('aSet').onclick=openSettings;if($('sDone'))$('sDone').onclick=()=>{$('settings').hidden=true;};
syncSettings();setTimeout(applyGfx,0);
// Pause and quit. Single player and skirmish vs AI pause the whole battle; in multiplayer the battle keeps running for
// everyone else, so the menu opens without stopping time and says so.
function togglePause(on){if(!G||G.over||window.LOADING)return;const mp=MODE!=='single';if(on==null)on=!(G.paused||!$('pauseOv').hidden);
  if(on){if(!mp){G.paused=true;try{if(AU.ctx&&AU.ctx.state==='running')AU.ctx.suspend();}catch(e){}try{if(window.speechSynthesis)speechSynthesis.pause();}catch(e){}}
    $('pauseSub').textContent=mp?'Multiplayer battles cannot be paused - the battle continues while this menu is open.':'The battle is on hold. Nothing moves until you resume. (P or Esc to resume)';$('resumeBtn').textContent=mp?'Back to battle':'Resume';{const sv=$('svSave');if(sv)sv.hidden=mp;}$('pauseOv').hidden=false;}   /* no Save game in multiplayer (Abdullah 2026-11-14 23:13) */
  else{G.paused=false;$('pauseOv').hidden=true;try{if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();}catch(e){}try{if(window.speechSynthesis)speechSynthesis.resume();}catch(e){}last=performance.now();}
  syncPause();}
function askRestart(){if(!G)return;if(MODE!=='single'){pushLog('Multiplayer battles cannot be restarted - quit and start a new one.','w');return;}askQuit();G.restartAsk=true;$('quitOv').querySelector('h1').textContent='Restart this battle?';$('quitSub').textContent='The battle starts over with the same nations, map and settings.';$('quitYes').textContent='Restart';}
function askQuit(){if(!G)return;G.restartAsk=false;$('quitOv').querySelector('h1').textContent='Quit this battle?';$('quitYes').textContent='Quit to main menu';if(MODE==='single'&&!G.over&&!G.paused){G.paused=true;G.qPause=true;try{if(AU.ctx&&AU.ctx.state==='running')AU.ctx.suspend();}catch(e){}}$('pauseOv').hidden=true;$('quitSub').textContent=MODE==='single'?"The battle will end and you'll return to the main menu.":'You will leave the multiplayer battle; your army will be left without a commander.';$('quitOv').hidden=false;}
function quitGame(){$('quitOv').hidden=true;$('pauseOv').hidden=true;$('end').hidden=true;for(const id of ['sbx','qpow','t10Bar','t10LmBtn','asymToggleBtn','asymDrawer','asymBar','zhPow','fuiCompass','fuiTicker']){const el=$(id);if(el)el.hidden=true;}QPSIG='';if(typeof ASYM_UI==='object'&&ASYM_UI)ASYM_UI.open=0;document.body.classList.remove('inSandbox','sbFolded');try{if(typeof voReset==='function')voReset();}catch(e){}try{if(AU.ctx&&AU.ctx.state==='suspended')AU.ctx.resume();}catch(e){}try{if(window.speechSynthesis){speechSynthesis.cancel();}}catch(e){}
  if(G){G.over=true;G.paused=false;}menuOpen(false);syncPause();$('menu').hidden=false;if(MODE!=='single')leaveNet();MODE='single';ME=0;G=null;try{if(typeof ytOnQuit==='function')ytOnQuit();else if(typeof ytStop==='function')ytStop();}catch(e){}renderGames();}
$('aPause').onclick=()=>togglePause();$('aQuit').onclick=askQuit;$('resumeBtn').onclick=()=>togglePause(false);$('pQuit').onclick=askQuit;$('quitYes').onclick=()=>{const rs=G&&G.restartAsk;quitGame();if(rs){initAudio();startSingle();}};$('aRestart').onclick=askRestart;$('pRestart').onclick=askRestart;
/* ---------- command bar: ☰ menu, fold handle (phones), tactical-map button while folded ---------- */
function syncPause(){const p=!!(G&&G.paused&&!G.over);for(const id of ['aPause','aPauseM']){const b=$(id);if(!b)continue;b.textContent=p?'▶ Resume':'❚❚ Pause';b.classList.toggle('pz',p);b.title=p?'Resume the battle (P)':'Pause the battle (P)';}}
function menuOpen(v){const m=$('amenu'),b=$('aMenu');if(!m)return false;if(v==null)return !m.hidden;m.hidden=!v;if(b)b.setAttribute('aria-expanded',v?'true':'false');if(v){syncPause();ctipHide();}return !!v;}
if($('aMenu')){$('aMenu').onclick=e=>{e.stopPropagation();menuOpen(!menuOpen());};
  // a tap or click anywhere outside the menu closes it (and does nothing else, so a stray tap can't order units)
  document.addEventListener('pointerdown',e=>{if(!menuOpen())return;const m=$('amenu');if(m.contains(e.target)||$('aMenu').contains(e.target))return;menuOpen(false);if(e.target===cv){e.stopPropagation();e.preventDefault();}},true);
  // Pause, Settings, Restart and Quit close the menu; the sound switches keep it open to flip several in a row
  for(const id of ['aSet','aRestart','aQuit'])$(id).addEventListener('click',()=>menuOpen(false));
  $('aPauseM').onclick=()=>{menuOpen(false);togglePause();};}
// the bar's height, for things that float just above it (unit orders on phones, button descriptions)
function barH(){const sd=$('side');if(!sd)return;const h=sd.hidden?0:Math.round(sd.getBoundingClientRect().height);if(barH._h!==h){barH._h=h;document.documentElement.style.setProperty('--barh',h+'px');if(typeof cvRectInv==='function')cvRectInv();}}
try{new ResizeObserver(es=>{const sd=$('side'),e=es&&es[0];if(!sd)return;const h=sd.hidden?0:Math.round((e&&e.borderBoxSize&&e.borderBoxSize[0]?e.borderBoxSize[0].blockSize:e&&e.contentRect?e.contentRect.height:sd.getBoundingClientRect().height));if(barH._h!==h){barH._h=h;document.documentElement.style.setProperty('--barh',h+'px');if(typeof cvRectInv==='function')cvRectInv();}}).observe($('side'));}catch(e){addEventListener('resize',barH);}
// phones: the handle folds the bar down to its top strip (money, tabs, pause, menu) and back; remembered on this device
function barMin(v){const sd=$('side');if(!sd)return false;if(v==null)return sd.classList.contains('min');v=!!v;sd.classList.toggle('min',v);if(!v)mapPeek(false);
  const g=$('barGrip');if(g){g.textContent=v?'▴':'▾';g.setAttribute('aria-expanded',v?'false':'true');g.title=v?'Show the command bar':'Fold the command bar down';}
  try{localStorage.setItem('ww3_barMin',v?'1':'0');}catch(e){}ctipHide();barH();return v;}
function mapPeek(v){const sd=$('side'),b=$('mmBtn');if(!sd)return;if(v==null)v=!sd.classList.contains('mmOn');sd.classList.toggle('mmOn',!!v);$('app').classList.toggle('mmpeek',!!v);if(b)b.setAttribute('aria-pressed',v?'true':'false');}
if($('barGrip'))$('barGrip').onclick=()=>barMin(!barMin());
if($('mmBtn'))$('mmBtn').onclick=()=>mapPeek();
{let m=false;try{m=localStorage.getItem('ww3_barMin')==='1';}catch(e){}if(m)barMin(true);}
// Test Range controls fold to their title so they don't cover the battlefield
if($('sbFold')){const sb=$('sbx'),f=v=>{sb.classList.toggle('fold',v);document.body.classList.toggle('sbFolded',v);$('sbFold').setAttribute('aria-expanded',v?'false':'true');};let v=false;try{v=localStorage.getItem('ww3_sbFold')==='1';}catch(e){}f(v);
  $('sbFold').onclick=()=>{const n=!sb.classList.contains('fold');f(n);try{localStorage.setItem('ww3_sbFold',n?'1':'0');}catch(e){}};}
$('quitNo').onclick=()=>{$('quitOv').hidden=true;if(G&&G.qPause){G.qPause=false;togglePause(false);}};
$('again').onclick=()=>{initAudio();try{if(NET.ownW!=null){wxSet(NET.ownW);NET.ownW=null;}}catch(e){}startSingle();};$('change').onclick=()=>{$('end').hidden=true;$('menu').hidden=false;if(MODE!=='single')leaveNet();MODE='single';ME=0;G=null;try{kcReset();}catch(e){}renderGames();};

/* ---------- kill-cam: at match end, a short replay of the battle's biggest moment ---------- */
// While a battle runs, four times a second this screen notes where every unit and building is (7 numbers each, about
// 12 s kept) and every battle effect it plays (shots, explosions, deaths). Each death the player's side could see adds
// the unit's cost to a running "value destroyed" tally, and the 8-second stretch with the most is kept (it only shares
// the notes already taken, nothing is copied each frame). When the match ends, that stretch is played back through the
// normal 3D view with stand-in copies of the units - the battle's own units and state are never changed (the swap below
// lasts for one synchronous draw and is put back before anything else can run). Then the score screen, with a button
// that saves the best frame as a PNG for sharing.
const KC={G:null,on:false,lt:-9,snaps:[],fx:[],fh:0,deaths:[],best:null,shot:null,url:null,ms:0,n:0,R:null};
const KC_SPAN=9,KC_DT=.25,KC_TAIL=1.2;
function kcOff(){return !!(navigator.webdriver&&!window.__killcam)||!!(G&&G.headless);}
function kcReset(){if(KC.url)try{URL.revokeObjectURL(KC.url);}catch(e){}try{hlReset();}catch(e){}Object.assign(KC,{G,lt:-9,snaps:[],fx:[],fh:0,deaths:[],best:null,shot:null,url:null,ms:0,n:0});const a=$('kcSave');if(a)a.hidden=true;}
function kcFx(type,args){if(!G||G.over||KC.on||kcOff())return;if(KC.G!==G)kcReset();const t=G.t;KC.fx.push([t,type,args]);
  if(type==='die'){const [id,x,y,ki,isB,team]=args,k=KINDS[ki];const v=(isB?STRUCT[k]&&STRUCT[k].cost:BASE[k]&&BASE[k].cost)||150;
    let seen=team!=null&&ally(team,ME);const S=KC.snaps[KC.snaps.length-1];
    if(!seen&&S){for(let i=0;i<S.e.length;i++)if(S.e[i].id===id){seen=(S.f[i*7+6]&1)>0;break;}}
    if(seen)KC.deaths.push({t,v,x,y});}
  try{hlFx(type,args);}catch(e){}}
function kcRec(force){try{if(kcOff()||!G)return;if(KC.G!==G)kcReset();const t=G.t;if(!force&&t-KC.lt<KC_DT&&t>=KC.lt)return;KC.lt=t;const w0=performance.now();
  const E=[];for(const e of G.ents)if(!e.dead)E.push(e);const n=E.length,f=new Float32Array(n*7);
  for(let i=0;i<n;i++){const e=E[i],j=i*7;f[j]=e.x;f[j+1]=e.y;f[j+2]=e.va??e.ang??0;f[j+3]=e.tang??NaN;f[j+4]=e.hp;f[j+5]=e.built??1;f[j+6]=(e.vis?1:0)|(e.landed?2:0);}
  KC.snaps.push({t,e:E,f});const old=t-KC_SPAN-1.5;while(KC.snaps.length&&KC.snaps[0].t<old)KC.snaps.shift();
  const F=KC.fx;while(KC.fh<F.length&&F[KC.fh][0]<old)KC.fh++;if(F.length-KC.fh>40000)KC.fh=F.length-40000;if(KC.fh>4096){F.splice(0,KC.fh);KC.fh=0;}
  while(KC.deaths.length&&KC.deaths[0].t<t-14)KC.deaths.shift();
  if(!force)kcEval(t-KC_SPAN+1.5,t-.5,t-KC_SPAN,t);
  try{hlTick(t);}catch(e){}
  KC.ms+=performance.now()-w0;KC.n++;}catch(e){if(!KC.err){KC.err=1;console.warn('kill-cam record',e);}}}
// keep [t0,t1] if the deaths seen in [a,b] add up to more value than the best stretch so far
function kcEval(a,b,t0,t1){let sc=0,sx=0,sy=0,pk=null;for(const d of KC.deaths)if(d.t>=a&&d.t<=b){sc+=d.v;sx+=d.x*d.v;sy+=d.y*d.v;if(!pk||d.v>pk.v)pk=d;}
  if(!pk||sc<300||KC.best&&sc<=KC.best.score)return;const snaps=KC.snaps.filter(s=>s.t>=t0-.3&&s.t<=t1);if(snaps.length<4)return;
  const fx=[];for(let i=KC.fh;i<KC.fx.length;i++){const v=KC.fx[i];if(v[0]>=snaps[0].t&&v[0]<=t1)fx.push(v);}
  KC.best={score:sc,t0:snaps[0].t,t1,cx:sx/sc,cy:sy/sc,peak:pk,snaps,fx};}
const kcAng=(a,b,u)=>{const d=Math.atan2(Math.sin(b-a),Math.cos(b-a));return a+d*u;};
function kcEls(){if($('kcOv'))return;const st=document.createElement('style');st.textContent=`
#kcOv{position:fixed;inset:0;z-index:80;cursor:pointer;opacity:0;transition:opacity .45s ease;-webkit-tap-highlight-color:transparent}#kcOv.on{opacity:1}
#kcOv .kcBar{position:absolute;left:0;right:0;height:9vh;background:#000}#kcOv .kcBar.t{top:0}#kcOv .kcBar.b{bottom:0;height:calc(var(--barh,0px) + 7vh)}
#kcOv .kcTag{position:absolute;left:max(16px,3vw);top:calc(9vh + 12px);color:#fff;font:500 13px/1.35 system-ui,sans-serif;text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.6)}
#kcOv .kcTag b{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:700;letter-spacing:.16em;color:#ffd27a}
#kcOv .kcTag b:before{content:"";width:9px;height:9px;border-radius:50%;background:#e04a3a;box-shadow:0 0 6px #e04a3a}
#kcOv .kcTag span{opacity:.9;letter-spacing:.03em}
#kcSkip{position:absolute;right:max(16px,3vw);bottom:calc(var(--barh,0px) + 7vh + 12px);min-height:44px;padding:0 20px;border-radius:6px;border:1px solid rgba(255,255,255,.45);background:rgba(10,12,10,.6);color:#fff;font:600 15px system-ui,sans-serif;letter-spacing:.06em;cursor:pointer}
#kcSkip:hover{background:rgba(40,44,38,.8)}
body.kcOn #stage>*:not(#cv),body.kcOn #side{visibility:hidden!important}
#kcSave{text-decoration:none;display:inline-flex;align-items:center;justify-content:center}#kcSave[hidden]{display:none}`;document.head.append(st);
  const o=document.createElement('div');o.id='kcOv';o.hidden=true;o.innerHTML='<div class="kcBar t"></div><div class="kcBar b"></div><div class="kcTag"><b>BATTLE REPLAY</b><span id="kcSub"></span></div><button id="kcSkip" type="button">Skip ▸</button>';
  o.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();kcSkip();});o.addEventListener('contextmenu',e=>e.preventDefault());document.body.append(o);
  // Esc, Space or Enter skips; every other key is held back so nothing reaches the (finished) battle's hotkeys
  addEventListener('keydown',e=>{if(!KC.on)return;e.preventDefault();e.stopImmediatePropagation();if(e.key==='Escape'||e.key===' '||e.key==='Enter')kcSkip();},true);}
function kcSaveBtn(){let a=$('kcSave');if(a)return a;const row=$('again')&&$('again').parentNode;if(!row)return null;a=document.createElement('a');a.id='kcSave';a.className='big ghost';a.hidden=true;a.textContent='Save screenshot';
  if(!('download' in a))a.target='_blank';   // no download support: the picture opens in a new tab (long-press to save)
  row.insertBefore(a,$('change'));return a;}
function kcSkip(){if(KC.on&&KC.R){KC.R.skip=true;KC.R.skipAll=true;}}
function kcStart(done){if(kcOff()||KC.G!==G||!R3||window.GLLOST)return false;kcRec(true);const t=G.t;kcEval(t-KC_SPAN+1,t,t-KC_SPAN,t);
  // highlights (08e): up to three of the match's best moments in a row; with none noted, the single biggest fight as before
  let L=[];try{hlFlush();L=hlPick();}catch(e){console.warn('highlights',e);}
  if(!L.length){const B=KC.best;if(!B||B.snaps.length<4)return false;L=[B];}
  KC.fin=done;const go=i=>kcPlay(L[i],i,L.length,i>=L.length-1?done:()=>go(i+1));return go(0);}
function kcPlay(B,pi,pn,done){
  kcEls();const N=B.snaps.length,T=new Map();
  B.snaps.forEach((S,k)=>{for(let i=0;i<S.e.length;i++){const e=S.e[i];let tr=T.get(e.id);
    if(!tr){tr={g:Object.assign({},e,{dead:false,ox:null,oy:null,mv:-99,mvC:0,lx:undefined,ly:undefined,lastFire:-9}),d:new Float32Array(N*7).fill(NaN),gone:false};T.set(e.id,tr);}
    tr.d.set(S.f.subarray(i*7,i*7+7),k*7);}});
  // wrecks and fallen soldiers from the whole battle are set aside while the replay runs, then put back
  const hide=[];for(const L of [WRECKS,BODIES])for(const w of L.splice(0)){SCN.remove(w.o);hide.push([L,w]);}const wq=WRECKQ.splice(0);
  const cs={x:cam.x,y:cam.y,dist:cam.dist,tilt:cam.tilt,tx:cam.tx,ty:cam.ty,td:cam.td,_xl:cam._xl,_yl:cam._yl,_dl:cam._dl};
  KC.R={B,T,times:B.snaps.map(s=>s.t),rt:B.t0,k:0,fi:0,done,cs,hide,wq,G,skip:false,shot:false,more:pi<pn-1,skipAll:false};KC.on=true;if(pi===0)KC.shot=null;if(B.top!==false)KC.shotLabel=B.label||'';try{if(pi===0)clipStart();}catch(e){}
  const m=Math.floor(B.peak.t/60),s=Math.floor(B.peak.t%60);$('kcSub').textContent=B.label?`${pn>1?'Highlight '+(pi+1)+' of '+pn+' · ':'Highlight · '}${B.label} · ${m}:${String(s).padStart(2,'0')}`:`Biggest moment of the battle · ${m}:${String(s).padStart(2,'0')} · $${Math.round(B.score).toLocaleString('en-US')} destroyed`;
  document.body.classList.add('kcOn');const o=$('kcOv');o.hidden=false;setTimeout(()=>o.classList.add('on'),30);return true;}
function kcCam(R){const B=R.B,P=B.peak,len=B.t1+KC_TAIL-B.t0,p=Math.max(0,Math.min(1,(R.rt-B.t0)/len)),q0=Math.max(0,Math.min(1,(R.rt-B.t0)/Math.max(.5,P.t-B.t0))),q=q0*q0*(3-2*q0),e=p*p*(3-2*p);
  // a slow push-in from the middle of the action toward its biggest kill, the camera sinking lower as it goes
  cam.x=B.cx+(P.x-B.cx)*q*.7;cam.y=B.cy+(P.y-B.cy)*q*.7+30*(1-e);cam.dist=470-160*e;cam.tilt=-.03-.12*e;
  cam.tx=cam.x;cam.ty=cam.y;cam.td=cam.dist;cam._xl=cam.x;cam._yl=cam.y;cam._dl=cam.dist;}
function kcGrab(){try{cv.toBlob(b=>{if(b){KC.shot=b;kcCompose();}},'image/png');}catch(e){}}
function kcFrame(dt){const R=KC.R;if(!R||R.G!==G||!G){kcStop(false);return;}
  try{const B=R.B,sp=1-.6*Math.exp(-(((R.rt-B.peak.t)/.8)**2)),d=Math.min(.05,dt)*sp;R.rt+=d;   // slow motion around the biggest kill
    if(R.rt>=B.t1+KC_TAIL&&!R.skip){if(!R.shot)R.skip=true;else{kcStop(true);return;}}
    const ts=R.times;while(R.k<ts.length-2&&ts[R.k+1]<=R.rt)R.k++;const k=R.k,k1=Math.min(ts.length-1,k+1),u=k1>k?Math.max(0,Math.min(1,(R.rt-ts[k])/(ts[k1]-ts[k]))):0;
    const L=[];for(const tr of R.T.values()){if(tr.gone)continue;const D=tr.d,j=k*7,j1=k1*7;if(D[j]!==D[j])continue;   // NaN: not on the field at this moment
      const g=tr.g,h1=k1>k&&D[j1]===D[j1];let x=D[j],y=D[j+1],a=D[j+2],ta=D[j+3];
      if(h1){const dx=D[j1]-x,dy=D[j1+1]-y;g.mvC=dx*dx+dy*dy>.25?1:0;x+=dx*u;y+=dy*u;a=kcAng(a,D[j1+2],u);if(ta===ta&&D[j1+3]===D[j1+3])ta=kcAng(ta,D[j1+3],u);}else g.mvC=0;
      g.x=x;g.y=y;g.va=a;g.ang=a;g.tang=ta===ta?ta:undefined;g.hp=h1?D[j+4]+(D[j1+4]-D[j+4])*u:D[j+4];g.built=D[j+5];const fl=D[j+6];g.vis=(fl&1)>0;g.landed=(fl&2)>0;L.push(g);}
    const gE=G.ents,gT=G.t;G.ents=L;G.t=R.rt;
    try{const fx=B.fx;while(R.fi<fx.length&&fx[R.fi][0]<=R.rt){const v=fx[R.fi++],ty=v[1],a=v[2];if(ty==='die'||ty==='gone'){const tr=R.T.get(a[0]);if(tr)tr.gone=true;}const h=FXH_RAW[ty];if(h)try{h.apply(FXH,a);}catch(_){}}
      kcCam(R);renderFrame(d);if(!R.shot&&(R.rt>=B.peak.t+.35||R.skip)){R.shot=true;if(B.top!==false)kcGrab();}}
    finally{G.ents=gE;G.t=gT;}
    if(R.skip)kcStop(true);}catch(e){console.warn('kill-cam',e);kcStop(true);}}
function kcStop(ok){const R=KC.R;KC.on=false;try{if(!(R&&R.more&&!R.skipAll&&ok))clipStop();}catch(e){}KC.R=null;document.body.classList.remove('kcOn');const o=$('kcOv');if(o){o.classList.remove('on');o.hidden=true;}if(!R)return;
  try{for(const L of [WRECKS,BODIES])for(const w of L.splice(0))SCN.remove(w.o);for(const [L,w] of R.hide){L.push(w);SCN.add(w.o);}WRECKQ.length=0;WRECKQ.push(...R.wq);Object.assign(cam,R.cs);}catch(e){}
  if(ok&&R.G===G)try{(R.skipAll&&KC.fin?KC.fin:R.done)();}catch(e){}}
// the saved picture: the replay's best frame with a caption strip (result, nations, match time)
function kcCompose(){const b=KC.shot,B=KC.best;if(!b||!G)return;const u=URL.createObjectURL(b),im=new Image();
  im.onload=()=>{try{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);URL.revokeObjectURL(u);
    const W=c.width,H=c.height,s=Math.max(.6,H/720),bh=104*s,gr=x.createLinearGradient(0,H-bh,0,H);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.8)');x.fillStyle=gr;x.fillRect(0,H-bh,W,bh);
    const me=G.teams[ME],won=$('endt')?$('endt').textContent:'',m=Math.floor(G.t/60),sec=String(Math.floor(G.t%60)).padStart(2,'0');
    x.fillStyle='#fff';x.font=`700 ${28*s}px system-ui,sans-serif`;x.fillText(`WORLD WAR 3${won?' · '+won.toUpperCase():''}`,22*s,H-50*s);
    x.fillStyle='#e6dcc2';x.font=`500 ${17*s}px system-ui,sans-serif`;x.fillText(`${me.F.name} vs ${vsText()} · ${m}:${sec}${KC.shotLabel?' · '+KC.shotLabel:B?` · biggest moment: $${Math.round(B.score).toLocaleString('en-US')} destroyed`:''}`,22*s,H-20*s);
    c.toBlob(p=>{if(!p)return;if(KC.url)try{URL.revokeObjectURL(KC.url);}catch(e){}KC.url=URL.createObjectURL(p);const a=kcSaveBtn();if(!a)return;a.href=KC.url;a.download=`ww3-battle-${me.F.name.replace(/[^\w]+/g,'-')}-${Date.now()}.png`;a.hidden=false;},'image/png');}catch(e){console.warn('kill-cam picture',e);}};
  im.onerror=()=>URL.revokeObjectURL(u);im.src=u;}

let last=performance.now();
// FPS and ping readout (Settings > Show FPS & ping)
const FT=new Float32Array(900),_ftTmp=new Float32Array(900);let FT_N=0,FT_I=0;function lowPct(){if(FT_N<120)return 0;const s=_ftTmp.subarray(0,FT_N);s.set(FT.subarray(0,FT_N));s.sort();const n=Math.max(1,Math.floor(FT_N*.01));let t=0;for(let i=FT_N-n;i<FT_N;i++)t+=s[i];return n/t;}/* 1% low FPS: average of the slowest 1% of the last ~900 frames */
let _fpsT=0,_visResume=false,_fpsOn=false,_fpsOnT=-1e9;function fpsHud(){const now=performance.now();if(now-_fpsT<500)return;_fpsT=now;const el=$('fpsHud');if(!el)return;if(now-_fpsOnT>2000){_fpsOnT=now;let on=false;try{on=localStorage.getItem('ww3_fpsShow')==='1';}catch(e){}_fpsOn=on;}const hid=!_fpsOn||!G;if(el.hidden!==hid)el.hidden=hid;if(hid)return;
  const lp=lowPct(),tx=Math.round(QUAL.fps)+' FPS'+(lp?' · 1% low '+Math.round(lp):'')+(fxLv()?' · detail −'+fxLv():'')+(typeof QDRS!=='undefined'&&QDRS.s<1?' · res '+Math.round(QDRS.s*100)+'%':'')+(MODE==='client'&&NET.ping?' · ping '+Math.round(NET.ping)+' ms':MODE==='host'&&NET.pings&&Object.keys(NET.pings).length?' · ping '+Object.values(NET.pings).map(v=>Math.round(v)).join('/')+' ms':'');if(el.textContent!==tx)el.textContent=tx;}
function loop(now){if(window.__stopLoop)return;const _w0=performance.now();FJ.n=FJ.hold?(FJ.hold--,1):0;const ts=(typeof now==='number'&&now>0)?now:performance.now();if(_visResume||!(last>0)||ts<last)last=ts;const rawDt=Math.max(0,(ts-last)/1000);const dt=Math.min(.05,rawDt);last=ts;const vr=_visResume;_visResume=false;if(G&&!window.LOADING&&!document.hidden&&!vr){const qdt=rawDt<.5?rawDt:Math.min(rawDt,.25);qualTick(qdt);FT[FT_I]=qdt;FT_I=(FT_I+1)%900;if(FT_N<900)FT_N++;}
  try{if(G&&!G.over&&!G.paused){if(MODE==='client'){if(RP.on)rpTick(dt);else{clientTick(dt);if(NET.spec)specTick(dt);}}else{let sdt=dt;if(Math.abs(rawDt-1/60)<.0012)sdt=1/60;else if(Math.abs(rawDt-1/75)<.001)sdt=1/75;else if(Math.abs(rawDt-1/90)<.0009)sdt=1/90;else if(Math.abs(rawDt-1/120)<.0008)sdt=1/120;else if(Math.abs(rawDt-1/144)<.0007)sdt=1/144;else if(Math.abs(rawDt-1/165)<.0006)sdt=1/165;else if(Math.abs(rawDt-1/240)<.0005)sdt=1/240;const sd=sdt*GSPD;
    // fixed 60 Hz simulation decoupled from rendering: bounded accumulator prevents spiral of death while interpolating smoothly
    const ST=1/60;
    G.acc=Math.min(ST*3.5,(G.acc||0)+sd);let n=0;while(G.acc>=ST-1e-6&&n<3&&(n===0||performance.now()-_w0<24)){const es=G.ents;for(let i=0,len=es.length;i<len;i++){const e=es[i];if(!e.isB){e.ox=e.x;e.oy=e.y;e._ova=e.va;e._otang=e.tang;e._oalt=e.altK;}}simUpdate(ST);G.acc-=ST;n++;}if(n>0&&G.acc>=ST&&performance.now()-_w0>=24)G.acc=Math.min(G.acc,ST*1.5);if(G.acc>0&&G.acc<1e-4)G.acc=0;G.alpha=Math.max(0,Math.min(1,G.acc/ST));if(performance.now()-_w0>14||(n>=2&&performance.now()-_w0>12))FJ.n=1;/* a heavy or catch-up sim frame: periodic jobs wait for a lighter frame */}G.uiT-=dt;if(G.uiT<=0&&((performance.now()-_w0<18&&!FJ.n)||G.uiT<-.2)){G.uiT=.2;FJ.n++;updateUI();}}
    if(G)netTick(dt);
    if(G&&!G.over&&!RP.on)kcRec();
    if(G&&!G.over)try{rpRecTick();}catch(e){}
    if(G&&(TC.glide||TC.touch))tcTick(dt);
    if(G&&typeof mobRafTick==='function')mobRafTick(Math.min(.1,rawDt));
    if(G){if(KC.on)kcFrame(dt);else if(window.PHX&&PHX.on)PHX.frame(dt);else{scroll(Math.min(.25,rawDt));/* camera pan runs on real time (not the 0.05 s sim cap): slow frames no longer crawl the camera */renderFrame(dt);}}}catch(err){console.error(err);}
  if(!window.LOADING)QUAL.cost+=((performance.now()-_w0)/1000-QUAL.cost)*.05;fpsHud();
  try{if(typeof pqTick==='function'&&typeof pqLast==='number'&&now-pqLast>=120&&performance.now()-_w0<18&&(!FJ.n||now-pqLast>400)){FJ.n++;pqTick(now);}
    if(typeof pqPos==='function')pqPos();}catch(err){console.error(err);}   /* production badges follow the camera every frame (their contents still refresh ~8x a second) */
  requestAnimationFrame(loop);}
// Hosting from a hidden or minimized window. Browsers stop drawing frames for a page you can't see (requestAnimationFrame
// pauses completely, and ordinary timers slow to about once a second), and the host's browser runs the whole battle, so
// switching to another window used to freeze the match for every player until they dropped. While the host's page is
// hidden, a tiny background worker ticks the battle about 30 times a second instead: the simulation and the network keep
// running in real time and only the drawing is skipped. Solo games still pause when hidden, as before.
const HBG={w:null,iv:null,t:0};
function hbgNeeded(){return !!(G&&!G.over&&MODE==='host'&&NET.game&&NET.peers&&NET.peers.some((p,k)=>k!==ME&&p));}
function hbgStep(){if(!document.hidden||window.__stopLoop||!G){hbgStop();return;}const now=performance.now();const rawDt=Math.min(1,Math.max(0,(now-HBG.t)/1000));HBG.t=now;if(rawDt<=0)return;
  try{if(!G.over&&!G.paused&&MODE!=='client'){const ST=1/60;G.acc=Math.min(1,(G.acc||0)+rawDt*GSPD);let n=0;
      while(G.acc>=ST-1e-6&&n<8&&performance.now()-now<=18){const es=G.ents;for(let i=0,len=es.length;i<len;i++){const e=es[i];if(!e.isB){e.ox=e.x;e.oy=e.y;e._ova=e.va;e._otang=e.tang;e._oalt=e.altK;}}simUpdate(ST);G.acc-=ST;n++;}G.alpha=1;}
    netTick(rawDt);}catch(err){console.error(err);}}
function hbgStart(){if(HBG.w||HBG.iv)return;HBG.t=Math.max(last,performance.now()-50);
  let u=null;try{u=URL.createObjectURL(new Blob(['setInterval(function(){postMessage(0)},33)'],{type:'text/javascript'}));HBG.w=new Worker(u);HBG.w.onmessage=hbgStep;HBG.w.onerror=()=>{try{HBG.w.terminate();}catch(e){}HBG.w=null;if(!HBG.iv)HBG.iv=setInterval(hbgStep,33);};}
  catch(e){HBG.w=null;HBG.iv=setInterval(hbgStep,33);}finally{if(u)URL.revokeObjectURL(u);}}
function hbgStop(){const was=!!(HBG.w||HBG.iv);if(HBG.w){try{HBG.w.terminate();}catch(e){}HBG.w=null;}if(HBG.iv){clearInterval(HBG.iv);HBG.iv=null;}if(was){last=performance.now();if(G)G.acc=Math.min(.1,G.acc||0);}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&hbgNeeded())hbgStart();else{hbgStop();if(!document.hidden){_visResume=true;last=performance.now();if(MODE==='client'&&G&&!G.over&&typeof clientTabResume==='function')clientTabResume();}}});
// Hosting on battery: Windows lets a laptop slow down, dim and sleep much sooner on battery, which shows up as lag or
// dropped players for everyone in the match. Remind the host (once per match, and again if they unplug mid-match).
const HBAT={b:null,warned:null,asked:false};
function hbatCheck(){if(!(G&&!G.over))return;   /* every battle, not only hosting (Abdullah's RTX laptop on battery: 13 FPS and 0.3-0.5 s stalls, 2026-11-21) */const b=HBAT.b;
  if(!b){if(!HBAT.asked&&navigator.getBattery){HBAT.asked=true;navigator.getBattery().then(x=>{HBAT.b=x;x.addEventListener('chargingchange',hbatCheck);hbatCheck();}).catch(()=>{});}return;}
  if(b.charging){if(HBAT.warned===G)HBAT.warned=null;return;}
  if(HBAT.warned===G)return;HBAT.warned=G;
  try{pushLog(hbgNeeded()?"Your device is running this battle on battery. Plug your laptop in so it stays fast and awake for everyone in the match.":"Running on battery: Windows slows the graphics card and processor right down. Plug your laptop in for smooth play.",'w');}catch(e){}}
setInterval(hbatCheck,5000);
// Keep the screen, and with it the PC, awake during an online match (host or player), so a laptop doesn't drift off to
// sleep mid-battle and drop everyone. The browser only grants this while the game is on screen; it is let go after the match.
const WAKE={s:null,busy:false};
setInterval(async()=>{if(document.hidden&&hbgNeeded())hbgStart();
  const want=!!(G&&!G.over&&(MODE==='host'||MODE==='client')&&!document.hidden);
  if(want&&!WAKE.s&&!WAKE.busy&&navigator.wakeLock){WAKE.busy=true;try{const s=await navigator.wakeLock.request('screen');WAKE.s=s;s.addEventListener('release',()=>{if(WAKE.s===s)WAKE.s=null;});}catch(e){}WAKE.busy=false;}
  else if(!want&&WAKE.s){const s=WAKE.s;WAKE.s=null;try{await s.release();}catch(e){}}},2000);
new ResizeObserver(()=>resize()).observe(cv);
requestAnimationFrame(loop);netInit();

// Test range: the same Conditions picker, applied live (the range is never synced, so changing the sky mid-battle is safe).
function condLive(b){if(!G||!G.sandbox)return;b=condFit(b,condTheme(G.mapKey||setup.map,setup.w),G.seed);G.wxB=b;todSetup(b);const fx=[0,3,4].includes(b)?'clear':{6:'sandstorm',7:'rain',8:'snow'}[b];G.fixWx=fx;G.wx={k:fx,t:0,next:1e9};setup.w=wxJoin(b,wxSsn(setup.w));try{WXG=null;applyWeather(b);}catch(e){}sbCond();}
function sbCond(){const sb=$('sbx');if(!sb||!G)return;let r=$('sbCond');if(!r){r=document.createElement('div');r.id='sbCond';r.className='seg';r.style.cssText='flex-wrap:wrap;margin-top:6px';for(const c of CONDS){if(c.w<0)continue;const b=document.createElement('button');b.type='button';b.dataset.w=c.w;b.textContent=c.n;try{icoPut(b,{0:'sun',1:'sun',2:'cloud',3:'dusk',4:'moon',5:'dusk',6:'storm',7:'rain',8:'snow'}[c.w]||'sun');}catch(e){}b.onclick=()=>condLive(c.w);r.append(b);}const wx=$('t10WxSlot'),fb=$('sbFight');if(wx)wx.append(r);else if(fb&&fb.parentElement===sb)sb.insertBefore(r,fb);else sb.append(r);}
  const th=condTheme(setup.map,setup.w);r.querySelectorAll('button').forEach(b=>{const w=+b.dataset.w,fit=condFits(w,th);b.disabled=!fit;b.classList.toggle('on',w===G.wxB);b.title=fit?(CONDS.find(c=>c.w===w)||{}).t:'Does not fit this map';});}
function sbPanel(){const el=$('sbx');if(!el)return;el.hidden=!(G&&G.sandbox)||!!window.LOADING||!!G.over;document.body.classList.toggle('inSandbox',!el.hidden&&!(G&&G.over));if(el.hidden)return;document.body.classList.toggle('sbFolded',el.classList.contains('fold'));if(!$('sbCond'))sbCond();const D=G.teams[1];const b=$('sbFight');if(b){const dNames=['Easy','Normal','Hard','Brutal'];const mode=D.ai?'ai':D.fight?'defend':'passive';const tx=mode==='passive'?'Enemy: OFF (Passive)':mode==='defend'?'Enemy: ON · Defend':`Enemy: ON · ${dNames[D.ai.d??1]||'Normal'} AI`;if(b.dataset.tx!==tx){b.dataset.tx=tx;b.textContent=tx;try{icoHud();}catch(e){}}b.classList.toggle('on',mode!=='passive');b.dataset.mode=mode;}
  let n0=0,n1=0;for(let i=0;i<G.ents.length;i++){const e=G.ents[i];if(e.dead||e.isB)continue;if(e.team===0)n0++;else if(e.team===1)n1++;}
  const c=$('sbCount');if(c){const nt=`${n0} Blue · ${n1} Red`;if(c.textContent!==nt)c.textContent=nt;}}
if($('sbx')&&!$('sbNations')){const b=document.createElement('button');b.id='sbNations';b.type='button';b.textContent='Change nations…';b.title='Pick both nations (and the map) again and restart the range';$('sbx').insertBefore(b,$('sbCount'));}
if($('sbNations'))$('sbNations').onclick=()=>{if(G&&G.sandbox&&typeof mxTrOpen==='function')mxTrOpen(true);};
if($('sbTargets'))$('sbTargets').onclick=()=>{if(G&&G.sandbox){G._sbNoAuto=0;sandboxTargets();pushLog('New targets have arrived.','g');updateUI();}};
if($('sbFight'))$('sbFight').onclick=()=>{if(G&&G.sandbox){const D=G.teams[1];const on=!!(D.fight||D.ai);doAct({t:'t10',op:'sbAi',mode:on?'passive':(D._lastActiveMode||'ai'),d:D.sbDiff??1});updateUI();}};
if($('sbClear'))$('sbClear').onclick=()=>{if(G&&G.sandbox){doAct({t:'t10',op:'sbClearSide',tt:1});updateUI();}};


/* ---------- live news ticker ----------
Client-only and read-only: builds headlines from the battle messages this player already gets (pushLog) and from
team/weather state it can see, then scrolls them across a thin strip at the very top. Never touches the simulation. */
const TK={q:[],cur:0,G:null,seen:{},out:{},wx:'',loss:[],kill:[],on:true,el:null,txt:null,tm:0};
const TK_ADJ={OB:'Hamas',BI:'Desert',US:'American',TR:'Turkish',IL:'Israeli',EU:'European',FR:'French',DE:'German',PL:'Polish',AZ:'Azerbaijani',JO:'Jordanian',KD:'Kurdish',IT:'Italian',GR:'Greek',ES:'Spanish',UA:'Ukrainian',RU:'Russian',IR:'Iranian',SA:'Saudi',AE:'Emirati',PK:'Pakistani',IN:'Indian',CN:'Chinese',KP:'North Korean',KR:'South Korean',EG:'Egyptian',IQ:'Iraqi',SY:'Syrian',GB:'British',AU:'Australian',CA:'Canadian',DZ:'Algerian',MA:'Moroccan',NG:'Nigerian',ZA:'South African',ET:'Ethiopian',LY:'Libyan',SD:'Sudanese',JP:'Japanese',TW:'Taiwanese',PH:'Philippine',VN:'Vietnamese',ID:'Indonesian',TH:'Thai',KZ:'Kazakh',AF:'Afghan',OM:'Omani',CU:'Cuban',RS:'Hezbollah',DW:'Ansarallah'};
function tkAdj(code){return TK_ADJ[code]||'';}
function tkAdjName(name){for(const c in FACTIONS)if(FACTIONS[c].name===name)return tkAdj(c)||name;return name;}
function tkOwn(){try{return G.teams[ME].F.name;}catch(e){return 'Our';}}
function tkOwnAdj(){try{return tkAdj(G.teams[ME].F.code||G.teams[ME].fac)||tkOwn();}catch(e){return 'Allied';}}
function tkApply(){if(SET.tk===undefined)SET.tk=1;TK.on=SET.tk!==0;document.body.classList.toggle('tk',TK.on);if(!TK.on){TK.q.length=0;TK.cur=0;if(TK.el)TK.el.hidden=true;}}
function tkEl(){if(TK.el)return TK.el;const st=document.createElement('style');st.id='tkCss';st.textContent=`
#news{position:fixed;z-index:6;left:0;right:0;top:0;height:calc(21px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);display:flex;align-items:stretch;background:rgba(8,10,12,.72);border-bottom:1px solid rgba(255,255,255,.12);pointer-events:none;overflow:hidden;font:600 12.5px/21px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#f1f1ee;letter-spacing:.2px}
#news[hidden]{display:none}
#news b{flex:none;position:relative;z-index:1;margin:0;padding:0 9px;background:#c4161c;color:#fff;font-size:11px;letter-spacing:1px;box-shadow:2px 0 6px rgba(0,0,0,.5)}
#news .tkw{flex:1;position:relative;overflow:hidden;min-width:0}
#news .tkt{position:absolute;left:0;top:0;white-space:nowrap;will-change:transform;transform:translateX(100vw)}
@keyframes tkgo{from{transform:translateX(var(--w0))}to{transform:translateX(-100%)}}
body.tk #log{margin-top:22px}
@media (max-width:560px){#news{font-size:12px}}`;document.head.append(st);
  const d=document.createElement('div');d.id='news';d.hidden=true;d.setAttribute('aria-hidden','true');d.innerHTML='<b>BREAKING</b><div class="tkw"><span class="tkt"></span></div>';document.body.append(d);
  TK.el=d;TK.txt=d.querySelector('.tkt');TK.txt.addEventListener('animationend',()=>{TK.cur=0;TK.txt.style.animation='none';TK.el.hidden=!TK.q.length;tkNext();});return d;}
// pri: 2 = jumps the queue; the queue holds at most 5 and anything older than 30 s is dropped unread
let _tkRaf=0;
function tkHead(text,pri){if(!TK.on||!G||MODE==='replay')return;const now=performance.now();if(TK.seen[text]&&now-TK.seen[text]<25000)return;TK.seen[text]=now;
  const q=TK.q;q.push({t:text,at:now,p:pri||1});if(pri===2){q.sort((a,b)=>b.p-a.p||a.at-b.at);}
  while(q.length>5){let i=q.findIndex(h=>h.p<2);if(i<0)i=q.length-1;q.splice(i,1);}tkEl();
  if(!_tkRaf){_tkRaf=1;if(typeof requestAnimationFrame==='function')requestAnimationFrame(()=>{_tkRaf=0;tkNext();});else{_tkRaf=0;tkNext();}}}
function tkNext(){if(TK.cur||!TK.on)return;const now=performance.now();let h;while((h=TK.q.shift())&&now-h.at>30000);if(!h){if(TK.el)TK.el.hidden=true;return;}
  tkEl();TK.el.hidden=false;const t=TK.txt;t.textContent=h.t;const w=TK.el.querySelector('.tkw').clientWidth||600;t.style.setProperty('--w0',w+'px');
  const dur=Math.max(6,(w+t.offsetWidth)/(w<700?95:130));t.style.animation='none';void t.offsetWidth;t.style.animation=`tkgo ${dur}s linear 1 forwards`;TK.cur=1;TK.shown=(TK.shown||0)+1;TK.last=h.t;}
function tkCount(arr,n,win){const now=performance.now();arr.push(now);while(arr.length&&now-arr[0]>win)arr.shift();if(arr.length>=n){arr.length=0;return true;}return false;}
function tkReset(){TK.G=G;TK.q.length=0;TK.cur=0;TK.seen={};TK.out={};TK.wx='';TK.loss=[];TK.kill=[];if(TK.txt){TK.txt.style.animation='none';}if(TK.el)TK.el.hidden=true;clearInterval(TK.tm);TK.tm=setInterval(tkPoll,1000);}
function tkFeed(m,k){if(!G)return;if(TK.G!==G)tkReset();if(SET.tk===undefined||TK.el===null)tkApply();if(!TK.on||!m||(k&&k.length===2&&k[0]==='v'&&m!=='Unit lost.'))return;let r;const own=tkOwnAdj();
  if(m==='Unit lost.'||/^The .+ was destroyed with \d+ aboard/.test(m)){if(tkCount(TK.loss,6,60000))tkHead(`Heavy losses for ${own} forces: six more units lost in a minute`,1);return;}
  if(m==='Our base is under attack!')return tkHead(`${own} base under enemy assault`,2);
  if(r=/^Warning: enemy (.+) inbound/.exec(m))return tkHead(`ALERT: enemy ${r[1]} inbound on ${own} positions`,2);
  if(r=/^Enemy (.+) used (.+)\.$/.exec(m))return tkHead(`${tkAdjName(r[1])} forces unleash ${r[2]}`,2);
  if(r=/^(.+) launched\.$/.exec(m)&&k==='g')return tkHead(`${own} forces launch ${r[1]}`,2);
  if(r=/^Weather: ([^.]+)\./.exec(m)){const w=r[1].toLowerCase();return tkHead(w==='sandstorm'?'Sandstorm grounds jets over the battlefield':w==='blizzard'?'Blizzard sweeps the front, visibility near zero':w==='fog'?'Dense fog blankets the battlefield':w==='rain'?'Heavy rain turns the front to mud':`Weather change: ${r[1]}`,1);}
  if(m==='The weather is clearing.')return tkHead('Skies clearing over the battlefield',1);
  if(m==='Enemy attack force spotted moving out.')return tkHead(`Enemy attack force on the move toward ${own} lines`,2);
  if(/^Enemy .+ destroyed\.$/.test(m)){if(tkCount(TK.kill,8,60000))tkHead(`${own} forces press the attack: eight more enemy units destroyed`,1);return;}
  if(m==='An oil derrick was captured by the enemy!')return tkHead(`Oil derrick falls to the enemy, ${own} income down`,1);
  if(m==='One of our oil derricks was destroyed!')return tkHead(`${own} oil derrick destroyed`,1);
  if(/^Oil derrick (repaired and )?captured\.$/.test(m))return tkHead(`${own} forces seize an oil derrick`,1);
  if(/^Our infantry captured an abandoned enemy /.test(m))return tkHead(`${own} infantry capture an abandoned enemy ${m.replace(/^.*enemy (.+)!$/,'$1')}`,1);
  if(r=/^Capitulation in (\d+) seconds/.exec(m))return tkHead(`${own} faces capitulation in ${r[1]} seconds`,2);
  if(r=/^(.+) destroyed\.$/.exec(m)&&k==='w'&&!/^(Unit|Oil)/.test(m))return tkHead(`${own} ${r[1]} destroyed`,1);
  if(/^Our last tunnel was destroyed/.test(m))return tkHead(`${own} tunnel network destroyed, troops lost underground`,1);}
// public headlines the host sends to everyone ('hl' event): shown only to players on neither side, since the sides involved get their own news
function tkPublic(k,a,b,tx){try{if(!G||!TK.on||KC.on||MODE==='replay')return;const T=G.teams,inv=t=>t>=0&&T[ME]&&(t===ME||ally(t,ME));if(inv(a)||inv(b)||!T[a])return;
  const nm=t=>(T[t]&&(tkAdj(T[t].fac)||T[t].F.name))||'Enemy';
  if(k==='oil')tkHead(`${nm(a)} forces seize an oil derrick${b>=0&&T[b]?' from the '+nm(b)+' side':''}`,1);
  else if(k==='pow'&&tx)tkHead(`${nm(a)} forces unleash ${String(tx).slice(0,40)}`,2);}catch(e){}}
function tkPoll(){try{if(!G||!TK.on||TK.G!==G){if(!G||TK.G!==G)clearInterval(TK.tm);return;}
  for(const T of G.teams){if(T.reb||T.neutral)continue;if(T.out&&!TK.out[T.id]){TK.out[T.id]=1;const nm=T.F.name;tkHead(T.id===ME?`${tkOwn()} has capitulated`:`${nm} eliminated${T.whyOut?': '+String(T.whyOut).replace(/\.$/,''):''}`,2);}}
}catch(e){}}
if(typeof window!=='undefined'){window.__tk=TK;}
try{tkApply();}catch(e){}
/* (War news settings toggle removed with the ticker, 2026-11-14) */ if(0){const hd=[...document.querySelectorAll('#settings h2.sethd')].find(h=>/mouse/i.test(h.textContent));if(hd&&!$('sTk')){const lb=document.createElement('div');lb.className='label';lb.textContent='War news (headlines across the top + a small breaking-news picture-in-picture)';
  const sg=document.createElement('div');sg.className='seg';sg.id='sTk';for(const [v,t] of [['1','On'],['0','Off']]){const b=document.createElement('button');b.dataset.v=v;b.textContent=t;sg.append(b);}hd.before(lb,sg);}}
/* ---------- laneD D2 (first-time-player audit): with 54 nations the real start buttons were ~3700px down the menu.
   A quick-start row sits at the top (it just presses the real buttons below), and the nation list is a compact,
   scrollable grid (the chosen nation keeps its full card). ---------- */
(function(){const card=document.querySelector('#menu .card');if(!card||document.getElementById('quickGo'))return;
  const st=document.createElement('style');st.textContent='#pickP{max-height:330px;overflow-y:auto;padding-right:4px}#pickP .fac:not(.on) .dc,#pickP .fac:not(.on) .sp,#pickP .fac:not(.on) .sw{display:none}#pickP .fac:not(.on){padding:6px 8px;align-items:center}#quickGo button{font-size:15px;padding:10px 18px}';document.head.append(st);
  const row=document.createElement('div');row.id='quickGo';row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 2px';
  const defs=[['▶ Tutorial',/tutorial/i,'First time? A guided 10-minute battle.',false],['Battle',/^deploy vs ai/i,'A quick Battle vs the AI with the nation and map picked below.',true]];
  for(const [t,re,tip,ghost] of defs){const b=document.createElement('button');b.type='button';b.className='big'+(ghost?'':' ghost');b.textContent=t;b.title=tip;
    b.onclick=()=>{const tgt=[...document.querySelectorAll('#menu .mode button, #menu #tutorial')].find(x=>re.test((x.textContent||'').trim()));if(tgt){tgt.scrollIntoView({block:'center'});tgt.click();}};row.append(b);}
  const nl=card.querySelector('.label');if(nl&&nl.textContent.trim()==='Your nation')nl.textContent='Your nation (scroll the list — the Battlefield and start buttons are below)';
  const first=card.querySelector('.row');(first||card.querySelector('h1')).after(row);})();

/* ---------- first-time-player hints (Lane D2): hover text for menu buttons that had none (orch/newplayer.mjs lists them) ---------- */
(function(){const TIPS={'1':'Fight 1 computer opponent','2':'Fight 2 computer opponents','3':'Fight 3 computer opponents','5':'Fight 5 computer opponents','7':'Fight 7 computer opponents (needs a big map)','clear day':'Bright daylight, long sight','golden hour':'Warm low sun, long shadows','overcast':'Gray sky, soft light','build':'Build and repair your base buildings','units':'Train soldiers and vehicles','powers':'Special strikes and abilities with a cooldown','deploy vs ai':'Play one Battle against computer opponents: build your base from a Command Center and destroy every enemy building to win.','▶ watch a replay file':'Open a saved replay file (.json) from an earlier battle and watch it again.','🗺 map editor':'Draw your own battle map: terrain, resources and start positions.','join by code':'Type the invite code a friend sent you to join their online battle.','build':'Sidebar tab: buildings you can place in your base.','units':'Sidebar tab: soldiers and vehicles you can train.','powers':'Sidebar tab: special powers such as strikes and support, with cooldowns.','launch':'Fire the selected special power at the spot you click on the map.','medals':'Your achievements: medals earned in battles.'};
function fix(){if(typeof G!=='undefined'&&G&&!G.over&&$('menu')&&$('menu').hidden)return;try{for(const b of document.querySelectorAll('button')){if(b.title||b.closest('#panel,.orddock'))continue;const t=TIPS[(b.textContent||'').trim().toLowerCase()];if(t)b.title=t;}}catch(e){}}
setInterval(fix,2500);setTimeout(fix,500);})();

/* upgsimple: while placing a power-using building, a small label by the cursor shows your power after it is built (red when it would go LOW) */
function pwPlaceTip(k){let el=document.getElementById('pwPlaceTip');const n=k&&G&&G.battle?pwNeed(k):0;if(!n||!G||!G.teams[ME]){if(el)el.hidden=true;return;}
  if(!el){el=document.createElement('div');el.id='pwPlaceTip';el.style.cssText='position:fixed;z-index:60;pointer-events:none;font:700 12.5px system-ui,sans-serif;padding:5px 10px;border-radius:7px;background:rgba(14,20,24,.92);backdrop-filter:blur(8px);border:1px solid rgba(195,212,224,.22);box-shadow:0 6px 18px rgba(0,0,0,.5);text-shadow:0 1px 2px #000';document.body.append(el);}
  const p=pwrOf(ME),use=p.use+(n>0?n:0),make=p.make+(n<0?-n:0),red=use>make;el.hidden=false;el.dataset.low=red?'1':'0';el.style.color=red?'#ff6a5a':'#8fe39a';
  el.textContent='\u26A1 Power '+use+' / '+make+(red?' - LOW POWER, powered buildings switch off':'');el.style.left=Math.min(innerWidth-300,mouse.x+18)+'px';el.style.top=(mouse.y+18)+'px';}

/* ---------- Tactics UI: field repair, rubble clearing, low-altitude flight, vehicle damage readout ---------- */
const CRIT_NAME={1:'Tracks / wheels knocked out - cannot move',2:'Turret jammed - slow to aim and fire',4:'Engine on fire - burning and slower'};
function critText(c){const a=[];for(const b of [1,2,4])if(c&b)a.push(CRIT_NAME[b]);return a.join(' · ');}
const LOWSET=new Set();   // ids this player ordered to fly low (button label only; the host holds the real state)
function tactOwn(){return G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead);}
function tactKey(){}
function tactClr(){const ids=tactOwn().filter(u=>u.kind==='dozer').map(u=>u.id);if(!ids.length)return;doAct({t:'clr',ids});speak(1);sfxUI(500);pushLog('Clearing the nearest rubble.');}
function tactFix(){const ids=tactOwn().filter(u=>u.kind==='dozer').map(u=>u.id);if(!ids.length)return;doAct({t:'fix',ids});speak(1);sfxUI(500);}
function wallHintEl(){let h=document.getElementById('wallHint');if(!h){h=document.createElement('div');h.id='wallHint';h.style.cssText='position:fixed;z-index:54;left:50%;top:114px;transform:translateX(-50%);padding:7px 14px;border-radius:8px;background:linear-gradient(180deg,rgba(19,25,29,.95),rgba(11,15,18,.96));backdrop-filter:blur(10px);border:1px solid rgba(195,212,224,.22);border-top:2px solid #e8c252;box-shadow:0 10px 28px rgba(0,0,0,.55);color:#f2ecdc;font:600 13px/1.35 system-ui,sans-serif;pointer-events:none;text-align:center;max-width:min(640px,calc(100vw - 260px))';h.hidden=true;document.body.append(h);}return h;}
function tactRow(el,s){
  if(s.length===1&&!s[0].isB&&s[0].crit){const d=document.createElement('div');d.className='morale';d.innerHTML='<span class="ml" style="color:#ea8a5a">Damaged</span><span style="font-size:12px;opacity:.9">'+critText(s[0].crit)+'</span>';d.title='A Construction Vehicle (or the War Factory yard) repairs these.';el.append(d);}
  const own=tactOwn(),doz=own.filter(u=>u.kind==='dozer'),air=own.filter(u=>u.s.dom==='air'&&(u.s.cls==='heli'||u.s.cls==='jet'));if(!doz.length&&!air.length)return;
  const r=document.createElement('div');r.className='cmdrow tact';const mk=(t,ti,fn,on)=>{const b=document.createElement('button');b.textContent=t;b.title=ti;b.onclick=fn;if(on)b.classList.add('on');r.append(b);return b;};
  if(doz.length){if(G.rubN)mk('🧹 Clear rubble','Clear the nearest fallen building so tanks can pass again (idle Construction Vehicles do it on their own).',tactClr);
    mk('🔧 Fix vehicles','Repair knocked-out tracks, jammed turrets and engine fires on nearby vehicles (idle Construction Vehicles do it on their own).',tactFix);}
  if(air.length){const lowNow=air.some(u=>LOWSET.has(u.id));mk(lowNow?'⬆ Fly high':'⬇ Fly low','Nap of the earth: low flyers cannot be locked by long-range SAM sites, but guns and shoulder-fired AA hurt them 35% more. Aircraft also pop flares / chaff on their own against SAM missiles (4 charges, refilled when landed).',()=>{const v=lowNow?0:1;for(const u of air){if(v)LOWSET.add(u.id);else LOWSET.delete(u.id);}doAct({t:'low',ids:air.map(u=>u.id),v});sfxUI(520);updateUI();},lowNow);}
  const off=el.querySelector('.cmdrow.off');if(off)off.style.display='none';el.append(r);}

/* ---------- ONE HUD (integrate1, SYSTEMS.md "HUD"): a single top bar (money, income, supply, world opinion, alerts) + ONE alerts feed + an
   overlay switcher for the map / minimap layers. View-only: no sim state, nothing here is saved or synced. Every alert comes from pushLog()
   (the one log entry point), every overlay flag is read by the draw code it switches (OVL.*), so no second panel is ever needed. ---------- */
const OVL={sonar:true,mines:true};
const HUD_OV=[['sonar','Sonar','Submarine contacts on the map and minimap'],['mines','Mines','Mine markers on the map and minimap']];
const HUDS={al:[],unread:0,open:false,el:null,hm:null,hs:null,alBtn:null,ovBtns:null,g:null,t:0,sig:''};
function hudAlert(m,k){if(!G||!m||(k!=='bad'&&k!=='w'))return;if(HUDS.g!==G){HUDS.g=G;HUDS.al.length=0;HUDS.unread=0;}
  const last=HUDS.al[0];if(last&&last.m===m&&G.t-last.t<2)return;HUDS.al.unshift({m,k,t:G.t});if(HUDS.al.length>30)HUDS.al.length=30;if(!HUDS.open)HUDS.unread=Math.min(99,HUDS.unread+1);HUDS.t=0;}
function hudBuild(){if(HUDS.el&&HUDS.el.isConnected)return HUDS.el;let b=document.getElementById('hudBar');if(b){HUDS.el=b;return b;}b=document.createElement('div');b.id='hudBar';
  b.style.cssText='position:fixed;top:max(6px,env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:56;display:flex;gap:5px;align-items:center;padding:3px 7px;background:linear-gradient(180deg,rgba(16,22,26,.9),rgba(9,13,16,.92));backdrop-filter:blur(8px);border:1px solid rgba(195,212,224,.22);border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.45);font:600 13.5px/1.2 system-ui,sans-serif;color:#f4e9c2;text-shadow:0 1px 2px #000;white-space:nowrap;max-width:calc(100vw - 150px)';
  const st=document.createElement('style');st.textContent='#hudBar .hs{padding:3px 9px;border-radius:5px;background:rgba(255,255,255,.07)}#hudBar #hudS{cursor:pointer;border:1px solid transparent;transition:background .15s,border-color .15s}#hudBar #hudS:hover{background:rgba(255,255,255,.13)}#hudBar #hudS.on{background:rgba(77,220,106,.22);border-color:#4ddc6a}#hudBar #hudWx{color:#cfe3ea;background:rgba(111,143,153,.16);border:1px solid rgba(111,143,153,.38);font-size:12.5px;cursor:default}#hudBar button{display:inline-flex;align-items:center;justify-content:center;gap:4px;height:26px;font:600 13px system-ui,sans-serif;color:#cfd8c8;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);border-radius:5px;padding:0 8px;cursor:pointer}#hudBar button.on{background:rgba(111,178,255,.28);color:#fff;border-color:#6fb2ff}#hudBar #hudAl.hot{background:rgba(234,90,64,.35);border-color:#ea5a40;color:#fff}#hudFeed{position:fixed;top:44px;left:50%;transform:translateX(-50%);z-index:65;width:min(520px,calc(100vw - 160px));background:linear-gradient(180deg,rgba(19,25,29,.96),rgba(11,15,18,.97));backdrop-filter:blur(10px);border:1px solid rgba(195,212,224,.2);border-top:2px solid #e8c252;box-shadow:0 12px 32px rgba(0,0,0,.62);border-radius:9px;padding:8px 12px;font:500 13.5px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#dfe7ec;max-height:260px;overflow:auto}#hudFeed div{padding:5px 2px;border-bottom:1px solid rgba(255,255,255,.07)}#hudFeed div:last-child{border-bottom:0}#hudFeed .bad{color:#ff9a8a}#hudFeed .w{color:#f3cf65}';document.head.appendChild(st);
  b.innerHTML='<span class="hs" id="hudM"></span><span class="hs" id="hudS" hidden></span><span class="hs" id="hudWx" hidden></span><button id="hudAl" title="Alerts: missile strikes, sonar contacts and other warnings. Click to read the last ones.">&#9888; 0</button> <button id="hudHelp" title="How to play / interactive tutorial">?</button><span id="hudLy" style="position:relative"><button id="hudLyB" title="Map layers">Layers &#9662;</button><span id="hudOv" style="display:none;position:absolute;top:30px;right:0;flex-direction:column;gap:4px;padding:7px;background:linear-gradient(180deg,rgba(19,25,29,.96),rgba(11,15,18,.97));backdrop-filter:blur(10px);border:1px solid rgba(195,212,224,.2);border-top:2px solid #e8c252;border-radius:8px;box-shadow:0 10px 28px rgba(0,0,0,.58);z-index:65"></span></span>';
  document.body.appendChild(b);try{icoWatch();}catch(e){}const ov=b.querySelector('#hudOv');
  const ovBtns=[];for(const [k,n,t] of HUD_OV){const x=document.createElement('button');x.dataset.o=k;x.textContent=n;x.style.textAlign='left';x.title='Show or hide: '+t;x.onclick=()=>hudToggle(k);ov.appendChild(x);ovBtns.push(x);}
  const lb=b.querySelector('#hudLyB');lb.onclick=e=>{e.stopPropagation();ov.style.display=ov.style.display==='flex'?'none':'flex';};document.addEventListener('mousedown',e=>{if(ov.style.display==='flex'&&!e.target.closest('#hudLy'))ov.style.display='none';});
  b.querySelector('#hudHelp').onclick=()=>{if(typeof fhClose==='function')fhClose(false);if(typeof openDeviceTutorial==='function'){openDeviceTutorial();return;}HUDS.help=!HUDS.help;hudDeclutter();};
  b.querySelector('#hudAl').onclick=()=>{HUDS.open=!HUDS.open;if(HUDS.open){HUDS.unread=0;if(typeof fhClose==='function')fhClose(false);}HUDS.sig='';hudTick(true);};
  HUDS.el=b;HUDS.hm=b.querySelector('#hudM');HUDS.hs=b.querySelector('#hudS');HUDS.alBtn=b.querySelector('#hudAl');HUDS.ovBtns=ovBtns;return b;}
function hudToggle(k){OVL[k]=!OVL[k];HUDS.sig='';hudTick(true);}
function hudOn(k){return OVL[k]!==false;}
function hudTick(force){if(!G||!G.teams||!G.teams[ME]||G.over){const o=HUDS.el||document.getElementById('hudBar');if(o&&!o.hidden)o.hidden=true;const f=document.getElementById('hudFeed');if(f)f.remove();if(document.body.classList.contains('helpOn'))document.body.classList.remove('helpOn');return;}
  const n=performance.now(),age=n-HUDS.t;if(!force&&(age<250||(typeof FJ!=='undefined'&&FJ.n&&age<550)))return;HUDS.t=n;try{hudDeclutter();}catch(e){}if(HUDS.g!==G){HUDS.g=G;HUDS.al.length=0;HUDS.unread=0;HUDS.open=false;}
  const b=hudBuild();if(b.hidden)b.hidden=false;const T=G.teams[ME];
  const sb=!!G.sandbox,isTe=!sb&&G.battle&&!G.camp&&typeof ECON_TERR!=='undefined',inc=!sb&&!isTe&&typeof teamPassiveInc==='function'?teamPassiveInc(ME):0;
  const teG=isTe?(T.teGross|0):0,teU=isTe?(T.teUpkeep|0):0,teN=isTe?(T.teNet|0):0,teP=isTe?(T.teUpkeepPct|0):0;
  const sig=(sb?1:0)+'|'+(isTe?1:0)+'|'+Math.floor(T.credits)+'|'+inc+'|'+teG+'|'+teU+'|'+teN+'|'+teP+'|'+HUDS.unread+'|'+(HUDS.open?1:0)+'|'+HUDS.al.length+'|'+(OVL.sonar!==false?1:0)+(OVL.mines!==false?1:0);if(sig===HUDS.sig)return;HUDS.sig=sig;if(typeof FJ!=='undefined')FJ.n++;
  const hm=HUDS.hm||(HUDS.hm=b.querySelector('#hudM'));if(hm){const tx=isTe?('$'+Math.floor(T.credits).toLocaleString('en-US')+' (+$'+teN+'/10s)'):('$'+Math.floor(T.credits).toLocaleString('en-US')+(inc>0?' (+$'+inc+'/s)':''));if(hm.textContent!==tx)hm.textContent=tx;const tt=isTe?('Gross +$'+teG+'/10s · Upkeep -$'+teU+'/10s ('+teP+'%) · Net +$'+teN+'/10s'):('Money'+(inc>0?' (+$'+inc+'/s passive income)':'')+': oil derricks, quarries, mines and revenue centers pay it.');if(hm.title!==tt)hm.title=tt;}
  const s=HUDS.hs||(HUDS.hs=b.querySelector('#hudS'));if(s&&!s.hidden)s.hidden=true;
  const a=HUDS.alBtn||(HUDS.alBtn=b.querySelector('#hudAl'));if(a){const cnt=String(HUDS.unread||HUDS.al.length),tx='\u26A0 '+cnt;if(a.dataset.tx!==tx){a.dataset.tx=tx;const ic=a.querySelector(':scope>i.ic');if(ic){a.textContent=' '+cnt;a.prepend(ic);}else{a.textContent=tx;try{if(typeof icoPut==='function')icoPut(a,'alert');}catch(_){}}}const hot=!!HUDS.unread;if(a.classList.contains('hot')!==hot)a.classList.toggle('hot',hot);}   /* toggle, never overwrite: the icon pass adds .hasico (it sizes the alert icon) */
  const ovb=HUDS.ovBtns||(HUDS.ovBtns=[...b.querySelectorAll('#hudOv button')]);for(let i=0;i<ovb.length;i++){const x=ovb[i],on=!!hudOn(x.dataset.o);if(x.classList.contains('on')!==on)x.classList.toggle('on',on);}
  let f=document.getElementById('hudFeed');if(!HUDS.open){if(f)f.remove();}else{if(!f){f=document.createElement('div');f.id='hudFeed';document.body.appendChild(f);}
    const tp=(typeof topHudBottom==='function'?topHudBottom()+4:44)+'px';if(f.style.top!==tp)f.style.top=tp;
    f.innerHTML='';if(!HUDS.al.length){const d=document.createElement('div');d.textContent='No alerts yet.';f.appendChild(d);}
    for(let i=0,ml=Math.min(12,HUDS.al.length);i<ml;i++){const q=HUDS.al[i],d=document.createElement('div');d.className=q.k;const m=Math.max(0,Math.floor(G.t-q.t));d.textContent=(m<60?m+'s':Math.floor(m/60)+'m')+' ago · '+q.m;f.appendChild(d);}}}
const HD_KEYS=HUD_OV.map(q=>q[0]);
/* ---------- Edge alerts (idea 15): when something the alerts report happens OFF screen, a small arrow sits on the screen edge
   pointing at it for ~6 s; a click moves the camera there. ONE event source: pushLog(m,k,x,y) (every positioned log line: base under
   attack, troops under fire, unit lost, unit / building finished) and the team ping (FXH.mping) - any other display (the commander's
   radio) can read the same EDGE.last. View only: nothing here touches the simulation. Max 3, newest wins; Settings switch SET.edgeAl (default on), never over the command bar
   or the minimap (arrows stay inside the battlefield canvas, clear of the top bar and the bottom panels). ---------- */
const EDGE={a:[],el:null,g:null,last:null,rt:0,LIFE:6000,MAX:3};
/* the arrow carries the SAME icon as the radio line of that report (radKind, 09b-radio.js): one sign language for both displays */
const EDGE_K={atk:['⚠','#ff6a55','Under attack'],eye:['◉','#ffd27a','Enemy spotted'],lost:['✖','#ffb0a0','Unit lost'],done:['✔','#8fe38f','Ready'],plus:['✚','#8fc7ff','Reinforcements'],msg:['›','#d5ddd6','Report'],ping:['◆','#7fbcff','Ally ping']};
const EDGE_PR={atk:3,lost:2,eye:1};
function edgeKind(m,k){if(k==='ping')return 'ping';if(k==='r:lost')return 'lost';if(k==='r:base')return 'atk';let r='msg';try{r=radKind(m||'')[1];}catch(e){}return EDGE_K[r]?r:'msg';}
function edgeAlert(m,k,x,y){if(!G||SET.edgeAl===0||!(x>=0)||!(y>=0))return;if(EDGE.g!==G){EDGE.g=G;EDGE.a.length=0;}const kind=edgeKind(m,k),now=performance.now();
  EDGE.last={m,kind,x,y,t:now};                                                   // the one feed entry (radio / "jump to last alert" read this)
  const o=EDGE.a.find(q=>(q.kind==='ping')===(kind==='ping')&&Math.hypot(q.x-x,q.y-y)<320);   // same place: ONE arrow, the more urgent report wins (attack > loss > sighting > the rest)
  if(o){o.t=now;if((EDGE_PR[kind]||0)>=(EDGE_PR[o.kind]||0)){o.x=x;o.y=y;o.m=m;if(o.kind!==kind){o.kind=kind;if(o.b){o.b.remove();o.b=null;}}}return;}
  EDGE.a.unshift({m,kind,x,y,t:now,b:null});while(EDGE.a.length>EDGE.MAX){const d=EDGE.a.pop();if(d.b)d.b.remove();}}
function edgeGo(q){try{centerOn(q.x,q.y);}catch(e){}q.t=-1e15;}
const _edgeP={x:0,y:0,z:0},_edgePut=[0,0,0,0,0,0];
function edgeCss(){if(document.getElementById('edgeAlCss'))return;const st=document.createElement('style');st.id='edgeAlCss';st.textContent='#edgeAl{position:fixed;z-index:7;pointer-events:none;overflow:hidden}#edgeAl button{position:absolute;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;padding:0;border-radius:50%;border:2px solid var(--c);background:rgba(8,12,10,.82);color:var(--c);font:700 17px/30px system-ui,sans-serif;text-align:center;cursor:pointer;pointer-events:auto;box-shadow:0 1px 6px rgba(0,0,0,.6);will-change:transform}#edgeAl button.vhov,#edgeAl button:hover{background:rgba(40,50,44,.95)}#edgeAl button i{position:absolute;left:50%;top:50%;width:0;height:0;margin:-7px 0 0 -7px;border:7px solid transparent;border-left:11px solid var(--c);border-right:0;transform:rotate(var(--r)) translateX(22px);transform-origin:7px 7px;pointer-events:none}body.inMenu #edgeAl,body.phOn #edgeAl{display:none!important}';document.head.appendChild(st);}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',edgeCss);else edgeCss();}
function edgeTick(){const A=EDGE.a;if(!A.length&&!EDGE.el)return;const now=performance.now();
  const off=!G||G.over||SET.edgeAl===0||EDGE.g!==G||(window.PHX&&PHX.on)||(typeof KC!=='undefined'&&KC.on)||document.body.classList.contains('inMenu')||!CAM||window.LOADING;
  for(let i=A.length-1;i>=0;i--)if(off||now-A[i].t>EDGE.LIFE){if(A[i].b)A[i].b.remove();A.splice(i,1);}
  if(!A.length){if(EDGE.el&&EDGE._disp!==0){EDGE._disp=0;EDGE.el.style.display='none';}return;}
  edgeCss();let el=EDGE.el;if(!el){el=EDGE.el=document.createElement('div');el.id='edgeAl';document.body.appendChild(el);}
  /* avoid forced layout inside renderFrame: canvas rect only on resize, #log rect via ResizeObserver */
  if(!EDGE.rr||((EDGE.iw!==innerWidth||EDGE.ih!==innerHeight)&&now-EDGE.rt>250)){EDGE.rt=now;EDGE.iw=innerWidth;EDGE.ih=innerHeight;EDGE.rr=(typeof VW==='number'&&VW>0&&typeof VH==='number'&&VH>0)?{left:0,top:0,width:VW,height:VH}:(typeof cvRect==='function'?cvRect():cv.getBoundingClientRect());
    const rr=EDGE.rr,rk=rr.left+'|'+rr.top+'|'+rr.width+'|'+rr.height;if(EDGE._rk!==rk){EDGE._rk=rk;el.style.left=rr.left+'px';el.style.top=rr.top+'px';el.style.width=rr.width+'px';el.style.height=rr.height+'px';}}
  const lg0=EDGE._lgEl&&EDGE._lgEl.isConnected?EDGE._lgEl:(EDGE._lgEl=document.getElementById('log'));
  if(lg0&&!EDGE._lro&&typeof ResizeObserver==='function'){EDGE._lro=new ResizeObserver(()=>{EDGE._lrect=lg0.children.length?lg0.getBoundingClientRect():null;});EDGE._lro.observe(lg0);}
  if(!lg0||!lg0.children.length)EDGE._lrect=null;
  if(EDGE._disp!==1){EDGE._disp=1;el.style.display='block';}
  const r=EDGE.rr;
  const L=44,T=96,R=r.width-44,B=r.height-128,cx=(L+R)/2,cy=(T+B)/2,hw=(R-L)/2,hh=(B-T)/2;
  const lr=(lg0&&lg0.children.length)?(EDGE._lrect||{right:380,bottom:54+lg0.children.length*32}):null;let putN=0;   // keep clear of the radio feed and of each other
  for(let ai=0;ai<A.length;ai++){const q=A[ai],p=toScreen0(q.x,groundH(q.x,q.y),q.y,_edgeP);let vx=p.x-cx,vy=p.y-cy;if(p.z>1){vx=-vx;vy=-vy;}
    const on=p.z<=1&&p.x>=0&&p.x<=r.width&&p.y>=0&&p.y<=r.height;
    if(!q.b){const K=EDGE_K[q.kind],b=q.b=document.createElement('button');b.type='button';b.dataset.k=q.kind;b.style.setProperty('--c',K[1]);b.textContent=K[0];b.appendChild(document.createElement('i'));b.onclick=e=>{e.stopPropagation();edgeGo(q);};el.appendChild(b);q._disp=-1;}
    if(on){if(q._disp!==0){q._disp=0;q.b.style.display='none';}continue;}
    const k=1/Math.max(Math.abs(vx)/hw,Math.abs(vy)/hh,1e-6);let x=cx+vx*k,y=cy+vy*k;
    if(lr&&x<lr.right-r.left+26&&y<lr.bottom-r.top+26){x=L;y=lr.bottom-r.top+26;}
    for(let n=0;n<3;n++){let hit=-1;for(let j=0;j<putN;j+=2)if(Math.abs(_edgePut[j]-x)<40&&Math.abs(_edgePut[j+1]-y)<40){hit=j;break;}if(hit<0)break;if(x<=L+1||x>=R-1)y=_edgePut[hit+1]+(_edgePut[hit+1]>cy?-40:40);else x=_edgePut[hit]+(_edgePut[hit]>cx?-40:40);}
    if(putN<6){_edgePut[putN++]=x;_edgePut[putN++]=y;}
    const fade=Math.min(1,(EDGE.LIFE-(now-q.t))/600),ix=(x+.5)|0,iy=(y+.5)|0,op=fade>=.995?'1':fade.toFixed(2),rot=Math.atan2(vy,vx).toFixed(2)+'rad';
    if(q._disp!==1){q._disp=1;q.b.style.display='';}
    const tit=EDGE_K[q.kind][2]+': '+q.m+' - click to look';if(q._tit!==tit){q._tit=tit;q.b.title=tit;}
    if(q._op!==op){q._op=op;q.b.style.opacity=op;}
    if(q._ix!==ix||q._iy!==iy){q._ix=ix;q._iy=iy;q.b.style.transform=`translate3d(${ix}px,${iy}px,0)`;}
    if(q._rot!==rot){q._rot=rot;q.b.style.setProperty('--r',rot);}}}
/* ---------- What's new (one screen, newest first) ---------- */
const WHATS_NEW=[
 ['Zero Hour Visuals, IADS Network & Intuitive Command Pass', 'Brighter, readable terrain with crisp unit separation; dark-rimmed selection circles, aircraft ground shadows, and team-color HP pips; heavier glowing ballistic tracers, denser missile plumes, and battle-wide particle priority; regionally distinct Mobile Radar (CBR) hulls linking SAM/AA/Iron Domes within 480 m into an IADS (range boost, decoy bypass, SAM retargeting, +20% missile intercept), Active Radar Scan [E] cone exposing stealth, CIWS artillery intercepts, 3-beat tactical strike reports, green +$ bounty popups, rank-up gold shock rings & fanfare, idle dozer cycler, and General rank-up toast.'],
 ['Project Aurora Battle Pack: Firing-Port APCs, Tank Modules & HQ Jamming Domes', 'Differentiated vehicle inertia and suspension by weight; Mechanized APCs whose passengers shoot on the move and deploy 35s Field Repair Stations; per-tank Field Modules (RWS Pod, APS Cage, Command Relay); HQ Jamming Domes blocking enemy tactical powers unless countered with Counter-Jam Uplink; click-drag Corridor Artillery Barrage; On the Double production surge; White Phosphorus artillery shells; EW Mobility Jam pulses; Gunship Rocket Swarms; war-torn building ruins and tall smoke ground shadows.'],
 ['Zero Hour Battle Pack: Capture, Carriers & Bloc Superweapons', 'Infiltrators capture enemy buildings (training units from the original faction!) or hijack enemy tanks, ships & Aircraft Carriers; 4 unique Bloc superweapons (including steerable beam corridors and drone swarms); EW trucks emit an active microwave disruption beam & Sappers rig remote demo charges on bridges/chokes; coastal Bushehr Port map with live Carrier sorties; plus AI radio portraits.'],
 ['Test range: pick both nations','Test range now opens a small window: choose your nation, the target nation (it can be the same one) and a map, then Start. Inside the range, "Change nations…" in the Test range box restarts it with a new pair, no trip through the main menu.'],
 ['Battle runs on Generators','Build a Generator (Build tab, about the price of a Barracks) to power your electronic buildings: air defense, coastal missiles, the Strike Center, Radio & TV, the Airfield and your minimap radar. Your top bar shows power produced and used: green is fine, red means LOW POWER and those buildings go offline until you build another Generator or capture a map power plant. Barracks, War Factory, Depot and defense guns never need power. Blowing up enemy Generators is a real tactic.'],
 ['Every building has its own queue','Like Generals: infantry come only from a Barracks, vehicles from a War Factory, aircraft from an Airfield, ships from a Shipyard. Select the building to see what it can make and its own queue (progress bar on the first unit, ×3 badges). Click = add one, Shift+click = add five, right-click a queued icon = cancel one with a full refund. Two Barracks build two soldiers at the same time; each unit walks out of its own building to that building\'s rally point. With nothing selected the Units tab still works and picks the least busy building. A destroyed building refunds its queue. The old +50% speed for a second building is gone.'],
 ['One game: Battle','The game is now one game: Battle (Command Center, supply trucks, tech tree, destroy every enemy building). Conquest and the Grand campaign are gone. Every old battlefield is now a Battle map, and the main menu is Play · Multiplayer · Test range.'],
 ['The main menu shows your war','The main menu background now shows whatever Continue would take you back to: that battlefield with your front line drawn in.'],
 ['Every button says what it beats','Unit buttons now carry two small pictures: green = what this unit BEATS best, red = what it is most WEAK TO. Hold the mouse on a button for the full list with names. Point at an enemy unit (or select it) and the buttons that beat it light up green with "BEATS IT". The game works these out from the real damage, armor, range and price numbers against the nation you are fighting, so they are always true - the Encyclopedia and the Unit guide show the same.'],
 ['Commander\'s radio','Every report from the field - base under attack, enemy spotted, unit lost, building finished, a unit ready - is now one short line with a small icon at the top left of the battle (three lines at most, each fades after a few seconds). Lines marked with a small arrow know where it happened: click the line, or press Space, and the camera goes there. Settings has a switch for it.'],
 ['Edge alerts','When something happens away from where you are looking - your base or troops come under attack, a unit is lost, a unit or building is finished, a teammate pings the map - a small round marker with an arrow now sits on the edge of the screen pointing at it for about six seconds (three at most). Click it and the camera goes there. Settings has a switch for it.'],
 ['Cleaner sound','The sound is mixed properly now: even the biggest fight no longer crackles or distorts, unit voices stay clear over the guns (explosions and music step back a little while a soldier speaks), every button and menu item gives a soft click, and each battlefield has a quiet background of its own - dry desert wind, wind in the trees, or a thin winter howl - with the muffled thump of fighting elsewhere on the map.'],
 ['Morale styles','Every nation now fights with one of four styles: Zealous (slow to break, banners rally the faithful, heavier losses), Professional (steady under artillery, rally fast near officers), Home defenders (much braver on home turf) and Firepower-reliant (break sooner, but stronger fire support). The style shows on the nation pick screen and in the Encyclopedia.']];
function whatsNewPage(){const o=idOv('idNew',"What's new"),b=o.querySelector('.idbody');b.innerHTML='';for(const [h,t] of WHATS_NEW){const d=document.createElement('div');d.style.cssText='margin:10px 0;text-align:left';const a=document.createElement('div');a.style.cssText='font:700 17px system-ui,sans-serif;color:#f4e9c2';a.textContent=h;const p=document.createElement('div');p.style.cssText='font:500 15px/1.4 system-ui,sans-serif;color:#dfe5da';p.textContent=t;d.append(a,p);b.appendChild(d);}o.hidden=false;}
(function(){const op=document.getElementById('openSettings');if(op&&op.parentNode){const b=document.createElement('button');b.className='big ghost';b.style.cssText='font-size:15px;padding:7px 16px';b.textContent="What's new";b.onclick=whatsNewPage;op.parentNode.appendChild(b);}
})();
/* Battle HUD never shows over the menus (Abdullah 2026-11-06 19:52 photo: "Why do these buttons remain" — the top bar, alerts feed,
   Supply lines button and the battle banner stayed on screen after leaving a battle). One rule: while the main menu is open,
   body gets .inMenu and every battle-only overlay is hidden; nothing else changes. */
function hudMenuWatch(){const m=document.getElementById('menu');if(!m||hudMenuWatch.on)return;hudMenuWatch.on=1;
  const st=document.createElement('style');st.textContent='body.inMenu #log,body.inMenu #radPort,body.inMenu #hudBar,body.inMenu #hudFeed,body.inMenu #lgBtn,body.inMenu #cqBn,body.inMenu #swBanner,body.inMenu #wxchip,body.inMenu #sancB,body.inMenu #mournB,body.inMenu #townp,body.inMenu #ctip,body.inMenu #qptip,body.inMenu #zhPow,body.inMenu #zhPromo,body.inMenu #fhint,body.inMenu #tut,body.inMenu #tutHL,body.inMenu #pwPlaceTip{display:none!important}';document.head.appendChild(st);
  const sync=()=>document.body.classList.toggle('inMenu',!m.hidden);sync();new MutationObserver(sync).observe(m,{attributes:true,attributeFilter:['hidden']});}
if(typeof document!=='undefined'){if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hudMenuWatch);else hudMenuWatch();}

/* ---------- in-game confirm / text prompt (replaces browser confirm()/prompt(): no native dialogs in battles) ---------- */
function uiDialog(msg,opt,cb){const old=document.getElementById('uiDlg');if(old)old.remove();const d=document.createElement('div');d.id='uiDlg';
  d.style.cssText='position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;background:rgba(5,9,10,.62);backdrop-filter:blur(4px);font:600 16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;color:#f4efe2';
  const bx=document.createElement('div');bx.style.cssText='background:linear-gradient(180deg,rgba(19,25,29,.97),rgba(11,15,18,.98));border:1px solid rgba(195,212,224,.22);border-top:2px solid #e8c252;border-radius:10px;padding:20px 24px;max-width:min(420px,90vw);text-align:center;box-shadow:0 16px 44px rgba(0,0,0,.65)';
  const p=document.createElement('div');p.textContent=msg;bx.appendChild(p);let inp=null;
  if(opt.input){inp=document.createElement('input');inp.value=opt.def||'';inp.maxLength=24;inp.style.cssText='margin:12px 0 0;width:100%;box-sizing:border-box;font:600 15px system-ui;padding:8px 10px;border-radius:6px;border:1px solid rgba(195,212,224,.28);background:rgba(5,9,12,.9);color:#fff;outline:none';bx.appendChild(inp);}
  const r=document.createElement('div');r.style.cssText='display:flex;gap:10px;justify-content:center;margin-top:16px';
  const mk=(t,bg,bd,f)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.style.cssText='font:600 14.5px system-ui;padding:8px 18px;border-radius:7px;border:1px solid '+bd+';color:#f6f2e4;cursor:pointer;background:'+bg;b.onclick=()=>{d.remove();f();};r.appendChild(b);return b;};
  mk(opt.no||'Cancel','rgba(255,255,255,.07)','rgba(255,255,255,.18)',()=>{});mk(opt.yes||'OK',opt.danger?'rgba(185,54,42,.85)':'rgba(66,138,78,.85)',opt.danger?'rgba(255,138,122,.5)':'rgba(126,224,142,.5)',()=>cb(inp?inp.value:true));
  bx.appendChild(r);d.appendChild(bx);document.body.appendChild(d);if(inp){inp.focus();inp.select();inp.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'){d.remove();cb(inp.value);}else if(e.key==='Escape')d.remove();};}
  return d;}
function uiConfirm(msg,yes,cb,danger){return uiDialog(msg,{yes,danger},cb);}

/* ---------- declutter (Abdullah 2026-11-06 "Terrible clutter"): one place that decides what is shown ----------
   Controls help line hidden unless asked (? button, Settings, or the first 45 s of a player's first battle). */
HUDS.help=false;
let _hudDcDone=false;
function hudDeclutterCss(){if(_hudDcDone)return;_hudDcDone=true;if(document.getElementById('hudDcCss'))return;const st=document.createElement('style');st.id='hudDcCss';
  st.textContent='#hint{display:none!important}body.helpOn #hint{display:block!important}#lgBtn{display:none!important}#wxchip{display:none!important}'
  +'#hudBar,#hudFeed .hf,#swBanner,#docPick{background:linear-gradient(180deg,rgba(28,37,44,.86),rgba(12,17,21,.90))!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border-color:rgba(165,194,216,.24)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 6px 20px rgba(0,0,0,.46)!important}'
  +'#docPick{top:auto!important;left:auto!important;transform:none!important;right:10px!important;bottom:262px!important;opacity:.92;padding:4px 6px!important;max-width:380px!important}#docPick button{min-height:26px!important;font-size:12px!important;padding:2px 6px!important}#docPick>div:first-child{font-size:11px!important;margin-bottom:3px!important}#townp{max-height:calc(100vh - 560px)!important;min-height:120px}'
  +'#sqMake{display:none!important}#info .cmdrow.off{display:none!important}body.gbat #docPick,body.gbat #credits,body.gbat .sup{display:none!important}'
  +'body.gbat #autoP,body.gbat .tabs,body.gbat #lgBtn{display:none!important}body.gbat #panel>*:not(#gbRoster){display:none!important}'
  +'#gbRoster{display:flex!important;flex-wrap:wrap;gap:6px;align-content:flex-start;padding:8px 6px;grid-column:1/-1}#gbRoster button{font:600 15px system-ui,sans-serif;color:#f0f5e6;background:#2c3a26;border:1px solid #6b7a63;border-radius:6px;padding:6px 12px;cursor:pointer;min-height:38px}#gbRoster button:hover{background:#3d5236}#gbRoster .gbh{width:100%;font:600 13px system-ui;opacity:.7;text-transform:uppercase;letter-spacing:.06em}';
  document.head.appendChild(st);}
let _helpSeen=null,_helpSetDone=false;
function hudDeclutter(){hudDeclutterCss();const on=!!(G&&!G.over&&G.teams&&G.teams[ME]);if(_helpSeen===null){_helpSeen=0;try{_helpSeen=localStorage.getItem('ww3_helpSeen')?1:0;}catch(e){}}
  let help=on&&(HUDS.help||SET.helpLine);
  if(on&&!_helpSeen&&G.t<45)help=true;else if(on&&!_helpSeen&&G.t>=45){_helpSeen=1;try{localStorage.setItem('ww3_helpSeen','1');}catch(e){}}
  if(document.body.classList.contains('helpOn')!==!!help)document.body.classList.toggle('helpOn',!!help);
  if(!_helpSetDone){const sb=document.getElementById('setBody');if(sb){_helpSetDone=true;if(!document.getElementById('sHelpLine')){const r=document.createElement('label');r.style.cssText='display:flex;gap:8px;align-items:center;margin:10px 0;font-size:15px;cursor:pointer';r.innerHTML='<input type="checkbox" id="sHelpLine"> Always show the controls help line at the bottom of the battle';const c=r.querySelector('input');c.checked=!!SET.helpLine;c.onchange=()=>{SET.helpLine=c.checked?1:0;saveSet();};sb.append(r);}
    /* one switch each for the commander's radio feed and the edge alerts (both default on; view only) */
    if(!document.getElementById('sRadio'))for(const [id,key,txt] of [['sRadio','radio','Commander\'s radio: short battle reports at the top left of the battle'],['sEdgeAl','edgeAl','Edge alerts: an arrow on the screen edge points to things happening off screen']]){const r=document.createElement('label');r.style.cssText='display:flex;gap:8px;align-items:center;margin:10px 0;font-size:15px;cursor:pointer';r.innerHTML='<input type="checkbox" id="'+id+'"> '+txt;const c=r.querySelector('input');c.checked=SET[key]!==0;c.onchange=()=>{SET[key]=c.checked?1:0;saveSet();if(!c.checked&&key==='radio'){const l=document.getElementById('log');if(l)l.textContent='';}};sb.append(r);}}}}
/* ---------- bottom dock (declutter2, Abdullah 2026-11-06 20:30 "shouldn't be side by side, too cluttered"): the bottom of the battle screen reads as
   one tidy panel. Command + Auto-build are ONE strip (08g/08h); the Supply lines button is gone (the top bar's Supply switch and key L do it);
   the controls hint is one quiet line that never runs under the order buttons; empty battle-group slots shrink to their number. View-only CSS. */
(function(){if(typeof document==='undefined')return;const st=document.createElement('style');st.textContent=
 'body #lgBtn{display:none!important}'+
 '#app #hint{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;right:520px;opacity:.7}'+
 '#sqs button.empty{opacity:.55}#sqs button.empty small{display:none}#sqs button.empty{min-width:0;padding-left:7px;padding-right:7px}';
 document.head.append(st);})();
/* sweepfixB (2026-11-13): Settings and the Victory / Defeat screen cover the whole battle HUD. The HUD floaters (money /
   supply / opinion bar, its feed, the setup-phase banner, quick powers, hints, town card) sit above the overlay layer
   on purpose during play, so they step aside while one of those two windows is open. */
function ovHudWatch(){if(ovHudWatch.on||typeof document==='undefined')return;const s=document.getElementById('settings'),e=document.getElementById('end');if(!s&&!e)return;ovHudWatch.on=1;
  const sync=()=>document.body.classList.toggle('ovOpen',!!((s&&!s.hidden)||(e&&!e.hidden)));
  sync();const mo=new MutationObserver(sync);if(s)mo.observe(s,{attributes:true,attributeFilter:['hidden']});if(e)mo.observe(e,{attributes:true,attributeFilter:['hidden']});}
(function(){if(typeof document==='undefined')return;const st=document.createElement('style');st.id='ovHudCss';
 const H=':is(#hudBar,#hudFeed,#hudLyM,#cqBn,#swBanner,#wxchip,#sancB,#mournB,#mwScore,#qpow,#qptip,#ctip,#zhPow,#zhPromo,#fhint,#tut,#tutHL,#pwPlaceTip,#wallHint,#townp,#idToasts,#vcToast,#hlToast,#radPort,#info .orddock)';
 st.textContent='body.ovOpen '+H+'{visibility:hidden!important}';document.head.append(st);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ovHudWatch);else ovHudWatch();})();

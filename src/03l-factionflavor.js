/* ===== Cohesive Faction Asymmetry, Stances, Retrofits, Special Rounds & Battlefield Chemistry =====
   Pure deterministic simulation layer (no Math.random, no DOM, no per-frame allocations).
   Loaded after src/03k-factionmech.js. All G.* additions registered in CK_G (src/07b-ckpt.js);
   all T.* fields are plain JSON primitives auto-saved by ckEncode/ckRestore. */

const FST_CD=60,MOM_DUR=20,MOM_MAX=100;
const FFL_BLOC={IR:'RES',RS:'RES',DW:'RES',RV:'RES',OB:'RES',RU:'EUR',CN:'EUR',KP:'EUR',US:'WST',IL:'WST',UA:'WST',IN:'WST',TR:'MEC',SA:'MEC',PK:'MEC'};

// Two balanced, trade-off HQ Command Stances per playable nation (22 nations)
const FSTANCES={
  US:[{k:'airland',n:'AirLand Blitz',d:'+10% armor and air damage, +6% damage taken'},{k:'exped',n:'Expeditionary Tempo',d:'+14% build speed and helicopter speed, -6% armor HP'}],
  IL:[{k:'wall',n:'Iron Wall',d:'+18% SAM/Dome range and building armor, -7% unit speed'},{k:'sword',n:'Swift Sword',d:'+12% air and tank speed and fire rate, -10% building armor'}],
  UA:[{k:'street',n:'Hold Every Street',d:'+22% garrison and bunker armor and fire rate'},{k:'counter',n:'Counter-Offensive',d:'+12% vehicle speed, +20% drone build speed'}],
  IN:[{k:'ind',n:'Peacetime Industry',d:'+12% passive income, -6% training speed'},{k:'cold',n:'Cold Start',d:'+16% build and vehicle speed, -8% passive income'}],
  RU:[{k:'mask',n:'Maskirovka',d:'Decoys 50% cheaper, +20% EW jam reach'},{k:'steam',n:'Steamroller',d:'+13% tank and artillery fire rate, +7% damage taken'}],
  CN:[{k:'boom',n:'Economic Boom',d:'+12% passive income, -6% unit speed'},{k:'mob',n:'Total Mobilization',d:'+18% build speed, -8% passive income'}],
  KP:[{k:'sprint',n:'Industrial Sprint',d:'+20% factory and strike charge speed, -12% SAM range'},{k:'alert',n:'Fortress Alert',d:'+16% AA, bunker, and artillery defense'}],
  IR:[{k:'city',n:'Missile City',d:'+18% building and tunnel armor, +10% missile/artillery range'},{k:'swarm',n:'Swarm Export',d:'+18% drone and boat build speed, +10% speed'}],
  RS:[{k:'prep',n:'Silent Prep',d:'+18% ambush damage and tunnel repair rate'},{k:'open',n:'Open Front',d:'+16% rocket and mortar fire rate, +6% damage taken'}],
  DW:[{k:'ridge',n:'Highland Stealth',d:'+18% ambush damage and sandstorm concealment'},{k:'raid',n:'Red Sea Raid',d:'+14% technical, boat, and coast battery speed and fire rate'}],
  RV:[{k:'shrine',n:'Shrine Guard',d:'+18% damage near own buildings and posts'},{k:'convoy',n:'Mobilized Convoy',d:'+14% infantry and artillery build speed and speed'}],
  OB:[{k:'laby',n:'Urban Labyrinth',d:'+22% rubble and garrison ambush damage and defense'},{k:'alley',n:'Alley Surge',d:'+15% infantry and rocket fire rate and speed'}],
  TR:[{k:'kweb',n:'Drone Kill-Web',d:'+16% drone and UAV range, strong EW resistance'},{k:'asslt',n:'Combined Assault',d:'+11% tank, infantry, and helicopter damage'}],
  SA:[{k:'over',n:'Petro-Overclock',d:'Spends $5/s for +20% SAM/radar range and faster air rearm'},{k:'resv',n:'Sovereign Reserve',d:'+15% oil and supply yield, steady defense'}],
  PK:[{k:'kbox',n:'Killbox Doctrine',d:'+18% stationary AT and tank damage'},{k:'disp',n:'Dispersed Tempo',d:'+13% jet and vehicle speed, faster air rearm'}],
  GB:[{k:'sas',n:'Special Raids',d:'+16% infantry stealth ambush and speed'},{k:'royal',n:'Fleet Command',d:'+14% naval and carrier fire rate and armor'}],
  FR:[{k:'omni',n:'Omnirole Force',d:'+13% aircraft and artillery flexibility'},{k:'rap',n:'Rapid Reaction',d:'+14% wheeled vehicle and APC speed'}],
  DE:[{k:'auf',n:'Mission Command',d:'+14% tank flanking damage, strong rally'},{k:'blitz',n:'Highway Blitz',d:'+18% road speed and stabilized firing'}],
  JP:[{k:'aegis',n:'Maritime Shield',d:'+16% naval, SAM, and sensor reach'},{k:'prec',n:'Precision Defense',d:'+12% fire rate defending near own base'}],
  KR:[{k:'act',n:'Active Defense',d:'+15% artillery and turret fire rate'},{k:'k2',n:'Armor Counter',d:'+12% tank speed and range'}],
  AE:[{k:'tech',n:'Precision Wing',d:'+14% air and air-defense fire rate'},{k:'trade',n:'Trade Power',d:'+14% oil and supply yield'}],
  EG:[{k:'cross',n:'Canal Crossing',d:'+15% smoke duration, speed, and armor push'},{k:'garrison',n:'Fortified Line',d:'+16% infantry and AA defense near base'}]
};
const _FST_DEF=[{k:'bal',n:'Standard Posture',d:'Balanced operations'},{k:'push',n:'Forward Push',d:'+10% unit speed and fire rate, +6% damage taken'}];
function ffStances(fac){return FSTANCES[fac]||_FST_DEF;}
function ffCurSt(T){if(!T)return null;const L=ffStances(T.fac),i=T.fSt|0;return L[i]||L[0];}
function ffSetStance(team,idx){const T=G&&G.teams&&G.teams[team];if(!T||T.out||T.reb)return false;
  const L=ffStances(T.fac);idx=(idx==null?((T.fSt|0)+1)%L.length:Math.max(0,Math.min(L.length-1,idx|0)));
  if((T.fSt|0)===idx)return false;if((T.fStCd||0)>G.t){if(!T.ai)log(team,'Command directive ready in '+Math.ceil(T.fStCd-G.t)+' s.','w');return false;}
  T.fSt=idx;T.fStCd=G.t+FST_CD;const st=L[idx];
  const hq=typeof hqOf==='function'?hqOf(team):null;
  if(hq){FXE('txt',[hq.x|0,hq.y|0,st.n.toUpperCase(),team,-2]);FXE('halo',[hq.x|0,hq.y|0,hq.size*.85,0xf2c94c],team);}
  log(team,'Command Directive: '+st.n+' — '+st.d+'.','g',hq?hq.x:undefined,hq?hq.y:undefined);return true;}

// Faction-specific vehicle retrofits (replaces uniform 3 mods; Technical kits for DW/OB/RS/RV)
const FMODS={
  US:[{s:'CROWS',n:'CROWS Laser Pod',d:'Secondary MG + laser-marks armor targets'},{s:'TUSK',n:'TUSK APS',d:'+15% max HP, blocks AT hits every 8 s'},{s:'JADC2',n:'JADC2 Relay',d:'+12% fire rate & repair aura to allies'}],
  IL:[{s:'Bay',n:'Infantry Bay',d:'Extra blast armor & close defense gun'},{s:'Trophy',n:'Rapid Trophy',d:'+15% max HP, faster AT intercept (5 s)'},{s:'Blade',n:'Dozer Blade',d:'Clears nearby rubble automatically & repairs allies'}],
  UA:[{s:'EW Dome',n:'Anti-Drone Dome',d:'Jams nearby drones + anti-infantry gun'},{s:'ERA',n:'Field ERA Bricks',d:'+18% max HP, -30% AT/missile damage'},{s:'Starlink',n:'Starlink Link',d:'Laser-marks targets & +12% ally fire rate'}],
  RU:[{s:'Cage',n:'Cope-Cage Barn',d:'Heavy roof protection (-35% air/drone damage) + MG'},{s:'Plow',n:'KMT Mine-Plow',d:'+15% max HP, detonates enemy AT mines safely ahead'},{s:'Smoke',n:'Cmd Exhaust',d:'+12% fire rate & field repair aura'}],
  CN:[{s:'Dazzler',n:'Laser Dazzler',d:'Anti-infantry gun + disrupts incoming AT'},{s:'APS',n:'Reactive APS',d:'+15% max HP, blocks AT hits every 8 s'},{s:'Trim',n:'Amphib Trim',d:'+10% speed, +12% fire rate & repair aura'}],
  KP:[{s:'AA',n:'Roof AA Mount',d:'Heavy anti-infantry & low-air MG'},{s:'Slats',n:'Steel Slat Kit',d:'+18% max HP, -25% AT damage'},{s:'Banner',n:'Cmd Pennant',d:'+12% ally fire rate & repair aura'}],
  IR:[{s:'Shroud',n:'Heat Shroud',d:'Camo thermal MG pod'},{s:'ERA',n:'Karrar ERA',d:'+15% max HP, blocks AT hits every 8 s'},{s:'Relay',n:'Missile Relay',d:'+12% fire rate & repair aura'}],
  RS:[{s:'Net',n:'Burlap Camo MG',d:'Secondary defense gun + ambush cover'},{s:'Plates',n:'Armor Plates',d:'+20% max HP, -25% AT damage'},{s:'Coord',n:'Cell Radio',d:'+12% fire rate & repair aura'}],
  DW:[{s:'MG',n:'Twin Roof MG',d:'Anti-infantry & drone-swatting gun'},{s:'Plates',n:'Welded Nose Plate',d:'+22% max HP, tougher raid chassis'},{s:'Turbo',n:'Desert Turbo',d:'+18% speed & ally raid boost'}],
  RV:[{s:'MG',n:'Heavy Pintle',d:'Anti-infantry & low-air gun'},{s:'ERA',n:'Bolted Side Plates',d:'+18% max HP, -25% AT damage'},{s:'Radio',n:'Brigade Radio',d:'+12% fire rate & repair aura'}],
  OB:[{s:'MG',n:'Concealed MG',d:'Flip-open defense gun'},{s:'Steel',n:'Scrap Armor',d:'+22% max HP'},{s:'Turbo',n:'Alley Turbo',d:'+18% speed & ambush relay'}],
  TR:[{s:'Sarp',n:'SARP Gun Pod',d:'Automated anti-infantry & drone MG'},{s:'Akkor',n:'AKKOR APS',d:'+15% max HP, intercepts AT hits'},{s:'Link',n:'Kill-Web Relay',d:'+12% fire rate & repair aura'}],
  SA:[{s:'RWS',n:'CROWS-S Pod',d:'Stabilized anti-infantry & AA MG'},{s:'TUSK',n:'Desert APS',d:'+16% max HP, blocks AT hits'},{s:'Net',n:'AWACS Link',d:'+12% fire rate & repair aura'}],
  PK:[{s:'AA',n:'Roof AA Gun',d:'Anti-infantry & low-air MG'},{s:'ERA',n:'Al-Khalid ERA',d:'+16% max HP, -28% AT damage'},{s:'Link',n:'Killbox Relay',d:'+12% fire rate & repair aura'}]
};
const _FMOD_DEF=[{s:'RWS',n:'RWS Pod',d:'Secondary anti-infantry & low-air gun'},{s:'APS',n:'APS Cage',d:'+15% max HP, -25% AT/missile damage & intercept'},{s:'Cmd',n:'Cmd Relay',d:'+10% fire rate & field repair aura'}];
function ffModInfo(fac,mod){const L=FMODS[fac]||_FMOD_DEF;return L[Math.max(0,Math.min(2,(mod|0)-1))]||_FMOD_DEF[0];}
function ffTechModOk(u){if(!u||u.isB||!u.s)return false;const isT=/Technical/i.test(u.s.name||'');if(u.kind==='tank'&&!isT)return true;
  if(isT&&(u.kind==='tank'||u.kind==='aa'||u.kind==='apc')){const f=G&&G.teams&&G.teams[u.team]&&G.teams[u.team].fac;return !!(f&&FFL_BLOC[f]==='RES');}return false;}

// Faction-specific Artillery Special Round definitions (replacing generic White Phosphorus button)
const FARTY={
  US:{n:'Excalibur GPS',ic:'🎯',d:'Pinpoint GPS shell: huge damage vs a single tank, radar, or artillery battery'},
  IL:{n:'Smoke Wall',ic:'☁',d:'3-cloud linear white smoke curtain screening an armored advance'},
  EG:{n:'Smoke Curtain',ic:'☁',d:'Wide double-duration canal smoke screen hiding advancing units'},
  RU:{n:'Vacuum Salvo',ic:'🔥',d:'Thermobaric overpressure blast that flushes garrisons and burns wide'},
  CN:{n:'Smart Cluster',ic:'✦',d:'3 top-attack smart submunitions homing onto armor in the target area'},
  KR:{n:'MRSI Volley',ic:'💥',d:'3 staggered shells landing on the exact same second for burst damage'},
  JP:{n:'Precision MRSI',ic:'💥',d:'3 synchronized precision shells striking the target together'},
  KP:{n:'Mine Barrage',ic:'⛨',d:'Scatters 5 hidden anti-tank mines across the target approach'},
  PK:{n:'Mine Trap',ic:'⛨',d:'Scatters 5 anti-armor mines to seal chokepoints behind tanks'},
  IR:{n:'Delayed Rail',ic:'⏱',d:'Plants a concealed rocket rail firing a salvo 10 s later while you relocate'},
  RS:{n:'Timed Rail',ic:'⏱',d:'Concealed timed rocket rail firing 10 s later to fool counter-battery'},
  DW:{n:'Delayed Salvo',ic:'⏱',d:'Timed rocket rail firing 10 s later while raiders fade away'},
  RV:{n:'Timed Rockets',ic:'⏱',d:'Concealed timed rocket salvo firing 10 s later'},
  OB:{n:'Delayed Rail',ic:'⏱',d:'Unmanned timed rocket rail firing 10 s later from cover'},
  TR:{n:'Laser Shell',ic:'🎯',d:'Drone-guided precision round that marks enemies (+25% damage taken)'},
  UA:{n:'Smart Shell',ic:'🎯',d:'High-accuracy counter-battery shell hurting armor and artillery'},
  IN:{n:'Pinaka Burn',ic:'🔥',d:'Heavy incendiary rocket salvo flushing garrisons and bunkers'},
  SA:{n:'Guided Salvo',ic:'🎯',d:'Laser-guided precision shell cluster'},
  AE:{n:'Precision WP',ic:'🔥',d:'Guided incendiary smoke round that flushes cover'},
  GB:{n:'Precision Shell',ic:'🎯',d:'High-explosive precision strike shell'},
  FR:{n:'BONUS Armor',ic:'✦',d:'Top-attack anti-armor submunition burst'},
  DE:{n:'SMArt 155',ic:'✦',d:'Twin smart sensor-fuzed armor-piercing rounds'}
};
function ffArtyInfo(fac){return FARTY[fac]||{n:'WP Shell',ic:'🔥',d:'White Phosphorus shell: burning smoke zone that flushes garrisons'};}

// Faction-specific Production Surge names & effects (doSurge)
const FSURGE={
  US:{k:'rush',n:'Defense Rush',d:'+85% build speed + 35% instant jump on active item'},
  IL:{k:'rush',n:'Emergency Mobilize',d:'+85% build speed + 35% instant jump on active item'},
  GB:{k:'rush',n:'Priority Order',d:'+85% build speed + 35% instant jump on active item'},
  FR:{k:'rush',n:'Rapid Production',d:'+85% build speed + 35% instant jump on active item'},
  DE:{k:'rush',n:'Precision Sprint',d:'+85% build speed + 35% instant jump on active item'},
  KR:{k:'rush',n:'Overdrive Line',d:'+85% build speed + 35% instant jump on active item'},
  JP:{k:'rush',n:'Automated Shift',d:'+85% build speed + 35% instant jump on active item'},
  CN:{k:'triple',n:'Triple-Shift Line',d:'+60% build speed + bonus rifle squad at Barracks'},
  KP:{k:'triple',n:'Shock Brigade Shift',d:'+60% build speed + bonus rifle squad at Barracks'},
  IN:{k:'triple',n:'Total Mobilize',d:'+60% build speed + bonus rifle squad at Barracks'},
  RU:{k:'reserve',n:'Mothball Reserve',d:'+50% build speed + War Factory rolls out 1 reserve tank'},
  IR:{k:'dark',n:'Dark Workshop',d:'+65% build speed + shields building briefly'},
  RS:{k:'dark',n:'Hidden Workshop',d:'+65% build speed + shields building briefly'},
  DW:{k:'dark',n:'Night Workshop',d:'+65% build speed + shields building briefly'},
  RV:{k:'dark',n:'Covert Workshop',d:'+65% build speed + shields building briefly'},
  OB:{k:'dark',n:'Underground Line',d:'+65% build speed + shields building briefly'}
};
function ffSurgeInfo(fac){return FSURGE[fac]||{k:'fast',n:'Express Surge',d:'+70% build speed for 20 s'};}
function ffSurgeRate(b){const T=G&&G.teams&&G.teams[b.team];if(!T)return 1.5;const s=ffSurgeInfo(T.fac);
  return s.k==='rush'?1.85:s.k==='dark'?1.65:s.k==='triple'?1.6:s.k==='fast'?1.7:1.5;}
function ffOnSurge(T,b){const s=ffSurgeInfo(T.fac);
  if(s.k==='rush'&&b.q&&b.q.length){const bf=(b.ofac&&FACTIONS[b.ofac])?b.ofac:T.fac,st=stats(bf,b.q[0].kind);b.q[0].t+=prodTime(T,st)*.35;}
  else if(s.k==='triple'&&b.kind==='barracks'){const p=nearestPassXY('ground',b.x+(b.size*.55),b.y+(b.size*.55));if(p&&!popFull(T,'inf',1,T.fac)){const nu=addUnit(T.id,'inf',p[0],p[1]);if(nu){nu.hp=nu.max*.85;FXE('txt',[nu.x|0,nu.y|0,'BONUS SQUAD',T.id,-2]);}}}
  else if(s.k==='reserve'&&b.kind==='factory'){const p=nearestPassXY('ground',b.x+(b.size*.6),b.y+(b.size*.6));if(p&&!popFull(T,'tank',1,T.fac)){const nu=addUnit(T.id,'tank',p[0],p[1]);if(nu){nu.hp=nu.max*.65;FXE('txt',[nu.x|0,nu.y|0,'RESERVE TANK',T.id,-2]);}}}
  else if(s.k==='dark'){G.shields=G.shields||[];G.shields.push({team:T.id,x:b.x,y:b.y,r:(b.size||60)*.9,t:G.t+10,k:.55});}}

// Helper: faction stance, weather, momentum, terrain & veterancy multipliers
function ffHasSt(T,k){return !!(T&&ffCurSt(T)&&ffCurSt(T).k===k);}
function ffNearRoad(x,y){const rm=G&&G.roadMask;if(!rm||!rm.d)return false;const ix=(x/rm.C)|0,iy=(y/rm.C)|0;return ix>=0&&iy>=0&&ix<rm.w&&iy<rm.h&&rm.d[iy*rm.w+ix]>0;}
function ffNearWood(x,y){const ws=G&&G.map&&G.map.woods;if(!ws||!ws.length)return false;for(let i=0;i<ws.length;i++){const w=ws[i],r=w.r*WK,dx=x-w.x*WK,dy=y-w.y*WK;if(dx*dx+dy*dy<r*r)return true;}return false;}
function ffOnTerrain(u){return u&&!u.isB&&u.s&&u.s.dom==='ground';}
function ffMomAdd(T,amt){if(!T||T.reb||T.out||T.dummy||(T.momT||0)>G.t)return;T.mom=Math.min(MOM_MAX,(T.mom||0)+amt);
  if(T.mom>=MOM_MAX){T.mom=0;T.momT=G.t+MOM_DUR;const hq=typeof hqOf==='function'?hqOf(T.id):null;
    if(hq)FXE('txt',[hq.x|0,hq.y|0,'MOMENTUM SURGE!',T.id,-2]);
    log(T.id,'War Momentum full! Surge active for 20 s (+12% damage & fire rate).','g',hq?hq.x:undefined,hq?hq.y:undefined);}}

function ffDmgOut(src,T){if(!src||src.isB||!T)return 1;const f=T.fac,s=src.s,c=s.cls,inf=isInf(s),veh=isVeh(s);let m=1;
  if((T.momT||0)>G.t)m*=1.12;
  if(T.revEng)m*=1.08;
  // Stances
  if(ffHasSt(T,'airland')&&(c==='tank'||s.dom==='air'))m*=1.10;
  if(ffHasSt(T,'prep')&&(src.ambT>G.t||coverAt(src.x,src.y)))m*=1.18;
  if(ffHasSt(T,'ridge')&&(src.ambT>G.t||coverAt(src.x,src.y)))m*=1.18;
  if(ffHasSt(T,'shrine')&&src.hl)m*=1.18;
  if(ffHasSt(T,'laby')&&(coverAt(src.x,src.y)||(G.rubN&&rubAt(src.x,src.y))))m*=1.22;
  if(ffHasSt(T,'asslt')&&(c==='tank'||inf||c==='heli'))m*=1.11;
  if(ffHasSt(T,'kbox')&&(c==='at'||c==='tank')&&G.t-(src.mv||-9)>2)m*=1.18;
  if(ffHasSt(T,'sas')&&inf&&(coverAt(src.x,src.y)||src.ambT>G.t))m*=1.16;
  if(ffHasSt(T,'omni')&&(s.dom==='air'||c==='arty'))m*=1.13;
  if(ffHasSt(T,'prec')&&src.hl)m*=1.12;
  if(ffHasSt(T,'push'))m*=1.10;
  // Night NVG advantage (US/IL/KR/JP)
  if(typeof todHour==='function'){const h=todHour();if((h<5.5||h>19.5)&&(f==='US'||f==='IL'||f==='KR'||f==='JP'))m*=1.08;}
  // Sandstorm veteran bonus
  const wk=(G.wx&&G.wx.k)||'clear';if(wk==='sandstorm'&&(f==='DW'||f==='SA'||f==='AE'||f==='EG'))m*=1.12;
  // Faction battle chemistry: garrison breaching & CQB
  if(src.target&&src.target.isB&&(src.target.kind==='garrison'||src.target.kind==='bunker')){
    if(f==='IL'&&veh)m*=1.30;if(f==='US'&&inf)m*=1.30;}
  // UA Trophy Workshop tier 2 bonus vs capital ships
  if(f==='UA'&&(T.uaTier||0)>=2&&src.kind==='boat'&&src.target&&!src.target.isB&&(src.target.kind==='ship'||src.target.kind==='carrier'))m*=1.30;
  // Professional NCO aura: Elite/Heroic allies nearby boost rookies
  if((src.rank||0)===0&&msOf(f).n==='Professional'&&G.hash){const nn=nearbyN(src.x,src.y,130,_AI_N);for(let i=0;i<nn;i++){const o=_AI_N[i];if(!o.dead&&!o.isB&&o.team===src.team&&o.rank>=2&&o.s&&o.s.cls===c){m*=1.10;break;}}}
  return m;}

function ffDmgIn(e,wpn,T){if(!T)return 1;const f=T.fac;let m=1;
  if(e.isB){
    if(ffHasSt(T,'wall'))m*=.82;
    if(ffHasSt(T,'sword'))m*=1.10;
    if(ffHasSt(T,'street')&&(e.kind==='garrison'||e.kind==='bunker'))m*=.78;
    if(ffHasSt(T,'alert')&&(e.kind==='bunker'||e.kind==='sam'||e.kind==='turret'))m*=.84;
    if(ffHasSt(T,'city')&&(e.kind==='tunnel'||e.kind==='fort'||e.kind==='hq'||e.kind==='factory'))m*=.82;
    if(ffHasSt(T,'royal')&&e.kind==='shipyard')m*=.86;
    if(ffHasSt(T,'garrison')&&(e.kind==='bunker'||e.kind==='sam'||e.kind==='turret'))m*=.84;
    if(e.ffFortT&&e.ffFortT<G.t)m*=.72; // RU fortified garrison
    return m;}
  const s=e.s,c=s.cls,inf=isInf(s),veh=isVeh(s);
  if(ffHasSt(T,'airland')||ffHasSt(T,'steam')||ffHasSt(T,'open')||ffHasSt(T,'push'))m*=1.06;
  if(ffHasSt(T,'alert')&&c==='arty')m*=.84;
  if(ffHasSt(T,'laby')&&inf&&(coverAt(e.x,e.y)||(G.rubN&&rubAt(e.x,e.y))))m*=.78;
  if(ffHasSt(T,'royal')&&s.dom==='naval')m*=.86;
  if(ffHasSt(T,'garrison')&&inf&&e.hl)m*=.84;
  // Wood cover bonus (RS/UA/CN) & OB rubble bonus
  if((f==='RS'||f==='UA'||f==='CN')&&(inf||c==='at')&&ffNearWood(e.x,e.y))m*=.84;
  if(f==='OB'&&inf&&G.rubN&&rubAt(e.x,e.y))m*=.76;
  // Mod bonuses: RU Cope-Cage protects vs air/drones; UA/PK/RS/RU ERA reduces AT/missile; KP slats
  if(e.mod===1&&f==='RU'&&(wpn==='bomb'||wpn==='boom'||wpn==='at'))m*=.72;
  if(e.mod===2&&(wpn==='at'||wpn==='missile')&&(f==='UA'||f==='PK'||f==='RS'||f==='RV'))m*=.76;
  // Veterancy RU tank ERA evolution
  if(f==='RU'&&c==='tank'&&(e.rank||0)>=2&&(wpn==='at'||wpn==='missile'))m*=.88;
  // Elevation reverse-slope defilade for KP artillery
  if(f==='KP'&&c==='arty'&&typeof groundH==='function'&&groundH(e.x,e.y)>18)m*=.72;
  // IR fast boat dodge in wolfpacks
  if(f==='IR'&&e.kind==='fast'&&G.hash){const nn=nearbyN(e.x,e.y,140,_AI_N);let sc=0;for(let i=0;i<nn;i++){const o=_AI_N[i];if(!o.dead&&o.team===e.team&&o.kind==='fast')sc++;}if(sc>=3)m*=.84;}
  return m;}

function ffRofMul(u,T){if(!T)return 1;const f=T.fac,s=u.s,c=s.cls;let m=1;
  if((T.momT||0)>G.t)m*=.89;
  if((u.ffRofT||0)>G.t)m*=.82;
  if(ffHasSt(T,'sword')&&(s.dom==='air'||c==='tank'))m*=.89;
  if(ffHasSt(T,'steam')&&(c==='tank'||c==='arty'))m*=.88;
  if(ffHasSt(T,'open')&&(c==='arty'||s.rocket))m*=.85;
  if(ffHasSt(T,'raid')&&(u.kind==='boat'||/Technical/.test(s.name||'')))m*=.87;
  if(ffHasSt(T,'alley')&&(isInf(s)||s.rocket))m*=.86;
  if(ffHasSt(T,'royal')&&s.dom==='naval')m*=.88;
  if(ffHasSt(T,'act')&&c==='arty')m*=.86;
  if(ffHasSt(T,'tech')&&(s.dom==='air'||c==='aa'))m*=.88;
  if(ffHasSt(T,'push'))m*=.91;
  // Storms ground enemy aircraft -> IR/RS/OB rocket artillery launch window
  if((f==='IR'||f==='RS'||f==='OB')&&(c==='arty'||s.rocket)&&wxNow().air===0)m*=.84;
  // SA Petro-Overclock boosts SAM/radar/AA fire rate
  if(ffHasSt(T,'over')&&(c==='aa'||u.kind==='sam'))m*=.82;
  // Veterancy IR launcher boost
  if(f==='IR'&&(c==='arty'||u.kind==='bmt')&&(u.rank||0)>=1)m*=.89;
  // DW/OB gun-truck passengers benefit from speed
  if((f==='DW'||f==='OB')&&u.kind==='apc'&&u.cargo&&u.cargo.length)m*=.84;
  return m;}

function ffRngMul(e,T){if(!T)return 1;const s=e.s;let m=1;
  if(ffHasSt(T,'wall')&&(e.kind==='sam'||e.kind==='idome'||e.kind==='aa'))m*=1.18;
  if(ffHasSt(T,'sprint')&&(e.kind==='sam'||e.kind==='aa'))m*=.88;
  if(ffHasSt(T,'city')&&(s.cls==='arty'||e.kind==='bmt'||e.kind==='coast'))m*=1.10;
  if(ffHasSt(T,'kweb')&&(s.cls==='drone'||e.kind==='uav'||e.kind==='tb2'))m*=1.16;
  if(ffHasSt(T,'over')&&(e.kind==='sam'||e.kind==='aa'))m*=1.20;
  if(ffHasSt(T,'aegis')&&(s.dom==='naval'||e.kind==='sam'||e.kind==='cbr'))m*=1.16;
  if(ffHasSt(T,'k2')&&s.cls==='tank')m*=1.10;
  return m;}

function ffSpdMul(u,T,whl,foot){if(!T||!u||!u.s)return 1;const f=T.fac,s=u.s,d=s.dom,c=s.cls;let m=1;
  if((u.ffSpdT||0)>G.t)m*=1.20;
  if(ffHasSt(T,'wall'))m*=.93;
  if(ffHasSt(T,'sword')&&(d==='air'||c==='tank'))m*=1.12;
  if(ffHasSt(T,'exped')&&c==='heli')m*=1.14;
  if(ffHasSt(T,'counter')&&isVeh(s))m*=1.12;
  if(ffHasSt(T,'boom')||ffHasSt(T,'ind'))m*=.94;
  if(ffHasSt(T,'cold')&&isVeh(s))m*=1.14;
  if(ffHasSt(T,'swarm')&&(c==='drone'||eIsBoat(u)))m*=1.10;
  if(ffHasSt(T,'raid')&&(u.kind==='boat'||/Technical/.test(s.name||'')))m*=1.14;
  if(ffHasSt(T,'convoy')&&(isInf(s)||c==='arty'))m*=1.12;
  if(ffHasSt(T,'alley')&&(isInf(s)||s.rocket))m*=1.14;
  if(ffHasSt(T,'disp')&&(c==='jet'||isVeh(s)))m*=1.13;
  if(ffHasSt(T,'rap')&&(whl||u.kind==='apc'))m*=1.14;
  if(ffHasSt(T,'k2')&&c==='tank')m*=1.12;
  if(ffHasSt(T,'cross')&&d==='ground')m*=1.10;
  if(ffHasSt(T,'push'))m*=1.10;
  // Turbo mod on DW/OB/CN
  if(u.mod===3&&(f==='DW'||f==='OB'))m*=1.18;
  if(u.mod===3&&f==='CN')m*=1.10;
  // Highway Blitz (DE/US/FR)
  if(d==='ground'&&(f==='DE'||f==='US'||f==='FR'||ffHasSt(T,'blitz'))&&ffNearRoad(u.x,u.y))m*=1.16;
  // Weather-hardy ground bonuses
  const wk=(G.wx&&G.wx.k)||'clear';
  if(d==='ground'&&(wk==='snow'||wk==='blizzard'||wk==='rain')&&(f==='RU'||f==='KP'))m*=1.12;
  if(d==='ground'&&wk==='sandstorm'&&(f==='DW'||f==='SA'||f==='AE'||f==='EG'))m*=1.12;
  // KP conscript veterancy sprint
  if(f==='KP'&&u.kind==='inf'&&(u.rank||0)>=1)m*=1.15;
  // UA flooded-valley Sea Baby navigation
  if(f==='UA'&&u.kind==='boat'&&(T.uaTier||0)>=2)m*=1.12;
  return m;}
function eIsBoat(u){return u.kind==='boat'||u.kind==='fast';}

function ffProdTimeMul(T,s){if(!T||!s)return 1;const f=T.fac;let m=1;
  if((T.opRush||0)>G.t)m*=.86;
  if(ffHasSt(T,'exped'))m*=.88;
  if(ffHasSt(T,'counter')&&s.cls==='drone')m*=.83;
  if(ffHasSt(T,'ind'))m*=1.06;
  if(ffHasSt(T,'cold'))m*=.86;
  if(ffHasSt(T,'mob'))m*=.85;
  if(ffHasSt(T,'sprint')&&s.from==='factory')m*=.82;
  if(ffHasSt(T,'swarm')&&(s.cls==='drone'||s.kind==='boat'||s.kind==='fast'))m*=.85;
  if(ffHasSt(T,'convoy')&&(isInf(s)||s.cls==='arty'))m*=.87;
  // China Factory-of-the-World industrial scaling
  if(f==='CN'&&s.from==='factory'&&G.vsB){let ec=0;for(let i=0;i<G.vsB.length;i++){const b=G.vsB[i];if(!b.dead&&b.team===T.id&&b.kind==='econ'&&b.built>=1)ec++;}if(ec>0)m*=Math.max(.78,1-ec*.05);}
  return m;}

function ffIncomeMul(T){if(!T)return 1;let m=1;
  if(ffHasSt(T,'ind')||ffHasSt(T,'boom'))m*=1.12;
  if(ffHasSt(T,'cold')||ffHasSt(T,'mob'))m*=.92;
  if(ffHasSt(T,'resv')||ffHasSt(T,'trade'))m*=1.15;
  return m;}

function ffDecoyCostMul(T,s){if(T&&s&&s.fake&&ffHasSt(T,'mask'))return .5;return 1;}

// Called after buyTankMod fits a mod on unit u
function ffApplyMod(u,mod,T){if(!u||!T)return;const f=T.fac,inf=ffModInfo(f,mod);
  if(mod===2){const extra=(f==='DW'||f==='OB')?.22:(f==='RS'?.20:(f==='UA'||f==='RV'||f==='KP'?.18:.15));
    const add=Math.round(u.max*extra);u.max+=add;u.hp=Math.min(u.max,u.hp+add);}
  if(mod===1&&f==='UA')u.ffEw=1;
  if(mod===3&&f==='IL')u.ffBlade=1;
  if(mod===2&&f==='RU')u.ffPlow=1;
  if(u.s)FXE('txt',[u.x|0,u.y|0,inf.s.toUpperCase(),T.id,-2]);}

// Special artillery round dispatched from doWpShell (replaces generic WP with bespoke national munitions)
function ffArtySpecial(u,team,x,y,ang,ox,oy,h){const T=G.teams[team];if(!T)return false;const f=T.fac;
  const pushP=(tx,ty,dmg,spl,spd,wpn,rk,wp)=>{const p=_PRJPOOL.length?_PRJPOOL.pop():{};p.x=ox;p.y=oy;p.tx=tx;p.ty=ty;p.tgt=null;p.p=0;p.len=Math.max(Math.hypot(tx-ox,ty-oy),1);p.spd=spd;p.dmg=dmg;p.wpn=wpn;p.splash=spl;p.team=team;p.src=u;p.done=false;p.jm=0;p.rocket=rk;p.icChk=0;p.wp=wp;p.iads=0;p._retried=0;G.proj.push(p);FXE('pj',[ox|0,oy|0,h|0,tx|0,ty|0,Math.round(typeof groundH==='function'?groundH(tx,ty):0),spd,wpn,rk]);};
  if(f==='US'||f==='UA'||f==='TR'||f==='SA'||f==='GB'){
    pushP(x,y,f==='US'?280:210,f==='US'?38:52,430,'at',0,0);
    if(f==='TR'||f==='SA'){G.tRails=G.tRails||[];G.tRails.push({x:x|0,y:y|0,t:G.t+1.3,team,mark:1,r:130});}
    FXE('txt',[u.x|0,u.y|0,ffArtyInfo(f).n.toUpperCase(),team,-2]);return true;}
  if(f==='IL'||f==='EG'){
    const dur=f==='EG'?SMK_DUR*2:SMK_DUR*1.3,px=-Math.sin(ang),py=Math.cos(ang);
    for(let k=-1;k<=1;k++){const sx=Math.max(25,Math.min(MAPW-25,x+px*k*76)),sy=Math.max(25,Math.min(MAPH-25,y+py*k*76));
      (G.smokes=G.smokes||[]).push({team,x:sx,y:sy,r:95,t:G.t+dur});FXE('smoke',[sx|0,sy|0,95],team);}
    FXE('txt',[x|0,y|0,ffArtyInfo(f).n.toUpperCase(),team,-2]);return true;}
  if(f==='KR'||f==='JP'){
    for(let i=0;i<3;i++)pushP(x+simRnd(-28,28),y+simRnd(-28,28),115,48,300+i*42,'shell',0,0);
    FXE('txt',[u.x|0,u.y|0,'MRSI VOLLEY',team,-2]);return true;}
  if(f==='CN'||f==='FR'||f==='DE'){
    const n=f==='CN'?3:2;let cands=[];for(const e of G.ents)if(!e.dead&&!e.isB&&!ally(e.team,team)&&isVeh(e.s)&&Math.hypot(e.x-x,e.y-y)<150)cands.push(e);
    for(let i=0;i<n;i++){const tg=cands[i];pushP(tg?tg.x:x+simRnd(-55,55),tg?tg.y:y+simRnd(-55,55),165,36,380,'at',1,0);}
    FXE('txt',[u.x|0,u.y|0,ffArtyInfo(f).n.toUpperCase(),team,-2]);return true;}
  if(f==='KP'||f==='PK'){
    if(!G.mines)G.mines=[];let laid=0;for(let i=0;i<5;i++){const mx=Math.max(30,Math.min(MAPW-30,x+simRnd(-65,65))),my=Math.max(30,Math.min(MAPH-30,y+simRnd(-65,65)));
      if(passXY('ground',mx,my)){G.mines.push({x:mx|0,y:my|0,team,arm:G.t+2.5,dt:{}});laid++;}}
    if(laid)G.mineV=(G.mineV|0)+1;pushP(x,y,70,60,330,'shell',1,0);
    FXE('txt',[x|0,y|0,'SCATTER MINES',team,-2]);return true;}
  if(FFL_BLOC[f]==='RES'){
    G.tRails=G.tRails||[];G.tRails.push({x:x|0,y:y|0,t:G.t+10,team,dmg:105,r:65,n:4});
    FXE('txt',[u.x|0,u.y|0,'TIMED RAIL SET',team,-2]);return true;}
  if(f==='RU'||f==='IN'){
    pushP(x,y,140,WP_R*1.25,310,'shell',1,1);FXE('txt',[u.x|0,u.y|0,ffArtyInfo(f).n.toUpperCase(),team,-2]);return true;}
  return false;}

// Leader cast faction extensions (strictly additive — preserves leaders.mjs assertions)
function ffLdPost(team,k,x,y){const T=G.teams[team];if(!T)return;const f=T.fac,lu=typeof LDU!=='undefined'?LDU[team]:null;
  if(f==='IR'){for(const e of G.ents)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='arty'||e.s.cls==='drone'||e.kind==='bmt'))e.ffRofT=G.t+15;}
  else if(f==='RS'&&lu){for(const e of G.ents)if(!e.dead&&!e.isB&&e.team===team&&isInf(e.s)&&Math.hypot(e.x-lu.x,e.y-lu.y)<340){e.hp=Math.min(e.max,e.hp+e.max*.15);e.ambT=G.t+6;}}
  else if(f==='DW'&&lu){for(const e of G.ents)if(!e.dead&&!e.isB&&e.team===team&&(/Technical/.test(e.s.name||'')||isInf(e.s)))e.ffSpdT=G.t+20;}
  else if(f==='RV'&&k==='u'&&lu){const p=nearestPassXY('ground',lu.x+32,lu.y+18);if(p&&!popFull(T,'aa',1,f))addUnit(team,'aa',p[0],p[1]);}
  else if(f==='KP'&&lu){let best=null,bd=1e18;for(const e of G.ents)if(e.isB&&e.team===team&&!e.dead&&e.built>=1&&(e.kind==='factory'||e.kind==='barracks')){const d=(e.x-lu.x)**2+(e.y-lu.y)**2;if(d<bd){bd=d;best=e;}}if(best){best.heroFac=1;FXE('txt',[best.x|0,best.y|0,'HERO FACTORY',team,-2]);}}}

// Hero squad signature post-effects
function ffHeroPost(u){if(!u||u.dead)return;const T=G.teams[u.team];if(!T)return;const f=T.fac;
  if(f==='US'){for(let i=0;i<2;i++)addStrike(u.x+simRnd(-180,180),u.y+simRnd(-180,180),1.8+i*.6,52,180,u.team,'');}
  else if(f==='RS'){u.detT=0;for(const e of G.ents)if(!e.dead&&!e.isB&&e.team===u.team&&isInf(e.s)&&Math.hypot(e.x-u.x,e.y-u.y)<260)e.hp=Math.min(e.max,e.hp+e.max*.2);}
  else if(f==='UA'){for(let i=0;i<3;i++){const tg=heroFoe(u,380,e=>!e.isB&&isVeh(e.s));if(tg)applyDmg(tg,130,'at',u.team,u,0);}}
  else if(f==='RU'){const tg=heroFoe(u,480,e=>e.isB||e.s.cls==='tank');if(tg)addStrike(tg.x,tg.y,1.4,44,320,u.team,'');}
  else if(f==='IL'){const tg=heroFoe(u,340,e=>e.isB&&(e.kind==='sam'||e.kind==='turret'||e.kind==='coast'));if(tg){koSet(tg,8,'emp');FXE('txt',[tg.x|0,tg.y|0,'DISABLED',u.team,tg.team]);}}
  else if(f==='PK'){if(!G.mines)G.mines=[];for(let i=0;i<3;i++){const a=i*2.094,mx=u.x+Math.cos(a)*40,my=u.y+Math.sin(a)*40;if(passXY('ground',mx,my))G.mines.push({x:mx|0,y:my|0,team:u.team,arm:G.t+2,dt:{}});}G.mineV=(G.mineV|0)+1;}
  else if(f==='TR'){for(const e of G.ents)if(!e.dead&&!e.isB&&!ally(e.team,u.team)&&Math.hypot(e.x-u.x,e.y-u.y)<360)e.mark=G.t+10;}
  else if(f==='IR'){for(const e of G.ents)if(!e.dead&&!e.isB&&e.team===u.team&&(e.s.cls==='arty'||e.kind==='bmt'))e.cd=Math.min(e.cd||0,.5);}}

// Spawn hook: Hero Factory veterancy & call-sign assignment
function ffOnSpawn(T,b,u){if(b&&b.heroFac&&u&&!u.isB){u.rank=Math.max(u.rank||0,1);FXE('txt',[u.x|0,u.y|0,'VETERAN',T.id,-2]);}}

// Kill hook: War Momentum, UA Workshop Adaptation, Last-Stand Retaliation
function ffOnKill(e,team,src,val){if(!e||e.sold)return;
  if(team!=null&&!ally(team,e.team)&&G.teams[team]){const K=G.teams[team];
    ffMomAdd(K,e.isB?14:Math.min(12,Math.max(2,val/140)));
    if(K.fac==='UA'&&!e.isB){K.uaKills=(K.uaKills|0)+1;
      const tier=K.uaKills>=18?3:K.uaKills>=12?2:K.uaKills>=6?1:0;
      if(tier>(K.uaTier||0)){K.uaTier=tier;
        const msg=['','Fiber-Optic FPVs unlocked (jam-resistant)!','Sea Baby Turbo unlocked (+30% vs capital ships)!','Trophy Salvage unlocked (+15% vehicle kill bonus)!'][tier];
        log(K.id,'Workshop Adaptation Tier '+tier+': '+msg,'g');FXE('txt',[e.x|0,e.y|0,'ADAPTED T'+tier,K.id,-2]);}
      if((K.uaTier||0)>=3&&isVeh(e.s))K.credits+=Math.round((e.s.cost||0)*.15);}}
  // RU Retaliatory Launch if a >50%-charged Strike Center falls
  if(e.isB&&e.kind==='uplink'&&G.teams[e.team]&&G.teams[e.team].fac==='RU'){
    const V=G.teams[e.team];if(V.sup&&V.charge>=V.sup.charge*.5){V.charge=0;
      let foe=null;if(team!=null&&team!==e.team)foe=typeof hqOf==='function'?hqOf(team):null;
      const tx=foe?foe.x:e.x,ty=foe?foe.y:e.y;for(let i=0;i<3;i++)addStrike(tx+simRnd(-110,110),ty+simRnd(-110,110),2.6+i*.5,95,420,e.team,'');
      log(e.team,'Retaliatory Protocol launched from destroyed Strike Center!','w',tx,ty);}}
  // IL Heroic Merkava laser-mark on kill
  if(src&&!src.isB&&src.rank>=3&&G.teams[src.team]&&G.teams[src.team].fac==='IL'&&src.kind==='tank')ffMomAdd(G.teams[src.team],6);}

// Opening Gambits, Timed Rocket Rails, Retrofits auto-effects, MEDEVAC, Last-Stand, SA Overclock, AI Stances
function fflTick(dt){if(!G||!G.teams||MODE==='client')return;
  const TS=G.teams;
  // Timed Rocket Rails (Resistance artillery special)
  if(G.tRails&&G.tRails.length){for(let i=G.tRails.length-1;i>=0;i--){const r=G.tRails[i];if(G.t<r.t)continue;G.tRails.splice(i,1);
    if(r.mark){for(const e of G.ents)if(!e.dead&&!ally(e.team,r.team)&&Math.hypot(e.x-r.x,e.y-r.y)<(r.r||130))e.mark=G.t+8;continue;}
    for(let k=0;k<r.n;k++)addStrike(r.x+simRnd(-52,52),r.y+simRnd(-52,52),.8+k*.35,r.r,r.dmg,r.team,'');
    FXE('txt',[r.x,r.y,'TIMED SALVO!',r.team,-2]);}}
  // Periodic 1 s sweep
  G.fflT=(G.fflT||0)-dt;if(G.fflT>0)return;G.fflT=1;
  const tNow=G.t;
  for(let ti=0;ti<TS.length;ti++){const T=TS[ti];if(!T||T.reb||T.out||T.dummy)continue;const f=T.fac;
    // Opening Gambits once per match (excluded from Test Range / Sandbox)
    if(!T.opInit&&tNow>=1.2&&G.battle&&!G.sandbox){T.opInit=1;const hq=typeof hqOf==='function'?hqOf(ti):null;
      if((f==='US'||f==='IL')&&hq){T.reveals.push({x:MAPW/2,y:MAPH/2,r:460,t:12});log(ti,'Opening Intel: satellite pass scanning the center.','g',MAPW/2,MAPH/2);}
      else if(f==='UA'&&hq){const p=nearestPassXY('ground',hq.x+48,hq.y+28);if(p&&!popFull(T,'recon',1,f)){addUnit(ti,'recon',p[0],p[1]);log(ti,'Aerorozvidka scout team deployed at HQ.','g',p[0],p[1]);}}
      else if(f==='SA'||f==='AE'){T.credits+=300;log(ti,'Opening Reserve: +$300 treasury funds ready.','g');}
      else if((f==='RS'||f==='DW'||f==='OB')&&G.oil&&G.oil[0]){T.reveals.push({x:G.oil[0].x,y:G.oil[0].y,r:280,t:18});}
      else if(f==='RU'||f==='KP'){T.opRush=tNow+45;log(ti,'Rapid Staging: +16% early build speed for 45 s.','g');}}
    // SA Petro-Overclock drain
    if(ffHasSt(T,'over')){if(T.credits>=5)T.credits-=5;else{T.fSt=1;T.fStCd=tNow+20;log(ti,'Petro-Overclock stopped — low funds. Switched to Sovereign Reserve.','w');}}
    // Passive bloc/stance/last-stand checks
    if(G.battle){let hqAlive=false,tunAlive=0,carrAlive=false;
      for(let i=0;i<G.ents.length;i++){const e=G.ents[i];if(e.dead||e.team!==ti)continue;
        if(e.isB&&e.kind==='hq')hqAlive=true;
        else if(e.isB&&(e.kind==='tunnel'||e.kind==='fort')&&e.built>=1)tunAlive++;
        else if(!e.isB&&e.kind==='carrier')carrAlive=true;}
      if(!hqAlive&&((FFL_BLOC[f]==='RES'&&tunAlive>=2)||((f==='US'||f==='GB')&&carrAlive))){T.credits+=4;if(!T.lsMsg){T.lsMsg=1;log(ti,carrAlive?'Floating Carrier Command active!':'Underground Tunnel Command active!','g');}}
      // UA Fortress Mobilization below 40% HQ HP
      if(f==='UA'&&!T.lsDone){const hq=typeof hqOf==='function'?hqOf(ti):null;if(hq&&hq.hp>0&&hq.hp<hq.max*.4){T.lsDone=1;
        for(let i=0;i<3;i++){const p=nearestPassXY('ground',hq.x+simRnd(-60,60),hq.y+simRnd(-60,60));if(p)addUnit(ti,'inf',p[0],p[1]);}
        log(ti,'Fortress City Mobilization: volunteers rallying at HQ!','g',hq.x,hq.y);}}}
    // AI smart directive switching every 25 s
    if(T.ai&&tNow>=(T.ffAiT||30)){T.ffAiT=tNow+25;if((T.fStCd||0)<=tNow){const want=T.credits<700?0:tNow>240?1:0;if((T.fSt|0)!==want)ffSetStance(ti,want);}}}
  // Per-unit active flavor ticks (mine-plow, dozer-blade, RU garrison fortify, MEDEVAC, IL Heroic mark, Firepower auto-smoke)
  const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||e.team<0)continue;const T=TS[e.team];if(!T||T.reb)continue;
    if(e.isB){if(e.kind==='garrison'&&T.fac==='RU'&&e.civ&&e.civ.occ&&e.civ.occ.length){if(!e.ffFortT)e.ffFortT=tNow+15;}else e.ffFortT=0;continue;}
    if(e.ffPlow&&G.mines&&G.mines.length){for(let mi=G.mines.length-1;mi>=0;mi--){const mn=G.mines[mi];if(!mn.nav&&!ally(mn.team,e.team)&&Math.hypot(mn.x-e.x,mn.y-e.y)<52){mn.done=true;G.mines.splice(mi,1);FXE('boom',[mn.x|0,mn.y|0,8,0]);FXE('txt',[mn.x|0,mn.y|0,'CLEARED',e.team,-1]);G.mineV=(G.mineV|0)+1;}}}
    if(e.ffBlade&&G.rubN&&typeof rubFind==='function'){const rk=rubFind(e,58);if(rk>=0&&typeof rubDo==='function'){rubDo(rk);FXE('txt',[e.x|0,e.y|0,'CLEARED',e.team,-2]);}}
    if(e.kind==='airlift'&&(T.fac==='US'||T.fac==='IL')&&G.wnd&&G.wnd.length){
      for(let wi=G.wnd.length-1;wi>=0;wi--){const w=G.wnd[wi];if(ally(w.team,e.team)&&Math.hypot(w.x-e.x,w.y-e.y)<72){if(typeof wndRevive==='function'){wndRevive(w);if(typeof wndDrop==='function')wndDrop(wi,'MEDEVAC');ffMomAdd(T,5);}break;}}}
    if(e.rout>tNow&&(T.fac==='IL'||T.fac==='SA'||T.fac==='AE')&&typeof hasSmoke==='function'&&hasSmoke(e)&&!(e.smkCd>tNow))popSmoke(e);}
  // RES staggered bloc salvo saturation
  if(G.resSalvoT&&G.resSalvoT<tNow)G.resSalvoT=0;}

// Patch helpers cleanly for existing sub-modules (guarded & idempotent)
function ffHookSubmodules(){if(ffHookSubmodules._ok)return;ffHookSubmodules._ok=1;
  if(typeof ldCast==='function'){const _lc=ldCast;ldCast=function(team,k,x,y){const ok=_lc.apply(this,arguments);if(ok)try{ffLdPost(team,k,x,y);}catch(_){}return ok;};}
  if(typeof heroAbility==='function'){const _ha=heroAbility;heroAbility=function(u){const ok=_ha.apply(this,arguments);if(ok)try{ffHeroPost(u);}catch(_){}return ok;};}
  if(typeof droneLinkK==='function'){const _dl=droneLinkK;droneLinkK=function(u){const r=_dl.apply(this,arguments);const T=u&&G&&G.teams&&G.teams[u.team];if(T&&((T.fac==='UA'&&u.kind==='fpvt'&&(u.rank>=1||(T.uaTier||0)>=1))||ffHasSt(T,'kweb')))return{spd:1,rof:1,vis:1};return r;};}
  if(typeof civBail==='function'){const _cb=civBail;civBail=function(c,s){if(s>=2&&c&&c.occ&&c.occ.length&&G&&G.teams){const T=G.teams[c.occ[0].team];if(T&&msOf(T.fac).rout===0)return;}return _cb.apply(this,arguments);};}
  if(typeof sonarOf==='function'){const _so=sonarOf;sonarOf=function(m){let v=_so.apply(this,arguments);const T=m&&G&&G.teams&&G.teams[m.team];if(v>0&&T&&T.fac==='JP')v*=1.25;return v;};}
  if(typeof cfBreak==='function'){const _cf=cfBreak;cfBreak=function(team,other){const ok=_cf.apply(this,arguments);if(ok&&G&&G.teams&&G.teams[team]&&G.teams[team].fac==='IL'){const b=G.ents.find(e=>e.isB&&e.kind==='uplink'&&e.team===other&&!e.dead),O=G.teams[other];if(b&&O&&O.sup&&O.charge>=O.sup.charge*.7)G.teams[team].oath=G.t+CF.OATH*.5;}return ok;};}
  if(typeof ctGive==='function'){const _cg=ctGive;ctGive=function(from,to,amt){const f0=CF.AID_FEE;try{if(G&&G.teams&&G.teams[from]&&G.teams[to]&&blocOf(G.teams[from].fac)==='MEC'&&blocOf(G.teams[to].fac)==='MEC')CF.AID_FEE=0;return _cg.apply(this,arguments);}finally{CF.AID_FEE=f0;}};}
  if(typeof ctGift==='function'){const _ct=ctGift;ctGift=function(team,ids,to){const c0=CF.GIFT_CD;try{if(G&&G.teams&&G.teams[team]&&G.teams[to]&&blocOf(G.teams[team].fac)==='EUR'&&blocOf(G.teams[to].fac)==='EUR')CF.GIFT_CD=Math.round(c0*.5);return _ct.apply(this,arguments);}finally{CF.GIFT_CD=c0;}};}
  if(typeof ctTick==='function'){const _ck=ctTick;ctTick=function(dt){_ck.apply(this,arguments);if(G&&G.truce&&G.t%2<dt){for(const k in G.truce)if(G.truce[k]>G.t){const a=Math.floor(k/32),b=k%32,A=G.teams[a],B=G.teams[b];if(A&&B&&(A.fac==='SA'||A.fac==='AE'||A.fac==='CN'||B.fac==='SA'||B.fac==='AE'||B.fac==='CN')){A.credits+=2;B.credits+=2;}}}};}
  if(typeof smokeBlock==='function'){const _sb=smokeBlock;smokeBlock=function(x0,y0,x1,y1){return _sb.apply(this,arguments);};}}
ffHookSubmodules();

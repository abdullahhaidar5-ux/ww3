/* ===== Leader abilities (all 22 playable Force Commanders — real military chiefs of staff / top generals) =====
   ONE shared system for the leader unit (unit kind 'cleric') across all 22 playable factions.
   Each faction has its own unique commander with passive perks, one active ability [E], and one ultimate [Shift+E].
   Losing your commander is PERMANENT for the rest of the battle (T.ldDead = 1). Military vs military only.
   State: T.ld (cooldown stamps, buff windows, banners) — auto-saved by 07b-ckpt and synced in teamMsg ('ld').
   Per-unit buff stamps: insT, ordT, ldrDmgT, ldrDmgK, ldrRofT, ldrRngT, ldrSpdT, ldrDefT.
   Deterministic simulation: uses simRnd()/simRand() only, zero DOM, zero per-frame allocations. */
const LD_R=260;
const LDS={
  // ---- Axis of Resistance (Shia twists + Palestinian Resistance) ----
  IR:{n:'Mojtaba Khamenei',role:'Supreme Leader',col:0x4fe08a,
    short:'Steadfast infantry, rallying banners & artillery/drone fire · Sermon & Call to Arms',
    a:{n:'Sermon',cd:120,r:320,dur:25},u:{n:'Call to Arms',cd:300,k:6,cap:24}},
  RS:{n:'Sheikh Naim Qassem',role:'Secretary-General',col:0x66e078,
    short:'Hardened cover & tunnels, ambush bonus & fast rockets · Steadfast Line & Hidden Reserves',
    a:{n:'Steadfast Line',cd:120,r:320,dur:25},u:{n:'Hidden Reserves',cd:300,k:5,cap:24}},
  DW:{n:'Abdul-Malik al-Houthi',role:'Leader of the Revolution',col:0xe6b850,
    short:'Faster raiders & technicals, quick rockets & coastal launchers · Highland Rally & Red Sea Storm',
    a:{n:'Highland Rally',cd:120,r:320,dur:25},u:{n:'Red Sea Storm',cd:300,k:4,cap:16}},
  RV:{n:'Ahmad al-Hamidawi',role:'Brigades Leader',col:0xd9c24e,
    short:'Blast-resistant troops, base-defense bonus & rallying banners · Shrine Guard & Brigade Call-Up',
    a:{n:'Shrine Guard',cd:120,r:320,dur:25},u:{n:'Brigade Call-Up',cd:300,k:4,cap:20}},
  OB:{n:'Khalil al-Hayya',role:'Chairman, Hamas Political Bureau',col:0x47c978,
    short:'Stealthy cover ambushes & self-mending tunnels · Alley Ambush & Underground Surge',
    a:{n:'Alley Ambush',cd:120,r:320,dur:22},u:{n:'Underground Surge',cd:300,k:5,cap:24}},
  // ---- Western & European ----
  US:{n:'Gen. Dan Caine',role:'Chairman, Joint Chiefs of Staff',col:0x6cb6ff,
    short:'+$3/s logistics income & fast armor/air veteran ranks · Shock and Awe & Air-Land Surge',
    a:{n:'Shock and Awe',cd:120,r:280,dur:20,aim:1},u:{n:'Air-Land Surge',cd:300,dur:25,k:6,cap:12}},
  GB:{n:'ACM Sir Richard Knighton',role:'Chief of the Defense Staff',col:0x5fa6f5,
    short:'Steady defenders, quick rally & stealth detection · Hold the Line & Combined Ops',
    a:{n:'Hold the Line',cd:120,r:320,dur:25},u:{n:'Combined Ops',cd:300,dur:25,k:4,cap:10}},
  FR:{n:'Gen. Fabien Mandon',role:'Chief of the Defense Staff',col:0x6da8ff,
    short:'Faster vehicles, APCs & quick-reloading artillery · Rapid Strike & Force Projection',
    a:{n:'Rapid Strike',cd:120,r:320,dur:25},u:{n:'Force Projection',cd:300,k:4,cap:10}},
  DE:{n:'Gen. Carsten Breuer',role:'Chief of Defense',col:0x78c47a,
    short:'Hard-hitting, steady tanks · Mission Command & Armored Breakthrough',
    a:{n:'Mission Command',cd:120,r:320,dur:25},u:{n:'Armored Breakthrough',cd:300,dur:25}},
  IL:{n:'Lt. Gen. Eyal Zamir',role:'IDF Chief of the General Staff',col:0x7cc8ff,
    short:'Longer AA/Iron Dome reach & missile-resistant units · Iron Shield & Decisive Strike',
    a:{n:'Iron Shield',cd:120,r:300,dur:18},u:{n:'Decisive Strike',cd:300,dur:20}},
  UA:{n:'Gen. Mykhailo Drapatyi',role:'Commander-in-Chief',col:0xf0c94a,
    short:'Faster drone output & tough building defenders · Drone Swarm & Stand Together',
    a:{n:'Drone Swarm',cd:120,r:280,dur:15,aim:1},u:{n:'Stand Together',cd:300,dur:25}},
  // ---- Eurasian ----
  RU:{n:'Gen. Valery Gerasimov',role:'Chief of the General Staff',col:0x5ee39a,
    short:'Longer, faster artillery, rockets & jamming trucks · Maskirovka & Steel Steamroller',
    a:{n:'Maskirovka',cd:120,r:320,dur:20},u:{n:'Steel Steamroller',cd:300,dur:25,cap:3}},
  CN:{n:'Gen. Zhang Shengmin',role:'CMC Vice Chairman',col:0xe85a4f,
    short:'+$4/s income, faster factories & rapid-fire infantry · Information Dominance & Total Industry',
    a:{n:'Information Dominance',cd:120,r:420,dur:25},u:{n:'Total Industry',cd:300,dur:25,k:4,cap:16}},
  KP:{n:'Kim Jong Un',role:'Supreme Leader',col:0xf0c45a,
    short:'Faster nearby build, quick artillery & tough wounded units · Supreme Order & Mass Mobilization',
    a:{n:"Supreme Commander's Order",cd:120,r:320,dur:25,aim:1},u:{n:'Mass Mobilization',cd:300,dur:20,k:8,cap:24}},
  // ---- Indo-Pacific ----
  IN:{n:'Gen. N. S. Raja Subramani',role:'Chief of Defense Staff',col:0xffa94d,
    short:'Faster training & self-healing infantry · Cold Start & National Mobilization',
    a:{n:'Cold Start',cd:120,r:340,dur:25},u:{n:'National Mobilization',cd:300,dur:25,k:4,cap:20}},
  JP:{n:'Gen. Hiroaki Uchikura',role:'Chief of Staff, Joint Staff',col:0x88b8ff,
    short:'Longer ship/AA/radar reach, stealth spotting & vehicle repair · Precision Lock & Aegis Shield',
    a:{n:'Precision Lock',cd:120,r:520,dur:25},u:{n:'Aegis Shield',cd:300,dur:25}},
  KR:{n:'Gen. Jin Yong-seung',role:'Chairman, Joint Chiefs of Staff',col:0x9b8aff,
    short:'Longer, faster artillery & faster War Factories · Firestorm Answer & Tech Overdrive',
    a:{n:'Firestorm Answer',cd:120,r:320,dur:25,aim:1},u:{n:'Tech Overdrive',cd:300,dur:25}},
  PK:{n:'Field Marshal Asim Munir',role:'Chief of Defense Forces',col:0x5fd38a,
    short:'Deadlier AT/tanks in cover & faster jet rearm · Killbox Ambush & Swift Retort',
    a:{n:'Killbox Ambush',cd:120,r:300,dur:25,aim:1},u:{n:'Swift Retort',cd:300,dur:25,k:4,cap:10}},
  // ---- Middle East Regional ----
  SA:{n:'Gen. Fayyad al-Ruwaili',role:'Chief of the General Staff',col:0x5de0e6,
    short:'+$5/s war-chest income & faster jet rearm · Royal Air Umbrella & Joint Forces Surge',
    a:{n:'Royal Air Umbrella',cd:120,r:460,dur:25},u:{n:'Joint Forces Surge',cd:300,dur:25}},
  AE:{n:'Lt. Gen. Issa Saif Al Mazrouei',role:'Chief of Staff, Armed Forces',col:0x60d8d8,
    short:'Faster vehicle/air builds, missile protection & repair · Precision Command & Contract Rush',
    a:{n:'Precision Command',cd:120,r:280,dur:25,aim:1},u:{n:'Contract Rush',cd:300,k:4,cap:10}},
  TR:{n:'Gen. Selçuk Bayraktaroğlu',role:'Chief of the General Staff',col:0xf2be54,
    short:'Faster, rapid-fire drones & spotted-target artillery bonus · Drone Hunt & Combined Assault',
    a:{n:'Drone Hunt',cd:120,r:320,dur:15,aim:1},u:{n:'Combined Assault',cd:300,dur:25,k:4,cap:12}},
  EG:{n:'Lt. Gen. Ahmed Khalifa',role:'Chief of Staff, Armed Forces',col:0xd9b84c,
    short:'10% cheaper infantry & tanks, vehicle repair & steady morale · Crossing Smoke & Armored Corps Push',
    a:{n:'Crossing Smoke',cd:120,r:320,dur:20,aim:1},u:{n:'Armored Corps Push',cd:300,dur:25,k:6,cap:12}}
};
const LD_TIPS={
  IR:{p:'Steadfast: nearby infantry shake off pinning fire twice as fast and take 15% less artillery and air damage. Fallen soldiers near him raise rallying banners (+8% damage, up to 3). Nearby artillery and drones hit 10% harder.',
    a:'Sermon (120 s): he raises his hand and a green halo spreads 320 around him. For 25 s nearby ground units fire 20% faster, move 15% faster, and cannot be pinned down. [E]',
    u:'Call to Arms (300 s): 6 volunteer riflemen muster at him and at each Barracks (up to 24). [Shift+E]'},
  RS:{p:'Fortified Defense: nearby troops in cover/garrisons and nearby buildings, tunnels, and fortresses take 20% less damage. Nearby infantry shake off pinning fire twice as fast, ambush shots hit 15% harder, and rockets/mortars reload 15% faster.',
    a:'Steadfast Line (120 s): nearby infantry and anti-tank teams heal 15%, cannot be pinned down, and deal 25% more damage for 25 s. [E]',
    u:'Hidden Reserves (300 s): 5 fighters emerge at him and at every Tunnel, Fortress, and Barracks (up to 24). [Shift+E]'},
  DW:{p:'Raider Tempo: nearby infantry, light vehicles, and technicals move 15% faster and take 14% less damage while moving. Nearby rocket trucks and coastal batteries reload 15% faster.',
    a:'Highland Rally (120 s): nearby raiders and technicals gain +20% speed, +20% fire rate, and cannot be pinned down for 25 s. [E]',
    u:'Red Sea Storm (300 s): spawns 4 raiders and 2 technicals beside him, and nearby rocket trucks and coastal batteries fire a free volley at the nearest spotted enemy. [Shift+E]'},
  RV:{p:'Hardened Line: nearby ground units take 15% less blast and artillery damage and hit 12% harder near friendly buildings. Fallen soldiers near him raise rallying banners (+8% damage, up to 3).',
    a:'Shrine Guard (120 s): nearby ground units become fearless and Inspired for 25 s, and nearby friendly buildings and defenses repair 220 HP. [E]',
    u:'Brigade Call-Up (300 s): 4 riflemen and 2 anti-tank teams muster at him and at each Barracks (up to 20). [Shift+E]'},
  OB:{p:'Urban Shadow: nearby infantry in cover or rubble take 20% less damage, deal 18% more ambush damage, and recover from pinning fire twice as fast. Nearby tunnels mend 18 HP/s.',
    a:'Alley Ambush (120 s): pops cover smoke at him, and nearby infantry fire 25% faster, move 20% faster, and cannot be pinned down for 22 s. [E]',
    u:'Underground Surge (300 s): 5 fighters emerge at him and out of every Tunnel (up to 24). [Shift+E]'},
  US:{p:'Joint Logistics: earns +$3/s while alive. Nearby tanks and aircraft earn veteran ranks 50% faster.',
    a:'Shock and Awe (120 s): pick a target area to reveal and mark enemies for 15 s (+25% damage taken). Nearby tanks and aircraft deal 20% more damage for 20 s. [E]',
    u:'Air-Land Surge (300 s): deploys 6 infantry and 2 anti-tank teams beside him, and speeds up War Factory and Airfield production by 40% for 25 s. [Shift+E]'},
  GB:{p:'Steady Discipline: nearby stationary ground units take 14% less damage, shake off pinning fire and fear twice as fast, and spot hidden enemies within 320 m.',
    a:'Hold the Line (120 s): nearby ground units and defenses take 22% less damage, fire 20% faster, and clear fear for 25 s. [E]',
    u:'Combined Ops (300 s): deploys 4 infantry and 2 recon teams beside him, and boosts nearby ground, sea, and air units (+20% damage and fire rate for 25 s). [Shift+E]'},
  FR:{p:'Mobile Force: nearby wheeled vehicles, APCs, and artillery move 14% faster and reload 15% faster.',
    a:'Rapid Strike (120 s): nearby vehicles and aircraft gain +20% speed, +20% fire rate, and +15% damage for 25 s. [E]',
    u:'Force Projection (300 s): deploys 2 APCs and 4 infantry beside him and adds 30 s of charge to your Strike Center. [Shift+E]'},
  DE:{p:'Armored Mastery: nearby tanks deal 15% more damage and resist panic.',
    a:'Mission Command (120 s): nearby tanks and vehicles surge +20% faster, fire 20% faster, and clear fear and pinning fire for 25 s. [E]',
    u:'Armored Breakthrough (300 s): repairs nearby armor for 30% HP, clears critical damage, and speeds up War Factory production by 50% for 25 s. [Shift+E]'},
  IL:{p:'Layered Shield: nearby anti-air, SAM sites, and Iron Dome reach 15% farther. Nearby buildings and vehicles take 20% less damage from rockets, shells, and missiles.',
    a:'Iron Shield (120 s): projects a protective dome for 18 s cutting incoming damage by 45% and clears jamming and fear. [E]',
    u:'Decisive Strike (300 s): reveals a wide zone around the nearest enemy HQ or army for 20 s, drops 4 precision strikes, and instantly rearms all parked jets. [Shift+E]'},
  UA:{p:'Drone Innovation: nearby War Factories build drones 30% faster. Nearby buildings and infantry defending near buildings take 18% less damage and recover from pinning fire twice as fast.',
    a:'Drone Swarm (120 s): pick a target area to reveal and mark it while launching 4 strike drones from him toward the target. [E]',
    u:'Stand Together (300 s): delivers $1,000 emergency funds, repairs every friendly building by 20% HP, and Inspires all friendly infantry for 25 s. [Shift+E]'},
  RU:{p:'Deep Fires: nearby artillery, rocket launchers, and EW trucks gain +12% range and +12% fire rate.',
    a:'Maskirovka (120 s): drops wide smoke and a jamming blanket around him for 20 s that slows enemy fire and shields friendly troops inside. [E]',
    u:'Steel Steamroller (300 s): rolls 1 reserve tank out of each War Factory (up to 3) and boosts nearby armor and artillery (+20% damage and fire rate for 25 s). [Shift+E]'},
  CN:{p:'Industrial Scale: earns +$4/s while alive. Nearby production buildings work 20% faster, and nearby infantry fire 15% faster.',
    a:'Information Dominance (120 s): jams and marks enemies within 420 m while boosting nearby vehicles (+20% damage and fire rate for 25 s). [E]',
    u:'Total Industry (300 s): Barracks and Factories build 50% faster and 20% cheaper for 25 s, and 4 infantry form at each Barracks (up to 16). [Shift+E]'},
  KP:{p:'On-the-spot guidance: a production building beside him builds 25% faster; artillery near him reloads 15% faster. Unbreakable Spirit: wounded units near him keep full damage and speed; damaged vehicles mend slowly.',
    a:"Supreme Commander's Order (120 s): pick a target; every artillery and rocket unit within 320 m fires one free volley there, then fires 25% faster with +15% range for 25 s. [E]",
    u:'Mass Mobilization (300 s): for 20 s infantry train 50% faster and 25% cheaper, and 8 guard squads form at each Barracks (up to 24). [Shift+E]'},
  IN:{p:'Readiness: nearby production buildings work 20% faster, and nearby infantry heal 4 HP/s when out of combat.',
    a:'Cold Start (120 s): nearby tanks, vehicles, and infantry gain +20% speed and +20% damage for 25 s. [E]',
    u:'National Mobilization (300 s): base-wide production runs 45% faster for 25 s, and 4 infantry muster at each Barracks (up to 20). [Shift+E]'},
  JP:{p:'Integrated Sensors: nearby ships, AA, and radars gain +15% range and spot hidden enemies early. Nearby vehicles mend 5 HP/s when out of combat.',
    a:'Precision Lock (120 s): reveals 520 m around him, marks enemies, and boosts nearby ships, AA, and artillery (+18% range and damage for 25 s). [E]',
    u:'Aegis Shield (300 s): shields friendly buildings and ships (-25% damage taken) while AA, coastal, and naval units fire 25% faster with +18% range for 25 s. [Shift+E]'},
  KR:{p:'Firepower Tech: nearby artillery gains +12% range and +18% fire rate, and nearby War Factories build 18% faster.',
    a:'Firestorm Answer (120 s): pick a spot for an instant 3-shell counter-barrage, then nearby artillery fire 20% faster with +18% range for 25 s. [E]',
    u:'Tech Overdrive (300 s): War Factories build 45% faster for 25 s, and tanks, artillery, and aircraft gain +20% fire rate and +15% damage. [Shift+E]'},
  PK:{p:'Armor Killbox: nearby anti-tank teams and tanks holding still or in cover deal 18% more damage. Nearby airfields rearm jets 50% faster.',
    a:'Killbox Ambush (120 s): pick a spot to scatter 5 hidden anti-tank mines while boosting nearby tanks and AT teams (+20% damage and fire rate for 25 s). [E]',
    u:'Swift Retort (300 s): deploys 4 anti-tank teams beside him and gives nearby tanks and aircraft +25% damage and +18% speed for 25 s. [Shift+E]'},
  SA:{p:'War Chest: earns +$5/s while alive. Nearby airfields rearm parked jets 50% faster.',
    a:'Royal Air Umbrella (120 s): reveals 460 m around him and boosts nearby AA and aircraft (+18% range and +20% damage for 25 s). [E]',
    u:'Joint Forces Surge (300 s): delivers $1,500 instantly and speeds up base-wide production by 35% for 25 s. [Shift+E]'},
  AE:{p:'Precision Engineering: nearby War Factories and Airfields build 20% faster. Nearby vehicles and aircraft take 18% less missile/AT damage and mend 6 HP/s.',
    a:'Precision Command (120 s): pick a spot to reveal and mark enemies for 15 s while boosting nearby vehicles and aircraft (+20% damage and fire rate for 25 s). [E]',
    u:'Contract Rush (300 s): jumps every queued item in your Barracks, Factories, and Airfields ahead by 65% and deploys 4 infantry beside him. [Shift+E]'},
  TR:{p:'Drone Mastery: nearby drones fly 15% faster and fire 15% faster; nearby drones and artillery deal 15% more damage to marked targets.',
    a:'Drone Hunt (120 s): pick a target area to reveal and mark it, and launch 2 strike drones toward it. [E]',
    u:'Combined Assault (300 s): spawns 3 strike drones and 4 infantry beside him, speeds War Factory builds by 40%, and boosts nearby forces +18% damage for 25 s. [Shift+E]'},
  EG:{p:'Armored Reserves: infantry and tanks cost 10% less while he is alive. Nearby vehicles mend 5 HP/s and ground units shake off fear faster.',
    a:'Crossing Smoke (120 s): pick a spot to lay a 3-cloud smoke curtain while nearby tanks and infantry gain +20% speed and immunity to pinning fire for 20 s. [E]',
    u:'Armored Corps Push (300 s): deploys 6 infantry beside him, and nearby tanks gain +20% damage, -20% damage taken, and fearless morale for 25 s. [Shift+E]'}
};
const LDU=[],LDKT=[];   // living leader unit per team / faction key | null (rebuilt by ldTick; host only)
let LD_ACC=0,LD_ACC2=0;
function ldKind(fac){return LDS[fac]?fac:null;}
function ldState(T){if(!T.ld)T.ld={c1:0,c2:0,mm:0,shT:0,ph:[]};return T.ld;}
function ldNear(e,R){const u=LDU[e.team];if(!u||u.dead)return null;const dx=u.x-e.x,dy=u.y-e.y;return Math.abs(dx)<R&&Math.abs(dy)<R&&dx*dx+dy*dy<R*R?u:null;}
function _ldIsArtyOrRkt(s){return !!(s&&(s.cls==='arty'||s.rocket));}
function _ldIsBlast(wpn,src){return wpn==='shell'||wpn==='rocket'||wpn==='missile'||wpn==='bomb'||wpn==='super'||!!(src&&src.s&&(src.s.cls==='arty'||src.s.dom==='air'||src.s.rocket));}
function _ldIsStill(e){return !!(e&&!e.isB&&(G.t-(e.mv??-9)>2.5||(typeof coverAt==='function'&&coverAt(e.x,e.y))));}
function _ldNearFriendlyBld(e,r){const r2=r*r,E=G.ents;for(let i=0;i<E.length;i++){const b=E[i];if(b.isB&&!b.dead&&b.team===e.team){const dx=b.x-e.x,dy=b.y-e.y;if(dx*dx+dy*dy<r2)return true;}}return false;}

/* ---- passives & buff stamps read by the sim ---- */
function ldTaken(e,wpn,src){
  const k=LDKT[e.team],T=G.teams&&G.teams[e.team];if(!T)return 1;let m=1;
  if(e.ldrDefT>G.t)m*=.78;
  if(T.ld&&T.ld.shT>G.t&&(e.isB||(e.s&&e.s.dom==='naval')))m*=.75;
  if(!k)return m;
  if(!ldNear(e,LD_R))return m;
  if(e.isB){
    if((k==='RS'||k==='UA')&&e.kind!=='garrison')m*=.82;
    if(k==='IL'&&(wpn==='shell'||wpn==='rocket'||wpn==='missile'))m*=.80;
    return m;
  }
  const inf=isInf(e.s),veh=isVeh(e.s),bl=_ldIsBlast(wpn,src);
  if(k==='IR'&&inf&&bl)m*=.85;
  else if(k==='RS'&&inf&&(_ldIsStill(e)||e.inGar))m*=.80;
  else if(k==='DW'&&(inf||e.s.armor==='light'||/Technical/.test((e.s&&e.s.name)||''))&&(G.t-(e.mv??-9)<1.8))m*=.86;
  else if(k==='RV'&&e.s.dom==='ground'&&bl)m*=.85;
  else if(k==='OB'&&inf&&(_ldIsStill(e)||(typeof G!=='undefined'&&G.rubN&&typeof rubAt==='function'&&rubAt(e.x,e.y))))m*=.80;
  else if(k==='GB'&&e.s.dom==='ground'&&_ldIsStill(e))m*=.86;
  else if(k==='IL'&&veh&&(wpn==='shell'||wpn==='rocket'||wpn==='missile'))m*=.80;
  else if(k==='UA'&&inf&&_ldNearFriendlyBld(e,200))m*=.82;
  else if(k==='AE'&&(veh||e.s.dom==='air')&&(wpn==='at'||wpn==='missile'||wpn==='rocket'))m*=.82;
  return m;
}
function ldSupp(u){
  if(u.isB||!isInf(u.s))return 1;const k=LDKT[u.team];
  if(!k)return 1;
  if((k==='IR'||k==='RS'||k==='OB'||k==='GB'||k==='UA')&&ldNear(u,LD_R))return 2;
  return 1;
}
function ldDmg(src){
  if(src.isB)return 1;const k=LDKT[src.team],T=G.teams&&G.teams[src.team];if(!T)return 1;let m=1;
  if(src.ldrDmgT>G.t)m*=(src.ldrDmgK||1.2);
  if(!k)return m;
  if((k==='IR'||k==='RV')&&T.ld&&T.ld.ph&&T.ld.ph.length){let n=0;
    for(let i=0;i<T.ld.ph.length;i++){const b=T.ld.ph[i];if(b.t>G.t){const dx=b.x-src.x,dy=b.y-src.y;if(dx*dx+dy*dy<40000)n++;}}
    m*=1+.08*Math.min(3,n);}
  if(!ldNear(src,LD_R))return m;
  const inf=isInf(src.s),s=src.s;
  if(k==='IR'&&(_ldIsArtyOrRkt(s)||s.cls==='drone'))m*=1.10;
  else if(k==='RS'&&inf&&_ldIsStill(src))m*=1.15;
  else if(k==='RV'&&_ldNearFriendlyBld(src,220))m*=1.12;
  else if(k==='OB'&&inf&&_ldIsStill(src))m*=1.18;
  else if(k==='DE'&&s.cls==='tank')m*=1.15;
  else if(k==='PK'&&(s.cls==='tank'||src.kind==='at'||src.kind==='atk')&&_ldIsStill(src))m*=1.18;
  else if(k==='TR'&&(_ldIsArtyOrRkt(s)||s.cls==='drone')&&src.target&&src.target.mark>G.t)m*=1.15;
  return m;
}
/* reload / fire-rate multiplier (smaller = faster, like the rest of rofMult) */
function ldRof(u){
  if(u.isB)return 1;let m=1;
  if(u.insT>G.t)m*=1/1.2;
  if(u.ordT>G.t)m*=.8;
  if(u.ldrRofT>G.t)m*=.82;
  const k=LDKT[u.team];if(!k||!ldNear(u,LD_R))return m;
  const s=u.s;
  if(k==='KP'&&_ldIsArtyOrRkt(s))m*=.87;
  else if(k==='RS'&&(_ldIsArtyOrRkt(s)||u.kind==='mortar'))m*=.87;
  else if(k==='DW'&&(_ldIsArtyOrRkt(s)||u.kind==='coast'))m*=.87;
  else if(k==='FR'&&(isVeh(s)||_ldIsArtyOrRkt(s)))m*=.87;
  else if(k==='RU'&&(_ldIsArtyOrRkt(s)||u.kind==='ew'))m*=.89;
  else if(k==='CN'&&isInf(s))m*=.87;
  else if(k==='KR'&&_ldIsArtyOrRkt(s))m*=.85;
  else if(k==='TR'&&s.cls==='drone')m*=.87;
  return m;
}
function ldRng(e){
  if(!e||e.isB)return 1;let m=1;
  if(e.ldrRngT>G.t)m*=1.18;
  const k=LDKT[e.team];if(!k||!ldNear(e,LD_R))return m;
  const s=e.s;
  if(k==='IL'&&(s.cls==='aa'||e.kind==='idome'))m*=1.15;
  else if(k==='RU'&&(_ldIsArtyOrRkt(s)||e.kind==='ew'))m*=1.12;
  else if(k==='JP'&&(s.dom==='naval'||s.cls==='aa'||e.kind==='cbr'))m*=1.15;
  else if(k==='KR'&&_ldIsArtyOrRkt(s))m*=1.12;
  return m;
}
function ldSpd(u){
  if(!u||u.isB)return 1;let m=1;
  if(u.ldrSpdT>G.t)m*=1.2;
  const k=LDKT[u.team];if(!k||!ldNear(u,LD_R))return m;
  const s=u.s;
  if(k==='DW'&&(isInf(s)||s.armor==='light'||/Technical/.test(s.name||'')))m*=1.15;
  else if(k==='FR'&&(isVeh(s)||_ldIsArtyOrRkt(s)))m*=1.14;
  else if(k==='TR'&&s.cls==='drone')m*=1.15;
  return m;
}
function ldXp(src){
  if(!src||src.isB)return 1;const k=LDKT[src.team];
  if(k==='US'&&(src.s.cls==='tank'||src.s.dom==='air')&&ldNear(src,LD_R))return 1.5;
  return 1;
}
function ldProd(T,bl,s){
  const k=LDKT[T.id];let m=1;const u=LDU[T.id];
  if(k&&u&&!u.dead){
    let beside=false;for(let i=0;i<bl.length;i++){const b=bl[i],dx=b.x-u.x,dy=b.y-u.y;if(dx*dx+dy*dy<14400){beside=true;break;}}
    if(beside){
      if(k==='KP')m=1.25;
      else if(k==='UA'&&s.cls==='drone')m=1.3;
      else if(k==='CN'||k==='IN')m=1.2;
      else if(k==='KR'&&s.from==='factory')m=1.18;
      else if(k==='AE'&&(s.from==='factory'||s.from==='airfield'))m=1.2;
    }
  }
  if(T.ld&&T.ld.mm>G.t){
    if(k==='KP'&&s.from==='barracks'&&isInf(s))m*=1.5;
    else if(k==='US'&&(s.from==='factory'||s.from==='airfield'))m*=1.4;
    else if(k==='DE'&&s.from==='factory')m*=1.5;
    else if(k==='CN'&&(s.from==='barracks'||s.from==='factory'))m*=1.5;
    else if(k==='IN')m*=1.45;
    else if(k==='KR'&&s.from==='factory')m*=1.45;
    else if(k==='SA')m*=1.35;
    else if(k==='TR'&&s.from==='factory')m*=1.4;
  }
  return m;
}
function ldCost(T,s){
  const k=LDKT[T.id];let m=1;
  if(T.ld&&T.ld.mm>G.t){
    if(k==='KP'&&s.from==='barracks'&&isInf(s))m*=.75;
    else if(k==='CN'&&(s.from==='barracks'||s.from==='factory'))m*=.80;
  }
  if(k==='EG'&&LDU[T.id]&&!LDU[T.id].dead&&(isInf(s)||s.cls==='tank'))m*=.90;
  return m;
}
/* a soldier fell near IR or RV commander: rallying banner rises for 20 s */
function ldFell(e){
  const k=LDKT[e.team];if((k!=='IR'&&k!=='RV')||!isInf(e.s)||!ldNear(e,LD_R))return;
  const T=G.teams[e.team],L=ldState(T);
  L.ph=L.ph.filter(b=>b.t>G.t);
  if(L.ph.length<3)L.ph.push({x:e.x,y:e.y,t:G.t+20});
  else{const o=L.ph.reduce((a,b)=>a.t<b.t?a:b);o.x=e.x;o.y=e.y;o.t=G.t+20;}
  martyrBanner(e,20);FXE('txt',[e.x|0,e.y|0,'RALLY!',e.team,-2]);
}
function ldLeaderDied(e){
  const T=G.teams[e.team],z=msOf(T.fac).rout===0;
  FXE('vig',[e.team,z?'#2f8f55':'#b3262c',z?0:1],e.team);
}

/* ---- per-tick: find living leaders, expire banners, passive income, heal/repair/rearm ---- */
function ldTick(dt){
  if(MODE==='client'||!G.teams)return;LD_ACC+=dt;if(LD_ACC<.1)return;const d=LD_ACC;LD_ACC=0;
  let anyLd=false;const TS=G.teams;
  for(let i=0;i<TS.length;i++){const T=TS[i],k=T.reb||T.dummy?null:ldKind(T.fac);LDKT[T.id]=k;LDU[T.id]=null;if(k)anyLd=true;}
  if(!anyLd)return;
  const E=G.ents;for(let i=0;i<E.length;i++){const e=E[i];if(e.kind==='cleric'&&!e.dead&&!e.isB&&LDKT[e.team])LDU[e.team]=e;}
  LD_ACC2+=d;if(LD_ACC2<.5)return;const dd=LD_ACC2;LD_ACC2=0;
  for(let i=0;i<TS.length;i++){
    const T=TS[i],k=LDKT[T.id];if(!k)continue;
    if(T.ld&&T.ld.ph&&T.ld.ph.length){let exp=false;for(let j=0;j<T.ld.ph.length;j++)if(T.ld.ph[j].t<=G.t){exp=true;break;}if(exp)T.ld.ph=T.ld.ph.filter(b=>b.t>G.t);}
    const lu=LDU[T.id];if(!lu||lu.dead)continue;
    if(k==='US')T.credits+=3*dd;
    else if(k==='CN')T.credits+=4*dd;
    else if(k==='SA')T.credits+=5*dd;
    if(k==='GB'||k==='JP'){
      const dr2=320*320,lx=lu.x,ly=lu.y,tid=T.id;
      for(let j=0;j<E.length;j++){const o=E[j];if(o.dead||ally(o.team,tid)||o.team===G.reb)continue;const dx=o.x-lx,dy=o.y-ly;if(dx*dx+dy*dy<=dr2)o.detT=Math.max(o.detT||0,G.t+1.2);}
    }
  }
  const r2=LD_R*LD_R;
  for(let i=0;i<E.length;i++){
    const e=E[i];if(e.dead)continue;
    const k=LDKT[e.team],lu=LDU[e.team];if(!k||!lu||lu.dead)continue;
    const dx=e.x-lu.x,dy=e.y-lu.y;if(dx*dx+dy*dy>r2)continue;
    if(e.isB){
      if(k==='OB'&&e.kind==='tunnel'&&e.hp<e.max)e.hp=Math.min(e.max,e.hp+18*dd);
      continue;
    }
    if(!e.s)continue;
    const calm=G.t-(e.lastHit||-99)>4;
    if(k==='KP'&&e.s.dom==='ground'){
      if(e.hp<e.max*.4&&e.crit)e.crit&=4;
      if(isVeh(e.s)&&e.hp<e.max*.6&&e.kind!=='harv')e.hp=Math.min(e.max*.6,e.hp+e.max*.01*dd);
    }else if(k==='GB'){
      if(e.fear>0)e.fear=Math.max(0,e.fear-.06*dd);
    }else if(k==='DE'&&e.s.cls==='tank'&&e.fear>0){
      e.fear=Math.max(0,e.fear-.05*dd);
    }else if(k==='EG'){
      if(isVeh(e.s)&&e.hp<e.max&&e.kind!=='harv')e.hp=Math.min(e.max,e.hp+5*dd);
      if(e.fear>0)e.fear=Math.max(0,e.fear-.05*dd);
    }else if(k==='IN'&&isInf(e.s)&&calm&&e.hp<e.max){
      e.hp=Math.min(e.max,e.hp+4*dd);
    }else if(k==='JP'&&isVeh(e.s)&&calm&&e.hp<e.max&&e.kind!=='harv'){
      e.hp=Math.min(e.max,e.hp+5*dd);
    }else if(k==='AE'&&(isVeh(e.s)||e.s.dom==='air')&&e.hp<e.max&&e.kind!=='harv'){
      e.hp=Math.min(e.max,e.hp+6*dd);
    }
    if((k==='SA'||k==='PK')&&e.kind==='jet'&&e.state==='park'&&e.ammo<e.s.ammo){
      e.rt=(e.rt||0)+dd*.5;
    }
  }
}

/* ---- ability helpers ---- */
function ldSpawn(T,x,y,n,kind){kind=kind||'inf';let made=0;for(let i=0;i<n;i++){const p=nearestPassXY(kind==='drone'?'air':'ground',x+simRnd(-60,60),y+simRnd(-60,60));if(!p)continue;const nu=addUnit(T.id,kind,p[0],p[1]);if(nu)made++;}return made;}
function ldMuster(T,u,perB,cap,bKinds,uKind){
  bKinds=bKinds||['barracks'];uKind=uKind||'inf';
  let made=ldSpawn(T,u.x,u.y,perB,uKind);
  const bl=G.ents.filter(e=>e.isB&&e.team===T.id&&bKinds.indexOf(e.kind)>=0&&e.built>=1&&!e.dead);
  for(const b of bl){if(made>=cap)break;made+=ldSpawn(T,b.x,b.y+(b.size||40)/2+30,Math.min(perB,cap-made),uKind);}
  return made;
}
function _ldMarkArea(team,x,y,r,dur,jam){
  const r2=r*r,E=G.ents;let n=0;
  for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||ally(e.team,team)||e.team===G.reb)continue;const dx=e.x-x,dy=e.y-y;if(dx*dx+dy*dy<r2){e.mark=Math.max(e.mark||0,G.t+dur);if(jam&&!e.isB)e.jamSlow=Math.max(e.jamSlow||0,G.t+dur);n++;}}
  return n;
}
function _ldNearestEnemy(team,x,y){
  let best=null,bd=1e18,E=G.ents;
  for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||ally(e.team,team)||e.team===G.reb||!seenBy(team,e))continue;const dx=e.x-x,dy=e.y-y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;best=e;}}
  return best;
}
function _ldAddReveal(T,x,y,r,dur){T.reveals=T.reveals||[];T.reveals.push({x,y,r,t:dur});}
function _ldSpawnDrones(T,u,n,tx,ty){
  let made=0;for(let i=0;i<n;i++){const p=nearestPassXY('air',u.x+simRnd(-40,40),u.y+simRnd(-40,40))||[u.x,u.y];const nu=addUnit(T.id,'drone',p[0],p[1]);if(nu){made++;nu.order={type:'amove',x:tx+simRnd(-45,45),y:ty+simRnd(-45,45)};}}
  return made;
}
function _ldSmoke(team,x,y,r,dur){
  (G.smokes=G.smokes||[]).push({team,x,y,r,t:G.t+dur});
  FXE('smoke',[x|0,y|0,r],team);
}

/* ---- cast active [E] or ultimate [Shift+E] ---- */
function ldCast(team,k,x,y){
  const T=G.teams[team],u=LDU[team],fac=LDKT[team];
  if(!T||!u||u.dead||!fac)return false;
  const S=LDS[fac],L=ldState(T),ai=!!T.ai,slot=k==='u'?'c2':'c1',A=S[k==='u'?'u':'a'];
  if(L[slot]>G.t){if(!ai)log(team,`${A.n}: ready in ${Math.ceil(L[slot]-G.t)} s.`,'w');return false;}
  const nm=ldrName(fac),dur=A.dur||25,r=A.r||320,r2=r*r,E=G.ents;
  const needAim=(k==='a'&&A.aim);
  if(needAim&&!(x>0||y>0))return false;
  if(k==='a'){
    let n=0;
    if(fac==='IR'){
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&e.s&&e.s.dom==='ground'&&e.kind!=='harv'&&e.kind!=='dozer'&&(e.x-u.x)**2+(e.y-u.y)**2<r2){e.insT=G.t+dur;e.supp=0;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('halo',[u.x|0,u.y|0,r*.55,0xa6ffc8],team);FXE('txt',[u.x|0,u.y|0,'SERMON',team,-2]);
      log(team,`${nm} raises his hand: "Labbaik ya Hussein!" ${n} units are Inspired for ${dur} s (+20% ROF, +15% speed, no suppression).`,'r:hab');
    }else if(fac==='RS'){
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&isInf(e.s)&&(e.x-u.x)**2+(e.y-u.y)**2<r2){e.hp=Math.min(e.max,e.hp+e.max*.15);e.supp=0;e.insT=G.t+dur;e.ldrDmgT=G.t+dur;e.ldrDmgK=1.25;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'STEADFAST LINE',team,-2]);
      log(team,`${nm}: Steadfast Line! ${n} infantry healed 15%, unpinned, and deal +25% damage for ${dur} s.`,'r:hab');
    }else if(fac==='DW'){
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(isInf(e.s)||e.s.armor==='light'||/Technical/.test(e.s.name||''))&&(e.x-u.x)**2+(e.y-u.y)**2<r2){e.ldrSpdT=G.t+dur;e.ldrRofT=G.t+dur;e.insT=G.t+dur;e.supp=0;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'HIGHLAND RALLY',team,-2]);
      log(team,`${nm}: Highland Rally! ${n} raiders surge faster and fire rapidly for ${dur} s.`,'r:hab');
    }else if(fac==='RV'){
      for(const e of E){if(e.dead||e.team!==team)continue;if((e.x-u.x)**2+(e.y-u.y)**2>r2)continue;
        if(e.isB){e.hp=Math.min(e.max,e.hp+220);n++;}else if(e.s.dom==='ground'){e.insT=G.t+dur;e.supp=0;e.fear=0;e.ldrDefT=G.t+dur;n++;}}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'SHRINE GUARD',team,-2]);
      log(team,`${nm}: Shrine Guard! Ground units fearless and Inspired; nearby buildings repaired.`,'r:hab');
    }else if(fac==='OB'){
      _ldSmoke(team,u.x,u.y,110,14);
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&isInf(e.s)&&(e.x-u.x)**2+(e.y-u.y)**2<r2){e.ldrRofT=G.t+dur;e.ldrSpdT=G.t+dur;e.insT=G.t+dur;e.supp=0;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'ALLEY AMBUSH',team,-2]);
      log(team,`${nm}: Alley Ambush! Cover smoke deployed and ${n} infantry strike fast for ${dur} s.`,'r:hab');
    }else if(fac==='US'){
      _ldAddReveal(T,x,y,r,15);n=_ldMarkArea(team,x,y,r,15,false);
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='tank'||e.s.dom==='air')&&(e.x-u.x)**2+(e.y-u.y)**2<360*360){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;}
      FXE('halo',[x|0,y|0,r,S.col],team);FXE('txt',[x|0,y|0,'SHOCK & AWE',team,-2]);
      log(team,`${nm}: Shock and Awe! Target area revealed & ${n} enemies marked; nearby armor & air +20% damage.`,'r:hab');
    }else if(fac==='GB'){
      for(const e of E){if(e.dead||e.team!==team)continue;if((e.x-u.x)**2+(e.y-u.y)**2>r2)continue;
        if(!e.isB&&e.s.dom==='ground'){e.ldrDefT=G.t+dur;e.ldrRofT=G.t+dur;e.fear=0;e.supp=0;n++;}else if(e.isB&&(e.kind==='turret'||e.kind==='sam'||e.kind==='bunker')){e.ldrDefT=G.t+dur;n++;}}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'HOLD THE LINE',team,-2]);
      log(team,`${nm}: Hold the Line! ${n} defenders take 22% less damage and fire faster for ${dur} s.`,'r:hab');
    }else if(fac==='FR'){
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(isVeh(e.s)||e.s.dom==='air')&&(e.x-u.x)**2+(e.y-u.y)**2<360*360){e.ldrSpdT=G.t+dur;e.ldrRofT=G.t+dur;e.ldrDmgT=G.t+dur;e.ldrDmgK=1.15;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'RAPID STRIKE',team,-2]);
      log(team,`${nm}: Rapid Strike! ${n} vehicles and aircraft surge faster and hit harder for ${dur} s.`,'r:hab');
    }else if(fac==='DE'){
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&isVeh(e.s)&&(e.x-u.x)**2+(e.y-u.y)**2<r2){e.ldrSpdT=G.t+dur;e.ldrRofT=G.t+dur;e.fear=0;e.supp=0;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'MISSION COMMAND',team,-2]);
      log(team,`${nm}: Mission Command! ${n} armored vehicles push faster and fire rapidly for ${dur} s.`,'r:hab');
    }else if(fac==='IL'){
      G.shields=G.shields||[];G.shields.push({team,x:u.x,y:u.y,r,t:G.t+dur,k:.55});
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.x-u.x)**2+(e.y-u.y)**2<r2){e.jamSlow=0;e.fear=0;e.supp=0;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'IRON SHIELD',team,-2]);
      log(team,`${nm}: Iron Shield! Defensive dome absorbs 45% damage for ${dur} s.`,'r:hab');
    }else if(fac==='UA'){
      _ldAddReveal(T,x,y,r,15);_ldMarkArea(team,x,y,r,15,false);n=_ldSpawnDrones(T,u,4,x,y);
      FXE('halo',[x|0,y|0,r*.7,S.col],team);FXE('txt',[u.x|0,u.y|0,'DRONE SWARM',team,-2]);
      log(team,`${nm}: Drone Swarm! ${n} strike drones launched onto target area.`,'r:hab');
    }else if(fac==='RU'){
      _ldSmoke(team,u.x,u.y,150,dur);G.shields=G.shields||[];G.shields.push({team,x:u.x,y:u.y,r,t:G.t+dur,k:.75});
      n=_ldMarkArea(team,u.x,u.y,r,dur,true);
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'MASKIROVKA',team,-2]);
      log(team,`${nm}: Maskirovka! Wide smoke & jamming shroud hides friendly troops and scrambles ${n} enemies.`,'r:hab');
    }else if(fac==='CN'){
      n=_ldMarkArea(team,u.x,u.y,r,dur,true);
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&isVeh(e.s)&&(e.x-u.x)**2+(e.y-u.y)**2<360*360){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;e.ldrRofT=G.t+dur;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'INFO DOMINANCE',team,-2]);
      log(team,`${nm}: Information Dominance! Jammed & marked ${n} enemies; nearby vehicles +20% fire.`,'r:hab');
    }else if(fac==='KP'){
      for(const e of E){if(e.dead||e.isB||e.team!==team||!e.s||!_ldIsArtyOrRkt(e.s))continue;if(Math.hypot(e.x-u.x,e.y-u.y)>r)continue;
        n++;e.ordT=G.t+dur;addStrike(x+simRnd(-55,55),y+simRnd(-55,55),2.3+Math.min(1.6,n*.05),(e.s.splash||55)+6,Math.round((e.s.dmg||72)*3),team,'');}
      if(!n){if(!ai)log(team,"Supreme Commander's Order: no artillery or rocket units within reach of him.",'w');return false;}
      for(let i=0;i<4;i++){const a=i*1.571+.4;FXE('flag',[(u.x+Math.cos(a)*70)|0,(u.y+Math.sin(a)*70)|0,team,10],team);}
      FXE('halo',[u.x|0,u.y|0,r,0xe0402e],team);FXE('txt',[u.x|0,u.y|0,'SUPREME ORDER',team,-2]);
      log(team,`${nm} gives the order. ${n} artillery units fire together, then fire faster and farther for ${dur} s.`,'r:hab');
    }else if(fac==='IN'){
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&e.s.dom==='ground'&&(e.x-u.x)**2+(e.y-u.y)**2<r2){e.ldrSpdT=G.t+dur;e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'COLD START',team,-2]);
      log(team,`${nm}: Cold Start! ${n} ground units surge forward with +20% speed and damage.`,'r:hab');
    }else if(fac==='JP'){
      _ldAddReveal(T,u.x,u.y,r,20);_ldMarkArea(team,u.x,u.y,r,20,false);
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.dom==='naval'||e.s.cls==='aa'||_ldIsArtyOrRkt(e.s))){e.ldrRngT=G.t+dur;e.ldrDmgT=G.t+dur;e.ldrDmgK=1.18;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'PRECISION LOCK',team,-2]);
      log(team,`${nm}: Precision Lock! Area revealed & marked; ${n} ships, AA, and artillery boosted.`,'r:hab');
    }else if(fac==='KR'){
      for(let i=0;i<3;i++)addStrike(x+simRnd(-50,50),y+simRnd(-50,50),1.4+i*.3,75,260,team,'');
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&_ldIsArtyOrRkt(e.s)&&(e.x-u.x)**2+(e.y-u.y)**2<380*380){e.ldrRofT=G.t+dur;e.ldrRngT=G.t+dur;n++;}
      FXE('halo',[x|0,y|0,110,S.col],team);FXE('txt',[x|0,y|0,'FIRESTORM',team,-2]);
      log(team,`${nm}: Firestorm Answer! Counter-barrage inbound and ${n} artillery boosted for ${dur} s.`,'r:hab');
    }else if(fac==='PK'){
      if(!G.mines)G.mines=[];let laid=0;
      for(let i=0;i<5;i++){const a=i*1.2566,mx=x+Math.cos(a)*46,my=y+Math.sin(a)*46;if(passXY('ground',mx,my)){G.mines.push({x:mx|0,y:my|0,team,arm:G.t+2,dt:{}});laid++;}}
      if(laid)G.mineV=(G.mineV|0)+1;
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='tank'||e.kind==='at'||e.kind==='atk')&&(e.x-u.x)**2+(e.y-u.y)**2<360*360){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;e.ldrRofT=G.t+dur;n++;}
      FXE('halo',[x|0,y|0,90,S.col],team);FXE('txt',[x|0,y|0,'KILLBOX AMBUSH',team,-2]);
      log(team,`${nm}: Killbox Ambush! ${laid} hidden AT mines laid and ${n} tanks/AT teams boosted.`,'r:hab');
    }else if(fac==='SA'){
      _ldAddReveal(T,u.x,u.y,r,20);
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='aa'||e.s.dom==='air')){e.ldrRngT=G.t+dur;e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;n++;}
      FXE('halo',[u.x|0,u.y|0,r,S.col],team);FXE('txt',[u.x|0,u.y|0,'AIR UMBRELLA',team,-2]);
      log(team,`${nm}: Royal Air Umbrella! Sky revealed and ${n} AA & aircraft boosted for ${dur} s.`,'r:hab');
    }else if(fac==='AE'){
      _ldAddReveal(T,x,y,r,15);n=_ldMarkArea(team,x,y,r,15,false);
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(isVeh(e.s)||e.s.dom==='air')){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;e.ldrRofT=G.t+dur;}
      FXE('halo',[x|0,y|0,r,S.col],team);FXE('txt',[x|0,y|0,'PRECISION CMD',team,-2]);
      log(team,`${nm}: Precision Command! ${n} targets marked; vehicles & aircraft hit 20% harder.`,'r:hab');
    }else if(fac==='TR'){
      _ldAddReveal(T,x,y,r,18);_ldMarkArea(team,x,y,r,18,false);n=_ldSpawnDrones(T,u,2,x,y);
      FXE('halo',[x|0,y|0,r*.8,S.col],team);FXE('txt',[x|0,y|0,'DRONE HUNT',team,-2]);
      log(team,`${nm}: Drone Hunt! Target revealed & marked; ${n} strike drones dispatched.`,'r:hab');
    }else if(fac==='EG'){
      for(let i=-1;i<=1;i++)_ldSmoke(team,x+i*75,y,95,18);
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='tank'||isInf(e.s))&&(e.x-u.x)**2+(e.y-u.y)**2<360*360){e.ldrSpdT=G.t+dur;e.insT=G.t+dur;e.supp=0;n++;}
      FXE('halo',[x|0,y|0,120,S.col],team);FXE('txt',[x|0,y|0,'CROSSING SMOKE',team,-2]);
      log(team,`${nm}: Crossing Smoke! 3-cloud screen laid and ${n} tanks/infantry surge unpinned.`,'r:hab');
    }
  }else{
    // Ultimate [Shift+E]
    if(fac==='IR'){
      const n=ldMuster(T,u,A.k,A.cap);
      FXE('halo',[u.x|0,u.y|0,200,S.col],team);FXE('txt',[u.x|0,u.y|0,'CALL TO ARMS',team,-2]);
      log(team,`Call to Arms! ${n} volunteer riflemen muster around ${nm} and at your Barracks.`,'r:hab');
    }else if(fac==='RS'){
      const n=ldMuster(T,u,A.k,A.cap,['tunnel','fort','barracks']);
      FXE('halo',[u.x|0,u.y|0,220,S.col],team);FXE('txt',[u.x|0,u.y|0,'HIDDEN RESERVES',team,-2]);
      log(team,`Hidden Reserves! ${n} fighters emerge from cover, Tunnels, and Barracks.`,'r:hab');
    }else if(fac==='DW'){
      let n=ldSpawn(T,u.x,u.y,4,'inf')+ldSpawn(T,u.x,u.y,2,'tank');
      const foe=_ldNearestEnemy(team,u.x,u.y);
      if(foe)for(const e of E)if(!e.dead&&e.team===team&&(_ldIsArtyOrRkt(e.s)||e.kind==='coast')&&(e.x-u.x)**2+(e.y-u.y)**2<420*420){addStrike(foe.x+simRnd(-55,55),foe.y+simRnd(-55,55),2.2,68,210,team,'');n++;}
      FXE('halo',[u.x|0,u.y|0,240,S.col],team);FXE('txt',[u.x|0,u.y|0,'RED SEA STORM',team,-2]);
      log(team,`Red Sea Storm! Raiders and technicals surge forward with a coordinated rocket salvo.`,'r:hab');
    }else if(fac==='RV'){
      const n=ldMuster(T,u,2,12,['barracks'],'inf')+ldMuster(T,u,1,8,['barracks'],'at');
      FXE('halo',[u.x|0,u.y|0,220,S.col],team);FXE('txt',[u.x|0,u.y|0,'BRIGADE CALL-UP',team,-2]);
      log(team,`Brigade Call-Up! ${n} riflemen and anti-tank teams rally around ${nm} and Barracks.`,'r:hab');
    }else if(fac==='OB'){
      const n=ldMuster(T,u,A.k,A.cap,['tunnel']);
      FXE('halo',[u.x|0,u.y|0,220,S.col],team);FXE('txt',[u.x|0,u.y|0,'UNDERGROUND SURGE',team,-2]);
      log(team,`Underground Surge! ${n} fighters emerge beside ${nm} and out of every Tunnel.`,'r:hab');
    }else if(fac==='US'){
      L.mm=G.t+dur;const n=ldSpawn(T,u.x,u.y,6,'inf')+ldSpawn(T,u.x,u.y,2,'at');
      FXE('halo',[u.x|0,u.y|0,250,S.col],team);FXE('txt',[u.x|0,u.y|0,'AIR-LAND SURGE',team,-2]);
      log(team,`Air-Land Surge! ${n} troops deployed; Factories and Airfields build 40% faster for ${dur} s.`,'r:hab');
    }else if(fac==='GB'){
      const n=ldSpawn(T,u.x,u.y,4,'inf')+ldSpawn(T,u.x,u.y,2,'recon');
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.x-u.x)**2+(e.y-u.y)**2<420*420){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;e.ldrRofT=G.t+dur;}
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'COMBINED OPS',team,-2]);
      log(team,`Combined Ops! ${n} scouts and infantry dropped; nearby air, sea, and land boosted +20%.`,'r:hab');
    }else if(fac==='FR'){
      const n=ldSpawn(T,u.x,u.y,2,'apc')+ldSpawn(T,u.x,u.y,4,'inf');T.charge=(T.charge||0)+30;
      FXE('halo',[u.x|0,u.y|0,240,S.col],team);FXE('txt',[u.x|0,u.y|0,'FORCE PROJECTION',team,-2]);
      log(team,`Force Projection! ${n} rapid-reaction units arrived and Strike Center charged +30 s.`,'r:hab');
    }else if(fac==='DE'){
      L.mm=G.t+dur;let n=0;
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&isVeh(e.s)&&(e.x-u.x)**2+(e.y-u.y)**2<420*420){e.hp=Math.min(e.max,e.hp+e.max*.3);e.crit=0;n++;}
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'BREAKTHROUGH',team,-2]);
      log(team,`Armored Breakthrough! ${n} vehicles repaired 30%; Factories build 50% faster for ${dur} s.`,'r:hab');
    }else if(fac==='IL'){
      const foe=_ldNearestEnemy(team,u.x,u.y),tx=foe?foe.x:MAPW/2,ty=foe?foe.y:MAPH/2;
      _ldAddReveal(T,tx,ty,600,20);
      for(let i=0;i<4;i++)addStrike(tx+simRnd(-95,95),ty+simRnd(-95,95),1.8+i*.4,90,340,team,'');
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&e.kind==='jet'){e.ammo=e.s.ammo;e.rt=0;}
      FXE('halo',[tx|0,ty|0,220,S.col],team);FXE('txt',[tx|0,ty|0,'DECISIVE STRIKE',team,-2]);
      log(team,`Decisive Strike! Enemy zone revealed, 4 precision strikes inbound, and jets rearmed.`,'r:hab');
    }else if(fac==='UA'){
      T.credits+=1000;
      for(const e of E){if(e.dead||e.team!==team)continue;if(e.isB)e.hp=Math.min(e.max,e.hp+e.max*.2);else if(isInf(e.s)){e.insT=G.t+dur;e.supp=0;}}
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'STAND TOGETHER',team,-2]);
      log(team,`Stand Together! +$1,000 emergency funds, buildings repaired 20%, and all infantry Inspired.`,'r:hab');
    }else if(fac==='RU'){
      let made=0;for(const b of E)if(b.isB&&b.team===team&&!b.dead&&b.built>=1&&b.kind==='factory'&&made<A.cap){made+=ldSpawn(T,b.x,b.y+(b.size||40)/2+30,1,'tank');}
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='tank'||_ldIsArtyOrRkt(e.s))){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;e.ldrRofT=G.t+dur;}
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'STEAMROLLER',team,-2]);
      log(team,`Steel Steamroller! ${made} reserve tanks rolled out; armor & artillery +20% fire.`,'r:hab');
    }else if(fac==='CN'){
      L.mm=G.t+dur;const n=ldMuster(T,u,A.k,A.cap);
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'TOTAL INDUSTRY',team,-2]);
      log(team,`Total Industry! Production 50% faster and 20% cheaper for ${dur} s; ${n} infantry rallied.`,'r:hab');
    }else if(fac==='KP'){
      L.mm=G.t+dur;const n=ldMuster(T,u,A.k,A.cap);
      FXE('halo',[u.x|0,u.y|0,260,0xe0402e],team);FXE('txt',[u.x|0,u.y|0,'MASS MOBILIZATION',team,-2]);
      log(team,`Mass Mobilization! For ${dur} s infantry train 50% faster and 25% cheaper; ${n} guards formed.`,'r:hab');
    }else if(fac==='IN'){
      L.mm=G.t+dur;const n=ldMuster(T,u,A.k,A.cap);
      FXE('halo',[u.x|0,u.y|0,240,S.col],team);FXE('txt',[u.x|0,u.y|0,'MOBILIZATION',team,-2]);
      log(team,`National Mobilization! Base builds 45% faster for ${dur} s; ${n} rapid-response troops formed.`,'r:hab');
    }else if(fac==='JP'){
      L.shT=G.t+dur;
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.dom==='naval'||e.s.cls==='aa'||e.kind==='coast')){e.ldrRofT=G.t+dur;e.ldrRngT=G.t+dur;}
      FXE('halo',[u.x|0,u.y|0,280,S.col],team);FXE('txt',[u.x|0,u.y|0,'AEGIS SHIELD',team,-2]);
      log(team,`Aegis Shield! Ships & buildings shielded 25%; AA, coastal, and naval units supercharged.`,'r:hab');
    }else if(fac==='KR'){
      L.mm=G.t+dur;
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='tank'||_ldIsArtyOrRkt(e.s)||e.s.dom==='air')){e.ldrRofT=G.t+dur;e.ldrDmgT=G.t+dur;e.ldrDmgK=1.15;}
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'TECH OVERDRIVE',team,-2]);
      log(team,`Tech Overdrive! War Factories 45% faster; armor, artillery, and aircraft supercharged.`,'r:hab');
    }else if(fac==='PK'){
      const n=ldSpawn(T,u.x,u.y,4,'at');
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.s.cls==='tank'||e.s.dom==='air')){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.25;e.ldrSpdT=G.t+dur;}
      FXE('halo',[u.x|0,u.y|0,240,S.col],team);FXE('txt',[u.x|0,u.y|0,'SWIFT RETORT',team,-2]);
      log(team,`Swift Retort! ${n} AT teams deployed; tanks and aircraft hit 25% harder and move faster.`,'r:hab');
    }else if(fac==='SA'){
      T.credits+=1500;L.mm=G.t+dur;
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'JOINT SURGE',team,-2]);
      log(team,`Joint Forces Surge! +$1,500 delivered and base-wide production 35% faster for ${dur} s.`,'r:hab');
    }else if(fac==='AE'){
      let qn=0;for(const b of E)if(b.isB&&b.team===team&&!b.dead&&b.q&&b.q.length){const bf=(b.ofac&&FACTIONS[b.ofac])?b.ofac:T.fac,st=stats(bf,b.q[0].kind);b.q[0].t+=prodTime(T,st)*.65;qn++;}
      const n=ldSpawn(T,u.x,u.y,4,'inf');
      FXE('halo',[u.x|0,u.y|0,240,S.col],team);FXE('txt',[u.x|0,u.y|0,'CONTRACT RUSH',team,-2]);
      log(team,`Contract Rush! ${qn} active queues surged forward 65% and ${n} infantry arrived.`,'r:hab');
    }else if(fac==='TR'){
      L.mm=G.t+dur;const foe=_ldNearestEnemy(team,u.x,u.y),tx=foe?foe.x:u.x+180,ty=foe?foe.y:u.y;
      const n=_ldSpawnDrones(T,u,3,tx,ty)+ldSpawn(T,u.x,u.y,4,'inf');
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&(e.x-u.x)**2+(e.y-u.y)**2<420*420){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.18;}
      FXE('halo',[u.x|0,u.y|0,250,S.col],team);FXE('txt',[u.x|0,u.y|0,'COMBINED ASSAULT',team,-2]);
      log(team,`Combined Assault! ${n} drones & troops deployed; factories 40% faster and +18% damage.`,'r:hab');
    }else if(fac==='EG'){
      const n=ldSpawn(T,u.x,u.y,6,'inf');
      for(const e of E)if(!e.dead&&!e.isB&&e.team===team&&e.s.cls==='tank'&&(e.x-u.x)**2+(e.y-u.y)**2<420*420){e.ldrDmgT=G.t+dur;e.ldrDmgK=1.2;e.ldrDefT=G.t+dur;e.fear=0;e.supp=0;}
      FXE('halo',[u.x|0,u.y|0,260,S.col],team);FXE('txt',[u.x|0,u.y|0,'ARMORED PUSH',team,-2]);
      log(team,`Armored Corps Push! ${n} infantry deployed; nearby tanks hit 20% harder and hold fearless.`,'r:hab');
    }
  }
  L[slot]=G.t+A.cd;return true;
}

/* ---- AI: trains its commander once it can afford him (never after permanent death) and casts abilities in combat ---- */
const _LD_FOES=[];
function ldAI(id,T,mine,en){
  const k=LDKT[id];if(!k||T.ai.t%3)return;const u=LDU[id];
  if(!u){
    if(!T.ldDead&&(T.ai.d||0)>=1&&G.t>240&&(T.rebuy||0)<=G.t&&done(id,'barracks')&&T.credits>=stats(T.fac,'cleric').cost+900&&unitCount(id,'cleric')<1&&T.ai.t%9===0)enqueue(id,'cleric');
    return;
  }
  const L=ldState(T);if(L.c2>G.t&&L.c1>G.t)return;
  const lim=LDS[k].a.aim?520:420,lim2=lim*lim,E=G.ents;let fn=0;
  for(let i=0;i<E.length;i++){const e=E[i];if(e.dead||e.isB||e.team===id||ally(e.team,id)||e.team===G.reb||!e.s||e.s.noAttack||!seenBy(id,e))continue;const dx=e.x-u.x,dy=e.y-u.y;if(dx*dx+dy*dy<lim2&&Math.hypot(dx,dy)<lim)_LD_FOES[fn++]=e;}
  if(fn<3){_LD_FOES.length=0;return;}
  if(L.c2<=G.t&&fn>=5)ldCast(id,'u');
  if(L.c1<=G.t){
    if(LDS[k].a.aim){let best=null,bd=1e18;for(let i=0;i<fn;i++){const e=_LD_FOES[i],dx=e.x-u.x,dy=e.y-u.y,d2=dx*dx+dy*dy;if(d2<bd){bd=d2;best=e;}}if(best)ldCast(id,'a',best.x,best.y);}
    else if(fn>=4)ldCast(id,'a');
  }
  _LD_FOES.length=0;
}

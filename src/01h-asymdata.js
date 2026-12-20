/* ===== WW3 RTS — 22-Faction Asymmetric & Core Systems Data Schemas (01h-asymdata.js) =====
   Single data-driven source of truth for:
   - 5 Blocs (ASYM_BLOCS) & Starting Economies / Cash Buildings (ASYM_ECON)
   - 3-Step Tech Ladder, Live Battle Plans & Strategic Postures (ASYM_TECH)
   - 3-Rank Doctrine Perk Tracks (ASYM_DOCTRINES) & 2+2 Bloc Upgrades (ASYM_BLOC_UPG)
   - Bolt-On Field Refits (ASYM_REFITS), Modular Revetments (ASYM_REVETMENTS)
   - High-Stakes Command Orders (ASYM_ORDERS), Tactical Stances (ASYM_STANCES)
   - All 22 Faction Asymmetric Kits (ASYM_FACTIONS: whileAlive, signature, fairness, lastStand)
   - World Conquest Theater Data Hook (ASYM_CONQUEST)
   Strictly plain JSON-serializable, conventional military only, American spelling.
   Never modifies UPG, POWERS, or BLOCS in 01-data.js. */

const ASYM_BLOCS = Object.freeze({
  RES: Object.freeze({ id: 'RES', name: 'Axis of Resistance', factions: Object.freeze(['IR', 'RS', 'DW', 'RV', 'OB']) }),
  WST: Object.freeze({ id: 'WST', name: 'Western & European', factions: Object.freeze(['US', 'GB', 'FR', 'DE', 'IL', 'UA']) }),
  EUR: Object.freeze({ id: 'EUR', name: 'Eurasian', factions: Object.freeze(['RU', 'CN', 'KP']) }),
  IND: Object.freeze({ id: 'IND', name: 'Indo-Pacific', factions: Object.freeze(['IN', 'JP', 'KR', 'PK']) }),
  MEC: Object.freeze({ id: 'MEC', name: 'Middle East Regional', factions: Object.freeze(['SA', 'AE', 'TR', 'EG']) })
});

const _ASYM_FAC_BLOC = Object.freeze((() => {
  const m = {};
  for (const bk of Object.keys(ASYM_BLOCS)) {
    for (const f of ASYM_BLOCS[bk].factions) m[f] = bk;
  }
  return m;
})());

function asymBlocOf(fac) {
  return _ASYM_FAC_BLOC[fac] || 'WST';
}

const ASYM_ECON = Object.freeze({
  RES: Object.freeze({
    start: 8500, passive: 6,
    carrier: Object.freeze({ name: 'Supply Van', cost: 350, load: 200, hpMul: 0.9 }),
    cashBld: Object.freeze({ id: 'stash', name: 'Hidden Tunnel Stash', cost: 1400, inc: 10, max: 4, hidden: 1, hp: 480, desc: '+$10/s concealed underground income (max 4).' })
  }),
  WST: Object.freeze({
    start: 10000, passive: 8,
    carrier: Object.freeze({ name: 'Cargo Heli/Truck', cost: 1000, load: 500, hpMul: 1.15 }),
    cashBld: Object.freeze({ id: 'dropzone', name: 'Supply Drop Zone', cost: 1800, inc: 0, burst: 1500, period: 120, max: 4, hp: 620, desc: 'Drops $1,500 supply pallet every 2 min (max 4).' })
  }),
  EUR: Object.freeze({
    start: 10000, passive: 10,
    carrier: Object.freeze({ name: 'Sturdy Supply Truck', cost: 600, load: 350, hpMul: 1.25 }),
    cashBld: Object.freeze({ id: 'statehub', name: 'State Resource Hub', cost: 1700, inc: 12, max: 4, hp: 1150, desc: '+$12/s fortified resource hub with high HP (max 4).' })
  }),
  IND: Object.freeze({
    start: 10000, passive: 8,
    carrier: Object.freeze({ name: 'Smart Logistics Truck', cost: 700, load: 400, hpMul: 1.05 }),
    cashBld: Object.freeze({ id: 'tradetech', name: 'Trade & Tech Center', cost: 1700, inc: 12, repDisc: 0.35, max: 4, hp: 720, desc: '+$12/s income and cheaper field repairs (max 4).' })
  }),
  MEC: Object.freeze({
    start: 10500, passive: 11,
    carrier: Object.freeze({ name: 'Armored Oil Convoy', cost: 800, load: 450, hpMul: 1.35 }),
    cashBld: Object.freeze({ id: 'oilderrick', name: 'Oil Refinery Derrick', cost: 1800, inc: 16, contested: 1, max: 4, hp: 820, desc: '+$16/s income on contested map points (max 4).' })
  })
});

const ASYM_TECH = Object.freeze({
  tiers: Object.freeze({
    1: Object.freeze({ id: 1, name: 'Opening Scramble', desc: 'Base Camp, Barracks, Supply Hub, early stealth detectors.' }),
    2: Object.freeze({ id: 2, name: 'Fork in the Road', desc: 'Choose Heavy Ground or Air/Drones/Fire Support first; unlock the second later.' }),
    3: Object.freeze({ id: 3, name: 'Total War', cost: 2400, desc: 'Map-wide radio alert; auto-equips T1 infantry with AT rockets and body armor; unlocks Battle Plans and Strategic Posture.' })
  }),
  forks: Object.freeze({
    heavy: Object.freeze({ id: 'heavy', name: 'Heavy Ground', cost: 1200, secondCost: 1400, desc: 'Unlocks main battle tanks, armored carriers, and heavy fortifications (+10% tank/APC HP).' }),
    airfire: Object.freeze({ id: 'airfire', name: 'Air, Drones & Fire Support', cost: 1200, secondCost: 1400, desc: 'Unlocks strike drones, artillery, helicopters, and EW trucks (+10% arty/air/drone range).' })
  }),
  planCd: 45,
  plans: Object.freeze({
    blitz: Object.freeze({ id: 'blitz', name: 'Blitz', desc: '+15% speed and turret/fire tempo.' }),
    hold: Object.freeze({ id: 'hold', name: 'Hold the Line', desc: '+20% armor protection and steady cover healing.' }),
    deep: Object.freeze({ id: 'deep', name: 'Deep Strike', desc: '+20% weapon range and stealth detection.' })
  }),
  postures: Object.freeze({
    deepstrike: Object.freeze({ id: 'deepstrike', name: 'Deep-Strike Doctrine', desc: 'Permanent: +35% strategic weapon charge speed and blast damage.' }),
    totalmob: Object.freeze({ id: 'totalmob', name: 'Total Mobilization', desc: 'Permanent: -20% build times; all new units spawn at Veteran Rank 1.' })
  })
});

const ASYM_DOCTRINES = Object.freeze({
  bpCosts: Object.freeze([100, 220, 380]),
  tracks: Object.freeze({
    RES: Object.freeze([
      Object.freeze({ r: 1, id: 'res_r1', name: 'Tunnel & Rubble Camo', cd: 90, aim: 0, desc: 'Conceals friendly infantry in cover, tunnels, and rubble for 22 s.' }),
      Object.freeze({ r: 2, id: 'res_r2', name: 'Saturation Salvo', cd: 120, aim: 1, desc: 'Fires a staggered 4-rocket salvo with 2 decoy warheads at target area.' }),
      Object.freeze({ r: 3, id: 'res_r3', name: 'City-Wide Uprising', cd: 180, aim: 0, desc: 'Musters 6 ambush infantry and boosts all infantry +20% fire rate for 25 s.' })
    ]),
    WST: Object.freeze([
      Object.freeze({ r: 1, id: 'wst_r1', name: 'Forward Recon Drone', cd: 75, aim: 1, desc: 'Reveals a wide target zone for 20 s and marks hidden enemies.' }),
      Object.freeze({ r: 2, id: 'wst_r2', name: 'Precision Air Strike', cd: 110, aim: 1, desc: 'Drops 2 high-accuracy guided bombs onto the target spot.' }),
      Object.freeze({ r: 3, id: 'wst_r3', name: 'Gunship Overwatch', cd: 180, aim: 1, desc: 'Calls an orbiting heavy strafing run over target area for 15 s.' })
    ]),
    EUR: Object.freeze([
      Object.freeze({ r: 1, id: 'eur_r1', name: 'Jamming Smoke Screen', cd: 85, aim: 1, desc: 'Deploys wide smoke and EW jamming slowing enemy fire in the zone.' }),
      Object.freeze({ r: 2, id: 'eur_r2', name: 'Thermobaric Rocket Volley', cd: 125, aim: 1, desc: 'Launches 4 incendiary rockets leaving burning craters that suppress.' }),
      Object.freeze({ r: 3, id: 'eur_r3', name: 'Strategic Breakthrough', cd: 180, aim: 1, desc: '+35% factory speed for 20 s and drops a 4-shell artillery barrage.' })
    ]),
    IND: Object.freeze([
      Object.freeze({ r: 1, id: 'ind_r1', name: 'Linked Radar Sweep', cd: 75, aim: 0, desc: 'Sweeps the map briefly exposing stealth units and artillery emitters.' }),
      Object.freeze({ r: 2, id: 'ind_r2', name: 'Counter-Battery Lock', cd: 115, aim: 1, desc: 'Locks onto enemy artillery/area and drops 3 fast counter-battery shells.' }),
      Object.freeze({ r: 3, id: 'ind_r3', name: 'Stand-Off Missile Barrage', cd: 180, aim: 1, desc: 'Fires 4 precision stand-off missiles at the target area.' })
    ]),
    MEC: Object.freeze([
      Object.freeze({ r: 1, id: 'mec_r1', name: 'Emergency Logistics', cd: 90, aim: 0, desc: 'Delivers +$750 supply drop and refills friendly ammo across the field.' }),
      Object.freeze({ r: 2, id: 'mec_r2', name: 'Drone-Guided Strike', cd: 115, aim: 1, desc: 'Marks enemies in target zone (+25% damage taken) and drops 2 guided munitions.' }),
      Object.freeze({ r: 3, id: 'mec_r3', name: 'Air-Superiority Umbrella', cd: 180, aim: 0, desc: 'Boosts AA, SAM, and aircraft +25% range/fire rate and rearms parked jets.' })
    ])
  })
});

const ASYM_BLOC_UPG = Object.freeze({
  RES: Object.freeze([
    Object.freeze({ id: 'tandem', tier: 2, cost: 900, name: 'Tandem Warheads', desc: '+22% infantry AT and rocket damage against armor.' }),
    Object.freeze({ id: 'imprsmoke', tier: 2, cost: 900, name: 'Improvised Smoke Packs', desc: 'Infantry and AT teams pop thicker smoke and take -15% damage in smoke.' }),
    Object.freeze({ id: 'tunliners', tier: 3, cost: 1400, name: 'Hardened Tunnel Liners', desc: 'Tunnels, posts, and stashes take 30% less blast damage and heal troops faster.' }),
    Object.freeze({ id: 'decoywh', tier: 3, cost: 1400, name: 'Decoy Warheads', desc: 'Rockets and artillery bypass 25% of enemy air-defense interception.' })
  ]),
  WST: Object.freeze([
    Object.freeze({ id: 'compkit', tier: 2, cost: 900, name: 'Composite Armor Kits', desc: 'Tanks and APCs take 14% less incoming damage.' }),
    Object.freeze({ id: 'killchain', tier: 2, cost: 900, name: 'Digital Kill-Chain', desc: '+15% damage against marked or spotted targets and +12% sight.' }),
    Object.freeze({ id: 'stealthcoat', tier: 3, cost: 1400, name: 'Stealth Coatings', desc: 'Aircraft and recon units reduce enemy detection radius by 25%.' }),
    Object.freeze({ id: 'guidedmun', tier: 3, cost: 1400, name: 'Guided Munitions', desc: '+20% artillery, jet, and helicopter weapon damage.' })
  ]),
  EUR: Object.freeze([
    Object.freeze({ id: 'erabricks', tier: 2, cost: 900, name: 'Reactive Armor Bricks', desc: 'Tanks and heavy vehicles take 22% less AT and missile damage.' }),
    Object.freeze({ id: 'jampods', tier: 2, cost: 900, name: 'Electronic Jammer Pods', desc: 'Vehicles slow incoming drone/missile lock and extend EW range +20%.' }),
    Object.freeze({ id: 'hvyboost', tier: 3, cost: 1400, name: 'Heavy Rocket Boosters', desc: 'Artillery and rocket launchers gain +18% range and +15% splash damage.' }),
    Object.freeze({ id: 'dualshift', tier: 3, cost: 1400, name: 'Dual-Shift Assembly', desc: 'War Factories build 15% faster across the board.' })
  ]),
  IND: Object.freeze([
    Object.freeze({ id: 'alltreads', tier: 2, cost: 900, name: 'All-Terrain Treads', desc: 'Ground vehicles gain +12% speed and ignore rough terrain slowdown.' }),
    Object.freeze({ id: 'autooptics', tier: 2, cost: 900, name: 'Auto-Targeting Optics', desc: '+12% fire rate and accuracy for tanks, AA, and ships.' }),
    Object.freeze({ id: 'actradar', tier: 3, cost: 1400, name: 'Active Radar Network', desc: '+25% stealth detection radius and +12% AA/SAM reach.' }),
    Object.freeze({ id: 'nanocoat', tier: 3, cost: 1400, name: 'Self-Repair Nanocoating', desc: 'All vehicles slowly mend 4 HP/s when out of combat.' })
  ]),
  MEC: Object.freeze([
    Object.freeze({ id: 'convoyplate', tier: 2, cost: 900, name: 'Armored Convoy Plating', desc: 'Supply trucks and APCs gain +35% HP and -18% incoming damage.' }),
    Object.freeze({ id: 'rapidturn', tier: 2, cost: 900, name: 'Rapid-Turnaround Crews', desc: 'Airfields rearm jets 40% faster and vehicles reload 10% faster.' }),
    Object.freeze({ id: 'laserpods', tier: 3, cost: 1400, name: 'Active-Defense Laser Pods', desc: 'Vehicles and aircraft intercept missiles more often and take -16% missile damage.' }),
    Object.freeze({ id: 'dronesens', tier: 3, cost: 1400, name: 'Precision Drone Sensors', desc: 'Drones spot 30% farther and grant +18% artillery damage to marked foes.' })
  ])
});

const ASYM_REFITS = Object.freeze({
  mbt: Object.freeze({
    cost: 250,
    options: Object.freeze([
      Object.freeze({ id: 'blade', name: 'Dozer Blade', desc: 'Shoves tank wrecks aside at full speed and adds hull-down frontal armor (-15% front dmg).' }),
      Object.freeze({ id: 'roller', name: 'Heavy Mine Roller', desc: 'Detonates enemy mines and rigged rubble safely ahead of the hull.' }),
      Object.freeze({ id: 'slat', name: 'Slat Cage & Roof Jammer', desc: 'Deflects RPG/AT hits (-25% AT/drone dmg) and scrambles nearby FPV drones.' })
    ])
  }),
  inf: Object.freeze({
    cost: 120,
    options: Object.freeze([
      Object.freeze({ id: 'thermo', name: 'Thermobaric Breachers', desc: '+45% damage against garrisons, bunkers, and strongpoints.' }),
      Object.freeze({ id: 'jamrifle', name: 'Anti-Drone Jammer Rifle', desc: 'Disables and drops enemy scout and strike drones within 180 m.' }),
      Object.freeze({ id: 'atrock', name: 'Anti-Tank Rockets', desc: '+35% damage against heavy armor and tanks.' })
    ])
  })
});

const ASYM_REVETMENTS = Object.freeze({
  aa: Object.freeze({ id: 'aa', name: 'Air-Defense Nest', cost: 320, hp: 520, rng: 380, dmg: 38, rof: 1.0, desc: 'Dug-in AA emplacement targeting drones, helicopters, and low jets.' }),
  at: Object.freeze({ id: 'at', name: 'Camouflaged AT Pit', cost: 320, hp: 560, rng: 300, dmg: 95, rof: 2.2, desc: 'Concealed anti-tank pit firing high-penetration ambush missiles.' }),
  rep: Object.freeze({ id: 'rep', name: 'Forward Repair & Rearm Bay', cost: 320, hp: 600, rng: 160, dmg: 0, rof: 0, desc: 'Repairs vehicles (+12 HP/s), clears criticals, and refills ammo nearby.' }),
  ew: Object.freeze({ id: 'ew', name: 'Mobile EW Mast', cost: 320, hp: 460, rng: 290, dmg: 0, rof: 0, desc: 'Jams enemy drones and slows enemy fire/missiles inside 290 m.' })
});

const ASYM_ORDERS = Object.freeze({
  surge: Object.freeze({ id: 'surge', name: 'Surge Production', cd: 120, dur: 30, pen: 20, desc: '-50% build time for 30 s, followed by a 20 s retooling pause.' }),
  reserve: Object.freeze({ id: 'reserve', name: 'Emergency Reserve Fund', cd: 150, cash: 2000, pen: 60, desc: 'Instant +$2,000 cash, followed by -50% passive income for 60 s.' }),
  deny: Object.freeze({ id: 'deny', name: 'Deny the Position', cd: 60, aim: 1, desc: 'Detonates own selected building or target bridge, blasting advancing enemies.' })
});

const ASYM_STANCES = Object.freeze({
  std: Object.freeze({ id: 'std', name: 'Standard', desc: 'Balanced engagement and movement.' }),
  ambush: Object.freeze({ id: 'ambush', name: 'Ambush (Hold Fire)', desc: 'Stay concealed in cover and open fire simultaneously at effective range (+22% opening shot).' }),
  scoot: Object.freeze({ id: 'scoot', name: 'Shoot & Scoot', desc: 'Fire one salvo, pop smoke, and reverse 65 m behind cover.' }),
  push: Object.freeze({ id: 'push', name: 'Armored Push', desc: 'Ignore distractions and hold frontal armor toward the main threat (-14% front dmg).' })
});

const ASYM_FACTIONS = Object.freeze({
  // Bloc 1: Axis of Resistance (unbreakable morale by default)
  IR: Object.freeze({
    id: 'IR', bloc: 'RES', commander: 'Mojtaba Khamenei', unbreakable: 1,
    whileAlive: 'Saturation Economy: Drone Workshops auto-replace Shahed pairs; enemy AA shooting down Shaheds suffers temporary reload slowdown.',
    signature: Object.freeze({ id: 'ir_silo', name: 'Pop-Up Missile City', cd: 95, cost: 400, aim: 1, desc: 'Concealed underground silo (-50% dmg sealed). Fires 2-stage salvo: Shahed wave then ballistic missile 2 s later.' }),
    fairness: 'Opening hatches reveals the exact silo location for 10 s before resealing.',
    lastStand: 'Spawns 4 IRGC guards + mini-saturation strike (4 Shaheds followed by 2 tactical missiles).'
  }),
  RS: Object.freeze({
    id: 'RS', bloc: 'RES', commander: 'Sheikh Naim Qassem', unbreakable: 1,
    whileAlive: 'Ghost Fortress: Garrisoned/treeline infantry stay invisible on opening volley; connected tunnels generate hidden cash (cap +$10/s) and heal inside.',
    signature: Object.freeze({ id: 'rs_breach', name: 'Subterranean Breach', cd: 85, cost: 350, aim: 1, desc: 'Opens a breach tunnel near urban blocks or enemy rear after a 3 s rumble, emerging ambushers.' }),
    fairness: 'Breach triggers a 3 s ground rumble and dust cloud warning; underground cash capped at +$10/s.',
    lastStand: 'Trapdoor spawns 3 ambushers + 2 AT teams, pops smoke, and teleports commander to a friendly tunnel.'
  }),
  DW: Object.freeze({
    id: 'DW', bloc: 'RES', commander: 'Abdul-Malik al-Houthi', unbreakable: 1,
    whileAlive: 'Highland Raiders: Armed pickups ignore rough terrain, fire accurately in reverse, and pay 2x bounty for enemy supply trucks.',
    signature: Object.freeze({ id: 'dw_phantom', name: 'Phantom Salvo', cd: 80, cost: 300, aim: 1, desc: 'Coastal/rocket trucks stay hidden in fog during their first volley; moving pickups kick up dust.' }),
    fairness: 'Second volley reveals normally if not repositioned; cut supply pauses income only.',
    lastStand: 'Calls 2 fast armed pickups + 1 long-range coastal missile at highest-value enemy in sight.'
  }),
  RV: Object.freeze({
    id: 'RV', bloc: 'RES', commander: 'Ahmad al-Hamidawi', unbreakable: 1,
    whileAlive: 'Fortified Neighborhoods: Friendly buildings generate cash, auto-fire light rifles/RPGs, and cut blast damage by 50% for adjacent infantry.',
    signature: Object.freeze({ id: 'rv_strong', name: 'Instant Strongpoint', cd: 55, cost: 250, aim: 1, desc: 'Fortifies a neutral building in 3 s; destroyed strongpoints spill free RPG defenders.' }),
    fairness: '30 s cooldown per city block on wreckage spawns; full bonus damage from thermobarics.',
    lastStand: 'Drops concrete bunker over commander (3 riflemen + 1 AT team); nearby friendly buildings rapid-fire rockets for 12 s.'
  }),
  OB: Object.freeze({
    id: 'OB', bloc: 'RES', commander: 'Khalil al-Hayya', unbreakable: 1,
    whileAlive: 'Ruins Salvage & Hit-and-Fade: Destroyed buildings drop scrap cash and booby-trapped rubble; AT hunters auto-pop smoke after firing.',
    signature: Object.freeze({ id: 'ob_demo', name: 'Controlled Demolition', cd: 65, cost: 250, aim: 1, desc: 'Rigs damaged buildings/rubble to collapse on passing armor and hides tunnel exits under smoking wrecks.' }),
    fairness: '2 s flashing warning and chirp before roof drop; heavy tanks shoving wrecks crush hidden tunnel exits.',
    lastStand: 'Blinding smoke wall, 4 hidden roadside bombs, and 4 ambushers spawned behind nearest enemy vehicle.'
  }),
  // Bloc 2: Western & European
  US: Object.freeze({
    id: 'US', bloc: 'WST', commander: 'Gen. Dan Caine', unbreakable: 0,
    whileAlive: 'Global Defense Budget: Tank and air kills pay cash bounties; faster veterancy gain.',
    signature: Object.freeze({ id: 'us_airbridge', name: 'Strategic Air-Bridge', cd: 95, cost: 900, aim: 1, desc: 'Throws flare to parachute airborne squads, JLTVs, or a Forward Supply Depot from a cargo plane.' }),
    fairness: 'Flare is visible to enemies for 4 s before drop; cargo planes can be shot down by AA.',
    lastStand: 'Parachutes 4 elite airborne + 12 s AC-130 gunship strafing orbit.'
  }),
  GB: Object.freeze({
    id: 'GB', bloc: 'WST', commander: 'ACM Sir Richard Knighton', unbreakable: 0,
    whileAlive: 'Veteran Efficiency: Stationary stealth squads turn invisible with high opening-shot damage; cheaper veteran reinforcement.',
    signature: Object.freeze({ id: 'gb_beacon', name: 'Decoy Radio Beacon', cd: 55, cost: 200, aim: 1, desc: 'Silent kill-zone suppresses enemy War Radio until <50% HP and plants fake radio beacon contacts.' }),
    fairness: 'Scout drones and radar expose stealth; beacons emit faint static and have 1 HP.',
    lastStand: 'Calls 2 stealth scouts + 2 infantry, reveals nearby stealth, and drops pinpoint mortar on each revealed target.'
  }),
  FR: Object.freeze({
    id: 'FR', bloc: 'WST', commander: 'Gen. Fabien Mandon', unbreakable: 0,
    whileAlive: 'Rapid-Transit Logistics: Wheeled transports cross rough ground fast, unload on the move, and trigger reverse burst after firing.',
    signature: Object.freeze({ id: 'fr_pack', name: 'Mobile Expeditionary Base', cd: 30, cost: 0, aim: 0, desc: 'Packs or unpacks your War Factory / Command Hub into a slow relocating convoy with its own supply line.' }),
    fairness: 'Slow in transit, cannot produce while packed, and takes +40% damage while moving.',
    lastStand: 'Rolls in Jaguar wheel-tank with 3 legionnaires, getaway smoke, and flanking speed boost.'
  }),
  DE: Object.freeze({
    id: 'DE', bloc: 'WST', commander: 'Gen. Carsten Breuer', unbreakable: 0,
    whileAlive: 'Stabilized Spearhead: Heavy tanks fire accurately moving, deflect light frontal rockets, and shove wrecks off bridges at full speed.',
    signature: Object.freeze({ id: 'de_recover', name: 'Battlefield Recovery', cd: 60, cost: 350, aim: 1, desc: 'Rapidly welds damaged armor and tows an enemy tank wreck back to rebuild in your colors.' }),
    fairness: 'Side and rear armor take full damage; towing slows the recovery unit to a crawl.',
    lastStand: 'Calls 1 heavy tank + 1 recovery truck firing an instant repair and critical-clear pulse.'
  }),
  IL: Object.freeze({
    id: 'IL', bloc: 'WST', commander: 'Lt. Gen. Eyal Zamir', unbreakable: 0,
    whileAlive: 'Directed-Energy Defense: Iron Beam lasers intercept cheap drones and mortars free; airfields rearm jets 2x faster.',
    signature: Object.freeze({ id: 'il_save', name: 'Zero-Loss Veteran Crews', cd: 70, cost: 200, aim: 0, desc: 'Auto-smoke and fast Pull Back at 15% HP across armor/jets; surviving crews transfer stars to fresh units.' }),
    fairness: 'Retreating units cannot fire back and can be chased down.',
    lastStand: '12 s protective dome intercepting shells/rockets/drones, calls 3 commandos, scrambles parked jets.'
  }),
  UA: Object.freeze({
    id: 'UA', bloc: 'WST', commander: 'Gen. Mykhailo Drapatyi', unbreakable: 0,
    whileAlive: 'Allied Aid & Pocket Scouts: Periodic allied cash drops; every infantry squad flies a mini scout drone feeding General View.',
    signature: Object.freeze({ id: 'ua_strip', name: 'Field-Expedient Assembly', cd: 45, cost: 150, aim: 1, desc: 'Strips any smoking vehicle wreck to launch a free pack of FPV strike drones.' }),
    fairness: '5 s stationary channel out of cover; mobile AA and jammers easily swat FPVs.',
    lastStand: 'Launches 4 curving FPV drones at rear armor + jammer pulse dropping nearby enemy drones.'
  }),
  // Bloc 3: Eurasian
  RU: Object.freeze({
    id: 'RU', bloc: 'EUR', commander: 'Gen. Valery Gerasimov', unbreakable: 0,
    whileAlive: 'Scorched Ground: Cheaper tanks and artillery; heavy rocket salvos leave burning craters that slow and suppress enemies.',
    signature: Object.freeze({ id: 'ru_decoy', name: 'Maskirovka Radar Decoys', cd: 45, cost: 150, aim: 1, desc: 'Deploys inflatable decoys and fake armored radar blips in enemy General View.' }),
    fairness: 'Decoys cannot move or fire, pop in 1 hit, and are exposed by close scouts/drones.',
    lastStand: 'Rolls 1 heavy tank + 2 riflemen out of jamming cloud projecting 3 fake radar blips + short rocket volley.'
  }),
  CN: Object.freeze({
    id: 'CN', bloc: 'EUR', commander: 'Gen. Zhang Shengmin', unbreakable: 0,
    whileAlive: 'Mass-Production Lines: +$3/s passive cash; every 6th early infantry/light vehicle spawns a free bonus copy.',
    signature: Object.freeze({ id: 'cn_mode', name: 'Dual-Mode Factories', cd: 25, cost: 0, aim: 0, desc: 'Switches War Factories between Surge Mode (cheap/fast) and Elite Mode (armored/upgraded); EW trucks freeze targets.' }),
    fairness: 'Mode switch causes 10 s retooling downtime; EW pulse is short-range.',
    lastStand: '5 s cyber-blackout wave freezing nearby enemy vehicles/turrets + calls 4 infantry and 1 armored vehicle.'
  }),
  KP: Object.freeze({
    id: 'KP', bloc: 'EUR', commander: 'Kim Jong Un', unbreakable: 1,
    whileAlive: 'Dug-In & Unyielding: Fast-building cheap infantry and half-buried cannons; lower HP boosts fire rate (up to +40%).',
    signature: Object.freeze({ id: 'kp_volley', name: 'Synchronized Fortress Barrage', cd: 85, cost: 250, aim: 1, desc: 'Half-buried artillery resist blasts and fire a synchronized volley at the target.' }),
    fairness: 'Emplaced guns cannot move and suffer a long reload after synchronized volley.',
    lastStand: 'Map-wide siren summoning 6 guards and forcing up to 3 artillery pieces to fire an instant synchronized volley.'
  }),
  // Bloc 4: Indo-Pacific
  IN: Object.freeze({
    id: 'IN', bloc: 'IND', commander: 'Gen. N. S. Raja Subramani', unbreakable: 0,
    whileAlive: 'Alpine Mastery: Speed, vision, and damage bonuses on hills/rough ground; infantry heal rapidly inside craters/cover.',
    signature: Object.freeze({ id: 'in_outpost', name: 'High-Altitude Outpost', cd: 70, cost: 450, aim: 1, desc: 'Constructs a ridge Mountain Outpost on steep high ground inaccessible to others.' }),
    fairness: 'Infantry, light armor, and artillery only (no heavy tanks on cliffs); vulnerable to air strikes.',
    lastStand: 'Calls rapid-strike mountain squad (4 infantry + 1 light tank) ignoring rough ground and suppression.'
  }),
  JP: Object.freeze({
    id: 'JP', bloc: 'IND', commander: 'Gen. Hiroaki Uchikura', unbreakable: 0,
    whileAlive: 'Self-Sustaining Tech: Shared radar target locks; vehicles auto-repair out of combat.',
    signature: Object.freeze({ id: 'jp_standoff', name: 'Networked Stand-Off Fire', cd: 65, cost: 300, aim: 1, desc: 'Curves smart missiles over mountains using any friendly unit radar or sightline.' }),
    fairness: 'Killing forward scouts/radars or using smoke/jamming blinds long-range fire.',
    lastStand: 'Drops pop-up radar tower + 2 missile teams painting all enemies in radius for bonus-damage volleys.'
  }),
  KR: Object.freeze({
    id: 'KR', bloc: 'IND', commander: 'Gen. Jin Yong-seung', unbreakable: 0,
    whileAlive: 'Export-Grade Industry: Fast War Factories; enemy artillery firing flashes red on map and boosts friendly gun reload.',
    signature: Object.freeze({ id: 'kr_killgrid', name: 'Automated Kill-Grid', cd: 60, cost: 250, aim: 0, desc: 'Links turrets and K9s for instant counter-battery; K9s auto-relocate 50 yards after firing.' }),
    fairness: 'Auto-counterfire burns reload cycles and can be baited by cheap mortars.',
    lastStand: 'Calls 1 K9 + 3 infantry, immediately firing a 3-shell counter-barrage at attackers.'
  }),
  PK: Object.freeze({
    id: 'PK', bloc: 'IND', commander: 'Field Marshal Asim Munir', unbreakable: 0,
    whileAlive: 'Asymmetric Ambush: Cheap mines and AT teams deal high opening-shot damage; airfields rearm faster when enemies cross into your half.',
    signature: Object.freeze({ id: 'pk_killbox', name: 'Concealed Killbox', cd: 60, cost: 200, aim: 0, desc: 'Cloaks stationary tanks and AT teams in treelines or ruins until point-blank range.' }),
    fairness: 'Must remain stationary to stay hidden, breaks on firing, exposed by scouts/drones.',
    lastStand: 'Buries 4 hidden AT mines in a ring + springs 3 camouflaged AT hunters from cover.'
  }),
  // Bloc 5: Middle East Regional
  SA: Object.freeze({
    id: 'SA', bloc: 'MEC', commander: 'Gen. Fayyad al-Ruwaili', unbreakable: 0,
    whileAlive: 'Sovereign Oil Wealth: +$4/s passive oil cash, armored supply convoys, wide Patriot/THAAD air-defense.',
    signature: Object.freeze({ id: 'sa_contract', name: 'Rapid-Contract Call-In', cd: 45, cost: 1100, aim: 1, desc: 'Spends cash from General View to summon an off-map allied armored column or strike wing.' }),
    fairness: '+25% cash premium, 45 s cooldown; Oil Derricks require contested map points.',
    lastStand: 'Instant +$800 cash + 1 heavy AA missile truck and 3 royal guards.'
  }),
  AE: Object.freeze({
    id: 'AE', bloc: 'MEC', commander: 'Lt. Gen. Issa Saif Al Mazrouei', unbreakable: 0,
    whileAlive: 'Active Defense Pods: Vehicles/aircraft intercept 1 incoming missile every 30 s; spend cash to fast-forward build queues.',
    signature: Object.freeze({ id: 'ae_vanguard', name: 'Unmanned Vanguard', cd: 55, cost: 400, aim: 0, desc: 'Robotic tanks ignore suppression/fear and never need Pull Back; fast-forwards active build queue.' }),
    fairness: 'Active pods cannot stop direct tank cannons; jamming or lost Command Hub slows robots to auto-defense.',
    lastStand: 'Drops 2 unmanned combat vehicles + advances all active build queues by 35%.'
  }),
  TR: Object.freeze({
    id: 'TR', bloc: 'MEC', commander: 'Gen. Selçuk Bayraktaroğlu', unbreakable: 0,
    whileAlive: 'Drone-Led Assault: Faster, cheaper drones laser-mark targets for bonus damage; ground units move faster under friendly drones.',
    signature: Object.freeze({ id: 'tr_overwatch', name: 'Tethered Overwatch', cd: 55, cost: 250, aim: 0, desc: 'Tethers a Bayraktar drone to shadow a tank or commando squad, spotting over walls and extending range.' }),
    fairness: 'Fragile drone with visible laser beam cue for mobile AA.',
    lastStand: 'Launches 2 armed drones circling for 20 s (painting/bombing) + 3 commandos.'
  }),
  EG: Object.freeze({
    id: 'EG', bloc: 'MEC', commander: 'Lt. Gen. Ahmed Khalifa', unbreakable: 0,
    whileAlive: 'Subsidized Armored Corps: -10% cost on infantry and MBTs; full speed across rivers and choke points.',
    signature: Object.freeze({ id: 'eg_crossing', name: 'Assault Crossing & Smoke', cd: 65, cost: 250, aim: 1, desc: 'Engineers drop pontoon bridges rapidly; assault trucks lay massive smoke screens blinding air/drones/General View.' }),
    fairness: 'Smoke limits own long-range sightlines; radar scouts and blind artillery punish packed columns.',
    lastStand: '3-cloud smoke/dust wall + 1 heavy tank and 4 infantry with combat buffs inside smoke.'
  })
});

const ASYM_CONQUEST = Object.freeze({
  regions: Object.freeze([
    Object.freeze({ id: 'levant', name: 'Levant Corridor', bonus: 'cheaperDrones', desc: '-15% drone cost.' }),
    Object.freeze({ id: 'gulf', name: 'Persian Gulf', bonus: 'startCash', desc: '+$1,500 starting cash.' }),
    Object.freeze({ id: 'strait', name: 'Strategic Straits', bonus: 'openingStrike', desc: 'Free opening tactical strike available at 0 s.' }),
    Object.freeze({ id: 'europe', name: 'Central Plains', bonus: 'vetArmor', desc: 'First 2 tanks spawn at Veteran Rank 1.' }),
    Object.freeze({ id: 'indopac', name: 'Maritime Rim', bonus: 'fastLogistics', desc: '+20% supply load and truck speed.' }),
    Object.freeze({ id: 'highlands', name: 'Northern Ridges', bonus: 'fortifiedBase', desc: '+15% starting building HP.' }),
    Object.freeze({ id: 'steppe', name: 'Eastern Steppe', bonus: 'counterBattery', desc: 'Active counter-battery ping from minute 0.' }),
    Object.freeze({ id: 'sinai', name: 'Canal Crossroads', bonus: 'mobileReserve', desc: '+10% ground vehicle speed.' })
  ])
});

function asymTheaterMods(regionIds) {
  const out = { droneCostMul: 1, startCashBonus: 0, openingStrike: 0, vetArmor: 0, logiMul: 1, baseHpMul: 1, cbrStart: 0, vehSpdMul: 1 };
  if (!Array.isArray(regionIds) || !regionIds.length) return out;
  for (let i = 0; i < regionIds.length; i++) {
    const id = regionIds[i];
    const r = ASYM_CONQUEST.regions.find(q => q.id === id);
    if (!r) continue;
    if (r.bonus === 'cheaperDrones') out.droneCostMul = 0.85;
    else if (r.bonus === 'startCash') out.startCashBonus += 1500;
    else if (r.bonus === 'openingStrike') out.openingStrike = 1;
    else if (r.bonus === 'vetArmor') out.vetArmor = 1;
    else if (r.bonus === 'fastLogistics') out.logiMul = 1.2;
    else if (r.bonus === 'fortifiedBase') out.baseHpMul = 1.15;
    else if (r.bonus === 'counterBattery') out.cbrStart = 1;
    else if (r.bonus === 'mobileReserve') out.vehSpdMul = 1.1;
  }
  return out;
}

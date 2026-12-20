/* ===== Top 10 Fun Overhaul — Unit Data & Roster (01g-top10data.js) =====
   Registers:
   - overlord : Super-Heavy Command Tank (EUR / MEC / WST, never OB) with 3 pickable roof add-ons
   - ac130    : AC-130 Heavy Gunship (WST / MEC with airfield) orbiting artillery gunship
   - dcarrier : Heavy Drone-Carrier Truck (RES / EUR) launching 8x FPV drone swarms
   - c17      : Heavy Strategic Cargo Plane (all non-noAir factions) parachute-dropping tanks & squads
   - btrain   : Armored Battle Train (spawned only by captured Rail Station landmark; from:'')
   Strictly conventional weapons only. Never touches POWERS, UPG, or G.oil. */

BASE.overlord = {
  name: 'Super-Heavy Command Tank', cls: 'tank', hp: 2400, spd: 34, rng: 255, dmg: 145, rof: 1.45,
  splash: 24, wpn: 'cannon', cost: 3400, time: 34, from: 'factory', armor: 'heavy', r: 20,
  dom: 'ground', boss: 1, bossKind: 'overlord', firePorts: 1, cap: 0,
  desc: 'Twin-barrel super-heavy tank. Pick one permanent roof upgrade: Battle Bunker, SAM Pod, or Command Tower.'
};
BASE.ac130 = {
  name: 'AC-130 Heavy Gunship', cls: 'heli', hp: 1650, spd: 72, rng: 320, dmg: 160, rof: 1.3,
  splash: 52, wpn: 'shell', cost: 3200, time: 32, from: 'airfield', armor: 'air', r: 24,
  dom: 'air', alt: 'high', boss: 1, bossKind: 'ac130', orbit: 1,
  desc: 'Circled heavy fire-support gunship. Orbits an area hammering ground forces with 105mm shells and 30mm bursts.'
};
BASE.dcarrier = {
  name: 'Heavy Drone-Carrier Truck', cls: 'arty', hp: 1350, spd: 46, rng: 620, minr: 140, dmg: 240, rof: 5.5,
  splash: 65, wpn: 'missile', aa: 0, cost: 2900, time: 28, from: 'factory', armor: 'heavy', r: 18,
  dom: 'ground', boss: 1, bossKind: 'dcarrier',
  desc: 'Mobile 5-rail Shahed and loitering-drone carrier. Automatically launches real attack drones at enemies up to 620 m away, plus a manual 5-drone saturation wave.'
};
BASE.c17 = {
  name: 'Heavy Cargo Plane', cls: 'heli', hp: 980, spd: 135, rng: 0, dmg: 0, rof: 1,
  cost: 1800, time: 16, from: 'airfield', armor: 'air', r: 24, dom: 'air', alt: 'high',
  noAttack: 1, cap: 8, carryVeh: 1, heavylift: 1, airdrop: 1,
  desc: 'Strategic cargo jet carrying up to 8 troops or 2 tanks. Parachute-drops cargo right behind enemy lines.'
};
BASE.btrain = {
  name: 'Armored Battle Train', cls: 'tank', hp: 3200, spd: 58, rng: 285, dmg: 130, rof: 0.95,
  splash: 28, wpn: 'shell', aa: 2, cost: 0, time: 1, from: '', armor: 'heavy', r: 24,
  dom: 'ground', boss: 1, noBuild: 1, noCrew: 1,
  desc: 'Dispatched automatically from a captured Rail Station. Twin heavy turrets and AA cannons.'
};

if (typeof KINDS !== 'undefined') {
  for (const k of ['overlord', 'ac130', 'dcarrier', 'c17', 'btrain']) {
    if (!KINDS.includes(k)) KINDS.push(k);
  }
}

const T10_NAMES = {
  overlord: {
    US: 'M1A3 Dreadnought', IL: 'Merkava Titan', UA: 'Oplot Command', IN: 'Arjun Mk-II Heavy',
    RU: 'T-14 Armata Command', CN: 'Type-99G Command', KP: 'Pokpung-Heavy Command',
    TR: 'Altay Command Heavy', SA: 'M1A2S Command', PK: 'Al-Khalid Command',
    GB: 'Challenger 3 Heavy', FR: 'Leclerc XLR Heavy', DE: 'Leopard 2A8 Heavy',
    JP: 'Type-10 Heavy', KR: 'K2A1 Heavy', EG: 'Ramses Command', AE: 'Leclerc Desert Heavy'
  },
  ac130: {
    US: 'AC-130J Ghostrider', IL: 'Heron Heavy Gunship', UA: 'An-178 Gunship', IN: 'C-130J Fire Support',
    TR: 'A400M Gunship', SA: 'KC-130J Gunship', PK: 'C-130B Gunship',
    GB: 'Atlas Gunship', FR: 'Atlas Gunship', DE: 'Atlas Gunship',
    JP: 'C-2 Gunship', KR: 'C-130J Gunship', AE: 'C-130 Gunship', EG: 'C-130 Gunship'
  },
  dcarrier: {
    IR: 'Shahed-Carrier 8x8', RS: 'Radwan Drone Carrier', DW: 'Sammad Carrier Truck',
    RV: 'Al-Hadeer Drone Carrier', OB: 'Drone Workshop Truck',
    RU: 'Geran-Carrier Kamaz', CN: 'PHL Drone Carrier', KP: 'Saetbyol Carrier'
  },
  c17: {
    US: 'C-17 Globemaster', IL: 'C-130J Shimshon', UA: 'An-124 Ruslan', IN: 'C-17 Globemaster',
    RU: 'Il-76MD Candid', CN: 'Y-20 Kunpeng', KP: 'Il-76MD Airlifter',
    TR: 'A400M Atlas', SA: 'C-130H Hercules', PK: 'C-130H Hercules',
    GB: 'C-17 Globemaster', FR: 'A400M Atlas', DE: 'A400M Atlas',
    JP: 'Kawasaki C-2', KR: 'C-130J Super Hercules', AE: 'C-17 Globemaster', EG: 'C-130H Hercules'
  }
};

(function t10RegisterRoster() {
  if (typeof FACTIONS === 'undefined') return;
  const keys = (typeof PLAYABLE !== 'undefined' && Array.isArray(PLAYABLE)) ? PLAYABLE : Object.keys(FACTIONS);
  const addEx = (F, k) => {
    F.extra = F.extra ? [...F.extra] : [];
    if (!F.extra.includes(k)) F.extra.push(k);
  };
  for (const f of keys) {
    const F = FACTIONS[f];
    if (!F) continue;
    const b = (typeof blocOf === 'function' ? blocOf(f) : null) || 'WST';
    F.units = F.units || {};
    // Palestine (OB) is a light urban resistance force: gets drone carrier truck ONLY (never tank/ac130/c17)
    if (f === 'OB') {
      addEx(F, 'dcarrier');
    } else {
      if (b === 'RES' || b === 'EUR') addEx(F, 'dcarrier');
      if (b === 'EUR' || b === 'MEC' || b === 'WST') addEx(F, 'overlord');
      if (!F.noAir) {
        if (F.noHeavyLift) addEx(F, 'c17');
        if (b === 'WST' || b === 'MEC') addEx(F, 'ac130');
      }
    }
    for (const k of ['overlord', 'ac130', 'dcarrier', 'c17']) {
      const nm = T10_NAMES[k] && T10_NAMES[k][f];
      if (nm) F.units[k] = Object.assign({}, F.units[k] || {}, { name: nm });
    }
  }
  if (typeof _ROSTER_C === 'object' && _ROSTER_C) for (const k in _ROSTER_C) delete _ROSTER_C[k];
  if (typeof _ALLU_C === 'object' && _ALLU_C) for (const k in _ALLU_C) delete _ALLU_C[k];
  if (typeof SC2 === 'object' && SC2) for (const k in SC2) delete SC2[k];
  if (typeof sc === 'object' && sc) for (const k in sc) delete sc[k];
})();

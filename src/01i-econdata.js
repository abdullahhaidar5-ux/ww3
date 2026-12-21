/* GENERATED from data/economy_territorial.json by orch/build.py — do not edit by hand. */
const ECON_TERR = Object.freeze({
  "version": 1,
  "tickIntervalMs": 10000,
  "startingFob": {
    "harvestersEnabled": false,
    "startingCredits": 1200,
    "buildings": [
      "hq",
      "gen",
      "barracks",
      "factory"
    ],
    "units": {
      "infCount": 3,
      "reconOrder": [
        "jeep",
        "raidlead",
        "apc"
      ],
      "coreArmorOrder": [
        "tank",
        "apc"
      ],
      "dozerCount": 1
    }
  },
  "hqStipend10s": 120,
  "nodes": {
    "outpost": {
      "label": "Crossroads Outpost",
      "short": "OUTPOST",
      "income10s": 60,
      "capSec": 8,
      "capRadius": 105,
      "firstCapBounty": 0,
      "col": "#6cb6ff"
    },
    "town": {
      "label": "Urban Sector",
      "short": "TOWN",
      "income10s": 150,
      "capSec": 15,
      "capRadius": 120,
      "firstCapBounty": 100,
      "col": "#6ae6a4"
    },
    "industrial_hub": {
      "label": "Industrial Hub",
      "short": "IND HUB",
      "income10s": 240,
      "capSec": 20,
      "capRadius": 115,
      "firstCapBounty": 100,
      "col": "#f09a4a"
    },
    "landmark": {
      "label": "Strategic Landmark",
      "short": "LANDMARK",
      "income10s": 100,
      "capSec": 20,
      "capRadius": 115,
      "firstCapBounty": 0,
      "perk": "command_uplink",
      "gxpBonusPct": 15,
      "sightBonusPct": 10,
      "col": "#ffd460"
    },
    "village": {
      "label": "Village",
      "short": "VILLAGE",
      "income10s": 50,
      "capSec": 7,
      "capRadius": 90,
      "firstCapBounty": 0,
      "col": "#d8b88a"
    },
    "hamlet": {
      "label": "Hamlet",
      "short": "HAMLET",
      "income10s": 35,
      "capSec": 5,
      "capRadius": 78,
      "firstCapBounty": 0,
      "col": "#c8b496"
    }
  },
  "capture": {
    "infMultiBonusBps": 2500,
    "infBps": 10000,
    "artyBps": 12000,
    "reconBps": 14500,
    "tankBps": 16000,
    "apcBps": 17500,
    "apcCargoInfBps": 1500,
    "apcCargoCapBps": 4500,
    "bossBps": 20000,
    "combinedArmsBonusBps": 2000,
    "westernOutpostBonusBps": 1500,
    "multiUnitShareBps": 2500,
    "maxSpeedBps": 27500,
    "neutralizeBpsMul": 10000,
    "decayPerSecBp": 400,
    "disruptionBonus": 50,
    "minorDisruptionBonus": 25,
    "firstCaptureBounty": 100,
    "westernOutpostBlocs": [
      "WST"
    ],
    "westernOutpostFactions": [
      "US",
      "IL",
      "UA",
      "IN",
      "GB",
      "FR",
      "DE"
    ]
  },
  "upkeep": {
    "softPopCap": 100,
    "maxBps": 1800,
    "tiers": [
      {
        "minPop": 0,
        "bps": 0
      },
      {
        "minPop": 26,
        "bps": 500
      },
      {
        "minPop": 51,
        "bps": 1000
      },
      {
        "minPop": 76,
        "bps": 1400
      },
      {
        "minPop": 100,
        "bps": 1800
      }
    ]
  },
  "townDevelopment": {
    "tier1": {
      "income10s": 150,
      "cost": 0,
      "timeSec": 0
    },
    "tier2": {
      "cost": 300,
      "timeSec": 15,
      "reqTechTier": 2,
      "forks": {
        "logistics": {
          "name": "Logistics Hub",
          "income10s": 260,
          "repairRadius": 240,
          "repairHpPerSec": 12,
          "resupplyPerSec": 0.14
        },
        "firebase": {
          "name": "Forward Firebase",
          "income10s": 200,
          "healRadius": 240,
          "healHpPerSec": 8,
          "nestRange": 300,
          "nestDmg": 34,
          "nestRofMs": 1350,
          "rallySpawn": true
        }
      }
    },
    "tier3": {
      "cost": 600,
      "timeSec": 25,
      "reqTechTier": 3,
      "income10s": 360
    },
    "dozerOverdrive": {
      "speedMulBps": 20000,
      "radius": 165,
      "repairHpPerSec": 25
    },
    "plunder": {
      "tier2": {
        "cash": 150,
        "downgradeTo": 1
      },
      "tier3": {
        "cash": 300,
        "downgradeTo": 2
      }
    }
  },
  "fallbackBloc": {
    "GB": "WST",
    "FR": "WST",
    "DE": "WST",
    "JP": "WST",
    "KR": "WST",
    "AE": "MEC",
    "EG": "MEC"
  },
  "blocs": {
    "RES": {
      "id": "tunnel_citadel",
      "name": "Tunnel Citadel",
      "redeployCdMs": 10000,
      "withdrawalDmg": 320,
      "withdrawalRadius": 165,
      "withdrawalCash": 100,
      "desc": "Redeploy garrisoned infantry between town buildings; active Scorched Withdrawal blasts capture ring for $100 cash-out."
    },
    "EUR": {
      "id": "mobilization_depot",
      "name": "Mobilization Depot",
      "militiaIntervalMs": 45000,
      "maxMilitia": 3,
      "armorCallCost": 650,
      "armorCallCdMs": 35000,
      "desc": "Periodically spawns free auto-garrisoning militia; call in ground armor from town road edge."
    },
    "WST": {
      "id": "isr_cram_fob",
      "name": "ISR / C-RAM FOB",
      "cramRadius": 340,
      "cramCdMs": 1000,
      "cramHitBps": 7200,
      "radarRadius": 620,
      "stealthDetectRadius": 380,
      "desc": "Local C-RAM intercepts incoming mortars and rockets + wide-area radar ring."
    },
    "MEC": {
      "id": "fortified_bastion",
      "name": "Fortified Bastion",
      "garArmorMul": 0.5,
      "defenderDmgInMul": 0.8,
      "adjBonus10s": 30,
      "desc": "Concrete T-walls, double garrison building armor, and +$30/10s per adjacent friendly sector."
    }
  },
  "factions": {
    "IR": {
      "name": "Sanction-Proof Bazaar & Qanat Caches",
      "short": "Bazaar / Qanat",
      "minTier": 2,
      "contestedIncomeBps": 5000,
      "maxQueue": 3,
      "queueCost": 150,
      "ambushSec": 4,
      "desc": "Tier 2+ towns pay 50% income while contested or cut off. Tier 3 queues/releases ambush squads from underground caches.",
      "active": {
        "id": "qanat_queue",
        "label": "Queue Qanat Squad",
        "cost": 150,
        "cdMs": 6000,
        "minTier": 3,
        "desc": "Store an ambush squad underground (max 3) to burst out on demand."
      },
      "active2": {
        "id": "qanat_release",
        "label": "Release Qanat",
        "cost": 0,
        "cdMs": 10000,
        "minTier": 3,
        "desc": "Release stored underground squads with a 4s ambush damage bonus."
      }
    },
    "RS": {
      "name": "Bint Jbeil Rubble",
      "short": "Rubble Pits",
      "minTier": 2,
      "armorSlowMul": 0.55,
      "airstrikeDmgMul": 0.55,
      "defenderRofMul": 0.82,
      "pitRadius": 110,
      "desc": "Destroyed buildings in Tier 2+ towns become Fortified Rubble Pits that slow enemy armor, shield infantry from airstrikes, and boost defender fire rate."
    },
    "DW": {
      "name": "Chokepoint Toll",
      "short": "Ambush Toll",
      "minTier": 2,
      "ambushRange": 260,
      "ambushDmg": 75,
      "ambushCdMs": 7000,
      "roughInfSpdMul": 1.2,
      "desc": "Tier 2+ towns fire ambush rockets at passing enemy vehicles; friendly infantry move 20% faster on rough/sloped ground."
    },
    "RV": {
      "name": "Popular Mobilization",
      "short": "Local Militia",
      "minTier": 1,
      "rallyCount": 2,
      "rallyCdMs": 60000,
      "popFree": true,
      "desc": "Capturing a town rallies 2 zero-upkeep local militia squads inside the sector (60s cooldown per town)."
    },
    "OB": {
      "name": "Neighborhood Watch & Sewer Exits",
      "short": "Watch / Sewers",
      "minTier": 2,
      "detectRadius": 360,
      "detectMul": 2.0,
      "sewerCost": 200,
      "sewerCdMs": 30000,
      "sewerCount": 2,
      "ambushSec": 4,
      "desc": "Tier 2+ towns double stealth-detection range and allow infantry to emerge behind advancing enemy armor.",
      "active": {
        "id": "sewer_exit",
        "label": "Sewer Ambush",
        "cost": 200,
        "cdMs": 30000,
        "minTier": 2,
        "desc": "Emerges 2 ambush squads behind the nearest enemy armored unit in-sector."
      }
    },
    "RU": {
      "name": "Scorched Earth & Tractor-Plant",
      "short": "Scorched / Plant",
      "minTier": 2,
      "mudDurationMs": 60000,
      "mudRadius": 180,
      "mudSlowMul": 0.55,
      "cdMs": 25000,
      "armorCost": 550,
      "armorCdMs": 22000,
      "armorHpMul": 1.15,
      "desc": "Active Scorched Earth denies plunder and leaves a 60s mud/crater slow zone. Tier 3 fast-builds rugged armor.",
      "active": {
        "id": "scorched_earth",
        "label": "Scorched Earth",
        "cost": 0,
        "cdMs": 25000,
        "minTier": 2,
        "desc": "Arm plunder denial and drop a 60s mud/crater slow zone around this town."
      },
      "active2": {
        "id": "tractor_plant",
        "label": "Tractor-Plant MBT",
        "cost": 550,
        "cdMs": 22000,
        "minTier": 3,
        "desc": "Fast-build a rugged MBT (+15% HP) right from this Tier 3 town."
      }
    },
    "CN": {
      "name": "Belt & Road Prefab",
      "short": "Prefab Corridor",
      "minTier": 1,
      "remoteUpgMulBps": 13000,
      "corridorSpdMul": 1.18,
      "corridorBonus10s": 35,
      "corridorRadius": 240,
      "desc": "Remote upgrades run 30% faster. Adjacent Tier 2+ towns form a corridor (+18% road speed & +$35/10s per link)."
    },
    "KP": {
      "name": "Juche Fortress",
      "short": "Loudspeakers",
      "minTier": 3,
      "immuneTier": 3,
      "auraRadius": 280,
      "allyRofMul": 0.86,
      "enemyFearPerSec": 0.12,
      "enemyAccMul": 0.9,
      "desc": "Tier 3 towns are immune to sanctions/jamming. Loudspeakers boost friendly fire rate and rattle enemy infantry."
    },
    "US": {
      "name": "Super-FOB & Medevac",
      "short": "Medevac / Pad",
      "minTier": 3,
      "healRadius": 280,
      "healHpPerSec": 14,
      "medevacHpPct": 45,
      "dropCost": 950,
      "dropCdMs": 25000,
      "desc": "Tier 3 heals and medevacs fatally wounded infantry preserving veterancy. Contractor pad rush-drops armor.",
      "active": {
        "id": "contractor_drop",
        "label": "Contractor Drop",
        "cost": 950,
        "cdMs": 25000,
        "minTier": 3,
        "desc": "Pay extra to rush-drop a heavy armored vehicle at this Super-FOB."
      }
    },
    "IL": {
      "name": "Kibbutz Sentry & Counter-Fire",
      "short": "Sentry Fence",
      "minTier": 2,
      "sentryRadius": 320,
      "sentryDmg": 16,
      "sentryCdMs": 1800,
      "counterRevealSec": 10,
      "t3CdTrimBps": 2000,
      "desc": "Tier 2+ automated sentry/sensor fence spots stealth; C-RAM intercepts ping enemy artillery; Tier 3 trims cooldowns 20%."
    },
    "UA": {
      "name": "Tractor Brigade & Garage FPV",
      "short": "FPV / Tractor Tow",
      "minTier": 2,
      "autoFpvCdMs": 35000,
      "manualFpvCost": 120,
      "manualFpvCdMs": 18000,
      "towRadius": 320,
      "towCost": 150,
      "towCdMs": 25000,
      "towHpPct": 65,
      "desc": "Tier 2+ launches timed/manual FPV drones and tows wrecked enemy armor in-sector into friendly units.",
      "active": {
        "id": "garage_fpv",
        "label": "Launch FPV Drone",
        "cost": 120,
        "cdMs": 18000,
        "minTier": 2,
        "desc": "Launch a workshop FPV strike drone from this town."
      },
      "active2": {
        "id": "tractor_tow",
        "label": "Tractor Tow Wreck",
        "cost": 150,
        "cdMs": 25000,
        "minTier": 2,
        "desc": "Recover and repair a wrecked enemy vehicle inside this sector (65% HP)."
      }
    },
    "IN": {
      "name": "Jugaad & Grand Trunk",
      "short": "Jugaad / Trunk",
      "minTier": 2,
      "repairRadius": 260,
      "repairHpPerSec": 10,
      "minConnectedTowns": 3,
      "costDiscountBps": 1500,
      "desc": "Free field-repairs near Tier 2+ towns. Holding 3+ connected towns slashes infantry and light-armor build costs by 15%."
    },
    "TR": {
      "name": "Anatolian Crossroads & Ottoman Siege",
      "short": "Tariff / Siege",
      "minTier": 2,
      "transitCash": 15,
      "transitUnitCdMs": 30000,
      "transitCap10s": 90,
      "siegeRngMul": 1.18,
      "desc": "Friendly units transiting Tier 2+ towns pay $15 tariff (cap $90/10s). Tier 3 extends artillery and drone range 18%."
    },
    "SA": {
      "name": "Petro-Megaproject",
      "short": "Expedite / +$40",
      "minTier": 2,
      "logisticsBonus10s": 40,
      "expediteCost": 200,
      "expediteCdMs": 15000,
      "desc": "Tier 2 Logistics Hubs pay +$40/10s extra. Active Expedite Contract finishes upgrades/repairs instantly.",
      "active": {
        "id": "expedite_contract",
        "label": "Expedite Contract",
        "cost": 200,
        "cdMs": 15000,
        "minTier": 1,
        "desc": "Instantly complete the active town upgrade or repair town structures to full HP."
      }
    },
    "PK": {
      "name": "Cantonment Garrison",
      "short": "Tank Berms",
      "minTier": 2,
      "bermRadius": 260,
      "mbtFrontDmgMul": 0.7,
      "mbtRofMul": 0.83,
      "moraleResistMul": 0.5,
      "desc": "Tier 2+ towns dig hull-down tank berms (-30% frontal damage, faster reload) for parked MBTs and halve morale loss."
    }
  }
});

let WALKSIGN=1;
/* ================= ART ASSETS: real 3D models (Quaternius, Kenney, Zsky, KolosStudios, Alex Safayan, angelo raffaele Catalano, jeremy, Jarlan Perez via Poly Pizza) ================= */
const MODELS={ready:false,proto:{},tinted:{},loading:null,flipX:{}};
const MCFG={
  tank:{m:'tank',fit:'z',size:57},harv:{m:'truck',fit:'z',size:50},ammot:{m:'truck',fit:'z',size:50},dozer:{m:'truck',fit:'z',size:50,extra:'crane'},
  mortar:{m:'soldier',fit:'y',size:13.0,squad:[[3,-5],[-3,5]],extra:'mortar'},recon:{m:'soldier',fit:'y',size:13.0,squad:[[3,-4],[-3,4]],tint:'#4a5242',tk:.5},officer:{m:'soldier',fit:'y',size:13.0,tint:'#3d4a36',tk:.5},medic:{m:'soldier',fit:'y',size:13.0,squad:[[3,-4],[-3,4]],tint:'#e8e4da',tk:.35},
  commissar:{m:'soldier',fit:'y',size:13.0,tint:'#5b4a3a',tk:.5},sapper:{m:'soldier',fit:'y',size:13.0,squad:[[3,-4],[-3,4]],tint:'#6a5a3c',tk:.4},guer:{m:'soldier',fit:'y',size:13.0,squad:[[5,0],[-4,-7],[-4,7]],tint:'#4c5a3a',tk:.55},atk:{m:'soldier',fit:'y',size:13.0,squad:[[3,-5],[-3,5]],tint:'#3c4434',tk:.5},
  idome:{m:'truck',fit:'z',size:52,extra:'samtruck'},ew:{m:'truck',fit:'z',size:51,extra:'dish'},cbr:{m:'truck',fit:'z',size:51,extra:'dish'},apc:{m:'m_ozelot',fit:'z',size:46},jeep:{m:'truck',fit:'z',size:39},atgm:{m:'truck',fit:'z',size:40,extra:'atgm',tint:'#55603f',tk:.4},saka:{m:'soldier',fit:'y',size:13.0,squad:[[5,0],[-4,-7],[-4,7]],tint:'#a08a5c',tk:.5},raidlead:{m:'truck',fit:'z',size:41,extra:'mg'},
  inf:{m:'soldier',fit:'y',size:13.0,squad:[[5,0],[-4,-7],[-4,7],[-11,0]]},spy:{m:'soldier',fit:'y',size:13.0},cleric:{m:'soldier',fit:'y',size:13.0,squad:[[4,0],[-5,-6],[-5,6]]},at:{m:'soldier',fit:'y',size:13.0,squad:[[3,-5],[-3,5]]},hacker:{m:'soldier',fit:'y',size:13.0,squad:[[3,-4],[-3,4]]},fpvt:{m:'soldier',fit:'y',size:13.0,squad:[[3,-4],[-3,4]]},
  hero:{m:'soldier',fit:'y',size:13.0,tint:'#2c302b',tk:.6},champ:{m:'soldier',fit:'y',size:13.0,tint:'#262a26',tk:.62},heli:{m:'heli',fit:'z',size:76},airlift:{m:'heli',fit:'z',size:96,tint:'#59604f',tk:.5},heavylift:{m:'heavylift',fit:'z',size:108,tint:'#59604f',tk:.5},lander:{m:'boat',fit:'z',size:70,tint:'#6f7478',tk:.5},drone:{m:'drone',fit:'z',size:18,tint:'#7d8287',tk:.8},jet:{m:'jet',fit:'z',size:64},boat:{m:'boat',fit:'z',size:57,tint:'#7a8590',tk:.9},fast:{m:'boat',fit:'z',size:41,tint:'#7a8590',tk:.9},minel:{m:'ship',fit:'z',size:103,tint:'#6d7570',tk:.88},sweep:{m:'ship',fit:'z',size:92,tint:'#7d8a82',tk:.88},ship:{m:'ship',fit:'z',size:148,tint:'#7d8792',tk:.88},carrier:{m:'ship',fit:'z',size:210,tint:'#68727c',tk:.88,extra:'carrier'},
};
// Realistic models (Objaverse / Sketchfab, CC-BY - authors credited in the menu): each nation fields the hardware it
// actually flies and drives where a licensed model exists.
const RMOD={t90:{m:'m_t90',fit:'z',size:57},hilux:{m:'m_hilux',fit:'z',size:41,extra:'dshk'},d7r:{m:'m_d7r',fit:'z',size:50},jd550:{m:'m_jd550',fit:'z',size:49},apache:{m:'m_apache',fit:'z',size:82},mi24:{m:'m_mi24',fit:'z',size:88},
  f15:{m:'m_f15',fit:'z',size:68},f18:{m:'m_f18',fit:'z',size:65},su35:{m:'m_su35',fit:'z',size:70},rafale:{m:'m_rafale',fit:'z',size:63},typhoon:{m:'m_typhoon',fit:'z',size:63},j10:{m:'m_j10',fit:'z',size:63},mig29:{m:'m_mig29',fit:'z',size:66},f16:{m:'m_f16',fit:'z',size:62},g6:{m:'m_g6',fit:'z',size:58},ozelot:{m:'m_ozelot',fit:'z',size:42},zu:{m:'m_hilux',fit:'z',size:41,extra:'zu23'},
  abrams:{m:'m_abrams',fit:'z',size:57},merkava:{m:'m_merkava',fit:'z',size:58},kf51:{m:'m_kf51',fit:'z',size:58},msta:{m:'m_msta',fit:'z',size:60},
  oplot:{m:'m_oplot',fit:'z',size:57},t72:{m:'m_t72',fit:'z',size:57},t62:{m:'m_t62',fit:'z',size:56},t55:{m:'m_t55',fit:'z',size:56},leo2:{m:'m_leo2',fit:'z',size:58},
  ural:{m:'m_ural',fit:'z',size:51},m35:{m:'m_m35',fit:'z',size:51},humvee:{m:'m_humvee',fit:'z',size:39},uh60:{m:'m_uh60',fit:'z',size:92},mi8:{m:'m_mi8',fit:'z',size:96}};
const RMAP={tank:{RU:'t90',KP:'t90',IR:'t90',UA:'t90',CN:'t90',IN:'t90',EG:'t90',SY:'t90',PK:'t90',CU:'t90',RS:'hilux',DW:'hilux'},dozer:{},
  heli:{US:'apache',IL:'apache',EU:'apache',FR:'apache',DE:'apache',SA:'apache',AE:'apache',EG:'apache',IQ:'mi28',SY:'mi24',GB:'apache',AU:'apache',CA:'uh60',KR:'apache',TR:'apache',IN:'apache',PK:'apache',RU:'mi24',KP:'mi24',IR:'mi24',CN:'mi24',UA:'mi24',CU:'mi24',RS:'mi24',DW:'mi24'},
  jet:{US:'f18',IL:'f16',TR:'f16',EU:'rafale',FR:'rafale',DE:'rafale',UA:'typhoon',RU:'su35',IR:'mig29',SA:'f15',AE:'f16',PK:'j10',IN:'rafale',CN:'j10',KP:'mig29',KR:'f15',EG:'rafale',IQ:'f16',GB:'typhoon',AU:'f18',CA:'f18',SY:'mig29',CU:'mig29',RS:'mig29',DW:'mig29'}};
for(const f of ['US','TR','IL','EU','FR','DE','UA','RU','IR','SA','AE','PK','IN','CN','KP','KR','EG','IQ','SY','CU','RS','DW','GB','AU','CA','PL','AZ','JO','KD','IT','GR','ES','TW','PH','VN','ID','TH','KZ','AF','OM'])RMAP.dozer[f]='jd550';
// Graphics Phase 2: Western-equipped armies drive the M1 Abrams (Israel the Merkava, Europe and Turkey a Leopard-family
// tank), M35 trucks, Humvees and fly the UH-60 Black Hawk; Soviet/Chinese-equipped ones (and the militias) Ural trucks
// and the Mi-8. Self-propelled guns: the G6 in the West, the 2S19 Msta in the East (militias keep rocket trucks).
const WESTVEH=['JP','MA','NG','ZA','US','TR','IL','EU','FR','DE','SA','AE','KR','EG','IQ','GB','AU','CA','PL','JO','IT','GR','ES','TW','PH','ID','TH','OM'],EASTVEH=['DZ','ET','LY','SD','RU','KP','IR','UA','CN','IN','CU','PK','RS','DW','SY','AZ','KD','VN','KZ','AF','OB','BI','RV'];
Object.assign(RMAP.tank,{US:'abrams',SA:'abrams',AE:'abrams',KR:'abrams',EG:'abrams',IQ:'abrams',GB:'kf51',AU:'abrams',CA:'kf51',IL:'merkava',EU:'kf51',FR:'kf51',DE:'kf51',TR:'kf51'});
// Graphics Phase 2b, more national tank silhouettes: Ukraine the T-84 Oplot, Iran the T-72, North Korea a T-62 (its
// Chonma-ho is built on it), Cuba the T-55, Turkey the Leopard 2A4 (no free Type 99, K2 or Altay model exists yet:
// China keeps the T-90, South Korea the Abrams-like K1 stand-in)
Object.assign(RMAP.tank,{UA:'oplot',IR:'t72',KP:'t62',CU:'t55',TR:'leo2',RV:'t62'});   /* OB has no tank slot at all: MIL_TANK.OB is the Armed Technical (Palestine never shows an MBT) */
// National paint on the shared hulls (visual only): China olive-green T-72 family hull, India a desert-sand T-90, Pakistan a sand/olive T-72
Object.assign(RMOD,{cn72:{m:'m_t72',fit:'z',size:57,tint:'#5d6a4a',tk:.45},in90:{m:'m_t90',fit:'z',size:57,tint:'#a39266',tk:.5},pk72:{m:'m_t72',fit:'z',size:57,tint:'#8a8a62',tk:.45}});
Object.assign(RMAP.tank,{CN:'cn72',IN:'in90',PK:'pk72'});
RMAP.arty={};RMAP.airlift={};RMAP.jeep={SA:'humvee'};RMAP.raidlead={DW:'hilux'};
for(const k of ['harv','ammot','idome','ew','cbr','atgm','aa'])RMAP[k]={};
for(const f of WESTVEH){RMAP.arty[f]='g6';RMAP.airlift[f]='uh60';for(const k of ['harv','ammot','idome','ew','cbr','atgm','aa'])RMAP[k][f]='m35';}
for(const f of EASTVEH){if(!['RS','DW','RV','OB'].includes(f))RMAP.arty[f]='msta';RMAP.airlift[f]='mi8';for(const k of ['harv','ammot','idome','ew','cbr','atgm','aa'])RMAP[k][f]='ural';}
// National vehicle families, West (visual only, existing models + paint, no new meshes): the US keeps the plain M35 truck and a Humvee TOW carrier;
// Britain a brown-olive truck, France a grey-olive one with the Ozelot-type light carrier, Germany NATO-olive with the Ozelot, Israel a sand truck and Humvee;
// Ukraine keeps its Soviet-legacy Ural (olive) but gets the Western-supplied Humvee carrier.
Object.assign(RMOD,{gb35:{m:'m_m35',fit:'z',size:51,tint:'#5c5a44',tk:.4},fr35:{m:'m_m35',fit:'z',size:51,tint:'#6b7058',tk:.4},de35:{m:'m_m35',fit:'z',size:51,tint:'#4a5540',tk:.4},il35:{m:'m_m35',fit:'z',size:51,tint:'#a89a74',tk:.4},ua_ural:{m:'m_ural',fit:'z',size:51,tint:'#66704d',tk:.4},
  gbhum:{m:'m_humvee',fit:'z',size:39,tint:'#5c5a44',tk:.4},ilhum:{m:'m_humvee',fit:'z',size:39,tint:'#a89a74',tk:.4}});
for(const k of ['harv','ammot','idome','ew','cbr']){Object.assign(RMAP[k],{GB:'gb35',FR:'fr35',DE:'de35',IL:'il35',UA:'ua_ural'});}
Object.assign(RMAP.atgm,{US:'humvee',GB:'gbhum',IL:'ilhum',UA:'humvee',FR:'ozelot',DE:'ozelot'});
// National vehicle families, East (visual only, existing models + paint): Russia a deep-green Ural, China a PLA olive-green Ural and its anti-tank teams on a green Humvee-type
// carrier, North Korea a drab khaki-brown Ural with a brown light carrier. Iran, Russia's and the others keep what they had.
Object.assign(RMOD,{ru_ural:{m:'m_ural',fit:'z',size:51,tint:'#4e5c3e',tk:.4},cn_ural:{m:'m_ural',fit:'z',size:51,tint:'#5f7040',tk:.4},kp_ural:{m:'m_ural',fit:'z',size:51,tint:'#6c6444',tk:.4},
  cnhum:{m:'m_humvee',fit:'z',size:39,tint:'#5f7040',tk:.4},kphum:{m:'m_humvee',fit:'z',size:39,tint:'#6c6444',tk:.4}});
for(const k of ['harv','ammot','idome','ew','cbr']){Object.assign(RMAP[k],{RU:'ru_ural',CN:'cn_ural',KP:'kp_ural'});}
Object.assign(RMAP.atgm,{CN:'cnhum',KP:'kphum'});
// National vehicle families, Regional (visual only, existing models + paint): India a khaki-olive Ural and Humvee-type carrier, Pakistan a sand-olive one, Japan and Korea
// dark-green M35 trucks with Humvee carriers, Saudi Arabia, the Emirates and Egypt desert-sand trucks (the Emirates and Turkey carry their anti-tank teams on the light Ozelot), Turkey an olive-brown truck.
{const P=(k,m,sz,t)=>{RMOD[k]={m,fit:'z',size:sz,tint:t,tk:.4};};
 P('in_ural','m_ural',51,'#7d7650');P('pk_ural','m_ural',51,'#85805a');P('inhum','m_humvee',39,'#7d7650');P('pkhum','m_humvee',39,'#85805a');
 P('jp35','m_m35',51,'#5b6a52');P('kr35','m_m35',51,'#4f5b3f');P('sa35','m_m35',51,'#b5a276');P('ae35','m_m35',51,'#c0ae84');P('tr35','m_m35',51,'#6a6a4c');P('eg35','m_m35',51,'#b09c70');
 P('jphum','m_humvee',39,'#5b6a52');P('krhum','m_humvee',39,'#4f5b3f');P('sahum','m_humvee',39,'#b5a276');P('eghum','m_humvee',39,'#b09c70');P('aeoz','m_ozelot',42,'#c0ae84');P('troz','m_ozelot',42,'#6a6a4c');
 for(const k of ['harv','ammot','idome','ew','cbr'])Object.assign(RMAP[k],{IN:'in_ural',PK:'pk_ural',JP:'jp35',KR:'kr35',SA:'sa35',AE:'ae35',TR:'tr35',EG:'eg35'});
 Object.assign(RMAP.atgm,{IN:'inhum',PK:'pkhum',JP:'jphum',KR:'krhum',SA:'sahum',EG:'eghum',AE:'aeoz',TR:'troz'});}
// National vehicle families, Shia (visual only, same Ural hull, own paint per nation): Iran IRGC sand-olive, Lebanese mountain force cold grey-olive, Yemen dusty sand-brown,
// Iraqi south-brigades dark olive, Palestine brigade pale khaki. The add-ons (ATGM tripod, ZU-23, rocket rack, EW mast) take the same paint, so the nations no longer look identical.
{const P=(k,t)=>{RMOD[k]={m:'m_ural',fit:'z',size:51,tint:t,tk:.4};};
 P('ir_ural','#8a7f58');P('rs_ural','#5e6450');P('dw_ural','#9a8760');P('rv_ural','#4c5638');P('ob_ural','#a89c74');
 for(const f of ['IR','RS','DW','RV','OB'])for(const k of ['harv','ammot','idome','ew','cbr','atgm','aa'])RMAP[k][f]=f.toLowerCase()+'_ural';}
// Distinct chassis per vehicle type (2026-12 feedback "vehicles within a faction look alike"; visual only): the scout jeep used to be a
// shrunken copy of the supply truck and the Shia ATGM teams rode the same Ural as six other support kinds. The jeep is now the
// nation's light 4x4 (Humvee family in Western/Humvee-equipped armies, a plain pickup elsewhere); Shia ATGM teams a tinted pickup technical.
{const HUM={US:'humvee',SA:'sahum',GB:'gbhum',IL:'ilhum',UA:'humvee',CN:'cnhum',KP:'kphum',IN:'inhum',PK:'pkhum',JP:'jphum',KR:'krhum',EG:'eghum'};
  RMOD.jeepE={m:'m_hilux',fit:'z',size:40};
  for(const f of WESTVEH)RMAP.jeep[f]=HUM[f]||'humvee';for(const f of EASTVEH)RMAP.jeep[f]=HUM[f]||'jeepE';
  for(const [f,t] of [['IR','#8a7f58'],['RS','#5e6450'],['DW','#9a8760'],['RV','#4c5638'],['OB','#a89c74']]){RMOD[f.toLowerCase()+'_pu']={m:'m_hilux',fit:'z',size:41,tint:t,tk:.4};RMAP.atgm[f]=f.toLowerCase()+'_pu';}}
// Faction-unique helicopters and warships (Objaverse / Sketchfab, CC BY, authors in the menu credits): Russia flies the Mi-28,
// Egypt the Ka-52, Turkey, Pakistan and Iran an AH-1 Cobra-type gunship; Western navies a Type 45 destroyer (Germany an F123
// frigate), Russia/China/North Korea/Ukraine/India/Pakistan/Cuba/Iran a Russian-style destroyer; the Shia nations'
// patrol boats are a camouflaged fast boat. Visual only: the simulation does not know about these.
Object.assign(RMOD,{ka52:{m:'m_ka52',fit:'z',size:78,tint:'#5a6450',tk:.55},ru_ka52:{m:'m_ka52',fit:'z',size:78,tint:'#48543d',tk:.45},ae_kf51:{m:'m_kf51',fit:'z',size:58,tint:'#c9b48a',tk:.45},mi28:{m:'m_mi28',fit:'z',size:78},ah1:{m:'m_ah1',fit:'long',size:76},
  frw:{m:'m_frw',fit:'z',size:148},frg:{m:'m_frg',fit:'z',size:148},fre:{m:'m_fre',fit:'z',size:148},spb:{m:'m_spb',fit:'z',size:57,tint:'#7a8590',tk:.15}});
Object.assign(RMAP.heli,{RU:'ru_ka52',EG:'ka52',TR:'ah1',PK:'ah1',IR:'ah1'});
Object.assign(RMAP.jet,{DE:'typhoon',UA:'f16',AE:'rafale'});
Object.assign(RMAP.tank,{AE:'ae_kf51'});
Object.assign(RMAP.arty,{UA:'g6',PK:'g6'});
Object.assign(RMAP.airlift,{CN:'uh60',EG:'mi8'});
RMAP.ship={};RMAP.boat={IR:'spb',RS:'spb',DW:'spb'};RMAP.fast={};for(const f in FACTIONS)RMAP.fast[f]='spb';
// submarines (CC-BY Sketchfab models via Objaverse, visual only): Western attack boat, Eastern diesel boat, small coastal sub for IR/RS/DW; dy sinks the hull so it floats awash
Object.assign(RMOD,{subw:{m:'m_subw',fit:'z',size:113,dy:-3.5,tint:'#2f363b',tk:.82},sube:{m:'m_sube',fit:'z',size:108,dy:-3.2,tint:'#242b31',tk:.7},subm:{m:'m_subm',fit:'z',size:78,dy:-2.7,tint:'#303a38',tk:.95},cbat:{m:'m_cbat',fit:'z',size:40}});
RMAP.sub={};for(const f of WESTVEH)RMAP.sub[f]='subw';for(const f of ['RU','KP','UA','CN','IN','CU','PK'])RMAP.sub[f]='sube';for(const f of ['IR','RS','DW'])RMAP.sub[f]='subm';
RMAP.coast={};for(const f of [...WESTVEH,...EASTVEH])RMAP.coast[f]='cbat';
for(const f of ['US','IL','TR','KR','SA','AE','EG','IQ','SY','GB','AU','CA','PL','AZ','JO','KD','IT','GR','ES','TW','PH','ID','TH','OM','FR'])RMAP.ship[f]='frw';RMAP.ship.EU='frg';RMAP.ship.DE='frg';
for(const f of ['RU','CN','KP','UA','IN','PK','CU','IR','RS','DW'])RMAP.ship[f]='fre';
// the nation's own truck model, if it has arrived (AA trucks and rocket launchers are built on it)
// their paint textures are dark (woodland camo, weathering): brightened so the national paint reads like the other vehicles'
const TEXB={m_abrams:2,m_merkava:2,m_kf51:1.6,m_msta:2.2,m_ural:1.9,m_m35:2.2,m_oplot:2.2,m_t72:1.3};
// untextured models in a light primer (the T-62, Leopard 2A4) would come out pale under the paint: toned down to match
const UNTEX={m_t62:.68,m_leo2:.66,m_t55:.95};
// Infantry: uniform real-scale height (size: 13.0) across all infantry and commanders (no 1.15x inflation).
const SOLV={US:'sol_w',EU:'sol_w',FR:'sol_w',DE:'sol_w',IL:'sol_w',UA:'sol_w',KR:'sol_w',TR:'sol_w',SA:'sol_w',AE:'sol_w',EG:'sol_w',IQ:'sol_w',GB:'sol_w',AU:'sol_w',CA:'sol_w',SY:'sol_e',RU:'sol_e',CN:'sol_e',KP:'sol_e',CU:'sol_e',IN:'sol_e',PK:'sol_e',IR:'sol_m',RS:'sol_m',DW:'sol_m',RV:'sol_m',OB:'sol_m'};
// Middle Eastern architecture (mud-brick barracks, sandstone HQ, walled workshop-factory) for the Arab and Shia nations
const MEFAC=new Set(['IR','RS','DW','SA','AE','EG','IQ','SY','OB']),BME={hq:{m:'b_hq_me',size:74},barracks:{m:'b_barr_me',size:60},factory:{m:'b_fact_me',size:72}};
function isSol(k){return k==='soldier'||(typeof k==='string'&&k.startsWith('sol_'));}
// L5 unit looks: per-nation soldier fatigue tint (u), helmet/headgear colour (h) and headgear style (s: west helmet, sov helmet+neck guard, cap, shemagh, beret). Tint of the one soldier material only; no real group emblems.
const SOLX={IR:{u:'#7a824e',h:'#1e6a32',s:'beret'},RS:{u:'#5c6642',h:'#9a8b68',s:'cap'},DW:{u:'#ba9c6e',h:'#d9d0b8',s:'shemagh'},RV:{u:'#444838',h:'#1d1e1c',s:'beret'},OB:{u:'#5c6048',h:'#1ca64a',s:'cap'},
 US:{u:'#9c9272',h:'#7c7458',s:'west'},GB:{u:'#7b7552',h:'#59593b',s:'west'},FR:{u:'#6d7250',h:'#4a5238',s:'west'},DE:{u:'#59653f',h:'#3a4430',s:'west'},IL:{u:'#747858',h:'#5e6244',s:'west'},UA:{u:'#6e784e',h:'#525c3c',s:'west'},
 RU:{u:'#5e6b48',h:'#4a523a',s:'sov'},CN:{u:'#5a7048',h:'#425434',s:'sov'},KP:{u:'#6e6a46',h:'#524e32',s:'sov'},IN:{u:'#767b50',h:'#545b3a',s:'west'},JP:{u:'#59603f',h:'#434a30',s:'west'},KR:{u:'#5a6a50',h:'#3e4c38',s:'west'},
 PK:{u:'#86805a',h:'#1f3e26',s:'beret'},SA:{u:'#c2ae82',h:'#a8966e',s:'west'},AE:{u:'#b8a47c',h:'#9c8a64',s:'west'},TR:{u:'#72724e',h:'#8a222c',s:'beret'},EG:{u:'#ae976d',h:'#8a7650',s:'west'}};
function solX(f){return SOLX[f]||null;}
function solKey(f){return SOLV[f]||'sol_w';}
function truckKey(f){const rk=RMAP.harv[f];return rk&&MODELS.proto[RMOD[rk].m]?RMOD[rk].m:'truck';}
const MIL_TANK={RS:{m:'technical',fit:'z',size:41},DW:{m:'technical',fit:'z',size:41},IM:{m:'toontank',fit:'z',size:48}};
for(const f of ['US','IL','EU','FR','DE','SA','AE','EG','IQ','KR','TR','CN','PK','IN','GB','AU','CA','PL','JO','IT','GR','ES','TW','PH','ID','TH','OM'])MIL_TANK[f]={m:'tankE',fit:'long',size:56};
const PROPS={container:{fit:'x',size:28},containerG:{fit:'x',size:30},crate:{fit:'x',size:18},barrel:{fit:'y',size:8},sandbag:{fit:'x',size:16},watertower:{fit:'y',size:56},tent:{fit:'x',size:50},pallet:{fit:'x',size:10},fence:{fit:'x',size:24},missile:{fit:'y',size:26},sam:{fit:'y',size:24}};
// The models are separate files next to the page (models/<key>.<hash>.glb.gz, listed in MODEL_FILES by orch/build.py).
// A battle only waits for the models it can show: the shared ones (buildings, props, trees, infantry, generic vehicles)
// and the national hardware of the nations actually in it (modelsFor, called from the battle's loading screen). While
// the menu is up the rest are downloaded quietly in the background (two at a time, paused whenever a battle needs
// files or is being played) and only unpacked when a battle needs them. A file that fails to arrive just leaves that
// model out (units fall back to a stand-in model or simple shapes, and the battle log says so); a stalled file is
// given up on after 30 seconds. Nothing in the simulation reads model state, so host and clients stay in sync.
// Unzipping uses the browser's own DecompressionStream (all current browsers). Very old browsers without it skip the
// models and use the simple shapes (no extra library is loaded from another host).
function gunzipU8(u){if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('no DecompressionStream'));
  return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();}
function fetchModel(url){const ac=typeof AbortController!=='undefined'?new AbortController():null,tm=setTimeout(()=>{if(ac)ac.abort();},30000);
  return fetch(url,ac?{signal:ac.signal}:undefined).then(r=>{if(!r.ok)throw new Error('HTTP '+r.status+' '+url);return r.arrayBuffer();})
    .finally(()=>clearTimeout(tm));}
// a failed file is forgotten, so the next battle tries it again (flaky phone connections)
// MQ: per file, the download (bytes, still zipped) and the unpacked model; need = battles currently waiting for files
const MQ={bytes:{},parsed:{},need:0,ld:null,bg:[],bgRun:0};MODELS.failed=[];
// a nation's own hardware: its tank, militia technical, helicopter, jet and bulldozer models
function nationModelKeys(f){const s=new Set();for(const kind in RMAP){const rk=RMAP[kind][f];if(rk&&RMOD[rk])s.add(RMOD[rk].m);}
  if(MIL_TANK[f])s.add(MIL_TANK[f].m);if(f==='RS'||f==='DW'||f==='OB')s.add(RMOD.zu.m);s.add('m_ozelot');s.add(solKey(f));if(typeof LDR_NAME==='object'&&LDR_NAME[f])s.add('sol_m');/* bare-faced sol_m body used by every faction's Force Commander */if(MEFAC.has(f))for(const k in BME)s.add(BME[k].m);return s;}
// every model that belongs to some nation (or to no unit yet, like the spare realistic models) is loaded only for a
// battle with that nation; everything else is shared and always loaded
function modelKeysFor(facs){if(typeof MODEL_FILES==='undefined')return[];const nat=new Set();
  for(const f of Object.keys(FLOOK))for(const k of nationModelKeys(f))nat.add(k);
  const want=new Set();for(const f of facs||[])for(const k of nationModelKeys(f))want.add(k);
  return Object.keys(MODEL_FILES).filter(k=>want.has(k)||!nat.has(k)&&!/^m_/.test(k));}
function modelBytes(k){const url=MODEL_FILES[k];return MQ.bytes[url]=MQ.bytes[url]||fetchModel(url);}
// Older spec/gloss materials (the Apache): Three.js dropped them from GLTFLoader after r128. Read them as plain standard
// materials (diffuse colour + texture, roughness from glossiness: what plainStd() made of them before), so the model
// keeps its paint. Glass with "transmission" (F-16 canopy) becomes see-through glass in parseModel: real transmission
// would draw the whole scene a second time every frame.
class SpecGloss{constructor(p){this.parser=p;this.name='KHR_materials_pbrSpecularGlossiness';}
  extendMaterialParams(i,P){const d=this.parser.json.materials[i],x=d&&d.extensions&&d.extensions[this.name];if(!x)return Promise.resolve();
    const f=x.diffuseFactor;if(Array.isArray(f)){P.color=new THREE.Color(f[0],f[1],f[2]);P.opacity=f[3];}
    P.userData=Object.assign(P.userData||{},{sgGloss:x.glossinessFactor!=null?x.glossinessFactor:1});
    return x.diffuseTexture?this.parser.assignTexture(P,'map',x.diffuseTexture,THREE.SRGBColorSpace):Promise.resolve();}}
/* fewer shader programs, same picture (lane E: every program is a slow driver compile on Windows / Direct3D 11):
   - a vertex-colour set loses its alpha channel (RGBA colours are their own program variant) on solid parts, and wherever it is 1 everywhere;
   - a "transparent" part at 99-100% opacity with no texture (the F-18 pilot's arms and chest) is drawn as solid: a transparent two-sided
     part costs two programs (back faces, then front faces) and is sorted every frame. */
function progDedupe(root){root.traverse(o=>{if(!o.isMesh||!o.geometry)return;const ms=Array.isArray(o.material)?o.material:[o.material];
  for(const m of ms)if(m&&m.transparent&&m.opacity>=.99&&!m.map&&!m.alphaMap&&!m.alphaTest&&m.blending===THREE.NormalBlending){m.transparent=false;m.opacity=1;m.needsUpdate=true;}
  const g=o.geometry,C=g.attributes.color;if(!C||C.itemSize!==4||g.userData.rgb)return;const n=C.count;
  /* a solid part never shows its vertex alpha (three.js forces alpha 1 on opaque materials); otherwise only an alpha of 1 everywhere is dropped */
  if(ms.some(m=>!m||m.transparent||m.alphaTest||m.alphaHash))for(let i=0;i<n;i++)if(C.getW(i)<.996)return;
  const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=C.getX(i);a[i*3+1]=C.getY(i);a[i*3+2]=C.getZ(i);}
  g.setAttribute('color',new THREE.BufferAttribute(a,3));g.userData.rgb=1;});}
const MODEL_TEXK=['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap'];let _MANI=0;
function modelAniso(){if(_MANI)return _MANI;let mx=4,hasR=false;try{if(typeof R3!=='undefined'&&R3&&R3.capabilities){mx=R3.capabilities.getMaxAnisotropy()||1;hasR=true;}}catch(e){}const v=Math.max(1,Math.min(4,mx));if(hasR)_MANI=v;return v;}
function texCrisp(t){if(t){t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;const a=modelAniso();if((t.anisotropy|0)<a)t.anisotropy=a;}return t;}
function freezeStatic(root,dyn,sub){if(!root)return;const keep=new Set(),skip=new Set();
  if(dyn)for(const d of dyn)for(let p=d;p&&p!==root;p=p.parent)keep.add(p);
  if(sub)for(const s of sub)if(s){skip.add(s);for(let p=s;p&&p!==root;p=p.parent)keep.add(p);}
  const walk=o=>{if(skip.has(o))return;if(o!==root&&!keep.has(o)&&!o.isSkinnedMesh&&!o.isBone&&!MOVE_KEEP.test(o.name||'')){o.updateMatrix();o.matrixAutoUpdate=false;}
    for(let i=0;i<o.children.length;i++)walk(o.children[i]);};walk(root);}
function parseModel(k){if(MQ.parsed[k])return MQ.parsed[k];return MQ.parsed[k]=(async()=>{try{
    if(!THREE.GLTFLoader)throw new Error('no GLTFLoader');const ld=MQ.ld=MQ.ld||new THREE.GLTFLoader().register(p=>new SpecGloss(p));
    let b=await modelBytes(k);const u=new Uint8Array(b);if(u[0]===0x1f&&u[1]===0x8b)b=await gunzipU8(u);
    const g=await new Promise((res,rej)=>{try{ld.parse(b,'',res,rej);}catch(e){rej(e);}});const P={scene:g.scene,anims:g.animations};
    P.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;const ms=Array.isArray(o.material)?o.material:[o.material];for(const m of ms){if(m.map)m.map.colorSpace=THREE.SRGBColorSpace;/* lane C: 4x anisotropic filtering on model textures (set before the first upload: no re-upload); the RTS camera sees hulls and roofs at a grazing angle where plain mipmaps smear paint and markings */for(const tk of MODEL_TEXK){const t=m[tk];if(t&&t.isTexture&&(t.anisotropy|0)<modelAniso())t.anisotropy=modelAniso();}m.roughness=Math.max(.5,m.roughness??.8);m.metalness=Math.min(.35,m.metalness??0);if(m.userData.sgGloss!=null){m.roughness=Math.min(1,Math.max(.35,1-m.userData.sgGloss*.7));m.metalness=.15;}if(m.transmission>0){m.opacity*=1-m.transmission;m.transmission=0;}/* everything solid (Abdullah 2026-11-21 'nothing should be see through, no buildings, no units, everything is solid'): model materials exported as BLEND (Abrams hull, G6 hull, KF51, M35, barracks fabric...) are drawn opaque; glass/canopies become solid dark glass; cut-out textures (fence) use alpha test */if(m.transparent||m.opacity<1){const gl=m.opacity<.95;if(m.map&&/fence/i.test(k)){m.alphaTest=.5;}m.transparent=false;m.opacity=1;m.depthWrite=true;if(gl){if(!m.alphaTest)m.userData.wasGlass=1;if(m.color)m.color.multiplyScalar(.35);}}}}});
    try{mergeProto(P);}catch(e){console.warn('merge',k,e);}
    try{progDedupe(P.scene);}catch(e){console.warn('dedupe',k,e);}
    MODELS.proto[k]=P;MODELS.ready=true;MODELS.gen=(MODELS.gen|0)+1;{const i=MODELS.failed.indexOf(k);if(i>=0)MODELS.failed.splice(i,1);}delete MQ.bytes[MODEL_FILES[k]];
    // the effects module keeps a list of model geometry it must never free; a model added later must join it
    try{GC_PROTO=null;}catch(e){}return true;}
  catch(e){MODELS.err=String(e&&e.message||e);if(!MODELS.failed.includes(k))MODELS.failed.push(k);delete MQ.bytes[MODEL_FILES[k]];setTimeout(()=>{delete MQ.parsed[k];},0);console.warn('3D model '+k+' failed to load:',e);return false;}})();}
// Load (download if needed, then unpack) every model a battle with these nations shows. Resolves with {n, bad} once
// they are all in or have failed, or after maxMs at the latest (a late model then shows on units built after it lands).
// onProg(done,total) reports progress for the loading screen.
function modelsFor(facs,onProg,maxMs){const ks=modelKeysFor(facs);let done=0;MQ.need++;const T0=performance.now();
  const all=Promise.all(ks.map(k=>parseModel(k).then(ok=>{done++;if(onProg)try{onProg(done,ks.length);}catch(e){}return ok?null:k;})));
  return Promise.race([all,new Promise(r=>setTimeout(()=>r(null),maxMs||40000))]).then(res=>{MQ.need=Math.max(0,MQ.need-1);setTimeout(bgPump,0);
    const bad=res?res.filter(Boolean):ks.filter(k=>!MODELS.proto[k]);MODELS.loadMs=Math.round(performance.now()-T0);
    try{navigator.serviceWorker.ready.then(g=>{if(g.active)g.active.postMessage({t:'models',urls:ks.filter(k=>MODELS.proto[k]).map(k=>MODEL_FILES[k])});}).catch(()=>{});}catch(e){} // keep this battle's models for offline play (sw.js)
    console.log('3D models for '+(facs||[]).join('/')+': '+(ks.length-bad.length)+' of '+ks.length+' ready in '+MODELS.loadMs+' ms'+(bad.length?' (missing: '+bad.join(', ')+')':''));
    try{addonWarm(facs);}catch(e){console.warn('addonWarm',e);}
    return{n:ks.length,bad};});}
// background downloads while the menu is up: shared models first (unpacked straight away, since every battle uses
// them), then the player's nation, then the rest (downloaded only)
function bgBusy(){const mn=document.getElementById('menu');return MQ.need>0||!!window.LOADING||typeof G!=='undefined'&&!!G&&!G.over&&!!mn&&mn.hidden;}
function bgPump(){if(bgBusy()){clearTimeout(MQ.bgT);MQ.bgT=setTimeout(bgPump,2000);return;}
  while(MQ.bgRun<2&&MQ.bg.length){const [k,parse]=MQ.bg.shift();if(MODELS.proto[k]||MQ.parsed[k]||!parse&&MQ.bytes[MODEL_FILES[k]])continue;MQ.bgRun++;
    (parse?parseModel(k):modelBytes(k)).catch(()=>{}).then(()=>{MQ.bgRun--;bgPump();});}
  if(!MQ.bg.length&&!MQ.bgRun&&MQ.bgDone){const d=MQ.bgDone;MQ.bgDone=null;d();}}
function loadModels(){if(MODELS.loading)return MODELS.loading;if(typeof MODEL_FILES==='undefined'||!THREE.GLTFLoader)return MODELS.loading=Promise.resolve(false);
  const shared=modelKeysFor([]),me=typeof setup!=='undefined'&&setup&&setup.p?[...nationModelKeys(setup.p)].filter(k=>MODEL_FILES[k]):[];
  MQ.bg=[...shared.map(k=>[k,1]),...me.map(k=>[k,0]),...Object.keys(MODEL_FILES).filter(k=>!shared.includes(k)&&!me.includes(k)).map(k=>[k,0])];
  // MODELS.loading settles once the background queue has drained (the test scripts wait on it); battles never wait on it
  MODELS.loading=new Promise(r=>{MQ.bgDone=()=>{if(!MODELS.ready&&!MODELS.err)MODELS.err='no models parsed';r(MODELS.ready);};});setTimeout(bgPump,0);return MODELS.loading;}
// Imported models arrive as dozens to hundreds of separate pieces (the militia technical 328, the Mi-24 157), and every
// piece is its own draw call in every pass - the biggest rendering cost in a large battle. At load time the pieces of each
// model that never move on their own are baked into one mesh per material. Animated (skinned) models and named moving
// parts (rotors, turrets, guns, barrels, propellers) are left as they are.
const MERGE_KEEP=/rotor|turret|gun|barrel|prop/i;
// un-indexed float copy of a geometry (models may store positions/uvs/colours as normalized integers)
function floatGeo(src,names){const idx=src.index?src.index.array:null,n=idx?idx.length:src.attributes.position.count,g=new THREE.BufferGeometry();
  for(const nm of names){const A=src.attributes[nm],sz=A.itemSize,a=A.array,o=new Float32Array(n*sz);const den=!A.normalized||a instanceof Float32Array?1:a instanceof Int8Array?127:a instanceof Uint8Array?255:a instanceof Int16Array?32767:a instanceof Uint16Array?65535:1;
    const io=A.isInterleavedBufferAttribute;for(let i=0;i<n;i++){const v=idx?idx[i]:i;for(let c=0;c<sz;c++){let x=io?A.getComponent?A.getComponent(v,c):[A.getX(v),A.getY(v),A.getZ(v),A.getW(v)][c]:a[v*sz+c];if(den!==1)x=Math.max(x/den,-1);o[i*sz+c]=x;}}
    g.setAttribute(nm,new THREE.BufferAttribute(o,sz));}return g;}
function mergeProto(P){const root=P.scene;if(!root||(P.anims&&P.anims.length))return;let skinned=false;root.traverse(o=>{if(o.isSkinnedMesh)skinned=true;});if(skinned)return;
  root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),M=new THREE.Matrix4(),groups=new Map(),take=[];
  const kept=o=>{for(let q=o;q&&q!==root;q=q.parent)if(MERGE_KEEP.test(q.name||''))return true;return false;};
  root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||!o.geometry||!o.geometry.attributes.position||kept(o))return;const g=o.geometry,names=Object.keys(g.attributes).filter(n=>['position','normal','uv','color'].includes(n)).sort();
    if(!names.includes('normal'))return;const key=o.material.uuid+'|'+names.join(',')+'|'+(o.castShadow?1:0);let L=groups.get(key);if(!L){L={mat:o.material,names,items:[],cs:o.castShadow,rs:o.receiveShadow};groups.set(key,L);}L.items.push(o);});
  let before=0,after=0;
  for(const L of groups.values()){before+=L.items.length;if(L.items.length<2){after+=L.items.length;continue;}
    const parts=L.items.map(o=>{const g=floatGeo(o.geometry,L.names);M.identity();for(let q=o;q&&q!==P;q=q.parent){q.updateMatrix();M.premultiply(q.matrix);}g.applyMatrix4(M);   /* relative transform without inverting P (P can be scaled to 0 while a building rises -> NaN geometry) */if(M.determinant()<0){const pa=g.attributes.position.array;for(let i=0;i<pa.length;i+=9)for(let c=0;c<3;c++){const t=pa[i+3+c];pa[i+3+c]=pa[i+6+c];pa[i+6+c]=t;}for(const n of L.names)if(n!=='position'){const A=g.attributes[n],sz=A.itemSize,a=A.array;for(let i=0;i<a.length;i+=sz*3)for(let c=0;c<sz;c++){const t=a[i+sz+c];a[i+sz+c]=a[i+2*sz+c];a[i+2*sz+c]=t;}}}return g;});
    const out=new THREE.BufferGeometry();for(const n of L.names){const sz=parts[0].attributes[n].itemSize;let len=0;for(const g of parts)len+=g.attributes[n].array.length;const arr=new Float32Array(len);let off=0;for(const g of parts){arr.set(g.attributes[n].array,off);off+=g.attributes[n].array.length;}out.setAttribute(n,new THREE.BufferAttribute(arr,sz,false));}
    out.computeBoundingBox();out.computeBoundingSphere();const m=new THREE.Mesh(out,L.mat);m.castShadow=L.cs;m.receiveShadow=L.rs;m.name='merged';
    for(const o of L.items){if(o.parent)o.parent.remove(o);}root.add(m);after++;for(const g of parts)g.dispose();}
  const lgroups=new Map();
  root.traverse(o=>{if(!o.isLineSegments||Array.isArray(o.material)||!o.geometry||!o.geometry.attributes.position||kept(o))return;const g=o.geometry,names=g.attributes.color?['position','color']:['position'];
    const key=(o.material?o.material.uuid:'')+'|'+names.join(',');let L=lgroups.get(key);if(!L){L={mat:o.material,names,items:[]};lgroups.set(key,L);}L.items.push(o);});
  for(const L of lgroups.values()){before+=L.items.length;if(L.items.length<2){after+=L.items.length;continue;}
    const parts=L.items.map(o=>{const g=floatGeo(o.geometry,L.names);M.identity();for(let q=o;q&&q!==root;q=q.parent){q.updateMatrix();M.premultiply(q.matrix);}g.applyMatrix4(M);return g;});
    const out=new THREE.BufferGeometry();for(const n of L.names){const sz=parts[0].attributes[n].itemSize;let len=0;for(const g of parts)len+=g.attributes[n].array.length;const arr=new Float32Array(len);let off=0;for(const g of parts){arr.set(g.attributes[n].array,off);off+=g.attributes[n].array.length;}out.setAttribute(n,new THREE.BufferAttribute(arr,sz,false));}
    out.computeBoundingBox();out.computeBoundingSphere();const m=new THREE.LineSegments(out,L.mat);m.name='mergedLines';
    for(const o of L.items){if(o.parent)o.parent.remove(o);}root.add(m);after++;for(const g of parts)g.dispose();}
  _pruneEmpty(root);
  P.merged=[before,after];}
function _pruneEmpty(root){const walk=o=>{for(let i=o.children.length-1;i>=0;i--){const c=o.children[i];walk(c);
  if(!c.children.length&&!c.isMesh&&!c.isLine&&!c.isPoints&&!c.isLight&&!c.isBone&&!c.isSprite&&!MERGE_KEEP.test(c.name||''))o.remove(c);}};walk(root);}
const WX_COMMON=`varying vec3 vWP;float wh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float wn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(wh(i),wh(i+vec3(1,0,0)),f.x),mix(wh(i+vec3(0,1,0)),wh(i+vec3(1,1,0)),f.x),f.y),mix(mix(wh(i+vec3(0,0,1)),wh(i+vec3(1,0,1)),f.x),mix(wh(i+vec3(0,1,1)),wh(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const WXE={value:new THREE.Vector4(.42,.36,.27,0)};// rgb = ground grime colour (mud/sand/snow), w = 1 snow
function wxEnv(){const th=typeof G!=='undefined'&&G&&G.map?G.map.theme:'';WXE.value.set(...(th==='snow'?[.80,.82,.86,1]:th==='green'?[.30,.24,.17,0]:[.52,.43,.31,0]));}
function weather(m,amt,camo){if(!m||m.userData.wx)return;m.userData.wx=1;amt=amt||1;camo=camo||0;m.extensions=Object.assign(m.extensions||{},{derivatives:true});
  m.onBeforeCompile=sh=>{sh.uniforms.wAmt={value:amt};sh.uniforms.wEnv=WXE;sh.uniforms.wKind={value:m.userData.wk||0};sh.uniforms.wCamo={value:camo};sh.uniforms.wRefl={value:m.userData.refl||0};sh.uniforms.wCA={value:m.userData.camoA||new THREE.Color(.30,.25,.17)};sh.uniforms.wCB={value:m.userData.camoB||new THREE.Color(.13,.15,.10)};sh.uniforms.wPat={value:m.userData.camoP||0};sh.uniforms.wSc={value:m.userData.camoS||1};sh.uniforms.wCC={value:m.userData.camoC||new THREE.Color(.5,.45,.35)};sh.uniforms.wTrim={value:m.userData.trimC||new THREE.Color(.5,.5,.5)};sh.uniforms.wWall={value:m.userData.wall||0};sh.uniforms.wRim={value:m.userData.rimC||new THREE.Color(.5,.5,.5)};sh.uniforms.wRimK={value:m.userData.rimK||0};sh.uniforms.wSun=typeof WXSUN!=='undefined'?WXSUN:{value:new THREE.Vector3(-.55,.65,-.35).normalize()};
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWP;varying vec3 vOP;varying float vOY;varying vec3 vWN;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\nvWP=(modelMatrix*wq).xyz;vOP=position;vOY=(modelMatrix*(instanceMatrix*vec4(0.,0.,0.,1.))).y;vWN=normalize(mat3(modelMatrix)*(mat3(instanceMatrix)*objectNormal)+vec3(0.,1e-4,0.));\n#else\nvWP=(modelMatrix*wq).xyz;vOP=position;vOY=(modelMatrix*vec4(0.,0.,0.,1.)).y;vWN=normalize(mat3(modelMatrix)*objectNormal+vec3(0.,1e-4,0.));\n#endif');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float wAmt;uniform vec4 wEnv;uniform float wKind;uniform float wCamo;uniform float wRefl;uniform vec3 wCA;uniform vec3 wCB;uniform float wPat;uniform float wSc;uniform vec3 wCC;uniform vec3 wTrim;uniform float wWall;uniform vec3 wRim;uniform float wRimK;uniform vec3 wSun;varying vec3 vOP;varying float vOY;varying vec3 vWN;\n'+WX_COMMON).replace('#include <color_fragment>',`#include <color_fragment>
      float gn=wn(vWP*.11)*.55+wn(vWP*.43)*.3+wn(vWP*1.7)*.15;float st=smoothstep(.55,.85,wn(vWP*vec3(.6,.08,.6)));
      vec3 dust=vec3(.42,.38,.30);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.78+.36*gn),wAmt);
      diffuseColor.rgb=mix(diffuseColor.rgb,dust*(.8+.3*gn),wAmt*(.10+.16*(1.-gn)));diffuseColor.rgb*=1.-wAmt*.18*st;if(wAmt>.9&&wAmt<1.2&&wKind<.5){float hh=vWP.y-vOY;float mud=smoothstep(5.5+3.*gn,0.,hh);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.23,.15)*(.7+.5*gn),mud*.5);diffuseColor.rgb*=1.-.12*smoothstep(.5,.9,wn(vWP*vec3(1.4,.3,1.4)+3.7));}if(wCamo>0.){vec3 base=diffuseColor.rgb;float lum=dot(base,vec3(.3,.59,.11));
        if(lum>.035){vec3 p=vOP*wCamo*wSc;float k=.62+lum*1.25;vec3 paint=base;
          if(wPat<2.5||wPat>3.5){
            // organic, hand-painted shapes: domain-warped noise with crisp anti-aliased edges
            vec3 q=p;if(wPat>1.5&&wPat<2.5)q*=vec3(.42,2.4,2.4);if(wPat>3.5&&wPat<4.5)q*=2.3;
            q+=(vec3(wn(q*.55+3.1),wn(q*.55+7.7),wn(q*.55+1.9))-.5)*1.5;
            float n1=wn(q*.9)*.62+wn(q*2.1)*.38,n2=wn(q*1.05+11.3)*.62+wn(q*2.4+4.1)*.38,n3=wn(q*1.4+23.7)*.6+wn(q*3.1+8.2)*.4;
            if(wPat>.5&&wPat<1.5){vec3 r=q*1.9;n1=wn(r*.9)*.55+wn(r*2.4)*.45;n2=wn(r*1.05+11.3)*.55+wn(r*2.7+4.1)*.45;n3=wn(r*1.4+23.7)*.55+wn(r*3.3+8.2)*.45;}
            if(wPat>4.5&&wPat<5.5){float a=dot(p.xz,vec2(.8,.6))+p.y*.3+wn(p*.6)*1.4;n1=.5+.5*sin(a*2.6);n2=.5+.5*sin(dot(p.xz,vec2(-.5,.86))*2.9+wn(p*.5)*2.);n3=0.;}
            if(wPat>5.5){n1=wn(q*.8)*.7+wn(q*1.9)*.3;n2=wn(p*5.5)*.8+wn(p*11.)*.2;n3=wn(p*5.5+9.)*.8+wn(p*11.+3.)*.2;}
            float caA=max(fwidth(n1),.002),caB=max(fwidth(n2),.002),caC=max(fwidth(n3),.002);
            float ctA=wPat>5.5?.6:.56,ctB=wPat>5.5?.74:.6,ctC=wPat>5.5?.76:.64;
            float cmA=smoothstep(ctA-caA,ctA+caA,n1),cmB=smoothstep(ctB-caB,ctB+caB,n2),cmC=smoothstep(ctC-caC,ctC+caC,n3);
            paint=mix(paint,wCA*k,cmA*.92);paint=mix(paint,wCB*k,cmB*.92);paint=mix(paint,wCC*k,cmC*.85);}
          // weathering: dust and mud up the lower hull, fine paint chips, faint rain streaks
          float hh=vWP.y-vOY;float dust=(1.-smoothstep(.5,5.5,hh))*.5+wn(p*3.7)*.08;paint=mix(paint,vec3(.40,.34,.26)*(.8+lum*.5),clamp(dust,0.,.6)*step(wKind,1.5));
          float ch=wn(p*16.+5.)*.7+wn(p*33.)*.3;paint=mix(paint,vec3(.16,.16,.15),smoothstep(.74,.76,ch)*.55);
          float st=wn(vec3(p.x*9.,p.y*.7,p.z*9.));paint*=1.-.08*smoothstep(.55,.85,st);
          paint*=mix(.72,1.06,smoothstep(-.7,.85,vWN.y))*mix(.86,1.,smoothstep(0.,3.,hh));
          diffuseColor.rgb=paint;}}
      if(wWall>.5){float hh=vWP.y-vOY,vert=1.-abs(vWN.y);if(vert>.6){vec3 base=diffuseColor.rgb;float lum=dot(base,vec3(.3,.59,.11));
        if(wWall<1.5){float b=step(9.,hh)*step(hh,13.);float tl=step(.5,fract((vWP.x+vWP.z)*.35))*.25;diffuseColor.rgb=mix(base,wTrim*(.85+tl),b*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.92,.88,.78),step(13.,hh)*step(hh,13.8)*.8);}
        else if(wWall<2.5){float g=max(1.-smoothstep(0.,.25,abs(fract(hh/6.)-.5)*6.),1.-smoothstep(0.,.25,abs(fract((vWP.x+vWP.z)/8.)-.5)*8.));diffuseColor.rgb*=1.-.22*g;diffuseColor.rgb=mix(diffuseColor.rgb,wTrim*.9,step(2.,hh)*step(hh,3.4)*.8);}
        else if(wWall<3.5){diffuseColor.rgb=mix(base,wTrim*(.8+lum*.4),step(4.,hh)*step(hh,6.)*.85);}
        else if(wWall<4.5){float cr=1.-smoothstep(0.,.2,abs(fract(hh/2.4)-.5)*2.4);float of=1.-smoothstep(0.,.2,abs(fract((vWP.x+vWP.z)/5.+step(.5,fract(hh/4.8))*.5)-.5)*5.);diffuseColor.rgb*=1.-.16*max(cr,of*step(.5,1.-cr));diffuseColor.rgb=mix(diffuseColor.rgb,wTrim,step(1.,hh)*step(hh,2.2)*.75);}
        else{float b=step(7.,hh)*step(hh,11.);diffuseColor.rgb=mix(base,wTrim,b*.9);float tx=step(.55,fract((vWP.x+vWP.z)*.5))*step(8.,hh)*step(hh,10.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95),tx*b*.8);}}}if(wKind<.5){float hY=max(0.,vWP.y-vOY);float dh=1.-smoothstep(.4,4.2,hY);diffuseColor.rgb=mix(diffuseColor.rgb,wEnv.rgb*(.85+.3*gn),dh*wAmt*.42);diffuseColor.rgb*=mix(.76,1.,smoothstep(0.,2.2,hY));}
      {float hq=vWP.y-vOY;vec3 b0=diffuseColor.rgb;float l0=dot(b0,vec3(.3,.59,.11));
       if(wKind>1.5){/*aircraft: panel lines, sun-faded top, exhaust soot streaks*/vec3 pp=vOP*.9;float pl=1.-smoothstep(0.,.05,abs(fract(pp.x*.55)-.5)*2.-.9)*0.;float gx=min(abs(fract(pp.x*.42)-.5),abs(fract(pp.z*.37)-.5));diffuseColor.rgb*=1.-.20*(1.-smoothstep(.0,.012,gx))*step(.04,l0);float so=wn(vec3(pp.x*.5,pp.y*2.,pp.z*14.));diffuseColor.rgb*=1.-.25*smoothstep(.55,.85,so);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.12+vec3(.03),smoothstep(.5,1.,vWN.y)*.25);}
       else if(wKind>.5){/*ships: rust runs, salt stain, waterline grime*/float rs=wn(vec3(vOP.x*3.,vOP.y*.35,vOP.z*3.));float rr=smoothstep(.60,.79,rs)*(1.-smoothstep(0.,6.,hq));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.17,.09)*(.7+.5*gn),rr*.68);float sl=1.-smoothstep(0.,2.6,hq);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.08,.07),sl*.62);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.78,.74),smoothstep(.6,.85,wn(vWP*vec3(.9,.2,.9)))*(1.-sl)*.12);}
        else{/*ground: sun-faded top, armor plate seams, rust streaks, mud on lower hull, snow settling on up-facing*/diffuseColor.rgb=mix(diffuseColor.rgb,vec3(l0)*1.08+vec3(.03,.025,.015),smoothstep(.55,1.,vWN.y)*.18*wAmt);float pnl=min(abs(fract(vOP.x*.18)-.5),abs(fract(vOP.z*.18)-.5));diffuseColor.rgb*=1.-.125*(1.-smoothstep(0.,.022,pnl))*step(.04,l0)*wAmt;float rs=wn(vec3(vOP.x*4.,vOP.y*.5,vOP.z*4.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.16,.09)*(.7+.5*gn),smoothstep(.70,.89,rs)*.32*wAmt*step(.04,l0));float dl=(1.-smoothstep(.0,1.25,hq))*(.55+.45*wn(vec3(vOP.x*5.,vOP.y*1.5,vOP.z*5.)));diffuseColor.rgb=mix(diffuseColor.rgb,wEnv.rgb*(.8+.35*gn)*.9,dl*(.52+.32*wAmt)*min(1.,wAmt/.55)*step(.04,l0));float sp=smoothstep(.66,.88,wn(vec3(vOP.x*9.,vOP.y*3.,vOP.z*9.)));diffuseColor.rgb*=1.-.25*sp*(1.-smoothstep(0.,1.8,hq));float ed=smoothstep(.8,.96,1.-abs(vWN.y))*smoothstep(.6,.8,wn(vOP*13.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.46,.45,.42)*(.8+.4*gn),ed*.40*step(.04,l0));if(wEnv.w>.5)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.88,.92),smoothstep(.62,.95,vWN.y)*.42*wAmt);}}`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n{vec3 bx=dFdx(-vViewPosition),by=dFdy(-vViewPosition);float bdx=dFdx(gn),bdy=dFdy(gn);if(dot(vViewPosition,vViewPosition)<422500.){float bs=(wCamo>0.&&wKind<1.5)?.18:(wAmt>.9&&wAmt<1.2)?.44:.15;vec3 r1=cross(by,normal),r2=cross(normal,bx);float dt=dot(bx,r1);if(abs(dt)>1e-12){vec3 gr=sign(dt)*(bdx*r1+bdy*r2);normal=normalize(abs(dt)*normal-bs*gr);}}}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float _wRf=roughnessFactor;roughnessFactor=_wRf<.25?_wRf:clamp(_wRf+(.5-gn)*.26*wAmt,.28,1.);}').replace('#include <fog_fragment>','{vec3 vv=normalize(vViewPosition);float rim=pow(1.-clamp(dot(normalize(normal),vv),0.,1.),2.8);float rLum=clamp(dot(gl_FragColor.rgb,vec3(.3,.59,.11))*2.8,.05,1.);gl_FragColor.rgb+=vec3(.58,.66,.78)*rim*(.13+.16*wAmt)*(1.-.55*wRefl)*max(rLum,.18);if(wRimK>0.)gl_FragColor.rgb+=wRim*rim*wRimK*(.65+.35*rLum);if(wKind<.5){gl_FragColor.rgb+=vec3(.045,.05,.056)*smoothstep(.35,1.,vWN.y)*max(rLum,.14);}if(wRefl>0.){vec3 Vw=normalize(cameraPosition-vWP),Nw=normalize(vWN+vec3(0.,1e-4,0.));float ndv=clamp(dot(Nw,Vw),0.,1.);vec3 Rw=reflect(-Vw,Nw);vec3 env=Rw.y>0.?mix(vec3(.6,.64,.68),vec3(.33,.48,.74),smoothstep(0.,.6,Rw.y)):vec3(.23,.2,.16);float fr=.04+.96*pow(1.-ndv,5.);float nds=max(dot(Rw,wSun),0.);float sp=pow(nds,180.)*.6+pow(nds,36.)*.2;float lu=dot(gl_FragColor.rgb,vec3(.33));gl_FragColor.rgb=mix(gl_FragColor.rgb,env*(.5+.5*lu),clamp(fr*.28*wRefl,0.,.45))+vec3(1.,.93,.8)*sp*wRefl;}if(wCamo>0.){float up=clamp(vWN.y/max(length(vWN),1e-4),0.,1.);gl_FragColor.rgb+=(vec3(.44,.52,.65)*rim*.18+vec3(.055,.065,.075)*up*up)*rLum;}}\n#include <fog_fragment>');
    // DE-BLOCK 4b: vehicle hulls get a fine hammered-steel / dent bump (screen-derivative normal perturbation of a noise height) so they stop reading as smooth plastic
    if(typeof lookShader==='function')lookShader(m,sh);};
  /* amount, kind, camo pattern and wall style are uniforms only - the shader text is the same, so they stay out of the program key
     (wear amount 1.35 vs 1 on a Palestine barracks was a new shader program linked mid-game in the Test range, smoothaudit2) */
  m.customProgramCacheKey=()=>'wxb'+(camo?1:0)+(typeof LOOK!=='undefined'&&LOOK.on&&m.userData.look?'L':'');}
function normScale(obj,fit,size){obj.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(obj),sz=bb.getSize(new THREE.Vector3());const dim=fit==='y'?sz.y:fit==='x'?sz.x:(fit==='xz'||fit==='long')?Math.max(sz.x,sz.z):sz.z;const s=size/Math.max(.001,dim);const c=bb.getCenter(new THREE.Vector3());return{s,cx:c.x,cz:c.z,my:bb.min.y,xl:sz.x>sz.z};}
const CAMOK={};function camoFreq(key){if(CAMOK[key]!==undefined)return;if(!['tank','tankE','tankW','truck','technical','toontank','m_leo2','m_t62','m_t55','m_hilux'].includes(key)){CAMOK[key]=0;return;}const P=MODELS.proto[key];P.scene.updateMatrixWorld(true);let mx=0;P.scene.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox,sz=b.getSize(new THREE.Vector3());mx=Math.max(mx,sz.x,sz.y,sz.z);}});CAMOK[key]=mx>0?4/mx:0;}
/* ---------- per-country looks: vehicle paint, camo blotches, uniform colour and national flag ---------- */
const FLOOK={
  US:{veh:'#c4af88',ca:'#8c7250',cb:'#544d38',uni:'#9c9272',pat:1}, TR:{veh:'#6c7048',ca:'#8e7a4e',cb:'#383b27',uni:'#72724e',pat:1},
  IL:{veh:'#9c9988',ca:'#7e7b6e',cb:'#646156',uni:'#747858',pat:3}, EU:{veh:'#55603f',ca:'#4b3d2a',cb:'#1e201b',uni:'#5c6447',pat:4},
  FR:{veh:'#656c48',ca:'#7c6344',cb:'#2b2e22',uni:'#6d7250',pat:0}, DE:{veh:'#4e5a3b',ca:'#4b3c29',cb:'#1d201a',uni:'#59653f',pat:4},
  UA:{veh:'#6c7848',ca:'#a49458',cb:'#3a402e',uni:'#6e784e',pat:1}, RU:{veh:'#56663c',ca:'#2e3426',cb:'#8a9060',uni:'#5e6b48',pat:0},
  IR:{veh:'#baa678',ca:'#8e7a52',cb:'#5e563e',uni:'#7a824e',pat:0}, SA:{veh:'#d4be92',ca:'#b8a074',cb:'#8e7854',uni:'#c2ae82',pat:3},
  AE:{veh:'#c9b48a',ca:'#a28b62',cb:'#7d6a48',uni:'#b8a47c',pat:0}, PK:{veh:'#787a50',ca:'#9e8e62',cb:'#42422c',uni:'#86805a',pat:0},
  IN:{veh:'#767b4b',ca:'#56442c',cb:'#b2a26c',uni:'#767b50',pat:4}, CN:{veh:'#5e7248',ca:'#3f5134',cb:'#8a986e',uni:'#5a7048',pat:1},
  KP:{veh:'#5a603c',ca:'#43442c',cb:'#303224',uni:'#6e6a46',pat:3}, KR:{veh:'#505c3c',ca:'#443828',cb:'#2a2c22',uni:'#5a6a50',pat:1},
  JP:{veh:'#556242',ca:'#3a442d',cb:'#2a2d22',uni:'#59603f',pat:0},
  GB:{veh:'#73724d',ca:'#8d7c54',cb:'#3d442e',uni:'#7b7552',pat:0}, AU:{veh:'#a89466',ca:'#7c8456',cb:'#5c4e32',uni:'#a4966a',pat:0}, CA:{veh:'#4f5a3a',ca:'#2f3a26',cb:'#8a7e5a',uni:'#56603f',pat:1},
  EG:{veh:'#c4ab7c',ca:'#9d8458',cb:'#7a6440',uni:'#ae976d',pat:6}, IQ:{veh:'#b9a57a',ca:'#8e7a52',cb:'#5f5a3a',uni:'#9c8f66',pat:3}, SY:{veh:'#8e8a62',ca:'#6a5e3c',cb:'#3f4630',uni:'#7c7a54',pat:0}, CU:{veh:'#59603f',ca:'#3e3a28',cb:'#7d7a55',uni:'#5f6345',pat:3},
  RS:{veh:'#9a8262',ca:'#6a5640',cb:'#463c30',uni:'#5c6642',pat:2}, DW:{veh:'#cfa86e',ca:'#a48050',cb:'#745c3c',uni:'#ba9c6e',pat:2},
  RV:{veh:'#5f5b4e',ca:'#433f36',cb:'#2e2c26',uni:'#444838',pat:0}, OB:{veh:'#6c6e58',ca:'#4d4e3e',cb:'#2f3126',uni:'#5c6048',pat:2},
  IM:{veh:'#6a6a58',ca:'#4d4b3f',cb:'#8a8672',uni:'#6c6b57'}};
// Each nation's own camouflage (pattern 0 blotch, 1 digital, 2 tiger stripe, 3 plain paint, 4 flecktarn dots,
// 5 splinter, 6 chocolate-chip) at its own scale with a third colour, and its own building trim and wall finish
// (wall 1 glazed-tile band, 2 concrete panels, 3 painted stripe, 4 stone courses, 5 slogan band).
const CAMOX={US:{p:1,s:1.15,c:'#dfd2ae',t:'#3e5a8a',w:3},TR:{p:1,s:.95,c:'#7a7450',t:'#d0142c',w:4},IL:{p:3,s:1,c:'#a4a090',t:'#1f5fbf',w:4},EU:{p:4,s:1,c:'#2b3a22',t:'#2c4fa0',w:3},FR:{p:0,s:1.05,c:'#4f5438',t:'#325cb8',w:3},DE:{p:4,s:1.1,c:'#2a3820',t:'#c89a2c',w:3},
  UA:{p:1,s:1.45,c:'#8a8c5a',t:'#e6be12',w:3},RU:{p:0,s:.8,c:'#7a825c',t:'#b82424',w:2},IR:{p:0,s:1.15,c:'#cfc096',t:'#1a9696',w:1},SA:{p:3,s:1,c:'#eae0be',t:'#127842',w:4},
  AE:{p:3,s:1,c:'#cbb991',t:'#00843d',w:4},PK:{p:0,s:1.0,c:'#667444',t:'#107834',w:4},IN:{p:4,s:1,c:'#8c8256',t:'#ea8218',w:4},CN:{p:1,s:1.7,c:'#4a5e3c',t:'#d01828',w:2},
  KP:{p:3,s:1,c:'#58603c',t:'#cc1628',w:5},KR:{p:1,s:1.1,c:'#3c4530',t:'#1f3f9a',w:2},JP:{p:0,s:1.2,c:'#6e7858',t:'#c8202c',w:2},GB:{p:0,s:1,c:'#8a7a52',t:'#c8102e',w:3},AU:{p:0,s:1.1,c:'#b8a478',t:'#00843d',w:3},CA:{p:1,s:1,c:'#4f5a3a',t:'#d52b1e',w:3},EG:{p:6,s:1.1,c:'#ddd0aa',t:'#b8862b',w:4},IQ:{p:6,s:1.05,c:'#d6c79c',t:'#2f6b3a',w:4},SY:{p:0,s:1,c:'#b9aa80',t:'#a8352f',w:3},CU:{p:0,s:1.5,c:'#4a5a34',t:'#1e4fa0',w:3},
  RS:{p:2,s:1,c:'#3a342c',t:'#d4aa28',w:1},DW:{p:2,s:.85,c:'#88643c',t:'#b84c28',w:1},RV:{p:0,s:1.1,c:'#7e7866',t:'#1d7a42',w:1},OB:{p:2,s:1.0,c:'#3f4434',t:'#209e4c',w:1},IM:{p:3,s:1,c:'#6a6a58',t:'#888',w:0}};
/* Each air force's real paint (Abdullah: realistic, never bright): b = base, p = pattern (0 blotch camo, 1 digital,
   3 plain), a/m/c = the camo colours; h = the helicopter scheme. Grey jets for the western/Gulf/Asian air forces,
   blue-grey splinter on Russian Sukhois, pixel grey-blue on Ukrainian ones, desert three-tone for Iran, the militias
   and Israel, olive for North Korea and Cuba. */
const AIRX={US:{b:'#7f878d',p:3,h:{b:'#3e4335',p:3}},RU:{b:'#8f9ead',p:0,a:'#6c7f92',m:'#a9b6c2',c:'#5c6e80',s:1,h:{b:'#59603f',p:0,a:'#6b5c42',m:'#454a33',c:'#59603f'}},
  UA:{b:'#8a949e',p:1,a:'#5f6b77',m:'#a8b1b9',c:'#717c86',s:1.2,h:{b:'#5b6141',p:0,a:'#6a5c40',m:'#44492f',c:'#5b6141'}},
  IR:{b:'#b29d74',p:0,a:'#8a6d48',m:'#6e6b4e',c:'#c7b48c',s:1,h:{b:'#a99470',p:0,a:'#7d6644',m:'#646349',c:'#b9a47c'}},
  RS:{b:'#a8936c',p:0,a:'#7a6343',m:'#5e5d44',c:'#bba57e',s:1,h:{b:'#6b6a4c',p:0,a:'#5a4a34',m:'#4a4b36',c:'#7b7656'}},
  DW:{b:'#b49d72',p:0,a:'#8d7148',m:'#6c6648',c:'#c8b388',s:1.1,h:{b:'#a08b66',p:0,a:'#7a6444',m:'#5f5d44',c:'#b39e78'}},
  RV:{b:'#968a6c',p:0,a:'#6d6046',m:'#55513d',c:'#b0a282',s:1,h:{b:'#5d5846',p:0,a:'#464234',m:'#37342a',c:'#706a56'}},
  OB:{b:'#8d8a74',p:0,a:'#625f4d',m:'#4d4c3e',c:'#a6a28a',s:1,h:{b:'#545642',p:3}},
  IL:{b:'#a99a7b',p:0,a:'#7e6a4c',m:'#6b6d52',c:'#bba985',s:1,h:{b:'#5f6050',p:3}},
  KP:{b:'#596040',p:3,h:{b:'#4f5639',p:3}},CU:{b:'#666a4c',p:0,a:'#5a4c36',m:'#454a33',c:'#787a5a',s:1,h:{b:'#565c3e',p:3}},
  CN:{b:'#7c8a97',p:3,h:{b:'#59624a',p:3}},IN:{b:'#7d848b',p:3,h:{b:'#575d47',p:3}},PK:{b:'#8f969c',p:3,h:{b:'#5b6045',p:3}},
  TR:{b:'#858b90',p:3,h:{b:'#575d47',p:3}},EU:{b:'#80878b',p:3,h:{b:'#4b5143',p:3}},FR:{b:'#7d868f',p:3,h:{b:'#4a5244',p:3}},DE:{b:'#757d84',p:3,h:{b:'#454b3e',p:3}},
  JP:{b:'#6c7c92',p:3,h:{b:'#4b5642',p:3}},KR:{b:'#7f8892',p:3,h:{b:'#4f5541',p:3}},
  SA:{b:'#8b9194',p:3,h:{b:'#b8a37e',p:3}},AE:{b:'#b7a17a',p:0,a:'#8f7a57',m:'#a08a64',c:'#c6b38f',s:1.1,h:{b:'#b8a37e',p:3}},GB:{b:'#7d8388',p:3,h:{b:'#4f5541',p:3}},AU:{b:'#868c90',p:3,h:{b:'#4f5541',p:3}},CA:{b:'#7f858a',p:3,h:{b:'#4b5143',p:3}},EG:{b:'#8d9396',p:3,h:{b:'#b09a74',p:3}},IQ:{b:'#9a9a8c',p:3,h:{b:'#b4a27a',p:3}},SY:{b:'#8f8c80',p:3,h:{b:'#a89874',p:3}}};
const AIRKEY=/^(jet|heli)$|^m_(su35|f15|f16|f18|j10|mig29|rafale|typhoon|ah1|apache|ka52|mi24|mi28|mi8|uh60)$/,HELIKEY=/^heli$|^m_(ah1|apache|ka52|mi24|mi28|mi8|uh60)$/;
function airScheme(key,team){if(!team||!team.fac||!AIRKEY.test(key))return null;const X=AIRX[team.fac];if(!X)return null;return HELIKEY.test(key)?X.h:X;}
function airCamoFreq(key){const P=MODELS.proto[key];if(!P)return 0;if(P._acf!=null)return P._acf;P.scene.updateMatrixWorld(true);let mx=0;P.scene.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();const sz=o.geometry.boundingBox.getSize(new THREE.Vector3());mx=Math.max(mx,sz.x,sz.y,sz.z);}});return P._acf=mx>0?3.2/mx:0;}
const FLAGTEX={},FLAG_W=300,FLAG_H=180;
let FLAG_CLOTH=null;
// Shared 300x180 procedural woven-fabric + billowing cloth-fold lighting overlay (generated once, stamped onto every flag).
function flagClothOverlay(){
  if(FLAG_CLOTH)return FLAG_CLOTH;
  const W=FLAG_W,H=FLAG_H;
  const cSh=document.createElement('canvas');cSh.width=W;cSh.height=H;
  const cHi=document.createElement('canvas');cHi.width=W;cHi.height=H;
  const xS=cSh.getContext('2d'),xH=cHi.getContext('2d');
  const iS=xS.createImageData(W,H),iH=xH.createImageData(W,H),dS=iS.data,dH=iH.data;
  const lx=-.62,ly=-.42,lz=.66;
  for(let y=0;y<H;y++){
    const v=y/H;
    for(let x=0;x<W;x++){
      const u=x/W,idx=(y*W+x)*4;
      const env=.22+.78*Math.pow(u,.65);
      const p1=u*13.8-v*2.3+.35,p2=u*24.5+v*3.2-.9,p3=u*7.2-v*4.6+1.1;
      const dzu=env*(.58*13.8*Math.cos(p1)+.27*24.5*Math.cos(p2)-.15*7.2*Math.sin(p3));
      const dzv=env*(-.58*2.3*Math.cos(p1)+.27*3.2*Math.cos(p2)+.15*4.6*Math.sin(p3));
      const nx=-dzu*.044,ny=-dzv*.044,nz=1,inv=1/Math.hypot(nx,ny,nz);
      let dl=(nx*lx+ny*ly+nz*lz)*inv-lz;
      // fine twill cotton/polyester weave + subtle deterministic fiber grain
      const h=((x*374761393+y*668265263)^((x*374761393+y*668265263)>>13))&255;
      const weave=(((x+y)&3)===0?.024:0)+((x&1)?.012:-.012)+((y&1)?.012:-.012)+(h/255-.5)*.022;
      dl+=weave;
      // hoist sleeve crease on the left edge + subtle hem border vignette
      let sh=dl<0?Math.min(.27,-dl*.72):0;
      let hi=dl>0?Math.min(.16,dl*.48):0;
      if(u<.045)sh=Math.min(.34,sh+(1-u/.045)*.14);
      if(x<2||x>=W-2||y<2||y>=H-2)sh=Math.min(.38,sh+.16);
      else if((y===4||y===H-5)&&((x&3)<2))hi=Math.min(.22,hi+.06);
      dS[idx]=12;dS[idx+1]=16;dS[idx+2]=24;dS[idx+3]=(sh*255)|0;
      dH[idx]=255;dH[idx+1]=252;dH[idx+2]=244;dH[idx+3]=(hi*255)|0;
    }
  }
  xS.putImageData(iS,0,0);xH.putImageData(iH,0,0);
  return FLAG_CLOTH={sh:cSh,hi:cHi};
}
function applyFlagFabric(x,W,H){
  const C=flagClothOverlay();
  x.save();
  x.globalCompositeOperation='source-over';
  x.drawImage(C.sh,0,0,W,H);
  x.globalCompositeOperation='screen';
  x.drawImage(C.hi,0,0,W,H);
  x.globalCompositeOperation='source-over';
  x.strokeStyle='rgba(0,0,0,.22)';x.lineWidth=1.5;x.strokeRect(.75,.75,W-1.5,H-1.5);
  x.restore();
}
function emGold(x,y0,y1){const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'#fff0b8');g.addColorStop(.35,'#e2b955');g.addColorStop(.55,'#a87a22');g.addColorStop(.8,'#e6c46a');g.addColorStop(1,'#8a6218');return g;}
function emLaurel(x,cx,cy,r,side,col){x.save();x.translate(cx,cy);for(let i=0;i<7;i++){const a=(side<0?Math.PI*.62:Math.PI*.38)+side*(-.14-i*.17),px=Math.cos(a)*r,py=Math.sin(a)*r;
  x.save();x.translate(px,py);x.rotate(a+(side<0?-1.15:1.15)+Math.PI/2);x.fillStyle=col;x.beginPath();x.ellipse(0,0,1.7,4.2,0,0,7);x.fill();x.restore();}
  x.strokeStyle=col;x.lineWidth=.9;x.beginPath();x.arc(0,0,r,side<0?Math.PI*.62-.1:Math.PI*.38+.1,side<0?Math.PI*.62+1.25:Math.PI*.38-1.25,side>0);x.stroke();x.restore();}
function emText(x,t,cx,cy,px,col,sh,mw){x.save();x.font='700 '+px+'px "Noto Naskh Arabic","Amiri","Traditional Arabic","Geeza Pro","FreeSerif","DejaVu Sans",serif';x.textAlign='center';x.textBaseline='middle';x.direction='rtl';
  if(sh!==false){x.fillStyle=typeof sh==='string'?sh:'rgba(0,0,0,.35)';if(mw)x.fillText(t,cx+.8,cy+.9,mw);else x.fillText(t,cx+.8,cy+.9);}
  x.fillStyle=col;if(mw)x.fillText(t,cx,cy,mw);else x.fillText(t,cx,cy);x.restore();}
function emCloth(x,W,H,base,seed){x.fillStyle=base;x.fillRect(0,0,W,H);
  for(let i=0;i<7;i++){const fx=i*W/6+((seed*37+i*53)%9)-4,g=x.createLinearGradient(fx-10,0,fx+10,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,i%2?'rgba(255,255,255,.08)':'rgba(40,25,0,.09)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(fx-10,0,20,H);}}
// Crisp rifle silhouette helper (local origin at receiver center, barrel pointing right +x, stock left -x)
function flagRifle(x,col){
  x.fillStyle=col;
  x.beginPath();
  // buttstock -> receiver -> handguard -> barrel -> muzzle -> front sight -> gas block -> curved magazine -> pistol grip
  x.moveTo(-34,-2.5);x.lineTo(-14,-4.5);x.lineTo(14,-4.5);x.lineTo(16,-7);x.lineTo(31,-7);x.lineTo(33,-4.5);
  x.lineTo(44,-4.5);x.lineTo(44,-9);x.lineTo(46.5,-9);x.lineTo(46.5,-4.5);x.lineTo(52,-4.5);x.lineTo(52,-1.5);
  x.lineTo(31,-1.5);x.lineTo(29,1);x.lineTo(14,1.5);
  // curved banana magazine
  x.lineTo(11,3);x.quadraticCurveTo(15,12,18,19);x.lineTo(11.5,20.5);x.quadraticCurveTo(8,12,4,3);
  // trigger guard + pistol grip + stock lower edge
  x.lineTo(-4,3);x.lineTo(-8,12);x.lineTo(-14,11.5);x.lineTo(-11,2.5);x.lineTo(-34,6.5);x.closePath();x.fill();
}
// RS: Hezbollah flag — vivid yellow field, authentic green Kufic "حزب الله" emblem with center-rising arm & fist gripping an up-left assault rifle, upper-right globe, open Quran & 7-leafed branch, top & bottom inscriptions
function drawHezbollah(x,W,H){
  const Y='#f6cf00',G='#007a33';
  x.fillStyle=Y;x.fillRect(0,0,W,H);
  emText(x,'فإن حزب الله هم الغالبون',W*.5,16,17,G,false,W-34);
  emText(x,'المقاومة الإسلامية في لبنان',W*.5,H-16,17,G,false,W-34);
  x.save();x.fillStyle=G;x.strokeStyle=G;x.lineJoin='round';x.lineCap='round';

  // --- RIGHT HALF: stylized geometric Kufic "حزب" (Hizb) ---
  // Flowing horizontal baseline & letterforms on the right (x=154..228, y=104..136)
  // ح (Ha) on far right: angled triangular hood sweeping down into baseline
  x.beginPath();
  x.moveTo(226,114);x.lineTo(207,103);x.lineTo(195,111);x.lineTo(202,116);x.lineTo(209,111);x.lineTo(216,116);
  x.lineTo(190,116);x.lineTo(190,126);x.lineTo(226,126);x.closePath();x.fill();
  // ز (Zay): curving downward tail + diamond dot above
  x.beginPath();
  x.moveTo(193,116);x.lineTo(185,116);x.quadraticCurveTo(184,131,172,137);x.lineTo(176,143);x.quadraticCurveTo(193,136,194,121);x.closePath();x.fill();
  x.save();x.translate(188,106);x.rotate(Math.PI/4);x.fillRect(-3.6,-3.6,7.2,7.2);x.restore();
  // ب (Ba): crisp geometric trough + diamond dot below
  x.beginPath();
  x.moveTo(173,110);x.lineTo(165,110);x.lineTo(165,120);x.lineTo(149,120);x.lineTo(149,110);x.lineTo(141,110);
  x.lineTo(141,128);x.lineTo(173,128);x.closePath();x.fill();
  x.save();x.translate(157,137);x.rotate(Math.PI/4);x.fillRect(-3.6,-3.6,7.2,7.2);x.restore();

  // --- LEFT HALF: stylized geometric Kufic "الله" (Allah) ---
  // Bold shared curved baseline connecting ل ل هـ on the left (x=72..126)
  x.fillRect(74,120,54,9.5);
  // هـ (final Ha) stylized square-arch loop on far left (x=74..92)
  x.beginPath();x.moveTo(74,129.5);x.lineTo(74,99);x.lineTo(93,99);x.lineTo(93,129.5);x.lineTo(85,129.5);x.lineTo(85,107);x.lineTo(82,107);x.lineTo(82,129.5);x.closePath();x.fill();
  // two upright Lam stems (ل ل) rising cleanly at x=101 and x=116
  x.fillRect(100,84,9,45);
  x.fillRect(116,80,9,49);
  // stylized shaddah/arch accent above ل ل
  x.beginPath();x.moveTo(100,76);x.quadraticCurveTo(106,71,112,76);x.quadraticCurveTo(118,71,125,76);x.lineWidth=3.2;x.stroke();

  // --- CENTER-RISING ALIF -> RAISED ARM & CLENCHED FIST ---
  // The Alif (ا) of "الله" rises vertically at center-right of Allah (x=131..141) into a muscular forearm & clenched fist
  x.beginPath();
  x.moveTo(131,129);x.lineTo(131,70);x.quadraticCurveTo(131,63,138,61);x.lineTo(144,65);x.lineTo(142,129);x.closePath();x.fill();
  // clenched fist gripping the rifle receiver/handguard
  x.beginPath();x.arc(136,60,8.5,0,7);x.fill();

  // --- ICONIC ASSAULT RIFLE ANGLED UP-LEFT (barrel upper-left, buttstock center-right) ---
  x.save();
  x.translate(128,58);
  x.scale(-1,1);       // mirror so barrel points LEFT
  x.rotate(-.34);      // tilt barrel UP-LEFT cleanly below top text
  x.scale(1.15,1.15);
  flagRifle(x,G);
  x.restore();

  // --- UPPER-RIGHT: GLOBE, OPEN QURAN & 7-LEAFED BRANCH ---
  const gx=196,gy=61,gr=15.5;
  x.lineWidth=2.4;x.beginPath();x.arc(gx,gy,gr,0,7);x.stroke();
  x.lineWidth=1.35;
  x.beginPath();x.ellipse(gx,gy,gr*.46,gr,0,0,7);x.stroke();
  x.beginPath();x.moveTo(gx-gr,gy);x.lineTo(gx+gr,gy);x.moveTo(gx-gr*.84,gy-gr*.5);x.lineTo(gx+gr*.84,gy-gr*.5);x.moveTo(gx-gr*.84,gy+gr*.5);x.lineTo(gx+gr*.84,gy+gr*.5);x.stroke();
  // open Quran resting beneath the globe
  x.beginPath();x.moveTo(176,84);x.quadraticCurveTo(188,78,196,84);x.quadraticCurveTo(204,78,216,84);x.lineTo(213,91);x.quadraticCurveTo(204,86,196,91);x.quadraticCurveTo(188,86,179,91);x.closePath();x.fill();
  // sweeping 7-leafed branch cradling the right arc of the globe
  x.lineWidth=2.3;x.beginPath();x.arc(gx-2,gy+4,24,-.82,1.15);x.stroke();
  for(let i=0;i<7;i++){
    const a=-.72+i*.28,px=(gx-2)+Math.cos(a)*24,py=(gy+4)+Math.sin(a)*24;
    x.save();x.translate(px,py);x.rotate(a+1.05);x.beginPath();x.ellipse(0,0,2.7,6.6,0,0,7);x.fill();x.restore();
  }
  x.restore();
}
// DW: Ansarallah banner — iconic crisp white field with bold green frame border and dense heavy 5-tier green/crimson/crimson/crimson/green Arabic banner typography
function drawAnsarallah(x,W,H){
  const G='#007a33',R='#cc0e18';
  x.fillStyle='#fbfbf5';x.fillRect(0,0,W,H);
  // iconic bold green rectangular border around all four sides
  x.strokeStyle=G;x.lineWidth=9;x.strokeRect(4.5,4.5,W-9,H-9);
  const heavy=(t,cy,px,col,stW)=>{
    x.save();
    x.font='900 '+px+'px "Noto Naskh Arabic","Amiri","Traditional Arabic","Geeza Pro","FreeSerif","DejaVu Sans",serif';
    x.textAlign='center';x.textBaseline='middle';x.direction='rtl';
    x.lineJoin='round';x.strokeStyle=col;x.lineWidth=stW;x.strokeText(t,W*.5,cy,W-40);
    x.fillStyle=col;x.fillText(t,W*.5,cy,W-40);
    x.restore();
  };
  // dense 5-line green / crimson / crimson / crimson / green calligraphic stack filling the banner
  heavy('الله أكبر',28,28,G,1.3);
  heavy('أنصار الله',60,31,R,1.6);
  heavy('ثورة اليمن',91,28,R,1.5);
  heavy('المقاومة اليمانية',121,25,R,1.3);
  heavy('النصر للإسلام',151,27,G,1.3);
}
// RV: Kata'ib Hezbollah flag — yellow field, dark green lower banner, central green wreath + map of Iraq + raised rifle emblem
function drawKataib(x,W,H){
  const Y='#f4cb00',G='#00732f',GD='#005c25';
  x.fillStyle=Y;x.fillRect(0,0,W,H);
  // lower dark green banner band with crisp yellow Arabic title (distinct from RS at all sizes)
  x.fillStyle=GD;x.fillRect(0,H-38,W,38);
  x.fillStyle='#fff6cc';x.fillRect(0,H-39.5,W,1.8);
  emText(x,'كتائب حزب الله',W*.5,H-18,21,Y,false,W-36);
  emText(x,'فإن حزب الله هم الغالبون',W*.5,18,16,G,false,W-36);
  // central wreath + double ring
  const cx=W*.5,cy=83,r=44;
  x.save();
  x.translate(cx,cy);
  for(const sd of [-1,1]){
    x.strokeStyle=G;x.lineWidth=2.6;x.beginPath();x.arc(0,2,r+8,sd<0?Math.PI*.64:Math.PI*.36,sd<0?Math.PI*1.38:-Math.PI*.38,sd>0);x.stroke();
    for(let i=0;i<7;i++){const a=(sd<0?Math.PI*.68:Math.PI*.32)+sd*(-.12-i*.18),px=Math.cos(a)*(r+8),py=2+Math.sin(a)*(r+8);
      x.save();x.translate(px,py);x.rotate(a+(sd<0?-1.15:1.15)+Math.PI/2);x.fillStyle=G;x.beginPath();x.ellipse(0,0,3.2,8.5,0,0,7);x.fill();x.restore();}
  }
  x.strokeStyle=G;x.lineWidth=3.6;x.beginPath();x.arc(0,0,r,0,7);x.stroke();
  x.lineWidth=1.4;x.beginPath();x.arc(0,0,r-5,0,7);x.stroke();
  // map of Iraq silhouette inside the roundel
  x.fillStyle=G;x.beginPath();
  x.moveTo(-12,-28);x.lineTo(4,-31);x.lineTo(15,-22);x.lineTo(13,-10);x.lineTo(22,2);x.lineTo(28,16);x.lineTo(22,27);
  x.lineTo(10,25);x.lineTo(-4,15);x.lineTo(-27,7);x.lineTo(-29,-2);x.lineTo(-16,-14);x.closePath();x.fill();
  // subtle yellow highlight outline + raised rifle crossing diagonally upward
  x.strokeStyle=Y;x.lineWidth=2.2;
  x.save();x.translate(4,-4);x.rotate(-.78);x.scale(.92,.92);
  x.beginPath();x.moveTo(-34,-2.5);x.lineTo(-14,-4.5);x.lineTo(52,-4.5);x.lineTo(52,-1.5);x.lineTo(14,1.5);x.lineTo(18,19);x.lineTo(11.5,20.5);x.lineTo(4,3);x.lineTo(-34,6.5);x.closePath();x.stroke();
  flagRifle(x,GD);x.restore();
  // small crescent accent under Iraq map
  x.fillStyle=GD;x.beginPath();x.arc(0,31,7,0,7);x.fill();
  x.fillStyle=Y;x.beginPath();x.arc(0,28.5,5.6,0,7);x.fill();
  x.restore();
}
// OB: Hamas flag — deep Islamic green field with crisp white Arabic Shahada calligraphy cleanly framed
function drawHamas(x,W,H){
  x.fillStyle='#007a3d';x.fillRect(0,0,W,H);
  // subtle decorative inner trim for clean UI definition
  x.strokeStyle='rgba(255,255,255,.22)';x.lineWidth=1.5;x.strokeRect(11,11,W-22,H-22);
  // bold white Shahada calligraphy centered with generous margins so it never clips
  emText(x,'لا إله إلا الله محمد رسول الله',W*.5,H*.5,27,'#ffffff','rgba(0,38,18,.45)',W-46);
}
function drawEmblem(x,fac){if(fac==='RS')drawHezbollah(x,FLAG_W,FLAG_H);else if(fac==='DW')drawAnsarallah(x,FLAG_W,FLAG_H);else if(fac==='RV')drawKataib(x,FLAG_W,FLAG_H);else if(fac==='OB')drawHamas(x,FLAG_W,FLAG_H);}
function emblemCanvas(fac,size){const c=document.createElement('canvas');const w=Math.round(size*2),h=Math.round(size*1.2);c.width=w;c.height=h;const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';const t=flagTex(fac);if(t&&t.image)x.drawImage(t.image,0,0,w,h);return c;}
function flagTex(fac){if(FLAGTEX[fac])return FLAGTEX[fac];const W=FLAG_W,H=FLAG_H,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const rect=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h);};
  const hs=(cols)=>cols.forEach((col,i)=>rect(col,0,i*H/cols.length,W,H/cols.length+1));
  const vs=(cols)=>cols.forEach((col,i)=>rect(col,i*W/cols.length,0,W/cols.length+1,H));
  const star=(cx,cy,r,col,n=5,rot=0)=>{x.fillStyle=col;x.beginPath();for(let i=0;i<n*2;i++){const a=-Math.PI/2+rot+i*Math.PI/n,rr=i%2?r*.382:r;x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);}x.closePath();x.fill();};
  const circ=(cx,cy,r,col)=>{x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();};
  const crescent=(cx,cy,r,col,bg,off,ang=0)=>{x.save();x.translate(cx,cy);x.rotate(ang);circ(0,0,r,col);circ(r*off,0,r*.8,bg);x.restore();};
  const unionJack=(uw,uh)=>{
    rect('#012169',0,0,uw,uh);
    const diag=Math.hypot(uw,uh),thW=uh*.2,thR=uh*.068;
    // white St Andrew's saltire
    x.save();x.beginPath();x.rect(0,0,uw,uh);x.clip();
    x.strokeStyle='#ffffff';x.lineWidth=thW;x.beginPath();x.moveTo(0,0);x.lineTo(uw,uh);x.moveTo(uw,0);x.lineTo(0,uh);x.stroke();
    // counterchanged crimson St Patrick's saltire (pinwheeled per quadrant)
    const ang=Math.atan2(uh,uw),ox=Math.sin(ang)*thR*.5,oy=Math.cos(ang)*thR*.5;
    x.strokeStyle='#c8102e';x.lineWidth=thR;
    // top-left -> center (shifted below diagonal), center -> bottom-right (shifted above)
    x.beginPath();x.moveTo(-ox,oy);x.lineTo(uw/2-ox,uh/2+oy);x.moveTo(uw/2+ox,uh/2-oy);x.lineTo(uw+ox,uh-oy);
    // top-right -> center (shifted above), center -> bottom-left (shifted below)
    x.moveTo(uw-ox,-oy);x.lineTo(uw/2-ox,uh/2-oy);x.moveTo(uw/2+ox,uh/2+oy);x.lineTo(ox,uh+oy);x.stroke();
    // white-fimbriated red St George's cross
    rect('#ffffff',uw/2-uh*.166,0,uh*.332,uh);rect('#ffffff',0,uh/2-uh*.166,uw,uh*.332);
    rect('#c8102e',uw/2-uh*.1,0,uh*.2,uh);rect('#c8102e',0,uh/2-uh*.1,uw,uh*.2);
    x.restore();
  };
  switch(fac){
    case 'US':{
      for(let i=0;i<13;i++)rect(i%2?'#ffffff':'#b22234',0,i*H/13,W,H/13+1);
      const cw=W*.4,ch=H*7/13;rect('#3c3b6e',0,0,cw,ch);
      for(let row=0;row<9;row++){
        const six=row%2===0,cnt=six?6:5;
        const y0=ch*(row+1)/10;
        for(let q=0;q<cnt;q++){const x0=cw*(six?(q*2+1):(q*2+2))/12;star(x0,y0,4.2,'#ffffff');}
      }break;}
    case 'TR':{
      rect('#e30a17',0,0,W,H);
      crescent(108,90,45,'#ffffff','#e30a17',.25,0);
      star(170,90,21,'#ffffff',5,-Math.PI/10);break;}
    case 'IL':{
      rect('#ffffff',0,0,W,H);rect('#0038b8',0,18,W,26);rect('#0038b8',0,H-44,W,26);
      x.strokeStyle='#0038b8';x.lineWidth=6.2;x.lineJoin='miter';
      const r=34;
      for(const f of [1,-1]){x.beginPath();x.moveTo(W/2,H/2-r*f);x.lineTo(W/2+r*.866,H/2+r*.5*f);x.lineTo(W/2-r*.866,H/2+r*.5*f);x.closePath();x.stroke();}break;}
    case 'FR':vs(['#002654','#ffffff','#ce1126']);break;
    case 'DE':hs(['#000000','#dd0000','#ffce00']);break;
    case 'EU':{rect('#003399',0,0,W,H);for(let i=0;i<12;i++){const a=i/12*6.2832;star(W/2+Math.cos(a)*56,H/2+Math.sin(a)*56,10.5,'#ffcc00');}break;}
    case 'UA':hs(['#0057b7','#ffd700']);break;
    case 'RU':hs(['#ffffff','#0039a6','#d52b1e']);break;
    case 'IR':{
      hs(['#239f40','#ffffff','#da0000']);
      // 22 authentic white Kufic "Allahu Akbar" (الله أكبر) glyphs (11 along bottom of green, 11 along top of red) per ISIRI-1
      const drawTakbir=(ox,oy,u,barTop)=>{
        x.fillStyle='#ffffff';
        const r=(px,py,pw,ph)=>x.fillRect(ox+px*u,oy+py*u,pw*u,ph*u);
        const by=barTop?0:6,gy=barTop?2:0;
        // framing horizontal bar facing the white stripe
        r(0,by,20,1);
        // upright Kufic "أكبر" (left, x=0..9) + "الله" (right, x=10..19)
        r(0,gy+1,1,4);r(0,gy+4,5,1);r(2,gy+1,1,2);r(4,gy+1,1,4);r(2,gy+1,3,1);
        r(6,gy+1,1,4);r(6,gy+4,3,1);r(8,gy,1,5);
        r(10,gy+1,4,1);r(10,gy+4,4,1);r(10,gy+1,1,4);r(13,gy+1,1,4);
        r(15,gy,1,5);r(17,gy,1,5);r(15,gy+4,3,1);
        r(19,gy,1,5);
      };
      const step=W/11,u=step/23.5;
      for(let i=0;i<11;i++){
        const ox=i*step+(step-20*u)*.5;
        drawTakbir(ox,H/3-8.5*u,u,false);  // bottom of green band (bar faces white stripe below)
        drawTakbir(ox,2*H/3+1.5*u,u,true); // top of red band (bar faces white stripe above)
      }
      // Exact official ISIRI-1 circular-arc construction of the Iranian Coat of Arms (unit radius R=23, y-down)
      x.save();x.translate(W/2,H/2);x.scale(23,23);x.fillStyle='#da0000';
      const arc2=(cx,cy,r,p1,p2,ccw)=>x.arc(cx,cy,r,Math.atan2(p1[1]-cy,p1[0]-cx),Math.atan2(p2[1]-cy,p2[0]-cx),ccw);
      // right half + horizontally mirrored left half
      const F=[.236068,0],rF=.763932,G=[-.179285,.058253],rG=1,Hp=[.421644,-.741050],Hb=[.618339,.661409];
      const A=[-.5,-.162460],rA=1,C=[-.266312,-.031027],rC=.912046,Dp=[.328544,-.722384],Db=[-.548150,.836380];
      const T=[.252075,-.967708],rT=.309995,U=[0,-.787278],M=[.118034,-.688191],L=[.118034,-.100406],N=[.077809,.892905];
      const Q=[.118034,-.993010],rQ=.136408,R=[.118034,-.914243],rR=.144310,S=[0,-.924634],Sp=[0,-.831217];
      for(const s of [1,-1]){
        x.save();x.scale(s,1);
        // 1. Outer crescent (upward-opening tulip petal)
        x.beginPath();arc2(F[0],F[1],rF,Hp,Hb,false);arc2(G[0],G[1],rG,Hb,Hp,true);x.closePath();x.fill();
        // 2. Inner crescent (sweeping down & crossing cleanly across the bottom base)
        x.beginPath();arc2(A[0],A[1],rA,Dp,Db,false);arc2(C[0],C[1],rC,Db,Dp,true);x.closePath();x.fill();
        // 3. Central sword half (tapered tip curving up to U, vertical blade down to N & bottom point (0,1))
        x.beginPath();x.moveTo(U[0],U[1]);x.lineTo(0,1);x.lineTo(N[0],N[1]);x.lineTo(L[0],L[1]);x.lineTo(M[0],M[1]);
        arc2(T[0],T[1],rT,M,U,false);x.closePath();x.fill();
        // 4. Upward-opening W-shaped tashdid (shaddah) at the top
        x.beginPath();arc2(Q[0],Q[1],rQ,S,T,true);arc2(R[0],R[1],rR,T,Sp,false);x.closePath();x.fill();
        x.restore();
      }
      x.restore();break;}
    case 'SA':{
      rect('#006c35',0,0,W,H);
      emText(x,'لا إله إلا الله محمد رسول الله',W*.5,72,26,'#ffffff',false,W-46);
      // authentic white Arab sword below the Shahada (pointing left toward hoist)
      x.fillStyle='#ffffff';
      x.beginPath();x.moveTo(64,124);x.lineTo(82,118.5);x.lineTo(208,118.5);x.lineTo(208,125.5);x.lineTo(80,125.5);x.closePath();x.fill();
      // crossguard + hilt + pommel on right
      x.fillRect(206,111,5.5,22);x.fillRect(211,119.5,20,5);circ(233,122,4.5,'#ffffff');break;}
    case 'AE':{hs(['#00732f','#ffffff','#000000']);rect('#d01020',0,0,W*.25,H);break;}
    case 'PK':{
      rect('#ffffff',0,0,W*.25,H);rect('#01411c',W*.25,0,W*.75,H);
      // tilted white crescent & 5-pointed star pointing to upper-fly corner
      const cx=W*.625,cy=H*.52;
      crescent(cx,cy,44,'#ffffff','#01411c',.28,-.68);
      star(cx+26,cy-22,16.5,'#ffffff',5,-.42);break;}
    case 'IN':{
      hs(['#ff9933','#ffffff','#138808']);
      const cx=W/2,cy=H/2,r=24;
      x.strokeStyle='#000080';x.fillStyle='#000080';x.lineWidth=2.6;
      x.beginPath();x.arc(cx,cy,r,0,7);x.stroke();
      circ(cx,cy,4,'#000080');
      x.lineWidth=1.15;
      for(let i=0;i<24;i++){
        const a=i/24*6.2832;
        x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);x.stroke();
        const a2=a+Math.PI/24;circ(cx+Math.cos(a2)*(r-1.5),cy+Math.sin(a2)*(r-1.5),1.2,'#000080');
      }break;}
    case 'CN':{
      rect('#de2910',0,0,W,H);
      const mx=50,my=48;star(mx,my,28,'#ffde00');
      for(const [sx,sy] of [[100,20],[118,38],[118,64],[100,82]]){
        const ang=Math.atan2(my-sy,mx-sx)+Math.PI/2;star(sx,sy,9.5,'#ffde00',5,ang);
      }break;}
    case 'KP':{
      rect('#024fa2',0,0,W,H);rect('#ffffff',0,30,W,9);rect('#ffffff',0,H-39,W,9);rect('#ed1c27',0,39,W,H-78);
      circ(100,H/2,36,'#ffffff');star(100,H/2,33,'#ed1c27');break;}
    case 'JP':{rect('#ffffff',0,0,W,H);circ(W/2,H/2,54,'#bc002d');break;}
    case 'KR':{
      rect('#ffffff',0,0,W,H);
      const cx=W/2,cy=H/2,R=42,ang=Math.atan2(H,W);
      x.save();x.translate(cx,cy);x.rotate(ang);
      x.fillStyle='#cd2e3a';x.beginPath();x.arc(0,0,R,Math.PI,0);x.fill();
      x.fillStyle='#0047a0';x.beginPath();x.arc(0,0,R,0,Math.PI);x.fill();
      circ(-R/2,0,R/2,'#cd2e3a');circ(R/2,0,R/2,'#0047a0');
      x.restore();
      // 4 authentic trigrams: [sideX, sideY, pattern (1=solid, 0=broken) inner->outer]
      const tris=[[-1,-1,[1,1,1]],[1,-1,[0,1,0]],[-1,1,[1,0,1]],[1,1,[0,0,0]]];
      for(const [sx,sy,bars] of tris){
        const ta=Math.atan2(sy*H,sx*W);
        x.save();x.translate(cx,cy);x.rotate(ta+Math.PI/2);
        for(let b=0;b<3;b++){
          const yy=-(R+18+b*11);
          x.fillStyle='#000000';
          if(bars[b])x.fillRect(-22,yy-3.5,44,7);
          else{x.fillRect(-22,yy-3.5,19.5,7);x.fillRect(2.5,yy-3.5,19.5,7);}
        }
        x.restore();
      }break;}
    case 'GB':unionJack(W,H);break;
    case 'AU':{
      rect('#012169',0,0,W,H);unionJack(W/2,H/2);
      star(W/4,H*.75,21,'#ffffff',7);
      for(const [ax,ay,ar,n] of [[224,36,11,7],[254,74,11,7],[224,142,11,7],[194,84,11,7],[238,100,6.5,5]])star(ax,ay,ar,'#ffffff',n);break;}
    case 'CA':{
      rect('#d52b1e',0,0,W,H);rect('#ffffff',W/4,0,W/2,H);
      x.save();x.translate(W/2,H/2+4);x.fillStyle='#d52b1e';
      // crisp 11-point Canadian Maple Leaf
      x.beginPath();
      x.moveTo(0,-54);x.lineTo(-9,-34);x.lineTo(-20,-38);x.lineTo(-16,-14);x.lineTo(-32,-26);x.lineTo(-36,-16);
      x.lineTo(-50,-18);x.lineTo(-42,-4);x.lineTo(-48,4);x.lineTo(-22,16);x.lineTo(-25,24);x.lineTo(-3,22);
      x.lineTo(-3,46);x.lineTo(3,46);x.lineTo(3,22);x.lineTo(25,24);x.lineTo(22,16);x.lineTo(48,4);
      x.lineTo(42,-4);x.lineTo(50,-18);x.lineTo(36,-16);x.lineTo(32,-26);x.lineTo(16,-14);x.lineTo(20,-38);x.lineTo(9,-34);
      x.closePath();x.fill();x.restore();break;}
    case 'EG':{
      hs(['#ce1126','#ffffff','#000000']);
      // authentic golden Eagle of Saladin centered in the white stripe
      x.save();x.translate(W/2,H/2);
      x.fillStyle='#c09300';x.strokeStyle='#7a5a00';x.lineWidth=1.2;
      // spread wings
      for(const s of [-1,1]){
        x.beginPath();x.moveTo(s*5,-13);x.lineTo(s*20,-17);x.lineTo(s*22,8);x.lineTo(s*15,15);x.lineTo(s*6,10);x.closePath();x.fill();x.stroke();
        // feather lines
        x.beginPath();x.moveTo(s*11,-12);x.lineTo(s*11,10);x.moveTo(s*16,-13);x.lineTo(s*16,12);x.stroke();
      }
      // head (facing hoist -left), neck, tail & scroll pedestal
      x.beginPath();x.arc(0,-17,5.5,0,7);x.fill();x.stroke();
      x.beginPath();x.moveTo(-5,-18);x.lineTo(-10,-16);x.lineTo(-5,-14);x.closePath();x.fill();
      x.beginPath();x.moveTo(-7,12);x.lineTo(7,12);x.lineTo(10,20);x.lineTo(-10,20);x.closePath();x.fill();x.stroke();
      x.fillRect(-15,20,30,4.5);x.strokeRect(-15,20,30,4.5);
      // chest shield (gold/white/gold vertical bands)
      x.fillStyle='#c09300';x.fillRect(-7,-11,14,22);
      x.fillStyle='#ffffff';x.fillRect(-2.6,-10,5.2,20);
      x.strokeRect(-7,-11,14,22);
      x.restore();break;}
    case 'IQ':{hs(['#ce1126','#ffffff','#000000']);emText(x,'الله أكبر',W/2,H/2+2,32,'#007a3d',false);break;}
    case 'SY':{hs(['#007a3d','#ffffff','#000000']);for(const sx of [106,150,194])star(sx,H/2,13,'#ce1126');break;}
    case 'CU':{for(let i=0;i<5;i++)rect(i%2?'#ffffff':'#002a8f',0,i*H/5,W,H/5+1);x.fillStyle='#cf142b';x.beginPath();x.moveTo(0,0);x.lineTo(135,H/2);x.lineTo(0,H);x.closePath();x.fill();star(44,H/2,24,'#ffffff');break;}
    case 'RS':drawHezbollah(x,W,H);break;
    case 'DW':drawAnsarallah(x,W,H);break;
    case 'RV':drawKataib(x,W,H);break;
    case 'OB':drawHamas(x,W,H);break;
    case 'IM':{rect('#4d5a3a',0,0,W,H);x.fillStyle='#e8e6dc';x.beginPath();x.moveTo(75,135);x.lineTo(137,50);x.lineTo(165,90);x.lineTo(190,65);x.lineTo(230,135);x.closePath();x.fill();break;}
    default:if(NATX_FLAG[fac]){x.save();x.scale(W/120,H/72);
      const r2=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(a,b,w,h);},h2=cs=>cs.forEach((col,i)=>r2(col,0,i*72/cs.length,120,72/cs.length+1)),v2=cs=>cs.forEach((col,i)=>r2(col,i*120/cs.length,0,120/cs.length+1,72));
      const s2=(cx,cy,r,col,n=5)=>star(cx,cy,r,col,n),c2=(cx,cy,r,col)=>circ(cx,cy,r,col),cr2=(cx,cy,r,col,bg,off)=>crescent(cx,cy,r,col,bg,off);
      NATX_FLAG[fac]({x,rect:r2,hs:h2,vs:v2,star:s2,circ:c2,crescent:cr2,W:120,H:72});x.restore();}else rect('#888',0,0,W,H);}
  applyFlagFabric(x,W,H);
  const t=texCrisp(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;return FLAGTEX[fac]=t;}
// A soft sky/ground environment for reflections on painted metal (vehicles, aircraft, ships) and glass/steel on
// buildings, so they pick up a sheen and catch the light instead of looking flat.
const ENVT_C=new Map();let ENVT=null;function envTex(k){if(window.NOENV)return null;const th=(typeof G!=='undefined'&&G&&G.map&&G.map.theme)||'desert',wi=(typeof WXI!=='undefined'?WXI:0);const key=k||(th+'|'+wi);if(ENVT_C.has(key))return ENVT=ENVT_C.get(key);if(typeof R3==='undefined'||!R3||!THREE.PMREMGenerator)return ENVT;let t=null;try{
  const pts=String(key).split('|'),bm=pts[0]||th,i=+pts[1]|0,off=(typeof SUNOFF!=='undefined'&&SUNOFF)?SUNOFF:[-820,960,-520];
  const grP={green:[[.13,.16,.10],[.03,.04,.025]],snow:[[.32,.36,.42],[.10,.12,.15]],desert:[[.22,.17,.11],[.04,.035,.028]]}[bm]||[[.22,.17,.11],[.04,.035,.028]];
  const skyP=i===4?[[.12,.16,.26],[.03,.05,.12],[.45,.55,.80],.25,.25]:i===3?[[.90,.50,.32],[.16,.22,.42],[1.,.62,.36],.72,.55]:i===2?[[.66,.70,.74],[.44,.48,.56],[.88,.90,.94],.22,.85]:i===1?[[.92,.72,.48],[.22,.36,.64],[1.,.78,.48],.88,.92]:[[.58,.62,.68],[.12,.28,.62],[1.,.90,.74],1.,.95];
  const [g0,g1]=grP,[h0,z0,s0,sPw,gSc]=skyP;
  const sc=new THREE.Scene(),g=new THREE.SphereGeometry(50,32,16);
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{uSd:{value:new THREE.Vector3(off[0],off[1],off[2]).normalize()},uHor:{value:new THREE.Vector3(...h0)},uZen:{value:new THREE.Vector3(...z0)},uGr:{value:new THREE.Vector3(g0[0]*gSc,g0[1]*gSc,g0[2]*gSc)},uGd:{value:new THREE.Vector3(g1[0]*gSc,g1[1]*gSc,g1[2]*gSc)},uSunC:{value:new THREE.Vector3(...s0)},uSPow:{value:sPw}},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 uSd,uHor,uZen,uGr,uGd,uSunC;uniform float uSPow;varying vec3 d;void main(){vec3 v=normalize(d);float y=v.y;vec3 sky=mix(uHor,uZen,smoothstep(0.,.65,max(y,0.)));vec3 gr=mix(uGr,uGd,smoothstep(0.,.6,max(-y,0.)));vec3 c=mix(gr,sky,smoothstep(-.04,.06,y));float mu=max(dot(v,normalize(uSd)),0.);c+=uHor*.38*pow(mu,4.)*uSPow;c+=uSunC*(pow(mu,42.)*4.5+pow(mu,260.)*18.)*uSPow;gl_FragColor=vec4(c,1.);}'});
  sc.add(new THREE.Mesh(g,m));const pm=new THREE.PMREMGenerator(R3);t=pm.fromScene(sc,.02).texture;pm.dispose();g.dispose();m.dispose();ENVT_C.set(key,t);ENVT=t;}catch(e){console.warn('env',e);}return t||ENVT;}
function envReset(){for(const t of ENVT_C.values())if(t)t.dispose();ENVT_C.clear();if(ENVT){ENVT=null;}}
// The M35-type truck texture carries the US white star (hood, door roundel, frame): only the US may wear it. For every other nation the star
// spots are painted over once with the colour of the paint around them (one patched texture per source, shared by all nations, built at load).
const NOSTAR={Body:[[380,43,25],[285,213,47]],Frame:[[193,475,11]]},NOSTAR_C=new Map();
function noStarMap(tex,name){const sp=NOSTAR[name],im=tex&&tex.image;if(!sp||!im||!im.width)return tex;const ck=tex.uuid;if(NOSTAR_C.has(ck))return NOSTAR_C.get(ck);let out=tex;
  try{const W=im.width,H=im.height,k=W/512,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);
   for(const [cx,cy,r] of sp){const d=(r+7)*k,x0=Math.max(0,Math.floor(cx*k-d)),y0=Math.max(0,Math.floor(cy*k-d)),x1=Math.min(W-1,Math.ceil(cx*k+d)),y1=Math.min(H-1,Math.ceil(cy*k+d)),bw=x1-x0+1,bh=y1-y0+1;
    if(bw<=0||bh<=0)continue;const img=x.getImageData(x0,y0,bw,bh).data,px=[];
    for(let i=0;i<24;i++){const a=i/24*6.283,sx=Math.round(cx*k+Math.cos(a)*d)-x0,sy=Math.round(cy*k+Math.sin(a)*d)-y0;if(sx<0||sy<0||sx>=bw||sy>=bh)continue;const off=(sy*bw+sx)*4;px.push([img[off],img[off+1],img[off+2]]);}
    if(!px.length)continue;const med=ch=>{const v=px.map(q=>q[ch]).sort((p,q)=>p-q);return v[v.length>>1];};const R=med(0),G=med(1),B=med(2);
    const g=x.createRadialGradient(cx*k,cy*k,r*k*.8,cx*k,cy*k,(r+4)*k);g.addColorStop(0,`rgb(${R},${G},${B})`);g.addColorStop(1,`rgba(${R},${G},${B},0)`);x.fillStyle=g;x.beginPath();x.arc(cx*k,cy*k,(r+4)*k,0,6.283);x.fill();}
   const t=texCrisp(tex.clone());t.source=new THREE.TextureSource(cv);t.needsUpdate=true;out=t;}catch(e){console.warn('noStarMap',e);}
  NOSTAR_C.set(ck,out);return out;}
function tintedProto(key,team,kk){wxEnv();camoFreq(key);const LK=team&&team.fac?FLOOK[team.fac]:null;const id=key+'|'+(team?team.color:'none')+(kk||'')+(LK?team.fac:'');if(MODELS.tinted[id])return MODELS.tinted[id];const P=MODELS.proto[key];if(!P)return null;
  const tc=team?new THREE.Color(team.color).convertSRGBToLinear():null;const map=new Map();const root=P.scene;
  const k=kk||(isSol(key)?.0:key==='inf'||key==='hero'?.1:.16);
  const clone=(THREE.SkeletonUtils&&root.getObjectByProperty('type','SkinnedMesh'))?THREE.SkeletonUtils.clone(root):root.clone(true);
  clone.traverse(o=>{if(!o.isMesh)return;const ms=Array.isArray(o.material)?o.material:[o.material];const nm=ms.map(m=>{if(!map.has(m)){const c=plainStd(m.clone());if(key==='m_m35'&&!(team&&team.fac==='US')&&c.map)c.map=noStarMap(c.map,m.name||'');if(key==='heli'&&/Gray_Aircraft/.test(m.name||'')){c.visible=false;}const isB=/^b_/.test(key);if(isB&&c.color){const hs={};c.color.getHSL(hs);c.color.setHSL(hs.h,hs.s*.55,hs.l*.95);}c.userData.wk=(key==='boat'||key==='ship'||/^m_(fr[egw]|spb|sub[emw])$/.test(key))?1:(/^(jet|heli|drone)$|^m_(su35|f15|f16|f18|j10|mig29|rafale|typhoon|ah1|apache|ka52|mi24|mi28|mi8|uh60)$/.test(key)?2:0);const AS=airScheme(key,team);weather(c,['tree1','tree2','tree3','tree4'].includes(key)?.5:(key==='boat'||key==='ship')?.15:isB?1.35:isSol(key)?.22:1,AS&&AS.p!==3?airCamoFreq(key):CAMOK[key]?CAMOK[key]:0);const VK=['tank','tankE','tankW','truck','technical','toontank','m_t90','m_hilux','m_ozelot','m_abrams','m_merkava','m_kf51','m_msta','m_g6','m_ural','m_m35','m_humvee','m_oplot','m_t72','m_t62','m_t55','m_leo2'];if(isB)c.userData.refl=.35;{const LV={m_su35:.7,m_j10:.75,m_f18:.45,m_typhoon:.15,m_f15:.2,m_f16:.15,m_rafale:.15,m_mig29:.2};const lv=LV[key];if(lv&&c.color){const l=c.color.r*.3+c.color.g*.59+c.color.b*.11;c.color.lerp(new THREE.Color(.18,.2,.22).multiplyScalar(.7+l*1.6),lv);}}if(VK.includes(key)||/^m_|^(jet|heli|drone|boat|ship)$/.test(key))c.userData.refl=/^m_(f|su|ra|ty|j1|mig)|^jet$/.test(key)?1:.75;if(LK&&c.color){const lum=c.color.r*.3+c.color.g*.59+c.color.b*.11;if(lum>.012){if(key==='soldier')c.color.lerp(new THREE.Color(LK.uni).convertSRGBToLinear(),.6);else if(isSol(key)){c.color.lerp(new THREE.Color((solX(team.fac)||LK).u||LK.uni).lerp(new THREE.Color('#e6e2d8'),.06).convertSRGBToLinear(),.52);c.color.multiplyScalar(1.10);}else if(VK.includes(key)){const tgt=new THREE.Color(LK.veh).convertSRGBToLinear().multiplyScalar(Math.min(1.6,.55+lum*2.2));c.color.lerp(tgt,.85);if(c.map&&TEXB[key])c.color.multiplyScalar(TEXB[key]);else if(!c.map&&UNTEX[key])c.color.multiplyScalar(UNTEX[key]);}}if(VK.includes(key)){const X=CAMOX[team.fac]||{};c.userData.camoA=new THREE.Color(LK.ca).convertSRGBToLinear();c.userData.camoB=new THREE.Color(LK.cb).convertSRGBToLinear();c.userData.camoP=X.p!=null?X.p:(LK.pat||0);c.userData.camoS=X.s||1;c.userData.camoC=new THREE.Color(X.c||LK.ca).convertSRGBToLinear();}}if(AS&&c.color&&!/glass|canopy|cockpit|window|light|lamp/i.test(m.name||'')){const lum=c.color.r*.3+c.color.g*.59+c.color.b*.11;if(lum>.04){const bc=new THREE.Color(AS.b).convertSRGBToLinear(),bl=bc.r*.3+bc.g*.59+bc.b*.11;
        if(c.map)c.color.lerp(bc.multiplyScalar(Math.min(4,(.35+lum*.65)/bl)),.7);else c.color.lerp(bc.multiplyScalar(Math.min(1.6,.6+lum*1.4)),.82);
        if(AS.p!==3){c.userData.camoA=new THREE.Color(AS.a).convertSRGBToLinear();c.userData.camoB=new THREE.Color(AS.m).convertSRGBToLinear();c.userData.camoC=new THREE.Color(AS.c).convertSRGBToLinear();c.userData.camoP=AS.p;c.userData.camoS=AS.s||1;}}}
      if(tc&&c.color&&!['tree1','tree2','tree3','tree4'].includes(key))c.color.lerp(tc,LK&&(isSol(key)||VK.includes(key)||AS)?Math.min(k,AS?.03:.06):k);
      if(tc&&!isB&&!['tree1','tree2','tree3','tree4'].includes(key)){c.userData.rimC=tc;c.userData.rimK=.22;}
      if(isB&&c.color){c.color.multiply(new THREE.Color(1.08,1.0,.84));const rg=team&&team.fac&&FACTIONS[team.fac]?FACTIONS[team.fac].music:null,BW={west:'#9aa3a8',mideast:'#d2b48a',slavic:'#8f9686',southasia:'#c9a27a',eastasia:'#a8a196',latin:'#d9c9a8'}[rg];if(BW){const lum=c.color.r*.3+c.color.g*.59+c.color.b*.11;if(lum>.05&&lum<.85)c.color.lerp(new THREE.Color(BW).convertSRGBToLinear().multiplyScalar(.6+lum*.9),.32);}}{if(c.isMeshStandardMaterial&&['tank','tankE','tankW','truck','technical','toontank','heli','jet','ship','boat','drone','sam'].includes(key)){c.metalness=Math.min(Math.max(c.metalness||0,.12),.3);c.roughness=Math.min(Math.max(c.roughness??.7,.5),.7);c.userData.sheen=1;}}
      if(isB&&team&&team.fac&&CAMOX[team.fac]){const X=CAMOX[team.fac];c.userData.trimC=new THREE.Color(X.t).convertSRGBToLinear();c.userData.wall=X.w||0;}if(typeof lookApply==='function')lookApply(c,key,team,m);map.set(m,c);}return map.get(m);});o.material=Array.isArray(o.material)?nm:nm[0];});
  if(!(P.anims&&P.anims.length)){try{mergeTinted(clone);}catch(err){console.warn('mergeTinted',key,err);}
    if((AIRKEY.test(key)||key==='drone')&&typeof staticMerge==='function'){try{staticMerge(clone,[],q=>/rotor|prop|blade/i.test(q.name||''));}catch(err){console.warn('staticMerge',key,err);}}
    if(typeof gcKeep==='function')clone.traverse(q=>{if(q.isMesh&&(q.name==='vmerged'||q.name==='smerge')&&q.geometry)gcKeep(q.geometry);});}
  MODELS.tinted[id]={scene:clone,anims:P.anims};return MODELS.tinted[id];}
// Graphics Phase 5: a vehicle model still drew one mesh per paint colour (hull, tracks, wheels, hatches, lights... each
// its own plain untextured material, so mergeProto could not join them) - 5 to 20 draw calls per vehicle in every pass,
// times hundreds of vehicles. Once a model is painted for a team, the parts whose materials differ ONLY in colour are
// merged into one mesh: the colour moves into the vertices (material colour x vertex colour is the same paint, and the
// weathering/camo shader works on the colour after that multiply), so it looks identical. Moving parts (turret, gun,
// rotors) and textured, see-through or hidden parts stay as they were.
function matSig(m){if(!m||!m.isMeshStandardMaterial||m.isMeshPhysicalMaterial||!m.visible||m.transparent||m.wireframe)return null;
  for(const t of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','alphaMap','bumpMap','lightMap','displacementMap','envMap'])if(m[t])return null;
  const u=m.userData,cc=c=>c&&c.isColor?c.getHexString():'';
  return [m.side,m.alphaTest,+m.roughness.toFixed(4),+m.metalness.toFixed(4),m.emissive.getHexString(),m.emissiveIntensity,m.flatShading?1:0,m.depthWrite?1:0,m.depthTest?1:0,m.fog?1:0,m.polygonOffset?m.polygonOffsetFactor+'/'+m.polygonOffsetUnits:0,m.envMapIntensity,
    m.customProgramCacheKey?m.customProgramCacheKey():'',u.wx||0,u.refl||0,u.sheen||0,cc(u.camoA),cc(u.camoB),cc(u.camoC),u.camoP||0,u.camoS||0,cc(u.trimC),u.wall||0,cc(u.rimC),u.rimK||0,u.look||'',u.lookTx||0].join('|');}
// Only rotors and propellers are animated by name (main_rotor / tail_rotor); a model's turret and gun nodes never move
// on their own (the whole vehicle turns to its target), so they merge too. A future turret animation must keep them.
const MOVE_KEEP=/rotor|prop/i;
function mergeTinted(root){if(root.getObjectByProperty('type','SkinnedMesh'))return;
  root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),M=new THREE.Matrix4(),groups=new Map();
  const kept=o=>{for(let q=o;q&&q!==root;q=q.parent)if(MOVE_KEEP.test(q.name||''))return true;return false;};
  root.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.visible||o.morphTargetInfluences||!o.geometry||!o.geometry.attributes.position||!o.geometry.attributes.normal||kept(o))return;
    const sg=matSig(o.material);if(sg===null)return;const vc=!!(o.material.vertexColors&&o.geometry.attributes.color);
    const key=sg+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+o.renderOrder+'|'+o.layers.mask+'|'+(o.frustumCulled?1:0);
    let L=groups.get(key);if(!L){L={mat:o.material,items:[]};groups.set(key,L);}L.items.push([o,vc]);});
  for(const L of groups.values()){if(L.items.length<2)continue;
    const parts=L.items.map(([o,vc])=>{const g=floatGeo(o.geometry,vc?['position','normal','color']:['position','normal']);M.multiplyMatrices(inv,o.matrixWorld);g.applyMatrix4(M);
      const n=g.attributes.position.count,col=new Float32Array(n*3),mc=o.material.color;
      if(vc){const C=g.attributes.color,sz=C.itemSize,a=C.array;for(let i=0;i<n;i++){col[i*3]=a[i*sz]*mc.r;col[i*3+1]=a[i*sz+1]*mc.g;col[i*3+2]=a[i*sz+2]*mc.b;}g.deleteAttribute('color');}
      else for(let i=0;i<n;i++){col[i*3]=mc.r;col[i*3+1]=mc.g;col[i*3+2]=mc.b;}
      g.setAttribute('color',new THREE.BufferAttribute(col,3));
      if(M.determinant()<0){for(const nm of ['position','normal','color']){const a=g.attributes[nm].array;for(let i=0;i<a.length;i+=9)for(let c=0;c<3;c++){const t=a[i+3+c];a[i+3+c]=a[i+6+c];a[i+6+c]=t;}}}
      return g;});
    const out=new THREE.BufferGeometry();for(const nm of ['position','normal','color']){let len=0;for(const g of parts)len+=g.attributes[nm].array.length;const arr=new Float32Array(len);let off=0;for(const g of parts){arr.set(g.attributes[nm].array,off);off+=g.attributes[nm].array.length;}out.setAttribute(nm,new THREE.BufferAttribute(arr,3));}
    out.computeBoundingBox();out.computeBoundingSphere();for(const g of parts)g.dispose();
    const src=L.mat,mat=src.clone();mat.color.setRGB(1,1,1);mat.vertexColors=true;mat.userData=src.userData;mat.onBeforeCompile=src.onBeforeCompile;mat.customProgramCacheKey=src.customProgramCacheKey;mat.needsUpdate=true;
    const f=L.items[0][0],m=new THREE.Mesh(out,mat);m.name='vmerged';m.castShadow=f.castShadow;m.receiveShadow=f.receiveShadow;m.renderOrder=f.renderOrder;m.layers.mask=f.layers.mask;m.frustumCulled=f.frustumCulled;
    for(const [o] of L.items)if(o.parent)o.parent.remove(o);root.add(m);}
  _pruneEmpty(root);}
// Some models (the Apache) use the older spec/gloss material type, which works only through its own shader hook; the
// weathering hook replaced it, leaving the shader without its specular-map slot, so the hull failed to draw every frame
// (only the tinted canopy and the shadow showed). Such materials become plain standard ones before weathering.
function plainStd(m){if(!m||!m.isMeshStandardMaterial||!(m.isGLTFSpecularGlossinessMaterial||'glossiness' in m||m.specularMap!==undefined&&m.specularMap!==null))return m;
  const n=new THREE.MeshStandardMaterial({name:m.name,color:m.color?m.color.clone():0xffffff,map:m.map||null,normalMap:m.normalMap||null,aoMap:m.aoMap||null,emissive:m.emissive?m.emissive.clone():0x000000,emissiveMap:m.emissiveMap||null,
    alphaMap:m.alphaMap||null,transparent:m.transparent,opacity:m.opacity,side:m.side,alphaTest:m.alphaTest||0,vertexColors:!!m.vertexColors,roughness:m.glossiness!=null?Math.min(1,Math.max(.35,1-m.glossiness*.7)):.75,metalness:.15});
  if(m.normalScale&&n.normalScale)n.normalScale.copy(m.normalScale);n.userData=Object.assign({},m.userData);return n;}
function instModel(key,team,fit,size,ys,kk){wxEnv();const T=tintedProto(key,team,kk);if(!T)return null;const src=T.scene;const skinned=!!src.getObjectByProperty('type','SkinnedMesh');
  const inner=skinned&&THREE.SkeletonUtils?THREE.SkeletonUtils.clone(src):src.clone(true);const n=normScale(src,fit,size);const wrap=new THREE.Group();const sy=n.s*(ys||1);inner.scale.set(n.s,sy,n.s);inner.position.set(-n.cx*n.s,-n.my*sy,-n.cz*n.s);if(fit==='long'&&n.xl){const r=new THREE.Group();r.rotation.y=(MODELS.flipX&&MODELS.flipX[key])?-Math.PI/2:Math.PI/2;r.add(inner);wrap.add(r);}else wrap.add(inner);// (kept out of JSON: Object3D.clone() deep-copies userData through JSON, which serialised the whole model, its
  // textures and animations every time a model was cloned, about 2 s of the battle start on a phone)
  for(const [k,v] of [['anims',T.anims],['inner',inner]])Object.defineProperty(wrap.userData,k,{value:v,writable:true,configurable:true,enumerable:false});return wrap;}
const TANKBOX={};function tankBox(key,yaw){if(TANKBOX[key]!==undefined)return TANKBOX[key];yaw.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(yaw.matrixWorld).invert(),v=new THREE.Vector3(),M=new THREE.Matrix4();let mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9],sm=[0,0,0],n=0;
  yaw.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;M.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position;for(let i=0;i<p.count;i+=1){v.fromBufferAttribute(p,i).applyMatrix4(M);const a=[v.x,v.y,v.z];for(let k=0;k<3;k++){mn[k]=Math.min(mn[k],a[k]);mx[k]=Math.max(mx[k],a[k]);sm[k]+=a[k];}n++;}});
  if(!n)return TANKBOX[key]=null;const ax=(mx[0]-mn[0])>=(mx[2]-mn[2])?'x':'z',i=ax==='x'?0:2,j=2-i,c=sm[i]/n;const rear=(c-mn[i])<(mx[i]-c)?mx[i]:mn[i];
  // hull length: measure from rear to just past centroid on the far side
  const L=(mx[i]-mn[i])*.82,W=mx[j]-mn[j],H=mx[1]-mn[1];const fwd=rear<c?1:-1,span=mx[i]-mn[i];let dk=mn[1];yaw.traverse(o=>{if(!o.isMesh||!o.geometry||!o.geometry.attributes.position)return;M.multiplyMatrices(inv,o.matrixWorld);const p=o.geometry.attributes.position;for(let q=0;q<p.count;q++){v.fromBufferAttribute(p,q).applyMatrix4(M);const a=[v.x,v.y,v.z];if(Math.abs(a[i]-rear)<span*.16)dk=Math.max(dk,a[1]);}});
  return TANKBOX[key]={L,W,H:H*.62,rear,ax,fwd,y0:mn[1],deck:dk-mn[1]};}
// Procedural walk cycle for the soldier rig: thighs swing about the hip axis (left-right line through both hips),
// knees bend on the forward swing, arms counter-swing a little. Axes are worked out per bone in its parent's space.
// Kit on every soldier so squads read like real infantry: a national helmet (rounded western, flared Soviet-style,
// or a militia cap / shemagh), a field pack with bedroll, ammo pouches and a canteen. Pieces ride on the skeleton's
// head and chest bones so they move with the walk; sizes are given in world units and converted to bone space.
const GEARM={};function gearMat(c){return GEARM[c]||(GEARM[c]=(()=>{const m=new THREE.MeshStandardMaterial({color:lin(c),roughness:.8,metalness:.05});if(typeof weather==='function')weather(m,.8,0);if(typeof lookTag==='function')lookTag(m,'canvas');return m;})());}
// Each soldier's kit (helmet, pack, bedroll, pouches, canteen) was ~10 separate meshes - every one a draw call in every
// pass, times 3 soldiers per squad. It is merged into one vertex-coloured mesh per bone (head, chest, hips), and the
// merged shapes are shared by every soldier of the same nation and type.
const GEARG={};let GEARVM=null;
function gearVCMat(){return GEARVM||(GEARVM=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.08});if(typeof weather==='function')weather(m,.22,0);if(typeof lookTag==='function')lookTag(m,'canvas');return m;})());}
function mergeGear(B,key){for(const bn of ['head','chest','hips']){const bone=B[bn];if(!bone)continue;const gear=bone.children.filter(c=>c.userData.gear);if(!gear.length)continue;
    let geo=GEARG[key+'|'+bn];
    if(!geo){bone.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(bone.matrixWorld).invert(),parts=[];for(const g of gear)g.traverse(q=>{if(q.isMesh&&q.geometry&&q.geometry.attributes.normal){const M=new THREE.Matrix4().multiplyMatrices(inv,q.matrixWorld);const fg=floatGeo(q.geometry,q.geometry.attributes.color?['position','normal','color']:['position','normal']);fg.applyMatrix4(M);parts.push([fg,q.material.color||new THREE.Color(1,1,1)]);}});
      if(!parts.length)continue;let n=0;for(const [g] of parts)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let o=0;
      for(const [g,c] of parts){const cnt=g.attributes.position.count,ca=g.attributes.color;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);if(ca)for(let i=0;i<cnt;i++){C[(o+i)*3]=c.r*ca.getX(i);C[(o+i)*3+1]=c.g*ca.getY(i);C[(o+i)*3+2]=c.b*ca.getZ(i);}else for(let i=0;i<cnt;i++){C[(o+i)*3]=c.r;C[(o+i)*3+1]=c.g;C[(o+i)*3+2]=c.b;}o+=cnt;g.dispose();}
      geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));geo.setAttribute('color',new THREE.BufferAttribute(C,3));geo.computeBoundingSphere();GEARG[key+'|'+bn]=geo;}
    for(const g of gear)bone.remove(g);const mesh=new THREE.Mesh(geo,gearVCMat());mesh.castShadow=true;mesh.userData.gear=2;bone.add(mesh);}}
function soldierGear(m,fac,kind){const inner=m.userData.inner;if(!inner)return;inner.updateMatrixWorld(true);const B={};inner.traverse(o=>{if(o.isBone)B[o.name]=o;});if(!B.head||!B.chest)return;
  const LK=(typeof FLOOK!=='undefined'&&FLOOK[fac])||{uni:'#6b6a4c'},SX=solX(fac),uni=new THREE.Color(SX?SX.u:LK.uni),hc=SX&&SX.h?SX.h:'#'+uni.clone().multiplyScalar(.72).getHexString(),pk='#'+uni.clone().lerp(new THREE.Color('#5a5040'),.5).multiplyScalar(.85).getHexString();
  const style=(SX&&SX.s)||({CU:'sov'})[fac]||'west';
  const attach=(bone,obj,wx,wy,wz)=>{const bp=new THREE.Vector3().setFromMatrixPosition(bone.matrixWorld),ws=new THREE.Vector3();bone.getWorldScale(ws);const bq=new THREE.Quaternion();bone.getWorldQuaternion(bq);
    const p=new THREE.Vector3(bp.x+wx,bp.y+wy,bp.z+wz);bone.worldToLocal(p);obj.position.copy(p);obj.quaternion.copy(bq.invert());obj.scale.set(1/ws.x,1/ws.y,1/ws.z);obj.traverse(q=>{if(q.isMesh){q.castShadow=true;}});obj.userData.gear=1;bone.add(obj);};
  const hp=new THREE.Vector3().setFromMatrixPosition(B.head.matrixWorld),cp=new THREE.Vector3().setFromMatrixPosition(B.chest.matrixWorld),k=Math.max(.5,(hp.y-(new THREE.Vector3().setFromMatrixPosition((B.hips||B.chest).matrixWorld)).y)/5.2);
  // helmet / headgear
  {const g=new THREE.Group();if(style==='west'){const d=new THREE.Mesh(new THREE.SphereGeometry(1.02*k,14,8,0,Math.PI*2,0,Math.PI*.55),gearMat(hc));d.scale.set(1,.92,1.08);g.add(d);const r=new THREE.Mesh(new THREE.CylinderGeometry(1.06*k,1.1*k,.16*k,16),gearMat(hc));r.position.y=.06*k;g.add(r);}
   else if(style==='sov'){const d=new THREE.Mesh(new THREE.SphereGeometry(.98*k,14,8,0,Math.PI*2,0,Math.PI*.5),gearMat(hc));g.add(d);const sk=new THREE.Mesh(new THREE.CylinderGeometry(.98*k,1.16*k,.42*k,16,1,true),gearMat(hc));sk.position.y=-.16*k;g.add(sk);}
   else if(style==='cap'){const d=new THREE.Mesh(new THREE.SphereGeometry(.92*k,12,8,0,Math.PI*2,0,Math.PI*.5),gearMat(hc));d.scale.y=.85;g.add(d);}
   else if(style==='beret'){const d=new THREE.Mesh(new THREE.SphereGeometry(1.0*k,12,8,0,Math.PI*2,0,Math.PI*.42),gearMat(hc));d.scale.set(1.08,.7,1.08);d.position.x=.1*k;g.add(d);}
   else{const d=new THREE.Mesh(new THREE.SphereGeometry(.98*k,12,8,0,Math.PI*2,0,Math.PI*.58),gearMat('#d9d0b8'));g.add(d);const t=new THREE.Mesh(new THREE.BoxGeometry(.5*k,1.4*k,1.2*k),gearMat('#c9bfa6'));t.position.set(-.7*k,-.7*k,0);g.add(t);const band=new THREE.Mesh(new THREE.TorusGeometry(.95*k,.1*k,6,16),gearMat('#8a2a24'));band.rotation.x=Math.PI/2;band.position.y=.18*k;g.add(band);}
   attach(B.head,g,0,.62*k,0);}
  // field pack + bedroll on the back, pouches on the front, canteen at the hip
  if(kind!=='hero'){const g=new THREE.Group();const pack=new THREE.Mesh(new THREE.BoxGeometry(1.7*k,1.9*k,.9*k),gearMat(pk));g.add(pack);const roll=new THREE.Mesh(new THREE.CylinderGeometry(.34*k,.34*k,1.9*k,8),gearMat('#5d5a4a'));roll.rotation.z=Math.PI/2;roll.position.set(0,1.15*k,0);g.add(roll);
    attach(B.chest,g,0,-.3*k,-1.05*k);
    const f=new THREE.Group();for(const sx of [-.5,0,.5]){const p=new THREE.Mesh(new THREE.BoxGeometry(.42*k,.5*k,.3*k),gearMat(pk));p.position.set(sx*k,0,0);f.add(p);}attach(B.chest,f,0,-1.2*k,.62*k);
    if(B.hips){const cn=new THREE.Mesh(new THREE.CylinderGeometry(.24*k,.24*k,.6*k,8),gearMat('#4a4d3c'));attach(B.hips,cn,.75*k,-.2*k,-.35*k);}}
  mergeGear(B,fac+'|'+kind+'|'+k.toFixed(3));}

// Kit for the realistic soldiers: they already wear their own helmet, vest and boots, so only the rifle is added (merged into
// the chest bone like the old kit) and the arms are posed holding it. Two-bone arm solve toward grip points, then aim each bone.
// Offsets are in the soldier's own frame (faces +z, its left is +x), turned into the world by its rotation: it sits in its
// unit's yaw group (turned 90 degrees), so raw world axes posed the rifle and arms sideways, hands out to one side.
function solAim(bone,child,tgt){const bp=new THREE.Vector3().setFromMatrixPosition(bone.matrixWorld),cp=new THREE.Vector3().setFromMatrixPosition(child.matrixWorld),cur=cp.sub(bp).normalize(),want=tgt.clone().sub(bp).normalize();
  const dq=new THREE.Quaternion().setFromUnitVectors(cur,want),bq=new THREE.Quaternion();bone.getWorldQuaternion(bq);const pq=new THREE.Quaternion();bone.parent.getWorldQuaternion(pq);
  bone.quaternion.copy(pq.invert().multiply(dq).multiply(bq));bone.updateMatrixWorld(true);}
function solArm(B,sd,T,pole){const sh=B['arm'+sd],fo=B['forearm'+sd],ha=B['hand'+sd];if(!sh||!fo||!ha)return;
  const S=new THREE.Vector3().setFromMatrixPosition(sh.matrixWorld),E0=new THREE.Vector3().setFromMatrixPosition(fo.matrixWorld),H0=new THREE.Vector3().setFromMatrixPosition(ha.matrixWorld);
  const a=S.distanceTo(E0),b=E0.distanceTo(H0),d=Math.min(a+b-.01,Math.max(Math.abs(a-b)+.01,S.distanceTo(T))),dir=T.clone().sub(S).normalize();
  const x=(a*a-b*b+d*d)/(2*d),h=Math.sqrt(Math.max(0,a*a-x*x)),pp=pole.clone().sub(dir.clone().multiplyScalar(pole.dot(dir))).normalize();
  const E=S.clone().add(dir.clone().multiplyScalar(x)).add(pp.multiplyScalar(h));solAim(sh,fo,E);solAim(fo,ha,T);}
// Hand twist: turn the hand about its own length (wrist to knuckles = bone +y) until the palm (bone +z, the thumb's side
// on this rig) faces `want`.
function solTwist(ha,want){const hq=new THREE.Quaternion();ha.getWorldQuaternion(hq);const ax=new THREE.Vector3(0,1,0).applyQuaternion(hq),cur=new THREE.Vector3(0,0,1).applyQuaternion(hq);
  const w=want.clone().sub(ax.clone().multiplyScalar(want.dot(ax)));cur.sub(ax.clone().multiplyScalar(cur.dot(ax)));if(w.lengthSq()<1e-8||cur.lengthSq()<1e-8)return;
  const dq=new THREE.Quaternion().setFromUnitVectors(cur.normalize(),w.normalize()),pq=new THREE.Quaternion();ha.parent.getWorldQuaternion(pq);ha.quaternion.copy(pq.invert().multiply(dq).multiply(hq));ha.updateMatrixWorld(true);}
// Curl the fingers (and a little of the thumb) toward the palm so the hand closes round the grip / handguard.
function solCurl(B,side,a){if(!B['hand'+side])return;const pre=(side==='R'?'Right':'Left')+'Hand',q=new THREE.Quaternion(),X=new THREE.Vector3(1,0,0);let sg=0;
  for(const f of ['Index','Middle','Ring','Pinky'])for(let i=1;i<=3;i++){const b=B[pre+f+i];if(!b)continue;
    if(!sg){// which way is "toward the palm" for this rig: try +a and keep it if the fingertip moves to the palm side (+z)
      const tip=B[pre+f+4]||b,ha=B['hand'+side],t0=ha.worldToLocal(tip.getWorldPosition(new THREE.Vector3())).z;b.quaternion.multiply(q.setFromAxisAngle(X,a));b.updateMatrixWorld(true);
      sg=ha.worldToLocal(tip.getWorldPosition(new THREE.Vector3())).z>=t0?1:-1;if(sg<0)b.quaternion.multiply(q.setFromAxisAngle(X,-2*a));continue;}
    b.quaternion.multiply(q.setFromAxisAngle(X,sg*a*(i===1?.8:1)));}
  for(let i=2;i<=3;i++){const b=B[pre+'Thumb'+i];if(b)b.quaternion.multiply(q.setFromAxisAngle(X,sg*.35));}
  B['hand'+side].updateMatrixWorld(true);}
// Rifle, in its own frame: +z toward the muzzle, +y up, sizes in units of k (k ~ 1/5 of the soldier's head-to-hips height).
// Chunky enough to read at battle zoom: receiver, stock, pistol grip, magazine, handguard, barrel, sight. RGRIP / RFORE are
// where the right palm (on the pistol grip) and the left palm (under the handguard) go.
const RGRIP=[-.2,-.44,1.0],RFORE=[0,-.4,2.75];
function solRifleStyle(rf,k,fac,kind){
  const ak=/^(IR|RS|DW|RV|OB|RU|KP|IN|PK|CU|SY|UA)$/.test(fac||'');
  const bp=/^(IL|CN)$/.test(fac||'');
  const west=/^(US|GB|DE|FR)$/.test(fac||'');
  const furn=bp?(fac==='IL'?'#64684e':'#24272a'):ak?(fac==='RU'||fac==='UA'||fac==='IN'||fac==='PK'?'#2c2e32':'#644026'):(fac==='US'||fac==='SA'?'#7e6f52':'#262928');
  const mag=ak&&/^(RU|KP|IR|UA)$/.test(fac||'')?'#8c4624':'#2a2d30';
  rf.traverse(o=>{if(!o.isMesh||!o.userData.role)return;const r=o.userData.role;
    if(r==='furn')o.material=gearMat(furn);else if(r==='mag')o.material=gearMat(mag);
    else if(r==='optic')o.visible=!ak||fac==='RU'||fac==='CN'||fac==='UA'||kind==='hero'||kind==='saka';});
  if(bp){
    // Bullpup layout (IL Tavor / CN QBZ): magazine behind grip + distinct carry rail
    rf.traverse(o=>{if(o.isMesh&&o.userData.role==='mag')o.position.set(0,-.52*k,.28*k);});
    const bm=new THREE.Mesh(new THREE.BoxGeometry(.30*k,.56*k,.95*k),gearMat(furn));bm.position.set(0,-.08*k,.08*k);rf.add(bm);
    if(fac==='CN'){const cr=new THREE.Mesh(new THREE.BoxGeometry(.18*k,.26*k,1.65*k),gearMat('#1f2224'));cr.position.set(0,.42*k,1.15*k);rf.add(cr);}
  }else if(ak){
    const cur=new THREE.Mesh(new THREE.BoxGeometry(.28*k,.44*k,.36*k),gearMat(mag));cur.position.set(0,-.96*k,1.94*k);cur.rotation.x=-.42;rf.add(cur);
  }
  if(west||fac==='SA'){const fg=new THREE.Mesh(new THREE.BoxGeometry(.22*k,.56*k,.24*k),gearMat(furn));fg.position.set(0,-.46*k,2.82*k);rf.add(fg);}
  if(west){const sup=new THREE.Mesh(new THREE.CylinderGeometry(.13*k,.13*k,1.05*k,7),gearMat('#191b1c'));sup.rotation.x=Math.PI/2;sup.position.set(0,.05*k,5.68*k);rf.add(sup);}
  if(fac==='PK'||fac==='IN'){const ext=new THREE.Mesh(new THREE.CylinderGeometry(.11*k,.11*k,.85*k,7),gearMat('#232629'));ext.rotation.x=Math.PI/2;ext.position.set(0,.05*k,5.55*k);rf.add(ext);}
  if((fac==='OB'||fac==='DW')&&(kind==='at'||kind==='guer')){const tb=new THREE.Mesh(new THREE.CylinderGeometry(.15*k,.15*k,1.6*k,6),gearMat('#4d4b3a'));tb.rotation.z=.45;tb.position.set(-.34*k,-.12*k,.25*k);rf.add(tb);}
  return rf;}
function solRifle(k){const g=new THREE.Group(),gm=gearMat('#232629'),dk=gearMat('#161719'),wd=gearMat('#543b28'),mg=gearMat('#2b2d30'),op=gearMat('#1c1e20'),gl=gearMat('#1f3b46');
  const bx=(w,h,l,x,y,z,m,rx,rl)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w*k,h*k,l*k),m);q.position.set(x*k,y*k,z*k);if(rx)q.rotation.x=rx;if(rl)q.userData.role=rl;g.add(q);return q;};
  const cy=(r0,r1,l,x,y,z,m,rx)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r0*k,r1*k,l*k,7),m);q.position.set(x*k,y*k,z*k);q.rotation.x=rx!=null?rx:Math.PI/2;g.add(q);return q;};
  bx(.38,.48,2.35,0,.02,.92,gm);bx(.28,.14,1.95,0,.28,.88,dk);bx(.08,.10,.32,-.22,.08,1.3,dk); /* receiver, dust cover, charging handle */
  bx(.30,.58,1.45,0,-.12,-1.02,wd,-.10,'furn');bx(.32,.66,.16,0,-.20,-1.74,dk,-.10); /* stock & rubber buttpad */
  bx(.25,.74,.34,0,-.56,.96,dk,.22); /* pistol grip at RGRIP */
  bx(.28,.72,.40,0,-.54,1.76,mg,-.18,'mag'); /* magazine */
  bx(.38,.42,1.52,0,-.02,2.72,wd,0,'furn');cy(.075,.075,1.15,0,.22,3.1,gm); /* handguard at RFORE & gas tube */
  cy(.09,.09,1.85,0,.05,4.35,gm);cy(.12,.11,.32,0,.05,5.28,dk); /* barrel & flash hider */
  bx(.13,.24,.20,0,.30,4.55,dk);bx(.16,.18,.18,0,.30,3.55,dk); /* front sight post & gas block */
  const ob=bx(.22,.24,.64,0,.38,.78,op,0,'optic');ob.userData.role='optic';bx(.16,.16,.06,0,.38,1.12,gl,0,'optic'); /* compact rail optic */
  return g;}
// Per-soldier look variety (seeded by unit id + slot): measured per-model offsets so headgear/kit hug skull, neck, and chest cleanly.
const KITV={
 IR:[['bandana','pouch','pack'],['beret','scarf','pouch'],['bandana','headset','pack','radio'],['balaclava','vest','pouch']],
 RS:[['scarf','shemaghTan','pouch','pack'],['bandana','vest','pouch'],['headset','shemaghTan','pack','radio'],['balaclava','vest','pouch']],
 DW:[['pouch','vest','jambiya'],['pack','pouch','jambiya'],['vest','scarfRed','radio'],['pouch','pack','jambiya']],
 RV:[['balaclava','bandolier','vest'],['beret','bandolier','pack'],['balaclava','scarf','pack','radio'],['balaclava','vest','pouch']],
 OB:[['bandana','shemaghTan','pouch','pack'],['bandana','scarf','vest','pouch'],['bandana','headset','pack','radio'],['bandana','balaclava','vest','pouch']],
 US:[['scrimSand','nvgStow','pouch','pack'],['headset','nvgStow','pouch'],['goggles','vest','pack','radio'],['scarf','nvgStow','pouch','vest']],
 GB:[['beret','pouch','pack'],['scrimOl','nvgStow','vest'],['beret','headset','pack','radio'],['goggles','nvgStow','pouch']],
 FR:[['beret','pouch','pack'],['scrimOl','nvgStow','vest'],['goggles','headset','radio'],['beret','scarf','pouch']],
 DE:[['scrimOl','nvgStow','pouch','pack'],['goggles','nvgStow','vest'],['headset','pack','radio'],['scrimOl','scarf','vest']],
 IL:[['mitznefet','nvgStow','pouch','pack'],['mitznefet','vest','pouch'],['mitznefet','headset','pack','radio'],['scrimOl','scarf','pouch']],
 UA:[['scrimOl','iffTape','pouch','pack'],['headset','iffTape','vest'],['goggles','iffTape','pack','pouch'],['scarf','iffTape','vest']],
 SA:[['scrimSand','shemaghRed','vest','pouch'],['shemaghRed','pouch','pack'],['goggles','headset','radio'],['scrimSand','pack','pouch']],
 AE:[['scrimSand','shemaghTan','pouch','pack'],['shemaghTan','vest','pouch'],['goggles','headset','radio'],['scrimSand','pouch','vest']],
 EG:[['scrimSand','pouch','pack'],['shemaghTan','vest','pouch'],['goggles','pack','radio'],['scrimSand','scarf','vest']],
 TR:[['beret','pouch','pack'],['beret','goggles','headset','vest'],['beret','scarfRed','pouch','pack'],['scrimOl','vest','pouch']],
 RU:[['scrimOl','pouch','pack'],['headset','vest'],['goggles','pack','radio'],['scarf','pouch','vest']],
 CN:[['helmet','pouch','pack'],['vest','pouch'],['goggles','headset','radio'],['pack','pouch']],
 KP:[['helmet','pouch'],['pack','pouch'],['scarfRed','headset','radio'],['vest','pouch']],
 IN:[['patka','pouch','pack'],['patka','vest'],['headset','pack','radio'],['patka','scarf','pouch']],
 JP:[['scrimOl','nvgStow','pouch','pack'],['headset','nvgStow','vest'],['goggles','nvgStow','pack','radio'],['scrimOl','vest','pouch']],
 KR:[['scrimOl','nvgStow','pouch','pack'],['goggles','nvgStow','vest'],['headset','pack','radio'],['nvgStow','scarf','pouch']],
 PK:[['beret','pouch','pack'],['scrimSand','vest'],['beret','headset','pack','radio'],['scarf','pouch']],
 W:[['scrimOl','pouch','pack'],['headset','pouch'],['goggles','pack','radio'],['vest','scarf','pouch']],
 E:[['helmet','pouch'],['pack','pouch'],['scrimOl','pouch','radio'],['vest','headset']]};
const KITF={IR:'IR',RS:'RS',DW:'DW',RV:'RV',OB:'OB',US:'US',GB:'GB',FR:'FR',DE:'DE',IL:'IL',UA:'UA',SA:'SA',AE:'AE',EG:'EG',TR:'TR',RU:'RU',CN:'CN',KP:'KP',IN:'IN',JP:'JP',KR:'KR',PK:'PK',CU:'E',SY:'E'};
function kitPieces(fac,vr){return (KITV[KITF[fac]||'W']||KITV.W)[vr&3];}
// Role identity colours (helmet band + shoulder-top patches) and role-fixed headgear; null = the role already has a strong own look
// Palette (model accents only; no ground markers): AT red, heavy/MG/mortar orange, recon yellow, drone/cyber purple, engineer amber
const ROLE_ACC={at:'#ff3226',atk:'#ff3226',hacker:'#b45cff',fpvt:'#b45cff',mortar:'#ff7a12',recon:'#fff02a',sapper:'#e0a020',saka:'#c8283a'};
const ROLE_HAT={recon:'boonie',guer:'wrap',saka:'beretM'};
// back-carried role kit scale (anchored on the back plate, so packs stay seated): the role props must read at RTS camera distance, ~1.4-1.9x real
const ROLE_BULK={at:1.45,atk:1.5,mortar:1.55,sapper:1.45,medic:1.05,hacker:1.55,fpvt:1.85,recon:1.6,hero:1.15,champ:1.05};/* no officer/commissar: commanders' kit must stay under the crown (never taller than infantry) */
const OWNHEAD=/^(medic|sapper|champ|officer|commissar|hero|recon|saka)$/;
function addKitVariant(B,attach,hp,cp,V,k,fac,vr,mq,key,kind){const L=kitPieces(fac,vr),has=n=>L.indexOf(n)>=0;
  const isM=key==='sol_m',isW=key==='sol_w',isE=key==='sol_e';
  const P={
    cz:isM?.20:(isW?.45:.44),rx:isM?.74:(isW?.92:.88),rz:isM?.94:(isW?1.08:1.06),
    browZ:isM?1.16:(isW?1.62:1.58),crownY:isM?.835:(isW?.845:.821),
    earX:isM?.86:(isW?1.06:1.00),earZ:isM?.18:(isW?.32:.34),
    neckCz:isM?.10:(isW?.48:.38),neckRx:isM?.62:(isW?.72:.68),neckRz:isM?.56:(isW?.70:.68),
    cRx:isM?1.60:(isW?1.72:1.67),cMinZ:isM?-1.14:(isW?-1.15:-1.10),cMaxZ:isM?1.52:(isW?2.04:1.90),
    cCz:isM?.19:(isW?.45:.40),colY:isM?1.64:1.60,colCz:isM?-.16:(isW?.10:.12)
  };
  const mk=(geo,col,x,y,z,sx,sy,sz,g)=>{const o=new THREE.Mesh(geo,gearMat(col));o.position.set(x*k,y*k,z*k);if(sx!==undefined)o.scale.set(sx,sy,sz);g.add(o);return o;};
  const mixC=(a,b,t)=>{const c=lin(a).lerp(lin(b),Math.max(0,Math.min(1,t)));return '#'+c.clone().convertLinearToSRGB().getHexString();};
  const mkSurf=(nu,nv,fn,flip,g)=>{const Ps=[],Cs=[],Ix=[],c=new THREE.Color();
    for(let j=0;j<=nv;j++){const v=j/nv;for(let i=0;i<=nu;i++){const q=fn(i/nu,v);Ps.push(q[0]*k,q[1]*k,q[2]*k);c.copy(lin(q[3]));Cs.push(c.r,c.g,c.b);}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d0=a+(nu+1),d=d0+1;if(flip)Ix.push(a,d0,b,b,d0,d);else Ix.push(a,b,d0,b,d,d0);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(Ps,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(Cs,3));geo.setIndex(Ix);geo.computeVertexNormals();
    const o=new THREE.Mesh(geo,gearMat('#ffffff'));g.add(o);return o;};
  const H=new THREE.Group(),Cg=new THREE.Group(),shia=/^(IR|RS|DW|RV|OB)$/.test(fac);
  const dark=shia?'#282a20':'#35382f',olive=shia?'#4c5135':'#555e3f',sand='#b09b72',crimson='#7d2b25';
  const ownHead0=/^(medic|sapper|champ|officer|commissar|hero)$/.test(kind||''),ownHead=OWNHEAD.test(kind||'')||(kind==='guer'&&fac!=='DW');
  const ownPack=/^(medic|sapper|mortar|recon|fpvt|hacker|at|atk|officer|commissar)$/.test(kind||'');
  // Headgear (HC origin = hp + (0, 1.35*k, 0)) — kept <= crownY so all soldiers/commanders stay uniform 13.0 height
  if(!ownHead){
    if(has('mitznefet')){
      // IDF puffy asymmetric mesh mitznefet helmet cover
      mkSurf(24,8,(u,v)=>{const th=u*Math.PI*2,ph=v*Math.PI*.5,rp=Math.cos(ph);
        const puff=1+.18*Math.sin(v*Math.PI)*(.7+.35*Math.sin(th*3+.4)+.22*Math.cos(th*5));
        const droop=-.12*(1-v)*Math.max(0,Math.cos(th-1.1));
        return[Math.sin(th)*rp*(P.rx+.18)*puff,.14+droop+Math.sin(ph)*.68,P.cz+Math.cos(th)*rp*(P.rz+.16)*puff,mixC('#5f6444','#7b8058',.4+.4*Math.sin(th*4+v*5))];},false,H);
    }else if(has('patka')){
      // Indian Army chunky rectangular Patka ballistic wrap around helmet brow/sides
      mkSurf(22,4,(u,v)=>{const th=u*Math.PI*2,y=.04+v*.46;
        return[Math.sin(th)*(P.rx+.15),y,P.cz+Math.cos(th)*(P.rz+.13),mixC('#5c623d','#767c4f',v*.5+.3*Math.sin(th*6))];},false,H);
    }else if(isM&&(has('helmet')||has('scrimOl')||has('scrimSand'))){
      const hc=has('scrimSand')?sand:(fac==='RV'?'#424834':olive),scrim=has('scrimOl')||has('scrimSand');
      mkSurf(24,9,(u,v)=>{const th=u*Math.PI*2,ph=v*Math.PI*.5,rp=Math.cos(ph);
        const earCut=Math.max(0,Math.sin(th)**2-.22)*.22,nape=Math.max(0,-Math.cos(th))*.42;
        const yb=.06-earCut-nape,y=yb+Math.sin(ph)*(.88+nape*.25);
        const fl=scrim?1+.028*Math.sin(th*7+v*3)*Math.sin(v*Math.PI):1;
        const col=scrim?mixC(hc,has('scrimSand')?'#8a7852':'#343925',.45+.45*Math.sin(th*5+v*4)):mixC(hc,'#292d22',.35*(1-v));
        return[Math.sin(th)*rp*.88*fl,y,.20+Math.cos(th)*rp*1.04*fl,col];},false,H);
      for(const sx of[-1,1])mk(new THREE.BoxGeometry(.08*k,.14*k,.44*k),'#1f211e',sx*.86,.14,.24,1,1,1,H);
      mk(new THREE.BoxGeometry(.22*k,.22*k,.08*k),'#1c1e1c',0,.32,1.22,1,1,1,H);
    }else if(!isM&&(has('scrimOl')||has('scrimSand'))){
      const hc=has('scrimSand')?sand:olive;
      mkSurf(22,7,(u,v)=>{const th=u*Math.PI*2,ph=v*Math.PI*.5,rp=Math.cos(ph);
        const fl=1+.028*Math.sin(th*7+v*2.5)*Math.sin(v*Math.PI),y=.22+Math.sin(ph)*.65;
        return[Math.sin(th)*rp*(P.rx+.06)*fl,y,P.cz+Math.cos(th)*rp*(P.rz+.06)*fl,mixC(hc,has('scrimSand')?'#8a7852':'#333824',.45+.45*Math.sin(th*5+v*4))];},false,H);
      for(const sx of[-1,1])mk(new THREE.BoxGeometry(.08*k,.14*k,.42*k),'#222422',sx*P.rx,.14,P.cz,1,1,1,H);
    }else if(has('beret')){
      const bc=fac==='GB'?'#6e2228':fac==='FR'?'#22304a':fac==='TR'?'#8a222c':fac==='PK'?'#1f3e26':fac==='IR'?'#1e6a32':fac==='RV'?'#262a20':'#383e2b';
      const bh=fac==='GB'?'#96343c':fac==='FR'?'#344a72':fac==='TR'?'#b83440':fac==='PK'?'#2d5e38':fac==='IR'?'#2c8a46':'#525c3d';
      mkSurf(24,3,(u,v)=>{const th=u*Math.PI*2,y=.14+v*.13;
        return[Math.sin(th)*(P.rx+.05),y,P.cz+Math.cos(th)*(P.rz+.02),mixC('#141614','#222420',v)];},false,H);
      mkSurf(24,8,(u,v)=>{const th=u*Math.PI*2,ph=v*Math.PI*.5,rp=Math.cos(ph);
        const slant=-.08*Math.sin(th)*Math.sin(v*Math.PI);
        const rx=P.rx+.08+.06*Math.sin(v*Math.PI),rz=P.rz+.03+.04*Math.sin(v*Math.PI);
        return[.05*Math.sin(v*Math.PI)+Math.sin(th)*rp*rx,.26+Math.sin(ph)*.58+slant,P.cz+Math.cos(th)*rp*rz,mixC(bc,bh,.25+.55*v)];},false,H);
      mk(new THREE.BoxGeometry(.16*k,.20*k,.06*k),'#d4b24e',-.34,.36,P.cz+P.rz+.06,1,1,1,H).rotation.y=-.34;
    }
    if(has('iffTape')){
      // Ukraine high-vis yellow/blue IFF helmet band & arm/chest strips
      mkSurf(20,2,(u,v)=>{const th=u*Math.PI*2,y=.22+v*.18;return[Math.sin(th)*(P.rx+.09),y,P.cz+Math.cos(th)*(P.rz+.09),v>.5?'#1c66d0':'#f2c414'];},false,H);
      for(const sx of [-1,1])mk(new THREE.BoxGeometry(.14*k,.26*k,.82*k),sx>0?'#f2c414':'#1c66d0',sx*(P.cRx+.08),.66,P.cCz,1,1,1,Cg);
    }
    if(has('nvgStow')){
      // Compact stowed brow NVG shroud + folded twin optics (strictly <= crownY)
      mk(new THREE.BoxGeometry(.30*k,.22*k,.10*k),'#1e201f',0,.44,P.browZ-.01,1,1,1,H);
      for(const sx of [-1,1])mk(new THREE.CylinderGeometry(.065*k,.07*k,.22*k,6),'#26292c',sx*.10,.56,P.browZ+.04,1,1,1,H).rotation.x=1.18;
    }
    if(has('bandana')){
      const bdc=fac==='OB'?'#1ca64a':fac==='IR'?'#1e6a32':fac==='RS'?'#b69032':fac==='RV'?'#1d201c':(shia?'#22251d':'#2a2d24');
      const bdh=fac==='OB'?'#2fd466':fac==='IR'?'#2b8a44':fac==='RS'?'#d8b454':'#3a3e32';
      if(isM&&!has('helmet')&&!has('scrimOl')&&!has('scrimSand')&&!has('beret')){
        mkSurf(20,6,(u,v)=>{const th=u*Math.PI*2,ph=v*Math.PI*.5,rp=Math.cos(ph);
          return[Math.sin(th)*rp*.81,.24+Math.sin(ph)*.62,.20+Math.cos(th)*rp*.84,mixC('#1e211b','#2b2f26',.3+.4*v)];},false,H);}
      mkSurf(22,3,(u,v)=>{const th=u*Math.PI*2,y=.10+v*.22;
        return[Math.sin(th)*(isM?.83:P.rx+.05),y,P.cz+Math.cos(th)*(isM?.88:P.rz+.05),mixC(bdc,bdh,Math.sin(v*Math.PI)*.6)];},false,H);
      mk(new THREE.BoxGeometry(.22*k,.18*k,.14*k),bdc,0,.18,P.cz-(isM?.87:P.rz)-.05,1,1,1,H);
      for(const sx of[-1,1])mk(new THREE.BoxGeometry(.10*k,.44*k,.08*k),bdc,sx*.10,-.04,P.cz-(isM?.87:P.rz)-.07,1,1,1,H).rotation.z=sx*.22;
    }
    if(has('goggles')){
      if(isM){
        const gy=.38,hasH=has('helmet')||has('scrimOl')||has('scrimSand');
        const grx=hasH?.90:.82,grz=hasH?1.08:1.03;
        mkSurf(20,2,(u,v)=>{const th=.65+u*(Math.PI*2-1.30),y=gy-.05+v*.11;
          return[Math.sin(th)*grx,y,.20+Math.cos(th)*grz,mixC('#181a18','#262825',v)];},false,H);
        mkSurf(16,4,(u,v)=>{const th=-.58+u*1.16,y=gy-.12+v*.24,rim=v<.14||v>.86||u<.08||u>.92;
          return[Math.sin(th)*(grx+.03),y,.22+Math.cos(th)*(grz+.06),rim?'#1c1e1c':mixC('#222e36','#384a56',.5+.5*Math.sin(u*Math.PI))];},false,H);
      }else{
        mk(new THREE.BoxGeometry(.24*k,.20*k,.12*k),'#1d1f21',0,.48,P.browZ-.04,1,1,1,H);
        for(const sx of[-1,1]){mk(new THREE.CylinderGeometry(.09*k,.10*k,.30*k,7),'#282b2e',sx*.14,.62,P.browZ-.05,1,1,1,H).rotation.x=1.2;
          mk(new THREE.CylinderGeometry(.07*k,.07*k,.04*k,7),'#1f4350',sx*.14,.68,P.browZ+.07,1,1,1,H).rotation.x=1.2;}
      }
    }
    if(has('headset')){
      const hsX=P.earX-.02,hsY=-.32,hsZ=P.earZ;
      for(const sx of[-1,1]){const cup=mk(new THREE.CylinderGeometry(.22*k,.22*k,.13*k,10),'#1c1e1c',sx*hsX,hsY,hsZ,1,1.15,1,H);cup.rotation.z=Math.PI/2;
        const cap=mk(new THREE.CylinderGeometry(.17*k,.19*k,.06*k,10),'#2b2e2a',sx*(hsX+.06),hsY,hsZ,1,1.1,1,H);cap.rotation.z=Math.PI/2;}
      mkSurf(16,2,(u,v)=>{const ang=-1.45+u*2.90,y=hsY+Math.cos(ang)*(P.crownY-hsY+.04),x=Math.sin(ang)*(hsX+.03);
        return[x,y,hsZ+(v-.5)*.11,'#181a18'];},false,H);
      mk(new THREE.CylinderGeometry(.022*k,.022*k,.52*k,5),'#171817',-.64,-.58,hsZ+.30,1,1,1,H).rotation.set(1.25,0,-.45);
    }
    if(isM&&has('balaclava')){
      mkSurf(20,8,(u,v)=>{const s=u*2-1,ang=s*2.02,ca=Math.cos(ang),sa=Math.sin(ang);
        const y0=-.46-.14*s*s,y1=-1.92+.14*s*s;
        const y=y0+(y1-y0)*v,rx=.70-.14*v,rz=.88*(1-v*.36);
        return[sa*rx,y,.20+ca*rz,mixC('#1b1d19','#2a2d26',.3+.5*Math.max(0,ca)*(1-v*.5))];},true,H);
    }
  }
  // Trimmed military beard for Shia & OB infantry (IR, RS, DW, RV, OB on sol_m without balaclava)
  if(isM&&shia&&!has('balaclava')&&!ownHead0&&kind!=='saka'){
    const full=(vr&1)===1;
    mkSurf(18,6,(u,v)=>{const s=u*2-1,ang=s*1.28,ca=Math.cos(ang),sa=Math.sin(ang);
      const ck=Math.min(1,Math.max(0,(Math.abs(s)-.26)/.46));
      const y0=-.96+ck*.26,y1=(full?-1.30:-1.23)+.38*s*s,y=y0+(y1-y0)*v;
      const rx=(.63-.11*v)*(1-.04*s*s),sw=(full?.88:.84)-.12*v*v;
      const rip=.012*Math.sin(s*17)*Math.sin(Math.PI*v);
      return[sa*rx,y,.24+ca*(sw+rip),mixC('#281f19','#3e3026',.35+.45*ca*(1-.4*v)+.15*Math.sin(s*15))];},true,H);
    mkSurf(10,2,(u,v)=>{const s=u*2-1,ang=s*.34;
      return[Math.sin(ang)*.46,-.72-.04*s*s-v*.08,.24+Math.cos(ang)*.90,mixC('#2a211b','#3c2e25',Math.sin(v*Math.PI)*.7+.2)];},true,H);
  }
  if(H.children.length)attach(B.head,H,hp.clone().add(V(0,1.35*k,0)));
  // Chest gear (origin = cp, matching measured chestSlices_cp)
  if(has('shemaghRed')||has('shemaghTan')){
    // Checkered shoulder wrap (Saudi red/white or desert tan/olive for AE/EG/RS/OB)
    const srX=P.neckRx+.22,srZ=P.neckRz+.20,sy0=P.colY-.34,sy1=P.colY+.10,scZ=P.colCz+.14;
    const c1=has('shemaghRed')?'#b82424':(fac==='OB'?'#283024':'#7c6c4e');
    const c2=has('shemaghRed')?'#f0ece4':'#dcd2b8';
    mkSurf(24,6,(u,v)=>{const th=u*Math.PI*2,y=sy0+(sy1-sy0)*v,chk=((Math.floor(u*20)+Math.floor(v*6))&1);
      return[Math.sin(th)*srX,y,scZ+Math.cos(th)*srZ,chk?c1:c2];},false,Cg);
  }else if(has('scarf')||has('scarfRed')){
    const sc=has('scarfRed')?crimson:(fac==='IR'?'#1e6a32':(fac==='DW'?'#c2b79c':'#5a5e44'));
    const scD=has('scarfRed')?'#4f1b17':(fac==='IR'?'#134822':(fac==='DW'?'#968b72':'#3d402d'));
    const srX=P.neckRx+.20,srZ=P.neckRz+.18,sy0=P.colY-.32,sy1=P.colY+.08,scZ=P.colCz+.14;
    mkSurf(22,6,(u,v)=>{const th=u*Math.PI*2,y=sy0+(sy1-sy0)*v,bulge=1+.08*Math.sin(v*Math.PI)+.04*Math.sin(th*5+v*3);
      return[Math.sin(th)*srX*bulge,y,scZ+Math.cos(th)*srZ*bulge,mixC(scD,sc,.35+.65*Math.sin(v*Math.PI))];},false,Cg);
    mkSurf(8,4,(u,v)=>{const s=u*2-1,y=P.colY-.16-v*.58,w=.40*(1-.45*v);
      return[s*w,y,scZ+srZ*.95+v*(P.cMaxZ-scZ-srZ*.70)+.04,mixC(scD,sc,.45+.4*Math.cos(s*2))];},false,Cg);
  }
  if(has('bandolier')&&kind!=='guer'){
    // Diagonal cross-chest brass cartridge bandolier (RV/guer)
    for(let i=0;i<7;i++){const t=i/6,bx=(t-.5)*2.0,by=1.15-t*1.9;
      mk(new THREE.BoxGeometry(.22*k,.32*k,.18*k),'#5a4a32',bx,by,P.cMaxZ+.08,1,1,1,Cg);
      mk(new THREE.CylinderGeometry(.045*k,.045*k,.28*k,5),'#d4aa3a',bx,by,P.cMaxZ+.16,1,1,1,Cg);}
  }
  if(has('jambiya')){
    // Yemeni ornate waist sash & curved jambiya dagger at belt
    mk(new THREE.BoxGeometry(2.6*k,.44*k,.26*k),'#7c5c36',0,-1.05,P.cMaxZ+.04,1,1,1,Cg);
    mk(new THREE.BoxGeometry(.26*k,.85*k,.16*k),'#c8a84a',.15,-1.05,P.cMaxZ+.16,1,1,1,Cg).rotation.z=.45;
  }
  if(has('vest')){
    const vc=shia?'#383e2b':(isW?'#6e654d':'#414734'),vcD='#262a1d';
    const fz=P.cMaxZ+.04,bz=P.cMinZ-.04;
    mkSurf(10,6,(u,v)=>{const s=u*2-1,t=v,tap=t>.62?1-.36*(t-.62)/.38:1;
      return[s*1.04*tap,-.90+t*1.90,fz-.12*s*s+.05*Math.sin(t*Math.PI),mixC(vcD,vc,.45+.45*Math.sin(t*Math.PI)*(1-.3*Math.abs(s)))];},false,Cg);
    for(const ym of[.18,.52])mk(new THREE.BoxGeometry(1.48*k,.08*k,.05*k),vcD,0,ym,fz+.04,1,1,1,Cg);
    mkSurf(10,5,(u,v)=>{const s=u*2-1,t=v,tap=t>.65?1-.32*(t-.65)/.35:1;
      return[s*1.00*tap,-.85+t*1.85,bz+.10*s*s-.04,mixC(vcD,vc,.4)];},true,Cg);
    for(const sx of[-1,1]){
      mkSurf(4,6,(u,v)=>{const ph=v*Math.PI;return[sx*(.62+u*.32),1.00+Math.sin(ph)*.66,fz-.15-(fz-bz-.30)*v,mixC(vcD,vc,.6)];},false,Cg);
      mk(new THREE.BoxGeometry(.14*k,.56*k,(fz-bz)*.62*k),vcD,sx*(P.cRx-.18),-.42,(fz+bz)*.5,1,1,1,Cg);
    }
  }
  if(has('pouch')){
    const pc=shia?'#2f3424':(isW?'#5f5640':'#363b2b'),pcF=mixC(pc,'#1c1e16',.35);
    const pz=P.cMaxZ+(has('vest')?.12:.06);
    for(const x of[-.56,0,.56]){const pm=mk(new THREE.BoxGeometry(.40*k,.68*k,.24*k),pc,x,-.45,pz-.08*Math.abs(x),1,1,1,Cg);pm.rotation.y=x*.22;
      const fl=mk(new THREE.BoxGeometry(.42*k,.18*k,.26*k),pcF,x,-.16,pz-.08*Math.abs(x)+.02,1,1,1,Cg);fl.rotation.y=x*.22;}
  }
  if(has('pack')&&!ownPack){
    const pkc=fac==='IR'?'#3e432e':(isW?'#6e654d':olive),pkD=mixC(pkc,'#1a1c14',.4);
    const bz=P.cMinZ-.06;
    mkSurf(18,7,(u,v)=>{const th=u*Math.PI*2,y=-1.05+v*2.00,r=1-.18*(v>.82?(v-.82)/.18:0)-.12*(v<.15?(.15-v)/.15:0);
      return[Math.sin(th)*.88*r,y,bz-.34+Math.cos(th)*.36*r,mixC(pkD,pkc,.4+.45*Math.max(0,-Math.cos(th)))];},false,Cg);
    const roll=mk(new THREE.CylinderGeometry(.24*k,.24*k,1.62*k,8),'#4b4938',0,1.06,bz-.34,1,1,1,Cg);roll.rotation.z=Math.PI/2;
    mk(new THREE.BoxGeometry(1.16*k,.56*k,.44*k),pkD,0,-.62,bz-.62,1,1,1,Cg);
  }
  if(has('radio')){
    const rz=P.cMaxZ+.08,rbz=P.cMinZ-.18;
    mk(new THREE.BoxGeometry(.26*k,.52*k,.20*k),'#242724',.88,.48,rz-.12,1,1,1,Cg).rotation.y=.35;
    mk(new THREE.CylinderGeometry(.022*k,.015*k,1.4*k,5),'#171817',.86,1.18,rbz,1,1,1,Cg).rotation.x=-.10;
  }
  if(Cg.children.length)attach(B.chest,Cg,cp.clone());}
function solRoleEquip(B,attach,hand,hp,hv,cp,V,k,fac,kind,rf,rq,vr,key){
  const isM=key==='sol_m',isW=key==='sol_w';
  const cz=isM?.20:(isW?.45:.44),rx=isM?.74:(isW?.92:.88),rz=isM?.94:(isW?1.08:1.06);
  const cMinZ=isM?-1.14:(isW?-1.15:-1.10),cMaxZ=isM?1.52:(isW?2.04:1.90),cRx=isM?1.60:(isW?1.72:1.67);
  const HC=hp.clone().add(V(0,1.35*k,0));
  const H=new THREE.Group(),Cg=new THREE.Group(),mq=new THREE.Quaternion();B.chest.parent&&B.chest.getWorldQuaternion(mq);B._cg=Cg;
  const mk=(geo,col,x,y,z,g)=>{const o=new THREE.Mesh(geo,gearMat(col));o.position.set(x*k,y*k,z*k);g.add(o);return o;};
  const bx=(w,h,d)=>new THREE.BoxGeometry(w*k,h*k,d*k),cy=(rt,rb,h,s)=>new THREE.CylinderGeometry(rt*k,rb*k,h*k,s||8);
  const useRifle=(offX=-.18,offY=-1.0,offZ=.15,rotQ=rq,sc)=>{
    solRifleStyle(rf,k,fac,kind);attach(B.chest,rf,cp.clone().add(V(offX*k,offY*k,offZ*k)),rotQ);if(sc)rf.scale.multiply(sc);rf.updateMatrixWorld(true);
    const RP=a=>rf.localToWorld(new THREE.Vector3(a[0]*k,a[1]*k,a[2]*k)),TR=RP(RGRIP),TL=RP(RFORE);
    const PR=hand('R',TR,V(-.5,-1,-.35),V(1,.15,0)),PL=hand('L',TL,V(.7,-1,-.1),V(-.15,1,0));
    solCurl(B,'R',1.15);solCurl(B,'L',.95);return{TR,TL,PR,PL};
  };
  // Role identity at RTS distance (2026-12 feedback "rows of identical dark silhouettes"): a bright role colour band round the
  // headgear + flat patches on top of both shoulders (seen from the high camera), and role-fixed headgear for the roles that
  // used to inherit a random kit-variant hat. All stays <= crownY, so every infantry type keeps the uniform 13.0 height.
  {const ACC=ROLE_ACC[kind],Ha=new THREE.Group(),Ca=new THREE.Group(),cCz=isM?.19:(isW?.45:.40);
    const hat=ROLE_HAT[kind]&&!(kind==='guer'&&fac==='DW')?ROLE_HAT[kind]:null;
    if(hat==='boonie'){mk(cy(rx+.08,rx+.12,.44,14),'#6b6a49',0,.40,cz,Ha);mk(cy(rx+.78,rx+.80,.06,16),'#5e5d40',0,.22,cz,Ha);mk(cy(rx+.13,rx+.13,.10,14),'#3d3c2a',0,.27,cz,Ha);}
    else if(hat==='wrap'){const w=mk(new THREE.SphereGeometry((rx+.12)*k,14,8,0,Math.PI*2,0,Math.PI*.55),'#c9b48a',0,.16,cz,Ha);w.scale.set(1,.86,1.06);
      for(const y of [.20,.44])mk(cy(rx+.15,rx+.15,.08,16),'#26231d',0,y,cz,Ha);mk(bx(.70,1.25,.16),'#b9a37a',0,-.62,cz-rz-.08,Ha);
      mk(bx(1.30,.36,.30),'#b9a37a',0,-.55,cz+rz-.08,Ha);/* tail down the nape + face veil over mouth */}
    else if(hat==='beretM'){const b=mk(new THREE.SphereGeometry((rx+.12)*k,14,7),'#7c1d2a',.10,.48,cz,Ha);b.scale.set(1.06,.36,1.04);b.rotation.z=-.16;
      mk(cy(rx+.06,rx+.06,.14,16),'#1a1414',0,.30,cz,Ha);mk(bx(.22,.26,.08),'#e2c04c',-.34,.42,cz+rz+.06,Ha);}
    if(ACC){const top=hat==='boonie'?.40:hat==='beretM'?.30:.30,r=hat==='boonie'?rx+.14:rx+.17,crY=isM?.835:(isW?.845:.821);
      if(kind!=='saka')mk(new THREE.CylinderGeometry(r*k,r*k,.36*k,18,1,true),ACC,0,top,cz,Ha);
      // helmet-top cover (seen from the high RTS camera): a shallow cone seated on the crown, top kept just under crownY (no extra height)
      if(!hat&&!OWNHEAD.test(kind))mk(new THREE.CylinderGeometry(rx*.46*k,rx*.86*k,.22*k,16),ACC,0,crY-.12,cz,Ha);
      for(const sx of [-1,1]){mk(bx(.84,.20,1.12),ACC,sx*(cRx-.12),1.46,cCz,Ca);mk(bx(.18,.72,.96),ACC,sx*(cRx+.08),1.00,cCz,Ca);}
      if(kind!=='saka'&&kind!=='hacker')mk(bx(1.20,.50,.08),ACC,0,.66,cMaxZ+.36,Ca);/* front vest panel */}
    if(Ha.children.length)attach(B.head,Ha,HC);if(Ca.children.length)attach(B.chest,Ca,cp.clone());}
  if(kind==='hacker'){
    // Open glowing cyan laptop held forward + folding sat-dish & server battery pack on back + dark comms vest (NO rifle)
    const lp=new THREE.Group(),dk='#1c1f24',cyC='#2ef4ff';
    mk(bx(1.50,.14,1.08),dk,0,0,0,lp);
    const kb=mk(bx(1.28,.05,.68),'#111316',0,.08,.10,lp);kb.rotation.x=0;
    const lid=mk(bx(1.50,1.02,.10),dk,0,.48,-.48,lp);lid.rotation.x=-.32;
    const scr=mk(bx(1.30,.84,.06),cyC,0,.48,-.43,lp);scr.rotation.x=-.32;
    const lpQ=B._mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.12));
    attach(B.chest,lp,cp.clone().add(V(0,-.65*k,2.35*k)),lpQ);
    // Dark tactical comms carrier + cyan status strip
    mk(bx(1.65,1.25,.24),'#20242a',0,.15,cMaxZ+.10,Cg);
    mk(bx(.52,.14,.08),cyC,0,.45,cMaxZ+.24,Cg);
    // Server backpack + bright white folding parabolic satellite dish
    mk(bx(1.75,2.15,.88),'#22262b',0,-.05,cMinZ-.48,Cg);
    mk(bx(1.1,.16,.10),cyC,0,.62,cMinZ-.94,Cg);
    mk(cy(.08,.08,.95,6),'#26282a',.2,.85,cMinZ-.92,Cg).rotation.x=-.7;
    const dish=mk(cy(1.06,.26,.24,14),'#f2f4f0',.2,1.20,cMinZ-1.26,Cg);dish.rotation.x=Math.PI/2-.55;
    mk(cy(.09,.09,.55,6),'#222426',.2,1.32,cMinZ-1.50,Cg).rotation.x=Math.PI/2-.55;
    attach(B.chest,Cg,cp.clone());
    const PR=hand('R',cp.clone().add(V(-.52*k,-.52*k,2.35*k)),V(-.6,-1,-.2),V(0,-1,0)),PL=hand('L',cp.clone().add(V(.52*k,-.52*k,2.35*k)),V(.6,-1,-.2),V(0,-1,0));
    solCurl(B,'R',.55);solCurl(B,'L',.55);return{TR:cp,TL:cp,PR,PL};
  }
  if(kind==='at'||kind==='atk'){
    // Unmistakable shoulder-mounted AT launcher (Javelin/Spike CLU vs RPG-7 + spare rocket quiver)
    const westAT=/^(US|IL|UA|SA|AE|TR|EU|FR|DE|GB|AU|CA|KR|JP|EG|IQ|JO|IT|GR|ES|TW|PH|TH|PL|OM|MA|NG|ZA|BR|MX|AR|CO|CL|SE)$/.test(fac||'');
    const L=new THREE.Group(),lq=B._mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-.14));
    mk(bx(1.75,1.35,.26),'#252920',0,.10,cMaxZ+.12,Cg);
    if(westAT){
      // Javelin / Spike tube + heavy shock caps + CLU sight box + spare canister pack
      const tb=mk(cy(.42,.42,5.3,10),'#4c5636',0,0,1.1,L);tb.rotation.x=Math.PI/2;
      const fc=mk(cy(.56,.56,.60,10),'#1d1f1b',0,0,3.6,L);fc.rotation.x=Math.PI/2;
      const rc=mk(cy(.56,.56,.60,10),'#1d1f1b',0,0,-1.4,L);rc.rotation.x=Math.PI/2;
      mk(bx(.64,.74,1.28),'#3e4630',.56,-.15,1.2,L);mk(cy(.18,.18,.26,8),'#22a2b8',.62,.02,1.90,L).rotation.x=Math.PI/2;
      mk(bx(.22,.56,.26),'#1b1d1a',.38,-.52,.8,L);
      // Spare missile canister slung diagonally across back
      mk(bx(1.35,1.75,.58),'#34382b',0,-.1,cMinZ-.36,Cg);
      const spC=mk(cy(.34,.34,2.8,8),'#4b5636',.15,.25,cMinZ-.78,Cg);spC.rotation.z=.38;
      mk(cy(.42,.42,.38,8),'#1e201c',-.32,1.42,cMinZ-.78,Cg).rotation.z=.38;
    }else{
      // RPG-7: slim dark tube + wood heatguard + flared venturi + high-contrast PG-7 warhead
      const tb=mk(cy(.19,.19,5.4,8),'#20221f',0,0,.9,L);tb.rotation.x=Math.PI/2;
      const wd=mk(cy(.24,.24,1.8,8),'#7a4c26',0,0,-.2,L);wd.rotation.x=Math.PI/2;
      const vn=mk(cy(.19,.36,.85,8),'#1c1e1b',0,0,-2.0,L);vn.rotation.x=Math.PI/2;
      const wh=mk(cy(.40,.17,1.20,8),'#55623a',0,0,4.15,L);wh.rotation.x=Math.PI/2;
      const nz=mk(cy(.06,.40,.78,8),'#b09038',0,0,5.08,L);nz.rotation.x=Math.PI/2;
      mk(bx(.18,.48,.22),'#1d1f1d',.12,-.42,1.3,L);
      // Twin spare PG-7 rocket quiver on dark backpack
      mk(bx(1.35,1.85,.62),'#353226',.1,-.2,cMinZ-.38,Cg);
      for(const dx of [-.34,.34]){
        const sr=mk(cy(.23,.23,2.25,7),'#4e5938',dx,.4,cMinZ-.72,Cg);sr.rotation.z=.22;
        const sh=mk(cy(.05,.25,.58,7),'#b89436',dx-.28,1.65,cMinZ-.72,Cg);sh.rotation.z=.22;
      }
    }
    if(kind==='atk'){
      // Elite AT Hunters: dark recon scrim hood + camo wraps on launcher
      const sc=mk(cy(.46,.46,.65,8),'#2c3322',0,0,2.2,L);sc.rotation.x=Math.PI/2;
      // ATGM team: folded firing tripod strapped upright on the back (three splayed legs + traverse head), scaled up by ROLE_BULK
      for(const a of [-1,0,1]){const lg=mk(cy(.09,.07,3.4,5),'#1d1f1b',a*.42,.55,cMinZ-1.12,Cg);lg.rotation.z=a*.22;}
      mk(bx(.95,.55,.85),'#2a2d26',0,2.25,cMinZ-1.12,Cg);mk(cy(.30,.30,.5,8),'#3e4630',0,2.65,cMinZ-1.12,Cg);
      mk(new THREE.SphereGeometry((rx+.10)*k,12,7,0,Math.PI*2,0,Math.PI*.52),'#2d3423',0,.18,cz,H).scale.set(1,.88,1.06);
    }
    attach(B.chest,Cg,cp.clone());
    if(kind==='atk'){
      // ATGM team reads differently from the RPG/AT gunner: the big missile tube rides diagonally on the back (muzzle up past the
      // left shoulder) over the folded tripod, hands on the rifle - not a second shoulder-launcher silhouette
      const bq=B._mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,0,1),-.42)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-1.32));
      attach(B.chest,L,cp.clone().add(V(.35*k,-.30*k,(cMinZ-1.15)*k)),bq);L.scale.multiplyScalar(1.35);L.updateMatrixWorld(true);
      if(H.children.length)attach(B.head,H,HC);
      return useRifle();
    }
    attach(B.chest,L,cp.clone().add(V(-1.30*k,1.24*k,.15*k)),lq);L.scale.multiplyScalar(2.2);L.updateMatrixWorld(true);
    const LP=a=>L.localToWorld(new THREE.Vector3(a[0]*k,a[1]*k,a[2]*k)),TR=LP([.15,-.38,1.2]),TL=LP([.22,-.32,2.1]);
    const PR=hand('R',TR,V(-.6,-1,-.2),V(1,0,0)),PL=hand('L',TL,V(.6,-1,-.1),V(-1,0,0));
    solCurl(B,'R',1.0);solCurl(B,'L',.9);
    if(H.children.length)attach(B.head,H,HC);
    return{TR,TL,PR,PL};
  }
  if(kind==='hero'){
    const isDemo=!!(typeof FACTIONS!=='undefined'&&FACTIONS[fac]&&FACTIONS[fac].units&&FACTIONS[fac].units.hero&&FACTIONS[fac].units.hero.demo);
    // High-contrast dark tactical hood + full back recon cloak & dark chest rig (<= crown height so exact 13.0!)
    mk(new THREE.SphereGeometry((rx+.12)*k,14,8,0,Math.PI*2,0,Math.PI*.52),'#1e231a',0,.18,cz,H).scale.set(1,.88,1.08);
    mk(bx(2.85,.36,1.68),'#1d2219',0,1.24,cMinZ*.2,Cg);
    mk(bx(2.35,2.25,.24),'#20251c',0,-.25,cMinZ-.34,Cg);
    mk(bx(1.75,1.38,.26),'#1b1e1a',0,.10,cMaxZ+.12,Cg);
    if(!isDemo)for(let i=0;i<9;i++){const a=(i/8-.5)*2.6,s=mk(bx(.42,2.4,.16),['#4d5a2e','#6b6a3a','#3a4426'][i%3],Math.sin(a)*(cRx-.2),.55-.25*Math.abs(Math.sin(i*1.7)),cMinZ*.4-Math.cos(a)*.9,Cg);s.rotation.set(-.35,a,(i%2?.25:-.25));}/* ghillie strips: ragged sniper outline */
    if(isDemo){
      // Demolition Commando: twin C4 satchels on dark chest rig with bright red arming LEDs + suppressed precision carbine
      for(const sx of [-.58,.58]){mk(bx(.58,.82,.34),'#6e6840',sx,-.22,cMaxZ+.20,Cg);mk(bx(.16,.16,.08),'#ef2828',sx,.06,cMaxZ+.38,Cg);}
      const sup=mk(cy(.16,.16,1.45,8),'#151718',0,.05,5.65,rf);sup.rotation.x=Math.PI/2;
    }else{
      // ghillie bulk: a ragged hump over shoulders and back + loose hood, so the sniper's outline is shaggy, not a rifleman's
      {const gm=mk(new THREE.SphereGeometry(k,10,7),'#7d7a4a',0,1.0,cMinZ*.45,Cg);gm.scale.set(cRx*1.30,.86,1.75);
        const gh=mk(new THREE.SphereGeometry((rx+.34)*k,12,7,0,Math.PI*2,0,Math.PI*.62),'#8a8452',0,.02,cz-.10,H);gh.scale.set(1.12,.70,1.18);/* flattened: hood top stays at the crown */
        // light khaki burlap strips hanging off both shoulders and upper arms: a shaggy, wider-than-a-rifleman outline from any side
        for(const sx of [-1,1])for(let i=0;i<5;i++){const s=mk(bx(.40,2.1-.2*i,.18),['#8f8a55','#6f7a3e','#9a8a5c'][i%3],sx*(cRx+.18+.10*(i%2)),.75-.12*i,1.0-.5*i,Cg);s.rotation.set(.2,0,sx*(.22+.08*i));}}
      // Sniper Hero: extra-long suppressed sniper barrel, folding bipod, oversized sniper scope with sunshade
      const br=mk(cy(.09,.09,1.8,7),'#191b1d',0,.05,5.4,rf);br.rotation.x=Math.PI/2;
      const sup=mk(cy(.18,.18,1.55,8),'#141618',0,.05,6.55,rf);sup.rotation.x=Math.PI/2;
      const sc=mk(cy(.20,.20,1.48,8),'#17191b',0,.44,1.05,rf);sc.rotation.x=Math.PI/2;
      const bl=mk(cy(.27,.20,.46,8),'#226272',0,.44,1.85,rf);bl.rotation.x=Math.PI/2;
      for(const sx of [-1,1])mk(cy(.05,.05,.85,5),'#1e2022',sx*.32,-.36,3.4,rf).rotation.z=sx*.32;
    }
    attach(B.head,H,HC);attach(B.chest,Cg,cp.clone());
    return useRifle(-.18,-1.0,.15,rq,isDemo?null:new THREE.Vector3(1.25,1.25,2.0));
  }
  if(kind==='champ'){
    // Elite Heavy Squad: snug dark tactical plate carrier, mag pouches, compact LMG (~1.2x scale), Altyn / FAST helmet
    const ol=(typeof CAMOX!=='undefined'&&CAMOX[fac]&&CAMOX[fac].m)||'#444c38';
    for(const sx of [-1,1]){mk(bx(.44,.52,1.18),'#2d3328',sx*(cRx+.14),.84,0,Cg);mk(bx(.46,.14,1.20),ol,sx*(cRx+.15),1.12,0,Cg);}
    mk(bx(2.05,1.52,1.20),'#262b22',0,.14,.06,Cg);
    // Compact front plate + triple ammo pouches + padded collar + compact battle pack
    mk(bx(2.15,1.65,.30),'#2d3327',0,.04,cMaxZ+.08,Cg);
    for(const px of [-.55,0,.55])mk(bx(.44,.64,.24),'#373d2f',px,-.34,cMaxZ+.24,Cg);
    mk(bx(.95,.22,.10),ol,0,.54,cMaxZ+.22,Cg);
    mk(cy(.98,1.12,.38,12),'#2f3529',0,1.40,.12,Cg);
    mk(bx(1.36,1.28,.72),'#353b2e',0,-.05,cMinZ-.40,Cg);mk(bx(1.22,.36,.24),'#2b3026',0,.48,cMinZ-.72,Cg);
    // Compact tactical light machine gun: olive ammo box, short brass link stub, fluted dark barrel, folded bipod
    mk(bx(.48,.52,.60),'#3f4a2e',-.18,-.52,1.25,rf);mk(bx(.20,.30,.24),'#a88a32',-.18,-.22,1.25,rf);
    mk(cy(.09,.09,1.55,8),'#1b1e1d',0,.04,3.4,rf).rotation.x=Math.PI/2;
    mk(bx(.09,.15,.48),'#181a19',0,.30,1.8,rf);for(const sx of [-1,1])mk(cy(.04,.04,.58,5),'#1e2022',sx*.24,-.26,3.1,rf).rotation.z=sx*.32;
    if(/^(RU|CN|KP)$/.test(fac)){
      // Altyn/Mashka heavy titanium helmet + wrap-around visor with eye slit
      mk(new THREE.SphereGeometry((rx+.08)*k,16,10,0,Math.PI*2,0,Math.PI*.54),'#30352b',0,.18,cz,H).scale.set(1,.92,1.06);
      mk(bx(1.56,.64,.22),'#222622',0,-.22,cz+rz+.05,H);mk(bx(1.06,.14,.10),'#101214',0,-.15,cz+rz+.16,H);
    }else if(fac==='TR'){
      mk(new THREE.SphereGeometry((rx+.07)*k,16,10,0,Math.PI*2,0,Math.PI*.48),'#7e1c26',.06,.24,cz,H).scale.set(1.05,.78,1.04);
      mk(bx(1.16,.24,.18),'#1c2329',0,.24,cz+rz+.05,H);
    }else{
      // Matte olive FAST helmet + compact dual-tube NVGs (no neon cyan glow)
      mk(new THREE.SphereGeometry((rx+.06)*k,16,10,0,Math.PI*2,0,Math.PI*.52),'#2b3026',0,.18,cz,H).scale.set(1,.90,1.05);
      mk(bx(.96,.15,.26),'#1d201c',0,.32,cz+rz+.04,H);
      for(const dx of [-.22,.22]){mk(cy(.095,.095,.46,8),'#1d201e',dx,.28,cz+rz+.20,H).rotation.x=Math.PI/2;
        mk(cy(.075,.075,.05,8),'#497e8d',dx,.28,cz+rz+.44,H).rotation.x=Math.PI/2;}
    }
    attach(B.head,H,HC);attach(B.chest,Cg,cp.clone());
    return useRifle(-.20,-1.35,.22,B._mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.12)),new THREE.Vector3(1.16,1.16,1.24));
  }
  if(kind==='medic'){
    // Realistic Combat Medic: olive ballistic helmet + regional medical patch (Red Cross / Red Crescent / Blue Star-Shield)
    const isCresc=/^(IR|RS|DW|RV|OB|TR|SA|PK|AE|EG)$/.test(fac||''),isIl=fac==='IL';
    const mc=isIl?'#1c5ec8':'#c62020';
    const putEmb=(x,y,z,sc,side)=>{
      if(isCresc){
        if(side){mk(bx(.07*sc,.26*sc,.08*sc),mc,x,y,z-.05*sc,Cg);mk(bx(.07*sc,.08*sc,.24*sc),mc,x,y-.08*sc,z+.02*sc,Cg);}
        else{mk(bx(.10*sc,.34*sc,.12*sc),mc,x-.09*sc,y,z,z===cz+rz+.04?H:Cg);mk(bx(.28*sc,.10*sc,.12*sc),mc,x,y-.11*sc,z,z===cz+rz+.04?H:Cg);mk(bx(.22*sc,.08*sc,.12*sc),mc,x-.02*sc,y+.12*sc,z,z===cz+rz+.04?H:Cg);}
      }else if(isIl){
        if(side){mk(bx(.07*sc,.24*sc,.24*sc),mc,x,y,z,Cg).rotation.x=Math.PI/4;mk(bx(.08*sc,.14*sc,.14*sc),'#e6e8e1',x,y,z,Cg).rotation.x=Math.PI/4;}
        else{const g=z===cz+rz+.04?H:Cg;mk(bx(.32*sc,.32*sc,.12*sc),mc,x,y,z,g).rotation.z=Math.PI/4;mk(bx(.20*sc,.20*sc,.13*sc),'#e6e8e1',x,y,z,g).rotation.z=Math.PI/4;}
      }else{
        if(side){mk(bx(.07*sc,.28*sc,.09*sc),mc,x,y,z,Cg);mk(bx(.07*sc,.09*sc,.28*sc),mc,x,y,z,Cg);}
        else{const g=z===cz+rz+.04?H:Cg;mk(bx(.36*sc,.11*sc,.12*sc),mc,x,y,z,g);mk(bx(.11*sc,.36*sc,.12*sc),mc,x,y,z,g);}
      }
    };
    mk(new THREE.SphereGeometry((rx+.06)*k,16,10,0,Math.PI*2,0,Math.PI*.53),'#3c4335',0,.18,cz,H).scale.set(1,.90,1.05);
    mk(bx(.48,.44,.10),'#e6e8e1',0,.34,cz+rz+.02,H);
    putEmb(0,.34,cz+rz+.04,.85,false);
    // Snug tactical vest + modest chest trauma IFAK patch + clean shoulder medical brassards
    mk(bx(1.98,1.50,1.16),'#33392e',0,.12,.06,Cg);
    mk(bx(2.04,1.38,.26),'#3c4236',0,.04,cMaxZ+.06,Cg);
    mk(bx(.78,.68,.12),'#e6e5de',0,.26,cMaxZ+.20,Cg);
    putEmb(0,.26,cMaxZ+.22,1.35,false);
    for(const sx of [-1,1]){mk(bx(.20,.44,.64),'#e6e5de',sx*(cRx+.08),.55,0,Cg);
      putEmb(sx*(cRx+.17),.55,0,1,true);}
    // Compact olive-tan medical aid rucksack + neat trauma flap
    mk(bx(1.36,1.52,.78),'#575946',0,-.02,cMinZ-.42,Cg);
    mk(bx(.76,.74,.10),'#e6e5de',0,.10,cMinZ-.82,Cg);
    putEmb(0,.10,cMinZ-.84,1.35,false);
    attach(B.head,H,HC);attach(B.chest,Cg,cp.clone());
    return useRifle(-.26,-1.18,.08,B._mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.35)));
  }
  if(kind==='sapper'){
    // Heavy EOD vest & collar + hi-vis amber brow band & collar trim + flip-down visor + mine detector coil wand + yellow wire spool
    mk(new THREE.SphereGeometry((rx+.10)*k,14,8,0,Math.PI*2,0,Math.PI*.54),'#383d2c',0,.18,cz,H).scale.set(1,.92,1.08);
    mk(bx(1.54,.64,.16),'#224c5e',0,.06,cz+rz+.14,H);mk(bx(1.64,.20,.26),'#ee9e1a',0,.36,cz+rz+.15,H);
    mk(bx(1.88,1.55,.32),'#262920',0,.08,cMaxZ+.12,Cg);mk(bx(1.50,.22,.12),'#ee9e1a',0,.52,cMaxZ+.26,Cg);
    mk(cy(1.08,1.28,.54,12),'#4d4a36',0,1.45,.1,Cg);mk(cy(1.12,1.16,.14,12),'#ee9e1a',0,1.62,.1,Cg);
    mk(bx(1.75,2.05,.90),'#363829',0,-.1,cMinZ-.48,Cg);
    const sp=mk(cy(.48,.48,.44,10),'#f0a21c',.68,-.1,cMinZ-.98,Cg);sp.rotation.z=Math.PI/2;
    // entrenching shovel slung diagonally on the pack, blade up past the shoulder (engineer outline)
    mk(cy(.08,.08,3.6,5),'#5a4128',-.50,1.0,cMinZ-1.02,Cg).rotation.z=.28;mk(bx(.95,1.15,.12),'#4a4d44',-1.02,2.95,cMinZ-1.02,Cg).rotation.z=.28;
    // Mine detector wand extending forward-down from right hand to circular search coil disc
    const wd=new THREE.Group(),wq=B._mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.58));
    mk(bx(.24,.28,.55),'#222520',0,0,0,wd);mk(cy(.06,.06,4.2,6),'#1a1c1a',0,0,2.1,wd).rotation.x=Math.PI/2;
    mk(cy(.82,.82,.14,14),'#242823',0,-.12,4.3,wd);mk(cy(.60,.60,.16,12),'#f0a61c',0,-.12,4.3,wd);
    attach(B.chest,wd,cp.clone().add(V(-.82*k,-1.05*k,1.4*k)),wq);wd.scale.multiplyScalar(1.5);wd.updateMatrixWorld(true);
    attach(B.head,H,HC);attach(B.chest,Cg,cp.clone());
    const TR=wd.localToWorld(new THREE.Vector3(0,0,.3*k)),TL=cp.clone().add(V(.6*k,-.9*k,1.2*k));
    const PR=hand('R',TR,V(-.5,-1,-.2),V(1,0,0)),PL=hand('L',TL,V(.6,-1,-.2),V(-1,0,0));
    solCurl(B,'R',1.0);solCurl(B,'L',.7);return{TR,TL,PR,PL};
  }
  if(kind==='mortar'){
    // Heavy angled mortar tube over shoulder + wide circular/ribbed mortar baseplate + dark tactical rig + spare round
    mk(bx(1.75,1.30,.24),'#262922',0,.10,cMaxZ+.10,Cg);
    mk(bx(1.55,1.85,.78),'#343828',0,-.1,cMinZ-.42,Cg);
    const bp=mk(cy(1.08,1.08,.22,8),'#272a26',.05,0,cMinZ-.86,Cg);bp.rotation.x=Math.PI/2;
    mk(bx(1.90,.24,.12),'#5c6158',.05,0,cMinZ-.96,Cg);mk(bx(.24,1.90,.12),'#5c6158',.05,0,cMinZ-.96,Cg);
    const mt=mk(cy(.35,.37,4.35,10),'#464f38',-.75,.95,cMinZ-.45,Cg);mt.rotation.set(-.28,0,.22);
    const mr=mk(cy(.41,.41,.28,10),'#222421',-1.20,2.85,cMinZ-.98,Cg);mr.rotation.set(-.28,0,.22);
    const sr=mk(cy(.24,.24,2.3,8),'#555c3e',.72,.35,cMinZ-.62,Cg);sr.rotation.z=-.18;
    mk(cy(.27,.27,.24,8),'#eab82c',.84,1.05,cMinZ-.62,Cg).rotation.z=-.18;
    attach(B.chest,Cg,cp.clone());
    return useRifle();
  }
  if(kind==='recon'||kind==='fpvt'){
    const isFPV=kind==='fpvt';
    // Recon UAV / FPV Drone Operator: quadcopter pack + glowing chest tablet/controller + shoulder whip + FPV goggles on fpvt
    mk(bx(1.65,1.25,.24),'#222620',0,.10,cMaxZ+.10,Cg);
    mk(bx(1.55,1.88,.74),'#2e3326',0,-.08,cMinZ-.40,Cg);
    const dz=cMinZ-.86;
    for(const dg of [-.75,.75]){const arm=mk(bx(2.35,.15,.16),'#202224',0,.15,dz,Cg);arm.rotation.z=dg;}
    mk(bx(.58,.80,.30),isFPV?'#484f36':'#1c1e20',0,.15,dz,Cg);
    if(isFPV){
      // Kamikaze FPV drone with vivid orange rotor guards + underslung explosive charge + pilot goggles on head
      for(const [dx,dy] of [[-.82,.97],[.82,.97],[-.82,-.67],[.82,-.67]]){const rg=mk(cy(.45,.45,.14,12),'#9a4ce0',dx,dy,dz-.08,Cg);rg.rotation.x=Math.PI/2;
        const hd=mk(cy(.22,.22,.18,8),'#e0c2ff',dx,dy,dz-.12,Cg);hd.rotation.x=Math.PI/2;}
      mk(cy(.24,.24,.88,8),'#4b5634',0,.10,dz-.28,Cg);
      mk(bx(1.30,.40,.30),'#1a1d20',0,.10,cz+rz+.14,H);
      for(const ex of [-.34,.34])mk(cy(.16,.16,.14,8),'#2ee0e8',ex,.10,cz+rz+.28,H).rotation.x=Math.PI/2;
    }else{
      for(const [dx,dy] of [[-.82,.97],[.82,.97],[-.82,-.67],[.82,-.67]]){const rg=mk(cy(.44,.44,.14,12),'#2c3034',dx,dy,dz-.08,Cg);rg.rotation.x=Math.PI/2;
        const hd=mk(cy(.22,.22,.18,8),'#28d6b8',dx,dy,dz-.12,Cg);hd.rotation.x=Math.PI/2;}
    }
    // Glowing chest controller tablet
    const tb=mk(bx(1.10,.76,.12),'#181a1c',0,.32,cMaxZ+.16,Cg);tb.rotation.x=-.45;
    const sc=mk(bx(.92,.58,.08),isFPV?'#c47cff':'#38f0dc',0,.34,cMaxZ+.20,Cg);sc.rotation.x=-.45;
    mk(cy(.025,.018,1.35,5),'#151715',.82,1.10,cMinZ-.2,Cg);
    if(isFPV){
      // FPV pilot: big radio controller held up at chest height with two tall antennas (no rifle) - reads as "drone pilot" from the air
      const cl=new THREE.Group();mk(bx(1.55,.30,.92),'#1d2024',0,0,0,cl);mk(bx(1.20,.06,.60),'#b45cff',0,.18,-.04,cl);
      for(const sx of [-1,1]){const an=mk(cy(.05,.04,1.7,5),'#141517',sx*.62,.85,-.30,cl);an.rotation.z=-sx*.18;mk(new THREE.SphereGeometry(.10*k,6,4),'#b45cff',sx*.78,1.68,-.30,cl);
        mk(cy(.16,.16,.16,8),'#2c3034',sx*.42,.20,.12,cl);}
      attach(B.chest,cl,cp.clone().add(V(0,-.45*k,2.25*k)),B._mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-.25)));
      if(H.children.length)attach(B.head,H,HC);attach(B.chest,Cg,cp.clone());
      const PR=hand('R',cp.clone().add(V(-.62*k,-.50*k,2.25*k)),V(-.6,-1,-.2),V(0,-1,0)),PL=hand('L',cp.clone().add(V(.62*k,-.50*k,2.25*k)),V(.6,-1,-.2),V(0,-1,0));
      solCurl(B,'R',.6);solCurl(B,'L',.6);return{TR:cp,TL:cp,PR,PL};
    }
    // recon: tall radio whip with a tip marker (relay operator)
    mk(cy(.035,.02,3.2,5),'#151715',-.62,1.95,cMinZ-.55,Cg);mk(new THREE.SphereGeometry(.09*k,6,4),'#fff02a',-.62,3.55,cMinZ-.55,Cg);
    if(H.children.length)attach(B.head,H,HC);
    attach(B.chest,Cg,cp.clone());
    return useRifle(-.22,-1.08,.12);
  }
  if(kind==='officer'||kind==='commissar'){
    const isCom=kind==='commissar';
    const capC=isCom?'#463228':(fac==='RU'||fac==='UA'?'#485436':'#384632');
    const bandC=isCom?'#c82226':'#1f231e',epC=isCom?'#d6262a':'#ecc240',coatC=isCom?'#2e1e1a':'#22271f';
    // Peaked service cap strictly sculpted inside <= crownY (.85*k) -> EXACT 13.0 height!
    mk(new THREE.CylinderGeometry((rx+.12)*k,(rx+.02)*k,.34*k,14),'#1e211d',0,.28,cz,H);
    mk(new THREE.CylinderGeometry((rx+.15)*k,(rx+.10)*k,.22*k,14),capC,0,.52,cz,H);
    mk(new THREE.SphereGeometry((rx+.08)*k,12,6,0,Math.PI*2,0,Math.PI*.35),capC,0,.56,cz,H).scale.set(1,.24,1.06);
    mk(bx(.98,.08,.56),'#141618',0,.14,cz+rz+.18,H).rotation.x=.22;
    mk(bx(1.20,.13,1.28),bandC,0,.24,cz+.18,H);
    mk(bx(.24,.24,.08),'#eec646',0,.44,cz+rz+.06,H);
    // Dark coat overlay + high-contrast gold/crimson shoulder epaulettes + Sam Browne cross belt + binoculars
    mk(bx(1.70,1.45,.22),coatC,0,.05,cMaxZ+.08,Cg);
    for(const sx of [-1,1]){mk(bx(.58,.15,.44),epC,sx*(cRx-.15),1.38,0,Cg);mk(bx(.24,.18,.46),'#eec848',sx*(cRx-.08),1.42,0,Cg);}
    mk(bx(.25,1.98,.12),'#4d301e',0,.35,cMaxZ+.12,Cg).rotation.z=.65;
    for(const dx of [-.20,.20])mk(cy(.16,.20,.58,8),'#181a1c',dx,.48,cMaxZ+.28,Cg).rotation.x=Math.PI/2-.2;
    mk(bx(.36,.14,.14),'#161816',0,.50,cMaxZ+.28,Cg);
    // command kit (not height): back radio set, a command pennant on a short staff (top stays below the head crown), sidearm holster
    {const fl=isCom?'#d6262a':((typeof CAMOX!=='undefined'&&CAMOX[fac]&&CAMOX[fac].t)||'#e8c040'),bz=cMinZ-.42;
      mk(bx(1.20,1.40,.62),'#2b2f26',0,.20,bz,Cg);mk(bx(.90,.16,.10),fl,0,.62,bz-.32,Cg);
      mk(cy(.045,.045,4.1,5),'#2a241c',.55,2.10,bz-.20,Cg);mk(bx(.06,.95,1.30),fl,.55,3.55,bz-.86,Cg);mk(bx(.07,.22,1.32),'#f2f0e6',.55,3.18,bz-.86,Cg);
      mk(bx(.32,.60,.46),'#3a2a1c',-(cRx-.05),-1.25,.25,Cg);}
    attach(B.head,H,HC);attach(B.chest,Cg,cp.clone());
    return useRifle();
  }
  if(kind==='guer'||kind==='saka'){
    if(kind==='guer'){
      for(let i=0;i<7;i++){const t=i/6,ax=(t-.5)*2.0,ay=1.15-t*1.9;
        mk(bx(.24,.34,.20),'#2a221b',ax,ay,cMaxZ+.08,Cg);mk(cy(.05,.05,.30,5),'#e6bc38',ax,ay,cMaxZ+.17,Cg);}
    }else{
      mk(bx(1.62,1.15,.20),'#2c3024',0,.08,cMaxZ+.08,Cg);
      for(const dx of [-.48,.48])mk(cy(.20,.20,.54,7),'#4e5638',dx,.25,cMaxZ+.20,Cg);
    }
    attach(B.chest,Cg,cp.clone());
    return useRifle();
  }
  return useRifle();
}
function newSoldierKit(m,fac,kind,key,vr){vr=vr|0;const inner=m.userData.inner;if(!inner)return;m.updateWorldMatrix(true,true);const mq=new THREE.Quaternion();m.getWorldQuaternion(mq);const V=(x,y,z)=>new THREE.Vector3(x,y,z).applyQuaternion(mq);const B={_mq:mq};inner.traverse(o=>{if(o.isBone)B[o.name]=o;});if(!B.head||!B.chest||!B.hips)return;
  const hp=new THREE.Vector3().setFromMatrixPosition(B.head.matrixWorld),hv=new THREE.Vector3().setFromMatrixPosition(B.hips.matrixWorld),k=Math.max(.5,(hp.y-hv.y)/5.2);
  const cp=new THREE.Vector3().setFromMatrixPosition(B.chest.matrixWorld);
  // Rifle at low-ready across the body, muzzle a little down. Its frame: the soldier's (faces +z, its left is +x) pitched.
  const rq=mq.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),.16));
  const attach=(bone,obj,wp,q)=>{const bq=new THREE.Quaternion(),ws=new THREE.Vector3();bone.getWorldQuaternion(bq);bone.getWorldScale(ws);const p=wp.clone();bone.worldToLocal(p);obj.position.copy(p);obj.quaternion.copy(bq.invert().multiply(q||mq));obj.scale.set(1/ws.x,1/ws.y,1/ws.z);obj.userData.gear=1;bone.add(obj);};
  const palm=sd=>{const ha=B['hand'+sd],mid=B[(sd==='R'?'Right':'Left')+'HandMiddle1'];const p=mid?mid.position.clone().multiplyScalar(.5):new THREE.Vector3(0,ha.position.length()*.17,0);p.z+=p.length()*.25;return p;};
  const hand=(sd,T,pole,face)=>{const ha=B['hand'+sd];if(!ha||!B['arm'+sd]||!B['forearm'+sd])return;const P=palm(sd),W=T.clone(),c=new THREE.Vector3();
    for(let i=0;i<6;i++){solArm(B,sd,W,pole);solTwist(ha,face);c.copy(P).applyMatrix4(ha.matrixWorld);W.add(T.clone().sub(c));}return P;};
  if(kind==='spy'){spyKit(B,attach,hand,hp,hv,cp,V,k);mergeGear(B,key+'|spy|'+k.toFixed(3));return;}
  if(kind==='ldr'){leaderKit(B,attach,hand,hp,hv,cp,V,k,fac);mergeGear(B,key+'|ldr|'+(LDRLOOK[fac]?fac:'IR')+'|'+k.toFixed(3));return;}
  const rf=solRifle(k);
  const eq=solRoleEquip(B,attach,hand,hp,hv,cp,V,k,fac,kind,rf,rq,vr,key);
  {const s=ROLE_BULK[kind],G=B._cg;if(s&&G&&G.parent){const zb=(key==='sol_m'?-1.14:key==='sol_w'?-1.15:-1.10)*k,ay=.2*k;
    for(const c of G.children)if(c.position.z<zb-.12*k){c.position.set(c.position.x*s,ay+(c.position.y-ay)*s,zb+(c.position.z-zb)*s);c.scale.multiplyScalar(s);}}}
  {const lc=p=>B.chest.worldToLocal(p.clone());m.userData.rg={b:B.chest,k,g:lc(eq.TR),f:lc(eq.TL),pR:eq.PR,pL:eq.PL};}
  if(fac==='DW'&&!OWNHEAD.test(kind)){const H=new THREE.Group(),Ps=[],Cs=[],Ix=[],c=new THREE.Color();
    const mixC=(a,b,t)=>{const q=lin(a).lerp(lin(b),Math.max(0,Math.min(1,t)));return '#'+q.clone().convertLinearToSRGB().getHexString();};
    const mkS=(nu,nv,fn,fl)=>{Ps.length=0;Cs.length=0;Ix.length=0;
      for(let j=0;j<=nv;j++){const v=j/nv;for(let i=0;i<=nu;i++){const q=fn(i/nu,v);Ps.push(q[0]*k,q[1]*k,q[2]*k);c.copy(lin(q[3]));Cs.push(c.r,c.g,c.b);}}
      for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d0=a+(nu+1),d=d0+1;if(fl)Ix.push(a,d0,b,b,d0,d);else Ix.push(a,b,d0,b,d,d0);}
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(Ps,3));g.setAttribute('color',new THREE.Float32BufferAttribute(Cs,3));g.setIndex(Ix);g.computeVertexNormals();
      H.add(new THREE.Mesh(g,gearMat('#ffffff')));};
    // Sculpted desert keffiyeh/shemagh hugging measured sol_m skull (cz=.20, rx=.74, rz=.94) + snug agal band + shoulder drape
    mkS(24,9,(u,v)=>{const th=u*Math.PI*2,fr=Math.max(0,Math.cos(th)),ph=v*Math.PI*.5,rp=Math.cos(ph);
      const yb=.12-(1-fr)*.82-.10*Math.sin(th*2),y=yb+Math.sin(ph)*(.76+(1-fr)*.36);
      const fl=1+.022*Math.sin(th*8+v*3)*Math.sin(v*Math.PI),chk=((Math.floor(u*24)+Math.floor(v*9))&1)?.12:0;
      return[Math.sin(th)*rp*.87*fl,y,.20+Math.cos(th)*rp*1.00*fl,mixC('#e2d4bc','#a8583c',.20*(1-v)+chk)];},false);
    mkS(22,4,(u,v)=>{const th=u*Math.PI*2,pv=(v-.5)*Math.PI*2;
      return[Math.sin(th)*(.82+.045*Math.cos(pv)),.28+.05*Math.sin(pv),.20+Math.cos(th)*(.94+.045*Math.cos(pv)),mixC('#171514','#332e2b',.4+.6*Math.max(0,Math.cos(pv)))];},false);
    mkS(10,6,(u,v)=>{const th=.68+u*1.10,y=-.25-v*1.32,r=.82+.22*v;
      return[-Math.sin(th)*r,y,.20-Math.cos(th)*(r*.90)+.06*Math.sin(u*Math.PI),mixC('#d4c4a8','#9a6e54',v*.5+.15*Math.sin(u*Math.PI*3))];},false);
    attach(B.head,H,hp.clone().add(V(0,1.35*k,0)));}
  addKitVariant(B,attach,hp,cp,V,k,fac,vr,mq,key,kind);
  mergeGear(B,key+'|'+fac+'|'+kind+'|'+k.toFixed(3)+'|v'+vr);}
// Massive columns: every soldier was 7 skinned meshes (rifle, magazine and uniform parts, one per material colour) plus
// 3 kit meshes on its bones - 10 draw calls per soldier in every pass (picture + shadow), ~30 per squad. They are merged
// into ONE skinned, vertex-coloured mesh per soldier (kit rides its bone as a rigidly skinned part), so a squad costs 3.
// The merged shape is built once per nation / team colour / unit type and shared by every soldier that looks the same.
// ---- Infiltrator (spy): a plain-clothes operative, not a rifleman (Abdullah 2026-11-11 "Make them look like actual spies") ----
// Same soldier body and skeleton as everyone else (so it walks, merges and is drawn exactly like other infantry: ONE skinned
// mesh, shapes shared by every spy of the same look), but: no rifle, no helmet, no combat kit; the uniform is re-painted in
// civilian colours (spyPaint, by which bone a vertex follows) and a few code-made props say "spy". One look (Abdullah 2026-11-12
// "Go with B"): long plain coat + scarf, binoculars at the eyes. View only: nothing here touches the simulation.
const SPYC={top:'#6d6455',arm:'#6d6455',fore:'#6d6455',leg:'#2c2d31',shoe:'#1d1b19',hair:'#241c15'};
const SPYSKIN='#b98a66';
function spyKit(B,attach,hand,hp,hv,cp,V,k){const HC=hp.clone().add(V(0,1.35*k,0)),C=SPYC,H=new THREE.Group(),Cg=new THREE.Group(),Hp=new THREE.Group();
  const mk=(geo,col,x,y,z,g)=>{const o=new THREE.Mesh(geo,gearMat(col));o.position.set(x*k,y*k,z*k);g.add(o);return o;};
  const box=(w,h,d)=>new THREE.BoxGeometry(w*k,h*k,d*k),at=(x,y,z)=>HC.clone().add(V(x*k,y*k,z*k)),hip=(x,y,z)=>hv.clone().add(V(x*k,y*k,z*k));
  // bare head: hair (or the cap) covers where the helmet was
  {const d=mk(new THREE.SphereGeometry(1.0*k,12,7,0,Math.PI*2,0,Math.PI*.55),C.hair,0,.12,-.05,H);d.scale.set(1,.95,1.1);}
  {{const t=mk(new THREE.TorusGeometry(.98*k,.3*k,6,12),'#8a2f2a',0,-1.25,.05,H);t.rotation.x=Math.PI/2;}mk(box(.6,1.9,.22),'#8a2f2a',.4,-2.3,.95,H);/* scarf + hanging end */
    for(const x of[-.34,.34]){const c=mk(new THREE.CylinderGeometry(.3*k,.36*k,1.0*k,8),'#15161a',x,-.5,1.5,H);c.rotation.x=Math.PI/2;}mk(box(.5,.3,.4),'#15161a',0,-.5,1.3,H);/* binoculars at the eyes */
    const sk=mk(new THREE.CylinderGeometry(1.5*k,1.95*k,3.3*k,12,1,true),C.top,0,-1.45,0,Hp);sk.scale.z=.82;mk(box(.16,3.2,.1),'#4b4438',0,-1.45,1.52,Hp);/* long coat below the waist, front seam */
    {const T=new THREE.Group(),t=mk(new THREE.CylinderGeometry(1.42*k,1.62*k,4.1*k,12,1,true),C.top,0,0,0,T);t.scale.z=.9;mk(box(.16,4.0,.1),'#4b4438',0,0,1.42,T);const b=mk(new THREE.CylinderGeometry(1.66*k,1.66*k,.34*k,12,1,true),'#3b352c',0,-1.75,0,T);b.scale.z=.9;attach(B.chest,T,hip(0,2.25,.12));}/* the coat's body: closed front, belt */
    hand('R',at(-.8,-.62,1.55),V(-1,-.8,.2),V(1,0,0));solCurl(B,'R',.9);hand('L',at(.8,-.62,1.55),V(1,-.8,.2),V(-1,0,0));solCurl(B,'L',.9);}
  if(H.children.length)attach(B.head,H,HC);if(Cg.children.length)attach(B.chest,Cg,cp.clone().add(V(0,.2*k,0)));if(Hp.children.length)attach(B.hips,Hp,hv.clone());}
// ---- The two leader figures (Abdullah 2026-11-13 "Make the ayatollah and dear leader more realistic and human looking") ----
// Same soldier body and skeleton as the infantry (so they walk, merge and draw like any soldier: ONE skinned mesh each,
// shared by every leader of the same look), re-painted (spyPaint with the colours below) and dressed in code-made clothes
// that ride the bones. Both are FICTIONAL, generic people of their role - never the likeness of any real person: no
// spectacles, no signature hairstyle, no real faces or names. View only: nothing here touches the simulation.
//  Ayatollah (IR / RS / DW): an elderly senior cleric - black wrapped turban, full grey-white beard, a long light qaba robe
//  under an open dark aba cloak with a thin gold edge, hands folded in front holding prayer beads.
//  Dear Leader (KP): a middle-aged head of state - dark high-collared tunic suit, neat short dark hair,
//  small gold collar stars, arms at his sides, upright.
// (face and hands keep the soldier model's own skin texture: C.keep)
const _lkM=(top,leg,hair,skin,hg,hb,tie,br,gl,as,opt)=>{
  const o=opt||{},c={top,arm:top,fore:top,leg,shoe:'#151414',keep:['skin','head'],untex:['shoe','leg','fore','head'],fold:.28,hair2:hair,tuck:1,sq:{dz:.22,r:.84,hy:.05}};
  if(as)c.asian=1;if(o.bald)c.bald=o.bald;if(o.tuckArm)c.tuckArm=1;return{c,skin,hg,hb,tie,br:br||0,gl:gl||0,opt:o};
};
const LDRLOOK={
  IR:{c:{top:'#4e3628',arm:'#4e3628',fore:'#4e3628',leg:'#30343a',shoe:'#1a1714',keep:['skin','head'],untex:['shoe','leg','fore','head'],fold:.3,hair2:'#2a2828',tuck:1,tuckArm:1,sq:{dz:.22,r:.82,hy:.14}},skin:'#cfa382',opt:{glStyle:'wire'}},
  RS:{c:{top:'#33251c',arm:'#33251c',fore:'#33251c',leg:'#2a2926',shoe:'#191614',keep:['skin','head'],untex:['shoe','leg','fore','head'],fold:.3,hair2:'#dbd9d2',tuck:1,tuckArm:1,sq:{dz:.22,r:.82,hy:.14}},skin:'#cca07e'},
  DW:{c:{top:'#788088',arm:'#788088',fore:'#788088',leg:'#cfd6df',shoe:'#1d1b18',keep:['skin','head'],untex:['shoe','leg','fore','head'],fold:.3,hair2:'#161519',tuck:1,tuckArm:1,sq:{dz:.22,r:.84,hy:.04}},skin:'#c99a74'},
  RV:{c:{top:'#2b2e34',arm:'#2b2e34',fore:'#2b2e34',leg:'#23252a',shoe:'#161514',keep:['skin','head'],untex:['shoe','leg','fore','head'],fold:.3,hair2:'#171619',tuck:1,tuckArm:1,sq:{dz:.22,r:.83,hy:.05}},skin:'#c2926e'},
  OB:{c:{top:'#1d2026',arm:'#1d2026',fore:'#1d2026',leg:'#181b20',shoe:'#121214',keep:['skin','head'],untex:['shoe','leg','fore','head'],fold:.28,hair2:'#aba8a2',tuck:1,tuckArm:1,bald:2,sq:{dz:.22,r:.85,hy:.05}},skin:'#cfa07c',opt:{cuff:'white'}},
  US:_lkM('#1f2c42','#192336','#92908c','#dfb596','none','#d8dde4','#eef2f7',0,0,0,{shirt:'#eef2f7',tieCol:'#151922',sbCol:'#2b3d5c',sbStar:'silver',wings:'silver',medals:'heavy',cuff:'none'}),
  GB:_lkM('#2a3442','#212935','#8b7e72','#e2baa0','none','#c9a84c','#b8c6d4',0,0,0,{bald:1,shirt:'#b8c6d4',tieCol:'#161a20',aig:1,sbCol:'#222c38',sbStar:'gold',medals:'med',cuff:'raf'}),
  FR:_lkM('#192336','#141c2c','#4a4744','#dfb69a','none','#d4b154','#f0f3f7',0,0,0,{bald:1,shirt:'#f0f3f7',tieCol:'#141820',sbCol:'#192336',sbStar:'gold',medals:'med',cuff:'gold'}),
  DE:_lkM('#8d9296','#4e5256','#a6a4a0','#e2bca2','none','#d8dde4','#d4e0ec',0,'#464440',0,{shirt:'#d4e0ec',tieCol:'#2a2e34',ctab:'#b82924',sbCol:'#82878c',sbStar:'silver',medals:'med',cuff:'none',glStyle:'wire'}),
  IL:_lkM('#aeb5a8','#5a6054','#5a5856','#d6ab8c','none','#d0d4d8','#aeb5a8',0,0,0,{field:1,open:1,shirt:'#aeb5a8',tieCol:null,sbCol:'#1f2320',sbStar:'silver',medals:'none',cuff:'none'}),
  UA:_lkM('#5d6448','#4a503a','#7a7568','#dfb79a','none','#d8b84e','#464c34',0,0,0,{bald:1,field:1,open:1,camo:['#7b7d5c','#3c422c'],shirt:'#464c34',tieCol:null,sbCol:'#4b5239',sbStar:'gold',medals:'none',cuff:'none'}),
  RU:_lkM('#435640','#324130','#b4b2ac','#dfc0a8','none','#dfb954','#7f8e76',0,0,0,{shirt:'#7f8e76',tieCol:'#2d3a2c',ctab:'#b32626',sbCol:'#d8b654',sbStar:'gold',medals:'heavy',cuff:'gold'}),
  CN:_lkM('#364940','#293831','#1d1c20','#e4c09c','none','#d4af4a','#c4bca2',0,0,1,{bald:2,shirt:'#c4bca2',tieCol:'#2e4038',sbCol:'#d4af4a',sbStar:'gold',medals:'pla',cuff:'gold'}),
  KP:{c:{top:'#22262d',arm:'#22262d',fore:'#22262d',leg:'#1e2127',shoe:'#111214',keep:['skin','head'],untex:['shoe','leg','fore','head'],fold:.28,hair2:'#151418',tuck:1,tuckArm:1,asian:1,sq:{dz:.24,r:.88,hy:.02}},skin:'#e4c19a',opt:{glStyle:'rect'}},
  IN:_lkM('#2c3329','#22281f','#b8b6b2','#c48e68','cap','#8c2428','#d8d5cc',3,0,0,{gVisor:1,belt:1,shirt:'#d8d5cc',tieCol:'#262d24',ctab:'#8c2428',aig:1,sbCol:'#8c2428',sbStar:'gold',medals:'heavy',cuff:'gold'}),
  JP:_lkM('#1e2d48','#162238','#252529','#e4c2a2','none','#d8dde4','#eef2f7',0,0,1,{shirt:'#eef2f7',tieCol:'#162034',sbCol:'#1a273e',sbStar:'silver',wings:'gold',medals:'heavy',cuff:'gold'}),
  KR:_lkM('#6684ad','#263448','#222328','#e2be9e','none','#d2ae4a','#6684ad',0,0,1,{open:1,shirt:'#6684ad',tieCol:'#1d2a42',sbCol:'#1d2a42',sbStar:'gold',medals:'med',cuff:'none'}),
  PK:_lkM('#6b6b52','#52523e','#1f1d1c','#c8946e','cap','#a62328','#ebe8e0',3,0,0,{gVisor:1,belt:1,shirt:'#ebe8e0',tieCol:'#2d3228',ctab:'#a62328',sash:'#1d5e34',sbCol:'#a62328',sbStar:'gold',medals:'heavy',cuff:'gold'}),
  SA:_lkM('#a89d86','#8c816c','#5e5955','#cda07c','beret','#cfd6e2','#b8ac94',1,'#6b6e74',0,{beretCol:'#223a78',field:1,open:1,camo:['#c8bfa8','#6e624e'],shirt:'#b8ac94',tieCol:null,sbCol:'#2b2b2e',sbStar:'silver',medals:'none',cuff:'none',glStyle:'wire'}),
  AE:_lkM('#22416e','#1a3256','#cbc9c4','#cfa27e','none','#b42828','#c2d6ec',1,'#23201e',0,{shirt:'#c2d6ec',tieCol:'#182a48',ctab:'#b42828',sbCol:'#b42828',sbStar:'gold',wings:'gold',medals:'med',cuff:'gold',glStyle:'round'}),
  TR:_lkM('#3d3e30','#2e2f24','#5a5957','#d9ac8a','none','#b02626','#d4ccb8',0,'#4b4844',0,{shirt:'#d4ccb8',tieCol:'#2a2c22',ctab:'#b02626',sbCol:'#323328',sbStar:'gold',medals:'med',cuff:'gold',glStyle:'rect'}),
  EG:_lkM('#b8ad94','#968b72','#454340','#ce9e7a','cap','#8c2624','#f0ede4',3,0,0,{gVisor:1,belt:1,shirt:'#f0ede4',tieCol:'#363a2c',ctab:'#8c2624',sbCol:'#8c2624',sbStar:'gold',wings:'gold',medals:'heavy',cuff:'gold'})
};
function leaderKit(B,attach,hand,hp,hv,cp,V,k,fac){
  const DL=fac==='KP',lf=LDRLOOK[fac]?fac:'US',L=LDRLOOK[lf];
  const HC=hp.clone().add(V(0,1.35*k,0)),H=new THREE.Group(),Cg=new THREE.Group(),Hp=new THREE.Group();
  const mk=(geo,col,x,y,z,g)=>{const o=new THREE.Mesh(geo,gearMat(col));o.position.set(x*k,y*k,z*k);g.add(o);return o;};
  const box=(w,h,d)=>new THREE.BoxGeometry(w*k,h*k,d*k),sph=(r,ws,hs)=>new THREE.SphereGeometry(r*k,ws||12,hs||8),hip=(x,y,z)=>hv.clone().add(V(x*k,y*k,z*k));
  const ss=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t);};
  const mkSurf=(nu,nv,fn,flip,g)=>{const P=[],C=[],I=[],c=new THREE.Color();
    for(let j=0;j<=nv;j++){const v=j/nv;for(let i=0;i<=nu;i++){const q=fn(i/nu,v);P.push(q[0]*k,q[1]*k,q[2]*k);c.copy(lin(q[3]));C.push(c.r,c.g,c.b);}}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+1,d0=a+(nu+1),d=d0+1;if(flip)I.push(a,d0,b,b,d0,d);else I.push(a,b,d0,b,d,d0);}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.setIndex(I);geo.computeVertexNormals();
    const o=new THREE.Mesh(geo,gearMat('#ffffff'));g.add(o);return o;};
  const mixC=(a,b,t)=>{const c=lin(a).lerp(lin(b),Math.max(0,Math.min(1,t)));return '#'+c.clone().convertLinearToSRGB().getHexString();};
  const addFrame=(col,th,style)=>{
    const zf=1.23,ye=-.20;
    mk(box(.15,th,th),col,0,ye+.02,zf+.01,H);
    for(const sd of[-1,1]){
      const cx=sd*.29;
      if(style==='round'){
        const rg=new THREE.TorusGeometry(.165*k,th*.52*k,5,14);
        const rm=mk(rg,col,cx,ye,zf,H);rm.scale.set(1.12,.88,1);
      }else{
        const hw=style==='wire'?.195:.205,hh=style==='wire'?.095:.105;
        mk(box(hw*2,th,th),col,cx,ye+hh,zf,H);
        mk(box(hw*2,th*.92,th),col,cx,ye-hh,zf,H);
        mk(box(th,hh*2,th),col,cx-sd*hw,ye,zf,H);
        mk(box(th,hh*2,th),col,cx+sd*hw,ye,zf,H);
      }
      const tm=mk(box(th,th*.92,.82),col,sd*.64,ye+.03,.82,H);tm.rotation.y=-sd*.30;
    }
  };
  const fitSleeves=(col,r0,r1,len,cuffCol,cuffH)=>{
    for(const sd of['R','L'])if(B['forearm'+sd]&&B['hand'+sd]){
      const fb=B['forearm'+sd];fb.updateWorldMatrix(true,true);
      const fa=new THREE.Vector3().setFromMatrixPosition(fb.matrixWorld),hb=new THREE.Vector3().setFromMatrixPosition(B['hand'+sd].matrixWorld);
      const dir=hb.clone().sub(fa).normalize(),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
      attach(fb,new THREE.Mesh(new THREE.CylinderGeometry(r0*k,r1*k,len*k,12),gearMat(col)),hb.clone().addScaledVector(dir,-(len*.42)*k),q);
      if(cuffCol)attach(fb,new THREE.Mesh(new THREE.CylinderGeometry((r0*.98)*k,(r0*1.02)*k,(cuffH||.16)*k,12),gearMat(cuffCol)),hb.clone().addScaledVector(dir,-(.06+(cuffH||.16)*.5)*k),q);
    }
  };
  const zSp=y=>-.46*Math.max(0,Math.min(1,y/4.55));
  const fy=B.footL?new THREE.Vector3().setFromMatrixPosition(B.footL.matrixWorld).y:hv.y-7*k,drop=(hv.y-fy)/k+.35;
  if(lf==='IR'||lf==='RS'){
    // Mojtaba Khamenei (IR: rich black Sayyid turban, salt-and-pepper beard, thin gold wire glasses, dove-grey/navy qaba, deep espresso-black aba)
    // Sheikh Naim Qassem (RS: tall crisp ivory-white turban, silver-white forehead hairline, full snow-white beard + dark brows/mustache, cream qaba, dark espresso aba)
    const RS=lf==='RS',tc0=RS?'#dad7d0':'#0f0f12',tc1=RS?'#f7f6f1':'#222226',tcW=RS?'#d0cbc1':'#0c0c0e',tcW1=RS?'#faf9f4':'#28282c';
    mkSurf(20,6,(u,v)=>{const th=u*Math.PI*2,ph=v*Math.PI*.5,rp=Math.cos(ph),ri=1+.018*Math.sin(th*5+v*3);
      return[Math.sin(th)*rp*(RS?1.04:1.03)*ri,(RS?.28:.26)+Math.sin(ph)*(RS?.90:.88),.20+Math.cos(th)*rp*(RS?1.14:1.12)*ri,mixC(tc0,tc1,v*.85)];},false,H);
    const wraps=RS?[[.16,.09,-.40,1.10,1.20,.22,.17],[.37,.11,.42,1.15,1.25,.21,.17],[.58,.09,-.30,1.09,1.19,.20,.16],[.79,.07,.38,.97,1.07,.18,.14]]
      :[[.14,.09,-.40,1.09,1.18,.21,.17],[.34,.11,.42,1.13,1.23,.20,.17],[.54,.09,-.30,1.07,1.17,.19,.16],[.74,.07,.38,.95,1.05,.17,.14]];
    for(let w=0;w<wraps.length;w++){const [yb,tl,po,rx,rz,tr,ty]=wraps[w];
      mkSurf(20,6,(u,v)=>{const th=u*Math.PI*2,pv=(v-.5)*Math.PI*2,cs=Math.cos(pv),sn=Math.sin(pv),fl=1+.020*Math.sin(th*4+w*1.7);
        const yc=yb+tl*Math.cos(th+po)+(w===0&&Math.cos(th)>0?-.06*Math.pow(Math.cos(th),2):0);
        return[Math.sin(th)*(rx+tr*cs)*fl,yc+ty*sn,.20+Math.cos(th)*(rz+tr*cs)*fl,mixC(tcW,tcW1,.35+.58*Math.max(0,cs*.68+sn*.32))];},false,H);}
    if(!RS)mkSurf(8,5,(u,v)=>{const th=(u-.5)*.45;return[Math.sin(th)*.42,.18-v*.54,-.74-v*.16+.04*Math.sin(u*Math.PI),mixC('#202024','#0e0e10',v)];},false,H);
    if(RS)mkSurf(12,3,(u,v)=>{const th=(u-.5)*.98,y=.02+v*.16;return[Math.sin(th)*.82,y,.28+Math.cos(th)*.88,mixC('#cfccc5','#eceae4',v)];},false,H);
    mkSurf(16,5,(u,v)=>{const th=.42*Math.PI+u*(2-2*.42)*Math.PI,y=.08-v*.84*(1-.24*Math.pow(Math.cos(th),2));
      const fade=ss(u/.18)*ss((1-u)/.18),r=(.78+.04*fade)*(1-.08*ss(v));
      return[Math.sin(th)*r,y,.22+Math.cos(th)*r*1.08,mixC(RS?'#bebbb4':'#22201f',RS?'#eae8e2':'#5b5752',.30+.62*(1-v))];},true,H);
    // Clerical beard: refined jaw-hugging chin volume blending seamlessly into painted cheek beard (no floating mask edge!)
    mkSurf(18,9,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*1.28,ca=Math.cos(ang),sa=Math.sin(ang);
      const c2=Math.cos(s*Math.PI*.5),y0=-.96+.50*ss(a/.92),y1=RS?-1.08-.80*Math.pow(c2,1.35):-1.00-.52*Math.pow(c2,1.3);
      const tf=Math.min(1,v/.80),tu=v>.80?ss((v-.80)/.20):0;
      const y=y0+(y1-y0)*tf+.22*tu*(.45+.55*c2);
      const topIn=.80+.20*ss(v/.32),sideIn=1-.18*ss((a-.58)/.42),belly=.90+.14*Math.sin(Math.PI*tf)-.26*tu;
      const rx=(RS?.74:.70)-(RS?.16:.18)*tf-.16*tu,sw=(RS?.94:.88)*topIn*sideIn*belly;
      const x=sa*rx*topIn*(1-.04*s*s),z=(.16+.06*(1-tu))+ca*sw;
      const lit=Math.max(0,Math.min(1,.36+.46*ca*(1-.28*tf)-.22*tu));
      const sp=RS?lit:.20+.42*lit+.22*(.5+.5*Math.sin(u*43+v*29));
      return[x,y,z,mixC(RS?'#c2bfb8':'#1e1c1b',RS?'#f3f2ed':'#6d6963',sp)];},true,H);
    // Sculpted mustache cleanly framing upper lip + natural eyebrows
    mkSurf(12,4,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*.48,ca=Math.cos(ang),sa=Math.sin(ang);
      const taper=Math.sin(u*Math.PI)*Math.sin(v*Math.PI),y=-.71-.10*s*s-v*(.15-.05*a);
      return[sa*.68,y,.22+ca*(.96+.08*taper),mixC(RS?'#26221f':'#221f1e',RS?'#4d453f':'#585450',.25+.65*taper)];},true,H);
    for(const sd of[-1,1])mkSurf(6,2,(u,v)=>{const x=sd*(.15+u*.29),y=-.08+.04*Math.sin(u*Math.PI)-v*.07;
      return[x,y,1.22+.03*Math.sin(u*Math.PI)-.14*u*u,mixC(RS?'#24201d':'#221f1d',RS?'#463e38':'#45403d',1-v*.5)];},sd>0,H);
    if(!RS)addFrame('#caa548',.024,'wire');
    // White stand-collar (yakh-e akhundi) & tailored qaba (IR dark slate-blue, RS warm cream)
    mkSurf(16,3,(u,v)=>{const th=u*Math.PI*2,y=4.32+v*.74,r=.74+.02*v;
      return[Math.sin(th)*r,y,zSp(4.55)+.05+Math.cos(th)*r*1.04,mixC('#dad5ca','#f8f6f0',.35+.65*v)];},false,Cg);
    const qb0=RS?'#c2bbb0':'#283342',qb1=RS?'#ece6d8':'#3d4c60',qbS=RS?'#b0a898':'#202936',qbL=RS?'#bfb7a8':'#242e3c';
    const qabaZ=(y)=>{const v=Math.max(0,Math.min(1,(y+.15)/4.67)),neckT=v>.66?ss((v-.66)/.34):0,rz=(1.22+.06*Math.sin(v*Math.PI))*(1-neckT)+.74*neckT;return zSp(y)+.05+rz*1.018;};
    mkSurf(18,7,(u,v)=>{const th=u*Math.PI*2,y=-.15+v*4.67,neckT=v>.66?ss((v-.66)/.34):0;
      const rx=(1.46+.08*Math.sin(v*Math.PI))*(1-neckT)+.76*neckT,rz=(1.22+.06*Math.sin(v*Math.PI))*(1-neckT)+.74*neckT,pl=1+.016*Math.cos(th*12)*(1-neckT);
      return[Math.sin(th)*rx*pl,y,zSp(y)+.05+Math.cos(th)*rz*pl,mixC(qb0,qb1,.45+.35*Math.max(0,Math.cos(th))+.2*Math.cos(th*12))];},false,Cg);
    mkSurf(2,10,(u,v)=>{const y=.45+v*3.70;return[(u-.5)*.14,y,qabaZ(y)+.02,mixC(qbS,qb1,.4)];},false,Cg);
    for(let i=0;i<4;i++){const yb=1.15+i*.82;mk(sph(.060,6,4),RS?'#eae5d8':'#4f5e72',0,yb,qabaZ(yb)+.04,Cg);}
    mkSurf(14,2,(u,v)=>{const th=u*Math.PI*2,y=-.15+v*.64,cr=1+.022*Math.sin(v*Math.PI*3);
      return[Math.sin(th)*1.50*cr,y,.05+Math.cos(th)*1.26*cr,mixC(qbS,qb1,Math.sin(v*Math.PI)*.8)];},false,Cg);
    mkSurf(16,5,(u,v)=>{const th=u*Math.PI*2,y=-(drop-.52)*(1-v)+.14*v,t=1-v;
      const rx=1.48+.50*t,rz=1.24+.64*t,fl=1+.035*Math.sin(th*9)*t;
      return[Math.sin(th)*rx*fl,y,-.08*t+.04+Math.cos(th)*rz*fl,mixC(qbL,qb1,.4+.35*Math.max(0,Math.cos(th))+.25*Math.sin(th*9))];},false,Hp);
    // Draped outer aba cloak with smooth shoulder cape/yoke transition (eliminates flat horizontal cylinder lip)
    const ab0=RS?'#261b14':'#181514',ab1=RS?'#473427':'#2e2824',abIn=RS?'#160f0b':'#110f0e';
    const tr0=RS?'#6e5832':'#8a6d30',tr1=RS?'#9d804c':'#cfa94e',lenA=4.74+drop-.58;
    const abaPt=(u,v,ins)=>{const y=-(drop-.58)+v*lenA,a0=.48-.08*v,th=a0+u*(Math.PI*2-2*a0);
      const tTop=Math.max(0,Math.min(1,(4.74-y)/1.28)),sh=Math.sin(tTop*Math.PI*.5),yoke=v>.84?ss((v-.84)/.16):0;
      const tLow=y<3.46?(3.46-y)/(3.46+drop-.58):0;
      const rx=((.86+1.42*sh+.48*tLow)*(1-.36*yoke)+.82*.36*yoke)-(ins?.06:0);
      const rz=((.80+.80*sh+.70*tLow)*(1-.34*yoke)+.78*.34*yoke)-(ins?.06:0);
      const zc=-.42+.10*sh+.16*tLow,fl=1+.038*Math.sin(th*7)*(.15+.85*tTop)*(1-yoke*.7);
      return[Math.sin(th)*rx*fl,y,zc+Math.cos(th)*rz*fl,ins?abIn:mixC(ab0,ab1,.38+.35*(.5+.5*Math.sin(th*7))+.24*v*(1-tTop*.5))];};
    mkSurf(18,10,(u,v)=>abaPt(u,v,0),false,Cg);mkSurf(14,7,(u,v)=>abaPt(u,v,1),true,Cg);
    // Smooth shoulder cape/collar cap wrapping over shoulders toward neck
    mkSurf(18,4,(u,v)=>{const a0=.44,th=a0+u*(Math.PI*2-2*a0),y=4.16+v*.58,r=ss(1-v);
      return[Math.sin(th)*(.80+1.16*r),y,zSp(y)-.18+Math.cos(th)*(.78+.66*r),mixC(ab0,ab1,.30+.45*(1-v))];},false,Cg);
    for(const sd of[0,1])mkSurf(2,14,(u,v)=>{const ua=sd?1-.032+u*.032:u*.032,p=abaPt(ua,v,0),a0=.48-.08*v,th=a0+ua*(Math.PI*2-2*a0);
      return[p[0]+Math.sin(th)*.03,p[1],p[2]+Math.cos(th)*.03,mixC(tr0,tr1,.35+.65*(sd?u:1-u))];},false,Cg);
    mkSurf(14,2,(u,v)=>{const th=.40+u*(Math.PI*2-.80),y=4.60+v*.14;
      return[Math.sin(th)*.86,y,-.42+Math.cos(th)*.80,mixC(tr0,tr1,Math.sin(v*Math.PI))];},false,Cg);
    attach(B.chest,Cg,hv.clone());
    hand('R',hip(-.30,1.25,1.82),V(-1,-.6,-.2),V(.6,.2,.8));hand('L',hip(.30,1.15,1.77),V(1,-.6,-.2),V(-.6,.2,.8));solCurl(B,'R',.82);solCurl(B,'L',.82);
    fitSleeves(RS?'#2c2018':'#1d1917',.36,.42,1.16,RS?'#e6dfd1':'#3a495c',.20);
    for(let q=0;q<15;q++){const a=q/14*Math.PI;mk(sph(.085,7,5),q%2?'#522915':'#6a371c',-.04+Math.cos(a)*.24,.72-Math.sin(a)*1.05,1.92,Hp);}
    mk(sph(.11,7,5),'#cca74c',.18,-.36,1.92,Hp);mk(box(.09,.28,.09),'#a68334',.18,-.52,1.92,Hp);
  }else if(lf==='DW'){
    // Abdul-Malik al-Houthi (bareheaded combed black hair, trimmed jawline beard/curved mustache, white thobe, slate-grey coat, SYMMETRICAL Yemeni shawl across BOTH shoulders, centered jambiya, ruby ring)
    mkSurf(16,6,(u,v)=>{const th=u*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),fr=Math.max(0,cs),bk=Math.max(0,-cs),sd=Math.abs(sn);
      const yEdge=.05*fr-.30*sd*(1-fr*.35)-.78*bk+.04*Math.sin(th+.5),y=.92+(yEdge-.92)*v,env=Math.sin(v*Math.PI*.52),rSc=Math.pow(env,.66);
      return[sn*(.85-.07*bk*v)*rSc,y,.22+cs*(.97-.05*bk*v)*rSc,mixC('#141317','#29272e',.15+.65*(1-v)+.2*Math.max(0,cs*.5+Math.sin(th*3)*.25))];},false,H);
    mkSurf(18,7,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*1.24,ca=Math.cos(ang),sa=Math.sin(ang);
      const c2=Math.cos(s*Math.PI*.5),y0=-.94+.46*ss(a/.92),y1=-.98-.20*Math.pow(c2,1.25),y=y0+(y1-y0)*v;
      return[sa*(.72-.10*v),y,.20+ca*(.86*(1-.12*ss((a-.62)/.38))),mixC('#1a1716','#322d2a',.35+.5*ca*(1-v*.4))];},true,H);
    mkSurf(12,3,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*.48,ca=Math.cos(ang),sa=Math.sin(ang),tp=Math.sin(u*Math.PI)*Math.sin(v*Math.PI);
      return[sa*.68,-.69-.15*s*s-v*(.14-.04*a),.22+ca*(.96+.07*tp),mixC('#161413','#2d2825',.25+.65*tp)];},true,H);
    for(const sd of[-1,1])mkSurf(6,2,(u,v)=>[sd*(.14+u*.29),-.08+.05*Math.sin(u*Math.PI)-v*.07,1.22+.03*Math.sin(u*Math.PI)-.14*u*u,mixC('#191716','#332e2b',1-v*.4)],sd>0,H);
    // Icy-white collared thobe + full lower white thobe skirt
    mkSurf(16,3,(u,v)=>{const th=u*Math.PI*2,y=4.34+v*.72,r=.73+.02*v;
      return[Math.sin(th)*r,y,zSp(4.55)+.05+Math.cos(th)*r*1.03,mixC('#cfd7e2','#eef3f8',.35+.65*v)];},false,Cg);
    mkSurf(16,6,(u,v)=>{const th=u*Math.PI*2,y=-.10+v*4.60,nt=v>.66?ss((v-.66)/.34):0,rx=1.42*(1-nt)+.72*nt,rz=1.18*(1-nt)+.70*nt;
      return[Math.sin(th)*rx,y,zSp(y)+.05+Math.cos(th)*rz,mixC('#cdd5e0','#edf2f7',.5+.4*Math.max(0,Math.cos(th)))];},false,Cg);
    mkSurf(14,5,(u,v)=>{const th=u*Math.PI*2,y=-(drop-.52)*(1-v)+.14*v,t=1-v,rx=1.44+.38*t,rz=1.20+.46*t,fl=1+.03*Math.sin(th*8)*t;
      return[Math.sin(th)*rx*fl,y,-.05*t+.04+Math.cos(th)*rz*fl,mixC('#c7cfd9','#e8eef5',.45+.4*Math.max(0,Math.cos(th)))];},false,Hp);
    // Open tailored slate-grey coat + smooth shoulder taper
    const coatPt=(u,v,ins)=>{const y=-.12+v*4.72,a0=.38-.04*v,th=a0+u*(Math.PI*2-2*a0),nt=v>.66?ss((v-.66)/.34):0;
      const rx=(1.50*(1-nt)+.80*nt)-(ins?.05:0),rz=(1.26*(1-nt)+.76*nt)-(ins?.05:0);
      return[Math.sin(th)*rx,y,zSp(y)+.05+Math.cos(th)*rz,ins?'#464c52':mixC('#6c747e','#949ca6',.38+.38*Math.max(0,Math.cos(th))+.2*v)];};
    mkSurf(18,8,(u,v)=>coatPt(u,v,0),false,Cg);mkSurf(12,5,(u,v)=>coatPt(u,v,1),true,Cg);
    mkSurf(14,4,(u,v)=>{const y=-1.60+v*1.82,a0=.36,th=a0+u*(Math.PI*2-2*a0),rx=1.50+.14*(1-v),rz=1.26+.14*(1-v);
      return[Math.sin(th)*rx,y,.04+Math.cos(th)*rz,mixC('#69717a','#8f979e',.35+.4*Math.max(0,Math.cos(th)))];},false,Hp);
    // Symmetrical draped Yemeni patterned shawl over BOTH shoulders and collar back
    for(const sx of[-1,1])mkSurf(12,12,(u,v)=>{
      const y=-.06+v*4.78,xs=sx*(.78+.48*Math.sin(v*Math.PI*.88)+(u-.5)*.78);
      const zs=zSp(y)+.08+(v>.62?Math.cos((v-.62)/.38*Math.PI*.5)*1.08:-.18+1.26*ss(v/.62));
      const stripe=u<.18||u>.82,weave=((Math.round(u*12)+Math.round(v*12))&1)?.08:0;
      return[xs,y,zs,mixC(stripe?'#23334c':'#838c96',stripe?'#314666':'#adb6c0',.28+.5*Math.sin(v*Math.PI)+weave)];},false,Cg);
    mkSurf(14,3,(u,v)=>{const th=.58*Math.PI+u*(.84*Math.PI),y=4.34+v*.46;
      return[Math.sin(th)*.98,y,zSp(4.5)+.06+Math.cos(th)*.94,mixC('#23334c','#959ea8',Math.sin(v*Math.PI))];},false,Cg);
    // Embroidered belt + centered silver-gold jambiya hilt & curved sheath
    mkSurf(14,2,(u,v)=>{const th=u*Math.PI*2,y=-.26+v*.72;return[Math.sin(th)*1.54,y,.05+Math.cos(th)*1.30,mixC('#3b2d21','#c6a346',.25+.75*Math.pow(Math.sin(v*Math.PI),3))];},false,Cg);
    mk(box(.46,.32,.20),'#d4d8df',0,.48,1.35,Cg);mk(box(.66,.16,.24),'#e0bc56',0,.68,1.36,Cg);mk(sph(.11,6,5),'#e0bc56',0,.48,1.45,Cg);
    const jsh=mk(box(.34,.75,.16),'#3c2d20',-.24,.02,1.33,Cg);jsh.rotation.z=.52;mk(box(.14,.42,.17),'#c8a446',-.44,-.20,1.33,Cg).rotation.z=.72;
    attach(B.chest,Cg,hv.clone());
    hand('R',hip(-.28,1.18,1.76),V(-1,-.55,-.2),V(.6,.2,.8));hand('L',hip(.28,1.14,1.74),V(1,-.55,-.2),V(-.6,.2,.8));solCurl(B,'R',.78);solCurl(B,'L',.78);
    fitSleeves('#7d858e',.40,.44,1.16,'#eef3f8',.16);
    mk(sph(.075,6,4),'#d4d8df',-.18,1.16,1.88,Hp);mk(sph(.055,6,4),'#a82222',-.18,1.18,1.93,Hp);
  }else if(lf==='RV'){
    // Ahmad Mohsen Faraj al-Hamidawi (bareheaded close-cropped dark hair, dense short boxed dark beard, charcoal PMF field jacket, dark-grey check keffiyeh scarf)
    mkSurf(16,5,(u,v)=>{const th=u*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),fr=Math.max(0,cs),bk=Math.max(0,-cs),sd=Math.abs(sn);
      const yEdge=.04*fr-.26*sd*(1-fr*.4)-.76*bk,y=.84+(yEdge-.84)*v,rSc=Math.pow(Math.sin(v*Math.PI*.51),.68);
      return[sn*(.82-.06*bk*v)*rSc,y,.22+cs*(.94-.04*bk*v)*rSc,mixC('#151417','#272529',.2+.55*(1-v))];},false,H);
    mkSurf(18,8,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*1.28,ca=Math.cos(ang),sa=Math.sin(ang);
      const c2=Math.cos(s*Math.PI*.5),y0=-.92+.52*ss(a/.92),y1=-.96-.30*Math.pow(c2,1.2),y=y0+(y1-y0)*v;
      return[sa*(.72-.08*v),y,.18+ca*(.88*(1-.12*ss((a-.62)/.38))),mixC('#171514','#2c2825',.35+.5*ca*(1-v*.35))];},true,H);
    mkSurf(12,3,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*.48,ca=Math.cos(ang),sa=Math.sin(ang),tp=Math.sin(u*Math.PI)*Math.sin(v*Math.PI);
      return[sa*.68,-.69-.10*s*s-v*(.15-.04*a),.22+ca*(.96+.08*tp),mixC('#161413','#2b2725',.25+.6*tp)];},true,H);
    for(const sd of[-1,1])mkSurf(6,2,(u,v)=>[sd*(.14+u*.29),-.08+.03*Math.sin(u*Math.PI)-v*.08,1.22+.03*Math.sin(u*Math.PI)-.14*u*u,mixC('#181615','#2e2927',1-v*.4)],sd>0,H);
    const tunZ=y=>{const v=Math.max(0,Math.min(1,(y+.05)/4.70)),nt=v>.64?ss((v-.64)/.36):0;return zSp(y)+.05+(1.16+.08*Math.sin(v*Math.PI))*(1-nt)+.70*nt;};
    mkSurf(18,8,(u,v)=>{const th=u*Math.PI*2,y=-.05+v*4.70,nt=v>.64?ss((v-.64)/.36):0;
      const rx=(1.42+.10*Math.sin(Math.min(1,v/.64)*Math.PI*.85))*(1-nt)+.73*nt,rz=(1.16+.08*Math.sin(v*Math.PI))*(1-nt)+.70*nt;
      return[Math.sin(th)*rx,y,zSp(y)+.05+Math.cos(th)*rz,mixC('#26292e','#3c4149',.40+.35*Math.max(0,Math.cos(th))+.18*v)];},false,Cg);
    mkSurf(14,3,(u,v)=>{const th=u*Math.PI*2,y=4.38+v*.66,r=.74+.02*v;
      return[Math.sin(th)*r,y,zSp(4.55)+.05+Math.cos(th)*r,mixC('#191b1f','#272a30',.4+.5*v)];},false,Cg);
    mkSurf(2,10,(u,v)=>{const y=.08+v*4.32;return[(u-.5)*.20,y,tunZ(y)+.025,mixC('#1e2126','#2c3037',.5)];},false,Cg);
    for(const sx of[-1,1]){mk(box(.62,.10,.34),'#30343c',sx*1.06,4.20,zSp(4.20)+.06,Cg).rotation.z=-sx*.32;
      for(const [yp,wp,hp0,ay] of [[2.88,.54,.56,.46],[.90,.60,.60,.48]]){const zf=tunZ(yp)-.15;
        mk(box(wp,hp0,.06),'#2e3239',sx*.70,yp,zf,Cg).rotation.y=sx*ay;
        mk(box(wp+.03,.13,.08),'#3b4048',sx*.70,yp+hp0*.42,zf+.02,Cg).rotation.y=sx*ay;}}
    // Crisp folded grey-check keffiyeh scarf with twin draped chest ends
    mkSurf(16,4,(u,v)=>{const th=u*Math.PI*2,y=4.04+v*.58-.28*Math.max(0,Math.cos(th)),r=.88+.08*(1-v);
      const ck=((Math.round(u*16)+Math.round(v*4))%2)?0:1;
      return[Math.sin(th)*r,y,zSp(4.3)+.08+Math.cos(th)*r*1.05,mixC('#24262b','#53575f',.35+.55*ck)];},false,Cg);
    for(const sd of[-1,1])mkSurf(4,6,(u,v)=>{const y=2.95+v*1.15;const ck=((Math.round(u*4)+Math.round(v*6))%2)?0:1;
      return[sd*.22+(u-.5)*.30,y,tunZ(y)+.08*(1-v)+.02,mixC('#26282e','#52565e',.35+.45*ck)];},false,Cg);
    attach(B.chest,Cg,hv.clone());
    mkSurf(16,4,(u,v)=>{const th=u*Math.PI*2,y=-1.58+v*1.82,rx=1.42+.15*(1-v),rz=1.16+.12*(1-v);
      return[Math.sin(th)*rx,y,.04+Math.cos(th)*rz,mixC('#23262b','#343840',.35+.35*Math.max(0,Math.cos(th)))];},false,Hp);
    hand('R',hip(-1.72,-1.3,.36),V(-.25,0,-1),V(1,0,0));hand('L',hip(1.72,-1.3,.36),V(.25,0,-1),V(-1,0,0));solCurl(B,'R',.60);solCurl(B,'L',.60);
    fitSleeves('#2e3239',.41,.45,1.20,'#1e2126',.14);
  }else if(DL){
    // Kim Jong Un (KP): signature high flat-top trapezoid black haircut seated cleanly over hairline, dark rectangular spectacles, smooth-shouldered Mao/Zhongshan suit with 5 dark buttons, 4 pocket flaps, full dark sleeves to wrist
    mkSurf(18,7,(u,v)=>{const th=u*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th);
      const fr=Math.max(0,cs),bk=Math.max(0,-cs),side=Math.abs(sn);
      const part=cs>.15?.03*Math.sin(th+.55):0;
      const yEdge=-.04*fr+.14*side*(1-fr*.35)-.76*bk+part;
      const yTop=.98,y=yTop+(yEdge-yTop)*v;
      const trapFlare=1+.15*ss((1-v)/.48)*side;
      const rx=(.87-.10*bk*(.3+.7*v))*trapFlare,rz=.98-.05*v*bk;
      const env=Math.sin(v*Math.PI*.50),rSc=Math.pow(env,.52);
      return[sn*rx*rSc,y,.23+cs*rz*rSc,mixC('#111014','#28262e',.12+.70*(1-v)+.18*Math.max(0,cs*.5+Math.sin(th*3+1.)*.25))];},false,H);
    addFrame('#3b281c',.038,'rect');
    const tunRx=v=>{const nt=v>.58?ss((v-.58)/.42):0;return(1.48+.14*Math.sin(Math.min(1,v/.58)*Math.PI*.80))*(1-nt)+.76*nt;};
    const tunRz=v=>{const nt=v>.58?ss((v-.58)/.42):0;return(1.22+.08*Math.sin(v*Math.PI))*(1-nt)+.73*nt;};
    const tunZ=y=>{const v=Math.max(0,Math.min(1,(y+.05)/4.72));return zSp(y)+.05+tunRz(v);};
    mkSurf(18,8,(u,v)=>{const th=u*Math.PI*2,y=-.05+v*4.72,rx=tunRx(v),rz=tunRz(v);
      return[Math.sin(th)*rx,y,zSp(y)+.05+Math.cos(th)*rz,mixC('#1c1f24','#31363e',.40+.35*Math.max(0,Math.cos(th))+.20*v)];},false,Cg);
    // Smooth rounded turned-down Zhongshan collar hugging neck/shoulder transition
    mkSurf(16,4,(u,v)=>{const th=.12+u*(Math.PI*2-.24),y=4.34+v*.58-.14*Math.max(0,Math.cos(th)),r=.78+.12*(1-v);
      return[Math.sin(th)*r,y,zSp(4.55)+.06+Math.cos(th)*r,mixC('#22262d','#363c46',.35+.65*(1-v))];},false,Cg);
    mkSurf(2,10,(u,v)=>{const y=.08+v*4.26;return[(u-.5)*.16,y,tunZ(y)+.02,mixC('#171a1f','#252930',.5)];},false,Cg);
    for(let i=0;i<5;i++){const yb=.65+i*.80;mk(sph(.064,7,5),'#171a1f',0,yb,tunZ(yb)+.04,Cg).scale.set(1,1,.45);}
    for(const sx of[-1,1]){
      for(const [yp,wp,hp0,ay] of [[2.84,.54,.54,.44],[.88,.62,.60,.46]]){
        const zf=tunZ(yp)-.14;
        mk(box(wp,hp0,.06),'#21252b',sx*.72,yp,zf,Cg).rotation.y=sx*ay;
        mk(box(wp+.03,.13,.08),'#2e333b',sx*.72,yp+hp0*.42,zf+.02,Cg).rotation.y=sx*ay;
        mk(sph(.036,5,4),'#1a1e24',sx*.72,yp+hp0*.36,zf+.06,Cg);
      }
    }
    attach(B.chest,Cg,hv.clone());
    mkSurf(24,5,(u,v)=>{const th=u*Math.PI*2,y=-1.65+v*1.90,rx=1.50+.18*(1-v),rz=1.24+.14*(1-v);
      return[Math.sin(th)*rx,y,.04+Math.cos(th)*rz,mixC('#1a1e23','#2c3138',.35+.40*Math.max(0,Math.cos(th)))];},false,Hp);
    mkSurf(2,4,(u,v)=>{const y=-1.62+v*1.82;return[(u-.5)*.16,y,.06+1.24+.14*(1-(y+1.65)/1.90),mixC('#171a1f','#24282e',.5)];},false,Hp);
    hand('R',hip(-1.86,-1.5,.32),V(-.2,0,-1),V(1,0,0));hand('L',hip(1.86,-1.5,.32),V(.2,0,-1),V(-1,0,0));solCurl(B,'R',.55);solCurl(B,'L',.55);
    fitSleeves('#23272e',.45,.49,1.28,'#1b1e24',.16);
  }else if(lf==='OB'){
    // Khalil al-Hayya (OB): balding skin dome with silver-grey side/back fringe, trimmed silver-white beard, NO glasses, tailored black suit, dark vest, open white dress shirt, Palestinian lapel pin, crisp white shirt cuffs
    mkSurf(16,5,(u,v)=>{const th=.46*Math.PI+u*(2-2*.46)*Math.PI,y=.02-v*.78*(1-.20*Math.pow(Math.cos(th),2));
      const fade=ss(u/.18)*ss((1-u)/.18),r=(.80+.04*fade)*(1-.08*ss(v));
      return[Math.sin(th)*r,y,.22+Math.cos(th)*r*1.06,mixC('#7a7772','#c9c6c0',.32+.58*(1-v))];},true,H);
    mkSurf(18,8,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*1.28,ca=Math.cos(ang),sa=Math.sin(ang);
      const c2=Math.cos(s*Math.PI*.5),y0=-.92+.50*ss(a/.92),y1=-1.00-.42*Math.pow(c2,1.25),y=y0+(y1-y0)*v;
      return[sa*(.74-.12*v),y,.18+ca*(.89*(1-.12*ss((a-.62)/.38))),mixC('#9a9791','#e8e6e0',.35+.52*ca*(1-v*.28))];},true,H);
    mkSurf(12,3,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*.46,ca=Math.cos(ang),sa=Math.sin(ang),tp=Math.sin(u*Math.PI)*Math.sin(v*Math.PI);
      return[sa*.68,-.70-.10*s*s-v*(.13-.04*a),.22+ca*(.96+.07*tp),mixC('#6a6661','#a29e98',.25+.6*tp)];},true,H);
    mk(box(.15,.10,.07),'#5e5a54',0,-.94,1.14,H);
    for(const sd of[-1,1])mkSurf(6,2,(u,v)=>[sd*(.14+u*.29),-.09+.03*Math.sin(u*Math.PI)-v*.07,1.22+.03*Math.sin(u*Math.PI)-.14*u*u,mixC('#4f4640','#6e625a',1-v*.4)],sd>0,H);
    const tunRx=v=>{const nt=v>.60?ss((v-.60)/.40):0;return(1.46+.14*Math.sin(Math.min(1,v/.60)*Math.PI*.82))*(1-nt)+.76*nt;};
    const tunRz=v=>{const nt=v>.60?ss((v-.60)/.40):0;return(1.20+.08*Math.sin(v*Math.PI))*(1-nt)+.72*nt;};
    const tunZ=y=>{const v=Math.max(0,Math.min(1,(y+.05)/4.70));return zSp(y)+.05+tunRz(v);};
    mkSurf(18,8,(u,v)=>{const th=u*Math.PI*2,y=-.05+v*4.70;return[Math.sin(th)*tunRx(v),y,zSp(y)+.05+Math.cos(th)*tunRz(v),mixC('#16191e','#2e333c',.38+.36*Math.max(0,Math.cos(th))+.16*v)];},false,Cg);
    // Open suit front contoured to tunZ(y): dark navy vest inside V, crisp open white dress shirt above
    mkSurf(4,6,(u,v)=>{const y=2.60+v*1.12,w=.28*(.6+.4*v);return[(u-.5)*2*w,y,tunZ(y)+.03,mixC('#1a2029','#252d3a',.5)];},false,Cg);
    mkSurf(4,6,(u,v)=>{const y=3.55+v*1.05,w=.26*(.55+.45*v);return[(u-.5)*2*w,y,tunZ(y)+.035,mixC('#e6ebf2','#f8fafc',.4+.6*v)];},false,Cg);
    for(const sx of[-1,1]){const sc=mk(box(.30,.32,.08),'#f5f7fa',sx*.27,4.52,tunZ(4.52)+.01,Cg);sc.rotation.z=sx*.32;sc.rotation.y=sx*.25;}
    // Contoured notched dark suit lapels hugging the chest curve
    for(const sx of[-1,1])mkSurf(3,8,(u,v)=>{const y=2.55+v*2.05,x=sx*(.22+.24*v+(u-.5)*.22);return[x,y,tunZ(y)+.05-.04*Math.abs(x),mixC('#1c2128','#2d333d',.4+.4*u)];},false,Cg);
    // Palestinian flag lapel pin on left lapel (+X)
    mk(box(.18,.04,.04),'#121212',.50,3.92,tunZ(3.92)+.05,Cg);
    mk(box(.18,.04,.04),'#f4f4f2',.50,3.88,tunZ(3.88)+.05,Cg);
    mk(box(.18,.04,.04),'#147a38',.50,3.84,tunZ(3.84)+.05,Cg);
    mk(box(.06,.12,.05),'#c82424',.43,3.88,tunZ(3.88)+.06,Cg);
    for(let i=0;i<2;i++){const yb=1.15+i*.82;mk(sph(.058,6,4),'#1e2228',0,yb,tunZ(yb)+.04,Cg).scale.set(1,1,.45);}
    attach(B.chest,Cg,hv.clone());
    mkSurf(18,4,(u,v)=>{const th=u*Math.PI*2,y=-1.60+v*1.84,rx=1.46+.16*(1-v),rz=1.20+.13*(1-v);
      return[Math.sin(th)*rx,y,.04+Math.cos(th)*rz,mixC('#15181d','#262b33',.35+.38*Math.max(0,Math.cos(th)))];},false,Hp);
    hand('R',hip(-1.74,-1.35,.32),V(-.22,0,-1),V(1,0,0));hand('L',hip(1.74,-1.35,.32),V(.22,0,-1),V(-1,0,0));solCurl(B,'R',.58);solCurl(B,'L',.58);
    fitSleeves('#1d2127',.42,.46,1.22,'#eef2f6',.16);
  }else{
  const O=L.opt||{},u0=L.c.top,uD=mixC(u0,'#0e100e',.32),uL=mixC(u0,'#eef2ec',.18),hr=L.c.hair2;
  const isField=!!O.field,sbMetal=O.sbStar==='silver'?'#d8dde4':'#dfb958';
  // Realistic hair cap respecting hairline/balding from reference photos
  if(O.bald===2){
    mkSurf(16,5,(u,v)=>{const th=.46*Math.PI+u*(2-2*.46)*Math.PI,y=.04-v*.80*(1-.20*Math.pow(Math.cos(th),2));
      const fade=ss(u/.18)*ss((1-u)/.18),r=(.80+.04*fade)*(1-.08*ss(v));
      return[Math.sin(th)*r,y,.22+Math.cos(th)*r*1.06,mixC(hr,mixC(hr,'#4a4844',.2),.2+.45*(1-v))];},true,H);
  }else{
    const frH=O.bald===1?.28:.04;
    mkSurf(14,5,(u,v)=>{const th=u*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),bk=Math.max(0,-cs);
      const yEdge=frH*Math.max(0,cs)-.26*Math.abs(sn)-.72*bk,y=.86+(yEdge-.86)*v,rSc=Math.pow(Math.sin(v*Math.PI*.51),.66);
      return[sn*(.84-.05*bk*v)*rSc,y,.22+cs*(.96-.04*bk*v)*rSc,mixC(hr,mixC(hr,'#4a4844',.25),.25+.5*(1-v))];},false,H);
  }
  // Headgear
  if(L.hg==='cap'||L.hg==='tact'){
    const crownW=L.hg==='tact'?1.04:1.15,crownH=.48;
    mkSurf(18,4,(u,v)=>{const th=u*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),fr=Math.max(0,cs);
      const rx=.94+(crownW-.94)*v,rz=1.06+(crownW*1.04-1.06)*v,y=.24+v*crownH+.09*fr*v;
      return[sn*rx,y,.20+cs*rz,mixC(uD,uL,.35+.55*v)];},false,H);
    mkSurf(14,2,(u,v)=>{const th=u*Math.PI*2,r=crownW*(1-v);return[Math.sin(th)*r,.24+crownH+.09*Math.max(0,Math.cos(th))*(1-v),.20+Math.cos(th)*r*1.04,uL];},false,H);
    mkSurf(18,2,(u,v)=>{const th=u*Math.PI*2;return[Math.sin(th)*.96,.18+v*.20,.20+Math.cos(th)*1.08,L.hb];},false,H);
    mkSurf(14,3,(u,v)=>{const a=(u-.5)*1.55,r=1.02+v*.52;return[Math.sin(a)*r,.20-v*.16,.24+Math.cos(a)*r,'#121417'];},false,H);
    if(O.gVisor)mkSurf(14,2,(u,v)=>{const a=(u-.5)*1.42,r=1.22+v*.22;return[Math.sin(a)*r,.16-v*.08,.26+Math.cos(a)*r,'#dfb958'];},false,H);
    mk(box(.28,.26,.10),'#e0bc56',0,.48,1.22,H);
  }else if(L.hg==='beret'){
    const bc=O.beretCol||u0,bD=mixC(bc,'#0e1014',.30);
    mkSurf(16,5,(u,v)=>{const th=u*Math.PI*2,rSc=Math.pow(Math.sin(v*Math.PI*.52),.60);
      return[.22+Math.sin(th)*1.12*rSc,.26+.48*Math.sin(v*Math.PI*.52)+.10*Math.sin(th),.18+Math.cos(th)*1.06*rSc,mixC(bD,bc,.3+.65*(1-v))];},false,H);
    mkSurf(16,2,(u,v)=>{const th=u*Math.PI*2;return[Math.sin(th)*.94,.16+v*.16,.20+Math.cos(th)*1.04,'#1a1c20'];},false,H);
    mk(sph(.15,6,5),L.hb,-.38,.44,1.16,H);
  }else if(L.hg==='keff'){
    const kc=L.tie||'#f2ede4';
    mkSurf(16,7,(u,v)=>{const th=u*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),back=Math.max(0,-cs);
      const y=.98-v*(1.05+1.15*back+.45*Math.abs(sn)),rad=.92+.18*v+.12*back*v;
      const pat=(lf==='SA'&&((Math.round(u*16)+Math.round(v*8))%2===0))?L.hb:kc;
      return[sn*rad,y,.14+cs*rad*(1.02-.14*(1-v)*Math.max(0,cs)),mixC(pat,'#c8c4bc',.25*v)];},false,H);
    for(const dy of[.36,.52])mkSurf(16,2,(u,v)=>{const th=u*Math.PI*2,a=(v-.5)*Math.PI*2;return[Math.sin(th)*(.99+.07*Math.cos(a)),dy+.06*Math.sin(a),.18+Math.cos(th)*(1.06+.07*Math.cos(a)),'#141517'];},false,H);
  }else if(L.hg==='hood'){
    mkSurf(16,6,(u,v)=>{const th=u*Math.PI*2,cs=Math.cos(th),sn=Math.sin(th),bk=Math.max(0,-cs);
      const y=.96-v*(.78+1.2*bk+.35*Math.abs(sn)),r=.96+.10*v;
      return[sn*r,y,.16+cs*r*(cs>.2?.86:1.05),mixC(uD,u0,.3+.5*(1-v))];},false,H);
    mkSurf(14,2,(u,v)=>{const th=u*Math.PI*2;return[Math.sin(th)*.98,.18+v*.16,.18+Math.cos(th)*1.04,L.hb];},false,H);
  }
  // Facial hair & sculpted glasses
  if(L.br===1||L.br===2){
    const full=L.br===2;
    mkSurf(16,7,(u,v)=>{const s=u*2-1,a=Math.abs(s),ang=s*1.26,ca=Math.cos(ang),sa=Math.sin(ang);
      const c2=Math.cos(s*Math.PI*.5),y0=-.92+.48*ss(a/.92),y1=full?-1.02-.52*Math.pow(c2,1.2):-.94-.24*Math.pow(c2,1.2),y=y0+(y1-y0)*v;
      return[sa*(.72-.10*v),y,.18+ca*(.87*(1-.12*ss((a-.62)/.38))),mixC(hr,mixC(hr,'#4a443e',.3),.35+.4*ca)];},true,H);
  }
  if(L.br>=1){
    mkSurf(10,3,(u,v)=>{const s=u*2-1,ang=s*.46,ca=Math.cos(ang),sa=Math.sin(ang),tp=Math.sin(u*Math.PI)*Math.sin(v*Math.PI);
      return[sa*.68,-.69-.09*s*s-v*.14,.22+ca*(.96+.08*tp),hr];},true,H);
  }
  if(L.gl)addFrame(L.gl,O.glStyle==='wire'?.024:.034,O.glStyle||'rect');
  // Tailored military uniform torso with smooth shoulder-to-collar taper
  const tunRx=v=>{const nt=v>.60?ss((v-.60)/.40):0;return(1.46+.12*Math.sin(Math.min(1,v/.60)*Math.PI*.82))*(1-nt)+.75*nt;};
  const tunRz=v=>{const nt=v>.60?ss((v-.60)/.40):0;return(1.18+.09*Math.sin(v*Math.PI))*(1-nt)+.72*nt;};
  const tunZ=y=>{const v=Math.max(0,Math.min(1,(y+.05)/4.70));return zSp(y)+.05+tunRz(v);};
  const cm=O.camo;
  mkSurf(18,8,(u,v)=>{const th=u*Math.PI*2,y=-.05+v*4.70;let baseC=mixC(uD,uL,.35+.35*Math.max(0,Math.cos(th))+.18*v);
    if(cm){const h=((Math.floor(u*16)*37+Math.floor(v*9)*17)&7);baseC=h<2?cm[0]:h===2?cm[1]:u0;}
    return[Math.sin(th)*tunRx(v),y,zSp(y)+.05+Math.cos(th)*tunRz(v),baseC];},false,Cg);
  const shCol=O.shirt||L.tie||'#cfc6b2',sbCol=O.sbCol||uD;
  if(isField){
    // Field shirt / combat jacket (IL, UA, SA): open spread collar, button placket, chest pockets, velcro/name tapes — zero formal lapels, brass buttons, Sam Browne belt, or medal racks
    mkSurf(14,3,(u,v)=>{const th=.20+u*(Math.PI*2-.40),y=4.34+v*.56-.14*Math.max(0,Math.cos(th)),r=.78+.09*(1-v);
      return[Math.sin(th)*r,y,zSp(4.55)+.06+Math.cos(th)*r,uD];},false,Cg);
    for(const sx of[-1,1]){const sc=mk(box(.28,.34,.08),shCol,sx*.26,4.48,tunZ(4.48)+.01,Cg);sc.rotation.z=sx*.30;sc.rotation.y=sx*.22;}
    mk(box(.32,.56,.08),mixC(shCol,'#0e100e',.24),0,4.28,tunZ(4.28)+.01,Cg);
    mkSurf(2,9,(u,v)=>{const y=.25+v*3.75;return[(u-.5)*.16,y,tunZ(y)+.02,uD];},false,Cg);
    if(lf==='UA'){mk(box(.20,.30,.08),'#4b5239',0,3.26,tunZ(3.26)+.03,Cg);mk(box(.14,.08,.09),'#d8b84e',0,3.28,tunZ(3.28)+.04,Cg);}
    for(const sx of[-1,1]){
      const ep=mk(box(.64,.11,.36),sbCol,sx*1.04,4.22,zSp(4.22)+.06,Cg);ep.rotation.z=-sx*.32;
      mk(box(.48,.05,.20),sbMetal,sx*1.04,4.29,zSp(4.22)+.06,Cg).rotation.z=-sx*.32;
      const zf=tunZ(2.90)-.14;
      mk(box(.56,.54,.06),uD,sx*.72,2.90,zf,Cg).rotation.y=sx*.44;
      mk(box(.59,.13,.08),uL,sx*.72,3.14,zf+.02,Cg).rotation.y=sx*.44;
      mk(box(.46,.11,.06),lf==='UA'?'#3f4630':'#2b2d26',sx*.70,3.42,tunZ(3.42)-.12,Cg).rotation.y=sx*.42;
    }
  }else{
    // Formal service dress tunic with contoured lapels, shirt V, tapered tie & knot
    mkSurf(14,3,(u,v)=>{const th=.18+u*(Math.PI*2-.36),y=4.34+v*.58-.14*Math.max(0,Math.cos(th)),r=.78+.08*(1-v);
      return[Math.sin(th)*r,y,zSp(4.55)+.06+Math.cos(th)*r,uD];},false,Cg);
    if(O.open){
      for(const sx of[-1,1]){const sc=mk(box(.28,.34,.08),shCol,sx*.28,4.48,tunZ(4.48)+.01,Cg);sc.rotation.z=sx*.30;sc.rotation.y=sx*.22;}
      if(O.tieCol)mkSurf(3,5,(u,v)=>{const y=3.26+v*1.12,w=.075+.035*(1-v);return[(u-.5)*2*w,y,tunZ(y)+.04,O.tieCol];},false,Cg);
    }else{
      mkSurf(4,6,(u,v)=>{const y=3.32+v*1.16,w=.22*(.5+.5*v);return[(u-.5)*2*w,y,tunZ(y)+.03,mixC(shCol,'#ffffff',.2*v)];},false,Cg);
      if(O.tieCol){
        mk(box(.15,.16,.09),O.tieCol,0,4.34,tunZ(4.34)+.04,Cg);
        mkSurf(3,5,(u,v)=>{const y=3.22+v*1.10,w=.065+.042*(1-v);return[(u-.5)*2*w,y,tunZ(y)+.045,O.tieCol];},false,Cg);
      }
      for(const sx of[-1,1])mkSurf(3,7,(u,v)=>{const y=2.92+v*1.58,x=sx*(.20+.22*v+(u-.5)*.22);return[x,y,tunZ(y)+.05-.04*Math.abs(x),mixC(uD,u0,.4*u)];},false,Cg);
    }
    if(O.ctab)for(const sx of[-1,1]){const ct=mk(box(.24,.30,.09),O.ctab,sx*.42,4.32,tunZ(4.32)+.01,Cg);ct.rotation.z=sx*.24;mk(box(.10,.10,.11),'#dfb958',sx*.42,4.32,tunZ(4.32)+.03,Cg);}
    for(let i=0;i<4;i++){const yb=.65+i*.78;mk(sph(.064,6,4),'#d4b24e',0,yb,tunZ(yb)+.04,Cg).scale.set(1,1,.45);}
    for(const sx of[-1,1]){
      const ep=mk(box(.68,.12,.38),sbCol,sx*1.06,4.24,zSp(4.24)+.06,Cg);ep.rotation.z=-sx*.30;
      mk(box(.56,.06,.22),sbMetal,sx*1.06,4.32,zSp(4.24)+.06,Cg).rotation.z=-sx*.30;
      for(const [yp,wp,hp0,ay] of [[2.86,.54,.52,.44],[.90,.58,.56,.46]]){const zf=tunZ(yp)-.14;
        mk(box(wp,hp0,.06),uD,sx*.72,yp,zf,Cg).rotation.y=sx*ay;
        mk(box(wp+.04,.13,.08),uL,sx*.72,yp+hp0*.42,zf+.02,Cg).rotation.y=sx*ay;}
    }
    if(O.aig){for(let i=0;i<7;i++){const t=i/6;mk(sph(.085,6,5),'#e0bc56',-.96+t*.70,4.16-Math.sin(t*Math.PI)*.76,tunZ(3.6)-.08+.12*t,Cg);}
      for(let i=0;i<5;i++){const t=i/4;mk(sph(.068,5,4),'#cfb04c',-.92+t*.58,3.96-Math.sin(t*Math.PI)*.50,tunZ(3.6)-.06+.10*t,Cg);}}
    if(O.sash){const sa=mk(box(.24,4.20,.10),O.sash,0,2.35,tunZ(2.35)+.02,Cg);sa.rotation.z=.46;mk(box(.05,4.20,.11),'#ebe8e0',0,2.35,tunZ(2.35)+.025,Cg).rotation.z=.46;}
    if(O.wings)mk(box(.40,.11,.07),O.wings==='silver'?'#d9dde4':'#e0bc56',.66,3.68,tunZ(3.68)-.02,Cg);
    // Country-accurate medal ribbon racks
    if(O.medals==='pla'){
      const plc=['#c42828','#e2bc4a','#2868a8','#3c8c4a','#b8682c','#7a3c8c'];
      for(let r=0;r<4;r++)for(let q=0;q<3;q++)mk(box(.18,.09,.06),plc[(r*3+q)%6],.52+q*.19,3.52-r*.10,tunZ(3.52)+.04-.05*q,Cg);
    }else if(O.medals==='heavy'){
      const mcs=['#b3202a','#d9b24a','#2f6fb3','#4a8c57','#f0f0ea','#c86e28'];
      for(let r=0;r<3;r++)for(let q=0;q<4;q++)mk(box(.16,.10,.06),mcs[(r*2+q)%6],.44+q*.17,3.48-r*.11,tunZ(3.48)+.04-.06*q,Cg);
    }else if(O.medals==='med'){
      const mcs=['#b3202a','#d9b24a','#2f6fb3','#4a8c57'];
      for(let r=0;r<2;r++)for(let q=0;q<3;q++)mk(box(.17,.10,.06),mcs[(r+q)%4],.48+q*.18,3.40-r*.12,tunZ(3.40)+.04-.06*q,Cg);
    }
    // Ceremonial Sam Browne belt ONLY on belted tunics (IN, PK, EG)
    if(O.belt){
      mkSurf(16,2,(u,v)=>{const th=u*Math.PI*2,y=-.10+v*.46;return[Math.sin(th)*(tunRx(0)+.04),y,.05+Math.cos(th)*(tunRz(0)+.04),'#221c16'];},false,Cg);
      mk(box(.36,.32,.10),'#d8b44c',0,.14,tunZ(.14)+.06,Cg);
    }
  }
  attach(B.chest,Cg,hv.clone());
  mkSurf(18,4,(u,v)=>{const th=u*Math.PI*2,y=-1.52+v*1.76,rx=1.46+.16*(1-v),rz=1.18+.13*(1-v);
    let skC=mixC(uD,u0,.35+.4*Math.max(0,Math.cos(th)));
    if(cm){const h=((Math.floor(u*16)*37+Math.floor(v*5)*17)&7);skC=h<2?cm[0]:h===2?cm[1]:u0;}
    return[Math.sin(th)*rx,y,.04+Math.cos(th)*rz,skC];},false,Hp);
  hand('R',hip(-1.74,-1.35,.32),V(-.22,0,-1),V(1,0,0));hand('L',hip(1.74,-1.35,.32),V(.22,0,-1),V(-1,0,0));solCurl(B,'R',.58);solCurl(B,'L',.58);
  const cCol=O.cuff==='raf'?'#a8c4e0':O.cuff==='gold'?'#d8b44c':O.cuff==='white'?'#eef2f6':null;
  fitSleeves(uD,.42,.46,1.22,cCol,O.cuff==='raf'?.24:.14);
  }
  if(H.children.length)attach(B.head,H,HC);if(Hp.children.length)attach(B.hips,Hp,hv.clone());}
// Civilian colours for the soldier body: every body vertex is painted by the bone it follows most (legs = trousers, feet =
// shoes, trunk = jacket / coat / shirt, arms = sleeves, hands and face = skin). The cloth keeps the folds and shading of the
// original uniform texture (its brightness, sampled once per vertex), but none of its camouflage or nation tint.
function spyPaint(geo,skel,tex,C0,SK0,nSk){const C=C0||SPYC,SKC=SK0||SPYSKIN,pa=geo.attributes.position,ca=geo.attributes.color,ua=geo.attributes.uv,si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,n=pa.count;
  const reg=skel.bones.map(b=>{const nm=b.name;return /foot|toe/i.test(nm)?'shoe':/upleg|^leg|leg[LR]?$/i.test(nm)?'leg':/hand/i.test(nm)?'skin':/forearm/i.test(nm)?'fore':/arm|shoulder/i.test(nm)?'arm':/head|neck/i.test(nm)?'head':'top';});
  let lum=null,skn=null;try{const im=tex&&tex.image;if(im&&ua&&im.width){const cv=document.createElement('canvas'),w=cv.width=Math.min(256,im.width),h=cv.height=Math.min(256,im.height),x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,w,h);const d=x.getImageData(0,0,w,h).data;
      lum=(u,v)=>{u-=Math.floor(u);v-=Math.floor(v);if(tex.flipY)v=1-v;const i=(Math.min(h-1,v*h|0)*w+Math.min(w-1,u*w|0))*4;return(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;};
      skn=(u,v)=>{u-=Math.floor(u);v-=Math.floor(v);if(tex.flipY)v=1-v;const i=(Math.min(h-1,v*h|0)*w+Math.min(w-1,u*w|0))*4,r=d[i],g=d[i+1],b=d[i+2];return r>g*1.06&&r>b*1.12&&r>55;};/* is this texel skin? (leaders: the cap band above the brows becomes hair) */}}catch(er){lum=null;skn=null;}
  const R=new Array(n),Lm=new Float32Array(n),sum={},cnt={};
  for(let i=0;i<n;i++){const ut=!ua||ua.getX(i)<-2;if(ut&&(!C.untex||nSk!=null&&i>=nSk)){R[i]=null;continue;}let b=0,bw=-1;for(let q=0;q<4;q++){const w=sw.getComponent(i,q);if(w>bw){bw=w;b=si.getComponent(i,q);}}if(ut&&!C.untex.includes(reg[b])){R[i]=null;continue;}const r=R[i]=reg[b]||'top';Lm[i]=lum&&!ut?lum(ua.getX(i),ua.getY(i)):1;sum[r]=(sum[r]||0)+Lm[i];cnt[r]=(cnt[r]||0)+1;}
  const col={};for(const r of['top','arm','fore','leg','shoe','skin','head'])col[r]=lin(r==='skin'||r==='head'||(r==='fore'&&!C.fore)?SKC:C[r]);
  for(let i=0;i<n;i++){const r=R[i];if(!r||C.keep&&C.keep.includes(r))continue;const c=col[r];let m=lum?Math.max(.55,Math.min(1.4,Lm[i]/Math.max(.02,sum[r]/cnt[r]))):1;if(C.fold)m=1+(m-1)*C.fold;ca.setXYZ(i,c.r*m,c.g*m,c.b*m);ua.setXY(i,-4,-4);}
  // no helmet: whatever the soldier wears on its head is pulled in under the hair / cap (top of the head only, the face stays)
  {const bp=nm=>{const i=skel.bones.findIndex(b=>b.name===nm);return i<0?null:new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(skel.boneInverses[i]).invert());},hb=bp('head'),hi=bp('hips');
    if(hb&&hi){const kb=hb.distanceTo(hi)/5.2,up=hb.clone().sub(hi).normalize()/* hips to neck: the rigs' head-top joints are not reliable */,c=hb.clone().add(up.clone().multiplyScalar(1.35*kb)),v=new THREE.Vector3(),rm=(C.sq?C.sq.r:.9)*kb;if(C.sq)c.z+=C.sq.dz*kb;/* leaders: the skull's real centre sits forward of the neck (bind space faces +z) */
      const hc2=C.hair2?lin(C.hair2):null,bc=C.beard?lin(C.beard):null;for(let i=0;i<n;i++){if(R[i]!=='head')continue;v.fromBufferAttribute(pa,i).sub(c);if(C.sq&&ua.getX(i)<-2){if(v.dot(up)>=-.12*kb)pa.setXYZ(i,c.x,c.y,c.z);continue;}/* leaders: the soldier's goggles on the cap go (untextured parts above the brows) */const vu=v.dot(up);
        if(C.asian&&ua.getX(i)>-2){const yu=vu/kb;let ch=0;if(yu>=-1.15&&yu<=0&&v.z>0){v.x*=1.105;ch=1;}if(Math.abs(v.x)/kb<.32&&yu>=-.45&&yu<=.12&&v.z>.65*kb){v.z*=.96;ch=1;}if(ch)pa.setXYZ(i,c.x+v.x,c.y+v.y,c.z+v.z);}
        const skipBald=(C.bald===2&&vu>=-.02*kb&&v.z>-.22*kb)||(C.bald===1&&vu>=.02*kb&&v.z>.28*kb);
        if(hc2&&!C.asian&&!skipBald&&(vu>=(C.sq?C.sq.hy:-.02)*kb||skn&&C.sq&&vu>=-.12*kb&&ua.getX(i)>-2&&!skn(ua.getX(i),ua.getY(i)))){ca.setXYZ(i,hc2.r,hc2.g,hc2.b);ua.setXY(i,-4,-4);}if(bc){const x=Math.abs(v.x)/kb,y=vu/kb,z=v.z/kb,line=x<.26?-.86:Math.min(-.42,-.86+(x-.26)/.22*.44),mo=y>-.79&&y<-.67&&x<.32&&z>.82;if(z>-.2&&y>-1.75&&(y<line&&!(y>-.9&&x<.26&&z>.9)||mo)){const f=(.7+.45*Math.min(1.2,Lm[i]))*(.84+.3*Math.abs(Math.sin(v.x*91.7+v.y*57.3+v.z*33.1)));ca.setXYZ(i,bc.r*f,bc.g*f,bc.b*f);ua.setXY(i,-4,-4);}}/* a full beard painted onto the face itself, so it follows the jaw exactly */if(vu<(C.asian?.02:.12)*kb)continue;const d=v.length();/* leaders: the cap's texture under the hair / turban becomes hair */if(d>rm){v.multiplyScalar(rm/d).add(c);pa.setXYZ(i,v.x,v.y,v.z);}}
      if(C.tuck||C.tuckArm){const lim=nSk!=null?nSk:n;for(let i=0;i<lim;i++){const rg=R[i];if(rg==='top'&&C.tuck){v.fromBufferAttribute(pa,i).sub(hi);const yh=v.dot(up)/kb;if(yh<-.6||yh>4.55)continue;const nt=yh>3.1?Math.min(1,(yh-3.1)/1.45):0,rx=(1.36*(1-nt)+.68*nt)*kb,rz=(1.10*(1-nt)+.66*nt)*kb,zc=(-.35*Math.max(0,Math.min(1,yh/4.5)))*kb,tx=v.x,tz=v.z-zc,q=Math.hypot(tx/rx,tz/rz);if(q>1){pa.setX(i,hi.x+tx/q);pa.setZ(i,hi.z+zc+tz/q);}}else if(rg==='arm'&&C.tuckArm){v.fromBufferAttribute(pa,i).sub(hi);const yh=v.dot(up)/kb;if(yh>2.3){const zc=(-.35*Math.max(0,Math.min(1,yh/4.5)))*kb,tx=v.x,tz=v.z-zc;pa.setX(i,hi.x+tx*.84);pa.setZ(i,hi.z+zc+tz*.84);}}}}
      pa.needsUpdate=true;}}
  ca.needsUpdate=true;ua.needsUpdate=true;}
// the owner's "this one is hidden" mark: a small eye above the spy (one instanced draw for every spy on the map; 06-view shows it)
function spyEyeGeo(){const P=[],I=[],N=18,ring=(f,w)=>{const b=P.length/3;for(let i=0;i<=N;i++){const a=i/N*Math.PI*2,x=Math.cos(a),y=Math.sin(a);for(const s of[1,1-w]){const q=f(x,y);P.push(q[0]*s,q[1]*s,0);}}for(let i=0;i<N;i++){const a=b+i*2;I.push(a,a+1,a+2,a+1,a+3,a+2);}};
  ring((x,y)=>[x,y*.5*(1-.45*Math.abs(x))],.2);ring((x,y)=>[x*.3,y*.3],1);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3));g.setIndex(I);g.computeVertexNormals();return g;}
const SOLM={};
// Distant soldier: the merged soldier mesh is thinned by vertex clustering (nearby vertices snap together, tiny triangles vanish)
// into a cheap skinned mesh on the same skeleton. Shown instead of the full one when the camera is far (see 06-view), so big
// crowds cost far fewer vertices to skin and shade. Built once per shape, shared like the full mesh.
// Role kit (the last gn vertices: launchers, packs, headgear) is clustered on a 4x finer grid than the body so each infantry
// type keeps its silhouette at the default RTS camera distance (the far mesh is what players see most of the time).
function lowSoldierGeo(g,gn){const pa=g.attributes.position,n=pa.count,ix=g.index.array;g.computeBoundingBox();const bb=g.boundingBox,h=Math.max(.001,bb.max.y-bb.min.y),cs=h/17,cg=h/68,g0=n-Math.max(0,Math.min(n,gn|0)),map=new Map(),rep=new Int32Array(n),first=[],sum=[];
  for(let i=0;i<n;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),c=i>=g0?cg:cs,k=(i>=g0?'g':'')+Math.floor((x-bb.min.x)/c)+','+Math.floor((y-bb.min.y)/c)+','+Math.floor((z-bb.min.z)/c);let r=map.get(k);if(r===undefined){r=first.length;map.set(k,r);first.push(i);sum.push([0,0,0,0]);}rep[i]=r;const q=sum[r];q[0]+=x;q[1]+=y;q[2]+=z;q[3]++;}
  const m=first.length,P=new Float32Array(m*3),idx=[];for(let r=0;r<m;r++){const q=sum[r];P[r*3]=q[0]/q[3];P[r*3+1]=q[1]/q[3];P[r*3+2]=q[2]/q[3];}
  const seen=new Set();for(let t=0;t<ix.length;t+=3){const a=rep[ix[t]],b=rep[ix[t+1]],c=rep[ix[t+2]];if(a===b||b===c||a===c)continue;const key=[a,b,c].sort((u,v)=>u-v).join('_');if(seen.has(key))continue;seen.add(key);idx.push(a,b,c);}
  const lo=new THREE.BufferGeometry();lo.setAttribute('position',new THREE.BufferAttribute(P,3));
  for(const nm of ['color','uv','skinIndex','skinWeight']){const A=g.attributes[nm];if(!A)continue;const sz=A.itemSize,arr=new (nm==='skinIndex'?Uint16Array:Float32Array)(m*sz);for(let r=0;r<m;r++)for(let k=0;k<sz;k++)arr[r*sz+k]=A.getComponent(first[r],k);lo.setAttribute(nm,new THREE.BufferAttribute(arr,sz));}
  // normals: rebuilt from the thinned faces, so the rounded far soldier still shades smoothly
  lo.setIndex(new THREE.BufferAttribute(m>65535?new Uint32Array(idx):new Uint16Array(idx),1));lo.computeVertexNormals();return lo;}
/* Every soldier figure has its own skeleton, and three.js gives each skeleton a small float texture (its bone positions) made on
   the figure's first draw: a squad appearing mid-battle (fresh from the barracks, out of a house) was new GPU textures in that
   frame. Soldiers now take an already-prepared bone texture from a pool filled while the battle loads (bonePoolWarm), and the
   GPU clean-up (gpuGc) hands it back when the figure is gone for good. An empty pool simply falls back to three.js. */
const BONEP=new Map();
function boneSize(n){let s=Math.sqrt(n*4);s=Math.ceil(s/4)*4;return Math.max(s,4);}
function bonePool(skel){if(!skel||skel.boneTexture||!skel.bones||typeof SCN==='undefined'||!SCN||!SCN.__gc||window.LOADING)return;/* battle scene only (not the command-bar portrait or encyclopedia stages) */const L=BONEP.get(boneSize(skel.bones.length)),p=L&&L.pop();if(!p)return;p.arr.fill(0);p.arr.set(skel.boneMatrices);skel.boneMatrices=p.arr;skel.boneTexture=p.tex;p.tex.needsUpdate=true;}
function bonePoolWarm(n,want){if(typeof R3==='undefined'||!R3)return;const sz=boneSize(n);let L=BONEP.get(sz);if(!L)BONEP.set(sz,L=[]);
  for(let i=L.length;i<want;i++){const arr=new Float32Array(sz*sz*4),tex=new THREE.DataTexture(arr,sz,sz,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;tex.userData.bp=sz;try{R3.initTexture(tex);}catch(e){}L.push({arr,tex});}}
/* a long battle with many squads empties the pool: when one runs low (<32), one texture is added every half second */
let BONET=0;function boneTrickle(dt){if((BONET-=dt)>0||!BONEP.size)return;BONET=.5;for(const [sz,L] of BONEP)if(L.length<32){const arr=new Float32Array(sz*sz*4),tex=new THREE.DataTexture(arr,sz,sz,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;tex.userData.bp=sz;try{R3.initTexture(tex);}catch(e){}L.push({arr,tex});return;}}
/* any other skinned figure (heroes, leaders, unmerged models): bone texture from the same pool when it is built */
function boneTake(o){if(!o||!BONEP.size)return;o.traverse(c=>{if(c.isSkinnedMesh&&c.skeleton)bonePool(c.skeleton);});}
function boneRelease(skel){const t=skel&&skel.boneTexture;if(!t||!t.userData||!t.userData.bp)return;skel.boneTexture=null;skel.boneMatrices=null;let L=BONEP.get(t.userData.bp);if(!L)BONEP.set(t.userData.bp,L=[]);if(L.length<256)L.push({arr:t.image.data,tex:t});}
/* three.js sizes a skinned figure for view culling by moving every vertex through its bones the first time it is checked (~30 ms per new
   squad on a slow PC, every fresh soldier in the Test range): soldiers get a ready sphere from their shared shape instead - the shape's
   rest-pose sphere, half again as large so a prone or kneeling pose stays inside (rangefreeze 2026-11-17) */
function skinBS(m){const g=m&&m.geometry;if(!g)return;let s=g.userData.skBS;if(!s){if(!g.boundingSphere)g.computeBoundingSphere();s=g.userData.skBS=g.boundingSphere.clone();s.radius*=1.5;}m.boundingSphere=s;}
/* Fewer soldier bones (Abdullah 2026-11-21 "It's still struggling", measured on his laptop: in a 320-unit fight ~14 ms of a 30 ms frame
   went to soldier bones). The West/Middle-East soldier rig has 66 bones, 40 of them finger joints (+3 end markers) that never move
   after the rifle grip is posed - yet every visible soldier recomputed them every frame and sent them to the GPU. When a soldier's
   shared shape is built, the fingers are baked into it in the grip pose they have (each finger vertex placed where its curled
   finger puts it, then made to ride the hand), and the finger bones leave the figure: 66 -> 23 bones per soldier. Same picture:
   the hands keep their exact grip. View only. */
const SOLDROP=/^(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)\d$|_End$/;
function solPrune(geo,skel){const B=skel.bones,n=B.length,drop=B.map(b=>SOLDROP.test(b.name));if(!drop.some(x=>x)||!geo.attributes.skinIndex)return null;
  const idx=new Map(B.map((b,i)=>[b,i])),T=new Int32Array(n);
  for(let i=0;i<n;i++){let j=i,g=0;while(drop[j]){const pi=B[j].parent?idx.get(B[j].parent):undefined;if(pi===undefined||++g>8)return null;j=pi;}T[i]=j;}
  let r=B[0];while(r.parent)r=r.parent;r.updateMatrixWorld(true);
  // D: a bind-pose vertex on a dropped bone -> the bind-pose spot that, riding the bone it hangs from, lands where it is drawn now
  const D=[],W=new THREE.Matrix4();for(let i=0;i<n;i++){if(!drop[i]){D.push(null);continue;}const t=T[i];D.push(new THREE.Matrix4().copy(skel.boneInverses[t]).invert().multiply(W.copy(B[t].matrixWorld).invert()).multiply(B[i].matrixWorld).multiply(skel.boneInverses[i]));}
  const si=geo.attributes.skinIndex,sw=geo.attributes.skinWeight,pa=geo.attributes.position,na=geo.attributes.normal,N=pa.count,M=new THREE.Matrix4(),e=M.elements,v=new THREE.Vector3(),nm=new THREE.Matrix3(),acc=new Map();
  for(let q=0;q<N;q++){let hit=false;for(let k=0;k<4;k++)if(sw.getComponent(q,k)>0&&drop[si.getComponent(q,k)]){hit=true;break;}if(!hit)continue;
    e.fill(0);let ws=0;for(let k=0;k<4;k++){const w=sw.getComponent(q,k);if(!(w>0))continue;const j=si.getComponent(q,k);ws+=w;if(drop[j]){const d=D[j].elements;for(let c=0;c<16;c++)e[c]+=w*d[c];}else{e[0]+=w;e[5]+=w;e[10]+=w;e[15]+=w;}}
    if(!(ws>0))continue;for(let c=0;c<16;c++)e[c]/=ws;
    v.fromBufferAttribute(pa,q).applyMatrix4(M);pa.setXYZ(q,v.x,v.y,v.z);if(na){nm.getNormalMatrix(M);v.fromBufferAttribute(na,q).applyMatrix3(nm).normalize();na.setXYZ(q,v.x,v.y,v.z);}
    acc.clear();for(let k=0;k<4;k++){const w=sw.getComponent(q,k);if(!(w>0))continue;const j=T[si.getComponent(q,k)];acc.set(j,(acc.get(j)||0)+w);}
    let k=0;for(const [j,w] of acc){si.setComponent(q,k,j);sw.setComponent(q,k,w);k++;}for(;k<4;k++){si.setComponent(q,k,0);sw.setComponent(q,k,0);}}
  const keep=[],nI=new Int32Array(n).fill(-1);for(let i=0;i<n;i++)if(!drop[i]){nI[i]=keep.length;keep.push(i);}
  for(let q=0;q<N;q++)for(let k=0;k<4;k++){const j=si.getComponent(q,k);si.setComponent(q,k,nI[j]>=0?nI[j]:0);if(nI[j]<0)sw.setComponent(q,k,0);}
  pa.needsUpdate=true;if(na)na.needsUpdate=true;si.needsUpdate=true;sw.needsUpdate=true;return keep;}
const DLTEX=new Map(),SBTEX=new Map(),LDRTEX=new Map();
function dlFaceTex(tex){if(!tex||!tex.image||!tex.image.width)return tex;if(DLTEX.has(tex))return DLTEX.get(tex);
  let out=tex;try{const cv=document.createElement('canvas');cv.width=768;cv.height=768;const x=cv.getContext('2d');x.drawImage(tex.image,0,0,768,768);
    x.fillStyle='#151418';x.fillRect(0,0,155,115);x.fillRect(256,0,155,115);
    x.fillStyle='#161519';x.fillRect(0,512,256,256);x.strokeStyle='rgba(36,34,42,0.28)';x.lineWidth=1.5;for(let i=4;i<256;i+=7){x.beginPath();x.moveTo(i,512);x.lineTo(i+4,768);x.stroke();}
    for(const ox of [0,256]){
      // Smooth clean-shaven East Asian skin covering lower chin stubble & Western eye sockets
      const sg=x.createLinearGradient(ox+128,334,ox+128,458);sg.addColorStop(0,'#c99e74');sg.addColorStop(.18,'#e4c19a');sg.addColorStop(.82,'#e4c19a');sg.addColorStop(1,'#d6b087');
      x.fillStyle=sg;x.beginPath();x.ellipse(ox+128,399,64,62,0,0,7);x.fill();
      // Fuller cheek, forehead, nose-bridge highlights & soft double-chin fold
      const hl=(cx,cy,rx,ry,col)=>{const g=x.createRadialGradient(cx,cy,1,cx,cy,Math.max(rx,ry));g.addColorStop(0,col);g.addColorStop(1,'rgba(228,193,154,0)');x.save();x.translate(cx,cy);x.scale(rx/Math.max(rx,ry),ry/Math.max(rx,ry));x.fillStyle=g;x.beginPath();x.arc(0,0,Math.max(rx,ry),0,7);x.fill();x.restore();};
      hl(ox+91,410,28,22,'rgba(239,211,175,0.75)');hl(ox+165,410,28,22,'rgba(239,211,175,0.75)');
      hl(ox+128,448,36,15,'rgba(239,211,175,0.68)');hl(ox+128,422,9,20,'rgba(239,211,175,0.75)');hl(ox+128,364,22,14,'rgba(239,211,175,0.52)');
      hl(ox+114,416,8,16,'rgba(199,156,114,0.45)');hl(ox+142,416,8,16,'rgba(199,156,114,0.45)');hl(ox+128,344,44,12,'rgba(199,156,114,0.55)');
      x.strokeStyle='rgba(174,128,92,0.48)';x.lineWidth=2.0;x.beginPath();x.moveTo(ox+94,358);x.quadraticCurveTo(ox+128,348,ox+162,358);x.stroke();
      // Nose tip shadow & gentle rounded nostrils (upside-down Y: y=402..410)
      hl(ox+128,402,12,5,'rgba(182,135,96,0.45)');x.fillStyle='rgba(115,76,52,0.55)';
      for(const dx of[-7,7]){x.beginPath();x.ellipse(ox+128+dx,406,3.2,2.1,0,0,7);x.fill();}
      // Warm muted-rose lips (y=386..395)
      x.fillStyle='#b77a67';x.beginPath();x.moveTo(ox+112,391);x.quadraticCurveTo(ox+122,395,ox+128,393.5);x.quadraticCurveTo(ox+134,395,ox+144,391);x.quadraticCurveTo(ox+128,390,ox+112,391);x.fill();
      x.fillStyle='#c88d7a';x.beginPath();x.moveTo(ox+112,391);x.quadraticCurveTo(ox+128,384,ox+144,391);x.quadraticCurveTo(ox+128,390.5,ox+112,391);x.fill();
      x.strokeStyle='rgba(128,76,62,0.55)';x.lineWidth=1.1;x.beginPath();x.moveTo(ox+111,391);x.quadraticCurveTo(ox+128,390,ox+145,391);x.stroke();
      // Natural East Asian monolid/almond eyes at (ox+106,430) and (ox+150,430)
      for(const sd of[-1,1]){const ex=ox+(sd<0?106:150),ey=430,inX=ex-sd*11,outX=ex+sd*11;
        x.strokeStyle='rgba(148,105,72,0.42)';x.lineWidth=2.6;x.beginPath();x.moveTo(inX,ey+2.2);x.quadraticCurveTo(ex,ey+6.8,outX,ey+4.4);x.stroke();
        x.save();x.beginPath();x.moveTo(inX,ey-1.6);x.quadraticCurveTo(ex,ey+4.8,outX,ey+1.2);x.quadraticCurveTo(ex,ey-3.4,inX,ey-1.6);x.closePath();x.clip();
        x.fillStyle='#eae4db';x.fillRect(ex-14,ey-7,28,14);
        x.fillStyle='#17110e';x.beginPath();x.arc(ex,ey+.4,4.2,0,7);x.fill();
        x.fillStyle='#080605';x.beginPath();x.arc(ex,ey+.4,2.0,0,7);x.fill();
        x.fillStyle='#f6f0e6';x.beginPath();x.arc(ex-1.3,ey+1.6,.9,0,7);x.fill();x.restore();
        x.strokeStyle='#161210';x.lineWidth=1.8;x.beginPath();x.moveTo(inX,ey-1.6);x.quadraticCurveTo(ex,ey+4.8,outX,ey+1.2);x.stroke();
        x.strokeStyle='rgba(130,90,64,0.42)';x.lineWidth=.9;x.beginPath();x.moveTo(inX+sd*2,ey-2.0);x.quadraticCurveTo(ex,ey-3.4,outX-sd*1,ey+.6);x.stroke();}
      // Shorter tapered outer eyebrows (y=442..446)
      x.fillStyle='#161418';for(const sd of[-1,1]){const bx0=ox+(sd<0?118:138),bx1=ox+(sd<0?99:157);
        x.beginPath();x.moveTo(bx0,441.5);x.quadraticCurveTo((bx0+bx1)/2,443.2,bx1,442.2);x.lineTo(bx1,444.8);x.quadraticCurveTo((bx0+bx1)/2,446.6,bx0,445.4);x.closePath();x.fill();}
      // Eyeball texture (cx=ox+128, cy=304)
      x.fillStyle='#18120e';x.beginPath();x.arc(ox+128,304,13.5,0,7);x.fill();
      x.fillStyle='#080605';x.beginPath();x.arc(ox+128,304,6.5,0,7);x.fill();
      x.fillStyle='#dfd8cc';x.beginPath();x.arc(ox+123,299,2.2,0,7);x.fill();
      // Shaved pale temples below y=450 with feathered hairline into solid dark cap band y=456..512
      x.fillStyle='#e1be96';x.fillRect(ox,395,66,57);x.fillRect(ox+190,395,66,57);
      const hg=x.createLinearGradient(ox,450,ox,464);hg.addColorStop(0,'rgba(225,190,150,0)');hg.addColorStop(.55,'rgba(21,20,24,0.88)');hg.addColorStop(1,'#151418');
      x.fillStyle=hg;x.fillRect(ox,450,256,14);x.fillStyle='#151418';x.fillRect(ox,456,256,56);
      x.fillStyle='rgba(228,193,154,0.48)';x.fillRect(ox+192,256,64,74);}
    x.fillStyle='rgba(235,204,164,0.42)';x.fillRect(512,256,256,256);
    const t=texCrisp(new THREE.CanvasTexture(cv));t.colorSpace=THREE.SRGBColorSpace;t.flipY=tex.flipY;t.needsUpdate=true;out=t;}catch(e){console.warn('dlFaceTex',e);}
  DLTEX.set(tex,out);return out;}
const LDR_FACE={
  IR:{sk:'#cfa382',skHi:'#e2bda0',skSh:'#a67a5c',age:.62,eye:'#281c13',brow:'#24211f',browH:4.8,beard:'full',b0:'#2d2a28',b1:'#9e9990',mo:1,moC:'#302d2a',bald:0,hr:'#2a2828',asian:0},
  RS:{sk:'#cca07e',skHi:'#e0b99b',skSh:'#a27858',age:.78,eye:'#261a12',brow:'#26211e',browH:5.4,beard:'full',b0:'#ecebe6',b1:'#c9c5bc',mo:1,moC:'#2a2421',bald:0,hr:'#dedcd6',asian:0,rsPeek:1},
  DW:{sk:'#c99a74',skHi:'#ddb492',skSh:'#9d714f',age:.38,eye:'#221710',brow:'#181514',browH:4.6,beard:'jaw',b0:'#1a1716',b1:'#322b28',mo:1,moC:'#171413',bald:0,hr:'#151418',asian:0},
  RV:{sk:'#c2926e',skHi:'#d8ab88',skSh:'#946848',age:.48,eye:'#20160f',brow:'#181615',browH:4.8,beard:'full',b0:'#181615',b1:'#2d2825',mo:1,moC:'#171514',bald:0,hr:'#161518',asian:0},
  OB:{sk:'#cfa07c',skHi:'#e3b998',skSh:'#a47555',age:.72,eye:'#261b12',brow:'#524842',browH:4.6,beard:'trim',b0:'#dedbd4',b1:'#9a958d',mo:1,moC:'#6d6760',bald:2,hr:'#a8a59e',asian:0,soul:1},
  US:{sk:'#dfb596',skHi:'#f0ceb3',skSh:'#b68b6d',age:.66,eye:'#4e6d88',brow:'#6d6b68',browH:4.2,beard:'none',mo:0,bald:0,hr:'#92908c',asian:0},
  GB:{sk:'#e2baa0',skHi:'#f2d2bc',skSh:'#b88e74',age:.58,eye:'#526f82',brow:'#62584e',browH:4.2,beard:'none',mo:0,bald:1,hr:'#8b7e72',asian:0},
  FR:{sk:'#dfb69a',skHi:'#f0ceb5',skSh:'#b58c70',age:.52,eye:'#60715c',brow:'#3a3734',browH:4.3,beard:'none',mo:0,bald:1,hr:'#4a4744',asian:0},
  DE:{sk:'#e2bca2',skHi:'#f2d4be',skSh:'#b89176',age:.64,eye:'#536e82',brow:'#726f6c',browH:4.2,beard:'none',mo:0,bald:0,hr:'#a6a4a0',asian:0},
  IL:{sk:'#d6ab8c',skHi:'#e8c4a8',skSh:'#ab8063',age:.52,eye:'#2c1f16',brow:'#3a3735',browH:4.5,beard:'none',mo:0,bald:0,hr:'#5a5856',asian:0},
  UA:{sk:'#dfb79a',skHi:'#f0cfb6',skSh:'#b48b6e',age:.42,eye:'#5d6e5f',brow:'#4f4b42',browH:4.5,beard:'none',mo:0,bald:1,hr:'#7a7568',asian:0},
  RU:{sk:'#dfc0a8',skHi:'#f0d7c4',skSh:'#b4947c',age:.86,eye:'#4f6b7e',brow:'#7a7872',browH:4.6,beard:'none',mo:0,bald:0,hr:'#b4b2ac',asian:0},
  CN:{sk:'#e4c09c',skHi:'#f2d6b8',skSh:'#b9926e',age:.72,eye:'#1c140f',brow:'#252427',browH:3.8,beard:'none',mo:0,bald:2,hr:'#2a292d',asian:1},
  IN:{sk:'#c48e68',skHi:'#dba882',skSh:'#936342',age:.68,eye:'#241810',brow:'#5e5c58',browH:4.5,beard:'none',mo:1,moC:'#8e8b86',bald:0,hr:'#b8b6b2',asian:0},
  JP:{sk:'#e4c2a2',skHi:'#f2d8be',skSh:'#b99576',age:.56,eye:'#1b140f',brow:'#202024',browH:3.9,beard:'none',mo:0,bald:0,hr:'#252529',asian:1},
  KR:{sk:'#e2be9e',skHi:'#f1d4b8',skSh:'#b69070',age:.50,eye:'#1b140f',brow:'#1d1e22',browH:3.9,beard:'none',mo:0,bald:0,hr:'#222328',asian:1},
  PK:{sk:'#c8946e',skHi:'#dfae88',skSh:'#996946',age:.58,eye:'#231811',brow:'#1c1a19',browH:4.8,beard:'none',mo:1,moC:'#23201e',bald:0,hr:'#1f1d1c',asian:0},
  SA:{sk:'#cda07c',skHi:'#e1b998',skSh:'#a07454',age:.62,eye:'#241911',brow:'#34302c',browH:4.6,beard:'full',b0:'#56504b',b1:'#9c9790',mo:1,moC:'#4c4742',bald:0,hr:'#5e5955',asian:0},
  AE:{sk:'#cfa27e',skHi:'#e3bc9b',skSh:'#a27756',age:.66,eye:'#251a12',brow:'#4e4a45',browH:4.6,beard:'full',b0:'#d5d3cd',b1:'#a4a098',mo:1,moC:'#b4b0a8',bald:0,hr:'#cbc9c4',asian:0},
  TR:{sk:'#d9ac8a',skHi:'#ebc6a6',skSh:'#ae8161',age:.68,eye:'#2b1e14',brow:'#3c3a38',browH:4.5,beard:'none',mo:0,bald:0,hr:'#5a5957',asian:0},
  EG:{sk:'#ce9e7a',skHi:'#e2b795',skSh:'#a17352',age:.58,eye:'#251910',brow:'#2d2b29',browH:4.6,beard:'none',mo:1,moC:'#3a3734',bald:0,hr:'#454340',asian:0}
};
function ldrFaceTex(tex,fac){if(fac==='KP')return dlFaceTex(tex);if(!tex||!tex.image||!tex.image.width)return tex;
  let m=LDRTEX.get(tex);if(!m){m={};LDRTEX.set(tex,m);}const lf=LDR_FACE[fac]?fac:'US';if(m[lf])return m[lf];
  const F=LDR_FACE[lf],hexA=(hx,a)=>{const c=new THREE.Color(hx);return`rgba(${Math.round(c.r*255)},${Math.round(c.g*255)},${Math.round(c.b*255)},${a})`;};
  let out=tex;try{const cv=document.createElement('canvas');cv.width=768;cv.height=768;const x=cv.getContext('2d');x.drawImage(tex.image,0,0,768,768);
    const hl=(cx,cy,rx,ry,col,fade)=>{const R=Math.max(rx,ry),g=x.createRadialGradient(cx,cy,1,cx,cy,R);g.addColorStop(0,col);g.addColorStop(1,fade);x.save();x.translate(cx,cy);x.scale(rx/R,ry/R);x.fillStyle=g;x.beginPath();x.arc(0,0,R,0,7);x.fill();x.restore();};
    const skFade=hexA(F.sk,0);
    for(const ox of [0,256]){
      // Base studio skin coat (0.92 opacity removes young soldier stubble & goggle shadows)
      x.save();x.globalAlpha=.92;
      const sg=x.createLinearGradient(ox+128,334,ox+128,460);sg.addColorStop(0,F.skSh);sg.addColorStop(.20,F.sk);sg.addColorStop(.82,F.sk);sg.addColorStop(1,F.skSh);
      x.fillStyle=sg;x.beginPath();x.ellipse(ox+128,399,66,64,0,0,7);x.fill();x.restore();
      // Subtle radial cheekbones, forehead, nose bridge, and chin highlights + jaw contour
      hl(ox+92,411,26,20,hexA(F.skHi,.66),skFade);hl(ox+164,411,26,20,hexA(F.skHi,.66),skFade);
      hl(ox+128,448,36,14,hexA(F.skHi,.54),skFade);hl(ox+128,422,8.5,20,hexA(F.skHi,.68),skFade);
      hl(ox+128,364,20,12,hexA(F.skHi,.42),skFade);
      hl(ox+113,416,8,16,hexA(F.skSh,.38),skFade);hl(ox+143,416,8,16,hexA(F.skSh,.38),skFade);
      hl(ox+128,342,46,12,hexA(F.skSh,.44),skFade);
      // Natural temple shading blending smoothly to ears
      x.fillStyle=hexA(F.sk,.84);x.fillRect(ox,395,64,62);x.fillRect(ox+192,395,64,62);
      // Subtle age lines (forehead creases, nasolabial folds, under-eye lines)
      if(F.age>.22){const aa=Math.min(.48,(F.age-.2)*.62);
        x.strokeStyle=hexA(F.skSh,aa);x.lineWidth=1.2;
        for(const ly of[451,457]){x.beginPath();x.moveTo(ox+100,ly);x.quadraticCurveTo(ox+128,ly-2.2,ox+156,ly);x.stroke();}
        x.strokeStyle=hexA(F.skSh,aa*1.08);x.lineWidth=1.35;
        for(const sd of[-1,1]){x.beginPath();x.moveTo(ox+128+sd*12,405);x.quadraticCurveTo(ox+128+sd*21,398,ox+128+sd*24,389);x.stroke();}
        x.strokeStyle=hexA(F.skSh,aa*.78);x.lineWidth=1.0;
        for(const sd of[-1,1]){const ex=ox+(sd<0?106:150);x.beginPath();x.moveTo(ex-sd*9,424.5);x.quadraticCurveTo(ex,422.5,ex+sd*10,424.5);x.stroke();}}
      // Nose tip shadow & nostrils (upside-down Y: y=402..410)
      hl(ox+128,402,11.5,4.8,hexA(F.skSh,.52),skFade);x.fillStyle='rgba(88,54,38,0.58)';
      for(const dx of[-6.8,6.8]){x.beginPath();x.ellipse(ox+128+dx,406,3.0,2.0,0,0,7);x.fill();}
      // Muted-rose lips (y=385..395)
      x.fillStyle='#a86d5c';x.beginPath();x.moveTo(ox+112,391);x.quadraticCurveTo(ox+122,395,ox+128,393.4);x.quadraticCurveTo(ox+134,395,ox+144,391);x.quadraticCurveTo(ox+128,390,ox+112,391);x.fill();
      x.fillStyle='#bc806e';x.beginPath();x.moveTo(ox+112,391);x.quadraticCurveTo(ox+128,384.5,ox+144,391);x.quadraticCurveTo(ox+128,390.4,ox+112,391);x.fill();
      x.strokeStyle='rgba(108,64,52,0.56)';x.lineWidth=1.05;x.beginPath();x.moveTo(ox+111,391);x.quadraticCurveTo(ox+128,390,ox+145,391);x.stroke();
      // Detailed sclera, authentic iris & eyelids (East Asian monolid sculpting for CN/JP/KR)
      for(const sd of[-1,1]){const ex=ox+(sd<0?106:150),ey=430,inX=ex-sd*11,outX=ex+sd*11;
        x.strokeStyle=hexA(F.skSh,.46);x.lineWidth=F.asian?2.4:2.0;
        x.beginPath();x.moveTo(inX,ey+2.2);x.quadraticCurveTo(ex,ey+(F.asian?6.4:7.0),outX,ey+4.2);x.stroke();
        x.save();x.beginPath();
        if(F.asian){x.moveTo(inX,ey-1.6);x.quadraticCurveTo(ex,ey+4.6,outX,ey+1.2);x.quadraticCurveTo(ex,ey-3.2,inX,ey-1.6);}
        else{x.moveTo(inX,ey-1.2);x.quadraticCurveTo(ex,ey+5.2,outX,ey+.6);x.quadraticCurveTo(ex,ey-3.6,inX,ey-1.2);}
        x.closePath();x.clip();
        x.fillStyle='#ece7df';x.fillRect(ex-14,ey-7,28,14);
        x.fillStyle=F.eye;x.beginPath();x.arc(ex,ey+.4,F.asian?4.0:4.3,0,7);x.fill();
        x.fillStyle=hexA(F.eye,.45);x.beginPath();x.arc(ex,ey+.4,3.1,0,7);x.fill();
        x.fillStyle='#090706';x.beginPath();x.arc(ex,ey+.4,1.95,0,7);x.fill();
        x.fillStyle='#f8f4ed';x.beginPath();x.arc(ex-1.25,ey+1.55,.9,0,7);x.fill();x.restore();
        x.strokeStyle='#181412';x.lineWidth=1.75;x.beginPath();
        x.moveTo(inX,ey+(F.asian?-1.6:-1.2));x.quadraticCurveTo(ex,ey+(F.asian?4.6:5.2),outX,ey+(F.asian?1.2:.6));x.stroke();
        if(F.asian){x.strokeStyle=hexA(F.skSh,.38);x.lineWidth=.85;x.beginPath();x.moveTo(inX+sd*2,ey-2.0);x.quadraticCurveTo(ex,ey-3.3,outX-sd,ey+.6);x.stroke();}}
      // Matching eyeball UV (cx=ox+128, cy=304)
      x.fillStyle='#ece7df';x.beginPath();x.arc(ox+128,304,18,0,7);x.fill();
      x.fillStyle=F.eye;x.beginPath();x.arc(ox+128,304,13.5,0,7);x.fill();
      x.fillStyle='#080605';x.beginPath();x.arc(ox+128,304,6.4,0,7);x.fill();
      x.fillStyle='#e8e2d8';x.beginPath();x.arc(ox+123,299,2.2,0,7);x.fill();
      // Tailored eyebrows (y=441..448)
      const bh=F.browH||4.4;x.fillStyle=F.brow;
      for(const sd of[-1,1]){const bx0=ox+(sd<0?118:138),bx1=ox+(sd<0?(F.asian?98:92):(F.asian?158:164));
        x.beginPath();x.moveTo(bx0,441.5);x.quadraticCurveTo((bx0+bx1)/2,443.8,bx1,441.8);x.lineTo(bx1,441.8+bh*.86);x.quadraticCurveTo((bx0+bx1)/2,443.8+bh,bx0,441.5+bh*.92);x.closePath();x.fill();}
      // Multi-layered hair-stroke facial hair blended smoothly into cheeks
      if(F.beard&&F.beard!=='none'){x.save();x.beginPath();
        if(F.beard==='jaw'){
          x.moveTo(ox+77,406);x.quadraticCurveTo(ox+76,368,ox+94,347);x.quadraticCurveTo(ox+128,334,ox+162,347);
          x.quadraticCurveTo(ox+180,368,ox+179,406);x.lineTo(ox+168,402);x.quadraticCurveTo(ox+158,382,ox+128,378);x.quadraticCurveTo(ox+98,382,ox+88,402);
        }else if(F.beard==='trim'){
          x.moveTo(ox+73,412);x.quadraticCurveTo(ox+71,372,ox+88,348);x.quadraticCurveTo(ox+128,335,ox+168,348);
          x.quadraticCurveTo(ox+185,372,ox+183,412);x.lineTo(ox+169,409);x.quadraticCurveTo(ox+162,387,ox+146,382);
          x.quadraticCurveTo(ox+128,379,ox+110,382);x.quadraticCurveTo(ox+94,387,ox+87,409);
        }else{
          x.moveTo(ox+68,420);x.quadraticCurveTo(ox+65,372,ox+84,348);x.quadraticCurveTo(ox+128,333,ox+172,348);
          x.quadraticCurveTo(ox+191,372,ox+188,420);x.lineTo(ox+170,416);x.quadraticCurveTo(ox+163,389,ox+147,383);
          x.quadraticCurveTo(ox+128,379,ox+109,383);x.quadraticCurveTo(ox+93,389,ox+86,416);
        }
        x.closePath();
        const bg=x.createRadialGradient(ox+128,362,10,ox+128,376,66);
        bg.addColorStop(0,hexA(F.b0,.88));bg.addColorStop(.68,hexA(F.b1,.76));bg.addColorStop(1,hexA(F.b1,0));
        x.fillStyle=bg;x.fill();x.clip();
        for(let i=0;i<320;i++){const px=ox+68+((i*37)%120),py=336+((i*53)%86),len=4.2+(i%4)*1.3,lean=((px-(ox+128))/60)*2.2;
          x.strokeStyle=i%4===0?hexA(F.b1,.72):i%3===0?hexA(F.b0,.58):hexA(F.b0,.84);
          x.lineWidth=i%5===0?1.35:.9;x.beginPath();x.moveTo(px,py);x.lineTo(px+lean,py+len);x.stroke();}
        x.restore();
        if(F.soul){x.fillStyle=hexA(F.b0,.78);x.beginPath();x.moveTo(ox+122,386);x.quadraticCurveTo(ox+128,375,ox+134,386);x.closePath();x.fill();}}
      if(F.mo){const mc=F.moC||F.b0||F.hr;x.save();x.beginPath();
        if(F.beard==='jaw'){x.moveTo(ox+104,388);x.quadraticCurveTo(ox+116,399,ox+128,396);x.quadraticCurveTo(ox+140,399,ox+152,388);
          x.lineTo(ox+151,397);x.quadraticCurveTo(ox+140,404,ox+128,402.5);x.quadraticCurveTo(ox+116,404,ox+105,397);}
        else{x.moveTo(ox+103,389);x.quadraticCurveTo(ox+116,399.5,ox+128,396.5);x.quadraticCurveTo(ox+140,399.5,ox+153,389);
          x.lineTo(ox+153,399);x.quadraticCurveTo(ox+140,405,ox+128,403);x.quadraticCurveTo(ox+116,405,ox+103,399);}
        x.closePath();x.fillStyle=hexA(mc,.84);x.fill();x.clip();
        for(let i=0;i<54;i++){const px=ox+103+(i*51)%50,py=389+(i*7)%14;x.strokeStyle=hexA(mc,.92);x.lineWidth=.95;x.beginPath();x.moveTo(px,py);x.lineTo(px+((px-(ox+128))*.09),py+3.5);x.stroke();}
        x.restore();}
      // Clean hairline / temple transition
      if(F.bald===2){
        x.fillStyle=hexA(F.sk,.90);x.fillRect(ox,F.soul?446:450,256,F.soul?66:62);
      }else if(F.bald===1){
        x.fillStyle=hexA(F.sk,.88);x.fillRect(ox,454,256,22);
        const hg=x.createLinearGradient(ox,470,ox,484);hg.addColorStop(0,hexA(F.sk,0));hg.addColorStop(1,F.hr);
        x.fillStyle=hg;x.fillRect(ox,470,256,14);x.fillStyle=F.hr;x.fillRect(ox,482,256,30);
      }else if(F.rsPeek){
        const hg=x.createLinearGradient(ox,452,ox,468);hg.addColorStop(0,hexA(F.sk,0));hg.addColorStop(1,F.hr);
        x.fillStyle=hg;x.fillRect(ox,452,256,16);x.fillStyle=F.hr;x.fillRect(ox,466,256,46);
      }else{
        const hg=x.createLinearGradient(ox,454,ox,466);hg.addColorStop(0,hexA(F.sk,0));hg.addColorStop(1,F.hr);
        x.fillStyle=hg;x.fillRect(ox,454,256,12);x.fillStyle=F.hr;x.fillRect(ox,464,256,48);
      }
      x.fillStyle=hexA(F.sk,.62);x.fillRect(ox+192,256,64,74);}
    x.fillStyle=hexA(F.sk,.56);x.fillRect(512,256,256,256);
    const t=texCrisp(new THREE.CanvasTexture(cv));t.colorSpace=THREE.SRGBColorSpace;t.flipY=tex.flipY;t.needsUpdate=true;out=t;}catch(e){console.warn('ldrFaceTex',e);}
  return m[lf]=out;}
function shiaBeardTex(tex){if(!tex||!tex.image||!tex.image.width)return tex;if(SBTEX.has(tex))return SBTEX.get(tex);
  let out=tex;try{const cv=document.createElement('canvas');cv.width=768;cv.height=768;const x=cv.getContext('2d');x.drawImage(tex.image,0,0,768,768);
    for(const ox of [0,256]){
      // Natural trimmed dark military beard & moustache across chin/jaw (y=342..388), lower cheeks (y=380..422), moustache (y=395..404)
      x.save();x.beginPath();
      x.moveTo(ox+70,420);x.quadraticCurveTo(ox+66,374,ox+84,350);x.quadraticCurveTo(ox+128,334,ox+172,350);
      x.quadraticCurveTo(ox+190,374,ox+186,420);x.lineTo(ox+170,418);x.quadraticCurveTo(ox+164,390,ox+148,384);
      x.quadraticCurveTo(ox+128,380,ox+108,384);x.quadraticCurveTo(ox+92,390,ox+86,418);x.closePath();
      const bg=x.createRadialGradient(ox+128,364,8,ox+128,376,64);
      bg.addColorStop(0,'rgba(40,31,25,0.88)');bg.addColorStop(.68,'rgba(48,37,30,0.80)');bg.addColorStop(1,'rgba(62,48,38,0.28)');
      x.fillStyle=bg;x.fill();
      x.clip();
      for(let i=0;i<260;i++){const px=ox+68+((i*37)%120),py=338+((i*53)%86);x.fillStyle=i%3?'rgba(30,23,18,0.42)':'rgba(62,48,38,0.36)';x.fillRect(px,py,1.6,3.2);}
      x.restore();
      // Moustache cleanly above upper lip (y=395..404) joining corners into beard
      x.fillStyle='rgba(40,31,25,0.86)';x.beginPath();
      x.moveTo(ox+104,389);x.quadraticCurveTo(ox+116,399,ox+128,396.5);x.quadraticCurveTo(ox+140,399,ox+152,389);
      x.lineTo(ox+153,399);x.quadraticCurveTo(ox+140,404.5,ox+128,403);x.quadraticCurveTo(ox+116,404.5,ox+103,399);x.closePath();x.fill();}
    const t=texCrisp(new THREE.CanvasTexture(cv));t.colorSpace=THREE.SRGBColorSpace;t.flipY=tex.flipY;t.needsUpdate=true;out=t;}catch(e){console.warn('shiaBeardTex',e);}
  SBTEX.set(tex,out);return out;}
function mergeSoldier(m,key){const inner=m.userData.inner;if(!inner)return false;const sk=[];inner.traverse(o=>{if(o.isSkinnedMesh)sk.push(o);});if(!sk.length)return false;
  let skel=sk[0].skeleton;if(!skel||sk.some(o=>!o.skeleton||o.skeleton.bones.length!==skel.bones.length||o.skeleton.bones.some((b,i)=>b!==skel.bones[i])||Array.isArray(o.material)||!o.geometry.attributes.skinIndex))return false;
  let E=SOLM[key];
  const gear=[];skel.bones.forEach((b,bi)=>{for(const c of b.children)if(c.isMesh&&c.userData.gear&&!c.isSkinnedMesh)gear.push([c,bi]);});
  if(!E&&sk.length<2&&!gear.length)return false;const tex=sk[0].material.map||null;if(sk.some(o=>(o.material.map||null)!==tex||(tex&&!o.geometry.attributes.uv)))return false;
  if(!E){const parts=[];let nv=0,ni=0;const nm=new THREE.Matrix3(),M=new THREE.Matrix4(),v=new THREE.Vector3(),col=new THREE.Color();
    // each part may carry its own inverse-bind matrices (same joints, offset by a constant): fold that offset into its vertices
    for(const o of sk){const X=new THREE.Matrix4().copy(skel.boneInverses[0]).invert().multiply(o.skeleton.boneInverses[0]);for(let j=1;j<skel.bones.length;j++){const Y=new THREE.Matrix4().copy(skel.boneInverses[j]).invert().multiply(o.skeleton.boneInverses[j]);if(Y.elements.some((x,k)=>Math.abs(x-X.elements[k])>1e-3))return false;}
      parts.push({g:o.geometry,M:X.multiply(o.bindMatrix),c:o.material.color||new THREE.Color(1,1,1),sk:true});}
    for(const [c,bi] of gear){c.updateMatrix();parts.push({g:c.geometry,M:new THREE.Matrix4().copy(skel.boneInverses[bi]).invert().multiply(c.matrix),c:c.material.color||new THREE.Color(1,1,1),bi});}
    for(const p of parts){nv+=p.g.attributes.position.count;ni+=p.g.index?p.g.index.count:p.g.attributes.position.count;}
    const P=new Float32Array(nv*3),N=new Float32Array(nv*3),C=new Float32Array(nv*3),UV=tex?new Float32Array(nv*2):null,SI=new Uint16Array(nv*4),SW=new Float32Array(nv*4),I=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let ov=0,oi=0;
    for(const p of parts){const g=p.g,pa=g.attributes.position,na=g.attributes.normal,ca=g.attributes.color,n=pa.count;nm.getNormalMatrix(p.M);
      for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i).applyMatrix4(p.M);P[(ov+i)*3]=v.x;P[(ov+i)*3+1]=v.y;P[(ov+i)*3+2]=v.z;
        if(na){v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();}else v.set(0,1,0);N[(ov+i)*3]=v.x;N[(ov+i)*3+1]=v.y;N[(ov+i)*3+2]=v.z;
        col.copy(p.c);if(ca)col.multiply(new THREE.Color(ca.getX(i),ca.getY(i),ca.getZ(i)));C[(ov+i)*3]=col.r;C[(ov+i)*3+1]=col.g;C[(ov+i)*3+2]=col.b;
        if(UV){const ua=p.sk&&g.attributes.uv;UV[(ov+i)*2]=ua?ua.getX(i):-4;UV[(ov+i)*2+1]=ua?ua.getY(i):-4;}
        if(p.sk){const a=g.attributes.skinIndex,w=g.attributes.skinWeight;for(let k=0;k<4;k++){SI[(ov+i)*4+k]=a.getComponent(i,k);SW[(ov+i)*4+k]=w.getComponent(i,k);}}else{SI[(ov+i)*4]=p.bi;SW[(ov+i)*4]=1;}}
      if(g.index){const ix=g.index.array;for(let i=0;i<ix.length;i++)I[oi+i]=ix[i]+ov;oi+=ix.length;}else{for(let i=0;i<n;i++)I[oi+i]=ov+i;oi+=n;}ov+=n;}
    const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('normal',new THREE.BufferAttribute(N,3));geo.setAttribute('color',new THREE.BufferAttribute(C,3));if(UV)geo.setAttribute('uv',new THREE.BufferAttribute(UV,2));
    geo.setAttribute('skinIndex',new THREE.BufferAttribute(SI,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(SW,4));geo.setIndex(new THREE.BufferAttribute(I,1));
    const kp=key.split('|'),sk0=kp[0],fac0=kp[3],kd0=kp[4],vr0=parseInt((kp[5]||'v0').slice(1),10)||0;
    const nSk=parts.reduce((q,p)=>q+(p.sk?p.g.attributes.position.count:0),0);
    if(/\|spy\|v\d$/.test(key))try{spyPaint(geo,skel,tex);}catch(er){console.warn('spyPaint',er);}
    else if(/\|ldr\|v\d$/.test(key))try{const L=LDRLOOK[LDRLOOK[fac0]?fac0:'IR'];spyPaint(geo,skel,tex,L.c,L.skin,nSk);}catch(er){console.warn('ldrPaint',er);}
    else if(sk0==='sol_m'){try{const kpL=kitPieces(fac0,vr0);if(fac0==='DW'||OWNHEAD.test(kd0||'')||kd0==='guer'||kpL.some(q=>q==='beret'||q==='helmet'||q==='scrimOl'||q==='scrimSand'||q==='bandana')){
      const bp=nm=>{const j=skel.bones.findIndex(b=>b.name===nm);return j<0?null:new THREE.Vector3().setFromMatrixPosition(new THREE.Matrix4().copy(skel.boneInverses[j]).invert());},hb=bp('head'),hi=bp('hips');
      if(hb&&hi){const kb=hb.distanceTo(hi)/5.2,up=hb.clone().sub(hi).normalize(),c=hb.clone().add(up.clone().multiplyScalar(1.35*kb));c.z+=.20*kb;
        const pa2=geo.attributes.position,rm=.78*kb,hbi=skel.bones.findIndex(b=>b.name==='head'),hti=skel.bones.findIndex(b=>b.name==='HeadTop_End');
        for(let i=0;i<nSk;i++){const b0=SI[i*4];if(b0!==hbi&&b0!==hti)continue;v.fromBufferAttribute(pa2,i).sub(c);if(v.dot(up)<.16*kb)continue;const d=v.length();if(d>rm){v.multiplyScalar(rm/d).add(c);pa2.setXYZ(i,v.x,v.y,v.z);}}pa2.needsUpdate=true;}}}catch(er){console.warn('capTuck',er);}}
    let keep=null;if(!(m.userData.anims&&m.userData.anims.length))try{keep=solPrune(geo,skel);}catch(er){console.warn('solPrune',er);keep=null;}
    // one material for the whole soldier: the uniform's (most triangles among the coloured parts), white so the baked
    // vertex colours show, keeping its weathering shader hook
    let src=sk[0].material,best=-1;for(const o of sk){const c=o.material.color,t=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count;if(c&&c.r*.3+c.g*.59+c.b*.11>.02&&t>best){best=t;src=o.material;}}
    if(/\|ldr\|v\d$/.test(key)){src=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.88,metalness:0});}/* leaders: clean cloth - no camo, field grime or dust (the dust tint shows as pale blotches on dark cloth) */
    const mat=src.clone();mat.onBeforeCompile=src.onBeforeCompile;mat.customProgramCacheKey=src.customProgramCacheKey;mat.vertexColors=true;if(mat.color){const lb=/\|(ldr|spy)\|v\d$/.test(key)?1:1.15;mat.color.setRGB(lb,lb,lb);}/* +15% albedo: soldiers read as near-black silhouettes at RTS distance */
    const useTex=(/\|ldr\|v\d$/.test(key)&&sk0==='sol_m'&&tex)?ldrFaceTex(tex,fac0):(sk0==='sol_m'&&/^(IR|RS|DW|RV|OB)$/.test(fac0)&&kd0!=='ldr'&&kd0!=='spy'&&tex)?shiaBeardTex(tex):tex;
    mat.map=useTex;
    if(useTex){const ob=src.onBeforeCompile,ck=src.customProgramCacheKey;mat.onBeforeCompile=(sh,r)=>{if(ob)ob.call(src,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#ifdef USE_MAP\nvec4 sampledDiffuseColor=texture2D(map,vMapUv);if(vMapUv.x<-2.)sampledDiffuseColor=vec4(1.);diffuseColor*=sampledDiffuseColor;\n#endif');};
      mat.customProgramCacheKey=()=>(ck?ck.call(src):'')+'|solgear';}
    E=SOLM[key]={geo,mat,keep,nb:skel.bones.length,gn:parts.reduce((n,p)=>n+(p.sk?0:p.g.attributes.position.count),0)};}
  if(!E.lo)try{E.lo=lowSoldierGeo(E.geo,E.gn);}catch(er){E.lo=null;}if(typeof gcKeep==='function'){gcKeep(E.geo);gcKeep(E.lo);}/* shared by every soldier of this look: never freed by the GPU clean-up (re-sending it mid-battle was a hitch) */
  if(E.keep&&skel.bones.length===E.nb){const B=skel.bones,I=skel.boneInverses;skel=new THREE.Skeleton(E.keep.map(i=>B[i]),E.keep.map(i=>I[i]));const ks=new Set(skel.bones);for(const b of B)if(!ks.has(b)&&b.parent&&ks.has(b.parent))b.parent.remove(b);}
  let lm0=null;if(E.lo){const lm=lm0=new THREE.SkinnedMesh(E.lo,E.mat);skinBS(lm);lm.name='soldierLo';lm.userData.lo=1;lm.userData.gearN=E.gn;lm.castShadow=true;lm.receiveShadow=sk[0].receiveShadow;lm.frustumCulled=sk[0].frustumCulled;lm.visible=false;sk[0].parent.add(lm);lm.bind(skel,new THREE.Matrix4());}
  const mm=new THREE.SkinnedMesh(E.geo,E.mat);skinBS(mm);mm.name='soldier';if(E.lo)mm.userData.loGeo=E.lo;mm.userData.gearN=E.gn;mm.castShadow=true;mm.receiveShadow=sk[0].receiveShadow;mm.frustumCulled=sk[0].frustumCulled;
  sk[0].parent.add(mm);mm.bind(skel,new THREE.Matrix4());if(!SOLB.on||typeof SCN==='undefined'||!SCN||!SCN.userData||!SCN.userData._battleScn)bonePool(skel);if(lm0)solbReg(lm0,E.mat);solbReg(mm,E.mat);for(const o of sk)o.parent.remove(o);for(const [c] of gear)c.parent.remove(c);return true;}
/* a supply truck's crate load: one shared shape for every truck (it was built new per truck) */
/* Instanced soldiers (smoothaudit2, Abdullah 2026-11-17 "Ensure the game runs smoothly"). Every merged soldier figure was a draw
   call of its own - plus its own shadow draw, its own draw in the soft-shadow (AO) depth pass and its own bone-texture upload:
   ~190 + ~50 draws and ~200 uploads per frame in a big battle. Now all figures of one look (shape + material, near or far
   version) are drawn together by ONE instanced draw; their bone matrices are packed into one shared texture sent once a frame
   (only the rows in use). The figure meshes stay where they were (squad, LOD switch, losses, bone posing, hiding all unchanged)
   but sit on layer 7, which the cameras do not draw, while the batch draws them. Same shape, material and shader code: only
   where the bones are read from changes. Figures in other scenes (command-bar portrait, encyclopedia) are drawn as before. */
const SOLB={reg:new Set(),list:[],by:new Map(),U:{value:null},tex:null,arr:null,W:1024,H:0,rows:0,root:null,on:true,/* kill switch. Abdullah 2026-11-21 10:10 'Units move in a laggy way' -> 'Yes, faster drawing': batched soldiers back on (old one-by-one drawing dropped him to 55 FPS) */ dm:null,stamp:0,done:-1,draw:[]};
const SOLB_PARS='attribute vec4 skinIndex;attribute vec4 skinWeight;attribute vec3 sI;uniform highp sampler2D sBoneTex;mat4 sBX,sBY,sBZ,sBW;bool sOk=false;\n'+
  'mat4 sBone(float i){int j=int(sI.x)+int(i)*4;int w=textureSize(sBoneTex,0).x;int x=j%w;int y=j/w;return mat4(texelFetch(sBoneTex,ivec2(x,y),0),texelFetch(sBoneTex,ivec2(x+1,y),0),texelFetch(sBoneTex,ivec2(x+2,y),0),texelFetch(sBoneTex,ivec2(x+3,y),0));}\n'+
  'void sLoad(){if(sOk)return;sOk=true;sBX=sBone(skinIndex.x);sBY=sBone(skinIndex.y);sBZ=sBone(skinIndex.z);sBW=sBone(skinIndex.w);}\nmat4 sSkin(){return sBX*skinWeight.x+sBY*skinWeight.y+sBZ*skinWeight.z+sBW*skinWeight.w;}\n';
// the figure's own skinning chunks, reading its bones from the shared texture (sI.x = its first texel); the weathering/look code keeps
// the figure's own base height (sI.y) and scale (sI.z) it used to read from the mesh's model matrix (the batch mesh sits at the origin)
function solbPatch(sh){sh.uniforms.sBoneTex=SOLB.U;sh.vertexShader=sh.vertexShader.replace('#include <skinning_pars_vertex>',SOLB_PARS).replace('#include <skinbase_vertex>','sLoad();')
  .replace('#include <skinnormal_vertex>','sLoad();objectNormal=(sSkin()*vec4(objectNormal,0.)).xyz;').replace('#include <skinning_vertex>','sLoad();transformed=(sSkin()*vec4(transformed,1.)).xyz;')
  .replace('vOY=(modelMatrix*vec4(0.,0.,0.,1.)).y;','vOY=sI.y;').replace('float lkS=length(vec3(modelMatrix[0]));','float lkS=sI.z;');}
function solbReg(m,mat){if(!m||!SOLB.on||typeof SCN==='undefined'||!SCN||!SCN.userData||!SCN.userData._battleScn)return;m.userData.solMat=mat;SOLB.reg.add(m);if(typeof decalUpdate==='function'&&SCN.onBeforeRender!==decalUpdate)SCN.onBeforeRender=decalUpdate;}
function solbTex(texels){const need=Math.ceil(texels/SOLB.W);if(SOLB.tex&&need<=SOLB.H)return;let h=Math.max(64,SOLB.H);while(h<need)h*=2;if(SOLB.tex)SOLB.tex.dispose();
  SOLB.arr=new Float32Array(SOLB.W*h*4);const t=SOLB.tex=new THREE.DataTexture(SOLB.arr,SOLB.W,h,THREE.RGBAFormat,THREE.FloatType);t.needsUpdate=true;SOLB.H=h;SOLB.U.value=t;}
function solbBatch(m,geoOv){const geo=geoOv||m.geometry,mat=m.userData.solMat;let M=SOLB.by.get(geo);if(!M)SOLB.by.set(geo,M=new Map());let b=M.get(mat);if(b)return b;
  const g=new THREE.InstancedBufferGeometry();g.index=geo.index;for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k]);g.instanceCount=0;
  let gLo=null;const lg=geoOv?null:m.userData.loGeo;if(lg&&lg!==geo){gLo=new THREE.InstancedBufferGeometry();gLo.index=lg.index;for(const k in lg.attributes)gLo.setAttribute(k,lg.attributes[k]);gLo.instanceCount=0;if(typeof gcKeep==='function')gcKeep(gLo);}
  const mt=mat.clone(),ob=mat.onBeforeCompile,ck=mat.customProgramCacheKey;mt.onBeforeCompile=(sh,r)=>{if(ob)ob.call(mat,sh,r);solbPatch(sh);};mt.customProgramCacheKey=()=>(ck?ck.call(mat):'')+'|solI';
  if(!SOLB.dm){SOLB.dm=new THREE.MeshDepthMaterial();SOLB.dm.onBeforeCompile=solbPatch;SOLB.dm.customProgramCacheKey=()=>'solI';SOLB.am=new THREE.MeshBasicMaterial({colorWrite:false});SOLB.am.onBeforeCompile=solbPatch;SOLB.am.customProgramCacheKey=()=>'solIA';}
  const ms=new THREE.Mesh(g,mt);ms.name='solBatch';ms.frustumCulled=false;ms.matrixAutoUpdate=false;ms.castShadow=true;ms.receiveShadow=m.receiveShadow;ms.customDepthMaterial=SOLB.dm;ms.visible=false;
  b={g,gLo,mt,ms,cap:0,n:0,a:null,isLo:!!(geoOv||m.userData.lo)};M.set(mat,b);SOLB.list.push(b);if(SOLB.root)SOLB.root.add(ms);if(typeof gcKeep==='function')gcKeep(g);return b;}
const SOLM4=new THREE.Matrix4(),_SHFR={stamp:-1,fr:new THREE.Frustum()};
function sharedFrustum(force){if(force||typeof CAM==='undefined'||!CAM)return null;if(_SHFR.stamp!==SOLB.stamp){_SHFR.stamp=SOLB.stamp;CAM.updateMatrixWorld();SOLM4.multiplyMatrices(CAM.projectionMatrix,CAM.matrixWorldInverse);_SHFR.fr.setFromProjectionMatrix(SOLM4);}return _SHFR.fr;}
/* refill every batch from the figures drawn this frame (called just before the battle scene is drawn) */
function solbFill(force){if((!SOLB.reg.size&&!SOLB.list.length)||typeof SCN==='undefined'||!SCN)return;if(!force&&SOLB.done===SOLB.stamp)return;SOLB.done=SOLB.stamp;
  if(!SOLB.root||SOLB.root.parent!==SCN){if(!SOLB.root){SOLB.root=new THREE.Group();SOLB.root.name='solBatches';SOLB.root.matrixAutoUpdate=false;}SCN.add(SOLB.root);for(const b of SOLB.list)if(b.ms.parent!==SOLB.root)SOLB.root.add(b.ms);}
  for(const b of SOLB.list)b.n=0;const draw=SOLB.draw;draw.length=0;let tx=0;const load=!!window.LOADING;const fr=sharedFrustum(load);const sp=SOLB.sp||(SOLB.sp=new THREE.Sphere());
  const flv=typeof fxLv==='function'?fxLv():0,gMode=typeof SET!=='undefined'&&SET?SET.gfx:'auto',loG=gMode==='low'?2:gMode==='med'?1:0;
  const hasC=!load&&typeof CAM!=='undefined'&&CAM,cpx=hasC?CAM.position.x:0,cpz=hasC?CAM.position.z:0;
  const solLoD=loG===2||flv>=3?300:loG===1||flv>=1?420:540,solLoD2=solLoD*solLoD;
  for(const m of SOLB.reg){const sr=m.userData._sRoot;if(sr&&sr.parent===SCN&&!sr.visible){if(m.layers.mask!==128&&SOLB.on&&m.material===m.userData.solMat)m.layers.set(7);continue;}
    let q=m,prev=m,v=true;while(q.parent){if(!q.visible)v=false;prev=q;q=q.parent;}
    if(q!==SCN||!SOLB.on||m.material!==m.userData.solMat||!m.skeleton){if(m.layers.mask!==1)m.layers.set(0);if(q!==SCN){if((m.userData.solOff=(m.userData.solOff||0)+1)>(load?64:8))SOLB.reg.delete(m);}continue;}
    m.userData._sRoot=prev;m.userData.solOff=0;if(m.layers.mask!==128)m.layers.set(7);if(!v)continue;
    const e=m.matrixWorld.elements;if(fr&&m.frustumCulled){sp.center.set(e[12],e[13]+8,e[14]);sp.radius=18;if(!fr.intersectsSphere(sp))continue;}/* per figure, like three.js did */
    let gOv=null;if(hasC&&m.userData.loGeo){const dx=e[12]-cpx,dz=e[14]-cpz;if(dx*dx+dz*dz>solLoD2)gOv=m.userData.loGeo;}
    const b=solbBatch(m,gOv);b.n++;draw.push(m,b,tx);tx+=m.skeleton.bones.length*4;}
  if(!draw.length){for(const b of SOLB.list){b.g.instanceCount=0;if(b.gLo)b.gLo.instanceCount=0;b.ms.visible=false;}return;}
  solbTex(tx);const A=SOLB.arr;for(const b of SOLB.list){if(b.n>b.cap){b.cap=Math.max(256,Math.ceil(b.n*2));b.a=new THREE.InstancedBufferAttribute(new Float32Array(b.cap*3),3);b.a.setUsage(THREE.DynamicDrawUsage);b.g.setAttribute('sI',b.a);if(b.gLo)b.gLo.setAttribute('sI',b.a);}b.k=0;}
  for(let i=0;i<draw.length;i+=3){const m=draw[i],b=draw[i+1],t0=draw[i+2],sk=m.skeleton,B=sk.bones,I=sk.boneInverses,rg=RGS.get(m);if(rg&&rg.f.userData.rgA){const a=rg.f.matrixWorld.elements,a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],a10=a[10],a11=a[11],a12=a[12],a13=a[13],a14=a[14],a15=a[15],K=rg.K;for(let j=0,o=t0*4;j<B.length;j++,o+=16){const ko=j*16;for(let c=0;c<16;c+=4){const b0=K[ko+c],b1=K[ko+c+1],b2=K[ko+c+2],b3=K[ko+c+3];A[o+c]=a0*b0+a4*b1+a8*b2+a12*b3;A[o+c+1]=a1*b0+a5*b1+a9*b2+a13*b3;A[o+c+2]=a2*b0+a6*b1+a10*b2+a14*b3;A[o+c+3]=a3*b0+a7*b1+a11*b2+a15*b3;}}}else{for(let j=0,o=t0*4;j<B.length;j++,o+=16){const a=B[j].matrixWorld.elements,be=I[j].elements,a0=a[0],a1=a[1],a2=a[2],a3=a[3],a4=a[4],a5=a[5],a6=a[6],a7=a[7],a8=a[8],a9=a[9],a10=a[10],a11=a[11],a12=a[12],a13=a[13],a14=a[14],a15=a[15];for(let c=0;c<16;c+=4){const b0=be[c],b1=be[c+1],b2=be[c+2],b3=be[c+3];A[o+c]=a0*b0+a4*b1+a8*b2+a12*b3;A[o+c+1]=a1*b0+a5*b1+a9*b2+a13*b3;A[o+c+2]=a2*b0+a6*b1+a10*b2+a14*b3;A[o+c+3]=a3*b0+a7*b1+a11*b2+a15*b3;}}}
    const e=m.matrixWorld.elements,o=b.k*3;b.a.array[o]=t0;b.a.array[o+1]=e[13];b.a.array[o+2]=Math.hypot(e[0],e[1],e[2]);b.k++;}
  const ovr=!!SCN.overrideMaterial,loSh=!(loG===2||flv>=3||(typeof cam!=='undefined'&&cam&&cam.dist>580));
  for(const b of SOLB.list){b.g.instanceCount=b.n;if(b.gLo)b.gLo.instanceCount=b.n;b.ms.visible=b.n>0&&!ovr;if(b.isLo)b.ms.castShadow=loSh;if(b.n&&b.a){b.a.clearUpdateRanges();b.a.addUpdateRange(0,b.n*3);b.a.needsUpdate=true;}}
  const t=SOLB.tex,rows=Math.max(1,Math.ceil(tx/SOLB.W));
  const gl=typeof R3!=='undefined'&&R3&&R3.getContext(),tp=gl&&R3.properties.get(t),wt=tp&&tp.__webglTexture;
  if(wt){R3.state.bindTexture(gl.TEXTURE_2D,wt);if(R3.state.pixelStorei)R3.state.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);else gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,SOLB.W,rows,gl.RGBA,gl.FLOAT,A.subarray(0,rows*SOLB.W*4));}
  else t.needsUpdate=true;
  SOLB.rows=rows;}
/* the soft-shadow (AO) depth pass draws everything with one plain material, which cannot read the shared bones: the batches are hidden
   there (the fill runs inside that pass and leaves them hidden) and drawn into the same depth target right after with their own depth-only material */
function solbAO(){if(!SOLB.reg.size)return;solbFill(!!window.LOADING);if(!SOLB.root||SOLB.root.parent!==SCN)return;let any=false;for(const b of SOLB.list)if(b.n){any=true;break;}if(!any)return;
  const ac=R3.autoClear,rv=SOLB.root.visible;R3.autoClear=false;SOLB.root.visible=true;for(const b of SOLB.list){b.ms.material=SOLB.am;if(b.gLo)b.ms.geometry=b.gLo;b.ms.visible=b.n>0;}
  try{R3.render(SOLB.root,CAM);}catch(e){console.warn('solbAO',e);}finally{R3.autoClear=ac;SOLB.root.visible=rv;for(const b of SOLB.list){b.ms.material=b.mt;if(b.gLo)b.ms.geometry=b.g;b.ms.visible=b.n>0;}}}
let HARVCG=null;function harvCargoGeo(){if(!HARVCG){const B=Bld(),W='#7a6240',Wd='#5a4630',T='#5b6445',T2='#666f4d',S='#2a2923';
  /* art-west: a real supply load, not four yellow boxes - pallet, strapped tarp-covered stack, slatted wooden crates, two drums; one merged shared geometry */
  B.box(14,1,14,-5.5,17.8,0,Wd);B.box(14.4,.5,1.4,-5.5,17.2,-4,Wd);B.box(14.4,.5,1.4,-5.5,17.2,4,Wd);
  B.box(10.6,5.6,10.6,-6.5,21,0,T);B.box(9.2,1.8,9.2,-6.5,24.7,0,T2);B.box(7,1,7,-6.5,25.9,0,T);
  for(const x of [-9.5,-3.5]){B.box(.8,6.2,10.9,x,21.2,0,S);B.box(.8,1.9,9.4,x,24.8,0,S);}
  B.box(10.9,.8,.8,-6.5,22.6,-2.5,S);B.box(10.9,.8,.8,-6.5,22.6,2.5,S);
  for(const z of [-4.3,3.9]){B.box(5,4.2,5,-.8,20.4,z,W);for(const y of [18.6,22.2])B.box(5.3,.5,5.3,-.8,y,z,Wd);for(const dx of [-2.2,2.2])for(const dz of [-2.2,2.2])B.box(.6,4.4,.6,-.8+dx,20.4,z+dz,Wd);B.box(5.2,.3,1.1,-.8,22.6,z,'#c9b04a');}
  for(const [x,z] of [[-12.2,-5],[-12.2,5]]){B.cyl(1.7,1.7,4.6,12,x,20.4,z,'#4f5a3c');for(const y of [18.6,20.4,22.2])B.cyl(1.85,1.85,.35,12,x,y,z,'#2e3326');B.cyl(1.2,1.2,.3,10,x,22.8,z,'#222');}
  HARVCG=B.geo();if(typeof gcKeep==='function')gcKeep(HARVCG);}return HARVCG;}
const SOLWALK_C={},WALK_JM=[['uL','uplegL'],['uR','uplegR'],['lL','legL'],['lR','legR'],['hip','hips'],['sp','spine'],['ch','chest'],['hd','head'],['fL','footL'],['fR','footR']];
function setupWalk(m,skKey,sz){const inner=m.userData.inner;if(!inner)return null;const B={};inner.traverse(o=>{if(o.isBone)B[o.name]=o;});
  if(!B.uplegL||!B.uplegR||!B.legL||!B.legR||!B.footL)return null;
  const ck=skKey?(skKey+'|'+(sz||0)):null,C=ck?SOLWALK_C[ck]:null;
  if(C){if(C.th)inner.rotation.y+=C.th;const W={};for(let i=0;i<WALK_JM.length;i++){const [jk,bn]=WALK_JM[i],b=B[bn],cj=C.j[jk];W[jk]=(b&&cj)?{b,q0:cj.q0,ax:cj.ax,up:cj.up}:null;}W.hz=C.hz;W.hy=C.hy;W.kz=C.kz;W.ky=C.ky;W.D0=C.D0;return W;}
  // Everything is measured in the soldier's own frame (m). The soldier is built inside its unit's yaw group (turned 90
  // degrees) before that group's world matrices were ever updated, so the hips used to be read without the turn while
  // the bones' parent rotations included it: the swing axis came out 90 degrees off and the legs swung sideways.
  const hip=()=>{m.updateWorldMatrix(true,true);const pl=m.worldToLocal(new THREE.Vector3().setFromMatrixPosition(B.uplegL.matrixWorld)),pr=m.worldToLocal(new THREE.Vector3().setFromMatrixPosition(B.uplegR.matrixWorld));return[pl,pr];};
  let [pl,pr]=hip(),turnY=0;
  // the rifle-ready stance has the hips turned ~20 degrees; square them to the direction of travel (the model faces +z)
  {const a=Math.atan2(pr.z-pl.z,pr.x-pl.x),tg=Math.abs(a)>Math.PI/2?Math.sign(a)*Math.PI:0,th=a-tg;if(Math.abs(th)>.02){turnY=th;inner.rotation.y+=th;[pl,pr]=hip();}}
  const mq=new THREE.Quaternion();m.getWorldQuaternion(mq);const lat=pr.clone().sub(pl).normalize().applyQuaternion(mq),up=new THREE.Vector3(0,1,0).applyQuaternion(mq);const q=new THREE.Quaternion();
  // each joint keeps its rest rotation and two axes in its parent's frame: lat (the soldier's left-right line: pitch, legs
  // swing forward/back about it) and up (yaw)
  const mk=b=>{if(!b)return null;b.parent.getWorldQuaternion(q);q.invert();return{b,q0:b.quaternion.clone(),ax:lat.clone().applyQuaternion(q).normalize(),up:up.clone().applyQuaternion(q).normalize()};};
  const W={uL:mk(B.uplegL),uR:mk(B.uplegR),lL:mk(B.legL),lR:mk(B.legR),hip:mk(B.hips),sp:mk(B.spine),ch:mk(B.chest),hd:mk(B.head),fL:mk(B.footL),fR:mk(B.footR)};
  // the rest leg in the soldier's side view (z forward, y up): hip->knee and knee->ankle, so the hip height that keeps a
  // planted foot on the ground can be worked out exactly for any thigh angle and knee bend (walkPose)
  const lp=b=>m.worldToLocal(new THREE.Vector3().setFromMatrixPosition(b.matrixWorld)),h=lp(B.uplegL),kn=lp(B.legL),an=lp(B.footL);
  W.hz=kn.z-h.z;W.hy=kn.y-h.y;W.kz=an.z-kn.z;W.ky=an.y-kn.y;W.D0=-(W.hy+W.ky);
  if(ck){const j={};for(let i=0;i<WALK_JM.length;i++){const jk=WALK_JM[i][0],w=W[jk];if(w)j[jk]={q0:w.q0,ax:w.ax,up:w.up};}SOLWALK_C[ck]={th:turnY,hz:W.hz,hy:W.hy,kz:W.kz,ky:W.ky,D0:W.D0,j};}
  return W;}
// Gait. The soldier's legs, hips and upper body follow one phase u (0..1 per two steps, left foot lands at 0, right at .5).
// A planted foot sweeps back along the ground with natural weight-acceptance knee yield and heel-to-toe roll; the free leg
// bends cleanly for clearance, swings smoothly through with slight pre-landing retraction, and lands heel-first. Pelvis yaw
// is countered by the spine so the chest/rifle stay square and the head remains level, with zero sideways body roll.
const WQ=new THREE.Quaternion(),WQ2=new THREE.Quaternion();
function wSet(j,a,y){if(!j)return;WQ.setFromAxisAngle(j.ax,a);if(y){WQ2.setFromAxisAngle(j.up,y);WQ.multiply(WQ2);}{const q=j.b.quaternion,x=q._x,y1=q._y,z=q._z,w=q._w;q.copy(WQ).multiply(j.q0);if(q._x!==x||q._y!==y1||q._z!==z||q._w!==w)WCH++;}}
const gSS=t=>{t=t<0?0:t>1?1:t;return t*t*(3-2*t);};
// Side view of one leg (z forward, y up, from the rest leg measured in setupWalk): ankle forward offset and depth below
// the hip for a thigh angle th (forward +) and knee bend kn.
function gFz(W,th,kn){return W.hz*Math.cos(th)-W.hy*Math.sin(th)+W.kz*Math.cos(th-kn)-W.ky*Math.sin(th-kn);}
function gDepth(W,th,kn){return-(W.hz*Math.sin(th)+W.hy*Math.cos(th)+W.kz*Math.sin(th-kn)+W.ky*Math.cos(th-kn));}
// how far the body travels per planted step (the foot's sweep from landing to push-off): sets the cadence (06-view)
function gSweep(W,a,run){return gFz(W,a*1.10,.10+.10*run)-gFz(W,-a*.90,0);}
// One leg at phase u (0..1; the foot lands at 0) with stance fraction s. Planted (u<s): ankle sweeps cleanly with natural
// early-stance knee cushion, heel strike, flat mid-stance and toe push-off. Swinging: natural clearance bend and pawback.
const GL={th:0,kn:0,an:0},GR={th:0,kn:0,an:0};
function gLeg(W,u,s,a,run,amt,o){const thF=a*1.10,thB=-a*.90,KC=(.10+.10*run)*amt;
  if(u<s){const t=u/s,kn=KC*(1-t)+(.07+.13*run)*amt*Math.sin(Math.PI*t),z0=gFz(W,thF,KC),zt=z0+(gFz(W,thB,0)-z0)*t;let th=thF+(thB-thF)*t;
    for(let i=0;i<3;i++)th-=(gFz(W,th,kn)-zt)/Math.max(1,gDepth(W,th,kn));
    const heel=t<.18?.12*amt*(1-gSS(t/.18)):t>.65?-(.16+.14*run)*amt*gSS((t-.65)/.35):0;
    o.th=th;o.kn=kn;o.an=(kn-th)+heel;return;}
  const w=(u-s)/(1-s),KM=(.92+.44*run)*amt;
  o.th=w<.80?thB+(thF*1.04-thB)*gSS(w/.80):thF*1.04+(thF-thF*1.04)*gSS((w-.80)/.20);
  o.kn=w<.34?KM*Math.sin(Math.PI*.5*w/.34):w<.82?KM+.06*amt*Math.sin(Math.PI*(w-.34)/.48):KC+(KM-KC)*(.5+.5*Math.cos(Math.PI*(w-.82)/.18));
  const an0=-thB-(.16+.14*run)*amt,an1=(KC-thF)+.12*amt;
  o.an=an0*(1-w)+an1*w+.14*amt*Math.sin(Math.PI*w);}
// u: phase, amt: 0..1 blend from standing, a: thigh swing (radians), s: stance fraction, run: 0 walk .. 1 jog, br: breath.
// Poses the bones and returns the hip height (0 = standing) that keeps the planted foot on the ground without below-ground clip.
function walkPose(m,u,amt,a,s,run,br){const W=m.userData.legs;if(!W||!W.uL)return 0;a*=amt;run*=amt;const uR=(u+.5)%1;
  gLeg(W,u,s,a,run,amt,GL);gLeg(W,uR,s,a,run,amt,GR);
  wSet(W.uL,GL.th,0);wSet(W.uR,GR.th,0);wSet(W.lL,-GL.kn,0);wSet(W.lR,-GR.kn,0);
  wSet(W.fL,GL.an,0);wSet(W.fR,GR.an,0);
  // pelvis turns naturally with the forward leg; the spine counters it so the chest/rifle stay square; head stays level
  const pv=a>.01?-(GL.th-GR.th)/a*(.025+.012*run):0,sc=Math.cos(4*Math.PI*(u-s*.5));
  wSet(W.hip,0,pv);wSet(W.sp,-(.035*amt+.09*run)-.018*run*sc,-pv*.9);
  wSet(W.ch,-.03*(.3*amt+.7*run)*sc+br,-pv*.1);
  wSet(W.hd,.025*amt+.065*run,0);
  const dL=gDepth(W,GL.th,GL.kn),dR=gDepth(W,GR.th,GR.kn);
  if(u<s&&uR<s)return Math.max(dL,dR)-W.D0;if(u<s)return dL-W.D0;if(uR<s)return dR-W.D0;
  const w=((u-s)%.5)/Math.max(.01,.5-s),y1=gDepth(W,-a*.90,0)-W.D0,y0=gDepth(W,a*1.10,(.10+.10*run)*amt)-W.D0;
  return Math.max(y1+(y0-y1)*w+run*.28*4*w*(1-w),dL-W.D0,dR-W.D0);}
// Posture (realism): soldiers crouch in cover, go prone when pinned down, pause to reload and now and then lob a grenade.
// Render only (the sim is untouched): ps 0 stand .. .5 crouch .. 1 prone, blended per soldier so a squad drops in a ripple.
function postApply(m,ud,e,k,dt,tg,moving,fire){const W=ud.legs;if(!W||!W.uL)return;const h=((e.id*7+k*13)%10)/10;let T=tg;if(T>=1&&h<.25)T=.5;else if(T>0&&T<1&&h>.85)T=0;
  const ps=ud.ps=(ud.ps||0)+Math.max(-1,Math.min(1,(T-(ud.ps||0))*8))*dt*(1.1+h*.9);
  if(!moving&&fire&&!(ud.at>0)&&ps<.75){if(Math.random()<dt*.16){ud.at=.9;ud.ak=1;}else if(ps<.2&&Math.random()<dt*.05){ud.at=1.15;ud.ak=2;}}
  let rl=0,gr=0;if(ud.at>0){if(moving||ps>.75)ud.at=0;else{ud.at-=dt;const q=ud.ak===1?1-ud.at/.9:1-ud.at/1.15;if(ud.ak===1)rl=Math.sin(Math.PI*Math.max(0,Math.min(1,q)));else gr=q;
    if(ud.ak===2&&ud.at<=0&&!ud.gth){ud.gth=1;}}}
  if(ud.ak===2&&gr>.42&&gr<.6&&!ud.gth2){ud.gth2=1;try{const a=(e.va||0)+(Math.random()-.5)*.5,sp=55+Math.random()*35,gx=e.x+Math.cos(a)*sp*.8,gy=e.y+Math.sin(a)*sp*.8;part({x:e.x,y:e.y,h:groundH(e.x,e.y)+8,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vh:55,grav:1,c:[.16,.18,.1],s:1.3,f:1,d:.8});setTimeout(()=>{try{if(!G||G.over)return;part({x:gx,y:gy,h:groundH(gx,gy)+2,vx:0,vy:0,rise:14,c:[.3,.28,.25],c2:[.5,.48,.44],ck:.3,s:rnd(3,4.5),g:6,d:.9,a:.5});for(let q=0;q<4;q++)part({x:gx,y:gy,h:groundH(gx,gy)+2,vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(30,70),grav:1,add:true,c:C_SPARK,s:1,f:.6,d:rnd(.2,.4)});}catch(_){}},800);}catch(_){}}if(gr===0)ud.gth2=0;
  if(ps<.01&&!rl&&!gr){ud.pp=0;return 0;}
  const cr=Math.min(1,ps*2),pr=Math.max(0,ps*2-1),c1=cr*(1-pr),thL=.8*c1,knL=1.5*c1,thR=1.0*c1,knR=1.85*c1;
  wSet(W.uL,thL,0);wSet(W.uR,thR,0);wSet(W.lL,-knL,0);wSet(W.lR,-knR,0);wSet(W.fL,knL-thL,0);wSet(W.fR,knR-thR,0);
  // grenade: wind back, then snap forward; reload: chest bows to the rifle
  const gl=gr>0?(gr<.42?-.32*(gr/.42):gr<.6?-.32+.9*((gr-.42)/.18):.58*(1-(gr-.6)/.4)):0;
  wSet(W.sp,-(.2*c1+.1*rl+.0)+(gr>0?-gl*.5:0),0);wSet(W.ch,-(.12*c1+.22*rl)-(gr>0?gl:0),0);wSet(W.hd,.22*c1,0);
  const y=0.5*(gDepth(W,thL,knL)+gDepth(W,thR,knR))-W.D0;
  m.position.y=y*(1-pr)+pr*1.25;m.rotation.x=pr*1.5;if(ud.bz===undefined)ud.bz=m.position.z;m.position.z=ud.bz-pr*3.6;ud.pp=1;return 1;}
// Drones are built by hand so each nation's looks right: a Shahed-style delta wing with a pusher propeller
// (Iran, Lebanese Shia), a Kargu-style quadcopter (Turkey) and a small X-frame FPV racer (Ukraine and others).
// Iran and the two Shia militias fly Shahed-style deltas (stencilled Shahed / Ababil / Qasef), Turkey a Bayraktar-style
// light-grey drone, the US and Israel an MQ-9 / Hermes-style grey drone, Russia a Lancet-style dark loitering munition,
// China and Korea a bigger quadcopter, India/Japan/UK/France an MQ-9-style grey drone, Saudi/UAE/Egypt a pale Wing Loong-style one, Pakistan and Ukraine a TB2; everyone else taped-up FPV racers.
function droneType(fac){return fac==='IR'||fac==='RS'||fac==='DW'||fac==='RV'?'delta':fac==='PK'||fac==='KP'?'tb2':fac==='US'||fac==='IL'||fac==='GB'||fac==='FR'||fac==='IN'||fac==='JP'||fac==='SA'||fac==='AE'||fac==='EG'||fac==='CN'?'mq':fac==='RU'?'lancet':fac==='TR'||fac==='KR'?'kargu':'fpv';}
// Drones are built once per nation and then cloned (shared geometry and materials), so a swarm of dozens appears
// without a hitch.
const DPROTO={};
function droneModel(e){const T=G.teams[e.team],isMale=e.kind==='uav'||e.kind==='tb2',ty=isMale?(['TR','PK','UA','KP'].includes(T.fac)?'tb2':'mq'):droneType(T.fac),key=ty+'|'+(isMale?'uav':'dr')+'|'+T.fac+'|'+T.color;
  if(!DPROTO[key]){const p=buildDrone(e);SCN.remove(p);const meta={props:p.userData.parts.props.map(q=>q.ax)};p.userData={};p.children[0].userData={};let i=0;p.traverse(c=>{if(c.userData&&c.userData.dprop!=null)return;});DPROTO[key]={p,meta};}
  const D=DPROTO[key],o=D.p.clone(),yaw=o.children[0],props=[];kitAdopt(o);o.traverse(c=>{if(c.name==='dprop')props.push({m:c,ax:c.userData.ax||'y'});});
  o.userData={parts:{body:yaw,props},model:true,dtype:ty};freezeStatic(o,props.map(q=>q.m));if(typeof rigbAdopt==='function')rigbAdopt(o);SCN.add(o);return o;}
function buildDrone(e){const T=G.teams[e.team],isMale=e.kind==='uav'||e.kind==='tb2',ty=isMale?(['TR','PK','UA','KP'].includes(T.fac)?'tb2':'mq'):droneType(T.fac),o=new THREE.Group(),yaw=new THREE.Group();o.add(yaw);o.userData.parts={body:yaw,props:[]};o.userData.model=true;o.userData.dtype=ty;
  const B=Bld(),dk='#2a2c28',tc=T.color;
  if(typeof mats==='function')mats();
  const dMat=(typeof MAT!=='undefined'&&MAT.air)?MAT.air:(DPROTO._mat||(DPROTO._mat=(()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.38,metalness:.34});m.userData.wk=2;m.userData.refl=.88;if(typeof weather==='function')weather(m,.55,0);if(typeof lookTag==='function')lookTag(m,'metal',1);return m;})()));
  const dDiscG=rotG('d_disc',()=>new THREE.CircleGeometry(1,20)),dDiscM=rotM('d_dmat',()=>new THREE.MeshBasicMaterial({color:0x222222,transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide}));
  if(!DECAL.sets.d_disc)DECAL.sets.d_disc={geo:dDiscG,mat:dDiscM,ro:2,im:null,cap:0,list:new Set(),col:false};
  const mkDisc=()=>{const m=new THREE.Object3D();m.name='decal_d_disc';if(typeof SCN!=='undefined'&&SCN&&SCN.userData&&SCN.userData._battleScn){DECAL.sets.d_disc.list.add(m);if(SCN.onBeforeRender!==decalUpdate)SCN.onBeforeRender=decalUpdate;}return m;};
  if(ty==='delta'){
    // Shahed-136 / Ababil / Qasef pattern: distinct nose/wingtip bands per nation
    const f=T.fac;
    const sk=f==='RS'?'#6a665a':f==='DW'?'#a6aaa4':(f==='RV'||f==='OB')?'#4e5246':'#c4c2b8';
    const sk2=f==='RS'?'#5a564b':f==='DW'?'#92968f':(f==='RV'||f==='OB')?'#3b3e34':'#aeaca2';
    B.cyl(1.25,1.25,15,12,-1.5,0,0,sk,0,0,-Math.PI/2);B.sph(1.25,6,0,0,f==='DW'?'#b85432':sk,1.9,1,1);B.cyl(.55,1.25,2.6,10,-10.3,0,0,sk2,0,0,-Math.PI/2);
    if(f==='IR'){B.cyl(1.27,1.27,.9,12,4.2,0,0,'#1e6a32',0,0,-Math.PI/2);B.cyl(1.27,1.27,.7,12,3.2,0,0,'#b82a2a',0,0,-Math.PI/2);}
    if(f==='RS')for(const sd of [-1,1])B.box(4.2,.56,1.1,-6.7,.25,sd*7.9,'#c89c32');
    B.box(4.5,.9,1.6,-1,1.15,0,sk2);
    const wing=new THREE.Shape();wing.moveTo(5.5,0);wing.lineTo(-4.6,8.6);wing.lineTo(-8.8,8.6);wing.lineTo(-8.4,0);wing.lineTo(-8.8,-8.6);wing.lineTo(-4.6,-8.6);wing.closePath();
    const wg=new THREE.ExtrudeGeometry(wing,{depth:.45,bevelEnabled:true,bevelThickness:.12,bevelSize:.12,bevelSegments:1});wg.rotateX(Math.PI/2);B._p.push({g:wg,m:new THREE.Matrix4().makeTranslation(0,.25,0),c:lin(sk)});
    for(const sd of [-1,1]){const fin=new THREE.Shape();fin.moveTo(-4.4,-2);fin.lineTo(-3.2,2.8);fin.lineTo(-6.2,3.1);fin.lineTo(-9.2,2.8);fin.lineTo(-9.2,-2.2);fin.lineTo(-6.6,-2.4);fin.closePath();
      const fg=new THREE.ExtrudeGeometry(fin,{depth:.3,bevelEnabled:false});B._p.push({g:fg,m:new THREE.Matrix4().makeTranslation(0,0,8.6*sd-.15),c:lin(sk2)});}
    B.box(1.4,.35,1.1,1.5,1.62,0,tc);B.box(.6,.6,.6,-11.7,0,0,dk);
    const pr=new THREE.Group();const P=Bld();P.box(.35,6.2,.8,0,0,0,dk);P.sph(.45,0,0,0,dk);pr.add(mesh(P.geo(),dMat));pr.position.set(-12.1,0,0);pr.name='dprop';pr.userData.ax='x';yaw.add(pr);o.userData.parts.props.push({m:pr,ax:'x'});
    const disc=mkDisc();disc.scale.setScalar(3.1);disc.rotation.y=Math.PI/2;disc.position.set(-12.2,0,0);yaw.add(disc);}
  else if(ty==='tb2'||ty==='mq'){
    const f=T.fac,mq=ty==='mq',wl=mq&&(f==='SA'||f==='AE'||f==='EG'||f==='CN'),sk=wl?'#cfd0cb':mq?'#8b9196':'#b9bdbf',sk2=wl?'#bcbdb7':mq?'#7a8085':'#a7abad';
    B.cyl(mq?1.2:.95,mq?1.2:.95,9,12,0,0,0,sk,0,0,Math.PI/2);B.sph(mq?1.2:.95,4.4,mq?.15:0,0,sk,mq?1.7:1.9,mq?1.15:1,1);B.cyl(mq?1.2:.95,.35,3.4,10,-6.2,0,0,sk2,0,0,Math.PI/2);B.sph(.62,3.3,-1.15,0,'#2a2c2d');
    if(mq&&(f==='US'||f==='IL'||f==='GB'))B.sph(1.0,2.8,.85,0,'#3b4046',1.4,.55,.85);
    if(!mq&&(f==='TR'||f==='PK'||f==='UA')){const sc=f==='TR'?'#c81a2c':f==='PK'?'#1a783c':'#2466c4';for(const sd of [-1,1])B.box(1.4,.32,1.6,.2,.9,sd*6.8,sc);B.cyl(.97,.97,.6,10,3.2,0,0,sc,0,0,Math.PI/2);}
    const wing=new THREE.Shape();wing.moveTo(1.2,0);wing.lineTo(.9,11);wing.lineTo(-.4,11);wing.lineTo(-.7,0);wing.lineTo(-.4,-11);wing.lineTo(.9,-11);wing.closePath();
    const wg=new THREE.ExtrudeGeometry(wing,{depth:.28,bevelEnabled:true,bevelThickness:.08,bevelSize:.08,bevelSegments:1});wg.rotateX(Math.PI/2);B._p.push({g:wg,m:new THREE.Matrix4().makeTranslation(.3,mq?.25:.75,0),c:lin(sk)});
    for(const sd of [-1,1]){const a=mq?.75:-.68;B.box(1.9,3.8,.14,-7,Math.sin(Math.abs(a))*1.7*(mq?1:-1),sd*1.55,sk2,sd*(mq?-.82:.82),0,0);}if(mq)B.box(1.5,2.2,.14,-7,-1.2,0,sk2);
    if(isMale){const wy=mq?.25:.75;B.cyl(.26,.26,.3,8,3.78,-1.18,0,'#14191f',0,0,Math.PI/2);B.sph(.24,3.96,-1.18,0,'#44c8ff');
      for(const sd of [-1,1]){B.box(1.1,.68,.24,.2,wy-.42,sd*3.8,dk);B.cyl(.22,.22,2.6,8,.4,wy-.85,sd*3.8,'#dfe3e6',0,0,Math.PI/2);B.cyl(0,.22,.65,8,2.0,wy-.85,sd*3.8,'#2e3338',0,0,-Math.PI/2);B.box(.42,.5,.12,-.55,wy-.85,sd*3.8,tc);}}
    B.sph(.18,.25,0,11,'#c22a1e');B.sph(.18,.25,0,-11,'#c22a1e');B.sph(.18,.6,.75,-11,'#c22a1e');B.sph(.18,.6,.75,11,'#2bc24a');B.sph(.16,-7.9,.4,0,'#f2f2ee');
    const pr=new THREE.Group();const P=Bld();P.box(.3,5,.55,0,0,0,dk);P.sph(.4,0,0,0,dk);pr.add(mesh(P.geo(),dMat));pr.position.set(-8.1,0,0);pr.name='dprop';pr.userData.ax='x';yaw.add(pr);o.userData.parts.props.push({m:pr,ax:'x'});
    const disc=mkDisc();disc.scale.setScalar(2.6);disc.rotation.y=Math.PI/2;disc.position.set(-8.2,0,0);yaw.add(disc);}
  else if(ty==='lancet'){
    const f=T.fac,sk=f==='KP'?'#646a52':'#9da197',sk2=f==='KP'?'#424638':'#6c7067';
    for(const x of [-3.4,-.4,2.6,5.2])B.cyl(.84,.84,.28,10,x,0,0,'#5d6158',0,0,Math.PI/2);B.cyl(.86,.86,1.1,10,.9,0,0,tc,0,0,Math.PI/2);B.sph(.5,7.6,-.5,0,'#1c1e1d');B.sph(.2,7.95,-.55,0,'#26464f');B.box(1.4,.9,.8,-1.8,.8,0,'#808479');B.cyl(.8,.8,12,10,0,0,0,sk,0,0,Math.PI/2);B.cyl(0,.8,2.2,10,7.1,0,0,f==='RU'||f==='KP'?'#262824':sk2,0,0,-Math.PI/2);B.cyl(.8,.4,1.4,10,-6.7,0,0,sk2,0,0,Math.PI/2);B.sph(.35,7.4,-.35,0,'#151515');
    for(const [x,ch,sp] of [[3.2,2.6,3.6],[-4.4,2.8,4.4]])for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;B.box(ch,sp,.12,x,Math.cos(a)*(sp/2+.6),Math.sin(a)*(sp/2+.6),sk,a,0,0);}
    B.sph(.16,-4.4,0,5.3,'#2bc24a');B.sph(.16,-4.4,0,-5.3,'#c22a1e');
    const pr=new THREE.Group();const P=Bld();P.box(.25,3.2,.45,0,0,0,dk);pr.add(mesh(P.geo(),dMat));pr.position.set(-7.6,0,0);pr.name='dprop';pr.userData.ax='x';yaw.add(pr);o.userData.parts.props.push({m:pr,ax:'x'});
    const disc=mkDisc();disc.scale.setScalar(1.7);disc.rotation.y=Math.PI/2;disc.position.set(-7.7,0,0);yaw.add(disc);}
  else{const f=T.fac,big=ty==='kargu',arm=big?7.5:5.5,bc=big?'#7c8076':'#3b3f37';B.cyl(big?2.4:1.6,big?2.4:1.6,big?3:1.6,10,0,0,0,bc);if(big)B.sph(1.6,2,-.6,0,'#1b1c1a');else B.box(1.4,1.2,1.2,2,.5,0,'#111');B.box(1.6,.6,1.2,0,big?1.8:1.1,0,tc);
    const qBladeG=rotG(big?'d_qb1':'d_qb0',()=>{const P=Bld();P.box(big?6:4.4,.15,.6,0,0,0,'#151515');return P.geo();});
    for(const a of [Math.PI/4,3*Math.PI/4,5*Math.PI/4,7*Math.PI/4]){const x=Math.cos(a)*arm,z=Math.sin(a)*arm;B.box(arm*1.05,.5,.7,x/2,0,z/2,bc,0,-a,0);B.cyl(.7,.7,1.2,8,x,.4,z,dk);
      const pr=new THREE.Group();pr.add(mesh(qBladeG,dMat));pr.position.set(x,1.1,z);pr.name='dprop';pr.userData.ax='y';yaw.add(pr);o.userData.parts.props.push({m:pr,ax:'y'});
      const disc=mkDisc();disc.scale.setScalar(big?3:2.2);disc.rotation.x=-Math.PI/2;disc.position.set(x,1.15,z);yaw.add(disc);}
    if(big)for(const s of [-1,1])B.box(.4,2.4,.4,0,-1.6,1.4*s,dk);
    if(!big){
      const whc=(f==='OB'||f==='RV'||f==='UA'||f==='RU')?'#4e5a38':'#2d3a52';
      B.cyl(.58,.58,2.8,8,-.4,1.55,0,whc,0,0,Math.PI/2);for(const t of [-.5,.4])B.cyl(.62,.62,.35,8,-.4+t,1.55,0,'#151515',0,0,Math.PI/2);
      if(f==='OB'||f==='RV'||f==='UA'||f==='RU')for(const s of [-1,1])B.cyl(.05,.05,2.2,4,1.6,1.4,.3*s,'#c88438',.2*s,0,1.45);
      for(const s of [-1,1])B.cyl(.06,.06,3.2,4,-2.6,2.4,.5*s,dk,.3*s,0,1.1);
    }
    B.sph(.2,arm*.72,.6,arm*.72,'#2bc24a');B.sph(.2,arm*.72,.6,-arm*.72,'#c22a1e');B.sph(.2,-arm*.72,.6,arm*.72,'#e8e8e2');B.sph(.2,-arm*.72,.6,-arm*.72,'#e8e8e2');}
  // drones get their own plain painted-metal material: the shared one adds ground dust to everything near the model's
  // origin, which turned every drone sand-coloured whatever its paint
  const dm=new THREE.Mesh(B.geo(),dMat);dm.castShadow=true;const dP=ty!=='fpv'&&ty!=='kargu'?kitMeshProbe(dm):null;yaw.add(dm);const sc=isMale?1.12:ty==='delta'?.95:ty==='kargu'?.95:ty==='tb2'||ty==='mq'?.9:.85;yaw.scale.setScalar(sc);
  if(!(typeof SET!=='undefined'&&SET.gfx==='low')&&dP)try{const K=kitBuilder(),f=T.fac,dd=(face,sg,a,b,w,h,cell,sub,o)=>{const r=kitDec(dP,face,sg,a,b,w,h,cell,sub,o);if(r)K.quadN(r);return !!r;};
    // drone markings are tiny stencils, fitted to the fuselage / wing surface like every other decal
    if(ty==='delta'){const nm=f==='RS'?'ababil':f==='DW'?'qasef':'shahed',dg=f==='IR'?'p:':'a:',sn=String(100+(KFAC.indexOf(f)*47)%800);
      for(const zz of [3.6,-3.6])dd('top',1,-4.4,zz,3.0,.95,'s:'+nm,[.04,.1,.96,.9],{fa:.7,fb:.7,maxh:1.2,tag:'stencil'});
      for(const sc of [1,.8,.6]){const rs=[0,1,2].map(i=>kitDec(dP,'top',1,-6.6+(i-1)*.62*sc,6.2,.45*sc,.62*sc,dg+sn[i],[.25,.1,.75,.9],{minS:.9,tag:'serial'}));if(rs.every(r=>r&&r.w>=.45*sc*.97)){rs.forEach(r=>K.quadN(r));break;}}}
    else{const x=ty==='lancet'?-1.5:-2.4;for(const yy of ty==='mq'?[.3,0,.6]:[0,.2]){let n=0;for(const sg of [1,-1])if(dd('side',sg,x,yy,1.1,.66,'f:'+f,null,{fa:.6,fb:.6,maxw:1.3,tag:'flag'}))n++;if(n)break;}}
    const g=K.geo();if(g){g.userData.P=dP;yaw.add(kitMarker('drone|'+ty+'|'+f,g));}}catch(err){console.warn('drone kit',err);}
  SCN.add(o);return o;}
// Sculpted PBR heavy-lift transport helicopter (CH-47 Chinook / Mi-26 / CH-53K / Z-8L): smooth multi-slice lofted fuselage,
// full sponsons, swept tandem rotor pylons (or tail boom), twin turbine cowlings, glossy contoured cockpit & cabin glass,
// quad/tricycle dual-wheel bogies flush on y=0, counter-rotating tapered 3-blade/8-blade rotors, and zero hanging crate.
const HLPROTO={},HL_PMAT={};let HL_DMAT=null,HL_GMAT=null;
function hlPaintMat(fac,T){
  if(HL_PMAT[fac])return HL_PMAT[fac];
  const AS=airScheme('m_uh60',T),m=new THREE.MeshStandardMaterial({color:lin((AS&&AS.b)||apaint(fac)),roughness:.52,metalness:.22});
  m.userData.wk=2;m.userData.refl=.75;
  if(AS&&AS.p!==3){m.userData.camoA=new THREE.Color(AS.a).convertSRGBToLinear();m.userData.camoB=new THREE.Color(AS.m).convertSRGBToLinear();m.userData.camoC=new THREE.Color(AS.c).convertSRGBToLinear();m.userData.camoP=AS.p;m.userData.camoS=AS.s||1;weather(m,.85,.06);}
  else weather(m,.85,0);
  if(typeof lookTag==='function')lookTag(m,'metal',1);
  return HL_PMAT[fac]=m;
}
function hlDetailMat(){
  if(HL_DMAT)return HL_DMAT;
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.30});
  weather(m,.25,0);if(typeof lookTag==='function')lookTag(m,'metal',1);
  return HL_DMAT=m;
}
function hlGlassMat(){
  if(HL_GMAT)return HL_GMAT;
  const m=new THREE.MeshStandardMaterial({color:0x162630,roughness:.10,metalness:.62,envMapIntensity:1.3});
  if(typeof lookTag==='function')lookTag(m,'glass',1);
  return HL_GMAT=m;
}
function hlAdoptProto(src,T){
  const P=src.clone(true);
  P.traverse(c=>{
    if(c.name==='hl_disc'){c.geometry=rotG('disc',()=>new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2));c.material=rotM('dm',()=>new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.13,depthWrite:false}));}
    else if(c.isMesh){
      if(c.userData.hlRole==='paint')c.material=hlPaintMat(T.fac,T);
      else if(c.userData.hlRole==='glass')c.material=hlGlassMat();
      else if(c.userData.hlRole==='det')c.material=hlDetailMat();
    }
  });
  return P;
}
function heavyliftModel(e){
  const T=G.teams[e.team],fac=(e.ofac&&FACTIONS[e.ofac])?e.ofac:T.fac,TF=fac!==T.fac?Object.assign({},T,{fac}):T;
  const mi26=/^(RU|UA|CN|KP|PK|IL|CU|SY|IQ|FR|DZ|ET|LY|SD|KZ|VN|AZ|KD|RV|NG|ZA|AF|BI)$/.test(fac);
  const key=(mi26?'m26':'ch47')+'|'+fac+'|'+T.color;
  if(!HLPROTO[key])HLPROTO[key]=buildHeavyliftProto(mi26,fac,T.color,TF);
  const proto=HLPROTO[key],o=hlAdoptProto(proto.o,TF);
  const body=o.children[0],parts={body};
  const blades=o.getObjectByName('hl_blades1');if(blades)parts.blades=blades;
  const blades2=o.getObjectByName('hl_blades2');if(blades2)parts.blades2=blades2;
  const rotor=o.getObjectByName('hl_rotor1');if(rotor)parts.rotor=rotor;
  const rotor2=o.getObjectByName('hl_rotor2');if(rotor2)parts.rotor2=rotor2;
  const tailR=o.getObjectByName('hl_tailR');if(tailR)parts.tailR=tailR;
  {const sh=decal('blob');sh.scale.set(44*1.15,1,44*.95);sh.userData.bScale=44;o.add(sh);parts.ashadow=sh;}
  o.userData={parts,model:true};
  freezeStatic(o,[blades,blades2,rotor,rotor2,tailR,parts.ashadow].filter(Boolean));
  rigbAdopt(o);SCN.add(o);return o;
}
function buildHeavyliftProto(mi26,fac,tc,T){
  const sp=(v,p)=>v===0?0:(v<0?-1:1)*Math.pow(Math.abs(v),p);
  const mkLoft=(slices,nSeg,u0=0,u1=Math.PI*2)=>{
    const m=slices.length,st=nSeg+1,pos=[],idx=[],closed=Math.abs(u1-u0-Math.PI*2)<1e-4;
    for(let j=0;j<m;j++){const [x,yc,ry,rz,sq]=slices[j];
      for(let i=0;i<=nSeg;i++){const th=u0+(i/nSeg)*(u1-u0),ct=Math.cos(th),sn=Math.sin(th);
        pos.push(x,yc+sp(ct,sq)*ry,sp(sn,sq)*rz);}}
    for(let j=0;j<m-1;j++)for(let i=0;i<nSeg;i++){
      const a=j*st+i,b=a+1,c=(j+1)*st+i,d=c+1;
      idx.push(a,b,c,b,d,c);}
    if(!closed){/* outer arc shell only */}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
  };
  const mkVLoft=(slices,nSeg,capTop=true)=>{
    const m=slices.length,st=nSeg+1,pos=[],idx=[];
    for(let j=0;j<m;j++){const [xc,y,zc,rx,rz,sq]=slices[j];
      for(let i=0;i<=nSeg;i++){const th=(i/nSeg)*Math.PI*2,ct=Math.cos(th),sn=Math.sin(th);
        pos.push(xc+sp(ct,sq)*rx,y,zc+sp(sn,sq)*rz);}}
    for(let j=0;j<m-1;j++)for(let i=0;i<nSeg;i++){
      const a=j*st+i,b=a+1,c=(j+1)*st+i,d=c+1;
      idx.push(a,c,b,b,c,d);}
    if(capTop){const t=slices[m-1],tcIdx=pos.length/3,b0=(m-1)*st;pos.push(t[0],t[1],t[2]);
      for(let i=0;i<nSeg;i++)idx.push(tcIdx,b0+i+1,b0+i);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return g;
  };
  const mergePosNorm=geos=>{
    const parts=geos.map(src=>{const g=src.index?src.toNonIndexed():src;if(!g.attributes.normal)g.computeVertexNormals();return g;});
    let n=0;for(const g of parts)n+=g.attributes.position.count;
    const P=new Float32Array(n*3),N=new Float32Array(n*3);let o=0;
    for(const g of parts){const cnt=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);o+=cnt;g.dispose();}
    const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(P,3));out.setAttribute('normal',new THREE.BufferAttribute(N,3));out.computeBoundingSphere();return gcKeep(out);
  };
  const o=new THREE.Group(),body=new THREE.Group();o.add(body);
  const S=1.86;body.scale.setScalar(S);
  const paintParts=[],glassParts=[],B=Bld(),G=Bld();
  const dk='#252723',tir='#1b1d1c',hub='#585c54',mt='#4a4e46',exh='#544f47',inB='#141517',yw='#e2b426';
  const putPaint=(geo)=>paintParts.push(geo);
  const putGlass=(w,h,d,x,y,z,rx=0,ry=0,rz=0)=>G.box(w,h,d,x,y,z,'#162630',rx,ry,rz);
  if(!mi26){
    // ---- Tandem-Rotor CH-47 Chinook ----
    putPaint(mkLoft([
      [-28.6,9.4,.05,.05,.70],[-27.6,9.2,1.55,2.45,.66],[-24.5,8.3,2.75,3.70,.62],[-19.0,7.7,3.55,4.65,.60],
      [-13.0,7.4,4.15,5.15,.58],[-4.5,7.4,4.28,5.25,.56],[6.0,7.4,4.28,5.25,.56],[14.2,7.3,4.15,5.12,.58],
      [19.2,7.0,3.85,4.65,.62],[23.6,6.1,3.12,3.85,.68],[27.0,5.3,2.25,2.85,.76],[29.0,5.0,1.25,1.72,.86],[29.7,4.9,.05,.05,.86]
    ],20));
    // Left & right full-length lower fuel sponsons
    for(const sg of [-1,1]){
      const Zc=sg*6.05;
      const spG=mkLoft([
        [-18.8,4.6,.05,.05,.7],[-17.2,4.5,1.15,1.15,.65],[-13.5,4.5,1.52,1.52,.62],[-2.0,4.5,1.58,1.58,.62],
        [10.0,4.5,1.55,1.55,.62],[14.8,4.4,1.28,1.28,.65],[17.0,4.3,.05,.05,.7]
      ],14);spG.translate(0,0,Zc);putPaint(spG);
      // Side non-slip walkway strip along top of sponson
      B.box(27,.18,1.25,-1.5,6.08,Zc,'#2a2d27');
      // Twin side-mounted T55 turbine engine nacelles
      const ncG=mkLoft([
        [-19.8,13.6,.05,.05,.7],[-18.8,13.6,1.35,1.35,.75],[-15.2,13.6,1.75,1.75,.82],[-11.4,13.6,1.62,1.62,.80],[-10.2,13.6,.05,.05,.8]
      ],14);ncG.translate(0,0,sg*4.95);putPaint(ncG);
      B.cyl(1.42,1.42,1.0,12,-10.7,13.6,sg*4.95,dk,0,0,Math.PI/2);
      B.cyl(.22,1.18,1.2,10,-10.2,13.6,sg*4.95,inB,0,0,Math.PI/2);
      B.cone(.48,1.1,8,-9.9,13.6,sg*4.95,mt,0,0,-Math.PI/2);
      B.cyl(1.22,1.40,1.5,12,-19.4,13.6,sg*4.95,exh,0,0,Math.PI/2);
      B.cyl(.86,.96,.5,10,-20.1,13.6,sg*4.95,inB,0,0,Math.PI/2);
      B.box(1.6,1.2,1.6,-15.5,13.4,sg*3.3,mt,sg*.22,0,0);
    }
    // Dorsal driveshaft tunnel along roof
    putPaint(mkLoft([
      [-15.5,11.8,.05,.05,.7],[-13.5,11.9,1.05,1.45,.65],[0,11.9,1.05,1.45,.65],[13.5,11.9,1.05,1.45,.65],[15.2,11.9,.05,.05,.7]
    ],12));
    // Swept forward rotor pylon (nose cap fairing)
    putPaint(mkVLoft([
      [16.2,10.8,0,4.2,2.6,.68],[16.4,13.2,0,3.5,2.2,.72],[16.6,15.6,0,2.5,1.75,.78]
    ],16,true));
    // Tall swept aft CH-47 rotor pylon
    putPaint(mkVLoft([
      [-18.8,10.4,0,5.2,2.75,.66],[-19.6,14.8,0,4.3,2.30,.70],[-20.2,19.8,0,3.3,1.85,.76],[-20.4,20.9,0,2.6,1.50,.80]
    ],18,true));
    // Contoured glossy cockpit windshield arch + chin glass + side cockpit glass
    glassParts.push(mkLoft([
      [19.6,7.0,3.88,4.68,.62],[23.5,6.1,3.16,3.88,.68]
    ],14,-0.32,0.32));
    for(const sg of [-1,1]){
      // Lower chin observation glazing (front lower cheeks)
      const uA=sg>0?.52:-.88,uB=sg>0?.88:-.52;
      glassParts.push(mkLoft([
        [24.2,5.9,2.95,3.62,.68],[26.9,5.3,2.30,2.90,.75]
      ],8,uA,uB));
      // Side cockpit window panels
      putGlass(3.1,1.65,.22,21.5,8.0,sg*4.18,sg*-.18,sg*.18,-.22);
      // 5 cabin porthole windows on each fuselage flank
      for(const wx of [-9,-4.5,0,4.5,9]){
        B.cyl(1.12,1.12,.22,12,wx,8.35,sg*5.18,dk,Math.PI/2);
        const pg=new THREE.CylinderGeometry(.86,.86,.26,12);pg.rotateX(Math.PI/2);pg.translate(wx,8.35,sg*5.22);glassParts.push(pg);
      }
      // Subtle team-colour pylon badge stripe
      B.box(3.4,.85,.14,-20.0,17.2,sg*2.02,tc);
      // Nav beacon lights
      B.sph(.28,12.0,5.5,sg*7.55,sg<0?'#22d65a':'#e02b24');
    }
    // Nose radar cap, under-chin FLIR ball, windshield wipers & divider, antennas
    B.sph(1.38,28.7,4.95,0,'#1c1e1c',1.1,.92,1.15);
    B.cyl(.26,.34,.9,8,24.8,3.65,0,dk);B.sph(.88,24.8,2.95,0,'#1a1c1d');B.sph(.35,25.55,2.95,0,'#2e5466');
    B.box(.26,1.8,4.4,21.5,8.95,0,dk,0,0,.38);B.box(1.9,.22,.22,21.6,9.45,0,dk,0,0,.38);
    // Forward & aft pylon cooling intakes/grilles
    B.box(1.8,1.5,2.4,13.2,13.6,0,inB);B.box(2.0,1.8,2.6,-15.8,17.4,0,inB);B.box(2.4,1.2,2.2,-23.2,18.2,0,inB);
    // Underside ramp seam + hydraulic actuators + belly blade antennas
    B.box(11.5,.45,6.4,-20.5,5.8,0,dk,0,0,-.22);
    for(const sg of [-1,1])B.cyl(.20,.20,4.6,6,-17.5,6.4,sg*3.1,hub,0,0,.35);
    B.box(14,.25,.22,2.0,3.8,2.6,dk);for(const ax of [-2,6])B.box(1.6,1.6,.22,ax,3.9,2.4,dk);
    // Quad dual-wheel landing gear bogies sitting cleanly flush on y = 0 (tire radius = 1.50, center y = 1.50 -> y_min = 0)
    for(const [gx,gz,sy] of [[14.5,-6.2,1],[14.5,6.2,1],[-15.5,-6.6,-1],[-15.5,6.6,-1]]){
      const sd=gz<0?-1:1;
      B.cyl(.38,.42,3.4,8,gx,3.1,gz*.90,dk,sd*.22,0,sy*-.18);
      B.box(.9,.65,1.85,gx,1.5,gz,hub);
      for(const dz of [-.72,.72]){
        B.cyl(1.50,1.50,.72,14,gx,1.50,gz+dz,tir,Math.PI/2);
        B.cyl(.78,.78,.78,10,gx,1.50,gz+dz,hub,Math.PI/2);
      }
    }
    B.sph(.25,-23.8,20.0,0,'#f2f2ee');
    const pMesh=new THREE.Mesh(mergePosNorm(paintParts),hlPaintMat(fac,T));pMesh.castShadow=true;pMesh.receiveShadow=true;pMesh.userData.hlRole='paint';body.add(pMesh);
    glassParts.push(G.geo());
    const gMesh=new THREE.Mesh(mergePosNorm(glassParts),hlGlassMat());gMesh.castShadow=true;gMesh.receiveShadow=true;gMesh.userData.hlRole='glass';body.add(gMesh);
    const dMesh=new THREE.Mesh(gcKeep(B.geo()),hlDetailMat());dMesh.castShadow=true;dMesh.receiveShadow=true;dMesh.userData.hlRole='det';body.add(dMesh);
    // Twin counter-rotating 3-blade rotor assemblies + shared disc blur
    const mkRotor3=()=>gcKeep((()=>{const R=Bld(),rad=22.8;
      R.cyl(1.4,1.7,2.0,12,0,-.5,0,hub);R.cyl(2.1,2.1,.45,12,0,-1.1,0,dk);
      for(let i=0;i<3;i++){const a=i*Math.PI*2/3,ca=Math.cos(a),sa=Math.sin(a);
        R.box(2.4,.5,.85,ca*2.1,.15,-sa*2.1,mt,0,a,0);
        R.box(rad-3.8,.28,1.55,ca*(rad+1.8)/2,.28,-sa*(rad+1.8)/2,'#1d1f1b',.05,a,0);
        R.box(2.2,.29,1.57,ca*(rad-1.1),.28,-sa*(rad-1.1),yw,.05,a,0);}
      return R.geo();})());
    const rGeo3=mkRotor3();
    for(const [nm,dnm,x,y,tilt] of [['hl_blades1','hl_rotor1',16.5,16.5,-0.04],['hl_blades2','hl_rotor2',-20.3,21.8,-0.02]]){
      const piv=new THREE.Group();piv.name=nm;piv.position.set(x,y,0);piv.rotation.z=tilt;piv.userData.noRig=1;
      const bm=new THREE.Mesh(rGeo3,hlDetailMat());bm.castShadow=true;bm.userData.hlRole='det';bm.userData.noRig=1;piv.add(bm);body.add(piv);
      const dm=new THREE.Mesh(rotG('disc',()=>new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2)),rotM('dm',()=>new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.13,depthWrite:false})));
      dm.name='hl_disc';dm.userData.noRig=1;const rw=new THREE.Group();rw.name=dnm;rw.position.set(x,y+.35,0);rw.rotation.z=tilt;dm.scale.set(22.8,1,22.8);rw.add(dm);body.add(rw);
    }
  }else{
    // ---- Sculpted Heavy-Lift Mi-26 / CH-53K / Z-8L ----
    putPaint(mkLoft([
      [-18.8,7.4,.05,.05,.7],[-17.2,7.2,2.4,3.4,.65],[-12.5,7.8,4.6,5.2,.60],[-4.0,8.2,5.3,5.8,.58],
      [8.0,8.2,5.3,5.8,.58],[15.8,7.8,4.9,5.4,.62],[20.8,6.6,3.8,4.2,.68],[23.8,5.5,2.4,2.8,.78],[25.0,5.2,.05,.05,.85]
    ],20));
    // Overhead twin-turbine cowling & transmission fairing
    putPaint(mkLoft([
      [-4.0,13.6,.05,.05,.7],[-2.5,14.2,2.2,3.4,.66],[4.5,14.5,2.3,3.5,.66],[10.8,13.8,1.8,2.8,.70],[12.5,13.0,.05,.05,.75]
    ],14));
    // Tapered tail boom
    putPaint(mkLoft([
      [-35.8,12.8,.05,.05,.82],[-34.0,12.5,1.25,1.1,.80],[-24.0,11.6,1.65,1.5,.78],[-14.0,10.8,2.1,2.2,.75],[-10.0,10.6,.05,.05,.7]
    ],14));
    // Swept vertical tail fin
    putPaint(mkVLoft([
      [-33.0,12.2,0,3.2,.85,.70],[-35.0,16.8,0,2.7,.68,.75],[-36.6,21.0,0,2.0,.48,.80]
    ],12,true));
    for(const sg of [-1,1]){
      const st=mkLoft([[-33.6,12.4,.05,.05,.72],[-32.8,12.4,1.2,4.4,.72],[-31.2,12.4,.95,3.2,.72],[-30.2,12.4,.05,.05,.72]],10);st.translate(0,0,sg*3.0);putPaint(st);
      const spG=mkLoft([[-7.0,4.2,.05,.05,.7],[-5.0,4.2,1.3,1.3,.65],[5.0,4.2,1.3,1.3,.65],[7.0,4.2,.05,.05,.7]],12);spG.translate(0,0,sg*6.3);putPaint(spG);
      B.cyl(1.45,1.55,1.2,10,11.2,14.2,sg*2.2,dk,0,0,Math.PI/2);B.cyl(.95,.95,.4,8,11.8,14.2,sg*2.2,inB,0,0,Math.PI/2);
      B.cyl(1.25,1.45,1.6,10,-4.5,14.0,sg*2.3,exh,0,0,Math.PI/2);B.cyl(.9,.9,.4,8,-5.3,14.0,sg*2.3,inB,0,0,Math.PI/2);
      for(const wx of [-4,0,4,8]){B.cyl(1.05,1.05,.22,12,wx,9.0,sg*5.72,dk,Math.PI/2);const pg=new THREE.CylinderGeometry(.82,.82,.26,12);pg.rotateX(Math.PI/2);pg.translate(wx,9.0,sg*5.76);glassParts.push(pg);}
      B.box(2.6,.95,.16,-35.0,18.2,sg*.70,tc);
    }
    glassParts.push(mkLoft([[16.4,7.3,4.78,5.20,.64],[20.6,6.6,3.88,4.28,.68],[22.9,5.8,2.90,3.28,.75]],14,-.38,.38));
    B.box(.26,2.0,4.8,18.8,9.8,0,dk,0,0,.35);B.sph(1.3,24.1,5.2,0,'#1c1e1c',1.1,.9,1.1);
    B.cyl(.26,.34,.9,8,20.5,3.2,0,dk);B.sph(.82,20.5,2.5,0,'#1a1c1d');
    // Tricycle dual-wheel gear flush at y = 0
    for(const [gx,gz] of [[18.5,0],[-1.5,-7.6],[-1.5,7.6]]){
      const sd=gz===0?0:(gz<0?-1:1);
      B.cyl(.38,.44,3.8,8,gx,3.2,gz*.88,dk,sd*.25,0,0);
      B.box(.8,.6,1.6,gx,1.5,gz,hub);
      for(const dz of [-.65,.65]){B.cyl(1.50,1.50,.68,14,gx,1.50,gz+dz,tir,Math.PI/2);B.cyl(.76,.76,.74,10,gx,1.50,gz+dz,hub,Math.PI/2);}
    }
    const pMesh=new THREE.Mesh(mergePosNorm(paintParts),hlPaintMat(fac,T));pMesh.castShadow=true;pMesh.receiveShadow=true;pMesh.userData.hlRole='paint';body.add(pMesh);
    const gMesh=new THREE.Mesh(mergePosNorm(glassParts),hlGlassMat());gMesh.castShadow=true;gMesh.receiveShadow=true;gMesh.userData.hlRole='glass';body.add(gMesh);
    const dMesh=new THREE.Mesh(gcKeep(B.geo()),hlDetailMat());dMesh.castShadow=true;dMesh.receiveShadow=true;dMesh.userData.hlRole='det';body.add(dMesh);
    // 8-blade main rotor + 5-blade tail rotor
    const rGeo8=gcKeep((()=>{const R=Bld(),rad=28.0;R.cyl(1.8,2.1,2.2,12,0,-.4,0,hub);R.cyl(2.5,2.5,.45,12,0,-1.0,0,dk);
      for(let i=0;i<8;i++){const a=i*Math.PI/4,ca=Math.cos(a),sa=Math.sin(a);
        R.box(rad-2.4,.28,1.35,ca*(rad+1.4)/2,.25,-sa*(rad+1.4)/2,'#1d1f1b',.04,a,0);
        R.box(2.0,.29,1.37,ca*(rad-.9),.25,-sa*(rad-.9),yw,.04,a,0);}return R.geo();})());
    const piv=new THREE.Group();piv.name='hl_blades1';piv.position.set(2.5,17.0,0);piv.userData.noRig=1;
    const bm=new THREE.Mesh(rGeo8,hlDetailMat());bm.castShadow=true;bm.userData.hlRole='det';bm.userData.noRig=1;piv.add(bm);body.add(piv);
    const dm=new THREE.Mesh(rotG('disc',()=>new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2)),rotM('dm',()=>new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.13,depthWrite:false})));
    dm.name='hl_disc';dm.userData.noRig=1;const rw=new THREE.Group();rw.name='hl_rotor1';rw.position.set(2.5,17.3,0);dm.scale.set(28.0,1,28.0);rw.add(dm);body.add(rw);
    const trGeo=gcKeep((()=>{const R=Bld();R.cyl(.9,.9,1.3,10,0,0,0,hub,Math.PI/2);
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2;R.box(5.4,.85,.28,Math.cos(a)*2.7,Math.sin(a)*2.7,0,'#1d1f1b',0,0,a);}return R.geo();})());
    const tpv=new THREE.Group();tpv.name='hl_tailR';tpv.position.set(-36.2,19.6,1.15);tpv.userData.noRig=1;
    const tm=new THREE.Mesh(trGeo,hlDetailMat());tm.userData.hlRole='det';tm.userData.noRig=1;tpv.add(tm);body.add(tpv);
  }
  return{o};
}
// Stand-in until the soldier model arrives (leaderObj). The Ayatollah: a fictional senior cleric - layered black turban, full white beard, a pale grey
// qaba robe to the ground under a dark brown aba cloak with thin gold edging, hands folded holding prayer beads.
// The Dear Leader: a fictional, generic figure in a grey-black buttoned tunic suit with two escort generals (visual only)
function dlBuild(o,yaw,B,P,T){
  const skin='#e4c19a',suit='#23272e',hair='#141317';
  const man=(x,z,k)=>{const sk=skin,body=k?'#5c6140':suit,cap=k?'#5c6140':suit,s=k?.92:1;
    for(const sd of [-1,1]){B.cyl(.75*s,.85*s,6.4*s,10,x,3.4*s,z+1.05*sd*s,body);B.box(1.5,.45,.8,x+.35,.22,z+1.05*sd*s,'#141414');}
    B.cyl(2.35*s,2.65*s,6.2*s,18,x,9.2*s,z,body);B.sph(2.55*s,x,8.6*s,z,body,1,1.05,1.05);
    for(const sd of [-1,1]){B.cyl(.8*s,.95*s,5.4*s,10,x,9.2*s,z+3.0*sd*s,body,0,0,.12*sd);B.sph(.6*s,x+.2,6.5*s,z+3.35*sd*s,sk);}
    B.cyl(.82,.92,.75,10,x,12.2*s,z,body);B.cyl(.75,.75,.5,10,x,12.75*s,z,sk);
    {const g=new THREE.SphereGeometry(1.48*s,18,14);g.scale(1.06,1.08,1.06);P(g,x,14.1*s,z,sk);}
    for(const sd of [-1,1]){B.box(.12,.14,.32,x+1.38*s,14.28*s,z+.46*sd,'#17110e');B.box(.08,.09,.36,x+1.36*s,14.60*s,z+.46*sd,hair);}
    if(!k){B.sph(1.56,x-.04,14.84,z,hair,1.08,.72,1.10);// signature flat-top trapezoid crown, cleanly shaved sides
      for(const sd of [-1,1])B.box(.14,.28,.56,x+1.46,14.28,z+.46*sd,'#3b281c');// tortoiseshell rectangular glasses
      B.box(.14,.10,.26,x+1.46,14.32,z,'#3b281c');
      for(let q=0;q<5;q++)B.sph(.16,x+1.60,10.8-q*1.05,z+.05,'#1a1d22');}// 5 dark matching buttons, no gold stars
    else{B.cyl(1.9,1.7,.8,16,x,15.6*s,z,cap);B.cyl(2.6,2.6,.45,18,x+.1,16.3*s,z,cap);B.box(1.5,.18,2.2,x+1.8,15.3*s,z,'#141414');B.box(.3,.5,1.2,x+2.1,16.3*s,z,'#d9b24a');
      const mc=['#b3202a','#d9b24a','#2f6fb3','#d9b24a'];for(let r=0;r<3;r++)for(let c=0;c<3;c++)B.box(.1,.38,.7,x+2.55*s,10.6*s-r*.5,z-1.0+c*.8,mc[(r+c)%4]);
      B.box(.1,.4,1.4,x+2.6*s,12*s,z+1.4,'#d9b24a');}
  };
  man(0,0,0);man(-.6,5.6,1);man(-.6,-5.6,1);
  const body=mesh(B.geo());body.material=rotM('ldr_body',()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92,metalness:0}));body.castShadow=true;body.receiveShadow=true;yaw.add(body);yaw.scale.setScalar(.824);/* same height as a soldier (MCFG.inf.size 13) */
  const ring=new THREE.Mesh(rotG('dl_ring',()=>new THREE.RingGeometry(7,7.8,32).rotateX(-Math.PI/2)),rotM('ldr_r_'+T.color,()=>new THREE.MeshBasicMaterial({color:new THREE.Color(T.color),transparent:true,opacity:.32,depthWrite:false})));ring.position.y=1.2;ring.renderOrder=2;o.add(ring);o.userData.parts.tring=ring;
  SCN.add(o);return o;}
// the leader unit: the dressed human figure (leaderKit) with two armed bodyguards once the soldier model has arrived; until
// then the old code-built stand-in (it is swapped for the real one as soon as the model lands, like every soldier)
const LDRAURA={};
function leaderObj(e){const T=G.teams[e.team];if(MODELS.ready&&T&&(MODELS.proto.sol_m||MODELS.proto[solKey(T.fac)])){const o=modelFor(e);if(o&&o.userData.model){o.userData.cleric=true;o.userData.ldrModel=1;
      const hx=(typeof LDS==='object'&&T&&LDS[T.fac]&&LDS[T.fac].col)||0x5fd38a,key=String(hx);
      let A=LDRAURA[key];if(!A)A=LDRAURA[key]={g:LDRAURA._g||(LDRAURA._g=new THREE.RingGeometry(9,10.6,40).rotateX(-Math.PI/2)),m:new THREE.MeshBasicMaterial({color:hx,transparent:true,opacity:.35,depthWrite:false})};
      const glow=new THREE.Mesh(A.g,A.m);glow.position.y=1.3;glow.renderOrder=2;glow.name='ldrAura';o.add(glow);if(typeof aoTrack==='function')aoTrack(glow);return o;}}
  const o=clericModel(e);o.userData.bg=MODELS.gen|0;return o;}
function clericModel(e){return clericModel0(e);}// leaders match uniform 13.0 infantry height
function clericModel0(e){const T=G.teams[e.team],fac=T?T.fac:'US',L=LDRLOOK[fac]||LDRLOOK.US,O=L.opt||{},o=new THREE.Group(),yaw=new THREE.Group();o.add(yaw);o.userData.parts={body:yaw};o.userData.model=true;o.userData.cleric=true;
  const B=Bld(),P=(g,x,y,z,c,rx=0,ry=0,rz=0)=>{const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(1,1,1));B._p.push({g,m,c:lin(c)});};
  const hx=(typeof LDS==='object'&&LDS[fac]&&LDS[fac].col)||0x5fd38a;
  if(fac==='KP')return dlBuild(o,yaw,B,P,T);
  if(fac==='DW'||fac==='RV'){
    const DW=fac==='DW',skin=DW?'#c99a74':'#c2926e',base=DW?'#e0e6ee':'#2a2d33',coat=DW?'#7b838c':'#2f333a',hair='#151417',beard=DW?'#24201e':'#1a1716';
    {const pts=[];for(let k=0;k<=12;k++){const y=k/12*11.6;pts.push(new THREE.Vector2(2.75-.75*Math.pow(k/12,.9)+(k===12?-.35:0),y));}const g=new THREE.LatheGeometry(pts,20);P(g,0,0,0,base);}
    {const pts=[];for(let k=0;k<=12;k++){const y=.8+k/12*10.9;pts.push(new THREE.Vector2(3.15-.95*Math.pow(k/12,1.05),y));}const g=new THREE.LatheGeometry(pts,22,DW?.45:.18,Math.PI*2-(DW?.9:.36));P(g,0,0,0,coat);}
    B.cyl(2.1,2.3,.9,18,0,11.5,0,coat);for(const sd of[-1,1]){B.cyl(.8,1.0,4.5,10,.7,8.8,1.9*sd,coat,0,0,.5);B.cyl(.85,.85,1.5,10,1.9,7.0,1.2*sd,base,0,0,1.2);}
    B.sph(.58,2.55,6.7,.42,skin,1.2,.8,1);B.sph(.58,2.55,6.7,-.42,skin,1.2,.8,1);
    if(DW){B.box(.4,1.2,4.4,1.65,7.2,0,'#3b2d21');B.box(.7,1.2,.9,2.85,7.4,0,'#d8b24c');for(const sd of[-1,1])B.box(.6,3.8,1.1,1.3,10.5,1.8*sd,'#263750');B.box(1.1,.9,3.8,-1.3,11.8,0,'#263750');}
    else{B.cyl(1.4,1.6,1.1,16,.2,11.9,0,'#464a52');B.box(.9,1.2,1.0,1.9,10.4,0,'#3b3f47');}
    B.cyl(.7,.8,1,12,0,12.4,0,skin);{const g=new THREE.SphereGeometry(1.35,18,14);g.scale(1,1.2,.98);P(g,0,13.9,0,skin);}
    B.sph(1.40,-.08,14.6,0,hair,1.04,.74,1.04);{const g=new THREE.SphereGeometry(1.36,18,14,0,Math.PI*2,Math.PI*.48,Math.PI*.52);g.scale(1.02,1.32,1.02);P(g,.16,13.55,0,beard);}
    for(const sd of[-1,1])B.box(1.3,.45,.7,1.7,.22,.75*sd,'#1c1a18');
    const body=mesh(B.geo());body.material=rotM('ldr_body',()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));body.castShadow=true;body.receiveShadow=true;yaw.add(body);yaw.scale.setScalar(.84);
    const ring=new THREE.Mesh(rotG('ldr_ring',()=>new THREE.RingGeometry(4.4,5,32).rotateX(-Math.PI/2)),rotM('ldr_r_'+T.color,()=>new THREE.MeshBasicMaterial({color:new THREE.Color(T.color),transparent:true,opacity:.32,depthWrite:false})));ring.position.y=1.2;ring.renderOrder=2;o.add(ring);o.userData.parts.tring=ring;
    const glow=new THREE.Mesh(rotG('ldr_glow',()=>new THREE.RingGeometry(5.2,6.2,32).rotateX(-Math.PI/2)),rotM('ldr_glow_'+hx,()=>new THREE.MeshBasicMaterial({color:hx,transparent:true,opacity:.18,depthWrite:false})));glow.position.y=1.3;glow.renderOrder=2;o.add(glow);
    SCN.add(o);return o;}
  if(fac==='IR'||fac==='RS'){
  const RS=fac==='RS',skin=RS?'#cca07e':'#cfa382',robe=RS?'#ddd6c7':'#868c94',aba=RS?'#261c15':'#563926',trim=RS?'#8c7243':'#b8963e',tur=RS?'#ecebe5':'#18181a',tur2=RS?'#dad8cf':'#232327',beard=RS?'#ecebe6':'#696662',bro=RS?'#2a2421':'#25211f';
  {const pts=[];for(let k=0;k<=12;k++){const y=k/12*11.6;const r=3.05-1.05*Math.pow(k/12,.9)+(k===12?-.4:0);pts.push(new THREE.Vector2(r,y));}const g=new THREE.LatheGeometry(pts,24);const pa=g.attributes.position;for(let q=0;q<pa.count;q++){const x=pa.getX(q),z=pa.getZ(q),y=pa.getY(q),a=Math.atan2(z,x),f=1+.05*Math.sin(a*9)*(1-y/11.6);pa.setX(q,x*f);pa.setZ(q,z*f);}g.computeVertexNormals();P(g,0,0,0,robe);}
  {const pts=[];for(let k=0;k<=12;k++){const y=.4+k/12*11.4;const r=3.5-1.2*Math.pow(k/12,1.1);pts.push(new THREE.Vector2(r,y));}const g=new THREE.LatheGeometry(pts,26,Math.PI*.5+.5,Math.PI*2-1);const pa=g.attributes.position;for(let q=0;q<pa.count;q++){const x=pa.getX(q),z=pa.getZ(q),y=pa.getY(q),a=Math.atan2(z,x),f=1+.06*Math.sin(a*7+1)*(1-y/12);pa.setX(q,x*f);pa.setZ(q,z*f);}g.computeVertexNormals();P(g,0,0,0,aba);
   for(const sd of [-1,1]){const a0=Math.PI*.5+.5+(sd>0?Math.PI*2-1:0);for(let k=0;k<12;k++){const y=.9+k*.95,r=3.42-1.18*Math.pow((y-.4)/11.4,1.1);B.box(.22,1,.22,Math.cos(a0)*r,y,-Math.sin(a0)*r,trim);}}}
  B.cyl(2.25,2.5,.9,20,0,11.5,0,aba);B.sph(2.3,0,11.6,0,aba,1,.45,1);
  for(const sd of [-1,1]){B.cyl(.85,1.15,4.6,10,.9,8.9,1.95*sd,aba,0,0,.55);B.cyl(.95,.95,1.6,10,2.1,7.1,1.3*sd,robe,0,0,1.25);}
  B.sph(.62,2.75,6.75,.45,skin,1.2,.8,1);B.sph(.62,2.75,6.75,-.45,skin,1.2,.8,1);for(let q=0;q<9;q++){const a=q/9*6.28;B.sph(.14,3.1+Math.cos(a)*.15,6.1+Math.sin(a)*.6,Math.sin(a*2)*.25,'#5a3a1c');}
  B.cyl(.7,.8,1,12,0,12.4,0,skin);{const g=new THREE.SphereGeometry(1.35,18,14);g.scale(1,1.2,.98);P(g,0,13.9,0,skin);}
  {const g=new THREE.ConeGeometry(.28,.75,8);g.rotateZ(-Math.PI/2);P(g,1.55,13.75,0,skin);}
  for(const sd of [-1,1]){B.sph(.16,1.25,14.25,.45*sd,'#1a1410');B.box(.2,.18,.65,1.28,14.62,.47*sd,bro);if(!RS)B.box(.12,.38,.72,1.40,14.25,.47*sd,'#caa548');}
  {const g=new THREE.SphereGeometry(1.36,22,16,0,Math.PI*2,Math.PI*.40,Math.PI*.60);g.scale(1.04,RS?1.62:1.42,1.06);P(g,.14,13.52,0,beard);}
  {const g=new THREE.SphereGeometry(.86,18,14);g.scale(.92,RS?1.15:.85,.82);P(g,.42,RS?12.25:12.5,0,beard);}
  {const g=new THREE.SphereGeometry(.56,16,12);g.scale(.65,.42,1.12);P(g,1.22,13.34,0,RS?bro:beard);}
  for(const sd of [-1,1])B.sph(.40,.22,14.02,1.12*sd,beard,.72,1.25,.58);
  for(let k=0;k<4;k++){const g=new THREE.TorusGeometry(1.32-k*.06,.38,8,24);g.rotateX(Math.PI/2);P(g,-.05,(RS?15.02:14.95)+k*.42,0,k%2?tur2:tur,0,0,(k%2?.06:-.05));}
  B.sph(1.35,-.05,RS?16.35:16.1,0,tur,1,.62,1);
  for(const sd of [-1,1])B.box(1.3,.45,.7,1.7,.22,.75*sd,'#1c1a18');
  const body=mesh(B.geo());body.material=rotM('ldr_body',()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));body.castShadow=true;body.receiveShadow=true;yaw.add(body);yaw.scale.setScalar(.767);/* same height as a soldier (MCFG.inf.size 13) */
  const ring=new THREE.Mesh(rotG('ldr_ring',()=>new THREE.RingGeometry(4.4,5,32).rotateX(-Math.PI/2)),rotM('ldr_r_'+T.color,()=>new THREE.MeshBasicMaterial({color:new THREE.Color(T.color),transparent:true,opacity:.32,depthWrite:false})));ring.position.y=1.2;ring.renderOrder=2;o.add(ring);o.userData.parts.tring=ring;
  const glow=new THREE.Mesh(rotG('ldr_glow',()=>new THREE.RingGeometry(5.2,6.2,32).rotateX(-Math.PI/2)),rotM('ldr_glow_'+hx,()=>new THREE.MeshBasicMaterial({color:hx,transparent:true,opacity:.18,depthWrite:false})));glow.position.y=1.3;glow.renderOrder=2;o.add(glow);
  SCN.add(o);return o;
  }
  if(fac==='OB'){
    const skin='#cfa07c',suit='#1b1e24',leg='#16191e',hair='#a8a59e',beard='#d8d5cf';
    for(const sd of [-1,1]){B.cyl(.72,.82,6.2,10,0,3.3,1.02*sd,leg);B.box(1.5,.45,.82,.35,.22,1.02*sd,'#141414');}
    B.cyl(2.15,2.45,5.8,16,0,9.0,0,suit);B.box(.42,2.2,1.2,2.22,10.6,0,'#f2f5f8');B.box(.26,1.2,.45,2.28,9.8,0,'#1c222c');
    B.box(.12,.14,.42,2.32,10.9,-.78,'#147a38');B.box(.12,.14,.42,2.32,11.04,-.78,'#f4f4f2');B.box(.12,.14,.42,2.32,11.18,-.78,'#121212');
    for(const sd of [-1,1]){B.cyl(.75,.88,5.1,10,0,9.1,2.85*sd,suit,0,0,.10*sd);B.sph(.56,.2,6.4,3.15*sd,skin);}
    B.cyl(.70,.72,.65,10,0,12.6,0,skin);{const g=new THREE.SphereGeometry(1.38,16,12);g.scale(1.02,1.12,1.02);P(g,0,14.0,0,skin);}
    for(const sd of [-1,1]){B.box(.12,.14,.30,1.32,14.2,.44*sd,'#17110e');B.box(.08,.09,.34,1.30,14.52,.44*sd,'#524842');}
    // Balding dome with silver-grey side/back hair fringe & trimmed silver beard
    {const g=new THREE.SphereGeometry(1.41,16,10,Math.PI*.38,Math.PI*1.24,Math.PI*.28,Math.PI*.48);g.scale(1.02,1.0,1.02);P(g,-.12,14.05,0,hair);}
    {const g=new THREE.SphereGeometry(1.36,16,10,0,Math.PI*2,Math.PI*.46,Math.PI*.54);g.scale(1.03,1.22,1.03);P(g,.16,13.60,0,beard);}
    const body=mesh(B.geo());body.material=rotM('ldr_body',()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,metalness:.04}));body.castShadow=true;body.receiveShadow=true;yaw.add(body);yaw.scale.setScalar(.824);
    const ring=new THREE.Mesh(rotG('ldr_ring',()=>new THREE.RingGeometry(4.4,5,32).rotateX(-Math.PI/2)),rotM('ldr_r_'+T.color,()=>new THREE.MeshBasicMaterial({color:new THREE.Color(T.color),transparent:true,opacity:.32,depthWrite:false})));ring.position.y=1.2;ring.renderOrder=2;o.add(ring);o.userData.parts.tring=ring;
    const glow=new THREE.Mesh(rotG('ldr_glow',()=>new THREE.RingGeometry(5.2,6.2,32).rotateX(-Math.PI/2)),rotM('ldr_glow_'+hx,()=>new THREE.MeshBasicMaterial({color:hx,transparent:true,opacity:.24,depthWrite:false})));glow.position.y=1.3;glow.renderOrder=2;o.add(glow);
    SCN.add(o);return o;
  }
  const suit=L.c.top,leg=L.c.leg||suit,skin=L.skin||'#cfa382',hair=L.c.hair2||'#262424';
  // Legs & boots
  for(const sd of [-1,1]){B.cyl(.72,.82,6.2,10,0,3.3,1.02*sd,leg);B.box(1.5,.45,.82,.35,.22,1.02*sd,'#141414');}
  // Tailored officer tunic & optional belt / sash
  B.cyl(2.15,2.45,5.8,16,0,9.0,0,suit);
  if(O.belt){B.cyl(2.48,2.48,.55,16,0,6.8,0,'#221c16');B.box(.45,.62,.75,2.38,6.8,0,'#d8b44c');}
  if(O.sash){B.box(.18,4.6,.72,2.24,9.8,0,O.sash,.46,0,0);B.box(.20,4.6,.18,2.26,9.8,0,'#f2f2ee',.46,0,0);}
  if(O.ctab)for(const sd of [-1,1])B.box(.26,.42,.38,2.18,11.6,.56*sd,O.ctab);
  if(O.aig)B.cyl(.18,.18,4.2,8,2.05,10.0,-1.25,'#e0bc56',.32,0,.18);
  // Arms, hands & faction shoulder boards
  const sbc=O.sbCol||'#d4af4c';
  for(const sd of [-1,1]){B.cyl(.75,.88,5.1,10,0,9.1,2.85*sd,suit,0,0,.10*sd);B.sph(.56,.2,6.4,3.15*sd,skin);B.box(1.1,.32,1.65,0,11.95,2.05*sd,sbc);}
  // Medal rack / wings, collar & open-field shirt or tie
  if(!O.field){const mcs=['#b3202a','#d9b24a','#2f6fb3','#4a8c57'];for(let r=0;r<2;r++)for(let q=0;q<3;q++)B.box(.12,.34,.56,2.24,10.5-r*.42,.55+q*.62,mcs[(r+q)%4]);}
  if(O.wings)B.box(.14,.28,1.15,2.26,10.7,-1.05,O.wings==='gold'?'#e0be5a':'#d4dbe4');
  if(O.shirt)B.box(.36,1.6,.95,2.05,11.2,0,O.shirt);
  if(!O.open&&O.tieCol)B.box(.20,2.0,.36,2.18,10.4,0,O.tieCol);
  B.cyl(.85,.95,.7,10,0,12.1,0,suit);B.cyl(.70,.72,.65,10,0,12.6,0,skin);
  // Head & face
  {const g=new THREE.SphereGeometry(1.38,16,12);g.scale(1.02,1.12,1.02);P(g,0,14.0,0,skin);}
  for(const sd of [-1,1]){B.box(.12,.14,.30,1.32,14.2,.44*sd,'#17110e');B.box(.08,.09,.34,1.30,14.52,.44*sd,hair);}
  if(L.br===1||L.br===2){const g=new THREE.SphereGeometry(1.36,16,10,0,Math.PI*2,Math.PI*.48,Math.PI*.52);g.scale(1.02,L.br===2?1.26:1.08,1.02);P(g,.16,13.65,0,hair);}
  else if(L.br===3){B.box(.16,.18,.68,1.38,13.72,0,hair);}
  if(L.gl){for(const sd of [-1,1])B.box(.14,.26,.54,1.40,14.2,.44*sd,L.gl);B.box(.14,.09,.24,1.40,14.24,0,L.gl);}
  // Headgear
  if(L.hg==='none'){
    if(O.bald===2){const g=new THREE.SphereGeometry(1.41,16,10,Math.PI*.38,Math.PI*1.24,Math.PI*.28,Math.PI*.46);g.scale(1.02,1.0,1.02);P(g,-.12,14.08,0,hair);}
    else{const g=new THREE.SphereGeometry(1.42,16,8,0,Math.PI*2,0,Math.PI*.48);g.scale(1.02,1.05,1.02);P(g,O.bald===1?-.16:0,14.15,0,hair);}
  }
  else if(L.hg==='beret'){B.cyl(1.42,1.36,.35,14,0,15.1,0,'#181a1e');B.sph(1.56,.05,15.55,-.25,O.beretCol||suit,1.02,.52,1.12);B.sph(.22,1.25,15.55,.55,L.hb);}
  else if(L.hg==='keff'){B.sph(1.62,-.05,15.0,0,L.tie||'#f2ede4',1.05,.92,1.08);B.cyl(1.45,1.45,.32,16,0,15.65,0,'#151618');}
  else if(L.hg==='hood'){B.sph(1.58,-.05,15.0,0,suit,1.04,.88,1.06);}
  else{B.cyl(1.75,1.52,.62,16,0,15.35,0,suit);B.cyl(2.18,2.18,.42,16,.05,15.88,0,suit);B.cyl(1.54,1.54,.28,16,0,15.15,0,L.hb);B.box(1.25,.16,1.95,1.55,15.0,0,'#141414');if(O.gVisor)B.box(.24,.10,1.72,2.10,15.04,0,'#dfb64d');B.box(.26,.45,.55,1.72,15.65,0,'#d9b24a');}
  const body=mesh(B.geo());body.material=rotM('ldr_body',()=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9,metalness:.06}));body.castShadow=true;body.receiveShadow=true;yaw.add(body);yaw.scale.setScalar(.824);
  const ring=new THREE.Mesh(rotG('ldr_ring',()=>new THREE.RingGeometry(4.4,5,32).rotateX(-Math.PI/2)),rotM('ldr_r_'+T.color,()=>new THREE.MeshBasicMaterial({color:new THREE.Color(T.color),transparent:true,opacity:.32,depthWrite:false})));ring.position.y=1.2;ring.renderOrder=2;o.add(ring);o.userData.parts.tring=ring;
  const glow=new THREE.Mesh(rotG('ldr_glow',()=>new THREE.RingGeometry(5.2,6.2,32).rotateX(-Math.PI/2)),rotM('ldr_glow_'+hx,()=>new THREE.MeshBasicMaterial({color:hx,transparent:true,opacity:.24,depthWrite:false})));glow.position.y=1.3;glow.renderOrder=2;o.add(glow);
  SCN.add(o);return o;}
// Graphics Phase 5: every unit's team-colour ring and every ground vehicle's soft contact shadow were a mesh of their
// own (own geometry, own material) - one draw call each, i.e. one or two per unit on screen. They are now plain marker
// objects inside the unit (so they still move, turn, hide and die with it), and all the visible ones of a kind are
// drawn by ONE instanced mesh, refilled each frame from the markers' positions just before the scene is drawn.
const DECAL={sets:{},done:-1,tmp:[]};
function decalSet(k){let S=DECAL.sets[k];if(S)return S;let geo,mat,ro;
  if(k==='blob'){if(!window.BLOBTEX){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,3,32,32,30);g.addColorStop(0,'rgba(0,0,0,.90)');g.addColorStop(.48,'rgba(0,0,0,.48)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,64,64);window.BLOBTEX=texCrisp(new THREE.CanvasTexture(c));}
    geo=new THREE.PlaneGeometry(1.5,1).rotateX(-Math.PI/2);mat=new THREE.MeshBasicMaterial({map:BLOBTEX,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});ro=1;}
  else if(k==='lamp'){if(!window.LAMPTEX){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);g.addColorStop(0,'rgba(255,238,196,.85)');g.addColorStop(.5,'rgba(255,224,168,.3)');g.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g;x.fillRect(0,0,64,64);window.LAMPTEX=texCrisp(new THREE.CanvasTexture(c));}
    geo=new THREE.PlaneGeometry(1.8,1).rotateX(-Math.PI/2);mat=new THREE.MeshBasicMaterial({map:LAMPTEX,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});ro=1;}
  else if(k==='eye'){geo=spyEyeGeo();mat=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,depthTest:false,depthWrite:false,side:THREE.DoubleSide});ro=6;}
  else{const isS=k==='ringS',tk=isS?'RINGSTEX':'RINGTEX';if(!window[tk]){const N=128,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d'),im=x.createImageData(N,N),D=im.data,rc=isS?.84:.80,rw=isS?.048:.052;
      for(let py=0;py<N;py++)for(let px=0;px<N;px++){const u=(px+.5)/N*2-1,v=(py+.5)/N*2-1,r=Math.hypot(u,v),i=(py*N+px)*4;if(r<.98){const dr=Math.abs(r-rc),core=Math.exp(-Math.pow(dr/rw,2)),halo=Math.exp(-Math.pow(dr/(rw*1.9),2)),a=Math.max(core,halo*.72),rgb=Math.round(255*core/Math.max(.001,a));D[i]=D[i+1]=D[i+2]=rgb;D[i+3]=Math.round(a*255);}}
      x.putImageData(im,0,0);const t=texCrisp(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;window[tk]=gcKeep(t);}
    const sz=isS?1.26:.96;geo=gcKeep(new THREE.PlaneGeometry(sz,sz).rotateX(-Math.PI/2));mat=new THREE.MeshBasicMaterial({map:window[tk],color:0xffffff,transparent:true,opacity:.42,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});ro=2;}
  return DECAL.sets[k]=S={geo,mat,ro,im:null,cap:0,list:new Set(),col:k!=='blob'&&k!=='lamp',night:k==='lamp'};}
// faction kit, ship radars and drone stencils are drawn as instances (one draw call per kit shape for the whole
// battle, not one per unit): each unit only carries an empty marker whose world matrix feeds the instanced mesh
function kitMarker(id,g){const k='kit:'+id;let S=DECAL.sets[k];if(!S)S=DECAL.sets[k]={geo:g,mat:kitMat(),ro:0,im:null,cap:0,list:new Set(),col:false};
  const m=new THREE.Object3D();m.name='kitInst';m.userData.kid=id;if(typeof SCN!=='undefined'&&SCN&&SCN.userData&&SCN.userData._battleScn){S.list.add(m);if(SCN.onBeforeRender!==decalUpdate)SCN.onBeforeRender=decalUpdate;}return m;}
function kitAdopt(o){if(typeof SCN==='undefined'||!SCN||!SCN.userData||!SCN.userData._battleScn)return;o.traverse(q=>{if(q.name==='kitInst'&&q.userData.kid){const S=DECAL.sets['kit:'+q.userData.kid];if(S)S.list.add(q);}else if(q.name&&q.name.startsWith('decal_')){const S=DECAL.sets[q.name.slice(6)];if(S)S.list.add(q);}});}
function decal(k,color){const S=decalSet(k),m=new THREE.Object3D();m.name='decal_'+k;if(color)m.userData.dc=color;
  if(typeof SCN!=='undefined'&&SCN&&SCN.userData&&SCN.userData._battleScn){S.list.add(m);if(SCN.onBeforeRender!==decalUpdate)SCN.onBeforeRender=decalUpdate;}return m;}
function batchEvict(root){if(!root)return;
  root.traverse(m=>{const ud=m.userData;if(!ud)return;
    if(ud.rigMat!==undefined){RIGB.reg.delete(m);ud.rigOff=0;if(m.layers.mask===128)m.layers.set(0);}
    if(ud.solMat!==undefined){SOLB.reg.delete(m);ud.solOff=0;if(m.layers.mask===128)m.layers.set(0);}
    const nm=m.name||'';
    if(nm==='kitInst'&&ud.kid){const S=DECAL.sets['kit:'+ud.kid];if(S)S.list.delete(m);}
    else if(nm.startsWith('decal_')){const S=DECAL.sets[nm.slice(6)];if(S)S.list.delete(m);}
  });}
// Rigid-mesh instancing batcher (RIGB): batches repeated non-skinned opaque unit/building meshes across color, shadow, and AO passes.
const RIGB={reg:new Set(),list:[],by:new Map(),root:null,on:true,done:-1,draw:[],fr:null,sp:null};
function rigbAdopt(root){if(!root||!RIGB.on||typeof SCN==='undefined'||!SCN||!SCN.userData||!SCN.userData._battleScn)return;
  root.traverse(m=>{if(!m.isMesh||m.isSkinnedMesh||m.isInstancedMesh||!m.geometry||!m.material||Array.isArray(m.material))return;
    const mt=m.material,g=m.geometry;if(mt.transparent||mt.visible===false||m.renderOrder||m.userData.base||m.userData.noRig||m.customDepthMaterial||m.customDistanceMaterial)return;
    if(m.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender)return;
    if(g.morphAttributes&&Object.keys(g.morphAttributes).length)return;
    m.userData.rigMat=mt;m.userData._rRoot=root;RIGB.reg.add(m);if(SCN.onBeforeRender!==decalUpdate)SCN.onBeforeRender=decalUpdate;});}
function rigbBatch(m){const geo=m.geometry,mt=m.userData.rigMat,fl=(m.castShadow?1:0)|(m.receiveShadow?2:0)|(m.userData.noDepth?4:0);
  let M=RIGB.by.get(geo);if(!M)RIGB.by.set(geo,M=new Map());let F=M.get(mt);if(!F)M.set(mt,F={});let b=F[fl];if(b)return b;
  b={geo,mat:mt,fl,cs:!!(fl&1),rs:!!(fl&2),nd:!!(fl&4),im:null,cap:0,n:0,k:0,idle:0};F[fl]=b;RIGB.list.push(b);return b;}
function rigbFill(force){if((!RIGB.reg.size&&!RIGB.list.length)||typeof SCN==='undefined'||!SCN)return;if(!force&&RIGB.done===SOLB.stamp)return;RIGB.done=SOLB.stamp;
  if(!RIGB.root||RIGB.root.parent!==SCN){if(RIGB.root){for(const b of RIGB.list)if(b.im){if(typeof aoUntrack==='function')aoUntrack(b.im);b.im.dispose();b.im=null;b.cap=0;}RIGB.list.length=0;RIGB.by.clear();}
    if(!RIGB.root){RIGB.root=new THREE.Group();RIGB.root.name='rigBatches';RIGB.root.matrixAutoUpdate=false;}SCN.add(RIGB.root);}
  for(const b of RIGB.list)b.n=0;const draw=RIGB.draw;draw.length=0;
  const load=!!window.LOADING,fr=sharedFrustum(load);
  const sp=RIGB.sp||(RIGB.sp=new THREE.Sphere());
  const hasC=!load&&typeof CAM!=='undefined'&&CAM,cpx=hasC?CAM.position.x:0,cpz=hasC?CAM.position.z:0;
  const flv=typeof fxLv==='function'?fxLv():0,gMode=typeof SET!=='undefined'&&SET?SET.gfx:'auto';
  const qMul=gMode==='low'||flv>=3?.62:gMode==='med'||flv>=1?.80:1.0,kitD2=(1650*qMul)*(1650*qMul);
  for(const m of RIGB.reg){const rr=m.userData._rRoot;if(rr&&rr.parent===SCN&&(!rr.visible||(!m.visible&&m.layers.mask===128))){if(m.layers.mask!==128&&RIGB.on&&m.material===m.userData.rigMat)m.layers.set(7);continue;}
    let q=m,v=true;while(q.parent){if(!q.visible)v=false;q=q.parent;}
    if(q!==SCN||!RIGB.on||m.material!==m.userData.rigMat){if(m.layers.mask!==1)m.layers.set(0);if(q!==SCN){if(!load&&(m.userData.rigOff=(m.userData.rigOff||0)+1)>8)RIGB.reg.delete(m);}continue;}
    m.userData.rigOff=0;if(m.layers.mask!==128)m.layers.set(7);if(!v)continue;
    if(hasC&&!m.castShadow&&m.name==='kitmerged'){const e=m.matrixWorld.elements,dx=e[12]-cpx,dz=e[14]-cpz;if(dx*dx+dz*dz>kitD2)continue;}
    if(fr&&m.frustumCulled){let bs=m.geometry.boundingSphere;if(!bs){m.geometry.computeBoundingSphere();bs=m.geometry.boundingSphere;}if(bs){sp.copy(bs).applyMatrix4(m.matrixWorld);sp.radius+=55;if(!fr.intersectsSphere(sp))continue;}}
    const b=rigbBatch(m);b.n++;draw.push(m,b);}
  const ovr=!!SCN.overrideMaterial;
  let w=0;
  for(let i=0;i<RIGB.list.length;i++){const b=RIGB.list[i];
    if(!b.n){if(b.im){b.im.count=0;b.im.visible=false;}RIGB.list[w++]=b;continue;}
    b.idle=0;RIGB.list[w++]=b;
    if(b.n>b.cap){if(b.im){if(typeof aoUntrack==='function')aoUntrack(b.im);RIGB.root.remove(b.im);b.im.dispose();}b.cap=Math.max(32,Math.ceil(b.n*1.5));const im=new THREE.InstancedMesh(b.geo,b.mat,b.cap);im.name='rigBatch';im.frustumCulled=false;im.matrixAutoUpdate=false;im.castShadow=b.cs;im.receiveShadow=b.rs;if(b.nd){im.userData.noDepth=true;if(typeof aoTrack==='function')aoTrack(im);}im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);b.im=im;RIGB.root.add(im);}b.k=0;}
  RIGB.list.length=w;
  for(let i=0;i<draw.length;i+=2){const m=draw[i],b=draw[i+1],k=b.k++;b.im.instanceMatrix.array.set(m.matrixWorld.elements,k*16);}
  for(const b of RIGB.list){if(!b.im||!b.n)continue;const im=b.im;im.count=b.n;im.visible=!(b.nd&&ovr);const A=im.instanceMatrix;if(A.clearUpdateRanges){A.clearUpdateRanges();A.addUpdateRange(0,b.n*16);}A.needsUpdate=true;}}
function decalUpdate(){const force=!!window.LOADING;
  if(force||DECAL.done!==SOLB.stamp){DECAL.done=SOLB.stamp;const tmp=DECAL.tmp;
    const fr=sharedFrustum(force);
    const sp=DECAL.sp||(DECAL.sp=new THREE.Sphere());
    const hasC=!force&&typeof CAM!=='undefined'&&CAM,cpx=hasC?CAM.position.x:0,cpz=hasC?CAM.position.z:0;
    const flv=typeof fxLv==='function'?fxLv():0,gMode=typeof SET!=='undefined'&&SET?SET.gfx:'auto';
    const qMul=gMode==='low'||flv>=3?.62:gMode==='med'||flv>=1?.80:1.0;
    for(const k in DECAL.sets){const S=DECAL.sets[k];
      if(S.im&&S.im.parent!==SCN){if(S.im.parent)S.im.parent.remove(S.im);S.im.dispose();S.im=null;S.cap=0;}
      if(S.night){const dk=typeof G!=='undefined'&&G&&G.todM&&typeof todDark==='function'?todDark():(typeof WXI!=='undefined'?(WXI===4?1:WXI===3?.45:0):0);if(dk<.3){if(S.im){S.im.count=0;S.im.visible=false;}continue;}S.mat.opacity=Math.min(.55,dk*.55);}
      tmp.length=0;
      let bs=S.geo?S.geo.boundingSphere:null;if(S.geo&&!bs){S.geo.computeBoundingSphere();bs=S.geo.boundingSphere;}
      const isKit=k.startsWith('kit:');
      const maxD=hasC?(isKit?Math.max(850,Math.min(2100,(bs?bs.radius:24)*40))*qMul:k==='blob'?1400*qMul:0):0,maxD2=maxD*maxD;
      for(const m of S.list){const dr=m.userData._dRoot;if(dr&&dr.parent===SCN&&!dr.visible)continue;
        let q=m,prev=m,v=true;while(q.parent){if(!q.visible)v=false;prev=q;q=q.parent;}
        if(q!==SCN){if(!force&&(m.userData.off=(m.userData.off||0)+1)>8)S.list.delete(m);continue;}
        m.userData._dRoot=prev;m.userData.off=0;if(!v)continue;
        if(maxD2){const e=m.matrixWorld.elements,dx=e[12]-cpx,dz=e[14]-cpz;if(dx*dx+dz*dz>maxD2)continue;}
        if(fr&&bs){sp.copy(bs).applyMatrix4(m.matrixWorld);sp.radius+=12;if(!fr.intersectsSphere(sp))continue;}
        tmp.push(m);}
      const n=tmp.length;
      if(!n){if(S.im){S.im.count=0;S.im.visible=false;}continue;}
      if(n>S.cap){if(S.im){SCN.remove(S.im);S.im.dispose();}S.cap=Math.max(64,Math.ceil(n*1.5));const im=new THREE.InstancedMesh(S.geo,S.mat,S.cap);im.name='decals_'+k;im.frustumCulled=false;im.renderOrder=S.ro;im.castShadow=im.receiveShadow=false;im.userData.noDepth=true;im.matrixAutoUpdate=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
        if(S.col){im.setColorAt(0,new THREE.Color(1,1,1));im.instanceColor.setUsage(THREE.DynamicDrawUsage);}S.im=im;SCN.add(im);}
      const im=S.im,ma=im.instanceMatrix.array,ca=S.col&&im.instanceColor?im.instanceColor.array:null;
      for(let i=0;i<n;i++){const m=tmp[i];ma.set(m.matrixWorld.elements,i*16);if(ca&&m.userData.dc){const c=m.userData.dc,o=i*3;ca[o]=c.r;ca[o+1]=c.g;ca[o+2]=c.b;}}
      im.count=n;im.visible=true;
      const A=im.instanceMatrix;if(A.clearUpdateRanges){A.clearUpdateRanges();A.addUpdateRange(0,n*16);}A.needsUpdate=true;
      if(im.instanceColor){const C=im.instanceColor;if(C.clearUpdateRanges){C.clearUpdateRanges();C.addUpdateRange(0,n*3);}C.needsUpdate=true;}}}
  try{rigbFill(force);}catch(e){console.warn('rigbFill',e);}
  try{solbFill(force);}catch(e){console.warn('solbFill',e);}}
const CHAMP_TINT={US:'#5b5442',RU:'#454d33',IR:'#3a3b2b',RS:'#4b4a38',DW:'#6a5a3c',KP:'#485836',CN:'#3d5033',IL:'#4f5240',TR:'#4a4636',EU:'#3f4636',FR:'#3f4636',DE:'#3f4636',UA:'#4a5030',SA:'#6a5d44',AE:'#6a5d44',PK:'#43502f',IN:'#444a35',KR:'#41493a',EG:'#6a5f42',IQ:'#5f5f3e',GB:'#5a5a3e',AU:'#6a6246',CA:'#434d33',SY:'#5a5a3c',CU:'#2e3a2c'};   // hero squad uniform colours
function rePivot(node){if(!node||!node.parent)return node;const par=node.parent;par.updateWorldMatrix(true,true);
  const inv=new THREE.Matrix4().copy(par.matrixWorld).invert(),bb=new THREE.Box3(),v=new THREE.Vector3(),M=new THREE.Matrix4();
  node.traverse(q=>{if(!q.isMesh||!q.geometry||!q.geometry.attributes.position)return;M.multiplyMatrices(inv,q.matrixWorld);const p=q.geometry.attributes.position;for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);bb.expandByPoint(v);}});
  if(bb.isEmpty())return node;const c=bb.getCenter(new THREE.Vector3()),piv=new THREE.Group();
  piv.name=(node.name||'rotor')+'_piv';piv.position.copy(c);par.add(piv);piv.add(node);node.position.sub(c);return piv;}
const SOLKIT_POSE={};
function saveSolPose(pk,m){const inner=m.userData.inner;if(!inner)return;const snap=[];inner.traverse(o=>{if(o.isBone)snap.push(o.name,o.quaternion.x,o.quaternion.y,o.quaternion.z,o.quaternion.w);});const r=m.userData.rg;SOLKIT_POSE[pk]={snap,rg:r?{k:r.k,g:r.g.clone(),f:r.f.clone(),pR:r.pR,pL:r.pL}:null};}
function applySolPose(m,P){const inner=m.userData.inner;if(!inner||!P)return;const B={};inner.traverse(o=>{if(o.isBone)B[o.name]=o;});const s=P.snap;for(let i=0;i<s.length;i+=5){const b=B[s[i]];if(b)b.quaternion.set(s[i+1],s[i+2],s[i+3],s[i+4]);}if(P.rg&&B.chest)m.userData.rg={b:B.chest,k:P.rg.k,g:P.rg.g.clone(),f:P.rg.f.clone(),pR:P.rg.pR,pL:P.rg.pL};}
function modelFor(e){if(!MODELS.ready||e.isB)return null;if(e.kind==='heavylift')return heavyliftModel(e);if(e.kind==='drone'||e.kind==='tb2'||e.kind==='uav')return droneModel(e);const T=G.teams[e.team],fac=(e.ofac&&FACTIONS[e.ofac])?e.ofac:T.fac,TF=fac!==T.fac?Object.assign({},T,{fac}):T;let c=MCFG[e.kind];if(e.kind==='champ')c=Object.assign({},c,{tint:CHAMP_TINT[fac]||c.tint});if(e.kind==='tank'&&MIL_TANK[fac])c=MIL_TANK[fac];{const rk=e.kind==='aa'?(/Technical/.test(e.s.name||'')?'zu':'ozelot'):RMAP[e.kind]&&RMAP[e.kind][fac];if(rk&&MODELS.proto[RMOD[rk].m])c=Object.assign({},c,RMOD[rk],{extra:RMOD[rk].extra||(e.kind==='dozer'?null:c&&c.extra)});}
  if(e.kind==='aa'&&!/Technical/.test(e.s.name||'')&&MODELS.proto.sam&&MODELS.proto[truckKey(fac)])c={m:truckKey(fac),fit:'z',size:50,extra:'aatruck'};
  if(e.kind==='arty'&&!(e.s&&e.s.rocket)&&RMAP.arty[fac]&&MODELS.proto[RMOD[RMAP.arty[fac]].m])c=RMOD[RMAP.arty[fac]];
  else if(e.kind==='arty'){if(e.s&&e.s.rocket||!MIL_TANK[fac]&&!MODELS.proto.tank)c={m:truckKey(fac),fit:'z',size:51,extra:'mlrs'};else{const tc=MIL_TANK[fac]&&MIL_TANK[fac].m!=='technical'&&MIL_TANK[fac].m!=='toontank'?MIL_TANK[fac]:MCFG.tank;c=Object.assign({},tc,{size:Math.round(tc.size*1.05),extra:'gun'});if(MIL_TANK[fac]&&(MIL_TANK[fac].m==='technical'||MIL_TANK[fac].m==='toontank'))c={m:truckKey(fac),fit:'z',size:51,extra:'mlrs'};}}
  if(c&&(c.m==='boat'||c.m==='ship')&&fac)c=Object.assign({},c,{tint:navyPaint(fac,c.m),tk:e.kind==='lander'?.6:.88});
  if(e.kind==='bmt')c={m:truckKey(fac),fit:'z',size:58,extra:'bm'};   /* Zolfaghar missile truck: a truck with one big tilted missile */
  if(e.kind==='krb')c={m:truckKey(fac),fit:'z',size:56,extra:'mlrs'}; /* Khyber/Fajr/Katyusha style rocket truck */
  if(e.kind==='apc'&&e.s&&/Technical/.test(e.s.name||''))c=MODELS.proto.m_hilux?{m:'m_hilux',fit:'z',size:44,extra:'dshk'}:{m:'truck',fit:'z',size:44,extra:'mg'};
  if(c&&!MODELS.proto[c.m]){const alt={soldier:'inf',tankE:'tank',tankW:'tank',drone:null,technical:'tank',toontank:'tank',m_ozelot:truckKey(fac)}[c.m];if(alt&&MODELS.proto[alt])c=Object.assign({},c,{m:alt});}
  if(!c||!MODELS.proto[c.m])return null;
  if(typeof eastPre==='function')c=eastPre(e,c,TF);   /* art-east: RU/CN/KP support-vehicle kits (11e-east.js) */
  const o=new THREE.Group();o.userData.parts={};o.userData.ofac=e.ofac||'';const sq=c.squad||[[0,0]];const yaw=new THREE.Group();yaw.rotation.y=Math.PI/2+(c.flip?Math.PI:0);o.add(yaw);
  for(const [px,pz] of sq){const KD=e.kind==='cleric'?(px===sq[0][0]&&pz===sq[0][1]?'ldr':'inf'):e.kind;const VR=e.kind==='spy'||KD==='ldr'?0:Math.abs((e.id*31+Math.round(px*3)*17+Math.round(pz*5)*7)|0)%4;const SK=KD==='ldr'&&MODELS.proto.sol_m?'sol_m':c.m==='soldier'&&MODELS.proto[solKey(fac)]?solKey(fac):null;const TK=KD==='ldr'?0:c.m==='soldier'&&!c.tint?[.03,.07,.11][VR%3]/* tint follows the kit variant: 4 looks per kind, not 12, so the shapes can be prepared at load */:c.tk;const m=instModel(SK||c.m,c.tint?{color:c.tint}:TF,c.fit,c.size,1,TK);if(!m)return null;m.position.set(-pz,c.dy||0,px);m.rotation.y=c.m==='soldier'?(Math.random()-.5)*.08:0;yaw.add(m);
    if(c.m==='soldier'){const mKey=(SK||c.m)+'|'+(c.tint||T.color)+'|'+(TK||0)+'|'+fac+'|'+KD+'|v'+(SK?VR:0),pKey=SK?SK+'|'+(c.size||0)+'|'+fac+'|'+KD+'|v'+VR:'';
      m.userData.legs=setupWalk(m,SK||c.m,c.size||0);m.userData.wsign=WALKSIGN;
      try{if(SK){if(SOLM[mKey]&&SOLKIT_POSE[pKey])applySolPose(m,SOLKIT_POSE[pKey]);else{newSoldierKit(m,fac,KD,SK,VR);if(!SOLKIT_POSE[pKey])saveSolPose(pKey,m);}}else if(e.kind!=='spy')soldierGear(m,fac,KD);}catch(err){console.warn('kit',err);}
      try{mergeSoldier(m,mKey);if(KD==='ldr')m.userData.ldr=1;}catch(err){console.warn('mergeSoldier',err);}}
    if(m.userData.anims&&m.userData.anims.length){const mix=new THREE.AnimationMixer(m.userData.inner);(o.userData.mixers=o.userData.mixers||[]).push({mix,anims:m.userData.anims,cur:null});}}
  if(typeof mats==='function')mats();
  if(e.kind==='dozer'&&c.m!=='truck'){while(yaw.children.length)yaw.remove(yaw.children[0]);if(c.extra!=='east_dozer'){const DG=dozerGeo(apaint(fac));const ds=(c.size||50)/39,dm=mesh(DG,MAT.veh);dm.scale.setScalar(ds);dm.position.y=-1.4*ds;dm.castShadow=true;o.add(dm);o.userData.parts.hull=dm;}}   /* art-west: a code-built armoured bulldozer replaces the blobby scanned mesh (keep out of parts.cargo so syncScene never hides it) */
  if(e.kind==='spy'){const ey=decal('eye');ey.position.y=c.size+7;ey.scale.setScalar(5.2);ey.visible=false;o.add(ey);o.userData.parts.eye=ey;}
  o.userData.parts.body=yaw;o.userData.model=true;if(c.m==='soldier'){o.userData.mixers=null;o.userData.walker=true;}
  {const ring=decal(c.squad?'ringS':'ringV',new THREE.Color(T.color));ring.scale.setScalar(c.size);ring.position.y=1.2;if(!['heli','jet'].includes(e.kind))o.add(ring);o.userData.parts.tring=ring;}
  // soft contact shadow so ground vehicles sit in the terrain instead of floating on it
  if(T&&e.s&&e.s.dom==='ground'){if(!isInf(e.s)){const bs=(c.size||30)*.62,bl=decal('blob');bl.scale.set(bs,1,bs);bl.position.y=.35;yaw.add(bl);{const lp=decal('lamp');lp.scale.set(bs*1.9,1,bs*1.05);lp.position.set(bs*1.35,.5,0);o.add(lp);}}else{const bs=(c.size||13)*.55,bg=new THREE.Group();bg.rotation.y=yaw.rotation.y;for(let si=0;si<sq.length;si++){const [px,pz]=sq[si],bl=decal('blob');bl.scale.set(bs*.7,1,bs);bl.position.set(-pz,.22,px);bg.add(bl);if(yaw.children[si])yaw.children[si].userData.blob=bl;}o.add(bg);o.userData.parts.blobs=bg;}}
  if(e.s&&e.s.dom==='air'&&(e.kind==='jet'||e.kind==='heli'||e.kind==='airlift')){const bs=(c.size||48)*.58,sh=decal('blob');sh.scale.set(bs*1.15,1,bs*.95);sh.userData.bScale=bs;o.add(sh);o.userData.parts.ashadow=sh;}
  const rotary=e.kind==='heli'||e.kind==='airlift'&&/^m_/.test(c.m),ownRotor=rotary?yaw.getObjectByName('main_rotor'):null;if(ownRotor){o.updateMatrixWorld(true);o.userData.parts.blades=rePivot(ownRotor);const tr0=yaw.getObjectByName('tail_rotor');if(tr0)o.userData.parts.tailR0=rePivot(tr0);}
  if(rotary&&!ownRotor){
    // main rotor on a mast just above the cabin roof and a tail rotor on the tail boom, both placed from the model's
    // real bounding box so every nation's helicopter gets correctly sized, visibly spinning rotors
    o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(yaw),ok=isFinite(bb.max.y)&&bb.max.y>2,top=ok?bb.max.y:13,L=ok?Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z):50,alongX=!ok||(bb.max.x-bb.min.x)>=(bb.max.z-bb.min.z);
    const R=Math.max(16,L*.46),bm=rotM('bm',()=>new THREE.MeshStandardMaterial({color:0x1d1f1c,roughness:.6,metalness:.3}));
    const disc=new THREE.Mesh(rotG('disc',()=>new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2)),rotM('dm',()=>new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.13,depthWrite:false})));disc.scale.set(R,1,R);disc.position.y=top+1.6;o.add(disc);o.userData.parts.rotor=disc;
    const mast=new THREE.Mesh(rotG('mast',()=>new THREE.CylinderGeometry(.7,.9,2.2,8)),bm);mast.position.y=top+.6;o.add(mast);
    const bl=new THREE.Group();bl.position.y=top+1.7;for(let k=0;k<4;k++){const b=new THREE.Mesh(rotG('bl',()=>new THREE.BoxGeometry(1,.3,1.5)),bm);b.scale.x=R;b.position.x=R/2;b.rotation.x=.06;const pv=new THREE.Group();pv.rotation.y=k*Math.PI/2;pv.add(b);bl.add(pv);}
    const hub=new THREE.Mesh(rotG('hub',()=>new THREE.CylinderGeometry(1.3,1.3,1.2,8)),bm);bl.add(hub);bl.traverse(c=>{if(c.isMesh)c.castShadow=true;});o.add(bl);o.userData.parts.blades=bl;
    const tr=new THREE.Group(),tl=R*.2;for(let k=0;k<2;k++){const b=new THREE.Mesh(rotG('tb',()=>new THREE.BoxGeometry(.9,1,.25)),bm);b.scale.y=tl;b.position.y=tl/2;const pv=new THREE.Group();pv.rotation.z=k*Math.PI;pv.add(b);tr.add(pv);}
    const tdisc=new THREE.Mesh(rotG('td',()=>new THREE.CircleGeometry(1,16)),rotM('tdm',()=>new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.12,depthWrite:false,side:THREE.DoubleSide})));tdisc.scale.setScalar(tl);tr.add(tdisc);
    if(alongX){tr.position.set(ok?bb.min.x+tl*.9:-24,ok?bb.min.y+(bb.max.y-bb.min.y)*.62:8,(ok?bb.max.z:2)*.15+1.2);}else{tr.rotation.y=Math.PI/2;tr.position.set((ok?bb.max.x:2)*.15+1.2,ok?bb.min.y+(bb.max.y-bb.min.y)*.62:8,ok?bb.min.z+tl*.9:-24);}
    o.add(tr);o.userData.parts.tailR=tr;}
  if(e.kind==='jet'){mats();o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(yaw),ok=isFinite(bb.min.x);const tx=ok?bb.min.x+.6:-22,ty=ok?bb.min.y+(bb.max.y-bb.min.y)*.42:1;
    // engine exhaust at each real nozzle (found by ray probes from behind; twin-engine jets get two). A soft additive
    // plume - hot white-yellow core fading to orange and nothing - plus a red-hot nozzle ring. In cruise only a short faint
    // heat glow shows; the full afterburner plume with shock diamonds only on take-off / hard climbs (06-view scales it).
    let nz=null;{const nk=c.m+'|'+(c.size||0)+'|'+fac;nz=JETNZ.get(nk);if(nz===undefined){nz=null;try{if(ok)nz=jetNozzles(o,yaw,bb);}catch(err){}JETNZ.set(nk,nz);}}   /* the nozzle probe (275 ray casts, ~140 ms) runs once per jet model and nation, not for every jet (rangefreeze 2026-11-17) */if(!nz||!nz.length)nz=[{x:tx,y:ty,z:0,r:1.5}];
    const ex=new THREE.Group();ex.name='exhaust';for(const n of nz){const g=new THREE.Mesh(jetPlumeGeo(),jetPlumeMat());g.position.set(n.x,n.y,n.z);g.scale.setScalar(n.r);g.userData.r=n.r;g.renderOrder=3;g.frustumCulled=false;ex.add(g);}
    o.add(ex);o.userData.parts.glow=ex;}
  if(e.s&&e.s.dom==='air'&&!o.userData.mixers&&typeof staticMerge==='function'&&!(typeof RIGB!=='undefined'&&RIGB.on)){const kp=[];for(const k of ['blades','tailR0','tailR','rotor','glow','tring'])if(o.userData.parts[k])kp.push(o.userData.parts[k]);staticMerge(yaw,kp,q=>/rotor|prop|blade/i.test(q.name||''));for(const k of ['blades','tailR','tailR0']){const g=o.userData.parts[k];if(g&&g.isGroup)staticMerge(g,[]);}}
  const chN=o.children.length;
  if(c.extra==='zu23'){const GM=addonGeo('x_zu23',()=>{const B=Bld(),D='#2a2c28',S='#4f5446';B.box(7,1.6,6,-5,9.6,0,S);B.cyl(1.4,1.6,1.6,10,-5,11,0,D);B.box(4,3.2,4.6,-5,13,0,S);B.box(.4,3,5.4,-3,13.6,0,S);for(const z of [-1.1,1.1]){B.cyl(.32,.32,13,8,1.2,16.2,z,D,0,0,Math.PI/2-.42);B.cyl(.5,.5,1.6,8,-3.2,13.6,z,D,0,0,Math.PI/2-.42);}return B.geo();});const g=mesh(GM,MAT.veh),sf=(c.size||41)/30;g.scale.setScalar(sf);g.castShadow=true;o.add(g);o.userData.parts.turret=g;}
  if(c.extra==='dshk'){const GM=addonGeo('x_dshk',()=>{const B=Bld();B.cyl(.5,.6,6,8,-6,9,0,'#2b2d2a');B.box(3,1.6,2.2,-6,12.6,0,'#33352f');B.cyl(.35,.35,9,8,-1.5,13,0,'#1e1f1d',0,0,Math.PI/2);B.box(.4,2.2,2.6,-6.8,13.4,0,'#4a4d45');return B.geo();});const g=mesh(GM,MAT.veh),sf=(c.size||41)/30;g.scale.setScalar(sf);g.castShadow=true;o.add(g);}
  if(c.extra==='aatruck'){const AG=aaGeo(afam(fac),apaint(fac)),sp=new THREE.Group(),sf=(c.size||50)/36,base=mesh(AG[0],MAT.veh),rail=new THREE.Group(),hd=mesh(AG[1],MAT.veh);rail.position.set(0,3.6,0);rail.rotation.z=.08;rail.userData={r0:.08,r1:.52};rail.add(hd);sp.add(base);sp.add(rail);sp.scale.setScalar(sf);sp.position.set(-7*sf,(10.4+(c.m==='m_ural'?4.6:0))*sf,0);o.add(sp);o.userData.parts.turret=sp;o.userData.parts.rail=rail;}
  if(c.extra==='atgm'){const fm=afam(fac),rf=roofOf(o,yaw,c.m+'|'+(c.size||0)),sf=(c.size||40)/(c.m==='m_humvee'?27:c.m==='m_ozelot'?34:36),sp=new THREE.Group();sp.add(mesh(atgmGeo(fm,apaint(fac)),MAT.veh));sp.scale.setScalar(sf);sp.position.set(rf.x,rf.y-.4*sf,0);o.add(sp);o.userData.parts.turret=sp;}
  if(c.extra==='samtruck'){const pg=PROCB.samSite(),sp=new THREE.Group(),hm=mesh(pg[1],MAT.veh),rail=new THREE.Group(),pod=mesh(pg[2],MAT.veh),sf=(c.size||52)/36;hm.scale.setScalar(.9);rail.position.set(.6*.9,6.4*.9,0);rail.scale.setScalar(.9);rail.rotation.z=.14;rail.userData={r0:.14,r1:.72};rail.add(pod);sp.add(hm);sp.add(rail);sp.scale.setScalar(sf);sp.position.set(-7*sf,(10.4+(c.m==='m_ural'?4.6:0))*sf,0);o.add(sp);o.userData.parts.turret=sp;o.userData.parts.rail=rail;}
  if(c.extra==='bm'){const GM=addonGeo('x_bm',()=>{const B=Bld();B.cyl(1.7,1.7,24,10,10.5,1.4,0,'#d6d9d4',0,0,Math.PI/2);B.cyl(0,1.7,7,10,26.0,1.4,0,'#b53a2e',0,0,-Math.PI/2);B.box(3,.4,6,-.5,1.4,0,'#7a7f7b');B.box(3,6,.4,-.5,1.4,0,'#7a7f7b');B.box(21,1.4,3.2,9.5,-1.2,0,'#3a3d36');B.box(2.2,2.2,4.0,2.5,.2,0,'#4b4f46');B.box(2.2,2.2,4.0,16.5,.2,0,'#4b4f46');return B.geo();});const g=new THREE.Group(),sf=(c.size||58)/36;g.add(mesh(GM,MAT.veh));g.scale.setScalar(sf);g.position.set(-12*sf,(10.5+(c.m==='m_ural'?4.6:0))*sf,0);g.rotation.z=.16;g.userData={r0:.16,r1:1.18};o.add(g);o.userData.parts.rail=g;}
  if(c.extra==='mlrs'){const g=new THREE.Group(),G2=rackGeo(afam(fac),apaint(fac)),bm=mesh(G2[0],MAT.veh),m=mesh(G2[1],MAT.veh),sf=(c.size||51)/36;m.position.y=1.6;m.rotation.z=.16;m.userData={r0:.16,r1:e.kind==='krb'?.82:.62};if(e.kind==='krb'){const m2=mesh(G2[1],MAT.veh);m2.position.y=4.2;m.add(m2);}/* Khyber/Fajr truck: double-stacked rack raised steeply - not the same silhouette as the MLRS artillery truck */g.add(bm);g.add(m);g.scale.setScalar(sf);g.position.set(-6*sf,(8.8+(c.m==='m_ural'?4.6:0))*sf,0);o.add(g);o.userData.parts.turret=g;o.userData.parts.rail=m;}
  if(c.extra==='crane'){const CG=addonGeo('x_crane',()=>{const B=Bld(),Y='#d9a21f',D='#3a3a34';B.box(9,4,10,-7,9,0,Y);B.cyl(2.2,2.6,3,10,-7,12,0,D);B.box(2,2,2,-7,14,0,D);const A=Bld();A.box(26,2.2,2.2,13,0,0,Y);A.box(2,6,1,25,-3,0,D);A.box(1.2,1.2,1.2,25,-6.5,0,'#222');
      B.box(2.4,6.5,20,17,3.2,0,Y);B.box(1,1,18,18.6,0.6,0,D);B.box(5,1.2,1.2,14.5,4.2,-6,D);B.box(5,1.2,1.2,14.5,4.2,6,D);B.box(1.6,1.6,1.6,1,17.5,-4,'#f0a020');return [B.geo(),A.geo()];});
    const g=new THREE.Group(),sf=(c.size||50)/34,arm=mesh(CG[1],MAT.veh);arm.rotation.z=.42;g.add(arm);g.scale.setScalar(sf);g.position.set(-7*sf,14*sf,0);g.rotation.y=.5;o.add(g);o.userData.parts.crane=g;const cb=mesh(CG[0],MAT.veh);cb.scale.setScalar(sf);o.add(cb);}
  if(c.extra==='dish'){const EG=ewGeo(afam(fac),apaint(fac),e.kind==='cbr'?'cbr':'ew'),g=new THREE.Group(),sf=(c.size||51)/35;const lf=c.m==='m_ural'?4.6:0,sh=mesh(EG[0],MAT.veh);sh.scale.setScalar(sf);sh.position.y=lf*sf;g.add(mesh(EG[1],MAT.veh));g.scale.setScalar(sf);g.position.set(-6*sf,(20+lf)*sf,0);o.add(sh);o.add(g);o.userData.parts.crane=g;}
  if(c.extra==='carrier'){if(yaw.children[0])yaw.children[0].visible=false;const CG=carrierGeo(navyPaint(fac,'ship'),fac),gm=mesh(CG,MAT.nav);gm.scale.setScalar((c.size||210)/180);gm.castShadow=true;o.add(gm);o.userData.parts.hull=gm;}
  if(c.extra==='mg'){const GM=addonGeo('x_mg',()=>{const B=Bld();B.box(3,3,3,-4,11,0,'#2c2e29');B.box(12,1.2,1.2,2,12,0,'#1e1f1b');B.box(1,6,8,-8,13,0,'#3a3a34');return B.geo();});const gm=mesh(GM,MAT.veh);gm.scale.setScalar((c.size||41)/28);o.add(gm);}
  if(c.extra==='mortar'){const GM=addonGeo('x_mortar',()=>{const B=Bld();B.cyl(.9,1.1,8,8,4,3,6,'#2c2e29',0,0,.6);B.box(4,.6,4,6,0,6,'#3a3a34');return B.geo();});o.add(mesh(GM,MAT.veh));}
  if(c.extra==='gun'){const GM=addonGeo('x_gun',()=>{const B=Bld();B.cyl(1.1,1.4,30,10,15,0,0,'#3b3e36',0,0,Math.PI/2);B.cyl(1.7,1.7,3,10,29,0,0,'#2c2e29',0,0,Math.PI/2);B.box(7,4,6,1,0,0,'#4a4d44');return B.geo();});const m=mesh(GM,MAT.veh),sf=(c.size||58)/38;m.scale.setScalar(sf);m.position.set(4*sf,11.5*sf,0);m.rotation.z=.12;o.add(m);}
  if(o.userData.chD){const [dx,dy]=o.userData.chD;for(let i=chN;i<o.children.length;i++){o.children[i].position.x+=dx;o.children[i].position.y+=dy;}delete o.userData.chD;}
  if(c.extra==='bm'||c.extra==='samtruck'){const sf=(c.size||(c.extra==='bm'?58:52))/36,j=outriggersGroup(sf,4.6,[-15.5,-1.5],3.0,apaint(fac));o.add(j);o.userData.parts.jacks=j;}
  if(c.extra==='mlrs'){const sf=(c.size||51)/36,j=outriggersGroup(sf,4.2,[-14.0],2.8,apaint(fac));o.add(j);o.userData.parts.jacks=j;}
  if(e.kind==='tank'&&c.m!=='technical'&&!/^m_/.test(c.m)){const TB=tankBox(c.m,yaw);if(TB){const {L,W,H,rear,ax,fwd,y0}=TB;
    const P=(u,v)=>ax==='x'?[u,v]:[v,u];
    const ru=rear+fwd*L*.07;
    const txG=addonGeo('tank_x|'+c.m+'|'+(c.size||0),()=>{const B=Bld();
      const add=(f,u,h,v)=>{const [x,z]=P(u,v);f(x,h+y0,z);};
      const bx=(w,hh,d,u,h,v,col)=>add((x,y,z)=>{const [ww,dd]=ax==='x'?[w,d]:[d,w];B.box(ww,hh,dd,x,y,z,col);},u,h,v);
      const cy=(r1,r2,len,seg,u,h,v,col)=>add((x,y,z)=>B.cyl(r1,r2,len,seg,x,y,z,col),u,h,v);
      cy(.08,.13,H*.9,4,ru+fwd*L*.06,H*.95+H*.45,W*.3,'#2a2b27');cy(.08,.13,H*.75,4,ru+fwd*L*.1,H*.9+H*.37,-W*.28,'#2a2b27');
      for(const v of [-1,1])bx(L*.2,H*.12,W*.08,rear+fwd*L*.35,H*.5,v*W*.47,'#4d4a3c');
      return B.geo();});
    yaw.add(mesh(txG,MAT.veh));
    // national pennant on the rear antenna (shared material per team, own geometry for wave animation)
    {const [x,z]=P(ru+fwd*L*.06,W*.3);const TT=G.teams[e.team],pk=(TT.fac||'')+'|'+TT.color+'|'+(TT.emb||'');
     const pm=PENN_M.get(pk)||(()=>{const m=new THREE.MeshStandardMaterial({map:texCrisp(idFlagTex(TT)),side:THREE.DoubleSide,roughness:.92,metalness:0});PENN_M.set(pk,m);return m;})();
     const fl=new THREE.Mesh(new THREE.PlaneGeometry(H*.75,H*.45,6,1),pm);fl.userData.noRig=1;
     fl.geometry.translate(-H*.375,0,0);fl.position.set(x,y0+H*.95+H*.82,z);fl.rotation.y=ax==='x'?(fwd>0?0:Math.PI):(fwd>0?-Math.PI/2:Math.PI/2);yaw.add(fl);o.userData.parts.pennant=fl;fl.userData.base=Float32Array.from(fl.geometry.attributes.position.array);}}}
  if(e.kind==='tank'&&c.m!=='technical'&&!(e.s&&/Technical/.test(e.s.name||''))){const sf=(c.size||57)/46;
    o.userData.parts.mods=[1,2,3].map(k=>{const m=mesh(tankModGeo(k,apaint(fac),fac),MAT.veh);m.userData.noRig=1;m.visible=(e.mod|0)===k;m.scale.setScalar(sf);o.add(m);return m;});}
  if(e.kind==='ammot'){const GM=addonGeo('x_ammot',()=>{const B=Bld(),G='#59603f',Gd='#464c31',Y='#c9b04a',Br='#a98b3e',Sh='#6b6f58';
    /* art-west: stacked olive ammunition crates with lids, handles and yellow stencil bands, a rack of artillery shells and a tarp roll */
    B.box(15,.8,14,-6,17.6,0,'#5a4630');
    for(const [x,z] of [[-11,-3.6],[-3,-3.6],[-11,3.6],[-3,3.6]]){B.box(7.2,3.4,6.4,x,19.7,z,G);B.box(7.4,.5,6.6,x,21.5,z,Gd);B.box(.6,.6,3,x,22,z,'#2a2b25');B.box(7.3,.35,.9,x,20.1,z,Y);}
    for(const [x,z] of [[-10,0],[-4,0]]){B.box(7.2,3.4,6.4,x,23.2,z,G);B.box(7.4,.5,6.4,x,25,z,Gd);B.box(.6,.6,3,x,25.5,z,'#2a2b25');B.box(7.3,.35,.9,x,23.6,z,Y);}
    for(let i=0;i<4;i++)for(let k=0;k<2;k++){const z=-5.2+i*3.5,y=20.4+k*1.8;B.cyl(.95,.95,7,8,3.4,y,z,Sh,0,0,Math.PI/2);B.cyl(.4,.95,1.4,8,7.6,y,z,Br,0,0,-Math.PI/2);B.cyl(.98,.98,.5,8,4.6,y,z,Y,0,0,Math.PI/2);}
    B.box(15,.7,.7,-6,22.4,-6.9,'#2a2b25');return B.geo();});const cw=new THREE.Group(),cg=mesh(GM);cw.scale.setScalar((c.size||50)/36);cw.add(cg);o.add(cw);o.userData.parts.cargo=cg;}
  if(e.kind==='harv'){const cw=new THREE.Group(),cg=mesh(harvCargoGeo());cw.scale.setScalar((c.size||50)/36);cw.add(cg);o.add(cw);o.userData.parts.cargo=cg;}
  try{eastKit(e,c,o,yaw,TF);}catch(err){console.warn('eastKit',err);}
  if(e.kind==='apc'&&!(e.s&&/Technical/.test(e.s.name||''))){
    if(yaw.children[0])yaw.children[0].visible=false;
    const st=apcStyle(fac),col=apaint(fac),sf=(c.size||46)/36;
    const hm=mesh(apcHullGeo(st,col,fac),MAT.veh);hm.scale.setScalar(sf);hm.castShadow=true;hm.receiveShadow=true;o.add(hm);o.userData.parts.hull=hm;
    const tp=apcTurPos(st),sp=new THREE.Group(),tm=mesh(apcTurretGeo(st,col),MAT.veh);tm.castShadow=true;tm.userData.noRig=1;sp.add(tm);sp.scale.setScalar(sf);sp.position.set(tp[0]*sf,tp[1]*sf,0);sp.userData.noRig=1;o.add(sp);o.userData.parts.turret=sp;}
  if(!(c.extra&&c.extra.slice(0,5)==='east_')&&((e.kind==='lander'||e.kind==='minel'||e.kind==='sweep')||(e.kind==='boat'&&c.m==='boat'))){
    const st=navStyle(e.kind,fac,e.s&&e.s.name),nv=navHullGeo(e.kind,st,navyPaint(fac,e.kind==='boat'?'boat':'ship'),fac);
    if(nv&&nv[0]){
      if(yaw.children[0])yaw.children[0].visible=false;
      const ref=e.kind==='lander'?54:e.kind==='minel'?60:e.kind==='sweep'?54:46,sf=(c.size||ref)/ref;
      const hm=mesh(nv[0],MAT.nav);hm.scale.setScalar(sf);hm.castShadow=true;hm.receiveShadow=true;o.add(hm);o.userData.parts.hull=hm;
      if(nv[1]){const tp=navTurPos(e.kind,st),sp=new THREE.Group(),tm=mesh(nv[1],MAT.nav);tm.userData.noRig=1;sp.add(tm);sp.scale.setScalar(sf);sp.position.set(tp[0]*sf,tp[1]*sf,0);sp.userData.noRig=1;o.add(sp);o.userData.parts.turret=sp;}
      if(nv[2]){const rp=navRampPos(st),rm=new THREE.Group(),r=mesh(nv[2],MAT.nav);r.userData.noRig=1;rm.add(r);rm.scale.setScalar(sf);rm.position.set(rp[0]*sf,rp[1]*sf,0);rm.userData.noRig=1;o.add(rm);o.userData.parts.ramp=rm;}}}
  if(e.kind==='lander'&&!o.userData.parts.ramp){o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(yaw),bx=isFinite(bb.max.x)?bb.max.x-4.0:28.5,by=isFinite(bb.min.y)?Math.max(4.4,bb.min.y+4.8):4.8,rw=Math.max(10,Math.min(18,isFinite(bb.max.z)?(bb.max.z-bb.min.z)*.52:13));
    const rg=landerRampGeo(Math.round(rw)),rm=new THREE.Group(),m=mesh(rg,MAT.nav);m.userData.noRig=1;rm.add(m);rm.position.set(bx,by,0);rm.userData.noRig=1;o.add(rm);o.userData.parts.ramp=rm;}
  try{factionKit(e,c,o,yaw,yaw.children[0],TF);}catch(err){console.warn('factionKit',err);}
  if(e.kind==='bmt'){const sf=(c.size||58)/36,by=(11.2+(c.m==='m_ural'?4.6:0))*sf;padLightsGroup(o,o.userData.parts,[[-15.8*sf,by,-4.3*sf],[-15.8*sf,by,4.3*sf]],.85);}
  else if(e.kind==='krb'){const sf=(c.size||56)/36,by=(9.2+(c.m==='m_ural'?4.6:0))*sf;padLightsGroup(o,o.userData.parts,[[-16.8*sf,by,-5.5*sf],[-16.8*sf,by,5.5*sf]],.85);}
  if(!o.userData.walker&&!o.userData.mixers){const up=o.userData.parts;freezeStatic(o,[up.body,up.turret,up.rail,up.ramp,up.rotor,up.rotor2,up.blades,up.blades2,up.tailR,up.tailR0,up.radar,up.cargo,up.crane,up.pennant,up.eye,up.ashadow,up.dshadow,e.kind==='apc'?up.hull:null].filter(Boolean),[up.jacks,up.glow].filter(Boolean));}
  rigbAdopt(o);SCN.add(o);return o;}
// polishlooks: rocket truck launcher = an open BM-21/Fajr-style tube pack (4 x 10 tubes with dark muzzles, side plates,
// straps, cradle and elevating ram) on a turntable, instead of a closed grey slab. Built once and shared by every rocket truck.
let MLRSG=null;
function mlrsGeo(){if(MLRSG)return MLRSG;const A=Bld(),B=Bld(),OL='#525846',OD='#434838',D='#24261f',MZ='#0c0c0b';
  A.cyl(4.2,4.6,1.2,16,0,.2,0,'#3c4036');A.box(9,1.1,9,0,-.6,0,'#41463a');A.box(2.4,2.6,2.2,3.4,1.6,0,OD);A.cyl(.45,.45,4.4,6,1.6,2.4,-2.6,D,0,0,-.9);A.cyl(.45,.45,4.4,6,1.6,2.4,2.6,D,0,0,-.9);
  A.box(1.6,1.2,3.4,-3.2,1,3.6,OD);A.box(.3,2.2,.3,-3.6,2.2,4.9,D);
  const R=.6,S=1.28,NR=4,NC=10,L=15.5,w=(NC-1)*S,hh=(NR-1)*S;
  for(let i=0;i<NR;i++)for(let j=0;j<NC;j++){const y=1.1+i*S,z=-w/2+j*S;B.cyl(R,R,L,8,0,y,z,(i+j)%3?OL:'#5a604d',0,0,Math.PI/2);B.cyl(R*.72,R*.72,.3,8,L/2+.02,y,z,MZ,0,0,Math.PI/2);B.cyl(R*1.08,R*1.08,.5,8,L/2-.4,y,z,OD,0,0,Math.PI/2);}
  for(const x of [-L*.36,0,L*.32]){B.box(.7,hh+2*R+.5,.3,x,1.1+hh/2,-w/2-R-.2,OD);B.box(.7,hh+2*R+.5,.3,x,1.1+hh/2,w/2+R+.2,OD);B.box(.7,.3,w+2*R+.6,x,1.1+hh+R+.2,0,OD);}
  B.box(L*.92,.35,w+2*R+.9,-.2,.25,0,'#3d4134');B.box(L*.92,1.1,.35,-.2,.8,-w/2-R-.45,OD);B.box(L*.92,1.1,.35,-.2,.8,w/2+R+.45,OD);
  B.box(1.2,1.2,w*.5,-L/2+.6,-.4,0,D);B.cyl(.35,.35,.8,6,-L/2-.1,1.1+hh*.5,-w/2+.8,D,0,0,Math.PI/2);
  return MLRSG=[A.geo(),B.geo()];}
// PACK looks7: distinct add-ons on the nation's truck, one look per family (West / East / Shia technical-style / Regional): anti-air turret, rocket-tube rack,
// EW mast and antennas, anti-tank launcher. Every set is merged per material (vertex colours on the shared standard material), built once per family and
// paint and shared by all vehicles, so the draw calls stay what they were (AA 1, rack 2, EW 2, ATGM 1) and no new shader program is needed.
const AFAM={US:'W',GB:'W',FR:'W',DE:'W',IL:'W',UA:'W',RU:'E',CN:'E',KP:'E',IR:'S',RS:'S',DW:'S',RV:'S',OB:'S',IN:'R',JP:'R',KR:'R',PK:'R',SA:'R',AE:'R',TR:'R',EG:'R'};
function afam(f){return AFAM[f]||'W';}
function apaint(f){const rk=RMAP.harv&&RMAP.harv[f],t=rk&&RMOD[rk]&&RMOD[rk].tint;return t||'#5a5f4a';}
function ashade(h,f){const n=parseInt(h.slice(1),16),r=Math.min(255,Math.round((n>>16&255)*f)),g=Math.min(255,Math.round((n>>8&255)*f)),b=Math.min(255,Math.round((n&255)*f));return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);}
const ADDG=new Map();
function addonGeo(key,fn){let g=ADDG.get(key);if(!g){g=fn();ADDG.set(key,g);if(typeof gcKeep==='function')for(const x of (Array.isArray(g)?g:[g]))gcKeep(x);}return g;}   /* shared by every unit that carries it: never freed by the GPU clean-up */

/* art-west: realistic heavy armored high-drive combat dozer (CAT D9R/D7R style), built once per paint and shared by every unit (+x = forward) */
function dozerGeo(col){return addonGeo('dozer'+col,()=>{const B=Bld(),P=col,Pd=ashade(col,.7),D='#2b2b27',Dk='#1c1c1a',Gl='#1c2b33',Ste='#4d524b',Ed='#8a9096',Cr='#bfc8ce',Am='#f09c24',Lt='#f2e6b0';
  const cylSpan=(r,seg,x1,y1,z1,x2,y2,z2,c)=>{const dx=x2-x1,dy=y2-y1,dz=z2-z1,L=Math.hypot(dx,dy,dz);if(L<1e-4)return;const uy=Math.max(-1,Math.min(1,dy/L)),rz=-Math.acos(uy),ry=Math.atan2(-dz,dx);B.cyl(r,r,L,seg,(x1+x2)/2,(y1+y2)/2,(z1+z2)/2,c,0,ry,rz);};
  // High-drive triangular crawler tracks (z = +-7.2)
  for(const z of [-7.2,7.2]){
    B.box(22,2.2,3.8,-.8,3.6,z,D);B.box(8.5,2.0,3.2,-4.5,5.8,z,D,0,0,-.52);B.box(4.2,1.5,2.4,9.2,3.6,z,Ste);
    // elevated planetary drive sprocket (x=-6.5, y=8.2, r=3.3) with bolted hub + gear teeth ring
    B.cyl(3.3,3.3,4.4,14,-6.5,8.2,z,Dk,Math.PI/2);B.cyl(1.85,2.0,5.0,10,-6.5,8.2,z,Ste,Math.PI/2);B.cyl(1.0,1.0,5.3,8,-6.5,8.2,z,P,Math.PI/2);
    for(let i=0;i<10;i++){const a=i*Math.PI/5;B.box(.6,.6,4.6,-6.5+Math.cos(a)*3.25,8.2+Math.sin(a)*3.25,z,Ste,0,0,a);}
    // front & rear idlers (y=3.4)
    for(const ix of [-12.6,11.2]){B.cyl(2.1,2.1,4.3,12,ix,3.4,z,Dk,Math.PI/2);B.cyl(1.0,1.0,4.7,8,ix,3.4,z,Ste,Math.PI/2);}
    // 6 lower road wheels + 2 carrier rollers
    for(let i=0;i<6;i++){const rx=-9.6+i*3.5;B.cyl(1.25,1.25,4.5,8,rx,2.6,z,Ste,Math.PI/2);B.cyl(.6,.6,4.8,6,rx,2.6,z,Dk,Math.PI/2);}
    B.cyl(.95,.95,4.3,8,-1.2,7.1,z,Ste,Math.PI/2);B.cyl(.95,.95,4.3,8,5.4,5.6,z,Ste,Math.PI/2);
    // lower flat run + angled front/rear diagonal upper track runs + segmented grouser pads
    B.box(24.0,.55,4.6,-.7,1.5,z,Dk);for(let i=0;i<13;i++)B.box(1.15,.45,4.95,-12.1+i*1.9,1.25,z,D);
    B.box(10.0,.55,4.6,-10.1,8.05,z,Dk,0,0,.73);for(let i=0;i<5;i++){const f=i/4;B.box(1.1,.45,4.95,-13.0+f*6.2,5.3+f*5.5,z,D,0,0,.73);}
    B.box(19.8,.55,4.6,2.85,8.1,z,Dk,0,0,-.33);for(let i=0;i<10;i++){const f=i/9;B.box(1.1,.45,4.95,-5.8+f*17.2,11.0-f*5.8,z,D,0,0,-.33);}
    B.box(.6,2.2,4.8,-14.3,3.5,z,D);B.box(.6,2.2,4.8,13.0,3.5,z,D);
    // armored track fenders & side step plates
    B.box(11,.7,5.2,-5.8,12.1,z,Pd);B.box(5.5,.6,5.0,8.5,6.9,z,Pd,0,0,-.33);B.box(5.5,.45,2.2,-2.5,9.2,z+(z>0?2.6:-2.6),Ste);
  }
  // Tapered armored engine hood & nose gantry
  B.box(22,4.8,10.2,-1.0,7.6,0,Pd);B.box(21,1.0,9.6,-.5,4.9,0,D);B.box(8.5,4.0,11.2,-6.5,9.2,0,P);
  B.box(12.2,4.8,9.4,6.4,11.2,0,P);B.box(12.0,2.2,8.2,6.2,13.9,0,P,0,0,-.10);B.box(11.4,.65,7.4,6.0,15.05,0,Pd,0,0,-.10);
  B.box(3.4,6.4,9.6,12.2,10.8,0,Pd);B.box(3.0,1.4,8.8,12.0,14.1,0,P,0,0,-.25);
  B.box(.6,4.6,7.0,13.7,10.7,0,Dk);for(let i=0;i<5;i++)B.box(.5,.35,7.6,14.1,8.9+i*.95,0,Ste);
  for(const z of [-3.5,3.5])B.box(.7,4.8,.5,14.0,10.8,z,Ste);
  for(const z of [-4.85,4.85])for(let i=0;i<5;i++)B.box(.9,2.2,.3,2.5+i*1.8,12.0,z,Dk);
  B.cyl(1.1,1.1,2.2,10,6.2,15.8,2.5,Dk);B.cyl(1.3,1.3,.4,10,6.2,17.0,2.5,Ste);
  B.cyl(.65,.75,5.4,10,7.8,16.6,-2.5,D);B.cyl(.95,.95,3.0,10,7.8,15.8,-2.5,Ste);B.cyl(.5,.5,1.8,8,7.8,19.6,-2.5,Dk);B.box(1.1,.35,.9,7.4,20.5,-2.5,Dk,0,0,.35);
  for(const z of [-4.1,4.1]){B.box(1.2,1.1,1.4,12.8,13.6,z,D);B.box(.3,.7,1.0,13.4,13.6,z,Lt);}
  // Armored ROPS/FOPS cab
  B.box(10.0,3.6,9.6,-6.2,12.6,0,P);B.box(1.2,5.4,9.2,-1.6,16.4,0,P,0,0,.22);B.box(1.2,5.8,9.2,-10.8,16.4,0,P);
  for(const z of [-4.4,4.4])B.box(8.6,5.4,.9,-6.2,16.4,z,P);
  for(const z of [-2.2,2.2]){B.box(.4,3.4,3.6,-1.0,16.6,z,Gl,0,0,.22);B.box(.35,3.0,3.2,-11.3,16.6,z,Gl);}
  for(const z of [-4.75,4.75])for(const x of [-4.0,-8.0])B.box(2.8,3.2,.35,x,16.6,z,Gl);
  for(const z of [-4.6,4.6]){B.box(.7,5.8,.7,-1.4,16.5,z,Pd,0,0,.22);B.box(.7,5.8,.7,-6.0,16.5,z,Pd);B.box(.8,5.8,.8,-10.7,16.5,z,Pd);}
  for(const z of [-5.0,5.0])for(let i=0;i<3;i++)B.box(7.2,.28,.25,-6.0,15.6+i*.95,z,Ste);
  B.box(11.8,1.0,10.8,-6.1,19.8,0,Pd);for(const x of [-10.2,-6.1,-2.0])B.box(.9,.55,11.1,x,20.4,0,Ste);
  B.box(3.4,1.3,4.4,-7.8,20.9,1.6,Ste);B.box(3.5,.8,3.2,-7.8,21.0,1.6,Dk);
  B.cyl(.55,.65,1.0,8,-3.2,20.9,-2.8,Am);B.cyl(.7,.7,.3,8,-3.2,20.4,-2.8,Dk);
  for(const z of [-3.2,3.2]){B.box(.8,.8,1.1,-11.6,19.6,z,D);B.box(.25,.55,.8,-12.0,19.6,z,Lt);}
  for(const z of [-5.3,5.3]){B.box(.4,4.6,.3,-3.4,12.2,z,Ste);B.box(.4,4.6,.3,-5.8,12.2,z,Ste);for(let i=0;i<3;i++)B.box(2.4,.28,.4,-4.6,10.4+i*1.3,z,Ste);B.box(.3,4.5,.3,-2.6,15.6,z,Ste);}
  // Curved 5-segment concave C-shaped moldboard blade (width 24, x=19..22.5) + push arms + lift/tilt cylinders
  B.box(1.5,2.2,23.6,21.4,2.7,0,P,0,0,.42);B.box(1.6,2.3,23.6,20.3,4.5,0,P,0,0,.22);B.box(1.6,2.3,23.6,19.7,6.4,0,P);
  B.box(1.6,2.3,23.6,20.1,8.3,0,P,0,0,-.22);B.box(1.5,2.1,23.6,21.0,10.0,0,Pd,0,0,-.45);
  B.box(1.2,1.3,24.0,22.2,1.85,0,Ed,0,0,.48);
  for(const z of [-11.8,11.8]){B.box(3.4,9.2,.9,21.0,6.0,z,Pd,0,z>0?-.18:.18,0);B.box(2.2,1.8,1.1,22.1,2.2,z,Ed);}
  B.box(.8,.7,22.8,20.8,12.8,0,Pd);B.box(.6,.5,22.8,20.9,11.8,0,Pd);for(let i=-3;i<=3;i++)B.box(.7,2.2,.55,20.8,11.8,i*3.4,Ste);
  for(const z of [-8.8,-4.4,0,4.4,8.8])B.box(1.8,7.6,.7,18.8,6.2,z,Pd);
  for(const sg of [-1,1]){B.cyl(1.4,1.4,1.8,10,2.2,4.6,sg*9.6,Dk,Math.PI/2);B.box(17.2,1.6,1.5,10.5,4.2,sg*10.0,Ste,0,sg*-.04,-.05);
    B.box(6.2,1.0,1.0,16.0,6.4,sg*9.6,Ste,0,0,.58);B.box(1.8,2.4,1.9,18.8,4.0,sg*10.2,Dk);
    B.box(2.0,2.0,1.8,13.2,12.6,sg*3.8,Pd);cylSpan(.85,10,13.2,12.5,sg*3.8,16.5,9.3,sg*4.3,D);cylSpan(.48,8,16.3,9.5,sg*4.25,19.6,6.2,sg*4.8,Cr);}
  cylSpan(.65,8,13.5,5.4,9.4,16.2,6.9,9.6,D);cylSpan(.38,8,16.0,6.8,9.6,18.8,8.4,9.8,Cr);
  // Rear 3-shank hydraulic ripper
  B.box(3.4,5.8,9.2,-12.6,7.6,0,D);B.box(2.4,2.2,11.4,-15.4,8.2,0,Pd);
  for(const z of [-2.8,2.8]){cylSpan(.65,8,-12.2,10.6,z,-14.3,9.5,z,D);cylSpan(.38,8,-14.1,9.6,z,-16.2,8.4,z,Cr);}
  for(const z of [-3.8,0,3.8]){B.box(2.0,2.6,1.4,-16.6,8.2,z,Dk);B.box(1.4,3.6,.85,-17.3,6.0,z,Ste,0,0,-.22);B.box(1.3,3.0,.8,-17.4,3.6,z,Ste,0,0,.28);B.box(1.5,1.2,.9,-16.6,2.2,z,Dk,0,0,.45);B.cone(.55,1.2,6,-15.8,1.85,z,Ed,0,0,-1.1);}
  return B.geo();});}
/* Distinct support-vehicle chassis (ORCH 2026-12 "8 types on the same 6x6 truck"): code-built, one merged mesh per type+paint, same
   36-unit frame as the truck toppers (+x forward, ground y=0, length 36 -> scaled to c.size). trk = tracked SPAAG/IFV hull (deck 9.4),
   mtlb = low tracked carrier with a forward cab (deck 7.4; also rocket artillery), apc = 8x8 boat-hull BTR/Boxer type (deck 10.3),
   tel = cab-forward 8x8 TEL (deck 6.9), trl = 4x4 prime mover + radar trailer (deck 5.1). */
const CHASK={aa:['trk',7,-1.0],apc:['apc',0,0],arty:['mtlb',-1,-1.4],cbr:['trl',-4,-1.4],ew:['apc',-1,1.5],idome:['tel',0,-3.0],bmt:['tel',1,-1.0]};
function chassisGeo(t,col){return addonGeo('ch'+t+col,()=>{const B=Bld(),P=col,Pd=ashade(col,.72),Lt=ashade(col,1.18),D='#262722',Dk='#18191a',Ste='#4b4f48',Gl='#1c2a30';
  if(t==='trk'||t==='mtlb'){const lo=t==='mtlb',hy=lo?-2:0;
    for(const z of [-6.3,6.3]){B.box(33,3.6,3.4,0,2.4,z,D);B.box(31,.7,3.6,0,4.5+hy*.3,z,Dk);
      for(let i=0;i<6;i++)B.cyl(1.55,1.55,3.6,10,-13.2+i*5.28,2.1,z,Ste,Math.PI/2);
      B.cyl(1.8,1.8,3.5,10,15.6,3.3,z,Dk,Math.PI/2);B.cyl(1.6,1.6,3.5,10,-15.8,3.2,z,Dk,Math.PI/2);
      if(!lo)B.box(30,2.4,.45,.5,4.7,z+(z>0?1.95:-1.95),Pd);}
    B.box(31,4.2+hy,9.4,0,6.4+hy/2,0,P);B.box(29.5,1.0,13.4,-.6,8.9+hy,0,P);
    B.box(7.5,1.0,13.2,15.6,7.2+hy,0,Pd,0,0,-.52);B.box(.8,4.4+hy,12.6,-15.6,6.6+hy/2,0,Pd);
    B.box(5,.4,8,-11.5,9.55+hy,0,Dk);for(let i=0;i<4;i++)B.box(.35,.25,7.6,-13.5+i*1.3,9.8+hy,0,Ste);
    for(const z of [-5.2,5.2]){B.box(.9,.8,1.1,16.9,8.7+hy,z,Lt);B.box(9,.9,1.2,-2,9.85+hy,z*1.18,Pd);}
    if(lo){B.box(8.5,2.8,11.6,10.5,8.8+hy,0,P);B.box(2.6,1.6,11,14.6,8.5+hy,0,P,0,0,-.6);for(const z of [-3,3])B.box(.3,1.1,2.6,14.9,8.7+hy,z,Gl,0,0,-.6);B.cyl(1.1,1.1,.6,8,9,10.5+hy,-3,Pd);}
    else{B.box(2.8,.7,2.8,10.5,9.75,-3.4,Pd);B.box(1.6,.5,1.2,12.2,9.7,-3.4,Gl);}
    return B.geo();}
  if(t==='apc'){
    for(const z of [-5.7,5.7])for(const x of [-11.5,-4.8,4.8,11.5]){B.cyl(2.5,2.5,2.2,12,x,2.5,z,Dk,Math.PI/2);B.cyl(1.05,1.05,2.4,8,x,2.5,z,Ste,Math.PI/2);}
    B.box(29,3.4,9.2,-.5,5.0,0,P);B.box(27,3.2,11.8,-1.5,8.5,0,P);B.box(26,.6,10.6,-1.5,10.3,0,Pd);
    B.box(8,1,11.2,14.8,9.2,0,P,0,0,-.42);B.box(7.5,1,9.2,15.4,5.4,0,Pd,0,0,.62);B.box(.8,5.6,11.4,-15.2,7.6,0,Pd,0,0,.12);
    for(const z of [-6.05,6.05]){B.box(22,.5,.6,-1.5,7.0,z,Pd);for(const x of [-8,1])B.box(2.6,2.2,.35,x,8.6,z,Pd);}
    B.box(2.4,.7,2.2,10.8,10.6,-3.2,Pd);B.box(1.2,.45,1.8,12.0,10.6,-3.2,Gl);for(const z of [-4.6,4.6])B.box(.7,.7,1.0,16.6,8.4,z,Lt);
    B.box(1.8,1.6,1.8,-12,11.2,4,Dk);B.cyl(.12,.12,7,4,-13,14.2,-4.6,Dk);
    return B.geo();}
  // trl: radar trailer - small 4x4 prime mover (+x) towing a 2-axle flatbed with outriggers (deck 5.6); the dish rides the trailer
  if(t==='trl'){
    for(const z of [-4.6,4.6]){for(const x of [12.6,6.0])B.cyl(2.1,2.1,1.8,12,x,2.1,z,Dk,Math.PI/2);for(const x of [-14.0,-8.6])B.cyl(1.8,1.8,1.6,12,x,1.8,z,Dk,Math.PI/2);}
    B.box(13,2.6,8.4,9.4,4.4,0,P);B.box(5.6,4.4,8.6,13.6,7.8,0,P);B.box(.3,2.0,7.6,16.45,8.6,0,Gl);B.box(5.4,.4,8.8,13.6,10.1,0,Pd);B.box(6,2.4,8.6,7.4,6.9,0,Pd);
    B.box(1.2,.8,1.0,16.5,5.0,-3.2,Lt);B.box(1.2,.8,1.0,16.5,5.0,3.2,Lt);
    B.box(6.0,.6,.8,1.6,3.0,0,D);B.box(20,1.0,9.6,-10.6,4.6,0,P);for(const z of [-4.9,4.9])B.box(19,1.2,.4,-10.6,5.6,z,Pd);
    for(const s of [-1,1])for(const x of [-18.6,-3.4]){B.box(.6,.5,3.6,x,3.6,s*6.4,Ste);B.box(1.2,.4,1.2,x,1.4,s*8.0,D);B.box(.4,2.4,.4,x,2.6,s*8.0,Ste);}
    B.box(4,2.2,3.2,-4.4,6.9,3.4,Pd);B.cyl(.12,.12,1.6,4,-4.4,8.8,3.4,Dk);
    return B.geo();}
  // tel: MAZ-543 style cab-forward 8x8 (two split cabs either side of the payload nose, long flat deck, erector base at the rear)
  for(const z of [-5.5,5.5])for(const x of [-13.5,-7.2,4.4,10.6]){B.cyl(2.6,2.6,2.0,12,x,2.6,z,Dk,Math.PI/2);B.cyl(1.1,1.1,2.2,8,x,2.6,z,Ste,Math.PI/2);}
  B.box(34,1.8,6.4,0,4.6,0,D);B.box(27,1.0,11.4,-3.6,6.4,0,P);for(const z of [-5.8,5.8])B.box(26,1.8,.5,-3.6,5.2,z,Pd);
  for(const z of [-3.9,3.9]){B.box(6,5.4,3.6,14.4,8.2,z,P);B.box(6.3,.5,3.9,14.4,11.1,z,Pd);B.box(.3,2.0,3.0,17.45,9.4,z,Gl);B.box(4.2,1.8,.3,14.6,9.4,z*1.47,Gl);B.box(1.6,1.2,3.6,17.6,6.2,z,Pd);B.box(.6,.6,.8,17.5,7.6,z,Lt);}
  B.box(3,3.6,8.6,-15.6,8.6,0,Dk);for(const z of [-2.6,2.6])B.cyl(.55,.55,9,6,-11.5,9.0,z,Ste,0,0,1.25);B.box(4,2.4,3,-6,8.1,4.6,Pd);B.box(4,2.4,3,-6,8.1,-4.6,Pd);
  return B.geo();});}
// a tube of length L from (x0,y0) at elevation a (rad) along +x, with a dark muzzle
function atube(B,x0,y0,z,L,r,a,col,mz){const ca=Math.cos(a),sa=Math.sin(a);B.cyl(r,r,L,8,x0+L/2*ca,y0+L/2*sa,z,col,0,0,a-Math.PI/2);if(mz)B.cyl(r*.72,r*.72,.35,8,x0+(L+.05)*ca,y0+(L+.05)*sa,z,mz,0,0,a-Math.PI/2);}
const AK='#24261f',AM='#0c0c0b';
// hydraulic outriggers helper (Phase 4): builds 2 or 4 hinged legs ({g, side, h} in userData.legs, noRig=1), tucked upward (rotation.x = side * 1.12) when mobile
function outriggersGroup(sf,spreadZ,spanX,heightY,col){const grp=new THREE.Group();grp.userData.legs=[];grp.userData.noRig=1;
  const xs=Array.isArray(spanX)?spanX:[spanX],armZ=3.8,h=heightY;
  for(const sg of [-1,1]){const side=-sg,lgGeo=addonGeo('outrig_'+sg+'_'+Math.round(h*10)+'_'+col,()=>{const B=Bld(),P=col||'#5a5f4a',Dk=ashade(P,.52);
      B.box(1.6,1.3,1.3,0,0,0,Dk);B.box(1.1,.9,armZ,0,0,sg*armZ*.5,P);
      B.cyl(.55,.55,h*.65,8,0,-h*.32,sg*armZ,Dk);B.cyl(.32,.32,h*.48,8,0,-h*.72,sg*armZ,'#b8c0c4');
      B.box(2.5,.52,2.5,0,-h+.26,sg*armZ,'#242621');return B.geo();});
    for(const px of xs){const lg=new THREE.Group(),m=mesh(lgGeo,typeof MAT!=='undefined'&&MAT.veh||MAT.std);m.userData.noRig=1;lg.add(m);lg.position.set(px*sf,heightY*sf,sg*spreadZ*sf);lg.scale.setScalar(sf);lg.rotation.x=side*1.12;lg.userData.noRig=1;grp.add(lg);grp.userData.legs.push({g:lg,side,h:heightY*sf});}}
  return grp;}
function landerRampGeo(rw){return addonGeo('lander_ramp_'+rw,()=>{const B=Bld(),HD='#3b4146',DK='#4c5256',Ds='#2a2e31';
  B.box(1.1,9.6,rw,0,4.8,0,HD);for(let i=0;i<5;i++)B.box(.48,.55,rw*.9,.6,1.3+i*1.85,0,Ds);
  for(const sg of [-1,1])B.box(1.6,10.0,.85,0,4.9,sg*(rw*.5-.35),DK);
  for(let i=0;i<6;i++)B.box(1.3,.9,rw/6,0,9.8,-rw/2+(i+.5)*(rw/6),i%2?'#d9a826':'#1d1e1b');return B.geo();});}
// anti-air turret, [turntable base, elevating weapon pod] pivoted at (0,3.6,0) along +x
function aaGeo(fam,col){return addonGeo('aa2_'+fam+col,()=>{const A=Bld(),B=Bld(),P=col,Dk=ashade(col,.55),Lt=ashade(col,1.25);
  if(fam==='E'){// Tunguska / Pantsir type: twin 30 mm guns, missile tubes either side, search radar on a mast
   A.cyl(3.8,4.2,1,14,0,.5,0,Dk);A.box(6.4,3.6,7.2,-.4,2.8,0,P);A.box(2.6,1.6,5.4,-3.6,5.2,0,Dk);
   A.cyl(.35,.35,2.4,6,-4,7.6,0,AK);A.box(.5,2.6,4.6,-4,9.4,0,Lt,0,0,.12);
   for(const s of [-1,1]){atube(B,.8,0,s*3.9,10.5,.36,0,AK,AM);B.box(3,2,1.6,0,-.2,s*3.9,Dk);for(const h of [0,1])atube(B,-3.4,1.9+h*1.1,s*2.2,6.2,.55,0,Lt,AM);}
   return [A.geo(),B.geo()];}
  if(fam==='S'){// ZU-23 type twin barrels on a pedestal behind a gun shield, ammo boxes either side
   A.cyl(1.2,1.5,2.4,8,0,1.2,0,AK);A.cyl(2.6,2.6,.4,12,0,2.5,0,Dk);A.box(3.4,1.2,3.4,0,2.8,0,Dk);
   A.box(2,1.6,1.4,-1.8,3.5,2.4,Dk);A.box(2,1.6,1.4,-1.8,3.5,-2.4,Dk);A.cyl(.7,.7,.4,8,-1.8,4.5,2.4,AK);A.cyl(.7,.7,.4,8,-1.8,4.5,-2.4,AK);
   A.box(1.5,.5,1.5,-2.2,2.4,0,AK);A.box(1.4,.35,1.4,-3.2,3.6,0,AK);A.box(.4,2.2,.4,-3.2,2.5,0,Dk);A.box(.3,.3,2,-.4,4.3,2.3,AK);
   for(const z of [-.95,.95]){atube(B,.4,.1,z,10,.42,0,AK,AM);B.cyl(.62,.62,2.2,8,3.6,.1,z,Lt,0,0,-Math.PI/2);B.cyl(.7,.7,.5,8,.2,.1,z,Dk,Math.PI/2);}
   B.box(.5,3.4,4.8,2.2,1.0,0,P);B.box(.6,.6,5.2,2.2,2.8,0,Dk);for(const z of [-2.2,2.2])B.box(.5,.5,.5,2.0,1.2,z,Lt);
   return [A.geo(),B.geo()];}
  if(fam==='R'){// box-canister missile launcher: four square canisters and a small radar disc
   A.cyl(3.6,4,1,14,0,.5,0,Dk);A.box(5.2,3,5.6,-.6,2.6,0,P);A.cyl(.35,.35,2.2,6,-3.6,5.8,0,AK);A.cyl(2.2,2.2,.4,12,-3.6,7.2,0,Lt,.5,0,0);
   for(const s of [-1,1])for(const h of [0,1]){const y=.8+h*1.9;B.box(8,1.7,1.7,1.6,y,s*3.6,Lt);B.box(.4,1.5,1.5,5.7,y,s*3.6,AM);}
   return [A.geo(),B.geo()];}
  // West, Avenger type: two four-tube missile pods either side of a small turret, a .50 gun on top
  A.cyl(3.6,4,1,14,0,.5,0,Dk);A.box(5.6,3.4,5,-.5,2.7,0,P);A.box(2.6,1.6,2.6,-1.6,5.2,0,Dk);
  atube(A,0,6.4,0,6,.28,.1,AK,AM);A.box(1.6,1,1.6,-.6,6.1,0,Dk);
  for(const s of [-1,1]){B.box(6.6,2.6,2.4,1.2,1.6,s*3.9,Dk);for(const h of [0,1])for(const k of [0,1])atube(B,-1.6,1.0+h*1.1,s*(3.2+k*1.5),7,.55,0,Lt,AM);}
  return [A.geo(),B.geo()];});}
// rocket-tube rack: [turntable base, tube pack]; the pack pivots on its middle, tubes along +x, like mlrsGeo
function rackGeo(fam,col){if(fam==='E')return mlrsGeo();return addonGeo('rk'+fam+col,()=>{const A=Bld(),B=Bld(),P=col,Dk=ashade(col,.6),Lt=ashade(col,1.2);
  A.cyl(4.2,4.6,1.2,16,0,.2,0,'#3c4036');A.box(9,1.1,9,0,-.6,0,'#41463a');A.box(2.4,2.6,2.2,3.4,1.6,0,Dk);A.box(1.6,1.2,3.4,-3.2,1,3.6,Dk);
  if(fam==='W'){// HIMARS / M270 type: one closed launcher pod, six square tube ends
   B.box(14,4.6,6.2,0,2.2,0,P);B.box(14.4,.5,6.6,0,4.7,0,Dk);B.box(.5,4.8,6.4,7.1,2.2,0,Dk);
   for(const r of [0,1])for(const c of [-1,0,1])B.box(.4,1.7,1.7,7.2,1.2+r*2.1,c*1.95,AM);B.box(1.4,1.4,6,-7.2,1.2,0,Dk);return [A.geo(),B.geo()];}
  if(fam==='S'){// Grad / Fajr type truck rack: two rows of six open round tubes on a plain cradle
   const NC=6,S=1.75,L=13.5,w=(NC-1)*S;for(let i=0;i<2;i++)for(let j=0;j<NC;j++){const y=1.3+i*S,z=-w/2+j*S;B.cyl(.78,.78,L,8,0,y,z,(i+j)%2?Lt:P,0,0,Math.PI/2);B.cyl(.6,.6,.35,8,L/2+.02,y,z,AM,0,0,Math.PI/2);}
   for(const x of [-L*.36,L*.3]){B.box(.6,3.9,.3,x,2.2,-w/2-1,Dk);B.box(.6,3.9,.3,x,2.2,w/2+1,Dk);B.box(.6,.3,w+2,x,4.2,0,Dk);}B.box(L*.95,.4,w+2,0,.2,0,Dk);B.box(2,1.2,w+2.4,-L*.5,1.8,0,Dk);B.box(.5,2.8,w+2.2,L*.5+.1,2,0,P,0,0,.1);for(const z of [-w/2,w/2])B.cyl(.2,.2,2.4,5,-L*.5-1,3.4,z,AK);return [A.geo(),B.geo()];}
  // Regional: two side-by-side pods of three by three round tubes in an open frame
  for(const s of [-1,1])for(let i=0;i<3;i++)for(let j=0;j<3;j++){const y=1.2+i*1.4,z=s*3+(j-1)*1.4;B.cyl(.62,.62,12.5,8,0,y,z,(i+j)%2?Lt:P,0,0,Math.PI/2);B.cyl(.46,.46,.35,8,6.3,y,z,AM,0,0,Math.PI/2);}
  for(const s of [-1,1])for(const x of [-4,3.6]){B.box(.5,4.4,.3,x,2.4,s*3-2.2,Dk);B.box(.5,4.4,.3,x,2.4,s*3+2.2,Dk);}B.box(12.6,.4,9,0,.2,0,Dk);return [A.geo(),B.geo()];});}
// EW / counter-battery truck: [static shelter + masts, turning antenna]; the turning part sits at (-6,20,0) like the old dish
function ewGeo(fam,col,kind){return addonGeo('ew'+fam+col+kind,()=>{const B=Bld(),A=Bld(),P=col,Dk=ashade(col,.55),Lt='#b8bcb4';
  if(kind==='cbr'){
    if(fam==='W'){// US/NATO AN/TPQ-53 / Giraffe style: armored cab shelter, rear generator, hydraulic jacks & canted phased-array panel
      B.box(11,5.2,9.8,-6.5,9.1,0,P);B.box(11.4,.5,10.2,-6.5,11.9,0,Dk);B.box(3.6,3.4,8.6,-12.5,8.2,0,Dk);B.box(2.2,2.2,2.2,-6,12.8,0,AK);
      for(const sz of [-5.1,5.1])B.cyl(.38,.45,4.2,6,-11.5,5.5,sz,AK);
      A.box(.85,6.2,9.0,0,0,0,Lt,0,0,-.18);A.box(.55,5.6,8.4,-.72,0,0,Dk,0,0,-.18);A.box(.4,2.0,6.6,-.8,3.6,0,AK);A.cyl(.65,.7,3.4,6,0,-3.6,0,AK);return [B.geo(),A.geo()];}
    if(fam==='E'){// RU/CN/KP Zoopark-1M / Kasta-2E2: heavy angled radar housing, HVAC box, lattice mast & curved slotted surveillance dish
      B.box(12.5,5.6,10.2,-6.2,9.3,0,P);B.box(3.2,1.6,4.2,-10.2,12.8,0,Dk);for(const z of [-1.2,1.2])B.cyl(.26,.28,8,5,-6,15,z,AK);
      A.cyl(.65,.7,3.8,6,0,-2.8,0,AK);A.box(.7,4.2,10.6,0,.4,0,Lt,0,0,-.08);A.box(.5,1.4,9.8,.35,2.7,0,Dk);A.box(.5,3.2,1.6,-.8,.4,-2.4,Dk);A.box(.5,3.2,1.6,-.8,.4,2.4,Dk);return [B.geo(),A.geo()];}
    if(fam==='S'){// Resistance/Shia Asr/Kashef field radar: open flatbed frame, camo crates, dual whips & compact tilted Yagi/slot array
      B.box(11.5,.7,9.2,-6,7.4,0,Dk);B.box(4.6,2.8,4.0,-8.8,9.1,2.2,P);B.box(4.6,2.8,4.0,-8.8,9.1,-2.2,Dk);B.box(3.2,2.4,3.4,-3,8.9,0,AK);
      for(const [x,z,h] of [[-11,4.1,9.5],[-11,-4.1,10.5]])B.cyl(.13,.13,h,4,x,7.6+h/2,z,AK);
      A.cyl(.5,.55,3.2,6,0,-2.4,0,AK);A.box(.75,4.4,7.4,0,.2,0,Lt,0,0,-.24);A.box(.45,4.0,7.0,-.6,.2,0,Dk,0,0,-.24);A.box(.4,1.0,6.2,.2,2.8,0,AK);return [B.geo(),A.geo()];}
    // Regional (IL/TR/SA/AE/IN/PK/JP/KR/EG) ELM-2084 / Kalkan style: compact command shelter & dual-tier phased array
    B.box(11.8,5.0,9.8,-6,9.0,0,Dk);B.box(11.4,.5,9.4,-6,11.7,0,P);B.box(2.4,2.4,2.6,-6,12.6,0,AK);
    A.cyl(.62,.65,3.4,6,0,-3.2,0,AK);A.box(.9,5.4,8.6,0,0,0,Lt,0,0,-.12);A.box(.6,5.0,8.2,-.7,0,0,Dk,0,0,-.12);A.box(.35,1.0,7.8,.4,3.1,0,Lt);return [B.geo(),A.geo()];}
  if(fam==='E'){// big shelter with a folded lattice mast, four-panel antenna on top
   B.box(14,6,10,-6,9.4,0,P);B.box(14.4,.5,10.4,-6,12.6,0,Dk);for(const z of [-1.2,1.2])B.cyl(.28,.28,12,5,-11,19,z,AK);for(let i=0;i<4;i++)B.box(.25,.25,3,-11,14+i*2.6,0,AK);
   A.cyl(.6,.6,5,6,0,-2.4,0,AK);for(const z of [-2.6,-.9,.9,2.6]){A.box(.4,4.4,1.3,0,1.2,z,Lt);}return [B.geo(),A.geo()];}
  if(fam==='S'){// open bed rack: radio boxes, three whips of different heights, a small dish on a pole
   B.box(11,.6,9,-6,7.4,0,Dk);B.box(4,2.4,3.4,-9,9,2.4,P);B.box(4,2.4,3.4,-9,9,-2.4,Dk);B.box(3,1.8,3,-3,8.7,-2.6,AK);
   for(const [x,z,h] of [[-11,4,9],[-11,-4,12],[-2,3.6,7]])B.cyl(.14,.14,h,4,x,7.7+h/2,z,AK);
   A.cyl(.5,.5,4,6,0,-1.6,0,AK);A.cyl(3.6,.8,1.1,12,0,1.6,0,Lt,Math.PI/2.4,0,0);return [B.geo(),A.geo()];}
  if(fam==='W'){// shelter with a telescoping mast carrying yagi bars, two whips
   B.box(12,5.4,10,-6,9.2,0,P);B.box(12.4,.5,10.4,-6,12,0,Dk);B.cyl(.55,.7,11,6,-10,17.5,0,AK);for(const y of [15,18])B.box(.3,.3,5,-10,y,0,Lt);B.cyl(.14,.14,9,4,-2,16.5,4,AK);B.cyl(.14,.14,7,4,-2,15.5,-4,AK);
   A.cyl(.4,.4,4,6,0,-2,0,AK);A.cyl(.3,.3,9,6,0,.2,0,Lt,0,0,Math.PI/2);for(let i=0;i<5;i++)A.box(.25,3.6-i*.4,.25,-3.2+i*1.6,.2,0,Lt);return [B.geo(),A.geo()];}
  // Regional: shelter and the big parabolic dish
  B.box(12,5,10,-6,9,0,Dk);B.cyl(.8,.8,9,6,-6,15,0,AK);A.cyl(9,1,2,14,0,0,0,Lt,Math.PI/2.4,0,0);A.cyl(.6,.6,6,6,0,1,3,AK,Math.PI/2.4,0,0);return [B.geo(),A.geo()];});}
function apcStyle(fac){return fac==='IL'?'namer':/^(RU|CN|KP|UA)$/.test(fac||'')?'east8':/^(IR|RS|DW|RV)$/.test(fac||'')?'ifv':'west8';}
function apcTurPos(st){return st==='namer'?[0.5,10.2]:st==='east8'?[2.2,11.4]:st==='ifv'?[0.8,8.8]:[1.8,10.6];}
function apcHullGeo(st,col,fac){return addonGeo('apc_h2_'+st+'_'+col+'_'+(fac||''),()=>{const B=Bld(),P=col||'#5a5f4a',Dk=ashade(P,.56),Lt=ashade(P,1.18),Tr='#1e201d',St='#464a42',Gl='#182630',Wp='#efe4b8';
  if(st==='namer'){// IL heavy tracked Merkava-derived Namer APC + Trophy corner pods
    for(const sg of [-1,1]){const z=sg*6.2;
      B.box(31,3.2,2.6,0,2.2,z,Tr);B.box(33,.45,2.7,0,.22,z,'#141614');B.box(32,.4,2.7,0,4.2,z,'#141614');
      for(let i=0;i<6;i++){B.cyl(1.35,1.35,2.8,10,-11.5+i*4.6,1.65,z,St,Math.PI/2);B.cyl(.65,.65,3.0,8,-11.5+i*4.6,1.65,z,Dk,Math.PI/2);}
      B.cyl(1.65,1.65,2.8,10,14.8,2.6,z,St,Math.PI/2);B.cyl(1.6,1.6,2.8,10,-14.8,2.6,z,Tr,Math.PI/2);
      B.box(33,3.8,1.2,0,5.2,sg*7.5,P);for(let x=-12;x<=12;x+=4.8)B.box(4.2,3.1,.35,x,5.1,sg*8.2,Lt);
      B.box(3.4,1.6,1.2,-12.5,9.6,sg*6.8,Dk);B.cyl(.65,.65,1.1,8,-12.5,10.9,sg*6.8,'#c8c2b0');}
    B.box(29,3.6,11.6,-1,6.0,0,P);B.box(9.5,2.4,12.2,13.8,5.5,0,P,0,0,-.34);B.box(5.6,1.5,11.8,17.2,4.4,0,Dk,0,0,-.52);
    B.box(25,2.8,12.8,-2.2,8.8,0,P);B.box(8.8,1.8,11.8,10.2,8.1,0,Lt,0,0,-.26);B.box(20,.5,10.2,-2.2,10.2,0,Dk);
    for(const z of [-2.8,2.8])B.box(3.6,.35,2.6,9.2,9.0,z,Tr);for(const z of [-4.4,4.4])B.box(.6,.7,1.2,17.2,5.6,z,Wp);
    B.box(1.4,4.6,10.6,-15.8,6.8,0,Dk);B.box(.5,3.2,4.2,-16.6,6.8,0,Lt);
    B.cyl(.1,.14,9,4,-12.5,14.2,-4.6,Tr);B.box(2.2,1.6,2.2,-6.5,10.6,3.4,St);return B.geo();}
  if(st==='east8'){// RU/CN/KP/UA amphibious 8x8 BTR-82A / ZBL-08 boat hull
    for(const sg of [-1,1])for(const x of [-12.2,-4.4,3.4,11.2]){
      B.cyl(2.9,2.9,1.8,12,x,2.9,sg*6.6,Tr,Math.PI/2);B.cyl(1.3,1.3,2.0,8,x,2.9,sg*6.6,St,Math.PI/2);
      B.box(5.8,.8,2.1,x,5.9,sg*6.5,Dk);}
    B.box(28,3.6,11.6,-1.2,5.4,0,P);B.box(30,2.8,11.2,-1.0,8.2,0,Lt);B.box(25,.6,9.6,-1.4,10.8,0,Dk);
    B.box(8.5,2.4,10.4,14.4,6.4,0,P,0,0,-.34);B.box(6.4,1.9,9.6,16.8,4.6,0,Dk,0,0,.38);
    B.box(4.8,.45,8.8,18.2,6.4,0,St,0,0,-.95);// bow trim vane
    for(const sg of [-1,1]){B.box(24,2.8,.55,-1.2,8.4,sg*6.0,P,sg*.28,0,0);B.box(24,2.0,.55,-1.2,6.2,sg*6.2,Dk,sg*-.22,0,0);
      for(const x of [-8,-2,4,9])B.box(1.1,.7,.35,x,8.7,sg*6.25,Gl);
      B.box(1.6,1.6,2.0,-14.8,6.2,sg*3.4,Tr);B.box(.6,.6,.9,17.2,7.2,sg*3.8,Wp);}
    B.box(6.2,1.6,8.4,-10.2,11.2,0,Dk);for(const z of [-2.4,2.4])B.cyl(.5,.6,5.5,6,-11.5,11.4,z,St,0,0,Math.PI/2);
    B.cyl(.1,.13,9,4,-12,15.5,4.2,Tr);B.box(1.8,1.2,3.4,9.8,10.6,0,Dk);return B.geo();}
  if(st==='ifv'){// IR/RS/DW/RV low tracked BMP / Boragh IFV
    for(const sg of [-1,1]){const z=sg*5.9;
      B.box(28.6,2.6,2.2,0,1.9,z,Tr);B.box(30.4,.4,2.4,0,.2,z,'#141614');B.box(29.8,.35,2.4,0,3.6,z,'#141614');
      for(let i=0;i<6;i++){B.cyl(1.2,1.2,2.4,10,-11+i*4.4,1.45,z,St,Math.PI/2);B.cyl(.55,.55,2.6,8,-11+i*4.4,1.45,z,Dk,Math.PI/2);}
      B.cyl(1.4,1.4,2.4,10,14.2,2.2,z,St,Math.PI/2);B.cyl(1.35,1.35,2.4,10,-14.2,2.2,z,Tr,Math.PI/2);
      B.box(29,2.2,.9,0,4.6,sg*7.1,P);B.cyl(1.0,1.0,4.6,8,-14.8,6.6,sg*3.2,Dk,Math.PI/2);}
    B.box(26,2.8,10.8,-1.5,5.0,0,P);B.box(11.5,1.9,10.6,12.2,5.0,0,Lt,0,0,-.22);B.box(5.6,1.2,9.8,17.2,3.6,0,Dk,0,0,.38);
    for(let i=0;i<4;i++)B.box(.45,.25,8.4,10.5+i*1.6,6.1-i*.32,0,Dk);// splash ribs
    B.box(21,2.4,10.6,-3.2,7.5,0,P);B.box(18,.45,9.6,-3.2,8.8,0,Dk);
    for(const z of [-2.6,2.6]){B.box(1.1,3.6,4.2,-14.6,6.4,z,Dk);B.box(.5,.6,.9,15.8,5.1,z*1.3,Wp);}
    B.cyl(.1,.12,8.5,4,-11.5,12.6,-4.2,Tr);B.box(3.2,.5,1.8,7.4,8.6,-3.2,Gl);return B.geo();}
  // west8: US/NATO/Regional 8x8 Stryker / Boxer / VBCI
  for(const sg of [-1,1])for(const x of [-11.8,-4.2,3.4,10.8]){
    B.cyl(3.0,3.0,2.0,12,x,3.0,sg*6.5,Tr,Math.PI/2);B.cyl(1.35,1.35,2.2,8,x,3.0,sg*6.5,St,Math.PI/2);
    B.box(5.6,.9,2.2,x,6.2,sg*6.4,Dk);}
  B.box(27,3.4,11.6,-1.0,5.2,0,Dk);B.box(30,3.4,12.6,-.8,8.0,0,P);B.box(27,.6,11.2,-1.0,10.3,0,Lt);
  B.box(8.8,2.6,11.6,13.6,6.2,0,P,0,0,-.38);B.box(5.2,1.8,10.8,16.8,4.6,0,Dk,0,0,.3);
  for(const sg of [-1,1]){B.box(26,1.6,.9,-.8,9.0,sg*6.5,Lt);B.box(5.6,1.8,1.2,-7.5,7.8,sg*6.9,Dk);B.box(2.2,1.5,1.0,2.0,7.8,sg*6.9,St);
    B.box(.6,.7,1.2,17.0,6.6,sg*4.2,Wp);}
  B.box(1.4,4.8,9.8,-15.8,7.2,0,Dk);for(const z of [-2.8,2.8])B.box(.5,3.2,.4,-16.6,7.0,z,St);
  B.box(4.6,1.2,4.2,8.4,10.2,-2.2,Dk);B.box(2.4,.5,1.8,9.6,10.6,-2.2,Gl);B.cyl(.1,.14,9,4,-12.5,14.8,4.4,Tr);
  return B.geo();});}
function apcTurretGeo(st,col){return addonGeo('apc_t2_'+st+'_'+col,()=>{const B=Bld(),P=col||'#5a5f4a',Dk=ashade(P,.54),Lt=ashade(P,1.2),Gn='#262824',Mz='#101210';
  if(st==='namer'){// Samson RWS
    B.cyl(2.6,3.0,.7,12,0,.35,0,Dk);B.box(4.2,1.8,3.6,-.2,1.5,0,P);B.box(2.4,1.6,1.8,.6,2.8,1.5,Gn);B.box(.6,1.0,1.2,1.8,2.8,1.5,'#16262e');
    B.cyl(.26,.34,11.5,8,5.8,1.8,-.3,Gn,0,0,-Math.PI/2);B.cyl(.4,.4,.9,8,11.6,1.8,-.3,Mz,0,0,-Math.PI/2);
    for(const sg of [-1,1])B.cyl(.32,.32,1.4,6,-.2,2.2,sg*2.2,Dk,0,0,Math.PI/2-.45);return B.geo();}
  if(st==='east8'){// conical BTR-82A 30mm turret
    B.cyl(2.8,3.8,2.4,12,0,1.2,0,P);B.cyl(2.6,2.6,.4,12,0,2.55,0,Dk);B.box(2.4,1.4,2.6,2.6,1.3,0,Dk);
    B.cyl(.28,.40,13.5,8,8.8,1.4,0,Gn,0,0,-Math.PI/2);B.cyl(.45,.45,1.2,8,15.6,1.4,0,Mz,0,0,-Math.PI/2);
    B.cyl(.15,.18,5.5,6,5.2,1.4,1.1,Gn,0,0,-Math.PI/2);B.box(1.8,1.2,1.6,1.0,3.1,-1.5,Dk);B.box(.4,.8,1.0,1.9,3.1,-1.5,'#16262e');
    for(const sg of [-1,1])for(let i=0;i<3;i++)B.cyl(.28,.28,1.3,6,-.4+i*.55,2.0,sg*2.9,Dk,0,sg*.25,Math.PI/2-.42);
    B.cyl(.08,.12,6.5,4,-2.4,5.6,1.8,Mz);return B.geo();}
  if(st==='ifv'){// low saucer BMP turret + side ATGM rail
    B.cyl(3.0,4.1,1.9,14,0,.95,0,P);B.box(3.2,1.1,2.6,2.2,1.1,0,Dk);
    B.cyl(.24,.36,12.5,8,8.2,1.2,0,Gn,0,0,-Math.PI/2);B.cyl(.38,.38,1.0,8,14.5,1.2,0,Mz,0,0,-Math.PI/2);
    B.box(6.4,1.3,1.3,.6,2.4,2.6,Lt,0,0,-.12);B.cyl(.52,.52,1.0,8,3.9,2.8,2.6,Mz,0,0,-Math.PI/2);// Kornet/Konkurs tube
    B.box(1.5,1.0,1.4,1.2,2.4,-1.3,Dk);B.cyl(.08,.11,6.0,4,-2.2,4.8,-1.8,Mz);return B.geo();}
  // west8: chamfered 30mm / RWS turret + twin ATGM pod
  B.cyl(3.2,3.6,.7,14,0,.35,0,Dk);B.box(7.2,2.4,5.8,-.6,1.8,0,P);B.box(3.0,1.9,5.2,3.2,1.7,0,Lt,0,0,-.34);
  B.box(2.2,1.4,1.8,1.2,3.6,-1.6,Dk);B.box(.4,.9,1.2,2.3,3.6,-1.6,'#16262e');
  B.cyl(.30,.42,13.0,8,9.2,1.8,-.1,Gn,0,0,-Math.PI/2);B.cyl(.48,.48,1.2,8,15.8,1.8,-.1,Mz,0,0,-Math.PI/2);
  B.box(5.8,2.1,1.6,-.6,2.5,3.5,Dk,0,0,-.10);B.cyl(.48,.48,.8,6,2.4,2.8,3.5,Mz,0,0,-Math.PI/2);
  for(const sg of [-1,1])for(let i=0;i<2;i++)B.cyl(.28,.28,1.4,6,-.2+i*.7,2.4,sg*3.2,Gn,0,sg*.25,Math.PI/2-.45);
  B.cyl(.08,.12,6.5,4,-3.2,6.0,2.2,Mz);return B.geo();});}
function navStyle(kind,fac,name){
  if(kind==='lander')return /Hovercraft|Air Cushion/i.test(name||'')?'lcac':/^(RS|DW|RV|OB)$/.test(fac||'')?'dhow':'lcu';
  if(kind==='minel'||kind==='sweep')return kind;
  return /^(CN|IN|PK|JP|EG|TR|DE|FR|AE)$/.test(fac||'')?'cat':/^(UA|RV)$/.test(fac||'')?'usv':'patrol';}
function navTurPos(kind,st){return kind==='minel'?[18.0,5.7]:kind==='sweep'?[16.0,5.5]:st==='cat'?[14.5,6.2]:st==='usv'?[10.5,4.1]:[13.8,5.4];}
function navRampPos(st){return st==='dhow'?[25.0,3.8]:[26.0,4.0];}
function navHullGeo(kind,st,col,fac){return addonGeo('nav2_'+kind+'_'+st+'_'+col+'_'+(fac||''),()=>{const P=col||'#7d8792',Dk=ashade(P,.62),Lt=ashade(P,1.16),BT='#6e2c26',DK='#3a4046',GL='#182834',YL='#e0b02c',MT='#24282b';
  const S=Bld(),H=Bld(),R=Bld();
  const hullBow=(L,W,h)=>{
    S.box(L*.62,h,W,-L*.19,h*.5,0,P);S.box(L*.62,1.3,W+.15,-L*.19,.65,0,BT);
    const bw=[[.88,.24],[.68,.24],[.46,.22],[.24,.18]];let bx=L*.12;
    for(const [wf,lf] of bw){const l=L*lf;S.box(l,h,W*wf,bx+l*.46,h*.5,0,P);S.box(l,1.3,W*wf+.15,bx+l*.46,.65,0,BT);bx+=l*.76;}
    S.box(L*.62,.45,W-.8,-L*.19,h+.18,0,DK);S.box(L*.18,.45,W*.68,L*.19,h+.18,0,DK);S.box(1.0,h,W*.94,-L*.5,h*.5,0,Dk);
    for(const sg of [-1,1])S.box(L*.58,1.3,.55,-L*.18,h+.9,sg*(W*.5-.35),P);};
  const bowGun=(S_,H_,rad,len)=>{H_.cyl(rad*1.2,rad*1.4,1.5,10,0,.75,0,Lt);H_.box(rad*2.2,1.5,rad*2.0,.2,1.8,0,P);H_.cyl(rad*.25,rad*.35,len,8,len*.5+.4,1.9,0,MT,0,0,-Math.PI/2);};
  if(kind==='lander'){
    if(st==='lcac'){// Air-cushion hovercraft (LCAC / Tondar / Solgae)
      S.box(50,3.2,26,0,1.6,0,'#1f2224');for(let x=-22;x<=22;x+=4.4)for(const sg of [-1,1])S.box(2.2,2.8,1.0,x,1.5,sg*13.2,'#141618');
      S.box(51,.9,25.4,0,3.6,0,DK);S.box(4,2.0,22,24.2,3.6,0,Dk);
      for(const sg of [-1,1]){S.box(38,3.6,4.8,-2,5.8,sg*10.2,P);S.box(10,3.2,4.6,12,8.4,sg*10.2,Lt);S.box(1.2,1.6,4.0,17.2,8.5,sg*10.2,GL);
        S.cyl(4.4,4.4,4.2,16,-20.5,8.2,sg*7.4,P,0,0,-Math.PI/2);S.cyl(3.8,3.8,4.6,14,-20.5,8.2,sg*7.4,'#222628',0,0,-Math.PI/2);
        S.cyl(.9,.9,2.8,8,-19.8,8.2,sg*7.4,Dk,0,0,-Math.PI/2);S.box(.5,5.6,3.6,-23.4,8.2,sg*7.4,Dk);}
      S.box(16,4.4,9.2,4,6.2,0,'#4e5440');S.box(14,.6,8.4,4,8.6,0,'#3b4032');// cargo vehicle under tarp
      R.box(1.0,9.2,14.5,0,4.6,0,Dk);for(let i=0;i<5;i++)R.box(.45,.5,13.6,.55,1.2+i*1.75,0,MT);
      for(const sg of [-1,1])R.box(1.4,9.5,.8,0,4.7,sg*7.0,DK);for(let i=0;i<6;i++)R.box(1.2,.8,2.4,0,9.2,-6.0+i*2.4,i%2?YL:MT);
    }else if(st==='dhow'){// coastal utility ferry / barge
      S.box(46,4.2,19,-1,2.1,0,Dk);S.box(46,1.2,19.2,-1,.6,0,BT);S.box(8,3.8,15.5,22,2.0,0,Dk);
      S.box(44,.5,17.8,-1,4.4,0,'#6e5a3f');
      for(const sg of [-1,1]){S.box(44,2.0,.6,-1,5.4,sg*9.0,P);for(const x of [-16,-6,4,14])S.cyl(1.1,1.1,.8,8,x,2.8,sg*9.8,'#1a1c1a',Math.PI/2);}
      S.box(9.5,6.2,11.0,-16.5,7.7,0,P);S.box(9.8,.5,11.4,-16.5,11.0,0,Lt);S.box(.5,2.0,9.4,-11.7,9.2,0,GL);
      S.cyl(.28,.32,8.5,6,-17.5,15.2,0,MT);for(const z of [-4,0,4])S.box(5.6,2.8,3.0,3,5.9,z,z===0?'#7c6c4a':'#525840');
      R.box(1.0,8.2,12.2,0,4.1,0,Dk);for(let i=0;i<4;i++)R.box(.4,.5,11.2,.55,1.2+i*1.8,0,MT);
      for(const sg of [-1,1])R.box(1.3,8.5,.7,0,4.2,sg*5.9,DK);
    }else{// modern LCU / LCM utility landing craft
      hullBow(52,21,4.6);S.box(4.8,3.2,15.2,23.2,3.6,0,DK);
      S.box(10.5,6.8,11.8,-17.5,8.2,0,P);S.box(10.8,.5,12.2,-17.5,11.8,0,Lt);S.box(.5,2.2,10.2,-12.2,9.8,0,GL);
      S.cyl(.35,.4,8.5,6,-18.0,16.0,0,Dk);S.box(.5,1.1,4.4,-18.0,19.4,0,Lt);
      for(const sg of [-1,1]){S.cyl(.65,.65,1.8,8,6.0,6.6,sg*8.4,MT);S.cyl(.2,.2,3.2,6,7.6,7.2,sg*8.4,MT,0,0,-Math.PI/2);}
      S.box(12,2.8,7.4,1.5,6.2,0,'#505642');S.box(10.5,.6,6.8,1.5,7.8,0,'#3c4132');
      R.box(1.1,9.0,13.6,0,4.5,0,Dk);for(let i=0;i<5;i++)R.box(.45,.5,12.6,.6,1.2+i*1.7,0,MT);
      for(const sg of [-1,1])R.box(1.5,9.4,.8,0,4.6,sg*6.6,DK);for(let i=0;i<6;i++)R.box(1.25,.85,2.26,0,9.1,-5.66+i*2.26,i%2?YL:MT);
    }
  }else if(kind==='minel'){// stepped hull, bridge, funnel, twin stern mine rails + 12 horned mines, crane, bow turret
    hullBow(60,17,5.2);
    S.box(11.5,7.4,10.4,4.0,9.1,0,P);S.box(12.0,.5,10.8,4.0,13.0,0,Lt);S.box(.5,2.2,9.2,9.8,11.0,0,GL);
    S.box(3.4,5.6,3.4,-3.5,15.6,0,Dk);S.cyl(1.6,1.8,2.4,10,-3.5,18.8,0,MT);
    S.cyl(.38,.45,8.0,6,4.2,17.0,0,Dk);S.box(.4,.9,5.4,4.2,20.2,0,Lt);
    for(const z of [-4.2,4.2]){S.box(24.0,.55,.75,-17.0,5.9,z,MT);
      for(let i=0;i<6;i++){S.sph(1.3,-27.2+i*4.0,7.2,z,'#2d3832');S.cyl(.18,.18,.9,5,-27.2+i*4.0,8.4,z,'#8c9284');}}
    S.cyl(.5,.55,9.2,6,-26.5,10.2,0,Dk);S.box(.5,.5,9.2,-26.5,14.8,0,Dk);S.box(.4,.4,8.6,-23.0,13.4,0,Dk,0,0,.58);
    bowGun(S,H,1.1,5.2);
  }else if(kind==='sweep'){// minehunter hull, yellow winch drum, A-frame gantry, towed paravanes, bow turret
    hullBow(54,15.5,5.0);
    S.box(10.5,6.8,9.8,2.5,8.6,0,P);S.box(10.8,.5,10.2,2.5,12.2,0,Lt);S.box(.5,2.0,8.6,7.8,10.4,0,GL);
    S.cyl(.34,.4,7.4,6,2.8,15.9,0,Dk);S.box(.4,.8,4.6,2.8,18.8,0,Lt);S.sph(.9,2.8,13.0,-3.0,'#dce0e2');S.sph(.9,2.8,13.0,3.0,'#dce0e2');
    S.cyl(2.2,2.2,7.6,12,-14.0,7.6,0,YL,Math.PI/2);for(const sg of [-1,1])S.cyl(2.8,2.8,.45,12,-14.0,7.6,sg*4.1,Dk,Math.PI/2);
    for(const sg of [-1,1]){S.box(.65,9.2,.65,-23.5,9.6,sg*5.4,Dk,sg*.28,0,0);
      S.cyl(.75,.45,5.4,8,-11.0,6.2,sg*8.4,YL,0,0,-Math.PI/2);S.cone(.75,1.6,8,-7.5,6.2,sg*8.4,YL,0,0,-Math.PI/2);}
    S.box(.55,.55,10.8,-23.5,14.1,0,Dk);S.box(8.0,1.6,1.6,-17.5,6.0,0,'#3c4034');
    bowGun(S,H,1.0,4.6);
  }else if(st==='cat'){// CN/IN/PK/JP/EG/TR/DE/FR/AE stealth wave-piercing catamaran FAC
    for(const sg of [-1,1]){S.box(38,4.0,4.2,-2,2.0,sg*6.4,P);S.box(38,1.1,4.4,-2,.55,sg*6.4,BT);
      S.box(9,3.4,2.8,19.5,1.8,sg*6.4,P,0,0,-.12);S.box(6,2.2,1.6,23.5,1.4,sg*6.4,Dk,0,0,-.18);}
    S.box(34,2.4,15.6,-2.5,5.0,0,Dk);S.box(32,.4,15.0,-2.5,6.2,0,DK);
    S.box(16,4.2,11.6,1.0,8.2,0,P);S.box(6.2,3.4,10.4,8.6,8.0,0,Lt,0,0,-.34);S.box(.5,1.6,8.8,9.8,8.7,0,GL,0,0,-.34);
    S.box(2.8,5.8,3.2,-1.2,12.6,0,Dk,0,0,-.22);S.box(.4,.9,4.2,-1.6,15.6,0,Lt);
    for(const sg of [-1,1]){S.box(9.6,3.2,3.6,-12.5,8.6,sg*4.6,Lt,0,sg*-.15,.36);for(let k=0;k<2;k++)S.cyl(.45,.45,.6,6,-7.9,9.2+k*1.1,sg*4.6,MT,0,0,-Math.PI/2);}
    bowGun(S,H,1.0,4.6);
  }else if(st==='usv'){// UA/RV low-profile armored Sea Baby / marsh gunboat
    S.box(32,2.4,10.6,-2,1.2,0,'#2b3032');S.box(32,.6,10.8,-2,.3,0,'#181b1c');S.box(11,2.0,7.2,16.5,1.1,0,'#32383a',0,0,-.26);
    S.box(18,2.2,8.4,-2.5,3.2,0,'#3b4244');S.box(6.2,1.8,6.8,6.2,3.0,0,'#252a2c',0,0,-.38);S.box(1.4,1.1,4.6,7.0,3.4,0,GL,0,0,-.38);
    S.sph(1.1,-2.0,4.8,0,'#1d2224');S.cyl(.18,.22,4.4,6,-8.5,5.6,0,MT);
    for(const sg of [-1,1]){S.box(6.8,1.5,1.8,-10.5,3.8,sg*3.6,'#444a4c',0,0,.3);S.cyl(.6,.6,2.2,8,-18.0,1.2,sg*2.2,MT,0,0,-Math.PI/2);}
    bowGun(S,H,.8,3.8);
  }else{// US/GB/IL/RU/KR/SA/KP deep-V Mark VI / Shaldag / Raptor patrol boat
    hullBow(46,12.5,4.2);
    S.box(16,4.0,8.8,-2.5,6.6,0,P);S.box(6.5,3.2,8.2,6.2,6.4,0,Lt,0,0,-.3);S.box(.5,1.6,7.2,8.0,7.1,0,GL,0,0,-.3);
    S.box(8.8,1.4,6.4,-4.5,9.0,0,Dk);S.sph(.95,1.2,9.8,0,'#23282a');S.cyl(.26,.3,5.2,6,-5.8,11.6,0,MT);S.box(.4,.7,3.4,-5.8,13.6,0,Lt);
    for(const sg of [-1,1]){S.box(14,1.4,1.0,-14.5,4.9,sg*5.8,'#1c2022');S.box(2.4,1.4,1.6,-22.2,2.2,sg*2.8,MT);}
    bowGun(S,H,.95,4.4);
  }
  const gs=S.geo(),gh=H._p.length?H.geo():null,gr=R._p.length?R.geo():null;
  if(typeof gcKeep==='function'){gcKeep(gs);if(gh)gcKeep(gh);if(gr)gcKeep(gr);}
  return [gs,gh,gr];});}
function carrierGeo(col,fac){const f=fac||'US',ski=/^(GB|RU|IN)$/.test(f),twin=f==='GB';return addonGeo('carrier2_'+col+'_'+f,()=>{const B=Bld(),P=col||'#68727c',Dk=ashade(P,.6),Lt=ashade(P,1.16),BT='#6e2c26',Deck='#33373d',Ang='#2c3036',Line='#dbd6c6',Yel='#d9b43a',Glass='#15232e',Mast='#8f98a0',Jet='#56606a';
  // lower boot-top & flared steel hull
  B.box(164,2.8,26,0,1.4,0,BT);B.box(168,9.8,28,2,7.7,0,P);B.box(24,8.6,18,86,7.8,0,P);B.box(14,7.4,10,95,8.0,0,Lt);
  B.box(16,9.2,24,-84,7.4,0,Dk);for(let x=-64;x<=64;x+=26)B.box(2.4,7.8,29.2,x,7.6,0,Dk);// hull rib stations
  // side gallery sponsons & twin aircraft elevators
  B.box(134,3.4,34,0,14.2,0,Dk);B.box(112,3.4,14,-12,14.2,13,P,0,.15,0);
  for(const [ex,ez] of [[34,-18],[-40,-18],[-20,21]])B.box(20,1.8,9,ex,15.6,ez,Lt);
  // main flight deck & angled landing deck
  B.box(180,2.2,36,4,16.5,-1,Deck);B.box(116,2.2,24,-14,16.6,10.5,Ang,0,.15,0);
  if(ski){for(let i=0;i<5;i++){const t=i/4;B.box(11,2.0,22,70+i*6.5,17.2+t*t*5.4,-1,Deck,0,0,.08+t*.18);}B.box(34,5.4,1.2,82,19.4,-12,P,0,0,.16);B.box(34,5.4,1.2,82,19.4,10,P,0,0,.16);}
  else{for(const z of [-6.5,2.5])B.box(74,.2,.7,48,17.72,z,'#1d2024');}// twin bow catapult tracks
  // markings, centerline dashes & arresting cables
  for(let x=-60;x<=66;x+=14)B.box(8,.2,1.0,x,17.74,-1,Line);
  for(let x=-54;x<=24;x+=12)B.box(7,.2,.9,x,17.80,9.5+(x+14)*.15,Line,0,.15,0);
  for(let i=0;i<4;i++)B.box(.45,.22,20,-50+i*8,17.80,15.2-(i*1.2),'#181a1d',0,.15,0);// 4 arresting wires
  B.box(168,.2,1.0,2,17.74,-18.2,Yel);B.box(106,.2,1.0,-14,17.80,21.5,Yel,0,.15,0);
  // island(s): twin for GB (Queen Elizabeth), single stealth island for others
  const addIsland=(ix,len,isAft)=>{
    B.box(len,10.5,9.6,ix,22.8,-14.5,P);B.box(len*.78,5.8,8.4,ix-1,30.6,-14.5,Dk);B.box(len*.62,2.6,8.8,ix+1,32.8,-14.5,Glass);
    if(!isAft){B.cyl(1.1,1.7,15,8,ix-3,38.0,-14.5,Mast);B.box(8.5,2.8,2.2,ix-3,44.5,-14.5,Line);}
    else{B.cyl(1.3,1.8,12,8,ix-2,37.0,-14.5,Mast);B.box(6.5,2.2,2.0,ix-2,42.5,-14.5,Lt);}
    B.box(3.2,4.4,3.8,ix+len*.28,35.6,-14.5,'#232629');// funnel cap
    for(const z of [-10.2,-18.8])B.box(4.2,2.8,.4,ix,28.8,z,Lt);};// planar radar panels
  if(twin){addIsland(26,22,false);addIsland(-24,20,true);}else addIsland(f==='US'?-22:12,28,false);
  // 3 parked swept-wing carrier jets on starboard bow/waist deck
  for(const [jx,jz,ry] of [[44,-12,-.35],[20,-13.5,-.42],[-46,-12.5,.28]]){
    const co=Math.cos(ry),si=Math.sin(ry),jp=(dx,dz)=>[jx+dx*co+dz*si,jz-dx*si+dz*co];
    const [wx,wz]=jp(-1.0,0),[f1x,f1z]=jp(-3.8,-1.1),[f2x,f2z]=jp(-3.8,1.1),[cx,cz]=jp(1.8,0);
    B.cyl(.5,.7,9.6,8,jx,18.9,jz,Jet,0,ry,-Math.PI/2);B.box(3.8,.32,7.6,wx,18.9,wz,Jet,0,ry,0);
    B.box(1.6,1.8,.25,f1x,19.7,f1z,Dk,0,ry,0);B.box(1.6,1.8,.25,f2x,19.7,f2z,Dk,0,ry,0);B.box(2.2,.55,.85,cx,19.4,cz,Glass,0,ry,0);}
  // 4 CIWS Phalanx defense pods
  for(const [cx,cz] of [[68,-18],[68,14],[-74,-18],[-74,16]]){B.box(2.8,2.2,2.8,cx,16.2,cz,Dk);B.cyl(.8,.9,2.8,8,cx,18.6,cz,'#dfe4e8');B.cyl(.22,.22,2.4,6,cx+1.2,18.2,cz,Deck,0,0,-Math.PI/2);}
  return B.geo();});}
// anti-tank launcher on the carrier's roof, local origin on the roof, tubes along +x (turns as one mesh)
// Rotor parts of a helicopter/airlifter without its own rotor node: one shared geometry and material per size, never one per unit
// (a wave of 6 made ~240 GPU buffers in one frame: rangefreeze 2026-11-19); gcKeep so the clean-up never frees them
const ROTC={};function rotG(k,f){return ROTC[k]||(ROTC[k]=gcKeep(f()));}function rotM(k,f){return ROTC['m'+k]||(ROTC['m'+k]=f());}
function atgmGeo(fam,col){return addonGeo('at'+fam+col,()=>{const B=Bld(),P=col,Dk=ashade(col,.55),Lt=ashade(col,1.25);
  if(fam==='E'){// Kornet type: two tubes on a pedestal, sight box on the side
   B.cyl(.5,.6,2.2,6,0,1.1,0,AK);B.box(2,1.2,2.4,0,2.6,0,Dk);for(const z of [-.8,.8])atube(B,-1,3.6,z,7.5,.62,.12,P,AM);B.box(1.6,1.2,1.2,.6,4.6,1.7,AK);return B.geo();}
  if(fam==='S'){// Konkurs-on-a-tripod type: legs, one canister, sight
   for(const [x,z] of [[-1.4,1.4],[-1.4,-1.4],[1.4,0]]){B.cyl(.2,.1,2.6,5,x,1.2,z,AK,0,0,0);B.box(.9,.25,.9,x,.1,z,Dk);}B.box(1.6,.8,1.6,0,2.6,0,Dk);B.cyl(.5,.5,1,8,0,3,0,AK);
   atube(B,-1.2,3.4,0,6.4,.55,.1,P,AM);atube(B,-1.2,3.4,1.4,5.4,.4,.1,Lt,AM);B.box(1.2,.9,.9,-.4,4.3,.9,AK);B.box(.9,.7,.7,-1.8,4,-.8,Dk);B.box(.3,.3,1.4,-1.2,2.8,-1.4,'#6a5a3a');return B.geo();}
  if(fam==='R'){// Spike type: four-canister box launcher on a short arm
   B.cyl(.5,.6,1.6,6,0,.8,0,AK);B.box(3.6,.6,3.6,0,1.9,0,Dk);for(const z of [-.9,.9])for(const h of [0,1])B.box(6,1.5,1.5,.8,3.2+h*1.7,z,P,0,0,.14);B.box(1.4,1.1,1.1,-2.4,4.6,1,AK);return B.geo();}
  // West, TOW type: boxy two-tube launcher raised on a swing arm
  B.cyl(.5,.6,1.8,6,0,.9,0,AK);B.box(1.8,1,1.8,0,2.1,0,Dk);B.box(5.4,1.8,3,.6,3.4,0,P,0,0,.18);for(const z of [-.8,.8])atube(B,-.6,3.4,z,6.4,.68,.18,Lt,AM);B.box(1.1,1,1.1,-1.8,4.6,0,AK);return B.geo();});}
const ADDK_ATGM=new Map();
// roof height / rear of a carrier model (cached per model and size) so the launcher sits on the real roof
function roofOf(o,yaw,key){let r=ADDK_ATGM.get(key);if(!r){o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(yaw);r=isFinite(bb.max.y)&&bb.max.y>2?{y:bb.max.y,x:bb.min.x+(bb.max.x-bb.min.x)*.4}:{y:10,x:-3};ADDK_ATGM.set(key,r);}return r;}
function tankModGeo(mod,col,fac){const st=/^(RU|KP|UA|CN)$/.test(fac||'')?'EUR':/^(IR|RS|DW|RV)$/.test(fac||'')?'RES':/^(TR|SA|PK|AE|EG|IN)$/.test(fac||'')?'MEC':'WST';
  return addonGeo('tm_'+mod+'_'+st+'_'+col,()=>{const B=Bld(),P=col,Dk=ashade(col,.52),Lt=ashade(col,1.22);
  if(st==='EUR'){
    if(mod===1){for(const z of [-12.6,12.6])for(let x=-12;x<=12;x+=4.8)B.box(3.8,2.0,1.2,x,5.2,z,Lt);for(let z=-6;z<=6;z+=4)B.box(1.8,1.2,3.4,15.5,6.2,z,Dk,0,0,.28);}
    else if(mod===2){for(const z of [-8.8,0,8.8])B.box(18,.5,.5,0,20.2,z,Dk);for(let x=-9;x<=9;x+=4.5)B.box(.5,.5,18,x,20.2,0,Dk);for(const sx of [-1,1])for(const sz of [-1,1])B.cyl(.26,.3,6.8,5,sx*8.4,16.8,sz*8.4,Dk);for(const z of [-12.8,12.8])B.box(29,2.8,.65,0,5.2,z,Dk);}
    else if(mod===3){B.box(6.4,2.8,7.6,-8.6,13.6,0,Dk);B.cyl(2.4,2.8,1.8,10,-6.2,15.6,0,'#3b3e36');for(const z of [-4.4,4.4])B.cyl(.16,.24,10.5,6,-10.2,19.4,z,'#2b2d26');for(const z of [-4.2,4.2])B.cyl(1.6,1.6,5.2,10,-16.0,6.2,z,P,Math.PI/2,0,0);}
  }else if(st==='RES'){
    if(mod===1){for(const z of [-12.6,12.6]){B.box(30,.5,.5,0,3.8,z,Dk);B.box(30,.5,.5,0,6.6,z,Dk);for(let x=-13;x<=13;x+=3.2)B.box(.48,3.6,.48,x,5.2,z,'#48463a');}for(let z=-5;z<=5;z+=2.5)B.box(1.4,1.2,1.8,14.8,6.2,z,'#3b3930');}
    else if(mod===2){for(const z of [-8.8,8.8]){B.box(8.8,1.6,1.6,-1.2,13.8,z,'#4a4e3c');B.cyl(.6,.6,9.2,8,-1.2,14.8,z,'#2f332a',0,0,Math.PI/2);}for(const z of [-7.5,0,7.5])B.box(15,.4,.4,0,19.6,z,'#3c3a32');for(const sx of [-1,1])for(const sz of [-1,1])B.cyl(.22,.26,6.0,5,sx*7.0,16.6,sz*7.0,'#3c3a32');}
    else if(mod===3){B.box(5.6,2.2,8.8,-8.8,13.6,0,'#9e8c68');for(const z of [-3.2,0,3.2])B.box(2.0,1.4,2.4,-8.8,15.2,z,'#b4a27c');B.cyl(.15,.22,11.0,5,-10.8,19.2,3.8,'#262822');}
  }else if(st==='MEC'){
    if(mod===1){for(const z of [-9.2,9.2])B.box(7.8,3.2,2.2,6.5,12.2,z,Lt,0,z>0?-.28:.28,0);B.cyl(2.0,2.3,1.1,10,1.2,13.6,-1.6,Dk);B.box(3.8,2.2,3.0,1.2,15.0,-1.6,P);B.cyl(.26,.3,9.8,8,6.2,15.0,-1.6,'#22241f',0,0,Math.PI/2);}
    else if(mod===2){for(const z of [-12.6,12.6]){B.box(31,.6,.75,0,4.0,z,Dk);B.box(31,.6,.75,0,6.8,z,Dk);for(let x=-14;x<=14;x+=3.5)B.box(.6,3.8,.6,x,5.4,z,P);}for(const [x,z] of [[7.5,-8.6],[7.5,8.6],[-7.5,-8.6],[-7.5,8.6]]){B.box(2.8,1.8,2.4,x,12.2,z,Dk);B.cyl(.72,.72,1.4,8,x,13.6,z,'#dcd4be');}}
    else if(mod===3){B.box(5.8,2.8,8.8,-9.2,13.6,0,'#dcd4be');B.cyl(1.3,1.5,3.2,10,-4.5,15.6,-2.5,Dk);B.cyl(.16,.24,9.8,6,-10.2,18.8,4.0,'#2b2d26');B.box(4.4,1.6,10.2,-15.2,6.2,0,P);}
  }else{
    if(mod===1){B.cyl(2.2,2.5,1.2,10,1.2,13.6,-1.6,Dk);B.box(4.2,2.4,3.4,1.2,15.2,-1.6,P);B.box(2.2,1.8,2.0,2.4,15.6,-3.8,'#262824');B.cyl(.28,.32,10.5,8,6.6,15.2,-1.6,'#22241f',0,0,Math.PI/2);B.box(3.0,1.6,1.8,0,15.0,.8,Lt);}
    else if(mod===2){for(const z of [-12.6,12.6]){B.box(31,.65,.8,0,3.6,z,Dk);B.box(31,.65,.8,0,6.6,z,Dk);for(let x=-14;x<=14;x+=3.5)B.box(.75,4.2,.75,x,5.1,z,Lt);}
      for(const [x,z] of [[7.5,-8.6],[7.5,8.6],[-7.5,-8.6],[-7.5,8.6]]){B.box(2.8,1.8,2.4,x,12.2,z,Dk);B.cyl(.7,.7,1.4,8,x,13.6,z,Lt);}}
    else if(mod===3){B.box(6.2,2.6,8.2,-8.5,13.6,0,Dk);B.cyl(2.2,2.6,1.4,12,-5.5,14.8,2.2,Lt);B.cyl(.18,.26,10.5,6,-10.2,19.2,4.4,'#2b2d26');B.cyl(.18,.26,9.5,6,-10.2,18.7,-4.4,'#2b2d26');B.box(4.6,1.6,10,-15,6.2,0,P);}
  }
  return B.geo();});}
function addonWarm(fs){const fl=fs&&fs.length?fs:Object.keys(AFAM);for(const f of fl){const c=apaint(f),fm=AFAM[f]||'W';aaGeo(fm,c);rackGeo(fm,c);ewGeo(fm,c,'ew');atgmGeo(fm,c);for(let k=1;k<=3;k++)tankModGeo(k,c,f);
  if(f!=='OB'){const st=apcStyle(f);apcHullGeo(st,c,f);apcTurretGeo(st,c);}
  const nc=navyPaint(f,'ship'),bc=navyPaint(f,'boat'),F=typeof FACTIONS==='object'&&FACTIONS[f],ln=F&&F.units&&F.units.lander&&F.units.lander.name;
  if(!/^(RU|CN|KP)$/.test(f)){navHullGeo('lander',navStyle('lander',f,ln),nc,f);navHullGeo('minel','minel',nc,f);navHullGeo('sweep','sweep',nc,f);}
  if(!/^(IR|RS|DW|OB)$/.test(f))navHullGeo('boat',navStyle('boat',f),bc,f);
  if(typeof CARRIER_NAT==='object'&&CARRIER_NAT[f])carrierGeo(nc,f);}
ewGeo('W','#555555','cbr');ewGeo('W','#5a5f4a','cbr');carrierGeo('#68727c','US');}
// polishlooks: the Defense Gun and the anti-air missile launcher (site + truck) are code-built from real silhouettes
// instead of the old blocky low-poly models: a concrete emplacement with a sloped-armour gun turret (long barrel with
// fume extractor and muzzle brake, mantlet, coax and roof MG, cupola, sight, smoke dischargers, antenna), and a
// turntable SAM launcher with four round canisters (frangible end covers), a search radar panel and an operator cab.
// Geometry built once and shared ([static base, turning head]; head points along +x). Each is one merged mesh as before.
const PROCG={};
const PROCB={
  gunTurret(){if(PROCG.t)return PROCG.t;const A=Bld(),B=Bld(),CO='#8e897b',CO2='#7d786b',OL='#5b604d',OD='#4a4f3e',D='#25271f',MZ='#0b0b0a';
    A.cyl(10.4,11.6,3.2,8,0,1.6,0,CO,0,Math.PI/8,0);A.cyl(9.4,10.2,.6,8,0,3.45,0,CO2,0,Math.PI/8,0);A.cyl(6.4,6.4,.8,18,0,4.1,0,'#3b3d35');
    for(let i=0;i<8;i++){const a=i*Math.PI/4;A.box(1.2,.5,1.2,Math.cos(a)*10.6,.25,Math.sin(a)*10.6,'#6f6a5e',0,-a,0);}
    B.box(12,3.2,9,-1,6,0,OL);B.box(3.4,2.6,8.6,5.6,5.9,0,OL,0,0,-.5);B.box(10.4,.5,8.2,-1.6,7.8,0,OD);B.box(3.8,2.6,8,-8.6,6.3,0,OD);
    for(const z of [-1,1]){B.box(7,1.8,.9,-2.6,6,z*5,OD);B.box(4.6,1.3,.8,-8.4,6.5,z*4.6,'#565a48');for(let k=0;k<3;k++)B.cyl(.32,.32,1.4,6,3.6,7.4+k*.05,z*(3.4+k*.5),D,0,z*.3,Math.PI/2-.5);}
    B.box(1.8,2.6,3.4,7.4,6.4,0,OD);B.cyl(.78,.88,20,10,17.6,6.5,0,'#43483a',0,0,Math.PI/2);B.cyl(1.15,1.15,3.2,10,13.4,6.5,0,'#3a3e33',0,0,Math.PI/2);
    B.cyl(1.2,1.2,2.2,8,27.4,6.5,0,D,0,0,Math.PI/2);B.cyl(.5,.5,.2,8,28.55,6.5,0,MZ,0,0,Math.PI/2);B.box(.6,1.6,2.8,27.4,6.5,0,D);
    B.cyl(.22,.22,4.4,6,9.6,7.4,1.9,D,0,0,Math.PI/2);B.cyl(1.4,1.6,1.3,12,-3.4,8.6,2.4,OD);B.cyl(1.5,1.5,.3,12,-3.4,9.35,2.4,'#3b3f32');
    B.cyl(.2,.2,5,6,-1.2,10.1,2.4,D,0,0,Math.PI/2);B.box(1.6,1.2,.4,-3.2,10,2.4,D);B.box(1.6,1.3,1.8,2.2,8.6,-2.6,OD);B.box(.2,.8,1.4,3.05,8.7,-2.6,'#1a2a30');
    B.cyl(.07,.12,10,4,-8.4,12.6,-3.2,D);B.cyl(.25,.25,.6,6,-8.4,7.9,-3.2,D);B.box(2.2,1.2,2,-6.6,8.6,-1,'#5f6450');
    return PROCG.t=[A.geo(),B.geo()];},
  samSite(){if(PROCG.s)return PROCG.s;const A=Bld(),B=Bld(),C=Bld(),CO='#8e897b',OL='#5e634f',OD='#4b503f',D='#25271f',CAP='#b9b59f';
    A.cyl(9.2,10.2,1.4,8,0,.7,0,CO,0,Math.PI/8,0);A.box(4.2,3,3.2,-6.4,2.9,6,'#5a5f4b');A.box(4.4,.4,3.4,-6.4,4.6,6,'#474b3c');A.cyl(.5,.5,1.4,8,-4.2,2.5,6,D,0,0,Math.PI/2);
    for(let i=0;i<5;i++)A.cyl(.18,.18,7,4,-6.4+i*.9-1.8,2.2,2.6+i*.4,'#1b1c19',Math.PI/2,0,.1*i);
    B.cyl(4.4,4.8,1.1,18,0,.55,0,'#3c4036');B.box(7.4,1.4,6.6,-.4,1.8,0,OD);B.box(3.2,3,4.6,-3.4,3.9,0,'#575c49');B.box(.2,1,3.6,-1.75,4.4,0,'#1a2a30');
    for(const z of [-1,1])B.box(2.2,4.6,.8,.6,4.4,z*3.6,OL);
    B.cyl(.35,.35,6,6,-4.6,8,0,D);B.box(.5,4.2,5.4,-4.9,11.6,0,'#6a6f5c',0,0,.3);B.box(.2,3.6,4.8,-4.6,11.7,0,'#3d4134',0,0,.3);
    for(const dy of [-1.3,1.3])for(const z of [-1.4,1.4]){C.cyl(1.22,1.22,13,12,1.2,dy,z,OL,0,0,-Math.PI/2);
      C.cyl(1.08,1.08,.25,12,7.8,dy,z,CAP,0,0,-Math.PI/2);C.cyl(1.32,1.32,.6,12,-5.3,dy,z,OD,0,0,-Math.PI/2);C.cyl(1.3,1.3,.5,12,4,dy,z,OD,0,0,-Math.PI/2);}
    C.box(13.4,.5,6.4,1.2,0,0,OD);
    return PROCG.s=[A.geo(),B.geo(),C.geo()];}};
function playAnim(o,name,dt){const L=o.userData.mixers;if(!L)return;for(const M of L){if(M.cur!==name){const clip=M.anims.find(a=>a.name.toLowerCase().includes(name))||M.anims[0];if(clip){M.mix.stopAllAction();M.mix.clipAction(clip).play();}M.cur=name;}M.mix.update(dt);}}
function propObj(key,x,z,rot,parent){const c=PROPS[key];if(!c||!MODELS.proto[key])return;const m=instModel(key,null,c.fit,c.size);if(!m)return;m.position.set(x,0,z);m.rotation.y=rot||0;m.updateMatrix();const sk=!!m.getObjectByProperty('type','SkinnedMesh'),bigP=key==='watertower'||key==='container'||key==='containerG'||key==='tent';m.traverse(o=>{if(o.isMesh){o.castShadow=bigP;o.receiveShadow=true;if(!bigP)o.userData.noDepth=true;}if(!sk&&o!==m){o.updateMatrix();o.matrixAutoUpdate=false;}});/* props never move relative to their building: no per-frame matrix compose */parent.add(m);return m;}
// DE-BLOCK slice 2: procedural PBR concrete/plaster/corrugated materials (canvas colour + normal map, no external art), roof clutter, parapets, compound wall with gate
const BKM={};
/* DE-BLOCK slice 2b: real ambientCG PBR (Plaster001, Concrete034, CorrugatedSteel005; CC0) colour + normal tiles replace the procedural wall textures */
const BPBR_SRC={"plc": "data:image/webp;base64,UklGRloCAABXRUJQVlA4IE4CAABwGQCdASoAAQABPp1OoE4lpCamICiw0BOJaW78Z6aPwPKLpopV/v/6/jugAtYmBwXAcSQm6KezxgVqIpdpoamGCiNMSvefffUZIO8zn+QC4rbpmLWHfbrSM+iNzZaCUL2ILyYL/eziqeIC9U0qYfeWGSE0DxmfbFKOY8zv/p1xj7ylIcALDhlUGMIPQiHS1+Y0FD8q13iXaot9nBD4l87OIqKY2K/6kkBh8S7RpeMBYbR8DxdH51p6JTeRO7qSJ8/O9U477EQD0DMlfoWmjAHipTYngAD+8RQtWb5vIn5jxrk+FJuxtNucjIMZMP+t7MWuwePOKT0Z6z4zi9lPhnkFN5pMklWaUrbMoBtARSvHe/3LTGSSoj+PZciL9eakpV6ojDbXMK1AW8wY4WnuM5YkoAE4OlVy5qml67LRWHgdNq267hwaYumkn/0Ym7zhJaY2VYb/L9IEjlaguBRfsafsPdSvSkyjJO6kwO4Y8c9jA8f/+sMLNcUchgu8JNItPfuuyvUAFIX2roec2j89N1x5LWzxr0pmtPn2jYKaFQDkrB4cMfbZzbhDJOiowgeA31kI80xyGq0os0XC3xpI2dx73H/WhggxegAIhGDury8/URSW0gC89sDykwFrjxAkqhsqGuBClrmYgVk9ZOnQ9aejf9KIWkN6RnqX5+eGa/1J/DVJxg85gixO2Puhzet73tGFYV5tRaLGuAHyAf8c2isrKTBVELMzJIHdGXfjOxgHL6H5RTzqeH8ivMrzHr+wCS9Gw7cf8juw8ktGmegAAA==", "pln": "data:image/webp;base64,UklGRlwOAABXRUJQVlA4IFAOAADwNwCdASoAAQABPm02lUikIyIiIzM7WIANiWVnesndH5a94x0OPPuFO+tXRblc9lfGs9yDEfrN8DytXfeOcz87yNsSLwaBd6k/9n05/URz13ns9Nt6z/Rhel/0gH//9v/hc///36//fyX+7lJ+yBgjTMTuuP//1T/1oCuw/jUnlTElGrs8ZvpaAngUphlb9qXdFH75WWy7sl4cN9tMD04OcZkolt3zJ/yy/h+0FpiEwjU5MM07A0FYlzByfJXHoSeYT5vSTRjl6eDgovHf4nrRdkZVgZezVCRSWbcLV1kEqq66sI/yh8GW3XLPcIio8gzxYikSdVwVVZCNpE0ZJhVH+hpKbe4BRLCbRDFgV1OipoPjoSs8VjPIiZQZ/ULEKHzJVgI7DHD7BHnr+p4ZVDySiQXM/lcmj/YIsZvFxZa/WOmEBLMQij7sTy9URRN/Ar7i3piK6EXb+lH+L9UnQL6/hXZMn7Mg/4tUbIVBluKZuR+xoND5kRb69QfPW/DhgMtBWC7inlCc1W7viuG6N6MWtpHIij6j/vdZorBVemstMcWjOZRGMJhr1rvjpT0WFxqAxNVYmfi+PKVsU/ikVTexBz8S/3gVngAA/sLKuVn/5Kf/i7/gV688Q+/AcXyLh+rbkmSNlGdfQB0M/p4lpQiWBWL1zlFxDfu8ci9Gv7+WhZvoXIXa6BpdHEudUUiMMLeu3h3KNarzdjrP/tqzOO/YZARyQ53bvr/6xtjtQg3Zuqt1f8hc3H0UW2BcxbqHm+BjSK2wZLJun2mKWieYATLZqxWbS/69ktlBOf5bIWFj3ov774CUqdrdmJcyKNccuZ7BVGZZQW6QT9kcpXy3z/xhIuBtGtZUT9ko2Ocjjzz1MKX+yOz3BH6SzxyUcbuoxTzQxqaKXjDMZquW5BZMG5BnUt4pjWJrsb5B3ff18cawaKUSn5g+FubzYkvfDP8WHjtxAeDffwD6SdlIIPagDoiMpxGBYFqCjmCN4mXsc1CZQiui2W9jgxuCYuCqoTl20chVwaAuWqiH/45Q7F6sIVxBBEh58TsxqCBBsLd3qraXwSLVhJrlCpmUu1imXx7KlBwZJL18XFfU/i9rgCoUuZFqNnY23FSuxNwQD5omKeI6mi0mHI5ENPTJNAUGFcwHScbDveDIzFunNEmUvnw8ll85OyMOS8yLx3P5IeO0AJuLBVYxXEEsqWR2TFp9Evuut2i5dlUXnoJ60pWnYKfkFKA2mfKyA2SiojBjuFF17pOg552QfZdVCTYsOp9Ty+zBNHMBamRidGvQ0oMFiNYlfYSy26MSNSRpVydh8hWnnvAsHnbnYfTR8Uh4BDJb7IGRrLYnltVBipP9HaMRWnv/Gq4gIL7B3560TxsoR++5VZeyJ0TJoCaH0bX5hk5lRhWzI4Ir0wcojNC3plmoW8qMq6VkGScwsww+yHBqGWCoKYvc3dYNiITj1HQd7BFvgpuvrxmim2l1QB+zezP7IXcwe6waRfo6M9eVrfJYurn86mxb6xrFYoZqLcrwbi/ebXrYo8/2bBLkOHEZ4l8AaReC7oyIF0Te5ovROnFpa6aQ9Xff5TfF3hhhqxfXXZ8qdSo5njo6WHfIUT5t25zi6duDnhLO5kSixiP0eHwAw72kcd6k/LcLTm7n8Eai2ePLm826lPo7uXR9Jd8IUUl+EWPe5Ulir75cFJ1Sj7SJM40OvfN5CJkf4cZj4ed5rICPrGjhJYYlrhBchaXuwNg15zwtDhDSTk8A45O+j+YP7eIVlcKv3dOv0FaB7XZIpA+5qGhDes7nbz/DViM9exzJ6JZoonOCL4CsXoCgH2EyBY1rvZFoIUjpywkVFcPIIM5j23quS7EdGIw5edoNyMoW4GZFtDrW5H6J6td2wE0WWjBFF2sAavUIkVHrC5sTWsrwKleMsNXZAjnmVT6DY/T5EsBXuTj/cWtlIVmCB9NH/szuAiytX+MIc3/e6p6JX788FaIoYuB0podORAcHtm2RRDZyy5XNpTTl8fKC50O8elS0CsfUcDf6KzfVp4Nr22BGKgFZUNiCKfMFvvraDJ0V5XjNH5WOyq95u7MdddCq/2y13bF7aV7dWB9QSmgfjWcCfF4yprGfZq8q/pDrGVBgKpqEjkQW62YKXwsCuM+5+YuNbZgdADFtoYDVB6QJslBsQVRLvV2E6jp0xXc5XyEliPPXLgJgBfQiWc7W0d9ljWKqQok35C1Q/5SikvhGHA+hml4GwQUgOymbtzTu1MElOpu67HEkaMm2FnZCzzFd+mhUWReRgc+eCXcHZx1fxRiW1kdm80Ct5gjQhcTq2B+XkPzbqO1EMoDSzMABPs+DODJXmaT0XtiknmAAaKgvLaaLteDoCmCpKWmCUkLriTCGGjlvCrl0NLa1yQmPash1z8FCTYy2YXHJ0f+bEEJbT7bClKYKnyNajWEUBVd2ZBD9G33y4LUet4RbzQ1J1gz+AyerXcsnlY3eCefXRQ45jCNWll+v9gDrknc9+z2qVAH38/L1jNKB0THlYB/BC+5UioBI2TmX5Qqlrluu0Z6SgwDwSRWfI/W2CpiGggSWV6FiaPdR/afcsKSZKo5HWDLfCacpYbNSaY/gdrBMJrjJIC0/3Ha3HF9U1no2tVQKqRP3iXfNumZHX2JAcsi8pRxDlBwVq3uSrliFTqBBShtBaTjvtDOQm7dmtWa8FmJppo1D7OpqK6H7PvdY1yZI/BaqpZj+loCyo8Z23x+SIJ1qhiYHwg7UY/ZA3NZXsIoB2Ym+0tq7jkr/YENVjEddcr3tg1LqdN3Rfp1EdJrTHVpuLt+E7YGP1uL/p4Enr7U+SAf1jhV2WDrFgmOgp3YKYB5mdE77Rz3lyqDMf99hglt9I71BclaDKVq9xyAmRsdNgWAs6io35GEIsAEbrVA1pZJJy7QQWtGP5eItknkyX42Vd1DyrHKgbEfSpfxc1j/b3s+nA13cMlN1izFAZ3g8IR5CEsAvPJEOnwwPp8OASqbqEhrcbSqzQoKwipm/cp8NWqqr7TF4ZAcM8LKsnrDWdXfK3cVfK6D+hKuPseLCVWWU483wX5T4DsY/Yux964II3tLtY2ivE5G1KrCLkN8FXzNf6g1Whxaq6EbBGXCyptfzZknV+hx3T2FpQc8vG6nTYBbNi7bNOWn1Xv5pcU5mDFsnTtMbVau8jx4SHofhHgjEVJ3Oe9etti8ftDeQHtCdg3oQSaQsujNdSxTNKYxNCXbp2/bnZQUODrBzOv0YnC2Gyslfggc5pZy3CSWLpVkd7BsmNp0C3OhJcW0H7P1p0csXQs9eldg4t0N2YYlTs0nWHvxT60hdKi7cKi3VL4buE4L0szniDa/EgXwozYgZ1q6JCCiZBvxBEnlVBDsexnYrv7RunreJyGqwwdfOr3DRYnWYGSC8NEae75q06ns7Qa4CHNSV/l/O3GjHfSnjbl7M9C/EFT2fQKlO4my74c83NvwQ8JZR3p4gbN24I0RPbBpQdxYhylF/kNHLG3SFtHgZWpq69ZCFZuQZvT52MpJS34LOm5tSWrUaMdZ2lxkU89jt9aiwRQs05l/WBZtrRXb6+PauAsbR2Lwd/u9YzEocNMlPrDI3IFj2faGbfEN/RCOCwB4RfjIstbsR1RZAPXbKP7rGtgqzfE0oxGGJLsv26DkUDD/YiqdhTVCBakFZbBTeNTL7sSDB/neZYLxWbjCjD1HkOzLdck0cG3VZxKB7uaPZ8v9QJqHxGBP5ghnGdvg025eoxfILtLBQevU2fg0pSz2M4IQVu4lKhi1nVrxpg7+6v5cA9sCJLm96Oa3BB9nHmeoSFQAqO9ZUhFekuyuKLQBBpf8ow4ygrfyQR71sUpUZ6gnSVu19ulFtDpthlOaM2TiNcI7xRGi+1Y3yS+GIFz+Z24omU/vLaUR5bbaQ9EwavQzOpmMPtvDOWsrQNDuqgbTxrNwX/pFv2MuPomPpZ+rzSyvJRS+K4jkVksD+T2lIkBDJNVUIARLqjMfqKc7013iWvStfOizL4YMFCUXNLGXpAtWeHJAVGj9rk4YqsZpBXN5NYFG7hs80E87t3I/qORK+qE66TeShaG6BjHthn0OIoq9yC42+l073USViLKCisMOSAjoH6Rn6P8EelYf/xJPskXGW6Xk+nSNT3l8BlsdIzzqW/pNtU7/s9qdcEHIDHwCIxWomEyCExigz4dqPSLLsjB8/EPBmPXelQl8CMPzukXbxKubqTNgggCViJg2ftDZiCRIaA+rnRomx2zeLgp8hWH+1H9xT8axTdrNGKXDjTG7hPT9e/DOcNAgH/+xk1J3LgNJ9PqVRFNm9V10KLTT+R4jxzHLa4oS6AFIjNCBtVQE1ywr5T2mltaP5ql8mMUUqv3oqPM2Jh6NiqqF0lu1fT/dlEs2EAM9133iyOAJwRuwji6VfMAX1PcGpEibvfvdBROuGM0hW+s59X4vGK3bGAqqFMIZsEdo5GkRBpE8WdyxwWOF+s2ZQy7LJaWOINK1fA1vs4ThbcFTDcWGbZbZ/m/WE9ad1zTTuNXGm+uv5tv0852OXGAtsWP0o3lmTUoG+p67XUoVREqz04b7YuQvfs2Kntf8GMIFry3WBsNrJwh/B1gKneX8pjFZa9Mp6bf67YKGCOELoPrNK89HOi71RmEdLjAwnQD2tFE0J4Lzu2EqxbL+4xBXMVasQf6mhjGrA0fpSdCSVReS4E7jIHxRp0PIrrKevPbi6wlrt3OaApocaa2zo7UtIUkTklGcpc3ubBW/N6eF2dSm7KBrQUV+nHccI9nEpIg3sGtfbRccu4p5BVya/ZqLg3lLYO5OHL0KH4ZGEFb1qgwnxxAoLkZP4jfDxHpxLk2P56Ov8Z7nU/dVvIxrrEIpWRV/iqV1N6DU0YWgA", "cnc": "data:image/webp;base64,UklGRg4GAABXRUJQVlA4IAIGAACQLACdASoAAQABPp1On02lpCopIJgKAUATiWlr9fFkUvvuw/y30z3EvUqVkqqfX9kb7PX00e6uiP3nML6/956kEA/DSCdi1m7/Z68gkr87uzYXBFu8a0MQQ+3BIsgvmInwaPlzDiURRgV1/sRUb9jPDw8rmxyVPqL52/Udm1PNwu1pzSFiBeg+9l/FNPnEcPOVx087gId6kJYZGBF4RWLVh95Fm/+a4FVdxTEfent2i6ItZw05LnYG2xYZBvH7Uglw6szg74fnewwmZ6RoLDEqf+TKNzdfINCgztUyIen96tL0CZNU4Hw+sXxtQDg1LNCWfvbuTzDYhxte4zSOPnGLQQIVw+bUqVSEBGM0ZcFy96LUZ6ILNSe1V/epcBxJKj/al3MpCXiFgGl3qlFFubu5HyjVj+CoG59CN/59g0iaGyFe6QZpuUGIf6CcBZa8MNvwtmUviPzVCMHm+ZB29u+UOItN3Ui8PA5fwiySQAD+7W6/xqr8M4QlIC48+sdrhWibFa/0WMSvWYxvfR16YrLRQ60xdZysD22onKtIMPkUP+JyigBaM6A0hMEfdDgfZPjTcVfOe4zbUqXi2G9CIG5s9InNWAEQ4VdMLiaI4VxpN+nl/8poEyfaCKXBtOg86oj06k47QXI0OncdPGAI3sDiovcXJeFutb9Lr0I7lnA1Gdh4Es2AfUBHjR6usafE0iAJm9/USav4SrCmIJszNEAEaw06E+khCH1u5aTaLYxgdJKsAazbJtVEdJNzWC3kMLqMPZCxkMBc0TIaLDz3l/PnpIwRrv0VjrgX2xQopByOj5CHAO+ma4QYxKVpTc/4DxGxjRzLQ2esw1AmLL1zIYBvuk4aOCpidfwpTmK1QU/Z7wqxKwAE7Pd9MKltYTUxHWIVV9Lub/lrm6y0P4mWbluNcSy/usxLbhi9AJLt+KLphreaYqxOOsOwiKYfZ1Yio/1kiCzc0pClPmEFgkhj6S8EjzBqSp6qLPvRSN+pUsigyZKVSXke9+FHYwiXzlW0AwpEK2ORbHNaAwpRLZh8MCXLjqdCZJto/rgVbUQXfV/xgVZcj0IQKIPZbh1EIFuYmRCN3jBEASS/dGKbO9L9FwGWFekBiTxiCVQb/z89IlEJhrczfE92az9IuSkRjPPySfwiHrceBBzc3FVUOs/WxJGgd3lGVpvsNyVuyRLdNeRvnJ7mHYty27evsPvbugs3utWQkDT046CGUyV23MGFxsO3jOp+0B7Kn9bmSHdRpqyZ0S25Z/fKdpK1xFL4dThW1qbC9nqkty6QQds9ROgh7rdy522fH8agiaChIJdB+utJdfUCcNUbKWwoIVmTqjJ875mTgUeABxfDe2t8pgBu8yx1JEQ97m3Q6hGpHMe3GTypnmfhIT1scbeHpNDlgnzlSCxgzriSxCMY6kQ9bj38nwCc+oB0GxdZLaMjfvNWFB/0GODqQKMxsmB174NsAOfEW25kP2WeztQi0CJJPk72S0Q5ILmKIIBOTmkDkhOndjPkQgKtcdbBy4+nYM3kH+iwpvR1sKyAKu/RZjU/DBBkvnMUhE/XYlgsS9edSgkCqdzjndgjo9DemspVU4tS5Xoi34B0MgoUDOyPGeD/xP/FTDzoFMS1sE5OyqqU9wCFEQ4uKcxw0J+cgovMpECKZMkeIPJjnjvTOp1TEWZEG/+K3I6BInyE3XPhmTC/hXqghTCnxaXdqZgH+cgF5seYm/PwJF5xY1dkUpBXv/Ay/S3hV15iPyvyhmFLf+z6YrZ6GXg0DqwUgHzrDa3CJMl/2N7jfLESG4qlKqC4wR3MsqBeh0fUA95ekAKc08TvWe6qDFjnQx47fzl6NTC3hDIcaS5U8Bgah/ATkgIzVSQtRVzFTou5eoNoIuyM2jNadSJxxHDFbO5+0lMlu2F4I1yvkQ/8Ok0b3CvRDIt+pfmK8BiVtO6YkMeH2f6C6aQUqbLbHhgveYSzKY8d2BXDIWLzYRNxCxMQSGAtFHwFkFGbfxDp+iNW/2sFjvBbl2mDUCJoCjdWoo1uY8S5BEeeVMd4xaxj/dQAAA==", "cnn": "data:image/webp;base64,UklGRiYWAABXRUJQVlA4IBoWAABQcwCdASoAAQABPm0ylUkkIqGiIpGrUIANiWVl+djXT3W9jXvBtk2OfUeH0IERIRxP6u64LMCa9twYTmZOM6c6hP3U/Yb4L//+vL/Q7yXnkPOc39PovfSjxrD7T5E/rv+x26v6n///4feBwb/l98z/1aAP/fxp/fuFD/88QUpm7/09eS5/16KD/98JL//ADT9Q2nlKAakOrHXp3OyXQHdmnpRH/5dpD+BhiPDYMz/8puVPOD2Q7pDCdd93c8BO2vU0P8PxdjR7A72fL87aR8ndWq1bEM7hOq4qsw2BqAUS71bMP5k7GVhJMgyAaGyYOQRkuav22UnxIRY2/OcCaVauba614w7ehds+dSQNsPnxMRrc6+73SulhjBKn5ZlNE7zuI05ZOfuxCYjlE2ouCWLSJIl7peHvl0N8ga3FfUVIu635/MD39X4aG7VwYcvIPXXicuW4XW0ZDbsKvWUN184PCv7vsJKyua0oG69LLwpBYN4vOgfcBrqzJHPcsTlO/T34KWrErHOka9DWEsKOdAr8PbFhVEOh35azUwr/8aN8x3AkSaRU0W/0QJHkIwHAb8zie4Q9VlZEZlqo3SgaOBmgLNLJK0bD2vukQF+3M/+pHazrGTM8AAnYnfu1jqL09A6CJj6a2UzdivlIAyU26u3kMa5ttNG7jz8MiMxmOSnnL+b931QbHngvQnxMSeLR7XRA8/m6jVCN+r1+osmQW9ub17MlihGSrIMxm4tAbVQl1UsMiQKsqrGGdUpY417DGGqfREE2uOBCHHJFE88A76VOk469+gwiM5kXacK41AKRAg8k626mqr33SVvE2jI8Vlr5SlI2H2XQo1XpuagimFPfEIn2fLyvXGMfYQ7eI7WpkJ2z7K2WfvPCquYSZPRcZsoKj8FkstpeXsouQoYX4CS3bjOlS7sKH5eEcaa94xFgRZNBzdhTPR8tCBedMs7sbotQBEoXZ0VBn9kfQ1uDNgst8ewjN1bGKZgt7GJ/qjvoiDH3QZmcBdm434csKA7FdVVv6/7Z5dAbsYoo20+dJetEQCOwVyHqFuXeN9MKbOLd8us2nDl3Fj7ZhE62BW+1SP9lTe+iglbBsoYByg53ZdWToDjCiYjdAtVgfsvbKjyPZyyZqkggIjJlt9QnAa0Alm6n4Qrm8kMfW1Mts5ccie5LF24Iybk4pPbkrcyFsG9UPFAq0HUP1BPX01yy1EfcvUqAZDWhCWjHk4ypAOUmGyumQspgAP1COF5uVBhuuxBamDPc7TF8Qds8Xabt/blxRDB7+3tzf/89M/+tv+wPxCtEra6TBP7ouXzsmCxiZmt/qiZH67eBnlANn4PjbYJNiDMCs8yUl75KBxJFU8YSIPVoOYVyjFIzlHJ3PCqaVU4nD2S/m5NAn9vPeVqvMgXLg/tW1/gL/X5N57Lqzdb0ER+SsCFWQUVGmvaZM+UVw0uXE89loaJnPL1KuheRvK0wv3Kyhga+ktRvXC1AkXCiya9UpSOq3PtrMRuMCM5CVz6TvzAc56iliN7O7aIHxmZKAc5rWA75bnUDIQXRaBKmY6u3fuLx6exayMUP1ENXZ5Tmrr6G8tBeF389jvC4GbetfzCNxbO2tFveF9jjC8hll8+io0p1md8ptXRLIqtcrXrFqZ/hHyRUORoQbho+sicC4xsu1SRsUiz+uB5I6gqjcpZ7Ux8fbM/QfnArEpaRKfI69q4rUZlSudhU846vVTySAX2afklVksEd5hm6Bkmub09NNwbu++jQ+8dT3ct+nqXsQc1ujH3Rjr9U4Wg2PgnJfHiST71fUp2+/yEpWEeM3YgoqkisGoer3VP1LeRepzCvI70Km4XNGcCAk+sq9Y7K2kTVnIw+q359s+pOVJ1vDQBy22/aPLu7YMKE5j+tpgTbkT8hJ5zvRX0TgqVMXgNaKDA++wiA+iITb8ZxFIE2/CTCHWUmAk2AaxBE1jOzPcHVP2KPgzTNaX3N5W4a+HZvtwS5XiLky+F5pX5ydJO5Gn1EhZE5/MTZL0msPdDwCNcvhx4fpsDb1la7UXfkrf7mpnPmJgH8eyiQ5SPoeBsOUjMWrClImf7aJQBQa5JTYMHu7U/w8u+Jc5v8doE+v98Vyec9unfdXff1T0rLvTflRcKmIpWqfHIuB8dKM9a0bHe3nwg/yDvFXJhcy3pinIjveJKwSrnLoJvLgQv5Ntzf/f/geYkS06Yx9xmfNOpsCxvwOxS4RapCedSuZjxd9yQq7E0Tq/DH+ocCpYVM08YRaj+8h4v6PYN6FgPJHmCmRXeKdNkHEtKte9YjcR1uu0S7q0SGUOdXhPcnXrzlJWa1GWpSvq4NfvfTyomQrKVT4w5E24YI4OwWhyJ8eYeceKiqkdBRQpWSbF9Q47Yd5qIPRYH4NPq24AYUGjy8PEqegCVvR5YETvYA8NSlvgwkxk3rHqQkFLSImoyt2QT0otF25JnFgoC3MxAIaT10Wg9p54ETbOSCuKwgiXdCGXHAv7UjINI1cnBAtQ4eMoyD1OAR7HOOUMd61y7QUfo215steCR2Z+c7bs20BLj9heiBhLw68q9U++FA5HRIFW4jhJuiLxIkz2Czir0qOMWF04obmj3xYG+xKiGZRgVUpnD6qnClSAV7iEddNU1/UHXLFvvB8IdRdpY9qBGzp0PoIC+S27fk+Gp7Cz3VDubGace2uu0/iyyycotglDK3IDBvSfA8CQAAcegEmvcDxJzvI7K6U7yYQNlz1WvGhJnrGqC2kv1Gk5q94hzQ2Lxjkio/JX5HY/saYzkC7XbTfQtrQISHYvshE1hNIGGPXGQsw46YsvYrR2gh/bpn5iaT1pNs+VcVwaIsL2xPw8qxkVGWXCeZFdk7e+lLn5RxE3ObUKoNXQBEUOW7NK3ut3igBVeT3mgBA2JC2e36gpKBVVO5d2zOs3Kyev4RQM34VMR5LSycjk/v4LZrvrLgF2ULD7a1/2QMmPYUWbl7g4Ti2TFpC7o3HXo9wZUxtpCRDzJ6ZEMP5Y9ck3ILOZCZ7C+O8yjpoWU+c/g4ky7B1Es7NeoaHJLvSkgX9Vr3b/5zqPiSxiahAyIyfn6Kx4Rl47uTYD/WmMZJ8WGBA7epxh1r5zGeNvf9xl3SmaozIe3iAnqSsfpgc07IeWnlFfz5ZcWNhiqGVWUrwQH73SXPPws5JRt10atzJMZpDeSmKm0cC0ABOtvX2w5uIqW5p/4kXXzBp/0c+odBcrCXLgo/TvLo29sWn5LBL+/2fPJa2FObjLSt99iqWX9KaJk8GDTLnrCbGdAZ9/JvUbhRVxPWkS/kOilDVuCHArLp3daAlWsLsncEdL/vQCUETHdXgqseNCUub81USPJUdvsx6XH9qMSSlDp4Zxdt12f71V1mZR3GfRmh9l3TlxsggA8JzzS80L+6FgrlO8l5vzEjSGcbDr0PcfGtxYXsJCUsemsk7KoZIgMK8GuN1W9ngCMurSMLSxXlB5POsYBUuUDe8sVGIzcubLJVQqAtBrah37GPy/BpqYVZcTZQRmOBcs1ztxNriGmrkrxX7Pqe8X3qXF45bsVopJcifCA+/JmrueNsCcKvzB+rVfApsMlrWiDXrJ65Fz9FElGjWaKJ1Lp4BKNlpf0HvYoDKBVmUNDEw8Ra3n6+xHrCfl4m+esZwgW6/q14IkM0NVSUNdcX2z2bHBE3qCqqQf2JAf/eQQ25zmZBSV5JZPxcHsrGuXhmrqk/YjlaKITV4g4QTAELFbP22fOB2VETLa2irP4PQDcGJQmN8HZ8EMGD4ByyY794alaF5mqxTQ2C/qdqXfD+VcGb7W1J64Q0PQolwF0VUT6q073bn3kCgDmU6hctCj0PFRHPWlp0YLMGr46io2FDtfalTjLskCHqL2kYdmma0zS7Nyn9DGkmfwY6dglO0pQGMxtsJH50+kP8Js+HRUKpx9x1xn9LAQWofCSktIg3ZlxlUloRhp6tE+ATBV7iSIWgGTB2qlicZvAeH5N6KfRpfcetpDE2Yqf53I/h+mbmZlwyEDVYv9H0l8WCIeFGENzebd7IeFZJS9fkTHs8bkAECNBvhIsYJ3BBG757WjuJ5M6d//BydnaHrr5Ur1i2G7HdzL51qft9J0bX2/K8uCc1Ci0b0XfSw93Gaunwx6568j3wXTDj8lLUdYRPynVZznvEjChgyrC0zAn8oLiVHnk6OP1G4lE6LhpCxXhuYDwIxtcGu4nzirvneJQ1Mfaw0Vt6CsGAw+iGCqrPtpkLIKNnvM1QHphKzwjkFP8lo0LvhlP1KF6zeExlhRlHhKaJTNp6nofIxDCZ1fHc41KugS9DFI9NofQw6DWTnQRXWDr04dWVC5tJls6ygr70qeiGLG6ZOHfzuLTF9XSdSfEcVXmiVqdzfrEPus9/UpSXJ7iJ6H1lOYmNKAm4L8t3dYD8+TWGtY1AjfKVTFgjvcksDzXJF6asKpMtgOYdSdEcOautSB7OqvvkMYpOCbyKJm1bKbcgWMddtaKKd8nxPO626JOzYjVZJ2gxQVWvS9lQ2Tg8ZDvWmJXFFA7CQFWIoN6DKEr53mhgqAzPRQn5MCSTTW9P9P7+bLqPNYOYIap6cJwg6VQaL5Yle66GtEYMd+kAwNbAkSchLiuA6Yw2Iq0mPxxKC6pRHdUcfRnT6kVvVqY86UQ0eFv1ImEWroV3jqtYBqeY+XDNeM5V5ZaQsULnOrUEu7TXJhSZYGVnOo4Kc93nViSXruOmhQaGOT0F5y0ieNniRVjYqeNAgOUFkIXJ5T3bmmQ5k9c39f6Ds4z4iO4kc+VMkTnS2kz1TGP0MveBQcnKa2xxAwPO9pFIP64jSfSfY4FQaRQmudbtnQckKOYbD73voSsVZQHWy/bS0TCjCgG+klUYZMvhDKAxYEnKRCW5MnRagZM2U4bAUPg8GAb9L3/2KlKJWI2zcslaAje+ZvMxl4FKaEIbciJfSg4/5wCLnVOwn0rNoPCzsWtyD80Ne4/DLue2Via2F82aLCVwuEmBBxeVMHJWJwznGkzvtTKPgMTjd3WZV96dfHc4Ka4Jsw0I5yo4KqNw3WfI01m3y+mFQ/2wCdiiI0GJD1MIKT6w3Ee08IJABkSmAorKiO4WJkk6OsOIVwdnKVsGu1f3P/4921ZqK3qInYD3sxmcjG76CMZP52U18PfD2Iy+GtbFwts0b53LXyXegIFQ+gU69CG1CT/5PzpfTjGfXEHJ94mdk7nH4L04tZN5eS2LRclS3jkjLlbhDbSafO430XKK086/aRrRn/1tgHvs5uXEjL+EJG+ECM8C7X9frqxsXpz23CXHpHkuy2qtPNaiY/6I5CT8e5dtB5LjOxmtbm8H3HmDR6//DXpyvHHEBFYY6XnIfwMhxnlzOBu7tbshhwCuyb+Fr0DJnItdUkZkTua7iJSxlEN0IAFr5FJcAuUI2DE5+ktWsnSp9ArEVkZ669J/aUp1BOAx4go4l0U40SXKRFl881A2ZvAv9rkN23/yZbQLGy0QCVsbtl/VRsEulRzN6uCt6NX5FbXOiQsnvNGAYCsCeHfDYDnfdSoFChB7IIIePRma9nGWoVCluR+VY/M8kWd01k2kdRa+ezNLaj5TmW0glH1W1avQAIJCF9RXsrw2XkRAw5Re28BI5w6LPhJpBS3qzQKsxSM+ni0RsRVM/HvQcN/nLfDZz1HQ7EQjeFkT7yXMsK+rFzfVRj6F3B6Ltn15I5hAQyhM83ZRhdvuPWYYddSmxqHf8+C6iQW3is5Mu+/d85DpAaNEeNQR7Bp1AxH3TiapqfUm1FUU53iuo1kdXqLwROiOUrdaUNLQXfcTzlxAsEAdmhE0m4cHvW8cqqXY9hRPvBdxXCq0F3QlfIGCGV8CCb2kyeb1vmWvh7NIPHbQ1V8kdZOqjnWSE2vh1z6ouW/Wt5QJ/WSqfF5RvuhNaxnaZxIZaPCxqhlZRaxdJwrk616wf9rhS7wxBm2rdxpaqd75JiLWOAtmqnaC2ZdkIaMzxoTs+azyfzCel5Cv4YQzNXY9T9ljwdWHsOwrZgihRyt1itKWvmmS9eFPrrhXduAfHNinPqFzfbbjJGMUtWCoGumkbUFLzF6xSTSdsFPImF3BUv2jaHqBqXQJ47lJLuuf1DisJxlZqFjiaZqUO0YkTBqSxNS9uG67SA/Vu/snbDJz25nX65jWjhtADx2xDJ/E7E1zlIbp4aHE7b+RNU5+CFNr/5Zb7dwDdwOo8e13TvXbfR+XNZraieItQrOWCcwVuSRcsF5oonNd/7gGLDXaCdCY3qDPXguusSq+2DzRSlKn+mQkgdJZYu3En8fWvqLAHkO5UuziOis3jkJWDbmOwCyk0np1Eiql6/SWqAvAzvMijseUMYVlIx8f+juA37MliEABgKspxjKsC7C0MesU2JjYpITBcaTt2lt2FGCTBFnVf5liqBbUHrJ96hLkS+/PCE3FVvt1eC8PLbWyzGJCG6kkmW/pR9APwd8UdV/fUzrZhvkL/mMlfYlzhBegMUhuu7CsiahHmU6ud0sC83baJebtYwUh2X94GixKuvxqIvq7j8FunqoMk92KVMa2b975ugAOvwfUbxpQpxvH/8xbkghIyFi6Ce5muIllp2naJRkPnjmhBy6MqGxwIXJsDFrwmRrqYd6fIbKcJIYciatLZt3UR7zwcuzz44TDu0W/TOEs2XB/wwfUoCBlZgtrkiaX0eeZC/Z/IwG7VwjKE/KhuAniHlIAb3+SkNXVBW/wg6An3b4hMXFGWIWWZQFGuNqcTJA1/oLoy4DZl10rOm7bi3VcLYgZZtuIAajw896nU2qtK3skK2cY3BQl4jZgvxToO+CqLb5V+/Mmc7P33A1zjmeqHYU1V9AeUmy3DwSVXJbB3Zp6LrrzGz1VUBivlRgK2QjVf+4cVj0MjXGg85GmsfsmdJWsrjT5ALjJCB94xUidXHTt7DESACl4+WOiJrvurqXNYNO62gQgqaBBXxH9oEwCsQd8bWz0+UAjeSk9NIDyKUkbMCP48AqubRD7p0OKZDxnFZ64nSXnrx4CcWkD22NOVoAeGbaoYxqVZAVHAERXvX0ghV9/AideOmYUnQXyJ1nvho1HWz+iMgj+TKGFpug1VwuZcupkHatt0hWvFA9GVddDI3AY9c21uOJPdrDfCdGUjjJHZH8WzcSem7Fd8Altc5F76EgLHV2utfclN8zwDWS20JcMlslJYNe/UofwYnHOXDEGghNZqw8ejKehQOjXQhyobs0Uf2y/Mrne3jwMoX/16q6/SsgxDeEafEHrWG3oijOIgq/pfQtN0wneaw4KuBC9f/CTZGXpxKEqUgE1eJLd7tlkbfaZh+I0yO/rHuLmKHklhHhWN+DxgdS1xr2wxJ+DeCWQeMaVsH1dX0bIRME5bC6tQfhk3nCPw46iLrjkNP+Pf6U1Iv/T/t2I4ljNcyimmeTIvHlUA4A/rQ5kBhBmNHGgqcdpgVqyory5a6NEPAVaaCUd94qeUYuTg9WgP4yO0si5xwpvX0hqqjpAcjtuA8x76AiusAiuBL1a90L40kLk4kx+nDrmndtLPLXCyC19M6AAAAA=", "csc": "data:image/webp;base64,UklGRlgOAABXRUJQVlA4IEwOAAAQZQCdASoAAQABPp1InkulpCahpHOreNATiWllRZ3hCcFOEKBdQ+cpG9MOplj3IivmfkW+c/5/bB/n////R9PbSf37bBXq3l76D/dVjTBqlPNiS4fK3/hLZksXNxOMVXVOp3+OCE/ukjCkblBw64jXJZLlBPSodnX42duXGpFluju7Q1KJ/8A29hKi0dzkJ4pkYwG0x2KJmKN34mpQt1x/klrr4f96TQV9QWdDPbLih4AewuMQkgtT7rygbr3YqZQ1dkJeWFRvSkksAgK3QSkNLub25HdnwqS7PNWr/Ielp1ziW3Jn6+JAHvYb+sN22dtD7xw6a8moAuXESCSTidjtXYf66of+4StNe2o5rhIzs/IvlylMNHzChuyuUTW5Wq4cLfMUN2vbJdugYCOJAtpwe6kaUGOiBgU60lYNrEqyjKWUFXJRYwm81RL2KtjHkXesh6orhW4BJyalhr8OBlSA2yBymlCUo7pEvN3vGHzsJo8o6LvSDWrInPDQWLK3N4K+4NkCB9Rl6JDgET3X6eM3Tx8RWX+neDxQW9uTRY8pz9hLtoe7dH+sfhSClb1h/Q2UJL75iGcmmZp1yPOxAPi+5wfQG7ZQvnSAJA3zb1nPw7VBIYtUbi8wDES6y5JZX/ezfxd5i2NJuUyuFRG5X6THOqGjvv81rjbpSRm2y9x14xp0ui02YflapZ2IdqfBoz3u6Vr2ucZTBh5gLeLb0tUJnbRkMY4SEy7Re6pLabZMjVv344Td0EhfnxFVbCg3jpqZIeRGUJrpfi1yMEtb5APgqzjJ7svZxmbEdjNjKVpfD4rpTrmH0gYZyj83rxlAj+5yNucw820/NKSppneCY3b4y0dbqylqPkAFV0F2NDAObMG+YZWGtvAPraToyIk+HIt8ZSxJ7Oy+vOwJqAdxA+omNtcl4b5mpdWUBB0nudWyeVEaCSPSQtPUy1dkSb7E3UihjJOh4iI65mCkRK/y8P/QJSKYWYhXABnLOuJrX2D+2jvVUzVPLzn3I2moRljoGHRbTWYKwDYr17hLEy6acVMfyC2v8Nf+X3CmxXe0kPPKHrGLv7u8VI0QBtKpyldSuhAAAP7mojEvF8gUXlTiCMbpgFhwpQ0J4svum5EMZLB6rUoOveEr24b2znFXBibrsDlA9R54zPu2TDoiYfhGuxOQz/2B8YRdycp2T7KZ41CFo0zE6+qYAQkRP3kHEM97/tNmUTCN6cxfM9WG94n4AjM+mk4K94mz9nvG0wny8bnGJhX/c4lqoOrma4mHHpZ/u4xUbbiT/+RTudRAYtx1FpwT8+Q8RcxK+/1WpU+m2zHqyCJHwSsL5qdEOyC3rLXqTWfLaHj+JnHYL8Eo/cmWdjNMw6Kop0TEQGQkR8QOBSbVCPvu+ONRzLKvo0ceZD5qeW+ZiY7oJr3y430WYj8ud83q1rBEbFPzLpJftt+0rzpqr1rrrvlrtpw6SXUgodefubNvIehXSr0oihSe7uXbWNwmv7Onp6BnR673QMKN+Fuh9Ph95Nj2KIBJ4IksTs9jizYIXZ9aeHwXpWL1XRPZAglfJvI4zXnajYlr6GuPDEn2vJZXeSq5PmjBQrnPJMlRaj3wfGTF4YFx8ZLsIDIImRMrZvwvKn/OH4zw5LntUMT/oUEE4u7u4xCKk+fj9yS7fZSbnO/n5PTi/1ieMCIQZctoH4skRfB1HZxdXxaKg/1mGnLdb8k1qCQnbwh68u0kJwP3aQ0UyB9NZatlx3nNZ1z0OPdScZs4VCagY2FXggAdNl6401LVw8g5aO4p/6U7tz7m8s3+VhfQlrUq57pHOsbd0fJBzAjv8iqaAWdHxSuUx7llQkfm/60xqWJP/n2u1+AXYSLHE/OPkHxcYR+LRvo4sY2hmUYHJDagRLaxpT7LfKF3mQyThI8D12/bFHJ6EWImtXw9L96n2XG0in3Bh9gNaBuq5mo9ckrDTVkfIbgPb8zUJ8F5afUlkFvMjARjxKjFloWPADtf+eW+ZmMIhQaFCY8FdXYfdtGH9rHQDLqmLxF9okfNiojdyZZ6YdltlsW9kGVC+ZzqiuNQCpD3+TNsH4dQpftn9kURlEs7Hv5R4qqG7F8CVNF4Z4T3blqUCty+Lrs7+GqeFp4/wK0l8W546orTuIsRbDWPm4I6WC+f0zNQDM7ALUnAtkR4m6a3CvpKOKtH9e9TR72N4DyDjRD2nZiOh32+VxCYU/JT1BB4JEKrQkCsPeK5LvU+lCWV9fgzbdz4uGxz8WkExg4WeKSP58h7bGdKGM6uNUuRRIky7UXKju0Jt1ecmz9HPat4jmbnCfOC9AiSc/LruZTF736OMWrkp2m5uhe+uvsyKaBvtKUXFgmdEF0KmMSrL17DfEOYjYf+ZF+C3/r2oC6sUTy9ungMDLUD/zkCiyMrHHPMJYN3I1nhxxxZdZ7EhkgkwGgdB3dFL4P9gCeQRjIEK27NMb413uTAdpyZ32EKp/hiu9HSR6U6Dr0hZbHpWbbcMJM2vG1IHQstTdpFQwZRnitspCOEswNu7IE6nLZn2dAkriRjKbDtUhQTIwJ1MZOAdxjkTaBkJmp+v863eTZ7Eikcf+z5Q+UfF0vTGCRh1dazKnC1jkjxzYwyyhSO5FSZMxZ037G5jdS9YUiCvW9nICAdiie9YU1Dws88KI704nB3zBpwM8kbcLAzLv74EHwGKzep9BPVVJHbfvP59M3nPHlxuKaIBFpm7V9+ew2A+cn4s7/rJWTW/qIlALpDOXXerqdU/KESlNEaaDmAdw2fdzpdMMcpS7BJe4dBVgdeT2b1q2C1aaKfiqLpEAWBlXeQx5wNN72pQl1hKREMUfXoAJfEajbVeFbcToAuraT9yZ539oBUwfmugsKfvURk7vL6fksiqIDAPi+wBG0O/3Gu9RO8sL7GyDDICX+FzR9N2b1Y0RfK1ypR12Ve2xvTZ0psolS1i/Nux52XsUBgHGvIa2INeaKIbSsqD0iXvGsuWpEa3kDMyFFCCwvztuK/qn2y5d2jC4hoaFsO2DC66Fp/bIldm73aP4RRBT9y+Ufz5o3fqtnqLa/jO6M/LxZkAXR1KZLf5oFxp/rPQWaV3BsaqK4+5vR3XALwz1qm9zrZnUAFJaTAOWMucLieeRXQdYEAF3zMIXWPtfZGQbQZZg5i4luN9cndtgeyaxI+RYHKeQtsFPd8Qj/YD7a59QESTyJK0UpuGth6L+l4NKeva2BdLMsHociqui53KtIEPaBUdH6vE4AtFXj39ECH2USXebgMk9pSy+GrSEeZ29UUkk3K39G+YtOLiYgbGQt4pKR3SiQQkVwin+4V9YU9vJjAyv86ORugH/1U2Vf8yp6pA5uITLrcIHaWT2zKH1XIFTaEz6/Ad6jqo+1KDOTwzjc66o+5+EQDZojVqho2rTckxZOwA1Kbbotw93xybW6fR3hMjmhX8R1hAvHhBkwR/OLroGtnM2xOaMLEdnVTZeITXeIhieXvNGfiVQOSm6i8Ztrg4c9xgR0tRB/nKazTzYJgAIgfwmhVNBHfkhlluW23Tu4xgf4EDil43P3+BCCEEjya4VkZ9IaCEZW6n5fFlApcXu0SEy4aLgn47Dw/DKXPQPtBnskB0cA/vqtvH4u1vwhT6f8fpGq8N4ZGRLSN7OjGskB8n9KZRo2TX8X83LpeKU/+ME5BDRiJDofsKtIpw/WutOVMI0nyZIkYgyQ0QJiUDsBPM/a+Dl70pSUHMQFpNFaiudHB1wjclMJ/qCr6ZsSD3AvdEyFQnmGZChI2nJ3pb7HfFogAHMGcUrgM57pZc2g0iqm78MC5F4RhDUjoidYjHXPE+/3p4TuU5P/xUKNEvAEgr/cKDi9Ga6rk0zw4J01un08NBbJArkpeAZwpxRt7LhRTnbNqK1j/iXobqM5KQLVW0all/7CTRST8hIx8IxTrkEO01yT0uHb1fBrkHG7Lozi9pI7g0X3LTp0AOU0D8AAD282fmAAXUlPww8KJhFwQ9NYxtjoLBtAE+QAD9wwDB9G4iSOXpC0s95cPy/q9IKmfSwHQ4GK2B48m72wQ0oUbce3g+RvmM8TBRYqfg2K4BaDURXcKi6PqA9C5Nb8Uis77thxn/yjjvHhw4eoAgRhq6CvfRB+UO6lq8AgmSjKUHOs7OcnWRFyiVrkXlZrtOyeJmW26EGCn5DmjZQkmtG44xLpLVniLDyR1wWREwL+9ax6gxbfvHuShnctP9PlQBAp0nlMSPioeaqhA7PAA0S9NafPhbP39NXIhVMPPJkNA08SiPmM3pHSbLvSlVZ5GtD1Bbj/FAlrTXyB7jSw6Y7EJ+C+Oir2MPlTy+w1Y9wB5UWGMFhvRExxsuBVxIokV+MGlZ781inJvtrZ86GLLG8DlfyyU537OF4A5OxAVV2vMgyHsRc1A+ZQ9+qJaB8rozYUTKmecqKWO02vC/wwCLZ9w9a5dmVKJnce0ofWoA78D4wMUe13rbfmnhtxCvZo5E36IpxZagNNwsvm9djL1WCZtbFziTMMi/xznciNYSO18vsm41hUc5ti865F/xZtxxYFFGKKOjGKJPlky55mzz0H6fRO6cMB59XlghavdEZvuvPPK0lN8qEXXchNRdyeFKoQjerkc7Yc2D2/c/0YVdJsIxbAx85Y52XF2oHfriJeEqQiBruLAiuyN4t25EOkX6uaQqXbnSGB4eZ+X+S0Arv8Erb6kKzBX41Nq7ocNjBQyjFSYT50o+BJXZ7FYfL0NSZ4q5GBRe+jFO2eKuqCcpFR1HuYVLzmoxJfUyPdyOzZjLkYJiQ4d8WCyBPv8k02fI/YkCoXvhMICDgHYTk7/bsvgC/d6Zv6q7O+mZIGAcuov1kQ1/G/3s08s55sDriGfl52Pvb1RgAiyhzTvnfRocAA=", "csn": "data:image/webp;base64,UklGRpwGAABXRUJQVlA4IJAGAADwNwCdASoAAQABPm00kUckIyIhKJ7LsIANiWZt/YXXJtBi9i8iXw9cLPtI2K/2P7iN3PPn/CnW56JfyA8iWgeSP8gPyv5H3wV1H5a/Rf2J/R/1X3/+f/1AP//6f9sx/2P7D8AB64v8A/3fs8fwD0//X/9P/MfauPjw9f/w9PP9/A1vvz+txRxnixLVPwkP6QwrVjyHhsZAXuy/MWZA6lCP4foJREJ6MuI3j1TPrk6tRX03Oq6/mAc/XftYJjoM6nvLhJs1Zg3J5VzGskNBwm6ktavzdga3Gy/h5kSwvQy6ulro5dMPDpbXg/1GkKY4UeKFAOBQccYEaRB8b9ckedR6yqHKiZjTUAg7ARIwN3booNomHfA9lkw7AiL+HzoI750tDkSAb9Yqn/5Ojiz0KwIrNz31Th72S2u62IOUcSmWZUEe1Qt/bMHstEnUoT4t4Ytd1iDCjdarmmNGJn+/KH4fOgjvwazef9ksCg2haqB6agEHYBwJvv9wNJcyDaJh1dLXRy6YW/KYuA/80/GyDaJh1IwYl1X7jiUyzKgj2WTDpbOxps8/EyDlvpex0tr0PFCLZ2NNnn4mRC8Orpb1Ox5/sXuWTnZzFAAA/k/8/Bpw5u5mM8fLK4z5fGqtetxtn4VjvJK86y6pgyRpNuPKrIkx2wrPpLQPMNXLCvBNuud71qt7VyvxjCzT0YmLioYvM6PEi+ZjO2Hl8bq/XTV0AUyYC5K7XlE1ichkSC8i3MNlBku0mKHCn1sNTU6uyeTD2q2vVRpAlnoP3r9pQZGMROSN5+dTq+Qh0C2sdyBnHd1OEh4FBOFq0JXuNr5Hn+U5ED06PRxZwZ/ZtrDODOBr9dvQrMhnwb9Y+fYrxANEavPSfNQZ8/OO1Gs4seFTHVhYlx35WAZS4Xdvu4IN2IFXBPpdMUsYknlg+9I62ugAfqWic/OMk8/F09uj4WPj853Cyt6CVKPu0DilGJu2Vl/m5Vd4hIAxCPcgA1aRQFw5iNEXlJSLeFY77BynuOgaUh5UFb8H7I4a1xsSUAb3Sfn9EiE//C2q3hqRTNgUWKCHwzzU+/Fjd1aFm0SrzBGpqdujxjLSJnhaAET90t33n6EggeNfQDecYm3UWb9CflJGQCLIjKl9X4osYDqI6j60U7z27x99Z2R642RlXdbmIYs5K1naspvjFLGcYRRv4eUTUb+tZpHJmESM8N/AdmrwGrAtBb3DQ2a1p0h6b8P8+4kLMsDIdppNQoGk2K1SSg5qYkkf0DZ4TDxDXRa9MjFeHS6FS1xYn7eiGbe0tr6XI6G6EMGpQtvTq3vCzvhty8ysGYqP3OlUG9vTyVnMXhNOg022COjFyfGcFOjt2ii40RlRlNbtgCRcvJCVfABnjbsqvtpWnuDJ1zA8V59eYkQxktVwTyDy+mc0vnG9iu8SZvlCkBjdYIrVuNSqXvh+WoTOjknRseGHi2itlTZXDZwYmWIxG10dAAgzNa9YW+ALxr576c2uk0oP5onvJEAfuCedyl03IMQVIeLz179kI8QeLWLJHG+9vw1/gigXQhLKl3L6D6a/nNl9mh6YYLe6y3MhRqe85yBJlBZS0HVZNCWaDhmx8pD6fh/N63T2wp1eg7NIR5myaYfKZ7WQ6BKoN3hbJsJYu9KaZRPijBvy3J1F0oRM4EZ6iiAV5lDHKBNndaLdiAjj9ht+NUdD0cBeGeDXVDp7XTRk3N9VHqiE05nKOWsC13F+bVqrv1Kkx8Uk2woxtGBiCARVpyot4Caw40agj+KuinqjAdU0fvyAx8gRxrC4jxn0LOu5MeMJ0johbxNTTWiwy+sUOWYS16ZWw/EzKCnYxni8+Zwbpw3lsE60s+7NhgqgBg2r/uqdVQvOyRpEUjx5T8U6blpYu+H0kXcIZLz1QiCenCc2LnOe6M0blOgCpqbEBfU1X3M8cbJeSZJAi1m0IXScdFefsqxuZid8BvhpHkWpDnPUKGR9zcwzYsj2obJWyCVet2gfoRAdy9vrhMx4bVMYIxNJ4TO4hUE3TWDEQlwfamNLQLJYx7OnvqrWm7hXVnQNYxaQij1KJZx/3IAEAageMvnpkc4XLy3DFerfFV/r+RiPYoSePfRZYD4zjVwOQsw2IcygftH88Mnxf0R/EnDwnHqfDRGvJmj027y83Uz1T3Ul3pFRTBoqwLzUHHMF2eu5NhJwTSkgD3vxF1ZSHStsnQmH5lCF7OKl2wOuc5XTlJoxbCYA+ErDaTQKAAA="};
function bkReal(kind){const k={concrete:'cn',plaster:'pl',tin:'cs'}[kind];if(!k)return null;const cl=[];const mk=(src,srgb)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=srgb?'#b0a890':'#8080ff';x.fillRect(0,0,256,256);const t=texCrisp(new THREE.CanvasTexture(c));t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;const L=[];cl.push(L);const im=new Image();im.onload=()=>{x.drawImage(im,0,0);t.needsUpdate=true;for(const q of L)q.needsUpdate=true;};im.src=src;return t;};return {t:mk(BPBR_SRC[k+'c'],1),n:mk(BPBR_SRC[k+'n'],0),cl};}
function bkTex(kind){if(BKM[kind])return BKM[kind];{const rl=bkReal(kind);if(rl)return BKM[kind]=rl;}const N=128,cv=document.createElement('canvas');cv.width=cv.height=N;const cx=cv.getContext('2d'),H=new Float32Array(N*N);let sd=kind.length*7919+13;const rn=()=>(sd=(sd*1664525+1013904223)>>>0)/4294967296;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v=0;if(kind==='tin')v=.5+.5*Math.sin(x/N*Math.PI*2*10)+rn()*.08;else{v=rn()*.5;if(kind==='concrete'&&(x%32===0||y%32===0))v-=.5;}H[y*N+x]=v;}
  for(let pass=0;pass<(kind==='tin'?0:2);pass++){const C=H.slice();for(let y=0;y<N;y++)for(let x=0;x<N;x++)H[y*N+x]=(C[y*N+x]*2+C[((y+1)%N)*N+x]+C[((y+N-1)%N)*N+x]+C[y*N+(x+1)%N]+C[y*N+(x+N-1)%N])/6;}
  const im=cx.createImageData(N,N),nm=document.createElement('canvas');nm.width=nm.height=N;const nx=nm.getContext('2d'),ni=nx.createImageData(N,N);
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=y*N+x,v=H[i],dx=H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N],dy=H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x],k=kind==='tin'?.6:1.4;let a=-dx*k,b=-dy*k,l=Math.hypot(a,b,1);a/=l;b/=l;const c=1/l,j=i*4;
    ni.data[j]=(a*.5+.5)*255;ni.data[j+1]=(b*.5+.5)*255;ni.data[j+2]=(c*.5+.5)*255;ni.data[j+3]=255;const g=kind==='tin'?150+v*70:170+v*70-(kind==='plaster'&&y>N*.8?18:0);im.data[j]=g;im.data[j+1]=g;im.data[j+2]=g;im.data[j+3]=255;}
  cx.putImageData(im,0,0);nx.putImageData(ni,0,0);const t=texCrisp(new THREE.CanvasTexture(cv)),n=texCrisp(new THREE.CanvasTexture(nm));for(const q of [t,n]){q.wrapS=q.wrapT=THREE.RepeatWrapping;}t.colorSpace=THREE.SRGBColorSpace;return BKM[kind]={t,n};}
const PENN_M=new Map(),BKMAT=new Map(),BKTEXR=new Map(),YARD_C=new Map(),FACADE_C=new Map(),MEROOF_C=new Map(),BLD_SLAB_C=new Map(),BLD_TB_M=new Map(),BLD_FL_M=new Map();
let BKM_DK=null,BLD_POLE_G=null,BLD_POLE_M=null,BLD_TB_G=null;
function bkMat(kind,col,rep,vc){const mk=kind+'|'+col+'|'+rep+(vc?'|v':'');let mat=BKMAT.get(mk);if(mat)return mat;
  const rk=kind+'|'+rep;let tr=BKTEXR.get(rk);
  if(!tr){const T=bkTex(kind);if(rep===1){tr={t:T.t,n:T.n};}else{const t=texCrisp(T.t.clone()),n=texCrisp(T.n.clone());if(T.cl){T.cl[0].push(t);T.cl[1].push(n);}t.needsUpdate=n.needsUpdate=true;t.repeat.set(rep,rep);n.repeat.set(rep,rep);tr={t,n};}BKTEXR.set(rk,tr);}
  const ns=kind==='tin'?1.15:1.0;
  mat=new THREE.MeshStandardMaterial({color:col,vertexColors:!!vc,map:tr.t,normalMap:tr.n,normalScale:new THREE.Vector2(ns,ns),roughness:kind==='tin'?.48:(kind==='concrete'?.90:.95),metalness:kind==='tin'?.52:0});
  BKMAT.set(mk,mat);return mat;}
// Roof survey (view only): a 15x15 grid of downward rays over the building BODY (largest child, never the kit / flag) tells where the real roof is.
// The old code took the top of the body's bounding box, which for the factory is the chimney tops: the parapet frame and every roof prop then hung in the air up there.
// Cached per kind + look (the model never changes). flatY = height of the highest sizeable flat roof (null: saw-tooth / pitched, no props there); roofY = what the guard measures against.
const ROOFC={};
function bldRoof(e,o,P){const key=e.kind+(o.userData.meWall?'m':'w');let r=ROOFC[key];if(r)return r;
  const fl=o.userData.parts&&o.userData.parts.flag,sz=new THREE.Vector3(),pv=o.userData.parts?Object.values(o.userData.parts):[];let body=null,bv=0,bb=null;
  let mainBody=null,mv=0,mq=null;
  for(const c of o.children){if(c===P||(fl&&c.children&&c.children.includes(fl)))continue;// not the kit or the flag
    if(pv.includes(c)&&c!==o.userData.parts.main)continue;// not the dish/crane parts
    const q=new THREE.Box3().expandByObject(c);if(!isFinite(q.max.y))continue;q.getSize(sz);const v=sz.x*sz.y*sz.z;if(c===o.userData.parts.main){mainBody=c;mq=q;mv=v;continue;}// the slab (its flag pole made it the 'biggest' on every modelled building) only counts when it is all there is (code-built depot etc.)
    if(v>bv){bv=v;body=c;bb=q;}}
  if(!body&&mainBody){body=mainBody;bb=mq;}
  if(!body)return null;
  if(!r){const N=15,rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),pt=new THREE.Vector3(),nm=new THREE.Vector3(),cells=[],ys=[];o.updateMatrixWorld(true);
    for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=bb.min.x+(i+.5)/N*(bb.max.x-bb.min.x),z=bb.min.z+(j+.5)/N*(bb.max.z-bb.min.z);rc.set(pt.set(x,bb.max.y+4,z),dn);const h=rc.intersectObject(body,true)[0];
      if(!h){cells.push(null);continue;}const up=h.face?nm.copy(h.face.normal).transformDirection(h.object.matrixWorld).y>.9:false;cells.push([h.point.y,up]);ys.push(h.point.y);}
    ys.sort((a,b)=>a-b);const p85=ys.length?ys[Math.min(ys.length-1,Math.floor(ys.length*.85))]:BH[e.kind]/BSC,bins={};let tot=ys.length;
    for(const c of cells)if(c&&c[1]){const k=Math.round(c[0]);bins[k]=(bins[k]||0)+1;}
    let fy=null,best=-1;for(const k in bins){if(bins[k]>=Math.max(6,tot*.18)&&+k>best&&+k>6){best=+k;fy=+k;}}
    r=ROOFC[key]={N,cells,bb,flatY:fy,roofY:fy!=null?fy:p85};}
  return r;}
// is there flat roof (at the flat roof height) under x,z and a small margin around it?
function roofFlatAt(R,x,z,m){if(!R||R.flatY==null)return false;const bb=R.bb,N=R.N;for(const [a,b] of [[0,0],[m,0],[-m,0],[0,m],[0,-m]]){const i=Math.floor((x+a-bb.min.x)/(bb.max.x-bb.min.x)*N),j=Math.floor((z+b-bb.min.z)/(bb.max.z-bb.min.z)*N);if(i<0||j<0||i>=N||j>=N)return false;const c=R.cells[j*N+i];if(!c||!c[1]||Math.abs(c[0]-R.flatY)>1.3)return false;}return true;}
function roofKit(e,o,P){const h=e.size/2,k=e.kind,BP=basePal(e),rf=bkMat('concrete',BP.rf,2),pl=bkMat('plaster',BP.pl,2),tin=bkMat('tin','#8c9096',2),dk=BKM_DK||(BKM_DK=new THREE.MeshStandardMaterial({color:0x2c2e2b,roughness:.62,metalness:.38}));
  let R=null;try{R=bldRoof(e,o,P);}catch(_){}const top=R&&R.flatY!=null?R.flatY:null;if(R)o.userData.roofY=R.roofY;o.userData.roofFlat=top!=null;
  if(o.userData.meWall)return;// Middle Eastern HQ/barracks/factory: meRoofKit already put real-roof clutter and the compound wall on this building (no second set)
  const G2=new THREE.Group();P.add(G2);let pid=0;const ub=rotG('unit_box',()=>new THREE.BoxGeometry(1,1,1));
  const bx=(w,hh,d,x,y,z,m,ry)=>{const q=new THREE.Mesh(ub,m);q.scale.set(w,hh,d);q.position.set(x,y,z);if(ry)q.rotation.y=ry;q.castShadow=q.receiveShadow=true;q.userData.pid=pid;G2.add(q);return q;};
  const cy=(r1,r2,l,x,y,z,m,sg)=>{const q=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,l,sg||10),m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;q.userData.pid=pid;G2.add(q);return q;};// userData.pid: meshes of one roof prop share an id (the guard in orch/bldfix.mjs measures a prop by its lowest mesh)
  const w=h*.78,ok=(x,z,m)=>top!=null&&roofFlatAt(R,x,z,m);
  // parapet frame only when the roof really is flat all round it; props only where a flat roof really is under them
  if(top!=null&&ok(-w,-w,1)&&ok(w,-w,1)&&ok(-w,w,1)&&ok(w,w,1))for(const sd of [-1,1]){bx(w*2,1.6,1.1,0,top+.8,sd*w,rf);bx(1.1,1.6,w*2,sd*w,top+.8,0,rf);}
  const r=((e.x|0)*31+(e.y|0)*17)&255,rn=i=>((r*(i+3)*2654435761)>>>0)/4294967296;
  for(let i=0;i<3;i++){const x=-w*.6+i*w*.55,z=-w*.45+rn(i)*w*.5;if(!ok(x,z,3))continue;pid++;bx(4.2,2.6,3.2,x,top+1.3,z,tin);bx(3.4,1.6,.2,x,top+1.5,z+1.65,dk);}
  {const x=w*.45,z=-w*.35;if(ok(x,z,2.5)){pid++;for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])bx(.4,2.2,.4,x+a*1.3,top+1.1,z+b*1.3,dk);cy(2.1,2.1,3.4,x,top+3.9,z,tin,14);cy(.2,1.8,.9,x,top+6.1,z,tin,14);}}
  {const x=-w*.55,z=w*.5;if(ok(x,z,3)){pid++;const dsh=cy(2.4,.3,.7,x,top+3.4,z,tin,14);dsh.rotation.set(.9,.5,0);cy(.15,.15,3,x,top+1.5,z,dk,6);}}
  for(let i=0;i<2;i++){const x=w*.2+i*3,z=w*.45;if(!ok(x,z,1.5))continue;pid++;cy(.12,.12,9+i*4,x,top+4.5+i*2,z,dk,5);bx(2.6,.15,.15,x,top+7+i*3,z,dk);}
  if((k==='hq'||k==='factory')&&ok(w*.1,-w*.1,4)){pid++;bx(5,3,5,w*.1,top+1.5,-w*.1,pl);bx(5.4,.5,5.4,w*.1,top+3.2,-w*.1,rf);}
  pid=-1;// ground yard wall meshes: no prop id (each one checked on its own)
  const RR=h+(k==='hq'?30:22),gate=7,seg=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(-(z1-z0),x1-x0);bx(L,.5,1.7,(x0+x1)/2,5.2,(z0+z1)/2,rf,a);return bx(L,5,1.1,(x0+x1)/2,2.5,(z0+z1)/2,pl,a);};
  const post=(x,z)=>bx(2.2,6.4,2.2,x,3.2,z,rf);
  o.userData.rings=(o.userData.rings||0)+1;// ONE yard wall, on the ground
  const yk=BP.style+'|'+(BP.fac||'')+'|'+k+'|'+RR;
  let yg=YARD_C.get(yk);
  if(yg){const m=mesh(yg);m.userData.pid=-1;m.userData.noMerge=1;P.add(m);}
  else{const n0=P.children.length;if(baseYard(e,o,P,RR,gate,BP)){const ym=P.children[P.children.length-1];if(yk&&P.children.length>n0&&ym&&ym.geometry){YARD_C.set(yk,typeof gcKeep==='function'?gcKeep(ym.geometry):ym.geometry);ym.userData.noMerge=1;}}else{// 'me' family keeps the plaster yard wall; soviet / west draw their own merged yard (11c-bases)
  seg(-RR,-RR,RR,-RR);seg(-RR,-RR,-RR,RR);seg(RR,-RR,RR,RR);seg(-RR,RR,-gate,RR);seg(gate,RR,RR,RR);
  for(const [x,z] of [[-RR,-RR],[RR,-RR],[-RR,RR],[RR,RR],[-gate,RR],[gate,RR]])post(x,z);
  bx(gate*2+2.2,1.2,2.2,0,6.4,RR,rf);}}}
// DE-BLOCK slice 7: facade detail — dark window recesses with lintel+sill, a door and a wall lamp on each wall of HQ/barracks/factory/depot (view only)
function _facMerge(list){const b0=window.BKFW.g,P0=b0.attributes.position,N0=b0.attributes.normal,ix=b0.index?b0.index.array:null;
  const nv=P0.count,ni=ix?ix.length:nv,cnt=list.length,P=new Float32Array(cnt*ni*3),N=new Float32Array(cnt*ni*3);let off=0;
  for(let k=0;k<cnt;k++){const [w,h,d,px,py,pz]=list[k];for(let i=0;i<ni;i++){const v=ix?ix[i]:i,o=(off+i)*3;P[o]=P0.getX(v)*w+px;P[o+1]=P0.getY(v)*h+py;P[o+2]=P0.getZ(v)*d+pz;N[o]=N0.getX(v);N[o+1]=N0.getY(v);N[o+2]=N0.getZ(v);}off+=ni;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.computeBoundingBox();g.computeBoundingSphere();return typeof gcKeep==='function'?gcKeep(g):g;}
function facadeKit(e,o,P){if(!window.BKFW){window.BKFW={g:rotG('unit_box',()=>new THREE.BoxGeometry(1,1,1)),w:new THREE.MeshStandardMaterial({color:0x141e26,roughness:.16,metalness:.55,envMapIntensity:1.25}),t:new THREE.MeshStandardMaterial({color:0x8d8776,roughness:.92,metalness:0}),l:new THREE.MeshBasicMaterial({color:0xffd9a0})};}
  const fac=(typeof G!=='undefined'&&G&&G.teams&&G.teams[e.team]&&G.teams[e.team].fac)||'';
  const fk=e.kind+'|'+fac+'|'+(e.size|0)+'|'+(o.userData.meWall?1:0)+'|'+(MODELS.ready?1:0);
  let cached=FACADE_C.get(fk);
  if(cached){for(const [geo,mat] of cached){const q=new THREE.Mesh(geo,mat);q.name='facadeKit';q.userData.noDepth=true;q.userData.noMerge=1;P.add(q);}return;}
  let bb=null,bv=0,body=null;const fl=o.userData.parts&&o.userData.parts.flag,sz0=new THREE.Vector3();for(const c of o.children){if(c===P||(fl&&c.children&&c.children.includes(fl)))continue;const q=new THREE.Box3().expandByObject(c);if(!isFinite(q.max.y))continue;q.getSize(sz0);const v=sz0.x*sz0.y*sz0.z;if(v>bv){bv=v;bb=q;body=c;}}if(!bb){FACADE_C.set(fk,[]);return;}
  if(!isFinite(bb.max.y)||bb.max.y<8){FACADE_C.set(fk,[]);return;}const sx=bb.max.x-bb.min.x,sz=bb.max.z-bb.min.z,hy=bb.max.y,cx=(bb.max.x+bb.min.x)/2,cz=(bb.max.z+bb.min.z)/2;if(sx<10||sz<10||sx>400){FACADE_C.set(fk,[]);return;}
  const F=window.BKFW,by=Math.max(5,hy*.5),bw=[],bt=[],bl=[];
  const rc=new THREE.Raycaster(),ro=new THREE.Vector3(),rd=new THREE.Vector3(),wallAt=(x,y,z,dx,dz)=>{try{ro.set(x+dx*3,y,z+dz*3);rd.set(-dx,0,-dz);rc.set(ro,rd);rc.near=0;rc.far=4.1;const h=rc.intersectObject(body,true);return h.length>0&&h[0].distance>=2;}catch(_){return true;}};
  for(const [ax,sg] of [[0,1],[0,-1],[1,1],[1,-1]]){const L=ax?sz:sx,n=Math.max(2,Math.floor(L/13)),off=ax?(sg>0?bb.max.x:bb.min.x):(sg>0?bb.max.z:bb.min.z);
    for(let i=0;i<n;i++){const u=(i+.5)/n*L-L/2;if(ax===0&&sg>0&&Math.abs(u)<5)continue;const x=ax?off+sg*.12:cx+u,z=ax?cz+u:off+sg*.12;
      if(!wallAt(x,by,z,ax?sg:0,ax?0:sg))continue;
      const ww=ax?.5:5,wd=ax?5:.5;bw.push([ww,3.4,wd,x,by,z]);bt.push([ax?.9:6.4,.55,ax?6.4:.9,x+(ax?sg*.2:0),by-2,z+(ax?0:sg*.2)]);bt.push([ax?.9:6.4,.55,ax?6.4:.9,x+(ax?sg*.2:0),by+2,z+(ax?0:sg*.2)]);}}
  if(wallAt(cx,3.3,bb.max.z,0,1)){bw.push([5.5,6.5,.6,cx,3.3,bb.max.z+.15]);bt.push([7,.7,1.2,cx,6.8,bb.max.z+.3]);bl.push([.9,.9,.5,cx+4.6,7.6,bb.max.z+.35]);}
  cached=[];for(const [arr,mat] of [[bw,F.w],[bt,F.t],[bl,F.l]])if(arr.length)cached.push([_facMerge(arr),mat]);
  FACADE_C.set(fk,cached);
  for(const [geo,mat] of cached){const q=new THREE.Mesh(geo,mat);q.name='facadeKit';q.userData.noDepth=true;q.userData.noMerge=1;P.add(q);}}
// DE-BLOCK slice 3: tyre tracks out of the gate, scattered rocks and debris round the base (view only, shared geometry/material)
let BKTRK=null,BKROCK=null;
let BKAO=null,BKOIL=null,BKBLO=null,BKSCR=null;
function _vcGeo(src,col){const g=src.clone(),n=g.attributes.position.count,c=lin(col),a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(a,3));return typeof gcKeep==='function'?gcKeep(g):g;}
function groundKit(e,o,P){const h=e.size/2,R=h+(e.kind==='hq'?30:22),up=rotG('unit_plane',()=>new THREE.PlaneGeometry(1,1)),ub=rotG('unit_box',()=>new THREE.BoxGeometry(1,1,1));
  if(!BKTRK){const c=document.createElement('canvas');c.width=64;c.height=256;const x=c.getContext('2d');x.clearRect(0,0,64,256);for(const cx0 of [14,50]){for(let y=0;y<256;y+=5){x.fillStyle='rgba(52,40,26,'+(.38+Math.random()*.22)+')';x.fillRect(cx0-7,y,14,3);}x.fillStyle='rgba(60,46,30,.28)';x.fillRect(cx0-7,0,14,256);}
    const t=texCrisp(new THREE.CanvasTexture(c));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;BKTRK=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,fog:true});}
  if(!BKROCK){const g=new THREE.IcosahedronGeometry(1,1),pa=g.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),n=1+.28*Math.sin(x*3.1+z*2.3)*Math.cos(y*2.7+x)+.12*Math.sin(z*7.7+y*5.1);pa.setXYZ(i,x*n,y*n*.62,z*n);}g.computeVertexNormals();const cs=['#8d8573','#a39984','#776f60'];BKROCK={g:cs.map(c=>_vcGeo(g,c)),b:cs.map(c=>_vcGeo(ub,c)),m:bkMat('concrete','#ffffff',1.5,true)};g.dispose();}
  const r=((e.x|0)*131+(e.y|0)*71+e.kind.length)&1023,rn=i=>{const q=Math.sin((r+1)*(i+1)*12.9898)*43758.5453;return q-Math.floor(q);};
  const G3=new THREE.Group();P.add(G3);
  // two curved tyre-track ribbons from the gate toward the front
  for(let k=0;k<2;k++){const L=70+k*30,w=5.5,bend=(rn(k+40)-.5)*30,pl=new THREE.PlaneGeometry(w,L,1,8);pl.rotateX(-Math.PI/2);const pp=pl.attributes.position,uu=pl.attributes.uv;for(let i=0;i<pp.count;i++){const t=(pp.getZ(i)+L/2)/L;pp.setX(i,pp.getX(i)+bend*t*t);pp.setZ(i,pp.getZ(i)+L/2+R);uu.setY(i,uu.getY(i)*L/40);}
    const m=new THREE.Mesh(pl,BKTRK);m.position.set((k?-1:1)*(k?4:2),.35,0);m.renderOrder=2;G3.add(m);}
  // rocks: 3 clusters, bigger ones outside the wall (single shared vertex-coloured material -> 1 merged draw call)
  const nr=9+(rn(3)*6|0);for(let i=0;i<nr;i++){const a=rn(i)*6.283,d=R+14+rn(i+9)*60,sx=1.3+rn(i+20)*3.6,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<14&&z>0)continue;
    const m=new THREE.Mesh(BKROCK.g[i%3],BKROCK.m);m.scale.set(sx,sx*(.8+rn(i+30)*.6),sx*(.8+rn(i+50)*.5));m.position.set(x,sx*.22,z);m.rotation.y=rn(i+60)*6.3;m.castShadow=false;m.receiveShadow=true;m.userData.noDepth=true;G3.add(m);}
  // contact AO under/around the compound + oil stains (view only)
  if(!BKAO){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');let g=x.createRadialGradient(64,64,10,64,64,64);g.addColorStop(0,'rgba(20,14,8,.55)');g.addColorStop(.62,'rgba(34,26,16,.32)');g.addColorStop(1,'rgba(40,30,18,0)');x.fillStyle=g;x.fillRect(0,0,128,128);
    const t=texCrisp(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;BKAO=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,fog:true});
    const c2=document.createElement('canvas');c2.width=c2.height=64;const y=c2.getContext('2d');g=y.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(12,10,8,.7)');g.addColorStop(.7,'rgba(20,16,12,.35)');g.addColorStop(1,'rgba(20,16,12,0)');y.fillStyle=g;y.fillRect(0,0,64,64);
    const t2=texCrisp(new THREE.CanvasTexture(c2));t2.colorSpace=THREE.SRGBColorSpace;BKOIL=new THREE.MeshBasicMaterial({map:t2,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,fog:true});}
  {const ao=new THREE.Mesh(up,BKAO);ao.scale.set(R*2.7,R*2.7,1);ao.rotation.x=-Math.PI/2;ao.position.y=.3;ao.renderOrder=1;G3.add(ao);
   for(let i=0;i<5;i++){const s=3+rn(i+90)*5,m=new THREE.Mesh(up,BKOIL);m.scale.set(s,s*(.7+rn(i+95)*.6),1);m.rotation.x=-Math.PI/2;m.rotation.z=rn(i+99)*6.3;const a=rn(i+101)*6.283,d=h*(.9+rn(i+105)*.9);m.position.set(Math.cos(a)*d,.38,Math.abs(Math.sin(a))*d+4);m.renderOrder=3;G3.add(m);}}
  // DE-BLOCK slice 6: macro ground blotches (dust/dark soil) + dry scrub clumps (one shared texture/material each -> 2 merged draw calls instead of 6)
  if(!BKBLO){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g0=x.createRadialGradient(32,32,2,32,32,32);g0.addColorStop(0,'rgba(255,255,255,.34)');g0.addColorStop(.6,'rgba(255,255,255,.16)');g0.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g0;x.fillRect(0,0,64,64);const t=texCrisp(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;
    BKBLO={g:['#c4aa78','#463624','#968a64'].map(q=>_vcGeo(up,q)),m:new THREE.MeshBasicMaterial({map:t,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,fog:true})};
    const g=new THREE.IcosahedronGeometry(1,0),pa=g.attributes.position;for(let i=0;i<pa.count;i++)pa.setY(i,pa.getY(i)*.55);g.computeVertexNormals();BKSCR={g:['#6b6a3c','#8a7a47','#5a5530'].map(q=>_vcGeo(g,q)),m:new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,metalness:0})};g.dispose();}
  for(let i=0;i<9;i++){const s=(14+rn(i+120)*26),m=new THREE.Mesh(BKBLO.g[i%3],BKBLO.m);m.scale.set(s,s*(.6+rn(i+125)*.7),1);m.rotation.x=-Math.PI/2;m.rotation.z=rn(i+130)*6.3;const a=rn(i+135)*6.283,d=R*(.5+rn(i+140)*1.5);m.position.set(Math.cos(a)*d,.31,Math.sin(a)*d);m.renderOrder=1;G3.add(m);}
  for(let i=0;i<8;i++){const a=rn(i+150)*6.283,d=R+8+rn(i+155)*45,cx=Math.cos(a)*d,cz=Math.sin(a)*d;if(Math.abs(cx)<14&&cz>0)continue;for(let k=0;k<3+(rn(i+160)*3|0);k++){const sc=.9+rn(i*7+k)*1.5,m=new THREE.Mesh(BKSCR.g[(i+k)%3],BKSCR.m);m.scale.set(sc*1.3,sc,sc*1.3);m.position.set(cx+(rn(i*5+k+170)-.5)*5,sc*.3,cz+(rn(i*5+k+180)-.5)*5);m.rotation.y=rn(i+k)*6.3;m.castShadow=false;m.userData.noDepth=true;G3.add(m);}}
  // debris by the wall: broken blocks, tyres, scrap sheets (shares BKROCK material -> merges with rocks)
  for(let i=0;i<7;i++){const a=rn(i+70)*6.283,d=R+3+rn(i+80)*10,x=Math.cos(a)*d,z=Math.sin(a)*d;if(Math.abs(x)<12&&z>0)continue;const m=new THREE.Mesh(BKROCK.b[(i+1)%3],BKROCK.m);m.scale.set(1.2+rn(i)*2,.5+rn(i+5)*.9,1+rn(i+9)*2);m.position.set(x,.35,z);m.rotation.set((rn(i+11)-.5)*.5,rn(i+12)*6.3,(rn(i+13)-.5)*.5);m.castShadow=false;m.receiveShadow=true;m.userData.noDepth=true;G3.add(m);}}
// Smooth-first: every building's prop kit (sandbags, crates, rocks, scrub, decals...) was ~40 draw calls per building. Merge all static
// meshes under the kit group that share a material into ONE mesh each (view only; same pixels, far fewer draw calls).
const KIT_KEEP=/rotor|prop|flag|dish|crane|gun|turret|radar|anim/i;
function mergeKit(P){P.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(P.matrixWorld).invert(),M=new THREE.Matrix4(),groups=new Map();
  const kept=o=>{for(let q=o;q&&q!==P;q=q.parent)if(KIT_KEEP.test(q.name||'')||(q.userData&&(q.userData.anim||q.userData.noMerge)))return true;return false;};
  P.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material)||!o.visible||o.morphTargetInfluences||!o.geometry||!o.geometry.attributes.position||!o.geometry.attributes.normal||kept(o))return;
    const g=o.geometry,names=['position','normal','uv','color'].filter(n=>g.attributes[n]);if(names.includes('uv')&&!o.material.map)names.splice(names.indexOf('uv'),1);if(names.includes('color')&&!o.material.vertexColors)names.splice(names.indexOf('color'),1);
    const key=o.material.uuid+'|'+names.join(',')+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+o.renderOrder+'|'+o.layers.mask;let L=groups.get(key);if(!L){L={mat:o.material,names,items:[]};groups.set(key,L);}L.items.push(o);});
  const okM=o=>{for(let q=o;q&&q!==P;q=q.parent){const e=q.matrix.elements;for(let i=0;i<16;i++)if(!isFinite(e[i]))return false;}const a=o.geometry.attributes.position.array;for(let i=0;i<a.length;i++)if(!isFinite(a[i]))return false;return true;};
  for(const L of groups.values()){L.items=L.items.filter(o=>{for(let q=o;q&&q!==P;q=q.parent)q.updateMatrix();if(okM(o))return true;o.visible=false;if(!mergeKit.w){mergeKit.w=1;console.warn('kit prop with broken geometry hidden:',o.name||o.geometry.type);}return false;});if(L.items.length<2){for(const o of L.items)o.userData.noDepth=true;continue;}   /* never merge a prop with NaN geometry or transform (it stays as it was) */
    const parts=L.items.map(o=>{const g=floatGeo(o.geometry,L.names);M.multiplyMatrices(inv,o.matrixWorld);g.applyMatrix4(M);
      if(M.determinant()<0)for(const nm of L.names){const a=g.attributes[nm].array,sz=g.attributes[nm].itemSize;for(let i=0;i<a.length;i+=3*sz)for(let c=0;c<sz;c++){const t=a[i+sz+c];a[i+sz+c]=a[i+2*sz+c];a[i+2*sz+c]=t;}}
      return g;});
    const out=new THREE.BufferGeometry();for(const nm of L.names){let len=0,sz=parts[0].attributes[nm].itemSize;for(const g of parts)len+=g.attributes[nm].array.length;const arr=new Float32Array(len);let off=0;for(const g of parts){arr.set(g.attributes[nm].array,off);off+=g.attributes[nm].array.length;}out.setAttribute(nm,new THREE.BufferAttribute(arr,sz));}
    out.computeBoundingBox();out.computeBoundingSphere();for(const g of parts)g.dispose();
    const f=L.items[0],m=new THREE.Mesh(out,L.mat);m.name='kitmerged';m.userData.noDepth=true;/* small decor props stay out of the ambient-occlusion depth pre-pass: it draws the whole scene a second time, and a pallet or barrel adds nothing to the corner shading */m.castShadow=f.castShadow;m.receiveShadow=f.receiveShadow;m.renderOrder=f.renderOrder;m.layers.mask=f.layers.mask;
    for(const o of L.items)if(o.parent)o.parent.remove(o);P.add(m);}}
const _mergeKit0=mergeKit,DECOR_C=new Map();
function decorateBld(e,o){if(!MODELS.ready)return;const h=e.size/2,T=typeof G!=='undefined'&&G&&G.teams&&G.teams[e.team],fac=(T&&T.fac)||'',dk=e.kind+'|'+e.size+'|'+fac+'|'+(T&&T.color||'')+'|'+(o.userData.meWall?1:0),P=new THREE.Group();P.updateMatrix();P.matrixAutoUpdate=false;o.add(P);
  const dc=(typeof window!=='undefined'&&window.mergeKit&&window.mergeKit!==_mergeKit0)?null:DECOR_C.get(dk);
  if(dc){if(dc.ry!=null)o.userData.roofY=dc.ry;if(dc.rf!=null)o.userData.roofFlat=dc.rf;if(dc.rg)o.userData.rings=(o.userData.rings||0)+dc.rg;
    for(const it of dc.items){const q=new THREE.Mesh(it.g,it.m);q.position.copy(it.p);q.quaternion.copy(it.q);q.scale.copy(it.s);q.castShadow=it.cs;q.receiveShadow=it.rs;q.renderOrder=it.ro;q.layers.mask=it.mask;q.frustumCulled=it.fc;if(it.name)q.name=it.name;if(it.nd)q.userData.noDepth=true;if(it.nm)q.userData.noMerge=1;if(it.pid!==undefined)q.userData.pid=it.pid;q.updateMatrix();q.matrixAutoUpdate=false;P.add(q);}
    return;}
  const r0=o.userData.rings||0;
  if(['hq','barracks','factory','depot'].includes(e.kind)){try{roofKit(e,o,P);}catch(err){console.warn('roofKit',err);}try{groundKit(e,o,P);}catch(err){console.warn('groundKit',err);}try{facadeKit(e,o,P);}catch(err){console.warn('facadeKit',err);}}
  const meSite=T&&MEFAC.has(T.fac)&&(e.kind==='turret'||e.kind==='sam');
  if(meSite){propObj('crate',h+6,h+4,.3,P);}// HESCO ring instead of sandbag props
  else if(e.kind==='hq'){propObj('watertower',-h-14,-h+6,0,P);propObj('container',h+20,-h+18,Math.PI/2,P);propObj('containerG',h+20,-h+52,Math.PI/2,P);propObj('barrel',-h-8,h+6,0,P);propObj('barrel',-h-14,h+10,0,P);propObj('fence',-14,h+16,0,P);for(let i=-2;i<=2;i++)propObj('sandbag',i*13,h+30+(i%2)*2,(i%2)*.12,P);propObj('sandbag',-34,h+22,1.2,P);propObj('sandbag',34,h+22,-1.2,P);propObj('crate',h+6,h+18,.3,P);}
  else if(e.kind==='barracks'){propObj('tent',0,h+30,0,P);propObj('sandbag',-h-6,h-8,Math.PI/2,P);propObj('sandbag',h+6,h-8,Math.PI/2,P);propObj('crate',h+8,-h+6,.3,P);propObj('crate',h+12,-h+14,0,P);}
  else if(e.kind==='factory'){propObj('container',-h-18,0,Math.PI/2,P);propObj('barrel',h+8,h-4,0,P);propObj('barrel',h+8,h-12,0,P);propObj('barrel',h+14,h-8,0,P);propObj('pallet',-h+6,h+10,0,P);propObj('crate',-h+6,h+10,0,P);}
  else if(e.kind==='airfield'){propObj('crate',h+6,h-6,0,P);propObj('barrel',h+6,h-16,0,P);propObj('containerG',-h-18,10,Math.PI/2,P);}
  else if(e.kind==='shipyard'){propObj('container',-10,-h-14,0,P);propObj('containerG',22,-h-14,0,P);propObj('crate',h+6,0,0,P);}
  else if(e.kind==='turret'){propObj('sandbag',-h-2,0,Math.PI/2,P);propObj('sandbag',h+2,0,Math.PI/2,P);propObj('sandbag',-5,h+3,.08,P);propObj('sandbag',5,-h-3,-.06,P);}
  // anti-air sites and tunnel mouths get a low sandbag wall and some supplies too (render only)
  else if(e.kind==='sam'){propObj('sandbag',-h-3,4,Math.PI/2,P);propObj('sandbag',h+3,-4,Math.PI/2,P);propObj('sandbag',2,h+3,.1,P);propObj('crate',h+6,h+4,.3,P);}
  else if(e.kind==='tunnel'){propObj('sandbag',-h-2,-6,Math.PI/2+.1,P);propObj('sandbag',-h-2,8,Math.PI/2-.08,P);propObj('sandbag',h+2,0,Math.PI/2,P);propObj('barrel',h+5,h-4,0,P);propObj('crate',-h-4,h+4,.5,P);}
  else if(e.kind==='depot'){propObj('containerG',-h-12,8,Math.PI/2,P);propObj('pallet',h+5,h-8,0,P);propObj('crate',h+7,-h+10,.4,P);propObj('barrel',-h+6,h+6,0,P);}
  else if(e.kind==='uplink'){propObj('barrel',h+8,h,0,P);propObj('fence',0,h+14,0,P);}
  if(!meSite)try{mergeKit(P);}catch(err){console.warn('mergeKit',err);}
  P.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(P.matrixWorld).invert(),M=new THREE.Matrix4(),items=[];
  P.traverse(c=>{if(c!==P){c.updateMatrix();c.matrixAutoUpdate=false;}if(!c.isMesh||!c.geometry||!c.visible)return;for(let a=c.parent;a&&a!==P;a=a.parent)if(!a.visible)return;gcKeep(c.geometry);const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();c.updateMatrixWorld(true);M.multiplyMatrices(inv,c.matrixWorld).decompose(p,q,s);
    items.push({g:c.geometry,m:c.material,p,q,s,cs:c.castShadow,rs:c.receiveShadow,ro:c.renderOrder,mask:c.layers.mask,fc:c.frustumCulled,name:c.name,nd:!!c.userData.noDepth,nm:!!c.userData.noMerge,pid:c.userData.pid});});
  DECOR_C.set(dk,{items,ry:o.userData.roofY,rf:o.userData.roofFlat,rg:(o.userData.rings||0)-r0});}
const BMOD={hq:{slab:1,list:[{m:'b_hq',fit:'xz',size:70,ys:.62,x:6,z:4},{m:'b_radar',fit:'y',size:30,x:-30,z:-30,part:'dish',col:'#8a908c',k:.82}]},
  barracks:{slab:1,list:[{m:'b_barr',fit:'xz',size:46,ys:.52,x:-4,z:-4}]},
  factory:{slab:1,list:[{m:'b_fact',fit:'xz',size:72,x:0,z:-2}]},
  airfield:{list:[{m:'b_pad',fit:'xz',size:34,x:24,z:-28,y:2.6}]},
  coast:{slab:1,list:[{m:'m_cbat',fit:'z',size:31,x:-1,z:0,y:2.4,part:'gun',col:'#ffffff',k:.02}]},
  shipyard:{slab:1,list:[{m:'b_dock',fit:'xz',size:66,x:0,z:0},{m:'b_crane',fit:'y',size:48,x:22,z:20,part:'crane'}]},
  turret:{slab:1,list:[{m:'b_turret',fit:'xz',size:30,part:'gun',col:'#5a5d4c',k:.85,proc:'gunTurret'}]},
  sam:{slab:1,list:[{m:'sam',fit:'y',size:24,part:'gun',col:'#62664f',k:.6,proc:'samSite',ps:1.3}]},
  uplink:{list:[{m:'b_radar',fit:'y',size:30,x:-26,z:26,part:'dish',col:'#8a908c',k:.82}]}};
// DE-BLOCK 2 (laneE): Middle Eastern HQ/barracks/factory get rooftop clutter (AC units, water tanks, dish, antenna mast) placed by
// ray-casting the model's real roof, plus a mud-brick compound wall with a gate and pillars on the front. Visual only; one merged mesh.
function meRoofKit(o,m,e,T){const mk=e.kind+'|'+T.fac+'|'+(e.size|0)+'|'+T.color+'|'+(MODELS.ready?1:0);let geo=MEROOF_C.get(mk);
  if(geo){const g=mesh(geo);g.castShadow=true;o.add(g);return;}
  const B=Bld(),R=mulberry(e.kind.length*131+(e.size|0)),h=e.size/2,fac=T.fac||'',tc='#'+new THREE.Color(T.color).lerp(new THREE.Color('#5a5c54'),.3).getHexString();
  m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m),rc=new THREE.Raycaster(),dn=new THREE.Vector3(0,-1,0),pt=new THREE.Vector3(),want=['ac','tank','ac','dish','mast','ac','tank'];let wi=0;
  const hs=[];for(let i=0;i<40&&wi<want.length;i++){const x=bb.min.x+(bb.max.x-bb.min.x)*(.15+R()*.7),z=bb.min.z+(bb.max.z-bb.min.z)*(.15+R()*.7);rc.set(pt.set(x,bb.max.y+4,z),dn);const hit=rc.intersectObject(m,true)[0];
    if(!hit||!hit.face||hit.point.y<bb.max.y*.45||hit.face.normal.clone().transformDirection(hit.object.matrixWorld).y<.9)continue;const y=hit.point.y;if(hs.some(q=>Math.hypot(q[0]-x,q[1]-z)<7))continue;hs.push([x,z]);
    const k=want[wi++];if(k==='ac'){B.box(4,2.4,2.8,x,y+1.2,z,fac==='SA'?'#f0eee6':'#9a9a92');B.cyl(.9,.9,.3,8,x,y+2.5,z,'#2c2c2a');B.box(4.2,.25,3,x,y+.1,z,'#6e6e68');}
    else if(k==='tank'){for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])B.box(.4,1.6,.4,x+a*1.3,y+.8,z+b*1.3,'#4a4a46');B.cyl(2.1,2.1,3.4,10,x,y+3.3,z,fac==='SA'?'#eef0ee':'#2f4a5e');B.cyl(2.2,2.2,.35,10,x,y+5.1,z,'#222a30');}
    else if(k==='dish'){B.cyl(.35,.35,3,5,x,y+1.5,z,'#55564f');B.cyl(2.6,.4,.9,12,x,y+3.4,z,'#d4d2c6',.7,.6,0);B.cyl(.12,.12,2,4,x,y+4.2,z,'#3a3a35',.7,.6,0);}
    else{B.cyl(.22,.22,15,5,x,y+7.5,z,'#3a3a35');B.box(5,.2,.2,x,y+12,z,'#3a3a35');B.box(3.5,.2,.2,x,y+9.5,z,'#3a3a35');B.box(.5,.5,.5,x,y+15.2,z,'#c0392b');}}
  // Distinct ME compound walls & roof finishes (SA/AE/EG cream/royal, IR turquoise frieze, RS stone+camo nets, DW terracotta+gypsum towers, RV concrete T-wall+tin+tires, OB rubble+tunnel hatch+emerald)
  const pal={SA:['#e4d4b0','#f2ede2','#117a3b'],AE:['#ece8e0','#dcd8ce','#3b78a8'],EG:['#dfd0b2','#c9b793','#b88e2e'],IR:['#cbb288','#b49c72','#1b8c94'],RS:['#cbc3ae','#b5ae9a','#4e583a'],DW:['#a86a46','#925838','#f2ede2'],RV:['#7a776d','#5c5a52','#86898c'],OB:['#a49d8c','#8a8474','#146b34']}[fac]||['#b49d74','#a08a64',tc];
  const isGulf=fac==='SA'||fac==='AE'||fac==='EG';
  const wc=pal[0],cap=pal[1],acc=pal[2],zf=h+9,xe=h+5,W=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0),x=(x0+x1)/2,z=(z0+z1)/2;B.box(L,6,1.5,x,3,z,wc,0,-a,0);B.box(L+.5,.7,2.1,x,6.3,z,cap,0,-a,0);
    if(fac==='IR'||fac==='DW'||fac==='OB'||isGulf)B.box(L+.3,.9,1.75,x,5.4,z,acc,0,-a,0);
    if(fac==='RV')B.box(L,.9,2.8,x,.45,z,'#68665e',0,-a,0);
    for(let i=1;i<L/9;i++){const t=i*9/L;B.box(1.2,6.8,1.9,x0+(x1-x0)*t,3.4,z0+(z1-z0)*t,cap,0,-a,0);}};
  W(-xe,zf,-7,zf);W(7,zf,xe,zf);W(-xe,zf,-xe,zf-26);W(xe,zf,xe,zf-26);
  for(const gx of [-7,7]){B.box(2.6,9,2.6,gx,4.5,zf,fac==='OB'||isGulf?acc:cap);B.box(3.2,.8,3.2,gx,9.2,zf,cap);B.box(1.1,1.1,1.1,gx,10.1,zf,'#e8dfb0');}
  if(isGulf||fac==='IR'){B.box(16.8,1.6,2.8,0,9.4,zf,acc);B.box(12,1.2,3.0,0,10.6,zf,'#f4f2ea');}
  if(fac==='OB'){B.box(16.6,1.4,2.8,0,9.2,zf,'#146b34');B.box(3.6,.7,3.0,0,9.2,zf,'#f4f2ea');B.box(6.8,.5,5.8,xe-12,.25,zf-8,'#5d5a52');B.box(4.8,.55,4.0,xe-12,.6,zf-8,'#3f433d',0,.08,0);B.box(1.4,.3,1.4,xe-13.2,.95,zf-8,'#146b34');}
  B.box(14,.4,3,0,.25,zf,'#6d665a');
  // corner guard towers (DW high crenellated tower-house corners with white gypsum trim, RV corrugated tin overhang, RS camo net roofs)
  const tht=fac==='DW'?15.5:12;
  for(const [tx,tz] of [[-xe,zf-26],[xe,zf-26]]){
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])B.box(.7,tht,.7,tx+a*1.8,tht/2,tz+b*1.8,'#5b5a50');
    B.box(.4,.4,5,tx,5,tz,'#5b5a50');B.box(5.6,.6,5.6,tx,tht+.2,tz,'#6b6a5e');B.box(5,2.6,5,tx,tht+1.8,tz,wc);B.box(5.1,.9,3.8,tx,tht+2.2,tz,'#15130f');
    B.box(6.4,.6,6.4,tx,tht+3.4,tz,fac==='RV'?'#86898c':fac==='IR'||fac==='DW'?acc:tc);
    if(fac==='DW'){B.box(5.4,.8,5.4,tx,tht+2.8,tz,'#f2ede2');for(const mx of [-2,0,2])for(const mz of [-2.8,2.8])B.box(1,1,1,tx+mx,tht+4.1,tz+mz,'#f2ede2');}
    B.box(5.6,1,.5,tx,tht+.9,tz+2.8,'#9a8f6e');B.box(.5,.5,.5,tx+(tx<0?3.4:-3.4),tht+3.2,tz+2,'#e8dfb0');}
  // courtyard cover beside the gate: Gulf villa awning, RV/OB corrugated tin shed, RS/DW/IR camo net lean-to
  B.box(12,.35,9,-xe+10,5.2,zf-6,isGulf?'#efe9d8':fac==='RV'?'#86898c':fac==='OB'?'#6c7260':'#59604a',0,0,.2);
  for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])B.box(.4,5,.4,-xe+10+a*5.6,2.5,zf-6+b*4.2,'#4a4a44');
  if(fac==='RS')for(const [nx,nz] of [[0,0],[-h*.35,-h*.3],[h*.35,h*.25]])B.box(14,.4,11,nx,bb.max.y*.82,nz,'#525c3e',0,.3,.06);
  if(fac==='RV')for(let i=0;i<6;i++)B.cyl(1.3,1.3,.9,10,-xe+4+(i%3)*2.5,.45+((i/3)|0)*.9,zf+3,'#1b1b19');
  if(isGulf&&e.kind==='hq')B.box(9,.3,5.2,0,bb.max.y+1.2,0,'#24507a',.22,0,0);
  if(fac==='IR'&&e.kind==='hq'){B.box(8.5,1.2,3.4,0,bb.max.y+.8,0,'#1b8c94');B.cyl(.35,.55,10,6,h*.45,bb.max.y+5,-h*.3,'#6b6658');}
  // DE-BLOCK 3: ground debris around the compound
  for(let i=0;i<14;i++){const a=R()*6.283,d=h+4+R()*16,x=Math.cos(a)*d,z=Math.sin(a)*d;if(z>h+4&&Math.abs(x)<10)continue;const t=R();
    if(t<.5){const w=1.4+R()*3.2;B.rock(w,w*.6,w*(.8+R()*.4),x,w*.22,z,['#a89878','#988a6c','#b3a483'][i%3],0,R()*6,0,i);}
    else if(t<.7){for(let k=0;k<2+(i%2);k++)B.cyl(1.25,1.25,.9,10,x+(k%2)*.4,.45+k*.9,z,'#1d1d1b');}
    else if(t<.9){B.box(5+R()*3,.3,.8,x,.2,z,'#6f5a3d',0,R()*3,.05);B.box(4,.3,.8,x+1,.5,z+.6,'#7a6446',0,R()*3,-.04);}
    else{B.box(2.6,1.6,2.2,x,.8,z,'#6b6343',0,R()*3,0);B.box(2.4,.3,2,x+1.2,1.9,z,'#6b6343',0,R()*3,.5);}}
  if(e.kind==='factory'&&typeof FACTIONS!=='undefined'&&FACTIONS[fac]&&FACTIONS[fac].noAir){
    let rx=-h*.2,rz=-h*.15,ry=bb.max.y*.65;
    for(const [tx,tz] of [[-h*.22,-h*.18],[0,-h*.2],[h*.22,-h*.18],[-h*.22,h*.1],[0,0]]){
      rc.set(pt.set(tx,bb.max.y+4,tz),dn);const hit=rc.intersectObject(m,true)[0];
      if(hit&&hit.face&&hit.point.y>=bb.max.y*.4&&hit.face.normal.clone().transformDirection(hit.object.matrixWorld).y>.85){rx=tx;rz=tz;ry=hit.point.y;break;}}
    B.box(9.5,1.2,7.5,rx,ry+.6,rz,'#4a4e46');
    for(const sg of [-1,1]){const z=rz+sg*2.1;
      B.box(1.4,1.5,1.0,rx-2.8,ry+1.8,z,'#3a3d36');
      B.box(8.8,.45,.9,rx+.6,ry+3.2,z,'#6d7169',0,0,.38);
      B.cyl(.26,.26,3.2,6,rx+1.6,ry+2.2,z,'#2b2d28',0,0,-.35);
      B.cone(1.8,4.6,3,rx+1.0,ry+3.9,z,'#6e746a',0,0,-Math.PI/2+.38);
      B.box(1.1,.22,4.4,rx-.2,ry+3.45,z,acc,0,0,.38);}
    B.cyl(.22,.26,5.5,6,rx-3.8,ry+3.8,rz-2.6,'#2c2e29');B.sph(.55,rx-3.8,ry+6.6,rz-2.6,'#d8dcd4');
  }
  geo=B.geo();if(typeof gcKeep==='function')gcKeep(geo);MEROOF_C.set(mk,geo);
  const g=mesh(geo);g.castShadow=true;o.add(g);}
let FX_GLOWT=null;
function fxGlowTex(){if(FX_GLOWT)return FX_GLOWT;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,2,32,32,31);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,220,160,.65)');g.addColorStop(1,'rgba(255,180,100,0)');x.fillStyle=g;x.fillRect(0,0,64,64);
  const t=texCrisp(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;return FX_GLOWT=t;}
function siloGlowGroup(o,P){if(P.siloGlow)return;const pitY=(P.hy||0)+27.5+.55,tx=fxGlowTex(),sg=new THREE.Group();sg.renderOrder=2;sg.visible=false;sg.userData.noRig=1;
  const m1=new THREE.MeshBasicMaterial({map:tx,color:0xff5a22,blending:THREE.AdditiveBlending,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3});
  const m2=new THREE.MeshBasicMaterial({color:0xff4418,blending:THREE.AdditiveBlending,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const pg1=rotG('silo_glow_p',()=>new THREE.PlaneGeometry(34,34).rotateX(-Math.PI/2));
  const pg2=rotG('silo_glow_c',()=>new THREE.CylinderGeometry(9.5,14,9,16,1,true));
  const q1=new THREE.Mesh(pg1,m1);q1.position.set(0,pitY,0);q1.renderOrder=2;q1.userData.noRig=1;sg.add(q1);
  const q2=new THREE.Mesh(pg2,m2);q2.position.set(0,pitY+4.5,0);q2.renderOrder=2;q2.userData.noRig=1;sg.add(q2);
  sg.userData.mats=[m1,m2];o.add(sg);P.siloGlow=sg;}
function bayGlowGroup(o,P,dz){if(P.bayGlow)return;const tx=fxGlowTex(),bg=new THREE.Group();bg.renderOrder=2;bg.visible=false;bg.userData.noRig=1;
  const m1=new THREE.MeshBasicMaterial({map:tx,color:0xffad42,blending:THREE.AdditiveBlending,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide});
  const m2=new THREE.MeshBasicMaterial({map:tx,color:0xff9c30,blending:THREE.AdditiveBlending,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2});
  const m3=new THREE.MeshBasicMaterial({color:0xffcb68,blending:THREE.AdditiveBlending,transparent:true,opacity:0,depthWrite:false});
  const g1=rotG('bay_door_q',()=>new THREE.PlaneGeometry(24,14));
  const g2=rotG('bay_floor_q',()=>new THREE.PlaneGeometry(28,22).rotateX(-Math.PI/2));
  const g3=rotG('bay_beacon_b',()=>new THREE.BoxGeometry(20,1.1,.9));
  const q1=new THREE.Mesh(g1,m1);q1.position.set(0,9.2,dz);q1.renderOrder=2;q1.userData.noRig=1;bg.add(q1);
  const q2=new THREE.Mesh(g2,m2);q2.position.set(0,2.65,dz+10.5);q2.renderOrder=2;q2.userData.noRig=1;bg.add(q2);
  const q3=new THREE.Mesh(g3,m3);q3.position.set(0,17.5,dz+.2);q3.renderOrder=2;q3.userData.noRig=1;bg.add(q3);
  bg.userData.mats=[m1,m2,m3];o.add(bg);P.bayGlow=bg;}
const PADL_C=new Map();
function padLightsGroup(o,P,pts,r=1.1){if(P.padLights||!pts||!pts.length)return;
  const tx=fxGlowTex(),g=new THREE.Group();g.userData.noRig=1;g.renderOrder=3;
  const bm=new THREE.MeshBasicMaterial({color:0xf2a830});
  const hm=new THREE.MeshBasicMaterial({map:tx,color:0xf2a830,blending:THREE.AdditiveBlending,transparent:true,opacity:.4,depthWrite:false,side:THREE.DoubleSide});
  const pk=r+'|'+pts.map(p=>p.join(',')).join(';');let pc=PADL_C.get(pk);
  if(!pc){
    const bg=rotG('pad_bulb',()=>new THREE.SphereGeometry(1,8,6)),hg=rotG('pad_halo',()=>new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),vg=rotG('pad_halo_v',()=>new THREE.PlaneGeometry(1,1)),hs=r*4.6,n=pts.length;
    const bP=bg.attributes.position,bN=bg.attributes.normal,bU=bg.attributes.uv,bIx=bg.index,bV=bP.count,bI=bIx.count;
    const bPos=new Float32Array(n*bV*3),bNrm=bN?new Float32Array(n*bV*3):null,bUv=bU?new Float32Array(n*bV*2):null,bIdx=n*bV>65535?new Uint32Array(n*bI):new Uint16Array(n*bI);
    for(let k=0;k<n;k++){const [x,y,z]=pts[k],vo=k*bV,io=k*bI;
      for(let i=0;i<bV;i++){const j=(vo+i)*3;bPos[j]=bP.getX(i)*r+x;bPos[j+1]=bP.getY(i)*r+y;bPos[j+2]=bP.getZ(i)*r+z;if(bNrm){bNrm[j]=bN.getX(i);bNrm[j+1]=bN.getY(i);bNrm[j+2]=bN.getZ(i);}if(bUv){bUv[(vo+i)*2]=bU.getX(i);bUv[(vo+i)*2+1]=bU.getY(i);}}
      for(let i=0;i<bI;i++)bIdx[io+i]=vo+bIx.getX(i);}
    const bGeo=new THREE.BufferGeometry();bGeo.setAttribute('position',new THREE.BufferAttribute(bPos,3));if(bNrm)bGeo.setAttribute('normal',new THREE.BufferAttribute(bNrm,3));if(bUv)bGeo.setAttribute('uv',new THREE.BufferAttribute(bUv,2));bGeo.setIndex(new THREE.BufferAttribute(bIdx,1));bGeo.computeBoundingSphere();gcKeep(bGeo);
    const hP=hg.attributes.position,hU=hg.attributes.uv,hIx=hg.index,vP=vg.attributes.position,vU=vg.attributes.uv,vIx=vg.index;
    const qv=hP.count,qi=hIx.count,hPos=new Float32Array(n*3*qv*3),hUv=new Float32Array(n*3*qv*2),hIdx=n*3*qv>65535?new Uint32Array(n*3*qi):new Uint16Array(n*3*qi);
    let vo=0,io=0;const addQ=(sP,sU,sIx,x,y,z,cs,sn)=>{for(let i=0;i<qv;i++){const lx=sP.getX(i)*hs,ly=sP.getY(i)*hs,lz=sP.getZ(i)*hs,j=(vo+i)*3;hPos[j]=x+lx*cs+lz*sn;hPos[j+1]=y+ly;hPos[j+2]=z-lx*sn+lz*cs;hUv[(vo+i)*2]=sU.getX(i);hUv[(vo+i)*2+1]=sU.getY(i);}for(let i=0;i<qi;i++)hIdx[io+i]=vo+sIx.getX(i);vo+=qv;io+=qi;};
    for(const [x,y,z] of pts){addQ(hP,hU,hIx,x,y+.08,z,1,0);addQ(vP,vU,vIx,x,y,z,1,0);addQ(vP,vU,vIx,x,y,z,0,1);}
    const hGeo=new THREE.BufferGeometry();hGeo.setAttribute('position',new THREE.BufferAttribute(hPos,3));hGeo.setAttribute('uv',new THREE.BufferAttribute(hUv,2));hGeo.setIndex(new THREE.BufferAttribute(hIdx,1));hGeo.computeBoundingSphere();gcKeep(hGeo);
    pc={bGeo,hGeo};PADL_C.set(pk,pc);}
  const bMesh=new THREE.Mesh(pc.bGeo,bm);bMesh.renderOrder=3;bMesh.userData.noRig=1;bMesh.userData.noDepth=1;g.add(bMesh);
  const hMesh=new THREE.Mesh(pc.hGeo,hm);hMesh.renderOrder=3;hMesh.userData.noRig=1;g.add(hMesh);
  o.add(g);P.padLights={g,bm,hm};}
function bldModel(e,o,T){const P=o.userData.parts;
  const isDroneHub=e.kind==='airfield'&&typeof DRONE_HUB_FAC!=='undefined'&&DRONE_HUB_FAC.has(T.fac);
  if(isDroneHub)baseDroneHub(e,o,T);
  if(e.kind==='uplink'){siloGlowGroup(o,P);const hy=P.hy||0,st=(typeof UPLINK!=='undefined'&&UPLINK[T.fac]&&UPLINK[T.fac][1])||'silo';
    padLightsGroup(o,P,(MEFAC.has(T.fac)||(st!=='air'&&st!=='rock'))?[[-21.6,hy+32.9,-21.6],[21.6,hy+32.9,-21.6],[21.6,hy+32.9,21.6],[-21.6,hy+32.9,21.6],[0,hy+28.0,-20.5],[0,hy+28.0,20.5]]:[[-20,hy+28.0,-20],[20,hy+28.0,-20],[20,hy+28.0,20],[-20,hy+28.0,20],[0,hy+28.0,-20.5],[0,hy+28.0,20.5]],1.35);}
  if(e.kind==='airfield')padLightsGroup(o,P,isDroneHub?[[7+9.5,4.8,-17+9.5],[7-9.5,4.8,-17+9.5],[7+9.5,4.8,-17-9.5],[7-9.5,4.8,-17-9.5]]:[[-42,3.3,19.5],[42,3.3,19.5],[42,3.3,40.5],[-42,3.3,40.5]],1.15);
  let cfg=MODELS.ready&&BMOD[e.kind];if(cfg&&MEFAC.has(T.fac)&&BME[e.kind]&&MODELS.proto[BME[e.kind].m])cfg=Object.assign({},cfg,{list:cfg.list.map((q,i)=>i?q:Object.assign({},q,{m:BME[e.kind].m,size:BME[e.kind].size,ys:1}))});if(cfg&&e.kind==='shipyard'&&MEFAC.has(T.fac))cfg={list:cfg.list.filter(q=>q.part).map(q=>Object.assign({},q,{y:4}))};// ME naval base: code-built quay (04-gfx meGeo), keep the crane model
  if(cfg&&isDroneHub)cfg=Object.assign({},cfg,{list:cfg.list.filter(q=>q.m!=='b_pad')});
  if(!cfg||!cfg.list.every(q=>MODELS.proto[q.m])){if(e.kind==='factory')bayGlowGroup(o,P,28.5);return false;}
  if(!['turret','sam'].includes(e.kind)){const fg=new THREE.Group(),h2=e.size/2;fg.position.set(-h2+4,0,h2-4);
    const pg=BLD_POLE_G||(BLD_POLE_G=gcKeep(new THREE.CylinderGeometry(.35,.45,30,6))),pm=BLD_POLE_M||(BLD_POLE_M=new THREE.MeshStandardMaterial({color:0x8a8d90,metalness:.6,roughness:.4}));
    const pole=new THREE.Mesh(pg,pm);pole.position.y=15;pole.castShadow=true;fg.add(pole);
    const fk=(T.fac||'')+'|'+T.color+'|'+(T.emb||''),fm=BLD_FL_M.get(fk)||(()=>{const m=new THREE.MeshStandardMaterial({map:texCrisp(idFlagTex(T)),side:THREE.DoubleSide,roughness:.92,metalness:0,emissive:new THREE.Color(T.color),emissiveIntensity:.04});BLD_FL_M.set(fk,m);return m;})();
    const fgeo=new THREE.PlaneGeometry(15,9,8,1);fgeo.translate(7.5,0,0);const fl=new THREE.Mesh(fgeo,fm);fl.userData.noRig=1;
    const tg=BLD_TB_G||(BLD_TB_G=gcKeep(new THREE.BoxGeometry(.9,7,.9))),tm=BLD_TB_M.get(T.color)||(()=>{const m=new THREE.MeshStandardMaterial({color:new THREE.Color(T.color),roughness:.6});BLD_TB_M.set(T.color,m);return m;})();
    const tb=new THREE.Mesh(tg,tm);tb.position.set(0,26.5,0);fg.add(tb);
    fl.position.y=26.5;fl.castShadow=true;fg.add(fl);o.add(fg);P.flag=fl;fl.userData.base=fgeo.attributes.position.array.slice();}
  if(cfg.slab){const s=e.size,sk=e.kind+'|'+T.fac+'|'+(s|0)+'|'+T.color;let sg=BLD_SLAB_C.get(sk);
    if(!sg){const B=Bld(),tc='#'+new THREE.Color(T.color).lerp(new THREE.Color('#5a5c54'),.3).getHexString();
      const sbC={RV:'#64635c',DW:'#a87856',SA:'#d4c4a2',IR:'#b6a078',OB:'#9c9684',RS:'#b0a894'}[T.fac]||'#a0937c';
      B.box(s,2.4,s,0,1.2,0,sbC);B.box(s-2,.7,3,0,2.5,s/2-3,tc);B.box(s-2,.7,3,0,2.5,-s/2+3,tc);B.box(3,.7,s-2,s/2-3,2.5,0,tc);B.box(3,.7,s-2,-s/2+3,2.5,0,tc);
      if(s>50){B.cyl(.5,.5,30,6,s/2-4,15,s/2-4,'#2b2d26');B.box(.3,7,11,s/2-4,26.5,s/2-9.5,tc);}
      // Middle Eastern nations: gun and SAM pits get a HESCO ring (open at the back), main buildings blast walls and a sandbag post
      if(MEFAC.has(T.fac)){const K=meKit(B,e.kind.length*97+s|0),h=s/2;if(e.kind==='turret'||e.kind==='sam'){const r=h+3;K.hesco(-r,-r,r,-r,4.5,3.2);K.hesco(r,-r,r,r,4.5,3.2);K.hesco(-r,-r,-r,r,4.5,3.2);K.hesco(-r,r,-5,r,4.5,3.2);K.hesco(5,r,r,r,4.5,3.2);}
        else if(s>40){K.twall(-h-3,-h+4,-h-3,-4,8);K.twall(-h+6,-h-3,h*.2,-h-3,8);K.bags(h+2,h-14,h+2,h+2,3);K.bags(h-12,h+2,h+2,h+2,3);}}
      else baseSlabKit(B,e,T,s);
      sg=B.geo();if(typeof gcKeep==='function')gcKeep(sg);BLD_SLAB_C.set(sk,sg);}
    const m=mesh(sg);o.add(m);P.main=m;}
  let RT={...NATX_RT,US:'#c0c4c8',EU:'#b5b2a6',FR:'#b5b2a6',DE:'#b5b2a6',KR:'#b2b0a0',IR:'#cbb48c',SA:'#e4d4b0',AE:'#d6c49c',EG:'#cdb68a',IQ:'#cbb68a',GB:'#b3ae98',AU:'#c3b48c',CA:'#a9ad96',SY:'#c3ae86',PK:'#9e9772',IN:'#cfa97a',RS:'#ccc5b0',DW:'#b87c54',RV:'#7a786e',OB:'#aba492',IM:'#a69a80',TR:'#c7bba4',IL:'#dcd3be',RU:'#8f9688',CN:'#aeb2ad',KP:'#7c8178',CU:'#a8a07e',UA:'#9ba096'}[T.fac];RT=baseTint(T.fac,RT);
  let factDz=28.5;
  for(const q of cfg.list){const rc=q.col?{color:q.col,fac:T.fac}:(RT?{color:RT,fac:T.fac}:{color:T.color,fac:T.fac});let m;if(q.proc){const pg=PROCB[q.proc](),bm=mesh(pg[0]);bm.position.y=cfg.slab?2.4:0;o.add(bm);m=mesh(pg[1]);if(q.proc==='samSite'&&pg[2]){const rg=new THREE.Group(),rm=mesh(pg[2]);rg.position.set(.6,6.4,0);rg.rotation.z=.62;rg.userData={r0:.62,r1:.88,noRig:1};rm.userData.noRig=1;rg.add(rm);m.add(rg);P.rail=rg;}if(q.ps){m.scale.setScalar(q.ps);bm.scale.setScalar(q.ps);}}else m=instModel(q.m,rc,q.fit,q.size,q.ys,q.col?q.k:(RT?.42:undefined));if(!m)continue;m.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true;}});
    if(q.part){const g=new THREE.Group();g.position.set(q.x||0,q.y??(cfg.slab?2.4:0),q.z||0);g.add(m);o.add(g);P[q.part]=g;}else{m.position.set(q.x||0,q.y??(cfg.slab?2.4:0),q.z||0);if(e.kind==='factory'&&q===cfg.list[0]){m.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(m);if(isFinite(bb.max.z))factDz=Math.max(25,Math.min(35,bb.max.z+.35));}if(MEFAC.has(T.fac)&&BME[e.kind]&&q===cfg.list[0])try{o.userData.meWall=1;o.userData.rings=1;meRoofKit(o,m,e,T);}catch(er){o.userData.meWall=0;o.userData.rings=0;}o.add(m);}}
  if(e.kind==='factory')bayGlowGroup(o,P,factDz);
  if(e.kind==='coast'){// emplacement: sandbag walls round the launcher and a small radar / command truck beside the pad (visual only)
    const h=e.size/2;for(let i=-2;i<=2;i++){const sb=propObj('sandbag',-h*.92,i*h*.36,Math.PI/2,o);if(sb)sb.position.y=2.4;}
    for(const sd of [-1,1])for(let i=0;i<3;i++){const sb=propObj('sandbag',-h*.5+i*h*.42,sd*h*.97,0,o);if(sb)sb.position.y=2.4;}
    {const tk=truckKey(T.fac),ct=MODELS.proto[tk]?instModel(tk,{color:'#66694f'},'z',24,1,.7):null;if(ct){ct.position.set(h*.1,0,-h*1.35);ct.rotation.y=Math.PI*.5;ct.traverse(c=>{if(c.isMesh){c.castShadow=true;c.receiveShadow=true;}});o.add(ct);
      const dg=addonGeo('coast_dish|'+(e.size|0),()=>{const B=Bld();B.cyl(.45,.45,5,6,h*.1-3,16,-h*1.35,'#33362e');B.cyl(2.8,.35,.8,14,h*.1-3,19,-h*1.35,'#7b8077',0,0,Math.PI/2*.8);return B.geo();});
      const g=mesh(dg);g.castShadow=true;o.add(g);}}}
  freezeStatic(o,null,[P.scaf,P.flag,P.gun,P.rail,P.dish,P.crane,P.da,P.db,P.missile].filter(Boolean));
  return true;}
/* ---------- Static merge (view only): one mesh per material instead of dozens ----------
   A modelled building is ~55 meshes and a helicopter ~9, each one a draw call in every pass (depth, shadow, colour). After the object is
   fully built, every plain mesh below `root` that never moves on its own is baked (its matrix relative to root applied to a copy of its
   geometry) into one mesh per material + shadow flags. Parts the game animates (`keep`: flag, dish, rotors, crane ...), skinned, instanced,
   transparent, multi-material, morphed or vertex-animated meshes stay as they are. Same materials, same picture; the merged geometry is the
   object's own and is freed with it (gpuGc). */
function staticMerge(root,keep,skip){try{
  if(!root||root.userData.smerged)return 0;root.userData.smerged=1;root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert();
  const kp=new Set();for(const k of keep||[])if(k)kp.add(k);const groups=new Map();
  const blocked=q=>{for(let p=q;p&&p!==root;p=p.parent){if(kp.has(p)||(skip&&skip(p)))return true;if(!p.visible)return true;}return false;};
  root.traverse(q=>{if(q===root||!q.isMesh||q.isSkinnedMesh||q.isInstancedMesh||!q.visible)return;const m=q.material,g=q.geometry;
    if(!m||Array.isArray(m)||m.visible===false||!g||!g.attributes||!g.attributes.position||g.morphAttributes&&Object.keys(g.morphAttributes).length||g.attributes.tangent)return;
    if(q.renderOrder||q.layers.mask!==1||q.userData.base||q.userData.dmg||q.customDepthMaterial||q.customDistanceMaterial||q.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender)return;
    if(blocked(q))return;const key=m.uuid+'|'+(q.castShadow?1:0)+(q.receiveShadow?1:0)+'|'+(q.frustumCulled?1:0)+'|'+Object.keys(g.attributes).sort().join(',')+'|'+(m.side);
    let a=groups.get(key);if(!a)groups.set(key,a={m,cs:q.castShadow,rs:q.receiveShadow,fc:q.frustumCulled,list:[]});a.list.push(q);});
  let made=0;const M=new THREE.Matrix4(),NM=new THREE.Matrix3(),v=new THREE.Vector3();
  for(const a of groups.values()){if(a.list.length<2)continue;let nv=0,ni=0;for(const q of a.list){const g=q.geometry;nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
    const names=Object.keys(a.list[0].geometry.attributes),out={};for(const n of names){const s=a.list[0].geometry.attributes[n];out[n]=new Float32Array(nv*s.itemSize);}
    const idx=nv>65535?new Uint32Array(ni):new Uint16Array(ni);let vo=0,io=0,ok=true;
    for(const q of a.list){const g=q.geometry,P=g.attributes.position,c=P.count;q.updateMatrixWorld(true);M.multiplyMatrices(inv,q.matrixWorld);NM.getNormalMatrix(M);const flip=M.determinant()<0;
      for(const n of names){const s=g.attributes[n];if(!s||s.itemSize!==a.list[0].geometry.attributes[n].itemSize){ok=false;break;}const o=out[n],is=s.itemSize;
        if(n==='position'){for(let i=0;i<c;i++){v.set(s.getX(i),s.getY(i),s.getZ(i)).applyMatrix4(M);const k=(vo+i)*3;o[k]=v.x;o[k+1]=v.y;o[k+2]=v.z;}}
        else if(n==='normal'){for(let i=0;i<c;i++){v.set(s.getX(i),s.getY(i),s.getZ(i)).applyMatrix3(NM).normalize();const k=(vo+i)*3;o[k]=v.x;o[k+1]=v.y;o[k+2]=v.z;}}
        else{for(let i=0;i<c;i++){const k=(vo+i)*is;o[k]=s.getX(i);if(is>1)o[k+1]=s.getY(i);if(is>2)o[k+2]=s.getZ(i);if(is>3)o[k+3]=s.getW(i);}}}
      if(!ok)break;const ix=g.index,ic=ix?ix.count:c;for(let i=0;i<ic;i+=3){const i0=ix?ix.getX(i):i,i1=ix?ix.getX(i+1):i+1,i2=ix?ix.getX(i+2):i+2;idx[io++]=vo+i0;idx[io++]=vo+(flip?i2:i1);idx[io++]=vo+(flip?i1:i2);}vo+=c;}
    if(!ok)continue;const ng=new THREE.BufferGeometry();for(const n of names){const s=a.list[0].geometry.attributes[n];ng.setAttribute(n,new THREE.BufferAttribute(out[n],s.itemSize,false));}ng.setIndex(new THREE.BufferAttribute(idx,1));ng.computeBoundingSphere();ng.computeBoundingBox();
    const mm=new THREE.Mesh(ng,a.m);mm.castShadow=a.cs;mm.receiveShadow=a.rs;mm.frustumCulled=a.fc;mm.name='smerge';root.add(mm);for(const q of a.list)if(q.parent)q.parent.remove(q);made++;}
  return made;}catch(err){console.warn('staticMerge',err);return 0;}}
// Smooth shading for merged, non-indexed foliage: average the face normals of every vertex that shares a position.
function smoothNorm(g){const P=g.attributes.position,N=g.attributes.normal;if(!N)return;const m=new Map(),key=i=>Math.round(P.getX(i)*20)+','+Math.round(P.getY(i)*20)+','+Math.round(P.getZ(i)*20);
  for(let i=0;i<P.count;i++){const k=key(i);let a=m.get(k);if(!a){a=[0,0,0];m.set(k,a);}a[0]+=N.getX(i);a[1]+=N.getY(i);a[2]+=N.getZ(i);}
  for(let i=0;i<P.count;i++){const a=m.get(key(i)),L=Math.hypot(a[0],a[1],a[2])||1;N.setXYZ(i,a[0]/L,a[1]/L,a[2]/L);}N.needsUpdate=true;}
/* ---------- Realistic trees: alpha-cut foliage cards (needle sprigs / leaf clusters), muted natural greens (rendering only) ---------- */
let FOLTEX={},FOLMAT={},FOLREAL=false,TRUNK_M=null;
const _YAXIS=new THREE.Vector3(0,1,0),_TMPS=new THREE.Vector3();
function folReal(kind){const P=MODELS.proto&&MODELS.proto.tree_tex;if(!P)return null;let t=null;P.scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.name===kind&&o.material.map)t=o.material.map;});return t;}
function folTex(kind){if(FOLTEX[kind])return FOLTEX[kind];{const rt=folReal(kind);if(rt){rt.colorSpace=THREE.SRGBColorSpace;texCrisp(rt);rt.needsUpdate=true;rt.userData.real=1;return FOLTEX[kind]=rt;}}const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),R=mulberry(kind==='needle'?5:9),g=()=>{const v=150+R()*105|0;return 'rgb('+v+','+v+','+v+')';};
  x.lineCap='round';
  if(kind==='needle'){ // a conifer sprig: a twig with many fine needles
    x.strokeStyle='rgb(120,120,120)';x.lineWidth=3;x.beginPath();x.moveTo(128,254);x.lineTo(128,6);x.stroke();
    for(let i=0;i<64;i++){const t=i/63,y=250-t*240,L=(1-t*.78)*108*(.8+R()*.4);for(const sd of [-1,1]){const a=(sd*(.95-.25*t))+(R()-.5)*.25;x.strokeStyle=g();x.lineWidth=2.2-1.1*t;x.beginPath();x.moveTo(128,y);x.lineTo(128+Math.sin(a)*L,y-Math.cos(a)*L*.55);x.stroke();}}}
  else{ // a leaf cluster: twigs radiating from the bottom with small leaves
    x.strokeStyle='rgb(110,110,110)';x.lineWidth=2.4;for(let k=0;k<7;k++){const a=(k-3)*.34+(R()-.5)*.15,L=150+R()*80;x.beginPath();x.moveTo(128,252);x.lineTo(128+Math.sin(a)*L,252-Math.cos(a)*L);x.stroke();
      for(let q=0;q<17;q++){const t=.2+q/17*.8,px=128+Math.sin(a)*L*t,py=252-Math.cos(a)*L*t;for(const sd of [-1,1]){x.fillStyle=g();x.beginPath();x.ellipse(px+sd*7,py+(R()-.5)*8,13+R()*5,5+R()*2.4,sd*.75+a*.4+(R()-.5)*.5,0,7);x.fill();}}}}
  const t=texCrisp(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;return FOLTEX[kind]=t;}
// cards: [x,y,z,yaw,pitch,w,l,centred,droop,r,g,b]; cx,cy,cz: crown centre (cards are lit like a soft ball)
function folGeo(cards,cx,cy,cz){const n=cards.length,P=new Float32Array(n*12),N=new Float32Array(n*12),U=new Float32Array(n*8),C=new Float32Array(n*12),I=new Uint32Array(n*6);
  cards.forEach((k,i)=>{const [x,y,z,yaw,pit,w,l,ce,dr,r,g,b]=k,dx=Math.cos(pit)*Math.cos(yaw),dy=Math.sin(pit),dz=Math.cos(pit)*Math.sin(yaw),sx=-Math.sin(yaw)*w/2,sz=Math.cos(yaw)*w/2,o=ce?-l/2:0;
    const bx=x+dx*o,by=y+dy*o,bz=z+dz*o,tx=bx+dx*l,ty=by+dy*l-dr,tz=bz+dz*l,mx=(bx+tx)/2-cx,my=(by+ty)/2-cy,mz=(bz+tz)/2-cz,ml=Math.hypot(mx,my,mz)||1;
    P.set([bx-sx,by,bz-sz,bx+sx,by,bz+sz,tx+sx,ty,tz+sz,tx-sx,ty,tz-sz],i*12);
    for(let q=0;q<4;q++){N[i*12+q*3]=mx/ml*.8;N[i*12+q*3+1]=my/ml*.8+.45;N[i*12+q*3+2]=mz/ml*.8;const sh=q<2?.66:1.06;C[i*12+q*3]=r*sh;C[i*12+q*3+1]=g*sh;C[i*12+q*3+2]=b*sh;}
    {const a=FOLREAL?(i%2)*.5:0,b=FOLREAL?a+.5:1;U.set(FOLREAL?[a,1,b,1,b,0,a,0]:[0,0,1,0,1,1,0,1],i*8);}I.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);});
  const G2=new THREE.BufferGeometry();G2.setAttribute('position',new THREE.BufferAttribute(P,3));G2.setAttribute('normal',new THREE.BufferAttribute(N,3));G2.setAttribute('uv',new THREE.BufferAttribute(U,2));G2.setAttribute('color',new THREE.BufferAttribute(C,3));G2.setIndex(new THREE.BufferAttribute(I,1));return G2;}
function folMat(kind){const tx=folTex(kind),fk=kind+'|'+tx.uuid;if(FOLMAT[fk])return FOLMAT[fk];
  const tm=new THREE.MeshStandardMaterial({map:tx,vertexColors:true,alphaTest:.42,side:THREE.DoubleSide,roughness:1,metalness:0,envMapIntensity:.35});if(typeof lookTag==='function')lookTag(tm,'foliage',1);
  tm.onBeforeCompile=sh=>{sh.uniforms.uSun=typeof WXSUN!=='undefined'?WXSUN:{value:new THREE.Vector3(-.55,.65,-.35).normalize()};sh.uniforms.uAmb=typeof WXAMB!=='undefined'?WXAMB:{value:new THREE.Vector3(1,1,1)};if(window.WINDU){sh.uniforms.wt=WINDU;sh.uniforms.ws=WINDS;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nuniform float wt;uniform float ws;').replace('#include <begin_vertex>','#include <begin_vertex>\n{/* whole canopy leans together (phase per tree, none per leaf: no shearing), slow and small, rises with height */vec4 ip=instanceMatrix*vec4(0.,0.,0.,1.);float k=clamp(transformed.y/38.,0.,1.);k*=k;float ph=ip.x*.013+ip.z*.011;float a=(sin(wt*.55+ph)*.7+sin(wt*.95+ph*1.6+.8)*.18)*k*.8*ws;transformed.x+=a;transformed.z+=a*.4;transformed.y-=a*a*.6/max(transformed.y,2.);}');}sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFW;').replace('#include <project_vertex>','#include <project_vertex>\nvec4 fq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nfq=instanceMatrix*fq;\n#endif\nvFW=(modelMatrix*fq).xyz;');sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 uSun;uniform vec3 uAmb;varying vec3 vFW;').replace('#include <fog_fragment>','{vec3 fv=normalize(cameraPosition-vFW);float bk=pow(max(dot(-fv,normalize(uSun)),0.),3.5);gl_FragColor.rgb+=diffuseColor.rgb*uAmb*vec3(.38,.44,.14)*(.18+1.1*bk)*(vColor.g*.7+.3);}\n#include <fog_fragment>');};
  tm.customProgramCacheKey=()=>'folt'+kind;return FOLMAT[fk]=tm;}
function folPlace(list,geos,mats2,shadowG,yoff,sx,sy,snow){ // one InstancedMesh per part, same transforms
  const out=[],bt=typeof _btPass!=='undefined'&&_btPass;const col=new THREE.Color(),AUT=typeof G!=='undefined'&&G&&G.map&&G.map.mud;
  geos.forEach((g,gi)=>{const im=new THREE.InstancedMesh(g,mats2[gi],list.length);list.forEach(([x,y,s,r],i)=>{TMPM.compose(TMP.set(x,groundH(x,y)+yoff,y),TMPQ.setFromAxisAngle(_YAXIS,r),_TMPS.set(s*sx,s*sy*(.86+((i*7)%5)*.07),s*sx));im.setMatrixAt(i,TMPM);
      const j=((i*2654435761)>>>0)/4294967296;if(AUT&&gi>0&&mats2[gi].map&&mats2[gi].map===FOLTEX.leaf)col.setRGB(1.6+j*.8,1.0+j*.3,.28+j*.12);else{const k2=((i*1597334677)>>>0)/4294967296;col.setRGB(.76+j*.34+.06*k2,.79+j*.36,.74+j*.30-.05*k2);}im.setColorAt(i,col);});
    im.castShadow=(gi===0)&&!shadowG&&!bt;im.receiveShadow=true;im.userData.noDepth=true;im.updateMatrix();im.matrixAutoUpdate=false;WORLD.add(im);out.push(im);});
  if(shadowG&&!bt){const im=new THREE.InstancedMesh(shadowG,SHADOWM||(SHADOWM=new THREE.MeshBasicMaterial()),list.length);list.forEach(([x,y,s,r],i)=>{TMPM.compose(TMP.set(x,groundH(x,y)+yoff,y),TMPQ.setFromAxisAngle(_YAXIS,r),_TMPS.set(s*sx,s*sy*(.86+((i*7)%5)*.07),s*sx));im.setMatrixAt(i,TMPM);});im.castShadow=true;im.layers.set(1);im.userData.noDepth=true;im.updateMatrix();im.matrixAutoUpdate=false;WORLD.add(im);}
  return out;}
function conifer_old(v,snow,lo){const R=mulberry(v*17+3),B=Bld();B.cyl(.5,1.5,12,6,0,6,0,'#3b3026');const trunk=B.geo().toNonIndexed();trunk.computeVertexNormals();
  const cards=[],NW=lo?9:15,per=lo?4:6,H=36;
  for(let k=0;k<NW;k++){const t=k/(NW-1),y=7+t*(H-7),rad=(12.5*Math.pow(1-t,.85)+1.4)*(.92+R()*.16),ph=R()*6.28;
    for(let q=0;q<per;q++){const yaw=ph+q/per*6.283+(R()-.5)*.5,l=rad*(1.05+R()*.25),sh=.55+t*.5,c=new THREE.Color().setHSL(.255+R()*.07,.2+R()*.1,(.1+t*.06)*(.85+R()*.3));if(snow)c.lerp(new THREE.Color(.8,.84,.88),.25+R()*.3);
      cards.push([0,y,0,yaw,-.42+t*.5+(R()-.5)*.2,l*.78,l,0,l*.1,c.r*1.2,c.g*1.2,c.b*1.2]);}}
  for(let q=0;q<3;q++){const c=new THREE.Color().setHSL(.27,.22,.2);cards.push([0,H-3,0,q*2.09,1.25,5,9,0,0,c.r,c.g,c.b]);}
  return [trunk,folGeo(cards,0,20,0)];}
function broadleaf_old(kind,v,lo){const R=mulberry(v*53+11),B=Bld(),bark='#5a4733',oak=kind==='oak',cards=[],cl=()=>{const c=new THREE.Color().setHSL(.18+R()*.07,.26+R()*.1,.14+R()*.07);return c;};
  if(oak){B.cyl(.9,2.1,18,7,0,9,0,bark);const nb=4;for(let b=0;b<nb;b++){const a=b/nb*6.28+R(),L=9+R()*4,lean=.65;B.cyl(.45,.9,L,5,Math.cos(a)*Math.sin(lean)*L/2,17+Math.cos(lean)*L/2,Math.sin(a)*Math.sin(lean)*L/2,bark,Math.sin(a)*lean,0,-Math.cos(a)*lean);}
    const N=lo?22:42;for(let i=0;i<N;i++){const a=R()*6.28,u=Math.pow(R(),.55),e=R()*1.5,rr=u*13,x=Math.cos(a)*rr*Math.cos(e*.6),z=Math.sin(a)*rr*Math.cos(e*.6),y=27+Math.sin(e)*u*8-(1-u)*1.5-3,c=cl(),w=7.5+R()*4;
      cards.push([x,y,z,R()*6.28,(R()-.5)*1.6,w,w*1.05,1,w*.15,c.r,c.g,c.b]);}}
  else{B.cyl(.8,1.7,16,6,0,8,0,bark);const nb=3+(R()*2|0),tops=[];for(let b=0;b<nb;b++){const a=b/nb*6.28+R()*.6,lean=.55+R()*.25,L=10+R()*6;B.cyl(.4,.75,L,5,Math.cos(a)*Math.sin(lean)*L/2,16+Math.cos(lean)*L/2,Math.sin(a)*Math.sin(lean)*L/2,bark,Math.sin(a)*lean,0,-Math.cos(a)*lean);tops.push([Math.cos(a)*Math.sin(lean)*L,16+Math.cos(lean)*L,Math.sin(a)*Math.sin(lean)*L]);}
    for(const [tx,ty,tz] of tops)for(let q=0;q<(lo?7:14);q++){const a=R()*6.28,d=q?R()*8:0,c=cl(),w=9+R()*4;cards.push([tx+Math.cos(a)*d,ty+1+R()*2.2-d*.1,tz+Math.sin(a)*d,R()*6.28,(R()-.5)*.55,w,w,1,w*.1,c.r*1.1,c.g*1.1,c.b*.95]);}}
  const trunk=B.geo().toNonIndexed();trunk.computeVertexNormals();return [trunk,folGeo(cards,0,oak?27:ty0(cards),0)];}
// Real-texture trees: Poly Haven CC0 fir twig + leaf photos, cards laid out like real branching (rendering only)
function treeTint(kind,R,shade,snow){ // linear multipliers on the photo texture; biome decides the palette
  const th=G.map&&G.map.theme,dry=th!=='green'&&th!=='snow',j=.9+R()*.2;let r,g,b;
  if(kind==='needle'){r=1.35;g=1.65;b=1.1;if(dry){r=1.55;g=1.65;b=1.2;}}
  else if(kind==='oak'){r=1.05;g=1.6;b=.7;if(dry){r=1.3;g=1.5;b=.8;}}
  else{r=1.35;g=1.55;b=.7;if(dry){r=1.5;g=1.5;b=.85;}} // acacia / olive: dusty, olive-gold
  const k=shade*j,c=new THREE.Color(r*k*(.92+R()*.16),g*k,b*k*(.9+R()*.2));
  if(snow&&kind==='needle')c.lerp(new THREE.Color(.8,.86,.9),.35+R()*.25);return c;}
function conifer(v,snow,lo){if(!folReal('needle'))return conifer_old(v,snow,lo);FOLREAL=true;
  const R=mulberry(v*17+3),B=Bld(),tall=v?1.1:1;B.cyl(.45,1.4,14,6,0,7,0,'#43362a');const trunk=B.geo().toNonIndexed();trunk.computeVertexNormals();
  const cards=[],NW=lo?9:17,per=lo?4:7,H=37*tall;
  for(let k=0;k<NW;k++){const t=k/(NW-1),y=6+Math.pow(t,.92)*(H-6),rad=(13.5*Math.pow(1-t,.8)+2.2)*(.9+R()*.2)*(v?.82:1),ph=R()*6.28,sh=.55+.5*t+.1*R();
    for(let q=0;q<per;q++){const yaw=ph+q/per*6.283+(R()-.5)*.6,l=rad*(1.0+R()*.3),pit=-.55+t*.8+(R()-.5)*.25,c=treeTint('needle',R,sh,snow);
      cards.push([0,y,0,yaw,pit,l*.95,l,0,l*.16*(1-t*.6),c.r,c.g,c.b]);}}
  for(let q=0;q<4;q++){const c=treeTint('needle',R,1.0,snow);cards.push([0,H-4,0,q*1.57,1.15,5.5,10,0,0,c.r,c.g,c.b]);}
  return [trunk,folGeo(cards,0,20,0)];}
function broadleaf(kind,v,lo){if(!folReal('leaf'))return broadleaf_old(kind,v,lo);FOLREAL=true;
  const R=mulberry(v*53+11),B=Bld(),bark='#5b4a3a',oak=kind==='oak',cards=[],cl=(sh,k)=>treeTint(oak?'oak':'acacia',R,sh,false);
  if(oak){B.cyl(.9,2.1,18,7,0,9,0,bark);const nb=4;for(let b=0;b<nb;b++){const a=b/nb*6.28+R(),L=9+R()*4,lean=.65;B.cyl(.45,.9,L,5,Math.cos(a)*Math.sin(lean)*L/2,17+Math.cos(lean)*L/2,Math.sin(a)*Math.sin(lean)*L/2,bark,Math.sin(a)*lean,0,-Math.cos(a)*lean);}
    const N=lo?30:64;for(let i=0;i<N;i++){const a=R()*6.28,u=Math.pow(R(),.6),e=R()*1.4,rr=u*14,y=26+Math.sin(e)*u*9-(1-u)*2-3,x=Math.cos(a)*rr*Math.cos(e*.6),z=Math.sin(a)*rr*Math.cos(e*.6),
        sh=.5+.55*Math.min(1,Math.max(0,(y-18)/16))*(.6+.4*u),c=cl(sh),w=11+R()*5;
      cards.push([x,y,z,R()*6.28,(R()-.5)*1.5,w,w*1.05,1,w*.12,c.r,c.g,c.b]);}}
  else{B.cyl(.8,1.7,16,6,0,8,0,bark);const nb=3+(R()*2|0),tops=[];for(let b=0;b<nb;b++){const a=b/nb*6.28+R()*.6,lean=.55+R()*.25,L=10+R()*6;B.cyl(.4,.75,L,5,Math.cos(a)*Math.sin(lean)*L/2,16+Math.cos(lean)*L/2,Math.sin(a)*Math.sin(lean)*L/2,bark,Math.sin(a)*lean,0,-Math.cos(a)*lean);tops.push([Math.cos(a)*Math.sin(lean)*L,16+Math.cos(lean)*L,Math.sin(a)*Math.sin(lean)*L]);}
    for(const [tx,ty,tz] of tops)for(let q=0;q<(lo?8:16);q++){const a=R()*6.28,d=q?Math.sqrt(R())*9:0,sh=.65+.35*(1-d/9)*R()+.15,c=cl(sh),w=10+R()*4;cards.push([tx+Math.cos(a)*d,ty+.5+R()*2.4-d*.12,tz+Math.sin(a)*d,R()*6.28,(R()-.5)*.5,w,w,1,w*.08,c.r,c.g,c.b]);}}
  const trunk=B.geo().toNonIndexed();trunk.computeVertexNormals();return [trunk,folGeo(cards,0,oak?27:ty0(cards),0)];}
function ty0(c){let s=0;c.forEach(k=>s+=k[1]);return s/c.length-3;}
function modelTrees(){if(!MODELS.ready||!G.treePos)return false;const keys=['tree1','tree2','tree3','tree4'].filter(k=>MODELS.proto[k]);if(!keys.length)return false;
  const slopeAt=(x,y)=>Math.hypot(groundH(x+6,y)-groundH(x-6,y),groundH(x,y+6)-groundH(x,y-6))/12;
  const per=keys.map(()=>[]),con=[[],[]];G.treePos.forEach((t,i)=>{if(slopeAt(t[0],t[1])>.35)return;if((G.sceneryPos||[]).some(([sx,sy])=>Math.hypot(t[0]-sx,t[1]-sy)<75))return;const h=Math.sin(t[0]*.004)*Math.cos(t[1]*.005);if(G.map.theme==='snow'||(h>.2&&((i*7)%10)<3))con[i%2].push(t);else per[i%keys.length].push(t);});
  mats();const tkm=TRUNK_M||(TRUNK_M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.96,metalness:0}));
  {const lo=gfxLow(),snow=G.map.theme==='snow';[0,1].forEach(v=>{if(!con[v].length)return;const [tr,fo]=conifer(v,snow,lo);
    folPlace(con[v],[tr,fo],[tkm,folMat('needle')],new THREE.ConeGeometry(10,32,6).translate(0,22,0),0,.95,.95+(v?.08:0),snow);});}
  {const all=[].concat(...per).filter((t,i)=>(i*37)%10<6&&!(G.sceneryPos||[]).some(([sx,sy])=>Math.hypot(t[0]-sx,t[1]-sy)<75));const VAR=3,lists=[[],[],[]],palms=[];all.forEach((t,i)=>{const nearW=Math.abs(G.map.depth(t[0],t[1]))<G.map.hw(t[0])+420;if((nearW&&i%3!==0)||i%7===0)palms.push(t);else lists[i%VAR].push(t);});
   if(palms.length){const R=mulberry(77),B=Bld(),bark='#7a6448',lo2=gfxLow();let px=0,py=0,pz=0;for(let k=0;k<5;k++){const ny=py+6.72,nx=px+k*.65;B.cyl(1.1-k*.10,1.25-k*.10,7.0,5,(px+nx)/2,(py+ny)/2,0,k%2?bark:'#6b563c',0,0,-.11*k);px=nx;py=ny;}
     if(folReal('needle')){FOLREAL=true;const cards=[],NF=lo2?8:14;for(let f=0;f<NF;f++){const a=f/NF*6.283+R()*.35,sh=.75+R()*.3;let sx=px,sy=py,sz=0;
        for(let q=0;q<2;q++){const l=q?10:11,pit=q?-.1-R()*.3:.55+R()*.2,c=treeTint('acacia',R,sh*1.25,false);cards.push([sx,sy,sz,a,pit,13,l,0,q?3:0,c.r,c.g,c.b]);sx+=Math.cos(pit)*Math.cos(a)*l;sy+=Math.sin(pit)*l-(q?3:0);sz+=Math.cos(pit)*Math.sin(a)*l;}}
       B.sph(1.6,px,py-.5,0,'#5d4a30');const tg=B.geo().toNonIndexed();tg.computeVertexNormals();
       folPlace(palms,[tg,folGeo(cards,px,py+2,0)],[tkm,folMat('needle')],new THREE.ConeGeometry(10,8,5).translate(px,py+1,0),-.5,.95,1,false);}
     else{
     for(let f=0;f<12;f++){const a=f/12*6.283+R()*.3,len=14+R()*5;for(let q=0;q<5;q++){const t=(q+.5)/5,d=t*len,droop=-Math.pow(t,1.7)*10+2.5;const g=new THREE.ConeGeometry(4.2*(1-t*.55),len/5+2,4);g.rotateZ(Math.PI/2);g.scale(1,.3,1);g.rotateY(-a);const c=new THREE.Color().setHSL(.22+R()*.04,.42,.2+t*.05);parts_add(B,g,px+Math.cos(a)*d,py+droop,Math.sin(a)*d,c);}}
     B.sph(1.6,px,py-.5,0,'#5d4a30');
     const g=B.geo().toNonIndexed();g.computeVertexNormals();smoothNorm(g);const tm=rotM('palm_old',()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,side:THREE.DoubleSide});weather(m,.3);if(typeof lookTag==='function')lookTag(m,'foliage',1);return m;});const im=new THREE.InstancedMesh(g,tm,palms.length);
     palms.forEach(([x,y,s,r],i)=>{TMPM.compose(TMP.set(x,groundH(x,y)-.5,y),TMPQ.setFromAxisAngle(_YAXIS,r),_TMPS.set(s*.95,s*(.9+((i*7)%5)*.06),s*.95));im.setMatrixAt(i,TMPM);});im.castShadow=!(typeof _btPass!=='undefined'&&_btPass);im.receiveShadow=true;im.updateMatrix();im.matrixAutoUpdate=false;WORLD.add(im);}}
   {const lo=gfxLow();for(let v=0;v<VAR;v++){if(!lists[v].length)continue;const oak=v===2,[tr,fo]=broadleaf(oak?'oak':'acacia',v,lo);
    folPlace(lists[v],[tr,fo],[tkm,folMat('leaf')],oak?new THREE.IcosahedronGeometry(13,0).scale(1,.7,1).translate(0,27,0):new THREE.IcosahedronGeometry(12,0).scale(1,.32,1).translate(0,20,0),-.5,1.05,1.05);}}
   return true;}
  keys.forEach((k,ki)=>{const root=MODELS.proto[k].scene;const n=normScale(root,'y',40);root.updateMatrixWorld(true);const base=new THREE.Matrix4().compose(new THREE.Vector3(-n.cx*n.s,-n.my*n.s,-n.cz*n.s),new THREE.Quaternion(),new THREE.Vector3(n.s,n.s,n.s));
    root.traverse(mm=>{if(!mm.isMesh)return;const tm=mm.material.clone();weather(tm,.5);if(typeof lookTag==='function')lookTag(tm,'foliage',1);if(tm.color){tm.color.offsetHSL(.02,-.2,.03);}tm.roughness=1;tm.metalness=0;const im=new THREE.InstancedMesh(mm.geometry,tm,per[ki].length);const local=new THREE.Matrix4().multiplyMatrices(base,mm.matrixWorld);
      per[ki].forEach(([x,y,s,r],i)=>{const M=new THREE.Matrix4().compose(new THREE.Vector3(x,groundH(x,y),y),new THREE.Quaternion().setFromAxisAngle(_YAXIS,r),new THREE.Vector3(s,s*(.85+((i*7)%5)*.07),s));M.multiply(local);im.setMatrixAt(i,M);});
      im.castShadow=!(typeof _btPass!=='undefined'&&_btPass);im.receiveShadow=true;im.updateMatrix();im.matrixAutoUpdate=false;WORLD.add(im);});});return true;}
function scenery(){G.sceneryPos=[];if(!MODELS.ready||!G.map)return;mats();const R=mulberry((G.seed||1)*7+41),M=G.map,rm=G.roadMask;let placed=0;
  const ok=(x,y)=>{if(x<120||y<120||x>MAPW-120||y>MAPH-120)return false;if(Math.abs(M.depth(x,y))<M.hw(x)+120)return false;if(BASES.some(([bx,by])=>Math.hypot(x-bx,y-by)<520))return false;if(M.fields.some(f=>Math.hypot(f.x-x,f.y-y)<f.r+120))return false;if(M.oil.some(o=>Math.hypot(o.x-x,o.y-y)<140))return false;if(rm&&rm.f&&rm.f[(y/rm.C|0)*rm.w+(x/rm.C|0)]>.05)return false;
    const sl=Math.hypot(groundH(x+10,y)-groundH(x-10,y),groundH(x,y+10)-groundH(x,y-10))/20;return sl<.15;};
  {const hg=rotG('hedge_g',()=>{const HB=Bld(),st='#3a3a36';for(const [rx,rz] of [[0,0],[Math.PI/2,0],[0,Math.PI/2]]){HB.box(2.6,26,2.6,0,0,0,st,rx+.5,0,rz);}return HB.geo();});
   const hm=rotM('hedge_m',()=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.58});weather(m,.9);if(typeof lookTag==='function')lookTag(m,'metal');return m;});const HP=[];
   for(let k=0;k<60&&HP.length<34;k++){const cx=R()*MAPW,cy=R()*MAPH;if(!ok(cx,cy))continue;for(let j=0;j<3+(R()*3|0);j++){const x=cx+(R()-.5)*90,y=cy+(R()-.5)*40;if(ok(x,y))HP.push([x,y,R()*6.28]);}}
   const im=new THREE.InstancedMesh(hg,hm,HP.length);HP.forEach(([x,y,r],i)=>{TMPM.compose(TMP.set(x,groundH(x,y)+6,y),TMPQ.setFromAxisAngle(_YAXIS,r),_TMPS.set(1.1,1.1,1.1));im.setMatrixAt(i,TMPM);});im.castShadow=true;im.receiveShadow=true;im.updateMatrix();im.matrixAutoUpdate=false;WORLD.add(im);G.hedgePos=HP;
   G.craters=[];for(let k=0;k<45;k++){const x=R()*MAPW,y=R()*MAPH;if(ok(x,y))G.craters.push([x,y,8+R()*10]);}}
  const ruinG=rotG('ruin_g',()=>{const B=Bld(),w='#9b8a6e',w2='#8a7a60';B.box(46,10,3,0,5,-15,w);B.box(3,13,30,-23,6.5,0,w);B.box(3,8,14,23,4,-8,w2);B.box(20,6,3,12,3,15,w2,0,0,.15);B.box(12,3,3,-14,1.5,15,w2);
    for(const [x,z] of [[-12,-15],[8,-15]])B.box(5,4,3.4,x,5,-15,'#2a2620');B.box(14,3,10,6,1.5,-2,'#7f735d',.3,.4,0);B.box(8,2,6,-10,1,6,'#6e6352',0,.8,.2);B.box(48,.6,32,0,.3,0,'#7a6e58');return B.geo();});
  for(const c of (G.ruins||[])){const g=new THREE.Group();g.position.set(c.x,groundH(c.x,c.y),c.y);g.rotation.y=c.rot;WORLD.add(g);c.obj=g;g.visible=!c.dead;(G.sceneryPos=G.sceneryPos||[]).push([c.x,c.y,0]);
    const m=mesh(ruinG);m.castShadow=m.receiveShadow=true;g.add(m);propObj('barrel',-16,-8,0,g);propObj('crate',16,6,.4,g);freezeStatic(g);g.updateMatrix();g.matrixAutoUpdate=false;}
  const scRuinG=rotG('sc_ruin_g',()=>{const B=Bld(),w='#9b8a6e';B.box(60,9,4,0,4.5,-20,w);B.box(4,14,40,-30,7,0,w);B.box(22,6,4,18,3,20,w,0,0,.2);B.box(14,3,10,10,1.5,-6,'#7f735d',.3,.4,0);B.box(8,2,6,-12,1,8,'#6e6352',0,.8,.2);return B.geo();});
  const scWreckG=rotG('sc_wreck_g',()=>{const B=Bld();B.box(18,7,10,0,3.5,0,'#2b2723',0,0,.1);B.box(10,5,9,-2,8,0,'#221f1c');return B.geo();});
  for(let tries=0;tries<400&&placed<9;tries++){const x=R()*MAPW,y=R()*MAPH;if(!ok(x,y))continue;placed++;if(placed%3===0)continue;const g=new THREE.Group();g.position.set(x,groundH(x,y),y);g.rotation.y=R()*6.28;g.userData.scenery=1;WORLD.add(g);const kind=placed%3;(G.sceneryPos=G.sceneryPos||[]).push([x,y,kind]);
    if(kind===0){const m=mesh(scRuinG);m.castShadow=m.receiveShadow=true;g.add(m);propObj('barrel',-20,-10,0,g);propObj('crate',22,-8,.4,g);}
    else if(kind===1){for(let i=-2;i<=2;i++)propObj('sandbag',i*14,0,(i%2)*.15,g);propObj('sandbag',-34,10,1.2,g);propObj('sandbag',34,10,-1.2,g);propObj('crate',0,14,.3,g);propObj('barrel',10,16,0,g);}
    else{propObj(R()<.5?'container':'containerG',0,0,.1,g);propObj('barrel',22,10,0,g);propObj('barrel',26,4,0,g);propObj('pallet',-20,8,.5,g);const m=mesh(scWreckG);m.position.set(-8,0,-26);m.rotation.y=.7;m.castShadow=true;g.add(m);{const v=new THREE.Vector3(-8,0,-26).applyAxisAngle(_YAXIS,g.rotation.y);const sp=G.sceneryPos[G.sceneryPos.length-1];sp[3]=x+v.x;sp[4]=y+v.z;}scorch(x-8,y-26,14);}
    freezeStatic(g);g.updateMatrix();g.matrixAutoUpdate=false;}}
loadModels();


// ---- jet engine exhaust (Abdullah 2026-11-05: the flat yellow wedge behind the jets) ----
// nozzle finder: rays from behind the model (+x direction) over a y/z grid; nozzles = the rearmost THICK parts (hit on
// neighbouring rows and columns, so thin tail fins and stabilisers don't count), clustered left/right of the centreline
const JETNZ=new Map();
function jetNozzles(o,yaw,bb){const L=bb.max.x-bb.min.x,W=bb.max.z-bb.min.z,H=bb.max.y-bb.min.y,RC=new THREE.Raycaster(),dir=new THREE.Vector3(1,0,0),orig=new THREE.Vector3(),NZ=15,NY=7,cells=[];
  for(let j=0;j<NY;j++){const y=bb.min.y+H*(.12+.5*j/(NY-1));for(let i=0;i<NZ;i++){const z=(bb.min.z+bb.max.z)/2+W*(-.22+.44*i/(NZ-1));RC.set(orig.set(bb.min.x-30,y,z),dir);RC.far=L+60;
    let hx=null;for(const q of RC.intersectObject(yaw,true)){if(q.object.material&&q.object.material.visible===false)continue;if(!q.object.isMesh)continue;hx=q.point.x;break;}cells.push({i,j,y,z,x:hx});}}
  const at=(i,j)=>i>=0&&j>=0&&i<NZ&&j<NY?cells[j*NZ+i]:null,tol=L*.025;
  const thick=cells.filter(c=>{if(c.x===null)return false;let n=0;for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const d=at(c.i+di,c.j+dj);if(d&&d.x!==null&&Math.abs(d.x-c.x)<tol)n++;}return n>=3;});
  if(!thick.length)return null;const mx=Math.min(...thick.map(c=>c.x)),rear=thick.filter(c=>c.x<=mx+L*.03);
  const cz=(bb.min.z+bb.max.z)/2,grp=[rear.filter(c=>c.z<cz-W*.015),rear.filter(c=>c.z>cz+W*.015)],mid=rear.filter(c=>Math.abs(c.z-cz)<=W*.015);
  const mk=g=>{const y=g.reduce((a,c)=>a+c.y,0)/g.length,z=g.reduce((a,c)=>a+c.z,0)/g.length,x=Math.min(...g.map(c=>c.x)),sp=Math.max(Math.max(...g.map(c=>c.z))-Math.min(...g.map(c=>c.z)),Math.max(...g.map(c=>c.y))-Math.min(...g.map(c=>c.y)));
    const p=o.worldToLocal(orig.set(x,y,z));return {x:p.x+.2,y:p.y,z:p.z,r:Math.max(W*.018,Math.min(W*.05,sp*.5+W*.012))};};
  // two separate engines only if both sides have nozzle cells and the middle doesn't dominate
  if(grp[0].length&&grp[1].length&&mid.length<Math.min(grp[0].length,grp[1].length)){const a=mk(grp[0]),b=mk(grp[1]),r=(a.r+b.r)/2,y=(a.y+b.y)/2,z=(Math.abs(a.z)+Math.abs(b.z))/2,x=Math.max(a.x,b.x);return [{x,y,z:-z,r},{x,y,z,r}];}
  const one=mk(rear);one.z=0;return [one];}
// unit plume (nozzle radius 1, pointing -x): crossed soft quads textured with a plume strip (white-hot core, shock
// diamonds, orange fade, soft edges) + a round glow filling the nozzle exit. Additive, one shared material + texture.
function jetPlumeGeo(){if(jetPlumeGeo.g)return jetPlumeGeo.g;const P=[],U=[],I=[];
  const quad=(a,b,c,d,ua,ub,uc,ud)=>{const n=P.length/3;P.push(...a,...b,...c,...d);U.push(...ua,...ub,...uc,...ud);I.push(n,n+1,n+2,n,n+2,n+3);};
  const hw=2.3,x0=.25,x1=-11;
  quad([x0,-hw,0],[x1,-hw,0],[x1,hw,0],[x0,hw,0],[0,.5],[1,.5],[1,1],[0,1]);   // plume, vertical plane
  quad([x0,0,-hw],[x1,0,-hw],[x1,0,hw],[x0,0,hw],[0,.5],[1,.5],[1,1],[0,1]);   // plume, horizontal plane
  quad([-.06,-1.3,-1.3],[-.06,-1.3,1.3],[-.06,1.3,1.3],[-.06,1.3,-1.3],[0,0],[.5,0],[.5,.5],[0,.5]); // nozzle glow
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeBoundingSphere();return jetPlumeGeo.g=g;}
// texture atlas 128x128: top half = plume strip (u: nozzle -> tail), bottom-left = round nozzle glow
function jetPlumeMat(){if(jetPlumeMat.m)return jetPlumeMat.m;const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),im=x.createImageData(128,128),D=im.data;
  for(let py=0;py<64;py++)for(let px=0;px<128;px++){const t=px/127,s=Math.abs(py-31.5)/31.5,w=.22+.5*t,core=Math.exp(-Math.pow(s/w,2)*2.6),inner=Math.exp(-Math.pow(s/(w*.38),2)*2.6);
    const dia=Math.pow(Math.max(0,Math.cos(t*Math.PI*9)),8)*(t<.62?1:0)*inner,fade=Math.pow(1-t,1.5)*Math.min(1,t*14+.25);
    const a=Math.min(1,(core*.6+inner*.75+dia)*fade),k=Math.min(1,t*1.6),G=.9-.42*k+.08*dia,B=.72-.62*k+.2*dia,o=(py*128+px)*4;
    D[o]=255;D[o+1]=255*Math.min(1,G);D[o+2]=255*Math.max(0,Math.min(1,B));D[o+3]=255*a;}
  for(let py=64;py<128;py++)for(let px=0;px<64;px++){const r=Math.hypot(px-31.5,py-95.5)/31.5,a=Math.max(0,1-r),v=a*a*(3-2*a),o=(py*128+px)*4;
    D[o]=255;D[o+1]=255*(.62+.3*v);D[o+2]=255*(.25+.45*v*v);D[o+3]=255*Math.min(1,v*1.15);}
  x.putImageData(im,0,0);const tex=texCrisp(new THREE.CanvasTexture(cv));tex.colorSpace=THREE.SRGBColorSpace;
  return jetPlumeMat.m=new THREE.MeshBasicMaterial({map:tex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false});}

/* ================= FACTION LOOKS (Step 1): national markings + add-on kits =================
   Every aircraft, ship and combat vehicle gets ONE extra merged mesh (one draw call) carrying its nation's flag/roundel
   decals and a small kit (flags on poles, sandbags, ERA blocks, cope cage, red stars, antennas). The mesh geometry is
   built once per model+nation and shared; textures come from one shared atlas. On Low graphics (phones) ground vehicles
   skip the kit entirely; aircraft/ships keep only the cheap decals. Visuals only - nothing here touches the simulation. */
const KFAC=['US','TR','IL','EU','FR','DE','UA','RU','IR','SA','AE','PK','IN','CN','KP','KR','EG','IQ','SY','CU','RS','DW','GB','AU','CA','JP'];
// nations-a1: Poland, Azerbaijan, Jordan, Kurdistan Region, Italy, Greece, Spain - looks on the shared models (visual only)
const NATX_RT={},NATX_NAVY={},NATX_FLAG={};
{const L={PL:{tk:'kf51',he:'apache',je:'f16',sol:'sol_w',fl:{veh:'#6a6e4a',ca:'#8a7a52',cb:'#3a4030',uni:'#6f7350',pat:1},cx:{p:1,s:1,c:'#6a7048',t:'#dc143c',w:3},ax:{b:'#7d8388',p:3,h:{b:'#4f5541',p:3}},ch:'#4f5a3a',rt:'#b3ae98'},
 AZ:{tk:'t90',he:'mi24',je:'mig29',sol:'sol_e',fl:{veh:'#8a8460',ca:'#6a6040',cb:'#3f3a2a',uni:'#7a7650',pat:0},cx:{p:0,s:1,c:'#8f8a62',t:'#00b5e2',w:3},ax:{b:'#8a9095',p:3,h:{b:'#5b6045',p:3}},ch:'#5f5f3e',rt:'#c3b48c',nv:'slav'},
 JO:{tk:'leo2',he:'uh60',je:'f16',sol:'sol_w',fl:{veh:'#b0996c',ca:'#8e7a52',cb:'#5c5036',uni:'#a89468',pat:3},cx:{p:3,s:1,c:'#c4b080',t:'#007a3d',w:3},ax:{b:'#8d9296',p:3,h:{b:'#5b6045',p:3}},ch:'#6a6040',rt:'#d0bb90'},
 KD:{tk:'t72',he:'uh60',je:'mig29',sol:'sol_w',fl:{veh:'#7c7a56',ca:'#5e5a3c',cb:'#3a3826',uni:'#6e6c48',pat:1},cx:{p:1,s:1,c:'#7a7852',t:'#ed1c24',w:3},ax:{b:'#8a9095',p:3,h:{b:'#5b6045',p:3}},ch:'#5a5a3c',rt:'#c3ae86',nv:'slav'},
 IT:{tk:'leo2',he:'ah1',je:'typhoon',sol:'sol_w',fl:{veh:'#6c6f4a',ca:'#8a7a52',cb:'#3f4630',uni:'#6a6e4c',pat:1},cx:{p:1,s:1,c:'#6c7048',t:'#009246',w:3},ax:{b:'#80878b',p:3,h:{b:'#4b5143',p:3}},ch:'#4b5a3a',rt:'#b5b2a6'},
 GR:{tk:'leo2',he:'apache',je:'f16',sol:'sol_w',fl:{veh:'#6f7048',ca:'#7a6a44',cb:'#3a3c2a',uni:'#707250',pat:1},cx:{p:1,s:1,c:'#707448',t:'#0d5eaf',w:3},ax:{b:'#7f858a',p:3,h:{b:'#4b5143',p:3}},ch:'#4a5638',rt:'#bdb49c'},
 ES:{tk:'leo2',he:'apache',je:'typhoon',sol:'sol_w',fl:{veh:'#74724c',ca:'#8a7a52',cb:'#3f3c2a',uni:'#74724e',pat:1},cx:{p:1,s:1,c:'#767450',t:'#c60b1e',w:3},ax:{b:'#80878b',p:3,h:{b:'#4b5143',p:3}},ch:'#555a3a',rt:'#b8b09a'}};
 for(const k in L){const q=L[k];RMAP.tank[k]=q.tk;RMAP.heli[k]=q.he;RMAP.jet[k]=q.je;SOLV[k]=q.sol;FLOOK[k]=q.fl;CAMOX[k]=q.cx;AIRX[k]=q.ax;CHAMP_TINT[k]=q.ch;NATX_RT[k]=q.rt;if(q.nv)NATX_NAVY[k]=q.nv;KFAC.push(k);}
 NATX_FLAG.PL=c=>c.hs(['#ffffff','#dc143c']);
 NATX_FLAG.AZ=c=>{c.hs(['#00b5e2','#ef3340','#509e2f']);c.crescent(54,36,10,'#fff','#ef3340',.3);c.star(70,36,5,'#fff',8);};
 NATX_FLAG.JO=c=>{c.hs(['#000000','#ffffff','#007a3d']);const x=c.x;x.fillStyle='#ce1126';x.beginPath();x.moveTo(0,0);x.lineTo(50,36);x.lineTo(0,c.H);x.closePath();x.fill();c.star(16,36,6,'#fff',7);};
 NATX_FLAG.KD=c=>{c.hs(['#ed1c24','#ffffff','#278e43']);c.circ(60,36,9,'#fbd44a');};
 NATX_FLAG.IT=c=>c.vs(['#009246','#ffffff','#ce2b37']);
 NATX_FLAG.GR=c=>{for(let i=0;i<9;i++)c.rect(i%2?'#ffffff':'#0d5eaf',0,i*c.H/9,c.W,c.H/9+1);c.rect('#0d5eaf',0,0,45,40);c.rect('#ffffff',18,0,9,40);c.rect('#ffffff',0,16,45,8);};
 NATX_FLAG.ES=c=>{c.rect('#c60b1e',0,0,c.W,c.H);c.rect('#ffc400',0,c.H/4,c.W,c.H/2);};}
// nations-b1: Taiwan, Philippines, Vietnam, Indonesia, Thailand, Kazakhstan, Afghanistan (neutral stylised emblem), Oman - looks on the shared models (visual only)
{const L={ TW:{tk:'abrams',he:'apache',je:'f16',sol:'sol_w',fl:{veh:'#6a7048',ca:'#4e5a38',cb:'#2f3626',uni:'#5d6a45',pat:1},cx:{p:1,s:1,c:'#d8d0b8',t:'#1c3f94',w:3},ax:{b:'#80878b',p:3,h:{b:'#4f5541',p:3}},ch:'#4f5a3a',rt:'#b5b2a6'},
 PH:{tk:'kf51',he:'uh60',je:'f16',sol:'sol_w',fl:{veh:'#5c6a45',ca:'#8a7a4e',cb:'#33402c',uni:'#4e5c3a',pat:0},cx:{p:1,s:1,c:'#d6cdb0',t:'#0038a8',w:3},ax:{b:'#80878b',p:3,h:{b:'#4f5541',p:3}},ch:'#4a5a3a',rt:'#b9b4a2'},
 VN:{tk:'t90',he:'mi24',je:'su35',sol:'sol_e',fl:{veh:'#5a6a3e',ca:'#3e4a2a',cb:'#8a7e50',uni:'#566640',pat:1},cx:{p:1,s:1,c:'#d9cfa6',t:'#da251d',w:3},ax:{b:'#878d91',p:3,h:{b:'#575d47',p:3}},ch:'#4e5a38',rt:'#b0aa94',nv:'slav'},
 ID:{tk:'kf51',he:'apache',je:'su35',sol:'sol_w',fl:{veh:'#4e5a3c',ca:'#7a4a2e',cb:'#2c3624',uni:'#5a6a3a',pat:1},cx:{p:1,s:1,c:'#dcd2b4',t:'#c8102e',w:3},ax:{b:'#80878b',p:3,h:{b:'#4f5541',p:3}},ch:'#4a5535',rt:'#b9ad96'},
 TH:{tk:'abrams',he:'uh60',je:'typhoon',sol:'sol_w',fl:{veh:'#5e6840',ca:'#8a7a4e',cb:'#2e3824',uni:'#58633d',pat:0},cx:{p:1,s:1,c:'#d9d0b0',t:'#2d2a4a',w:3},ax:{b:'#80878b',p:3,h:{b:'#4f5541',p:3}},ch:'#4c5636',rt:'#b7ae98'},
 KZ:{tk:'t90',he:'mi24',je:'su35',sol:'sol_e',fl:{veh:'#8a8460',ca:'#5c6a44',cb:'#4a4030',uni:'#7a7a54',pat:3},cx:{p:1,s:1,c:'#c9c2a0',t:'#00afca',w:4},ax:{b:'#878d91',p:3,h:{b:'#575d47',p:3}},ch:'#5a5a3e',rt:'#b3ae9a',nv:'slav'},
 AF:{tk:'t90',he:'mi24',je:'mig29',sol:'sol_e',fl:{veh:'#8a7e5c',ca:'#6a6244',cb:'#4a4430',uni:'#6a6a4a',pat:0},cx:{p:6,s:1,c:'#cdbf9c',t:'#5a6b45',w:4},ax:{b:'#878d91',p:3,h:{b:'#575d47',p:3}},ch:'#5a5a40',rt:'#c1b08a',nv:'slav'},
 OM:{tk:'kf51',he:'uh60',je:'typhoon',sol:'sol_w',fl:{veh:'#b4a27a',ca:'#8a7a52',cb:'#6a5a3a',uni:'#b0a074',pat:0},cx:{p:6,s:1.05,c:'#e0d2ad',t:'#a30d2d',w:4},ax:{b:'#b7a17a',p:0,h:{b:'#b8a37e',p:3}},ch:'#6a5f42',rt:'#cdb68a'}};
 for(const k in L){const q=L[k];RMAP.tank[k]=q.tk;RMAP.heli[k]=q.he;RMAP.jet[k]=q.je;SOLV[k]=q.sol;FLOOK[k]=q.fl;CAMOX[k]=q.cx;AIRX[k]=q.ax;CHAMP_TINT[k]=q.ch;NATX_RT[k]=q.rt;if(q.nv)NATX_NAVY[k]=q.nv;KFAC.push(k);}
 NATX_FLAG.TW=c=>{const{x,rect,W,H}=c;rect('#fe0000',0,0,W,H);rect('#000095',0,0,W/2,H/2);x.fillStyle='#fff';x.beginPath();x.arc(30,18,8,0,7);x.fill();for(let i=0;i<12;i++){const a=i/12*6.283;x.beginPath();x.moveTo(30+Math.cos(a-.12)*8,18+Math.sin(a-.12)*8);x.lineTo(30+Math.cos(a)*13,18+Math.sin(a)*13);x.lineTo(30+Math.cos(a+.12)*8,18+Math.sin(a+.12)*8);x.fill();}};
 NATX_FLAG.PH=c=>{const{x,rect,star,circ,W,H}=c;rect('#0038a8',0,0,W,H/2);rect('#ce1126',0,H/2,W,H/2);x.fillStyle='#fff';x.beginPath();x.moveTo(0,0);x.lineTo(52,H/2);x.lineTo(0,H);x.closePath();x.fill();circ(14,H/2,6,'#fcd116');star(7,H/2-14,3,'#fcd116');star(7,H/2+14,3,'#fcd116');star(26,H/2,3,'#fcd116');};
 NATX_FLAG.VN=c=>{c.rect('#da251d',0,0,c.W,c.H);c.star(60,37,22,'#ffff00');};
 NATX_FLAG.ID=c=>c.hs(['#ce1126','#ffffff']);
 NATX_FLAG.TH=c=>{c.hs(['#a51931','#f4f5f8','#2d2a4a','#2d2a4a','#f4f5f8','#a51931']);c.rect('#2d2a4a',0,24,c.W,24);};
 NATX_FLAG.KZ=c=>{const{x,rect,circ,W,H}=c;rect('#00afca',0,0,W,H);circ(60,34,14,'#fec50c');for(let i=0;i<16;i++){const a=i/16*6.283;x.fillStyle='#fec50c';x.beginPath();x.moveTo(60+Math.cos(a-.1)*15,34+Math.sin(a-.1)*15);x.lineTo(60+Math.cos(a)*21,34+Math.sin(a)*21);x.lineTo(60+Math.cos(a+.1)*15,34+Math.sin(a+.1)*15);x.fill();}};
 NATX_FLAG.AF=c=>{c.hs(['#2f3b2a','#c9c2a2','#5a6b45']);c.circ(60,36,9,'#c9c2a2');c.circ(60,36,5,'#2f3b2a');};
 NATX_FLAG.OM=c=>{const{x,rect,W,H}=c;rect('#fff',0,0,W,H/3);rect('#db161b',0,H/3,W,H/3);rect('#008000',0,2*H/3,W,H/3);rect('#db161b',0,0,28,H);x.fillStyle='#fff';x.fillRect(10,22,8,2);x.fillRect(8,30,12,3);x.fillRect(10,38,8,2);};}

// nations-b2: Algeria, Morocco, Nigeria, South Africa, Ethiopia, Libya, Sudan (LY/SD neutral stylised national armies) - looks on the shared models (visual only)
{const L={ DZ:{tk:'t90',he:'mi28',je:'su35',sol:'sol_e',fl:{veh:'#8a7a4e',ca:'#a89464',cb:'#5a5236',uni:'#8a8052',pat:0},cx:{p:0,s:1,c:'#8a7a4e',t:'#1b7a3d',w:3},ax:{b:'#878d91',p:3,h:{b:'#c9b48c',p:3}},ch:'#6a5f42',rt:'#c9b48c',nv:'slav'},
 MA:{tk:'abrams',he:'apache',je:'f16',sol:'sol_w',fl:{veh:'#a89466',ca:'#a08c5c',cb:'#5c4e32',uni:'#a4966a',pat:0},cx:{p:0,s:1,c:'#a89466',t:'#b3262e',w:3},ax:{b:'#878d91',p:3,h:{b:'#cdb68a',p:3}},ch:'#6a5f42',rt:'#cdb68a'},
 NG:{tk:'kf51',he:'mi24',je:'mig29',sol:'sol_w',fl:{veh:'#5f6a3e',ca:'#4a5a30',cb:'#3a3a28',uni:'#566a3a',pat:1},cx:{p:1,s:1,c:'#5f6a3e',t:'#008751',w:3},ax:{b:'#878d91',p:3,h:{b:'#b3ae98',p:3}},ch:'#4a5535',rt:'#b3ae98'},
 ZA:{tk:'kf51',he:'apache',je:'typhoon',sol:'sol_w',fl:{veh:'#7a7452',ca:'#8a7a52',cb:'#4a4430',uni:'#7a7a50',pat:0},cx:{p:0,s:1,c:'#7a7452',t:'#007749',w:3},ax:{b:'#878d91',p:3,h:{b:'#b9b49c',p:3}},ch:'#5a5a3e',rt:'#b9b49c'},
 ET:{tk:'t90',he:'mi24',je:'su35',sol:'sol_e',fl:{veh:'#6a6a44',ca:'#5a6a3a',cb:'#3a3a28',uni:'#66684a',pat:1},cx:{p:1,s:1,c:'#6a6a44',t:'#078930',w:3},ax:{b:'#878d91',p:3,h:{b:'#b3ae9a',p:3}},ch:'#4c5636',rt:'#b3ae9a',nv:'slav'},
 LY:{tk:'t90',he:'mi24',je:'mig29',sol:'sol_e',fl:{veh:'#a89466',ca:'#b09c6c',cb:'#6a5a3a',uni:'#a8986a',pat:0},cx:{p:0,s:1,c:'#a89466',t:'#4a4f55',w:3},ax:{b:'#878d91',p:3,h:{b:'#c1b08a',p:3}},ch:'#6a5f42',rt:'#c1b08a',nv:'slav'},
 SD:{tk:'t90',he:'mi24',je:'mig29',sol:'sol_e',fl:{veh:'#a89a6e',ca:'#b0a070',cb:'#6a5e3c',uni:'#a89c70',pat:0},cx:{p:0,s:1,c:'#a89a6e',t:'#4b5246',w:3},ax:{b:'#878d91',p:3,h:{b:'#c1b08a',p:3}},ch:'#6a5f42',rt:'#c1b08a',nv:'slav'}};
 for(const k in L){const q=L[k];RMAP.tank[k]=q.tk;RMAP.heli[k]=q.he;RMAP.jet[k]=q.je;SOLV[k]=q.sol;FLOOK[k]=q.fl;CAMOX[k]=q.cx;AIRX[k]=q.ax;CHAMP_TINT[k]=q.ch;NATX_RT[k]=q.rt;if(q.nv)NATX_NAVY[k]=q.nv;KFAC.push(k);RMAP.dozer[k]='jd550';RMAP.ship[k]='frw';}
 for(const k of ['MA','ZA'])MIL_TANK[k]={m:'tankE',fit:'long',size:56};

 NATX_FLAG.DZ=c=>{const{x,rect,W,H}=c;rect('#fff',0,0,W,H);rect('#1b7a3d',0,0,W/2,H);c.crescent(62,36,14,'#d21034','#fff',.3);c.star(68,36,6,'#d21034');};
 NATX_FLAG.MA=c=>{const{x,rect,W,H}=c;rect('#c1272d',0,0,W,H);x.strokeStyle='#006233';x.lineWidth=3;x.beginPath();for(let i=0;i<5;i++){const a=-1.5708+i*2.513;i?x.lineTo(60+Math.cos(a)*16,36+Math.sin(a)*16):x.moveTo(60+Math.cos(a)*16,36+Math.sin(a)*16);}x.closePath();x.stroke();};
 NATX_FLAG.NG=c=>{c.rect('#008751',0,0,c.W,c.H);c.rect('#fff',c.W/3,0,c.W/3,c.H);};
 NATX_FLAG.ZA=c=>{const{x,rect,W,H}=c;rect('#e03c31',0,0,W,H/2);rect('#001489',0,H/2,W,H/2);x.fillStyle='#fff';x.beginPath();x.moveTo(0,0);x.lineTo(46,36);x.lineTo(0,H);x.closePath();x.fill();x.fillStyle='#007749';x.beginPath();x.moveTo(0,6);x.lineTo(38,36);x.lineTo(0,H-6);x.closePath();x.fill();x.fillStyle='#000';x.beginPath();x.moveTo(0,16);x.lineTo(20,36);x.lineTo(0,H-16);x.closePath();x.fill();};
 NATX_FLAG.ET=c=>{c.hs(['#078930','#fcdd09','#da121a']);c.circ(60,36,11,'#0f47af');c.star(60,36,9,'#fcdd09');};
 NATX_FLAG.LY=c=>{c.rect('#4a4f55',0,0,c.W,c.H);c.rect('#a89466',0,c.H-14,c.W,4);c.star(60,34,12,'#d9d4c4');};
 NATX_FLAG.SD=c=>{c.rect('#4b5246',0,0,c.W,c.H);c.rect('#a89a6e',0,c.H-14,c.W,4);c.star(60,34,12,'#d9d4c4');};}
// nation-obbd: Palestine Islamic Brigade (OB, was Olive Brigades) and Desert Islamic Faction (BI, was Black Desert Insurgency). Looks on shared models; ORIGINAL emblems in the printed-cloth style (no real group's banner, seal, shahada or slogan).
{const L={ OB:{tk:'hilux',he:null,je:null,sol:'sol_m',fl:{veh:'#767860',ca:'#8a8668',cb:'#464838',uni:'#5c6048',pat:1},cx:{p:1,s:1,c:'#787a62',t:'#1c7c3a',w:3},ax:{b:'#878d91',p:3,h:{b:'#aeb09a',p:3}},ch:'#4a5036',rt:'#aba492',nv:'slav'},
 BI:{tk:'t90',he:'mi24',je:'mig29',sol:'sol_e',fl:{veh:'#9a8a62',ca:'#a89a6c',cb:'#3a3a3e',uni:'#8f8460',pat:0},cx:{p:0,s:1,c:'#9a8a62',t:'#3b3b3f',w:3},ax:{b:'#878d91',p:3,h:{b:'#bfb08a',p:3}},ch:'#5a5238',rt:'#bfb08a',nv:'slav'}};
 for(const k in L){const q=L[k];RMAP.tank[k]=q.tk;RMAP.heli[k]=q.he;RMAP.jet[k]=q.je;SOLV[k]=q.sol;FLOOK[k]=q.fl;CAMOX[k]=q.cx;AIRX[k]=q.ax;CHAMP_TINT[k]=q.ch;NATX_RT[k]=q.rt;if(q.nv)NATX_NAVY[k]=q.nv;KFAC.push(k);RMAP.dozer[k]='jd550';RMAP.ship[k]='frw';}
RMAP.boat.OB='spb';MIL_TANK.OB={m:'technical',fit:'z',size:41};delete RMAP.ship.OB;   /* OB: pickup technicals + rocket trucks, no tank/jet/helicopter/frigate model */
 // OB "Hamas": handled directly by drawHamas in flagTex
 NATX_FLAG.OB=c=>{const{x,W,H}=c;drawHamas(x,W,H);};
 // BI: plain charcoal cloth, dune line and a broken (five-point, one arm missing) star; sombre, nothing like any real banner
 NATX_FLAG.BI=c=>{const{x,W,H}=c;emCloth(x,W,H,'#34343a',31);
  x.fillStyle='#8f8460';x.beginPath();x.moveTo(0,H);x.lineTo(0,H*.76);for(let i=0;i<=24;i++){const px=i*W/24;x.lineTo(px,H*.76+Math.sin(i*.9)*2.6-Math.sin(i*.37)*3);}x.lineTo(W,H);x.closePath();x.fill();
  x.fillStyle='#6f6646';x.beginPath();x.moveTo(0,H);x.lineTo(0,H*.88);for(let i=0;i<=24;i++){const px=i*W/24;x.lineTo(px,H*.88+Math.sin(i*.7+1)*1.8);}x.lineTo(W,H);x.closePath();x.fill();
  x.fillStyle='#b9b09a';x.beginPath();for(let i=0;i<10;i++){if(i===3||i===4)continue;const a=-1.5708+i*.62832,r=i%2?7:16;x.lineTo(60+Math.cos(a)*r,32+Math.sin(a)*r);}x.closePath();x.fill();
  x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=.6;x.stroke();};}
 {const L={ JP:{tk:'abrams',he:'apache',je:'f16',sol:'sol_w',fl:{veh:'#5f6a45',ca:'#566340',cb:'#343a28',uni:'#56633f',pat:1},cx:{p:1,s:1,c:'#5f6a45',t:'#bc002d',w:3},ax:{b:'#878d91',p:3,h:{b:'#b3b6a8',p:3}},ch:'#4a5535',rt:'#b3b6a8'}};
 for(const k in L){const q=L[k];RMAP.tank[k]=q.tk;RMAP.heli[k]=q.he;RMAP.jet[k]=q.je;SOLV[k]=q.sol;FLOOK[k]=q.fl;CAMOX[k]=q.cx;AIRX[k]=q.ax;CHAMP_TINT[k]=q.ch;NATX_RT[k]=q.rt;KFAC.push(k);RMAP.dozer[k]='jd550';RMAP.ship[k]='frw';}
 NATX_FLAG.JP=c=>{c.rect('#fff',0,0,c.W,c.H);c.circ(60,36,16,'#bc002d');}}

const KIT={tex:null,mat:null,geo:{},probe:{}},KCW=96,KCH=64,KCOLS=8,KROWS=24;
// extra atlas cells: 48-57 Persian digits (p:0..9), 58-67 Arabic-Indic digits (a:0..9), 68+ painted stencils (s:name)
const KSTEN={shahed:68,qasef:69,ababil:70,kp:71,ru:72};
function kfCell(i){return i<32?i:120+i-32;}function krCell(i){return i<32?80+i:152+i-32;}
function kitCellIdx(n){if(n==='star')return 36;if(n==='white')return 37;const t=n[0],v=n.slice(2);if(t==='f')return kfCell(KFAC.indexOf(v));if(t==='r')return krCell(KFAC.indexOf(v));if(t==='p')return 48+(+v);if(t==='a')return 58+(+v);if(t==='s')return KSTEN[v]||37;return 38+(+v);}
function kitUV(n,x0=0,y0=0,x1=1,y1=1){const i=kitCellIdx(n),cx=i%KCOLS,cy=(i/KCOLS)|0,W=KCOLS*KCW,H=KROWS*KCH;
  return {u0:(cx*KCW+x0*KCW)/W,u1:(cx*KCW+x1*KCW)/W,vt:1-(cy*KCH+y0*KCH)/H,vb:1-(cy*KCH+y1*KCH)/H};}
function kitMat(){if(KIT.mat)return KIT.mat;const c=document.createElement('canvas');c.width=KCOLS*KCW;c.height=KROWS*KCH;const x=c.getContext('2d');
  KFAC.forEach((f,i)=>{let img=null;try{img=flagTex(f).image;}catch(e){}const fi=kfCell(i),cx=(fi%KCOLS)*KCW,cy=((fi/KCOLS)|0)*KCH;
    if(img){x.drawImage(img,cx+4,cy+4,KCW-8,KCH-8);x.strokeStyle='rgba(20,20,20,.6)';x.lineWidth=2;x.strokeRect(cx+4,cy+4,KCW-8,KCH-8);}
    const j=krCell(i),rx=(j%KCOLS)*KCW,ry=((j/KCOLS)|0)*KCH;x.save();x.beginPath();x.arc(rx+KCW/2,ry+KCH/2,28,0,7);x.clip();if(img)x.drawImage(img,rx+KCW/2-46,ry+KCH/2-28,92,56);x.restore();
    x.strokeStyle='rgba(235,235,225,.9)';x.lineWidth=3;x.beginPath();x.arc(rx+KCW/2,ry+KCH/2,28,0,7);x.stroke();});
  {const sx=(36%KCOLS)*KCW+KCW/2,sy=((36/KCOLS)|0)*KCH+KCH/2;x.fillStyle='#c8102e';x.strokeStyle='#e8e4da';x.lineWidth=2;x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?12:29;x.lineTo(sx+Math.cos(a)*r,sy+Math.sin(a)*r*1.0);}x.closePath();x.fill();x.stroke();}
  {const wx=(37%KCOLS)*KCW,wy=((37/KCOLS)|0)*KCH;x.fillStyle='#fff';x.fillRect(wx,wy,KCW,KCH);}
  x.font='bold 54px Arial, Helvetica, sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
  for(let d=0;d<10;d++){const i=38+d,dx=(i%KCOLS)*KCW+KCW/2,dy=((i/KCOLS)|0)*KCH+KCH/2+2;x.lineWidth=5;x.strokeStyle='rgba(18,18,18,.75)';x.strokeText(String(d),dx,dy);x.fillStyle='#f1efe6';x.fillText(String(d),dx,dy);}
  // Persian and Arabic-Indic digits (Iranian vehicles and drones, the militias' drones), painted off-white
  const cellXY=i=>[(i%KCOLS)*KCW+KCW/2,((i/KCOLS)|0)*KCH+KCH/2+2];
  for(let d=0;d<10;d++)for(const [base,str] of [[48,'۰۱۲۳۴۵۶۷۸۹'],[58,'٠١٢٣٤٥٦٧٨٩']]){const [dx,dy]=cellXY(base+d);x.font='bold 50px Tahoma, "Noto Sans Arabic", Arial, sans-serif';x.lineWidth=5;x.strokeStyle='rgba(18,18,18,.75)';x.strokeText(str[d],dx,dy);x.fillStyle='#ece8dc';x.fillText(str[d],dx,dy);}
  // stencils: drone names in dark spray paint, a generic North Korean slogan panel ("For the Fatherland"), a Russian unit letter
  const sten=(i,txt,font,fill,bg)=>{const [dx,dy]=cellXY(i);if(bg){x.fillStyle=bg;x.fillRect(dx-KCW/2+3,dy-KCH/2+8,KCW-6,KCH-18);}x.font=font;x.fillStyle=fill;x.fillText(txt,dx,dy-2,KCW-10);};
  sten(68,'شاهد','bold 34px Tahoma, "Noto Sans Arabic", sans-serif','#262624');sten(69,'قاصف','bold 34px Tahoma, "Noto Sans Arabic", sans-serif','#262624');sten(70,'أبابيل','bold 30px Tahoma, "Noto Sans Arabic", sans-serif','#262624');
  sten(71,'조국을 위하여','bold 17px "Noto Sans KR", "Malgun Gothic", sans-serif','#e8e2d0','#6e2a24');sten(72,'Б-21','bold 40px Arial, sans-serif','#ecebe4');
  const t=texCrisp(new THREE.CanvasTexture(c));t.colorSpace=THREE.SRGBColorSpace;KIT.tex=t;
  const m=new THREE.MeshStandardMaterial({map:t,vertexColors:true,alphaTest:.5,roughness:.75,metalness:.1});if(typeof weather==='function')weather(m,.8,0);if(typeof lookTag==='function')lookTag(m,'canvas',1);KIT.mat=m;return m;}
function kitBuilder(){const P=[],N=[],C=[],U=[],AUD=[],Wc=kitUV('white',.4,.4,.6,.6),wu=(Wc.u0+Wc.u1)/2,wv=(Wc.vt+Wc.vb)/2,E=new THREE.Euler(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),S=new THREE.Vector3(1,1,1);
  const push=(g,M,col,rect)=>{g=g.index?g.toNonIndexed():g;g.applyMatrix4(M);const p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv;
    for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));C.push(col.r,col.g,col.b);
      if(rect)U.push(rect.u0+(rect.u1-rect.u0)*uv.getX(i),rect.vb+(rect.vt-rect.vb)*uv.getY(i));else U.push(wu,wv);}g.dispose();};
  const M=(x,y,z,rx,ry,rz)=>new THREE.Matrix4().compose(V.set(x,y,z),Q.setFromEuler(E.set(rx||0,ry||0,rz||0)),S);
  const api={box:(w,h,d,x,y,z,c,rx,ry,rz)=>(push(new THREE.BoxGeometry(w,h,d),M(x,y,z,rx,ry,rz),lin(c)),api),
    cyl:(rt,rb,h,sg,x,y,z,c,rx,ry,rz)=>(push(new THREE.CylinderGeometry(rt,rb,h,sg),M(x,y,z,rx,ry,rz),lin(c)),api),
    tor:(r,t,x,y,z,c,rx,ry,rz)=>(push(new THREE.TorusGeometry(r,t,5,12),M(x,y,z,rx,ry,rz),lin(c)),api),
    // textured decal, face '+z' | '-z' | '+y' (a tiny offset keeps it clear of the surface)
    // surface decal from kitDec(): a quad oriented to the measured surface normal (and recorded for orch/decalcheck.mjs)
    quadN:(r)=>{const g=new THREE.PlaneGeometry(r.w,r.h),uv=r.sub?kitUV(r.cell,r.sub[0],r.sub[1],r.sub[2],r.sub[3]):kitUV(r.cell),nn=new THREE.Vector3(...r.n).normalize(),rt=new THREE.Vector3(...r.up).cross(nn).normalize(),up=nn.clone().cross(rt);
      push(g,new THREE.Matrix4().makeBasis(rt,up,nn).setPosition(r.c[0],r.c[1],r.c[2]),new THREE.Color(1,1,1),uv);AUD.push(r);return api;},
    aud:AUD,
    quad:(w,h,x,y,z,face,cell,sub)=>{AUD.push({kind:'free',w,h,cell,c:[x,y,z]});const g=new THREE.PlaneGeometry(w,h);const r=sub?kitUV(cell,sub[0],sub[1],sub[2],sub[3]):kitUV(cell);const white=new THREE.Color(1,1,1);
      if(face==='-z')push(g,M(x,y,z,0,Math.PI,0),white,r);else if(face==='+y')push(g,M(x,y,z,-Math.PI/2,0,0),white,r);else push(g,M(x,y,z,0,0,0),white,r);return api;},
    // ellipsoid (sandbags, bags, heads, helmets), bevelled box (jerrycans, ERA tiles, sights - never a hard cube),
    // a round bar between two points (slat armour, cage bars, rails) and a lumpy draped net
    ell:(rx,ry,rz,x,y,z,c,ax,ay,az)=>{const g=new THREE.SphereGeometry(1,8,6);g.scale(rx,ry,rz);push(g,M(x,y,z,ax,ay,az),lin(c));return api;},
    rbox:(w,h,d,x,y,z,c,ax,ay,az)=>{const b=Math.min(w,h,d)*.2,sh=new THREE.Shape();sh.moveTo(-w/2+b,-h/2+b);sh.lineTo(w/2-b,-h/2+b);sh.lineTo(w/2-b,h/2-b);sh.lineTo(-w/2+b,h/2-b);sh.closePath();
      const g=new THREE.ExtrudeGeometry(sh,{depth:Math.max(.01,d-2*b),bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:1,curveSegments:1});g.translate(0,0,-(d-2*b)/2);push(g,M(x,y,z,ax,ay,az),lin(c));return api;},
    bar:(x1,y1,z1,x2,y2,z2,r,c,sg)=>{const a=new THREE.Vector3(x1,y1,z1),b2=new THREE.Vector3(x2,y2,z2),d=b2.clone().sub(a),len=d.length();if(len<1e-3)return api;
      const g=new THREE.CylinderGeometry(r,r,len,sg||5);const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());push(g,new THREE.Matrix4().compose(a.add(b2).multiplyScalar(.5),q,new THREE.Vector3(1,1,1)),lin(c));return api;},
    net:(w,h,d,x,y,z,c,seed)=>{const g=new THREE.SphereGeometry(1,10,5,0,Math.PI*2,0,Math.PI/2),p=g.attributes.position;
      for(let i=0;i<p.count;i++){const px=p.getX(i),py=p.getY(i),pz=p.getZ(i),n=Math.sin(px*7.1+seed)*Math.cos(pz*6.3+seed*1.7)*.5+Math.sin((px+pz)*13.7+seed*3.1)*.25;p.setXYZ(i,px*(1+n*.12)*w/2,Math.max(0,py*(1+n*.6))*h,pz*(1+n*.1)*d/2);}
      g.computeVertexNormals();push(g,M(x,y,z),lin(c));return api;},
    geo:()=>{if(!P.length)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeBoundingSphere();g.userData.aud=AUD;return g;}};
  return api;}
// ray probes against a model (in the unit's x-forward frame) so decals sit on the real surface
// run fn with the unit posed exactly as when its model's probe was measured (the probe is cached per model, and the
// next unit of that model - e.g. another nation's - is somewhere else on the map), then put it back
function kitPose(P,o,fn){const p0=o.position.clone(),q0=o.quaternion.clone(),s0=o.scale.clone();o.position.copy(P.op);o.quaternion.copy(P.oq);o.scale.copy(P.os);o.updateMatrixWorld(true);
  try{return fn();}finally{o.position.copy(p0);o.quaternion.copy(q0);o.scale.copy(s0);o.updateMatrixWorld(true);}}
function kitProbe(o,yaw,m,key){let P=KIT.probe[key];if(P){P.yaw=yaw;return P;}const r0=m.rotation.y;m.rotation.y=0;o.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(yaw);m.rotation.y=r0;o.updateMatrixWorld(true);if(!isFinite(bb.min.x)||bb.max.x-bb.min.x<5)return KIT.probe[key]=null;
  m.rotation.y=0;o.updateMatrixWorld(true);const RC=new THREE.Raycaster(),L=bb.max.x-bb.min.x,Wd=bb.max.z-bb.min.z,H=bb.max.y-bb.min.y;
  const hit=(org,dir)=>{RC.set(org,dir);RC.far=2000;const h=RC.intersectObject(P.yaw,true);for(const q of h){if(q.object.material&&q.object.material.visible===false)continue;return q.point.clone();}return null;};
  P={yaw,bb,L,W:Wd,H,cx:(bb.min.x+bb.max.x)/2,op:o.position.clone(),oq:o.quaternion.clone(),os:o.scale.clone(),hit,memo:new Map(),
    down:(x,z)=>kitGrid(P).down(x,z),side:(x,y,sg)=>kitGrid(P).side(x,y,sg),up:(x,z)=>kitGrid(P).up(x,z)};
  m.rotation.y=r0;o.updateMatrixWorld(true);return KIT.probe[key]=P;}

// ---- surface-fitted decals (Abdullah 2026-11-04: markings hung over wings, ship numbers were bigger than the ships).
// kitDec() measures the real surface under a decal with ray probes: the local flat panel around its centre (the decal may
// use only a fraction of it), then 9 points (corners, edge middles, centre); it shrinks the decal until all 9 lie on the
// surface within a small tolerance, fits a plane through them (decal follows the surface normal, sits just above it) and
// gives up (returns null: nothing is drawn) when it cannot fit. Probe results are memoised per model, so all 18 nations
// share the ray work. Every placed decal is recorded in the geometry's userData.aud for orch/decalcheck.mjs.
// Fast axis-aligned surface probes: all the model's triangles, in the posed frame, binned once into a 2D grid per probe
// direction (side = rays along z, down/up = rays along y). Replaces ray casting (2 ms per ray on a 16k-triangle warship).
function kitGrid(P){if(P.grid)return P.grid;const root=P.yaw||P.mesh,T=[],w=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
  root.traverse(q=>{if(!q.isMesh||q.isInstancedMesh||q.isSkinnedMesh||(q.material&&q.material.visible===false))return;const g=q.geometry,pa=g&&g.attributes.position;if(!pa)return;const ix=g.index,n=ix?ix.count:pa.count;
    for(let t=0;t+2<n;t+=3){for(let k=0;k<3;k++)w[k].fromBufferAttribute(pa,ix?ix.getX(t+k):t+k).applyMatrix4(q.matrixWorld);T.push(w[0].x,w[0].y,w[0].z,w[1].x,w[1].y,w[1].z,w[2].x,w[2].y,w[2].z);}});
  const nT=T.length/9,TB=new Float32Array(nT*6),mn=[1e9,1e9,1e9],mx=[-1e9,-1e9,-1e9];for(let t=0;t<nT;t++)for(let c=0;c<3;c++){const a=T[t*9+c],b=T[t*9+3+c],d=T[t*9+6+c];TB[t*6+c]=Math.min(a,b,d);TB[t*6+3+c]=Math.max(a,b,d);}for(let i=0;i<T.length;i++){const c=i%3;if(T[i]<mn[c])mn[c]=T[i];if(T[i]>mx[c])mx[c]=T[i];}
  const mk=(ia,ib)=>{const N=40,cells=new Array(N*N),sa=N/((mx[ia]-mn[ia])||1),sb=N/((mx[ib]-mn[ib])||1),cl=(v,lo,sc)=>Math.max(0,Math.min(N-1,Math.floor((v-lo)*sc)));
    for(let t=0;t<nT;t++){const o=t*9;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(let k=0;k<3;k++){const a=T[o+k*3+ia],b=T[o+k*3+ib];if(a<a0)a0=a;if(a>a1)a1=a;if(b<b0)b0=b;if(b>b1)b1=b;}
      for(let i=cl(a0,mn[ia],sa);i<=cl(a1,mn[ia],sa);i++)for(let j=cl(b0,mn[ib],sb);j<=cl(b1,mn[ib],sb);j++){(cells[j*N+i]||(cells[j*N+i]=[])).push(t);}}
    return {N,cells,sa,sb,la:mn[ia],lb:mn[ib],ia,ib};};
  const gz=mk(0,1),gy=mk(0,2);
  // depth along axis ic at (a,b): the largest (mode 1) or smallest (mode -1) value over the triangles covering that point, or null
  const q=(G,a,b,ic,mode)=>{const i=Math.floor((a-G.la)*G.sa),j=Math.floor((b-G.lb)*G.sb);if(i<0||j<0||i>=G.N||j>=G.N)return null;const cell=G.cells[j*G.N+i];if(!cell)return null;let best=null;
    for(const t of cell){const o=t*9,Ax=T[o+G.ia],Ay=T[o+G.ib],Bx=T[o+3+G.ia],By=T[o+3+G.ib],Cx=T[o+6+G.ia],Cy=T[o+6+G.ib],D=(By-Cy)*(Ax-Cx)+(Cx-Bx)*(Ay-Cy);if(Math.abs(D)<1e-10)continue;
      const l1=((By-Cy)*(a-Cx)+(Cx-Bx)*(b-Cy))/D,l2=((Cy-Ay)*(a-Cx)+(Ax-Cx)*(b-Cy))/D,l3=1-l1-l2;if(l1<-1e-4||l2<-1e-4||l3<-1e-4)continue;
      const d=l1*T[o+ic]+l2*T[o+3+ic]+l3*T[o+6+ic];if(best===null||d*mode>best*mode)best=d;}return best;};
  return P.grid={T,TB,side:(x,y,sg)=>{const d=q(gz,x,y,2,sg);return d===null?null:new THREE.Vector3(x,y,d);},down:(x,z)=>{const d=q(gy,x,z,1,1);return d===null?null:new THREE.Vector3(x,d,z);},up:(x,z)=>{const d=q(gy,x,z,1,-1);return d===null?null:new THREE.Vector3(x,d,z);}};}
// (decalcheck) nearest double-sided hit of a ray against the same triangle soup the probes use, so the audit does not depend on how the unit is posed now
function kitHitTris(P,org,dir,len){const G=kitGrid(P),T=G.T,TB=G.TB;let best=null;const e=1e-9,x0=Math.min(org.x,org.x+dir.x*len)-.01,x1=Math.max(org.x,org.x+dir.x*len)+.01,y0=Math.min(org.y,org.y+dir.y*len)-.01,y1=Math.max(org.y,org.y+dir.y*len)+.01,z0=Math.min(org.z,org.z+dir.z*len)-.01,z1=Math.max(org.z,org.z+dir.z*len)+.01;
  for(let t=0,o=0;o<T.length;t++,o+=9){const b=t*6;if(TB[b]>x1||TB[b+3]<x0||TB[b+1]>y1||TB[b+4]<y0||TB[b+2]>z1||TB[b+5]<z0)continue;
    const e1x=T[o+3]-T[o],e1y=T[o+4]-T[o+1],e1z=T[o+5]-T[o+2],e2x=T[o+6]-T[o],e2y=T[o+7]-T[o+1],e2z=T[o+8]-T[o+2],
      px=dir.y*e2z-dir.z*e2y,py=dir.z*e2x-dir.x*e2z,pz=dir.x*e2y-dir.y*e2x,det=e1x*px+e1y*py+e1z*pz;if(Math.abs(det)<e)continue;const inv=1/det,tx=org.x-T[o],ty=org.y-T[o+1],tz=org.z-T[o+2],u=(tx*px+ty*py+tz*pz)*inv;if(u<0||u>1)continue;
    const qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,v=(dir.x*qx+dir.y*qy+dir.z*qz)*inv;if(v<0||u+v>1)continue;const tt=(e2x*qx+e2y*qy+e2z*qz)*inv;if(tt>0&&tt<=len&&(best===null||tt<best))best=tt;}
  return best;}
function kitMeshProbe(mesh){mesh.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(mesh),RC=new THREE.Raycaster(),L=bb.max.x-bb.min.x,Wd=bb.max.z-bb.min.z,H=bb.max.y-bb.min.y,
  hit=(org,dir)=>{RC.set(org,dir);RC.far=2000;const h=RC.intersectObject(mesh,true);for(const q of h){if(q.object.material&&q.object.material.visible===false)continue;return q.point.clone();}return null;};
  const P={mesh,bb,L,W:Wd,H,cx:(bb.min.x+bb.max.x)/2,hit,memo:new Map()};P.down=(x,z)=>kitGrid(P).down(x,z);P.side=(x,y,sg)=>kitGrid(P).side(x,y,sg);P.up=(x,z)=>kitGrid(P).up(x,z);return P;}
function kitSurf(P,face,sg,a,b){const key=face+sg+'|'+Math.round(a*80)+'|'+Math.round(b*80),M=P.memo;if(M.has(key))return M.get(key);let d=null;
  if(face==='side'){const p=P.side(a,b,sg);if(p)d=Math.abs(p.z);}else if(face==='top'){const p=P.down(a,b);if(p)d=p.y;}else{const p=P.up(a,b);if(p)d=-p.y;}M.set(key,d);return d;}
// the flat panel around (a0,b0): how far the surface continues (no gap, no step) in +a,-a,+b,-b, up to cap
function kitPanel(P,face,sg,a0,b0,cap){const d0=kitSurf(P,face,sg,a0,b0);if(d0===null)return null;const st=Math.max(P.L*.008,.04,cap/7),dirs=[[1,0],[-1,0],[0,1],[0,-1]],e=[0,0,0,0];
  for(let i=0;i<4;i++){let pd=d0,t=st;for(;t<=cap;t+=st){const d=kitSurf(P,face,sg,a0+dirs[i][0]*t,b0+dirs[i][1]*t);if(d===null||Math.abs(d-pd)>st*1.2)break;pd=d;}e[i]=t-st;}
  return {e,pa:Math.min(e[0],e[1])*2,pb:Math.min(e[2],e[3])*2};}
// o: fa/fb = largest share of the panel along a (x) / b (y or z) the decal may cover (default .8), minS = smallest shrink kept, maxw/maxh = hard caps
function kitDec(P,face,sg,a0,b0,w0,h0,cell,sub,o){o=o||{};const fa=o.fa||.8,fb=o.fb||.8,eps=Math.max(.03,P.L*.0012);let w=w0,h=h0;
  if(!(w0>0&&h0>0))return null;if(o.maxw&&w>o.maxw){h*=o.maxw/w;w=o.maxw;}if(o.maxh&&h>o.maxh){w*=o.maxh/h;h=o.maxh;}const W1=w,H1=h;
  const pan=kitPanel(P,face,sg,a0,b0,Math.max(w,h)*1.3);if(!pan)return null;
  let s=Math.min(1,fa*pan.pa/W1,fb*pan.pb/H1);
  for(let it=0;it<6;it++){if(!(s>=(o.minS||.3)))return null;w=W1*s;h=H1*s;
    const pts=[[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0]].map(([i,j])=>kitSurf(P,face,sg,a0+i*w/2,b0+j*h/2));const dC=kitSurf(P,face,sg,a0,b0);
    if(dC===null||pts.some(d=>d===null)){s*=.8;continue;}
    const [d00,d10,d01,d11]=pts,ga=((d10+d11)-(d00+d01))/(2*w),gb=((d01+d11)-(d00+d10))/(2*h),dm=(d00+d10+d01+d11)/4,tol=.03*Math.max(w,h)+.02;let over=0,res=0;
    [[-1,-1,d00],[1,-1,d10],[-1,1,d01],[1,1,d11],[0,-1,pts[4]],[0,1,pts[5]],[-1,0,pts[6]],[1,0,pts[7]],[0,0,dC]].forEach(([i,j,d])=>{const r=d-(dm+ga*i*w/2+gb*j*h/2);res=Math.max(res,Math.abs(r));over=Math.max(over,r);});
    if(res>tol||Math.hypot(ga,gb)>.3){s*=.8;continue;}
    const off=over+eps;let c,n,up;
    if(face==='side'){n=[-ga,-gb,sg];up=[0,1,0];c=[a0,b0,sg*dm];}else if(face==='top'){n=[-ga,1,-gb];up=[0,0,-1];c=[a0,dm,b0];}else{n=[-ga,-1,-gb];up=[0,0,-1];c=[a0,-dm,b0];}
    const nl=Math.hypot(n[0],n[1],n[2]);c=c.map((v,i)=>v+n[i]/nl*off);
    // verify with rays straight down the decal's own normal (what the eye sees): no misses, small float spread, nothing buried; then seat it at eps above the highest point
    {const nn=new THREE.Vector3(n[0],n[1],n[2]).normalize(),rt=new THREE.Vector3(up[0],up[1],up[2]).cross(nn).normalize(),uv=nn.clone().cross(rt),cv=new THREE.Vector3(c[0],c[1],c[2]),size=Math.max(w,h),m=size*.35+.25,neg=nn.clone().negate(),len=m+size*.5+.5;let gmin=1e9,gmax=-1e9,miss=false;
      for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1],[0,-1],[0,1],[-1,0],[1,0],[0,0]]){const org=cv.clone().addScaledVector(rt,i*w/2).addScaledVector(uv,j*h/2).addScaledVector(nn,m),t=kitHitTris(P,org,neg,len);if(t===null){miss=true;break;}const g=t-m;if(g<gmin)gmin=g;if(g>gmax)gmax=g;}
      if(miss||gmax-gmin>.06*size+.05){s*=.8;continue;}
      cv.addScaledVector(nn,eps-gmin);c=[cv.x,cv.y,cv.z];}
    return {kind:'surface',face,sg,a0,b0,w,h,cell,sub,c,n,up,fa,fb,cap:Math.max(W1,H1)*1.3,pa:pan.pa,pb:pan.pb,maxw:o.maxw,maxh:o.maxh,tag:o.tag||cell};}
  return null;}
const NAVYP={west:'#8f989f',slav:'#6f8294',east:'#6a7e91',irgc:'#4d5a44',sand:'#a29271',olive:'#66694a'};
function navyPaint(fac,m){const k={...NATX_NAVY,US:'west',IL:'west',EU:'west',FR:'west',DE:'west',TR:'west',KR:'west',SA:'west',AE:'west',EG:'west',IQ:'west',GB:'west',AU:'west',CA:'west',JP:'west',SY:'slav',UA:'slav',IN:'slav',PK:'slav',CU:'slav',RU:'slav',CN:'east',KP:'east',IR:'irgc',RS:'sand',DW:'olive'}[fac]||'west';return NAVYP[k];}
function factionKit(e,c,o,yaw,m,T){if(!T||!T.fac||!c||!m)return;const low=typeof SET!=='undefined'&&SET.gfx==='low',fac=T.fac,k=e.kind;
  const air=k==='jet'||k==='heli'||k==='airlift',nav=k==='boat'||k==='ship'||k==='lander'||k==='sub'||k==='fast'||k==='minel'||k==='sweep',gnd=(/^m_/.test(c.m)||c.m==='technical')&&['tank','arty','aa','atgm','jeep','raidlead','apc','cbr','ew','idome'].includes(k);
  if(!(air||nav||gnd)||(gnd&&low)||(c.squad&&c.squad.length>1))return;
  const gk=c.m+'|'+c.size+'|'+k+'|'+fac+'|'+(low?1:0)+'|'+((nav&&k==='ship')||k==='jet'?e.id&3:0);let g=KIT.geo[gk];
  if(g===undefined){g=null;try{const P=kitProbe(o,yaw,m,c.m+'|'+c.size);if(P){m.rotation.y=0;o.updateMatrixWorld(true);g=kitPose(P,o,()=>kitGeo(e,c,fac,k,air,nav,P));}}catch(err){console.warn('kit',err);}KIT.geo[gk]=g;}
  if(k==='ship'){let R=KIT.geo['radar|'+c.m+'|'+c.size];if(R===undefined){R=null;try{const P=kitProbe(o,yaw,m,c.m+'|'+c.size);if(P){m.rotation.y=0;o.updateMatrixWorld(true);let best=null;kitPose(P,o,()=>{for(let i=0;i<=10;i++){const x=P.cx-P.L*.25+i*P.L*.04,d=P.down(x,0);if(d&&(!best||d.y>best.y))best=d;}});
      if(best){const L=P.L,B=kitBuilder();B.rbox(L*.075,L*.012,L*.006,0,L*.012,0,'#cfd2d0');B.rbox(L*.06,L*.004,L*.012,0,L*.004,L*.006,'#7d8285');B.cyl(L*.004,L*.004,L*.012,6,0,L*.006,0,'#5a5e60');R={g:B.geo(),x:best.x,y:best.y,z:best.z};}}}catch(err){console.warn('radar',err);}KIT.geo['radar|'+c.m+'|'+c.size]=R;}
    if(R&&R.g){const piv=new THREE.Group();piv.rotation.y=-yaw.rotation.y;const rm=kitMarker('radar|'+c.m+'|'+c.size,R.g);rm.position.set(R.x,R.y-.2,R.z);rm.rotation.y=(e.id%7)*.9;piv.add(rm);m.add(piv);o.userData.parts.radar=rm;}}
  if(!g)return;const kg=kitMarker(gk,g);kg.rotation.y=-yaw.rotation.y;m.add(kg);}
function kitGeo(e,c,fac,k,air,nav,P){const B=kitBuilder(),{bb,L,W,H,cx}=P,minx=bb.min.x,maxx=bb.max.x,miny=bb.min.y,shia=fac==='IR'||fac==='RS'||fac==='DW'||fac==='RV'||fac==='OB',low=typeof SET!=='undefined'&&SET.gfx==='low';
  const sides=(fn)=>{for(const sg of [1,-1])fn(sg,sg>0?'+z':'-z');};
  const D=(face,sg,a,b,w,h,cell,sub,o)=>kitDec(P,face,sg,a,b,w,h,cell,sub,o),put=r=>{if(r)B.quadN(r);return !!r;};
  // one decal on each side of the vehicle (each only where it fits); numerals read left to right on both sides, all-or-none per side
  const sideD=(a,b,w,h,cell,sub,o)=>{let n=0;for(const sg of [1,-1])if(put(D('side',sg,a,b,w,h,cell,sub,o)))n++;return n;};
  const digitsD=(xc,y,dh,str,pre,o)=>{let n=0;const dw=dh*.75;for(const sg of [1,-1]){for(const sc of [1,.8,.64]){const tot=str.length*dw*sc*1.06,pn=kitPanel(P,'side',sg,xc,y,tot*1.2+dh);if(!pn||pn.pa<tot*.95||pn.pb<dh*sc*1.2)continue;const rs=[];let ok=true;for(let i=0;i<str.length;i++){const x=xc+(i-(str.length-1)/2)*dw*sc*1.06*sg,r=D('side',sg,x,y,dw*sc,dh*sc,pre+str[i],[.3,.1,.7,.9],Object.assign({minS:.9,tag:'numeral'},o));if(!r||r.w<dw*sc*.97){ok=false;break;}rs.push(r);}
      if(ok){rs.forEach(put);n++;break;}}if(!n)return 0;}return n;};
  const flagCell=fac==='KP'?'star':'f:'+fac;
  const pole=(x,top,hh,fw)=>{fw=Math.min(fw,L*.1,hh*.8);B.cyl(.14,.16,hh,5,x,top+hh/2,0,'#25262a');const fh=fw*.6;sides((sg,f)=>B.quad(fw,fh,x-fw/2-.1,top+hh-fh/2-.1,sg*.06,f,'f:'+fac));};
  if(air){
    if(k==='jet'){const half=W/2;
      // wing roundels about a third of the local chord, on the upper and lower wing surfaces two thirds out along the span
      roundel:for(const xf of [.5,.42,.58,.35,.62,.3])for(const zf of [.62,.55,.7,.48]){const ro={fa:.33,fb:.6,maxw:L*.13,maxh:L*.13,tag:'roundel'},tops=[1,-1].map(sg=>D('top',1,minx+L*xf,sg*half*zf,L*.12,L*.12,'r:'+fac,null,ro));
        if(tops.every(Boolean)){tops.forEach(put);for(const sg of [1,-1])put(D('bot',1,minx+L*xf,sg*half*zf,L*.12,L*.12,'r:'+fac,null,ro));break roundel;}}
      // fin flash inside the vertical tail, and a small serial number under it
      outer:for(const xf of [.12,.17,.22,.08])for(const yf of [.85,.75,.65,.55,.45]){const x=minx+L*xf,y=miny+H*yf,p=P.side(x,y,1);if(p&&Math.abs(p.z)<W*.12){const fo={fa:.6,fb:.6,maxw:L*.08,maxh:L*.06,tag:'finflash'};
        const fl=[1,-1].map(sg=>D('side',sg,x,y,L*.07,L*.042,'f:'+fac,null,fo));if(!fl.every(Boolean))continue;fl.forEach(put);
        const ds=String(10+((KFAC.indexOf(fac)*29+(e.id&3)*13)%89));digitsD(x,y-fl[0].h*.5-L*.02,L*.022,ds,'d:');break outer;}}
      // underwing stores: drop tanks inboard, missiles outboard, each on a pylon under the real wing surface
      if(!low){const sx=cx-L*.03,r1=L*.016,r2=L*.0068;for(const [zf,kd] of [[.3,0],[.5,1],[.66,1]])for(const sg of [1,-1]){const z=sg*half*zf,p=P.up(sx,z);if(!p||p.y>miny+H*.62||p.y<miny+H*.08)continue;
        const r=kd?r2:r1,ln=kd?L*.15:L*.17,yy=p.y-L*.014-r;B.rbox(L*.07,L*.016,L*.007,sx,p.y-L*.008,z,'#5d6266');
        B.cyl(r,r,ln,8,sx,yy,z,kd?'#c6c8c3':'#7c8286',0,0,Math.PI/2);B.cyl(0,r,ln*(kd?.1:.16),8,sx+ln*(kd?.55:.58),yy,z,kd?'#3a3c3b':'#7c8286',0,0,-Math.PI/2);B.cyl(r,r*.4,ln*.12,8,sx-ln*.56,yy,z,'#6f7478',0,0,Math.PI/2);
        if(kd)for(const fa of [0,Math.PI/2])B.rbox(L*.022,r*4.2,r*.35,sx-ln*.42,yy,z,'#9a9c98',fa,0,0);}}}
    else{// helicopters / transports: a small flag on the tail boom (or the fuselage side), never wider than the panel it sits on
      outer2:for(const xf of [.14,.2,.1,.26,.32,.4])for(const yf of [.55,.5,.6,.45,.4,.65]){const x=minx+L*xf,y=miny+H*yf,p=P.side(x,y,1);if(p&&Math.abs(p.z)<W*.3){if(sideD(x,y,L*.07,L*.042,'f:'+fac,null,{fa:.7,fb:.7,maxw:L*.08,maxh:L*.05,tag:'flag'}))break outer2;}}
      if(!low){const tx=minx+L*.22,tp=P.down(tx,0);if(tp&&tp.y<miny+H*.68){const tc2=shia?'#287842':/^(RU|KP|CN)$/.test(fac)?'#a82828':/^(SA|AE|EG|TR|PK)$/.test(fac)?'#d4a836':'#c8d4dc';B.rbox(L*.03,H*.14,L*.05,tx,tp.y-H*.05,0,tc2);}}
      // transport helicopters: pintle machine gun mounted in each cabin door
      if(!low&&(k==='airlift'||c.m==='m_uh60'||c.m==='m_mi8')){const u=L/17,dx=cx+L*.1,dy=miny+H*.36;
        for(const sg of [1,-1]){const p=P.side(dx,dy,sg);if(!p)continue;const hz=Math.abs(p.z)-u*.25;
          B.bar(dx+u*.05,dy+u*.45,sg*(hz+u*.1),dx+u*.1,dy+u*.3,sg*(hz+u*1.1),u*.045,'#1c1d1b',5);B.rbox(u*.22,u*.16,u*.36,dx+u*.04,dy+u*.44,sg*(hz+u*.25),'#262724');}}}
  }else if(nav){
    // hull side height: for a warship the mast makes H tall, so measure the bow deck and paint below it
    const bd=k==='ship'?P.down(maxx-L*.14,0):null,fb=bd&&bd.y<miny+H*.5?bd.y-miny:H*.6;
    // hull number: white digits on both sides of the bow, at most 40% of the hull side's height, only where the hull side is flat enough; small craft get small numbers or none
    if(k!=='lander'){const no=(k==='ship'?100+((KFAC.indexOf(fac)*37+17+(e.id&3)*11)%800):10+((KFAC.indexOf(fac)*13+(e.id&3)*7)%89)),ds=String(no),dh=Math.min(fb*.4,L*.035*(k==='ship'?1:.8));
      hn:for(const xf of [.27,.38,.2])for(const yf of [.6,.5,.7])if(digitsD(maxx-L*xf,miny+fb*yf,dh,ds,'d:',{maxh:fb*.4}))break hn;}
    const tp=k==='sub'?null:P.down(minx+L*.12,0);if(tp)pole(minx+L*.12,tp.y,k==='ship'?Math.max(4,H*.5):Math.max(3,H*.85),L*(k==='ship'?.055:.08));
    if(k==='ship'&&!low){
      // guard rails round the foredeck, VLS cells on it, white life-raft canisters along the superstructure
      let prev=null;const rh=H*.045,dk=[];for(let i=0;i<=8;i++){const x=cx+L*.14+i*L*.038,d=P.down(x,0);if(!d||d.y>miny+H*.6)break;const s=P.side(x,d.y-.4,1);if(!s)break;dk.push([x,d.y,Math.abs(s.z)-.25]);}
      for(const sg of [1,-1]){prev=null;for(const [x,yy,ze] of dk){B.bar(x,yy,sg*ze,x,yy+rh,sg*ze,.07,'#b9bdbd',4);if(prev)B.bar(prev[0],prev[1]+rh,sg*prev[2],x,yy+rh,sg*ze,.06,'#b9bdbd',4);prev=[x,yy,ze];}}
      if(dk.length>3){const [x0,y0]=dk[2],cw=L*.016;for(let i=0;i<4;i++)for(let j=0;j<2;j++)B.rbox(cw,.18,cw,x0+i*cw*1.15,y0+.08,(j-.5)*cw*1.15,'#40454a');}
      const nTrim=shia?'#1e7a44':/^(RU|KP|CN)$/.test(fac)?'#9e2a28':/^(SA|AE|EG|TR|PK)$/.test(fac)?'#c89c2e':'#a8b4be';
      for(let i=0;i<3;i++){const x=cx-L*.08+i*L*.035,yy=miny+H*.62,s=P.side(x,yy,1);if(!s)continue;const r=L*.008;sides(sg=>B.cyl(r,r,L*.026,7,x,yy,sg*(Math.abs(s.z)+r),'#e6e4dc',0,0,Math.PI/2));}
      const bs=P.side(cx,miny+H*.52,1);if(bs)sides(sg=>B.rbox(L*.12,H*.03,L*.006,cx,miny+H*.52,sg*(Math.abs(bs.z)+L*.004),nTrim));}
    if(k==='boat'&&shia&&!low){const x=maxx-L*.24,d=P.down(x,0);if(d){const u=L/12;B.cyl(u*.05,u*.08,u*.7,6,x,d.y+u*.35,0,'#2a2b29');B.rbox(u*.5,u*.18,u*.2,x,d.y+u*.75,0,'#30322e');B.bar(x+u*.2,d.y+u*.78,0,x+u*1.25,d.y+u*.8,0,u*.035,'#1b1c1a',5);B.rbox(u*.2,u*.16,u*.14,x-u*.05,d.y+u*.72,u*.2,'#4a4b3a');}}
  }else{
    // ground vehicles: a flag on each side, then the nation's kit
    {const hx=cx-L*.1,fw=L*.07;for(const yf of [.42,.36,.5])if(sideD(hx,miny+H*yf,fw,fw*(fac==='KP'?1:.6),flagCell,null,{fa:.6,fb:.6,maxw:L*.08,tag:'flag'}))break;}
    const tt=P.down(cx-L*.02,0),hil=c.m==='m_hilux'||c.m==='technical',tank=k==='tank'&&!hil,u=L/(hil?5.3:k==='jeep'?4.8:9.2),LK=FLOOK[fac]||{uni:'#5d6247',veh:'#5d6247'};
    const rearD=P.down(minx+L*.1,0),frontD=(()=>{for(let f=.02;f<.45;f+=.025){const p=P.down(maxx-L*f,W*.3);if(p&&p.y<miny+H*.62)return p;}return null;})(),/* the glacis: first hull hit behind the gun barrel */sideAt=(x,y)=>{const s=P.side(x,y,1);return s?Math.abs(s.z):null;};
    // kit pieces in real-world sizes (u = one metre on this model); colours are worn canvas, steel and rubber, never bright
    const jerry=(x,y,z,col)=>B.rbox(u*.35,u*.47,u*.17,x,y+u*.235,z,col||'#4f5634');
    const tyre=(x,y,z)=>{B.tor(u*.3,u*.11,x,y,z,'#1b1b1a',0,Math.PI/2,0);B.cyl(u*.2,u*.2,u*.12,10,x,y,z,'#3a3a35',Math.PI/2,0,0);};
    const sandbag=(x,y,z,ry)=>B.ell(u*.3,u*.1,u*.18,x,y+u*.08,z,'#a08d68',0,ry||0,0);
    const bag=(x,y,z,col)=>B.ell(u*.28,u*.18,u*.22,x,y+u*.14,z,col||'#5a5842');
    const roll=(x,y,z,len,col)=>B.cyl(u*.14,u*.14,len||u*.9,8,x,y+u*.14,z,col||'#565a3e',Math.PI/2,0,0);
    const smokeL=(n)=>{if(!tt)return;for(const sg of [1,-1]){const s=sideAt(cx+L*.04,tt.y-u*.25);if(!s)continue;for(let i=0;i<n;i++)B.cyl(u*.05,u*.05,u*.3,6,cx+L*.04-i*u*.13,tt.y-u*.2+(i%2)*u*.06,sg*(s+u*.06),'#33362f',.5*sg,0,-.5);}};
    if(shia){const rp=P.down(cx-L*.4,0);if(rp)pole(cx-L*.4,rp.y,Math.max(6,H*.7),L*.08);}
    if(hil){const bx=cx-L*.28,bp=P.down(bx,0);if(bp){const by=bp.y;
      if(fac==='RS'){
        const tl=u*1.5,ang=.32;B.bar(bx-L*.05-u*.3,by,-u*.35,bx-L*.05-u*.1,by+u*.45,-u*.35,u*.05,'#2b2c28');B.bar(bx-L*.05-u*.3,by,u*.35,bx-L*.05-u*.1,by+u*.45,u*.35,u*.05,'#2b2c28');
        for(let i=0;i<4;i++)for(let j=0;j<3;j++)B.cyl(u*.065,u*.065,tl,7,bx-L*.05,by+u*.55+j*u*.15,(i-1.5)*u*.15,'#4d5240',0,0,-(Math.PI/2-ang));
        B.rbox(tl*.95,u*.06,u*.66,bx-L*.05,by+u*.45,0,'#3c4033',0,0,ang);
        B.net(L*.24,u*.35,W*.85,bx,by+u*.5,0,'#4e583a',2.1);
      }else if(fac==='DW'){
        for(let i=0;i<5;i++)sandbag(bx+(i%3-1)*u*.62,by+((i/3)|0)*u*.18,(i%2?-1:1)*u*.42,i*.3);
        for(let i=0;i<3;i++)jerry(bx-L*.12,by,(i-1)*u*.2,'#3f4a2e');tyre(bx-L*.1,by+u*.55,u*.55);
        for(const sg of [1,-1])for(let i=0;i<4;i++)B.rbox(u*.4,u*.24,u*.05,bx-L*.05+i*u*.48,by-u*.1,sg*(W*.48),'#5e523a');
      }else if(fac==='OB'){
        // OB technical: stacked sandbag side skirts, cargo ammo crates, emerald pennant banner
        for(const sg of [1,-1])for(let i=0;i<4;i++)sandbag(bx-u*.3+i*u*.5,by-u*.15,sg*(W*.46),i*.12);
        for(let i=0;i<3;i++)B.rbox(u*.55,u*.32,u*.38,bx-u*.3,by+u*.16,(i-1)*u*.32,'#5e6446');
        B.rbox(u*.12,u*1.1,u*.06,bx-u*.6,by+u*.55,W*.42,'#242522');B.rbox(u*.5,u*.32,u*.04,bx-u*.85,by+u*.95,W*.42,'#1ca64a');
      }else{for(let i=0;i<4;i++)B.rbox(u*.6,u*.32,u*.4,bx+(i%2-.5)*u*.66,by+u*.16+((i/2)|0)*u*.32,(i%2?-1:1)*u*.25,'#6b6448');tyre(bx-L*.1,by+u*.55,0);}}}
    if(fac!=='KP')put(D('top',1,cx-L*.28,0,L*.1,L*.06,'f:'+fac,null,{fa:.6,fb:.6,maxw:L*.12,tag:'deckflag'}));
    if(fac==='KP'&&tt)put(D('top',1,cx-L*.02,0,L*.07,L*.07,'star',null,{fa:.6,fb:.6,maxw:L*.09,tag:'star'}));
    if(!hil){
      if(fac==='RS'&&rearD){B.net(L*.34,u*.45,W*.72,minx+L*.2,rearD.y-u*.05,0,'#4a4a34',1.3);B.net(L*.2,u*.4,W*.5,minx+L*.26,rearD.y,W*.08,'#5b5238',4.1);
        for(const sg of [1,-1])B.rbox(L*.42,u*.24,u*.07,cx-L*.05,miny+H*.34,sg*(W*.49),'#4a4e42');}
      if(fac==='DW'){if(rearD){for(let i=0;i<3;i++)jerry(minx+L*.08,rearD.y,(i-1)*u*.22,'#4a5130');tyre(minx+L*.18,rearD.y+u*.12,-W*.25);}
        if(frontD)for(let i=0;i<5;i++)sandbag(frontD.x-u*.35,frontD.y+((i/3)|0)*u*.17,(i%3-1)*u*.62,.1*i);
        for(const sg of [1,-1])for(let i=0;i<5;i++)B.bar(minx+L*.15+i*L*.12,miny+H*.18,sg*(W*.48),minx+L*.15+i*L*.12,miny+H*.36,sg*(W*.48),u*.03,'#5c523c',4);}
      if(fac==='RV'){
        // RV: welded steel appliqué plates + gun shield + ammo boxes on bed + green/gold brigade pennant
        if(tt)for(const sg of [1,-1])B.rbox(u*.9,u*.45,u*.08,cx+L*.04,tt.y+u*.15,sg*(W*.24),'#43463c');
        if(frontD)B.rbox(u*.45,u*.18,W*.65,frontD.x-u*.25,frontD.y+u*.06,0,'#43463c',0,0,.22);
        if(rearD){for(let i=0;i<3;i++)B.rbox(u*.48,u*.3,u*.36,minx+L*.12,rearD.y+u*.15,(i-1)*u*.4,'#4e523a');}
      }
      if(fac==='OB'){
        // OB support trucks: stacked sandbag skirt + emerald stripe + cargo ammo boxes
        if(rearD)for(let i=0;i<4;i++)sandbag(minx+L*.1+i*u*.45,rearD.y,W*.42,.1*i);
        const s=sideAt(cx-L*.15,miny+H*.42);if(s)for(const sg of [1,-1])B.rbox(L*.32,u*.12,u*.04,cx-L*.15,miny+H*.42,sg*(s+u*.03),'#1ca64a');
      }
      if(fac==='IR'&&(tank||k==='arty'||k==='aa'||k==='apc'||k==='cbr'||k==='ew'||k==='idome')){// slat armor welded to rear hull sides, Persian hull number up front, weathered recognition bands flush on mid-rear skirt
        const y0=miny+H*.12,y1=miny+H*.34,s=sideAt(cx-L*.2,miny+H*.3);if(s){const z=s+u*.14;if(tank||k==='arty'||k==='aa'||k==='apc'){for(const sg of [1,-1]){for(let i=0;i<11;i++){const x=minx+L*.08+i*L*.04;B.bar(x,y0,sg*z,x,y1,sg*z,u*.025,'#4a4f3c',4);}for(const yy of [y0,y1]){B.bar(minx+L*.06,yy,sg*z,minx+L*.5,yy,sg*z,u*.035,'#3f4334',4);for(const xf of [.10,.28,.46])B.bar(minx+L*xf,yy,sg*(s-u*.04),minx+L*xf,yy,sg*z,u*.028,'#3a3e31',4);}}}}
        const sx=sideAt(cx-L*.12,miny+H*.26);if(sx)for(const sg of [1,-1]){B.rbox(u*.85,u*.065,u*.02,cx-L*.12,miny+H*.29,sg*(sx+u*.008),'#285552');B.rbox(u*.85,u*.065,u*.02,cx-L*.12,miny+H*.225,sg*(sx+u*.008),'#2b4d32');}
        for(const yf of [.5,.42,.58])if(digitsD(maxx-L*.22,miny+H*yf,u*.4,String(100+((e.id*7)%6)*111),'p:'))break;}
      if(fac==='KP'){
        for(const yf of [.5,.42,.58])if(sideD(cx-L*.28,miny+H*yf,u*1.2,u*.8,'s:kp',[.03,.12,.97,.88],{tag:'slogan'}))break;
        if(frontD&&(tank||k==='apc'))for(let i=0;i<5;i++)B.rbox(u*.32,u*.10,u*.36,frontD.x-u*.25,frontD.y+u*.06,(i-2)*u*.42,'#282a26',0,0,.22);
      }
      if((fac==='RU'||fac==='UA')&&(tank||k==='apc')&&tt){// cope cage: round bars on posts over the turret/roof
        const y=tt.y+u*1.05,ww=L*.3,dd=W*.42,x0=cx-L*.02,col='#2e312a';for(const z of [-1,0,1])B.bar(x0-ww/2,y,z*dd/2,x0+ww/2,y,z*dd/2,u*.035,col);for(let i=0;i<5;i++){const x=x0-ww/2+i*ww/4;B.bar(x,y,-dd/2,x,y,dd/2,u*.035,col);}
        for(const sx of [-1,1])for(const sz of [-1,1])B.bar(x0+sx*ww/2,y,sz*dd/2,x0+sx*ww*.42,tt.y-u*.1,sz*dd*.42,u*.04,col);
        if(fac==='UA'){const uts=sideAt(x0,tt.y-u*.25);if(uts)for(const sg of [1,-1]){B.rbox(u*.9,u*.16,u*.04,x0,tt.y-u*.2,sg*(uts+u*.02),'#235596');B.rbox(u*.9,u*.14,u*.04,x0,tt.y-u*.35,sg*(uts+u*.02),'#c8a024');}}}
      if(fac==='UA'&&frontD&&(tank||k==='apc')){for(const sg of [1,-1])B.rbox(u*.5,u*.14,u*.45,frontD.x-u*.3,frontD.y+u*.06,sg*W*.24,sg>0?'#1c64c8':'#f2c618',0,0,.18);}
      if(fac==='RU'&&(tank||k==='arty'||k==='aa'||k==='apc'||k==='cbr'||k==='ew'||k==='idome')){if(frontD&&tank)for(let i=0;i<6;i++)for(let j=0;j<2;j++)B.rbox(u*.42,u*.11,u*.36,frontD.x-u*.3-j*u*.42,frontD.y+u*.04+j*u*.07,(i-2.5)*u*.4,'#4e5838',0,0,.18);
        if(rearD&&tank)for(const sg of [-1,1])B.cyl(u*.24,u*.24,u*1.1,10,minx+L*.06,rearD.y+u*.22,sg*W*.24,'#4a5436',Math.PI/2,0,0);
        for(const yf of [.48,.4,.56])if(sideD(cx-L*.25,miny+H*yf,u*.75,u*.46,'s:ru',null,{tag:'unitletter'}))break;}
      if(fac==='US'&&(tank||k==='aa'||k==='atgm'||k==='apc'||k==='cbr'||k==='ew'||k==='idome')&&tt){// remote weapon station + CIP ID louvers on hull/turret
        if(tank||k==='aa'||k==='atgm'||k==='apc'){const x=cx-L*.06,z=-W*.12,y=tt.y;B.cyl(u*.18,u*.22,u*.22,8,x,y+u*.11,z,'#3b3f38');B.rbox(u*.5,u*.3,u*.36,x,y+u*.38,z,'#4a4e45');B.bar(x+u*.2,y+u*.42,z,x+u*1.15,y+u*.42,z,u*.045,'#1c1d1b',5);B.rbox(u*.22,u*.2,u*.2,x+u*.05,y+u*.62,z+u*.2,'#24262a');}
        const ts=sideAt(cx-L*.05,tt.y-u*.3);if(ts)for(const sg of [1,-1])B.rbox(u*.55,u*.38,u*.06,cx-L*.05,tt.y-u*.3,sg*(ts+u*.03),'#c9be9e');}
      if(fac==='IL'&&(tank||k==='apc')&&tt){// Trophy APS twin radar/interceptor pods + turret bustle basket + ball-and-chain curtain
        const bx=cx-L*.24,y=tt.y-u*.35,ww=u*1.3,dd=W*.6,col='#3c3e35';for(const yy of [y,y+u*.38]){B.bar(bx-ww/2,yy,-dd/2,bx+ww/2,yy,-dd/2,u*.03,col);B.bar(bx-ww/2,yy,dd/2,bx+ww/2,yy,dd/2,u*.03,col);B.bar(bx-ww/2,yy,-dd/2,bx-ww/2,yy,dd/2,u*.03,col);}
        for(let i=0;i<4;i++){const z=(i-1.5)*dd/3.2;B.bar(bx-ww/2,y,z,bx-ww/2,y+u*.38,z,u*.03,col);}bag(bx,y,-dd*.2,'#6b6650');bag(bx+u*.1,y,dd*.18,'#57563f');roll(bx-u*.3,y+u*.2,0,dd*.8,'#4e5040');
        const ts=sideAt(cx,tt.y-u*.22)||W*.32;for(const sg of [1,-1]){B.rbox(u*.62,u*.44,u*.26,cx-L*.04,tt.y-u*.18,sg*(ts+u*.14),'#8b8878',0,sg*.22,0);B.rbox(u*.32,u*.28,u*.08,cx-L*.02,tt.y-u*.18,sg*(ts+u*.27),'#4a4c44');}
        if(tank){const fx=cx+L*.14,fy=tt.y-u*.35,s=sideAt(fx,fy);if(s){const n=9;for(let i=0;i<n;i++){const z=(i-(n-1)/2)*(s*1.6/n);for(let j=0;j<4;j++)B.ell(u*.06,u*.06,u*.06,fx,fy-j*u*.13,z,'#2a2b28');}}}}
      if((tank||k==='apc')&&tt&&(fac==='IN'||fac==='PK'||fac==='JP'||fac==='KR'||fac==='TR')){// art-regional: Arjun / Al-Khalid / Type 10 / K2 / Altay & IFV/APC ID stripes
        const ts=sideAt(cx+L*.04,tt.y-u*.3)||W*.3,ty0=tt.y-u*.35,eraC=fac==='PK'?'#4b5036':fac==='TR'?'#5a5e46':'#444a35',eraD='#2b2e25';
        if(tank&&(fac==='IN'||fac==='PK'||fac==='TR')){for(let i=0;i<4;i++)for(const sg of [1,-1])for(let j=0;j<2;j++){B.rbox(u*.34,u*.34,u*.09,cx+L*.02+i*u*.4,ty0+j*u*.38,sg*(ts+u*.05),eraC);B.rbox(u*.3,u*.04,u*.1,cx+L*.02+i*u*.4,ty0+j*u*.38+u*.19,sg*(ts+u*.05),eraD);}}
        if(fac==='IN'){for(const sg of [1,-1]){if(tank)for(let i=0;i<4;i++)B.rbox(u*.65,u*.42,u*.1,cx-L*.15+i*u*.75,miny+H*.34,sg*(W*.48),'#6c6e44');B.rbox(u*.7,u*.10,u*.05,cx-L*.08,ty0+u*.58,sg*(ts+u*.025),'#ef7e1c');B.rbox(u*.7,u*.10,u*.05,cx-L*.08,ty0+u*.46,sg*(ts+u*.025),'#1e8238');}}
        if(fac==='PK'){for(const sg of [1,-1]){B.rbox(u*.7,u*.24,u*.05,cx-L*.08,ty0+u*.52,sg*(ts+u*.025),'#146e34');B.rbox(u*.22,u*.22,u*.06,cx-L*.08,ty0+u*.52,sg*(ts+u*.03),'#f2f2ea');}}
        if(fac==='TR'){for(const sg of [1,-1])B.rbox(u*.7,u*.24,u*.05,cx-L*.08,ty0+u*.52,sg*(ts+u*.025),'#c81428');}
        if(tank&&(fac==='IN'||fac==='PK')){const fx=cx+L*.1,fz=ts*.8;for(let i=0;i<5;i++)for(let j=0;j<2;j++)B.rbox(u*.1,u*.36,u*.34,fx+j*u*.02,ty0+u*.2,(i-2)*fz*.4,eraC,0,0,.05);}
        if(tank&&fac==='JP'){for(const sg of [1,-1]){B.rbox(u*1.1,u*.62,u*.14,cx+L*.07,ty0+u*.3,sg*(ts-u*.02),'#4a5040',0,-sg*.35,0);B.rbox(u*.9,u*.5,u*.12,cx-L*.03,ty0+u*.28,sg*(ts+u*.1),'#434a37');}}
        if(tank&&fac==='KR'){const x=cx-L*.1,y=tt.y;B.cyl(u*.16,u*.2,u*.16,8,x,y+u*.08,W*.14,'#3b3f38');B.rbox(u*.34,u*.22,u*.26,x,y+u*.28,W*.14,'#454a3f');B.bar(x+u*.15,y+u*.3,W*.14,x+u*.9,y+u*.3,W*.14,u*.04,'#1c1d1b',5);for(const sg of [1,-1])B.rbox(u*.4,u*.3,u*.07,cx+L*.1,ty0+u*.3,sg*(ts+u*.03),'#3d4235');}
        if(tank&&fac!=='KR')smokeL(4);}
      if((tank||k==='apc')&&tt&&(fac==='RU'||fac==='CN'||fac==='KP')){// Type 99 wedge-and-ERA turret, T-90 Kontakt + Shtora, Chonma-ho side skirts + twin turret AAM/ATGM rail
        const ts=sideAt(cx+L*.04,tt.y-u*.3)||W*.3,ty0=tt.y-u*.35,eraC=fac==='CN'?'#4f5638':'#4a5039',eraD='#2b2e25';
        if(fac==='CN'){for(const sg of [1,-1]){if(tank)for(let i=0;i<4;i++)B.rbox(u*.3,u*.36,u*.1,cx+L*.1+i*u*.34-u*.4,ty0+u*.3,sg*(ts+u*.06),eraC,0,-sg*.3,0);B.rbox(u*.9,u*.5,u*.14,cx-L*.04,ty0+u*.28,sg*(ts+u*.1),'#434a37');B.rbox(u*.55,u*.20,u*.05,cx-L*.12,ty0+u*.36,sg*(ts+u*.16),'#c81424');}}
        if(tank&&fac==='RU'){for(let i=0;i<5;i++)for(const sg of [1,-1])B.rbox(u*.3,u*.3,u*.08,cx+L*.02+i*u*.36,ty0+u*.3,sg*(ts+u*.04),eraC);for(const sg of [1,-1]){B.rbox(u*.22,u*.22,u*.22,cx+L*.16,ty0+u*.5,sg*(W*.14),'#7a3a30');}}
        if(tank&&fac==='KP'){for(const sg of [1,-1])for(let i=0;i<6;i++)B.rbox(u*.34,u*.16,u*.06,cx-L*.2+i*u*.4,ty0-u*.55,sg*(W*.5),'#3a3d32');const x=cx-L*.1,y=tt.y;B.cyl(u*.12,u*.16,u*.12,8,x,y+u*.08,-W*.14,'#3b3f38');B.bar(x,y+u*.25,-W*.14,x+u*.8,y+u*.28,-W*.14,u*.04,'#1c1d1b',5);
          // KP twin turret AAM/ATGM launch rail on right turret side
          B.rbox(u*.95,u*.28,u*.22,cx-L*.05,ty0+u*.42,ts+u*.16,'#3f4334');for(const dz of [-.08,.08])B.cyl(u*.06,u*.06,u*1.1,6,cx,ty0+u*.58,ts+u*.16+dz*u,'#525842',0,0,Math.PI/2);}}
      if(fac==='TR'&&tank&&frontD)for(let i=0;i<5;i++)B.rbox(u*.16,u*.08,u*.62,frontD.x-u*.25,frontD.y+u*.05,(i-2)*u*.33,'#2c2d2a',0,0,.2);
      if((fac==='EU'||fac==='FR'||fac==='DE'||fac==='CN'||fac==='KR')&&tank)smokeL(fac==='CN'?4:fac==='KR'?3:4);
      if((fac==='SA'||fac==='AE'||fac==='IN')&&rearD){bag(minx+L*.16,rearD.y,W*.2,'#8a7d5c');bag(minx+L*.16,rearD.y,-W*.18,'#77704f');if(fac!=='IN')for(let i=0;i<2;i++)jerry(minx+L*.08,rearD.y,(i-.5)*u*.22,'#7a7155');}
      if(fac==='SA'){
        // SA: emerald/white royal hull stripe + turret AC shroud box
        if((tank||k==='apc')&&tt)B.rbox(u*.72,u*.42,W*.46,cx-L*.24,tt.y-u*.15,0,'#dcd4be');
        const s=sideAt(cx,miny+H*.36);if(s)for(const sg of [1,-1]){B.rbox(u*1.8,u*.12,u*.04,cx,miny+H*.38,sg*(s+u*.015),'#1a6134');B.rbox(u*1.8,u*.08,u*.04,cx,miny+H*.30,sg*(s+u*.015),'#dad6ca');}
      }
      if((fac==='PK'||fac==='CU'||fac==='KR'||fac==='IN')&&rearD)roll(minx+L*.12,rearD.y,0,W*.6,fac==='CU'?'#4f5236':'#5a5c3f');
      if(fac==='GB'&&(tank||k==='apc')&&tt){const ts=sideAt(cx-L*.14,tt.y-u*.28)||W*.3;for(const sg of [1,-1])B.rbox(u*.85,u*.4,u*.2,cx-L*.14,tt.y-u*.26,sg*(ts+u*.08),'#5e6042');if(rearD)roll(minx+L*.1,rearD.y,0,W*.56,'#4b4e38');}
      if(fac==='FR'&&(tank||k==='apc')&&tt){const ts=sideAt(cx-L*.04,tt.y-u*.22)||W*.3;for(const sg of [1,-1]){B.rbox(u*.55,u*.26,u*.14,cx+L*.02,tt.y-u*.22,sg*(ts+u*.06),'#484c38');B.rbox(u*.6,u*.28,u*.16,cx-L*.18,tt.y-u*.24,sg*(ts+u*.07),'#545840');}if(rearD)B.rbox(u*.6,u*.25,W*.5,minx+L*.1,rearD.y+u*.12,0,'#464a36');}
      if(fac==='DE'&&(tank||k==='apc')&&tt){B.rbox(u*.75,u*.36,W*.54,cx-L*.24,tt.y-u*.14,0,'#404832');const rp=P.down(cx-L*.32,W*.18);if(rp)for(const sg of [1,-1])B.cyl(.06,.09,H*.75,4,cx-L*.32,rp.y+H*.36,sg*W*.18,'#202220',0,0,sg*.1);}
      if(fac==='AE'){const s=sideAt(cx,miny+H*.36);if(s)for(const sg of [1,-1]){B.rbox(u*1.6,u*.10,u*.04,cx,miny+H*.38,sg*(s+u*.015),'#147a3c');B.rbox(u*1.6,u*.08,u*.04,cx,miny+H*.28,sg*(s+u*.015),'#c4202c');}}
      if(fac==='EG'){if(frontD)for(let i=0;i<4;i++)sandbag(frontD.x-u*.35,frontD.y,(i-1.5)*u*.6,.15*i);const s=sideAt(cx,miny+H*.36);if(s)for(const sg of [1,-1]){B.rbox(u*1.4,u*.09,u*.04,cx,miny+H*.36,sg*(s+u*.015),'#c8a02e');B.rbox(u*1.4,u*.07,u*.04,cx,miny+H*.27,sg*(s+u*.015),'#1b1d1c');}}
      // buttoned-up combat turret: low-profile armored commander panoramic thermal optic seated flush on roof + tight turret stowage roll
      if(tank&&tt){const x=cx-L*.08,z=W*.13,d=P.down(x,z);if(d&&d.y<=tt.y+u*.12){const y=Math.min(d.y,tt.y);
          B.cyl(u*.14,u*.17,u*.11,10,x,y+u*.05,z,LK.veh||'#4a4e42');
          B.cyl(u*.10,u*.11,u*.14,10,x,y+u*.16,z,'#2d312b');
          B.rbox(u*.06,u*.08,u*.13,x+u*.08,y+u*.17,z,'#151a1d');}
        const bs=sideAt(cx-L*.12,tt.y-u*.3);if(bs&&fac!=='IL')B.cyl(u*.12,u*.12,u*.76,8,cx-L*.12,tt.y-u*.3,-(bs+u*.09),'#53513e',0,0,Math.PI/2);}
      if((fac==='US'||fac==='IL'||fac==='EU'||fac==='FR'||fac==='DE')&&k!=='jeep'){const rp=P.down(cx-L*.34,W*.2);if(rp){for(const sg of [1,-1])B.cyl(.07,.1,H*.8,4,cx-L*.34,rp.y+H*.38,sg*W*.2,'#202220',0,0,sg*.12);}}}
  }
  {const g=B.geo();if(g)g.userData.P=P;return g;}}

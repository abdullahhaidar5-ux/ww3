/* BATTLE MAP KIT (Abdullah 2026-11-11 19:40 "own small Generals-style maps with supply sources and oil derricks",
   20:14 "many more maps of all sizes and themes"). Maps for the Battle game only; Conquest and campaign maps are untouched.

   One compact data format, an extension of the map editor's custom-map format (cmCanon / cmBuild in 02-map.js): a Battle
   map is expanded by its symmetry and then goes through the SAME loader, so there is one map system. Everything is plain
   data on the 3200 x 2200 design sheet (the world is scaled by the map's size); no random numbers are used for the layout,
   so host, clients, saves and checkpoints rebuild the same battlefield from the map key ('bm_<id>') + seed.

   BMAPS.<id> = {
     nm:'Name', ds:'one line for the map list', z:0|1|2 (Small / Medium / Large), th:'desert'|'green'|'snow',
     tg:'theme words for the list', cs:'mideast' (town style, one of CM_STYLES),
     sym:'r' (turn half the map 180 degrees) | 'x' (mirror left-right) | 'y' (mirror top-bottom) | 'q' (all four quarters),
     -- author ONE part of the map; the kit mirrors every list below, so starts and resources are symmetric by construction --
     sl:[[x,y]..]            start spots (after mirroring: 1st and 2nd are opposite each other, and so on)
     fl:[[x,y,amt?]..]       supply sources (amt in hundreds of $, default 90 = $9,000)
     oil:[[x,y]..]           oil derricks (neutral, capture with infantry: steady income)
     tb:[[x,y,'quarry'|'mine'|'plant'|'hosp']..]  capturable buildings (neutral, capture with infantry; effects in TB, 03-sim.js). Mirrored like oil, so a
                             mirrored pair has the same type on both sides; a type on the mirror line goes in c.tb.
     ct:[[x,y,r,style?]..]   towns (neutral buildings infantry can garrison)     hm:[[x,y]..] hamlets
     rg:[[w,x,y,x,y..]..]    cliffs / ridges (impassable)    pk:[[x,y,r]..] rock outcrops
     rv:[[w,x,y,x,y..]..]    rivers / sea lanes (ships sail them)   lk:[[x,y,r]..] lakes / sea   br:[[x,y,deg]..] bridges
     rd:[[x,y,x,y..]..]      roads     wd:[[x,y,r]..] woods
     c:{ ...same lists... }  things ON the mirror line or in the middle: placed once, not mirrored
   }
   hold:1  keeps a map out of every list (checker still runs it) until node orch/battlemapfair.mjs --battles passes for it.
   Check a map: node orch/battlemapfair.mjs --maps <id>   (a map that fails must not be listed here). */
const BM={},BM_KEYS=[],BM_HELD=[];  // BM_HELD = maps held back from the list until their AI-vs-AI win rates pass (hold:1 in the data)
const BM_LISTS=['sl','fl','oil','tb','ct','hm','rg','pk','rv','lk','br','rd','wd','is'];
function bmExpand(S){
  const W=3200,H=2200,fx=S.sym==='x'||S.sym==='q',fy=S.sym==='y'||S.sym==='q',rot=S.sym==='r';
  // the copies of one point, in the order: itself, its opposite, then the other two quarters
  const T=rot?[[0,0],[1,1]]:S.sym==='q'?[[0,0],[1,1],[1,0],[0,1]]:fx?[[0,0],[1,0]]:fy?[[0,0],[0,1]]:[[0,0]];
  const P=(x,y,[mx,my])=>[mx?W-x:x,my?H-y:y];
  const out={};
  for(const k of BM_LISTS){const L=[],seen=new Set(),add=e=>{const id=JSON.stringify(e);if(!seen.has(id)){seen.add(id);L.push(e);}};
    for(const e of S[k]||[])for(const t of T){
      if(k==='rg'||k==='rv'){const r=[e[0]];for(let i=1;i+1<e.length;i+=2)r.push(...P(e[i],e[i+1],t));add(r);}
      else if(k==='rd'){const r=[];for(let i=0;i+1<e.length;i+=2)r.push(...P(e[i],e[i+1],t));add(r);}
      else if(k==='br'){const [x,y]=P(e[0],e[1],t);let d=e[2]|0;if(t[0])d=180-d;if(t[1])d=-d;d=((d%180)+180)%180;add([x,y,d]);}
      else if(k==='is'){const [x,y]=P(e[0],e[1],t);let rt=e[4]||0;if(t[0]^t[1])rt=-rt;add(e.length>4?[x,y,e[2],e[3]??1,rt]:[x,y,...e.slice(2)]);}
      else{const [x,y]=P(e[0],e[1],t);add([x,y,...e.slice(2)]);}}
    for(const e of (S.c&&S.c[k])||[])add(e.slice());
    out[k]=L;}
  return out;}
function bmRegister(id,S){
  const E=bmExpand(S),key='bm_'+id,st=Math.max(0,CM_STYLES.indexOf(S.cs||'mideast'));
  const c=cmCanon({nm:S.nm,z:S.z|0,th:S.th,sl:E.sl,rv:E.rv,rg:E.rg,rd:E.rd,lk:E.lk,pk:E.pk,wd:E.wd,
    ct:E.ct.map(q=>[q[0],q[1],q[2],typeof q[3]==='string'?Math.max(0,CM_STYLES.indexOf(q[3])):st]),oil:E.oil,hm:E.hm,fl:E.fl,br:E.br});
  if(!c)return null;
  const D=cmBuild(c,key);delete D.custom;delete D.cmKey;
  // Battle extras the editor format does not carry: supply amounts, the list texts, and "no automatic base field"
  D.bm=1;D.manual=true;D.amphib=S.amphib?1:0;D.hstyle=S.cs||'mideast';D.min=2;D.max=c.sl.length;D.tag=S.tg||c.th;D.desc=S.ds||'';D.fieldAt=E.fl.map(q=>q.slice(0,3));D.oilAt=E.oil.map(q=>q.slice(0,3));D.techAt=E.tb.map(q=>q.slice(0,3));
  if(S.sea||E.is.length){const w0=D.water;D.water=(M,R)=>{if(S.sea)M.lakes.push({x:1600,y:1100,r:6000,rx:1,wob:()=>0});for(const [x,y,r,rx,rot] of E.is)M.islands.push({x,y,r,rx:rx||1,rot:rot||0,wob:a=>.05*Math.cos(a*2)+.03*Math.cos(a*4)});w0(M,R);};}
  MAPS[key]=D;BM[key]={id,S,E,c};const L=S.hold?BM_HELD:BM_KEYS;if(!L.includes(key))L.push(key);return key;}
// what the map list shows for a Battle map (name, players, size, theme, one line)
function bmInfo(key){const B=BM[key],D=MAPS[key];if(!B||!D)return null;
  return{k:key,name:D.name,players:D.max,size:CM_SIZES[B.c.z],theme:D.tag,desc:D.desc,supply:B.E.fl.length,oil:B.E.oil.length,tech:B.E.tb.length};}
// the map list of a game: Battle has its own maps, Conquest keeps its list
function mapKeysFor(battle){return battle&&BM_KEYS.length?BM_KEYS:MAP_KEYS;}
function isBattleMap(k){return !!BM[k];}

const BMAPS={
  // ---- 2 players ----
  tarbasin:{hold:1,nm:'Kirkuk Basin - Iraq',z:0,th:'desert',tg:'desert oil field',cs:'mideast',sym:'r',
    ds:'The Kirkuk oil basin between Hawija, Dibis, and Daquq. Three lanes between rock outcrops; whoever holds the derricks out-earns the other.',
    sl:[[430,1100]],
    fl:[[555,950,120],[530,1265,90],[1120,400,90]],
    oil:[[300,700],[1600,800]],
    tb:[[1000,540,'hosp'],[1350,1250,'mine']],
    pk:[[1230,770,105],[1330,1530,85]],
    hm:[[1010,1130]],
    wd:[[820,1860,90]],
    rd:[[430,1100,1000,1010,1600,1100]],
    c:{oil:[[1600,1100]]}},
  splitridge:{nm:'Salang Pass - Afghanistan',z:0,th:'snow',tg:'mountain pass',cs:'russia',sym:'r',
    ds:'The snowbound Hindu Kush wall at Salang Pass. North and south passes link Salang and Jabal Saraj, with oil derricks guarding each mouth.',
    sl:[[440,1100]],
    fl:[[565,955,120],[550,1255,90],[1150,300,90]],
    oil:[[320,1560],[1590,690]],
    tb:[[1330,1150,'plant'],[900,1700,'quarry']],
    rg:[[75,1500,-60,1530,220,1560,470]],
    pk:[[1010,1180,80],[1180,1840,95]],
    wd:[[900,560,110],[1240,1480,80]],
    hm:[[1120,820]],
    rd:[[440,1100,1100,760,1590,690]],
    c:{rg:[[75,1565,900,1600,1100,1635,1300]]}},
  ferryquarter:{nm:'Koblenz - Rhine Crossing',z:0,th:'green',tg:'river city',cs:'europe',sym:'r',
    ds:'The Rhine splits Koblenz and Ehrenbreitstein. Three bridges link both banks for street fighting, with derricks guarding the outer crossings.',
    sl:[[430,1100]],
    fl:[[550,945,120],[535,1265,90],[1040,380,90]],
    oil:[[300,660],[1330,1840]],
    tb:[[1000,1700,'hosp'],[1420,560,'mine']],
    ct:[[1240,1100,165]],
    br:[[1552,330,0]],
    wd:[[800,1800,100],[1020,720,70]],
    rd:[[430,1100,1060,1100],[1040,380,1552,330]],
    c:{rv:[[70,1540,-60,1552,330,1575,700,1600,1100,1625,1500,1648,1870,1660,2260]],br:[[1600,1100,0]]}},
  // ---- 4 players ----
  breakwater:{nm:'Suez Canal - Ismailia',z:1,th:'desert',tg:'coast · naval lane',cs:'gulfcity',sym:'q',
    ds:'The Suez Canal shipping lane runs past Ismailia and Qantara East. Two bridges cross the canal while warships in the channel can shell both.',
    sl:[[560,560]],
    fl:[[680,470,120],[470,680,90],[1250,330,90]],
    oil:[[260,330],[1020,880],[1600,620]],
    tb:[[1250,880,'hosp'],[1600,300,'quarry']],
    lk:[[0,1100,400]],
    br:[[900,1100,90]],
    ct:[[1600,880,105]],
    pk:[[1210,640,70]],
    wd:[[1900,330,80]],
    rd:[[560,560,900,760,900,1100],[560,560,1600,470]],
    c:{rv:[[120,-60,1100,800,1100,1600,1100,2400,1100,3260,1100]]}},
  fourmills:{nm:'Fulda Gap - Germany',z:1,th:'green',tg:'valley · hills',cs:'europe',sym:'q',
    ds:'Green Hessian hills around Fulda, Bad Hersfeld, Alsfeld, and Hünfeld. Twin hill spurs split the armored corridor into contested town lanes.',
    sl:[[500,430]],
    fl:[[630,340,120],[405,560,90],[1600,280,100]],
    oil:[[250,250],[1120,1100]],
    tb:[[1600,500,'mine'],[900,720,'hosp']],
    rg:[[70,-60,1100,330,1100,660,1100]],
    ct:[[1130,640,120],[1600,760,90]],
    wd:[[820,860,90],[1380,330,70]],
    rd:[[500,430,1130,640,1120,1100],[1130,640,1600,760]],
    c:{pk:[[1600,1100,150]]}},
  // ---- 6 players ----
  sixroads:{nm:'Lake Balaton - Hungary',z:2,th:'green',tg:'mixed · lake, hills, ruins',cs:'europe',sym:'q',
    ds:'Six armies ring Lake Balaton between Siófok and Balatonfüred. Roads converge on the north and south shores while neighbors fight over oil.',
    sl:[[350,1100],[1040,300]],
    fl:[[446,1016,105],[956,396,120],[1168,300,90],[1100,1100,90],[1330,760,90]],
    oil:[[911,886],[1600,515]],
    tb:[[1250,530,'plant'],[700,1100,'quarry']],
    ct:[[1600,810,95]],
    pk:[[280,330,120],[1600,130,60]],
    rg:[[55,560,560,700,470]],
    wd:[[1240,960,80],[2000,560,70],[620,1500,80]],
    rd:[[350,1100,1100,1100,1420,1000],[1040,300,1330,760,1600,810]],
    c:{lk:[[1600,1100,160]]}},
  // ---- 5 pure island-hopping amphibious maps (zero bridges) ----
  coralstep:{nm:'Farasan Islands - Red Sea',z:0,th:'desert',tg:'island hopping · amphibious assault',cs:'gulfcity',sym:'r',sea:1,amphib:1,
    ds:'Desert coral islands of Farasan, Sajid, and Zifaf in the Red Sea. No bridges — build landing craft and seize the outer reef towns.',
    sl:[[520,1100]],
    is:[[560,1100,430,1.05,0.1],[1360,440,220,1.1,-0.2]],
    fl:[[645,955,120],[615,1265,90],[1360,440,110]],
    oil:[[360,880],[1450,380]],
    tb:[[1300,510,'mine']],
    pk:[[440,1320,48]],
    wd:[[720,1120,65]],
    rd:[[520,1100,645,955],[520,1100,615,1265]],
    c:{is:[[1600,1100,250,1.1,0]],oil:[[1600,1100]],tb:[[1600,970,'hosp']]}},
  redreef:{nm:'Dahlak Islands - Red Sea',z:1,th:'desert',tg:'island hopping · amphibious assault',cs:'mideast',sym:'r',sea:1,amphib:1,
    ds:'Arid Red Sea islands around Dahlak Kebir, Nora, and Harmil. Contest the outer reefs and oil platforms by sea and air.',
    sl:[[490,560]],
    is:[[520,580,420,1.05,0.2],[1540,410,240,1.1,-0.15],[920,1480,240,1.0,0.25]],
    fl:[[620,465,120],[430,705,90],[1540,410,100]],
    oil:[[340,440],[920,1480]],
    tb:[[1650,450,'quarry'],[990,1410,'plant']],
    pk:[[330,660,45]],
    wd:[[680,690,60]],
    rd:[[490,560,620,465],[490,560,430,705]],
    c:{is:[[1600,1100,205,1.1,0]],oil:[[1600,1100]],tb:[[1600,990,'hosp']]}},
  emeraldchain:{nm:'Okinawa - Ryukyu Chain',z:1,th:'green',tg:'island hopping · amphibious assault',cs:'asia',sym:'q',sea:1,amphib:1,
    ds:'Lush Ryukyu islands around Naha, Nago, and Ishigaki. No bridges cross the emerald channels — strike by landing craft and carrier air.',
    sl:[[520,480]],
    is:[[560,500,370,1.15,0],[1600,380,220,1.25,0]],
    fl:[[655,400,120],[455,620,90],[1600,380,100]],
    oil:[[340,370],[1600,490]],
    tb:[[1600,270,'mine']],
    wd:[[720,600,65]],
    rd:[[520,480,655,400],[520,480,455,620]],
    c:{is:[[1600,1100,300,1.15,0]],oil:[[1600,1100]],tb:[[1480,1100,'hosp'],[1720,1100,'quarry']],pk:[[1600,1210,45]],wd:[[1600,1000,70]]}},
  frostfjords:{nm:'Lofoten Islands - Norway',z:1,th:'snow',tg:'island hopping · amphibious assault',cs:'russia',sym:'q',sea:1,amphib:1,
    ds:'Icy Norwegian fjords linking Svolvær, Leknes, Reine, and Narvik. No bridges survive the pack ice — launch amphibious raids across the straits.',
    sl:[[540,490]],
    is:[[580,520,340,1.2,0.35],[1600,420,220,1.25,0],[1180,1100,175,1.0,0]],
    fl:[[685,460,120],[470,625,90],[1120,1100,90]],
    oil:[[390,380],[1600,340]],
    tb:[[1600,500,'quarry'],[1240,1100,'plant']],
    pk:[[370,630,36]],
    wd:[[670,590,55]],
    rd:[[540,490,685,460],[540,490,470,625]]},
  pacificring:{nm:'Mariana Islands - Pacific',z:2,th:'green',tg:'island hopping · amphibious assault',cs:'asia',sym:'q',sea:1,amphib:1,
    ds:'Six tropical islands ring a volcanic lagoon around Saipan, Tinian, and Rota. Cross the open Pacific with landing craft and naval escorts.',
    sl:[[430,1100],[1040,410]],
    is:[[450,1100,310,1.0,0],[1040,410,315,1.15,0]],
    fl:[[525,1010,120],[1135,320,120],[945,500,90]],
    oil:[[290,1100],[1040,230]],
    tb:[[1040,580,'quarry']],
    wd:[[440,950,50],[1160,480,55]],
    rd:[[430,1100,525,1010],[430,1100,525,1190],[1040,410,1135,320],[1040,410,945,500]],
    c:{is:[[1600,1100,290,1.25,0]],fl:[[1460,1100,110],[1740,1100,110]],oil:[[1600,940],[1600,1260]],tb:[[1460,980,'mine'],[1740,1220,'hosp']],pk:[[1600,1100,50]]}},
  bushehrport:{nm:'Bushehr Port - Iran',z:1,th:'desert',tg:'coastal port · urban & sea',cs:'gulfcity',sym:'r',
    ds:'A deep Persian Gulf harbor splits Bushehr, Bandar Rig, Borazjan, and Kharg Terminal. Bring warships into the channel and fight block-to-block.',
    sl:[[480,440]],
    fl:[[400,540,120],[650,310,90],[1050,480,90]],
    oil:[[480,760],[1260,300]],
    tb:[[650,760,'plant'],[1460,420,'hosp'],[1050,320,'mine']],
    ct:[[880,760,110],[1220,720,115]],
    lk:[[0,1100,380]],
    br:[[880,1100,90]],
    pk:[[1320,620,60]],
    wd:[[1750,320,85]],
    rd:[[480,440,880,760,880,1100],[880,760,1260,300],[1050,480,1460,420]],
    c:{rv:[[220,-60,1100,800,1100,1600,1100,2400,1100,3260,1100]]}},
};
for(const id in BMAPS)bmRegister(id,BMAPS[id]);

/* ===== THE BATTLE MAP LIST (maptrim, Abdullah 2026-11-13 21:17 "cut the Battle list down to great, tested maps") =====
   ONE allow-list: [map key, fewest players, most players]. Battle setup, the online lobby, the map picker, Random battlefield,
   quick start, Test range and the AI's random picks all read it (BM_KEYS is this list). A map is here only after
   `node orch/battlemapfair.mjs` showed every start winning 40-60% of its AI-vs-AI Battle games at the player counts
   listed; the numbers are in orch/reports/maptrim.md (orch/decisions.mjs checks that every entry has a row there).
   Every other map is out of the Battle lists. Their data stays (old saves, the editor and missions still load them). */
const BATTLE_MAPS=[
  ['bm_splitridge',2,2],['bm_ferryquarter',2,2],['bm_breakwater',2,4],['bm_fourmills',2,4],['bm_sixroads',2,6],
  ['bm_coralstep',2,2],['bm_redreef',2,2],['bm_emeraldchain',2,4],['bm_frostfjords',2,4],['bm_pacificring',2,6],
  ['lebanon',2,4],['gulf',2,4],['euphrates',2,2],['tihama',2,2],['zagros',2,2],
  ['bm_bushehrport',2,2],['hormuzgate',2,2],['taiwan',2,2],['arctic',2,2],['khyber',2,2],
  ['hajar',2,2],['marshes',2,2],['blacksea',2,2],['yemen',4,4],['hawizeh',4,4],
  ['islands',4,4],['donbas',4,4],['mesopotamia',4,4],['persia',4,4],['taiga',4,4],
  ['aegean',6,6],['dmziron',6,6],['rubalkhali',6,6],['oasis',6,8],['atoll',6,8],
  ['hindukush',8,8],['kuwait',8,8],['rhine',8,8],['yangtze',8,8],['plateau',8,8],
];
const BATTLE_FALLBACK='bm_splitridge';
for(const [k,lo,hi] of BATTLE_MAPS){const D=MAPS[k];if(!D)continue;if(!D.bm&&D.maxFull==null){D.minFull=D.min;D.maxFull=D.max;}D.min=lo;D.max=hi;if(!BM_KEYS.includes(k))BM_KEYS.push(k);}
BM_KEYS.length=0;for(const [k] of BATTLE_MAPS)if(MAPS[k])BM_KEYS.push(k);
// a map that is not in the list (old save of a new game, link, lobby, setting) becomes a listed map with enough slots:
// the same terrain theme first, then the closest size; deterministic, so host and clients agree
function battleMapFix(k,n){n=Math.max(2,n|0);const ok=q=>{const D=MAPS[q];return !!D&&D.min<=n&&D.max>=n;};
  if(BM_KEYS.includes(k)&&ok(k))return k;
  const th=(MAPS[k]&&(MAPS[k].theme||MAPS[k].tag))||'',c=BM_KEYS.filter(ok);
  if(!c.length)return BM_KEYS.includes(BATTLE_FALLBACK)?BATTLE_FALLBACK:BM_KEYS[0];
  return (c.find(q=>(MAPS[q].theme||MAPS[q].tag)===th&&th)||c.find(q=>MAPS[q].max===n)||c[0]);}

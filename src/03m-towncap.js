/* ===== Battle Town Capture, Google Maps Town Atlas & Simple Road Supply Lines =====
   Pure deterministic simulation layer (zero Math.random, zero DOM/window/THREE).
   Runs in headless Node and Cloudflare battle servers via orch/headless.mjs SIM_FILES.
   No ammo counting is added: towns link back to HQs along passable ground and intact bridges. */

const TC_CAP_R=95,TC_CAP_T=8,TC_FIX_T=6,TC_VOL_T=45,TC_LINK_R=1450;
const TC_ROLE={
  market:{name:'Market Town',short:'MARKET',sub:'Bonus Cash & $200 First Capture',inc:8,lib:200,col:'#f2c94c',
    desc:'Steady +$8/s cash flow plus a $200 liberation payout on first capture. Keep its road linked to your Command Center for full income.'},
  crossroads:{name:'Crossroads Town',short:'CROSSROADS',sub:'Supply Hub & +14% Road Speed',inc:5,spd:1.14,col:'#6cb6ff',
    desc:'Extends your road supply network forward and boosts nearby friendly vehicles by +14% speed (+$5/s cash).'},
  industrial:{name:'Industrial Town',short:'INDUSTRIAL',sub:'Auto-Repairs Vehicles & +10% Factory',inc:5,repR:220,repRate:0.025,col:'#f09a4a',
    desc:'Field workshops auto-repair nearby friendly vehicles and speed up your War Factories by +10% (+$5/s cash).'},
  garrison:{name:'Garrison Town',short:'GARRISON',sub:'Heals Infantry & Charges Momentum',inc:4,healR:240,healRate:0.025,mom:0.8,col:'#5ee39a',
    desc:'Field medics heal nearby infantry, reinforce town buildings (+20% armor), and charge War Momentum faster (+$4/s cash).'}
};

// Real-world Google Maps town names, balanced coordinates (3200x2200 design sheet), and matching strategic roles
const TC_ATLAS={
  // --- Generic Battle maps renamed to real Google Maps regions ---
  bm_splitridge:[['Salang',1120,820,'crossroads'],['Jabal Saraj',2080,1380,'crossroads']],
  bm_ferryquarter:[['Koblenz',1240,1100,'crossroads'],['Ehrenbreitstein',1960,1100,'crossroads']],
  bm_breakwater:[['Ismailia',1600,880,'crossroads'],['Qantara East',1600,1320,'crossroads']],
  bm_fourmills:[['Fulda',1130,640,'crossroads'],['Bad Hersfeld',2070,640,'market'],['Alsfeld',1130,1560,'industrial'],['Hünfeld',2070,1560,'garrison']],
  bm_sixroads:[['Siófok',1600,810,'market'],['Balatonfüred',1600,1390,'market']],
  bm_coralstep:[['Farasan',1600,1100,'market'],['Sajid',1360,440,'garrison'],['Zifaf',1840,1760,'garrison']],
  bm_redreef:[['Dahlak Kebir',1600,1100,'market'],['Nora',1540,410,'garrison'],['Harmil',1660,1790,'garrison']],
  bm_emeraldchain:[['Naha',1600,1100,'market'],['Nago',1600,380,'garrison'],['Ishigaki',1600,1820,'garrison']],
  bm_frostfjords:[['Svolvær',1600,420,'market'],['Leknes',1600,1780,'market'],['Reine',1180,1100,'industrial'],['Narvik',2020,1100,'industrial']],
  bm_pacificring:[['Saipan',1600,1100,'market'],['Tinian',1040,410,'garrison'],['Rota',2160,1790,'garrison']],
  bm_bushehrport:[['Bushehr',1220,720,'market'],['Bandar Rig',1980,1480,'market'],['Borazjan',880,760,'industrial'],['Kharg',2320,1440,'industrial']],
  // --- Remaining BATTLE_MAPS (40 total) ---
  lebanon:[['Tyre',1550,1880,'market'],['Nabatieh',2200,1500,'garrison'],['Sidon',1380,620,'crossroads']],
  gulf:[['Bandar Abbas',1600,720,'market'],['Minab',2400,900,'industrial'],['Bandar Lengeh',800,900,'crossroads']],
  euphrates:[['Deir ez-Zor',1600,1100,'crossroads'],['Mayadin',1180,430,'market'],['Raqqa',2020,1770,'industrial']],
  tihama:[['Hodeidah',1600,1100,'market'],['Zabid',1180,880,'crossroads'],['Bajil',2020,1320,'industrial']],
  zagros:[['Kermanshah',1600,1100,'garrison'],['Ilam',980,1460,'crossroads'],['Sanandaj',2220,740,'industrial']],
  hormuzgate:[['Qeshm',1600,1100,'market'],['Khasab',1600,1620,'garrison'],['Bandar Abbas',1600,580,'industrial']],
  taiwan:[['Hsinchu',2650,1200,'industrial'],['Xiamen',900,800,'market'],['Taichung',2500,1650,'crossroads']],
  arctic:[['Murmansk',1220,1100,'industrial'],['Severomorsk',1980,1100,'garrison'],['Kola',1600,660,'crossroads']],
  khyber:[['Landi Kotal',1600,1100,'garrison'],['Torkham',1020,1280,'crossroads'],['Jamrud',2180,920,'crossroads']],
  hajar:[['Nizwa',1600,1100,'garrison'],['Al Ain',760,480,'market'],['Sohar',2440,1720,'industrial']],
  marshes:[['Qurna',1600,1100,'market'],['Chibayish',1050,820,'crossroads'],['Amarah',2150,1380,'industrial']],
  blacksea:[['Trabzon',1600,1100,'market'],['Rize',2100,1340,'garrison'],['Samsun',1100,860,'industrial']],
  yemen:[['Sanaa',1850,800,'garrison'],['Hodeidah',520,1120,'market'],['Taiz',1650,1880,'crossroads']],
  hawizeh:[['Al-Amarah',1600,1100,'crossroads'],['Susangerd',2160,720,'garrison'],['Qalat Salih',1040,1480,'market']],
  islands:[['Rhodes',1600,1100,'market'],['Kos',1050,650,'garrison'],['Karpathos',2150,1550,'garrison']],
  donbas:[['Kramatorsk',1600,1100,'industrial'],['Sloviansk',1050,420,'crossroads'],['Bakhmut',2150,1780,'garrison']],
  mesopotamia:[['Baghdad',1400,900,'crossroads'],['Basra',2520,1780,'market'],['Ramadi',680,840,'industrial']],
  persia:[['Qom',1500,700,'crossroads'],['Kashan',960,1520,'market'],['Isfahan',2320,1580,'industrial']],
  taiga:[['Surgut',1600,1100,'industrial'],['Nizhnevartovsk',2150,1100,'market'],['Khanty',1050,1100,'crossroads']],
  aegean:[['Izmir',2280,1040,'industrial'],['Chios',1600,1100,'market'],['Lesbos',1120,660,'garrison']],
  dmziron:[['Cheorwon',1600,1100,'garrison'],['Kaesong',1000,430,'crossroads'],['Paju',2200,1770,'industrial']],
  rubalkhali:[['Riyadh',1600,1100,'market'],['Al Kharj',1100,1100,'industrial'],['Haradh',2100,1100,'crossroads']],
  oasis:[['Siwa',1600,760,'market'],['Shali',1600,1440,'garrison'],['Bahariya',1050,1100,'crossroads']],
  atoll:[['Kwajalein',1600,1100,'garrison'],['Majuro',1600,380,'market'],['Eniwetok',1600,1820,'industrial']],
  hindukush:[['Bagram',1600,720,'garrison'],['Kabul',1600,1480,'market'],['Chitral',2220,1100,'crossroads']],
  kuwait:[['Kuwait City',1600,1100,'market'],['Jahra',1040,1100,'crossroads'],['Ahmadi',2160,1100,'industrial']],
  rhine:[['Mainz',1300,560,'crossroads'],['Cologne',1900,1640,'industrial'],['Bonn',1250,1650,'market'],['Düsseldorf',1950,550,'industrial']],
  yangtze:[['Yichang',1300,760,'industrial'],['Wuhan',1900,1440,'crossroads'],['Jingzhou',1900,760,'market']],
  plateau:[['El Arish',1600,1100,'crossroads'],['Nekhel',1020,720,'garrison'],['Taba',2180,1480,'market']],
  // --- Additional major MAPS entries ---
  fulda:[['Fulda',1600,1100,'crossroads'],['Bad Hersfeld',2050,1500,'industrial'],['Alsfeld',1150,700,'market']],
  golan:[['Quneitra',1500,1820,'garrison'],['Katzrin',820,1250,'crossroads'],['Majdal Shams',2150,1250,'garrison']],
  golanplateau:[['Katzrin',1000,880,'garrison'],['Quneitra',1600,1100,'crossroads'],['Baniyas',2200,1320,'market']],
  nile:[['Cairo',1050,1000,'market'],['Suez',2420,1100,'industrial'],['Ismailia',2120,660,'crossroads']],
  honshu:[['Yokohama',1600,1150,'market'],['Yokosuka',800,1500,'industrial'],['Chiba',2400,1500,'crossroads']],
  aleppo:[['Old Aleppo',1600,1100,'garrison'],['Azaz',860,680,'crossroads'],['Al-Bab',2340,1520,'market']],
  gaza:[['Gaza City',1600,1100,'market'],['Khan Yunis',1180,1760,'garrison'],['Beit Hanoun',2020,440,'crossroads']],
  crimea:[['Dzhankoy',1600,1100,'crossroads'],['Armyansk',1100,1000,'garrison'],['Kerch',2100,1200,'market']],
  punjab:[['Lahore',1600,1100,'market'],['Amritsar',1900,1700,'crossroads'],['Gujranwala',1300,500,'industrial']],
  caspian:[['Baku',1600,1080,'market'],['Rasht',980,520,'industrial'],['Astara',2220,520,'crossroads']],
  volga:[['Volgograd',2000,1080,'industrial'],['Kamyshin',760,560,'crossroads'],['Astrakhan',2420,1680,'market']],
  heartland:[['St. Louis',1820,820,'crossroads'],['Memphis',1020,1520,'market'],['Peoria',2540,1520,'industrial']],
  bosphorus:[['Istanbul',1300,1000,'market'],['Üsküdar',1950,1180,'crossroads'],['Gebze',920,1680,'industrial']],
  dnipro:[['Dnipro',1300,950,'industrial'],['Zaporizhzhia',1980,1050,'crossroads'],['Kryvyi Rih',740,1580,'market']],
  emirates:[['Dubai',1600,1050,'market'],['Abu Dhabi',800,1550,'industrial'],['Fujairah',2400,1550,'crossroads']],
  indus:[['Multan',1700,1250,'market'],['Sukkur',800,1650,'crossroads'],['Rawalpindi',2100,660,'garrison']],
  kashmir:[['Srinagar',1600,1450,'garrison'],['Jammu',1120,1050,'crossroads'],['Leh',2080,1050,'garrison']],
  dmz:[['Panmunjom',1150,1100,'garrison'],['Kaesong',1150,420,'crossroads'],['Paju',1150,1780,'industrial']],
  babelmandeb:[['Mocha',1150,450,'market'],['Perim',1600,1100,'garrison'],['Obock',2050,1750,'crossroads']],
  sahara:[['Agadez',1600,1100,'crossroads'],['Tamanrasset',1050,740,'market'],['Bilma',2150,1460,'garrison']],
  caucasus:[['Grozny',1600,1100,'garrison'],['Vladikavkaz',1000,1100,'crossroads'],['Derbent',2200,1100,'market']],
  najd:[['Al Kharj',1600,1100,'crossroads'],['Dawadmi',980,1100,'market'],['Al Majmaah',2220,1100,'industrial']],
  ural:[['Yekaterinburg',1600,1100,'industrial'],['Perm',1000,1100,'crossroads'],['Chelyabinsk',2200,1100,'industrial']],
  gulfoil:[['Dammam',1000,1100,'industrial'],['Bushehr',2200,1100,'market'],['Kharg Island',1600,1100,'crossroads']],
  coral:[['Guam',1600,1100,'garrison'],['Palau',980,1100,'market'],['Yap',2220,1100,'crossroads']],
  hormuz:[['Bandar Abbas',1650,520,'industrial'],['Qeshm',1220,880,'market'],['Khasab',1960,1520,'garrison']],
  harbour:[['Rotterdam',1600,1100,'market'],['Europoort',1050,1100,'industrial'],['Dordrecht',2150,1100,'crossroads']],
  beqaa:[['Zahle',1600,1100,'crossroads'],['Baalbek',1000,480,'garrison'],['Sidon',2200,1720,'market']],
  strait:[['Port Said',1600,1100,'market'],['Ismailia',1120,740,'crossroads'],['Suez',2080,1460,'industrial']],
  rivers:[['Mosul',1600,1100,'crossroads'],['Tikrit',1120,1100,'garrison'],['Kirkuk',2080,1100,'industrial']],
  delta:[['Alexandria',1600,1100,'market'],['Tanta',1100,1400,'crossroads'],['Damietta',2100,800,'industrial']]
};

const _TC_NB=[];
const _TC_FB=['Sector Alpha','Sector Bravo','Sector Charlie','Sector Delta'];

function _tcOkSpot(px,py,placed,baseMin,objMin,townMin){
  if(px<120||py<120||px>MAPW-120||py>MAPH-120)return false;
  if(!passXY('ground',px,py))return false;
  for(let i=0;i<BASES.length;i++)if(Math.hypot(px-BASES[i][0],py-BASES[i][1])<baseMin)return false;
  for(let i=0;i<(G.fields||[]).length;i++)if(Math.hypot(px-G.fields[i].x,py-G.fields[i].y)<objMin)return false;
  for(let i=0;i<(G.oil||[]).length;i++)if(Math.hypot(px-G.oil[i].x,py-G.oil[i].y)<objMin)return false;
  for(let i=0;i<placed.length;i++)if(Math.hypot(px-placed[i].x,py-placed[i].y)<townMin)return false;
  return true;
}

function tcSnap(dx,dy,placed){
  const wk=typeof WK!=='undefined'?WK:1,sx=Math.max(120,Math.min(MAPW-120,dx*wk)),sy=Math.max(120,Math.min(MAPH-120,dy*wk));
  for(const [bM,oM,tM] of [[310,80,165],[220,55,130]]){
    for(let r=0;r<=320;r+=40){
      const n=r===0?1:8;
      for(let k=0;k<n;k++){
        const a=k*Math.PI*2/n,cx=sx+Math.cos(a)*r,cy=sy+Math.sin(a)*r;
        const p=nearestPassXY('ground',cx,cy);if(!p)continue;
        if(_tcOkSpot(p[0],p[1],placed,bM,oM,tM))return p;
      }
    }
  }
  return null;
}

function tcInit(M,N){
  G.tcap=[];G.tcapT=0;G.tcapV=1;G.tcapSupT=0;G.tcapAiT=0;G.tcapIncT=0;G.tcapRevT=0;
  let defs=TC_ATLAS[G.mapKey];
  if(!defs||!defs.length){
    const roles=['market','crossroads','industrial','garrison'];
    defs=[];
    if(M&&M.cities&&M.cities.length){
      const lim=Math.min(3,M.cities.length),wk=typeof WK!=='undefined'?WK:1;
      for(let i=0;i<lim;i++)defs.push([_TC_FB[i],M.cities[i].x/wk,M.cities[i].y/wk,roles[i%4]]);
    }else{
      defs=[['Center Town',1600,1100,'market'],['North Post',1600,660,'crossroads'],['South Post',1600,1540,'garrison']];
    }
  }
  const placed=[];
  for(let i=0;i<defs.length;i++){
    const [name,dx,dy,role]=defs[i];
    const p=tcSnap(dx,dy,placed);if(!p)continue;
    const civIdx=[],civs=G.civ||[];
    for(let j=0;j<civs.length;j++){const c=civs[j];if(!c||c.dug||c.dead)continue;if(Math.hypot(c.x-p[0],c.y-p[1])<=220)civIdx.push(j);}
    const row={i:placed.length,name,role:TC_ROLE[role]?role:'market',x:Math.round(p[0]),y:Math.round(p[1]),civIdx,
      owner:-1,capTeam:-1,capP:0,cut:0,linkTo:-2,damaged:0,repaired:0,fixP:0,holdT:0,volId:0,firstCap:0,locked:0,cont:0,reg:0};
    placed.push(row);G.tcap.push(row);
  }
  G.tcapSupT=1.0;
}

function _tcRegAt(gr,x,y){
  const cx=Math.floor(x/CELL),cy=Math.floor(y/CELL);
  let r=(cx>=0&&cy>=0&&cx<GW&&cy<GH)?gr[cy*GW+cx]:0;
  if(!r){const c=nearestPass('ground',cx,cy);if(c)r=gr[c[1]*GW+c[0]];}
  return r;
}

function tcSupplyTick(quiet){
  const list=G&&G.tcap;if(!list||!list.length||!G.teams||!G.teams.length)return;
  const gr=regions('ground');if(!gr)return;
  for(let i=0;i<list.length;i++)list[i].reg=_tcRegAt(gr,list[i].x,list[i].y);
  const wk=typeof WK!=='undefined'?WK:1,maxL=TC_LINK_R*wk,nT=G.teams.length;
  const hqs=Array.from({length:nT},()=>[]);
  for(let i=0;i<G.ents.length;i++){const e=G.ents[i];if(!e.dead&&e.isB&&e.kind==='hq'&&e.built>=1&&e.team>=0&&e.team<nT)hqs[e.team].push({x:e.x,y:e.y,reg:_tcRegAt(gr,e.x,e.y)});}
  let changed=false;
  for(let i=0;i<list.length;i++){const t=list[i];t._nCut=t.owner>=0?1:0;t._nLink=t.owner>=0?-2:-1;}
  for(let tm=0;tm<nT;tm++){
    const T=G.teams[tm];if(!T||T.reb||T.neutral||T.out)continue;
    const mine=[];for(let i=0;i<list.length;i++)if(list[i].owner>=0&&ally(list[i].owner,tm))mine.push(list[i]);
    if(!mine.length)continue;
    const q=[];
    for(let i=0;i<hqs.length;i++)if(ally(i,tm))for(let j=0;j<hqs[i].length;j++)q.push({x:hqs[i][j].x,y:hqs[i][j].y,reg:hqs[i][j].reg,pi:-1});
    const seen=new Set();
    let qi=0;
    while(qi<q.length){
      const cur=q[qi++];
      for(let mi=0;mi<mine.length;mi++){
        const t=mine[mi];if(seen.has(t.i))continue;
        if(cur.reg&&t.reg&&cur.reg!==t.reg)continue;
        const d=Math.hypot(t.x-cur.x,t.y-cur.y);if(d>maxL)continue;
        // Enemy-held town sitting between cur and t breaks the road corridor
        let blk=false;const mx=(t.x+cur.x)*.5,my=(t.y+cur.y)*.5;
        for(let ei=0;ei<list.length;ei++){
          const e=list[ei];if(e.owner<0||ally(e.owner,tm)||e.i===t.i)continue;
          if(Math.hypot(e.x-mx,e.y-my)<220&&Math.hypot(e.x-cur.x,e.y-cur.y)<d*.78&&Math.hypot(e.x-t.x,e.y-t.y)<d*.78){blk=true;break;}
        }
        if(blk)continue;
        seen.add(t.i);if(t.owner===tm){t._nCut=0;t._nLink=cur.pi;}
        q.push({x:t.x,y:t.y,reg:t.reg,pi:t.i});
      }
    }
  }
  for(let i=0;i<list.length;i++){
    const t=list[i],nc=t.owner>=0?t._nCut:0,nl=t.owner>=0?t._nLink:-2;
    if(nc!==t.cut||nl!==t.linkTo){
      if(!quiet&&t.owner>=0&&nc===1&&t.cut===0)log(t.owner,'Supply line cut to '+t.name+'! Reopen the road or repair the bridge.','w',t.x,t.y);
      t.cut=nc;t.linkTo=nl;changed=true;
    }
    delete t._nCut;delete t._nLink;
  }
  if(changed)G.tcapV=(G.tcapV|0)+1;
}

function tcPassiveInc(team){
  if(!G||!G.tcap||!G.tcap.length||!G.teams||!G.teams[team])return 0;
  const T=G.teams[team];if(T.out||T.dummy)return 0;
  const im=typeof incMul==='function'?incMul(T):1,bs=G.bs||1;let tot=0;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];if(t.owner!==team)continue;
    const R=TC_ROLE[t.role];if(!R||!R.inc)continue;
    tot+=R.inc*bs*im*(t.cut?.5:1)*(t.damaged?.5:1);
  }
  return Math.round(tot);
}

function tcProdMul(T,s){
  if(!G||!G.tcap||!G.tcap.length||!T||!s||s.from!=='factory')return 1;
  let b=0;
  for(let i=0;i<G.tcap.length;i++){const t=G.tcap[i];if(t.owner===T.id&&t.role==='industrial')b+=t.cut?.05:.1;}
  return Math.max(.8,1-b);
}

function tcSpdMul(u){return (u&&G&&u.tcSpdT>G.t)?1.14:1;}

function tcGarArmor(c){
  if(!c||!c.g||!G||!G.tcap||!G.tcap.length)return 1;
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];if(t.role!=='garrison'||t.owner<0||!ally(t.owner,c.g.team))continue;
    if(t.civIdx&&t.civIdx.includes(c.i))return t.cut?.9:.8;
  }
  return 1;
}

function tcPack(){
  const list=G&&G.tcap;if(!list||!list.length)return [];
  const out=new Array(list.length);
  for(let i=0;i<list.length;i++){
    const t=list[i],fl=(t.cut?1:0)|(t.damaged?2:0)|(t.locked?4:0)|(t.cont?8:0);
    out[i]=[t.owner,+t.capP.toFixed(2),t.capTeam,fl,t.linkTo,Math.min(TC_VOL_T,t.holdT|0)];
  }
  return out;
}

function tcApply(arr){
  const list=G&&G.tcap;if(!list||!Array.isArray(arr))return;
  let ch=false;
  for(let i=0;i<list.length&&i<arr.length;i++){
    const t=list[i],r=arr[i];if(!r)continue;
    const ow=r[0],fl=r[3]|0,ct=fl&1,dm=fl&2?1:0,lt=r[4];
    if(t.owner!==ow||t.cut!==ct||t.damaged!==dm||t.linkTo!==lt)ch=true;
    t.owner=ow;t.capP=r[1];t.capTeam=r[2];t.cut=ct;t.damaged=dm;t.locked=fl&4?1:0;t.cont=fl&8?1:0;t.linkTo=lt;t.holdT=r[5]|0;
  }
  if(G.teams&&G.teams.length){
    const N=G.teams.length,heldCnt=new Array(N).fill(0);
    for(let i=0;i<list.length;i++){const ow=list[i].owner;if(ow>=0&&ow<N)heldCnt[ow]++;}
    for(let tm=0;tm<N;tm++){const T=G.teams[tm];if(!T||T.out||T.reb)continue;T.tcAdv=heldCnt[tm]*2>list.length?1:0;}
  }
  if(ch)G.tcapV=(G.tcapV|0)+1;
}

function _tcRefreshReveal(T,x,y,r){
  const rx=x|0,ry=y|0;
  for(let i=0;i<T.reveals.length;i++){const v=T.reveals[i];if(v.tc&&v.x===rx&&v.y===ry){v.t=2.6;v.r=r;return;}}
  T.reveals.push({x:rx,y:ry,r,t:2.6,tc:1});
}

function tcapTick(dt){
  if(MODE==='client'||!G||!G.tcap||!G.tcap.length)return;
  G.tcapT=(G.tcapT||0)+dt;if(G.tcapT<.25)return;
  const st=G.tcapT;G.tcapT=0;
  const list=G.tcap,N=G.teams.length,civs=G.civ||[];
  let needSup=false;

  // 1. Capture, garrison lockdown, collateral damage & dozer rebuild
  for(let i=0;i<list.length;i++){
    const t=list[i];
    const nn=G.hash?nearbyN(t.x,t.y,118,_TC_NB):G.ents.length,arr=G.hash?_TC_NB:G.ents;
    let firstTm=-1,cont=0,hasInf=0,hasDz=0;
    for(let ei=0;ei<nn;ei++){
      const e=arr[ei];if(e.dead||e.isB||e.inTun||!e.s||e.s.dom!=='ground'||e.team<0||e.team>=N||e.team===G.reb)continue;
      const dx=e.x-t.x,dy=e.y-t.y,d2=dx*dx+dy*dy;
      if(e.kind==='dozer'&&e.team===t.owner&&d2<=115*115)hasDz=1;
      if(e.kind==='harv'||e.kind==='dozer'||d2>TC_CAP_R*TC_CAP_R)continue;
      if(firstTm<0){firstTm=e.team;if(isInf(e.s))hasInf=1;}
      else if(ally(firstTm,e.team)){if(isInf(e.s))hasInf=1;}
      else{cont=1;break;}
    }
    // Check linked town blocks for collateral damage and enemy garrison lockdown
    let deadN=0,locked=0;
    for(let ci=0;ci<t.civIdx.length;ci++){
      const c=civs[t.civIdx[ci]];if(!c)continue;
      if(c.dead){deadN++;continue;}
      if(c.g&&firstTm>=0&&!cont&&!ally(c.g.team,firstTm))locked=1;
    }
    const nowDmg=(t.civIdx.length>=2&&!t.repaired&&deadN/t.civIdx.length>=.6)?1:0;
    if(nowDmg&&!t.damaged){t.damaged=1;G.tcapV=(G.tcapV|0)+1;if(t.owner>=0)log(t.owner,t.name+' is heavily damaged (-50% cash). Send a Construction Vehicle to rebuild!','w',t.x,t.y);}
    if(t.damaged&&t.owner>=0&&hasDz){
      t.fixP+=st;
      if(t.fixP>=TC_FIX_T){t.damaged=0;t.repaired=1;t.fixP=0;G.tcapV=(G.tcapV|0)+1;
        FXE('txt',[t.x|0,t.y|0,'TOWN REBUILT!',t.owner,-1]);FXE('halo',[t.x|0,t.y|0,88,0x5ee39a]);
        log(t.owner,t.name+' rebuilt! Full town income restored.','g',t.x,t.y);}
    }else if(t.damaged&&!hasDz)t.fixP=Math.max(0,t.fixP-st*.25);

    t.cont=cont;t.locked=locked;
    if(firstTm>=0&&!cont&&!locked&&firstTm!==t.owner){
      const T=G.teams[firstTm];
      const base=hasInf?1.5:1.0,rm=(typeof FFL_BLOC!=='undefined'&&T&&FFL_BLOC[T.fac]==='RES')?1.25:1.0;
      if(t.capTeam!==firstTm){t.capTeam=firstTm;t.capP=0;}
      t.capP+=st*base*rm/TC_CAP_T;
      if(t.capP>=1){
        const prev=t.owner;
        t.owner=firstTm;t.capTeam=-1;t.capP=0;t.holdT=0;t.volId=0;t.locked=0;
        needSup=true;G.tcapV=(G.tcapV|0)+1;
        const R=TC_ROLE[t.role];
        if(T){
          if(!t.firstCap&&t.role==='market'){t.firstCap=1;T.credits+=R.lib||200;FXE('txt',[t.x|0,t.y|0,'+$'+(R.lib||200)+' LIBERATED',firstTm,-1]);}
          T.mom=Math.min(100,(T.mom||0)+6);
        }
        FXE('halo',[t.x|0,t.y|0,95,0xf2c94c]);FXE('txt',[t.x|0,t.y|0,t.name.toUpperCase()+' SECURED!',firstTm,prev]);
        log(firstTm,t.name+' captured! ('+R.name+': '+R.sub+')','g',t.x,t.y);
        if(prev>=0)log(prev,t.name+' was lost!','bad',t.x,t.y);
        if(typeof radio==='function'){try{radio(firstTm,'town_taken',t.x,t.y);}catch(_){}if(prev>=0)try{radio(prev,'town_lost',t.x,t.y);}catch(_){}}
      }
    }else if(!cont&&!locked&&t.capP>0){
      t.capP=Math.max(0,t.capP-st*.12);
      if(t.capP<=0)t.capTeam=-1;
    }
  }

  // 2. Simple road supply lines (every 1.0 s or immediately on capture)
  G.tcapSupT=(G.tcapSupT||0)+st;
  if(needSup||G.tcapSupT>=1.0){G.tcapSupT=0;tcSupplyTick(false);}

  // 3. Steady town income (every 2.0 s)
  G.tcapIncT=(G.tcapIncT||0)+st;
  if(G.tcapIncT>=2.0){
    const dtI=G.tcapIncT;G.tcapIncT=0;const bs=G.bs||1;
    for(let i=0;i<list.length;i++){
      const t=list[i];if(t.owner<0)continue;
      const T=G.teams[t.owner];if(!T||T.out||T.reb)continue;
      const R=TC_ROLE[t.role];if(!R||!R.inc)continue;
      const im=typeof incMul==='function'?incMul(T):1;
      T.credits+=R.inc*dtI*bs*im*(t.cut?.5:1)*(t.damaged?.5:1);
    }
  }

  // 4. Perks, local volunteers, Frontline Advantage & High-Tech radar (every 0.5 s / 2.0 s)
  G.tcapRevT=(G.tcapRevT||0)+st;
  const doPerk=(((G.upN|0)&15)===0)||G.tcapRevT>=.5;
  if(G.tcapRevT>=.5){
    const pDt=Math.min(1.0,G.tcapRevT);G.tcapRevT=0;
    const heldCnt=new Array(N).fill(0);
    for(let i=0;i<list.length;i++){
      const t=list[i];if(t.owner<0)continue;
      const T=G.teams[t.owner];if(!T||T.out||T.reb)continue;
      heldCnt[t.owner]++;
      const mul=t.cut?.5:1;
      const R=TC_ROLE[t.role];
      // Role auras
      const sr=t.role==='crossroads'?420:t.role==='garrison'?240:t.role==='industrial'?220:260;
      const nn=G.hash?nearbyN(t.x,t.y,sr,_TC_NB):G.ents.length,arr=G.hash?_TC_NB:G.ents;
      let foeNear=0;
      for(let ei=0;ei<nn;ei++){
        const e=arr[ei];if(e.dead||e.isB||e.inTun||!e.s||e.s.dom!=='ground')continue;
        const d2=(e.x-t.x)*(e.x-t.x)+(e.y-t.y)*(e.y-t.y);
        if(!ally(e.team,t.owner)&&e.team!==G.reb&&d2<=260*260){foeNear=1;continue;}
        if(e.team!==t.owner)continue;
        if(t.role==='crossroads'&&isVeh(e.s)&&d2<=420*420)e.tcSpdT=G.t+1.2;
        else if(t.role==='industrial'&&isVeh(e.s)&&e.hp<e.max&&d2<=220*220)e.hp=Math.min(e.max,e.hp+e.max*R.repRate*pDt*mul);
        else if(t.role==='garrison'&&isInf(e.s)&&e.hp<e.max&&d2<=240*240)e.hp=Math.min(e.max,e.hp+e.max*R.healRate*pDt*mul);
      }
      if(t.role==='garrison')T.mom=Math.min(100,(T.mom||0)+R.mom*pDt*mul);
      // High-tech nations mount a short-range radar mast on connected towns
      if(!t.cut&&typeof FFL_BLOC!=='undefined'&&FFL_BLOC[T.fac]!=='RES'&&T.reveals)_tcRefreshReveal(T,t.x,t.y,460);
      // Local volunteers after 45 s peaceful connected hold (capped at 1 live squad per town)
      if(!t.cut&&!t.damaged&&!foeNear){
        const liveV=t.volId&&G.byId&&G.byId.get(t.volId);
        if(liveV&&!liveV.dead)t.holdT=0;
        else{
          t.volId=0;t.holdT+=pDt;
          if(t.holdT>=TC_VOL_T){
            t.holdT=0;
            if(typeof popUsed!=='function'||popUsed(t.owner,1)+1<=popCap()){
              const sp=nearestPassXY('ground',t.x+28,t.y+18)||[t.x,t.y];
              const v=addUnit(t.owner,'inf',sp[0],sp[1]);
              if(v){if(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[T.fac]==='RES')v.rank=Math.max(v.rank||0,1);t.volId=v.id;FXE('txt',[t.x|0,t.y|0,'VOLUNTEERS JOINED',t.owner,-1]);}
            }
          }
        }
      }
    }
    // Frontline Advantage: > 50% of all towns steadily charges War Momentum
    for(let tm=0;tm<N;tm++){
      const T=G.teams[tm];if(!T||T.out||T.reb)continue;
      const adv=heldCnt[tm]*2>list.length?1:0;
      T.tcAdv=adv;
      if(adv)T.mom=Math.min(100,(T.mom||0)+1.4*pDt);
    }
  }
  void doPerk;

  // 5. Lightweight AI town-contesting nudge (every 8.0 s after G.t >= 35)
  G.tcapAiT=(G.tcapAiT||0)+st;
  if(G.t>=35&&G.tcapAiT>=8.0){
    G.tcapAiT=0;const wk=typeof WK!=='undefined'?WK:1,lim=1800*wk;
    for(let tm=0;tm<N;tm++){
      const T=G.teams[tm];if(!T||!T.ai||T.reb||T.out)continue;
      let best=null,bd=1e18;
      const hq=G.ents.find(e=>e.isB&&e.team===tm&&e.kind==='hq'&&!e.dead);if(!hq)continue;
      for(let i=0;i<list.length;i++){
        const t=list[i];if(t.owner>=0&&ally(t.owner,tm))continue;
        const d=Math.hypot(t.x-hq.x,t.y-hq.y);if(d<lim&&d<bd){bd=d;best=t;}
      }
      if(!best)continue;
      let sent=0;
      for(let i=0;i<G.ents.length&&sent<3;i++){
        const u=G.ents[i];if(u.dead||u.isB||u.team!==tm||u.order||u.target||u.inTun||!u.s||u.s.dom!=='ground'||u.kind==='harv'||u.kind==='dozer')continue;
        setMove(u,best.x,best.y,'amove');sent++;
      }
    }
  }
}

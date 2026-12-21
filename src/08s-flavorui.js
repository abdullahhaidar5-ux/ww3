/* ===== Faction Flavor UI: HQ Stance, War Momentum, Bloc Chrome, Radar Sweep, Wind Compass,
   Grid Sectors, Reactive Cameos, Call-Signs, AAR MVPs/Highlights, Encyclopedia Lab, Medals & Auto-Director =====
   Strictly American spelling, zero getBoundingClientRect() per frame, zero new hotkeys,
   zero flat 2D icon replacements, keeps top-level menu "Play · Multiplayer · Test range" untouched. */

const FUI={
  G:null,hooked:0,styleAdded:0,
  radarDeg:0,glide:null,killList:[],lastFac:'',
  encCamo:'desert',encTestT:0,autoDir:0,autoT:0,
  lastMomSig:'',lastStSig:'',lastCameoSig:'',
  sectors:['Ridge','Harbor','Pass','Valley','Heights','Oasis','Depot','Crossroads'],
  callA:['Viper','Falcon','Sabre','Atlas','Iron','Kestrel','Nomad','Ghost','Titan','Valkyrie','Hammer','Wolf','Phoenix','Raven'],
  callN:['1-1','1-2','2-1','2-3','3-1','4-2','6-Actual','7-1'],
  tips:[
    'Each nation holds two HQ Command Directives on a 60 s cooldown — switch posture to match your push or defense.',
    'Keep Construction Vehicles near damaged armor to fix knocked-out tracks, jammed turrets, and engine fires.',
    'Hold high ground and forest lines for ambush and cover advantages; storms ground enemy air power.',
    'Resistance nations can retrofit Technical trucks right alongside heavy armor with nation-specific kits.',
    'Capture oil derricks and supply depots early — War Momentum fills faster when key targets fall.',
    'Use defensive smoke (K) to break lock-on and cross open ground without losing armor.',
    'Airborne units flying low evade long-range SAM radar, but take extra fire from guns and shoulder-launched AA.'
  ],
  medals:[
    {id:'blitz',n:'Lightning Spear',c:'#e8c252',d:'Win a battle under 10 minutes'},
    {id:'shield',n:'Iron Bastion',c:'#63b3ed',d:'Hold off attacks and destroy 30+ enemies'},
    {id:'spec',n:'Munitions Master',c:'#f687b3',d:'Field 3 retrofitted vehicles in one battle'},
    {id:'mom',n:'Full Momentum',c:'#f6ad55',d:'Trigger a War Momentum Surge'},
    {id:'veteran',n:'Old Guard',c:'#68d391',d:'Raise a unit to Heroic rank'},
    {id:'adapt',n:'Doctrine Mastery',c:'#b794f4',d:'Switch HQ Command Directives twice in a match'}
  ]
};

function _fuiBloc(){const f=(typeof G!=='undefined'&&G&&G.teams&&typeof ME!=='undefined'&&G.teams[ME]&&G.teams[ME].fac)||'';return (typeof FFL_BLOC!=='undefined'&&FFL_BLOC[f])||'WST';}
function _fuiFac(){return (typeof G!=='undefined'&&G&&G.teams&&typeof ME!=='undefined'&&G.teams[ME]&&G.teams[ME].fac)||'';}
function _fuiStyle(){
  if(FUI.styleAdded)return;FUI.styleAdded=1;
  const st=document.createElement('style');
  st.id='fuiStyle';
  st.textContent=`
    body[data-fbloc="WST"]{--fui-acc:#6cb6ff;--fui-rim:rgba(108,182,255,.38)}
    body[data-fbloc="EUR"]{--fui-acc:#5ee39a;--fui-rim:rgba(94,227,154,.38)}
    body[data-fbloc="RES"]{--fui-acc:#f2be54;--fui-rim:rgba(242,190,84,.42)}
    body[data-fbloc="MEC"]{--fui-acc:#5de0e6;--fui-rim:rgba(93,224,230,.38)}
    body[data-fac="US"]{--fui-acc:#74baff;--fui-rim:rgba(116,186,255,.42)}
    body[data-fac="GB"]{--fui-acc:#82aee8;--fui-rim:rgba(130,174,232,.40)}
    body[data-fac="FR"]{--fui-acc:#6ea2fa;--fui-rim:rgba(110,162,250,.40)}
    body[data-fac="DE"]{--fui-acc:#deb84e;--fui-rim:rgba(222,184,78,.40)}
    body[data-fac="IL"]{--fui-acc:#60b2ff;--fui-rim:rgba(96,178,255,.42)}
    body[data-fac="UA"]{--fui-acc:#f2cc36;--fui-rim:rgba(242,204,54,.44)}
    body[data-fac="RU"]{--fui-acc:#da5c52;--fui-rim:rgba(218,92,82,.42)}
    body[data-fac="CN"]{--fui-acc:#e8c04a;--fui-rim:rgba(232,192,74,.42)}
    body[data-fac="KP"]{--fui-acc:#d24a44;--fui-rim:rgba(210,74,68,.42)}
    body[data-fac="IN"]{--fui-acc:#f29e40;--fui-rim:rgba(242,158,64,.42)}
    body[data-fac="JP"]{--fui-acc:#8eb8ec;--fui-rim:rgba(142,184,236,.40)}
    body[data-fac="KR"]{--fui-acc:#60a2f8;--fui-rim:rgba(96,162,248,.42)}
    body[data-fac="PK"]{--fui-acc:#3ac26c;--fui-rim:rgba(58,194,108,.42)}
    body[data-fac="SA"]{--fui-acc:#4cc076;--fui-rim:rgba(76,192,118,.42)}
    body[data-fac="AE"]{--fui-acc:#5ec488;--fui-rim:rgba(94,196,136,.40)}
    body[data-fac="TR"]{--fui-acc:#e45858;--fui-rim:rgba(228,88,88,.42)}
    body[data-fac="EG"]{--fui-acc:#e0ba58;--fui-rim:rgba(224,186,88,.42)}
    body[data-fac="IR"]{--fui-acc:#2eb88a;--fui-rim:rgba(46,184,138,.44)}
    body[data-fac="RS"]{--fui-acc:#dab048;--fui-rim:rgba(218,176,72,.44)}
    body[data-fac="DW"]{--fui-acc:#d67e48;--fui-rim:rgba(214,126,72,.44)}
    body[data-fac="RV"]{--fui-acc:#94a85c;--fui-rim:rgba(148,168,92,.42)}
    body[data-fac="OB"]{--fui-acc:#2ac460;--fui-rim:rgba(42,196,96,.46)}
    #cmd,#side,#mmwrap{transition:border-color .35s ease}
    body[data-fbloc] #info{border-top:2px solid var(--fui-rim,#6cb6ff)}
    #info.fui-st-def{border-top:2px solid #38d8ff!important}
    #info.fui-st-eco{border-top:2px solid #48e68a!important}
    #info.fui-st-off{border-top:2px solid #ffa030!important}
    body[data-fac] #side{box-shadow:inset 2px 0 0 var(--fui-rim,transparent)}
    #info.fui-low{box-shadow:inset 0 0 0 1px rgba(255,70,60,.65),0 0 16px rgba(255,50,40,.28)!important;animation:fuiPulse 1.1s ease-in-out infinite}
    #info.fui-hero{box-shadow:inset 0 0 0 1px rgba(248,210,80,.72),0 0 18px rgba(248,210,80,.26)!important}
    #info.fui-aps{box-shadow:inset 0 0 0 1px rgba(90,220,255,.65),0 0 14px rgba(90,220,255,.22)!important}
    #info.fui-ew{background-image:repeating-linear-gradient(0deg,rgba(120,210,255,.06) 0 1px,transparent 1px 4px)!important}
    @keyframes fuiPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.16)}}
    #fuiMomWrap{cursor:help}
    html body #side #zhTop #fuiMomWrap{display:flex!important;align-items:center;gap:6px!important;padding:0 12px!important;font:700 11.5px system-ui,sans-serif;letter-spacing:.04em;color:#f3cf65;cursor:help}
    html body #side #zhTop #fuiMomWrap #fuiMomLbl{font-size:10.5px;color:#cfdbe3;opacity:.88}
    html body #side #zhTop #fuiMomWrap #fuiMom{width:54px;height:7px;margin:0;border-radius:2px;background:#000;overflow:hidden;box-shadow:inset 0 0 0 1px #333;display:block;flex:none}
    html body #side #zhTop #fuiMomWrap #fuiMom>i{display:block;height:100%;width:0%;background:linear-gradient(90deg,var(--fui-acc,#f2c94c),#ffe680);transition:width .25s ease}
    html body #side #zhTop #fuiMomWrap #fuiMomTxt{min-width:26px;text-align:right;color:#ffd75e}
    @media(min-width:900px){html body #side>#fuiMomWrap{display:none!important}}
    @media(max-width:899px){#fuiMomWrap{display:flex;align-items:center;gap:6px;padding:2px 6px;font:600 10.5px/1.2 system-ui,sans-serif;color:#cfd8dc}#fuiMomWrap #fuiMom{flex:1;height:5px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;display:block}#fuiMomWrap #fuiMom>i{display:block;height:100%;width:0%;background:linear-gradient(90deg,var(--fui-acc,#f2c94c),#ffe680)}}
    @media (max-width:760px){#fuiCompass,#fuiTicker,#fuiRadar{display:none!important}}
    body.touch #fuiCompass,body.touch #fuiTicker{display:none!important}
    #fuiRadar{position:absolute;inset:0;pointer-events:none;border-radius:inherit;overflow:hidden}
    #fuiRadar>i{position:absolute;inset:-40%;background:conic-gradient(from 0deg,rgba(90,210,255,.26),rgba(90,210,255,0) 24%);animation:none}
    body[data-fbloc="EUR"] #fuiRadar>i{background:conic-gradient(from 0deg,rgba(90,255,130,.28),rgba(90,255,130,0) 26%)}
    body[data-fbloc="RES"] #fuiRadar>i{background:conic-gradient(from 0deg,rgba(245,190,80,.26),rgba(245,190,80,0) 22%)}
    body[data-fbloc="MEC"] #fuiRadar>i{background:conic-gradient(from 0deg,rgba(80,235,215,.26),rgba(80,235,215,0) 24%)}
    #fuiCompass{position:fixed;right:12px;bottom:calc(var(--barh,180px) + 32px);z-index:26;pointer-events:none;display:flex;align-items:center;gap:6px;padding:3px 8px;border-radius:99px;background:rgba(10,16,18,.72);border:1px solid var(--fui-rim,rgba(255,255,255,.18));font:600 10.5px/1.1 system-ui,sans-serif;color:#e6efe9;backdrop-filter:blur(6px)}
    #info #fuiStance{position:fixed!important;right:max(12px,env(safe-area-inset-right,0px))!important;bottom:calc(var(--barh,180px) + 32px + env(safe-area-inset-bottom,0px))!important;width:auto!important;max-width:min(360px,calc(100vw - 24px))!important;z-index:25!important;margin:0!important}
    #info #fuiStance button{flex:0 0 auto!important;min-height:28px!important;padding:4px 10px!important}
    body:has(#fuiStance) #fuiCompass{bottom:calc(var(--barh,180px) + 72px)}
    @media(max-width:960px){#info #fuiStance{bottom:calc(var(--barh,180px) + 68px + env(safe-area-inset-bottom,0px))!important}body:has(#fuiStance) #fuiCompass{bottom:calc(var(--barh,180px) + 108px)}}
    #fuiTicker{position:fixed;right:14px;top:90px;z-index:24;pointer-events:none;display:flex;flex-direction:column;gap:4px;max-width:250px}
    body.inSandbox #fuiTicker{right:calc(min(300px,100vw - 16px) + 16px);top:86px}
    body.inSandbox.sbFolded #fuiTicker{right:210px;top:86px}
    .fui-kt{background:rgba(12,18,22,.82);border-left:2px solid var(--fui-acc,#f2be54);padding:4px 8px;border-radius:4px;color:#edf2f0;font:600 11px/1.25 system-ui,sans-serif;animation:fuiFade 4.4s ease forwards}
    @keyframes fuiFade{0%{opacity:0;transform:translateX(12px)}10%,78%{opacity:1;transform:translateX(0)}100%{opacity:0}}
    .fui-mvp-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:10px 0}
    .fui-mvp{background:rgba(20,28,32,.9);border:1px solid rgba(255,255,255,.14);border-top:2px solid var(--fui-acc,#e8c252);border-radius:6px;padding:7px 9px;font:12px/1.35 system-ui,sans-serif;color:#e2ebe6}
    .fui-hl-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}
    .fui-hl-btn{flex:1;min-width:130px;text-align:left;background:#1a2528;color:#eaf2ec;border:1px solid rgba(232,194,82,.38);border-radius:5px;padding:6px 8px;cursor:pointer;font:600 11.5px/1.3 system-ui,sans-serif}
    .fui-hl-btn:hover{background:#26373c}
    .fui-ribbons{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}
    .fui-rib{display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:3px;font:700 10px/1.1 system-ui,sans-serif;border:1px solid rgba(255,255,255,.22);color:#0f1416}
    #fuiEncTools{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
    #fuiEncTools button{background:#1b262a;color:#e8f0ec;border:1px solid rgba(195,212,224,.28);border-radius:4px;padding:4px 9px;font:600 11.5px system-ui,sans-serif;cursor:pointer}
    #fuiEncTools button:hover{background:#273940}
  `;
  document.head.append(st);
}

const FUI_CALLS={
  IR:['Khaibar','Zolfaghar','Quds','Raad'],RS:['Radwan','Badr','Khaibar','Litani'],DW:['Ansar','Burkan','Tufan','Sanaa'],RV:['Hashed','Badr','Fatah','Karbala'],OB:['Yassin','Badr','Ribat','Quds'],
  US:['Viper','Abrams','Eagle','Sabre'],GB:['Challenger','Lancer','Lion','Guards'],FR:['Leclerc','Mistral','Valkyrie','Rafale'],DE:['Panther','Adler','Iron','Fuchs'],IL:['Merkava','Barak','Sufa','Lavi'],UA:['Kozak','Sich','Tryzub','Bayraktar'],
  RU:['Volk','Berkut','Granit','Strela'],CN:['Dragon','Lijian','Changfeng','Tian'],KP:['Chollima','Paektu','Hwasong','Iron'],IN:['Arjun','Garuda','BrahMos','Agni'],JP:['Hayabusa','Type-X','Fuji','Kaze'],KR:['Baekdu','K-Thunder','Tiger','Hwarang'],
  PK:['Shaheen','Al-Khalid','Ghazi','Zarb'],SA:['Faisal','Desert','Saqr','Royal'],AE:['Emirates','Falcon','Shaheen','Mirage'],TR:['Altay','Anka','Bozkurt','Kizil'],EG:['Horus','Ramses','Nile','Sinai']
};
const FUI_SEC={
  WST:['Ridge','Outpost','Airfield','Crossroads','Bridgehead','Depot','Heights','Sector'],
  EUR:['Oblast','Depot','Railhead','Heights','Junction','Steppe','Approach','Works'],
  RES:['Valley','Pass','Quarter','Oasis','Ridge','Gorge','Compound','Tunnel'],
  MEC:['Citadel','Oasis','Harbor','Gate','Ridge','Crossing','Heights','Depot']
};

// Deterministic 22-nation tactical unit call-sign (consistent across UI cards & death logs)
function unitCallsign(u){
  if(!u||u.isB)return '';
  const id=Math.abs(u.id|0);
  const fac=(typeof G!=='undefined'&&G&&G.teams&&G.teams[u.team]&&G.teams[u.team].fac)||'';
  const list=FUI_CALLS[fac]||FUI.callA;
  const a=list[id%list.length];
  const n=FUI.callN[((id*7)>>2)%FUI.callN.length];
  return a+' '+n;
}

// Named military grid sectors with bloc-flavored landmarks
function fuiSector(x,y){
  const w=(typeof MAPW!=='undefined'&&MAPW)||2400,h=(typeof MAPH!=='undefined'&&MAPH)||1800;
  const col=Math.max(0,Math.min(7,Math.floor(x/w*8)));
  const row=Math.max(0,Math.min(5,Math.floor(y/h*6)));
  const names=FUI_SEC[_fuiBloc()]||FUI.sectors;
  return String.fromCharCode(65+col)+(row+1)+' '+names[(col+row)%names.length];
}

// Doctrine Mastery Medals persistence
function _fuiLoadMedals(){try{return JSON.parse(localStorage.getItem('ww3_medals_v1')||'{}')||{};}catch(_){return {};}}
function _fuiEarnMedal(id){
  try{
    const m=_fuiLoadMedals();if(m[id])return;m[id]=Date.now();
    localStorage.setItem('ww3_medals_v1',JSON.stringify(m));
    const md=FUI.medals.find(x=>x.id===id);
    if(md&&typeof pushLog==='function')pushLog('Medal earned: '+md.n+' — '+md.d);
  }catch(_){}
}
function _fuiPushKill(text){
  let box=document.getElementById('fuiTicker');
  if(!box){box=document.createElement('div');box.id='fuiTicker';document.body.append(box);}
  const d=document.createElement('div');d.className='fui-kt';d.textContent=text;
  box.prepend(d);while(box.children.length>3)box.lastChild.remove();
  setTimeout(()=>{if(d.parentNode)d.remove();},4500);
}

// Compact War Momentum bar docked in #zhTop on desktop (never steals a grid row from #side)
function _fuiEnsureHUD(){
  _fuiStyle();
  const bl=_fuiBloc();if(document.body.dataset.fbloc!==bl)document.body.dataset.fbloc=bl;
  const fc=_fuiFac();if(fc&&document.body.dataset.fac!==fc)document.body.dataset.fac=fc;
  const side=document.getElementById('side');
  if(side){
    let wrap=document.getElementById('fuiMomWrap');
    if(!wrap){
      wrap=document.createElement('div');wrap.id='fuiMomWrap';
      wrap.title='War Momentum: rises as enemies fall. At 100%, activates a 20 s Surge (+12% damage & fire rate).';
      wrap.innerHTML='<span id="fuiMomLbl">MOMENTUM</span><span id="fuiMom"><i></i></span><span id="fuiMomTxt">0%</span>';
    }
    const tp=document.getElementById('zhTop');
    const host=(tp&&innerWidth>=900)?tp:side;
    if(host&&wrap.parentNode!==host)host.append(wrap);
  }
  const mm=document.getElementById('mmwrap');
  if(mm&&!document.getElementById('fuiRadar')){
    const ov=document.createElement('div');ov.id='fuiRadar';ov.innerHTML='<i></i>';mm.append(ov);
  }
  if(!document.getElementById('fuiCompass')){
    const cp=document.createElement('div');cp.id='fuiCompass';cp.textContent='N ↑ · 8 kt';cp.hidden=true;document.body.append(cp);
  }
}

// Inject HQ Command Stance toggle button + unit call-sign + reactive cameo frame class
function _fuiUpdateSelectionUI(){
  const info=document.getElementById('info');if(!info||!G||!G.teams)return;
  const T=G.teams[ME];if(!T)return;
  const s=(G.sel||[]).filter(e=>e&&!e.dead);
  const e0=s.length===1?s[0]:null;

  // Reactive 3D cameo frame states (<35% HP red pulse, Heroic gold, EW static, APS shimmer)
  let cSig='0';
  if(e0){
    const low=e0.max>0&&e0.hp/e0.max<.35;
    const hero=!e0.isB&&(e0.rank||0)>=3;
    const aps=!e0.isB&&e0.mod===2;
    const ew=!e0.isB&&(e0.dis>G.t||(typeof _fauNearEnemyJam==='function'&&_fauNearEnemyJam(e0)));
    cSig=(low?1:0)+''+(hero?1:0)+''+(aps?1:0)+''+(ew?1:0);
    if(FUI.lastCameoSig!==cSig){
      FUI.lastCameoSig=cSig;
      info.classList.toggle('fui-low',!!low);
      info.classList.toggle('fui-hero',!!hero);
      info.classList.toggle('fui-aps',!!aps);
      info.classList.toggle('fui-ew',!!ew);
    }
  }else if(FUI.lastCameoSig!=='0'){
    FUI.lastCameoSig='0';info.classList.remove('fui-low','fui-hero','fui-aps','fui-ew');
  }

  // War Momentum bar update (string-diffed to avoid layout churn)
  const momPct=Math.round((T.mom||0)),momAct=(T.momT||0)>G.t;
  const ms=momAct?'SURGE '+Math.ceil(T.momT-G.t)+'s':momPct+'%';
  if(FUI.lastMomSig!==ms){
    FUI.lastMomSig=ms;
    const mt=document.getElementById('fuiMomTxt'),mb=document.querySelector('#fuiMom>i');
    if(mt)mt.textContent=ms;
    if(mb)mb.style.width=(momAct?100:momPct)+'%';
    if(momAct)_fuiEarnMedal('mom');
  }

  // Tactical call-sign badge for single selected unit + selection micro-SFX
  let cs=document.getElementById('fuiCallsign');
  if(e0&&!e0.isB){
    if(e0.id!==FUI.lastSelId){FUI.lastSelId=e0.id;if(typeof fauSelectSFX==='function')fauSelectSFX(e0);}
    if(!cs){cs=document.createElement('span');cs.id='fuiCallsign';cs.style.cssText='font:600 10.5px/1 system-ui,sans-serif;color:var(--fui-acc,#f2c94c);margin-left:8px;letter-spacing:.04em;opacity:.92';}
    const want='['+unitCallsign(e0)+']';
    if(cs.textContent!==want)cs.textContent=want;
    const title=info.querySelector('.title,b,strong');
    if(title&&cs.previousSibling!==title)title.after(cs);
    if((e0.rank||0)>=3)_fuiEarnMedal('veteran');
  }else{FUI.lastSelId=0;if(cs)cs.remove();}

  // HQ Command Stance toggle button on HQ selection card + subtle #info top accent class
  let stWrap=document.getElementById('fuiStance');
  const curStObj=typeof ffCurSt==='function'?ffCurSt(T):null,curSk=curStObj?curStObj.k:'';
  const stCls=/wall|aegis|mask|city|street|garrison|prep|ridge|laby|alert|kweb/.test(curSk)?'fui-st-def':/ind|boom|resv|trade/.test(curSk)?'fui-st-eco':curSk?'fui-st-off':'';
  if(FUI.lastStBar!==stCls){FUI.lastStBar=stCls;info.classList.remove('fui-st-def','fui-st-eco','fui-st-off');if(stCls)info.classList.add(stCls);}
  if(e0&&e0.isB&&e0.team===ME&&e0.kind==='hq'&&e0.built>=1&&typeof ffStances==='function'){
    const L=ffStances(T.fac),cur=T.fSt|0,cd=Math.max(0,Math.ceil((T.fStCd||0)-G.t));
    const sig=T.fac+'|'+cur+'|'+cd;
    if(!stWrap){stWrap=document.createElement('div');stWrap.id='fuiStance';stWrap.className='cmdrow';stWrap.style.marginTop='4px';info.append(stWrap);}
    if(FUI.lastStSig!==sig){
      FUI.lastStSig=sig;stWrap.innerHTML='';
      for(let i=0;i<L.length;i++){
        const b=document.createElement('button');
        b.textContent=(cur===i?'★ ':'')+L[i].n+(cur!==i&&cd>0?' ('+cd+'s)':'');
        b.title=L[i].d+(cur===i?' [Active]':' [60 s cooldown]');
        if(cur===i)b.classList.add('on');
        b.disabled=cur!==i&&cd>0;
        b.onclick=()=>{if(typeof doAct==='function')doAct({t:'fstance',idx:i});if(typeof sfxUI==='function')sfxUI(600);FUI._stSwitches=(FUI._stSwitches|0)+1;if(FUI._stSwitches>=2)_fuiEarnMedal('adapt');};
        stWrap.append(b);
      }
    }
  }else if(stWrap){stWrap.remove();FUI.lastStSig='';}

  // #248 Unit Trait Badges on single-unit selection cards
  let trWrap=document.getElementById('fuiTraits');
  if(e0&&!e0.isB&&typeof _fuiUnitTraits==='function'){
    const trs=_fuiUnitTraits(e0,G.teams[e0.team]||T);
    const sig=e0.id+'|'+trs.join(',');
    if(trs.length){
      if(!trWrap){trWrap=document.createElement('div');trWrap.id='fuiTraits';trWrap.style.cssText='display:flex;gap:4px;flex-wrap:wrap;margin-top:4px';info.append(trWrap);}
      if(FUI.lastTrSig!==sig){
        FUI.lastTrSig=sig;trWrap.innerHTML='';
        for(const t of trs){const sp=document.createElement('span');sp.textContent=t;sp.style.cssText='padding:1px 6px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid var(--fui-rim,rgba(255,255,255,.18));color:#dfeae4;font:600 10px/1.25 system-ui,sans-serif;letter-spacing:.02em';trWrap.append(sp);}
      }
    }else if(trWrap){trWrap.remove();FUI.lastTrSig='';}
  }else if(trWrap){trWrap.remove();FUI.lastTrSig='';}

  // Track modded tanks medal
  if(e0&&!e0.isB&&e0.team===ME&&e0.mod>0&&G.ents){
    let mc=0;for(let i=0;i<G.ents.length;i++){const x=G.ents[i];if(!x.dead&&!x.isB&&x.team===ME&&x.mod>0)mc++;}
    if(mc>=3)_fuiEarnMedal('spec');
  }
}

// Smooth 0.22 s radGo camera glide + wind compass + radar sweep + F8 Auto-Director
function _fuiTick(){
  if(!G||typeof window==='undefined')return;
  if(FUI.G!==G){FUI.G=G;FUI.lastMomSig='';FUI.lastStSig='';FUI.lastCameoSig='';FUI.glide=null;FUI._stSwitches=0;}
  const inPlay=!G.over&&document.body.classList.contains('playing'),nowMs=performance.now();
  const cp=(FUI._cp&&FUI._cp.isConnected)?FUI._cp:(FUI._cp=document.getElementById('fuiCompass'));
  if(cp){
    if(cp.hidden!==!inPlay)cp.hidden=!inPlay;
    if(inPlay&&typeof bfWind==='function'){
      const wd=bfWind(),dirs=['E','NE','N','NW','W','SW','S','SE'],arrows=['→','↗','↑','↖','←','↙','↓','↘'];
      const idx=((Math.round((wd.ang||0)/(Math.PI/4))%8)+8)%8;
      const txt=dirs[idx]+' '+arrows[idx]+' · '+Math.round(wd.spd||8)+' kt';
      if(cp.textContent!==txt)cp.textContent=txt;
    }
  }
  const rd=(FUI._rd&&FUI._rd.isConnected)?FUI._rd:(FUI._rd=document.querySelector('#fuiRadar>i'));
  if(rd&&inPlay){
    if(nowMs-(FUI._rdT||0)>=66){
      const dtR=FUI._rdT?Math.min(4,(nowMs-FUI._rdT)/16.67):1;FUI._rdT=nowMs;
      const low=!!(G.battle&&typeof pwView==='function'&&pwView().low),bl=_fuiBloc();
      const spd=bl==='RES'?3.4:bl==='EUR'?4.0:5.2;
      FUI.radarDeg=(FUI.radarDeg+(low?(Math.sin(nowMs*.02)>0?18:-12):spd)*dtR)%360;
      rd.style.transform='rotate('+FUI.radarDeg.toFixed(1)+'deg)';
      const op=low?'0.35':'0.85';if(rd.style.opacity!==op)rd.style.opacity=op;
    }
  }
  // Smooth camera glide when jumping to radio alerts
  if(FUI.glide&&typeof cam!=='undefined'&&cam){
    const g=FUI.glide,u=Math.min(1,(nowMs-g.t0)/220),e=1-(1-u)*(1-u);
    cam.x=g.x0+(g.x1-g.x0)*e;cam.y=g.y0+(g.y1-g.y0)*e;
    if(u>=1)FUI.glide=null;
  }
  // Auto-Director toggle inside F8 Photo Mode
  const pb=(FUI._pb&&FUI._pb.isConnected)?FUI._pb:(FUI._pb=document.getElementById('photoBar'));
  if(pb&&!pb.hidden&&!document.getElementById('fuiAutoDir')){
    const b=document.createElement('button');b.id='fuiAutoDir';b.type='button';
    b.textContent=FUI.autoDir?'Auto-Director: ON':'Auto-Director';
    b.onclick=()=>{FUI.autoDir=FUI.autoDir?0:1;b.textContent=FUI.autoDir?'Auto-Director: ON':'Auto-Director';};
    pb.append(b);
  }
  if(FUI.autoDir&&G&&!G.over&&typeof cam!=='undefined'&&cam){
    if(nowMs-FUI.autoT>4500){
      FUI.autoT=nowMs;
      if(typeof HL!=='undefined'&&HL.list&&HL.list.length){const h=HL.list[HL.list.length-1];FUI.glide={x0:cam.x,y0:cam.y,x1:h.cx,y1:h.cy,t0:nowMs};}
      else if(G.ents){const active=G.ents.filter(e=>!e.dead&&!e.isB&&e.target);if(active.length){const tg=active[Math.floor(Math.random()*active.length)];FUI.glide={x0:cam.x,y0:cam.y,x1:tg.x,y1:tg.y,t0:nowMs};}}
    }
  }
  // Loading screen Military Dossier tip
  const ld=(FUI._ld&&FUI._ld.isConnected)?FUI._ld:(FUI._ld=document.getElementById('loadTip')||document.querySelector('.load-tip'));
  if(ld&&!ld.dataset.fui){ld.dataset.fui='1';ld.textContent=FUI.tips[(Math.random()*FUI.tips.length)|0];}
}

const FUI_TITLES=[
  {id:'field',n:'Field Commander',req:null},
  {id:'blitz',n:'Blitz Commander',req:'blitz'},
  {id:'shield',n:'Iron Shield',req:'shield'},
  {id:'spec',n:'Munitions Master',req:'spec'},
  {id:'mom',n:'Momentum Leader',req:'mom'},
  {id:'veteran',n:'Old Guard',req:'veteran'},
  {id:'adapt',n:'Grand Strategist',req:'adapt'}
];
function _fuiSvcLoad(){try{const s=JSON.parse(localStorage.getItem('ww3_service_v1')||'null');if(s&&typeof s==='object'){s.facs=s.facs||{};s.sts=s.sts||{};return s;}}catch(_){}return {n:0,w:0,streak:0,best:0,heroes:0,facs:{},sts:{},title:'field'};}
function _fuiSvcSave(s){try{localStorage.setItem('ww3_service_v1',JSON.stringify(s));}catch(_){}}
function _fuiCurTitle(){const s=_fuiSvcLoad(),t=FUI_TITLES.find(x=>x.id===s.title)||FUI_TITLES[0];return t.n;}
function _fuiTopKey(obj){let bk='',bv=0;for(const k in obj)if(obj[k]>bv){bv=obj[k];bk=k;}return bk;}

// #248 Unit Trait Badges derived from real unit & faction properties
function _fuiUnitTraits(e,T){
  if(!e||e.isB||!e.s||!T)return [];
  const f=T.fac||'',s=e.s,c=s.cls,out=[];
  if(f==='US'||f==='IL'||f==='KR'||f==='JP')out.push('Night Vision');
  if(f==='DW'||f==='SA'||f==='AE'||f==='EG')out.push('Desert Hardy');
  if(f==='RU'||f==='KP')out.push('Winter Hardy');
  if((f==='RS'||f==='UA'||f==='CN')&&(c==='inf'||c==='at'))out.push('Ambush Cover');
  if(f==='OB'&&c==='inf')out.push('Rubble Cover');
  if(f==='UA'&&e.kind==='fpvt'&&((e.rank||0)>=1||(T.uaTier||0)>=1))out.push('Jam-Resistant');
  if(f==='UA'&&e.kind==='boat'&&(T.uaTier||0)>=2)out.push('Sea Baby Turbo');
  if(f==='IR'&&e.kind==='fast')out.push('Pack Evasion');
  if((f==='IR'||f==='RS'||f==='OB')&&(c==='arty'||s.rocket))out.push('Storm Rocket');
  if(f==='IL'&&c==='tank')out.push('Garrison Breacher');
  if(f==='US'&&c==='inf')out.push('CQB Breacher');
  if(e.ffPlow)out.push('Mine-Plow');
  if(e.ffBlade)out.push('Dozer Blade');
  if(e.ffEw)out.push('EW Dome');
  if(e.mod===2)out.push('Active Protection');
  if((e.rank||0)>=3)out.push('Hero Vet');
  return out.slice(0,5);
}

// #238 Post-Battle War Correspondent Headline (bloc-flavored, strictly American spelling)
function _fuiHeadline(won,secs,kills,T){
  const mins=Math.max(1,Math.round(secs/60)),fac=(T&&T.fac)||'';
  const bl=(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[fac])||_fuiBloc();
  const lead=bl==='RES'?'Resistance':bl==='EUR'?'Frontline':bl==='MEC'?'Coalition':'Task Force';
  if(won&&secs<600)return lead+' Spearhead Breaks the Line in '+mins+' Minutes';
  if(won&&T&&((T.st&&T.st.ku)|0)>=30)return 'Overwhelming '+lead+' Firepower Shatters Enemy Forces';
  if(won&&kills>=20)return 'Hard-Fought '+lead+' Victory After '+mins+' Minutes';
  if(won)return lead+' Command Secures Decisive Victory in '+mins+' Minutes';
  if(!won&&mins>=15)return 'Valiant '+lead+' Stand Holds the Front for '+mins+' Minutes';
  return 'Heavy Fighting Concludes — Regroup and Strike Again';
}

// Inject AAR faction briefing title, War Correspondent headline, 3 MVPs, Highlights Reel & Ribbon Rack
function _fuiEnhanceAAR(){
  const box=document.getElementById('aarBox');if(!box||document.getElementById('fuiMvp'))return;
  const T=G&&G.teams&&G.teams[ME];if(!T)return;
  const st=typeof ffCurSt==='function'?ffCurSt(T):null;
  const won=!!document.querySelector('#ends')?.textContent?.match(/victory/i);
  const wrap=document.createElement('div');wrap.id='fuiMvp';
  const hdr=document.createElement('div');
  hdr.style.cssText='font:700 11.5px IBM Plex Mono,monospace;letter-spacing:.08em;color:var(--fui-acc,#e8c252);margin-top:10px';
  hdr.textContent=(T.F?T.F.name.toUpperCase():'COMMAND')+' AFTER-ACTION DOSSIER'+(st?' · '+st.n.toUpperCase():'')+' · '+_fuiCurTitle().toUpperCase();
  wrap.append(hdr);

  // #238 War Correspondent Headline
  const hl=document.createElement('div');
  hl.style.cssText='margin:6px 0 4px;padding:7px 10px;border-radius:6px;background:rgba(255,255,255,.06);border-left:3px solid var(--fui-acc,#e8c252);font:700 14px/1.25 system-ui,sans-serif;color:#fff2cc';
  hl.textContent=_fuiHeadline(won,G.t||0,(T.kills|0),T);
  wrap.append(hl);

  // Check end-screen medals
  if(G.t>0&&G.t<600&&won)_fuiEarnMedal('blitz');
  if((T.kills|0)>=30)_fuiEarnMedal('shield');

  // Top 3 Battlefield MVPs
  const mvps=(G.ents||[]).filter(e=>!e.isB&&e.team===ME).sort((a,b)=>((b.rank||0)*100+(b.kills||0)*10)-((a.rank||0)*100+(a.kills||0)*10)).slice(0,3);
  if(mvps.length){
    const g=document.createElement('div');g.className='fui-mvp-grid';
    for(const u of mvps){
      const c=document.createElement('div');c.className='fui-mvp';
      c.innerHTML='<div style="font-weight:700;color:#ffe28a">'+unitCallsign(u)+'</div><div style="opacity:.88">'+(u.s?u.s.name:u.kind)+'</div><div style="font-size:11px;opacity:.75">Rank '+(u.rank||0)+' · '+(u.kills||0)+' kills</div>';
      g.append(c);
    }
    wrap.append(g);
  }

  // Clickable Top-3 Highlights Reel cards
  if(typeof hlPick==='function'){
    const hls=hlPick();
    if(hls&&hls.length){
      const hr=document.createElement('div');hr.className='fui-hl-row';
      for(let i=0;i<hls.length;i++){
        const h=hls[i],b=document.createElement('button');b.className='fui-hl-btn';b.type='button';
        b.textContent='▶ Highlight '+(i+1)+': '+h.label;
        b.onclick=()=>{if(typeof kcStart==='function')kcStart();};
        hr.append(b);
      }
      wrap.append(hr);
    }
  }

  // Dress-Uniform Ribbon Rack
  const earned=_fuiLoadMedals();
  const rr=document.createElement('div');rr.className='fui-ribbons';
  for(const m of FUI.medals){
    const d=document.createElement('span');d.className='fui-rib';
    const on=!!earned[m.id];
    d.style.background=on?m.c:'rgba(255,255,255,.08)';
    d.style.color=on?'#111':'#889490';
    d.title=m.n+': '+m.d+(on?' [Earned]':' [Locked]');
    d.textContent=(on?'★ ':'')+m.n;
    rr.append(d);
  }
  wrap.append(rr);
  box.append(wrap);
}

// #241 Encyclopedia Day/Dusk/Night/Rain lighting + #242 Live 3D Retrofit Preview
const FUI_ENC_LIGHT=['day','dusk','night','rain'];
function _fuiApplyEncLight(mode){
  if(typeof ENC==='undefined'||!ENC.scn)return;
  const sc=ENC.scn,lbl={day:'Day',dusk:'Dusk',night:'Night',rain:'Rain'};
  FUI.encLight=mode;
  const bg={day:'#2a2e2a',dusk:'#3b2e2a',night:'#0d131c',rain:'#202930'}[mode]||'#2a2e2a';
  sc.background=new THREE.Color(bg).convertSRGBToLinear();
  sc.traverse(o=>{
    if(o.isHemisphereLight){o.intensity=(mode==='night'?.38:mode==='dusk'?.72:mode==='rain'?.75:1.0)*(typeof LUX!=='undefined'?LUX:1);}
    else if(o.isDirectionalLight){
      o.color.set(mode==='dusk'?'#ffae74':mode==='night'?'#8fb4e8':mode==='rain'?'#b8c8d8':'#ffe2bd').convertSRGBToLinear();
      o.intensity=(mode==='night'?.65:mode==='dusk'?1.9:mode==='rain'?1.4:2.5)*(typeof LUX!=='undefined'?LUX:1);
    }
  });
  if(ENC.gnd&&ENC.gnd.material){ENC.gnd.material.roughness=mode==='rain'?.38:1;ENC.gnd.material.color.set(mode==='rain'?'#343c40':mode==='night'?'#232830':'#4a4d44').convertSRGBToLinear();}
  const btn=document.getElementById('fuiEncLight');if(btn)btn.textContent='Light: '+(lbl[mode]||'Day');
  if(mode==='rain'&&!ENC._rain){
    const n=240,pos=new Float32Array(n*6);for(let i=0;i<n;i++){const rx=(Math.random()-.5)*240,ry=Math.random()*160,rz=(Math.random()-.5)*240;pos.set([rx,ry,rz,rx+2,ry-12,rz],i*6);}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));
    ENC._rain=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xb8d4f0,transparent:true,opacity:.45}));sc.add(ENC._rain);
  }
  if(ENC._rain)ENC._rain.visible=(mode==='rain');
}
function _fuiApplyEncMod(en,mod){
  if(typeof ENC==='undefined'||!ENC.obj||!en)return;
  if(ENC._kit&&ENC._kit.parent)ENC._kit.parent.remove(ENC._kit);
  ENC._kit=null;
  const host=ENC.obj.children[0]||ENC.obj;
  const mods=(ENC.obj.userData&&ENC.obj.userData.parts&&ENC.obj.userData.parts.mods)||(host.userData&&host.userData.parts&&host.userData.parts.mods);
  if(mods&&mods.length){
    for(let i=0;i<mods.length;i++)mods[i].visible=(i+1===mod);
    return;
  }
  if(!mod||typeof _flkKitGeo!=='function'||typeof mesh!=='function')return;
  const col=(FACTIONS[en.f]&&FACTIONS[en.f].color)||'#d8b248';
  const geo=_flkKitGeo(en.f,'technical',0,mod,0,col);
  if(!geo)return;
  const m=mesh(geo);m.userData.noRig=1;
  host.add(m);ENC._kit=m;
}
function _fuiEnhanceEnc(){
  const ov=typeof ENC!=='undefined'&&ENC.ov;if(!ov)return;
  const host=ov.querySelector('.einfo')||ov.querySelector('.epane')||ov;
  const old=document.getElementById('fuiEncTools');if(old)old.remove();
  const row=document.createElement('div');row.id='fuiEncTools';
  const bFire=document.createElement('button');bFire.type='button';bFire.textContent='Test Fire';
  bFire.onclick=()=>{if(typeof sfxShot==='function'&&typeof cam!=='undefined'&&cam)sfxShot(cam.x,cam.y,14);if(typeof sfxUI==='function')sfxUI(620);};
  const bLight=document.createElement('button');bLight.id='fuiEncLight';bLight.type='button';
  const curL=FUI.encLight||'day';
  bLight.textContent='Light: '+({day:'Day',dusk:'Dusk',night:'Night',rain:'Rain'}[curL]||'Day');
  bLight.onclick=()=>{const nxt=FUI_ENC_LIGHT[(FUI_ENC_LIGHT.indexOf(FUI.encLight||'day')+1)%FUI_ENC_LIGHT.length];_fuiApplyEncLight(nxt);};
  const bCamo=document.createElement('button');bCamo.type='button';bCamo.textContent='Camo: '+({desert:'Desert',green:'Woodland',snow:'Winter'}[FUI.encCamo]||'Desert');
  bCamo.onclick=()=>{
    const ord=['desert','green','snow'],lbl={desert:'Desert',green:'Woodland',snow:'Winter'};
    FUI.encCamo=ord[(ord.indexOf(FUI.encCamo)+1)%ord.length];
    bCamo.textContent='Camo: '+lbl[FUI.encCamo];
    const vp=ov.querySelector('canvas');if(vp)vp.style.filter=FUI.encCamo==='snow'?'saturate(.72) brightness(1.08)':FUI.encCamo==='green'?'hue-rotate(14deg) saturate(1.08)':'none';
  };
  const bVo=document.createElement('button');bVo.type='button';bVo.textContent='Voice Preview';
  bVo.onclick=()=>{const en=typeof ENC!=='undefined'&&ENC.sel;const f=(en&&en.f)||(G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US';if(typeof voLoad==='function')voLoad(f);if(typeof voPlay==='function')voPlay(f,0);};
  row.append(bFire,bLight,bCamo,bVo);
  host.append(row);

  // #242 Live 3D Retrofit Preview buttons on tanks & RES Technicals
  const en=typeof ENC!=='undefined'&&ENC.sel;
  if(typeof ENC!=='undefined'&&ENC.gnd&&ENC.gnd.material&&ENC.gnd.material.color&&(!FUI.encLight||FUI.encLight==='day')){
    const ef=en&&en.f||'';
    const pl=/^(IR|RS|DW|RV|OB|SA|AE|EG)$/.test(ef)?'#6c5e46':/^(RU|CN|KP|UA|IN|JP|KR)$/.test(ef)?'#434b44':'#4a4e52';
    ENC.gnd.material.color.set(pl).convertSRGBToLinear();
  }
  if(en&&!en.b&&(en.k==='tank'||(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[en.f]==='RES'&&/Technical/i.test(en.n||'')))&&typeof ffModInfo==='function'){
    const modRow=document.createElement('div');modRow.id='fuiEncMods';modRow.style.cssText='display:flex;gap:5px;flex-wrap:wrap;margin-top:6px';
    const mkM=(lbl,m)=>{const b=document.createElement('button');b.type='button';b.textContent=lbl;b.style.cssText='background:#182428;color:#e8f0ec;border:1px solid rgba(127,184,230,.36);border-radius:4px;padding:4px 8px;font:600 11px system-ui,sans-serif;cursor:pointer';
      b.onclick=()=>{_fuiApplyEncMod(en,m);for(const x of modRow.children)x.style.borderColor='rgba(127,184,230,.36)';b.style.borderColor='#f2c94c';};return b;};
    modRow.append(mkM('Stock',0));
    for(let m=1;m<=3;m++){const mi=ffModInfo(en.f,m);modRow.append(mkM(mi.s,m));}
    const oldM=document.getElementById('fuiEncMods');if(oldM)oldM.remove();
    host.append(modRow);
  }else{const oldM=document.getElementById('fuiEncMods');if(oldM)oldM.remove();}
}

// #250 Personal Service Record Dossier & #243 Unlockable Titles on Profile page
function _fuiEnhanceProfile(){
  const o=document.getElementById('idProfile');if(!o)return;
  const b=o.querySelector('.idbody');if(!b)return;
  const old=document.getElementById('fuiService');if(old)old.remove();
  const s=_fuiSvcLoad(),earned=_fuiLoadMedals();
  const favF=_fuiTopKey(s.facs),favS=_fuiTopKey(s.sts);
  const wPct=s.n?Math.round(s.w/s.n*100):0;
  const wrap=document.createElement('div');wrap.id='fuiService';
  wrap.style.cssText='margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.14)';
  const h=document.createElement('div');h.className='label';h.textContent='Service Record Dossier';wrap.append(h);
  const grid=document.createElement('div');grid.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:6px 0;font:12.5px/1.35 system-ui,sans-serif;color:#dbe5df';
  const stat=(k,v)=>{const d=document.createElement('div');d.style.cssText='background:rgba(255,255,255,.04);padding:6px 9px;border-radius:6px';d.innerHTML='<span style="opacity:.65;font-size:11px;display:block">'+k+'</span><b>'+v+'</b>';grid.append(d);};
  stat('Record',s.w+'W - '+Math.max(0,s.n-s.w)+'L ('+wPct+'%)');
  stat('Best Win Streak',String(s.best|0));
  stat('Favorite Nation',favF&&(typeof FACTIONS!=='undefined'&&FACTIONS[favF]?FACTIONS[favF].name:favF)||'—');
  stat('Favorite Directive',favS||'—');
  stat('Heroic Units Raised',String(s.heroes|0));
  stat('Equipped Title',_fuiCurTitle());
  wrap.append(grid);

  // #243 Unlockable Commander Title selector
  const tl=document.createElement('div');tl.className='label';tl.textContent='Commander Title (unlocked via doctrine medals)';wrap.append(tl);
  const tr=document.createElement('div');tr.style.cssText='display:flex;gap:6px;flex-wrap:wrap;margin:6px 0';
  for(const t of FUI_TITLES){
    const ok=!t.req||!!earned[t.req];
    const bt=document.createElement('button');bt.type='button';bt.textContent=(s.title===t.id?'★ ':'')+t.n;
    bt.disabled=!ok;bt.title=ok?'Equip title':('Unlock by earning the '+t.n+' ribbon');
    bt.style.cssText='padding:5px 9px;border-radius:5px;border:1px solid '+(s.title===t.id?'#e8c252':'rgba(255,255,255,.2)')+';background:'+(s.title===t.id?'rgba(232,194,82,.18)':'#18221e')+';color:'+(ok?'#eef4f0':'#6f7b75')+';font:600 11.5px system-ui,sans-serif;cursor:'+(ok?'pointer':'not-allowed');
    bt.onclick=()=>{s.title=t.id;_fuiSvcSave(s);_fuiEnhanceProfile();};
    tr.append(bt);
  }
  wrap.append(tr);

  // Dress-Uniform Ribbon Rack inside Profile
  const rr=document.createElement('div');rr.className='fui-ribbons';
  for(const m of FUI.medals){
    const d=document.createElement('span');d.className='fui-rib';
    const on=!!earned[m.id];d.style.background=on?m.c:'rgba(255,255,255,.08)';d.style.color=on?'#111':'#889490';
    d.title=m.n+': '+m.d+(on?' [Earned]':' [Locked]');d.textContent=(on?'★ ':'')+m.n;rr.append(d);
  }
  wrap.append(rr);b.append(wrap);
}

// #235 Interactive Lobby 3D Leader Showcase (desktop only, throttled ~20 fps, pauses in battle)
const FUI_SHOW={r:null,scn:null,cam:null,obj:null,fac:'',gen:-1,yaw:.45,drag:0,lx:0,el:null,lastR:0};
function _fuiTickShowcase(){
  if(innerWidth<900||(typeof TOUCHUI!=='undefined'&&TOUCHUI)||window.LOADING||document.body.classList.contains('playing')){
    if(FUI_SHOW.el)FUI_SHOW.el.hidden=true;return;
  }
  const pick=document.getElementById('pickP');
  if(!pick||!pick.offsetParent){if(FUI_SHOW.el)FUI_SHOW.el.hidden=true;return;}
  if(typeof THREE==='undefined'||typeof makeObj!=='function'||typeof setup!=='object'||!setup.p)return;
  if(!FUI_SHOW.el){
    const box=document.createElement('div');box.id='fuiShow';
    box.style.cssText='margin:8px auto 4px;width:100%;max-width:440px;height:196px;position:relative;border-radius:8px;overflow:hidden;border:1px solid rgba(232,194,82,.35);background:radial-gradient(circle at 50% 38%,#273230,#0e1314);cursor:grab';
    const cv=document.createElement('canvas');cv.style.cssText='width:100%;height:100%;display:block';box.append(cv);
    const badge=document.createElement('div');badge.id='fuiShowBadge';badge.style.cssText='position:absolute;left:10px;top:8px;padding:2px 7px;border-radius:4px;background:rgba(10,14,16,.72);border:1px solid rgba(232,194,82,.42);font:700 9.5px system-ui,sans-serif;letter-spacing:.08em;color:#f3cf65;pointer-events:none';badge.textContent='FORCE COMMANDER · PERMANENT IF LOST';box.append(badge);
    const pv=document.createElement('canvas');pv.id='fuiShowPort';pv.width=144;pv.height=112;pv.style.cssText='position:absolute;right:10px;top:8px;width:72px;height:56px;border-radius:5px;border:1px solid rgba(243,207,101,.65);box-shadow:0 4px 14px rgba(0,0,0,.65);pointer-events:none;background:#12171b';box.append(pv);
    const lb=document.createElement('div');lb.id='fuiShowLbl';lb.style.cssText='position:absolute;left:0;right:0;bottom:0;padding:18px 12px 7px;background:linear-gradient(transparent,rgba(8,11,13,.9) 55%);font:600 11.5px/1.32 system-ui,sans-serif;color:#f3cf65;pointer-events:none;text-shadow:0 1px 4px #000';box.append(lb);
    box.addEventListener('pointerdown',e=>{FUI_SHOW.drag=1;FUI_SHOW.lx=e.clientX;});
    window.addEventListener('pointerup',()=>{FUI_SHOW.drag=0;});
    window.addEventListener('pointermove',e=>{if(!FUI_SHOW.drag)return;FUI_SHOW.yaw+=(e.clientX-FUI_SHOW.lx)*.014;FUI_SHOW.lx=e.clientX;});
    pick.parentNode.insertBefore(box,pick);FUI_SHOW.el=box;
    try{
      const r=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});r.outputColorSpace=THREE.SRGBColorSpace;r.setPixelRatio(Math.min(1.5,devicePixelRatio||1));r.setSize(400,196,false);
      const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xe4eeff,0x3e362c,1.25));
      const keyL=new THREE.DirectionalLight(0xfff0d8,2.15);keyL.position.set(-90,145,160);sc.add(keyL);
      const rimL=new THREE.DirectionalLight(0xa4ceff,1.15);rimL.position.set(115,95,-135);sc.add(rimL);
      const fillL=new THREE.DirectionalLight(0xffe8d2,0.7);fillL.position.set(45,55,165);sc.add(fillL);
      const cm=new THREE.PerspectiveCamera(34,400/196,1,900);
      FUI_SHOW.r=r;FUI_SHOW.scn=sc;FUI_SHOW.cam=cm;
    }catch(_){box.hidden=true;return;}
  }
  FUI_SHOW.el.hidden=false;
  const f=setup.p,mg=(typeof MODELS==='object'&&MODELS)?(MODELS.gen|0):0;
  if((FUI_SHOW.fac!==f||FUI_SHOW.gen!==mg)&&FACTIONS[f]){
    if(FUI_SHOW.fac!==f&&!FUI_SHOW.drag)FUI_SHOW.yaw=0.22;
    FUI_SHOW.fac=f;FUI_SHOW.gen=mg;
    FUI_SHOW.el.style.borderColor=(FACTIONS[f]&&FACTIONS[f].color)||'rgba(232,194,82,.35)';
    if(FUI_SHOW.obj){FUI_SHOW.scn.remove(FUI_SHOW.obj);FUI_SHOW.obj=null;}
    const pv=document.getElementById('fuiShowPort');
    if(pv){const drawP=()=>{if(FUI_SHOW.fac!==f)return;try{const px=pv.getContext('2d');px.clearRect(0,0,144,112);if(typeof CAMEO_IMG==='object'&&CAMEO_IMG.drawPortrait(px,f,144,112,{vignette:true}))return;if(typeof UK==='object'&&UK.drawUnit)UK.drawUnit(px,'cleric',144,112,(FACTIONS[f]&&FACTIONS[f].color)||'#e8c252',typeof stats==='function'?stats(f,'cleric'):null,f,true);}catch(_){}};
      if(typeof CAMEO_IMG==='object'&&!CAMEO_IMG.ready()){drawP();CAMEO_IMG.defer(pv,drawP);}else drawP();}
    const lb=document.getElementById('fuiShowLbl');
    if(lb){
      lb.textContent='';
      const l1=document.createElement('div');l1.style.cssText='white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      l1.append(document.createTextNode(FACTIONS[f].name+' · '+(typeof ldrName==='function'?ldrName(f):'Force Commander')+' '));
      const rl=document.createElement('span');rl.style.cssText='font-weight:500;color:#b8c4c0;font-size:10.5px';rl.textContent='('+(typeof ldrRole==='function'?ldrRole(f):'Commander')+')';l1.append(rl);
      const l2=document.createElement('div');l2.style.cssText='font-weight:500;font-size:10.5px;color:#dfe7e4;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
      l2.textContent=(typeof LDS==='object'&&LDS[f]&&LDS[f].short)||'Unique military commander with battlefield perks and command powers.';
      lb.append(l1,l2);
    }
    try{
      if(typeof modelsFor==='function')Promise.resolve(modelsFor([f])).catch(()=>{});
      const st=typeof stats==='function'?stats(f,'cleric'):null;
      const T={id:0,fac:f,F:FACTIONS[f],sup:FACTIONS[f].sup,color:FACTIONS[f].color,dark:'#222',credits:0,upg:{},pw:{},st:null};
      const s0=st||{hp:340,r:8,cls:'cleric',dom:'ground',lead:1,noAttack:true};
      const e={id:9,kind:'cleric',team:0,isB:false,x:0,y:0,s:s0,hp:s0.hp,max:s0.hp,ang:0,va:0};
      const g0=G,sPrev=SCN;G={teams:[T],t:0,ents:[],byId:new Map(),map:{theme:'desert'}};SCN=FUI_SHOW.scn;
      let o=null;try{o=makeObj(e);}finally{G=g0;SCN=sPrev;}
      if(o){o.traverse(m=>{if(m.isMesh)m.frustumCulled=false;});o.updateMatrixWorld(true);
        const bb=new THREE.Box3(),mb=new THREE.Box3();
        o.traverse(m=>{if(m.isMesh&&m.name!=='ldrAura'&&!/ring/i.test(m.name||'')){try{mb.setFromObject(m);if(!mb.isEmpty())bb.union(mb);}catch(_){}}});
        if(bb.isEmpty())bb.setFromObject(o);
        const ct=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3());
        const grp=new THREE.Group();o.position.sub(new THREE.Vector3(ct.x,bb.min.y,ct.z));grp.add(o);grp.userData.h=sz.y||14;grp.userData.r=Math.max(sz.x,sz.y,sz.z)||18;FUI_SHOW.scn.add(grp);FUI_SHOW.obj=grp;}
    }catch(_){}
  }
  const now=performance.now();if(now-FUI_SHOW.lastR<50||!FUI_SHOW.r||!FUI_SHOW.obj)return;
  FUI_SHOW.lastR=now;if(!FUI_SHOW.drag)FUI_SHOW.yaw+=.018;
  const H=FUI_SHOW.obj.userData.h||14,R=Math.max(40,Math.min(58,H*2.55+Math.min(12,FUI_SHOW.obj.userData.r*0.35)));
  FUI_SHOW.cam.position.set(Math.sin(FUI_SHOW.yaw)*R,H*.54,Math.cos(FUI_SHOW.yaw)*R);
  FUI_SHOW.cam.lookAt(0,H*.44,0);
  try{FUI_SHOW.r.render(FUI_SHOW.scn,FUI_SHOW.cam);}catch(_){}
}

// Install idempotent wrappers (zero getBoundingClientRect per frame)
function _fuiHook(){
  if(FUI.hooked)return;FUI.hooked=1;
  _fuiStyle();
  if(typeof updateUI==='function'){
    const _uu=updateUI;
    updateUI=function(){_uu.apply(this,arguments);try{_fuiEnsureHUD();_fuiUpdateSelectionUI();}catch(_){}};
  }
  // #227 Bloc-styled order-click ground rings (move / line orders only; keeps attack crisp red/orange)
  if(typeof ordMark==='function'){
    const _om=ordMark;
    ordMark=function(k,x,y,e,o){
      if(k==='mv'||k==='ln'){
        const b=_fuiBloc();
        const col=b==='EUR'?0x72f548:b==='RES'?0xf5be3e:b==='MEC'?0x34e8f5:0x3ef5c8;
        o=Object.assign({},o,{c:(o&&o.c)||col});
      }
      return _om.call(this,k,x,y,e,o);
    };
  }
  if(typeof radGo==='function'){
    const _rg=radGo;
    radGo=function(p){
      if(p&&G&&typeof cam!=='undefined'&&cam){
        FUI.glide={x0:cam.x,y0:cam.y,x1:p.x,y1:p.y,t0:performance.now()};
        if(typeof pushLog==='function'&&p.x!=null&&p.y!=null)pushLog('Alert grid '+fuiSector(p.x,p.y));
        try{if(typeof mark==='function')mark({x:p.x,y:p.y,r:26,t:0,d:.7,c:0xc9a227});}catch(_){}
        return true;
      }
      return _rg.apply(this,arguments);
    };
  }
  if(typeof aarPage==='function'){
    const _ap=aarPage;
    aarPage=function(){_ap.apply(this,arguments);try{_fuiEnhanceAAR();}catch(_){}};
  }
  if(typeof encOpen==='function'){
    const _eo=encOpen;
    encOpen=function(){_eo.apply(this,arguments);setTimeout(()=>{try{_fuiEnhanceEnc();}catch(_){}},60);};
  }
  if(typeof encShow==='function'){
    const _es=encShow;
    encShow=function(en){const p=_es.apply(this,arguments);Promise.resolve(p).finally(()=>{setTimeout(()=>{try{_fuiEnhanceEnc();if(FUI.encLight)_fuiApplyEncLight(FUI.encLight);}catch(_){}},30);});return p;};
  }
  if(typeof idProfilePage==='function'){
    const _ip=idProfilePage;
    idProfilePage=function(){_ip.apply(this,arguments);try{_fuiEnhanceProfile();}catch(_){}};
  }
  if(typeof idFinish==='function'){
    const _if=idFinish;
    idFinish=function(winner,won){
      const res=_if.apply(this,arguments);
      try{
        if(G&&!G.sandbox&&G.teams&&G.teams[ME]){
          const T=G.teams[ME],s=_fuiSvcLoad();
          s.n=(s.n|0)+1;if(won){s.w=(s.w|0)+1;s.streak=(s.streak|0)+1;s.best=Math.max(s.best|0,s.streak);}else s.streak=0;
          s.facs[T.fac]=(s.facs[T.fac]|0)+1;
          const st=typeof ffCurSt==='function'?ffCurSt(T):null;if(st&&st.n)s.sts[st.n]=(s.sts[st.n]|0)+1;
          const hCnt=(G.ents||[]).filter(e=>!e.isB&&e.team===ME&&(e.rank||0)>=3).length;
          s.heroes=(s.heroes|0)+hCnt;
          _fuiSvcSave(s);
        }
      }catch(_){}
      return res;
    };
  }
  // Major-kill ticker wired to FXH.die (lightweight, view-only)
  if(typeof FXH!=='undefined'&&FXH.die){
    const _hd=FXH.die;
    FXH.die=function(id,x,y,ki,isB,team){
      const e=G&&G.byId&&G.byId.get(id);
      if(e&&!G.headless&&G.battle){
        if(isB&&(e.kind==='hq'||e.kind==='uplink'||e.kind==='fort')){
          _fuiPushKill((e.s?e.s.name:e.kind)+' lost — '+fuiSector(x,y));
        }else if(!isB&&(e.rank||0)>=2){
          _fuiPushKill(unitCallsign(e)+' ('+(e.s?e.s.name:e.kind)+') KIA');
        }
      }
      return _hd.apply(this,arguments);
    };
  }
  // Lobby arrival stinger when changing faction
  document.addEventListener('change',ev=>{
    const t=ev.target;if(!t||!(t.id==='fac'||t.id==='facSel'||t.name==='fac'))return;
    const f=t.value;if(f&&f!==FUI.lastFac){FUI.lastFac=f;if(typeof fauStinger==='function')fauStinger('build');}
  });
  setInterval(()=>{_fuiTick();try{_fuiTickShowcase();}catch(_){}},120);
}
_fuiHook();

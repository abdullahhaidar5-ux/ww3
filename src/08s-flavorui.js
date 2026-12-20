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
function _fuiStyle(){
  if(FUI.styleAdded)return;FUI.styleAdded=1;
  const st=document.createElement('style');
  st.id='fuiStyle';
  st.textContent=`
    body[data-fbloc="WST"]{--fui-acc:#6cb6ff;--fui-rim:rgba(108,182,255,.38)}
    body[data-fbloc="EUR"]{--fui-acc:#5ee39a;--fui-rim:rgba(94,227,154,.38)}
    body[data-fbloc="RES"]{--fui-acc:#f2be54;--fui-rim:rgba(242,190,84,.42)}
    body[data-fbloc="MEC"]{--fui-acc:#5de0e6;--fui-rim:rgba(93,224,230,.38)}
    #cmd,#side,#mmwrap{transition:border-color .35s ease}
    body[data-fbloc] #info{border-top:2px solid var(--fui-rim,#6cb6ff)}
    #info.fui-low{box-shadow:inset 0 0 0 1px rgba(255,70,60,.65),0 0 16px rgba(255,50,40,.28)!important;animation:fuiPulse 1.1s ease-in-out infinite}
    #info.fui-hero{box-shadow:inset 0 0 0 1px rgba(248,210,80,.72),0 0 18px rgba(248,210,80,.26)!important}
    #info.fui-aps{box-shadow:inset 0 0 0 1px rgba(90,220,255,.65),0 0 14px rgba(90,220,255,.22)!important}
    #info.fui-ew{background-image:repeating-linear-gradient(0deg,rgba(120,210,255,.06) 0 1px,transparent 1px 4px)!important}
    @keyframes fuiPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.16)}}
    #fuiMom{margin-top:2px;height:4px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;position:relative;cursor:help}
    #fuiMom>i{display:block;height:100%;width:0%;background:linear-gradient(90deg,var(--fui-acc,#f2c94c),#ffe680);transition:width .25s ease}
    #fuiMomRow{display:flex;align-items:center;gap:6px;font:600 10.5px/1.2 system-ui,sans-serif;color:#cfd8dc;margin-top:2px;letter-spacing:.03em}
    @media (max-width:760px){#fuiCompass,#fuiTicker,#fuiRadar{display:none!important}}
    body.touch #fuiCompass,body.touch #fuiTicker{display:none!important}
    #fuiRadar{position:absolute;inset:0;pointer-events:none;border-radius:inherit;overflow:hidden}
    #fuiRadar>i{position:absolute;inset:-40%;background:conic-gradient(from 0deg,rgba(110,255,160,.22),rgba(110,255,160,0) 24%);animation:none}
    #fuiCompass{position:fixed;right:12px;bottom:224px;z-index:26;pointer-events:none;display:flex;align-items:center;gap:6px;padding:3px 8px;border-radius:99px;background:rgba(10,16,18,.72);border:1px solid var(--fui-rim,rgba(255,255,255,.18));font:600 10.5px/1.1 system-ui,sans-serif;color:#e6efe9;backdrop-filter:blur(6px)}
    #fuiTicker{position:fixed;right:12px;top:76px;z-index:24;pointer-events:none;display:flex;flex-direction:column;gap:4px;max-width:250px}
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

// Deterministic tactical unit call-sign (consistent across UI cards & death logs)
function unitCallsign(u){
  if(!u||u.isB)return '';
  const id=Math.abs(u.id|0);
  const a=FUI.callA[id%FUI.callA.length];
  const n=FUI.callN[((id*7)>>2)%FUI.callN.length];
  return a+' '+n;
}

// Named military grid sectors (A1-H6 + landmark name)
function fuiSector(x,y){
  const w=(typeof MAPW!=='undefined'&&MAPW)||2400,h=(typeof MAPH!=='undefined'&&MAPH)||1800;
  const col=Math.max(0,Math.min(7,Math.floor(x/w*8)));
  const row=Math.max(0,Math.min(5,Math.floor(y/h*6)));
  return String.fromCharCode(65+col)+(row+1)+' '+FUI.sectors[(col+row)%FUI.sectors.length];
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

// Compact War Momentum bar inside #side + Bloc theme attribute + Minimap Radar Sweep & Wind Compass
function _fuiEnsureHUD(){
  _fuiStyle();
  const bl=_fuiBloc();if(document.body.dataset.fbloc!==bl)document.body.dataset.fbloc=bl;
  const side=document.getElementById('side');
  if(side&&!document.getElementById('fuiMom')){
    const r=document.createElement('div');r.id='fuiMomRow';
    r.innerHTML='<span>MOMENTUM</span><span id="fuiMomTxt" style="margin-left:auto">0%</span>';
    const b=document.createElement('div');b.id='fuiMom';b.title='War Momentum: rises as enemies fall. At 100%, activates a 20 s Surge (+12% damage & fire rate).';
    b.innerHTML='<i></i>';
    side.append(r,b);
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

  // HQ Command Stance toggle button on HQ selection card
  let stWrap=document.getElementById('fuiStance');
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
  const inPlay=!G.over&&document.body.classList.contains('playing');
  const cp=document.getElementById('fuiCompass');
  if(cp){
    cp.hidden=!inPlay;
    if(inPlay&&typeof bfWind==='function'){
      const wd=bfWind(),dirs=['E','NE','N','NW','W','SW','S','SE'];
      const dStr=dirs[((Math.round((wd.ang||0)/(Math.PI/4))%8)+8)%8];
      const txt=dStr+' ↗ · '+Math.round(wd.spd||8)+' kt';
      if(cp.textContent!==txt)cp.textContent=txt;
    }
  }
  const rd=document.querySelector('#fuiRadar>i');
  if(rd&&inPlay){
    const low=!!(G.battle&&typeof pwView==='function'&&pwView().low);
    FUI.radarDeg=(FUI.radarDeg+(low?(Math.sin(performance.now()*.02)>0?18:-12):4.5))%360;
    rd.style.transform='rotate('+FUI.radarDeg.toFixed(1)+'deg)';
    rd.style.opacity=low?'0.35':'0.85';
  }
  // Smooth camera glide when jumping to radio alerts
  if(FUI.glide&&typeof cam!=='undefined'&&cam){
    const g=FUI.glide,u=Math.min(1,(performance.now()-g.t0)/220),e=1-(1-u)*(1-u);
    cam.x=g.x0+(g.x1-g.x0)*e;cam.y=g.y0+(g.y1-g.y0)*e;
    if(u>=1)FUI.glide=null;
  }
  // Auto-Director toggle inside F8 Photo Mode
  const pb=document.getElementById('photoBar');
  if(pb&&!pb.hidden&&!document.getElementById('fuiAutoDir')){
    const b=document.createElement('button');b.id='fuiAutoDir';b.type='button';
    b.textContent=FUI.autoDir?'Auto-Director: ON':'Auto-Director';
    b.onclick=()=>{FUI.autoDir=FUI.autoDir?0:1;b.textContent=FUI.autoDir?'Auto-Director: ON':'Auto-Director';};
    pb.append(b);
  }
  if(FUI.autoDir&&G&&!G.over&&typeof cam!=='undefined'&&cam){
    const now=performance.now();
    if(now-FUI.autoT>4500){
      FUI.autoT=now;
      if(typeof HL!=='undefined'&&HL.list&&HL.list.length){const h=HL.list[HL.list.length-1];FUI.glide={x0:cam.x,y0:cam.y,x1:h.cx,y1:h.cy,t0:now};}
      else if(G.ents){const active=G.ents.filter(e=>!e.dead&&!e.isB&&e.target);if(active.length){const tg=active[Math.floor(Math.random()*active.length)];FUI.glide={x0:cam.x,y0:cam.y,x1:tg.x,y1:tg.y,t0:now};}}
    }
  }
  // Loading screen Military Dossier tip
  const ld=document.getElementById('loadTip')||document.querySelector('.load-tip');
  if(ld&&!ld.dataset.fui){ld.dataset.fui='1';ld.textContent=FUI.tips[(Math.random()*FUI.tips.length)|0];}
}

// Inject AAR faction briefing title, 3 Battlefield MVPs, clickable Highlights Reel & Ribbon Rack
function _fuiEnhanceAAR(){
  const box=document.getElementById('aarBox');if(!box||document.getElementById('fuiMvp'))return;
  const T=G&&G.teams&&G.teams[ME];if(!T)return;
  const st=typeof ffCurSt==='function'?ffCurSt(T):null;
  const wrap=document.createElement('div');wrap.id='fuiMvp';
  const hdr=document.createElement('div');
  hdr.style.cssText='font:700 11.5px IBM Plex Mono,monospace;letter-spacing:.08em;color:#e8c252;margin-top:10px';
  hdr.textContent=(T.F?T.F.name.toUpperCase():'COMMAND')+' AFTER-ACTION DOSSIER'+(st?' · '+st.n.toUpperCase():'');
  wrap.append(hdr);

  // Check end-screen medals
  if(G.t>0&&G.t<600)if(document.querySelector('#ends')?.textContent?.match(/victory/i))_fuiEarnMedal('blitz');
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

// Interactive Encyclopedia upgrades: Test Fire, Biome Camo swatch, Voice Preview
function _fuiEnhanceEnc(){
  const ov=typeof ENC!=='undefined'&&ENC.ov;if(!ov||document.getElementById('fuiEncTools'))return;
  const host=ov.querySelector('.einfo')||ov.querySelector('.epane')||ov;
  const row=document.createElement('div');row.id='fuiEncTools';
  const bFire=document.createElement('button');bFire.type='button';bFire.textContent='Test Fire';
  bFire.onclick=()=>{if(typeof sfxShot==='function'&&typeof cam!=='undefined'&&cam)sfxShot(cam.x,cam.y,14);if(typeof sfxUI==='function')sfxUI(620);};
  const bCamo=document.createElement('button');bCamo.type='button';bCamo.textContent='Camo: Desert';
  bCamo.onclick=()=>{
    const ord=['desert','green','snow'],lbl={desert:'Desert',green:'Woodland',snow:'Winter'};
    FUI.encCamo=ord[(ord.indexOf(FUI.encCamo)+1)%ord.length];
    bCamo.textContent='Camo: '+lbl[FUI.encCamo];
    const vp=ov.querySelector('canvas');if(vp)vp.style.filter=FUI.encCamo==='snow'?'saturate(.72) brightness(1.08)':FUI.encCamo==='green'?'hue-rotate(14deg) saturate(1.08)':'none';
  };
  const bVo=document.createElement('button');bVo.type='button';bVo.textContent='Voice Preview';
  bVo.onclick=()=>{const en=typeof ENC!=='undefined'&&ENC.sel;const f=(en&&en.fac)||(G&&G.teams&&G.teams[ME]&&G.teams[ME].fac)||'US';if(typeof voLoad==='function')voLoad(f);if(typeof voPlay==='function')voPlay(f,0);};
  row.append(bFire,bCamo,bVo);host.append(row);
}

// Install idempotent wrappers (zero getBoundingClientRect per frame)
function _fuiHook(){
  if(FUI.hooked)return;FUI.hooked=1;
  _fuiStyle();
  if(typeof updateUI==='function'){
    const _uu=updateUI;
    updateUI=function(){_uu.apply(this,arguments);try{_fuiEnsureHUD();_fuiUpdateSelectionUI();}catch(_){}};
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
  setInterval(_fuiTick,120);
}
_fuiHook();

/* ===== Unit Life, Living Bases, Combat Spectacle & Battlefield Storytelling (Top 30 Polish) =====
   Strictly view-only (zero simulation mutations, zero shader/customProgramCacheKey edits).
   Skips extra 3D meshes on phones/low budgets; re-parents pooled meshes on new battle SCN;
   marks every added mesh noRig=1 / noDecal=1 / castShadow=false. */

const ULF={
  G:null,hooked:0,
  wear:new WeakMap(),recoil:new WeakMap(),wasLanded:new Map(),lastCargo:new Map(),
  mrsiI:0,vfx:[],vaporPool:[],
  outPool:[],chutePool:[],bayPool:[],siloPool:[],hqPool:[],lampPool:[],flagPool:[],barPool:[],
  nvgPool:[],dugPool:[],shoutPool:[],paraPool:[],hqLifePool:[],minePool:[],salvPool:[],
  shouts:[],paras:[],seenDrones:new Set(),
  chutes:[],geo:{},mat:{},_dieT:0,_dieN:0,
  _facCache:{x:-9e9,y:-9e9,t:-9,f:'',b:'',k:''}
};

function _ulfSkip(){
  return (typeof GFX_PHONE!=='undefined'&&GFX_PHONE)||(typeof SET!=='undefined'&&SET&&SET.gfx==='low')||(typeof fxLv==='function'&&fxLv()>=2);
}
function _ulfGeo(k){
  if(ULF.geo[k])return ULF.geo[k];
  let g;
  if(k==='box')g=new THREE.BoxGeometry(1,1,1);
  else if(k==='sph')g=new THREE.SphereGeometry(1,8,6);
  else if(k==='cone')g=new THREE.ConeGeometry(1,1.6,8,1,true);
  else if(k==='ring')g=new THREE.RingGeometry(.72,1,20);
  else if(k==='outrig'&&typeof Bld==='function'){
    const B=Bld(),dk='#2d302b',st='#6d716a';
    for(const sx of [-1,1])for(const sz of [-1,1]){
      B.box(4.8,.8,1.2,sx*9.2,1.6,sz*9.0,st,0,sx*sz*.55,0);
      B.box(2.4,1.2,2.4,sx*11.4,.6,sz*10.8,dk);
    }
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='bar_WST'&&typeof Bld==='function'){
    const B=Bld();
    for(const sx of [-1,1]){B.box(5.8,1.5,1.8,sx*6.2,9.2,10.6,'#b8a67e');B.box(1.4,4.2,1.4,sx*9.2,11.0,9.8,'#a49470');}
    B.cyl(.08,.12,8.5,4,-8.2,20.0,6.2,'#262824');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if((k==='bar_EUR'||k==='barricade')&&typeof Bld==='function'){
    const B=Bld(),wd='#7c5b3a',sb='#a89872';
    for(const sx of [-1,1]){B.box(5.6,1.4,1.6,sx*6.2,9.2,10.6,sb);B.box(4.8,3.2,.45,sx*6.2,11.6,10.4,wd);}
    B.box(5.2,3.4,.35,0,11.6,-10.4,'#4d524e');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='bar_RES'&&typeof Bld==='function'){
    const B=Bld();
    for(const sx of [-1,1]){B.sph(2.2,sx*6.2,9.6,10.4,'#8f7e5c',1.4,.7,.8);B.box(5.4,.35,4.2,sx*6.2,14.8,8.0,'#4e5438',.25,0,0);}
    B.box(10.5,.4,5.5,0,17.2,2.0,'#5c543c',.08,0,0);
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='bar_MEC'&&typeof Bld==='function'){
    const B=Bld();
    for(const sx of [-1,1])B.box(5.8,1.5,1.6,sx*6.2,9.2,10.6,'#cfc09a');
    B.cyl(2.2,.6,.8,10,6.0,18.2,-4.0,'#d4d6d2',Math.PI/2.5,0,0);
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='hqLife_WST'&&typeof Bld==='function'){
    const B=Bld();B.box(4.2,2.4,3.0,-4,1.2,0,'#5f684e');B.box(2.6,1.6,2.2,2.5,.8,2.0,'#b8a67e');B.cyl(.12,.14,9.5,5,4.2,4.75,-2,'#2c302e');B.box(3.4,1.8,.2,5.9,8.4,-2,'#4a82c8');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='hqLife_EUR'&&typeof Bld==='function'){
    const B=Bld();B.box(4.4,2.2,3.2,-3.5,1.1,0,'#4d543e');B.cyl(1.4,1.4,2.8,8,2.2,1.4,2.2,'#434b34');B.cyl(.12,.14,9.5,5,4.0,4.75,-2,'#282a26');B.box(3.4,1.8,.2,5.7,8.4,-2,'#b8342e');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='hqLife_RES'&&typeof Bld==='function'){
    const B=Bld();B.box(4.0,2.2,2.8,-3.8,1.1,0,'#7c6c50');B.box(2.8,1.8,2.4,1.8,.9,2.2,'#5e5a44');B.cyl(.12,.14,9.5,5,4.0,4.75,-2,'#262822');B.box(3.4,1.8,.2,5.7,8.4,-2,'#1e8a42');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='hqLife_MEC'&&typeof Bld==='function'){
    const B=Bld();B.box(4.2,2.4,3.0,-3.8,1.2,0,'#c9b890');B.box(2.8,1.6,2.2,2.0,.8,2.0,'#a6956e');B.cyl(.12,.14,9.5,5,4.0,4.75,-2,'#2a2d2b');B.box(3.4,1.8,.2,5.7,8.4,-2,'#1e7a52');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='mine_stake'&&typeof Bld==='function'){
    const B=Bld();B.cyl(.22,.22,4.8,5,0,2.4,0,'#2e302c');B.cone(1.8,2.8,3,0,5.2,0,'#f2be38');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='salv_RES'&&typeof Bld==='function'){
    const B=Bld();B.box(4.2,1.6,3.4,0,.8,0,'#564c3a');B.cyl(1.4,1.4,.9,8,3.2,1.0,2.4,'#222422',Math.PI/2,0,0);B.cyl(1.4,1.4,.9,8,2.8,2.4,1.8,'#222422',Math.PI/2,0,.4);B.box(3.6,.35,2.8,-2.4,2.2,-1.6,'#6e7274',.2,.3,.35);
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='dug_WST'&&typeof Bld==='function'){
    const B=Bld();
    for(const x of [-8,-4,0,4,8])B.box(3.8,4.6,3.8,x,2.3,7.5,'#b8a67e');
    for(const sx of [-1,1])B.box(3.8,4.2,9.0,sx*9.5,2.1,2.5,'#a6956f');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='dug_EUR'&&typeof Bld==='function'){
    const B=Bld();
    for(let i=0;i<3;i++)B.cyl(.85,.85,18,7,0,1.2+i*1.4,7.4,'#5e4730',0,0,Math.PI/2);
    B.box(17,1.4,4.2,0,4.8,6.2,'#4f543e');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='dug_RES'&&typeof Bld==='function'){
    const B=Bld();
    for(const x of [-7,-2.5,2,6.5])B.sph(2.3,x,1.6,7.0,'#8c7d62',1.2,.75,.9);
    B.box(4.6,1.2,4.6,0,.6,-1.5,'#3c3a32');B.box(5.6,.5,5.6,0,1.35,-1.5,'#5e5a44');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else if(k==='dug_MEC'&&typeof Bld==='function'){
    const B=Bld();
    B.box(18,3.8,3.6,0,1.9,7.4,'#cbb994');
    for(const x of [-7.5,0,7.5])B.box(3.0,1.2,4.0,x,4.2,7.4,'#aa9a78');
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else g=new THREE.BoxGeometry(1,1,1);
  ULF.geo[k]=g;return g;
}
function _ulfMat(col,op,add){
  const o0=op==null?1:op,qo=Math.max(0,Math.min(1,Math.round(o0*20)/20));
  const k=col+'_'+qo+'_'+(add?1:0);
  if(ULF.mat[k])return ULF.mat[k];
  const m=new THREE.MeshBasicMaterial({color:col,transparent:qo<1||!!add,opacity:qo,depthWrite:!add&&qo>=1,side:add||qo<1?THREE.DoubleSide:THREE.FrontSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
  ULF.mat[k]=m;return m;
}
function _ulfTag(m){m.userData.noRig=1;m.userData.noDecal=1;m.userData.noDepth=true;m.castShadow=false;m.receiveShadow=false;return m;}
function _ulfAddOrShow(pool,idx,makeFn){
  let p=pool[idx];
  if(!p){p=makeFn();_ulfTag(p.m);SCN.add(p.m);pool.push(p);}
  else if(p.m.parent!==SCN)SCN.add(p.m);
  p.m.visible=true;return p;
}
function _ulfHideRest(pool,from){for(let i=from;i<pool.length;i++)if(pool[i]&&pool[i].m)pool[i].m.visible=false;}

function _ulfReset(){
  if(ULF.G===G)return;ULF.G=G;
  ULF.vfx.length=0;ULF.chutes.length=0;ULF.shouts.length=0;ULF.paras.length=0;
  ULF.wasLanded.clear();ULF.lastCargo.clear();ULF.seenDrones.clear();
  for(const p of [ULF.outPool,ULF.chutePool,ULF.bayPool,ULF.siloPool,ULF.hqPool,ULF.lampPool,ULF.flagPool,ULF.barPool,ULF.vaporPool,ULF.nvgPool,ULF.dugPool,ULF.shoutPool,ULF.paraPool,ULF.hqLifePool,ULF.minePool,ULF.salvPool])_ulfHideRest(p,0);
}

// Fast cached lookup of nearest unit/building around muzzle or projectile origin
function _ulfWho(x,y){
  const C=ULF._facCache,tNow=(G&&G.t)||0;
  if(C.t===tNow&&Math.abs(C.x-x)<12&&Math.abs(C.y-y)<12)return C;
  let fac='',bloc='',kind='',ent=null;
  if(G&&G.ents&&G.teams){
    let bd=85*85;
    for(let i=0;i<G.ents.length;i++){
      const e=G.ents[i];if(e.dead||e.team<0)continue;
      const dx=e.x-x,dy=e.y-y,d=dx*dx+dy*dy;
      if(d<bd){bd=d;ent=e;kind=e.kind||'';const T=G.teams[e.team];if(T)fac=T.fac||'';}
    }
    if(fac&&typeof FFL_BLOC!=='undefined')bloc=FFL_BLOC[fac]||'';
  }
  C.x=x;C.y=y;C.t=tNow;C.f=fac;C.b=bloc;C.k=kind;C.e=ent;
  return C;
}

// Garrison flag mesh cached per team color (single merged Bld)
const _ULF_FLAGG=new Map();
function _ulfFlagGeo(col){
  let g=_ULF_FLAGG.get(col);if(g)return g;
  if(typeof Bld!=='function')return _ulfGeo('box');
  const B=Bld();
  B.cyl(.18,.18,6.5,5,0,0,0,'#2b2d2a',0,0,-.55);
  B.box(.24,2.0,3.6,1.8,1.5,0,col,0,0,0);
  g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  _ULF_FLAGG.set(col,g);return g;
}

// Hook FXH methods idempotently
function _ulfHookFX(){
  if(ULF.hooked||typeof FXH==='undefined')return;ULF.hooked=1;
  const _muz=FXH.muz,_pj=FXH.pj,_tr=FXH.tr,_wp=FXH.wp,_die=FXH.die,_sh=FXH.shout,_pl=FXH.plane,_pg=FXH.ping;

  // #49 Barrel recoil slide on heavy shots
  if(_muz)FXH.muz=function(x,y,h,a,s){
    _muz.apply(this,arguments);
    if(_ulfSkip()||!G||G.headless||s<11)return;
    const w=_ulfWho(x,y);
    if(w.e&&!w.e.isB&&typeof OBJ!=='undefined'){
      const o=OBJ.get(w.e.id);
      if(o)ULF.recoil.set(o,{t:0,d:.34,amp:s>=14?2.6:1.7});
    }
  };

  // #133 Sniper vapor trail (pooled translucent white line)
  if(_tr)FXH.tr=function(x1,y1,h1,x2,y2,h2,flak){
    _tr.apply(this,arguments);
    if(_ulfSkip()||!G||G.headless||flak||!inView(x1,y1,.35))return;
    const cal=typeof trCaliber==='function'?trCaliber(x1,y1,flak):'';
    if(cal==='sniper'){
      const idx=ULF.vaporPool.findIndex(v=>!v.m.visible);
      let vp=idx>=0?ULF.vaporPool[idx]:null;
      if(!vp&&ULF.vaporPool.length<4){
        const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
        const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xf4f8ff,transparent:true,opacity:.68,depthWrite:false}));
        _ulfTag(m);SCN.add(m);vp={m,t:0,d:.48};ULF.vaporPool.push(vp);
      }
      if(vp){
        if(vp.m.parent!==SCN)SCN.add(vp.m);
        const pa=vp.m.geometry.attributes.position.array;
        pa[0]=x1;pa[1]=h1;pa[2]=y1;pa[3]=x2;pa[4]=h2;pa[5]=y2;
        vp.m.geometry.attributes.position.needsUpdate=true;
        vp.m.material.opacity=.68;vp.m.visible=true;vp.t=0;
      }
    }
  };

  // #126 Distinct arcs, #130 MRSI heights, #128 cluster split, #146 ATGM weave, #77 warship VLS, faction AD/ballistic/rocket plumes
  if(_pj)FXH.pj=function(x,y,h,tx,ty,th,spd,wpn,rocket){
    _pj.apply(this,arguments);
    if(_ulfSkip()||!G||G.headless||!inView(x,y,.35)||ULF.vfx.length>=28)return;
    const w=_ulfWho(x,y),f=w.f,b=w.b,dist=Math.max(1,Math.hypot(tx-x,ty-y)),dur=Math.max(.25,Math.min(3.5,dist/Math.max(80,spd||280)));
    const gh=groundH(x,y)+4;
    if(w.k==='ship'&&(rocket||wpn==='at'||wpn==='missile')){
      for(let i=0;i<7;i++)part({x:x+rnd(-3,3),y:y+rnd(-3,3),h:gh+i*7,vx:rnd(-6,6),vy:rnd(-6,6),vh:rnd(68,125),f:.35,c:i<3?[3.2,2.4,1.1]:[.92,.95,.98],add:i<3,s:i<3?rnd(3,5):rnd(5,9),g:6,d:i<3?.22:rnd(.9,1.5),a:.82,prio:0});
    }
    if((f==='RU'||f==='KP')&&(w.k==='sam'||w.k==='aa'||rocket)){
      part({x,y,h:gh+6,vh:rnd(52,88),f:.35,c:[.82,.80,.74],s:rnd(6,10),g:9,d:.75,a:.52,prio:0});
      part({x,y,h:gh+16,vh:rnd(22,42),add:true,c:[3.2,1.6,.45],s:rnd(4.5,7),d:.16,a:.86,prio:0});
    }
    if((f==='IR'||f==='KP')&&(w.k==='arty'||w.k==='bmt'||rocket)){
      for(let i=0;i<4;i++)part({x:x+rnd(-4,4),y:y+rnd(-4,4),h:gh+i*4,vx:rnd(-10,10),vy:rnd(-10,10),vh:rnd(8,22),c:[.96,.92,.82],s:rnd(7,12),g:9,d:rnd(1.1,1.8),a:.5,prio:0});
    }
    let mode='';
    if(f==='IL'&&(w.k==='idome'||w.k==='sam'||w.k==='aa'))mode='idome';
    else if(f==='US'&&(w.k==='sam'||w.k==='aa'))mode='patriot';
    else if(f==='RU'&&(w.k==='sam'||w.k==='aa'))mode='rusam';
    else if(wpn==='at'&&!rocket&&w.k!=='arty')mode='weave';
    else if((f==='KR'||f==='JP')&&w.k==='arty')mode='mrsi';
    else if((f==='CN'||f==='FR'||f==='DE')&&w.k==='arty'&&wpn==='at')mode='cluster';
    else if((f==='IR'||f==='KP')&&(rocket||w.k==='arty'||w.k==='bmt'))mode='cream';
    else if(b==='RES'&&(rocket||w.k==='arty'||w.k==='aa'))mode='res';
    else if(f==='US'&&w.k==='arty')mode='gps';
    if(mode){
      const loft=mode==='mrsi'?[0.08,0.26,0.44][ULF.mrsiI++%3]:mode==='idome'?0.38:mode==='cluster'?0.34:mode==='res'?0.28:mode==='cream'?0.24:mode==='patriot'?0.04:0.12;
      ULF.vfx.push({mode,x,y,h,tx,ty,th,t:0,d:dur,loft,split:0,ph:rnd(0,6.28),acc:0});
    }
  };

  // #129 Thermobaric overpressure inward flash for RU/IN
  if(_wp)FXH.wp=function(x,y,r,d){
    _wp.apply(this,arguments);
    if(_ulfSkip()||!G||G.headless||!inView(x,y,.35))return;
    const g0=groundH(x,y)+4,rr=r||105;
    for(let i=0;i<10;i++){
      const a=i/10*6.283,ox=x+Math.cos(a)*rr*.72,oy=y+Math.sin(a)*rr*.72;
      part({x:ox,y:oy,h:g0,vx:-Math.cos(a)*140,vy:-Math.sin(a)*140,vh:12,c:[.24,.22,.2],s:rnd(11,17),g:4,d:.24,a:.72,prio:0});
    }
    if(typeof fxLater==='function'){
      fxLater(()=>{
        if(!G||G.headless||!inView(x,y,.35))return;
        for(let i=0;i<14;i++){const a=i/14*6.283;part({x,y,h:g0+4,vx:Math.cos(a)*165,vy:Math.sin(a)*165,vh:rnd(12,32),add:true,c:[3.4,1.5,.38],s:rnd(8,14),g:6,d:.45,a:.9,prio:0});}
      },230);
    }
  };

  // Brief 3D radio-shout pulse synced to bfShoutPlay
  if(_sh)FXH.shout=function(ty,x,y,team){
    _sh.apply(this,arguments);
    if(_ulfSkip()||!G||G.headless||!inView(x,y,.28)||ULF.shouts.length>=6)return;
    const fac=(G.teams&&G.teams[team]&&G.teams[team].fac)||'';
    const b=(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[fac])||'WST';
    const col=b==='RES'?0xf5be3e:b==='EUR'?0x72f548:b==='MEC'?0x38e8d8:0x6cb6ff;
    let si=-1;for(let k=0;k<6;k++)if(!ULF.shouts.some(v=>v.pi===k)){si=k;break;}
    if(si>=0){
      _ulfAddOrShow(ULF.shoutPool,si,()=>({m:new THREE.Mesh(_ulfGeo('ring'),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}))}));
      ULF.shouts.push({pi:si,x,y,h:groundH(x,y)+14,col,t:0,d:.55});
    }
  };

  // Faction-colored paratroop canopies on transport plane drops
  if(_pl)FXH.plane=function(sx,sy,tx,ty,team){
    _pl.apply(this,arguments);
    if(_ulfSkip()||!G||G.headless||typeof fxLater!=='function')return;
    const gRef=G,fac=(G.teams&&G.teams[team]&&G.teams[team].fac)||'';
    const b=(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[fac])||'WST';
    const col=b==='RES'?0x4d4f3d:b==='EUR'?0x7c3e32:b==='MEC'?0xbfa97a:0x5a6e48;
    fxLater(()=>{
      if(!G||G!==gRef||G.headless||!inView(tx,ty,.35))return;
      for(let k=0;k<4&&ULF.paras.length<10;k++){
        let pi=-1;for(let j=0;j<10;j++)if(!ULF.paras.some(v=>v.pi===j)){pi=j;break;}
        if(pi<0)break;
        _ulfAddOrShow(ULF.paraPool,pi,()=>({m:new THREE.Mesh(_ulfGeo('cone'),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,depthWrite:false,side:THREE.DoubleSide}))}));
        ULF.paras.push({pi,x:tx+rnd(-38,38),y:ty+rnd(-38,38),h:groundH(tx,ty)+rnd(78,108),col,ph:rnd(0,6.28),t:0,d:2.6});
      }
    },2050);
  };

  // Off-map reinforcement entry theatrics
  if(_pg)FXH.ping=function(x,y,r,mk){
    _pg.apply(this,arguments);
    if(_ulfSkip()||!G||G.headless||!inView(x,y,.35))return;
    const mw=typeof MAPW!=='undefined'?MAPW:2400,mh=typeof MAPH!=='undefined'?MAPH:1800;
    if(x<140||x>mw-140||y<140||y>mh-140){
      const w=_ulfWho(x,y),g0=groundH(x,y)+3,b=w.b||'WST';
      const dc=b==='RES'?[.62,.52,.38]:b==='MEC'?[.86,.76,.56]:[.72,.66,.54];
      for(let i=0;i<8;i++)part({x:x+rnd(-26,26),y:y+rnd(-26,26),h:g0,vx:rnd(-18,18),vy:rnd(-18,18),vh:rnd(b==='RES'?26:10,b==='RES'?52:24),c:dc,s:rnd(9,16),g:10,d:rnd(1.0,1.7),a:.58,prio:0});
    }
  };

  // #137 Ammo-matched explosion palettes + autoloader cook-offs vs blowout panels vs technical sandbag/fuel blasts
  if(_die)FXH.die=function(id,x,y,ki,isB,team){
    const dn=performance.now();if(dn-ULF._dieT>60){ULF._dieT=dn;ULF._dieN=0;}
    if(!_ulfSkip()&&G&&!G.headless&&++ULF._dieN<=8&&inView(x,y,.35)&&typeof KINDS!=='undefined'){
      const kind=KINDS[ki],g0=groundH(x,y)+5,fac=(G.teams&&G.teams[team]&&G.teams[team].fac)||'';
      if(kind==='tank'||kind==='apc'){
        if(fac==='RU'||fac==='KP'||fac==='IR'){
          for(let i=0;i<14;i++)part({x:x+rnd(-4,4),y:y+rnd(-4,4),h:g0+6,vx:rnd(-24,24),vy:rnd(-24,24),vh:rnd(85,175),f:.5,grav:1,add:true,c:[3.5,2.2,.55],s:rnd(2.2,4.0),d:rnd(.65,1.25),a:.96,prio:0});
          if(fac==='RU'||fac==='KP')for(let i=0;i<5;i++)part({x:x+rnd(-6,6),y:y+rnd(-6,6),h:g0+4,vh:rnd(14,32),c:[.1,.09,.08],s:rnd(10,16),g:10,d:rnd(1.2,1.9),a:.78,prio:0});
        }else if(fac==='US'||fac==='DE'||fac==='IL'||fac==='GB'||fac==='TR'||fac==='KR'||fac==='JP'){
          for(let i=0;i<7;i++)part({x:x+rnd(-2,2),y:y+rnd(-2,2),h:g0+8+i*3,vx:rnd(-6,6),vy:rnd(-6,6),vh:rnd(75,130),add:i<4,c:i<4?[3.4,2.8,1.9]:[.85,.84,.82],s:rnd(4.5,8.0),g:6,d:rnd(.35,.8),a:.88,prio:0});
        }
      }else if(kind==='jeep'||kind==='raidlead'){
        for(let i=0;i<9;i++)part({x:x+rnd(-5,5),y:y+rnd(-5,5),h:g0+3,vx:rnd(-32,32),vy:rnd(-32,32),vh:rnd(28,74),add:i<5,c:i<5?[3.3,1.25,.28]:[.14,.12,.10],s:rnd(7,12),g:10,d:rnd(.75,1.4),a:.88,prio:0});
        if(fac==='DW'||fac==='OB'||fac==='RS')for(let i=0;i<4;i++)part({x:x+rnd(-6,6),y:y+rnd(-6,6),h:g0+4,vx:rnd(-24,24),vy:rnd(-24,24),vh:rnd(16,38),c:[.76,.66,.46],s:rnd(6,10),g:9,d:rnd(.8,1.3),a:.58,prio:0});
      }
      if(kind==='harv'||kind==='depot'){
        for(let i=0;i<10;i++)part({x:x+rnd(-8,8),y:y+rnd(-8,8),h:g0+rnd(2,10),vx:rnd(-28,28),vy:rnd(-28,28),vh:rnd(22,68),add:i<5,c:i<5?[3.1,1.15,.22]:[.12,.1,.09],s:rnd(9,16),g:12,d:rnd(.9,1.7),a:.88,prio:0});
      }else if(kind==='gen'||kind==='uplink'||kind==='ew'||kind==='cbr'||kind==='sam'){
        for(let i=0;i<10;i++)part({x:x+rnd(-6,6),y:y+rnd(-6,6),h:g0+rnd(4,14),vx:rnd(-52,52),vy:rnd(-52,52),vh:rnd(24,72),add:true,c:[.65,1.8,3.4],s:rnd(2.6,5.2),d:rnd(.28,.62),a:.92,prio:0});
      }else if(kind==='factory'||kind==='arty'||kind==='bmt'){
        for(let i=0;i<12;i++)part({x:x+rnd(-7,7),y:y+rnd(-7,7),h:g0+rnd(3,9),vx:rnd(-68,68),vy:rnd(-68,68),vh:rnd(55,145),f:.62,grav:1,add:true,c:[3.4,3.1,2.2],s:rnd(1.8,3.4),d:rnd(.35,.78),a:.95,prio:0});
      }
    }
    _die.apply(this,arguments);
  };
}

function _ulfTick(dt){
  if(!G||!SCN||typeof R3==='undefined'||G.headless)return;
  _ulfReset();_ulfHookFX();
  const skip=_ulfSkip();
  dt=Math.min(.1,Math.max(0,dt||.016));
  const now=performance.now()*0.001;

  // Fade sniper vapor lines
  for(let i=0;i<ULF.vaporPool.length;i++){
    const v=ULF.vaporPool[i];if(!v.m.visible)continue;
    v.t+=dt;if(v.t>=v.d)v.m.visible=false;
    else v.m.material.opacity=.68*(1-v.t/v.d);
  }

  // Update trajectory VFX (#126/#128/#130/#146)
  for(let i=ULF.vfx.length-1;i>=0;i--){
    const v=ULF.vfx[i];v.t+=dt;const u=Math.min(1,v.t/v.d);
    const lx=v.x+(v.tx-v.x)*u,ly=v.y+(v.ty-v.y)*u;
    const arc=4*u*(1-u)*v.loft*Math.max(90,Math.hypot(v.tx-v.x,v.ty-v.y));
    let lh=v.h+(v.th-v.h)*u+arc,wx=lx,wy=ly;
    if(v.mode==='weave'){
      const px=-(v.ty-v.y)/Math.max(1,Math.hypot(v.tx-v.x,v.ty-v.y)),py=(v.tx-v.x)/Math.max(1,Math.hypot(v.tx-v.x,v.ty-v.y));
      const sw=Math.sin(v.t*20+v.ph)*5.5;wx+=px*sw;wy+=py*sw;
    }
    v.acc+=dt;
    if(v.acc>=.055&&inView(wx,wy,.3)){
      v.acc=0;
      const col=v.mode==='idome'?[.95,.97,1.0]:v.mode==='patriot'?[1.2,2.4,3.4]:v.mode==='rusam'?[.55,.52,.44]:v.mode==='cream'?[.96,.92,.82]:v.mode==='weave'?[3.2,2.1,.7]:v.mode==='res'?[3.1,2.2,.85]:v.mode==='gps'?[1.0,2.1,3.3]:[.9,.92,.95];
      const add=v.mode==='weave'||v.mode==='gps'||v.mode==='patriot';
      part({x:wx,y:wy,h:lh,add,c:col,s:v.mode==='cream'?5.2:v.mode==='idome'?3.8:v.mode==='res'?3.8:v.mode==='rusam'?4.2:2.6,d:v.mode==='cream'?.85:v.mode==='idome'?.95:v.mode==='rusam'?.65:.28,a:v.mode==='cream'?.55:v.mode==='idome'?.62:.78,prio:0});
      if(v.mode==='res'&&Math.random()<.4)part({x:wx,y:wy,h:lh,add:true,c:[3.4,1.6,.4],s:2.2,d:.14,a:.9,prio:0});
    }
    // Iron Dome turquoise airburst flash near intercept apex
    if(v.mode==='idome'&&!v.split&&u>=.92){
      v.split=1;
      part({x:wx,y:wy,h:lh,add:true,c:[1.2,3.1,3.4],s:10,d:.22,a:.94,prio:0});
    }
    // #128 Smart cluster split flash at 75% flight
    if(v.mode==='cluster'&&!v.split&&u>=.75){
      v.split=1;
      part({x:wx,y:wy,h:lh,add:true,c:[3.4,2.9,1.8],s:9,d:.18,a:.95,prio:0});
      for(const k of [-1,1])part({x:wx+k*14,y:wy+rnd(-10,10),h:lh-4,vx:k*8,vy:rnd(-6,6),vh:-110,add:true,c:[3.2,1.6,.5],s:3.2,d:.45,a:.92,prio:0});
    }
    if(u>=1)ULF.vfx.splice(i,1);
  }

  // Update jet drag chutes (#63)
  for(let i=ULF.chutes.length-1;i>=0;i--){
    const c=ULF.chutes[i];c.t+=dt;const p=ULF.chutePool[c.pi];
    if(c.t>=c.d){if(p&&p.m)p.m.visible=false;ULF.chutes.splice(i,1);continue;}
    if(p&&p.m){
      const k=1-c.t/c.d;
      p.m.visible=true;p.m.position.set(c.x-Math.cos(c.rot)*(10+c.t*6),c.h+4,c.y+Math.sin(c.rot)*(10+c.t*6));
      p.m.rotation.set(0,c.rot,Math.PI/2);p.m.scale.set(4.5*k+1.2,5.5*k+1.2,4.5*k+1.2);
    }
  }

  // Update radio shout 3D pulses
  for(let i=ULF.shouts.length-1;i>=0;i--){
    const s=ULF.shouts[i];s.t+=dt;const p=ULF.shoutPool[s.pi];
    if(s.t>=s.d){if(p&&p.m)p.m.visible=false;ULF.shouts.splice(i,1);continue;}
    if(p&&p.m){
      const u=s.t/s.d;
      p.m.visible=true;p.m.material.color.setHex(s.col);p.m.material.opacity=.85*(1-u);
      p.m.rotation.x=-Math.PI/2;p.m.position.set(s.x,s.h+u*10,s.y);p.m.scale.setScalar(5+u*16);
    }
  }

  // Update descending faction paratroop canopies
  for(let i=ULF.paras.length-1;i>=0;i--){
    const c=ULF.paras[i];c.t+=dt;const p=ULF.paraPool[c.pi];
    if(c.t>=c.d){if(p&&p.m)p.m.visible=false;ULF.paras.splice(i,1);continue;}
    if(p&&p.m){
      const u=c.t/c.d,sw=Math.sin(c.t*2.8+c.ph);
      p.m.visible=true;p.m.material.color.setHex(c.col);p.m.material.opacity=.9*(u>.82?(1-u)/.18:1);
      p.m.position.set(c.x+sw*5,c.h*(1-u)+groundH(c.x,c.y)*u+6,c.y+Math.cos(c.t*1.9+c.ph)*3);
      p.m.rotation.set(0,0,sw*.22);p.m.scale.set(6.5,5.0,6.5);
    }
  }

  if(skip||!G.ents||typeof OBJ==='undefined'){
    for(const p of [ULF.outPool,ULF.bayPool,ULF.siloPool,ULF.hqPool,ULF.lampPool,ULF.flagPool,ULF.barPool,ULF.nvgPool,ULF.dugPool,ULF.hqLifePool,ULF.minePool,ULF.salvPool])_ulfHideRest(p,0);
    return;
  }

  const isNight=typeof todLvl==='function'&&todLvl()>=1;
  const pwLow=!!(G.battle&&typeof pwView==='function'&&pwView().low);
  const wk=(G.wx&&G.wx.k)||'clear',theme=(G.map&&G.map.theme)||'desert';
  const isSnow=theme==='snow'||wk==='snow'||wk==='blizzard';
  const isWet=wk==='rain'||wk==='storm';
  const nearCam=typeof cam!=='undefined'&&cam?cam.dist<460:true;

  let oi=0,bi=0,si=0,hi=0,li=0,fi=0,bri=0,ni=0,di=0,hli=0,svi=0,mi=0;
  const ents=G.ents;
  for(let i=0;i<ents.length;i++){
    const e=ents[i];if(e.dead||e.inTun||!e.vis)continue;
    const o=OBJ.get(e.id);if(!o||!o.visible)continue;
    const T=G.teams&&G.teams[e.team];if(!T)continue;
    const fac=T.fac||'',bloc=(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[fac])||'WST';

    // #49 Apply active barrel recoil slide
    const rec=ULF.recoil.get(o);
    if(rec){
      rec.t+=dt;const u=rec.t/rec.d,P=o.userData.parts||{};
      const target=P.barrel||P.gun;
      if(u>=1){if(target&&rec.z0!=null)target.position.z=rec.z0;ULF.recoil.delete(o);}
      else if(target){if(rec.z0==null)rec.z0=target.position.z;target.position.z=rec.z0-Math.sin((1-u)*Math.PI*.5)*rec.amp*(1-u);}
    }

    if(e.isB){
      if((e.kind==='factory'||e.kind==='barracks'||e.kind==='shipyard')&&e.q&&e.q.length&&bi<8&&inView(e.x,e.y,.2)){
        const isResB=fac==='OB'||fac==='RS'||fac==='DW'||fac==='RV';
        const isArc=bloc==='WST'||fac==='CN'||fac==='JP'||fac==='KR'||fac==='SA'||fac==='AE';
        const bp=_ulfAddOrShow(ULF.bayPool,bi++,()=>({m:new THREE.Mesh(_ulfGeo('sph'),_ulfMat(0xffa438,.48,true))}));
        bp.m.material=_ulfMat(isArc?0xa8d8ff:isResB?0xff8c30:0xffbe54,.46,true);
        bp.m.position.set(e.x,o.position.y+9,e.y+(e.size||36)*.34);
        bp.m.scale.setScalar(5.5+Math.sin(now*8+e.id)*.8);
        if(Math.random()<dt*2.6)part({x:e.x+rnd(-5,5),y:e.y+(e.size||36)*.34,h:o.position.y+7,vx:rnd(-18,18),vy:rnd(4,24),vh:rnd(12,32),add:true,c:isArc?[1.6,2.6,3.6]:isResB?[3.4,1.35,.32]:[3.2,1.95,.55],s:1.4,d:.24,a:.9,prio:0});
      }
      if(e.kind==='uplink'&&T.sup&&T.charge>=T.sup.charge*.8&&si<4&&inView(e.x,e.y,.25)){
        const open=Math.min(1,(T.charge/T.sup.charge-.8)/.2);
        const sp=_ulfAddOrShow(ULF.siloPool,si++,()=>{
          const g=new THREE.Group();
          const l=new THREE.Mesh(_ulfGeo('box'),_ulfMat(0x4a4e48,1,false));l.scale.set(9,1.2,12);
          const r=new THREE.Mesh(_ulfGeo('box'),_ulfMat(0x4a4e48,1,false));r.scale.set(9,1.2,12);
          const b=new THREE.Mesh(_ulfGeo('sph'),_ulfMat(0xff9c24,.9,true));b.scale.setScalar(2.6);b.position.y=4;
          g.add(l,r,b);return {m:g,l,r,b};
        });
        sp.m.position.set(e.x,o.position.y+18,e.y);
        sp.l.position.x=-4.6-open*4.4;sp.r.position.x=4.6+open*4.4;
        sp.b.visible=Math.sin(now*10+e.id)>-.1;
      }
      if(e.kind==='hq'&&hi<4&&inView(e.x,e.y,.25)){
        const st=typeof ffCurSt==='function'?ffCurSt(T):null,sk=st?st.k:'';
        const isDef=/wall|aegis|mask|city|street|garrison|prep|ridge|laby|alert|kweb/.test(sk);
        const isEco=/ind|boom|resv|trade/.test(sk);
        const surge=(T.momT||0)>G.t;
        const col=surge?(bloc==='EUR'?0x72f548:bloc==='RES'?0xf5be3e:bloc==='MEC'?0x3ce8d8:0x52c4ff):(isDef?0x38d8ff:isEco?0x48e68a:0xffa030);
        const hp=_ulfAddOrShow(ULF.hqPool,hi++,()=>({m:new THREE.Mesh(_ulfGeo('ring'),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.65,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}))}));
        hp.m.material.color.setHex(col);
        hp.m.material.opacity=(surge?.72:.55)+.2*Math.sin(now*(surge?7:3.2)+e.id);
        hp.m.rotation.x=-Math.PI/2;hp.m.position.set(e.x,o.position.y+28,e.y);hp.m.scale.setScalar(surge?14+Math.sin(now*6)*1.6:11);
        if(surge&&Math.random()<dt*4.5)part({x:e.x+rnd(-14,14),y:e.y+rnd(-14,14),h:o.position.y+24,vh:rnd(28,58),add:true,c:bloc==='EUR'?[1.4,3.2,1.2]:bloc==='RES'?[3.4,2.5,.8]:bloc==='MEC'?[1.0,3.2,2.8]:[1.1,2.3,3.5],s:rnd(2.6,4.2),d:.75,a:.85,prio:0});
      }
      // Ambient HQ / Depot courtyard micro-life (single merged Bld() per bloc)
      if((e.kind==='hq'||e.kind==='depot')&&e.built>=1&&hli<6&&inView(e.x,e.y,.25)){
        const hg=_ulfGeo('hqLife_'+bloc);
        const hl=_ulfAddOrShow(ULF.hqLifePool,hli++,()=>({m:mesh(hg),bk:bloc}));
        if(hl.bk!==bloc){hl.m.geometry=hg;hl.bk=bloc;}
        const off=(e.size||36)*.54;
        hl.m.position.set(e.x-off,groundH(e.x-off,e.y+off*.6),e.y+off*.6);
        hl.m.rotation.y=Math.sin(now*1.4+e.id)*.04;
      }
      // Resistance War Factory / Depot scrap & salvage racks
      if((e.kind==='factory'||e.kind==='depot')&&e.built>=1&&bloc==='RES'&&svi<6&&inView(e.x,e.y,.25)){
        const sg=_ulfGeo('salv_RES');
        const sv=_ulfAddOrShow(ULF.salvPool,svi++,()=>({m:mesh(sg)}));
        const off=(e.size||36)*.52;
        sv.m.position.set(e.x+off,groundH(e.x+off,e.y+off*.5),e.y+off*.5);
      }
      if(isNight&&li<10&&(e.kind==='hq'||e.kind==='factory'||e.kind==='barracks'||e.kind==='depot')&&inView(e.x,e.y,.2)){
        const isIL=fac==='IL',isResL=fac==='OB'||fac==='RS'||fac==='DW'||fac==='RV';
        const isLed=fac==='US'||fac==='CN'||fac==='SA'||fac==='AE'||fac==='JP'||fac==='KR'||fac==='GB'||fac==='FR'||fac==='DE';
        const lHex=isIL?0xffffff:isLed?0xdceeff:isResL?0xff8c42:0xffbe68;
        const brown=pwLow&&e.team===ME;
        const flick=brown?(Math.sin(now*19+e.id*3.1)>0.15?.25:.9):(isResL?.58:.86);
        const lp=_ulfAddOrShow(ULF.lampPool,li++,()=>({m:new THREE.Mesh(_ulfGeo('sph'),_ulfMat(lHex,.42,true))}));
        lp.m.material=_ulfMat(lHex,(isIL?.50:.38)*flick,true);
        lp.m.position.set(e.x+(e.size||36)*.42,o.position.y+12,e.y+(e.size||36)*.42);
        lp.m.scale.setScalar(isIL?5.8:isResL?3.8:4.8);
      }
      // Occupied garrison flag + all-4-bloc occupier barricades/tarps/antennas
      if(e.kind==='garrison'&&e.team>=0&&fi<8&&inView(e.x,e.y,.25)){
        const occ=e.civ&&e.civ.occ&&e.civ.occ.length;
        if(occ||e.occN>0){
          const col=T.color||'#e8c252';
          const fp=_ulfAddOrShow(ULF.flagPool,fi++,()=>({m:mesh(_ulfFlagGeo(col)),col}));
          if(fp.col!==col){fp.m.geometry=_ulfFlagGeo(col);fp.col=col;}
          fp.m.position.set(e.x+9,o.position.y+16,e.y+10);
          if(bri<8){
            const bg=_ulfGeo('bar_'+bloc);
            const bp=_ulfAddOrShow(ULF.barPool,bri++,()=>({m:mesh(bg),bk:bloc}));
            if(bp.bk!==bloc){bp.m.geometry=bg;bp.bk=bloc;}
            bp.m.position.set(e.x,o.position.y,e.y);
          }
        }
      }
    }else if(e.s){
      const prev=ULF.wear.get(o)||{x:e.x,y:e.y,w:0,t:0};
      const moveD=Math.hypot(e.x-prev.x,e.y-prev.y);
      const spd=moveD/Math.max(.016,dt);
      if(e.s.dom==='ground'&&e.s.cls!=='inf'){
        prev.w=Math.min(1,prev.w+moveD*0.0007*(isWet?-0.35:1));
        prev.w=Math.max(0,prev.w);prev.t+=dt;
        if(spd>10&&prev.t>.28&&inView(e.x,e.y,.15)){
          prev.t=0;
          const fwd=o.rotation.y||0,rx=e.x-Math.cos(fwd)*((e.s.r||12)*.85),ry=e.y+Math.sin(fwd)*((e.s.r||12)*.85);
          if(fac==='US'&&e.s.cls==='tank')part({x:rx,y:ry,h:o.position.y+6,vh:rnd(8,14),c:[.95,.93,.88],s:rnd(3.2,5.0),g:5,d:.38,a:.18,prio:0});
          else if(fac==='RU'||fac==='KP')part({x:rx,y:ry,h:o.position.y+6,vh:rnd(9,16),c:[.22,.21,.2],s:rnd(4.5,7.2),g:7,d:.65,a:.42,prio:0});
          else part({x:rx,y:ry,h:o.position.y+5.5,vh:rnd(7,13),c:[.58,.58,.56],s:rnd(3.2,5.2),g:6,d:.48,a:.26,prio:0});
          if(prev.w>.15){
            const tc=isSnow?[.92,.95,.99]:theme==='green'?[.46,.4,.3]:[.8,.7,.52];
            part({x:rx+rnd(-4,4),y:ry+rnd(-4,4),h:groundH(e.x,e.y)+2,vh:rnd(4,10),c:tc,s:rnd(4,6.5)*prev.w+2,g:6,d:.52,a:.22+.24*prev.w,prio:0});
          }
        }
        if((e.kind==='arty'||e.kind==='bmt')&&spd<2.5&&oi<6&&inView(e.x,e.y,.2)){
          const op=_ulfAddOrShow(ULF.outPool,oi++,()=>({m:mesh(_ulfGeo('outrig'))}));
          op.m.position.set(e.x,groundH(e.x,e.y)+.5,e.y);op.m.rotation.y=o.rotation.y||0;
        }
      }
      prev.x=e.x;prev.y=e.y;ULF.wear.set(o,prev);

      if(isNight&&nearCam&&ni<16&&e.s.cls==='inf'&&inView(e.x,e.y,.15)){
        const nvg=fac==='US'||fac==='IL'||fac==='GB'||fac==='DE'||fac==='FR'||fac==='KR'||fac==='JP';
        const col=nvg?0x4aff78:0xffcf7a;
        const np=_ulfAddOrShow(ULF.nvgPool,ni++,()=>({m:new THREE.Mesh(_ulfGeo('sph'),_ulfMat(col,.65,true))}));
        np.m.material=_ulfMat(col,nvg?.58:.42,true);
        np.m.scale.setScalar(nvg?.75:.95);
        np.m.position.set(e.x,o.position.y+9.5,e.y);
      }

      if(isSnow&&nearCam&&e.s.cls==='inf'&&spd<6&&Math.random()<dt*.32&&inView(e.x,e.y,.12)){
        part({x:e.x,y:e.y,h:o.position.y+8.5,vx:rnd(-2,2),vy:rnd(-2,2),vh:rnd(4,7),c:[.95,.98,1],s:rnd(1.8,2.8),g:2.2,d:.65,a:.45,prio:0});
      }

      if(e.s.cls==='drone'&&!e.landed&&!ULF.seenDrones.has(e.id)){
        ULF.seenDrones.add(e.id);
        if(inView(e.x,e.y,.25)){
          const jato=fac==='IR'||fac==='RS'||fac==='DW'||fac==='RU'||fac==='CN'||fac==='KP';
          for(let k=0;k<3;k++)part({x:e.x+rnd(-3,3),y:e.y+rnd(-3,3),h:o.position.y,vh:rnd(4,12),add:jato&&k===0,c:jato?(k===0?[3.4,2.2,.8]:[.95,.92,.84]):[.85,.88,.92],s:jato?rnd(4,7):rnd(2.8,4.5),g:6,d:jato?.75:.4,a:jato?.68:.35,prio:0});
        }
      }

      if(e.kind==='jet'){
        const was=ULF.wasLanded.get(e.id);
        if(was===false&&e.landed&&inView(e.x,e.y,.25)){
          const fwd=o.rotation.y||0;
          for(const s of [-1,1])part({x:e.x-Math.sin(fwd)*s*4,y:e.y-Math.cos(fwd)*s*4,h:o.position.y+2,vx:rnd(-10,10),vy:rnd(-10,10),vh:rnd(4,9),c:[.92,.92,.94],s:rnd(4,7),g:6,d:.75,a:.55,prio:0});
          if((fac==='RU'||fac==='CN'||fac==='IN'||fac==='IR'||fac==='KP'||fac==='PK')&&ULF.chutes.length<4){
            let ci=-1;for(let k=0;k<4;k++)if(!ULF.chutes.some(x=>x.pi===k)){ci=k;break;}
            if(ci>=0){
              const chCol=fac==='RU'||fac==='KP'?0xd46a2c:fac==='CN'?0x6c7c58:fac==='IR'||fac==='PK'?0xd8c89e:0xf4efe4;
              const cp=_ulfAddOrShow(ULF.chutePool,ci,()=>({m:new THREE.Mesh(_ulfGeo('cone'),_ulfMat(chCol,.88,false))}));
              cp.m.material=_ulfMat(chCol,.88,false);
              ULF.chutes.push({pi:ci,x:e.x,y:e.y,h:o.position.y,rot:fwd,t:0,d:1.8});
              if(cp.m.parent!==SCN)SCN.add(cp.m);
            }
          }
        }
        ULF.wasLanded.set(e.id,!!e.landed);
        if(!e.landed&&Math.random()<dt*16&&inView(e.x,e.y,.25)){
          const blue=fac==='US'||fac==='IL'||fac==='FR'||fac==='JP'||fac==='KR'||fac==='GB'||fac==='DE'||fac==='AE';
          const fwd=o.rotation.y||0,bx=e.x-Math.cos(fwd)*14,bz=e.y+Math.sin(fwd)*14;
          part({x:bx,y:bz,h:o.position.y,add:true,c:blue?[1.2,1.9,3.5]:[3.4,1.65,.35],s:rnd(3.0,4.8),d:.12,a:.88,prio:0});
          if(Math.random()<.45)part({x:bx-Math.cos(fwd)*8,y:bz+Math.sin(fwd)*8,h:o.position.y,add:false,c:blue?[.9,.94,1]:[.94,.9,.82],s:rnd(2.6,4.2),d:.42,a:.26,prio:0});
        }
      }

      if(e.s.cls==='heli'&&!e.landed&&G.map&&G.map.isWater&&G.map.isWater(e.x,e.y)&&Math.random()<dt*8&&inView(e.x,e.y,.2)){
        const gh=groundH(e.x,e.y)+1.2,a=rnd(0,6.28);
        part({x:e.x+Math.cos(a)*12,y:e.y+Math.sin(a)*12,h:gh,vx:Math.cos(a)*34,vy:Math.sin(a)*34,vh:rnd(5,12),c:[.88,.95,1],s:rnd(4,7.5),g:6,d:.55,a:.46,prio:0});
      }

      if(e.kind==='lander'){
        const cn=(e.cargo&&e.cargo.length)|0,prevC=ULF.lastCargo.get(e.id);
        if(prevC!=null&&cn<prevC&&inView(e.x,e.y,.25)){
          const gh=groundH(e.x,e.y)+1.5,fwd=o.rotation.y||0;
          for(let k=0;k<6;k++)part({x:e.x+Math.cos(fwd)*18+rnd(-8,8),y:e.y-Math.sin(fwd)*18+rnd(-8,8),h:gh,vx:rnd(-24,24),vy:rnd(-24,24),vh:rnd(18,42),f:.5,grav:1,c:[.9,.96,1],s:rnd(4,8),g:6,d:.75,a:.72,prio:0});
        }
        ULF.lastCargo.set(e.id,cn);
      }

      if(G.over&&(e.kind==='ship'||e.kind==='carrier')&&typeof ally==='function'&&ally(e.team,ME)&&Math.random()<dt*7&&inView(e.x,e.y,.3)){
        for(const s of [-1,1])part({x:e.x+s*8,y:e.y,h:o.position.y+9,vx:s*rnd(26,42),vy:rnd(-8,8),vh:rnd(38,62),f:.45,grav:1,c:[.92,.97,1],s:rnd(3.2,5.5),g:5,d:.95,a:.72,prio:0});
      }
    }
  }

  // Owner-only native landmine warning stakes (never leaks enemy mines!)
  if(G.mines&&G.mines.length&&typeof ME!=='undefined'){
    for(let i=0;i<G.mines.length&&mi<16;i++){
      const m=G.mines[i];if(!m||m.nav||m.team!==ME||!inView(m.x,m.y,.15))continue;
      const mp=_ulfAddOrShow(ULF.minePool,mi++,()=>({m:mesh(_ulfGeo('mine_stake'))}));
      mp.m.position.set(m.x,groundH(m.x,m.y),m.y);
    }
  }

  // Faction dug-in entrenchment / tunnel-hatch props
  const placeDug=(x,y,team,rot)=>{
    if(di>=10||!inView(x,y,.2))return;
    const f=(G.teams&&G.teams[team]&&G.teams[team].fac)||'';
    const b=(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[f])||'WST';
    const geo=_ulfGeo('dug_'+b);
    const dp=_ulfAddOrShow(ULF.dugPool,di++,()=>({m:mesh(geo),bk:b}));
    if(dp.bk!==b){dp.m.geometry=geo;dp.bk=b;}
    dp.m.position.set(x,groundH(x,y),y);dp.m.rotation.y=rot||0;
  };
  if(G.dug&&G.dug.length){
    for(let i=0;i<G.dug.length&&di<10;i++){
      const d=G.dug[i];if(!d||d.k!=='vpos')continue;
      const u=d.u&&G.byId?G.byId.get(d.u):null;
      placeDug(d.x,d.y,u?u.team:ME,d.a||0);
    }
  }
  if(G.civ&&di<10){
    for(let i=0;i<G.civ.length&&di<10;i++){
      const c=G.civ[i];if(!c||!c.dug||c.dead||c.dteam==null)continue;
      placeDug(c.x,c.y,c.dteam,0);
    }
  }

  _ulfHideRest(ULF.outPool,oi);
  _ulfHideRest(ULF.bayPool,bi);
  _ulfHideRest(ULF.siloPool,si);
  _ulfHideRest(ULF.hqPool,hi);
  _ulfHideRest(ULF.lampPool,li);
  _ulfHideRest(ULF.flagPool,fi);
  _ulfHideRest(ULF.barPool,bri);
  _ulfHideRest(ULF.nvgPool,ni);
  _ulfHideRest(ULF.dugPool,di);
  _ulfHideRest(ULF.hqLifePool,hli);
  _ulfHideRest(ULF.salvPool,svi);
  _ulfHideRest(ULF.minePool,mi);
}

if(typeof fxUpdate==='function'){
  const _ulfFx=fxUpdate;
  fxUpdate=function(dt){_ulfFx.apply(this,arguments);try{_ulfTick(dt);}catch(_){}};
}
_ulfHookFX();

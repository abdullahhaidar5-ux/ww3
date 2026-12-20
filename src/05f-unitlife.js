/* ===== Unit Life, Living Bases, Combat Spectacle & Battlefield Storytelling (Top 30 Polish) =====
   Strictly view-only (zero simulation mutations, zero shader/customProgramCacheKey edits).
   Skips extra 3D meshes on phones/low budgets; re-parents pooled meshes on new battle SCN;
   marks every added mesh noRig=1 / noDecal=1 / castShadow=false. */

const ULF={
  G:null,hooked:0,
  wear:new WeakMap(),recoil:new WeakMap(),wasLanded:new Map(),lastCargo:new Map(),
  mrsiI:0,vfx:[],vaporPool:[],
  outPool:[],chutePool:[],bayPool:[],siloPool:[],hqPool:[],lampPool:[],flagPool:[],barPool:[],
  chutes:[],geo:{},mat:{},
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
  }else if(k==='barricade'&&typeof Bld==='function'){
    const B=Bld(),wd='#7c5b3a',sb='#a89872';
    for(const sx of [-1,1]){
      B.box(5.6,1.4,1.6,sx*6.2,9.2,10.6,sb);
      B.box(4.8,3.2,.45,sx*6.2,11.6,10.4,wd);
    }
    g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  }else g=new THREE.BoxGeometry(1,1,1);
  ULF.geo[k]=g;return g;
}
function _ulfMat(col,op,add){
  const k=col+'_'+(op||1)+'_'+(add?1:0);
  if(ULF.mat[k])return ULF.mat[k];
  const m=new THREE.MeshBasicMaterial({color:col,transparent:(op||1)<1||!!add,opacity:op||1,depthWrite:!add&&(op||1)>=1,side:add||op<1?THREE.DoubleSide:THREE.FrontSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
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
  ULF.vfx.length=0;ULF.chutes.length=0;ULF.wasLanded.clear();ULF.lastCargo.clear();
  for(const p of [ULF.outPool,ULF.chutePool,ULF.bayPool,ULF.siloPool,ULF.hqPool,ULF.lampPool,ULF.flagPool,ULF.barPool,ULF.vaporPool])_ulfHideRest(p,0);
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
  const _muz=FXH.muz,_pj=FXH.pj,_tr=FXH.tr,_wp=FXH.wp,_die=FXH.die;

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
    // #77 Warship VLS vertical launch pillar
    if(w.k==='ship'&&(rocket||wpn==='at'||wpn==='missile')){
      for(let i=0;i<7;i++)part({x:x+rnd(-3,3),y:y+rnd(-3,3),h:gh+i*7,vx:rnd(-6,6),vy:rnd(-6,6),vh:rnd(68,125),f:.35,c:i<3?[3.2,2.4,1.1]:[.92,.95,.98],add:i<3,s:i<3?rnd(3,5):rnd(5,9),g:6,d:i<3?.22:rnd(.9,1.5),a:.82,prio:0});
    }
    // Cold-launch vertical pop-out puff for RU/KP SAM & heavy launchers
    if((f==='RU'||f==='KP')&&(w.k==='sam'||w.k==='aa'||rocket)){
      part({x,y,h:gh+6,vh:rnd(52,88),f:.35,c:[.82,.80,.74],s:rnd(6,10),g:9,d:.75,a:.52,prio:0});
      part({x,y,h:gh+16,vh:rnd(22,42),add:true,c:[3.2,1.6,.45],s:rnd(4.5,7),d:.16,a:.86,prio:0});
    }
    // Billowing cream-white boost smoke on IR/KP launches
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

  // #137 Ammo-matched explosion palettes + autoloader cook-offs (RU/KP/IR) vs blowout panels (US/DE/IL/GB/TR) vs technical blasts
  if(_die)FXH.die=function(id,x,y,ki,isB,team){
    if(!_ulfSkip()&&G&&!G.headless&&inView(x,y,.35)&&typeof KINDS!=='undefined'){
      const kind=KINDS[ki],g0=groundH(x,y)+5,fac=(G.teams&&G.teams[team]&&G.teams[team].fac)||'';
      if(kind==='tank'||kind==='apc'){
        if(fac==='RU'||fac==='KP'||fac==='IR'){
          // Dramatic vertical autoloader firework cook-off sparks
          for(let i=0;i<14;i++)part({x:x+rnd(-4,4),y:y+rnd(-4,4),h:g0+6,vx:rnd(-24,24),vy:rnd(-24,24),vh:rnd(85,175),f:.5,grav:1,add:true,c:[3.5,2.2,.55],s:rnd(2.2,4.0),d:rnd(.65,1.25),a:.96,prio:0});
        }else if(fac==='US'||fac==='DE'||fac==='IL'||fac==='GB'||fac==='TR'||fac==='KR'||fac==='JP'){
          // Focused vertical blowout-panel vent jet
          for(let i=0;i<7;i++)part({x:x+rnd(-2,2),y:y+rnd(-2,2),h:g0+8+i*3,vx:rnd(-6,6),vy:rnd(-6,6),vh:rnd(75,130),add:i<4,c:i<4?[3.4,2.8,1.9]:[.85,.84,.82],s:rnd(4.5,8.0),g:6,d:rnd(.35,.8),a:.88,prio:0});
        }
      }else if(kind==='jeep'||kind==='raidlead'){
        for(let i=0;i<9;i++)part({x:x+rnd(-5,5),y:y+rnd(-5,5),h:g0+3,vx:rnd(-32,32),vy:rnd(-32,32),vh:rnd(28,74),add:i<5,c:i<5?[3.3,1.25,.28]:[.14,.12,.10],s:rnd(7,12),g:10,d:rnd(.75,1.4),a:.88,prio:0});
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
      p.m.visible=true;p.m.position.set(c.x-Math.sin(c.rot)*(10+c.t*6),c.h+4,c.y-Math.cos(c.rot)*(10+c.t*6));
      p.m.rotation.set(Math.PI/2,c.rot,0);p.m.scale.set(4.5*k+1.2,5.5*k+1.2,4.5*k+1.2);
    }
  }

  if(skip||!G.ents||typeof OBJ==='undefined'){
    for(const p of [ULF.outPool,ULF.bayPool,ULF.siloPool,ULF.hqPool,ULF.lampPool,ULF.flagPool,ULF.barPool])_ulfHideRest(p,0);
    return;
  }

  const isNight=typeof todLvl==='function'&&todLvl()>=1;
  const pwLow=!!(G.battle&&typeof pwView==='function'&&pwView().low);
  const wk=(G.wx&&G.wx.k)||'clear',theme=(G.map&&G.map.theme)||'desert';
  const isSnow=theme==='snow'||wk==='snow'||wk==='blizzard';
  const isWet=wk==='rain'||wk==='storm';
  const nearCam=typeof cam!=='undefined'&&cam?cam.dist<460:true;

  let oi=0,bi=0,si=0,hi=0,li=0,fi=0,bri=0;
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
      // #102 Active factory/barracks/shipyard bay lights & faction-colored welding sparks
      if((e.kind==='factory'||e.kind==='barracks'||e.kind==='shipyard')&&e.q&&e.q.length&&bi<8&&inView(e.x,e.y,.2)){
        const isResB=fac==='OB'||fac==='RS'||fac==='DW'||fac==='RV';
        const isArc=bloc==='WST'||fac==='CN'||fac==='JP'||fac==='KR'||fac==='SA'||fac==='AE';
        const bp=_ulfAddOrShow(ULF.bayPool,bi++,()=>({m:new THREE.Mesh(_ulfGeo('sph'),_ulfMat(0xffa438,.48,true))}));
        bp.m.material=_ulfMat(isArc?0xa8d8ff:isResB?0xff8c30:0xffbe54,.46,true);
        bp.m.position.set(e.x,o.position.y+9,e.y+(e.size||36)*.34);
        bp.m.scale.setScalar(5.5+Math.sin(now*8+e.id)*.8);
        if(Math.random()<dt*2.6)part({x:e.x+rnd(-5,5),y:e.y+(e.size||36)*.34,h:o.position.y+7,vx:rnd(-18,18),vy:rnd(4,24),vh:rnd(12,32),add:true,c:isArc?[1.6,2.6,3.6]:isResB?[3.4,1.35,.32]:[3.2,1.95,.55],s:1.4,d:.24,a:.9,prio:0});
      }
      // #108 Opening Strike Center silo doors (80% -> 100% charge)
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
      // #110 HQ Stance rooftop signal ring
      if(e.kind==='hq'&&hi<4&&inView(e.x,e.y,.25)){
        const st=typeof ffCurSt==='function'?ffCurSt(T):null,sk=st?st.k:'';
        const isDef=/wall|aegis|mask|city|street|garrison|prep|ridge|laby|alert|kweb/.test(sk);
        const isEco=/ind|boom|resv|trade/.test(sk);
        const col=isDef?0x38d8ff:isEco?0x48e68a:0xffa030;
        const hp=_ulfAddOrShow(ULF.hqPool,hi++,()=>({m:new THREE.Mesh(_ulfGeo('ring'),_ulfMat(col,.65,true))}));
        hp.m.material=_ulfMat(col,.55+.18*Math.sin(now*3.2+e.id),true);
        hp.m.rotation.x=-Math.PI/2;hp.m.position.set(e.x,o.position.y+28,e.y);hp.m.scale.setScalar(11);
      }
      // #113 4 regional base night light palettes + #116 brownout flicker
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
      // #158 Occupied garrison flag & #159 RU fortified window barricades
      if(e.kind==='garrison'&&e.team>=0&&fi<8&&inView(e.x,e.y,.25)){
        const occ=e.civ&&e.civ.occ&&e.civ.occ.length;
        if(occ||e.occN>0){
          const col=T.color||'#e8c252';
          const fp=_ulfAddOrShow(ULF.flagPool,fi++,()=>({m:mesh(_ulfFlagGeo(col)),col}));
          if(fp.col!==col){fp.m.geometry=_ulfFlagGeo(col);fp.col=col;}
          fp.m.position.set(e.x+9,o.position.y+16,e.y+10);
          if(fac==='RU'&&e.ffFortT&&e.ffFortT<G.t&&bri<6){
            const bp=_ulfAddOrShow(ULF.barPool,bri++,()=>({m:mesh(_ulfGeo('barricade'))}));
            bp.m.position.set(e.x,o.position.y,e.y);
          }
        }
      }
    }else if(e.s){
      // Track vehicle movement / wear (#26 & #28)
      const prev=ULF.wear.get(o)||{x:e.x,y:e.y,w:0,t:0};
      const moveD=Math.hypot(e.x-prev.x,e.y-prev.y);
      const spd=moveD/Math.max(.016,dt);
      if(e.s.dom==='ground'&&e.s.cls!=='inf'){
        prev.w=Math.min(1,prev.w+moveD*0.0007*(isWet?-0.35:1));
        prev.w=Math.max(0,prev.w);prev.t+=dt;
        if(spd>10&&prev.t>.28&&inView(e.x,e.y,.15)){
          prev.t=0;
          const fwd=o.rotation.y||0,rx=e.x-Math.sin(fwd)*((e.s.r||12)*.85),ry=e.y-Math.cos(fwd)*((e.s.r||12)*.85);
          // #26 Distinct exhaust plumes
          if(fac==='US'&&e.s.cls==='tank')part({x:rx,y:ry,h:o.position.y+6,vh:rnd(8,14),c:[.95,.93,.88],s:rnd(3.2,5.0),g:5,d:.38,a:.18,prio:0});
          else if(fac==='RU'||fac==='KP')part({x:rx,y:ry,h:o.position.y+6,vh:rnd(9,16),c:[.22,.21,.2],s:rnd(4.5,7.2),g:7,d:.65,a:.42,prio:0});
          else part({x:rx,y:ry,h:o.position.y+5.5,vh:rnd(7,13),c:[.58,.58,.56],s:rnd(3.2,5.2),g:6,d:.48,a:.26,prio:0});
          // #28 Live mud/dust/snow lower-hull spray scaled by wear
          if(prev.w>.15){
            const tc=isSnow?[.92,.95,.99]:theme==='green'?[.46,.4,.3]:[.8,.7,.52];
            part({x:rx+rnd(-4,4),y:ry+rnd(-4,4),h:groundH(e.x,e.y)+2,vh:rnd(4,10),c:tc,s:rnd(4,6.5)*prev.w+2,g:6,d:.52,a:.22+.24*prev.w,prio:0});
          }
        }
        // #38 Artillery stabilizer outrigger legs when halted & ready/firing
        if((e.kind==='arty'||e.kind==='bmt')&&spd<2.5&&oi<6&&inView(e.x,e.y,.2)){
          const op=_ulfAddOrShow(ULF.outPool,oi++,()=>({m:mesh(_ulfGeo('outrig'))}));
          op.m.position.set(e.x,groundH(e.x,e.y)+.5,e.y);op.m.rotation.y=o.rotation.y||0;
        }
      }
      prev.x=e.x;prev.y=e.y;ULF.wear.set(o,prev);

      // #12 Winter frost breath puffs on infantry in snow maps
      if(isSnow&&nearCam&&e.s.cls==='inf'&&spd<6&&Math.random()<dt*.32&&inView(e.x,e.y,.12)){
        part({x:e.x,y:e.y,h:o.position.y+8.5,vx:rnd(-2,2),vy:rnd(-2,2),vh:rnd(4,7),c:[.95,.98,1],s:rnd(1.8,2.8),g:2.2,d:.65,a:.45,prio:0});
      }

      // #51 Jet afterburners + #63 drag chute & #69 touchdown tire smoke
      if(e.kind==='jet'){
        const was=ULF.wasLanded.get(e.id);
        if(was===false&&e.landed&&inView(e.x,e.y,.25)){
          const fwd=o.rotation.y||0;
          for(const s of [-1,1])part({x:e.x+Math.cos(fwd)*s*4,y:e.y-Math.sin(fwd)*s*4,h:o.position.y+2,vx:rnd(-10,10),vy:rnd(-10,10),vh:rnd(4,9),c:[.92,.92,.94],s:rnd(4,7),g:6,d:.75,a:.55,prio:0});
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
          const fwd=o.rotation.y||0;
          part({x:e.x-Math.sin(fwd)*14,y:e.y-Math.cos(fwd)*14,h:o.position.y,add:true,c:blue?[1.2,1.9,3.5]:[3.4,1.65,.35],s:rnd(3.0,4.8),d:.12,a:.88,prio:0});
        }
      }

      // #55 Helicopter water spray boost complementing WASH
      if(e.s.cls==='heli'&&!e.landed&&G.map&&G.map.isWater&&G.map.isWater(e.x,e.y)&&Math.random()<dt*8&&inView(e.x,e.y,.2)){
        const gh=groundH(e.x,e.y)+1.2,a=rnd(0,6.28);
        part({x:e.x+Math.cos(a)*12,y:e.y+Math.sin(a)*12,h:gh,vx:Math.cos(a)*34,vy:Math.sin(a)*34,vh:rnd(5,12),c:[.88,.95,1],s:rnd(4,7.5),g:6,d:.55,a:.46,prio:0});
      }

      // #85 Landing craft bow ramp beach surf splash
      if(e.kind==='lander'){
        const cn=(e.cargo&&e.cargo.length)|0,prevC=ULF.lastCargo.get(e.id);
        if(prevC!=null&&cn<prevC&&inView(e.x,e.y,.25)){
          const gh=groundH(e.x,e.y)+1.5,fwd=o.rotation.y||0;
          for(let k=0;k<6;k++)part({x:e.x+Math.sin(fwd)*18+rnd(-8,8),y:e.y+Math.cos(fwd)*18+rnd(-8,8),h:gh,vx:rnd(-24,24),vy:rnd(-24,24),vh:rnd(18,42),f:.5,grav:1,c:[.9,.96,1],s:rnd(4,8),g:6,d:.75,a:.72,prio:0});
        }
        ULF.lastCargo.set(e.id,cn);
      }

      // #100 Naval victory fire-hose water salutes
      if(G.over&&(e.kind==='ship'||e.kind==='carrier')&&typeof ally==='function'&&ally(e.team,ME)&&Math.random()<dt*7&&inView(e.x,e.y,.3)){
        for(const s of [-1,1])part({x:e.x+s*8,y:e.y,h:o.position.y+9,vx:s*rnd(26,42),vy:rnd(-8,8),vh:rnd(38,62),f:.45,grav:1,c:[.92,.97,1],s:rnd(3.2,5.5),g:5,d:.95,a:.72,prio:0});
      }
    }
  }

  _ulfHideRest(ULF.outPool,oi);
  _ulfHideRest(ULF.bayPool,bi);
  _ulfHideRest(ULF.siloPool,si);
  _ulfHideRest(ULF.hqPool,hi);
  _ulfHideRest(ULF.lampPool,li);
  _ulfHideRest(ULF.flagPool,fi);
  _ulfHideRest(ULF.barPool,bri);
}

if(typeof fxUpdate==='function'){
  const _ulfFx=fxUpdate;
  fxUpdate=function(dt){_ulfFx.apply(this,arguments);try{_ulfTick(dt);}catch(_){}};
}
_ulfHookFX();

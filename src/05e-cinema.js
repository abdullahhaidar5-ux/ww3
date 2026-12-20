/* ===== Playable Cinema: Post Grade, Weather Sheen, Night Searchlights, Faction VFX & Unit Body Language =====
   Strictly view-only (zero simulation mutations, zero Math.random in sim, zero ambient aircraft/drones).
   All pools are bounded and lazily created; zero per-frame allocations in hot loops.
   Respects QUAL.lv / SET.gfx and preserves SOLB instancing, SELR brackets, ORDM, and _dieB/_dieD caps. */

const CIN={
  G:null,hooked:0,postHooked:0,
  flashSpike:0,wet:0,cloudT:0,
  heat:{},lastPos:new WeakMap(),
  spins:[],chutes:[],ships:[],birds:[],souvenirs:[],
  birdG:null,birdM:null,beamPool:[],beacPool:[],lightPool:[],
  laserPool:[],synLines:[],synMat:null,souvPool:[],
  baseRough:0.86,baseMetal:0.04,terrainRef:null,
  tmpV:null,tmpV2:null,lastDt:0.016,
  _lastScanT:0,_facCache:{x:-9e9,y:-9e9,t:-9,f:'',b:''}
};

function _cinLow(){return (typeof GFX_PHONE!=='undefined'&&GFX_PHONE)||(typeof SET!=='undefined'&&SET&&SET.gfx==='low')||(typeof fxLv==='function'&&fxLv()>=2);}
function _cinBudget(){return typeof fxPH==='function'&&fxPH()?0.5:_cinLow()?0.4:1;}
function _cinReset(){
  if(CIN.G===G)return;CIN.G=G;
  CIN.flashSpike=0;CIN.wet=0;CIN.cloudT=0;
  for(const k in CIN.heat)delete CIN.heat[k];
  const det=arr=>{for(let i=0;i<arr.length;i++)if(arr[i]&&arr[i].m&&arr[i].m.parent)arr[i].m.parent.remove(arr[i].m);arr.length=0;};
  det(CIN.spins);det(CIN.chutes);det(CIN.ships);det(CIN.birds);CIN.souvenirs.length=0;
  const hide=arr=>{for(let i=0;i<arr.length;i++)if(arr[i]&&arr[i].m)arr[i].m.visible=false;};
  hide(CIN.beamPool);hide(CIN.beacPool);hide(CIN.lightPool);hide(CIN.laserPool);hide(CIN.souvPool);
  for(let i=0;i<CIN.synLines.length;i++)CIN.synLines[i].visible=false;
  CIN.terrainRef=null;
}

// Faction tracer / exhaust palette lookup (cached per tiny blast vicinity)
function _cinPalette(x,y){
  const C=CIN._facCache,tNow=(G&&G.t)||0;
  if(C.t===tNow&&Math.abs(C.x-x)<14&&Math.abs(C.y-y)<14)return C;
  let fac='',bloc='';
  if(G&&G.ents&&G.teams){
    let bd=95*95;
    for(let i=0;i<G.ents.length;i++){
      const e=G.ents[i];if(e.dead||e.team<0)continue;
      const dx=e.x-x,dy=e.y-y,d=dx*dx+dy*dy;
      if(d<bd){bd=d;const T=G.teams[e.team];if(T)fac=T.fac||'';}
    }
    if(fac&&typeof FFL_BLOC!=='undefined')bloc=FFL_BLOC[fac]||'';
  }
  C.x=x;C.y=y;C.t=tNow;C.f=fac;C.b=bloc;
  return C;
}
function _cinTracerRGB(fac,bloc,seed){
  if(fac==='IN')return [2.9,0.68,0.50];           // crimson
  if(fac==='IL')return [3.1,2.9,2.1];             // crisp white-gold
  if(fac==='TR'||fac==='SA'||fac==='PK'||fac==='AE'||fac==='EG')return [0.95,2.25,3.2]; // cyan-white
  if(fac==='RU'||fac==='CN'||fac==='KP')return [0.70,2.95,1.02]; // vivid emerald green
  if(fac==='IR'||fac==='RS'||fac==='DW'||fac==='RV'||fac==='OB'){
    const h=((seed|0)&3);
    if(h===0)return [3.2,2.05,0.65];              // scavenged amber
    if(h===1)return [3.0,0.85,0.55];              // red
    if(h===2)return [0.85,2.75,1.05];             // green
    return [3.1,2.55,1.25];                       // warm gold-white
  }
  if(fac==='US'||fac==='GB'||fac==='FR'||fac==='DE'||fac==='JP'||fac==='KR')return [3.15,1.28,0.58]; // M856 orange-red
  if(bloc==='EUR')return [0.75,2.85,1.05];
  if(bloc==='RES')return [3.1,2.35,0.95];
  return [2.95,1.55,0.75];
}
function _cinSmokeRGB(fac,bloc){
  if(fac==='OB'||fac==='DW'||fac==='RS'||fac==='RV')return [0.22,0.20,0.18]; // oily dark tire smoke
  if(fac==='RU'||fac==='CN'||fac==='KP')return [0.38,0.42,0.34];             // heavy dark-olive exhaust curtain
  if(fac==='IL'||fac==='US'||fac==='GB'||fac==='FR'||fac==='DE')return [0.90,0.93,0.97]; // crisp white-grey screen
  if(bloc==='RES')return [0.86,0.78,0.62];
  return [0.84,0.82,0.78];
}
function _cinFlameRGB(fac,bloc){
  if(fac==='IL')return [2.8,2.9,3.5];
  if(fac==='CN')return [1.1,2.9,2.2];
  if(fac==='RU'||fac==='KP')return [3.4,1.65,0.45];
  if(bloc==='MEC')return [0.9,2.4,3.4];
  return [3.1,2.05,0.72];
}

// Wrap FXH methods idempotently (no duplication of cookoff/turret toss in 05-fx3d.js)
function _cinHookFX(){
  if(CIN.hooked||typeof FXH==='undefined')return;CIN.hooked=1;
  const _muz=FXH.muz,_pj=FXH.pj,_boom=FXH.boom,_die=FXH.die,_rico=FXH.rico,_smoke=FXH.smoke,_halo=FXH.halo,_tr=FXH.tr;

  if(_tr)FXH.tr=function(x1,y1,h1,x2,y2,h2,flak){
    _tr.apply(this,arguments);
    if(_cinLow()||!inView(x1,y1,.3))return;
    if(Math.random()<.5*_cinBudget()){
      const p=_cinPalette(x1,y1);
      if(p.f){
        const rgb=_cinTracerRGB(p.f,p.b,((x1+y1)*3+((G&&G.t)||0)*11)|0);
        addTracer(x1,h1,y1,x2,h2,y2,.078,rgb[0],rgb[1],rgb[2],flak?.95:.64,flak?31:23);
      }
    }
  };

  if(_muz)FXH.muz=function(x,y,h,a,s){
    _muz.apply(this,arguments);
    if(_cinLow()||!inView(x,y,.2))return;
    const p=_cinPalette(x,y),ca=Math.cos(a),sa=Math.sin(a),east=p.f==='RU'||p.f==='KP',west=p.f==='US'||p.f==='IL'||p.f==='GB'||p.f==='DE'||p.f==='FR';
    // Twin howitzer / heavy cannon side muzzle-brake plumes (wider fireball wings for RU/KP)
    if(s>=12){
      const sc=_cinSmokeRGB(p.f,p.b),fc=_cinFlameRGB(p.f,p.b);
      for(const k of [-1,1]){
        part({x:x+ca*4-sa*k*3.2,y:y+sa*4+ca*k*3.2,h:h+.6,vx:-sa*k*rnd(east?44:30,east?76:58)+ca*10,vy:ca*k*rnd(east?44:30,east?76:58)+sa*10,vh:rnd(2,9),f:.22,rise:rnd(3,7),c:sc,s:rnd(east?6.2:4.6,east?10.0:7.8),g:10,d:rnd(.45,.75),a:east?.46:.34,prio:0});
        if(east)part({x:x+ca*5-sa*k*2.8,y:y+sa*5+ca*k*2.8,h:h+.8,vx:-sa*k*rnd(38,62),vy:ca*k*rnd(38,62),vh:rnd(2,7),add:true,c:fc,s:rnd(3.2,5.0),d:.12,a:.86,prio:0});
      }
    }else if(west&&s>=6){
      part({x:x+ca*3,y:y+sa*3,h:h+.6,add:true,c:[3.3,2.7,1.6],s:rnd(1.8,2.8),d:.07,a:.78,prio:0});
    }
    // Track barrel heat for ember shimmer on sustained fire
    const hk=((x/18)|0)+'_'+((y/18)|0),now=performance.now();
    const prev=CIN.heat[hk];
    const v=prev?Math.min(5,prev.v*Math.max(0,1-(now-prev.t)/4000)+(s>=10?1.2:.45)):(s>=10?1.2:.45);
    if(!prev&&Object.keys(CIN.heat).length>=64){for(const k in CIN.heat)if(now-CIN.heat[k].t>4000)delete CIN.heat[k];if(Object.keys(CIN.heat).length>=64)for(const k in CIN.heat){delete CIN.heat[k];break;}}
    CIN.heat[hk]={v,t:now};
    if(v>2.6&&!_cinLow()){
      part({x:x+ca*s*.4,y:y+sa*s*.4,h:h+.8,vx:rnd(-8,8),vy:rnd(-8,8),vh:rnd(14,28),add:true,c:[3.2,1.15,.25],s:rnd(1.3,2.2),d:rnd(.22,.4),a:.82,prio:0});
    }
  };

  if(_pj)FXH.pj=function(x,y,h,tx,ty,th,spd,wpn,rocket){
    _pj.apply(this,arguments);
    if(_cinLow()||!inView(x,y,.2))return;
    // RPG / ATGM / rocket rear backblast cone
    if(rocket||wpn==='at'){
      const d=Math.max(1,Math.hypot(tx-x,ty-y)),bx=-(tx-x)/d,by=-(ty-y)/d;
      const p=_cinPalette(x,y),sc=_cinSmokeRGB(p.f,p.b);
      for(let i=0;i<(wpn==='at'?4:6);i++){
        const sp=rnd(-0.45,0.45),ca=bx*Math.cos(sp)-by*Math.sin(sp),sa=bx*Math.sin(sp)+by*Math.cos(sp),vv=rnd(38,85);
        part({x:x+bx*2,y:y+by*2,h:h+.5,vx:ca*vv,vy:sa*vv,vh:rnd(4,14),f:.2,rise:rnd(3,8),c:i<2?[2.6,1.65,.65]:sc,add:i<2,s:i<2?rnd(2.6,4.2):rnd(4.5,8.5),g:i<2?4:11,d:i<2?.14:rnd(.45,.85),a:i<2?.88:.44,prio:0});
      }
    }
  };

  if(_boom)FXH.boom=function(x,y,s,big,h){
    _boom.apply(this,arguments);
    if(!G||G.headless)return;
    // Large blast iris flash recovery (handled smoothly in post pass)
    if((big||s>=28)&&inView(x,y,.35)){
      CIN.flashSpike=Math.min(0.24,CIN.flashSpike+(big?.12:.06));
      if(typeof postConc==='function'&&big)postConc(.08);
    }
    // Material-matched splash geyser / sparks
    if(!_cinLow()&&inView(x,y,.25)){
      const surf=typeof impactSurf==='function'?impactSurf(x,y):'desert';
      if(surf==='water'){
        const g0=typeof groundH==='function'?groundH(x,y):0;
        for(let i=0;i<(big?8:4);i++){
          part({x:x+rnd(-5,5),y:y+rnd(-5,5),h:g0+2,vx:rnd(-16,16),vy:rnd(-16,16),vh:rnd(big?58:32,big?120:72),f:.5,grav:1,c:[.86,.93,.98],s:rnd(big?6:3.5,big?12:7),g:6,d:rnd(.65,1.2),a:.78,prio:0});
        }
      }else if(surf==='hard'&&big){
        const g0=typeof groundH==='function'?groundH(x,y):(h||0);
        for(let i=0;i<5;i++){
          part({x:x+rnd(-4,4),y:y+rnd(-4,4),h:g0+4,vx:rnd(-45,45),vy:rnd(-45,45),vh:rnd(40,95),f:.65,grav:1,add:true,c:[2.8,1.9,.65],s:rnd(1.5,2.5),d:rnd(.28,.55),a:.9,prio:0});
        }
      }
      // Startle birds from nearby woods
      _cinStartleBirds(x,y,big?5:3);
    }
  };

  if(_rico)FXH.rico=function(x1,y1,x2,y2){
    _rico.apply(this,arguments);
    if(_cinLow()||!inView(x2,y2,.2))return;
    const dx=x2-x1,dy=y2-y1,d=Math.max(1,Math.hypot(dx,dy)),bx=-dx/d,by=-dy/d,g0=groundH(x2,y2)+2.5;
    for(let i=0;i<4;i++){
      const a=Math.atan2(by,bx)+rnd(-.8,.8),v=rnd(48,105);
      part({x:x2,y:y2,h:g0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(18,52),f:.62,grav:1,add:true,c:[3.2,2.2,.8],s:rnd(1.1,2.0),d:rnd(.18,.36),a:.92,prio:0});
    }
  };

  if(_smoke)FXH.smoke=function(x,y,r){
    _smoke.apply(this,arguments);
    if(_cinLow()||!inView(x,y,.35))return;
    const p=_cinPalette(x,y),sc=_cinSmokeRGB(p.f,p.b),g0=groundH(x,y)+4;
    for(let i=0;i<8;i++){
      const a=rnd(0,6.28),dd=rnd(0,r*.55);
      part({x:x+Math.cos(a)*dd,y:y+Math.sin(a)*dd,h:g0,vh:rnd(3,9),rise:rnd(3,8),c:sc,s:rnd(18,30),g:3,d:rnd(6,10),a:.38,prio:0});
    }
  };

  if(_halo)FXH.halo=function(x,y,r,c){
    _halo.apply(this,arguments);
    if(_cinLow()||!inView(x,y,.35)||r<120)return;
    const p=_cinPalette(x,y),g0=groundH(x,y)+4;
    const fc=p.f==='CN'?[.55,3.0,2.2]:p.f==='RU'||p.f==='KP'?[3.3,1.2,.45]:(p.f==='IR'||p.f==='RS'||p.f==='DW'||p.f==='RV'||p.f==='OB')?[3.1,2.0,.6]:[.65,2.3,3.5];
    for(let i=0;i<6;i++){const a=i/6*6.283+(G&&G.t||0);part({x:x+Math.cos(a)*r*.65,y:y+Math.sin(a)*r*.65,h:g0,vh:8,add:true,c:fc,s:rnd(3.2,5.0),d:.42,a:.72,prio:0});}
  };

  if(_die)FXH.die=function(id,x,y,ki,isB,team){
    const o=typeof OBJ!=='undefined'?OBJ.get(id):null;
    const kind=typeof KINDS!=='undefined'?KINDS[ki]:'';
    const st=!isB&&typeof BASE!=='undefined'?BASE[kind]:null;
    const isAir=st&&st.dom==='air',isNav=st&&st.dom==='naval';
    const oy=o?o.position.y:(typeof groundH==='function'?groundH(x,y)+45:45);
    const orot=o?o.rotation.y:0;

    // Record match souvenir marker for major structures
    if(isB&&(kind==='hq'||kind==='uplink'||kind==='fort')&&CIN.souvenirs.length<8){
      CIN.souvenirs.push({x,y,kind,col:(G&&G.teams&&G.teams[team]&&G.teams[team].color)||'#ff8c42',t:(G&&G.t)||0});
    }

    // Visual-only helo spin-down / jet banking chute / naval sinking tilt clones (never keep original OBJ)
    if(!_cinLow()&&!(G&&G.headless)&&inView(x,y,.35)){
      if(isAir&&kind==='heli'&&CIN.spins.length<4){
        const grp=new THREE.Group();
        const body=new THREE.Mesh(_cinGeo('box'),_cinMat(0x2d302c,.95));body.scale.set(8,3.2,14);grp.add(body);
        const rot=new THREE.Mesh(_cinGeo('box'),_cinMat(0x161816,.9));rot.scale.set(16,.4,1.2);rot.position.y=2.2;grp.add(rot);
        grp.position.set(x,oy,y);grp.rotation.y=orot;SCN.add(grp);
        CIN.spins.push({m:grp,rot,x,y,h:oy,vx:rnd(-18,18),vz:rnd(-18,18),vh:-10,t:0,d:2.6});
      }else if(isAir&&kind==='jet'&&CIN.chutes.length<4){
        const grp=new THREE.Group();
        const canopy=new THREE.Mesh(_cinGeo('dome'),_cinMat(0xf0e4cf,.92));canopy.scale.set(3.2,2.2,3.2);canopy.position.y=2.6;grp.add(canopy);
        const pilot=new THREE.Mesh(_cinGeo('box'),_cinMat(0x2e352d,.95));pilot.scale.set(.9,1.8,.9);grp.add(pilot);
        grp.position.set(x,Math.max(oy+10,groundH(x,y)+45),y);SCN.add(grp);
        CIN.chutes.push({m:grp,x,y,h:grp.position.y,t:0,d:5.8,ph:rnd(0,6.28)});
        for(let i=0;i<6;i++)part({x:x+rnd(-6,6),y:y+rnd(-6,6),h:oy,vx:rnd(-28,28),vy:rnd(-28,28),vh:rnd(-8,12),c:[.2,.2,.2],s:rnd(6,12),g:8,d:rnd(1.1,2.0),a:.7,prio:0});
      }else if(isNav&&CIN.ships.length<4){
        const grp=new THREE.Group();
        const hull=new THREE.Mesh(_cinGeo('box'),_cinMat(0x3a4248,.92));hull.scale.set(12,6,34);grp.add(hull);
        const sup=new THREE.Mesh(_cinGeo('box'),_cinMat(0x4b5358,.9));sup.scale.set(7,7,10);sup.position.set(0,5,-2);grp.add(sup);
        grp.position.set(x,groundH(x,y)+2,y);grp.rotation.y=orot;SCN.add(grp);
        CIN.ships.push({m:grp,x,y,y0:grp.position.y,t:0,d:5.2,tilt:(Math.random()<.5?-1:1)*.42});
        for(let i=0;i<10;i++)part({x:x+rnd(-12,12),y:y+rnd(-12,12),h:groundH(x,y)+2,vx:rnd(-18,18),vy:rnd(-18,18),vh:rnd(26,64),f:.5,grav:1,c:[.85,.92,.98],s:rnd(5,10),g:6,d:rnd(.9,1.5),a:.72,prio:0});
      }
    }
    _die.apply(this,arguments);
  };
}

// Shared cached low-poly geometries & materials (zero repeated allocation)
const _CIN_GEO={},_CIN_MAT={};
function _cinGeo(k){
  if(_CIN_GEO[k])return _CIN_GEO[k];
  let g;
  if(k==='box')g=new THREE.BoxGeometry(1,1,1);
  else if(k==='cone')g=new THREE.ConeGeometry(1,1,10,1,true);
  else if(k==='sph')g=new THREE.SphereGeometry(1,8,6);
  else if(k==='dome')g=new THREE.SphereGeometry(1,8,6,0,Math.PI*2,0,Math.PI*.55);
  else if(k==='ring')g=new THREE.RingGeometry(.72,1,20);
  else if(k==='tri')g=new THREE.ConeGeometry(1,2.2,3);
  else g=new THREE.BoxGeometry(1,1,1);
  _CIN_GEO[k]=g;return g;
}
function _cinMat(col,op,add){
  const k=col+'_'+(op||1)+'_'+(add?1:0);
  if(_CIN_MAT[k])return _CIN_MAT[k];
  const m=new THREE.MeshBasicMaterial({color:col,transparent:(op||1)<1||!!add,opacity:op||1,depthWrite:!add&&(op||1)>=1,side:add||op<1?THREE.DoubleSide:THREE.FrontSide,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});
  _CIN_MAT[k]=m;return m;
}

// Startled bird flocks from M.woods on explosions (purely organic ground wildlife, no aircraft)
function _cinStartleBirds(x,y,count){
  if(!G||!G.map||!G.map.woods||CIN.birds.length>=18||_cinLow())return;
  const ws=G.map.woods;let hit=null;
  for(let i=0;i<ws.length;i++){const w=ws[i],wx=w.x*WK,wy=w.y*WK,d=Math.hypot(wx-x,wy-y);if(d<w.r*WK+180){hit={x:wx,y:wy};break;}}
  if(!hit)return;
  const ang=Math.atan2(hit.y-y,hit.x-x)+rnd(-.6,.6);
  const g0=groundH(hit.x,hit.y)+14;
  for(let i=0;i<count&&CIN.birds.length<18;i++){
    const m=new THREE.Mesh(_cinGeo('tri'),_cinMat(0x232528,.9));
    m.scale.set(.9,.5,1.2);m.rotation.order='YXZ';m.userData.noDepth=true;
    m.position.set(hit.x+rnd(-18,18),g0+rnd(0,12),hit.y+rnd(-18,18));
    SCN.add(m);
    CIN.birds.push({m,vx:Math.cos(ang+rnd(-.35,.35))*rnd(48,74),vz:Math.sin(ang+rnd(-.35,.35))*rnd(48,74),vh:rnd(14,28),t:0,d:rnd(3.2,5.0),ph:rnd(0,6.28)});
  }
}

// Hook postGrade / lookPost cleanly for flash iris spike, heat grade, and wind-synced cloud shadows
function _cinHookPost(){
  if(CIN.postHooked||typeof POST==='undefined'||!POST.mFinal)return;
  CIN.postHooked=1;
  if(typeof postGrade==='function'){
    const _pg=postGrade;
    postGrade=function(F){
      _pg.apply(this,arguments);
      // Add subtle AU.heat tension warmth & contrast during heavy combat
      const heat=(typeof AU!=='undefined'&&AU.heat)||0;
      if(heat>.08&&F.tg&&F.tsat){
        const k=Math.min(1,heat)*.055;
        F.tg.value.set(F.tg.value.x*(1+k),F.tg.value.y*(1+k*.18),F.tg.value.z*(1-k*.55));
        F.tsat.value*=1+k*.65;
      }
      // Blast iris flash recovery
      if(CIN.flashSpike>.002&&F.flash){
        F.flash.value=Math.max(F.flash.value||0,CIN.flashSpike);
      }
    };
  }
}

// Main per-frame cinema update (hooked onto fxUpdate)
function _cinTick(dt){
  if(!G||!SCN||typeof R3==='undefined'||G.headless)return;
  _cinReset();
  _cinHookFX();
  _cinHookPost();
  CIN.lastDt=dt=Math.min(.1,Math.max(0,dt||.016));
  const now=performance.now()*0.001,low=_cinLow();

  // Decay flash iris spike
  if(CIN.flashSpike>0)CIN.flashSpike=Math.max(0,CIN.flashSpike-dt*.48);

  // Wind-synced AO cloud shadow scroll
  if(typeof POST!=='undefined'&&POST.mAO&&POST.mAO.uniforms&&POST.mAO.uniforms.tt){
    const wd=typeof bfWind==='function'?bfWind():{spd:8};
    CIN.cloudT+=dt*(0.65+(wd.spd||8)*0.075);
    POST.mAO.uniforms.tt.value=CIN.cloudT;
  }

  // Wet-ground sheen during & right after rain/storm
  const wk=(G.wx&&G.wx.k)||'clear',wetTarget=(wk==='rain'||wk==='storm')?1:0;
  CIN.wet+=(wetTarget-CIN.wet)*Math.min(1,dt*(wetTarget?.45:.022));
  if(typeof TERRAIN!=='undefined'&&TERRAIN&&TERRAIN.material){
    if(CIN.terrainRef!==TERRAIN){
      CIN.terrainRef=TERRAIN;
      if(typeof TERRAIN.material.roughness==='number')CIN.baseRough=TERRAIN.material.roughness;
      if(typeof TERRAIN.material.metalness==='number')CIN.baseMetal=TERRAIN.material.metalness;
    }
    if(typeof TERRAIN.material.roughness==='number')TERRAIN.material.roughness=Math.max(.32,CIN.baseRough-CIN.wet*.42);
    if(typeof TERRAIN.material.metalness==='number')TERRAIN.material.metalness=Math.min(.28,CIN.baseMetal+CIN.wet*.16);
  }

  // Update falling helos, pilot chutes, sinking ships, startled birds
  for(let i=CIN.spins.length-1;i>=0;i--){
    const s=CIN.spins[i];s.t+=dt;s.vh-=28*dt;s.h+=s.vh*dt;s.x+=s.vx*dt;s.y+=s.vz*dt;
    s.m.position.set(s.x,s.h,s.y);s.m.rotation.y+=dt*8.5;s.rot.rotation.y+=dt*14;
    if(Math.random()<.5)part({x:s.x,y:s.y,h:s.h,c:[.18,.18,.18],s:rnd(5,9),g:6,d:.7,a:.6,prio:0});
    if(s.h<=groundH(s.x,s.y)+1||s.t>=s.d){SCN.remove(s.m);CIN.spins.splice(i,1);if(typeof boomFX==='function')boomFX(s.x,s.y,16,false,2);}
  }
  for(let i=CIN.chutes.length-1;i>=0;i--){
    const c=CIN.chutes[i];c.t+=dt;c.h-=11*dt;
    const sw=Math.sin(c.t*2.6+c.ph);
    c.m.position.set(c.x+sw*5,c.h,c.y+Math.cos(c.t*1.8+c.ph)*3);c.m.rotation.z=sw*.28;
    if(c.h<=groundH(c.x,c.y)+1||c.t>=c.d){SCN.remove(c.m);CIN.chutes.splice(i,1);}
  }
  for(let i=CIN.ships.length-1;i>=0;i--){
    const s=CIN.ships[i];s.t+=dt;const u=s.t/s.d;
    s.m.position.y=s.y0-u*u*12;s.m.rotation.z=s.tilt*u;s.m.rotation.x=u*.18;
    if(s.t>=s.d){SCN.remove(s.m);CIN.ships.splice(i,1);}
  }
  for(let i=CIN.birds.length-1;i>=0;i--){
    const b=CIN.birds[i];b.t+=dt;
    const p=b.m.position;p.x+=b.vx*dt;p.z+=b.vz*dt;p.y+=b.vh*dt*(1-b.t/b.d*.6);
    b.m.rotation.y=Math.atan2(b.vx,b.vz);b.m.scale.x=.65+Math.abs(Math.sin(b.t*14+b.ph))*.75;
    if(b.t>=b.d){SCN.remove(b.m);CIN.birds.splice(i,1);}
  }

  // Match souvenir rings (HQ / Strike Center / Fortress destroyed)
  for(let i=0;i<CIN.souvenirs.length;i++){
    const sv=CIN.souvenirs[i];
    let o=CIN.souvPool[i];
    if(!o){
      const m=new THREE.Mesh(_cinGeo('ring'),_cinMat(0xff9b42,.38,true));
      m.rotation.x=-Math.PI/2;m.userData.noDepth=true;SCN.add(m);
      o={m};CIN.souvPool.push(o);
    }else if(o.m.parent!==SCN)SCN.add(o.m);
    o.m.visible=!low;o.m.position.set(sv.x,groundH(sv.x,sv.y)+.85,sv.y);
    o.m.scale.setScalar(sv.kind==='hq'?36:26);
  }

  // Night base searchlights & pulsing red emergency beacons on Low Power / disabled electronics
  const isNight=typeof todLvl==='function'&&todLvl()===2;
  const pwLow=!!(G.battle&&typeof pwView==='function'&&pwView().low);
  let bi=0,li=0,lzi=0,ni=0;
  if(!low&&G.ents&&typeof OBJ!=='undefined'){
    const ents=G.ents;
    for(let i=0;i<ents.length;i++){
      const e=ents[i];if(e.dead||e.inTun||!e.vis)continue;
      const o=OBJ.get(e.id);if(!o||!o.visible)continue;
      const tNow=G.t||0;

      // Laser-designator sky beams tinted by nearest marking faction
      if(e.mark>tNow&&lzi<4&&inView(e.x,e.y,.15)){
        let lz=CIN.laserPool[lzi++];
        if(!lz){
          const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,220,0)]);
          const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:0x42ffa4,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false}));
          m.userData.noDepth=true;SCN.add(m);lz={m};CIN.laserPool.push(lz);
        }else if(lz.m.parent!==SCN)SCN.add(lz.m);
        const mkT=G.teams&&G.teams[ME],mkF=(mkT&&mkT.fac)||'';
        lz.m.material.color.setHex(mkF==='CN'?0x36f0ff:(mkF==='RU'||mkF==='IR'||mkF==='RS'||mkF==='DW'||mkF==='RV'||mkF==='OB')?0xffb438:0x42ffa4);
        lz.m.visible=true;lz.m.position.set(e.x,o.position.y+2,e.y);
      }

      if(e.isB){
        const bFac=(G.teams&&G.teams[e.team]&&G.teams[e.team].fac)||'';
        const isResB=bFac==='OB'||bFac==='RS'||bFac==='DW'||bFac==='RV';
        // Night searchlights at HQ, Airfield, SAM tinted per region
        if(isNight&&li<6&&(e.kind==='hq'||e.kind==='airfield'||e.kind==='sam')&&!(e.dis>tNow)&&inView(e.x,e.y,.25)){
          let bm=CIN.beamPool[li++];
          if(!bm){
            const g=_cinGeo('cone'),mt=_cinMat(0xffe9b8,.08,true);
            const m=new THREE.Mesh(g,mt);m.scale.set(18,165,18);m.geometry=g;m.userData.noDepth=true;SCN.add(m);
            bm={m};CIN.beamPool.push(bm);
          }else if(bm.m.parent!==SCN)SCN.add(bm.m);
          const bCol=bFac==='IL'?0xf2f8ff:(bFac==='US'||bFac==='CN'||bFac==='JP'||bFac==='KR'||bFac==='SA'||bFac==='AE')?0xcde8ff:(bFac==='RU'||bFac==='KP'||bFac==='UA')?0xffbe64:0xff9642;
          bm.m.material=_cinMat(bCol,isResB?.055:.085,true);
          bm.m.visible=true;
          const sw=Math.sin(now*.7+e.id*1.7)*.45;
          bm.m.position.set(e.x,o.position.y+82,e.y);bm.m.rotation.set(.28,now*.35+e.id,sw);
        }
        // Victory HQ banner + flare volley (no anthems)
        if(G.over&&e.kind==='hq'&&typeof ally==='function'&&ally(e.team,ME)&&Math.random()<dt*1.8&&inView(e.x,e.y,.3)){
          const tCol=new THREE.Color((G.teams[e.team]&&G.teams[e.team].color)||'#f2c94c');
          part({x:e.x+rnd(-18,18),y:e.y+rnd(-18,18),h:o.position.y+28,vx:rnd(-18,18),vy:rnd(-18,18),vh:rnd(88,140),f:.35,grav:1,add:true,c:[tCol.r*2.8+.4,tCol.g*2.8+.4,tCol.b*2.8+.4],s:rnd(4,6.5),d:1.35,a:.92,prio:0});
        }
        // Pulsing red emergency beacon when Low Power or EMP-disabled
        const elec=e.kind==='sam'||e.kind==='turret'||e.kind==='uplink'||e.kind==='idome'||e.kind==='radar'||e.kind==='airfield';
        if(elec&&(e.dis>tNow||(pwLow&&e.team===ME))&&bi<10&&inView(e.x,e.y,.2)){
          let bc=CIN.beacPool[bi++];
          if(!bc){
            const m=new THREE.Mesh(_cinGeo('sph'),_cinMat(0xff2820,.9,true));
            m.scale.setScalar(4.2);m.userData.noDepth=true;SCN.add(m);bc={m};CIN.beacPool.push(bc);
          }else if(bc.m.parent!==SCN)SCN.add(bc.m);
          const pulse=.45+.55*Math.sin(now*7+e.id);
          bc.m.visible=pulse>.25;bc.m.position.set(e.x,o.position.y+(e.size||36)*.45,e.y);bc.m.scale.setScalar(3.2+pulse*2.6);
        }
        // Radar rotation speed by bloc (phased-array slow sweep vs spinning legacy lattice dish)
        const P=o.userData.parts;if(P&&(P.radar||P.dish)){
          const rd=P.radar||P.dish,fastD=bFac==='RU'||bFac==='KP'||bFac==='IR'||isResB;
          if(!(e.dis>tNow)&&!(pwLow&&e.team===ME))rd.rotation.y+=dt*(fastD?2.6:1.25);
        }
      }else{
        // Unit body language micro-animations (never touches SOLB instanced batches)
        const P=o.userData.parts,uFac=(G.teams&&G.teams[e.team]&&G.teams[e.team].fac)||'';
        if(P&&e.s){
          // Faction driving gait: stabilized western armor vs heavy diesel brake-rock vs agile technical body-roll + KR/JP firing crouch
          const lp=CIN.lastPos.get(o);
          if(lp){
            const vx=(o.position.x-lp.x)/Math.max(.016,dt),vz=(o.position.z-lp.z)/Math.max(.016,dt);
            const spd=Math.hypot(vx,vz),dv=spd-(lp.spd||0);
            const curY=o.rotation.y||0,dyaw=lp.y!=null?Math.atan2(Math.sin(curY-lp.y),Math.cos(curY-lp.y)):0;
            const stab=uFac==='US'||uFac==='DE'||uFac==='KR'||uFac==='JP'||uFac==='GB'||uFac==='FR'||uFac==='IL';
            const heavy=uFac==='RU'||uFac==='KP'||uFac==='IR'||uFac==='IN'||uFac==='PK';
            const tech=(uFac==='DW'||uFac==='OB'||uFac==='RS'||uFac==='RV')&&(e.kind==='jeep'||e.kind==='raidlead'||e.kind==='atgm');
            const pGain=stab?0.0014:heavy?0.0038:tech?0.0032:0.0026,pLim=stab?.055:heavy?.11:.09;
            let wantPitch=Math.max(-pLim,Math.min(pLim,-dv*pGain));
            if((uFac==='KR'||uFac==='JP')&&e.s.cls==='tank'&&typeof ULF!=='undefined'&&ULF.recoil&&ULF.recoil.has(o))wantPitch-=.045;
            lp.p=(lp.p||0)+(wantPitch-(lp.p||0))*Math.min(1,dt*(stab?9:5.5));
            const wantRoll=tech?Math.max(-.09,Math.min(.09,dyaw*spd*0.0014)):0;
            lp.r=(lp.r||0)+(wantRoll-(lp.r||0))*Math.min(1,dt*6);
            if(P.hull){P.hull.rotation.x=lp.p;if(tech||Math.abs(lp.r)>.001)P.hull.rotation.z=lp.r;}
            // Idle turret ±20° overwatch scan when stationary and without target
            if(P.turret&&spd<3&&!e.target&&e.s.dom==='ground'&&e.s.cls!=='inf'){
              P.turret.rotation.y+=Math.sin(now*.55+e.id*1.3)*.0022;
            }
            // Victory celebration barrel elevation & flares
            if(G.over&&typeof ally==='function'&&ally(e.team,ME)&&P.turret){
              P.turret.rotation.x=-.22;
              if(Math.random()<dt*.22&&inView(e.x,e.y,.2))part({x:e.x,y:e.y,h:o.position.y+12,vx:rnd(-8,8),vy:rnd(-8,8),vh:rnd(55,95),add:true,c:[2.8,2.2,.6],s:3.2,d:.85,a:.9,prio:0});
            }
            lp.x=o.position.x;lp.z=o.position.z;lp.spd=spd;lp.y=curY;
          }else{
            CIN.lastPos.set(o,{x:o.position.x,z:o.position.z,spd:0,p:0,r:0,y:o.rotation.y||0});
          }
          // Drone terminal dive pitch
          if(e.s.cls==='drone'&&e.target&&!e.target.dead){
            const dd=Math.hypot(e.target.x-e.x,e.target.y-e.y);
            if(dd<110)o.rotation.x=.38;
          }
          // Exposed decoy wind-wobble
          if(e.s.fake&&e.exp)o.rotation.z=Math.sin(now*3.4+e.id)*.07;
          // Supply Truck cargo indicator (visible when carrying supplies)
          if(e.kind==='truck'&&P.cargo)P.cargo.visible=(e.load||0)>0;
        }
        // Night vehicle headlights (+X forward frame: cos(fwd), -sin(fwd)) & ship nav lights
        if(isNight&&ni<16&&e.s&&e.s.dom!=='air'&&inView(e.x,e.y,.15)){
          let lt=CIN.lightPool[ni++];
          if(!lt){
            const m=new THREE.Mesh(_cinGeo('sph'),_cinMat(0xfff1c4,.85,true));
            m.scale.setScalar(2.4);m.userData.noDepth=true;SCN.add(m);lt={m};CIN.lightPool.push(lt);
          }else if(lt.m.parent!==SCN)SCN.add(lt.m);
          const fwd=o.rotation.y||0,off=(e.s.r||12)*.7,fx=Math.cos(fwd)*off,fz=-Math.sin(fwd)*off;
          lt.m.visible=true;
          if(e.s.dom==='naval'){
            lt.m.material=_cinMat((e.id&1)?0xff2e2a:0x2cff68,.9,true);
            lt.m.position.set(e.x+fx,o.position.y+5,e.y+fz);
          }else if(uFac==='US'||uFac==='IL'||uFac==='GB'){
            lt.m.material=_cinMat(0x7a9cff,.48,true); // dim IR blackout slit-lights
            lt.m.position.set(e.x+fx,o.position.y+4,e.y+fz);
          }else if(uFac==='CN'||uFac==='SA'||uFac==='AE'||uFac==='JP'||uFac==='KR'){
            lt.m.material=_cinMat(0xebf7ff,.92,true); // crisp white LED
            lt.m.position.set(e.x+fx,o.position.y+4,e.y+fz);
          }else if(uFac==='DW'||uFac==='OB'||uFac==='RS'||uFac==='RV'){
            const flick=Math.sin(now*14+e.id*5)>-.35;
            lt.m.visible=flick;
            lt.m.material=_cinMat(0xffa644,.52,true); // asymmetric dim amber
            lt.m.position.set(e.x+fx+Math.sin(fwd)*2.2,o.position.y+3.8,e.y+fz+Math.cos(fwd)*2.2);
          }else{
            lt.m.material=_cinMat(0xffe08a,.82,true); // warm halogen (RU/KP/IN/PK/etc.)
            lt.m.position.set(e.x+fx,o.position.y+4,e.y+fz);
          }
        }
      }
    }
  }
  for(let i=li;i<CIN.beamPool.length;i++)CIN.beamPool[i].m.visible=false;
  for(let i=bi;i<CIN.beacPool.length;i++)CIN.beacPool[i].m.visible=false;
  for(let i=lzi;i<CIN.laserPool.length;i++)CIN.laserPool[i].m.visible=false;
  for(let i=ni;i<CIN.lightPool.length;i++)CIN.lightPool[i].m.visible=false;

  // Dashed placement synergy lines when placing Generator/Depot/SAM/Tunnel
  _cinUpdateSynergy();
}

function _cinUpdateSynergy(){
  let si=0;
  const pl=G&&G.place;
  if(pl&&typeof hoverXY!=='undefined'&&hoverXY&&G.ents){
    const k=pl,hx=hoverXY[0],hy=hoverXY[1],gh=groundH(hx,hy)+3.5;
    const match=(e)=>{
      if(e.dead||!e.isB||e.team!==ME)return false;
      if(k==='gen')return e.kind==='sam'||e.kind==='uplink'||e.kind==='turret'||e.kind==='airfield';
      if(k==='depot')return e.kind==='factory'||e.kind==='barracks';
      if(k==='sam'||k==='idome')return e.kind==='hq'||e.kind==='uplink'||e.kind==='factory';
      if(k==='tunnel')return e.kind==='tunnel'||e.kind==='fort';
      return false;
    };
    if(!CIN.synMat)CIN.synMat=new THREE.LineDashedMaterial({color:0x66e0ff,dashSize:9,gapSize:6,transparent:true,opacity:.72,depthTest:false});
    for(let i=0;i<G.ents.length&&si<6;i++){
      const e=G.ents[i];if(!match(e))continue;
      if(Math.hypot(e.x-hx,e.y-hy)>460)continue;
      let ln=CIN.synLines[si];
      if(!ln){
        const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3()]);
        ln=new THREE.Line(g,CIN.synMat);ln.userData.noDepth=true;SCN.add(ln);CIN.synLines.push(ln);
      }else if(ln.parent!==SCN)SCN.add(ln);
      const pos=ln.geometry.attributes.position.array;
      pos[0]=hx;pos[1]=gh;pos[2]=hy;pos[3]=e.x;pos[4]=groundH(e.x,e.y)+4;pos[5]=e.y;
      ln.geometry.attributes.position.needsUpdate=true;ln.computeLineDistances();ln.visible=true;si++;
    }
  }
  for(let i=si;i<CIN.synLines.length;i++)CIN.synLines[i].visible=false;
}

// Install cleanly by wrapping fxUpdate (runs once per frame after all modules have loaded)
if(typeof fxUpdate==='function'){
  const _fxu=fxUpdate;
  fxUpdate=function(dt){_fxu.apply(this,arguments);try{_cinTick(dt);}catch(_){}};
}
_cinHookFX();

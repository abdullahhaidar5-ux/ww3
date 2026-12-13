/* ---------- Battlefield visuals: wounded soldiers + red-cross icons, damaged-building smoke and collapse dust, the dam, the flood ----------
   (sim: 03f-battlefield.js). Everything is cheap: wounded are two small instanced meshes + one Points layer for the icons (so
   they stay readable from high up), damaged buildings only emit a few smoke / flame puffs a second while on screen, the dam is
   a handful of meshes built once, the flood is ONE translucent mesh rebuilt a few times a second while water is up. No cubes:
   bodies and rocks are blobs, the dam is an arch. */
const BFX={wb:null,wh:null,wp:null,wtex:null,wg:null,wT:0,wIds:[],wVis:[],wLen:-1,wNp:-1,wBk:-1,civ:new Set(),civG:null,dam:[],damG:null,fl:null,flG:null,flT:0,wt:0,brk:[],ramps:new Map(),rolls:new Map(),_rg:null};
function bfIconTex(){if(BFX.wtex)return BFX.wtex;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');
  x.fillStyle='rgba(0,0,0,.55)';x.beginPath();x.arc(32,32,30,0,6.283);x.fill();x.fillStyle='#f4f4f0';x.beginPath();x.arc(32,32,26,0,6.283);x.fill();
  x.fillStyle='#d62a22';x.fillRect(27,13,10,38);x.fillRect(13,27,38,10);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;BFX.wtex=t;return t;}
function bfWoundInit(){if(BFX.wg===G&&BFX.wb)return;for(const k of ['wb','wh','wp'])if(BFX[k]){SCN.remove(BFX[k]);if(BFX[k].geometry)BFX[k].geometry.dispose();BFX[k]=null;}
  const geo=new THREE.IcosahedronGeometry(1,1),mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0});
  for(const k of ['wb','wh']){const m=new THREE.InstancedMesh(geo,mat,96);m.count=0;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.setColorAt(0,new THREE.Color(1,1,1));SCN.add(m);BFX[k]=m;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(96*3),3));
  const p=new THREE.Points(g,new THREE.PointsMaterial({map:bfIconTex(),size:24,sizeAttenuation:false,transparent:true,depthTest:false,depthWrite:false,alphaTest:.05}));p.frustumCulled=false;p.renderOrder=40;p.visible=false;SCN.add(p);BFX.wp=p;BFX.wg=G;BFX.wT=0;BFX.wIds.length=0;BFX.wVis.length=0;BFX.wLen=-1;BFX.wNp=-1;BFX.wBk=-1;}
const _bq=new THREE.Quaternion(),_be=new THREE.Euler(),_bp=new THREE.Vector3(),_bs=new THREE.Vector3(),_bm=new THREE.Matrix4(),_bc=new THREE.Color(),_bc2=new THREE.Color(),_bcMud=new THREE.Color(.24,.22,.15),_bcHead=new THREE.Color(.55,.42,.33),_bcDam=new THREE.Color(.36,.3,.26),_bfN=[];
function bfWoundTick(dt){const L=G.wnd;if(!L||!L.length){if(BFX.wp)BFX.wp.visible=false;if(BFX.wb){BFX.wb.count=0;BFX.wh.count=0;BFX.wb.visible=BFX.wh.visible=false;}BFX.wIds.length=0;BFX.wVis.length=0;BFX.wLen=0;BFX.wNp=0;BFX.wBk=-1;return;}
  bfWoundInit();
  BFX.wT-=dt;if(BFX.wT>0&&BFX.wLen===L.length)return;BFX.wT=.2;BFX.wLen=L.length;
  const vis=BFX.wVis;vis.length=0;let chg=false;
  for(let i=0;i<L.length&&vis.length<96;i++){const w=L[i];
    if(MODE!=='client'&&!ally(w.team,ME)){let seen=false;const nb=typeof nearby==='function'?nearby(w.x,w.y,230,_bfN):G.ents;for(let j=0;j<nb.length;j++){const e=nb[j];if(e.team===ME&&!e.dead&&!e.isB&&(e.x-w.x)**2+(e.y-w.y)**2<230*230){seen=true;break;}}if(!seen)continue;}
    if(!chg&&BFX.wIds[vis.length]!==w.id)chg=true;
    vis.push(w);}
  if(vis.length!==BFX.wIds.length)chg=true;
  const n=vis.length;
  if(chg){
    BFX.wIds.length=n;
    for(let i=0;i<n;i++){const w=vis[i];BFX.wIds[i]=w.id;
      const gy=groundH(w.x,w.y),T=G.teams[w.team],yaw=(w.id*2.399)%6.283;if(T&&T.color)_bc.set(T.color);else _bc.set('#6b705a');
      _be.set(0,yaw,0);_bq.setFromEuler(_be);_bp.set(w.x,gy+1.1,w.y);_bs.set(5.6,1.5,2.3);_bm.compose(_bp,_bq,_bs);BFX.wb.setMatrixAt(i,_bm);BFX.wb.setColorAt(i,_bc2.copy(_bc).multiplyScalar(.3).lerp(_bcMud,.55));
      _bp.set(w.x+Math.cos(yaw)*-5.6,gy+1.7,w.y+Math.sin(-yaw)*-5.6);_bs.set(1.9,1.7,1.9);_bm.compose(_bp,_bq,_bs);BFX.wh.setMatrixAt(i,_bm);BFX.wh.setColorAt(i,_bcHead);}
    BFX.wb.count=BFX.wh.count=n;BFX.wb.visible=BFX.wh.visible=n>0;
    if(n>0){fxUpd(BFX.wb.instanceMatrix,n*16);fxUpd(BFX.wh.instanceMatrix,n*16);if(BFX.wb.instanceColor)fxUpd(BFX.wb.instanceColor,n*3);if(BFX.wh.instanceColor)fxUpd(BFX.wh.instanceColor,n*3);}}
  let np=0,bk=0;
  for(let i=0;i<n;i++){const w=vis[i],al=ally(w.team,ME),left=Math.max(0,w.until-G.t),blink=al&&left<10&&((G.t*(left<5?5:3))%1)<.45;
    if(!blink){np++;}else{bk=(bk*31+(i+1))|0;}}
  if(chg||np!==BFX.wNp||bk!==BFX.wBk){BFX.wNp=np;BFX.wBk=bk;const P=BFX.wp.geometry.attributes.position;let k=0;
    for(let i=0;i<n;i++){const w=vis[i],al=ally(w.team,ME),left=Math.max(0,w.until-G.t),blink=al&&left<10&&((G.t*(left<5?5:3))%1)<.45;
      if(!blink){P.setXYZ(k,w.x,groundH(w.x,w.y)+16,w.y);k++;}}
    if(k>0)fxUpd(P,k*3);BFX.wp.geometry.setDrawRange(0,k);BFX.wp.visible=k>0;}}

/* ---------- damaged buildings: smoke, flames, collapse dust ---------- */
function bfDust(x,y,h,big){const k=big?1:.6,hh=Math.min(70,(h||30)*.5);for(let i=0;i<Math.round(26*k);i++){const a=Math.random()*6.283,v=rnd(6,big?34:20);
    part({x:x+rnd(-14,14),y:y+rnd(-14,14),h:rnd(2,hh),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(4,16),rise:rnd(2,9),c:[.66,.6,.5],s:rnd(20,44),g:1.5,d:rnd(1.0,1.7),a:.62,f:.5});}}
function bfCivTick(dt){if(!G.civ)return;if(BFX.civG!==G){BFX.civG=G;BFX.civ.clear();for(const c of G.civ)if(c.stg>0&&!c.dead)BFX.civ.add(c);}
  for(const c of BFX.civ){if(c.dead){BFX.civ.delete(c);continue;}if(!inView(c.x,c.y,.25))continue;const st=c.stg|0,h=Math.min(60,(c.h||30)*.8)+groundH(c.x,c.y);
    if(c._ft==null)c._ft=G.t;
    const fk=st>1?Math.max(0,Math.min(1,(11-(G.t-c._ft))/2.2)):0,sk=Math.max(0,Math.min(1,((st>1?11.5:7.5)-(G.t-c._ft))/2.2));
    if(sk>0&&Math.random()<dt*(st>1?9:3)*sk){if(st>1)part({x:c.x+rnd(-12,12),y:c.y+rnd(-12,12),h:h+rnd(2,8),vx:rnd(-3,3),vy:rnd(-3,3),vh:rnd(6,12),rise:rnd(16,28),c:C_DARK,c2:C_SOOT,ck:.75,s:rnd(10,20),g:5,d:rnd(.95,1.6),a:.86*sk,fxk:1});
      else part({x:c.x+rnd(-12,12),y:c.y+rnd(-12,12),h:h+rnd(-4,3),vx:rnd(-3,3),vy:rnd(-3,3),vh:rnd(6,12),rise:rnd(14,26),c:[.38,.37,.35],s:rnd(10,20),g:5,d:rnd(.75,1.3),a:.38*sk});}
    if(fk>0&&Math.random()<dt*7*fk)part({x:c.x+rnd(-10,10),y:c.y+rnd(-10,10),h:h+rnd(-2,4),vx:rnd(-2,2),vy:rnd(-2,2),rise:rnd(14,24),add:true,c:Math.random()<.5?[3.2,1.25,.28]:[3.5,1.95,.65],s:rnd(6,12)*(.5+.5*fk),g:-3,d:rnd(.35,.75),a:.95*fk});}}
/* ---------- the dam and the flood ---------- */
function bfDamBuild(){if(BFX.damG===G)return;for(const o of BFX.dam)SCN.remove(o.g);BFX.dam=[];BFX.damG=G;if(!G.dams)return;
  const conc=typeof bkMat==='function'?bkMat('concrete','#9c9a92',7).clone():new THREE.MeshStandardMaterial({color:0x9c9a92,roughness:.96,metalness:0});conc.side=THREE.DoubleSide;conc.roughness=.96;
  for(const d of G.dams){const g=new THREE.Group(),R=d.w*1.5,half=Math.asin(Math.min(.98,d.w/R)),H=36,y0=WL-14;
    const arc=(a0,a1,r,h,y,mat)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,18,1,true,a0,a1-a0),mat);m.position.set(0,y+h/2,-R);m.castShadow=true;m.receiveShadow=true;return m;};
    // the cylinder's angle 0 points to +z; the arc is centred on 0 and bulges toward +z (upstream)
    const parts={l:arc(-half,-half/3,R,H,y0,conc),m:arc(-half/3,half/3,R,H,y0,conc),r:arc(half/3,half,R,H,y0,conc)};
    const para=new THREE.MeshStandardMaterial({color:0x6e6c66,roughness:.9,side:THREE.DoubleSide});
    const crest=arc(-half,half,R+1.6,3,y0+H-1,para);
    const back=arc(-half,half,R-7,H-2,y0,conc);   // the downstream face, so the wall has thickness
    const walk=new THREE.Mesh(new THREE.RingGeometry(R-7,R+1.6,24,1,-Math.PI/2-half,half*2),para);walk.rotation.x=-Math.PI/2;walk.position.set(0,y0+H+.5,-R);
    g.add(parts.l,parts.m,parts.r,crest,back,walk);
    // DE-BLOCK slice 8: spillway gates, buttress ribs on the downstream face, road lamps/rail on the crest, wet stain at the base
    try{const dk=new THREE.MeshStandardMaterial({color:0x2a2c2e,roughness:.5,metalness:.5}),ct=new THREE.MeshStandardMaterial({color:0x8a8880,roughness:.95}),wet=new THREE.MeshStandardMaterial({color:0x4d4a42,roughness:.6,transparent:true,opacity:.55});
     const pl=(a,r,y,w,h,dd,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(w,h,dd),m);q.position.set(Math.sin(a)*r,y,-R+Math.cos(a)*r);q.rotation.y=a;q.castShadow=true;g.add(q);return q;};
     for(let k=-3;k<=3;k++){const a=k*half*.26;pl(a,R+1.2,y0+H-6,7,9,1.6,dk);pl(a,R+1.2,y0+H+1.8,8,2,2.4,ct);}   // spillway gates + piers
     for(let k=-5;k<=5;k++){const a=k*half*.19;pl(a,R-7.4,y0+H*.5,2.4,H-2,2.2,ct);}   // buttresses
     for(let k=-9;k<=9;k++){const a=k*half*.105;const q=pl(a,R+1.4,y0+H+3.2,.5,2.2,.5,dk);if(k%3===0){pl(a,R-1.2,y0+H+7,.35,7,.35,dk);pl(a,R-1.2,y0+H+10.4,1.8,.5,.9,dk);}}
     const sw=new THREE.Mesh(new THREE.CylinderGeometry(R-7.3,R-7.3,5,18,1,true,-half,half*2),wet);sw.position.set(0,y0+2.5,-R);g.add(sw);}catch(_e){}
    const rk=rockGeo(41+d.i,1,.8,.4),rm=new THREE.MeshStandardMaterial({color:0x7d776a,roughness:1});
    for(const s of [-1,1]){const b=new THREE.Mesh(rk,rm);b.position.set(s*d.w*.97,y0+H*.5,-R+R*Math.cos(half*.98));b.scale.set(26,H*.7,22);g.add(b);}
    const tw=new THREE.Mesh(new THREE.CylinderGeometry(5,6.4,24,10),new THREE.MeshStandardMaterial({color:0xb7b3a6,roughness:.9}));tw.position.set(-d.w*.8,y0+H+10,-R+R*Math.cos(half*.8)-4);g.add(tw);
    const rf=new THREE.Mesh(new THREE.ConeGeometry(7.4,7,10),new THREE.MeshStandardMaterial({color:0x7a3b2c,roughness:.9}));rf.position.set(tw.position.x,tw.position.y+15,tw.position.z);g.add(rf);
    const nx=-d.ty,ny=d.tx,ux=-d.dir*d.tx,uy=-d.dir*d.ty;   // chord along the river's normal, bulge upstream
    g.matrixAutoUpdate=false;const gy=0;g.matrix.makeBasis(new THREE.Vector3(nx,0,ny),new THREE.Vector3(0,1,0),new THREE.Vector3(ux,0,uy)).setPosition(d.x,gy,d.y);
    SCN.add(g);BFX.dam.push({g,d,parts,mat:conc,col:new THREE.Color(0x9c9a92),brk:false});}}
function bfDamTick(dt){if(!G.dams)return;bfDamBuild();
  for(const o of BFX.dam){const d=o.d;o.mat.color.copy(o.col).lerp(_bcDam,1-Math.max(0,d.hp)/d.max).multiplyScalar(d.dead?.85:1);
    if(d.dead&&!o.brk){o.brk=true;o.parts.m.visible=false;}
    if(d.dead&&G.t-d.t0<22&&inView(d.x,d.y,.5)){const q=G.t-d.t0,jets=Math.max(0,1-q/22);   // the breach: a roaring jet of white water and spray
      if(Math.random()<dt*40*jets)part({x:d.x+rnd(-14,14),y:d.y+rnd(-14,14)-d.dir*d.ty*6,h:rnd(2,16),vx:d.dir*d.tx*rnd(40,90),vy:d.dir*d.ty*rnd(40,90),vh:rnd(4,18),rise:rnd(0,6),c:[.86,.9,.94],s:rnd(10,20),g:8,d:rnd(1,2),a:.7,f:.4});}}}
function bfFloodInit(){if(BFX.flG===G&&BFX.fl)return BFX.fl;if(BFX.fl){SCN.remove(BFX.fl);BFX.fl.geometry.dispose();}const MAXQ=14000,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(MAXQ*12),3));g.setAttribute('color',new THREE.BufferAttribute(new Float32Array(MAXQ*16),4));
  const idx=new Uint32Array(MAXQ*6);for(let q=0;q<MAXQ;q++){const b=q*4;idx.set([b,b+1,b+2,b,b+2,b+3],q*6);}g.setIndex(new THREE.BufferAttribute(idx,1));
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,fog:true}));m.frustumCulled=false;m.renderOrder=3;m.visible=false;SCN.add(m);BFX.fl=m;BFX.flG=G;return m;}
function bfFloodTick(dt){const D=G.dams;let active=false;if(D)for(const d of D)if(d.dead&&!d.fin&&d.fc&&G.t-d.t0<FL_RISE+FL_HOLD+FL_FALL+1){active=true;break;}
  if(!active){if(BFX.fl&&BFX.fl.visible){BFX.fl.visible=false;}return;}
  BFX.flT-=dt;if(BFX.flT>0&&BFX.fl&&BFX.fl.visible)return;BFX.flT=.3;
  bfFloodInit();
  const P=BFX.fl.geometry.attributes.position,C=BFX.fl.geometry.attributes.color,M=G.map;let q=0;const S=CELL/2,tm=G.t;
  for(const d of D){if(!d.dead||d.fin||!d.fc)continue;const lv=damLevel(d),fr=damFront(d);if(lv<=0)continue;
    for(const k of d.fc.keys()){const c=d.fc.get(k),cx0=(k%GW)*CELL,cy0=((k/GW)|0)*CELL;if(c[0]>fr+10)continue;
      for(let a=0;a<2;a++)for(let b=0;b<2;b++){if(q>=14000)break;const x=cx0+a*S,y=cy0+b*S,e=M.edge(x+S/2,y+S/2);if(e>6)continue;   // river cells are already water
        const f=Math.max(0,Math.min(1,(e+FL_EXTRA*lv)/40))*Math.max(0,Math.min(1,(fr-c[0])/120));if(f<.04)continue;
        const al=Math.min(.82,f*1.1);for(let v=0;v<4;v++){const vx=x+(v===1||v===2?S:0),vy=y+(v>=2?S:0),h=Math.max(groundH(vx,vy),WL)+1.2+f*1.6+Math.sin(tm*2.1+vx*.05+vy*.04)*.35*f;P.setXYZ(q*4+v,vx,h,vy);
          C.setXYZW(q*4+v,.06+.02*Math.sin(vx*.03+tm),.11,.115,al);}q++;}}}
  BFX.fl.geometry.setDrawRange(0,q*6);P.needsUpdate=true;C.needsUpdate=true;BFX.fl.visible=q>0;}
function bfWeldTick(e,gh,dt){if(!e||e.built>=1||e.stall||!inView(e.x,e.y,.25))return;
  const rim=gh+Math.max(4,(BH[e.kind]||20)*e.built),r=(e.size||40)*.44,t=G.t*1.4+e.id*1.7;
  for(let s=0;s<2;s++){const u=(t+s*.48)%4,sd=u|0,f=(u%1)*2-1;
    const wx=e.x+(sd===0?r:sd===1?-r:f*r),wy=e.y+(sd===2?r:sd===3?-r:f*r);
    if(Math.random()<dt*14){
      part({x:wx,y:wy,h:rim,add:true,c:[2.8,3.4,4.0],s:rnd(3.0,5.2),d:rnd(.06,.11),a:.95});
      const n=3+(Math.random()*3|0);for(let q=0;q<n;q++)part({x:wx+rnd(-1.5,1.5),y:wy+rnd(-1.5,1.5),h:rim,vx:rnd(-56,56),vy:rnd(-56,56),vh:rnd(18,74),f:.55,grav:1,bounce:1,add:true,c:C_SPARK,s:rnd(1.3,2.1),d:rnd(.28,.68),a:.92});
      if(Math.random()<.5&&typeof mlight==='function')mlight(wx,wy,rim,1.45,105);}
    if(Math.random()<dt*3.2)part({x:wx+rnd(-3,3),y:wy+rnd(-3,3),h:rim+1,vx:rnd(-7,7),vy:rnd(-7,7),rise:rnd(10,18),c:C_DUST,s:rnd(4,7),g:8,d:rnd(.6,1.1),a:.34});}}
function bfFxTick(dt){if(!G||!SCN||!G.terrain)return;if(BFX._rg!==G){BFX._rg=G;BFX.ramps.clear();BFX.rolls.clear();}try{bfWoundTick(dt);}catch(e){}try{bfCivTick(dt);}catch(e){}try{bfDamTick(dt);bfFloodTick(dt);}catch(e){}try{bfView(dt);}catch(e){}}
// effect handlers (host and clients both run these; the state itself comes from the sim / the snapshot)
(function(){const civd0=FXH.civd;let _cvDT=0,_cvDN=0;
  FXH.civd=function(i,q){civd0(i,q);const c=G.civ&&G.civ[i];if(!c)return;BFX.civ.delete(c);const dn=performance.now();if(dn-_cvDT>25){_cvDT=dn;_cvDN=0;}if(++_cvDN<=3)try{bfDust(c.x,c.y,c.h,true);}catch(_){}};
  FXH.civs=function(i,s){const c=G.civ&&G.civ[i];if(!c)return;c.stg=s;c._ft=G.t;BFX.civ.add(c);try{bfDust(c.x,c.y,c.h,false);if(typeof chunks==='function')chunks(c.x,c.y,26,'#cfc6b2',10);}catch(_){}};
  FXH.rubc=function(i){const c=G.civ&&G.civ[i];if(!c)return;if(MODE==='client'){c.clr=1;rubSync();}G.civDirty=true;try{bfDust(c.x,c.y,20,false);}catch(_){}};
  FXH.dam=function(i,x,y){const d=G.dams&&G.dams[i];if(MODE==='client'&&d&&!d.dead){d.dead=true;d.t0=G.t;}try{FXH.boom(x|0,y|0,64,1);if(typeof chunks==='function')chunks(x,y,60,'#a8a59b',24);}catch(_){}};
  FXH.ramp=function(id,x,y){BFX.ramps.set(id,performance.now()+4800);
    if(!inView(x,y,.2))return;const e=G&&G.byId&&G.byId.get(id),a=e?(e.va??e.ang??0):0,bx=x+Math.cos(a)*26,by=y+Math.sin(a)*26,gh=Math.max(typeof WL==='number'?WL:0,groundH(bx,by));
    for(let i=0;i<10;i++){const pa=a+rnd(-1.1,1.1),v=rnd(14,42);part({x:bx+rnd(-5,5),y:by+rnd(-5,5),h:gh+1.5,vx:Math.cos(pa)*v,vy:Math.sin(pa)*v,vh:rnd(8,26),f:.7,grav:1,c:[.9,.95,1],s:rnd(2.2,4.2),d:rnd(.35,.7),a:.62});}
    for(let i=0;i<4;i++)part({x:bx+rnd(-6,6),y:by+rnd(-6,6),h:gh+2,vx:rnd(-10,10),vy:rnd(-10,10),rise:rnd(6,12),c:C_DUST,s:rnd(5,8),g:8,d:rnd(.55,.95),a:.36});};
  FXH.roll=function(bid,uid,bx,by,ux,uy){BFX.rolls.set(bid,performance.now()+3400);
    const b=G&&G.byId&&G.byId.get(bid),bs=b?b.size:80,sx=bx,sy=by+bs*.36,gh=groundH(sx,sy);
    if(inView(bx,by,.25)){if(typeof mlight==='function')mlight(sx,sy,gh+12,2.2,130);
      for(let i=0;i<6;i++)part({x:sx+rnd(-8,8),y:sy+rnd(-3,4),h:gh+rnd(4,12),vx:rnd(-8,8),vy:rnd(12,28),rise:rnd(8,16),c:[.82,.78,.72],s:rnd(5,9),g:10,d:rnd(.7,1.2),a:.34});}
    if(typeof track==='function'){const dx=ux-sx,dy=uy-sy,dist=Math.hypot(dx,dy),around=uy<by+bs*.30;
      const ex=dist<10?sx:ux,ey=dist<10?sy+44:uy,mx=bx+(ux>=bx?bs*.56:-bs*.56),my=by+bs*.54;
      for(let i=0;i<6;i++){const t=i/5;let px,py,ang;
        if(around){const mt=1-t;px=mt*mt*sx+2*mt*t*mx+t*t*ex;py=mt*mt*sy+2*mt*t*my+t*t*ey;const tx=2*mt*(mx-sx)+2*t*(ex-mx),ty=2*mt*(my-sy)+2*t*(ey-my);ang=Math.atan2(ty,tx);}
        else{px=sx+(ex-sx)*t;py=sy+(ey-sy)*t;ang=dist<10?Math.PI/2:Math.atan2(ey-sy,ex-sx);}
        const ca=Math.cos(ang),sa=Math.sin(ang),w=8.5;track(px-sa*w,py+ca*w,ang);track(px+sa*w,py-ca*w,ang);}}};
})();

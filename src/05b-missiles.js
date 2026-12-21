/* ===== 05b-missiles: cinematic missile strikes (visuals + sound only; the simulation is untouched) =====
   Smooth lathe missiles (slim body, ogive nose, swept fins - no boxes), staggered launches with a roaring motor flame and
   white launch smoke, long fading trails, a ballistic arc with a re-entry glow (or a low fast cruise run), a converging
   warning marker with an incoming whistle, and big layered blasts (flash, fireball, dust ring, rock fragments, a
   lingering mushroom column, scorch + crater). Particles are pooled by part(); phones get about half as many. */
let MSL_GEO=null,MSL_FL=null;const MUSH=[],MFALL=[];
function mslMerge(list){let np=0,ni=0;for(const g of list){np+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count;}
  const P=new Float32Array(np*3),N=new Float32Array(np*3),C=new Float32Array(np*3),I=new Uint32Array(ni);let po=0,io=0;
  for(const g of list){const n=g.attributes.position.count;P.set(g.attributes.position.array,po*3);N.set(g.attributes.normal.array,po*3);C.set(g.attributes.color.array,po*3);
    if(g.index)for(let i=0;i<g.index.count;i++)I[io++]=g.index.array[i]+po;else for(let i=0;i<n;i++)I[io++]=po+i;po+=n;}
  const r=new THREE.BufferGeometry();r.setAttribute('position',new THREE.BufferAttribute(P,3));r.setAttribute('normal',new THREE.BufferAttribute(N,3));r.setAttribute('color',new THREE.BufferAttribute(C,3));r.setIndex(new THREE.BufferAttribute(I,1));return r;}
function mslPaint(g,hex){const c=lin(hex),n=g.attributes.position.count,A=new Float32Array(n*3);for(let i=0;i<n;i++){A[i*3]=c.r;A[i*3+1]=c.g;A[i*3+2]=c.b;}g.setAttribute('color',new THREE.BufferAttribute(A,3));if(g.index&&g.index.count===0)return g;return g;}
// one merged smooth geometry per missile kind: kind 'ball' (long ballistic), 'cruise' (slim, short wings), 'bomb' (fat guided bomb), 'shell' (155mm brass/steel artillery shell)
function mslGeo(kind){MSL_GEO=MSL_GEO||{};if(MSL_GEO[kind])return MSL_GEO[kind];
  if(kind==='shell'){const L=9.5,R=1.25,list=[],seg=10,h0=-L*.5,h1=L*.14,lathe=pts=>new THREE.LatheGeometry(pts,seg);
    list.push(mslPaint(lathe([new THREE.Vector2(0,h0),new THREE.Vector2(R*.82,h0),new THREE.Vector2(R,h0+R*.45),new THREE.Vector2(R,h1)]),'#c7a24a'));
    list.push(mslPaint(lathe([new THREE.Vector2(R*1.03,h0+L*.16),new THREE.Vector2(R*1.03,h0+L*.24)]),'#b86b35'));
    const nose=[];for(let i=0;i<=8;i++){const t=i/8;nose.push(new THREE.Vector2(R*Math.pow(1-Math.pow(t,1.55),.65),h1+(L*.5-h1)*t));}
    list.push(mslPaint(lathe(nose),'#42464a'));
    return MSL_GEO[kind]=gcKeep(Object.assign(mslMerge(list),{userData:{L,R}}));}
  const L=kind==='ball'?44:kind==='cruise'?28:19,R=kind==='ball'?3.0:kind==='cruise'?1.85:3.3,list=[],seg=kind==='bomb'?14:12;
  const body=[],nose=[],h0=-L/2,h1=L*(kind==='bomb'?.12:.22);
  // smooth body: rounded tail, straight tube, then a long pointed ogive nose (Lathe = a surface of revolution, so no flat faces)
  body.push(new THREE.Vector2(0,h0),new THREE.Vector2(R*.7,h0),new THREE.Vector2(R*.96,h0+R*.35),new THREE.Vector2(R,h0+R*.8),new THREE.Vector2(R,h1));
  const NS=10;for(let i=1;i<=NS;i++){const t=i/NS;nose.push(new THREE.Vector2(R*Math.pow(1-Math.pow(t,1.7),.62),h1+(L/2-h1)*t));}
  const lathe=pts=>new THREE.LatheGeometry(pts,seg);
  list.push(mslPaint(lathe(body),kind==='bomb'?'#747a60':'#ebe7dc'));
  list.push(mslPaint(lathe([new THREE.Vector2(R*1.008,h1-L*.06),new THREE.Vector2(R*1.008,h1)]),'#222422'));          // dark contrast band behind the nose
  list.push(mslPaint(lathe([new THREE.Vector2(R,h1),...nose]),kind==='bomb'?'#3b4032':'#c83a28'));                    // high-visibility tactical warhead nose cone
  const fin=(span,root,tipC,y0,col,rot)=>{const sh=new THREE.Shape();sh.moveTo(R*.9,y0+root);sh.lineTo(R*.9+span,y0+root*.12);sh.lineTo(R*.9+span,y0-tipC*.2);sh.lineTo(R*.9,y0);sh.closePath();
    const g=new THREE.ExtrudeGeometry(sh,{depth:R*.1,bevelEnabled:false});g.translate(0,0,-R*.05);g.rotateY(rot);return mslPaint(g,col);};
  const fc=kind==='bomb'?'#3a3d32':'#383b38',nF=4;
  for(let k=0;k<nF;k++)list.push(fin(R*(kind==='ball'?2.0:1.6),L*.22,L*.05,h0,fc,k*Math.PI/2+Math.PI/4));
  if(kind==='cruise')for(let k=0;k<2;k++)list.push(fin(R*5.0,L*.13,L*.05,-L*.05,'#555955',k*Math.PI));       // pop-out wings
  if(kind==='bomb')for(let k=0;k<4;k++)list.push(fin(R*1.25,L*.11,L*.04,h1+L*.1,'#464a3c',k*Math.PI/2));         // guidance canards
  return MSL_GEO[kind]=gcKeep(Object.assign(mslMerge(list),{userData:{L,R}}));}
function mslFlameGeo(){if(MSL_FL)return MSL_FL;const mk=(c,op)=>new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:op,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  return MSL_FL={outer:gcKeep(new THREE.ConeGeometry(1,1,10,1,true).rotateX(Math.PI).translate(0,-.5,0)),mo:mk(new THREE.Color(2.6,1.25,.38),.82),mi:mk(new THREE.Color(3.4,2.9,1.9),.94)};}
let MSL_POOL_SCN=null;const MSL_POOL=Object.create(null);
function mslPoolReset(){if(MSL_POOL_SCN!==SCN){MSL_POOL_SCN=SCN;for(const k in MSL_POOL)MSL_POOL[k].length=0;}}
// build one missile object: smooth body + (optional) motor flame; returns {g,fl:[outer,inner]|null,L,R,body,key}
function mslMake(kind,flame,noPool){mslPoolReset();const key=kind+(flame?'|f':'');
  if(!noPool){const L=MSL_POOL[key];if(L&&L.length){const M=L.pop();M.g.visible=false;M.g.scale.setScalar(1);M.g.rotation.set(0,0,0);M.g.quaternion.identity();if(SCN&&M.g.parent!==SCN)SCN.add(M.g);return M;}}
  mats();const geo=mslGeo(kind),L=geo.userData.L,R=geo.userData.R,g=new THREE.Group(),m=new THREE.Mesh(geo,MAT.std);m.castShadow=false;g.add(m);let fl=null;
  if(flame){const F=mslFlameGeo(),o=new THREE.Mesh(F.outer,F.mo),i=new THREE.Mesh(F.outer,F.mi);o.position.y=i.position.y=-L/2+R*.2;g.add(o,i);fl=[o,i];}
  g.visible=false;if(!noPool&&SCN)SCN.add(g);return{g,fl,L,R,body:m,key};}
function mslFree(M){if(!M||!M.g)return;M.g.visible=false;M.g.scale.setScalar(1);mslPoolReset();const L=MSL_POOL[M.key]||(MSL_POOL[M.key]=[]);if(L.length<28)L.push(M);else if(SCN&&M.g.parent===SCN)SCN.remove(M.g);}
function mslFlicker(M,k){if(!M.fl)return;const f=k*(.88+Math.random()*.24);M.fl[0].scale.set(M.R*1.8,M.L*.9*f,M.R*1.8);M.fl[1].scale.set(M.R*1.0,M.L*.55*f,M.R*1.0);}
// smoke + fire along the stretch the missile covered this frame (spaced by distance, so fast missiles keep a solid trail)
const _MT_S0=[.92,.91,.89],_MT_S1=[.6,.59,.56],_MT_S2=[.98,.97,.94],_MT_S3=[.93,.92,.89],_MT_SF0=[3.2,1.55,.45],_MT_SF1=[1,.28,.08],_MT_CR=[3,2.6,1.8],_MT_RE0=[3,1.4,.45],_MT_RE1=[1,.25,.08],_MT_HYP=[1.8,2.8,4.0],_ML_FL=[3.8,2.8,1.5],_ML_S0=[.97,.96,.93],_ML_S1=[.68,.67,.64],_ML_S2=[.96,.95,.92],_ML_S3=[.66,.65,.62];
function mslTrail(m,px,py,ph,x,y,h,u,kind){const dx=x-px,dy=y-py,dh=h-ph,len=Math.hypot(dx,dy,dh);if(len<1e-3)return;m.acc=(m.acc||0)+len;const ST=m.sub?20:kind==='bomb'?22:16;let n=0;const ph_=fxPH(),fc=m.fac||'';
  const resS=fc==='IR'||fc==='KP'||fc==='RS'||fc==='DW'||fc==='RV'||fc==='OB',wstS=fc==='US'||fc==='IL'||fc==='GB'||fc==='FR'||fc==='DE';
  while(m.acc>=ST&&n<9){m.acc-=ST;n++;const k=1-m.acc/len,tx=px+dx*k,ty=py+dy*k,th=ph+dh*k,early=u<.18;
    if(m.sub){
      part({x:tx+rnd(-1,1),y:ty+rnd(-1,1),h:th,vx:rnd(-2,2),vy:rnd(-2,2),vh:rnd(-1,1),c:_MT_S0,c2:_MT_S1,ck:.7,s:rnd(2.2,3.6),g:rnd(1.4,2.2),d:rnd(1.1,1.8),a:.28,rise:.5,fxk:1,prio:2});
      part({x:tx,y:ty,h:th,add:true,c:fc==='CN'?[1.0,2.8,2.4]:_MT_SF0,c2:_MT_SF1,ck:.5,s:rnd(7,11),d:.24,a:.85});
    }else{
      part({x:tx+rnd(-1,1),y:ty+rnd(-1,1),h:th,vx:rnd(-3,3),vy:rnd(-3,3),vh:rnd(-1,2),c:early?(resS?[1,.96,.84]:_MT_S2):_MT_S3,c2:_MT_S1,ck:.75,s:rnd(resS?4.4:wstS?2.4:3.2,resS?7.0:wstS?3.8:5.4)+(early?2:0),g:rnd(1.8,3),d:rnd(resS?2.6:wstS?1.4:2,resS?4.2:wstS?2.2:3.4),a:wstS?.18:early?.36:.26,rise:.6,fxk:1,prio:2});
      if(kind!=='bomb'){part({x:tx,y:ty,h:th,add:true,c:fc==='US'||fc==='IL'?[2.0,2.8,3.6]:fc==='CN'?[1.4,3.1,2.2]:C_FIRE2,s:rnd(8,11),d:.16});if(!ph_||Math.random()<.5)part({x:tx,y:ty,h:th,add:true,c:_MT_CR,s:rnd(4,6),d:.09});}
      if(kind==='ball'&&u>.7){part({x:tx,y:ty,h:th,add:true,c:fc==='RU'?[3.6,1.8,.55]:_MT_RE0,c2:_MT_RE1,ck:.5,s:rnd(11,16)*(.6+u*.6),d:rnd(.25,.4),a:.8});if(Math.random()<.4)part({x:tx,y:ty,h:th,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(-20,20),add:true,c:C_SPARK,s:2,d:rnd(.3,.6),grav:1});}
    }
    if(m.hyp&&u>.25)part({x:tx,y:ty,h:th,add:true,c:fc==='RU'?[3.6,2.0,.6]:_MT_HYP,s:rnd(10,15),d:.18,a:.85});}}
// C2-smooth trajectories: zero derivative kinks at launch/pitch-over so missiles lift off vertically, arc smoothly, and stay visible all the way to impact
function mslPos(m,u,out){const k=Math.max(0,Math.min(1,u));
  if(m.sub)return out.set(m.sx+(m.tx-m.sx)*k,m.sh+(m.th-m.sh)*k+m.peak*4*k*(1-k),m.sy+(m.ty-m.sy)*k);
  if(m.cruise){
    // smooth booster rise -> continuous pitch-over -> low cruise -> clean terminal dive
    const s=k*k*(3-2*k),A=Math.min(115,42+m.d*.014),pop=58*(1-Math.exp(-k*14))*Math.pow(1-k,2.2);
    out.set(m.sx+(m.tx-m.sx)*s,m.sh+(m.th-m.sh)*k+A*4*k*(1-k)*Math.pow(1-k,.45)+pop,m.sy+(m.ty-m.sy)*s);return out;}
  // ballistic: quintic S-curve horizontally (vertical climb out of launcher, smooth apex pitch-over, steep dive into impact)
  const e=k*k*k*(k*(k*6-15)+10);
  const arc=Math.sin(Math.PI*k);
  out.set(m.sx+(m.tx-m.sx)*e,m.sh+(m.th-m.sh)*k+m.peak*arc*Math.pow(1-k*.15,.6),m.sy+(m.ty-m.sy)*e);return out;}
// launch burst at the cell / truck: motor flash, a billow of white smoke along the ground, a rising column
function mslLaunch(m){const ph=fxPH(),g=groundH(m.sx,m.sy),k=ph?.5:1,x=m.sx,y=m.sy,fc=m.fac||'';sfxLaunch(x,y,m.cruise,m.hyp);mlight(x,y,m.sh,4.6,420,.09);
  if(!inView(x,y,.6))return;
  if(SHOCKS.length){const S=SHOCKS[shockI++%SHOCKS.length];S.t=0;S.d=.52;S.r0=8;S.r1=64;S.a0=.48;S.x=x;S.y=y;S.m.position.set(x,g+2.5,y);S.m.visible=true;}
  const lCol=fc==='US'||fc==='IL'?[2.4,3.1,4.0]:fc==='CN'?[1.6,3.4,2.4]:_ML_FL;
  part({x,y,h:g+m.sh-g,s:34,d:.16,add:true,c:lCol,a:.9});
  const sc=fc==='IR'||fc==='KP'?1.35:fc==='US'||fc==='IL'?.75:1;
  for(let i=0;i<Math.round(12*k);i++){const a=rnd(0,6.28),v=rnd(30,95);part({x:x+Math.cos(a)*3,y:y+Math.sin(a)*3,h:g+rnd(1,5),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(0,5),f:.22,rise:rnd(1,3),c:_ML_S0,c2:_ML_S1,ck:.85,s:rnd(13,22)*sc,g:rnd(9,16),d:rnd(2.2,3.6)*sc,a:.36,fxk:1,prio:2});}
  for(let i=0;i<Math.round(6*k);i++)part({x:x+rnd(-4,4),y:y+rnd(-4,4),h:g+rnd(2,(m.sh-g)),vx:rnd(-8,8),vy:rnd(-8,8),vh:rnd(10,40),f:.4,rise:rnd(4,10),c:_ML_S2,c2:_ML_S3,ck:.8,s:rnd(9,14)*sc,g:rnd(7,11),d:rnd(1.8,3.0)*sc,a:.30,fxk:1,prio:2});
  for(let i=0;i<Math.round(6*k);i++){const a=rnd(0,6.28),v=rnd(40,120);part({x,y,h:g+4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(20,90),add:true,c:C_SPARK,s:1.8,f:.6,grav:1,d:rnd(.4,.9)});}}
const MSHAD_MAX=160,MSHAD={im:null,geo:null,mat:null,al:null,tex:null,scn:null};
const _msP=new THREE.Vector3(),_msS=new THREE.Vector3(),_msQ=new THREE.Quaternion(),_msQ2=new THREE.Quaternion(),_msN=new THREE.Vector3(),_msM=new THREE.Matrix4(),_msUp=new THREE.Vector3(0,1,0);
function mshadInit(){if(!SCN)return null;if(MSHAD.im&&MSHAD.scn===SCN)return MSHAD;
  if(!MSHAD.geo){const g=gcKeep(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)),al=new THREE.InstancedBufferAttribute(new Float32Array(MSHAD_MAX),1).setUsage(THREE.DynamicDrawUsage);g.setAttribute('aAlpha',al);MSHAD.geo=g;MSHAD.al=al;}
  if(!MSHAD.tex)MSHAD.tex=gcKeep(radTex([[0,'rgba(0,0,0,.92)'],[.45,'rgba(0,0,0,.55)'],[.78,'rgba(0,0,0,.18)'],[1,'rgba(0,0,0,0)']],64));
  if(!MSHAD.mat)MSHAD.mat=new THREE.ShaderMaterial({uniforms:{map:{value:MSHAD.tex}},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
    vertexShader:`attribute float aAlpha;varying vec2 vUv;varying float vA;void main(){vUv=uv;vA=aAlpha;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D map;varying vec2 vUv;varying float vA;void main(){float a=texture2D(map,vUv).a*vA;if(a<.01)discard;gl_FragColor=vec4(0.,0.,0.,a);}`});
  const im=new THREE.InstancedMesh(MSHAD.geo,MSHAD.mat,MSHAD_MAX);im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.renderOrder=1;im.frustumCulled=false;im.count=0;im.visible=false;SCN.add(im);MSHAD.im=im;MSHAD.scn=SCN;return MSHAD;}
function _mshadPut(x,y,gy,rx,rz,yaw,al,i){const d=Math.max(4,rz*.25),hx=groundH(x+d,y)-groundH(x-d,y),hz=groundH(x,y+d)-groundH(x,y-d);
  _msN.set(-hx/(d*2),1,-hz/(d*2)).normalize();_msQ.setFromUnitVectors(_msUp,_msN);
  if(yaw!=null)_msQ2.setFromAxisAngle(_msUp,yaw).premultiply(_msQ);else _msQ2.copy(_msQ);
  _msM.compose(_msP.set(x,gy+.55,y),_msQ2,_msS.set(rx,1,rz));MSHAD.im.setMatrixAt(i,_msM);MSHAD.al.array[i]=al;}
function mshadTick(){if(!SCN||!G||!mshadInit())return;let n=0;
  for(let i=0;i<BMIS.length&&n<MSHAD_MAX;i++){const m=BMIS[i];if(m.t<0||!m.g||!m.g.visible)continue;const mx=m.g.position.x,mz=m.g.position.z;if(!inView(mx,mz,.35))continue;
    const gy=groundH(mx,mz),agl=Math.max(0,m.g.position.y-gy),rad=m.sub?12*(1+Math.min(1.2,agl/320)):(m.cruise?18:26)*(1+Math.min(1.6,agl/450)),al=Math.max(.18,.58/(1+agl/280));
    _mshadPut(mx,mz,gy,rad,rad*1.45,Math.atan2(m.tx-m.sx,m.ty-m.sy),al,n++);}
  for(let i=0;i<MARKERS.length&&n<MSHAD_MAX;i++){const m=MARKERS[i];if(!m.fall||!m.fall.M||!m.fall.M.g.visible)continue;const g=m.fall.M.g,mx=g.position.x,mz=g.position.z;if(!inView(mx,mz,.35))continue;
    const gy=groundH(mx,mz),agl=Math.max(0,g.position.y-gy),rad=18*(1+Math.min(1.4,agl/400)),al=Math.max(.18,.6/(1+agl/260));
    _mshadPut(mx,mz,gy,rad,rad,null,al,n++);}
  if(G.ents)for(let i=0;i<G.ents.length&&n<MSHAD_MAX;i++){const e=G.ents[i];if(e.dead||e.isB||(e.kind!=='drone'&&e.kind!=='uav'&&e.kind!=='tb2')||e.landed)continue;
    const o=OBJ.get(e.id);if(!o||!o.visible)continue;const mx=o.position.x,mz=o.position.z;if(!inView(mx,mz,.25))continue;
    const gy=groundH(mx,mz),agl=Math.max(0,o.position.y-gy),rad=(e.kind==='tb2'||e.kind==='uav'?24:15)*(1+Math.min(1.1,agl/260)),al=Math.max(.22,.52/(1+agl/180));
    _mshadPut(mx,mz,gy,rad,rad,null,al,n++);}
  const sH=Math.max(240,(typeof SUNOFF!=='undefined'&&SUNOFF[1])||1080),sX=-((typeof SUNOFF!=='undefined'&&SUNOFF[0])||-820)/sH,sZ=-((typeof SUNOFF!=='undefined'&&SUNOFF[2])||-480)/sH,sunYaw=Math.atan2(sX,sZ);
  if(typeof SMKCOL!=='undefined')for(let i=0;i<SMKCOL.length&&n<MSHAD_MAX;i++){const c=SMKCOL[i];if(!inView(c.x,c.y,.45))continue;const fade=Math.max(0,Math.min(1,(c.L-c.t)/2.5)),hm=34+Math.min(26,c.n*3),sx=c.x+sX*hm,sz=c.y+sZ*hm,rx=14+Math.min(10,c.n*1.5);_mshadPut(sx,sz,groundH(sx,sz),rx,rx*2.1,sunYaw,.22*fade,n++);}
  if(typeof COLS!=='undefined')for(let i=0;i<COLS.length&&n<MSHAD_MAX;i++){const c=COLS[i];if(!inView(c.x,c.y,.45))continue;const fade=Math.max(0,Math.min(1,1-c.t/Math.max(1,c.d))),hm=18+c.t*14,sx=c.x+sX*hm,sz=c.y+sZ*hm,rx=c.big?22:13;_mshadPut(sx,sz,groundH(sx,sz),rx,rx*1.9,sunYaw,.24*fade,n++);}
  if(typeof WRECKS!=='undefined')for(let i=0;i<WRECKS.length&&n<MSHAD_MAX;i++){const w=WRECKS[i];if(w.done||w.rub||w.t>=13||!inView(w.x,w.y,.25))continue;const fade=Math.max(0,Math.min(1,(13-w.t)/4)),hm=w.big?26:16,sx=w.x+sX*hm,sz=w.y+sZ*hm,rx=w.big?16:10;_mshadPut(sx,sz,groundH(sx,sz),rx,rx*1.8,sunYaw,.18*fade,n++);}
  if(n>0){fxUpd(MSHAD.im.instanceMatrix,n*16);fxUpd(MSHAD.al,n);}
  MSHAD.im.count=n;MSHAD.im.visible=n>0;}
let REPST_G=null;const REPST_FX={pool:[],scn:null};
function repStGeo(){if(REPST_G)return REPST_G;const B=Bld(),A=Bld();
  B.box(16,1.4,16,0,.7,0,'#3b4034');B.box(17,.6,17,0,.3,0,'#d4aa38');B.box(11,2.6,9,0,2.7,0,'#4f5745');
  B.box(4.2,.5,4.2,-2,4.1,0,'#d9e5dc');B.box(1.1,.55,3.2,-2,4.15,0,'#36a868');B.box(3.2,.55,1.1,-2,4.15,0,'#36a868');
  B.box(4,4.2,5,4.2,3.5,0,'#2e332b');B.cyl(.65,.8,6.5,8,4.2,6.8,0,'#52584c');
  A.box(9,.9,.9,4.2,1.2,0,'#d4aa38',0,0,.35);A.cyl(.9,.9,1.4,10,0,1.2,0,'#36c96e');A.box(1.8,1.8,1.8,8.5,2.6,0,'#74d08f');
  return REPST_G=[gcKeep(B.geo()),gcKeep(A.geo())];}
function repStTickFX(dt){if(!SCN||!G){return;}if(REPST_FX.scn!==SCN){for(const g of REPST_FX.pool)if(g.parent)g.parent.remove(g);REPST_FX.pool.length=0;REPST_FX.scn=SCN;}
  const RS=G.repSt;if(!RS||!RS.length){for(let i=0;i<REPST_FX.pool.length;i++)REPST_FX.pool[i].visible=false;return;}
  let actN=0;for(let i=0;i<RS.length;i++){const R=RS[i];if(!R.dead&&!(R.t<=G.t))actN++;}
  if(actN>REPST_FX.pool.length){const RG=repStGeo();mats();while(REPST_FX.pool.length<Math.min(16,actN)){const g=new THREE.Group(),b=mesh(RG[0]),arm=mesh(RG[1]);arm.position.set(4.2,9.8,0);b.castShadow=true;arm.castShadow=true;g.add(b,arm);g.userData.arm=arm;g.visible=false;SCN.add(g);REPST_FX.pool.push(g);}}
  let pi=0;
  for(let i=0;i<RS.length&&pi<REPST_FX.pool.length;i++){const R=RS[i];if(R.dead||R.t<=G.t)continue;
    const g=REPST_FX.pool[pi++],vis=inView(R.x,R.y,.25);g.visible=true;g.position.set(R.x,groundH(R.x,R.y),R.y);g.userData.arm.rotation.y+=dt*2.4;
    if(vis&&Math.random()<dt*4)part({x:R.x+rnd(-12,12),y:R.y+rnd(-12,12),h:groundH(R.x,R.y)+rnd(4,10),vh:rnd(12,24),add:true,c:[.4,1,.55],s:rnd(2,3.5),d:.6,a:.8});}
  for(;pi<REPST_FX.pool.length;pi++)REPST_FX.pool[pi].visible=false;}
// ---- beam cylinder pool (dbeam & mw) ----
const BEAM={geo:null,mdb:null,mmw:null,pool:[],active:[],scn:null};
function beamInit(){if(!BEAM.geo){
  BEAM.geo=gcKeep(new THREE.CylinderGeometry(1,1,1,10,1,true));
  BEAM.mdb=new THREE.MeshBasicMaterial({color:0x5ce8ff,transparent:true,opacity:.78,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  BEAM.mmw=new THREE.MeshBasicMaterial({color:0xff9c38,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});}
  if(SCN&&BEAM.scn!==SCN){BEAM.scn=SCN;BEAM.pool.length=0;BEAM.active.length=0;
    for(let i=0;i<14;i++){const m=new THREE.Mesh(BEAM.geo,BEAM.mdb);m.visible=false;m.frustumCulled=false;m.renderOrder=3;SCN.add(m);BEAM.pool.push(m);}}
  return BEAM;}
function spawnDBeam(x1,y1,x2,y2,team){beamInit();if(BEAM.active.length>=12)return;BEAM.active.push({kind:'dbeam',x1,y1,x2,y2,t:0,dur:4.2,m:null,G0:G});}
function spawnMWBeam(x1,y1,x2,y2){beamInit();if(BEAM.active.length>=12)return;BEAM.active.push({kind:'mw',x1,y1,x2,y2,t:0,dur:.55,m:null,G0:G});}
function beamTick(dt){if(!BEAM.active.length)return;
  for(let i=BEAM.active.length-1;i>=0;i--){const b=BEAM.active[i];b.t+=dt;
    if(b.t>=b.dur||b.G0!==G){if(b.m){b.m.visible=false;if(BEAM.pool.length<18)BEAM.pool.push(b.m);else if(SCN&&b.m.parent===SCN)SCN.remove(b.m);b.m=null;}BEAM.active.splice(i,1);continue;}
    if(!b.m){b.m=BEAM.pool.pop()||new THREE.Mesh(BEAM.geo,BEAM.mdb);b.m.material=b.kind==='mw'?BEAM.mmw:BEAM.mdb;if(SCN&&b.m.parent!==SCN)SCN.add(b.m);}
    b.m.visible=true;
    if(b.kind==='dbeam'){
      const sw=Math.max(0,Math.min(1,(b.t-1.6)/2.5)),gx=b.x1+(b.x2-b.x1)*sw,gy=b.y1+(b.y2-b.y1)*sw,gh=groundH(gx,gy);
      const top=gh+950,r=b.t<1.6?3.5:(13+Math.sin(b.t*28)*3)*Math.min(1,(b.dur-b.t)*3);
      b.m.position.set(gx,(gh+top)*.5,gy);b.m.quaternion.set(0,0,0,1);b.m.scale.set(r,top-gh,r);
      if(b.t>=1.6){if(Math.random()<dt*12)scorch(gx,gy,14);if(typeof postBlast==='function'&&Math.random()<dt*4)postBlast(gx,gy,95,.32);shake=Math.min(2.6,shake+dt*4.5);}
      if(b.t>=1.6&&!fxPH()&&Math.random()<.85&&inView(gx,gy,.4)){part({x:gx+rnd(-14,14),y:gy+rnd(-14,14),h:gh+4,vx:rnd(-60,60),vy:rnd(-60,60),vh:rnd(40,120),add:true,c:[.6,2.8,3.8],s:rnd(3,7),d:.35,a:.95});part({x:gx,y:gy,h:gh+6,add:true,c:[3.6,3.9,4.2],s:rnd(14,22),d:.12,a:.9});mlight(gx,gy,gh+14,3.4,280);}
    }else{
      const h1=groundH(b.x1,b.y1)+13,h2=groundH(b.x2,b.y2)+14;
      _bmA.set(b.x1,h1,b.y1);_bmB.set(b.x2,h2,b.y2);_bmB.sub(_bmA);const len=_bmB.length();
      if(len>1){_bmB.normalize();b.m.quaternion.setFromUnitVectors(_bmUp,_bmB);b.m.position.set((b.x1+b.x2)*.5,(h1+h2)*.5,(b.y1+b.y2)*.5);
        const r=3.2+Math.sin(b.t*32)*1.1;b.m.scale.set(r,len,r);}
      if(!fxPH()&&Math.random()<.35&&inView(b.x2,b.y2,.2))part({x:b.x2+rnd(-12,12),y:b.y2+rnd(-12,12),h:h2,vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(15,45),add:true,c:[3.4,1.9,.4],s:rnd(2,4),d:.3,a:.85});}}}
// shader warm-up: one of each missile kind (with motor flame) drawn once at load so the first strike doesn't compile them mid-battle
function mslWarm(grp){for(const [k,fl] of [['ball',true],['cruise',true],['bomb',true],['bomb',false],['shell',false]]){const M=mslMake(k,fl,true);M.g.visible=true;M.g.position.set(0,10,0);M.g.traverse(c=>{c.frustumCulled=false;});grp.add(M.g);}
  // Pre-populate pooled missile meshes in SCN (hidden) so launch & MIRV split allocate 0 meshes mid-battle
  mslPoolReset();
  for(const [k,fl,cnt] of [['ball',true,18],['cruise',true,4],['bomb',true,8],['shell',false,4]]){const key=k+(fl?'|f':'');const L=MSL_POOL[key]||(MSL_POOL[key]=[]);while(L.length<cnt){const M=mslMake(k,fl,true);M.g.visible=false;if(SCN&&M.g.parent!==SCN)SCN.add(M.g);L.push(M);}}
  if(mshadInit()){_msM.makeScale(.01,.01,.01);MSHAD.im.setMatrixAt(0,_msM);MSHAD.al.array[0]=.01;fxUpd(MSHAD.im.instanceMatrix,16);fxUpd(MSHAD.al,1);MSHAD.im.count=1;MSHAD.im.visible=true;}
  beamInit();for(const mat of [BEAM.mdb,BEAM.mmw]){const m=new THREE.Mesh(BEAM.geo,mat);m.scale.set(.01,.01,.01);m.frustumCulled=false;m.renderOrder=3;grp.add(m);}
  mats();for(const g of repStGeo()){const m=mesh(g);m.scale.set(.01,.01,.01);m.frustumCulled=false;grp.add(m);}}
// ---- missile spawn / tick (replaces the old box missile) ----
function mslSpawn(sx,sy,tx,ty,T,i,mid,hyp){let up=null,bd=1e9;for(const e of G.ents){if(e.kind!=='uplink'||e.dead)continue;const d=Math.hypot(e.x-sx,e.y-sy);if(d<bd){bd=d;up=e;}}
  const fac=up&&G.teams[up.team]?G.teams[up.team].fac:null,st=fac&&UPLINK[fac]?UPLINK[fac][1]:'silo',cruise=st==='vls',kind=cruise?'cruise':'ball';
  const M=mslMake(kind,true),d=Math.hypot(tx-sx,ty-sy),g0=groundH(sx,sy),sh=g0+(UPHY[st]||20)*.85;
  // Stagger multi-missile salvos cleanly (0.16s apart) so each missile climbs smoothly without piling all launch bursts onto frame 0
  const stag=.06+Math.min(.64,Math.max(0,(i|0)*.16)),FD=Math.max(1.1,T-.04-stag);
  const peak=cruise?0:Math.max(260,Math.min(680,d*.28));
  M.g.visible=(i|0)===0;M.g.position.set(sx,sh,sy);
  BMIS.push({g:M.g,M,sx,sy,sh,tx,ty,th:groundH(tx,ty),T:FD,t:-stag,peak,d,cruise,kind,mid:mid||0,hyp:hyp?1:0,sub:0,killAt:null,px:sx,py:sy,ph:sh,started:0,acc:0,spin:rnd(0,6),fac:fac||''});
  if(hyp&&typeof MARKERS!=='undefined')for(let q=MARKERS.length-1;q>=0;q--){const mk=MARKERS[q];if(!mk.hyp&&Math.hypot(mk.x-tx,mk.y-ty)<26){mk.hyp=1;break;}}}
function mslSplit(mid,mx,my,mh,subs,hyp){
  let pFac='';
  if(typeof sfxSplit==='function')sfxSplit(mx,my,hyp);
  if(mid)for(let i=BMIS.length-1;i>=0;i--)if(BMIS[i].mid===mid){pFac=BMIS[i].fac||'';mslFree(BMIS[i].M);BMIS.splice(i,1);}
  if(inView(mx,my,.4)){
    if(typeof PINGS!=='undefined'&&PINGS.length<22)PINGS.push({x:mx,y:my,r:85,t:0,d:.7,c:pFac==='CN'?0x68f0b8:pFac==='RU'?0xffa838:0x9ce8ff});
    part({x:mx,y:my,h:mh,s:28,d:.16,add:true,c:pFac==='CN'?[1.6,3.5,2.6]:[3.8,3.3,2.2]});
    for(let k=0;k<10;k++){const a=rnd(0,6.28),sp=rnd(10,36);part({x:mx+rnd(-3,3),y:my+rnd(-3,3),h:mh+rnd(-3,3),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vh:rnd(-10,16),f:.2,rise:rnd(1,4),c:[.96,.96,.98],c2:[.7,.72,.75],ck:.55,s:rnd(7,12),g:6,d:rnd(.9,1.6),a:.55,fxk:1});}
    for(let k=0;k<18;k++){const a=rnd(0,6.28),sp=rnd(45,145);part({x:mx,y:my,h:mh,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vh:rnd(-55,85),f:.65,grav:1,add:true,c:[3.6,2.7,1.0],s:rnd(1.5,2.8),d:rnd(.45,.95),a:.95});}
  }
  for(let q=0;q+3<subs.length;q+=4){const subMid=subs[q],tx=subs[q+1],ty=subs[q+2],subT=subs[q+3];
    const M=mslMake('ball',true);M.g.scale.setScalar(.58);M.g.visible=true;
    BMIS.push({g:M.g,M,sx:mx,sy:my,sh:mh,tx,ty,th:groundH(tx,ty),T:Math.max(.45,subT),t:0,peak:rnd(20,52),d:Math.hypot(tx-mx,ty-my),cruise:false,kind:'ball',sub:1,hyp:hyp?1:0,mid:subMid,px:mx,py:my,ph:mh,started:1,acc:0,spin:rnd(0,6),killAt:null,fac:pFac});}}
function mslCancel(mid){if(!mid)return;for(let i=BMIS.length-1;i>=0;i--)if(BMIS[i].mid===mid){mslFree(BMIS[i].M);BMIS.splice(i,1);}}
function mslCancelMarker(tx,ty){let best=null,bd=24.001;for(let i=0;i<MARKERS.length;i++){const m=MARKERS[i];if(m.t>0){const d=Math.hypot(m.x-tx,m.y-ty);if(d<=24&&d<bd){bd=d;best=m;}}}if(best)best.t=-1;}
function bmTick(dt){mshadTick();repStTickFX(dt);beamTick(dt);if(!BMIS.length)return;let w=0;
  for(const m of BMIS){m.t+=dt;if(m.t<0){BMIS[w++]=m;continue;}const u=m.t/m.T;
    if(u>=1||(m.killAt!=null&&m.t>=m.killAt)){mslFree(m.M);continue;}
    m.g.visible=true;bmPosT(m,u);
    if(!m.started){m.started=1;m.px=_bmA.x;m.py=_bmA.z;m.ph=_bmA.y;mslLaunch(m);}
    const u2=Math.min(1,u+.008),u1=Math.max(0,u2-.016);bmPos2(m,u2,_bmB);if(u2-u1>1e-5){const ax=_bmA.x,ay=_bmA.y,az=_bmA.z;bmPos2(m,u1,_bmA);_bmB.sub(_bmA);_bmA.set(ax,ay,az);}else _bmB.sub(_bmA);
    if(_bmB.lengthSq()>1e-6){_bmB.normalize();m.g.quaternion.setFromUnitVectors(_bmUp,_bmB);}
    m.spin+=dt*2.4;m.g.rotateY(m.spin);
    m.g.position.copy(_bmA);mslFlicker(m.M,u<.08?1.45:1.05);
    // exhaust leaving the motor: backwards along the body
    const tx=_bmA.x-_bmB.x*m.M.L*.5,ty=_bmA.z-_bmB.z*m.M.L*.5,th=_bmA.y-_bmB.y*m.M.L*.5;
    mslTrail(m,m.px,m.py,m.ph,tx,ty,th,u,m.kind);m.px=tx;m.py=ty;m.ph=th;
    // for the first 0.45 s the motor blasts the ground under it: a spreading white cloud
    if(!m.sub&&m.t<.45&&(!fxPH()||Math.random()<.5)){const g=groundH(m.sx,m.sy),a=rnd(0,6.28),v=rnd(25,70);part({x:m.sx+rnd(-3,3),y:m.sy+rnd(-3,3),h:g+rnd(1,4),vx:Math.cos(a)*v,vy:Math.sin(a)*v,f:.25,c:[.97,.96,.93],c2:[.7,.69,.66],ck:.8,s:rnd(14,22),g:rnd(10,16),d:rnd(1.0,1.7),a:.32,fxk:1,prio:2});mlight(m.sx,m.sy,m.sh,2.4*(1-m.t/.45)+.4,260);}
    BMIS[w++]=m;}BMIS.length=w;}
function bmPos2(m,u,out){return mslPos(m,u,out);}
function bmPosT(m,u){return mslPos(m,u,_bmA);}
// ---- falling missile / guided bomb / 155mm artillery shell under the strike marker ----
function mslFallStart(m,kind){const M=mslMake(kind,kind!=='bomb'&&kind!=='shell'),ang=((m.x*.017+m.y*.031)%6.2832),lead=kind==='shell'?220:kind==='bomb'?170:300,hTop=kind==='shell'?520:kind==='bomb'?640:720;
  const FT=Math.max(kind_t(kind),Math.min(3.2,m.t||kind_t(kind))),q0=Math.max(0,Math.min(1,(m.t||0)/FT)),px=m.x+Math.cos(ang)*lead*q0,py=m.y+Math.sin(ang)*lead*q0,ph=groundH(m.x,m.y)+q0*q0*hTop+6;
  M.g.visible=true;M.g.position.set(px,ph,py);
  m.fall={M,kind,FT,px,py,ph,acc:0,spin:rnd(0,6),ang,lead,hTop,started:0};}
function mslFallTick(m,dt){const f=m.fall,FT=f.FT||kind_t(f.kind);
  const q=Math.max(0,Math.min(1,m.t/FT)),x=m.x+Math.cos(f.ang)*f.lead*q,y=m.y+Math.sin(f.ang)*f.lead*q,h=groundH(m.x,m.y)+q*q*f.hTop+4+f.M.L*.35;
  f.M.g.visible=true;f.spin+=dt*(f.kind==='shell'?12:3.0);
  if(!f.started){f.started=1;f.px=x+Math.cos(f.ang)*8;f.py=y+Math.sin(f.ang)*8;f.ph=h+14;if(f.kind==='bomb')sfxFallBomb(m.x,m.y);}
  _bmB.set(x-f.px,h-f.ph,y-f.py);if(_bmB.lengthSq()>1e-6){_bmB.normalize();f.M.g.quaternion.setFromUnitVectors(_bmUp,_bmB);}f.M.g.rotateY(f.spin);
  f.M.g.position.set(x,h,y);if(f.M.fl)mslFlicker(f.M,1.15);
  if(f.kind==='shell'){part({x,y,h,add:true,c:[3.6,2.1,.65],s:4.2,d:.06,a:.85});if(!fxPH()||Math.random()<.5)part({x,y,h,vx:rnd(-2,2),vy:rnd(-2,2),c:[.85,.84,.81],s:rnd(2,3.4),g:2.2,d:.65,a:.22});}
  else{mslTrail(f,f.px,f.py,f.ph,x,y,h,1-q,f.kind==='bomb'?'bomb':'fall');if(f.kind==='bomb'&&(!fxPH()||Math.random()<.5))part({x,y,h,add:true,c:[2,1.6,1],s:rnd(3,5),d:.08,a:.7});}
  f.px=x;f.py=y;f.ph=h;}
function kind_t(k){return k==='shell'?1.05:k==='bomb'?1.6:1.6;}
// ---- the big blast: layered on top of boomFX() for every strike-sized explosion ----
const _MB_DW=[.86,.9,.95],_MB_DH=[.62,.61,.58],_MB_DS=[.66,.68,.72],_MB_DG=[.5,.44,.34],_MB_DD=[.64,.55,.4],
  _MB_W2=[.7,.78,.86],_MB_H2=[.5,.5,.48],_MB_S2=[.34,.33,.32],_MB_G2=[.38,.33,.26],_MB_D2=[.5,.44,.33],
  _MB_FL=[4,3.4,2.4],_MB_F0=[3.2,1.65,.52],_MB_F1=[1,.3,.08],_MB_FB0=[3.2,1.5,.42],_MB_FB1=[.55,.13,.04],
  _MB_SM0=[2.1,.88,.24],_MB_SMW=[.8,.83,.86],_MB_SM1=[.14,.11,.09],_MB_FR1=[1,.3,.1],_MB_ASH=[3.6,1.8,.45],
  _MSH_C0=[.5,.28,.12],_MSH_C1=[.3,.27,.24],_MSH_C2=[.52,.5,.47],_MSH_C3=[.4,.37,.33],_MSH_C4=[.55,.53,.5],_MSH_C5=[.34,.31,.28],_MSH_C6=[.5,.48,.45];
let _mbT=0,_mbN=0,_mbGT=-1;
function megaBoom(x,y,s,big){if(!inView(x,y,.5))return;const now=performance.now(),_mgt=G?G.t:-1;if((!G||_mgt!==_mbGT)&&now-_mbT>260){_mbT=now;_mbGT=_mgt;_mbN=0;}const burst=++_mbN;if(typeof FJ!=='undefined')FJ.n++;
  const SF=typeof impactSurf==='function'?impactSurf(x,y):'desert',wet=SF==='water',ph=fxPH(),S=big?s*1.12:s*1.5,g=wet&&typeof WL==='number'?WL+.5:groundH(x,y),k=(ph?.55:1)*(burst>3?.25:burst>1?.45:1),th=G&&G.map&&G.map.theme==='snow',wf=wet?.45:1,
    // the wall thrown outward is what the blast hit: white water, grey road dust, snow, or the map's own soil
    dust=wet?_MB_DW:SF==='hard'?_MB_DH:th?_MB_DS:SF==='green'?_MB_DG:_MB_DD,dust2=wet?_MB_W2:SF==='hard'?_MB_H2:th?_MB_S2:SF==='green'?_MB_G2:_MB_D2;
  sfxMega(x,y,S);
  const kd=typeof cam!=='undefined'?Math.max(0,1-Math.hypot(x-cam.x,y-cam.y)/(cam.dist*2.2)):1;
  if(burst<=2){
    if(typeof postBlast==='function')postBlast(x,y,S*2.2,big?.55:.38);
    if(typeof postConc==='function')postConc(Math.min(.22,big?.22:.12));
    if(typeof camKick==='function'&&typeof cam!=='undefined'){const dx=cam.x-x,dy=cam.y-y,dd=Math.max(1,Math.hypot(dx,dy));camKick(dx/dd,dy/dd,Math.min(4.2,S*(big?.08:.05)*kd));}}
  if(LIGHTS.length&&!(typeof SET!=='undefined'&&SET&&SET.gfx==='low')){const lim=(typeof fxLv==='function'&&fxLv()>=2)?Math.min(2,LIGHTS.length):LIGHTS.length;let L=LIGHTS[0];for(let i=1;i<lim;i++)if(LIGHTS[i].intensity<L.intensity)L=LIGHTS[i];L.position.set(x,g+34,y);L.intensity=(big?13.5:8.2)*WXFX*LUX;L.distance=960;L.userData.d=big?1.05:.6;L.userData.t=0;}
  part({x,y,h:g+S*.45,s:S*3.8,d:.14,add:true,c:_MB_FL,a:.95,nv:1});part({x,y,h:g+S*.55,s:S*2.4*(wet?.6:1),d:.42,add:true,c:_MB_F0,c2:_MB_F1,ck:.7,a:.92,nv:1});flash=Math.min(.09,flash+.045);
  if(PINGS.length<22)PINGS.push({x,y,r:S*5.6,t:0,d:.85,c:0xffe6bb});
  const gRef=G;if(burst<=2)fxLater(()=>{if(G&&G===gRef&&PINGS.length<22)PINGS.push({x,y,r:S*4.0,t:0,d:.68,c:0xd9c29c});},110);   // fast bright shock ring + secondary dust-wave ring
  const sc=S*1.6;if(!wet)(typeof scorchQ==='function'?scorchQ:scorch)(x,y,sc);if(g>(typeof WL==='number'?WL+1:-1e9))(typeof craterQ==='function'?craterQ:crater)(x,y,S*1.8);
  shake=Math.min(4.5,shake+S*.065*kd*(ph?.7:1));
  // full-circle dust wall racing outward
  const emitBody=()=>{
    {const N=Math.round(24*k);for(let i=0;i<N;i++){const a=i/N*6.2832+rnd(-.1,.1),v=S*rnd(3.8,5.0);part({x:x+Math.cos(a)*S*.25,y:y+Math.sin(a)*S*.25,h:g+rnd(2,5),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(2,9),f:.1,rise:rnd(1,3),c:dust,c2:dust2,ck:.5,s:rnd(S*.48,S*.75),g:S*.65,d:rnd(1.4,2.2),a:.64,nv:1,fxk:1,prio:2});}}
    // rolling fireball: many orange puffs that climb and cool
    for(let i=0;i<Math.round(16*k*wf);i++){const a=rnd(0,6.28),r=rnd(0,S*.35);part({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+rnd(S*.1,S*.55),vx:Math.cos(a)*rnd(2,S*.65),vy:Math.sin(a)*rnd(2,S*.65),vh:rnd(S*.6,S*1.9),f:.2,rise:rnd(9,20),add:true,c:_MB_FB0,c2:_MB_FB1,ck:.55,s:rnd(S*.54,S*.96),g:S*1.2,d:rnd(.9,1.55),a:.86,nv:1,prio:2});}
    for(let i=0;i<Math.round(14*k*wf);i++){const a=rnd(0,6.28),r=rnd(0,S*.32);part({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+rnd(S*.2,S*.65),vx:Math.cos(a)*rnd(2,S*.55),vy:Math.sin(a)*rnd(2,S*.55),vh:rnd(S*.45,S*1.3),f:.25,rise:rnd(11,24),c:_MB_SM0,c2:wet?_MB_SMW:_MB_SM1,ck:.45,s:rnd(S*.55,S*.95),g:S*.95,d:rnd(1.3,2.2),a:.86,nv:1,fxk:1,prio:2});}
    // glowing fragments + rising ash embers arcing out, then rocks
    for(let i=0;i<Math.round(24*k*wf);i++){const a=rnd(0,6.28),v=rnd(35,S*3.4);part({x,y,h:g+4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(S*2.2,S*6.2),f:.5,grav:1,add:true,c:_MB_F0,c2:_MB_FR1,ck:.6,s:rnd(2.2,4.2),d:rnd(.95,1.9),a:.92,nv:1,prio:2});}
    for(let i=0;i<Math.round(14*k*wf);i++)part({x:x+rnd(-S*.25,S*.25),y:y+rnd(-S*.25,S*.25),h:g+rnd(6,S*.6),vx:rnd(-18,18),vy:rnd(-18,18),vh:rnd(S*.9,S*2.4),rise:rnd(14,28),add:true,c:_MB_ASH,s:rnd(2.4,4.5),d:rnd(1.2,2.4),a:.92,nv:1,prio:2});
    if(wet||burst>3){}else if(!ph)chunks(x,y,S*1.05,SF==='hard'?'#5a5955':'#4a4034',big?15:10);else chunks(x,y,S*.9,'#4a4034',big?7:5);
    // lingering mushroom column (only a few at a time so a whole salvo stays cheap)
    if(!wet&&MUSH.length<6)MUSH.push({x,y,g,S,t:0,acc:0,cap:0});};
  if(burst===1)emitBody();else fxLater(()=>{if(G&&G===gRef&&!G.headless)emitBody();},Math.min(180,(burst-1)*38));}
function mushTick(dt){if(!MUSH.length)return;const ph=fxPH();for(let i=MUSH.length-1;i>=0;i--){const m=MUSH[i];m.t+=dt;if(m.t>3.4){MUSH.splice(i,1);continue;}if(!inView(m.x,m.y,.5))continue;const S=m.S,TS=2.4,H=S*6.2;
    if(m.t<TS){m.acc+=dt*(ph?7:13);while(m.acc>=1){m.acc-=1;const q=m.t/TS,h=m.g+q*H*.96,r=S*(.11+.06*Math.sin(q*9));part({x:m.x+rnd(-r,r),y:m.y+rnd(-r,r),h,vx:rnd(-4,4),vy:rnd(-4,4),vh:rnd(0,9),rise:rnd(2,6),c:q<.32?_MSH_C0:_MSH_C1,c2:_MSH_C2,ck:.7,s:rnd(S*.45,S*.68),g:S*.24,d:rnd(2.2,3.4),a:.76,nv:1,fxk:1,prio:2});}}
    if(!m.cap&&m.t>=TS*.76){m.cap=1;const top=m.g+H,CN=Math.round(14*(ph?.6:1));for(let j=0;j<CN;j++){const a=j/CN*6.28+rnd(-.2,.2),v=S*rnd(.55,1.1);part({x:m.x+Math.cos(a)*S*.2,y:m.y+Math.sin(a)*S*.2,h:top+rnd(-S*.25,S*.25),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(0,9),f:.35,rise:rnd(3,7),c:_MSH_C3,c2:_MSH_C4,ck:.6,s:rnd(S*.9,S*1.45),g:S*.22,d:rnd(2.6,4.2),a:.72,nv:1,fxk:1,prio:2});}
      for(let j=0;j<5;j++)part({x:m.x+rnd(-S*.2,S*.2),y:m.y+rnd(-S*.2,S*.2),h:top+rnd(-S*.2,S*.3),vx:rnd(-6,6),vy:rnd(-6,6),rise:rnd(2,5),c:_MSH_C5,c2:_MSH_C6,ck:.6,s:rnd(S*1.1,S*1.65),g:S*.16,d:rnd(2.8,4.2),a:.74,nv:1,fxk:1,prio:2});}}}

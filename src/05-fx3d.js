/* ================= 3D EFFECTS: particles, tracers, projectiles, decals, wrecks ================= */
const PMAX=3500;const SHOCKS=[],FIRES=[];let shockI=0;
const NFL={x:0,y:0,hot:-99,cd:6};function FXE_flare(x,y){FLARES.push({x,y,r:260,d:16,t:0,acc:0});if(FLARES.length>6)FLARES.shift();}
let PN_=null,PA_=null,TRC=null,SCORCH=null,TRACKS=null,CRATER=null,crI=0,LIGHTS=[],WLIGHTS=[],MLIGHTS=[],mlI=0,FLARES=[],FLL=[];const COLS=[];
let PROJ_MSL=null,PROJ_FLM=null,PROJ_SHL=null,CASINGS=null,RUIN_IM=null,RUIN_N=0;
const CAS_MAX=192,CAS_L=[],_CAS_P=new THREE.Vector3(),_CAS_Q=new THREE.Quaternion(),_CAS_S=new THREE.Vector3(),_CAS_E=new THREE.Euler(),_CAS_M=new THREE.Matrix4();
const _VP_P=new THREE.Vector3(),_VP_D=new THREE.Vector3(),_VP_U=new THREE.Vector3(0,1,0),_VP_Q=new THREE.Quaternion(),_VP_S=new THREE.Vector3(),_VP_M=new THREE.Matrix4();
const _BL_L=[];
function recBlast(x,y,s){const t=performance.now()/1000;if(_BL_L.length>=16)_BL_L.shift();_BL_L.push({x,y,r:Math.max(42,s*2.4),s,t});}
function recentBlast(x,y){const t=performance.now()/1000;for(let i=_BL_L.length-1;i>=0;i--){const b=_BL_L[i];if(t-b.t>.45)continue;const dx=x-b.x,dy=y-b.y,d=Math.hypot(dx,dy);if(d<b.r&&d>.5){const k=Math.min(18,(b.s*.42)*(1-d/b.r)+4);return [dx/d*k,dy/d*k];}}return null;}
function ruinClearChunk(ck){if(!RUIN_IM||!RUIN_N||!ck||!ck.items)return;const d=RUIN_IM.userData,L=d.pts;if(!L)return;let ch=0;
  for(let bi=0;bi<ck.items.length;bi++){const b=ck.items[bi][1];for(let i=0;i<RUIN_N;i++){const p=L[i];if(!p)continue;if(Math.abs(p[0]-b.x)<b.w&&Math.abs(p[1]-b.y)<b.d){TMPM.makeScale(0,0,0);RUIN_IM.setMatrixAt(i,TMPM);L[i]=null;ch=1;}}}
  if(ch)RUIN_IM.instanceMatrix.needsUpdate=true;}
const fxPH=()=>typeof POST!=='undefined'&&!!POST.phone;
const BMIS=[],DEBRIS=[];
// only the live part of a dynamic buffer is uploaded each frame (r159+: addUpdateRange replaces updateRange)
function fxUpd(A,count){if(A.clearUpdateRanges){A.clearUpdateRanges();A.addUpdateRange(0,count);}else{A.updateRange.offset=0;A.updateRange.count=count;}A.needsUpdate=true;}
// chunks of a destroyed structure thrown out by the blast, tumbling and bouncing until they settle
// rock chunks share a few quantised materials (they used to make one material per chunk: up to 110 live ones, never freed)
const CHUNKM=new Map();let CHUNKDM=null;function chunkDM(){return CHUNKDM||(CHUNKDM=new THREE.MeshDepthMaterial());}
function chunkMat(col){const q=Math.floor(Math.random()*6),k=col+q;let m=CHUNKM.get(k);if(!m){m=new THREE.MeshStandardMaterial({color:new THREE.Color(col).multiplyScalar(.7+q*.07),roughness:.95});CHUNKM.set(k,m);}return m;}
// Shapes that are built once and reused for the whole battle (strike markers, ping rings, missiles, rock chunks, rubble heaps,
// banners). The GPU memory clean-up (gpuGc, below) must never free them: it used to free any shape not on screen at that
// moment, so each of these was sent to the graphics card again in the very frame a strike needed it.
const GC_KEEP=new Set();function gcKeep(g){if(g)GC_KEEP.add(g);return g;}
// shapes shared by every strike warning marker and every ping ring (built once; never one per marker)
let MKG=null,PINGG=null;function mkGeo(){if(!MKG){MKG={ring:new THREE.RingGeometry(.95,1,56).rotateX(-Math.PI/2),inner:new THREE.RingGeometry(.9,1,56).rotateX(-Math.PI/2),disc:new THREE.CircleGeometry(1,48).rotateX(-Math.PI/2),bar:new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2)};for(const k in MKG)gcKeep(MKG[k]);}return MKG;}
function pingGeo(){return PINGG||(PINGG=gcKeep(new THREE.RingGeometry(.9,1,64).rotateX(-Math.PI/2)));}
function chunkGeos(){if(CHUNKG)return CHUNKG;CHUNKG=[0,1,2,3,4].map(i=>gcKeep(rockGeo(40+i*7,0,.6+i*.07,.55)));for(let i=0;i<3;i++){const g=rockGeo(80+i*11,0,.5,.42);g.scale(1.5,.42,1.15);CHUNKG.push(gcKeep(g));}return CHUNKG;}
const _CP=[];let CHUNKG=null;function chunks(x,y,size,col,n){if(!inView(x,y,.3))return;chunkGeos();const g0=groundH(x,y),cap=fxPH()?56:128;n=Math.round(n*(fxPH()?1.4:2.3));for(let i=0;i<n&&DEBRIS.length<cap;i++){let d=_CP.pop();if(!d)break;const s=rnd(.022,.085)*size,dk=Math.random()<.35,mm=chunkMat(dk?'#2f2b27':col),cg=CHUNKG[i%CHUNKG.length],m=d.m;m.geometry=cg;m.material=mm;m.castShadow=false;m.userData.noDepth=true;m.visible=true;if(!m.parent)SCN.add(m);m.scale.set(s*rnd(.8,1.5),s*rnd(.5,1),s*rnd(.7,1.3));const a=Math.random()*6.28,r=Math.random()*size*.25;m.position.set(x+Math.cos(a)*r,g0+rnd(4,size*.4),y+Math.sin(a)*r);const sp=rnd(30,100);d.vx=Math.cos(a)*sp;d.vz=Math.sin(a)*sp;d.vh=rnd(50,140);d.wx=rnd(-9,9);d.wy=rnd(-9,9);d.wz=rnd(-9,9);d.t=0;d.rest=0;d.chunk=1;d.sz=s;d.hot=dk?1:0;DEBRIS.push(d);}
  for(let i=0;i<Math.min(22,8+(size/5|0));i++){const a=rnd(0,6.28),v=rnd(20,75);part({x,y,h:g0+rnd(2,8),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(60,160),c:[.32,.27,.21],s:rnd(.9,1.8),f:.85,grav:1,bounce:1,d:rnd(1,1.8)});}
  for(let i=0;i<4;i++){const a=rnd(0,6.28),v=rnd(12,38);part({x:x+rnd(-size*.2,size*.2),y:y+rnd(-size*.2,size*.2),h:g0+6,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rise:rnd(4,12),c:[.74,.69,.62],s:rnd(8,14),g:8,d:rnd(.65,1.15),a:.42});}}
function debrisTick(dt){if(!DEBRIS.length)return;const lv=(typeof fxLv==='function'&&fxLv())||0;let w=0;for(const d of DEBRIS){d.t+=dt;const m=d.m;if(!d.rest){d.vh-=220*dt;m.position.x+=d.vx*dt;m.position.z+=d.vz*dt;m.position.y+=d.vh*dt;m.rotation.x+=d.wx*dt;m.rotation.y+=d.wy*dt;m.rotation.z+=d.wz*dt;
    const g=groundH(m.position.x,m.position.z)+(d.sz?d.sz*.2:1.5);if(m.position.y<g){m.position.y=g;if(Math.abs(d.vh)<25){d.rest=1;}else{d.vh=-d.vh*.32;d.vx*=.55;d.vz*=.55;d.wx*=.5;d.wy*=.5;d.wz*=.5;for(let q=0;q<6;q++)part({x:m.position.x,y:m.position.z,h:g,vx:rnd(-25,25),vy:rnd(-25,25),c:C_DUST,s:rnd(5,9),g:10,d:rnd(.6,1),a:.45});}}
    if(Math.random()<dt*(d.hot&&lv<3?22:14))part({x:m.position.x,y:m.position.z,h:m.position.y,rise:20,c:C_DARK,c2:C_SOOT,ck:.7,s:rnd(4,7),d:rnd(1.0,1.8),a:.52,fxk:1});
    if(d.hot&&lv<3&&d.t<1.6&&Math.random()<dt*16)part({x:m.position.x,y:m.position.z,h:m.position.y,vx:rnd(-22,22),vy:rnd(-22,22),vh:rnd(12,48),add:true,c:C_FIRE2,s:rnd(1.6,3.0),f:.65,grav:1,d:rnd(.22,.48),a:.9});}
  const maxT=d.chunk?25:20;if(!d.chunk&&d.t>maxT-3)m.position.y-=dt*2.0;
  if(d.t>maxT){if(d.chunk){m.visible=false;d.hot=0;if(_CP.length<128)_CP.push(d);else SCN.remove(m);}else SCN.remove(m);continue;}DEBRIS[w++]=d;}DEBRIS.length=w;}const _bmA=new THREE.Vector3(),_bmB=new THREE.Vector3(),_bmUp=new THREE.Vector3(0,1,0);
const FLOATS=[],PARTS=[],TRACERS=[],VPROJ=[],MARKERS=[],PLANES=[],WRECKS=[],PINGS=[],BODIES=[];let shake=0,flash=0,decI=0,trkI=0,lightI=0;
// Infantry death (view only). A fallen figure flinches as the round hits, the legs give way, the body topples (accelerating like a
// real fall, not an even tip), lands with a small rebound and settles limp. Styles: 0 crumple sideways, 1 face-down, 2 backwards,
// 3 drop to the knees then pitch forward, 4 already prone (slumps). Skinned figures (W: the walk rig from setupWalk) also bend
// thighs, knees, spine and head, blended from whatever pose they died in; the low-detail figure only tilts.
const DQ=new THREE.Quaternion();
function deathMk(f,dl,kx,ky){if(f.userData.dth)return{end:1};const ud=f.userData,W=ud.legs&&ud.legs.uL?ud.legs:null,md=Math.random(),kl=kx!=null?Math.hypot(kx,ky):0,ka=Math.min(18,kl),st=(ud.ps||0)>.7?4:ka>9?(md<.48?1:2):md<.3?0:md<.6?1:md<.82?2:3;
  if(ud.rgA&&typeof rgOff==='function')rgOff(f,ud);const q0={};if(W)for(const k in W){const j=W[k];if(j&&j.b)q0[k]=j.b.quaternion.clone();}
  return{f,dl,st,h:Math.random()<.5?-1:1,W,q0,yw:rnd(-.7,.7)*(ka>9?1.35:1),hy:rnd(-1,1),ft:rnd(.42,.6),as:rnd(.5,1),kx:ka>0?kx:0,ky:ka>0?ky:0,ka,base:f.position.clone(),by:f.rotation.y,rx0:f.rotation.x,rz0:f.rotation.z,sh:W?Math.hypot(W.kz,W.ky):1.5,dust:0,end:0};}
function deathStep(g,t,x,y){if(g.end)return;t-=g.dl;if(t<0)return;const f=g.f,W=g.W,st=g.st,h=g.h,S=v=>{v=v<0?0:v>1?1:v;return v*v*(3-2*v);};
  const fl=Math.sin(Math.PI*Math.min(1,t/.13)),kt=st===3?.45:0,kn1=st===3?S(t/.35):0,t0=t-.08-kt,tt=Math.max(0,t0)/g.ft,p=Math.min(1,tt*tt),
    tau=t0-g.ft,bo=tau>=0&&tau<.3?Math.sin(Math.PI*tau/.3)*Math.exp(-tau*6)*.12:0,P=p*(1-bo),c=S((t-.05)/(g.ft*.8+kt)),bell=Math.sin(Math.PI*c);
  // whole figure: tilt about the feet, slide and lift so the torso rests on the ground instead of in it
  let rx=0,rz=0,dy=0,dz=0;
  if(st===0){rz=h*1.5*P;rx=g.hy*.3*P;dy=-.6*P;}else if(st===1){rx=1.45*P;dz=-3.2*P;dy=.5*P;}else if(st===2){rx=-1.35*P;dy=.5*P;}
  else if(st===3){rx=1.3*P;rz=h*.35*P;dz=-2.2*P;dy=-g.sh*kn1*(1-P)+.3*P;}else{rx=g.rx0;rz=g.rz0;}
  if(st!==4)rx-=.12*fl;f.rotation.x=rx;f.rotation.z=rz;f.rotation.y=g.by+g.yw*P;f.position.y=g.base.y+dy;f.position.z=g.base.z+dz;
  if(!g.dust&&tau>=0){g.dust=1;if(x!=null)part({x,y,h:groundH(x,y)+1,vx:rnd(-14,14),vy:rnd(-14,14),c:C_DUST,s:rnd(4,6),g:6,d:.7,a:.4});}
  if(W){const a=g.as;let uL,uR,kL,kR,sp,hd,hy=g.hy*c,hp=0;
    if(st===0){uL=.8*a;uR=.25;kL=1.2*a;kR=.5;sp=-.35;hd=-.25;hy*=.6;hp=h*.25;}
    else if(st===1){uL=.15;uR=.05+.3*a;kL=.3;kR=.7*a;sp=.1;hd=.35;hy*=1.1;hp=h*.15;}
    else if(st===2){uL=.45*a;uR=.2;kL=.7*a;kR=.35;sp=.25;hd=.45;hy*=.5;}
    else if(st===3){uL=1.2;uR=1.05;kL=1.6;kR=1.5;sp=-.5;hd=-.3;hy*=.8;}
    else{sp=0;hd=-.3;}
    if(st===3){const q=Math.max(kn1*.12,P);wSet(W.uL,uL*q,0);wSet(W.uR,uR*q,0);wSet(W.lL,-kL*kn1,0);wSet(W.lR,-kR*kn1,0);}
    else if(st!==4){wSet(W.uL,uL*c+.4*bell,0);wSet(W.uR,uR*c+.35*bell,0);wSet(W.lL,-(kL*c+.7*bell),0);wSet(W.lR,-(kR*c+.6*bell),0);wSet(W.fL,.25*c,0);wSet(W.fR,.2*c,0);}
    wSet(W.hip,0,hp*c);wSet(W.sp,sp*c+.25*fl,0);wSet(W.ch,sp*.5*c+.1*fl,0);wSet(W.hd,hd*c+.35*fl,hy);
    const bw=S(t/.12);if(bw<1)for(const k in g.q0){const j=W[k];if(!j||(st===4&&/^[ulf][LR]$/.test(k)))continue;DQ.copy(j.b.quaternion);j.b.quaternion.copy(g.q0[k]).slerp(DQ,bw);}}
  if(g.ka){const kt=Math.min(1,Math.max(0,t)/(g.ft||.48)),kp=kt*kt*(3-2*kt);f.position.x=g.base.x+g.kx*kp;f.position.z+=g.ky*kp;f.position.y+=Math.sin(kp*Math.PI)*g.ka*.36;}
  if(tau>.4)g.end=1;}
function mkPoints(blend){const g=new THREE.BufferGeometry(),pos=new Float32Array(PMAX*3),col=new Float32Array(PMAX*3),sz=new Float32Array(PMAX),al=new Float32Array(PMAX),sd=new Float32Array(PMAX);
  g.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('pcol',new THREE.BufferAttribute(col,3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('size',new THREE.BufferAttribute(sz,1).setUsage(THREE.DynamicDrawUsage));g.setAttribute('alpha',new THREE.BufferAttribute(al,1).setUsage(THREE.DynamicDrawUsage));g.setAttribute('seed',new THREE.BufferAttribute(sd,1).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.ShaderMaterial({uniforms:{scale:{value:600},smk:{value:smokeTex()},hot:{value:blend===THREE.AdditiveBlending?1.:0.},dep:{value:null},sres:{value:new THREE.Vector2(1,1)},nf:{value:new THREE.Vector2(40,9000)},soft:{value:0},amb:WXAMB,sunD:typeof WXSUN!=='undefined'?WXSUN:{value:new THREE.Vector3(-.55,.65,-.35).normalize()},fogC:{value:new THREE.Color(.7,.65,.55)},fogNF:{value:new THREE.Vector2(1800,7200)}},transparent:true,depthWrite:false,blending:blend,
    vertexShader:`uniform float scale;uniform vec3 sunD;attribute float size;attribute float alpha;attribute float seed;attribute vec3 pcol;varying float va;varying vec3 vc;varying float vr;varying vec3 vSD;varying float vSz;varying float vFD;void main(){va=alpha;vc=pcol;vr=seed;vSz=size;vec3 sv=(viewMatrix*vec4(sunD,0.)).xyz;vSD=normalize(sv+vec3(0.,0.,1e-4));vec4 mv=modelViewMatrix*vec4(position,1.);vFD=-mv.z;gl_PointSize=min(220.,size*scale/-mv.z);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D smk,dep;uniform float hot,soft;uniform vec2 sres,nf,fogNF;uniform vec3 amb,fogC;float lz(float d){return nf.x*nf.y/(nf.y-(nf.y-nf.x)*d);}varying float va;varying vec3 vc;varying float vr;varying vec3 vSD;varying float vSz;varying float vFD;void main(){vec2 d=gl_PointCoord-.5;float an=vr*6.283;vec2 q=vec2(cos(an)*d.x-sin(an)*d.y,sin(an)*d.x+cos(an)*d.y)+.5;vec2 cell=vec2(step(.5,fract(vr*7.)),step(.5,fract(vr*13.)))*.5;float s=texture2D(smk,cell+clamp(q,0.,1.)*.5).r;float r=length(d)*2.;float core=smoothstep(.05,.48,s)*smoothstep(1.,.16,r+(s-.5)*.50);float a=min(.96,va*core*(1.+max(0.,va-.52)*.95));if(a<.004)discard;if(soft>.5){float sz=lz(texture2D(dep,gl_FragCoord.xy/sres).x),fz=lz(gl_FragCoord.z);a*=clamp((sz-fz)/max(5.,vSz*.58),0.,1.);if(a<.004)discard;}vec3 c;if(hot>.5){float heat=clamp(s*1.42*va,0.,1.);float bb=smoothstep(.40,.92,heat);vec3 fire=mix(vc*vec3(1.16,.34,.09),mix(vc*1.32,vec3(2.15,1.72,1.12),bb),smoothstep(.08,.60,heat));c=fire*(1.08+s*.86);}else{vec3 bN=normalize(vec3(d.x*1.85,-d.y*1.85,sqrt(max(.08,1.-min(1.,r*r)))+(s-.5)*.65));float ndL=clamp(dot(bN,vSD)*.62+.46+(s-.45)*.42,1e-4,1.);float coreAO=mix(.66,1.12,(1.-core*.52)*(.55+.45*s));vec3 shd=mix(vec3(.42,.48,.62),vec3(1.36,1.22,1.00),ndL)*coreAO*1.44*amb;float fwd=(1.-core)*pow(ndL,2.0)*.40+core*pow(ndL,3.2)*.15;float emb=smoothstep(.75,2.1,vc.r-vc.b);c=vc*shd+vec3(.32,.26,.20)*fwd*amb+vec3(1.55,.52,.12)*(core*s*emb*1.35);}vec3 lc=pow(max(c,0.),vec3(2.2));float fk=smoothstep(fogNF.x,fogNF.y,vFD);if(hot>.5)lc*=1.-.65*fk;else lc=mix(lc,fogC,fk);gl_FragColor=vec4(lc,a);}`});
  const p=new THREE.Points(g,m);p.frustumCulled=false;p.renderOrder=5;SCN.add(p);return{g,pos,col,sz,al,sd,p,m};}
function smokeTex(){if(smokeTex.t)return smokeTex.t;const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,n,n);
  const id=x.createImageData(n,n);let rn;const mkRn=()=>{rn=[];for(let o=0;o<5;o++){const S=4<<o,a=[];for(let i=0;i<(S+1)*(S+1);i++)a.push(Math.random());rn.push([S,a]);}};
  const vn=(u,v,S,a)=>{const fx=u*S,fy=v*S,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),A=a[iy*(S+1)+ix],B=a[iy*(S+1)+ix+1],C=a[(iy+1)*(S+1)+ix],D=a[(iy+1)*(S+1)+ix+1];return (A*(1-sx)+B*sx)*(1-sy)+(C*(1-sx)+D*sx)*sy;};
  for(let q=0;q<4;q++){mkRn();const ox=(q%2)*128,oy=(q>>1)*128;for(let py=0;py<128;py++)for(let px=0;px<128;px++){const u=px/128,v=py/128;let f=0,amp=.5;for(const [S,a] of rn){f+=vn(u,v,S,a)*amp;amp*=.5;}
      const dx=u-.5,dy=v-.5,r=Math.sqrt(dx*dx+dy*dy)*2;const m=Math.max(0,1-r*r*(1.1-f*.6))*Math.max(0,Math.min(1,(0.92-r)/0.25));const val=Math.max(0,Math.min(1,(f*1.35-.18)))*m;const k=((oy+py)*n+ox+px)*4;id.data[k]=id.data[k+1]=id.data[k+2]=val*255;id.data[k+3]=255;}}
  x.putImageData(id,0,0);
  const t=new THREE.CanvasTexture(c);smokeTex.t=t;return t;}
const TR_MAX=1600;
function trTex(){if(trTex.t)return trTex.t;const W=64,H=16,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H),d=id.data;
  for(let py=0;py<H;py++){const v=(py+.5)/H,dy=(v-.5)*2,coreV=Math.exp(-dy*dy*16.),haloV=Math.exp(-dy*dy*3.6)*.55,gv=Math.min(1,coreV+haloV)*Math.max(0,1-Math.pow(Math.abs(dy),3));
    for(let px=0;px<W;px++){const u=(px+.5)/W,hu=u<=.88?Math.pow(u/.88,1.35):Math.max(0,1-Math.pow((u-.88)/.12,1.8)),tip=Math.exp(-Math.pow((u-.86)/.09,2))*coreV,a=Math.max(0,Math.min(255,Math.round(255*Math.min(1,hu*gv+tip*.35)))),k=(py*W+px)*4;
      d[k]=255;d[k+1]=255;d[k+2]=255;d[k+3]=a;}}
  x.putImageData(id,0,0);return trTex.t=gcKeep(new THREE.CanvasTexture(c));}
function emitTrQuad(tp,tc,n,ax,ay,az,bx,by,bz,w,cr,cg,cb,cr0,cg0,cb0,cx,cy,cz){
  if(n>=TR_MAX)return n;
  const dx=bx-ax,dy=by-ay,dz=bz-az,mx=(ax+bx)*.5,my=(ay+by)*.5,mz=(az+bz)*.5,vx=cx-mx,vy=cy-my,vz=cz-mz;
  let sx=dy*vz-dz*vy,sy=dz*vx-dx*vz,sz=dx*vy-dy*vx,sl=Math.hypot(sx,sy,sz);
  const dl=Math.hypot(dx,dy,dz),vl=Math.hypot(vx,vy,vz);
  if(!(sl>1e-5*(dl||1)*(vl||1))){
    if(Math.abs(dx)<.9*(dl||1)){sx=0;sy=dz;sz=-dy;}else{sx=-dz;sy=0;sz=dx;}
    sl=Math.hypot(sx,sy,sz);
    if(!(sl>1e-8)){sx=1;sy=0;sz=0;sl=1;}
  }
  const inv=1/sl;sx*=inv;sy*=inv;sz*=inv;
  const wt=w*.28,wh=w,o=n*12;
  tp[o]=ax-sx*wt;tp[o+1]=ay-sy*wt;tp[o+2]=az-sz*wt;tc[o]=cr0;tc[o+1]=cg0;tc[o+2]=cb0;
  tp[o+3]=ax+sx*wt;tp[o+4]=ay+sy*wt;tp[o+5]=az+sz*wt;tc[o+3]=cr0;tc[o+4]=cg0;tc[o+5]=cb0;
  tp[o+6]=bx-sx*wh;tp[o+7]=by-sy*wh;tp[o+8]=bz-sz*wh;tc[o+6]=cr;tc[o+7]=cg;tc[o+8]=cb;
  tp[o+9]=bx+sx*wh;tp[o+10]=by+sy*wh;tp[o+11]=bz+sz*wh;tc[o+9]=cr;tc[o+10]=cg;tc[o+11]=cb;
  return n+1;}
function initFX(){PN_=mkPoints(THREE.NormalBlending);PA_=mkPoints(THREE.AdditiveBlending);PA_.p.renderOrder=6;
  const tg=new THREE.BufferGeometry();
  tg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TR_MAX*12),3).setUsage(THREE.DynamicDrawUsage));
  tg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(TR_MAX*12),3).setUsage(THREE.DynamicDrawUsage));
  const uv=new Float32Array(TR_MAX*8),idx=new Uint16Array(TR_MAX*6);
  for(let i=0;i<TR_MAX;i++){const u=i*8,b=i*4,k=i*6;uv[u]=0;uv[u+1]=0;uv[u+2]=0;uv[u+3]=1;uv[u+4]=1;uv[u+5]=0;uv[u+6]=1;uv[u+7]=1;idx[k]=b;idx[k+1]=b+1;idx[k+2]=b+2;idx[k+3]=b+1;idx[k+4]=b+3;idx[k+5]=b+2;}
  tg.setAttribute('uv',new THREE.BufferAttribute(uv,2));tg.setIndex(new THREE.BufferAttribute(idx,1));tg.setDrawRange(0,0);gcKeep(tg);
  TRC=new THREE.Mesh(tg,new THREE.MeshBasicMaterial({map:trTex(),vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));TRC.frustumCulled=false;TRC.renderOrder=6;SCN.add(TRC);
  {const st=gcKeep((()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),h=n/2,g=x.createRadialGradient(h,h,h*.42,h,h,h*.99);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.52,'rgba(255,255,255,.12)');g.addColorStop(.72,'rgba(255,255,255,.72)');g.addColorStop(.84,'rgba(255,255,255,.98)');g.addColorStop(.94,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,n,n);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;})()),rg=gcKeep(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2));for(let i=0;i<10;i++){const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({map:st,color:0xd8ccb4,transparent:true,opacity:0,depthWrite:false}));m.visible=false;m.scale.setScalar(.001);m.position.set(0,-500,0);m.renderOrder=2;m.frustumCulled=false;SCN.add(m);SHOCKS.push({m,t:9,d:1,r0:1,r1:1,a0:0,x:0,y:0});}}
  initWash();initWake();initRuts();
  {for(const m of [PROJ_MSL,PROJ_FLM,PROJ_SHL,CASINGS,RUIN_IM])if(m&&m.parent)m.parent.remove(m);
  PROJ_MSL=PROJ_FLM=PROJ_SHL=CASINGS=RUIN_IM=null;RUIN_N=0;CAS_L.length=0;_BL_L.length=0;
  _MKPOOL.length=0;_PGPOOL.length=0;_FLGPOOL.length=0;_RUBPOOL.length=0;_CP.length=0;SCARQ.length=0;FXQ.length=0;
  const PH=typeof gfxPhone==='function'&&gfxPhone();
  for(let i=0;i<(PH?2:5);i++){const l=new THREE.PointLight(0xffa860,0,320,2);l.position.set(-999,-999,-999);SCN.add(l);LIGHTS.push(l);}
  {const l=new THREE.PointLight(0xff8a3a,0,170,2);l.position.set(-999,-999,-999);SCN.add(l);WLIGHTS.push(l);}
  // muzzle flashes and tracers get their own short-lived light on PCs; illumination flares get one cold-white light on PCs
  if(!PH){const l=new THREE.PointLight(0xdfe8ff,0,520,1.6);l.position.set(-999,-999,-999);SCN.add(l);FLL.push(l);}
  if(!PH)for(let i=0;i<3;i++){const l=new THREE.PointLight(0xffa852,0,180,2);l.position.set(-999,-999,-999);l.userData={d:.065,t:0};SCN.add(l);MLIGHTS.push(l);}
  const mGeo=typeof mslGeo==='function'?mslGeo('ball'):gcKeep(new THREE.ConeGeometry(1.4,14,8)),mMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.42,metalness:.45,envMapIntensity:.9});
  PROJ_MSL=new THREE.InstancedMesh(mGeo,mMat,512);PROJ_MSL.count=0;PROJ_MSL.frustumCulled=false;PROJ_MSL.castShadow=false;PROJ_MSL.userData.noDepth=true;PROJ_MSL.renderOrder=4;SCN.add(PROJ_MSL);
  const fGeo=typeof mslFlameGeo==='function'?mslFlameGeo().outer:gcKeep(new THREE.ConeGeometry(1,1,8,1,true).rotateX(Math.PI).translate(0,-.5,0)),fMat=new THREE.MeshBasicMaterial({color:new THREE.Color(2.9,1.45,.48),transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
  PROJ_FLM=new THREE.InstancedMesh(fGeo,fMat,512);PROJ_FLM.count=0;PROJ_FLM.frustumCulled=false;PROJ_FLM.castShadow=false;PROJ_FLM.userData.noDepth=true;PROJ_FLM.renderOrder=6;SCN.add(PROJ_FLM);
  const sGeo=typeof mslGeo==='function'?mslGeo('shell'):gcKeep(new THREE.ConeGeometry(1.2,9.5,8)),sMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.65,envMapIntensity:1.1});
  PROJ_SHL=new THREE.InstancedMesh(sGeo,sMat,256);PROJ_SHL.count=0;PROJ_SHL.frustumCulled=false;PROJ_SHL.castShadow=false;PROJ_SHL.userData.noDepth=true;PROJ_SHL.renderOrder=4;SCN.add(PROJ_SHL);
  const cGeo=gcKeep(new THREE.CylinderGeometry(.22,.24,.85,6).rotateZ(Math.PI/2)),cMat=new THREE.MeshStandardMaterial({color:new THREE.Color('#d6a844'),roughness:.28,metalness:.88,envMapIntensity:1.1});
  CASINGS=new THREE.InstancedMesh(cGeo,cMat,CAS_MAX);CASINGS.count=0;CASINGS.frustumCulled=false;CASINGS.castShadow=false;CASINGS.userData.noDepth=true;CASINGS.renderOrder=3;SCN.add(CASINGS);
  // Pre-populate pooled debris chunks (zero mid-battle Mesh allocations during tank cookoffs / explosions)
  {const cg=chunkGeos(),dm=chunkDM(),mm=chunkMat('#2f2b27'),nc=PH?32:64;for(let i=0;i<nc;i++){const m=new THREE.Mesh(cg[i%cg.length],mm);m.castShadow=false;m.userData.noDepth=true;m.customDepthMaterial=dm;m.visible=false;m.position.set(0,-500,0);SCN.add(m);_CP.push({m,vx:0,vz:0,vh:0,wx:0,wy:0,wz:0,t:0,rest:0,chunk:1,sz:0,hot:0});}}
  // Pre-populate strike warning markers, ping rings, and ruined city block instanced mesh so first strike allocates 0 meshes/materials
  for(let i=0;i<(PH?3:6);i++){const m=_mkAlloc();for(const o of m.objs)o.visible=false;_MKPOOL.push(m);}
  {const pg=pingGeo();for(let i=0;i<(PH?4:8);i++){const m=new THREE.Mesh(pg,new THREE.MeshBasicMaterial({color:0xffd646,transparent:true,depthWrite:false}));m.visible=false;SCN.add(m);_PGPOOL.push(m);}}
  if(typeof rubGeo==='function'){mats();const rg=rubGeo(0);if(rg){RUIN_IM=new THREE.InstancedMesh(rg,MAT.std,256);RUIN_IM.count=0;RUIN_IM.frustumCulled=false;RUIN_IM.castShadow=false;RUIN_IM.receiveShadow=true;RUIN_IM.userData={pts:new Array(256)};SCN.add(RUIN_IM);}}}}
// a quick orange flash that lights the ground around a firing gun (PC only; the light count is fixed at start-up)
function mlight(x,y,h,k,dist,dur){if(!MLIGHTS.length||(typeof SET!=='undefined'&&SET&&SET.gfx==='low')||(typeof fxLv==='function'&&fxLv()>=3)||!inView(x,y,.08))return;
  const ni=k*WXFX*LUX;let L=MLIGHTS[0];for(let i=1;i<MLIGHTS.length;i++)if(MLIGHTS[i].intensity<L.intensity)L=MLIGHTS[i];
  if(L.intensity>ni*.65)return;L.position.set(x,h+5,y);L.intensity=ni;L.distance=dist;L.userData.d=dur||.065;L.userData.t=0;}
function radTex(stops,n=64){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),g=x.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);stops.forEach(([o,s])=>g.addColorStop(o,s));x.fillStyle=g;x.fillRect(0,0,n,n);return new THREE.CanvasTexture(c);}
function mkDecalNorm(n,mode){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),id=x.createImageData(n,n),A=id.data,h=n*.5;
  for(let py=0;py<n;py++)for(let px=0;px<n;px++){const u=(px-h)/h,v=(py-h)/h,r=Math.hypot(u,v);let dx=0,dz=0;
    if(mode===0){const slope=r<.45?2.2*(1-r/.45):r<.82?-1.4*Math.sin((r-.45)/.37*Math.PI):0,inv=1/Math.max(.08,r);dx=u*inv*slope;dz=v*inv*slope;}
    else if(mode===1){const f=1-Math.min(1,r);dx=Math.sin(px*.7+py*1.1)*Math.cos(py*.8-px*.5)*.28*f;dz=Math.cos(px*.9-py*.6)*.28*f;}
    else{const edge=Math.min(1,Math.min(px/5,(n-1-px)/5));dx=0;dz=Math.cos((py/n)*Math.PI*18)*.85*edge;}
    const ln=1/Math.sqrt(dx*dx+dz*dz+1),k=(py*n+px)*4;A[k]=Math.max(0,Math.min(255,Math.round((dx*ln*.5+.5)*255)));A[k+1]=Math.max(0,Math.min(255,Math.round((-dz*ln*.5+.5)*255)));A[k+2]=Math.max(0,Math.min(255,Math.round((ln*.5+.5)*255)));A[k+3]=255;}
  x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=2;return gcKeep(t);}
function buildDecals(){for(const d of [SCORCH,TRACKS,CRATER])if(d){SCN.remove(d);}decI=trkI=crI=0;resetRuts();
  const mk=(n,tex,op,norm,ns)=>{tex.colorSpace=THREE.SRGBColorSpace;const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:tex,normalMap:norm||null,normalScale:new THREE.Vector2(ns||1,ns||1),transparent:true,depthWrite:false,opacity:op,roughness:.94,metalness:0,envMapIntensity:.28,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),n);
    for(let i=0;i<n;i++){TMPM.makeScale(0,0,0);m.setMatrixAt(i,TMPM);}m.count=1;m.castShadow=false;m.receiveShadow=true;m.userData.noDepth=true;m.renderOrder=1;m.frustumCulled=false;SCN.add(m);return m;};
  SCORCH=mk(320,(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),h=n/2;
    const g=x.createRadialGradient(h,h,0,h,h,h*.92);g.addColorStop(0,'rgba(22,19,16,.62)');g.addColorStop(.35,'rgba(30,26,21,.38)');g.addColorStop(.68,'rgba(40,35,28,.14)');g.addColorStop(1,'rgba(40,35,28,0)');x.fillStyle=g;x.fillRect(0,0,n,n);
    for(let i=0;i<28;i++){const a=Math.random()*6.283,l=h*(.42+Math.random()*.42),w=2+Math.random()*5;x.strokeStyle=`rgba(26,22,18,${.06+Math.random()*.10})`;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(h+Math.cos(a)*14,h+Math.sin(a)*14);x.lineTo(h+Math.cos(a)*l,h+Math.sin(a)*l);x.stroke();}
    for(let i=0;i<44;i++){const a=Math.random()*6.283,r=Math.random()*h*.78,z=2+Math.random()*5;x.fillStyle=`rgba(26,22,18,${.06+Math.random()*.12})`;x.beginPath();x.arc(h+Math.cos(a)*r,h+Math.sin(a)*r,z,0,6.283);x.fill();}
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;})(),.50,mkDecalNorm(128,1),.38);TRACKS=mk(1600,(()=>{ // groundreal: soft tread print - feathered sides, ends that fade so overlapping prints join into one even rut (the old hard 16x32 stripes stepped like a staircase)
    const c=document.createElement('canvas');c.width=32;c.height=64;const x=c.getContext('2d'),g=x.createImageData(32,64);
    for(let j=0;j<64;j++)for(let i=0;i<32;i++){const u=(i+.5)/32,v=(j+.5)/64,side=Math.min(1,Math.min(u,1-u)/.3),end=Math.min(1,Math.min(v,1-v)/.25),bar=.72+.28*Math.pow(Math.abs(Math.sin(v*Math.PI*9)),3),k=(j*32+i)*4;
      g.data[k]=58;g.data[k+1]=50;g.data[k+2]=40;g.data[k+3]=Math.round(255*.62*side*side*(3-2*side)*end*bar);}
    x.putImageData(g,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;})(),.42,mkDecalNorm(32,2),.78);
  CRATER=mk(160,(()=>{const n=256,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d'),h=n/2;
    let g=x.createRadialGradient(h,h,0,h,h,h*.95);g.addColorStop(0,'rgba(36,29,22,.68)');g.addColorStop(.28,'rgba(50,42,32,.50)');g.addColorStop(.54,'rgba(68,57,44,.24)');g.addColorStop(.78,'rgba(76,65,50,.08)');g.addColorStop(1,'rgba(76,65,50,0)');x.fillStyle=g;x.fillRect(0,0,n,n);
    for(let i=0;i<36;i++){const a=Math.random()*6.283,r0=h*(.46+Math.random()*.12),l=r0+h*(.08+Math.random()*.28);x.strokeStyle=`rgba(${Math.random()<.5?'54,45,34':'88,75,58'},${.06+Math.random()*.10})`;x.lineWidth=1.5+Math.random()*3;x.lineCap='round';x.beginPath();x.moveTo(h+Math.cos(a)*r0,h+Math.sin(a)*r0);x.lineTo(h+Math.cos(a)*l,h+Math.sin(a)*l);x.stroke();}
    for(let i=0;i<40;i++){const a=Math.random()*6.283,r=h*(.38+Math.random()*.42),z=1.5+Math.random()*3.5;x.fillStyle=`rgba(${Math.random()<.5?'48,40,30':'96,82,64'},${.08+Math.random()*.12})`;x.beginPath();x.arc(h+Math.cos(a)*r,h+Math.sin(a)*r,z,0,6.283);x.fill();}
    g=x.createRadialGradient(h*.84,h*.84,0,h,h,h*.56);g.addColorStop(0,'rgba(0,0,0,.14)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,n,n);
    g=x.createRadialGradient(h*1.16,h*1.16,0,h*1.1,h*1.1,h*.48);g.addColorStop(0,'rgba(180,165,140,.05)');g.addColorStop(1,'rgba(180,165,140,0)');x.fillStyle=g;x.fillRect(0,0,n,n);
    const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t;})(),.52,mkDecalNorm(128,0),1.25);CRATER.renderOrder=2;}
const _decS=new THREE.Vector3(),_decUp=new THREE.Vector3(0,1,0),_decN=new THREE.Vector3(),_decQ=new THREE.Quaternion();
function _decDirty(m,i){const d=m.userData;if(d._d0===undefined||i<d._d0)d._d0=i;if(d._d1===undefined||i>d._d1)d._d1=i;}
function _decFlush(m){if(!m)return;const d=m.userData;if(d._d0===undefined||d._d0>d._d1)return;const A=m.instanceMatrix;if(A.clearUpdateRanges){A.clearUpdateRanges();A.addUpdateRange(d._d0*16,(d._d1-d._d0+1)*16);}A.needsUpdate=true;d._d0=1e9;d._d1=-1;}
function _groundDecal(m,i,x,y,s,r){const d=Math.max(4,s*.25),hx=groundH(x+d,y)-groundH(x-d,y),hz=groundH(x,y+d)-groundH(x,y-d);_decN.set(-hx/(d*2),1,-hz/(d*2)).normalize();
  _decQ.setFromUnitVectors(_decUp,_decN);TMPQ.setFromAxisAngle(_decUp,r||0).premultiply(_decQ);TMPM.compose(TMP.set(x,groundH(x,y)+.55,y),TMPQ,_decS.set(s,1,s));m.setMatrixAt(i,TMPM);_decDirty(m,i);}
function scorch(x,y,s){if(!SCORCH)return;const i=decI++%320;if(i+1>SCORCH.count)SCORCH.count=i+1;_groundDecal(SCORCH,i,x,y,s*2.4,Math.random()*6);}
function crater(x,y,s){if(!CRATER)return;const i=crI++%160;if(i+1>CRATER.count)CRATER.count=i+1;_groundDecal(CRATER,i,x,y,s,Math.random()*6);}
// Burst-queued scorch/crater: spreads expensive scarAdd() terrain rasterization across frames during MIRV/salvo strikes
const SCARQ=[];let _sqT=0,_sqN=0;
function scorchQ(x,y,s){const now=performance.now();if(now-_sqT>20){_sqT=now;_sqN=0;}if(++_sqN<=1){scorch(x,y,s);return;}if(SCARQ.length<64)SCARQ.push(0,x,y,s);}
function craterQ(x,y,s){const now=performance.now();if(now-_sqT>20){_sqT=now;_sqN=0;}if(++_sqN<=1){crater(x,y,s);return;}if(SCARQ.length<64)SCARQ.push(1,x,y,s);}
function _scarQFlush(){if(!SCARQ.length)return;const kind=SCARQ.shift(),x=SCARQ.shift(),y=SCARQ.shift(),s=SCARQ.shift();if(kind)crater(x,y,s);else scorch(x,y,s);}
// a tread print lies on the slope (tilted to the ground under it), so it never cuts into the hill in jagged pieces
const TRK_UP=new THREE.Vector3(0,1,0),TRK_N=new THREE.Vector3(),TRK_Q=new THREE.Quaternion(),TRK_S=new THREE.Vector3(3.4,1,10.6);
function track(x,y,a){if(!TRACKS)return;const i=trkI++%1600;if(i+1>TRACKS.count)TRACKS.count=i+1;const hx=groundH(x+2,y)-groundH(x-2,y),hz=groundH(x,y+2)-groundH(x,y-2);TRK_N.set(-hx/4,1,-hz/4).normalize();
  TRK_Q.setFromUnitVectors(TRK_UP,TRK_N);TMPQ.setFromAxisAngle(TRK_UP,-(a||0)+Math.PI/2).premultiply(TRK_Q);TMPM.compose(TMP.set(x,groundH(x,y)+.35,y),TMPQ,TRK_S);TRACKS.setMatrixAt(i,TMPM);_decDirty(TRACKS,i);}
// Persistent pooled twin track ruts (pre-allocated InstancedMesh ring buffer, zero per-frame allocations, gated off on Low / fxLv>=3)
const RUT_MAX=288;let RUT_IM=null,RUT_GEO=null,RUT_TEX=null,RUT_MAT=null,rutI=0,rutN=0;
const RUT_X=new Float32Array(RUT_MAX),RUT_Y=new Float32Array(RUT_MAX),RUT_Z=new Float32Array(RUT_MAX),RUT_A=new Float32Array(RUT_MAX),RUT_W=new Float32Array(RUT_MAX),RUT_L=new Float32Array(RUT_MAX),RUT_NX=new Float32Array(RUT_MAX),RUT_NZ=new Float32Array(RUT_MAX),RUT_AL=new Uint8Array(RUT_MAX);
const _RUT_UP=new THREE.Vector3(0,1,0),_RUT_N=new THREE.Vector3(),_RUT_Q=new THREE.Quaternion(),_RUT_Q2=new THREE.Quaternion(),_RUT_P=new THREE.Vector3(),_RUT_S=new THREE.Vector3(),_RUT_M=new THREE.Matrix4(),_RUT_C=new THREE.Color();
function rutTex(){if(RUT_TEX)return RUT_TEX;const W=128,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d'),id=x.createImageData(W,H),D=id.data;
  const ss=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  for(let py=0;py<H;py++){const v=(py+.5)/H,end=Math.min(ss(v/.22),ss((1-v)/.22)),gro=.78+.22*Math.pow(Math.abs(Math.sin(v*Math.PI*11)),2);
    for(let px=0;px<W;px++){const u=(px+.5)/W,dL=Math.abs(u-.22),dR=Math.abs(u-.78),d=Math.min(dL,dR);
      const trackCore=1-ss((d-.055)/.085),berm=Math.exp(-Math.pow((d-.135)/.035,2))*.22;
      const a=Math.max(0,Math.min(1,(trackCore*gro+berm)*end*.72)),k=(py*W+px)*4;
      D[k]=255;D[k+1]=255;D[k+2]=255;D[k+3]=Math.round(a*255);}}
  x.putImageData(id,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return RUT_TEX=gcKeep(t);}
function initRuts(){if(RUT_IM&&RUT_IM.parent)SCN.remove(RUT_IM);
  if(!RUT_GEO)RUT_GEO=gcKeep(new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2));
  if(!RUT_MAT)RUT_MAT=new THREE.MeshBasicMaterial({map:rutTex(),transparent:true,opacity:.54,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});
  RUT_IM=new THREE.InstancedMesh(RUT_GEO,RUT_MAT,RUT_MAX);
  _RUT_M.makeScale(0,0,0);_RUT_C.setRGB(1,1,1);
  for(let i=0;i<RUT_MAX;i++){RUT_IM.setMatrixAt(i,_RUT_M);RUT_IM.setColorAt(i,_RUT_C);}
  RUT_IM.count=1;RUT_IM.castShadow=false;RUT_IM.receiveShadow=false;RUT_IM.userData.noDepth=true;RUT_IM.renderOrder=1;RUT_IM.frustumCulled=false;SCN.add(RUT_IM);
  rutI=rutN=0;RUT_AL.fill(0);}
function resetRuts(){if(!RUT_IM)return;if(!RUT_IM.parent&&SCN)SCN.add(RUT_IM);
  _RUT_M.makeScale(0,0,0);for(let i=0;i<RUT_MAX;i++)RUT_IM.setMatrixAt(i,_RUT_M);
  RUT_IM.count=1;RUT_IM.instanceMatrix.needsUpdate=true;RUT_IM.userData._d0=1e9;RUT_IM.userData._d1=-1;rutI=rutN=0;RUT_AL.fill(0);}
function stampRut(x,y,a,w,l){if(!RUT_IM||fxPH()||(typeof SET!=='undefined'&&SET&&SET.gfx==='low')||(typeof fxLv==='function'&&fxLv()>=3))return;
  if(!G||!G.map)return;
  const gc=G.grid?G.grid[Math.floor(y/CELL)*GW+Math.floor(x/CELL)]:0;if(gc===2)return;
  const sf=impactSurf(x,y);if(sf==='water'||sf==='hard')return;
  const i=rutI++%RUT_MAX;rutN=Math.min(RUT_MAX,rutN+1);if(rutN>RUT_IM.count)RUT_IM.count=rutN;
  const g0=groundH(x,y),hx=groundH(x+3,y)-groundH(x-3,y),hz=groundH(x,y+3)-groundH(x,y-3);
  _RUT_N.set(-hx/6,1,-hz/6).normalize();_RUT_Q.setFromUnitVectors(_RUT_UP,_RUT_N);
  const yaw=-(a||0)+Math.PI/2;_RUT_Q2.setFromAxisAngle(_RUT_UP,yaw).premultiply(_RUT_Q);
  const rw=w||18,rl=l||22;_RUT_M.compose(_RUT_P.set(x,g0+.28,y),_RUT_Q2,_RUT_S.set(rw,1,rl));
  RUT_IM.setMatrixAt(i,_RUT_M);
  if(sf==='snow')_RUT_C.setRGB(.46,.52,.60);else if(sf==='green')_RUT_C.setRGB(.24,.19,.13);else _RUT_C.setRGB(.38,.30,.20);
  RUT_IM.setColorAt(i,_RUT_C);if(RUT_IM.instanceColor)RUT_IM.instanceColor.needsUpdate=true;
  RUT_X[i]=x;RUT_Y[i]=g0+.28;RUT_Z[i]=y;RUT_A[i]=yaw;RUT_W[i]=rw;RUT_L[i]=rl;RUT_NX[i]=_RUT_N.x;RUT_NZ[i]=_RUT_N.z;RUT_AL[i]=1;_decDirty(RUT_IM,i);
  if(rutN>=RUT_MAX){for(let k=0;k<24;k++){const j=(rutI+k)%RUT_MAX;if(!RUT_AL[j])continue;const f=k/24;
    const ny=Math.sqrt(Math.max(.01,1-RUT_NX[j]*RUT_NX[j]-RUT_NZ[j]*RUT_NZ[j]));
    _RUT_N.set(RUT_NX[j],ny,RUT_NZ[j]);_RUT_Q.setFromUnitVectors(_RUT_UP,_RUT_N);_RUT_Q2.setFromAxisAngle(_RUT_UP,RUT_A[j]).premultiply(_RUT_Q);
    _RUT_M.compose(_RUT_P.set(RUT_X[j],RUT_Y[j],RUT_Z[j]),_RUT_Q2,_RUT_S.set(RUT_W[j]*(.45+.55*f),1,RUT_L[j]*f));
    RUT_IM.setMatrixAt(j,_RUT_M);_decDirty(RUT_IM,j);}}}
function pBudget(){const lv=(typeof QUAL!=='undefined'&&fxLv())||0;return ([1700,1400,1100,850,650,500][lv]||500)*(SET.gfx==='ultra'?1.4:1);}
const FX_DUST={amt:.4,size:.72,life:.5,alpha:.6},FX_SMOKE={amt:.6,size:.8,life:.65,alpha:.75};
const C_DEF=[.4,.39,.36],_PPOOL=[],_TRPOOL=[],_VPPOOL=[],_MKPOOL=[],_PGPOOL=[],_FLGPOOL=[],_RUBPOOL=[];
let MK_BARM=null;
function _mkAlloc(){const KG=mkGeo(),objs=[];
  if(!MK_BARM)MK_BARM=new THREE.MeshBasicMaterial({color:0xff5a3a,transparent:true,opacity:.8,depthWrite:false});
  const mk=(g,col,op,mat)=>{const m=new THREE.Mesh(g,mat||new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,depthWrite:false}));SCN.add(m);objs.push(m);return m;};
  const ring=mk(KG.ring,0xea3a2c,.8),inner=mk(KG.inner,0xff6a3a,.7),disc=mk(KG.disc,0xea3a2c,.1),bars=[];
  for(let q=0;q<6;q++)bars.push(mk(KG.bar,0xff5a3a,.8,MK_BARM));
  return{x:0,y:0,t:0,t0:1,r:1,sup:0,hyp:0,ring,disc,inner,bars,objs,ws:0,fall:null,needArc:0,done:false};}
function fxTone(o){if(o.add||o.grav||o.fxk)return;const c=o.c;
  if(c===C_DARK){o.a=o.s>=6?Math.min(.92,Math.max(o.a*1.8,.76)):Math.min(.75,o.a*1.4);if(o.c2&&o.c2[0]>.25)o.c2=C_SOOT;o.fxk=1;return 1;}
  const dust=Array.isArray(c)&&c[0]-c[2]>.09,T=dust?FX_DUST:FX_SMOKE;
  if(!o.scr&&T.amt<1&&Math.random()>T.amt)return 0;o.s*=T.size;if(!o.scr)o.d*=T.life;o.a*=T.alpha;o.fxk=1;return 1;}
function part(o){if(!o.nv&&!inView(o.x,o.y,.4))return;const B=pBudget(),n=PARTS.length;
  let pr=o.prio!=null?o.prio:(o.add?2:(o.c===C_DARK||o.scr?1:0));
  if(n>B*.5&&pr>0&&typeof cam!=='undefined'){const dx=o.x-cam.x,dy=o.y-cam.y,far=cam.dist*1.35;if(dx*dx+dy*dy>far*far)pr--;}
  if(n>B){if(pr<2||n>B*1.35)return;}else if(n>B*.6){const f=(n-B*.6)/(B*.4);if(pr===0&&Math.random()<Math.min(1,f*1.35))return;if(pr===1&&Math.random()<f*.55)return;}
  const q=_PPOOL.length?_PPOOL.pop():{x:0,y:0,h:0,vx:0,vy:0,vh:0,t:0,d:1,s:6,g:0,a:1,c:C_DEF,c2:null,ck:.3,add:false,f:.25,rise:0,grav:0,bounce:0,scr:0,fxk:0,sd:0};
  q.x=o.x;q.y=o.y;q.h=o.h||0;q.vx=o.vx||0;q.vy=o.vy||0;q.vh=o.vh||0;q.t=0;q.d=o.d??1;q.s=o.s??6;q.g=o.g||0;q.a=o.a??1;q.c=o.c||C_DEF;q.c2=o.c2||null;q.ck=o.ck||.3;q.add=!!o.add;q.f=o.f??.25;q.rise=o.rise||0;q.grav=o.grav||0;q.bounce=o.bounce||0;q.scr=o.scr||0;q.fxk=o.fxk||0;q.sd=Math.random();
  if(fxTone(q)===0){if(_PPOOL.length<PMAX)_PPOOL.push(q);return;}PARTS.push(q);}
const TR_CAL={
  rifle:{d:.11,w:.70,len:38,c:[3.5,2.35,.88]},
  hmg:{d:.13,w:1.25,len:66,c:[4.3,2.25,.56]},
  auto:{d:.145,w:1.64,len:86,c:[4.6,1.62,.40]},
  sniper:{d:.22,w:.86,len:150,c:[4.4,4.0,3.3]},
  mbt:{w:2.2,len:124,c:[4.9,3.45,1.65],c0:[2.1,.92,.24]},
  mlrs:{w:1.9,len:96,c:[4.6,2.20,.54],c0:[2.0,.58,.12]}
};
const _TR_GRN={rifle:[1.55,3.85,1.15],hmg:[1.45,4.35,1.05],auto:[1.35,4.55,.95]};
const _GRN_FAC={RU:1,CN:1,KP:1,IR:1,RS:1,DW:1,RV:1};
let _trGrn=0;
const _TR_NB=[],ICPTS=[],_HMG_CLS={aa:1,tank:1,boat:1,ship:1,heli:1};let icptG=null;
function trCaliber(x1,y1,flak){
  _trGrn=0;
  let best=null,bd=1e9,bf=0;
  if(G&&G.ents&&typeof nearbyN==='function'){
    try{
      const nn=nearbyN(x1,y1,36,_TR_NB);
      for(let i=0;i<nn;i++){
        const e=_TR_NB[i];
        if(e.dead||!e.s)continue;
        const rec=(G.t-(e.lastFire??-9)<0.2)?1:0;
        const d=(e.x-x1)*(e.x-x1)+(e.y-y1)*(e.y-y1);
        if(rec>bf||(rec===bf&&d<bd)){bf=rec;bd=d;best=e;}
      }
    }catch(_){}
  }
  if(best&&best.team!=null&&G&&G.teams&&G.teams[best.team]&&_GRN_FAC[G.teams[best.team].fac])_trGrn=1;
  if(flak)return'auto';
  if(!best)return'rifle';
  const s=best.s;
  if(s.wpn==='snipe')return'sniper';
  if(s.wpn==='flak'||(best.isB&&best.kind==='turret')||s.wpn==='tower')return'auto';
  if(!best.isB&&(s.dom!=='ground'||s.armor==='heavy'||_HMG_CLS[s.cls]))return'hmg';
  return'rifle';
}
function addTracer(ax,ay,az,bx,by,bz,d,cr,cg,cb,w=.75,len=28){if(TRACERS.length>=TR_MAX||(TRACERS.length>220&&!inView(ax,az,.25)&&!inView(bx,bz,.25)))return;const t=_TRPOOL.length?_TRPOOL.pop():{ax:0,ay:0,az:0,bx:0,by:0,bz:0,t:0,d:.09,cr:3,cg:1.9,cb:.7,w:.75,len:28};
  t.ax=ax;t.ay=ay;t.az=az;t.bx=bx;t.by=by;t.bz=bz;t.t=0;t.d=d;t.cr=cr;t.cg=cg;t.cb=cb;t.w=w;t.len=len;TRACERS.push(t);}
function addVProj(x,y,h,sx,sy,sh,tx,ty,th,spd,wpn,rocket,len,p,vis){const v=_VPPOOL.length?_VPPOOL.pop():{x:0,y:0,h:0,sx:0,sy:0,sh:0,tx:0,ty:0,th:0,spd:0,wpn:'',rocket:0,len:1,p:0,vis:0,done:false};
  v.x=x;v.y=y;v.h=h;v.sx=sx;v.sy=sy;v.sh=sh;v.tx=tx;v.ty=ty;v.th=th;v.spd=spd;v.wpn=wpn;v.rocket=rocket;v.len=len;v.p=p;v.vis=vis;v.done=false;VPROJ.push(v);}
const C_SMOKE=[.42,.4,.37],C_DARK=[.045,.042,.04],C_SOOT=[.12,.115,.11],C_DUST=[.66,.58,.44],C_FIRE=[1,.42,.1],C_FIRE2=[1,.68,.3],C_SPARK=[1,.75,.35];
/* Battle damage on a unit (visual only): a thin grey trickle of smoke from 75% health, thick smoke from 50%, black
   smoke with flames and sparks under 25%. Aircraft leave a smoke trail behind the tail; damaged ships list to one
   side, settle lower in the water and burn on deck. */
function unitDamageFX(e,o,s,gh,dt){if(!inView(e.x,e.y,.1))return;const f=e.hp/e.max,air=s.dom==='air',nav=s.dom==='naval',ca=Math.cos(e.va||0),sa=Math.sin(e.va||0),r=e.r||8,lo=fxPH();
  if(nav&&f<.6){const k=(.6-f)/.6;o.rotation.x+=k*.09*(e.id&1?1:-1);o.position.y-=k*3.5;}
  if(air){const n=f<.25?24:f<.5?13:4;if(Math.random()<dt*n*(lo?.6:1)){const bx=e.x-ca*r*.8+rnd(-1,1),by=e.y-sa*r*.8+rnd(-1,1);
      if(f<.25)part({x:bx,y:by,h:gh+rnd(-1,1),rise:rnd(2,6),c:C_DARK,c2:C_SOOT,ck:.72,s:rnd(2.6,4.0),g:7,d:rnd(.65,1.1),a:.80,fxk:1});
      else part({x:bx,y:by,h:gh+rnd(-1,1),rise:rnd(2,6),c:f<.5?C_DARK:C_SMOKE,c2:[.5,.48,.45],ck:.35,s:rnd(2.2,3.4),g:f<.5?7:4,d:rnd(.55,.95),a:f<.5?.34:.16});
      if(f<.25&&Math.random()<.6)part({x:bx,y:by,h:gh,add:true,c:Math.random()<.5?[3.2,1.25,.28]:[3.4,2.0,.65],s:rnd(3,4.8),g:-1.5,d:rnd(.14,.28)});}return;}
  const hh=gh+(nav?5:7),rate=(f<.25?7:f<.5?2.6:.8)*(lo?.6:1);
  if(Math.random()<dt*rate){const ox=nav?rnd(-r*.5,r*.4):rnd(-3,3),oy=nav?0:rnd(-3,3),x=e.x+ca*ox-sa*oy,y=e.y+sa*ox+ca*oy;
    if(f<.25)part({x,y,h:hh+4,rise:rnd(34,48),vx:rnd(2,6),c:C_DARK,c2:C_SOOT,ck:.72,s:rnd(4,6.5),g:6,d:rnd(.75,1.25),a:.84,fxk:1});
    else part({x,y,h:hh+4,rise:rnd(f<.5?34:22,f<.5?48:32),vx:rnd(2,6),c:C_SMOKE,c2:[.46,.44,.41],ck:rnd(.25,.4),s:f<.5?rnd(3,5):rnd(1.8,2.8),g:f<.5?6:4,d:rnd(.55,.95)*(f<.5?1:.8),a:f<.5?.38:.2});
    if(f<.25&&Math.random()<.55)part({x,y,h:hh,rise:14,add:true,c:Math.random()<.5?[3.2,1.25,.28]:[3.4,2.0,.65],s:rnd(4,6.5)*(nav?1.4:1),g:-3,d:rnd(.22,.44),a:.92});
    if(f<.25&&!lo&&Math.random()<.25)for(let q=0;q<3;q++)part({x,y,h:hh,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(30,70),add:true,c:C_SPARK,s:.9,f:.6,grav:1,d:rnd(.3,.6)});}}
function inView(x,y,m){if(!CAM)return true;TMP.set(x,0,y).project(CAM);return Math.abs(TMP.x)<1+m&&Math.abs(TMP.y)<1+m;}
// GAME FEEL (q-feel): what a shell hits decides what flies up. Water = a white spray column, a foam ring and drifting mist (no dirt, no
// scorch mark, no lingering dust or smoke column); a road or other hard surface = grey chips, more sparks and pale grey dust; open ground =
// clods and dust in the colour of this map's soil (sand, dark earth or snow). View only, all through the budgeted part() pool.
const SOILC={desert:[[.6,.5,.35],[.47,.38,.26],[.3,.24,.17]],green:[[.42,.33,.22],[.3,.24,.17],[.22,.17,.12]],snow:[[.92,.94,.97],[.74,.76,.8],[.36,.33,.3]],hard:[[.56,.55,.52],[.4,.4,.39],[.27,.27,.26]]};
function impactSurf(x,y){try{if(groundH(x,y)<=(typeof WL==='number'?WL+1:-1e9))return'water';const q=G&&G.roadMask;if(q&&q.f&&q.f[(y/q.C|0)*q.w+(x/q.C|0)]>.3)return'hard';const th=G&&G.map?G.map.theme:'';return th==='snow'?'snow':th==='green'||th==='temperate'?'green':'desert';}catch(_){return'desert';}}
function splashFX(x,y,s,big){const g=(typeof WL==='number'?WL:groundH(x,y))+.5,W=[.86,.9,.95],W2=[.7,.78,.86],n=Math.min(22,8+(s/2|0));
  // the column: fast, narrow, falls back under gravity
  for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(2,s*.5);part({k:'spray',x:x+rnd(-s*.12,s*.12),y:y+rnd(-s*.12,s*.12),h:g+rnd(0,3),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(s*4,s*(big?11:8)),f:.35,grav:1,c:i%3?W:W2,s:rnd(s*.22,s*.42),g:s*.9,d:rnd(.8,1.5),a:.8});}
  // the crown: a ring of low spray thrown outward
  for(let i=0;i<Math.min(16,6+(s/3|0));i++){const a=i/8*3.1416+rnd(-.2,.2),v=rnd(s*1.6,s*3.2);part({k:'spray',x,y,h:g+1,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(s*1.2,s*2.6),f:.3,grav:1,c:W,s:rnd(s*.18,s*.32),g:s*.7,d:rnd(.6,1.1),a:.7});}
  // droplets and the mist that hangs and drifts for a few seconds
  for(let i=0;i<Math.min(18,6+(s/2|0));i++){const a=rnd(0,6.28),v=rnd(30,110)*(.5+s/40);part({k:'spray',x,y,h:g+2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(80,240),c:W,s:rnd(1.2,2.4),f:.8,grav:1,d:rnd(.7,1.4),a:.85});}
  if(s>=12&&!fxPH())for(let i=0;i<5;i++){const a=rnd(0,6.28),r=rnd(0,s*.6);part({k:'spray',x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+rnd(3,s*.4),vx:Math.cos(a)*rnd(3,10),vy:Math.sin(a)*rnd(3,10),f:.5,rise:rnd(1,3),c:W,c2:W2,ck:.6,s:rnd(s*.8,s*1.3),g:s*.35,d:rnd(3,5),a:.28});}
  // under the column the sea boils: a dark churned patch swells and fades, and a ring of foam runs outward along the surface
  if(s>=8){const nb=fxPH()?2:4;for(let i=0;i<nb;i++){const a=rnd(0,6.28),r=rnd(0,s*.25);part({k:'boil',x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+.2,f:.9,c:[.1,.15,.19],c2:[.3,.4,.46],ck:.7,s:rnd(s*.7,s*1.05),g:s*.8,d:rnd(1.6,2.6),a:.42});}
    const nr=fxPH()?8:14;for(let i=0;i<nr;i++){const a=i/nr*6.2832+rnd(-.12,.12),v=rnd(s*1.5,s*2.1);part({k:'foam',x:x+Math.cos(a)*s*.3,y:y+Math.sin(a)*s*.3,h:g+.4,vx:Math.cos(a)*v,vy:Math.sin(a)*v,f:.12,c:W,c2:W2,ck:.5,s:rnd(s*.2,s*.34),g:s*.25,d:rnd(1.3,2),a:.55});}}}
let _bmT=0,_bmN=0,_bmGT=-1;
function boomFX(x,y,s,big,h=0,noSfx=false){if(!noSfx)sfxBoom(x,y,s,big);const _bn=performance.now(),_bgt=G?G.t:-1;if((!G||_bgt!==_bmGT)&&_bn-_bmT>60){_bmT=_bn;_bmGT=_bgt;_bmN=0;}const _bb=++_bmN,gr=h<4,SF=gr?impactSurf(x,y):'air',wet=SF==='water',grd=gr&&!wet,SC=SOILC[SF]||SOILC.desert,g=wet&&typeof WL==='number'?WL+.5:groundH(x,y)+h,n=Math.min(18,4+(s/5|0))*(_bb>3?.5:1)|0,wk=wet?.45:1,visB=inView(x,y,.45);if(wet&&visB)splashFX(x,y,s,big);
  if(visB){
  if(s<=10&&!big){for(let i=0;i<(_bb>3?4:9);i++){const a=rnd(0,6.28),v=rnd(80,200);part({x,y,h:g+rnd(4,9),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(60,180),add:true,c:i%3?C_SPARK:[3,2.4,1.4],s:rnd(1,1.8),f:.5,grav:1,bounce:1,d:rnd(.25,.6)});}part({x,y,h:g+6,s:s*2.2,d:.06,add:true,c:[3.2,2.4,1.4]});}
  // brief white-hot flash (a blink, not a lingering ball) then a lumpy fireball built of many small rolling puffs
  part({x,y,h:g+s*.3,s:s*.8*wk,d:big?.08:.055,add:true,c:[3.6,2.95,2.0],a:.76,prio:2});
  {const nl=wet?2:(_bb>3?3:big?10:5);for(let i=0;i<nl;i++){const a=rnd(0,6.28),r=rnd(0,s*.35),v=rnd(2,s*.55);part({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+rnd(s*.1,s*.55),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(6,s*1.25),f:.2,rise:rnd(8,22),add:true,c:[3.1,1.55,.36],c2:[.7,.18,.04],ck:.5,s:rnd(s*.18,s*.34)*wk,g:s*.95*wk,d:rnd(.34,.68),a:.86,prio:2});}}
  const nf=wet?3:Math.min(_bb>3?6:18,6+(s/3.5|0));for(let i=0;i<nf;i++){const a=rnd(0,6.28),r=rnd(0,s*.45),v=rnd(4,s*.95),hot=rnd(.85,1.2);part({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+rnd(1,s*.5),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(8,s*1.65),f:.15,rise:rnd(7,20),c:[3.55*hot,1.65*hot,.44*hot],c2:wet?[.8,.83,.86]:i%3?[.44,.41,.37]:[.3,.28,.26],ck:rnd(.12,.25),s:rnd(s*.42,s*.75)*wk,g:s*.85,d:rnd(.85,1.45),a:.68,prio:2});}
  for(let i=0;i<(wet?n>>2:n>>1);i++){const a=rnd(0,6.28),v=rnd(10,s*2);part({x,y,h:g+rnd(0,s*.6),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(10,s*1.8),add:true,c:Math.random()<.5?C_FIRE:C_FIRE2,s:rnd(s*.15,s*.34)*wk,g:s*.5,d:rnd(.25,.5),a:.5,prio:2});}
  for(let i=0;i<(wet?n>>1:n);i++){const a=rnd(0,6.28),v=rnd(5,s*.9);part({x:x+rnd(-s*.3,s*.3),y:y+rnd(-s*.3,s*.3),h:g+rnd(2,s*.5),vx:Math.cos(a)*v,vy:Math.sin(a)*v,rise:rnd(16,34),c:wet?[.74,.77,.8]:i%4?C_SMOKE:C_DARK,c2:wet?[.88,.9,.92]:[.5,.47,.42],ck:.4,s:rnd(s*.4,s*.7),g:s*.6,d:rnd(.75,1.3),a:.44,prio:i%4?1:2});}
  if(grd&&s>8&&_bb<=3){const C_DIRT=SC[0];for(let i=0;i<Math.min(16,5+(s/2|0));i++){const a=rnd(0,6.28),v=rnd(10,s*1.6);part({x:x+rnd(-3,3),y:y+rnd(-3,3),h:g+2,vx:Math.cos(a)*v*.4,vy:Math.sin(a)*v*.4,vh:rnd(s*3,s*6),f:.5,grav:1,k:'dirt',c:i%2?C_DIRT:SC[1],s:rnd(s*.35,s*.6),g:s*1.1,d:rnd(.9,1.5),a:.75,prio:0});}
    for(let i=0;i<Math.min(24,8+(s/2|0));i++){const a=rnd(0,6.28),v=rnd(40,140)*(.5+s/40);part({x,y,h:g+2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(90,260),c:SC[2],s:rnd(1.6,3.2),f:.85,grav:1,bounce:1,d:rnd(1,1.8),prio:0});}}
  if(grd&&_bb<=3)for(let i=0;i<Math.min(14,6+(s/4|0));i++){const a=i/7*3.1416+rnd(-.2,.2),v=rnd(s*2,s*3.5);part({x,y,h:g+2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,f:.08,c:SF==='hard'?[.62,.61,.58]:C_DUST,s:rnd(s*.35,s*.55),g:s*.5,d:rnd(1,1.6),a:.45,prio:0});}
  for(let i=0;i<(SF==='hard'?n*2:wet?n>>2:n);i++){const a=rnd(0,6.28),v=rnd(90,260)*(.5+s/60);part({x,y,h:g+2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(40,200),add:true,c:C_SPARK,s:1.4,f:.6,grav:1,d:rnd(.3,.7),prio:1});}
  if(s>10&&!wet&&_bb<=3)for(let i=0;i<Math.min(12,s/3|0);i++){const a=rnd(0,6.28),v=rnd(30,130);part({x,y,h:g+2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(80,220),c:C_DARK,s:rnd(1.4,2.8),f:.85,grav:1,bounce:1,d:rnd(1.2,2.2),prio:1});}
  // the fireball lingers and rolls upward, cooling from orange to dark red before the smoke takes over
  if(s>=14&&!wet&&!fxPH()&&_bb<=3){const nb=5;for(let i=0;i<nb;i++){const a=rnd(0,6.28),r=rnd(0,s*.3);part({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+rnd(s*.2,s*.6),vx:Math.cos(a)*rnd(3,s*.5),vy:Math.sin(a)*rnd(3,s*.5),vh:rnd(10,s*1.1),f:.2,rise:rnd(6,14),add:true,c:[2.4,.9,.22],c2:[.35,.1,.03],ck:.55,s:rnd(s*.3,s*.5),g:s*1.1,d:rnd(.55,.95),a:.6,prio:2});}}
  // lingering dust: a low, wide cloud of ground-coloured dust that hangs over the impact and drifts off for several seconds
  if(grd&&s>=14&&!fxPH()&&_bb<=3){const th=G&&G.map?(G.map.theme==='snow'?'snow':G.map.theme==='green'?'green':'desert'):'desert',C=SF==='hard'?DUSTC_HARD:DUSTC[th],nd=Math.min(8,4+(s/10|0)),dk=th==='snow'?.92:.78;
    for(let i=0;i<nd;i++){const a=rnd(0,6.28),r=rnd(s*.2,s*.8);part({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r,h:g+rnd(4,s*.35),vx:Math.cos(a)*rnd(4,14),vy:Math.sin(a)*rnd(4,14),vh:rnd(0,4),f:.5,rise:rnd(1,4),c:[C[i&1][0]*dk,C[i&1][1]*dk,C[i&1][2]*dk],c2:C[2],ck:.6,s:rnd(s*.9,s*1.4),g:rnd(s*.3,s*.45),d:rnd(1.2,1.9),a:th==='snow'?.18:.24,prio:0});}}
  // heavy ground hits throw a few tumbling chunks of debris (PC only)
  if(grd&&s>=18&&!big&&!fxPH()&&_bb<=3)chunks(x,y,s*2.2,SF==='hard'?'#5a5955':'#3e3a34',SF==='hard'?6:4);
  // a column of dark smoke keeps climbing from the biggest blasts long after the fire is out
  if(grd&&(big||s>=20&&!fxPH())&&inView(x,y,.3)){if(COLS.length>=12)COLS.shift();COLS.push({x,y,g,t:0,d:big?6.0:rnd(2.8,4.4),big:!!big,acc:0,G0:G});}
  if(big&&!wet&&!fxPH()&&_bb<=2){for(let i=0;i<10;i++){const a=rnd(0,6.28),v=rnd(20,s*1.4);part({x,y,h:g+rnd(2,s*.3),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(s*1.2,s*3.2),f:.3,grav:1,rise:rnd(4,10),c:C_DARK,c2:[.2,.18,.16],ck:.5,s:rnd(s*.14,s*.26),g:s*1.1,d:rnd(.75,1.25),a:.8});}
    for(let i=0;i<14;i++){const a=rnd(0,6.28),v=rnd(40,s*3);part({x,y,h:g+rnd(2,6),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(60,s*6),c:i&1?[.16,.14,.12]:[.3,.25,.2],s:rnd(1.5,3.4),f:.7,grav:1,bounce:1,d:rnd(1.2,2.4)});}}}
  const willMega=gr&&(big||s>=28);
  if(!willMega){if(!wet)scorchQ(x,y,s);if(gr&&s>=16&&groundH(x,y)>(typeof WL==="number"?WL+1:-1e9))craterQ(x,y,s*1.5);}
  // pressure wave: a pale ring of dust racing outward along the ground; heavy hits leave a fire burning for a few seconds
  if(gr&&s>=14&&SHOCKS.length&&inView(x,y,.4)){const S=SHOCKS[shockI++%SHOCKS.length];S.t=0;S.d=big?.75:.45;S.r0=s*.5;S.r1=s*(big?6.5:4.2);S.a0=big?.6:.42;S.x=x;S.y=y;S.m.position.set(x,g+2.5,y);S.m.visible=true;}
  if(gr&&s>=18&&!willMega&&inView(x,y,.4)&&PINGS.length<22)PINGS.push({x,y,r:s*4.2,t:0,d:.58,c:0xe8d9be});
  if(gr&&(s>=20||big)&&groundH(x,y)>(typeof WL==="number"?WL+1:-1e9)){if(FIRES.length>=10)FIRES.shift();FIRES.push({x,y,g,t:0,d:big?4.5:rnd(2.0,3.4),r:Math.min(30,s*.45),big:!!big,acc:0});}
  recBlast(x,y,s);
  if(s>12&&LIGHTS.length&&!(typeof SET!=='undefined'&&SET&&SET.gfx==='low')&&inView(x,y,.35)){const lim=(typeof fxLv==='function'&&fxLv()>=2)?Math.min(2,LIGHTS.length):LIGHTS.length;let L=LIGHTS[0];for(let i=1;i<lim;i++)if(LIGHTS[i].intensity<L.intensity)L=LIGHTS[i];L.position.set(x,g+20,y);L.intensity=(big?7.8:3.8)*WXFX*LUX;L.distance=big?660:340;L.userData.d=big?.85:.38;L.userData.t=0;}
  if(willMega)megaBoom(x,y,s,big);
  else if(inView(x,y,.3)){const kd=typeof cam!=='undefined'?Math.max(.2,1-Math.hypot(x-cam.x,y-cam.y)/(cam.dist*2.1)):1;if(s>14)shake=Math.min(3.8,shake+s/(big?16:34)*kd);if(big)flash=Math.min(.08,flash+.035);
    if((big||s>=18)&&typeof cam!=='undefined'){const dx=cam.x-x,dy=cam.y-y,dd=Math.max(1,Math.hypot(dx,dy));if(typeof camKick==='function')camKick(dx/dd,dy/dd,Math.min(3.6,s*(big?.09:.055)*kd));if(typeof postBlast==='function')postBlast(x,y,s*2.8,big?.52:.34);if((big||s>=26)&&typeof postConc==='function')postConc(big?.22:.12);}}}
// timers for effects: ones started while the kill-cam replay runs are dropped if the replay has already ended
const FXQ=[];
function fxLater(fn,ms){if(FXQ.length>=64)return 0;const rp=typeof KC!=='undefined'&&KC.on&&KC.R?KC.R:null;FXQ.push({t:performance.now()+(ms||0),fn,rp,g:G});return 1;}
let _dieT=0,_dieB=0,_dieD=0,_dieIsB=0,_dieGT=-1;
const _MZ_SMK=[.62,.6,.56],_MZ_SMK2=[.55,.53,.5],_MZ_FL0=[3.6,2.6,1.35],_MZ_FL1=[3.1,1.65,.52],_MZ_FL2=[2.7,1.35,.4],_MZ_WTR=[.88,.92,.96];
const _CK_W=[3.9,3.35,2.0],_CK_O=[3.6,1.65,.36],_CK_SP=[3.8,2.5,.85],_GAR_FL1=[3.8,2.9,1.35],_GAR_FL2=[3.2,1.6,.48],_GAR_SMK=[.6,.58,.55],_SUP_CONC=[.66,.65,.62],_SUP_CHIP=[.46,.45,.43];
const COOKOFFS=[],_COOK_MAX=12,_GAR_NB=[],_INF_NB=[];let _cookI=0,_garSeed=0;
for(let i=0;i<_COOK_MAX;i++)COOKOFFS.push({on:0,x:0,y:0,g:0,t:0,d:1.6,acc:0,r:14,G0:null});
function isHeavyArmorKind(kind,s){if(!s||s.dom!=='ground')return false;if(kind==='harv'||kind==='dozer'||kind==='ammot')return false;
  return s.armor==='heavy'||kind==='tank'||kind==='arty'||kind==='ifv'||kind==='sam'||kind==='apc'||kind==='mlrs'||kind==='aa'||kind==='krb'||kind==='bmt'||s.cls==='tank'||s.cls==='arty'||s.cls==='ifv'||s.cls==='sam';}
function triggerCookoff(x,y,r){if(!G||G.headless)return;
  if(typeof bfAddOilCol==='function')bfAddOilCol(x,y,r||14,rnd(28,42));
  const lv=(typeof fxLv==='function'&&fxLv())||0;if(lv>=4||!inView(x,y,.35))return;
  const c=COOKOFFS[_cookI++%_COOK_MAX];c.on=1;c.x=x;c.y=y;c.g=groundH(x,y);c.t=0;c.d=rnd(1.15,2.1);c.acc=0;c.r=r||14;c.G0=G;
  // initial blinding hatch blow-out flash
  part({x,y,h:c.g+8,s:16,d:.09,add:true,c:_CK_W,a:.95,prio:2});}
function cookoffTick(dt){const lv=(typeof fxLv==='function'&&fxLv())||0,rate=lv===0?1:lv===1?.72:lv===2?.44:lv===3?.20:0;
  if(rate<=0)return;const B=pBudget(),wx=typeof bfWindX==='function'?bfWindX():7,wy=typeof bfWindY==='function'?bfWindY():2.2;
  for(let i=0;i<_COOK_MAX;i++){const c=COOKOFFS[i];if(!c.on)continue;c.t+=dt;if(c.t>=c.d||c.G0!==G){c.on=0;continue;}
    if(!inView(c.x,c.y,.35)||PARTS.length>B*.88)continue;
    const life=1-c.t/c.d,busy=PARTS.length>B*.62?.5:1;c.acc+=dt*34*rate*busy*(.35+.65*life);
    while(c.acc>=1){c.acc-=1;
      // white-orange ammo-rack hatch flame jet shooting straight up
      part({x:c.x+rnd(-2.2,2.2),y:c.y+rnd(-2.2,2.2),h:c.g+rnd(6,10),vx:rnd(-8,8),vy:rnd(-8,8),vh:rnd(70,135)*(.55+.45*life),rise:rnd(22,42),f:.58,add:true,c:Math.random()<.42?_CK_W:_CK_O,c2:C_FIRE,ck:.45,s:rnd(4.2,7.8)*(.5+.5*life),g:3,d:rnd(.18,.38),a:.95,prio:2});
      if(Math.random()<.55){const a=rnd(0,6.283),sp=rnd(16,65);part({x:c.x+rnd(-2,2),y:c.y+rnd(-2,2),h:c.g+9,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vh:rnd(125,255),f:.72,grav:1,bounce:1,add:true,c:_CK_SP,s:rnd(1.1,2.2),d:rnd(.42,.92),a:.95,prio:1});}
      if(Math.random()<.35)part({x:c.x+rnd(-4,4),y:c.y+rnd(-4,4),h:c.g+rnd(16,26),vx:wx*.95+rnd(-5,5),vy:wy*.95+rnd(-5,5),vh:rnd(14,32),rise:rnd(44,68),c:C_DARK,c2:C_SOOT,ck:.72,s:rnd(8,14),g:12,d:rnd(1.4,2.3),a:.86*life,fxk:1,prio:1});}}}
function garMuzFlash(x,y,a,s){if(s>9||!G||!G.civ||!inView(x,y,.15)||typeof cam!=='undefined'&&cam.dist>950)return;
  let g=null;
  if(typeof RE!=='undefined'&&RE&&RE.gars&&RE.gars.length){const L=RE.gars;for(let i=0;i<L.length;i++){const e=L[i];if(e.dead||!e.civ||e.civ.dug)continue;const dx=e.x-x,dy=e.y-y;if(dx*dx+dy*dy<676){g=e;break;}}}
  else if(typeof nearbyN==='function'){const nn=nearbyN(x,y,28,_GAR_NB);for(let i=0;i<nn;i++){const e=_GAR_NB[i];if(!e.dead&&e.isB&&e.kind==='garrison'&&e.civ&&!e.civ.dug){g=e;break;}}_GAR_NB.length=0;}
  if(!g||((g.x|0)===(x|0)&&(g.y|0)===(y|0)))return;
  let wx,wz,wh,nx,nz;
  const w=typeof reWin==='function'?reWin(g,a,(g._gmSeed=(g._gmSeed||0)+1)):null;
  if(w){wx=w.x;wz=w.z;wh=w.y;nx=w.nx;nz=w.nz;}
  else{const c=g.civ,ca=Math.cos(a),sa=Math.sin(a),hw=(c.w||34)*.5,hd=(c.d||34)*.5,ch=c.h||18;
    if(Math.abs(ca)>Math.abs(sa)){nx=ca>0?1:-1;nz=0;wx=c.x+nx*hw;wz=c.y+rnd(-hd*.55,hd*.55);}
    else{nx=0;nz=sa>0?1:-1;wx=c.x+rnd(-hw*.55,hw*.55);wz=c.y+nz*hd;}
    const fls=Math.max(1,Math.floor((ch-4)/9));wh=groundH(c.x,c.y)+Math.min(ch-3,7+((_garSeed++%fls)*9));}
  part({x:wx+nx*1.6,y:wz+nz*1.6,h:wh,s:3.1,d:.065,add:true,c:_GAR_FL1,prio:2});
  part({x:wx+nx*3.4,y:wz+nz*3.4,h:wh,s:1.9,d:.05,add:true,c:_GAR_FL2,prio:2});
  part({x:wx+nx*2.2,y:wz+nz*2.2,h:wh,vx:nx*9+rnd(-2,2),vy:nz*9+rnd(-2,2),rise:7,c:_GAR_SMK,s:rnd(1.8,2.8),g:3.5,d:rnd(.45,.8),a:.34,fxk:1,prio:0});
  mlight(wx+nx*3.5,wz+nz*3.5,wh,1.35,85,.06);}
function infNearHit(x,y){if(!G||!G.ents||typeof nearbyN!=='function')return null;let best=null,bd=1e9;
  try{const nn=nearbyN(x,y,24,_INF_NB);for(let i=0;i<nn;i++){const e=_INF_NB[i];if(e.dead||e.isB||!e.s||e.s.dom!=='ground')continue;if(e.s.armor!=='light'&&e.s.cls!=='inf'&&e.s.cls!=='at'&&e.s.cls!=='hero')continue;const d=(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);if(d<484&&d<bd){bd=d;best=e;}}}catch(_){}
  _INF_NB.length=0;return best;}
function suppDustFX(x,y,nPuffs){if(!G||!inView(x,y,.12))return;const lv=(typeof fxLv==='function'&&fxLv())||0;if(lv>=3||PARTS.length>pBudget()*.82)return;
  const sf=impactSurf(x,y),g0=sf==='water'&&typeof WL==='number'?WL+.5:groundH(x,y)+1.1;
  if(sf==='water'){part({x,y,h:g0,vx:rnd(-10,10),vy:rnd(-10,10),vh:rnd(22,48),f:.5,grav:1,c:_MZ_WTR,s:rnd(1.6,2.8),g:3,d:rnd(.28,.48),a:.6,prio:0});return;}
  const c1=sf==='hard'?_SUP_CONC:(SOILC[sf]||SOILC.desert)[0],c2=sf==='hard'?_SUP_CHIP:(SOILC[sf]||SOILC.desert)[2],n=Math.min(3,nPuffs||1);
  for(let i=0;i<n;i++){const px=x+rnd(-5.5,5.5),py=y+rnd(-5.5,5.5);
    part({x:px,y:py,h:g0,vx:rnd(-16,16),vy:rnd(-16,16),vh:rnd(20,50),f:.42,grav:1,c:c1,s:rnd(1.9,3.6),g:5.5,d:rnd(.28,.54),a:.58,prio:0});
    if(i===0&&lv<2)part({x:px,y:py,h:g0+.4,vx:rnd(-28,28),vy:rnd(-28,28),vh:rnd(32,75),f:.7,grav:1,c:c2,s:rnd(.8,1.4),d:rnd(.22,.42),a:.72,prio:0});
    if(sf==='hard'&&i===0&&lv<2)part({x:px,y:py,h:g0+.6,vx:rnd(-35,35),vy:rnd(-35,35),vh:rnd(20,55),add:true,c:C_SPARK,s:1.1,f:.5,grav:1,d:.14,prio:0});}}
const FXH={
  hl(k,a,b,tx){if(typeof tkPublic==='function')tkPublic(k,a,b,tx);},
  muz(x,y,h,a,s){try{if(G&&G.todM&&todLvl()===2){NFL.x=x;NFL.y=y;NFL.hot=G.t;}}catch(_){}try{if(typeof reMuz==='function')reMuz(x,y,a);}catch(_){}try{garMuzFlash(x,y,a,s);}catch(_){}sfxShot(x,y,s);
    const ca=Math.cos(a),sa=Math.sin(a),ph=fxPH(),busy=PARTS.length>pBudget()*.65;
    if(s>=12&&typeof bfAddCordite==='function'&&inView(x,y,.2))bfAddCordite(x+ca*2,y+sa*2,h,ca,sa,rnd(1.5,2.2));
    if(s>=13){const gh=groundH(x,y),sf=impactSurf(x,y),dc=sf==='water'?_MZ_WTR:sf==='hard'?DUSTC_HARD[0]:(DUSTC[sf]||DUSTC.desert)[0],dc2=sf==='water'?_MZ_WTR:sf==='hard'?DUSTC_HARD[2]:(DUSTC[sf]||DUSTC.desert)[2];
      for(let i=0;i<(ph||busy?5:8);i++){const b=a+rnd(-1.25,1.25),v=rnd(30,90);part({x:x+ca*4,y:y+sa*4,h:h+rnd(-1,2),vx:Math.cos(b)*v+ca*42,vy:Math.sin(b)*v+sa*42,vh:rnd(4,16),f:.24,rise:rnd(6,13),c:i%3?C_SMOKE:_MZ_SMK,c2:_MZ_SMK2,ck:.32,s:rnd(8,13),g:15,d:rnd(.8,1.3),a:.44});}
      // pooled muzzle-blast ground dust kick around the tank hull & forward blast cone (zero allocations)
      const nD=ph||busy?3:6;for(let i=0;i<nD;i++){const b=i<4?(a+((i-1.5)*.48)+rnd(-.18,.18)):(a+(i===4?1.95:-1.95)+rnd(-.25,.25)),v=rnd(42,88);part({x:x+ca*(i<4?5:-2),y:y+sa*(i<4?5:-2),h:gh+rnd(2,4.5),vx:Math.cos(b)*v,vy:Math.sin(b)*v,vh:rnd(3,10),f:.12,rise:rnd(2,5),c:dc,c2:dc2,ck:.55,s:rnd(7,11.5),g:12,d:rnd(.85,1.35),a:sf==='snow'?.32:.48,fxk:1,prio:1});}
      if(!ph&&!busy)for(let i=0;i<3;i++){const b=a+rnd(-.6,.6),v=rnd(70,150);part({x:x+ca*4,y:y+sa*4,h:h,vx:Math.cos(b)*v,vy:Math.sin(b)*v,vh:rnd(12,48),add:true,c:C_SPARK,s:rnd(1.1,1.8),f:.6,grav:1,d:rnd(.22,.42),prio:1});}
      part({x:x+ca*8,y:y+sa*8,h,s:s*2.0,d:.085,add:true,c:_MZ_FL1});
      if(SHOCKS.length&&inView(x,y,.2)){const S=SHOCKS[shockI++%SHOCKS.length];S.t=0;S.d=.34;S.r0=5;S.r1=34;S.a0=.32;S.x=x;S.y=y;S.m.position.set(x,gh+1.2,y);S.m.visible=true;}
      if(typeof cam!=='undefined'&&typeof camKick==='function'){const dd=Math.hypot(x-cam.x,y-cam.y);if(dd<320)camKick(-ca,-sa,1.0*(1-dd/320));}}// big guns: a hot core, a flame tongue down the barrel and two side jets from the muzzle brake, sized to the tank
    // rather than one fuzzy ball bigger than the vehicle
    if(s>=13){part({x,y,h,s:s*1.55,d:.065,add:true,c:_MZ_FL0});part({x:x+ca*s*.8,y:y+sa*s*.8,h,s:s*1.18,d:.055,add:true,c:_MZ_FL1});
      if(!ph)for(const k of [-1,1])part({x:x+ca*2-sa*k*s*.45,y:y+sa*2+ca*k*s*.45,h,s:s*.64,d:.048,add:true,c:_MZ_FL2});
      if(!ph&&CASINGS&&CAS_L.length<CAS_MAX&&inView(x,y,.1))CAS_L.push({x:x-sa*3,y:y+ca*3,h:h+1,vx:-sa*rnd(12,22),vy:ca*rnd(12,22),vh:rnd(14,26),rx:rnd(0,6),ry:a,rz:rnd(0,6),wx:rnd(-10,10),wy:rnd(-12,12),sc:1.6,t:0,d:3.2});}
    // rifles, machine guns, rockets: a small white-hot core and a short flame tongue pointing down the barrel instead of
    // one big round glow that swallowed the whole squad; each shot's flame is a little different in length
    else{const L=s*rnd(.55,.85);part({x,y,h,s:s*1.18,d:.045,add:true,c:_MZ_FL0});part({x:x+ca*L,y:y+sa*L,h,s:s*.82,d:.04,add:true,c:_MZ_FL1});
      if(!ph)part({x:x+ca*L*1.9,y:y+sa*L*1.9,h,s:s*.52,d:.035,add:true,c:_MZ_FL2});if(s<=6&&!ph&&Math.random()<.5)part({x:x+ca*3,y:y+sa*3,h,vx:ca*rnd(20,40),vy:sa*rnd(20,40),vh:rnd(2,6),f:.2,c:_MZ_SMK2,s:rnd(2,3),g:7,d:rnd(.35,.6),a:.32});
      if(s>=9&&!ph&&!busy&&inView(x,y,.2)){const gh=groundH(x,y),sf=impactSurf(x,y),dc=sf==='water'?_MZ_WTR:sf==='hard'?DUSTC_HARD[0]:(DUSTC[sf]||DUSTC.desert)[0];for(let i=0;i<3;i++){const b=a+rnd(-1.0,1.0),v=rnd(28,58);part({x:x+ca*2,y:y+sa*2,h:gh+2.2,vx:Math.cos(b)*v,vy:Math.sin(b)*v,vh:rnd(2,6),f:.15,rise:rnd(1.5,4),c:dc,s:rnd(4.5,7.2),g:8,d:rnd(.55,.9),a:.34,fxk:1,prio:0});}}
      if(s<=6&&!ph&&CASINGS&&CAS_L.length<CAS_MAX&&Math.random()<.45&&inView(x,y,.05))CAS_L.push({x:x-sa*1.5,y:y+ca*1.5,h:h-.5,vx:-sa*rnd(8,16),vy:ca*rnd(8,16),vh:rnd(10,18),rx:rnd(0,6),ry:a,rz:rnd(0,6),wx:rnd(-16,16),wy:rnd(-18,18),sc:.85,t:0,d:2.2});}
    if(s>9)mlight(x,y,h,s>=13?4.2:2.6,s>=13?250:175,s>=13?.085:.065);if(s>9)for(let i=0;i<3;i++)part({x,y,h,vx:ca*rnd(20,50),vy:sa*rnd(20,50),c:C_SMOKE,s:rnd(4,7),g:12,d:rnd(.5,.9),a:.5});},
  tr(x1,y1,h1,x2,y2,h2,flak){const cal=trCaliber(x1,y1,flak),P=TR_CAL[cal],tc=(_trGrn&&_TR_GRN[cal])||P.c;if(MLIGHTS.length&&Math.random()<.35)mlight(x1,y1,h1,flak||cal==='auto'?1.8:cal==='hmg'?1.5:1.15,105,.055);addTracer(x1,h1,y1,x2,h2,y2,P.d,tc[0],tc[1],tc[2],P.w,P.len);
    if(typeof sfxCrack==='function'&&(cal==='sniper'||((cal==='hmg'||cal==='auto')&&Math.random()<.35)))sfxCrack(x2,y2,cal!=='hmg');
    if(cal==='sniper')for(let q=1;q<=4;q++){const k=q*.2;part({x:x1+(x2-x1)*k,y:y1+(y2-y1)*k,h:h1+(h2-h1)*k,c:[.86,.87,.89],s:1.8,g:2.5,d:rnd(.45,.75),a:.22,fxk:1});}
    if(!flak&&G&&G.todM&&todLvl()===2&&Math.random()<.5)fxLater(()=>part({x:x2,y:y2,h:h2,add:true,c:C_SPARK,s:3.2,d:.1,a:.8}),90);
    if(flak||(cal==='auto'&&h2>14)){part({x:x2,y:y2,h:h2,s:7,d:.12,add:true,c:C_FIRE});part({x:x2,y:y2,h:h2,c:C_DARK,s:6.5,g:8,d:.9,a:.65,fxk:1});}
    else if(h2<14){if(ricoHit(x2,y2))ricochet(x1,y1,x2,y2);else{const inf=infNearHit(x2,y2);if(inf)suppDustFX(x2,y2,cal==='hmg'||cal==='auto'||(inf.supp||0)>.45?2:1);else if(Math.random()<.45)suppDustFX(x2,y2,1);}}},
  salvo(x,y,h,tx,ty,ang){const sx=Math.cos(ang),sy=Math.sin(ang),px=-sy,py=sx,AC=TR_CAL.auto.c;
    for(let i=0;i<3;i++){const side=i%2?1:-1,ox=x+px*side*5,oy=y+py*side*5,ix=tx+rnd(-18,18)+sx*rnd(-10,20),iy=ty+rnd(-18,18)+sy*rnd(-10,20);const len=Math.max(1,Math.hypot(ix-ox,iy-oy));addVProj(ox,oy,h,ox,oy,h,ix,iy,groundH(ix,iy)+1,520,'missile',1,len,-i*55,1);}
    for(let i=0;i<6;i++){const k=i/5,gx=tx-sx*40+sx*80*k+rnd(-8,8),gy=ty-sy*40+sy*80*k+rnd(-8,8);fxLater(()=>{addTracer(x,h-3,y,gx,groundH(gx,gy)+1,gy,TR_CAL.auto.d,AC[0],AC[1],AC[2],1.08,50);part({x:gx,y:gy,h:groundH(gx,gy)+2,vx:rnd(-20,20),vy:rnd(-20,20),vh:rnd(20,50),c:C_DUST,s:rnd(3,5),g:8,d:rnd(.5,.9),a:.55});part({x:gx,y:gy,h:groundH(gx,gy)+2,add:true,c:C_SPARK,s:2.2,d:.08});},80+i*55);}},
  pj(x,y,h,tx,ty,th,spd,wpn,rocket){const len=Math.max(1,Math.hypot(tx-x,ty-y));addVProj(x,y,h,x,y,h,tx,ty,th,spd,wpn,rocket,len,0,0);if((rocket||wpn==='at')&&inView(x,y,.15))mlight(x,y,h,2.5,180,.075);},
  boom(x,y,s,big,h){boomFX(x,y,s,big,h||0);},
  // missile-defence intercept: an interceptor streaks up along a curving white contrail arc to a mid-air flak burst
  icpt(sx,sy,tx,ty,ihOpt,midOpt,mtx,mty){if(icptG!==G){icptG=G;ICPTS.length=0;}
    if(typeof sfxIcpt==='function')sfxIcpt(sx,sy,0);
    const dur=midOpt?Math.max(.25,Math.min(.46,.24+Math.hypot(tx-sx,ty-sy)/1400)):Math.max(.38,Math.min(.72,.36+Math.hypot(tx-sx,ty-sy)/1100));
    let ih=ihOpt>0?Math.max(90,Math.min(240,ihOpt)):(Math.hypot(tx-sx,ty-sy)<160?rnd(90,155):rnd(125,220));
    if(midOpt>0&&typeof BMIS!=='undefined'&&typeof bmPos2==='function'){const bm=BMIS.find(b=>b.mid===midOpt);
      if(bm&&bm.t>=0&&bm.t<bm.T){const tHit=Math.min(bm.T-.03,bm.t+dur),uHit=Math.max(.05,Math.min(.97,tHit/bm.T));bmPos2(bm,uHit,_bmB);tx=_bmB.x;ty=_bmB.z;ih=Math.max(90,_bmB.y-groundH(tx,ty));bm.killAt=tHit;}
      else if(bm&&bm.t<0&&typeof mslCancel==='function')mslCancel(midOpt);}
    const dx=tx-sx,dy=ty-sy,d=Math.hypot(dx,dy),g0=groundH(sx,sy),g1=groundH(tx,ty);
    const invD=1/Math.max(1,d),perpX=-dy*invD,perpY=dx*invD,sw=(Math.random()<.5?-1:1)*Math.min(110,Math.max(28,d*.26));
    const p0x=sx,p0y=g0+10,p0z=sy,p1x=sx+dx*.14+perpX*sw*.65,p1y=g0+ih*.72+45,p1z=sy+dy*.14+perpY*sw*.65,p2x=sx+dx*.64+perpX*sw,p2y=g1+ih*1.12,p2z=sy+dy*.64+perpY*sw,p3x=tx,p3y=g1+ih,p3z=ty;
    part({x:sx,y:sy,h:g0+10,add:true,c:[3.4,2.9,2.2],s:18,d:.12,a:.9});mlight(sx,sy,g0+10,2.4,180);
    for(let i=0;i<8;i++){const a=rnd(0,6.28),v=rnd(18,52);part({x:sx+Math.cos(a)*3,y:sy+Math.sin(a)*3,h:g0+rnd(4,12),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(12,34),f:.25,rise:rnd(2,6),c:[.98,.98,1],c2:[.75,.77,.8],ck:.7,s:rnd(7,13),g:rnd(6,11),d:rnd(1.4,2.4),a:.52,fxk:1});}
    ICPTS.push({p0x,p0y,p0z,p1x,p1y,p1z,p2x,p2y,p2z,p3x,p3y,p3z,tx,ty,ih,g1,px:sx,py:g0+10,pz:sy,t:0,dur,acc:0,mid:midOpt||0,mtx:mtx??tx,mty:mty??ty});},
  toss(id,vh){const o=OBJ.get(id);if(o)o.userData.toss={h:0,vh,sp:(Math.random()<.5?-1:1)*rnd(4,9),r:0};},
  // ballistic missile: launch plume at the silo, a high arc with a burning exhaust and a long smoke trail, then a steep
  // dive onto the target (the sim's own strike makes the explosion on arrival)
  // ballistic / cruise missile launched from the strike building (src/05b-missiles.js draws it)
  bmis(sx,sy,tx,ty,T,i,mid,hyp){mslSpawn(sx,sy,tx,ty,T,i,mid,hyp);},
  msplit(mid,mx,my,mh,subs,hyp){if(typeof mslSplit==='function')mslSplit(mid,mx,my,mh,subs,hyp);},
  die(id,x,y,ki,isB,team){const kind=KINDS[ki],o=OBJ.get(id);const rot=o?o.rotation.y:0;const _dn=performance.now(),_dgt=G?G.t:-1;if((!G||_dgt!==_dieGT)&&_dn-_dieT>60){_dieT=_dn;_dieGT=_dgt;_dieB=0;_dieD=0;_dieIsB=0;}
    if(team>=0&&typeof ME!=='undefined'&&typeof ally==='function'&&!ally(team,ME)&&G&&!G.headless){
      if(FXH._ksG!==G){FXH._ksG=G;FXH._ksT=0;FXH._ksN=0;}
      if(_dn-(FXH._ksT||0)<4500)FXH._ksN=(FXH._ksN||0)+1;else FXH._ksN=1;
      FXH._ksT=_dn;
      if(FXH._ksN===5||FXH._ksN===10||FXH._ksN===18){const lb=FXH._ksN>=18?'DOMINATION!':FXH._ksN>=10?'OVERRUN!':'BREAKTHROUGH!';if(typeof FLOATS!=='undefined')FLOATS.push({x,y,s:lb,t0:_dn,c:'#ffcf4d',sz:17,dur:1600});if(typeof sfxFanfare==='function')sfxFanfare(1);}
      if(isB&&(kind==='hq'||kind==='uplink'||kind==='fort')){if(typeof FLOATS!=='undefined')FLOATS.push({x,y,s:(kind==='hq'?'HQ':kind==='uplink'?'STRIKE CENTER':'FORTRESS')+' DESTROYED!',t0:_dn,c:'#ff7e52',sz:17,dur:1700});if(inView(x,y,.4)){shake=Math.min(4.2,shake+(kind==='hq'?2.6:1.8));flash=Math.min(.07,flash+.03);}}}
    if(isB){const fullIsB=(++_dieIsB)<=2;if(fullIsB){boomFX(x,y,40,true,10);chunks(x,y,STRUCT[kind].size,'#9c9588',16);for(let i=0;i<5;i++)fxLater(()=>boomFX(x+rnd(-35,35),y+rnd(-35,35),18,false,rnd(0,20)),i*180);}else{boomFX(x,y,24,false,10);chunks(x,y,STRUCT[kind].size,'#9c9588',4);}const sz=STRUCT[kind].size;if(o&&o.visible&&inView(x,y,.3)&&sz>=24&&!(G&&G.headless)){OBJ.delete(id);o.userData.sinking=1;SINKS.push({o,x,y,sz,t:0,y0:o.position.y,tx:rnd(-.05,.05),tz:rnd(-.05,.05),d:0});fxLater(()=>{try{rubble(x,y,sz,null,1);}catch(_){}},900);}else rubble(x,y,sz,o,1);}
    else{const s=BASE[kind];if(s.armor==='light'&&s.dom==='ground'){for(let i=0;i<6;i++)part({x,y,h:groundH(x,y)+3,vx:rnd(-30,30),vy:rnd(-30,30),c:C_DUST,s:rnd(4,7),g:10,d:.5+Math.random()*.4,a:.6});}
      else if(kind==='drone')boomFX(x,y,16,false,unitH({s,x,y,id:0}));else{const air=s.dom==='air',fullB=(++_dieB)<=2,heavyArm=!air&&isHeavyArmorKind(kind,s);
        if(fullB){boomFX(x,y,air?18:s.r*1.5,false,air&&o?o.position.y-groundH(x,y):0);if(o&&!air){const P=o.userData.parts||{};if(P.turret&&heavyArm&&Math.random()<.86&&inView(x,y,.25)){const tu=P.turret;o.updateMatrixWorld(true);tu.getWorldPosition(TMP);tu.getWorldQuaternion(TMPQ);tu.parent.remove(tu);tu.position.copy(TMP);tu.quaternion.copy(TMPQ);tu.traverse(m=>{if(m.layers.mask!==1)m.layers.set(0);if(m.isMesh){m.castShadow=false;if(typeof burntMatFor==='function'&&m.material&&!Array.isArray(m.material))m.material=burntMatFor(m.material,2);}});SCN.add(tu);const a=Math.random()*6.28;DEBRIS.push({m:tu,vx:Math.cos(a)*rnd(16,48),vz:Math.sin(a)*rnd(16,48),vh:rnd(105,168),wx:rnd(-6,6),wy:rnd(-7,7),wz:rnd(-6,6),t:0,rest:0,hot:1});for(let q=0;q<14;q++)part({x,y,h:TMP.y,vx:rnd(-40,40),vy:rnd(-40,40),vh:rnd(35,105),add:true,c:C_FIRE2,s:rnd(4,7),d:rnd(.3,.6)});for(let q=0;q<16;q++)part({x:x+rnd(-3,3),y:y+rnd(-3,3),h:TMP.y+2,vx:rnd(-16,16),vy:rnd(-16,16),vh:rnd(75,180),f:.72,grav:1,add:true,c:_CK_W,s:rnd(2,3.5),d:rnd(.35,.75),a:.95});}if(heavyArm&&inView(x,y,.3))chunks(x,y,Math.max(18,(s.r||14)*1.45),'#2b2824',4);if(WRECKQ.length<6)WRECKQ.push([o,x,y]);}}else{if(inView(x,y,.3)){const g0=air&&o?o.position.y:groundH(x,y)+4;for(let q=0;q<4;q++)part({x:x+rnd(-3,3),y:y+rnd(-3,3),h:g0,vx:rnd(-24,24),vy:rnd(-24,24),vh:rnd(14,48),add:q<2,c:q<2?C_FIRE2:C_DARK,s:rnd(3,7),g:6,d:rnd(.35,.8),a:.7});}if(o&&!air&&WRECKQ.length<6)WRECKQ.push([o,x,y]);}
        if(heavyArm&&_dieB<=4){triggerCookoff(x,y,s.r||14);
          if(Math.random()<.42&&inView(x,y,.35)){const delay=rnd(400,1200),gRef=G,cr=s.r||14;
            if(delay>650)fxLater(()=>{if(!G||G!==gRef||G.headless||!inView(x,y,.35))return;const g0=groundH(x,y);for(let q=0;q<6;q++)part({x:x+rnd(-3,3),y:y+rnd(-3,3),h:g0+8,vx:rnd(-12,12),vy:rnd(-12,12),vh:rnd(90,165),add:true,c:_CK_W,s:rnd(2.2,3.8),f:.75,grav:1,d:rnd(.25,.45),a:.95});},Math.round(delay-240));
            fxLater(()=>{if(!G||G!==gRef||G.headless)return;const g0=groundH(x,y);boomFX(x,y,Math.max(18,cr*1.35),false,4);
              for(let q=0;q<20;q++)part({x:x+rnd(-3,3),y:y+rnd(-3,3),h:g0+8,vx:rnd(-45,45),vy:rnd(-45,45),vh:rnd(130,290),f:.65,grav:1,bounce:1,add:true,c:_CK_SP,s:rnd(1.4,2.8),d:rnd(.5,1.1),a:.95});
              for(let q=0;q<8;q++)part({x:x+rnd(-6,6),y:y+rnd(-6,6),h:g0+10,vx:rnd(-12,12),vy:rnd(-12,12),rise:rnd(38,60),c:C_DARK,c2:C_SOOT,ck:.72,s:rnd(11,18),g:10,d:rnd(1.2,2.0),a:.88,fxk:1});
              if(PINGS.length<22)PINGS.push({x,y,r:Math.max(48,cr*3.2),t:0,d:.55,c:0xffd28a});
              chunks(x,y,Math.max(20,cr*1.5),'#2b2824',5);},Math.round(delay));}}}}
    if(o&&!isB&&BASE[kind].armor==='light'&&BASE[kind].dom==='ground'&&o.userData.model&&o.userData.parts.body&&(++_dieD<=6)){OBJ.delete(id);const P=o.userData.parts;if(P.tring)P.tring.visible=false;if(P.blobs)P.blobs.visible=false;o.userData.walker=false;
      const kb=recentBlast(x,y),cr=Math.cos(rot),sr=Math.sin(rot),lkx=kb?(kb[0]*cr-kb[1]*sr):0,lky=kb?(kb[0]*sr+kb[1]*cr):0;
      const figs=P.body.children.map((f,i)=>deathMk(f,i*.12+Math.random()*.15,lkx?lkx*(.85+Math.random()*.3):0,lky?lky*(.85+Math.random()*.3):0));BODIES.push({o,t:0,figs,x,y});if(BODIES.length>(fxPH()?24:45)){const b=BODIES.shift();SCN.remove(b.o);}return;}
    if(o&&!o.userData.sinking){SCN.remove(o);OBJ.delete(id);}},
  strike(x,y,t,r,sup,arc){if(sup){sfxAlarm();if(typeof FJ!=='undefined')FJ.hold=Math.max(FJ.hold||0,1);}const gy=groundH(x,y)+1.5;
    let MK=_MKPOOL.pop();
    if(!MK)MK=_mkAlloc();
    else{for(const o of MK.objs){o.visible=true;if(o.parent!==SCN)SCN.add(o);}}
    MK.x=x;MK.y=y;MK.t=t;MK.t0=Math.max(.5,t);MK.r=r;MK.sup=sup;MK.hyp=0;MK.ws=0;MK.fall=null;MK.needArc=0;MK.done=false;
    MK.ring.position.set(x,gy,y);MK.ring.scale.setScalar(r);MK.inner.position.set(x,gy,y);MK.inner.scale.setScalar(r);MK.disc.position.set(x,gy,y);MK.disc.scale.setScalar(r);
    const cl=Math.max(5,r*.16),bs=MK.bars;
    bs[0].position.set(x,gy,y);bs[0].scale.set(cl*2,1,1.2);bs[0].rotation.y=0;
    bs[1].position.set(x,gy,y);bs[1].scale.set(1.2,1,cl*2);bs[1].rotation.y=0;
    for(let q=0;q<4;q++){const a=q*Math.PI/2,b=bs[2+q];b.position.set(x+Math.cos(a)*r*1.06,gy,y+Math.sin(a)*r*1.06);b.scale.set(r*.2,1,1.6);b.rotation.y=-a;}
    if(sup&&!arc){mslFallStart(MK,'cruise');}else if(sup&&arc){MK.needArc=1;}else if(!sup&&r>=68){mslFallStart(MK,'bomb');}else if(!sup){mslFallStart(MK,'shell');}
    MARKERS.push(MK);},
  hack(x,y){for(let i=0;i<24;i++)part({x:x+rnd(-30,30),y:y+rnd(-30,30),h:groundH(x,y)+rnd(5,40),vh:rnd(10,30),add:true,c:[.3,1,.5],s:rnd(2,4),d:rnd(.6,1.2)});},
  dj(x,y,id,ew,pct){if(inView(x,y,.1)){const e=G&&G.byId&&G.byId.get(id),o=OBJ.get(id),h=o?o.position.y:(e&&typeof unitH==='function'?unitH(e):groundH(x,y)+45),col=ew?[.35,.95,1]:[1,.78,.22];for(let i=0;i<(ew?10:6);i++){const a=rnd(0,6.28),v=rnd(18,52);part({x:x+rnd(-7,7),y:y+rnd(-7,7),h:h+rnd(-5,6),vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(-16,24),add:true,c:col,s:rnd(1.5,3.2),d:rnd(.16,.38)});}}
    if(typeof MWV!=='undefined'&&MWV.dj){const now=performance.now(),item=MWV.dj.find(d=>d.id===id);if(item){item.x=x;item.y=y;item.ew=ew;item.pct=pct;item.until=now+650;}else{MWV.dj.push({id,x,y,ew,pct,until:now+650});if(MWV.dj.length>24)MWV.dj.shift();}}},
  rico(x1,y1,x2,y2){ricochet(x1,y1,x2,y2);},
  rank(id,r,x,y){if(typeof RKV!=='undefined')RKV.set(id,{r,t:performance.now()});try{if(typeof vetCue==='function')vetCue(id,r);}catch(e){}if(inView(x,y,.1)){const g=groundH(x,y);if(PINGS.length<24)PINGS.push({x,y,r:28+r*8,t:0,d:.95,c:0xffd84a});for(let i=0;i<16;i++){const a=rnd(0,6.28);part({x:x+Math.cos(a)*3,y:y+Math.sin(a)*3,h:g+2,vx:Math.cos(a)*16,vy:Math.sin(a)*16,vh:rnd(12,28),add:true,c:[1.3,1.0,.42],s:rnd(2.2,4.4),d:.7,a:.9});}}},
  chf(x,y,h,jet){for(let i=0;i<(jet?7:5);i++){const b=rnd(0,6.28),v=rnd(25,60);part({x,y,h,vx:Math.cos(b)*v,vy:Math.sin(b)*v,vh:rnd(-8,6),g:18,add:true,c:jet?[2.6,2.6,3.2]:[3.4,2.2,.8],s:rnd(2.5,4),d:rnd(.7,1.2)});part({x,y,h,vx:Math.cos(b)*v*.6,vy:Math.sin(b)*v*.6,vh:rnd(-6,2),g:14,c:C_SMOKE,s:rnd(3,5),d:rnd(.8,1.3),a:.4});}mlight(x,y,h,2,120);},
  flare(x,y,r,d){FLARES.push({x,y,r,d:d||30,t:0,acc:0});if(FLARES.length>6)FLARES.shift();},
  ping(x,y,r,mk){PINGS.push({x,y,r,t:0,d:1.6,c:mk==='s'?0xffd646:0x7fb8e6});if(typeof mmPing==='function')mmPing(x,y,mk||'s');},
  smoke(x,y,r){PINGS.push({x,y,r,t:0,d:1.2,c:0xb9bdbb});for(let i=0;i<140;i++){const a=rnd(0,6.28),d=Math.sqrt(Math.random())*r;part({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,h:groundH(x,y)+rnd(2,14),vh:rnd(1,4),rise:rnd(2,6),c:C_SMOKE,c2:[.75,.75,.73],ck:.4,s:rnd(30,55),g:2,d:rnd(12,20),a:.5,scr:1});}},
  wp(x,y,r,d){const rr=r||105,g=groundH(x,y);PINGS.push({x,y,r:rr,t:0,d:1.6,c:0xffc864});smkAdd(x,y,2);for(let i=0;i<72;i++){const a=rnd(0,6.28),dd=Math.sqrt(Math.random())*rr;part({x:x+Math.cos(a)*dd,y:y+Math.sin(a)*dd,h:g+rnd(2,10),vx:rnd(-8,8),vy:rnd(-8,8),rise:rnd(4,12),c:[1,.96,.85],c2:[.78,.78,.75],ck:.35,s:rnd(22,42),g:3,d:rnd(8,Math.max(9,d||10)),a:.62,scr:1});}for(let i=0;i<24;i++){const a=rnd(0,6.28),dd=rnd(0,rr*.8);part({x:x+Math.cos(a)*dd,y:y+Math.sin(a)*dd,h:g+rnd(2,8),vx:rnd(-18,18),vy:rnd(-18,18),vh:rnd(12,34),add:true,c:[2.8,2.2,.9],s:rnd(3,6),d:rnd(.6,1.2),a:.9});}},
  ewjam(x,y,r){const rr=r||270,g=groundH(x,y);PINGS.push({x,y,r:rr,t:0,d:1.4,c:0x4aa8ff});for(let i=0;i<36;i++){const a=i/36*6.283,rd=rnd(.4,1)*rr*.28;part({x:x+Math.cos(a)*rd,y:y+Math.sin(a)*rd,h:g+rnd(3,12),vx:Math.cos(a)*rnd(90,170),vy:Math.sin(a)*rnd(90,170),vh:rnd(6,18),add:true,c:[.45,1.2,2.8],s:rnd(2.2,4),d:rnd(.45,.85),a:.85});}},
  halo(x,y,r,c){PINGS.push({x,y,r,t:0,d:1.8,c:c|0});},   /* leader abilities (03i-leaders): a coloured ring from the pooled ping rings */
  vig(team,col,snd){if(team!==ME||typeof document==='undefined')return;try{let v=document.getElementById('ldVig');if(!v){v=document.createElement('div');v.id='ldVig';v.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9;opacity:0;transition:opacity .35s';document.body.appendChild(v);}
    v.style.background='radial-gradient(ellipse at center,rgba(0,0,0,0) 45%,'+col+' 140%)';v.style.boxShadow='inset 0 0 160px 30px '+col;v.style.opacity='.85';clearTimeout(v._t);v._t=setTimeout(()=>{v.style.opacity='0';},2600);
    if(snd&&typeof sfxAlarm==='function')sfxAlarm();else if(typeof martyrSwell==='function'){AU.swellT=0;martyrSwell(team);}}catch(_){}},
  heal(x,y,r){PINGS.push({x,y,r,t:0,d:1.2,c:0x74d08f});for(let i=0;i<40;i++){const a=rnd(0,6.28),d=rnd(0,r);part({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,h:groundH(x,y)+rnd(2,20),vh:rnd(15,40),add:true,c:[.4,1,.55],s:rnd(2,4),d:rnd(.8,1.4)});}},
  plane(sx,sy,tx,ty,team){mats();const T=G.teams[team],o=mesh(geoFor('plane',T.fac,T,'body'));o.scale.setScalar(1.2);SCN.add(o);const a=Math.atan2(ty-sy,tx-sx),L=Math.hypot(tx-sx,ty-sy);PLANES.push({o,sx,sy,a,v:L/2.6,t:0,tx,ty,dropped:false});},
  log(team,msg,kind,x,y){if(team===ME)pushLog(msg,kind,x,y);},
  end(winner){showEnd(winner);},
  elim(team){if(team===ME&&G&&!G.over)showElim();},
  oilDry(i){const o=G.oil&&G.oil[i];if(!o)return;if(MODE==='client'){o.res=0;}if(o.owner===ME||MODE==='client')try{pushLog('An oil derrick has run dry.','w');}catch(_){}},
  give(f,t,a){if(t===ME&&typeof sfxUI==='function')sfxUI(880);},
  civd(i,q){const c=G.civ&&G.civ[i];if(!c)return;if(c.ruin&&c.obj){c.obj.visible=false;if(typeof scorchQ==='function')scorchQ(c.x,c.y,30);}
    if(!(G&&G.headless)&&!(c.clr)&&typeof rubGeo==='function'){const CAP=256;if(!RUIN_IM){mats();const rg=rubGeo(0);if(rg){RUIN_IM=new THREE.InstancedMesh(rg,MAT.std,CAP);RUIN_IM.count=0;RUIN_IM.frustumCulled=false;RUIN_IM.castShadow=false;RUIN_IM.receiveShadow=true;RUIN_IM.userData={pts:new Array(CAP)};SCN.add(RUIN_IM);}}
      if(RUIN_IM){const idx=RUIN_N%CAP;RUIN_N++;const gh=groundH(c.x,c.y);TMPQ.setFromAxisAngle(_VP_U,((c.i||0)*1.7)%6.283);TMPM.compose(TMP.set(c.x,gh+.2,c.y),TMPQ,_VP_S.set(Math.max(.55,(c.w||36)/40),Math.max(.65,Math.min(1.4,(c.h||24)/28)),Math.max(.55,(c.d||36)/40)));RUIN_IM.setMatrixAt(idx,TMPM);RUIN_IM.userData.pts[idx]=[c.x,c.y];if(RUIN_IM.count<Math.min(CAP,RUIN_N))RUIN_IM.count=Math.min(CAP,RUIN_N);RUIN_IM.instanceMatrix.needsUpdate=true;}}
    if(MODE==='client'){c.dead=true;if(G.grid[c.k]===3)G.grid[c.k]=0;if(typeof rubMark==='function')rubMark(c);}G.civDirty=true;const g=groundH(c.x,c.y);if(!q)try{const _dn=performance.now(),_dgt=G?G.t:-1;if((!G||_dgt!==_dieGT)&&_dn-_dieT>60){_dieT=_dn;_dieGT=_dgt;_dieB=0;_dieD=0;_dieIsB=0;}if(++_dieB<=3){FXH.boom(c.x|0,c.y|0,26,1);chunks(c.x,c.y,48,'#cfc6b2',18);}else{if(inView(c.x,c.y,.3))for(let k=0;k<6;k++)part({x:c.x+rnd(-12,12),y:c.y+rnd(-12,12),h:g+rnd(4,16),vx:rnd(-18,18),vy:rnd(-18,18),rise:rnd(12,24),c:C_DUST,c2:[.75,.75,.73],ck:.4,s:rnd(8,14),g:8,d:rnd(.6,1.2),a:.55});chunks(c.x,c.y,48,'#cfc6b2',4);}}catch(_){}},
  br(i,dead,x,y,h,ang1000){const b=G&&G.map&&G.map.bridges&&G.map.bridges[i],ang=(ang1000||0)/1000,nx=Math.cos(ang),ny=Math.sin(ang);
    if(dead){if(b)b._colAt=performance.now();if(MODE==='client'&&b){b.dead=true;b.hp=0;}
      const gRef=G;boomFX(x|0,y|0,42,true,6);
      fxLater(()=>{if(!G||G!==gRef||G.headless)return;boomFX((x-nx*h*.52)|0,(y-ny*h*.52)|0,34,true,6);},140);
      fxLater(()=>{if(!G||G!==gRef||G.headless)return;boomFX((x+nx*h*.52)|0,(y+ny*h*.52)|0,34,true,6);},280);
      chunks(x,y,58,'#8f8a7f',26);splashFX(x,y,36,true);
      splashFX(x-nx*h*.45,y-ny*h*.45,26,false);splashFX(x+nx*h*.45,y+ny*h*.45,26,false);
      for(let k=0;k<22;k++){const s=rnd(-h*.7,h*.7);part({x:x+nx*s+rnd(-12,12),y:y+ny*s+rnd(-12,12),h:rnd(4,14),vx:rnd(-14,14),vy:rnd(-14,14),rise:rnd(30,56),c:C_DARK,c2:C_SOOT,ck:.7,s:rnd(12,20),g:12,d:rnd(1.4,2.5),a:.88,fxk:1});}
      if(PINGS.length<22)PINGS.push({x,y,r:Math.max(90,h*1.15),t:0,d:.9,c:0xff9a44});
      if(SHOCKS.length&&inView(x,y,.4)){const S=SHOCKS[shockI++%SHOCKS.length];S.t=0;S.d=.85;S.r0=28;S.r1=Math.max(160,h*1.4);S.a0=.65;S.x=x;S.y=y;S.m.position.set(x,(typeof WL==='number'?WL:0)+4,y);S.m.visible=true;}
    }else{if(b)b._colAt=0;if(MODE==='client'&&b){b.dead=false;b.hp=b.max||2400;}
      PINGS.push({x,y,r:Math.max(70,h*.9),t:0,d:1.2,c:0x74d08f});
      for(let k=0;k<18;k++){const s=rnd(-h*.7,h*.7);part({x:x+nx*s+rnd(-12,12),y:y+ny*s+rnd(-12,12),h:rnd(4,12),vx:rnd(-16,16),vy:rnd(-16,16),rise:rnd(8,18),c:C_DUST,s:rnd(6,11),g:9,d:rnd(.8,1.4),a:.48});}}},
  // P2P: a remembered enemy building that was destroyed out of this player's sight - removed silently (leaving rubble)
  // when they next see the spot, instead of an explosion that would give the fight away
  gone(id,x,y,ki){const o=OBJ.get(id);if(o){SCN.remove(o);OBJ.delete(id);}const k=KINDS[ki];if(k&&STRUCT[k])try{rubble(x,y,STRUCT[k].size);}catch(_){}},
  flag(x,y,team,dur){flagFX(x,y,team,dur);if(typeof martyrSwell==='function')martyrSwell(team);},
  txt(x,y,str,team,vic){if(!SET.txt||(vic===-3?team!==ME:team!==ME&&vic!==ME&&vic!==-2))return;const isCash=str[0]==='+'&&str[1]==='$';FLOATS.push({x,y,s:str,t0:performance.now(),c:isCash?'#7ef59a':vic===-3?'#ffe27a':vic===-2?(ally(team,ME)?(str==='RALLIED'||str==='BACK IN ACTION'?'#74d08f':'#ea5a40'):'#f2c94c'):team===ME?'#f2c94c':'#ea5a40',sz:isCash?15:13,dur:isCash?1350:1100});if(FLOATS.length>18)FLOATS.shift();},
  dbeam(x1,y1,x2,y2,team){if(typeof sfxAlarm==='function')sfxAlarm();if(typeof spawnDBeam==='function')spawnDBeam(x1,y1,x2,y2,team);},
  mw(x1,y1,x2,y2){if(typeof spawnMWBeam==='function')spawnMWBeam(x1,y1,x2,y2);},
  taunt(aiId,tgtTeam,key,txt,x,y){if(typeof radPortrait==='function')radPortrait(aiId,tgtTeam,key,txt,x,y);},
  amfx(x1,y1,x2,y2){if(G.headless||typeof part!=='function'||!inView(x2,y2,.22))return;const g1=groundH(x1,y1)+10,g2=groundH(x2,y2)+8,dx=x2-x1,dy=y2-y1;
    for(let i=0;i<2;i++){const vx=dx*(1.5+i*.35)+rnd(-8,8),vy=dy*(1.5+i*.35)+rnd(-8,8);part({x:x1,y:y1,h:g1,vx,vy,vh:rnd(12,24)+g2-g1,f:1,grav:.6,add:true,c:i?[1.4,2.8,1.5]:[2.8,2.3,.9],s:rnd(2.2,3.4),d:rnd(.35,.52),a:.85});}},
  amdrop(x,y){if(G.headless||typeof part!=='function'||!inView(x,y,.35))return;const g=groundH(x,y);
    for(let i=0;i<6;i++)part({x:x+rnd(-7,7),y:y+rnd(-7,7),h:g+68+rnd(-4,4),vx:rnd(-8,8),vy:rnd(-8,8),vh:-18,f:.25,c:[.96,.95,.9],s:rnd(8,13),d:rnd(1.1,1.5),a:.78});
    for(let i=0;i<8;i++){const a=i/8*6.283;part({x:x+Math.cos(a)*10,y:y+Math.sin(a)*10,h:g+2,vx:Math.cos(a)*34,vy:Math.sin(a)*34,rise:8,c:C_DUST,s:rnd(6,10),g:8,d:rnd(.6,.95),a:.48});}},
  tevt(code,ti,x,y,team,val,extra){if(G&&G.headless)return;const now=performance.now();
    if(code==='TOWN_UPGRADED'){
      if(typeof PINGS!=='undefined')PINGS.push({x,y,r:135,t:0,d:1.3,c:0xffd84a});
      if(typeof FLOATS!=='undefined'&&team===ME){FLOATS.push({x,y,s:val>=3?'STRONGHOLD ONLINE!':'TOWN TIER '+val+'!',t0:now,c:'#ffe27a',sz:16,dur:1700});if(FLOATS.length>18)FLOATS.shift();}
      if(team===ME&&typeof sfxFanfare==='function')try{sfxFanfare(1);}catch(_){}
    }else if(code==='TOWN_CONTESTED'){
      if(team===ME){if(typeof mmPing==='function')mmPing(x,y,'a');if(typeof sfxUI==='function')try{sfxUI(360);}catch(_){}}
    }else if(code==='PLUNDER_CLAIMED'){
      if(typeof FLOATS!=='undefined'&&(team===ME||val>=150)){FLOATS.push({x,y,s:'+$'+val+(extra==='PLUNDER'?' PLUNDER':extra==='FIRST_CAPTURE'?' BOUNTY':''),t0:now,c:'#7ef59a',sz:val>=300?18:16,dur:1650});if(FLOATS.length>18)FLOATS.shift();}
      if(team===ME&&typeof sfxUI==='function')try{sfxUI(880);}catch(_){}
    }else if(code==='AMBUSH_SHOT'){
      if(typeof part==='function'&&inView(x,y,.28)){const g=groundH(x,y)+10;part({x,y,h:g,vx:0,vy:0,vh:14,add:true,c:[2.8,1.8,.6],s:8,d:.28,a:.9});}
    }},
};
const _AMC_MAP=new Map(),_AMC_POOL=[];let _AMC_GEO=null;
function _amCrate(B,w,h,d,x,y,z,ry,body,lid,stripe){
  const cs=Math.cos(ry),sn=Math.sin(ry),P=(lx,lz)=>[x+lx*cs+lz*sn,z-lx*sn+lz*cs];
  B.box(w,h,d,x,y+h*.5,z,body,0,ry,0);
  B.box(w+.35,Math.max(.35,h*.14),d+.35,x,y+h*.94,z,lid,0,ry,0);
  if(stripe){B.box(w+.14,Math.max(.26,h*.12),d+.14,x,y+h*.52,z,stripe,0,ry,0);}
  for(const sx of [-1,1]){const [bx,bz]=P(sx*(w*.42),0);B.box(.42,h+.12,d+.28,bx,y+h*.5,bz,'#2c2b24',0,ry,0);}
  for(const sz of [-1,1]){const [lx,lz]=P(0,sz*(d*.52));B.box(.75,.95,.28,lx,y+h*.72,lz,'#22241f',0,ry,0);}
  for(const sx of [-1,1]){const [hx,hz]=P(sx*(w*.52),0);B.box(.26,.45,d*.38,hx,y+h*.56,hz,'#23261f',0,ry,0);}
}
function _amCan(B,x,y,z,ry,body='#434b35',lid='#343b29'){
  const cs=Math.cos(ry),sn=Math.sin(ry),P=(lx,lz)=>[x+lx*cs+lz*sn,z-lx*sn+lz*cs];
  B.box(3.4,2.45,1.8,x,y+1.22,z,body,0,ry,0);
  B.box(3.55,.42,1.95,x,y+2.52,z,lid,0,ry,0);
  const [hx,hz]=P(0,0);B.box(1.6,.22,.26,hx,y+2.85,hz,'#20221d',0,ry,0);
  for(const sx of [-1,1]){const [cx,cz]=P(sx*1.76,0);B.box(.22,.8,.55,cx,y+2.05,cz,'#252721',0,ry,0);}
}
function _amShell(B,x,y,z,len,rad,rx,ry,rz,casing='#b99842',war='#565e44',fuze='#a88a3a'){
  const cs=Math.cos(ry),sn=Math.sin(ry);
  B.cyl(rad*.96,rad,len*.58,8,x,y,z,casing,rx,ry,rz);
  if(Math.abs(rx)<.1&&Math.abs(rz)<.1){
    B.cyl(rad*.72,rad*.94,len*.28,8,x,y+len*.43,z,war,rx,ry,rz);
    B.cone(rad*.72,len*.22,8,x,y+len*.68,z,fuze,rx,ry,rz);
  }else{
    B.cyl(rad*.72,rad*.94,len*.28,8,x+len*.42*cs,y,z-len*.42*sn,war,rx,ry,rz);
    B.cone(rad*.72,len*.22,8,x+len*.66*cs,y,z-len*.66*sn,fuze,rx,ry,rz);
  }
}
function _amPallet(B,W,D,H=1.45){
  for(let i=-1;i<=1;i++)B.box(W,H*.56,1.5,0,H*.28,i*(D*.36),'#493825');
  const n=5,slW=(W-(n-1)*.5)/n;
  for(let i=0;i<n;i++){const x=-W/2+slW/2+i*(slW+.5);B.box(slW,H*.44,D,x,H*.78,0,i%2?'#695339':'#5b4730');}
}
function _amBag(B,x,y,z,len,w,h,ry,col){
  B.sph(1,x,y+h*.48,z,col,len*.52,h*.52,w*.52);
  if(ry){const p=B._p[B._p.length-1];const m=new THREE.Matrix4().makeTranslation(x,y+h*.48,z).multiply(new THREE.Matrix4().makeRotationY(ry));p.m=m;}
}
function amCacheGeo(){if(_AMC_GEO)return _AMC_GEO;
  if(typeof mats==='function'&&typeof MAT!=='undefined'&&!MAT.std)mats();
  const useStd=typeof Bld==='function'&&typeof MAT!=='undefined'&&!!MAT.std;
  if(!useStd){
    const bGeo=new THREE.BoxGeometry(20,2,16),cGeo=new THREE.BoxGeometry(10,5,7);
    gcKeep(bGeo);gcKeep(cGeo);
    const mStd=new THREE.MeshStandardMaterial({color:lin('#59603f'),roughness:.85,metalness:.1});
    const mStealth=new THREE.MeshStandardMaterial({color:lin('#4b543c'),roughness:.9,transparent:true,opacity:.56});
    _AMC_GEO={kits:{salvage:{b:bGeo,s:cGeo,y:2,sc:1},cache:{b:bGeo,s:cGeo,y:2,sc:1},air:{b:bGeo,s:cGeo,y:2,sc:.92}},mStd,mStealth};
    return _AMC_GEO;
  }
  const mStd=MAT.std;
  const mStealth=mStd.clone();
  mStealth.transparent=true;mStealth.opacity=.56;mStealth.depthWrite=false;
  if(mStd.onBeforeCompile)mStealth.onBeforeCompile=mStd.onBeforeCompile;
  if(mStd.customProgramCacheKey)mStealth.customProgramCacheKey=mStd.customProgramCacheKey;

  // 1) SALVAGE: compact weathered pallet + olive crate + open box of brass shells + 2 steel 50-cal ammo cans
  const sB=Bld();
  _amPallet(sB,14.5,11.8,1.2);
  sB.box(5.6,.22,4.4,-3.8,1.28,3.2,'#464f36',0,.24,0);
  const sS=Bld();
  _amCrate(sS,6.8,3.2,4.8,-2.8,0,-2.4,.08,'#535b3d','#3f462e','#bba04b');
  // Open wooden shell box showing dark interior and 5 upright/angled brass-cased shells
  sS.box(6.2,.42,4.6,3.4,.21,1.6,'#5c472e',0,-.12,0);
  sS.box(6.2,1.9,.38,3.4,.95,-.52,'#6a5438',0,-.12,0);
  sS.box(6.2,1.9,.38,3.4,.95,3.72,'#675238',0,-.12,0);
  sS.box(.38,1.9,4.2,6.32,.95,1.6,'#644f35',0,-.12,0);
  sS.box(.38,1.9,4.2,.48,.95,1.6,'#644f35',0,-.12,0);
  sS.box(5.4,.22,3.8,3.4,.52,1.6,'#282119',0,-.12,0);
  for(let i=0;i<5;i++){
    const sx=1.55+i*.95,sz=1.1+(i%2)*.85;
    _amShell(sS,sx,1.55,sz,2.6,.36,.08*(i-2),0,-.06);
  }
  // Open lid propped casually against the side of the box
  sS.box(6.1,.34,4.2,3.6,2.1,-1.65,'#57442d',-.82,-.14,0);
  // Two dark-olive steel NATO 50-cal ammo cans with hinged lids & carry handles
  _amCan(sS,-4.2,0,2.7,.34,'#434c35','#333a28');
  _amCan(sS,-1.3,0,3.2,-.28,'#4b533b','#39402d');
  // One loose shell beside the open crate
  _amShell(sS,3.8,.48,-2.8,2.9,.38,0,.4,-Math.PI/2,'#c09f45','#5a6246','#a88a3a');

  // 2) CACHE (Ammo Pile): heavy timber pallet + sandbag berm + staggered olive crates + 155mm shell rack + tarp + marker post
  const cB=Bld();
  _amPallet(cB,24.5,19.8,1.6);
  const bc1='#9b8b67',bc2='#857655';
  for(let i=0;i<4;i++){_amBag(cB,-8.5+i*5.6,0,-10.2,6.2,3.4,2.5,(i%2?.06:-.05),i%2?bc1:bc2);if(i<3)_amBag(cB,-5.6+i*5.6,1.9,-10.1,5.8,3.2,2.2,(i%2?-.05:.05),i%2?bc2:bc1);}
  for(let i=0;i<3;i++){_amBag(cB,-12.3,0,-6.2+i*5.8,3.4,6.1,2.5,0,i%2?bc2:bc1);if(i<2)_amBag(cB,-12.2,1.9,-3.3+i*5.8,3.2,5.8,2.2,0,i%2?bc1:bc2);}
  const cS=Bld();
  _amCrate(cS,7.8,3.8,6.2,-6.5,0,-4.2,.04,'#555e3f','#414830','#bea24a');
  _amCrate(cS,7.8,3.8,6.2,2.0,0,-4.2,-.05,'#4f573b','#3d432c','#bea24a');
  _amCrate(cS,7.4,3.5,5.8,-6.0,0,3.2,.14,'#576042','#424931','#bda048');
  _amCrate(cS,7.6,3.6,6.0,-2.4,3.8,-3.6,-.12,'#545d3f','#3f472e','#c1a64d');
  _amCrate(cS,6.8,3.3,5.2,2.8,3.8,-3.5,.09,'#4b5338','#383e2a','#bfa34a');
  // Side wooden rack holding 6 horizontal 155mm brass-tipped artillery shells
  cS.box(8.8,.55,7.4,6.6,.28,3.2,'#5c4830');
  cS.box(.65,1.2,7.2,2.9,.95,3.2,'#4d3b27');
  cS.box(.65,1.2,7.2,10.2,.95,3.2,'#4d3b27');
  for(let r=0;r<2;r++)for(let i=0;i<3;i++){
    const sz=.9+i*2.3,sy=1.45+r*1.55;
    _amShell(cS,5.2,sy,sz,5.2,.62,0,0,-Math.PI/2,'#5e644b','#b79640','#a08338');
  }
  // Rolled olive canvas tarp & steel ammo cans
  cS.cyl(1.15,1.15,7.6,10,-6.6,4.55,3.0,'#4b533b',0,.14,Math.PI/2);
  _amCan(cS,.2,0,5.2,.18,'#424a33','#323927');
  _amCan(cS,-1.2,0,7.2,-.36,'#4b533a','#39402d');
  // Low dark-steel marker rod with muted amber ordnance flag
  cS.cyl(.18,.22,10.5,6,-10.2,5.25,6.8,'#262924');
  cS.box(3.4,1.6,.22,-8.5,9.6,6.8,'#b6963c');

  // 3) AIR (Air Drop): steel airdrop cargo skid + crush-pad + strapped Pelican cases + folded white parachute canopy
  const aB=Bld();
  aB.box(21.5,.9,18.2,0,.45,0,'#373c37');
  aB.box(19.6,.75,16.4,0,1.25,0,'#8f7b58');
  for(const sz of [-7.6,7.6])aB.box(21.6,.55,1.1,0,1.15,sz,'#2b2f2b');
  const aS=Bld();
  _amCrate(aS,8.4,4.2,6.4,-4.4,0,-3.2,.03,'#7d7559','#686148','#c2a64c');
  _amCrate(aS,8.2,4.2,6.4,4.5,0,-3.0,-.04,'#555d40','#424831','#c2a64c');
  _amCrate(aS,7.8,3.6,5.8,-3.6,0,3.8,.07,'#555d40','#424831');
  _amCrate(aS,7.8,3.6,5.8,4.6,0,3.6,-.06,'#7d7559','#686148');
  _amCrate(aS,8.6,3.4,5.8,-.2,4.2,-.2,.05,'#6b694e','#56553e','#c4aa50');
  // Black nylon ratchet straps securing the airdrop pallet
  for(const sx of [-4.4,4.2]){
    aS.box(.55,4.45,14.8,sx,2.25,.2,'#1f2220');
  }
  aS.box(17.8,.42,.55,0,4.3,-3.1,'#1f2220');
  aS.box(17.8,.42,.55,0,4.3,3.7,'#1f2220');
  // Collapsed off-white pleated parachute canopy draped off the side onto the ground
  aS.sph(1,11.8,1.15,1.8,'#d7d1c2',4.6,1.3,6.2);
  aS.sph(1,13.6,.72,4.4,'#c6bfb0',3.6,.9,4.2);
  aS.sph(1,12.4,.85,-2.2,'#cfc9b8',3.2,1.0,3.8);
  for(const dz of [-3.2,-1.0,1.2,3.4])aS.cyl(.09,.09,5.6,4,8.6,2.1,dz,'#c8c1b0',0,.15,1.12);

  const kits={
    salvage:{b:sB.geo(),s:sS.geo(),y:1.2,sc:1.0},
    cache:{b:cB.geo(),s:cS.geo(),y:1.6,sc:1.0},
    air:{b:aB.geo(),s:aS.geo(),y:1.62,sc:.92}
  };
  for(const k in kits){gcKeep(kits[k].b);gcKeep(kits[k].s);}
  _AMC_GEO={kits,mStd,mStealth};return _AMC_GEO;}
function amCacheMake(){const A=amCacheGeo(),K=A.kits.cache,g=new THREE.Group();
  const base=new THREE.Mesh(K.b,A.mStd);base.castShadow=false;base.receiveShadow=true;
  const stack=new THREE.Mesh(K.s,A.mStd);stack.position.y=K.y;stack.castShadow=true;stack.receiveShadow=true;
  g.add(base,stack);g.userData.base=base;g.userData.stack=stack;g.userData.kind='cache';return g;}
function amCacheTick3D(){if(!G||G.headless||typeof SCN==='undefined'||!SCN)return;const L=G.amCaches;
  if(!L||!L.length){if(_AMC_MAP.size){for(const [,m] of _AMC_MAP){m.visible=false;if(_AMC_POOL.length<24)_AMC_POOL.push(m);else SCN.remove(m);}_AMC_MAP.clear();}return;}
  const A=amCacheGeo(),st=(G.upN|0)+1;
  for(let i=0;i<L.length;i++){const c=L[i];if(!c||c.dead||c.am<=0)continue;
    const hide=!ally(c.team,ME)&&c.stealth&&!(c.det&(1<<ME));
    let m=_AMC_MAP.get(c.id);
    if(hide){if(m)m.visible=false;continue;}
    if(!m){m=_AMC_POOL.pop()||amCacheMake();if(m.parent!==SCN)SCN.add(m);_AMC_MAP.set(c.id,m);}
    m.userData._st=st;m.visible=true;
    const kk=c.kind==='salvage'?'salvage':c.kind==='air'?'air':'cache',K=A.kits[kk];
    if(m.userData.kind!==kk){m.userData.kind=kk;m.userData.base.geometry=K.b;m.userData.stack.geometry=K.s;m.userData.stack.position.y=K.y;}
    m.scale.setScalar(K.sc);m.rotation.y=((c.id*2.39996)%6.28318);
    m.position.set(c.x,groundH(c.x,c.y),c.y);
    const f=Math.max(.22,Math.min(1,(c.am||0)/Math.max(1,c.amx||1)));
    m.userData.stack.scale.y=f;
    const mat=(c.stealth&&ally(c.team,ME))?A.mStealth:A.mStd;
    if(m.userData.base.material!==mat){m.userData.base.material=mat;m.userData.stack.material=mat;}}
  for(const [id,m] of _AMC_MAP)if(m.userData._st!==st){m.visible=false;_AMC_MAP.delete(id);if(_AMC_POOL.length<24)_AMC_POOL.push(m);else SCN.remove(m);}}
// Kill-cam (08-ui.js): the visual-only effects are also noted for the end-of-match replay, on the host (via fxPlay) and
// on clients (via applyEvents) alike. FXH_RAW keeps the plain handlers so the replay can play them without re-noting
// them. Effects that change game state (civd, oilDry, log, end, ...) are never noted or replayed.
const FXH_RAW={};
for(const k of ['muz','tr','salvo','pj','boom','icpt','toss','bmis','msplit','die','strike','smoke','heal','hack','plane','gone','dj','rico']){const f=FXH[k];if(!f)continue;FXH_RAW[k]=f;
  FXH[k]=function(...a){try{if(typeof kcFx==='function')kcFx(k,a);}catch(_){}return f.apply(FXH,a);};}
// Martyrdom banner (Shia factions): a crimson cloth on a wooden pole planted where a soldier fell. It rises out of the
// ground, waves, and sinks away when the sim's banner runs out (the sim re-sends 'flag' to renew it). All banners share
// one pole and one cloth geometry (the cloth's wave is moved once a frame for all of them): 3 small meshes each.
const FLAGS=[];let FLAGG=null,YH_TEX=null,GR_TEX=null;
function yaHusseinTex(){if(YH_TEX)return YH_TEX;const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,512,320);g.addColorStop(0,'#8d0b14');g.addColorStop(.5,'#bc141e');g.addColorStop(1,'#7d0911');x.fillStyle=g;x.fillRect(0,0,512,320);
  for(let i=0;i<7;i++){const gx=50+i*66;const sh=x.createLinearGradient(gx-22,0,gx+22,0);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(.5,i%2?'rgba(255,210,200,.06)':'rgba(0,0,0,.13)');sh.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=sh;x.fillRect(gx-22,0,44,320);}
  x.strokeStyle='#154f24';x.lineWidth=22;x.strokeRect(11,11,490,298);
  x.strokeStyle='#e5c143';x.lineWidth=3.5;x.strokeRect(24,24,464,272);
  x.save();x.direction='rtl';x.textAlign='center';x.textBaseline='middle';
  x.font='bold 124px "Amiri","Noto Naskh Arabic","Traditional Arabic","Geeza Pro","FreeSerif","DejaVu Sans",serif';
  x.shadowColor='rgba(20,4,4,.75)';x.shadowBlur=10;x.shadowOffsetY=4;
  x.lineJoin='round';x.strokeStyle='#7a4f06';x.lineWidth=7;x.strokeText('يا حسين',256,162);
  x.shadowColor='transparent';x.fillStyle='#ffe24a';x.fillText('يا حسين',256,162);x.restore();
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return YH_TEX=t;}
function greenBannerTex(){if(GR_TEX)return GR_TEX;const c=document.createElement('canvas');c.width=512;c.height=320;const x=c.getContext('2d');
  const g=x.createLinearGradient(0,0,512,320);g.addColorStop(0,'#006431');g.addColorStop(.5,'#008642');g.addColorStop(1,'#00592b');x.fillStyle=g;x.fillRect(0,0,512,320);
  for(let i=0;i<7;i++){const gx=50+i*66;const sh=x.createLinearGradient(gx-22,0,gx+22,0);sh.addColorStop(0,'rgba(0,0,0,0)');sh.addColorStop(.5,i%2?'rgba(210,255,225,.07)':'rgba(0,0,0,.13)');sh.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=sh;x.fillRect(gx-22,0,44,320);}
  x.strokeStyle='#004722';x.lineWidth=20;x.strokeRect(10,10,492,300);
  x.strokeStyle='#e6efe9';x.lineWidth=3.5;x.strokeRect(24,24,464,272);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return GR_TEX=t;}
function flagGeo(){if(FLAGG)return FLAGG;const pole=new THREE.CylinderGeometry(.45,.6,30,6).translate(0,15,0),tip=new THREE.SphereGeometry(1,6,4).translate(0,30.5,0);
  const cloth=new THREE.PlaneGeometry(13,8,8,2).translate(6.5,24.5,0),P=cloth.attributes.position,base=Float32Array.from(P.array);
  gcKeep(pole);gcKeep(tip);gcKeep(cloth);FLAGG={pole,tip,cloth,base,mPole:new THREE.MeshStandardMaterial({color:lin('#4a3a28'),roughness:.9}),mTip:new THREE.MeshStandardMaterial({color:lin('#b8953c'),roughness:.4,metalness:.6}),
    mCloth:new THREE.MeshStandardMaterial({color:0xffffff,map:yaHusseinTex(),roughness:.82,side:THREE.DoubleSide}),
    mGreen:new THREE.MeshStandardMaterial({color:0xffffff,map:greenBannerTex(),roughness:.82,side:THREE.DoubleSide}),
    mParty:new THREE.MeshStandardMaterial({color:lin('#981418'),roughness:.85,side:THREE.DoubleSide})};return FLAGG;}
function flagFX(x,y,team,dur){for(const f of FLAGS)if(f.team===team&&f.x===x&&f.y===y){f.left=Math.max(f.left,dur);return;}
  const F=flagGeo(),fac=G&&G.teams&&G.teams[team]&&G.teams[team].fac,cMat=fac==='KP'?F.mParty:(fac==='IR'||fac==='RS'||fac==='DW'||fac==='RV')?F.mCloth:F.mGreen;
  let g=_FLGPOOL.pop();
  if(g){g.children[2].material=cMat;g.visible=true;if(g.parent!==SCN)SCN.add(g);}
  else{g=new THREE.Group();const pm=new THREE.Mesh(F.pole,F.mPole),tm=new THREE.Mesh(F.tip,F.mTip),cm=new THREE.Mesh(F.cloth,cMat);pm.castShadow=cm.castShadow=true;g.add(pm,tm,cm);SCN.add(g);}
  g.position.set(x,groundH(x,y)-30,y);g.rotation.y=-(((x*7+y*13)%628)/100);FLAGS.push({g,x,y,team,left:dur,t:0,G0:G});if(FLAGS.length>24){const o=FLAGS.shift();o.g.visible=false;if(_FLGPOOL.length<24)_FLGPOOL.push(o.g);else SCN.remove(o.g);}}
let FLAGT=null;
function flagTick(rdt){if(!FLAGS.length){FLAGT=null;return;}let any=false;const gn=G?G.t:0,dt=FLAGT!=null?Math.max(0,Math.min(.25,gn-FLAGT)):0;FLAGT=gn;   // fade runs on game time: a paused battle holds the flags
  for(let i=FLAGS.length-1;i>=0;i--){const f=FLAGS[i];f.t+=dt;f.left-=dt;if(f.left<=-1.2||f.G0!==G){f.g.visible=false;if(f.G0===G&&_FLGPOOL.length<24)_FLGPOOL.push(f.g);else SCN.remove(f.g);FLAGS.splice(i,1);continue;}
    const up=Math.min(1,f.t/.5),dn=f.left<0?Math.min(1,-f.left/1.2):0,k=up*(1-dn);f.g.position.y=groundH(f.x,f.y)-30*(1-k*k*(3-2*k));f.g.visible=k>.02;any=true;}
  if(!any||!FLAGG)return;const P=FLAGG.cloth.attributes.position,A=P.array,B=FLAGG.base,t=performance.now()/1000;
  for(let i=0;i<A.length;i+=3){const u=B[i]/13;A[i+2]=Math.sin(B[i]*.55-t*5.2)*1.6*u;A[i+1]=B[i+1]-u*u*1.2;}P.needsUpdate=true;FLAGG.cloth.computeVertexNormals();}
// An effect must never throw into the simulation (that stopped the whole battle): the battle can run before the 3D
// world exists (behind the loading screen, or in headless tests), so a failing effect is skipped and the battle goes on.
let FXERR=0;
// Plays one battle effect on this screen. FXE (03-sim.js) calls it after queuing the effect for the clients.
function fxPlay(type,args){if(FXH[type]&&!G.headless)try{FXH[type](...args);}catch(e){if(FXERR++<5)console.warn('effect '+type+' skipped: '+(e&&e.message));}}
// Burnt-out wrecks keep their shape and panel detail: patchy soot, rust-brown scorched paint and grey ash with the
// original surface showing faintly through, glowing embers that die down over ~20 seconds, and a slight list.
const WRECK_HEAT={value:1};let WRECKM=null;const WRECKQ=[],BURNT=new Map();
// Object3D.clone() deep-copies every userData through JSON; a unit's userData holds its 3D parts, so cloning one for its
// wreck serialised the whole model (geometry, even textures as images) - seconds of frozen game per destroyed vehicle in a
// big battle. Wrecks never need the copied userData: clone with it set aside.
function cloneLite(o){const keep=[];o.traverse(c=>{keep.push([c,c.userData]);c.userData={};});try{return o.clone(true);}finally{for(const [c,u] of keep)c.userData=u;}}
// Lingering battle smoke (Abdullah 2026-11-03 "epic maps"): where wrecks and ruins pile up, a tall dark column keeps rising for
// a minute or two, so a big fight can be seen from far away. Looks only (no sim), max 3 columns on Low, 7 otherwise; wrecks
// within ~180 of a column feed it instead of starting another.
const SMKCOL=[];function smkAdd(x,y,w){try{if(typeof G==='undefined'||!G||!G.t)return;for(const c of SMKCOL)if(Math.hypot(c.x-x,c.y-y)<180){c.t=Math.max(c.t-1.5,c.L*.45);c.n+=w;return;}
  if(SMKCOL.length>=(fxPH()?3:7))SMKCOL.shift();SMKCOL.push({x,y,t:0,L:10+Math.random()*4,n:w,b:G.t});}catch(e){}}
function smkTick(dt){const lv=(typeof fxLv==='function'&&fxLv())||0,dm=lv===0?1:lv===1?.75:lv===2?.48:lv===3?.25:.12;
  const wx=typeof bfWindX==='function'?bfWindX():9,wy=typeof bfWindY==='function'?bfWindY():1.5;
  for(let i=SMKCOL.length-1;i>=0;i--){const c=SMKCOL[i];c.t+=dt;if(c.t>c.L||G.t<c.b){SMKCOL.splice(i,1);continue;}
  if(!inView(c.x,c.y,.9))continue;const fade=Math.max(0,Math.min(1,(c.L-c.t)/2.5)),PH=fxPH(),k=Math.min(2.2,.8+c.n*.12);
  if(Math.random()<dt*(PH?3:6)*k*fade*dm){part({x:c.x+rnd(-8,8),y:c.y+rnd(-8,8),h:groundH(c.x,c.y)+10,vx:wx*1.05+rnd(-2,2),vy:wy*1.05+rnd(-2,2),rise:rnd(55,80),c:C_DARK,c2:C_SOOT,ck:.72,s:PH?rnd(9,13):rnd(12,18),g:rnd(15,22),d:PH?rnd(.95,1.45):rnd(1.1,1.75),a:.80*fade,fxk:1});}}}
function wreckTick(){const q=WRECKQ.shift();if(q)try{wreck(q[0],q[1],q[2]);}catch(e){}}
function burntMat(src,h=1){const m=new THREE.MeshStandardMaterial({color:0xffffff,map:src&&src.map||null,roughness:1,metalness:0,envMapIntensity:.2,vertexColors:!!(src&&src.vertexColors)});
  if(src&&src.color)m.userData.base=src.color.clone();m.color.copy(m.userData.base||new THREE.Color(.3,.3,.3));const heat={value:h};m.userData.heat=heat;
  m.onBeforeCompile=sh=>{sh.uniforms.uHeat=heat;sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBW;').replace('#include <project_vertex>','#include <project_vertex>\nvBW=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uHeat;varying vec3 vBW;\n'+WX_COMMON.replace('varying vec3 vWP;','')).replace('#include <color_fragment>',`#include <color_fragment>
      {vec3 b=diffuseColor.rgb;float l=dot(b,vec3(.3,.59,.11));float n=wn(vBW*.32)*.6+wn(vBW*1.25)*.4,n2=wn(vBW*2.6+3.1);
       vec3 soot=vec3(.14,.13,.12),rust=vec3(.23,.16,.11)*(.7+.5*l),ash=vec3(.28,.26,.23);
       vec3 c=mix(soot,rust,smoothstep(.4,.68,n));c=mix(c,ash*(.65+l*.4),smoothstep(.66,.88,n2)*.6);diffuseColor.rgb=c;}`)
     .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      {float e=smoothstep(.70,.82,wn(vBW*.55+7.)*.7+wn(vBW*2.1)*.3);totalEmissiveRadiance+=vec3(1.2,.38,.08)*e*uHeat*uHeat;}`);};
  m.customProgramCacheKey=()=>'burnt1';return m;}
function burntMatFor(src,q=3){const key=(src?src.uuid:'none')+'|'+q;let m=BURNT.get(key);if(!m){m=burntMat(src,q/3);BURNT.set(key,m);}return m;}
function wreck(o,x,y){mats();let w;const matsList=[];const bm=src=>burntMatFor(src,3);
  if(o.userData.model){w=cloneLite(o);w.visible=true;w.traverse(c=>{c.matrixWorldAutoUpdate=true;if(c.layers.mask!==1)c.layers.set(0);if(c.isMesh){c.castShadow=false;c.receiveShadow=true;matsList.push([c,c.material]);c.material=Array.isArray(c.material)?c.material.map(bm):bm(c.material);}if(c.isSkinnedMesh)c.visible=false;});}
  else{w=new THREE.Group();o.traverse(c=>{if(c.isMesh&&c.material===MAT.std){const m=new THREE.Mesh(c.geometry,bm(c.material));m.position.copy(c.position);m.rotation.copy(c.rotation);m.castShadow=false;m.receiveShadow=true;matsList.push([m,c.material]);w.add(m);}});w.position.copy(o.position);w.rotation.y=o.rotation.y;}
  w.scale.set(w.scale.x*.86,w.scale.y*.48,w.scale.z*.86);w.position.y-=2.0;w.rotation.z=(Math.random()<.5?-1:1)*rnd(.16,.26);w.rotation.x=rnd(-.15,.15);
  const P=o.userData.parts;if(P&&P.turret){const t=w.children[1];if(t)t.rotation.set(rnd(-.2,.2),rnd(-1,1),rnd(-.2,.2));}
  scorch(x,y,16);SCN.add(w);WRECKS.push({o:w,x,y,t:0,q:3,mats:matsList});
  const cap=fxPH()?8:16;let vc=0;for(let i=0;i<WRECKS.length;i++)if(!WRECKS[i].rub)vc++;
  while(vc>cap){const idx=WRECKS.findIndex(q=>!q.rub);if(idx<0)break;const old=WRECKS.splice(idx,1)[0];SCN.remove(old.o);vc--;}
  smkAdd(x,y,1);}
const SINKS=[];
// Rubble heaps: three are built once (while the battle loads) for a 40-wide building and reused, scaled and turned, for every
// destroyed building. Each used to be modelled new at the moment of the hit (60 pieces merged, ~275 KB sent to the
// graphics card in the impact frame - several at once when a strike levels a base).
let RUBG=null,RUBI=0;function rubGeo(i){RUBG=RUBG||[];if(RUBG[i])return RUBG[i];mats();const size=40,B=Bld(),h=size*.5;const gr=['#7d7a72','#8e8b82','#6c6962','#5a5751','#9a968c'];
  B.rock(size*.98,1.8,size*.98,0,.3,0,'#46433e',0,rnd(0,6),0);
  B.box(size*.62,.8,size*.62,0,.75,0,'#1e1d1a',0,rnd(-.2,.2),0);
  for(let i2=0;i2<46;i2++){const s2=rnd(2.5,10),r=Math.sqrt(Math.random())*h*1.05,a=rnd(0,6.28);B.rock(s2*1.3,s2*rnd(.5,.9),s2*rnd(.8,1.5),Math.cos(a)*r,s2*.1+rnd(0,3)*(1-r/h),Math.sin(a)*r,Math.random()<.24?'#262420':gr[i2%5],rnd(-.5,.5),rnd(0,6),rnd(-.5,.5));}
  for(let k=0;k<4;k++){const a=(k*1.57)+rnd(-.25,.25),r=h*rnd(.55,.88),ht=rnd(8,21),wd=rnd(11,22);B.box(wd,ht,2.6,Math.cos(a)*r,ht/2-.4,Math.sin(a)*r,k%2?'#7c7970':'#57544d',rnd(-.14,.14),a+1.57,rnd(-.12,.12));
    B.box(wd*.7,2.4,2.8,Math.cos(a)*r,ht*.92,Math.sin(a)*r,'#2a2824',rnd(-.2,.2),a+1.57,rnd(-.1,.1));}
  for(let k=0;k<11;k++){const a=rnd(0,6.28),r=rnd(0,h*.85);B.cyl(.26,.22,rnd(7,16),4,Math.cos(a)*r,rnd(3.5,8.5),Math.sin(a)*r,k%3?'#3a2a20':'#594a3c',rnd(-1,1),0,rnd(-1,1));}
  return RUBG[i]=gcKeep(B.geo());}
function rubble(x,y,size,o,keep){if(size>=28)smkAdd(x,y,2);mats();let rc=0;for(let i=0;i<WRECKS.length;i++)if(WRECKS[i].rub)rc++;
  while(rc>=(fxPH()?24:48)){const idx=WRECKS.findIndex(q=>q.rub);if(idx<0)break;const old=WRECKS.splice(idx,1)[0];old.o.visible=false;if(_RUBPOOL.length<32)_RUBPOOL.push(old.o);else SCN.remove(old.o);rc--;}
  let w=_RUBPOOL.pop(),m;const rg=rubGeo(RUBI++%3);
  if(w){m=w.children[0];m.geometry=rg;w.visible=true;if(w.parent!==SCN)SCN.add(w);}
  else{w=new THREE.Group();m=mesh(rg);w.add(m);SCN.add(w);}
  m.scale.setScalar(Math.max(.35,size/40));m.rotation.y=Math.random()*6.28;scorchQ(x,y,size*.7);
  w.position.set(x,groundH(x,y),y);WRECKS.push({o:w,x,y,t:keep?-1:0,big:true,keep:keep?1:0,rub:1});smkAdd(x,y,2);}
const _TRC_AT_H=[3.2,1.65,.45],_TRC_AT_T=[1.1,.35,.08],_TRC_SH_H=[3.0,1.9,.75],_TRC_SH_T=[1.0,.42,.1],_TRC_FB_H=[2.2,1.6,.85],_TRC_FB_T=[.7,.45,.15];
let _pmN=0,_pfN=0;
function icptTick(dt){if(icptG!==G){icptG=G;ICPTS.length=0;}if(!ICPTS.length)return;
  for(let i=ICPTS.length-1;i>=0;i--){const ic=ICPTS[i];ic.t+=dt;const u=Math.min(1,ic.t/ic.dur),q=Math.pow(u,.88),omt=1-q,omt2=omt*omt,q2=q*q,b0=omt2*omt,b1=3*omt2*q,b2=3*omt*q2,b3=q2*q;
    const cx=b0*ic.p0x+b1*ic.p1x+b2*ic.p2x+b3*ic.p3x,cy=b0*ic.p0y+b1*ic.p1y+b2*ic.p2y+b3*ic.p3y,cz=b0*ic.p0z+b1*ic.p1z+b2*ic.p2z+b3*ic.p3z;
    const segLen=Math.hypot(cx-ic.px,cy-ic.py,cz-ic.pz);
    if(segLen>1e-3){
      addTracer(ic.px,ic.py,ic.pz,cx,cy,cz,.22,3.2,3.35,3.65,1.3,Math.max(30,segLen*1.5));
      if(PROJ_MSL&&_pmN<512){_VP_D.set(cx-ic.px,cy-ic.py,cz-ic.pz).normalize();_VP_Q.setFromUnitVectors(_VP_U,_VP_D);const sc=.36;_VP_P.set(cx,cy,cz);_VP_S.set(sc,sc,sc);_VP_M.compose(_VP_P,_VP_Q,_VP_S);PROJ_MSL.setMatrixAt(_pmN++,_VP_M);
        if(PROJ_FLM&&_pfN<512){_VP_P.addScaledVector(_VP_D,-17*sc);_VP_S.set(sc*2.2,rnd(8,12)*sc,sc*2.2);_VP_M.compose(_VP_P,_VP_Q,_VP_S);PROJ_FLM.setMatrixAt(_pfN++,_VP_M);}}
      part({x:cx,y:cz,h:cy,add:true,c:[3.6,3.2,2.3],s:5.5,d:.06});
      ic.acc+=segLen;let nP=0;
      while(ic.acc>=9&&nP<12){ic.acc-=9;nP++;const f=1-ic.acc/segLen,px=ic.px+(cx-ic.px)*f,py=ic.py+(cy-ic.py)*f,pz=ic.pz+(cz-ic.pz)*f;
        part({x:px+rnd(-.8,.8),y:pz+rnd(-.8,.8),h:py+rnd(-.8,.8),vx:rnd(-3,3),vy:rnd(-3,3),vh:rnd(-1,2),rise:.8,c:[.98,.98,1.0],c2:[.78,.80,.84],ck:.65,s:rnd(3.8,5.8),g:rnd(2.2,3.6),d:rnd(2.2,3.5),a:.60,fxk:1});}
    }
    ic.px=cx;ic.py=cy;ic.pz=cz;
    if(u>=1){const ah=ic.g1+ic.ih;
      part({x:ic.tx,y:ic.ty,h:ah,add:true,c:[4.2,3.9,3.2],s:44,d:.11,a:.95});
      part({x:ic.tx,y:ic.ty,h:ah,add:true,c:[3.4,1.9,.65],s:28,d:.24,a:.9});
      mlight(ic.tx,ic.ty,ah,3.2,320);
      for(let k=0;k<10;k++)part({x:ic.tx+rnd(-4,4),y:ic.ty+rnd(-4,4),h:ah+rnd(-4,4),vx:rnd(-24,24),vy:rnd(-24,24),vh:rnd(-24,24),f:.12,rise:rnd(2,6),c:C_DARK,c2:[.36,.35,.34],ck:.55,s:rnd(9,16),g:7,d:rnd(1.8,3.0),a:.82,fxk:1});
      for(let k=0;k<8;k++)part({x:ic.tx+rnd(-5,5),y:ic.ty+rnd(-5,5),h:ah+rnd(-5,5),vx:rnd(-32,32),vy:rnd(-32,32),vh:rnd(-28,28),f:.15,rise:rnd(3,8),c:[.96,.96,.98],c2:[.65,.67,.7],ck:.5,s:rnd(8,14),g:10,d:rnd(1.2,2.0),a:.58,fxk:1});
      for(let k=0;k<24;k++){const a=rnd(0,6.28),sp=rnd(70,220);part({x:ic.tx,y:ic.ty,h:ah,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vh:rnd(-90,140),f:.65,grav:1,add:true,c:k&1?[3.5,2.8,1.4]:C_FIRE2,s:rnd(1.5,2.8),d:rnd(.6,1.4),a:.95});}
      for(let k=0;k<6;k++){const a=rnd(0,6.28),sp=rnd(30,110);part({x:ic.tx,y:ic.ty,h:ah,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vh:rnd(-40,80),f:.8,grav:1,c:C_DARK,s:rnd(2.2,3.6),d:rnd(1.0,1.8),a:.85});}
      if(typeof sfxIcpt==='function')sfxIcpt(ic.tx,ic.ty,1);
      boomFX(ic.tx,ic.ty,24,false,ic.ih,true);
      if(ic.mid&&typeof mslCancel==='function')mslCancel(ic.mid);
      if(ic.mid&&typeof mslCancelMarker==='function')mslCancelMarker(ic.mtx,ic.mty);
      ICPTS[i]=ICPTS[ICPTS.length-1];ICPTS.pop();}}}
function fxUpdate(dt){
  let nN=0,nA=0,_fLast=-1,_fPow=1;
  for(let idx=PARTS.length-1;idx>=0;idx--){const p=PARTS[idx];p.t+=dt;
    if(p.t>=p.d){PARTS[idx]=PARTS[PARTS.length-1];PARTS.pop();if(_PPOOL.length<PMAX)_PPOOL.push(p);continue;}
    if(p.f!==_fLast){_fLast=p.f;_fPow=Math.pow(p.f,dt);}const fr=_fPow;p.vx*=fr;p.vy*=fr;p.vh*=fr;if(p.grav)p.vh-=420*dt;p.x+=(p.vx+(p.add?0:6))*dt;p.y+=p.vy*dt;p.h+=(p.vh+p.rise)*dt;p.s=Math.max(.4,p.s+p.g*dt);
    if(p.bounce){const gh=groundH(p.x,p.y);if(p.h<gh){p.h=gh;p.vh*=-.3;p.vx*=.4;p.vy*=.4;}}
    const P=p.add?PA_:PN_,i=p.add?nA++:nN++;if(i>=PMAX)continue;
    const k=p.t/p.d,o=i*3;P.pos[o]=p.x;P.pos[o+1]=p.h;P.pos[o+2]=p.y;
    if(p.c2){const m=Math.min(1,k/(p.ck||.3)),c=p.c,c2=p.c2;P.col[o]=c[0]+(c2[0]-c[0])*m;P.col[o+1]=c[1]+(c2[1]-c[1])*m;P.col[o+2]=c[2]+(c2[2]-c[2])*m;}
    else{const c=p.c;P.col[o]=c[0];P.col[o+1]=c[1];P.col[o+2]=c[2];}
    P.sz[i]=p.s*2;P.al[i]=p.add?p.a*(1-k)*(1-k):p.a*(1-k)*Math.min(1,k*5+.3);P.sd[i]=p.sd;}
  const psc=VH*dpr/(2*Math.tan(CAM.fov*Math.PI/360));
  for(let li=0;li<2;li++){const P=li?PA_:PN_,n=li?nA:nN,m=Math.min(n,PMAX);P.g.setDrawRange(0,m);if(m||P.lastN){const g=P.g.attributes;fxUpd(g.position,Math.max(m,1)*3);fxUpd(g.pcol,Math.max(m,1)*3);fxUpd(g.size,Math.max(m,1));fxUpd(g.alpha,Math.max(m,1));fxUpd(g.seed,Math.max(m,1));}P.lastN=m;P.m.uniforms.scale.value=psc;}
  const tp=TRC.geometry.attributes.position.array,tc=TRC.geometry.attributes.color.array;let n=0;const NB=(G&&G.todM)?(todLvl()||0):0,NG=1+NB*.7;
  const cx=CAM?CAM.position.x:0,cy=CAM?CAM.position.y:500,cz=CAM?CAM.position.z:0;
  for(let i=TRACERS.length-1;i>=0;i--){const t=TRACERS[i];t.t+=dt;
    if(t.t>=t.d){TRACERS[i]=TRACERS[TRACERS.length-1];TRACERS.pop();if(_TRPOOL.length<TR_MAX)_TRPOOL.push(t);continue;}
    if(n<TR_MAX){const dx=t.bx-t.ax,dy=t.by-t.ay,dz=t.bz-t.az,k=Math.min(1,t.t/t.d*1.15),L=Math.hypot(dx,dy,dz)||1,seg=Math.min(.48,((t.len||28)*(1+NB*.35))/L),u0=Math.max(0,k-seg),fd=Math.min(1,(1-t.t/t.d)*5),hr=t.cr*NG*fd,hg=t.cg*NG*fd,hb=t.cb*NG*fd;
      n=emitTrQuad(tp,tc,n,t.ax+dx*u0,t.ay+dy*u0,t.az+dz*u0,t.ax+dx*k,t.ay+dy*k,t.az+dz*k,t.w||.75,hr*1.12+.26*fd,hg*1.08+.18*fd,hb*1.04+.10*fd,hr*.20,hg*.12,hb*.05,cx,cy,cz);}}
  _pmN=0;_pfN=0;let psN=0;
  for(let i=VPROJ.length-1;i>=0;i--){const p=VPROJ[i];p.p+=p.spd*dt;const k=Math.min(1,p.p/p.len);p.x=p.sx+(p.tx-p.sx)*k;p.y=p.sy+(p.ty-p.sy)*k;
    const shPeak=p.wpn==='shell'?Math.max(95,p.len*.28):p.wpn==='bomb'?Math.max(18,p.len*.08):(p.rocket||p.wpn==='at')?Math.min(26,p.len*.06):0;
    const arc=shPeak?Math.sin(k*Math.PI)*shPeak:0;p.h=p.sh+(p.th-p.sh)*k+arc;
    if(p.p<0){p.x=p.sx;p.y=p.sy;p.h=p.sh;continue;}
    if(k>=1){if(p.vis)boomFX(p.tx,p.ty,p.wpn==='shell'?13:9,false);else if((p.wpn==='cannon'||p.wpn==='at'||p.wpn==='missile'||p.wpn==='shell')&&armorTarget(p.tx,p.ty))armorPenetrate(p.sx,p.sy,p.tx,p.ty);VPROJ[i]=VPROJ[VPROJ.length-1];VPROJ.pop();if(_VPPOOL.length<512)_VPPOOL.push(p);continue;}
    if(n<TR_MAX&&p.p>0){let sl=0,sw=.75,cH=null,cT=null;
      if(p.wpn==='cannon'){sl=TR_CAL.mbt.len;sw=TR_CAL.mbt.w;cH=TR_CAL.mbt.c;cT=TR_CAL.mbt.c0;}
      else if(p.rocket){sl=TR_CAL.mlrs.len;sw=TR_CAL.mlrs.w;cH=TR_CAL.mlrs.c;cT=TR_CAL.mlrs.c0;}
      else if(p.wpn==='at'||p.wpn==='missile'){sl=46;sw=1.1;cH=_TRC_AT_H;cT=_TRC_AT_T;}
      else if(p.wpn==='shell'){sl=58;sw=1.35;cH=_TRC_SH_H;cT=_TRC_SH_T;}
      else if(p.wpn!=='torp'&&p.wpn!=='bomb'){sl=28;sw=.72;cH=_TRC_FB_H;cT=_TRC_FB_T;}
      if(sl>0){const k0=Math.max(0,(p.p-sl)/p.len);if(k>k0){const px0=p.sx+(p.tx-p.sx)*k0,py0=p.sy+(p.ty-p.sy)*k0,ph0=p.sh+(p.th-p.sh)*k0+(shPeak?Math.sin(k0*Math.PI)*shPeak:0);
        n=emitTrQuad(tp,tc,n,px0,ph0,py0,p.x,p.h,p.y,sw,cH[0]*NG,cH[1]*NG,cH[2]*NG,cT[0]*NG,cT[1]*NG,cT[2]*NG,cx,cy,cz);}}}
    if(p.vis||inView(p.x,p.y,.25)){
      const kPrv=Math.max(0,k-.02),dh=(p.th-p.sh)*(k-kPrv)+shPeak*(Math.sin(k*Math.PI)-Math.sin(kPrv*Math.PI));
      _VP_D.set((p.tx-p.sx)*(k-kPrv),dh,(p.ty-p.sy)*(k-kPrv));if(_VP_D.lengthSq()>1e-6)_VP_D.normalize();else _VP_D.set(0,1,0);
      _VP_Q.setFromUnitVectors(_VP_U,_VP_D);_VP_P.set(p.x,p.h,p.y);
      if(p.wpn==='shell'&&PROJ_SHL&&psN<256){_VP_S.set(1.25,1.25,1.25);_VP_M.compose(_VP_P,_VP_Q,_VP_S);PROJ_SHL.setMatrixAt(psN++,_VP_M);}
      else if((p.rocket||p.wpn==='at'||p.wpn==='missile'||p.wpn==='bomb')&&PROJ_MSL&&_pmN<512){const sc=p.wpn==='bomb'?.52:p.rocket?.34:.44;_VP_S.set(sc,sc,sc);_VP_M.compose(_VP_P,_VP_Q,_VP_S);PROJ_MSL.setMatrixAt(_pmN++,_VP_M);
        if(p.wpn!=='bomb'&&PROJ_FLM&&_pfN<512){_VP_P.addScaledVector(_VP_D,-17*sc);_VP_S.set(sc*2.2,rnd(8,13)*sc,sc*2.2);_VP_M.compose(_VP_P,_VP_Q,_VP_S);PROJ_FLM.setMatrixAt(_pfN++,_VP_M);}}}
    if(p.wpn==='cannon'){part({x:p.x,y:p.y,h:p.h,s:3.8,d:.045,add:true,c:C_FIRE2,prio:2});if(Math.random()<.4)part({x:p.x,y:p.y,h:p.h,vx:rnd(-2,2),vy:rnd(-2,2),c:[.78,.76,.73],s:rnd(1.3,2.0),g:1.8,d:rnd(.35,.55),a:.18,prio:1});}
    else if(p.rocket){part({x:p.x,y:p.y,h:p.h,s:4.2,d:.055,add:true,c:[3.6,2.1,.65],a:.9,prio:2});part({x:p.x+rnd(-1,1),y:p.y+rnd(-1,1),h:p.h,vx:rnd(-4,4),vy:rnd(-4,4),c:[.95,.95,.96],c2:[.76,.78,.80],ck:.65,s:rnd(2.8,4.8),g:5.5,d:rnd(.95,1.6),a:.44,prio:2});}
    else if(p.wpn==='at'||p.wpn==='missile'){if(Math.random()<.7)part({x:p.x,y:p.y,h:p.h,s:3.2,d:.045,add:true,c:[3.6,2.1,.65],a:.82,prio:2});part({x:p.x+rnd(-1,1),y:p.y+rnd(-1,1),h:p.h,vx:rnd(-3.5,3.5),vy:rnd(-3.5,3.5),c:[.95,.95,.96],c2:[.76,.78,.80],s:rnd(2.2,3.6),g:4.5,d:rnd(.85,1.45),a:.38,prio:2});}
    else if(p.wpn==='shell'){part({x:p.x,y:p.y,h:p.h,s:3.8,d:.045,add:true,c:[3.4,1.9,.6],prio:2});if(Math.random()<.45)part({x:p.x,y:p.y,h:p.h,vx:rnd(-2,2),vy:rnd(-2,2),c:[.78,.76,.72],s:rnd(1.4,2.2),g:2.2,d:rnd(.45,.7),a:.2,prio:1});}
    else if(p.wpn==='torp'){part({x:p.x,y:p.y,h:groundH(p.x,p.y)+1.5,s:2.6,d:.04,add:true,c:[.65,.9,1],prio:2});if(Math.random()<.6)part({x:p.x,y:p.y,h:groundH(p.x,p.y)+1.5,vx:rnd(-4,4),vy:rnd(-4,4),c:[.94,.98,1],s:rnd(2.2,3.6),d:rnd(.55,.95),a:.38,prio:1});}
    else if(p.wpn==='bomb'){part({x:p.x,y:p.y,h:p.h,s:3.4,d:.045,c:C_DARK,a:1,prio:2});}
    else{part({x:p.x,y:p.y,h:p.h,s:2.8,d:.04,add:true,c:C_FIRE2,prio:2});}}
  icptTick(dt);
  if(PROJ_MSL){PROJ_MSL.count=_pmN;if(_pmN)PROJ_MSL.instanceMatrix.needsUpdate=true;}
  if(PROJ_FLM){PROJ_FLM.count=_pfN;if(_pfN)PROJ_FLM.instanceMatrix.needsUpdate=true;}
  if(PROJ_SHL){PROJ_SHL.count=psN;if(psN)PROJ_SHL.instanceMatrix.needsUpdate=true;}
  if(CASINGS){for(let i=CAS_L.length-1;i>=0;i--){const c=CAS_L[i];c.t+=dt;if(c.t>=c.d){CAS_L[i]=CAS_L[CAS_L.length-1];CAS_L.pop();continue;}c.vh-=140*dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.h+=c.vh*dt;c.rx+=c.wx*dt;c.ry+=c.wy*dt;const g0=groundH(c.x,c.y)+.35;if(c.h<g0){c.h=g0;if(c.vh<-12){c.vh=-c.vh*.38;c.vx*=.55;c.vy*=.55;c.wx*=.4;c.wy*=.4;}else{c.vh=0;c.vx*=.7;c.vy*=.7;c.wx=c.wy=0;}}const sf=c.sc*(c.t>c.d*.75?(c.d-c.t)/(c.d*.25):1);_CAS_E.set(c.rx,c.ry,c.rz);_CAS_Q.setFromEuler(_CAS_E);_CAS_S.set(sf,sf,sf);_CAS_M.compose(_CAS_P.set(c.x,c.h,c.y),_CAS_Q,_CAS_S);CASINGS.setMatrixAt(i,_CAS_M);}
    CASINGS.count=CAS_L.length;if(CAS_L.length)CASINGS.instanceMatrix.needsUpdate=true;}
  TRC.geometry.setDrawRange(0,n*6);if(n||TRC.lastN){const g=TRC.geometry.attributes;fxUpd(g.position,Math.max(n,1)*12);fxUpd(g.color,Math.max(n,1)*12);}TRC.lastN=n;
  bmTick(dt);mushTick(dt);debrisTick(dt);
  const nowMs=performance.now();
  if(FXQ.length){let ran=0;for(let i=0;i<FXQ.length;){const q=FXQ[i];if(q.g!==G||(q.rp&&(typeof KC==='undefined'||!KC.on||KC.R!==q.rp))){FXQ.splice(i,1);continue;}if(q.t<=nowMs){FXQ.splice(i,1);try{q.fn();}catch(_){}if(++ran>=3||performance.now()-nowMs>5)break;}else i++;}}
  for(let i=MARKERS.length-1;i>=0;i--){const m=MARKERS[i];m.t-=dt;const fast=m.t<1.6,pu=.5+.5*Math.sin(nowMs/(fast?55:110));m.ring.material.opacity=.45+.4*pu;m.disc.material.opacity=.07+.1*pu;
    if(m.inner){const q=Math.max(0,Math.min(1,m.t/m.t0));m.inner.scale.setScalar(m.r*(.12+.88*q));m.inner.material.opacity=.35+.5*pu;}
    if(m.needArc&&m.t<=1.8&&!m.fall&&!(typeof BMIS!=='undefined'&&BMIS.some(b=>Math.hypot(b.tx-m.x,b.ty-m.y)<45))){m.needArc=0;if(typeof mslFallStart==='function')mslFallStart(m,'ball');}
    if(m.t<1.8&&!m.ws){m.ws=1;if(m.sup||m.r>=68){const hyp=!!(m.hyp||(typeof BMIS!=='undefined'&&BMIS.some(b=>b.hyp&&Math.hypot(b.tx-m.x,b.ty-m.y)<26)));if(typeof sfxInbound==='function')sfxInbound(m.x,m.y,Math.max(.8,m.t),hyp);else sfxWhistle(m.x,m.y,Math.max(.8,m.t));}}
    if(m.fall)mslFallTick(m,dt);
    if(m.t<=-.05){if(m.fall){if(typeof mslFree==='function')mslFree(m.fall.M);else SCN.remove(m.fall.M.g);}m.fall=null;for(const o of m.objs)o.visible=false;MARKERS[i]=MARKERS[MARKERS.length-1];MARKERS.pop();if(_MKPOOL.length<24)_MKPOOL.push(m);else for(const o of m.objs){SCN.remove(o);if(o.material!==MK_BARM)o.material.dispose();}}}
  for(let i=PLANES.length-1;i>=0;i--){const p=PLANES[i];p.t+=dt;const d=p.v*p.t,pr=p.t/5.8,x=p.sx+Math.cos(p.a)*d,y=p.sy+Math.sin(p.a)*d;
    const alt=145+Math.pow(Math.max(0,Math.abs(pr-.44)*2.1),1.45)*95,bank=Math.sin(pr*Math.PI*2)*.24,hh=groundH(Math.max(0,Math.min(MAPW,x)),Math.max(0,Math.min(MAPH,y)))+alt;
    p.o.position.set(x,hh,y);p.o.rotation.order='YZX';p.o.rotation.y=-p.a;p.o.rotation.x=bank;p.o.rotation.z=pr<.44?-.08:.16;
    if(inView(x,y,.5)&&Math.random()<dt*22){const cx=Math.cos(p.a),sx=Math.sin(p.a);part({x:x-cx*12,y:y-sx*12,h:hh+1,add:true,c:[2.8,1.5,.55],s:4.2,d:.09,a:.8});for(const sd of [-1,1])part({x:x-cx*4-sx*sd*14,y:y-sx*4+cx*sd*14,h:hh+sd*Math.sin(bank)*8,c:[.92,.94,.97],s:1.6,g:0,d:.45,a:.12,f:0});}
    if(!p.dropped&&p.t>=2.6){p.dropped=true;for(let q=0;q<6;q++)part({x:p.tx+rnd(-40,40),y:p.ty+rnd(-40,40),h:groundH(p.tx,p.ty)+135,vx:rnd(-8,8),vy:rnd(-8,8),vh:-24,f:.98,c:[.96,.96,.92],s:6.5,d:2.6,a:.9});}
    if(p.t>6){SCN.remove(p.o);PLANES[i]=PLANES[PLANES.length-1];PLANES.pop();}}
  const pCrowded=PARTS.length>pBudget()*.75;
  for(const w of WRECKS){w.t+=dt;const q=w.t>=5.5?0:w.t>=3.5?1:w.t>=1.5?2:3;if(w.mats&&q!==w.q){w.q=q;for(const [c,src] of w.mats){c.material=Array.isArray(src)?src.map(s=>burntMatFor(s,q)):burntMatFor(src,q);c.castShadow=false;}}const vis=inView(w.x,w.y,.25),bDur=w.big?9.5:5.5,sDur=bDur+3.5,burn=w.t<bDur,bf=burn?Math.min(1,(bDur-w.t)/2.2):0,sf=w.t<sDur?Math.min(1,(sDur-w.t)/2.2):0;
    if(vis&&sf>0&&!pCrowded&&Math.random()<dt*(w.big?8:5.5)*sf){const PH=fxPH();part({x:w.x+rnd(-5,5),y:w.y+rnd(-5,5),h:groundH(w.x,w.y)+9,vx:PH?rnd(5,9):rnd(6,12),rise:PH?rnd(40,58):rnd(36,52),c:C_DARK,c2:C_SOOT,ck:.75,s:PH?rnd(5,8):rnd(8,13),g:PH?7:rnd(9,13),d:PH?rnd(1.0,1.6):rnd(1.2,1.9),a:.86*sf,fxk:1,prio:0});}
    if(vis&&burn&&Math.random()<dt*(w.big?16:12)*bf*(pCrowded?.45:1)){const fx=w.x+rnd(-9,9),fy=w.y+rnd(-9,9);part({x:fx,y:fy,h:groundH(fx,fy)+rnd(5,10),vx:rnd(-3,3),vy:rnd(-3,3),rise:rnd(16,28),add:true,c:Math.random()<.55?[3.2,1.25,.28]:[3.4,2.0,.65],s:rnd(5.5,10.5)*(.55+.45*bf),g:-3,d:rnd(.38,.75),a:.95*bf,prio:0});}
    if(vis&&burn&&!pCrowded&&Math.random()<dt*2*bf)part({x:w.x+rnd(-6,6),y:w.y+rnd(-6,6),h:groundH(w.x,w.y)+6,vx:rnd(-30,30),vy:rnd(-30,30),vh:rnd(30,70),add:true,c:C_SPARK,s:1.2,f:.6,grav:1,d:rnd(.4,.8),prio:0});
    if(vis&&burn&&!pCrowded&&Math.random()<dt*3*bf){const gl=w.big?30:20;part({x:w.x+rnd(-3,3),y:w.y+rnd(-3,3),h:groundH(w.x,w.y)+1.5,add:true,c:[1.5,.55,.14],s:gl,d:.5,a:(G&&G.todM&&todLvl()===2?.5:.16)*bf+.02,prio:0});}
    if(burn&&!w.light&&LIGHTS.length){w.light=1;}
    if(w.t>(w.keep?900:w.big?200:65))w.o.position.y-=dt*(w.big||w.keep?1.5:2.2);if(w.t>(w.keep?910:w.big?210:72)){w.done=true;SCN.remove(w.o);}}
  for(let i=SINKS.length-1;i>=0;i--){const q=SINKS[i];q.t+=dt;const f=Math.min(1,q.t/1.8),e=f*f;q.o.position.y=q.y0-q.sz*.7*e;q.o.rotation.x=q.tx*e*6;q.o.rotation.z=q.tz*e*6;q.o.scale.y*=1-Math.min(.5,dt*.35);
    if(inView(q.x,q.y,.2)&&q.t<1.6&&Math.random()<dt*34)part({x:q.x+rnd(-q.sz*.5,q.sz*.5),y:q.y+rnd(-q.sz*.5,q.sz*.5),h:groundH(q.x,q.y)+rnd(2,q.sz*.4),vx:rnd(-14,14),vy:rnd(-14,14),vh:rnd(4,16),c:[.62,.58,.5],c2:[.5,.47,.42],ck:.4,s:rnd(8,15),g:14,d:rnd(1.1,1.9),a:.5});
    if(q.t>=1.8){SCN.remove(q.o);SINKS.splice(i,1);}}
  smkTick(dt);
  for(let i=WRECKS.length-1;i>=0;i--)if(WRECKS[i].done)WRECKS.splice(i,1);
  {let k=0;const now=nowMs/1000;for(const w of WRECKS){const bDur=w.big?9.5:5.5;if(k>=WLIGHTS.length)break;if(w.t>=bDur||!inView(w.x,w.y,.1))continue;const L=WLIGHTS[k++],fl=.75+.25*Math.sin(now*17+w.x)*Math.sin(now*11.3+w.y),fade=Math.min(1,w.t*2)*Math.min(1,(bDur-w.t)/2.2);L.position.set(w.x,groundH(w.x,w.y)+16,w.y);L.intensity=(w.big?3.2:2.2)*fl*fade*WXFX*LUX;}for(;k<WLIGHTS.length;k++)WLIGHTS[k].intensity=0;}
  for(const b of BODIES){b.t+=dt;for(const g of b.figs)deathStep(g,b.t,b.x,b.y);
    if(b.t>18)b.o.position.y-=dt*1.6;if(b.t>22){b.done=true;SCN.remove(b.o);}}
  for(let i=BODIES.length-1;i>=0;i--)if(BODIES[i].done)BODIES.splice(i,1);
  // RF15: at night, mortar illumination rounds go up over a fight you can see (view only, nothing in the simulation)
  if(G&&G.todM&&todLvl()===2){NFL.cd-=dt;if(NFL.cd<=0&&G.t-NFL.hot<4&&FLARES.length<3&&inView(NFL.x,NFL.y,1.5)){FXE_flare(NFL.x+rnd(-70,70),NFL.y+rnd(-70,70));NFL.cd=rnd(14,22);}}
  {for(let i=FLARES.length-1;i>=0;i--){const F=FLARES[i];F.t+=dt;if(F.t>=F.d)FLARES.splice(i,1);}
   if(FLARES.length>1)FLARES.sort((a,b)=>Math.hypot(a.x-CAM.position.x,a.y-CAM.position.z)-Math.hypot(b.x-CAM.position.x,b.y-CAM.position.z));
   for(let k=0;k<Math.max(FLL.length,0);k++){const L=FLL[k],F=FLL.length===1?(FLARES.length?FLARES[FLARES.length-1]:null):FLARES[k];if(!F){L.intensity=0;continue;}const fade=Math.min(1,F.t/1.2)*Math.min(1,(F.d-F.t)/5),fl=.9+.1*Math.sin(F.t*23)*Math.sin(F.t*9.1),hh=groundH(F.x,F.y)+Math.max(90,210-F.t*4);L.position.set(F.x,hh,F.y);L.intensity=26*fade*fl*LUX;L.distance=F.r*2.2;}
   for(const F of FLARES){if(!inView(F.x,F.y,.4))continue;F.acc+=dt;if(F.acc<.1)continue;F.acc=0;const fade=Math.min(1,F.t/1.2)*Math.min(1,(F.d-F.t)/5);part({x:F.x,y:F.y,h:groundH(F.x,F.y)+Math.max(90,210-F.t*4),vh:0,add:true,c:[1,.95,.8],s:46*fade+8,d:.2,a:.55*fade});}}
  {const mlOff=(typeof SET!=='undefined'&&SET&&SET.gfx==='low')||(typeof fxLv==='function'&&fxLv()>=3);
   for(const L of MLIGHTS){if(L.intensity>0){if(mlOff){L.intensity=0;continue;}L.intensity*=Math.exp(-dt*2.8/(L.userData.d||.065));if(L.intensity<.05*LUX)L.intensity=0;}}}
  for(const L of LIGHTS){if(L.intensity>0){L.userData.t+=dt;L.intensity*=Math.exp(-dt*2.6/(L.userData.d||.38));if(L.intensity<.05*LUX)L.intensity=0;}}
  for(const S of SHOCKS){if(S.t>=S.d){if(S.m.visible){S.m.visible=false;S.m.material.opacity=0;S.m.scale.setScalar(.001);}continue;}S.t+=dt;const k=Math.min(1,S.t/S.d),e=1-(1-k)*(1-k)*(1-k);S.m.scale.setScalar(S.r0+(S.r1-S.r0)*e);S.m.material.opacity=S.a0*(1-k)*(1-k);}
  for(let i=FIRES.length-1;i>=0;i--){const F=FIRES[i];F.t+=dt;if(F.t>=F.d){FIRES.splice(i,1);continue;}if(!inView(F.x,F.y,.3))continue;const life=1-F.t/F.d;F.acc+=dt*(F.big?16:9)*(.4+.6*life);
    while(F.acc>=1){F.acc-=1;const a=rnd(0,6.28),r=rnd(0,F.r);const fx=F.x+Math.cos(a)*r,fy=F.y+Math.sin(a)*r;
      // flames always; smoke only while the screen isn't already busy with particles (large smoke is the costliest pixel work)
      if(Math.random()<.75)part({x:fx,y:fy,h:F.g+rnd(3,7),vh:rnd(14,30),rise:rnd(4,10),add:true,c:Math.random()<.55?[3.2,1.25,.28]:[3.4,2.0,.65],s:rnd(6,10.5)*(.6+.4*life),g:3,d:rnd(.35,.72),a:.9*life,prio:F.big?2:1});
      else if(PARTS.length<pBudget()*(F.big?.75:.6))part({x:fx,y:fy,h:F.g+rnd(8,14),vx:rnd(-4,4),vy:rnd(-4,4),rise:rnd(14,F.big?34:24),c:C_DARK,c2:C_SOOT,ck:.72,s:rnd(8,13)*(F.big?1.35:1),g:F.big?9:5,d:rnd(.85,F.big?1.45:1.15),a:.82*life,fxk:1,prio:F.big?2:1});}}
  // smoke columns: thick at the base, spreading and leaning downwind as they climb (gated smoothly with fxLv)
  {const PH=fxPH(),B=pBudget(),lv=(typeof fxLv==='function'&&fxLv())||0,dm=lv===0?1:lv===1?.75:lv===2?.48:lv===3?.25:.12,wx=typeof bfWindX==='function'?bfWindX():9,wy=typeof bfWindY==='function'?bfWindY():1.5;
    for(let i=COLS.length-1;i>=0;i--){const C=COLS[i];C.t+=dt;if(C.t>=C.d||C.G0!==G){COLS.splice(i,1);continue;}if(!inView(C.x,C.y,.35)||PARTS.length>B*.8)continue;
    const life=1-C.t/C.d,cdm=C.big?Math.max(dm,.38):dm;C.acc+=dt*(C.big?9:5)*(PH?.5:1)*cdm*life*(PARTS.length>B*.55?.5:1);
    while(C.acc>=1){C.acc-=1;const fx=C.x+rnd(-6,6),fy=C.y+rnd(-6,6);part({x:fx,y:fy,h:C.g+rnd(8,15),vx:wx*1.05+rnd(-3,3),vy:wy*1.05+rnd(-3,3),vh:rnd(4,10),f:.4,rise:rnd(28,42)*(C.big?1.15:1),c:C_DARK,c2:C_SOOT,ck:.72,s:PH?rnd(7,11):rnd(12,18),g:PH?8:rnd(12,18),d:PH?rnd(.95,1.45):rnd(1.1,1.75),a:.84*life,fxk:1,prio:C.big?2:1});}}}
  cookoffTick(dt);
  flagTick(dt);
  amCacheTick3D();
  for(let i=PINGS.length-1;i>=0;i--){const p=PINGS[i];p.t+=dt;if(p.t>=p.d){if(p.m){p.m.visible=false;if(_PGPOOL.length<24)_PGPOOL.push(p.m);else SCN.remove(p.m);p.m=null;}PINGS[i]=PINGS[PINGS.length-1];PINGS.pop();}}
  _scarQFlush();_decFlush(SCORCH);_decFlush(CRATER);_decFlush(TRACKS);_decFlush(RUT_IM);
  washTick();wakeTick(dt);dustN=0;
  gpuGcHook();if(typeof boneTrickle==='function')boneTrickle(dt);gcT-=dt;if(gcT<=0&&(!(typeof POST!=='undefined'&&POST._aoRan)||gcT<-.5)){const _gq=GCQ.length+GC_PEND.length;gcT=_gq>32?.6:_gq?1.5:2.0;try{gpuGc(_gq>64?Math.min(48,Math.max(16,_gq>>2)):8);}catch(e){console.warn('gpu gc',e);}}
  if(G&&G.map&&G.map.theme==='snow'&&CAM&&typeof cam!=='undefined'){const n=Math.min(30,dt*Math.min(150,cam.dist*.16))|0;const R=Math.max(500,cam.dist*1.1);for(let i=0;i<n+(Math.random()<dt*20?1:0);i++){const x=cam.x+rnd(-R,R),y=cam.y+rnd(-R*.7,R*.7);part({x,y,h:groundH(Math.max(0,Math.min(MAPW,x)),Math.max(0,Math.min(MAPH,y)))+rnd(60,260),vx:rnd(8,22),vy:rnd(-4,6),vh:-rnd(26,40),f:1,c:[1.05,1.08,1.12],s:rnd(1.4,2.4),d:rnd(4,6.5),a:.85});}}
  ambAtmoTick(dt);
  try{weatherFX(dt);}catch(e){}
  shake*=Math.exp(-11*dt);flash=Math.max(0,flash-dt*3.0);}
function ambAtmoTick(dt){if(!G||!G.map||!CAM||typeof cam==='undefined'||PARTS.length>pBudget()*.45)return;
  if(!fxPH()&&Math.random()<dt*9){const R=Math.max(240,cam.dist*.75),x=Math.max(20,Math.min(MAPW-20,cam.x+rnd(-R,R))),y=Math.max(20,Math.min(MAPH-20,cam.y+rnd(-R*.65,R*.65))),gh=groundH(x,y),hot=FIRES.length>0||WRECKS.length>2;
    part({x,y,h:gh+rnd(8,65),vx:rnd(6,18),vy:rnd(-6,6),vh:hot?rnd(10,22):rnd(1,5),rise:hot?14:3,add:hot&&Math.random()<.55,c:hot?[2.8,1.4,.45]:[.9,.84,.72],s:hot?rnd(1.3,2.3):rnd(1.1,1.8),d:rnd(2.4,4.4),a:hot?.72:.24});}}
// Weather on screen: rain streaks, blowing sand, heavy snow and thick fog close in the view; the haze colour and
// distance ease in and out as the weather changes.
let RAIN=null,WXV={k:'clear',m:0};const LTN={a:0,f:0,cd:6,ws:null,wh:null,bs:0,bh:0};
const WX_FOG={rain:{c:new THREE.Color('#7d868c').convertSRGBToLinear(),n:500,f:3200},fog:{c:new THREE.Color('#b9bdbb').convertSRGBToLinear(),n:150,f:1500},sandstorm:{c:new THREE.Color('#b88a52').convertSRGBToLinear(),n:30,f:720},blizzard:{c:new THREE.Color('#dfe6ee').convertSRGBToLinear(),n:150,f:1700},snow:{c:new THREE.Color('#e3e9f0').convertSRGBToLinear(),n:220,f:2300}};
const WX_LTN_C=new THREE.Color('#d8e2ff').convertSRGBToLinear();
let _wxHud=null,_wxChip=null,_wxUiK='';
function initRain(){if(RAIN)return RAIN;const N=1400,g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(N*6),3).setUsage(THREE.DynamicDrawUsage));RAIN=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xaab4be,transparent:true,opacity:.35,depthWrite:false}));RAIN.frustumCulled=false;RAIN.visible=false;RAIN.userData.d=[];for(let i=0;i<N;i++)RAIN.userData.d.push([rnd(-1,1),rnd(-1,1),rnd(0,1),-1e9]);SCN.add(RAIN);return RAIN;}
function weatherFX(dt){if(!G||!G.map||!CAM)return;if(G.todM===3&&Math.round(todSeg(G.t).d*20)!==WXT)try{applyWeather(0);}catch(e){}const k=(G.wx&&G.wx.k)||'clear';if(WXV.base==null&&SCN.fog){WXV.base={c:SCN.fog.color.clone(),n:SCN.fog.near,f:SCN.fog.far,si:SUN?SUN.intensity:0,hi:HEMI?HEMI.intensity:0};}const B=WXV.base;if(!B)return;
  const kk=k==='storm'?'rain':k;/* a thunderstorm looks like heavy rain until PACK LOOKS paints lightning (G.wxv()) */if(WXV.k!==kk){WXV.m=Math.max(0,WXV.m-dt*.5);if(WXV.m<=0)WXV.k=kk;}else WXV.m=Math.min(1,WXV.m+dt*.35);const m=WXV.k==='clear'?0:WXV.m,K=WXV.k;WETG.value+=((WXV.k==='rain'?m:0)-WETG.value)*Math.min(1,dt*.25);/* the ground dries slowly after the rain */
  const T=WX_FOG[K];
  if(T){SCN.fog.color.copy(B.c).lerp(T.c,m*.85);SCN.fog.near=B.n+(T.n-B.n)*m;SCN.fog.far=B.f+(T.f-B.f)*m;}else{SCN.fog.color.lerp(B.c,Math.min(1,dt*2));SCN.fog.near+=(B.n-SCN.fog.near)*Math.min(1,dt*2);SCN.fog.far+=(B.f-SCN.fog.far)*Math.min(1,dt*2);}
  const R=Math.max(420,cam.dist*1.1);
  /* storm: the sky darkens (wet, dim ground) and lightning flashes light the whole field; rain also dims a little. View only, no allocations. */
  {const sm=k==='storm'?m:0,dm=(K==='rain'?m*.12:0)+sm*.3;if(SUN&&HEMI){/* the base light is whatever the day cycle / weather last set (applyWeather): adopt it whenever someone else changed it since we last wrote */if(LTN.ws==null||SUN.intensity!==LTN.ws)LTN.bs=SUN.intensity;if(LTN.wh==null||HEMI.intensity!==LTN.wh)LTN.bh=HEMI.intensity;if(sm>.4){LTN.cd-=dt;if(LTN.cd<=0){LTN.a=1;LTN.f=.5+Math.random()*.5;LTN.cd=4+Math.random()*9;}}
    if(LTN.a>0){LTN.a=Math.max(0,LTN.a-dt*(LTN.f>.75?5:3));if(LTN.f>.5&&LTN.a<.55&&LTN.a>.4)LTN.a=.9;LTN.f-=0;}
    const L=LTN.a>0?LTN.a*LTN.a:0;SUN.intensity=LTN.ws=LTN.bs*(1-dm)+LTN.bs*L*2.2;HEMI.intensity=LTN.wh=LTN.bh*(1-dm*.6)+LTN.bh*L*1.6;if(L>.02)SCN.fog.color.lerp(WX_LTN_C,Math.min(.7,L*.6));}}
  if(K==='sandstorm'&&m>.05){const n=(dt*90*m)|0;for(let i=0;i<n;i++){const x=cam.x+rnd(-R,R),y=cam.y+rnd(-R*.7,R*.7);part({x,y,h:groundH(Math.max(0,Math.min(MAPW,x)),Math.max(0,Math.min(MAPH,y)))+rnd(2,60),vx:rnd(90,160),vy:rnd(-15,15),vh:rnd(-4,8),f:.9,c:[.78,.6,.38],s:rnd(18,36),g:22,d:rnd(1.6,2.8),a:.3*m});}}
  if((K==='blizzard'||K==='snow')&&m>.05){const n=(dt*(K==='snow'?(SET.gfx==='low'?35:70):120)*m)|0;for(let i=0;i<n;i++){const x=cam.x+rnd(-R,R),y=cam.y+rnd(-R*.7,R*.7);part({x,y,h:groundH(Math.max(0,Math.min(MAPW,x)),Math.max(0,Math.min(MAPH,y)))+rnd(40,220),vx:rnd(50,90),vy:rnd(-10,14),vh:-rnd(30,50),f:1,c:[1.05,1.08,1.12],s:rnd(1.6,2.8),d:rnd(3,5),a:.9});}}
  if(K==='rain'){initRain();
    RAIN.visible=m>.02;RAIN.material.opacity=.35*m;const p=RAIN.geometry.attributes.position.array,D=RAIN.userData.d,H=320,RN=SET.gfx==='low'?600:D.length;RAIN.geometry.setDrawRange(0,RN*2);
    const udR=RAIN.userData,moved=udR.cx==null||Math.abs(cam.x-udR.cx)+Math.abs(cam.y-udR.cy)+Math.abs(R-(udR.R||0))>80;if(moved){udR.cx=cam.x;udR.cy=cam.y;udR.R=R;}const rPh=(udR.ph=(udR.ph||0)+1)&7;
    for(let i=0;i<RN;i++){const d=D[i];d[2]-=dt*1.6;const wr=d[2]<0;if(wr){d[2]+=1;d[0]=rnd(-1,1);d[1]=rnd(-1,1);}const x=cam.x+d[0]*R,y=cam.y+d[1]*R*.7;if(wr||d[3]<-1e8||(moved&&(i&7)===rPh))d[3]=groundH(Math.max(0,Math.min(MAPW,x)),Math.max(0,Math.min(MAPH,y)));const h=d[3]+d[2]*H,o=i*6;p[o]=x;p[o+1]=h;p[o+2]=y;p[o+3]=x+3;p[o+4]=h+14;p[o+5]=y;}
    fxUpd(RAIN.geometry.attributes.position,RN*6);}else if(RAIN)RAIN.visible=false;
  {const tl=G.todM?todLvl():0,dn=(tl===1&&G.todM===3&&todClockSec()>=800)?1:0,lv=G.live?todClockText():'',uiK=k+'|'+tl+'|'+dn+'|'+lv;
    if(!_wxHud||!_wxHud.isConnected)_wxHud=document.getElementById('hudWx');if(!_wxChip||!_wxChip.isConnected)_wxChip=document.getElementById('wxchip');
    if(uiK!==_wxUiK){_wxUiK=uiK;const W=WEATHER[k],tn=tl===2?'NIGHT':tl===1?(dn?'DAWN':'DUSK'):'',on=k!=='clear'||!!tn||!!lv;
      const tip=(lv?lv+' · ':'')+(tn?tn+(k!=='clear'?' · ':' · sight '+(tl===2?'-40%':'-20%')+', thermal optics see further'):'')+(k!=='clear'?`${W.name.toUpperCase()} · vision ${Math.round((W.vis-1)*100)}% · accuracy ${Math.round((W.acc-1)*100)}%${W.air===0?' · jets grounded':''}`:'');
      const short=[lv,tn?tn[0]+tn.slice(1).toLowerCase():'',k!=='clear'?W.name+(W.air===0?' · No air':''):''].filter(Boolean).join(' · ');
      const hw=_wxHud,el=_wxChip;
      if(hw){if(hw.hidden!==!on)hw.hidden=!on;if(on){if(hw.textContent!==short)hw.textContent=short;if(hw.title!==tip)hw.title=tip;}if(el&&!el.hidden)el.hidden=true;}
      else if(el){el.hidden=!on;if(on&&el.textContent!==tip)el.textContent=tip;}}}}
/* ---------- Helicopter rotor wash ----------
   A helicopter's downwash blasts whatever is under it: a ring of dust rolls outward on land (powder snow on snow maps),
   white spray and a flattened, swirling ring on water. Strongest when the helicopter hovers low and slow; a fast pass
   leaves a thinner trail. Purely visual: it reads the unit and where it is drawn and never touches the battle.
   It uses the shared particle pool plus 6 ground rings made once at start-up and reused, so a long battle allocates
   nothing new on the GPU. On phones / low quality it spawns fewer particles and backs off when the screen is busy. */
const WASH=[];let washFr=0;
function initWash(){WASH.length=0;const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');
  const g=x.createRadialGradient(64,64,0,64,64,63);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.35,'rgba(255,255,255,.12)');g.addColorStop(.62,'rgba(255,255,255,.6)');g.addColorStop(.8,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,n,n);
  x.globalCompositeOperation='destination-out';for(let i=0;i<46;i++){const a=Math.random()*6.283,w=.03+Math.random()*.07;x.fillStyle=`rgba(0,0,0,${.25+Math.random()*.5})`;x.beginPath();x.moveTo(64,64);x.arc(64,64,64,a,a+w);x.closePath();x.fill();}
  const tex=new THREE.CanvasTexture(c),geo=new THREE.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  for(let i=0;i<6;i++){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:tex,color:0xffffff,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}));m.visible=false;m.renderOrder=2;m.frustumCulled=false;SCN.add(m);WASH.push({m,fr:-9,id:-1});}}
const _DW_SNOW=[.94,.96,1],_DW_GRN=[.68,.63,.52];
function rotorWash(e,o,dt){if(!e||e.landed||!o||!G||!G.map||!WASH.length||!inView(e.x,e.y,.15)||e.kind==='jet'||e.kind==='uav'||e.kind==='tb2'||(typeof isFW==='function'&&isFW(e)))return;
  // what is underneath: a bridge deck counts as land (same deck height the units drive on), open water gets spray
  const M=G.map,ud=o.userData,gc=G.grid?G.grid[Math.floor(e.y/CELL)*GW+Math.floor(e.x/CELL)]:0,deck=gc===2,wet=!deck&&!!(M.isWater&&M.isWater(e.x,e.y)),gh=groundH(e.x,e.y),sh=deck?Math.max(gh,4):wet?Math.max(gh,WL):gh,snow=M.theme==='snow',ice=wet&&snow;
  const px=o.position.x,pz=o.position.z,sp=ud.wpx==null?0:Math.min(400,Math.hypot(px-ud.wpx,pz-ud.wpz)/Math.max(dt,1e-3));ud.wpx=px;ud.wpz=pz;ud.wsp=(ud.wsp||0)+(sp-(ud.wsp||0))*Math.min(1,dt*4);
  const agl=o.position.y-sh,low=Math.max(0,Math.min(1,(115-agl)/75));if(low<=0)return;
  const fast=Math.min(1,ud.wsp/Math.max(60,(e.s&&e.s.spd)||95)),k=low*(1-.55*fast),R0=Math.max(12,(e.r||14)*1.25);
  // ground ring: one pooled disc follows this helicopter (the same one each frame), spinning and breathing with the rotor
  let D=null;for(const w of WASH)if(w.id===e.id&&w.fr!==washFr){D=w;break;}if(!D)for(const w of WASH)if(w.fr<washFr-1){D=w;break;}
  if(D){D.id=e.id;D.fr=washFr;const m=D.m,col=wet&&!ice?[.92,.96,1]:snow?[.95,.97,1]:M.theme==='green'?[.78,.72,.58]:[.86,.75,.56];m.material.color.setRGB(col[0],col[1],col[2]);
    m.visible=true;m.material.opacity=(wet&&!ice?.22:.24)*k;m.position.set(px,sh+(wet?.6:1),pz);m.scale.setScalar(R0*(3+.18*Math.sin(G.t*6+e.id))*(1-.25*fast));m.rotation.y+=dt*(wet?2.4:3.2);}
  // periodic expanding outward dust puff ring directly under hovering/low helicopters over land (pooled particles, zero new meshes, gated on fxLv < 2)
  const lv=(typeof fxLv==='function'&&fxLv())||0,B=pBudget();
  if(!wet&&lv<2&&!fxPH()&&agl<105&&PARTS.length<B*.72){
    ud._dwT=(ud._dwT||0)-dt;
    if(ud._dwT<=0){const hl=e.kind==='heavylift';ud._dwT=(hl?.24:.32)+Math.random()*.10;if(fast>.4)ud._dwT*=1+.6*fast;
      const nR=hl?8:6,ph=rnd(0,6.283),dc=snow?_DW_SNOW:M.theme==='green'?_DW_GRN:C_DUST,rad=R0*(hl?.82:.68),v0=(hl?72:56)*(.55+.45*low);
      for(let i=0;i<nR;i++){const a=ph+i/nR*6.2832+rnd(-.16,.16),ca=Math.cos(a),sa=Math.sin(a),v=v0*rnd(.85,1.25);
        part({x:px+ca*rad,y:pz+sa*rad,h:sh+rnd(4,9),vx:ca*v,vy:sa*v,vh:rnd(3,8),f:.34,c:dc,s:rnd(5.5,8.5)*(hl?1.2:1),g:rnd(10,15),d:rnd(.65,1.05),a:(.14+.10*low)*(hl?1.18:1),prio:0});}}}
  // particles: spawn rate follows the quality budget and backs off when the screen is already full of smoke. They start
  // ~10 above the surface because soft particles fade out where they touch the ground and would vanish at ground level
  const busy=PARTS.length>B*.75?.3:PARTS.length>B*.5?.65:1;ud.wacc=(ud.wacc||0)+dt*15*k*busy*(B/1400);
  let n=0;while(ud.wacc>=1&&n<6){ud.wacc-=1;n++;const a=rnd(0,6.283),ca=Math.cos(a),sa=Math.sin(a),r=R0*rnd(.45,1),v=rnd(55,100)*(.55+.45*low),x=px+ca*r,y=pz+sa*r;
    if(wet&&!ice){part({x,y,h:sh+rnd(6,12),vx:ca*v,vy:sa*v,vh:rnd(3,9),f:.4,c:[.88,.92,.95],s:rnd(3.5,6),g:rnd(9,14),d:rnd(.55,.95),a:.13+.08*low});
      if(Math.random()<.6)part({x,y,h:sh+1,vx:ca*v*.7,vy:sa*v*.7,vh:rnd(25,55),f:.85,grav:1,c:[1,1,1],s:rnd(1.2,2),d:rnd(.35,.6),a:.85});}
    else{const c=snow?_DW_SNOW:M.theme==='green'?_DW_GRN:C_DUST;part({x,y,h:sh+rnd(9,17),vx:ca*v,vy:sa*v,vh:rnd(4,14),f:.38,c,s:rnd(6,9.5),g:rnd(9,15),d:rnd(.65,1.05),a:.16+.1*low});}}
  if(n>=6)ud.wacc=0;}
function washTick(){for(const w of WASH)if(w.fr!==washFr&&w.m.visible){w.m.visible=false;w.id=-1;}washFr++;}
/* ---------- Vehicle dust trails ----------
   Tanks, trucks and other ground vehicles moving at speed kick a low, rolling plume of dust off their tracks/wheels
   that drifts and fades out behind them. Desert ground throws the thickest, sand-coloured dust; green maps a thinner
   earthy haze; snow maps a faint white powder. Nothing on water, on bridge decks or while it rains (wet ground).
   A slow or stopped vehicle leaves none. Purely visual: it reads where the vehicle is drawn and never touches the
   battle or its random numbers. It uses the shared particle pool (like rotor wash) with a cap per frame, spawns fewer
   on phones / low quality and backs off when the screen is already full of smoke. */
const DUSTC_HARD=[[.66,.65,.62],[.58,.57,.55],[.74,.73,.7]];const DUSTC={desert:[[.86,.76,.6],[.8,.69,.53],[.9,.83,.7]],green:[[.6,.55,.45],[.53,.49,.41],[.66,.62,.54]],snow:[[.95,.97,1],[.9,.93,.97],[.97,.98,1]]};
let dustN=0;
function dustTrail(e,o,dt){if(!o||!o.visible||!(dt>0)||!e.s||!G||!G.map)return;const ud=o.userData,px=o.position.x,pz=o.position.z;
  const raw=ud.tdx==null?0:Math.min(300,Math.hypot(px-ud.tdx,pz-ud.tdz)/dt);ud.tdx=px;ud.tdz=pz;ud.tsp=(ud.tsp||0)+(raw-(ud.tsp||0))*Math.min(1,dt*3);
  const top=Math.max(35,e.s.spd||60),k=Math.max(0,Math.min(1,(ud.tsp/top-.3)/.45));if(k<=0||!inView(px,pz,.2)){ud.tacc=0;return;}
  // what is underfoot: water and bridge decks throw no dust; rain wets the ground (snow maps keep their powder)
  const M=G.map,th=M.theme==='snow'?'snow':M.theme==='green'?'green':'desert',gc=G.grid?G.grid[Math.floor(pz/CELL)*GW+Math.floor(px/CELL)]:0;
  if(gc===2||(M.isWater&&M.isWater(px,pz))||(G.wx&&G.wx.k==='rain'&&th!=='snow')){ud.tacc=0;return;}
  const B=pBudget(),n0=PARTS.length;if(n0>B*.7)return;const busy=n0>B*.45?.5:1,amp=(th==='desert'?1:th==='green'?.6:.45)*(G.wx&&G.wx.k==='sandstorm'?1.7:1);
  const r=e.r||12,sc=Math.min(1.5,Math.max(.8,r/12));ud.tacc=(ud.tacc||0)+dt*8.5*k*amp*busy*Math.min(1.2,B/1400)*sc;
  const a=ud.yaw??e.va??0,ca=Math.cos(a),sa=Math.sin(a),C=DUSTC[th],gh=groundH(px,pz),cap=B>=1100?28:16;let n=0;
  while(ud.tacc>=1&&n<3&&dustN<cap){ud.tacc-=1;n++;dustN++;const sd=(ud.tsd=-(ud.tsd||1)),w=r*rnd(.45,.65),bk=r*rnd(.75,1.05),x=px-ca*bk-sa*sd*w,y=pz-sa*bk+ca*sd*w,ov=rnd(4,12),bv=rnd(8,20)*(.5+k);
    part({x,y,h:gh+rnd(4,8),vx:-ca*bv-sa*sd*ov,vy:-sa*bv+ca*sd*ov,vh:rnd(2,6),f:.3,rise:rnd(1.5,4.5),c:C[n&1],c2:C[2],ck:.6,s:rnd(4,6)*sc*(th==='snow'?.8:1),g:rnd(4.5,7)*sc,d:rnd(1.1,1.7)*(th==='snow'?.7:1),a:(th==='snow'?.11:.18)*(.5+.5*k)});}
  if(ud.tacc>1)ud.tacc=1;}
/* ---------- Ricochet sparks & armor penetration ----------
   Light rounds glancing off heavy armor (tank/bunker/heavy hull) emit bright golden ricochet sparks + an upward-deflected
   tracer streak + sfxRicochet(x,y,true). Heavy AP/AT hits penetrating armor emit intense orange molten slag sparks + a
   dark impact flash + sfxRicochet(x,y,false). Visual only; zero per-frame allocations. */
const RICO_NB=[];
function armorTarget(x,y){if(!G||!G.ents||!inView(x,y,.08))return null;let best=null,bd=1e9;
  try{nearby(x,y,34,RICO_NB);for(let i=0;i<RICO_NB.length;i++){const e=RICO_NB[i];if(e.dead)continue;
    const isArmB=e.isB&&(e.kind==='bunker'||e.kind==='fort'||e.kind==='turret');
    const isArmU=!e.isB&&e.s&&e.s.dom==='ground'&&e.s.armor==='heavy';
    if(!isArmB&&!isArmU)continue;
    const lim=Math.max(10,(isArmB?(e.size||26)*.5:(e.r||12))+8),d=(e.x-x)*(e.x-x)+(e.y-y)*(e.y-y);
    if(d<lim*lim&&d<bd){bd=d;best=e;}}}catch(err){}
  RICO_NB.length=0;return best;}
function ricoHit(x,y){return !!armorTarget(x,y);}
const C_RICO=[4.0,3.15,1.2],_RIC_GOLD=[3.8,2.6,.82],_PEN_FL=[4.1,2.45,.95],_PEN_SLAG1=[4.2,1.42,.22],_PEN_SLAG2=[3.6,.95,.14];
function ricochet(x1,y1,x,y){if(!inView(x,y,.08))return;const h=groundH(x,y)+rnd(6,11),b=Math.atan2(y1-y,x1-x);
  if(typeof sfxRicochet==='function')sfxRicochet(x,y,true);else if(typeof sfxRico==='function')sfxRico(x,y);
  part({x,y,h,s:3.6,d:.065,add:true,c:C_RICO,prio:2});
  const ra=b+rnd(-.85,.85),rd=rnd(60,130);addTracer(x,h,y,x+Math.cos(ra)*rd,h+rnd(34,88),y+Math.sin(ra)*rd,.16,4.0,3.05,1.18,.74,40);
  const n=6+(Math.random()*4|0);for(let i=0;i<n;i++){const a=b+rnd(-1.35,1.35),v=rnd(80,195);part({x,y,h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(30,110),add:true,c:i&1?_RIC_GOLD:C_RICO,s:rnd(1.0,1.75),f:.5,grav:1,bounce:1,d:rnd(.16,.36),prio:1});}}
function armorPenetrate(x1,y1,x,y){if(!inView(x,y,.14))return;const h=groundH(x,y)+rnd(6,11),b=Math.atan2(y1-y,x1-x),lv=(typeof fxLv==='function'&&fxLv())||0;
  if(typeof sfxRicochet==='function')sfxRicochet(x,y,false);
  // sharp molten flash + dark soot impact punch
  part({x,y,h,s:7.5,d:.07,add:true,c:_PEN_FL,a:.95,prio:2});
  part({x,y,h:h+1,vx:Math.cos(b)*12,vy:Math.sin(b)*12,rise:14,c:C_DARK,c2:C_SOOT,ck:.7,s:rnd(6.5,10.5),g:11,d:rnd(.48,.85),a:.88,fxk:1,prio:1});
  // intense orange molten slag spark shower
  const n=lv>=2?6:12;
  for(let i=0;i<n;i++){const a=b+rnd(-1.55,1.55),v=rnd(65,210);
    part({x,y,h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vh:rnd(45,155),add:true,c:i%3?_PEN_SLAG1:_PEN_SLAG2,s:rnd(1.2,2.2),f:.58,grav:1,bounce:1,d:rnd(.28,.65),a:.95,prio:1});}}
/* ---------- Naval wakes ----------
   A moving boat or ship leaves a white V of foam on the water that spreads out and fades behind it, a churned
   white trail straight behind the stern and a curl of bow wave at the front. Faster boats throw a wider, brighter
   wake; a stopped boat leaves none. The V is built from foam "bars" laid across the boat's path: each bar widens
   with age at the speed the boat was doing (the real ~19 degree wake angle), so the ends of older bars trace the two
   arms of the V. Purely visual: it reads where the boat is drawn and never touches the battle or its random numbers.
   All of it is one pooled mesh (one draw call, nothing allocated during a battle); phones get shorter, fewer marks. */
const NWAKE={n:0,m:null,pos:null,uv:null,al:null,Q:[],qi:0,fr:0,NB:12,dirty:false};
function initWake(){const NQ=NWAKE.NB+300;NWAKE.n=NQ;NWAKE.dirty=false;
  const W=512,H=128,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const blob=(cx,cy,r,a)=>{const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(cx-r,cy-r,r*2,r*2);};
  // cell 0 (u 0-.25): the two V arms, thin broken foam lines at either end of the bar
  for(let i=0;i<70;i++){const sd=i&1,v=6+Math.random()*116;blob(sd?128-9+Math.random()*-6:9+Math.random()*6,v,3+Math.random()*5,.35+Math.random()*.4);}
  for(let i=0;i<40;i++){const sd=i&1,v=Math.random()*128;blob(sd?128-22-Math.random()*14:22+Math.random()*14,v,2+Math.random()*4,.12+Math.random()*.15);}
  // cell 1: churned foam straight behind the stern, dense in the middle, broken at the edges
  for(let i=0;i<150;i++){const u=128+64+(Math.random()+Math.random()+Math.random()-1.5)*60,v=8+Math.random()*112;blob(u,v,3+Math.random()*7,.18+Math.random()*.35);}
  // cell 2: bow wave, two curling foam arcs meeting at the front (v=0 is the back of the quad, top of canvas = front)
  for(let i=0;i<120;i++){const t=Math.random(),sd=Math.random()<.5?-1:1,u=256+64+sd*(4+58*Math.pow(t,.8)),v=6+t*112;blob(u+(Math.random()-.5)*6,v,2.5+Math.random()*4*(.5+t),.3+Math.random()*.45*(1-t*.5));}
  // soften every cell towards its front/back edges so overlapping marks blend into one continuous trail
  // (done on the pixels: 'destination-in' would wipe the other cells, since it clears everything outside what it draws)
  const id=x.getImageData(0,0,W,H),D=id.data,ss=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
  for(let py=0;py<H;py++){const v=1-py/(H-1),kt=Math.min(ss(v/.18),ss((1-v)/.18)),kb=Math.min(.45+.55*ss((1-v)/.15),ss(v/.25));
    for(let px=0;px<W;px++){const o=(py*W+px)*4+3;D[o]=D[o]*(px<256?kt:kb);}}
  x.putImageData(id,0,0);
  const tex=new THREE.CanvasTexture(c);
  const g=new THREE.BufferGeometry();NWAKE.pos=new Float32Array(NQ*12);NWAKE.uv=new Float32Array(NQ*8);NWAKE.al=new Float32Array(NQ*4);const idx=new Uint16Array(NQ*6);
  for(let i=0;i<NQ;i++){idx.set([i*4,i*4+2,i*4+1,i*4+1,i*4+2,i*4+3],i*6);NWAKE.Q.push({on:0,t:0,L:1,x:0,z:0,ca:1,sa:0,w0:1,sp:0,len:1,a0:0,c:0,f:0,id:-1,fr:-9});}
  g.setIndex(new THREE.BufferAttribute(idx,1));g.setAttribute('position',new THREE.BufferAttribute(NWAKE.pos,3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.BufferAttribute(NWAKE.uv,2).setUsage(THREE.DynamicDrawUsage));g.setAttribute('wa',new THREE.BufferAttribute(NWAKE.al,1).setUsage(THREE.DynamicDrawUsage));
  const mat=new THREE.ShaderMaterial({uniforms:THREE.UniformsUtils.merge([THREE.UniformsLib.fog,{map:{value:null},ice:{value:0}}]),transparent:true,depthWrite:false,fog:true,side:THREE.DoubleSide,
    vertexShader:`attribute float wa;varying float va;varying vec2 vu;
#include <fog_pars_vertex>
void main(){va=wa;vu=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`,
    fragmentShader:`uniform sampler2D map;uniform float ice;varying float va;varying vec2 vu;
#include <fog_pars_fragment>
void main(){float a=texture2D(map,vu).a*va*1.5;if(a<.004)discard;gl_FragColor=vec4(mix(vec3(.9,.95,.97),vec3(.75,.78,.8),ice),min(1.,a));
#include <fog_fragment>
}`});
  mat.uniforms.map.value=tex;mat.uniforms.ice.value=G&&G.map&&G.map.theme==='snow'?1:0;
  NWAKE.m=new THREE.Mesh(g,mat);NWAKE.m.frustumCulled=false;NWAKE.m.renderOrder=2;NWAKE.m.visible=false;SCN.add(NWAKE.m);}
function wakeQ(x,z,ca,sa,w0,sp,len,a0,c,L){const N=NWAKE.n-NWAKE.NB,q=NWAKE.Q[NWAKE.NB+(NWAKE.qi++%N)];q.on=1;q.t=0;q.L=L;q.x=x;q.z=z;q.ca=ca;q.sa=sa;q.w0=w0;q.sp=sp;q.len=len;q.a0=a0;q.c=c;q.f=Math.random()<.5?1:0;NWAKE.dirty=true;}
function shipWake(e,o,dt){if(!NWAKE.m||!o||!o.visible||!(dt>0)||!e.s)return;const ud=o.userData,px=o.position.x,pz=o.position.z;
  const raw=ud.kpx==null?0:Math.min(300,Math.hypot(px-ud.kpx,pz-ud.kpz)/dt);ud.kpx=px;ud.kpz=pz;ud.ksp=(ud.ksp||0)+(raw-(ud.ksp||0))*Math.min(1,dt*3);
  const sp=ud.ksp,top=Math.max(30,e.s.spd||60),k=Math.max(0,Math.min(1,(sp/top-.08)/.55));if(k<=0){ud.kod=0;return;}
  const a=e.va||0,ca=Math.cos(a),sa=Math.sin(a),r=e.r||14,big=r>20,lv=(typeof QUAL!=='undefined'&&fxLv())||0,near=inView(px,pz,.35);
  // bow wave: a pooled slot that follows this boat (the same one each frame)
  if(near){let B=null;for(let i=0;i<NWAKE.NB;i++){const q=NWAKE.Q[i];if(q.id===e.id&&q.fr!==NWAKE.fr){B=q;break;}}if(!B)for(let i=0;i<NWAKE.NB;i++){const q=NWAKE.Q[i];if(q.fr<NWAKE.fr-1){B=q;break;}}
    if(B){B.id=e.id;B.fr=NWAKE.fr;B.on=1;B.c=2;B.f=0;B.t=0;B.L=1e9;B.sp=0;const bl=r*(1.05+.35*k);B.x=px+ca*(r*.95-bl*.5);B.z=pz+sa*(r*.95-bl*.5);B.ca=ca;B.sa=sa;B.w0=r*(.95+.5*k);B.len=bl;B.a0=(.28+.25*k)*(.9+.1*Math.sin(G.t*9+e.id));NWAKE.dirty=true;}}
  // trail: a foam bar (V arms) and a churned patch every ds of travel, laid at the stern
  const ds=r*(big?.8:.9);ud.kod=(ud.kod||0)+sp*dt;if(ud.kod<ds)return;ud.kod%=ds;if(!near&&!inView(px,pz,.8))return;
  const L=(big?3:2.2)*(lv>=3?.6:lv>=1?.8:1),sx=px-ca*r*.85,sz=pz-sa*r*.85;
  wakeQ(sx,sz,ca,sa,r*.85,sp*.72+4,ds*2,.34*k,0,L);
  wakeQ(sx-ca*ds*.3,sz-sa*ds*.3,ca,sa,r*.7,sp*.09+3,ds*2.3,.3*(.4+.6*k),1,L*.7);}
function wakeTick(dt){if(!NWAKE.m)return;if(!NWAKE.dirty&&!NWAKE.m.visible){NWAKE.fr++;return;}const P=NWAKE.pos,U=NWAKE.uv,A=NWAKE.al,h=WL+.35;let any=false;
  for(let i=0;i<NWAKE.n;i++){const q=NWAKE.Q[i];if(i<NWAKE.NB&&q.on&&q.fr<NWAKE.fr-1){q.on=0;q.id=-1;}if(q.on&&i>=NWAKE.NB){q.t+=dt;if(q.t>=q.L)q.on=0;}
    if(!q.on){if(A[i*4]!==0){A[i*4]=A[i*4+1]=A[i*4+2]=A[i*4+3]=0;P.fill(0,i*12,i*12+12);}continue;}any=true;
    const u=q.t/q.L,w=(q.w0+q.sp*q.t)*.5,l=q.len*.5*(1+u*.35),fa=q.a0*Math.min(1,q.t/.12+(i<NWAKE.NB?1:0))*Math.pow(1-u,1.6)*(q.c===0?1/(1+q.sp*q.t/(q.w0*16)):1);
    const fx=q.ca*l,fz=q.sa*l,sx=-q.sa*w,sz=q.ca*w,o=i*12;
    // corners: back-left, back-right, front-left, front-right (u across the path, v along it)
    P[o]=q.x-fx-sx;P[o+1]=h;P[o+2]=q.z-fz-sz;P[o+3]=q.x-fx+sx;P[o+4]=h;P[o+5]=q.z-fz+sz;P[o+6]=q.x+fx-sx;P[o+7]=h;P[o+8]=q.z+fz-sz;P[o+9]=q.x+fx+sx;P[o+10]=h;P[o+11]=q.z+fz+sz;
    const u0=q.c*.25+.002,u1=u0+.246,v0=q.f?1:0,v1=1-v0,b=i*8;U[b]=u0;U[b+1]=v0;U[b+2]=u1;U[b+3]=v0;U[b+4]=u0;U[b+5]=v1;U[b+6]=u1;U[b+7]=v1;
    A[i*4]=A[i*4+1]=A[i*4+2]=A[i*4+3]=fa;}
  NWAKE.fr++;NWAKE.dirty=any;NWAKE.m.visible=any;if(any){const g=NWAKE.m.geometry;g.attributes.position.needsUpdate=true;g.attributes.uv.needsUpdate=true;g.attributes.wa.needsUpdate=true;}}
/* ---------- Shader warm-up ----------
   The first time a new kind of object is drawn (a missile, a burnt-out wreck, an aircraft...) the graphics driver has to
   compile its shader, which can stall the game for a moment - several at once during a big strike felt like a freeze.
   While the battle loads, every model and its burnt-wreck version is prepared out of sight, a few per frame, so all shaders are ready. */
/* Chunked warm-up (PC and phone alike). One synchronous warm-up of every model made a Windows gaming laptop's Chrome sit on
   a single task for minutes (every shader program link is slow under Direct3D) and show "Page Unresponsive" at 78%.
   So the work is done a few models per frame, with progress on the loading screen:
   - only the models of the nations in this battle, only the player's own team variant (team colour is a shader input, not
     a separate shader), a burnt wreck variant once per kind of material;
   - compileAsync uses the browser's background shader compiling where it has it; one batch is never waited for longer than 4 s;
   - the battlefield (ground, scenery, buildings) is prepared child by child, never as one huge compile;
   - PCs also prepare what a strike shows for the first time (missiles, flames, rock chunks, warning markers, ping rings,
     rubble, martyrdom banner, shock rings) and the corner picture (BREAKING NEWS), so a strike never compiles in a frame;
   - a frame is yielded as soon as ~30 ms of work have been done, so no single task runs long;
   - hard stop (stop(): the battle is gone) ends it at once; late() (the loading watchdog fired and the battle already
     started) keeps working through the same queue in the background, a batch per frame, off the scene so nothing flashes.
   onProg(done,total) reports progress. Resolves when done or stopped. Records its numbers in LOAD.warm for the Performance log. */
async function warmShadersChunked(onProg,stop,late){if(!R3||!SCN||!CAM||!G||G.headless)return;mats();const t0=performance.now();
  const PH=typeof gfxPhone==='function'&&gfxPhone(),isLate=()=>!!(late&&late());
  const [bx,by]=BASES[ME]||[MAPW/2,MAPH/2],T=G.teams[ME],gy=groundH(bx,by);
  const P0=R3.info.programs?R3.info.programs.length:0,W=LOAD.warm={ms:0,models:0,steps:0,maxStep:0,progs:0,late:0,phone:PH?1:0,stage:[]};
  const bm=src=>burntMatFor(src,3);
  const want=new Set(typeof modelKeysFor==='function'?modelKeysFor(G.teams.map(q=>q.fac)):[]);
  const keys=Object.keys(MODELS.proto||{}).filter(k=>!want.size||want.has(k));
  const sig=new Set(),texSeen=new Set();let texB=0;const TEXMAX=192*1048576;let nObj=0;
  const frame=()=>new Promise(r=>{let d=0;const go=()=>{if(!d){d=1;r();}};try{requestAnimationFrame(()=>setTimeout(go,0));}catch(e){}setTimeout(go,120);});
  // (the scene's own remove() queues shapes for the periodic GPU clean-up; these temporary groups must not be queued: hundreds of them
  // made that clean-up a long frame, and it would free the strike shapes this warm-up just prepared)
  const unscene=g=>{THREE.Object3D.prototype.remove.call(SCN,g);if(typeof aoUntrack==='function')aoUntrack(g);if(typeof batchEvict==='function')batchEvict(g);};
  const dead=()=>(stop&&stop())||window.GLLOST;
  // textures are sent to the card one by one, a frame given back whenever ~30 ms have passed (a big texture is its own task)
  let tlast=performance.now();
  const upTex=async o=>{const ts=[];o.traverse(c=>{if(!c.isMesh)return;for(const m of (Array.isArray(c.material)?c.material:[c.material]))for(const p of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','aoMap']){const t=m&&m[p];if(!t||texSeen.has(t))continue;texSeen.add(t);
    const im=t.image||{},b=(im.width||0)*(im.height||0)*4*1.33;if(texB+b>TEXMAX)continue;texB+=b;ts.push(t);}});
    for(const t of ts){if(dead())return;MK('texture');try{R3.initTexture(t);}catch(e){}if(performance.now()-tlast>30){await frame();tlast=performance.now();}}};
  const post=()=>typeof renderPost==='function'&&POST.on&&POST.mFinal;
  // one step: compile a group (in the scene while loading, off it once the battle runs), time it, give a frame back
  // draw only these groups once for real (everything else in the scene hidden for a moment, lights stay): a shape needs its own
  // vertex array per shader program, made on its first draw, so compiling alone would leave those for the first sight of a unit/wreck
  const hidAll=[];
  const drawOnly=(grps,aoAlways)=>{hidAll.length=0;for(const c of SCN.children)if(!c.isLight&&c.visible&&!grps.includes(c)&&!(typeof SOLB!=='undefined'&&c===SOLB.root)&&!(typeof RIGB!=='undefined'&&c===RIGB.root)&&!(c.name&&c.name.startsWith('decals_'))&&!(typeof MSHAD!=='undefined'&&c===MSHAD.im&&MSHAD.im.visible)){c.visible=false;hidAll.push(c);}
    try{CAM.updateMatrixWorld();if(post()){sizePost();if(POST.ovr&&POST.dRT&&(aoAlways||(POST.mAO&&POST.aoOn!==false))){SCN.overrideMaterial=POST.ovr;R3.setRenderTarget(POST.dRT);R3.render(SCN,CAM);SCN.overrideMaterial=null;if(typeof solbAO==='function')solbAO();}R3.setRenderTarget(POST.rt);}R3.shadowMap.needsUpdate=true;R3.render(SCN,CAM);}catch(e){SCN.overrideMaterial=null;console.warn('warm-up',e);}
    R3.setRenderTarget(null);for(const c of hidAll)c.visible=true;};
  const ex=[],_noRigb=new Set(['shared','missiles','markers','rubble','banner','rings','garrison','fx_rain','fx_tact','fx_flood']);let rigbN=0;const step=async(name,grp,wait,keep)=>{MK('step '+name);const s0=performance.now(),lt=isLate();let tcomp=0,ttex=0;
    if(!lt){SCN.add(grp);if(!_noRigb.has(name)&&typeof rigbAdopt==='function')rigbAdopt(grp);if(typeof rigbFill==='function')try{grp.updateMatrixWorld(true);rigbFill(true);}catch(e){}if(typeof decalUpdate==='function')try{decalUpdate();}catch(e){}}
    try{if(post()){sizePost();R3.setRenderTarget(POST.rt);}const c0=performance.now();const p=R3.compileAsync(grp,CAM,SCN);if(!lt&&typeof RIGB!=='undefined'&&RIGB.root&&RIGB.root.children.length!==rigbN){rigbN=RIGB.root.children.length;try{R3.compile(RIGB.root,CAM,SCN);}catch(e){}}tcomp=performance.now()-c0;R3.setRenderTarget(null);await Promise.race([p,new Promise(r=>setTimeout(r,wait||4000))]);const u0=performance.now();await upTex(grp);ttex=performance.now()-u0;}catch(e){console.warn('warm-up',e);R3.setRenderTarget(null);}
    if(!lt&&!PH){MK('draw '+name);try{drawOnly([grp],keep?1:0);}catch(e){}}if(name==='missiles'&&typeof MSHAD!=='undefined'&&MSHAD.im){MSHAD.im.count=0;MSHAD.im.visible=false;}/* kept groups too (with the depth pass): their programs link step by step, not all in the final extras draw */if(keep&&!lt)ex.push(grp);else if(!lt){unscene(grp);if(typeof rigbFill==='function')try{rigbFill(true);}catch(e){}}const d=performance.now()-s0;W.steps++;W.maxStep=Math.max(W.maxStep,Math.round(d));if(d>150)(W.slow=W.slow||[]).push([name,Math.round(d),Math.round(tcomp),Math.round(ttex)]);};
  const MK=n=>{LOAD.wmark=n;LOAD.beat=performance.now();},mk=()=>{const g=new THREE.Group();g.position.set(bx,gy,by);return g;};
  const lap=(n,t)=>{W.stage.push([n,Math.round(performance.now()-t)]);};
  // request a group's programs now (no waiting) and draw it later in flush(): the strike extras below compile side by side too
  const SQ=[];let qtl=performance.now(),qpl=0;
  const qstep=async(name,grp,wait,keep)=>{if(dead()||isLate())return;MK('request '+name);try{if(post()){sizePost();R3.setRenderTarget(POST.rt);}grp.updateMatrixWorld(true);R3.compile(grp,CAM,SCN);}catch(e){console.warn('warm-up',e);}R3.setRenderTarget(null);
    SQ.push([name,grp,wait,keep]);if(performance.now()-qtl>30||npr()-qpl>=6){await frame();qtl=performance.now();qpl=npr();}};
  const flush=async()=>{while(SQ.length){const a=SQ.shift();if(dead()||isLate())continue;await step(...a);await frame();}};
  const BATCH=PH?4:1;let ts=performance.now();const npr=()=>R3.info.programs?R3.info.programs.length:0;
  /* lane E (Abdullah's RTX 2070 laptop, Direct3D 11 through ANGLE: 30 s warm-up, the battle started by the loading watchdog with the
     rest compiling in the first seconds = 883 ms hitches): every model group is built and its shader programs REQUESTED first, all of
     them, a few per frame, without waiting for any; the browser compiles them side by side in the background (KHR_parallel_shader_compile,
     several worker threads on Windows) while the steps below draw them one by one. Before, one model's programs were compiled, waited for
     and drawn before the next model's even started (one program at a time, ~290 ms each on that card). */
  const MG=[];{let tl=performance.now(),pl=npr();
    for(let i=0;i<keys.length;i+=BATCH){if(dead()||isLate())break;const grp=mk(),tb0=performance.now(),nm=keys.slice(i,i+BATCH).join('+');MK('build '+nm);
      for(const k of keys.slice(i,i+BATCH)){let o=null;try{o=instModel(k,T,'y',12);}catch(e){}if(!o)continue;W.models++;o.traverse(c=>{c.frustumCulled=false;if(c.isMesh)c.castShadow=true;});if(typeof rigbAdopt==='function')rigbAdopt(o);grp.add(o);
        // a burnt copy: phones only for a kind of material not seen yet (most wrecks share a handful of burnt shaders); PCs for every model (each shape needs its own burnt vertex array before the first wreck)
        let s='';o.traverse(c=>{if(c.isMesh&&!c.isSkinnedMesh){const m=Array.isArray(c.material)?c.material[0]:c.material;if(m)s+=m.type+(m.map?'m':'')+(m.normalMap?'n':'')+(m.vertexColors?'v':'')+'|';}});
        if(s&&(!PH||!sig.has(s))){sig.add(s);try{const w=cloneLite(o);w.visible=true;w.traverse(c=>{c.matrixWorldAutoUpdate=true;if(c.isMesh)c.material=Array.isArray(c.material)?c.material.map(bm):bm(c.material);if(c.isSkinnedMesh)c.visible=false;});grp.add(w);}catch(e){}}}
      nObj+=grp.children.length;{const tb=performance.now()-tb0;if(tb>100)(W.slow=W.slow||[]).push(['build '+nm,Math.round(tb)]);}
      // request (not wait for) this group's programs, drawn into the post-processing target as in the battle; a frame is given back
      // after ~30 ms of work or 6 new programs, so the page never sits on a pile of program links (orch/loadfreeze.mjs)
      MK('request '+nm);try{if(post()){sizePost();R3.setRenderTarget(POST.rt);}grp.updateMatrixWorld(true);R3.compile(grp,CAM,SCN);}catch(e){console.warn('warm-up',e);}R3.setRenderTarget(null);
      MG.push([nm,grp]);if(performance.now()-tl>30||npr()-pl>=6){await frame();tl=performance.now();pl=npr();}}
    W.req=npr()-P0;lap('requests',ts);ts=performance.now();}
  for(let j=0;j<MG.length;j++){if(dead())break;const [nm,grp]=MG[j];await step('models '+nm,grp);MG[j]=null;
    if(onProg&&!isLate())try{onProg(j+1,MG.length);}catch(e){}await frame();if(isLate()){W.late=1;
      // the rest runs in the background: gently, and not at all on a machine that is already struggling (what is left is prepared when first seen)
      if(G.paused||(typeof QUAL!=='undefined'&&QUAL.fps&&QUAL.fps<20)){W.dropped=MG.length-j-1;break;}await new Promise(r=>setTimeout(r,120));}}
  lap('models',ts);ts=performance.now();
  // the merged one-mesh soldier and the shared plain materials
  if(!dead()&&!isLate()){const grp=mk();
    try{if(typeof mergeSoldier==='function'){const o=instModel('soldier',T,'y',12);if(o&&mergeSoldier(o,'warm|'+T.color+T.fac)){grp.add(o);/* bone textures for the soldiers who appear later in the battle */if(typeof bonePoolWarm==='function'){const nbs=new Set();o.traverse(c=>{if(c.isSkinnedMesh&&c.skeleton)nbs.add(c.skeleton.bones.length);});for(const k of keys){const pr=MODELS.proto[k];if(pr&&pr.scene)pr.scene.traverse(c=>{if(c.isSkinnedMesh&&c.skeleton){nbs.add(c.skeleton.bones.length);/* battle soldiers drop their finger bones (solPrune: 66 -> 23): their pool is the pruned size, or it ran dry in big fights */if(typeof SOLDROP!=='undefined')nbs.add(c.skeleton.bones.filter(b=>!SOLDROP.test(b.name)).length);}});}for(const nb of nbs)bonePoolWarm(nb,PH?48:160);}}}}catch(e){}
    try{grp.add(new THREE.Mesh(new THREE.BoxGeometry(4,4,4),bm(MAT.std)));grp.add(new THREE.Mesh(new THREE.BoxGeometry(4,4,4),MAT.std));if(typeof gearVCMat==='function'){const gm=gearVCMat();const gg=new THREE.BoxGeometry(2,2,2);gg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(gg.attributes.position.count*3).fill(.5),3));grp.add(new THREE.Mesh(gg,gm));grp.add(new THREE.Mesh(gg,bm(gm)));}}catch(e){}
    for(const op of [.8,.12])grp.add(new THREE.Mesh(new THREE.CircleGeometry(4,8),new THREE.MeshBasicMaterial({color:0xea5a40,transparent:true,opacity:op,depthWrite:false})));
    /* the sun-shadow shape of a two-sided part (helicopter canopy glass): one plain caster of each side, so the first helicopter shadow never links a shader (rangefreeze 2026-11-17) */
    {const tx=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);tx.needsUpdate=true;for(const [sd,cut] of [[THREE.DoubleSide,0],[THREE.BackSide,0],[THREE.FrontSide,1],[THREE.DoubleSide,1],[THREE.BackSide,2],[THREE.FrontSide,2],[THREE.DoubleSide,2]]){const m=new THREE.Mesh(new THREE.BoxGeometry(2,2,2),new THREE.MeshStandardMaterial(cut===2?{map:tx,side:sd}:cut?{map:tx,alphaTest:.5,side:sd}:{color:0x808080,side:sd}));m.castShadow=true;grp.add(m);}grp.add(new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({map:tx,side:THREE.DoubleSide})));}   /* + cut-out (alpha-tested) textured parts: the recon plane's shadow */
    // an aircraft's exhaust plume is added when the unit is made (modelFor), not to the model itself: its shader and canvas texture are prepared here
    try{if(typeof jetPlumeMat==='function'){const pl=new THREE.Mesh(jetPlumeGeo(),jetPlumeMat());pl.renderOrder=3;grp.add(pl);}}catch(e){}
    grp.traverse(c=>{c.frustumCulled=false;});await step('shared',grp);await frame();}
  if(!dead()&&!isLate()){const grp=mk();try{const rn=initRain();const rm=new THREE.LineSegments(rn.geometry,rn.material);rm.frustumCulled=false;grp.add(rm);}catch(e){}if(grp.children.length){await step('fx_rain',grp);await frame();}}
  if(!dead()&&!isLate()){const grp=mk();try{if(typeof tactMesh==='function'){const tm=tactMesh();const im=new THREE.InstancedMesh(tm.geometry,tm.material,1);im.setMatrixAt(0,new THREE.Matrix4().makeScale(.01,.01,.01));im.setColorAt(0,new THREE.Color(1,1,1));im.receiveShadow=true;im.userData.noDepth=true;grp.add(im);}}catch(e){}if(grp.children.length){grp.traverse(c=>{c.frustumCulled=false;});await step('fx_tact',grp);await frame();}}
  if(!dead()&&!isLate()){const grp=mk();try{if(typeof bfFloodInit==='function'){const fl=bfFloodInit();const fm=new THREE.Mesh(fl.geometry,fl.material);fm.frustumCulled=false;fm.renderOrder=3;grp.add(fm);}}catch(e){}if(grp.children.length){grp.traverse(c=>{c.frustumCulled=false;});await step('fx_flood',grp);await frame();}}
  // what a strike shows for the first time (PC): missiles, flames, rock chunks / warning markers, ping rings, rubble, banner / shock rings
  if(!PH&&!dead()&&!isLate()){
    {const grp=mk();try{if(typeof mslWarm==='function')mslWarm(grp);for(const cg of chunkGeos()){const rk=new THREE.Mesh(cg,chunkMat('#4a4034'));rk.castShadow=false;rk.userData.noDepth=true;rk.customDepthMaterial=chunkDM();rk.frustumCulled=false;rk.scale.setScalar(2);grp.add(rk);}}catch(e){console.warn('strike warm-up',e);}await qstep('missiles',grp,0,1);}
    if(!dead()){const grp=mk();try{const KG=mkGeo(),bm2=new THREE.MeshBasicMaterial({color:0xea3a2c,transparent:true,opacity:.01,depthWrite:false});for(const g of [KG.ring,KG.inner,KG.disc,KG.bar,pingGeo()]){const m=new THREE.Mesh(g,bm2);m.frustumCulled=false;m.scale.setScalar(20);m.position.y=3;grp.add(m);}}catch(e){console.warn('strike warm-up',e);}await qstep('markers',grp,0,1);}
    // a garrisoned house's flag, marker and scaffold, and a supply truck's crate load (shared shapes, first drawn mid-battle when squads run into houses / a truck loads)
    if(!dead()){const grp=mk();try{if(typeof garParts==='function'){const GP=garParts(T.color);grp.add(new THREE.Mesh(GP.pole,GP.mPole));grp.add(new THREE.Mesh(GP.cloth,GP.mCloth));
        for(const q of G.teams)if(q&&q.fac&&FACTIONS[q.fac])grp.add(mesh(geoFor('garrison',q.fac,q,'main')));const gs=bstats(T.fac,'garrison');if(gs&&BH.garrison)grp.add(new THREE.LineSegments(scafGeo(gs.size+6,BH.garrison/BSC+6),scafMat()));}
      if(typeof harvCargoGeo==='function')grp.add(mesh(harvCargoGeo()));
      /* the wounded-soldier markers (05c-battlefield): built with the battle, not in the frame of the first casualty (a new canvas, texture and two shaders - rangefreeze 2026-11-17) */
      if(typeof bfWoundInit==='function'){bfWoundInit();const im=new THREE.InstancedMesh(BFX.wb.geometry,BFX.wb.material,1);im.setMatrixAt(0,new THREE.Matrix4().makeScale(.01,.01,.01));im.setColorAt(0,new THREE.Color(1,1,1));grp.add(im);grp.add(new THREE.Points(BFX.wp.geometry,BFX.wp.material));}
      /* the instanced unit markers (spy eye, ground blob): their shader is made here, not when the first spy walks into view */
      if(typeof decalSet==='function')for(const k of ['eye','blob','lamp','ringS','ringV']){const S=decalSet(k),im=new THREE.InstancedMesh(S.geo,S.mat,1);im.setMatrixAt(0,new THREE.Matrix4().makeScale(.01,.01,.01));if(S.col)im.setColorAt(0,new THREE.Color(1,1,1));im.renderOrder=S.ro;grp.add(im);}
      /* vehicle kits (tank add-ons, ship radars, drone stencils) are drawn as instances of ONE shared material: its instanced program was
         first made when the first tank came out of the factory, ~4 min into a battle - a 1.6 s freeze measured on Abdullah's laptop (2026-11-21) */
      if(typeof kitMat==='function'){const kg=new THREE.PlaneGeometry(1,1);kg.setAttribute('color',new THREE.BufferAttribute(new Float32Array(kg.attributes.position.count*3).fill(1),3));const im=new THREE.InstancedMesh(kg,kitMat(),1);im.setMatrixAt(0,new THREE.Matrix4().makeScale(.01,.01,.01));grp.add(im);}
      grp.traverse(c=>{c.frustumCulled=false;});}catch(e){console.warn('garrison warm-up',e);}await qstep('garrison',grp,0,1);}
    // every side's riflemen and anti-tank teams in all their kit variants, yielded per variant so loading never stalls the main thread
    for(const q of G.teams){if(dead()||!q||!q.fac||!FACTIONS[q.fac]||q.dead)continue;
      for(const kd of ['inf','at']){if(dead()||isLate())break;let st=null;try{st=stats(q.fac,kd);}catch(e){}if(!st)continue;const grp=mk();
        for(const id of [1,2,5]){if(performance.now()-qtl>25){await frame();qtl=performance.now();qpl=npr();}if(dead()||isLate())break;
          try{const o=makeObj({id:900000+id,kind:kd,team:q.id,isB:false,s:st,x:bx,y:by,hp:1,max:1});if(o){THREE.Object3D.prototype.remove.call(SCN,o);if(typeof aoUntrack==='function')aoUntrack(o);o.position.set(0,0,0);grp.add(o);}}catch(e){}}
        if(performance.now()-qtl>25){await frame();qtl=performance.now();qpl=npr();}
        if(grp.children.length){grp.traverse(c=>{c.frustumCulled=false;});await qstep('soldiers '+q.fac+' '+kd,grp,0,0);}}}
    /* Test range: the player spawns every unit kind of the nation within seconds, so each kind's own 3D figure (nation kit, team paint, its shaders
       and shapes) is built here, a few kinds per step, instead of in the frame its first unit appears (rangefreeze 2026-11-17: first jets, clerics,
       spies, airlifters and drones stalled 150-900 ms). Battles keep the lighter list above (the AI trains a handful of kinds). */
    /* Battles too (Abdullah 2026-11-21 "It's still struggling", timed on his laptop): the first tank, drone, helicopter... of a battle each
       stalled the game when it first appeared (0.2-1.6 s). Every kind every side can build is prepared here now, under the loading screen. */
    if(typeof allUnits==='function'){const _seenU=new Set();for(const q of G.teams){if(dead()||isLate()||!q||!q.fac||!FACTIONS[q.fac]||q.dead||(G.sandbox&&q.reb))continue;const _uk=q.fac+'|'+(q.color||'')+'|'+(q.id===ME?1:0);if(!G.sandbox&&_seenU.has(_uk))continue;_seenU.add(_uk);
      const kinds=(q.id===ME||!G.sandbox?allUnits(q.fac):['tank','aa','arty','heli','boat']).filter((k,i,a)=>a.indexOf(k)===i&&k!=='inf'&&k!=='at'&&BASE[k]);
      for(let i=0;i<kinds.length&&!dead()&&!isLate();i++){if(i>0&&performance.now()-qtl>30){await frame();qtl=performance.now();qpl=npr();}const grp=mk(),kd=kinds[i];
        let st=null;try{st=stats(q.fac,kd);}catch(e){}if(!st)continue;try{const o=makeObj({id:900100+i,kind:kd,team:q.id,isB:false,s:st,x:bx,y:by,hp:1,max:1});if(o){THREE.Object3D.prototype.remove.call(SCN,o);if(typeof aoUntrack==='function')aoUntrack(o);o.position.set(0,0,0);grp.add(o);}}catch(e){}
        {const nbs=new Set();grp.traverse(c=>{c.frustumCulled=false;if(c.isSkinnedMesh&&c.skeleton)nbs.add(c.skeleton.bones.length);});if(typeof bonePoolWarm==='function')for(const nb of nbs)bonePoolWarm(nb,PH?12:48);}   /* heroes and other own rigs: their bone textures ready too */
        await qstep('range '+q.fac+' '+kd,grp,0,0);}
      if(!dead()&&!isLate())await flush();}}
    if(!dead()&&!isLate()){try{if(typeof idFlagTex==='function')for(const q of G.teams)if(q&&q.fac&&FACTIONS[q.fac])idFlagTex(q);if(typeof bkTex==='function')for(const bk of ['concrete','plaster','tin'])bkTex(bk);}catch(e){}}
    if(typeof STRUCT!=='undefined'&&!dead()&&!isLate()){const _seenB=new Set();const bList=G.teams;const coreB=['hq','barracks','factory','gen','depot','turret','sam'];
      for(const q of bList){if(dead()||isLate()||!q||!q.fac||!FACTIONS[q.fac]||q.dead||q.reb||(!G.sandbox&&q.dummy))continue;const _bk=q.fac+'|'+(q.color||'');if(!G.sandbox&&_seenB.has(_bk))continue;_seenB.add(_bk);
        const bks=(G.sandbox?(q.id===ME?Object.keys(STRUCT):['hq','barracks','factory','turret','sam']):coreB).filter(k=>{try{return !!bstats(q.fac,k);}catch(e){return false;}});
        for(let i=0;i<bks.length&&!dead()&&!isLate();i++){if(performance.now()-qtl>20){await frame();qtl=performance.now();qpl=npr();}const grp=mk(),bk=bks[i];
          let bs=null;try{bs=bstats(q.fac,bk);}catch(e){}if(!bs)continue;try{const o=makeObj({id:900500+i,kind:bk,team:q.id,isB:true,size:bs.size,s:bs,x:bx,y:by,hp:1,max:1,built:1});if(o){THREE.Object3D.prototype.remove.call(SCN,o);if(typeof aoUntrack==='function')aoUntrack(o);o.position.set(0,0,0);grp.add(o);}}catch(e){}
          grp.traverse(c=>{c.frustumCulled=false;});await qstep('rangeB '+q.fac+' '+bk,grp,0,0);}
        if(!dead()&&!isLate())await flush();}}
    if(!dead()){const grp=mk();try{for(let i=0;i<3;i++){const m=mesh(rubGeo(i));m.frustumCulled=false;m.scale.setScalar(.2);grp.add(m);}}catch(e){console.warn('strike warm-up',e);}await qstep('rubble',grp,0,1);}
    if(!dead()){const grp=mk();try{const F=flagGeo();for(const [g,mt] of [[F.pole,F.mPole],[F.tip,F.mTip],[F.cloth,F.mCloth],[F.cloth,F.mParty]]){const m=new THREE.Mesh(g,mt);m.castShadow=true;m.frustumCulled=false;m.scale.setScalar(.3);grp.add(m);}}catch(e){console.warn('strike warm-up',e);}await qstep('banner',grp,0,1);}
    // shockwave rings and the wash: their own drawing state (transparent, in view), compiled in place for a moment
    {const shk=SHOCKS.map(S=>[S.m.position.clone(),S.m.scale.x,S.m.material.opacity,S.m.visible]);const grp=mk();
      const LS=typeof decalSet==='function'?decalSet('lamp'):null;const lsOp=LS?LS.mat.opacity:0;
      if(!dead()&&!isLate()){try{for(const S of SHOCKS){S.m.position.set(bx,gy+2.5,by);S.m.scale.setScalar(60);S.m.material.opacity=.01;S.m.visible=true;grp.add(S.m.clone());}const W0=WASH[0];if(W0)grp.add(W0.m.clone());
        if(RUT_IM&&RUT_GEO&&RUT_MAT){const rm=new THREE.InstancedMesh(RUT_GEO,RUT_MAT,1);_RUT_M.makeScale(.01,.01,.01);_RUT_C.setRGB(1,1,1);rm.setMatrixAt(0,_RUT_M);rm.setColorAt(0,_RUT_C);rm.count=1;rm.userData.noDepth=true;rm.frustumCulled=false;grp.add(rm);}
        if(LS){LS.mat.opacity=.01;if(!LS.im){const im=new THREE.InstancedMesh(LS.geo,LS.mat,64);im.name='decals_lamp';im.frustumCulled=false;im.renderOrder=LS.ro;im.castShadow=im.receiveShadow=false;im.matrixAutoUpdate=false;im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);im.count=0;im.visible=false;LS.cap=64;LS.im=im;SCN.add(im);}
          const lm=new THREE.InstancedMesh(LS.geo,LS.mat,1);TMPM.makeTranslation(bx,gy+1,by);lm.setMatrixAt(0,TMPM);lm.count=1;lm.frustumCulled=false;grp.add(lm);}}catch(e){}
        grp.traverse(c=>{c.frustumCulled=false;c.visible=true;});await qstep('rings',grp,0,1);}
      await flush();
      // all of the above is drawn once for real (only these objects in view, everything else hidden for a moment), so their shapes are on the card
      // too: a strike would otherwise upload ~30 shapes in its first frames
      if(!dead()&&!isLate()&&ex.length){MK('extras draw');for(let ei=0;ei<ex.length&&!dead()&&!isLate();ei+=2){const sl=ex.slice(ei,ei+2);for(const g of sl)g.traverse(c=>{c.frustumCulled=false;});const s0=performance.now();drawOnly(sl,1);const dt0=Math.round(performance.now()-s0);W.steps++;W.maxStep=Math.max(W.maxStep,dt0);if(ei+2<ex.length)await frame();}}
      for(const g of ex)unscene(g);ex.length=0;if(LS)LS.mat.opacity=lsOp;
      SHOCKS.forEach((S,i)=>{S.m.position.copy(shk[i][0]);S.m.scale.setScalar(shk[i][1]);S.m.material.opacity=shk[i][2];S.m.visible=shk[i][3];});await frame();}}
  lap('extras',ts);ts=performance.now();
  // the battlefield itself (ground, scenery, buildings), child by child, drawn into the post-processing target as in the battle
  if(!dead()&&!isLate()){try{if(typeof placeCam==='function')placeCam();}catch(e){}
    // units: each child of the scene, or the children of a big group, compiled one by one (sync compile = just requests the
    // programs; their linking goes on in the browser/GPU process); a frame is given back after every ~30 ms of work
    const units=[];for(const c of SCN.children){if(c.isLight)continue;if(c.children&&c.children.length>24&&!c.isMesh)for(const g of c.children)units.push(g);else units.push(c);}
    const mats=new Set();let tl=performance.now();let pl=npr();
    for(const u of units){if(dead()||isLate())break;const s0=performance.now();MK('unit '+(u.name||u.type)+' '+(u.children?u.children.length:0));
      try{if(post()){sizePost();R3.setRenderTarget(POST.rt);}const ms=R3.compile(u,CAM,SCN);R3.setRenderTarget(null);for(const m of ms)mats.add(m);}catch(e){console.warn('warm-up',e);R3.setRenderTarget(null);}
      const d=performance.now()-s0;W.steps++;W.maxStep=Math.max(W.maxStep,Math.round(d));if(d>150)(W.slow=W.slow||[]).push(['unit '+(u.name||u.type)+' '+(u.children?u.children.length:0),Math.round(d)]);
      if(performance.now()-tl>30||npr()-pl>=8){await frame();tl=performance.now();pl=npr();}}   // also a break after every 8 new shader programs (they link while the page waits)
    // wait (at most 6 s) until the browser reports every requested program as linked
    {const w0=performance.now(),rdy=()=>{for(const m of mats){const pr=R3.properties.get(m).currentProgram;if(pr!==undefined&&!pr.isReady())return false;}return true;};
      while(!dead()&&!isLate()&&!rdy()&&performance.now()-w0<6000)await new Promise(r=>setTimeout(r,25));}
    // the post-processing passes one by one (each its own program), then one draw of the battle itself with its own frame
    if(!dead()&&!isLate()&&!PH&&post()){for(const k of ['mBright','mBlur','mFinal','mAO']){if(dead()||isLate())break;const m=POST[k];if(!m)continue;MK('pass '+k);const t1=performance.now();
        try{const rt=k==='mFinal'?null:POST.bA;if(rt)pass(m,rt);else{R3.setRenderTarget(null);pass(m,null);}}catch(e){console.warn('warm-up',e);}R3.setRenderTarget(null);(W.slow=W.slow||[]).push(['pass '+k,Math.round(performance.now()-t1)]);await frame();}}
    // the depth pass (ambient occlusion) and the shadow pass have their own program variants: drawn a slice of the battlefield at a time,
    // everything else hidden for a moment (lights stay)
    if(!dead()&&!isLate()&&!PH&&post()){const vis=units.filter(u=>u.visible),SL=4;let tl2=performance.now();
      const aoOn=POST.mAO&&POST.aoOn!==false&&POST.ovr&&POST.dRT;
      // everything is drawn once even if it is outside the opening view (rocks, wrecks, depots across the map), so its shape is on the card before it is first seen
      const unc=[];for(const u of vis)u.traverse(c=>{if((c.isMesh||c.isLine||c.isPoints)&&c.frustumCulled){c.frustumCulled=false;unc.push(c);}});
      for(let i=0;i<vis.length&&!dead()&&!isLate();i+=SL){MK('slice '+i);const mine=new Set(vis.slice(i,i+SL));for(const u of vis)u.visible=mine.has(u);const s0=performance.now();
        try{CAM.updateMatrixWorld();if(aoOn){SCN.overrideMaterial=POST.ovr;R3.setRenderTarget(POST.dRT);R3.render(SCN,CAM);SCN.overrideMaterial=null;if(typeof solbAO==='function')solbAO();}
          R3.setRenderTarget(POST.rt);R3.shadowMap.needsUpdate=true;R3.render(SCN,CAM);}catch(e){SCN.overrideMaterial=null;console.warn('warm-up',e);}
        R3.setRenderTarget(null);for(const u of vis)u.visible=true;const d=performance.now()-s0;W.steps++;W.maxStep=Math.max(W.maxStep,Math.round(d));if(d>150)(W.slow=W.slow||[]).push(['slice '+i,Math.round(d)]);
        if(performance.now()-tl2>30){await frame();tl2=performance.now();}}
      for(const u of vis)u.visible=true;for(const c of unc)c.frustumCulled=true;}
    if(!dead()&&!isLate()&&typeof pbrEnvBake==='function'&&G&&G.map){try{pbrEnvBake(G.map.theme||'desert',!!G.map.mud,4);}catch(_){}}
    // (no whole-scene draw here: the slices above prepared every variant; the last loading step draws the real first frame)
    if(!dead()&&!isLate()&&!PH){CAM.updateMatrixWorld();
      if(!dead()&&!isLate()&&typeof mwPipWarm==='function'){MK('pip');const m0=performance.now();mwPipWarm();(W.slow=W.slow||[]).push(['pip',Math.round(performance.now()-m0)]);await frame();}}}
  lap('battlefield',ts);
  W.ms=Math.round(performance.now()-t0);W.progs=(R3.info.programs?R3.info.programs.length:0)-P0;
  try{if(typeof perfGpu==='function')perfGpu();}catch(e){}/* the graphics-card name is a synchronous round trip to the GPU process: ask once here, while it is idle, not in the first slow frame of the battle (rangefreeze 2026-11-19: that call waited 0.9 s behind a shader link) */
  console.log('shader warm-up'+(PH?' (phone)':'')+' '+W.ms+' ms, '+W.models+' models, '+nObj+' objects in '+W.steps+' steps (longest '+W.maxStep+' ms), '+W.progs+' programs, textures '+Math.round(texB/1048576)+' MB'+(isLate()?' (finished in the background after the loading watchdog)':dead()?' (stopped)':''));}

/* ---------- GPU memory clean-up ----------
   Units, wrecks, rubble and effects create their own small shapes (selection rings, contact shadows, soldier kit,
   rotors, flags, debris...). Removing an object from the scene does not free its GPU buffers, so a long battle kept
   piling them up (growing memory, stutter, at worst a lost graphics context). Everything removed from the scene is
   queued; every 15 s, shapes and canvas textures no longer drawn anywhere are freed. Shared model shapes are never
   touched, and freeing is safe anyway: three.js simply re-uploads a shape if it is ever drawn again. Materials are left
   alone (freeing one could force a shader recompile later). */
const GCQ=[],GC_PEND=[],GC_PSET=new Set(),_GC_USED=new Set(),_GC_USEDT=new Set(),_GC_SEEN=new Set();let GC_PROTO=null,gcT=0;
function gpuGcHook(){if(!SCN||SCN.__gc)return;const rm=SCN.remove.bind(SCN);SCN.remove=function(...objs){for(const o of objs)if(o){GCQ.push(o);if(typeof batchEvict==='function')batchEvict(o);}return rm(...objs);};SCN.__gc=1;}
function _gcKeepShared(){
  if(typeof DPROTO!=='undefined'&&DPROTO)for(const k in DPROTO){const d=DPROTO[k];if(d&&d.p&&!d._gk){d._gk=1;d.p.traverse(o=>{if(o.geometry)GC_KEEP.add(o.geometry);});}}
  if(typeof KIT!=='undefined'&&KIT){if(KIT.tex)GC_KEEP.add(KIT.tex);if(KIT.geo)for(const k in KIT.geo)if(KIT.geo[k])GC_KEEP.add(KIT.geo[k]);}
  if(typeof DECAL!=='undefined'&&DECAL&&DECAL.sets)for(const k in DECAL.sets){const S=DECAL.sets[k];if(S){if(S.geo)GC_KEEP.add(S.geo);if(S.mat&&S.mat.map)GC_KEEP.add(S.mat.map);}}
  if(YH_TEX)GC_KEEP.add(YH_TEX);if(GR_TEX)GC_KEEP.add(GR_TEX);if(smokeTex.t)GC_KEEP.add(smokeTex.t);if(trTex.t)GC_KEEP.add(trTex.t);if(RUT_GEO)GC_KEEP.add(RUT_GEO);if(RUT_TEX)GC_KEEP.add(RUT_TEX);
  if(typeof MSHAD!=='undefined'&&MSHAD&&MSHAD.tex)GC_KEEP.add(MSHAD.tex);
  if(typeof BFX!=='undefined'&&BFX&&BFX.wtex)GC_KEEP.add(BFX.wtex);
  if(typeof window!=='undefined'){if(window.BLOBTEX)GC_KEEP.add(window.BLOBTEX);if(window.LAMPTEX)GC_KEEP.add(window.LAMPTEX);}
  if(typeof FX_GLOWT!=='undefined'&&FX_GLOWT)GC_KEEP.add(FX_GLOWT);
  if(typeof FLAGTEX!=='undefined'&&FLAGTEX)for(const k in FLAGTEX)if(FLAGTEX[k])GC_KEEP.add(FLAGTEX[k]);
  if(typeof IDF!=='undefined'&&IDF)for(const k in IDF)if(IDF[k])GC_KEEP.add(IDF[k]);
  if(typeof FOLTEX!=='undefined'&&FOLTEX)for(const k in FOLTEX)if(FOLTEX[k])GC_KEEP.add(FOLTEX[k]);
  if(typeof BKM!=='undefined'&&BKM)for(const k in BKM){const b=BKM[k];if(b){if(b.t)GC_KEEP.add(b.t);if(b.n)GC_KEEP.add(b.n);}}
}
function gpuGc(max=8){if((!GCQ.length&&!GC_PEND.length)||!SCN)return 0;if(!GC_PROTO){GC_PROTO=new Set();for(const k in MODELS.proto)MODELS.proto[k].scene.traverse(o=>{if(o.geometry)GC_PROTO.add(o.geometry);});}
  _gcKeepShared();
  _GC_USED.clear();_GC_USEDT.clear();_GC_SEEN.clear();
  try{SCN.traverse(o=>{if(o.geometry)_GC_USED.add(o.geometry);const m=o.material;if(m)for(const mm of (Array.isArray(m)?m:[m]))if(mm&&mm.map)_GC_USEDT.add(mm.map);});
    while(GCQ.length&&GC_PEND.length<max*4){const root=GCQ.shift();if(!root||root.parent)continue;
      root.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton&&!_GC_SEEN.has(o.skeleton)){_GC_SEEN.add(o.skeleton);if(typeof boneRelease==='function')boneRelease(o.skeleton);}
        const g=o.geometry;if(g&&!_GC_SEEN.has(g)&&!GC_PSET.has(g)&&!_GC_USED.has(g)&&!GC_PROTO.has(g)&&!GC_KEEP.has(g)){_GC_SEEN.add(g);GC_PSET.add(g);GC_PEND.push(g);}
        const m=o.material;if(m)for(const mm of (Array.isArray(m)?m:[m])){const t=mm&&mm.map;if(t&&t.isCanvasTexture&&!_GC_USEDT.has(t)&&!_GC_SEEN.has(t)&&!GC_PSET.has(t)&&!GC_KEEP.has(t)){_GC_SEEN.add(t);GC_PSET.add(t);GC_PEND.push(t);}}});}
    let n=0;
    while(GC_PEND.length&&n<max){const r=GC_PEND.shift();GC_PSET.delete(r);if(!r||_GC_USED.has(r)||_GC_USEDT.has(r)||GC_PROTO.has(r)||GC_KEEP.has(r))continue;r.dispose();n++;}
    return n;}finally{_GC_USED.clear();_GC_USEDT.clear();_GC_SEEN.clear();}}


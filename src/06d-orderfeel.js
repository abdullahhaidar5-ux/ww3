/* ===== ORDER FEEL (Abdullah 2026-11-13 17:26 "Focus all effort on wrapping up conquest and battle", 17:31 "Can we start
   on these now?" - selection rings + order preview, clearer goals on screen). View only: nothing here touches the
   simulation, so multiplayer sync is untouched.
   SELR = THE selection-ring system (replaces the old one-mesh-per-unit ring list): one instanced mesh, one draw call. Every
     selected unit gets a thin, softly glowing ring in its team color under the model, tilted to the slope so it never
     cuts into a hillside: round for soldiers and aircraft, oval for vehicles and ships, a rectangle for buildings. The
     unit under the mouse gets a fainter one (hover).
   ORDM = THE order-marker system (replaces the old ground pings for orders): one instanced mesh, one draw call, at most
     ORDM.cap markers alive (the oldest goes first), each fades in under a second. move = green chevrons closing in,
     attack = red reticle on the target (follows it), attack-move = orange chevrons, guard = blue ring, queued /
     waypoint = amber diamond, line order = a thin bar along the line. The same mesh draws the right-drag ghost: one small
     ring per soldier where the line formation will put him, before the button is released.
   Both share one decal shader (ofMat). Settings > Mouse > Order markers Off hides the order markers (not the rings). */
const SELR={m:null,max:400,n:0,ts:new Map(),fr:0,pulse:.32};   // ts: id -> {t: when it was selected, f: last frame seen} for the short pick-up pulse (controlsfeel)
const ORDM={m:null,cap:12,list:[],gmax:96,rmax:32,n:0,age:null};   // age: screenshot tools only (holds every marker at that age in seconds)
const OFK={mv:[0x3ef582,2,3.1,.85],am:[0xff5224,3,3.0,.9],atk:[0xff382c,3,3.1,.95],gd:[0xffb838,4,2.4,1.1],wp:[0xffc83c,5,2.3,1],ln:[0x3ef582,6,2.2,.8],lna:[0xff5224,6,2.2,.8],use:[0x34f0ff,8,2.6,.85],gar:[0x34f0ff,8,2.8,.85],rl:[0x38dcff,10,2.8,.9]};   // color, shape, line px, life s
function ofMat(top){   // top: drawn over everything (order markers must never hide behind a building or a hill)
  return new THREE.ShaderMaterial({transparent:true,depthWrite:false,depthTest:!top,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,toneMapped:false,
    vertexShader:`attribute vec3 aC;attribute vec4 aP;attribute vec3 aS;varying vec2 vP;varying vec3 vC;varying vec4 vQ;varying vec3 vS;
      void main(){vS=aS;vC=aC;vQ=aP;vec2 h=(aP.y>8.5&&aP.y<9.5)?vec2(aS.x+aP.w*2.+3.,aS.y*1.8+aP.w*3.+4.):(aS.xy*1.65+aP.w*3.+2.);vP=position.xz*h;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(vP.x,0.,vP.y,1.);}`,
    fragmentShader:`varying vec2 vP;varying vec3 vC;varying vec4 vQ;varying vec3 vS;
      float sg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/max(dot(ba,ba),1e-5),0.,1.);return length(pa-ba*h);}
      void main(){float sh=vQ.y,w=vQ.w,k=vS.z,fill=0.,d;vec2 p=vP,s=vS.xy;
        if(sh>6.5&&sh<7.5){vec2 q=abs(p);float a=min(s.x,s.y)*.45;d=min(sg(q,s,vec2(s.x-a,s.y)),sg(q,s,vec2(s.x,s.y-a)));}
        else if(sh<.5){vec2 q=p/s;float l=length(q);vec2 g=q/(s*max(l,1e-3));d=abs((l-1.)/max(length(g),1e-3));
          if(vQ.z>.5){float f=fract(atan(q.y,q.x)/6.2832*vQ.z);d+=step(f,.22)*1e3;}}
        else if(sh<1.5){vec2 q=abs(p)-s;float sd=length(max(q,0.))+min(max(q.x,q.y),0.);d=abs(sd);
          vec2 c=abs(p)-s*.72;if(c.x>0.&&c.y>0.)w*=1.7;}
        else if(sh<2.5){float e=1.-pow(1.-min(1.,k*1.55),2.5),R=s.x*(1.04-.78*e),a=s.x*.34;vec2 q=abs(p);q=q.x>q.y?q:q.yx;
          d=sg(q,vec2(R,0.),vec2(R+a,a));float rRing=s.x*(.34+.82*e),l=length(p);d=min(d,abs(l-rRing));d=min(d,max(l-w*.85,0.));}
        else if(sh<3.5){float sn=1.-pow(1.-min(1.,k*3.8),3.),r=s.x*(1.30-.34*sn)*(1.+.045*sin(k*28.)),l=length(p);d=abs(l-r);
          vec2 q=abs(p);q=q.x>q.y?q:q.yx;d=min(d,sg(q,vec2(r*.38,0.),vec2(r*.80,0.)));
          float c1=r*(1.05-.07*sn),c2=c1+s.x*.25,ca=s.x*.23;d=min(d,sg(q,vec2(c1,0.),vec2(c1+ca,ca)));d=min(d,sg(q,vec2(c2,0.),vec2(c2+ca,ca)));
          d=min(d,max(l-w*.8,0.));}
        else if(sh<4.5){float r=s.x*(1.10-.10*min(1.,k*3.2)),l=length(p);d=abs(l-r);fill=(1.-smoothstep(r*.95,r,l))*.06;
          float f=fract(atan(p.y,p.x)/6.2832*24.);d=min(d,abs(l-r*.88)+step(.52,f)*1e3);
          float sr=min(s.x*.72,max(16.,s.x*.16));vec2 q=vec2(abs(p.x),p.y);
          float sd=min(sg(q,vec2(0.,-sr*.85),vec2(sr*.76,-sr*.62)),min(sg(q,vec2(sr*.76,-sr*.62),vec2(sr*.64,sr*.24)),sg(q,vec2(sr*.64,sr*.24),vec2(0.,sr*.94))));
          sd=min(sd,sg(q,vec2(0.,sr*.36),vec2(sr*.44,-sr*.10)));d=min(d,sd);}
        else if(sh<5.5){float r=s.x*(1.14-.14*min(1.,k*3.));d=abs(abs(p.x)+abs(p.y)-r);d=min(d,max(abs(p.x)+abs(p.y)-r*.42,0.));}
        else if(sh<6.5){d=sg(p,vec2(-s.x,0.),vec2(s.x,0.));vec2 q=vec2(abs(p.x)-s.x,abs(p.y));d=min(d,sg(q,vec2(0.,0.),vec2(0.,s.y)));}
        else if(sh<8.5){float e=1.-pow(1.-min(1.,k*1.7),2.4),r=s.x*(1.12-.20*e),l=length(p);d=abs(l-r);
          vec2 q=abs(p);q=q.x>q.y?q:q.yx;float c1=s.x*(.76-.44*e),c2=c1+s.x*.28,ca=s.x*.25;
          d=min(d,sg(q,vec2(c1,0.),vec2(c1+ca,ca)));d=min(d,sg(q,vec2(c2,0.),vec2(c2+ca,ca)));
          fill=(1.-smoothstep(r*.84,r,l))*.08*(1.-k);}
        else if(sh<9.5){float per=24.,u=p.x+s.x+vQ.z-k*36.,m=mod(u,per)-per*.5;
          float dDash=sg(vec2(m,p.y),vec2(-5.5,0.),vec2(4.5,0.)),dChev=sg(vec2(m,abs(p.y)),vec2(5.2,0.),vec2(.8,3.2));
          float cap=max(abs(p.x)-s.x,0.);d=max(min(dDash,dChev),cap*4.);}
        else{float pu=.92+.08*sin(k*6.2832),r=s.x*pu,l=length(p);d=min(abs(l-r),abs(l-r*.55));
          vec2 q=abs(p);q=q.x>q.y?q:q.yx;d=min(d,sg(q,vec2(r*.72,0.),vec2(r*1.24,0.)));d=min(d,max(l-w*.9,0.));
          fill=(1.-smoothstep(r*.50,r*.58,l))*.10;}
        float aa=max(fwidth(d),.04),core=1.-smoothstep(w*.5-aa,w*.5+aa,d),edge=(1.-core)*(1.-smoothstep(w*.5,w*1.15+aa,d))*.5,glow=(1.-core)*exp(-max(d-w*.5,0.)/(w*1.6+.8))*.34;
        float a=clamp(core+edge+glow+fill,0.,1.);vec3 c=(mix(vC,vec3(1.),.14)*core+vC*.12*edge+vC*(glow+fill))/max(a,1e-3);c=max(vec3(dot(c,vec3(.3,.59,.11)))+(c-vec3(dot(c,vec3(.3,.59,.11))))*1.6,0.);a*=vQ.x;if(a<.008)discard;   // a little extra saturation: the battle's color grade washes thin lines toward gray
        gl_FragColor=vec4(pow(max(c,0.),vec3(2.2))*1.12,a);
        #include <colorspace_fragment>
      }`});}
function ofMesh(max,top){const g=new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2);
  g.setAttribute('aC',new THREE.InstancedBufferAttribute(new Float32Array(max*3),3).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aP',new THREE.InstancedBufferAttribute(new Float32Array(max*4),4).setUsage(THREE.DynamicDrawUsage));
  g.setAttribute('aS',new THREE.InstancedBufferAttribute(new Float32Array(max*3),3).setUsage(THREE.DynamicDrawUsage));
  const m=new THREE.InstancedMesh(g,ofMat(top),max);m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;m.renderOrder=top?6:3;m.count=0;m.userData.of=1;SCN.add(m);return m;}
const _OF={q:new THREE.Quaternion(),qy:new THREE.Quaternion(),qz:new THREE.Quaternion(),n:new THREE.Vector3(),up:new THREE.Vector3(0,1,0),fz:new THREE.Vector3(0,0,1),p:new THREE.Vector3(),s:new THREE.Vector3(1,1,1),m:new THREE.Matrix4(),c:new THREE.Color()};
const _OFB=[],_OFR=[];
// pre-allocate both instanced meshes during battle loading so shaders/VAOs compile before gameplay (0 mid-battle allocations)
function ofInit(){if(!SCN)return;
  if(!SELR.m){SELR.m=ofMesh(SELR.max,0);ofPut(SELR.m,0,0,0,-9999,0,1,0,0x5fe08a,.001,7,0,1,1,1,0);ofDone(SELR.m,1);}
  if(!ORDM.m){ORDM.m=ofMesh(ORDM.cap+ORDM.gmax+ORDM.rmax+2,1);ofPut(ORDM.m,0,0,0,-9999,0,1,0,0x3ef582,.001,2,0,1,1,1,0);ofDone(ORDM.m,1);}}
// one decal instance: centre (x,y) at height h, turned by yaw (world radians, like an object's rotation.y), tilted to the ground under radius R
function ofPut(M,i,x,y,h,yaw,R,tilt,col,alpha,shape,seg,wpx,sx,sz,k){
  if(tilt){const d=Math.max(4,Math.min(R,70)),hx=groundH(x+d,y)-groundH(x-d,y),hz=groundH(x,y+d)-groundH(x,y-d);_OF.n.set(-hx/(2*d),1,-hz/(2*d)).normalize();_OF.q.setFromUnitVectors(_OF.up,_OF.n);}else _OF.q.identity();
  _OF.qy.setFromAxisAngle(_OF.up,yaw||0);_OF.q.multiply(_OF.qy);_OF.p.set(x,h,y);_OF.m.compose(_OF.p,_OF.q,_OF.s);M.setMatrixAt(i,_OF.m);
  const g=M.geometry.attributes,w=Math.min(wpx/Math.max(PPU,.05),Math.max(4,Math.min(14,Math.min(sx,sz)*.45)));_OF.c.set(col);g.aC.setXYZ(i,_OF.c.r,_OF.c.g,_OF.c.b);g.aP.setXYZW(i,alpha,shape,seg||0,w);g.aS.setXYZ(i,sx,sz,k||0);}
// terrain-following 3D ribbon segment between (ax,ah,ay) and (bx,bh,by) for dashed rally lines (zero allocations)
function ofPutSeg(M,i,ax,ah,ay,bx,bh,by,col,alpha,distOff,wpx,phase){
  const dx=bx-ax,dy=by-ay,hl=Math.hypot(dx,dy),dh=bh-ah,len3=Math.hypot(hl,dh);if(len3<1)return false;
  const yaw=-Math.atan2(dy,dx),pitch=Math.atan2(dh,Math.max(1e-3,hl));
  _OF.qy.setFromAxisAngle(_OF.up,yaw);_OF.qz.setFromAxisAngle(_OF.fz,pitch);_OF.q.copy(_OF.qy).multiply(_OF.qz);
  _OF.p.set((ax+bx)*.5,(ah+bh)*.5,(ay+by)*.5);_OF.m.compose(_OF.p,_OF.q,_OF.s);M.setMatrixAt(i,_OF.m);
  const g=M.geometry.attributes,w=Math.min(wpx/Math.max(PPU,.05),5.5);_OF.c.set(col);g.aC.setXYZ(i,_OF.c.r,_OF.c.g,_OF.c.b);g.aP.setXYZW(i,alpha,9,distOff,w);g.aS.setXYZ(i,len3*.5,5,phase);return true;}
function ofDone(M,n){M.count=n;M.visible=n>0;if(!n)return;fxUpd(M.instanceMatrix,n*16);const g=M.geometry.attributes;fxUpd(g.aC,n*3);fxUpd(g.aP,n*4);fxUpd(g.aS,n*3);}
function ofReset(){for(const o of [SELR,ORDM])if(o.m){SCN.remove(o.m);o.m.geometry.dispose();o.m.material.dispose();o.m=null;}ORDM.list.length=0;SELR.n=0;ORDM.n=0;}
/* ---- selection rings ---- */
let HOVE=null;   // the unit / building under the mouse (set by cursorIntent in 08-ui, which already picks it)
const _selSh=[0,0,0,0,0],_selColC={};
function selShape(e){   // [shape, half-size x (along the facing), half-size z, line px, tilt]
  const o=_selSh;
  if(e.isB){const h=e.size*.5+5;o[0]=1;o[1]=h;o[2]=h;o[3]=2.8;o[4]=1;return o;}
  const s=e.s,air=s.dom==='air'&&!e.landed,sh=SET.cb?0:7;
  if(air||isInf(s)){const r=e.r+(air?7:4);o[0]=sh;o[1]=r;o[2]=r;o[3]=1.5;o[4]=air?0:1;return o;}
  o[0]=sh;o[1]=e.r*1.2+5;o[2]=e.r*.78+4.5;o[3]=1.6;o[4]=s.dom!=='naval'?1:0;return o;}
const _OFW=new THREE.Color(1,1,1);
function selRingCol(e){const T=G.teams[e.team],k=(T&&T.color)||'#8af0a6';let h=_selColC[k];if(h===undefined){_OF.c.set(k);h=_selColC[k]=_OF.c.lerp(_OFW,.3).getHex();}return h;}
function _selPut(M,n,e,a,q){if(n>=SELR.max||!e||e.dead||!vis(e))return n;const shA=selShape(e);let sh=shA[0],sx=shA[1],sz=shA[2],wpx=shA[3],tilt=shA[4];const o=OBJ.get(e.id),yaw=e.isB?(o?o.rotation.y:0):(o?o.rotation.y:-(e.va||0));
  if(q>0){const g=1+.45*q*q;sx*=g;sz*=g;a+=(1-a)*q;}   // pick-up pulse: the ring starts a little wider and brighter and settles in ~0.3 s
  const rx=o?o.position.x:e.x,ry=o?o.position.z:e.y;
  const h=e.isB||tilt?groundH(rx,ry)+1.4:unitH(e)+1.2;ofPut(M,n,rx,ry,h,yaw,Math.max(sx,sz),tilt,selRingCol(e),a,sh,SET.cb&&!e.isB?idRingSeg(e.team):0,wpx,sx,sz,0);return n+1;}
function selRings(){if(!SCN||!G)return;
  const selLen=G.sel.length,hv=mouse.in&&!drag&&HOVE&&!HOVE.dead&&!(typeof _selSet!=='undefined'?_selSet.has(HOVE):G.sel.includes(HOVE))?HOVE:null;
  if(!selLen&&!hv){if(SELR.ts.size)SELR.ts.clear();if(SELR.n){SELR.n=0;if(SELR.m)ofDone(SELR.m,0);}else if(SELR.m&&SELR.m.count)ofDone(SELR.m,0);return;}
  if(!SELR.m)SELR.m=ofMesh(SELR.max);const M=SELR.m;let n=0;
  const now=performance.now()/1000,TS=SELR.ts,fr=++SELR.fr;
  for(let i=0;i<selLen;i++){const e=G.sel[i];let r=TS.get(e.id);if(!r){r={t:now,f:fr};TS.set(e.id,r);}else r.f=fr;const q=Math.max(0,1-(now-r.t)/SELR.pulse);n=_selPut(M,n,e,e.team===ME?.8:.65,q);}
  if(TS.size>selLen)for(const [id,r] of TS)if(r.f!==fr)TS.delete(id);   // let go = forget, so selecting it again pulses again
  if(hv)n=_selPut(M,n,hv,.42,0);
  SELR.n=n;ofDone(M,n);}
/* (2026-12 user decision) no role-coloured ground markers: every unit's ground ring looks identical (team colour,
   same shape); roles read only from model gear/accents (ROLE_ACC in 11-models). */
/* ---- order markers & production rally line ---- */
// kind: mv | am | atk | gd | wp | ln | lna | use | gar | rl ; e = entity to follow (attack target); o = {r, x2, y2 (line end), c (color)}
function ordMark(k,x,y,e,o){if(!G||SET.mPing===0||!OFK[k]||!isFinite(x)||!isFinite(y))return;o=o||{};const L=ORDM.list;
  // a new order of the same kind replaces the old one instead of stacking; never more than ORDM.cap alive
  for(let i=L.length-1;i>=0;i--)if(L[i].k===k&&k!=='wp')L.splice(i,1);while(L.length>=ORDM.cap)L.shift();
  let r=o.r||(e&&e.r?Math.max(14,e.isB?e.size*.5:e.r+8):16);if(k!=='gd'&&k!=='ln'&&k!=='lna')r=Math.max(r,15/Math.max(PPU,.05));
  L.push({k,x,y,e:e||null,r,x2:o.x2,y2:o.y2,c:o.c,t:performance.now()});}
function ordLineGhost(){   // right-drag: where each unit of the line will stand (matches case 'line' / fmApply in 03-sim)
  if(typeof RDRAG==='undefined'||!RDRAG||!RDRAG.moved||!(!RDRAG.gen||RDRAG.line)||!RDRAG.w0)return null;const w1=screenToWorld(mouse.x,mouse.y);if(!w1)return null;
  const us=G.sel.filter(u=>!u.isB&&u.team===ME&&!u.dead&&u.s&&u.s.spd>0&&u.kind!=='harv');if(!us.length)return null;
  const a=RDRAG.w0,dx=w1.x-a.x,dy=w1.y-a.y,L=Math.max(1,Math.hypot(dx,dy)),ux=dx/L,uy=dy/L;let cx=0,cy=0;for(const u of us){cx+=u.x;cy+=u.y;}cx/=us.length;cy/=us.length;
  let nx=-uy,ny=ux;if(((a.x+w1.x)/2-cx)*nx+((a.y+w1.y)/2-cy)*ny<0){nx=-nx;ny=-ny;}
  const sp=Math.max(18,...us.map(u=>u.r*2.6),20),per=Math.max(2,Math.floor(L/sp)+1);
  const by={S:[],A:[],I:[],F:[],R:[]};for(const u of us)by[fmRole(u)].push(u);const cnt={};for(const r in by)cnt[r]=by[r].length;
  const S=fmLayout('line',cnt,sp,per,L/Math.max(1,per-1)),mx=(a.x+w1.x)/2,my=(a.y+w1.y)/2,px=-ny,py=nx,out=[];
  for(const r in by){const us2=by[r];if(!us2.length)continue;const sl=S[r].slice().sort((p,q)=>p[1]-q[1]||q[0]-p[0]);
    const q=us2.map(u=>[u,(u.x-cx)*px+(u.y-cy)*py]).sort((p,v)=>p[1]-v[1]||p[0].id-v[0].id);
    q.forEach(([u],i)=>{const k=sl[i];out.push({x:mx+nx*k[0]+px*k[1],y:my+ny*k[0]+py*k[1],r:u.r+3,veh:!isInf(u.s)});});}
  return{pts:out,am:!!(RDRAG.am||G.amove),a,b:w1,nx,ny};}
function ordMarks(){if(!SCN||!G)return;const L=ORDM.list,hasDrag=typeof RDRAG!=='undefined'&&!!(RDRAG&&RDRAG.moved),now=performance.now();
  const T=G.teams&&G.teams[ME],selBs=_OFB;selBs.length=0;let hasRally=false;
  for(let i=0,sl=G.sel.length;i<sl;i++){const b=G.sel[i];if(b&&b.isB&&b.team===ME&&!b.dead&&b.built>=1&&CATS.includes(b.kind)){selBs.push(b);if(b.rally||(T&&T.rally))hasRally=true;}}
  const rFlash=!selBs.length&&typeof RV!=='undefined'&&now<RV.fl&&!!(T&&T.rally);if(rFlash)hasRally=true;
  if(!L.length&&!hasDrag&&!hasRally){if(ORDM.n){ORDM.n=0;if(ORDM.m)ofDone(ORDM.m,0);}else if(ORDM.m&&ORDM.m.count)ofDone(ORDM.m,0);return;}
  if(!ORDM.m)ORDM.m=ofMesh(ORDM.cap+ORDM.gmax+ORDM.rmax+2,1);const M=ORDM.m,maxN=M.instanceMatrix.count;let n=0;
  for(let i=L.length-1;i>=0;i--){const m=L[i],K=OFK[m.k],k=(ORDM.age!=null?ORDM.age:(now-m.t)/1000)/K[3];if(k>=1||(m.e&&m.e.dead&&k>.3)){L.splice(i,1);continue;}}
  for(let i=0;i<L.length&&n<maxN;i++){const m=L[i],K=OFK[m.k],k=Math.min(1,(ORDM.age!=null?ORDM.age:(now-m.t)/1000)/K[3]),a=(k<.42?1:Math.pow(1-(k-.42)/.58,1.45))*Math.min(1,k*16+.45);   /* hold, then fade */
    let x=m.x,y=m.y,yaw=0,sx=m.r,sz=m.r;if(m.e&&!m.e.dead){const mo=OBJ.get(m.e.id);x=mo?mo.position.x:m.e.x;y=mo?mo.position.z:m.e.y;}
    if(K[1]===6&&m.x2!=null){const dx=m.x2-m.x,dy=m.y2-m.y;x=(m.x+m.x2)/2;y=(m.y+m.y2)/2;yaw=-Math.atan2(dy,dx);sx=Math.max(6,Math.hypot(dx,dy)/2);sz=7;}
    const air=m.e&&m.e.s&&m.e.s.dom==='air'&&!m.e.landed;
    ofPut(M,n++,x,y,(air?unitH(m.e):groundH(x,y))+1.6,yaw,K[1]===6?20:sx,!air,m.c||K[0],a*.96,K[1],0,K[2],sx,sz,k);}
  if(hasRally&&n<maxN){const tSec=now*.001,beacR=Math.max(15,15/Math.max(PPU,.05)),pFac=(T&&T.fac)||'',pB=(typeof FFL_BLOC!=='undefined'&&FFL_BLOC[pFac])||'WST';
    const rCol=pB==='EUR'?0x5cf58e:pB==='RES'?0xf5be3e:pB==='MEC'?0x3ce8d8:0x38dcff;const seen=_OFR;seen.length=0;
    const putBeacon=(rx,ry,al)=>{for(let j=0;j<seen.length;j+=2)if(Math.abs(seen[j]-rx)<4&&Math.abs(seen[j+1]-ry)<4)return;
      if(n>=maxN)return;seen.push(rx,ry);ofPut(M,n++,rx,ry,groundH(rx,ry)+1.7,0,beacR,true,rCol,al,10,0,2.5,beacR,beacR,tSec%1);};
    if(selBs.length){for(let bi=0;bi<selBs.length&&bi<4&&n<maxN;bi++){const b=selBs[bi],rr=b.rally||(T&&T.rally);if(!rr)continue;
      const dx=rr.x-b.x,dy=rr.y-b.y,tot=Math.hypot(dx,dy),st=(b.size||40)*.46,ed=beacR*.95;
      if(tot>st+ed+12){const ux=dx/tot,uy=dy/tot,sx0=b.x+ux*st,sy0=b.y+uy*st,ex=rr.x-ux*ed,ey=rr.y-uy*ed,span=tot-st-ed;
        const segs=Math.max(1,Math.min(5,Math.ceil(span/140)));let dist=0;
        for(let si=0;si<segs&&n<maxN;si++){const f0=si/segs,f1=(si+1)/segs,ax=sx0+(ex-sx0)*f0,ay=sy0+(ey-sy0)*f0,bx=sx0+(ex-sx0)*f1,by=sy0+(ey-sy0)*f1;
          if(ofPutSeg(M,n,ax,groundH(ax,ay)+2.2,ay,bx,groundH(bx,by)+2.2,by,rCol,.88,dist,2.4,tSec%100))n++;dist+=Math.hypot(bx-ax,by-ay);}}
      putBeacon(rr.x,rr.y,.92);}}
    else if(rFlash&&T&&T.rally){const fa=Math.min(1,(RV.fl-now)/400);putBeacon(T.rally.x,T.rally.y,.9*fa);}}
  if(SET.mPing!==0&&hasDrag){const gh=ordLineGhost();if(gh&&n<maxN){const col=gh.am?OFK.am[0]:OFK.mv[0],dx=gh.b.x-gh.a.x,dy=gh.b.y-gh.a.y,fYaw=-Math.atan2(gh.ny,gh.nx);
    ofPut(M,n++,(gh.a.x+gh.b.x)/2,(gh.a.y+gh.b.y)/2,groundH((gh.a.x+gh.b.x)/2,(gh.a.y+gh.b.y)/2)+1.6,-Math.atan2(dy,dx),20,true,col,.9,6,0,2.4,Math.max(6,Math.hypot(dx,dy)/2),6,0);
    for(const p of gh.pts){if(n>=maxN)break;if(p.veh)ofPut(M,n++,p.x,p.y,groundH(p.x,p.y)+1.4,fYaw,p.r,true,col,.95,0,0,2.2,p.r*1.22,p.r*.80,0);else ofPut(M,n++,p.x,p.y,groundH(p.x,p.y)+1.4,0,p.r,true,col,.95,0,0,2.2,p.r,p.r,0);}}}
  ORDM.n=n;ofDone(M,n);}

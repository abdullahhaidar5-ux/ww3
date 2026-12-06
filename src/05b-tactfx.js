/* ---------- Tactics visuals: earth berms, foxholes, sandbag rows, trenches, burning engines, broken tracks ----------
   Everything is irregular rock-like blobs (never cubes), drawn as ONE instanced mesh for all fortifications, rebuilt only
   when the synced list (G.dugV) changes. Cheap enough for phones. */
const TACT={mesh:null,v:-1,g:null,trk:[],tv:0,tkv:0};
function tactMesh(){if(TACT.mesh&&TACT.g===G)return TACT.mesh;TACT.trk=[];TACT.tkv=0;if(TACT.mesh){SCN.remove(TACT.mesh);TACT.mesh.dispose();}
  const geo=rockGeo(23,0,.7,.42),mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.97,metalness:0});
  const m=new THREE.InstancedMesh(geo,mat,6000);m.count=0;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.userData.noDepth=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.setColorAt(0,new THREE.Color(1,1,1));
  SCN.add(m);TACT.mesh=m;TACT.g=G;TACT.v=-1;return m;}
const _tm=new THREE.Matrix4(),_tq=new THREE.Quaternion(),_te=new THREE.Euler(),_tp=new THREE.Vector3(),_ts=new THREE.Vector3(),_tc=new THREE.Color(),_tY=new THREE.Vector3(0,1,0);
function tactBlob(m,n,x,y,dy,sx,sy,sz,yaw,r,g,b){if(n>=6000)return n;_te.set(0,yaw,0);_tq.setFromEuler(_te);_tp.set(x,groundH(x,y)+dy,y);_ts.set(sx,sy,sz);_tm.compose(_tp,_tq,_ts);m.setMatrixAt(n,_tm);_tc.setRGB(r,g,b);m.setColorAt(n,_tc);return n+1;}
// the finishing touches every position gets (Abdullah 2026-11-13 20:43 "make all dugouts look realistic"): spoil lip, timber boards, a firing step,
// camouflage netting on some, spent cases / ammo boxes / scuffed earth round it. All instanced in the one mesh, no boxes.
function tactDress(m,n,d,R,ca,sa,cx,cy,rad,opt){const at=(u,v)=>[cx+ca*u-sa*v,cy+sa*u+ca*v];
  for(let i=0;i<(opt.deb||4);i++){const t=R()*6.283,rr=rad*(1.05+R()*.5),k=.8+R()*.4;if(R()<.5)n=tactBlob(m,n,cx+Math.cos(t)*rr,cy+Math.sin(t)*rr,.15,.7+R()*.5,.35,.5,R()*6,.5*k,.42*k,.2*k);else n=tactBlob(m,n,cx+Math.cos(t)*rr,cy+Math.sin(t)*rr,.1,.5,.25,1.4+R(),R()*6,.3*k,.24*k,.12*k);}   // ammo boxes and spent cases
  for(let i=0;i<(opt.wear||5);i++){const t=R()*6.283,rr=rad*(.4+R()*.9);n=tactBlob(m,n,cx+Math.cos(t)*rr,cy+Math.sin(t)*rr,-.05,2.2+R()*2,.12,1.6+R()*1.6,R()*6,.27,.2,.13);}   // scuffed, trampled earth
  if(opt.net&&d.id%4===0){const p=at(opt.nu||0,opt.nv||0);n=tactBlob(m,n,p[0],p[1],opt.nh||3.6,opt.nw||12,.18,opt.nd||9,-d.a+.15,.24,.23,.13);n=tactBlob(m,n,p[0]+1.5,p[1]-1,opt.nh?opt.nh+.12:3.7,(opt.nw||12)*.6,.14,(opt.nd||9)*.7,-d.a+.5,.2,.19,.1);}
  return n;}
function tactRebuild(){const m=tactMesh();let n=0;const L=G.dug||[];
  for(const d of L){const R=mulberry(d.id*977+11),ca=Math.cos(d.a),sa=Math.sin(d.a);
    const earth=()=>{const k=.8+R()*.3;return[.4*k,.3*k,.2*k];};
    if(d.k==='fox'){for(let i=0;i<12;i++){const t=i/12*6.283+R()*.25,rr=6+R()*1.3,c=earth();n=tactBlob(m,n,d.x+Math.cos(t)*rr,d.y+Math.sin(t)*rr,.2,3.1+R()*1.2,.95+R()*.5,2.3+R()*.8,t+1.57+R()*.6,c[0],c[1],c[2]);}
      for(let i=0;i<2;i++)n=tactBlob(m,n,d.x+(R()-.5)*2,d.y+(R()-.5)*2,-.2,5.4+R(),.25,5+R(),R()*6,.17,.12,.075);
      for(let i=0;i<4;i++){const t=(i-1.5)*.55+d.a,k=.9+R()*.2;n=tactBlob(m,n,d.x+Math.cos(t)*7.6,d.y+Math.sin(t)*7.6,1.3,2.6,.9,1.5,t+1.57,.6*k,.5*k,.31*k);}}
    else if(d.k==='hole'){/* a dugout: a wide earth berm ring round a dark pit, sandbag parapet with a gap, planks and a team-coloured stake */
      for(let i=0;i<14;i++){const t=i/14*6.283+R()*.2,rr=13.5+R()*1.6,c=earth();n=tactBlob(m,n,d.x+Math.cos(t)*rr,d.y+Math.sin(t)*rr,.3,4.4+R()*1.4,1.1+R()*.6,3.2+R()*.9,t+1.57+R()*.5,c[0],c[1],c[2]);}
      for(let i=0;i<3;i++)n=tactBlob(m,n,d.x+(R()-.5)*4,d.y+(R()-.5)*4,-.2,9+R()*2,.25,9+R()*2,R()*6,.17,.12,.075);
      for(let i=0;i<10;i++){const t=d.a+(i+.5)/10*5.2,k=.9+R()*.2;n=tactBlob(m,n,d.x+Math.cos(t)*11.6,d.y+Math.sin(t)*11.6,1.5,3.4,1.1,1.8,t+1.57,.6*k,.5*k,.31*k);}
      for(let i=0;i<2;i++)n=tactBlob(m,n,d.x+(i-.5)*5,d.y+(R()-.5)*3,.05,11,.25,1.6,d.a+.3*i,.34,.23,.12);
      for(let i=0;i<4;i++){const t=d.a+3.2+(i-1.5)*.5;n=tactBlob(m,n,d.x+Math.cos(t)*9.6,d.y+Math.sin(t)*9.6,.55,2.8,.7,5.5,t+1.57,.32,.22,.12);}   // timber revetment boards on the inner wall
      n=tactBlob(m,n,d.x+Math.cos(d.a+3.14)*7.4,d.y+Math.sin(d.a+3.14)*7.4,.15,9,.45,2.6,d.a+1.57,.3,.24,.15);   // firing step
      n=tactDress(m,n,d,R,ca,sa,d.x,d.y,14,{deb:5,wear:6,net:1,nu:-8,nv:7,nh:2.8,nw:8,nd:6});
      {const col=G.teams[d.team]?_tc.set(G.teams[d.team].color):_tc.setRGB(.8,.8,.8);n=tactBlob(m,n,d.x+Math.cos(d.a+3.4)*10.5,d.y+Math.sin(d.a+3.4)*10.5,5.5,.7,6.5,.7,0,col.r,col.g,col.b);}}
    else if(d.k==='vpos'){/* a hull-down position: bulldozed berm across the front arc, scraped ramp behind, track marks, camo net on some */
      const fx=ca,fy=sa;for(let i=0;i<11;i++){const t=(i-5)/5*1.05,rr=17+R()*1.5,c=earth(),px=d.x+fx*Math.cos(t)*rr-sa*Math.sin(t)*rr,py=d.y+fy*Math.cos(t)*rr+ca*Math.sin(t)*rr;
        n=tactBlob(m,n,px,py,.5,5.4+R()*1.5,1.5+R()*.8,3.6+R(),-d.a+t+1.57+R()*.3,c[0],c[1],c[2]);}
      for(let i=0;i<6;i++){const t=(i-2.5)/2.5*.8,rr=13.5,c=earth();n=tactBlob(m,n,d.x+fx*Math.cos(t)*rr-sa*Math.sin(t)*rr,d.y+fy*Math.cos(t)*rr+ca*Math.sin(t)*rr,1.7,4.2,1.1,2.8,-d.a+t+1.57,c[0]*.9,c[1]*.9,c[2]*.9);}   // spoil lip on top of the berm
      n=tactBlob(m,n,d.x-fx*19,d.y-fy*19,0,14,.3,12,-d.a,.22,.16,.1);n=tactBlob(m,n,d.x-fx*9,d.y-fy*9,-.2,12,.3,15,-d.a,.19,.14,.09);   // ramp
      for(const sg of [-1,1])for(let i=0;i<7;i++){const u=-24-i*4.2,v=sg*6.2+(R()-.5)*.8;n=tactBlob(m,n,d.x+ca*u-sa*v,d.y+sa*u+ca*v,.05,2.6,.14,.9,-d.a,.1,.09,.085);}   // track marks
      n=tactDress(m,n,d,R,ca,sa,d.x,d.y,20,{deb:4,wear:6,net:1,nu:-6,nv:0,nh:4.6,nw:9,nd:8});}
    else if(d.k==='sand'){for(let c=0;c<2;c++){const cnt=c?4:5;for(let i=0;i<cnt;i++){const u=(i-(cnt-1)/2)*5.2+(R()-.5)*.6+c*2.4,v=(R()-.5)*.9,k=.88+R()*.24;
        n=tactBlob(m,n,d.x+ca*u-sa*v,d.y+sa*u+ca*v,.7+c*1.55,2.9+R()*.4,1.05+R()*.25,1.7+R()*.35,-d.a+(R()-.5)*.3,.6*k,.5*k,.31*k);}}
      n=tactBlob(m,n,d.x,d.y,.15,13,.5,4.2,-d.a,.2,.15,.1);n=tactDress(m,n,d,R,ca,sa,d.x,d.y,9,{deb:2,wear:3});}
    else{for(const sg of [-1,1])for(let i=0;i<5;i++){const u=(i-2)*7+(R()-.5)*2,v=sg*(6.8+R()*1),c=earth();n=tactBlob(m,n,d.x+ca*u-sa*v,d.y+sa*u+ca*v,.4,4.4+R()*1.2,1.4+R()*.6,2.4+R()*.6,-d.a+(R()-.5)*.3,c[0],c[1],c[2]);}
      for(let i=0;i<3;i++){const u=(i-1)*9;n=tactBlob(m,n,d.x+ca*u,d.y+sa*u,-.2,10,.25,8.5,-d.a,.17,.12,.075);}}
      // sandbag parapet along both lips, wooden duckboards on the floor, revetment posts
      for(const sg of [-1,1])for(let i=0;i<3;i++){const u=(i-1)*9+(R()-.5)*1.5,v=sg*8.4,k=.9+R()*.2;n=tactBlob(m,n,d.x+ca*u-sa*v,d.y+sa*u+ca*v,1.5,3.2,.9,1.5,-d.a+(R()-.5)*.2,.6*k,.5*k,.31*k);}
      for(let i=0;i<2;i++){const u=(i-.5)*13;n=tactBlob(m,n,d.x+ca*u,d.y+sa*u,-.2,5.6,.22,2.2,-d.a,.34,.23,.12);}
      for(const sg of [-1,1]){const u=(R()-.5)*14,v=sg*5.2;n=tactBlob(m,n,d.x+ca*u-sa*v,d.y+sa*u+ca*v,1.2,.55,2.6,.55,0,.3,.2,.1);}
      for(const sg of [-1,1])n=tactBlob(m,n,d.x-sa*sg*5.2,d.y+ca*sg*5.2,.05,11,.5,2,-d.a,.3,.24,.15);   // firing step along both walls
      n=tactDress(m,n,d,R,ca,sa,d.x,d.y,12,{deb:3,wear:5});
      // junction: another trench piece of ours close by (not along the same line) gets a widened mouth so the lines read as one network
      for(const o of L){if(o===d||o.k!=='trench'||o.team!==d.team||o.id<d.id)continue;const dx=o.x-d.x,dy=o.y-d.y,dd=dx*dx+dy*dy;if(dd>44*44||dd<12*12)continue;if(Math.abs(Math.sin(o.a-d.a))<.3)continue;
        n=tactBlob(m,n,(o.x+d.x)/2,(o.y+d.y)/2,-.1,7,.25,7,0,.2,.14,.08);}}
  for(const t of TACT.trk)for(const q of t.pts)n=tactBlob(m,n,q[0],q[1],.3,2.2,.4,1.7,q[2],.1,.095,.09);
  m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;TACT.v=G.dugV;TACT.tv=TACT.tkv|0;}
// a broken track lying behind a vehicle whose tracks / wheels were shot away: ten dark link blobs in the same instanced mesh
function tactTrack(e){const hd=e.hd??e.ang??0,ca=Math.cos(hd),sa=Math.sin(hd),R=mulberry(e.id*31+7),bx=e.x-ca*(e.r+9),by=e.y-sa*(e.r+9),pts=[];
  for(let i=0;i<10;i++){const u=-i*3.7,v=(R()-.5)*1.6+i*i*.09*(e.id%2?1:-1);pts.push([bx+ca*u-sa*v,by+sa*u+ca*v,-hd+(R()-.5)*.5]);}
  TACT.trk.push({e,pts});TACT.tkv=(TACT.tkv|0)+1;}
const _mnN=new THREE.Vector3(),_mq=new THREE.Quaternion(),_mq2=new THREE.Quaternion(),_mp=new THREE.Vector3(),_ms=new THREE.Vector3(1,1,1);
const MINEFX={mesh:null,geo:null,mat:null,sig:'',g:null};
function mineGeo(){if(MINEFX.geo)return MINEFX.geo;const B=Bld();
  // Disturbed-soil embedding mound + olive metallic TM-62M/M15 anti-tank mine casing + recessed pressure plate & fuze cap
  B.cyl(3.2,3.9,.45,10,0,.18,0,'#5a4a35');
  for(let i=0;i<6;i++){const a=i*1.047+.3;B.box(.9,.32,.7,Math.cos(a)*3.1,.28,Math.sin(a)*3.1,i%2?'#4e402d':'#62523b',0,a,0);}
  B.cyl(2.15,2.35,.9,14,0,.6,0,'#464d36');
  B.cyl(1.85,2.15,.24,14,0,1.15,0,'#383f2b');
  B.cyl(1.48,1.52,.08,12,0,1.28,0,'#2c3122');
  B.cyl(1.32,1.4,.2,12,0,1.35,0,'#565d43');
  B.cyl(.44,.48,.12,10,0,1.46,0,'#21241c');
  B.cyl(.26,.28,.1,8,0,1.5,0,'#726946');
  B.box(.5,.32,.68,2.1,.68,0,'#2b2f21');B.box(.5,.32,.68,-2.1,.68,0,'#2b2f21');
  return MINEFX.geo=B.geo();}
function mineMesh(){if(MINEFX.mesh&&MINEFX.g===G)return MINEFX.mesh;
  if(MINEFX.mesh){SCN.remove(MINEFX.mesh);MINEFX.mesh.dispose();}
  if(!MINEFX.mat)MINEFX.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:.22});
  const m=new THREE.InstancedMesh(mineGeo(),MINEFX.mat,256);m.count=0;m.frustumCulled=false;m.castShadow=false;m.receiveShadow=true;m.userData.noDepth=true;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  SCN.add(m);MINEFX.mesh=m;MINEFX.g=G;MINEFX.sig='';return m;}
function mineRebuild(sig){const mesh=mineMesh();let n=0;const L=G.mines||[];
  for(let i=0;i<L.length&&n<256;i++){const m=L[i];if(m.nav)continue;if(!ally(m.team,ME)&&!(m.dt&&m.dt[ME]>G.t))continue;
    const eps=4,hx=groundH(m.x+eps,m.y)-groundH(m.x-eps,m.y),hz=groundH(m.x,m.y+eps)-groundH(m.x,m.y-eps);
    _mnN.set(-hx,2*eps,-hz).normalize();_mq.setFromUnitVectors(_tY,_mnN);
    _mq2.setFromAxisAngle(_tY,((m.x*73+m.y*139)%628)/100);_mq.multiply(_mq2);
    _mp.set(m.x,groundH(m.x,m.y)-.08,m.y);_tm.compose(_mp,_mq,_ms);mesh.setMatrixAt(n++,_tm);}
  mesh.count=n;mesh.visible=n>0;mesh.instanceMatrix.needsUpdate=true;MINEFX.sig=sig;}
function tactFxTick(dt){if(!G||!SCN||!G.terrain)return;
  if((G.dugN|0)>0||TACT.mesh||TACT.trk.length){if(TACT.g!==G)TACT.mesh=null;if(TACT.v!==G.dugV||TACT.g!==G||TACT.tv!==(TACT.tkv|0)){try{tactRebuild();}catch(err){}}}
  {const L=G.mines||[];let visN=0;for(let i=0;i<L.length;i++){const m=L[i];if(!m.nav&&(ally(m.team,ME)||(m.dt&&m.dt[ME]>G.t)))visN++;}
    if(visN>0||MINEFX.mesh){if(MINEFX.g!==G)MINEFX.mesh=null;const sig=(G.mineV|0)+'|'+visN+'|'+(L.length);if(MINEFX.sig!==sig||MINEFX.g!==G){try{mineRebuild(sig);}catch(err){}}}}
  for(let i=TACT.trk.length-1;i>=0;i--){const t=TACT.trk[i],e=t.e;if(e.dead||e.gone||!(e.crit&1)||G.byId.get(e.id)!==e){TACT.trk.splice(i,1);TACT.tkv=(TACT.tkv|0)+1;e.trkM=0;}}
  for(const e of G.ents){if(e.isB||e.dead||!e.s||e.s.dom!=='ground')continue;const c=e.crit|0,low=e.hp<e.max*.35&&e.s.armor==='heavy';
    if(c&1&&!e.trkM&&TACT.trk.length<24){e.trkM=1;try{tactTrack(e);}catch(err){}}
    if(!(c&4)&&!low&&!e.aband){e._tfT=null;e._tfHp=e.hp;e._tfBurn=false;continue;}
    if(e._tfT==null||e.hp<(e._tfHp??e.max)-.5||((c&4)&&!e._tfBurn))e._tfT=G.t;
    e._tfHp=e.hp;e._tfBurn=!!(c&4);
    const tf=Math.max(0,Math.min(1,(7-(G.t-e._tfT))/2.2));if(tf<=0||!inView(e.x,e.y,.25))continue;
    const h=unitH(e)+entHeightMid(e)*.7,fr=c&4?1:low?.3:.14;
    if(Math.random()<dt*14*fr*tf){const x=e.x+rnd(-5,5),y=e.y+rnd(-5,5);part({x,y,h:h+rnd(-2,3),vx:rnd(-4,4),vy:rnd(-4,4),vh:rnd(8,18),rise:rnd(18,32),c:c&4?[.07,.065,.06]:[.3,.29,.27],s:rnd(5,9),g:7,d:rnd(.65,1.1),a:(c&4?.45:.3)*tf,f:.5});}
    if((c&4)&&Math.random()<dt*16*tf){const x=e.x+rnd(-4,4),y=e.y+rnd(-4,4);part({x,y,h:h+rnd(-1,2),vx:rnd(-3,3),vy:rnd(-3,3),rise:rnd(14,26),add:true,c:Math.random()<.5?[2.6,1.1,.3]:[2.9,1.7,.6],s:rnd(3,6),g:-3,d:rnd(.3,.6),a:.85*tf});}}}

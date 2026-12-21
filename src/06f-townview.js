/* ===== Battle Town Monuments, Supply Lines, Intuitive Hovering Explanations & Minimap Markers =====
   View-only layer (zero sim writes, zero Math.random, zero getBoundingClientRect per frame).
   Wraps syncScene, drawHUD, and drawMini once. Uses Bld() B.box/B.cyl/B.cone (never B.rbox). */

const TCV={G:null,v:-1,grps:[],line:null,lineMat:null,hooked:0,ringGeo:null,flagGeo:null,smallPoleGeo:null,monGeos:{},tierGeos:{},mastGeo:null,p3:null,p3b:null,hov:-1,sel:-1,lastPlates:[]};

function _tcvClear(){
  for(let i=0;i<TCV.grps.length;i++){
    const e=TCV.grps[i],g=e.grp;
    if(g&&g.parent)g.parent.remove(g);
    if(e.rMat)e.rMat.dispose();
    if(e.fMat)e.fMat.dispose();
  }
  TCV.grps.length=0;
  if(TCV.line){if(TCV.line.parent)TCV.line.parent.remove(TCV.line);if(TCV.line.geometry)TCV.line.geometry.dispose();}
  if(TCV.lineMat){TCV.lineMat.dispose();TCV.lineMat=null;}
  TCV.line=null;TCV.v=-1;TCV.hov=-1;TCV.sel=-1;TCV.lastPlates=[];
}

function _tcvSmallPoleGeo(){
  if(TCV.smallPoleGeo)return TCV.smallPoleGeo;
  const B=Bld();
  B.cyl(4.2,5.0,1.2,8,0,.6,0,'#8e8b82');
  B.cyl(.45,.6,26,5,0,13,0,'#cdd2d6');
  B.cyl(.15,.9,1.1,6,0,26.5,0,'#e6c25a');
  const g=B.geo();
  if(g)TCV.smallPoleGeo=g;
  return g;
}

function _tcvMonGeo(role){
  const rk=TC_ROLE[role]?role:'market';
  if(TCV.monGeos[rk])return TCV.monGeos[rk];
  const B=Bld(),R=TC_ROLE[rk]||TC_ROLE.market,st='#8e8b82',dk='#393d38';
  const isV=(rk==='village'||rk==='hamlet');
  B.cyl(isV?14:24,isV?16:27,1.4,isV?10:12,0,.7,0,st);
  B.cyl(.65,.85,38,6,0,19,0,'#d2d6da');
  B.cyl(.2,1.15,1.4,8,0,38.6,0,'#e6c25a');
  B.box(4,1.6,4,0,1.6,0,dk);
  if(isV){
    B.box(6.5,2.2,2.0,6,1.6,-5,st);
    B.cyl(2.2,2.5,2.4,8,-6,1.6,5,'#a39b8b');
    B.box(4.6,0.9,4.6,-6,3.0,5,R.col);
  }else if(rk==='market'){
    B.box(10,1.2,7,11,8.5,-6,R.col);
    for(const dx of [7,15])for(const dz of [-9,-3])B.cyl(.35,.35,8,5,dx,4,dz,'#5b4c38');
    B.box(5.5,3.2,4.2,-10,2.2,6,'#9b7a48');
    B.box(4.2,2.6,3.8,-5,1.9,8,'#7d6742');
  }else if(rk==='crossroads'){
    for(const dz of [-12,12])B.cyl(.7,.85,12,6,8,6,dz,'#4f575f');
    B.box(1.6,2.2,26,8,12,0,'#4b535b');
    B.box(1.9,1.2,10,8,12,0,R.col);
  }else if(rk==='industrial'){
    B.box(11,5.5,8,11,3.2,6,'#5c605a');
    B.cyl(1.4,1.7,14,7,15,7.5,8,'#494c48');
    B.box(4.5,1.4,4.5,-11,2.2,-7,R.col);
  }else{
    B.box(11,4.2,9,10,2.6,-6,'#7c7056');
    B.box(6.5,2.2,5.5,-10,1.8,-7,'#5c5c4a');
    B.cyl(.5,.7,9,6,-10,6.5,-7,R.col);
  }
  const g=B.geo();
  if(g)TCV.monGeos[rk]=g;
  return g;
}

function _tcvMastGeo(){
  if(TCV.mastGeo)return TCV.mastGeo;
  const MB=Bld();MB.cyl(.35,.45,14,5,-15,7,11,'#566068');MB.box(6,3,.6,-15,14.5,11,'#6cb6ff');
  const mg=MB.geo();
  if(mg)TCV.mastGeo=mg;
  return mg;
}

function _tcvTierGeo(key){
  if(TCV.tierGeos[key])return TCV.tierGeos[key];
  const B=Bld();
  if(key==='t2_logistics'){
    B.box(14,5,10,-16,2.5,14,'#5a6468');
    B.box(10,3,6,-16,6.5,14,'#d8b44c');
    B.cyl(.5,.7,20,6,17,10,13,'#9aa3aa');
    B.cone(4.5,3,8,17,18,13,'#78c8ff');
    B.box(7,2.4,5,12,1.2,17,'#6e735c');
  }else if(key==='t2_firebase'){
    for(let a=0;a<4;a++){const ang=a*1.5708;B.box(a%2?3:14,3.4,a%2?14:3,Math.cos(ang)*16,1.7,Math.sin(ang)*16,'#9e8f6b');}
    B.cyl(4.5,5.2,3.2,8,0,1.6,-15,'#4f5448');
    B.box(2.4,1.6,7,0,3.8,-17,'#3a4037');
    B.cyl(.4,.5,12,6,14,6,-13,'#62696c');
  }else if(key==='t3_tunnel_citadel'){
    B.box(18,7,14,0,3.5,-16,'#686153');
    B.box(8,5,4,0,2.5,-8.5,'#1b1d1c');
    B.cyl(2.8,3.6,12,8,-16,6,-12,'#5e5548');
    B.cyl(2.8,3.6,12,8,16,6,-12,'#5e5548');
    B.box(10,1.6,1.6,-12,12,-14,'#3f433c');
  }else if(key==='t3_mobilization_depot'){
    B.box(22,8,12,0,4,-17,'#4f5c52');
    B.box(6,5,1.5,-6,2.5,-10.8,'#2c332d');
    B.box(6,5,1.5,6,2.5,-10.8,'#2c332d');
    B.box(18,2,10,0,9,-17,'#737e6d');
    B.cyl(1.4,1.6,14,8,15,7,-14,'#8f3f3a');
  }else if(key==='t3_isr_cram_fob'){
    B.box(16,6,12,0,3,-16,'#c8ccd0');
    B.cyl(3.2,3.8,6,10,-12,3,-14,'#dfe3e6');
    B.cyl(2.2,2.2,5,8,-12,8,-14,'#f0f2f4');
    B.cyl(.6,.9,24,6,13,12,-14,'#9aa6b2');
    B.box(8,5,1.4,13,22,-14,'#5298e8');
  }else if(key==='t3_fortified_bastion'){
    for(const sx of [-19,19])B.box(3.5,8,24,sx,4,0,'#b8b09c');
    for(const sz of [-19,19])B.box(24,8,3.5,0,4,sz,'#b8b09c');
    B.box(10,11,10,-17,5.5,-17,'#9e9682');
    B.box(10,11,10,17,5.5,-17,'#9e9682');
    B.box(12,6,12,0,3,-18,'#d4c89e');
  }
  const g=B.geo();
  if(g)TCV.tierGeos[key]=g;
  return g;
}

function _tcvBuildTown(t){
  const grp=new THREE.Group(),y0=groundH(t.x,t.y);
  grp.position.set(t.x,y0,t.y);
  let mast=null;
  const tiers={};
  const isMin=!!t.isMinor;
  const sc=t.nodeType==='town'?1.05:t.nodeType==='outpost'?0.82:t.nodeType==='village'?(isMin?0.70:0.82):t.nodeType==='hamlet'?0.62:1.0;
  if(typeof Bld==='function'&&typeof mesh==='function'){
    const g=isMin?_tcvSmallPoleGeo():_tcvMonGeo(t.role);
    if(g){const m=mesh(g);m.scale.set(sc,sc,sc);m.userData.noRig=1;m.userData.noDecal=1;m.castShadow=false;m.receiveShadow=true;grp.add(m);}
    if(!isMin){
      const mg=_tcvMastGeo();
      if(mg){mast=mesh(mg);mast.scale.set(sc,sc,sc);mast.userData.noRig=1;mast.userData.noDecal=1;mast.visible=false;grp.add(mast);}
      if(t.nodeType==='town'){
        for(const tk of ['t2_logistics','t2_firebase','t3_tunnel_citadel','t3_mobilization_depot','t3_isr_cram_fob','t3_fortified_bastion']){
          const tg=_tcvTierGeo(tk);
          if(tg){const tm=mesh(tg);tm.scale.set(sc,sc,sc);tm.userData.noRig=1;tm.userData.noDecal=1;tm.castShadow=false;tm.receiveShadow=true;tm.visible=false;grp.add(tm);tiers[tk]=tm;}
        }
      }
    }
  }
  // Ground capture perimeter ring scaled to settlement capture radius
  if(!TCV.ringGeo)TCV.ringGeo=new THREE.RingGeometry(89,95,40).rotateX(-Math.PI/2);
  const rMat=new THREE.MeshBasicMaterial({color:0xf2c94c,transparent:true,opacity:isMin?.28:.48,side:THREE.DoubleSide,depthWrite:false});
  const ring=new THREE.Mesh(TCV.ringGeo,rMat),rSc=(t.capR||95)/95;ring.scale.set(rSc,1,rSc);ring.position.y=1.8;ring.renderOrder=2;grp.add(ring);
  // Shared waving cloth flag hinged at hoist edge on the steel flagpole
  if(!TCV.flagGeo){
    TCV.flagGeo=new THREE.PlaneGeometry(16,10,6,2).translate(8,0,0);
    TCV.flagBase=Float32Array.from(TCV.flagGeo.attributes.position.array);
  }
  const fMat=new THREE.MeshBasicMaterial({color:0xdfd8c8,side:THREE.DoubleSide});
  const flag=new THREE.Mesh(TCV.flagGeo,fMat);flag.position.set(0,(isMin?5:7)*sc,0);flag.scale.set(sc,sc,sc);flag.castShadow=false;flag.receiveShadow=false;grp.add(flag);
  if(typeof SCN!=='undefined'&&SCN)SCN.add(grp);
  return {grp,ring,rMat,flag,fMat,mast,tiers,sc,isMin,col:'',fKey:''};
}

function _tcvEnsure(){
  if(!G||!G.tcap||!G.tcap.length||typeof SCN==='undefined'||!SCN)return;
  if(TCV.G===G)return;
  _tcvClear();TCV.G=G;
  for(let i=0;i<G.tcap.length;i++)TCV.grps.push(_tcvBuildTown(G.tcap[i]));
  TCV.v=G.tcapV|0;_tcvSyncLines();
}

const TC_LINE_MAX=512;
function _tcvSyncLines(){
  if(typeof SCN==='undefined'||!SCN||!G||!G.tcap)return;
  if(!TCV.line){
    const pos=new Float32Array(TC_LINE_MAX*3),col=new Float32Array(TC_LINE_MAX*3);
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('color',new THREE.BufferAttribute(col,3));
    geo.setDrawRange(0,0);
    TCV.lineMat=new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.72,depthWrite:false});
    TCV.line=new THREE.LineSegments(geo,TCV.lineMat);
    TCV.line.frustumCulled=false;TCV.line.renderOrder=3;
    SCN.add(TCV.line);
  }
  const geo=TCV.line.geometry,pos=geo.attributes.position.array,col=geo.attributes.color.array;
  const cTmp=TCV.cTmp||(TCV.cTmp=new THREE.Color());let vi=0;
  for(let i=0;i<G.tcap.length&&vi+2<=TC_LINE_MAX;i++){
    const t=G.tcap[i];if(t.owner<0)continue;
    let tx=null,ty=null;
    if(t.linkTo>=0&&G.tcap[t.linkTo]){tx=G.tcap[t.linkTo].x;ty=G.tcap[t.linkTo].y;}
    else{
      let bd=1e18;
      for(let j=0;j<G.ents.length;j++){
        const e=G.ents[j];if(e.dead||!e.isB||e.kind!=='hq'||e.built<1||!ally(e.team,t.owner))continue;
        const d=Math.hypot(e.x-t.x,e.y-t.y);if(d<bd){bd=d;tx=e.x;ty=e.y;}
      }
    }
    if(tx==null)continue;
    const T=G.teams[t.owner];
    cTmp.set(t.cut?'#ff783a':(T&&T.color)||'#f2c94c');
    const y1=groundH(t.x,t.y)+5.5,y2=groundH(tx,ty)+5.5;
    pos[vi*3]=t.x;pos[vi*3+1]=y1;pos[vi*3+2]=t.y;
    col[vi*3]=cTmp.r;col[vi*3+1]=cTmp.g;col[vi*3+2]=cTmp.b;vi++;
    pos[vi*3]=tx;pos[vi*3+1]=y2;pos[vi*3+2]=ty;
    col[vi*3]=cTmp.r;col[vi*3+1]=cTmp.g;col[vi*3+2]=cTmp.b;vi++;
  }
  geo.attributes.position.needsUpdate=true;
  geo.attributes.color.needsUpdate=true;
  geo.setDrawRange(0,vi);
}

function _tcvSync(){
  if(!G||!G.tcap||!G.tcap.length||typeof SCN==='undefined'||!SCN)return;
  if(TCV.G!==G)_tcvEnsure();
  const now=performance.now()/1000,farD=typeof cam!=='undefined'&&cam&&cam.dist>1450;
  for(let i=0;i<G.tcap.length&&i<TCV.grps.length;i++){
    const t=G.tcap[i],v=TCV.grps[i],T=t.owner>=0&&G.teams[t.owner],CT=t.capTeam>=0&&G.teams[t.capTeam],isSel=TCV.sel===i;
    const isAct=!!(T||(CT&&t.capP>0)||t.cont||isSel);
    v.ring.visible=!(v.isMin&&!isAct&&farD);
    const rc=isSel?'#ffe484':t.cont?'#ff6b58':t.locked?'#ff9a3c':CT?CT.color:T?(t.cut?'#ff943a':T.color):(TC_ROLE[t.role]||TC_ROLE.market).col;
    if(v.col!==rc){v.col=rc;v.rMat.color.set(rc);}
    v.rMat.opacity=isSel?.85:(t.cont||(t.capP>0&&t.capP<1))?(.46+.36*Math.abs(Math.sin(now*4.5))):(v.isMin&&!T?.28:.38);
    const sc=v.sc||1,y0=(v.isMin?5:7)*sc,y1=(v.isMin?23:33)*sc;
    let showTm=-1,fy=y0;
    if(T){showTm=t.owner;fy=y0+Math.max(0,Math.min(1,t.capP!=null?t.capP:1))*(y1-y0);}
    else if(CT&&t.capP>0){showTm=t.capTeam;fy=y0+Math.max(0,Math.min(1,t.capP))*(y1-y0);}
    const ST=showTm>=0?G.teams[showTm]:null;
    const fKey=ST?(showTm+':'+(ST.fac||'')+':'+(ST.emb||'')):'neu';
    if(v.fKey!==fKey){
      v.fKey=fKey;let mp=null;
      try{if(ST&&typeof idFlagTex==='function')mp=idFlagTex(ST);}catch(_){}
      v.fMat.map=mp;v.fMat.color.set(mp?'#ffffff':(ST?ST.color:'#dfd8c8'));v.fMat.needsUpdate=true;
    }
    v.flag.position.y=fy;
    v.flag.rotation.y=Math.sin(now*2.4+i*1.3)*.28;
    if(v.mast){const showMast=!!(T&&!t.cut&&typeof FFL_BLOC!=='undefined'&&FFL_BLOC[T.fac]!=='RES');v.mast.visible=showMast;}
    if(v.tiers){
      const ownTw=!!(T&&t.nodeType==='town');
      for(const tk in v.tiers){
        let vis=false;
        if(ownTw){
          if(tk==='t2_logistics')vis=t.townTier>=2&&t.townSpec==='logistics';
          else if(tk==='t2_firebase')vis=t.townTier>=2&&t.townSpec==='firebase';
          else if(t.townTier>=3&&t.stronghold)vis=tk==='t3_'+t.stronghold;
        }
        if(v.tiers[tk].visible!==vis)v.tiers[tk].visible=vis;
      }
    }
  }
  if(TCV.flagGeo&&TCV.flagBase&&TCV.grps.length){
    const P=TCV.flagGeo.attributes.position,A=P.array,B=TCV.flagBase;
    for(let k=0;k<A.length;k+=3){const u=B[k]/16;A[k+2]=Math.sin(B[k]*.45-now*5.0)*1.45*u;A[k+1]=B[k+1]-u*u*.7;}
    P.needsUpdate=true;
  }
  const gv=G.tcapV|0;if(TCV.v!==gv){TCV.v=gv;_tcvSyncLines();}
}

function _tcvWrapLines(c,txt,maxW){
  const words=txt.split(' '),out=[];let cur='';
  for(let i=0;i<words.length;i++){
    const nx=cur?cur+' '+words[i]:words[i];
    if(cur&&c.measureText(nx).width>maxW){out.push(cur);cur=words[i];}else cur=nx;
  }
  if(cur)out.push(cur);
  return out;
}

function _tcvRR(c,x,y,w,h,r){
  const rr=Math.min(r,w*.5,h*.5);
  c.beginPath();c.moveTo(x+rr,y);c.lineTo(x+w-rr,y);c.quadraticCurveTo(x+w,y,x+w,y+rr);
  c.lineTo(x+w,y+h-rr);c.quadraticCurveTo(x+w,y+h,x+w-rr,y+h);
  c.lineTo(x+rr,y+h);c.quadraticCurveTo(x,y+h,x,y+h-rr);
  c.lineTo(x,y+rr);c.quadraticCurveTo(x,y,x+rr,y);c.closePath();
}

function _tcvGlass(c,x,y,w,h,r,border,ptrX){
  c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=8;c.shadowOffsetY=2;
  const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(14,22,19,.90)');g.addColorStop(1,'rgba(7,12,11,.94)');
  _tcvRR(c,x,y,w,h,r);c.fillStyle=g;c.fill();c.restore();
  _tcvRR(c,x+.5,y+.5,w-1,h-1,r);c.strokeStyle=border;c.lineWidth=1.1;c.stroke();
  if(ptrX!=null){
    const px=Math.max(x+10,Math.min(x+w-10,Math.round(ptrX)));
    c.beginPath();c.moveTo(px-5,y+h-.5);c.lineTo(px,y+h+5);c.lineTo(px+5,y+h-.5);c.closePath();
    c.fillStyle='rgba(7,12,11,.94)';c.fill();
    c.strokeStyle=border;c.lineWidth=1;c.beginPath();c.moveTo(px-5,y+h-.5);c.lineTo(px,y+h+5);c.lineTo(px+5,y+h-.5);c.stroke();
  }
}

function _tcvMiniFlag(c,T,x,y,w,h){
  c.save();_tcvRR(c,x,y,w,h,2);c.clip();
  let im=null;try{if(T&&typeof esFlag==='function')im=esFlag(T.fac);}catch(_){}
  if(im)c.drawImage(im,x,y,w,h);
  else{c.fillStyle=(T&&T.color)||'#d8d2c2';c.fillRect(x,y,w,h);}
  c.restore();
  _tcvRR(c,x+.5,y+.5,w-1,h-1,2);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=.8;c.stroke();
}

function _tcvBadgeIcon(c,kind,cx,cy,col){
  c.save();c.fillStyle='rgba(255,255,255,.08)';_tcvRR(c,cx-9,cy-9,18,18,4);c.fill();
  c.strokeStyle=col;c.lineWidth=.8;c.stroke();
  c.fillStyle=col;
  if(kind==='city'){
    c.fillRect(cx-5.5,cy-1,3.2,6.5);c.fillRect(cx-1.6,cy-5.5,3.4,11);c.fillRect(cx+2.4,cy-3,3.1,8.5);
  }else if(kind==='suburb'||kind==='town'){
    c.beginPath();c.moveTo(cx-5,cy+1);c.lineTo(cx-2,cy-2.5);c.lineTo(cx+1,cy+1);c.closePath();c.fill();
    c.fillRect(cx-4.2,cy+1,4.4,4);c.fillRect(cx+1,cy-3.5,3.8,8.5);
  }else if(kind==='village'){
    c.beginPath();c.moveTo(cx-4.8,cy+.5);c.lineTo(cx,cy-4.2);c.lineTo(cx+4.8,cy+.5);c.closePath();c.fill();
    c.fillRect(cx-3.4,cy+.5,6.8,4.8);
  }else if(kind==='oil'){
    c.beginPath();c.moveTo(cx,cy-5.5);c.quadraticCurveTo(cx+4.6,cy+.4,cx,cy+5.2);c.quadraticCurveTo(cx-4.6,cy+.4,cx,cy-5.5);c.closePath();c.fill();
  }else if(kind==='quarry'||kind==='mine'){
    c.beginPath();c.moveTo(cx,cy-4.8);c.lineTo(cx+5,cy);c.lineTo(cx,cy+4.8);c.lineTo(cx-5,cy);c.closePath();c.fill();
  }else if(kind==='hosp'){
    c.fillStyle='#f4f0e8';_tcvRR(c,cx-5.5,cy-5.5,11,11,2);c.fill();
    c.fillStyle='#d13b2e';c.fillRect(cx-1.3,cy-3.8,2.6,7.6);c.fillRect(cx-3.8,cy-1.3,7.6,2.6);
  }else if(kind==='plant'){
    c.beginPath();c.moveTo(cx+1.2,cy-5.6);c.lineTo(cx-3.8,cy+.8);c.lineTo(cx-.2,cy+.8);c.lineTo(cx-1.2,cy+5.6);c.lineTo(cx+3.8,cy-.8);c.lineTo(cx+.2,cy-.8);c.closePath();c.fill();
  }
  c.restore();
}

function _tcvPips(c,x,y,req,filled,fillCol){
  const pw=req>=6?7:9,ph=6,gap=2.5;
  for(let i=0;i<req;i++){
    const px=x+i*(pw+gap);
    _tcvRR(c,px,y,pw,ph,2);
    if(i<filled){c.fillStyle=fillCol;c.fill();c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=.7;c.stroke();}
    else{c.fillStyle='rgba(255,255,255,.10)';c.fill();c.strokeStyle='rgba(255,255,255,.32)';c.lineWidth=.75;c.stroke();}
  }
  return req*(pw+gap)-gap;
}

function tcvDrawInfraPlate(c,o,p,cp,capT){
  if(!o||!p||cam.dist>1750)return;
  const T=o.owner>=0&&G.teams[o.owner],CT=capT>=0&&G.teams[capT];
  const isTB=!!(o.tb&&typeof TB!=='undefined'&&TB[o.tb]),isOil=!o.tb&&!o.pw;
  const kind=o.tb||(o.pw?'plant':'oil');
  const title=(isTB?TB[o.tb].name:o.pw?'Power Plant':'Oil Derrick').toUpperCase();
  const isInc=isOil||o.tb==='quarry'||o.tb==='mine';
  const rate=isInc&&!o.dead&&typeof incomeRateOf==='function'?incomeRateOf(o):0;
  const pill=o.dead?'RUINED':rate>0?'+$'+rate+'/s':o.pw||o.tb==='plant'?'+POWER':'HEALS INF';
  const subTxt=o.tb==='hosp'?'Heals Infantry & Vet Training':(o.pw||o.tb==='plant')?'Bonus Grid Power Supply':o.tb==='mine'?'High Cash & Forward Supply':o.tb==='quarry'?'Steady Cash & Forward Supply':'Steady Cash & Forward Supply';
  const col=o.dead?'#ea5a40':o.cont?'#ff6b58':CT&&cp>0?CT.color:T?T.color:isInc?'#f2c94c':o.tb==='hosp'?'#5ee39a':'#7ec8ff';
  const need=o.dead?((o.pw||o.tb)?(typeof PW_FIX!=='undefined'?PW_FIX:8):12):6;
  const pct=capT>=0&&cp>0?Math.min(1,cp/need):0;

  c.save();
  c.font='800 10.5px system-ui,sans-serif';const wTitle=c.measureText(title).width;
  c.font='700 9.5px system-ui,sans-serif';const wPill=c.measureText(pill).width+10;
  c.font='600 8.5px system-ui,sans-serif';const wSub=c.measureText(subTxt).width;
  let stTxt='',stCol=col,pipReq=0,pipFill=0;
  if(o.dead){
    if(pct>0&&CT){stTxt='REPAIRING '+Math.round(pct*100)+'%';stCol=CT.color;}
    else{stTxt=(o.pw||o.tb)?'DESTROYED · Dozer + 1 unit (8s)':'DESTROYED · 1 unit to repair (12s)';stCol='#ff9078';}
  }else if(o.cont){stTxt='CONTESTED — CLEAR ENEMIES';stCol='#ff8a78';}
  else if(pct>0&&CT){stTxt='RAISING FLAG · '+Math.round(pct*100)+'%';stCol=CT.color;pipReq=1;pipFill=1;}
  else if(!T){stTxt=o.sea?'NEED 1 SHIP · Sail in (6s)':'NEUTRAL · 6s (VEH FASTER)';stCol='#f2d06b';pipReq=1;pipFill=0;}
  else{stTxt='HELD BY '+T.F.name.toUpperCase();stCol=T.color;}

  c.font='700 8.5px system-ui,sans-serif';const wSt=c.measureText(stTxt).width+(pipReq?16:0);
  const bw=Math.max(182,Math.ceil(Math.max(36+wTitle+wPill+18,36+wSub+16,wSt+22))),bh=48;
  const bx=Math.round(p.x-bw/2),by=Math.round(p.y-bh-14);
  const border=o.dead?'rgba(234,90,64,.72)':o.cont?'rgba(255,107,88,.85)':pct>0&&CT?CT.color:T?T.color:'rgba(242,201,76,.62)';
  _tcvGlass(c,bx,by,bw,bh,6,border,p.x);

  // Accent bar on left inside card
  c.fillStyle=col;c.fillRect(bx+1,by+5,3,bh-10);
  // Flag or icon
  if(CT&&pct>.5)_tcvMiniFlag(c,CT,bx+9,by+7,20,13);
  else if(T)_tcvMiniFlag(c,T,bx+9,by+7,20,13);
  else _tcvBadgeIcon(c,kind,bx+19,by+14,col);

  c.textAlign='left';c.textBaseline='middle';
  c.font='800 10.5px system-ui,sans-serif';c.fillStyle=o.dead?'#ff9a88':'#f6f8f4';c.fillText(title,bx+34,by+11);
  c.font='600 8.5px system-ui,sans-serif';c.fillStyle='#b8cdc1';c.fillText(subTxt,bx+34,by+22.5);

  // Right value pill
  const px0=bx+bw-wPill-7,py0=by+6;
  _tcvRR(c,px0,py0,wPill,14,4);
  c.fillStyle=o.dead?'rgba(234,90,64,.22)':'rgba(242,201,76,.16)';c.fill();
  c.strokeStyle=o.dead?'rgba(234,90,64,.55)':'rgba(242,201,76,.48)';c.lineWidth=.8;c.stroke();
  c.font='700 9px system-ui,sans-serif';c.textAlign='center';c.fillStyle=o.dead?'#ffaa96':isInc?'#ffe484':'#cdeedc';c.fillText(pill,px0+wPill/2,py0+7.5);

  // Bottom status / requirement strip
  const sy=by+30,sh=14,sx=bx+7,sw=bw-14;
  _tcvRR(c,sx,sy,sw,sh,3);c.fillStyle='rgba(0,0,0,.38)';c.fill();
  if(pct>0&&CT){c.save();_tcvRR(c,sx,sy,sw,sh,3);c.clip();c.fillStyle=CT.color;c.globalAlpha=.42;c.fillRect(sx,sy,sw*pct,sh);c.restore();}
  c.strokeStyle=o.dead?'rgba(234,90,64,.45)':o.cont?'rgba(255,107,88,.65)':'rgba(255,255,255,.14)';c.lineWidth=.75;_tcvRR(c,sx+.5,sy+.5,sw-1,sh-1,3);c.stroke();
  if(pipReq){
    c.font='700 8.5px system-ui,sans-serif';const tw=c.measureText(stTxt).width,pW=9,totW=pW+6+tw,ix=Math.round(p.x-totW/2);
    _tcvPips(c,ix,sy+4,pipReq,pipFill,stCol);
    c.textAlign='left';c.fillStyle=stCol;c.fillText(stTxt,ix+pW+6,sy+7.5);
  }else{
    c.font='700 8.5px system-ui,sans-serif';c.textAlign='center';c.fillStyle=stCol;c.fillText(stTxt,p.x,sy+7.5);
  }

  // Reserve & HP mini-bars cleanly below the chevron
  let my=by+bh+8;
  if(!o.dead&&o.hp<o.max){
    const f=Math.max(0,o.hp/o.max);
    _tcvRR(c,p.x-28,my,56,5,2);c.fillStyle='rgba(0,0,0,.78)';c.fill();
    c.fillStyle=f>.5?'#74d08f':f>.25?'#e3b341':'#ea5a40';c.fillRect(p.x-27,my+1,54*f,3);my+=7;
  }
  if(o.res0&&!o.dead){
    const r=Math.max(0,o.res/o.res0);
    _tcvRR(c,p.x-28,my,56,12,3);c.fillStyle='rgba(8,13,11,.80)';c.fill();
    if(r>0){c.fillStyle=r<.2?'#ea5a40':r<.5?'#e3b341':'#c9a24a';c.fillRect(p.x-26,my+8.5,52*r,2);}
    c.font='700 8px system-ui,sans-serif';c.textAlign='center';c.fillStyle=r<=0?'#b9b2a2':'#ebe5d2';c.fillText(r<=0?'DRY':'OIL '+Math.ceil(r*100)+'%',p.x,my+5);
  }

  // Hover card for oil derricks & tech buildings
  const hov=typeof mouse!=='undefined'&&mouse&&mouse.in&&((mouse.x>=bx-8&&mouse.x<=bx+bw+8&&mouse.y>=by-8&&mouse.y<=by+bh+22)||Math.hypot(mouse.x-p.x,mouse.y-(p.y+24))<68);
  if(hov){
    const hd=(isTB?TB[o.tb].name:o.pw?'Power Plant':'Oil Derrick')+(o.dead?' — Destroyed':T?' — Held by '+T.F.name:' — Neutral');
    const reqLn=o.dead?((o.pw||o.tb)?'Repair: Construction Vehicle + 1 unit (8s, uncontested).':'Repair: Walk 1 combat unit beside it (12s, uncontested).'):(o.sea?'Capture: Sail 1 surface ship inside ring (6s, no enemies).':'Capture: Move vehicles or infantry beside it (6s inf; vehicles faster up to 2.6×).');
    const effLn=isTB?TB[o.tb].eff:(o.pw?'Supplies bonus power while held.':'Generates steady passive cash while held and acts as a forward supply point.');
    c.font='11px system-ui,sans-serif';
    const rLines=_tcvWrapLines(c,reqLn,285),eLines=_tcvWrapLines(c,effLn,285);
    c.font='800 11.5px system-ui,sans-serif';const wh=c.measureText(hd).width;
    const tw=Math.max(305,Math.ceil(wh)+44),th=32+rLines.length*14+eLines.length*14+8;
    const tx=Math.max(6,Math.min(VW-tw-6,Math.round(p.x-tw/2))),ty=Math.max(6,by-th-8);
    _tcvGlass(c,tx,ty,tw,th,6,border,null);
    if(T)_tcvMiniFlag(c,T,tx+10,ty+9,20,13);else _tcvBadgeIcon(c,kind,tx+20,ty+16,col);
    c.textAlign='left';c.textBaseline='alphabetic';
    c.font='800 11.5px system-ui,sans-serif';c.fillStyle='#fff6d6';c.fillText(hd,tx+36,ty+20);
    let yy=ty+36;
    c.font='700 10.5px system-ui,sans-serif';c.fillStyle='#ffe27a';
    for(let li=0;li<rLines.length;li++){c.fillText(rLines[li],tx+12,yy);yy+=14;}
    c.font='11px system-ui,sans-serif';c.fillStyle='#e4eee7';
    for(let li=0;li<eLines.length;li++){c.fillText(eLines[li],tx+12,yy+2);yy+=14;}
  }
  c.restore();
}

function _tcvDrawHUD(){
  if(!G||!G.tcap||!G.tcap.length||typeof hx==='undefined'||!hx||!cam)return;
  if(!TCV.p3&&typeof THREE!=='undefined')TCV.p3=new THREE.Vector3();
  if(!TCV.p3b&&typeof THREE!=='undefined')TCV.p3b=new THREE.Vector3();
  if(!TCV.p3||!TCV.p3b)return;
  const c=hx,now=performance.now()/1000;
  let hovIdx=-1,hovBox=null,hovT=null;

  // Top-center Frontline Advantage pill when any side holds strictly > 50% of settlements
  let advTm=-1,advCnt=0;
  for(let tm=0;tm<G.teams.length;tm++){const T=G.teams[tm];if(T&&T.tcAdv){advTm=tm;for(let i=0;i<G.tcap.length;i++)if(G.tcap[i].owner===tm)advCnt++;break;}}
  if(advTm>=0&&G.teams[advTm]){
    const T=G.teams[advTm],txt=(advTm===ME?'★ FRONTLINE ADVANTAGE':'★ '+T.F.name.toUpperCase()+' HOLDS MAJORITY')+'  ·  '+advCnt+'/'+G.tcap.length+' POINTS';
    c.save();c.font='700 11px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    const w=Math.ceil(c.measureText(txt).width)+26,x=Math.round(VW/2-w/2),y=(typeof SWB!=='undefined'&&SWB.disp&&SWB.disp!=='none')?92:64;
    _tcvGlass(c,x,y,w,22,11,T.color,null);
    c.fillStyle='#ffe27a';c.fillText(txt,VW/2,y+11.5);c.restore();
  }

  if(cam.dist>2600)return;
  const compactZoom=cam.dist>1400,highZoom=cam.dist>2000;
  const usedBoxes=[];
  const boxFree=(x0,y0,x1,y1)=>{for(let bi=0;bi<usedBoxes.length;bi++){const b=usedBoxes[bi];if(x0<b[2]&&x1>b[0]&&y0<b[3]&&y1>b[1])return false;}return true;};
  const addBox=(x0,y0,x1,y1)=>usedBoxes.push([x0-5,y0-5,x1+5,y1+5]);

  TCV.lastPlates.length=0;
  const order=[];
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];
    const isAct=!!(t.cont||t.locked||TCV.sel===i||(t.capTeam>=0&&t.capP>0&&t.capP<1));
    const pr=t.name==='Arab Salim'?0:(!t.isMinor?1:(isAct?2:(t.owner>=0?3:4)));
    order.push([pr,i]);
  }
  order.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  for(let oi=0;oi<order.length;oi++){
    const i=order[oi][1];
    const t=G.tcap[i],R=TC_ROLE[t.role]||TC_ROLE.market,TM=(typeof TC_TIER!=='undefined'&&TC_TIER[t.nodeType||t.tier])||{label:'Urban Sector',short:'TOWN',incMul:1,req:1,capT:15,volT:TC_VOL_T,col:'#6ae6a4'};
    const nt=t.nodeType||'town',capT=typeof tcCapTimeOf==='function'?tcCapTimeOf(t):(TM.capT||15),curPow=t.curPow|0,curTm=t.curTm!=null?t.curTm:-1,isSel=TCV.sel===i;
    const isMin=!!t.isMinor;
    const isAct=!!(t.cont||t.locked||isSel||(t.capTeam>=0&&t.capP>0&&t.capP<1));
    const T=t.owner>=0&&G.teams[t.owner],CT=t.capTeam>=0&&G.teams[t.capTeam];
    if(isMin&&!isAct){
      if(T){if(cam.dist>1900)continue;}
      else if(cam.dist>1350)continue;
    }else if(highZoom&&nt!=='town'&&!isAct)continue;
    const h0=groundH(t.x,t.y),sc=nt==='town'?1.05:nt==='outpost'?0.82:nt==='village'?(isMin?0.70:0.82):nt==='hamlet'?0.62:1.0;
    const p=toScreen0(t.x,h0+(isMin?30:46)*sc,t.y,TCV.p3);
    if(p.z>1||p.x<-180||p.x>VW+180||p.y<-110||p.y>VH+110)continue;
    const col=isSel?'#ffe484':t.cont?'#ff6b58':t.locked?'#ff9a3c':CT?CT.color:T?(t.cut?'#ff943a':T.color):R.col;
    const C=typeof ECON_TERR!=='undefined'?ECON_TERR:null;
    const base10=nt==='town'?(C?C.townDevelopment.tier1.income10s:150):(C&&C.nodes[nt]?C.nodes[nt].income10s:100);
    const inc10=T&&typeof teSectorIncome10s==='function'?teSectorIncome10s(t,T):Math.round(base10*(G.bs||1));
    const nm=t.name.toUpperCase()+(typeof SET!=='undefined'&&SET.cb&&T&&typeof cbGlyph==='function'?' '+cbGlyph(t.owner):'');
    const rate='+$'+inc10+'/10s';
    const tierBadge=nt==='outpost'?'OUTPOST':nt==='village'?'VILLAGE':nt==='hamlet'?'HAMLET':nt==='industrial_hub'?'IND HUB':nt==='landmark'?'LANDMARK':('TOWN · T'+(t.townTier||1)+(t.townTier>=3?' STRONGHOLD':t.townSpec==='logistics'?' LOGI':t.townSpec==='firebase'?' FIREBASE':''));
    const compact=(isMin&&!isAct)||(compactZoom&&(nt==='outpost'||nt==='village'||nt==='hamlet')&&!isAct);
    const spdTag=curPow>=110?(' · '+(+((curPow/100).toFixed(2)))+'×'):'';

    c.save();
    let bw,bh,bx,by;
    if(compact){
      const lbl=isMin&&!T?(t.name+' +$'+inc10):(t.name.toUpperCase()+' '+rate);
      c.font=isMin?'600 9px system-ui,sans-serif':'700 9.5px system-ui,sans-serif';
      bw=Math.max(isMin?82:106,Math.ceil(c.measureText(lbl).width)+(isMin&&!T?22:30));bh=isMin&&!T?18:20;
      bx=Math.round(p.x-bw/2);by=Math.round(p.y-bh-(isMin?5:8));
      if(isMin&&!boxFree(bx,by,bx+bw,by+bh)){c.restore();continue;}
      if(isMin&&!T)c.globalAlpha=Math.max(.38,Math.min(.92,(1350-cam.dist)/260));
      _tcvGlass(c,bx,by,bw,bh,isMin?9:10,t.owner<0?(isMin?'rgba(216,184,138,.48)':'rgba(242,201,76,.55)'):col,null);
      if(T)_tcvMiniFlag(c,T,bx+6,by+(bh-11)/2,16,11);
      else{c.fillStyle=col;c.beginPath();c.arc(bx+9,by+bh/2,isMin?2.8:3.5,0,Math.PI*2);c.fill();}
      c.textAlign='left';c.textBaseline='middle';c.fillStyle=isMin&&!T?'#efeae0':'#f4f7f2';c.fillText(lbl,bx+(T?26:17),by+bh/2+.5);
    }else{
      const upgPct=t.upgTarget>0?Math.min(100,Math.round((t.upgBp||0)/100)):0;
      let stTxt='',stCol='#f2d06b',fillPct=0,fillCol=CT?CT.color:(T?T.color:'#f2c94c');
      if(t.cont){stTxt='CONTESTED — INCOME PAUSED';stCol='#ff8a78';}
      else if(t.locked){stTxt='CLEAR ENEMY GARRISON';stCol='#ffbe6b';}
      else if(t.upgTarget>0&&T){
        stTxt=(t.upgTarget>=3?'BUILDING STRONGHOLD ':'UPGRADING T2 ')+upgPct+'%'+(t.dzBoost?' · DOZER 2×':'');
        stCol=t.dzBoost?'#ffe484':'#8ce6ff';fillPct=upgPct/100;fillCol=t.dzBoost?'#f2c94c':'#4cb8ff';
      }else if(T&&t.capP<1&&CT){
        stTxt='NEUTRALIZING · '+Math.round((1-t.capP)*100)+'%'+spdTag;stCol=CT.color;fillPct=1-t.capP;fillCol=CT.color;
      }else if(!T&&t.capP>0&&CT){
        stTxt='CAPTURING · '+Math.round(t.capP*100)+'%'+spdTag;stCol=CT.color;fillPct=t.capP;fillCol=CT.color;
      }else if(t.damaged){stTxt='DAMAGED (-50%) · SEND DOZER';stCol='#ff9a6a';}
      else if(t.cut&&T){stTxt='SUPPLY CUT · REOPEN ROAD';stCol='#ffaa55';}
      else if(!T){stTxt='NEUTRAL · CAP ('+capT+'s · VEH FASTER)';stCol='#f2d06b';}
      else{stTxt='HELD BY '+T.F.name.toUpperCase()+(nt==='town'&&t.owner===ME?' · CLICK TO DEVELOP':'');stCol=T.color;}

      c.font='800 11px system-ui,sans-serif';const w1=c.measureText(nm).width;
      c.font='700 9.5px system-ui,sans-serif';const wPill=c.measureText(rate).width+10;
      const subStr=tierBadge+(nt==='town'&&t.townTier>=2&&t.stronghold?' · '+t.stronghold.replace(/_/g,' ').toUpperCase():'');
      c.font='600 8.5px system-ui,sans-serif';const wSub=c.measureText(subStr).width;
      c.font='700 8.5px system-ui,sans-serif';const wSt=c.measureText(stTxt).width;
      bw=Math.max(198,Math.ceil(Math.max(36+w1+wPill+20,36+wSub+18,wSt+24)));bh=50;
      bx=Math.round(p.x-bw/2);by=Math.round(p.y-bh-14);

      const border=isSel?'#ffe484':t.cont?'rgba(255,107,88,.88)':t.locked?'rgba(255,154,60,.82)':t.upgTarget>0?'#6cb6ff':(CT&&t.capP>0&&t.capP<1)?CT.color:T?(t.cut?'rgba(255,148,58,.8)':T.color):'rgba(242,201,76,.65)';
      _tcvGlass(c,bx,by,bw,bh,6,border,p.x);
      if(isSel){c.save();_tcvRR(c,bx,by,bw,bh,6);c.strokeStyle='#ffe484';c.lineWidth=2;c.stroke();c.restore();}
      c.fillStyle=col;c.fillRect(bx+1,by+5,3,bh-10);

      if(T)_tcvMiniFlag(c,T,bx+9,by+7,20,13);
      else if(CT&&t.capP>.5)_tcvMiniFlag(c,CT,bx+9,by+7,20,13);
      else _tcvBadgeIcon(c,(nt==='outpost'||nt==='village'||nt==='hamlet')?'village':nt==='town'?'city':nt==='industrial_hub'?'quarry':'plant',bx+19,by+14,TM.col);

      c.textAlign='left';c.textBaseline='middle';
      c.font='800 11px system-ui,sans-serif';c.fillStyle='#f6f8f4';c.fillText(nm,bx+34,by+11.5);
      c.font='700 8.5px system-ui,sans-serif';c.fillStyle=t.townTier>=3?'#ffe27a':TM.col;c.fillText(subStr,bx+34,by+23.5);

      const px0=bx+bw-wPill-7,py0=by+6;
      _tcvRR(c,px0,py0,wPill,14,4);
      c.fillStyle=t.cont||t.damaged?'rgba(255,148,58,.20)':'rgba(242,201,76,.16)';c.fill();
      c.strokeStyle=t.cont||t.damaged?'rgba(255,148,58,.55)':'rgba(242,201,76,.48)';c.lineWidth=.8;c.stroke();
      c.font='700 9.5px system-ui,sans-serif';c.textAlign='center';c.fillStyle=t.cont||t.damaged?'#ffbe7a':'#ffe484';c.fillText(rate,px0+wPill/2,py0+7.5);

      const sx=bx+7,sy=by+31,sw=bw-14,sh=14.5;
      _tcvRR(c,sx,sy,sw,sh,3);c.fillStyle='rgba(0,0,0,.40)';c.fill();
      if(fillPct>0){c.save();_tcvRR(c,sx,sy,sw,sh,3);c.clip();c.fillStyle=fillCol;c.globalAlpha=.46;c.fillRect(sx,sy,sw*Math.min(1,fillPct),sh);c.restore();}
      _tcvRR(c,sx+.5,sy+.5,sw-1,sh-1,3);c.strokeStyle=t.cont?'rgba(255,107,88,.68)':t.dzBoost?'#ffe484':'rgba(255,255,255,.15)';c.lineWidth=.75;c.stroke();
      c.font='700 8.5px system-ui,sans-serif';c.textAlign='center';c.fillStyle=stCol;c.fillText(stTxt,p.x,sy+7.8);
    }
    TCV.lastPlates.push({i,bx,by,bw,bh,px:p.x,py:p.y});
    addBox(bx,by,bx+bw,by+bh+6);

    if(typeof mouse!=='undefined'&&mouse&&mouse.in){
      const hit=(mouse.x>=bx-8&&mouse.x<=bx+bw+8&&mouse.y>=by-8&&mouse.y<=by+bh+(isMin?8:22))||Math.hypot(mouse.x-p.x,mouse.y-(p.y+(isMin?14:26)))<(isMin?36:68);
      if(hit){hovIdx=i;hovT=t;hovBox={bx,by,bw,bh,p,col,R,TM,T,effInc:inc10,req:1,capT,curPow,curTm};}
    }
    c.restore();
  }

  // Google Maps Zoom-Progressive Cartography Layer (geo water/ridge labels, highway route shields, micro-villages/landmarks)
  const M=G.map;
  let hovMicro=null;
  if(M){
    // Geographic water & region labels (visible when zoomed out past 680)
    if(cam.dist>680&&M.geoLabels&&M.geoLabels.length){
      c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
      for(let i=0;i<M.geoLabels.length;i++){
        const g=M.geoLabels[i],h0=groundH(g.x,g.y);
        const p=toScreen0(g.x,h0+(g.kind==='r'?28:4),g.y,TCV.p3);
        if(p.z>1||p.x<-140||p.x>VW+140||p.y<-40||p.y>VH+40)continue;
        if(g.kind==='w'){
          c.font='italic 600 12px system-ui,sans-serif';
          const tw=c.measureText(g.label).width;
          if(!boxFree(p.x-tw/2,p.y-8,p.x+tw/2,p.y+8))continue;
          c.lineWidth=3;c.strokeStyle='rgba(6,16,24,.75)';c.strokeText(g.label,p.x,p.y);
          c.fillStyle='rgba(155,212,248,.78)';c.fillText(g.label,p.x,p.y);
          addBox(p.x-tw/2,p.y-8,p.x+tw/2,p.y+8);
        }else{
          const txt=g.label.split('').join(' ');
          c.font='700 10.5px system-ui,sans-serif';
          const tw=c.measureText(txt).width;
          if(!boxFree(p.x-tw/2,p.y-7,p.x+tw/2,p.y+7))continue;
          c.lineWidth=2.8;c.strokeStyle='rgba(14,16,12,.68)';c.strokeText(txt,p.x,p.y);
          c.fillStyle='rgba(232,226,208,.68)';c.fillText(txt,p.x,p.y);
          addBox(p.x-tw/2,p.y-7,p.x+tw/2,p.y+7);
        }
      }
      c.restore();
    }

    // Highway route shields (region-authentic Interstate / Autobahn / Gulf / Levant pill badges)
    if(cam.dist>=700&&cam.dist<=2500&&M.hwyShields&&M.hwyShields.length){
      const st=(M.gmMeta&&M.gmMeta.style)||'mideast';
      c.save();c.font='700 9.5px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<M.hwyShields.length;i++){
        const s=M.hwyShields[i],h0=groundH(s.x,s.y);
        const p=toScreen0(s.x,h0+6,s.y,TCV.p3);
        if(p.z>1||p.x<-40||p.x>VW+40||p.y<-20||p.y>VH+20)continue;
        const pw=Math.max(26,Math.ceil(c.measureText(s.code).width)+10),ph=15;
        const x0=Math.round(p.x-pw/2),y0=Math.round(p.y-ph/2);
        if(!boxFree(x0,y0,x0+pw,y0+ph))continue;
        const isEuY=st==='europe'&&/^B\d/i.test(s.code);
        const bg=st==='america'?'#1c4c8c':(st==='europe'&&!isEuY)?'#1a5496':isEuY?'#e4be36':(st==='russia'||st==='gulfcity')?'#1a548e':'#1b6e3c';
        const fg=isEuY?'#181c20':'#ffffff';
        const bd=isEuY?'#181c20':'#eaf6ee';
        c.fillStyle=bg;_tcvRR(c,x0,y0,pw,ph,4);c.fill();
        if(st==='america'){
          c.save();_tcvRR(c,x0,y0,pw,ph,4);c.clip();
          c.fillStyle='#b82c2c';c.fillRect(x0,y0,pw,3.5);
          c.restore();
        }
        c.strokeStyle=bd;c.lineWidth=1;_tcvRR(c,x0,y0,pw,ph,4);c.stroke();
        c.fillStyle=fg;c.fillText(s.code,p.x,p.y+(st==='america'?1.6:.5));
        addBox(x0,y0,x0+pw,y0+ph);
      }
      c.restore();
    }

    // Rotated Google Street Maps road & highway names aligned along road angles (close zoom)
    if(cam.dist<1450&&M.streetLabels&&M.streetLabels.length){
      c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
      let drawn=0;
      for(let i=0;i<M.streetLabels.length&&drawn<10;i++){
        const sl=M.streetLabels[i];
        if(sl.tier===2&&cam.dist>980)continue;
        if(sl.tier<=1&&cam.dist>640)continue;
        const h0=groundH(sl.x,sl.y);
        const p1=toScreen0(sl.x-sl.dx*22,h0+2,sl.y-sl.dy*22,TCV.p3);
        const p2=toScreen0(sl.x+sl.dx*22,h0+2,sl.y+sl.dy*22,TCV.p3b);
        if(p1.z>1||p2.z>1)continue;
        const mx=(p1.x+p2.x)*0.5,my=(p1.y+p2.y)*0.5;
        if(mx<24||mx>VW-24||my<24||my>VH-24)continue;
        const dx=p2.x-p1.x,dy=p2.y-p1.y;
        if(Math.hypot(dx,dy)<6)continue;
        let ang=Math.atan2(dy,dx);
        if(ang>Math.PI*0.5)ang-=Math.PI;
        else if(ang<-Math.PI*0.5)ang+=Math.PI;
        c.font=sl.tier>=3?'700 9.5px system-ui,sans-serif':sl.tier===2?'600 9px system-ui,sans-serif':'600 8.5px system-ui,sans-serif';
        const tw=c.measureText(sl.name).width;
        const ca=Math.abs(Math.cos(ang)),sa=Math.abs(Math.sin(ang));
        const bw=ca*tw+sa*12,bh=sa*tw+ca*12;
        if(!boxFree(mx-bw*0.5,my-bh*0.5,mx+bw*0.5,my+bh*0.5))continue;
        const lim=sl.tier>=3?1450:sl.tier===2?980:640;
        const alpha=Math.max(0.28,Math.min(0.95,(lim-cam.dist)/240));
        addBox(mx-bw*0.5,my-bh*0.5,mx+bw*0.5,my+bh*0.5);
        c.save();c.translate(mx,my);c.rotate(ang);c.globalAlpha=alpha;
        c.lineWidth=3.2;c.strokeStyle='rgba(8,14,16,.88)';c.strokeText(sl.name,0,0);
        c.fillStyle=sl.tier>=3?'#fff0c4':sl.tier===2?'#f0f5f2':'#dfe6de';c.fillText(sl.name,0,0);
        c.restore();drawn++;
      }
      c.restore();
    }

    // Micro-villages, districts & landmarks (fade in smoothly as you zoom closer!)
    if(cam.dist<1600&&M.microPlaces&&M.microPlaces.length){
      const vAlpha=Math.max(.25,Math.min(1,(1300-cam.dist)/260));
      c.save();c.textAlign='center';c.textBaseline='bottom';c.lineJoin='round';
      for(let i=0;i<M.microPlaces.length;i++){
        const mp=M.microPlaces[i],isV=mp.kind==='v';
        if(mp._capTi>=0)continue;
        if(isV&&cam.dist>=1300)continue;
        const h0=groundH(mp.x,mp.y),p=toScreen0(mp.x,h0+12,mp.y,TCV.p3);
        if(p.z>1||p.x<-80||p.x>VW+80||p.y<-30||p.y>VH+30)continue;
        c.globalAlpha=isV?vAlpha:1;
        c.font=isV?'600 9.5px system-ui,sans-serif':'600 10px system-ui,sans-serif';
        const tw=c.measureText(mp.name).width,ly=p.y-6;
        const x0=p.x-tw/2,x1=p.x+tw/2,y0=ly-11,y1=p.y+4;
        if(!boxFree(x0,y0,x1,y1))continue;
        if(mp.kind==='l'){
          c.fillStyle='#f2c94c';c.strokeStyle='#15181a';c.lineWidth=1;
          c.beginPath();c.moveTo(p.x,p.y-4);c.lineTo(p.x+4,p.y);c.lineTo(p.x,p.y+4);c.lineTo(p.x-4,p.y);c.closePath();c.fill();c.stroke();
        }else{
          c.fillStyle=mp.kind==='d'?'#d8e2dc':'#dfd9cc';c.strokeStyle='#ffffff';c.lineWidth=1.1;
          c.beginPath();c.arc(p.x,p.y,mp.kind==='d'?3.0:2.6,0,Math.PI*2);c.fill();c.stroke();
        }
        c.lineWidth=2.6;c.strokeStyle='rgba(8,14,12,.86)';c.strokeText(mp.name,p.x,ly);
        c.fillStyle=mp.kind==='l'?'#ffe89c':mp.kind==='d'?'#f6faf6':'#eef2ea';c.fillText(mp.name,p.x,ly);
        addBox(x0,y0,x1,y1);
        if(hovIdx<0&&typeof mouse!=='undefined'&&mouse&&mouse.in){
          if(Math.hypot(mouse.x-p.x,mouse.y-p.y)<20||(mouse.x>=x0-4&&mouse.x<=x1+4&&mouse.y>=y0-2&&mouse.y<=p.y+5)){
            hovMicro={mp,px:p.x,py:ly};
          }
        }
      }
      c.restore();
    }
  }

  // Rich intuitive hover explanation card drawn last so it stays above all plates
  if(hovIdx>=0&&hovT&&hovBox){
    const {by,p,col,R,TM,T,effInc,req,capT,curPow}=hovBox;
    c.save();c.textAlign='left';c.textBaseline='alphabetic';
    const hd=hovT.name+' — '+TM.label+' · '+R.name;
    let geoTag='';
    if(M&&M.gmTopo){
      const elTxt=typeof gmMetersAt==='function'?'Elev '+gmMetersAt(M,hovT.x,hovT.y)+' m':'';
      let dTxt='';
      if(typeof gmKmDist==='function'&&typeof G!=='undefined'&&G.ents){
        let bd=1e18;for(let j=0;j<G.ents.length;j++){const e=G.ents[j];if(!e.dead&&e.isB&&e.kind==='hq'&&e.team===ME){const d=Math.hypot(e.x-hovT.x,e.y-hovT.y);if(d<bd)bd=d;}}
        if(bd<1e17)dTxt=gmKmDist(M,bd)+' from HQ';
      }
      geoTag=[elTxt,dTxt].filter(Boolean).join(' · ');
    }
    const noteLn=[hovT.note||'',geoTag].filter(Boolean).join('  ·  ');
    const owLine=T?('Held by '+T.F.name+' · '+(hovT.cont?'Contested (Income Paused)':hovT.cut?'Supply Cut':'Connected to HQ')+' · +$'+effInc+'/10s'):'Neutral — Move vehicles or infantry inside ring to capture (vehicles faster).';
    const reqLine='Capture ('+capT+'s inf): APC 1.75× (loaded up to 2.2×) · Tank 1.6× · Recon 1.45× · Combined arms +20% (max 2.75×).';
    c.font='11px system-ui,sans-serif';
    const reqWrapped=_tcvWrapLines(c,reqLine,315);
    const descLn=_tcvWrapLines(c,(TM.blur?TM.blur+' ':'')+R.desc,315);
    let tip=hovT.nodeType==='town'?'Click flag to develop Tier 2 (Logistics Hub / Forward Firebase) or Tier 3 Stronghold, or trigger town abilities.':'Click flag to inspect sector details.';
    if(hovT.locked)tip='Locked: Enemy infantry garrisoned in buildings block capture until cleared.';
    else if(hovT.damaged)tip='Damaged: Send a Dozer/Engineer here to repair structures and cut upgrade time in half.';
    else if(hovT.nodeType==='town'&&hovT.townTier>=3)tip='Tier 3 Stronghold — Plunder if neutralized: +$300 (+$50 disruption), downgrades to Tier 2.';
    else if(hovT.nodeType==='town'&&hovT.townTier===2)tip='Tier 2 Town — Plunder if neutralized: +$150 (+$50 disruption), downgrades to Tier 1.';
    else if(hovT.nodeType==='village'||hovT.nodeType==='hamlet')tip='Minor settlement — Neutralizing pays +$25 disruption cash. Vehicles capture faster than infantry.';
    else if(!hovT.firstCap&&(hovT.nodeType==='town'||hovT.nodeType==='industrial_hub'))tip='First capture pays an instant +$100 bounty.';
    const tipLn=_tcvWrapLines(c,tip,315);

    c.font='800 12px system-ui,sans-serif';const wHd=c.measureText(hd).width+32;
    c.font='700 10.5px system-ui,sans-serif';const wOw=c.measureText(owLine).width;
    c.font='600 9.5px system-ui,sans-serif';const wNt=noteLn?c.measureText(noteLn).width:0;
    const nOff=noteLn?13:0;
    const tw=Math.max(332,Math.ceil(Math.max(wHd,wOw,wNt))+26);
    const th=44+nOff+reqWrapped.length*14+descLn.length*14+tipLn.length*13+8;
    const tx=Math.max(6,Math.min(VW-tw-6,Math.round(p.x-tw/2)));
    const ty=Math.max(6,by-th-8);

    _tcvGlass(c,tx,ty,tw,th,7,col,null);
    c.fillStyle=col;c.fillRect(tx+1,ty+6,3.5,th-12);
    if(T)_tcvMiniFlag(c,T,tx+11,ty+8,20,13);else _tcvBadgeIcon(c,hovT.tier||'town',tx+21,ty+15,TM.col);
    c.font='800 12px system-ui,sans-serif';c.fillStyle='#fff6d6';c.fillText(hd,tx+37,ty+19);
    if(noteLn){c.font='600 9.5px system-ui,sans-serif';c.fillStyle='#bcd6c8';c.fillText(noteLn,tx+12,ty+31);}
    c.font='700 10.5px system-ui,sans-serif';c.fillStyle=T?T.color:'#f2c94c';c.fillText(owLine,tx+12,ty+33+nOff);
    let yy=ty+48+nOff;
    c.font='700 10.5px system-ui,sans-serif';c.fillStyle='#ffe488';
    for(let li=0;li<reqWrapped.length;li++){c.fillText(reqWrapped[li],tx+12,yy);yy+=14;}
    c.font='11px system-ui,sans-serif';c.fillStyle='#e5efe8';
    for(let li=0;li<descLn.length;li++){c.fillText(descLn[li],tx+12,yy+1);yy+=14;}
    c.font='italic 10px system-ui,sans-serif';c.fillStyle='#a8d0ba';
    for(let li=0;li<tipLn.length;li++){c.fillText(tipLn[li],tx+12,yy+3);yy+=13;}
    c.restore();
    void now;
  }else if(hovMicro){
    const {mp,px,py}=hovMicro;
    const kindLbl=mp.kind==='l'?'Landmark':mp.kind==='d'?'District':'Village';
    const elSub=(M&&M.gmTopo&&typeof gmMetersAt==='function')?' · Elev '+gmMetersAt(M,mp.x,mp.y)+' m':'';
    const l1=mp.name+' · '+kindLbl,l2=(mp.sub||'Local Area')+elSub;
    c.save();c.textAlign='left';c.textBaseline='alphabetic';
    c.font='700 11px system-ui,sans-serif';const w1=c.measureText(l1).width;
    c.font='600 9.5px system-ui,sans-serif';const w2=c.measureText(l2).width;
    const tw=Math.max(136,Math.ceil(Math.max(w1,w2))+20),th=32;
    const tx=Math.max(6,Math.min(VW-tw-6,Math.round(px-tw/2))),ty=Math.max(6,Math.round(py-th-10));
    const accent=mp.kind==='l'?'#f2c94c':'#c8d8cf';
    _tcvGlass(c,tx,ty,tw,th,5,accent,null);
    c.fillStyle=accent;c.fillRect(tx+1,ty+5,2.5,th-10);
    c.font='700 11px system-ui,sans-serif';c.fillStyle='#f8f9f4';c.fillText(l1,tx+9,ty+13);
    c.font='600 9.5px system-ui,sans-serif';c.fillStyle='#b6cec0';c.fillText(l2,tx+9,ty+25);
    c.restore();
  }

  // Google Maps live dynamic scale bar, elevation, GPS coords & terrain readout (bottom-left above #side)
  if(M&&M.gmTopo&&typeof screenToWorld==='function'&&typeof gmMetersAt==='function'){
    const tp=M.gmTopo;
    const ck=cam.x.toFixed(1)+'|'+cam.y.toFixed(1)+'|'+cam.dist.toFixed(1)+'|'+((cam.yaw||0).toFixed(3))+'|'+((cam.pitch||0).toFixed(3))+'|'+VW+'|'+VH;
    if(TCV.sck!==ck){
      TCV.sck=ck;
      const wL=screenToWorld(VW*0.5-60,VH*0.5),wR=screenToWorld(VW*0.5+60,VH*0.5);
      let pxPerKm=30;
      if(wL&&wR){const dW=Math.hypot(wR.x-wL.x,wR.y-wL.y);const km=(dW/Math.max(1,MAPW))*(tp.km||40);if(km>0.001)pxPerKm=120/km;}
      const steps=[0.1,0.2,0.5,1,2,5,10,20,50];
      let bestK=1;
      for(let si=0;si<steps.length;si++){const px=steps[si]*pxPerKm;bestK=steps[si];if(px>=54&&px<=122)break;if(px>122)break;}
      TCV.scPx=Math.max(36,Math.min(126,Math.round(bestK*pxPerKm)));
      TCV.scLbl=bestK<1?Math.round(bestK*1000)+' m':bestK+' km';
    }
    const sd=(typeof document!=='undefined'&&document.getElementById('side'))||null;
    const gbH=(sd&&sd.classList.contains('min'))?26:Math.min(226,Math.max(176,VH*0.20));
    const py=Math.round(VH-gbH-34);
    if(py>50&&!(VW<=760||VH<=520||(typeof TOUCHUI!=='undefined'&&TOUCHUI))){
      let wx=cam.x,wy=cam.y;
      if(typeof mouse!=='undefined'&&mouse&&mouse.in){
        const mw=screenToWorld(mouse.x,mouse.y);
        if(mw&&mw.x>=0&&mw.y>=0&&mw.x<=MAPW&&mw.y<=MAPH){wx=mw.x;wy=mw.y;}
      }
      const elTxt='Elev '+gmMetersAt(M,wx,wy)+' m';
      const coTxt=gmCoordsAt(M,wx,wy);
      const tgTxt=gmTerrainTag(M,wx,wy);
      const metaStr=elTxt+'  ·  '+coTxt+(tgTxt?'  ·  '+tgTxt:'');
      c.save();c.font='600 10px system-ui,sans-serif';
      const sw=TCV.scPx||72,lbl=TCV.scLbl||'2 km';
      const lw=Math.ceil(c.measureText(lbl).width);
      const mw=Math.ceil(c.measureText(metaStr).width);
      const bw=Math.min(VW-24,sw+lw+mw+34),bh=22,bx=12;
      _tcvGlass(c,bx,py,bw,bh,5,'rgba(195,222,208,.28)',null);
      const bx0=bx+8,by0=py+13;
      c.strokeStyle='#eef4f0';c.lineWidth=1.6;
      c.beginPath();c.moveTo(bx0,by0-4);c.lineTo(bx0,by0);c.lineTo(bx0+sw,by0);c.lineTo(bx0+sw,by0-4);c.stroke();
      c.textAlign='left';c.textBaseline='middle';
      c.fillStyle='#ffe89c';c.fillText(lbl,bx0+sw+6,py+11.5);
      c.fillStyle='rgba(255,255,255,.22)';c.fillRect(bx0+sw+lw+12,py+5,1,12);
      c.fillStyle='#dcebe2';c.fillText(metaStr,bx0+sw+lw+19,py+11.5,Math.max(40,bw-(sw+lw+32)));
      c.restore();
    }
  }
}

function tcvDrawMini(c,sx,sy){
  if(!G||!G.tcap||!G.tcap.length||!c)return;
  c.save();
  // Clean thin supply links drawn underneath all settlement badges, bases, and units
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i];if(t.owner<0)continue;
    let tx=null,ty=null;
    if(t.linkTo>=0&&G.tcap[t.linkTo]){tx=G.tcap[t.linkTo].x;ty=G.tcap[t.linkTo].y;}
    else{
      let bd=1e18;
      for(let j=0;j<G.ents.length;j++){const e=G.ents[j];if(e.dead||!e.isB||e.kind!=='hq'||e.built<1||!ally(e.team,t.owner))continue;const d=Math.hypot(e.x-t.x,e.y-t.y);if(d<bd){bd=d;tx=e.x;ty=e.y;}}
    }
    if(tx==null)continue;
    const T=G.teams[t.owner];
    c.strokeStyle=t.cut?'#ff8a3c':(T&&T.color)||'#f2c94c';
    c.lineWidth=t.isMinor?0.7:1.1;
    c.globalAlpha=t.cut?.72:(t.isMinor?.25:.36);
    if(t.cut)c.setLineDash([3,3]);else c.setLineDash([]);
    c.beginPath();c.moveTo(t.x*sx,t.y*sy);c.lineTo(tx*sx,ty*sy);c.stroke();
  }
  c.setLineDash([]);c.globalAlpha=1;
  // Distinct minimap icons by nodeType with Town Tier pips
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i],x=t.x*sx,y=t.y*sy,T=t.owner>=0&&G.teams[t.owner];
    const nt=t.nodeType||'town',tier=t.townTier||1,isSel=TCV.sel===i,isMin=!!t.isMinor;
    const fill=T?T.color:(isMin?'#d8d2c2':'#dfe4dc'),ink=T?'#ffffff':'#18201c';
    const rad=nt==='town'?(tier>=3?7.0:tier===2?6.2:5.4):nt==='outpost'?4.6:(nt==='village'&&!isMin)?4.4:isMin?2.6:5.6;
    if(isSel){c.strokeStyle='#ffe484';c.lineWidth=1.8;c.beginPath();c.arc(x,y,rad+3.4,0,6.2832);c.stroke();}
    if(t.cont){c.strokeStyle='#ff5a40';c.lineWidth=isMin?1.3:1.6;c.beginPath();c.arc(x,y,rad+2.4,0,6.2832);c.stroke();}
    else if(t.capP>0&&t.capP<1){c.strokeStyle=t.capTeam>=0&&G.teams[t.capTeam]?G.teams[t.capTeam].color:'#fff';c.lineWidth=isMin?1.4:1.7;c.beginPath();c.arc(x,y,rad+2.3,-1.5708,-1.5708+6.2832*Math.min(1,t.capP));c.stroke();}
    c.fillStyle=fill;c.strokeStyle=(nt==='town'&&tier>=3)||nt==='landmark'?'#ffe07a':'#090e0c';c.lineWidth=isMin?1.0:1.5;
    if(isMin){
      c.beginPath();c.arc(x,y,rad,0,6.2832);c.fill();c.stroke();
    }else if(nt==='village'){
      // Pentagon house dot: primary Village (e.g., Arab Salim, Qana, Khiam)
      c.beginPath();c.moveTo(x,y-rad);c.lineTo(x+rad,y-rad*.15);c.lineTo(x+rad*.72,y+rad);c.lineTo(x-rad*.72,y+rad);c.lineTo(x-rad,y-rad*.15);c.closePath();
      c.fill();c.stroke();
    }else if(nt==='outpost'){
      // Diamond: Crossroads Outpost
      c.beginPath();c.moveTo(x,y-rad);c.lineTo(x+rad,y);c.lineTo(x,y+rad);c.lineTo(x-rad,y);c.closePath();
      c.fill();c.stroke();
    }else if(nt==='industrial_hub'){
      // Rounded square: Industrial Hub
      _tcvRR(c,x-rad,y-rad,rad*2,rad*2,2);c.fill();c.stroke();
      c.fillStyle=ink;c.fillRect(x-2.4,y-1.6,4.8,3.2);
    }else if(nt==='landmark'){
      // Gold-rimmed hexagon with star: Strategic Landmark
      c.beginPath();for(let k=0;k<6;k++){const a=-1.5708+k*1.0472;if(k)c.lineTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad);else c.moveTo(x+Math.cos(a)*rad,y+Math.sin(a)*rad);}c.closePath();
      c.fill();c.stroke();
      c.fillStyle=ink;if(typeof _mmStar==='function'){_mmStar(c,x,y,3.2,1.4);c.fill();}
    }else{
      // Circle: Urban Sector Town (+ gold ring at Tier 3)
      c.beginPath();c.arc(x,y,rad,0,6.2832);c.fill();
      if(tier>=3){c.strokeStyle='#090e0c';c.lineWidth=2.5;c.stroke();c.strokeStyle='#ffe07a';c.lineWidth=1.2;c.stroke();}
      else c.stroke();
      c.fillStyle=ink;
      if(tier>=3&&typeof _mmStar==='function'){_mmStar(c,x,y,3.5,1.5);c.fill();}
      else if(t.townSpec==='firebase'){c.fillRect(x-2.2,y-.7,4.4,1.4);c.fillRect(x-.7,y-2.2,1.4,4.4);}
      else if(t.townSpec==='logistics'){c.font='900 7px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('$',x,y+.4);}
      // Tier I / II / III gold pips above owned town
      if(T){
        const pg=3.0,pw=2.0,ox=x-((tier-1)*pg)/2;
        for(let pi=0;pi<tier;pi++){
          c.fillStyle='#ffe07a';c.fillRect(ox+pi*pg-pw/2,y-rad-3.4,pw,2.0);
        }
      }
    }
    if(t.cut){c.strokeStyle='#ff4828';c.lineWidth=isMin?1.0:1.3;c.setLineDash([2.5,2]);c.beginPath();c.arc(x,y,rad+2.2,0,6.2832);c.stroke();c.setLineDash([]);}
  }
  // Compact real-world Google Maps scale bar bottom-left of minimap (opposite bottom-right GRID / CONTACTS readout)
  if(G.map&&G.map.gmTopo&&typeof mm!=='undefined'&&mm){
    const tp=G.map.gmTopo,kmW=tp.km||40,pxPerKm=(MAPW*sx)/kmW;
    const steps=[2,5,10,20,50];let sk=10;
    for(let i=0;i<steps.length;i++){sk=steps[i];if(sk*pxPerKm>=28&&sk*pxPerKm<=64)break;}
    const barW=Math.max(20,Math.min(68,Math.round(sk*pxPerKm))),yB=mm.height-5,xB=6,lbl=sk+' km';
    c.font='700 8px IBM Plex Mono, monospace';
    const lw=Math.ceil(c.measureText(lbl).width);
    c.fillStyle='rgba(5,8,7,.72)';c.fillRect(xB-2,mm.height-15,barW+lw+10,13);
    c.strokeStyle='#dcebe2';c.lineWidth=1.2;
    c.beginPath();c.moveTo(xB,yB-3);c.lineTo(xB,yB);c.lineTo(xB+barW,yB);c.lineTo(xB+barW,yB-3);c.stroke();
    c.fillStyle='#ffe89c';c.textAlign='left';c.textBaseline='alphabetic';c.fillText(lbl,xB+barW+4,yB);
  }
  c.textAlign='left';c.textBaseline='alphabetic';
  c.restore();
}
function _tcvDrawMini(){}
function tePickTown(sx,sy){
  if(!G||!G.tcap||!G.tcap.length)return -1;
  const plates=TCV.lastPlates||[];
  for(let k=plates.length-1;k>=0;k--){
    const p=plates[k];
    if(sx>=p.bx-4&&sx<=p.bx+p.bw+4&&sy>=p.by-4&&sy<=p.by+p.bh+4)return p.i;
    if(Math.hypot(sx-p.px,sy-(p.py+20))<=38)return p.i;
  }
  return -1;
}

function _tcvHook(){
  if(TCV.hooked)return;TCV.hooked=1;
  if(typeof buildWorld==='function'){const _bw=buildWorld;buildWorld=function(){const r=_bw.apply(this,arguments);try{_tcvEnsure();}catch(_){}return r;};}
  if(typeof syncScene==='function'){const _ss=syncScene;syncScene=function(dt){_ss.apply(this,arguments);try{_tcvSync();}catch(_){}};}
  if(typeof drawHUD==='function'){const _dh=drawHUD;drawHUD=function(){_dh.apply(this,arguments);try{_tcvDrawHUD();}catch(_){}};}
}
_tcvHook();

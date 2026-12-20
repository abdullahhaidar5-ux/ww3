/* ===== Battle Town Monuments, Supply Lines, Intuitive Hovering Explanations & Minimap Markers =====
   View-only layer (zero sim writes, zero Math.random, zero getBoundingClientRect per frame).
   Wraps syncScene, drawHUD, and drawMini once. Uses Bld() B.box/B.cyl/B.cone (never B.rbox). */

const TCV={G:null,v:-1,grps:[],line:null,lineMat:null,hooked:0,ringGeo:null,flagGeo:null,monGeos:{},mastGeo:null,p3:null,hov:-1};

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
  TCV.line=null;TCV.v=-1;TCV.hov=-1;
}

function _tcvMonGeo(role){
  const rk=TC_ROLE[role]?role:'market';
  if(TCV.monGeos[rk])return TCV.monGeos[rk];
  const B=Bld(),R=TC_ROLE[rk]||TC_ROLE.market,st='#8e8b82',dk='#393d38';
  B.cyl(24,27,1.4,12,0,.7,0,st);
  B.cyl(.65,.85,34,6,0,17,0,'#c6cbd0');
  B.box(4,1.6,4,0,1.6,0,dk);
  if(rk==='market'){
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

function _tcvBuildTown(t){
  const grp=new THREE.Group(),y0=groundH(t.x,t.y);
  grp.position.set(t.x,y0,t.y);
  let mast=null;
  const sc=t.tier==='city'?1.2:t.tier==='suburb'?1.0:t.tier==='village'?0.78:0.92;
  if(typeof Bld==='function'&&typeof mesh==='function'){
    const g=_tcvMonGeo(t.role);
    if(g){const m=mesh(g);m.scale.set(sc,sc,sc);m.userData.noRig=1;m.userData.noDecal=1;m.castShadow=false;m.receiveShadow=true;grp.add(m);}
    const mg=_tcvMastGeo();
    if(mg){mast=mesh(mg);mast.scale.set(sc,sc,sc);mast.userData.noRig=1;mast.userData.noDecal=1;mast.visible=false;grp.add(mast);}
  }
  // Ground capture perimeter ring scaled to settlement capture radius
  if(!TCV.ringGeo)TCV.ringGeo=new THREE.RingGeometry(89,95,40).rotateX(-Math.PI/2);
  const rMat=new THREE.MeshBasicMaterial({color:0xf2c94c,transparent:true,opacity:.48,side:THREE.DoubleSide,depthWrite:false});
  const ring=new THREE.Mesh(TCV.ringGeo,rMat),rSc=(t.capR||95)/95;ring.scale.set(rSc,1,rSc);ring.position.y=1.8;ring.renderOrder=2;grp.add(ring);
  // Sliding team flag on steel pole
  if(!TCV.flagGeo)TCV.flagGeo=new THREE.BoxGeometry(12,6.5,.45);
  const fMat=new THREE.MeshBasicMaterial({color:0xe5dfd0});
  const flag=new THREE.Mesh(TCV.flagGeo,fMat);flag.position.set(6.2*sc,10*sc,0);grp.add(flag);
  if(typeof SCN!=='undefined'&&SCN)SCN.add(grp);
  return {grp,ring,rMat,flag,fMat,mast,sc,col:'',fCol:''};
}

function _tcvEnsure(){
  if(!G||!G.tcap||!G.tcap.length||typeof SCN==='undefined'||!SCN)return;
  if(TCV.G===G)return;
  _tcvClear();TCV.G=G;
  for(let i=0;i<G.tcap.length;i++)TCV.grps.push(_tcvBuildTown(G.tcap[i]));
  TCV.v=G.tcapV|0;_tcvSyncLines();
}

const TC_LINE_MAX=192;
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
  const now=performance.now()/1000;
  for(let i=0;i<G.tcap.length&&i<TCV.grps.length;i++){
    const t=G.tcap[i],v=TCV.grps[i],T=t.owner>=0&&G.teams[t.owner],CT=t.capTeam>=0&&G.teams[t.capTeam];
    const rc=t.cont?'#ff6b58':t.locked?'#ff9a3c':CT?CT.color:T?(t.cut?'#ff943a':T.color):(TC_ROLE[t.role]||TC_ROLE.market).col;
    if(v.col!==rc){v.col=rc;v.rMat.color.set(rc);}
    v.rMat.opacity=(t.cont||t.capP>0)?(.45+.35*Math.abs(Math.sin(now*4.5))):.36;
    const fc=T?T.color:CT?CT.color:'#d9d2c0';
    if(v.fCol!==fc){v.fCol=fc;v.fMat.color.set(fc);}
    const sc=v.sc||1,fy=(T?(t.capP>0?30-t.capP*18:30):(CT?9+t.capP*21:10))*sc;
    v.flag.position.y=fy;
    v.flag.rotation.y=Math.sin(now*2.8+i)*.22;
    if(v.mast){const showMast=!!(T&&!t.cut&&typeof FFL_BLOC!=='undefined'&&FFL_BLOC[T.fac]!=='RES');v.mast.visible=showMast;}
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

function _tcvDrawHUD(){
  if(!G||!G.tcap||!G.tcap.length||typeof hx==='undefined'||!hx||!cam)return;
  if(!TCV.p3&&typeof THREE!=='undefined')TCV.p3=new THREE.Vector3();
  if(!TCV.p3)return;
  const c=hx,now=performance.now()/1000;
  let hovIdx=-1,hovBox=null,hovT=null;

  // Top-center Frontline Advantage pill when any side holds strictly > 50% of settlements
  let advTm=-1,advCnt=0;
  for(let tm=0;tm<G.teams.length;tm++){const T=G.teams[tm];if(T&&T.tcAdv){advTm=tm;for(let i=0;i<G.tcap.length;i++)if(G.tcap[i].owner===tm)advCnt++;break;}}
  if(advTm>=0&&G.teams[advTm]){
    const T=G.teams[advTm],txt=(advTm===ME?'★ FRONTLINE ADVANTAGE':'★ '+T.F.name.toUpperCase()+' HOLDS MAJORITY')+'  ·  '+advCnt+'/'+G.tcap.length+' POINTS';
    c.save();c.font='700 11px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
    const w=Math.ceil(c.measureText(txt).width)+24,x=Math.round(VW/2-w/2),y=(typeof SWB!=='undefined'&&SWB.disp&&SWB.disp!=='none')?92:64;
    c.fillStyle='rgba(8,14,12,.84)';c.fillRect(x,y,w,21);
    c.strokeStyle=T.color;c.lineWidth=1;c.strokeRect(x+.5,y+.5,w-1,20);
    c.fillStyle='#ffe27a';c.fillText(txt,VW/2,y+11);c.restore();
  }

  if(cam.dist>2600)return;
  const compactZoom=cam.dist>1400,highZoom=cam.dist>2000;
  const usedBoxes=[];
  const boxFree=(x0,y0,x1,y1)=>{for(let bi=0;bi<usedBoxes.length;bi++){const b=usedBoxes[bi];if(x0<b[2]&&x1>b[0]&&y0<b[3]&&y1>b[1])return false;}return true;};
  const addBox=(x0,y0,x1,y1)=>usedBoxes.push([x0-5,y0-5,x1+5,y1+5]);

  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i],R=TC_ROLE[t.role]||TC_ROLE.market,TM=(typeof TC_TIER!=='undefined'&&TC_TIER[t.tier])||{label:'Town',short:'TOWN',incMul:1,volT:TC_VOL_T,col:'#6ae6a4'};
    if(highZoom&&t.tier!=='city'&&!t.cont&&!t.locked&&!(t.capP>0))continue;
    const h0=groundH(t.x,t.y),sc=t.tier==='city'?1.2:t.tier==='suburb'?1.0:t.tier==='village'?0.78:0.92;
    const p=toScreen0(t.x,h0+42*sc,t.y,TCV.p3);
    if(p.z>1||p.x<-180||p.x>VW+180||p.y<-110||p.y>VH+110)continue;
    const T=t.owner>=0&&G.teams[t.owner],CT=t.capTeam>=0&&G.teams[t.capTeam];
    const col=t.cont?'#ff6b58':t.locked?'#ff9a3c':T?(t.cut?'#ff943a':T.color):R.col;
    const effInc=T?Math.round(tcIncOf(t,T)):Math.round(R.inc*TM.incMul*(G.bs||1));
    const nm=t.name.toUpperCase()+(typeof SET!=='undefined'&&SET.cb&&T&&typeof cbGlyph==='function'?' '+cbGlyph(t.owner):'');
    const rate=' +$'+effInc+'/s';
    const compact=compactZoom&&(t.tier==='village'||t.tier==='suburb')&&!t.cont&&!t.locked&&!(t.capP>0);

    c.save();
    let bw,bh,bx,by,stH=0;
    if(compact){
      const lbl=t.name.toUpperCase()+rate;
      c.font='700 9.5px system-ui,sans-serif';
      bw=Math.max(88,Math.ceil(c.measureText(lbl).width)+18);bh=18;
      bx=Math.round(p.x-bw/2);by=Math.round(p.y-bh-6);
      c.fillStyle='rgba(8,14,12,.80)';c.fillRect(bx,by,bw,bh);
      c.strokeStyle=t.owner<0?'rgba(242,201,76,.48)':col;c.lineWidth=.9;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      c.fillStyle=col;c.fillRect(bx,by,3,bh);
      c.textAlign='left';c.textBaseline='middle';c.fillStyle='#f4f7f2';c.fillText(lbl,bx+8,by+9.5);
    }else{
      c.font='800 10.5px system-ui,sans-serif';const w1=c.measureText(nm).width,w2=c.measureText(rate).width;
      const tierTag=TM.short+' · '+R.sub;
      c.font='600 9px system-ui,sans-serif';const wSub=c.measureText(tierTag).width;
      bw=Math.max(150,Math.ceil(Math.max(w1+w2+20,wSub+18)));bh=31;
      bx=Math.round(p.x-bw/2);by=Math.round(p.y-bh-10);

      c.fillStyle='rgba(8,14,12,.86)';c.fillRect(bx,by,bw,bh);
      c.strokeStyle=t.owner<0?'rgba(242,201,76,.62)':t.cut?'rgba(255,148,58,.78)':'rgba(255,255,255,.22)';
      c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      c.fillStyle=col;c.fillRect(bx,by,4,bh);

      c.textAlign='left';c.textBaseline='middle';
      c.font='800 10.5px system-ui,sans-serif';
      c.fillStyle='#f4f7f2';c.fillText(nm,bx+10,by+10.5);
      c.fillStyle=t.cut||t.damaged?'#ffbe7a':'#ffe27a';c.fillText(rate,bx+10+w1,by+10.5);
      c.font='600 9px system-ui,sans-serif';
      c.fillStyle=TM.col;c.fillText(TM.short,bx+10,by+22.5);
      const wT=c.measureText(TM.short).width;
      c.fillStyle=R.col;c.fillText(' · '+R.sub,bx+10+wT,by+22.5);

      let stTxt='',stCol='#f2c94c',stBg='rgba(8,14,12,.88)';
      if(t.cont){stTxt='CONTESTED — HOLD TO CAPTURE';stCol='#ff8a78';}
      else if(t.locked){stTxt='CLEAR GARRISON TO CAPTURE';stCol='#ffbe6b';}
      else if(t.capP>0&&CT){stTxt=(t.owner>=0?'RECAPTURING ':'CAPTURING ')+Math.round(t.capP*100)+'%';stCol=CT.color;}
      else if(t.damaged){stTxt='RUINED (-50%) · REPAIR WITH DOZER';stCol='#ff9a6a';}
      else if(t.cut&&T){stTxt='SUPPLY CUT (-50%) · REOPEN ROAD';stCol='#ffaa55';}
      else if(!T){stTxt='CAPTURE · Hold 8s';stCol='#f2c94c';}
      else if(t.holdT>0&&t.holdT<(TM.volT||TC_VOL_T)){stTxt='VOLUNTEERS IN '+Math.max(1,(TM.volT||TC_VOL_T)-(t.holdT|0))+'s';stCol='#a6e5b8';}

      if(stTxt){
        c.font='700 9px system-ui,sans-serif';
        const sw=Math.max(bw,Math.ceil(c.measureText(stTxt).width)+14),sx=Math.round(p.x-sw/2),sy=by+bh+2;
        c.fillStyle=stBg;c.fillRect(sx,sy,sw,14);
        if(t.capP>0&&CT){c.fillStyle=CT.color;c.globalAlpha=.34;c.fillRect(sx,sy,sw*Math.min(1,t.capP),14);c.globalAlpha=1;}
        c.strokeStyle=stCol;c.lineWidth=.8;c.strokeRect(sx+.5,sy+.5,sw-1,13);
        c.fillStyle=stCol;c.textAlign='center';c.fillText(stTxt,p.x,sy+7.5);
        stH=16;
      }
    }
    addBox(bx,by,bx+bw,by+bh+stH);

    // Hover detection over floating plate OR ground square
    if(typeof mouse!=='undefined'&&mouse&&mouse.in){
      const hit=(mouse.x>=bx-8&&mouse.x<=bx+bw+8&&mouse.y>=by-8&&mouse.y<=by+bh+22)||Math.hypot(mouse.x-p.x,mouse.y-(p.y+26))<68;
      if(hit){hovIdx=i;hovT=t;hovBox={bx,by,bw,bh,p,col,R,TM,T,effInc};}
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

    // Highway route shields (green motorway pill badges)
    if(cam.dist>=700&&cam.dist<=2500&&M.hwyShields&&M.hwyShields.length){
      c.save();c.font='700 9.5px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<M.hwyShields.length;i++){
        const s=M.hwyShields[i],h0=groundH(s.x,s.y);
        const p=toScreen0(s.x,h0+6,s.y,TCV.p3);
        if(p.z>1||p.x<-40||p.x>VW+40||p.y<-20||p.y>VH+20)continue;
        const pw=Math.max(26,Math.ceil(c.measureText(s.code).width)+10),ph=15;
        const x0=Math.round(p.x-pw/2),y0=Math.round(p.y-ph/2);
        if(!boxFree(x0,y0,x0+pw,y0+ph))continue;
        c.fillStyle='#1b6e3c';c.strokeStyle='#eaf6ee';c.lineWidth=1;
        c.beginPath();
        const r=4;c.moveTo(x0+r,y0);c.lineTo(x0+pw-r,y0);c.quadraticCurveTo(x0+pw,y0,x0+pw,y0+r);
        c.lineTo(x0+pw,y0+ph-r);c.quadraticCurveTo(x0+pw,y0+ph,x0+pw-r,y0+ph);
        c.lineTo(x0+r,y0+ph);c.quadraticCurveTo(x0,y0+ph,x0,y0+ph-r);
        c.lineTo(x0,y0+r);c.quadraticCurveTo(x0,y0,x0+r,y0);c.closePath();
        c.fill();c.stroke();
        c.fillStyle='#ffffff';c.fillText(s.code,p.x,p.y+.5);
        addBox(x0,y0,x0+pw,y0+ph);
      }
      c.restore();
    }

    // Micro-villages, districts & landmarks (fade in smoothly as you zoom closer!)
    if(cam.dist<1600&&M.microPlaces&&M.microPlaces.length){
      const vAlpha=Math.max(.25,Math.min(1,(1300-cam.dist)/260));
      c.save();c.textAlign='center';c.textBaseline='bottom';c.lineJoin='round';
      for(let i=0;i<M.microPlaces.length;i++){
        const mp=M.microPlaces[i],isV=mp.kind==='v';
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
    const {bx,by,bw,p,col,R,TM,T,effInc}=hovBox;
    c.save();c.textAlign='left';c.textBaseline='alphabetic';
    const hd=hovT.name+' — '+TM.label+' · '+R.name;
    const noteLn=hovT.note?hovT.note:'';
    const owLine=T?('Held by '+T.F.name+' · '+(hovT.cut?'Supply Cut (-50%)':'Connected to HQ')+' · +$'+effInc+'/s'):'Neutral — Move any ground unit in for 8s to capture.';
    c.font='11.5px system-ui,sans-serif';
    const descLn=_tcvWrapLines(c,(TM.blur?TM.blur+' ':'')+R.desc,295);
    let tip='Tip: Vehicles and infantry capture at the same speed. Hold over half for Frontline Advantage.';
    if(hovT.locked)tip='Locked: Enemy infantry garrisoned in buildings block capture until cleared.';
    else if(hovT.damaged)tip='Damaged: Send a Construction Vehicle here for 6s to restore full income.';
    else if(hovT.cut)tip='Cut Off: Reconnect the road or repair the river bridge to restore full bonuses.';
    else if(!hovT.firstCap&&(hovT.role==='market'||hovT.tier==='city'))tip='First capture pays an instant liberation cash bonus.';
    else if(T&&!hovT.cut)tip='Peaceful hold for '+(TM.volT||TC_VOL_T)+'s spawns a free squad of local volunteers (up to 4 active per side).';
    const tipLn=_tcvWrapLines(c,tip,295);

    c.font='800 12px system-ui,sans-serif';const wHd=c.measureText(hd).width;
    c.font='700 11px system-ui,sans-serif';const wOw=c.measureText(owLine).width;
    c.font='600 10px system-ui,sans-serif';const wNt=noteLn?c.measureText(noteLn).width:0;
    const nOff=noteLn?14:0;
    const tw=Math.max(315,Math.ceil(Math.max(wHd,wOw,wNt))+26),th=44+nOff+descLn.length*15+tipLn.length*14;
    const tx=Math.max(6,Math.min(VW-tw-6,Math.round(p.x-tw/2)));
    const ty=Math.max(6,by-th-8);

    c.fillStyle='rgba(7,12,11,.94)';c.fillRect(tx,ty,tw,th);
    c.strokeStyle=col;c.lineWidth=1;c.strokeRect(tx+.5,ty+.5,tw-1,th-1);
    c.fillStyle=col;c.fillRect(tx,ty,4,th);
    c.font='800 12px system-ui,sans-serif';c.fillStyle='#fff6d6';c.fillText(hd,tx+12,ty+16);
    if(noteLn){c.font='600 10px system-ui,sans-serif';c.fillStyle='#bcd6c8';c.fillText(noteLn,tx+12,ty+29);}
    c.font='700 11px system-ui,sans-serif';c.fillStyle=T?T.color:'#f2c94c';c.fillText(owLine,tx+12,ty+31+nOff);
    c.font='11.5px system-ui,sans-serif';c.fillStyle='#e5efe8';
    let yy=ty+48+nOff;
    for(let li=0;li<descLn.length;li++){c.fillText(descLn[li],tx+12,yy);yy+=15;}
    c.font='italic 10.5px system-ui,sans-serif';c.fillStyle='#a8d0ba';
    for(let li=0;li<tipLn.length;li++){c.fillText(tipLn[li],tx+12,yy+2);yy+=14;}
    c.restore();
    void bx;void bw;void now;
  }else if(hovMicro){
    const {mp,px,py}=hovMicro;
    const kindLbl=mp.kind==='l'?'Landmark':mp.kind==='d'?'District':'Village';
    const l1=mp.name+' · '+kindLbl,l2=mp.sub||'Local Area';
    c.save();c.textAlign='left';c.textBaseline='alphabetic';
    c.font='700 11px system-ui,sans-serif';const w1=c.measureText(l1).width;
    c.font='600 9.5px system-ui,sans-serif';const w2=c.measureText(l2).width;
    const tw=Math.max(132,Math.ceil(Math.max(w1,w2))+20),th=32;
    const tx=Math.max(6,Math.min(VW-tw-6,Math.round(px-tw/2))),ty=Math.max(6,Math.round(py-th-10));
    const accent=mp.kind==='l'?'#f2c94c':'#c8d8cf';
    c.fillStyle='rgba(7,12,11,.92)';c.fillRect(tx,ty,tw,th);
    c.strokeStyle=accent;c.lineWidth=.9;c.strokeRect(tx+.5,ty+.5,tw-1,th-1);
    c.fillStyle=accent;c.fillRect(tx,ty,3,th);
    c.font='700 11px system-ui,sans-serif';c.fillStyle='#f8f9f4';c.fillText(l1,tx+9,ty+13);
    c.font='600 9.5px system-ui,sans-serif';c.fillStyle='#b6cec0';c.fillText(l2,tx+9,ty+25);
    c.restore();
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
    c.lineWidth=1.1;
    c.globalAlpha=t.cut?.72:.36;
    if(t.cut)c.setLineDash([3,3]);else c.setLineDash([]);
    c.beginPath();c.moveTo(t.x*sx,t.y*sy);c.lineTo(tx*sx,ty*sy);c.stroke();
  }
  c.setLineDash([]);c.globalAlpha=1;
  // Clear neutral warm-ivory vs owned team-color badges with distinct shapes by tier and role glyph inside
  for(let i=0;i<G.tcap.length;i++){
    const t=G.tcap[i],x=t.x*sx,y=t.y*sy,T=t.owner>=0&&G.teams[t.owner];
    const fill=T?T.color:'#dfe4dc',ink=T?'#ffffff':'#18201c';
    const isCity=t.tier==='city',isVil=t.tier==='village',rad=isCity?6.8:isVil?4.5:5.2;
    if(t.cont){c.strokeStyle='#ff5a40';c.lineWidth=1.6;c.beginPath();c.arc(x,y,rad+2.4,0,6.2832);c.stroke();}
    else if(t.capP>0){c.strokeStyle=t.capTeam>=0&&G.teams[t.capTeam]?G.teams[t.capTeam].color:'#fff';c.lineWidth=1.7;c.beginPath();c.arc(x,y,rad+2.3,-1.5708,-1.5708+6.2832*Math.min(1,t.capP));c.stroke();}
    c.fillStyle=fill;c.strokeStyle=isCity?'#ffe07a':'#090e0c';c.lineWidth=isCity?1.6:1.5;
    if(isVil){
      // Small pitched-roof house pentagon: immediately reads as a village
      c.beginPath();c.moveTo(x,y-rad);c.lineTo(x+rad,y-.6);c.lineTo(x+rad*.76,y+rad*.88);c.lineTo(x-rad*.76,y+rad*.88);c.lineTo(x-rad,y-.6);c.closePath();
      c.fill();c.stroke();
      c.fillStyle=ink;c.fillRect(x-1.2,y+.4,2.4,2.6);
    }else{
      c.beginPath();c.arc(x,y,rad,0,6.2832);c.fill();
      if(isCity){c.strokeStyle='#090e0c';c.lineWidth=2.6;c.stroke();c.strokeStyle='#ffe07a';c.lineWidth=1.1;c.stroke();}
      else c.stroke();
      c.fillStyle=ink;c.strokeStyle=ink;
      if(isCity){
        if(typeof _mmStar==='function'){_mmStar(c,x,y,3.6,1.6);c.fill();}
        else{c.beginPath();c.arc(x,y,2,0,6.2832);c.fill();}
      }else if(t.role==='market'){
        c.font='900 7.2px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('$',x,y+.5);
      }else if(t.role==='crossroads'){
        c.lineWidth=1.3;c.beginPath();c.moveTo(x-2.6,y);c.lineTo(x+2.6,y);c.moveTo(x,y-2.6);c.lineTo(x,y+2.6);c.stroke();
      }else if(t.role==='industrial'){
        c.lineWidth=1.2;c.beginPath();c.arc(x,y,2.1,0,6.2832);c.stroke();c.beginPath();c.arc(x,y,.8,0,6.2832);c.fill();
      }else{
        c.beginPath();c.moveTo(x-2.4,y-1.7);c.lineTo(x,y-2.9);c.lineTo(x+2.4,y-1.7);c.lineTo(x+1.9,y+1.2);c.lineTo(x,y+2.9);c.lineTo(x-1.9,y+1.2);c.closePath();c.fill();
      }
    }
    if(t.cut){c.strokeStyle='#ff4828';c.lineWidth=1.3;c.setLineDash([2.5,2]);c.beginPath();c.arc(x,y,rad+2.2,0,6.2832);c.stroke();c.setLineDash([]);}
  }
  c.textAlign='left';c.textBaseline='alphabetic';
  c.restore();
}
function _tcvDrawMini(){}

function _tcvHook(){
  if(TCV.hooked)return;TCV.hooked=1;
  if(typeof buildWorld==='function'){const _bw=buildWorld;buildWorld=function(){const r=_bw.apply(this,arguments);try{_tcvEnsure();}catch(_){}return r;};}
  if(typeof syncScene==='function'){const _ss=syncScene;syncScene=function(dt){_ss.apply(this,arguments);try{_tcvSync();}catch(_){}};}
  if(typeof drawHUD==='function'){const _dh=drawHUD;drawHUD=function(){_dh.apply(this,arguments);try{_tcvDrawHUD();}catch(_){}};}
}
_tcvHook();

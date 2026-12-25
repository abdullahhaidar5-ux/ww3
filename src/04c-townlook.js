/* TOWN LOOK (Abdullah 2026-11-05 "How can these buildings look better?"). Visuals only: the sim footprints/heights of the
   town buildings (map.cityBlds) are untouched; this module only changes how they are DRAWN, into the same two merged
   meshes buildCity() already makes (walls with the window shader, and everything else) - so a whole map's towns stay at
   2 draw calls. Stage 1 = Middle East (mideast / lebanon / yemen / southasia): flat roofs with parapets and cornices,
   rendered plaster, arched doors with frames, shop fronts with striped awnings, balconies, set-back upper storeys,
   rooftop tanks / dishes / AC / solar panels / rebar stubs, a domed mosque with real minarets, dirt+asphalt streets with
   kerbs, power poles and cables, palms, parked cars and market stalls. Everything is deterministic per building. */
const TL_ME={mideast:1,lebanon:1,yemen:1,southasia:1};
const TL={box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,8),cyl5:new THREE.CylinderGeometry(1,1,1,5),cone:new THREE.ConeGeometry(1,1,6),cone4:new THREE.ConeGeometry(1,1,4),
  sph:new THREE.SphereGeometry(1,6,4),dome:new THREE.SphereGeometry(1,14,6,0,Math.PI*2,0,Math.PI/2)};
// gable prism: ridge along local x, width w (z), height h, length l (x). Flat-shaded, no bottom.
TL.gable=(()=>{const P=[],a=[-.5,0,-.5],b=[.5,0,-.5],c=[.5,0,.5],d=[-.5,0,.5],r0=[-.5,1,0],r1=[.5,1,0];const tri=(...v)=>{for(const q of v)P.push(...q);};
  tri(d,c,r1);tri(d,r1,r0);tri(a,r0,r1);tri(a,r1,b);tri(a,d,r0);tri(b,r1,c);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g;})();
const TL_Q=new THREE.Quaternion(),TL_E=new THREE.Euler(),TL_V=new THREE.Vector3(),TL_S=new THREE.Vector3();
// one primitive: scaled shared geometry at world position (x,y,z), yaw ry, optional pitch (tilt about local x) and roll
function tlPut(B,g,sx,sy,sz,x,y,z,col,ry=0,tilt=0,roll=0){
  TL_E.set(tilt,ry,roll,'YXZ');TL_Q.setFromEuler(TL_E);
  B._p.push({g,m:new THREE.Matrix4().compose(TL_V.set(x,y,z),TL_Q,TL_S.set(sx,sy,sz)),c:typeof col==='string'?lin(col):col});}
const TL_PLASTER=['#e3d6b8','#d9c7a2','#eadfc8','#cdb48a','#e9e2d3','#d2b98f','#ddd0b6','#c7ae86'];
const TL_ACC=['#2f5d50','#3a5a7a','#7a4a2c','#4d3a2c','#6a2f2a','#2d6a72','#8a6a2c'];
const TL_AWN=[['#b3342b','#efe6d2'],['#2f6b8f','#efe6d2'],['#2f7a4e','#efe6d2'],['#c58a2a','#efe6d2'],['#7a2f5a','#efe6d2']];
function tlShade(c,f){const o=new THREE.Color(c);o.multiplyScalar(f);return '#'+o.getHexString();}
// stage-1 builder for one Middle Eastern town building. B = detail mesh, W = wall mesh (with the window shader), BT = shader attributes.
// Returns true when handled. mosque = this building becomes the town's mosque.
const TL_LEB_WALL=['#f0ece3','#e8e1d3','#e2dac9','#ece8de','#d9d0be'];
function tlVisH(b){
  const tier=b.tier||(b.ham?'village':b.h>=28?'city':'town');
  if(tier==='city'&&(b.h>=24||b.core>.45))return Math.min(118,Math.max(62,b.h*2.25));
  if(tier==='city'||tier==='town')return Math.min(62,Math.max(30,b.h*1.85));
  if(tier==='suburb')return Math.max(14,b.h*1.45);
  return Math.max(9.5,b.h*1.32);
}
function tlMEBuilding(B,W,BT,b,P,g,mosque,shia){
  const tier=b.tier||(b.ham?'village':b.h>=28?'city':'town');
  const isCity=tier==='city',isSub=tier==='suburb',isVil=tier==='village'||!!b.ham;
  const R=mulberry(((b.x*13)^(b.y*7))|0),low=b.h<14||isSub||isVil,small=b.w<22;
  let w=b.w*.95,dd=b.d*.95,h=tlVisH(b);const f=(R()*4)|0,yaw=(R()-.5)*.16+f*Math.PI/2;
  let col=b.style==='lebanon'?TL_LEB_WALL[(R()*TL_LEB_WALL.length)|0]:P[Math.floor(b.v*P.length)%P.length];
  if(b.style!=='yemen'&&b.style!=='lebanon'&&R()<.6)col=TL_PLASTER[(R()*TL_PLASTER.length)|0];
  const cs=Math.cos(yaw),sn=Math.sin(yaw),X=(lx,lz)=>b.x+lx*cs+lz*sn,Z=(lx,lz)=>b.y-lx*sn+lz*cs;
  const bx=(sw,sh,sd,lx,y,lz,c,tilt=0,ry=0,roll=0)=>tlPut(B,TL.box,sw,sh,sd,X(lx,lz),y,Z(lx,lz),c,yaw+ry,tilt,roll);
  const pt=(g_,sx,sy,sz,lx,y,lz,c,tilt=0,roll=0,ry=0)=>tlPut(B,g_,sx,sy,sz,X(lx,lz),y,Z(lx,lz),c,yaw+ry,tilt,roll);
  const cy=(r,sh,lx,y,lz,c,hi=true)=>tlPut(B,hi?TL.cyl:TL.cyl5,r,sh,r,X(lx,lz),y,Z(lx,lz),c);
  const wall=(ww,hh,dd_,lx,yb,lz,type)=>{W.box(ww,hh,dd_,X(lx,lz),yb+hh/2,Z(lx,lz),col,0,yaw,0);BT.push([yb+1,yb+hh,type,mosque?.2:b.v]);};
  const wear=R()<.55?0:R();const T=4+Math.min(.99,wear)*.9;   // shader type 4.x = Middle East facade, fraction = war wear
  const isGreen=(G&&G.map&&G.map.theme==='green')||b.style==='lebanon';
  // Deep hillside limestone terrace foundation skirt so homes on slopes never float
  bx(w+1.4,7.2,dd+1.4,0,g-2.0,0,'#968f80');
  // Plot ground: urban concrete for Big Cities, muted olive/stone yards for Suburbs & Villages
  const plotCol=isCity?'#82807a':isSub?(isGreen?'#657252':'#9e9580'):tlShade(isGreen?'#7c8266':'#9c9686',.92+R()*.12);
  bx(w+(isSub?6.5:5.5),.6,dd+(isSub?6.5:5.5),0,g+1,0,plotCol);
  const ac=TL_ACC[(R()*TL_ACC.length)|0];
  if(mosque==='vmosque'){col='#f2eee6';tlVillageMosque(b,g,w,dd,col,shia,wall,bx,pt);return true;}
  if(mosque){col='#efe6d0';tlMosque(b,g,w,dd,col,shia,wall,bx,pt);return true;}
  // Authentic roof mix: ~74% sunlit flat concrete/limestone roofs + ~26% muted clay tile roofs on Lebanon
  let top=g+h;
  const tilePitched=b.style==='lebanon'?((isSub||isVil)&&R()<.26):(isSub&&R()<.18);
  const clayTile=R()<.5?'#8c4f3d':R()<.8?'#7b4435':'#965c47';
  if(isVil||isSub){
    wall(w,h,dd,0,g,0,T);
    // Varied L-shaped / stepped 2-tier massing so homes don't read as cloned cubes
    const hasWing=!tilePitched&&R()<.55;
    if(hasWing){
      const side=R()<.5?-1:1,ww=w*(.42+R()*.18),wd=dd*(.46+R()*.22),wh=Math.max(4.6,h*(.58+R()*.28));
      const wx=side*(w*.38),wz=(R()-.5)*dd*.2;
      bx(ww+1.0,6.2,wd+1.0,wx,g-1.8,wz,'#968f80');
      wall(ww,wh,wd,wx,g,wz,T);
      bx(ww+.4,.75,wd+.4,wx,g+wh+.35,wz,tlShade(col,1.03));
    }
    if(tilePitched){
      const rh=Math.max(3.4,Math.min(w,dd)*.31);
      tlGable(pt,w,dd,top,rh,clayTile,col,G.map&&G.map.theme==='snow');
    }else{
      // Sunlit flat concrete roof: parapet, optional warm terracotta coping band, stair-head penthouse, tank & solar heater
      const ph=.85+R()*.40,pc=tlShade(col,1.05);
      bx(w+.4,ph,.75,0,top+ph/2,dd/2,pc);bx(w+.4,ph,.75,0,top+ph/2,-dd/2,pc);bx(.75,ph,dd,-w/2,top+ph/2,0,pc);bx(.75,ph,dd,w/2,top+ph/2,0,pc);
      if(b.style==='lebanon'&&R()<.65)bx(w+.6,.45,dd+.6,0,top-.15,0,R()<.5?'#9f654a':'#b07c5c');
      const shW=Math.min(w*.45,3.8+R()*1.2),shD=Math.min(dd*.45,3.8+R()*1.2),shH=2.6+R()*.6;
      const sx0=(R()-.5)*w*.28,sz0=-dd*.18+(R()-.5)*dd*.14;
      bx(shW,shH,shD,sx0,top+shH*.5,sz0,tlShade(col,1.02));
      bx(1.1,1.9,.25,sx0,top+1.0,sz0+shD*.5+.08,'#2c2620');
      cy(1.05,1.7,-sx0*.6+w*.16,top+1.15,dd*.18,R()<.5?'#2a2c2f':'#e6e4de',false);
      if(R()<.55){bx(2.8,.22,1.8,-w*.18,top+1.1,dd*.12,'#24364e',-.48);}
    }
  }else if(isCity&&h>=28){
    const h1=Math.round(h*.58/10)*10||14,sx=.74+R()*.10;
    wall(w,h1,dd,0,g,0,T);
    const ox=(R()-.5)*w*.08,oz=-(1-sx)*dd*.42;
    wall(w*sx,h-h1,dd*sx,ox,g+h1,oz,T);
    bx(w,1.1,.7,0,g+h1+.55,dd/2-.35,col);bx(.7,1.1,dd,w/2-.35,g+h1+.55,0,col);bx(.7,1.1,dd,-w/2+.35,g+h1+.55,0,col);
    tlRoof(B,bx,cy,R,w*sx,dd*sx,top,ox,oz,col,false,true);
    bx(w*sx*.52,4.2,dd*sx*.52,ox,top+2.1,oz,'#52565c');
    if(h>=38)cy(.32,12,ox+w*sx*.16,top+8.2,oz,'#bfc5ca',false);
  }else if(h>=20&&R()<.6){
    const h1=Math.round(h*.6/10)*10||10,sx=.74+R()*.12;wall(w,h1,dd,0,g,0,T);
    const ox=(R()-.5)*w*.12,oz=-(1-sx)*dd*.5*(R()<.5?1:-.4);wall(w*sx,h-h1,dd*sx,ox,g+h1,oz,T);
    bx(w,1.1,.7,0,g+h1+.55,dd/2-.35,col);bx(.7,1.1,dd,w/2-.35,g+h1+.55,0,col);bx(.7,1.1,dd,-w/2+.35,g+h1+.55,0,col);
    if(R()<.5){for(const s of[-1,1])bx(.5,3,.5,s*w*.3,g+h1+1.5,dd*.38,'#5a4a3a');bx(w*.7,.4,.5,0,g+h1+3.1,dd*.38,'#5a4a3a');}
    tlRoof(B,bx,cy,R,w*sx,dd*sx,top,ox,oz,col,low,true);
  }else{
    wall(w,h,dd,0,g,0,T);tlRoof(B,bx,cy,R,w,dd,top,0,0,col,low,false);
  }
  // plinth (grimy stone base), cornice under flat roof
  bx(w+.5,1.6,dd+.5,0,g+1.3,0,tlShade(col,.64));
  if(!tilePitched&&!isVil&&!isSub)bx(w+.9,.9,dd+.9,0,top-.7,0,tlShade(col,1.06));
  // arched door with frame and steps on the front (+z)
  const dx=(R()-.5)*w*.45;
  bx(3.2,3.8,.5,dx,g+2.9,dd/2+.15,tlShade(col,1.12));pt(TL.cyl,1.6,.5,1.6,dx,g+4.8,dd/2+.15,tlShade(col,1.12),Math.PI/2);
  bx(2.4,3.8,.6,dx,g+2.9,dd/2+.3,ac);pt(TL.cyl,1.2,.6,1.2,dx,g+4.8,dd/2+.3,ac,Math.PI/2);
  bx(4.4,.5,1.5,dx,g+1.3,dd/2+.85,'#bdb6a6');
  // shop front with striped awning on Big City / Town blocks ONLY (never Suburbs or Villages!)
  if(!isSub&&!isVil&&!small&&(isCity||b.core>.3)&&R()<.6){const aw=TL_AWN[(R()*TL_AWN.length)|0],sw=w*.5,sx0=-w*.12;
    bx(sw,4.6,.5,sx0,g+3.4,dd/2+.2,'#2c2620');
    const ns=6;for(let k=0;k<ns;k++)bx(sw/ns,.28,2.8,sx0-sw/2+sw/ns*(k+.5),g+6.1,dd/2+1.5,aw[k&1],-.42);
    bx(sw*.8,1.3,.3,sx0,g+7.6,dd/2+.4,R()<.5?'#1f4f6a':'#6a1f1f');
    for(let k=0;k<3;k++)bx(1.6,1.2,1.2,sx0-sw*.3+k*sw*.3,g+1.8,dd/2+2.2,['#8a6a3c','#6a8a3c','#a8442f'][k]);}
  // Recessed balconies with thin dark iron railings on Big City, Town, and 2-story village/suburb homes
  if((isVil||isSub)&&h>=8.5&&R()<.65){
    const bw=Math.min(w*.52,6.2),by=g+Math.min(h-3.6,5.8),bxx=(R()-.5)*w*.28;
    bx(bw,.42,1.8,bxx,by,dd/2+.9,tlShade(col,1.06));
    bx(bw,.2,.2,bxx,by+1.25,dd/2+1.7,'#2c2e30');
    for(const s of[-1,0,1])bx(.2,1.25,.2,bxx+s*(bw*.44),by+.68,dd/2+1.7,'#2c2e30');
    bx(2.4,3.4,.35,bxx,by+1.8,dd/2+.08,'#2c2e30');
  }else if(!isVil&&h>=15&&R()<.7){
    const lvls=isCity&&h>=46?[10.2,22.2,34.2]:isCity&&h>=28?[10.2,20.2]:[h>=25&&R()<.5?20:10.2];
    for(let li=0;li<lvls.length;li++){if(lvls[li]>h-6)continue;const by=g+lvls[li],bxx=(R()-.5)*w*.35;
      bx(7,.5,2.4,bxx,by,dd/2+1.2,tlShade(col,1.1));for(const s of[-1,0,1])bx(.3,1.2,.3,bxx+s*3.2,by+.9,dd/2+2.3,'#2c2c2a');bx(7,.25,.3,bxx,by+1.5,dd/2+2.3,'#2c2c2a');
      bx(3.2,4.4,.4,bxx,by+2.4,dd/2+.1,ac);}
  }
  // street-level sandbag cover / low stone retaining trim on contested city/town front edges
  if(!isVil&&R()<.35){const sx=(R()<.5?-1:1)*w*.24;bx(4.8,1.1,1.3,sx,g+1.4,dd/2+2.1,'#96886a');bx(3.8,.85,1.1,sx+(R()-.5)*.8,g+2.2,dd/2+2.1,'#84775c');}
  // wall-mounted AC units and a drain pipe on non-village buildings
  if(!isVil){const n=(R()*3)|0;for(let k=0;k<n;k++){const wy=g+5+((R()*Math.max(1,Math.floor(h/10)))|0)*10;bx(2.2,1.5,1.2,(R()<.5?-1:1)*(w/2-3-R()*6),wy,-dd/2-.6,'#cfcfca');}
    if(R()<.7)cy(.25,h,w/2+.35,g+h/2,-dd/2+2,'#6f6f69',false);}
  // plot wall with a gate for Suburbs and Villages / low houses (limestone retaining tone on Lebanon)
  if(low||isSub||isVil){const wc=b.style==='lebanon'?'#a8a192':tlShade(col,isVil?.88:.95);
    bx(w+4.4,1.8,.6,0,g+1.9,-dd/2-2.6,wc);bx(.6,1.8,dd+4.4,-w/2-2.6,g+1.9,0,wc);bx(.6,1.8,dd+4.4,w/2+2.6,g+1.9,0,wc);
    bx((w+4.4)*.35,1.8,.6,-(w+4.4)*.325,g+1.9,dd/2+2.6,wc);bx((w+4.4)*.35,1.8,.6,(w+4.4)*.325,g+1.9,dd/2+2.6,wc);bx(3.0,.45,.85,0,g+2.9,dd/2+2.6,wc);}
  // Yard trees: cypress + olive on Lebanon/green ME maps; palms strictly for dry desert ME/Yemen
  if(b.style!=='yemen'&&(isSub||isVil?R()<.72:R()<.45)){
    if(isGreen){
      if(R()<.48)tlCypress(B,X(w/2+1.6,dd/2+1.2),Z(w/2+1.6,dd/2+1.2),g+1.0,R);
      else tlOlive(B,X(w/2+1.7,dd/2+1.1),Z(w/2+1.7,dd/2+1.1),g+1.0,R);
    }else tlPalm(B,X(w/2+1.5,dd/2+1),Z(w/2+1.5,dd/2+1),g+1.2,R);
  }else if(R()<.45){tlPut(B,TL.sph,2.1,1.5,2.1,X(-w/2-.5,dd/2+1.4),g+2.0,Z(-w/2-.5,dd/2+1.4),'#4b5c38');}
  return true;}
// flat roof: parapet (varied height), stair head, tank, dish, solar panels, rebar stubs for the unfinished next floor
function tlRoof(B,bx,cy,R,w,dd,top,ox,oz,col,low,stepped){
  const ph=.9+R()*1.3,pc=tlShade(col,1.06);
  bx(w+.4,ph,.8,ox,top+ph/2,oz+dd/2,pc);bx(w+.4,ph,.8,ox,top+ph/2,oz-dd/2,pc);bx(.8,ph,dd,ox-w/2,top+ph/2,oz,pc);bx(.8,ph,dd,ox+w/2,top+ph/2,oz,pc);
  const n=low?1:1+((R()*3)|0);
  for(let q=0;q<n;q++){const rx=ox+(R()-.5)*w*.55,rz=oz+(R()-.5)*dd*.55,k=R();
    if(k<.3){cy(1.6,2.4,rx,top+1.7,rz,R()<.5?'#e9e6df':'#26282b');bx(.3,1.2,.3,rx+1.2,top+.9,rz+1.2,'#555');}
    else if(k<.5)bx(5,3.2,5,rx,top+1.8,rz,col);                       // stair head
    else if(k<.65){bx(.3,3,.3,rx,top+1.6,rz,'#666');bx(2.4,.5,2.4,rx,top+3.4,rz,'#e4e4e0',-.7);}
    else if(k<.8){for(let s=0;s<2;s++)bx(3.4,.25,2.2,rx+s*3.8,top+1.2,rz,'#1f2f48',-.5);}  // solar panels
    else {for(const s of[[-1,-1],[1,-1],[-1,1],[1,1]])cy(.18,5,rx+s[0]*3,top+2.7,rz+s[1]*3,'#4d4742',false);bx(7,.3,7,rx,top+5.3,rz,'#55524c');}   // rebar stubs
  }
  if(!low&&R()<.25)cy(.1,7,ox-w*.3,top+3.5,oz+dd*.2,'#555',false);}
function tlPalm(B,x,z,g,R){const h=8+R()*5,lean=(R()-.5)*.25;tlPut(B,TL.cyl5,.5,h,.5,x,g+h/2,z,'#7b6244',0,lean,0);
  for(let k=0;k<4;k++){const a=k*Math.PI/2+R()*.5;tlPut(B,TL.box,.5,.18,5.2,x+Math.sin(a)*2.4,g+h+.3,z+Math.cos(a)*2.4,k&1?'#42632f':'#4f7337',a,.5,0);}}
function tlCypress(B,x,z,g,R){const h=11+R()*5,rad=1.3+R()*.5;
  tlPut(B,TL.cyl5,.28,2.6,.28,x,g+1.2,z,'#4a3b2c');
  tlPut(B,TL.cone,rad,h,rad,x,g+2.0+h*.46,z,R()<.5?'#2c3e26':'#34472c');}
function tlOlive(B,x,z,g,R){const h=3.6+R()*1.8,cP=['#536340','#60704b','#475637'];
  tlPut(B,TL.cyl5,.38,h,.38,x,g+h*.46,z,'#5c4c3a',0,(R()-.5)*.16,(R()-.5)*.14);
  const np=2+((R()*2)|0);
  for(let k=0;k<np;k++){const a=k*2.1+R()*.6,ox=k?Math.cos(a)*1.6:0,oz=k?Math.sin(a)*1.6:0,rw=2.5+R()*1.1;
    tlPut(B,TL.sph,rw,1.5+R()*.5,rw*.9,x+ox,g+h+1.0+(k?.4:0),z+oz,cP[(R()*3)|0]);}}
// compact white-limestone village mosque: prayer hall, drum + dome, gold finial, and ONE slender minaret
function tlVillageMosque(b,g,w,dd,col,shia,wall,bx,P){
  const hw=Math.max(11,Math.min(w,dd)*.78),H=7.5,dc=shia?'#769094':'#d6d0c0',gold='#c4a03a',cream='#f2eee6';
  wall(hw*1.35,H,hw*1.15,0,g,0,3);
  bx(hw*1.35+.7,.7,hw*1.15+.7,0,g+H-.2,0,tlShade(cream,1.03));
  P(TL.cyl,hw*.34,2.4,hw*.34,0,g+H+1.2,0,cream);
  P(TL.dome,hw*.40,hw*.40*1.08,hw*.40,0,g+H+2.4,0,dc);
  P(TL.cyl5,.12,2.2,.12,0,g+H+2.4+hw*.43+1.1,0,gold);
  const mx=hw*.68,mz=hw*.48,Hm=H+12.5;
  bx(2.6,3.2,2.6,mx,g+1.6,mz,cream);
  P(TL.cyl,1.05,Hm,0.85,mx,g+Hm*.5+.8,mz,cream);
  P(TL.cyl,1.55,.5,1.55,mx,g+Hm-2.5,mz,tlShade(cream,.9));
  P(TL.dome,1.0,1.15,1.0,mx,g+Hm+.8,mz,dc);
  P(TL.cone,.22,2.8,.22,mx,g+Hm+2.8,mz,gold);
  bx(hw*1.8,.4,hw*1.5,0,g+1.1,0,'#ccc6b8');
}
// the town mosque: prayer hall, drum + dome, arched iwan portal, courtyard wall, and two proper minarets with balcony and cap
function tlMosque(b,g,w,dd,col,shia,wall,bx,P){
  const hw=Math.min(w,dd)*.62,H=11,dc=shia?'#2a8c92':'#d8d0bb',gold='#c9a23a',cream='#efe6d0',dz=-dd*.08,tile=shia?'#2f7f86':'#d9cfb4';
  wall(hw*1.5,H,hw*1.2,0,g,dz,3);
  bx(hw*1.5+.9,.9,hw*1.2+.9,0,g+H-.5,dz,tlShade(cream,1.05));
  P(TL.cyl,hw*.42,3.4,hw*.42,0,g+H+1.7,dz,cream);P(TL.dome,hw*.5,hw*.5*1.12,hw*.5,0,g+H+3.4,dz,dc);
  P(TL.cyl5,.18,hw*.5,.18,0,g+H+3.4+hw*.56+1.6,dz,gold);P(TL.sph,.55,.55,.55,0,g+H+3.4+hw*.56+.4,dz,gold);
  for(const sx of[-1,1]){P(TL.dome,hw*.13,hw*.13,hw*.13,sx*hw*.66,g+H,dz+hw*.5,dc);P(TL.dome,hw*.13,hw*.13,hw*.13,sx*hw*.66,g+H,dz-hw*.5,dc);}
  // iwan portal on the front: tiled slab with an arched dark doorway
  const pz=dz+hw*.6+.3;bx(hw*.7,H+3,1.4,0,g+(H+3)/2,pz,tile);P(TL.cyl,hw*.35,1.4,hw*.35,0,g+H+3,pz,tile,Math.PI/2);
  bx(hw*.34,H*.5,1.6,0,g+H*.25+1.2,pz+.3,'#1d1a16');P(TL.cyl,hw*.17,1.6,hw*.17,0,g+H*.5+1.2,pz+.3,'#1d1a16',Math.PI/2);
  bx(hw*.5,.4,1.8,0,g+1.6,pz+1.4,'#bdb29a');
  bx(hw*2.1,.4,hw*1.6,0,g+1.2,dz+hw*.7,'#cfc6b0');   // courtyard paving
  for(const s of[-1,1]){const mx=s*hw*1.0,mz=dz+hw*.62,r0=1.9,Hm=H+19;
    bx(r0*2.6,4,r0*2.6,mx,g+2.6,mz,cream);
    P(TL.cyl,r0,Hm,r0*.8,mx,g+Hm/2+1,mz,cream);P(TL.cyl,r0*1.7,.7,r0*1.7,mx,g+Hm-4,mz,tlShade(cream,.9));
    P(TL.cyl,r0*1.55,.5,r0*1.55,mx,g+Hm-3.5,mz,dc);P(TL.cyl,r0*.72,5,r0*.66,mx,g+Hm-1,mz,cream);
    P(TL.dome,r0*1.1,r0*1.1,r0*1.1,mx,g+Hm+1.5,mz,dc);P(TL.cone,.35,4,.35,mx,g+Hm+4.5,mz,gold);
    P(TL.cyl,r0*1.4,.6,r0*1.4,mx,g+12.5,mz,tlShade(cream,.92));}
}
// 3D urban street dressing (asphalt streets/markings are now painted on the terrain texture & roadTex).
// Lightweight tier-capped props keep frame cost low while giving Big Cities, Suburbs & Towns crisp street character.
function tlStreets(B,c){
  const tier=c.tier||(c.ham?'village':'town');
  if(tier==='village'&&c.ham&&!c.tier)return;
  const kind=TL_KIND[c.style]||'me';
  const M=G.map,sx=Math.floor(c.x/CELL),sy=Math.floor(c.y/CELL),Rn=Math.max(2,Math.ceil(c.r/CELL));
  const R=mulberry(((c.x*7+c.y*3)|0)+5);
  const snow=M.theme==='snow';
  const bio=M&&M.gmTopo&&M.gmTopo.bio;
  const isGreen=!snow&&((M&&(M.theme==='green'||M.theme==='temperate'))||c.style==='lebanon'||bio==='euro_green'||bio==='levant_karst'||bio==='east_asia');
  const rm=G.roadMask;
  const onRoad=(x,y)=>{
    if(!rm||!rm.d)return false;
    const rx=(x/rm.C)|0,ry=(y/rm.C)|0;
    return rx>=0&&ry>=0&&rx<rm.w&&ry<rm.h&&rm.d[ry*rm.w+rx]>0;
  };
  const ok=(x,y)=>Math.hypot(x-c.x,y-c.y)<=c.r&&M.edge(x,y)<-50&&M.mtn(x,y)<-40&&!onRoad(x,y);
  const okRaw=(x,y)=>Math.hypot(x-c.x,y-c.y)<=c.r&&M.edge(x,y)<-50&&M.mtn(x,y)<-40;
  const pickTree=(tx,ty,g)=>{
    if(kind==='me'){
      if(isGreen){const r=R();if(r<.42)tlCypress(B,tx,ty,g,R);else if(r<.82)tlOlive(B,tx,ty,g,R);else tlTree(B,tx,ty,g,R,false);}
      else tlPalm(B,tx,ty,g,R);
    }else tlTree(B,tx,ty,g,R,snow);
  };
  const drawCar=(x,y,g,yw,cc,pickup)=>{
    tlPut(B,TL.box,4.2,.5,2.2,x,g+.8,y,'#16161a',yw);
    tlPut(B,TL.box,4.6,1.1,2.0,x,g+1.3,y,cc,yw);
    const cs=Math.cos(yw),sn=Math.sin(yw);
    const cabOff=pickup?-.8:-.2,cabL=pickup?1.7:2.4;
    tlPut(B,TL.box,cabL,.9,1.8,x+cs*cabOff,g+2.2,y-sn*cabOff,tlShade(cc,.82),yw);
  };
  const nTrees=tier==='city'?12:tier==='suburb'?10:tier==='town'?6:8;
  const carPal=['#d9d9d6','#2c2f33','#7a2a26','#6e7a82','#b9a77a','#3d4f63'];

  if(tier==='village'){
    for(let k=0;k<nTrees;k++){
      const a=k*Math.PI*2/nTrees+.25+R()*.45,r=Math.max(24,c.r*(.50+R()*.42));
      const tx=c.x+Math.cos(a)*r,ty=c.y+Math.sin(a)*r;
      if(!ok(tx,ty))continue;
      pickTree(tx,ty,groundH(tx,ty));
    }
    // Stepped limestone hillside retaining walls with stone end piers
    if(c.style==='lebanon'||kind==='eu'||bio==='levant_karst'){
      const nw=3+(R()<.5?1:0);
      for(let k=0;k<nw;k++){
        const a=k*Math.PI*2/nw+R()*.8,r=Math.max(32,c.r*(.62+R()*.28));
        const wx=c.x+Math.cos(a)*r,wy=c.y+Math.sin(a)*r;
        if(!ok(wx,wy))continue;const g=groundH(wx,wy),wl=18+R()*14,yaw=a+Math.PI/2;
        tlPut(B,TL.box,wl,2.8,1.2,wx,g+.4,wy,'#a39c8d',yaw);
        const cs=Math.cos(yaw),sn=Math.sin(yaw);
        tlPut(B,TL.box,1.8,3.6,1.8,wx+cs*(wl*.5),g+.8,wy-sn*(wl*.5),'#948d7e',yaw);
        tlPut(B,TL.box,1.8,3.6,1.8,wx-cs*(wl*.5),g+.8,wy+sn*(wl*.5),'#948d7e',yaw);
      }
    }
    // Wooden roadside utility / telephone poles along village perimeter curb
    const nPoles=3+(R()<.5?1:0);
    for(let k=0;k<nPoles;k++){
      const a=k*Math.PI*2/nPoles+.65+R()*.35,r=Math.max(26,c.r*(.44+R()*.32));
      const px=c.x+Math.cos(a)*r,py=c.y+Math.sin(a)*r;
      if(!ok(px,py))continue;const g=groundH(px,py),yaw=a;
      tlPut(B,TL.cyl5,.20,10.5,.20,px,g+5.25,py,'#654d38');
      tlPut(B,TL.box,3.4,.24,.26,px,g+9.9,py,'#5b4532',yaw);
      const cs=Math.cos(yaw),sn=Math.sin(yaw);
      tlPut(B,TL.cyl5,.14,.42,.14,px+cs*1.3,g+10.2,py-sn*1.3,'#88a4a8');
      tlPut(B,TL.cyl5,.14,.42,.14,px-cs*1.3,g+10.2,py+sn*1.3,'#88a4a8');
    }
    // 1-2 parked pickup trucks tucked beside courtyard edges
    const nPk=1+(R()<.6?1:0);
    for(let k=0;k<nPk;k++){
      const a=R()*Math.PI*2,r=Math.max(26,c.r*(.34+R()*.22));
      const px=c.x+Math.cos(a)*r,py=c.y+Math.sin(a)*r;
      if(!ok(px,py))continue;
      drawCar(px,py,groundH(px,py),a+Math.PI/2,carPal[(R()*carPal.length)|0],true);
    }
    if(isGreen){
      const nh=2+(R()<.5?1:0);
      for(let k=0;k<nh;k++){
        const a=k*Math.PI*2/nh+.3+R()*.6,r=Math.max(30,c.r*(.56+R()*.28));
        const hx=c.x+Math.cos(a)*r,hy=c.y+Math.sin(a)*r;
        if(!ok(hx,hy))continue;const g=groundH(hx,hy),hl=12+R()*8,yw=a+Math.PI/2;
        tlPut(B,TL.box,hl,1.1,1.6,hx,g+.55,hy,'#8c8578',yw);
        tlPut(B,TL.box,hl-.6,2.1,2.2,hx,g+1.8,hy,'#364a28',yw);
      }
    }
    return;
  }

  // Street trees aligned cleanly to sidewalk curbs
  for(let k=0;k<nTrees;k++){
    const hor=k&1,off=((k%3)-1)*3;
    const tx=hor?(sx+((R()*Rn*2|0)-Rn))*CELL+CELL/2:(sx+off)*CELL+CELL/2+(R()<.5?-1:1)*CELL*.44;
    const ty=hor?(sy+off)*CELL+CELL/2+(R()<.5?-1:1)*CELL*.44:(sy+((R()*Rn*2|0)-Rn))*CELL+CELL/2;
    if(!ok(tx,ty))continue;
    pickTree(tx,ty,groundH(tx,ty));
  }

  if(tier==='city'){
    // Traffic signal gantries (up to 4) at inner boulevard × cross-street sidewalk corners
    const corners=[[3,3,-1,0],[-3,3,0,-1],[-3,-3,1,0],[3,-3,0,1]];
    for(let k=0;k<corners.length;k++){
      const [ox,oy,ax,az]=corners[k];
      const gx=(sx+ox)*CELL+CELL*.5+(ox>0?-1:1)*12,gy=(sy+oy)*CELL+CELL*.5+(oy>0?-1:1)*12;
      if(!ok(gx,gy))continue;
      const g=groundH(gx,gy),yaw=Math.atan2(-az,ax),cs=Math.cos(yaw),sn=Math.sin(yaw);
      tlPut(B,TL.cyl5,.26,10.5,.26,gx,g+5.25,gy,'#30353b');
      tlPut(B,TL.box,6.5,.24,.24,gx+cs*3.2,g+10.0,gy-sn*3.2,'#363c42',yaw);
      const bx=gx+cs*5.6,bz=gy-sn*5.6;
      tlPut(B,TL.box,.65,1.8,.55,bx,g+9.4,bz,'#22262b',yaw);
      tlPut(B,TL.box,.22,.28,.62,bx,g+9.95,bz,'#d84434',yaw);
      tlPut(B,TL.box,.22,.28,.62,bx,g+9.4,bz,'#e4b83a',yaw);
      tlPut(B,TL.box,.22,.28,.62,bx,g+8.85,bz,'#3ec068',yaw);
    }
    // Double-arm boulevard streetlamps (up to 6) along main cross-avenue curbs
    let lamps=0;
    for(const [dx,dy,yaw] of [[-CELL*2.2,11,0],[CELL*2.2,-11,0],[-CELL*4.6,11,0],[CELL*4.6,-11,0],[11,-CELL*2.2,Math.PI/2],[-11,CELL*2.2,Math.PI/2]]){
      if(lamps>=6)break;
      const px=sx*CELL+CELL*.5+dx,py=sy*CELL+CELL*.5+dy;
      if(!ok(px,py))continue;
      const g=groundH(px,py),cs=Math.cos(yaw),sn=Math.sin(yaw);
      tlPut(B,TL.cyl5,.22,10.2,.22,px,g+5.1,py,'#3f454b');
      tlPut(B,TL.box,3.8,.22,.24,px,g+10.1,py,'#525860',yaw);
      tlPut(B,TL.box,.8,.22,.42,px+cs*1.8,g+9.95,py-sn*1.8,'#d6dbe0',yaw);
      tlPut(B,TL.box,.8,.22,.42,px-cs*1.8,g+9.95,py+sn*1.8,'#d6dbe0',yaw);
      lamps++;
    }
    // Bus shelter / sidewalk kiosks (up to 2) near central avenue curbs
    let shelters=0;
    for(const [dx,dy,yaw] of [[CELL*1.6,14,0],[-CELL*1.6,-14,Math.PI]]){
      if(shelters>=2)break;
      const bx=sx*CELL+CELL*.5+dx,by=sy*CELL+CELL*.5+dy;
      if(!ok(bx,by))continue;
      const g=groundH(bx,by),cs=Math.cos(yaw),sn=Math.sin(yaw);
      for(const s of [-2.4,2.4])tlPut(B,TL.cyl5,.14,3.4,.14,bx+cs*s,g+2.4,by-sn*s,'#484f56');
      tlPut(B,TL.box,5.4,.28,2.6,bx,g+4.2,by,'#5a646e',yaw);
      tlPut(B,TL.box,5.0,2.6,.18,bx-sn*1.0,g+2.4,by-cs*1.0,'#8ea4b0',yaw);
      tlPut(B,TL.box,3.8,.25,.8,bx-sn*.4,g+1.3,by-cs*.4,'#6d5a46',yaw);
      shelters++;
    }
    // Concrete median Jersey barriers (4) framing N/S/E/W boulevard approaches
    for(const [dx,dy,yaw] of [[0,-56,Math.PI/2],[0,56,Math.PI/2],[-56,0,0],[56,0,0]]){
      const jx=c.x+dx,jy=c.y+dy;
      if(!okRaw(jx,jy))continue;
      const g=groundH(jx,jy);
      tlPut(B,TL.box,9.5,1.4,1.3,jx,g+.9,jy,'#aaa69c',yaw);
      tlPut(B,TL.box,9.3,.5,.65,jx,g+1.7,jy,'#bcb8ae',yaw);
    }
    // Sandbag fighting bays near boulevard crossroads approaches
    for(const [dx,dy,yaw] of [[34,-42,.35],[-34,42,.35]]){
      const bx=c.x+dx,by=c.y+dy;if(!okRaw(bx,by))continue;const g=groundH(bx,by),cs=Math.cos(yaw),sn=Math.sin(yaw);
      tlPut(B,TL.box,5.2,1.1,1.3,bx,g+.9,by,'#9c8c6c',yaw);
      tlPut(B,TL.box,4.4,.95,1.1,bx,g+1.8,by,'#8a7c5e',yaw);
      tlPut(B,TL.box,1.3,1.1,2.8,bx+cs*2.6,g+.9,by-sn*2.6,'#9c8c6c',yaw);
    }
    // Burnt-out civilian car wrecks (up to 2)
    for(let k=0;k<2;k++){
      const wx=c.x+(k?-42:44)+(R()-.5)*18,wy=c.y+(k?26:-32)+(R()-.5)*16;if(!ok(wx,wy))continue;
      const g=groundH(wx,wy),yw=R()*3.14,cc=k?'#3d2b22':'#242220',cs=Math.cos(yw),sn=Math.sin(yw);
      tlPut(B,TL.box,4.6,1.1,2.0,wx,g+.8,wy,cc,yw,0,.08);
      tlPut(B,TL.box,2.2,.85,1.8,wx-cs*.25,g+1.65,wy+sn*.25,tlShade(cc,.82),yw,0,.08);
    }
    // Curb-aligned parallel-parked vehicles (up to 8) along 3*CELL avenue curbs
    let cars=0;
    for(let k=0;k<16&&cars<8;k++){
      const hor=(k&1)===0,line=(((k>>1)%3)-1)*3,sg=(k&2)?1:-1,q=((R()*Rn*2)|0)-Rn;
      const x=hor?(sx+q)*CELL+CELL/2:(sx+line)*CELL+CELL/2+sg*CELL*.42;
      const y=hor?(sy+line)*CELL+CELL/2+sg*CELL*.42:(sy+q)*CELL+CELL/2;
      if(!ok(x,y)||Math.hypot(x-c.x,y-c.y)<48)continue;
      drawCar(x,y,groundH(x,y),hor?0:Math.PI/2,carPal[(R()*carPal.length)|0],R()<.28);
      cars++;
    }
    // Market stalls in plaza edge for Middle Eastern Big Cities
    if(kind==='me'){
      for(let k=0;k<4;k++){
        const x=c.x+(R()-.5)*CELL*2.4,y=c.y+(R()-.5)*CELL*2.4;if(!ok(x,y))continue;const g=groundH(x,y),aw=TL_AWN[(R()*TL_AWN.length)|0];
        for(const [dx,dz] of[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]])tlPut(B,TL.cyl5,.12,3,.12,x+dx,g+2.1,y+dz,'#5a4a3a');
        tlPut(B,TL.box,4,.2,3.2,x,g+3.7,y,aw[k&1],0,.1);tlPut(B,TL.box,3.4,1,1.2,x,g+1.5,y,'#8a6a3c');tlPut(B,TL.sph,.7,.5,.7,x-.8,g+2.2,y,['#c6422b','#d9a21b','#5f8a3c'][k%3]);
      }
    }
    return;
  }

  // Suburbs & Towns: curb lamps, parked vehicles, market stalls / cafe parasols
  const nLamps=tier==='suburb'?5:4,nCars=tier==='suburb'?4:3;
  for(let k=0;k<nLamps;k++){
    const a=k*Math.PI*2/nLamps+.4,r=Math.min(c.r*.68,54+(k&1)*32);
    const px=c.x+Math.cos(a)*r,py=c.y+Math.sin(a)*r;
    if(!ok(px,py))continue;const g=groundH(px,py);
    tlPut(B,TL.cyl5,.22,9.2,.22,px,g+4.6,py,'#42464a');
    tlPut(B,TL.box,1.8,.26,.34,px+Math.cos(a)*.75,g+9.1,py+Math.sin(a)*.75,'#565c62',a);
  }
  for(let k=0;k<nCars;k++){
    const a=k*Math.PI*2/nCars+.9+R()*.4,r=Math.min(c.r*.66,44+R()*38);
    const x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;
    if(!ok(x,y))continue;
    drawCar(x,y,groundH(x,y),a+Math.PI/2,carPal[(R()*carPal.length)|0],R()<.3);
  }
  if(isGreen){
    const nh=tier==='suburb'?4:3;
    for(let k=0;k<nh;k++){
      const a=k*Math.PI*2/nh+.5+R()*.4,r=Math.max(36,c.r*(.62+R()*.22));
      const hx=c.x+Math.cos(a)*r,hy=c.y+Math.sin(a)*r;
      if(!ok(hx,hy))continue;const g=groundH(hx,hy),hl=14+R()*10,yw=a+Math.PI/2;
      tlPut(B,TL.box,hl,1.15,1.6,hx,g+.58,hy,'#8c8578',yw);
      tlPut(B,TL.box,hl-.6,2.2,2.3,hx,g+1.9,hy,'#364a28',yw);
    }
  }
  if(tier==='town'){
    // Sandbag fighting bay + 1 burnt car wreck near town approach
    {const a=R()*6.28,r=Math.min(c.r*.58,42),bx=c.x+Math.cos(a)*r,by=c.y+Math.sin(a)*r;
      if(okRaw(bx,by)){const g=groundH(bx,by),yw=a+1.57;tlPut(B,TL.box,5.0,1.1,1.3,bx,g+.9,by,'#9c8c6c',yw);tlPut(B,TL.box,4.0,.9,1.1,bx,g+1.8,by,'#8a7c5e',yw);}}
    {const wx=c.x+(R()-.5)*46,wy=c.y+(R()-.5)*46;if(ok(wx,wy)){const g=groundH(wx,wy),yw=R()*3.14,cs=Math.cos(yw),sn=Math.sin(yw);tlPut(B,TL.box,4.5,1.1,2.0,wx,g+.8,wy,'#242220',yw,0,.08);tlPut(B,TL.box,2.1,.85,1.8,wx-cs*.25,g+1.65,wy+sn*.25,'#3d2b22',yw,0,.08);}}
    if(kind==='me'){
      for(let k=0;k<2;k++){
        const x=c.x+(R()-.5)*CELL*2.2,y=c.y+(R()-.5)*CELL*2.2;if(!ok(x,y))continue;const g=groundH(x,y),aw=TL_AWN[(R()*TL_AWN.length)|0];
        for(const [dx,dz] of[[-1.6,-1.2],[1.6,-1.2],[-1.6,1.2],[1.6,1.2]])tlPut(B,TL.cyl5,.12,3,.12,x+dx,g+2.1,y+dz,'#5a4a3a');
        tlPut(B,TL.box,4,.2,3.2,x,g+3.7,y,aw[k&1],0,.1);tlPut(B,TL.box,3.4,1,1.2,x,g+1.5,y,'#8a6a3c');
      }
    }else{
      for(let k=0;k<2;k++){
        const x=c.x+(k?16:-16)+(R()-.5)*8,y=c.y+(R()-.5)*18;if(!ok(x,y))continue;const g=groundH(x,y);
        tlPut(B,TL.cyl5,.12,3.2,.12,x,g+2.2,y,'#4a443c');
        tlPut(B,TL.cone,2.6,1.1,2.6,x,g+4.0,y,k?'#2f5d7a':'#9c3e32');
      }
    }
  }
}
// map-wide: pick one mosque per non-hamlet town (the biggest building nearest the centre) - returns Set of building indices
function tlMosques(){return [];const out=new Set(),M=G.map;if(!M.cities)return out;
  for(const c of M.cities){if(c.ham||!TL_ME[c.style])continue;let bi=-1,bs=1e18;M.cityBlds.forEach((b,i)=>{if(b.w<26||b.h>34)return;const d=Math.hypot(b.x-c.x,b.y-c.y);if(d>c.r*.7)return;const s=d+(b.h>20?60:0);if(s<bs){bs=s;bi=i;}});if(bi>=0)out.add(bi);}
  return out;}

// ---- stage 2: Europe / snow-country / Korea & East-Asia towns ------------------------------------------------------------
const TL_KIND={mideast:'me',lebanon:'me',yemen:'me',southasia:'me',europe:'eu',russia:'eu',korea:'as',asia:'as',japan:'as'};
const TL_TILE=['#7c4636','#693c2e','#525a62','#475058','#84523e'],TL_PLEU=['#efe6d2','#e2d2b4','#d8c8a8','#f2ead8','#cfc3a6','#b9a98c'];
// pitched roof: two tilted slabs with eaves + a wall-coloured gable-end prism. Ridge along the longer side. snow = white cap.
function tlGable(pt,w,dd,top,rh,tile,wall,snow){const rz=dd>w*1.12,L=rz?dd:w,Wd=rz?w:dd,half=Wd/2+.9,a=Math.atan(rh/half),sw=half/Math.cos(a)+.15,off=half/2,y=top+(rh-.3)/2,ry=rz?Math.PI/2:0;
  pt(TL.gable,L,rh,Wd,0,top,0,wall,0,0,ry);
  for(const s of[-1,1]){pt(TL.box,L+1.6,.5,sw,rz?s*off:0,y,rz?0:s*off,tile,s*a,0,ry);if(snow)pt(TL.box,L+1.3,.55,sw*.97,rz?s*off:0,y+.42,rz?0:s*off,'#eef2f6',s*a,0,ry);}
  return rz;}
function tlTree(B,x,z,g,R,conifer){if(conifer){const h=9+R()*5;tlPut(B,TL.cyl5,.4,3,.4,x,g+1.5,z,'#4a3a2a');tlPut(B,TL.cone,3.2,h*.8,3.2,x,g+h*.4+2,z,'#26382a');}
  else{const h=5+R()*3;tlPut(B,TL.cyl5,.45,h,.45,x,g+h/2,z,'#52402d');tlPut(B,TL.sph,3.5,2.8,3.5,x,g+h+1.4,z,R()<.5?'#3e5230':'#4a5f38');}}
function tlOtherBuilding(B,W,BT,b,P,g,church,kind){
  const k=TL_KIND[b.style],snow=b.style==='russia'||G.map.theme==='snow';
  const tier=b.tier||(b.ham?'village':b.h>=28?'city':'town');
  if(k==='eu'&&(b.h>24||(tier==='city'&&b.h>=24)))return false;                      // tall urban blocks use downtown towers
  const R=mulberry(((b.x*13)^(b.y*7))|0),f=(R()*4)|0,yaw=(R()-.5)*.14+f*Math.PI/2,w=b.w*.94,dd=b.d*.94,h=typeof tlVisH==='function'?tlVisH(b):b.h;
  const cs=Math.cos(yaw),sn=Math.sin(yaw),X=(lx,lz)=>b.x+lx*cs+lz*sn,Z=(lx,lz)=>b.y-lx*sn+lz*cs;
  const pt=(g_,sx,sy,sz,lx,y,lz,c,tilt=0,roll=0,ry=0)=>tlPut(B,g_,sx,sy,sz,X(lx,lz),y,Z(lx,lz),c,yaw+ry,tilt,roll),bx=(sw,sh,sd,lx,y,lz,c,tilt=0)=>pt(TL.box,sw,sh,sd,lx,y,lz,c,tilt);
  let col=P[Math.floor(b.v*P.length)%P.length];if(k==='eu')col=TL_PLEU[(R()*TL_PLEU.length)|0];
  const wall=(ww,hh,dd_,lx,yb,lz,type)=>{W.box(ww,hh,dd_,X(lx,lz),yb+hh/2,Z(lx,lz),col,0,yaw,0);BT.push([yb+1,yb+hh,type,b.v]);};
  // Deep hillside stone foundation skirt so hillside homes never float
  bx(w+1.4,7.2,dd+1.4,0,g-2.0,0,'#8d887d');
  const plotPad=tier==='suburb'?7.5:tier==='village'?5:6;
  const plotC=snow?'#d9dde0':tier==='suburb'?'#5b6b44':tier==='village'?'#6e7552':k==='eu'?'#64704c':'#968d7a';
  bx(w+plotPad,.6,dd+plotPad,0,g+1,0,tlShade(plotC,.92+R()*.12));       // plot: muted lawn / snow / paving
  if(church==='vchurch'){
    col='#e6dfd0';const nw=Math.max(10,w*.72),nd=Math.max(10,dd*.85);
    wall(nw,7.5,nd,0,g,0,0);BT[BT.length-1][3]=.2;tlGable(pt,nw,nd,g+7.5,5.2,'#4d555e',col,snow);
    const tz=nd*.5+1.8;wall(4.6,12.5,4.6,0,g,tz,1);bx(5.2,.6,5.2,0,g+12.7,tz,tlShade(col,.9));
    pt(TL.cone4,3.4,10,3.4,0,g+17.5,tz,'#434e49',0,0,Math.PI/4);
    bx(.22,2.0,.22,0,g+23.2,tz,'#c4a03a');bx(1.2,.22,.22,0,g+23.5,tz,'#c4a03a');
    return true;}
  if(church){col='#e6dcc4';const nw=w*.62;wall(nw,12,dd*.92,0,g,0,0);BT[BT.length-1][3]=.2;tlGable(pt,nw,dd*.92,g+12,8,'#6b7682',col,snow);
    const tz=dd*.5+3;wall(8,h+14,8,0,g,tz,1);bx(9,.8,9,0,g+h+14.4,tz,tlShade(col,.9));bx(5,5,5,0,g+h+17,tz,col);
    pt(TL.cone4,5.8,15,5.8,0,g+h+22,tz,'#4d5a52',0,0,Math.PI/4);pt(TL.sph,.7,.7,.7,0,g+h+30.2,tz,'#c9a23a');bx(.3,2.6,.3,0,g+h+32,tz,'#c9a23a');bx(1.6,.3,.3,0,g+h+32.4,tz,'#c9a23a');
    bx(3,3,.4,0,g+h+9,tz+4.1,'#f4f0e2');bx(3.6,5.5,.4,0,g+3.2,tz+4.1,'#3a2c20');return true;}
  const hasWing=(tier==='suburb'||tier==='village')&&Math.max(w,dd)>=14&&R()<.40;
  if(k==='eu'){
    if((tier==='city'||tier==='town')&&(b.core||0)<.38&&R()<.34){      // CoH3 red-brick industrial / factory complex
      const brickPal=['#8c4a3a','#7b3f32','#965442','#6e3a2f'];col=brickPal[(R()*brickPal.length)|0];
      const fh=Math.min(28,Math.max(13,h*.72));
      bx(w+4.2,.5,dd+4.2,0,g+1.25,0,'#6e6f6a');                        // concrete loading apron
      wall(w,fh,dd,0,g,0,5.2);bx(w+.5,1.6,dd+.5,0,g+1.5,0,'#5d5952');
      const bays=Math.max(2,Math.min(3,(w/9)|0));
      for(let bi=0;bi<bays;bi++)bx(Math.min(5.2,w/(bays+1.1)),4.8,.45,-w*.3+bi*(w*.6/Math.max(1,bays-1)),g+3.4,dd/2+.22,'#2c3034');
      tlGable(pt,w,dd,g+fh,Math.min(5.2,Math.min(w,dd)*.24),'#3b4147',col,snow);
      const sh=fh*1.18+10,sx=-w*.34,sz=-dd*.34;
      pt(TL.cyl,1.4,sh,1.4,sx,g+sh/2,sz,'#7a3e31');pt(TL.cyl,1.65,2.4,1.65,sx,g+sh-.8,sz,'#272625');
      return true;}
    if((tier==='city'||tier==='town')&&w>=20&&dd>=20){                 // CoH3 perimeter courtyard apartment block
      const th=Math.max(4.6,Math.min(w,dd)*.28),fh=Math.min(34,Math.max(18,h*.78)),tile=snow?'#4f4440':TL_TILE[(R()*TL_TILE.length)|0];
      bx(w-th*1.4,.45,dd-th*1.4,0,g+1.22,0,'#7d7b73');                 // paved inner courtyard
      const sideD=Math.max(2,dd-th*2);
      wall(w,fh,th,0,g,-(dd-th)/2,2);wall(w,fh,th,0,g,(dd-th)/2,2);
      wall(th,fh,sideD,-(w-th)/2,g,0,2);wall(th,fh,sideD,(w-th)/2,g,0,2);
      bx(w+.4,1.4,th+.4,0,g+1.4,-(dd-th)/2,tlShade(col,.62));bx(w+.4,1.4,th+.4,0,g+1.4,(dd-th)/2,tlShade(col,.62));
      bx(th+.4,1.4,sideD,0-(w-th)/2,g+1.4,0,tlShade(col,.62));bx(th+.4,1.4,sideD,(w-th)/2,g+1.4,0,tlShade(col,.62));
      const rh=Math.max(3.6,th*.52);
      tlGable(pt,w,th,g+fh,rh,tile,col,snow);                          // pitched roofs along opposite wings
      bx(w+.8,1.2,th+.8,0,g+fh+.5,-(dd-th)/2,tile);bx(w+.8,1.2,th+.8,0,g+fh+.5,(dd-th)/2,tile);
      bx(th+.8,1.2,sideD,-(w-th)/2,g+fh+.5,0,tile);bx(th+.8,1.2,sideD,(w-th)/2,g+fh+.5,0,tile);
      bx(1.8,rh*.7+3,1.8,(R()-.5)*w*.35,g+fh+rh*.35+1.5,(dd-th)/2,'#7b483a');
      tlTree(B,X(0,0),Z(0,0),g+1.2,R,snow);
      return true;}
    wall(w,h,dd,0,g,0,2);bx(w+.4,1.4,dd+.4,0,g+1.4,0,tlShade(col,.62));                     // stone plinth
    const rh=Math.max(tier==='village'?3.6:4.5,Math.min(w,dd)*(snow?.5:tier==='village'?.42:.38)),tile=snow?'#4f4440':TL_TILE[(R()*TL_TILE.length)|0];
    const rz=tlGable(pt,w,dd,g+h,rh,tile,col,snow);
    if(hasWing){const s=R()<.5?-1:1,ww=w*.46,wd=dd*.50,wh=Math.max(4.6,h*.72),wx=s*w*.36;bx(ww+1,6,wd+1,wx,g-1.8,0,'#8d887d');wall(ww,wh,wd,wx,g,0,2);tlGable(pt,ww,wd,g+wh,Math.min(ww,wd)*.38,tile,col,snow);}
    // eave gutters, chimney, porch canopy over the door, garden fence, trees
    bx(w+1.8,.3,.3,0,g+h-.2,dd/2+.9,'#3a3a38');
    const cx=(R()-.5)*w*.5;bx(1.8,rh*.7+3,1.8,cx,g+h+rh*.35+1.5,0,'#7b483a');
    const dx=(R()-.5)*w*.4;bx(4.2,.4,2.2,dx,g+6.2,dd/2+1.2,tile);bx(.3,5,.3,dx-1.8,g+3.7,dd/2+2.1,'#5a4a3a');bx(.3,5,.3,dx+1.8,g+3.7,dd/2+2.1,'#5a4a3a');bx(2.6,4.6,.4,dx,g+3.3,dd/2+.25,TL_ACC[(R()*TL_ACC.length)|0]);
    if(tier==='suburb'||tier==='village'||b.h<14){const fc=snow?'#e8e4da':tier==='village'?'#7e7768':'#dcd5c6',fh=tier==='village'?.9:1.2,fp=tier==='suburb'?3.0:2.2;
      bx(w+fp*1.6,fh,.3,0,g+1.3+fh/2,-dd/2-fp,fc);bx(.3,fh,dd+fp*1.6,-w/2-fp,g+1.3+fh/2,0,fc);bx(.3,fh,dd+fp*1.6,w/2+fp,g+1.3+fh/2,0,fc);bx((w+fp*1.6)*.3,fh,.3,-(w+fp*1.6)*.35,g+1.3+fh/2,dd/2+fp,fc);bx((w+fp*1.6)*.3,fh,.3,(w+fp*1.6)*.35,g+1.3+fh/2,dd/2+fp,fc);}
    if(R()<(tier==='suburb'||tier==='village'?.85:.6))tlTree(B,X(w/2+2.5,dd/2-1),Z(w/2+2.5,dd/2-1),g+1,R,snow);
    return true;}
  // Korea / East Asia: suburbs/villages get residential homes & yards (no signs); urban towers get roof clutter and shop signs
  wall(w,h,dd,0,g,0,0);bx(w+.4,1.4,dd+.4,0,g+1.3,0,tlShade(col,.62));
  if(tier==='suburb'||tier==='village'||b.h<26){const sq=Math.abs(w-dd)<5,tile=b.style==='korea'||b.style==='japan'?'#46525c':'#544842';
    if(sq){bx(w+2.4,.6,dd+2.4,0,g+h+.3,0,tile);pt(TL.cone4,(w+1.6)/1.414,Math.min(w,dd)*.34,(dd+1.6)/1.414,0,g+h+Math.min(w,dd)*.17+.6,0,tile,0,0,Math.PI/4);}
    else tlGable(pt,w,dd,g+h,Math.min(w,dd)*(tier==='village'?.36:.3),tile,col,snow);
    if(hasWing){const s=R()<.5?-1:1,ww=w*.46,wd=dd*.48,wh=Math.max(4.6,h*.72),wx=s*w*.35;bx(ww+1,6,wd+1,wx,g-1.8,0,'#8d887d');wall(ww,wh,wd,wx,g,0,0);tlGable(pt,ww,wd,g+wh,Math.min(ww,wd)*.30,tile,col,snow);}
    if(tier==='suburb'||tier==='village'){
      const fc=tier==='village'?'#7b7466':'#d4cec0',fh=tier==='village'?.9:1.15,fp=tier==='suburb'?2.8:2.1;
      bx(w+fp*1.6,fh,.3,0,g+1.3+fh/2,-dd/2-fp,fc);bx(.3,fh,dd+fp*1.6,-w/2-fp,g+1.3+fh/2,0,fc);bx(.3,fh,dd+fp*1.6,w/2+fp,g+1.3+fh/2,0,fc);
      if(tier==='suburb'){const dx=(R()-.5)*w*.35;bx(3.8,.35,2,dx,g+5.6,dd/2+1.1,tile);bx(.28,4.4,.28,dx-1.6,g+3.4,dd/2+1.9,'#5a4a3a');bx(.28,4.4,.28,dx+1.6,g+3.4,dd/2+1.9,'#5a4a3a');}
    }}
  else{const top=g+h;bx(w+.4,1.3,.8,0,top+.65,dd/2,col);bx(w+.4,1.3,.8,0,top+.65,-dd/2,col);bx(.8,1.3,dd,-w/2,top+.65,0,col);bx(.8,1.3,dd,w/2,top+.65,0,col);
    const n=1+((R()*3)|0);for(let q=0;q<n;q++){const rx=(R()-.5)*w*.6,rz2=(R()-.5)*dd*.6,kk=R();if(kk<.4){pt(TL.cyl,1.7,2.6,1.7,rx,top+1.8,rz2,'#e9e6df');}else if(kk<.7)bx(3,2,2.4,rx,top+1.6,rz2,'#c9c9c4');else{bx(.25,6,.25,rx,top+3.3,rz2,'#666');bx(3,.2,.2,rx,top+5.5,rz2,'#666');}}
    for(let q=0;q<3;q++)bx(w*.22,2.4,.5,-w*.3+q*w*.3,g+3.6,dd/2+.3,['#b84a3c','#2e608e','#c9a236','#3a7a4e'][(R()*4)|0]);}   // shop signs
  if(R()<(tier==='suburb'||tier==='village'?.85:.5))tlTree(B,X(w/2+2,dd/2),Z(w/2+2,dd/2),g+1,R,false);
  return true;}
function tlLandmarks(){const out=new Map(),M=G.map;if(!M.cities)return out;
  for(const c of M.cities){const k=TL_KIND[c.style];if(!k||(c.ham&&!c.tier))continue;
    if(c.tier==='village'){
      let cnt=0,bi=-1,bs=1e18;
      M.cityBlds.forEach((b,i)=>{const d=Math.hypot(b.x-c.x,b.y-c.y);if(d>c.r*1.15)return;cnt++;if(b.w<14||b.h>14||out.has(i))return;if(d<bs){bs=d;bi=i;}});
      if(cnt>=5&&bi>=0)out.set(bi,k==='me'?'vmosque':k==='eu'?'vchurch':'');
      continue;}
    let bi=-1,bs=1e18;M.cityBlds.forEach((b,i)=>{if(b.w<26||b.h>(k==='me'?34:24)||out.has(i))return;const d=Math.hypot(b.x-c.x,b.y-c.y);if(d>c.r*.7)return;const s=d+(b.h>20?60:0);if(s<bs){bs=s;bi=i;}});if(bi>=0)out.set(bi,k==='me'?'mosque':k==='eu'?'church':'');}
  return out;}

// towns as chunks: every building belongs to its nearest town / hamlet centre (cached per map)
function tlChunks(){const M=G.map;if(M._tlCk)return M._tlCk;const cs=M.cities||[],m=new Map(),stDone=new Set(),TS=1000;
  M.cityBlds.forEach((b,bi)=>{let k=-1,bd=1e18;cs.forEach((c,i)=>{const d=Math.hypot(b.x-c.x,b.y-c.y)/(c.r+CELL);if(d<bd){bd=d;k=i;}});if(bd>1.6)k=-1;const isH=k>=0&&cs[k].ham&&!cs[k].tier,tx=(b.x/TS)|0,ty=(b.y/TS)|0,hk=(isH?'h':k)+':'+tx+','+ty;
    if(!m.has(hk)){const ct=!isH&&k>=0&&!stDone.has(k)?(stDone.add(k),cs[k]):null;m.set(hk,{key:hk,city:ct,items:[]});}m.get(hk).items.push([bi,b]);});
  const out=[...m.values()];
  if((typeof gfxLow!=='function'||!gfxLow())&&M.microPlaces&&M.microPlaces.length)out.push({key:'micro',city:null,micro:true,items:[]});
  return M._tlCk=out;}

// Static 3D neighboring villages & stone hilltop landmarks (1 merged draw call; zero M.cityBlds / G.grid / sim overhead)
function tlBuildMicro(B,W,BT){
  const M=G.map;if(!M||!M.microPlaces||!M.microPlaces.length)return;
  const st=(M.gmMeta&&M.gmMeta.style)||'mideast';
  const isGreen=M.theme==='green'||st==='lebanon';
  const isSnow=M.theme==='snow';
  const kind=TL_KIND[st]||'me';
  const rm=G.roadMask;
  const wallPal=st==='lebanon'?TL_LEB_WALL
    :(kind==='eu')?TL_PLEU
    :(kind==='as')?['#d0d0cb','#c4c8cc','#dbd8d0']
    :['#ded0b4','#d4c29e','#e6dcc6','#c9b38c'];
  const tilePal=st==='lebanon'?['#8c4f3d','#7b4435']:TL_TILE;
  const fortRe=/castle|fort|citadel|qalaat|beaufort|tower|monastery|abbey|palace/i;
  const oils=M.oil||[],flds=M.fields||[],brs=M.bridges||[],bs=typeof BASES!=='undefined'?BASES:[];
  const nearBlock=(x,y)=>{
    for(let i=0;i<oils.length;i++)if(Math.hypot(x-oils[i].x,y-oils[i].y)<52)return true;
    for(let i=0;i<flds.length;i++)if(Math.hypot(x-flds[i].x,y-flds[i].y)<Math.max(52,(flds[i].r||40)+24))return true;
    for(let i=0;i<brs.length;i++)if(Math.hypot(x-brs[i].x,y-brs[i].y)<60)return true;
    for(let i=0;i<bs.length;i++)if(Math.hypot(x-bs[i][0],y-bs[i][1])<210)return true;
    return false;
  };
  const onRoad=(x,y)=>{
    if(!rm||!rm.d)return false;
    const rx=(x/rm.C)|0,ry=(y/rm.C)|0;
    return rx>=0&&ry>=0&&rx<rm.w&&ry<rm.h&&rm.d[ry*rm.w+rx]>0;
  };
  for(let i=0;i<M.microPlaces.length;i++){
    const mp=M.microPlaces[i];
    if(nearBlock(mp.x,mp.y))continue;
    const R=mulberry((((mp.x|0)*73856093)^((mp.y|0)*19349663)^13)>>>0);
    if(mp.kind==='l'){
      const g0=groundH(mp.x,mp.y)-1;
      if(fortRe.test(mp.name||'')){
        // Dramatic miniature stone hilltop fortress / castle (Beaufort Castle, etc.)
        tlPut(B,TL.box,26,8,22,mp.x,g0-1.5,mp.y,'#8d8677');
        tlPut(B,TL.box,18,12,16,mp.x,g0+5.5,mp.y,'#b8b09e',.18);
        tlPut(B,TL.box,22,7,2.4,mp.x,g0+3.5,mp.y+9.5,'#a69f8f',.18);
        tlPut(B,TL.box,22,7,2.4,mp.x,g0+3.5,mp.y-9.5,'#a69f8f',.18);
        for(const [sx,sz] of [[-11,9],[11,-9]]){
          tlPut(B,TL.box,7,16,7,mp.x+sx,g0+7.5,mp.y+sz,'#afa896',.18);
          tlPut(B,TL.box,8,1.5,8,mp.x+sx,g0+15.6,mp.y+sz,'#8e887a',.18);
        }
        tlPut(B,TL.box,12,.5,10,mp.x,g0+11.7,mp.y,'#6b655a',.18);
        if(isGreen){for(let k=0;k<3;k++){const a=k*2.1+R()*.5;tlCypress(B,mp.x+Math.cos(a)*17,mp.y+Math.sin(a)*16,groundH(mp.x+Math.cos(a)*17,mp.y+Math.sin(a)*16),R);}}
      }else{
        // Hilltop stone overlook / memorial terrace (Mlita, Nabeh al-Tase, ridge posts)
        tlPut(B,TL.box,20,6.5,16,mp.x,g0-1.2,mp.y,'#948d7e');
        tlPut(B,TL.box,16,1.6,12,mp.x,g0+2.4,mp.y,'#b6b0a2');
        tlPut(B,TL.box,9,4.5,6.5,mp.x-2,g0+5.0,mp.y-1,'#c6c0b2',.1);
        tlPut(B,TL.box,4.2,3.4,4.2,mp.x+4.2,g0+4.4,mp.y+2.0,'#8d887d',.1);
        tlPut(B,TL.cyl5,.22,12,.22,mp.x+3,g0+8.5,mp.y-2.5,'#5e6468');
        if(isGreen){
          for(let k=0;k<4;k++){const a=k*1.55+R()*.5,rx=mp.x+Math.cos(a)*13,rz=mp.y+Math.sin(a)*12;
            if(k&1)tlCypress(B,rx,rz,groundH(rx,rz),R);else tlOlive(B,rx,rz,groundH(rx,rz),R);}
        }
      }
      continue;
    }
    // Clustered 3D miniature village or district homes
    const n=mp.kind==='d'?9:6;
    let built=0;
    for(let tries=0;tries<n*4&&built<n;tries++){
      const a=R()*Math.PI*2,rad=11+R()*(mp.kind==='d'?28:23);
      const hx=mp.x+Math.cos(a)*rad,hy=mp.y+Math.sin(a)*rad;
      if(M.edge(hx,hy)>-14||onRoad(hx,hy))continue;
      const g=groundH(hx,hy)-1;
      const hw=10+R()*7,hd=8+R()*6,hh=5.0+R()*5.5,yaw=(R()-.5)*1.2;
      const wc=wallPal[(R()*wallPal.length)|0],cs=Math.cos(yaw),sn=Math.sin(yaw);
      const X=(lx,lz)=>hx+lx*cs+lz*sn,Z=(lx,lz)=>hy-lx*sn+lz*cs;
      const pt=(g_,sx,sy,sz,lx,y,lz,c,tilt=0,roll=0,ry=0)=>tlPut(B,g_,sx,sy,sz,X(lx,lz),y,Z(lx,lz),c,yaw+ry,tilt,roll);
      // Deep limestone skirt anchors every miniature home into hillsides
      tlPut(B,TL.box,hw+1.0,6.5,hd+1.0,hx,g-2.2,hy,'#948d7e',yaw);
      W.box(hw,hh,hd,hx,g+hh*.5,hy,wc,0,yaw,0);
      BT.push([g+1,g+hh,kind==='me'?4.15:kind==='eu'?2:0,R()]);
      const pitched=st==='lebanon'?(R()<.25):(kind==='eu'||kind==='as');
      if(pitched){
        tlGable(pt,hw,hd,g+hh,Math.max(2.6,Math.min(hw,hd)*.30),tilePal[(R()*tilePal.length)|0],wc,isSnow);
      }else{
        tlPut(B,TL.box,hw+.3,.65,hd+.3,hx,g+hh+.25,hy,tlShade(wc,1.04),yaw);
        tlPut(B,TL.box,hw*.34,2.0,hd*.34,X(-hw*.18,-hd*.15),g+hh+1.3,Z(-hw*.18,-hd*.15),tlShade(wc,1.02),yaw);
      }
      built++;
    }
    const nt=3+((R()*2)|0);
    for(let k=0;k<nt;k++){
      const a=k*Math.PI*2/nt+R()*.6,rad=22+R()*16,tx=mp.x+Math.cos(a)*rad,ty=mp.y+Math.sin(a)*rad;
      if(M.edge(tx,ty)>-12||onRoad(tx,ty))continue;
      const g=groundH(tx,ty);
      if(kind==='me'&&isGreen){if(k&1)tlCypress(B,tx,ty,g,R);else tlOlive(B,tx,ty,g,R);}
      else if(kind==='me')tlPalm(B,tx,ty,g,R);
      else tlTree(B,tx,ty,g,R,isSnow);
    }
  }
}

/* ===== power plant model (Infrastructure): turbine hall, two striped stacks, a cooling tower, a transformer yard with pylons and a fence.
   Owner colour shows on the flag. Same builder API as the oil derrick (Bld/mesh). ===== */

/* Capturable buildings of Battle: Quarry, Mine, Field Hospital (the Power plant reuses plantObj). Each one merged mesh (Bld) + an owner flag.
   Look only; effects are in 03-sim.js (TB). Real-world detail: stepped rock faces, crusher + conveyor, headframe + wheel, canvas tents. */
const TL_TECH_G={};let TL_FLAG_G=null;
function _tlKeep(g){return typeof gcKeep==='function'?gcKeep(g):g;}
function techObj(o){const k=o.tb;if(k==='plant'){const r=plantObj(o);r.tb=1;return r;}
  const grp=new THREE.Group();
  let geo=TL_TECH_G[k];
  if(!geo){const B=Bld(),dk='#2c2e2c',tent='#9c9468',red='#b3322a',wh='#f1ede2',rk='#c2ad82',rk2='#a8946b',rk3='#8a7a58',gv='#a39b86';
  if(k==='hosp'){
    B.box(70,1.6,50,0,.8,0,'#8a8474');                                                                            // packed-earth pad
    for(const z of [-9,12]){B.box(28,8,14,-8,5,z,tent);B.cyl(7.4,7.4,28,3,-8,12.6,z,tent,0,0,Math.PI/2);B.box(.8,6,6,-22.4,4.5,z,'#5a5648');B.box(28,.8,.8,-8,9.4,z+7.2,'#8a846f');
      for(const q of [7.3,-7.3]){B.box(9,6.4,.3,-8,6.4,z+q,wh);B.box(1.8,5,.4,-8,6.4,z+q*1.01,red);B.box(5,1.8,.4,-8,6.4,z+q*1.01,red);}}              // two long canvas tents with a red cross panel each
    B.box(14,8,10,22,5,-6,'#d9d6cc');B.box(14,1.2,11,22,9.6,-6,'#a6a39a');B.box(3,5,.8,22,3.5,-.9,'#5d7380');B.box(1.2,3.4,.4,22,6,-.7,red);B.box(3.4,1.2,.4,22,6,-.7,red);   // prefab ward with a window and a cross
    B.box(1.4,22,1.4,-30,11,-18,'#55595c');B.box(12,8,.8,-30,21,-18,wh);B.box(2.4,6.4,.9,-30,21,-17.5,red);B.box(6.4,2.4,.9,-30,21,-17.5,red);   // tall sign board with a red cross (neutral)
    B.box(16,3.2,7,10,3.4,19,'#e9e7df');B.box(6,3.4,6.6,15,6.6,19,'#d8d6ce');B.box(.8,2.4,.9,9,5.6,22.6,red);B.box(2.4,.8,.9,9,5.6,22.6,red);for(const x of [6,14])B.cyl(1.5,1.5,1.2,10,x,1.5,22.6,dk,Math.PI/2),B.cyl(1.5,1.5,1.2,10,x,1.5,15.4,dk,Math.PI/2);   // ambulance
    B.box(3,.8,6.4,-24,2.2,-1,'#6a7360');B.box(.6,1.2,6.4,-22.6,1.8,-1,'#4b5246');B.box(3,.8,6.4,-20,2.2,-1,'#6a7360');   // stretchers
    B.box(7,5,5,-26,4,26,'#5f6b4f');B.box(5,1,5,-26,6.8,26,dk);B.cyl(.6,.6,5,6,-24,8.8,27,'#55595c');B.cyl(2.8,2.8,2,10,-12,3,26,'#6d6f6c');   // generator and fuel drum
    for(let i=0;i<5;i++)B.box(2.6,1.8,2.6,26+i*3.2,2.5,24,'#7d8a6b');for(let i=0;i<3;i++)B.box(2.6,1.8,2.6,28+i*3.2,4.3,24,'#8b9677');   // supply crates
    for(const sx of [-34,34])B.box(.5,3,48,sx,2,0,'#6a6658');
    B.box(5.4,1.1,1.4,18,2.1,21,'#8b846e');B.box(4.8,1.0,1.3,18,3.1,21,'#948d76');B.box(1.4,1.1,4.2,21.2,2.1,19.4,'#827b66'); // CoH3 entrance sandbags
    B.cyl(.85,.85,1.8,8,-20,2.5,24,'#6d382a');B.cyl(.85,.85,1.8,8,-18,2.5,24,'#4a5343');
  }else if(k==='quarry'){
    B.box(84,1.4,70,0,.5,0,gv);                                                                                      // gravel floor
    for(let t=0;t<4;t++){const y=3.5+t*7,w=60-t*8,d=14-t*1.2;B.box(w,7,d,-4-t*3,y,-26+t*3,t%2?rk:rk2);B.box(w-2,.9,d+.6,-4-t*3,y+3.7,-26+t*3,'#b8b09a');}   // stepped cut rock faces (benches)
    for(const x of [-26,-12,6,22])B.box(2.4,2.4,6,x,4.6,-18,rk3,.3,x*.1,.2);                                          // boulders at the toe of the face
    B.box(14,7,12,-20,4.5,10,'#8a8f86');B.box(10,10,8,-20,12,10,'#7f847b');B.box(12,2,10,-20,18,10,'#6c7068');   // crusher hall on a platform
    B.box(24,1.2,3,-4,7,10,dk,0,0,-.28);B.box(24,.6,3.6,-4,7.2,10,'#55595c',0,0,-.28);                              // conveyor belt, rising
    for(const x of [-10,0,8])B.box(.8,7,.8,x,3.5,10,'#55595c');
    for(const [x,z,h] of [[16,6,10],[22,8,7],[26,2,5]]){B.cyl(.4,h*.9,h,10,x,h/2+1,z,'#a39c88');}                    // conical stone piles
    B.box(10,4,6,28,4.2,-6,'#c9a227');B.box(5,3.4,5.6,31,7.2,-6,'#d9b43a');B.cyl(1.6,1.6,1,10,25,2.4,-3,dk,Math.PI/2);B.cyl(1.6,1.6,1,10,31,2.4,-3,dk,Math.PI/2);B.cyl(1.6,1.6,1,10,25,2.4,-9,dk,Math.PI/2);B.cyl(1.6,1.6,1,10,31,2.4,-9,dk,Math.PI/2);   // dump truck
    B.box(10,2,5,-4,2.5,-6,'#c9a227');B.box(5,.8,.8,2,6,-6,'#55595c',0,0,.7);B.box(3,1.6,2,6,7.6,-6,'#55595c');       // excavator
    B.box(8,4,5,-34,3.8,24,'#8d8a80');B.box(8.6,.9,5.6,-34,6.2,24,'#6f6c63');                                          // site cabin
    B.box(1.4,20,1.4,-36,10,-30,'#55595c');
    for(const bx_ of [-8,0,8])B.box(4.6,1.5,1.1,bx_,1.9,31,'#8f8d84');                                                // CoH3 concrete Jersey blocks
    B.box(4.8,1.1,1.4,-27,1.7,21,'#8b846e');B.box(4.2,1.0,1.3,-27,2.7,21,'#948d76');B.cyl(.8,.8,1.8,8,-24,2.1,24,'#6d382a');B.cyl(.8,.8,1.8,8,-22,2.1,24,'#4d5444');
  }else{
    B.box(76,1.4,66,0,.5,0,'#6f6a5c');                                                                                // trampled spoil ground
    B.box(1.8,36,1.8,-8,18,-4,'#4b5056',0,0,.18);B.box(1.8,36,1.8,-2,18,-4,'#4b5056',0,0,-.18);B.box(1.8,36,1.8,-8,18,4,'#4b5056',0,0,.18);B.box(1.8,36,1.8,-2,18,4,'#4b5056',0,0,-.18);   // headframe legs
    for(const y of [8,16,24])B.box(8,.8,.8,-5,y,-4,'#4b5056'),B.box(8,.8,.8,-5,y,4,'#4b5056');B.box(7,1.4,10,-5,36.5,0,'#3e4246');
    B.cyl(5.6,5.6,1.4,18,-5,38,-3,'#b7421f',Math.PI/2);B.cyl(5.6,5.6,1.4,18,-5,38,3,'#b7421f',Math.PI/2);B.cyl(1.3,1.3,8,8,-5,38,0,dk,Math.PI/2);   // two winding wheels
    B.box(14,8,12,-24,5,-2,'#8a8f86');B.box(15,1.2,13,-24,9.6,-2,'#6c7068');B.box(3,5,.8,-24,3.5,4.2,dk);                // winding house
    B.box(10,9,9,10,6,-14,'#7c7870');B.box(12,2,11,10,11.6,-14,'#686459');B.box(5,3,5,10,2.6,-6,'#5a5648');             // ore hopper and chute
    B.cyl(.4,14,13,12,24,7,-6,'#4a4640');B.cyl(.4,10,9,12,32,5,-12,'#524e44');B.cyl(.4,8,7,12,16,4,-24,'#46423a');     // spoil heaps (dark, steep)
    B.box(34,.5,.8,6,1.7,20,'#55595c');B.box(34,.5,.8,6,1.7,23,'#55595c');for(let x=-10;x<=22;x+=4)B.box(.8,.4,5,x,1.4,21.5,'#5a5348');   // rail track
    B.box(5,2.4,3.2,4,3.2,21.5,'#8c4a2a');B.box(5,2.4,3.2,12,3.2,21.5,'#8c4a2a');B.box(5,2.4,3.2,20,3.2,21.5,'#7a3e22');                  // ore carts
    for(const x of [2,6,10,14,18,22])B.cyl(.7,.7,.5,8,x,1.9,19.3,dk,Math.PI/2);
    B.box(.6,18,.6,-36,9,-30,'#55595c');B.box(5,2.2,3.6,-30,3.2,24,'#6a6a5a');B.box(3,2,3,-26,3,28,'#7d8a6b');
    B.box(5.0,1.1,1.4,-24,1.7,9.2,'#8b846e');B.box(4.4,1.0,1.3,-24,2.7,9.2,'#948d76');B.box(4.4,1.5,1.1,-16,1.9,9.2,'#8d8b82');
    B.cyl(.8,.8,1.8,8,-19,2.1,12.2,'#6d382a');B.cyl(.8,.8,1.8,8,-17,2.1,12.2,'#4b5344');
  }
  B.cyl(.4,.4,26,6,-41,13,k==='quarry'?-26:-28,'#8a8a84');                                                            // baked flagpole (saves 2 draw calls per building)
  geo=TL_TECH_G[k]=_tlKeep(B.geo());}
  const base=mesh(geo);base.castShadow=true;base.receiveShadow=true;base.updateMatrix();base.matrixAutoUpdate=false;grp.add(base);
  const fg=TL_FLAG_G||(TL_FLAG_G=_tlKeep(new THREE.PlaneGeometry(10,6).translate(5,0,0)));
  const flag=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0xd8d2c2,side:THREE.DoubleSide}));flag.position.set(-41,7,k==='quarry'?-26:-28);flag.castShadow=false;flag.receiveShadow=false;flag.userData.noDepth=true;grp.add(flag);
  grp.scale.setScalar(1.55);grp.position.set(o.x,groundH(o.x,o.y),o.y);grp.rotation.y=(o.x*.01)%6;grp.updateMatrix();grp.matrixAutoUpdate=false;WORLD.add(grp);return{grp,arm:null,flag,crank:null,tb:1,fy0:7,fy1:24};}
function plantObj(o){const grp=new THREE.Group();
  let geo=TL_TECH_G.plant;
  if(!geo){const B=Bld(),cn='#9a978d',cd='#6f6c63',dk='#2c2e2c';
  B.box(64,2,50,0,1,0,'#7c796f');                                   // slab
  B.box(40,15,22,-6,9.5,-6,cn);B.box(40,1.6,23,-6,17.8,-6,cd);B.box(40,3,.8,-6,12,5.1,'#5d7380');B.box(8,10,.8,-20,6,5.1,dk);   // turbine hall, roof lip, window band, door
  B.box(14,7,12,-24,5,12,'#8d8a80');B.box(10,5,8,-4,4,13,'#8d8a80');   // boiler annexes
  for(const x of [10,18]){B.cyl(2.1,2.6,36,12,x,19,-16,'#cfcac0');B.cyl(2.3,2.3,3,12,x,34,-16,'#a43a2c');B.cyl(2.2,2.2,3,12,x,28,-16,'#f1ece0');}   // stacks with red/white bands
  B.cyl(7.5,10.5,24,18,-24,13,-18,'#b3b0a6');B.cyl(7.6,7.6,1.4,18,-24,25.5,-18,'#8a877d');                                                   // cooling tower
  for(const z of [14,19,24]){B.box(4,5,4,18+((z*7)%5),3.5,z-12,dk);B.box(.8,6,.8,22,6,z-12,'#55595c');}   // transformers
  for(const x of [26,-30]){B.box(1.2,30,1.2,x,15,22,'#55595c',0,0,.16);B.box(1.2,30,1.2,x,15,26,'#55595c',0,0,-.16);B.box(1.4,1.4,10,x,26,24,'#55595c');B.box(1.4,1.4,10,x,22,24,'#55595c');}
  for(const sx of [-31,31])B.box(.5,4,48,sx,2,0,'#44484b');for(const sz of [-24,24])B.box(62,4,.5,0,2,sz,'#44484b');   // fence
  B.box(5.4,1.1,1.4,-10,2.55,20.5,'#8b846e');B.box(4.8,1.0,1.3,-10,3.55,20.5,'#948d76');B.box(1.4,1.1,3.6,-13,2.55,19,'#827b66'); // CoH3 gate cover
  B.box(4.6,1.5,1.1,-2,2.75,21.2,'#8f8d84');B.box(4.6,1.5,1.1,3.2,2.75,21.2,'#88867d');B.cyl(.85,.85,1.8,8,7.4,2.9,20,'#6d382a');B.cyl(.85,.85,1.8,8,9.4,2.9,20,'#4d5444');
  B.cyl(.4,.4,24,6,-41,12,-28,'#8a8a84');                           // baked flagpole (saves 2 draw calls per plant)
  geo=TL_TECH_G.plant=_tlKeep(B.geo());}
  const base=mesh(geo);base.castShadow=true;base.receiveShadow=true;base.updateMatrix();base.matrixAutoUpdate=false;grp.add(base);
  const fg=TL_FLAG_G||(TL_FLAG_G=_tlKeep(new THREE.PlaneGeometry(10,6).translate(5,0,0)));
  const flag=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({color:0xd8d2c2,side:THREE.DoubleSide}));flag.position.set(-41,7,-28);flag.castShadow=false;flag.receiveShadow=false;flag.userData.noDepth=true;grp.add(flag);
  grp.scale.setScalar(1.6);grp.position.set(o.x,groundH(o.x,o.y),o.y);grp.rotation.y=(o.x*.01)%6;grp.updateMatrix();grp.matrixAutoUpdate=false;WORLD.add(grp);return{grp,arm:null,flag,crank:null,pw:1,fy0:7,fy1:22};}

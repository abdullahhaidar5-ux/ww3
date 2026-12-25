/* ===== Deep Faction 3D Looks, Single-Mesh Vehicle Attachments, Veterancy Props & Territory Markers =====
   Strictly preserves weather() customProgramCacheKey, SOLB instancing, staticMerge, chunkDM(), and single merged Bld().
   Phone/low budgets skip extra attachments; each decorated vehicle adds at most ONE cached merged mesh (noDecal/noRig). */

// Deepen SOLX / FLOOK / CAMOX / AIRX so all 22 playable nations have crisp visual individuality
(function _flkSeedTables(){
  if(typeof SOLX!=='undefined'){
    if(!SOLX.JP)SOLX.JP={u:'#59603f',h:'#434a30',s:'west'};
    if(!SOLX.FR)SOLX.FR={u:'#6d7250',h:'#4a5238',s:'west'};
    if(!SOLX.DE)SOLX.DE={u:'#59653f',h:'#3a4430',s:'west'};
    if(!SOLX.GB)SOLX.GB={u:'#7b7552',h:'#59593b',s:'west'};
  }
  if(typeof FLOOK!=='undefined'){
    if(!FLOOK.RV)FLOOK.RV={veh:'#5f5b4e',ca:'#433f36',cb:'#2e2c26',uni:'#444838',pat:0};
    if(!FLOOK.OB)FLOOK.OB={veh:'#6c6e58',ca:'#4d4e3e',cb:'#2f3126',uni:'#5c6048',pat:2};
    if(!FLOOK.JP)FLOOK.JP={veh:'#556242',ca:'#3a442d',cb:'#2a2d22',uni:'#59603f',pat:0};
  }
  if(typeof CAMOX!=='undefined'){
    if(!CAMOX.RV)CAMOX.RV={p:0,s:1.1,c:'#7e7866',t:'#1d7a42',w:1};
    if(!CAMOX.OB)CAMOX.OB={p:2,s:1.0,c:'#3f4434',t:'#209e4c',w:1};
    if(!CAMOX.JP)CAMOX.JP={p:0,s:1.2,c:'#6e7858',t:'#c8202c',w:2};
  }
  if(typeof AIRX!=='undefined'){
    if(!AIRX.RV)AIRX.RV={b:'#968a6c',p:0,a:'#6d6046',m:'#55513d',c:'#b0a282',s:1,h:{b:'#5d5846',p:0,a:'#464234',m:'#37342a',c:'#706a56'}};
    if(!AIRX.OB)AIRX.OB={b:'#8d8a74',p:0,a:'#625f4d',m:'#4d4c3e',c:'#a6a28a',s:1,h:{b:'#545642',p:3}};
    if(!AIRX.JP)AIRX.JP={b:'#6c7c92',p:3,h:{b:'#4b5642',p:3}};
  }
})();

const FLK={
  G:null,kitCache:new Map(),terrGeo:new Map(),terrPool:[],rallyPool:[],rallyGeo:new Map(),hooked:0,
  biomeMul:{desert:[1.06,1.01,0.92],green:[0.95,1.02,0.94],snow:[0.98,1.01,1.08]}
};

function _flkSkip(){
  return (typeof GFX_PHONE!=='undefined'&&GFX_PHONE)||(typeof fxLv==='function'&&fxLv()>=2);
}
function _flkTint(hex){
  const th=(G&&G.map&&G.map.theme)||'desert',wk=(G&&G.wx&&G.wx.k)||'clear';
  const m=FLK.biomeMul[th]||FLK.biomeMul.desert;
  const c=new THREE.Color(hex);
  c.setRGB(Math.min(1,c.r*m[0]),Math.min(1,c.g*m[1]),Math.min(1,c.b*m[2]));
  if(th==='snow'||wk==='snow'||wk==='blizzard')c.lerp(new THREE.Color('#dce3e8'),.28);
  return '#'+c.getHexString();
}

// Single merged Bld() geometry cached per (fac|cls|rankTier|inv|mod|col|theme) -> at most 1 draw call per decorated vehicle.
// Vehicle root frame (o) faces +X forward, -X rear, +/-Z sides; tanks already carry raycast-fitted kitGeo() and tankModGeo().
function _flkKitGeo(fac,cls,rank,mod,inv,col){
  const rt=rank>=3?3:rank>=1?1:0,th=(G&&G.map&&G.map.theme)||'desert';
  const k=fac+'|'+cls+'|'+rt+'|'+mod+'|'+inv+'|'+(rt>=3||inv?col:'')+'|'+th;
  let geo=FLK.kitCache.get(k);if(geo)return geo;
  if(typeof Bld!=='function')return null;
  const B=Bld(),baseCol=_flkTint((FLOOK[fac]&&FLOOK[fac].veh)||'#5d604d'),dk='#2d312c';
  const isRes=fac==='IR'||fac==='RS'||fac==='DW'||fac==='RV'||fac==='OB';
  const isEur=fac==='RU'||fac==='KP'||fac==='UA'||fac==='CN';
  const isMec=fac==='TR'||fac==='SA'||fac==='PK'||fac==='AE'||fac==='EG'||fac==='IN';
  let any=false;
  if(cls!=='tank'&&mod>0){
    if(mod===1){
      if(isRes){
        B.box(2.0,2.8,10.6,12.2,4.1,0,'#46423a');
        for(let z=-4;z<=4;z+=2)B.box(1.1,1.6,.5,13.4,3.4,z,'#6e6656');
      }else if(isEur){
        B.box(2.6,2.2,10.4,12.2,3.8,0,baseCol,0,0,.22);
        B.box(1.0,.9,11.0,13.2,2.9,0,dk);
      }else{
        B.box(2.0,2.4,10.2,12.0,4.2,0,baseCol);
        B.box(1.0,1.2,11.0,13.1,3.2,0,dk);
      }
      any=true;
    }else if(mod===2){
      if(isRes){
        for(const s of [-1,1]){B.box(8.8,3.2,.45,-5.8,6.5,s*6.9,'#4b493c',s*.14,0,0);B.box(9.0,.4,.65,-5.8,8.0,s*6.9,'#262824');}
      }else if(isEur){
        for(const s of [-1,1]){B.box(9.6,.45,.55,-6.0,7.2,s*6.9,dk);B.box(9.6,.45,.55,-6.0,5.2,s*6.9,dk);
          for(let x=-10;x<=-2;x+=2)B.box(.32,2.6,.4,x,6.2,s*6.9,baseCol);}
      }else{
        for(const s of [-1,1]){B.box(9.2,2.6,.48,-6.0,6.2,s*6.8,baseCol);B.box(9.4,.42,.68,-6.0,7.5,s*6.8,dk);}
      }
      any=true;
    }else if(mod===3){
      if(isRes){
        B.box(3.2,2.0,3.2,-10.8,7.1,-3.6,'#3a382e');
        B.cyl(.10,.14,8.2,5,-10.8,11.8,-3.6,'#222420');
      }else if(isEur){
        B.box(2.8,2.4,2.8,-11.0,7.3,-3.8,dk);
        for(const z of [-4.4,-3.2])B.cyl(.09,.13,7.8,5,-11.0,11.4,z,'#242723');
      }else{
        B.cyl(1.4,1.6,1.2,10,-10.8,7.2,-3.6,'#d8d6ce');
        B.cyl(.11,.15,7.4,5,-11.0,11.2,-3.6,'#242723');
      }
      any=true;
    }
  }
  if(rt>=1){
    const ins=isRes?(fac==='OB'?'#22b855':'#2aa055'):isEur?'#c82828':isMec?'#d8b448':'#e2c052';
    const tri=rt>=3?'#f2cf58':ins;
    if(cls==='tank'){
      for(const s of [-1,1]){B.box(2.2,.8,.22,2.5,8.4,s*6.6,tri);B.box(2.5,.28,.24,2.5,7.85,s*6.6,ins);}
      B.cyl(.52,.52,.45,8,12.5,9.1,0,rt>=3?'#d8b248':'#dad4c4',0,0,Math.PI/2);
      // CoH3 veteran stowage: rear bustle canvas bedroll, strapped jerry cans & spare track bar
      B.cyl(.65,.65,4.2,8,-9.2,8.4,0,'#7b7454',Math.PI/2,0,0);
      B.box(.85,1.25,.55,-8.8,7.9,2.8,'#4f563e');B.box(.85,1.25,.55,-8.8,7.9,3.5,'#4a5039');
      B.box(3.4,.55,.85,6.8,6.2,0,'#2e2f2b');
    }else{
      for(const s of [-1,1])B.box(2.0,.72,.22,-1.0,6.2,s*7.4,tri);
      B.cyl(.55,.55,3.2,8,-7.4,6.4,0,'#756e50',Math.PI/2,0,0);
      B.box(.75,1.15,.50,-7.0,5.8,2.2,'#4f563e');
    }
    any=true;
  }
  if(rt>=3){B.cyl(.10,.15,8.5,5,-13.5,12.25,-4.2,dk);B.box(3.0,1.4,.16,-15.0,15.6,-4.2,col||'#d8b248');any=true;}
  if(inv){
    // Authentic captured trophy repaint: matte painted-over flank patch + captor color bar + rear spare wheel + compact field pennant
    for(const s of [-1,1]){B.box(6.8,1.5,.22,-2.0,5.2,s*10.7,'#3d4039');B.box(6.4,.62,.26,-2.0,5.3,s*10.82,col||'#d4ad2a');}
    B.cyl(1.45,1.45,.7,10,-12.6,5.2,0,'#1e201d',Math.PI/2,0,0);
    B.cyl(.09,.12,6.2,5,-12.8,10.2,4.0,dk);B.box(2.2,1.1,.14,-14.0,12.6,4.0,col||'#d4ad2a');
    any=true;
  }
  if(!any)return null;
  geo=B.geo();if(typeof gcKeep==='function')gcKeep(geo);
  FLK.kitCache.set(k,geo);return geo;
}

// Attach single cached merged mesh only on veteran, captured, or modded non-tank vehicles (stock tanks use kitGeo + tankModGeo)
function _flkDecorateUnit(e,o){
  if(!e||!o||e.isB||!e.s||e.s.dom==='air'||e.s.cls==='inf')return;
  const T=G&&G.teams&&G.teams[e.team];if(!T)return;
  const fac=T.fac||'',inv=(e.ofac&&e.ofac!==fac)?1:0,rank=e.rank||0,mod=e.mod||0;
  if(rank<1&&!inv&&(e.s.cls==='tank'||mod===0)){
    if(o.userData.flkGrp&&o.userData.flkGrp.parent){o.userData.flkGrp.parent.remove(o.userData.flkGrp);o.userData.flkGrp=null;}
    o.userData.flkKey=fac+'|'+rank+'|'+(e.ofac||'')+'|'+mod;
    return;
  }
  const key=fac+'|'+rank+'|'+(e.ofac||'')+'|'+mod;
  if(o.userData.flkKey===key)return;
  o.userData.flkKey=key;

  if(o.userData.flkGrp&&o.userData.flkGrp.parent)o.userData.flkGrp.parent.remove(o.userData.flkGrp);
  const geo=_flkKitGeo(fac,e.s.cls,rank,mod,inv,T.color||'#d8b248');
  if(!geo)return;
  const m=mesh(geo,typeof MAT!=='undefined'&&MAT.veh||undefined);
  m.userData.noRig=1;m.userData.noDecal=1;m.castShadow=false;m.receiveShadow=false;
  o.add(m);o.userData.flkGrp=m;
}

// Living territory props around held oil derricks: 10 regional mini-outpost silhouettes, ONE merged Bld() mesh per fac|col
function _flkTerrGeo(fac,col){
  const th=(G&&G.map&&G.map.theme)||'desert',k=fac+'|'+col+'|'+th;
  let geo=FLK.terrGeo.get(k);if(geo)return geo;
  if(typeof Bld!=='function')return null;
  const B=Bld(),f=fac||'',t=_flkTint;
  const pole=(x,z,h,fc)=>{B.cyl(.22,.26,h,5,x,h*.5,z,'#2b2e2a');B.box(.2,1.9,3.4,x,h-1.1,z+1.7,fc);};
  if(f==='IL'){
    B.box(4.6,4.2,1.0,0,2.1,2.6,t('#dad4c4'));B.box(4.6,4.2,1.0,0,2.1,-2.6,t('#dad4c4'));
    B.sph(2.1,0,4.8,0,t('#d2ccc0'),1,.8,1);pole(3.0,0,7.5,col);
  }else if(f==='RU'||f==='KP'||f==='UA'){
    B.cyl(2.6,2.6,5.2,8,0,2.0,0,t('#6a726a'),0,0,Math.PI/2);B.box(4.6,1.2,1.4,0,.6,3.2,t('#a69672'));
    B.box(.5,3.2,.5,4.2,1.5,2.2,'#2c302e',.5,0,.4);B.box(.5,3.2,.5,4.2,1.5,2.2,'#2c302e',-.5,0,-.4);
    if(f==='UA'){B.box(4.8,.45,.25,0,1.2,3.95,'#1c66d0');B.box(4.8,.45,.25,0,.75,3.95,'#f2c414');}
    pole(-2.8,0,7.5,col);
  }else if(f==='CN'||f==='JP'||f==='KR'){
    B.box(4.2,3.2,3.4,0,1.6,0,t('#dce0e2'));B.box(4.6,.35,3.8,0,3.35,0,t('#8c96a0'));
    B.box(3.4,.22,2.4,0,4.1,0,'#1e3a5a',.32,0,0);B.cyl(.18,.22,6.5,5,3.2,3.25,-1.5,'#c8cfd4');pole(-2.8,1.5,7.2,col);
  }else if(f==='IR'){
    B.box(4.4,3.8,3.6,0,1.9,0,t('#c8b48a'));B.box(4.6,.65,3.8,0,3.7,0,'#1e8c88');
    B.box(1.5,2.2,.4,0,1.1,1.85,'#1e1a14');pole(2.8,-1.2,8.0,col);
  }else if(f==='RS'){
    B.box(4.6,2.8,3.8,0,1.4,0,t('#a69e8e'));B.box(5.6,.35,4.6,0,3.1,1.0,t('#545e3e'),.18,0,0);
    for(const x of [-1.6,0,1.6])B.sph(1.1,x,.6,3.1,t('#b8a47c'),1.1,.65,.8);pole(-2.8,-1.0,7.5,col);
  }else if(f==='DW'){
    B.box(3.6,6.8,3.6,0,3.4,0,t('#b87d52'));B.box(3.8,.6,3.8,0,6.6,0,'#ebe4d4');
    for(const sx of [-1.4,0,1.4])B.box(.7,.8,.7,sx,7.2,1.5,'#ebe4d4');pole(2.4,0,8.2,col);
  }else if(f==='RV'){
    B.box(4.8,3.8,1.1,0,1.9,2.2,t('#929086'));B.box(4.8,.3,3.8,0,3.9,.5,t('#6a6c68'),.1,0,0);
    B.cyl(1.1,1.1,.7,8,3.0,.4,2.4,'#1e201e');B.cyl(1.1,1.1,.7,8,3.0,1.1,2.4,'#1e201e');pole(-2.6,-.8,7.6,col);
  }else if(f==='OB'){
    for(let i=0;i<4;i++)B.sph(1.4,-1.8+i*1.2,.7,2.4,t('#8c8270'),1.1,.7,.9);
    B.box(4.4,.3,3.2,0,2.8,0,t('#686a62'),.14,0,0);B.box(2.2,.9,2.2,-1.2,.45,-1.8,'#3a3c34');pole(2.4,-1.2,7.8,'#1ca64a');
  }else if(f==='SA'||f==='AE'||f==='EG'||f==='TR'||f==='PK'||f==='IN'){
    if(f==='TR')B.cyl(2.4,2.8,3.2,8,0,1.6,0,t('#9c9a90'));
    else{B.box(4.2,3.4,3.4,0,1.7,0,t('#d8cbb0'));B.box(4.8,.4,4.0,0,3.55,0,t('#c4b494'));}
    pole(2.8,0,7.8,col);
  }else{
    for(const x of [-1.6,0,1.6])B.box(1.5,2.4,1.5,x,1.2,2.4,t('#b8a67e'));
    B.cyl(1.6,1.6,3.4,8,-1.2,1.1,-1.0,t('#4e543e'),0,0,Math.PI/2);
    B.cyl(.08,.12,6.2,4,2.2,3.1,-1.8,'#242724');pole(2.8,1.2,7.6,col);
  }
  geo=B.geo();if(typeof gcKeep==='function')gcKeep(geo);
  FLK.terrGeo.set(k,geo);return geo;
}
function _flkRallyGeo(col){
  let g=FLK.rallyGeo.get(col);if(g)return g;
  if(typeof Bld!=='function')return null;
  const B=Bld();
  B.cyl(.32,.4,18,6,0,9,0,'#262926');
  B.box(.28,4.6,8.2,0,15.6,4.2,col);
  B.cyl(2.2,2.6,.6,10,0,.3,0,col);
  g=B.geo();if(typeof gcKeep==='function')gcKeep(g);
  FLK.rallyGeo.set(col,g);return g;
}
function _flkSyncTerritory(){
  if(!G||typeof SCN==='undefined'||!SCN||_flkSkip())return;
  if(FLK.G!==G){
    FLK.G=G;
    for(let i=0;i<FLK.terrPool.length;i++)if(FLK.terrPool[i].m)FLK.terrPool[i].m.visible=false;
    for(let i=0;i<FLK.rallyPool.length;i++)if(FLK.rallyPool[i].m)FLK.rallyPool[i].m.visible=false;
  }
  let idx=0;
  if(G.oil)for(let i=0;i<G.oil.length&&idx<12;i++){
    const o=G.oil[i];if(!o||o.owner==null||o.owner<0)continue;
    const T=G.teams&&G.teams[o.owner];if(!T)continue;
    const col=T.color||'#f2c94c',fac=T.fac||'',key=fac+'|'+col;
    let p=FLK.terrPool[idx];
    if(!p){
      const geo=_flkTerrGeo(fac,col);if(!geo)continue;
      const m=mesh(geo);m.userData.noRig=1;m.userData.noDecal=1;m.castShadow=false;
      SCN.add(m);p={m,key};FLK.terrPool.push(p);
    }else if(p.key!==key){
      const geo=_flkTerrGeo(fac,col);if(geo){p.m.geometry=geo;p.key=key;}
    }
    if(p.m.parent!==SCN)SCN.add(p.m);
    p.m.visible=true;p.m.position.set(o.x+24,groundH(o.x+24,o.y+24),o.y+24);
    idx++;
  }
  for(let i=idx;i<FLK.terrPool.length;i++)if(FLK.terrPool[i].m)FLK.terrPool[i].m.visible=false;

  // 3D animated building rally-point pennants (pooled Bld flag geometry)
  let ri=0;
  const now=performance.now()*.001,TM=G.teams&&typeof ME!=='undefined'&&G.teams[ME];
  if(TM&&G.sel&&typeof CATS!=='undefined'){
    const rCol=TM.color||'#38dcff';
    for(let i=0;i<G.sel.length&&ri<4;i++){
      const b=G.sel[i];if(!b||!b.isB||b.team!==ME||b.dead||b.built<1||!CATS.includes(b.kind))continue;
      const rr=b.rally||TM.rally;if(!rr)continue;
      let rp=FLK.rallyPool[ri];
      if(!rp){
        const geo=_flkRallyGeo(rCol);if(!geo)continue;
        const m=mesh(geo);m.userData.noRig=1;m.userData.noDecal=1;m.castShadow=false;
        SCN.add(m);rp={m,col:rCol};FLK.rallyPool.push(rp);
      }else if(rp.col!==rCol){
        const geo=_flkRallyGeo(rCol);if(geo){rp.m.geometry=geo;rp.col=rCol;}
      }
      if(rp.m.parent!==SCN)SCN.add(rp.m);
      rp.m.visible=true;rp.m.position.set(rr.x,groundH(rr.x,rr.y),rr.y);rp.m.rotation.y=Math.sin(now*3.5+ri)*.22;
      ri++;
    }
  }
  for(let i=ri;i<FLK.rallyPool.length;i++)if(FLK.rallyPool[i].m)FLK.rallyPool[i].m.visible=false;
}

function _flkHook(){
  if(FLK.hooked||typeof syncScene!=='function')return;FLK.hooked=1;
  const _ss=syncScene;
  syncScene=function(dt){
    _ss.apply(this,arguments);
    if(!G||G.headless||typeof OBJ==='undefined'||!G.ents||_flkSkip())return;
    let done=0;
    for(let i=0;i<G.ents.length&&done<8;i++){
      const e=G.ents[i];if(e.dead||e.isB||!e.vis||!e.s)continue;
      if(e.s.dom==='air'||e.s.cls==='inf')continue;
      const T=G.teams&&G.teams[e.team];if(!T)continue;
      const fac=T.fac||'',inv=(e.ofac&&e.ofac!==fac)?1:0,rank=e.rank||0,mod=e.mod||0;
      if(rank<1&&!inv&&(e.s.cls==='tank'||mod===0))continue;
      const o=OBJ.get(e.id);if(!o||!o.visible)continue;
      const key=fac+'|'+rank+'|'+(e.ofac||'')+'|'+mod;
      if(o.userData.flkKey!==key){_flkDecorateUnit(e,o);done++;}
    }
    _flkSyncTerritory();
  };
}
_flkHook();

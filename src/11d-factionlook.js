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
  G:null,kitCache:new Map(),terrGeo:new Map(),terrPool:[],hooked:0,
  biomeMul:{desert:[1.06,1.01,0.92],green:[0.95,1.02,0.94],snow:[0.98,1.01,1.08]}
};

function _flkSkip(){
  return (typeof GFX_PHONE!=='undefined'&&GFX_PHONE)||(typeof fxLv==='function'&&fxLv()>=2);
}
function _flkTint(hex){
  const th=(G&&G.map&&G.map.theme)||'desert',m=FLK.biomeMul[th]||FLK.biomeMul.desert;
  const c=new THREE.Color(hex);
  c.setRGB(Math.min(1,c.r*m[0]),Math.min(1,c.g*m[1]),Math.min(1,c.b*m[2]));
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
    }else{
      for(const s of [-1,1])B.box(2.0,.72,.22,-1.0,6.2,s*7.4,tri);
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
  const m=mesh(geo);
  m.userData.noRig=1;m.userData.noDecal=1;m.castShadow=false;m.receiveShadow=false;
  o.add(m);o.userData.flkGrp=m;
}

// Living territory props around held oil derricks: ONE merged Bld() mesh per team color
function _flkTerrGeo(col){
  let geo=FLK.terrGeo.get(col);if(geo)return geo;
  if(typeof Bld!=='function')return null;
  const B=Bld();
  B.cyl(.4,.4,7,6,0,3.5,0,'#3a3e38');
  B.box(3.4,2.2,2.4,2.8,1.1,1.2,'#8f7e58');
  B.box(.25,2.2,4.0,0,6.2,2.0,col);
  geo=B.geo();if(typeof gcKeep==='function')gcKeep(geo);
  FLK.terrGeo.set(col,geo);return geo;
}
function _flkSyncTerritory(){
  if(!G||!G.oil||typeof SCN==='undefined'||!SCN||_flkSkip())return;
  if(FLK.G!==G){
    FLK.G=G;
    for(let i=0;i<FLK.terrPool.length;i++)if(FLK.terrPool[i].m)FLK.terrPool[i].m.visible=false;
  }
  let idx=0;
  for(let i=0;i<G.oil.length&&idx<12;i++){
    const o=G.oil[i];if(!o||o.owner==null||o.owner<0)continue;
    const T=G.teams&&G.teams[o.owner];if(!T)continue;
    const col=T.color||'#f2c94c';
    let p=FLK.terrPool[idx];
    if(!p){
      const geo=_flkTerrGeo(col);if(!geo)continue;
      const m=mesh(geo);m.userData.noRig=1;m.userData.noDecal=1;m.castShadow=false;
      SCN.add(m);p={m,col};FLK.terrPool.push(p);
    }else if(p.col!==col){
      const geo=_flkTerrGeo(col);if(geo){p.m.geometry=geo;p.col=col;}
    }
    if(p.m.parent!==SCN)SCN.add(p.m);
    p.m.visible=true;p.m.position.set(o.x+24,groundH(o.x+24,o.y+24),o.y+24);
    idx++;
  }
  for(let i=idx;i<FLK.terrPool.length;i++)if(FLK.terrPool[i].m)FLK.terrPool[i].m.visible=false;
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

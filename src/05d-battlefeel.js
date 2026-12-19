/* ================= BATTLEFEEL view (Abdullah 2026-11-05 19:01): drifting smoke, wildfire flames, scorched ground =================
   Looks only. The sim (03g-battlefeel.js) sends FXE 'bfx' every ~2 s: wind, the densest smoke cells, burning cells and newly
   scorched cells. Flames and smoke are the game's own particles (budgeted by part()), spawned only for cells on screen, and
   they lean downwind. Scorch uses the decal pool. Nothing here touches the simulation. */
const BFV={wx:0,wy:0,smk:[],fire:[],t:0,G0:null,acc:0};
(function(){
  FXH.bfx=function(wx,wy,sm,fi,sc){if(BFV.G0!==G){BFV.G0=G;BFV.smk.length=0;BFV.fire.length=0;}BFV.wx=wx;BFV.wy=wy;BFV.t=0;BFV.smk.length=0;BFV.fire.length=0;
    const BFW=Math.ceil(MAPW/80);for(let i=0;i+1<sm.length;i+=2){const k=sm[i];BFV.smk.push([((k%BFW)+.5)*80,(((k/BFW)|0)+.5)*80,sm[i+1]/20]);}
    for(let i=0;i+1<fi.length;i+=2){const k=fi[i];BFV.fire.push([(k%GW)*CELL+CELL/2,((k/GW)|0)*CELL+CELL/2,fi[i+1]]);}
    let n=0;const sf=typeof scorchQ==='function'?scorchQ:scorch;for(const k of sc){if(n++>40)break;try{sf((k%GW)*CELL+CELL/2+rnd(-12,12),((k/GW)|0)*CELL+CELL/2+rnd(-12,12),rnd(15,24));}catch(_){}}};
  FXH.bfh=function(){};
  FXH.shout=function(ty,x,y,team){try{if(typeof bfShoutPlay==='function')bfShoutPlay(ty,x,y,team);}catch(_){}};
})();
const _BF_SMK_D=[.24,.23,.22],_BF_SMK_L=[.52,.51,.49],_BF_SMK_DES=[.58,.52,.43],_BF_SMK_2=[.66,.64,.60],_BF_FIR_2=[.36,.35,.33];
const _BF_OIL_C=[.038,.036,.035],_BF_OIL_C2=[.13,.125,.12],_BF_OIL_F1=[3.7,2.2,.72],_BF_OIL_F2=[3.2,1.2,.24];
const _BF_CRD_C=[.78,.80,.84],_BF_CRD_C2=[.60,.61,.64];
const _BF_OIL_MAX=12,_BF_OIL=[],_BF_CRD_MAX=18,_BF_CRD=[];let _bfOilI=0,_bfCrdI=0;
for(let i=0;i<_BF_OIL_MAX;i++)_BF_OIL.push({on:0,x:0,y:0,g:0,r:14,t:0,d:34,acc:0,facc:0,G0:null});
for(let i=0;i<_BF_CRD_MAX;i++)_BF_CRD.push({on:0,x:0,y:0,h:0,ca:1,sa:0,t:0,d:1.8,acc:0,G0:null});
function bfWindX(){return (BFV.wx||BFV.wy)?BFV.wx:7.0;}
function bfWindY(){return (BFV.wx||BFV.wy)?BFV.wy:2.2;}
function bfAddOilCol(x,y,r,dur){if(!G||G.headless)return;
  for(let i=0;i<_BF_OIL_MAX;i++){const c=_BF_OIL[i];if(c.on&&c.G0===G&&Math.hypot(c.x-x,c.y-y)<28){c.t=Math.min(c.t,3.5);c.d=Math.max(c.d,dur||34);c.r=Math.max(c.r,r||14);return;}}
  const c=_BF_OIL[_bfOilI++%_BF_OIL_MAX];c.on=1;c.x=x;c.y=y;c.g=typeof groundH==='function'?groundH(x,y):0;c.r=r||14;c.t=0;c.d=dur||rnd(28,42);c.acc=0;c.facc=0;c.G0=G;}
function bfAddCordite(x,y,h,ca,sa,dur){if(!G||G.headless)return;const c=_BF_CRD[_bfCrdI++%_BF_CRD_MAX];c.on=1;c.x=x;c.y=y;c.h=h;c.ca=ca;c.sa=sa;c.t=0;c.d=dur||rnd(1.5,2.2);c.acc=0;c.G0=G;}
function bfView(dt){if(!G||G.over)return;
  const B=typeof pBudget==='function'?pBudget():400,lv=(typeof fxLv==='function'&&fxLv())||0,wx=bfWindX(),wy=bfWindY();
  // tall wind-drifting dark oil-fire smoke columns from smoldering armored wrecks (gated smoothly by fxLv)
  const oilD=lv===0?1:lv===1?.72:lv===2?.44:lv===3?.20:0;
  if(oilD>0&&PARTS.length<B*.82){const busy=PARTS.length>B*.58?.45:1;
    for(let i=0;i<_BF_OIL_MAX;i++){const c=_BF_OIL[i];if(!c.on)continue;c.t+=dt;if(c.t>=c.d||c.G0!==G){c.on=0;continue;}
      if(!inView(c.x,c.y,.75))continue;
      const life=Math.max(0,Math.min(1,(c.d-c.t)/6.5)),sc=Math.max(.85,Math.min(1.45,c.r/13));
      c.acc+=dt*7.5*oilD*busy*life;
      while(c.acc>=1){c.acc-=1;const sx=c.x+rnd(-5,5),sy=c.y+rnd(-5,5);
        part({x:sx,y:sy,h:c.g+rnd(7,13),vx:wx*1.15+rnd(-3,3),vy:wy*1.15+rnd(-3,3),vh:rnd(3,9),f:.42,rise:rnd(48,74)*sc,c:_BF_OIL_C,c2:_BF_OIL_C2,ck:.72,s:rnd(8.5,14.5)*sc,g:rnd(12,19),d:rnd(1.8,3.0),a:.86*life,fxk:1,prio:1});}
      if(c.t<13&&lv<3){const fl=Math.max(0,1-c.t/13);c.facc+=dt*9*oilD*busy*fl;
        while(c.facc>=1){c.facc-=1;part({x:c.x+rnd(-4,4),y:c.y+rnd(-4,4),h:c.g+rnd(4,8),vx:wx*.32+rnd(-3,3),vy:wy*.32+rnd(-3,3),vh:rnd(12,26),rise:rnd(16,28),add:true,c:Math.random()<.45?_BF_OIL_F1:_BF_OIL_F2,s:rnd(5,9.5)*(.5+.5*fl),g:-2.5,d:rnd(.32,.62),a:.9*fl,prio:1});}}}}
  // pale barrel cordite wisps drifting from recently fired tank/artillery muzzles
  if(lv<3&&PARTS.length<B*.78){
    for(let i=0;i<_BF_CRD_MAX;i++){const c=_BF_CRD[i];if(!c.on)continue;c.t+=dt;if(c.t>=c.d||c.G0!==G){c.on=0;continue;}
      if(!inView(c.x,c.y,.2))continue;
      const life=1-c.t/c.d;c.acc+=dt*(lv>=2?6:12)*life;
      while(c.acc>=1){c.acc-=1;part({x:c.x+c.ca*rnd(0,2.5)+rnd(-.6,.6),y:c.y+c.sa*rnd(0,2.5)+rnd(-.6,.6),h:c.h+rnd(-.3,.9),vx:c.ca*rnd(4,10)*life+wx*.35,vy:c.sa*rnd(4,10)*life+wy*.35,vh:rnd(1,4),f:.32,rise:rnd(6,13),c:_BF_CRD_C,c2:_BF_CRD_C2,ck:.55,s:rnd(1.5,2.8),g:3.4,d:rnd(.55,1.0),a:.24*life,fxk:1,prio:0});}}}
  if(BFV.G0!==G||(!BFV.smk.length&&!BFV.fire.length))return;if((BFV.t+=dt)>2.0){BFV.fire.length=0;BFV.smk.length=0;}if(PARTS.length>B*.85)return;
  const gh=(x,y)=>typeof groundH==='function'?groundH(x,y):0,des=!(G.map&&(G.map.theme==='snow'||G.map.theme==='green'));
  if(lv<3)for(const [x,y,d] of BFV.smk){if(!inView(x,y,.3))continue;BFV.acc=0;const sk=Math.max(0,Math.min(1,(d-.15)/.55));if(sk>0&&Math.random()<dt*(.6+3.2*sk)*(lv>=2?.5:1)){const sx=x+rnd(-36,36),sy=y+rnd(-36,36);
    part({x:sx,y:sy,h:gh(sx,sy)+rnd(2,20),vx:BFV.wx*.9+rnd(-2,2),vy:BFV.wy*.9+rnd(-2,2),vh:rnd(0,3),rise:rnd(4,12),c:d>.7?_BF_SMK_D:(des?_BF_SMK_DES:_BF_SMK_L),c2:_BF_SMK_2,ck:.4,s:rnd(20,34)*(.6+.4*sk),g:3,d:rnd(.8,1.4),a:Math.min(.40,.36*sk)});}}
  for(const [x,y,h] of BFV.fire){if(!inView(x,y,.25))continue;const fx=x+rnd(-18,18),fy=y+rnd(-18,18),g0=gh(fx,fy),k=Math.min(1,h/1.4);
    if(Math.random()<dt*(3+6*h)){part({x:fx,y:fy,h:g0+1,vx:BFV.wx*.25,vy:BFV.wy*.25,vh:rnd(8,18),rise:rnd(14,24),add:true,c:Math.random()<.5?C_FIRE:C_FIRE2,s:rnd(6,13)*(.45+.55*k)*(h>=2.5?1.25:1),g:-3,d:rnd(.3,.65),a:.82*k});}
    if(k>0&&Math.random()<dt*1.8*k)part({x:fx,y:fy,h:g0+10,vx:BFV.wx*.7,vy:BFV.wy*.7,rise:rnd(24,40),c:C_DARK,c2:_BF_FIR_2,ck:.35,s:rnd(12,20)*(.55+.45*k),g:8,d:rnd(.75,1.3),a:.38*k});}}


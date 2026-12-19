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
function bfView(dt){if(!G||BFV.G0!==G||(!BFV.smk.length&&!BFV.fire.length))return;if(G.over||(BFV.t+=dt)>2.0){BFV.fire.length=0;BFV.smk.length=0;}const B=typeof pBudget==='function'?pBudget():400;if(PARTS.length>B*.85)return;
  const gh=(x,y)=>typeof groundH==='function'?groundH(x,y):0,wx=BFV.wx,wy=BFV.wy,des=!(G.map&&(G.map.theme==='snow'||G.map.theme==='green')),lv=(typeof fxLv==='function'&&fxLv())||0;
  if(lv<3)for(const [x,y,d] of BFV.smk){if(!inView(x,y,.3))continue;BFV.acc=0;const sk=Math.max(0,Math.min(1,(d-.15)/.55));if(sk>0&&Math.random()<dt*(.6+3.2*sk)*(lv>=2?.5:1)){const sx=x+rnd(-36,36),sy=y+rnd(-36,36);
    part({x:sx,y:sy,h:gh(sx,sy)+rnd(2,20),vx:wx*.9+rnd(-2,2),vy:wy*.9+rnd(-2,2),vh:rnd(0,3),rise:rnd(4,12),c:d>.7?_BF_SMK_D:(des?_BF_SMK_DES:_BF_SMK_L),c2:_BF_SMK_2,ck:.4,s:rnd(20,34)*(.6+.4*sk),g:3,d:rnd(.8,1.4),a:Math.min(.40,.36*sk)});}}
  for(const [x,y,h] of BFV.fire){if(!inView(x,y,.25))continue;const fx=x+rnd(-18,18),fy=y+rnd(-18,18),g0=gh(fx,fy),k=Math.min(1,h/1.4);
    if(Math.random()<dt*(3+6*h)){part({x:fx,y:fy,h:g0+1,vx:wx*.25,vy:wy*.25,vh:rnd(8,18),rise:rnd(14,24),add:true,c:Math.random()<.5?C_FIRE:C_FIRE2,s:rnd(6,13)*(.45+.55*k)*(h>=2.5?1.25:1),g:-3,d:rnd(.3,.65),a:.82*k});}
    if(k>0&&Math.random()<dt*1.8*k)part({x:fx,y:fy,h:g0+10,vx:wx*.7,vy:wy*.7,rise:rnd(24,40),c:C_DARK,c2:_BF_FIR_2,ck:.35,s:rnd(12,20)*(.55+.45*k),g:8,d:rnd(.75,1.3),a:.38*k});}}

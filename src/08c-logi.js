/* ---------- Bridge 3D & HUD, Supply Cut Tags, Repair Bridge & Mine UI ---------- */
const LGU={on:false,btn:null,rs:null,rk:'',hov:-1};
const BRGRP=new WeakMap(),LGG={g:null,bv:-1,n:-1,pg:null,pn:-1,ps:[],rcG:null,rcGrp:null,rcV:[],rip:{}};
function lgToggle(){LGU.on=false;}
function lgBtnSync(){}
function lgWanted(){return false;}
function supTexSync(){if(typeof SUPU!=='undefined'&&SUPU.a)SUPU.a.value=0;}
function supTexTick(){if(typeof SUPU!=='undefined'&&SUPU.a)SUPU.a.value=0;}
function drawLogiWorld(c){if(!G||G.over)return;c=c||hx;if(!c)return;
  const bs=G.map&&G.map.bridges;
  if(bs&&bs.length&&G.lgd&&G.lgd.bd){
    for(let i=0;i<bs.length;i++){const b=bs[i],st=G.lgd.bd[i];if(!b||!st)continue;
      const dead=!!(b.dead||st.dead),rep=st.rep||0,max=b.max||2400,hp=st.hp??max,dam=!dead&&hp<max;
      if(!dead&&!dam&&rep<=0&&G.lgM!=='fixb')continue;
      if(!inView(b.x,b.y,.18))continue;
      const p=toScreen(b.x,14,b.y);if(p.z>1||p.x<-140||p.y<-60||p.x>VW+140||p.y>VH+60)continue;
      c.save();
      if(dam||(dead&&rep<=0&&G.lgM==='fixb')){
        const w=56,f=Math.max(0,Math.min(1,hp/max));
        c.fillStyle='rgba(0,0,0,.78)';c.fillRect(p.x-w/2-1,p.y-1,w+2,6);
        c.fillStyle=f>.5?'#74d08f':f>.25?'#e3b341':'#ea5a40';c.fillRect(p.x-w/2,p.y,w*f,4);}
      if(dead||rep>0){
        const txt=rep>0?`REPAIRING ${Math.min(99,Math.round(rep*100))}%`:'BRIDGE DESTROYED — REPAIR';
        c.font='700 11px system-ui,sans-serif';const tw=c.measureText(txt).width,bw=tw+16,bh=18,bx=p.x-bw/2,by=p.y-24;
        c.fillStyle='rgba(8,12,10,.88)';c.fillRect(bx,by,bw,bh);
        c.strokeStyle=rep>0?'rgba(227,179,65,.75)':'rgba(234,90,64,.85)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
        c.fillStyle=rep>0?'#e3b341':'#ea5a40';c.fillRect(bx,by,4,bh);
        c.textAlign='center';c.textBaseline='middle';c.fillStyle=rep>0?'#ffe27a':'#ffb090';c.fillText(txt,p.x+2,by+bh/2+0.5);
        if(rep>0){c.fillStyle='rgba(0,0,0,.6)';c.fillRect(bx+4,by+bh-3,bw-5,2);c.fillStyle='#74d08f';c.fillRect(bx+4,by+bh-3,(bw-5)*Math.min(1,rep),2);}}
      c.restore();}}
  if(cam.dist<=1500){
    for(const e of G.ents){
      if(!e.isB||e.dead||e.kind!=='depot'||e.built<1||!ally(e.team,ME)||!vis(e))continue;
      if(typeof lgDepCut!=='function'||!lgDepCut(e))continue;
      const top=(BH.depot||28)+12,p=toScreen0(e.x,unitH(e)+top,e.y,_hudP);
      if(p.z>1||p.x<-110||p.y<-40||p.x>VW+110||p.y>VH+40)continue;
      c.save();c.font='700 10.5px system-ui,sans-serif';const txt='SUPPLY CUT -40%',tw=c.measureText(txt).width,bw=tw+14,bh=16,bx=p.x-bw/2,by=p.y-46;
      c.fillStyle='rgba(16,8,8,.88)';c.fillRect(bx,by,bw,bh);c.strokeStyle='rgba(234,90,64,.8)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      c.fillStyle='#ea5a40';c.fillRect(bx,by,4,bh);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffb090';c.fillText(txt,p.x+2,by+bh/2+0.5);c.restore();}}
  const chL=(MODE==='client'&&Array.isArray(G.dcg))?G.dcg:(G.lgd&&G.lgd.ch||[]);
  if(chL&&chL.length){const now=performance.now();
    for(const q of chL){const mine=ally(q.team,ME),det=q.dt&&q.dt[ME]>G.t;if(!mine&&!det)continue;
      if(!inView(q.x,q.y,.18))continue;
      const p=toScreen(q.x,8,q.y);if(p.z>1||p.x<-120||p.y<-50||p.x>VW+120||p.y>VH+50)continue;
      const rv=typeof camVec==='function'?camVec(95,0):{x:95,y:0},pr=toScreen(q.x+rv.x,4,q.y+rv.y),rad=Math.max(18,Math.min(180,Math.hypot(pr.x-p.x,pr.y-p.y)));
      const armed=q.arm==null||q.arm<=G.t,pulse=.5+.5*Math.sin(now*.009);
      c.save();c.strokeStyle=mine?(armed?`rgba(245,176,65,${(.32+.28*pulse).toFixed(2)})`:'rgba(160,185,170,.42)'):'rgba(234,90,64,.75)';
      c.lineWidth=1.5;c.setLineDash([5,4]);c.beginPath();c.ellipse(p.x,p.y,rad,rad*.58,0,0,Math.PI*2);c.stroke();c.setLineDash([]);
      const txt=mine?(armed?'RIGGED · DET READY':'ARMING...'):'ENEMY CHARGE';
      c.font='700 10.5px system-ui,sans-serif';const tw=c.measureText(txt).width,bw=tw+14,bh=16,bx=p.x-bw/2,by=p.y-22;
      c.fillStyle='rgba(14,10,8,.9)';c.fillRect(bx,by,bw,bh);
      c.strokeStyle=mine&&armed?'rgba(245,176,65,.85)':'rgba(234,90,64,.85)';c.lineWidth=1;c.strokeRect(bx+.5,by+.5,bw-1,bh-1);
      c.fillStyle=mine&&armed?'#f5b041':'#ea5a40';c.fillRect(bx,by,4,bh);
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=mine&&armed?'#ffe29a':'#ffb090';c.fillText(txt,p.x+2,by+bh/2+0.5);c.restore();}}}
function drawLogiMini(){}
function lgDraw(){}
function lgMinimap(){}
function strikeSecs(T){let f;if(MODE==='client'&&G.sfd)f=G.sfd[T.id];else f=T._upl?100*T.charge/T.sup.charge:-1;if(f==null||f<0)return -1;return Math.max((1-f/100)*T.sup.charge,0);}
function battleBanner(){if(!G||!G.battle)return;if(typeof cqBanner==='function'){cqBanner();return;}}
function lgUiInit(){}
function lgUiTick(){}
function lgBlkd(){return false;}
function lgRcPosts(){return [];}
function lgPostAt(){return null;}
function lgRcGfx(){}
function lgGfx(){}
function lgTick3D(dt){if(!G||!G.map||!G.map.bridges||!G.map.bridges.length||G.headless)return;
  const now=performance.now();
  for(let i=0;i<G.map.bridges.length;i++){const b=G.map.bridges[i],rec=BRGRP.get(b);if(!rec)continue;
    const st=G.lgd&&G.lgd.bd&&G.lgd.bd[i],dead=!!(b.dead||(st&&st.dead)),rep=st?(st.rep||0):0;
    if(rec.span)rec.span.visible=!dead;
    if(rec.stubs)rec.stubs.visible=dead;
    if(rec.repScaf){rec.repScaf.visible=dead&&rep>0;if(rec.repScaf.visible)rec.repScaf.scale.y=0.25+0.75*Math.min(1,rep);}
    if(dead&&inView(b.x,b.y,.25)&&typeof part==='function'){
      if(rep>0&&Math.random()<dt*16){
        const prog=(rep*2-1)*(b.h*0.72),sd=(Math.random()<.5?-1:1)*rnd(8,22);
        const wx=b.x+b.n[0]*prog+b.t[0]*sd,wy=b.y+b.n[1]*prog+b.t[1]*sd,wh=6+rep*6;
        part({x:wx,y:wy,h:wh,add:true,c:[2.8,3.4,4.0],s:rnd(3.0,5.2),d:rnd(.06,.11),a:.95});
        for(let q=0;q<3;q++)part({x:wx+rnd(-2,2),y:wy+rnd(-2,2),h:wh,vx:rnd(-52,52),vy:rnd(-52,52),vh:rnd(16,68),f:.55,grav:1,bounce:1,add:true,c:C_SPARK,s:rnd(1.2,2.1),d:rnd(.26,.62),a:.92});
        if(Math.random()<.45&&typeof mlight==='function')mlight(wx,wy,wh,1.4,105);}
      if(b._colAt&&now-b._colAt<12000&&Math.random()<dt*9){
        const end=Math.random()<.5?-1:1,sx=b.x+b.n[0]*(b.h*0.76*end)+rnd(-12,12),sy=b.y+b.n[1]*(b.h*0.76*end)+rnd(-12,12);
        const fade=Math.max(0,1-(now-b._colAt)/12000);
        part({x:sx,y:sy,h:rnd(3,8),vx:rnd(-6,6),vy:rnd(-6,6),rise:rnd(16,30),c:C_DARK,c2:C_SOOT,ck:.65,s:rnd(7,13),g:8,d:rnd(.9,1.6),a:.65*fade,fxk:1});}}}}
function lgMode(k){if(!G||G.over)return;G.lgM=G.lgM===k?null:k;G.amove=false;G.defm=false;G.place=null;G.aim=null;G.uaim=null;try{sfxUI(560);}catch(e){}updateUI();}
function lgHint(){const h=typeof wallHintEl==='function'?wallHintEl():null;if(!h)return;
  if(!G||G.over||(G.lgM!=='mine'&&G.lgM!=='fixb'&&G.lgM!=='demo')){h.hidden=true;return;}
  h.hidden=false;let y=typeof topHudBottom==='function'?topHudBottom()+6:104;
  const tt=document.getElementById('tut');if(tt&&!tt.hidden){const tr=tt.getBoundingClientRect();if(tr.height>0)y=Math.max(y,Math.ceil(tr.bottom+6));}
  h.style.top=y+'px';
  if(G.lgM==='fixb')h.textContent=`Repair bridge ($${LGC.fixb} collapsed / $${Math.round(LGC.fixb*.4)} damaged): ${TOUCHUI?'tap':'right-click'} a damaged or destroyed bridge · ${TOUCHUI?'tap ✕':'left-click or Esc'} to cancel`;
  else if(G.lgM==='demo')h.textContent=`Rig remote demolition charge ($${LGC.demo}): ${TOUCHUI?'tap':'right-click'} a bridge, building or chokepoint · ${TOUCHUI?'tap ✕':'left-click or Esc'} to cancel`;
  else h.textContent=`Lay anti-tank mine ($${LGC.mine}): ${TOUCHUI?'tap':'right-click'} passable ground · ${TOUCHUI?'tap ✕':'left-click or Esc'} to cancel`;}
function lgRow(el,s){if(!G)return;const own=s.filter(u=>u.team===ME&&!u.dead);
  const dep=own.length===1&&own[0].isB&&own[0].kind==='depot'&&!(own[0].built<1)?own[0]:null;
  const doz=own.filter(u=>!u.isB&&u.kind==='dozer'),sap=own.filter(u=>!u.isB&&u.kind==='sapper'),eng=own.filter(u=>!u.isB&&(u.kind==='dozer'||u.kind==='sapper'));
  const ch=(G.lgd&&G.lgd.ch||[]).filter(c=>c.team===ME);
  if(G.lgM==='mine'&&!doz.length)G.lgM=null;
  else if(G.lgM==='fixb'&&!eng.length)G.lgM=null;
  else if(G.lgM==='demo'&&!sap.length)G.lgM=null;
  else if(G.lgM&&G.lgM!=='mine'&&G.lgM!=='fixb'&&G.lgM!=='demo')G.lgM=null;
  lgHint();
  const hasBr=!!(G.map&&G.map.bridges&&G.map.bridges.length);
  if(!dep&&!doz.length&&!sap.length&&!(eng.length&&hasBr)&&!ch.length)return;
  const r=document.createElement('div');r.className='cmdrow lgr';el.append(r);
  if(dep){const b=document.createElement('button');b.textContent='⚑ Rally here';b.title='New units from your barracks and factories gather at this depot.';
    b.onclick=()=>{doAct({t:'rally',x:dep.x,y:dep.y});try{mark({x:dep.x,y:dep.y,r:22,t:0,d:.8,c:0x7ee88f});sfxUI(560);}catch(e){}};r.append(b);}
  if(doz.length){const b=document.createElement('button');b.textContent='✹ Lay mine';b.title=`Lay an anti-tank landmine ($${LGC.mine}, max ${LG_MINE_CAP} per team): right-click passable ground. Triggers on enemy ground vehicles for 260 anti-tank damage.`;
    if(G.lgM==='mine')b.classList.add('on');b.onclick=()=>lgMode('mine');r.append(b);}
  if(sap.length){const b=document.createElement('button');b.textContent=`💣 Rig charge ($${LGC.demo})`;b.title=`Rig a remote demolition charge ($${LGC.demo}, max 4 per team): right-click a bridge, building or chokepoint, then detonate on demand [E].`;
    if(G.lgM==='demo')b.classList.add('on');b.onclick=()=>lgMode('demo');r.append(b);}
  if(ch.length){const b=document.createElement('button');b.textContent=`💥 Detonate (${ch.length})`;b.className='on';
    b.style.cssText='border-color:rgba(245,176,65,.95);box-shadow:0 0 10px rgba(234,90,64,.6);color:#ffe4a8';
    b.title='Detonate all armed remote demolition charges now (collapses rigged bridges & wrecks nearby units).';
    b.onclick=()=>{doAct({t:'lg',k:'det'});try{sfxUI(420);}catch(e){}};r.append(b);}
  if(eng.length&&hasBr){const b=document.createElement('button');b.textContent='🌉 Repair bridge';b.title=`Repair a damaged ($${Math.round(LGC.fixb*.4)}) or destroyed ($${LGC.fixb}) bridge: click then right-click the bridge. Combat Engineers repair 45% faster.`;
    if(G.lgM==='fixb')b.classList.add('on');b.onclick=()=>lgMode('fixb');r.append(b);}}
function lgPointer(e){if(!G||G.over||!G.lgM)return;if(e.button===1)return;
  if(e.button===0&&e.pointerType!=='touch'){e.stopImmediatePropagation();e.preventDefault();G.lgM=null;updateUI();return;}
  if(e.button!==2&&e.pointerType!=='touch')return;
  e.stopImmediatePropagation();e.preventDefault();mpos(e);const w=screenToWorld(mouse.x,mouse.y);if(!w)return;
  if(G.lgM==='fixb'){
    const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&(u.kind==='dozer'||u.kind==='sapper')&&!u.dead).map(u=>u.id);
    const bi=typeof lgNearBr==='function'?lgNearBr(w.x,w.y,260):-1;
    if(bi<0){pushLog('Right-click near a damaged or destroyed bridge to repair it.','w');G.lgM=null;updateUI();return;}
    const b=G.map.bridges[bi];
    doAct({t:'lg',k:'fixb',bi,ids,x:w.x,y:w.y});
    try{speak(1);mark({x:b.x,y:b.y,r:28,t:0,d:.8,c:0x74d08f});}catch(_){}
    G.lgM=null;updateUI();return;}
  if(G.lgM==='demo'){
    const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&(u.kind==='sapper'||u.kind==='dozer')&&!u.dead).map(u=>u.id);
    const bi=typeof lgNearBr==='function'?lgNearBr(w.x,w.y,160):-1;
    doAct({t:'lg',k:'demo',bi:bi>=0?bi:undefined,ids,x:w.x,y:w.y});
    try{speak(1);mark({x:w.x,y:w.y,r:20,t:0,d:.8,c:0xf5b041});}catch(_){}
    G.lgM=null;updateUI();return;}
  const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&u.kind==='dozer'&&!u.dead).map(u=>u.id);
  doAct({t:'lg',k:G.lgM,ids,x:w.x,y:w.y});try{speak(1);mark({x:w.x,y:w.y,r:14,t:0,d:.7,c:0xd9b97a});}catch(_){}G.lgM=null;updateUI();}
if(typeof cv!=='undefined'&&cv){cv.addEventListener('pointerdown',lgPointer,true);cv.addEventListener('contextmenu',e=>{if(G&&G.lgM)e.preventDefault();});}

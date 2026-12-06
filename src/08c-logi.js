/* ---------- Dozer Anti-Tank Mine UI & Depot Rally (supply lines / roads removed) ---------- */
const LGU={on:false,btn:null,rs:null,rk:'',hov:-1};
const BRGRP=new WeakMap(),LGG={g:null,bv:-1,n:-1,pg:null,pn:-1,ps:[],rcG:null,rcGrp:null,rcV:[],rip:{}};
function lgToggle(){LGU.on=false;}
function lgBtnSync(){}
function lgWanted(){return false;}
function supTexSync(){if(typeof SUPU!=='undefined'&&SUPU.a)SUPU.a.value=0;}
function supTexTick(){if(typeof SUPU!=='undefined'&&SUPU.a)SUPU.a.value=0;}
function drawLogiWorld(){if(G&&!G.over)battleBanner();}
function drawLogiMini(){}
function lgDraw(){}
function lgMinimap(){}
function strikeSecs(T){let f;if(MODE==='client'&&G.sfd)f=G.sfd[T.id];else f=T._upl?100*T.charge/T.sup.charge:-1;if(f==null||f<0)return -1;return Math.max((1-f/100)*T.sup.charge,0);}
function battleBanner(){if(!G||!G.battle)return;if(typeof cqBanner==='function'){cqBanner();return;}}
function lgUiInit(){}
function lgUiTick(){}
function lgDepCut(){return false;}
function lgBlkd(){return false;}
function lgRcPosts(){return [];}
function lgPostAt(){return null;}
function lgRcGfx(){}
function lgGfx(){}
function lgTick3D(){}
function lgMode(k){if(!G||G.over)return;G.lgM=G.lgM===k?null:k;G.amove=false;G.defm=false;G.place=null;G.aim=null;try{sfxUI(560);}catch(e){}updateUI();}
function lgHint(){const h=typeof wallHintEl==='function'?wallHintEl():null;if(!h)return;
  if(!G||G.over||G.lgM!=='mine'){h.hidden=true;return;}
  h.hidden=false;let y=typeof topHudBottom==='function'?topHudBottom()+6:104;
  const tt=document.getElementById('tut');if(tt&&!tt.hidden){const tr=tt.getBoundingClientRect();if(tr.height>0)y=Math.max(y,Math.ceil(tr.bottom+6));}
  h.style.top=y+'px';
  h.textContent=`Lay anti-tank mine ($${LGC.mine}): ${TOUCHUI?'tap':'right-click'} passable ground · ${TOUCHUI?'tap ✕':'left-click or Esc'} to cancel`;}
function lgRow(el,s){if(!G)return;const own=s.filter(u=>u.team===ME&&!u.dead);
  const dep=own.length===1&&own[0].isB&&own[0].kind==='depot'&&!(own[0].built<1)?own[0]:null;
  const doz=own.filter(u=>!u.isB&&u.kind==='dozer');
  if(G.lgM&&!doz.length)G.lgM=null;
  lgHint();
  if(!dep&&!doz.length)return;
  const r=document.createElement('div');r.className='cmdrow lgr';el.append(r);
  if(dep){const b=document.createElement('button');b.textContent='⚑ Rally here';b.title='New units from your barracks and factories gather at this depot.';
    b.onclick=()=>{doAct({t:'rally',x:dep.x,y:dep.y});try{mark({x:dep.x,y:dep.y,r:22,t:0,d:.8,c:0x7ee88f});sfxUI(560);}catch(e){}};r.append(b);}
  if(doz.length){const b=document.createElement('button');b.textContent='✹ Lay mine';b.title=`Lay an anti-tank landmine ($${LGC.mine}, max ${LG_MINE_CAP} per team): right-click passable ground. Triggers on enemy ground vehicles for 260 anti-tank damage.`;
    if(G.lgM==='mine')b.classList.add('on');b.onclick=()=>lgMode('mine');r.append(b);}}
function lgPointer(e){if(!G||G.over||!G.lgM)return;if(e.button===1)return;if(e.button===0){e.stopImmediatePropagation();e.preventDefault();G.lgM=null;updateUI();return;}e.stopImmediatePropagation();e.preventDefault();mpos(e);const w=screenToWorld(mouse.x,mouse.y);if(!w)return;const ids=G.sel.filter(u=>!u.isB&&u.team===ME&&u.kind==='dozer'&&!u.dead).map(u=>u.id);doAct({t:'lg',k:G.lgM,ids,x:w.x,y:w.y});try{speak(1);mark({x:w.x,y:w.y,r:14,t:0,d:.7,c:0xd9b97a});}catch(_){}G.lgM=null;updateUI();}
if(typeof cv!=='undefined'&&cv){cv.addEventListener('pointerdown',lgPointer,true);cv.addEventListener('contextmenu',e=>{if(G&&G.lgM)e.preventDefault();});}

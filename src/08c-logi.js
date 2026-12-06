/* ---------- LOGISTICS UI REMOVED (only Supply Depot rally button remains) ---------- */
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
function lgMode(){}
function lgHint(){}
function lgRow(el,s){if(!G||G.sandbox)return;const own=s.filter(u=>u.team===ME&&!u.dead);
  const dep=own.length===1&&own[0].isB&&own[0].kind==='depot'&&!(own[0].built<1)?own[0]:null;
  if(G.lgM)G.lgM=null;if(!dep)return;
  const r=document.createElement('div');r.className='cmdrow lgr';el.append(r);
  const b=document.createElement('button');b.textContent='⚑ Rally here';b.title='New units from your barracks and factories gather at this depot.';
  b.onclick=()=>{doAct({t:'rally',x:dep.x,y:dep.y});try{mark({x:dep.x,y:dep.y,r:22,t:0,d:.8,c:0x7ee88f});sfxUI(560);}catch(e){}};
  r.append(b);}

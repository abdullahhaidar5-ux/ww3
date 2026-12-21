/* ================= PRODUCTION QUEUES, Generals style (Abdullah 2026-11-13 20:15) =================
   Every production building has its own queue (sim: 03-sim.js enqueue/dequeue/production, b.q). This file is the screen side:
   - select a production building -> the UNITS tab shows only what it can make, and a queue strip above the command bar shows
     its queue (icons, progress bar on the first, "x3" badges). Left-click a unit = add one, Shift = add five, right-click a
     unit button or a queued icon = cancel one with a full refund. Several buildings of a type selected -> the least busy one.
   - nothing selected: the UNITS tab still works as a shortcut (adds to the least busy building of the right type, and says which).
   - a small badge + progress ring floats over every producing building of yours on the map; the minimap tooltip lists them. */
const PQ={sig:'',el:null,map:null,mapEls:[],active:[],pqp:[],last:0,mmT:0,tabFor:'',mmTit:''};
const _pqP={x:0,y:0,z:0};
function pqSel(){if(!G)return[];return G.sel.filter(e=>e.isB&&e.team===ME&&!e.dead&&e.built>=1&&CATS.includes(e.kind));}
// the building a click on unit k should feed: least busy selected building of that type, else the least busy one of that type anywhere
function pqTarget(k,prefB){const T=G.teams[ME];
  if(prefB&&!prefB.dead&&prefB.isB&&prefB.team===ME&&prefB.built>=1){const pf=prefB.ofac||T.fac,s0=BASE[k]&&stats(pf,k);if(s0&&prefB.kind===s0.from&&allUnits(pf).includes(k))return prefB;}
  const s=BASE[k]&&stats(T.fac,k);if(!s)return null;let best=null,bs=1e9;
  for(const e of pqSel())if(e.kind===s.from&&allUnits(e.ofac||T.fac).includes(k)){const n=(e.q?e.q.length:0)+(e.dis>G.t?50:0);if(n<bs){bs=n;best=e;}}
  return best||qPick(ME,s.from,k);}
function pqAdd(k,n,prefB){if(!G||G.over)return;const T=G.teams[ME],bfac=(prefB&&prefB.ofac)||T.fac,s=stats(bfac,k),sel=(prefB&&prefB.team===ME)||pqSel().some(e=>e.kind===s.from&&allUnits(e.ofac||T.fac).includes(k));let ok=0,b=null;
  for(let i=0;i<n;i++){b=pqTarget(k,prefB);if(!b){pushLog(`Requires ${STRUCT[s.from].name}.`,'w');return;}
    if(MODE==='client'?true:enqueue(ME,k,b.id)){if(MODE==='client')doAct({t:'q',k,tid:b.id});ok++;}else break;}
  if(!ok)pushLog('Not enough credits or missing building.','w');
  else if(!sel){const L=prodBlds(ME,s.from);if(L.length>1)pushLog(`${s.name}${ok>1?' ×'+ok:''} added to ${bldName(b)}.`);}
  try{sfxUI(420);}catch(_){}pqRender(true);if(typeof updateUI==='function')updateUI();}
function pqCancelKind(k,n=1,prefB){if(!G)return;const T=G.teams[ME],bfac=(prefB&&prefB.ofac)||T.fac,s=BASE[k]&&stats(bfac,k);if(!s)return;
  const selSame=pqSel().filter(e=>e.kind===s.from&&(!prefB||e===prefB));
  let b=(prefB&&prefB.team===ME&&prefB.q&&prefB.q.some(i=>i.kind===k))?prefB:null;
  if(!b&&!prefB)for(const e of selSame)if(e.q&&e.q.some(i=>i.kind===k)){b=e;break;}
  const cnt=Math.max(1,n|0);
  if(b){const idx=[];for(let i=b.q.length-1;i>=0&&idx.length<cnt;i--)if(b.q[i].kind===k)idx.push(i);for(const ti of idx)doAct({t:'dq',k,tid:b.id,ti});}
  else if(!prefB&&!selSame.length){for(let c=0;c<cnt;c++)doAct({t:'dq',k});}
  else return;
  try{sfxUI(380);}catch(_){}pqRender(true);if(typeof updateUI==='function')updateUI();}
function pqCancelAt(b,i){if(!b||!b.q||!b.q[i])return;doAct({t:'dq',k:b.q[i].kind,tid:b.id,ti:i});try{sfxUI(380);}catch(_){}pqRender(true);if(typeof updateUI==='function')updateUI();}
// Backspace/Delete (cancelInfo in 08-ui): the selected production building with a queue -> its last item
function pqCancelLast(sh){const b=pqSel().find(e=>e.q&&e.q.length);if(!b)return false;for(let n=sh?5:1,i=b.q.length-1;n>0&&i>=0;n--,i--)doAct({t:'dq',k:b.q[i].kind,tid:b.id,ti:i});try{sfxUI(380);}catch(_){}pqRender(true);if(typeof updateUI==='function')updateUI();return true;}
function pqProg(b){const it=b.q&&b.q[0];if(!it)return 0;const T=G.teams[b.team];return it.p!=null&&MODE==='client'?it.p:Math.min(1,it.t/prodTime(T,stats(b.ofac||T.fac,it.kind)));}
// runs of the same unit in a queue: [{kind,n,first,last}] so "x3" shows once and a click cancels the newest of the run
function pqRuns(b){const r=[];(b.q||[]).forEach((it,i)=>{const l=r[r.length-1];if(l&&l.kind===it.kind)l.n++,l.last=i;else r.push({kind:it.kind,n:1,first:i,last:i});});return r;}
function pqEnsure(){if(PQ.el)return;const d=document.createElement('div');d.id='pq';d.hidden=true;
  const st=document.createElement('style');st.textContent='#pq{position:fixed;z-index:6;display:flex;flex-direction:column;gap:3px;pointer-events:auto;font:600 11px system-ui,sans-serif;color:#e8efe6}#pq[hidden]{display:none!important}#pq .pqr{display:flex;align-items:center;gap:4px;background:linear-gradient(180deg,rgba(24,32,38,.94),rgba(11,16,20,.96));border:1px solid rgba(195,212,224,.28);border-top:2px solid var(--tc,#6f8ea4);border-radius:4px;padding:3px 6px;box-shadow:0 4px 12px rgba(0,0,0,.55)}#pq .pqn{min-width:84px;font:700 11px system-ui,sans-serif;color:#dbe6ec}#pq .pqs{position:relative;width:46px;height:36px;border-radius:3px;background:linear-gradient(180deg,#2a3740,#11181c);box-shadow:inset 0 0 0 1px rgba(195,212,224,.22);cursor:pointer;overflow:hidden;transition:box-shadow .1s,background .1s}#pq .pqs:hover{box-shadow:inset 0 0 0 1.5px #ff6a55,0 0 8px rgba(255,90,72,.5);background:linear-gradient(180deg,#55221c,#260d0a)}#pq .pqs img{width:100%;height:100%;object-fit:contain;display:block}#pq .pqs .pqx0{position:absolute;left:2px;top:1px;width:15px;height:15px;border-radius:2px;background:rgba(175,28,22,.94);color:#fff;font:800 10px/15px system-ui,sans-serif;text-align:center;opacity:0;pointer-events:none;box-shadow:0 1px 2px rgba(0,0,0,.6);transition:opacity .1s}#pq .pqs:hover .pqx0{opacity:1}#pq .pqb{position:absolute;right:2px;bottom:2px;background:#e3b341;color:#1a1204;font:800 11px/1 system-ui,sans-serif;padding:1px 3px;border-radius:2px}#pq .pqp{position:absolute;left:0;bottom:0;height:4px;background:#6fe08a}#pq .pqh{color:#9db3ba;font-weight:500;margin-left:4px}#pqm div{position:fixed;left:0;top:0;z-index:5;pointer-events:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:800 12px system-ui,sans-serif;color:#fff;text-shadow:0 1px 2px #000;will-change:transform}#pqm div i{position:absolute;inset:4px;border-radius:50%;background:rgba(10,16,12,.82);z-index:-1}#pqm div b{font:inherit}#panel .pqx{display:none!important}';document.head.append(st);document.body.append(d);PQ.el=d;
  const m=document.createElement('div');m.id='pqm';document.body.append(m);PQ.map=m;
  if(typeof addEventListener==='function')addEventListener('resize',()=>{if(PQ.el&&!PQ.el.hidden)pqPlace(true);});}
let _pqPK='';
function pqPlace(force){const p=$('panel'),sd=$('side');if(!p||!PQ.el)return;const rs=sd?sd.getBoundingClientRect():null;const pk=innerWidth+'|'+innerHeight+'|'+TAB+'|'+(sd?sd.className:'')+'|'+(rs?Math.round(rs.top):0);if(!force&&_pqPK===pk)return;_pqPK=pk;const r0=p.getBoundingClientRect(),tb=document.querySelector('.tabs'),rt=tb?tb.getBoundingClientRect():null;const desk=rs&&rs.height&&innerWidth>=900&&!(rt&&rt.height&&rt.top<r0.top);const top=(rt&&rt.height&&rt.top<r0.top)?rt.top:(desk?rs.top:r0.top);const r={left:r0.left,width:r0.width,height:r0.height,top};if(!r.width||!r.height){PQ.el.style.left='8px';PQ.el.style.bottom='150px';return;}PQ.el.style.left=Math.max(4,Math.min(innerWidth-220,r.left))+'px';PQ.el.style.bottom=Math.max(4,innerHeight-r.top+(desk?28:6))+'px';}
function pqRender(force){if(!G||G.over){if(PQ.el)PQ.el.hidden=true;return;}pqEnsure();const T=G.teams[ME],sel=pqSel().slice(0,4),qsel=sel.filter(b=>b.q&&b.q.length);
  if(T&&T.color&&PQ.el.dataset.tc!==T.color){PQ.el.dataset.tc=T.color;PQ.el.style.setProperty('--tc',T.color);}
  let sig=qsel.map(b=>b.id+':'+(b.ofac||'')+':'+pqRuns(b).map(r=>r.kind+r.n).join('.')).join('|');
  const kinds=new Set(sel.map(b=>b.kind));
  // filter the UNITS tab to what the selected building(s) can make
  const fk=[...kinds].sort().join(',');if(PQ.fk!==fk||force==='f'){PQ.fk=fk;for(const b of document.querySelectorAll('#panel .btn[data-tab="units"]')){if(b.classList.contains('capu'))continue;const k=b.id.slice(2),s=BASE[k]&&stats(T.fac,k);b.classList.toggle('pqx',!!(kinds.size&&s&&!kinds.has(s.from)));}
    for(const d of document.querySelectorAll('#panel .sub[data-tab="units"]')){const c=CATS.find(c=>STRUCT[c].name===d.textContent);d.classList.toggle('pqx',!!(kinds.size&&c&&!kinds.has(c)));}
    if(kinds.size&&typeof showTab==='function'&&PQ.tabFor!==fk){PQ.tabFor=fk;showTab('units');}if(!kinds.size)PQ.tabFor='';}
  const min=!!($('side')&&$('side').classList.contains('min'));
  if(sig!==PQ.sig||force){PQ.sig=sig;const el=PQ.el;if(qsel.length&&!min)pqPlace(force==='f');el.innerHTML='';PQ.pqp.length=0;
    for(const b of qsel){const bfac=b.ofac||T.fac;const row=document.createElement('div');row.className='pqr';const n=document.createElement('span');n.className='pqn';n.textContent=bldName(b);row.append(n);
      const runs=pqRuns(b),SL=8;for(const r of runs.slice(0,SL)){const sl=document.createElement('div');sl.className='pqs';const s=stats(bfac,r.kind);const im=UK.icon(r.kind,T.color,0,s,bfac);sl.append(im);const x0=document.createElement('span');x0.className='pqx0';x0.textContent='✕';sl.append(x0);if(r.n>1){const bd=document.createElement('span');bd.className='pqb';bd.textContent='×'+r.n;sl.append(bd);}if(r===runs[0]){const pb=document.createElement('div');pb.className='pqp';pb.dataset.b=b.id;sl.append(pb);PQ.pqp.push(pb);}sl.title=s.name+(r.n>1?' ×'+r.n:'')+' — Right-click or left-click: cancel one (full refund) · Shift+click: cancel 5';sl.onclick=e=>{e.stopPropagation();const cnt=e.shiftKey?Math.min(5,r.n):1;for(let c=0;c<cnt;c++)pqCancelAt(b,r.last-c);};sl.oncontextmenu=e=>{e.preventDefault();const cnt=e.shiftKey?Math.min(5,r.n):1;for(let c=0;c<cnt;c++)pqCancelAt(b,r.last-c);};row.append(sl);}
      const h=document.createElement('span');h.className='pqh';const nq=b.q?b.q.length:0,sh=runs.slice(0,SL).reduce((s,r)=>s+r.n,0);h.textContent=nq>sh?'+'+(nq-sh)+' more':nq+' queued';row.append(h);el.append(row);}
    el.hidden=!qsel.length||min;}else if(PQ.el&&PQ.el.hidden!==(!qsel.length||min)){PQ.el.hidden=!qsel.length||min;}
  if(PQ.el&&!PQ.el.hidden){pqPlace(false);for(let i=0;i<PQ.pqp.length;i++){const pb=PQ.pqp[i],b=G.byId.get(+pb.dataset.b);if(b){const w=Math.round(pqProg(b)*100)+'%';if(pb._w!==w){pb._w=w;pb.style.width=w;}}}}}
// per-frame GPU-composited positioning of active production badges (zero layout, zero allocations)
function pqPos(){const A=PQ.active,n=A.length;if(!n)return;
  if(!G||G.over||!PQ.map||!CAM||window.LOADING){for(let i=0;i<PQ.mapEls.length;i++){const d=PQ.mapEls[i];if(d._disp!==0){d._disp=0;d.style.display='none';}}A.length=0;return;}
  const vw=typeof VW==='number'&&VW>0?VW:innerWidth,vh=typeof VH==='number'&&VH>0?VH:innerHeight;
  for(let i=0;i<n;i++){const it=A[i],e=it.e,d=PQ.mapEls[i];
    if(!e||e.dead||!e.q||!e.q.length){if(d._disp!==0){d._disp=0;d.style.display='none';}continue;}
    const p=toScreen0(e.x,it.h,e.y,_pqP);
    if(p.z>1||p.x<-30||p.y<-30||p.x>vw+30||p.y>vh+30){if(d._disp!==0){d._disp=0;d.style.display='none';}continue;}
    if(d._disp!==1){d._disp=1;d.style.display='flex';}
    const px=(p.x+.5)|0,py=(p.y+.5)|0;
    if(d._px!==px||d._py!==py){d._px=px;d._py=py;d.style.transform=`translate3d(${px-15}px,${py-15}px,0)`;}}}
// floating badge + progress ring over each producing building of mine (contents at ~8 Hz; position tracks camera every frame in pqPos)
function pqMap(){if(!G||G.over||!PQ.map||!CAM||window.LOADING){if(PQ.active.length)pqPos();return;}let n=0;if(typeof vsLists==='function')vsLists();const B=G.vsB||G.ents,A=PQ.active;
  for(let i=0,bn=B.length;i<bn;i++){const e=B[i];if(!e.isB||e.team!==ME||e.dead||!e.q||!e.q.length||!CATS.includes(e.kind))continue;
    let d=PQ.mapEls[n];if(!d){d=document.createElement('div');d.innerHTML='<i></i><b></b>';PQ.map.append(d);PQ.mapEls[n]=d;}
    const h=(typeof groundH==='function'?groundH(e.x,e.y):0)+46;
    let it=A[n];if(!it)it=A[n]={e,h};else{it.e=e;it.h=h;}
    const f=Math.round(pqProg(e)*100);
    if(d._bg!==f){d._bg=f;d.style.background=`conic-gradient(#6fe08a ${f}%,rgba(255,255,255,.22) 0)`;}
    const t=e.q.length>1?'×'+e.q.length:'1';if(d._t!==t){d._t=t;d.lastChild.textContent=t;}n++;}
  A.length=n;
  for(let i=n;i<PQ.mapEls.length;i++){const d=PQ.mapEls[i];if(d._disp!==0){d._disp=0;d.style.display='none';}}
  pqPos();
  const now=performance.now();if(now-PQ.mmT>1000){PQ.mmT=now;const mm=$('mm');if(mm){const L=[];for(let i=0,bn=B.length;i<bn;i++){const e=B[i];if(e.isB&&e.team===ME&&!e.dead&&e.q&&e.q.length&&CATS.includes(e.kind))L.push(bldName(e)+': '+e.q.length+' queued');}const mt=L.length?'Producing - '+L.join(', '):'';if(PQ.mmTit!==mt){PQ.mmTit=mt;mm.title=mt;}}}}
let pqLast=0;function pqTick(now){try{if(!G)return;if(now-pqLast<120)return;pqLast=now;pqRender();pqMap();}catch(e){}}

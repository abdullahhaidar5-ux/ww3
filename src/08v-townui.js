/* ===== Territorial Economy Hover Breakdown & Town Flag Selection Panel (08v-townui.js) =====
   View-only layer (zero sim writes, zero Math.random, zero keydown listeners).
   Signature-guarded DOM updates; hidden under body.inMenu and when G.over is true. */

const TEUI={sig:'',tip:null,pan:null,tipAnchor:null,hooked:0};

function _teUiCss(){
  if(document.getElementById('teTownUiCss'))return;
  const st=document.createElement('style');
  st.id='teTownUiCss';
  st.textContent=
    '#teEconTip{position:fixed;z-index:88;min-width:236px;padding:10px 12px;border-radius:8px;pointer-events:none;'+
    'background:linear-gradient(180deg,rgba(14,22,20,.96),rgba(8,12,11,.97));border:1px solid rgba(242,201,76,.52);'+
    'box-shadow:0 10px 28px rgba(0,0,0,.62);font:600 12px/1.4 system-ui,-apple-system,sans-serif;color:#e6efe9}'+
    '#teEconTip[hidden],#teTownPanel[hidden],body.inMenu #teEconTip,body.inMenu #teTownPanel{display:none!important}'+
    '#teEconTip .teHdr{font:800 11px system-ui,sans-serif;letter-spacing:.06em;color:#ffe27a;margin-bottom:5px;border-bottom:1px solid rgba(255,255,255,.12);padding-bottom:3px}'+
    '#teEconTip .teRow{display:flex;justify-content:space-between;gap:14px;font-variant-numeric:tabular-nums}'+
    '#teEconTip .teRow.sep{margin-top:4px;padding-top:4px;border-top:1px solid rgba(255,255,255,.14);font-weight:800}'+
    '#teEconTip .tePos{color:#7ef59a}#teEconTip .teNeg{color:#ff9482}#teEconTip .teDim{color:#9ab0a4}'+
    '#teTownPanel{position:fixed;right:14px;bottom:232px;z-index:54;width:288px;max-height:calc(100vh - 295px);overflow-y:auto;'+
    'padding:11px 12px;border-radius:9px;background:linear-gradient(180deg,rgba(14,22,19,.95),rgba(7,11,10,.96));'+
    'backdrop-filter:blur(8px);border:1px solid rgba(242,201,76,.45);border-top:2px solid #f2c94c;'+
    'box-shadow:0 10px 30px rgba(0,0,0,.62);font:500 12px/1.35 system-ui,-apple-system,sans-serif;color:#e8f0ec}'+
    '#teTownPanel .tpTop{display:flex;justify-content:space-between;align-items:flex-start;gap:8px;margin-bottom:6px}'+
    '#teTownPanel .tpTitle{font:800 14px/1.15 system-ui,sans-serif;color:#fff6d6}'+
    '#teTownPanel .tpMeta{font:700 10.5px system-ui,sans-serif;letter-spacing:.04em;color:#8ee8b5;margin-top:2px}'+
    '#teTownPanel .tpClose{width:22px;height:22px;border-radius:5px;border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.06);color:#dfe8e2;cursor:pointer;font:700 12px/1 system-ui;padding:0}'+
    '#teTownPanel .tpStats{display:grid;grid-template-columns:1fr 1fr;gap:4px 8px;margin:6px 0;padding:6px 8px;border-radius:6px;background:rgba(255,255,255,.05);font-size:11px}'+
    '#teTownPanel .tpStats b{color:#ffe484;font-weight:700}'+
    '#teTownPanel .tpProg{height:14px;border-radius:4px;background:rgba(0,0,0,.45);border:1px solid rgba(108,182,255,.45);position:relative;overflow:hidden;margin:6px 0}'+
    '#teTownPanel .tpProg i{display:block;height:100%;background:linear-gradient(90deg,#3a8ee6,#7fd6ff)}'+
    '#teTownPanel .tpProg span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:700 10px system-ui;color:#fff;text-shadow:0 1px 2px #000}'+
    '#teTownPanel .tpSec{margin-top:8px;padding-top:7px;border-top:1px solid rgba(255,255,255,.12)}'+
    '#teTownPanel .tpSecT{font:800 10.5px system-ui;letter-spacing:.05em;color:#ffe27a;margin-bottom:4px;text-transform:uppercase}'+
    '#teTownPanel .tpDesc{font-size:11px;color:#bed0c6;margin-bottom:6px}'+
    '#teTownPanel .tpBtn{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;margin-top:4px;padding:6px 9px;border-radius:6px;'+
    'border:1px solid rgba(126,245,154,.45);background:linear-gradient(180deg,rgba(42,92,62,.85),rgba(20,48,32,.9));color:#f3fff6;font:700 11.5px system-ui;cursor:pointer;text-align:left}'+
    '#teTownPanel .tpBtn:hover:not(:disabled){filter:brightness(1.14)}'+
    '#teTownPanel .tpBtn:disabled{opacity:.48;cursor:not-allowed;border-color:rgba(255,255,255,.18);background:rgba(40,46,44,.65)}'+
    '#teTownPanel .tpBtn.warn{border-color:rgba(255,138,110,.55);background:linear-gradient(180deg,rgba(110,42,32,.85),rgba(54,20,16,.9))}'+
    '#teTownPanel .tpBtn.on{border-color:#ffe484;box-shadow:inset 0 0 0 1px #ffe484}'+
    '#teTownPanel .tpCost{font:700 10.5px system-ui;color:#ffe484;white-space:nowrap}'+
    '@media(max-width:760px){#teTownPanel{right:8px;left:8px;width:auto;bottom:196px}}';
  document.head.appendChild(st);
}

function _teUiEnsure(){
  _teUiCss();
  if(!TEUI.tip||!TEUI.tip.isConnected){
    const tip=document.createElement('div');
    tip.id='teEconTip';tip.hidden=true;
    document.body.appendChild(tip);
    TEUI.tip=tip;
  }
  if(!TEUI.pan||!TEUI.pan.isConnected){
    const pan=document.createElement('div');
    pan.id='teTownPanel';pan.hidden=true;
    document.body.appendChild(pan);
    TEUI.pan=pan;
  }
  for(const id of ['hudM','credits']){
    const el=document.getElementById(id);
    if(el&&!el.dataset.teTip){
      el.dataset.teTip='1';
      el.addEventListener('mouseenter',()=>{TEUI.tipAnchor=el;_teEconTipRender(true);});
      el.addEventListener('mouseleave',()=>{TEUI.tipAnchor=null;if(TEUI.tip)TEUI.tip.hidden=true;});
    }
  }
}

function _teEconTipRender(show){
  if(!TEUI.tip)return;
  if(!show||!G||G.over||!G.battle||G.camp||!G.teams||!G.teams[ME]||document.body.classList.contains('inMenu')||typeof ECON_TERR==='undefined'){
    TEUI.tip.hidden=true;return;
  }
  const T=G.teams[ME],ec={
    stipend:T.teStipend|0,outposts:T.teOutposts|0,villages:T.teVillages|0,towns:T.teTowns|0,hubs:T.teHubs|0,landmarks:T.teLandmarks|0,
    gross:T.teGross|0,upkeep:T.teUpkeep|0,net:T.teNet|0,pct:T.teUpkeepPct|0,pop:T.tePop|0
  };
  TEUI.tip.innerHTML=
    '<div class="teHdr">TERRITORIAL ECONOMY (PER 10s)</div>'+
    '<div class="teRow"><span class="teDim">HQ Stipend</span><span class="tePos">+$'+ec.stipend+'</span></div>'+
    '<div class="teRow"><span class="teDim">Outposts</span><span class="tePos">+$'+ec.outposts+'</span></div>'+
    '<div class="teRow"><span class="teDim">Villages &amp; Hamlets</span><span class="tePos">+$'+ec.villages+'</span></div>'+
    '<div class="teRow"><span class="teDim">Towns</span><span class="tePos">+$'+ec.towns+'</span></div>'+
    '<div class="teRow"><span class="teDim">Industrial Hubs</span><span class="tePos">+$'+ec.hubs+'</span></div>'+
    '<div class="teRow"><span class="teDim">Landmarks</span><span class="tePos">+$'+ec.landmarks+'</span></div>'+
    '<div class="teRow sep"><span>Gross Income</span><span class="tePos">+$'+ec.gross+'/10s</span></div>'+
    '<div class="teRow"><span class="teDim">Army Upkeep (Pop '+ec.pop+' · '+ec.pct+'%)</span><span class="teNeg">-$'+ec.upkeep+'/10s</span></div>'+
    '<div class="teRow sep"><span>Net Income</span><span class="tePos">+$'+ec.net+'/10s</span></div>';
  TEUI.tip.hidden=false;
  const anc=TEUI.tipAnchor;
  if(anc){
    const r=anc.getBoundingClientRect();
    const tw=TEUI.tip.offsetWidth||240,th=TEUI.tip.offsetHeight||160;
    const left=Math.max(8,Math.min(innerWidth-tw-8,Math.round(r.left+r.width/2-tw/2)));
    const top=(r.top>innerHeight*0.5)?Math.max(8,Math.round(r.top-th-8)):Math.round(r.bottom+8);
    TEUI.tip.style.left=left+'px';
    TEUI.tip.style.top=top+'px';
  }
}

function _teEsc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}

function teTownUiSync(force){
  if(typeof document==='undefined')return;
  _teUiEnsure();
  if(TEUI.tipAnchor)_teEconTipRender(true);
  const pan=TEUI.pan;if(!pan)return;
  const selTi=(typeof TCV!=='undefined'&&TCV.sel>=0)?TCV.sel:-1;
  if(!G||G.over||document.body.classList.contains('inMenu')||selTi<0||!G.tcap||!G.tcap[selTi]||!G.teams||!G.teams[ME]){
    if(!pan.hidden)pan.hidden=true;
    TEUI.sig='';return;
  }
  const t=G.tcap[selTi],T=G.teams[ME],ownT=t.owner>=0?G.teams[t.owner]:null;
  const isMine=t.owner===ME,nt=t.nodeType||'town',C=typeof ECON_TERR!=='undefined'?ECON_TERR:null;
  const td=C&&C.townDevelopment,tech=typeof teTechTierOf==='function'?teTechTierOf(ME):1;
  const base10=nt==='town'?(td?td.tier1.income10s:150):(C&&C.nodes[nt]?C.nodes[nt].income10s:100);
  const inc10=ownT&&typeof teSectorIncome10s==='function'?teSectorIncome10s(t,ownT):Math.round(base10*(G.bs||1));
  const uiSpec=isMine&&nt==='town'&&typeof teTraitUiSpec==='function'?teTraitUiSpec(t,T):null;
  const abSig=uiSpec?uiSpec.actions.map(a=>a.id+':'+a.cdSec+':'+(a.ready?1:0)).join(','):'';
  const sig=[selTi,t.owner,nt,t.townTier,t.townSpec,t.stronghold,t.upgTarget,t.upgSpec,Math.round((t.upgBp||0)/100),t.dzBoost,t.cont,t.cut,t.damaged,inc10,Math.floor(T.credits),tech,T.teRallyTi|0,abSig].join('|');
  if(!force&&sig===TEUI.sig&&!pan.hidden)return;
  TEUI.sig=sig;

  const tierTxt=nt==='outpost'?'CROSSROADS OUTPOST':nt==='village'?'VILLAGE':nt==='hamlet'?'HAMLET':nt==='industrial_hub'?'INDUSTRIAL HUB':nt==='landmark'?'STRATEGIC LANDMARK':
    ('TOWN · TIER '+(t.townTier||1)+(t.townTier>=3?' STRONGHOLD':t.townSpec==='logistics'?' LOGISTICS HUB':t.townSpec==='firebase'?' FORWARD FIREBASE':''));
  const status=t.cont?'Contested (Paused)':t.damaged?'Damaged (-50%)':t.cut?'Supply Cut':ownT?ownT.F.name:'Neutral';
  const plunder=nt==='town'?(t.townTier>=3?'$300 (+$50)':t.townTier===2?'$150 (+$50)':'$50'):(nt==='village'||nt==='hamlet'?'$25':'$50');

  let html='<div class="tpTop"><div><div class="tpTitle">'+_teEsc(t.name)+'</div><div class="tpMeta">'+_teEsc(tierTxt)+'</div></div>'+
    '<button type="button" class="tpClose" data-teop="close" title="Close">✕</button></div>'+
    '<div class="tpStats"><div>Owner: <b>'+_teEsc(ownT?ownT.F.name:'Neutral')+'</b></div>'+
    '<div>Income: <b>+$'+inc10+'/10s</b></div>'+
    '<div>Status: <b>'+_teEsc(status)+'</b></div>'+
    '<div>Plunder: <b>'+plunder+'</b></div></div>';

  if(isMine&&nt==='town'&&td){
    if(t.upgTarget>0){
      const pct=Math.min(100,Math.round((t.upgBp||0)/100));
      html+='<div class="tpProg"><i style="width:'+pct+'%"></i><span>'+
        (t.upgTarget>=3?'Stronghold ':'Tier 2 ')+pct+'%'+(t.dzBoost?' · Dozer 2×':'')+'</span></div>'+
        '<button type="button" class="tpBtn warn" data-teop="cancel"><span>Cancel Upgrade (Full Refund)</span><span class="tpCost">+$'+(t.upgTarget>=3?td.tier3.cost:td.tier2.cost)+'</span></button>';
    }else if(t.townTier===1){
      const c2=td.tier2.cost||300,dis2=(tech<2||T.credits<c2)?' disabled':'';
      const why2=tech<2?'Requires Tier 2 tech':T.credits<c2?'Need $'+c2:'';
      html+='<div class="tpSec"><div class="tpSecT">Tier 2 Specialization'+(why2?' · '+why2:'')+'</div>'+
        '<button type="button" class="tpBtn" data-teop="upg2" data-spec="logistics"'+dis2+' title="+$260/10s + vehicle repair/resupply aura"><span>Logistics Hub (+$260/10s)</span><span class="tpCost">$'+c2+' · 15s</span></button>'+
        '<button type="button" class="tpBtn" data-teop="upg2" data-spec="firebase"'+dis2+' title="+$200/10s + weapon nest, infantry heal, forward rally"><span>Forward Firebase (+$200/10s)</span><span class="tpCost">$'+c2+' · 15s</span></button></div>';
    }else if(t.townTier===2){
      const c3=td.tier3.cost||600,dis3=(tech<3||T.credits<c3)?' disabled':'';
      const why3=tech<3?'Requires Tier 3 tech':T.credits<c3?'Need $'+c3:'';
      const shNm=uiSpec?uiSpec.blocName:'Bloc Stronghold';
      html+='<div class="tpSec"><div class="tpSecT">Tier 3 Stronghold'+(why3?' · '+why3:'')+'</div>'+
        '<button type="button" class="tpBtn" data-teop="upg3"'+dis3+' title="'+_teEsc(uiSpec?uiSpec.blocDesc:'')+'"><span>'+_teEsc(shNm)+' (+$360/10s)</span><span class="tpCost">$'+c3+' · 25s</span></button></div>';
    }
    if(t.townTier>=2&&t.townSpec==='firebase'){
      const on=T.teRallyTi===selTi;
      html+='<button type="button" class="tpBtn'+(on?' on':'')+'" data-teop="rally"><span>Forward Rally Spawn</span><span class="tpCost">'+(on?'ACTIVE':'SET')+'</span></button>';
    }
    if(uiSpec){
      html+='<div class="tpSec"><div class="tpSecT">'+_teEsc(uiSpec.traitName)+'</div>'+
        '<div class="tpDesc">'+_teEsc(uiSpec.traitDesc)+'</div>';
      for(let i=0;i<uiSpec.actions.length;i++){
        const a=uiSpec.actions[i];
        const dis=a.ready?'':' disabled';
        const badge=a.cdSec>0?a.cdSec+'s':a.cost>0?'$'+a.cost:'READY';
        html+='<button type="button" class="tpBtn" data-teop="'+_teEsc(a.op)+'" data-id="'+_teEsc(a.id)+'"'+dis+' title="'+_teEsc(a.desc)+'"><span>'+_teEsc(a.label)+'</span><span class="tpCost">'+badge+'</span></button>';
      }
      html+='</div>';
    }
  }
  pan.innerHTML=html;
  pan.hidden=false;
  pan.querySelectorAll('button[data-teop]').forEach(btn=>{
    btn.onclick=ev=>{
      ev.stopPropagation();
      const op=btn.dataset.teop;
      if(op==='close'){if(typeof TCV!=='undefined')TCV.sel=-1;teTownUiSync(true);return;}
      if(typeof doAct==='function'){
        const actObj={t:'town',op,ti:selTi};
        if(btn.dataset.spec)actObj.spec=btn.dataset.spec;
        if(btn.dataset.id)actObj.id=btn.dataset.id;
        doAct(actObj);
        try{if(typeof sfxUI==='function')sfxUI(740);}catch(_){}
      }
      setTimeout(()=>teTownUiSync(true),60);
    };
  });
}

function _teUiInit(){
  if(TEUI.hooked)return;TEUI.hooked=1;
  if(typeof updateUI==='function'){const _u=updateUI;updateUI=function(){const r=_u.apply(this,arguments);try{teTownUiSync(false);}catch(_){}return r;};}
  if(typeof setInterval==='function')setInterval(()=>{try{if(typeof G!=='undefined'&&G&&!G.over)teTownUiSync(false);}catch(_){}},250);
}
if(typeof document!=='undefined'){
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',_teUiInit);
  else _teUiInit();
}

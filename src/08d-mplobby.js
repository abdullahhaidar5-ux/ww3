/* ---------- 08d-mplobby: the ONE online Battle lobby screen (host and guests), laid out like the Zero Hour skirmish screen ----------
   Abdullah 2026-11-14 16:51 "Do this layout for multiplayer". UI only, no sim state, no new network messages: 07-net renderLobby (leader) and
   08d-lobby glRender (guest) turn their lobby into one description D and call mplShow(D); the screen only draws it and calls back.
   Frame: title + room code (top-left) | players table Player / Colour / Nation / Team + ready marks | map preview + SELECT MAP | options row
   | lobby log + chat line | PLAY GAME (leader) or READY (guest) bottom-left, BACK bottom-right.
   Colour: a picker per row (pcPicker; you change your own row, the leader the computer rows; r.pc/r.pcTaken/r.nat/r.ed.c). Chat: the lobby has no chat message yet, so the box shows the
   lobby log (joins, leaves) and its input is disabled until a chat message exists. */
const MPL={el:null,log:[],key:'',sp:false,cur:null};
/* a finished pick (change) lets go of the control first, so the redraw it asks for happens at once; only an OPEN list or typing holds redraws back */
document.addEventListener('change',e=>{const t=e.target;if(MPL.el&&t&&MPL.el.contains(t)&&t.tagName==='SELECT'){try{t.blur();}catch(_){}}},true);
(function(){const s=document.createElement('style');s.id='mplCss';s.textContent=`
body.mplon #menu,body.mplon #menu *,body.mplon #ui,body.mplon #side,body.mplon #hudBar,body.mplon #cqBn{visibility:hidden!important}
#mpl{position:fixed;inset:0;z-index:300;display:flex;align-items:center;justify-content:center;padding:2vh 2vw;background:radial-gradient(ellipse at center,#101712 0%,#060908 100%);font-family:inherit;color:#e4eadf;animation:lkIn .25s ease-out}
#mpl .mfr{position:relative;display:grid;grid-template-columns:minmax(0,1.95fr) minmax(280px,380px);grid-template-rows:auto minmax(0,1fr) auto auto;gap:14px 20px;width:min(1560px,96vw);height:min(920px,94vh);padding:22px 26px 20px;background:linear-gradient(180deg,#252a26ee,#161a17f2);border:2px solid #5b6a5c;border-radius:6px;box-shadow:0 0 0 1px #0009,0 0 22px #7fb88a55,inset 0 0 18px #7fb88a22,0 18px 60px #000c}
#mpl .mfr.sp{grid-template-rows:auto minmax(0,1fr) auto}
#mpl .mfr:before{content:"";position:absolute;inset:6px;border:1px solid #8ea88f66;border-radius:3px;pointer-events:none}
#mpl .mhd{grid-column:1/3;display:flex;align-items:baseline;gap:18px;flex-wrap:wrap}
#mpl h1{margin:0;font-size:34px;letter-spacing:.14em;font-weight:700;color:#eef3e8;text-shadow:0 0 14px #7fb88a66}
#mpl .mcode{font:700 26px var(--mono,monospace);letter-spacing:.2em;color:#e3b341}
#mpl .mnet{margin-left:auto;font-size:15px;opacity:.7}
#mpl .mleft{display:flex;flex-direction:column;gap:12px;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;-webkit-overflow-scrolling:touch;padding-right:4px}
#mpl table{width:100%;table-layout:fixed;border-collapse:separate;border-spacing:0 5px}
#mpl .mfr:not(.sp) th:nth-child(1){width:35%}#mpl .mfr:not(.sp) th:nth-child(2){width:15%}#mpl .mfr:not(.sp) th:nth-child(3){width:22%}#mpl .mfr:not(.sp) th:nth-child(4){width:14%}#mpl .mfr:not(.sp) th:nth-child(5){width:14%}
#mpl .mfr.sp th:nth-child(1){width:40%}#mpl .mfr.sp th:nth-child(2){width:18%}#mpl .mfr.sp th:nth-child(3){width:26%}#mpl .mfr.sp th:nth-child(4){width:16%}
#mpl th{text-align:left;font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#b9c7b6;padding:2px 8px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mpl td{padding:7px 8px;background:#1b211d;font-size:18px;border-top:1px solid #3b4a3d;border-bottom:1px solid #3b4a3d;vertical-align:middle;overflow:hidden}
#mpl td:first-child{border-left:3px solid var(--tc,#7fb8e6);border-radius:4px 0 0 4px}#mpl td:last-child{border-right:1px solid #3b4a3d;border-radius:0 4px 4px 0;text-align:center}
#mpl .mfr.sp td:last-child{text-align:left}
#mpl tr.me td{background:#243329;border-color:#5f8a6b}#mpl tr.open td{opacity:.7;font-style:italic}
#mpl select{font-size:16px;min-height:36px;max-width:100%;box-sizing:border-box;background:#101511;color:#e4eadf;border:1px solid #55685a;border-radius:4px;padding:3px 8px;color-scheme:dark}
#mpl td select{width:100%;min-width:0;text-overflow:ellipsis}
#mpl select:disabled{opacity:1;border-color:transparent;background:transparent;appearance:none;-webkit-appearance:none;padding-left:0}
#mpl select:not(:disabled):hover,#mpl select:not(:disabled):focus{border-color:#7fb88a;box-shadow:0 0 8px #7fb88a66}
#mpl .mnm{display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden}#mpl .mnm>*{flex-shrink:0}#mpl .mnm b{font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:0 1 auto;min-width:0}#mpl .mnm select{width:auto;flex:1 1 0;min-width:0;max-width:140px}
#mpl .mtag{font-size:12px;padding:2px 8px;border-radius:9px;background:#33443b;text-transform:uppercase;letter-spacing:.06em}
#mpl .pcb{display:flex;align-items:center;gap:6px;width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;cursor:pointer;background:#101511;border:1px solid #55685a;border-radius:4px;padding:3px 8px;min-height:36px;color:#e4eadf;font:inherit;font-size:15px}#mpl .pcb:hover{border-color:#7fb88a;box-shadow:0 0 8px #7fb88a66}#mpl .pcb[disabled]{cursor:default;border-color:transparent;background:transparent;box-shadow:none}#mpl .pcb i{display:inline-block;flex:0 0 auto;width:28px;height:18px;border-radius:3px;background:var(--pc);box-shadow:0 0 0 1px #000a}
#pcpop{position:fixed;z-index:400;background:#121a16;border:1px solid #7fb88a;border-radius:6px;padding:8px;box-shadow:0 8px 28px #000c;display:grid;grid-template-columns:repeat(4,44px);gap:6px;font-family:inherit}#pcpop button{width:44px;height:30px;border-radius:4px;border:2px solid #000a;cursor:pointer;background:var(--pc);padding:0;position:relative}#pcpop button:hover:not(:disabled){border-color:#fff}#pcpop button.on{border-color:#fff;box-shadow:0 0 8px #fff}#pcpop button:disabled{opacity:.22;cursor:not-allowed}#pcpop .pcn{grid-column:1/-1;background:#222c26;color:#e4eadf;width:auto;height:auto;padding:5px 8px;font:600 13px inherit;font-family:inherit;text-align:left}#pcpop .pcn.on{border-color:#fff}
#mpl .msw{display:inline-block;width:64px;height:22px;border-radius:3px;background:var(--tc);box-shadow:0 0 0 1px #000a,0 0 8px var(--tc)}
#mpl .mrd{display:inline-block;font-size:14px;font-weight:700;letter-spacing:.04em;color:#8d9b8c;white-space:nowrap}#mpl .mrd.on{color:#6fe39a}
#mpl .mnatinfo{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;padding:8px 12px;border:1px solid #3b4a3d;border-left:3px solid #e3b341;border-radius:4px;background:#141a16;font-size:14px;color:#b9c7b6}
#mpl .mnatinfo b{color:#eef3e8;font-weight:700}#mpl .mnatinfo .ndoc{color:#e3b341;font-weight:600}#mpl .mnatinfo .nsub{opacity:.85}
#mpl .mopts{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;padding:10px 14px;border:1px solid #3b4a3d;border-radius:4px;background:#141915;font-size:16px}
#mpl .mopts label{display:flex;gap:10px;align-items:center;color:#b9c7b6}#mpl .mopts b{color:#e4eadf;font-weight:600}
#mpl .mopts .mpresets{display:flex;gap:6px;flex-wrap:wrap;align-items:center}#mpl .mopts .mcount{margin-left:auto}
#mpl .mchip{font:600 13px inherit;letter-spacing:.06em;text-transform:uppercase;padding:5px 10px;border-radius:4px;border:1px solid #55685a;background:#101511;color:#d6e0d2;cursor:pointer;white-space:nowrap}
#mpl .mchip:hover{border-color:#7fb88a;color:#fff;box-shadow:0 0 8px #7fb88a55}
#mpl .mright{display:flex;flex-direction:column;gap:8px;min-height:0;min-width:0;overflow:auto;padding-right:2px}
#mpl .mpv{width:100%;max-width:calc(31vh * 1.455);margin:0 auto;box-sizing:border-box;border:1px solid #5b6a5c;border-radius:4px;background:#0b0f0c;padding:4px;box-shadow:inset 0 0 14px #000}
#mpl .mpv canvas{display:block;width:100%;height:auto;border-radius:2px;image-rendering:auto;cursor:pointer}
#mpl .mmaprow{display:flex;gap:8px;align-items:stretch}#mpl .mmaprow .mpldd{flex:1;min-width:0;margin:0}
#mpl .mmap{font-size:24px;font-weight:700;letter-spacing:.06em;line-height:1.15}#mpl .mmapn{font-size:15px;opacity:.78;line-height:1.35}
#mpl .mchat{grid-column:1/3;display:flex;flex-direction:column;gap:6px;min-height:0}
#mpl .mlog{height:clamp(60px,10vh,100px);overflow:auto;background:#0f130f;border:1px solid #3b4a3d;border-radius:4px;padding:8px 12px;font-size:16px;line-height:1.45;color:#c4d0c1}
#mpl .mlog div{white-space:pre-wrap}#mpl .mchat input{font-size:17px;padding:8px 12px;background:#101511;border:1px solid #3b4a3d;border-radius:4px;color:#e4eadf}
#mpl .mft{grid-column:1/3;display:flex;flex-wrap:wrap;align-items:center;gap:6px 12px}
#mpl .mbtn{font:700 24px inherit;font-family:inherit;letter-spacing:.14em;padding:12px 38px;min-width:230px;color:#e9efe3;background:linear-gradient(180deg,#4a5649,#2c342c);border:1px solid #8ea88f;border-radius:4px;cursor:pointer;box-shadow:0 0 0 1px #000a,inset 0 1px 0 #ffffff33}
#mpl .mft .mbtn{order:1;flex-shrink:0;white-space:nowrap}
#mpl .mbtn:hover:not(:disabled){box-shadow:0 0 0 1px #000a,0 0 16px #7fb88acc;border-color:#bfe3c5}
#mpl .mbtn:disabled{opacity:.45;cursor:default}#mpl .mbtn.on{background:linear-gradient(180deg,#2f8a52,#1c5a34)}
#mpl .mbtn.rdyok{box-shadow:0 0 0 2px #53e08a,0 0 22px #53e08a99;animation:rdyp 1.4s ease-in-out infinite}
#mpl .mbtn.sec{min-width:0;font-size:17px;letter-spacing:.08em;padding:10px 18px}
#mpl .mmid{order:2;flex:1 1 180px;font-size:16px;opacity:.82;min-width:0}
#mpl .mft .lkcd{order:2;flex:1 1 200px;box-sizing:border-box;padding:5px 10px;font-size:14px;min-width:0}
#mpl .mft:has(.lkcd) .mmid{display:none}
#mpl .mft .mback{order:3;margin-left:auto}
#mpl .lkinv{padding:8px 10px}
.mpldd{width:100%;margin:4px 0;padding:7px 9px;font:700 14px system-ui,sans-serif;color:#eef3f6;background:#0d1418;border:2px solid #5f7f9f;border-radius:4px}
/* laptops (1536x~690 after browser bars): placed AFTER base rules so media overrides apply cleanly without clipping */
@media (max-height:860px),(max-width:1650px){#mpl h1{font-size:26px}#mpl .mcode{font-size:20px}#mpl .mfr{gap:10px 16px;padding:16px 20px 14px;grid-template-columns:minmax(0,1.95fr) minmax(260px,340px)}#mpl table{border-spacing:0 3px}#mpl th{font-size:12px;padding:2px 6px}#mpl td{padding:5px 6px;font-size:15px}#mpl select{font-size:14px;min-height:30px;padding:2px 6px}#mpl .pcb{font-size:14px;min-height:30px;padding:2px 6px}#mpl .pcb i{width:24px;height:16px}#mpl .mrd{font-size:12.5px}#mpl .msw{width:36px;height:18px}#mpl .mbtn{font-size:18px;padding:9px 26px;min-width:180px}#mpl .mright{gap:5px}#mpl .mmap{font-size:18px}#mpl .mmapn{font-size:12px;line-height:1.25}#mpl .mpv{max-width:calc(21vh * 1.455)}#mpl .mpldd{margin:2px 0;padding:5px 8px;font-size:14px;line-height:1.3}#mpl .lkinv{padding:6px 8px;gap:4px}#mpl .lkinv .lkh{font-size:11px;line-height:1.25}#mpl .mlog{height:clamp(44px,8vh,78px);font-size:14px}#mpl .mmid{font-size:14px}}
@media (max-width:1350px){#mpl .mfr{grid-template-columns:minmax(0,1fr) minmax(240px,305px);gap:10px 14px;padding:14px 16px 12px}#mpl th{font-size:11px;padding:2px 5px;letter-spacing:.1em}#mpl td{padding:4px 5px;font-size:14px}#mpl select{font-size:13px;min-height:28px;padding:2px 5px}#mpl .pcb{font-size:13px;min-height:28px;padding:2px 5px;gap:5px}#mpl .pcb i{width:20px;height:15px}#mpl .mrd{font-size:12px;letter-spacing:.02em}#mpl .mnm{gap:5px}#mpl .mtag{font-size:10px;padding:1px 6px}}
@media (max-width:1100px){#mpl .mfr{grid-template-columns:minmax(0,1fr) minmax(215px,265px);gap:8px 12px}#mpl .mfr:not(.sp) th:nth-child(1){width:34%}#mpl .mfr:not(.sp) th:nth-child(2){width:14%}#mpl .mfr:not(.sp) th:nth-child(3){width:23%}#mpl .mfr:not(.sp) th:nth-child(4){width:14%}#mpl .mfr:not(.sp) th:nth-child(5){width:15%}#mpl select,#mpl .pcb{font-size:12px}#mpl .mrd{font-size:11px}}
@media (max-width:960px){#mpl{padding:4px 6px}#mpl .mfr{width:98vw;height:96vh;padding:8px 10px;gap:6px 10px;grid-template-columns:minmax(0,1fr) minmax(175px,215px)}#mpl h1{font-size:18px}#mpl .mcode{font-size:15px}#mpl .mnet{font-size:12px}#mpl table{table-layout:fixed;width:100%;border-spacing:0 2px}#mpl .mfr.sp th:nth-child(1){width:38%}#mpl .mfr.sp th:nth-child(2){width:20%}#mpl .mfr.sp th:nth-child(3){width:26%}#mpl .mfr.sp th:nth-child(4){width:16%}#mpl .mfr:not(.sp) th:nth-child(1){width:34%}#mpl .mfr:not(.sp) th:nth-child(2){width:14%}#mpl .mfr:not(.sp) th:nth-child(3){width:22%}#mpl .mfr:not(.sp) th:nth-child(4){width:14%}#mpl .mfr:not(.sp) th:nth-child(5){width:16%}#mpl th{font-size:10px;padding:1px 3px;letter-spacing:.06em}#mpl td{padding:3px 4px;font-size:12px;overflow:hidden}#mpl td:last-child{width:auto}#mpl .mnm{gap:4px;flex-wrap:wrap}#mpl .mtag{font-size:9px;padding:1px 4px}#mpl select,#mpl td select,#mpl .mfr.sp td select{font-size:11px;min-height:24px;padding:1px 4px;max-width:100%;width:100%;min-width:0;box-sizing:border-box}#mpl .mnm select{width:auto;max-width:46%}#mpl .pcb{padding:2px 4px;min-height:24px;font-size:11px;gap:4px;max-width:100%;width:100%;overflow:hidden;box-sizing:border-box}#mpl .pcb i{width:18px;height:14px;flex-shrink:0}#mpl .mrd{font-size:10px}#mpl .mpv{max-width:100%}#mpl .mpv canvas{width:100%;height:auto;max-height:36vh}#mpl .mmap{font-size:15px}#mpl .mmapn{font-size:11px}#mpl .mopts{padding:6px 8px;gap:6px 10px;font-size:12px}#mpl .mchip{font-size:11px;padding:3px 7px}#mpl .mbtn{font-size:14px;padding:6px 14px;min-width:100px}#mpl .mmid{font-size:11px}#mpl .mft{gap:8px}}
@media (max-height:500px){#mpl{padding:2px 4px}#mpl .mfr{box-sizing:border-box;width:99vw;height:98vh;padding:6px 8px;gap:4px 8px;grid-template-columns:minmax(0,1fr) minmax(150px,195px);grid-template-rows:auto minmax(0,1fr) auto auto}#mpl .mhd{gap:8px}#mpl h1{font-size:14px;letter-spacing:.08em}#mpl .mcode{font-size:13px}#mpl .mnet{font-size:11px}#mpl .mleft{gap:4px;overflow-y:auto}#mpl table{border-spacing:0 1px}#mpl th{font-size:9px;padding:1px 3px}#mpl td{padding:2px 3px;font-size:11px}#mpl select,#mpl td select,#mpl .pcb{font-size:11px;min-height:20px;height:22px;padding:1px 3px}#mpl .lkflag{width:20px;height:12px}#mpl .pcb i{width:14px;height:11px}#mpl .mtag{font-size:9px;padding:0 4px}#mpl .mrd{font-size:10px}#mpl .mopts{padding:3px 6px;gap:4px 8px;font-size:11px}#mpl .mchip{font-size:10px;padding:2px 6px}#mpl .mnatinfo{padding:4px 6px;font-size:11px}#mpl .mright{gap:4px;overflow-y:auto}#mpl .mpv{padding:2px}#mpl .mpv canvas{max-height:84px}#mpl .mmap{font-size:13px}#mpl .mmapn{font-size:10px;line-height:1.2}#mpl .mpldd{font-size:11px;padding:3px 5px}#mpl .lkinv{padding:4px 6px;gap:3px}#mpl .lkinv .lkh{font-size:10px}#mpl .lkinv input,#mpl .lkinv button{padding:3px 6px;font-size:10px}#mpl .mchat{gap:2px}#mpl .mlog{height:24px;padding:2px 6px;font-size:11px;line-height:1.2}#mpl .mchat input{display:none}#mpl .mft{gap:4px 8px}#mpl .mbtn{font-size:12px;padding:4px 10px;min-width:72px;letter-spacing:.08em}#mpl .mbtn.sec{font-size:11px;padding:4px 8px}#mpl .mmid{font-size:11px;flex:1 1 160px}#mpl .mft .lkcd{padding:3px 8px;font-size:11px;gap:6px;flex:1 1 180px}#mpl .mft .lkcd button{font-size:10px;padding:2px 6px}}
@media (max-width:600px){#mpl .mfr{box-sizing:border-box;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto auto;align-content:start;overflow-y:auto}#mpl .mfr.sp{grid-template-rows:auto auto auto auto}#mpl .mleft{overflow-y:visible}#mpl .mhd,#mpl .mchat,#mpl .mft{grid-column:1}#mpl .mright{overflow:visible}#mpl .mpv{max-width:calc(24vh * 1.455)}#mpl .mpv canvas{max-height:24vh}#mpl .mft .mmid,#mpl .mft .lkcd{order:4;flex:1 0 100%}#mpl .mbtn{min-width:96px;padding:7px 12px;font-size:13px}}
`;document.head.appendChild(s);
const _t=LK.toast;LK.toast=function(m){try{mplLog(m);}catch(e){}return _t(m);};})();
function mplLog(m){MPL.log.push(String(m));if(MPL.log.length>80)MPL.log.shift();const l=document.getElementById('mplLog');if(l){const d=document.createElement('div');d.textContent=String(m);l.append(d);l.scrollTop=l.scrollHeight;}}
function mplHide(){if(MPL.el){MPL.el.remove();MPL.el=null;}MPL.key='';MPL.sp=false;MPL.cur=null;document.body.classList.remove('mplon');}
// "None" = a team of its own: the first team number nobody else uses (4-11 first); 0-3 = Team 1-4
function mplTeam(v,all,self){if(v!=='n')return +v;const used=(all||[]).filter((_,j)=>j!==self);for(const t of [4,5,6,7,8,9,10,11,0,1,2,3])if(!used.includes(t))return t;return 4;}
// D: {code, mk, mx, nn, rows:[{kind:'human'|'ai'|'open', name, you, host, f, tm, rd, d, ed:{f,t,slot}|null, pers}], all:[team numbers],
//     onMap, spots (canvas|null), w, setW, invite (element|null), net (text), notes:[text], start:{label,disabled,glow,fn,anyway,hint}|null,
//     ready:{on,fn}|null, back}
/* ---- player colour picker (Abdullah 2026-11-14 18:57): one popover shared by the online lobby (this file, 08d-lobby guest view) and the single-player Players step (08-ui renderTeams).
   cur = PCOLS index or -1 (nation colour); taken = indexes other rows hold (greyed out); onPick(i) is called with the new index (-1 = nation colour). ed=false: shows the colour only. */
function pcLoad(){try{const v=parseInt(localStorage.getItem('ww3_pcol'),10);return Number.isInteger(v)&&v>=0&&v<PCOLS.length?v:-1;}catch(e){return -1;}}
function pcSave(v){try{localStorage.setItem('ww3_pcol',String(v));}catch(e){}}
function pcTakenOf(pc,self){return new Set((pc||[]).filter((v,i)=>i!==self&&v>=0));}
function pcFree(pc,n){const used=new Set((pc||[]).slice(0,n).filter(v=>v>=0));const k=PCOLS.findIndex((_,i)=>!used.has(i));return k;}
function pcPop(){const o=document.getElementById('pcpop');if(o)o.remove();if(MPL.pend){const P=MPL.pend,v=MPL.ver|0;MPL.pend=null;setTimeout(()=>{if((MPL.ver|0)===v&&!document.getElementById('pcpop')&&MPL.el&&!MPL.pend)mplShow(P);},0);}}
function pcPicker(cur,taken,natCol,onPick,label,ed){const b=document.createElement('button');b.type='button';b.className='pcb';b.setAttribute('aria-label',label||'Color');
  const col=cur>=0&&PCOLS[cur]?PCOLS[cur].c:natCol||'#888',i=document.createElement('i');i.style.setProperty('--pc',col);b.append(i,document.createTextNode(cur>=0&&PCOLS[cur]?PCOLS[cur].n:'Nation'));
  if(!ed){b.disabled=true;return b;}
  b.onclick=e=>{e.stopPropagation();if(document.getElementById('pcpop')){pcPop();return;}const pop=document.createElement('div');pop.id='pcpop';
    const nat=document.createElement('button');nat.type='button';nat.className='pcn'+(cur<0?' on':'');nat.textContent='Nation color (default)';nat.onclick=()=>{pcPop();onPick(-1);};pop.append(nat);
    PCOLS.forEach((c,k)=>{const q=document.createElement('button');q.type='button';q.style.setProperty('--pc',c.c);q.title=c.n+(taken.has(k)?' (taken)':'');q.setAttribute('aria-label',c.n);q.disabled=taken.has(k);if(k===cur)q.className='on';q.onclick=()=>{pcPop();onPick(k);};pop.append(q);});
    document.body.append(pop);const r=b.getBoundingClientRect();pop.style.left=Math.max(4,Math.min(r.left,innerWidth-pop.offsetWidth-6))+'px';pop.style.top=(r.bottom+4+pop.offsetHeight>innerHeight?Math.max(4,r.top-pop.offsetHeight-4):r.bottom+4)+'px';
    const away=ev=>{if(!pop.contains(ev.target)){pcPop();document.removeEventListener('mousedown',away,true);}};setTimeout(()=>document.addEventListener('mousedown',away,true),0);};
  return b;}
function mplShow(D){
  const uiRef=()=>({play:MPL.el&&(MPL.el.querySelector('#mplPlay')||MPL.el.querySelector('#mplReady')),foot:MPL.el&&MPL.el.querySelector('.mft')});
  /* no redraw while you are using a dropdown, typing, or picking a colour in the lobby (Abdullah 2026-11-14 21:38 "map selection in multiplayer is very jumpy"):
     the lobby is redrawn on every server update, which closed the open list/popover; the newest picture is drawn as soon as you leave the control */
  {const ae=document.activeElement,dd=window.UK_DD_SEL;const hold=(dd&&MPL.el&&MPL.el.contains(dd))?dd:(MPL.el&&ae&&MPL.el.contains(ae)&&(ae.tagName==='SELECT'||ae.tagName==='INPUT'))?ae:null;if(hold){MPL.pend=D;if(!hold._mplB){hold._mplB=1;const go=()=>{hold._mplB=0;setTimeout(()=>{const P=MPL.pend;MPL.pend=null;if(P)mplShow(P);},0);};hold.addEventListener('blur',go,{once:true});hold.addEventListener('change',go,{once:true});hold.addEventListener('ukddclose',go,{once:true});}return uiRef();}}
  if(document.getElementById('pcpop')){MPL.pend=D;return uiRef();}
  const sig=JSON.stringify([!!D.single,!!D.noChat,D.title||'',D.code||'',D.mk||'',D.mx|0,D.nn|0,D.w==null?null:D.w,D.ssn==null?null:D.ssn,D.spotNote||'',D.st||null,D.notes||[],D.all||[],!!D.onResetSpots,!!D.onMap,!!D.onRandomMap,!!D.allMaps,!!D.invite,Array.isArray(D.presets)?D.presets.map(p=>p[0]):null,D.natInfo?D.natInfo.textContent:'',D.start?{l:D.start.label||'',d:!!D.start.disabled,g:!!D.start.glow,h:D.start.hint||'',a:!!D.start.anyway}:null,D.ready?{o:!!D.ready.on}:null,(D.rows||[]).map(r=>[r.kind,!!r.you,!!r.host,r.name||'',r.f||'',r.tm|0,r.rd?1:0,r.d|0,r.pc>=0?r.pc:-1,[...(r.pcTaken||[])].sort((a,b)=>a-b),r.nat||'',r.statusLabel||'',r.pers?r.pers.value:'',r.ed?{c:!!r.ed.c,f:!!r.ed.f,t:!!r.ed.t,s:!!r.ed.slot,l:r.ed.slotLabel||''}:0])]);
  MPL.pend=null;MPL.sp=!!D.single;MPL.cur=D;
  if(MPL.el&&MPL.key===sig){
    const cn=MPL.el.querySelector('#cfNet');if(cn)cn.textContent=D.net||'';
    const me=MPL.el.querySelector('tr.me .mnm');if(me){const old=me.querySelector('.tag.ping'),pg=!D.single?LK.ping():null;if(old&&pg)old.textContent=pg.textContent;else if(pg)me.append(pg);else if(old)old.remove();}
    return uiRef();
  }
  MPL.key=sig;MPL.ver=(MPL.ver|0)+1;
  pcPop();
  const E=(t,c,x)=>{const d=document.createElement(t);if(c)d.className=c;if(x!=null)d.textContent=x;return d;};
  const opt=(s,v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);};
  const prevLog=MPL.el&&MPL.el.querySelector('#mplLog'),keepTop=prevLog?prevLog.scrollTop:0;
  const fr=E('div','mfr'+(D.noChat?' sp':'')),hd=E('div','mhd');hd.append(E('h1','',D.title||'MULTIPLAYER BATTLE'));if(D.code)hd.append(E('span','mcode',String(D.code).toUpperCase()));{const n=E('span','mnet',D.net||'');n.id='cfNet';hd.append(n);}fr.append(hd);
  // ---- left: players table + options
  const L=E('div','mleft'),tb=document.createElement('table');tb.id='mplTable';tb.innerHTML=D.single?'<thead><tr><th>Player</th><th>Colour</th><th>Nation</th><th>Team</th></tr></thead>':'<thead><tr><th>Player</th><th>Colour</th><th>Nation</th><th>Team</th><th></th></tr></thead>';const bd=document.createElement('tbody');
  D.rows.forEach((r,i)=>{const tr=document.createElement('tr');tr.className=(r.you?'me ':'')+(r.kind==='open'?'open':'');tr.style.setProperty('--tc',TEAM_COL[((r.tm|0)+16)%8]);const td=()=>{const c=document.createElement('td');tr.append(c);return c;};
    const c1=td(),nm=E('div','mnm');
    if(r.kind==='open'){if(r.ed&&r.ed.slot){const s=document.createElement('select');s.setAttribute('aria-label','Slot '+(i+1));opt(s,'',r.ed.slotLabel||'Open');AI_LEVELS.forEach((n,d)=>opt(s,d,'AI '+n));s.value='';s.onchange=()=>{const C=MPL.cur&&MPL.cur.rows&&MPL.cur.rows[i];if(s.value!==''&&C&&C.ed&&C.ed.slot)C.ed.slot(+s.value);};nm.append(s);}else nm.append(E('b','','Open'));c1.append(nm);td().append(E('span','',''));td().append(E('span','','—'));td().append(E('span','','—'));if(!D.single)td().append(E('span','mrd',''));bd.append(tr);return;}
    if(r.kind==='ai'){nm.append(LK.flag(r.f),E('span','mtag','AI'));if(r.ed&&r.ed.slot){const s=document.createElement('select');s.setAttribute('aria-label','Computer player '+(i+1));opt(s,'',"Open (remove)");AI_LEVELS.forEach((n,d)=>opt(s,d,n));s.value=String(r.d|0);s.onchange=()=>{const C=MPL.cur&&MPL.cur.rows&&MPL.cur.rows[i];if(C&&C.ed&&C.ed.slot)C.ed.slot(s.value===''?-1:+s.value);};nm.append(s);if(r.pers)nm.append(r.pers);}else nm.append(E('b','',AI_LEVELS[r.d|0]));}
    else{nm.append(LK.flag(r.f),E('b','',r.name));if(r.you){nm.append(E('span','mtag','you'));if(!D.single){const pg=LK.ping();if(pg)nm.append(pg);}}if(r.host&&!r.you)nm.append(E('span','mtag','leader'));}
    c1.append(nm);
    td().append(r.kind==='open'?E('span','',''):pcPicker(r.pc>=0?r.pc:-1,r.pcTaken||new Set(),r.nat||'#888',v=>{const C=MPL.cur&&MPL.cur.rows&&MPL.cur.rows[i];if(C&&C.ed&&C.ed.c)C.ed.c(v);},'Color of '+(r.name||'player '+(i+1)),!!(r.ed&&r.ed.c)));
    const cn=td(),fs=document.createElement('select');fs.setAttribute('aria-label','Nation of '+(r.name||'player '+(i+1)));opt(fs,'rand','Random');for(const k of FKEYS)opt(fs,k,FACTIONS[k].name);fs.value=FKEYS.includes(r.f)?r.f:'rand';
    if(r.ed&&r.ed.f)fs.onchange=()=>{const C=MPL.cur&&MPL.cur.rows&&MPL.cur.rows[i];if(C&&C.ed&&C.ed.f)C.ed.f(fs.value==='rand'?FKEYS[(Math.random()*FKEYS.length)|0]:fs.value);};else fs.disabled=true;cn.append(fs);
    const ct=td(),ts=document.createElement('select');ts.setAttribute('aria-label','Team of '+(r.name||'player '+(i+1)));opt(ts,'n','None');for(let t=0;t<4;t++)opt(ts,t,'Team '+(t+1));ts.value=(r.tm|0)<4?String(r.tm|0):'n';
    if(r.ed&&r.ed.t)ts.onchange=()=>{const C=MPL.cur&&MPL.cur.rows&&MPL.cur.rows[i];if(C&&C.ed&&C.ed.t)C.ed.t(mplTeam(ts.value,(MPL.cur&&MPL.cur.all)||D.all,i));};else ts.disabled=true;ct.append(ts);
    if(!D.single){const cr=td();if(r.statusLabel)cr.append(E('span','mrd on',r.statusLabel));else if(r.host)cr.append(E('span','mrd on','★ LEADER'));else if(r.kind==='ai')cr.append(E('span','mrd on','✔ READY'));else cr.append(E('span','mrd'+(r.rd?' on':''),r.rd?'✔ READY':'…'));}
    bd.append(tr);});
  tb.append(bd);L.append(tb);if(D.natInfo)L.append(D.natInfo);
  const ob=E('div','mopts');ob.id='mplOpts';
  if(D.w!=null&&typeof CONDS!=='undefined'){const cur=wxBase(D.w),lab=E('label','','Conditions');
    if(D.setW){const s=document.createElement('select');s.setAttribute('aria-label','Weather and time of day');const th=condTheme(D.mk,D.w);for(const c of CONDS){opt(s,c.w,c.n);if(!condFits(c.w,th))s.lastChild.disabled=true;}s.value=String(cur);s.onchange=()=>{if(MPL.cur&&MPL.cur.setW)MPL.cur.setW(+s.value);};lab.append(s);}
    else{const c=CONDS.find(x=>x.w===cur);lab.append(E('b','',c?c.n:'Day'));}ob.append(lab);}
  if(D.ssn!=null&&D.setSsn){const lab=E('label','','Season'),s=document.createElement('select');s.setAttribute('aria-label','Season');
    [[0,'Map default'],[1,'Summer'],[2,'Autumn mud'],[3,'Winter snow']].forEach(([v,n])=>opt(s,v,n));
    s.value=String(D.ssn|0);s.onchange=()=>{if(MPL.cur&&MPL.cur.setSsn)MPL.cur.setSsn(+s.value);};lab.append(s);ob.append(lab);}
  if(Array.isArray(D.presets)&&D.presets.length){const pr=E('div','mpresets');D.presets.forEach(([lab,,tip],pi)=>{const b=E('button','mchip',lab);b.type='button';if(tip)b.title=tip;b.onclick=()=>{const P=MPL.cur&&MPL.cur.presets&&MPL.cur.presets[pi];if(P&&P[1])P[1]();};pr.append(b);});ob.append(pr);}
  ob.append((()=>{const l=E('label','mcount','Players');l.append(E('b','',D.nn+' / '+D.mx));return l;})());
  for(const n of D.notes||[])ob.append(E('span','',n));
  L.append(ob);fr.append(L);
  // ---- right: map
  const R=E('div','mright'),pv=E('div','mpv');let cv=D.spots;
  if(!cv){if(MPL.pv&&MPL.pv.k===D.mk)cv=MPL.pv.c;else{cv=document.createElement('canvas');cv.width=384;cv.height=264;MPL.pv={k:D.mk,c:cv};if(typeof PREV!=='undefined'&&PREV[D.mk]&&PREV[D.mk].img.width===384&&PREV[D.mk].img.height===264)cv.getContext('2d').putImageData(PREV[D.mk].img,0,0);else try{mapPreview(D.mk,cv);}catch(e){}}}   /* keep the drawn map preview between redraws (no flicker) */
  pv.append(cv);R.append(pv);const m=MAPS[D.mk]||{};R.append(E('div','mmap',m.name||D.mk),E('div','mmapn',(m.bm&&typeof bmInfo==='function'?(()=>{const I=bmInfo(D.mk);return I.players+' players · '+I.size+' · '+I.theme;})():(m.min||2)+'–'+(m.max||D.mx)+' players')));
  /* map dropdown (Abdullah 2026-11-14 18:39 "select maps from a drop down in lobby"): every map that fits the room, in the one Battle list; the host picks, others see the name */
  if(D.onMap){const ms=document.getElementById('mapSel'),s=document.createElement('select');s.id='mplMapDd';s.className='mpldd';s.setAttribute('aria-label','Battlefield');
    const keys=(D.allMaps&&typeof mapListKeys==='function'?mapListKeys():(typeof BM_KEYS!=='undefined'&&BM_KEYS.length?BM_KEYS:typeof BATTLE_MAPS!=='undefined'?BATTLE_MAPS.map(r=>Array.isArray(r)?r[0]:r):Object.keys(MAPS))).filter(k=>MAPS[k]&&(D.allMaps||(MAPS[k].max||8)>=Math.max(2,D.nn||1)));   /* BATTLE_MAPS rows are [key,min,max]: reading them as names left ONE map in the list (Abdullah 21:22 "Multiplayer map selection is stuck") */
    for(const k of keys){const o=document.createElement('option');o.value=k;const M=MAPS[k];o.textContent=(M.name||k)+'  ('+(M.min||2)+'–'+(M.max||8)+')';s.append(o);}
    if(!keys.includes(D.mk)){const o=document.createElement('option');o.value=D.mk;o.textContent=(MAPS[D.mk]||{}).name||D.mk;s.prepend(o);}s.value=D.mk;
    s.onchange=()=>{if(MPL.cur&&MPL.cur.onMapPick){MPL.cur.onMapPick(s.value);return;}const v=s.value;if(!MAPS[v])return;/* set the map directly: the old #mapSel only had a change handler after its picker page was opened, so the pick was lost (Abdullah 19:13 "stuck on one map") */setup.map=v;setup.slot=-1;setup.st=[];setup.stK=null;try{SET.mpmap=v;NET._prevMap=null;saveSet();}catch(e){}if(ms){if(![...ms.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=(MAPS[v]||{}).name||v;ms.append(o);}ms.value=v;}try{syncAiN();}catch(e){}try{renderLobby();}catch(e){}};
    if(D.onRandomMap){const row=E('div','mmaprow'),rb=E('button','mchip','Random');rb.type='button';rb.title='Pick a random battlefield';rb.onclick=()=>{if(MPL.cur&&MPL.cur.onRandomMap)MPL.cur.onRandomMap();};row.append(s,rb);R.append(row);}else R.append(s);}   /* the dropdown is the one way to pick the map (Abdullah 18:54 "There should not be a separate map selection page") */
  if(D.spotNote)R.append(E('div','mmapn',D.spotNote));
  if(D.onResetSpots){const rb=E('button','mchip','Reset start spots');rb.type='button';rb.onclick=()=>{if(MPL.cur&&MPL.cur.onResetSpots)MPL.cur.onResetSpots();};R.append(rb);}
  if(D.invite)R.append(D.invite);
  fr.append(R);
  // ---- chat / lobby log
  let lg=null;
  if(!D.noChat){const C=E('div','mchat');lg=E('div','mlog');lg.id='mplLog';for(const x of MPL.log)lg.append(E('div','',x));const ci=document.createElement('input');ci.disabled=true;ci.placeholder='Chat: coming with the next online update. Joins and leaves show above.';ci.setAttribute('aria-label','Lobby chat');C.append(lg,ci);fr.append(C);}
  // ---- footer
  const ft=E('div','mft');let play=null;
  if(D.start){play=E('button','mbtn'+(D.start.glow?' rdyok':''),D.start.label||'PLAY GAME');play.id='mplPlay';play.disabled=!!D.start.disabled;play.onclick=()=>{if(MPL.cur&&MPL.cur.start&&MPL.cur.start.fn)MPL.cur.start.fn();};ft.append(play);if(D.start.anyway){const a=E('button','mbtn sec','START ANYWAY');a.onclick=()=>{if(MPL.cur&&MPL.cur.start&&MPL.cur.start.anyway)MPL.cur.start.anyway();};a.title='Start without waiting for everybody to press Ready';ft.append(a);}}
  else if(D.ready){play=E('button','mbtn'+(D.ready.on?' on':''),D.ready.on?'✔ READY':'READY');play.id='mplReady';play.onclick=()=>{if(MPL.cur&&MPL.cur.ready&&MPL.cur.ready.fn)MPL.cur.ready.fn();};ft.append(play);}
  ft.append(E('div','mmid',D.start?D.start.hint||'':'Pick your nation and team, then press READY. The leader starts the battle.'));
  const bk=E('button','mbtn mback','BACK');bk.id='mplBack';bk.onclick=()=>{if(MPL.cur&&MPL.cur.back)MPL.cur.back();};ft.append(bk);fr.append(ft);
  if(!MPL.el){MPL.el=document.createElement('div');MPL.el.id='mpl';document.body.appendChild(MPL.el);}
  document.body.classList.add('mplon');MPL.el.innerHTML='';MPL.el.append(fr);if(lg)lg.scrollTop=keepTop&&prevLog&&prevLog.scrollTop+prevLog.clientHeight<prevLog.scrollHeight-4?keepTop:lg.scrollHeight;
  return {play,foot:ft};
}
// single-player Battle lobby using the same full-screen layout as Multiplayer Battle
function skLobbyShow(){
  if(MPL._sk)return;
  MPL._sk=1;
  try{
    if(typeof mapFixForMode==='function')mapFixForMode();
    const mk=MAPS[setup.map]?setup.map:'strait',mx=(MAPS[mk]&&MAPS[mk].max)||8;
    let aiCount=setup.n===0?0:Math.min(mx-1,Math.max(1,setup.n||1));
    setup.n=aiCount;
    const facs=aiCount===0?[setup.p]:rollAis(),nn=facs.length;
    const tmAll=(setup.tm||[]).slice(0,nn);while(tmAll.length<nn)tmAll.push(tmAll.length);setup.tm=tmAll;
    const teamsOk=nn>=2&&new Set(tmAll).size>1;
    setup.aiD=setup.aiD||[];setup.pers=setup.pers||[];
    const pcA=skPc(nn);
    const syncHidden=()=>{const w=MPL._sk;MPL._sk=1;try{const af=document.getElementById('aiFac');if(af)af.value=setup.a;const an=document.getElementById('aiN');if(an)an.querySelectorAll('button').forEach(b=>{b.disabled=+b.dataset.n>mx-1;b.classList.toggle('on',+b.dataset.n===setup.n);});const df=document.getElementById('diff');const d1=Number.isInteger(setup.aiD[1])?setup.aiD[1]:(setup.d|0);if(df)df.querySelectorAll('button').forEach(b=>b.classList.toggle('on',+b.dataset.d===d1));if(typeof facCards==='function')facCards();if(typeof renderTeams==='function')renderTeams();}catch(_){}finally{MPL._sk=w;}};
    const push=()=>{syncHidden();skLobbyShow();};
    const rows=[];
    const f0=facs[0],F0=FACTIONS[f0]||{};
    rows.push({kind:'human',you:true,host:false,statusLabel:'★ YOU',name:'You',f:f0,tm:tmAll[0]|0,rd:1,pc:pcA[0],pcTaken:pcTakenOf(pcA,0),nat:F0.color||'#888',
      ed:{c:v=>{setup.pc[0]=v;if(typeof pcSave==='function')pcSave(v);push();},f:v=>{setup.p=v;push();},t:v=>{setup.tm[0]=v;push();}}});
    for(let i=1;i<nn;i++){const fi=facs[i],j=i-1,di=Number.isInteger(setup.aiD[i])?setup.aiD[i]:(setup.d|0);
      rows.push({kind:'ai',d:di,f:fi,tm:tmAll[i]|0,
        pers:persSel(()=>persCode(setup.pers[i]),v=>{setup.pers[i]=v;syncHidden();},'AI style for AI '+i),
        pc:pcA[i],pcTaken:pcTakenOf(pcA,i),nat:(FACTIONS[fi]||{}).color||'#888',
        ed:{c:v=>{setup.pc[i]=v<0?-2:v;push();},
          f:v=>{if(i===1)setup.a=v;else{setup.others=setup.others||[];setup.others[i-2]=v;}push();},
          t:v=>{setup.tm[i]=v;push();},
          slot:nv=>{if(nv<0){const ais=facs.slice(1);ais.splice(j,1);const rm=a=>{if(Array.isArray(a)&&a.length>i)a.splice(i,1);};rm(setup.tm);rm(setup.pc);rm(setup.pers);rm(setup.aiD);rm(setup.st);setup.stK=null;setup.n=ais.length;setup.a=ais[0]||setup.a;setup.others=ais.slice(1);}
            else{setup.aiD[i]=nv;if(i===1)setup.d=nv;}push();}}});}
    for(let i=nn;i<mx;i++)rows.push({kind:'open',ed:{slot:d=>{const used=new Set(facs),f=FKEYS.find(k=>!used.has(k))||FKEYS[(Math.random()*FKEYS.length)|0];
      if(aiCount===0){setup.a=f;setup.n=1;setup.aiD[1]=d;setup.d=d;setup.tm=[setup.tm[0]|0,(setup.tm[0]|0)===0?1:0];setup.pers[1]=0;setup.pc[1]=pcFree(skPc(1),1);}
      else{setup.others=setup.others||[];setup.others.push(f);const ni=1+setup.others.length;setup.n=ni;setup.aiD[ni]=d;setup.pers[ni]=0;setup.tm[ni]=nn%4;setup.pc[ni]=pcFree(skPc(nn),nn);}
      setup.stK=null;push();}}});
    const sides=facs.map((_,i)=>({lab:i?'AI '+i:'You',col:TEAM_COL[((tmAll[i]|0)+16)%8]})),stv=skSt(nn);
    const cv=document.createElement('canvas');cv.id='skSpots';cv.width=384;cv.height=264;cv.setAttribute('aria-label','Start positions: click a numbered spot to choose who starts there');
    if(!PREV[mk]||PREV[mk].img.width!==cv.width||PREV[mk].img.height!==cv.height)try{mapPreview(mk,cv);}catch(_){}
    spotsDraw(cv,mk,sides,stv);
    cv.onclick=e=>{if(!PREV[mk])return;const k=spotsHit(cv,e,mk,nn);if(k<0)return;try{sfxUI(700);}catch(_){}const st=spotsCycle(skSt(nn),k);setup.slot=st[0];setup.st=st.slice();setup.stK=spotsKey(mk,st.length);push();};
    const ni=document.createElement('div');ni.className='mnatinfo';
    {const b=document.createElement('b');b.textContent=F0.name||f0;const dc=document.createElement('span');dc.className='ndoc';dc.textContent=F0.docShort||F0.doctrine||'';const sb=document.createElement('span');sb.className='nsub';
      sb.textContent='Special: '+stats(f0,F0.special).name+' · '+upgName(f0,F0.fup)+' · Strike: '+((F0.sup&&F0.sup.name)||'');ni.append(LK.flag(f0),b,dc,sb);}
    const presets=nn>=2?[['Me vs all',()=>{setup.tm=facs.map((_,i)=>i?1:0);push();},'You against every other player'],['Free for all',()=>{setup.tm=facs.map((_,i)=>i);push();},'Everyone fights everyone']].concat(nn>=3?[['Co-op',()=>{setup.tm=facs.map((_,i)=>i<Math.ceil(nn/2)?0:1);push();},'You and allies vs AI']]:[]):[];
    const onMapPick=v=>{if(!MAPS[v])return;setup.map=v;setup.slot=-1;setup.st=[];setup.stK=null;try{if(MAPS[v].bm||(typeof BM_KEYS!=='undefined'&&BM_KEYS.includes(v)))SET.bmap=v;else SET.map=v;saveSet();}catch(_){}const m=MAPS[v].max-1;if(setup.n>m)setup.n=m;const ms=document.getElementById('mapSel');if(ms){if(![...ms.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=v;o.textContent=MAPS[v].name||v;ms.append(o);}ms.value=v;}try{condUI();}catch(_){}push();};
    const onRandomMap=()=>{const ks=(typeof mapListKeys==='function'?mapListKeys():Object.keys(MAPS)).filter(k=>k!==mk&&MAPS[k]);if(ks.length)onMapPick(ks[Math.floor(Math.random()*ks.length)]);};
    const onResetSpots=stv.some(v=>v>=0)?()=>{setup.slot=-1;setup.st=[];setup.stK=null;push();}:null;
    syncHidden();
    mplShow({single:true,noChat:true,title:'BATTLE',net:'Single player · Skirmish',mk,mx,nn,rows,all:tmAll,st:stv,spots:cv,spotNote:spotsNote(stv,sides),onResetSpots,
      onMap:true,allMaps:true,onMapPick,onRandomMap,
      w:setup.w==null?0:setup.w|0,setW:v=>{setup.w=wxJoin(v,wxSsn(setup.w));try{condUI();}catch(_){}push();},
      ssn:wxSsn(setup.w),setSsn:v=>{if(typeof ssnSet==='function')ssnSet(v);else setup.w=wxJoin(wxBase(setup.w),v);push();},
      presets,natInfo:ni,
      start:{label:nn>=2?'START BATTLE · '+nn:'START BATTLE',disabled:!teamsOk,glow:teamsOk,fn:()=>{mplHide();try{initAudio();}catch(_){}startSingle();},
        hint:nn<2?'Add at least 1 computer opponent in an Open slot to start.':!teamsOk?'Everyone is on one team — put someone on another team to start.':'Tap a numbered spot on the map to set starting bases, or press START BATTLE.'},
      back:()=>{mplHide();if(typeof menuBack==='function')menuBack();}});
  }finally{MPL._sk=0;}
}
// the screen goes away with the lobby (left, started, connection gone) or when the menu closes
setInterval(()=>{if(!MPL.el)return;try{if(MPL.sp){if($('menu').hidden||(typeof MX!=='undefined'&&MX.cur!=='c-players'))mplHide();return;}const in_=MODE==='single'&&NET.game&&(NET.code||NET.cf)&&!(typeof GLB!=='undefined'&&GLB.landing&&!GLB.el);if(!in_||$('menu').hidden)mplHide();}catch(e){}},400);

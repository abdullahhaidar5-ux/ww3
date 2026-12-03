/* ---------- MENU v3: title screen + one job per screen (Abdullah 2026-11-06 20:12 "Ugly ugly ugly", 20:14 "You can transition between
   windows and screens not everything has to be shoved into a single screen with big ugly button"). View-only: no sim state, nothing
   saved or synced. Loaded LAST so every module that injects menu controls (save, replay, missions, editor) has already run.
   It does not rebuild any control: it MOVES the existing nodes (#pickP, #pickMap, #teamList, #aiN, #diff, #wx, #ssnRow, #gdocSel,
   #games, #playOnline …) into screens, so every handler, id and rule keeps working; the old card stays in the page, hidden, as the
   parking spot for what the title does not show (its buttons are clicked by the new items). #menu.hidden still means "no menu".
   Recipe for a new screen: orch/HOWTO.md "Add a menu screen". ---------- */
const MX={stack:['title'],cur:'title',screens:{},busy:0,thumbQ:[],thumbs:{},natQ:''};
const MX_STEPS=[['c-map','Map'],['c-nation','Nation'],['c-players','Players'],['c-opts','Options']];
const MX_TITLES={'title':'','c-map':'Battle','c-nation':'Battle','c-players':'Battle','c-opts':'Battle','single':'Play','online':'Multiplayer','extras':'Extras','credits':'Credits','t-range':'Test range'};
function mxEl(t,c,x){const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function mxClick(id){const e=document.getElementById(id);if(e){try{initAudio();}catch(_){}e.click();}}
function mxTick(f){try{sfxUI(f);}catch(_){}}
function mxCss(){const s=document.createElement('style');s.id='mxCss';s.textContent=`
#menu.m3{background:#05080a;display:block;padding:0;overflow:hidden;z-index:20}
#menu.m3>.card{display:none}
#mx{position:absolute;inset:0;font-family:var(--display);color:var(--fg);user-select:none}
#mxbg{position:absolute;inset:0;background:#0a0f0d url(menu-world.webp) 40% center/cover no-repeat}   /* ONE static picture (menu-bg.webp, made with orch/menubgshots.mjs); a CSS background so the menu never waits for it and works without it */
#mxfade{position:absolute;inset:0;background:linear-gradient(270deg,rgba(5,8,10,.92) 0,rgba(5,8,10,.82) calc(var(--mxw,34vw) + 4vw),rgba(5,8,10,.35) calc(var(--mxw,34vw) + 24vw),rgba(5,8,10,0) 75%),linear-gradient(0deg,rgba(5,8,10,.5),rgba(5,8,10,0) 28%)}
#mxtop{position:absolute;left:0;right:0;top:0;height:64px;display:flex;align-items:center;gap:18px;padding:0 clamp(24px,5vw,72px);z-index:3}
#mxtop[hidden]{display:none!important}
.mxback{font:600 17px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--dim);background:none;border:0;padding:6px 2px;cursor:pointer}
.mxback:hover{color:var(--accent)}
#mxcrumb{display:flex;gap:6px;align-items:baseline;font:600 17px var(--display);letter-spacing:.14em;text-transform:uppercase;color:var(--dim)}
#mxcrumb b{color:var(--fg);font-weight:700}#mxcrumb i{opacity:.4;font-style:normal}
#mxcrumb button{font:inherit;letter-spacing:inherit;text-transform:inherit;background:none;border:0;color:var(--dim);padding:4px 2px;cursor:pointer}
#mxcrumb button:hover{color:var(--fg)}#mxcrumb button.cur{color:var(--accent);cursor:default}
#mxbody{position:absolute;left:0;right:0;top:64px;bottom:0;overflow:hidden}
.ms{position:absolute;inset:0;overflow-y:auto;overflow-x:hidden;padding:12px clamp(24px,5vw,72px) 96px;opacity:0;visibility:hidden;transform:translate3d(28px,0,0);transition:opacity .2s ease,transform .2s ease,visibility 0s .2s}
.ms.on{opacity:1;visibility:visible;transform:none;transition:opacity .2s ease,transform .2s ease}
.ms.left{transform:translate3d(-28px,0,0)}
.ms::-webkit-scrollbar{width:8px}.ms::-webkit-scrollbar-thumb{background:#2c3833}
.mxh{margin:4px 0 4px;font:700 clamp(34px,4.4vw,52px)/1 var(--display);letter-spacing:.03em;text-transform:uppercase}
.mxsub{margin:0 0 22px;color:var(--dim);font:400 14px var(--mono);max-width:70ch}
.mxfoot{position:fixed;left:0;right:0;bottom:0;display:flex;gap:26px;align-items:center;justify-content:flex-end;padding:44px clamp(24px,5vw,72px) 18px;background:linear-gradient(0deg,rgba(5,8,10,.97) 45%,rgba(5,8,10,0));z-index:2;pointer-events:none}
.mxfoot>*{pointer-events:auto}
.mxlink{background:none;border:0;color:var(--dim);font:600 17px var(--display);letter-spacing:.12em;text-transform:uppercase;cursor:pointer;padding:8px 2px}
.mxlink:hover:not(:disabled){color:var(--fg)}.mxlink:disabled{opacity:.35;cursor:not-allowed}
.mxgo{background:none;border:1px solid var(--accent);color:var(--accent);font:700 19px var(--display);letter-spacing:.16em;text-transform:uppercase;padding:10px 30px;cursor:pointer;transition:background .15s,color .15s}
.mxgo:hover:not(:disabled){background:var(--accent);color:#14110a}.mxgo:disabled{opacity:.35;cursor:not-allowed}
/* title */
#ms-title{display:flex;flex-direction:column;justify-content:center;padding-bottom:40px}
#mxlogo{font:700 clamp(64px,9.4vw,150px)/.86 var(--display);letter-spacing:.015em;text-transform:uppercase;margin:0 0 6px;text-shadow:0 6px 40px rgba(0,0,0,.7)}
#mxlogo span{color:var(--accent)}
#mxtag{color:var(--dim);font:400 14px var(--mono);letter-spacing:.04em;margin:0 0 clamp(18px,4.5vh,44px)}
#mxmenu{display:flex;flex-direction:column;gap:1px;align-items:flex-start}
.mxi{position:relative;background:none;border:0;border-left:2px solid transparent;color:#b6c2bb;font:600 clamp(22px,2.9vh,30px)/1.25 var(--display);letter-spacing:.14em;text-transform:uppercase;padding:2px 0 2px 16px;cursor:pointer;text-align:left;transition:color .12s,transform .12s,border-color .12s}
.mxi:hover,.mxi:focus-visible{color:#fff;border-left-color:var(--accent);transform:translateX(8px);outline:0}
.mxi small{display:block;font:400 12px var(--mono);letter-spacing:.02em;text-transform:none;color:var(--accent);opacity:.9}
.mxi.sep{margin-top:clamp(8px,2vh,22px)}.mxi.dim{font-size:clamp(17px,2.2vh,22px);color:#7d8c85}
#mxver{position:absolute;right:clamp(24px,5vw,72px);bottom:18px;color:#5d6b64;font:400 12px var(--mono)}
/* map cards */
.mxgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
.mxmap{background:rgba(14,19,17,.72);border:1px solid var(--line);cursor:pointer;display:flex;flex-direction:column;text-align:left;color:inherit;padding:0;transition:transform .15s,border-color .15s,background .15s}
.mxmap:hover,.mxmap:focus-visible{transform:translateY(-3px);border-color:var(--fg);outline:0}
.mxmap.on{border-color:var(--accent);background:rgba(34,30,14,.8)}
.mxmap .mxth{position:relative;width:100%;aspect-ratio:32/22;border-bottom:1px solid var(--line);overflow:hidden;background:#101815}.mxmap .mxph{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;text-align:center;font:700 20px var(--display);letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.78)}.mxmap .mxph small{font:500 12px var(--mono);letter-spacing:.04em;text-transform:none;opacity:.7}.mxmap .mxth canvas{position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity .5s}.mxmap .mxth canvas.rd{opacity:1}
.mxmap .t{padding:10px 14px 2px;font:700 23px var(--display);letter-spacing:.05em;text-transform:uppercase}
.mxmap .f{padding:0 14px;color:var(--accent);font:500 12px var(--mono)}
.mxmap .d{padding:4px 14px 14px;color:var(--dim);font:400 12px/1.5 var(--mono)}
/* nation cards */
.mxnat{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:36px;align-items:start}
#mxnatin{width:260px;background:rgba(14,19,17,.7);border:1px solid var(--line);color:var(--fg);padding:8px 12px;font:15px var(--mono);margin:0 0 14px}
#menu.m3 #pickP{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px;max-height:none;overflow:visible;padding:0}
#menu.m3 #pickP .fac{background:rgba(14,19,17,.72);border:1px solid var(--line);padding:6px 10px;align-items:center;gap:10px;color:var(--fg);font-family:var(--display);transition:border-color .12s,transform .12s;min-height:52px}
#menu.m3 #pickP .fac .ins{width:42px;height:26px;background:transparent!important;border-radius:2px;box-shadow:0 1px 3px rgba(0,0,0,.55),0 0 0 1px rgba(255,255,255,.18);overflow:hidden;padding:0;flex:none;display:flex;align-items:center;justify-content:center}
#menu.m3 #pickP .fac .ins canvas{width:42px!important;height:26px!important;display:block}
#menu.m3 #pickP .fac:hover{border-color:var(--fg);transform:translateY(-2px)}
#menu.m3 #pickP .fac.on{grid-column:auto!important;border-color:var(--accent);background:rgba(34,30,14,.8)}
#menu.m3 #pickP .fac .nm{font:700 19px var(--display);letter-spacing:.05em;text-transform:uppercase}
#menu.m3 #pickP .fac .dc,#menu.m3 #pickP .fac .sp,#menu.m3 #pickP .fac .sw,#menu.m3 #pickP .fac .full{display:none!important}
#mxdet{position:sticky;top:0;background:rgba(14,19,17,.8);border:1px solid var(--line);padding:18px 20px;min-height:260px}
#mxdet .mxdet-hd{display:flex;align-items:center;gap:14px;margin-bottom:8px}
#mxdet .mxdet-hd canvas{width:75px!important;height:45px!important;flex:none;border-radius:2px;box-shadow:0 2px 8px rgba(0,0,0,.6),0 0 0 1px rgba(255,255,255,.2)}
#mxdet h3{margin:0 0 2px;font:700 32px var(--display);letter-spacing:.05em;text-transform:uppercase}
#mxdet .a{color:var(--accent);font:500 12px var(--mono);margin-bottom:12px}
#mxdet p{margin:0 0 10px;color:#b9c5be;font:400 12.5px/1.55 var(--mono)}#mxdet .s{color:var(--info)}#mxdet .w{color:var(--warn)}
/* players */
.mxpl{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,520px);gap:44px;align-items:start}
.mxrow{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:0 0 16px}
.mxlab{font:600 13px var(--display);letter-spacing:.18em;text-transform:uppercase;color:var(--dim);min-width:130px}
#menu.m3 .seg button{background:rgba(14,19,17,.7);border:1px solid var(--line);color:#b6c2bb;font:600 16px var(--display);letter-spacing:.08em;padding:6px 16px;transition:border-color .12s,color .12s}
#menu.m3 .seg button:hover:not(:disabled){border-color:var(--fg);color:#fff}
#menu.m3 .seg button.on{border-color:var(--accent);color:var(--accent);background:rgba(34,30,14,.8)}
#menu.m3 select{background:rgba(14,19,17,.85);color:var(--fg);border:1px solid var(--line);padding:6px 8px;font:14px var(--mono)}
#menu.m3 #teamList{display:flex;flex-direction:column;gap:6px}
#menu.m3 #teamList .trow{display:flex;gap:10px;align-items:center;background:rgba(14,19,17,.72);border:1px solid var(--line);padding:10px 14px;font:600 20px var(--display);letter-spacing:.06em;text-transform:uppercase}
#menu.m3 #teamList .trow>span{flex:1 1 auto;min-width:0}#menu.m3 #teamList .trow select{width:auto;flex:none}
#menu.m3 .presets{margin-top:6px}#menu.m3 .chip{background:none;border:1px solid var(--line);color:var(--dim);font:600 14px var(--display);letter-spacing:.08em;text-transform:uppercase;padding:4px 12px}
#menu.m3 .chip:hover{border-color:var(--fg);color:var(--fg)}
#menu.m3 .mapsel{max-width:none;background:rgba(14,19,17,.72);grid-template-columns:1fr}
#menu.m3 .mapsel .dc{color:var(--dim);font:400 12px/1.5 var(--mono)}
.mxplus{background:none;border:1px dashed var(--line);color:var(--dim);font:600 17px var(--display);letter-spacing:.12em;text-transform:uppercase;padding:8px 16px;cursor:pointer}
.mxplus:hover:not(:disabled){border-color:var(--accent);color:var(--accent)}.mxplus:disabled{opacity:.35;cursor:not-allowed}
/* battle options */
.mxopt{margin:0 0 30px;max-width:860px}
.mxopt h3{margin:0 0 2px;font:700 24px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--fg)}
.mxopt p{margin:0 0 10px;color:var(--dim);font:400 12.5px/1.5 var(--mono)}
#menu.m3 #gdocSel{margin:0;gap:8px}#menu.m3 #gdocSel>span{display:none}
#menu.m3 #gdocSel button{min-height:0!important;padding:6px 16px!important;border-radius:0!important;border:1px solid var(--line)!important;background:rgba(14,19,17,.7)!important;color:#b6c2bb!important;font:600 16px var(--display)!important;letter-spacing:.08em;cursor:pointer}
#menu.m3 #gdocSel button:hover{border-color:var(--fg)!important;color:#fff!important}
#menu.m3 #gdocSel button[style*="rgb(74, 90, 56)"]{border-color:var(--accent)!important;color:var(--accent)!important;background:rgba(34,30,14,.8)!important}
/* online / extras / credits */
#menu.m3 #ms-online .mode{background:none;border:0;padding:0;max-width:760px}#menu.m3 #ms-online .mode h2,#menu.m3 #ms-online #edBtn{display:none}
#menu.m3 #ms-online .big{background:none;border:1px solid var(--accent);color:var(--accent);font:700 22px var(--display);letter-spacing:.16em;padding:10px 30px;align-self:flex-start}
#menu.m3 #ms-online .big:hover:not(:disabled){background:var(--accent);color:#14110a}
#menu.m3 #ms-online .big.ghost{border-color:var(--line);color:var(--dim);font-size:16px;padding:7px 16px}
#menu.m3 #ms-online .big.ghost:hover:not(:disabled){background:none;border-color:var(--fg);color:var(--fg)}
#menu.m3 #ms-online input{background:rgba(14,19,17,.85);color:var(--fg);border:1px solid var(--line);padding:8px 10px;font:14px var(--mono)}
#menu.m3 #ms-online .label{margin-top:22px}
.mxlist .mxi.on{color:#fff;border-left-color:var(--accent)}.mxolgo{margin:14px 0 8px;min-height:44px}.mxolnote{color:var(--dim);font:400 13px var(--mono)}
#ms-online #mxolg{margin-bottom:6px}
.mxlist{display:flex;flex-direction:column;align-items:flex-start;gap:0}
.mxcred{max-width:860px}.mxcred p{margin:0 0 12px;color:#8a9a92;font:400 12px/1.6 var(--mono);max-width:none}
@media (max-width:1100px){.mxnat,.mxpl{grid-template-columns:1fr}#mxdet{position:static}}
/* ---- Generals-style layout (Abdullah 2026-11-14): one right column of metal plates on every menu screen, Back bottom-left, the battle (or the picture) fills the rest ---- */
#menu.m3,body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen){--mxw:clamp(460px,35vw,620px);--st1:#4a5445;--st2:#2e352c;--st3:#1b201a;--hi:#7d8a6c;--gold:#e8c85c}
#mxbody{left:auto;right:0;top:0;bottom:0;width:var(--mxw);background:linear-gradient(180deg,rgba(27,32,26,.9),rgba(20,24,19,.93));border-left:2px solid #11140f;box-shadow:-1px 0 0 rgba(125,138,108,.35),-26px 0 70px rgba(0,0,0,.55)}
#mxtop{position:absolute;inset:0;height:auto;padding:0;display:block;pointer-events:none}
#mxtop .mxback{position:absolute;left:clamp(24px,3vw,52px);bottom:clamp(22px,4vh,46px);pointer-events:auto;font:700 19px var(--display);letter-spacing:.14em;color:#e6e8dc;padding:10px 26px;background:linear-gradient(180deg,var(--st1),var(--st2) 55%,var(--st3));border:1px solid #11140f;border-top-color:var(--hi);box-shadow:0 2px 0 #0b0d0a,0 6px 18px rgba(0,0,0,.5)}
#mxtop .mxback:hover{color:var(--gold);border-color:var(--gold)}
#mxcrumb{position:absolute;right:0;top:0;width:var(--mxw);box-sizing:border-box;padding:16px 28px 0;pointer-events:auto;flex-wrap:wrap;font-size:14px;letter-spacing:.12em;z-index:3}
#mxcrumb b{color:var(--hi)}#mxcrumb button.cur{color:var(--gold)}
.ms{padding:30px 28px 0;box-sizing:border-box}
.ms:has(.mxfoot){padding-bottom:0}
#mx.stp .ms{padding-top:52px}
.mxh{font:700 clamp(30px,4.2vh,42px)/1.05 var(--display);letter-spacing:.06em;color:var(--gold);padding:0 0 10px;margin:0 0 10px;border-bottom:1px solid rgba(125,138,108,.4);text-shadow:0 2px 0 #0b0d0a}
.mxsub{font:400 13px/1.5 var(--mono);margin:0 0 18px;color:#a3b0a2}
.mxfoot{position:sticky;left:auto;right:auto;bottom:0;margin:22px -28px 0;padding:34px 28px 24px;justify-content:flex-end;gap:12px;flex-wrap:wrap;background:linear-gradient(0deg,rgba(20,24,19,.98) 62%,rgba(20,24,19,0))}
.mxi,.mxgo,.mxlink,.mxplus{display:block;box-sizing:border-box;border:1px solid #11140f;border-top-color:var(--hi);background:linear-gradient(180deg,var(--st1),var(--st2) 55%,var(--st3));color:#e6e8dc;box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 2px 0 #0b0d0a,0 5px 14px rgba(0,0,0,.35);text-shadow:0 1px 0 #0b0d0a;border-radius:0;transform:none;transition:filter .12s,color .12s,border-color .12s}
.mxi{width:100%;margin:0 0 8px;padding:11px 18px 11px 18px;font:700 clamp(19px,2.6vh,25px)/1.2 var(--display);letter-spacing:.12em;text-align:left;border-left:3px solid var(--hi)}
.mxi:hover,.mxi:focus-visible,.mxlink:hover:not(:disabled),.mxplus:hover{filter:brightness(1.22);color:var(--gold);border-color:var(--gold);transform:none;outline:0}
.mxi.on{color:var(--gold);border-color:var(--gold);filter:brightness(1.1)}
.mxi small{margin-top:3px;font:400 12px/1.4 var(--mono);color:#b7c1ad;opacity:.9;text-shadow:none}
.mxi.dim,.mxi.sep.dim{font-size:clamp(16px,2.1vh,20px);padding:8px 18px;color:#c9d0bf;border-left-color:#5d6850}
.mxi.sep{margin-top:18px}
.mxgo{font:700 20px var(--display);letter-spacing:.16em;padding:11px 34px;border-left:3px solid var(--gold);color:var(--gold)}
.mxgo:hover:not(:disabled){background:linear-gradient(180deg,#8a7a36,#5e5424 55%,#3a3417);color:#fff}
.mxlink,.mxplus{font:600 16px var(--display);letter-spacing:.12em;padding:9px 18px;border-style:solid}
#mxmenu{align-items:stretch;gap:0}
#ms-title{justify-content:center;padding-bottom:30px}
#mxlogo{font:700 clamp(46px,5.6vw,92px)/.9 var(--display);margin:0 0 4px;text-shadow:0 4px 0 #0b0d0a,0 8px 30px rgba(0,0,0,.6)}
#mxlogo span{color:var(--gold)}
#mxtag{font:400 12px/1.5 var(--mono);margin:0 0 20px;color:#a3b0a2;padding-bottom:14px;border-bottom:1px solid rgba(125,138,108,.4)}
#mxver{right:28px;bottom:14px;color:#6f7d68}
.mxgrid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.mxmap{background:linear-gradient(180deg,var(--st2),var(--st3));border:1px solid #11140f;border-top-color:var(--hi);box-shadow:0 2px 0 #0b0d0a,0 5px 14px rgba(0,0,0,.35)}
.mxmap:hover,.mxmap:focus-visible{transform:none;border-color:var(--gold);filter:brightness(1.15)}
.mxmap.on{border-color:var(--gold);background:linear-gradient(180deg,#4a4420,#2b2812)}
.mxmap .t{font-size:19px;padding:8px 10px 0}.mxmap .f{padding:0 10px;font-size:11px}.mxmap .d{display:none}.mxmap .mxth{border-bottom:1px solid #11140f}
.mxnat{display:block}
#mxnatin{width:100%;box-sizing:border-box;background:rgba(10,13,9,.7);border:1px solid #11140f;border-top-color:#000;color:#e6e8dc}
#menu.m3 #pickP{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#menu.m3 #pickP .fac{background:linear-gradient(180deg,var(--st1),var(--st2) 55%,var(--st3));border:1px solid #11140f;border-top-color:var(--hi);box-shadow:0 2px 0 #0b0d0a;transform:none;min-height:50px}
#menu.m3 #pickP .fac:hover{border-color:var(--gold);filter:brightness(1.2);transform:none}
#menu.m3 #pickP .fac.on{background:linear-gradient(180deg,#8a7a36,#5e5424 55%,#3a3417);border-color:var(--gold)}
#mxdet{position:fixed;left:clamp(24px,3vw,52px);bottom:clamp(86px,13vh,130px);top:auto;width:min(430px,calc(100vw - var(--mxw) - 110px));min-height:0;max-height:48vh;overflow:auto;background:linear-gradient(180deg,rgba(27,32,26,.9),rgba(20,24,19,.92));border:1px solid #11140f;border-top:2px solid var(--hi);box-shadow:0 8px 30px rgba(0,0,0,.55);z-index:2}
#ms-c-nation:not(.on) #mxdet{display:none}
.mxpl{display:block}.mxpl>div{margin-bottom:12px}
#menu.m3 .seg button,#menu.m3 .chip,#menu.m3 #gdocSel button{border-radius:0;background:linear-gradient(180deg,var(--st1),var(--st2) 55%,var(--st3));border:1px solid #11140f;border-top-color:var(--hi);color:#d9dfce}
#menu.m3 .seg button.on,#menu.m3 #gdocSel button[style*="rgb(74, 90, 56)"]{border-color:var(--gold)!important;color:var(--gold)!important;background:linear-gradient(180deg,#4a4420,#2b2812)!important}
.mxopt{margin:0 0 14px;padding:0 0 12px;border-bottom:1px solid rgba(125,138,108,.25)}.mxopt h3{color:var(--gold);letter-spacing:.1em;text-transform:uppercase}
#ms-online .mode{max-width:none!important}.mxcred{max-width:none}
#menu.m3 #ms-online .big{background:linear-gradient(180deg,var(--st1),var(--st2) 55%,var(--st3));border:1px solid #11140f;border-top-color:var(--hi);color:var(--gold);border-radius:0}
/* the windows the menu opens (Settings, Load game, Missions, saves) wear the same column while the menu is up */
body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen):not([hidden]){left:auto!important;right:0!important;top:0!important;bottom:0!important;width:var(--mxw)!important;max-width:none!important;display:block!important;padding:30px 28px!important;box-sizing:border-box;background:linear-gradient(180deg,#1d221b,#141813)!important;border-left:2px solid #11140f;box-shadow:-26px 0 70px rgba(0,0,0,.55);overflow-y:auto}
body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv) .card,body:has(#menu:not([hidden])) #campScreen>div{max-width:none!important;width:auto!important;max-height:none!important;margin:0!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important}
body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen) :is(h1,h2):first-child{font:700 clamp(30px,4.2vh,42px)/1.05 var(--display)!important;letter-spacing:.06em;color:var(--gold)!important;border-bottom:1px solid rgba(125,138,108,.4);padding-bottom:10px;margin:0 0 12px!important;text-transform:uppercase}
body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen) button:is(.big,.ghost){border-radius:0!important;background:linear-gradient(180deg,var(--st1),var(--st2) 55%,var(--st3))!important;border:1px solid #11140f!important;border-top-color:var(--hi)!important;color:#e6e8dc!important;font-family:var(--display)!important;letter-spacing:.1em;text-transform:uppercase}
body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen) button:is(.big,.ghost):hover{border-color:var(--gold)!important;color:var(--gold)!important}
/* ---- war-room look (Abdullah 2026-11-14 21:08 "Need sexier menu"): steel-teal glass column over the world map, cut-corner plates with a glowing edge, gold for the chosen thing ---- */
#menu.m3,body:has(#menu:not([hidden])) :is(#settings,#svLd,#svOv,#campScreen){--st1:#2b3c46;--st2:#1a262d;--st3:#0d151a;--hi:#5fb8c9;--gold:#f2cb5c;--cut:polygon(0 0,calc(100% - 12px) 0,100% 12px,100% 100%,12px 100%,0 calc(100% - 12px))}
#mxbody{background:linear-gradient(180deg,rgba(10,18,23,.80),rgba(5,10,13,.88))!important;backdrop-filter:blur(10px) saturate(1.25);-webkit-backdrop-filter:blur(10px) saturate(1.25);border-left:1px solid rgba(95,184,201,.55)!important;box-shadow:-1px 0 0 rgba(95,184,201,.18),-8px 0 24px rgba(95,184,201,.10),-40px 0 90px rgba(0,0,0,.65)!important}
#mxbody::before{content:'';position:absolute;left:0;top:0;bottom:0;width:2px;background:linear-gradient(180deg,transparent,rgba(95,184,201,.9) 30%,rgba(242,203,92,.8) 70%,transparent);pointer-events:none;z-index:2}
.mxh{color:var(--gold)!important;letter-spacing:.09em!important;border-bottom:0!important;padding-bottom:12px!important;background:linear-gradient(90deg,var(--hi),rgba(95,184,201,.15) 60%,transparent) left bottom/100% 1px no-repeat;text-shadow:0 0 18px rgba(242,203,92,.25),0 2px 0 #05080a!important}
.mxsub,#mxtag{color:#9fb7c1!important}
.mxi,.mxlink,.mxplus,#menu.m3 #pickP .fac,.mxmap,#mxtop .mxback,#menu.m3 .seg button,#menu.m3 .chip{border:0!important;border-radius:0!important;clip-path:var(--cut);background:linear-gradient(180deg,rgba(43,60,70,.94),rgba(22,32,38,.94) 55%,rgba(12,19,23,.96))!important;box-shadow:inset 0 0 0 1px rgba(95,184,201,.32),inset 3px 0 0 var(--hi),inset 0 1px 0 rgba(255,255,255,.12)!important;color:#e4edf0!important;text-shadow:0 1px 0 #05080a;transition:box-shadow .15s,background .15s,color .15s,transform .15s}
.mxi:hover,.mxi:focus-visible,.mxlink:hover:not(:disabled),.mxplus:hover,#menu.m3 #pickP .fac:hover,.mxmap:hover,#mxtop .mxback:hover,#menu.m3 .seg button:hover{filter:none!important;color:var(--gold)!important;transform:translateX(3px)!important;background:linear-gradient(180deg,rgba(58,80,92,.96),rgba(28,40,47,.96) 55%,rgba(14,22,27,.98))!important;box-shadow:inset 0 0 0 1px rgba(242,203,92,.7),inset 4px 0 0 var(--gold),0 0 18px rgba(95,184,201,.25)!important}
.mxi.on,#menu.m3 #pickP .fac.on,.mxmap.on,#menu.m3 .seg button.on{color:var(--gold)!important;background:linear-gradient(180deg,rgba(92,76,26,.95),rgba(48,40,14,.95) 55%,rgba(24,20,8,.97))!important;box-shadow:inset 0 0 0 1px var(--gold),inset 4px 0 0 var(--gold),inset 0 0 22px rgba(242,203,92,.25)!important}
#menu.m3 #pickP .fac .nm{letter-spacing:.06em}
.mxi small{color:#8fc3cf!important}
.mxgo{clip-path:var(--cut);border:0!important;color:#1a1406!important;background:linear-gradient(180deg,#ffe28a,#f2cb5c 45%,#b98a26)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 0 rgba(0,0,0,.25)!important;text-shadow:0 1px 0 rgba(255,255,255,.4)!important;animation:mxGlow 2.4s ease-in-out infinite}
.mxgo:hover:not(:disabled){background:linear-gradient(180deg,#fff0b8,#ffd56a 45%,#d29e2c)!important;color:#000!important}
.mxgo:disabled{animation:none;filter:grayscale(.8) brightness(.6)}
@keyframes mxGlow{0%,100%{filter:drop-shadow(0 0 4px rgba(242,203,92,.35))}50%{filter:drop-shadow(0 0 14px rgba(242,203,92,.75))}}
#mxnatin,#menu.m3 input[type=text],#menu.m3 select{background:rgba(4,9,12,.8)!important;border:1px solid rgba(95,184,201,.45)!important;border-radius:0!important;color:#e4edf0!important;padding:8px 10px!important;font:500 14px var(--display)!important;letter-spacing:.04em}
#mxnatin:focus,#menu.m3 select:focus{outline:0;border-color:var(--gold)!important;box-shadow:0 0 10px rgba(242,203,92,.35)}
.mxfoot{background:linear-gradient(0deg,rgba(5,10,13,.98) 62%,rgba(5,10,13,0))!important}
#mxlogo{text-shadow:0 4px 0 #05080a,0 0 40px rgba(95,184,201,.35)!important}
#mxlogo span{color:var(--gold)!important;text-shadow:0 4px 0 #05080a,0 0 30px rgba(242,203,92,.45)!important}
#mxcrumb b{color:var(--hi)!important}
/* layout fixes (Abdullah 2026-11-14 21:11 "Disgusting layout"): player rows = name on top, controls below; computer buttons on one line; Settings never wider than the column */
#menu.m3 #teamList .trow{flex-wrap:wrap!important;gap:8px!important;padding:10px 12px!important;font-size:17px!important;clip-path:var(--cut);border:0!important;background:linear-gradient(180deg,rgba(30,44,52,.9),rgba(12,19,23,.92))!important;box-shadow:inset 0 0 0 1px rgba(95,184,201,.3),inset 3px 0 0 var(--hi)}
#menu.m3 #teamList .trow>span{flex:1 0 100%!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#eef4f6}
#menu.m3 #teamList .trow>:not(span){flex:1 1 0;min-width:0}
#menu.m3 #teamList .trow select{width:100%!important}
#menu.m3 #teamList .presets{display:flex;gap:8px;flex-wrap:wrap}
.mxrow .mxlab{min-width:120px;flex:0 0 auto}
.mxrow .mxplus{display:inline-block!important;width:auto!important;margin:0!important;font-size:14px!important;padding:8px 14px!important}
body:has(#menu:not([hidden])) #settings:not([hidden]){overflow-x:hidden!important;overflow-y:auto!important}
body:has(#menu:not([hidden])) #settings *{max-width:100%;min-width:0!important;box-sizing:border-box}body:has(#menu:not([hidden])) #settings .card{width:100%!important}
body:has(#menu:not([hidden])) #settings input,body:has(#menu:not([hidden])) #settings select{min-width:0!important;flex:1 1 120px}
#mxcrumb{background:linear-gradient(180deg,rgba(6,11,14,.98) 62%,rgba(6,11,14,0));padding-bottom:14px!important}
#menu.m3 #teamList .trow>:not(span):not(select){flex:0 0 auto}
/* Test range, clean and straightforward (Abdullah 2026-11-14 21:23): numbered steps 1 Map · 2 Target · 3 Your nation, compact one-line nation plates, no search box */
#ms-t-range{counter-reset:trs}
#ms-t-range .mxlab{counter-increment:trs;display:flex;align-items:center;gap:8px;margin:0 0 8px;font:700 13px var(--display)!important;letter-spacing:.16em;color:#cfe3ea!important}
#ms-t-range .mxlab::before{content:counter(trs);display:inline-grid;place-items:center;width:22px;height:22px;clip-path:var(--cut);background:var(--gold);color:#120e04;font:800 13px var(--display);letter-spacing:0}
#ms-t-range .mxrow{display:block!important;margin:0!important}
#ms-t-range .mxrow select{width:100%!important}
#ms-t-range #mxtrin{display:none!important}
#ms-t-range #pickP{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:6px!important}
#ms-t-range #pickP .fac{min-height:0!important;height:42px;padding:0 10px!important;gap:8px!important;font-size:14px!important;align-items:center}
#ms-t-range #pickP .fac .nm{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px!important;letter-spacing:.05em}
#ms-t-range #pickP .fac .ins{width:35px!important;height:21px!important;transform:none!important}
#ms-t-range #pickP .fac .ins canvas{width:35px!important;height:21px!important;transform:none!important}
`;document.head.appendChild(s);}
/* One game (Abdullah 2026-11-13 20:18): every setup screen is a Battle. Rebuild the map list when the menu opens on it (the Battle map list). */
function mxModeName(){return 'Battle';}
function mxMapSync(){const ms=document.getElementById('mapSel'),L=typeof mapListKeys==='function'?mapListKeys():null;if(ms&&L&&(ms.options[0]||{}).value!==L[0])try{if(typeof mapCards==='function')mapCards();if(typeof mxMapCards==='function')mxMapCards();if(typeof renderTeams==='function')renderTeams();}catch(e){}}
function mxBuild(){
  const m=document.getElementById('menu');if(!m||document.getElementById('mx'))return;mxCss();m.classList.add('m3');
  const card=m.querySelector('.card'),g=id=>document.getElementById(id);
  const mx=mxEl('div');mx.id='mx';const bg=mxEl('div');bg.id='mxbg';
  const fade=mxEl('div');fade.id='mxfade';
  const top=mxEl('div');top.id='mxtop';top.hidden=true;const bk=mxEl('button','mxback','‹ Back');bk.type='button';bk.title='One step back (Esc)';bk.onclick=menuBack;const cr=mxEl('div');cr.id='mxcrumb';top.append(bk,cr);
  const body=mxEl('div');body.id='mxbody';mx.append(bg,fade,top,body);m.appendChild(mx);
  const scr=(id,html)=>{const s=mxEl('section','ms');s.id='ms-'+id;if(html)s.innerHTML=html;body.appendChild(s);MX.screens[id]=s;return s;};
  const foot=(s,...k)=>{const f=mxEl('div','mxfoot');f.append(...k);s.appendChild(f);return f;};
  const go=(t,fn,cls)=>{const b=mxEl('button',cls||'mxgo',t);b.type='button';b.onclick=fn;return b;};
  /* --- title --- */
  const T=scr('title');T.innerHTML='<h1 id="mxlogo">World War <span>3</span></h1><p id="mxtag">Real-time modern warfare: build your base, hold your supply lines, win the battle.</p>';
  const menu=mxEl('div');menu.id='mxmenu';T.appendChild(menu);
  const item=(t,fn,cls,tip)=>{const b=mxEl('button','mxi'+(cls?' '+cls:''),t);b.type='button';b.onclick=()=>{mxTick(660);fn();};b.onmouseenter=()=>mxTick(520);if(tip)b.title=tip;menu.appendChild(b);return b;};
  MX.cont=item('',()=>mxClick('svContinue'),'','Pick up where you left off: your latest Battle');MX.cont.hidden=true;
  item('Play',()=>menuGo('single'),'','Battle against the computer, missions and the tutorial');
  item('Multiplayer',()=>menuGo('online'),'','Play online with friends: start or join a Battle');
  item('Test range',()=>mxTrOpen(false),'','Pick your nation and a target nation, then try any unit with unlimited money');
  item('Settings',()=>mxClick('openSettings'),'sep dim','Graphics, sound and mouse');
  item('Extras',()=>menuGo('extras'),'dim','Replays, encyclopedia, medals, map editor and more');
  item('Credits',()=>menuGo('credits'),'dim');
  const ver=mxEl('div');ver.id='mxver';ver.textContent='WORLD WAR 3';T.appendChild(ver);
  /* --- battle 1: map --- */
  const M=scr('c-map','<h2 class="mxh">Choose a Battle map</h2><p class="mxsub">A Command Center, a dozer and supply trucks - build your base and keep your supply lines open. Battle maps first, then every other battlefield; every map has at least two attack routes.</p>');
  MX.grid=mxEl('div','mxgrid');M.appendChild(MX.grid);
  foot(M,go('Random map',()=>{const b=g('pickMap')&&g('pickMap').querySelector('.rndmap');if(b)b.click();mxMapMark();menuGo('c-nation');},'mxlink'),go('Next: Nation →',()=>menuGo('c-nation')));
  /* --- battle 2: nation --- */
  const N=scr('c-nation','<h2 class="mxh">Choose your nation</h2><p class="mxsub">Hover a nation to see its morale style and strike. Click to choose.</p>');
  const nw=mxEl('div','mxnat'),nl=mxEl('div');const inp=mxEl('input');inp.id='mxnatin';inp.placeholder='Find a nation…';inp.autocomplete='off';inp.spellcheck=false;inp.oninput=mxNatFilter;
  nl.append(inp,g('pickP'));const det=mxEl('div');det.id='mxdet';nw.append(nl,det);N.appendChild(nw);
  const pp=g('pickP');pp.addEventListener('mouseover',e=>{const f=e.target.closest&&e.target.closest('.fac');if(f)mxNatShow(f);});pp.addEventListener('mouseleave',()=>mxNatShow());
  pp.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.fac')){mxTick(700);setTimeout(()=>{if(MX.cur==='c-nation')menuGo('c-players');},160);}},false);
  foot(N,go('Next: Players →',()=>menuGo('c-players')));
  /* --- battle 3: players --- */
  const P=scr('c-players','<h2 class="mxh">Players</h2><p class="mxsub">You against the computer. Change teams to play co-op or free-for-all; click a numbered spot on the map to choose where a side starts.</p>');
  const pw=mxEl('div','mxpl'),pl=mxEl('div'),pr=mxEl('div');
  const r1=mxEl('div','mxrow');r1.append(mxEl('div','mxlab','Main opponent'),g('aiFac'));
  const r2=mxEl('div','mxrow');MX.cnt=mxEl('div','mxlab','Computers');const add=mxEl('button','mxplus','＋ Add computer'),rem=mxEl('button','mxplus','－ Remove');add.type=rem.type='button';
  const aiStep=d=>{const bs=[...g('aiN').querySelectorAll('button')],i=bs.findIndex(b=>b.classList.contains('on')),n=bs[i+d];if(n&&!n.disabled){n.click();mxTick(760);}mxPlayersSync();};add.onclick=()=>aiStep(1);rem.onclick=()=>aiStep(-1);MX.add=add;MX.rem=rem;r2.append(MX.cnt,add,rem);
  const r3=mxEl('div','mxrow');r3.append(mxEl('div','mxlab','Difficulty'),g('diff'));
  pl.append(r1,r2,r3,g('teamList'));const th=mxEl('p','mxsub','Players on the same team are allies: they share vision, never fight each other and win together.');th.style.marginTop='14px';pl.appendChild(th);
  pr.append(g('pickMap'));pw.append(pl,pr);P.appendChild(pw);
  MX.startP=go('Start battle',()=>mxClick('start'));foot(P,go('Battle options →',()=>menuGo('c-opts'),'mxlink'),MX.startP);
  /* --- battle 4: options --- */
  const O=scr('c-opts','<h2 class="mxh">Battle options</h2><p class="mxsub">Optional. The defaults are a good fight; start any time from the Players screen.</p>');
  const opt=(h,p,el)=>{const d=mxEl('div','mxopt');d.append(mxEl('h3','',h),mxEl('p','',p),el);O.appendChild(d);};
  opt('Conditions','Time of day and weather. Low sun, dusk and night change what you can see and how far.',g('wx'));
  opt('Season','Mud slows wheels, snow slows infantry. Roads matter more.',g('ssnRow'));
  MX.startO=go('Start battle',()=>mxClick('start'));foot(O,MX.startO);
  /* --- test range: one small window (Abdullah 2026-11-13 19:59 "Why can't I choose nations in test range") --- */
  {const R=scr('t-range','<h2 class="mxh">Test range</h2><p class="mxsub">Pick a map, a target and your nation. Same rules as Battle, with unlimited money and a passive target.</p>');
   const w=mxEl('div','mxpl'),l=mxEl('div'),r=mxEl('div');MX.trNat=mxEl('div');MX.trNat.id='mxtrnat';MX.trTgt=mxEl('div','mxrow');MX.trMap=mxEl('div','mxrow');
   const in2=mxEl('input');in2.id='mxtrin';in2.placeholder='Find a nation…';in2.autocomplete='off';in2.spellcheck=false;in2.oninput=()=>mxNatFilter(in2.value);
   l.append(mxEl('div','mxlab','Your nation'),in2,MX.trNat);
   const ms=mxEl('select');ms.id='mxtrmap';ms.onchange=()=>{setup.map=ms.value;};MX.trMapSel=ms;
   MX.trTgt.append(mxEl('div','mxlab','Target nation'),g('aiFac'));MX.trMap.append(mxEl('div','mxlab','Map'),ms);
   r.append(MX.trMap,MX.trTgt);r.style.cssText='display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 0 14px';w.append(r,l);R.appendChild(w);   /* map + target first, so the map pick is in sight (Abdullah 2026-11-14 21:09 "Map selection is not working") */
   MX.trGo=go('Start',()=>mxTrStart());foot(R,MX.trGo);}
  /* --- Play (one game, Abdullah 2026-11-13 20:18; was "Single player", 2026-11-07 21:41 "There's a single player window or section and then multiplayer and test range") --- */
  const SP=scr('single','<h2 class="mxh">Play</h2><p class="mxsub">Battle against the computer, the story missions, or learn the game.</p>');const sl=mxEl('div','mxlist');SP.appendChild(sl);
  const sitem=(t,d,fn,cls)=>{const b=mxEl('button','mxi'+(cls?' '+cls:''));b.type='button';b.append(t,mxEl('small','',d));b.onclick=()=>{mxTick(660);fn();};b.onmouseenter=()=>mxTick(520);sl.appendChild(b);return b;};
  sitem('Battle','Command Center, supply trucks and supply lines, tech up, destroy every enemy building',()=>{mxMapSync();menuGo('c-map');});
  sitem('Missions','The story missions',()=>mxClick('campaign'),'dim sep');
  sitem('Tutorial','First time? A guided 10-minute Battle, supply lines included',()=>mxClick('tutorial'),'dim');
  sitem('Load game','Load a saved battle',()=>mxClick('svLoadBtn'),'dim');
  /* --- play online --- */
  const OL=scr('online','<h2 class="mxh">Multiplayer</h2><p class="mxsub">Play a Battle online: start one or join a friend - open games, invite codes and links are below.</p>');
  MX.olGo=mxEl('div','mxolgo');OL.appendChild(MX.olGo);
  const mp=[...card.querySelectorAll('.mode')].find(x=>x.querySelector('#playOnline'));if(mp)OL.appendChild(mp);
  {const lb=OL.querySelector('.label');if(lb)lb.textContent='Open games';const jc=OL.querySelector('#jcode');if(jc)jc.placeholder='Game code or invite link';}
  /* --- extras --- */
  const E=scr('extras','<h2 class="mxh">Extras</h2><p class="mxsub">Practice, review and reference.</p>');const el=mxEl('div','mxlist');E.appendChild(el);
  const ex=(t,fn,tip)=>{const b=mxEl('button','mxi',t);b.type='button';b.onclick=()=>{mxTick(660);fn();};b.onmouseenter=()=>mxTick(520);if(tip)b.title=tip;el.appendChild(b);};
  const byText=t=>()=>{const b=[...card.querySelectorAll('button')].find(x=>(x.textContent||'').trim().toLowerCase().replace(/\u2019/g,"'")===t);if(b){try{initAudio();}catch(_){}b.click();}};
  ex('Watch a replay',()=>mxClick('rpOpen'),'Open a replay file');ex('Map editor',()=>mxClick('edBtn'),'Draw your own battlefield');
  ex('My battles',()=>mxClick('openMyb'));ex('Encyclopedia',()=>mxClick('openEnc'));ex('Medals',byText('medals'));ex('Profile',byText('profile'));ex('What’s new',byText('what’s new')||byText("what's new"));/* Report a problem lives in Settings only (UI audit 2026-11-14: it was in Extras too) */
  /* --- credits --- */
  const C=scr('credits','<h2 class="mxh">Credits</h2><p class="mxsub">Free art, sound and music only, every author credited.</p>');const cw=mxEl('div','mxcred');for(const p of card.querySelectorAll('p.credits'))cw.appendChild(p);C.appendChild(cw);
  /* --- wiring --- */
  document.addEventListener('keydown',mxKey,true);
  new MutationObserver(()=>{if(!m.hidden)mxShown();}).observe(m,{attributes:true,attributeFilter:['hidden']});
  setInterval(mxPoll,500);
  MX.screens.title.classList.add('on');mxShown(true);}
/* Multiplayer: one game, Battle - the shared battle lobby. */
function mxOnline(){mxMapSync();
  const po=document.getElementById('playOnline'),h=document.getElementById('host');
  const cb=MX.olGo;if(cb){cb.innerHTML='';cb.append(mxEl('span','mxolnote','Start a Battle below, or join one that is open.'));}
  if(po)po.hidden=!!(typeof NET!=='undefined'&&(NET.code||NET.game));if(h)h.hidden=!!(typeof NET!=='undefined'&&(NET.code||NET.game));
  if(MX.cur!=='online')menuGo('online');}
function mxMapCards(){
  const g=MX.grid,sel=document.getElementById('mapSel');if(!g||!sel)return;g.innerHTML='';
  for(const o of sel.options){const k=o.value,D=(typeof MAPS!=='undefined'&&MAPS[k])||null;const b=mxEl('button','mxmap'+(k===sel.value?' on':''));b.type='button';b.dataset.k=k;
    let cv=MX.thumbs[k];if(!cv){cv=document.createElement('canvas');cv.width=384;cv.height=264;MX.thumbs[k]=cv;}if(!cv.classList.contains('rd')&&!MX.thumbQ.includes(k))MX.thumbQ.push(k);
    const hm=D&&(D.home||[]).map(f=>FKEYS.includes(f)&&FACTIONS[f].name).filter(Boolean);
    const facts=D?(D.bm&&typeof mapFacts==='function'?mapFacts(k):(D.min===D.max?D.max+' players':D.min+'–'+D.max+' players')+(D.theme==='snow'?' · snow & ice':D.theme?' · '+D.theme:'')+(D.tag?' · '+D.tag:'')):o.textContent;
    const th=mxEl('div','mxth'),ph=mxEl('div','mxph'),TC={snow:'#2a3a46',desert:'#4a3d26',green:'#27402b'};th.style.background=TC[D&&D.theme]||'#2d3a2f';ph.append(D?D.name:o.textContent,mxEl('small','',D?(D.min===D.max?D.max:D.min+'–'+D.max)+' players':''));th.append(ph,cv);b.append(th,mxEl('div','t',D?D.name:o.textContent),mxEl('div','f',facts),mxEl('div','d',(D&&D.desc||'')+(hm&&hm.length?' Home turf: '+hm.join(' & ')+'.':'')));
    b.onclick=()=>{mxTick(700);sel.value=k;sel.onchange();mxMapMark();setTimeout(()=>{if(MX.cur==='c-map')menuGo('c-nation');},140);};g.appendChild(b);}
  {const vis=new Set([...sel.options].map(o=>o.value));MX.thumbQ=MX.thumbQ.filter(k=>vis.has(k)).concat(MX.thumbQ.filter(k=>!vis.has(k)));}   /* the maps on screen get their pictures first */
  mxThumbRun();}
/* Test range window. The nation cards (#pickP) and the opponent list (#aiFac) are the Conquest/Battle ones, moved in while this window is open and back when Conquest's own screens open. */
function mxTrHome(id){const pp=document.getElementById('pickP'),af=document.getElementById('aiFac');if(!pp||!af)return;
  if(!MX.trPp){MX.trPp=1;pp.addEventListener('click',()=>{if(MX.cur==='t-range'&&MX.trMapSel)setTimeout(()=>{setup.map=MX.trMapSel.value;},0);});}
  if(id==='t-range'){MX.trNat.appendChild(pp);MX.trTgt.appendChild(af);mxTrFill();}
  else if(id==='c-nation'||id==='c-players'){const nl=document.querySelector('#ms-c-nation .mxnat>div');if(nl&&pp.parentNode!==nl)nl.appendChild(pp);const r1=document.querySelector('#ms-c-players .mxrow');if(r1&&af.parentNode!==r1)r1.appendChild(af);}}
function mxTrFill(){const ms=MX.trMapSel;if(!ms)return;if(!ms.options.length){const ks=(typeof BM_KEYS!=='undefined'?BM_KEYS:[]).filter(k=>MAPS[k]&&MAPS[k].min<=2&&MAPS[k].max>=2);for(const k of ks){const o=document.createElement('option');o.value=k;o.textContent=MAPS[k].name;ms.append(o);}}
  const c=typeof trLoad==='function'?trLoad():{p:setup.p,a:setup.a,map:setup.map};setup.p=c.p;setup.a=c.a;if(MAPS[c.map])setup.map=c.map;
  document.getElementById('aiFac').value=setup.a;if(ms.querySelector('option[value="'+setup.map+'"]'))ms.value=setup.map;else{setup.map=ms.value;}
  if(typeof facCards==='function')facCards();
  const x=document.getElementById('mxtrin');if(x){x.value='';mxNatFilter('');}
}
function mxTrOpen(inGame){MX.trIn=!!inGame;const m=document.getElementById('menu');if(!m)return;
  if(inGame){m.hidden=false;try{menuHome();}catch(_){}}
  menuGo('t-range');}
function mxTrClose(){MX.trIn=0;const m=document.getElementById('menu');if(m)m.hidden=true;menuHome();}
function mxTrStart(){const p=setup.p,a=document.getElementById('aiFac').value||setup.a,map=MX.trMapSel.value||setup.map;MX.trIn=0;try{initAudio();}catch(_){}
  document.getElementById('menu').hidden=true;startSandbox({p,a,map});}
function mxMapMark(){if(!MX.grid)return;const sel=document.getElementById('mapSel');for(const b of MX.grid.children)b.classList.toggle('on',sel&&b.dataset.k===sel.value);}
function mxThumbRun(){if(MX.thumbRun)return;MX.thumbRun=1;const step=()=>{const k=MX.thumbQ.shift();if(!k){MX.thumbRun=0;return;}
  if(typeof G!=='undefined'&&G&&!G.over){MX.thumbQ.unshift(k);setTimeout(step,800);return;}
  try{if(typeof MAPS!=='undefined'&&MAPS[k]){mapPreview(k,MX.thumbs[k]);MX.thumbs[k].classList.add('rd');}}catch(e){}setTimeout(step,30);};setTimeout(step,60);}
function mxNatFilter(v){const q=(typeof v==='string'?v:document.getElementById('mxnatin').value).trim().toLowerCase();MX.natQ=q;for(const f of document.querySelectorAll('#pickP .fac'))f.style.display=!q||(f.querySelector('.nm').textContent||'').toLowerCase().includes(q)?'':'none';}
function mxNatShow(f){f=f||document.querySelector('#pickP .fac.on');const d=document.getElementById('mxdet');if(!d||!f)return;const k=f.dataset.k||'',t=c=>(f.querySelector(c)||{}).textContent||'';
  if(d.dataset.k===k&&d.firstChild)return;d.dataset.k=k;
  d.innerHTML='';const hd=mxEl('div','mxdet-hd');if(k&&typeof esFlagEl==='function')try{hd.append(esFlagEl(k,75,45));}catch(e){}hd.append(mxEl('h3','',t('.nm')));d.append(hd,mxEl('div','a',t('.dc')));const full=t('.full');if(full)d.append(mxEl('p','',full));d.append(mxEl('p','s',t('.sp')),mxEl('p','w',t('.sw')));}
function mxPlayersSync(){const n=(typeof setup!=='undefined'&&setup.n)||1;if(MX.cnt)MX.cnt.textContent='Computers · '+n;
  const bs=[...document.querySelectorAll('#aiN button')],i=bs.findIndex(b=>b.classList.contains('on'));if(MX.add)MX.add.disabled=!(bs[i+1]&&!bs[i+1].disabled);if(MX.rem)MX.rem.disabled=!(bs[i-1]);}
function mxStartSync(){const s=document.getElementById('start');for(const b of [MX.startP,MX.startO]){if(!b||!s)continue;b.disabled=s.disabled;b.title=s.title||'';}}
function mxContSync(){const c=document.getElementById('svContinue');if(!MX.cont||!c)return;
  /* Continue is the first item of the single-player list: on the title list, and (when the Single player window exists) at the top of that window too */
  const sl=document.querySelector('#ms-single .mxlist');if(sl&&!MX.contSP){const b=mxEl('button','mxi');b.type='button';b.id='mxContSP';b.title='Pick up where you left off';b.hidden=true;b.onclick=()=>{mxTick(660);mxClick('svContinue');};b.onmouseenter=()=>mxTick(520);sl.prepend(b);MX.contSP=b;}
  const t=c.hidden?'':(c.textContent||'').replace(/^\W*Continue\W*/i,'');
  for(const b of [MX.cont,MX.contSP]){if(!b)continue;if(b.hidden===c.hidden&&b.dataset.t===t)continue;b.hidden=c.hidden;b.dataset.t=t;b.textContent='';if(!c.hidden)b.append('Continue',mxEl('small','',t));}}
function mxPoll(){const m=document.getElementById('menu');if(!m||m.hidden)return;mxContSync();if(MX.cur==='c-players'||MX.cur==='c-opts'){mxStartSync();mxPlayersSync();}if(MX.cur==='c-nation')mxNatShow();}
function mxCrumb(){const id=MX.cur,top=document.getElementById('mxtop'),cr=document.getElementById('mxcrumb');if(!top)return;top.hidden=id==='title';cr.innerHTML='';
  const st=MX_STEPS.findIndex(s=>s[0]===id);{const mxe=document.getElementById('mx');if(mxe)mxe.classList.toggle('stp',st>=0);}if(st>=0){cr.append(mxEl('b','',mxModeName()));MX_STEPS.forEach(([sid,n],i)=>{cr.append(mxEl('i','','›'));const b=mxEl('button',sid===id?'cur':'',(i+1)+' '+n);b.type='button';if(sid!==id)b.onclick=()=>menuGo(sid,i<st);cr.append(b);});}
  }
function menuGo(id,back){if(!MX.screens[id]||MX.cur===id)return;const from=MX.screens[MX.cur],to=MX.screens[id];
  if(MX_STEPS.some(s=>s[0]===id)&&MX_STEPS.some(s=>s[0]===MX.cur)){const i=MX.stack.indexOf(id);if(i>=0)MX.stack.length=i+1;else MX.stack.push(id);}
  else if(!back){if(id==='title')MX.stack=['title'];else MX.stack.push(id);}
  from.classList.remove('on');from.classList.toggle('left',!back);to.classList.remove('left');if(back)from.classList.remove('left');
  to.scrollTop=0;to.classList.add('on');MX.cur=id;mxCrumb();mxEnter(id);mxTick(back?480:640);}
function menuBack(){if(MX.cur==='t-range'&&MX.trIn){mxTrClose();return;}if(MX.stack.length<2)return;MX.stack.pop();const id=MX.stack[MX.stack.length-1];const from=MX.screens[MX.cur];from.classList.remove('on','left');const to=MX.screens[id];to.classList.add('left');void to.offsetWidth;to.classList.remove('left');to.classList.add('on');MX.cur=id;mxCrumb();mxEnter(id);mxTick(480);}
function menuHome(){for(const k in MX.screens)MX.screens[k].classList.remove('on','left');MX.stack=['title'];MX.cur='title';MX.screens.title.classList.add('on');mxCrumb();}
function mxEnter(id){mxTrHome(id);if(id==='c-map')mxMapCards();if(id==='c-nation'){mxNatFilter();mxNatShow();}if(id==='c-players'||id==='c-opts'){mxStartSync();mxPlayersSync();try{if(typeof renderTeams==='function')renderTeams();}catch(_){}}
  if(id==='online')mxOnline();if(id==='title')mxContSync();}
function mxShown(first){if(!first&&MX.cur!=='title')menuHome();mxContSync();try{if(typeof svMenuSync==='function')svMenuSync();}catch(_){}}
function mxKey(e){if(e.key!=='Escape')return;const m=document.getElementById('menu');if(!m||m.hidden||(MX.stack.length<2&&!(MX.trIn&&MX.cur==='t-range')))return;
  if(document.querySelector('.overlay:not(#menu):not([hidden]),#campScreen,#gModal,#edOv.on'))return;if(e.target&&/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)&&e.target.id!=='mxnatin')return;
  e.preventDefault();e.stopImmediatePropagation();menuBack();}
try{if(document.getElementById('menu'))mxBuild();else if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mxBuild);else mxBuild();}catch(e){console.warn('menu v3',e);}

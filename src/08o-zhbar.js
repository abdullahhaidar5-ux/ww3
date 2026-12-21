/* ================= ZERO HOUR COMMAND BAR LAYOUT (Abdullah 2026-11-14 14:13, sent the original C&C Generals Zero Hour control bar: "Exactly like the picture",
   "Pictures + hover card"). Layered over the gunmetal plate of 08o-genbar.js; view only, no per-frame work (the context check runs inside updateUI).
   Layout, left to right: minimap | small side buttons | ONE picture grid (no tabs: it shows what the selection can do) | unit portrait | general rank strip.
   Money sits in a plate on the top edge in the middle; the ★ button (top right) opens the generals' powers + Strike in the same grid.
   Hovering a picture shows its name, cost and text in a card above the minimap, as in Zero Hour. Hotkey letters and the Auto-build toggle are hidden. */
{const st=document.createElement('style');st.textContent=`@media(min-width:900px){
/* ZERO HOUR BAR v2 (Abdullah 15:02-15:05 sent three more Zero Hour shots): short steel bar with the nation's color on the trim, minimap left,
   3 small side buttons, a dark panel with small picture buttons in 2 rows from the left (no words), unit orders as pictures at the right end,
   money plate on the top edge, portrait (or the nation's emblem when nothing is selected) on the right, thin rank bar, ▼ and ★ tabs on top right */
html body #side{--gbH:clamp(176px,20vh,226px);--zb:clamp(56px,calc((var(--gbH) - 38px)/1.74),108px);--tc:#4f88c6;height:var(--gbH)!important;padding:12px 12px 8px!important;gap:0 8px!important;
 grid-template-columns:clamp(196px,14.5vw,262px) 42px minmax(0,1fr) clamp(180px,13vw,240px) 22px!important;grid-template-rows:minmax(0,1fr)!important;background:radial-gradient(circle at 8px 8px,#e7ecf0 0 2px,#3a4148 3px 4px,transparent 5px),radial-gradient(circle at calc(100% - 8px) 8px,#e7ecf0 0 2px,#3a4148 3px 4px,transparent 5px),linear-gradient(180deg,var(--tc) 0 3px,transparent 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,transparent 1px 3px),linear-gradient(180deg,#eef2f5 0,#c9d2da 12%,#a6b1bb 40%,#88949f 72%,#6b7681 100%)!important;box-shadow:inset 0 -3px 0 #1a1f24,0 -1px 0 #f4f7f9!important}
html body #side::before{top:-14px!important;clip-path:polygon(0 14px,calc(50% - 130px) 14px,calc(50% - 108px) 0,calc(50% + 108px) 0,calc(50% + 130px) 14px,100% 14px,100% 100%,0 100%)!important;
 background:radial-gradient(circle at 8px 22px,#e7ecf0 0 2px,#3a4148 3px 4px,transparent 5px),radial-gradient(circle at calc(100% - 8px) 22px,#e7ecf0 0 2px,#3a4148 3px 4px,transparent 5px),
  linear-gradient(180deg,transparent 0 13px,var(--tc) 13px 17px,transparent 17px),repeating-linear-gradient(90deg,rgba(255,255,255,.06) 0 1px,transparent 1px 3px),
  linear-gradient(180deg,#f2f5f7 0,#cdd5dc 10%,#a9b4be 38%,#8b97a2 70%,#6e7984 100%)!important;
 box-shadow:inset 0 2px 0 #f1f5f8,inset 0 -3px 0 #1a1f24,inset 3px 0 0 #d2d9df,inset -3px 0 0 #1a1f24!important}
html body #side #sideTop{grid-column:1!important;grid-row:1!important;padding:6px!important;background:#0a0f12!important;border-radius:6px!important;box-shadow:inset 0 0 0 2px #2a3138,0 0 0 2px #dfe5ea,0 0 0 4px #5d6873!important}
html body #side #sideTop::after{display:none!important}
html body #side .cardhd{position:absolute!important;left:0;top:0;width:0!important;height:0!important;padding:0!important;margin:0!important;overflow:visible!important}
html body #side #fmb:not(.zhfm){display:none!important}
html body #side .tabs,html body #side .sqbar>:not(#fmb),html body #side #facname,html body #side #mmBtn{display:none!important}
/* side buttons */
html body #side .stat>.hdr{grid-column:2!important;grid-row:1!important;display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:center!important;gap:8px!important;padding:2px 0!important;background:none!important;box-shadow:none!important}
html body #side .stat>.hdr button{width:40px;height:30px;padding:0!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;font:700 13px system-ui,sans-serif!important;color:#fff;border-radius:4px;border:1px solid #1a1f24;overflow:hidden;white-space:nowrap;
 background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 70%,#fff),var(--tc) 55%,color-mix(in srgb,var(--tc) 60%,#000))!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 1px 0 #0b0d0f!important}
html body #side .stat>.hdr #aPause{font-size:0!important}
html body #side .stat>.hdr #aMenu{margin:0!important}
html body #side .stat>.hdr #aPause>i.ic,html body #side .stat>.hdr #aMenu>i.ic{width:18px!important;height:18px!important;max-width:none!important;max-height:none!important;margin:0!important;display:flex!important;align-items:center!important;justify-content:center!important}
/* ▼ fold and ★ powers tabs on the top right */
html body #side #barGrip{display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:0!important;position:absolute!important;right:62px;top:-26px;width:52px!important;height:24px!important;z-index:4;font-size:14px!important}
html body #side #zhStar,html body #side #barGrip{border-radius:4px 4px 0 0!important;border:1px solid #1a1f24!important;color:#fff!important;
 background:linear-gradient(180deg,#d9e0e6,#8d98a3 40%,var(--tc) 41%,color-mix(in srgb,var(--tc) 55%,#000))!important;box-shadow:inset 0 1px 0 #fff!important}
html body #side #zhStar{display:inline-flex!important;align-items:center!important;justify-content:center!important;padding:0!important;position:absolute!important;right:8px;top:-26px;width:52px;height:24px;z-index:4;font:900 13px system-ui,sans-serif!important;letter-spacing:-1px;color:#ffe680!important;text-shadow:0 1px 0 #000}
html body #side #barGrip>i.ic,html body #side #zhStar>i.ic{width:15px!important;height:15px!important;max-width:none!important;max-height:none!important;margin:0!important;display:flex!important;align-items:center!important;justify-content:center!important}
html body #side #zhStar.on{background:linear-gradient(180deg,#fff2b0,#d6a92c)!important;color:#3a2a00!important}
html body #side #zhStar .dot{position:absolute;right:-3px;top:-3px;width:9px;height:9px;border-radius:50%;background:#ff5a3c;box-shadow:0 0 6px #ff5a3c}
html body #side #zhStar.rdy{animation:zhPulse 1.4s ease-in-out infinite}@keyframes zhPulse{50%{box-shadow:0 0 12px #ffe680}}
/* money plate */
html body #side #credits{position:absolute!important;top:-12px;left:50%;transform:translateX(-50%);z-index:3;min-width:170px;text-align:center;margin:0!important;padding:2px 14px!important;
 font:700 16px "IBM Plex Mono",ui-monospace,monospace!important;color:#e9eef2!important;text-shadow:none!important;background:linear-gradient(180deg,#0e1216,#1d242a)!important;border-radius:4px;box-shadow:inset 0 0 0 1px #000,0 0 0 2px #aeb8c1,0 2px 4px rgba(0,0,0,.5)!important}
html body #side #popCap{position:absolute!important;top:-9px;left:calc(50% + 100px);z-index:3;margin:0!important;font:700 11px system-ui,sans-serif!important;padding:2px 7px;border-radius:3px;background:rgba(10,13,16,.85)}
/* the picture panel */
html body #side #panel{grid-column:3!important;grid-row:1!important;min-width:0!important;max-width:100%!important;display:grid!important;grid-template-columns:repeat(auto-fill,var(--zbw,var(--zb)))!important;grid-template-rows:none!important;grid-auto-rows:var(--zbh,calc(var(--zb)*.86))!important;
 gap:var(--zbg,4px)!important;padding:6px!important;box-sizing:border-box!important;align-content:start!important;justify-content:start!important;overflow:hidden!important;border-radius:4px!important;
 background:linear-gradient(180deg,#0c2522,#06140f)!important;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 3px #39434c,0 0 0 2px #cfd7de!important}
html body.gbat #side #panel{overflow-y:auto!important;overflow-x:hidden!important}
html body #side #panel .btn{position:relative!important;padding:0!important;margin:0!important;width:auto!important;height:auto!important;min-height:0!important;border-radius:1px!important;overflow:hidden;
 border:1px solid color-mix(in srgb,var(--tc) 75%,#fff)!important;background-color:#1b2a22!important;background-size:auto 60%!important;background-repeat:no-repeat!important;background-position:center 14%!important;box-shadow:inset 0 0 0 1px #000!important;transform:none!important}
html body #side #panel .btn>*:not(.q):not(.p):not(.n):not(.ic):not(.zhIc):not(.qx){display:none!important}
html body #side #panel .btn>.capf{display:block!important}
html body #side #panel .btn .capf{position:absolute!important;left:2px;bottom:clamp(14px,calc(var(--zbh,68px)*.3),22px);padding:1px 4px;font:800 9px/1.15 system-ui,sans-serif;background:rgba(10,20,14,.92);color:#ffe27a;border:1px solid rgba(242,201,76,.65);border-radius:2px;z-index:3;pointer-events:none}
html body #side #panel .btn .qx{display:none!important;position:absolute!important;left:2px;top:2px;width:clamp(15px,calc(var(--zbh,68px)*.28),20px);height:clamp(15px,calc(var(--zbh,68px)*.28),20px);align-items:center;justify-content:center;border-radius:3px;background:rgba(130,22,22,.92);border:1px solid rgba(255,150,140,.55);color:#fff;font:800 clamp(10px,calc(var(--zbh,68px)*.18),12px)/1 system-ui,sans-serif;z-index:4;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.7)}
html body #side #panel .btn.hasq .qx{display:inline-flex!important}
html body #side #panel .btn.hasq .qx:hover{background:#dc3226;border-color:#fff;box-shadow:0 0 8px rgba(255,90,72,.85)}
html body #side #panel .btn.hasic.hasic.hasic.hasic.hasic>canvas.uic{display:block!important;position:absolute!important;left:0!important;top:4%!important;width:100%!important;height:58%!important;min-height:0!important;object-fit:contain!important;transform:none!important;background:none!important;box-shadow:none!important;border-radius:0!important;pointer-events:none!important;z-index:0!important}
html body #side #panel .btn.hasic.hasic.hasic.hasic.hasic[data-zbg="c"]>canvas.uic{display:none!important}
html body #side #panel .btn>.n{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;position:absolute!important;left:0;right:0;bottom:0;margin:0!important;padding:1px 2px 0!important;box-sizing:border-box!important;max-height:calc(2.24em + 1px)!important;font:700 var(--zbf,11px)/1.12 system-ui,Segoe UI,sans-serif!important;color:#f2f6f8!important;text-align:center;white-space:normal!important;text-overflow:clip!important;background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.8))!important;text-shadow:0 1px 1px #000;z-index:2}
html body #side #panel .btn:not(.hasic){background-image:none!important}
html body #side #panel .btn:not(.hasic)>.n{display:block!important;position:static!important;font:700 var(--zbf,11px)/1.12 system-ui,sans-serif!important;color:#e8eef2;white-space:normal;text-align:center;padding:3px}
html body #side #panel .btn:hover:not(:disabled){box-shadow:inset 0 0 0 2px #fff,0 0 8px var(--tc)!important}
html body #side #panel .btn:disabled,html body #side #panel .btn.dis{filter:grayscale(.9) brightness(.5)!important}
html body #side #panel .btn .q{position:absolute!important;right:3px;top:2px;font:900 clamp(15px,calc(var(--zbh,68px)*.34),26px)/1 system-ui,sans-serif!important;color:#fff;text-shadow:0 0 4px #000,0 2px 2px #000,0 0 8px #000;z-index:3}
html body #side #panel .btn .p{position:absolute!important;left:0;bottom:0;height:100%!important;box-shadow:none!important;border-radius:0!important;pointer-events:none;z-index:1}
html body #side #panel .zhEmpty{display:none!important}
/* unit orders as pictures at the right end of the panel */
html body #info .orddock.zhin{right:auto!important;bottom:auto!important;min-width:0!important;box-sizing:border-box!important;overflow:hidden!important;padding:6px!important;background:linear-gradient(180deg,rgba(24,33,40,.72),rgba(10,15,19,.82))!important;backdrop-filter:blur(7px);-webkit-backdrop-filter:blur(7px);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 0 0 1px rgba(155,190,214,.26)!important;border:0!important;border-radius:4px!important;display:flex!important;flex-direction:row!important;flex-wrap:wrap!important;justify-content:center!important;align-content:center!important;align-items:center!important;gap:var(--odg,4px)!important;pointer-events:none}
html body #info .orddock.zhin.zhb{justify-content:center!important;align-content:center!important;flex-wrap:wrap!important}   /* centered, no flipped rows (Abdullah 21:24 "not centered") */
#fmb.zhfm{position:fixed!important;z-index:8;display:flex!important;justify-content:center;gap:6px!important;margin:0!important}
#fmb.zhfm button{min-width:86px;height:32px;font:700 13px system-ui,sans-serif!important;border:1px solid #9fc0e0!important;border-radius:3px!important;background:radial-gradient(circle at 50% 40%,#3b5566,#101a20 80%)!important;color:#eef3f6!important;padding:0 10px!important;cursor:pointer}
html body #info .orddock.zhin .cmdrow{display:contents!important}
html body #info .orddock.zhin button{pointer-events:auto;flex:0 0 auto!important;width:var(--odw,var(--zb,74px))!important;height:var(--odh,calc(var(--zb,74px)*.8))!important;margin:0!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:2px!important;position:relative!important;font:700 var(--odf,10px)/1.05 system-ui,sans-serif!important;letter-spacing:.03em!important;text-transform:uppercase;white-space:normal!important;text-align:center!important;padding:2px!important;overflow:hidden!important;color:#e3edf2!important;border:1px solid rgba(135,172,196,.62)!important;border-radius:3px!important;background:repeating-linear-gradient(90deg,rgba(255,255,255,.02) 0 1px,transparent 1px 3px),linear-gradient(180deg,#3b4c58 0%,#202c34 48%,#0f161b 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 -2px 6px rgba(0,0,0,.62),0 2px 5px rgba(0,0,0,.55)!important;transition:none!important}
html body #info .orddock.zhin button>i{position:static!important;flex:0 0 auto!important;width:54%!important;height:52%!important;margin:0 auto!important;transform:none!important;display:flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;line-height:1!important;padding:0!important;font-size:0!important;font-style:normal;background:center/contain no-repeat;filter:drop-shadow(0 0 4px rgba(0,0,0,.8))}
html body #info .orddock.zhin button>i svg{display:block!important;width:100%!important;height:100%!important;margin:auto!important}
html body #info .orddock.zhin button:hover{border-color:#ffd36a!important;box-shadow:inset 0 0 0 1px #ffd36a,inset 0 1px 0 rgba(255,255,255,.25)!important;transform:none!important}
html body #info .orddock.zhin button:active{transform:translateY(1px);box-shadow:inset 0 2px 8px rgba(0,0,0,.8)!important}
html body #info .orddock.zhin button.on{border-color:#74d08f!important;box-shadow:inset 0 0 12px rgba(116,208,143,.45),0 0 8px rgba(116,208,143,.5)!important}
html body #info .orddock.zhin button:disabled{opacity:.45!important;filter:grayscale(.75)!important;cursor:default!important}
html body #info .orddock:not(.zhin){right:12px!important;width:auto!important;min-width:0!important}
/* portrait / emblem + rank */
html body #side #info{grid-column:4!important;grid-row:1!important;padding:4px!important;overflow:hidden!important;font-size:12px!important;border-radius:4px!important;background:linear-gradient(180deg,#0e1820,#060b10)!important;box-shadow:inset 0 0 0 1px #000,inset 0 0 0 3px #39434c,0 0 0 2px #cfd7de!important}
html body #side #info .ukU{flex-direction:column!important;align-items:stretch!important;gap:3px!important;margin:0!important}
html body #side #info .ukU img,html body #side #info .ukU canvas{width:100%!important;height:calc(var(--gbH) - 72px)!important;object-fit:cover!important;border-radius:1px!important;border:1px solid color-mix(in srgb,var(--tc) 75%,#fff)}
html body #side #info .ukUt b{font-size:13px!important}
html body #side.zhnosel #info{display:none!important}
/* portrait card, Zero Hour look (Abdullah 2026-11-14 21:07 "Make this sexier"): bevelled steel frame, team-colour glow behind the picture, scanlines, name plate, gold rank, segmented health */
html body #side #info{padding:5px!important;background:linear-gradient(180deg,#22303a 0%,#0c1318 60%,#05090c 100%)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.22),inset 0 0 0 1px #000,inset 0 0 0 3px #2c3942,0 0 0 1px #8fb0c8,0 3px 10px rgba(0,0,0,.6)!important;border-radius:5px!important}
html body #side #info .ukU img,html body #side #info .ukU canvas{height:calc(var(--gbH) - 80px)!important;border:1px solid #000!important;border-radius:3px!important;object-fit:contain!important;
 background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px),radial-gradient(ellipse at 50% 70%,color-mix(in srgb,var(--tc,#4a7) 45%,#1d2c33) 0%,#0b1419 62%,#03070a 100%)!important;
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--tc,#4a7) 70%,#fff),inset 0 0 24px rgba(0,0,0,.85),0 0 10px color-mix(in srgb,var(--tc,#4a7) 35%,transparent)!important;filter:contrast(1.08) saturate(1.1) drop-shadow(0 2px 3px rgba(0,0,0,.7))}
html body #side #info .ukUt{padding:3px 6px 2px!important;border-radius:3px;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(0,0,0,.25));box-shadow:inset 0 0 0 1px rgba(143,176,200,.25)}
html body #side #info .ukUt b{font:800 14px/1.15 var(--display,system-ui,sans-serif)!important;letter-spacing:.07em;text-transform:uppercase;color:#f2f6f8!important;text-shadow:0 1px 0 #000,0 0 8px color-mix(in srgb,var(--tc,#4a7) 55%,transparent);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html body #side #info .ukV{display:inline-flex;align-items:center;gap:4px;font:800 11px/1 var(--display,system-ui,sans-serif)!important;letter-spacing:.16em;background:linear-gradient(180deg,#fff2b0,#e8b33a 55%,#a8721a);-webkit-background-clip:text;background-clip:text;color:transparent!important;filter:drop-shadow(0 1px 0 #000)}
html body #side #info .ukV svg,html body #side #info .ukV *{color:#f0c040;fill:#f0c040}
html body #side #info .ukHp{height:7px!important;margin:4px 0 1px!important;border-radius:1px!important;background:#000!important;box-shadow:inset 0 0 0 1px #2b3a44;overflow:hidden}
html body #side #info .ukHp b{background-image:repeating-linear-gradient(90deg,transparent 0 6px,rgba(0,0,0,.55) 6px 7px),linear-gradient(180deg,rgba(255,255,255,.35),rgba(0,0,0,.2))!important;box-shadow:0 0 6px currentColor}
html body #side .stat>.sup.rk{background:linear-gradient(180deg,#1b252c,#05090c)!important;box-shadow:inset 0 0 0 1px #000,0 0 0 1px #8fb0c8,inset 0 1px 0 rgba(255,255,255,.18)!important;border-radius:4px!important;padding:3px!important}
html body #side .stat>.sup.rk .bar{border-radius:2px;background:repeating-linear-gradient(0deg,#141c12 0 6px,#000 6px 8px)!important}
html body #side .stat>.sup.rk .bar i{background:repeating-linear-gradient(0deg,#ffd84a 0 6px,transparent 6px 8px)!important;filter:drop-shadow(0 0 4px rgba(255,200,60,.7))}
html body #side #zhEmb{display:none}html body #side.zhnosel #zhEmb{display:flex;grid-column:4;grid-row:1;align-items:center;justify-content:center;border-radius:4px;background:radial-gradient(circle,#18232c,#060b10 75%);box-shadow:inset 0 0 0 1px #000,inset 0 0 0 3px #39434c,0 0 0 2px #cfd7de}
html body #side #zhEmb i{width:62%;aspect-ratio:1;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 54px system-ui,sans-serif;font-style:normal;color:#fff;text-shadow:0 2px 3px #000;
 background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--tc) 60%,#fff),var(--tc) 55%,color-mix(in srgb,var(--tc) 50%,#000));box-shadow:0 0 0 5px #d9b54a,0 0 0 7px #6b4f12,0 4px 10px #000}
html body #side .stat>.sup.rk{grid-column:5!important;grid-row:1!important;display:flex!important;flex-direction:column!important;padding:2px!important;gap:3px!important;border-radius:3px!important;background:#0a0f12!important}
html body #side .stat>.sup.rk .lbl{display:none!important}
html body #side .stat>.sup.rk .bar{width:100%!important;height:auto!important;flex:1;display:flex;flex-direction:column-reverse;background:repeating-linear-gradient(0deg,#0f1a12 0 7px,#000 7px 9px)!important}
html body #side .stat>.sup.rk .bar i{display:block;width:100%!important;height:var(--rk,0%)!important;background:repeating-linear-gradient(0deg,#ffd23a 0 7px,transparent 7px 9px)!important;box-shadow:none!important}
html body #side .stat>.sup.sw{display:none!important}
html body #side.zhpow .stat>.sup.sw{display:flex!important;grid-column:4!important;grid-row:1!important;position:static!important;padding:8px!important}
html body #side.zhpow #info,html body #side.zhpow #zhEmb{display:none!important}
#cmdP{bottom:auto!important;top:64px!important;left:10px!important;right:auto!important}
html body #side#side{background:radial-gradient(circle at 8px 8px,#e7ecf0 0 2px,#3a4148 3px 4px,transparent 5px),radial-gradient(circle at calc(100% - 8px) 8px,#e7ecf0 0 2px,#3a4148 3px 4px,transparent 5px),linear-gradient(180deg,var(--tc) 0 3px,transparent 3px),repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 1px,transparent 1px 3px),linear-gradient(180deg,#eef2f5 0,#c9d2da 12%,#a6b1bb 40%,#88949f 72%,#6b7681 100%)!important}
#hudLyB{display:none!important}
html body #hudBar #hudM{display:none!important}
html body #side #amenu{left:clamp(216px,calc(14.5vw + 20px),282px)!important;right:auto!important;bottom:calc(100% + 8px)!important;z-index:30!important;border-radius:8px!important;padding:6px!important;background:linear-gradient(180deg,rgba(16,22,26,.97),rgba(10,14,18,.98))!important;border:1px solid rgba(195,212,224,.22)!important;border-top:2px solid var(--tc,#e8c252)!important;box-shadow:0 12px 32px rgba(0,0,0,.68)!important;backdrop-filter:blur(10px)}
html body #side #amenu button{border-radius:5px!important}
html body #side #amenu button>i.ic{width:16px!important;height:16px!important;flex:none!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;margin:0!important}
#pq{z-index:12;filter:drop-shadow(0 4px 12px rgba(0,0,0,.55))}
html body:has(#side.min) #pq{display:none!important}
#news,#mwPip{display:none!important}
.stanceBtn,[data-k="sn"]{display:none!important}   /* army stance removed */
#pwMeter{display:none!important}   /* power lives in the bar's top console now */
/* ▼ folds the whole bar down off the screen; only the ▼/★ tabs stay (Abdullah 16:33 "Make this down arrow minimize the entire bar") */
html body #side.min{height:0!important;min-height:0!important;padding:0!important;overflow:visible!important;background:none!important;box-shadow:none!important;border:0!important}
html body #side.min #sideTop,html body #side.min #panel,html body #side.min .ccard,html body #side.min #info,html body #side.min .sup,html body #side.min #zhEmb,html body #side.min #zhPw,html body #side.min #credits,html body #side.min #popCap{display:none!important}
html body #side.min .stat>.hdr>:not(#barGrip){display:none!important}
html body #side.min::before{display:none!important}
html body #side.min #barGrip,html body #side.min #zhStar{top:-26px!important}   /* Abdullah 2026-11-14 "Remove map layers" */
html body #side kbd,html body #side .hk,#tstrip .hk,.orddock kbd,.abc{display:none!important}
html body #side #zhTop #fuiMomBox{display:flex!important;align-items:center;gap:6px;padding:0 12px!important}
html body #side #zhTop #fuiMomRow{margin:0!important;gap:4px!important;font:700 11px/1 system-ui,sans-serif!important;color:#f2d27a!important;letter-spacing:.04em}
html body #side #zhTop #fuiMom{margin:0!important;width:46px!important;height:7px!important;border-radius:2px!important;background:#000!important;box-shadow:inset 0 0 0 1px #333!important;flex:none}
}

/* ★ = the general's window on the right (Abdullah 16:34 "Have the stars when selected open a completely new menu window on the right hand side") */
#zhPow{position:fixed;right:12px;z-index:40;width:clamp(320px,24vw,430px);max-height:62vh;display:flex;flex-direction:column;border-radius:10px;overflow:hidden;font:14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;color:#e6eef2;
 background:linear-gradient(180deg,rgba(18,24,29,.96),rgba(10,14,18,.97));backdrop-filter:blur(10px);border:1px solid rgba(195,212,224,.22);border-top:3px solid var(--tc,#e8c252);box-shadow:0 14px 36px rgba(0,0,0,.65),inset 0 1px 0 rgba(255,255,255,.07)}
#zhPow[hidden]{display:none}
body.inSandbox:not(.sbFolded) #zhPow{right:calc(min(300px,100vw - 16px) + 20px)}
#zhPow .zph{display:flex;align-items:center;gap:8px;padding:10px 14px;background:rgba(255,255,255,.04);border-bottom:1px solid rgba(255,255,255,.1);color:#f4efe2;font:700 13px/1 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase}
#zhPow .zph span{flex:1}#zhPow .zph button{border:0;background:transparent;width:26px;height:26px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;font:700 15px/1 system-ui;cursor:pointer;color:#b8c5ce;transition:background .12s,color .12s}
#zhPow .zph button:hover{background:rgba(255,255,255,.1);color:#fff}
#zhPow .zpb{overflow-y:auto;padding:10px 12px 12px;display:flex;flex-direction:column;gap:8px}
#zhPow .zrk{color:#f3cf65;font-weight:700;font-size:13px}
#zhPow .zsw{padding:10px 12px;border-radius:7px;background:rgba(14,22,28,.85);border:1px solid rgba(195,212,224,.15);display:flex;align-items:center;gap:10px}
#zhPow .zsw div{flex:1}#zhPow .zsw b{display:block;color:#f4efe2}#zhPow .zsw small{color:#f3cf65}
#zhPow .zsw button{font:800 12.5px system-ui;letter-spacing:.08em;padding:7px 14px;border-radius:6px;border:1px solid rgba(255,154,122,.35);color:#fff;background:linear-gradient(180deg,#d65a3c,#942d1a);cursor:pointer}
#zhPow button:disabled{filter:grayscale(.85) brightness(.65);cursor:default}
#zhPow .zsub{margin-top:4px;font:700 11.5px system-ui;letter-spacing:.09em;text-transform:uppercase;color:#98abb8}
#zhPow .zp{display:flex;flex-direction:column;align-items:flex-start;text-align:left;padding:9px 12px;border-radius:7px;border:1px solid rgba(195,212,224,.15);background:linear-gradient(180deg,rgba(30,42,50,.85),rgba(18,27,33,.9));color:#eef3f6;cursor:pointer;transition:border-color .14s,background .14s,box-shadow .14s}
#zhPow .zp:hover:not(:disabled){border-color:rgba(232,194,82,.7);background:linear-gradient(180deg,rgba(38,54,64,.95),rgba(22,33,40,.95));box-shadow:0 4px 12px rgba(0,0,0,.35)}
#zhPow .zp b{font-size:14px;color:#f6f2e4}#zhPow .zp i{font-style:normal;color:#f3cf65;font-size:12px}#zhPow .zp span{font-size:12.5px;color:#b8c7d2;margin-top:2px}

/* power meter on the top edge of the bar, left of the money (Zero Hour style; Abdullah 16:36 "Where is power level?") */
html body #side #zhPw{position:absolute;top:-9px;right:calc(50% + 96px);z-index:3;width:clamp(160px,13vw,240px);height:18px;display:flex;align-items:center;gap:6px;padding:0 8px;border-radius:3px;
 background:linear-gradient(180deg,#0e1216,#1d242a);box-shadow:inset 0 0 0 1px #000,0 0 0 2px #aeb8c1;font:700 11px system-ui,sans-serif;color:#dfe6ea;white-space:nowrap}
html body #side #zhPw .zb{flex:1;height:8px;border-radius:2px;background:#000;overflow:hidden;box-shadow:inset 0 0 0 1px #333}
html body #side #zhPw .zb i{display:block;height:100%;background:linear-gradient(90deg,#4cd964,#b8f36a)}
html body #side #zhPw.low{color:#ff8a78}html body #side #zhPw.low .zb i{background:linear-gradient(90deg,#ff5a3c,#ff9a5a)}
html body #side.min #zhPw{display:none!important}

/* one console on the top edge: power | money | units (Abdullah 16:57 "Make power, money, units look better") */
html body #side #zhTop{position:absolute;top:-21px;left:50%;transform:translateX(-50%);z-index:3;display:flex;align-items:stretch;height:30px;border-radius:5px;overflow:hidden;
 background:linear-gradient(180deg,#1b232a,#0b0f13);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 0 0 2px #c9d2da,0 0 0 3px #4a535c,0 3px 8px rgba(0,0,0,.55)}
html body #side #zhTop>*{position:static!important;transform:none!important;margin:0!important;box-shadow:none!important;border-radius:0!important;background:none!important;display:flex!important;align-items:center;gap:7px;padding:0 14px!important;white-space:nowrap}
html body #side #zhTop>*+*{border-left:1px solid #3a444d!important}
html body #side #zhTop #credits{min-width:215px;justify-content:center;font:700 16px "IBM Plex Mono",ui-monospace,monospace!important;color:#ffd75e!important;text-shadow:0 0 8px rgba(255,215,94,.35)!important;padding:0 16px!important}
html body #side #zhTop #zhPw{width:auto!important;height:auto!important;font:700 12px system-ui,sans-serif!important;letter-spacing:.04em;color:#bff2a8}
html body #side #zhTop #zhPw .zb{flex:none;width:70px;height:7px}
html body #side #zhTop #zhPw.low{color:#ff8a78}
html body #side #zhTop #popCap{font:700 12px system-ui,sans-serif!important;color:#cfe3f5!important;letter-spacing:.04em}
html body #side #zhTop #popCap::before{content:"👥";margin-right:6px;font-size:13px}
html body #side.min #zhTop{display:none!important}

/* upgrades are square picture buttons like everything else (Abdullah 18:20 "Why are supply tunnels just floating make it look better") */
html body #side #panel .btn.wide{grid-column:auto!important;width:auto!important;height:auto!important;padding:0!important;justify-content:flex-start!important;background-image:radial-gradient(circle at 50% 36%,#3d5a48,#12201a 72%)!important}
html body #side #panel .btn.wide::before{content:"▲";position:absolute;left:0;right:0;top:12%;text-align:center;font:900 calc(var(--zbh,var(--zb))*.35) system-ui,sans-serif;color:#f4d96a;text-shadow:0 2px 3px #000}
html body #side #panel .btn.wide>.n{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;position:absolute!important;left:0;right:0;bottom:0;margin:0!important;padding:1px 2px 0!important;box-sizing:border-box!important;max-height:calc(2.24em + 1px)!important;font:700 var(--zbf,11px)/1.12 system-ui,sans-serif!important;color:#f2f6f8!important;text-align:center!important;white-space:normal!important;background:linear-gradient(180deg,rgba(0,0,0,.35),rgba(0,0,0,.8))!important}
html body #side #panel .btn.wide>.c,html body #side #panel .btn.wide>.d{display:none!important}
html body #side #panel .btn.wide.done::after,html body #side #panel .btn.wide[data-done="1"]::after{content:"✓";position:absolute;right:4px;top:2px;color:#7fe08a;font:900 16px system-ui}

html body #side #panel .btn.zhL{background-image:radial-gradient(circle at 50% 38%,#8a2a18,#2a0c06 75%)!important;border-color:#ff9a6a!important}
/* Sell ($) and Repair (wrench) for the selected building(s): vector SVG icons via icoPut */
html body #side #panel .btn.zhSR{background-color:#1b2a22!important;background-size:auto!important;background-position:center!important;background-repeat:no-repeat!important}
html body #side #panel .btn.zhSR.zhSell{background-image:radial-gradient(circle at 50% 38%,#2a4d34,#122218 75%)!important}
html body #side #panel .btn.zhSR.zhRep{background-image:radial-gradient(circle at 50% 38%,#24425c,#101d28 75%)!important}
html body #side #panel .btn.zhSR.zhSurge{background-image:radial-gradient(circle at 50% 38%,#284a36,#112018 75%)!important}
html body #side #panel .btn.zhSR.zhCnl{background-image:radial-gradient(circle at 50% 38%,#74241c,#2a0b08 75%)!important;border-color:#ff7a6a!important}
html body #side #panel .btn.zhSR.on{box-shadow:inset 0 0 0 2px #8fd0ff,0 0 10px #8fd0ff!important}
html body #side #panel .btn.zhSR:disabled{filter:grayscale(.9) brightness(.5)!important}
html body #side #panel .btn.zhL.rdy{box-shadow:inset 0 0 0 2px #ffd23a,0 0 12px #ff7a3a!important;animation:zhPulse 1.2s ease-in-out infinite}`;document.head.append(st);}
{const st=document.createElement('style');st.textContent='.btn .qx{display:none}.btn.hasq .qx{display:inline-flex;position:absolute;left:2px;top:2px;width:20px;height:20px;align-items:center;justify-content:center;border-radius:3px;background:rgba(130,22,22,.92);border:1px solid rgba(255,150,140,.55);color:#fff;font:800 12px/1 system-ui,sans-serif;z-index:4;cursor:pointer}.btn.hasq .qx:hover{background:#dc3226;border-color:#fff}';document.head.append(st);}

const ZH={star:false,sig:'',pow:0};
/* which grid the selection gets: Construction Vehicle -> buildings; a production building -> its units; any other own building -> upgrades;
   ★ -> generals' powers + Strike; nothing that can act -> an empty grid (as in Zero Hour) */
function zhWant(){if(!G)return null;const s=(G.sel||[]).filter(e=>e&&!e.dead&&e.team===ME);
  if(s.some(u=>u.kind==='dozer'))return 'build';const b=s.find(e=>e.isB);if(b){if(typeof CATS!=='undefined'&&CATS.includes(b.kind))return 'units';return 'upg';}return 'none';}
function zhFilterUnits(){if(typeof G==='undefined'||!G||!G.teams)return;const pnF=$('panel'),sb=(G.sel||[]).find(e=>e&&!e.dead&&e.isB&&e.team===ME),T=G.teams[ME];
  if(!pnF||!sb||!T||typeof CATS==='undefined'||!CATS.includes(sb.kind))return;
  const noHarv=G.battle&&!G.camp&&!G.noTe&&typeof ECON_TERR!=='undefined'&&!ECON_TERR.startingFob.harvestersEnabled;
  if(sb.ofac&&sb.ofac!==T.fac){
    for(const u of pnF.querySelectorAll(':scope>[data-tab="units"]:not(.capu)'))if(!u.hidden)u.hidden=true;
    const list=(roster(sb.ofac)[sb.kind]||[]);
    const capSig=sb.id+'|'+sb.ofac+'|'+sb.kind+'|'+T.color;
    if(pnF.dataset.capSig!==capSig){
      pnF.dataset.capSig=capSig;
      pnF.querySelectorAll(':scope>.capu').forEach(x=>x.remove());
      const sl=$('zhSell');
      for(const k of list){if(noHarv&&k==='harv')continue;const s=stats(sb.ofac,k);if(!s)continue;
        const b=document.createElement('button');b.type='button';b.className='btn hasic capu';b.dataset.tab='units';b.dataset.k=k;
        b.innerHTML='<span class="n"></span><span class="c"></span><span class="capf"></span><span class="q"></span><span class="p"></span><span class="qx" title="Left-click: cancel one (full refund) · Shift+click: cancel 5">✕</span>';
        b.querySelector('.n').textContent=s.fake?'Decoy '+s.name:s.name;
        b.querySelector('.c').textContent='$'+s.cost;
        b.querySelector('.capf').textContent=sb.ofac;
        b.dataset.nm='['+sb.ofac+'] '+s.name;
        b.dataset.desc=(typeof UNOTE!=='undefined'&&(UNOTE[k]||UNOTE[s.cls]))||'';
        const cv=document.createElement('canvas');cv.className='uic';cv.width=144;cv.height=112;
        try{const x=cv.getContext('2d');UK.drawUnit(x,k,144,112,T.color||'#7a8a6a',s,sb.ofac,true);}catch(_){}
        b.prepend(cv);
        b.onclick=ev=>{pqAdd(k,ev&&ev.shiftKey?5:1,sb);};
        b.oncontextmenu=ev=>{ev.preventDefault();pqCancelKind(k,1,sb);};
        b.querySelector('.qx').onclick=ev=>{ev.stopPropagation();ev.preventDefault();pqCancelKind(k,ev.shiftKey?5:1,sb);};
        if(sl&&sl.parentNode===pnF)pnF.insertBefore(b,sl);else pnF.append(b);}
    }
    const q=sb.q||[],p0=q.length&&typeof pqProg==='function'?pqProg(sb):0;
    for(const b of pnF.querySelectorAll(':scope>.capu')){
      const k=b.dataset.k,s=stats(sb.ofac,k);
      let n=0;for(const it of q)if(it.kind===k)n++;
      const dis=!!(specLock(T,k)||(T.credits<s.cost&&!n));
      b.hidden=false;b.disabled=dis;b.classList.toggle('dis',dis);b.classList.toggle('hasq',n>0);
      const qEl=b.querySelector('.q');if(qEl)qEl.textContent=n?'×'+n:'';
      const pEl=b.querySelector('.p');if(pEl)pEl.style.width=(q[0]&&q[0].kind===k?Math.round(p0*100):0)+'%';
    }
    return;
  }
  if(pnF.dataset.capSig){delete pnF.dataset.capSig;pnF.querySelectorAll(':scope>.capu').forEach(x=>x.remove());pnF._zhUK='';}
  const uk=T.fac+'|'+sb.kind+'|'+pnF.childElementCount+'|'+TAB+'|'+(noHarv?1:0);if(pnF._zhUK===uk)return;pnF._zhUK=uk;
  for(const u of pnF.querySelectorAll(':scope>[data-tab="units"]')){if(u.classList.contains('sub')){if(!u.hidden)u.hidden=true;continue;}const k=u.id.slice(2);let ok=false;if(!(noHarv&&k==='harv')){try{ok=stats(T.fac,k).from===sb.kind;}catch(e){}}if(u.hidden===ok)u.hidden=!ok;}}
function zhSelB(){return(G.sel||[]).filter(e=>e&&!e.dead&&e.isB&&e.team===ME&&e.built>=1&&!e.civ&&e.kind!=='garrison'&&!e.sell);}
function zhIsRep(b){return !!b.rep;}
/* Sell asks for a confirm click (Abdullah 2026-11-14 21:22 "Confirm sell"): the first click turns the button red "Confirm?" for 3 s, the second sells */
function sellSel(){if(!G||G.over)return;const ids=zhSelB().map(e=>e.id);if(!ids.length)return;const sl=$('zhSell'),k=ids.join(','),now=performance.now();
  if(!ZH.sellArm||ZH.sellArm.k!==k||now>ZH.sellArm.t){ZH.sellArm={k,t:now+3000};if(sl){sl.classList.add('arm');const n=sl.querySelector('.n');if(n){ZH.sellLab=n.textContent;n.textContent='Confirm?';}}try{sfxUI(520);}catch(_){}
    setTimeout(()=>{if(ZH.sellArm&&ZH.sellArm.k===k&&performance.now()>=ZH.sellArm.t){ZH.sellArm=null;const b=$('zhSell');if(b){b.classList.remove('arm');const n=b.querySelector('.n');if(n)n.textContent=ZH.sellLab||'Sell';}}},3050);return;}
  ZH.sellArm=null;if(sl){sl.classList.remove('arm');const n=sl.querySelector('.n');if(n)n.textContent=ZH.sellLab||'Sell';}doAct({t:'sell',ids});try{sfxUI(300);}catch(_){}ZH.sig='';}
{const st=document.createElement('style');st.textContent='#zhSell.arm{box-shadow:inset 0 0 0 2px #ff5a48,0 0 12px rgba(255,90,72,.7)!important;animation:zhArm .5s ease-in-out infinite alternate}#zhSell.arm .n{color:#ff8a78!important}@keyframes zhArm{to{filter:brightness(1.35)}}'
+'html body #side .stat>.hdr button[hidden]{display:none!important}'
+'#zhIdleDz{gap:2px;font-size:11px!important;background:linear-gradient(180deg,#4d884e,#254e27)!important;border-color:#89e28c!important;color:#f6fff4!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.55),0 0 8px rgba(120,235,120,.4)!important}'
+'#zhIdleDz .cnt{font:900 12px/1 system-ui,sans-serif;color:#ffe680}'
+'html body #side #zhStar .pts{position:absolute;left:-5px;top:-6px;min-width:16px;height:16px;padding:0 4px;border-radius:9px;display:inline-flex;align-items:center;justify-content:center;background:#ff942e;color:#1b1200;font:900 10px/1 system-ui,sans-serif;border:1px solid #fff3c0;box-shadow:0 0 8px #ff942e;pointer-events:none}'
+'html body #side #zhStar .pts[hidden]{display:none!important}'
+'html body #side #zhStar.hasPts{animation:zhPulse 1.1s ease-in-out infinite}'
+'html body #side #zhTop #zhPw.low{animation:zhPwLow .8s ease-in-out infinite alternate!important;background:rgba(160,28,22,.38)!important}@keyframes zhPwLow{to{filter:brightness(1.3);box-shadow:inset 0 0 10px rgba(255,90,60,.85)}}'
+'#zhPromo{position:fixed;right:14px;bottom:244px;z-index:39;padding:10px 14px;border-radius:8px;cursor:pointer;background:linear-gradient(180deg,rgba(42,33,12,.96),rgba(19,15,6,.98));border:1px solid #ffd24c;border-left:4px solid #ffd24c;color:#fff6d6;font:700 13px/1.35 system-ui,sans-serif;box-shadow:0 10px 28px rgba(0,0,0,.65);transition:transform .14s}#zhPromo[hidden]{display:none!important}#zhPromo:hover{transform:translateY(-2px);border-color:#fff}#zhPromo small{display:block;font:600 11.5px system-ui,sans-serif;color:#ffe28a}'
+'@media(max-width:899px){#zhIdleDz{display:none!important}}';document.head.append(st);}
function zhPromoShow(rk,pts){let el=$('zhPromo');if(!el){el=document.createElement('div');el.id='zhPromo';el.onclick=()=>{ZH.star=true;ZH.sig='';zhPowWin();zhCtx();el.hidden=true;};document.body.append(el);}
  el.innerHTML=`★ GENERAL RANK ${rk}!`+(pts>0?`<small>+${pts} General point${pts>1?'s':''} ready — click to unlock Powers</small>`:'<small>Click to open General\'s Powers</small>');
  el.hidden=false;try{if(typeof sfxFanfare==='function')sfxFanfare(Math.min(3,rk));else sfxUI(740);}catch(_){}
  clearTimeout(zhPromoShow._t);zhPromoShow._t=setTimeout(()=>{el.hidden=true;},6500);}
function repairSel(){if(!G||G.over)return;const bl=zhSelB();if(!bl.length)return;const on=!bl.every(b=>zhIsRep(b));doAct({t:'rep',ids:bl.map(e=>e.id),on});try{sfxUI(520);}catch(_){}}
const ZH_R={pn:null,sd:null,zb:90,zbOk:false,z:1,odKey:'',odNode:null,tc:'',ro:null,obsPn:null,obsSd:null,pnEl:null,pnN:-1,pnFirst:null,pnLast:null,upgs:[],tabs:[],hasics:[],btns:[],upgK:'',powDot:null,odEl:null,rkBar:null,zhEmpty:null,hdr:null,starPts:null,starDot:null,dzCnt:null,fitKey:'',raf:0,inCtx:false};
function zhObs(){const pn=$('panel'),sd=$('side');
  if(!ZH_R.ro){const inv=()=>{ZH_R.pn=null;ZH_R.sd=null;ZH_R.zbOk=false;ZH_R.odKey='';ZH_R.odNode=null;ZH_R.fitKey='';if(!ZH_R.raf&&typeof requestAnimationFrame==='function'){ZH_R.raf=requestAnimationFrame(()=>{ZH_R.raf=0;try{if(typeof G!=='undefined'&&G)zhCtx();}catch(_){}});}};
    try{ZH_R.ro=new ResizeObserver(inv);}catch(e){ZH_R.ro=1;}
    addEventListener('resize',inv);}
  if(ZH_R.ro&&ZH_R.ro!==1){if(pn&&ZH_R.obsPn!==pn){ZH_R.ro.observe(pn);ZH_R.obsPn=pn;}if(sd&&ZH_R.obsSd!==sd){ZH_R.ro.observe(sd);ZH_R.obsSd=sd;}}}
function zhCtx(){if(!G)return;const sd=$('side');if(!sd)return;ZH_R.inCtx=true;try{zhObs();
  let star=$('zhStar');if(!star){star=document.createElement('button');star.id='zhStar';star.type='button';star.title='Generals\' powers and Strike';star.innerHTML='<i class="dot" hidden></i><span class="pts" hidden></span>';try{icoPut(star,'star');}catch(_){}
    star.onclick=()=>{ZH.star=!ZH.star;ZH.sig='';zhPowWin();zhCtx();};sd.append(star);ZH_R.starPts=star.querySelector('.pts');ZH_R.starDot=star.querySelector('.dot');}
  {const T=G.teams[ME];if(T&&sd.dataset.tc!==T.color){sd.dataset.tc=T.color;sd.style.setProperty('--tc',T.color);ZH_R.tc='';}
    const gPts=T?Math.max(0,(T.rank|0)-(T.spent|0)):0,pe=(ZH_R.starPts&&ZH_R.starPts.isConnected)?ZH_R.starPts:(ZH_R.starPts=star.querySelector('.pts'));
    if(pe){const hs=gPts>0;if(pe.hidden!==!hs)pe.hidden=!hs;const pt='+'+gPts;if(hs&&pe.textContent!==pt)pe.textContent=pt;if(star.classList.contains('hasPts')!==hs)star.classList.toggle('hasPts',hs);}
    if(ZH.g!==G){ZH.g=G;ZH.rk=T?(T.rank|0):1;const pr=$('zhPromo');if(pr)pr.hidden=true;}
    else if(T&&(T.rank|0)>(ZH.rk||1)){ZH.rk=T.rank|0;zhPromoShow(ZH.rk,gPts);}
    let dzb=$('zhIdleDz');const hdr=(ZH_R.hdr&&ZH_R.hdr.isConnected)?ZH_R.hdr:(ZH_R.hdr=sd.querySelector('.stat>.hdr'));
    if(hdr){if(!dzb){dzb=document.createElement('button');dzb.id='zhIdleDz';dzb.type='button';dzb.hidden=true;dzb.title='Idle Construction Vehicle (click to select & jump)';dzb.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg><span class="cnt"></span>';
        dzb.onclick=()=>{if(!G||G.over)return;const L=G.ents.filter(u=>u&&!u.dead&&!u.isB&&u.team===ME&&u.kind==='dozer'&&(!u.order||u.order.type==='stop'));if(!L.length)return;ZH.dzI=((ZH.dzI||0)+1)%L.length;const u=L[ZH.dzI];G.sel=[u];if(typeof centerOn==='function')centerOn(u.x,u.y);if(typeof speak==='function')speak(0);updateUI();};
        hdr.prepend(dzb);ZH_R.dzCnt=dzb.querySelector('.cnt');}
      let idz=0;const E=G.ents;for(let i=0;i<E.length;i++){const u=E[i];if(!u.dead&&!u.isB&&u.team===ME&&u.kind==='dozer'&&(!u.order||u.order.type==='stop'))idz++;}
      if(dzb.hidden!==!idz)dzb.hidden=!idz;const cnt=(ZH_R.dzCnt&&ZH_R.dzCnt.isConnected)?ZH_R.dzCnt:(ZH_R.dzCnt=dzb.querySelector('.cnt'));if(idz&&cnt.textContent!==String(idz))cnt.textContent=String(idz);}}
  {let pw=$('zhPw');if(G.battle&&typeof pwView==='function'){if(!pw){pw=document.createElement('div');pw.id='zhPw';pw.innerHTML='<span></span><span class="zb"><i></i></span>';sd.append(pw);}const v=pwView(),k=v.make+'|'+v.use;if(pw.dataset.k!==k){pw.dataset.k=k;pw.classList.toggle('low',!!v.low);pw.firstChild.textContent='⚡ POWER '+v.use+' / '+v.make;pw.querySelector('i').style.width=Math.round(100*Math.min(1,v.use/Math.max(1,v.make)))+'%';pw.title=v.low?'LOW POWER: build a Generator - powered buildings are offline':'Power used / produced';}}else if(pw)pw.remove();}
  {let tp=$('zhTop');if(!tp){tp=document.createElement('div');tp.id='zhTop';sd.append(tp);}const cr=$('credits'),pw=$('zhPw'),pc=$('popCap');if(pw&&pw.parentNode!==tp)tp.prepend(pw);if(cr&&cr.parentNode!==tp){if(pw&&pw.parentNode===tp)pw.after(cr);else tp.prepend(cr);}if(pc&&pc.parentNode!==tp)tp.append(pc);
    if(pw&&pw.firstChild){const v=pw.dataset.k;if(v&&pw.dataset.k2!==v){pw.dataset.k2=v;const [mk,us]=v.split('|');pw.firstChild.textContent='⚡ '+us+' / '+mk;}}
    if(pc&&pc.textContent.startsWith('units '))pc.textContent=pc.textContent.slice(6);
    {const mr=$('fuiMomRow'),mb=$('fuiMom');let mbox=$('fuiMomBox');
      if(innerWidth>=900){if(mr&&mb){if(!mbox){mbox=document.createElement('div');mbox.id='fuiMomBox';}let mv=false;if(mbox.parentNode!==tp){tp.append(mbox);mv=true;}if(mr.parentNode!==mbox){mbox.append(mr);mv=true;}if(mb.parentNode!==mbox){mbox.append(mb);mv=true;}if(mv){ZH_R.pn=null;ZH_R.fitKey='';}}}
      else if(mbox){if(mr&&mr.parentNode!==sd)sd.append(mr);if(mb&&mb.parentNode!==sd)sd.append(mb);mbox.remove();ZH_R.pn=null;ZH_R.fitKey='';}}}
  {const bn=$('cqBn');if(bn){const v=window.LOADING?'hidden':'';if(bn.style.visibility!==v)bn.style.visibility=v;}}   /* the goal line never floats over the loading screen */
  let emb=$('zhEmb');if(!emb){emb=document.createElement('div');emb.id='zhEmb';emb.innerHTML='';sd.append(emb);}
  {const noSel=!(G.sel||[]).some(e=>e&&!e.dead&&e.team===ME);if(sd.classList.contains('zhnosel')!==noSel)sd.classList.toggle('zhnosel',noSel);}
  try{zhPowWin();}catch(e){}
  if(star.classList.contains('on')!==ZH.star)star.classList.toggle('on',ZH.star);{const pd=(ZH_R.powDot&&ZH_R.powDot.isConnected)?ZH_R.powDot:(ZH_R.powDot=document.querySelector('.tabs button[data-tab="pow"] .dot'));const d=(ZH_R.starDot&&ZH_R.starDot.isConnected)?ZH_R.starDot:(ZH_R.starDot=star.querySelector('.dot'));const hd=!(pd&&!pd.hidden);if(d&&d.hidden!==hd)d.hidden=hd;}
  const w=zhWant();if(w&&TAB!==w)showTab(w);
  /* a production building shows ONLY the units it makes (War Factory = vehicles, Barracks = infantry, ...) */
  if(w==='units')zhFilterUnits();
  else{const pf=$('panel');if(pf&&pf.dataset.capSig){delete pf.dataset.capSig;pf.querySelectorAll(':scope>.capu').forEach(x=>x.remove());pf._zhUK='';}}
  /* Sell + Repair: shown while one of your finished buildings is selected (sim: act 'sell' / 'rep' in 03-sim.js; keys V / O) */
  {const pnS=$('panel');if(pnS){const bl=zhSelB();let sl=$('zhSell'),rp=$('zhRep'),sg=$('zhSurge');
    if(!sl||sl.parentNode!==pnS){sl=document.createElement('button');sl.id='zhSell';sl.type='button';sl.className='btn hasic zhSR zhSell';sl.innerHTML='<span class="n"></span>';try{icoPut(sl,'sell');}catch(_){}sl.onclick=()=>sellSel();try{sl.style.setProperty('cursor',curCss('sell'),'important');}catch(e){}pnS.append(sl);
      rp=document.createElement('button');rp.id='zhRep';rp.type='button';rp.className='btn hasic zhSR zhRep';rp.innerHTML='<span class="n"></span>';try{icoPut(rp,'wrench');}catch(_){}rp.onclick=()=>repairSel();try{rp.style.setProperty('cursor',curCss('repair'),'important');}catch(e){}pnS.append(rp);
      sg=document.createElement('button');sg.id='zhSurge';sg.type='button';sg.className='btn hasic zhSR zhSurge';sg.innerHTML='<span class="n"></span>';try{icoPut(sg,'bolt');}catch(_){}sg.onclick=()=>{if(typeof surgeSel==='function')surgeSel();};pnS.append(sg);}
    const T=G.teams[ME];let ref=0,hurt=0,rep=0;for(let i=0;i<bl.length;i++){const b=bl[i];ref+=Math.floor(bstats(b.ofac||T.fac,b.kind).cost*SELL_PCT);if(b.hp<b.max)hurt++;if(zhIsRep(b))rep++;}
    const k=bl.length+'|'+ref+'|'+hurt+'|'+rep;if(sl.dataset.k!==k){sl.dataset.k=k;sl.hidden=rp.hidden=!bl.length;
      sl.querySelector('.n').textContent='Sell $'+ref;sl.dataset.nm='Sell';sl.dataset.desc='Sell the selected building'+(bl.length>1?'s':'')+' for half its price after a 3 second sell-off ['+kbShow((KB.cur.sell||'v'))+'].';
      rp.querySelector('.n').textContent=rep?'Repairing':'Repair';rp.dataset.nm='Repair';rp.dataset.desc='Repair the selected building'+(bl.length>1?'s':'')+' over time. It costs a quarter of its price for a full repair, paid as it heals. Press again to stop ['+kbShow((KB.cur.rep||'o'))+'].';rp.disabled=!hurt&&!rep;rp.classList.toggle('on',!!rep);}
    {let act=0,cd=0,rdy=0,pln=0;for(let i=0;i<bl.length;i++){const b=bl[i];if(!CATS.includes(b.kind)||b.dis>G.t||b.disv)continue;pln++;if(b.surgeT>G.t)act=Math.max(act,Math.ceil(b.surgeT-G.t));else if(b.surgeCd>G.t)cd=cd?Math.min(cd,Math.ceil(b.surgeCd-G.t)):Math.ceil(b.surgeCd-G.t);else rdy++;}
      const afford=(T.credits||0)>=200||(G.sandbox&&ME===0),sk=pln+'|'+act+'|'+cd+'|'+rdy+'|'+(afford?1:0);
      if(sg.dataset.k!==sk){sg.dataset.k=sk;sg.hidden=!pln;if(pln){sg.querySelector('.n').textContent=act?`Surge ${act}s`:rdy?'On the Double $200':`Wait ${cd}s`;sg.dataset.nm='On the Double';sg.dataset.desc='Boost production and training speed by +50% for 20s ($200, 45s cooldown) [hotkey E].';sg.disabled=!rdy||!afford;sg.classList.toggle('on',act>0);}}}
    {let cn=$('zhCancel');if(!cn||cn.parentNode!==pnS){cn=document.createElement('button');cn.id='zhCancel';cn.type='button';cn.className='btn hasic zhSR zhCnl';cn.innerHTML='<span class="n"></span>';try{icoPut(cn,'cnl');}catch(_){}cn.onclick=e=>doCancel(e.shiftKey);pnS.append(cn);}
      const ci=typeof cancelInfo==='function'?cancelInfo():null;const ck=ci?ci.k:'';if(cn.dataset.k!==ck){cn.dataset.k=ck;cn.hidden=!ci;if(ci){const lb=ci.k==='bld'?'Cancel Build':ci.k==='q'?'Cancel Unit':'Cancel Place';cn.querySelector('.n').textContent=lb;cn.dataset.nm=lb;cn.dataset.desc=ci.tip||'';}}}}}
  /* the strike building gets its own LAUNCH button (Abdullah 18:26 "Missile city ... there is no way to use it") */
  {const pnL=$('panel');if(pnL){let lb=$('zhLaunch');if(!lb||lb.parentNode!==pnL){lb=document.createElement('button');lb.id='zhLaunch';lb.type='button';lb.className='btn zhL';lb.dataset.tab='upg';lb.dataset.from='uplink';lb.innerHTML='<span class="n"></span>';try{icoPut(lb,'rocket');}catch(_){}lb.onclick=()=>{const sb=$('supbtn');if(sb&&!sb.disabled)sb.click();};pnL.prepend(lb);}
    const sb=$('supbtn'),T0=G.teams[ME],_bl=G.vsB||G.ents;let upB=null;for(let i=0;i<_bl.length;i++){const e=_bl[i];if(e.isB&&e.team===ME&&e.kind==='uplink'&&!e.dead&&e.built>=1&&!(e.dis>G.t)){upB=e;break;}}
    const swF=(upB&&upB.ofac)||(T0&&T0.fac)||'US',swDesc=(typeof swKindOf==='function'&&typeof SW_DESC!=='undefined'&&SW_DESC[swKindOf(swF)])||'Fire your strike: click LAUNCH, then right-click the target on the map.';
    const nm=(($('supname')||{}).textContent||'Strike'),st=(($('supt')||{}).textContent||''),dis=!sb||sb.disabled,lbl='LAUNCH '+nm+(st?' · '+st:'');if(lb.dataset.k!==lbl+dis+swF){lb.dataset.k=lbl+dis+swF;lb.querySelector('.n').textContent=dis?nm+(st?' · '+st:''):'LAUNCH '+nm;lb.dataset.nm=lb.querySelector('.n').textContent;lb.dataset.desc=swDesc;lb.disabled=dis;lb.classList.toggle('rdy',!dis);}}}
  const pn=$('panel');
  if(pn&&(ZH_R.pnEl!==pn||ZH_R.pnN!==pn.childElementCount||ZH_R.pnFirst!==pn.firstElementChild||ZH_R.pnLast!==pn.lastElementChild)){ZH_R.pnEl=pn;ZH_R.pnN=pn.childElementCount;ZH_R.pnFirst=pn.firstElementChild;ZH_R.pnLast=pn.lastElementChild;ZH_R.upgs.length=0;ZH_R.tabs.length=0;ZH_R.hasics.length=0;ZH_R.btns.length=0;ZH_R.upgK='';ZH_R.fitKey='';ZH_R.zhEmpty=null;
    for(let c=pn.firstElementChild;c;c=c.nextElementSibling){const dt=c.dataset&&c.dataset.tab;if(dt!=null){ZH_R.tabs.push(c);if(dt==='upg')ZH_R.upgs.push(c);}if(c.classList.contains('btn')){ZH_R.btns.push(c);if(c.classList.contains('hasic'))ZH_R.hasics.push(c);}if(!ZH_R.zhEmpty&&c.classList.contains('zhEmpty'))ZH_R.zhEmpty=c;}}
  /* a selected building shows its own upgrades next to its units (upgrades are researched at their building: Abdullah 14:37) */
  {const sb=(G.sel||[]).find(e=>e&&!e.dead&&e.isB&&e.team===ME),uk=(sb?sb.kind:'')+'|'+w;if(pn&&ZH_R.upgK!==uk){ZH_R.upgK=uk;for(const u of ZH_R.upgs){const want=!!sb&&u.dataset.from===sb.kind&&(w==='units'||w==='upg');if(u.classList.contains('sub')){if(!u.hidden)u.hidden=true;continue;}if(u.hidden===want)u.hidden=!want;}}}
  if(sd.classList.contains('zhpow')!==(w==='pow'))sd.classList.toggle('zhpow',w==='pow');
  {const sb=$('supbtn'),srdy=!!(sb&&!sb.disabled)&&!ZH.star;if(star.classList.contains('rdy')!==srdy)star.classList.toggle('rdy',srdy);}
  const od=(ZH_R.odEl&&ZH_R.odEl.isConnected)?ZH_R.odEl:(ZH_R.odEl=document.querySelector('.orddock'));
  zhFitPanel(pn,sd,od,w);
  if(pn){let e=ZH_R.zhEmpty&&ZH_R.zhEmpty.isConnected?ZH_R.zhEmpty:null;let hasTab=false;for(let i=0;i<ZH_R.tabs.length;i++){const b=ZH_R.tabs[i];if(!b.hidden&&b.dataset.tab===TAB){hasTab=true;break;}}
    const vis=!!(od&&od.classList.contains('zhin'))||hasTab||(!!$('zhSell')&&!$('zhSell').hidden)||(!!$('zhCancel')&&!$('zhCancel').hidden);
    if(!vis){if(!e){e=document.createElement('div');e.className='zhEmpty';pn.append(e);ZH_R.zhEmpty=e;ZH_R.pnN=pn.childElementCount;ZH_R.pnLast=pn.lastElementChild;}const mt=w==='none'?'Select your Construction Vehicle to build, or a building to train units':'Nothing available here yet';if(e.textContent!==mt)e.textContent=mt;if(e.hidden)e.hidden=false;}else if(e&&!e.hidden)e.hidden=true;}
  {const rk=(ZH_R.rkBar&&ZH_R.rkBar.isConnected)?ZH_R.rkBar:(ZH_R.rkBar=document.querySelector('#side .sup.rk .bar i'));if(rk){const wd=rk.style.width;if(wd&&rk.style.getPropertyValue('--rk')!==wd)rk.style.setProperty('--rk',wd);}}}finally{ZH_R.inCtx=false;}}

function zhBestGrid(n,w,h,prefBw,aspect,minAspect,gap){
  if(n<=0||w<20||h<20)return null;
  const prefBh=Math.min(h,Math.floor(prefBw*aspect)),colsPref=Math.floor((w+gap)/(prefBw+gap));
  if(colsPref>=1&&prefBh>=24){
    if(n<=colsPref&&prefBh<=h)return {bw:prefBw,bh:prefBh,cols:colsPref,rows:1,gap};
    if(n<=colsPref*2&&2*prefBh+gap<=h)return {bw:prefBw,bh:prefBh,cols:colsPref,rows:2,gap};
  }
  let best=null,bestScore=-1e9;const maxR=Math.min(n,4);
  for(let rows=1;rows<=maxR;rows++){
    const gg=rows>=3?Math.min(gap,3):gap,cols=Math.ceil(n/rows);
    const wLim=Math.floor((w-(cols-1)*gg)/cols),hLim=Math.floor((h-(rows-1)*gg)/rows);
    if(wLim<18||hLim<18)continue;
    const bw=Math.min(prefBw,wLim,Math.floor(hLim/minAspect)),bh=Math.min(hLim,Math.floor(bw*aspect));
    if(bw<18||bh<18||cols*bw+(cols-1)*gg>w||rows*bh+(rows-1)*gg>h)continue;
    const score=Math.min(bw,bh)*1000+bw*bh*0.05-(rows>2?2500:0);
    if(score>bestScore){bestScore=score;best={bw,bh,cols,rows,gap:gg};}
  }
  if(best)return best;
  const rows=Math.max(1,Math.ceil(Math.sqrt(n*h/Math.max(1,w)))),cols=Math.ceil(n/rows),gg=2;
  return {bw:Math.max(14,Math.floor((w-(cols-1)*gg)/cols)),bh:Math.max(14,Math.floor((h-(rows-1)*gg)/rows)),cols,rows,gap:gg};
}
function zhFitPanel(pn,sd,od,w){
  const fm=document.getElementById('fmb');
  if(!pn||innerWidth<900||(sd&&sd.classList.contains('min'))){
    ZH_R.fitKey='';ZH_R.odNode=null;
    if(pn){pn.style.removeProperty('--zbw');pn.style.removeProperty('--zbh');pn.style.removeProperty('--zbg');pn.style.removeProperty('--zbf');pn.style.removeProperty('grid-template-columns');pn.style.removeProperty('padding-right');}
    if(od&&(od.classList.contains('zhin')||od.style.width)){od.classList.remove('zhin','zhb');od.style.removeProperty('--odw');od.style.removeProperty('--odh');od.style.removeProperty('--odg');od.style.removeProperty('--odf');od.style.left=od.style.top=od.style.width=od.style.height='';}
    if(fm)fm.classList.remove('zhfm');
    return;
  }
  const z=+(pn.currentCSSZoom||(sd&&sd.currentCSSZoom))||1;
  if(!ZH_R.pn||ZH_R.z!==z||ZH_R.vw!==innerWidth||ZH_R.vh!==innerHeight){ZH_R.pn=pn.getBoundingClientRect();ZH_R.sd=sd?sd.getBoundingClientRect():null;ZH_R.z=z;ZH_R.vw=innerWidth;ZH_R.vh=innerHeight;ZH_R.fitKey='';}
  const r=ZH_R.pn,PW=r.width/z,PH=r.height/z;
  if(PW<40||PH<40)return;
  let visN=0;for(let i=0;i<ZH_R.btns.length;i++){const b=ZH_R.btns[i];if(!b.hidden&&!b.classList.contains('pqx')&&b.style.display!=='none')visN++;}
  let dockN=0;
  if(od&&(w==='none'||w==='build')&&!od.classList.contains('empty')){
    const bs=od.getElementsByTagName('button');
    for(let i=0;i<bs.length;i++){const b=bs[i],pe=b.parentElement;if(b.hidden||b.style.display==='none'||b.classList.contains('stanceBtn')||(pe&&(pe.classList.contains('off')||pe.style.display==='none')))continue;dockN++;}
  }
  const dockOn=dockN>0;
  const fmOn=!!(w==='none'&&dockOn&&fm&&!fm.hidden&&fm.style.display!=='none'&&fm.children.length);
  const fitKey=w+'|'+visN+'|'+(dockOn?1:0)+'|'+dockN+'|'+(fmOn?1:0)+'|'+Math.round(r.left)+'|'+Math.round(r.top)+'|'+Math.round(r.width)+'|'+Math.round(r.height)+'|'+z;
  if(ZH_R.fitKey===fitKey&&ZH_R.odNode===(dockOn?od:null)&&(!dockOn||od.classList.contains('zhin')))return;
  ZH_R.fitKey=fitKey;ZH_R.odNode=dockOn?od:null;
  const H0=Math.max(24,Math.floor(PH-14)),prefBw=Math.max(40,Math.min(108,Math.floor(Math.floor((H0-4)/2)/0.86)));
  let availW=Math.max(24,Math.floor(PW-14));
  if(dockOn&&w==='build'){
    const dockMaxW=Math.max(72,Math.floor(PW*(visN>=10?0.36:0.46)));
    const idealCols=Math.max(1,Math.ceil(dockN/2));
    let dockW=Math.min(dockMaxW,Math.max(72,idealCols*prefBw+(idealCols-1)*4+14));
    const dFit=zhBestGrid(dockN,Math.max(24,dockW-14),H0,prefBw,0.80,0.65,4);
    if(dFit)dockW=Math.min(dockMaxW,dFit.cols*dFit.bw+(dFit.cols-1)*dFit.gap+14);
    od.classList.add('zhin','zhb');
    od.style.left=(r.right/z-dockW)+'px';od.style.top=(r.top/z)+'px';od.style.width=dockW+'px';od.style.height=PH+'px';
    if(dFit){od.style.setProperty('--odw',dFit.bw+'px');od.style.setProperty('--odh',dFit.bh+'px');od.style.setProperty('--odg',dFit.gap+'px');od.style.setProperty('--odf',Math.max(8,Math.min(10,+(dFit.bh*0.16).toFixed(1)))+'px');}
    if(fm)fm.classList.remove('zhfm');
    const padR=Math.ceil(dockW+6);
    pn.style.setProperty('padding-right',padR+'px','important');
    availW=Math.max(24,Math.floor(PW-6-padR-2));
  }else if(dockOn&&w==='none'){
    const fmH=fmOn?44:0,dW=Math.max(24,Math.floor(PW-14)),dH=Math.max(24,Math.floor(PH-fmH-14));
    const dFit=zhBestGrid(dockN,dW,dH,prefBw,0.80,0.65,4);
    od.classList.add('zhin');od.classList.remove('zhb');
    od.style.left=(r.left/z)+'px';od.style.top=(r.top/z+fmH)+'px';od.style.width=PW+'px';od.style.height=Math.max(36,PH-fmH)+'px';
    if(dFit){od.style.setProperty('--odw',dFit.bw+'px');od.style.setProperty('--odh',dFit.bh+'px');od.style.setProperty('--odg',dFit.gap+'px');od.style.setProperty('--odf',Math.max(8,Math.min(10,+(dFit.bh*0.16).toFixed(1)))+'px');}
    if(fm){if(fmOn){fm.classList.add('zhfm');fm.style.left=r.left/z+'px';fm.style.width=PW+'px';fm.style.top=(r.top/z+6)+'px';}else fm.classList.remove('zhfm');}
    pn.style.removeProperty('padding-right');availW=dW;
  }else{
    if(od&&(od.classList.contains('zhin')||od.style.width)){od.classList.remove('zhin','zhb');od.style.removeProperty('--odw');od.style.removeProperty('--odh');od.style.removeProperty('--odg');od.style.removeProperty('--odf');od.style.left=od.style.top=od.style.width=od.style.height='';}
    if(fm)fm.classList.remove('zhfm');
    pn.style.removeProperty('padding-right');
  }
  if(visN>0){
    const pFit=zhBestGrid(visN,availW,H0,prefBw,0.86,0.68,4);
    if(pFit){
      pn.style.setProperty('--zbw',pFit.bw+'px');pn.style.setProperty('--zbh',pFit.bh+'px');pn.style.setProperty('--zbg',pFit.gap+'px');
      pn.style.setProperty('--zbf',Math.max(8.5,Math.min(11,+(pFit.bh*0.16).toFixed(1)))+'px');
      pn.style.setProperty('grid-template-columns','repeat('+pFit.cols+','+pFit.bw+'px)','important');
    }
  }else{
    pn.style.removeProperty('grid-template-columns');pn.style.removeProperty('--zbw');pn.style.removeProperty('--zbh');pn.style.removeProperty('--zbg');pn.style.removeProperty('--zbf');
  }
}

function zhPowWin(){let w=$('zhPow');if(!ZH.star||!G){if(w&&!w.hidden)w.hidden=true;return;}const sd=$('side');zhObs();
  if(!w){w=document.createElement('div');w.id='zhPow';w.innerHTML='<div class="zph"><span>General</span><button type="button" title="Close (Esc)">✕</button></div><div class="zpb"></div>';document.body.append(w);
    w.querySelector('.zph button').onclick=()=>{ZH.star=false;zhPowWin();zhCtx();};addEventListener('keydown',e=>{if(e.key==='Escape'&&ZH.star){ZH.star=false;zhPowWin();zhCtx();}},true);}
  if(w.hidden)w.hidden=false;if(sd){if(!ZH_R.sd||ZH_R.vh!==innerHeight){ZH_R.sd=sd.getBoundingClientRect();ZH_R.vh=innerHeight;}const bot=(innerHeight-ZH_R.sd.top+34)+'px';if(w.style.bottom!==bot)w.style.bottom=bot;const tc=sd.dataset.tc||sd.style.getPropertyValue('--tc')||getComputedStyle(sd).getPropertyValue('--tc');if(tc&&ZH_R.tc!==tc){ZH_R.tc=tc;w.style.setProperty('--tc',tc);}}
  const body=w.querySelector('.zpb'),rk=document.querySelector('#side .sup.rk .lbl'),src=[...document.querySelectorAll('#panel>[data-tab="pow"]')];
  const sig=src.map(b=>(b.className.includes('sub')?'s':'')+b.id+(b.disabled?1:0)+(b.style.display==='none'?1:0)+(b.textContent||'').length).join('|')+'|'+(rk?rk.textContent:'')+'|'+(($('supt')||{}).textContent||'')+(($('supbtn')||{}).disabled?1:0);if(w.dataset.sig===sig)return;w.dataset.sig=sig;
  body.innerHTML='';if(rk){const d=document.createElement('div');d.className='zrk';d.textContent=[...rk.children].length?[...rk.children].map(c=>c.textContent.trim()).filter(Boolean).join(' · '):rk.textContent.trim();body.append(d);}
  /* the Strike is launched from its building and its own rail button, not from the General window (Abdullah 2026-11-14 22:10) */
  /* ONE row per power (Abdullah 2026-11-14 22:15 "Make these powers just general upgrades. Make sure there aren't too many upgrades"): the separate
     "Level up" list is folded in - an unlocked power's own row levels it up when you have a point */
  for(const b of src){if(b.classList.contains('sub')){if(/level up/i.test(b.textContent))continue;const s=document.createElement('div');s.className='zsub';s.textContent=b.textContent;body.append(s);continue;}if(b.style.display==='none'||/^pu_/.test(b.id))continue;   /* .hidden only means 'not the open tab' (showTab): the power rows live here now, whatever tab is open */
    const up=/^p_/.test(b.id)?$('pu_'+b.id.slice(2)):null,canUp=!!up&&!up.disabled&&!up.hidden&&up.style.display!=='none';
    const x=document.createElement('button');x.type='button';x.className='zp';x.disabled=b.disabled&&!canUp;{const ic=b.querySelector(':scope>.zhIc');if(ic){const c=ic.cloneNode(true);c.className='ic';x.append(c);}}const n=document.createElement('b');n.textContent=(b.querySelector('.n')||{}).textContent||b.dataset.nm||'';x.append(n);
    const c=(b.querySelector('.c')||{}).textContent;if(c){const i=document.createElement('i');i.textContent=c;x.append(i);}const dd=b.dataset.desc;if(dd){const s=document.createElement('span');s.textContent=dd;x.append(s);}
    if(b.dataset.nx&&/^p_/.test(b.id)){const nx=document.createElement('span');nx.className='znx';nx.textContent=(/^Level 2/.test(b.dataset.nx)?'':'Next: ')+b.dataset.nx;x.append(nx);}
    if(up&&up.style.display!=='none'){const u=document.createElement('i');u.className='zup';const m=/(\d+) point/.exec(up.textContent||'');u.textContent='▲ Level up · '+(m?m[1]:'')+' point'+(m&&m[1]>1?'s':'');x.append(u);}
    x.title=b.title||'';x.onclick=()=>{(canUp&&b.disabled?up:b).click();setTimeout(()=>{w.dataset.sig='';zhPowWin();},50);};body.append(x);}}
if(typeof updateUI==='function'){const _zhU=updateUI;updateUI=function(){_zhU.apply(this,arguments);try{zhCtx();}catch(e){}};}
if(typeof showTab==='function'){const _zhS=showTab;showTab=function(t){const r=_zhS.apply(this,arguments);const pf=$('panel');if(pf)pf._zhUK='';ZH_R.fitKey='';if(t==='units')try{zhFilterUnits();}catch(e){}if(!ZH_R.inCtx&&innerWidth>=900)try{zhFitPanel(pf,$('side'),document.querySelector('.orddock'),t);}catch(e){}return r;};}
/* PICTURE BUTTONS ("Pictures + hover card"): every Build/Units button and the portrait show a small rendered picture of the real 3D model the battle
   uses (three-quarter view, the player's colour, over a sky-and-ground backdrop), like the Zero Hour cameos. Drawn once per kind with the battle's own
   renderer into an off-screen target, one picture per idle moment (never inside a busy frame), cached for the visit. The flat icon stays until then. */
const ZHC={cache:new Map(),q:[],busy:false,rt:null,scn:null,cam:null};
function zhCamScene(){if(ZHC.scn)return;const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(lin('#d6e2f5'),lin('#5a4a33'),1.15*LUX));
  const sun=new THREE.DirectionalLight(lin('#fff0d8'),2.7*LUX);sun.position.set(-200,320,240);sc.add(sun);ZHC.scn=sc;ZHC.cam=new THREE.PerspectiveCamera(30,4/3,1,4000);
  ZHC.rt=new THREE.WebGLRenderTarget(288,216,{samples:4});ZHC.rt.texture.colorSpace=THREE.SRGBColorSpace;}
function zhCamBuild(f,k,b){const F=FACTIONS[f],T0=G&&G.teams&&G.teams[ME],col=(T0&&T0.fac===f&&T0.color)||F.color,T={id:0,fac:f,F,sup:F.sup,color:col,dark:shade(col,.45),credits:0,upg:{},pw:{},st:null};
  const s=b?bstats(f,k):stats(f,k);const e=b?{id:3,kind:k,team:0,isB:true,x:0,y:0,size:s.size,s,hp:s.hp,max:s.hp,built:1,ang:0}:{id:3,kind:k,team:0,isB:false,x:0,y:0,s,hp:s.hp,max:s.hp,ang:0,va:0};
  const g0=G,s0=SCN;const stub=Object.assign(Object.create(g0||null),{teams:[T],t:0,ents:[],byId:new Map(),map:(g0&&g0.map)||{theme:'temperate'}});G=stub;SCN=ZHC.scn;let o=null;try{o=makeObj(e);}finally{G=g0;SCN=s0;}return o;}
function zhCamShot(f,k,b){if(typeof R3==='undefined'||!R3||typeof makeObj!=='function')return null;zhCamScene();const o=zhCamBuild(f,k,b);if(!o)return null;o.traverse(m=>{if(m.isMesh||m.isInstancedMesh){m.frustumCulled=false;m.visible=m.visible!==false;}});
  try{o.updateMatrixWorld(true);const bb=new THREE.Box3().setFromObject(o),ctr=bb.getCenter(new THREE.Vector3()),sz=bb.getSize(new THREE.Vector3()),r=Math.max(sz.x,sz.y*1.3,sz.z)||40;
    const wr=new THREE.Group();o.position.sub(new THREE.Vector3(ctr.x,bb.min.y,ctr.z));wr.add(o);wr.rotation.y=b?.55:-.75;ZHC.scn.add(wr);
    const R=r*1.62+8,p=b?.5:.36;ZHC.cam.position.set(Math.sin(.6)*Math.cos(p)*R,Math.sin(p)*R+sz.y*.35,Math.cos(.6)*Math.cos(p)*R);ZHC.cam.lookAt(0,sz.y*.42,0);ZHC.cam.updateProjectionMatrix();
    const pc=new THREE.Color(),pa=R3.getClearAlpha();R3.getClearColor(pc);const prt=R3.getRenderTarget();R3.setRenderTarget(ZHC.rt);R3.setClearColor(0x000000,0);R3.clear(true,true,true);R3.render(ZHC.scn,ZHC.cam);
    const W=288,H=216,px=new Uint8Array(W*H*4);R3.readRenderTargetPixels(ZHC.rt,0,0,W,H,px);R3.setRenderTarget(prt);R3.setClearColor(pc,pa);ZHC.scn.remove(wr);
    const cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
    {const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#7f9db8');g.addColorStop(.55,'#c9c3a8');g.addColorStop(.56,'#8a7a58');g.addColorStop(1,'#4e4532');x.fillStyle=g;x.fillRect(0,0,W,H);}
    {let n=0;for(let i=3;i<px.length;i+=16)if(px[i]>20)n++;if(n<W*H/16*.02)return null;}const im=x.createImageData(W,H);for(let y=0;y<H;y++)im.data.set(px.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);const t=document.createElement('canvas');t.width=W;t.height=H;t.getContext('2d').putImageData(im,0,0);x.drawImage(t,0,0);
    {const v=x.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.85);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=v;x.fillRect(0,0,W,H);}
    return cv;}catch(err){console.warn('cameo',k,err);return null;}}
/* Abdullah 2026-11-14 15:33 "We don't need 3d models now": the flat picture icons stay; no 3D renders are made */
function zhCamGet(f,k,b){return null;}
function zhCamWant(f,k,b){const key=f+'|'+k+'|'+(b?1:0);if(ZHC.cache.has(key)||ZHC.q.some(q=>q.key===key))return;ZHC.q.push({key,f,k,b});zhCamPump();}
function zhCamPump(){if(ZHC.busy||!ZHC.q.length)return;ZHC.busy=true;const go=()=>{ZHC.busy=false;const it=ZHC.q.shift();if(!it)return;let cv=null;try{cv=zhCamShot(it.f,it.k,it.b);}catch(e){}ZHC.cache.set(it.key,cv);zhCamPaint();zhCamPump();};
  (window.requestIdleCallback?requestIdleCallback(go,{timeout:700}):setTimeout(go,60));}
const _zhUic=new Map(),_ZHUIC_MAX=64;
function _zhLruSet(k,v){if(_zhUic.has(k))_zhUic.delete(k);else if(_zhUic.size>=_ZHUIC_MAX)_zhUic.delete(_zhUic.keys().next().value);_zhUic.set(k,v);}
function zhCamPaint(){return;}
{const _z=zhCtx;zhCtx=function(){_z();try{if(innerWidth>=900)zhCamPaint();}catch(e){}};}
/* the battlefield grows into the space when the bar is folded down, and shrinks back when it returns (Abdullah 16:54 "When dropping down the screen should expand") */
if(typeof barMin==='function'){const _zb=barMin;barMin=function(v){const r=_zb.apply(this,arguments);if(v!=null){ZH_R.pn=null;ZH_R.sd=null;ZH_R.zbOk=false;ZH_R.odKey='';ZH_R.odNode=null;ZH_R.fitKey='';const fx=()=>{try{barH();resize();}catch(e){}};requestAnimationFrame(fx);setTimeout(fx,120);}return r;};}
/* HOLOGRAM PORTRAIT (Abdullah 2026-11-14 21:09 "This is not sexy. Something cooler."): the selected unit's picture becomes a glowing tactical
   hologram - its silhouette filled with a cyan light gradient and scanlines (red for an enemy), a perspective grid floor, a scan bar sweeping
   down, corner brackets and two readouts (class, health). Pure CSS on two divs; the scan is a compositor animation, nothing per frame in JS. */
{const st=document.createElement('style');st.textContent=`@media(min-width:900px){
html body #side #info .ukU>img{display:none!important}
.zhHolo{--hc:#5fe6f2;--hd:#0b6f86;position:relative;width:100%;height:calc(var(--gbH) - 80px);overflow:hidden;border-radius:3px;
 background:radial-gradient(ellipse at 50% 85%,color-mix(in srgb,var(--hc) 22%,transparent),transparent 60%),radial-gradient(ellipse at 50% 40%,#0b1c24,#03080b 75%);
 box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--hc) 55%,transparent),inset 0 0 30px rgba(0,0,0,.9),0 0 12px color-mix(in srgb,var(--hc) 25%,transparent)}
.zhHolo.foe{--hc:#ff6b58;--hd:#7a1a12}
.zhHolo::before{content:'';position:absolute;left:-30%;right:-30%;bottom:-6%;height:46%;transform:perspective(160px) rotateX(58deg);transform-origin:50% 100%;
 background:repeating-linear-gradient(90deg,color-mix(in srgb,var(--hc) 45%,transparent) 0 1px,transparent 1px 22px),repeating-linear-gradient(0deg,color-mix(in srgb,var(--hc) 45%,transparent) 0 1px,transparent 1px 22px);
 -webkit-mask:linear-gradient(0deg,#000 10%,transparent);mask:linear-gradient(0deg,#000 10%,transparent);opacity:.55}
.zhHolo::after{content:'';position:absolute;left:0;right:0;top:-30%;height:26%;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--hc) 30%,transparent) 80%,color-mix(in srgb,var(--hc) 70%,#fff) 98%,transparent);animation:zhScan 2.6s linear infinite;animation-delay:var(--ad,0s);pointer-events:none;mix-blend-mode:screen}
@keyframes zhScan{to{transform:translateY(560%)}}
.zhHoloG{position:absolute;inset:9% 8% 7%;filter:drop-shadow(0 0 5px var(--hc)) drop-shadow(0 0 14px color-mix(in srgb,var(--hc) 60%,transparent));animation:zhFlick 4s steps(1) infinite;animation-delay:var(--fd,0s)}
@keyframes zhFlick{0%,100%{opacity:1}47%{opacity:.82}48%{opacity:1}83%{opacity:.9}}
.zhHoloF{position:absolute;inset:0;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat;
 background:repeating-linear-gradient(0deg,rgba(0,0,0,.28) 0 1px,transparent 1px 3px),linear-gradient(180deg,#f2feff 0%,var(--hc) 45%,var(--hd) 100%)}
.zhHoloD{position:absolute;inset:0;background:var(--m) center/contain no-repeat;filter:grayscale(1) contrast(1.6);mix-blend-mode:multiply;opacity:.35;-webkit-mask:var(--m) center/contain no-repeat;mask:var(--m) center/contain no-repeat}
.zhHoloC{position:absolute;inset:5px;pointer-events:none;background:
 linear-gradient(var(--hc),var(--hc)) 0 0/14px 2px no-repeat,linear-gradient(var(--hc),var(--hc)) 0 0/2px 14px no-repeat,
 linear-gradient(var(--hc),var(--hc)) 100% 0/14px 2px no-repeat,linear-gradient(var(--hc),var(--hc)) 100% 0/2px 14px no-repeat,
 linear-gradient(var(--hc),var(--hc)) 0 100%/14px 2px no-repeat,linear-gradient(var(--hc),var(--hc)) 0 100%/2px 14px no-repeat,
 linear-gradient(var(--hc),var(--hc)) 100% 100%/14px 2px no-repeat,linear-gradient(var(--hc),var(--hc)) 100% 100%/2px 14px no-repeat;opacity:.85}
.zhHoloC::before,.zhHoloC::after{position:absolute;top:4px;font:700 10px/1 var(--mono,monospace);letter-spacing:.12em;color:var(--hc);text-shadow:0 0 6px var(--hc)}
.zhHoloC::before{content:attr(data-l);left:20px}.zhHoloC::after{content:attr(data-r);right:20px}
.zhHolo.ldr{--hc:#ecc660;--hd:#7a5812;border:1px solid rgba(236,198,96,.55);box-shadow:inset 0 0 14px rgba(236,198,96,.18)}
.zhHolo.ldr.foe{--hc:#ff6b58;--hd:#7a1a12;border-color:rgba(255,107,88,.6);box-shadow:inset 0 0 14px rgba(255,107,88,.22)}
.zhHolo.ldr::before,.zhHolo.ldr .zhHoloG{display:none!important}
.zhHoloP{display:none;position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none}
.zhHolo.ldr .zhHoloP{display:block}
.zhHolo.ldr::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.14) 0 1px,transparent 1px 3px),linear-gradient(180deg,rgba(0,0,0,.28) 0%,transparent 28%,transparent 72%,rgba(0,0,0,.42) 100%)}
}`;document.head.appendChild(st);}
function zhHolo(){if(innerWidth<900)return;const im=document.querySelector('#side #info .ukU>img');if(!im)return;const e=(G&&G.sel||[]).find(u=>u&&!u.dead);
  let h=(im._zhHolo&&im._zhHolo.isConnected)?im._zhHolo:(im._zhHolo=im.parentElement.querySelector('.zhHolo'));if(!h){h=im._zhHolo=document.createElement('div');h.className='zhHolo';h.innerHTML='<div class="zhHoloG"><div class="zhHoloF"></div><div class="zhHoloD"></div></div><div class="zhHoloC"></div>';im.after(h);
    const t=performance.now();h.style.setProperty('--ad',-(t%2600)+'ms');h.style.setProperty('--fd',-(t%4000)+'ms');}
  const foe=!!e&&e.team!==ME&&!(typeof ally==='function'&&ally(e.team,ME));
  const isLdr=!!e&&e.kind==='cleric',fac=isLdr?(e.ofac||(G.teams&&G.teams[e.team]&&G.teams[e.team].fac)||''):'';
  const hasPort=isLdr&&typeof CAMEO_IMG==='object'&&!!CAMEO_IMG.pick('ayatollah',false,fac);
  const portRdy=hasPort&&CAMEO_IMG.ready();
  const cl=portRdy?'CMD':(e&&e.isB?'BLD':(e&&e.s?String((e.s.uav?'uav':e.s.cls)||e.s.dom||'unit').toUpperCase():'')),hp=e&&e.s?Math.round(100*Math.max(0,e.hp)/(e.max||1))+'%':'';
  const sig=im.src+'|'+(foe?1:0)+'|'+cl+'|'+hp+'|'+(portRdy?fac:'');if(h._sig===sig)return;h._sig=sig;
  if(hasPort&&!portRdy)CAMEO_IMG.defer(h,()=>{h._sig='';zhHolo();});
  if(h.classList.contains('ldr')!==portRdy)h.classList.toggle('ldr',portRdy);
  if(portRdy){
    let cv=h.querySelector('.zhHoloP');if(!cv){cv=document.createElement('canvas');cv.className='zhHoloP';cv.width=144;cv.height=112;h.insertBefore(cv,h.lastChild);}
    if(h.dataset.pfac!==fac){h.dataset.pfac=fac;try{const cx=cv.getContext('2d');cx.clearRect(0,0,144,112);CAMEO_IMG.drawPortrait(cx,fac,144,112,{vignette:true});}catch(_){}}
  }else{
    const m='url("'+im.src+'")';if(h.dataset.src!==im.src){h.dataset.src=im.src;h.style.setProperty('--m',m);}
  }
  if(h.classList.contains('foe')!==foe)h.classList.toggle('foe',foe);
  const c=h.lastChild;if(e&&e.s){if(c.dataset.l!==cl)c.dataset.l=cl;if(c.dataset.r!==hp)c.dataset.r=hp;}}
if(typeof updateUI==='function'){const _hU=updateUI;updateUI=function(){_hU.apply(this,arguments);try{zhHolo();}catch(e){}};}
/* ICONS FOR UPGRADES AND POWERS (Abdullah 2026-11-14 21:39 "make sure every button has an icon that makes sense"): each upgrade / power picture
   button gets a line icon chosen from what it does (its name + the building it comes from), drawn inline from the one icon table
   ICON_SVG (08-ui) so nothing flickers; set once per button. */
{const S=(b,c)=>"<svg viewBox='0 0 48 48' fill='none' stroke='"+c+"' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'>"+b+"</svg>";
 Object.assign(ICON_SVG,{
  armor:S("<path d='M24 5l15 5v11c0 10-6.5 17-15 22C15.5 38 9 31 9 21V10z'/><path d='M15 18h18M15 25h18M17 32h14'/>",'#9fc6e0'),
  missile:S("<path d='M30 6c6 0 12 6 12 12L22 38l-12-12z'/><path d='M14 30l-6 10 10-6'/><circle cx='31' cy='17' r='3'/>",'#ff8a5a'),
  radar:S("<path d='M10 38a20 20 0 0 1 0-28'/><path d='M16 32a12 12 0 0 1 0-16'/><circle cx='24' cy='24' r='3'/><path d='M24 24l16-10'/><path d='M38 30a20 20 0 0 1-6 8'/>",'#7fe0d0'),
  drone:S("<circle cx='10' cy='12' r='5'/><circle cx='38' cy='12' r='5'/><circle cx='10' cy='36' r='5'/><circle cx='38' cy='36' r='5'/><path d='M14 16l6 6M34 16l-6 6M14 32l6-6M34 32l-6-6'/><rect x='19' y='19' width='10' height='10' rx='2'/>",'#c9a6ff'),
  rifle:S("<path d='M4 26h30l8-4v6l-8 2H20l-4 8h-6l3-8H4z'/><path d='M22 26v-4h6'/>",'#d8e6a0'),
  tank:S("<path d='M6 30h36l-4 8H10z'/><path d='M12 30v-8h20v8'/><path d='M32 24h12'/><circle cx='14' cy='34' r='1.5'/><circle cx='24' cy='34' r='1.5'/><circle cx='34' cy='34' r='1.5'/>",'#c6d48a'),
  plane:S("<path d='M24 4c2 0 3 3 3 6v10l15 8v4l-15-4v8l5 4v3l-8-2-8 2v-3l5-4v-8L6 32v-4l15-8V10c0-3 1-6 3-6z'/>",'#9fd8ff'),
  ship:S("<path d='M4 30h40l-6 10H10z'/><path d='M14 30v-8h16v8'/><path d='M22 22v-8M22 14h8'/>",'#8fbfe8'),
  shell:S("<path d='M20 40V18c0-6 4-12 4-12s4 6 4 12v22z'/><path d='M18 40h12M20 26h8'/><path d='M10 40V28c0-4 2-7 2-7s2 3 2 7v12M34 40V28c0-4 2-7 2-7s2 3 2 7v12'/>",'#ffc04a'),
  camo:S("<path d='M4 24s8-12 20-12 20 12 20 12-8 12-20 12S4 24 4 24z'/><circle cx='24' cy='24' r='5'/><path d='M8 40L40 8'/>",'#a8c890'),
  eye:S("<path d='M4 24s8-12 20-12 20 12 20 12-8 12-20 12S4 24 4 24z'/><circle cx='24' cy='24' r='6'/><circle cx='24' cy='24' r='2' fill='#9fe6ff'/>",'#9fe6ff'),
  para:S("<path d='M6 20a18 14 0 0 1 36 0z'/><path d='M6 20l18 16 18-16M16 20l8 16M32 20l-8 16'/><circle cx='24' cy='40' r='3'/>",'#e0e6ee'),
  cash:S("<circle cx='24' cy='24' r='17'/><path d='M30 17c-2-2-4-3-7-3-4 0-7 2-7 5s3 4 7 5 8 2 8 5-3 5-8 5c-3 0-6-1-8-3M24 10v28'/>",'#f2cb5c'),
  star:S("<path d='M24 5l5.5 12 13 1.5-9.8 8.8 2.8 12.7L24 33.5 12.5 40l2.8-12.7L5.5 18.5l13-1.5z'/>",'#f2cb5c'),
  crate:S("<path d='M8 16l16-8 16 8v18l-16 8-16-8z'/><path d='M8 16l16 8 16-8M24 24v18'/>",'#e8d48a'),
  medic:S("<rect x='8' y='8' width='32' height='32' rx='6'/><path d='M24 15v18M15 24h18'/>",'#ff7a7a'),
  bolt:S("<path d='M27 4L10 27h12l-3 17 19-25H26z'/>",'#ffe066')
 });}
const ICON_RULES=[[/armou?r|plate|vest|kevlar|reactive|composite|chobham|kontakt|merkava|karrar|rudra|kavach|altay|chonma|al-khalid|body/i,'armor'],
 [/drone|fpv|bayraktar|sea baby|swarm/i,'drone'],[/radar|awacs|aegis|netra|kasta|pine|kalkan|iron dome|patriot|pantsir|datalink|network|starlink|electronic|jamm|krasukha|koral|spectra|countermeasure|firewall|sniper pod|avionics|fire control/i,'radar'],
 [/missile|rocket|grad|kalibr|brahmos|babur|hwasong|phoenix|meteor|astra|storm shadow|kh-38|phl|tariq|bomb|jdam|spice|guidance/i,'missile'],
 [/artiller|gun crew|munition|sabot|round|barrage|shell|koksan|ramses|mortar/i,'shell'],[/camouflag|stealth|hidden|passive|conceal/i,'camo'],
 [/spoils|bounty|cash|money|revenue/i,'cash'],[/logistic|supply|trade|railway|convoy|corridor|revenue|contract|industry|route|tunnel|chaebol|spoils|bounty|cash|money|aramco|free zone|grain|qat/i,'crate'],
 [/medic|hospital|heal|field aid/i,'medic'],[/watch|lookout|recon|reveal/i,'eye'],[/fortif|position|frontier|lookout|bunker|mountain/i,'wall'],[/para|drop|airborne|fighters/i,'para'],
 [/reveal|watch|recon|spy|eye|scan|sweep|intel/i,'eye'],[/repair|maintenance/i,'fix'],[/air ?strike|sortie|strike|bomber/i,'plane'],[/power|generator|grid/i,'bolt']];
const ICON_BY_AT={barracks:'rifle',factory:'tank',airfield:'plane',shipyard:'ship',hq:'star',uplink:'missile'};
const ICON_POW=[[/para|drop|fighters|reinforce|airborne/i,'para'],[/reveal|watch|recon|spy|eye|scan|sweep|intel/i,'eye']];
function zhIconFor(nm,at,tab){if(tab==='pow')for(const [re,k] of ICON_POW)if(re.test(nm))return k;for(const [re,k] of ICON_RULES)if(re.test(nm))return k;return tab==='pow'?'star':ICON_BY_AT[at]||'star';}
function zhIcons(){const pn=$('panel');if(!pn||(pn._zhIcCnt===pn.childElementCount&&pn._zhIcFirst===pn.firstElementChild&&pn._zhIcLast===pn.lastElementChild))return;for(const b of pn.querySelectorAll('.btn[data-tab="upg"]:not([data-ic]):not(.zhL),.btn[data-tab="pow"]:not([data-ic])')){
  const n=b.querySelector('.n'),nm=(n&&n.textContent||b.dataset.nm||'').replace(/^[▲\s]+/,''),k=zhIconFor(nm,b.dataset.from||((UPG||{})[String(b.id).replace(/^g_/,'')]||{}).at,b.dataset.tab);
  b.dataset.ic=k;const i=document.createElement('i');i.className='zhIc';i.innerHTML=ICON_SVG[k]||ICON_SVG.star;b.prepend(i);}pn._zhIcCnt=pn.childElementCount;pn._zhIcFirst=pn.firstElementChild;pn._zhIcLast=pn.lastElementChild;}
{const st=document.createElement('style');st.textContent=`html body #side #panel .btn[data-ic]::before{content:none!important}
html body #side #panel .btn>.zhIc,html body #side #panel .btn>i.ic{position:absolute!important;left:0!important;right:0!important;top:7%!important;margin:auto!important;width:42%!important;height:46%!important;display:flex!important;align-items:center!important;justify-content:center!important;pointer-events:none;filter:drop-shadow(0 0 4px rgba(0,0,0,.85))}
html body #side #panel .btn>.zhIc svg,html body #side #panel .btn>i.ic svg{display:block!important;width:100%!important;height:100%!important}`;document.head.appendChild(st);}
if(typeof updateUI==='function'){const _iU=updateUI;updateUI=function(){_iU.apply(this,arguments);try{zhIcons();}catch(e){}};}

/* STRIKE ON THE LEFT RAIL:
   one rail button above the generals' powers, shown immediately once your Strike Center / Mountain Rocket Silo finishes building;
   it fills up as the Strike charges, glows when READY, one click arms it, then right-click the target (left-click or Esc cancels). */
/* the ready column sits in the top-left corner (clear of the right-side Test range panel) */
function qpPlace(){const Q=document.getElementById('qpow');if(Q&&Q.style.right)Q.style.right='';}
function qpStrike(){const Q=document.getElementById('qpow'),sb=$('supbtn');if(!Q)return;qpPlace();let b=document.getElementById('qpStrike'),sc=(Q._sc&&Q._sc.isConnected)?Q._sc:(Q._sc=Q.querySelector('.qstr'));
  const TT=G&&G.teams&&G.teams[ME],_bl=(G&&(G.vsB||G.ents))||[];let own=false;if(TT&&TT.sup&&!G.over)for(let i=0;i<_bl.length;i++){const e=_bl[i];if(e.isB&&e.team===ME&&!e.dead&&e.kind==='uplink'&&e.built>=1){own=true;break;}}
  const sRdy=own&&(TT.charge||0)>=TT.sup.charge;
  if(!own){if(b&&!b.hidden)b.hidden=true;if(sc&&!sc.hidden)sc.hidden=true;const qc=(Q._qc&&Q._qc.isConnected)?Q._qc:(Q._qc=Q.querySelector('.qcol'));if(qc&&!qc.children.length&&!Q.hidden)Q.hidden=true;return;}
  if(!b){b=document.createElement('button');b.id='qpStrike';b.type='button';b.innerHTML='<div class="qf"></div>'+(ICON_SVG.missile||'')+'<span class="qc"></span>';b.onclick=()=>{const T0=G&&G.teams&&G.teams[ME];if(!T0||!T0.sup||(T0.charge||0)<T0.sup.charge)return;G.place=null;G.uaim=null;G.amove=false;G.defm=false;G.lgM=null;G._supDrag=null;G.aim='sup';try{sfxUI(620);}catch(_){}try{updateUI();}catch(_){}};
    if(!sc){sc=document.createElement('div');sc.className='qstr';Q.insertBefore(sc,Q.firstChild);Q._sc=sc;}sc.append(b);}
  Q.hidden=false;if(sc)sc.hidden=false;b.hidden=false;const T=G.teams[ME],nm=(T&&T.sup&&T.sup.name)||(($('supname')||{}).textContent||'Strike'),st=(($('supt')||{}).textContent||''),c=T&&T.sup&&T.sup.charge?Math.min(1,(T.charge||0)/T.sup.charge):1,rdy=sRdy,k=nm+st+rdy+(G.aim==='sup')+Math.round(c*40);
  if(b.dataset.k===k)return;b.dataset.k=k;b.disabled=!rdy;b.title=nm+(st?' - '+st:'')+(rdy?' - click, then right-click the target':'');b.setAttribute('aria-label',nm);
  b.className=(G.aim==='sup'?'arm ':'')+(rdy?'rdy':'chg');const f=b.querySelector('.qf');f.style.background=c<1?'conic-gradient(rgba(0,0,0,.68) '+Math.round(360*(1-c))+'deg,transparent 0)':'none';b.querySelector('.qc').textContent=rdy?'READY':Math.round(c*100)+'%';}
{const st=document.createElement('style');st.textContent=`#qpow .qstr{display:flex;flex-direction:column;gap:6px}
#qpStrike{pointer-events:auto;position:relative;overflow:hidden;width:56px;height:56px;padding:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:6px;border:1px solid #c97a3a;background:linear-gradient(160deg,#3a2418,#1a100a);color:#ffb07a;cursor:pointer}
#qpStrike:disabled{opacity:.82;cursor:default}
#qpStrike svg{width:30px;height:30px;position:relative;margin-top:-6px;pointer-events:none}#qpStrike .qf{position:absolute;inset:0;pointer-events:none}
#qpStrike .qc{position:absolute;bottom:2px;left:0;right:0;text-align:center;font:800 9px/1 system-ui,sans-serif;letter-spacing:.05em;color:#ffd9b0;pointer-events:none}
#qpStrike.rdy{border-color:#ffd23a;box-shadow:0 0 10px rgba(255,160,60,.7)}#qpStrike.arm{border-color:#ea5a40;background:linear-gradient(160deg,#7a2a1c,#4a1a12)}`;document.head.appendChild(st);}
if(typeof updateUI==='function'){const _sU=updateUI;updateUI=function(){_sU.apply(this,arguments);try{qpStrike();}catch(e){}};}

{const st=document.createElement('style');st.textContent='#zhPow .zp .znx{display:block;color:#9fd0ff;font-size:12px;margin-top:2px}#zhPow .zp .zup{display:block;font-style:normal;color:#ffd23a;font-weight:700;font-size:12px;margin-top:2px}';document.head.appendChild(st);}

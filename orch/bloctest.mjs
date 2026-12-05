// Blocs (Abdullah 2026-12-04): headless check of the doctrine branch and the four same-bloc passives. Run: node orch/bloctest.mjs -> "BLOC PASS"
import { makeSim } from './headless.mjs';
const { W } = makeSim();
let bad = 0; const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) bad++; };
const ev = s => W.ev(s);
const start = (facs, tm) => { W.start({ seed: 7, facs, map: 'strait', tm }); ev('for(const T of G.teams)T.ai=null'); W.step(0.2); };
const near = 'const H=G.ents.find(e=>e.isB&&e.team===0),X=H.x+60,Y=H.y+60;';

// 1) doctrine branch: right bloc only, steps in order
start(['RS', 'OB', 'US', 'GB'], [0, 0, 1, 1]);
ok(ev("upgList('RS').includes('blres1')&&upgList('OB').includes('blres3')&&!upgList('GB').some(k=>UPG[k].bloc)&&upgList('US').includes('blwst2')"), 'bloc upgrades listed only for bloc nations');
ok(ev("blocMask(0)===2&&blocMask(1)===1&&blocMask(2)===0&&blocMask(3)===0"), 'bloc link: RS+OB linked, US alone (GB has no bloc)');
ok(ev("G.teams[0].credits=99999;!startResearch(0,'blres2')&&!startResearch(0,'blwst1')&&startResearch(0,'blres1')"), 'step 2 needs step 1; other blocs refused');

// 2a) Hamas has real tunnels; a Hezbollah unit goes into its own tunnel and comes out of an allied Hamas tunnel
ok(ev("FACTIONS.OB.tunnels&&!FACTIONS.OB.post&&!upgList('OB').includes('gpr')"), 'Hamas has a tunnel network (and no Ground-Penetrating Radar)');
ok(ev(near + "const t=addBld(0,'tunnel',X,Y,1),h=addBld(1,'tunnel',X+600,Y,1);G._h=h;const u=addUnit(0,'inf',X+30,Y);G._v=u;act(0,{t:'tun',ids:[u.id],tid:t.id});!isPost(h)"), 'Hamas tunnel is a real tunnel, not a firing post');
W.step(4);
ev("act(0,{t:'unl',tid:G._h.id,pool:1})");
ok(ev("!G._v.inTun&&Math.hypot(G._v.x-G._h.x,G._v.y-G._h.y)<120"), 'Hezbollah unit came out of the allied Hamas tunnel');
// 2b) RES linked tunnels with a firing-post nation: Iraqi (RV) unit goes into Hezbollah's tunnel and comes out of RV's hidden firing post
start(['RS', 'RV', 'US', 'IL'], [0, 0, 1, 1]);
ok(ev(near + "const t=addBld(0,'tunnel',X,Y,1),p=addBld(1,'tunnel',X+500,Y,1);G._t=t;G._p=p;const u=addUnit(1,'inf',X+30,Y);G._u=u;act(1,{t:'tun',ids:[u.id],tid:t.id});!!isPost(p)&&u.order&&u.order.type==='enter'"), 'RV can order units into an allied Hezbollah tunnel');
W.step(4);
ok(ev("G._u.inTun&&G.teams[1].tun.includes(G._u)"), 'unit is inside the shared tunnel pool');
W.step(2);
ok(ev("G.teams[1].tun.length===1"), 'pool kept alive by the ally\'s tunnel (RV has no tunnel of its own)');
ev("act(1,{t:'unl',tid:G._p.id,pool:1})");
ok(ev("!G._u.inTun&&Math.hypot(G._u.x-G._p.x,G._u.y-G._p.y)<120"), 'unit came out at the allied-network exit (RV firing post)');
ok(ev("!tunLinkEnter(2,G._t)&&!tunLinkExit(2,G._t)"), 'enemies cannot use the linked network');

// 3) EUR shared artillery spotting
start(['RU', 'CN', 'US', 'IL'], [0, 0, 1, 1]);
ok(ev(near + "const a=addUnit(0,'arty',X,Y),e=addUnit(2,'tank',X+500,Y);a.target=e;G._a=a;G._e=e;buildHash();const r0=rngOf(a);G._r0=r0;addUnit(1,'recon',X+520,Y+20);buildHash();G.t+=.01;rngOf(a)/r0>1.24"), 'ally recon marks the target: artillery +25% range');
ok(ev("const d0=dmgOut(G._a);G._a.target=null;const d1=dmgOut(G._a);G._a.target=G._e;d0/d1>1.14"), 'marked target: artillery +15% damage');

// 4) WST shared radar + interceptor reach
start(['US', 'IL', 'RU', 'CN'], [0, 0, 1, 1]);
ok(ev(near + "const s=addBld(0,'sam',X,Y,1);const j=addUnit(2,'jet',X+800,Y);G._j=j;G._fmQ=-1;fmTick(0);updateVis();j.vs[0]&&j.vs[1]&&s.nwT>G.t"), 'enemy jet 800 m from a US SAM is seen by US and Israel; SAM cued');
start(['US', 'GB', 'RU', 'CN'], [0, 0, 1, 1]);
ok(ev(near + "addBld(0,'sam',X,Y,1);const j=addUnit(2,'jet',X+800,Y);G._fmQ=-1;fmTick(0);updateVis();!j.vs[0]"), 'no bloc ally: no shared radar');

// 5) MEC joint air defence across teams
start(['TR', 'PK', 'US', 'IL'], [0, 0, 1, 1]);
ok(ev(near + "const a=addBld(0,'sam',X,Y,1),b=addBld(1,'sam',X+200,Y,1);G._fmQ=-1;fmTick(0);a.iadsT>G.t&&b.iadsT>G.t"), 'Turkish and Pakistani SAM sites link across teams (+10% range)');
start(['TR', 'GB', 'US', 'IL'], [0, 0, 1, 1]);
ok(ev(near + "const a=addBld(0,'sam',X,Y,1),b=addBld(1,'sam',X+200,Y,1);G._fmQ=-1;fmTick(0);!(a.iadsT>G.t)"), 'no Mecca ally: no cross-team link');

console.log(bad ? `BLOC FAIL (${bad})` : 'BLOC PASS');
process.exit(bad ? 1 : 0);

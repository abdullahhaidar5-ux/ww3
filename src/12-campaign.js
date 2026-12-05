// ===== 12-campaign: single-player mini-campaign for the Shia factions (IR, RS, DW) =====
// Six scripted missions (five polished + the Iraqi marshes one) on the real simulation and the existing maps. Scripting runs on the host of a single-player
// battle only (MODE 'single'); skirmish and online play never touch this. Randomness is a seeded mulberry (c.R).
// Fiction: the opposing side is always a generic "coalition" - no real people or real recent events are depicted.
const CAMP_KEY='ww3camp1',CAMP_DIFF=['Easy','Medium','Hard'],CAMP_MUL=[.7,1,1.4];
function campLoad(){try{return JSON.parse(localStorage.getItem(CAMP_KEY))||{};}catch(e){return {};}}
function campStore(id,diff,t){try{const s=campLoad();const r=s[id]||(s[id]={});const k=CAMP_DIFF[diff];if(!r[k]||t<r[k])r[k]=Math.round(t);localStorage.setItem(CAMP_KEY,JSON.stringify(s));}catch(e){}}

// ---------- helpers (all deterministic given the seed) ----------
const CH={
  ax(){const P=BASES[0],E=BASES[1];return{P,E,dx:E[0]-P[0],dy:E[1]-P[1]};},
  // a point along the line from our base (t=0) to the far base (t=1), o = sideways offset in world units
  pt(t,o,dom){const a=CH.ax(),L=Math.hypot(a.dx,a.dy)||1;let x=a.P[0]+a.dx*t-a.dy/L*(o||0),y=a.P[1]+a.dy*t+a.dx/L*(o||0);x=Math.max(60,Math.min(MAPW-60,x));y=Math.max(60,Math.min(MAPH-60,y));return nearestPassXY(dom||'ground',x,y)||[x,y];},
  has(fac,k){try{return !!stats(fac,k);}catch(e){return false;}},
  unit(team,kind,x,y){const f=G.teams[team].fac;if(!CH.has(f,kind))kind='inf';const p=nearestPassXY(stats(f,kind).dom||'ground',x,y)||[x,y];const u=addUnit(team,kind,p[0],p[1]);const c=G.camp;if(c&&c.ehp&&team===G.teams.length-1&&u)u.hp=u.max=Math.round(u.max*c.ehp);return u;},
  units(team,kind,n,x,y,spread){const c=G.camp,out=[];n=Math.max(0,Math.round(n));for(let i=0;i<n;i++)out.push(CH.unit(team,kind,x+(c.R()-.5)*2*(spread||60),y+(c.R()-.5)*2*(spread||60)));return out;},
  bld(team,kind,x,y){const f=G.teams[team].fac;if(kind!=='hq'&&!bldAllowed(f,kind))return null;for(let k=0;k<120;k++){const r=k*7,a=k*2.4,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;if(k===0||validSpot(team,kind,px,py))return addBld(team,kind,px,py,true);}return null;},
  base(team,x,y){const hq=CH.bld(team,'hq',x,y);if(!hq)return null;CH.unit(team,'harv',hq.x+120,hq.y+40);CH.unit(team,'dozer',hq.x+90,hq.y-100);return hq;},
  go(team,us,x,y,amove){us=us.filter(u=>u&&!u.dead);if(us.length)act(team,{t:'go',ids:us.map(u=>u.id),x,y,mode:amove?'amove':'move'});},
  alive(a){return a.filter(u=>u&&!u.dead);},
  combat(team){let n=0;for(const e of G.ents)if(e.team===team&&!e.dead&&!e.isB&&e.kind!=='harv'&&e.kind!=='dozer')n++;return n;},
  count(team,kind){let n=0;for(const e of G.ents)if(e.team===team&&!e.dead&&(kind==null||e.kind===kind))n++;return n;},
  blds(team){return G.ents.filter(e=>e.team===team&&e.isB&&!e.dead);},
  near(team,x,y,r){let n=0;for(const e of G.ents)if(e.team===team&&!e.dead&&!e.isB&&Math.hypot(e.x-x,e.y-y)<r)n++;return n;},
  say(m,k){try{log(0,m,k||'g');}catch(e){}},
  enemyName(team,name){const T=G.teams[team];T.F=Object.assign(Object.create(Object.getPrototypeOf(T.F)),T.F,{name});},
  tag(us,name,hp){for(const u of us){u.s=Object.assign({},u.s,{name});if(hp){u.hp=u.max=hp;}}},
  // on-screen objective update: a banner in the middle of the top of the screen (campBanner toast) plus the radio feed line
  flash(m,k){const c=G.camp;if(c)c.flash={m,t:c.t,k:k||'g'};CH.say(m,k||'g');},
  // a short radio line in the nation's own language, with the English beside it
  radio(who,line,en,k){CH.say('Radio, '+who+': "'+line+'" ('+en+')',k||'g');},
  // garrisonable civilian buildings (G.civ rows) within r of a point
  civs(x,y,r){return (G.civ||[]).filter(k=>!k.dead&&Math.hypot(k.x-x,k.y-y)<r);},
  // the densest cluster of houses within span of a point: the village centre {x,y,n}
  village(x,y,span){let best=null,bn=-1;for(const k of (G.civ||[])){if(k.dead||Math.hypot(k.x-x,k.y-y)>span)continue;const n=CH.civs(k.x,k.y,240).length;if(n>bn){bn=n;best=k;}}return best?{x:best.x,y:best.y,n:bn}:{x,y,n:0};},
  garrison(u,k){if(u&&!u.dead&&k){u.order={type:'garrison',ci:k.i,x:k.x,y:k.y};u.path=null;}},
  // a capturable supply depot = one oil derrick row (the one capture system of the sim: infantry stand beside it ~6 s; it pays its owner and, when the ammo rule lands, resupplies)
  depot(x,y,owner,name){const p=nearestPassXY('ground',x,y)||[x,y];const o={x:p[0],y:p[1],owner:owner==null?-1:owner,cp:new Array(G.teams.length).fill(0),inc:0,dep:name||'Supply depot'};o.i=G.oil.length;o.hp=o.max=OIL_HP;o.dead=false;o.burn=0;o.rep=0;G.oil.push(o);o.tg=oilTarget(o);o.tg.s={name:name||'Supply depot',armor:'bld'};return o;}
};

// ---------- the six missions (5 polished + the Iraqi marshes mission) ----------
// Every mission: a plain briefing, objectives that update on screen (banner + radio line), a depot (capturable derrick) where it fits,
// emplacements ("Defense Gun") for dug-in positions, and Easy / Medium / Hard through c.mul. Radio lines are in the nation's own language + English.
const CAMPAIGN=[
{id:'pass',n:1,title:'Hold the Pass',sub:'Hezbollah · Ridge defense in the southern hills',fac:'RS',enemy:'FR',enemyName:'Invasion Force',map:'beqaa',min:'12-16 min',
 brief:['An invasion force is pushing up the only road into our valleys, below the limestone ridge. Our main columns are still six minutes away on the mountain tracks.','You hold the ridge above the road with a small garrison: riflemen, anti-tank teams, two tanks and three dug-in guns. A depot behind the ridge keeps the guns supplied - keep it ours.','Hold the ridge until the reinforcements arrive. Then do not let the enemy rest: take the fight back down the pass and destroy their forward base.'],
 obj:[['hold','Hold the ridge until reinforcements arrive'],['reinf','Reinforcements arrive'],['crush','Destroy the enemy forward base']],
 win:'The pass is ours. The valley is safe, and the road is closed to the invaders.',lose:'The ridge has fallen. The valley will have to be defended from the next line.',
 setup(c){const d=c.mul;c.T=360;const R=CH.pt(.2,0),F=CH.pt(.1,0);c.ridge=R;c.focus=R;G.teams[0].credits=400;
  CH.base(0,BASES[0][0],BASES[0][1]);const g=[];
  g.push(...CH.units(0,'inf',Math.round(14/Math.max(.8,d)+2),R[0],R[1],70),...CH.units(0,'at',4,R[0],R[1],50),...CH.units(0,'tank',2,R[0],R[1],50));
  for(const o of [-120,0,120]){const p=CH.pt(.23,o);CH.bld(0,'turret',p[0],p[1]);}c.garrison=g;
  const dp=CH.pt(.12,150);c.depot=CH.depot(dp[0],dp[1],0,'Ridge depot');
  CH.base(1,BASES[1][0],BASES[1][1]);const q=CH.pt(.86,0);for(const o of [-130,0,130]){const p=CH.pt(.8,o);CH.bld(1,'turret',p[0],p[1]);}CH.bld(1,'barracks',q[0],q[1]);
  G.teams[1].credits=500;c.wave=0;c.nextWave=25;c.armies=[];
  CH.say('Briefing: hold the ridge for '+campClock(c.T)+'. Dug-in guns cover the road; the depot behind you is yours while you stand near it.','g');},
 tick(c,dt){const d=c.mul;
  if(c.t<c.T+60&&c.t>=c.nextWave){c.nextWave+=Math.round(48/Math.max(.7,d)),c.wave++;const k=c.wave,s=CH.pt(.8,0);let us=[...CH.units(1,'inf',(5+k*1.6)*d,s[0],s[1],90),...CH.units(1,'at',1+k*.4*d,s[0],s[1],70)];if(k>=3)us.push(...CH.units(1,'tank',(k-1)*.7*d,s[0],s[1],70));if(k>=5)us.push(...CH.units(1,'arty',d>1?2:1,s[0],s[1],70));CH.go(1,us,c.ridge[0],c.ridge[1],true);
   if(k===1)CH.flash('Contact! First enemy column on the road below the ridge.','w');
   else if(k===3)CH.flash('Enemy armor is coming up the road. Keep the anti-tank teams behind the guns.','w');
   else if(k===5)CH.flash('Enemy artillery has arrived below the ridge.','w');
   else CH.say('Wave '+k+' is on the road.','w');}
  if(!c.o.reinf&&c.t>=c.T-60&&!c.warned){c.warned=1;CH.radio('Column leader','Thabbetu, ya shabab - dakika w nuss w mnuusal','Hold on, lads - one more minute and we are there','g');}
  if(!c.o.reinf&&c.t>=c.T){c.o.hold=c.o.reinf=true;const b=CH.pt(.02,0);const r=[...CH.units(0,'inf',10,b[0],b[1],90),...CH.units(0,'tank',5,b[0],b[1],90),...CH.units(0,'at',3,b[0],b[1],60),...CH.units(0,'arty',2,b[0],b[1],60)];CH.go(0,r,c.ridge[0],c.ridge[1],true);CH.flash('Reinforcements have arrived on the mountain track! Counter-attack - drive them off the pass.','g');G.teams[0].credits+=1500;}
  if(c.depot&&c.depot.owner!==0&&!c.depotLost){c.depotLost=1;CH.flash('The ridge depot was taken. Retake it with infantry.','bad');}
  if(c.depot&&c.depot.owner===0)c.depotLost=0;
  if(c.o.reinf&&!c.o.crush&&CH.blds(1).length===0)c.o.crush=true;
  if(c.o.crush)c.win();
  else if(!c.o.reinf&&c.t>5&&CH.combat(0)===0)c.lose('Every defender on the ridge has fallen.');
  else if(!CH.blds(0).some(b=>b.kind==='hq')&&CH.combat(0)===0)c.lose('Headquarters and garrison are gone.');
  c.status=c.o.reinf?(c.o.crush?null:'Enemy base buildings left: '+CH.blds(1).length):'Reinforcements in '+campClock(c.T-c.t)+' · wave '+c.wave;}},

{id:'supply',n:2,title:'Supply Run',sub:'Ansarallah · Convoy escort across the highlands',fac:'DW',enemy:'US',enemyName:'Siege Force',map:'tihama',min:'12-18 min',
 brief:['A highland town is surrounded. Its people have food for days, not weeks, and the road in is held by irregulars and raiders of the besieging force.','Six supply trucks are loaded at your depot. Escort them up through the wadis to the town. Expect ambushes from the ridges and the dry riverbeds - they will hit the trucks first.','At least four trucks must reach the town. An old cistern depot sits at the halfway ridge: take it for water and money. Scout ahead, keep the escort close, and do not drive blind into the narrows.'],
 obj:[['half','Cross the highlands to the halfway ridge'],['depot','Take the cistern depot at the ridge (optional)'],['clear','Break the siege line around the town'],['deliver','Deliver at least 4 of 6 trucks to the town']],
 win:'The convoy has reached the town. The siege is broken and the people eat tonight.',lose:'The convoy is lost. The town is on its own.',
 setup(c){const d=c.mul;const B=BASES[0];G.teams[0].credits=600;CH.base(0,B[0],B[1]);const s=CH.pt(.07,0);c.focus=s;
  const esc=[...CH.units(0,'inf',8,s[0],s[1],110),...CH.units(0,'tank',4,s[0],s[1],110),...CH.units(0,'at',2,s[0],s[1],70),...CH.units(0,'aa',1,s[0],s[1],70)];
  c.trucks=CH.units(0,'dozer',6,s[0]-60,s[1]+30,60);CH.tag(c.trucks,'Supply Truck',420);
  const town=CH.pt(.86,0);c.town=town;c.half=CH.pt(.5,0);const dp=CH.pt(.5,170);c.depot=CH.depot(dp[0],dp[1],-1,'Cistern depot');
  for(const o of [-90,90]){const p=CH.pt(.88,o);CH.bld(0,'turret',p[0],p[1]);}CH.units(0,'inf',4,town[0],town[1],60);
  CH.base(1,BASES[1][0],BASES[1][1]);G.teams[1].credits=300;
  c.siege=[];for(const o of [-200,-80,80,200]){const p=CH.pt(.77,o);c.siege.push(...CH.units(1,'inf',Math.round(4*d),p[0],p[1],60),...CH.units(1,'tank',Math.round(1*d),p[0],p[1],60));}
  for(const o of [-170,120]){const p=CH.pt(.8,o);CH.bld(1,'turret',p[0],p[1]);}
  c.amb=[];for(const [t,o] of [[.26,300],[.4,-320],[.6,290],[.68,-260]]){const p=CH.pt(t,o);c.amb.push({t,pos:p,fired:false,us:[...CH.units(1,'inf',Math.round(5*d),p[0],p[1],50),...CH.units(1,'at',Math.round(2*d),p[0],p[1],40),...(t>.5?CH.units(1,'tank',Math.round(1*d),p[0],p[1],40):[])]});}
  CH.say('Briefing: six trucks, four must arrive. Ambushes wait on both sides of the road.','g');},
 tick(c,dt){const tr=CH.alive(c.trucks);
  for(const a of c.amb){if(a.fired)continue;let hit=null;for(const u of tr){if(Math.hypot(u.x-a.pos[0],u.y-a.pos[1])<420){hit=u;break;}}if(hit){a.fired=true;CH.go(1,a.us,hit.x,hit.y,true);CH.flash('Ambush! Raiders are coming down from the ridge.','w');CH.radio('Lead truck','Kameen! Min el-wadi!','Ambush! From the wadi!','w');
    if(a.t>.5){const b=CH.pt(a.t-.12,0),us=CH.units(1,'inf',Math.round(4*c.mul),b[0],b[1],50);CH.go(1,us,hit.x,hit.y,true);}}}
  if(!c.o.half&&tr.some(u=>Math.hypot(u.x-c.half[0],u.y-c.half[1])<260)){c.o.half=true;CH.flash('Halfway ridge passed. The besieged town is ahead.','g');}
  if(!c.o.depot&&c.depot.owner===0){c.o.depot=true;CH.flash('The cistern depot is ours: water and money for the last stretch.','g');}
  let got=0;for(const u of c.trucks){if(!u.dead&&Math.hypot(u.x-c.town[0],u.y-c.town[1])<190){if(!u.delivered)CH.say('A truck has reached the town ('+(got+1)+').','g');u.delivered=true;}if(u.delivered)got++;}
  c.status='Trucks delivered '+got+'/6 (need 4) · alive '+tr.length;
  if(!c.o.clear&&CH.alive(c.siege).length<=Math.round(2*c.mul)){c.o.clear=true;CH.flash('The siege line is broken. The town can open its gates.','g');}
  if(got>=4){c.o.deliver=true;c.win();}
  else if(tr.length+0<4&&got+tr.length<4)c.lose('Too many supply trucks were lost.');
  else if(CH.combat(0)===0&&tr.length&&got<4)c.lose('The escort is gone.');}},

{id:'fortress',n:3,title:'Mountain Fortress',sub:'Iran · Build and defend in the Zagros',fac:'IR',enemy:'US',enemyName:'Coalition Task Force',map:'zagros',min:'14-18 min',
 brief:['Our command post sits in a mountain valley that the enemy must take to open the road to the plains. They will come in waves - infantry first, then armor, then everything they have. The Ayatollah is with the garrison; stay close to him and his sermon will steady your lines.','Build a Mountain Fortress: its rock-cut bunker is nearly immune to shells, and a garrison inside is safe from artillery. A field depot beside the command post pays you while you hold it.','Hold headquarters until the relief columns arrive. Late in the battle the enemy will send bunker-buster aircraft against the Fortress - you get a warning; take the garrison out in time.'],
 obj:[['fort','Build the Mountain Fortress'],['hold','Hold headquarters until relief arrives'],['bb','Survive the bunker-buster strikes']],
 win:'Relief columns have arrived. The valley held.',lose:'Headquarters has fallen. The valley is lost.',
 setup(c){const B=BASES[0];G.teams[0].credits=Math.round(7000/Math.max(.85,c.mul));c.T=720;c.focus=[B[0],B[1]];const hq=CH.base(0,B[0],B[1]);CH.unit(0,'dozer',B[0]+60,B[1]+110);
  for(const k of ['barracks','factory']){const p=sbSpot(0,k,hq,170,360);if(p)addBld(0,k,p[0],p[1],true);}
  CH.units(0,'inf',8,B[0]+160,B[1],90);CH.units(0,'at',3,B[0]+160,B[1],60);for(const o of [-150,150]){const p=CH.pt(.1,o);CH.bld(0,'turret',p[0],p[1]);}
  if(CH.has('IR','cleric'))c.ayatollah=CH.unit(0,'cleric',B[0]+90,B[1]+60);
  const dp=CH.pt(.06,260);c.depot=CH.depot(dp[0],dp[1],0,'Valley depot');
  CH.base(1,BASES[1][0],BASES[1][1]);G.teams[1].credits=0;c.wave=0;c.next=45;c.bb=[[500,525],[640,665]];c.bbDone=0;
  CH.say('Briefing: build the Mountain Fortress, hold '+campClock(c.T)+'. E and Shift+E use the Ayatollah.','g');},
 tick(c,dt){const d=c.mul,hq=CH.blds(0).find(b=>b.kind==='hq');
  if(c.t>=c.next&&c.t<c.T-30){c.wave++;c.next+=Math.round(62/Math.max(.75,d));const k=c.wave,s=CH.pt(.88,0);let us=[...CH.units(1,'inf',(5+k*1.7)*d,s[0],s[1],100)];if(k>=2)us.push(...CH.units(1,'at',k*.5*d,s[0],s[1],70));if(k>=3)us.push(...CH.units(1,'tank',(k-1)*.9*d,s[0],s[1],80));if(k>=7)us.push(...CH.units(1,'arty',2,s[0],s[1],70));if(k>=8)us.push(...CH.units(1,'heli',d>1?3:2,s[0],s[1],70));
   const T0=hq||{x:BASES[0][0],y:BASES[0][1]};CH.go(1,us,T0.x,T0.y,true);CH.flash('Wave '+k+': enemy column approaching from the plains.','w');
   if(k===1)CH.radio('Scout post','Dushman az jonub miyad - amade bāshid','The enemy comes from the south - be ready','w');}
  const fort=G.ents.find(e=>e.team===0&&e.kind==='fort'&&!e.dead&&e.built>=1);if(fort&&!c.o.fort){c.o.fort=true;CH.flash('The Mountain Fortress stands. Garrison it - a unit inside is safe from artillery.','g');}if(fort)c.fortSeen=true;
  for(let i=0;i<c.bb.length;i++){const w=c.bb[i];if(c.bbDone===i&&c.t>=w[0]&&!w.warn){w.warn=true;CH.flash('WARNING: bunker-buster aircraft inbound on the Fortress. Evacuate the garrison now!','bad');}
   if(c.bbDone===i&&c.t>=w[1]){c.bbDone++;const f=G.ents.find(e=>e.team===0&&e.kind==='fort'&&!e.dead);const tg=f||hq;if(tg){addStrike(tg.x,tg.y,3,POWERS.bb.r||150,1500,1,'bb');CH.say('Bunker-buster bombs falling!','bad');}}}
  if(c.bbDone>=c.bb.length&&c.t>c.bb[1][1]+8&&!c.o.bb){c.o.bb=true;CH.say('The air raids are over.','g');}
  if(c.t>=c.T&&hq){c.o.hold=true;c.win();}
  else if(!hq)c.lose('Headquarters was destroyed.');
  c.status=c.t<c.T?'Relief in '+campClock(c.T-c.t)+' · wave '+c.wave:null;}},

{id:'town',n:4,title:'Retake the Village',sub:'Hezbollah + Ansarallah · Fortified village',fac:'RS',ally:'DW',enemy:'FR',enemyName:'Occupation Force',map:'golan',min:'14-20 min',
 brief:['An occupation force has dug into a hill village at the crossroads. Its stone houses are held by infantry and anti-tank teams, with armor in the lanes and their own fuel depot at the far gate.','Hezbollah and Ansarallah fight side by side: our riflemen and mortars with their mobile technicals. The ally is controlled by its own commander - give it room and follow its lead on the flanks.','Clear the approach and the two flank lanes, take the village square, then recapture the fuel depot at the far gate. Put infantry into houses to hold ground you have taken - garrisoned riflemen are hard to dislodge. The enemy will counter-attack with reserves from the north.'],
 obj:[['z0','Clear the southern approach'],['z1','Clear the west lane'],['z2','Clear the east lane'],['z3','Take the village square'],['z4','Recapture the fuel depot at the far gate'],['gar','Garrison a house to hold ground'],['hold','Beat back the counter-attacks and hold the village']],
 win:'The village is free and the depot is ours again. Both flags fly over the square.',lose:'The assault has failed. Our columns fall back.',
 setup(c){const d=c.mul,B=BASES[0];const ap=CH.pt(.62,0);const V=CH.village(ap[0],ap[1],900),C=[V.x,V.y];c.village=V;
  const ang=Math.atan2(C[1]-B[1],C[0]-B[0]),nx=-Math.sin(ang),ny=Math.cos(ang),ux=Math.cos(ang),uy=Math.sin(ang);
  const Rt=290*WK;c.zr=Rt*.33;const zp=(f,s)=>{const x=C[0]-ux*Rt*f+nx*Rt*s,y=C[1]-uy*Rt*f+ny*Rt*s;return nearestPassXY('ground',x,y)||[x,y];};
  c.zones=[zp(.72,0),zp(.15,-.55),zp(.15,.55),[C[0],C[1]],zp(-.72,0)];c.focus=zp(1.3,0);
  G.teams[0].credits=1200;G.teams[1].credits=1000;c.ehp=1.7;
  CH.base(0,B[0],B[1]);const a=[B[0]+nx*420,B[1]+ny*420];CH.base(1,a[0],a[1]);
  const m0=zp(1.35,-.15),m1=zp(1.35,.35);
  c.me=[...CH.units(0,'inf',14,m0[0],m0[1],80),...CH.units(0,'at',4,m0[0],m0[1],60),...CH.units(0,'tank',2,m0[0],m0[1],60),...CH.units(0,'arty',2,m0[0],m0[1],50),...CH.units(0,'mortar',2,m0[0],m0[1],50)];
  c.ally=[...CH.units(1,'inf',12,m1[0],m1[1],80),...CH.units(1,'tank',4,m1[0],m1[1],60),...CH.units(1,'at',3,m1[0],m1[1],50)];
  c.depot=CH.depot(c.zones[4][0],c.zones[4][1],2,'Fuel depot');
  c.foe=[];c.zoneFoe=c.zones.map((p,i)=>{const us=[...CH.units(2,'inf',Math.round((12+i*2)*d),p[0],p[1],c.zr*.7),...CH.units(2,'at',Math.round(4*d),p[0],p[1],c.zr*.6),...(i>=2?CH.units(2,'tank',Math.round((i>=3?2.5:1)*d),p[0],p[1],c.zr*.5):[])];
   const ks=CH.civs(p[0],p[1],c.zr*1.2);if(ks.length)us.filter(u=>u.kind==='inf'||u.kind==='at').forEach((u,j)=>{if(j<ks.length*3)CH.garrison(u,ks[j%ks.length]);});
   if(i===3||i===4)for(const o of [-1,1]){const q=zp(i===3?0:-.72,o*.35);CH.bld(2,'turret',q[0],q[1]);}
   c.foe.push(...us);return us;});
  c.raid=[[110,.6],[220,.8],[330,1]];c.rd=[];c.done=[false,false,false,false,false];c.nextOrder=8;
  CH.say('Briefing: five fronts - three approaches, the square, the depot. Houses can be garrisoned.','g');},
 tick(c,dt){const d=c.mul;
  const gate=[()=>true,()=>c.done[0],()=>c.done[0],()=>c.done[1]&&c.done[2],()=>c.done[3]];
  const msg=['Southern approach clear. The lanes are open.','West lane clear.','East lane clear.','The village square is taken! Push on to the far gate.','The fuel depot is ours again!'];
  for(let i=0;i<5;i++){if(c.done[i]||!gate[i]())continue;const p=c.zones[i];const foes=CH.near(2,p[0],p[1],c.zr*1.15),mine=CH.near(0,p[0],p[1],c.zr*1.4)+CH.near(1,p[0],p[1],c.zr*1.4);if(foes<=2&&mine>0&&CH.alive(c.zoneFoe[i]).length<=Math.round(c.zoneFoe[i].length*.15)&&(i<4||c.depot.owner===0||c.depot.owner===1)){c.done[i]=true;c.o['z'+i]=true;CH.flash(msg[i],'g');if(i===3)CH.radio('Squad leader','Wasalna ya shabab, 3al-saaha!','We have arrived, lads - in the square!','g');}}
  if(!c.o.gar){for(const k of (G.civ||[]))if(k.occ&&k.occ.some(u=>u.team<2)){c.o.gar=true;CH.flash('House garrisoned - held ground is hard to dislodge.','g');break;}}
  for(const r of c.raid){if(!r.fired&&c.t>=r[0]){r.fired=true;const s=CH.pt(.96,0),us=[...CH.units(2,'inf',(10+r[1]*6)*d,s[0],s[1],90),...CH.units(2,'tank',(2+r[1]*3)*d,s[0],s[1],70)];c.foe.push(...us);c.rd.push(...us);const z=c.zones[c.done[3]?2:3];CH.go(2,us,z[0],z[1],true);CH.flash('Enemy reserves are counter-attacking from the north!','w');}}
  if(c.t>=c.nextOrder){c.nextOrder+=26;const k=c.done.findIndex(x=>!x);if(k>=0){const z=c.zones[k],o=(k%2?1:-1)*c.zr*.5;CH.go(1,c.ally,z[0]+o,z[1]-o,true);}
   if(c.t%104<26)CH.go(1,CH.units(1,'inf',4,CH.ax().P[0]+300,CH.ax().P[1]+300,60).concat(c.ally),c.zones[Math.max(0,k)][0],c.zones[Math.max(0,k)][1],true);}
  c.ally=CH.alive(c.ally);
  const left=c.done.filter(x=>!x).length;c.status=left?left+' objective'+(left>1?'s':'')+' left in the village':null;
  const raidsOn=!c.raid.every(r=>r.fired)||CH.alive(c.rd).length>Math.round(3*d);
  if(c.done.every(x=>x)&&!raidsOn){c.o.hold=true;c.win();}
  else if(c.done.every(x=>x)&&!c.o.hold)c.status='Hold the village - counter-attack '+c.raid.filter(r=>r.fired).length+'/3 · '+CH.alive(c.rd).length+' enemy left';
  else if(CH.combat(0)===0&&G.teams[0].credits<200)c.lose('Our assault force is spent.');
  else if(!CH.blds(0).some(b=>b.kind==='hq')&&CH.combat(0)===0)c.lose('Base and assault force lost.');}},

{id:'finale',n:5,title:'Combined Arms',sub:'Iran · Final assault on the Caspian coast',fac:'IR',enemy:'RU',enemyName:'Northern Group',map:'caspian',min:'14-20 min',
 brief:['This is the strike that ends the offensive. The enemy has dug a fortified base on the coast: air-defence sites on the approaches, armor in depth, a War Factory and a command post at the back.','You command a combined force: loitering drones, missile artillery, tanks, infantry and anti-air. The drones cannot fly while the enemy air-defence sites stand - take those out first with artillery and the ground force, then bring the drones in.','Break the air defenses, destroy the vehicle factory so the armor cannot be replaced, then destroy the headquarters. You have a field depot and a small base behind you for reinforcements.'],
 obj:[['sam','Destroy the enemy air-defence sites'],['fac','Destroy the vehicle factory'],['hq','Destroy the enemy headquarters']],
 win:'The enemy command post is rubble. The offensive is over.',lose:'The assault force is destroyed.',
 setup(c){const d=c.mul,B=BASES[0];G.teams[0].credits=3500;const s=CH.pt(.14,0);c.focus=s;CH.base(0,B[0],B[1]);
  const hq=G.ents.find(e=>e.team===0&&e.kind==='hq');for(const k of ['barracks','factory']){const p=sbSpot(0,k,hq,170,360);if(p)addBld(0,k,p[0],p[1],true);}
  CH.units(0,'drone',8,s[0],s[1],90);CH.units(0,'arty',5,s[0],s[1],90);CH.units(0,'tank',8,s[0],s[1],110);CH.units(0,'inf',12,s[0],s[1],110);CH.units(0,'at',4,s[0],s[1],70);CH.units(0,'aa',2,s[0],s[1],70);
  const dp=CH.pt(.3,200);c.depot=CH.depot(dp[0],dp[1],-1,'Forward depot');
  const E=BASES[1];const T=G.teams[1];T.credits=3000;CH.base(1,E[0],E[1]);const ehq=G.ents.find(e=>e.team===1&&e.kind==='hq');
  for(const k of ['barracks','factory']){const p=sbSpot(1,k,ehq,170,320);if(p)addBld(1,k,p[0],p[1],true);}
  for(const o of [-260,-90,90,260]){const p=CH.pt(.8,o);CH.bld(1,'turret',p[0],p[1]);}
  for(const o of [-200,0,200]){const p=CH.pt(.9,o);CH.bld(1,'sam',p[0],p[1]);}
  const q=CH.pt(.85,0);CH.units(1,'tank',Math.round(5*d),q[0],q[1],140);CH.units(1,'inf',Math.round(10*d),q[0],q[1],140);CH.units(1,'at',Math.round(4*d),q[0],q[1],100);CH.units(1,'aa',2,q[0],q[1],100);
  T.ai=mkAI(c.diff);CH.say('Briefing: air defenses first, then the factory, then the headquarters.','g');},
 tick(c,dt){const sam=CH.count(1,'sam'),fac=CH.count(1,'factory'),hq=CH.count(1,'hq');
  if(!c.o.sam&&sam===0){c.o.sam=true;CH.flash('Air defenses down - the drones have a free sky.','g');CH.radio('Drone team','Al-sama\' maftuha','The sky is open','g');}
  if(!c.o.fac&&fac===0){c.o.fac=true;CH.flash('The vehicle factory is rubble - no more armor for them.','g');}
  if(!c.o.hq&&hq===0)c.o.hq=true;
  c.status=c.o.hq?null:'Enemy: '+sam+' air-defence site'+(sam===1?'':'s')+' · '+fac+' factory · '+hq+' HQ';if(c.o.hq)c.win();
  else if(CH.combat(0)===0&&G.teams[0].credits<250)c.lose('The assault force is destroyed.');
  else if(!CH.blds(0).some(b=>b.kind==='hq')&&CH.combat(0)===0)c.lose('Base and force lost.');}},

{id:'marsh',n:6,title:'Bridgehead on the Euphrates',sub:"Kata'ib Hezbollah · River crossing in the southern marshes",fac:'RV',enemy:'GB',enemyName:'Southern Task Group',map:'euphrates',min:'16-22 min',
 brief:['The road to the shrine cities runs over the Euphrates. The far bank is held by a task group dug in among the reeds: emplacements at the bridge end, anti-tank teams in the marsh grass, and an ammunition dump behind them that feeds their guns.','Our volunteer brigades gather on the west bank with riflemen, anti-tank teams, tanks and mortars. Mortars and guns can cover the bridge from your side - use them before the infantry cross. Armor on a bridge is a target; send riflemen first.','Seize the far end of the bridge, capture the ammunition dump so our guns have supplies on the east bank, and then hold the bridgehead while the engineers bring the main column over. Expect hard counter-attacks along the causeway.'],
 obj:[['cross','Seize the east end of the bridge'],['dump','Capture the ammunition dump on the east bank'],['hold','Hold the bridgehead until the column crosses']],
 win:'The bridgehead held and the column is over the river. The road to the shrine cities is open.',lose:'The bridgehead is lost. The brigades fall back to the west bank.',
 setup(c){const d=c.mul,B=BASES[0],br=G.map.bridges||[];const mid=CH.pt(.5,0);let bg=null,bd=1e9;for(const b of br){const q=Math.hypot(b.x-mid[0],b.y-mid[1]);if(q<bd){bd=q;bg=b;}}
  if(!bg)bg={x:mid[0],y:mid[1],a:[mid[0]-160,mid[1]],b:[mid[0]+160,mid[1]]};
  const da=Math.hypot(bg.a[0]-B[0],bg.a[1]-B[1]),db=Math.hypot(bg.b[0]-B[0],bg.b[1]-B[1]);c.near=da<db?bg.a:bg.b;c.far=da<db?bg.b:bg.a;c.bridge=[bg.x,bg.y];
  const ex=c.far[0]-c.near[0],ey=c.far[1]-c.near[1],L=Math.hypot(ex,ey)||1,ux=ex/L,uy=ey/L,vx=-uy,vy=ux;const at=(f,s)=>{const x=c.far[0]+ux*f+vx*s,y=c.far[1]+uy*f+vy*s;return nearestPassXY('ground',x,y)||[x,y];};
  c.focus=[c.near[0]-ux*150,c.near[1]-uy*150];G.teams[0].credits=2200;c.HOLD=60*Math.round(6+(c.mul-.7)*3);
  CH.base(0,B[0],B[1]);const hq=G.ents.find(e=>e.team===0&&e.kind==='hq');for(const k of ['barracks']){const p=sbSpot(0,k,hq,170,360);if(p)addBld(0,k,p[0],p[1],true);}
  const m=[c.near[0]-ux*260,c.near[1]-uy*260];
  CH.units(0,'inf',18,m[0],m[1],110);CH.units(0,'at',6,m[0],m[1],80);CH.units(0,'tank',4,m[0]-ux*80,m[1]-uy*80,100);CH.units(0,'mortar',4,m[0]-ux*160,m[1]-uy*160,70);CH.units(0,'arty',2,m[0]-ux*200,m[1]-uy*200,70);
  const dr=at(300,0);c.depot=CH.depot(dr[0],dr[1],1,'Ammunition dump');
  CH.base(1,BASES[1][0],BASES[1][1]);G.teams[1].credits=1500;c.fe=[];
  for(const s of [-170,0,170]){const p=at(120,s);CH.bld(1,'turret',p[0],p[1]);}
  c.fe=[...CH.units(1,'inf',Math.round(12*d),dr[0],dr[1],150),...CH.units(1,'at',Math.round(4*d),dr[0],dr[1],110),...CH.units(1,'tank',Math.round(3*d),dr[0],dr[1],110),...CH.units(1,'mortar',Math.round(2*d),dr[0],dr[1],90)];
  c.wave=0;c.nextWave=0;c.at=at;c.hs=null;
  CH.say('Briefing: mortars first, riflemen across, then the dump. Hold '+campClock(c.HOLD)+' once the east end is ours.','g');},
 tick(c,dt){const d=c.mul,farN=CH.near(0,c.far[0],c.far[1],300),foeFar=CH.near(1,c.far[0],c.far[1],330),tur=G.ents.filter(e=>e.team===1&&e.kind==='turret'&&!e.dead&&Math.hypot(e.x-c.far[0],e.y-c.far[1])<500).length;
  if(!c.o.cross&&farN>=4&&foeFar<=Math.round(2*d)&&tur===0){c.o.cross=true;c.hs=c.t;c.nextWave=c.t+35;CH.flash('The east end of the bridge is ours! Hold it - the enemy will counter-attack along the causeway.','g');CH.radio('Brigade commander','Ya shabab, el-jisir saar ilna','Lads, the bridge is ours','g');G.teams[0].credits+=800;const b=c.near,u=CH.units(0,'inf',8,b[0],b[1],80);CH.go(0,u,c.far[0],c.far[1],true);}
  if(!c.o.dump&&c.depot.owner===0){c.o.dump=true;CH.flash('The ammunition dump is ours: guns on this bank are supplied.','g');}
  if(c.o.cross&&c.t>=c.nextWave){c.wave++;c.nextWave+=Math.round(62/Math.max(.75,d));const k=c.wave,s=CH.pt(.86,0);let us=[...CH.units(1,'inf',(5+k*1.5)*d,s[0],s[1],100),...CH.units(1,'at',(1+k*.4)*d,s[0],s[1],70)];if(k>=2)us.push(...CH.units(1,'tank',(k-.5)*.7*d,s[0],s[1],80));if(k>=4)us.push(...CH.units(1,'arty',d>1?2:1,s[0],s[1],70));
   CH.go(1,us,c.far[0],c.far[1],true);CH.flash('Counter-attack '+k+' is coming down the east causeway.','w');if(k===1)CH.radio('Lookout','Intabihu - el-aduw jaay min el-qasab','Watch out - the enemy comes through the reeds','w');}
  const held=c.o.cross&&c.o.dump;let hold=0;if(c.o.cross){hold=c.hold!=null?c.hold:0;if(held)hold=Math.min(c.HOLD,hold+dt);c.hold=hold;}
  if(c.o.cross&&!c.o.dump&&c.t-c.hs>240&&!c.nag){c.nag=1;CH.flash('The ammunition dump is still in enemy hands. Capture it: infantry stand next to it for a few seconds.','w');}
  if(held&&hold>=c.HOLD&&!c.o.hold){c.o.hold=true;CH.flash('The engineers report: the main column is across.','g');}
  c.status=!c.o.cross?'East end: '+foeFar+' enemy near · '+tur+' emplacements':(held?(c.o.hold?null:'Hold the bridgehead · '+campClock(c.HOLD-hold)):'Capture the dump · hold clock waits');
  if(c.o.cross&&held&&c.o.hold)c.win();
  else if(c.o.cross&&c.t-c.hs>40&&CH.near(0,c.far[0],c.far[1],420)===0&&!c.o.hold)c.lose('The bridgehead was overrun.');
  else if(CH.combat(0)===0&&G.teams[0].credits<250)c.lose('The brigades are spent.');
  else if(!CH.blds(0).some(b=>b.kind==='hq')&&CH.combat(0)===0)c.lose('Base and brigades lost.');}}
];
function campClock(s){s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}

// ---------- engine hooks (called from newGame / simUpdate; host of a single-player battle only) ----------
function campSetup(o){
  const m=CAMPAIGN.find(x=>x.id===o.id);if(!m)return;
  const c=G.camp={m,id:m.id,diff:o.diff|0,mul:CAMP_MUL[o.diff|0],t:0,o:{},over:false,R:mulberry((G.seed|0)*31+m.n),status:null,focus:null,t0:0,
   win(){if(this.over)return;this.over=true;this.res='win';},lose(why){if(this.over)return;this.over=true;this.res='lose';this.why=why||'';}};
  for(const [k] of m.obj)c.o[k]=false;
  G.teams.forEach((T,i)=>{T.ai=null;});
  G.teams[0].camp=1;
  const en=G.teams.length-1;CH.enemyName(en,m.enemyName);
  m.setup(c);
  c.n0=CH.combat(0);
  G.camp.lost0=0;
}
function campTick(dt){
  const c=G.camp;if(!c||G.over)return;
  if(!c.started){c.started=1;if(c.focus&&typeof centerOn==='function'){try{centerOn(c.focus[0],c.focus[1]);}catch(e){}}}
  if(c.over){if(!c.fin){c.fin=1;campFinish();}return;}
  c.t+=dt;try{c.m.tick(c,dt);}catch(e){console.error('campaign tick',e);c.m.tickErr=1;}
  c.seen=c.seen||{};for(const [k,txt] of c.m.obj)if(c.o[k]&&!c.seen[k]){c.seen[k]=1;if(!c.flash||c.flash.t<c.t-.5)CH.flash('Objective complete: '+txt,'g');}
}
function campFinish(){
  const c=G.camp,won=c.res==='win';G.over=true;
  if(won)campStore(c.id,c.diff,c.t);
  try{campDebrief(c,won);}catch(e){console.error(e);}
}

// ---------- UI: menu button, mission list, briefing, objectives panel, debrief ----------
function campEl(tag,css,html){const e=document.createElement(tag);if(css)e.style.cssText=css;if(html!=null)e.innerHTML=html;return e;}
const CAMP_CSS='position:fixed;inset:0;z-index:9000;background:rgba(6,8,10,.94);color:#e8e4d8;font-family:inherit;overflow:auto;padding:16px;box-sizing:border-box;';
function campClose(){const e=document.getElementById('campScreen');if(e)e.remove();}
function campShow(inner){campClose();const e=campEl('div',CAMP_CSS);e.id='campScreen';const w=campEl('div','max-width:760px;margin:0 auto;');w.appendChild(inner);e.appendChild(w);document.body.appendChild(e);return e;}
function campBtn(txt,fn,ghost){const b=campEl('button','font-size:18px;padding:14px 22px;margin:6px 8px 6px 0;border-radius:8px;border:1px solid #6b7a55;background:'+(ghost?'transparent':'#4f6b32')+';color:#fff;cursor:pointer;min-height:48px;',txt);b.type='button';b.onclick=fn;return b;}
function campMenu(){
  const s=campLoad(),root=campEl('div');
  root.appendChild(campEl('h1','margin:6px 0 4px;font-size:30px;letter-spacing:.04em;','MISSIONS'));
  root.appendChild(campEl('div','opacity:.75;margin-bottom:14px;','Six missions for the Shia factions: Lebanon, Yemen, Iran and the Iraqi marshes. Replay any mission on Easy, Medium or Hard; your best times are saved on this device.'));
  for(const m of CAMPAIGN){const r=s[m.id]||{},done=Object.keys(r);const card=campEl('div','border:1px solid #3d4733;border-radius:10px;padding:12px 14px;margin:10px 0;background:rgba(40,48,32,.5);cursor:pointer;');
    card.innerHTML=`<div style="font-size:20px;font-weight:bold">${done.length?'✓ ':''}${m.n}. ${m.title}</div><div style="opacity:.8;font-size:15px">${m.sub} · about ${m.min}</div><div style="font-size:14px;opacity:.7;margin-top:4px">${done.length?CAMP_DIFF.filter(k=>r[k]).map(k=>k+' '+campClock(r[k])).join(' · '):'Not yet completed'}</div>`;
    card.onclick=()=>campBrief(m);root.appendChild(card);}
  root.appendChild(campBtn('Back',campClose,true));campShow(root);
}
function campBrief(m){
  let diff=1;const root=campEl('div');
  root.appendChild(campEl('div','opacity:.7;font-size:14px','MISSION '+m.n+' · '+m.sub+' · about '+m.min));
  root.appendChild(campEl('h1','margin:2px 0 10px;font-size:30px;',m.title));
  root.appendChild(campEl('div','font-size:17px;line-height:1.5;',m.brief.map(p=>'<p style="margin:0 0 10px">'+p+'</p>').join('')));
  root.appendChild(campEl('div','font-weight:bold;margin:10px 0 4px','Objectives'));
  root.appendChild(campEl('div','font-size:16px;line-height:1.6;',m.obj.map(o=>'☐ '+o[1]).join('<br>')));
  const row=campEl('div','margin:12px 0');
  const bs=CAMP_DIFF.map((n,i)=>{const b=campBtn(n,()=>{diff=i;bs.forEach((x,j)=>x.style.background=j===i?'#4f6b32':'transparent');},i!==1);return b;});bs.forEach(b=>row.appendChild(b));root.appendChild(row);
  root.appendChild(campBtn('Begin mission',()=>{campClose();startCampaign(m.id,diff);}));
  root.appendChild(campBtn('Back',campMenu,true));campShow(root);
}
function startCampaign(id,diff){
  const m=CAMPAIGN.find(x=>x.id===id);if(!m)return;try{initAudio();}catch(e){}
  MODE='single';ME=0;const ally=!!m.ally,facs=ally?[m.fac,m.ally,m.enemy]:[m.fac,m.enemy];
  setup.p=m.fac;setup.d=diff;
  TERR_DEFER=true;try{newGame({seed:(m.n*7919+diff*104729+12345)|0,facs,ai:facs.map(()=>false),map:m.map,tm:ally?[0,0,1]:[0,1],bs:1,slot:0,st:[0,1],w:m.w|0,camp:{id,diff}});}finally{TERR_DEFER=false;}
  afterStart();
}
function campDebrief(c,won){
  const m=c.m,T=G.teams[0],root=campEl('div');
  root.appendChild(campEl('div','opacity:.7;font-size:14px','MISSION '+m.n+' · '+(won?'COMPLETE':'FAILED')+' · '+CAMP_DIFF[c.diff]));
  root.appendChild(campEl('h1','margin:2px 0 10px;font-size:30px;color:'+(won?'#9fd36b':'#e07a6a'),(won?'Victory - ':'Defeat - ')+m.title));
  root.appendChild(campEl('div','font-size:17px;line-height:1.5;margin-bottom:10px',won?m.win:(m.lose+(c.why?' '+c.why:''))));
  root.appendChild(campEl('div','font-size:16px;line-height:1.7;margin-bottom:10px',m.obj.map(o=>(c.o[o[0]]?'☑ ':'☐ ')+o[1]).join('<br>')+'<br><br>Time '+campClock(c.t)+' · Enemy destroyed '+(T.kills|0)+' · Our losses '+(T.lost|0)));
  try{stSample(1);const n=G.teams.filter(T=>!T.reb).length;root.appendChild(esTable(endStats(won?0:n-1)));}catch(e){console.warn('mission score',e);}   // endscreen: the same score table as Battle
  root.appendChild(campBtn(won?'Play again':'Try again',()=>{campClose();startCampaign(m.id,c.diff);},won));
  const nx=CAMPAIGN[m.n];if(won&&nx)root.appendChild(campBtn('Next mission',()=>{campBrief(nx);campLeave();}));
  root.appendChild(campBtn('Missions',()=>{campLeave();campMenu();},true));
  root.appendChild(campBtn('Main menu',()=>{campLeave();campClose();},true));
  campShow(root);
}
function campLeave(){try{if(MODE!=='single')leaveNet();}catch(e){}MODE='single';ME=0;G=null;try{kcReset();}catch(e){}try{$('end').hidden=true;$('menu').hidden=false;renderGames();}catch(e){}try{if(typeof ytOnQuit==='function')ytOnQuit();}catch(e){}}

// the mission objective is the one goal line under the top bar (cqBanner, 08c-goal); here only the short "objective complete / wave" flash toast
function campPanel(){
  const b0=document.getElementById('campBanner');
  if(!G||!G.camp||(G.over&&G.camp.fin)){if(b0)b0.hidden=true;return;}
  const c=G.camp,fl=c.flash,age=fl?c.t-fl.t:99;
  if(!fl||!fl.m||age<0||age>=5.5){if(b0)b0.hidden=true;return;}
  let bn=b0;if(!bn){bn=campEl('div','position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:610;max-width:min(560px,86vw);background:rgba(12,16,10,.9);border:1px solid #9fd36b;border-radius:8px;padding:9px 16px;color:#f4f0e0;font-size:17px;line-height:1.4;text-align:center;pointer-events:none;transition:opacity .5s;');bn.id='campBanner';document.body.appendChild(bn);}
  bn.hidden=false;bn.textContent=fl.m;bn.style.borderColor=fl.k==='bad'?'#ff6a55':fl.k==='w'?'#ffd77a':'#9fd36b';bn.style.opacity=age>4.5?String(Math.max(0,(5.5-age))):'1';
  if(typeof topHudBottom==='function')bn.style.top=topHudBottom()+'px';
}
setInterval(()=>{try{if(G&&G.camp)cqBanner();campPanel();}catch(e){}},400);
(function(){const sb=document.getElementById('sandbox');if(!sb||document.getElementById('campaign'))return;const b=document.createElement('button');b.className='big';b.id='campaign';b.type='button';b.textContent='Missions';b.title="Six single-player missions for Iran, Hezbollah, Ansarallah and Kata'ib Hezbollah";b.onclick=()=>{try{initAudio();}catch(e){}campMenu();};sb.parentNode.insertBefore(b,sb);})();

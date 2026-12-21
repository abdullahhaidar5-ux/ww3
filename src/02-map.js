/* ================= MAP: sea channel, bridges, grid, pathfinding ================= */
const COSB=0.894,BT=[0.894,0.447],BN=[-0.447,0.894];
/* Maps: each defines water features (rivers, lakes), bridges, base slots (in fill order) and a symmetry used to place supply fairly.
   Water is baked into an edge field: M.edge(x,y) > 0 is water (value = distance in from the shore), < 0 is land. */

// ---- naval maps: bridge between two islands (centre of the gap between their rims, pointing along the line joining them) ----
function navGap(A,B){const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,rim=I=>1/Math.hypot(ux/(I.r*(I.rx||1)),uy/I.r),tA=rim(A),tB=rim(B),m=tA+(L-tA-tB)/2;return [A.x+ux*m,A.y+uy*m,ux,uy];}
function navIsle(M,I){M.islands.push({x:I.x,y:I.y,r:I.r,rx:I.rx||1,rot:0,wob:I.w||(()=>0)});}
const MAPS={
  strait:{name:'Suez Strait: Port Said',min:2,max:8,sym:'point',tag:'desert · sea strait',desc:'The Suez shipping strait linking Port Said, Ismailia, and Suez. Three highway bridges span the channel.',
    slots:[[380,MAPH-360],[MAPW-380,360],[1150,MAPH-360],[MAPW-1150,360],[380,1150],[MAPW-380,MAPH-1150],[1780,MAPH-310],[MAPW-1780,310]],
    water(M,R){const p=[R()*6.28,R()*6.28,R()*6.28];const pts=[];for(let x=-200;x<=MAPW+200;x+=40)pts.push([x,300+.5*x+45*Math.sin(x*.0035+p[0])+22*Math.sin(x*.009+p[1])]);
      M.rivers.push({pts,hw:(t,x)=>178+24*Math.sin(x*.006+p[2])});M.bridgeAt=[[0,700],[0,1600],[0,2500]];}},
  rivers:{home:['IR','RS'],name:'Tigris & Euphrates: Mosul',min:2,max:6,sym:'point',tag:'desert · two rivers',desc:'Northern Mesopotamia between the Tigris and Euphrates around Mosul, Tikrit, and Kirkuk. Four bridges link three bands.',
    slots:[[420,260],[MAPW-420,MAPH-260],[420,MAPH-260],[MAPW-420,260],[360,1100],[MAPW-360,1100]],
    water(M,R){const p=[R()*6.28,R()*6.28];for(const [yc,ph] of [[690,p[0]],[MAPH-690,p[1]]]){const pts=[];for(let x=-200;x<=MAPW+200;x+=40)pts.push([x,yc+28*Math.sin(x*.0042+ph)+12*Math.sin(x*.011+ph*2)]);M.rivers.push({pts,hw:(t,x)=>96+14*Math.sin(x*.007+ph)});}
      M.bridgeAt=[[0,900],[0,2300],[1,900],[1,2300]];}},
  delta:{home:['EG','VN','TH'],name:'Nile Delta: Alexandria',min:2,max:6,sym:'mirrorX',tag:'river delta & coast',desc:'The fertile Nile Delta between Alexandria, Tanta, Damietta, and Mansoura. Five bridges cross the forked branches.',
    slots:[[420,420],[MAPW-420,420],[420,1380],[MAPW-420,1380],[1150,1960],[MAPW-1150,1960]],
    water(M,R){const ph=R()*6.28,J=[1600,820];const wig=(a,b,amp)=>{const pts=[];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/40);for(let i=0;i<=n;i++){const t=i/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,L=Math.hypot(b[0]-a[0],b[1]-a[1]),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,w=amp*Math.sin(t*9+ph)*Math.sin(t*Math.PI);pts.push([x+nx*w,y+ny*w]);}return pts;};
      M.rivers.push({pts:wig([1600,-200],J,22),hw:()=>120});const L=wig(J,[260,MAPH+200],40),Rr=L.map(([x,y])=>[MAPW-x,y]);M.rivers.push({pts:L,hw:()=>100});M.rivers.push({pts:Rr,hw:()=>100});
      M.bridgeAt=[[0,.45],[1,.33],[1,.72],[2,.33],[2,.72]];M.bridgeFrac=true;}},
  oasis:{name:'Siwa Oasis, Egypt',min:2,max:8,sym:'point',tag:'open desert · central lake',desc:'Egypt\'s Siwa Oasis ringed by open Western Desert around a central salt lake. No bridges, many flanking approaches.',
    slots:(()=>{const s=[];const ang=[2.5,-.64,.95,-2.19,3.14,0,-1.57,1.57];for(const a of ang)s.push([1600+Math.cos(a)*1250,1100+Math.sin(a)*800]);return s;})(),
    water(M,R){const w=[R()*6.28,R()*6.28];M.lakes.push({x:1600,y:1100,r:300,rx:1.35,wob:a=>.1*Math.sin(a*3+w[0])+.06*Math.sin(a*5+w[1])});
      for(const a of [-1.1,2.04,.47,-2.67]){const x=1600+Math.cos(a)*1250,y=1100+Math.sin(a)*800;M.lakes.push({x,y,r:85,rx:1.2,wob:q=>.15*Math.sin(q*3+x)});}}},
  gulf:{home:['SA','AE','JO','OM'],name:'Bandar Abbas: Persian Gulf',min:2,max:4,sym:'mirrorX',tag:'desert shore · naval-heavy',desc:'Desert coast at Bandar Abbas and Minab facing the Persian Gulf. Naval power decides the shore.',
    slots:[[450,330],[MAPW-450,330],[520,1250],[MAPW-520,1250]],
    water(M,R){const ph=R()*6.28;const pts=[];for(let x=-300;x<=MAPW+300;x+=40)pts.push([x,MAPH+60-90*Math.cos((x-1600)/1600*Math.PI*.5)*0+40*Math.sin(x*.004+ph)]);M.rivers.push({pts,hw:(t,x)=>470+120*Math.exp(-Math.pow((x-1600)/380,2))});
      // 2026-10-30: coastal hills to fight around and an island offshore (mirrored left-right like the rest)
      M.peaks.push({x:1050,y:880,r:65,rx:1.6,rot:.5});mirrorMap(M,'x');M.peaks.push({x:1600,y:700,r:85,rx:1.9,rot:0});M.islands.push({x:1600,y:2020,r:80,rx:2.2,rot:0,wob:a=>.06*Math.cos(2*a)});}},
  plateau:{home:['EG','JO','DZ','NG','ZA'],name:'Sinai: Iron Mesa',min:2,max:8,sym:'point',tag:'dry highlands · rock mesas · no water',desc:'Dry highlands with rock mesas and no water. A pure land war: the mesas split the plateau into lanes around a big central butte.',rough:1.6,
    slots:(()=>{const s=[];const ang=[2.5,-.64,.95,-2.19,3.14,0,-1.57,1.57];for(const a of ang)s.push([1600+Math.cos(a)*1280,1100+Math.sin(a)*820]);return s;})(),
    water(M){M.peaks.push({x:1020,y:720,r:75,rx:1.6,rot:.45},{x:1230,y:470,r:60,rx:1.4,rot:-.2},{x:880,y:1480,r:70,rx:1.4,rot:-.5});mirrorMap(M,'p');M.peaks.push({x:1600,y:1100,r:105,rx:1.5,rot:0});}},
  hormuz:{home:['IR','AE','OM'],name:'Strait of Hormuz',min:2,max:8,sym:'none',tag:'sea strait · naval-heavy',desc:'Iran faces the Arabian shore across the world\'s busiest oil chokepoint. Navies rule the strait; armies must go the long way round.',
    slots:[[1650,270],[1750,1800],[450,330],[2750,1950],[2800,330],[480,1950],[1050,270],[1100,1830]],
    water(M,R){const ph=R()*6.28;const P=[[780,1280],[1150,1010],[1500,820],[1800,760],[2100,840],[2450,1080],[2800,1350],[3500,1720]];const pts=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/40);for(let k=0;k<n;k++){const t=k/n;pts.push([a[0]+(b[0]-a[0])*t+12*Math.sin((a[1]+t*(b[1]-a[1]))*.02+ph),a[1]+(b[1]-a[1])*t+14*Math.sin((a[0]+t*(b[0]-a[0]))*.013+ph)]);}}pts.push(P[P.length-1]);
      M.rivers.push({pts,hw:(t,x)=>150+190*Math.min(1,Math.abs(x-1720)/900)});
      for(const [x,y,r,rx,rot] of [[1180,880,62,2.7,-.48],[1640,905,34,1.3,0],[1900,905,28,1.4,.4],[930,1170,30,1.2,0],[1030,1070,24,1.2,0],[2330,1150,30,1.6,.6]])M.islands.push({x,y,r,rx,rot,wob:q=>.12*Math.sin(q*3+x)});}},
  arctic:{name:'Murmansk: Kola Peninsula',min:2,max:8,sym:'point',theme:'snow',tag:'frozen river · forests · rocky hills',desc:'Frozen Kola River linking Murmansk, Severomorsk, and Kola. Three bridges, rocky hills, and snowbound forests.',
    slots:[[450,1100],[2750,1100],[1050,330],[2150,1870],[1050,1870],[2150,330],[420,330],[2780,1870]],
    water(M,R){const ph=R()*6.28;const pts=[];for(let y=-200;y<=MAPH+200;y+=40)pts.push([1600+70*Math.sin(y*.0035+ph)+25*Math.sin(y*.011+ph*2),y]);M.rivers.push({pts,hw:()=>118});M.bridgeAt=[[0,.2],[0,.5],[0,.8]];M.bridgeFrac=true;
      M.peaks.push({x:820,y:760,r:120,rx:1.6,rot:.5},{x:MAPW-820,y:MAPH-760,r:120,rx:1.6,rot:.5},{x:780,y:1500,r:90,rx:1.3,rot:-.4},{x:MAPW-780,y:MAPH-1500,r:90,rx:1.3,rot:-.4});}},
  islands:{name:'Dodecanese Islands, Aegean',min:2,max:4,sym:'point',fieldMinB:340,tag:'island chain · naval-heavy',desc:'Island strongholds across Rhodes, Kos, and Karpathos in the Aegean Sea. Long bridges are the only land routes, so fleets decide the war.',
    slots:[[560,470],[2640,1730],[560,1730],[2640,470]],
    water(M,R){M.lakes.push({x:1600,y:1100,r:6000,rx:1,wob:()=>0});const w=R()*6.28;
      for(const [x,y] of [[560,470],[2640,1730],[560,1730],[2640,470]])M.islands.push({x,y,r:330,rx:1.45,rot:0,wob:q=>.1*Math.sin(q*3+w+x)+.05*Math.sin(q*7+y)});
      M.islands.push({x:1600,y:1100,r:250,rx:1.7,rot:0,wob:q=>.08*Math.sin(q*4+w)});
      for(const [x,y] of [[1050,770],[2150,1430],[1050,1430],[2150,770]]){const dx=1600-x,dy=1100-y,L=Math.hypot(dx,dy);M.bridgeAng.push([x,y,dx/L,dy/L]);}}},
  zagros:{home:['IR','KD','AF'],name:'Zagros: Mountain Fortress',min:2,max:8,sym:'point',rough:1.3,tag:'mountain ranges · three valleys',desc:'Two snow-capped ranges split the land into three valleys. Armies fight for the mountain passes.',
    slots:[[450,1100],[2750,1100],[450,380],[2750,1820],[450,1820],[2750,380],[1600,350],[1600,1850]],
    water(M,R){const ph=R()*6.28;const ridge=(y0,y1)=>{const pts=[];for(let y=y0;y<=y1;y+=40)pts.push([1100+60*Math.sin(y*.004+ph)+20*Math.sin(y*.013),y]);return pts;};
      for(const [a,b] of [[-200,470],[740,1440],[1720,MAPH+200]]){const L=ridge(a,b);M.ridges.push({pts:L,hw:()=>105});M.ridges.push({pts:L.map(([x,y])=>[MAPW-x,MAPH-y]),hw:()=>105});}
      M.lakes.push({x:1600,y:1100,r:120,rx:1.5,wob:q=>.1*Math.sin(q*3+ph)});}},
  // ---- real-world theatres ----
  lebanon:{home:['RS','IL'],name:'South Lebanon',min:2,max:6,sym:'none',theme:'green',rough:1.35,tag:'green hills · coast · river',desc:'Green limestone hills between the Mediterranean coast and the Litani River. Villages to fight through, ridges to hold, two river crossings.',
    slots:[[760,1960],[2860,1180],[1300,260],[2880,1960],[2900,260],[1800,1260]],
    cities:[[470,1430,170,'lebanon'],[1550,1880,125,'lebanon'],[2350,330,140,'lebanon'],[2200,1500,90,'lebanon']],
    water(M,R){const ph=R()*6.28;const cst=[];for(let y=-200;y<=MAPH+200;y+=40)cst.push([-40+40*Math.sin(y*.004+ph),y]);M.rivers.push({pts:cst,hw:()=>300});
      const lit=[];for(let x=MAPW+200;x>=120;x-=40){const t=(MAPW+200-x)/(MAPW+80);lit.push([x,560+60*Math.sin(x*.004+ph)+(x<1100?(1100-x)*.42:0)]);}M.rivers.push({pts:lit,hw:()=>58});
      M.bridgeAt=[[1,.3],[1,.62]];M.bridgeFrac=true;M.peaks.push({x:1400,y:1300,r:95,rx:1.5,rot:.4},{x:2400,y:1050,r:85,rx:1.4,rot:-.3},{x:2100,y:1900,r:70,rx:1.6,rot:.2},{x:900,y:1000,r:70,rx:1.4,rot:.9});}},
  persia:{home:['IR'],name:'Persian Plateau',min:2,max:8,sym:'none',rough:1.25,tag:'high desert · salt lake · mountain passes',desc:'Iran\'s high desert below the Alborz range: a salt lake in the middle, cities on the old caravan road and three mountain passes to the north.',
    slots:[[380,1180],[2840,1180],[420,1960],[2800,1960],[380,640],[2840,640],[1250,1980],[2050,1980]],
    cities:[[1500,700,190,'mideast'],[900,1560,120,'mideast'],[2420,1640,140,'mideast']],
    water(M,R){const ph=R()*6.28;const ridge=(x0,x1)=>{const pts=[];for(let x=x0;x<=x1;x+=40)pts.push([x,330+40*Math.sin(x*.003+ph)]);return pts;};for(const [a,b] of [[-200,640],[900,1900],[2160,MAPW+200]])M.ridges.push({pts:ridge(a,b),hw:()=>110});
      M.lakes.push({x:1700,y:1320,r:210,rx:1.7,wob:q=>.12*Math.sin(q*3+ph)+.05*Math.sin(q*7)});}},
  mesopotamia:{home:['IR','RS','IQ','KD'],name:'Mesopotamia',min:2,max:6,sym:'none',tag:'two rivers · cities',desc:'Iraq between the Tigris and the Euphrates: Baghdad between the rivers, Basra by the Shatt al-Arab and bridges everywhere.',
    slots:[[450,1620],[2880,360],[1300,2000],[2700,920],[600,160],[2150,240]],
    cities:[[1400,900,200,'mideast'],[2900,1880,130,'mideast'],[650,820,110,'mideast']],
    water(M,R){const ph=R()*6.28;const line=(a,b,amp,f)=>{const pts=[];const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/40);for(let i=0;i<=n;i++){const t=i/n;pts.push([a[0]+(b[0]-a[0])*t+amp*Math.sin(t*f+ph),a[1]+(b[1]-a[1])*t+amp*Math.cos(t*f*.8+ph)]);}return pts;};
      M.rivers.push({pts:line([-200,420],[2400,1500],60,11),hw:()=>66});M.rivers.push({pts:line([1200,-200],[2400,1500],50,9),hw:()=>60});M.rivers.push({pts:line([2400,1500],[3500,2300],30,5),hw:()=>95});
      M.bridgeAt=[[0,.18],[0,.45],[0,.75],[1,.3],[1,.65],[2,.45]];M.bridgeFrac=true;M.lakes.push({x:2640,y:1290,r:70,rx:1.6,wob:q=>.2*Math.sin(q*3)});}},
  yemen:{home:['DW','SA'],name:'Yemen Highlands',min:2,max:6,sym:'none',rough:1.5,tag:'mountains · coast · narrow passes',desc:'From the Red Sea coast up into the Sarawat mountains: tower-house cities of the highlands, narrow passes and a port on the plain.',
    slots:[[660,400],[2850,1900],[660,1900],[2850,350],[1950,1460],[1850,150]],
    cities:[[1850,800,180,'yemen'],[520,1120,140,'mideast'],[1650,1880,120,'yemen'],[2780,1060,100,'yemen']],
    water(M,R){const ph=R()*6.28;const cst=[];for(let y=-200;y<=MAPH+200;y+=40)cst.push([-60+50*Math.sin(y*.005+ph),y]);M.rivers.push({pts:cst,hw:()=>330});
      const ridge=(y0,y1,x0)=>{const pts=[];for(let y=y0;y<=y1;y+=40)pts.push([x0+70*Math.sin(y*.004+ph),y]);return pts;};for(const [a,b] of [[-200,560],[820,1450],[1720,MAPH+200]])M.ridges.push({pts:ridge(a,b,1250),hw:()=>100});
      M.ridges.push({pts:ridge(1250,MAPH+200,2350),hw:()=>85});M.peaks.push({x:2350,y:500,r:90,rx:1.3,rot:.5});}},
  volga:{home:['RU','CA','KZ'],name:'Volga Winter',min:2,max:8,sym:'none',theme:'snow',tag:'great river · city',desc:'The frozen Volga in winter: a great river city on the east bank, villages in the snow and three bridges to fight over.',
    slots:[[400,1100],[2800,1100],[600,300],[2600,1900],[600,1900],[2600,300],[1000,650],[2200,1550]],sl4:[[600,300],[2600,1900],[600,1900],[2600,300]],
    cities:[[2000,1080,200,'russia'],[760,560,90,'russia'],[2560,1700,90,'russia'],[880,1600,80,'russia']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let y=-200;y<=MAPH+200;y+=40)pts.push([1560+190*Math.sin(y*.0026+ph)+40*Math.sin(y*.009+ph*2),y]);M.rivers.push({pts,hw:()=>140});M.bridgeAt=[[0,.22],[0,.5],[0,.8]];M.bridgeFrac=true;}},
  heartland:{plain:[4],oldScale:[4],home:['US','CA','AU'],name:'American Heartland',min:2,max:8,sym:'none',theme:'green',tag:'farmland · river confluence',desc:'Farm country where two great rivers meet: a river city at the confluence, small towns and long bridges.',
    slots:[[350,1100],[2860,1150],[400,300],[2850,1900],[400,1900],[2850,300],[1000,1100],[2300,1500]],
    cities:[[1820,820,200,'america'],[650,560,95,'america'],[2650,1650,105,'america'],[760,1650,85,'america']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let y=-200;y<=MAPH+200;y+=40)pts.push([1480+150*Math.sin(y*.003+ph)+40*Math.sin(y*.011),y]);M.rivers.push({pts,hw:()=>110});
      const oh=[];for(let x=MAPW+200;x>=1520;x-=40){const t=(MAPW+200-x)/(MAPW-1320);oh.push([x,600+t*700+40*Math.sin(x*.006+ph)]);}M.rivers.push({pts:oh,hw:()=>70});
      M.bridgeAt=[[0,.2],[0,.46],[0,.82],[1,.45]];M.bridgeFrac=true;}},
  bosphorus:{name:'Bosphorus: Gates of Empires',min:2,max:8,sym:'none',theme:'green',home:['TR'],tag:'city on a strait · two seas',desc:'Istanbul on both shores of the Bosphorus, between the Black Sea and the Sea of Marmara. Two great bridges join Europe and Asia.',
    slots:[[380,1150],[2820,1100],[420,1950],[2800,1950],[600,320],[2600,320],[1150,1980],[2100,1980]],
    cities:[[1300,1000,210,'turkey'],[1950,1180,210,'turkey'],[900,1700,110,'turkey']],
    water(M,R){const ph=R()*6.28;M.lakes.push({x:1600,y:-380,r:600,rx:2.4,wob:q=>.05*Math.sin(q*5+ph)});M.lakes.push({x:1700,y:2560,r:560,rx:2.6,wob:q=>.05*Math.sin(q*4+ph)});
      const pts=[];for(let y=-100;y<=MAPH+100;y+=40)pts.push([1620+120*Math.sin(y*.004+ph)+(y-1100)*.08,y]);M.rivers.push({pts,hw:()=>70});M.bridgeAt=[[0,.36],[0,.62]];M.bridgeFrac=true;}},
  golan:{name:'Golan: Fight for the Heights',min:2,max:6,sym:'none',rough:1.6,home:['IL'],tag:'high plateau · lake & valley below',desc:'Basalt plateau above the Sea of Galilee, with Mount Hermon to the north and the Jordan valley below. High ground decides everything.',
    slots:[[950,1950],[2850,1950],[2850,700],[700,300],[1750,1950],[2800,180]],
    cities:[[820,1250,110,'lebanon'],[2150,1250,100,'mideast'],[1500,1820,80,'lebanon']],
    water(M,R){const ph=R()*6.28;M.lakes.push({x:560,y:880,r:200,rx:.8,wob:q=>.1*Math.sin(q*3+ph)});const jr=[];for(let y=1060;y<=MAPH+200;y+=40)jr.push([560+40*Math.sin(y*.01+ph),y]);M.rivers.push({pts:jr,hw:()=>34});M.bridgeAt=[[0,.5]];M.bridgeFrac=true;
      M.peaks.push({x:1700,y:250,r:200,rx:1.8,rot:.2},{x:1600,y:1000,r:80,rx:1.3,rot:.5},{x:2500,y:1500,r:75,rx:1.5,rot:-.3},{x:1250,y:1500,r:70,rx:1.4,rot:.8});}},
  fulda:{plain:[6],name:'Fulda Gap',min:2,max:8,sym:'point',theme:'green',home:['DE','GB','PL'],tag:'farmland · forests · winding river',desc:'Rolling German farmland, forests and half-timbered towns on the old Cold War invasion route. A winding river with four bridges.',
    slots:[[400,1100],[2800,1100],[500,300],[2700,1900],[500,1900],[2700,300],[1200,1980],[2000,220]],
    cities:[[1150,700,120,'europe'],[2050,1500,120,'europe'],[1600,1100,95,'europe'],[700,1500,70,'europe'],[2500,700,70,'europe']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let x=-200;x<=MAPW+200;x+=40)pts.push([x,1100+260*Math.sin(x*.0024+ph)+50*Math.sin(x*.009)]);
      // the river bends around the two main bases (slots 1 and 2 sit on its mid-line), keeping 400 clear of each
      for(const [sx,sy] of [[400,1100],[2800,1100]]){const y0=1100+260*Math.sin(sx*.0024+ph)+50*Math.sin(sx*.009),s=y0>=sy?1:-1;for(const p of pts){const w=Math.exp(-Math.pow((p[0]-sx)/420,2));p[1]+=s*Math.max(0,400-s*(p[1]-sy))*w;}}
      M.rivers.push({pts,hw:()=>52});M.bridgeAt=[[0,.2],[0,.42],[0,.6],[0,.82]];M.bridgeFrac=true;
      M.peaks.push({x:1600,y:500,r:80,rx:1.6,rot:.2},{x:1600,y:1700,r:80,rx:1.6,rot:.2});}},
  dnipro:{name:'Dnipro: City on Fire',min:2,max:8,sym:'none',theme:'green',home:['UA'],tag:'wide river · city · islands',desc:'The wide Dnipro splits Ukraine: a great city on both banks, river islands and long bridges under fire.',
    slots:[[380,1100],[2820,1100],[500,300],[2700,1900],[500,1900],[2700,300],[1000,650],[2200,1550]],
    cities:[[1300,950,190,'russia'],[1980,1050,170,'russia'],[700,1600,80,'europe'],[2600,600,80,'europe']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let y=-200;y<=MAPH+200;y+=40)pts.push([1640+150*Math.sin(y*.0028+ph),y]);M.rivers.push({pts,hw:()=>150});M.bridgeAt=[[0,.25],[0,.48],[0,.78]];M.bridgeFrac=true;
      M.islands.push({x:1650,y:620,r:60,rx:2,rot:1.4,wob:q=>.1*Math.sin(q*3)},{x:1640,y:1600,r:50,rx:1.8,rot:1.5,wob:q=>.1*Math.sin(q*4)});}},
  rubalkhali:{name:'Empty Quarter: Sea of Dunes',min:2,max:8,sym:'point',rough:.85,home:['SA','DZ','LY','MA','BI'],tag:'open dunes · oases',desc:'Endless dunes of the Rub al Khali around Riyadh. Wide open ground for armor; a few oases and oil everywhere.',
    slots:(()=>{const s=[];const ang=[2.5,-.64,.95,-2.19,3.14,0,-1.57,1.57];for(const a of ang)s.push([1600+Math.cos(a)*1300,1100+Math.sin(a)*840]);return s;})(),
    cities:[[1600,1100,190,'mideast']],
    water(M,R){for(const [x,y] of [[900,700],[2300,1500],[2300,700],[900,1500]])M.lakes.push({x,y,r:55,rx:1.4,wob:q=>.15*Math.sin(q*3+x)});}},
  emirates:{name:'Gulf Emirates',min:2,max:4,sym:'mirrorX',home:['AE'],tag:'city skyline · coast · islands',desc:'A glittering skyline on the Gulf shore with palm-shaped islands offshore. Fight between the towers and the sea.',
    slots:[[450,1900],[2750,1900],[450,1200],[2750,1200]],
    cities:[[1600,1050,260,'gulfcity'],[800,1550,90,'mideast'],[2400,1550,90,'mideast']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let x=-300;x<=MAPW+300;x+=40)pts.push([x,-70+30*Math.sin(x*.004+ph)]);M.rivers.push({pts,hw:()=>520});
      for(const [x,y] of [[900,640],[2300,640]]){M.islands.push({x,y,r:120,rx:1,rot:0,wob:q=>.35*Math.max(0,Math.sin(q*8))});}M.bridgeAng.push([900,560,0,1],[2300,560,0,1]);}},
  indus:{name:'Indus Valley',min:2,max:6,sym:'none',theme:'green',rough:1.2,home:['PK'],tag:'river plain · mountains to the north',desc:'Pakistan\'s Indus plain under the Karakoram: a great river, a walled city and snow peaks guarding the north.',
    slots:[[400,1950],[2850,900],[600,1100],[2200,620],[1500,2000],[2200,1950]],
    cities:[[1700,1250,190,'southasia'],[800,1650,90,'southasia']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let t=0;t<=1.0001;t+=.01){const x=-200+t*3600,y=300+t*1500+90*Math.sin(t*9+ph);pts.push([x,y]);}M.rivers.push({pts,hw:()=>95});M.bridgeAt=[[0,.25],[0,.5],[0,.75]];M.bridgeFrac=true;
      M.peaks.push({x:2200,y:220,r:200,rx:2.2,rot:.15},{x:900,y:150,r:150,rx:1.8,rot:-.1});}},
  kashmir:{name:'Kashmir Line',min:2,max:6,sym:'point',theme:'green',rough:1.5,home:['IN'],tag:'high valleys · lake · ridges',desc:'High valleys of Kashmir: a lake city in the middle, Himalayan ridges on both sides and contested passes.',
    slots:[[400,1100],[2800,1100],[500,300],[2700,1900],[500,1900],[2700,300]],
    cities:[[1600,1450,150,'southasia']],
    water(M,R){const ph=R()*6.28;M.lakes.push({x:1600,y:1000,r:150,rx:1.4,wob:q=>.12*Math.sin(q*3+ph)});
      const ridge=(y0,y1,x0)=>{const pts=[];for(let y=y0;y<=y1;y+=40)pts.push([x0+60*Math.sin(y*.004+ph),y]);return pts;};for(const [a,b] of [[-200,620],[980,1350]]){M.ridges.push({pts:ridge(a,b,1000),hw:()=>100});M.ridges.push({pts:ridge(a,b,1000).map(([x,y])=>[MAPW-x,MAPH-y]),hw:()=>100});}}},
  taiwan:{name:'Taiwan Strait',min:2,max:6,sym:'none',theme:'green',home:['CN','TW','JP'],tag:'sea strait · island · naval-heavy',desc:'Mainland China faces the island across the strait. Two long military causeways can be stormed, but navies, landing craft and air power decide who lands where.',
    slots:[[450,1900],[2850,1600],[450,400],[2850,600],[700,1150],[2500,1100]],
    cities:[[900,800,150,'asia'],[2650,1850,140,'asia'],[2700,350,110,'korea']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let t=0;t<=1.0001;t+=.01){pts.push([1500+t*400+80*Math.sin(t*7+ph),-200+t*2600]);}M.rivers.push({pts,hw:(t,x)=>330});M.islands.push({x:1780,y:1000,r:60,rx:1.5,rot:.4,wob:q=>.1*Math.sin(q*3)});M.bridgeAng.push([1575,480,.988,-.152],[1835,1700,.988,-.152]);}},
  honshu:{name:'Honshu Coast: Land of the Rising Sun',min:2,max:4,sym:'mirrorX',theme:'green',rough:1.25,home:['JP'],tag:'dense low-rise towns · bay · offshore islands · naval-friendly',desc:'A stylized Japanese coast: tight tiled-roof towns climb narrow valleys behind a central bay with island strongholds offshore. Two land routes through the hills and one by sea.',
    slots:[[450,1900],[2750,1900],[450,1200],[2750,1200]],
    cities:[[1600,1150,170,'japan'],[800,1500,100,'japan'],[2400,1500,100,'japan'],[1600,1850,90,'japan']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let x=-300;x<=MAPW+300;x+=40)pts.push([x,-70+30*Math.sin(x*.004+ph)]);M.rivers.push({pts,hw:()=>480});
      for(const [x,y] of [[800,620],[1600,520],[2400,620]]){M.islands.push({x,y,r:110,rx:1,rot:0,wob:q=>.3*Math.max(0,Math.sin(q*6))});}M.bridgeAng.push([800,560,0,1],[2400,560,0,1]);}},
  dmz:{name:'Korean DMZ',min:2,max:8,sym:'mirrorY',rough:1.3,home:['KP','KR'],tag:'fortified border · river · mountain ridges',desc:'The most fortified border on Earth: the Imjin river, the demilitarized strip, mountain ridges to the east and capitals within artillery range.',
    slots:[[500,250],[500,1950],[1600,200],[1600,2000],[2700,250],[2700,1950],[1050,300],[1050,1900]],
    cities:[[1150,1850,150,'korea'],[1150,350,120,'asia'],[2250,1880,90,'korea'],[2250,330,80,'asia']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let x=-200;x<=2200;x+=40)pts.push([x,1100+50*Math.sin(x*.005+ph)]);M.rivers.push({pts,hw:()=>58});M.bridgeAt=[[0,.25],[0,.6]];M.bridgeFrac=true;
      const ridge=(y0,y1)=>{const pts=[];for(let y=y0;y<=y1;y+=40)pts.push([2550+50*Math.sin(y*.006),y]);return pts;};M.ridges.push({pts:ridge(560,940),hw:()=>95},{pts:ridge(1260,1640),hw:()=>95});}},
  nile:{name:'Nile & Suez',min:2,max:8,sym:'none',home:['EG','SD','ET'],tag:'river · canal · desert',desc:'Cairo on the Nile and the Suez Canal to the east: green river banks in a sea of sand, with bridges and canal crossings to seize.',
    slots:[[350,1100],[2850,1100],[350,300],[2850,1900],[350,1900],[2850,300],[2200,1950],[2200,250]],
    cities:[[1050,1000,200,'mideast'],[2420,1100,90,'mideast'],[1100,1850,80,'mideast']],
    water(M,R){const ph=R()*6.28;const pts=[];for(let y=-200;y<=MAPH+200;y+=40)pts.push([820+60*Math.sin(y*.004+ph),y]);M.rivers.push({pts,hw:()=>75});
      const can=[];for(let y=-200;y<=MAPH+200;y+=40)can.push([2550+8*Math.sin(y*.002),y]);M.rivers.push({pts:can,hw:()=>38});M.bridgeAt=[[0,.25],[0,.5],[0,.78],[1,.3],[1,.7]];M.bridgeFrac=true;}},
  caribbean:{name:'Caribbean Island',min:2,max:4,sym:'point',mirRes:1,theme:'green',home:['CU','AU','ES','PH','ID'],tag:'tropical island · beaches · naval-heavy',desc:'A long tropical island in warm seas: Havana on the north shore, palm-fringed cays and landings on the beaches.',
    slots:[[700,900],[2500,1300],[1250,1450],[1950,750]],
    cities:mirrorList([[1300,780,160,'latin']],'p'),
    water(M,R){M.lakes.push({x:1600,y:1100,r:6000,rx:1,wob:()=>0});const w=R()*6.28;M.islands.push({x:1600,y:1100,r:520,rx:2.6,rot:-.12,wob:q=>.12*Math.sin(q*2+w)+.07*Math.sin(q*4+w*2)});
      for(const [x,y] of [[500,300],[2700,1900],[2800,350],[400,1850]])M.islands.push({x,y,r:90,rx:1.6,rot:.4,wob:q=>.15*Math.sin(q*2)});}},
  // ---- 2026-10-30 maps (Maps squad): 20 more theatres, every one symmetric so each start position gets the same ground ----
  khyber:{name:'Khyber Pass: Gate of Fortresses',min:2,max:2,sym:'point',rough:1.5,home:['PK','AF'],tag:'mountain pass · two goat tracks · duel',desc:'A duel through the Spin Ghar range: one narrow pass split by a rock fort in the middle, and a long goat track along each edge to outflank it.',
    slots:[[420,1500],[2780,700]],cities:mirrorList([[1020,1280,85,'southasia']],'p'),
    water(M,R){const ph=R()*6.28;M.ridges.push({pts:polyline([[1270,330],[1420,560],[1560,770]],40,25,2,ph),hw:()=>110},{pts:polyline([[640,330],[960,560]],40,18,2,ph),hw:()=>80});
      M.peaks.push({x:2250,y:330,r:80,rx:1.5,rot:.3});mirrorMap(M,'p');M.peaks.push({x:1600,y:1100,r:72,rx:1.25,rot:0});}},
  euphrates:{name:'Euphrates Crossing',min:2,max:2,sym:'point',home:['RS','IR','IQ','SY','BI'],tag:'river · three bridges · river towns · duel',desc:'A duel across the Euphrates: three bridges, a river town guarding each bank and marshes that funnel the armor.',
    slots:[[420,700],[2780,1500]],cities:mirrorList([[1180,430,110,'mideast'],[860,1700,75,'mideast']],'p'),
    water(M,R){M.lakes.push({x:900,y:1170,r:70,rx:1.7,wob:a=>.12*Math.sin(a*3)});M.peaks.push({x:1250,y:1820,r:70,rx:1.6,rot:.3});mirrorMap(M,'p');
      const pts=[];for(let y=-200;y<=2400;y+=40)pts.push([1600+110*Math.sin((y-1100)*.0035)+35*Math.sin((y-1100)*.011),y]);M.rivers.push({pts,hw:()=>92});M.bridgeAt=[[0,.18],[0,.5],[0,.82]];M.bridgeFrac=true;}},
  caspian:{name:'Caspian Oil Coast',min:2,max:2,sym:'mirrorX',home:['RU','IR','AZ','KZ'],tag:'coast · central oil field · navy · duel',desc:'A duel on the Caspian shore: a rich oil field on the peninsula between the two bases, open sea to the south for the navies and hills to the north.',
    slots:[[480,1150],[2720,1150]],cities:[[1600,1080,110,'mideast'],...mirrorList([[980,520,90,'mideast']],'x')],oilAt:[[1600,1520],[1430,1650],[1770,1650]],
    water(M,R){const pts=[];for(let x=-300;x<=3500;x+=40)pts.push([x,2000+60*Math.cos((x-1600)*.004)]);M.rivers.push({pts,hw:()=>340});
      M.peaks.push({x:1000,y:860,r:70,rx:1.7,rot:.6});mirrorMap(M,'x');M.peaks.push({x:1600,y:330,r:100,rx:2.2,rot:0});M.islands.push({x:1600,y:1700,r:230,rx:1.7,rot:0,wob:a=>.06*Math.cos(2*a)});}},
  aleppo:{name:'Aleppo: Ruined City',min:2,max:2,sym:'point',rough:1.1,home:['RS','TR','SY'],tag:'urban sprawl · citadel · street fighting · duel',desc:'A duel through a ruined city: a great old town around the citadel in the middle, suburbs on both sides and streets to fight down block by block.',
    slots:[[430,1650],[2770,550]],cities:[[1600,1100,290,'mideast'],...mirrorList([[860,680,140,'mideast'],[1250,1880,100,'mideast']],'p')],
    water(M,R){M.peaks.push({x:700,y:260,r:80,rx:1.6,rot:.2});mirrorMap(M,'p');M.peaks.push({x:1600,y:1100,r:62,rx:1.3,rot:0});}},
  gaza:{name:'Gaza: Rubble Streets',min:2,max:2,sym:'point',rough:1.05,home:['OB','IL','EG'],tag:'dense coastal city · rubble · alleys · duel',desc:'A duel through a crowded coastal city: a thick old quarter in the middle, shattered blocks and rubble mounds on both sides, and narrow alleys to fight down house by house.',
    slots:[[430,1650],[2770,550]],cities:[[1600,1100,300,'mideast'],...mirrorList([[900,640,150,'mideast'],[1180,1760,120,'mideast'],[640,1180,90,'mideast']],'p')],
    water(M,R){M.peaks.push({x:820,y:300,r:70,rx:1.5,rot:.3});M.peaks.push({x:1120,y:1250,r:46,rx:1.4,rot:-.2});mirrorMap(M,'p');M.peaks.push({x:1600,y:1100,r:54,rx:1.3,rot:0});}},
  anatolia:{name:'Anatolian Mesa',min:3,max:4,sym:'quad',rough:1.4,home:['TR'],tag:'walled mesa · oil on top · four ways in',desc:'A rock-walled mesa in the middle of the highlands with oil on top. Four gaps lead up onto it, all equally far from every base.',
    slots:[[780,1100],[2420,1100],[1600,280],[1600,1920]],oilAt:[[1600,1100]],
    water(M,R){const arc=(c,s)=>{const pts=[];for(let t=c-s;t<=c+s+1e-9;t+=.05)pts.push([1600+Math.cos(t)*420,1100+Math.sin(t)*420]);return pts;};
      M.ridges.push({pts:arc(Math.PI,.5),hw:()=>50},{pts:arc(-Math.PI/2,.5),hw:()=>50});M.peaks.push({x:1050,y:560,r:60,rx:1.4,rot:.8},{x:420,y:500,r:70,rx:1.5,rot:1.2});mirrorMap(M,'x');mirrorMap(M,'y');}},
  babelmandeb:{name:'Bab-el-Mandeb',min:3,max:4,sym:'point',home:['DW','SA'],tag:'sea strait · two causeways · navy',desc:'The Gate of Tears between Arabia and Africa: two shores across a narrow sea strait, two long causeways and Perim island in the middle. Navies decide the strait.',
    slots:[[480,380],[2720,1820],[2720,380],[480,1820]],cities:mirrorList([[1150,450,90,'yemen']],'p'),
    water(M,R){const pts=[];for(let x=-300;x<=3500;x+=40)pts.push([x,1100+70*Math.sin((x-1600)*.0025)]);M.rivers.push({pts,hw:(t,x)=>230+40*Math.cos((x-1600)*.004)});
      M.bridgeAt=[[0,.3],[0,.7]];M.bridgeFrac=true;M.islands.push({x:1600,y:1100,r:62,rx:2,rot:0,wob:a=>.08*Math.cos(2*a)});}},
  taiga:{name:'Siberian Taiga',min:3,max:4,sym:'quad',theme:'snow',rough:1.2,home:['RU'],tag:'snow forest · frozen lakes · hills',desc:'Deep winter in the taiga: frozen lakes and wooded hills break the snow into lanes, with a logging town in the middle worth holding.',
    slots:[[420,1100],[2780,1100],[1600,300],[1600,1900]],cities:[[1600,1100,110,'russia']],
    water(M,R){M.lakes.push({x:960,y:620,r:95,rx:1.5,wob:a=>.1*Math.sin(a*3)});M.peaks.push({x:1150,y:1050,r:60,rx:1.8,rot:1.3},{x:600,y:330,r:70,rx:1.4,rot:.3});mirrorMap(M,'x');mirrorMap(M,'y');}},
  hawizeh:{name:'Hawizeh Marshes',min:3,max:4,sym:'quad',theme:'green',home:['IR','RS'],tag:'marshland · causeway crossroads',desc:'The reed marshes on the Iran-Iraq border: a lagoon in the middle crossed by two causeways that meet on an island, and marsh pools that channel every advance.',
    slots:[[480,380],[2720,1820],[2720,380],[480,1820]],sl3:[[480,380],[2720,380],[1600,1700]],
    water(M,R){M.lakes.push({x:950,y:720,r:85,rx:1.5,wob:a=>.12*Math.sin(a*3)},{x:1600,y:330,r:70,rx:2,wob:a=>.1*Math.sin(a*2)},{x:420,y:1100,r:65,rx:1.3,wob:a=>.1*Math.sin(a*4)});mirrorMap(M,'x');mirrorMap(M,'y');
      M.lakes.push({x:1600,y:1100,r:250,rx:1.6,wob:a=>.07*Math.cos(4*a)});M.islands.push({x:1600,y:1100,r:70,rx:1.2,rot:0,wob:()=>0});M.bridgeAng.push([1360,1100,1,0],[1840,1100,-1,0],[1600,925,0,1],[1600,1275,0,-1]);}},
  sahara:{name:'Sahara Crossroads',min:4,max:6,sym:'point',rough:.9,tag:'open desert · oases · caravan town',desc:'Open Saharan sand around a caravan town: rock outcrops split the desert into lanes and small oases mark the routes. Room for armor to swing wide.',
    slots:[[400,1100],[2800,1100],[620,330],[2580,1870],[620,1870],[2580,330]],cities:[[1600,1100,130,'mideast']],
    water(M,R){M.peaks.push({x:1150,y:640,r:85,rx:1.6,rot:.5},{x:1600,y:380,r:75,rx:1.4,rot:0},{x:1000,y:1420,r:70,rx:1.3,rot:-.4});M.lakes.push({x:1280,y:1060,r:48,rx:1.3,wob:a=>.1*Math.sin(a*3)},{x:700,y:820,r:40,rx:1.2,wob:a=>.1*Math.sin(a*3)});mirrorMap(M,'p');}},
  caucasus:{name:'Caucasus Valleys',min:4,max:6,sym:'point',theme:'snow',rough:1.5,home:['RU'],tag:'three valleys · mountain passes',desc:'Three snowy valleys between Caucasus ridges. Passes in the middle and narrow tracks at both ends link them: hold a pass and you hold the valley.',
    slots:[[400,1100],[2800,1100],[620,330],[2580,1870],[620,1870],[2580,330]],cities:mirrorList([[1000,1100,80,'russia'],[1600,380,70,'russia']],'p'),
    water(M,R){const ph=R()*6.28;M.ridges.push({pts:polyline([[330,720],[800,680],[1350,760]],40,22,2,ph),hw:()=>95},{pts:polyline([[1850,700],[2400,740],[2900,690]],40,22,2,ph+1),hw:()=>95});mirrorMap(M,'p');M.peaks.push({x:1600,y:1100,r:80,rx:1.6,rot:0});}},
  crimea:{name:'Crimean Isthmus',min:4,max:6,sym:'point',theme:'green',home:['UA','RU'],tag:'two seas · isthmus · lagoons',desc:'Two seas squeeze the land into a wide isthmus. Lagoons split it into lanes, and the mountains on the shore guard the flanks.',
    slots:[[400,1100],[2800,1100],[620,330],[2580,1870],[620,1870],[2580,330]],cities:mirrorList([[1100,1000,90,'europe']],'p'),
    water(M,R){M.lakes.push({x:1600,y:150,r:470,rx:1.4,wob:a=>.06*Math.sin(a*3)});M.peaks.push({x:1250,y:1400,r:70,rx:1.6,rot:.3});M.lakes.push({x:1350,y:1050,r:55,rx:1.6,wob:a=>.12*Math.sin(a*2)});mirrorMap(M,'p');M.lakes.push({x:1600,y:1100,r:80,rx:1.2,wob:a=>.06*Math.cos(2*a)});}},
  punjab:{name:'Five Rivers',min:4,max:6,sym:'point',theme:'green',home:['PK','IN'],tag:'river plain · many bridges · farm villages',desc:'The Punjab plain: three rivers cross the farmland, with seven bridges and a market town between them. Choose your crossing.',
    slots:[[400,1100],[2800,1100],[620,330],[2580,1870],[620,1870],[2580,330]],cities:[[1600,1100,110,'southasia'],...mirrorList([[1300,500,70,'southasia']],'p')],
    water(M,R){const ph=R()*6.28,side=[];for(let y=-200;y<=2400;y+=40)side.push([1020+40*Math.sin(y*.004+ph)+(y-1100)*.08,y]);M.rivers.push({pts:side,hw:()=>58});M.bridgeAt=[[0,.25],[0,.75]];M.bridgeFrac=true;mirrorMap(M,'p');
      const mid=[];for(let y=-200;y<=2400;y+=40)mid.push([1600+70*Math.sin((y-1100)*.004),y]);M.rivers.push({pts:mid,hw:()=>66});M.bridgeAt.push([2,.2],[2,.5],[2,.8]);}},
  tihama:{name:'Tihama Coast',min:2,max:6,sym:'point',rough:1.4,home:['DW','SA'],tag:'Red Sea plain · escarpment · wadis',desc:'Yemen\'s hot Red Sea plain below a wall of mountains. Dry wadis are the roads and the port town in the middle is the prize.',
    slots:[[400,1100],[2800,1100],[620,330],[2580,1870],[620,1870],[2580,330]],cities:[[1600,1100,110,'mideast']],
    water(M,R){M.peaks.push({x:1000,y:520,r:100,rx:1.8,rot:.5},{x:1100,y:1620,r:95,rx:1.7,rot:-.4});M.ridges.push({pts:[[1300,500],[1380,800],[1320,1000]],hw:()=>50});mirrorMap(M,'p');}},
  najd:{name:'Najd Escarpment',min:6,max:8,sym:'quad',rough:1.2,home:['SA'],tag:'ring of cliffs · plateau oil · eight gaps',desc:'A ring of desert cliffs around the Najd plateau, with oil on top. Every base faces a cliff wall and has a gap on each side of it.',
    slots:ring8(880),oilAt:[[1600,1100]],
    water(M,R){const arc=(c,s)=>{const pts=[];for(let t=c-s;t<=c+s+1e-9;t+=.04)pts.push([1600+Math.cos(t)*450,1100+Math.sin(t)*450]);return pts;};
      M.ridges.push({pts:arc(0,.27),hw:()=>55},{pts:arc(-.785,.27),hw:()=>58},{pts:arc(-1.571,.27),hw:()=>58});mirrorMap(M,'x');mirrorMap(M,'y');}},
  ural:{name:'Ural Ridge',min:6,max:8,sym:'point',theme:'snow',rough:1.3,home:['RU'],tag:'mountain wall · three passes · east vs west',desc:'The Urals split the map from north to south: one pass in the middle split by a fortress hill and a narrow track at each end. Four bases a side.',
    slots:[[420,830],[2780,1370],[420,1370],[2780,830],[420,330],[2780,1870],[420,1870],[2780,330]],cities:mirrorList([[1000,1100,90,'russia']],'p'),
    water(M,R){const ph=R()*6.28;M.ridges.push({pts:polyline([[1600,380],[1560,640],[1610,880]],40,24,2,ph),hw:()=>115});M.lakes.push({x:1050,y:560,r:70,rx:1.5,wob:a=>.1*Math.sin(a*3)});M.peaks.push({x:900,y:1700,r:70,rx:1.5,rot:.4});mirrorMap(M,'p');M.peaks.push({x:1600,y:1100,r:70,rx:1.2,rot:0});}},
  aegean:{name:'Aegean Islands',min:6,max:8,sym:'point',theme:'green',home:['TR','GB','FR','GR','IT'],tag:'sea · island bridges · navy',desc:'Two coasts facing each other across the Aegean. Two islands carry bridges across the sea; the rock in the middle belongs to whoever rules the waves.',
    slots:[[420,830],[2780,1370],[420,1370],[2780,830],[420,330],[2780,1870],[420,1870],[2780,330]],
    water(M,R){const pts=[];for(let y=-200;y<=2400;y+=40)pts.push([1600+60*Math.sin((y-1100)*.003),y]);M.rivers.push({pts,hw:()=>460});
      M.islands.push({x:1600,y:560,r:150,rx:1.25,rot:0,wob:a=>.08*Math.sin(a*3)});M.bridgeAng.push([1290,560,1,0],[1910,560,-1,0]);
      M.islands.push({x:1600,y:1640,r:150,rx:1.25,rot:0,wob:a=>.08*Math.sin((a+Math.PI)*3)});M.bridgeAng.push([1910,1640,-1,0],[1290,1640,1,0]);M.islands.push({x:1600,y:1100,r:95,rx:1.3,rot:0,wob:()=>0});}},
  yangtze:{name:'Yangtze Gorges',min:6,max:8,sym:'point',theme:'green',rough:1.3,home:['CN'],tag:'great river · four bridges · gorge hills',desc:'The Yangtze cuts the map in two between steep gorge hills. Four bridges, towns at both ends of the middle ones, four bases on each bank.',
    slots:[[1250,330],[1950,1870],[1950,330],[1250,1870],[500,330],[2700,1870],[2700,330],[500,1870]],cities:mirrorList([[1300,760,80,'asia']],'p'),
    water(M,R){M.peaks.push({x:820,y:820,r:80,rx:1.8,rot:.1},{x:2350,y:780,r:70,rx:1.6,rot:-.1});mirrorMap(M,'p');
      const pts=[];for(let x=-200;x<=3400;x+=40)pts.push([x,1100+90*Math.sin((x-1600)*.0026)]);M.rivers.push({pts,hw:()=>105});M.bridgeAt=[[0,.2],[0,.4],[0,.6],[0,.8]];M.bridgeFrac=true;}},
  kuwait:{name:'Kuwait: Burgan Oil Fields',min:8,max:8,sym:'quad',rough:.9,home:['SA','AE'],tag:'eight-way war · oil field in the middle',desc:'Eight armies around Kuwait\'s Burgan oil field between Kuwait City, Jahra, and Ahmadi. The central derricks pay the most.',
    slots:ring8(880),
    oilAt:[[1600,1100],...ring8(250)],
    water(M,R){for(const a of [-.39,-1.18])M.peaks.push({x:1600+Math.cos(a)*640,y:1100+Math.sin(a)*640,r:55,rx:1.5,rot:a+1.57});M.lakes.push({x:2150,y:1100,r:40,rx:1.3,wob:a=>.1*Math.cos(2*a)});mirrorMap(M,'x');mirrorMap(M,'y');}},
  rhine:{name:'Rhine Front',min:8,max:8,sym:'point',theme:'green',home:['DE','FR','GB','PL'],tag:'river · four bridges · forest hills · four a side',desc:'Four armies on each bank of the Rhine: four bridges, river towns, and forested hills that hide flanking moves.',
    slots:[[420,830],[2780,1370],[420,1370],[2780,830],[420,330],[2780,1870],[420,1870],[2780,330]],cities:mirrorList([[1300,560,90,'europe'],[1250,1650,80,'europe']],'p'),
    water(M,R){M.peaks.push({x:900,y:1100,r:70,rx:1.6,rot:1.5},{x:1050,y:300,r:60,rx:1.5,rot:.2});mirrorMap(M,'p');
      const pts=[];for(let y=-200;y<=2400;y+=40)pts.push([1600+120*Math.sin((y-1100)*.0032),y]);M.rivers.push({pts,hw:()=>78});M.bridgeAt=[[0,.2],[0,.4],[0,.6],[0,.8]];M.bridgeFrac=true;}},
  hindukush:{name:'Hindu Kush',min:8,max:8,sym:'quad',theme:'snow',rough:1.4,home:['PK','IR'],tag:'eight valleys · central massif · ring road',desc:'Eight valleys around a snow massif. Ridges wall each valley off from the next, so armies meet on the road around the mountain - or go round the outside.',
    slots:ring8(880),
    oilAt:ring8(330),
    water(M,R){for(const a of [-.39,-1.18])M.ridges.push({pts:[[1600+Math.cos(a)*420,1100+Math.sin(a)*420],[1600+Math.cos(a)*740,1100+Math.sin(a)*740]],hw:()=>50});mirrorMap(M,'x');mirrorMap(M,'y');
      M.peaks.push({x:1600,y:1100,r:190,rx:1,rot:0});}},
  gulfoil:{name:'Gulf Oil Platforms',min:8,max:8,sym:'point',home:['AE','IR'],tag:'sea · oil islands · causeways · navy',desc:'Four bases on each shore of the Gulf. Three oil islands in the sea, each joined to both shores by causeways - and navies to cut them.',
    slots:[[1250,330],[1950,1870],[1950,330],[1250,1870],[500,330],[2700,1870],[2700,330],[500,1870]],oilAt:[[1600,1100],[1000,1100],[2200,1100]],
    water(M,R){const pts=[];for(let x=-300;x<=3500;x+=40)pts.push([x,1100+40*Math.sin((x-1600)*.003)]);M.rivers.push({pts,hw:()=>380});
      M.islands.push({x:1000,y:1100,r:110,rx:1.6,rot:0,wob:a=>.08*Math.sin(a*3)});M.bridgeAng.push([1000,850,0,1],[1000,1350,0,-1]);mirrorMap(M,'p');
      M.islands.push({x:1600,y:1100,r:120,rx:1.5,rot:0,wob:a=>.06*Math.cos(2*a)});M.bridgeAng.push([1600,850,0,1],[1600,1350,0,-1]);}},

  coral:{name:'Palau: Coral Archipelago',min:2,max:2,sym:'point',fieldMinB:300,tag:'archipelago · straits · offshore oil · naval duel',desc:'Palau\'s coral islands around Koror, Airai, and Peleliu. Narrow straits, bridges, and offshore oil rigs decide who rules the waves.',
    slots:[[640,1100],[2560,1100]],oilAt:[[1600,1100],[1060,520],[2140,1680],[1060,1780],[2140,420],[1600,430,1],[1600,1770,1]],
    water(M,R){M.lakes.push({x:1600,y:1100,r:6000,rx:1,wob:()=>0});const w=R()*6.28;
      const H={x:640,y:1100,r:380,rx:1.3,w:a=>.07*Math.sin(a*3+w)},NW={x:1060,y:520,r:150,rx:1.2,w:a=>.05*Math.sin(a*2+w)},SW={x:1060,y:1780,r:150,rx:1.2,w:a=>.05*Math.cos(a*2+w)},C={x:1600,y:1100,r:150,rx:1.4};
      for(const I of [H,NW,SW])navIsle(M,I);M.bridgeAng.push(navGap(H,NW),navGap(H,SW),navGap(NW,C),navGap(SW,C));mirrorMap(M,'p');navIsle(M,C);
      for(const [x,y] of [[1600,430],[1600,1770]])navIsle(M,{x,y,r:75,rx:1});}},
  hormuz:{name:'Hormuz Narrows',min:2,max:4,sym:'point',fieldMinB:300,tag:'desert strait · oil rigs · navy · two coasts',desc:'Two desert coasts face each other across a busy strait. Oil rigs stand in the channel, a rock island with a bridge splits it, and the only land route is the bridge - or the sea.',
    slots:[[780,560],[2420,1640],[2420,560],[780,1640]],oilAt:[[1600,1100],[1000,1100,1],[2200,1100,1],[1600,520],[1600,1680]],
    water(M,R){const pts=[];for(let x=-200;x<=3400;x+=40)pts.push([x,1100+36*Math.sin((x-1600)*.003)]);M.rivers.push({pts,hw:()=>300});M.bridgeAt=[[0,.12],[0,.88]];M.bridgeFrac=true;
      navIsle(M,{x:1600,y:1100,r:130,rx:2.3,w:a=>.05*Math.sin(a*3)});M.bridgeAng.push([1600,885,0,1],[1600,1315,0,-1]);
      for(const x of [1000,2200])navIsle(M,{x,y:1100,r:75,rx:1});}},
  harbour:{name:'Rotterdam: Maas Harbor',min:2,max:4,sym:'point',fieldMinB:300,tag:'harbor city · channel · open bays · landings',desc:'Rotterdam, Europoort, and Dordrecht straddle the Maas shipping channel between two bays. Bridges link both banks while fleets contest the water.',
    slots:[[760,560],[2440,1640],[2440,560],[760,1640]],oilAt:[[1600,1100],[1600,520],[1600,1680],[300,1100,1],[2900,1100,1]],
    water(M,R){const pts=[];for(let x=-200;x<=3400;x+=40)pts.push([x,1100+30*Math.sin((x-1600)*.004)]);M.rivers.push({pts,hw:()=>190});M.bridgeAt=[[0,.347],[0,.653]];M.bridgeFrac=true;
      M.lakes.push({x:-100,y:1100,r:620,rx:1,wob:a=>.05*Math.sin(a*3)});M.lakes.push({x:3300,y:1100,r:620,rx:1,wob:a=>.05*Math.sin(-a*3)});
      navIsle(M,{x:1600,y:1100,r:70,rx:2.4});M.bridgeAng.push([1600,970,0,1],[1600,1230,0,-1]);
      for(const x of [300,2900])navIsle(M,{x,y:1100,r:75,rx:1});}},
  atoll:{name:'Marshall Islands, Pacific',min:6,max:8,sym:'point',fieldMinB:300,tag:'ocean · island bases · offshore oil · big navies',desc:'Eight island bases around Kwajalein, Majuro, and Eniwetok in the Pacific. Bridges and sea lanes link the ring around offshore oil rigs.',
    slots:[[560,430],[2640,1770],[1600,380],[1600,1820],[2640,430],[560,1770],[560,1100],[2640,1100]],oilAt:[[1600,1100],[1100,760,1],[2100,1440,1],[1100,1440,1],[2100,760,1]],
    water(M,R){M.lakes.push({x:1600,y:1100,r:6000,rx:1,wob:()=>0});const w=R()*6.28,mk=(x,y,k)=>({x,y,r:290,rx:1.45,w:a=>.05*Math.sin(a*3+w+k)});
      const I=[mk(560,430,0),mk(1600,380,1),mk(2640,430,2),mk(2640,1100,3),mk(2640,1770,4),mk(1600,1820,5),mk(560,1770,6),mk(560,1100,7)],C={x:1600,y:1100,r:190,rx:1.5};
      for(const i of I)navIsle(M,i);navIsle(M,C);for(let i=0;i<8;i++)M.bridgeAng.push(navGap(I[i],I[(i+1)%8]));for(const i of [1,3,5,7])M.bridgeAng.push(navGap(I[i],C));
      for(const [x,y] of [[1100,760],[2100,1440],[1100,1440],[2100,760]])navIsle(M,{x,y,r:75,rx:1});}},
};
const MAP_KEYS=Object.keys(MAPS);
// Start positions for 6 and 8 players: a ring around the middle, so every base has two neighbours and no one starts
// squeezed between rivals in the middle of a row (AI-vs-AI batches showed the middle of a row loses most free-for-alls).
// Generated (orch/mapfair.mjs batches, then nudging a regular hexagon / octagon of radius ~880) off water, rock and towns (same ground on every seed); mirrored on symmetric maps.
const MAP_RINGS={
  strait:{sl6:[[711,1111],[2489,1089],[1150,321],[2050,1879],[1150,1879],[2050,321]],sl8:[[720,1100],[2480,1100],[1038,374],[2162,1826],[978,1722],[2222,478],[1600,220],[1600,1980]]},
  rivers:{sl6:[[700,1100],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]]},
  delta:{sl6:[[700,1100],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]]},
  oasis:{sl6:[[1600,220],[1600,1980],[2362,660],[838,1540],[2362,1540],[838,660]],sl8:[[824,1421],[2376,779],[824,779],[2376,1421],[1279,324],[1921,1876],[1309,1876],[1891,324]]},
  plateau:{sl6:[[700,1100],[2500,1100],[1139,310],[2061,1890],[1150,1879],[2050,321]],sl8:[[720,1100],[2480,1100],[978,478],[2222,1722],[978,1722],[2222,478],[1600,220],[1600,1980]]},
  hormuz:{sl6:[[315,1069],[2975,838],[1000,407],[2200,1793],[1000,1793],[2200,407]],sl8:[[320,1100],[2995,890],[716,513],[2452,1719],[732,1776],[2484,513],[1600,270],[1600,1930]]},
  arctic:{sl6:[[700,1100],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]],sl8:[[720,1100],[2480,1100],[978,478],[2222,1722],[978,1722],[2222,478],[1245,157],[1955,2043]]},
  zagros:{sl6:[[1600,220],[1600,1980],[2362,660],[838,1540],[2362,1540],[838,660]],sl8:[[824,1421],[2376,779],[824,779],[2376,1421],[1339,324],[1861,1876],[1339,1876],[1861,324]]},
  lebanon:{sl6:[[700,1100],[2622,1159],[1150,261],[2019,1702],[1150,1879],[1997,268]]},
  persia:{sl6:[[760,1100],[2440,1100],[1133,578],[2020,1827],[1180,1827],[2035,537]],sl8:[[538,1406],[2662,794],[538,794],[2662,1406],[1113,566],[2040,1839],[1160,1839],[2040,481]]},
  mesopotamia:{sl6:[[711,1111],[2468,1068],[1150,321],[2050,1879],[1150,1879],[2050,321]]},
  yemen:{sl6:[[1600,340],[1480,1560],[2596,720],[604,1480],[2596,1480],[604,720]]},
  volga:{sl6:[[700,1100],[2500,1100],[1015,321],[2050,1879],[1049,1909],[2050,321]],sl8:[[445,1418],[2755,782],[445,782],[2755,1418],[1047,333],[2078,1867],[1122,1867],[2078,333]]},
  heartland:{sl6:[[700,1100],[2584,1206],[1015,321],[2050,1879],[1075,1879],[2050,321]],sl8:[[445,1418],[2656,650],[445,782],[2755,1403],[1047,333],[2078,1867],[1111,1878],[2078,333]]},
  bosphorus:{sl6:[[760,1100],[2440,1100],[1180,418],[2041,1806],[1169,1816],[2052,405]],sl8:[[824,1421],[2376,779],[824,779],[2376,1421],[1210,403],[2025,1816],[1279,1831],[1921,399]]},
  golan:{sl6:[[941,979],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2230,321]]},
  fulda:{sl6:[[520,1100],[2680,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]],sl8:[[558,1130],[2642,1070],[978,478],[2222,1722],[978,1722],[2222,478],[1600,220],[1600,1980]]},
  dnipro:{sl6:[[700,1100],[2500,1100],[1150,321],[2125,1879],[1150,1879],[2125,321]],sl8:[[445,1418],[2755,782],[445,782],[2755,1418],[1122,333],[2078,1867],[1122,1867],[2078,333]]},
  rubalkhali:{sl6:[[700,1100],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]],sl8:[[720,1100],[2480,1100],[978,478],[2222,1722],[978,1722],[2222,478],[1600,220],[1600,1980]]},
  indus:{sl6:[[760,1100],[2440,1025],[1191,384],[2020,1827],[1180,1827],[2004,522]]},
  kashmir:{sl6:[[1600,220],[1600,1980],[2362,660],[838,1540],[2452,1540],[748,660]]},
  taiwan:{sl6:[[400,1100],[2800,1100],[1000,407],[2358,1678],[1000,1793],[2200,407]]},
  dmz:{sl6:[[1600,280],[1600,1920],[2299,701],[890,1510],[2310,1510],[890,690]],sl8:[[824,1421],[2316,779],[824,779],[2376,1421],[1429,324],[1921,1876],[1474,1876],[1921,324]]},
  nile:{sl6:[[1600,300],[1600,1900],[2759,700],[529,1532],[2759,1500],[561,700]],sl8:[[445,1418],[2755,782],[445,782],[2755,1418],[1122,333],[2078,1867],[1296,1985],[2078,333]]},
  sahara:{sl6:[[700,1100],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]]},
  caucasus:{sl6:[[700,1100],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]]},
  crimea:{sl6:[[400,1100],[2800,1100],[885,565],[2315,1635],[842,1678],[2358,522]]},
  punjab:{sl6:[[700,1100],[2500,1100],[1234,215],[1966,1985],[1351,1817],[1849,383]]},
  najd:{sl6:[[700,1100],[2500,1100],[1150,321],[2050,1879],[1150,1879],[2050,321]]},
  ural:{sl6:[[700,1100],[2500,1100],[1165,321],[2035,1879],[1150,1879],[2050,321]],sl8:[[769,1444],[2431,756],[769,756],[2431,1444],[1256,269],[1944,1931],[1256,1931],[1944,269]]},
  aegean:{sl6:[[700,1100],[2500,1100],[910,321],[2290,1879],[1003,1848],[2197,352]]},
  yangtze:{sl6:[[1600,220],[1600,1980],[2317,582],[883,1618],[2362,1585],[838,615]],sl8:[[645,1312],[2555,888],[978,478],[2222,1722],[978,1722],[2222,478],[1600,220],[1600,1980]]},
  rhine:{sl6:[[700,1100],[2500,1100],[1224,173],[1976,2027],[1150,1894],[2050,306]],sl8:[[769,1444],[2431,756],[769,756],[2431,1444],[1288,237],[1912,1963],[1256,1931],[1944,269]]},
  gulfoil:{sl6:[[1600,220],[1600,1980],[2378,571],[822,1629],[2408,1683],[792,517]],sl8:[[800,1621],[2400,579],[694,544],[2506,1656],[1256,269],[1944,1931],[1256,1931],[1944,269]]},
};
for(const k in MAP_RINGS)Object.assign(MAPS[k],MAP_RINGS[k]);
let BASE_SLOTS=MAPS.strait.slots;
let BASES=BASE_SLOTS.slice(0,2);
// Start positions: by default players take the map's first n slots. Players can pick their slot in the battle setup
// (pick: one slot for player 0, or an array with a slot per player, -1 = random; a slot named twice counts once): the
// picks are kept and everyone on Random is placed by farthest-point choice so nobody starts next door to anyone.
// Same picks = same bases on every machine (no random numbers are used).
// A map may give its own start positions for a player count (sl6, sl8...): a ring where every base has the same number of
// neighbours, so nobody starts squeezed in the middle of a row.
function slotsOf(D,n){return (n&&D['sl'+n])||D.slots;}
function slotOrder(D,n,pick){const S=slotsOf(D,n).slice(0,D.max||D.slots.length);n=Math.max(2,Math.min(S.length,n));
  const out=[];for(let i=0;i<n;i++){const v=Array.isArray(pick)?pick[i]:i===0?pick:-1;out.push(Number.isInteger(v)&&v>=0&&v<S.length&&!out.includes(v)?v:-1);}
  if(!out.some(v=>v>=0))return S.slice(0,n).map((_,i)=>i);
  for(let k=0;k<n;k++){if(out[k]>=0)continue;const tk=out.filter(v=>v>=0);let best=-1,bd=-1;for(let i=0;i<S.length;i++){if(tk.includes(i))continue;const d=Math.min(...tk.map(j=>Math.hypot(S[i][0]-S[j][0],S[i][1]-S[j][1])));if(d>bd+1e-6){bd=d;best=i;}}out[k]=best;}return out;}
// the start slots a battle of n players on map mk offers, as [x,y] fractions of the map (the setup screen's picker)
function startSpots(mk,n){const D=MAPS[mk]||MAPS.strait;return slotsOf(D,n).slice(0,D.max||D.slots.length).map(([x,y])=>[x/3200,y/2200]);}
function setBases(n,mk,pick){const D=MAPS[mk]||MAPS.strait;BASE_SLOTS=slotsOf(D,Math.max(2,Math.min(D.max||8,n))).map(([x,y])=>[x*WK,y*WK]);BASES=slotOrder(D,n,pick).map(i=>BASE_SLOTS[i]);}
let EF_R=8;let EF_W=Math.ceil(MAPW/EF_R)+1,EF_H=Math.ceil(MAPH/EF_R)+1;
function segDist(px,py,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy||1;let t=((px-ax)*dx+(py-ay)*dy)/L;t=Math.max(0,Math.min(1,t));const qx=ax+dx*t,qy=ay+dy*t;return[Math.hypot(px-qx,py-qy),t];}
// Driving distance from (x,y) to every ground cell (8-way moves, no cutting corners past rock or water), in world units;
// 1e9 = can't get there. Used to place supply fairly (same route length for every base).
// eight start positions on a circle around the centre (pairs face each other through it), in design units
function ring8(r){return [Math.PI,0,-2.356,.785,2.356,-.785,-1.571,1.571].map(a=>[Math.round(1600+Math.cos(a)*r),Math.round(1100+Math.sin(a)*r)]);}
// Symmetric maps: copy every feature made so far, mirrored left-right ('x'), top-bottom ('y') or through the centre
// ('p'), wobbles and ridge roughness included, so both sides get exactly the same ground. Call 'x' then 'y' for four-way.
function mirrorMap(M,mode){const W=MAPW,H=MAPH,fx=mode!=='y',fy=mode!=='x',P=([x,y])=>[fx?W-x:x,fy?H-y:y],A=mode==='x'?a=>Math.PI-a:mode==='y'?a=>-a:a=>a+Math.PI,Rt=r=>mode==='p'?r:-r,nr=M.rivers.length;
  for(const rv of M.rivers.slice(0,nr)){const h=rv.hw;M.rivers.push({pts:rv.pts.map(P),hw:(t,x)=>h(t,fx?W-x:x)});}
  for(const L of M.lakes.slice()){const w=L.wob;M.lakes.push(Object.assign({},L,{x:fx?W-L.x:L.x,y:fy?H-L.y:L.y,wob:a=>w(A(a))}));}
  for(const I of M.islands.slice()){const w=I.wob;M.islands.push(Object.assign({},I,{x:fx?W-I.x:I.x,y:fy?H-I.y:I.y,rot:Rt(I.rot||0),wob:a=>w(A(a))}));}
  for(const rg of M.ridges.slice())M.ridges.push({pts:rg.pts.map(P),hw:rg.hw,sfx:!!rg.sfx!==fx,sfy:!!rg.sfy!==fy});
  for(const K of M.peaks.slice()){const am=K.am;M.peaks.push(Object.assign({},K,{x:fx?W-K.x:K.x,y:fy?H-K.y:K.y,rot:Rt(K.rot||0),wx:K.wx!=null?K.wx:K.x,am:am?a=>am(A(a)):A}));}
  if(M.bridgeAt)M.bridgeAt=M.bridgeAt.concat(M.bridgeAt.filter(([ri])=>ri<nr).map(([ri,at])=>[ri+nr,at]));
  M.bridgeAng=M.bridgeAng.concat(M.bridgeAng.map(([x,y,nx,ny])=>[fx?W-x:x,fy?H-y:y,fx?-nx:nx,fy?-ny:ny]));}
// [x,y,...] lists mirrored the same way (cities, slots): returns the list followed by its mirror image
function mirrorList(L,mode){return L.concat(L.map(([x,y,...r])=>[mode!=='y'?3200-x:x,mode!=='x'?2200-y:y,...r]));}
// a river/ridge line through points, with an optional gentle wiggle
function polyline(P,step,amp,f,ph){const pts=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/(step||40))),nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L;
  for(let k=0;k<n;k++){const t=k/n,w=(amp||0)*Math.sin((i+t)*(f||3)+(ph||0))*Math.sin(t*Math.PI);pts.push([a[0]+(b[0]-a[0])*t+nx*w,a[1]+(b[1]-a[1])*t+ny*w]);}}pts.push(P[P.length-1].slice());return pts;}
function gridDist(grid,x,y){const N=GW*GH,D=new Float64Array(N).fill(1e9),ps=v=>v===0||v===2,hk=[],hv=[];let s=-1;
  const cx0=Math.floor(x/CELL),cy0=Math.floor(y/CELL);if(cx0>=0&&cy0>=0&&cx0<GW&&cy0<GH&&ps(grid[cy0*GW+cx0]))s=cy0*GW+cx0;
  for(let r=1;r<16&&s<0;r++){const yT=cy0-r,yB=cy0+r,xL=cx0-r,xR=cx0+r;
    if(yT>=0&&yT<GH)for(let dx=-r;dx<=r;dx++){const X=cx0+dx;if(X>=0&&X<GW&&ps(grid[yT*GW+X])){s=yT*GW+X;break;}}
    if(s<0)for(let dy=-r+1;dy<r;dy++){const Y=cy0+dy;if(Y<0||Y>=GH)continue;if(xL>=0&&xL<GW&&ps(grid[Y*GW+xL])){s=Y*GW+xL;break;}if(xR>=0&&xR<GW&&ps(grid[Y*GW+xR])){s=Y*GW+xR;break;}}
    if(s<0&&yB>=0&&yB<GH)for(let dx=-r;dx<=r;dx++){const X=cx0+dx;if(X>=0&&X<GW&&ps(grid[yB*GW+X])){s=yB*GW+X;break;}}}
  if(s<0)return D;
  const push=(k,v)=>{let i=hk.length;hk.push(k);hv.push(v);while(i>0){const q=(i-1)>>1;if(hk[q]<=k)break;hk[i]=hk[q];hv[i]=hv[q];i=q;}hk[i]=k;hv[i]=v;};
  const pop=()=>{const v=hv[0],lk=hk.pop(),lv=hv.pop(),n=hk.length;if(n){let i=0;for(;;){let c=2*i+1;if(c>=n)break;if(c+1<n&&hk[c+1]<hk[c])c++;if(hk[c]>=lk)break;hk[i]=hk[c];hv[i]=hv[c];i=c;}hk[i]=lk;hv[i]=lv;}return v;};
  const DG=CELL*1.41421356;D[s]=0;push(0,s);
  while(hk.length){const k=hk[0],c=pop();if(k>D[c])continue;const cx=c%GW,cy=(c-cx)/GW;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(!ps(grid[n]))continue;
      if(dx&&dy&&(!ps(grid[cy*GW+nx])||!ps(grid[ny*GW+cx])))continue;const nd=k+(dx&&dy?DG:CELL);if(nd<D[n]){D[n]=nd;push(nd,n);}}}
  return D;}
// Complexity pass (Abdullah 2026-10-30: "maps need to be bigger and more complex"). Between every pair of
// neighbouring start positions (Gabriel graph of the bases in play): a ravine on the
// line halfway between them with three bridges, rock spurs that split each approach into lanes, woods in front of the
// flank bridges (infantry cover, vehicles slow down) and a village on each flank past the ravine's ends: five ways
// across. Every feature is mirrored across that halfway line, so both bases see the same ground. Anything that would
// touch existing water, rock, a city, the map edge or a base is left out (as a mirrored pair). Design coords (3200x2200).
// A map can opt out with plain:true, or for some player counts with plain:[n,...] (where AI batches found a hot seat).
function addComplexity(M,D){M.woods=M.woods||[];M.genCities=[];
  if(D.plain===true||(D.plain||[]).includes(BASES.length)||M.islands.length)return;
  const S=BASES.map(([x,y])=>[x/WK,y/WK]),N=S.length,u=1/WK; // margins below are world units (bases don't grow with the map)if(N<2)return;
  const RV=M.rivers.slice(),RG=M.ridges.slice(),CT=(D.cities||[]).slice();
  const clr=(x,y)=>{let c=Math.min(x-110,y-110,3090-x,2090-y);
    for(const rv of RV){const P=rv.pts;for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1];if(Math.max(Math.min(Math.abs(a[0]-x),Math.abs(b[0]-x)),Math.min(Math.abs(a[1]-y),Math.abs(b[1]-y)))-60>c+700)continue;c=Math.min(c,segDist(x,y,a[0],a[1],b[0],b[1])[0]-rv.hw(.5,a[0])*1.15-30);}}
    for(const L of M.lakes)c=Math.min(c,Math.hypot((x-L.x)/(L.rx||1),y-L.y)-L.r*1.35);
    for(const rg of RG){const P=rg.pts,h=rg.hw()*1.3;for(let k=0;k<P.length-1;k++)c=Math.min(c,segDist(x,y,P[k][0],P[k][1],P[k+1][0],P[k+1][1])[0]-h);}
    for(const K of M.peaks)c=Math.min(c,Math.hypot(x-K.x,y-K.y)-K.r*Math.max(1,K.rx||1)*1.25);
    for(const C of CT)c=Math.min(c,Math.hypot(x-C[0],y-C[1])-C[2]*1.2);
    for(const [sx,sy] of S)c=Math.min(c,Math.hypot(x-sx,y-sy)-760*u);
    return c;};
  const ok=(pts,m)=>pts.every(([x,y])=>clr(x,y)>m);
  const vs=(CT[0]&&CT[0][3])||({snow:'russia',green:'europe'})[M.theme]||'mideast';let wi=1;
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const mx=(S[i][0]+S[j][0])/2,my=(S[i][1]+S[j][1])/2,L=Math.hypot(S[j][0]-S[i][0],S[j][1]-S[i][1]);
    if(L<1500*u||S.some((q,k)=>k!==i&&k!==j&&Math.hypot(q[0]-mx,q[1]-my)<L*.53))continue;
    const dx=(S[j][0]-S[i][0])/L,dy=(S[j][1]-S[i][1])/L,nx=-dy,ny=dx,P=(a,b)=>[mx+dx*a*L+nx*b*L,my+dy*a*L+ny*b*L];
    // ravine with bridges: it lies on the halfway line itself, so it is cut wherever it would meet other ground features
    // (every piece is still the same for both bases); a long piece gets three bridges, a short one one
    {let run=[];const flush=()=>{if(run.length*.02>=.12){M.rivers.push({pts:run.filter((q,k)=>k%5===0||k===run.length-1),hw:t=>(66+18*Math.sin(t*9.42))*u,gen:1});const n=run.length,f=n*.02>=.36?[.5,.17,.83]:[.5];for(const u of f){const q=run[Math.round((n-1)*u)];M.bridgeAng.push([q[0],q[1],dx,dy]);}}run=[];};
     for(let s=-.42;s<=.42+1e-9;s+=.02){const q=P(0,s);if(clr(q[0],q[1])>230*u)run.push(q);else flush();}flush();}
    // rock spurs either side of the centre lane, on both approaches
    for(const b of [-.14,.14])for(const a1 of [.32,.26,.21,.17]){const sp=[];for(const sg of [-1,1]){const seg=[];for(let a=.07;a<=a1+1e-9;a+=.03)seg.push(P(sg*a,b));sp.push(seg);}
      if(!ok(sp[0].concat(sp[1]),40*u))continue;for(const seg of sp)M.ridges.push({pts:[seg[0],seg[seg.length-1]],hw:()=>90*u,gen:1});break;}
    // woods in front of the flank bridges
    for(const b of [-.27,.27]){const r=Math.max(140*u,Math.min(240*u,.075*L)),A=P(-.2,b),B=P(.2,b);if(clr(A[0],A[1])<r*.6||clr(B[0],B[1])<r*.6)continue;
      M.woods.push({x:A[0],y:A[1],r,seed:wi,ax:dx,ay:dy,m:0},{x:B[0],y:B[1],r,seed:wi,ax:dx,ay:dy,m:1});wi++;}
    // a village on each flank, past the ravine's ends
    for(const b of [-.57,.57]){const q=P(0,b);if(clr(q[0],q[1])>200*u)M.genCities.push([q[0],q[1],70,vs]);}}}
function seasonOf(mk){const D=MAPS[mk];return D?(D.ssn||(D.theme==='snow'?3:1)):1;}
let NO_TOWNS=false;   /* set by newGame around mkMap for a Battle game: no towns at all */
function mkMap(seed,mk,ssn){
  mk=MAPS[mk]?mk:'strait';const D=MAPS[mk];
  srand=mulberry(seed);const R=srand;
  const M={seed,key:mk,name:D.name,rough:D.rough||1,theme:D.theme||'desert',amphib:!!D.amphib,rivers:[],lakes:[],islands:[],ridges:[],peaks:[],bridgeAng:[],bridges:[]};
  {const sw=MAPW,sh=MAPH;MAPW=3200;MAPH=2200;try{D.water(M,R);}finally{MAPW=sw;MAPH=sh;}}
  addComplexity(M,D);
  // the map is designed at 3200 x 2200: scale every feature to the current world size
  if(WK!==1){const k=WK,P=p=>p.map(([x,y])=>[x*k,y*k]);
    for(const rv of M.rivers){rv.pts=P(rv.pts);const h0=rv.hw;rv.hw=(t,x)=>h0(t,x/k)*k;}
    for(const L of M.lakes){L.x*=k;L.y*=k;L.r*=k;}for(const I of M.islands){I.x*=k;I.y*=k;I.r*=k;}
    for(const rg of M.ridges){rg.pts=P(rg.pts);const h0=rg.hw;rg.hw=()=>h0()*k;}for(const pk of M.peaks){pk.x*=k;pk.y*=k;pk.r*=k;if(pk.wx!=null)pk.wx*=k;}
    if(M.bridgeAt&&!M.bridgeFrac)M.bridgeAt=M.bridgeAt.map(([ri,at])=>[ri,at*k]);M.bridgeAng=M.bridgeAng.map(([x,y,nx,ny])=>[x*k,y*k,nx,ny]);}
  // edge field
  const EF=new Float32Array(EF_W*EF_H).fill(-1000);
  const _mkSegB=P=>{const n=P.length-1,ax=new Float64Array(n),ay=new Float64Array(n),dx=new Float64Array(n),dy=new Float64Array(n),L=new Float64Array(n),mnx=new Float64Array(n),mxx=new Float64Array(n),mny=new Float64Array(n),mxy=new Float64Array(n);
    const ng=(n+7)>>3,gmnx=new Float64Array(ng),gmxx=new Float64Array(ng),gmny=new Float64Array(ng),gmxy=new Float64Array(ng);
    for(let k=0;k<n;k++){const a=P[k],b=P[k+1],x0=a[0],y0=a[1],x1=b[0],y1=b[1],ex=x1-x0,ey=y1-y0;
      ax[k]=x0;ay[k]=y0;dx[k]=ex;dy[k]=ey;L[k]=ex*ex+ey*ey||1;
      mnx[k]=x0<x1?x0:x1;mxx[k]=x0>x1?x0:x1;mny[k]=y0<y1?y0:y1;mxy[k]=y0>y1?y0:y1;}
    for(let g=0;g<ng;g++){const s=g<<3,e=Math.min(n,s+8);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
      for(let k=s;k<e;k++){if(mnx[k]<x0)x0=mnx[k];if(mxx[k]>x1)x1=mxx[k];if(mny[k]<y0)y0=mny[k];if(mxy[k]>y1)y1=mxy[k];}
      gmnx[g]=x0;gmxx[g]=x1;gmny[g]=y0;gmxy[g]=y1;}
    return{n,ng,ax,ay,dx,dy,L,mnx,mxx,mny,mxy,gmnx,gmxx,gmny,gmxy};};
  for(const rv of M.rivers){const P=rv.pts;let acc=[0];for(let i=1;i<P.length;i++)acc.push(acc[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]));rv.len=acc[acc.length-1];rv.acc=acc;
    let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;for(const [x,y] of P){mnx=Math.min(mnx,x);mxx=Math.max(mxx,x);mny=Math.min(mny,y);mxy=Math.max(mxy,y);}let hmax=0;for(let q=0;q<=20;q++)hmax=Math.max(hmax,rv.hw(q/20,mnx+(mxx-mnx)*q/20));const pad=hmax+650;
    const S=_mkSegB(P);if(S.n<=0)continue;const{n,ng,ax,ay,dx,dy,L,mnx:smnx,mxx:smxx,mny:smny,mxy:smxy,gmnx,gmxx,gmny,gmxy}=S;
    const j0=Math.max(0,Math.floor((mny-pad)/EF_R)),j1=Math.min(EF_H-1,Math.ceil((mxy+pad)/EF_R)),i0=Math.max(0,Math.floor((mnx-pad)/EF_R)),i1=Math.min(EF_W-1,Math.ceil((mxx+pad)/EF_R));
    let lastK=0;
    for(let j=j0;j<=j1;j++){const y=j*EF_R;if(y<mny-pad||y>mxy+pad)continue;const row=j*EF_W;for(let i=i0;i<=i1;i++){const x=i*EF_R;if(x<mnx-pad||x>mxx+pad)continue;let bd=pad,bd2=pad*pad,bi=-1,bt=0;
      if(lastK<n){const lk=lastK,tol0=bd+1e-6;if(x>=smnx[lk]-tol0&&x<=smxx[lk]+tol0&&y>=smny[lk]-tol0&&y<=smxy[lk]+tol0){let t=((x-ax[lk])*dx[lk]+(y-ay[lk])*dy[lk])/L[lk];if(t<0)t=0;else if(t>1)t=1;const ex=x-(ax[lk]+dx[lk]*t),ey=y-(ay[lk]+dy[lk]*t),d2=ex*ex+ey*ey;if(d2<=bd2*1.000001){const d=Math.hypot(ex,ey);if(d<bd){bd=d;bd2=d*d;bi=lk;bt=t;}}}}
      for(let g=0;g<ng;g++){const tol=bd+1e-6;if(x<gmnx[g]-tol||x>gmxx[g]+tol||y<gmny[g]-tol||y>gmxy[g]+tol)continue;
        const gs=g<<3,ge=gs+8<n?gs+8:n;
        for(let k=gs;k<ge;k++){if(x<smnx[k]-tol||x>smxx[k]+tol||y<smny[k]-tol||y>smxy[k]+tol)continue;
          let t=((x-ax[k])*dx[k]+(y-ay[k])*dy[k])/L[k];if(t<0)t=0;else if(t>1)t=1;const ex=x-(ax[k]+dx[k]*t),ey=y-(ay[k]+dy[k]*t),d2=ex*ex+ey*ey;
          if(d2<=bd2*1.000001){const d=Math.hypot(ex,ey);if(d<bd||(bi>=0&&d===bd&&k<bi)){bd=d;bd2=d*d;bi=k;bt=t;}}}}
      if(bi<0)continue;lastK=bi;const qx=ax[bi]+dx[bi]*bt;const e=rv.hw((acc[bi]+(acc[bi+1]-acc[bi])*bt)/rv.len,qx)-bd;const k2=row+i;if(e>EF[k2])EF[k2]=e;}}}
  for(const L of M.lakes){const rad=L.r*1.6+600,rx=Math.abs(L.rx||1),j0=Math.max(0,Math.floor((L.y-rad)/EF_R)),j1=Math.min(EF_H-1,Math.ceil((L.y+rad)/EF_R)),i0=Math.max(0,Math.floor((L.x-rad*rx)/EF_R)),i1=Math.min(EF_W-1,Math.ceil((L.x+rad*rx)/EF_R));
    for(let j=j0;j<=j1;j++){const y=j*EF_R;for(let i=i0;i<=i1;i++){const x=i*EF_R,dx=(x-L.x)/L.rx,dy=y-L.y,d=Math.hypot(dx,dy);if(d>rad)continue;const a=Math.atan2(dy,dx);const e=(L.r*(1+L.wob(a))-d)*Math.min(1,L.rx*.9);const k2=j*EF_W+i;if(e>EF[k2])EF[k2]=e;}}}
  for(const I of M.islands){const rad=I.r*1.6+400,bx=rad*Math.max(1,Math.abs(I.rx||1)),c=Math.cos(-I.rot),sn=Math.sin(-I.rot),j0=Math.max(0,Math.floor((I.y-bx)/EF_R)),j1=Math.min(EF_H-1,Math.ceil((I.y+bx)/EF_R)),i0=Math.max(0,Math.floor((I.x-bx)/EF_R)),i1=Math.min(EF_W-1,Math.ceil((I.x+bx)/EF_R));
    for(let j=j0;j<=j1;j++){const y=j*EF_R;for(let i=i0;i<=i1;i++){const x=i*EF_R,qx=x-I.x,qy=y-I.y,lx=(qx*c-qy*sn)/I.rx,ly=qx*sn+qy*c,d=Math.hypot(lx,ly);if(d>rad)continue;const e=(I.r*(1+I.wob(Math.atan2(ly,lx)))-d)*Math.min(1,I.rx*.9);const k2=j*EF_W+i;if(-e<EF[k2])EF[k2]=-e;}}}
  // every start position keeps dry ground for its base: no shore comes within ~300 of a slot, so a wobbly coastline
  // or lake edge (they vary with the seed) can't swallow part of a base. Uses all slots, so it doesn't depend on who picked which.
  for(const [sx,sy] of BASE_SLOTS){const r0=300,i0=Math.max(0,Math.floor((sx-r0)/EF_R)),i1=Math.min(EF_W-1,Math.ceil((sx+r0)/EF_R)),j0=Math.max(0,Math.floor((sy-r0)/EF_R)),j1=Math.min(EF_H-1,Math.ceil((sy+r0)/EF_R));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(i*EF_R-sx,j*EF_R-sy);if(d>=r0)continue;const k2=j*EF_W+i;if(EF[k2]>d-r0)EF[k2]=d-r0;}}
  M.EF=EF;
  // mountains: positive inside a ridge or peak (distance in from its foot)
  const MF=new Float32Array(EF_W*EF_H).fill(-1000);
  for(const rv of M.ridges){const P=rv.pts;let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;for(const [x,y] of P){if(x<mnx)mnx=x;if(x>mxx)mxx=x;if(y<mny)mny=y;if(y>mxy)mxy=y;}
    const S=_mkSegB(P);if(S.n<=0)continue;const{n,ng,ax,ay,dx,dy,L,mnx:smnx,mxx:smxx,mny:smny,mxy:smxy,gmnx,gmxx,gmny,gmxy}=S;
    const j0=Math.max(0,Math.floor((mny-500)/EF_R)),j1=Math.min(EF_H-1,Math.ceil((mxy+500)/EF_R)),i0=Math.max(0,Math.floor((mnx-500)/EF_R)),i1=Math.min(EF_W-1,Math.ceil((mxx+500)/EF_R));
    const hw=rv.hw(),sfx=rv.sfx,sfy=rv.sfy;let lastK=0;
    for(let j=j0;j<=j1;j++){const y=j*EF_R,row=j*EF_W;for(let i=i0;i<=i1;i++){const x=i*EF_R;let bd=500,bd2=250000,bi=-1;
      if(lastK<n){const lk=lastK,tol0=bd+1e-6;if(x>=smnx[lk]-tol0&&x<=smxx[lk]+tol0&&y>=smny[lk]-tol0&&y<=smxy[lk]+tol0){let t=((x-ax[lk])*dx[lk]+(y-ay[lk])*dy[lk])/L[lk];if(t<0)t=0;else if(t>1)t=1;const ex=x-(ax[lk]+dx[lk]*t),ey=y-(ay[lk]+dy[lk]*t),d2=ex*ex+ey*ey;if(d2<=bd2*1.000001){const d=Math.hypot(ex,ey);if(d<bd){bd=d;bd2=d*d;bi=lk;}}}}
      for(let g=0;g<ng;g++){const tol=bd+1e-6;if(x<gmnx[g]-tol||x>gmxx[g]+tol||y<gmny[g]-tol||y>gmxy[g]+tol)continue;
        const gs=g<<3,ge=gs+8<n?gs+8:n;
        for(let k=gs;k<ge;k++){if(x<smnx[k]-tol||x>smxx[k]+tol||y<smny[k]-tol||y>smxy[k]+tol)continue;
          let t=((x-ax[k])*dx[k]+(y-ay[k])*dy[k])/L[k];if(t<0)t=0;else if(t>1)t=1;const ex=x-(ax[k]+dx[k]*t),ey=y-(ay[k]+dy[k]*t),d2=ex*ex+ey*ey;
          if(d2<=bd2*1.000001){const d=Math.hypot(ex,ey);if(d<bd){bd=d;bd2=d*d;bi=k;}}}}
      if(bd>=500)continue;if(bi>=0)lastK=bi;const sx=sfx?MAPW-x:x,sy=sfy?MAPH-y:y,e=hw*(1+.18*Math.sin(sx*.013+sy*.009)+.1*Math.sin(sx*.031-sy*.027))-bd;const k2=row+i;if(e>MF[k2])MF[k2]=e;}}}
  for(const K of M.peaks){const c=Math.cos(-K.rot),sn=Math.sin(-K.rot),rad=(K.r+500)*Math.max(1,Math.abs(K.rx||1)),j0=Math.max(0,Math.floor((K.y-rad)/EF_R)),j1=Math.min(EF_H-1,Math.ceil((K.y+rad)/EF_R)),i0=Math.max(0,Math.floor((K.x-rad)/EF_R)),i1=Math.min(EF_W-1,Math.ceil((K.x+rad)/EF_R));
    for(let j=j0;j<=j1;j++){const y=j*EF_R;for(let i=i0;i<=i1;i++){const x=i*EF_R,qx=x-K.x,qy=y-K.y,lx=(qx*c-qy*sn)/K.rx,ly=qx*sn+qy*c,d=Math.hypot(lx,ly);if(d>K.r+500)continue;const e=(K.r*(1+.15*Math.sin((K.am?K.am(Math.atan2(ly,lx)):Math.atan2(ly,lx))*4+(K.wx!=null?K.wx:K.x)))-d)*Math.min(1,K.rx);const k2=j*EF_W+i;if(e>MF[k2])MF[k2]=e;}}}
  M.MF=MF;M.hasMtn=M.ridges.length+M.peaks.length>0;
  M.mf=(x,y)=>{const fx=Math.max(0,Math.min(EF_W-1.001,x/EF_R)),fy=Math.max(0,Math.min(EF_H-1.001,y/EF_R)),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,k=j*EF_W+i;return(MF[k]*(1-tx)+MF[k+1]*tx)*(1-ty)+(MF[k+EF_W]*(1-tx)+MF[k+EF_W+1]*tx)*ty;};
  M.edge=(x,y)=>{const fx=Math.max(0,Math.min(EF_W-1.001,x/EF_R)),fy=Math.max(0,Math.min(EF_H-1.001,y/EF_R)),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,k=j*EF_W+i;return(EF[k]*(1-tx)+EF[k+1]*tx)*(1-ty)+(EF[k+EF_W]*(1-tx)+EF[k+EF_W+1]*tx)*ty;};
  M.isWater=(x,y)=>M.edge(x,y)>0;
  M.hasWater=M.rivers.length+M.lakes.length>0;M.mtn=(x,y)=>M.hasMtn?M.mf(x,y):-1000;
  // compatibility helpers used by older code paths
  M.depth=(x,y)=>{const e=M.edge(x,y);return e>0?0:-e+200;};M.hw=()=>200;
  M.deeper=(x,y,r)=>{let best=[x,y],be=M.edge(x,y);for(let a=0;a<6.28;a+=.39)for(const rr of [r*.5,r]){const px=x+Math.cos(a)*rr,py=y+Math.sin(a)*rr;const e=M.edge(px,py);if(e>be){be=e;best=[px,py];}}return best;};
  // bridges: perpendicular across a river at a point along it
  for(const [ri,at] of (M.bridgeAt||[])){const rv=M.rivers[ri];if(!rv)continue;const P=rv.pts;let k=0;
    if(M.bridgeFrac){const target=at*rv.len;while(k<P.length-2&&rv.acc[k+1]<target)k++;}else{let bd=1e9;for(let q=0;q<P.length-1;q++){const d=Math.abs((P[q][0]+P[q+1][0])/2-at);if(d<bd){bd=d;k=q;}}}
    const a=P[k],b=P[k+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=[(b[0]-a[0])/L,(b[1]-a[1])/L],n=[-t[1],t[0]],cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2;
    let h=40;while(h<900*Math.max(1,WK)&&(M.edge(cx+n[0]*h,cy+n[1]*h)>-8||M.edge(cx-n[0]*h,cy-n[1]*h)>-8))h+=8;h+=26;
    M.bridges.push({x:cx,y:cy,h,n,t,a:[cx-n[0]*h,cy-n[1]*h],b:[cx+n[0]*h,cy+n[1]*h]});}
  for(const [cx,cy,nx,ny] of M.bridgeAng){const n=[nx,ny],t=[-ny,nx];let h=40;while(h<900*Math.max(1,WK)&&(M.edge(cx+n[0]*h,cy+n[1]*h)>-8||M.edge(cx-n[0]*h,cy-n[1]*h)>-8))h+=8;h+=26;M.bridges.push({x:cx,y:cy,h,n,t,a:[cx-n[0]*h,cy-n[1]*h],b:[cx+n[0]*h,cy+n[1]*h]});}
  const grid=new Uint8Array(GW*GH);
  for(let cy=0;cy<GH;cy++)for(let cx=0;cx<GW;cx++){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;if(!M.isWater(x,y)){if(M.mtn(x,y)>0)grid[cy*GW+cx]=3;continue;}let v=1;
    for(const b of M.bridges){const dx=x-b.x,dy=y-b.y,along=Math.abs(dx*b.t[0]+dy*b.t[1]),acr=Math.abs(dx*b.n[0]+dy*b.n[1]);if(along<36&&acr<b.h+10)v=2;}grid[cy*GW+cx]=v;}
  M.grid=grid;
  // Cities: blocks of buildings on a street grid. Building lots are impassable (units use the streets) and give
  // infantry cover; bases, supply and oil keep clear of them.
  M.cities=[];M.cityBlds=[];M.hamlets=[];M.towers=[];M.plants=[];M.roadNet=[];
  const CITIES=(D.cities||[]).concat(M.genCities||[]);
  // CENTRE PRIZE TOWN (Conquest "town bands"): one larger market town where every base is as equally far as the ground
  // allows - an existing city of the map when one sits there, else a new one. Chosen on the bare ground (before any city
  // is laid out) by driving distance, so it is deterministic and the same for host and clients.
  let PRIZE=-1;
  if(!D.manual&&BASES.length>=2){const NB0=BASES.length,cc=(x,y)=>Math.floor(y/CELL)*GW+Math.floor(x/CELL),DB0=BASES.map(([x,y])=>gridDist(grid,x,y));
    let E0=1e9;for(let i=0;i<NB0;i++)for(let j=0;j<NB0;j++)if(i!==j)E0=Math.min(E0,DB0[i][cc(BASES[j][0],BASES[j][1])]);
    if(E0<1e8){const sc=(x,y)=>{const c=cc(x,y);let lo=1e9,hi=0,sm=0;for(const Q of DB0){const v=Q[c];lo=Math.min(lo,v);hi=Math.max(hi,v);sm+=v;}return hi>=1e8||lo<.4*E0?null:{sp:hi-lo,m:sm/NB0};};
      const rOf=q=>q[2]*Math.pow(Math.min(WK,3.4),.78)*1.3;let bf=null,bfs=1e18;
      for(let cy=4;cy<GH-4;cy+=2)for(let cx=4;cx<GW-4;cx+=2){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;if(grid[cy*GW+cx]!==0||M.edge(x,y)>-110||M.mtn(x,y)>-90)continue;
        if(CITIES.some(q=>Math.hypot(x-q[0]*WK,y-q[1]*WK)<rOf(q)+200))continue;if(BASES.some(([bx,by])=>Math.hypot(bx-x,by-y)<600))continue;
        const r=sc(x,y);if(!r)continue;const s=r.sp*4+r.m*.5;if(s<bfs){bfs=s;bf={x,y,r};}}
      let bc=-1,bcs=1e18,bcr=null;CITIES.forEach((q,i)=>{if(rOf(q)<150)return;const r=sc(q[0]*WK,q[1]*WK);if(!r)return;const s=r.sp*4+r.m*.5;if(s<bcs){bcs=s;bc=i;bcr=r;}});
      M.prizeInfo={E0:Math.round(E0),bf:bf&&[bf.x|0,bf.y|0,Math.round(bf.r.sp),Math.round(bf.r.m)],bc:bcr&&[bc,Math.round(bcr.sp),Math.round(bcr.m)]};
      if(bc>=0&&(!bf||bcr.sp<=bf.r.sp+.04*E0&&bcr.m<=bf.r.m*1.3))PRIZE=bc;
      else if(bf){const cnt={};for(const q of CITIES)cnt[q[3]]=(cnt[q[3]]||0)+1;let st=M.theme==='snow'?'russia':M.theme==='green'?'europe':'mideast',bn=0;for(const k in cnt)if(cnt[k]>bn){bn=cnt[k];st=k;}
        CITIES.push([bf.x/WK,bf.y/WK,84,st]);PRIZE=CITIES.length-1;}}}
  if(CITIES.length){const CR=mulberry((seed|0)*13+7),CRECS=[];for(const [cxd,cyd,rd,style] of CITIES){const cx=cxd*WK,cy=cyd*WK,r=rd*Math.pow(Math.min(WK,3.4),.78)*1.3;M.cities.push({x:cx,y:cy,r,style,prize:M.cities.length===PRIZE});
    // D.mirRes (2 players): a city that is the point mirror of an earlier one is that city turned half a circle, building for building (equal cover and garrisons near both starts)
    const rec={x:cx,y:cy,cells:[],b0:M.cityBlds.length},msrc=D.mirRes&&BASES.length===2?CRECS.find(c=>Math.hypot(c.x-(MAPW-cx),c.y-(MAPH-cy))<40):null;
    if(msrc){const mc=M.cities[M.cities.length-1];mc.x=MAPW-msrc.x;mc.y=MAPH-msrc.y;for(const [i,j] of msrc.cells){const mi=GW-1-i,mj=GH-1-j;if(mi>=1&&mj>=1&&mi<GW-1&&mj<GH-1&&grid[mj*GW+mi]===0)grid[mj*GW+mi]=3;}for(const b of msrc.blds)M.cityBlds.push(Object.assign({},b,{x:MAPW-b.x,y:MAPH-b.y}));continue;}CRECS.push(rec);
    const i0=Math.floor((cx-r)/CELL),i1=Math.ceil((cx+r)/CELL),j0=Math.floor((cy-r)/CELL),j1=Math.ceil((cy+r)/CELL),sx=Math.floor(cx/CELL),sy=Math.floor(cy/CELL);
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){if(i<1||j<1||i>=GW-1||j>=GH-1)continue;const x=i*CELL+CELL/2,y=j*CELL+CELL/2,d=Math.hypot(x-cx,y-cy);if(d>r)continue;
      if(((i-sx)%4+4)%4===0||((j-sy)%4+4)%4===0)continue;if(grid[j*GW+i]!==0)continue;if(BASES.some(([bx,by])=>Math.hypot(bx-x,by-y)<400))continue;
      if(M.edge(x,y)>-50||M.mtn(x,y)>-40)continue;const core=1-d/r;if(CR()>.42+.6*core)continue;grid[j*GW+i]=3;rec.cells.push([i,j]);
      const tall=style==='russia'?18+core*46*CR():style==='america'?(core>.55?28+core*70*CR():8+CR()*5):style==='yemen'?16+CR()*22:style==='japan'?10+CR()*10+core*16*CR():style==='gulfcity'?(core>.35?45+core*110*CR():12+CR()*8):style==='korea'?24+core*50*CR():style==='asia'?14+core*38*CR():style==='europe'?9+CR()*9:style==='latin'?7+CR()*8:style==='southasia'?8+CR()*12:8+CR()*10+core*16*CR();
      if(CR()<.55&&tall<30){for(const [ox,oy] of [[-1,-1],[1,-1],[-1,1],[1,1]]){if(CR()<.15)continue;M.cityBlds.push({x:x+ox*CELL*.24,y:y+oy*CELL*.24,w:CELL*(.36+CR()*.1),d:CELL*(.36+CR()*.1),h:tall*(.6+CR()*.7),style,core,v:CR()});}}
      else M.cityBlds.push({x,y,w:CELL*(.74+CR()*.18),d:CELL*(.74+CR()*.18),h:tall,style,core,v:CR()});}rec.blds=M.cityBlds.slice(rec.b0);}}
  M.cityNear=(x,y,pad)=>M.cities.some(c=>Math.hypot(x-c.x,y-c.y)<c.r+(pad||0));
  {const reach=new Uint8Array(GW*GH),st=[];const s0=[Math.floor(BASES[0][0]/CELL),Math.floor(BASES[0][1]/CELL)];st.push(s0[1]*GW+s0[0]);reach[st[0]]=1;
   while(st.length){const c=st.pop(),cx=c%GW,cy=(c/GW)|0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const k=ny*GW+nx;if(reach[k])continue;const v=grid[k];if(v===0||v===2){reach[k]=1;st.push(k);}}}M.reach=reach;}
  // supply fields and oil: one field by each base, then neutral ones placed in symmetric pairs
  const mir=D.sym==='none'?null:D.sym==='mirrorX'?([x,y])=>[MAPW-x,y]:D.sym==='mirrorY'?([x,y])=>[x,MAPH-y]:([x,y])=>[MAPW-x,MAPH-y];
  const dry=(x,y,m)=>x>90&&y>90&&x<MAPW-90&&y<MAPH-90&&!M.cityNear(x,y,60)&&M.edge(x,y)<-(m||90)&&M.mtn(x,y)<-(m||90)*.8&&(D.amphib?grid[Math.floor(y/CELL)*GW+Math.floor(x/CELL)]===0:M.reach[Math.floor(y/CELL)*GW+Math.floor(x/CELL)]===1);
  M.fields=[];M.oil=[];
  // fixed derricks a map asks for (a central oil field): symmetric by design, so fair to everyone
  for(const [ox,oy,sea] of (D.oilAt||[])){const X=ox*WK,Y=oy*WK;if((sea?(X>90&&Y>90&&X<MAPW-90&&Y<MAPH-90&&M.edge(X,Y)<-60&&M.mtn(X,Y)<-48):dry(X,Y,80))&&M.oil.every(o=>Math.hypot(o.x-X,o.y-Y)>150))M.oil.push(Object.assign({x:X,y:Y,owner:-1,cp:[0,0],inc:0},sea?{sea:1}:{}));}   // sea:1 = an offshore rig on a rock pad: ships beside it capture it too
  // tech buildings a Battle map asks for (02d-battlemaps 'tb', symmetric by the kit): Field Hospital / Airstrip / Radio Tower / Repair Depot
  M.tech=[];for(const [tx,ty,tk] of (D.techAt||[])){const X=tx*WK,Y=ty*WK;if(dry(X,Y,80)&&M.oil.every(o=>Math.hypot(o.x-X,o.y-Y)>130)&&M.tech.every(o=>Math.hypot(o.x-X,o.y-Y)>130))M.tech.push({x:X,y:Y,k:tk});}
  // fixed supply fields a custom map asks for (map editor)
  for(const [ox,oy,am] of (D.fieldAt||[])){const X=ox*WK,Y=oy*WK;if(dry(X,Y,80)&&M.fields.every(f=>Math.hypot(f.x-X,f.y-Y)>150)&&M.oil.every(o=>Math.hypot(o.x-X,o.y-Y)>120))M.fields.push({x:X,y:Y,r:46,amt:am>0?am*100:9000});}   // a Battle map (02d-battlemaps) may give its own amount, in hundreds
  if(!D.bm)for(const [bx,by] of BASES){const a0=Math.atan2(MAPH/2-by,MAPW/2-bx);let put=false;for(let r of [390,430,350,470,300,250])for(let q=0;q<14&&!put;q++){const a=a0+(q%2?1:-1)*Math.ceil(q/2)*.35,fx=bx+Math.cos(a)*r,fy=by+Math.sin(a)*r;
      if(!dry(fx,fy,110))continue;if(BASES.some(([qx,qy])=>(qx!==bx||qy!==by)&&Math.hypot(qx-fx,qy-fy)<380))continue;if(M.fields.some(f=>Math.hypot(f.x-fx,f.y-fy)<220))continue;M.fields.push({x:fx,y:fy,r:46,amt:9000});put=true;}}
  // Neutral supply and oil, placed fairly for whichever start positions are in play: every base gets the same
  // expansions at the same DRIVING distance inside its own part of the map, a contested field sits where the routes
  // between each pair of neighbours meet (equally far for both), and the contested oil is where everyone is as equally
  // far as the ground allows. Distances are real routes (around water, rock and cities), not straight lines.
  if(!D.manual){const NB=BASES.length,cellOf=(x,y)=>Math.floor(y/CELL)*GW+Math.floor(x/CELL),DB=BASES.map(([x,y])=>gridDist(grid,x,y));
   const cand=[];for(let cy=1;cy<GH-1;cy+=2)for(let cx=1;cx<GW-1;cx+=2){const x=cx*CELL+CELL/2,y=cy*CELL+CELL/2;if(!dry(x,y,110))continue;const c=cy*GW+cx,d=DB.map(Q=>Q[c]);if(d.some(v=>v>=1e8))continue;
     let lo=1e9,hi=0;for(const v of d){lo=Math.min(lo,v);hi=Math.max(hi,v);}cand.push({x,y,d,lo,hi});}
   const eD=BASES.map((b,i)=>Math.min(...BASES.map((q,j)=>j===i?1e9:DB[i][cellOf(q[0],q[1])])));let E=Math.min(...eD);if(!(E<1e8))E=2600*WK;
   const fmb=(D.fieldMinB||520)*Math.min(1,WK);
   const far=(p,minB)=>BASES.every(([bx,by])=>Math.hypot(bx-p.x,by-p.y)>minB);
   const okF=(p,rl,minF)=>far(p,fmb*rl)&&M.fields.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>minF*rl)&&M.oil.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>170*rl);
   const okO=(p,rl,minO,minF)=>far(p,fmb*.9*rl)&&M.fields.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>(minF||170)*rl)&&M.oil.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>minO*rl);
   const best=(score,ok)=>{for(const rl of [1,.8,.62,.5]){let b=null,bs=1e18;for(const p of cand){const s=score(p);if(s<bs&&ok(p,rl)){bs=s;b=p;}}if(b)return b;}return null;};
   const addF=p=>{if(p)M.fields.push({x:p.x,y:p.y,r:46,amt:9000});},addO=p=>{if(p)M.oil.push({x:p.x,y:p.y,owner:-1,cp:[0,0],inc:0});};
   const mine=(p,i,m)=>p.d[i]<=p.lo+.01&&p.d.every((v,j)=>j===i||v-p.d[i]>=m);
   // own expansions: one supply field and one derrick per base, same route length for everyone, safely on its side
   for(let i=0;i<NB;i++)addF(best(p=>Math.abs(p.d[i]-.27*E),(p,rl)=>mine(p,i,.12*E*rl)&&okF(p,rl,300*Math.min(1,WK))));
   for(let i=0;i<NB;i++)addO(best(p=>Math.abs(p.d[i]-.36*E),(p,rl)=>mine(p,i,.08*E*rl)&&okO(p,rl,300*Math.min(1,WK),240)));
   // a base with more rivals close by (the middle of a row, a crossroads valley) has to fight on more fronts: it gets
   // one more supply field of its own, close in, for each extra rival, so no start position is starved by its neighbours
   if(NB>2){const nb=BASES.map((b,i)=>BASES.filter((q,j)=>j!==i&&DB[i][cellOf(q[0],q[1])]<=1.35*eD[i]).length),m0=Math.min(...nb);
     for(let i=0;i<NB;i++)for(let x=0;x<nb[i]-m0;x++)addF(best(p=>Math.abs(p.d[i]-.2*E),(p,rl)=>mine(p,i,.1*E*rl)&&okF(p,rl,260*Math.min(1,WK))));}
   // contested supply: one "unit" between every pair of neighbours - a spot equally far from both on the shortest
   // route or, where that ground is water (a river between them), a pair of spots, one on each side, each the other's
   // mirror in route length. A duel gets the centre and the two best flanking routes.
   const tw=(p,i,j)=>{for(let k=0;k<NB;k++)if(k!==i&&k!==j&&p.d[k]<Math.max(p.d[i],p.d[j]))return false;return true;};
   const unit=(i,j,add,ok,sp)=>{const tol=Math.max(2*CELL,.03*E),tc=[];for(let m=0;m<cand.length;m++){const p=cand[m];if(tw(p,i,j))tc.push(p);}
     const b=(()=>{for(const rl of [1,.8,.62,.5]){let bp=null,bs=1e18;for(let m=0;m<tc.length;m++){const p=tc[m],s=p.d[i]+p.d[j]+4*Math.abs(p.d[i]-p.d[j]);if(s<bs&&Math.abs(p.d[i]-p.d[j])<tol/rl&&ok(p,rl,sp)){bs=s;bp=p;}}if(bp)return bp;}return null;})();if(b){add(b);return 1;}
     for(const [rl,gm] of [[1,.3],[.8,.3],[1,.6],[.62,.6],[.5,.8]]){const L=[];for(let m=0;m<tc.length;m++){const p=tc[m],g=p.d[j]-p.d[i];if(g<.04*E||g>gm*E)continue;L.push([p.d[i]+p.d[j]+2*g,p]);}L.sort((a,b)=>a[0]-b[0]);
       for(let n=0,t=0;n<L.length&&t<30;n++){const p0=L[n][1];if(!ok(p0,rl,sp))continue;t++;let q0=null,qs=.04*E;const p0dI=p0.d[i],p0dJ=p0.d[j];
         for(let m=0;m<tc.length;m++){const q=tc[m],d1=Math.abs(q.d[j]-p0dI);if(d1>=qs)continue;const s=d1+Math.abs(q.d[i]-p0dJ);if(s<qs&&Math.hypot(q.x-p0.x,q.y-p0.y)>sp*rl&&ok(q,rl,sp)){qs=s;q0=q;}}
         if(q0){add(p0);add(q0);return 2;}}}
     return 0;};
   const oF=(p,rl,sp)=>okF(p,rl,sp),oO=(p,rl,sp)=>okO(p,rl,sp,.16*E);
   if(NB===2){let u=0;for(let n=0;n<3&&u<3;n++){const r=unit(0,1,addF,oF,.3*E);if(!r)break;u+=r===2?1.5:1;}for(let n=0;n<2;n++)unit(0,1,addO,oO,.3*E);}
   else{for(let i=0;i<NB;i++)for(let j=i+1;j<NB;j++){let adj=false;for(const p of cand)if(tw(p,i,j)&&Math.abs(p.d[i]-p.d[j])<.3*E&&(p.d[i]+p.d[j])/2<=.75*Math.max(eD[i],eD[j])){adj=true;break;}
       if(adj)unit(i,j,addF,oF,280*Math.min(1,WK));}
     // contested oil: a forward derrick for every base, the same route length out towards the middle of the map
     const DCt=gridDist(grid,MAPW/2,MAPH/2);
     for(let i=0;i<NB;i++)addO(best(p=>Math.abs(p.d[i]-.46*E)+.3*DCt[cellOf(p.x,p.y)],(p,rl)=>mine(p,i,.02*E*rl)&&Math.abs(p.d[i]-.46*E)<.08*E/rl&&okO(p,rl,300*Math.min(1,WK),240)));}
   // EXACT MIRROR (D.mirRes, a 2-player point-symmetric map): the route-distance search above picks near-ties, so the two sides got
   // slightly different spots. Keep the derricks/fields on base 1's half and replace the other half by their point mirror.
   if(D.mirRes&&NB===2&&(D.sym==='point'||D.sym==='quad')){const W2=MAPW/2,H2=MAPH/2,ax=BASES[0][0]-W2,ay=BASES[0][1]-H2,half=p=>{const d=(p.x-W2)*ax+(p.y-H2)*ay;return d>1?1:d<-1?-1:(p.x>W2||(p.x===W2&&p.y>H2)?1:-1);};
     for(const key of ['fields','oil']){const L=M[key],mine1=L.filter(p=>half(p)>0),oth=L.filter(p=>half(p)<0),use=mine1.length>=oth.length?mine1:oth.map(p=>Object.assign({},p,{x:MAPW-p.x,y:MAPH-p.y}));
       const out=[];for(const p of use){out.push(p);const q=Object.assign({},p,{x:MAPW-p.x,y:MAPH-p.y});if(p.cp)q.cp=[0,0];if(Math.hypot(q.x-p.x,q.y-p.y)>60)out.push(q);}M[key]=out;}}
   // HAMLETS (Conquest): small villages worth fighting over, placed with the same fairness rules as the oil - one safe
   // hamlet behind every base, one forward hamlet at the same driving distance for everyone, and contested ones
   // equally far from each pair of neighbours (so every map has something to take on at least two routes)
   {const OF0=[[0,0],[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2],[2,-2],[-2,2],[4,0],[0,4],[-4,0],[0,-4]];
    const hOK=p=>{let g=0;const i0=Math.floor(p.x/CELL),j0=Math.floor(p.y/CELL);for(const [dx,dy] of OF0){const i=i0+dx,j=j0+dy;if(i<1||j<1||i>=GW-1||j>=GH-1||grid[j*GW+i]!==0)continue;const x=i*CELL+CELL/2,y=j*CELL+CELL/2;if(M.edge(x,y)>-50||M.mtn(x,y)>-40||BASES.some(([bx,by])=>Math.hypot(bx-x,by-y)<400))continue;g++;}return g>=3;};
    const okH=(p,rl,sp)=>far(p,fmb*.8*rl)&&hOK(p)&&M.fields.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>120)&&M.oil.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>120)&&M.hamlets.every(h=>Math.hypot(h.x-p.x,h.y-p.y)>(sp||260)*rl)&&!M.cityNear(p.x,p.y,150);
    const addH=p=>{if(p)M.hamlets.push({x:p.x,y:p.y});};
    for(let i=0;i<NB;i++)addH(best(p=>Math.abs(p.d[i]-.2*E),(p,rl)=>mine(p,i,.1*E*rl)&&okH(p,rl,260)));
    // REAR band: two more safe hamlets behind every base (2-3 villages close to home where High tax is safe)
    for(let i=0;i<NB;i++)addH(best(p=>Math.abs(p.d[i]-.12*E)+.1*Math.abs(p.d[i]-p.lo),(p,rl)=>mine(p,i,.1*E*rl)&&okH(p,rl,230)));
    for(let i=0;i<NB;i++)addH(best(p=>Math.abs(p.d[i]-.3*E),(p,rl)=>mine(p,i,.1*E*rl)&&okH(p,rl,230)));
    for(let i=0;i<NB;i++)addH(best(p=>Math.abs(p.d[i]-.4*E)+.2*Math.abs(p.d[i]-p.lo),(p,rl)=>mine(p,i,.02*E*rl)&&Math.abs(p.d[i]-.4*E)<.09*E/rl&&okH(p,rl,260)));
    const oH=(p,rl,sp)=>okH(p,rl,sp);
    if(NB===2){let got=0;for(let n=0;n<2;n++)got+=unit(0,1,addH,oH,.28*E);for(let n=0;n<2&&got<2;n++)got+=unit(0,1,addH,oH,.14*E);}
    else for(let i=0;i<NB;i++)for(let j=i+1;j<NB;j++){let adj=false;for(const p of cand)if(tw(p,i,j)&&Math.abs(p.d[i]-p.d[j])<.3*E&&(p.d[i]+p.d[j])/2<=.75*Math.max(eD[i],eD[j])){adj=true;break;}if(adj)unit(i,j,addH,oH,.28*E);}
    // BALANCE: a map's own cities (not mirrored on every map) can leave one base with more town income in its rear or
    // middle band than another. Count the tax potential of every town and hamlet per base by driving distance and give the
    // poorer bases extra hamlets in that band until nobody is more than ~one hamlet behind (deterministic, route-distance based).
    {const nbh=(c,i)=>{let m=1e9;for(let dy=-3;dy<=3;dy++)for(let dx=-3;dx<=3;dx++){const x=Math.floor((c.x+dx*CELL)/CELL),y=Math.floor((c.y+dy*CELL)/CELL);if(x<0||y<0||x>=GW||y>=GH)continue;const v=DB[i][y*GW+x];if(v<m)m=v;}return m;};
     const val=c=>c.prize?0:3.6*(c.hamlet?1:2.4);
     const pot=()=>{const R=Array(NB).fill(0),Mi=Array(NB).fill(0);const all=[];for(const c of CITIES.map((q,k)=>M.cities[k]).filter(Boolean))all.push({x:c.x,y:c.y,prize:c.prize});for(const h of M.hamlets)all.push({x:h.x,y:h.y,hamlet:1});
       for(const c of all){const d=BASES.map((b,i)=>nbh(c,i)),o=d.map((v,i)=>[v,i]).sort((a,b)=>a[0]-b[0]);if(!(o[0][0]<1e8)||c.prize)continue;const v=val(c),i0=o[0][1];
         if(o[0][0]/o[1][0]<.8){const f=o[0][0]/eD[i0],w=f<=.25?1:f>=.45?0:(.45-f)/.2;R[i0]+=v*w;Mi[i0]+=v*(1-w);}else for(const [dv,i] of o)if(dv<=o[0][0]*1.2)Mi[i]+=v/2;}return [R,Mi];};
     M.balDbg=[];for(let it=0;it<8;it++){const [R,Mi]=pot();M.balDbg.push([R.map(v=>Math.round(v*10)/10),Mi.map(v=>Math.round(v*10)/10)]);let done=true;
       for(const [A,off] of [[R,.2],[Mi,.5]]){const mx=Math.max(...A),mn=Math.min(...A);if(mx-mn<3.2&&mn>=7.2)continue;const i=A.indexOf(mn);
         const n0=M.hamlets.length;addH(best(p=>Math.abs(p.d[i]-off*eD[i])+.1*Math.abs(p.d[i]-p.lo),(p,rl)=>mine(p,i,.08*E*rl)&&okH(p,rl,200)));if(M.hamlets.length>n0)done=false;}
       if(done)break;}}
    }
  // PROPAGANDA TOWERS (Hearts & Minds): a neutral radio / TV mast. Duel: the spot equally far from both bases (or a mirrored pair);
  // 3+ bases: the spot whose route distances to every base are the most equal. Same fairness code as the oil and hamlets.
  M.towers=[];
  {const okT=(p,rl,sp)=>far(p,fmb*.8*rl)&&M.fields.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>110)&&M.oil.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>110)&&M.hamlets.every(h=>Math.hypot(h.x-p.x,h.y-p.y)>150)&&M.towers.every(h=>Math.hypot(h.x-p.x,h.y-p.y)>(sp||260)*rl)&&!M.cityNear(p.x,p.y,110);
   const addT=p=>{if(p)M.towers.push({x:p.x,y:p.y});};
   if(NB===2)unit(0,1,addT,okT,.3*E);
   else if(NB>2){addT(best(p=>{let m=0;for(let i=0;i<NB;i++)m+=p.d[i];m/=NB;let v=0;for(let i=0;i<NB;i++)v+=Math.abs(p.d[i]-m);return v+.15*Math.abs(m-.5*E);},(p,rl)=>okT(p,rl,260)));}}
  // POWER PLANTS (Infrastructure, Abdullah 2026-11-05): one per base (its own power station, same route length for everyone, on its side)
  // plus neutral plants worth fighting for - a duel gets the centre/flank pair, 3+ bases get the most equal spot. Stored as M.plants;
  // the sim turns them into capturable "oil-style" sites (pw:1) so capture, strikes, repair and networking all reuse the derrick code.
  M.plants=[];
  {const okP=(p,rl,sp)=>far(p,fmb*.7*rl)&&M.fields.every(f=>Math.hypot(f.x-p.x,f.y-p.y)>100)&&M.oil.every(o=>Math.hypot(o.x-p.x,o.y-p.y)>130)&&M.hamlets.every(h=>Math.hypot(h.x-p.x,h.y-p.y)>130)&&M.towers.every(h=>Math.hypot(h.x-p.x,h.y-p.y)>200*rl)&&M.plants.every(h=>Math.hypot(h.x-p.x,h.y-p.y)>(sp||260)*rl)&&!M.cityNear(p.x,p.y,110);
   const addP=h=>p=>{if(p)M.plants.push({x:p.x,y:p.y,home:h});};
   for(let i=0;i<NB;i++)addP(i)(best(p=>Math.abs(p.d[i]-.13*E),(p,rl)=>mine(p,i,.08*E*rl)&&okP(p,rl,260)));
   if(NB===2)unit(0,1,addP(-1),okP,.4*E);
   else if(NB>2){addP(-1)(best(p=>{let m=0;for(let i=0;i<NB;i++)m+=p.d[i];m/=NB;let v=0;for(let i=0;i<NB;i++)v+=Math.abs(p.d[i]-m);return v+.15*Math.abs(m-.5*E);},(p,rl)=>okP(p,rl,260)));}}
  }
  // hamlets a custom map asks for (map editor)
  for(const [ox,oy] of (D.hamAt||[])){const X=ox*WK,Y=oy*WK;if(dry(X,Y,80)&&M.hamlets.every(h=>Math.hypot(h.x-X,h.y-Y)>200))M.hamlets.push({x:X,y:Y});}
  // build the houses: 2-5 low buildings round each hamlet centre, in the map's local style
  {const cnt={};for(const q of CITIES)cnt[q[3]]=(cnt[q[3]]||0)+1;let st=D.hstyle||'europe',bn=0;for(const k in cnt)if(cnt[k]>bn){bn=cnt[k];st=k;}
   st=({gulfcity:'yemen',america:'europe',latin:'latin',southasia:'southasia'})[st]||st;
   const OFF=[[0,0],[2,0],[-2,0],[0,2],[0,-2],[2,2],[-2,-2],[2,-2],[-2,2],[4,0],[0,4],[-4,0],[0,-4]];
   // D.mirRes (2 players): hamlets on base 1's half, the other half their point mirror with the houses turned half a circle (equal garrisons and cover near both starts)
   const HREC=[],hMir=D.mirRes&&BASES.length===2&&(D.sym==='point'||D.sym==='quad');
   if(hMir){const W2=MAPW/2,H2=MAPH/2,ax=BASES[0][0]-W2,ay=BASES[0][1]-H2,half=p=>{const d=(p.x-W2)*ax+(p.y-H2)*ay;return d>1?1:d<-1?-1:(p.x>W2?1:-1);},A=M.hamlets.filter(h=>half(h)>0),B=M.hamlets.filter(h=>half(h)<0),use=A.length>=B.length?A:B.map(h=>({x:MAPW-h.x,y:MAPH-h.y}));
     M.hamlets=[];for(const h of use){M.hamlets.push({x:h.x,y:h.y});M.hamlets.push({x:MAPW-h.x,y:MAPH-h.y,mirOf:M.hamlets.length-1});}}
   for(const h of M.hamlets){const hi=M.hamlets.indexOf(h),src=h.mirOf!=null?HREC[h.mirOf]:null;
     if(src){for(const [i,j] of src.cells){const mi=GW-1-i,mj=GH-1-j;if(mi>=1&&mj>=1&&mi<GW-1&&mj<GH-1&&grid[mj*GW+mi]===0)grid[mj*GW+mi]=3;}for(const b of src.blds)M.cityBlds.push(Object.assign({},b,{x:MAPW-b.x,y:MAPH-b.y}));h.n=src.n;h.style=src.style;HREC[hi]=src;continue;}
     const HR=mulberry((seed|0)*17+Math.round(h.x*7+h.y*3)),want=2+Math.floor(HR()*4),i0=Math.floor(h.x/CELL),j0=Math.floor(h.y/CELL);let got=0;const hb0=M.cityBlds.length,hcells=[];
     const ord=OFF.map(o=>[HR(),o]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);ord.unshift([0,0]);
     for(const [dx,dy] of ord){if(got>=want)break;const i=i0+dx,j=j0+dy;if(i<1||j<1||i>=GW-1||j>=GH-1||grid[j*GW+i]!==0)continue;const x=i*CELL+CELL/2,y=j*CELL+CELL/2;if(M.edge(x,y)>-50||M.mtn(x,y)>-40)continue;
       if(BASES.some(([bx,by])=>Math.hypot(bx-x,by-y)<400))continue;grid[j*GW+i]=3;got++;hcells.push([i,j]);
       M.cityBlds.push({x,y,w:CELL*(.62+HR()*.2),d:CELL*(.62+HR()*.2),h:5+HR()*6,style:st,core:.15,v:HR(),ham:1});}
     h.n=got;h.style=st;HREC[hi]={cells:hcells,blds:M.cityBlds.slice(hb0),n:got,style:st};}
   M.hamlets=M.hamlets.filter(h=>h.n>=2);
   for(const h of M.hamlets)M.cities.push({x:h.x,y:h.y,r:CELL*3.4,style:h.style,ham:true});}
  // ROAD NET (Conquest): roads base -> rear towns -> middle hamlets -> centre prize town, on at least two routes. Pure
  // geometry on the ground grid (no random numbers), so host and clients lay identical roads; units move faster on them.
  // BATTLE has no towns (Abdullah 2026-11-13 19:55 "I thought we removed towns in battle", 19:57 "...buildings where units could garrison in
  // around the map like generals but not named towns"): the Battle game (Generals rules) gets no cities, hamlets or town roads on ANY map; newGame sets NO_TOWNS for a Battle build only. Conquest is unchanged.
  M.gmSym=typeof gmSymOf==='function'?gmSymOf(M,D):(D.sym||'none');
  M.gmTopo=typeof gmTopoFor==='function'?gmTopoFor(M,D):null;
  if(typeof gmBuildSettlements==='function')gmBuildSettlements(M,D);
  M.roadNet=[];
  if(typeof gmBuildRoads==='function')gmBuildRoads(M,D);
  if(typeof gmBuildMicroAtlas==='function')gmBuildMicroAtlas(M,D);
  // Season (look only; the layout above is identical in every season, so fairness doesn't change): winter = the snow theme,
  // autumn = mud (ground tint, puddles, orange leaves; the sim slows off-road wheels, G.ssn), summer = green/desert as the map says.
  ssn=ssn||seasonOf(mk);M.ssn=ssn;M.baseTheme=M.theme;if(ssn===3)M.theme='snow';else if(M.theme==='snow')M.theme='green';M.mud=ssn===2;
  return M;
}
// A* over the ground grid for one road (only cells units can walk: open ground and bridges). Returns map points or null.
function roadRoute(grid,ax,ay,bx,by,maxIt){const N=GW*GH,ps=i=>grid[i]===0||grid[i]===2;
  const near=(x,y)=>{const ci=Math.floor(x/CELL),cj=Math.floor(y/CELL);for(let r=0;r<8;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const i=ci+dx,j=cj+dy;if(i<1||j<1||i>=GW-1||j>=GH-1)continue;if(ps(j*GW+i))return j*GW+i;}return -1;};
  const s=near(ax,ay),g=near(bx,by);if(s<0||g<0)return null;
  const R=roadRoute;if(!R.g||R.g.length<N){R.g=new Float32Array(N);R.m=new Int32Array(N);R.c=new Int32Array(N);R.k=new Int32Array(N);R.hf=new Float32Array(N*4);R.hi=new Int32Array(N*4);R.st=0;}
  const st=++R.st,G_=R.g,Mk=R.m,Cm=R.c,Cl=R.k,HF=R.hf,HI=R.hi,gx=g%GW,gy=(g/GW)|0,h=(c)=>{const dx=Math.abs((c%GW)-gx),dy=Math.abs(((c/GW)|0)-gy);return dx+dy-.586*Math.min(dx,dy);};
  let HN=0;Mk[s]=st;G_[s]=0;Cm[s]=-1;
  const push=(f,i)=>{let k=HN++;while(k>0){const p=(k-1)>>1;if(HF[p]<=f)break;HF[k]=HF[p];HI[k]=HI[p];k=p;}HF[k]=f;HI[k]=i;};
  const pop=()=>{const top=HI[0];HN--;if(HN>0){const f=HF[HN],v=HI[HN];let k=0;for(;;){const l=2*k+1,r=l+1;let m=-1,mf=f;if(l<HN&&HF[l]<mf){m=l;mf=HF[l];}if(r<HN&&HF[r]<mf){m=r;}if(m<0)break;HF[k]=HF[m];HI[k]=HI[m];k=m;}HF[k]=f;HI[k]=v;}return top;};
  push(h(s),s);let it=0,ok=false;
  while(HN>0&&HN<N*4-8&&it++<(maxIt||70000)){const cur=pop();if(Cl[cur]===st)continue;Cl[cur]=st;if(cur===g){ok=true;break;}const cx=cur%GW,cy=(cur/GW)|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<1||ny<1||nx>=GW-1||ny>=GH-1)continue;const ni=ny*GW+nx;if(!ps(ni))continue;if(dx&&dy&&(!ps(cy*GW+nx)||!ps(ny*GW+cx)))continue;
      const ng=G_[cur]+(dx&&dy?1.414:1);if(Mk[ni]!==st||ng<G_[ni]){Mk[ni]=st;G_[ni]=ng;Cm[ni]=cur;push(ng+h(ni),ni);}}}
  if(!ok)return null;const cells=[];for(let c=g;c!==-1;c=Cm[c])cells.push(c);cells.reverse();
  const pts=[[ax,ay]];for(let i=4;i<cells.length-2;i+=5)pts.push([(cells[i]%GW)*CELL+CELL/2,((cells[i]/GW)|0)*CELL+CELL/2]);pts.push([bx,by]);return pts;}
function buildRoadNet(M,grid){const nodes=[];BASES.forEach(([x,y],i)=>nodes.push({x,y,b:i}));for(const c of M.cities)nodes.push({x:c.x,y:c.y,t:1,prize:!!c.prize});
  const n=nodes.length,key=(a,b)=>a<b?a*1000+b:b*1000+a,seen=new Set(),par=nodes.map((q,i)=>i),fd=i=>par[i]===i?i:(par[i]=fd(par[i])),roads=[],cands=[];
  const eu=(a,b)=>Math.hypot(nodes[a].x-nodes[b].x,nodes[a].y-nodes[b].y);
  const clear=(a,b)=>{const A=nodes[a],B=nodes[b],k=Math.ceil(eu(a,b)/(CELL*.7));for(let i=1;i<k;i++){const x=A.x+(B.x-A.x)*i/k,y=A.y+(B.y-A.y)*i/k,v=grid[Math.floor(y/CELL)*GW+Math.floor(x/CELL)];if(v!==0&&v!==2)return false;}return true;};
  const link=(a,b,loose)=>{const kk=key(a,b);if(seen.has(kk))return false;let pts=null;
    if(clear(a,b)){const A=nodes[a],B=nodes[b],k=Math.max(2,Math.ceil(eu(a,b)/500));pts=[];for(let i=0;i<=k;i++)pts.push([A.x+(B.x-A.x)*i/k,A.y+(B.y-A.y)*i/k]);}
    else{pts=roadRoute(grid,nodes[a].x,nodes[a].y,nodes[b].x,nodes[b].y,loose?140000:50000);if(pts){let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(!loose&&L>1.8*eu(a,b))pts=null;}}
    if(!pts)return false;seen.add(kk);roads.push(pts);par[fd(a)]=fd(b);return true;};
  // each node reaches its nearest neighbours (bases take 3: home villages first), the prize town gets four spokes
  for(let a=0;a<n;a++){const o=[];for(let b=0;b<n;b++)if(b!==a)o.push([eu(a,b),b]);o.sort((p,q)=>p[0]-q[0]);const k=nodes[a].b!=null?3:nodes[a].prize?4:2;let got=0;for(const [d,b] of o){if(got>=k)break;if(d>(nodes[a].b!=null?.55:.4)*Math.hypot(MAPW,MAPH)&&got>0)break;if(link(a,b))got++;else if(seen.has(key(a,b)))got++;}}
  // every base must be tied into one network: join the nearest pair of separate networks until one remains
  for(let g=0;g<n;g++){const bs=nodes.map((q,i)=>q.b!=null?i:-1).filter(i=>i>=0);if(bs.every(i=>fd(i)===fd(bs[0])))break;let bp=null,bd=1e18;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){if(fd(a)===fd(b))continue;const d=eu(a,b);if(d<bd){bd=d;bp=[a,b];}}if(!bp)break;if(!link(bp[0],bp[1],true)){seen.add(key(bp[0],bp[1]));par[fd(bp[0])]=fd(bp[1]);}}
  M.roadNet=roads;}
// P_B: while planning a route (pathfinding / line of sight in navTo), ground cells under buildings count as blocked,
// so units route around bases instead of walking into walls. Plain movement checks ignore buildings (separation handles them).
let P_B=false;
// P_H: route/move checks for a heavy vehicle (tank, artillery, big truck): rubble from a fallen city block blocks it
let P_H=false;
function boccSig(){let h=0;const E=G.ents,n=E.length;for(let i=0;i<n;i++){const b=E[i];if(b.isB&&!b.dead)h=(Math.imul(h,31)+b.id)|0;}return h;}
let _BO_G=null,_BO_N=0;const _BO_RECT=new Map(),_BO_LIVE=new Set(),_BO_BOX=[],_BO_PATCH=[];
function _bRect(b,gw,gh){const h=b.size*.5+14;let x0=Math.ceil((b.x-h)/CELL-.5),x1=Math.floor((b.x+h)/CELL-.5),y0=Math.ceil((b.y-h)/CELL-.5),y1=Math.floor((b.y+h)/CELL-.5);
  if(x0>x1)x0=x1=Math.floor(b.x/CELL);if(y0>y1)y0=y1=Math.floor(b.y/CELL);
  return[x0<0?0:x0,x1>=gw?gw-1:x1,y0<0?0:y0,y1>=gh?gh-1:y1];}
/* redfixE: once per sim step the set of standing buildings is compared too */
function bocc(){if(G.boccU!==G.upN){G.boccU=G.upN;const s=boccSig();if(s!==G.boccS){G.boccS=s;G.bdirty=true;}}
  const nTot=GW*GH;
  if(!G.bocc||G.bocc.length!==nTot||G.bdirty){
    const inc=!!(G.bocc&&G.bocc.length===nTot&&_BO_G===G&&_BO_N===nTot&&G.boccV!=null);
    G.bdirty=false;G.boccV=(G.boccV|0)+1;
    const o=G.bocc||(G.bocc=new Uint8Array(nTot)),gw=GW,gh=GH,E=G.ents,en=E.length;
    if(!inc){_BO_G=G;_BO_N=nTot;_BO_RECT.clear();_BO_PATCH.length=0;o.fill(0);
      for(let i=0;i<en;i++){const b=E[i];if(!b.isB||b.dead)continue;const r=_bRect(b,gw,gh);_BO_RECT.set(b.id,r);
        for(let cy=r[2];cy<=r[3];cy++){const row=cy*gw;for(let cx=r[0];cx<=r[1];cx++)o[row+cx]=1;}}
    }else{_BO_BOX.length=0;_BO_LIVE.clear();
      for(let i=0;i<en;i++){const b=E[i];if(!b.isB||b.dead)continue;_BO_LIVE.add(b.id);
        let r=_BO_RECT.get(b.id);
        if(!r){r=_bRect(b,gw,gh);_BO_RECT.set(b.id,r);_BO_BOX.push(r[0],r[1],r[2],r[3]);}
        else{const nr=_bRect(b,gw,gh);if(nr[0]!==r[0]||nr[1]!==r[1]||nr[2]!==r[2]||nr[3]!==r[3]){_BO_BOX.push(r[0],r[1],r[2],r[3],nr[0],nr[1],nr[2],nr[3]);r[0]=nr[0];r[1]=nr[1];r[2]=nr[2];r[3]=nr[3];}}}
      for(const [id,r] of _BO_RECT)if(!_BO_LIVE.has(id)){_BO_BOX.push(r[0],r[1],r[2],r[3]);_BO_RECT.delete(id);}
      for(let bi=0;bi<_BO_BOX.length;bi+=4){const x0=_BO_BOX[bi],x1=_BO_BOX[bi+1],y0=_BO_BOX[bi+2],y1=_BO_BOX[bi+3];
        for(let cy=y0;cy<=y1;cy++){const row=cy*gw;for(let cx=x0;cx<=x1;cx++)o[row+cx]=0;}}
      if(_BO_BOX.length){
        for(const r of _BO_RECT.values()){
          let hit=false;for(let bi=0;bi<_BO_BOX.length;bi+=4){if(r[1]>=_BO_BOX[bi]&&r[0]<=_BO_BOX[bi+1]&&r[3]>=_BO_BOX[bi+2]&&r[2]<=_BO_BOX[bi+3]){hit=true;break;}}
          if(!hit)continue;
          for(let cy=r[2];cy<=r[3];cy++){const row=cy*gw;for(let cx=r[0];cx<=r[1];cx++)o[row+cx]=1;}
        }}
      _BO_PATCH.push({v:G.boccV,b:_BO_BOX.slice()});if(_BO_PATCH.length>16)_BO_PATCH.shift();
    }}
  return G.bocc;}
function passC(dom,cx,cy){if(cx<0||cy<0||cx>=GW||cy>=GH)return false;const i=cy*GW+cx,v=G.grid[i];if(dom==='naval')return v===1||v===2||v===4;if(v!==0&&v!==2)return false;if(P_H&&G.rub&&G.rub[i])return false;return !(P_B&&G.bocc&&G.bocc[i]);}
function passXY(dom,x,y){return dom==='air'||passC(dom,Math.floor(x/CELL),Math.floor(y/CELL));}
function los(dom,x0,y0,x1,y1){if(dom==='air')return true;const dx=x1-x0,dy=y1-y0,n=Math.ceil(Math.sqrt(dx*dx+dy*dy)/16),gw=GW,gh=GH,grid=G.grid,isNav=dom==='naval',bo=!isNav&&P_B?G.bocc:null,ru=!isNav&&P_H?G.rub:null;let prev=-1;
  for(let i=1;i<=n;i++){const t=i/n,cx=Math.floor((x0+dx*t)/CELL),cy=Math.floor((y0+dy*t)/CELL);if(cx<0||cy<0||cx>=gw||cy>=gh)return false;const idx=cy*gw+cx;if(idx===prev)continue;prev=idx;const v=grid[idx];if(isNav){if(v!==1&&v!==2&&v!==4)return false;}else{if((v!==0&&v!==2)||(ru&&ru[idx])||(bo&&bo[idx]))return false;}}return true;}
function losWide(dom,x0,y0,x1,y1,rad){if(dom==='air')return true;if(!los(dom,x0,y0,x1,y1))return false;if(!(rad>0))return true;const dx=x1-x0,dy=y1-y0,L=Math.sqrt(dx*dx+dy*dy);if(L<8)return true;const px=-dy/L*rad,py=dx/L*rad;return los(dom,x0+px,y0+py,x1+px,y1+py)&&los(dom,x0-px,y0-py,x1-px,y1-py);}
function nearestPass(dom,cx,cy,fx,fy){if(passC(dom,cx,cy))return[cx,cy];const hf=fx!=null;
  for(let r=1;r<16;r++){let best=null,bd=1e9,bf=1e18;const yT=cy-r,yB=cy+r,xL=cx-r,xR=cx+r,r2=r*r;
    for(let dx=-r;dx<=r;dx++){const x=cx+dx;if(!passC(dom,x,yT))continue;const d=dx*dx+r2,f=hf?(x-fx)*(x-fx)+(yT-fy)*(yT-fy):0;if(d<bd||(d===bd&&f<bf)){bd=d;bf=f;best=[x,yT];}}
    for(let dy=-r+1;dy<r;dy++){const y=cy+dy,d=r2+dy*dy;
      if(passC(dom,xL,y)){const f=hf?(xL-fx)*(xL-fx)+(y-fy)*(y-fy):0;if(d<bd||(d===bd&&f<bf)){bd=d;bf=f;best=[xL,y];}}
      if(passC(dom,xR,y)){const f=hf?(xR-fx)*(xR-fx)+(y-fy)*(y-fy):0;if(d<bd||(d===bd&&f<bf)){bd=d;bf=f;best=[xR,y];}}}
    for(let dx=-r;dx<=r;dx++){const x=cx+dx;if(!passC(dom,x,yB))continue;const d=dx*dx+r2,f=hf?(x-fx)*(x-fx)+(yB-fy)*(yB-fy):0;if(d<bd||(d===bd&&f<bf)){bd=d;bf=f;best=[x,yB];}}
    if(best)return best;}return null;}
function nearestPassOut(dom,cx,cy,out){if(passC(dom,cx,cy)){out[0]=cx;out[1]=cy;return true;}
  for(let r=1;r<16;r++){let found=false,bx=0,by=0,bd=1e9;const yT=cy-r,yB=cy+r,xL=cx-r,xR=cx+r,r2=r*r;
    for(let dx=-r;dx<=r;dx++){const x=cx+dx;if(!passC(dom,x,yT))continue;const d=dx*dx+r2;if(d<bd){bd=d;bx=x;by=yT;found=true;}}
    for(let dy=-r+1;dy<r;dy++){const y=cy+dy,d=r2+dy*dy;
      if(passC(dom,xL,y)&&d<bd){bd=d;bx=xL;by=y;found=true;}
      if(passC(dom,xR,y)&&d<bd){bd=d;bx=xR;by=y;found=true;}}
    for(let dx=-r;dx<=r;dx++){const x=cx+dx;if(!passC(dom,x,yB))continue;const d=dx*dx+r2;if(d<bd){bd=d;bx=x;by=yB;found=true;}}
    if(found){out[0]=bx;out[1]=by;return true;}}return false;}
function nearestPassXY(dom,x,y){const c=nearestPass(dom,Math.floor(x/CELL),Math.floor(y/CELL));if(!c)return null;if(passXY(dom,x,y))return[x,y];return[c[0]*CELL+CELL/2,c[1]*CELL+CELL/2];}
let PN=GW*GH,P_g=new Float32Array(PN),P_came=new Int32Array(PN),P_mark=new Uint32Array(PN),P_closed=new Uint32Array(PN);let P_stamp=1;
function setWorld(k){k=k||1;WK=k;MAPW=Math.round(3200*k/CELL)*CELL;MAPH=Math.round(2200*k/CELL)*CELL;GW=Math.ceil(MAPW/CELL);GH=Math.ceil(MAPH/CELL);EF_R=Math.max(8,Math.round(8*k/1.25));EF_W=Math.ceil(MAPW/EF_R)+1;EF_H=Math.ceil(MAPH/EF_R)+1;
  if(GW*GH!==PN){PN=GW*GH;P_g=new Float32Array(PN);P_came=new Int32Array(PN);P_mark=new Uint32Array(PN);P_closed=new Uint32Array(PN);P_stamp=1;}
  const hcap=Math.min(PN*4,48000);if(!P_hf||P_hf.length<hcap){P_hf=new Float32Array(hcap);P_hi=new Int32Array(hcap);}
  if(typeof HW!=='undefined')HW=Math.ceil(MAPW/HC)+2;}
// Clearance cost: ground cells touching impassable ground cost a little more, so routes run down the middle of
// streets and passes instead of scraping along walls, shorelines and cliffs. Rebuilt when the grid changes.
let P_W=null,P_Wv=-1,P_Wg=null;function wallCost(){if(P_W&&P_Wg===G.grid&&P_Wv===(G.gridV|0)&&P_W.length===GW*GH)return P_W;P_W=new Float32Array(GW*GH);P_Wv=G.gridV|0;P_Wg=G.grid;const g=G.grid;
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const i=y*GW+x;if(g[i]!==0&&g[i]!==2)continue;let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=GW||Y>=GH){n++;continue;}const v=g[Y*GW+X];if(v!==0&&v!==2)n++;}P_W[i]=Math.min(.9,n*.18);}return P_W;}
let P_BC=null,P_BCm=null,P_BCs=0,P_BCv=-1,P_BCb=null;function boccCost(){const bo=G.bocc;if(!bo)return null;const nTot=GW*GH,bv=G.boccV|0;if(P_BC&&P_BCb===bo&&P_BCv===bv&&P_BC.length===nTot)return P_BC;
  const gw=GW,gh=GH;
  if(P_BC&&P_BCb===bo&&P_BC.length===nTot&&_BO_PATCH.length&&P_BCv>=_BO_PATCH[0].v-1&&bv>_BO_PATCH[0].v-1){
    for(let pi=0;pi<_BO_PATCH.length;pi++){const P=_BO_PATCH[pi];if(P.v<=P_BCv)continue;const bx=P.b;
      for(let bi=0;bi<bx.length;bi+=4){const cx0=bx[bi]>1?bx[bi]-1:0,cx1=bx[bi+1]+1<gw?bx[bi+1]+1:gw-1,cy0=bx[bi+2]>1?bx[bi+2]-1:0,cy1=bx[bi+3]+1<gh?bx[bi+3]+1:gh-1;
        for(let cy=cy0;cy<=cy1;cy++){const rj=cy*gw;for(let cx=cx0;cx<=cx1;cx++){const i=rj+cx;if(bo[i]){P_BC[i]=0;continue;}
          let n=0;for(let dy=-1;dy<=1;dy++){const Y=cy+dy;if(Y<0||Y>=gh)continue;const rY=Y*gw;for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=cx+dx;if(X>=0&&X<gw&&bo[rY+X])n++;}}
          P_BC[i]=n?Math.min(.65,n*.14):0;}}}}
    P_BCv=bv;return P_BC;}
  if(!P_BC||P_BC.length!==nTot){P_BC=new Float32Array(nTot);P_BCm=new Uint32Array(nTot);P_BCs=0;}else P_BC.fill(0);
  P_BCv=bv;P_BCb=bo;if(++P_BCs>=0xffffffff){P_BCm.fill(0);P_BCs=1;}const st=P_BCs,mk=P_BCm;
  for(let ei=0;ei<G.ents.length;ei++){const b=G.ents[ei];if(!b.isB||b.dead)continue;const h=b.size/2+14;
    let x0=Math.ceil((b.x-h)/CELL-.5),x1=Math.floor((b.x+h)/CELL-.5),y0=Math.ceil((b.y-h)/CELL-.5),y1=Math.floor((b.y+h)/CELL-.5);
    if(x0>x1)x0=x1=Math.floor(b.x/CELL);if(y0>y1)y0=y1=Math.floor(b.y/CELL);
    const cx0=x0>1?x0-1:0,cx1=x1+1<gw?x1+1:gw-1,cy0=y0>1?y0-1:0,cy1=y1+1<gh?y1+1:gh-1;
    for(let cy=cy0;cy<=cy1;cy++)for(let cx=cx0;cx<=cx1;cx++){const i=cy*gw+cx;if(bo[i]||mk[i]===st)continue;mk[i]=st;
      let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=cx+dx,Y=cy+dy;if(X>=0&&Y>=0&&X<gw&&Y<gh&&bo[Y*gw+X])n++;}
      if(n)P_BC[i]=Math.min(.65,n*.14);}}
  return P_BC;}
// Connected regions of land and water (flood-filled once per map, redone if a building collapse opens a street).
// A unit sent somewhere it can't reach (an island, across the sea) is re-targeted to the nearest cell it CAN reach
// instead of letting the search scan the whole map first.
const P_REG={};function regions(dom){const key=dom;let R=P_REG[key];if(R&&R.g===G.grid&&R.v===(G.gridV|0)&&R.a.length===GW*GH)return R.a;
  const a=new Int32Array(GW*GH),pass=i=>{const v=G.grid[i];return dom==='naval'?(v===1||v===2||v===4):(v===0||v===2);};let id=0;const st=[];
  for(let i=0;i<a.length;i++){if(a[i]||!pass(i))continue;id++;a[i]=id;st.push(i);while(st.length){const c=st.pop(),cx=c%GW,cy=(c/GW)|0;
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(a[n]||!pass(n))continue;if(dx&&dy&&(!pass(cy*GW+nx)||!pass(ny*GW+cx)))continue;a[n]=id;st.push(n);}}}
  P_REG[key]={a,g:G.grid,v:G.gridV|0};return a;}
// A wall cell (a collapsed building) becomes open ground. The route caches (wall costs and connected regions) are
// patched around that one cell instead of being rebuilt for the whole map on the next route search, which was a single
// 10-30 ms hitch on big maps. The result is exactly what a full rebuild gives (regions are only ever compared by id).
function gridOpen(k){const g=G.grid,v0=G.gridV|0,v1=v0+1;g[k]=0;G.gridV=v1;const cx=k%GW,cy=(k/GW)|0;
  if(P_W&&P_Wg===g&&P_Wv===v0&&P_W.length===GW*GH){P_Wv=v1;
    for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++){if(x<0||y<0||x>=GW||y>=GH)continue;const i=y*GW+x;if(g[i]!==0&&g[i]!==2)continue;let n=0;
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=GW||Y>=GH){n++;continue;}const v=g[Y*GW+X];if(v!==0&&v!==2)n++;}P_W[i]=Math.min(.9,n*.18);}}
  const RN=P_REG.naval;if(RN&&RN.g===g&&RN.v===v0&&RN.a.length===GW*GH)RN.v=v1;   // water is untouched
  const R=P_REG.ground;if(!(R&&R.g===g&&R.v===v0&&R.a.length===GW*GH))return;const a=R.a,pass=i=>{const v=g[i];return v===0||v===2;},ids=[];
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=GW||ny>=GH)continue;const n=ny*GW+nx;if(!pass(n))continue;
    if(dx&&dy&&(!pass(cy*GW+nx)||!pass(ny*GW+cx)))continue;if(a[n]&&ids.indexOf(a[n])<0)ids.push(a[n]);}
  if(!ids.length){let m=0;for(let i=0;i<a.length;i++)if(a[i]>m)m=a[i];a[k]=m+1;}
  else{const keep=ids[0];a[k]=keep;if(ids.length>1)for(let i=0;i<a.length;i++){const r=a[i];if(r!==keep&&r&&ids.indexOf(r)>0)a[i]=keep;}}
  R.v=v1;}
function nearestInRegion(R,reg,gx,gy){const lim=Math.max(90,Math.ceil(Math.max(GW,GH)*.5)),gw=GW,gh=GH;
  for(let r=1;r<lim;r++){let best=-1,bd=1e9;const yT=gy-r,yB=gy+r,xL=gx-r,xR=gx+r,r2=r*r,x0=Math.max(0,xL),x1=Math.min(gw-1,xR),y0=Math.max(0,yT+1),y1=Math.min(gh-1,yB-1);
    if(yT>=0&&yT<gh){const row=yT*gw;for(let x=x0;x<=x1;x++)if(R[row+x]===reg){const dx=x-gx,d=dx*dx+r2;if(d<bd){bd=d;best=row+x;}}}
    for(let y=y0;y<=y1;y++){const row=y*gw,dy=y-gy,d=r2+dy*dy;
      if(xL>=0&&xL<gw&&R[row+xL]===reg&&d<bd){bd=d;best=row+xL;}
      if(xR>=0&&xR<gw&&R[row+xR]===reg&&d<bd){bd=d;best=row+xR;}}
    if(yB>=0&&yB<gh){const row=yB*gw;for(let x=x0;x<=x1;x++)if(R[row+x]===reg){const dx=x-gx,d=dx*dx+r2;if(d<bd){bd=d;best=row+x;}}}
    if(best>=0)return[best%gw,(best/gw)|0];}return null;}
let P_ROAD=false;   // supply trucks: roads cost 30% less in the route search
let P_hf=null,P_hi=null,P_it=0,P_bestN=0,P_bestH=0;
const P_DX=new Int8Array([-1,0,1,-1,1,-1,0,1]),P_DY=new Int8Array([-1,-1,-1,0,0,1,1,1]),P_DM=new Uint8Array([3,1,5,2,4,10,8,12]),P_DD=new Float64Array([1.414,1,1.414,1,1,1.414,1,1.414]);
const P_PC=[null,null,null,null,null],_PF_CELLS=[];let _PF_RX=new Float64Array(4096),_PF_RY=new Float64Array(4096);
function pathCache(isNav,pb,ph){
  const si=isNav?0:(pb?1:3)+(ph?1:0),nTot=GW*GH,grid=G.grid,bo=!isNav&&pb?G.bocc:null,ru=!isNav&&ph?G.rub:null;
  const WC=isNav?null:wallCost(),BC=!isNav&&pb?boccCost():null;
  const gv=G.gridV|0,bv=bo?(G.boccV|0):-1,rv=ru?(G.rubV|0):-1,wv=WC?P_Wv:-1;
  let C=P_PC[si];
  if(C&&C.n===nTot&&C.g===grid&&C.gv===gv&&C.bo===bo&&C.bv===bv&&C.ru===ru&&C.rv===rv&&C.wc===WC&&C.wv===wv&&C.bc===BC)return C;
  if(C&&C.n===nTot&&C.g===grid&&C.gv===gv&&C.bo===bo&&C.ru===ru&&C.rv===rv&&C.wc===WC&&C.wv===wv&&C.bc===BC&&bo&&C.bv>=0&&bv>C.bv&&_BO_PATCH.length&&C.bv>=_BO_PATCH[0].v-1){
    const pass=C.pass,cost=C.cost,gw=GW,gh=GH;
    for(let pi=0;pi<_BO_PATCH.length;pi++){const P=_BO_PATCH[pi];if(P.v<=C.bv)continue;const bx=P.b;
      for(let bi=0;bi<bx.length;bi+=4){const cx0=bx[bi]>1?bx[bi]-1:0,cx1=bx[bi+1]+1<gw?bx[bi+1]+1:gw-1,cy0=bx[bi+2]>1?bx[bi+2]-1:0,cy1=bx[bi+3]+1<gh?bx[bi+3]+1:gh-1;
        for(let cy=cy0;cy<=cy1;cy++){const rj=cy*gw;for(let cx=cx0;cx<=cx1;cx++){const i=rj+cx,v=grid[i];
          pass[i]=((v===0||v===2)&&!(ru&&ru[i])&&!bo[i])?1:0;cost[i]=1+(WC?WC[i]:0)+(BC?BC[i]:0);}}}}
    C.bv=bv;return C;}
  const pass=(C&&C.n===nTot)?C.pass:new Uint8Array(nTot);
  const cost=(C&&C.n===nTot)?C.cost:new Float32Array(nTot);
  for(let i=0;i<nTot;i++){const v=grid[i];pass[i]=isNav?((v===1||v===2||v===4)?1:0):(((v===0||v===2)&&!(ru&&ru[i])&&!(bo&&bo[i]))?1:0);cost[i]=1+(WC?WC[i]:0)+(BC?BC[i]:0);}
  return P_PC[si]={pass,cost,n:nTot,g:grid,gv,bo,bv,ru,rv,wc:WC,wv,bc:BC};}
function astarRun(sx,sy,gx,gy,gw,gh,pass,cost,closed,mark,pg,pcame,st,HF,HI,maxIt,hLim,h0){
  const start=sy*gw+sx,goal=gy*gw+gx,DX=P_DX,DY=P_DY,DM=P_DM,DD=P_DD;
  let HN=1,it=0;P_bestN=start;P_bestH=h0;mark[start]=st;pg[start]=0;pcame[start]=-1;HF[0]=h0;HI[0]=start;
  while(HN>0&&it++<maxIt&&HN<hLim){
    const cur=HI[0];HN--;
    if(HN>0){const f=HF[HN],v=HI[HN];let k=0;for(;;){const l=2*k+1,r=l+1;let m=-1,mf=f;if(l<HN&&HF[l]<mf){m=l;mf=HF[l];}if(r<HN&&HF[r]<mf){m=r;}if(m<0)break;HF[k]=HF[m];HI[k]=HI[m];k=m;}HF[k]=f;HI[k]=v;}
    if(closed[cur]===st)continue;closed[cur]=st;if(cur===goal){P_it=it;return goal;}
    const cx=cur%gw,cy=(cur/gw)|0,dx0=Math.abs(cx-gx),dy0=Math.abs(cy-gy),hh=dx0+dy0-.586*Math.min(dx0,dy0);
    if(hh<P_bestH){P_bestH=hh;P_bestN=cur;}
    const cg=pg[cur],upI=cur-gw,dnI=cur+gw;
    const em=(cy>0&&pass[upI]?1:0)|(cx>0&&pass[cur-1]?2:0)|(cx+1<gw&&pass[cur+1]?4:0)|(cy+1<gh&&pass[dnI]?8:0);
    for(let d=0;d<8;d++){const req=DM[d];if((em&req)!==req)continue;const dx=DX[d],dy=DY[d],ni=cur+dx+dy*gw;
      if(closed[ni]===st||(dx&&dy&&!pass[ni]))continue;
      const ng=cg+DD[d]*cost[ni];if(mark[ni]!==st||ng<pg[ni]){mark[ni]=st;pg[ni]=ng;pcame[ni]=cur;const hdx=Math.abs(cx+dx-gx),hdy=Math.abs(cy+dy-gy),nf=ng+(hdx+hdy-.586*Math.min(hdx,hdy));
        let k=HN++;while(k>0){const p=(k-1)>>1;if(HF[p]<=nf)break;HF[k]=HF[p];HI[k]=HI[p];k=p;}HF[k]=nf;HI[k]=ni;}}}
  P_it=it;return -1;}
function findPath(dom,sx,sy,tx,ty){
  const s0=nearestPass(dom,Math.floor(sx/CELL),Math.floor(sy/CELL));if(!s0)return null;let g0=nearestPass(dom,Math.floor(tx/CELL),Math.floor(ty/CELL),s0[0],s0[1]);if(!g0)return null;
  let unreach=false;if(dom==='ground'||dom==='naval'){const R=regions(dom),rs=R[s0[1]*GW+s0[0]];if(rs&&R[g0[1]*GW+g0[0]]!==rs){const q=nearestInRegion(R,rs,g0[0],g0[1]);if(!q)return null;g0=q;unreach=true;}}
  const st=++P_stamp,gw=GW,gh=GH,cap=(typeof G!=='undefined'&&G&&typeof PF_N!=='undefined')?Math.min(PN*4,48000):Math.max(PN*4,48000);if(!P_hf||P_hf.length<cap){P_hf=new Float32Array(cap);P_hi=new Int32Array(cap);}
  const isNav=dom==='naval',pc=pathCache(isNav,!!P_B,!!P_H),adx0=Math.abs(s0[0]-g0[0]),ady0=Math.abs(s0[1]-g0[1]),h0=adx0+ady0-.586*Math.min(adx0,ady0);
  const maxIt=(typeof G!=='undefined'&&G&&typeof PF_N!=='undefined')?Math.min(4500,Math.max(1500,PF_N-(G.pfN||0))):Math.max(9000,PN*.45),hLim=cap-8;
  const hit=astarRun(s0[0],s0[1],g0[0],g0[1],gw,gh,pc.pass,pc.cost,P_closed,P_mark,P_g,P_came,st,P_hf,P_hi,maxIt,hLim,h0);
  if(typeof G!=='undefined'&&G)G.pfN=(G.pfN||0)+P_it;   // route-search work done this step (the budget in 03-sim counts it)
  const found=hit>=0;let end=found?hit:P_bestN;if(!found&&(P_bestN===s0[1]*gw+s0[0]||P_bestH>h0-2))return null;
  let cn=0;for(let c=end;c!==-1;c=P_came[c])_PF_CELLS[cn++]=c;
  if(_PF_RX.length<cn){_PF_RX=new Float64Array(cn+256);_PF_RY=new Float64Array(cn+256);}
  const rx=_PF_RX,ry=_PF_RY;for(let k=0;k<cn;k++){const c=_PF_CELLS[cn-1-k];rx[k]=(c%gw)*CELL+CELL/2;ry[k]=((c/gw)|0)*CELL+CELL/2;}
  if(found&&!unreach&&cn>0&&passXY(dom,tx,ty)){rx[cn-1]=tx;ry[cn-1]=ty;}
  const wRad=dom==='ground'&&P_B?11:0;const out=[];let ax=sx,ay=sy,i=0;while(i<cn){let j=Math.min(cn-1,i+16);while(j>i&&!losWide(dom,ax,ay,rx[j],ry[j],wRad))j--;out.push([rx[j],ry[j]]);ax=rx[j];ay=ry[j];i=j+1;}
  return out;
}

// Ground texture size: up to 3072 px a side on desktop; 2048 on phones and on Medium/Low graphics (less than half the
// pixels to paint and upload; the ground is a little softer up close). Only the picture changes: everything the battle
// reads (roads, trees and cover, ground heights) and the order of the map's random numbers are worked out at the
// fixed 3072 reference size, so every device builds the same battlefield from the same seed.
// Ground height is sampled once onto a 10-unit grid after the map is painted, then read back bilinearly: the full
// formula (shoreline, base pads, mesas, roads, mountains) is far too slow to evaluate thousands of times a frame.
function groundH(x,y){const H=G&&G.hgrid;if(!H)return groundH0(x,y);const fx=Math.max(0,Math.min(H.w-1.001,x/H.R)),fy=Math.max(0,Math.min(H.h-1.001,y/H.R)),i=fx|0,j=fy|0,tx=fx-i,ty=fy-j,k=j*H.w+i,a=H.a;
  return (a[k]*(1-tx)+a[k+1]*tx)*(1-ty)+(a[k+H.w]*(1-tx)+a[k+H.w+1]*tx)*ty;}
function buildHGrid(){const R=10,w=Math.ceil(MAPW/R)+2,h=Math.ceil(MAPH/R)+2,a=new Float32Array(w*h);G.hgrid=null;for(let j=0;j<h;j++)for(let i=0;i<w;i++)a[j*w+i]=groundH0(i*R,j*R);G.hgrid={a,w,h,R};}
function groundH0(x,y){if(!G||!G.map)return 0;const M=G.map,ed=-M.edge(x,y);
  let h=0;if(ed<50){const k=Math.max(0,Math.min(1,(ed+30)/80));h=-18+18*k*k*(3-2*k);}
  const far=Math.max(0,Math.min(1,(ed-90)/260));let bf=1,nearB=null,nbD2=384400;
  if(far>0){for(let bi=0;bi<BASES.length;bi++){const b=BASES[bi],dx=x-b[0],dy=y-b[1];if(dx>-620&&dx<620&&dy>-620&&dy<620){const d2=dx*dx+dy*dy;if(d2<384400){if(d2<nbD2){nbD2=d2;nearB=b;}const t=(Math.sqrt(d2)-330)/290,v=t<=0?0:t*t*(3-2*t);if(v<=0){bf=0;break;}if(v<bf)bf=v;}}}
  let onR=0;const rm=G&&G.roadMask;
  if(rm&&rm.f){const rx=(x/rm.C)|0,ry=(y/rm.C)|0;if(rx>=0&&ry>=0&&rx<rm.w&&ry<rm.h)onR=rm.f[ry*rm.w+rx]||0;}
  if(M.gmTopo&&typeof gmTopoHeight==='function'){h+=gmTopoHeight(M,x,y,ed,far,bf,onR,nearB);}
  else if(bf>0){h+=far*bf*(6+9.5*Math.sin(x*.0024+1.1)*Math.cos(y*.0028+.5)+5*Math.sin(x*.0052-y*.0037+.8)+2.4*Math.sin(x*.0105+y*.0074));
  if(onR<1){const n1=Math.sin(x*.0031+y*.0017+.7)*Math.cos(y*.0043-x*.0012+2.1);let mask=Math.max(0,Math.min(1,(n1+.25)*2.4));
  if(mask>0){const oils=M.oil;if(oils)for(let oi=0;oi<oils.length;oi++){const q=oils[oi],dx=x-q.x,dy=y-q.y;if(dx>-160&&dx<160&&dy>-160&&dy<160){const d2=dx*dx+dy*dy;if(d2<25600){const v=(Math.sqrt(d2)-70)/90;if(v<=0){mask=0;break;}mask*=v;}}}
  if(mask>0){const flds=M.fields;if(flds)for(let fi=0;fi<flds.length;fi++){const q=flds[fi],lim=q.r+140,dx=x-q.x,dy=y-q.y;if(dx>-lim&&dx<lim&&dy>-lim&&dy<lim){const d2=dx*dx+dy*dy;if(d2<lim*lim){const v=(Math.sqrt(d2)-q.r-50)/90;if(v<=0){mask=0;break;}mask*=v;}}}
  const fv=far*bf*mask;if(fv>.45){const sm=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};const gate=sm(.45,.8,fv);
  const rr1=1-Math.pow(Math.abs(Math.sin(x*.0068+y*.0032+n1*2.6)),1.55),rr2=1-Math.pow(Math.abs(Math.sin(x*.0145-y*.0098+n1*1.9)),1.7),e=rr1*(.68+.32*rr2);
  const rawH=(sm(.18,.92,e)*23+sm(.50,1.0,e)*13)*(M.rough||1),terrStep=Math.sin(rawH*.48)*.85*sm(.22,.75,e);
  const cap=sm(.42,.82,e)*(Math.sin(x*.042+y*.031)*1.4+Math.sin(x*.085-y*.061)*.75);
  h+=gate*(1-onR)*(rawH+terrStep+cap+sm(.28,.52,e)*5);}}}}}}
  if(ed>=50)h=Math.max(h,-1);if(M.hasMtn){const m=M.mf(x,y);if(m>-110){const k=Math.max(0,Math.min(1,(m+110)/145)),sk=k*k*(3-2*k),ms=typeof gmMtnScale==='function'?gmMtnScale(M.gmTopo):1;const nn=.84+.11*Math.sin(x*.019+y*.015)+.07*Math.sin(x*.051-y*.043);const cr1=Math.pow(1-Math.abs(Math.sin(x*.026+Math.sin(y*.018)*2.4)),1.6),cr2=Math.pow(1-Math.abs(Math.sin(y*.041+Math.sin(x*.024)*1.9)),1.8),gully=Math.abs(Math.sin(x*.019-y*.023+Math.sin(x*.007)*2.2));h+=(sk*(64+.68*Math.min(Math.max(m,0),240))*nn+sk*(cr1*24+cr2*13-(1-gully)*7)+Math.max(0,m)*.08*Math.abs(Math.sin(x*.075+y*.062)))*ms;}}return h;}
function terrTexMax(){let m=3072;try{const s=typeof SET!=='undefined'&&SET?SET.gfx:'auto';if(s==='low'||s==='med'||(s!=='high'&&matchMedia('(pointer:coarse)').matches))m=2048;}catch(e){}
  return Math.min(m,(typeof R3!=='undefined'&&R3&&R3.capabilities)?R3.capabilities.maxTextureSize:4096);}
// Battle start splits the terrain in two: paintTerrain() inside newGame only plans it (everything the simulation needs,
// no drawing, a fraction of a second) and paintTerrainNow() draws the picture afterwards behind the loading screen.
// It replays the same random numbers in the same order, so the drawing is exactly what one pass would have made.
let TERR_DEFER=false,TERR_PEND=null;let TERR_RD=[];const TERR_CRACKS=false,TERR_SAT=.58; // groundreal 2026-11-14: dry ground keeps 58% of its painted color (real desert reads pale beige / gray-brown, not orange); fine per-pixel grain is mostly gone (the photo ground textures carry the grain)
function paintTerrain(M){if(TERR_DEFER){TERR_PEND={M,g:G};terrPaint(M,false,true);}else{TERR_PEND=null;terrPaint(M,true,true);}}
function paintTerrainNow(){const P=TERR_PEND;TERR_PEND=null;if(!P||P.g!==G||!G)return false;terrPaint(P.M,true,false);return true;}
const TERR_NOP=(()=>{const f=()=>{},gr={addColorStop:f},o={createRadialGradient:()=>gr,createLinearGradient:()=>gr};for(const k of ['setTransform','fillRect','beginPath','moveTo','lineTo','quadraticCurveTo','closePath','ellipse','arc','fill','stroke','save','restore','clip','drawImage','putImageData'])o[k]=f;return o;})();
function terrPaint(M,draw,sim){const TEXMAX=terrTexMax();TERR_RD=[];
  srand=mulberry(M.seed*7+3);
  const TS0=Math.min(1,3072/MAPW,3072/MAPH),TS=draw?Math.min(TS0,TEXMAX/MAPW,TEXMAX/MAPH):TS0,TA=Math.max(1,MAPW*MAPH*TS0*TS0/(3200*2200));const lite=TS<TS0;const c=draw?document.createElement('canvas'):null;if(c){c.width=Math.round(MAPW*TS);c.height=Math.round(MAPH*TS);}const t=c?c.getContext('2d',{willReadFrequently:true}):TERR_NOP;t.setTransform(TS,0,0,TS,0,0);
  const _mkSt=(sz,stops)=>{const sc=document.createElement('canvas');sc.width=sc.height=sz;const sx=sc.getContext('2d'),h=sz/2,g=sx.createRadialGradient(h,h,0,h,h,h);for(let i=0;i<stops.length;i++)g.addColorStop(stops[i][0],stops[i][1]);sx.fillStyle=g;sx.fillRect(0,0,sz,sz);return sc;};
  t.fillStyle='#a8825a';t.fillRect(0,0,MAPW,MAPH);
  const blotch=(cells,cols,al)=>{const w=Math.ceil(MAPW/cells)+1,h=Math.ceil(MAPH/cells)+1,tot=w*h;if(!draw){for(let i=0,m=tot*2;i<m;i++)srand();return;}const s=document.createElement('canvas');s.width=w;s.height=h;const sx=s.getContext('2d'),id=sx.createImageData(w,h),d=id.data,cl=cols.length,a255=255*al;
    for(let i=0,o=0;i<tot;i++,o+=4){const q=cols[(srand()*cl)|0];d[o]=q[0];d[o+1]=q[1];d[o+2]=q[2];d[o+3]=(a255*srand())|0;}sx.putImageData(id,0,0);t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.drawImage(s,0,0,MAPW+cells,MAPH+cells);};
  blotch(260,[[178,138,96],[164,120,82],[190,152,108],[150,108,74],[172,134,92]],1);blotch(90,[[184,146,102],[154,114,80],[198,164,118],[140,104,72]],.7);blotch(30,[[172,146,104],[154,130,92],[128,112,78]],.45);blotch(9,[[140,120,84],[200,178,134]],.2);
  {const P=(n,col,rmin,rmax,al)=>{if(!draw){for(let k=0,m=n*28;k<m;k++)srand();return;}const st=_mkSt(64,[[0,`rgba(${col},${al})`],[.6,`rgba(${col},${al*.5})`],[1,`rgba(${col},0)`]]);for(let k=0;k<n;k++){const x=srand()*MAPW,y=srand()*MAPH,r=srnd(rmin,rmax);for(let q=0;q<5;q++){const qx=x+srnd(-r,r)*.6,qy=y+srnd(-r,r)*.6,qr=r*srnd(.4,.8),sy=srnd(.5,1),rot=srnd(0,3);t.save();t.translate(qx,qy);t.rotate(rot);t.scale(1,sy);t.drawImage(st,-qr,-qr,qr*2,qr*2);t.restore();}}};
   P(140*TA|0,'126,104,72',20,70,.4);P(220*TA|0,'112,108,70',10,40,.3);P(160*TA|0,'206,186,140',8,26,.35);
   if(!draw){for(let k=0,m=Math.ceil(26000*TA)*5;k<m;k++)srand();}else{const p0=new Path2D(),p1=new Path2D(),p2=new Path2D();for(let k=0;k<26000*TA;k++){const x=srand()*MAPW,y=srand()*MAPH,v=srand(),w=srnd(1,2.6),h=srnd(1,2.6);(v<.4?p0:v<.8?p1:p2).rect(x,y,w,h);}t.fillStyle='rgba(110,100,84,.12)';t.fill(p0);t.fillStyle='rgba(206,196,172,.12)';t.fill(p1);t.fillStyle='rgba(120,110,92,.14)';t.fill(p2);}}
  const CK=draw&&lite?[[],[]]:null;
  if(!TERR_CRACKS){for(let k=0,m=Math.ceil(70*TA)*443;k<m;k++)srand();} // groundreal: hairline crack strokes drew stair-stepped dark lines when magnified; the cracked-earth ground texture replaces them (same random numbers drawn, so the map is unchanged)
  else for(let k=0;k<70*TA;k++){const cx=srand()*MAPW,cy=srand()*MAPH,R=srnd(70,170);const pts=[];for(let i=0;i<55;i++){const a=srand()*6.283,r=Math.sqrt(srand())*R;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r*.8]);}
    for(const [ax,ay] of pts){const nb=pts.map(q=>[q,(q[0]-ax)**2+(q[1]-ay)**2]).sort((u,v)=>u[1]-v[1]).slice(1,4);for(const [[bx,by]] of nb){const fade=1-Math.hypot(ax-cx,ay-cy)/R;if(fade<=0)continue;
      if(CK){const q=Math.max(1,Math.round(fade*8)),D=CK[0][q]||(CK[0][q]=new Path2D()),L=CK[1][q]||(CK[1][q]=new Path2D());D.moveTo(ax,ay);D.lineTo((ax+bx)/2+srnd(-3,3),(ay+by)/2+srnd(-3,3));D.lineTo(bx,by);L.moveTo(ax+1,ay+1);L.lineTo(bx+1,by+1);continue;}
      t.strokeStyle=`rgba(86,66,44,${.4*fade})`;t.lineWidth=1.3;t.beginPath();t.moveTo(ax,ay);t.lineTo((ax+bx)/2+srnd(-3,3),(ay+by)/2+srnd(-3,3));t.lineTo(bx,by);t.stroke();t.strokeStyle=`rgba(226,208,166,${.22*fade})`;t.lineWidth=1;t.beginPath();t.moveTo(ax+1,ay+1);t.lineTo(bx+1,by+1);t.stroke();}}}
  // phones: the ~25,000 hairline cracks are gathered into 8 shades and drawn in 16 strokes instead of one by one
  if(CK)for(let q=1;q<=8;q++){if(CK[0][q]){t.strokeStyle=`rgba(86,66,44,${.4*q/8})`;t.lineWidth=1.3;t.stroke(CK[0][q]);}if(CK[1][q]){t.strokeStyle=`rgba(226,208,166,${.22*q/8})`;t.lineWidth=1;t.stroke(CK[1][q]);}}
  // water and shore, painted from the edge field at half resolution then scaled up smoothly
  if(draw&&M.hasWater){const SP=2/TS,hSP=SP*.5,W2=Math.ceil(MAPW/SP),H2=Math.ceil(MAPH/SP),wc=document.createElement('canvas');wc.width=W2;wc.height=H2;const wx=wc.getContext('2d'),wi=wx.createImageData(W2,H2),wd=wi.data,invWH=6/(MAPW+MAPH),edgeFn=M.edge;
    const wp=(typeof GM_WATER_PAL!=='undefined'&&M.gmTopo&&GM_WATER_PAL[M.gmTopo.water])||null;
    const s0=wp?wp.s0:[214,192,140],s1=wp?wp.s1:[201,174,124],s2=wp?wp.s2:[156,133,96],s3=wp?wp.s3:[122,102,73];
    const w0=wp?wp.w0:[44,92,102],w1=wp?wp.w1:[28,66,80],w2=wp?wp.w2:[18,50,66],w3=wp?wp.w3:[12,40,56];
    const inv12=1/12,inv3=1/3,inv30=1/30,inv40=1/40,inv35=1/35;
    for(let j=0;j<H2;j++){const y=j*SP+hSP,y037=y*.037,row=j*W2;for(let i=0;i<W2;i++){const x=i*SP+hSP,e=edgeFn(x,y);if(e<-62)continue;let r=0,g=0,b=0,al=0,a,ia,na,u;
      const wav=.85+.15*Math.sin(x*.05+y037);
      if(e>-66){u=(e+66)*inv12;if(u>0){if(u>1)u=1;a=.45*u*u*(3-2*u)*wav;if(a>0){r=s0[0];g=s0[1];b=s0[2];al=a;}}}
      if(e>-36){u=(e+36)*inv12;if(u>0){if(u>1)u=1;a=u*u*(3-2*u)*wav;if(a>0){ia=1-a;na=a+al*ia;r=(s1[0]*a+r*al*ia)/na;g=(s1[1]*a+g*al*ia)/na;b=(s1[2]*a+b*al*ia)/na;al=na;}}}
      if(e>-22){u=(e+22)*inv12;if(u>0){if(u>1)u=1;a=u*u*(3-2*u)*wav;if(a>0){ia=1-a;na=a+al*ia;r=(s2[0]*a+r*al*ia)/na;g=(s2[1]*a+g*al*ia)/na;b=(s2[2]*a+b*al*ia)/na;al=na;}}}
      if(e>-13){u=(e+13)*inv12;if(u>0){if(u>1)u=1;a=u*u*(3-2*u)*wav;if(a>0){ia=1-a;na=a+al*ia;r=(s3[0]*a+r*al*ia)/na;g=(s3[1]*a+g*al*ia)/na;b=(s3[2]*a+b*al*ia)/na;al=na;}}}
      if(e>-1.5){u=(e+1.5)*inv3;if(u>0){if(u>1)u=1;a=u*u*(3-2*u);if(a>0){const su=Math.sin((x+y)*invWH);ia=1-a;na=a+al*ia;r=((w0[0]-4*su)*a+r*al*ia)/na;g=((w0[1]-6*su)*a+g*al*ia)/na;b=((w0[2]-3*su)*a+b*al*ia)/na;al=na;}}}
      if(e>25){u=(e-25)*inv30;if(u>0){if(u>1)u=1;a=.55*u*u*(3-2*u);if(a>0){ia=1-a;na=a+al*ia;r=(w1[0]*a+r*al*ia)/na;g=(w1[1]*a+g*al*ia)/na;b=(w1[2]*a+b*al*ia)/na;al=na;}}}
      if(e>75){u=(e-75)*inv40;if(u>0){if(u>1)u=1;a=.55*u*u*(3-2*u);if(a>0){ia=1-a;na=a+al*ia;r=(w2[0]*a+r*al*ia)/na;g=(w2[1]*a+g*al*ia)/na;b=(w2[2]*a+b*al*ia)/na;al=na;}}}
      if(e>125){u=(e-125)*inv35;if(u>0){if(u>1)u=1;a=.5*u*u*(3-2*u);if(a>0){ia=1-a;na=a+al*ia;r=(w3[0]*a+r*al*ia)/na;g=(w3[1]*a+g*al*ia)/na;b=(w3[2]*a+b*al*ia)/na;al=na;}}}
      const k=(row+i)<<2;wd[k]=r;wd[k+1]=g;wd[k+2]=b;wd[k+3]=al*255;}}
    wx.putImageData(wi,0,0);t.imageSmoothingEnabled=true;t.imageSmoothingQuality='high';t.drawImage(wc,0,0,W2*SP,H2*SP);}
  // mountains: rock faces, scree at the foot, olive/maquis scrub on green foothills, snow on peaks (biome-tuned)
  if(draw&&M.hasMtn){const SP=2/TS,hSP=SP*.5,W2=Math.ceil(MAPW/SP),H2=Math.ceil(MAPH/SP),mc=document.createElement('canvas');mc.width=W2;mc.height=H2;const mx2=mc.getContext('2d'),mi=mx2.createImageData(W2,H2),md=mi.data,snow=M.theme==='snow',bio=M.gmTopo&&M.gmTopo.bio,green=!snow&&(M.theme==='green'||M.theme==='temperate'||bio==='euro_green'||bio==='levant_karst'||bio==='east_asia'||bio==='marsh_wetland'),isAlp=bio==='alpine_granite',isBas=bio==='golan_basalt',isRed=bio==='red_canyon',cap=snow?20:isAlp?56:88,inv90=1/90,inv34=1/34,mfFn=M.mf;
    for(let j=0;j<H2;j++){const y=j*SP+hSP,y1=y*.031,y2=-y*.11,y3=y*.29,y4=y*.0225,row=j*W2;for(let i=0;i<W2;i++){const x=i*SP+hSP,m=mfFn(x,y);if(m<-90)continue;const n=Math.sin(x*.05+y1)*.5+Math.sin(x*.13+y2)*.3+Math.sin(x*.37+y3)*.2;const str=Math.sin(x*.054+y4+n*3);
      let r,g,b,a;if(isBas){if(m<0){const k=(m+90)*inv90;r=68+12*n;g=64+10*n;b=60+10*n;a=k*k*204;}else{const v=.72+.20*n+.12*str;r=72*v;g=68*v;b=64*v;a=246;}}
      else if(isRed){if(m<0){const k=(m+90)*inv90;r=142+16*n;g=88+12*n;b=64+10*n;a=k*k*200;}else{const v=.76+.18*n+.14*str;r=148*v;g=92*v;b=66*v;a=246;}}
      else if(isAlp&&!snow){if(m<0){const k=(m+90)*inv90;r=94+14*n;g=98+14*n;b=92+12*n;a=k*k*198;}else{const v=.76+.18*n+.12*str;r=108*v;g=112*v;b=118*v;a=246;}}
      else if(green){if(m<14){const k=(m+90)/(104);const sk=k*k*(3-2*k);if(str>.28&&m>-32){r=148+16*n;g=144+14*n;b=134+14*n;a=sk*222;}else{r=74+14*n;g=84+14*n;b=58+10*n;a=sk*218;}}else{const v=.76+.18*n+.12*str;if(str>.24){r=150+14*n;g=146+14*n;b=136+12*n;}else{r=104*v;g=102*v;b=92*v;}a=244;}}
      else if(m<0){const k=(m+90)*inv90;r=106+16*n;g=94+14*n;b=78+12*n;a=k*k*196;}else{const v=.74+.18*n+.12*str;r=108*v;g=94*v;b=78*v;a=244;if(snow){r=r*.55+58;g=g*.55+64;b=b*.55+76;}}
      if(m>cap){const k=(m-cap)*inv34;const kk=(k>1?1:k)*(.72+.28*(str>0?str:0)),ik=1-kk;r=r*ik+232*kk;g=g*ik+236*kk;b=b*ik+242*kk;}
      const q=(row+i)<<2;md[q]=r;md[q+1]=g;md[q+2]=b;md[q+3]=a;}}
    mx2.putImageData(mi,0,0);t.imageSmoothingEnabled=true;t.drawImage(mc,0,0,W2*SP,H2*SP);}
  // base pads
  // roads
  const RP=[];const road=(pts,w)=>{for(let i=0;i<pts.length-1;i++){const [ax,ay]=pts[i],[bx,by]=pts[i+1],n=Math.ceil(Math.hypot(bx-ax,by-ay)/40);for(let j=0;j<=n;j++)RP.push([ax+(bx-ax)*j/n,ay+(by-ay)*j/n]);}
    if(!draw){const pl=1+Math.max(0,pts.length-2)*24+12;for(let i=0;i<pl;i+=2){if(srand()<=.35){srand();srand();srand();srand();srand();}}return;}
    const path=()=>{t.beginPath();t.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;t.quadraticCurveTo(pts[i][0],pts[i][1],mx,my);}const l=pts[pts.length-1];t.lineTo(l[0],l[1]);};
    t.lineCap='round';t.lineJoin='round';path();t.strokeStyle='rgba(176,150,108,.22)';t.lineWidth=w+26;t.stroke();path();t.strokeStyle='rgba(70,60,40,.22)';t.lineWidth=w+8;t.stroke();path();t.strokeStyle='rgba(138,116,84,.62)';t.lineWidth=w;t.stroke();
    {const P=[];let cx=pts[0][0],cy=pts[0][1];P.push([cx,cy]);for(let i=1;i<pts.length-1;i++){const mx=(pts[i][0]+pts[i+1][0])/2,my=(pts[i][1]+pts[i+1][1])/2;for(let k=1;k<=24;k++){const u=k/24,a=(1-u)*(1-u),b=2*u*(1-u),c=u*u;P.push([a*cx+b*pts[i][0]+c*mx,a*cy+b*pts[i][1]+c*my]);}cx=mx;cy=my;}const l=pts[pts.length-1];for(let k=1;k<=12;k++)P.push([cx+(l[0]-cx)*k/12,cy+(l[1]-cy)*k/12]);TERR_RD.push([P,w]);
     const off=(o,jit)=>{t.beginPath();for(let i=0;i<P.length;i++){const p=P[Math.max(0,i-1)],q=P[Math.min(P.length-1,i+1)];let dx=q[0]-p[0],dy=q[1]-p[1];const L=Math.hypot(dx,dy)||1;const nx=-dy/L,ny=dx/L,j=Math.sin(i*.21+o)*jit;const x=P[i][0]+nx*(o+j),y=P[i][1]+ny*(o+j);i?t.lineTo(x,y):t.moveTo(x,y);}};
     for(const sg of [-1,1]){off(sg*w*.24,1.6);t.strokeStyle='rgba(84,72,56,.15)';t.lineWidth=w*.24;t.stroke();off(sg*w*.24,1.2);t.strokeStyle='rgba(70,60,46,.12)';t.lineWidth=w*.12;t.stroke();off(sg*w*.24+w*.1*sg,1);t.strokeStyle='rgba(196,172,128,.16)';t.lineWidth=w*.05;t.stroke();}
     off(0,2);t.strokeStyle='rgba(168,146,104,.28)';t.lineWidth=w*.2;t.stroke();
     for(let i=0;i<P.length;i+=2){if(srand()>.35)continue;const [x,y]=P[i];t.fillStyle='rgba(66,54,38,.22)';t.beginPath();t.ellipse(x+srnd(-w*.35,w*.35),y+srnd(-w*.35,w*.35),srnd(2,6),srnd(1.5,4),srnd(0,3),0,7);t.fill();}}};
  /* roads removed */
  /* gmPaintFarm moved to gmPaintPostGrade after putImageData so fields stay true-color */
  if(!draw){const N0=Math.max(1,Math.round(2*276*TS0))**2,m=BASES.length*(3185+N0);for(let k=0;k<m;k++)srand();}
  else{const GRn=M.theme==='green',DC1=GRn?'146,144,138':'178,142,100',DC2=GRn?'146,144,138':'176,142,102',DA=GRn?.35:1;
    const stSl=[-8,-4,0,4,8].map(v=>{const gC=GRn?`${150+v},${149+v},${144+v}`:`${156+v},${143+v},${120+v}`;return _mkSt(32,[[0,`rgba(${gC},.22)`],[1,`rgba(${gC},0)`]]);});
    const stDk=_mkSt(64,[[0,'rgba(34,30,26,.35)'],[1,'rgba(40,36,30,0)']]);
    const stGr=_mkSt(64,[[0,GRn?'rgba(90,89,85,.22)':'rgba(96,88,72,.22)'],[1,'rgba(40,36,30,0)']]);
    const stSd=_mkSt(64,[[0,`rgba(${DC1},1)`],[.6,`rgba(${DC2},.45)`],[1,`rgba(${DC2},0)`]]);
    for(const [bx,by] of BASES){const R=276;
    // worn dirt apron blending pad into terrain
    const ap=t.createRadialGradient(bx,by,R*.9,bx,by,R*1.45);ap.addColorStop(0,'rgba(122,108,80,.75)');ap.addColorStop(1,'rgba(122,108,80,0)');t.fillStyle=ap;t.fillRect(bx-R*1.5,by-R*1.5,R*3,R*3);
    {t.fillStyle=GRn?'#9b9a92':'#a3967f';const cr=70,N=96,PP=[];for(let q=0;q<=N;q++){const a=q/N*6.2832,ca=Math.cos(a),sa=Math.sin(a);const sq=Math.pow(Math.pow(Math.abs(ca),5)+Math.pow(Math.abs(sa),5),-1/5);const rr=(R-cr*.25)*sq*(1+.025*Math.sin(a*7+bx)+.015*Math.sin(a*13+by));PP.push([bx+ca*rr,by+sa*rr]);}
     const pad=(g)=>{g.beginPath();PP.forEach(([x,y],q)=>q?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};pad(t);t.fill();
     // soft blurred rim: drawn on a small canvas around this base, not the whole terrain (a blur filter on the full
     // 3000px canvas cost ~3 s per base on a CPU renderer, most of an 8-player map's load time)
     {const fc=t.fillStyle,H=R*1.3+130,X0=Math.floor((bx-H)*TS),Y0=Math.floor((by-H)*TS),SZ=Math.ceil(2*H*TS)+2,oc=document.createElement('canvas');oc.width=oc.height=SZ;const o=oc.getContext('2d');
      o.setTransform(TS,0,0,TS,-X0,-Y0);try{o.filter='blur('+Math.max(4,Math.round(14*TS))+'px)';}catch(e){}pad(o);o.strokeStyle=fc;o.globalAlpha=.55;o.lineWidth=34;o.stroke();o.globalAlpha=.3;o.lineWidth=64;o.stroke();
      t.save();t.setTransform(1,0,0,1,0,0);t.drawImage(oc,X0,Y0);t.restore();}
     pad(t);
     t.save();t.clip();
    // slab tone variation (pre-baked radial stamps, exact RNG order)
    for(let k=0;k<70;k++){const x=bx+srnd(-R,R),y=by+srnd(-R,R),r=srnd(20,70),v=srnd(-8,8),si=Math.max(0,Math.min(4,Math.round((v+8)*.25)));t.drawImage(stSl[si],x-r,y-r,2*r,2*r);}
    // fine aggregate speckle
    // (one random number per pixel at the 3072 reference size, whatever size is actually painted)
    {const N0=Math.max(1,Math.round(2*R*TS0))**2;for(let k=0;k<N0;k++)srand();}
    // grime, oil stains and weathering (pre-baked stamps, exact RNG order)
    for(let k=0;k<60;k++){const x=bx+srnd(-R,R),y=by+srnd(-R,R),r=srnd(6,34),dk=srand()<.4,sy=srnd(.5,1),rot=srnd(0,3);t.save();t.translate(x,y);t.rotate(rot);t.scale(1,sy);t.drawImage(dk?stDk:stGr,-r,-r,2*r,2*r);t.restore();}
    // expansion joints (thin, sealed)
    // cracks
    t.strokeStyle='rgba(50,46,40,.45)';t.lineWidth=.8;for(let k=0;k<40;k++){let x=bx+srnd(-R,R),y=by+srnd(-R,R),a=srnd(0,6.3);t.beginPath();t.moveTo(x,y);for(let q=0;q<6;q++){a+=srnd(-.7,.7);x+=Math.cos(a)*srnd(3,9);y+=Math.sin(a)*srnd(3,9);t.lineTo(x,y);}t.stroke();}
    // windblown sand drifting over the slab, heavier at the edges (pre-baked stamp, exact RNG order)
    {const wa=.6;for(let k=0;k<220;k++){const side=srand()*4|0,u=srnd(-R,R),inn=Math.pow(srand(),2.2)*R*.9;let x,y;if(side===0){x=bx+u;y=by-R+inn;}else if(side===1){x=bx+u;y=by+R-inn;}else if(side===2){x=bx-R+inn;y=by+u;}else{x=bx+R-inn;y=by+u;}const r=srnd(10,48)*(1.2-inn/R*.6),al=.85*(1-inn/R*.6)*srnd(.45,1),rot=wa+srnd(-.2,.2);t.save();t.globalAlpha=al*DA;t.translate(x,y);t.rotate(rot);t.scale(1.8,.55);t.drawImage(stSd,-r,-r,2*r,2*r);t.restore();}
     for(let k=0;k<70;k++){const x=bx+srnd(-R,R),y=by+srnd(-R,R),r=srnd(10,30);t.fillStyle=GRn?`rgba(146,144,138,${srnd(.05,.1)})`:`rgba(170,138,98,${srnd(.08,.18)})`;t.beginPath();t.ellipse(x,y,r*2.4,r*.35,wa+srnd(-.15,.15),0,7);t.fill();}}
    // tyre tracks
    for(let k=0;k<7;k++){const x0=bx+srnd(-R*.8,R*.8),y0=by+srnd(-R*.8,R*.8),a=srnd(0,6.3),L=srnd(80,200),c=srnd(-.004,.004);t.strokeStyle='rgba(40,36,30,.13)';t.lineWidth=4;for(const off of [-7,7]){t.beginPath();for(let q=0;q<=20;q++){const u=q/20*L,aa=a+c*u;const x=x0+Math.cos(a)*u-Math.sin(aa)*off,y=y0+Math.sin(a)*u+Math.cos(aa)*off;q?t.lineTo(x,y):t.moveTo(x,y);}t.stroke();}}
    // painted markings, faded

    t.restore();}}}
  if(draw)for(const f of M.fields){const g=t.createRadialGradient(f.x,f.y,0,f.x,f.y,f.r*1.8);g.addColorStop(0,'rgba(120,96,60,.6)');g.addColorStop(1,'rgba(120,96,60,0)');t.fillStyle=g;t.beginPath();t.arc(f.x,f.y,f.r*1.8,0,7);t.fill();}
  if(typeof gmFillRoadPts==='function')gmFillRoadPts(M,RP);
  if(draw&&typeof gmPaintUrbanAndRoads==='function')gmPaintUrbanAndRoads(t,M,TERR_RD);
  if(sim){const C=16,w=Math.ceil(MAPW/C),h=Math.ceil(MAPH/C),d=new Uint8Array(w*h),f=new Float32Array(w*h);G.roadMask={C,w,h,d,f};G.roadDraw=[];if(typeof gmStampRoadMask==='function')gmStampRoadMask(M);buildHGrid();}
  const roadD=(x,y)=>{let m=1e12;for(const [a,b] of RP){const d=(a-x)**2+(b-y)**2;if(d<m)m=d;}return Math.sqrt(m);};
  const clear=(x,y,pad=0)=>!M.cityNear(x,y,30+pad)&&Math.abs(M.depth(x,y))>M.hw(x)+60+pad&&M.mtn(x,y)<-30-pad&&BASES.every(([bx,by])=>Math.hypot(x-bx,y-by)>340)&&M.fields.every(f=>Math.hypot(f.x-x,f.y-y)>f.r+60)&&M.oil.every(o=>Math.hypot(o.x-x,o.y-y)>70)&&(M.tech||[]).every(o=>Math.hypot(o.x-x,o.y-y)>100);   // no trees, rocks or scrub on a capturable building's pad
  const AR=Math.min(3,Math.max(1,MAPW*MAPH/(3200*2200)));
  const stCr=draw?_mkSt(64,[[.2,'rgba(40,34,22,.35)'],[.8,'rgba(40,34,22,.1)'],[.9,'rgba(170,150,110,.25)'],[1,'rgba(170,150,110,0)']]):null;
  for(let i=0;i<26*TA;i++){const x=srnd(0,MAPW),y=srnd(0,MAPH);if(!clear(x,y))continue;const r=srnd(14,34);if(draw)t.drawImage(stCr,x-r,y-r,r*2,r*2);}
  const stSc=draw?_mkSt(64,[[0,'rgba(104,92,60,.32)'],[.7,'rgba(118,104,70,.16)'],[1,'rgba(118,104,70,0)']]):null;
  for(let i=0;i<480*TA;i++){const x=srnd(0,MAPW),y=srnd(0,MAPH);if(!clear(x,y))continue;const n=2+srand()*4|0,sz=srnd(4,9);
    if(!draw){for(let j=0;j<n*3;j++)srand();continue;}
    for(let j=0;j<n;j++){const ox=x+srnd(-sz*1.4,sz*1.4),oy=y+srnd(-sz,sz),r=sz*srnd(.6,1.1)*1.3;t.drawImage(stSc,ox-r,oy-r,r*2,r*2);}}
  // forests
  const trees=[];
  for(let i=0;i<70*AR;i++){const cx=srnd(80,MAPW-80),cy=srnd(80,MAPH-80);if(!clear(cx,cy,40)||roadD(cx,cy)<150)continue;const n=10+srand()*26|0;for(let j=0;j<n;j++){const x=cx+srnd(-150,150),y=cy+srnd(-100,100);if(clear(x,y)&&roadD(x,y)>70)trees.push([x,y]);}}
  // woods from the complexity pass: each one is the mirror image of its partner across the line between two bases
  for(const w of (M.woods||[])){const R2=mulberry(w.seed*977+(M.seed|0)),X=w.x*WK,Y=w.y*WK,r=w.r*WK;for(let q=0;q<34;q++){let ox=(R2()*2-1)*r,oy=(R2()*2-1)*r;if(ox*ox+oy*oy>r*r)continue;if(w.m){const p=ox*w.ax+oy*w.ay;ox-=2*p*w.ax;oy-=2*p*w.ay;}const x=X+ox,y=Y+oy;if(clear(x,y)&&roadD(x,y)>45)trees.push([x,y]);}}
  {const tp=trees.map(([x,y])=>[x,y,srnd(.75,1.35),srnd(0,6.28)]);if(sim)G.treePos=tp;}
  if(draw){for(let i=0;i<90*TA;i++){const x=srnd(0,MAPW),y=srnd(0,MAPH);if(!clear(x,y)||roadD(x,y)<40)continue;const m=1+srand()*3|0;
    for(let j=0;j<m;j++){const cx=x+srnd(-18,18),cy=y+srnd(-12,12),r=srnd(7,20),pts=[],k=7+srand()*4|0;for(let q=0;q<k;q++){const a=q/k*6.28,rr=r*srnd(.7,1.1);pts.push([cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.75]);}
      const poly=(dx,dy)=>{t.beginPath();pts.forEach((p,q)=>q?t.lineTo(p[0]+dx,p[1]+dy):t.moveTo(p[0]+dx,p[1]+dy));t.closePath();};poly(r*.35,r*.3);t.fillStyle='rgba(25,22,14,.4)';t.fill();poly(0,0);const g=t.createLinearGradient(cx-r,cy-r,cx+r,cy+r);g.addColorStop(0,'#a59c86');g.addColorStop(.55,'#7a725f');g.addColorStop(1,'#4d473a');t.fillStyle=g;t.fill();t.strokeStyle='rgba(40,36,28,.5)';t.lineWidth=1;t.stroke();}}
  for(const c of M.cities){if(c.tier)continue;const g=t.createRadialGradient(c.x,c.y,0,c.x,c.y,c.r*1.15);g.addColorStop(0,'rgba(120,112,98,.55)');g.addColorStop(.85,'rgba(126,116,98,.35)');g.addColorStop(1,'rgba(126,116,98,0)');t.fillStyle=g;t.beginPath();t.arc(c.x,c.y,c.r*1.15,0,7);t.fill();}
  for(const b of M.cityBlds){t.fillStyle=b.style==='russia'?'#77736c':b.style==='america'?'#8a8278':'#98958e';t.fillRect(b.x-b.w/2,b.y-b.d/2,b.w,b.d);}
  if(M.mud){ // Autumn mud: dark wet puddles with a grey-blue sheen (look only)
    const stMd=_mkSt(64,[[0,'rgba(92,100,106,.8)'],[.6,'rgba(40,34,26,.62)'],[1,'rgba(40,34,26,0)']]);
    const np=Math.round(MAPW*MAPH/38000);for(let k=0;k<np;k++){const x=srand()*MAPW,y=srand()*MAPH;if(M.edge(x,y)>-50)continue;const r=26+srand()*70,sq=.35+srand()*.4,rot=srand()*3.14;
      t.save();t.translate(x,y);t.rotate(rot);t.scale(1,sq);t.drawImage(stMd,-r,-r,r*2,r*2);t.restore();}}
  {const CW=c.width,CH=c.height,id=t.getImageData(0,0,CW,CH),d=id.data,total=CW*CH;const bio=M.gmTopo&&M.gmTopo.bio,SN=M.theme==='snow',GR=!SN&&(M.theme==='green'||M.theme==='temperate'||bio==='euro_green'||bio==='levant_karst'||bio==='marsh_wetland'||bio==='east_asia'),MUD=!!M.mud;
    const isMed=!!(bio==='levant_karst'||(M.gmMeta&&(M.gmMeta.style==='lebanon'||M.gmMeta.style==='turkey'||M.gmMeta.style==='mideast'||M.gmMeta.style==='southasia')));
    const gMR=bio==='marsh_wetland'?385:bio==='euro_green'?420:isMed?475:435,gMG=bio==='marsh_wetland'?488:bio==='euro_green'?516:isMed?498:505,gMB=bio==='marsh_wetland'?328:bio==='euro_green'?336:isMed?365:348,gWR=isMed?18:16,gAR=bio==='marsh_wetland'?14:isMed?26:22,gAG=bio==='marsh_wetland'?28:isMed?34:38,gAB=bio==='marsh_wetland'?16:isMed?20:18;
    const aR=bio==='red_canyon'?1106:bio==='golan_basalt'?860:bio==='erg_sand'?1065:bio==='alpine_granite'?960:1024;
    const aG=bio==='red_canyon'?920:bio==='golan_basalt'?850:bio==='erg_sand'?1032:bio==='alpine_granite'?972:1024;
    const aB=bio==='red_canyon'?840:bio==='golan_basalt'?840:bio==='erg_sand'?968:bio==='alpine_granite'?1014:1024;
    const isLE=new Uint8Array(new Uint32Array([1]).buffer)[0]===1;
    let ns=((M.seed|0)^0x5a17)|0;
    const satI=Math.round(TERR_SAT*1024),sat1I=1024-satI;
    if(isLE){const u32=new Uint32Array(d.buffer);
      if(GR&&!MUD){const WS=new Int16Array(CW),WC=new Int16Array(CH),sx=.0021/TS,sy=.0017/TS;
        for(let x=0;x<CW;x++)WS[x]=Math.round(Math.sin(x*sx)*256);for(let y=0;y<CH;y++)WC[y]=Math.round(Math.cos(y*sy)*256);
        for(let py=0,p=0;py<CH;py++){const cy=WC[py];for(let px=0;px<CW;px++,p++){ns=(Math.imul(ns,1664525)+1013904223)|0;const ni=(ns>>>24)-128;
          const pix=u32[p],r=pix&255,g=(pix>>>8)&255,b=(pix>>>16)&255;let or,og,ob;
          if(b>r+10){const n0=(ni+8)>>4,n8=(ni*51+512)>>10;or=r+n0;og=g+n0;ob=b+n8;}
          else{const d1=(r>=g?r-g:g-r)*100,d2=(g>=b?g-b:b-g)*72,gy100=d1>d2?d1:d2;
            if(gy100>500){const gk=gy100>=1800?1024:(((gy100-500)*807)>>10),ik=1024-gk,l=(r*307+g*604+b*113)>>10,w1024=((WS[px]*cy)>>7)+512,n0=(ni+8)>>4,n6=(ni*38+512)>>10;
              or=(r*ik+(((l*gMR+gWR*w1024)>>10)+gAR+n0)*gk+512)>>10;og=(g*ik+(((l*gMG+10*w1024)>>10)+gAG+n0)*gk+512)>>10;ob=(b*ik+(((l*gMB)>>10)+gAB+n6)*gk+512)>>10;}
            else{const l=(r*307+g*604+b*113)>>10,ls=l*sat1I+512,q=(ni*22+512)>>10,q8=(ni*18+512)>>10;or=((ls+r*satI)>>10)+q;og=((ls+g*satI)>>10)+q;ob=((ls+b*satI)>>10)+q8;}}
          if((or|og|ob)&~255){if(or<0)or=0;else if(or>255)or=255;if(og<0)og=0;else if(og>255)og=255;if(ob<0)ob=0;else if(ob>255)ob=255;}
          u32[p]=(pix&0xff000000)|(ob<<16)|(og<<8)|or;}}}
      else if(SN){for(let p=0;p<total;p++){ns=(Math.imul(ns,1664525)+1013904223)|0;const ni=(ns>>>24)-128;
        const pix=u32[p],r=pix&255,g=(pix>>>8)&255,b=(pix>>>16)&255;let or,og,ob;
        if(b>r+10){const n0=(ni+8)>>4,n8=(ni*51+512)>>10;or=r+n0;og=g+n0;ob=b+n8;}
        else{const l=(r*307+g*604+b*113)>>10,n6=(ni*38+512)>>10;or=((l*430+512)>>10)+128+n6;og=((l*451+512)>>10)+134+n6;ob=((l*461+512)>>10)+146+n6;}
        if((or|og|ob)&~255){if(or<0)or=0;else if(or>255)or=255;if(og<0)og=0;else if(og>255)og=255;if(ob<0)ob=0;else if(ob>255)ob=255;}
        u32[p]=(pix&0xff000000)|(ob<<16)|(og<<8)|or;}}
      else if(MUD){for(let p=0;p<total;p++){ns=(Math.imul(ns,1664525)+1013904223)|0;const ni=(ns>>>24)-128;
        const pix=u32[p],r=pix&255,g=(pix>>>8)&255,b=(pix>>>16)&255;let or,og,ob;
        if(b>r+10){const n0=(ni+8)>>4,n8=(ni*51+512)>>10;or=r+n0;og=g+n0;ob=b+n8;}
        else{const l=(r*307+g*604+b*113)>>10,n0=(ni+8)>>4,n8=(ni*51+512)>>10;or=((r*123+l*360+30638)>>10)+n0;og=((g*123+l*288+22528)>>10)+n0;ob=((b*123+l*180+13517)>>10)+n8;}
        if((or|og|ob)&~255){if(or<0)or=0;else if(or>255)or=255;if(og<0)og=0;else if(og>255)og=255;if(ob<0)ob=0;else if(ob>255)ob=255;}
        u32[p]=(pix&0xff000000)|(ob<<16)|(og<<8)|or;}}
      else{for(let p=0;p<total;p++){ns=(Math.imul(ns,1664525)+1013904223)|0;const ni=(ns>>>24)-128;
        const pix=u32[p],r=pix&255,g=(pix>>>8)&255,b=(pix>>>16)&255;let or,og,ob;
        if(b>r+10){const n0=(ni+8)>>4,n8=(ni*51+512)>>10;or=r+n0;og=g+n0;ob=b+n8;}
        else{const l=(r*307+g*604+b*113)>>10,ls=l*sat1I+512,q=(ni*22+512)>>10,q8=(ni*18+512)>>10;or=((((ls+r*satI)>>10)*aR)>>10)+q;og=((((ls+g*satI)>>10)*aG)>>10)+q;ob=((((ls+b*satI)>>10)*aB)>>10)+q8;}
        if((or|og|ob)&~255){if(or<0)or=0;else if(or>255)or=255;if(og<0)og=0;else if(og>255)og=255;if(ob<0)ob=0;else if(ob>255)ob=255;}
        u32[p]=(pix&0xff000000)|(ob<<16)|(og<<8)|or;}}}
    else{const WS=new Float32Array(CW),WC=new Float32Array(CH);for(let x=0;x<CW;x++)WS[x]=Math.sin(x/TS*.0021);for(let y=0;y<CH;y++)WC[y]=Math.cos(y/TS*.0017);
      for(let py=0,i=0;py<CH;py++){const cy=WC[py];for(let px=0;px<CW;px++,i+=4){ns=(Math.imul(ns,1664525)+1013904223)>>>0;const n=(ns/4294967296-.5)*16,r=d[i],g=d[i+1],b=d[i+2];
        if(b>r+10){d[i]=r+n;d[i+1]=g+n;d[i+2]=b+n*.8;continue;}
        const l=r*.3+g*.59+b*.11;
        if(GR&&!MUD){const gy=Math.max(Math.abs(r-g),Math.abs(g-b)*.72),gk=Math.max(0,Math.min(1,(gy-5)/13));if(gk>0){const w=WS[px]*cy*.5+.5;d[i]=r*(1-gk)+(l*(gMR/1024)+gAR+gWR*w+n)*gk;d[i+1]=g*(1-gk)+(l*(gMG/1024)+gAG+10*w+n)*gk;d[i+2]=b*(1-gk)+(l*(gMB/1024)+gAB+n*.6)*gk;continue;}}
        if(SN){d[i]=l*.42+128+n*.6;d[i+1]=l*.44+134+n*.6;d[i+2]=l*.45+146+n*.6;continue;}
        if(MUD){d[i]=r*.12+(l*.4+34)*.88+n;d[i+1]=g*.12+(l*.32+25)*.88+n;d[i+2]=b*.12+(l*.2+15)*.88+n*.8;continue;}
        const q=n*.35;d[i]=(l+(r-l)*TERR_SAT)*(aR/1024)+q;d[i+1]=(l+(g-l)*TERR_SAT)*(aG/1024)+q;d[i+2]=(l+(b-l)*TERR_SAT)*(aB/1024)+q*.8;}}}
    t.putImageData(id,0,0);
  if(!G.hgrid)buildHGrid();
  if(typeof gmPaintPostGrade==='function')gmPaintPostGrade(t,M);
  if(typeof gmPaintMarkings==='function')gmPaintMarkings(t,M);
  const e=t.createRadialGradient(MAPW/2,MAPH/2,MAPH*.55,MAPW/2,MAPH/2,MAPW*.72);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(0,0,0,.35)');t.fillStyle=e;t.fillRect(0,0,MAPW,MAPH);
  G.terrain=c;G.tctx=t;G.roadDraw=TERR_RD;  // the painted road curves (rendering only: 04-gfx draws the road mask from them, smooth at any angle)
  const th=document.createElement('canvas');th.width=mm.width;th.height=mm.height;th.getContext('2d',{willReadFrequently:true}).drawImage(c,0,0,th.width,th.height);G.thumb=th;}}
  if(sim&&!draw&&typeof document!=='undefined'){const th=document.createElement('canvas');th.width=mm.width;th.height=mm.height;const q=th.getContext('2d',{willReadFrequently:true});q.fillStyle='#a8825a';q.fillRect(0,0,th.width,th.height);G.thumb=th;}
  srand=Math.random;
}

/* ================= CUSTOM MAPS (made in the map editor, shared as a code string) =================
   A custom map is plain data in design units (3200 x 2200). Everyone who plays it builds the same MAPS entry from the same
   canonical text, and its key (cm_<hash>) is a hash of that text, so host, clients and the Cloudflare server can check they
   run the very same map. Existing maps are not touched. Fields (all arrays of integers):
   nm name, n players, z size 0-3, th theme, sl start slots [x,y], rv rivers [halfwidth,x,y,x,y..], rg mountain ridges [halfwidth,x,y..],
   rd roads [x,y,..], lk lakes [x,y,r], pk rocks [x,y,r], wd woods [x,y,r], ct towns [x,y,r,style], oil [x,y], fl supply [x,y],
   br bridges [x,y,degrees across the river]. */
const CM_SCALE=[2.8,3.6,4.3,4.8],CM_SIZES=['Small','Medium','Large','Huge'],CM_THEMES=['desert','snow','green'],CM_STYLES=['mideast','russia','europe','america','yemen','gulfcity','korea','asia','latin','southasia'];
const CM={};
function cmHash(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677);}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return ((h1>>>0).toString(36)+(h2>>>0).toString(36)).slice(0,14);}
function cmCanon(o){
  if(!o||typeof o!=='object')return null;const I=(v,a,b)=>Math.max(a,Math.min(b,Math.round(+v||0))),X=v=>I(v,0,3200),Y=v=>I(v,0,2200);
  const arr=(a,max)=>Array.isArray(a)?a.slice(0,max):[];
  const pt=(a,mx)=>arr(a,mx).filter(q=>Array.isArray(q)&&q.length>=2).map(q=>[X(q[0]),Y(q[1])]);
  const line=(a,mx,np)=>{const out=[];for(const r of arr(a,mx)){if(!Array.isArray(r))continue;const w=I(r[0],10,400),p=[];for(let i=1;i+1<r.length&&p.length<np*2;i+=2)p.push(X(r[i]),Y(r[i+1]));if(p.length>=4)out.push([w,...p]);}return out;};
  const road=a=>{const out=[];for(const r of arr(a,40)){if(!Array.isArray(r))continue;const p=[];for(let i=0;i+1<r.length&&p.length<160;i+=2)p.push(X(r[i]),Y(r[i+1]));if(p.length>=4)out.push(p);}return out;};
  const sl=arr(o.sl,8).filter(q=>Array.isArray(q)&&q.length>=2).map(q=>[I(q[0],150,3050),I(q[1],150,2050)]);if(sl.length<2)return null;
  const th=CM_THEMES.includes(o.th)?o.th:'desert';let nm=String(o.nm||'Custom map').replace(/[^A-Za-z0-9 _.'!+-]/g,'').trim().slice(0,28)||'Custom map';
  return{v:1,nm,n:sl.length,z:I(o.z,0,3),th,sl,rv:line(o.rv,40,90),rg:line(o.rg,60,90),rd:road(o.rd),
    lk:arr(o.lk,120).filter(Array.isArray).map(q=>[X(q[0]),Y(q[1]),I(q[2],20,600)]),pk:arr(o.pk,200).filter(Array.isArray).map(q=>[X(q[0]),Y(q[1]),I(q[2],12,200)]),
    wd:arr(o.wd,200).filter(Array.isArray).map(q=>[X(q[0]),Y(q[1]),I(q[2],40,300)]),ct:arr(o.ct,40).filter(Array.isArray).map(q=>[X(q[0]),Y(q[1]),I(q[2],40,260),I(q[3],0,CM_STYLES.length-1)]),
    oil:pt(o.oil,40),hm:pt(o.hm,24),fl:pt(o.fl,40),br:arr(o.br,40).filter(Array.isArray).map(q=>[X(q[0]),Y(q[1]),I(q[2],-180,180)])};}
function cmB64(js){return btoa(js).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}
function cmUnb64(t){t=t.replace(/-/g,'+').replace(/_/g,'/');while(t.length%4)t+='=';return atob(t);}
// text -> map data (accepts the bare code, a share link containing #map=CODE, or the JSON itself); null when it is not a map
function cmParse(src){try{if(src&&typeof src==='object')return src;src=String(src||'').trim();if(src.length>40000)return null;const m=src.match(/WW3MAP1:([A-Za-z0-9_-]+)/);
  if(m)return JSON.parse(cmUnb64(m[1]));if(src[0]==='{')return JSON.parse(src);}catch(e){}return null;}
function cmBuild(c,key){const cities=c.ct.map(([x,y,r,s])=>[x,y,r,CM_STYLES[s]]);
  return{name:c.nm,min:2,max:c.sl.length,sym:'none',custom:1,cmKey:key,theme:c.th,tag:'custom map · '+CM_SIZES[c.z].toLowerCase(),desc:'A map made in the map editor.',
    slots:c.sl.map(q=>q.slice()),plain:true,manual:!!(c.fl.length||c.oil.length),cscale:CM_SCALE[c.z],cities,oilAt:c.oil,hamAt:c.hm||[],fieldAt:c.fl,
    water(M){for(const r of c.rv){const w=r[0],p=[];for(let i=1;i+1<r.length;i+=2)p.push([r[i],r[i+1]]);M.rivers.push({pts:cmDens(p,40),hw:()=>w});}
      for(const r of c.rg){const w=r[0],p=[];for(let i=1;i+1<r.length;i+=2)p.push([r[i],r[i+1]]);M.ridges.push({pts:cmDens(p,40),hw:()=>w});}
      for(const [x,y,r] of c.lk)M.lakes.push({x,y,r,rx:1,wob:()=>0});for(const [x,y,r] of c.pk)M.peaks.push({x,y,r,rx:1,rot:0});
      for(const [x,y,d] of c.br){const a=d*Math.PI/180;M.bridgeAng.push([x,y,Math.cos(a),Math.sin(a)]);}
      M.woods=c.wd.map(([x,y,r],i)=>({x,y,r,seed:i+1,ax:1,ay:0,m:0}));M.roads=c.rd.map(r=>{const p=[];for(let i=0;i+1<r.length;i+=2)p.push([r[i],r[i+1]]);return p;});}};}
function cmDens(P,step){const out=[P[0]];for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step));for(let j=1;j<=n;j++)out.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}return out;}
// Register a custom map (data or code); returns its key, or null if it is not a valid map. Safe to call again for the same map.
function registerCustomMap(src){const c=cmCanon(cmParse(src));if(!c)return null;const js=JSON.stringify(c),key='cm_'+cmHash(js);if(!MAPS[key])MAPS[key]=cmBuild(c,key);CM[key]={c,code:'WW3MAP1:'+cmB64(js)};return key;}
// the share code of a registered custom map ('' for built-in maps)
function customMapCode(key){return CM[key]?CM[key].code:'';}
// Check a code that arrived with a battle against the map key it was announced under (host and clients must agree).
function acceptCustomMap(key,code){if(typeof key!=='string'||!/^cm_/.test(key))return MAPS[key]?key:null;if(typeof code!=='string'){return MAPS[key]?key:null;}const k=registerCustomMap(code);return k===key?k:null;}
// maps saved on this device (map editor) are known from the start, so a chosen custom battlefield survives a reload
try{if(typeof localStorage!=='undefined'){const L=JSON.parse(localStorage.getItem('ww3_maps')||'[]');if(Array.isArray(L))for(const e of L)if(e&&typeof e.code==='string')registerCustomMap(e.code);}}catch(e){}

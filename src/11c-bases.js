/* ================= BASE LOOKS: three families (orch/L4-bases, Abdullah 2026-11-14 "Do all the dev work now") =================
   Owner row in orch/SYSTEMS.md: "Base looks". One switch, baseStyle(fac) = 'me' | 'soviet' | 'west':
     me     Middle-Eastern mud brick + compounds (IR RS DW RV OB SA AE EG and the Arab/mountain minors): the existing meKit / meRoofKit look in 04-gfx + 11-models
     soviet precast-concrete panel fence with barbed wire, green steel gate with red star, checkpoint booth, watch tower, floodlights (RU CN KP IN PK UA and eastern minors)
     west   light prefab: chain-link fence, boom-barrier gate, glass-and-white guard cabin, stacked cabins, jersey barriers, LED light poles, parking bays (US GB FR DE IL JP KR TR and the rest)
   Render only (no effect on the simulation). Each yard is ONE merged mesh per building (Bld), same footprint and same "one yard wall" count as before. */
{const OBX=['OB','BI'];for(const f of OBX)MEFAC.add(f);}
const BASE_ME_X=new Set(['AF','KD','SD','LY','DZ']);
function baseStyle(fac){if(MEFAC.has(fac)||BASE_ME_X.has(fac))return 'me';return EASTVEH.includes(fac)?'soviet':'west';}
// roof/wall colours per family; nation tint on the borrowed building models (replaces the old single concrete tint)
const BASE_PAL={me:{rf:'#9a9585',pl:'#b8a98a'},soviet:{rf:'#8f918a',pl:'#a3a49c'},west:{rf:'#b9bcbc',pl:'#d3d5d4'}};
const BASE_FPAL={
  US:{rf:'#9ca3aa',pl:'#c0c4c8'},IL:{rf:'#cfc6b0',pl:'#dfd6c0'},TR:{rf:'#4a4e52',pl:'#cfc3ac'},
  GB:{rf:'#7c807c',pl:'#b4afa2'},FR:{rf:'#9a9b95',pl:'#cbc5b6'},DE:{rf:'#787e80',pl:'#b8bcbd'},
  JP:{rf:'#8d9498',pl:'#cfd2d2'},KR:{rf:'#7b8286',pl:'#c0c4c8'},
  UA:{rf:'#7c8178',pl:'#969b90'},RU:{rf:'#7a7e74',pl:'#989c92'},CN:{rf:'#2f523a',pl:'#b2b6b0'},
  KP:{rf:'#4e524d',pl:'#6c706a'},IN:{rf:'#8c9296',pl:'#cfa672'},PK:{rf:'#7b7454',pl:'#968e68'},
  SA:{rf:'#e6dcc6',pl:'#f0e8d6'},AE:{rf:'#dcd8ce',pl:'#ece8e0'},EG:{rf:'#c9b793',pl:'#dfd0b2'},
  IR:{rf:'#c8b08a',pl:'#d9c5a2'},RV:{rf:'#7a776d',pl:'#9c988c'},
  RS:{rf:'#b5ac98',pl:'#cbc3ae'},OB:{rf:'#969184',pl:'#b2aca0'},DW:{rf:'#a3704c',pl:'#bd865c'}
};
const BASE_TINT={RU:'#8f9688',CN:'#aeb2ad',KP:'#7c8178',IN:'#cfa97a',PK:'#9e9772',UA:'#9ba096',CU:'#a8a690',VN:'#9fa38e',
  US:'#c0c4c8',GB:'#b9b3a5',FR:'#cfc9b8',DE:'#bdc0bf',IL:'#dcd3be',JP:'#d0d2d2',KR:'#c6c8ca',TR:'#c7bba4',
  SA:'#e4d4b0',AE:'#e8e2d4',EG:'#d8c8a6',IR:'#cbb48c',RS:'#ccc5b0',DW:'#b87c54',RV:'#868378',OB:'#aba492'};
function baseTint(fac,rt){return BASE_TINT[fac]||rt;}
function basePal(e){const T=G.teams&&G.teams[e.team],fac=T?T.fac:'',s=T?baseStyle(fac):'west',p=BASE_FPAL[fac]||BASE_PAL[s];return {style:s,fac,rf:p.rf,pl:p.pl,col:T?T.color:'#888888'};}
// yard fence around HQ/barracks/factory/depot etc. (called from roofKit in 11-models). Returns true when it drew the yard.
function baseYard(e,o,P,RR,gate,BP){
  const B=Bld(),k=e.kind,fac=BP.fac||'';
  const line=(x0,z0,x1,z1,fn)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0);fn(L,(x0+x1)/2,(z0+z1)/2,-a,x0,z0,x1,z1);};
  const sides=[[-RR,-RR,RR,-RR],[-RR,-RR,-RR,RR],[RR,-RR,RR,RR],[-RR,RR,-gate,RR],[gate,RR,RR,RR]];
  if(BP.style==='me'){
    const isGulf=fac==='SA'||fac==='AE'||fac==='EG',isHigh=fac==='DW',isRS=fac==='RS',isOB=fac==='OB',isRV=fac==='RV',isPer=fac==='IR';
    if(!isGulf&&!isHigh&&!isRS&&!isOB&&!isRV&&!isPer)return false;
    const wl=BP.pl,cap=isPer?'#1b8c94':isGulf?(fac==='SA'?'#157347':fac==='AE'?'#3b78a8':'#b88e2e'):isHigh?'#f0e8d6':isOB?'#146b34':isRV?'#585750':'#525c3e';
    const wH=isHigh?5.8:isRV?5.2:isGulf?4.4:4.2,wT=isHigh?1.6:isRV?1.4:1.1;
    for(const [x0,z0,x1,z1] of sides)line(x0,z0,x1,z1,(L,x,z,a,ax,az,bx,bz)=>{
      const n=Math.max(1,Math.round(L/(isRV?4.8:6.5))),dx=(bx-ax)/n,dz=(bz-az)/n;
      B.box(L,wH,wT,x,wH/2,z,wl,0,a,0);
      if(isRV)B.box(L,.85,2.6,x,.42,z,'#68665e',0,a,0);
      B.box(L,isPer||isHigh?.7:.45,wT+.3,x,wH+.22,z,cap,0,a,0);
      for(let i=0;i<=n;i++)B.box(isHigh?1.8:isRV?.45:1.1,wH+1.0,isHigh?2.0:wT+.45,ax+dx*i,(wH+1.0)/2,az+dz*i,isGulf?'#d8d2c2':isRV?'#5e5c55':wl,0,a,0);
    });
    for(const s of [-1,1]){
      const ph=isHigh?10.0:isPer?8.6:isGulf?7.4:6.8;
      B.box(isHigh?3.2:2.6,ph,isHigh?3.2:2.6,s*(gate+.4),ph/2,RR,isGulf?'#e4dfd4':isRV?'#68665e':wl);
      B.box(isHigh?3.8:3.1,.78,isHigh?3.8:3.1,s*(gate+.4),ph+.25,RR,cap);
    }
    if(isPer||isGulf||isOB)B.box(gate*2+4.4,isPer?1.8:1.5,2.6,0,isPer?9.3:isGulf?7.8:7.4,RR,cap);
    if(isPer)B.box(gate*2+1.2,.65,2.8,0,9.3,RR,'#f0ead8');
    if(isGulf){
      B.box(6.2,4.2,5.0,gate+7,2.1,RR+4.5,'#f2eee4');B.box(6.8,.6,5.6,gate+7,4.4,RR+4.5,cap);
      B.box(4.6,1.6,.22,gate+7,2.7,RR+7.0,'#2b6e94');
      for(let i=-2;i<=2;i++)B.cyl(.38,.38,1.7,7,i*2.8,.85,RR+7.8,i%2?'#e0b83a':'#343a40');
      B.box(16,.32,12,0,.16,RR+4.5,'#d6cfbe');
      if(k==='hq'||k==='factory'){B.cyl(.55,.85,18,7,RR*.55,9,-RR+5,'#b8b2a2');B.sph(1.3,RR*.55,18.6,-RR+5,'#ff9628');}
    }else if(isHigh){
      for(const [tx,tz] of [[-RR,-RR],[RR,-RR],[RR,RR]]){
        B.box(4.6,11.8,4.6,tx,5.9,tz,'#ab734a');B.box(5.0,.95,5.0,tx,10.6,tz,'#f0e8d6');B.box(5.2,1.1,5.2,tx,12.1,tz,'#875838');
        for(const mx of [-1.8,0,1.8])for(const mz of [-2.2,2.2])B.box(.85,.9,.7,tx+mx,13.0,tz+mz,'#f0e8d6');
      }
      for(let i=0;i<3;i++)B.rock(2.2,1.5,1.8,-gate-3.5-i*2.4,.6,RR+4.2,'#9c6b47',0,i,0,i);
    }else if(isRS){
      for(let i=0;i<3;i++)B.cyl(1.15,1.15,1.8,8,-gate-3-i*2.1,.9,RR+3.8,i%2?'#445034':'#7a6f58');
      B.box(5.8,3.5,4.2,gate+6.8,1.75,RR+4,'#c2baa6');B.box(6.6,.4,5.2,gate+6.8,3.7,RR+4,'#445034');
      B.box(12,.35,8.2,-gate-10,5.0,RR-5.5,'#4c5838',0,.08,.1);for(const sx of [-5.2,5.2])B.cyl(.28,.28,5.0,5,-gate-10+sx,2.5,RR-5.5,'#4a4e42');
      B.cyl(.18,.18,7,5,RR*.4,3.5,-RR+4,'#2f332e');B.cyl(2.0,.35,.7,10,RR*.4,7.2,-RR+4,'#d2cec0',.7,0,0);
    }else if(isOB){
      for(let i=0;i<4;i++)B.box(2.4,1.3,1.6,-gate-2.8-i*2.5,.65,RR+4.2,i%2?'#928d80':'#7a7568',0,i*.35,0);
      B.box(4.8,1.8,2.2,gate+6.6,.9,RR+4.8,'#544c44',0,-.2,0);B.box(10,.3,7.2,-gate-9,4.4,RR-5.5,'#7e8386',0,0,.18);
      for(const sx of [-4.4,4.4])B.cyl(.22,.22,4.4,5,-gate-9+sx,2.2,RR-5.5,'#3c3f3d');
      B.box(7.2,.45,6.2,RR*.38,.22,-RR+5,'#6d6a60');B.box(5.0,.5,4.2,RR*.38,.52,-RR+5,'#4a4e46',0,.08,0);B.box(1.4,.3,1.4,RR*.38-1.4,.8,-RR+5,'#146b34');
      B.box(3.4,.55,1.2,0,7.4,RR,'#f2f2ea');
    }else if(isRV){
      for(let i=0;i<6;i++)B.cyl(1.3,1.3,.9,10,-gate-3-(i%3)*2.5,.45+((i/3)|0)*.9,RR+4.0,'#1b1b19');
      B.box(6.0,3.8,4.6,gate+6.8,1.9,RR+4.2,'#5e5c56');B.box(7.0,.38,5.6,gate+6.8,4.0,RR+4.2,'#7e8386',.1,0,0);
      B.box(4.2,1.3,.25,gate+6.8,2.5,RR+6.5,'#1a2428');
      B.box(12.5,.35,7.4,-gate-10,4.8,RR-5.5,'#7e8386',0,0,.14);for(const sx of [-5.5,5.5])B.cyl(.28,.28,4.8,5,-gate-10+sx,2.4,RR-5.5,'#3c3c38');
    }else if(isPer){
      B.box(11.4,.52,7.0,-gate-10,5.2,RR-5.5,'#1b8c94');B.box(11.8,.22,7.4,-gate-10,5.5,RR-5.5,'#e8dfc6');
      for(const sx of [-4.9,4.9])B.cyl(.32,.32,5.2,6,-gate-10+sx,2.6,RR-5.5,'#6f6858');
      B.cyl(2.2,2.2,3.6,10,RR*.45,1.8,-RR+4,'#d4cab4');B.cyl(2.35,2.35,.55,10,RR*.45,3.8,-RR+4,'#1b8c94');
      if(k==='hq'||k==='factory'){B.cyl(.5,.78,16,7,-RR*.55,8,-RR+5,'#7d786a');B.sph(1.15,-RR*.55,16.5,-RR+5,'#ff8c24');}
    }
    B.box(gate*2+8,.26,10,0,.13,RR+3.5,isGulf?'#b8b0a0':isRV?'#6d6a62':'#9a8e76');
    // CoH3 grounded sandbag fighting bay + ammo crate pallet beside gate
    B.box(5.4,1.2,1.5,-gate-4.2,.6,RR+7.4,'#9c8c6c');B.box(4.6,1.0,1.25,-gate-4.2,1.65,RR+7.4,'#8a7c5e');
    B.box(3.4,.35,2.4,gate+3.8,.18,RR+8.2,'#9c7a48');B.box(1.5,1.1,1.5,gate+3.0,.9,RR+8.2,'#5e6440');B.box(1.4,1.0,1.4,gate+4.6,.85,RR+8.2,'#6e6646');
    const m=mesh(B.geo());m.userData.pid=-1;P.add(m);return true;
  }
  if(BP.style==='soviet'){
    const pan=BP.pl,jt=BP.rf,wire='#2c2d2a';
    const isStar=fac==='RU'||fac==='KP'||fac==='CU'||!fac;
    const isCN=fac==='CN',isUA=fac==='UA',isKP=fac==='KP',isIN=fac==='IN',isPK=fac==='PK';
    for(const [x0,z0,x1,z1] of sides)line(x0,z0,x1,z1,(L,x,z,a,ax,az,bx,bz)=>{
      const n=Math.max(1,Math.round(L/(isKP?7:6))),dx=(bx-ax)/n,dz=(bz-az)/n;
      B.box(L,isKP?5.2:4.2,isKP?1.4:.9,x,isKP?2.6:2.4,z,pan,0,a,0);
      B.box(L,.5,isKP?1.7:1.2,x,.25,z,jt,0,a,0);
      if(isCN)B.box(L,.55,1.3,x,4.7,z,'#2f523a',0,a,0);
      for(let i=0;i<=n;i++)B.box(isKP?1.3:.9,isKP?6.0:5,isKP?1.8:1.3,ax+dx*i,isKP?3.0:2.5,az+dz*i,jt,0,a,0);
      if(!isCN&&!isIN){
        B.box(L,.18,.18,x,5.6,z,wire,0,a,0);B.box(L,.18,.18,x,6.2,z,wire,0,a,0);B.box(L,.18,.18,x,6.8,z,wire,0,a,0);
        for(let i=0;i<=n;i++)B.box(.2,2.2,.2,ax+dx*i,5.9,az+dz*i,wire,0,a,0);
      }});
    // gate: nation-specific entrance (Red Star ONLY for RU/KP/CU, never UA/IN/PK)
    for(const s of [-1,1]){
      const leafC=isUA?'#4b5342':isCN?'#565c52':isKP?'#2a2d2b':isIN?'#7c6c50':isPK?'#536044':'#4f6a47';
      B.box(gate-.6,4.6,.5,s*gate/2,2.6,RR,leafC);
      B.box(gate-.6,.4,.7,s*gate/2,5.1,RR,wire);
      if(isStar){B.box(1.5,1.5,.2,s*gate/2,3.2,RR+.4,'#b3262a');B.box(.5,.5,.2,s*gate/2,3.2,RR+.55,'#e8c13a');}
      else if(isUA){B.box(gate-1.4,.9,.2,s*gate/2,3.6,RR+.35,'#1c64c8');B.box(gate-1.4,.9,.2,s*gate/2,2.7,RR+.35,'#f2c618');}
      else if(isCN){B.box(gate-1.4,1.2,.25,s*gate/2,3.2,RR+.35,'#b51e24');B.box(.6,.6,.3,s*gate/2,3.2,RR+.4,'#e0b83a');}
      else if(isIN){B.box(gate-1.6,.6,.2,s*gate/2,3.8,RR+.35,'#ef7e1c');B.box(gate-1.6,.6,.2,s*gate/2,3.2,RR+.35,'#f4f2ec');B.box(gate-1.6,.6,.2,s*gate/2,2.6,RR+.35,'#1e8238');}
      else if(isPK){B.box(gate-1.6,1.2,.2,s*gate/2,3.2,RR+.35,'#146e34');B.box(1.1,1.1,.25,s*gate/2,3.2,RR+.42,'#f2f2ea');}
      const pc=isCN?'#b51e24':isPK?'#146e34':isIN?'#cfa672':jt;
      B.box(2.6,isCN?8.8:7.2,2.6,s*(gate+.4),isCN?4.4:3.6,RR,pc);
      B.box(3.2,.8,3.2,s*(gate+.4),isCN?9.0:7.4,RR,isCN?'#e0b83a':isPK?'#f2f2ea':pan);
      if(isIN){B.box(2.8,.8,2.8,s*(gate+.4),6.4,RR,'#ef7e1c');B.box(2.8,.8,2.8,s*(gate+.4),5.6,RR,'#f4f2ec');B.box(2.8,.8,2.8,s*(gate+.4),4.8,RR,'#1e8238');}
      if(isUA){B.box(2.8,.9,2.8,s*(gate+.4),6.2,RR,'#1c64c8');B.box(2.8,.9,2.8,s*(gate+.4),5.3,RR,'#f2c618');}
    }
    if(isCN){B.box(gate*2+3.6,1.6,2.8,0,9.6,RR,'#b51e24');B.box(gate*2+4.8,.8,3.4,0,10.7,RR,'#2f523a');B.box(gate*2+1,.5,3.0,0,9.6,RR,'#e0b83a');}
    if(isKP){B.box(gate*2+3.6,2.8,3.0,0,8.4,RR,'#b5181e');B.box(gate*2+1.4,.9,3.2,0,8.4,RR,'#e6d298');B.box(gate*2+4.2,.9,3.4,0,10.1,RR,'#4e524d');}
    if(isPK){B.box(gate*2+2.4,1.6,2.4,0,8.2,RR,'#146e34');B.box(4,1.2,2.6,0,8.2,RR,'#f2f2ea');}
    // checkpoint booth & gate barrier
    B.box(5,4,5,gate+7,2,RR+4,pan);
    if(isCN){B.box(6.2,.8,6.2,gate+7,4.4,RR+4,'#2f523a');B.box(4.8,.6,4.8,gate+7,5.0,RR+4,'#2f523a');}
    else if(isIN){B.box(6.4,.4,6.2,gate+7,4.6,RR+4,'#8c9296',.14,0,0);}
    else B.box(5.4,.6,5.4,gate+7,4.3,RR+4,jt);
    B.box(3.2,1.4,.3,gate+7,2.8,RR+6.6,'#1b1d1c');B.box(.4,.4,gate*1.7,0,2.8,RR+8,'#b3262a');B.box(.5,.5,2.5,-gate*.8,2.8,RR+8,'#e8e8e0');
    B.box(.6,3,.6,gate*.85,1.5,RR+8,wire);
    // corner watch towers / KP granite pillboxes + floodlight masts
    for(const [tx,tz] of [[-RR,-RR],[RR,-RR]]){
      if(isKP){
        B.cyl(4.0,4.5,11.5,6,tx,5.75,tz,'#4e524d');B.box(5.4,2.8,5.4,tx,12.8,tz,'#3e423e');
        B.box(5.8,.9,3.2,tx,13.0,tz,'#15130f');B.box(6.6,.9,6.6,tx,14.5,tz,'#6c706a');
      }else{
        B.box(3.4,11,3.4,tx,5.5,tz,pan);B.box(5.4,2.6,5.4,tx,12.4,tz,jt);
        B.box(5.6,.9,3.2,tx,12.6,tz,'#15130f');B.box(isCN?7.2:6.6,.7,isCN?7.2:6.6,tx,14.0,tz,isCN?'#2f523a':pan);
      }
      if(isPK)for(const sb of [[-2.2,2.6],[2.2,2.6],[-2.2,-2.6],[2.2,-2.6]])B.box(2.2,1.1,1.1,tx+sb[0],14.8,tz+sb[1],'#9a8f6e');
      if(!isCN)B.cyl(.12,.12,4,4,tx,16,tz,wire);
    }
    for(const [fx,fz] of [[-RR,0],[RR,0],[0,-RR]]){B.cyl(.3,.4,15,6,fx,7.5,fz,'#6c6f6a');B.box(3.2,.7,1.2,fx,15.2,fz,'#3a3c3a');B.box(2.6,.3,.9,fx,14.8,fz,isCN?'#dceeff':'#ffca74');}
    // faction yard accents (no red propaganda board on UA/IN/PK)
    if(isStar){
      B.box(.6,6,.6,-gate-8,3,RR-5,wire);B.box(.6,6,.6,-gate-20,3,RR-5,wire);B.box(13,5,.4,-gate-14,7.2,RR-5,'#a82a2d');B.box(11.5,1,.45,-gate-14,7.2,RR-4.9,'#e5d9a8');
      if(fac==='RU'&&k==='hq'){B.box(10,3.6,6,RR*.4,1.8,-RR+5,'#555b4e');B.cyl(3.0,3.0,10,12,RR*.4,3.6,-RR+5,'#5e6456',0,0,Math.PI/2);}
    }else if(isUA){
      // tire/sandbag revetments, Czech hedgehogs & steel anti-drone mesh frame
      for(const sx of [-1,1])for(let i=0;i<3;i++)B.cyl(1.3,1.3,.8,10,sx*(gate+4+i*2.2),.4,RR+4,'#1b1b19');
      for(const sx of [-1,1]){const hx=sx*(gate+5.5),hz=RR+10;B.box(.4,3.2,.4,hx,1.4,hz,'#3c3f3d',.5,0,.5);B.box(.4,3.2,.4,hx,1.4,hz,'#3c3f3d',-.5,0,.5);B.box(.4,3.2,.4,hx,1.4,hz,'#3c3f3d',0,.5,-.6);}
      B.box(8,.35,7,gate+7,6.2,RR+4,'#3b3e3a');for(const cx of [-3.5,3.5])for(const cz of [-3,3])B.cyl(.2,.2,2.2,4,gate+7+cx,5.1,RR+4+cz,wire);
    }else if(isIN){
      B.box(16,.4,8,-gate-12,5.6,RR-6,'#8c9296',.16,0,0);for(const sx of [-7,7])B.cyl(.25,.25,5.6,5,-gate-12+sx,2.8,RR-6,wire);
    }else if(isPK){
      for(const sx of [-1,1])B.box(6,1.6,2.4,sx*(gate+5),1.2,RR+5,'#9a8f6e');
    }else if(isCN){
      B.box(14,.22,12,0,.32,RR+4,'#6d7174');B.box(8,.26,.8,0,.36,RR+4,'#e8e2d0');B.box(.8,.26,8,0,.36,RR+4,'#e8e2d0');
      B.box(10,1.0,4,-RR*.5,6.2,-RR+4,'#284b6e',.24,0,0);
    }
    B.box(gate*2+10,.3,12,0,.15,RR+4,'#8d8e88');
    // CoH3 concrete Jersey blocks + stacked olive ammo crates & fuel drums at gate apron
    B.box(4.8,1.3,1.2,-gate-3.8,.65,RR+7.8,'#9d9e96');B.box(4.4,.45,.65,-gate-3.8,1.45,RR+7.8,'#b0b1a8');
    B.box(3.2,.3,2.2,gate+3.8,.15,RR+8.4,'#6d654e');B.box(1.5,1.0,1.4,gate+3.1,.8,RR+8.4,'#4d583c');
    B.cyl(.95,.95,2.2,8,gate+4.8,1.1,RR+8.2,'#4a5842');
    if(k==='factory'||k==='hq'){
      B.box(8,4.4,6,RR*.45,2.2,-RR+4,pan);
      B.box(8.8,isCN?.9:.6,6.8,RR*.45,4.6,-RR+4,isCN?'#2f523a':isIN?'#8c9296':jt);
      for(let i=0;i<2;i++)B.cyl(.9,1.1,9,8,RR*.45-2+i*4,9,-RR+4,'#7d7f78');
      if(isUA){B.box(10,.3,8,RR*.45,7.2,-RR+4,'#3b3e3a');for(const cx of [-4,4])B.cyl(.2,.2,2.8,4,RR*.45+cx,5.8,-RR+4,wire);}
      if(fac==='RU')B.cyl(2.2,3.4,11,12,-RR*.52,5.5,-RR+5,'#9a9e96');
    }
  }else{
    const rail='#aab0b2',post='#7f868a',glass='#456579',wht='#dcdedd';
    const isIL=fac==='IL',isTR=fac==='TR',isUS=fac==='US'||!fac;
    const isGB=fac==='GB',isFR=fac==='FR',isDE=fac==='DE',isJP=fac==='JP',isKR=fac==='KR',isAs=isJP||isKR;
    if(isIL){
      for(const [x0,z0,x1,z1] of sides)line(x0,z0,x1,z1,(L,x,z,a,ax,az,bx,bz)=>{
        const n=Math.max(1,Math.round(L/4.5)),dx=(bx-ax)/n,dz=(bz-az)/n;
        B.box(L,4.8,1.1,x,2.4,z,'#dfd6c0',0,a,0);B.box(L,.9,2.8,x,.45,z,'#cfc6b0',0,a,0);
        for(let i=0;i<n;i++)B.box(.25,5.0,1.25,ax+dx*(i+.5),2.5,az+dz*(i+.5),'#b8ae96',0,a,0);
      });
    }else if(isTR){
      for(const [x0,z0,x1,z1] of sides)line(x0,z0,x1,z1,(L,x,z,a,ax,az,bx,bz)=>{
        const n=Math.max(1,Math.round(L/7)),dx=(bx-ax)/n,dz=(bz-az)/n;
        B.box(L,4.2,1.0,x,2.1,z,'#cfc3ac',0,a,0);B.box(L,.6,1.4,x,4.5,z,'#4a4e52',0,a,0);
        for(let i=0;i<=n;i++)B.box(1.1,5.1,1.5,ax+dx*i,2.55,az+dz*i,'#b5aa94',0,a,0);
      });
    }else if(isAs){
      for(const [x0,z0,x1,z1] of sides)line(x0,z0,x1,z1,(L,x,z,a,ax,az,bx,bz)=>{
        const n=Math.max(1,Math.round(L/6.5)),dx=(bx-ax)/n,dz=(bz-az)/n;
        B.box(L,4.0,.8,x,2.0,z,isJP?'#cfd4d8':'#b8c0c6',0,a,0);B.box(L,.45,1.0,x,4.2,z,isJP?'#586470':'#3e546a',0,a,0);
        for(let i=0;i<=n;i++)B.box(.7,4.7,1.0,ax+dx*i,2.35,az+dz*i,'#8c969e',0,a,0);
      });
    }else{
      for(const [x0,z0,x1,z1] of sides)line(x0,z0,x1,z1,(L,x,z,a,ax,az,bx,bz)=>{const n=Math.max(1,Math.round(L/5)),dx=(bx-ax)/n,dz=(bz-az)/n;
        B.box(L,.18,.18,x,1.2,z,rail,0,a,0);B.box(L,.18,.18,x,3.2,z,rail,0,a,0);B.box(L,.22,.22,x,5,z,post,0,a,0);B.box(L,3.4,.06,x,2.7,z,'#8e9496',0,a,0);
        for(let i=0;i<=n;i++)B.cyl(.18,.18,5.4,5,ax+dx*i,2.7,az+dz*i,post);});
    }
    const gC=isIL?'#b9b5a6':isTR?'#4a4e52':isDE?'#606866':isGB?'#6e7262':isFR?'#82888a':isAs?'#a4acb2':'#8a9194';
    B.box(gate-.4,4.4,.2,-gate/2,2.4,RR,gC);B.box(gate-.4,.3,.3,-gate/2,4.7,RR,post);
    if(isUS){B.box(gate-1,.7,.28,-gate/2,3.0,RR,'#285296');B.box(gate-1,.5,.28,-gate/2,2.3,RR,'#eef2f6');}
    if(isIL){B.box(gate-1,.8,.28,-gate/2,3.0,RR,'#1e5cb3');B.box(gate-1,.4,.28,-gate/2,2.3,RR,'#f4f6f8');}
    if(isTR){B.box(gate-1,.9,.28,-gate/2,3.0,RR,'#c81428');B.box(gate-1,.4,.28,-gate/2,2.3,RR,'#f4f4f2');}
    if(isGB){B.box(gate-1,.7,.28,-gate/2,3.0,RR,'#204080');B.box(gate-1,.45,.28,-gate/2,2.35,RR,'#c02828');}
    if(isFR){B.box((gate-1)/3,.9,.28,-gate/2-(gate-1)/3,2.7,RR,'#1f4ea0');B.box((gate-1)/3,.9,.28,-gate/2,2.7,RR,'#f0f2f4');B.box((gate-1)/3,.9,.28,-gate/2+(gate-1)/3,2.7,RR,'#c82830');}
    if(isDE){B.box(gate-1,.45,.28,-gate/2,3.3,RR,'#1c1d1f');B.box(gate-1,.45,.28,-gate/2,2.85,RR,'#c42024');B.box(gate-1,.45,.28,-gate/2,2.4,RR,'#f0c028');}
    if(isJP){B.box(gate-1,1.3,.28,-gate/2,2.7,RR,'#f2f4f4');B.cyl(.5,.5,.32,10,-gate/2,2.7,RR,'#c8202c',Math.PI/2,0,0);}
    if(isKR){B.box(gate-1,1.1,.28,-gate/2,2.7,RR,'#f2f4f4');B.box(1.4,.5,.32,-gate/2,2.95,RR,'#c82430');B.box(1.4,.5,.32,-gate/2,2.45,RR,'#1d4ea0');}
    for(const s of [-1,1]){
      B.box(1.4,5.6,1.4,s*(gate+.2),2.8,RR,isIL?'#dfd6c0':isTR?'#4a4e52':post);
      if(isTR){B.box(1.6,1.0,1.6,s*(gate+.2),4.6,RR,'#c81428');B.box(1.6,.4,1.6,s*(gate+.2),3.9,RR,'#f4f4f2');}
      if(isUS)B.box(1.6,.8,1.6,s*(gate+.2),4.5,RR,'#285296');
      if(isIL)B.box(1.6,.8,1.6,s*(gate+.2),4.5,RR,'#1e5cb3');
      if(isJP||isKR)B.box(1.6,.7,1.6,s*(gate+.2),4.5,RR,isJP?'#c8202c':'#1d4ea0');
    }
    B.box(gate*.9,.35,.35,gate*.5,3.4,RR+7,'#ffffff');for(let i=0;i<4;i++)B.box(gate*.9/8,.38,.38,gate*.12+i*gate*.22,3.4,RR+7,'#c8302c');B.box(.7,3.4,.7,gate*.95+.4,1.7,RR+7,post);
    B.box(6,3.8,4.6,gate+7,1.9,RR+5,isIL?'#dfd6c0':isTR?'#cfc3ac':isDE?'#b8bcbd':wht);
    B.box(isIL?6.8:6.2,isIL?1.1:.5,isIL?5.4:4.8,gate+7,isIL?4.3:4.0,RR+5,isIL?'#c9c0aa':isTR?'#4a4e52':'#8b9195');
    B.box(4.6,1.5,.2,gate+7,2.6,RR+7.4,glass);B.box(.2,1.5,3.4,gate+4,2.6,RR+5,glass);
    if(isUS){
      for(const [cx,cz] of [[-RR+3,-RR+3],[RR-3,-RR+3],[-RR+3,RR-3],[RR-3,RR-3]]){B.box(4.5,4.2,4.5,cx,2.1,cz,'#c2aa7c');B.box(4.1,.4,4.1,cx,4.3,cz,'#9a8458');}
      if(k==='factory'){B.box(1.1,10,1.1,RR*.55,5,-RR+6,'#d8aa22');B.box(1.1,10,1.1,RR*.55-12,5,-RR+6,'#d8aa22');B.box(13.6,1.4,1.5,RR*.55-6,10.2,-RR+6,'#d8aa22');}
    }else if(isTR){
      for(const [cx,cz] of [[-RR,RR],[RR,RR]]){B.cyl(3.2,3.6,6.4,8,cx,3.2,cz,'#4a4e52');B.box(4.4,.9,3.8,cx,5.0,cz,'#18191b');B.cyl(4.0,4.0,.8,8,cx,6.7,cz,'#c81428');}
    }else if(isGB||isFR||isDE){
      for(const [cx,cz] of [[-RR+3,-RR+3],[RR-3,-RR+3]]){B.box(4.0,3.6,4.0,cx,1.8,cz,BP.rf);B.box(4.4,.4,4.4,cx,3.7,cz,'#4f5452');}
    }
    for(let i=0;i<4;i++){const bx=(i%2?-1:1)*(gate*.55+i*.6),bz=RR+13+i*5;B.box(5,2.4,1.6,bx,1.2,bz,isIL?'#dfd6c0':'#b6b7b2');B.box(5,.7,2.4,bx,.35,bz,isIL?'#cfc6b0':'#a5a69f');}
    {const cx=-RR*.5,cz=-RR+3;
      if(isIL){
        B.box(14,4.4,6.4,cx,2.2,cz,'#dfd6c0');B.box(15.2,1.2,7.2,cx,4.8,cz,'#c9c0aa');
        B.sph(3.1,cx-2.6,5.0,cz,'#cec5af',1.2,.68,1.0);B.sph(2.1,cx+3.6,7.0,cz,'#f2f2ee',1,1,1);B.cyl(.25,.25,5,5,cx-5,7.5,cz,post);
      }else{
        B.box(14,3.6,5.2,cx,1.8,cz,isTR?'#4a4e52':isAs?'#8c969e':'#6f7f8d');
        B.box(14,3.6,5.2,cx+3,5.4,cz,isTR?'#cfc3ac':wht);
        B.box(11,1.1,.25,cx,2.2,cz+2.7,glass);B.box(11,1.1,.25,cx+3,5.8,cz+2.7,glass);
        B.box(2.4,3.2,.3,cx+4.5,1.8,cz+2.7,'#41505a');B.box(14.4,.3,5.6,cx+3,7.3,cz,isTR?'#4a4e52':'#8b9195');
        if(isUS){B.sph(1.85,cx-.2,8.8,cz,'#f0f2f4',1,.95,1);if(k==='hq')B.sph(2.2,cx+4.2,9.1,cz,'#f0f2f4',1,.95,1);else B.box(3.2,1.5,2.4,cx+6,8.2,cz,'#d8dcdf');}
        if(isAs)B.box(11.5,.28,4.6,cx+3,7.9,cz,'#24507a',.28,0,0);
        for(const s of [-1,1])B.box(1.4,5.4,1.4,cx+s*7.5+1.5,2.7,cz-3.2,rail);}}
    for(const [fx,fz] of [[-RR,-RR],[RR,-RR],[-RR,RR],[RR,RR],[0,-RR]]){B.cyl(.22,.35,16,6,fx,8,fz,'#8a9094');B.box(3.4,.5,1,fx,16.2,fz,'#3d4144');B.box(3,.2,.8,fx,15.9,fz,isIL?'#f8fbff':'#dceeff');}
    B.cyl(.18,.18,7,5,-gate-4,3.5,RR+3,post);B.box(1.3,.9,.9,-gate-4,7.2,RR+3,'#2c2f31');
    B.box(gate*2+22,.25,16,-gate*.2,.12,RR+11,'#7b7e80');for(let i=0;i<7;i++)B.box(.35,.1,8,-gate-10+i*5,.3,RR+13,isUS||isAs?'#e6c22e':'#f0f0ea');
    B.box(4.8,1.1,1.5,-gate-7.2,.6,RR+1.5,'#8b846e');B.box(1.5,1.1,3.8,-gate-9.6,.6,RR+.2,'#827b66');B.box(4.2,1.0,1.4,-gate-7.2,1.5,RR+1.5,'#928b74');
    B.box(3.4,.35,2.4,-gate-6.4,.18,RR-2.2,'#6b553a');B.box(1.4,1.1,1.4,-gate-7.2,.9,RR-2.2,'#4f5a3e');B.box(1.4,1.1,1.4,-gate-5.6,.9,RR-2.2,'#8c7d58');B.box(.7,.95,.45,-gate-6.6,.83,RR-3.1,'#6d3428');B.box(.7,.95,.45,-gate-5.7,.83,RR-3.1,'#4d5444');
    if(k==='factory'||k==='hq'){for(let i=0;i<3;i++)B.box(7,3.2,3,RR*.5+i*.2,1.6+i*3.2,-RR+2,isTR?['#4a4e52','#c81428','#cfc3ac'][i]:isIL?['#dfd6c0','#c9c0aa','#1e5cb3'][i]:isAs?['#cfd4d8','#3d5d7a','#98a2aa'][i]:['#7a8f6e','#8d6e52','#6f7f8d'][i]);}
  }
  const m=mesh(B.geo());m.userData.pid=-1;P.add(m);return true;}
// gun / SAM pits of soviet and west bases: soviet = precast panel ring, west = sandbag ring, both open at the back (added to the building slab, merged)
function baseSlabKit(B,e,T,s){const st=baseStyle(T.fac),fac=T.fac||'';if(st==='me')return;const h=s/2,r=h+3;
  if(e.kind==='turret'||e.kind==='sam'){
    const isIL=fac==='IL',isUA=fac==='UA',isIN=fac==='IN',isPK=fac==='PK',isCN=fac==='CN',isKP=fac==='KP',isTR=fac==='TR',isUS=fac==='US',isJP=fac==='JP',isKR=fac==='KR';
    const pan=isIL?'#dfd6c0':isUA?'#969b90':isIN?'#cfa672':isPK?'#968e68':isCN?'#b2b6b0':isKP?'#6c706a':isTR?'#cfc3ac':isJP||isKR?'#c8d0d6':'#9a9b93';
    const cop=isIL?'#c9c0aa':isCN?'#2f523a':isKP?'#4e524d':isTR?'#4a4e52':isIN?'#8c9296':isJP||isKR?'#4d6278':'#85867f';
    const seg=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(z1-z0,x1-x0);
      if(st==='soviet'||isIL||isTR||isJP||isKR){
        B.box(L,3.6,1.1,(x0+x1)/2,1.8+2.4,(z0+z1)/2,pan,0,-a,0);
        B.box(L,.5,1.5,(x0+x1)/2,4.3+2.4,(z0+z1)/2,cop,0,-a,0);
      }else{
        const n=Math.max(1,Math.round(L/2.8));for(let q=0;q<3;q++)for(let i=0;i<n-(q%2);i++){const t=(i+.5+(q%2)*.5)/n;B.box(L/n-.2,1.2,2,x0+(x1-x0)*t,2.4+.65+q*1.15,z0+(z1-z0)*t,['#8b8a72','#7f7e68','#94927a'][(i+q)%3],0,-a,0);}
      }};
    seg(-r,-r,r,-r);seg(r,-r,r,r);seg(-r,-r,-r,r);seg(-r,r,-5,r);seg(5,r,r,r);
    if(isUA){B.box(r*1.8,.35,r*1.8,0,10.5,0,'#3b3e3a');for(const [cx,cz] of [[-r,-r],[r,-r],[-r,r],[r,r]])B.cyl(.25,.25,4.2,4,cx,8.4,cz,'#3b3e3a');}
    else if(isUS)for(const [cx,cz] of [[-r,-r],[r,-r]])B.box(3.4,3.4,3.4,cx,4.1,cz,'#c2aa7c');
    else if(isCN)for(const [cx,cz] of [[-r,-r],[r,-r]])B.box(2.2,4.8,2.2,cx,4.8,cz,'#b51e24');
    else if(isIN)for(const [cx,cz] of [[-r,-r],[r,-r]]){B.box(2.0,.8,2.0,cx,5.4,cz,'#ef7e1c');B.box(2.0,.8,2.0,cx,4.6,cz,'#f4f2ec');B.box(2.0,.8,2.0,cx,3.8,cz,'#1e8238');}
    else if(isPK)for(const [cx,cz] of [[-r,-r],[r,-r]])B.box(2.2,4.4,2.2,cx,4.6,cz,'#146e34');
    else if(isTR)for(const [cx,cz] of [[-r,-r],[r,-r]])B.box(2.2,4.4,2.2,cx,4.6,cz,'#c81428');
  }}
// Iconic Airfield Multi-Pad Drone Hub (Phase 4): circular raised rotary platform, 4 yellow-ringed launch/recovery pads,
// pneumatic drone catapult rails with parked UAVs, central telemetry blockhouse + satcom radome + spinning comms dish.
const DRONE_HUB_FAC=new Set(['IR','TR','UA','CN','IL','PK','US','RU','DW','SA']),DHUB_C=new Map();
function baseDroneHub(e,o,T){const BP=basePal(e),fac=BP.fac||'',dk=fac+'|'+BP.col;let cached=DHUB_C.get(dk);
  if(!cached){const B=Bld(),D=Bld(),acc={IR:'#1b8c94',TR:'#c81428',UA:'#1c64c8',CN:'#2f523a',IL:'#dfd6c0',PK:'#146e34',US:'#3a5e8c',RU:'#9a2d2d',DW:'#a86a46',SA:'#157347'}[fac]||BP.col;
    B.cyl(15.4,15.6,.35,24,0,.18,0,'#363934');B.cyl(14.6,15.2,1.8,24,0,1.0,0,BP.rf);
    B.cyl(14.85,14.85,.55,24,0,1.65,0,acc);
    if(fac==='CN')B.cyl(14.95,14.95,.25,24,0,1.98,0,'#d9b038');
    else if(fac==='TR')B.cyl(15.0,15.0,.45,24,0,.95,0,'#4a4e52');
    else if(fac==='UA'||fac==='US')B.cyl(14.95,14.95,.28,24,0,1.98,0,'#f2c618');
    else if(fac==='IL')B.cyl(15.1,15.1,.4,24,0,1.95,0,'#1e5cb3');
    else if(fac==='SA'||fac==='PK')B.cyl(15.0,15.0,.32,24,0,1.98,0,'#f2f2ea');
    for(let i=0;i<4;i++){const a=(i+.5)*Math.PI/2,px=Math.cos(a)*8.8,pz=Math.sin(a)*8.8;
      B.cyl(4.6,4.6,.3,16,px,2.0,pz,'#2d302d');B.tor(4.2,.24,px,2.15,pz,'#d9a826');
      B.box(3.0,.14,.42,px,2.2,pz,'#e8e3cf',0,-a,0);B.box(.42,.14,3.0,px,2.2,pz,'#e8e3cf',0,-a,0);
      for(const ba of [-.7,.7]){const bx=px+Math.cos(a+ba)*4.7,bz=pz+Math.sin(a+ba)*4.7;B.cyl(.22,.26,.9,6,bx,2.35,bz,'#2c2e29');B.sph(.28,bx,2.85,bz,i%2?'#e03528':'#f2c618');}
      if(i===0||i===2){const ca=Math.cos(a),sa=Math.sin(a);
        B.box(1.8,1.5,1.2,px-ca*1.6,2.85,pz-sa*1.6,'#4b4f46',0,-a,0);
        B.box(6.8,.42,.9,px+ca*.4,3.8,pz+sa*.4,'#6d7169',0,-a,.34);
        B.cyl(.26,.26,2.8,6,px+ca*1.4,3.1,pz+sa*1.4,'#2b2d28',0,-a,-.35);
        B.cone(1.9,4.8,3,px+ca*.7,4.55,pz+sa*.7,'#6e746a',0,-a,-Math.PI/2+.34);
        B.box(1.2,.2,4.6,px-ca*.4,4.1,pz-sa*.4,'#5a6056',0,-a,.34);
        B.box(.9,.25,3.2,px-ca*.4,4.25,pz-sa*.4,BP.col,0,-a,.34);}}
    B.cyl(3.8,4.3,4.2,8,0,4.0,0,BP.pl,0,Math.PI/8,0);B.cyl(4.1,4.1,.6,8,0,6.2,0,fac==='IL'?'#dfd6c0':fac==='SA'?'#f2eee4':'#444842',0,Math.PI/8,0);
    for(const [wx,wz,ry] of [[0,3.95,0],[0,-3.95,0],[3.95,0,Math.PI/2],[-3.95,0,Math.PI/2]])B.box(2.6,1.2,.3,wx,4.4,wz,'#1a2930',0,ry,0);
    B.sph(fac==='IL'?2.5:1.85,-1.5,7.2,0,'#f2f3ef',1,.85,1);
    if(fac==='UA'){B.box(8.8,.28,8.8,0,9.8,0,'#3b3e3a');for(const [cx,cz] of [[-3.8,-3.8],[3.8,-3.8],[-3.8,3.8],[3.8,3.8]])B.cyl(.2,.2,3.4,5,cx,8.0,cz,'#3b3e3a');}
    D.cyl(.28,.32,2.6,6,0,1.3,0,'#3a3d37');D.cyl(2.2,.35,.85,12,0,2.8,0,'#d8dcd4',.8,0,0);D.cyl(.12,.12,1.6,4,0,3.3,.5,'#2b2d28',.8,0,0);
    const bg=B.geo(),dg=D.geo();if(typeof gcKeep==='function'){gcKeep(bg);gcKeep(dg);}cached=[bg,dg];DHUB_C.set(dk,cached);}
  const hg=new THREE.Group();hg.position.set(7,2.2,-17);hg.updateMatrix();hg.matrixAutoUpdate=false;
  const bm=mesh(cached[0]);bm.castShadow=true;bm.receiveShadow=true;bm.updateMatrix();bm.matrixAutoUpdate=false;hg.add(bm);
  const dm=mesh(cached[1]);dm.position.set(1.6,6.4,0);dm.userData.noRig=1;hg.add(dm);
  o.add(hg);o.userData.parts.dish=dm;}


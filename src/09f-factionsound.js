/* ===== Faction Soundscapes, Voice Radio Filters, Incoming Whistles & Procedural Stingers =====
   Pure WebAudio DSP layered on top of existing AU buses (zero external files, zero national anthems).
   Respects AU.sfxOn / AU.voiceOn / SFX.sv voice cap and fails silently if WebAudio is suspended. */

const FAU={hooked:0,selKey:'',selT:0,whistleT:0,alarmT:0,emberT:0,revTheme:''};

function _fauCap(lim){return typeof SFX==='undefined'||(SFX.sv||0)<lim;}
function _fauFac(){return (typeof G!=='undefined'&&G&&G.teams&&typeof ME!=='undefined'&&G.teams[ME])?G.teams[ME].fac||'':'';}
function _fauBloc(f){return (typeof FFL_BLOC!=='undefined'&&FFL_BLOC[f])||'';}
function _fauUnit(){
  if(typeof G==='undefined'||!G||!G.sel||!G.sel.length)return null;
  for(let i=0;i<G.sel.length;i++){const u=G.sel[i];if(u&&!u.dead&&!u.isB)return u;}
  return G.sel[0]||null;
}
function _fauNearEnemyJam(u){
  if(!u||typeof G==='undefined'||!G||!G.ents)return false;
  if(typeof ewJammed==='function'){try{if(ewJammed(u))return true;}catch(_){}}
  for(let i=0;i<G.ents.length;i++){
    const e=G.ents[i];if(e.dead||e.team===u.team||e.kind!=='ew')continue;
    if(e.jamOn>G.t&&Math.hypot(e.x-u.x,e.y-u.y)<300)return true;
  }
  return false;
}

// Short procedural WebAudio helper (bounded, self-disconnecting)
function _fauTone(dest,t,type,f0,f1,dur,vol,att){
  if(!dest||typeof AU==='undefined'||!AU.ctx||!_fauCap(22))return;
  const c=AU.ctx,o=c.createOscillator(),g=c.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(Math.max(25,f0),t);
  if(f1&&f1>0)o.frequency.exponentialRampToValueAtTime(Math.max(25,f1),t+dur);
  const a=att||0.008;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+a);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  o.connect(g);g.connect(dest);
  if(typeof SFX!=='undefined')SFX.sv++;
  let done=0;const rel=()=>{if(done)return;done=1;if(typeof SFX!=='undefined')SFX.sv=Math.max(0,SFX.sv-1);try{o.disconnect();g.disconnect();}catch(_){}};
  o.onended=rel;try{o.start(t);o.stop(t+dur+.04);}catch(_){rel();}
}
function _fauNoise(dest,t,dur,ftype,f0,f1,vol,q){
  if(!dest||typeof AU==='undefined'||!AU.ctx||!AU.noise||!_fauCap(22))return;
  const c=AU.ctx,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();
  s.buffer=AU.noise;s.loop=true;f.type=ftype||'bandpass';f.Q.value=q||1.6;
  f.frequency.setValueAtTime(Math.max(40,f0),t);
  if(f1&&f1>0)f.frequency.exponentialRampToValueAtTime(Math.max(40,f1),t+dur);
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.012);
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
  s.connect(f);f.connect(g);g.connect(dest);
  if(typeof SFX!=='undefined')SFX.sv++;
  let done=0;const rel=()=>{if(done)return;done=1;if(typeof SFX!=='undefined')SFX.sv=Math.max(0,SFX.sv-1);try{s.disconnect();f.disconnect();g.disconnect();}catch(_){}};
  s.onended=rel;try{s.start(t,Math.random()*.5,dur+.04);s.stop(t+dur+.05);}catch(_){rel();}
}

// Short 1.2-2.0 s procedural event stingers (never national anthems)
function fauStinger(kind){
  if(typeof auOn!=='function'||!auOn()||!AU.sfxOn||!AU.ctx)return;
  const t=AU.ctx.currentTime+.01,d=AU.ui||AU.sfx;if(!d)return;
  const f=_fauFac(),b=_fauBloc(f);
  const bright=b==='WST'?1.12:b==='MEC'?1.0:b==='EUR'?0.92:0.86;
  if(kind==='build'){_fauTone(d,t,'triangle',440*bright,440*bright,.11,.065);_fauTone(d,t+.09,'triangle',554*bright,554*bright,.14,.055);}
  else if(kind==='strike'){_fauTone(d,t,'sawtooth',190,110,.35,.06);_fauTone(d,t+.22,'sine',620,310,.45,.055);_fauTone(d,t+.5,'triangle',415,207,.65,.065);}
  else if(kind==='tunnel'){_fauNoise(d,t,.42,'lowpass',480,140,.085,1.2);_fauTone(d,t+.08,'sine',110,65,.34,.08);}
  else if(kind==='cash'){_fauTone(d,t,'sine',784*bright,1046*bright,.09,.055);_fauTone(d,t+.08,'sine',1046*bright,1318*bright,.18,.045);}
  else if(kind==='lock'){_fauTone(d,t,'square',1240,1240,.07,.035);_fauTone(d,t+.1,'square',1480,1480,.07,.035);}
  else if(kind==='mom'){const seq=[330,440,554,659];for(let i=0;i<seq.length;i++)_fauTone(d,t+i*.085,'triangle',seq[i]*bright,seq[i]*bright,.32,.07);}
  else if(kind==='win'){const seq=[293,370,440,587];for(let i=0;i<seq.length;i++)_fauTone(d,t+i*.16,'triangle',seq[i]*bright,seq[i]*bright,.65,.085);}
  else if(kind==='lose'){const seq=[330,293,247,196];for(let i=0;i<seq.length;i++)_fauTone(d,t+i*.22,'triangle',seq[i],seq[i]*.94,.75,.075);}
}

// Micro-SFX when switching unit selection (cockpit chime, diesel idle blip, bridge bell)
function fauSelectSFX(u){
  if(!u||typeof auOn!=='function'||!auOn()||!AU.sfxOn||!AU.ctx)return;
  const now=performance.now();if(now-FAU.selT<240)return;
  const k=u.kind||'';if(k===FAU.selKey&&now-FAU.selT<800)return;
  FAU.selT=now;FAU.selKey=k;
  const t=AU.ctx.currentTime,d=AU.ui||AU.sfx;if(!d)return;
  if(u.s&&u.s.dom==='air')_fauTone(d,t,'sine',1320,1760,.07,.038);
  else if(u.s&&u.s.dom==='naval')_fauTone(d,t,'sine',520,515,.26,.042);
  else if(u.s&&u.s.cls==='tank')_fauNoise(d,t,.14,'lowpass',240,120,.055,.8);
  else _fauNoise(d,t,.035,'bandpass',1800,1200,.04,1.8);
}

// Descending ~1.1 s incoming heavy shell whistle
function fauShellWhistle(x,y){
  if(typeof auOn!=='function'||!auOn()||!AU.sfxOn||!AU.ctx||!_fauCap(18))return;
  const now=performance.now();if(now-FAU.whistleT<1400)return;
  const sp=typeof spatial==='function'?spatial(x,y):null;if(!sp||sp.v<.12)return;
  FAU.whistleT=now;const t=AU.ctx.currentTime,d=typeof bus==='function'?bus(sp,1.25):AU.sfx;if(!d)return;
  _fauNoise(d,t,1.05,'bandpass',1680,440,.085*sp.v,4.5);
  _fauTone(d,t,'sine',1420,420,.98,.032*sp.v,.08);
}

// Spatial base under-attack klaxon (respects 12 s cooldown)
function fauBaseAlarm(x,y){
  if(typeof auOn!=='function'||!auOn()||!AU.sfxOn||!AU.ctx)return;
  const now=performance.now();if(now-FAU.alarmT<12000)return;
  FAU.alarmT=now;const t=AU.ctx.currentTime,d=AU.ui||AU.sfx;if(!d)return;
  for(let i=0;i<2;i++)_fauTone(d,t+i*.32,'sawtooth',660,520,.22,.038,.02);
}

// Terrain-adaptive reverb character adjustment (desert dry, canyon/city long, arctic crisp)
function _fauSyncReverb(){
  if(typeof G==='undefined'||!G||!G.map||typeof AU==='undefined'||!AU.ctx||!AU.rev)return;
  const th=G.map.theme||'desert';if(FAU.revTheme===th)return;FAU.revTheme=th;
  try{
    if(AU.revGain&&AU.revGain.gain){
      AU.revGain.gain.value=th==='desert'?.16:th==='snow'?.22:.26;
    }
  }catch(_){}
}

function _fauHook(){
  if(FAU.hooked)return;FAU.hooked=1;

  // 1) Unit-class voice radio filters + live EW static burst + #183 sign-off squelches + #184 stress intensity
  if(typeof voPlayBuf==='function'){
    const _vp=voPlayBuf;
    voPlayBuf=function(buf,o,d,vol,rate,opts){
      const u=_fauUnit();
      if(u&&AU&&AU.ctx&&AU.vox){
        const jammed=_fauNearEnemyJam(u),c=AU.ctx,t0=c.currentTime,fac=_fauFac(),b=_fauBloc(fac);
        if(jammed)_fauNoise(AU.vox,t0,Math.min(.55,d*.6),'bandpass',1850,920,.055,1.2);
        // #184 Stress-adaptive intensity when damaged (<35% HP) or hit within last 4 s
        const stressed=(u.max>0&&u.hp/u.max<.35)||(typeof G!=='undefined'&&G&&G.t-(u.hitT||-99)<4);
        if(stressed)_fauNoise(AU.vox,t0,Math.min(.75,d*.85),'lowpass',360,140,.034,.9);
        // Subtle rate shift per unit class for authentic mic identity without extra graph leaks
        let r=rate||1;
        if(u.s){
          if(u.s.cls==='tank')r*=.94;
          else if(u.s.dom==='air')r*=1.05;
          else if(u.s.dom==='naval')r*=.92;
          else if(u.kind==='sniper')r*=.96;
        }
        if(stressed)r*=1.04;
        // #183 Faction-flavor radio sign-off squelch scheduled cleanly at clip end
        if(AU.voiceOn&&_fauCap(20)){
          const tEnd=t0+Math.max(.08,Math.min(2.5,d/Math.max(.5,r)))+.01;
          if(b==='RES'){_fauTone(AU.vox,tEnd,'square',1480,1480,.035,.018,.003);_fauNoise(AU.vox,tEnd+.032,.045,'highpass',2400,1500,.028,1.5);}
          else if(b==='EUR')_fauNoise(AU.vox,tEnd,.095,'bandpass',1650,920,.034,1.3);
          else if(b==='MEC'){_fauTone(AU.vox,tEnd,'triangle',1180,1560,.04,.022,.004);_fauTone(AU.vox,tEnd+.045,'triangle',1560,1180,.035,.018,.004);}
          else{_fauTone(AU.vox,tEnd,'sine',1760,1760,.028,.02,.003);_fauTone(AU.vox,tEnd+.034,'sine',1320,1320,.028,.018,.003);}
        }
        return _vp.call(this,buf,o,d,vol,r,opts);
      }
      return _vp.apply(this,arguments);
    };
  }

  // 2) Faction weapon / cannon EQ signatures + #181 autoloader vs manual tank reload clanks
  if(typeof sfxShot==='function'){
    const _ss=sfxShot;
    sfxShot=function(x,y,s){
      _ss.apply(this,arguments);
      if(typeof auOn!=='function'||!auOn()||!AU.sfxOn||!_fauCap(18))return;
      if(s<=5||Math.random()>.38)return;
      const sp=typeof spatial==='function'?spatial(x,y):null;if(!sp||sp.v<.14)return;
      const t=AU.ctx.currentTime,d=typeof bus==='function'?bus(sp,.9):AU.sfx;if(!d)return;
      const f=_fauFac(),b=_fauBloc(f);
      if(s>=12){
        // Heavy cannon metallic breech / muzzle thump tailored by bloc
        _fauTone(d,t,'triangle',b==='EUR'?132:b==='WST'?108:118,46,.16,.11*sp.v,.006);
        // #181 Zoomed-in autoloader whirr vs manual breech slam
        const now=performance.now();
        if(typeof cam!=='undefined'&&cam&&cam.dist<420&&now-(FAU.reloadT||0)>450){
          FAU.reloadT=now;
          const autoL=f==='RU'||f==='CN'||f==='UA'||f==='KP'||f==='FR'||f==='JP'||f==='KR';
          if(autoL){_fauTone(d,t+.36,'sawtooth',340,480,.19,.028*sp.v,.02);_fauNoise(d,t+.54,.04,'bandpass',1900,1100,.04*sp.v,2.5);}
          else{_fauNoise(d,t+.44,.065,'bandpass',1250,420,.055*sp.v,1.8);_fauTone(d,t+.45,'triangle',220,95,.07,.045*sp.v,.005);}
        }
      }else if(s>=6&&b==='RES'){
        // Crisp rocket rail hiss signature
        _fauNoise(d,t,.22,'bandpass',1500,3200,.06*sp.v,2.1);
      }
    };
  }

  // 3) Point-blank sub-bass punch + incoming shell rumble in sfxBoom
  if(typeof sfxBoom==='function'){
    const _sb=sfxBoom;
    sfxBoom=function(x,y,s,big){
      _sb.apply(this,arguments);
      if(typeof auOn!=='function'||!auOn()||!AU.sfxOn||!_fauCap(19))return;
      const sp=typeof spatial==='function'?spatial(x,y):null;if(!sp||sp.v<.22)return;
      if(big||s>=24){
        const dist=typeof cam!=='undefined'&&cam?Math.hypot(x-cam.x,y-cam.y):999;
        if(dist<320){
          const t=AU.ctx.currentTime,d=typeof bus==='function'?bus(sp,.8):AU.sfx;
          if(d)_fauTone(d,t,'sine',64,24,.55,.22*Math.min(1,sp.v),.008);
        }
      }
      if(typeof G!=='undefined'&&G&&G.ents){
        for(let i=0;i<G.ents.length;i++){const e=G.ents[i];if(e.isB&&!e.dead&&e.team===ME&&Math.hypot(e.x-x,e.y-y)<95){fauBaseAlarm(x,y);break;}}
      }
    };
  }

  // 4) Faction-era UI click texture (digital / mechanical / radio)
  if(typeof sfxUI==='function'){
    const _su=sfxUI;
    sfxUI=function(f){
      _su.apply(this,arguments);
      if(typeof auOn!=='function'||!auOn()||!AU.sfxOn||!AU.ctx)return;
      const t=AU.ctx.currentTime,d=AU.ui||AU.sfx;if(!d)return;
      const b=_fauBloc(_fauFac());
      if(b==='EUR')_fauNoise(d,t,.024,'bandpass',1200,700,.032,2.5);
      else if(b==='RES')_fauNoise(d,t,.032,'highpass',2600,1900,.028,1.5);
      else _fauTone(d,t,'sine',(f||880)*1.95,(f||880)*1.5,.028,.024,.003);
    };
  }

  // 5) Fanfare enrichment (victory / defeat / momentum)
  if(typeof sfxFanfare==='function'){
    const _sf=sfxFanfare;
    sfxFanfare=function(n){
      _sf.apply(this,arguments);
      if(n>=3)fauStinger('win');
      else if(n===2)fauStinger('mom');
    };
  }

  // 6) #188 Regional incoming strike sirens layered on sfxAlarm
  if(typeof sfxAlarm==='function'){
    const _sa=sfxAlarm;
    sfxAlarm=function(){
      _sa.apply(this,arguments);
      if(typeof auOn!=='function'||!auOn()||!AU.sfxOn||!AU.ctx||!_fauCap(20))return;
      const now=performance.now();if(now-(FAU.sirenT||0)<3000)return;FAU.sirenT=now;
      const t=AU.ctx.currentTime,d=AU.ui||AU.sfx;if(!d)return;
      const b=_fauBloc(_fauFac());
      if(b==='EUR'){_fauTone(d,t,'sawtooth',420,860,.45,.045,.04);_fauTone(d,t+.48,'sawtooth',860,420,.45,.042,.04);}
      else if(b==='RES'||b==='MEC'){for(let i=0;i<3;i++)_fauTone(d,t+i*.22,'triangle',980,740,.14,.045,.01);}
      else{for(let i=0;i<2;i++)_fauTone(d,t+i*.34,'sawtooth',680,560,.24,.04,.02);}
    };
  }

  // 7) Cooling-embers bed + terrain reverb + incoming whistle + #176 distinct engine audio families
  if(typeof droneAudio==='function'){
    const _da=droneAudio;
    droneAudio=function(dt){
      _da.apply(this,arguments);
      _fauSyncReverb();
      if(typeof G!=='undefined'&&G&&G.over&&AU&&AU.ctx&&AU.sfxOn&&!audioHeld()){
        const now=performance.now();
        if(now-FAU.emberT>3800){FAU.emberT=now;_fauNoise(AU.sfx,AU.ctx.currentTime,2.8,'lowpass',420,160,.028,.9);}
      }
      if(typeof G!=='undefined'&&G&&G.strikes&&G.strikes.length){
        for(let i=0;i<G.strikes.length;i++){const st=G.strikes[i];if(st&&st.t>0&&st.t<1.25&&st.t>.95){fauShellWhistle(st.x,st.y);break;}}
      }
      // #176 Distinct engine audio families when zoomed close to a moving selected ground vehicle
      if(typeof cam!=='undefined'&&cam&&cam.dist<420&&AU&&AU.ctx&&AU.sfxOn&&!audioHeld()&&_fauCap(16)){
        const now=performance.now();
        if(now-(FAU.engT||0)>560){
          const u=_fauUnit();
          if(u&&!u.isB&&u.s&&u.s.dom==='ground'&&u.s.cls!=='inf'&&u.mv&&G&&G.t-u.mv<.5){
            FAU.engT=now;
            const sp=typeof spatial==='function'?spatial(u.x,u.y):null;
            if(sp&&sp.v>.14){
              const t=AU.ctx.currentTime,d=typeof bus==='function'?bus(sp,.65):AU.sfx;
              const f=_fauFac(),b=_fauBloc(f);
              if(d){
                if(f==='US'&&u.s.cls==='tank'){_fauTone(d,t,'sine',480,530,.48,.018*sp.v,.08);_fauNoise(d,t,.46,'bandpass',900,1150,.018*sp.v,2.2);}
                else if(f==='RU'||f==='CN'||f==='UA'||f==='KP'){_fauTone(d,t,'sawtooth',62,68,.5,.024*sp.v,.08);_fauNoise(d,t,.46,'lowpass',240,180,.028*sp.v,1.1);}
                else if(b==='RES'&&/Technical/i.test(u.s.name||'')){_fauTone(d,t,'sawtooth',95,108,.44,.02*sp.v,.05);_fauNoise(d,t,.42,'bandpass',540,420,.02*sp.v,1.6);}
                else{_fauTone(d,t,'triangle',86,96,.48,.02*sp.v,.08);_fauNoise(d,t,.44,'bandpass',420,520,.018*sp.v,1.4);}
              }
            }
          }
        }
      }
    };
  }
}

_fauHook();

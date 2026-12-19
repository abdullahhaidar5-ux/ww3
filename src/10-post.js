/* ================= CINEMATIC POST-PROCESSING: HDR, bloom, grading, vignette ================= */
const POST={on:true,rt:null,bA:null,bB:null,bC:null,bD:null,quad:null,scn:null,cam:null,mBright:null,mBlur:null,mFinal:null,w:0,h:0,_aoRan:false};
const FSV=`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
function initPost(){try{
  POST.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);POST.scn=new THREE.Scene();POST.quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2),null);POST.quad.frustumCulled=false;POST.scn.add(POST.quad);
  // Bright pass (quarter resolution): 4 bilinear taps cover the whole 4x4 block of full-res pixels under each output pixel, each tap
  // thresholded on its own, then averaged. The old single centre tap hit or missed small sparks/muzzle flashes from frame to frame
  // (bloom shimmer/flicker while the camera scrolls); same average brightness, now stable. Cost: 3 extra taps at 1/16 of the pixels.
  POST.mBright=new THREE.ShaderMaterial({uniforms:{tex:{value:null},px:{value:new THREE.Vector2(1/1024,1/1024)}},vertexShader:FSV,depthTest:false,depthWrite:false,
    fragmentShader:`uniform sampler2D tex;uniform vec2 px;varying vec2 vUv;
      vec3 bq(vec2 uv){vec3 c=texture2D(tex,uv).rgb;if(!(c.r==c.r&&c.g==c.g&&c.b==c.b)||max(c.r,max(c.g,c.b))>1e4)c=vec3(0.);c=min(c,vec3(60.));float l=dot(c,vec3(.2126,.7152,.0722));float th=1.68,kn=1.05,rq=clamp(l-th+kn,0.,2.*kn);rq=rq*rq/(4.*kn+1e-4);float bw=max(rq,l-th)/max(l,1e-4);return c*min(bw,1.8);}
      void main(){gl_FragColor=vec4((bq(vUv+vec2(-px.x,-px.y))+bq(vUv+vec2(px.x,-px.y))+bq(vUv+vec2(-px.x,px.y))+bq(vUv+vec2(px.x,px.y)))*.25,1.);}`});
  POST.mBlur=new THREE.ShaderMaterial({uniforms:{tex:{value:null},dir:{value:new THREE.Vector2()},dep:{value:null},bilat:{value:0},nf:{value:new THREE.Vector2(40,9000)}},vertexShader:FSV,depthTest:false,depthWrite:false,
    fragmentShader:`uniform sampler2D tex,dep;uniform vec2 dir,nf;uniform float bilat;varying vec2 vUv;
      float lz(float d){return nf.x*nf.y/(nf.y-(nf.y-nf.x)*d);}
      void main(){if(bilat<.5){vec4 c=texture2D(tex,vUv)*.227;c+=texture2D(tex,vUv+dir*1.385)*.316;c+=texture2D(tex,vUv-dir*1.385)*.316;c+=texture2D(tex,vUv+dir*3.231)*.07;c+=texture2D(tex,vUv-dir*3.231)*.07;gl_FragColor=c;return;}
        float z0=lz(texture2D(dep,vUv).x),iz=1./max(16.,abs(z0)*.035);
        vec4 acc=texture2D(tex,vUv)*.227;float ws=.227;
        vec2 o1=dir*1.385,o2=dir*3.231;float d1,d2,d3,d4,w;
        d1=(lz(texture2D(dep,vUv+o1).x)-z0)*iz;w=.316/(1.+d1*d1);acc+=texture2D(tex,vUv+o1)*w;ws+=w;
        d2=(lz(texture2D(dep,vUv-o1).x)-z0)*iz;w=.316/(1.+d2*d2);acc+=texture2D(tex,vUv-o1)*w;ws+=w;
        d3=(lz(texture2D(dep,vUv+o2).x)-z0)*iz;w=.07/(1.+d3*d3);acc+=texture2D(tex,vUv+o2)*w;ws+=w;
        d4=(lz(texture2D(dep,vUv-o2).x)-z0)*iz;w=.07/(1.+d4*d4);acc+=texture2D(tex,vUv-o2)*w;ws+=w;
        gl_FragColor=acc/ws;}`});
  POST.mFinal=new THREE.ShaderMaterial({uniforms:{tex:{value:null},b1:{value:null},b2:{value:null},t:{value:0},flash:{value:0},res:{value:new THREE.Vector2(1,1)},expo:{value:1.0},gr:{value:new THREE.Vector3(1,1,1)},sat:{value:1},tg:{value:new THREE.Vector3(1,1,1)},tsat:{value:1},film:{value:0},vm:{value:0},hz:{value:new THREE.Vector3(.62,.5,.36)},uSun:{value:new THREE.Vector3(-.55,.65,-.35).normalize()},tanF:{value:new THREE.Vector2(1,1)},cw:{value:new THREE.Matrix4()},lkA:{value:new THREE.Vector4(1,0,0,1)},lkB:{value:new THREE.Vector4(1,1,1,1)},lkS:{value:new THREE.Vector3(1,1,1)},lkH:{value:new THREE.Vector3(1,1,1)},uBlast:{value:new THREE.Vector4(.5,.5,0,0)},uConc:{value:0},uSunUV:{value:new THREE.Vector3(.5,.8,0)}},vertexShader:FSV,depthTest:false,depthWrite:false,
    fragmentShader:`uniform sampler2D tex,b1,b2,ao;uniform float t,flash,expo,aoK,fogK,sat,tsat,film,vm,uConc,aaK;uniform vec3 gr,tg,hz,lkS,lkH,uSun,uSunUV;uniform vec4 lkA,lkB,uBlast;uniform vec2 res,tanF;uniform mat4 cw;varying vec2 vUv;
      vec3 aces(vec3 x){x=max(x,vec3(0.));float l=dot(x,vec3(.2126,.7152,.0722));float hi=clamp((l-1.1)/(l+3.6),0.,1.);x=mix(x,vec3(l),hi*.34);x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
      vec3 ton(vec3 x){vec3 y=max(x,vec3(0.));return y/(1.+y);}
      float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
      vec3 okc(vec3 c){return (c.r==c.r&&c.g==c.g&&c.b==c.b&&max(c.r,max(c.g,c.b))<1e4)?c:vec3(.5);}
      void main(){vec2 px=1./res;float asp=res.x/max(res.y,1.);
        vec2 buv=vUv;vec3 shockHi=vec3(0.);
        if(uBlast.w>.002){vec2 d=vUv-uBlast.xy;d.x*=asp;float dr=length(d)+1e-5;float band=exp(-pow((dr-uBlast.z)/.042,2.))*uBlast.w;buv=clamp(vUv-(d/vec2(asp,1.)/dr)*(band*.018),vec2(.001),vec2(.999));shockHi=vec3(1.15,.95,.74)*(band*.20);}
        vec3 c=okc(texture2D(tex,buv).rgb);
        if(uConc>.005){vec2 co=(buv-.5)*(uConc*.0045);c.r=mix(c.r,okc(texture2D(tex,clamp(buv+co,vec2(.001),vec2(.999))).rgb).r,.65);c.b=mix(c.b,okc(texture2D(tex,clamp(buv-co,vec2(.001),vec2(.999))).rgb).b,.65);}
        vec3 tc=ton(c),t0=ton(okc(texture2D(tex,buv+vec2(px.x,0.)).rgb)),t1=ton(okc(texture2D(tex,buv-vec2(px.x,0.)).rgb)),t2=ton(okc(texture2D(tex,buv+vec2(0.,px.y)).rgb)),t3=ton(okc(texture2D(tex,buv-vec2(0.,px.y)).rgb));
        float eA=0.;if(aaK>.002){float L0=dot(tc,vec3(.299,.587,.114)),Le=dot(t0,vec3(.299,.587,.114)),Lw=dot(t1,vec3(.299,.587,.114)),Ln=dot(t2,vec3(.299,.587,.114)),Ls=dot(t3,vec3(.299,.587,.114));
          float lMn=min(L0,min(min(Le,Lw),min(Ln,Ls))),lMx=max(L0,max(max(Le,Lw),max(Ln,Ls)));eA=aaK*smoothstep(0.,.06,(lMx-lMn)-max(.05,lMx*.14));
          if(eA>.002){vec2 dr=vec2(Ls-Ln,Le-Lw);float rd=max((Le+Lw+Ln+Ls)*.03125,.0078);dr=clamp(dr/(min(abs(dr.x),abs(dr.y))+rd),vec2(-4.),vec2(4.))*px;
            vec3 rA=(ton(okc(texture2D(tex,buv-dr*.1667).rgb))+ton(okc(texture2D(tex,buv+dr*.1667).rgb)))*.5;
            vec3 rB=rA*.5+(ton(okc(texture2D(tex,buv-dr*.5).rgb))+ton(okc(texture2D(tex,buv+dr*.5).rgb)))*.25;
            float lB=dot(rB,vec3(.299,.587,.114));vec3 na=min(mix(tc,(lB<lMn||lB>lMx)?rA:rB,eA),vec3(.996));c=na/(1.-na);tc=na;}}
        vec3 avg=(t0+t1+t2+t3)*.25,mn=min(tc,min(min(t0,t1),min(t2,t3))),mx=max(tc,max(max(t0,t1),max(t2,t3)));
        float lSpan=max(mx.g,max(mx.r,mx.b))-min(mn.g,min(mn.r,mn.b));
        float edgeDamp=(1.-eA)*(1.-smoothstep(.18,.45,lSpan)*.65);
        vec3 cas=clamp(tc+clamp((tc-avg)*(.68*lkA.w*edgeDamp),vec3(-.32),vec3(.32)),mix(mn,mn*.92,.65),mix(mx,mx*1.08,.65));
        c*=clamp(cas/max(tc,vec3(1e-4)),vec3(.68),vec3(1.45));c+=shockHi;
        float depA=0.;
        if(aoK>.005){vec4 oc4=texture2D(ao,buv);vec3 oc=oc4.rgb;depA=oc4.a;float aof=mix(1.,oc.r,aoK);c*=mix(vec3(.82,.88,.97),vec3(1.),aof)*aof*oc.g;
          float lf=dot(c,vec3(.2126,.7152,.0722));
          if(fogK>.005){float fgv=smoothstep(.05,.8,oc.b)*fogK;c=mix(c,mix(vec3(lf),c,.55)*vec3(.58,.57,.58),fgv*.9);}
          vec3 vRay=normalize((cw*vec4((buv*2.-1.)*tanF,-1.,0.)).xyz);float sDot=max(dot(vRay,uSun),1e-4);float sH=pow(sDot,3.5)*.65+pow(sDot,16.)*.55;vec3 hzC=mix(hz,hz*vec3(1.26,1.06,.82)+vec3(.28,.16,.05),clamp(sH*.72,0.,1.));c=mix(c,hzC*(.78+.42*lf),smoothstep(.36,1.,depA)*.32*lkB.z);}
        if(uSunUV.z>.01&&vm<.5){vec2 sd=(buv-uSunUV.xy)*vec2(asp,1.);float depK=.28+.72*smoothstep(.28,.95,depA);float sGlow=exp(-length(sd)*3.2)*depK;float anam=exp(-abs(buv.y-uSunUV.y)*46.)*exp(-abs(buv.x-uSunUV.x)*3.2)*(.4+.6*smoothstep(.2,1.,depA));c+=vec3(1.15,.84,.48)*(sGlow*.14+anam*.10)*uSunUV.z*lkB.y;}
        vec3 bl=lkB.w>.5?(okc(texture2D(b1,buv).rgb)*.75+okc(texture2D(b2,buv).rgb)*.9):(okc(texture2D(b1,buv).rgb)*1.65);bl=min(bl,vec3(8.));c+=bl*.38*lkB.y;
        c*=expo*gr*tg*(1.+flash*1.5);float Lr=dot(c,vec3(.2126,.7152,.0722));
        if(vm>1.5){float hot=smoothstep(1.3,3.4,Lr);float cool=.05+.2*pow(clamp(Lr*2.6,0.,1.),.6);float hh=max(cool,hot);c=vec3(hh);}
        else if(vm>.5){float v=1.-exp(-Lr*3.6-.05);c=vec3(.22,1.,.34)*v*1.15;}
        c=aces(c);
        float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat*tsat);
        if(vm<.5){
          float fireM=smoothstep(.12,.45,c.r-c.b)*smoothstep(.28,.82,c.r);
          float gEx=max(0.,c.g-max(c.r,c.b)*.96);c.g-=gEx*.11*(1.-fireM);
          vec3 bb=mix(c,vec3(l),.15*(1.-fireM*.8));bb=mix(bb,bb*bb*(3.-2.*bb),.55);c=mix(c,bb,.10);
          c*=(1.+.032*(1.-l)*l*4.);
          c*=mix(vec3(.935,.978,1.045),vec3(1.035,1.006,.958),smoothstep(.06,.60,l));
          c=clamp(c+vec3(.036,.012,-.008)*fireM,0.,1.);
          c=mix(c,c*c*(3.-2.*c),.07);}
        if(film>0.){float fl=dot(c,vec3(.299,.587,.114));c=mix(vec3(fl),c,.9);c=mix(c*vec3(.95,.99,1.05),c*vec3(1.05,1.01,.94),smoothstep(.2,.7,fl));c=clamp((c-.5)*1.02+.5,0.,1.);}
        c=pow(max(c,vec3(0.)),vec3(1./2.2));
        vec2 q=vUv-.5;c*=1.-dot(q,q)*(.75*lkA.x+uConc*.45);
        {float lk=dot(c,vec3(.299,.587,.114));c=(c-.5)*lkB.x+.5;c*=mix(lkS,lkH,smoothstep(.1,.8,lk));vec2 q3=q*vec2(res.x/res.y,1.);c*=1.-lkA.z*smoothstep(.5,.95,length(q3))*(.55+.45*sin(vUv.y*res.y*1.6));}
        c+=(h(vUv*res+t*61.)-.5)*(.012+lkA.y+.07*step(.5,vm)*step(vm,1.5));
        if(vm>1.5){float g=dot(c,vec3(.333));c=vec3(g)+vec3(-.01,-.005,.015)*(1.-g);c=clamp((c-.08)*1.25,0.,1.);}
        else if(vm>.5){vec2 q2=(vUv-.5)*vec2(res.x/res.y,1.);float ring=smoothstep(.62,.9,length(q2));c*=1.-ring*.85;c*=.94+.06*sin(vUv.y*res.y*1.2);}
        gl_FragColor=vec4(clamp(c,0.,1.),1.);}`});
  POST.mAO=new THREE.ShaderMaterial({uniforms:{dep:{value:null},near:{value:10},far:{value:9000},tanF:{value:new THREE.Vector2(1,1)},res:{value:new THREE.Vector2(1,1)},rad:{value:12.5},pm:{value:1},cw:{value:new THREE.Matrix4()},tt:{value:0},fogT:{value:null},mapS:{value:new THREE.Vector2(1,1)},cloudK:{value:1},aoN:{value:10}},vertexShader:FSV,depthTest:false,depthWrite:false,
    fragmentShader:`uniform sampler2D dep;uniform float near,far,rad,pm,tt,cloudK,aoN;uniform mat4 cw;uniform vec2 tanF,res,mapS;uniform sampler2D fogT;varying vec2 vUv;
      float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
      void main(){float d0=texture2D(dep,vUv).x;if(d0>=.99999){gl_FragColor=vec4(1.,1.,0.,0.);return;}
        float nf=near*far,fn=far-near,z0=nf/(fn*d0-far);vec3 P=vec3((vUv*2.-1.)*tanF*(-z0),z0);vec3 N=normalize(cross(dFdx(P),dFdy(P)));
        float negZ=-P.z,rpx=clamp(rad*pm/negZ,2.5,21.);vec2 stepUV=rpx/res;float rad2=rad*rad,bias=.0006*negZ,invN=1./aoN;
        float a0=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283185;float ao=0.;
        const mat2 ga=mat2(-.73736888,.67549029,-.67549029,-.73736888);vec2 dir=vec2(cos(a0),sin(a0));
        for(int i=0;i<14;i++){float fi=float(i);if(fi>=aoN)break;float u=(fi+.5)*invN;float r=mix(u,sqrt(u),.35);vec2 uv=vUv+dir*(r*stepUV);dir=ga*dir;
          float zd=nf/(fn*texture2D(dep,uv).x-far);vec3 v=vec3((uv*2.-1.)*tanF*(-zd),zd)-P;float dd=dot(v,v);ao+=max(0.,dot(N,v)-bias)/(dd+rad2*.055)*smoothstep(rad2*2.6,0.,dd);}
        ao=pow(clamp(1.-ao*rad*2.15*invN,1e-4,1.),1.55);
        vec3 W3=(cw*vec4(P,1.)).xyz;vec2 fu=vec2(W3.x/mapS.x,1.-W3.z/mapS.y);float fg=(fu.x<0.||fu.x>1.||fu.y<0.||fu.y>1.)?1.:texture2D(fogT,fu).r;vec2 w=W3.xz*.00032+vec2(tt*.004,tt*.0016);float n=vn(w)*.75+vn(w*2.1+3.1)*.25;float cl=1.-.15*cloudK*smoothstep(.3,.95,n);
        gl_FragColor=vec4(ao,cl,fg,clamp((negZ/2500.)*(1.12-clamp(W3.y/260.,0.,.42)),0.,1.));}`});
  POST.ovr=new THREE.MeshBasicMaterial({colorWrite:false});
  POST.mFinal.uniforms.ao={value:null};POST.mFinal.uniforms.aaK={value:1};POST.mFinal.uniforms.aoK={value:.65};POST.mFinal.uniforms.fogK={value:0};
  return true;}catch(e){POST.on=false;return false;}}
const POST_FX={bx:.5,by:.5,br:0,bs:0,bt:0,bd:.65,conc:0,_lt:0};
function postBlast(wx,wy,wr,str){if(typeof CAM==='undefined'||!CAM||typeof TMP==='undefined')return;const gh=typeof groundH==='function'?groundH(wx,wy):0;TMP.set(wx,gh,wy).project(CAM);if(TMP.z>1)return;const u=TMP.x*.5+.5,v=TMP.y*.5+.5;if(u<-.25||u>1.25||v<-.25||v>1.25)return;const s=Math.min(1,Math.max(.12,str||.5)),cur=POST_FX.bs*Math.max(0,1-POST_FX.bt/Math.max(.1,POST_FX.bd));if(s>=cur*.55){POST_FX.bx=u;POST_FX.by=v;POST_FX.bt=0;POST_FX.bd=Math.max(.45,Math.min(.9,wr/260));POST_FX.bs=s;}}
function postConc(a){POST_FX.conc=Math.min(1,Math.max(POST_FX.conc,a||0));}
function sizePost(){const w=Math.max(2,Math.floor(VW*dpr)),h=Math.max(2,Math.floor(VH*dpr));
  const wgl2=R3.capabilities.isWebGL2!==false,isLow=typeof SET!=='undefined'&&SET&&SET.gfx==='low',isUltra=typeof SET!=='undefined'&&SET&&SET.gfx==='ultra';
  const ms=wgl2?(QUAL.lv>=2||isLow?0:(isUltra&&QUAL.lv===0?4:2)):0;
  if(w===POST.w&&h===POST.h&&POST.rt&&POST.ms===ms)return;POST.w=w;POST.h=h;POST.ms=ms;
  for(const k of ['rt','bA','bB','bC','bD','dRT','aA','aB'])if(POST[k])POST[k].dispose();
  const opt={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:true};
  // edge smoothing: 2 samples on Auto/High/Ultra, 0 on Low/Med (r138+ renderTarget samples)
  POST.rt=new THREE.WebGLRenderTarget(w,h,ms?Object.assign({samples:ms},opt):opt);
  const s={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};
  POST.dRT=new THREE.WebGLRenderTarget(w>>1,h>>1,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,depthBuffer:true});POST.dRT.depthTexture=new THREE.DepthTexture(w>>1,h>>1);POST.dRT.depthTexture.type=THREE.UnsignedIntType;
  const s2={minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false};POST.aA=new THREE.WebGLRenderTarget(w>>1,h>>1,s2);POST.aB=new THREE.WebGLRenderTarget(w>>1,h>>1,s2);
  POST.bA=new THREE.WebGLRenderTarget(w>>2,h>>2,s);POST.bB=new THREE.WebGLRenderTarget(w>>2,h>>2,s);POST.bC=new THREE.WebGLRenderTarget(w>>3,h>>3,s);POST.bD=new THREE.WebGLRenderTarget(w>>3,h>>3,s);}
// LOOK PRESETS (looktest, 2026-11-14): view only. ?look=a|b|c picks one of three looks for the same battle: A = today (nothing changes),
// B = cinematic (warm low sun, deeper shadows, haze, stronger bloom, vignette), C = drone feed (cool, desaturated, contrast, sharp, grain,
// sensor edges). `wx` overrides the battle-conditions row (04-gfx applyWeather, only when time of day is off); the rest are final-pass
// numbers: v = vignette x, g = extra grain, e = edge-scanline strength, sh = sharpen x, k = contrast, bl = bloom x, hz = distance haze x,
// s/h = shadow/highlight tint. Same single post chain, same passes: one shader, a few multiplies.
const LOOKP={a:{n:'Today',wx:null,v:.75,g:0,e:0,sh:1,k:1,bl:1,hz:1,s:[1,1,1],h:[1,1,1]},
  b:{n:'Cinematic',wx:{sun:'#ffebd2',si:2.92,off:[-920,820,-540],sky:'#9ec2eb',gnd:'#877258',hi:.90,fog:'#ccbba0',fn:1750,ff:6600,expo:1.17,sr:1.8,hor:[.94,.85,.70],zen:[.28,.49,.80],gr:[1.02,1,.96],sat:1,amb:[1.03,1.01,.97]},v:.36,g:.0035,e:0,sh:1.22,k:1.06,bl:.76,hz:.58,s:[.965,.985,1.03],h:[1.03,1.01,.965]},
  c:{n:'Drone feed',wx:{sun:'#f4f7ff',si:2.65,off:[-650,1000,-450],sky:'#a2b8d6',gnd:'#6e7278',hi:1.25,fog:'#b5bec8',fn:1700,ff:6400,expo:1.12,sr:1.5,hor:[.7,.77,.85],zen:[.34,.5,.76],gr:[.95,1,1.06],sat:.65,amb:[.96,1,1.06]},v:1.1,g:.032,e:.22,sh:2.2,k:1.12,bl:.65,hz:.5,s:[.95,1,1.05],h:[1,1.01,1.02]}};
let LOOKK='b';try{const q=(new URLSearchParams(location.search).get('look')||'b').toLowerCase();if(LOOKP[q])LOOKK=q;}catch(e){}
function lookW(w){const L=LOOKP[LOOKK];if(!L||!L.wx||(typeof WXI!=='undefined'&&WXI!==0)||(typeof G!=='undefined'&&G&&G.todM))return w;return Object.assign({},w,L.wx);}
function lookPost(F){const L=LOOKP[LOOKK]||LOOKP.a;F.lkA.value.set(L.v,L.g,L.e,L.sh);F.lkB.value.set(L.k,L.bl,L.hz,1);F.lkS.value.set(L.s[0],L.s[1],L.s[2]);F.lkH.value.set(L.h[0],L.h[1],L.h[2]);}
// Theatre colour grade (purely visual): desert maps run warm and dusty, snow maps cold and a little desaturated,
// green maps neutral with a blue-grey distance haze; a dusk battle pushes everything toward red. Multiplies on top of
// the battle-conditions grade set by applyWeather (04-gfx). The haze colour is used by the distance haze (AO pass).
const TGRADE={desert:{tg:[1.04,1,.90],s:1.08,hz:[.72,.60,.44]},green:{tg:[.99,1.01,.98],s:1.02,hz:[.52,.58,.62]},snow:{tg:[.95,.99,1.06],s:.92,hz:[.60,.68,.78]}};
function postGrade(F){const th=(typeof G!=='undefined'&&G&&G.map&&G.map.theme)||'desert',T=TGRADE[th]||TGRADE.desert,dusk=typeof WXI!=='undefined'&&WXI===3,nite=typeof WXI!=='undefined'&&WXI===4;
  F.tg.value.set(T.tg[0]*(dusk?1.08:nite?.88:1),T.tg[1]*(dusk?.92:nite?.94:1),T.tg[2]*(dusk?.88:nite?1.12:1));F.tsat.value=nite?T.s*.82:T.s;
  if(dusk)F.hz.value.set(T.hz[0]*.5+.31,T.hz[1]*.5+.18,T.hz[2]*.5+.15);else if(nite)F.hz.value.set(.17*(.75+.35*T.hz[0]),.19*(.75+.35*T.hz[1]),.27*(.75+.35*T.hz[2]));else F.hz.value.set(T.hz[0],T.hz[1],T.hz[2]);}
// Stable shadows: the sun's shadow box follows the camera, which made shadow edges crawl and shimmer as the view
// scrolled or zoomed. Snap the box to whole shadow-map texels (in the light's own frame) and its size to 1/8-octave
// steps, so a still shadow stays still while the camera moves. Only moves the light; nothing else reads it.
const _shR=new THREE.Vector3(),_shU=new THREE.Vector3(),_shD=new THREE.Vector3(),_shO=new THREE.Vector3();
function shadowSnap(){if(typeof SUN==='undefined'||!SUN||!SUN.castShadow)return;const sc=SUN.shadow.camera,ms=SUN.shadow.mapSize.x||2048;
  const hq=Math.pow(2,Math.ceil(Math.log2(Math.max(1,sc.right))*8-1e-9)/8);
  const tp=SUN.target.position;_shD.subVectors(SUN.position,tp);const sunDist=_shD.length();if(sunDist<1e-3)return;_shD.multiplyScalar(1/sunDist);
  const nNear=Math.max(10,Math.floor((sunDist-hq-340)/64)*64),nFar=Math.max(nNear+720,Math.ceil((sunDist+hq+340)/64)*64);
  if(sc.right!==hq||sc.near!==nNear||sc.far!==nFar){sc.left=-hq;sc.right=hq;sc.top=hq;sc.bottom=-hq;sc.near=nNear;sc.far=nFar;sc.updateProjectionMatrix();}
  _shR.set(0,1,0).cross(_shD);if(_shR.lengthSq()<1e-6)return;_shR.normalize();_shU.crossVectors(_shD,_shR);
  const ts=2*hq/ms,a=tp.dot(_shR),b=tp.dot(_shU);SUN.shadow.bias=-Math.min(.00062,Math.max(.00028,.22/Math.max(400,nFar-nNear)));SUN.shadow.normalBias=Math.max(.42,Math.min(1.85,ts*.75));_shO.copy(_shR).multiplyScalar(Math.round(a/ts)*ts-a).addScaledVector(_shU,Math.round(b/ts)*ts-b);
  SUN.position.add(_shO);tp.add(_shO);SUN.updateMatrixWorld();SUN.target.updateMatrixWorld();}
// Shadow map refresh: the shadow pass redraws every shadow caster (~2000 in a big battle) and is the biggest single cost of a frame.
// On phones, and whenever the frame-rate governor has already lowered the picture or frames run under ~45 FPS, it is redrawn every
// other frame (a 1/60 s old shadow is not visible; the light, map and matrix stay consistent with each other). PCs at full speed redraw every frame.
/* Medium (effect level 1) with a camera that has not moved for two frames also redraws the shadow every other frame (smoothaudit big, PACK looks 2026-11-18): the light and map stay put, only moving units' shadows are a frame old */
const _shCam={m:new Float32Array(16),still:0};
function camStill(){try{const e=CAM.matrixWorld.elements,m=_shCam.m;let same=true;for(let i=0;i<16;i++){if(Math.abs(e[i]-m[i])>1e-4){same=false;}m[i]=e[i];}_shCam.still=same?_shCam.still+1:0;}catch(e){_shCam.still=0;}return _shCam.still>=2;}
let _shN=0;function shadowDue(){_shN++;let lite=false,stagger=false,still=false,lowStill=false,pausedStill=false;try{still=camStill();pausedStill=!!(typeof G!=='undefined'&&G&&G.paused&&still&&_shN>=4);const lv=fxLv();lowStill=still&&_shN>=4&&(lv>=3||(typeof SET!=='undefined'&&SET&&SET.gfx==='low'));lite=(typeof GFX_PHONE!=='undefined'&&GFX_PHONE)||lv>=2||QUAL.fps<45||(fxLv()>=1&&still);stagger=POST._aoRan&&(lv>=1||QUAL.fps<55)&&!(typeof SET!=='undefined'&&SET&&SET.gfx==='ultra'&&!POST.phone);}catch(e){}if(pausedStill)return (_shN&7)===0&&!POST._aoRan;if(lowStill)return (_shN%3)===0&&!POST._aoRan;return (!lite&&!stagger)||(((_shN&1)===0)&&!POST._aoRan)||_shN<4;}
function softP(on){for(const P of [PN_,PA_]){if(!P)continue;const u=P.m.uniforms;u.soft.value=on?1:0;if(typeof SCN!=='undefined'&&SCN&&SCN.fog){if(u.fogC)u.fogC.value.copy(SCN.fog.color);if(u.fogNF)u.fogNF.value.set(SCN.fog.near,SCN.fog.far);}if(on){u.dep.value=POST.dRT.depthTexture;u.sres.value.set(POST.w,POST.h);u.nf.value.set(CAM.near,CAM.far);}}}
// Ambient occlusion needs a second full pass over the scene (depth). A fast machine at full detail does it every frame; as soon as the
// machine is struggling (under 50 FPS, or the frame-rate governor has lowered effects) it is redrawn every other frame and the
// previous result is reused (a 1/60 s old soft shadow in the corners is not visible). View only. (speedS 2026-11-11)
let _aoN=0,_aoRT=null;
function aoDue(){_aoN++;if(_aoRT!==POST.dRT){_aoRT=POST.dRT;_aoN=0;return true;}if(typeof G!=='undefined'&&G&&G.paused&&_shCam.still>=2&&_aoN>=2)return (_aoN&7)===0;let lite=false,ultra=false;try{lite=fxLv()>=1||QUAL.fps<50;ultra=typeof SET!=='undefined'&&SET&&SET.gfx==='ultra'&&!POST.phone;}catch(e){}return (ultra&&!lite)||(_aoN<2)||((_shN&1)===0&&((!lite&&_shCam.still<2)||(_shN&2)===0));}
function pass(mat,target){POST.quad.material=mat;R3.setRenderTarget(target);const ac=R3.autoClear;R3.autoClear=false;try{R3.render(POST.scn,POST.cam);}finally{R3.autoClear=ac;}}
// Maintained hide-set for the AO depth pre-pass (replaces every-frame SCN.traverseVisible(_aoSkip)):
// tracked when added/removed on SCN (plus WORLD / RIGB batches), pruning detached entries lazily.
const _aoSet=new Set(),_aoHid=[];let _aoScn=null;
function _aoSkipTest(o){const m=o.material;return !!(o.userData.noDepth||o.isPoints||o.isLine||o.isSprite||(m&&(Array.isArray(m)?m[0].transparent:m.transparent)));}
function aoTrack(root){if(!root||(typeof SOLB!=='undefined'&&root===SOLB.root))return;root.traverse(o=>{if(_aoSkipTest(o))_aoSet.add(o);});}
function aoUntrack(root){if(!root)return;root.traverse(o=>{_aoSet.delete(o);});}
function aoHook(){if(typeof SCN==='undefined'||!SCN||SCN.__aoH)return;if(_aoScn!==SCN){_aoSet.clear();_aoScn=SCN;}
  const add0=SCN.add,rem0=SCN.remove;
  SCN.add=function(...objs){const r=add0.apply(this,objs);for(const o of objs)if(o)aoTrack(o);return r;};
  SCN.remove=function(...objs){for(const o of objs)if(o)aoUntrack(o);return rem0.apply(this,objs);};
  SCN.__aoH=1;aoTrack(SCN);}
function _blur(src,dst,w,h,x,y,bilat){const u=POST.mBlur.uniforms;u.tex.value=src.texture;u.dir.value.set(x/w,y/h);if(u.bilat){u.bilat.value=bilat?1:0;if(bilat){u.dep.value=POST.dRT.depthTexture;u.nf.value.set(CAM.near,CAM.far);}}pass(POST.mBlur,dst);}
function renderPost(){aoHook();SCN.updateMatrixWorld();SCN.matrixWorldAutoUpdate=false;if(typeof SOLB!=='undefined')SOLB.stamp++;if(typeof decalUpdate==='function')decalUpdate();try{renderPost0();}finally{SCN.matrixWorldAutoUpdate=true;}}
function renderPost0(){POST._aoRan=false;if(!POST.on||!POST.mFinal){softP(false);const shDue=shadowDue();if(shDue)shadowSnap();R3.setRenderTarget(null);R3.shadowMap.needsUpdate=shDue;R3.render(SCN,CAM);return;}
  sizePost();if(typeof visionTick==='function')try{visionTick(0);}catch(e){}
  const nowP=performance.now(),nowS=nowP*.001,ty=Math.tan(CAM.fov*.00872664626);
  const fogWas=FOGM?FOGM.visible:false;let postFog=false;
  const lv=fxLv(),aoLow=typeof SET!=='undefined'&&SET&&SET.gfx==='low',isUltra=typeof SET!=='undefined'&&SET&&SET.gfx==='ultra'&&!POST.phone;
  if(POST.mAO&&POST.aoOn!==false&&!aoLow&&!(POST.aoLv!=null&&lv>=POST.aoLv)){if(FOGM&&FOGT){postFog=fogWas;FOGM.visible=false;}if(aoDue()){POST._aoRan=true;_aoHid.length=0;if(typeof SOLB!=='undefined'&&SOLB.root&&SOLB.root.visible){SOLB.root.visible=false;_aoHid.push(SOLB.root);}
      for(const o of _aoSet){let q=o;while(q.parent)q=q.parent;if(q!==SCN){_aoSet.delete(o);continue;}if(o.visible){o.visible=false;_aoHid.push(o);}}
      SCN.overrideMaterial=POST.ovr;R3.setRenderTarget(POST.dRT);R3.render(SCN,CAM);SCN.overrideMaterial=null;if(typeof solbAO==='function')solbAO();for(let i=0;i<_aoHid.length;i++)_aoHid[i].visible=true;_aoHid.length=0;
      const A=POST.mAO.uniforms;A.dep.value=POST.dRT.depthTexture;A.near.value=CAM.near;A.far.value=CAM.far;A.tanF.value.set(ty*CAM.aspect,ty);A.res.value.set(POST.dRT.width,POST.dRT.height);A.pm.value=POST.dRT.height/(2*ty);A.cw.value.copy(CAM.matrixWorld);A.tt.value=nowS;A.fogT.value=FOGT;A.cloudK.value=POST.cloud??1;A.mapS.value.set(MAPW,MAPH);if(A.aoN)A.aoN.value=isUltra&&lv===0?14:lv===0?10:8;
      pass(POST.mAO,POST.aA);_blur(POST.aA,POST.aB,POST.aA.width,POST.aA.height,1,0,1);_blur(POST.aB,POST.aA,POST.aB.width,POST.aB.height,0,1,1);}POST.mFinal.uniforms.fogK.value=postFog?1:0;
    POST.mFinal.uniforms.ao.value=POST.aA.texture;POST.mFinal.uniforms.aoK.value=.65;softP(true);}else if(POST.mFinal.uniforms.ao){softP(false);POST.mFinal.uniforms.aoK.value=0;POST.mFinal.uniforms.fogK.value=0;POST.mFinal.uniforms.ao.value=POST.bA.texture;}
  const shDue=shadowDue();if(shDue)shadowSnap();R3.setRenderTarget(POST.rt);R3.shadowMap.needsUpdate=shDue;R3.render(SCN,CAM);if(FOGM)FOGM.visible=fogWas;
  POST.mBright.uniforms.tex.value=POST.rt.texture;POST.mBright.uniforms.px.value.set(1/POST.w,1/POST.h);pass(POST.mBright,POST.bA);
  _blur(POST.bA,POST.bB,POST.bA.width,POST.bA.height,1,0);_blur(POST.bB,POST.bA,POST.bB.width,POST.bB.height,0,1);
  const hiBloom=!aoLow&&lv<3;
  if(hiBloom){_blur(POST.bA,POST.bC,POST.bA.width,POST.bA.height,.5,.5);
  _blur(POST.bC,POST.bD,POST.bC.width,POST.bC.height,1.5,0);_blur(POST.bD,POST.bC,POST.bD.width,POST.bD.height,0,1.5);}
  const F=POST.mFinal.uniforms;F.tex.value=POST.rt.texture;F.b1.value=POST.bA.texture;F.b2.value=hiBloom?POST.bC.texture:POST.bA.texture;F.t.value=nowS%100;F.flash.value=flash;F.film.value=(!POST.phone&&lv>=3)?1:0;if(typeof WXSUN!=='undefined'&&WXSUN&&WXSUN.value&&F.uSun)F.uSun.value.copy(WXSUN.value);if(typeof CAM!=='undefined'&&CAM&&F.cw){F.cw.value.copy(CAM.matrixWorld);F.tanF.value.set(ty*CAM.aspect,ty);}
  {const pdt=Math.min(.05,Math.max(.001,(nowP-(POST_FX._lt||nowP))*.001));POST_FX._lt=nowP;
   if(POST_FX.bs>.005){POST_FX.bt+=pdt;const q=POST_FX.bt/Math.max(.1,POST_FX.bd);if(q>=1){POST_FX.bs=0;F.uBlast.value.set(.5,.5,0,0);}else F.uBlast.value.set(POST_FX.bx,POST_FX.by,q*.52,POST_FX.bs*(1-q)*(1-q));}else F.uBlast.value.w=0;
   if(POST_FX.conc>.001)POST_FX.conc=Math.max(0,POST_FX.conc*Math.exp(-pdt*4.5));F.uConc.value=POST_FX.conc;
   if(typeof CAM!=='undefined'&&CAM&&typeof WXSUN!=='undefined'&&WXSUN&&WXSUN.value){const ce=CAM.matrixWorld.elements,sv=WXSUN.value,fd=-(ce[8]*sv.x+ce[9]*sv.y+ce[10]*sv.z);
    if(fd>.08){TMP.copy(CAM.position).addScaledVector(sv,4000).project(CAM);const vk=(typeof WXI!=='undefined'&&WXI===4)?.14:(typeof WXI!=='undefined'&&WXI===2)?.22:1;F.uSunUV.value.set(TMP.x*.5+.5,TMP.y*.5+.5,TMP.z<1?Math.max(0,Math.min(1,(fd-.08)/.65))*vk:0);}else F.uSunUV.value.z=0;}}
  postGrade(F);lookPost(F);F.lkB.value.w=hiBloom?1:0;/* edge smoothing in the final pass: full where the scene has no multisampling (Medium/Low, or Auto under load), half on top of 2x MSAA, off with 4x */F.aaK.value=POST.ms>=4?0:POST.ms>=2?.5:1;F.res.value.set(POST.w,POST.h);pass(POST.mFinal,null);}


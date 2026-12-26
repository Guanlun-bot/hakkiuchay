// {% raw %}
/* ================= 雨天的宅院：屋簷滴水、地面積水、撐傘 =================
   雨有多大是 WX.rain（04-zhiliao.js，照臺北天氣或選單裡選的），落下的雨絲、雨聲和雷也在那裡。這裡是雨落下以後的事：
     屋簷   每一片滴水（EAVE_DRIPS，10-eaves-windows-beds.js）往下滴，雨越大滴得越密，雨停後還會滴幾分鐘
     積水   只在屋簷滴水線以內（簷下是乾的），雨下久了慢慢滿、停了慢慢乾；水面有雨點的圈，映著院子
     撐傘   走進雨裡就撐開，回到簷下就收起來；兩手都有東西的人改戴斗笠
   滴水、水花、水圈都在顯示卡上算，一格各畫一次。水面映的是院子裡拍好的一張全景（PROBE），一次只重拍一面，五秒一面，畫面慢的時候不重拍。 */
const RAINY=(()=>{
  const V=THREE.Vector3, sm=THREE.MathUtils.smoothstep, lerp=THREE.MathUtils.lerp, ease=(a,b,dt,s)=>a+(b-a)*(1-Math.exp(-dt/s));
  const U={uT:{value:0},uRain:{value:0},uPh:{value:0},uT0:{value:3},uAct:{value:0},uLit:{value:new THREE.Color()},uWind:{value:new THREE.Vector2()}};
  let level=0, drip=0, start=false;
  // under the open sky: inside the drip line of a court, or out beyond the house
  const inR=(x,z,R)=>x>R[0]&&x<R[1]&&z>R[2]&&z<R[3], COURTS=[[-4.2,4.2,5.6,14],[15.4,23.8,5.6,14],[35,46.9,5.6,14]], HOUSE_R=[-15.5,46.9,-5.7,25.3], sky=(x,z)=>COURTS.some(R=>inR(x,z,R))||!inR(x,z,HOUSE_R);
  const add=m=>{ m.frustumCulled=false; m.raycast=()=>{}; m.visible=false; scene.add(m); ZL_DYN.push(m); return m; };

  // ------------------------------------------------------------ 屋簷滴水
  const DK=4, N=EAVE_DRIPS.length*DK, aS=new Float32Array(N*4), aK=new Float32Array(N*3); { const R=rnd(4242); EAVE_DRIPS.forEach((d,i)=>{ const s=R(), a=R(); for(let k=0;k<DK;k++){ const j=i*DK+k; aS.set([d[0]+(R()-.5)*.02,d[1],d[2]+(R()-.5)*.02,d[3]],j*4); aK.set([s+k/DK+(R()-.5)*.12,.75+.5*s,a],j*3); } }); }
  const inst=(P,I)=>{ const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(P),3)); g.setIndex(I); g.setAttribute('aS',new THREE.InstancedBufferAttribute(aS,4)); g.setAttribute('aK',new THREE.InstancedBufferAttribute(aK,3)); g.instanceCount=N; return g; };
  // each drop: hangs and swells on the tip of the tile, falls, and is a splash in the first moment of its next round
  const DROP=`attribute vec4 aS; attribute vec3 aK; uniform float uPh,uT0,uAct; uniform vec2 uWind; varying float vA; varying vec2 vC;
    float H,TF,PER,AT; void cyc(){ H=max(.05,aS.y-aS.w); TF=sqrt(H/4.9); PER=${DK}.*uT0/aK.y; AT=fract(uPh*aK.y+aK.x)*PER; }
    const vec4 NONE=vec4(2.,2.,2.,1.);\n`;
  const FRAG=body=>`uniform vec3 uLit; varying float vA; varying vec2 vC; void main(){ ${body} gl_FragColor=vec4(uLit,a); if(a<.01) discard; #include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`.replace('discard; #','discard;\n#');
  const smat=(vs,fs)=>new THREE.ShaderMaterial({uniforms:U,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:THREE.DoubleSide});
  const drops=add(new THREE.Mesh(inst([-1,0,0, 1,0,0, 1,1,0, -1,1,0],[0,1,2,0,2,3]),smat(DROP+`void main(){ cyc(); vC=position.xy; float s=AT-(PER-TF); if(aK.z>uAct){ gl_Position=NONE; return; }
      vec3 p=aS.xyz; float len=.016, w=.006; vA=.8; if(s>0.){ float v=9.8*s; p.y-=4.9*s*s; len=min(.02+v*.042,.32); w=.0062; p.xz+=uWind*s*s*.12; vA=.85; } else { float q=smoothstep(-.7,0.,s); len*=.3+q; w*=.3+q; if(s<-.7){ gl_Position=NONE; return; } p.y-=len*.6; }
      vec3 c=cameraPosition-p; float d=length(c); if(d>60.){ gl_Position=NONE; return; } float k=max(1.,d*.0011/w); w*=k; vA*=mix(1.,1./k,.4); vec3 r=normalize(vec3(c.z,0.,-c.x)); p+=r*position.x*w; p.y=max(aS.w,p.y+position.y*len);
      gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,FRAG('float a=vA*(1.-vC.x*vC.x)*smoothstep(0.,.25,vC.y)*(1.-smoothstep(.55,1.,vC.y));'))));
  drops.renderOrder=6;
  const SP=[], SI=[]; for(let q=0;q<5;q++){ for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]) SP.push(a,b,q); SI.push(q*4,q*4+1,q*4+2,q*4,q*4+2,q*4+3); }   // part 0 the ring on the ground, 1–4 the specks thrown up
  const splash=add(new THREE.Mesh(inst(SP,SI),smat(DROP+`varying float vQ; void main(){ cyc(); vC=position.xy; vQ=position.z; float s=AT/.3; vec3 p=vec3(aS.x,aS.w+.02,aS.z); p.xz+=uWind*TF*TF*.12; float d=distance(cameraPosition,p); if(aK.z>uAct||s>1.||d>24.){ gl_Position=NONE; return; }
      vA=(1.-s)*(1.-smoothstep(14.,24.,d)); if(vQ<.5){ float r=.018+.085*sqrt(s); p.xz+=position.xy*r; vA*=.7; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }
      else { float a=vQ*1.57+aK.x*40., h=.05+.04*fract(aK.x*17.+vQ*.37); p.xz+=vec2(cos(a),sin(a))*(.015+.07*s); p.y+=h*4.*s*(1.-s); vA*=.95; vec4 e=viewMatrix*vec4(p,1.); e.xy+=position.xy*max(.006,d*.0011); gl_Position=projectionMatrix*e; } }`,
    'varying float vQ; '+FRAG('float q=length(vC), a=vA*(vQ<.5?smoothstep(.62,.85,q)*(1.-smoothstep(.88,1.,q)):1.-smoothstep(.5,1.,q));'))));
  splash.renderOrder=6;

  // ------------------------------------------------------------ 院子的全景：水面映的就是它
  const PROBE=[{x:-.2,y:1.25,z:9.8,near:[-7,7,2,17]},{x:19.6,y:1.6,z:9.8,near:[13,27,2,18]},{x:47.2,y:1.4,z:9.8,near:[32,60,-6,26]}], FACES=[0,1,2,4,5], hide=[];
  // 全景用主畫面的著色器畫（isXRRenderTarget 讓 three.js 照主畫面的色調輸出，水面的著色器再換回來）：不然屋裡每種材質都要另外編一份，第一次下雨畫面會停好幾秒。
  // 太小、看不出來的東西（角度不到 SMALL）不畫進去
  const SMALL=.035, _sp=new THREE.Sphere(), see0=THREE.Frustum.prototype.intersectsObject; let eye=null;
  THREE.Frustum.prototype.intersectsObject=function(o){ if(eye&&o.name!=='batch'){ const b=o.boundingSphere||(o.geometry&&(o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere))); if(b&&b.radius>=0){ _sp.copy(b).applyMatrix4(o.matrixWorld); if(_sp.radius<SMALL*_sp.center.distanceTo(eye)) return false; } } return see0.call(this,o); };
  const DBK=new Set(DOOR_BLOCKS.map(b=>b.key)), doors=P=>{ let k=''; for(const b of DOOR_BLOCKS) if(inR(b.x0,b.z0,P.near)) k+=DOORS[b.key]&&DOORS[b.key].k>.5?1:0; if(P===PROBE[0]) for(const b in DOORS) if(!DBK.has(b)) k+=DOORS[b].k>.5?1:0; return k; };   // 哪幾扇門開著：燈光從門裡照出來，水面看得到
  function shoot(P){ if(!P.rt){ P.rt=new THREE.WebGLCubeRenderTarget(256,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter,colorSpace:renderer.outputColorSpace}); P.cc=new THREE.CubeCamera(.1,400,P.rt); P.cc.position.set(P.x,P.y,P.z); P.cc.coordinateSystem=renderer.coordinateSystem; P.cc.updateCoordinateSystem(); P.cc.updateMatrixWorld(true); P.f=0; P.n=0; }
    hide.length=0; for(const o of [drops,splash,...PUD.map(p=>p.m),...(WX.fx||[]),typeof WORLD_RAIN!=='undefined'?WORLD_RAIN.points:null]) if(o&&o.visible){ o.visible=false; hide.push(o); }
    const was=renderer.getRenderTarget(), sh=renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate=false;
    try{ renderer.setRenderTarget(P.rt,FACES[P.f]); P.rt.isXRRenderTarget=true; eye=P.cc.position; renderer.clear(); renderer.render(scene,P.cc.children[FACES[P.f]]); }finally{ eye=null; P.rt.isXRRenderTarget=false; renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate=sh; for(const o of hide) o.visible=true; }
    P.f=(P.f+1)%FACES.length; P.n++; P.at=performance.now(); P.sky=SKY_DAY+WX.cloud; P.sig=doors(P); if(P.q>0) P.q--; if(P.n===FACES.length) for(const p of PUD) if(p.P===P) p.m.material.uniforms.uEnv.value=P.rt.texture; }

  // ------------------------------------------------------------ 積水
  const noiseT=(()=>{ const S=256, d=new Uint8Array(S*S*4), R=rnd(91), G=[4,8,16,32,64].map(n=>({n,v:Array.from({length:n*n},()=>R())})), at=(g,x,y)=>{ const X=x*g.n/S, Y=y*g.n/S, i=Math.floor(X), j=Math.floor(Y), f=X-i, h=Y-j, u=f*f*(3-2*f), v=h*h*(3-2*h), q=(a,b)=>g.v[(b%g.n)*g.n+a%g.n]; return lerp(lerp(q(i,j),q(i+1,j),u),lerp(q(i,j+1),q(i+1,j+1),u),v); };
    for(let y=0;y<S;y++) for(let x=0;x<S;x++){ let a=0,w=.5; for(const g of G){ a+=w*at(g,x,y); w*=.5; } d.set([Math.round(Math.max(0,Math.min(1,(a/.97-.5)*1.9+.5))*255),0,0,255],(y*S+x)*4); } const t=new THREE.DataTexture(d,S,S); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.magFilter=THREE.LinearFilter; t.minFilter=THREE.LinearMipmapLinearFilter; t.generateMipmaps=true; t.needsUpdate=true; return t; })();
  // o: open (up to two rectangles of open sky, x0 x1 z0 z1), box (the walls the picture is thrown onto), P its probe, fill (how readily it stands), dark (how much the wet ground darkens), gut (more water under the drip line), sea (all water: the pond)
  function water(geo,o){ const none=[1e4,1e4,1e4,1e4], u={...U,uLevel:{value:0},uNoise:{value:noiseT},uEnv:{value:null},uOn:{value:0},uSky:{value:new THREE.Color()},uA:{value:new THREE.Vector4(...o.open[0])},uB:{value:new THREE.Vector4(...(o.open[1]||none))},uC0:{value:new V(o.box[0],0,o.box[2])},uC1:{value:new V(o.box[1],o.box[4]||3.6,o.box[3])},uP:{value:new V(o.P.x,o.P.y,o.P.z)},uFill:{value:o.fill},uDark:{value:o.dark},uGut:{value:o.gut?1:0},uSea:{value:o.sea?1:0}};
    const m=new THREE.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
      vertexShader:'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader:`varying vec3 vW; uniform float uT,uRain,uLevel,uOn,uFill,uDark,uGut,uSea; uniform sampler2D uNoise; uniform samplerCube uEnv; uniform vec4 uA,uB; uniform vec3 uC0,uC1,uP,uSky;
        float inside(vec4 r,vec2 p){ vec2 a=min(p-r.xz,r.yw-p); return min(a.x,a.y); }
        vec3 h3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
        vec2 ring(vec2 p,float s,float o){ vec2 c=floor(p/s), f=fract(p/s)-.5; vec3 h=h3(c+o); float t=uT*(1.1+h.z*.5)+h.x*7., n=floor(t), a=t-n; vec3 k=h3(c+o+n*17.3); if(k.z>uRain*1.05+.05) return vec2(0.); f-=(k.xy-.5)*.42; float d=length(f), r=a*.32, w=(d-r)*34.; return f/max(d,.001)*sin(w)*exp(-w*w*.12)*(1.-a)*(1.-smoothstep(.2,.3,d)); }
        // from the colours of the screen back to light: the sRGB curve, then ACES the other way round
        vec3 light(vec3 c){ c=mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c)); c=clamp(mat3(.64304,.0592687,.00596195,.311187,.931437,.063929,.0457755,.00929507,.930118)*c,0.,.96);
          vec3 A=1.-.983729*c, B=.0245786-.432951*c, C=-.000090537-.238081*c; c=(sqrt(max(B*B-4.*A*C,0.))-B)/(2.*A);
          return max(mat3(1.76474,-.147028,-.0363365,-.67577,1.16026,-.162436,-.0889699,-.0132319,1.19877)*c,0.)*.6/toneMappingExposure; }
        void main(){ vec2 p=vW.xz; float a=inside(uA,p), b=inside(uB,p), e=max(a,b), n=texture2D(uNoise,p*.17).r, n2=texture2D(uNoise,p*.61+.37).r;
          float open=uSea>.5?1.:smoothstep(-.12,.12,e+(n2-.5)*.4+(n-.5)*.2), hgt=n*.8+n2*.2, a2=a+(n-.5)*.35-.08, gut=uGut*exp(-a2*a2*24.);
          float lv=uLevel*uFill+gut*uLevel*.22, wtr=uSea>.5?1.:smoothstep(1.-lv-.0,1.-lv+.07,hgt)*open*smoothstep(.02,.12,uLevel);
          vec3 v=normalize(vW-cameraPosition); float dist=distance(vW,cameraPosition), fl=1./(1.+dist*dist*.012);
          vec2 g=(ring(p,.24,0.)+ring(p+.11,.37,51.)+ring(p*mat2(.8,.6,-.6,.8),.3,97.))*step(.01,uRain);
          vec3 N=normalize(vec3(g.x*.34*fl+(n2-.5)*.012,1.,g.y*.34*fl)), R=reflect(v,N); R.y=abs(R.y)+.001;
          // thrown onto the walls of the court, then seen from where the picture was taken
          vec3 t=max((uC0-vW)/R,(uC1-vW)/R); float k=min(t.x,t.z); vec3 hit=vW+R*k; vec3 dir=hit.y>uC1.y?normalize(R+ (vW-uP)*vec3(.03,0.,.03)):hit-uP;
          vec3 refl=mix(uSky,light(textureLod(uEnv,dir,.6+dist*.03).rgb),uOn); float F=.05+.95*pow(1.-max(dot(-v,N),0.),3.6);
          float dk=uDark*open*smoothstep(0.,.25,uLevel)*(.75+.5*n2), al=mix(dk,min(.72,dk+.3),wtr); if(uSea>.5){ al=0.; F*=.35*min(1.,length(g)*2.2); }
          float glint=min(1.,length(g)*fl)*.10*uSea; gl_FragColor=vec4(refl*F*wtr+uSky*glint,0.); #TM
          gl_FragColor.a=al; if(max(al,max(gl_FragColor.r,gl_FragColor.b))<.004) discard; }`.replace('#TM','\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n') });
    const w=add(new THREE.Mesh(geo,m)); w.renderOrder=-1; return {m:w,P:o.P,k:o.k||1}; }
  const flat=(x0,x1,z0,z1,y)=>{ const g=new THREE.PlaneGeometry(x1-x0,z1-z0); g.rotateX(-Math.PI/2); g.translate((x0+x1)/2,y,(z0+z1)/2); return g; }, F=[35.02,48.24,5.62,13.98], G=[48.24,53.2,-4.2,23.8];
  const PUD=[ water(flat(-5.5,5.5,4.4,15.2,-.004),{open:[[-4.18,4.18,5.62,13.98]],box:[-5.5,5.5,4.3,15.3],P:PROBE[0],fill:.5,dark:.3,gut:true}),
    water(flat(33.7,46.84,4.3,15.3,-.004),{open:[F],box:[33.7,53.2,4.3,15.3],P:PROBE[2],fill:.3,dark:.2,gut:true}),
    water(flat(46.84,53.15,-4.2,23.8,.0),{open:[G,F],box:[33.7,53.2,-4.3,23.9,1.6],P:PROBE[2],fill:.5,dark:.3}) ];
  { const SL=window.__SLABS||[], gs=SL.map(([x,z,a,b,y])=>flat(x-a+.05,x+a-.05,z-b+.05,z+b-.05,y+.016)); if(gs.length) PUD.push(water(mergeGeos(gs),{open:[[15.42,23.78,5.62,13.98]],box:[14,25.2,4.3,15.3],P:PROBE[1],fill:.45,dark:.3})); }
  if(window.__PONDW){ const w=window.__PONDW, q=water(w.geometry,{open:[[0,1,0,1]],box:[14,25.2,4.3,15.3],P:PROBE[1],fill:0,dark:0,sea:true}); w.updateMatrixWorld(); q.m.position.copy(w.position); q.m.position.y+=.012; q.m.rotation.copy(w.rotation); q.sea=true; q.m.renderOrder=5; PUD.push(q); }

  // ------------------------------------------------------------ 雨傘與斗笠
  const TINT={yu:0x5b2f3c,xu:0x1f242c,chun:0x2f4a3e,shui:0x4a5240,huo:0x26324a,cai:0x23262c,li:0x8a6a63,he:0x4f7a78,fu:0xc9952f,lai:0x2f5d8a,wu:0x6b6156,nga:0x5a2a30,ngb:0x26324a,ngc:0x1f242c,ngd:0x3b3a3c,nge:0x6b7480,afu:0x2c3540}, RIB=8, MATS=new Map();
  // 現代的八骨直傘：黑色鋼骨、彎把。一把兩個網格（傘面、傘柄連傘骨），傘面同色的共用材質
  const RA=.54, canopyG=(()=>{ const P=[], C=[], I=[], M=5, S=4, W=RIB*S+1; for(let j=0;j<=M;j++) for(let i=0;i<W;i++){ const u=j/M, q=(i%S)/S, sag=Math.sin(q*Math.PI), a=i/(RIB*S)*Math.PI*2, r=RA*Math.sin(u*1.25)/Math.sin(1.25)*(1-.055*sag*u*u), y=.235*(Math.cos(u*1.25)-Math.cos(1.25))/(1-Math.cos(1.25))-.012*sag*u, k=i%S?1:.72; P.push(Math.cos(a)*r,y,Math.sin(a)*r); C.push(k,k,k); }
    for(let j=0;j<M;j++) for(let i=0;i<W-1;i++){ const q=j*W+i; I.push(q,q+1,q+W,q+1,q+W+1,q+W); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); g.computeVertexNormals(); return g; })();
  const GRIP=0x1b1a19, STEEL=0x3a3c40, crook=(k,x,y,z,w=1)=>{ const L=[]; for(let i=0;i<=8;i++){ const a=i/8*Math.PI; L.push([x+w*(.032-.032*Math.cos(a)),y-w*.04*Math.sin(a),z]); } L.push([x+w*.064,y+w*.022,z]); k.tube([[x,y+w*.13,z],...L],.0125,GRIP,GRIP,8,1,0); }, CY=new THREE.CylinderGeometry(1,1,1,8);
  const stickG=(()=>{ const k=DISH.maker(17); k.put(CY,STEEL,0,.53,0,.0065,.98,.0065,0,0,0,null,null,0); k.put(CY,STEEL,0,1.085,0,.005,.07,.005,0,0,0,null,null,0); crook(k,0,-.07,0); return k.done(); })();
  const strutG=(()=>{ const k=DISH.maker(18); k.put(CY,STEEL,0,.02,0,.014,.03,.014,0,0,0,null,null,0); for(let i=0;i<RIB;i++){ const a=i/RIB*Math.PI*2, c=Math.cos(a), s=Math.sin(a); k.tube([[c*.012,.02,s*.012],[c*.27,.165,s*.27]],.0028,STEEL,STEEL,3,1,0); } return k.done(); })();
  const vm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}), quiet=o=>o.traverse(c=>{ c.raycast=()=>{}; c.frustumCulled=true; });
  const hatG=(()=>{ const k=DISH.maker(19); k.sheet(33,6,(u,v)=>{ const a=u*Math.PI*2, r=.25*v; return [Math.cos(a)*r,.15*Math.pow(1-v,1.15),Math.sin(a)*r]; },(u,v)=>new THREE.Color((Math.floor(u*32)+Math.floor(v*6))%2?0xc9a868:0xb8955a),true); return k.done(); })();
  const grow=(u,want,dt)=>{ u.k=Math.max(0,Math.min(1,u.k+(want?dt*2.6:-dt*3.2))); const k=sm(u.k,0,1); u.g.visible=u.k>.02; u.top.scale.set(.08+.92*k,1+1.6*(1-k),.08+.92*k); };
  const cloth=tint=>{ let m=MATS.get(tint); if(!m){ MATS.set(tint,m=vm.clone()); m.color.setHex(tint); m.emissive=m.color; m.emissiveIntensity=.1; m.roughness=.5; } return m; };
  function makeBrolly(tint){ const g=new THREE.Group(), top=new THREE.Group(); top.position.y=.83; top.add(new THREE.Mesh(canopyG,cloth(tint)),new THREE.Mesh(strutG,vm)); g.add(new THREE.Mesh(stickG,vm),top); quiet(g); g.visible=false; return {g,top,k:0}; }
  function brolly(n){ if(n.umb) return n.umb; const u=makeBrolly(TINT[n.id]||0x26324a); n.g.userData.parts.U.add(u.g); return n.umb=u; }
  function strawHat(n){ if(n.rhat) return n.rhat; const h=new THREE.Mesh(hatG,vm); quiet(h); h.position.set(0,.085,.005); h.rotation.x=-.06; h.visible=false; n.g.userData.parts.head.add(h); return n.rhat=h; }
  const one=n=>!!n.held&&!HOLD_TWO[n.held];   // a thing in the right hand only: the umbrella goes to the left
  const full=n=>!!(n.held&&!one(n)||n.propK||n.pushing||n.carry&&n.carry!=='kam1'||n.act!=='walk'&&n.act!=='idle'&&n.act!=='chat'&&n.act!=='sit'&&n.act!=='kamlift'&&NHAND_ACT[n.act]||n.toolG&&n.toolG.visible&&n.act!=='walk');
  const h0=handsOf; handsOf=function(n,o,w,go,talking,posed){ h0(n,o,w,go,talking,posed); if(n.umb&&n.umb.k>.02&&!n.lie){ const low=n.act==='kamlift'?.12:0; handTo(n,n.umbS?0:1,{p:[.15,1.12+low,-.27],n:[-1,0,0],g:[-.1,-.05,-1],sh:'grip',grip:true,pole:[.7,-1,.1]}); }
    if(n.carry==='kam1') handTo(n,0,{p:[.17,1.1,-.31],n:[-.1,1,0],g:[-.15,0,-1],sh:'under',pole:[.35,-1,.35]}); else if(n.act==='kamlift') handTo(n,0,{p:[.16,.62,-.52],n:[-.4,.8,0],g:[-.2,-.7,-.7],sh:'cup'}); };
  function brollies(dt){ const wet=raining(); for(const id in NPC){ const n=NPC[id]; const out=wet&&n.g.visible&&!n.lie&&!n.away&&!n.pose&&!n.seated&&sky(n.x,n.z), f=out&&full(n), want=out&&!f;
      if(n.umb||want){ const u=brolly(n); if(want||u.k>0){ grow(u,want,dt); if(u.k<.1) n.umbS=one(n); const s=n.umbS?-1:1; u.g.position.set(s*.15,1.12+(n.act==='kamlift'?.12:0),-.27); u.g.rotation.set(.2,0,s*.12); } }
      if((f||n.rhat)&&n.id!=='shui'){   /* 來哥 has a straw hat on already */ const h=strawHat(n), on=!!f; if(h.visible!==on) h.visible=on; } }
    // 訪客（自己從背後看也有；坐在院子裡一樣撐著），還有戲裡從外面來的阿福
    for(const [,o] of others) avBrolly(o.av,num(o.p.fy)>0,dt,wet); if(ME.av) avBrolly(ME.av,ME.fly,dt,wet);
    const f=window.__AFU, d=typeof DOBJ!=='undefined'&&DOBJ.afu; if(f&&d&&(f.umb||wet&&d.at)){ const n=f.umbN||(f.umbN={id:'afu',g:f}), u=brolly(n); f.umb=u; grow(u,wet&&!!d.at&&sky(d.g.position.x,d.g.position.z),dt); u.g.position.set(.15,1.12,-.27); u.g.rotation.set(.2,0,.12); if(u.k>.02){ const P=f.userData.parts; P.arms[1].rotation.set(.45,0,.05); P.elbows[1].rotation.x=1.45; } else P0(f); } }
  const P0=f=>{ const P=f.userData.parts; P.arms[1].rotation.set(.1,0,.09); P.elbows[1].rotation.x=.24; };
  const VT=[0x26324a,0x1f242c,0x5b2f3c,0x2f4a3e,0x6b7480,0x2f5d8a,0xc9952f]; let vt=0;
  function avBrolly(av,fly,dt,wet){ const p=av.g.position, want=wet&&av.g.visible&&!fly&&av.P&&sky(p.x,p.z)&&Math.hypot(p.x-20,p.z-10)<70; if(!av.umb&&!want) return; if(!av.umb) av.umb=makeBrolly(VT[vt++%VT.length]); const u=av.umb; if(u.g.parent!==av.P.F) av.P.F.add(u.g); grow(u,want,dt); const s=av.P.brolly?1:-1; u.g.position.set(s*.15,1.12,-.27); u.g.rotation.set(.2,0,s*.12); }
  const pose0F=poseFigure; poseFigure=function(av,st,want,dt){ if(av.umb&&av.umb.k>.02&&!st.fp) st.umb=av.umb.k; return pose0F(av,st,want,dt); };

  // ------------------------------------------------------------ 傘桶：放在門外簷下，裡面插著收好的傘。不會動，進門前併進大網格（19y-batch.js）
  const BIN=[[1.45,4.72],[24.78,11.2],[34.05,11.2],[40.65,4.72]];   // 學鳩齋門邊、過廳的前後門、飯廳門邊
  { const k=DISH.maker(23), tube=new THREE.CylinderGeometry(1,.9,1,24,1,true), rim=new THREE.TorusGeometry(1,.045,6,24), disc=new THREE.CircleGeometry(1,24), B=0x34373b; k.put(tube,B,0,.25,0,.13,.5,.13,0,0,0,null,null,0); k.put(rim,0x8d9095,0,.5,0,.13,.13,.13,Math.PI/2,0,0,null,null,0); k.put(disc,0x17181a,0,.012,0,.117,.117,.117,-Math.PI/2,0,0,null,null,0);
    const cone=new THREE.CylinderGeometry(1,.42,1,8,3), Q=new THREE.Quaternion(), E=new THREE.Euler(), v=new V(), n=new V();
    for(const [x,z,lx,lz,c,yaw] of [[.05,.03,.10,.05,0x26324a,.4],[-.05,.045,-.11,.07,0x5b2f3c,2.6],[.0,-.055,.02,-.12,0x1f242c,4.4],[-.035,-.02,-.13,-.05,0xc9952f,3.5]]){ const i0=k.P.length; k.put(cone,c,0,.4,0,.031,.56,.031,0,0,0,null,null,.04); k.put(CY,STEEL,0,.07,0,.005,.14,.005,0,0,0,null,null,0); k.put(CY,c,0,.6,0,.0335,.022,.0335,0,0,0,null,null,.3); k.put(CY,STEEL,0,.7,0,.0065,.08,.0065,0,0,0,null,null,0);
      const L=[]; for(let i=0;i<=8;i++){ const a=i/8*Math.PI; L.push([.032-.032*Math.cos(a),.80+.04*Math.sin(a),0]); } k.tube([[0,.69,0],...L,[.064,.775,0]],.0125,GRIP,GRIP,8,1,0);
      Q.setFromEuler(E.set(lz,yaw,-lx,'XZY')); for(let i=i0;i<k.P.length;i+=3){ v.set(k.P[i],k.P[i+1],k.P[i+2]).applyQuaternion(Q); n.set(k.N[i],k.N[i+1],k.N[i+2]).applyQuaternion(Q); k.P[i]=v.x+x*.75; k.P[i+1]=v.y+.012; k.P[i+2]=v.z+z*.75; k.N[i]=n.x; k.N[i+1]=n.y; k.N[i+2]=n.z; } }
    const G=k.done(); BIN.forEach(([x,z],i)=>{ const m=new THREE.Mesh(G,vm); m.position.set(x,floorY(x,z),z); m.rotation.y=i*1.9; m.castShadow=true; m.raycast=()=>{}; scene.add(m); OB(x-.13,x+.13,z-.13,z+.13); }); }

  // ------------------------------------------------------------ every frame
  const cS=new THREE.Color(); let shot=0;
  ZL_ANIM.push(dt=>{ const r=WX.rain, t=performance.now()/1000; if(!start&&WX.init){ start=true; level=r>.05?Math.min(1,.45+r*.6):0; drip=r; }
    if(r>.05) level=ease(level,Math.min(1,.45+r*.6),dt,55); else level=Math.max(0,level-dt/420); drip=r>drip?ease(drip,r,dt,6):ease(drip,r,dt,70);
    const plan=VIEW.mode==='plan', on=!plan&&drip>.02; brollies(dt);
    drops.visible=splash.visible=on; if(on){ U.uT0.value=lerp(3.2,.2,Math.pow(Math.min(1,drip),.3)); U.uPh.value+=dt/(DK*U.uT0.value); U.uAct.value=Math.min(1,.12+drip*1.5); U.uWind.value.set(Math.cos(WIND.dir),Math.sin(WIND.dir)).multiplyScalar(WIND.speed*.3); }
    U.uT.value=t; U.uRain.value=r; const k=.16+.62*SKY_DAY; cS.copy(skyHorizon).lerp(U.uLit.value.setRGB(1,1,1),.45).multiplyScalar(k); U.uLit.value.copy(cS);
    for(const p of PUD){ const u=p.m.material.uniforms, v=!plan&&(p.sea?r>.02:level>.01); p.m.visible=v; if(!v) continue; u.uLevel.value=level; u.uSky.value.copy(skyHorizon); u.uOn.value=u.uEnv.value?Math.min(1,u.uOn.value+dt):0; }
    // one side of the picture at a time: quickly the first time, then a side every five seconds, and none while the picture is slow
    if(level>.02&&!plan&&window.__entered&&(shot-=dt)<0){ const P=PROBE.find(p=>inR(ME.x,ME.z,p.near)); if(P&&P.at&&!P.q&&(performance.now()-P.at>60000||performance.now()-P.at>1500&&P.sig!==doors(P)&&performance.now()-(P.all||0)>15000||Math.abs(P.sky-SKY_DAY-WX.cloud)>.12)){ P.q=FACES.length; P.all=performance.now(); }   /* back after a while, a door has opened or shut, or the sky has turned: all sides quickly */ if(!P) shot=.5; else if(!P.q&&P.n>=FACES.length&&typeof FPS!=='undefined'&&QUALITY.mode!=='best'&&(QUALITY.mode==='light'||FPS.v<50)) shot=10; else { shoot(P); shot=P.n<FACES.length||P.q?.25:5; } } });
  return {sky,PROBE,PUD,get level(){ return level; },set level(v){ level=v; },brolly}; })();

/* ================= 下雨收柑仔 =================
   柑仔在外面時下起雨，鴻師和離得近、手上沒事的兩個人撐傘出去，一人夾一個端進灶腳；雨停一分鐘後，離收的時間還早就再端出去。
   端進去的記在 FRONTYARD.IN（18p-yard.js 的 isOut 會看），哪個時間該在外面仍然照作息。字在後台 kam.rain、kam.dry。 */
{ for(const [k,v] of [['kam.rain',['下雨了，柑仔快收進來！','雨來了！來兩個人，幫我收柑仔。']],['kam.dry',['雨停了，柑仔再端出去曬。','天開了，趁還有日頭，再曬一下。']]]) if(!NPC_TXT[k]) NPC_TXT[k]=v;
  const Y=FRONTYARD, IN=Y.IN, SPOT=Y.SPOT, crew=new Map(), claim=new Set(), PICK=['huo','li','cai','he','lai','fu','shui']; let mode=null, dry=1e9, chk=0;
  const free=n=>{ if(!n) return false; const k=n.task; if(/柑仔$/.test(k||'')) n.task=null; const ok=canAct(n)&&!(n.pose&&n.look); n.task=k; return ok; };
  const tray=n=>{ if(!n.kam1){ const m=n.kam1=new THREE.Mesh(Y.MESH[0].geometry,Y.MESH[0].material); m.raycast=()=>{}; m.position.set(-.2,1.135,-.52); m.visible=false; n.g.userData.parts.U.add(m); } return n.kam1; };
  const hold=(n,i)=>{ n.carry='kam1'; const m=tray(n); m.geometry=Y.MESH[i].geometry; m.visible=true; }, drop=n=>{ if(n.carry==='kam1') n.carry=null; if(n.kam1) n.kam1.visible=false; };
  const act=(n,a,ms,then)=>{ n.act=a; n.busyUntil=Date.now()+ms; n.next=()=>then(n); };
  const jobs=()=>SPOT.map((_,i)=>i).filter(i=>Y.base(i)&&!claim.has(i)&&(mode==='in'?!IN.has(i):IN.has(i)));
  function done(n){ const c=crew.get(n.id); if(!c) return; crew.delete(n.id); if(c.i!=null){ claim.delete(c.i); if(n.carry==='kam1'||c.up) IN[mode==='out'&&!c.up?'delete':'add'](c.i); } drop(n); castFree(n); }
  function go(n){ const c=crew.get(n.id); if(!c) return; const L=jobs(); if(!L.length) return done(n); const i=L.sort((a,b)=>Math.hypot(SPOT[a].at.x-n.x,SPOT[a].at.z-n.z)-Math.hypot(SPOT[b].at.x-n.x,SPOT[b].at.z-n.z))[0], s=SPOT[i]; claim.add(i); c.i=i; c.up=false; c.t=Date.now();
    const end=()=>{ claim.delete(i); c.i=null; c.up=false; go(n); };
    if(mode==='in') npcGo(n,s.at,()=>{ npcPlace(n,s.at); npcFace(n,s.f); act(n,'kamlift',1500,()=>{ IN.add(i); c.up=true; hold(n,i); npcGo(n,NP.kitchenIn,()=>{ drop(n); act(n,'unload',1100,end); }); }); });
    else npcGo(n,NP.kitchenIn,()=>{ act(n,'load',1200,()=>{ c.up=true; hold(n,i); npcGo(n,s.at,()=>{ npcPlace(n,s.at); npcFace(n,s.f); drop(n); act(n,'kamlift',1200,()=>{ IN.delete(i); end(); }); }); }); }); }
  function call(want){ mode=want; const L=PICK.map(id=>NPC[id]).filter(free).sort((a,b)=>(a.id==='huo'?-99:0)-(b.id==='huo'?-99:0)+Math.hypot(a.x-46,a.z-6)-Math.hypot(b.x-46,b.z-6)).slice(0,3); L.forEach((n,k)=>{ if(n.seated&&typeof mealStand==='function') mealStand(n); castTake(n); n.pace=want==='in'?1.75:1.2; crew.set(n.id,{i:null,up:false,t:Date.now()}); act(n,'idle',200+k*700,go); }); if(L.length&&near(L[0],24)) npcSay(L[0].id,npcLine(want==='in'?'kam.rain':'kam.dry')); }
  const pose0=window.__chorePose; window.__chorePose=(n,o)=>{ if(n.act!=='kamlift') return pose0(n,o); o.lean=.6; o.headX=.2; o.y=-.5; return true; };
  ZL_ANIM.push(dt=>{ if((chk-=dt)>0) return; chk=.3; const wet=raining(); dry=wet?0:dry+.3; if(!window.__entered){ if(wet) SPOT.forEach((_,i)=>IN.add(i)); return; }
    const due=SPOT.some((_,i)=>Y.base(i));
    for(const [id,c] of [...crew]){ const n=NPC[id]; if(castLost(id)||Date.now()-c.t>120000){ done(n); continue; } if(n.act==='idle'&&n.busyUntil===Infinity) go(n); }   // called away, or lost on the way
    if(!due){ if(!crew.size) IN.clear(); return; }
    if(wet&&mode==='out'&&crew.size) for(const id of [...crew.keys()]) done(NPC[id]);   // it rains again
    if(crew.size) return; claim.clear();
    if(wet){ SPOT.forEach((_,i)=>{ if(!Y.base(i)) IN.add(i); }); if(SPOT.some((_,i)=>!IN.has(i))) call('in'); }
    else if(IN.size&&dry>60){ const e=(OPLAN.huo||[]).find(e=>e.k==='收柑仔'); if(e&&taipeiNow().min<e.a-20) call('out'); } });
}
// {% endraw %}

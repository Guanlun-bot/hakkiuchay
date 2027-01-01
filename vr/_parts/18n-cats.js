// {% raw %}
/* ================= 宅裡的貓 =================
   六隻：橘貓、虎斑、黑貓、賓士、黑尾白貓、三花。身體是同一張網格（vr/cat.bin，由 tools/make-cat.mjs 算出來），花色、毛和體型在著色器裡，一隻貓身體只畫一次。
   毛：幾萬根真的細毛（instancing），載入時照皮膚的面積撒下去；每根有自己的長短、方向、顏色，會一撮一撮靠在一起。走遠就減根數、加粗，再遠只剩身體那張網格。
   姿勢：pose 是一串數字（骨盆、頸根、頭、四隻腳掌、尾巴），兩個姿勢之間直接內插；脊椎是一條曲線，腿由腳掌的位置反推，所以腳會留在地上。
   座標：貓自己的前方是 +z、上方是 +y、+x 是牠的左邊；站著肩高約 25 公分。說明文字在後台 texts 的 cat1–cat6。沒有叫聲。
   同房的人看到同一群貓：由一台電腦替牠們拿主意，其他人照著畫（07c-creatures.js）。 */
/* FURRED 是有毛的四腳動物共用的做法：不給參數就是貓；黑狗的身形、花色、姿勢寫在 18na-dog.js 的 DOG_SPEC（骨架的節數和順序一樣）。 */
const FURRED=(SPEC={})=>{
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, D=Math.PI/180;
  const FEW=LITE?.15:POCKET?.4:1, HAIR=64000*FEW, NB=32, HS=SPEC.HS||1.09, EYE=SPEC.EYE||[.0186,.2946,.2106], LID=SPEC.LID||{x:.0192,y:.2952,c:.9888,s:.1494,w:.0078,u:.0057,l:.0062,R:.0101,z:.196,o:.0065}, G1=v=>Number.isInteger(v)?v+'.':String(v), KEY=SPEC.key||'';   // 毛的根數、骨頭數、頭放大、眼珠位置（make-cat.mjs 的 EYE 是眼睛開口的位置）
  // eye 虹膜、nose 鼻頭、wh 鬍鬚、fat 胖瘦、size 大小
  const KIND=SPEC.KIND||[
    {key:'cat1',eye:'#a06c2c',nose:'#b98274',wh:'#f4efe6',fat:.0075,size:1.06},   // 橘貓
    {key:'cat2',eye:'#7f8146',nose:'#8a5a50',wh:'#efeae0',fat:.0015,size:1.0},    // 虎斑
    {key:'cat3',eye:'#a9782a',nose:'#262123',wh:'#3a3739',fat:0,size:.98},        // 黑貓
    {key:'cat4',eye:'#838546',nose:'#d08a84',wh:'#f4f1ea',fat:.004,size:1.02},    // 賓士
    {key:'cat5',eye:'#a07c3c',nose:'#dc958c',wh:'#f7f4ee',fat:.001,size:.98},     // 黑尾白貓
    {key:'cat6',eye:'#8f7a3c',nose:'#cf8277',wh:'#f4f1ea',fat:.002,size:.95}];    // 三花

  const NOISE=`
    float ch(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
    float cn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z); }
    vec3 cs(float r,float g,float b){ return pow(vec3(r,g,b),vec3(2.2)); }`;
  const COAT=NOISE+(SPEC.COAT||`
    // 虎斑的條紋：身上直條、背中線、腿上橫紋、尾巴一圈圈、額頭的 M
    float tabby(vec3 p,float head,float leg,float tl){ float ax=abs(p.x), n=cn(p*26.), n2=cn(p*vec3(70.,34.,90.)+7.);
      float s=sin((p.z+(n-.5)*.030+(p.y-.2)*.22)*6.2832/.0335); float b=smoothstep(.10,.62,s+(n2-.5)*1.1)*smoothstep(.130,.165,p.y); b=max(b,smoothstep(.0105,.0055,ax+(n2-.5)*.004)*smoothstep(.215,.228,p.y));
      float l=smoothstep(.15,.65,sin((p.y+(n-.5)*.012+p.z*.15)*6.2832/.0235))*smoothstep(.022,.035,p.y);
      float t=max(smoothstep(-.05,.45,sin((p.z+(n2-.5)*.006)*6.2832/.036)),smoothstep(-.405,-.415,p.z));
      float f=smoothstep(.15,.75,cos((ax+(p.y-.305)*.10)*6.2832/.0118+(n-.5)*3.2+(n2-.5)*1.6))*smoothstep(.28,.52,cn(p*vec3(70.,55.,40.)+3.)+smoothstep(.312,.322,p.y)*.35)*smoothstep(.301,.306,p.y)*smoothstep(.226,.219,p.z);
      float side=smoothstep(.0225,.029,ax); f=mix(f,smoothstep(.25,.7,sin((p.y+(p.z-.19)*.35+(n-.5)*.004)*6.2832/.0165+1.1))*smoothstep(.216,.206,p.z),side*smoothstep(.312,.302,p.y));
      return mix(mix(mix(b,l,leg),t,tl),f,head); }
    float gRim=1.;
    float alm(vec3 q){ vec2 d=q.xy-vec2(.0192,.2952); float u=d.x*.9888+d.y*.1494, v=-d.x*.1494+d.y*.9888; return pow(pow(abs(u)/.0078,1.8)+pow(abs(v)/(v>0.?.0057:.0062),1.8),.5556)-1.; }
    vec3 coat(vec3 p,vec3 n,out float spec){ float ax=abs(p.x), head=smoothstep(.243,.258,p.y-(.175-p.z)*.6)*smoothstep(.12,.145,p.z), leg=smoothstep(.135,.105,p.y), tl=smoothstep(-.168,-.184,p.z)*step(.165,p.y);
      float e=cn(p*60.)-.5, e2=cn(p*190.)-.5, w=e*.012+e2*.004; vec3 c; spec=.0;
      vec3 WH=cs(.945,.925,.890), BK=cs(.175,.160,.165);
      float muz=smoothstep(.0215,.0165,length((vec3(ax,p.y,p.z)-vec3(0.,.268,.232))*vec3(.85,1.,.9))+w*.5);           // 嘴邊
      float under=smoothstep(.02,-.55,n.y+e*.5)*(1.-tl)*smoothstep(.04,.10,p.y)*(1.-head);                                // 肚子
      if(uKind<1.5){ float t=tabby(p,head,leg,tl); bool o=uKind<.5; vec3 a=o?cs(.87,.60,.33):cs(.585,.50,.395), b=o?cs(.74,.42,.19):cs(.42,.345,.27), l=o?cs(.955,.845,.68):cs(.80,.735,.62);
        a*=.90+.22*cn(p*vec3(420.,420.,160.)); c=mix(a,b,t*(o?.72:.80)); c=mix(c,l,max(under*.85,muz*mix(.55,1.,smoothstep(.2715,.2655,p.y)))); c=mix(c,l,smoothstep(.42,.10,abs(alm(vec3(ax,p.yz))-.80))*head*smoothstep(.200,.212,p.z)*.34);
        c=mix(c,l,smoothstep(.030,.016,p.y)*(o?.7:.15)); }
      else if(uKind<2.5){ c=BK*(1.+.35*e); c=mix(c,cs(.25,.205,.185),.35*smoothstep(.0,.9,n.y)); }
      else if(uKind<3.5){ // 賓士：臉上倒 V 的白、白胸、白肚、白手套
        float blaze=smoothstep(.0015,-.0015,ax+w*.35-mix(.0035,.026,smoothstep(.309,.268,p.y)))*smoothstep(.175,.19,p.z)*smoothstep(.318,.308,p.y);
        float bib=smoothstep(.0,-.010,ax+w-.036*smoothstep(.285,.225,p.y))*smoothstep(.070,.090,p.z)*step(p.y,.285)*smoothstep(-.1,.25,n.z-n.y*.25);
        float bel=smoothstep(.002,-.006,p.y+w*1.4-.158)*smoothstep(.1,-.25,n.y)*(1.-leg)*(1.-tl);
        float sock=smoothstep(.003,-.003,p.y+w*.5-(p.z>0.?.045:.075))*(1.-tl); c=mix(BK*(1.+.3*e),WH,clamp(max(max(blaze*head,bib),max(bel,sock)),0.,1.)); }
      else if(uKind<4.5){ c=WH; c=mix(c,BK,smoothstep(.034,.026,length(vec2(ax,p.y-.218))+w)*smoothstep(-.176,-.186,p.z+w)); }
      else { // 三花：白底，橘和黑的大塊
        float a=cn(p*vec3(13.,11.,15.)+vec3(3.1,8.7,1.6))+.22*e, b=cn(p*vec3(12.,10.,14.)+vec3(21.4,2.2,9.3))+.22*e, top=smoothstep(.150,.205,p.y); c=WH;
        float bk=smoothstep(.565,.585,b+.10*top-.06), og=smoothstep(.535,.555,a+.12*top-.06);
        if(head>.5){ og=smoothstep(.002,-.002,.006-p.x+w-(p.y-.300)*.35)*smoothstep(.284,.290,p.y+w); bk=smoothstep(.002,-.002,.007+p.x+w-(p.y-.300)*.35)*smoothstep(.290,.296,p.y+w); }
        og*=(1.-leg*.9); bk*=(1.-leg*.75); vec3 O=mix(cs(.85,.53,.25),cs(.70,.37,.15),.6*tabby(p,head,leg,tl)); if(tl>.5){ og=smoothstep(.0,.3,sin(p.z*42.+1.)); bk=1.-og; } c=mix(mix(c,O,og),BK,bk); }
      // 耳朵裡、鼻頭、嘴線、腳掌底
      float dark=uKind>1.5&&uKind<2.5?1.:0.; float inn=smoothstep(.15,.65,n.z)*smoothstep(.316,.326,p.y)*smoothstep(.0,.004,p.z-.171)*smoothstep(.0195,.0235,ax); c=mix(c,mix(cs(.86,.69,.63),cs(.22,.175,.175),dark),inn*.8);
      float ms=max(smoothstep(.0009,.0003,ax)*step(p.y,.2740)*step(.2672,p.y),smoothstep(.0009,.0003,abs(p.y-.2672+ax*.42))*smoothstep(.0095,.0060,ax))*smoothstep(.220,.224,p.z)*step(p.y,.2750); c=mix(c,cs(.16,.09,.09),ms*.75);
      vec2 wq=vec2(ax-.0080,p.y-.2672)/vec2(.0036,.0031); vec2 wf=fract(wq)-.5; if(wq.x>0.&&wq.x<3.&&wq.y>0.&&wq.y<2.6&&p.z>.215) c*=1.-.45*smoothstep(.24,.10,length(wf))*(1.-dark);   // 鬍鬚根的小點
      c=mix(c,uKind>1.5&&uKind<2.5?vec3(.006):cs(.17,.115,.105),max(smoothstep(.0,.5,gRim)*smoothstep(.40,.14,alm(vec3(ax,p.yz))),.75*smoothstep(.0021,.0007,abs((ax-.0098)-(p.y-.2915)*.55))*smoothstep(.2835,.2875,p.y)*smoothstep(.2945,.2925,p.y))*step(.198,p.z)*head*smoothstep(.0165,.0135,distance(vec3(ax,p.yz),vec3(.0186,.2946,.2106))));   // 眼眶
      return c; }`);
  // 眼睛開口的座標：u 沿著眼睛、v 上下
  const UV=(d,u,v)=>`float ${u}=${d}.x*${G1(LID.c)}+${d}.y*${G1(LID.s)}, ${v}=-${d}.x*${G1(LID.s)}+${d}.y*${G1(LID.c)}`;

  // 胖瘦、被摸到的地方往下壓：皮膚和毛共用
  const SKIN=`
    uniform float uKind,uFat,uLid; uniform vec4 uHit; varying float vHit;
    // 眼皮外圈：開口外的皮膚（連毛）往閉合線拉；uLid 1 張開、0 閉上。眼皮本身畫在眼珠上（eyeMaterial）。開口形狀同 alm()
    vec3 eyelid(vec3 p,inout vec3 n){ if(uLid>.995||p.z<${G1(LID.z)}) return p; float sx=p.x<0.?-1.:1.; vec3 E=vec3(${EYE.map(G1)}), q=vec3(abs(p.x),p.yz); vec2 d=q.xy-vec2(${G1(LID.x)},${G1(LID.y)}); if(dot(d,d)>.0004) return p;
      ${UV('d','u','v')}, k=abs(u)/${G1(LID.w)}, a=pow(pow(k,1.8)+pow(abs(v)/(v>0.?${G1(LID.u)}:${G1(LID.l)}),1.8),.5556)-1., h=k<1.?pow(1.-pow(k,1.8),.5556):0., up=${G1(LID.u)}*h, lo=-${G1(LID.l)}*h, w=(1.-smoothstep(.0,1.25,a))*(1.-uLid);
      if(a<0.) return p; float dv=(mix(lo,up,.24)-(v>0.?up:lo))*.8*w*step(.001,h); q.xy+=dv*vec2(-${G1(LID.s)},${G1(LID.c)}); vec3 r=q-E; float l=length(r); if(r.z>0.&&k<1.1) q=E+r/l*mix(l,max(l,${G1(LID.R)}*(1.03+.03*clamp(a,0.,1.))),smoothstep(0.,.06,w)); q.x*=sx; n=normalize(mix(n,normalize(vec3(r.x*sx,r.yz)),w*.7*step(k,1.))); return q; }
    vec3 fatten(vec3 p,vec3 n,float len){ float tr=smoothstep(.10,.15,p.y)*(1.-smoothstep(.09,.14,p.z)*smoothstep(.20,.235,p.y))*(1.-smoothstep(-.165,-.185,p.z)); return p+n*uFat*(.35+.65*tr)*smoothstep(.0,.004,len)*(1.-.6*smoothstep(.24,.27,p.y)*step(.12,p.z)); }
    float press(vec3 p){ vHit=distance(p,uHit.xyz); return exp(-vHit*vHit/.0014)*smoothstep(0.,.10,uHit.w)*(1.-smoothstep(.25,.9,uHit.w)); }`;
  const TOUCH=`float cRing=smoothstep(.030,.0,abs(vHit-uHit.w*.20))*smoothstep(.75,.05,uHit.w)*step(uHit.w,.75); diffuseColor.rgb+=(vec3(.30,.25,.17)*cRing+(diffuseColor.rgb*.22+vec3(.020,.017,.011))*uGlow)`;
  // 皮膚：毛根底下那層，遠看時就是整隻貓
  function skinMaterial(k,U){ const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85,metalness:0});
    m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U);
      sh.vertexShader='attribute vec4 aComb; attribute float aAo; uniform float uBare; varying vec3 vR,vRN; varying float vLen,vAo;\n'+SKIN+'\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        vR=position; vRN=normal; vLen=aComb.w; vAo=aAo; vec3 ln=normal, lp=eyelid(position,ln); vec3 transformed=fatten(lp,ln,aComb.w); float pr=press(position); transformed+=normal*(aComb.w*.42*uBare-.0045*pr);`).replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n{ vec3 en=normal; eyelid(position,en); objectNormal=en; }');
      sh.fragmentShader='uniform float uKind,uBare,uGlow,uLid; uniform vec3 uNose; uniform vec4 uHit; varying vec3 vR,vRN; varying float vLen,vAo,vHit;\n'+COAT+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        float cSpec; gRim=uLid; vec3 cC=coat(vR,vRN,cSpec); ${SPEC.NOSE||`float nx=abs(vR.x), cNose=smoothstep(.0008,-.0004,max(nx-mix(.0012,.0064,smoothstep(.2738,.2800,vR.y)),max(vR.y-.2829+nx*.12,.2738-vR.y)))*smoothstep(.2295,.2315,vR.z);
        vec3 nC=uNose*(1.-.85*smoothstep(.0021,.0010,length(vec2((nx-.0040)/1.3,vR.y-.2776))))*(1.-.5*smoothstep(.0006,.0002,nx)*step(vR.y,.2783));`} float hr=smoothstep(.0005,.0030,vLen);
        diffuseColor.rgb*=mix(cC*mix(1.,mix(mix(.86,.58,smoothstep(.0045,.0085,vLen)),.92,uBare),hr)*(1.+uBare*(cn(vR*vec3(700.,700.,260.))-.5)*.35),nC,cNose)*mix(.42,1.,vAo); `+TOUCH+';')
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.42,cNose);'); };
    m.customProgramCacheKey=()=>'hk-cat-skin2'+KEY; return m; }
  // 細毛：每根是一條從根到尖收細的帶子，永遠朝著看的人；顏色取自根部那一點的花色
  const TINT=[]; function tint(r,k){ if(TINT[k]) return TINT[k]; const rt=new THREE.WebGLRenderTarget(256,Math.ceil(HAIR/256),{depthBuffer:false,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter,generateMipmaps:false}), g=new THREE.BufferGeometry(), n=new Float32Array(HAIR).map((_,i)=>i);   // 每根毛的顏色先算好一次，存成一張小圖
    for(const [a,b] of [['position','aRoot'],['aN','normal'],['aC','aComb']]) g.setAttribute(a,new THREE.BufferAttribute(HAIRS[b].array,HAIRS[b].itemSize)); g.setAttribute('aI',new THREE.BufferAttribute(n,1));
    const m=new THREE.ShaderMaterial({uniforms:{uKind:{value:KIND[k].k??k}},depthTest:false,depthWrite:false,toneMapped:false,vertexShader:'attribute vec3 aN; attribute vec4 aC; attribute float aI; varying vec3 a,b;\nvoid main(){ a=position+aC.xyz*aC.w*.14; b=aN; gl_PointSize=1.; gl_Position=vec4((mod(aI,256.)+.5)/128.-1.,(floor(aI/256.)+.5)/float('+rt.height+')*2.-1.,0.,1.); }',fragmentShader:'uniform float uKind; varying vec3 a,b;\n'+COAT+'\nvoid main(){ float s; gl_FragColor=vec4(pow(coat(a,b,s),vec3(1./2.2)),1.); }'}), p=new THREE.Points(g,m); p.frustumCulled=false; const sc=new THREE.Scene(); sc.add(p);
    const o=r.getRenderTarget(), f=r.getActiveCubeFace(), l=r.getActiveMipmapLevel(), su=r.shadowMap.autoUpdate, xr=r.xr.enabled; r.shadowMap.autoUpdate=false; r.xr.enabled=false; r.setRenderTarget(rt); r.render(sc,new THREE.Camera()); r.setRenderTarget(o,f,l); r.shadowMap.autoUpdate=su; r.xr.enabled=xr; g.dispose(); m.dispose(); return TINT[k]=rt.texture; }
  function hairMaterial(k,U){ const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:KIND[k].sheen||(k===2?.50:.68),metalness:0,side:THREE.DoubleSide});
    m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U);
      sh.vertexShader='attribute vec3 aRoot; attribute vec4 aComb,aRnd; attribute float aAo; uniform float uWide; uniform sampler2D uTint; varying vec3 vC; varying float vT,vR1; varying vec3 vTan;\n'+SKIN+'\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        float t=position.y, L=aComb.w*(.62+.60*aRnd.x)*(aRnd.w>.95?1.35:1.), pr=press(aRoot);
        vec3 cmb=normalize(aComb.xyz-normal*dot(aComb.xyz,normal)+1e-5); float lift=${G1(KIND[k].lift||1)}*(.385+.45*aRnd.y)*(1.-.75*pr);
        vec3 ln=normal, lp=eyelid(aRoot,ln); vec3 transformed=fatten(lp,ln,aComb.w)-normal*(.0006+.0045*pr)+L*(normal*lift*t*(1.-.42*t)+cmb*(.35*t+.62*t*t)); transformed.y-=L*.10*t*t;
        vec3 hT=normalize(normal*lift*(1.-.84*t)+cmb*(.35+1.24*t)); vC=pow(texelFetch(uTint,ivec2(gl_InstanceID%256,gl_InstanceID/256),0).rgb,vec3(2.2)); bool tab=uKind<1.5;
        vC*=(.80+.42*aRnd.z)*mix(.55,1.,aAo); if(tab){ vC=mix(vC,vC*vec3(1.35,1.28,1.15)+.02,step(.82,aRnd.x)*.25); vC*=mix(1.,.72,smoothstep(.72,1.,t)*step(.35,aRnd.y)); }
        vT=t; vR1=aRnd.z;`)
        .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal=normalize(normal+(aRnd.xyz-.5)*.55);')
        .replace('#include <project_vertex>',`
        vec4 mvPosition=modelViewMatrix*vec4(transformed,1.); vec3 vt=normalize((modelViewMatrix*vec4((bindMatrixInverse*skinMatrix*bindMatrix*vec4(hT,0.)).xyz,0.)).xyz); vTan=vt; vec3 sd=normalize(cross(vt,normalize(-mvPosition.xyz)));
        mvPosition.xyz+=sd*position.x*uWide*(.7+.6*aRnd.x)*(L<.004?.75:1.)*step(.0004,aComb.w); gl_Position=projectionMatrix*mvPosition;`);
      sh.fragmentShader='uniform float uGlow,uBare; uniform vec4 uHit; varying vec3 vC,vTan; varying float vT,vR1,vHit;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vC*mix(mix(.60,.80,uBare),mix(1.12,1.02,uBare),smoothstep(0.,.75,vT))*mix(1.,.94,uBare); '+TOUCH+'*(.35+.65*vT);')
        .replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection=1.;').replace('#include <normal_fragment_begin>',THREE.ShaderChunk.normal_fragment_begin.replace('float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;','float faceDirection = 1.0;')); };
    m.customProgramCacheKey=()=>'hk-cat-hair'+KEY; return m; }
  // 眼睛：虹膜、直立的瞳孔（夜裡放大）、亮點
  function eyeMaterial(K,B){ const U={uIris:{value:new THREE.Color(K.eye)},uSlit:{value:.3},uLid:B.uLid,uKind:B.uKind}, m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0}); m.userData.U=U;
    m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U); sh.vertexShader='attribute vec3 aHead; varying vec3 vE,vP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=normalize(position); vP=aHead;');
      sh.fragmentShader='varying vec3 vE,vP; uniform vec3 uIris; uniform float uSlit,uLid,uKind;\n'+COAT+'\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        vec2 q=vE.xy; float r=length(q), a=atan(q.y,q.x), ${SPEC.PUPIL||'w=mix(.055,.54,uSlit), hh=mix(.46,.57,uSlit), y2=clamp(abs(q.y)/hh,0.,1.), px=abs(q.x)-w*mix(1.-y2*y2,sqrt(1.-y2*y2),smoothstep(.15,.65,uSlit))'};   // 瞳孔：白天是兩頭尖的梭形，暗了變圓
        float fi=.5+.5*sin(a*41.+sin(a*13.)*2.)*sin(a*23.+r*9.); vec3 ir=uIris*mix(vec3(1.22,1.22,1.12),vec3(.92,.84,.74),smoothstep(.25,.85,r))*(.93+.14*fi); ir=mix(ir,ir*.45,smoothstep(.86,.97,r));
        ir*=mix(1.12,.50,smoothstep(.12,.55,q.y)); diffuseColor.rgb=mix(vec3(.006,.006,.008),ir,max(smoothstep(-.015,.035,px),step(hh,abs(q.y)))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012),smoothstep(.0,-.25,vE.z));
        // 眼皮：上緣落下、下緣略抬，在偏下的地方合成一條線
        vec2 ld=vec2(abs(vP.x),vP.y)-vec2(${G1(LID.x)},${G1(LID.y)}); ${UV('ld','lu','lv')}, lh=pow(max(0.,1.-pow(min(abs(lu)/${G1(LID.w)},1.),1.8)),.5556), seam=mix(-${G1(LID.l)},${G1(LID.u)},.24)*lh, lt=mix(seam,${G1(LID.u)}*lh,uLid), lb=mix(seam,-${G1(LID.l)}*lh,uLid), aw=fwidth(lv)+.00004, le=max(lv-lt,lb-lv), lidA=smoothstep(-aw,aw,le+.0002)*smoothstep(1.,.97,uLid);
        if(lidA>0.){ float ls; vec3 lp=vec3(vP.x,vP.y+(lv>seam?${G1(LID.o)}:-${G1(LID.o)}),vP.z); gRim=0.; vec3 lc=coat(lp,normalize(vec3(vP.x*4.,.4,1.)),ls)*.70*(.90+.2*cn(vec3(vP.x*2600.,vP.y*500.,3.))); lc=mix(lc*.2,lc,smoothstep(.0000,.0005,le))*mix(1.,.16,smoothstep(.45,.85,uLid)); diffuseColor.rgb=mix(diffuseColor.rgb,lc,lidA); }`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,lidA);')
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>\ntotalEmissiveRadiance+=(1.-lidA)*(diffuseColor.rgb*.05+vec3(${G1(SPEC.glint||.50)})*smoothstep(.17,.07,length((vE.xy-vec2(-.20,.24))*vec2(1.,.85)))+uIris*.10*smoothstep(.45,.0,length(vE.xy-vec2(.16,-.34)))*step(0.,vE.z));`); };
    m.customProgramCacheKey=()=>'hk-cat-eye'+KEY; return m; }

  // --- 網格：先給一張一樣欄位的空網格（著色器可以在載入畫面時編好），cat.bin 到了再換上
  const REST=[], RINV=[]; let GEO=[], ready=false; const waiting=[];
  const blank=()=>{ const g=new THREE.BufferGeometry(); for(const [n,k] of [['position',3],['normal',3],['aComb',4],['aAo',1],['skinIndex',4],['skinWeight',4]]) g.setAttribute(n,n==='skinIndex'?new THREE.Uint16BufferAttribute(new Uint16Array(3*k),k):new THREE.Float32BufferAttribute(new Float32Array(3*k),k)); g.setIndex([0,1,2]); return g; };
  const BLANK=blank();
  // 一根毛：根寬尖細的帶子（x 左右、y 從根到尖）
  const RIB=[-1,0,0,1,0,0,-.85,.38,0,.85,.38,0,-.5,.75,0,.5,.75,0,0,1,0], RIX=[0,1,2,2,1,3,2,3,4,4,3,5,4,5,6]; let HAIRS=null;
  const hairGeo=a=>{ const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(RIB,3)); g.setIndex(RIX); for(const n in a) g.setAttribute(n,a[n]); g.instanceCount=0; g.boundingSphere=new THREE.Sphere(V(0,.15,0),.55); return g; };
  const HBLANK=hairGeo(Object.fromEntries([['aRoot',3],['normal',3],['aComb',4],['aRnd',4],['aAo',1],['skinWeight',4]].map(([n,k])=>[n,new THREE.InstancedBufferAttribute(new Float32Array(k),k)]).concat([['skinIndex',new THREE.InstancedBufferAttribute(new Uint16Array(4),4)]])));
  // 照三角形的面積撒毛根：臉上的毛短而細，撒密一點；順序是亂的，所以只畫前面幾成也是均勻的
  function sow(p,q,c,a,SI,w,ix){ let sd=7; const rnd=()=>(sd=(sd*48271)%2147483647)/2147483647, T=ix.length/3, A=new Float32Array(T); let s=0; for(let t=0;t<T;t++){ const [i,j,k]=[ix[t*3]*3,ix[t*3+1]*3,ix[t*3+2]*3], ux=p[j]-p[i],uy=p[j+1]-p[i+1],uz=p[j+2]-p[i+2],vx=p[k]-p[i],vy=p[k+1]-p[i+1],vz=p[k+2]-p[i+2], ln=(c[i/3*4+3]+c[j/3*4+3]+c[k/3*4+3])/3; s+=ln<.0006?0:Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)*(ln<.0048?3.2:ln<.0075?2:1)*(p[i+1]>.25&&p[i+2]>.14?1.5:1); A[t]=s; }
    const R=new Float32Array(HAIR*3),N=new Float32Array(HAIR*3),C=new Float32Array(HAIR*4),X=new Float32Array(HAIR*4),O=new Float32Array(HAIR),S=new Uint16Array(HAIR*4),W=new Float32Array(HAIR*4);
    for(let h=0;h<HAIR;h++){ const z=rnd()*s; let lo=0,hi=T-1; while(lo<hi){ const m=(lo+hi)>>1; if(A[m]<z) lo=m+1; else hi=m; } let u=rnd(),v=rnd(); if(u+v>1){ u=1-u; v=1-v; } const e=[1-u-v,u,v], vs=[ix[lo*3],ix[lo*3+1],ix[lo*3+2]], m=new Map(); for(let r=0;r<3;r++){ const i=vs[r]; for(let k=0;k<3;k++){ R[h*3+k]+=p[i*3+k]*e[r]; N[h*3+k]+=q[i*3+k]*e[r]; } for(let k=0;k<4;k++){ C[h*4+k]+=c[i*4+k]*e[r]; const b=SI[i*4+k]; m.set(b,(m.get(b)||0)+w[i*4+k]*e[r]); } O[h]+=a[i]*e[r]; }
      const l=Math.hypot(N[h*3],N[h*3+1],N[h*3+2])||1; for(let k=0;k<3;k++) N[h*3+k]/=l; const top=[...m].sort((x,y)=>y[1]-x[1]).slice(0,4), t=top.reduce((x,y)=>x+y[1],0); top.forEach(([b,x],k)=>{ S[h*4+k]=b; W[h*4+k]=x/t; }); for(let k=0;k<4;k++) X[h*4+k]=rnd(); }
    // 一撮一撮：附近的毛往同一邊倒、一起翹起來（aRnd.y 是翹多高）
    const hs=(x,y,z)=>{ const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453; return v-Math.floor(v); }, ns=(x,y,z)=>{ const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z), f=x-i,g=y-j,h=z-k, sm=t=>t*t*(3-2*t), a=sm(f),b=sm(g),d=sm(h); let r=0; for(let n=0;n<8;n++) r+=hs(i+(n&1),j+(n>>1&1),k+(n>>2))*(n&1?a:1-a)*(n&2?b:1-b)*(n&4?d:1-d); return r-.5; };
    for(let h=0;h<HAIR;h++){ const x=R[h*3],y=R[h*3+1],z=R[h*3+2], cl=[0,31,67].map(o=>ns(x*150+o,y*150+o,z*150+o)), v=[0,1,2].map(k=>C[h*4+k]+cl[k]*.85+ns(x*38+5+k*40,y*38+5+k*40,z*38+5+k*40)*.6+(X[h*4+k]-.5)*.5), l=Math.hypot(...v)||1; for(let k=0;k<3;k++) C[h*4+k]=v[k]/l; X[h*4+1]+=cl[0]*1.33; }
    const I=(d,k)=>new THREE.InstancedBufferAttribute(d,k); return {aRoot:I(R,3),normal:I(N,3),aComb:I(C,4),aRnd:I(X,4),aAo:I(O,1),skinIndex:I(S,4),skinWeight:I(W,4)}; }
  function parse(b){ const [n,m0,m1,nb]=new Uint32Array(b,0,4); let o=16; const take=(T,c)=>{ const a=new T(b,o,c); o+=a.byteLength; return a; }; const bn=take(Float32Array,nb*6), PO=take(Int16Array,n*4), NO=take(Int8Array,n*4), CO=take(Int8Array,n*4), SI=take(Uint8Array,n*4), SW=take(Uint8Array,n*4), I0=take(Uint16Array,m0), I1=take(Uint16Array,m1);
    for(let i=0;i<nb;i++){ REST.push([V(bn[i*6],bn[i*6+1],bn[i*6+2]),V(bn[i*6+3],bn[i*6+4],bn[i*6+5])]); RINV.push(frame(new THREE.Matrix4(),REST[i][0],REST[i][1],V(1,0,0)).invert()); }
    const p=new Float32Array(n*3), q=new Float32Array(n*3), c=new Float32Array(n*4), a=new Float32Array(n), w=new Float32Array(n*4); for(let i=0;i<n;i++){ for(let k=0;k<3;k++){ p[i*3+k]=PO[i*4+k]/32767*.5; q[i*3+k]=NO[i*4+k]/127; c[i*4+k]=CO[i*4+k]/127; } c[i*4+3]=CO[i*4+3]/127*.024; a[i]=NO[i*4+3]/127; let s=0; for(let k=0;k<4;k++) s+=SW[i*4+k]; for(let k=0;k<4;k++) w[i*4+k]=SW[i*4+k]/s; }
    const at={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(q,3),aComb:new THREE.BufferAttribute(c,4),aAo:new THREE.BufferAttribute(a,1),skinIndex:new THREE.BufferAttribute(new Uint16Array(SI),4),skinWeight:new THREE.BufferAttribute(w,4)};
    GEO=[I0,I1].map(ix=>()=>{ const g=new THREE.BufferGeometry(); for(const k in at) g.setAttribute(k,at[k]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1)); g.boundingSphere=new THREE.Sphere(V(0,.15,0),.55); return g; });
    HAIRS=sow(p,q,c,a,SI,w,I0); ready=true; for(const f of waiting) f(); }
  // 一節骨頭的座標框：z 沿骨頭，x 靠近給定的側軸
  const _x=V(), _y=V(), _z=V(); function frame(M,a,b,side,k=1){ _z.subVectors(b,a).normalize(); _y.crossVectors(_z,side).normalize(); _x.crossVectors(_y,_z); M.makeBasis(_x,_y,_z.multiplyScalar(k)); M.setPosition(a); return M; }

  /* ---------- 姿勢 ----------
     H 骨盆後端、hd [左右轉, 仰, 側傾]；N 頸根、nd 同上；T 曲線張力；K 頭的後端、kd 頭的方向；
     fl fr bl br 四隻腳掌 [x,y,z,腕或踝抬起的角度,腳尖朝向]；t 尾 [仰, 每節再仰, 轉, 每節再轉]；o 眼睛張開、e 耳朵往後 */
  const FIELDS=[['H',3],['hd',3],['N',3],['nd',3],['T',1],['K',3],['kd',3],['fl',5],['fr',5],['bl',5],['br',5],['t',4],['o',1],['e',1]], OFF={}; let LEN=0; for(const [k,n] of FIELDS){ OFF[k]=LEN; LEN+=n; }
  const BASE=SPEC.BASE||{H:[0,.200,-.155],hd:[0,0,0],N:[0,.200,.090],nd:[0,0,0],T:[.245],K:[0,.266,.150],kd:[0,-3,0],fl:[.033,0,.080,66,0],fr:[-.033,0,.080,66,0],bl:[.036,0,-.146,68,0],br:[-.036,0,-.146,68,0],t:[-38,9,0,3],o:[.80],e:[0]};
  const pose=(o={},from=BASE)=>{ const p=new Float32Array(LEN), q=Object.assign({},from.src||from,o); for(const [k,n] of FIELDS) for(let i=0;i<n;i++) p[OFF[k]+i]=q[k][i]; p.src=q; return p; };
  const SIT={H:[0,.068,-.080],hd:[0,40,0],N:[0,.205,.036],nd:[0,62,0],T:[.27],K:[0,.292,.062],kd:[0,-4,0],fl:[.020,0,.074,78,3],fr:[-.020,0,.074,78,-3],bl:[.046,0,.004,3,9],br:[-.046,0,.004,3,-9],t:[-46,8,36,22],o:[.70],e:[0]};
  const LOAF={H:[0,.074,-.112],hd:[0,8,0],N:[0,.088,.082],nd:[0,12,0],T:[.27],K:[0,.158,.122],kd:[0,-6,0],fl:[.030,.002,.066,3,-14],fr:[-.030,.002,.066,3,14],bl:[.050,0,-.040,2,4],br:[-.050,0,-.040,2,-4],t:[-24,4,40,21],o:[.42],e:[0]};
  // 蜷成一圈：脊椎是一段圓弧，背朝外，腳收在中間，頭枕在後腳上，尾巴從外面圍過來
  const ring=(r,a0,a1,y)=>{ const P=a=>[Math.sin(a*D)*r,y,Math.cos(a*D)*r]; return {H:P(a0),hd:[a0+90,0,0],N:P(a1),nd:[a1+90,0,0],T:[4*r*Math.tan((a1-a0)*D/4)]}; };
  const POSES=SPEC.POSES?SPEC.POSES(pose,ring):{
    stand:pose(), sit:pose(SIT), loaf:pose(LOAF),
    sphinx:pose({N:[0,.106,.090],nd:[0,14,0],K:[0,.190,.138],kd:[0,0,0],fl:[.030,0,.185,6,2],fr:[-.030,0,.178,6,-2],o:[.85],t:[-24,3,20,12]},LOAF),
    curl:pose({...ring(.080,-205,-28,.064),hd:[-115,0,44],nd:[62,-6,46],K:[.022,.056,.104],kd:[112,-14,30],fl:[.020,.012,.026,14,80],fr:[-.006,.034,.020,14,80],bl:[.034,.010,.010,8,20],br:[.012,.036,-.006,8,30],t:[-18,3,14,-29],o:[0],e:[8]}),
    side:pose({H:[0,.058,-.130],hd:[-4,0,80],N:[.002,.056,.105],nd:[8,0,76],T:[.25],K:[.010,.052,.176],kd:[16,-4,64],fl:[.115,.050,.135,24,40],fr:[.125,.004,.090,24,40],bl:[.128,.044,-.095,24,40],br:[.132,.004,-.140,24,40],t:[-14,2,-14,9],o:[0],e:[4]}),
    groom:pose({N:[0,.198,.046],nd:[0,52,0],K:[.006,.258,.092],kd:[14,-40,10],fl:[.024,.170,.142,-25,0],o:[0]},SIT),
    wash:pose({N:[0,.196,.046],nd:[8,50,0],K:[.010,.256,.090],kd:[30,-30,26],fl:[.040,.262,.118,-60,0],o:[0],e:[16]},SIT),
    stretch:pose({H:[0,.216,-.120],hd:[0,-30,0],N:[0,.092,.080],nd:[0,2,0],T:[.28],K:[0,.168,.142],kd:[0,14,0],fl:[.034,0,.222,8,0],fr:[-.034,0,.214,8,0],bl:[.037,0,-.125,68,0],br:[-.037,0,-.125,68,0],t:[52,8,0,0],o:[0],e:[10]}),
    eat:pose({H:[0,.150,-.125],hd:[0,10,0],N:[0,.135,.085],nd:[0,6,0],T:[.27],K:[0,.170,.178],kd:[0,-46,0],fl:[.036,0,.080,40,0],fr:[-.036,0,.080,40,0],bl:[.042,0,-.110,30,0],br:[-.042,0,-.110,30,0],t:[-20,4,0,2]}),
    crouch:pose({H:[0,.128,-.125],hd:[0,14,0],N:[0,.140,.085],nd:[0,10,0],T:[.27],K:[0,.222,.142],kd:[0,14,0],fl:[.033,0,.092,55,0],fr:[-.033,0,.092,55,0],bl:[.042,0,-.100,30,0],br:[-.042,0,-.100,30,0],t:[-20,4,0,2]}),
    // 起跳（後腿蹬直）、收腿、落地（前腳先到）
    launch:pose({H:[0,.205,-.120],hd:[0,16,0],N:[0,.262,.120],nd:[0,20,0],T:[.27],K:[0,.330,.190],kd:[0,4,0],fl:[.030,.165,.205,-30,0],fr:[-.030,.155,.195,-30,0],bl:[.037,.004,-.255,80,0],br:[-.037,.004,-.262,80,0],t:[-30,6,0,0]}),
    tuck:pose({H:[0,.205,-.140],hd:[0,20,0],N:[0,.215,.088],nd:[0,-8,0],T:[.26],K:[0,.280,.160],kd:[0,-6,0],fl:[.030,.095,.150,-20,0],fr:[-.030,.090,.140,-20,0],bl:[.037,.085,-.085,20,0],br:[-.037,.080,-.095,20,0],t:[14,4,0,0]}),
    land:pose({H:[0,.225,-.150],hd:[0,-10,0],N:[0,.185,.090],nd:[0,2,0],K:[0,.245,.158],kd:[0,-14,0],fl:[.030,.010,.175,40,0],fr:[-.030,.006,.160,40,0],bl:[.037,.085,-.120,10,0],br:[-.037,.080,-.130,10,0],t:[30,4,0,0]}),
    // 被摸背（拱起來）、摸屁股（翹起來）、站起來討、仰頭舔
    arch:pose({H:[0,.206,-.128],hd:[0,24,0],N:[0,.206,.070],nd:[0,-20,0],T:[.30],K:[0,.262,.134],kd:[0,4,0],bl:[.037,0,-.110,64,0],br:[-.037,0,-.110,64,0],fl:[.030,0,.080,70,0],fr:[-.030,0,.080,70,0],t:[46,6,0,2],o:[.3]}),
    butt:pose({H:[0,.222,-.140],hd:[0,-14,0],N:[0,.160,.088],nd:[0,6,0],K:[0,.232,.146],kd:[0,2,0],fl:[.034,0,.120,50,0],fr:[-.034,0,.112,50,0],t:[72,4,0,2],o:[.3]}),
    beg:pose({H:[0,.074,-.066],hd:[0,66,0],N:[0,.296,.000],nd:[0,74,0],T:[.27],K:[0,.376,.030],kd:[0,14,0],fl:[.028,.205,.092,-35,0],fr:[-.028,.190,.086,-35,0],bl:[.046,0,.012,5,10],br:[-.046,0,.012,5,-10],t:[-60,10,14,8],o:[1]},SIT),
    lick:pose({N:[0,.208,.044],nd:[0,58,0],K:[0,.298,.078],kd:[0,20,0],o:[.45]},SIT),
    air:pose({H:[0,.200,-.165],hd:[0,4,0],N:[0,.200,.092],nd:[0,6,0],K:[0,.270,.165],kd:[0,-8,0],fl:[.033,.090,.200,10,0],fr:[-.033,.085,.190,10,0],bl:[.037,.075,-.255,-20,0],br:[-.037,.070,-.265,-20,0],t:[-6,5,0,0]}) };

  function make(kind){ const K=KIND[kind], root=new THREE.Group(), U={uKind:{value:K.k??kind},uFat:{value:K.fat},uNose:{value:new THREE.Color(K.nose)},uHit:{value:new THREE.Vector4(0,0,0,9)},uGlow:{value:0},uBare:{value:1},uWide:{value:.0004},uTint:{value:null},uLid:{value:1}}, fur=skinMaterial(kind,U), face=new THREE.Group(); root.scale.setScalar(K.size); root.rotation.order='YXZ'; face.matrixAutoUpdate=false; root.add(face);
    const bones=[...Array(NB)].map(()=>{ const b=new THREE.Bone(); b.matrixAutoUpdate=false; return b; }), sk=new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())), body=new THREE.SkinnedMesh(BLANK,fur); body.bindMode='detached'; body.bind(sk,new THREE.Matrix4()); body.boundingSphere=new THREE.Sphere(V(0,.15,0),.55); body.raycast=()=>{}; body.receiveShadow=true; root.add(body);
    const hair=new THREE.SkinnedMesh(HBLANK,hairMaterial(kind,U)); hair.bindMode='detached'; hair.bind(sk,new THREE.Matrix4()); hair.boundingSphere=body.boundingSphere; hair.raycast=()=>{}; hair.receiveShadow=true; hair.onBeforeRender=r=>{ if(!U.uTint.value&&HAIRS) U.uTint.value=tint(r,kind); }; root.add(hair);
    let G=null; const fill=()=>{ G=GEO.map(f=>f()); body.geometry=G[0]; hair.geometry=hairGeo(HAIRS); draw(); }; 
    // 眼睛、鬍鬚
    const eyeM=eyeMaterial(K,U), eg=new THREE.SphereGeometry(LID.R,28,20);
    for(const s of [1,-1]){ const g=new THREE.Group(); g.position.set(s*EYE[0],EYE[1],EYE[2]); g.rotation.set(SPEC.eyePitch??-.02,s*(SPEC.eyeYaw||.09),0,'YXZ'); face.add(g); g.updateMatrix(); const eh=eg.clone(); eh.setAttribute('aHead',eg.attributes.position.clone().applyMatrix4(g.matrix)); g.add(new THREE.Mesh(eh,eyeM)); }
    { const P=[], r=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(kind*991+17); const hair=(a,b,c)=>{ for(let i=0;i<6;i++) for(const t of [i/6,(i+1)/6]) P.push(...[0,1,2].map(j=>(1-t)*(1-t)*a[j]+2*t*(1-t)*b[j]+t*t*c[j])); };
      for(const s of [1,-1]){ if(SPEC.whisk){ SPEC.whisk(hair,s,r); continue; } for(let i=0;i<9;i++){ const row=i%3, q=(i/3|0), y=.2720-row*.0030, L=.040+r()*.018, up=.010-row*.009+(r()-.5)*.006; hair([s*(.0125+q*.002),y,.2325-q*.004],[s*(.012+L*.5),y+up*.8,.2335-q*.005],[s*(.012+L),y+up*.6-.006,.222-q*.009]); } for(let i=0;i<3;i++) hair([s*(.014+i*.003),.306,.214],[s*(.017+i*.005),.322,.219],[s*(.022+i*.008),.333+r()*.004,.214]); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); const w=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:K.wh,transparent:true,opacity:.55})); w.raycast=()=>{}; face.add(w); face.userData.wh=w; }
    // 舌頭：舔的時候才伸出來
    const tongue=new THREE.Mesh(new THREE.SphereGeometry(.0052,12,8).scale(1,.32,1.7),new THREE.MeshStandardMaterial({color:0xd98486,roughness:.45})); tongue.position.set(0,.2645,.226); tongue.visible=false; face.add(tongue);
    // 腳下的影子
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shadowM()); sh.rotation.x=-Math.PI/2; sh.position.y=.004; sh.renderOrder=1; sh.raycast=()=>{}; root.add(sh);

    const cur=new Float32Array(POSES.stand), X={wag:0,wagA:0,breath:0,lean:0,earL:0,earR:0,hy:0,hp:0,hr:0,slit:.3,blink:0};
    const g3=(k,o=0,out=V())=>out.set(cur[OFF[k]+o],cur[OFF[k]+o+1],cur[OFF[k]+o+2]);
    const qe=new THREE.Euler(0,0,0,'YXZ'), Q=(k,out,ey=0,ep=0,er=0)=>out.setFromEuler(qe.set(-(cur[OFF[k]+1]+ep)*D,(cur[OFF[k]]+ey)*D,(cur[OFF[k]+2]+er)*D));
    const qH=new THREE.Quaternion(), qN=new THREE.Quaternion(), qK=new THREE.Quaternion(), qa=new THREE.Quaternion(), pH=V(), pN=V(), pK=V(), tH=V(), tN=V(), S=[...Array(6)].map(()=>V()), side=V(), M=new THREE.Matrix4(), Mc=new THREE.Matrix4(), a=V(), b=V(), c=V(), d=V(), e=V(), f=V(), pole=V();
    const setB=(i,p,q,sd,k)=>{ const L=REST[i][0].distanceTo(REST[i][1]); bones[i].matrixWorld.multiplyMatrices(frame(M,p,q,sd,k??clamp(p.distanceTo(q)/L,.6,1.5)),RINV[i]); };
    const ik=(A,T,l1,l2,po,out)=>{ e.subVectors(T,A); const L=clamp(e.length(),.004,l1+l2-.0008), u=(l1*l1-l2*l2+L*L)/(2*L), h=Math.sqrt(Math.max(0,l1*l1-u*u)); e.normalize(); f.copy(po).addScaledVector(e,-po.dot(e)).normalize(); return out.copy(A).addScaledVector(e,u).addScaledVector(f,h); };
    const LF=SPEC.LF||[.0616,.0871], LB=SPEC.LB||[.0846,.0895], TAIL=SPEC.TAIL||[.018,-.011,.0406], NAPE=SPEC.nape||-.012, PAD=SPEC.pad||.013;
    // 把 cur 擺出來
    function draw(){ if(!ready) return; Q('hd',qH); Q('nd',qN); g3('H',0,pH); g3('N',0,pN); pN.y+=X.breath*.0008; const T=cur[OFF.T]; tH.set(0,0,T).applyQuaternion(qH); tN.set(0,0,T).applyQuaternion(qN);
      for(let i=0;i<=5;i++){ const t=i/5, t2=t*t, t3=t2*t; S[i].set(0,0,0).addScaledVector(pH,2*t3-3*t2+1).addScaledVector(tH,t3-2*t2+t).addScaledVector(pN,3*t2-2*t3).addScaledVector(tN,t3-t2); }
      for(let i=0;i<5;i++){ side.set(1,0,0).applyQuaternion(qa.copy(qH).slerp(qN,(i+.5)/5)); setB(i,S[i],S[i+1],side); if(i>0&&i<4){ const k=1+X.breath*.016; bones[i].matrixWorld.multiply(Mc.makeScale(k,1,1)); } }
      // 頭：看的方向加上轉頭
      Q('kd',qK,X.hy,X.hp,X.hr); g3('K',0,pK); side.set(1,0,0).applyQuaternion(qa.copy(qN).slerp(qK,.5)); setB(5,S[5],a.copy(pK).addScaledVector(b.set(0,NAPE,0).applyQuaternion(qK),1),side);
      M.compose(pK,qK,b.set(HS,HS,HS)); bones[6].matrixWorld.copy(M).multiply(Mc.makeTranslation(-REST[6][0].x,-REST[6][0].y,-REST[6][0].z)); face.matrix.copy(bones[6].matrixWorld); face.matrixWorldNeedsUpdate=true;
      for(const [i,s,tw] of [[7,1,X.earL],[8,-1,X.earR]]){ const r=REST[i][0], back=(cur[OFF.e]+tw*18)*D; bones[i].matrixWorld.copy(bones[6].matrixWorld).multiply(Mc.makeTranslation(r.x,r.y,r.z)).multiply(M.makeRotationFromEuler(qe.set(-back*.7,s*back*1.2,-s*back*.6))).multiply(Mc.makeTranslation(-r.x,-r.y,-r.z)); }
      // 腿
      for(const [k,s,i,front] of [['fl',1,9,1],['fr',-1,13,1],['bl',1,17,0],['br',-1,21,0]]){ const o=OFF[k], an=cur[o+3]*D, qq=front?qN:qH, base=front?S[5]:S[0], J=REST[i][0]; g3(k,0,a); a.y+=PAD; const yaw=(front?cur[OFF.nd]:cur[OFF.hd])*D+cur[o+4]*D; b.set(Math.sin(yaw),0,Math.cos(yaw));   // b 腳尖朝向
        const l3=REST[i+2][0].distanceTo(REST[i+2][1]); c.copy(a).addScaledVector(b,-Math.cos(an)*l3); c.y+=Math.sin(an)*l3;                 // c 腕或踝
        d.set(J.x,J.y-REST[0][0].y,J.z-(front?REST[5][0].z:REST[0][0].z)); if(front) d.z+=clamp((cur[o+2]-BASE.fl[2])*(SPEC.glide||.16),SPEC.glide?-.026:-.014,SPEC.glide?.026:.016); d.applyQuaternion(qq).add(base);
        if(front) pole.set(s*.25,-.15,-1).applyQuaternion(qq); else pole.set(s*.12,.25,1).applyQuaternion(qq); pole.y+=front||Math.abs(cur[OFF.hd+2])>30?0:.35; side.set(1,0,0).applyQuaternion(qq);
        const kn=ik(d,c,front?LF[0]:LB[0],front?LF[1]:LB[1],pole,V()); setB(i,d,kn,side); setB(i+1,kn,c,side); side.set(Math.cos(yaw),0,-Math.sin(yaw)); if(Math.abs(cur[OFF[front?'nd':'hd']+2])>30) side.lerp(f.set(1,0,0).applyQuaternion(qq),.5); setB(i+2,c,a,side);
        const l4=REST[i+3][0].distanceTo(REST[i+3][1]); b.y=an<0?Math.sin(an):0; if(SPEC.toe&&a.y>PAD+.003){ const t=(an-1.48)*.85*clamp((a.y-PAD-.003)/.014,0,1); if(t>0){ b.multiplyScalar(Math.cos(t)); b.y=-Math.sin(t); } } setB(i+3,a,d.copy(a).addScaledVector(b,l4).add(f.set(0,-.002,0)),side); }
      // 尾：一節一節轉；碰到地就貼著地
      { const o=OFF.t; a.set(0,TAIL[0],TAIL[1]).applyQuaternion(qH).add(pH); let y=(cur[OFF.hd]+180+cur[o+2])*D, p=(cur[o]-cur[OFF.hd+1]*.0)*D; for(let i=0;i<7;i++){ const L=TAIL[2]; p+=cur[o+1]*D*(i?1:0); y+=(cur[o+3]+X.wagA*Math.sin(X.wag-i*.62)*(.4+i*.25))*D; b.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)); c.copy(a).addScaledVector(b,L); const lo=.0135-.0006*i; if(c.y<lo){ c.y=lo; const hx=Math.hypot(c.x-a.x,c.z-a.z), w=Math.sqrt(Math.max(1e-6,L*L-(c.y-a.y)**2)); c.x=a.x+Math.sin(y)*w; c.z=a.z+Math.cos(y)*w; } side.set(-Math.cos(y),0,Math.sin(y)); setB(25+i,a,c,side); a.copy(c); } }
      // 眼皮、瞳孔
      const op=1-Math.pow(1-clamp(cur[OFF.o]*(1-X.blink),0,1),1.6); eyeM.userData.U.uSlit.value=X.slit; U.uLid.value=op;
      // 影子跟著身體的長寬
      a.copy(S[0]).add(S[5]).multiplyScalar(.5); sh.position.x=a.x; sh.position.z=a.z; const lx=Math.abs(S[5].x-S[0].x), lz=Math.abs(S[5].z-S[0].z); sh.scale.set(.27+lx*.9,.30+lz*.95,1); }
    // 遠近：毛的層數與網格
    function detail(dist,many=1){ if(!G) return; const g=G[dist<5?0:1]; if(body.geometry!==g) body.geometry=g; const f=thick(dist)*many, n=Math.round(HAIR/FEW*f/500)*500; hair.visible=n>0; if(hair.geometry.instanceCount!==n) hair.geometry.instanceCount=n; U.uWide.value=.00020/Math.sqrt(Math.max(f,.05)); U.uBare.value=n?.85*(1-Math.sqrt(Math.min(1,f))):1; const wh=face.userData.wh; wh.visible=dist<4; wh.material.opacity=.55*Math.min(1,.55/dist); }
    if(ready) fill(); else waiting.push(fill);
    return {K,kind,root,body,hair,face,cur,X,draw,detail,shadow:sh,U,bones,tongue}; }
  const thick=d=>FEW*(d<.9?1:d<9?Math.max(.05,Math.pow(.9/d,1.25)):0);   // 離多遠畫幾成的毛
  let SHM=null; function shadowM(){ if(SHM) return SHM; const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), q=g.createRadialGradient(32,32,2,32,32,31); q.addColorStop(0,'rgba(0,0,0,.62)'); q.addColorStop(.45,'rgba(0,0,0,.36)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(0,0,64,64); return SHM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}); }

  /* 走路：phase 0–1 一個循環，step 一個循環走多遠。慢走四拍（左後、左前、右後、右前），小跑對角兩拍，快跑先後腳一起蹬、再換前腳，背一弓一伸。
     腳踩著的時候往後退的速度剛好等於身體往前的速度，所以不會滑步；turn 是轉彎（弧度／秒），身體跟著彎，頭先轉 */
  const STRIDE=[[0,.24],[.55,.40],[1.3,.60],[2.4,.98],[4.5,1.25]], stride=v=>{ for(let i=1;i<STRIDE.length;i++) if(v<STRIDE[i][0]){ const [a,p]=STRIDE[i-1], [b,q]=STRIDE[i]; return lerp(p,q,(v-a)/(b-a)); } return 1.25; };
  function gait(cat,ph,step,run,gal=0,turn=0){ const P=cat.cur, TAU=Math.PI*2, duty=lerp(lerp(.64,.47,run),.29,gal), off={bl:0,fl:lerp(lerp(.25,.5,run),.47,gal),br:lerp(.5,.12,gal),fr:lerp(lerp(.75,1,run),.60,gal)}, travel=step*duty;
    for(const k of ['fl','fr','bl','br']){ const u=(ph+off[k])%1, o=OFF[k], z0=P[o+2], front=k[0]==='f', mid=front?.004:.010; let z,y=0,an=P[o+3];
      if(u<duty){ const q=u/duty; z=travel*(.5-q); an+=ss(.55,1,q)*(front?20:16)-(1-ss(0,.14,q))*(front?8:3); }
      else { const w=(u-duty)/(1-duty), e=w*w*(3-2*w), l=Math.sin(Math.PI*Math.pow(w,.8)); z=travel*(e-.5)+Math.sin(w*Math.PI)*.012*(1-gal); y=l*lerp(front?.024:.019,front?.055:.050,Math.max(run*.45,gal)); an+=front?lerp(20,-8,w)-72*Math.sin(Math.PI*Math.pow(w,.62))*(1-w*.55):lerp(16,-3,w)-30*Math.sin(Math.PI*w); }
      P[o+2]=z0+mid+z; P[o+1]+=y; P[o+3]=an; P[o]*=front?.62:.72; }
    const s1=Math.sin(ph*TAU), c1=Math.cos(ph*TAU), b2=Math.cos((ph-.08)*TAU*2), w=1-gal, sw=1-run*.6;
    // 骨盆和肩膀一左一右地擺，後腿那邊先沉下去；頭幾乎不動，只輕輕點
    P[OFF.H]+=.0075*s1*w*sw; P[OFF.H+1]+=(.0045*b2-.003)*w; P[OFF.hd]+=6*c1*w*sw; P[OFF.hd+2]+=6.5*s1*w*sw; const sf=Math.sin((ph+.25)*TAU), cf=Math.cos((ph+.25)*TAU);
    P[OFF.N]+=.0060*sf*w*sw; P[OFF.N+1]+=(-.0050*Math.cos((ph+.17)*TAU*2)-.004)*w-.010*run*w; P[OFF.nd]+=5*cf*w*sw; P[OFF.nd+2]+=6*sf*w*sw; P[OFF.K]+=.0015*sf*w; P[OFF.K+1]+=-.020*w-.0022*Math.cos((ph+.10)*TAU*2)*w-.030*gal-.008*run*w; P[OFF.K+2]+=.014+.020*Math.max(run*.5,gal)+.0030*Math.sin((ph+.10)*TAU*2)*w; P[OFF.kd+1]+=2*Math.cos((ph+.05)*TAU*2)*w;
    if(gal>.01){ const f=Math.cos((ph-.93)*TAU), h=Math.sin((ph-.05)*TAU); P[OFF.hd+1]+=(4+24*f)*gal; P[OFF.nd+1]+=(-2-15*f)*gal; P[OFF.H+2]+=.030*f*gal; P[OFF.N+2]-=.016*f*gal; P[OFF.H+1]+=(.012*h-.012)*gal; P[OFF.N+1]+=(-.014*h-.012)*gal; P[OFF.K+1]+=-.006*h*gal; P[OFF.t]+=(20-8*f)*gal; }
    P[OFF.nd]+=turn*9; P[OFF.N]+=turn*.007; P[OFF.K]+=turn*.022; P[OFF.kd]+=turn*17; P[OFF.hd]-=turn*6; P[OFF.t+2]-=turn*8; }
  const load=u=>fetch(u).then(r=>r.arrayBuffer()).then(parse);
  return {make,thick,KIND,POSES,OFF,LEN,REST,gait:SPEC.gait?(c,ph,step,run,gal=0,turn=0)=>SPEC.gait(c.cur,OFF,ph,step,run,gal,turn):gait,stride:SPEC.stride||stride,load,pose,SIT,LOAF}; };
const CAT=FURRED(), DOG=FURRED(DOG_SPEC);

/* ---------- 牠們的一天 ---------- */
CAT.load('cat.bin?v=5').catch(e=>console.warn('cat',e)); DOG.load('dog.bin?v=1').catch(e=>console.warn('dog',e));
(function(){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, R=Math.random, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), OFF=CAT.OFF;
  for(const [key,title,body] of [['cat1','柑仔','橘貓，最胖的一隻，哪裡有吃的就往哪裡坐。誰來都給摸。'],['cat2','虎仔','虎斑貓，愛在院子裡巡，走累了就揣著手趴下來。'],['cat3','火炭','黑貓，怕生，你走太急牠就跑。晚上只看得到兩隻眼睛。'],['cat4','襪仔','賓士貓，白手套、白圍兜，臉上一道倒 V。坐得很端正。'],['cat5','毛筆','一身白，只有尾巴是黑的，像剛蘸過墨。老一輩叫「雪裡拖槍」。'],['cat6','花布','三花貓，白底上有橘有黑。最小隻，最愛睡椅子。'],
    ['catpet','摸貓','瞇起眼睛，呼嚕呼嚕。'],['catshy','貓走開了','看了你一眼，走開了。'],['cataim','摸摸{貓}','摸摸{貓}'],
    ['catback','摸背','背拱起來，往你手心頂。'],['catrump','摸尾巴根','屁股翹得高高的。'],['catpaw','摸腳','把腳縮回去了。'],['cattail','摸尾巴','甩了一下尾巴。'],['catsleep','摸睡著的貓','耳朵動了一下，沒醒。'],['catbelly','摸肚子','抱住你的手，輕輕踢了兩下。'],
    ['churu','貓泥','蛋黃和羊奶打成的，給貓吃。'],['churujar','貓泥罐','拿一條貓泥，附近的貓就會過來。'],['churutake','拿起貓泥','貓都看過來了。點貓可以餵，按 Z 蹲下來牠們會輪流舔。'],['catfeed','餵貓','餵{貓}'],['churudone','貓泥吃完了','一條吃完了，貓還在舔嘴巴。'],['churunone','附近沒有貓','貓還沒走過來。'],...DOG_SPEC.TEXT]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
  const CH=SNACKS.findIndex(q=>q[2]==='churu');   // 貓泥
  const ground=(x,z)=>{ for(const b of window.__SLABS||[]) if(Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3]) return b[4]; return floorY(x,z); };   // 二進的石板比草地高四公分多
  // 牠們會待的地方：[x, z, 臉朝哪(弧度), 適合的姿勢]；椅子另外從 SEATS 找。放不下的自動略過
  const FLOOR=[
    [-3.6,6.8,.7,['side','loaf'],1],[3.4,7.6,-1.2,['sit','sphinx'],1],[.6,13.4,3.1,['loaf','sit'],1],                  // 三進的埕
    [15.6,10.45,.1,['sit','sit','sphinx'],1],[19.6,8.2,3.1,['sphinx','loaf','side'],1],[22.6,9.8,1.6,['loaf','sit'],1],[17.6,9.8,-.8,['sit','loaf'],1],   // 二進的院子：池邊看魚、石板路上
    [27.0,8.0,-2.2,['curl','loaf','side'],0],[29.4,9.2,-1.6,['sit','loaf'],0],[32.0,9.2,1.6,['sit','loaf'],0],          // 過廳：壁爐前、門邊
    [7.2,10.8,1.2,['loaf','sit'],0],[9.2,8.4,.4,['sit','curl'],0],[12.6,9.0,1.6,['sit','sphinx'],0],                    // 南廳
    [2.0,2.4,.2,['loaf','curl'],0],[-1.2,1.2,1.2,['sit','loaf'],0],                                                    // 學鳩齋
    [43.2,1.0,2.6,['sit','loaf'],0],[17.6,20.2,3.0,['loaf','curl'],0],[39.4,19.6,0,['sit','loaf'],0],                   // 灶腳、帳房前、西廂明間
    [36.6,6.6,.6,['side','sphinx'],1],[42.8,8.0,1.3,['sit','loaf'],1],[40.2,13.2,2.4,['loaf','side'],1],[49.0,9.0,1.6,['sit','sphinx'],1],
    [11.3,24.75,.3,['side','loaf','sphinx'],1],[12.6,24.8,-.3,['sit','loaf'],1]], PERCH=[   // 貓房後門外曬太陽，從貓門出去
    // 要跳上去的高處：[x, z, 離地高, 從哪裡起跳 x, z, 適合的姿勢]；東西搬走了（那裡沒有檯面）就自動略過。佛堂、供桌、放食物的桌子和灶腳不去
    [-5,1,.82,-5,1.48,'t'],[-2,1,.82,-2,1.48,'t'],[3,3.75,.78,3,3.27,'t'],[5,2.6,.82,5.56,2.6,'t'],                       // 學鳩齋：長桌、矮櫃、寫字的桌
    [-13,-.85,.42,-12.36,-.85,'b'],[-9.65,2.4,.74,-10.13,2.4,'t'],[13.6,3.5,.75,13.12,3.5,'t'],   // 頭家與客人的房間：榻、書桌
    [32.15,0,.83,32.63,0,'t'],[34.45,0,.74,34.85,0,'t'],  // 傭人房：斗櫃、圓桌（通鋪晚上要鋪被子，不上去）
    [19.65,21.95,.86,19.65,21.47,'t'],[21.46,21.95,.86,21.46,21.47,'t'],[23.3,17.3,.75,23.3,17.78,'t'],[26,17.3,.75,26,17.78,'t'],[26,20.7,.75,26,20.14,'t'],   // 帳房櫃檯、教室
    [28.1,18.25,1.18,28.58,18.25,'t'],[41.2,3.8,.84,40.96,3.21,'t'],[37.4,3.8,.83,37.4,3.24,'t']], PP={t:['sit','sit','loaf','sphinx'],b:['curl','side','loaf']}, CHAIR=['lounge','taishi','rattan','chaise','ntsofa','kissa'];
  // 貓的脾氣：shy 怕生、near 喜歡靠近人、chair 愛睡椅子、climb 愛往高處跳；home 從哪裡開始
  const WHO=[{shy:0,near:.5,chair:.35,climb:.35},{shy:.15,near:.2,chair:.15,climb:.9},{shy:.9,near:0,chair:.3,climb:1},{shy:.1,near:.25,chair:.3,climb:.6},{shy:.3,near:.15,chair:.35,climb:.75},{shy:.05,near:.35,chair:.7,climb:.55}];
  WHO.push({dog:true,shy:0,near:.3,chair:0,climb:0});   // 黑狗（18na-dog.js）排在貓後面，走路、讓路、給摸、同步都照貓的辦法；不一樣的地方看 c.dog，big 是牠比小模型大幾倍
  const DTX=(c,k)=>c.dog&&VRT['dog'+k.slice(3)]?'dog'+k.slice(3):k, LIE={curl:1,side:1,loaf:1,sphinx:1}, DSPOT=[];
  SNACKS[CH][0]=VRT.churu.title; SNACKS[CH][1]=VRT.churu.body;
  const HIT=new THREE.MeshBasicMaterial({visible:false}), hitG=new THREE.BoxGeometry(.24,.32,.46), SPOT=[];
  const cats=WHO.map((W,k)=>{ const E=W.dog?DOG:CAT, c=E.make(W.dog?0:k); scene.add(c.root); ZL_DYN.push(c.root); c.root.visible=false; const h=new THREE.Mesh(W.dog?new THREE.BoxGeometry(.15,.36,.42):hitG,HIT); h.position.y=W.dog?.18:.16; h.userData={type:'cat',cat:k,aim:()=>{ const c=cats[k], n=VRT[c.K.key].title; return reachable(c)?String(mySnack===CH&&!c.dog?VRT.catfeed.body:VRT.cataim.body).replace('{貓}',n):n; }}; c.root.add(h); pickables.push(h);
    return Object.assign(c,W,{E,kind:k,big:W.dog?c.K.size:1,hit:h,x:0,y:0,z:0,yaw:0,v:0,ph:R(),gk:0,run:0,st:'rest',pose:'sit',B:new Float32Array(E.POSES.sit),BV:new Float32Array(CAT.LEN),ft:{},wr:0,fed:0,nose:0,tap:0,rate:3,t:0,until:20+R()*40,path:[],spot:null,look:0,ly:0,lp:0,ear:1,blk:R()*4,sw:0,pet:0,said:0,stuck:0,fr:k}); });
  window.__CATS={cats,SPOT,tick,play:()=>PLAY,again:()=>{ playNext=0; }};
  const asCat=f=>{ const a=MY_WAY; MY_WAY=false; CAT_WAY=true; try{ return f(); } finally{ CAT_WAY=false; MY_WAY=a; } };
  // 廳門的門檻有二十幾公分高，貓要跳過去；門的範圍裡不算障礙
  const A=courtAxis, sill=(x,z)=>{ const a=Math.abs(x), b=Math.abs(z-A); if(a>5&&a<6.3&&b<1.3||b>5&&b<6.3&&a<1.3) return true; for(const d of DOOR_BLOCKS) if(x>d.x0-.3&&x<d.x1+.3&&z>d.z0-.3&&z<d.z1+.3) return true; return false; }, low=(x,z)=>solidAt(SOLID.body,x,z)&2;
  // 低矮的東西也算障礙（花盆、石頭、桌腳），貓比人矮，走路時看離地 20 到 40 公分；門檻跨得過去
  catIn=(x,z)=>{ const S=SOLID; if(!S.ready||sill(x,z)) return 0; const lo=Math.max(0,Math.floor((floorY(x,z)+.09)*5)), m=2<<lo; return solidAt(S.body,x,z)&m||solidAt(S.body,x+.07,z)&m||solidAt(S.body,x-.07,z)&m||solidAt(S.body,x,z+.07)&m||solidAt(S.body,x,z-.07)&m; };
  /* 找路：全宅一張 15 公分的格子，每一格畫面重看幾百格（幾秒看完一輪，門開門關自己會跟上），不必每次重量；連不到的地方先標出來，不去找 */
  const GD={h:.15,x0:-15,z0:-4.6,nx:454,nz:206,at:0,ok:null,lab:null,ready:false}; { const n=GD.nx*GD.nz; GD.ok=new Uint8Array(n); GD.lab=new Int32Array(n); GD.big=new Uint8Array(n); GD.g=new Float32Array(n); GD.from=new Int32Array(n); GD.done=new Uint8Array(n); GD.q=new Int32Array(n); }
  // 狗比貓高、比貓寬：離地 20 到 60 公分、左右各 12 公分都要是空的；和室、佛堂、灶腳、貓門不去（DOG_SPEC.NO）
  function fits(x,z){ for(const q of DOG_SPEC.NO) if(x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]) return false; if(x>TATAMI.x0-.1&&x<TATAMI.x1&&z>TATAMI.z0-.1&&z<TATAMI.z1) return false; const S=SOLID; if(!S.ready||sill(x,z)) return true; const m=6<<Math.max(0,Math.floor((floorY(x,z)+.09)*5)); return !((solidAt(S.body,x,z)|solidAt(S.body,x+.12,z)|solidAt(S.body,x-.12,z)|solidAt(S.body,x,z+.12)|solidAt(S.body,x,z-.12))&m); }
  function scan(count){ const G=GD, n=G.nx*G.nz; asCat(()=>{ for(let c=0;c<count;c++){ const k=G.at; const x=G.x0+(k%G.nx)*G.h, z=G.z0+Math.floor(k/G.nx)*G.h; G.ok[k]=walkable(x,z)?1:0; G.big[k]=G.ok[k]&&fits(x,z)?1:0; if(++G.at>=n){ G.at=0; label(); break; } } }); }
  function label(){ const G=GD, {ok,lab,q,nx}=G, n=nx*G.nz; lab.fill(0); let id=0; for(let s=0;s<n;s++){ if(!ok[s]||lab[s]) continue; id++; let a=0, b=0; q[b++]=s; lab[s]=id; while(a<b){ const k=q[a++], i=k%nx; for(const m of [i?k-1:-1,i<nx-1?k+1:-1,k-nx,k+nx]) if(m>=0&&m<n&&ok[m]&&!lab[m]){ lab[m]=id; q[b++]=m; } } } G.ready=true; }
  function near(p,ok=GD.ok){ const G=GD, i0=Math.round((p.x-G.x0)/G.h), j0=Math.round((p.z-G.z0)/G.h); let best=-1, bd=9; for(let a=-4;a<=4;a++) for(let b=-4;b<=4;b++){ const i=i0+a, j=j0+b; if(i<0||j<0||i>=G.nx||j>=G.nz) continue; const k=j*G.nx+i, d=Math.hypot(a,b); if(ok[k]&&d<bd){ bd=d; best=k; } } return best; }
  // 下雨：wet() 有沒有在下，inRain 那個地方會不會淋到（簷下淋不到，18r-rain.js）。下雨時沿著屋簷下走，非過院子不可就用跑的
  const wet=()=>typeof WX!=='undefined'&&WX.rain>.05, inRain=(x,z)=>wet()&&RAINY.sky(x,z);
  function findWay(a,b,dog){ const rainy=wet(), G=GD, {g,from,done,nx,lab}=G, ok=dog?G.big:G.ok, n=nx*G.nz, s=near(a,ok), t=near(b,ok); if(!G.ready||s<0||t<0||lab[s]!==lab[t]) return null; g.fill(1e9); done.fill(0); const ti=t%nx, tj=Math.floor(t/nx), open=[[0,s]]; g[s]=0; from[s]=-1;
    const push=e=>{ let k=open.push(e)-1; while(k){ const q=(k-1)>>1; if(open[q][0]<=open[k][0]) break; [open[q],open[k]]=[open[k],open[q]]; k=q; } }, pop=()=>{ const top=open[0], l=open.pop(); if(open.length){ open[0]=l; let k=0; for(;;){ const a=2*k+1; let m=k; if(a<open.length&&open[a][0]<open[m][0]) m=a; if(a+1<open.length&&open[a+1][0]<open[m][0]) m=a+1; if(m===k) break; [open[m],open[k]]=[open[k],open[m]]; k=m; } } return top; };
    while(open.length){ const k=pop()[1]; if(done[k]) continue; done[k]=1; if(k===t) break; const i=k%nx, j=Math.floor(k/nx); for(let di=-1;di<=1;di++) for(let dj=-1;dj<=1;dj++){ const ii=i+di, jj=j+dj; if(!di&&!dj||ii<1||jj<1||ii>=nx-1||jj>=G.nz-1) continue; const m=jj*nx+ii; if(!ok[m]||done[m]||di&&dj&&!(ok[k+di]&&ok[k+dj*nx])) continue; const w=(di&&dj?1.414:1)*(ok[m-1]&&ok[m+1]&&ok[m-nx]&&ok[m+nx]?1:2.4)*(rainy&&RAINY.sky(G.x0+ii*G.h,G.z0+jj*G.h)?7:1), c=g[k]+w; if(c<g[m]){ g[m]=c; from[m]=k; push([c+Math.hypot(ii-ti,jj-tj),m]); } } }
    if(!done[t]) return null; const C=[]; for(let k=t;k>=0;k=from[k]) C.push(k); C.reverse(); const P=k=>({x:G.x0+(k%nx)*G.h,z:G.z0+Math.floor(k/nx)*G.h});
    const see=(p,q)=>{ const in2=rainy&&!RAINY.sky(p.x,p.z)&&!RAINY.sky(q.x,q.z), L=Math.hypot(q.x-p.x,q.z-p.z), m=Math.ceil(L/.07), lat=dog?.15:.09, nxh=L?-(q.z-p.z)/L*lat:0, nzh=L?(q.x-p.x)/L*lat:0; for(let e=1;e<m;e++) for(const w of [-1,1]){ const x=p.x+(q.x-p.x)*e/m+nxh*w, z=p.z+(q.z-p.z)*e/m+nzh*w; if(!ok[Math.round((z-G.z0)/G.h)*nx+Math.round((x-G.x0)/G.h)]||in2&&RAINY.sky(x,z)) return false; } return true; };
    const out=[]; let i=0, cur=P(C[0]); while(i<C.length-1){ let j=Math.min(C.length-1,i+70); while(j>i+1&&!see(cur,P(C[j]))) j--; cur=P(C[j]); out.push(cur); i=j; } out.push({x:b.x,z:b.z}); return out; }
  function setup(){ scan(1e9); for(const [x,z,yaw,poses,out] of FLOOR) if(asCat(()=>walkable(x,z))) SPOT.push({x,z,yaw,poses,out:!!out,h:ground(x,z),by:null});
    SEATS.forEach((q,si)=>{ const h=q.fit&&q.fit.top; if(!CHAIR.includes(q.kind)||!(h>.4)) return; const a=q.ap||seatApproach(q); if(!asCat(()=>walkable(a.x,a.z))) return; SPOT.push({x:q.x,z:q.z,yaw:Math.atan2(a.x-q.x,a.z-q.z),poses:['curl','loaf','curl'],si,ap:{x:a.x,z:a.z},h,by:null}); });
    for(const [x,z,up,ax,az,k] of PERCH){ const h=floorY(x,z)+up, b=solidAt(SOLID.body,x,z); if(!(b&1<<Math.floor((h-.04)*5))||b&1<<Math.floor((h+.25)*5)||!asCat(()=>walkable(ax,az))) continue; const near=[]; SEATS.forEach((q,i)=>{ if(Math.hypot(q.x-x,q.z-z)<(q.kind==='rmlie'?2.4:1)) near.push(i); }); SPOT.push({x,z,yaw:Math.atan2(ax-x,az-z),poses:PP[k],high:true,near,ap:{x:ax,z:az},h,by:null}); }
    const VIA=v=>v.map(([x,z,h,sky])=>({x,z,h:floorY(x,z)+h,sky}));
    for(const q of CAT_SPOTS){ const ap=q.ap&&{x:q.ap[0],z:q.ap[1]}, at=ap||q; if(!asCat(()=>walkable(at.x,at.z))) continue; SPOT.push(Object.assign({},q,{ap,h:floorY(q.x,q.z)+q.h,via:VIA(q.via),alt:q.alt&&{ap:{x:q.alt.ap[0],z:q.alt.ap[1]},via:VIA(q.alt.via)},by:null})); }   // 貓房（18la-guoshui.js）
    const order=SPOT.filter(s=>!s.ap&&!s.sec).sort(()=>R()-.5); for(const q of DOG_SPEC.ROUND){ const d=q.den?DOGDEN:null, k=near(d?d.ap:q,GD.big); if(k>=0) DSPOT.push({...q,h:d?d.h:ground(q.x,q.z),ap:d?d.ap:null,dry:!!d,out:false,by:null}); }
    cats.forEach((c,i)=>{ if(c.dog){ if(!DSPOT.length) return; c.ri=Math.floor(R()*DSPOT.filter(s=>!s.meal).length); const s=DSPOT[c.ri]; s.by=c; Object.assign(c,{spot:s,x:s.x,z:s.z,y:s.h,yaw:s.yaw,up:s.ap||null}); settle(c); c.B.set(DOG.POSES[c.pose]); c.root.visible=true; return; } const s=(i===0||i===5)&&SPOT.find(q=>q.nest===i+1&&!q.by)||c.chair>.5&&SPOT.find(q=>q.si!=null&&!q.by)||order.find(q=>!q.by); if(!s) return; s.by=c; c.spot=s; c.x=s.x; c.z=s.z; c.y=s.h; c.yaw=s.yaw; c.up=s.ap||null; c.via=s.via; c.pose=s.poses[Math.floor(R()*s.poses.length)]; c.B.set(CAT.POSES[c.pose]); c.root.visible=true; }); }
  let set=false, clk=0, lastGo=-9;
  const used=i=>ME.seat===i||occupied(i), taken=s=>s.si!=null&&used(s.si)||!!s.near&&s.near.some(used);   // 桌邊坐了人就不上桌
  // 去哪裡：近的先，走得到才去（關著的門過不去）
  // 狗照順序巡（DOG_SPEC.ROUND）；下雨時淋得到的站跳過，走不到的站四分鐘後再試
  // 開飯：盆裡有飯就去吃，貞姨還在盛就坐在旁邊等；吃完接著喝水、進狗屋睡
  const mealAt=()=>{ const k=DOGMEAL.call?'wait':DOGMEAL.food>.03?'eat':''; return k&&DSPOT.find(s=>s.meal===k&&!(s.no>clk)); };
  function patrol(c,opt){ if(clk-lastGo<=.15||!DSPOT.length) return false; const rainy=wet(), ms=mealAt(); if(ms){ if(ms===c.spot){ settle(c); return true; } lastGo=clk; if(walk(c,ms,gap(c,ms)>4)){ if(c.spot) c.spot.by=null; c.spot=ms; ms.by=c; c.pace=1.1; c.ri=DSPOT.findIndex(s=>s.act==='drink')-1; return true; } ms.no=clk+30; }
    for(let n=0;n<DSPOT.length;n++){ c.ri=(c.ri+1+DSPOT.length)%DSPOT.length; const s=DSPOT[c.ri]; if(s.meal||s===c.spot||s.no>clk||rainy&&!s.dry&&RAINY.sky(s.x,s.z)) continue; lastGo=clk;
      if(!walk(c,s.ap||s,opt.run)){ s.no=clk+240; return false; } if(c.spot) c.spot.by=null; c.spot=s; s.by=c; c.pace=R()<.3?1.7+R()*.3:.85+R()*.25; return true; } return false; }
  function go(c,opt={}){ if(c.dog) return patrol(c,opt); const day=SKY_DAY>.4, rainy=wet(); let L=SPOT.filter(s=>!s.by&&!(s.no&&s.no[c.kind]>clk)&&!taken(s)&&!(rainy&&(s.out||RAINY.sky(s.x,s.z)))); L=L.map(s=>({s,d:Math.hypot(s.x-c.x,s.z-c.z)*(.6+R()*.9)+(s.si!=null?(1-c.chair)*7-2:s.high?(1-c.climb)*7-3:0)+(s.out&&!day?4:0)+(s.far||0)+(s.bias?s.bias(c):0)+(s.sky&&held(c,s.via,s)?99:0)+(s.via?(c.stay||0)*2.4-Math.min(30,(c.away||0)*1.5):0)+(c.was&&c.was.includes(s)?5:0)+(opt.away?-Math.min(8,Math.hypot(s.x-(opt.from||ME).x,s.z-(opt.from||ME).z))*2:0)})).sort((a,b)=>a.d-b.d).slice(0,4);
    if(L.length&&clk-lastGo>.15){ lastGo=clk; const s=L[0].s; if(walk(c,s.ap||s,opt.run)){ if(c.spot) c.spot.by=null; c.spot=s; s.by=c; return true; } (s.no||(s.no={}))[c.kind]=clk+240; } return false; }   // 一次只找一條路，走不到的先記著
  // 有貓要穿過和室的暗門（dsecret）：門自己讓開一條縫
  window.__catAtDoor=D=>cats.some(c=>{ if(!c.root.visible||c.z<D.z0-.9||c.z>D.z1+.9||Math.abs(c.x-7.5)>1.3) return false; if(Math.abs(c.x-7.5)<.42) return true; if(CRE.led) return c.st==='walk'&&(7.5-c.x)*Math.sin(c.yaw)>.2; const s=c.x>7.5; return c.st==='walk'&&c.path.slice(0,3).some(q=>q.x>7.5!==s&&q.z>D.z0-.6&&q.z<D.z1+.6); });
  // 空中步道上有別的貓擋著（步道只有一隻寬）；下來時兩頭（via、alt）挑沒被擋的那頭
  function held(c,via,s){ const P=[...via,s].filter(q=>q.sky); return cats.some(o=>{ if(o===c||!o.up||o.y<1.9) return false; for(let i=1;i<P.length;i++){ const a=P[i-1], b=P[i], dx=b.x-a.x, dz=b.z-a.z, k=clamp(((o.x-a.x)*dx+(o.z-a.z)*dz)/(dx*dx+dz*dz||1),0,1); if(Math.hypot(a.x+dx*k-o.x,a.z+dz*k-o.z)<.28) return true; } return false; }); }
  function exit(c){ const s=c.spot; if(!c.up||!s||!s.alt||c.st!=='rest') return; const E=[{ap:s.ap,via:s.via},s.alt], F=E.filter(e=>!held(c,e.via,s)), e=(F.length?F:E)[Math.floor(R()*(F.length||2))]; c.up=e.ap; c.via=e.via; }
  function walk(c,to,run){ exit(c); const from=c.up?c.up:{x:c.x,z:c.z}; const r=findWay(from,to,c.dog); if(!r) return false; c.path=r.map(q=>({x:q.x,z:q.z})); c.run=run?1:0; c.goal=to; c.stuck=0; if(c.up) down(c); else { c.st='walk'; c.t=0; } return true; }
  function jump(c,to,h,then){ c.st='jump'; c.t=0; c.j={t0:Math.round(performance.now()),x0:c.x,y0:c.y,z0:c.z,x1:to.x,y1:h,z1:to.z,d:.34+.16*Math.max(.38,Math.abs(h-c.y)),yaw:Math.atan2(to.x-c.x,to.z-c.z),then}; }
  // 跳臺：一階一階上去、照原路下來
  // 空中步道（sky）上的兩點之間用走的，其餘用跳的
  function climb(c,pts,then){ const q=pts[0], next=pts.length>1?()=>climb(c,pts.slice(1),then):then; if(c.dog||c.sky&&q.sky){ c.st='beam'; c.t=0; c.bm={x:q.x,z:q.z,h:q.h,then:next}; } else { jump(c,q,q.h,next); c.sky=!!q.sky; } }
  function land(c,then){ if(typeof then==='function') then(); else if(then==='walk'){ c.up=null; c.st='walk'; c.t=0; } else { c.up=c.spot&&c.spot.ap; c.via=c.spot&&c.spot.via; settle(c); } }
  function down(c){ climb(c,[...(c.via||[])].reverse().concat({x:c.up.x,z:c.up.z,h:ground(c.up.x,c.up.z)}),'walk'); c.via=null; }
  function rest(c,pose,sec){ c.st='rest'; c.t=0; c.pose=pose; c.until=sec; c.act=null; c.rate=pose==='curl'||pose==='side'?1.6:3; c.low=(pose==='curl'||pose==='side'||pose==='loaf'||pose==='sphinx')&&c.B[OFF.H+1]>.12?(pose==='curl'&&!c.up?2.3:.75):0; }
  const HOW={stand:()=>5,sit:()=>18+R()*45,loaf:()=>60+R()*150,sphinx:()=>40+R()*90,curl:()=>150+R()*260,side:()=>90+R()*150};
  function settle(c){ const s=c.spot; if(c.dog){ const p=s?s.poses[Math.floor(R()*s.poses.length)]:'sit'; rest(c,p,(s?s.sec:15)*(.7+R()*.7)*(LIE[p]&&SKY_DAY<.35?1.5:1)); if(s&&s.act) c.act={k:s.act==='drink'?'eat':s.act,end:s.meal?36:3+R()*3}; return; } if(s){ c.was=[s,...(c.was||[])].slice(0,4); if(s.via){ c.stay=(c.stay||0)+1; c.away=0; } else { c.stay=0; c.away=(c.away||0)+1; } }   // 在貓房待久了就出去走走，出去久了又想回來
    const night=SKY_DAY<.35; let p=s?s.poses[Math.floor(R()*s.poses.length)]:'sit'; if(night&&!(s&&s.sec)&&R()<.5) p=p==='sit'?'loaf':'curl'; rest(c,p,s&&s.sec?s.sec*(.7+R()*.8):HOW[p]()*(night?1.6:1)*(s&&s.high?.45:1)); }
  const awake2=n=>n!=='curl'&&n!=='side';
  /* 姿勢過渡：每個數字用彈簧靠過去（起步和停下都是慢的）。腳踩在地上的時候不能拖著滑，要挪位置就一隻一隻抬起來踏過去 */
  const FEET=['bl','fr','br','fl'], CHAN=[]; for(let i=0;i<CAT.LEN;i++) CHAN.push(FEET.some(k=>i>=OFF[k]&&i<OFF[k]+5)?1:0);
  const spring=(c,i,T,w,dt)=>{ const y=c.B[i]-T, e=Math.exp(-w*dt), q=(c.BV[i]+w*y)*dt; c.B[i]=T+(y+q)*e; c.BV[i]=(c.BV[i]-w*q)*e; };
  function ease(c,T,rt,dt){ const w=rt*1.75, step=c.st==='rest'&&c.gk<.3; const dn=c.dog&&step?(Math.abs(T[OFF.H+1]-c.B[OFF.H+1])+Math.abs(T[OFF.N+1]-c.B[OFF.N+1])>.05?1:0):0, sit=T[OFF.H+1]<.1&&T[OFF.N+1]>.15;   // 狗趴下、起身都是前半身先，坐下是屁股先
    for(let i=0;i<T.length;i++) if(!CHAN[i]||!step) spring(c,i,T[i],dn&&i<OFF.t?w*((i<OFF.N)!==sit?.72:1.3):w,dt); if(!step){ c.ft={}; return; }
    let busy=0; for(const k of FEET) if(c.ft[k]) busy++;
    for(const k of FEET){ const o=OFF[k], f=c.ft[k], far=Math.hypot(T[o]-c.B[o],T[o+2]-c.B[o+2]);
      if(f){ f.t+=dt/f.d; const u=Math.min(1,f.t), e=u*u*(3-2*u); for(let j=0;j<5;j++) c.B[o+j]=lerp(f.a[j],T[o+j],e); c.B[o+1]+=Math.sin(Math.PI*u)*f.h; c.B[o+3]-=Math.sin(Math.PI*u)*18; if(u>=1){ c.ft[k]=null; for(let j=0;j<5;j++) c.BV[o+j]=0; } }
      else if(T[o+1]<.02&&c.B[o+1]<.02&&far>.012){ spring(c,o+3,T[o+3],w,dt); if(busy<(far>.09?2:1)){ busy++; c.ft[k]={t:0,d:.17+far*.7,h:.010+Math.min(.022,far*.16),a:[...c.B.subarray(o,o+5)]}; } }
      else for(let j=0;j<5;j++) spring(c,o+j,T[o+j],w,dt); } }

  /* ---------- 有人走過來 ----------
     WK：正在走的人（自己、別的訪客、傭人）。快踩到了就起身往旁邊讓；人這邊也會繞開，或停一下等牠起來 */
  const WK=[], onFloor=c=>c.root.visible&&!c.up&&c.st!=='beam'&&c.st!=='jump'&&c.st!=='hop';
  function walkers(){ WK.length=0; if(ME.seat<0&&!ME.fly&&!(ME.jy>.25)) WK.push({me:true,x:ME.x,z:ME.z,vx:ME.vx||0,vz:ME.vz||0});
    for(const [,o] of others){ const g=o.av.g.position, vx=num(o.p.vx), vz=num(o.p.vz); if(num(o.p.s,-1)<0) WK.push({x:g.x,z:g.z,vx,vz}); }
    for(const id in NPC){ const n=NPC[id]; if(!n||n.lie||n.seated||n.away||!n.g.visible||n.act!=='walk'||!n.path.length) continue; const t=n.path[0], d=Math.hypot(t.x-n.x,t.z-n.z)||1, v=Math.max(n.v||0,.7); WK.push({x:n.x,z:n.z,vx:(t.x-n.x)/d*v,vz:(t.z-n.z)/d*v,n}); }
    for(const c of cats) if(c.dog&&c.root.visible&&c.st==='walk') WK.push({x:c.x,z:c.z,vx:Math.sin(c.yaw)*c.v,vz:Math.cos(c.yaw)*c.v,c});   // 狗走過來，貓會讓開
    for(const w of WK) w.v=Math.hypot(w.vx,w.vz); }
  // 貓身體的中線到一點的距離（長約三十公分）
  const bodyGap=(c,x,z)=>{ const L=c.st==='rest'&&(c.pose==='curl'||c.pose==='sit')?.06*c.big:.15*c.big, s=Math.sin(c.yaw), k=Math.cos(c.yaw), t=clamp((x-c.x)*s+(z-c.z)*k,-L,L); return Math.hypot(x-c.x-s*t,z-c.z-k*t); };
  const clear=(a,b)=>{ const L=Math.hypot(b.x-a.x,b.z-a.z), n=Math.ceil(L/.1); return asCat(()=>{ for(let i=1;i<=n;i++) if(!walkable(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)) return false; return true; }); };
  function dodge(c){ if(c.dgt>0||!onFloor(c)) return false; const deep=c.st==='rest'&&!awake2(c.pose), T=deep?1.5:1.05;
    for(const w of WK){ const dx=c.x-w.x, dz=c.z-w.z, d=Math.hypot(dx,dz); if(w.c===c||w.c&&c.pl||w.v<.25||d>2.6||d<1e-3) continue; const ux=w.vx/w.v, uz=w.vz/w.v, al=dx*ux+dz*uz, sd=dx*-uz+dz*ux; if(al<-.05||al>(w.me?.45+w.v*.12:Math.max(.5,w.v*T))||Math.abs(sd)>.40) continue;
      // 往路的外側讓；那邊過不去就換另一邊，再不行就往前跑開
      const s0=sd>=0?1:-1; for(const [s,off] of [[s0,.62],[s0,.48],[-s0,.62],[-s0,.5]]) for(const f of [.15,.4,-.1]){ const q=off+(c.dog?.15:0)-(s===s0?Math.abs(sd):-Math.abs(sd)), to={x:c.x-uz*s*q+ux*f,z:c.z+ux*s*q+uz*f}; if(!clear(c,to)) continue;
        if(c.dog&&c.st==='walk'&&!c.dg&&c.spot) c.ri--;   /* 狗讓完路，接著去原來那一站 */ if(c.spot){ c.spot.by=null; if(!c.dog) (c.spot.no||(c.spot.no={}))[c.kind]=clk+60; c.spot=null; } c.path=[to]; c.goal=to; c.st='walk'; c.t=0; c.dg=1; c.run=0; c.act=null; c.pet=0; c.dgt=.7; c.stuck=0; return true; }
      if(!c.fol&&go(c,{away:true,run:true,from:CRE.nearest(c.x,c.z)})){ c.dgt=1.2; return true; } c.dgt=.4; }
    return false; }
  // 傭人往前看：前面地上有貓就繞，太近就等牠起來（最多等兩秒）
  window.__catAhead=(n,ux,uz)=>{ let x=0,z=0,wait=false,any=false; for(const c of cats){ if(!onFloor(c)) continue; const rx=c.x-n.x, rz=c.z-n.z, al=rx*ux+rz*uz, sd=rx*-uz+rz*ux; if(al<0||al>.95||Math.abs(sd)>.42) continue; any=true; const s=sd>=0?-1:1; x+=-uz*s; z+=ux*s; if(al<.6&&Math.abs(sd)<.32) wait=true; }
    if(!any){ n.catT=0; return null; } if(wait){ n.catT=(n.catT||0)+1; if(n.catT>6) wait=false; } return {x,z,wait}; };
  // 自己走路碰到貓：貼著繞過去；牠一時讓不開，半秒後放行
  let hitAt=0; catStop=(x,z)=>{ for(const c of cats){ if(!onFloor(c)||c.fol&&c.st==='walk') continue; const g=bodyGap(c,x,z); if(g>(c.dog?.33:.27)||g>=bodyGap(c,ME.x,ME.z)) continue; const t=performance.now(); if(t-hitAt>1400) hitAt=t; if(t-hitAt<600) return true; } return false; };

  /* ---------- 摸 ----------
     準心或滑鼠指著，毛會亮一點；點下去那個地方的毛壓下去、泛開一圈，手伸過去。摸頭、背、尾巴根、腳、肚子反應不同 */
  let hov=null; const reachable=c=>Math.hypot(ME.x-c.x,ME.z-c.z)<2.4; window.__catHover=u=>{ const c=u&&u.type==='cat'?cats[u.cat]:null; hov=c&&reachable(c)?c:null; };
  window.__catTap=()=>{ const h=pickAt(innerWidth/2,innerHeight/2), u=h&&h.object.userData; if(!u||u.type!=='cat'||!reachable(cats[u.cat])) return false; act(h); return true; };
  const REST=CAT.REST, _a=V(), _b=V(), _m=new THREE.Matrix4(), TP=V();
  // 滑鼠那條線最靠近哪一節骨頭：就是摸到哪裡
  function touched(c){ let best=-1, bd=9; const R0=ray.ray; c.root.updateMatrixWorld(); for(let i=0;i<REST.length;i++){ _a.addVectors(REST[i][0],REST[i][1]).multiplyScalar(.5).applyMatrix4(c.bones[i].matrixWorld).applyMatrix4(c.root.matrixWorld); const d=R0.distanceToPoint(_a)-(i<5?.055:i===6?.045:i>=25?.012:.018)*c.big+R0.origin.distanceTo(_a)*.05; if(d<bd){ bd=d; best=i; } }
    if(best<0) return {i:3,part:'back'}; _a.addVectors(REST[best][0],REST[best][1]).multiplyScalar(.5).applyMatrix4(c.bones[best].matrixWorld).applyMatrix4(c.root.matrixWorld); R0.closestPointToPoint(_a,_b); const k=(best<5?.05:best<9?.035:.014)*c.big, L=_b.distanceTo(_a); TP.copy(_a).addScaledVector(_b.sub(_a),L>k?k/L:1).addScaledVector(R0.direction,-(best<9?.035:.01));
    _b.copy(TP); c.root.worldToLocal(_b); _b.applyMatrix4(_m.copy(c.bones[best].matrixWorld).invert()); c.U.uHit.value.set(_b.x,_b.y,_b.z,0);
    return {i:best,part:best===0?'rump':best<5?'back':best<9?'head':best<25?'paw':best<27?'rump':'tail',leg:['fl','fr','bl','br'][(best-9)>>2]}; }
  // 伸出去的手：摸一秒，餵的時候一直伸著；地上的貓要蹲下來才摸得到，摸完自己站起來
  const PET={t:9,k:0,c:null,feed:0,stoop:0}; window.__petHand=g=>{ const fp=g===FPV.g; if(fp) g.position.set(0,-1.57,0); const on=PET.t<1.6||PET.feed>0&&!!PET.c; PET.k+=((on?1:0)-PET.k)*.2; if(PET.k<.02||!PET.c) return null; if(PET.feed>0) mouth(PET.c,TP);
    g.updateWorldMatrix(true,false); _a.copy(TP); if(!(PET.feed>0)){ _a.y+=.05; _a.x+=.018*Math.sin(PET.t*9)*Math.cos(ME.yaw); _a.z-=.018*Math.sin(PET.t*9)*Math.sin(ME.yaw); } g.worldToLocal(_a);
    if(fp){ _b.set(.17,1.38,0); const L=_a.distanceTo(_b), q=clamp(L-.47,0,.2)*PET.k; _b.subVectors(_a,_b).multiplyScalar(q/L); _a.sub(_b); g.position.add(_b); }   // 往前傾，手才到得了
    return {p:_a.clone(),k:PET.k,hold:mySnack===CH}; };
  const mouth=(c,out)=>out.set(0,.268,.252).applyMatrix4(c.bones[6].matrixWorld).applyMatrix4(c.root.matrixWorld);
  function reachFor(c,sec){ PET.t=0; PET.c=c; if(c.y-floorY(ME.x,ME.z)<.5&&ME.seat<0&&!ME.fly&&Math.hypot(ME.x-c.x,ME.z-c.z)<1.7){ if(!ME.crouch){ ME.crouch=true; PET.auto=true; pushPresence(); } PET.stoop=sec; PET.aim=1.1; } }
  function tapEvery(c,k,txt){ if(c.last!==k||clk-(c.lastT||0)>7){ c.last=k; toast(VRT[c.K.key].title+'：'+(VRT[DTX(c,txt)].body||''),2600); } c.lastT=clk; }
  ACTION_TYPES.add('cat'); window.__catAct=u=>{ const c=cats[u.cat], T=VRT[c.K.key];
    if(!reachable(c)){ toast(T.title+'：'+T.body,5500); c.said=1; return; }
    if(mySnack===CH&&!c.dog){ feed(c); return; }
    const q=touched(c); reachFor(c,2.4); myEmote=['give',Date.now()]; pushPresence(true); c.tap+=1;
    if(!c.said){ c.said=1; c.lastT=clk; c.last='x'; toast(T.title+'：'+T.body,5500); }
    const h=c.U.uHit.value, d={i:u.cat,p:q.part,l:q.leg||'',r:Math.round(R()*1000)/1000,h:[h.x,h.y,h.z].map(v=>Math.round(v*1e4)/1e4)}; if(c.shy>.6&&c.fed<1&&onFloor(c)&&awake2(c.pose)&&c.tap>1+R()*2||c.tap>9){ c.tap=0; d.o=1; } CRE.say('cats',d); };
  // 摸了、餵了：動作的人自己馬上看到，別人也看得到；貓怎麼想由管貓的那台電腦決定（07c-creatures.js）
  function stroked(d,from){ const c=cats[d.i], boss=!CRE.led; if(d.full){ if(boss) for(const q of cats) if(q.fol&&q.fed>.4&&(!q.fh||q.fh.id===(from||MY_PID))){ q.wash=1; q.near=Math.min(.9,q.near+.12); } return; } if(!c) return; if(boss&&c.pl) endPlay();
    if(d.fd){ if(boss){ if(!c.fol){ c.nose=9; c.fol=1; } if(c.st==='rest') c.act=null; } return; }
    if(d.lk){ c.lkT=clk+.9; if(boss&&c.st==='rest'){ c.act={k:'lick',end:c.t+.9}; if(from) c.fed+=.1; c.nose=9; } return; }
    const q={part:d.p,leg:OFF[d.l]!=null?d.l:'fl'}, r=num(d.r), tapEvery2=(...a)=>{ if(!from) tapEvery(...a); }; if(from&&Array.isArray(d.h)) c.U.uHit.value.set(num(d.h[0]),num(d.h[1]),num(d.h[2]),0);
    if(d.o){ if(!boss||go(c,{away:true,run:c.shy>.6,from:from?CRE.folk().find(p=>p.id===from):ME})) tapEvery2(c,'shy','catshy'); return; }
    if(!boss){ if(c.st!=='rest'&&!(c.st==='walk'&&c.y<ground(c.x,c.z)+.1)) return; } else if(c.st==='walk'&&!c.up){ c.path=[]; c.goal=null; c.dg=0; if(c.spot){ c.spot.by=null; c.spot=null; } rest(c,'stand',10+R()*8); } if(boss){ if(c.st!=='rest') return; c.until=Math.max(c.until,c.t+14); }
    const deep=!awake2(c.pose), act=(k,s)=>{ if(boss){ c.pet=0; c.act={k,end:c.t+s}; } }, room=!c.up||c.y-ground(c.up.x,c.up.z)>.6;
    if(deep){ if(q.part==='paw'||q.part==='back'&&c.pose==='side'&&r<.5){ c.kick=1.3; tapEvery2(c,'belly',c.pose==='side'?'catbelly':'catpaw'); } else { c.eL=c.eR=1.6; if(q.part==='head'&&boss) c.pet=3; tapEvery2(c,'sleep','catsleep'); } }
    else if(q.part==='head'){ if(boss){ if(c.act&&c.act.k!=='arch') c.act=null; c.pet=5.5; } tapEvery2(c,'head','catpet'); }
    else if(q.part==='back'){ if(room) act('arch',2.4); c.sw=1.5; tapEvery2(c,'back','catback'); }
    else if(q.part==='rump'){ if(room) act('butt',2.6); tapEvery2(c,'rump','catrump'); }
    else if(q.part==='tail'){ c.sw=2.2; c.X.wagA=22; c.look=1.2; c.ly=(r<.5?-1:1)*80; c.eyeU=0; tapEvery2(c,'tail','cattail'); }
    else { c.paw=.7; c.pk=q.leg; tapEvery2(c,'paw','catpaw'); } }

  /* ---------- 貓泥 ----------
     誰手上拿著，附近的貓就聞過去：先近的，怕生的最後；人走牠們跟著走，停下來就圍在前面坐著等、站起來討。點貓是餵牠（人會蹲下來），蹲著不動牠們輪流舔。一條大約舔四十秒 */
  let HOLD=[], left=1; const ring=[[.06,.60],[.72,.62],[-.66,.62],[1.40,.68],[-1.32,.68],[2.0,.8]], side=[[1.15,.75],[-1.15,.75],[1.75,.95],[-1.75,.95],[2.5,1.05],[-2.5,1.05]];
  function treat(dt){ HOLD.length=0; PET.t+=dt; PET.feed-=dt; PET.aim-=dt;
    if(mySnack===CH&&!ME.fly) HOLD.push({me:true,id:MY_PID,x:ME.x,z:ME.z,yaw:ME.yaw,low:ME.crouch,v:Math.hypot(ME.vx||0,ME.vz||0),vx:ME.vx||0,vz:ME.vz||0,hy:floorY(ME.x,ME.z)+(ME.crouch?.55:1.05)}); else { left=1; if(PET.feed>0) PET.feed=0; }
    for(const [id,o] of others) if(num(o.p.sn,-1)===CH&&!o.p.fy){ const g=o.av.g; HOLD.push({id,x:g.position.x,z:g.position.z,yaw:g.rotation.y,low:!!o.p.cr,v:Math.hypot(num(o.p.vx),num(o.p.vz)),vx:num(o.p.vx),vz:num(o.p.vz),hy:g.position.y+(o.p.cr?.55:1.05)}); }
    // 蹲下與站起來
    const moving=keys.has('w')||keys.has('a')||keys.has('s')||keys.has('d')||ME.path.length; if(PET.auto&&((PET.stoop-=dt)<0||moving||!ME.crouch)){ if(ME.crouch){ ME.crouch=false; pushPresence(); } PET.auto=false; }
    const tall=PET.c&&PET.c.dog&&!LIE[PET.c.pose], NEAR=PET.c&&PET.c.dog?.95:.64; ME.dip=ME.crouch&&(PET.auto||PET.feed>0)?(tall?.06:.38):0;   // 狗高，不用蹲到底，也站遠一點
    if(PET.auto&&PET.aim>0&&PET.c&&!moving){ const dx=PET.c.x-ME.x, dz=PET.c.z-ME.z, L=Math.hypot(dx,dz); if(L>NEAR) tryMove(dx/L*Math.min(L-NEAR,dt*1.3),dz/L*Math.min(L-NEAR,dt*1.3),true); }   // 挪近一步
    if(PET.aim>0&&PET.c){ if(PET.feed>0) mouth(PET.c,TP); const e=TP, dx=e.x-ME.x, dz=e.z-ME.z, L=Math.hypot(dx,dz); if(L>.25){ ME.targetYaw=Math.atan2(-dx,-dz); ME.targetPitch=Math.max(-1.1,Math.atan2(e.y-ME.eye,L)); } }
    // 舔
    for(const c of cats) c.lk=0; const h=HOLD[0]; if(!h||!h.me) return; const near=cats.filter(c=>c.fol&&c.st==='rest'&&Math.hypot(c.x-ME.x,c.z-ME.z)<1.15);
    if(PET.feed<=0&&ME.crouch&&h.v<.2&&near.length&&(!PET.auto||PET.stoop>1)){ const c=near.map(c=>[c,c.fed+Math.abs(wrap(Math.atan2(ME.x-c.x,ME.z-c.z)-ME.yaw))*1.2]).sort((a,b)=>a[1]-b[1])[0][0]; PET.c=c; PET.feed=3.6; }
    const c=PET.c; if(PET.feed>0&&c){ if(c.st!=='rest'||Math.hypot(c.x-ME.x,c.z-ME.z)>1.7){ if(c.st!=='walk') PET.feed=0; return; } if(PET.k>.8){ c.lk=1; if((lkSay-=dt)<0){ lkSay=.4; CRE.say('cats',{i:c.kind,lk:1}); } if(!CRE.led) c.act={k:'lick',end:c.t+.4}; c.fed+=dt/4; c.nose=9; left-=dt/40; if(left<=0){ CRE.say('cats',{full:1}); setSnack(-1); toast(VRT.churudone.body,3200); PET.feed=0; } } } }
  let lkSay=0; function feed(c){ CRE.say('cats',{i:c.kind,fd:1}); reachFor(c,5.2); PET.feed=4.4; }
  window.__churu=()=>({name:VRT.churu.title+(left<.98?' '+Math.ceil(left*100)+'%':''),verb:VRT.catfeed.title,give:true,eat:()=>{ const L=cats.filter(c=>c.fol&&Math.hypot(c.x-ME.x,c.z-ME.z)<1.6).sort((a,b)=>a.fed-b.fed); if(L[0]) feed(L[0]); else toast(VRT.churunone.body,2400); },put:()=>setSnack(-1)});
  // 貓泥罐：學鳩齋的矮櫃上、帳房的櫃檯上各一個（知了間的矮櫃裡也有）
  { const P=[[0,0],[.036,0],[.041,.012],[.040,.060],[.034,.082],[.037,.086],[.033,.084],[.034,.020],[0,.016]].map(q=>new THREE.Vector2(...q)), glaze=new THREE.MeshStandardMaterial({color:0x7d9a94,roughness:.35}); ACTION_TYPES.add('churujar');
    for(const [x,y,z] of [[3.30,.78,3.95],[21.98,.86,22.0]]){ const g=new THREE.Group(), u={type:'churujar',aim:()=>VRT.churujar.title}; g.position.set(x,y,z); g.add(new THREE.Mesh(new THREE.LatheGeometry(P,28),glaze)); for(let i=0;i<6;i++){ const t=FIG.food('churu',[0x7fa08a,0xc98a5e,0xd9b25a][i%3]), a=i*1.05; t.rotation.set(0,0,-Math.PI/2+.16); const w=new THREE.Group(); w.add(t); w.rotation.y=a; w.position.set(.011*Math.cos(a),.078,-.011*Math.sin(a)); g.add(w); }
      const h=new THREE.Mesh(new THREE.BoxGeometry(.15,.2,.15),HIT); h.position.y=.09; g.add(h); g.traverse(o=>{ if(o.isMesh){ o.userData=u; } }); pickables.push(h); scene.add(g); } }
  window.__catJar=()=>{ if(mySnack===CH){ setSnack(-1); return; } if(mySnack>=0||(window.__cineBt??-1)>=0) window.__cineDrink?.put?.(); setSnack(CH); };
  let had=-1; const jarSay=()=>{ if(had!==mySnack){ if(mySnack===CH) toast(VRT.churutake.body,6500); had=mySnack; } };
  function follow(c,dt){ if(c.dog) return;
    let h=null, hd=99; for(const q of HOLD){ const d=Math.hypot(q.x-c.x,q.z-c.z); if(d<hd){ hd=d; h=q; } }
    if(h&&inRain(h.x,h.z)) h=null;   // 有貓泥也不跟到雨裡，在簷下等
    if(!h||hd>34){ if(c.fol){ c.fol=0; c.fh=null; c.nose=0; if(c.st==='rest'){ const w=c.wash; c.wash=0; rest(c,'sit',9+R()*14); if(w) c.act={k:'wash',end:4+R()*4}; } else if(c.st==='walk'&&!c.dg){ c.path=[]; } } return; }
    if(!c.fol){ if(c.fno>clk) return; c.nose+=dt*(hd<6?1.1:hd<16?.55:.16)*(c.shy>.6?.4:1)*(awake2(c.pose)?1:.7); if(c.nose<1+c.kind*.22||c.st==='beam'||c.st==='jump'||c.st==='hop') return; if(c.up){ if(clk-lastGo<.15) return; lastGo=clk; if(!walk(c,h,false)){ c.fno=clk+9; c.nose=.6; return; } } c.fol=1; if(c.spot){ c.spot.by=null; c.spot=null; } c.pet=0; c.act=null; c.ff=0; }
    c.fh=h; c.fv=h.v; if(c.st==='beam'||c.st==='jump'||c.st==='hop'||c.dg) return;
    // 每隻自己的位置：停著圍在前面，走動時跟在兩旁
    const F=cats.filter(q=>q.fol&&q.fh===h||q===c), i=Math.max(0,F.sort((a,b)=>(a.fo??a.kind)-(b.fo??b.kind)).indexOf(c)), go2=h.v>.35; c.mv=go2?1:Math.max(0,(c.mv||0)-dt*1.6); const [a,rd]=(c.mv>0?side:ring)[i%6], sh=(c.shy>.6&&c.fed<1?.35:0)+(c.mv>0||h.low?0:.42), ang=h.yaw+a*(c.mv>0||h.low?1:.66), lead=go2?.45:0; let tx=h.x-Math.sin(ang)*(rd+sh)+h.vx*lead, tz=h.z-Math.cos(ang)*(rd+sh)+h.vz*lead;
    if(!asCat(()=>walkable(tx,tz))||inRain(tx,tz)){ let ok=false; for(const q of [.35,-.35,.8,-.8,1.4,-1.4,2.2,-2.2]){ const x=h.x-Math.sin(ang+q)*(rd+sh), z=h.z-Math.cos(ang+q)*(rd+sh); if(asCat(()=>walkable(x,z))&&!inRain(x,z)&&!F.some(o=>o!==c&&Math.hypot(o.x-x,o.z-z)<.3)){ tx=x; tz=z; ok=true; break; } } if(!ok){ tx=c.x; tz=c.z; } }
    const d=Math.hypot(tx-c.x,tz-c.z); c.fd=Math.max(0,d-.05); if((PET.feed>0&&PET.c===c||c.lkT>clk)&&c.st==='rest'&&hd<1.3) return;
    if(c.st==='rest'){ if(d>(go2?.35:.30)){ c.act=null; c.path=[]; c.ff=0; c.st='walk'; c.t=0; } else { if(c.pose!=='sit'&&c.pose!=='stand'||c.pose==='stand'&&c.t>.6) rest(c,'sit',999); if(!c.act&&c.t>1&&R()<dt/(i<3?6:14)) c.act={k:'beg',end:c.t+1.6+R()*2.2}; return; } }
    if(c.st==='walk'){ if(d<.09&&!go2){ c.path=[]; rest(c,'sit',999); return; } if((c.ff-=dt)<0||!c.path.length){ const to={x:tx,z:tz}; if(d<3.5&&clear(c,to)){ c.path=[to]; c.ff=.12; } else if(clk-lastGo>.12){ lastGo=clk; const P=findWay(c,to); if(P){ c.path=P; c.ff=.7+R()*.4; } else { c.fol=0; c.nose=0; c.fno=clk+8; c.path=[]; } } else c.ff=.05; c.stuck=0; } } }
   const tmp=new Float32Array(CAT.LEN);
  // 貓站的地方有多亮（0–1）：太陽多高、雲和雨、在院子還是屋裡；晚上屋裡點燈，比外面亮一點。瞳孔照這個變：正午院子裡是細縫，屋裡是橢圓，夜裡全圓
  const openSky=(x,z)=>{ const zn=zoneOf({x,z}); return zn==='C'||(zn==='F'&&x>14.2&&x<24.9&&z>4.6&&z<15)||x>33.8&&!(Math.abs(z-courtAxis)>5.2&&x<46.8); };
  const glare=c=>{ const out=openSky(c.x,c.z), sun=SKY_DAY*(.42+.54*ss(.05,.85,SKY_ALT))*(1-.35*WX.cloud)*(1-.25*WX.rain); return out?Math.max(.02,sun):Math.max(.16*(1-SKY_DAY),sun*.5); };
  window.__catGlare=(x,z)=>glare({x,z});
  function tick(dt){ if(!(dt>0)||!SOLID.ready) return; dt=Math.min(dt,.08); if(!set){ set=true; setup(); } clk+=dt; scan(250); for(const f of CAT_FLAP) f.step(dt,cats); const day=SKY_DAY>.4, led=CRE.led, T0=CRE.T(), folk=CRE.folk(); walkers(); treat(dt); jarSay(); if(!led) playing(dt);
    const crowd=Math.min(1,2/cats.reduce((s,c)=>s+(c.root.visible?CAT.thick(c.md??99):0),.001));   // 好幾隻一起圍過來時，每隻少畫一點毛
    for(const c of cats){ if(!c.root.visible) continue; c.t+=dt; c.fr++; const dx=ME.x-c.x, dz=ME.z-c.z, md=Math.hypot(dx,dz); let tv=0, name=c.pose, turn=null, lift=0; c.dgt=(c.dgt||0)-dt; c.tap=Math.max(0,c.tap-dt/3); if(c.lkT>clk) c.lk=1; if(led) lead(c,dt); else if(dodge(c)){ if(c.pl) endPlay(); } else if(!c.pl) follow(c,dt);
      if(led&&c.st!=='jump'&&c.st!=='hop') name=c.nm||c.pose;
      else if(c.st==='rest'&&c.pl) name=c.pose;
      else if(c.st==='rest'){ const awake=!(c.pose==='curl'||c.pose==='side');
        // 有人跑過身邊、有人要坐這張椅子
        if(c.t>2&&(awake||c.shy>.6)&&folk.some(p=>p.v>3.2&&Math.hypot(p.x-c.x,p.z-c.z)<(c.shy>.6?2.6:1.1))&&go(c,{away:true,run:true})) continue; if(c.spot&&taken(c.spot)&&(go(c,{run:false})||hop(c))) continue;
        if(c.t<c.low){ name=c.low>1&&c.t<c.low-.6?'stand':'crouch'; }
        else if(c.fol){ name=c.act?c.act.k:c.pose; if(c.act&&c.t>c.act.end) c.act=null; }
        else if(c.pet>0&&!c.act){ c.pet-=dt; if(c.pose==='curl'||c.pose==='side') name=c.pose; else if(c.pose==='loaf') name='loaf'; }
        else if(c.act){ name=c.act.k; if(c.t>c.act.end) c.act=null; }
        else if(c.pose==='sit'&&R()<dt/14){ const k=R()<.6?'groom':'wash'; c.act={k,end:c.t+5+R()*7}; }
        if(c.dog&&!PLAY&&!(c.pet>0)){ const ms=mealAt(); if(ms&&ms!==c.spot&&c.until>c.t+1.5){ c.until=c.t+.3+R(); c.woke=2; c.act=null; } else if(!ms&&c.spot?.meal&&c.until>c.t+2.5){ c.until=c.t+1.5; c.act=null; } }   // 開飯了、吃完了
        if(!c.up&&!c.fol&&!c.spot?.meal&&c.until>c.t+1.5&&inRain(c.x,c.z)){ c.until=c.t+R()*1.5; c.woke=2; c.pet=0; c.act=null; }   // 淋到雨了：起來，往屋裡去
        if(c.t>c.until&&!(c.pet>0)&&!c.fol){ if(!c.woke&&!awake){ c.woke=1; rest(c,'loaf',4+R()*4); } else if(c.woke!==2&&R()<.65&&(!c.dog||LIE[c.pose])){ c.woke=2; rest(c,'stretch',2.4); }
          else { c.woke=0; if(c.dog&&frolic(c)){} else if(c.near>R()*1.6&&day&&visit(c)){} else if(!go(c)) rest(c,c.pose==='stretch'?'sit':c.pose,1.5+R()*3); } } }
      else if(c.st==='hop'){ const H=c.hp, far=H.L||.86, u=(c.t-.16)/.48; name=u<0||u>=1?'crouch':u<.3?'launch':u<.62?'tuck':'land'; if(u>0){ const k=Math.min(1,u); c.x=H.x+Math.sin(H.yaw)*far*k; c.z=H.z+Math.cos(H.yaw)*far*k; c.y=lerp(H.y,H.y1,k)+1.42*k*(1-k); lift=clamp((.5-k)*.8,-.4,.4); c.v=.6; } turn=H.yaw;
        if(c.t>.74&&!led){ c.st='walk'; c.t=1; while(c.path.length>1&&(c.path[0].x-c.x)*Math.sin(H.yaw)+(c.path[0].z-c.z)*Math.cos(H.yaw)<.05) c.path.shift(); } }
      else if(c.st==='walk'&&c.path[0]&&leap(c)){ name='crouch'; }
      else if(c.st==='walk'){ const q=c.path[0]; if(!q){ arrive(c); } else { const ex=q.x-c.x, ez=q.z-c.z, d=Math.hypot(ex,ez), last=c.path.length===1; if(d<(last?(c.pl&&c.pv>1.5?.18:.05):.16)){ c.path.shift(); } else { turn=Math.atan2(ex,ez); const off=Math.abs(wrap(turn-c.yaw)); tv=(c.pl&&c.pv?c.pv:c.fol?clamp(.30+c.fd*1.7,.45,c.fv>3?4.3:3):c.dg?1.5:c.run||inRain(c.x,c.z)?(c.dog?2.8:2.3):c.dog?c.pace||.95:.52)*(c.dog&&(c.run||c.pl&&c.pv>1.5)&&d>.9&&inBig(c.x+Math.sin(c.yaw)*.35,c.z+Math.cos(c.yaw)*.35)?1-.62*ss(.4,2.2,off):1-ss(.35,1.4,off)); if(last&&!c.fol&&!(c.pl&&c.pv>1.5)) tv=Math.min(tv,.12+d*2.6); }
          if(c.fr%4===0&&d>.2&&!asCat(()=>walkable(c.x+Math.sin(c.yaw)*.12,c.z+Math.cos(c.yaw)*.12))&&(c.stuck+=1)>14){ c.path=[]; c.stuck=0; if(c.spot){ c.spot.by=null; c.spot=null; } if(!go(c)) rest(c,'sit',15); continue; }
          // 前面有人走過來：停一下讓人先走
          const s=Math.sin(c.yaw), k=Math.cos(c.yaw), by=!c.dg&&!c.fol&&WK.some(w=>w.c!==c&&!(c.pl&&w.c)&&w.v>.4&&(w.x-c.x)*s+(w.z-c.z)*k>0&&Math.hypot(w.x-c.x,w.z-c.z)<(c.dog?.85:.6)); if(by&&!c.dog) tv=0;
          // 狗：前面有人或有貓就停下來等，最多等兩秒半
          if(c.dog){ const at=by||cats.some(o=>{ if(c.pl&&o.pl) return false; const u=(o.x-c.x)*s+(o.z-c.z)*k; return o!==c&&onFloor(o)&&u>0&&u<.85&&Math.abs((o.x-c.x)*k-(o.z-c.z)*s)<.3; }); c.wt=at?(c.wt||0)+dt:Math.max(0,(c.wt||0)-dt*.5); if(at&&c.wt<2.5) tv=0; } }
        name='stand'; }
      else if(c.st==='beam'){ const q=c.bm, ex=q.x-c.x, ez=q.z-c.z, d=Math.hypot(ex,ez); name='stand'; if(d<.03){ c.v=0; land(c,q.then); } else { turn=Math.atan2(ex,ez); const off=Math.abs(wrap(turn-c.yaw)); tv=off>.5?0:Math.min(c.dog?.6:.42,.1+d*1.5); const s=Math.min(d,c.v*dt); c.x+=ex/d*s; c.z+=ez/d*s; c.y+=(q.h-c.y)*Math.min(1,dt*6); } }
      else if(c.st==='jump'){ const J=c.j, u=(c.t-.42)/J.d; if(c.t<.42){ name='crouch'; turn=J.yaw; } else if(u<1){ name=u<.26?'launch':u<.60?'tuck':'land'; const k=clamp(u,0,1); c.x=lerp(J.x0,J.x1,k); c.z=lerp(J.z0,J.z1,k); const top=Math.max(J.y0,J.y1)+.10; c.y=(1-k)*(1-k)*J.y0+2*k*(1-k)*(2*top-(J.y0+J.y1)/2)+k*k*J.y1; const vy=2*(1-k)*(2*top-(J.y0+J.y1)/2-J.y0)+2*k*(J.y1-(2*top-(J.y0+J.y1)/2)); lift=clamp(Math.atan2(vy,Math.max(.3,Math.hypot(J.x1-J.x0,J.z1-J.z0)*1.4))*.62,-.7,.85); }
        else { c.x=J.x1; c.z=J.z1; c.y=J.y1; name='crouch'; if(c.t>.68+J.d&&!led){ land(c,J.then); } } }
      // 走路的速度、轉身
      if(!led) c.v+=(tv-c.v)*Math.min(1,dt*(tv>c.v?(c.dg?9:3.5):7)); if(led) turn=null; else if(c.st==='walk'&&c.v>.004){ c.x+=Math.sin(c.yaw)*c.v*dt; c.z+=Math.cos(c.yaw)*c.v*dt; const q=c.path[0]; if(q&&Math.abs(wrap(Math.atan2(q.x-c.x,q.z-c.z)-c.yaw))<.6){ const w=wrap(Math.atan2(q.x-c.x,q.z-c.z)-c.yaw); c.x+=Math.cos(c.yaw)*w*c.v*dt*.35; c.z-=Math.sin(c.yaw)*w*c.v*dt*.35; } c.y+=(ground(c.x,c.z)-c.y)*Math.min(1,dt*9); }
      if(led){} else if(c.st==='rest'&&c.spot&&c.t<3&&c.pose!=='stretch') turn=c.spot.yaw+(c.spot.ap&&c.pose==='curl'?.6:0);
      if(!led&&c.st==='rest'){ if(c.fol&&c.fh) turn=Math.atan2(c.fh.x-c.x,c.fh.z-c.z); else if(c.pl&&c.pf) turn=Math.atan2(c.pf.x-c.x,c.pf.z-c.z); else if(c.low>1&&c.t<c.low-.6) turn=c.yaw+1.2; }   // 睡下以前先轉一圈
      let w=0; if(led) w=c.lw||0; else if(turn!=null){ const a=wrap(turn-c.yaw), m=(c.st==='jump'?9:c.run||c.dg||c.fol?5.5:c.st==='rest'?2.4:2.9)*dt; w=clamp(a*Math.min(1,dt*6),-m,m); if(c.st==='rest'&&Math.abs(a)<.12) w=0; w=c.wv=(c.wv||0)+(w-(c.wv||0))*Math.min(1,dt*10); c.yaw+=w; } else c.wv=0; c.wr+=(clamp(w/dt,-3,3)-c.wr)*Math.min(1,dt*6);
      const move=(c.v+Math.abs(c.wr)*.075*c.big)/c.big, stepL=c.E.stride(move,c.gr||0,c.gg||0); if(c.dog){ const v=c.v, g=c.gt||0; c.gt=v>2.45?2:g===2&&v>2.15?2:v>1.4?1:g&&v>1.15?1:0; const to=(k,t)=>{ c[k]=(c[k]||0)+clamp(t-(c[k]||0),-dt*4.5,dt*4.5); }; to('gr',c.gt?1:0); to('gg',c.gt>1?1:0); }   // 走、小跑、快跑：過了某個速度才換，不停在中間
      c.ph+=dt*move/stepL; const gk=c.st==='walk'||c.st==='beam'||c.st==='rest'&&!(c.pose==='curl'||c.pose==='side')&&Math.abs(c.wr)>.3||c.st==='rest'&&c.t<c.low&&Math.abs(c.wr)>.3?ss(.03,.16,move):0; c.gk+=(gk-c.gk)*Math.min(1,dt*7);
      c.root.position.set(c.x,c.y,c.z); c.root.rotation.set(-lift,c.yaw,0); c.shadow.visible=c.st==='jump'?c.t<.42||c.t>.42+c.j.d:c.st!=='hop'||c.t<.16||c.t>.64;
      // 姿勢往目標靠
      c.nm=name;
      const T=c.E.POSES[name]||c.E.POSES.sit, rt=c.st==='jump'||c.st==='hop'?(name==='crouch'?8:13):c.st==='walk'?(c.dg?9:c.t<.8?5:7):c.act||c.fol||c.t<c.low+.1?4.2:c.rate; ease(c,T,rt,dt);
      if(md>(c.dog?55:34)) continue; c.md=md*(camera.fov/50)/(c.dog?1.5:1); c.detail(c.md,crowd); const slow=md>12?4:md>6&&c.st==='rest'?2:1; if(c.fr%slow) continue;
      const P=c.cur, X=c.X; P.set(c.B); const up=OFF.t; if(c.gk>.01){ tmp.set(P); c.E.gait(c,((c.ph%1)+1)%1,stepL,c.dog?c.gr:ss(.75,1.15,c.v/c.big),c.dog?c.gg:ss(1.6,2.1,c.v/c.big),clamp(c.wr*.55,-1.2,1.2)); for(let i=0;i<P.length;i++) P[i]=lerp(tmp[i],P[i],c.gk); }
      // 狗站著不是一尊像：重心慢慢換邊、轉頭時肩膀跟一點；邀玩時前身一彈一彈；搖尾巴整個屁股跟著搖
      if(c.dog&&c.gk<.99){ const q=1-c.gk, up=name==='stand'||name==='bow'||name==='sniff'||name==='arch', s=T0*.9+c.kind, w=Math.sin(X.wag)*clamp((X.wagA-4)/13,0,1); if(up){ P[OFF.H]+=(.0035*Math.sin(s*.7)+.0045*w)*q; P[OFF.N]+=.0028*Math.sin(s*.7+.9)*q; P[OFF.hd]+=5*w*q; P[OFF.hd+2]+=1.8*Math.sin(s*.7)*q; } P[OFF.nd]+=X.hy*(name==='bow'?.05:.14)*q; P[OFF.N]+=X.hy*.00010*q;
        if(name==='bow'&&c.t>.5){ const b=Math.max(0,Math.sin((c.t-.5)*7))*(((c.t-.5)*7/Math.PI/2|0)%3<2?1:0); P[OFF.N+1]+=.020*b*q; P[OFF.K+1]+=.026*b*q; P[OFF.nd+1]+=5*b*q; P[OFF.fl+1]+=.010*b*q; P[OFF.fr+1]+=.010*b*q; } }
      // 尾巴：走向你的時候豎起來；坐著偶爾甩一下
      const glad=!c.dog&&((c.friend||c.fol)&&c.st==='walk'||c.pet>0&&(name==='sit'||name==='stand')); c.tu=(c.tu||0)+((glad?1:0)-(c.tu||0))*Math.min(1,dt*3); if(c.st==='walk'&&!glad&&!c.dog){ P[up]+=8*c.gk; P[up+1]+=5*c.gk; } if(c.tu>.01&&c.st==='walk'){ P[up]=lerp(P[up],72,c.tu); P[up+1]=lerp(P[up+1],2,c.tu); }
      X.wag+=dt*(c.st==='walk'?4:c.pet>0?3:1.7); const wa=c.st==='walk'?5:name==='curl'?0:c.sw>0?16:1.5; { c.sw-=dt; const s=Math.floor(T0/12+c.kind*.29); if(s!==c.swS){ c.swS=s; if(CRE.h(s,c.kind)<.8) c.sw=1.5+CRE.h(s,c.kind+9)*2.5; } }   // 什麼時候甩尾巴、看哪裡、眨眼、轉耳朵都照大家共同的時間擲骰子（CRE.h），同房的人看到的才一樣
 // 狗：有人摸、走向人、跟人對看的時候搖尾巴
 const joy=c.dog&&awake2(name)&&(c.pet>0||c.friend||c.pl||name==='bow'||c.act&&(name==='arch'||name==='butt')||c.eyeU&&(c.pn||99)<2.6); if(joy) X.wag+=dt*11;
 X.wagA+=((joy?17:c.dog&&name==='sniff'?5:wa)-X.wagA)*Math.min(1,dt*2.5);
      X.breath=Math.sin(clk*(name==='curl'||name==='side'?1.9:2.6)+c.kind*2)*(c.pet>0?1.6:1);
      if(name==='groom'||name==='wash'){ const s=Math.sin(clk*(name==='groom'?9.5:5.5)); X.hp0=s*(name==='groom'?5:3); if(name==='wash'&&c.dog){ const q=Math.sin(clk*30); X.hp0=q*2; P[OFF.bl+1]+=.016*q; P[OFF.bl+2]-=.010*q; } else if(name==='wash'){ P[OFF.fl+1]-=.020*s; P[OFF.fl+2]+=.010*s; } } else if(c.lk>0){ X.hp0=5*Math.sin(clk*17); } else if(name==='eat'){ X.hp0=4*Math.sin(clk*11); } else if(name==='sniff'){ X.hp0=2.5*Math.sin(clk*8)+3*Math.sin(clk*1.7); } else X.hp0=0; c.tongue.visible=c.lk>0&&Math.sin(clk*17+.6)>-.2; if(c.tongue.visible) c.tongue.position.z=.2255+.011*Math.sin(clk*17+.6);
      // 頭：看你、看別處；耳朵、眨眼
      const awake=['stand','sit','loaf','sphinx','lick','beg','arch','butt'].includes(name); const lk=Math.floor(T0/2.4+c.kind*.37), pn=CRE.nearest(c.x,c.z), pd=c.pn=pn?Math.hypot(pn.x-c.x,pn.z-c.z):99; if((c.look-=dt)<0&&lk!==c.lkS0){ c.lkS0=lk; const h=k=>CRE.h(lk,c.kind+k); if(awake&&pd<(c.dog?8:4.5)&&h(20)<.6) c.eyeU=1; else { c.eyeU=0; c.ly=(h(30)-.5)*(c.st==='walk'?30:100); c.lp=(h(40)-.55)*22; } }
      let ly=awake?c.ly:name==='sniff'?16*Math.sin(clk*.9):0, lp=awake?c.lp:0; if(awake&&(c.eyeU||c.pet>0)&&pd<(c.dog?8.5:5)){ const a=wrap(Math.atan2(pn.x-c.x,pn.z-c.z)-c.yaw)*180/Math.PI; if(Math.abs(a)<115){ ly=clamp(a,-78,78); lp=clamp(Math.atan2(pn.ey-c.y-(c.dog?.55:.3),Math.max(.4,pd))*180/Math.PI,-10,c.pet>0?26:48); } } if(c.pet>0&&awake) lp+=6*Math.sin(clk*2.2);
      if(c.dog&&awake&&c.st==='rest'&&!(c.pet>0)){ const g=gazeAt(c); if(g){ const a=wrap(Math.atan2(g.x-c.x,g.z-c.z)-c.yaw)*180/Math.PI; ly=clamp(a,-78,78); lp=clamp(Math.atan2(g.y-c.y-.55,Math.max(.4,Math.hypot(g.x-c.x,g.z-c.z)))*180/Math.PI,-14,40); } }
      if(c.fol&&c.fh&&awake2(name)){ const h=c.fh, a=wrap(Math.atan2(h.x-c.x,h.z-c.z)-c.yaw)*180/Math.PI; ly=clamp(a,-75,75); lp=name==='lick'||name==='beg'?8:clamp(Math.atan2(h.hy-c.y-.28,Math.max(.3,Math.hypot(h.x-c.x,h.z-c.z)-.35))*180/Math.PI,-8,50); }
      const hq=Math.min(1,dt*(c.dog?3.4:c.st==='walk'?4:5.5)); X.hy+=(ly-X.hy)*hq; X.hp+=(lp+(X.hp0||0)-X.hp)*Math.min(1,dt*(X.hp0?22:5)); X.hr+=((c.pet>0&&awake?12*Math.sin(clk*1.1):0)-X.hr)*hq;
      { const s=Math.floor(T0/3.4+c.kind*.41); if(s!==c.erS){ c.erS=s; const h=CRE.h(s,c.kind+50)*1.6; if(CRE.h(s,c.kind+60)<.5) c.eL=h; else c.eR=h; } } c.eL=(c.eL||0)*(1-Math.min(1,dt*2.2)); c.eR=(c.eR||0)*(1-Math.min(1,dt*2.2)); X.earL+=(c.eL-X.earL)*Math.min(1,dt*18); X.earR+=(c.eR-X.earR)*Math.min(1,dt*18);
      c.blk=4.6*(1-(T0/4.6+c.kind*.23)%1); const cl=c.pet>0?1:c.lk>0?.55:c.blk<.14?1:0; X.blink+=(cl-X.blink)*Math.min(1,dt*(c.pet>0?3:26)); { const t=clamp(.24+.76*(1-glare(c))+(c.fol||c.pet>0?.12:0),.24,1); X.slit+=(t-X.slit)*Math.min(1,dt*(t<X.slit?2.2:.7)); }   // 變亮縮得快，變暗放得慢
      if(c.kick>0){ c.kick-=dt; const q=Math.sin(clk*22)*.022*ss(0,.2,c.kick); P[OFF.fl]-=.03*ss(0,.3,c.kick); P[OFF.fl+1]+=.03*ss(0,.3,c.kick); P[OFF.bl]+=q; P[OFF.br]-=q; P[OFF.bl+1]+=.02+q; }
      if(c.paw>0){ c.paw-=dt; const q=Math.sin(Math.PI*clamp(1-c.paw/.7,0,1)); P[OFF[c.pk]+1]+=.045*q; P[OFF[c.pk]+2]-=.03*q; P[OFF[c.pk]+3]-=50*q; }
      c.U.uHit.value.w+=dt; c.U.uGlow.value+=((hov===c?1:0)-c.U.uGlow.value)*Math.min(1,dt*9);
      c.draw(); } }
  // 前面是門檻：正對著門跳過去
  function leap(c){ const s=Math.sin(c.yaw), k=Math.cos(c.yaw), f=c.dog?.42:.26, L=c.dog?1.16:.86; if(!low(c.x+s*f,c.z+k*f)||!sill(c.x+s*f,c.z+k*f)||low(c.x,c.z)) return false; let yaw=Math.round(c.yaw/(Math.PI/2))*Math.PI/2; const x1=c.x+Math.sin(yaw)*L, z1=c.z+Math.cos(yaw)*L; if(low(x1,z1)||!walkable(x1,z1)) return false; c.st='hop'; c.t=0; c.hp={t0:Math.round(performance.now()),x:c.x,z:c.z,y:c.y,y1:ground(x1,z1),yaw,L}; return true; }
  function arrive(c){ const s=c.spot; c.friend=false; if(c.pl){ c.v=0; rest(c,'stand',999); return; } if(c.dg){ c.dg=0; c.run=0; if(c.dog){ rest(c,'stand',1+R()*1.5); return; } rest(c,c.fol?'sit':R()<.5?'stand':'sit',c.fol?999:4+R()*14); return; } if(c.fol){ rest(c,'sit',999); return; } c.v=0; if(!s){ rest(c,'sit',15+R()*20); return; } if(s.ap){ if(taken(s)){ s.by=null; c.spot=null; if(!go(c)) rest(c,'sit',15); return; } climb(c,[...(s.via||[]),s],'rest'); } else settle(c); }
  /* ---------- 小黑找別的動物玩 ----------
     只有管貓的那台電腦在想；別人看到的是位置和姿勢，照平常那樣傳過去。玩的時候 c.pl 是這一場，c.pv 是跑多快，c.pf 是臉朝著誰
       貓：走到面前，趴低前身邀牠；貓肯玩就輪流追，追幾段，最後兩隻並排坐下
       雞：小跑過去邀，雞往旁邊躲，來回幾次，自己趴下來，雞又圍回來啄（window.__dogLie，18t-fowl.js 讀）
       鵝：早晚鵝隊過前埕時到路邊看，鵝伸脖子趕牠，牠退一步再邀 */
  let PLAY=null, playNext=25, catAt=-999; const inBig=(x,z)=>{ const i=Math.round((x-GD.x0)/GD.h), j=Math.round((z-GD.z0)/GD.h); return i>=0&&j>=0&&i<GD.nx&&j<GD.nz&&GD.big[j*GD.nx+i]===1; }, roomy=(a,b)=>{ const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.1); for(let i=1;i<=n;i++) if(!inBig(a.x+(b.x-a.x)*i/n,a.z+(b.z-a.z)*i/n)) return false; return true; };
  const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z), leave=c=>{ if(c.spot){ c.spot.by=null; c.spot=null; } c.act=null; c.woke=0; c.low=0; };
  function run2(c,to,v){ c.pv=v; c.goal=to; c.stuck=0; if(!c.up&&roomy(c,to)){ if(c.st!=='walk'){ c.st='walk'; c.t=0; } c.path=[{x:to.x,z:to.z}]; return true; } return walk(c,to); }
  const halt=(c,pose,at)=>{ c.path=[]; c.pf=at||null; if(c.st!=='rest'||c.pose!==pose){ rest(c,pose,999); if(c.dog) c.rate=pose==='bow'?5.5:4; } };
  function endPlay(calm){ const P=PLAY; if(!P) return; PLAY=null; window.__dogLie=null; playNext=clk+(calm?55+R()*70:25); for(const c of [P.d,P.c]) if(c){ c.pl=null; c.pv=0; c.pf=null; if(c.st==='rest'){ rest(c,c.pose==='bow'||c.pose==='crouch'?'stand':c.pose,calm?(c===P.c?10+R()*25:2+R()*4):2); } } }
  function begin(k,d,c,o){ PLAY={k,d,c:c||null,s:'come',t:0,all:0,n:0,...o}; leave(d); d.pl=PLAY; }
  // 要不要玩：在貓的這一頭看有誰醒著、在地上（或椅子上）、不太怕生
  window.__dogEats=()=>{ const d=cats.find(c=>c.dog), s=d&&spotOf(d); return !!(s&&s.meal==='eat'&&d.st==='rest'&&gap(d,s)<.3); };
  function frolic(d){ if(PLAY||mealAt()||clk<playNext||wet()||d.up||CRE.folk().some(p=>!p.fly&&p.v>.4&&gap(p,d)<1.6)) return false;
    if(d.x>46&&SKY_DAY>.4&&window.__FOWL){ const L=window.__FOWL.hens.filter(h=>h.i<13&&!h.home&&h.sc&&!h.y&&gap(h,d)<11&&inBig(h.x,h.z)); if(L.length&&R()<.8){ const h=L[Math.floor(R()*L.length)]; begin('hen',d,null,{h,n:2+Math.floor(R()*3)}); return true; } }
    const L=cats.filter(c=>!c.dog&&c.root.visible&&c.st==='rest'&&!c.fol&&!(c.pet>0)&&awake2(c.pose)&&c.shy<.8&&c.t>4&&(!c.up||c.spot?.si!=null||c.spot?.high)&&gap(c,d)<(clk-catAt>150?60:16)&&near(c.up||c,GD.big)>=0).sort((a,b)=>gap(a,d)-gap(b,d)); for(const c of L.slice(0,4)){ const at=c.up||c, a=Math.atan2(d.x-at.x,d.z-at.z); for(const q of [0,.6,-.6,1.3,-1.3]){ const to={x:at.x+Math.sin(a+q)*1.15,z:at.z+Math.cos(a+q)*1.15}; if(!inBig(to.x,to.z)||!walk(d,to)) continue; const sp=d.path; begin('cat',d,c,{n:3+Math.floor(R()*3)}); d.pv=gap(c,d)>5?1.75:0; catAt=clk; d.path=sp; d.goal=to; return true; } }
    playNext=clk+15; return false; }
  const road=()=>{ const g=window.__GEESE&&window.__GEESE.moving()&&window.__FOWL?.geese; return g&&g.some(b=>b.x<53.4&&b.x>49&&b.v>.05)?g:null; }, POST={x:48.95,z:13.2};
  function flee(P,r,h){ let best=null, bs=-1e9; for(let i=0;i<16;i++){ const a=R()*Math.PI*2, l=1.8+R()*2.4, to={x:r.x+Math.sin(a)*l,z:r.z+Math.cos(a)*l}; if(!inBig(to.x,to.z)||!roomy(r,to)) continue; { const k=clamp(((h.x-r.x)*(to.x-r.x)+(h.z-r.z)*(to.z-r.z))/(l*l),0,1); if(k>.05&&Math.hypot(r.x+(to.x-r.x)*k-h.x,r.z+(to.z-r.z)*k-h.z)<.75) continue; }   /* 不從追的那隻身上穿過去 */ const away=(r.x-h.x)*Math.sin(a)+(r.z-h.z)*Math.cos(a), sc=l*.5+away*1.4-gap(to,P.o)*.45+R(); if(sc>bs){ bs=sc; best=to; } } return best; }
  function playing(dt){ const d=cats.find(c=>c.dog); if(!d||!d.root.visible||!GD.ready) return; let P=PLAY;
    // 鵝要過前埕了：在附近就跑去看
    if((!P||P.k==='cat')&&!wet()&&d.x>38&&!d.dg&&!(d.pet>0)&&d.st!=='hop'&&d.st!=='beam'&&road()){ if(P) endPlay(); if(d.up) hop(d); else if(gooseAt<clk&&(roomy(d,POST)||clk-lastGo>.15)){ lastGo=clk; begin('goose',d); if(!run2(d,POST,1.7)){ endPlay(); gooseAt=clk+20; } } return; }
    if(!P) return; P.t+=dt; P.all+=dt; const step=s=>{ P.s=s; P.t=0; }; if(P.all>(P.k==='goose'?200:90)||wet()||d.pl!==P||P.c&&(P.c.pl&&P.c.pl!==P||P.c.fol||P.c.pet>0||HOLD.some(h=>gap(h,P.c)<7))){ endPlay(); return; } if([d,P.c].some(c=>c&&(c.st==='hop'||c.st==='jump'||c.st==='beam'))) return;   // 正在跳門檻、下椅子，等牠落地
    if(P.k==='goose'){ const G=road(); if(!G){ if(P.t>4||P.s!=='come'){ endPlay(true); gooseAt=clk+30; } return; } let b=null, bd=9; for(const g of G){ const e=gap(g,d); if(e<bd){ bd=e; b=g; } }
      if(P.s==='come'){ if(d.st==='rest') step('watch'); else if(P.t>14){ endPlay(); gooseAt=clk+30; } } else if(P.s==='back'){ if(d.st==='rest'||P.t>1.6) step('watch'); }
      else { if(b&&bd<1.05){ const a=Math.atan2(d.x-b.x,d.z-b.z), to={x:d.x+Math.sin(a)*.7,z:d.z+Math.cos(a)*.7}; if(inBig(to.x,to.z)&&roomy(d,to)){ run2(d,to,1.0); step('back'); return; } } halt(d,P.t%7<2.2&&b&&bd<3?'bow':'stand',b); } return; }
    if(P.k==='hen'){ const h=P.h, e=gap(h,d);
      if(P.s==='come'||P.s==='dash'){ if(h.home||h.y||P.t>(P.s==='come'?14:3.2)){ if(P.s==='come'){ endPlay(true); return; } halt(d,'bow',h); step('bow'); return; } if(e<(P.s==='come'?1.35:.95)){ halt(d,'bow',h); step('bow'); return; } if((P.ff=(P.ff||0)-dt)<0||d.st!=='walk'){ P.ff=.3; const to={x:h.x,z:h.z}; if(!inBig(to.x,to.z)||!run2(d,to,P.s==='come'?1.75:2.2)){ halt(d,'bow',h); step('bow'); } } }
      else if(P.s==='bow'){ d.pf=h; if(P.t>1.5+.5*(P.n%2)){ if(P.n-->0&&!h.home){ const L=window.__FOWL.hens.filter(q=>q.i<13&&!q.home&&!q.y&&inBig(q.x,q.z)&&gap(q,d)<5&&gap(q,d)>.9); if(L.length) P.h=L[Math.floor(R()*L.length)]; step('dash'); } else { halt(d,'sphinx'); P.end=20+R()*14; window.__dogLie=d; step('lie'); } } }
      else { if(P.t>P.end) endPlay(true); } return; }
    // 貓
    const c=P.c; if(P.s==='come'){ if(!c.pl){ if(c.st!=='rest'||c.fol||P.t>45){ endPlay(); return; } if(d.st==='rest'){ c.pl=P; d.pf=c; c.pf=d; if(!c.up) c.act=null; halt(d,'bow',c); step('bow'); } } return; }
    if(P.s==='bow'){ if(c.up&&c.st==='rest'&&P.t>1){ const k=c.spot, to=c.up; if(walk(c,{x:to.x,z:to.z})){ if(k) k.by=null; c.spot=null; } else { endPlay(); return; } } else if(!c.up&&c.st==='rest'&&P.t>.9) halt(c,P.t<1.6?'stand':'crouch',d); if(P.t>2.3&&!c.up&&c.st==='rest'){ P.o={x:c.x,z:c.z}; P.r=c; step('go'); } else if(P.t>9) endPlay(); return; }
    const r=P.r, h=r===c?d:c;   // r 跑、h 追
    if(P.s==='go'){ const to=flee(P,r,h); if(!to){ step('end'); return; } r.pf=h; h.pf=r; run2(r,to,r===c?2.4:2.3); P.ff=.25; step('run'); return; }
    if(P.s==='run'){ const e=gap(r,h); if(e<.8&&h.st==='walk') halt(h,'stand',r); if((P.ff-=dt)<0&&r.st==='walk'){ P.ff=.16; if(e>.95) run2(h,{x:r.x-Math.sin(r.yaw)*.6,z:r.z-Math.cos(r.yaw)*.6},e>1.5?2.7:1.8); else halt(h,'stand',r); } if(r.st==='rest'||P.t>5){ if(e<1.3||h.st==='rest'||P.t>5){ halt(r,'stand',h); halt(h,h===d?'bow':'crouch',r); step('pause'); } } return; }
    if(P.s==='pause'){ if(P.t>.8+.7*((P.n*7)%3)/2){ P.r=h; if(--P.n>0) step('go'); else step('end'); } return; }
    if(P.s==='end'){ if(P.t<dt*1.5||!P.e2){ P.e2=1; const a=c.yaw+Math.PI/2, L=[1,-1].map(s=>({x:c.x+Math.sin(a)*.5*s,z:c.z+Math.cos(a)*.5*s})).filter(q=>inBig(q.x,q.z)&&roomy(d,q)).sort((p,q)=>gap(p,d)-gap(q,d)); halt(c,'sit',null); P.side=L[0]; if(L[0]) run2(d,L[0],.8); }
      if(d.st==='rest'&&P.side&&!P.sat){ P.sat=1; halt(d,'sit',{x:d.x+Math.sin(c.yaw)*3,z:d.z+Math.cos(c.yaw)*3}); } if(P.t>9) endPlay(true); return; } }
  let gooseAt=0;
  const spotOf=c=>{ if(!CRE.led) return c.spot; if(c.gs!==c.sp){ c.gs=c.sp; c.gq=c.sp?DSPOT.find(q=>Math.hypot(q.x-c.sp[0],q.z-c.sp[1])<.03):null; } return c.gq; };
  function gazeAt(c){ const s=spotOf(c); if(!s||s.gaze!=='mac'||Math.hypot(s.x-c.x,s.z-c.z)>.4) return null; let b=null, d=7; for(const m of window.__MACAWS?.birds||[]){ const e=Math.hypot(m.pos.x-c.x,m.pos.z-c.z); if(e<d){ d=e; b=m.pos; } } return b; }
  // 走到你腳邊坐下
  function visit(c){ const p=CRE.nearest(c.x,c.z), d=p?Math.hypot(p.x-c.x,p.z-c.z):99; if(d>7||d<1||p.fly||inRain(p.x,p.z)) return false; const a=Math.atan2(c.x-p.x,c.z-p.z)+(R()-.5)*.8, to={x:p.x+Math.sin(a)*(c.dog?1:.7),z:p.z+Math.cos(a)*(c.dog?1:.7)}; if(!asCat(()=>walkable(to.x,to.z))||!walk(c,to)) return false; if(c.spot){ c.spot.by=null; c.spot=null; } c.friend=true; return true; }
  function hop(c){ if(!c.up) return false; exit(c); const s=c.spot; c.path=[{x:c.up.x,z:c.up.z}]; if(s) s.by=null; c.spot=null; down(c); return true; }
  /* ---------- 同房的人看到一樣的貓（07c-creatures.js）----------
     管貓的那台電腦送出每隻在哪、在做什麼；別人照著畫（lead），跳的那一下兩邊用同一條弧線自己算。換人管時從牠們當下的樣子接下去（take） */
  const J3=o=>{ const q={}; for(const k in o) if(k!=='then') q[k]=typeof o[k]==='number'?Math.round(o[k]*1000)/1000:o[k]; return q; };
  const KEEP=CRE.flock('cats',cats,{ on:stroked, idle:()=>!set,
    state:c=>({s:c.st,n:c.nm||c.pose,p:c.pose,f:c.fol&&c.fh?c.fh.id:'',e:c.pet>0?1:0,g:c.friend?1:0,r:c.run||c.dg?1:0,q:c.spot?[c.spot.x,c.spot.z].map(v=>Math.round(v*100)/100):0,...(c.st==='jump'?{j:J3(c.j)}:c.st==='hop'?{j:J3(c.hp)}:{})}),
    hear:(c,s)=>{ const st=['rest','walk','jump','hop','beam'].includes(s.s)?s.s:'rest', j=s.j&&typeof s.j==='object'?s.j:null; if(st!==c.st||st==='jump'&&j&&c.j?.t0!==j.t0) c.t=0; if((st==='jump'||st==='hop')&&!(j&&['x','z','y','yaw','t0'].every(k=>isFinite(j[k]??j[k+'0']??0)))){ c.st='walk'; } else c.st=st;
      if(c.st==='jump') c.j={...j}; if(c.st==='hop') c.hp={...j}; c.nm=c.E.POSES[s.n]?s.n:'sit'; c.pose=c.E.POSES[s.p]?s.p:'sit'; c.rate=awake2(c.pose)?3:1.6; c.act=c.nm!==c.pose&&c.st==='rest'?{k:c.nm,end:1e9}:null; c.low=0; c.pet=s.e?1:0; c.friend=!!s.g; c.run=s.r?1:0; c.dg=0; c.fol=s.f?1:0; c.fw=s.f; c.sp=Array.isArray(s.q)?s.q:null; },
    take:()=>{ if(!set) return; PLAY=null; window.__dogLie=null; for(const c of cats){ c.pl=null; c.pv=0; c.pf=null; } for(const s of [...SPOT,...DSPOT]) s.by=null; for(const c of cats){ const s=c.sp&&(c.dog?DSPOT:SPOT).find(q=>!q.by&&Math.hypot(q.x-c.sp[0],q.z-c.sp[1])<.03), g=ground(c.x,c.z); Object.assign(c,{path:[],act:null,dg:0,run:0,pet:0,fol:0,fh:null,nose:0,goal:null,stuck:0,friend:false,up:null,via:null,sky:false,spot:s||null}); if(s) s.by=c; if(c.dog) c.ri=s?DSPOT.indexOf(s):c.ri||0; const up=()=>{ c.up=s.ap||null; c.via=s.via; c.sky=!!s.sky; };
        if(s&&Math.hypot(c.x-s.x,c.z-s.z)<.15&&Math.abs(c.y-s.h)<.12){ up(); rest(c,c.pose,(HOW[c.pose]?.()||20)*.6); } else if(c.y>g+.14||c.st==='jump'||c.st==='beam'){ if(s){ c.x=s.x; c.z=s.z; c.y=s.h; up(); settle(c); } else { c.y=g; rest(c,'sit',4); } } else { c.y=g; if(!(s&&walk(c,s.ap||s))) rest(c,awake2(c.pose)?c.pose:'sit',3+R()*8); } c.low=0; } } });
  function lead(c,dt){ const x=c.x, z=c.z, w=c.yaw, q=KEEP.pos(c.kind,dt); if(!q) return; c.yaw=q.r; if(c.st==='jump') c.t=(q.t-c.j.t0)/1000; else if(c.st==='hop') c.t=(q.t-c.hp.t0)/1000; else { c.x=q.x; c.z=q.z; c.y=q.y; }
    const v=Math.hypot(c.x-x,c.z-z)/Math.max(dt,.001); c.v+=((v>6||c.st==='rest'?0:v)-c.v)*Math.min(1,dt*8); c.lw=wrap(c.yaw-w); if(Math.abs(c.lw)>1) c.lw=0; c.fh=c.fol?HOLD.find(h=>h.id===c.fw)||null:null; }
  ZL_ANIM.push(tick);
})();
// {% endraw %}

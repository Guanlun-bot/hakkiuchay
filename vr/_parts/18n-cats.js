// {% raw %}
/* ================= 宅裡的貓 =================
   六隻：橘貓、虎斑、黑貓、賓士、黑尾白貓、三花。身體是同一張網格（vr/cat.bin，由 tools/make-cat.mjs 算出來），花色、毛和體型在著色器裡，一隻貓身體只畫一次。
   毛：同一張網格往外疊幾層（gl_InstanceID），每層留下越來越少的毛尖；走遠就減層，最後剩一層。
   姿勢：pose 是一串數字（骨盆、頸根、頭、四隻腳掌、尾巴），兩個姿勢之間直接內插；脊椎是一條曲線，腿由腳掌的位置反推，所以腳會留在地上。
   座標：貓自己的前方是 +z、上方是 +y、+x 是牠的左邊；站著肩高約 25 公分。說明文字在後台 texts 的 cat1–cat6。沒有叫聲。
   每個人畫面上的貓各走各的，不經過伺服器。 */
const CAT=(()=>{
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, D=Math.PI/180;
  const SHELLS=14, NB=32;
  // eye 虹膜、lid 眼皮、nose 鼻頭、wh 鬍鬚、fat 胖瘦、size 大小
  const KIND=[
    {key:'cat1',eye:'#c98f22',lid:'#d9a873',nose:'#c9786a',wh:'#f4efe6',fat:.0075,size:1.06},   // 橘貓
    {key:'cat2',eye:'#93a83a',lid:'#5b4c3c',nose:'#a4584a',wh:'#efeae0',fat:.0015,size:1.0},    // 虎斑
    {key:'cat3',eye:'#d9a81f',lid:'#2b2729',nose:'#262123',wh:'#3a3739',fat:0,size:.98},        // 黑貓
    {key:'cat4',eye:'#a9ad35',lid:'#2b2729',nose:'#d08a84',wh:'#f4f1ea',fat:.004,size:1.02},    // 賓士
    {key:'cat5',eye:'#c8a02c',lid:'#ddd3c6',nose:'#dc958c',wh:'#f7f4ee',fat:.001,size:.98},     // 黑尾白貓
    {key:'cat6',eye:'#b3a236',lid:'#b8743a',lid2:'#2b2729',nose:'#cf8277',wh:'#f4f1ea',fat:.002,size:.95}];    // 三花

  const NOISE=`
    float ch(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
    float cn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(ch(i),ch(i+vec3(1,0,0)),f.x),mix(ch(i+vec3(0,1,0)),ch(i+vec3(1,1,0)),f.x),f.y),mix(mix(ch(i+vec3(0,0,1)),ch(i+vec3(1,0,1)),f.x),mix(ch(i+vec3(0,1,1)),ch(i+vec3(1,1,1)),f.x),f.y),f.z); }
    vec3 cs(float r,float g,float b){ return pow(vec3(r,g,b),vec3(2.2)); }`;
  const COAT=NOISE+`
    uniform float uKind,uNear; varying vec3 vR,vRN; varying float vSh,vLen,vAo;
    // 虎斑的條紋：身上直條、背中線、腿上橫紋、尾巴一圈圈、額頭的 M
    float tabby(vec3 p,float head,float leg,float tl){ float ax=abs(p.x), n=cn(p*26.), n2=cn(p*vec3(70.,34.,90.)+7.);
      float s=sin((p.z+(n-.5)*.030+(p.y-.2)*.22)*6.2832/.0335); float b=smoothstep(.10,.62,s+(n2-.5)*1.1)*smoothstep(.130,.165,p.y); b=max(b,smoothstep(.0105,.0055,ax+(n2-.5)*.004)*smoothstep(.215,.228,p.y));
      float l=smoothstep(.15,.65,sin((p.y+(n-.5)*.012+p.z*.15)*6.2832/.0235))*smoothstep(.022,.035,p.y);
      float t=max(smoothstep(-.05,.45,sin((p.z+(n2-.5)*.006)*6.2832/.036)),smoothstep(-.405,-.415,p.z));
      float f=smoothstep(.05,.6,cos(ax*6.2832/.0098+(n-.5)*1.2))*smoothstep(.300,.310,p.y)*smoothstep(.216,.206,p.z);
      float side=smoothstep(.0225,.029,ax); f=mix(f,smoothstep(.25,.7,sin((p.y+(p.z-.19)*.35+(n-.5)*.004)*6.2832/.0165+1.1))*smoothstep(.216,.206,p.z),side*smoothstep(.312,.302,p.y));
      return mix(mix(mix(b,l,leg),t,tl),f,head); }
    vec3 coat(vec3 p,vec3 n,out float spec){ float ax=abs(p.x), head=smoothstep(.243,.258,p.y-(.175-p.z)*.6)*smoothstep(.12,.145,p.z), leg=smoothstep(.135,.105,p.y), tl=smoothstep(-.168,-.184,p.z)*step(.165,p.y);
      float e=cn(p*60.)-.5, e2=cn(p*190.)-.5, w=e*.012+e2*.004; vec3 c; spec=.0;
      vec3 WH=cs(.945,.925,.890), BK=cs(.175,.160,.165);
      float muz=smoothstep(.0215,.0165,length((vec3(ax,p.y,p.z)-vec3(0.,.268,.232))*vec3(.85,1.,.9))+w*.5);           // 嘴邊
      float under=smoothstep(.02,-.55,n.y+e*.5)*(1.-tl)*smoothstep(.04,.10,p.y)*(1.-head);                                // 肚子
      if(uKind<1.5){ float t=tabby(p,head,leg,tl); bool o=uKind<.5; vec3 a=o?cs(.87,.60,.33):cs(.60,.505,.385), b=o?cs(.72,.385,.155):cs(.155,.125,.105), l=o?cs(.955,.845,.68):cs(.80,.735,.62);
        a*=.90+.22*cn(p*vec3(420.,420.,160.)); c=mix(a,b,t*(o?.80:.88)); c=mix(c,l,max(under*.85,muz)); c=mix(c,l,smoothstep(.0075,.004,abs(length(vec2(ax,p.y)-vec2(.0193,.2945))-.0155))*head*smoothstep(.205,.215,p.z)*.55);
        c=mix(c,l,smoothstep(.030,.016,p.y)*(o?.7:.15)); }
      else if(uKind<2.5){ c=BK*(1.+.35*e); c=mix(c,cs(.25,.205,.185),.35*smoothstep(.0,.9,n.y)); }
      else if(uKind<3.5){ // 賓士：臉上倒 V 的白、白胸、白肚、白手套
        float blaze=smoothstep(.0015,-.0015,ax+w*.35-mix(.0035,.026,smoothstep(.309,.268,p.y)))*smoothstep(.175,.19,p.z)*smoothstep(.318,.308,p.y);
        float bib=smoothstep(.0,-.010,ax+w-.036*smoothstep(.285,.225,p.y))*smoothstep(.070,.090,p.z)*step(p.y,.285)*smoothstep(-.1,.25,n.z-n.y*.25);
        float bel=smoothstep(.002,-.006,p.y+w*1.4-.158)*smoothstep(.1,-.25,n.y)*(1.-leg)*(1.-tl);
        float sock=smoothstep(.003,-.003,p.y+w*.5-(p.z>0.?.045:.075))*(1.-tl); c=mix(BK*(1.+.3*e),WH,clamp(max(max(blaze*head,bib),max(bel,sock)),0.,1.)); }
      else if(uKind<4.5){ c=WH; c=mix(c,BK,smoothstep(-.158,-.168,p.z+w+(p.y-.2)*.25)*smoothstep(.170,.184,p.y)); }
      else { // 三花：白底，橘和黑的大塊
        float a=cn(p*vec3(13.,11.,15.)+vec3(3.1,8.7,1.6))+.22*e, b=cn(p*vec3(12.,10.,14.)+vec3(21.4,2.2,9.3))+.22*e, top=smoothstep(.150,.205,p.y); c=WH;
        float bk=smoothstep(.565,.585,b+.10*top-.06), og=smoothstep(.535,.555,a+.12*top-.06);
        if(head>.5){ og=smoothstep(.002,-.002,.006-p.x+w-(p.y-.300)*.35)*smoothstep(.284,.290,p.y+w); bk=smoothstep(.002,-.002,.007+p.x+w-(p.y-.300)*.35)*smoothstep(.290,.296,p.y+w); }
        og*=(1.-leg*.9); bk*=(1.-leg*.75); vec3 O=mix(cs(.85,.53,.25),cs(.70,.37,.15),.6*tabby(p,head,leg,tl)); if(tl>.5){ og=smoothstep(.0,.3,sin(p.z*42.+1.)); bk=1.-og; } c=mix(mix(c,O,og),BK,bk); }
      // 耳朵裡、鼻頭、嘴線、腳掌底
      float dark=uKind>1.5&&uKind<2.5?1.:0.; float inn=smoothstep(.15,.65,n.z)*smoothstep(.316,.326,p.y)*smoothstep(.0,.004,p.z-.171); c=mix(c,mix(cs(.78,.55,.50),cs(.20,.16,.165),dark),inn*.8);
      float ms=max(smoothstep(.0010,.0004,ax)*step(p.y,.2785)*step(.2690,p.y),smoothstep(.0011,.0004,abs(p.y-.2690+ax*.30-ax*ax*30.))*step(ax,.0105))*smoothstep(.222,.226,p.z)*step(p.y,.2795); c=mix(c,cs(.16,.09,.09),ms*.75);
      return c; }`;

  function furMaterial(k){ const K=KIND[k], U={uKind:{value:k},uNear:{value:1},uFat:{value:K.fat},uN:{value:1},uNose:{value:new THREE.Color(K.nose)}};
    const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:k===2?.52:.82,metalness:0}); m.userData.U=U;
    m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U);
      sh.vertexShader='attribute vec4 aComb; attribute float aAo; uniform float uFat,uNear,uN; varying vec3 vR,vRN; varying float vSh,vLen,vAo;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
        float shH=uN>1.5?float(gl_InstanceID)/(uN-1.):.35; vSh=shH; vR=position; vRN=normal; vLen=aComb.w; vAo=aAo;
        float tr=smoothstep(.10,.15,position.y)*(1.-smoothstep(.09,.14,position.z)*smoothstep(.20,.235,position.y))*(1.-smoothstep(-.165,-.185,position.z));
        vec3 transformed=position+normal*uFat*(.35+.65*tr)*smoothstep(.0,.004,aComb.w)*(1.-.6*smoothstep(.24,.27,position.y)*step(.12,position.z));
        transformed+=(normal*.62*shH+aComb.xyz*1.25*shH*shH)*aComb.w;`);
      sh.fragmentShader=COAT+'\nuniform vec3 uNose; uniform float uN;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        float cSpec; vec3 cC=coat(vR,vRN,cSpec); vec3 cq=vR*vec3(980.,980.,800.); float cr=ch(floor(cq)+3.);
        float cNose=smoothstep(.0066,.0056,length((vR-vec3(0.,.2838,.2380))*vec3(.82,1.25,1.)));
        if(uN>1.5&&vSh>.001){ if(vLen<.0006) discard; vec3 cf=fract(cq)-.5; if(cr<vSh*1.02||length(cf)>mix(.95,.42,vSh)) discard; }
        float cRoot=uN>1.5?mix(mix(.86,.56,uNear),1.08,pow(vSh,.8)):.86; cRoot=mix(1.,cRoot,smoothstep(.0008,.004,vLen));
        diffuseColor.rgb*=mix(cC*cRoot*(1.+(cr-.5)*.30*uNear),uNose,cNose)*mix(.42,1.,vAo);`)
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.35,cNose);'); };
    m.customProgramCacheKey=()=>'hk-cat-fur'; return m; }
  // 眼睛：虹膜、直立的瞳孔（夜裡放大）、亮點
  function eyeMaterial(K){ const U={uIris:{value:new THREE.Color(K.eye)},uSlit:{value:.3}}, m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0}); m.userData.U=U;
    m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U); sh.vertexShader='varying vec3 vE;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=normalize(position);');
      sh.fragmentShader='varying vec3 vE; uniform vec3 uIris; uniform float uSlit;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
        vec2 q=vE.xy; float r=length(q), px=length(vec2(q.x/mix(.10,.62,uSlit),q.y/mix(.62,.68,uSlit))), a=atan(q.y,q.x); vec3 ir=uIris*(.72+.5*smoothstep(.1,.8,r))*(1.+.12*sin(a*31.)+.08*sin(a*57.+1.)); ir=mix(ir,ir*.35,smoothstep(.76,.90,r));
        ir*=mix(1.15,.6,smoothstep(-.3,.6,q.y)); diffuseColor.rgb=mix(vec3(.004),ir,smoothstep(.92,1.04,px)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.01),smoothstep(.90,.96,r));`)
        .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.10+vec3(.75)*smoothstep(.17,.11,length(vE.xy-vec2(-.26,.36)))*step(0.,vE.z);'); };
    m.customProgramCacheKey=()=>'hk-cat-eye'; return m; }

  // --- 網格：先給一張一樣欄位的空網格（著色器可以在載入畫面時編好），cat.bin 到了再換上
  const REST=[], RINV=[]; let GEO=[], ready=false; const waiting=[];
  const blank=()=>{ const g=new THREE.InstancedBufferGeometry(); for(const [n,k] of [['position',3],['normal',3],['aComb',4],['aAo',1],['skinIndex',4],['skinWeight',4]]) g.setAttribute(n,n==='skinIndex'?new THREE.Uint16BufferAttribute(new Uint16Array(3*k),k):new THREE.Float32BufferAttribute(new Float32Array(3*k),k)); g.setIndex([0,1,2]); g.instanceCount=1; return g; };
  const BLANK=blank();
  function parse(b){ const [n,m0,m1,nb]=new Uint32Array(b,0,4); let o=16; const take=(T,c)=>{ const a=new T(b,o,c); o+=a.byteLength; return a; }; const bn=take(Float32Array,nb*6), PO=take(Int16Array,n*4), NO=take(Int8Array,n*4), CO=take(Int8Array,n*4), SI=take(Uint8Array,n*4), SW=take(Uint8Array,n*4), I0=take(Uint16Array,m0), I1=take(Uint16Array,m1);
    for(let i=0;i<nb;i++){ REST.push([V(bn[i*6],bn[i*6+1],bn[i*6+2]),V(bn[i*6+3],bn[i*6+4],bn[i*6+5])]); RINV.push(frame(new THREE.Matrix4(),REST[i][0],REST[i][1],V(1,0,0)).invert()); }
    const p=new Float32Array(n*3), q=new Float32Array(n*3), c=new Float32Array(n*4), a=new Float32Array(n), w=new Float32Array(n*4); for(let i=0;i<n;i++){ for(let k=0;k<3;k++){ p[i*3+k]=PO[i*4+k]/32767*.5; q[i*3+k]=NO[i*4+k]/127; c[i*4+k]=CO[i*4+k]/127; } c[i*4+3]=CO[i*4+3]/127*.016; a[i]=NO[i*4+3]/127; let s=0; for(let k=0;k<4;k++) s+=SW[i*4+k]; for(let k=0;k<4;k++) w[i*4+k]=SW[i*4+k]/s; }
    const at={position:new THREE.BufferAttribute(p,3),normal:new THREE.BufferAttribute(q,3),aComb:new THREE.BufferAttribute(c,4),aAo:new THREE.BufferAttribute(a,1),skinIndex:new THREE.BufferAttribute(new Uint16Array(SI),4),skinWeight:new THREE.BufferAttribute(w,4)};
    GEO=[I0,I1].map(ix=>()=>{ const g=new THREE.InstancedBufferGeometry(); for(const k in at) g.setAttribute(k,at[k]); g.setIndex(new THREE.BufferAttribute(new Uint16Array(ix),1)); g.boundingSphere=new THREE.Sphere(V(0,.15,0),.55); return g; });
    ready=true; for(const f of waiting) f(); }
  // 一節骨頭的座標框：z 沿骨頭，x 靠近給定的側軸
  const _x=V(), _y=V(), _z=V(); function frame(M,a,b,side,k=1){ _z.subVectors(b,a).normalize(); _y.crossVectors(_z,side).normalize(); _x.crossVectors(_y,_z); M.makeBasis(_x,_y,_z.multiplyScalar(k)); M.setPosition(a); return M; }

  /* ---------- 姿勢 ----------
     H 骨盆後端、hd [左右轉, 仰, 側傾]；N 頸根、nd 同上；T 曲線張力；K 頭的後端、kd 頭的方向；
     fl fr bl br 四隻腳掌 [x,y,z,腕或踝抬起的角度,腳尖朝向]；t 尾 [仰, 每節再仰, 轉, 每節再轉]；o 眼睛張開、e 耳朵往後 */
  const FIELDS=[['H',3],['hd',3],['N',3],['nd',3],['T',1],['K',3],['kd',3],['fl',5],['fr',5],['bl',5],['br',5],['t',4],['o',1],['e',1]], OFF={}; let LEN=0; for(const [k,n] of FIELDS){ OFF[k]=LEN; LEN+=n; }
  const BASE={H:[0,.200,-.155],hd:[0,0,0],N:[0,.200,.090],nd:[0,0,0],T:[.245],K:[0,.266,.150],kd:[0,-3,0],fl:[.033,0,.094,65,0],fr:[-.033,0,.094,65,0],bl:[.037,0,-.131,64,0],br:[-.037,0,-.131,64,0],t:[-38,9,0,3],o:[1],e:[0]};
  const pose=(o={},from=BASE)=>{ const p=new Float32Array(LEN), q=Object.assign({},from.src||from,o); for(const [k,n] of FIELDS) for(let i=0;i<n;i++) p[OFF[k]+i]=q[k][i]; p.src=q; return p; };
  const SIT={H:[0,.068,-.080],hd:[0,40,0],N:[0,.205,.036],nd:[0,62,0],T:[.27],K:[0,.292,.062],kd:[0,-4,0],fl:[.023,0,.074,78,3],fr:[-.023,0,.074,78,-3],bl:[.055,0,.006,3,14],br:[-.055,0,.006,3,-14],t:[-46,8,36,22],o:[.9],e:[0]};
  const LOAF={H:[0,.074,-.112],hd:[0,8,0],N:[0,.088,.082],nd:[0,12,0],T:[.27],K:[0,.158,.122],kd:[0,-6,0],fl:[.030,.002,.066,3,-14],fr:[-.030,.002,.066,3,14],bl:[.050,0,-.040,2,4],br:[-.050,0,-.040,2,-4],t:[-24,4,40,21],o:[.42],e:[0]};
  // 蜷成一圈：脊椎是一段圓弧，背朝外，腳收在中間，頭枕在後腳上，尾巴從外面圍過來
  const ring=(r,a0,a1,y)=>{ const P=a=>[Math.sin(a*D)*r,y,Math.cos(a*D)*r]; return {H:P(a0),hd:[a0+90,0,0],N:P(a1),nd:[a1+90,0,0],T:[4*r*Math.tan((a1-a0)*D/4)]}; };
  const POSES={
    stand:pose(), sit:pose(SIT), loaf:pose(LOAF),
    sphinx:pose({N:[0,.106,.090],nd:[0,14,0],K:[0,.190,.138],kd:[0,0,0],fl:[.030,0,.185,6,2],fr:[-.030,0,.178,6,-2],o:[.85],t:[-24,3,20,12]},LOAF),
    curl:pose({...ring(.080,-205,-28,.064),hd:[-115,0,44],nd:[62,-6,46],K:[.022,.056,.104],kd:[112,-14,30],fl:[.020,.012,.026,14,80],fr:[-.006,.034,.020,14,80],bl:[.034,.010,.010,8,20],br:[.012,.036,-.006,8,30],t:[-18,3,14,-29],o:[0],e:[8]}),
    side:pose({H:[0,.058,-.130],hd:[-4,0,80],N:[.002,.056,.105],nd:[8,0,76],T:[.25],K:[.010,.052,.176],kd:[16,-4,64],fl:[.115,.050,.135,24,40],fr:[.125,.004,.090,24,40],bl:[.120,.050,-.120,24,40],br:[.130,.004,-.165,24,40],t:[-14,2,-14,9],o:[.08],e:[4]}),
    groom:pose({N:[0,.198,.046],nd:[0,52,0],K:[.006,.258,.092],kd:[14,-40,10],fl:[.024,.170,.142,-25,0],o:[.12]},SIT),
    wash:pose({N:[0,.196,.046],nd:[8,50,0],K:[.010,.256,.090],kd:[30,-30,26],fl:[.040,.262,.118,-60,0],o:[0],e:[16]},SIT),
    stretch:pose({H:[0,.216,-.120],hd:[0,-30,0],N:[0,.092,.080],nd:[0,2,0],T:[.28],K:[0,.168,.142],kd:[0,14,0],fl:[.034,0,.222,8,0],fr:[-.034,0,.214,8,0],bl:[.037,0,-.125,68,0],br:[-.037,0,-.125,68,0],t:[52,8,0,0],o:[.15],e:[10]}),
    crouch:pose({H:[0,.128,-.125],hd:[0,14,0],N:[0,.140,.085],nd:[0,10,0],T:[.27],K:[0,.222,.142],kd:[0,14,0],fl:[.033,0,.092,55,0],fr:[-.033,0,.092,55,0],bl:[.042,0,-.100,30,0],br:[-.042,0,-.100,30,0],t:[-20,4,0,2]}),
    air:pose({H:[0,.200,-.165],hd:[0,4,0],N:[0,.200,.092],nd:[0,6,0],K:[0,.270,.165],kd:[0,-8,0],fl:[.033,.090,.200,10,0],fr:[-.033,.085,.190,10,0],bl:[.037,.075,-.255,-20,0],br:[-.037,.070,-.265,-20,0],t:[-6,5,0,0]}) };

  function make(kind){ const K=KIND[kind], root=new THREE.Group(), fur=furMaterial(kind), U=fur.userData.U, face=new THREE.Group(); root.scale.setScalar(K.size); root.rotation.order='YXZ'; face.matrixAutoUpdate=false; root.add(face);
    const bones=[...Array(NB)].map(()=>{ const b=new THREE.Bone(); b.matrixAutoUpdate=false; return b; }), sk=new THREE.Skeleton(bones,bones.map(()=>new THREE.Matrix4())), body=new THREE.SkinnedMesh(BLANK,fur); body.bindMode='detached'; body.bind(sk,new THREE.Matrix4()); body.boundingSphere=new THREE.Sphere(V(0,.15,0),.55); body.raycast=()=>{}; body.receiveShadow=true; root.add(body);
    let G=null; const fill=()=>{ G=GEO.map(f=>f()); body.geometry=G[0]; draw(); }; 
    // 眼睛與眼皮、鬍鬚
    const eyeM=eyeMaterial(K), lidA=new THREE.MeshStandardMaterial({color:K.lid,roughness:.8}), lidB=K.lid2?new THREE.MeshStandardMaterial({color:K.lid2,roughness:.8}):lidA, eg=new THREE.SphereGeometry(.0101,22,16), ug=new THREE.SphereGeometry(.0107,20,10,0,Math.PI*2,0,Math.PI/2), lids=[];
    for(const s of [1,-1]){ const g=new THREE.Group(); g.position.set(s*.0187,.2940,.2086); g.rotation.set(-.04,s*.20,0,'YXZ'); face.add(g); g.add(new THREE.Mesh(eg,eyeM)); const lidM=s>0?lidA:lidB, u=new THREE.Mesh(ug,lidM), l=new THREE.Mesh(ug,lidM); g.add(u,l); lids.push([u,l,s]); }
    { const P=[], r=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(kind*991+17); const hair=(a,b,c)=>{ for(let i=0;i<6;i++) for(const t of [i/6,(i+1)/6]) P.push(...[0,1,2].map(j=>(1-t)*(1-t)*a[j]+2*t*(1-t)*b[j]+t*t*c[j])); };
      for(const s of [1,-1]){ for(let i=0;i<9;i++){ const row=i%3, q=(i/3|0), y=.2745-row*.0032, L=.040+r()*.018, up=.010-row*.009+(r()-.5)*.006; hair([s*(.0125+q*.002),y,.2325-q*.004],[s*(.012+L*.5),y+up*.8,.2335-q*.005],[s*(.012+L),y+up*.6-.006,.222-q*.009]); } for(let i=0;i<3;i++) hair([s*(.014+i*.003),.306,.214],[s*(.017+i*.005),.322,.219],[s*(.022+i*.008),.333+r()*.004,.214]); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); const w=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:K.wh,transparent:true,opacity:.55})); w.raycast=()=>{}; face.add(w); face.userData.wh=w; }
    // 腳下的影子
    const sh=new THREE.Mesh(new THREE.PlaneGeometry(1,1),shadowM()); sh.rotation.x=-Math.PI/2; sh.position.y=.004; sh.renderOrder=1; sh.raycast=()=>{}; root.add(sh);

    const cur=new Float32Array(POSES.stand), X={wag:0,wagA:0,breath:0,lean:0,earL:0,earR:0,hy:0,hp:0,hr:0,slit:.3,blink:0};
    const g3=(k,o=0,out=V())=>out.set(cur[OFF[k]+o],cur[OFF[k]+o+1],cur[OFF[k]+o+2]);
    const qe=new THREE.Euler(0,0,0,'YXZ'), Q=(k,out,ey=0,ep=0,er=0)=>out.setFromEuler(qe.set(-(cur[OFF[k]+1]+ep)*D,(cur[OFF[k]]+ey)*D,(cur[OFF[k]+2]+er)*D));
    const qH=new THREE.Quaternion(), qN=new THREE.Quaternion(), qK=new THREE.Quaternion(), qa=new THREE.Quaternion(), pH=V(), pN=V(), pK=V(), tH=V(), tN=V(), S=[...Array(6)].map(()=>V()), side=V(), M=new THREE.Matrix4(), Mc=new THREE.Matrix4(), a=V(), b=V(), c=V(), d=V(), e=V(), f=V(), pole=V();
    const setB=(i,p,q,sd,k)=>{ const L=REST[i][0].distanceTo(REST[i][1]); bones[i].matrixWorld.multiplyMatrices(frame(M,p,q,sd,k??clamp(p.distanceTo(q)/L,.6,1.5)),RINV[i]); };
    const ik=(A,T,l1,l2,po,out)=>{ e.subVectors(T,A); const L=clamp(e.length(),.004,l1+l2-.0008), u=(l1*l1-l2*l2+L*L)/(2*L), h=Math.sqrt(Math.max(0,l1*l1-u*u)); e.normalize(); f.copy(po).addScaledVector(e,-po.dot(e)).normalize(); return out.copy(A).addScaledVector(e,u).addScaledVector(f,h); };
    const LF=[.0616,.0907], LB=[.0823,.1003];
    // 把 cur 擺出來
    function draw(){ if(!ready) return; Q('hd',qH); Q('nd',qN); g3('H',0,pH); g3('N',0,pN); pN.y+=X.breath*.0008; const T=cur[OFF.T]; tH.set(0,0,T).applyQuaternion(qH); tN.set(0,0,T).applyQuaternion(qN);
      for(let i=0;i<=5;i++){ const t=i/5, t2=t*t, t3=t2*t; S[i].set(0,0,0).addScaledVector(pH,2*t3-3*t2+1).addScaledVector(tH,t3-2*t2+t).addScaledVector(pN,3*t2-2*t3).addScaledVector(tN,t3-t2); }
      for(let i=0;i<5;i++){ side.set(1,0,0).applyQuaternion(qa.copy(qH).slerp(qN,(i+.5)/5)); setB(i,S[i],S[i+1],side); if(i>0&&i<4){ const k=1+X.breath*.016; bones[i].matrixWorld.multiply(Mc.makeScale(k,1,1)); } }
      // 頭：看的方向加上轉頭
      Q('kd',qK,X.hy,X.hp,X.hr); g3('K',0,pK); side.set(1,0,0).applyQuaternion(qa.copy(qN).slerp(qK,.5)); setB(5,S[5],a.copy(pK).addScaledVector(b.set(0,-.012,0).applyQuaternion(qK),1),side);
      M.compose(pK,qK,b.set(1,1,1)); bones[6].matrixWorld.copy(M).multiply(Mc.makeTranslation(-REST[6][0].x,-REST[6][0].y,-REST[6][0].z)); face.matrix.copy(bones[6].matrixWorld); face.matrixWorldNeedsUpdate=true;
      for(const [i,s,tw] of [[7,1,X.earL],[8,-1,X.earR]]){ const r=REST[i][0], back=(cur[OFF.e]+tw*18)*D; bones[i].matrixWorld.copy(bones[6].matrixWorld).multiply(Mc.makeTranslation(r.x,r.y,r.z)).multiply(M.makeRotationFromEuler(qe.set(-back*.7,s*back*1.2,-s*back*.6))).multiply(Mc.makeTranslation(-r.x,-r.y,-r.z)); }
      // 腿
      for(const [k,s,i,front] of [['fl',1,9,1],['fr',-1,13,1],['bl',1,17,0],['br',-1,21,0]]){ const o=OFF[k], an=cur[o+3]*D, qq=front?qN:qH, base=front?S[5]:S[0], J=REST[i][0]; g3(k,0,a); a.y+=.013; const yaw=(front?cur[OFF.nd]:cur[OFF.hd])*D+cur[o+4]*D; b.set(Math.sin(yaw),0,Math.cos(yaw));   // b 腳尖朝向
        const l3=REST[i+2][0].distanceTo(REST[i+2][1]); c.copy(a).addScaledVector(b,-Math.cos(an)*l3); c.y+=Math.sin(an)*l3;                 // c 腕或踝
        d.set(J.x,J.y-.2,J.z-(front?.090:-.155)); if(front) d.z+=clamp((cur[o+2]-.094)*.16,-.014,.016); d.applyQuaternion(qq).add(base);
        if(front) pole.set(s*.25,-.15,-1).applyQuaternion(qq); else pole.set(s*.35,.25,1).applyQuaternion(qq); pole.y+=front?0:.35; side.set(1,0,0).applyQuaternion(qq);
        const kn=ik(d,c,front?LF[0]:LB[0],front?LF[1]:LB[1],pole,V()); setB(i,d,kn,side); setB(i+1,kn,c,side); side.set(Math.cos(yaw),0,-Math.sin(yaw)); if(Math.abs(cur[OFF[front?'nd':'hd']+2])>30) side.lerp(f.set(1,0,0).applyQuaternion(qq),.5); setB(i+2,c,a,side);
        const l4=REST[i+3][0].distanceTo(REST[i+3][1]); b.y=an<0?Math.sin(an):0; setB(i+3,a,d.copy(a).addScaledVector(b,l4).add(f.set(0,-.002,0)),side); }
      // 尾：一節一節轉；碰到地就貼著地
      { const o=OFF.t; a.set(0,.018,-.011).applyQuaternion(qH).add(pH); let y=(cur[OFF.hd]+180+cur[o+2])*D, p=(cur[o]-cur[OFF.hd+1]*.0)*D; for(let i=0;i<7;i++){ const L=.0406; p+=cur[o+1]*D*(i?1:0); y+=(cur[o+3]+X.wagA*Math.sin(X.wag-i*.62)*(.4+i*.25))*D; b.set(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p)); c.copy(a).addScaledVector(b,L); const lo=.0135-.0006*i; if(c.y<lo){ c.y=lo; const hx=Math.hypot(c.x-a.x,c.z-a.z), w=Math.sqrt(Math.max(1e-6,L*L-(c.y-a.y)**2)); c.x=a.x+Math.sin(y)*w; c.z=a.z+Math.cos(y)*w; } side.set(-Math.cos(y),0,Math.sin(y)); setB(25+i,a,c,side); a.copy(c); } }
      // 眼皮
      const op=clamp(cur[OFF.o]*(1-X.blink),0,1); for(const [u,l,s] of lids){ u.rotation.set(lerp(.36,-.46,op),0,-s*.10); l.rotation.set(Math.PI+lerp(.30,.60,op),0,-s*.20); } eyeM.userData.U.uSlit.value=X.slit;
      // 影子跟著身體的長寬
      a.copy(S[0]).add(S[5]).multiplyScalar(.5); sh.position.x=a.x; sh.position.z=a.z; const lx=Math.abs(S[5].x-S[0].x), lz=Math.abs(S[5].z-S[0].z); sh.scale.set(.27+lx*.9,.30+lz*.95,1); }
    // 遠近：毛的層數與網格
    function detail(dist){ if(!G) return; const n=dist<1.6?SHELLS:dist<3?10:dist<5?6:dist<8?3:1, g=G[dist<6?0:1]; if(body.geometry!==g) body.geometry=g; if(g.instanceCount!==n){ g.instanceCount=n; } U.uN.value=n; U.uNear.value=clamp(1.6-dist/3,0,1); face.userData.wh.visible=dist<7; }
    if(ready) fill(); else waiting.push(fill);
    return {K,kind,root,body,face,cur,X,draw,detail,shadow:sh}; }
  let SHM=null; function shadowM(){ if(SHM) return SHM; const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'), q=g.createRadialGradient(32,32,2,32,32,31); q.addColorStop(0,'rgba(0,0,0,.62)'); q.addColorStop(.45,'rgba(0,0,0,.36)'); q.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=q; g.fillRect(0,0,64,64); return SHM=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}); }

  // 走路：phase 0–1 一個循環；四拍（左後、左前、右後、右前），跑起來變成對角兩拍
  function gait(cat,ph,step,run){ const P=cat.cur, duty=lerp(.66,.5,run), off={bl:0,fl:lerp(.25,.5,run),br:.5,fr:lerp(.75,0,run)};
    for(const k of ['fl','fr','bl','br']){ const u=(ph+off[k])%1, o=OFF[k], z0=P[o+2], front=k[0]==='f'; let z,y=0,an=P[o+3]; const s=step*duty; if(u<duty){ z=s*(.5-u/duty); an+=ss(.6,1,u/duty)*(front?18:14); } else { const w=(u-duty)/(1-duty); z=s*(ss(0,1,w)-.5); y=Math.sin(w*Math.PI)*(front?.026:.022)*(1+run*.6); an+=front?lerp(-62,0,ss(.3,1,w))*Math.sin(Math.min(1,w*1.4)*Math.PI*.5+.0)*(1-ss(.75,1,w)):-26*Math.sin(w*Math.PI); } P[o+2]=z0+z*(front?.95:1); P[o+1]+=y; P[o+3]=an; P[o]*=front?.72:.80; }
    const b=Math.sin(ph*Math.PI*4), sw=Math.sin(ph*Math.PI*2); P[OFF.H+1]+=b*.0035-.006*run; P[OFF.N+1]-=b*.003+.008*run; P[OFF.H]+=sw*.005; P[OFF.hd]+=sw*4; P[OFF.nd]-=sw*3; P[OFF.hd+2]+=sw*3; P[OFF.K+1]-=b*.0015+.022+.012*run; P[OFF.K+2]+=.016+.012*run; }
  const load=u=>fetch(u).then(r=>r.arrayBuffer()).then(parse);
  return {make,KIND,POSES,OFF,LEN,gait,load,pose,SIT,LOAF}; })();

/* ---------- 牠們的一天 ---------- */
CAT.load('cat.bin').catch(e=>console.warn('cat',e));
(function(){
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, R=Math.random, wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)), OFF=CAT.OFF;
  for(const [key,title,body] of [['cat1','柑仔','橘貓，最胖的一隻，哪裡有吃的就往哪裡坐。誰來都給摸。'],['cat2','虎仔','虎斑貓，愛在院子裡巡，走累了就揣著手趴下來。'],['cat3','火炭','黑貓，怕生，你走太急牠就跑。晚上只看得到兩隻眼睛。'],['cat4','襪仔','賓士貓，白手套、白圍兜，臉上一道倒 V。坐得很端正。'],['cat5','毛筆','一身白，只有尾巴是黑的，像剛蘸過墨。老一輩叫「雪裡拖槍」。'],['cat6','花布','三花貓，白底上有橘有黑。最小隻，最愛睡椅子。'],
    ['catpet','摸貓','瞇起眼睛，呼嚕呼嚕。'],['catshy','貓走開了','看了你一眼，走開了。'],['cataim','摸摸牠','摸摸牠']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
  const ground=(x,z)=>{ for(const b of window.__SLABS||[]) if(Math.abs(x-b[0])<b[2]&&Math.abs(z-b[1])<b[3]) return b[4]; return floorY(x,z); };   // 二進的石板比草地高四公分多
  // 牠們會待的地方：[x, z, 臉朝哪(弧度), 適合的姿勢]；椅子另外從 SEATS 找。放不下的自動略過
  const FLOOR=[
    [-3.6,6.8,.7,['side','loaf'],1],[3.4,7.6,-1.2,['sit','sphinx'],1],[.6,13.4,3.1,['loaf','sit'],1],                  // 三進的埕
    [15.6,10.45,.1,['sit','sit','sphinx'],1],[19.6,8.2,3.1,['sphinx','loaf','side'],1],[22.6,9.8,1.6,['loaf','sit'],1],[17.6,9.8,-.8,['sit','loaf'],1],   // 二進的院子：池邊看魚、石板路上
    [27.0,8.0,-2.2,['curl','loaf','side'],0],[29.4,9.2,-1.6,['sit','loaf'],0],[32.0,9.2,1.6,['sit','loaf'],0],          // 過廳：壁爐前、門邊
    [7.2,10.8,1.2,['loaf','sit'],0],[9.2,8.4,.4,['sit','curl'],0],[12.6,9.0,1.6,['sit','sphinx'],0],                    // 南廳
    [2.0,2.4,.2,['loaf','curl'],0],[-1.2,1.2,1.2,['sit','loaf'],0],                                                    // 學鳩齋
    [43.2,1.0,2.6,['sit','loaf'],0],[17.6,20.2,3.0,['loaf','curl'],0],[39.4,19.6,0,['sit','loaf'],0],                   // 灶腳、帳房前、西廂明間
    [36.6,6.6,.6,['side','sphinx'],1],[42.8,8.0,1.3,['sit','loaf'],1],[40.2,13.2,2.4,['loaf','side'],1],[49.0,9.0,1.6,['sit','sphinx'],1]], PERCH=[
    // 要跳上去的高處：[x, z, 離地高, 從哪裡起跳 x, z, 適合的姿勢]；東西搬走了（那裡沒有檯面）就自動略過。佛堂、供桌、放食物的桌子和灶腳不去
    [-5,1,.82,-5,1.48,'t'],[-2,1,.82,-2,1.48,'t'],[3,3.75,.78,3,3.27,'t'],[5,2.6,.82,5.56,2.6,'t'],                       // 學鳩齋：長桌、矮櫃、寫字的桌
    [-13,-.85,.42,-12.36,-.85,'b'],[-9.65,2.4,.74,-10.13,2.4,'t'],[13.6,3.5,.75,13.12,3.5,'t'],   // 頭家與客人的房間：榻、書桌
    [32.15,0,.83,32.63,0,'t'],[34.45,0,.74,34.85,0,'t'],  // 傭人房：斗櫃、圓桌（通鋪晚上要鋪被子，不上去）
    [19.65,21.95,.86,19.65,21.47,'t'],[21.2,21.95,.86,21.2,21.47,'t'],[23.3,17.3,.75,23.3,17.78,'t'],[26,17.3,.75,26,17.78,'t'],[26,20.7,.75,26,20.14,'t'],   // 帳房櫃檯、教室
    [28.1,18.25,1.18,28.58,18.25,'t'],[41.2,3.8,.84,40.96,3.21,'t'],[37.4,3.8,.83,37.4,3.24,'t']], PP={t:['sit','sit','loaf','sphinx'],b:['curl','side','loaf']}, CHAIR=['lounge','taishi','rattan','chaise','ntsofa','kissa'];
  // 貓的脾氣：shy 怕生、near 喜歡靠近人、chair 愛睡椅子、climb 愛往高處跳；home 從哪裡開始
  const WHO=[{shy:0,near:.5,chair:.35,climb:.35},{shy:.15,near:.2,chair:.15,climb:.9},{shy:.9,near:0,chair:.3,climb:1},{shy:.1,near:.25,chair:.3,climb:.6},{shy:.3,near:.15,chair:.35,climb:.75},{shy:.05,near:.35,chair:.7,climb:.55}];
  const HIT=new THREE.MeshBasicMaterial({visible:false}), hitG=new THREE.BoxGeometry(.24,.32,.46), SPOT=[];
  const cats=WHO.map((W,k)=>{ const c=CAT.make(k); scene.add(c.root); ZL_DYN.push(c.root); c.root.visible=false; const h=new THREE.Mesh(hitG,HIT); h.position.y=.16; h.userData={type:'cat',cat:k,aim:()=>VRT.cataim.body}; c.root.add(h); pickables.push(h);
    return Object.assign(c,W,{hit:h,x:0,y:0,z:0,yaw:0,v:0,ph:R(),gk:0,run:0,st:'rest',pose:'sit',B:new Float32Array(CAT.POSES.sit),rate:3,t:0,until:20+R()*40,path:[],spot:null,look:0,ly:0,lp:0,ear:1,blk:R()*4,sw:0,pet:0,said:0,stuck:0,fr:k}); });
  window.__CATS={cats,SPOT,tick};
  const asCat=f=>{ const a=MY_WAY; MY_WAY=false; CAT_WAY=true; try{ return f(); } finally{ CAT_WAY=false; MY_WAY=a; } };
  // 廳門的門檻有二十幾公分高，貓要跳過去；門的範圍裡不算障礙
  const A=courtAxis, sill=(x,z)=>{ const a=Math.abs(x), b=Math.abs(z-A); if(a>5&&a<6.3&&b<1.3||b>5&&b<6.3&&a<1.3) return true; for(const d of DOOR_BLOCKS) if(x>d.x0-.3&&x<d.x1+.3&&z>d.z0-.3&&z<d.z1+.3) return true; return false; }, low=(x,z)=>solidAt(SOLID.body,x,z)&2;
  // 低矮的東西也算障礙（花盆、石頭、桌腳），貓比人矮，走路時看離地 20 到 40 公分；門檻跨得過去
  catIn=(x,z)=>{ const S=SOLID; if(!S.ready||sill(x,z)) return 0; const lo=Math.max(0,Math.floor((floorY(x,z)+.09)*5)), m=2<<lo; return solidAt(S.body,x,z)&m||solidAt(S.body,x+.07,z)&m||solidAt(S.body,x-.07,z)&m||solidAt(S.body,x,z+.07)&m||solidAt(S.body,x,z-.07)&m; };
  /* 找路：全宅一張 15 公分的格子，每一格畫面重看幾百格（幾秒看完一輪，門開門關自己會跟上），不必每次重量；連不到的地方先標出來，不去找 */
  const GD={h:.15,x0:-15,z0:-4.6,nx:454,nz:192,at:0,ok:null,lab:null,ready:false}; { const n=GD.nx*GD.nz; GD.ok=new Uint8Array(n); GD.lab=new Int32Array(n); GD.g=new Float32Array(n); GD.from=new Int32Array(n); GD.done=new Uint8Array(n); GD.q=new Int32Array(n); }
  function scan(count){ const G=GD, n=G.nx*G.nz; asCat(()=>{ for(let c=0;c<count;c++){ const k=G.at; G.ok[k]=walkable(G.x0+(k%G.nx)*G.h,G.z0+Math.floor(k/G.nx)*G.h)?1:0; if(++G.at>=n){ G.at=0; label(); break; } } }); }
  function label(){ const G=GD, {ok,lab,q,nx}=G, n=nx*G.nz; lab.fill(0); let id=0; for(let s=0;s<n;s++){ if(!ok[s]||lab[s]) continue; id++; let a=0, b=0; q[b++]=s; lab[s]=id; while(a<b){ const k=q[a++], i=k%nx; for(const m of [i?k-1:-1,i<nx-1?k+1:-1,k-nx,k+nx]) if(m>=0&&m<n&&ok[m]&&!lab[m]){ lab[m]=id; q[b++]=m; } } } G.ready=true; }
  function near(p){ const G=GD, i0=Math.round((p.x-G.x0)/G.h), j0=Math.round((p.z-G.z0)/G.h); let best=-1, bd=9; for(let a=-4;a<=4;a++) for(let b=-4;b<=4;b++){ const i=i0+a, j=j0+b; if(i<0||j<0||i>=G.nx||j>=G.nz) continue; const k=j*G.nx+i, d=Math.hypot(a,b); if(G.ok[k]&&d<bd){ bd=d; best=k; } } return best; }
  function findWay(a,b){ const G=GD, {ok,g,from,done,nx,lab}=G, n=nx*G.nz, s=near(a), t=near(b); if(!G.ready||s<0||t<0||lab[s]!==lab[t]) return null; g.fill(1e9); done.fill(0); const ti=t%nx, tj=Math.floor(t/nx), open=[[0,s]]; g[s]=0; from[s]=-1;
    const push=e=>{ let k=open.push(e)-1; while(k){ const q=(k-1)>>1; if(open[q][0]<=open[k][0]) break; [open[q],open[k]]=[open[k],open[q]]; k=q; } }, pop=()=>{ const top=open[0], l=open.pop(); if(open.length){ open[0]=l; let k=0; for(;;){ const a=2*k+1; let m=k; if(a<open.length&&open[a][0]<open[m][0]) m=a; if(a+1<open.length&&open[a+1][0]<open[m][0]) m=a+1; if(m===k) break; [open[m],open[k]]=[open[k],open[m]]; k=m; } } return top; };
    while(open.length){ const k=pop()[1]; if(done[k]) continue; done[k]=1; if(k===t) break; const i=k%nx, j=Math.floor(k/nx); for(let di=-1;di<=1;di++) for(let dj=-1;dj<=1;dj++){ const ii=i+di, jj=j+dj; if(!di&&!dj||ii<1||jj<1||ii>=nx-1||jj>=G.nz-1) continue; const m=jj*nx+ii; if(!ok[m]||done[m]||di&&dj&&!(ok[k+di]&&ok[k+dj*nx])) continue; const w=(di&&dj?1.414:1)*(ok[m-1]&&ok[m+1]&&ok[m-nx]&&ok[m+nx]?1:2.4), c=g[k]+w; if(c<g[m]){ g[m]=c; from[m]=k; push([c+Math.hypot(ii-ti,jj-tj),m]); } } }
    if(!done[t]) return null; const C=[]; for(let k=t;k>=0;k=from[k]) C.push(k); C.reverse(); const P=k=>({x:G.x0+(k%nx)*G.h,z:G.z0+Math.floor(k/nx)*G.h});
    const see=(p,q)=>{ const L=Math.hypot(q.x-p.x,q.z-p.z), m=Math.ceil(L/.07), nxh=L?-(q.z-p.z)/L*.09:0, nzh=L?(q.x-p.x)/L*.09:0; for(let e=1;e<m;e++) for(const w of [-1,1]){ const x=p.x+(q.x-p.x)*e/m+nxh*w, z=p.z+(q.z-p.z)*e/m+nzh*w; if(!ok[Math.round((z-G.z0)/G.h)*nx+Math.round((x-G.x0)/G.h)]) return false; } return true; };
    const out=[]; let i=0, cur=P(C[0]); while(i<C.length-1){ let j=Math.min(C.length-1,i+70); while(j>i+1&&!see(cur,P(C[j]))) j--; cur=P(C[j]); out.push(cur); i=j; } out.push({x:b.x,z:b.z}); return out; }
  function setup(){ scan(1e9); for(const [x,z,yaw,poses,out] of FLOOR) if(asCat(()=>walkable(x,z))) SPOT.push({x,z,yaw,poses,out:!!out,h:ground(x,z),by:null});
    SEATS.forEach((q,si)=>{ const h=q.fit&&q.fit.top; if(!CHAIR.includes(q.kind)||!(h>.4)) return; const a=q.ap||seatApproach(q); if(!asCat(()=>walkable(a.x,a.z))) return; SPOT.push({x:q.x,z:q.z,yaw:Math.atan2(a.x-q.x,a.z-q.z),poses:['curl','loaf','curl'],si,ap:{x:a.x,z:a.z},h,by:null}); });
    for(const [x,z,up,ax,az,k] of PERCH){ const h=floorY(x,z)+up, b=solidAt(SOLID.body,x,z); if(!(b&1<<Math.floor((h-.04)*5))||b&1<<Math.floor((h+.25)*5)||!asCat(()=>walkable(ax,az))) continue; const near=[]; SEATS.forEach((q,i)=>{ if(Math.hypot(q.x-x,q.z-z)<(q.kind==='rmlie'?2.4:1)) near.push(i); }); SPOT.push({x,z,yaw:Math.atan2(ax-x,az-z),poses:PP[k],high:true,near,ap:{x:ax,z:az},h,by:null}); }
    const order=SPOT.filter(s=>!s.ap).sort(()=>R()-.5); cats.forEach((c,i)=>{ const s=c.chair>.5&&SPOT.find(q=>q.si!=null&&!q.by)||order.find(q=>!q.by); if(!s) return; s.by=c; c.spot=s; c.x=s.x; c.z=s.z; c.y=s.h; c.yaw=s.yaw; c.up=s.ap||null; c.pose=s.poses[Math.floor(R()*s.poses.length)]; c.B.set(CAT.POSES[c.pose]); c.root.visible=true; }); }
  let set=false, clk=0, lastGo=-9;
  const used=i=>ME.seat===i||occupied(i), taken=s=>s.si!=null&&used(s.si)||!!s.near&&s.near.some(used);   // 桌邊坐了人就不上桌
  // 去哪裡：近的先，走得到才去（關著的門過不去）
  function go(c,opt={}){ const day=SKY_DAY>.4, wet=typeof WX!=='undefined'&&WX.rain>.15; let L=SPOT.filter(s=>!s.by&&!(s.no&&s.no[c.kind]>clk)&&!taken(s)&&!(wet&&s.out)); L=L.map(s=>({s,d:Math.hypot(s.x-c.x,s.z-c.z)*(.6+R()*.9)+(s.si!=null?(1-c.chair)*7-2:s.high?(1-c.climb)*7-3:0)+(s.out&&!day?4:0)+(opt.away?-Math.min(8,Math.hypot(s.x-ME.x,s.z-ME.z))*2:0)})).sort((a,b)=>a.d-b.d).slice(0,4);
    if(L.length&&clk-lastGo>.15){ lastGo=clk; const s=L[0].s; if(walk(c,s.ap||s,opt.run)){ if(c.spot) c.spot.by=null; c.spot=s; s.by=c; return true; } (s.no||(s.no={}))[c.kind]=clk+240; } return false; }   // 一次只找一條路，走不到的先記著
  function walk(c,to,run){ const from=c.up?c.up:{x:c.x,z:c.z}; const r=findWay(from,to); if(!r) return false; c.path=r.map(q=>({x:q.x,z:q.z})); c.run=run?1:0; c.goal=to; c.stuck=0; if(c.up) jump(c,c.up,ground(c.up.x,c.up.z),'walk'); else { c.st='walk'; c.t=0; } return true; }
  function jump(c,to,h,then){ c.st='jump'; c.t=0; c.j={x0:c.x,y0:c.y,z0:c.z,x1:to.x,y1:h,z1:to.z,d:.34+.16*Math.max(.38,Math.abs(h-c.y)),yaw:Math.atan2(to.x-c.x,to.z-c.z),then}; }
  function rest(c,pose,sec){ c.st='rest'; c.t=0; c.pose=pose; c.until=sec; c.act=null; c.rate=pose==='curl'||pose==='side'?1.5:2.6; }
  const HOW={sit:()=>18+R()*45,loaf:()=>60+R()*150,sphinx:()=>40+R()*90,curl:()=>150+R()*260,side:()=>90+R()*150};
  function settle(c){ const s=c.spot, night=SKY_DAY<.35; let p=s?s.poses[Math.floor(R()*s.poses.length)]:'sit'; if(night&&R()<.5) p=p==='sit'?'loaf':'curl'; rest(c,p,HOW[p]()*(night?1.6:1)*(s&&s.high?.45:1)); }
  // 摸：近的才摸得到；怕生的醒著會走開
  ACTION_TYPES.add('cat'); window.__catAct=u=>{ const c=cats[u.cat], T=VRT[c.K.key], far=Math.hypot(ME.x-c.x,ME.z-c.z)>2.4, say=(k,s=4000)=>toast(T.title+'：'+(VRT[k].body||''),s);
    if(!c.said||far){ c.said=1; toast(T.title+'：'+T.body,5500); if(far) return; }
    if(c.shy>.6&&c.st!=='jump'&&c.pose!=='curl'&&R()<c.shy){ if(go(c,{away:true,run:true})) say('catshy'); return; }
    if(c.st==='walk'&&!c.up){ c.path=[]; c.goal=null; rest(c,'sit',20+R()*20); } if(c.st==='rest'){ c.pet=5.5; c.until=Math.max(c.until,c.t+16); if(c.said>1) say('catpet'); c.said++; } };

   const tmp=new Float32Array(CAT.LEN);
  function tick(dt){ if(!(dt>0)||!SOLID.ready) return; dt=Math.min(dt,.08); if(!set){ set=true; setup(); } clk+=dt; scan(250); const day=SKY_DAY>.4, prun=Math.hypot(ME.vx||0,ME.vz||0);
    for(const c of cats){ if(!c.root.visible) continue; c.t+=dt; c.fr++; const dx=ME.x-c.x, dz=ME.z-c.z, md=Math.hypot(dx,dz); let tv=0, name=c.pose, turn=null, lift=0;
      if(c.st==='rest'){ const awake=!(c.pose==='curl'||c.pose==='side');
        // 有人跑過身邊、有人要坐這張椅子
        if(prun>3.2&&md<(c.shy>.6?2.6:1.1)&&c.t>2&&(awake||c.shy>.6)&&go(c,{away:true,run:true})) continue; if(c.spot&&taken(c.spot)&&(go(c,{run:false})||hop(c))) continue;
        if(c.pet>0){ c.pet-=dt; if(c.pose==='curl'||c.pose==='side') name=c.pose; else if(c.pose==='loaf') name='loaf'; }
        else if(c.act){ name=c.act.k; if(c.t>c.act.end) c.act=null; }
        else if(c.pose==='sit'&&R()<dt/14){ const k=R()<.6?'groom':'wash'; c.act={k,end:c.t+5+R()*7}; }
        if(c.t>c.until&&!(c.pet>0)){ if(!c.woke&&!awake){ c.woke=1; rest(c,'loaf',4+R()*4); } else if(c.woke!==2&&R()<.65){ c.woke=2; rest(c,'stretch',2.4); }
          else { c.woke=0; if(c.near>R()*1.6&&md<7&&md>1&&day&&visit(c)){} else if(!go(c)) rest(c,c.pose==='stretch'?'sit':c.pose,1.5+R()*3); } } }
      else if(c.st==='hop'){ const H=c.hp, u=(c.t-.16)/.48; name=u<0||u>=1?'crouch':'air'; if(u>0){ const k=Math.min(1,u); c.x=H.x+Math.sin(H.yaw)*.86*k; c.z=H.z+Math.cos(H.yaw)*.86*k; c.y=lerp(H.y,H.y1,k)+1.42*k*(1-k); lift=clamp((.5-k)*.9,-.45,.45); c.v=.6; } turn=H.yaw;
        if(c.t>.74){ c.st='walk'; c.t=1; while(c.path.length>1&&(c.path[0].x-c.x)*Math.sin(H.yaw)+(c.path[0].z-c.z)*Math.cos(H.yaw)<.05) c.path.shift(); } }
      else if(c.st==='walk'&&c.path[0]&&leap(c)){ name='crouch'; }
      else if(c.st==='walk'){ const q=c.path[0]; if(!q){ arrive(c); } else { const ex=q.x-c.x, ez=q.z-c.z, d=Math.hypot(ex,ez), last=c.path.length===1; if(d<(last?.05:.16)){ c.path.shift(); } else { turn=Math.atan2(ex,ez); const off=Math.abs(wrap(turn-c.yaw)); tv=(c.run?2.1:.52)*(1-ss(.35,1.4,off)); if(last) tv=Math.min(tv,.12+d*2.2); }
          if(c.fr%4===0&&d>.2&&!asCat(()=>walkable(c.x+Math.sin(c.yaw)*.12,c.z+Math.cos(c.yaw)*.12))&&(c.stuck+=1)>14){ c.path=[]; c.stuck=0; if(c.spot){ c.spot.by=null; c.spot=null; } if(!go(c)) rest(c,'sit',15); continue; }
          // 差點踩到：停一下讓人先走
          if(!c.run&&md<.55&&(dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw))>0&&prun>.4) tv=0; }
        name='stand'; }
      else if(c.st==='jump'){ const J=c.j, u=(c.t-.42)/J.d; if(c.t<.42){ name='crouch'; turn=J.yaw; } else if(u<1){ name='air'; const k=clamp(u,0,1); c.x=lerp(J.x0,J.x1,k); c.z=lerp(J.z0,J.z1,k); const top=Math.max(J.y0,J.y1)+.10; c.y=(1-k)*(1-k)*J.y0+2*k*(1-k)*(2*top-(J.y0+J.y1)/2)+k*k*J.y1; lift=clamp((J.y1-J.y0)*(1-2*k)*.9+(.5-k)*.5,-.6,.8); }
        else { c.x=J.x1; c.z=J.z1; c.y=J.y1; name='crouch'; if(c.t>.68+J.d){ if(J.then==='walk'){ c.up=null; c.st='walk'; c.t=0; } else { c.up=c.spot&&c.spot.ap; settle(c); } } } }
      // 走路的速度、轉身
      c.v+=(tv-c.v)*Math.min(1,dt*(tv>c.v?4:8)); if(c.st==='walk'&&c.v>.004){ c.x+=Math.sin(c.yaw)*c.v*dt; c.z+=Math.cos(c.yaw)*c.v*dt; const q=c.path[0]; if(q&&Math.abs(wrap(Math.atan2(q.x-c.x,q.z-c.z)-c.yaw))<.6){ const w=wrap(Math.atan2(q.x-c.x,q.z-c.z)-c.yaw); c.x+=Math.cos(c.yaw)*w*c.v*dt*.6; c.z-=Math.sin(c.yaw)*w*c.v*dt*.6; } c.y+=(ground(c.x,c.z)-c.y)*Math.min(1,dt*9); }
      if(c.st==='rest'&&c.spot&&c.t<3&&c.pose!=='stretch') turn=c.spot.yaw+(c.spot.ap&&c.pose==='curl'?.6:0);
      let w=0; if(turn!=null){ const a=wrap(turn-c.yaw), m=(c.st==='jump'?9:c.run?6:3.4)*dt; w=clamp(a*Math.min(1,dt*7),-m,m); c.yaw+=w; }
      const stepL=lerp(.30,.62,c.run*ss(.6,1.8,c.v)), move=c.v+Math.abs(w)/dt*.055; c.ph+=dt*move/(stepL)*1.0; const gk=c.st==='walk'||c.st==='rest'&&c.t<3&&Math.abs(w)/dt>.25?ss(.03,.22,move):0; c.gk+=(gk-c.gk)*Math.min(1,dt*7);
      c.root.position.set(c.x,c.y,c.z); c.root.rotation.set(-lift,c.yaw,0); c.shadow.visible=c.st==='jump'?c.t<.42||c.t>.42+c.j.d:c.st!=='hop'||c.t<.16||c.t>.64;
      // 姿勢往目標靠
      const T=CAT.POSES[name]||CAT.POSES.sit, rt=c.st==='jump'||c.st==='hop'?(name==='air'?14:9):c.st==='walk'?(c.t<.8?5:8):c.act?4:c.rate, e=1-Math.exp(-dt*rt); for(let i=0;i<T.length;i++) c.B[i]+=(T[i]-c.B[i])*e;
      if(md>34) continue; c.detail(md*(camera.fov/50)); const slow=md>12?4:md>6&&c.st==='rest'?2:1; if(c.fr%slow) continue;
      const P=c.cur, X=c.X; P.set(c.B); const up=OFF.t; if(c.gk>.01){ tmp.set(P); CAT.gait(c,((c.ph%1)+1)%1,stepL*Math.min(1,.35+move*1.6),c.run*ss(.7,1.6,c.v)); for(let i=0;i<P.length;i++) P[i]=lerp(tmp[i],P[i],c.gk); }
      // 尾巴：走向你的時候豎起來；坐著偶爾甩一下
      const glad=c.friend&&c.st==='walk'||c.pet>0&&(name==='sit'||name==='stand'); c.tu=(c.tu||0)+((glad?1:0)-(c.tu||0))*Math.min(1,dt*3); if(c.st==='walk'&&!glad){ P[up]+=8*c.gk; P[up+1]+=5*c.gk; } if(c.tu>.01&&c.st==='walk'){ P[up]=lerp(P[up],72,c.tu); P[up+1]=lerp(P[up+1],2,c.tu); }
      X.wag+=dt*(c.st==='walk'?4:c.pet>0?3:1.7); const wa=c.st==='walk'?5:name==='curl'?0:c.sw>0?16:1.5; if((c.sw-=dt)<-6-R()*10) c.sw=1.5+R()*2.5; X.wagA+=(wa-X.wagA)*Math.min(1,dt*2.5);
      X.breath=Math.sin(clk*(name==='curl'||name==='side'?1.9:2.6)+c.kind*2)*(c.pet>0?1.6:1);
      if(name==='groom'||name==='wash'){ const s=Math.sin(clk*(name==='groom'?9.5:5.5)); X.hp0=s*(name==='groom'?5:3); if(name==='wash'){ P[OFF.fl+1]-=.020*s; P[OFF.fl+2]+=.010*s; } } else X.hp0=0;
      // 頭：看你、看別處；耳朵、眨眼
      const awake=['stand','sit','loaf','sphinx'].includes(name); if((c.look-=dt)<0){ c.look=.8+R()*3.2; if(awake&&md<4.5&&R()<.6) c.eyeU=1; else { c.eyeU=0; c.ly=(R()-.5)*(c.st==='walk'?30:100); c.lp=(R()-.55)*22; } }
      let ly=awake?c.ly:0, lp=awake?c.lp:0; if(awake&&(c.eyeU||c.pet>0)&&md<5){ const a=wrap(Math.atan2(dx,dz)-c.yaw)*180/Math.PI; if(Math.abs(a)<115){ ly=clamp(a,-78,78); lp=clamp(Math.atan2((ME.eye||1.6)-c.y-.3+floorY(ME.x,ME.z),Math.max(.4,md))*180/Math.PI,-10,c.pet>0?26:48); } } if(c.pet>0&&awake) lp+=6*Math.sin(clk*2.2);
      const hq=Math.min(1,dt*(c.st==='walk'?4:5.5)); X.hy+=(ly-X.hy)*hq; X.hp+=(lp+(X.hp0||0)-X.hp)*Math.min(1,dt*(X.hp0?22:5)); X.hr+=((c.pet>0&&awake?12*Math.sin(clk*1.1):0)-X.hr)*hq;
      if((c.ear-=dt)<0){ c.ear=1.2+R()*5; if(R()<.5) c.eL=R()*1.6; else c.eR=R()*1.6; } c.eL=(c.eL||0)*(1-Math.min(1,dt*2.2)); c.eR=(c.eR||0)*(1-Math.min(1,dt*2.2)); X.earL+=(c.eL-X.earL)*Math.min(1,dt*18); X.earR+=(c.eR-X.earR)*Math.min(1,dt*18);
      if((c.blk-=dt)<0) c.blk=2.5+R()*5; const cl=c.pet>0?1:c.blk<.14?1:0; X.blink+=(cl-X.blink)*Math.min(1,dt*(c.pet>0?3:26)); X.slit+=((day?.12:.85)+(md<2?.12:0)-X.slit)*Math.min(1,dt*2);
      c.draw(); } }
  // 前面是門檻：正對著門跳過去
  function leap(c){ const s=Math.sin(c.yaw), k=Math.cos(c.yaw); if(!low(c.x+s*.26,c.z+k*.26)||!sill(c.x+s*.26,c.z+k*.26)||low(c.x,c.z)) return false; let yaw=Math.round(c.yaw/(Math.PI/2))*Math.PI/2; const x1=c.x+Math.sin(yaw)*.86, z1=c.z+Math.cos(yaw)*.86; if(low(x1,z1)||!walkable(x1,z1)) return false; c.st='hop'; c.t=0; c.hp={x:c.x,z:c.z,y:c.y,y1:ground(x1,z1),yaw}; return true; }
  function arrive(c){ c.v=0; const s=c.spot; c.friend=false; if(!s){ rest(c,'sit',15+R()*20); return; } if(s.ap){ if(taken(s)){ s.by=null; c.spot=null; if(!go(c)) rest(c,'sit',15); return; } jump(c,s,s.h,'rest'); } else settle(c); }
  // 走到你腳邊坐下
  function visit(c){ const a=Math.atan2(c.x-ME.x,c.z-ME.z)+(R()-.5)*.8, to={x:ME.x+Math.sin(a)*.7,z:ME.z+Math.cos(a)*.7}; if(!asCat(()=>walkable(to.x,to.z))||!walk(c,to)) return false; if(c.spot){ c.spot.by=null; c.spot=null; } c.friend=true; return true; }
  function hop(c){ if(!c.up) return false; const s=c.spot; c.path=[{x:c.up.x,z:c.up.z}]; if(s) s.by=null; c.spot=null; jump(c,c.up,ground(c.up.x,c.up.z),'walk'); return true; }
  ZL_ANIM.push(tick);
})();
// {% endraw %}

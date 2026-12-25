// {% raw %}
/* ================= 金剛鸚鵡 =================
   二進院子上空兩對金剛鸚鵡：藍黃金剛兩隻、緋紅金剛兩隻。白天在食架（18q 的 FEEDER）和大樹的枝上來回飛，架上多半有一兩隻在吃；停著時理毛、張望、伸翅膀，偶爾成對繞院子一圈；天黑前回枝上睡。
   羽毛一片一片長出來：每隻翅膀十枚初級飛羽、十二枚次級飛羽，上面疊三層覆羽，尾羽十二枚，身體和頭另外鋪一層細羽。全部用同一片羽毛的幾何（InstancedMesh），
   一隻鳥只多幾次繪製。翅膀有肩、肘、腕三個關節（wing()），收翅時摺在身側，拍翅時下拍張滿、上揚半收、手腕慢半拍；沒動或看不到的時候不重算。離得遠時換成簡單的羽毛（LITE），再遠連眼睛、爪子這些小東西也不畫（detail()）。
   座標：鳥自己的前方是 +z、上方是 +y，翅膀張開約 1.1 公尺，頭到尾約 85 公分。停的樹枝取自 18h 的 LIMBS。說明文字在後台 texts 的 vgmacaw1、vgmacaw2。
   每個人畫面上的鳥各飛各的，不經過伺服器。 */
const MACAW=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, D=Math.PI/180;
  const rng=k=>()=>(k=(k*48271)%2147483647)/2147483647;

  // --- 一片羽毛：根在原點、朝 +y 長一單位、寬一單位、正面朝 +z；正反兩面各一層，可以不同色
  function plume(nv,nu,flight){ const p=[], n=[], u=[], un=[], ix=[]; for(const und of [0,1]){ const b=p.length/3; for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){ const v=j/nv, x=i/nu*2-1;
        const w=flight?Math.min(1,.16+ss(0,.2,v)*.84)*Math.pow(Math.max(0,1-Math.pow(v,6)),.62):Math.pow(Math.max(0,Math.sin(Math.PI*Math.pow(clamp(v*.93+.07,0,1),.72))),.62);
        const z=-(flight?.10:.07)*x*x*w-(flight?.035:.03)*v*v-(und?.012:0), sl=2*(flight?.10:.07)*x*w, m=V(sl,(flight?.07:.06)*v,1).normalize().multiplyScalar(und?-1:1);
        p.push(x*w*.5,v,z); n.push(m.x,m.y,m.z); u.push(x*.5+.5,v); un.push(und); }
      for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const k=b+j*(nu+1)+i, q=k+nu+1; if(und) ix.push(k,q,k+1,k+1,q,q+1); else ix.push(k,k+1,q,k+1,q+1,q); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); g.setAttribute('und',new THREE.Float32BufferAttribute(un,1)); g.setIndex(ix); return g; }
  const FLIGHT=plume(9,4,true), DOWN=plume(4,4,false), LITE=new Map([[FLIGHT,plume(4,2,true)],[DOWN,plume(2,2,false)]]);
  const barb=ctex(128,256,(g,w,h)=>{ g.fillStyle='#fafafa'; g.fillRect(0,0,w,h); const r=rng(17); for(let i=0;i<520;i++){ const y=r()*(h+60)-30, s=r()<.5?-1:1, v=205+r()*50|0; g.strokeStyle=`rgba(${v},${v},${v},.5)`; g.lineWidth=.7+r()*.9; g.beginPath(); g.moveTo(w/2,y); g.quadraticCurveTo(w/2+s*w*.3,y-14,w/2+s*w*.5,y-36); g.stroke(); }
    const q=g.createLinearGradient(0,0,w,0); q.addColorStop(0,'rgba(30,30,30,.30)'); q.addColorStop(.14,'rgba(20,20,20,0)'); q.addColorStop(.86,'rgba(20,20,20,0)'); q.addColorStop(1,'rgba(30,30,30,.30)'); g.fillStyle=q; g.fillRect(0,0,w,h);
    const t=g.createLinearGradient(0,h*.7,0,h); t.addColorStop(0,'rgba(10,10,10,0)'); t.addColorStop(1,'rgba(20,20,20,.34)'); g.fillStyle=t; g.fillRect(0,h*.7,w,h*.3);   // 羽根暗，疊起來一片片分得開
    g.strokeStyle='rgba(40,34,30,.5)'; g.lineWidth=2.6; g.beginPath(); g.moveTo(w/2,h); g.lineTo(w/2,h*.03); g.stroke(); });
  const featherM=new THREE.MeshStandardMaterial({map:barb,roughness:.52,metalness:0,side:THREE.FrontSide});
  featherM.onBeforeCompile=sh=>{ sh.vertexShader='attribute float und; attribute vec3 iTop,iUnd; attribute vec4 iTip; varying vec3 vPl;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPl=mix(iTop,iUnd,und); vPl=mix(vPl,iTip.rgb,iTip.a*(1.-und*.55)*smoothstep(.42,.9,uv.y));');
    sh.fragmentShader='varying vec3 vPl;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=vPl;'); };
  featherM.customProgramCacheKey=()=>'hk-plume';
  const soft=ctex(64,128,(g,w,h)=>{ g.fillStyle='#fbfbfb'; g.fillRect(0,0,w,h); const r=rng(29); for(let i=0;i<260;i++){ const y=r()*(h+30)-15, s=r()<.5?-1:1, v=205+r()*50|0; g.strokeStyle=`rgba(${v},${v},${v},.45)`; g.lineWidth=.6+r()*.8; g.beginPath(); g.moveTo(w/2,y); g.quadraticCurveTo(w/2+s*w*.25,y-9,w/2+s*w*.46,y-26); g.stroke(); }
    const t=g.createLinearGradient(0,h*.55,0,h); t.addColorStop(0,'rgba(70,60,60,0)'); t.addColorStop(1,'rgba(70,60,60,.34)'); g.fillStyle=t; g.fillRect(0,h*.55,w,h*.45); });   // 身上的細羽：軟、看不到羽軸
  const downM=featherM.clone(); downM.map=soft; downM.roughness=.7; downM.onBeforeCompile=featherM.onBeforeCompile; downM.customProgramCacheKey=featherM.customProgramCacheKey;
  function flock(geo,list){ const of=q=>{ const g=new THREE.BufferGeometry(); for(const k in q.attributes) g.setAttribute(k,q.attributes[k]); g.setIndex(q.index); return g; }, g=of(geo), far=of(LITE.get(geo)), n=list.length, T=new Float32Array(n*3), Un=new Float32Array(n*3), P=new Float32Array(n*4), c=new THREE.Color(), m=new THREE.InstancedMesh(g,geo===DOWN?downM:featherM,n);
    list.forEach((f,i)=>{ c.set(f.top).multiplyScalar(f.sh||1); T.set([c.r,c.g,c.b],i*3); c.set(f.und||f.top).multiplyScalar(f.sh||1); Un.set([c.r,c.g,c.b],i*3); if(f.tip){ c.set(f.tip); P.set([c.r,c.g,c.b,f.tipK??1],i*4); } if(f.m) m.setMatrixAt(i,f.m); });
    for(const [k,a,c] of [['iTop',T,3],['iUnd',Un,3],['iTip',P,4]]){ const q=new THREE.InstancedBufferAttribute(a,c); g.setAttribute(k,q); far.setAttribute(k,q); } m.userData.lod=[g,far]; m.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1); m.raycast=()=>{}; return m; }   // 羽毛會動，範圍直接給一個翅膀全張也裝得下的球，看不到的鳥才不會照畫

  // --- 沿一條曲線長出來的身體：pts=[x,y,z,半寬,半高]
  function loft(pts,ns,na){ const cr=(p,t)=>{ const n=p.length-1, f=clamp(t,0,1)*n, i=Math.min(n-1,Math.floor(f)), q=f-i, g=j=>p[clamp(j,0,n)]; return p[0].map((_,k)=>{ const a=g(i-1)[k], b=g(i)[k], c=g(i+1)[k], d=g(i+2)[k]; return .5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q*q*q); }); };
    const at=(t,a,out=0)=>{ const p=cr(pts,t), e=.01, p0=cr(pts,t-e), p1=cr(pts,t+e), T=V(p1[0]-p0[0],p1[1]-p0[1],p1[2]-p0[2]).normalize(), X=V(1,0,0), U=T.clone().cross(X).normalize(), c=Math.sin(a), d=Math.cos(a), N=X.clone().multiplyScalar(c/Math.max(.001,p[3])).add(U.clone().multiplyScalar(d/Math.max(.001,p[4]))).normalize();
      return {p:V(p[0],p[1],p[2]).addScaledVector(X,c*p[3]).addScaledVector(U,d*p[4]).addScaledVector(N,out),n:N,t:T}; };   // a=0 是背
    const pos=[], nor=[], uv=[], ix=[]; for(let j=0;j<=ns;j++) for(let i=0;i<=na;i++){ const q=at(j/ns,i/na*Math.PI*2); pos.push(q.p.x,q.p.y,q.p.z); nor.push(q.n.x,q.n.y,q.n.z); uv.push(i/na,j/ns); }
    for(let j=0;j<ns;j++) for(let i=0;i<na;i++){ const k=j*(na+1)+i; ix.push(k,k+1,k+na+1,k+1,k+na+2,k+na+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(ix); return {g,at}; }

  const BODY=loft([[0,.012,-.165,.012,.010],[0,.010,-.145,.026,.021],[0,.004,-.11,.043,.038],[0,-.004,-.06,.058,.055],[0,-.006,0,.066,.066],[0,.002,.05,.064,.066],[0,.014,.09,.055,.058],[0,.026,.12,.046,.048],[0,.034,.14,.034,.036]],26,22);
  const NECK=V(0,.030,.112);
  const SKULL=loft([[0,-.030,-.018,.044,.044],[0,-.006,-.002,.044,.046],[0,.020,.012,.0405,.044],[0,.043,.026,.0375,.042],[0,.058,.044,.035,.038],[0,.064,.062,.0315,.033],[0,.063,.078,.0255,.027],[0,.060,.089,.017,.018],[0,.058,.094,.004,.004]],26,24);
  const UPPER=loft([[0,.0545,.068,.0215,.0285],[0,.0595,.090,.0190,.0245],[0,.058,.107,.0155,.0195],[0,.047,.120,.0115,.0150],[0,.031,.1265,.0076,.0098],[0,.014,.1255,.0040,.0052],[0,.002,.1215,.0010,.0012]],22,16);
  const LOWER=loft([[0,.033,.060,.0185,.0185],[0,.028,.078,.0170,.0160],[0,.0225,.093,.0120,.0098],[0,.0235,.1035,.0072,.0056],[0,.027,.1085,.0020,.0018]],12,14);

  const mat=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const grey=mat(0x3c3b3c,.75), claw=mat(0x18181a,.35), pupil=mat(0x050506,.05), lidM=mat(0xcfc6bb,.7), rimM=mat(0x2c2a2a,.6), tongueM=mat(0x2a2020,.5);
  // 停的時候前兩趾、後兩趾抓住樹枝；樹枝沿 x 方向，頂面在 y=0
  const FOOT=(()=>{ const T=[], C=[]; for(const [sx,dir] of [[-.010,1],[.011,1],[-.012,-1],[.009,-1]]){ const R=.021, pts=[]; for(let i=0;i<=6;i++){ const a=i/6*(dir>0?2.15:1.75); pts.push(V(sx*(1+i*.12),R*Math.cos(a)-R+.006,dir*(R+.005)*Math.sin(a))); } T.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),12,.0052,7,false));
      const e=pts[6], k=pts[5], d=e.clone().sub(k).normalize(), c=new THREE.ConeGeometry(.0044,.019,7); c.translate(0,.0085,0); c.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d)); c.translate(e.x,e.y,e.z); C.push(c); }
    const s=new THREE.CylinderGeometry(.0072,.0062,.042,9); s.translate(0,.026,0); T.push(s); return {toes:mergeGeos(T),claws:mergeGeos(C)}; })();

  // --- 兩個品種的顏色。b：身體（角度 0 背、1 肚；t 尾到頸），h：頭（t 頸到額）
  const mix=(a,b,t)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),clamp(t,0,1)).getHexString();
  const KIND=[
    {key:'vgmacaw1', // 藍黃金剛
      b:(a,t)=>a<.55?mix('#1a86bd','#1779b8',t):mix('#f0a90f','#ee9a0c',t),
      h:(a,t)=>t>.80?mix('#58a03a','#6fae38',(t-.8)/.2):a<.46?mix('#1a80b8','#3d9a6a',(t-.35)/.45):a<.55&&t<.5?'#e6a013':t>.44?'#17191a':mix('#f0a70f','#e99c10',t),
      les:'#2a9fc4',med:'#1f8fc6',gre:'#187cbb',sec:'#1667ad',pri:'#1c4f9e',priT:'#20326f',und:'#e3a51d',undC:'#f6b81e',tail:'#1a78b9',tailT:'#23489a',tailU:'#c8921f',
      upper:['#141416','#0c0c0d'],lower:'#121214',lines:'#1a1c1a',iris:'#e9e2a0',jaw:.0},
    {key:'vgmacaw2', // 緋紅金剛
      b:(a,t)=>a<.45&&t<.36?(t<.31?'#4aa3d6':'#c9201a'):mix('#c81d18','#d3261c',t),
      h:(a,t)=>mix('#d0231b','#d92a1e',t),
      les:'#c9211a',med:'#f0b21a',medT:'#f2bb22',gre:'#ecb01c',greT:'#3f8f4a',sec:'#1c5fa8',pri:'#1b4596',priT:'#17306e',und:'#a92a1c',undC:'#cf2a1c',tail:'#c4201a',tailT:'#3f83c4',tailU:'#b3261a',
      upper:['#ded0b4','#efe6d2'],lower:'#151517',lines:'#b8372c',iris:'#ece6b0',jaw:.0}];

  // 羽毛在翅膀上的位置：[種類, 骨（0 上臂 1 前臂 2 手）, 沿骨的位置, 長, 寬, 張開時的方向角, 收起時的方向角, 往前移, 離翅面的高度, 翻面]
  const WING=(()=>{ const L=[]; const add=(k,b,f,l,w,o,c,fw,n,fl)=>L.push({k,b,f,l,w,o:o*D,c:c*D,fw,n,fl});
    for(let i=0;i<10;i++){ const t=i/9; add('pri',2,.04+t*.94,lerp(.205,.300,ss(0,.62,t))-.045*ss(.72,1,t),.040-.010*t,lerp(-84,-9,Math.pow(t,.92)),-88-1.5*t,0,-.0012*i); }
    for(let i=0;i<8;i++) add('sec',1,1-i/8,.200-.004*i,.044,lerp(-85,-92,i/7),lerp(-88.5,-91,i/7),0,.0011*i);
    for(let i=0;i<4;i++) add('sec',0,.95-i*.26,.172-.018*i,.050,lerp(-94,-106,i/3),lerp(-92,-98,i/3),0,.0088+.0012*i);
    for(let i=0;i<9;i++){ const t=i/8; add('pcv',2,.03+t*.92,.104-.022*t,.030,lerp(-82,-20,t),-87,.004,.0050-.0008*i); }
    for(let i=0;i<10;i++) add('gre',1,1-i/9.5,.098,.041,lerp(-84,-93,i/9),lerp(-87,-92,i/9),.004,.0100+.0008*i);
    for(let i=0;i<4;i++) add('gre',0,.9-i*.27,.092,.046,-97,-95,.003,.0175+.0008*i);
    for(let i=0;i<11;i++) add('med',1,1.04-i/10,.060,.034,lerp(-80,-94,i/10),lerp(-85,-93,i/10),.010,.0150+.0006*i);
    for(let i=0;i<5;i++) add('med',0,.95-i*.22,.060,.038,-96,-95,.010,.0210+.0006*i);
    for(let i=0;i<4;i++) add('les',2,.05+i*.2,.044,.026,-74+i*8,-84,.011,.0085);
    for(let r=0;r<3;r++) for(let i=0;i<13;i++) add('les',i<9?1:0,i<9?1.05-(i+r*.5)/8.6:1-(i-9+r*.5)*.25,.040-.004*r,.028,lerp(-76,-95,i/12),lerp(-82,-94,i/12),.014+.008*r,.0185+.0022*r-.004*Math.max(0,r-1));
    for(let i=0;i<4;i++) add('alu',2,.02+i*.05,.078-.010*i,.022,-40-i*12,-86,.012,.0110+.0012*i);
    // 翅膀底下的覆羽
    for(let i=0;i<9;i++) add('ucv',1,1-i/8,.092,.042,lerp(-84,-93,i/8),-90,.004,-.0060-.0006*i,1); for(let i=0;i<7;i++) add('ucv',2,.05+i*.14,.085,.032,lerp(-78,-26,i/6),-88,-.004,-.0190,1); for(let i=0;i<4;i++) add('ucv',0,.9-i*.27,.082,.046,-97,-94,.004,-.0075,1);
    for(let i=0;i<9;i++) add('ucv',1,1.02-i/8,.050,.036,-88,-90,.013,-.0110,1);
    return L; })();
  const BONE=[.100,.125,.090], OPEN=[-18*D,24*D,-10*D], SHUT=[-80*D,74*D,-86*D], SH=V(.043,.040,.066);

  function make(kind,seed){ const K=KIND[kind], r=rng(seed*7919+13), root=new THREE.Group(), body=new THREE.Group(), head=new THREE.Group(), jaw=new THREE.Group(), t={type:'macaw'}; root.add(body); body.add(head); root.rotation.order=body.rotation.order='YXZ'; head.rotation.order='YXZ';
    const M4=new THREE.Matrix4(), lay=(L,spec)=>{ const out=[]; for(const [t0,a0,len,w,lift,top] of spec){ const q=L.at(t0,a0,.0006), back=q.t.clone().multiplyScalar(-1).addScaledVector(q.n,lift).normalize(), n=q.n.clone().addScaledVector(back,-q.n.dot(back)).normalize(), x=back.clone().cross(n); out.push({m:new THREE.Matrix4().makeBasis(x.multiplyScalar(w),back.clone().multiplyScalar(len),n.multiplyScalar(len)).setPosition(q.p),top,und:top,sh:.95+r()*.09}); } return out; };
    // 身體：底色一層，上面鋪細羽
    const canvasOf=(f,tt)=>ctex(64,64,g=>{ for(let y=0;y<32;y++) for(let x=0;x<32;x++){ g.fillStyle=f(Math.abs(((x+.5)/32*2+1)%2-1)<=1?1-Math.abs((x+.5)/16-1):0,(y+.5)/32); g.fillRect(x*2,62-y*2,2,2); } });
    const bm=new THREE.Mesh(BODY.g,mat(0xffffff,.7,{map:canvasOf(K.b)})), sm=new THREE.Mesh(SKULL.g,mat(0xffffff,.7,{map:canvasOf(K.h)})); bm.userData=sm.userData=t; body.add(bm); head.add(sm); pickables.push(bm,sm); const hitB=new THREE.Mesh(new THREE.SphereGeometry(.17,8,6),new THREE.MeshBasicMaterial({visible:false})); hitB.position.set(0,.02,.02); hitB.userData=bm.userData; body.add(hitB); pickables.push(hitB);
    { const S=[]; for(let j=0;j<19;j++){ const v=.985-j*.049, n=v>.86||v<.16?11:16; for(let i=0;i<n;i++){ const a=(i+(j%2)*.5+(r()-.5)*.16)/n*Math.PI*2, k=1-Math.abs(a/Math.PI-1); S.push([clamp(v+(r()-.5)*.028,.02,.99),a,.054-.012*Math.abs(v-.4),.032,.07+r()*.03,K.b(k,v+(r()-.5)*.03)]); } } body.add(flock(DOWN,lay(BODY,S))); }
    const face=(vt,k)=>vt>.50&&vt<.95&&k>.24+.10*ss(.55,.8,vt)&&k<.70;     // 臉頰裸皮的範圍不長羽毛
    { const S=[]; for(let j=0;j<21;j++){ const v=.965-j*.046, n=v>.85?10:15; for(let i=0;i<n;i++){ const a=(i+(j%2)*.5+(r()-.5)*.16)/n*Math.PI*2, k=1-Math.abs(a/Math.PI-1); if(face(v,k)) continue; if(v>.9&&k>.4) continue; S.push([v+(r()-.5)*.018,a,lerp(.034,.013,ss(.3,.95,v)),lerp(.025,.0125,ss(.3,.95,v)),.075+r()*.03,K.h(k,v+(r()-.5)*.03)]); } } head.add(flock(DOWN,lay(SKULL,S))); }
    // 臉：白色裸皮，上面一行行細羽
    { const tx=ctex(256,256,(g,w,h)=>{ g.fillStyle='#ece7dd'; g.fillRect(0,0,w,h); const q=rng(seed+5); for(let i=0;i<900;i++){ g.fillStyle=`rgba(${190+q()*40|0},${165+q()*40|0},${150+q()*40|0},.18)`; g.fillRect(q()*w,q()*h,2+q()*3,2+q()*3); }
        for(let l=0;l<6;l++){ for(let i=0;i<13;i++){ const f=i/12, x=w*(.16+.68*f), y=h*(.40+l*.085+.10*Math.sin(f*2.6)-.02*l*f); if((x/w-.5)**2+(y/h-.5)**2>.2) continue; if(l<1&&f>.3&&f<.7) continue; g.save(); g.translate(x,y); g.rotate(1.2-f*.8); g.fillStyle=K.lines; g.globalAlpha=.85; g.beginPath(); g.ellipse(0,0,6.5,1.9,0,0,7); g.fill(); g.restore(); } } }), fm=mat(0xffffff,.62,{map:tx});
      for(const s of [-1,1]){ const P=[], N=[], U=[], I=[], nr=7, na=26; const put=(q,th)=>{ const c=Math.cos(th), d=Math.sin(th), vt=.735+.215*q*c, a=(.515+.22*q*d*(1-.18*c))*Math.PI*s, m=SKULL.at(vt,a,.0021*(1-Math.pow(q,6))); P.push(m.p.x,m.p.y,m.p.z); N.push(m.n.x,m.n.y,m.n.z); U.push(.5+.5*q*c,.5-.5*q*d); };
        for(let j=0;j<=nr;j++) for(let i=0;i<=na;i++) put(j/nr,i/na*Math.PI*2); for(let j=0;j<nr;j++) for(let i=0;i<na;i++){ const k=j*(na+1)+i, o=[k,k+na+1,k+1,k+1,k+na+1,k+na+2]; if(s>0) o.reverse(); I.push(...o); }
        const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); head.add(new THREE.Mesh(g,Object.assign(fm,{side:THREE.DoubleSide}))); } }
    // 眼睛：淡黃的虹膜、黑瞳孔、一圈眼瞼；眨眼時 lid 蓋下來
    const lids=[], tiny=[]; const irisM=mat(K.iris,.12); for(const s of [-1,1]){ const e=SKULL.at(.725,.415*Math.PI*s,.0008), q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),e.n), G=new THREE.Group(); G.position.copy(e.p); G.quaternion.copy(q); head.add(G); tiny.push(G);
      const b=new THREE.Mesh(new THREE.SphereGeometry(.0062,16,12),irisM); b.position.z=-.0016; const c=new THREE.Mesh(new THREE.SphereGeometry(.0036,14,10),pupil); c.position.z=.0018; const rm=new THREE.Mesh(new THREE.TorusGeometry(.0063,.0011,8,22),rimM); rm.position.z=.0004; const li=new THREE.Mesh(new THREE.SphereGeometry(.0068,14,10),lidM); li.position.z=-.0014; li.visible=false; lids.push(li); G.add(b,c,rm,li); }
    // 喙：上喙大而鉤，下喙短，會張合
    { const tx=ctex(64,256,(g,w,h)=>{ const q=g.createLinearGradient(0,h,0,0); q.addColorStop(0,K.upper[0]); q.addColorStop(.35,K.upper[1]); q.addColorStop(.86,K.upper[1]); q.addColorStop(1,kind?'#3a342c':'#050506'); g.fillStyle=q; g.fillRect(0,0,w,h); const s=rng(3); for(let i=0;i<60;i++){ g.strokeStyle=`rgba(${kind?90:70},${kind?76:70},${kind?56:74},${.05+s()*.12})`; g.lineWidth=1+s()*2; const y=s()*h; g.beginPath(); g.moveTo(0,y); g.quadraticCurveTo(w/2,y-6,w,y+3); g.stroke(); } if(kind){ g.fillStyle='rgba(24,22,22,.9)'; g.fillRect(w*.40,h*.35,w*.2,h*.65); } });
      const u=new THREE.Mesh(UPPER.g,mat(0xffffff,.28,{map:tx})); head.add(u); jaw.position.set(0,.036,.066); const l=new THREE.Mesh(LOWER.g,mat(K.lower,.32)); l.position.set(0,-.036,-.066); const tg=new THREE.Mesh(new THREE.SphereGeometry(.008,10,8),tongueM); tg.scale.set(.8,.5,1.6); tg.position.set(0,.000,.010); jaw.add(l,tg); head.add(jaw); tiny.push(tg); }
    head.position.copy(NECK);
    // 腳與腿羽
    const legs=[-1,1].map(s=>{ const g=new THREE.Group(); const f=new THREE.Mesh(FOOT.toes,grey), c=new THREE.Mesh(FOOT.claws,claw); g.add(f,c); tiny.push(c); g.position.set(s*.030,0,0); root.add(g); const th=new THREE.Mesh(loft([[0,.052,0,.024,.026],[0,.022,.004,.021,.022],[0,-.010,.004,.013,.013],[0,-.026,.002,.008,.008]],8,12).g,mat(kind?0xc4201a:0xe09a14,.75)); body.add(th); th.position.set(s*.030,-.052,-.030); return {g,th,s}; });
    // 尾羽：中間兩枚最長、在最上面
    const tail=[]; for(let i=0;i<12;i++){ const s=i%2?1:-1, k=Math.floor(i/2), q=k/5; tail.push({s,k,q,l:.455-.255*Math.pow(q,.8),w:.036-.004*q,top:K.tail,und:K.tailU,tip:K.tailT,tipK:.85,sh:1-.03*k}); } for(let i=0;i<6;i++) tail.push({s:i%2?1:-1,k:Math.floor(i/2),q:Math.floor(i/2)/3,l:.12,w:.038,up:1,top:K.b(0,.12),und:K.tailU,sh:.95+r()*.1}); for(let i=0;i<6;i++) tail.push({s:i%2?1:-1,k:Math.floor(i/2),q:Math.floor(i/2)/3,l:.13,w:.038,up:-1,top:K.b(1,.12),und:K.b(1,.12),sh:.95});
    const tm=flock(FLIGHT,tail); body.add(tm);
    // 翅膀：兩隻一起放在一個 InstancedMesh
    const COL={pri:()=>({top:K.pri,und:K.und,tip:K.priT,tipK:.8}),sec:()=>({top:K.sec,und:K.und,tip:K.pri,tipK:.45}),pcv:()=>({top:K.sec,und:K.undC}),alu:()=>({top:K.sec,und:K.undC}),gre:()=>({top:K.gre,und:K.undC,tip:K.greT,tipK:K.greT?.8:0}),med:()=>({top:K.med,und:K.undC,tip:K.medT,tipK:K.medT?.5:0}),les:()=>({top:K.les,und:K.undC}),ucv:()=>({top:K.undC,und:K.undC})};
    const feathers=[]; for(const s of [-1,1]) for(const f of WING) feathers.push({s,f,...COL[f.k](),sh:.90+r()*.18}); const wm=flock(FLIGHT,feathers); wm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); tm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); body.add(wm);
    // 前臂的肉，讓翼前緣有厚度
    const armM=mat(new THREE.Color(K.les).multiplyScalar(.6),.8); const arms=[-1,1].map(s=>[0,1,2].map(b=>{ const m=new THREE.Mesh(new THREE.SphereGeometry(1,12,8),armM); m.matrixAutoUpdate=false; body.add(m); tiny.push(m); return m; }));

    const P=[V(0,0,0),V(0,0,0),V(0,0,0),V(0,0,0)], Xx=V(0,0,0), Yy=V(0,0,0), Zz=V(0,0,0), Q=V(0,0,0), A3=[0,0,0]; const last=[{},{}], lastT={}; let idle=false;
    /* 一隻翅膀的姿勢：s 左右、e 張開的程度 0–1、f 抬高的角度、h 手腕以外再彎的角度、w 前緣往下轉的角度 */
    function wing(s,e,f,h,w){ if(idle) return; const L=last[s>0?1:0]; if(Math.abs(L.e-e)+Math.abs(L.f-f)+Math.abs(L.h-h)+Math.abs(L.w-w)<.0015) return; Object.assign(L,{e,f,h,w});
      const es=ss(0,1,e), fold=1-es, F=lerp(-1.22,f,ss(0,.55,e)), tw=lerp(.10,w,es), cf=Math.cos(F), sf=Math.sin(F), ct=Math.cos(tw), st=Math.sin(tw), ch=Math.cos(h*es), sh=Math.sin(h*es), hug=.17*fold, cg=Math.cos(hug), sg=Math.sin(hug);
      let a=0, b=0; P[0].set(0,0,0); for(let i=0;i<3;i++){ A3[i]=lerp(SHUT[i],OPEN[i],es); a+=Math.cos(A3[i])*BONE[i]; b+=Math.sin(A3[i])*BONE[i]; P[i+1].set(a,0,b); }
      const wx=P[2].x;
      // 翅面座標（向外、離面、向前）→ 身體座標
      const to=(v,hand,dir)=>{ let x=v.x, y=v.y, z=v.z; if(hand){ const dx=dir?x:x-wx; const nx=dx*ch-y*sh, ny=dx*sh+y*ch; x=dir?nx:nx+wx; y=ny; }
        const y1=y*ct-z*st, z1=y*st+z*ct; let X=x*cf-y1*sf, Y=x*sf+y1*cf, Z=z1; const X2=dir?X*cg+Z*sg:X*cg+(Z<0?Z*sg:-Z*fold*.72), Z2=-X*sg+Z*cg; v.set(s*(X2+(dir?0:SH.x+.013*fold)),Y+(dir?0:SH.y+.004*fold),Z2+(dir?0:SH.z)); return v; };
      const base=s>0?WING.length:0; for(let i=0;i<WING.length;i++){ const q=WING[i], bn=q.b, p0=P[bn], hand=bn===2, an=lerp(q.c,q.o,es), ca=Math.cos(an), sa=Math.sin(an), sh2=1-.10*fold*(hand&&q.k==='pri'?0:1);
        Q.set(p0.x+Math.cos(A3[bn])*BONE[bn]*q.f,q.n*(1-.25*fold),p0.z+Math.sin(A3[bn])*BONE[bn]*q.f+q.fw); to(Q,hand);
        Yy.set(ca,(q.fl?.035:-.030)*(q.k==='les'||q.k==='med'?2:1)+(q.k==='pri'?-.05*es:0),sa).normalize(); to(Yy,hand,true);
        Zz.set(q.k==='pri'?.10*es:.04,q.fl?-1:1,q.k==='pri'?.14*es:.05); to(Zz,hand,true); Xx.crossVectors(Yy,Zz).normalize(); Zz.crossVectors(Xx,Yy).normalize();
        const l=q.l*sh2*(q.fl?lerp(.3,1,es):1); M4.makeBasis(Xx.multiplyScalar(q.w*(q.fl?lerp(.3,1,es):1)),Yy.multiplyScalar(l),Zz.multiplyScalar(l*.8)).setPosition(Q); wm.setMatrixAt(base+i,M4); }
      wm.instanceMatrix.needsUpdate=true;
      const th=[.017,.0125,.009]; for(let i=0;i<3;i++){ const hand=i===2, m=arms[s>0?1:0][i]; const c=P[i].clone().add(P[i+1]).multiplyScalar(.5); c.y=.004; c.z+=.002; to(c,hand); Yy.set(Math.cos(A3[i]),0,Math.sin(A3[i])); to(Yy,hand,true); Zz.set(0,1,0); to(Zz,hand,true); Xx.crossVectors(Yy,Zz).normalize(); Zz.crossVectors(Xx,Yy); m.matrix.makeBasis(Xx.clone().multiplyScalar(th[i]*lerp(.7,1.25,es)),Yy.clone().multiplyScalar(BONE[i]*.62),Zz.clone().multiplyScalar(th[i]*lerp(.45,.75,es))).setPosition(c); m.matrixWorldNeedsUpdate=true; } }
    /* 尾：k 展開的程度、p 上下、y 左右 */
    function fan(k,p,y){ if(idle) return; if(Math.abs(lastT.k-k)+Math.abs(lastT.p-p)+Math.abs(lastT.y-y)<.001) return; Object.assign(lastT,{k,p,y});
      tail.forEach((q,i)=>{ const o=q.s*(q.k+.5), side=o*(q.up?.115:lerp(.022,.118,k)), pit=p+(q.up?q.up*.07-.02:0)-Math.abs(o)*.006; Yy.set(Math.sin(side+y),Math.sin(pit),-Math.cos(side+y)).normalize(); Zz.set(-q.s*.10*q.k*.4,q.up===-1?-1:1,0); Xx.crossVectors(Yy,Zz).normalize(); Zz.crossVectors(Xx,Yy);
        Q.set(o*lerp(.0035,.0048,k),.012+(q.up?q.up*.012:-.0016*q.k),-.128+(q.up?.028:0)); M4.makeBasis(Xx.multiplyScalar(q.w*(q.fl?lerp(.3,1,es):1)),Yy.multiplyScalar(q.l),Zz.multiplyScalar(q.l*.35)).setPosition(Q); tm.setMatrixAt(i,M4); }); tm.instanceMatrix.needsUpdate=true; }
    /* 整體：pitch 身體抬起的角度、perch 1 停 0 飛 */
    function stance(pitch,perch,slope=0){ body.rotation.x=-pitch; const hip=lerp(0,.104,perch); body.position.set(0,hip,lerp(0,.012,perch)); for(const L of legs){ L.g.visible=perch>.02; L.g.rotation.set(0,0,slope); L.g.position.set(L.s*.030,L.s*.030*Math.tan(slope),0); L.g.scale.setScalar(Math.max(.01,ss(0,.4,perch)));
        // 腿羽從身體接到腳踝
        const p=V(L.s*.030,-.040,-.026); L.th.position.copy(p); L.th.rotation.x=pitch*perch-1.35*(1-perch); L.th.scale.setScalar(lerp(.8,1,perch)); } }
    // 轉頭：在水平的世界裡轉，身體後仰多少都不影響
    const qa=new THREE.Quaternion(), ea=new THREE.Euler(0,0,0,'YXZ'), ax=V(1,0,0); const turn=(yaw,nod,tilt)=>{ head.quaternion.setFromAxisAngle(ax,-body.rotation.x*.92-.10).multiply(qa.setFromEuler(ea.set(-nod,yaw,tilt))); };
    const blink=v=>{ for(const l of lids) l.visible=v; };
    // 離多遠用多細的羽毛；看不到時翅膀和尾巴先不算，看得到的那一格再補上
    const coats=[]; body.traverse(o=>{ if(o.userData.lod) coats.push(o); }); let lod=0, bare=false;
    const detail=d=>{ const l=d>(lod?6.5:7.5)?1:0, b=d>(bare?11:12.5); if(l!==lod){ lod=l; for(const m of coats) m.geometry=m.userData.lod[l]; } if(b!==bare){ bare=b; for(const o of tiny) o.visible=!b; } };
    const unseen=v=>{ idle=v; }, hid=()=>!!wm.__occ?.skip;
    wing(-1,0,0,0,0); wing(1,0,0,0,0); fan(0,0,0); stance(.9,1);
    return {K,ud:t,root,body,head,jaw,wing,fan,stance,turn,blink,detail,unseen,hid}; }
  return {make,KIND}; })();

/* ---------- 牠們的一天 ---------- */
(function(){
  const G=window.__GARDEN; if(!G||!G.LIMBS) return; const V=(x,y,z)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ss=(a,b,v)=>{ const t=clamp((v-a)/(b-a),0,1); return t*t*(3-2*t); }, R=Math.random;
  const C=V(19.55,0,9.8);
  for(const [key,title,body] of [['vgmacaw1','藍黃金剛鸚鵡','背上是藍的，胸腹金黃，臉上一塊白皮膚有幾行黑色細羽。常常兩隻一起飛。'],['vgmacaw2','緋紅金剛鸚鵡','一身紅，翅膀中間一道黃，飛羽是深藍色。天黑以後就停在枝上睡。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
  // 停的地方：從院子各處都看得到、不在葉子裡、也不在觀音正上方的枝段（PICK 是逐段量過挑出來的）；樹改了會自動找最近的枝，差太遠就不用那一處
  const PICK=[[22.23,3.59,7.24],[18.45,2.82,8.41],[22.17,3.43,8.12],[18.45,3.22,7.42],[20.57,3.75,8.25],[18.22,2.42,7.97],[21.17,3.53,8.11],[17.60,3.09,7.71],[21.96,3.01,7.85]];
  const SPOT=[]; { const cand=[]; for(const [a,b,c,r] of G.LIMBS) for(const f of [.3,.42,.54,.66,.8]){ const q=new THREE.QuadraticBezierCurve3(a,b.clone().multiplyScalar(2).sub(a.clone().add(c).multiplyScalar(.5)),c), p=q.getPoint(f), t=q.getTangent(f), slope=Math.atan2(t.y,Math.hypot(t.x,t.z)), rad=r*(1-.32*f); if(p.y>2.2&&p.y<5.4&&Math.abs(slope)<1&&rad>.016) cand.push({p,t,slope,rad}); }
    for(const [x,y,z] of PICK){ const q=V(x,y,z); let best=null, bd=.45; for(const c of cand){ const d=c.p.distanceTo(q); if(d<bd&&!SPOT.includes(c)){ bd=d; best=c; } } if(best) SPOT.push(best); }
    for(const c of SPOT){ // 樹枝轉成鳥的 x 軸，臉朝院子中間
      let yaw=Math.atan2(-c.t.z,c.t.x), fx=Math.sin(yaw), fz=Math.cos(yaw), sl=c.slope; if(fx*(C.x-c.p.x)+fz*(C.z-c.p.z)<0){ yaw+=Math.PI; sl=-sl; } c.yaw=yaw; c.sl=sl; c.top=c.p.clone(); c.top.y+=c.rad/Math.max(.5,Math.cos(c.slope)); c.by=null; } }
  if(SPOT.length<5) return;
  const birds=[0,0,1,1].map((k,i)=>{ const B=MACAW.make(k,i+1); scene.add(B.root); ZL_DYN.push(B.root); const at=SPOT[i]; at.by=B;
    return Object.assign(B,{i,mate:i^1,at,st:'perch',t:0,go:14+R()*30+(i>1?40:0),fl:R()*6,pos:at.top.clone(),yaw:at.yaw,roll:0,pitch:.95,perch:1,e:0,f:0,h:0,w:0,tp:0,hy:0,hp:0,hr:0,ty:0,tpn:0,tr:0,look:0,act:null,at0:0,blk:2,eL:0,eR:0,jw:0,scale:1}); });
  // 食架：18q-chores.js 立好後把兩個站的位置交過來（stand，cup 是食碗在哪一邊）；有人在餵的時候（feed）會更快飛過來
  let feeding=false, first=true, added=0; const FOOD=[]; window.__MACAWS={birds,SPOT,FOOD,stand:L=>{ for(const p of L){ const q={p:V(p.x,p.y,p.z),top:V(p.x,p.y,p.z),yaw:0,sl:0,food:true,cup:p.cup||1,by:null}; SPOT.push(q); FOOD.push(q); } },
    feed:on=>{ on=on||performance.now()<added; if(on===feeding) return; feeding=on; if(on) birds.filter(B=>!B.at?.food&&!B.at?.arm).slice(0,2).forEach((B,i)=>{ B.go=Math.min(B.go,1.5+i*1.6); }); }};
  const stay=B=>B.at.arm?80+R()*50:B.at.food?26+R()*34:10+R()*20;   // 停多久才換地方
  const ARM={arm:true,p:V(0,0,0),top:V(0,0,0),hand:V(0,0,0),yaw:0,sl:0,by:null,k:0,t:0};   // 你伸出來的左手臂，也是一個停的地方（見檔尾）

  // 樹枝上的點，短程的路線用來避開枝幹
  const WOOD=[]; for(const [a,b,c,r] of G.LIMBS){ const q=new THREE.QuadraticBezierCurve3(a,b.clone().multiplyScalar(2).sub(a.clone().add(c).multiplyScalar(.5)),c), n=Math.max(3,Math.ceil(a.distanceTo(c)/.25)); for(let i=0;i<=n;i++){ const p=q.getPoint(i/n); WOOD.push(p.x,p.y,p.z,r*(1-.32*i/n)); } }
  const curve=pts=>{ const c=new THREE.CatmullRomCurve3(pts,false,'centripetal'); c.arcLengthDivisions=Math.min(400,pts.length*24); return {c,L:c.getLength()}; };
  // 落下前的幾點：枝上從前面平飛進來，食架從斜上方下來，才不會擦過架前的人
  function landing(to,k=1){ const f=to.arm?V(-Math.sin(ME.yaw),0,-Math.cos(ME.yaw)):V(Math.sin(to.yaw),0,Math.cos(to.yaw)), at=(d,y)=>to.top.clone().addScaledVector(f,d).add(V(0,y,0)); return to.food||to.arm?[at(1.35*k,1.25*k),at(.5,.42),at(0,.02)]:[at(2*k,.75*k),at(.75,-.02),at(0,.02)]; }
  // 短程：食架和樹之間一道弧線，試幾種彎法，挑離枝幹最遠的
  function hop(B,to){ const a=B.pos.clone(), out=V(Math.sin(B.yaw),0,Math.cos(B.yaw)), up=to.top.y>a.y+.4, end=landing(to,.7), from=[a,a.clone().addScaledVector(out,.6).add(V(0,up?.12:-.04,0))]; let best=null, top=-1e9;
    for(let t=0;t<7;t++){ const m=from[1].clone().lerp(end[0],.35+R()*.3), an=R()*Math.PI*2, w=.3+R()*1.5; m.x=clamp(m.x+Math.cos(an)*w,C.x-4,C.x+4); m.z=clamp(m.z+Math.abs(Math.sin(an))*w,C.z-3.6,C.z+3.6); m.y=Math.max(2.1,m.y+.1+R()*.7);
      const P=curve([...from,m,...end]); let near=1; for(let i=1;i<26;i++){ const s=i/26*P.L; if(s<.5||P.L-s<.5) continue; P.c.getPointAt(i/26,P0); for(let j=0;j<WOOD.length;j+=4){ const d=Math.hypot(P0.x-WOOD[j],P0.y-WOOD[j+1],P0.z-WOOD[j+2])-WOOD[j+3]; if(d<near) near=d; } }
      const v=Math.min(near,.6)*4-P.L*.12; if(v>top){ top=v; best=P; } }
    return best; }
  // 長程：離枝、爬升、在院子上空繞、從院子中間進來落下
  function route(B,to,wide){ const a=B.pos.clone(), pts=[a], ang=p=>Math.atan2(p.z-C.z,p.x-C.x), out=V(Math.sin(B.yaw),0,Math.cos(B.yaw)); pts.push(a.clone().addScaledVector(out,.7).add(V(0,-.06,0)),a.clone().addScaledVector(out,1.9).add(V(0,.75,0)));
    const s=B.dir||(B.dir=R()<.5?1:-1), A0=ang(pts[2]), A1=ang(to.top), turns=Math.PI*2; let span=(A1-A0)*s; span=((span%(Math.PI*2))+Math.PI*2)%(Math.PI*2)+turns; const n=Math.max(5,Math.round(span/.7)), rx=wide?11+R()*4:3.6+R()*.9, rz=wide?9+R()*3:3.4+R()*.8, y0=wide?8.4:6.3+R()*.7;
    for(let i=1;i<n;i++){ const f=i/n, th=A0+s*span*f, k=Math.min(1,Math.min(f,1-f)*(wide?4:5)); pts.push(V(C.x+Math.cos(th)*rx*lerp(.45,1,k),lerp(4.9,y0+.5*Math.sin(th*1.7+B.i),k),C.z+Math.sin(th)*rz*lerp(.45,1,k))); }
    pts.push(...landing(to)); return curve(pts); }
  /* 換地方。how：hop 直接飛過去、loop 繞院子、wide 繞到屋頂外 */
  function takeOff(B,how,day,call){ if(call){ call.by=B; if(B.at.by===B) B.at.by=null; B.dest=call; B.how='hop'; B.st='crouch'; B.t=0; B.act=null; return true; }
    const seat=FOOD.filter(s=>!s.by), eat=day&&!B.at.food&&seat.length>0&&(feeding||R()<.85), free=eat?seat:SPOT.filter(s=>!s.by&&!s.food); if(!free.length) return false;
    const M=birds[B.mate], near=M.dest||M.at; free.sort((a,b)=>a.top.distanceTo(near.top)-b.top.distanceTo(near.top)); const to=free[Math.floor(R()*Math.min(4,free.length))]; to.by=B; B.at.by=null; B.dest=to; B.how=how; B.st='crouch'; B.t=0; B.act=null; return true; }

  const E0=V(0,0,0), E1=V(0,0,0), T0=V(0,0,0), P0=V(0,0,0), P1=V(0,0,0); let far=false;
  ZL_ANIM.push(dt=>{ dt=Math.min(dt,.06); const dist=Math.hypot(ME.x-C.x,ME.z-C.z); if(dist>58){ if(!far){ far=true; for(const B of birds) B.root.visible=false; } return; } if(far){ far=false; for(const B of birds) B.root.visible=true; }
    const day=SKY_DAY>.45, k=performance.now()/1000, run=Math.hypot(ME.vx||0,ME.vz||0);
    if(first){ first=false; if(day) FOOD.slice(0,1).forEach((s,i)=>{ const B=birds[i]; B.at.by=null; s.by=B; B.at=s; B.yaw=s.yaw; B.go=stay(B); }); }
    if(day&&FOOD.length&&!FOOD.some(s=>s.by)){ const B=birds.filter(b=>b.st==='perch'&&!b.at.arm).sort((a,b)=>a.go-b.go)[0]; if(B&&B.go>4) B.go=1+R()*3; }   // 架上空了，過一會就有一隻去
    camera.getWorldPosition(E0); camera.getWorldDirection(E1);
    if(ARM.by) armAt();
    for(const B of birds){ B.t+=dt; B.fl+=dt; let te=0, tf=0, th=0, tw=0, tfan=0, ttp=0, bend=0;
      { P1.copy(B.pos).sub(E0); const d=P1.length(); B.detail(d); B.unseen(d>2.5&&(P1.dot(E1)<d*.3||B.hid())); }
      if(B.st==='perch'){ B.pos.copy(B.at.top); B.perch=1; const sleep=!day;
        // 什麼時候飛：時間到、有人在底下跑、伴飛走了
        if(B.at.arm&&(!day||armOff())) takeOff(B,'hop',false);
        else if(!day&&B.at.food&&B.t>1+B.i) takeOff(B,'hop',day);
        else if(day&&(B.go-=dt)<=0){ B.go=12+R()*16; const M=birds[B.mate], onRack=B.at.food;
          if(onRack||FOOD.some(s=>!s.by)||R()<.5){ const q=R(), how=B.next||(q<.68?'hop':q<.88?'loop':'wide'); B.next=null; if(takeOff(B,how,day)&&!M.next&&M.st==='perch'&&!M.at.arm&&R()<(onRack||M.at.food?.2:.6)){ M.go=Math.min(M.go,.5+R()*.8); M.dir=B.dir; M.next=how; } } }
        else if(day&&!B.at.arm&&run>3.4&&Math.hypot(ME.x-B.pos.x,ME.z-B.pos.z)<1.6&&B.t>4) takeOff(B,'loop',false);
        if(B.st==='perch'&&B.at.food&&day&&!B.act&&B.t>.6&&B.look<.1&&R()<.7){ B.act='eat'; B.at0=0; B.side=B.at.cup; B.len=2.4+R()*2.4; }
        // 停著做什麼：張望、理毛、伸翅膀、抖一抖
        if(B.at.arm&&!B.act&&B.look<.1&&R()<.4){ const a=ME.yaw-B.yaw; B.look=1.5+R()*2; B.ty=Math.atan2(Math.sin(a),Math.cos(a)); B.tpn=.05; B.tr=(R()-.5)*.8; }   // 停在手臂上，常常歪頭看你
        if((B.look-=dt)<=0&&!sleep){ B.look=.7+R()*2.6; B.ty=(R()-.5)*2.3; B.tpn=(R()-.45)*.55; B.tr=R()<.22?(R()-.5)*1.1:0; const md=Math.hypot(ME.x-B.pos.x,ME.z-B.pos.z); if(md<4&&R()<.55){ const a=Math.atan2(ME.x-B.pos.x,ME.z-B.pos.z)-B.yaw; B.ty=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.5,1.5); B.tpn=-.5; B.tr=(R()-.5)*.7; } }
        if(!B.act&&!sleep&&B.t>3&&R()<dt/7){ const q=R(); B.act=q<.5?'preen':q<.72?'stretch':q<.9?'shake':'call'; B.at0=0; B.side=R()<.5?-1:1; B.len=B.act==='preen'?4+R()*5:B.act==='stretch'?3.2:B.act==='shake'?.9:1.1; }
        let eL=0, eR=0, jw=0, shake=0, dip=0; ttp=-.04; if(B.act){ const u=(B.at0+=dt)/B.len, w=ss(0,.18,u)*(1-ss(.84,1,u)); if(B.act==='preen'){ B.ty=B.side*lerp(1.5,2.05,w); B.tpn=-.75*w+.12*Math.sin(k*9)*w; B.tr=-B.side*.5*w; B.look=.5; if(B.side>0) eR=.10*w; else eL=.10*w; jw=.12*Math.max(0,Math.sin(k*13))*w; }
          else if(B.act==='eat'){ bend=B.side*.75*w; dip=w; B.ty=B.side*.45*w; B.tpn=-1.15*w+.10*Math.sin(k*7)*w; B.tr=0; B.look=.1+R()*.6; jw=.35*Math.max(0,Math.sin(k*9))*w; }
          else if(B.act==='seed'){ B.ty=-.35*w; B.tpn=lerp(-.55,.05,ss(.25,.4,u))*w; B.tr=.15*Math.sin(k*3)*w; B.look=.4; jw=(u<.3?.55*w:.30*Math.max(0,Math.sin(k*11))*w); }
          else if(B.act==='scratch'){ dip=.25*w; B.ty=-.45*w; B.tpn=-.8*w+.05*Math.sin(k*4)*w; B.tr=(.55+.12*Math.sin(k*2.3))*w; B.look=.4; tfan=.25*w; B.shut=w>.5; }
          else if(B.act==='stretch'){ if(B.side>0) eR=.80*w; else eL=.80*w; tfan=.55*w; tf=-.55; tw=.1; } else if(B.act==='shake'){ shake=Math.sin(k*46)*.10*w; eL=eR=.09*w; tfan=.4*w; } else { B.tpn=.25*w; jw=.42*Math.max(0,Math.sin(u*Math.PI*3))*w; } if(u>=1) B.act=null; }
        if(sleep){ B.act=null; B.ty=2.35*(B.i%2?1:-1); B.tpn=-.35; B.tr=0; }
        B.eL+=(eL-B.eL)*Math.min(1,dt*7); B.eR+=(eR-B.eR)*Math.min(1,dt*7); B.jw+=(jw-B.jw)*Math.min(1,dt*18); B.e=0; B.pitch+=(.95-.72*dip+.03*Math.sin(k*1.1+B.i)+(sleep?.1:0)-B.pitch)*Math.min(1,dt*5); B.roll+=(shake-B.roll)*Math.min(1,dt*30); { const a=B.at.yaw-B.yaw; B.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*6); }
        B.wing(-1,B.eL,tf,0,tw); B.wing(1,B.eR,tf,0,tw); }
      else if(B.st==='crouch'){ // 壓低、張翅、蹬出去
        const u=B.t/.42; B.pitch=lerp(.95,.42,ss(0,1,u)); B.e=ss(.25,1,u); B.wing(-1,B.e,.95*B.e,.1,0); B.wing(1,B.e,.95*B.e,.1,0); B.ty=0; B.tpn=.1; B.tr=0; if(B.at.arm){ B.pos.copy(ARM.top); const a=ME.yaw+Math.PI-B.yaw; B.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*9); } if(u>=1){ if(B.dest.arm) B.to0=ARM.top.clone(); B.path=B.how==='hop'?hop(B,B.dest):route(B,B.dest,B.how==='wide'); B.s=0; B.v=1.6; B.st='fly'; B.t=0; B.fl=Math.PI*.5; B.gl=0; B.py=B.yaw; } }
      else if(B.st==='fly'){ const L=B.path.L, rest=L-B.s; B.v+=(clamp(Math.min(B.how==='wide'?7.4:B.how==='hop'?4.4:5.6,1.7+B.s*1.7,.75+rest*1.35),.6,8)-B.v)*Math.min(1,dt*3.2); B.s=Math.min(L,B.s+B.v*dt); const u=B.s/L; B.path.c.getPointAt(u,P0); B.path.c.getTangentAt(u,T0);
        const land=1-ss(.25,1.7,rest), leave=1-ss(.2,1.6,B.s); B.perch=Math.max(1-ss(0,.22,rest),1-ss(0,.25,B.s));
        const hd=Math.atan2(T0.x,T0.z);
        let dy=hd-B.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); const tr=clamp(dy*6,-4,4); B.yaw+=tr*dt; const bank=clamp(-Math.atan(B.v*tr/9.8)*1.05,-.95,.95)*(1-land); B.roll+=(bank-B.roll)*Math.min(1,dt*5);
        const climb=Math.asin(clamp(T0.y,-1,1)); B.pitch+=(lerp(climb*.75+.06,1.02,land)+leave*.25-B.pitch)*Math.min(1,dt*6);
        // 拍幾下、滑一段；爬升、起飛、落枝都在拍
        if((B.gl-=dt)<-2.2-R()*2&&climb<.12&&!land&&!leave) B.gl=.8+R()*1.3; const glide=B.gl>0&&!land&&!leave&&climb<.15; B.gk=(B.gk||0)+((glide?1:0)-(B.gk||0))*Math.min(1,dt*5);
        const hz=lerp(3.7,5.2,Math.max(land,leave*.7)); B.ph=(B.ph||0)+dt*hz*Math.PI*2; const c=Math.sin(B.ph), up=Math.cos(B.ph), amp=lerp(.56,.86,Math.max(land,leave)), g=B.gk;
        const upK=ss(-.15,.75,up); tf=lerp(.13+c*amp,.15+.02*Math.sin(k*3),g); th=lerp(-.42*upK+.16*(1-upK),.10,g); B.e=lerp(1-.30*upK,.97,g); tw=lerp((1-upK)*.20-upK*.16,.02,g)-land*.45; tfan=Math.max(land,leave*.5,Math.abs(B.roll)*.55); ttp=lerp(-.03,-.42,land)+.035*c*(1-g);
        B.pos.copy(P0); if(B.dest.arm) B.pos.add(P1.subVectors(ARM.top,B.to0).multiplyScalar(ss(.2,1,u))); B.pos.y+=-.022*Math.sin(B.ph-.6)*(1-g)*(1-B.perch); B.wing(-1,B.e,tf,th,tw); B.wing(1,B.e,tf,th,tw); B.ty=clamp(tr*.16,-.5,.5); B.tpn=0; B.tr=0; B.look=0;
        if(rest<.012){ B.st='settle'; B.t=0; B.at=B.dest; B.dest=null; } }
      if(B.st==='settle'){ // 站穩，收翅，轉成平常的坐姿
        const u=B.t/.75; B.pos.copy(B.at.top); B.perch=1; B.e=1-ss(0,.85,u); { const a=B.at.yaw-B.yaw; B.yaw+=Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,dt*7); } B.pitch+=(.95-B.pitch)*Math.min(1,dt*6); B.roll*=1-Math.min(1,dt*8); tf=.7*B.e; B.wing(-1,B.e,tf,0,0); B.wing(1,B.e,tf,0,0); tfan=.6*(1-ss(0,.6,u)); if(u>=1){ B.st='perch'; B.t=0; B.go=stay(B); B.eL=B.eR=0; if(B.at.arm) toast(B.name()+'：'+VRT.vgmaccome.body,4500); } }
      B.fan0=(B.fan0||0)+(tfan-(B.fan0||0))*Math.min(1,dt*7); B.tp+=(ttp-B.tp)*Math.min(1,dt*9); B.fan(B.fan0,B.tp,0);
      B.stance(B.pitch,B.perch,B.at&&B.st!=='fly'?B.at.sl:0); B.root.position.copy(B.pos); B.root.rotation.set(0,B.yaw,0); B.body.rotation.z=B.roll; B.bd=(B.bd||0)+(bend-(B.bd||0))*Math.min(1,dt*6); B.body.rotation.y=B.bd;
      // 頭：身體怎麼仰，臉都保持水平；轉頭很快、停一下再轉
      const q=Math.min(1,dt*(B.act==='preen'?6:13)); B.hy+=(B.ty-B.hy)*q; B.hp+=(B.tpn-B.hp)*q; B.hr+=(B.tr-B.hr)*q; B.turn(B.hy,B.hp,B.hr-B.roll*.7*(1-B.perch)); B.jaw.rotation.x=B.jw*.9;
      if((B.blk-=dt)<0) B.blk=2+R()*5; B.blink(!day&&B.st==='perch'||B.blk<.11||B.act==='scratch'&&B.shut); if(!B.act) B.shut=false; } });

  /* ---------- 跟牠們玩 ----------
     對著鸚鵡按 E（或左鍵）：牠飛來停在你伸出的左手臂上；停好以後再按是餵一顆葵瓜子，接著按是搔頭。跑起來、走出院子、兩手都拿了東西或天黑，牠就飛回樹上；久了也會自己走。
     對著食架按 E：添葵瓜子，附近的鸚鵡飛來吃，手臂上那隻也過去。只在自己的畫面上，別人看不到你手臂上的鳥。文字是後台 texts 的 vgmac*。 */
  for(const [key,title,body] of [['vgmaccall','叫鸚鵡時的提示','叫{鸚鵡}過來'],['vgmacseed','餵鸚鵡時的提示','餵{鸚鵡}吃葵瓜子'],['vgmacpet','摸鸚鵡時的提示','摸摸{鸚鵡}'],['vgmacadd','對著食架時的提示','添葵瓜子'],['vgmacadded','添了葵瓜子','添了一把葵瓜子和核桃，鸚鵡會飛過來吃。'],['vgmaccome','鸚鵡停到手臂上','停在你的手臂上了。跑起來或走出院子，牠就飛回樹上。'],['vgmacate','鸚鵡吃葵瓜子','接過葵瓜子，用嘴把殼剝開。'],['vgmacpetted','摸鸚鵡','低下頭，瞇起眼睛讓你搔。'],['vgmacsleep','叫睡著的鸚鵡','睡著了，等天亮再叫牠。'],['vgmacfull','兩手都拿著東西時叫鸚鵡','兩手都拿著東西，牠沒有地方停。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
  const inYard=()=>Math.abs(ME.x-C.x)<5.6&&Math.abs(ME.z-C.z)<5.2, awake=()=>SKY_DAY>.45;
  const full=()=>{ const D=myDoing(); return D.want.length+(D.st.smoke?1:0)>1; };
  let chk=0, busyArm=false; function armOff(){ const n=performance.now(); if(n>chk){ chk=n+400; busyArm=full(); } return busyArm||!inYard()||ME.fly||VIEW.mode!=='walk'||Math.hypot(ME.vx||0,ME.vz||0)>3.4; }
  // 手臂在哪：身體左前方，跟著人走
  function armAt(){ const s=Math.sin(ME.yaw), c=Math.cos(ME.yaw), at=(o,r,f,y)=>o.set(ME.x+c*r-s*f,ME.eye+y,ME.z-s*r-c*f); at(ARM.hand,-.20,.44,-.36); at(ARM.top,-.20,.39,-.31); ARM.yaw=ME.yaw+.95; }
  const TOUCH={t:9,B:null,k:0}, h1=V(0,0,0), h2=V(0,0,0);
  window.__birdHand=(g,st)=>{ const B=ARM.by; ARM.k+=((B&&!(B.st==='crouch'&&B.dest===ARM)?1:0)-ARM.k)*.14; if(ARM.k>.02){ armAt(); g.updateWorldMatrix(true,false); st.perch={p:g.worldToLocal(h1.copy(ARM.hand)),k:ARM.k}; }
    const T=TOUCH, on=T.B&&T.B.at===ARM&&T.B.act&&T.t<(T.seed?1.1:3.4); T.k+=((on?1:0)-T.k)*.16; if(T.k<.02||!T.B||st.pet) return;
    T.B.head.getWorldPosition(h2); const s=Math.sin(ME.yaw), c=Math.cos(ME.yaw), q=T.seed?0:.012*Math.sin(T.t*8); h2.x+=c*(.085+q); h2.z-=s*(.085+q); h2.y+=T.seed?.02:.07; g.updateWorldMatrix(true,false); st.pet={p:g.worldToLocal(h2),k:T.k}; };
  const say=(B,k)=>String(VRT[k].body).replace('{鸚鵡}',B.name());
  for(const B of birds){ B.name=()=>VRT[B.K.key].title; const near=()=>inYard()&&!ME.fly&&Math.hypot(ME.x-B.pos.x,ME.z-B.pos.z)<9;
    B.ud.aim=()=>B.at===ARM?(B.st!=='perch'?B.name():say(B,B.fedAt>performance.now()-40000?'vgmacpet':'vgmacseed')):near()&&B.st==='perch'&&!ARM.by&&awake()?say(B,'vgmaccall'):B.name(); B.ud.B=B; }
  const rack=()=>Math.hypot(ME.x-FOOD[0]?.p.x,ME.z-FOOD[0]?.p.z)<2.4&&awake();
  window.__macawAim=()=>rack()?VRT.vgmacadd.body:'';
  ACTION_TYPES.add('macaw'); ACTION_TYPES.add('vgfeeder');
  window.__macawAct=u=>{ const info=k=>{ const T=VRT[k]; showText(T.title||'',vrParas(T.body)); window.__dThing?.(k); };
    if(u.type==='vgfeeder'){ if(!rack()){ info('vgfeeder'); return; } added=performance.now()+40000; myEmote=['give',Date.now()]; pushPresence(true); toast(VRT.vgmacadded.body,3500); const B=ARM.by; if(B&&B.st==='perch'&&FOOD.some(s=>!s.by)) takeOff(B,'hop',true,FOOD.find(s=>!s.by)); return; }
    const B=u.B; if(B.at===ARM){ if(B.st!=='perch'||B.act==='seed'||B.act==='scratch') return; const seed=!(B.fedAt>performance.now()-40000); if(seed) B.fedAt=performance.now(); B.act=seed?'seed':'scratch'; B.at0=0; B.len=seed?4.2:3.8; B.go=Math.max(B.go,45); Object.assign(TOUCH,{t:0,B,seed}); toast(B.name()+'：'+VRT[seed?'vgmacate':'vgmacpetted'].body,2600); return; }
    if(!inYard()||ME.fly||B.st!=='perch'||ARM.by||Math.hypot(ME.x-B.pos.x,ME.z-B.pos.z)>9){ info(B.K.key); return; }
    if(!awake()){ toast(B.name()+'：'+VRT.vgmacsleep.body,3000); return; } if(full()){ toast(VRT.vgmacfull.body,3000); return; }
    armAt(); takeOff(B,'hop',true,ARM); };
  window.__macawTap=()=>{ const h=pickAt(innerWidth/2,innerHeight/2), u=h&&h.object.userData; if(!u||u.type!=='macaw'||!(u.B.at===ARM||u.B.at.food&&h.distance<2.6)) return false; act(h); return true; };
  ZL_ANIM.push(dt=>{ TOUCH.t+=dt; });
})();
// {% endraw %}

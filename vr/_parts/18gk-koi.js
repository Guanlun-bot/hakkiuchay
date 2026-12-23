// {% raw %}
/* ================= 錦鯉的身體 =================
   KOI.make(i) 做一尾魚（i：0 紅白、1 大正三色、2 昭和三色、3 山吹黃金、4 橙、5 白金、6 淺黃），游動的邏輯在 18h-viet-garden.js。
   身體是一條沿著脊椎長出來的曲面：鈍圓的頭、最寬在鰓後、往尾柄收細，嘴邊兩對鬚；鱗、鰓蓋、花紋畫在貼圖上。
   游的時候不是整條魚硬轉，而是在頂點著色器裡讓脊椎彎：一道由頭往尾越來越大的波（uAmp、uPh），加上轉彎時整條身體的弧度（uBend）。
   魚鰭是半透明、有鰭條的薄膜，跟著同一條脊椎彎；胸鰭另外繞著根部收合（uFold）和划動（uFlap）。
   座標：頭朝 -x、背朝 +y，全長一公尺，大小由外面的 scale 決定。 */
const KOI=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), lerp=(a,b,t)=>a+(b-a)*t, ss=(a,b,v)=>{ const t=Math.max(0,Math.min(1,(v-a)/(b-a))); return t*t*(3-2*t); };
  const HEAD=.21;                     // 頭（到鰓蓋後緣）佔全長的比例；尾柄末端在 .8，後面是尾鰭
  // 從吻端量起：[位置, 背高, 腹深, 半寬]
  const PRO=[[0,.0035,.0045,.010],[.005,.0125,.0135,.018],[.012,.021,.023,.0275],[.035,.036,.036,.044],[.07,.051,.047,.056],[.12,.067,.059,.066],[.18,.081,.070,.0735],[.25,.091,.078,.0765],[.33,.095,.081,.0755],[.42,.090,.077,.070],[.52,.076,.066,.059],[.62,.058,.051,.045],[.71,.043,.038,.032],[.77,.036,.033,.0235],[.815,.036,.034,.015]];
  const at=s=>{ let i=0; while(i<PRO.length-2&&s>PRO[i+1][0]) i++; const p=[PRO[Math.max(0,i-1)],PRO[i],PRO[i+1],PRO[Math.min(PRO.length-1,i+2)]], t=Math.max(0,Math.min(1,(s-p[1][0])/(p[2][0]-p[1][0])));
    return [1,2,3].map(k=>{ const m1=(p[2][k]-p[0][k])/((p[2][0]-p[0][0])||1)*(p[2][0]-p[1][0]), m2=(p[3][k]-p[1][k])/((p[3][0]-p[1][0])||1)*(p[2][0]-p[1][0]), t2=t*t, t3=t2*t; return (2*t3-3*t2+1)*p[1][k]+(t3-2*t2+t)*m1+(-2*t3+3*t2)*p[2][k]+(t3-t2)*m2; }); };
  const X=s=>s-.42;                   // 轉動中心在重心附近

  // 一片片幾何，最後併成身體和鰭兩個網格。pv：胸鰭的根部與左右（w=0 表示不是胸鰭）；mw：嘴的張合
  const part=()=>({p:[],n:[],u:[],pv:[],mw:[],i:[]});
  const vert=(G,p,n,u,v,pv,mw)=>{ G.p.push(p.x,p.y,p.z); G.n.push(n.x,n.y,n.z); G.u.push(u,v); G.pv.push(...(pv||[0,0,0,0])); G.mw.push(mw||0); return G.p.length/3-1; };
  const build=G=>{ const g=new THREE.BufferGeometry(); for(const [k,a,s] of [['position',G.p,3],['normal',G.n,3],['uv',G.u,2],['pv',G.pv,4],['mw',G.mw,1]]) g.setAttribute(k,new THREE.Float32BufferAttribute(a,s)); g.setIndex(G.i); return g; };

  const bodyG=(()=>{ const G=part(), NS=54, NA=28;
    for(let j=0;j<=NS;j++){ const f=j/NS, s=.815*(f<.3?f*f/.3*.55+f*.45:f), [t,b,w]=at(s), q=ss(.26,.05,s);
      for(let i=0;i<=NA;i++){ const a=i/NA*Math.PI*2, c=Math.sin(a), d=-Math.cos(a), h=d>0?t:b;           // a=0 在肚子，a=π 在背
        const sq=d<0?.86:1-.1*q, y=Math.sign(d)*Math.pow(Math.abs(d),sq)*h, z=Math.sign(c)*Math.pow(Math.abs(c),.92)*w;
        vert(G,V(X(s),y-.006*q,z),V(0,d/h,c/w).normalize(),Math.min(.966,s/.815),i/NA,null,Math.max(0,1-s/.03)); } }
    for(let j=0;j<NS;j++) for(let i=0;i<NA;i++){ const k=j*(NA+1)+i; G.i.push(k,k+NA+1,k+1,k+1,k+NA+1,k+NA+2); }
    // 口腔：吻端往裡凹的一小圈，貼圖角落的深色
    { const c=vert(G,V(X(.022),-.004,0),V(-1,0,0),.004,.004), r=[]; for(let i=0;i<=NA;i++){ const k=i*3; r.push(vert(G,V(G.p[k]+.002,G.p[k+1]*.86,G.p[k+2]*.86),V(-1,0,0),.004,.004,null,1)); } for(let i=0;i<NA;i++) G.i.push(c,r[i],r[i+1]); }
    // 眼睛：突出一點的小球；貼圖上緣一小條是眼睛的顏色
    for(const e of [-1,1]){ const s=.083, [t,,w]=at(s), o=V(X(s),t*.36,e*w*.86), ax=V(-.18,.18,e).normalize(), q=new THREE.Quaternion().setFromUnitVectors(V(0,0,1),ax), b=G.p.length/3; for(let j=0;j<=6;j++) for(let i=0;i<=12;i++){ const th=j/6*1.65, a=i/12*6.2832, n=V(Math.sin(th)*Math.cos(a),Math.sin(th)*Math.sin(a),Math.cos(th)).applyQuaternion(q); vert(G,o.clone().addScaledVector(n,.0118),n,.985,.02+j/6*.2); }
      for(let j=0;j<6;j++) for(let i=0;i<12;i++){ const k=b+j*13+i; G.i.push(k,k+13,k+1,k+1,k+13,k+14); } }
    // 兩對鬚
    for(const e of [-1,1]) for(const [s,y,l,dx] of [[.022,-.010,.030,-.2],[.034,-.018,.044,.35]]){ const [, ,w]=at(s), P0=V(X(s),y,e*w*.86), b=G.p.length/3; for(let j=0;j<=5;j++){ const f=j/5, c=V(P0.x+dx*l*f,P0.y-l*f*(.55+.35*f),P0.z+e*l*.55*f*(1.2-f*.5)), r=.0026*(1-f*.8); for(let i=0;i<=5;i++){ const a=i/5*6.2832, n=V(Math.cos(a),0,Math.sin(a)); vert(G,c.clone().addScaledVector(n,r),n,.06,.3); } }
      for(let j=0;j<5;j++) for(let i=0;i<5;i++){ const k=b+j*6+i; G.i.push(k,k+6,k+1,k+1,k+6,k+7); } }
    return build(G); })();

  const finG=(()=>{ const G=part();
    // 一片鰭：root(f)、tip(f) 是鰭根與鰭緣，v 沿鰭條；貼圖的 u 0–.5 是尾和背臀，.5–1 是胸腹
    const sheet=(root,tip,nu,nv,u0,u1,o={})=>{ const b=G.p.length/3, P=[]; for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){ const f=i/nu, v=j/nv, a=root(f), c=tip(f), p=a.clone().lerp(c,v); if(o.cup) p.add(o.cup.clone().multiplyScalar(Math.sin(f*Math.PI)*v*v)); P.push([p,f,v]); }
      const A=(i,j)=>P[Math.max(0,Math.min(nu,i))*(nv+1)+Math.max(0,Math.min(nv,j))][0]; for(let i=0;i<=nu;i++) for(let j=0;j<=nv;j++){ const [p,f,v]=P[i*(nv+1)+j], n=A(i+1,j).clone().sub(A(i-1,j)).cross(A(i,j+1).clone().sub(A(i,j-1))).normalize(); if(!n.lengthSq()) n.set(0,1,0); vert(G,p,n,lerp(u0,u1,f),v,o.pv); }
      for(let i=0;i<nu;i++) for(let j=0;j<nv;j++){ const k=b+i*(nv+1)+j; G.i.push(k,k+1,k+nv+1,k+1,k+nv+2,k+nv+1); } };
    // 尾鰭：上下兩葉，中間叉開
    sheet(f=>V(X(.795+.012*Math.sin(f*Math.PI)),lerp(-.031,.034,f),0),f=>{ const y=f*2-1, k=Math.abs(y); return V(X(.885+.125*Math.pow(k,1.25)-.02*Math.pow(k,8)),y*.118*(y>0?1.06:1),0); },18,9,0,.5);
    // 背鰭：前緣高、後緣低而長
    sheet(f=>{ const s=lerp(.335,.665,f); return V(X(s),at(s)[0]-.004,0); },f=>{ const s=lerp(.335,.665,f), h=.07*Math.pow(1-f,.55)*ss(-.06,.1,f)+.02; return V(X(s+.045+.02*f),at(s)[0]+h,0); },20,5,.02,.48);
    // 臀鰭
    sheet(f=>{ const s=lerp(.645,.715,f); return V(X(s),-at(s)[1]+.004,0); },f=>{ const s=lerp(.645,.715,f); return V(X(s+.05),-at(s)[1]-.058*(1-f*.55),0); },6,5,.05,.3);
    for(const e of [-1,1]){
      // 胸鰭：寬圓的一把扇子，根在鰓後
      { const s=.215, [,b,w]=at(s), R=V(X(s),-b*.52,e*w*.80), pv=[R.x,R.y,R.z,e]; sheet(f=>V(R.x+lerp(-.012,.014,f),R.y,R.z),f=>{ const a=lerp(.10,1.42,f), l=.128*(.80+.20*Math.sin(Math.PI*Math.pow(f,.7)))*(1-.22*f); return V(R.x+Math.sin(a)*l,R.y-.012-.012*f,R.z+e*Math.cos(a)*l); },12,7,.55,.95,{pv,cup:V(0,.010,0)}); }
      // 腹鰭
      { const s=.44, [,b,w]=at(s), R=V(X(s),-b*.86,e*w*.42), pv=[R.x,R.y,R.z,e*.45]; sheet(f=>V(R.x+lerp(-.008,.012,f),R.y,R.z),f=>{ const a=lerp(.45,1.5,f), l=.074*(1-.2*f); return V(R.x+Math.sin(a)*l,R.y-.016,R.z+e*Math.cos(a)*l*.8); },8,5,.58,.92,{pv}); } }
    return build(G); })();

  // --- 貼圖：橫向是吻到尾柄，縱向繞身體一圈（中間是背，上下兩緣是肚子）
  const W=1024, H=512, rng=k=>()=>(k=(k*48271)%2147483647)/2147483647;
  const SCALE_X=.262;                  // 鱗從這裡開始
  function scales(fn){ const row=17, col=21; for(let r=0;r*row<H;r++) for(let c=0;c*col<W;c++){ const x=c*col+(r%2?col/2:0), y=r*row; if(x/W>SCALE_X-.018*Math.cos((y/H-.5)*6.28)) fn(x,y,col,row); } }
  const bump=ctex(W,H,(g)=>{ g.fillStyle='#808080'; g.fillRect(0,0,W,H);
    scales((x,y,c,r)=>{ const q=g.createRadialGradient(x-c*.15,y,1,x,y,c*.72); q.addColorStop(0,'#a8a8a8'); q.addColorStop(.7,'#8c8c8c'); q.addColorStop(1,'#565656'); g.fillStyle=q; g.beginPath(); g.ellipse(x,y,c*.62,r*.62,0,-1.65,1.65); g.fill(); });
    for(const e of [-1,1]){ g.strokeStyle='#3c3c3c'; g.lineWidth=5; g.beginPath(); g.ellipse(W*.155,H*(.5+e*.25),W*.088,H*.155,0,-1.25,1.25); g.stroke(); g.strokeStyle='#a4a4a4'; g.lineWidth=3; g.beginPath(); g.ellipse(W*.149,H*(.5+e*.25),W*.088,H*.15,0,-1.25,1.25); g.stroke();
      g.fillStyle='#303030'; g.beginPath(); g.ellipse(W*.058,H*(.5+e*.075),5,3.5,0,0,7); g.fill();                                       // 鼻孔
      g.strokeStyle='#5a5a5a'; g.lineWidth=2; g.beginPath(); g.moveTo(W*SCALE_X,H*(.5+e*.235)); g.lineTo(W*.98,H*(.5+e*.24)); g.stroke(); }   // 側線
  },{color:false});
  // 花紋：邊緣像絞染，沿著鱗片走，不是圓點
  function blot(g,rr,x,y,rx,ry,col,edge){ const n=40, ph=[rr()*6.28,rr()*6.28,rr()*6.28], P=[]; for(let i=0;i<n;i++){ const a=i/n*6.2832, k=1+.17*Math.sin(a*2+ph[0])+.12*Math.sin(a*3+ph[1])+.07*Math.sin(a*7+ph[2])+(rr()-.5)*.05; P.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]); }
    const path=()=>{ g.beginPath(); P.forEach((p,i)=>{ const q=P[(i+1)%n]; i?g.quadraticCurveTo(p[0],p[1],(p[0]+q[0])/2,(p[1]+q[1])/2):g.moveTo((p[0]+q[0])/2,(p[1]+q[1])/2); }); g.closePath(); };
    g.save(); g.fillStyle=col; g.filter='none'; if(edge){ g.globalAlpha=.45; g.lineWidth=7; g.strokeStyle=col; path(); g.stroke(); g.globalAlpha=1; } path(); g.fill(); g.restore(); }
  const RED='#c93a1c', INK='#17181c', KINDS=[
    {base:'#f3efe6',belly:'#fbf8f1',fin:'#f6f1e8',paint:(g,r)=>{ blot(g,r,W*.135,H*.5,W*.062,H*.125,RED,1); blot(g,r,W*.36,H*.49,W*.092,H*.20,RED,1); blot(g,r,W*.60,H*.51,W*.082,H*.19,RED,1); blot(g,r,W*.82,H*.5,W*.045,H*.17,RED,1); }},
    {base:'#f3efe6',belly:'#fbf8f1',fin:'#f6f1e8',ray:'#33343a',paint:(g,r)=>{ blot(g,r,W*.125,H*.5,W*.055,H*.115,RED,1); blot(g,r,W*.40,H*.50,W*.125,H*.21,RED,1); blot(g,r,W*.70,H*.5,W*.075,H*.19,RED,1); for(const [x,y,s] of [[.33,.40,1],[.47,.60,1.2],[.55,.43,.8],[.66,.62,.7],[.80,.45,.9],[.27,.57,.6]]) blot(g,r,W*x,H*y,W*.021*s,H*.045*s,INK,1); }},
    {base:'#1b1c20',belly:'#34343a',fin:'#e9e4da',root:'#1b1c20',paint:(g,r)=>{ blot(g,r,W*.10,H*.5,W*.05,H*.13,'#efeae0',1); blot(g,r,W*.33,H*.38,W*.075,H*.12,'#efeae0',1); blot(g,r,W*.55,H*.62,W*.08,H*.13,'#efeae0',1); blot(g,r,W*.78,H*.42,W*.06,H*.12,'#efeae0',1); blot(g,r,W*.17,H*.53,W*.05,H*.12,RED,1); blot(g,r,W*.43,H*.52,W*.082,H*.17,RED,1); blot(g,r,W*.68,H*.47,W*.062,H*.16,RED,1); blot(g,r,W*.115,H*.42,W*.022,H*.17,INK,1); blot(g,r,W*.30,H*.55,W*.032,H*.09,INK,1); blot(g,r,W*.59,H*.46,W*.026,H*.12,INK,1); }},
    {base:'#d9a02a',belly:'#efc65c',fin:'#eec255',metal:.28,hi:'#fbe08a',paint:()=>{}},
    {base:'#dc6a1c',belly:'#f0a050',fin:'#ee8f3c',metal:.06,hi:'#f7a44c',paint:()=>{}},
    {base:'#cfd0cc',belly:'#eeeeea',fin:'#eceae2',metal:.3,hi:'#ffffff',paint:()=>{}},
    {base:'#71828f',belly:'#dcd9d2',fin:'#e6ddd2',root:'#c4532b',net:'#33434f',hi:'#a9b9c2',paint:(g,r)=>{ for(const e of [0,1]){ const y=e?H:0; for(const [x,rx,ry] of [[.13,.06,.24],[.30,.12,.15],[.55,.14,.13],[.76,.07,.13]]) blot(g,r,W*x,y,W*rx,H*ry,'#c4532b',1); } g.fillStyle='rgba(214,220,222,.78)'; g.beginPath(); g.ellipse(W*.105,H*.5,W*.085,H*.2,0,0,7); g.fill(); }}];
  const skin=(K,seed)=>ctex(W,H,g=>{ const r=rng(seed), q=g.createLinearGradient(0,0,0,H); q.addColorStop(0,K.belly); q.addColorStop(.2,K.belly); q.addColorStop(.36,K.base); q.addColorStop(.64,K.base); q.addColorStop(.8,K.belly); q.addColorStop(1,K.belly); g.fillStyle=q; g.fillRect(0,0,W,H);
    K.paint(g,r);
    // 鱗：每片後緣一道細影，金屬色和淺黃的鱗心發亮
    scales((x,y,c,rw)=>{ const side=Math.abs(y/H-.5); g.strokeStyle=K.net||'rgba(40,30,24,1)'; g.globalAlpha=(K.net?.62:K.hi?.24:.13)*Math.max(.15,1-side*2.2); g.lineWidth=K.net?2.4:1.6; g.beginPath(); g.ellipse(x,y,c*.6,rw*.6,0,-1.3,1.3); g.stroke(); if(K.hi){ g.globalAlpha=.42*Math.max(.1,1-side*2.1); g.fillStyle=K.hi; g.beginPath(); g.ellipse(x-c*.12,y,c*.26,rw*.3,0,0,7); g.fill(); } g.globalAlpha=1; });
    for(const e of [-1,1]){ g.strokeStyle='rgba(60,34,26,.42)'; g.lineWidth=3; g.beginPath(); g.ellipse(W*.155,H*(.5+e*.25),W*.09,H*.155,0,-1.2,1.2); g.stroke(); const m=g.createLinearGradient(W*.23,0,W*.262,0); m.addColorStop(0,'rgba(70,30,22,.28)'); m.addColorStop(1,'rgba(70,30,22,0)'); g.fillStyle=m; g.fillRect(W*.235,H*(.5+e*.25)-H*.12,W*.03,H*.24); }
    const lip=g.createLinearGradient(0,0,W*.035,0); lip.addColorStop(0,'rgba(214,150,128,.55)'); lip.addColorStop(1,'rgba(214,150,128,0)'); g.fillStyle=lip; g.fillRect(0,0,W*.035,H);
    // 眼睛的顏色（u .985，v 從瞳孔到眼眶）與口腔。v 朝上，畫布朝下
    const ey=v=>H*(1-v); g.fillStyle='#3a2f26'; g.fillRect(W*.97,ey(.26),W*.03,H*.26); g.fillStyle='#c79a45'; g.fillRect(W*.97,ey(.165),W*.03,H*.165); g.fillStyle='#070708'; g.fillRect(W*.97,ey(.108),W*.03,H*.108); g.fillStyle='#2a1210'; g.fillRect(0,H-9,14,9); },{});
  const finT=K=>ctex(512,256,g=>{ g.clearRect(0,0,512,256); for(const [x0,n] of [[0,30],[256,17]]){ for(let i=0;i<n;i++){ const x=x0+(i+.5)/n*256, w=256/n; const q=g.createLinearGradient(0,256,0,0); q.addColorStop(0,K.root&&x0?K.root:K.fin); q.addColorStop(K.root?.42:.2,K.fin); q.addColorStop(1,K.fin); g.fillStyle=q; g.globalAlpha=.5; g.fillRect(x-w/2,0,w+.6,256); g.globalAlpha=.95; g.strokeStyle=q; g.lineWidth=w*.34; g.beginPath(); g.moveTo(x,256); g.lineTo(x,110); g.stroke(); g.lineWidth=w*.16; for(const s of [-1,1]){ g.beginPath(); g.moveTo(x,122); g.lineTo(x+s*w*.24,0); g.stroke(); } if(K.ray&&i%4===1){ g.globalAlpha=.7; g.strokeStyle=K.ray; g.lineWidth=w*.5; g.beginPath(); g.moveTo(x,256); g.lineTo(x,40); g.stroke(); } } }
      g.globalCompositeOperation='destination-out'; g.globalAlpha=1; const e=g.createLinearGradient(0,0,0,70); e.addColorStop(0,'rgba(0,0,0,.6)'); e.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=e; g.fillRect(0,0,512,70); });

  // --- 彎脊椎的著色器：身體和鰭共用；七尾只有數字不同，共用同一支程式
  const BEND=`uniform float uPh,uAmp,uBend,uFold,uFlap,uMouth; attribute vec4 pv; attribute float mw;
    vec3 kP,kN;
    void koi(){ kP=position; kN=normal;
      if(mw>0.){ kP.x-=.016*uMouth*mw; kP.y*=1.+uMouth*mw*2.6; kP.z*=1.+uMouth*mw*.6; kP.y-=.012*uMouth*mw; }
      if(pv.w!=0.){ vec3 q=kP-pv.xyz; float e=sign(pv.w), far=length(q.xz);
        float a=uFold*1.02*e, c=cos(a), s=sin(a); q.xz=vec2(c*q.x+s*q.z,-s*q.x+c*q.z); kN.xz=vec2(c*kN.x+s*kN.z,-s*kN.x+c*kN.z);
        float f=(-.42+uFlap*abs(pv.w)-uFold*.12+.9*far*sin(uPh*.5+far*9.)*.35)*e; c=cos(f); s=sin(f); q.yz=vec2(c*q.y+s*q.z,-s*q.y+c*q.z); kN.yz=vec2(c*kN.y+s*kN.z,-s*kN.y+c*kN.z); kP=q+pv.xyz; }
      float t=kP.x+.42, w=uAmp*(.10-.42*t+1.15*t*t), k=5.6, arg=uPh-k*t, dw=uAmp*(-.42+2.3*t);
      float r=t-.36, off=w*sin(arg)+uBend*r*abs(r)*.9, th=dw*sin(arg)-w*k*cos(arg)+uBend*1.8*abs(r);
      float n=inversesqrt(1.+th*th); vec2 T=vec2(n,th*n); float z=kP.z; kP.x-=T.y*z; kP.z=off+T.x*z; kN.xz=vec2(T.x*kN.x-T.y*kN.z,T.y*kN.x+T.x*kN.z); }`;
  const bendy=(m,U)=>{ m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,U); sh.vertexShader=BEND+"\n"+sh.vertexShader.replace('#include <beginnormal_vertex>','koi(); vec3 objectNormal=kN;').replace('#include <begin_vertex>','vec3 transformed=kP;'); }; m.customProgramCacheKey=()=>'hk-koi'; return m; };
  function make(i){ const K=KINDS[i%KINDS.length], U={uPh:{value:i},uAmp:{value:.06},uBend:{value:0},uFold:{value:.3},uFlap:{value:0},uMouth:{value:0}}, g=new THREE.Group();
    const tx=skin(K,i*31+7), body=new THREE.Mesh(bodyG,bendy(new THREE.MeshStandardMaterial({map:tx,emissive:0xcfe6dc,emissiveMap:tx,emissiveIntensity:0,bumpMap:bump,bumpScale:1.1,roughness:K.metal?.3:.36,metalness:K.metal||0}),U));
    const fins=new THREE.Mesh(finG,bendy(new THREE.MeshStandardMaterial({map:finT(K),bumpMap:null,transparent:true,depthWrite:false,side:THREE.DoubleSide,roughness:.5}),U));
    body.frustumCulled=fins.frustumCulled=false; g.add(body,fins); return {g,body,fins,U}; }
  return {make,HEAD}; })();
// {% endraw %}

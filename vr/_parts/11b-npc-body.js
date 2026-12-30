// {% raw %}
/* ================= 人物的身體與衣服 =================
   The trunk is one surface, trunkOf(): a list of heights with half width, depth in front and depth behind, so there are
   shoulders that slope, a chest, a waist and hips. Every piece of clothing is laid on that same surface, so far out from it:
   at(y,a,e) — y height from the floor, a the way round (0 in front, + towards their right), e how far off the body.
   Folds are part of the surface too, so a belt or a pocket rides over them. A man's front is flat from the chest down.
   npcWear() dresses somebody from their look (NPCS); npcBare() is the plain body for the bath, made when first needed.
   Pieces on the same joint and of the same colour are sewn into one mesh. Nothing here is reshaped while they move:
   sleeves and trouser legs turn on the joints; skirts, the lower half of a long top and aprons hang and go with the legs (drape, skirtSet). */
const lerpK=(K,x,i)=>{ let j=0; while(j<K.length-2&&x>K[j+1][0]) j++; const p=K[j], q=K[j+1], t=Math.max(0,Math.min(1,(x-p[0])/(q[0]-p[0]))), h=q[0]-p[0],
    m=(u,v)=>(v[i]-u[i])/(v[0]-u[0]), s=m(p,q), ease=v=>v*s<=0?0:Math.sign(s)*Math.min(Math.abs(v+s)/2,2.5*Math.abs(s),2.5*Math.abs(v)), a=j?ease(m(K[j-1],p)):s, b=j<K.length-2?ease(m(q,K[j+2])):s; return p[i]+t*(h*a+t*(3*(q[i]-p[i])-h*(2*a+b)+t*(2*(p[i]-q[i])+h*(a+b)))); };
const sst=(x,a,b)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
// one soft crease: sharp in the valley, round on the ridge
const crease=s=>{ const c=.5+.5*Math.sin(s); return c*c*(1.6-.6*c)-.42; };
// height; half width, front, back; how square the section is
const TRUNK_M=[[.77,.168,.112,.107,.8],[.86,.167,.112,.11,.8],[.95,.158,.111,.098,.82],[1.04,.154,.111,.092,.82],[1.15,.163,.113,.098,.8],[1.25,.176,.115,.108,.78],[1.31,.184,.111,.108,.8],[1.35,.194,.096,.098,.88],[1.374,.194,.078,.084,.95],[1.394,.158,.064,.071,1],[1.416,.09,.054,.061,1],[1.43,.054,.05,.053,1]];
const TRUNK_F=[[.77,.163,.107,.109,.86],[.86,.16,.104,.113,.86],[.95,.139,.095,.092,.9],[1.04,.124,.09,.08,.9],[1.13,.133,.099,.084,.88],[1.21,.146,.113,.093,.86],[1.28,.156,.108,.098,.86],[1.335,.165,.088,.09,.9],[1.368,.166,.071,.077,.96],[1.39,.128,.058,.066,1],[1.412,.073,.049,.056,1],[1.427,.05,.047,.05,1]];
const NPC_SH=o=>o.kid?.174:o.wide?.209:o.fem?.159:.187;   // the shoulder joint, out from the middle
function trunkOf(o,w0){ const K=(o.fem?TRUNK_F:TRUNK_M).map(k=>k.slice()), kw=o.wide?1.13:o.kid?.94:1, kd=o.wide?1.1:o.kid?.96:1, ease=w0.ease||0, hem=K[0][1]+ease*.012, ch=K[6][1];
  for(const k of K){ k[1]*=kw; k[2]*=kd; k[3]*=kd; if(k[0]<1.28&&ease){ const t=(k[0]-.77)/.51, s=(hem+(ch-hem)*t)*kw; k[1]+=Math.max(0,s-k[1])*ease; const f=(K[0][2]+(K[6][2]-K[0][2])*t); if(o.fem) k[2]+=Math.max(0,.106-k[2])*ease; k[3]+=Math.max(0,.1*kd-k[3])*ease; } }
  // o.curve: rounder hips over an easy waist, for a figure with more shape
  if(o.curve) for(const k of K){ const y=k[0], hp=sst(y,.7,.84)*(1-sst(y,.88,1.0)), ws=sst(y,.93,1.03)*(1-sst(y,1.06,1.17)); k[1]*=1+o.curve*(.075*hp+.035*ws); k[2]*=1+o.curve*.02*ws; k[3]*=1+o.curve*(.2*hp+.02*ws); }
  const P=(o.h||1)*37%6.28+(o.top%97)*.31, amt=w0.fold??1, cin=w0.cinch, V=new THREE.Vector3();
  // the folds: drawn in rolls above the waist, drags from the armpit towards the middle, and long soft ones running down to the hem
  const fold=(y,a)=>{ if(!amt||y>1.4) return 0; const s=Math.sin(a), c=Math.cos(a), sd=Math.abs(s), bk=sst(-c,-.3,.3), wob=Math.sin(a*2+P)*.9+Math.sin(a*3+P*2)*.6;
    let e=.0042*crease(y*78+wob*1.5+bk*1.3)*sst(y,.86,.95)*(1-sst(y,1.02,1.12))*(.35+.65*sd+.35*bk);
    e+=.0046*crease((y+(1-sd)*.16)*66+P+(s>0?0:1.7))*sst(y,1.06,1.17)*(1-sst(y,1.27,1.35))*sst(sd,.3,.8)*(1-.35*sst(sd,.93,1));
    e+=.0052*crease(a*6+Math.sin(y*9+P)*.7+P)*(1-sst(y,.8,1.04));
    e+=.0026*crease(a*4+y*20+P*1.7)*sst(y,1.0,1.1)*(1-sst(y,1.2,1.32))*(.7+.3*bk);
    return e*amt; };
  // o.bust: a grown woman's chest under the cloth, rounded towards both sides, the cloth falling from it to the waist (not on the plain body of the bath)
  const bust=(y,x)=>{ const v=sst(y,1.09,1.215)*(1-sst(y,1.235,1.355)), k=Math.exp(-(((Math.abs(x)-.062)/.05)**2)), m=Math.exp(-((x/.075)**2)); return o.bust*v*Math.max(k,.72*m); };
  const at=(y,a,e=0,plain)=>{ const yy=Math.max(.77,y), w=lerpK(K,yy,1), f=lerpK(K,yy,2), b=lerpK(K,yy,3), q=lerpK(K,yy,4), sl=yy>1.3?(lerpK(K,Math.min(1.43,yy+.004),1)-lerpK(K,yy-.004,1))/(Math.min(1.43,yy+.004)-yy+.004):0, L=Math.hypot(1,sl), s=Math.sin(a), c=Math.cos(a);
    if(!plain) e+=fold(Math.max(.72,y),a); if(cin&&!plain) e+=cin[1]*(sst(y,cin[0],cin[0]+.03)*(1-sst(y,cin[0]+.03,cin[0]+.17)))-(cin[2]??.006)*(1-sst(y,cin[0]-.01,cin[0]+.02));
    const fl=y<.77?(.77-y)*(w0.flare??.16):0, sq=v=>Math.sign(v)*Math.pow(Math.abs(v),q), n=e/L, d=c>0?f+(o.bust&&!plain?bust(y,sq(s)*w):0):b;
    return V.set(sq(s)*(w+n+fl),y+e*Math.max(0,-sl)/L,-sq(c)*(d+n+fl*.75)); };
  return {at,front:y=>lerpK(K,y,2),w:y=>lerpK(K,y,1)}; }

// ---- sewing: a sheet of nu × nv points, f(u,v) → a point; the outside is found by itself (from the axis `c` of the piece)
function sheet(nu,nv,f,o={}){ const p=[], uv=[], I=[], w=nu+1; for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){ const q=f(i/nu,j/nv); p.push(q.x,q.y,q.z); uv.push(i/nu*(o.ru||2),j/nv*(o.rv||2)); }
  let s=0; for(let j=0;j<nv;j+=2) for(let i=0;i<nu;i+=3){ const k=(j*w+i)*3, r=k+3, t=k+w*3, ax=p[r]-p[k], ay=p[r+1]-p[k+1], az=p[r+2]-p[k+2], bx=p[t]-p[k], by=p[t+1]-p[k+1], bz=p[t+2]-p[k+2], cx=o.cx||0, cz=o.cz||0; s+=(ay*bz-az*by)*(p[k]-cx)+(ax*by-ay*bx)*(p[k+2]-cz)+(o.up?(az*bx-ax*bz)*o.up:0); }
  for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*w+i, b=a+1, c=a+w, d=c+1; if(s>0) I.push(a,b,c,b,d,c); else I.push(a,c,b,b,c,d); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(I); g.computeVertexNormals();
  if(o.round){ const n=g.attributes.normal; for(let j=0;j<=nv;j++){ const a=j*w, b=a+nu, x=n.getX(a)+n.getX(b), y=n.getY(a)+n.getY(b), z=n.getZ(a)+n.getZ(b), L=Math.hypot(x,y,z)||1; n.setXYZ(a,x/L,y/L,z/L); n.setXYZ(b,x/L,y/L,z/L); } }
  return g; }
// a limb: K = [height, half width, half depth, middle x, middle z] from the bottom up, closed at both ends; crinkle(y,a) adds folds
function limb(K,nv,na,crinkle){ const y0=K[0][0], y1=K[K.length-1][0], V=new THREE.Vector3(); return sheet(na,nv,(u,v)=>{ const k=.5-.5*Math.cos(v*Math.PI), t=v*.3+k*.7, y=y0+(y1-y0)*t, a=u*Math.PI*2, e=crinkle?crinkle(y,a):0, end=v===0||v===1; const r=end?0:1; return V.set((lerpK(K,y,3)||0)+Math.sin(a)*Math.max(0,lerpK(K,y,1)+e)*r,y,(lerpK(K,y,4)||0)-Math.cos(a)*Math.max(0,lerpK(K,y,2)+e)*r); },{round:true,ru:1.4,rv:(y1-y0)*4}); }
// the fine crinkle of cloth, one picture for everybody
let _clothN=null; const CLOTH_N=()=>{ if(_clothN) return _clothN; const N=256, h=new Float32Array(N*N); let s=11; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let k=0;k<46;k++){ const x=R()*N, y=R()*N, a=(R()-.5)*1.5, L=26+R()*60, w=3+R()*6, am=(R()<.5?-1:1)*(.5+R()*.9), c=Math.cos(a), d=Math.sin(a); for(let j=-70;j<=70;j++) for(let i=-70;i<=70;i++){ const u=(i*c+j*d)/L, v=(-i*d+j*c+Math.sin(u*2.4)*5)/w; if(u*u+v*v>5) continue; h[((y+j+N*2|0)%N)*N+(x+i+N*2|0)%N]+=am*Math.exp(-u*u*1.6-v*v); } }
  for(let j=0;j<N;j++) for(let i=0;i<N;i++) h[j*N+i]+=.05*((i+j)%4<2?1:-1);   // twill
  const c=document.createElement('canvas'); c.width=c.height=N; const g=c.getContext('2d'), D=g.createImageData(N,N); for(let j=0;j<N;j++) for(let i=0;i<N;i++){ const x=(h[j*N+(i+1)%N]-h[j*N+(i+N-1)%N])*.9, y=(h[((j+1)%N)*N+i]-h[((j+N-1)%N)*N+i])*.9, L=Math.hypot(x,y,1), k=(j*N+i)*4; D.data[k]=127.5-x/L*127.5; D.data[k+1]=127.5+y/L*127.5; D.data[k+2]=127.5+127.5/L; D.data[k+3]=255; } g.putImageData(D,0,0);
  _clothN=new THREE.CanvasTexture(c); _clothN.wrapS=_clothN.wrapT=THREE.RepeatWrapping; _clothN.anisotropy=4; return _clothN; };

// ---- printed and woven cloth: one square is 25 cm. {k: kind, a: ground, b, c: the other colours}
const _prints=new Map(); function clothPrint(p){ const id=JSON.stringify(p); if(_prints.has(id)) return _prints.get(id); const N=256, cv=document.createElement('canvas'); cv.width=cv.height=N; const g=cv.getContext('2d'), hex=c=>'#'+new THREE.Color(c).getHexString(); let sd=5; const R=()=>(sd=(sd*16807)%2147483647)/2147483647;
  g.fillStyle=hex(p.a); g.fillRect(0,0,N,N); const all=(x,y,r,f)=>{ for(const i of [-N,0,N]) for(const j of [-N,0,N]) if(x+i>-r&&x+i<N+r&&y+j>-r&&y+j<N+r){ g.save(); g.translate(x+i,y+j); f(); g.restore(); } };
  if(p.k==='check'){ const n=p.n||2, w=N/n; g.globalAlpha=.55; g.fillStyle=hex(p.b); for(let i=0;i<n;i++){ g.fillRect(i*w,0,w*.42,N); g.fillRect(0,i*w,N,w*.42); } g.globalAlpha=.85; g.fillStyle=hex(p.c||p.b); for(let i=0;i<n;i++){ g.fillRect(i*w+w*.68,0,w*.05,N); g.fillRect(0,i*w+w*.68,N,w*.05); } g.globalAlpha=1; }
  if(p.k==='stripe'){ const n=p.n||5, w=N/n; g.fillStyle=hex(p.b); for(let i=0;i<n;i++) p.up?g.fillRect(i*w,0,w*(p.w||.45),N):g.fillRect(0,i*w,N,w*(p.w||.45)); }
  if(p.k==='flower'){ const n=p.n||3, w=N/n; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const x=(i+.5+(j%2)*.5)*w+(R()-.5)*w*.3, y=(j+.5)*w+(R()-.5)*w*.3, r=w*(p.r||.2), t=R()*6; all(x,y,r*3,()=>{ g.rotate(t); if(p.c){ g.fillStyle=hex(p.c); for(const q of [-1,1]){ g.beginPath(); g.ellipse(q*r*1.7,r*.5,r*.95,r*.36,q*.5,0,7); g.fill(); } } g.fillStyle=hex(p.b); for(let k=0;k<5;k++){ g.beginPath(); g.ellipse(Math.cos(k*1.257)*r*.72,Math.sin(k*1.257)*r*.72,r*.62,r*.46,k*1.257,0,7); g.fill(); } g.fillStyle=hex(p.d||0xe8c46a); g.beginPath(); g.arc(0,0,r*.24,0,7); g.fill(); }); } }
  if(p.k==='batik'){ const w=N/2; for(let i=0;i<4;i++) for(let j=0;j<4;j++) if((i+j)%2===0){ const x=i*w/2, y=j*w/2; all(x,y,w,()=>{ g.strokeStyle=hex(p.b); g.lineWidth=3.2; for(let k=0;k<4;k++){ g.rotate(Math.PI/2); g.beginPath(); g.ellipse(w*.17,0,w*.15,w*.085,0,0,7); g.stroke(); g.fillStyle=hex(p.c||p.b); g.beginPath(); g.ellipse(w*.17,0,w*.08,w*.035,0,0,7); g.fill(); } g.fillStyle=hex(p.b); g.beginPath(); g.arc(0,0,4.5,0,7); g.fill(); }); } else { g.fillStyle=hex(p.b); for(let k=0;k<5;k++){ const a=k*1.257; g.beginPath(); g.arc(i*w/2+Math.cos(a)*9,j*w/2+Math.sin(a)*9,2.4,0,7); g.fill(); } } }
  if(p.k==='kasuri'){ g.fillStyle=hex(p.b); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const x=i*64+32*(j%2)+16, y=j*64+32; g.fillRect(x-9,y-2.5,18,5); g.fillRect(x-2.5,y-9,5,18); } }
  const t=new THREE.CanvasTexture(cv); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; _prints.set(id,t); return t; }

/* ---- cloth that hangs from the hips: skirts, the panels of a qipao, an 奧黛 or a 長袍, and an apron worn over them.
   Each piece keeps the shape it has on somebody standing still (rest); skirtSet() lays it on the legs as they are now.
   On their feet the cloth hangs straight down and a leg going forward or back pushes it out; seated it runs along the
   thighs and falls again from the knee. l, k: how far the hips and knees are turned, left and right. */
const SK_LEG=.44, SK_R=(d,g)=>d<.1?.083:d<.44?Math.max(g,.083-.02*(d-.1)/.34):g;
// how high the crossed legs are under a point: the thighs out to the knees, the shins folded in front and the feet at the end of them, where they are just now
// (body heights: the hip at .88, the mat about .575)
const LAP_SEG=[0,1,2,3].map(()=>[0,0,0,0,0,0,0]), _lv=new THREE.Vector3(), _lk=new THREE.Vector3();
function lapLegs(P){ for(let i=0;i<2;i++){ const L=P.legs[i], T=LAP_SEG[i], S=LAP_SEG[i+2]; T[0]=L.position.x; T[1]=L.position.y; T[2]=L.position.z; _lk.set(0,-.44,0).applyQuaternion(L.quaternion).add(L.position); _lv.set(0,-.54,0).applyQuaternion(P.knees[i].quaternion).applyQuaternion(L.quaternion).add(_lk);
    T[3]=S[0]=_lk.x; T[4]=S[1]=_lk.y; T[5]=S[2]=_lk.z; S[3]=_lv.x; S[4]=_lv.y; S[5]=_lv.z; T[6]=.1; S[6]=.094; } }
function lapH(x,z){ let h=.587; for(const [x0,y0,z0,x1,y1,z1,R] of LAP_SEG){ const dx=x1-x0, dz=z1-z0, t=Math.max(0,Math.min(1,((x-x0)*dx+(z-z0)*dz)/(dx*dx+dz*dz))), u=Math.hypot(x-x0-dx*t,z-z0-dz*t), c=u<R*.75?Math.sqrt(R*R-u*u):R*.661-(u-R*.75)*.85; h=Math.max(h,y0+(y1-y0)*t+c); } return h; }
/* The front and the back of the cloth are laid out apart. In front it goes over the thigh as far as the knee and from there straight down (or
   along the shin, if that reaches further forward). Behind it hangs from the seat, is pushed out by a leg going back, and lies along the
   calf of somebody kneeling. The sides are stretched between the two. In between the legs it goes with the one that reaches further out,
   and no point comes closer to a leg than the leg is thick, so a knee cannot come through whatever they do. on: how far the cloth
   follows the legs all round instead, the back lying under the thighs: 1 on a chair or in bed, 0 on their feet and kneeling. */
function skirtSet(P,l,k,pose,on=0){ if(!P.skirt||!P.skirt.length) return; const z=pose==='zazen'?1:0, key=P.skKey, q=P.legs, h=P.knees, c0=z?q[0].quaternion.x+q[0].quaternion.z:l[0], c1=z?q[1].quaternion.x+q[1].quaternion.z:l[1], c2=z?h[0].quaternion.x+h[0].quaternion.y:k[0], c3=z?h[1].quaternion.x+h[1].quaternion.y:k[1];
  if(key&&Math.abs(key[0]-c0)+Math.abs(key[1]-c1)+Math.abs(key[2]-c2)+Math.abs(key[3]-c3)+Math.abs(key[5]-on)<.004&&key[4]===z) return; P.skKey=[c0,c1,c2,c3,z,on]; if(z) lapLegs(P);
  const {sin,cos,max,min}=Math, T=[c0,c1], U=[c0+c2,c1+c3], kf=T.map(a=>SK_LEG*sin(a)), kg=T.map(a=>SK_LEG*cos(a)), af=U.map((a,i)=>kf[i]+.4*sin(a)), ag=U.map((a,i)=>kg[i]+.4*cos(a));   // knees and ankles: how far forward, how far under the hips
  const sh=v=>.05*max(-1,min(1,v/.1)), xF=sh(max(0,kf[0],af[0])-max(0,kf[1],af[1])), xB=sh(min(0,kf[1],af[1])-min(0,kf[0],af[0])), ground=max(kg[0]+.045,kg[1]+.045,ag[0]+.04,ag[1]+.04);
  const fold=[0,1].map(i=>sst(min(T[i],0)-U[i],.5,1.2)), lift=T.map(a=>sst(a,.35,.8)), O=[0,0], A=[0,0], B=[0,0];
  // along a leg turned a at the hip and b below the knee, r out from its middle (forward): [forward, under the hip]
  const along=(d,r,a,b)=>{ const kn=sst(d,SK_LEG-.075,SK_LEG+.075), g=a*sst(d,-.03,.09)+(b-a)*kn, dt=min(max(0,d),SK_LEG), dk=max(0,d-SK_LEG); O[0]=dt*sin(a)+dk*sin(b)+r*cos(g); O[1]=min(0,d)+dt*cos(a)+dk*cos(b)-r*sin(g); };
  // behind: down from the seat, r out, until it comes upon the calf
  const behind=(d,r,i)=>{ const a=min(T[i],0)*sst(d,-.03,.09), b=U[i], sa=sin(a), ca=cos(a), sb=sin(b), cb=cos(b), m=sin(a-b); let e=9, w=0;
    if(m>.05){ e=max(0,((-r*ca-kf[i])*-cb+(r*sa-kg[i])*sb-r)/m); const t=(e*sa-r*ca-kf[i])*sb+(e*ca+r*sa-kg[i])*cb; w=1-sst(t,.36,.47); if(d>e&&w>0){ const u=min(d-e,max(0,.43-t)), v=d-e-u; O[0]=e*sa-r*ca+u*sb; O[1]=e*ca+r*sa+u*cb+v; } }
    const f=d*sa-r*ca, g=d*ca+r*sa; if(d>e&&w>0){ O[0]=f+(O[0]-f)*w; O[1]=g+(O[1]-g)*w; } else { O[0]=f; O[1]=g; } };
  for(const S of P.skirt){ const R=S.rest, QE=S.qe, QS=S.qs, QP=S.qp, at=S.geo.attributes.position, a=at.array, n=R.length/3;
    for(let q=0;q<n;q++){ const x=R[q*3], y=R[q*3+1], zz=R[q*3+2], d=.88-y, e=QE[q], slit=QS[q]; let X=x, Y=y, Z=zz;
      if(z){ if(d>-.05){ // cross-legged on a cushion: the cloth goes out over the knees and lies on them, the hem on the mat round about
        const g=Math.hypot(x/.16,zz/.11)||1, ux=x/.16/g, uz=zz/.11/g, lim=1/Math.cbrt(Math.abs(ux/.475)**3+Math.abs(uz/(uz<0?.42:.17))**3), go=sst(d,-.05,.015), r=min(lim+e,.135+max(0,d)*1.05);
        X=x+(ux*r-x)*go; Z=zz+(uz*r-zz)*go; Y=y+(lapH(X,Z)+e+.004-y)*sst(d,-.04,.03); } }
      else if(d>-.06){ const r=SK_R(d,S.r)+e+.008, top=sst(d,-.03,.03), cut=slit?sst(slit-y,0,.08):0, s0=sst(-zz,-.025,.025), front=s0+((QP[q]>0?1:0)-s0)*cut, u=Math.abs(x)-.08, ro=r-.009, round=ro*ro>u*u?Math.sqrt(ro*ro-u*u):0;
        A[0]=A[1]=B[0]=B[1]=0; let cx=0, cy=0;
        for(let i=0;i<2;i++){ const wf=sst(x,xF-.05,xF+.05), wb=sst(x,xB-.05,xB+.05), w0=i?wf:1-wf, w1=i?wb:1-wb;
          if(front>0&&w0>0){ const o=max(min(-zz,r+.02*(1-lift[i])),round); along(d,o,max(T[i],0),max(U[i],0)); const w=max(sst(O[0]+zz,-.02,.02),lift[i])*top; A[0]+=w0*(-zz+(O[0]+zz)*w); A[1]+=w0*(d+(O[1]-d)*w); }
          if(front<1&&w1>0){ const near=max(min(zz,r),round); behind(d,zz+(near-zz)*max(fold[i],zz<near?1:sst(-T[i],.05,.3)),i); const w=max(sst(-O[0]-zz,-.02,.02),fold[i])*top; B[0]+=w1*(-zz+(O[0]+zz)*w); B[1]+=w1*(d+(O[1]-d)*w); }
          if(on>0){ const wr=sst(x,-.05,.05), w=i?wr:1-wr; if(w>0){ along(d,zz<0?max(min(-zz,r+.02),round):-max(min(zz,r),round),T[i],U[i]); cx+=w*(-zz+(O[0]+zz)*top); cy+=w*(d+(O[1]-d)*top); } } }
        A[0]+=.016*max(lift[0],lift[1])*sst(d,-.06,-.015)*(1-sst(d,.05,.11));   // the crease at the hip stays full
        for(const Q of [A,B]) if(Q[1]>ground){ const v=Q[1]-ground; Q[1]=ground+.02*(1-Math.exp(-v*4)); Q[0]+=(Q===A?.5:-.5)*v; }   // what is left over lies on the floor
        const f=B[0]+(A[0]-B[0])*front, g=B[1]+(A[1]-B[1])*front, bent=max(on,sst(max(T[0],T[1]),.3,.8));
        X=x*(1+(slit||QP[q]<2?.13:.03)*bent*sst(d,-.03,.05)*(1-sst(d,.3,.5)*(1-.5*bent))); Z=-(f+(cx-f)*on); Y=.88-(g+(cy-g)*on)-(QP[q]===2?.9*bent*max(0,Math.abs(x)-.125)*sst(d,.04,.2):0); }
      a[q*3]=X; a[q*3+1]=Y; a[q*3+2]=Z; }
    at.needsUpdate=true; S.geo.computeVertexNormals(); } }

function npcWear(o,G){ const {F,R,arms,elbows,legs,knees,ankles}=G, sx=NPC_SH(o), col=(c,k=1)=>new THREE.Color(c).multiplyScalar(k), mm=new Map(), pile=new Map(), Pi=Math.PI;
  const cloth=(c,k=1,r=.9)=>{ const q=col(c,k), id=q.getHex()+'|'+r; let m=mm.get(id); if(!m){ m=new THREE.MeshStandardMaterial({color:q,roughness:r,side:THREE.DoubleSide,normalMap:CLOTH_N()}); m.normalScale.set(.28,.28); mm.set(id,m); } return m; };
  const printed=(pat,k=1)=>{ const id='t'+JSON.stringify(pat)+k; let m=mm.get(id); if(!m){ m=new THREE.MeshStandardMaterial({color:col(0xffffff,k),map:clothPrint(pat),roughness:.92,side:THREE.DoubleSide,normalMap:CLOTH_N()}); m.normalScale.set(.28,.28); mm.set(id,m); } return m; };
  const plain=(c,r=.6,met=0)=>{ const id='p'+new THREE.Color(c).getHex()+'|'+r; let m=mm.get(id); if(!m) mm.set(id,m=new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:met})); return m; };
  const sew=(g,m,p=F)=>{ let by=pile.get(p); if(!by) pile.set(p,by=new Map()); if(!by.has(m)) by.set(m,[]); by.get(m).push(g); return g; };
  const put=(g,m,x,y,z,p=F,rx=0,ry=0,rz=0)=>{ g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)); return sew(g,m,p); };
  const skirts=[], hang=new Map(), sk=o.skirt, robe=sk&&sk.robe, tuck=o.belt||(sk&&!robe), blouse=o.hood||o.track, hem=robe?sk.y0:tuck?.925:o.hem||(o.blazer?.775:blouse?.835:o.loose?.785:.8);
  const T=trunkOf(o,{ease:o.loose?.7:o.long?.3:blouse||o.puffer?.75:o.fem?.15:o.kid?.8:.5, fold:o.puffer?.5:o.blazer?.85:1.25, cinch:tuck?[.925,.013,.004]:blouse?[.835,.014,-.001]:null, flare:robe||sk?sk.flare??.02:o.long?.2:.14}), at=T.at;
  // a piece laid on the trunk between two heights and two angles, each of which may change along the other; the rim is turned in
  const patch=(m,y0,y1,a0,a1,e,nv,na,{tk=.005,p=F,dy=0,shut,plainly,bulge}={})=>{ const fy=v=>typeof v==='function'?v:()=>v, Y0=fy(y0), Y1=fy(y1), A0=fy(a0), A1=fy(a1), v3=new THREE.Vector3(); return sew(sheet(na,nv,(u,v)=>{ const iv=Math.round(v*nv), iu=Math.round(u*na), rim=iv===0||iv===nv||(!shut&&(iu===0||iu===na)); let vv=nv>2?Math.max(0,Math.min(1,(iv-1)/(nv-2))):v, uu=!shut&&na>2?Math.max(0,Math.min(1,(iu-1)/(na-2))):u;
      const yq=Y0(.5)+(Y1(.5)-Y0(.5))*vv, a=A0(yq)+(A1(yq)-A0(yq))*uu, y=Y0(a)+(Y1(a)-Y0(a))*vv; v3.copy(at(y,a,(typeof e==='function'?e(y):e)+(bulge?bulge(y,a,uu,vv):0)-(rim?tk:0),plainly)); v3.y-=dy; return v3; },{round:shut,ru:shut?4:(Math.abs(A1(1)-A0(1))*.64),rv:Math.abs(Y1(0)-Y0(0))*4}),m,p); };
  const ring=(m,y0,y1,e,nv=5,na=34,q={})=>patch(m,y0,y1,-Pi,Pi,e,nv,na,{shut:true,...q});
  const dot=(m,y,a,e,r=.0065,p=F)=>{ const v=at(y,a,e).clone(); return put(new THREE.SphereGeometry(r,8,6),m,v.x,v.y,v.z,p); };
  const strip=(m,pts,w,e,n=16)=>{ const v3=new THREE.Vector3(); return sew(sheet(4,n,(u,v)=>{ const [y,a]=pts(v), [y2,a2]=pts(Math.min(1,v+.01)), [y1,a1]=pts(Math.max(0,v-.01)), r=.13, dy=y2-y1, da=(a2-a1)*r, L=Math.hypot(dy,da)||1, k=(u-.5)*w; return v3.copy(at(y+da/L*k,a-dy/L*k/r,e-(u===0||u===1?.004:0))); },{rv:2,ru:.2}),m); };
  // a collar that stands: from the neckline up, r0 → r1
  const stand=(m,h,r0,r1,open=0,lean=.006)=>{ const v3=new THREE.Vector3(); return sew(sheet(26,5,(u,v)=>{ const a=open+(Pi*2-open*2)*u, k=v<.75?v/.75:1, r=r0+(r1-r0)*k-(v>.9?.007:0); return v3.set(Math.sin(a)*r,1.404+h*k-(v>.9?.002:0)-.012*Math.cos(a)*(1-k*.4),-Math.cos(a)*r*.95+lean*(1-k)); },{round:!open,ru:1.5,rv:.3}),m); };
  // a piece that hangs and moves with the legs: from y0 down to y1, between two angles; slit: the height under which the side edges part
  const drape=(m,y0,y1,a0,a1,e,na,nv,{slit=0,TT=T,pleat=0,edge}={})=>{ const v3=new THREE.Vector3(), pt=(u,v,ee)=>{ const y=y0+(y1-y0)*v, k=slit&&y<slit?1-.045*sst(slit-y,0,.12):1, am=(a0+a1)/2, a=am+(a0+(a1-a0)*u-am)*k; v3.copy(TT.at(y,a,(typeof ee==='function'?ee(y):ee)+(pleat?pleat*sst(y0-y,.02,.2)*Math.sin(a*26):0))); v3.y=y; return v3; };
    const add=(g,mt,x=0)=>{ if(!hang.has(mt)) hang.set(mt,[]); hang.get(mt).push({g,e:(typeof e==='number'?Math.max(0,e):0)+x,slit,side:!sk&&a1-a0<3?2:Math.cos((a0+a1)/2)>0?1:-1}); };
    add(sheet(na,nv,(u,v)=>pt(u,v,e),{ru:Math.abs(a1-a0)*.64,rv:Math.abs(y1-y0)*4}),m);
    // piping along the two sides (below the slit) and the hem
    if(edge){ const w=.007, vs=slit?Math.max(0,(y0-slit)/(y0-y1)):0; for(const s of [0,1]) add(sheet(2,nv,(u,v)=>pt(s?1-u*w/.16:u*w/.16,vs+(1-vs)*v,typeof e==='function'?y=>e(y)+.0045:e+.0045),{}),edge,.003); add(sheet(na,2,(u,v)=>pt(u,1-v*w/(y0-y1),typeof e==='function'?y=>e(y)+.0045:e+.0045),{}),edge,.003); } };
  const top=o.pat?printed(o.pat):cloth(o.top), low=o.lowpat?printed(o.lowpat):cloth(o.low,1,.92), dk=o.pat?printed(o.pat,.84):cloth(o.top,.84);

  // ---- the trousers: hips, two legs with a break over the shoe
  // the thigh is slimmer in front where an untucked top hangs over it, so a step does not push it through the cloth
  const uz=tuck||robe||o.long?[1,1,0]:[.86,.72,.012];
  const TH=trunkOf(o,{fold:.35,ease:.2}), hips=()=>{ const TT=TH, v3=new THREE.Vector3(), up=o.belt?.945:o.up||.865; sew(sheet(26,7,(u,v)=>{ const a=u*Pi*2, y=.795+(up-.795)*Math.max(0,(v-.25)/.75), k=v<.25?Math.sin(v/.25*Pi/2):1; v3.copy(TT.at(Math.max(.8,y),a,(o.belt?-.002:-.011)-.014*(1-sst(y,.8,.91)))); v3.x*=.25+.75*k; v3.z*=.2+.8*k; v3.y=v<.25?.77+.025*(1-Math.cos(v/.25*Pi/2))+.0*k:y; return v3; },{round:true,ru:3}),low,R); };
  if(o.bareleg||o.shorts) for(let i=0;i<2;i++){ sew(limb([[-.495,.001,.001],[-.485,.032,.032],[-.44,.046,.048],[-.25,.054,.062],[-.05,.06,.072],[.03,.052,.062],[.06,.001,.001]],14,16),G.skin,legs[i]); sew(limb([[-.43,.001,.001],[-.42,.026,.03],[-.32,.031,.035],[-.15,.043,.05],[-.02,.043,.045],[.05,.001,.001]],14,16),G.skin,knees[i]); npcShoe({...o,bare:1,pump:o.shorts?0xf2f0ea:G.skin.color.getHex()},i,sew,cloth,plain,ankles[i],knees[i]); }
  if(o.shorts){ hips(); const k=(o.wide?1.08:1)*(o.kid?.95:1); for(let i=0;i<2;i++){ const s=i?1:-1; sew(limb([[-.375,.001,.001,s*.004],[-.374,.07*k,.076*k,s*.004],[-.365,.08*k,.087*k,s*.004],[-.2,.0765*k,.082*k,s*.002],[-.13,.075*k,.08*k*(uz[0]+1)/2,0,uz[2]/2],[-.06,.074*k,.078*k*uz[0],0,uz[2]],[.01,.068*k,.072*k*uz[1],0,uz[2]],[.05,.05*k,.052*k*uz[1],0,uz[2]],[.07,.001,.001]],14,16,(y,a)=>.0035*crease(a*3+y*14+i*2)*(1-sst(y,-.15,-.03))),low,legs[i]); if(o.side){ const v3=new THREE.Vector3(); sew(sheet(3,8,(u,v)=>v3.set(s*(.0845-.004*v+(u===0||u===1?0:.004)),-.36+.33*v,(u-.5)*.026),{cx:0}),cloth(o.side),legs[i]); } } }
  else if(!o.bareleg){ const lw=o.leg||1, wide=lw>1.1; hips();
  for(let i=0;i<2;i++){ const s=i?1:-1, ph=i*2.1+(o.h||1)*9, tk=Math.min(lw,1.05)*(o.wide?1.06:1)*(o.kid?.95:1), kn=.0585*(wide?lw*.98:1), hm=o.cuff?.047:o.boot?.05:wide?.064*lw:.0535, out=s*Math.max(0,(hm-.062))*.55;
    sew(limb([[-.505,.001,.001],[-.487,kn*.62,kn*.62,out*.3],[-.463,kn*.92,kn*.93,out*.3],[-.44,kn*1.025,kn*1.035,out*.3],[-.36,.062*tk*(wide?1.06:1),.066*tk,out*.2],[-.2,.069*tk,.073*tk],[-.13,.0705*tk,.0745*tk*(uz[0]+1)/2,0,uz[2]/2],[-.06,.072*tk,.076*tk*uz[0],0,uz[2]],[.01,.068*tk,.072*tk*uz[1],0,uz[2]],[.05,.05*tk,.052*tk*uz[1],0,uz[2]],[.07,.001,.001,0,uz[2]]],15,15,(y,a)=>{ const c=Math.cos(a), sd=Math.sin(a)*s;
      return .0032*crease(y*92+Math.sin(a+ph)*2)*sst(y,-.17,-.05)*(1-sst(y,.0,.04))*(.4+.6*Math.max(0,c))+.0026*crease(y*105+Math.cos(a*2+ph)*1.6)*(1-sst(y,-.38,-.28))*sst(y,-.44,-.41)*(c<0?1:.35)+.0018*crease(sd*3+y*17+ph); }),low,legs[i]);
    const bot=o.cuff?-.375:o.boot?-.26:-.418; sew(limb([[bot-.004,.001,.001,out],[bot,hm*.9,hm*.95,out,.004],[bot+.012,hm,hm*1.08,out,.004],[o.boot?-.2:-.3,o.boot?.0525:hm*.5+kn*.52,o.boot?.055:hm*.52+kn*.56,out*.8,.006],[o.boot?-.14:-.17,kn*.98,kn*1.07,out*.5,.008],[-.05,kn*1.0,kn*1.02,out*.3,.002],[.0,kn*.99,kn*1.01,out*.3],[.025,kn*.85,kn*.86,out*.3],[.046,.001,.001,out*.3]],17,15,(y,a)=>{ const c=Math.cos(a);
      return (o.cuff||o.boot?.0026:wide?.0034:.0046)*crease(y*98+Math.sin(a+ph)*1.9)*(1-sst(y,-.38,-.24))*sst(y,bot+.004,bot+.02)+.0032*crease(y*100+Math.cos(a+ph)*2)*sst(y,-.16,-.1)*(1-sst(y,-.06,-.02))*(c<0?1:.3)+.0014*crease(a*3+ph); }),low,knees[i]);
    if(o.cuff) sew(limb([[-.4,.001,.001,out,.004],[-.396,.04,.043,out,.004],[-.386,.043,.046,out,.004],[-.36,.0445,.048,out,.004],[-.35,.04,.043,out,.004],[-.348,.001,.001,out,.004]],7,16),cloth(o.low,.86),knees[i]);
    if(o.side){ const v3=new THREE.Vector3(), sm=cloth(o.side); for(const [g,y0,y1,r0,r1] of [[legs[i],-.42,.0,.061,.077],[knees[i],-.385,-.02,.0545,.059]]) sew(sheet(3,8,(u,v)=>v3.set(s*(r0+(r1-r0)*v+(u===0||u===1?.0:.0045)),y0+(y1-y0)*v,(u-.5)*.026),{cx:0}),sm,g); }
    npcShoe(o,i,sew,cloth,plain,ankles[i],knees[i]); } }
  // ---- the top itself
  const neckY=o.crew||o.sleeveless?1.418:1.424, chestIn=o.blazer||o.puffer||o.cardi!=null; let shellGap=null; const topE=y=>.005*(1-sst(y,.8,.98));
  if(chestIn){ // an open jacket or vest over a shirt: only the strip of shirt that shows is made
    patch(o.cardi!=null?(o.inpat?printed(o.inpat):cloth(o.cardi)):cloth(o.blazer||o.top),.8,1.428,-.95,.95,-.004,14,12,{plainly:false}); if(o.puffer) stand(cloth(o.top,.95),.034,.058,.05);
    else { const v3=new THREE.Vector3(), cm=cloth(o.cardi??o.blazer,.96); sew(sheet(24,6,(u,v)=>{ const a=u*Pi*2, b=v*Pi*2; return v3.set(Math.sin(a)*(.055+Math.cos(b)*.006),1.427+Math.sin(b)*.008-.008*Math.cos(a),-Math.cos(a)*(.053+Math.cos(b)*.006)); },{round:true}),cm); } }
  if(o.blazer){ const gap=y=>y>1.02?.1+.33*sst(y,1.0,1.38):.1+.1*(1-sst(y,.77,.96)); shellGap=gap; patch(top,hem,1.426,gap,y=>Pi*2-gap(y),.012,28,36,{tk:.011});
    // lapels, folded back from the opening; the collar behind the neck; flap pockets; a button
    for(const s of [-1,1]){ patch(dk,1.0,1.405,y=>s*(gap(y)-.015),y=>s*(gap(y)+.03+.33*sst(y,1.0,1.3)*(1-.72*sst(y,1.335,1.4))),.0175,16,5,{tk:.005}); patch(dk,.885,.92,s*.62,s*1.08,.0165,4,8,{tk:.004}); }
    patch(cloth(o.top,.78),a=>1.4-.01*Math.cos(a),1.436,.5,Pi*2-.5,.015,6,22,{tk:.008}); dot(plain(col(o.top,.5)),1.0,.115,.015,.008); patch(dk,1.2,1.212,-.75,-.5,.0155,3,5,{tk:.003}); }
  else if(o.puffer){ const pm=cloth(o.puffer,1,.62), gap=y=>.17+.16*sst(y,1.25,1.42); patch(pm,.79,1.422,gap,y=>Pi*2-gap(y),.013,48,32,{tk:.02,bulge:(y,a)=>.016*Math.pow(Math.abs(Math.sin((y-.79)/.0905*Pi)),.55)*(1-.6*sst(y,1.36,1.42))+.0015*Math.sin(a*17+y*40)});
    { const v3=new THREE.Vector3(); sew(sheet(26,8,(u,v)=>{ const a=.42+(Pi*2-.84)*u, b=v*Pi*2; return v3.set(Math.sin(a)*(.07+Math.cos(b)*.013),1.432+Math.sin(b)*.024-.014*Math.cos(a),-Math.cos(a)*(.067+Math.cos(b)*.013)+.004); },{ru:1.5}),pm); }
    for(const s of [-1,1]) strip(plain(0x2d2430,.5),v=>[.8+.59*v,s*(gap(.8+.59*v)+.012)],.01,.016,18); }
  else if(o.cardi!=null){ // worn open: a cardigan (rib: a band of ribbing down the front and round the hem), a light jacket, an open shirt
    const gap=y=>.13+.2*sst(y,1.12,1.4)+.05*(1-sst(y,.8,.95)); patch(top,hem,1.426,gap,y=>Pi*2-gap(y),.011,26,36,{tk:.01}); const bd=o.rib?cloth(o.top,.86):dk;
    for(const s of [-1,1]) patch(bd,hem+.002,1.41,y=>s*(gap(y)-.012),y=>s*(gap(y)+.085),.0145,18,4,{tk:.004}); if(o.rib) patch(bd,hem-.003,hem+.045,gap,y=>Pi*2-gap(y),.0125,4,36,{tk:.006});
    patch(bd,a=>1.402-.01*Math.cos(a),1.434,.42,Pi*2-.42,.013,6,22,{tk:.007}); if(o.rib) for(let i=0;i<4;i++) dot(plain(col(o.top,.5)),1.22-i*.1,gap(1.22-i*.1)+.036,.016,.0065);
    if(!o.rib) for(const s of [-1,1]) patch(dk,.9,.985,s*.6,s*1.05,.0145,5,8,{tk:.004}); }
  else ring(top,hem,neckY,topE,32,robe?44:38,{tk:robe?0:.012});
  if(sk){ const sm=robe?top:sk.pat?printed(sk.pat):cloth(sk.c), y0=sk.y0||.945, e=robe?y=>.005*(1-sst(y,.8,.98)):.006, TT=robe?T:trunkOf(o,{fold:.7,ease:.1,flare:sk.flare??.16}), ed=sk.edge?cloth(sk.edge):null;
    if(sk.slit) for(const m of [0,Pi]) drape(sm,y0,sk.to,m-Pi/2,m+Pi/2,e,22,24,{slit:sk.slit,TT,edge:ed}); else drape(sm,y0,sk.to,-Pi,Pi,e,sk.pleat?104:44,22,{TT,pleat:sk.pleat});
    if(!robe) ring(cloth(sk.c,.88),y0-.028,y0+.012,.0085,4,36,{plainly:true,tk:.005}); }
  // a shirt: the placket with its buttons, and a collar folded down; what is under a jacket shows only the collar
  if(o.collar!=null){ const own=o.collar===1, cm=own?(o.pat?dk:cloth(o.top,.97)):cloth(o.collar,.97), v3=new THREE.Vector3(), under=o.vest!=null&&!o.vlong; if(!o.hijab){ stand(own?dk:cloth(o.collar,.9),.034,.058,.049,.12);
      // each half falls from the top of the band onto the shoulders and comes to a point in front
      for(const s of [-1,1]) sew(sheet(16,6,(u,v)=>{ const a=.1+(Pi-.1)*u, pt=Math.exp(-u*6)*.028, t=at(1.402-pt+.009*sst(u,0,.4),s*(a+Math.exp(-u*6)*.12*v),.0085+(chestIn?.008:0)), k=Math.sin(v*Pi)*.007, tx=s*Math.sin(a)*(.051+k), ty=1.444-.011*Math.cos(a)+k*.4, tz=-Math.cos(a)*(.049+k); return v3.set(tx+(t.x-tx)*v,ty+(t.y-ty)*v,tz+(t.z-tz)*v); },{ru:1.2,rv:.3}),cm); }
    if(!chestIn){ const lo=o.bib?1.3:o.overall?1.27:under?1.18:o.apron?1.0:tuck?.96:hem+.004, hi=o.hijab?1.25:1.4, bm=plain(o.btn??0xf0ece0,.4); if(o.pat) strip(cloth(o.top,.7),v=>[lo+(hi-lo)*v,.1],.004,.0045,20); else patch(dk,lo,hi,-.085,.085,.0085,18,3,{tk:.003});
      for(let y=1.345;y>lo+.012;y-=.088) if(y<hi) dot(bm,y,0,.0095,.0052); } }
  if(o.roll) { stand(cloth(o.top,.95),.055,.062,.052,0,.004); }
  // laid over left on right (the living): the edge comes down from the left of the neck to the right hip; a second edge shows under it at the neck
  if(o.wrap!=null){ const wm=cloth(o.wrap), v3=new THREE.Vector3(), lo=robe?(o.fem?1.1:.985):Math.max(hem+.03,.86), pth=v=>[1.418-(1.418-lo)*v,-.62+1.62*Math.pow(v,.64)]; patch(G.skin,1.325,1.425,y=>-.5*sst(y,1.3,1.42),y=>.5*sst(y,1.3,1.42),.0065,8,8,{tk:.002,plainly:true});
    strip(wm,v=>[1.418-.12*v,.62-.68*v],.036,.0085,14); strip(wm,pth,.036,.0125,26); patch(wm,a=>1.4105-.006*Math.cos(a),1.436,.62,Pi*2-.62,.008,6,20,{tk:.004}); }
  if(o.obi){ const w=o.fem?.075:.045, y=o.fem?1.03:.94; ring(cloth(o.obi),y-w,y+w,.011,8,38,{tk:.008,plainly:true}); if(o.fem){ const v=at(y,Pi,.035).clone(), bm=cloth(o.obi,.9); for(const s of [-1,1]){ const g=new THREE.SphereGeometry(1,12,8); g.scale(.062,.04,.016); put(g,bm,s*.05,v.y+.01,v.z,F,0,0,s*.2); } const k=new THREE.SphereGeometry(.022,10,8); put(k,bm,0,v.y+.01,v.z+.008); } }
  if(o.wrap!=null&&!robe) for(const s of [0,1]) strip(cloth(o.wrap),v=>[.93-.12*v,.95+s*.13+.05*v],.012,.014,6);
  // a sleeveless layer over the rest: a waistcoat (V), a long one, a fisherman's vest with its pockets, a knitted one drawn over the head (shut)
  if(o.vest!=null){ const vm=cloth(o.vest), vd=cloth(o.vest,.82), vh=o.vhem||.82, ge=o.vshut?(y=>.0+.36*sst(y,1.23,1.41)):(y=>(o.vlong?.16:.02)+.36*sst(y,o.vlong?1.1:1.17,1.4)); if(!o.vlong) patch(vm,vh,1.42,y=>ge(y),y=>Pi*2-ge(y),.012,24,38,{tk:.008});
    else { patch(vm,.93,1.42,y=>ge(y),y=>Pi*2-ge(y),.012,22,38,{tk:.006}); drape(vm,.94,vh,Pi-1.64,Pi+1.64,.013,20,12,{slit:.9}); for(const s of [-1,1]) drape(vm,.94,vh,s<0?-1.62:.17,s<0?-.17:1.62,.015,10,12,{slit:.9}); }
    for(const s of [-1,1]) strip(vd,v=>{ const y0=o.vlong?.94:o.vshut?1.215:vh, y=y0+(1.41-y0)*v; return [y,s*(ge(y)+.02)]; },o.vshut?.018:.012,.0155,22); if(o.vshut) ring(vd,vh-.002,vh+.045,.0135,4,38,{tk:.005}); else if(!o.vlong) for(let i=0;i<4;i++) dot(plain(col(o.vest,.5)),1.14-i*.08,.0,.016,.0065);
    if(o.vpock) for(const s of [-1,1]) for(const [y0,y1,a0,a1] of [[.88,.99,.32,1.05],[1.16,1.25,.42,.92]]){ patch(vd,y0,y1,s*a0,s*a1,.02,6,8,{tk:.008}); patch(vm,y1-.022,y1+.006,s*(a0-.03),s*(a1+.03),.0235,4,8,{tk:.004}); } }
  // dungarees: a bib and straps of the same stuff as the trousers
  if(o.overall){ ring(low,.84,.985,.0075,7,38,{tk:.008}); patch(low,.97,1.255,y=>-.98+.42*sst(y,1.0,1.24),y=>.98-.42*sst(y,1.0,1.24),.0085,14,16); patch(low,.97,1.17,y=>Pi-1.0+.62*sst(y,.98,1.17),y=>Pi+1.0-.62*sst(y,.98,1.17),.0085,10,16); const lk=cloth(o.low,.8); patch(lk,1.09,1.2,-.4,.4,.0125,6,10,{tk:.004});
    for(const s of [-1,1]){ strip(low,v=>[1.24+.18*v,s*(.5+.25*v+.5*v*v)],.026,.0095,10); strip(low,v=>[1.42-.27*v,s*(Pi-.75+.5*v)],.026,.0095,10); dot(plain(0xb89a58,.35,.6),1.235,s*.5,.016,.0085); } }
  // the front laid over to the right, piped, with a knot at the neck and one under the arm
  if(o.lap){ const lm=cloth(o.lap); strip(lm,v=>[1.405-.155*Math.pow(v,1.5),.02+1.3*v],.008,.0045,22); stand(cloth(o.top,.97),.042,.056,.05,.09); { const v3=new THREE.Vector3(); sew(sheet(26,6,(u,v)=>{ const a=.09+(Pi*2-.18)*u, b=v*Pi*2; return v3.set(Math.sin(a)*(.0505+Math.cos(b)*.0028),1.4455+Math.sin(b)*.0028-.012*Math.cos(a)*.6,-Math.cos(a)*(.048+Math.cos(b)*.0028)); }),lm); } for(const [y,a] of [[1.398,.1],[1.335,.72],[1.262,1.2]]) dot(lm,y,a,.007,.0055); }
  if(o.long){ // the lower half of a long top: two halves slit at the sides, each hanging from the hips
    for(const m of [0,Pi]) drape(top,.895,.5,m-1.66,m+1.66,m?.006:.009,22,14,{slit:.86}); }
  if(o.belt){ const bm=plain(o.belt||0x2f2620,.55), y=.935; ring(bm,y-.018,y+.018,.003,4,36,{plainly:true,tk:.006}); patch(plain(0xb8a676,.35,.6),y-.015,y+.015,-.12,.12,.008,3,4,{plainly:true}); }
  if(blouse) ring(cloth(o.top,.82),.795,.842,.001,6,88,{tk:.008,bulge:(y,a)=>.0012*Math.sin(a*44)});
  if(o.crew||o.loose||(!chestIn&&!o.hood&&!o.track&&!o.chef&&!o.tang&&!o.hijab&&!o.lap&&o.wrap==null&&o.collar==null&&!o.roll)) { const v3=new THREE.Vector3(); sew(sheet(26,7,(u,v)=>{ const a=u*Pi*2, b=v*Pi*2, t=at(1.423-.005*Math.max(0,Math.cos(a)),a,.0025); return v3.set(t.x+Math.sin(a)*Math.cos(b)*.0045,t.y+Math.sin(b)*.0065,t.z-Math.cos(a)*Math.cos(b)*.0045); },{round:true}),dk); }
  if(o.chef){ stand(cloth(o.top,.95),.034,.06,.053,.1); strip(cloth(o.top,.8),v=>[.82+.57*v,.62-.1*v],.008,.0035,20); for(const a of [-.42,.42]) for(const y of [1.08,1.17,1.26,1.34]) dot(plain(0x23272e,.4),y,a,.004,.0075); }
  if(o.tang){ stand(cloth(o.top,.86),.032,.058,.052,.12); strip(cloth(o.top,.7),v=>[.81+.6*v,0],.007,.002,20); for(let i=0;i<5;i++) strip(cloth(o.top,.6),v=>[1.38-i*.115,-.2+.4*v],.011,.007,6); }
  if(o.track){ stand(cloth(o.top,.8),.042,.062,.056,.1); ring(cloth(o.track),1.205,1.25,.0035,4,44,{tk:.006}); strip(plain(0x9fb2c6,.4),v=>[.81+.6*v,0],.006,.0055,22); }
  if(o.hood){ const hm=cloth(o.top,.92), v3=new THREE.Vector3(); // a hood lying down: thick behind the neck, thin where it crosses in front
    sew(sheet(28,12,(u,v)=>{ const a=u*Pi*2, b=v*Pi*2, k=.5-.5*Math.cos(a), r=.013+.03*k*k, d=.052+.012*k+.03*k*k; return v3.set(Math.sin(a)*(d+.014+Math.cos(b)*r),1.418-.022*(1-k)-.02*k*k+Math.sin(b)*r*(.9+.35*k),-Math.cos(a)*(d+Math.cos(b)*r)); },{round:true,ru:2}),hm);
    sew(sheet(16,10,(u,v)=>{ const a=(u-.5)*2.6, t=Math.sin(v*Pi), y=1.41-.15*v*(1-.25*Math.abs(u-.5)*2), q=at(y,Pi+a*.62*(1-.45*v),.004+.034*t*Math.cos(a*.6)); return v3.copy(q); },{ru:1}),hm);
    patch(cloth(o.top,.88),.875,1.02,y=>-.95+.5*sst(y,.93,1.02),y=>.95-.5*sst(y,.93,1.02),.009,10,14); for(const s of [-1,1]) strip(plain(0xf2f0ea),v=>[1.385-.13*v,s*(.3-.06*v)],.006,.009,6); }
  if(o.bib){ const bm=cloth(o.bib), bd=cloth(o.bib,.8); patch(bm,.93,1.29,y=>-.95+.38*sst(y,1.02,1.27),y=>.95-.38*sst(y,1.02,1.27),.0085,16,16); if(sk) drape(bm,.94,.5,-1.25,1.25,.018,20,16,{TT:trunkOf(o,{fold:.7,ease:.1,flare:Math.max(.14,robe?sk.flare+.02:sk.flare||0)})}); else drape(bm,.94,.5,-1.25,1.25,.018,20,16);
    ring(bd,.93,.952,.013,4,34,{tk:.006}); for(const s of [-1,1]) strip(bm,v=>[1.28+.135*v,s*(.5+.35*v+.5*v*v)],.02,.009,8); if(!sk) drape(bd,.74,.62,.2,.95,.0225,8,6);
    for(const s of [-1,1]){ const v=at(.94,Pi,.02).clone(); const g=new THREE.SphereGeometry(1,10,8); g.scale(.036,.017,.008); put(g,bd,s*.032,v.y+.004,v.z,F,0,0,s*.25); const t=new THREE.BoxGeometry(.014,.17,.004); put(t,bd,s*.018,v.y-.09,v.z+.004,F,-.06,0,s*.1); } }
  if(o.apron){ const am=cloth(o.apron), ad=cloth(o.apron,.8); ring(ad,.945,.985,.01,4,34,{tk:.006}); if(sk) drape(am,.94,.5,-1.2,1.2,.016,20,16,{TT:trunkOf(o,{fold:.7,ease:.1,flare:Math.max(.08,robe?sk.flare+.02:sk.flare||0)})}); else drape(am,.94,.47,-1.2,1.2,.017,20,16); ring(am,.885,.95,.01,5,34,{tk:.006}); const v=at(.96,.35,.02).clone(); put(new THREE.BoxGeometry(.012,.15,.004),ad,v.x,v.y-.07,v.z-.003,F,0,-.3,.12); put(new THREE.BoxGeometry(.012,.12,.004),ad,v.x+.02,v.y-.055,v.z-.001,F,0,-.3,-.1);
    if(!sk){ const c=at(1.0,1.45,.02).clone(); put(new THREE.BoxGeometry(.05,.15,.012),cloth(0xf1ede2),c.x+.004,.85,c.z-.02,F,0,-1.35,.05); } }
  if(o.waistcloth){ const wm=cloth(o.waistcloth); ring(wm,.9,1.0,.014,10,36,{tk:.012,bulge:(y,a)=>.0055*crease(y*150+Math.sin(a*2)*1.7)}); const v=at(.95,-.75,.024).clone(); { const g=new THREE.SphereGeometry(.024,10,8); g.scale(1.1,.9,.7); put(g,wm,v.x,v.y,v.z); } for(const k of [0,1]) patch(wm,.74+k*.045,.95,-.86+k*.12,-.7+k*.12,.022,8,5); }
  if(o.strap){ const pm=cloth(o.strap); strip(pm,v=>[1.4-.56*v,-.95+2.15*v-.25*Math.sin(v*Pi)],.015,.007,22); strip(pm,v=>[1.4-.56*v,Pi+.95-2.0*v],.015,.007,22); const v=at(.8,1.2,.018).clone(); put(new THREE.BoxGeometry(.075,.145,.014),plain(0x23262c,.4),v.x,.79,v.z,F,0,-1.1,.04); }
  if(o.hijab){ const h=new THREE.SphereGeometry(.122,18,12,0,Math.PI*2,0,2.1); h.rotateX(Math.PI/2); h.translate(0,.01,.01); sew(h,cloth(o.hijab),G.head); }
  if(o.hijab) { const hm=cloth(o.hijab), v3=new THREE.Vector3(); // the scarf goes over the collarbones and hangs in front, clear of the shoulders
    sew(sheet(40,16,(u,v)=>{ const a=u*Pi*2, c=Math.cos(a), lo=1.375-.125*Math.pow(Math.max(0,c),1.3)-.1*Math.pow(Math.max(0,-c),1.3), y=lo+(1.418-lo)*Math.min(1,v/.72), t=at(y,a,(o.cardi!=null?.024:.012)+.004*crease(a*5+y*24)+(v===0?-.009:0)), k=Math.max(0,(v-.72)/.28); return v3.set(t.x+(Math.sin(a)*.094-t.x)*k,t.y+(1.492-t.y)*k,t.z+(-c*.086+.006-t.z)*k); },{round:true,ru:3}),hm); }

  // ---- arms and sleeves
  const thick=(o.wide?1.12:o.fem?.9:1)*(o.kid?.92:1), sl=(o.blazer||o.hood||o.track?.0035:0);
  for(let i=0;i<2;i++){ const s=i?1:-1, A=arms[i], E=elbows[i], ph=i*1.9+(o.h||1)*7, skin=G.skin, lift=o.blazer?.01:0, short=o.short||o.sleeveless||o.wsleeve;
    const r=k=>k*thick+sl; const wr=(y,a,c0,c1,n)=>.0036*crease(y*n+Math.sin(a+ph)*2)*sst(y,c0,c0+.03)*(1-sst(y,c1-.05,c1));
    if(short){ sew(limb([[-.288,.001,.001],[-.276,.022*thick,.022*thick],[-.262,.033*thick,.033*thick],[-.248,.0375*thick,.037*thick],[-.19,.0395*thick,.041*thick],[-.12,.0435*thick,.0475*thick,0,-.002],[-.05,.0455*thick,.0475*thick,s*.002],[-.02,.0435*thick,.046*thick],[.004,.031*thick,.037*thick],[.016,.001,.001]],13,14),skin,A);
      sew(limb([[-.262,.001,.001],[-.255,.024*thick,.021*thick],[-.22,.0265*thick,.0235*thick],[-.14,.0335*thick,.0315*thick,0,.001],[-.07,.0385*thick,.0372*thick,0,.002],[-.0,.0362*thick,.0357*thick],[.018,.029*thick,.029*thick],[.03,.001,.001]],13,14),skin,E); }
    if(o.wsleeve){ // wide and straight, open below: a 浴衣, a 作務衣
      const v3=new THREE.Vector3(), sq=o.wsleeve, tube=(p,y0,y1,w0,w1,d0,d1,cap)=>sew(sheet(22,10,(u,v)=>{ const a=u*Pi*2, y=y0+(y1-y0)*v, k=cap&&v<.2?Math.sqrt(Math.max(0,1-(1-v/.2)**2)):1, w=(w0+(w1-w0)*v)*k, d=(d0+(d1-d0)*v)*k, e=.003*crease(a*3+y*22+ph); return v3.set(Math.sin(a)*(w+e)+s*.002,y,-Math.cos(a)*(d+e)+(d-w)*.25); },{round:true,ru:1.4,rv:1.4}),top,p);
      tube(A,.028,-.262,.052,.056,.056,.06*sq,1); tube(E,.012,-.125,.054,.052,.058*sq,.064*sq); }
    else if(o.short){ const v3=new THREE.Vector3(), L=o.chef?-.21:o.short>1?-.125:-.175; sew(sheet(18,16,(u,v)=>{ const a=u*Pi*2, t=Math.min(1,v/.9), y=.02+(L-.02)*t, k=y>-.024?Math.sqrt(Math.max(0,1-((y+.024)/.044)**2)):1, q=v>.93?.75:1, e=y<-.02?.0034*crease(y*70+Math.sin(a+ph)*2.2)*(1-sst(y,-.05,-.02)):0, w=(.0475*thick+.012*sst(-y,.0,.17)+e)*k*q; return v3.set(Math.sin(a)*w+s*.001,y,-Math.cos(a)*w*1.04); },{round:true,ru:1.2,rv:1.4}),top,A); }
    else if(!short){ sew(limb([[-.297,.001,.001],[-.283,r(.025),r(.025)],[-.265,r(.038),r(.038)],[-.25,r(.0425),r(.0425)],[-.19,r(.0425),r(.0435)],[-.1,r(.0455),r(.0485)],[-.04,r(.0475),r(.05)],[-.015+lift,r(.0455),r(.048)],[.005+lift,r(.034),r(.039)],[.018+lift,.001,.001]],17,14,(y,a)=>wr(y,a,-.235,-.1,104)+.0045*crease(a*2+y*52+ph)*sst(y,-.14,-.08)*(1-sst(y,-.03,.0))),top,A);
      const end=o.rolled?-.085:-.222, cw=o.rolled?.043:blouse?.033:o.blazer?.0385:.0365; sew(limb([[end-.003,.001,.001],[end,r(cw)*.86,r(cw)*.86],[end+.009,r(cw),r(cw)],[end*.62,r(cw*.35+.0265),r(cw*.35+.0265)],[-.05,r(.0425),r(.043)],[-.0,r(.0415),r(.0415)],[.018,r(.035),r(.035)],[.034,.001,.001]],o.rolled?10:18,14,(y,a)=>wr(y,a,-.1,-.01,112)*.85+(o.rolled?0:.003*crease(y*118+Math.sin(a+ph*2)*1.8)*(1-sst(y,-.19,-.12))*sst(y,end+.004,end+.02))),top,E);
      if(o.rolled){ const h=o.rolled?.05:0; sew(limb([[-.112,.001,.001],[-.109,r(.041),r(.041)],[-.1,r(.0475),r(.0475)],[-.078,r(.0485),r(.0485)],[-.066,r(.042),r(.042)],[-.063,.001,.001]],8,16),dk,E); sew(limb([[-.262,.001,.001],[-.255,.022,.02],[-.22,.0245,.0225],[-.14,.031,.0295],[-.07,.035,.0345],[-.05,.001,.001]],9,14),skin,E); }
      if(blouse) sew(limb([[-.242,.001,.001],[-.239,.026*thick,.026*thick],[-.232,.0325*thick,.0325*thick],[-.212,.0345*thick,.0345*thick],[-.204,.03,.03],[-.202,.001,.001]],7,16),cloth(o.top,.82),E); }
    if(o.sunsleeve) sew(limb([[-.243,.001,.001],[-.24,.0265,.0255],[-.22,.031*thick,.028*thick],[-.14,.0365*thick,.0345*thick],[-.06,.0425*thick,.041*thick],[-.0,.0415*thick,.0405*thick],[.03,.028,.028],[.041,.001,.001]],14,14,(y,a)=>.0016*crease(y*150+Math.sin(a+ph)*2)),cloth(o.sunsleeve),E);
    if(o.side){ const v3=new THREE.Vector3(), sm=cloth(o.side); for(const [g,y0,y1,r0,r1] of [[A,-.25,.01,r(.0425),r(.049)],[E,-.2,-.01,r(.036),r(.0435)]]) sew(sheet(3,8,(u,v)=>v3.set(s*(r0+(r1-r0)*v+(u===0||u===1?0:.0055)),y0+(y1-y0)*v,(u-.5)*.024),{cx:0}),sm,g); }
    if(o.watch&&!i){ const k=o.short?.025:.031; sew(limb([[-.228,.001,.001],[-.2275,k,k*.95],[-.2,k,k*.95],[-.1995,.001,.001]],6,16),plain(o.watch,.5),E); put(new THREE.BoxGeometry(.01,.03,.029),plain(0x101216,.25),-k-.003,-.214,0,E); } }
  // ---- sew together what hangs on the same joint in the same stuff
  const out=[]; for(const [p,by] of pile) for(const [m,L] of by){ const k=new THREE.Mesh(L.length>1?sewn(L):L[0],m); k.castShadow=true; p.add(k); out.push(k); }
  const shoes=out.filter(k=>ankles.includes(k.parent)||(o.boot&&knees.includes(k.parent)&&k.material!==low));
  for(const [m,L] of hang){ const n=L.reduce((a,q)=>a+q.g.attributes.position.count,0), qe=new Float32Array(n), qs=new Float32Array(n), qp=new Int8Array(n); /* the piece: 1 in front or all round, 2 an apron, −1 behind */ let v=0; for(const q of L){ const c=q.g.attributes.position.count; qe.fill(q.e,v,v+c); qs.fill(q.slit,v,v+c); qp.fill(q.side,v,v+c); v+=c; }
    const geo=L.length>1?sewn(L.map(q=>q.g)):L[0].g, k=new THREE.Mesh(geo,m); k.castShadow=true; k.frustumCulled=false; R.add(k); out.push(k); skirts.push({geo,rest:geo.attributes.position.array.slice(),qe,qs,qp,r:o.bareleg||o.shorts?.057:Math.max(.062,.066*(o.leg||1))}); }
  return {out,shoes,skirts,bust:o.bust||0,front:T.front(1.2)+(o.blazer||o.puffer||o.cardi!=null||o.vest!=null||o.obi?.02:.006)}; }
function sewn(L){ let n=0, c=0; for(const g of L){ n+=g.attributes.position.count; c+=g.index.count; } const P=new Float32Array(n*3), N=new Float32Array(n*3), U=new Float32Array(n*2), I=new Uint16Array(c); let v=0, i=0;
  for(const g of L){ P.set(g.attributes.position.array,v*3); N.set(g.attributes.normal.array,v*3); U.set(g.attributes.uv.array,v*2); const a=g.index.array; for(let k=0;k<a.length;k++) I[i+k]=a[k]+v; i+=a.length; v+=g.attributes.position.count; g.dispose(); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setIndex(new THREE.BufferAttribute(I,1)); return g; }

// ---- a shoe: a rounded sole and an upper over it; boots go up the shin
function npcShoe(o,i,sew,cloth,plain,an,kn){ const V=new THREE.Vector3(), s=i?1:-1, up=plain(o.shoe||0x2a2420,.7), so=plain(o.sole||new THREE.Color(o.shoe||0x2a2420).multiplyScalar(.6),.8), k=o.boot?1.08:1;
  // half width along the foot, 0 the heel … 1 the toe
  const wd=t=>k*Math.pow(Math.max(0,1-Math.pow(Math.abs(t*2-1),3.4)),.5)*(.035+.0095*sst(t,.3,.72)), z=t=>.06-.226*t*k, bend=t=>-s*.006*sst(t,.45,1), toe=t=>.007*sst(t,.78,1);
  const loop=(u)=>{ const a=u*Math.PI*2, t=.5-.5*Math.cos(a); return [t,Math.sign(Math.sin(a))||1]; };
  sew(sheet(28,4,(u,v)=>{ const [t,q]=loop(u), e=v===0||v===1?0:1.05; return V.set((v===0||v===1?(v?0:.0):1)*q*(wd(t)*1.06+.0025*Math.min(1,wd(t)*90))*e+bend(t),-.046+toe(t)+(v>.5?.017:0),z(t)-(t>.5?.003:-.003)*e); },{round:true}),so,an);
  const h=t=>.022+.034*(1-sst(t,.2,.74)); 
  sew(sheet(24,10,(u,v)=>{ const [t,q]=loop(u), a=v*Math.PI/2, tt=.5+(t-.5)*(1-.1*v); return V.set(q*wd(t)*Math.pow(Math.cos(a),.62)*(v===1?0:1)+bend(tt),-.032+toe(tt)*(1-v)+h(tt)*Math.pow(Math.sin(a),.8),z(tt)); },{round:true,up:1}),up,an);
  if(!o.boot){ sew(limb([[-.02,.001,.001,0,.012],[-.018,.033,.038,0,.012],[.012,.031,.035,0,.013],[.03,.029,.032,0,.012],[.034,.001,.001,0,.01]],6,14),o.pump?plain(new THREE.Color(o.pump),.7):plain(o.fem||o.kid?0xe9e6df:0x3a3a3e,.95),an);
    if(!o.bare) for(let j=0;j<3;j++){ const t=.4+j*.085; const g=new THREE.BoxGeometry(.03-.002*j,.004,.007); g.rotateX(.42); g.translate(bend(t),-.031+h(t)+.001,z(t)); sew(g,so,an); } }
  else sew(limb([[-.425,.001,.001],[-.42,.046,.052,0,.006],[-.36,.0475,.053,0,.008],[-.27,.0585,.063,0,.008],[-.185,.067,.072,0,.008],[-.176,.061,.066,0,.008],[-.174,.001,.001,0,.008]],12,18,(y,a)=>.002*crease(y*90+Math.sin(a)*1.5)*(1-sst(y,-.34,-.27))),up,kn); }

// ---- the plain body under a towel, for the bath
// bare feet, for in bed
function npcFeet(o,G){ const out=[]; for(let i=0;i<2;i++) npcShoe({fem:o.fem,bare:1,shoe:G.skin.color,sole:G.skin.color},i,(g,m,p)=>{ const k=new THREE.Mesh(g,G.skin); k.visible=false; p.add(k); out.push(k); return k; },()=>0,()=>0,G.ankles[i],G.knees[i]); return out; }
function npcBare(o,G){ const T=trunkOf(o,{fold:0,ease:o.fem?.6:.3}), out=[], add=(g,p,m=G.skin)=>{ const k=new THREE.Mesh(g,m); p.add(k); out.push(k); return k; }, th=(o.wide?1.12:o.fem?.9:1)*(o.kid?.92:1), V=new THREE.Vector3();
  add(sheet(32,26,(u,v)=>V.copy(T.at(.77+.656*v,u*Math.PI*2,-.004,true)),{round:true}),G.F);
  for(let i=0;i<2;i++){ { add(limb([[-.288,.001,.001],[-.278,.024*th,.024*th],[-.25,.0365*th,.036*th],[-.12,.0425*th,.046*th],[-.02,.044*th,.046*th],[.025,.031*th,.034*th],[.038,.001,.001]],14,14),G.arms[i]);
      add(limb([[-.262,.001,.001],[-.255,.024*th,.021*th],[-.14,.0335*th,.0315*th],[-.06,.039*th,.0375*th],[.0,.0355*th,.0355*th],[.036,.001,.001]],12,14),G.elbows[i]); }
    add(limb([[-.495,.001,.001],[-.485,.032,.032],[-.44,.048,.05],[-.25,.062,.068],[-.05,.072,.08],[.03,.06,.07],[.06,.001,.001]],14,16),G.legs[i]); add(limb([[-.43,.001,.001],[-.42,.03,.034],[-.32,.036,.04],[-.15,.048,.054],[-.02,.046,.048],[.05,.001,.001]],14,16),G.knees[i]);
    npcShoe({fem:1,bare:1,shoe:G.skin.color,sole:G.skin.color},i,(g,m,p)=>add(g,p),()=>0,()=>0,G.ankles[i],G.knees[i]); }
  // the towel is always on: round the hips, or from under the arms
  const tm=new THREE.MeshStandardMaterial({color:0xf3efe6,roughness:.95,side:THREE.DoubleSide,normalMap:CLOTH_N()}); const wrap=(y0,y1,p,more=()=>0)=>add(sheet(36,16,(u,v)=>{ const a=u*Math.PI*2; return V.copy(T.at(y0+(y1-y0)*v,a,.014+more(y0+(y1-y0)*v)+.003*crease(a*6+y0*9+v*3),true)); },{round:true,ru:3}),p,tm); wrap(.84,o.fem||o.kid?1.29:.97,G.F);
  // its lower part hangs down while they stand (low), and lies round both thighs when they sit (lap, turned with the legs in npcMove)
  const low=out.low=new THREE.Group(), lap=out.lap=new THREE.Group(); G.F.add(low); { const k=wrap(.6,.945,low,y=>.004+.016*sst(.945-y,0,.06)), p=k.geometry.attributes.position, r=p.array.slice(); let was=''; k.frustumCulled=false;
    // each side of it goes with the thigh it lies on: the front with one that swings forward, the back with one that swings back
    low.swing=(a0,a1)=>{ const key=a0.toFixed(2)+a1.toFixed(2); if(key===was) return; was=key; for(let i=0;i<p.count;i++){ const x=r[i*3], y=r[i*3+1], z=r[i*3+2], a=a0+(a1-a0)*sst(x,-.07,.07), f=sst(-z/.1,-.5,.5); p.setZ(i,z-Math.sin(Math.max(0,a)*f+Math.min(0,a)*(1-f))*Math.max(0,.9-y)); } p.needsUpdate=true; k.geometry.computeVertexNormals(); }; } lap.position.y=.88; lap.visible=false; G.legs[0].parent.add(lap);
  add(limb([[-.31,.158,.088],[-.29,.162,.092],[-.12,.17,.1],[.0,.172,.112],[.06,.15,.1],[.075,.001,.001]],16,30,(y,a)=>.003*crease(a*5+y*14)),lap,tm);
  return out; }
// ---- a sun hat of plaited straw: the braid runs round and round from the middle of the crown to the edge of the brim.
// Worn down to the forehead; the crown is pinched in front, the brim bends down before and behind and up at the sides.
let _strawT=null; const STRAW_T=()=>{ if(_strawT) return _strawT; const W=256, H=64, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d'); let s=7; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  g.fillStyle='#a88a52'; g.fillRect(0,0,W,H); g.lineCap='round';
  for(let r=0;r<4;r++) for(let i=0;i<32;i++){ const x=i*8, y=r*16+8, k=R(); for(const d of [1,-1]){ if((i+(d>0?0:1))%2) continue; g.strokeStyle=`hsl(${40+R()*5},${38+R()*12}%,${64+k*13}%)`; g.lineWidth=5; for(const o of [-W,0,W]){ g.beginPath(); g.moveTo(x-5+o,y+5*d); g.lineTo(x+7+o,y-5*d); g.stroke(); } } }
  g.fillStyle='rgba(74,54,24,.5)'; for(let r=0;r<4;r++) g.fillRect(0,r*16,W,1.6);
  _strawT=new THREE.CanvasTexture(c); _strawT.wrapS=_strawT.wrapT=THREE.RepeatWrapping; _strawT.colorSpace=THREE.SRGBColorSpace; _strawT.anisotropy=8; return _strawT; };
function npcStraw(band){ const V=new THREE.Vector3(), g=new THREE.Group();
  // how far along the braid; half width, height
  const K=[[0,0,.166],[.12,.04,.167],[.24,.078,.158],[.33,.098,.136],[.42,.107,.1],[.5,.113,.066],[.54,.121,.056],[.62,.15,.053],[.8,.2,.047],[1,.252,.036]];
  const at=(a,t,e=0)=>{ const r=lerpK(K,t,1)+e, c=Math.cos(a), s=Math.sin(a), out=sst(t,.54,1), top=1-sst(t,.2,.46);
    const y=lerpK(K,t,2)-top*(.02*Math.exp(-((s*r/.026)**2))*sst(c*r,-.09,.05)+.004*c)+out*(-.013*c*c+.02*s*s+.004*Math.sin(a*3+.8)+.0025*Math.sin(a*7+2));
    return V.set(s*r*(1-.05*top*sst(c,.1,.9)),y,-c*r*1.1+.008); };
  const M=new THREE.MeshStandardMaterial({map:STRAW_T(),color:0xf0e2bd,roughness:.92,side:THREE.DoubleSide}), B=new THREE.MeshStandardMaterial({color:band,roughness:.85,side:THREE.DoubleSide});
  for(const [geo,m] of [[sheet(48,26,(u,v)=>at(u*Math.PI*2,v),{round:true,ru:7,rv:5,up:1}),M],
    [sheet(48,4,(u,v)=>at(u*Math.PI*2,.415+.095*v,.0035+.002*Math.sin(v*Math.PI)),{round:true}),B],
    [sheet(48,5,(u,v)=>{ const q=at(u*Math.PI*2,1), w=v*Math.PI*2; q.y+=.0035*Math.sin(w); const L=Math.hypot(q.x,q.z), k=1+.0045*Math.cos(w)/L; q.x*=k; q.z*=k; return q; },{ru:9,rv:.25}),M]]){ const k=new THREE.Mesh(geo,m); k.castShadow=k.receiveShadow=true; g.add(k); }
  g.rotation.x=.07; g.position.y=.006; return g; }
// {% endraw %}

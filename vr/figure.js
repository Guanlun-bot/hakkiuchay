/* 學鳩齋線上書齋：訪客人物（門口的預覽與宅內的第三人稱共用同一份）
   window.HK_FIGURE(THREE) → {build, tick, food, …}。扮相代號見 look.js。
   A figure faces −z, about 1.7 m tall, its feet at y 0. Joints: hips → knees → ankles, shoulders → elbows → hands with
   fingers; what is held hangs on a hand. build() makes one, tick() poses it every frame from a plain state object. */
window.HK_FIGURE=THREE=>{
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,k)=>a+(b-a)*k, TAU=Math.PI*2;
const ss=(x,a,b)=>{ const t=clamp((x-a)/(b-a),0,1); return t*t*(3-2*t); };
const Col=c=>new THREE.Color(c), shade=(c,k)=>Col(c).multiplyScalar(k), tint=(c,k)=>Col(c).lerp(Col(0xf4efe4),k);

/* ---------- hair: one closed shell from the crown down to a hairline drawn all the way round the head, so no gap can show.
   front/side/nape: how far down (radians from the crown) the hair comes; part, sweep: the parting; drop, from: long hair and
   where along the side it starts to fall */
const HAIRS={
  crew:{front:.92,side:1.42,nape:2.42,vol:.007}, part:{front:1,side:1.5,nape:2.5,vol:.02,part:.45,sweep:.2},
  curl:{front:1.12,side:1.55,nape:2.55,vol:.024,curl:1}, back:{front:.84,side:1.45,nape:2.5,vol:.015,lift:.012},
  bob:{front:1.16,side:1.6,nape:2.1,vol:.016,drop:.15,from:1.12,bang:1}, long:{front:.98,side:1.6,nape:2.1,vol:.014,drop:.33,from:1.2,part:0,sweep:.16},
  wavy:{front:.98,side:1.6,nape:2.1,vol:.02,drop:.27,from:1.15,part:.3,sweep:.18,wave:1}, pony:{front:.92,side:1.46,nape:2.55,vol:.01,pony:1,part:.3,sweep:.05},
  bun:{front:.9,side:1.44,nape:2.55,vol:.01,bun:1}};
let strandT=null; const strands=()=>{ if(strandT) return strandT; const c=document.createElement('canvas'); c.width=512; c.height=64; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,512,64); let s=7; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<420;i++){ g.fillStyle=`rgba(${R()<.6?'0,0,0':'255,255,255'},${.05+R()*.13})`; g.fillRect(R()*512,0,1+R()*2.4,64); } strandT=new THREE.CanvasTexture(c); strandT.wrapS=THREE.RepeatWrapping; strandT.colorSpace=THREE.SRGBColorSpace; return strandT; };
// under a hat the hair is pressed flat and its top is left off. over: how much further out long hair falls at the back, over a hood or a backpack
function hair(id,col,hat,over=0){ const o=HAIRS[id]||HAIRS.crew, G=new THREE.Group(), m=new THREE.MeshStandardMaterial({color:col,roughness:.62,map:strands(),side:THREE.DoubleSide}), R=.106, NA=72, NV=34, pos=[], uv=[], idx=[], vol=hat?Math.min(o.vol,.005):o.vol;
  const lim=a=>{ const b=Math.abs(a); let f=o.front; if(o.part!=null){ const d=a-o.part; f+=o.sweep*(1-Math.exp(-(d*d)/.12))-.05; } if(o.bang) f+=.03*Math.sin(a*26); if(id==='crew') f+=.02*Math.sin(a*19); if(o.curl) f+=.07*Math.sin(a*11);
    let t=lerp(f,o.side+.18,ss(b,.72,1.12)); t=lerp(t,o.side-.12,ss(b,1.28,1.5)); return lerp(t,o.nape-.16*(1-ss(b,2.1,2.8)),ss(b,1.68,2)); };
  for(let j=0;j<=NV;j++) for(let i=0;i<=NA;i++){ const a=-Math.PI+i/NA*TAU, b=Math.abs(a), v=j/NV, dk=o.drop?ss(b,o.from,o.from+.22):0, th=v*lim(a);
    let r=R+vol*Math.pow(Math.max(0,Math.cos(th*.72)),.6)*(1-Math.pow(v,5)*.75)+.0015;
    if(!hat){ if(o.lift) r+=o.lift*Math.exp(-((th-.6)**2)/.08)*Math.max(0,Math.cos(a)); if(o.curl) r+=.006*Math.sin(a*13+th*9)*Math.sin(th*15)*ss(v,.08,.3); if(o.part!=null) r-=.006*Math.exp(-((a-o.part)**2)/.004)*(1-v)*ss(v,.1,.3); }
    let rr=r*Math.sin(th), y=r*Math.cos(th), out=0;
    if(dk>0){ const rad=R+vol*.75, arc=rad*Math.PI/2, s=v*(arc+o.drop); let r1,y1; if(s<arc){ r1=rad*Math.sin(s/rad); y1=rad*Math.cos(s/rad); } else { const d=(s-arc)/o.drop; r1=rad+(id==='bob'?.006*Math.sin(d*Math.PI)-.012*d*d:-.004*d+.0024*d*d+.05*ss(d,.15,.62)*ss(b,1.9,2.5)); y1=arc-s; if(o.wave) r1+=.009*Math.sin(d*13+a*3)*d; }
      if(s>arc&&id!=='bob') out=over*ss(s-arc,0,.15)*ss(b,1.7,2.5)*dk; rr=lerp(rr,r1,dk); y=lerp(y,y1,dk); }
    pos.push(Math.sin(a)*rr,y+.006,-Math.cos(a)*rr*1.04+.006+out); uv.push(i/NA*2,v); }
  for(let j=0;j<NV;j++) for(let i=0;i<NA;i++){ const p=j*(NA+1)+i, q=p+NA+1; idx.push(p,q,p+1,p+1,q,q+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); const M=new THREE.Mesh(g,m); M.castShadow=true; G.add(M);
  if(o.pony){ const pts=[[0,0],[.02,-.006],[.032,-.07],[.03,-.17],[.017,-.25],[0,-.28]].reverse().map(p=>new THREE.Vector2(...p)), t=new THREE.Group(); t.position.set(0,-.035,.118); t.rotation.x=-.14; G.add(t);
    const k=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(18).map(p=>(p.x=Math.max(0,p.x),p)),14),m); k.castShadow=true; t.add(k); const tie=new THREE.Mesh(new THREE.TorusGeometry(.018,.006,6,14),mat(0x6e4a3c)); tie.rotation.x=Math.PI/2; tie.position.y=-.006; t.add(tie); G.userData.tail=t; }
  if(o.bun&&hat!=='full'){ const k=new THREE.Mesh(new THREE.SphereGeometry(.047,18,12),m); k.scale.set(1,.86,1); if(hat) k.position.set(0,-.05,.125); else k.position.set(0,.112,.075); k.castShadow=true; G.add(k); }
  return G; }

const mat=(c,r=.86,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
const SKIN=mat(0xddb593,.72), METAL=mat(0x3a332d,.4,{metalness:.4}), GOLD=mat(0xc3a061,.32,{metalness:.8}), CREAM=0xf1ede4, SOLE=mat(0xf4f1ea,.8);

/* ---------- the wardrobe: c the chosen colour, w the colour chosen for trousers or skirt */
const LONG=['robe','qipao','aoqun'];
const WEAR={
  tee:(c,w,f)=>({top:c,low:w,ex:.014,short:1,neck:'crew',hem:.84}),
  overshirt:(c,w)=>({outer:1,top:c,inner:CREAM,low:w,neck:'crew',open:.36,ex:.004,roll:1,hem:.83}),
  hoodie:(c,w)=>({top:c,low:w,ex:.02,neck:'hood',hem:.86}),
  knit:(c,w)=>({top:c,low:w,neck:'shirt',collar:CREAM,ex:.008,hem:.86,shoe:0x3a2c24,sole:0x2a2320}),
  shirt:(c,w)=>({top:tint(c,.55),low:w,neck:'shirt',placket:0xf6f3ec,ex:.022,wide:1,hem:.82}),
  cardigan:(c,w,f)=>({outer:1,top:c,inner:CREAM,low:w,neck:'crew',open:.34,hem:.88,...(f?{skirt:.34,shoe:0x5a4335,sole:0x3a2c24}:{})}),
  dress:(c)=>({top:c,low:c,dress:1,skirt:.42,neck:'crew',short:1,ex:.006,hem:.9}),
  linen:(c,w)=>({top:tint(c,.6),low:w,neck:'mandarin',knots:shade(c,.75),ex:.014,wide:1,hem:.8,shoe:0x3a332e,sole:0x2a2522}),
  robe:(c)=>({top:c,low:c,dress:1,skirt:.1,slim:1,neck:'mandarin',lap:shade(c,.7),ex:.014,hem:.86,shoe:0x25211f,sole:0xe9e4d8}),
  zhongshan:(c)=>({top:c,low:shade(c,.8),neck:'shirt',placket:shade(c,.5),pockets:shade(c,.86),ex:.012,hem:.83,shoe:0x25211f,sole:0x1d1a18}),
  qipao:(c)=>({top:c,low:c,dress:1,skirt:.3,slim:2,neck:'mandarin',lap:shade(c,.55),short:1,ex:.002,hem:.9,shoe:0x3a2c28,sole:0x2a2220}),
  aoqun:(c,w)=>({top:tint(c,.35),low:shade(c,.7),skirt:.14,neck:'mandarin',knots:shade(c,.6),bell:1,ex:.014,hem:.82,shoe:0x25211f,sole:0xe9e4d8})};

function build(look,color,{arms=false}={}){ color=Col(color).lerp(Col(0xa39a8d),.16); const L=look, fem=L.g==='f', o=(WEAR[L.o]||WEAR.tee)(color,L.lc||'#3f4247',fem), g=new THREE.Group(), F=new THREE.Group(), H=new THREE.Group(); g.add(F,H);
  const sh=fem?.158:.185, wa=fem?.122:.152, hip=fem?.152:.158, dz=.77, ex=o.ex||0, hem=o.hem, top=mat(o.top), low=mat(o.low), mm=new Map(), M_=(c,r)=>{ const k=Col(c).getHex()+'|'+r; if(!mm.has(k)) mm.set(k,mat(c,r)); return mm.get(k); };
  const P={g,F,H,look:L,o,fem,arm:[],el:[],hand:[],leg:[],kn:[],an:[],hipY:.88};
  const add=(ge,m,x,y,z,p=F)=>{ const k=new THREE.Mesh(ge,m); k.position.set(x,y,z); k.castShadow=true; p.add(k); return k; };
  const lat=(pts,m,p=F,open=0)=>{ if(pts[0][1]>pts[pts.length-1][1]) pts=[...pts].reverse(); const c=new THREE.SplineCurve(pts.map(q=>new THREE.Vector2(...q))).getPoints(26).map(q=>(q.x=Math.max(0,q.x),q)); if(open) m.side=THREE.DoubleSide; const k=add(new THREE.LatheGeometry(c,30,Math.PI+open,TAU-2*open),m,0,0,0,p); k.scale.z=dz; return k; };
  if(!arms){
    // ---- trunk: an inner layer, or an open outer one over it
    const body=(e,h,b=0)=>[[hip+e+b,h],[lerp(hip,wa,.22)+e+b*.5,(h+1.04)/2],[wa+e*1.2+.01,1.06],[sh-.012+e,1.24],[sh-.004+e,1.335],[sh-.045+e*.7,1.382],[.088+e*.5,1.405],[.056+e*.35,1.425]];
    lat(body(o.outer?0:ex,o.outer?(o.skirt?.9:.84):hem),o.outer?M_(o.inner,.86):top); if(o.outer) lat(body(.02+ex,hem,.006),top,F,o.open);
    if(!o.dress) add(new THREE.CylinderGeometry(hip-.012,hip-.001,.12,28),low,0,.862,0).scale.z=dz;
    const fz=y=>{ const e=(o.outer?.02:0)+ex, w=y<1.06?lerp(hip,wa,ss(y,.86,1.06)):lerp(wa,sh-.012,ss(y,1.06,1.24)); return -(w+e+.004)*dz-.004; };
    // ---- collars and fastenings
    const ring=(y,r,t,m)=>{ const k=add(new THREE.TorusGeometry(r,t,8,26),m,0,y,0); k.rotation.x=Math.PI/2; k.scale.y=dz+.12; return k; };
    if(o.neck==='crew') ring(1.422,.057,.008,M_(shade(o.outer?o.inner:o.top,.92),.86));
    if(o.neck==='shirt'){ const cm=M_(o.collar||shade(o.top,1.03),.86); for(const s of [-1,1]){ const k=add(new THREE.BoxGeometry(.062,.034,.008),cm,s*.032,1.412,-.062); k.rotation.set(-.5,s*.35,s*.52); } const b=add(new THREE.TorusGeometry(.056,.013,8,20,Math.PI*1.3),cm,0,1.428,.004); b.rotation.set(Math.PI/2,0,-Math.PI*.15); b.scale.y=.86; }
    if(o.neck==='hood'){ const h=ring(1.415,.075,.026,M_(shade(o.top,.93),.86)); h.rotation.x=Math.PI/2-.28; h.position.z=.012; add(new THREE.SphereGeometry(.088,18,12),M_(shade(o.top,.93),.86),0,1.36,.095).scale.set(1,.85,.42); for(const s of [-1,1]) add(new THREE.CylinderGeometry(.003,.003,.12,6),M_(0xeeeae0,.86),s*.03,1.315,-(sh+ex)*dz*.93-.004); }
    if(o.neck==='mandarin') add(new THREE.CylinderGeometry(.052,.057,.042,22),M_(shade(o.top,.93),.86),0,1.432,0);
    if(o.placket) for(let i=0;i<5;i++) add(new THREE.SphereGeometry(.0055,8,6),M_(o.placket,.6),0,1.34-i*.09,fz(1.34-i*.09));
    if(o.knots) for(let i=0;i<4;i++){ const y=1.35-i*.105; add(new THREE.CapsuleGeometry(.0045,.05,3,8),M_(o.knots,.8),0,y,fz(y)-.002).rotation.z=Math.PI/2; }
    if(o.pockets) for(const s of [-1,1]) for(const [y,h] of [[1.235,.06],[.94,.08]]){ const k=add(new THREE.BoxGeometry(.066,h,.006),M_(o.pockets,.86),s*.078,y,fz(y)*.9); k.rotation.y=s*-.36; }
    // the side-fastening front of a gown: from the neck across to under the right arm
    if(o.lap){ const n=7, lm=M_(o.lap,.8); for(let i=0;i<n;i++){ const t=(i+.5)/n, y=1.405-.17*t*t-.02*t, a=1.02*t, r=(y>1.24?sh-.004-Math.max(0,y-1.335)*1.1:sh-.012)+ex+.004, k=add(new THREE.CapsuleGeometry(.0042,.026,3,6),lm,Math.sin(a)*r,y,-Math.cos(a)*r*dz-.003); k.rotation.order='YXZ'; k.rotation.y=-a*.8; k.rotation.z=Math.PI/2-.25-.75*t; } }
    // ---- head
    const head=new THREE.Group(); head.position.set(0,1.56,0); F.add(head); P.head=head; add(new THREE.CylinderGeometry(.04,.046,.12,18),SKIN,0,1.445,0);
    const hd=add(new THREE.SphereGeometry(.105,28,20),SKIN,0,0,0,head); { const p=hd.geometry.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); if(y<0){ p.setX(i,p.getX(i)*(1-.2*Math.pow(-y/.105,1.6))); if(p.getZ(i)>0) p.setZ(i,p.getZ(i)*(1-.12*(-y/.105))); p.setY(i,y*1.1); } p.setX(i,p.getX(i)*.96); } hd.geometry.computeVertexNormals(); }
    const eyes=new THREE.Group(); eyes.position.y=.002; head.add(eyes); P.eyes=eyes; const dark=M_(0x2b211c,.5), hm=M_(L.hc,.9), lip=M_(0xa9685a,.8);
    for(const s of [-1,1]){ add(new THREE.SphereGeometry(.0105,12,8),dark,s*.036,0,-.0985,eyes).scale.set(1,1.1,.5); const b=add(new THREE.CapsuleGeometry(.0028,.022,3,6),hm,s*.037,.031,-.098,head); b.rotation.z=Math.PI/2+s*.03; add(new THREE.SphereGeometry(.02,10,8),SKIN,s*.101,-.006,.006,head).scale.set(.45,1.1,.8); }
    add(new THREE.SphereGeometry(.0115,10,8),SKIN,0,-.018,-.106,head).scale.set(.8,1,.8);
    { const k=new THREE.Group(); k.position.set(0,-.053,-.0935); head.add(k); add(new THREE.CapsuleGeometry(.0028,.02,3,8),lip,0,0,0,k).rotation.z=Math.PI/2; for(const s of [-1,1]) add(new THREE.SphereGeometry(.0026,6,5),lip,s*.0125,.0015,.001,k); P.lips=k; }
    const hat=L.h!=='none', hr=hair(L.hs,L.hc,hat?(L.h==='beanie'||L.h==='bucket'?'full':'hat'):false,L.a==='backpack'?.085+(o.outer?.02:0):o.neck==='hood'?.035:0); head.add(hr); P.tail=hr.userData.tail||null;
    // ---- face
    if(['round','gold','shades'].includes(L.f)){ const gm=L.f==='gold'?GOLD:METAL, r=L.f==='shades'?.023:.021; for(const s of [-1,1]){ add(new THREE.TorusGeometry(r,L.f==='round'?.0026:.0018,6,22),gm,s*.036,0,-.108,head); if(L.f==='shades') add(new THREE.CircleGeometry(r,20),M_(0x1d1c1e,.2),s*.036,0,-.1085,head).rotation.y=Math.PI; add(new THREE.BoxGeometry(.002,.003,.1),gm,s*.078,.004,-.06,head).rotation.y=s*.38; } add(new THREE.BoxGeometry(.03,.0025,.0025),gm,0,.004,-.109,head); }
    if(L.f==='mous') for(const s of [-1,1]){ const k=add(new THREE.CapsuleGeometry(.004,.016,3,6),hm,s*.012,-.0385,-.099,head); k.rotation.z=Math.PI/2+s*.28; }
    if(L.f==='beard'){ // short, along the jaw: narrow by the ears, below the mouth in front, under the chin
      const NA=48, NV=10, pos=[], idx=[], R=.1068; for(let j=0;j<=NV;j++) for(let i=0;i<=NA;i++){ const a=lerp(-1.62,1.62,i/NA), b=Math.abs(a), t0=lerp(2.36,2.12,ss(b,.2,.62))-.5*ss(b,1.0,1.55), t1=lerp(2.86,2.3,ss(b,.35,1.6)), e=Math.sin(j/NV*Math.PI), th=lerp(t0,t1,j/NV), r=R+.0022*e; let x=Math.sin(a)*r*Math.sin(th), y=r*Math.cos(th), z=-Math.cos(a)*r*Math.sin(th); if(y<0) x*=1-.2*Math.pow(-y/.105,1.6); pos.push(x*.965,y<0?y*1.1:y,z); }
      for(let j=0;j<NV;j++) for(let i=0;i<NA;i++){ const p=j*(NA+1)+i, q=p+NA+1; idx.push(p,p+1,q,p+1,q+1,q); } const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); ge.setIndex(idx); ge.computeVertexNormals(); add(ge,mat(Col(L.hc).lerp(Col(0xddb593),.2),.95,{side:THREE.DoubleSide}),0,0,0,head); }
    // ---- hats
    const cap=(r,th,m,y=.012,rx=0)=>{ const k=add(new THREE.SphereGeometry(r,26,12,0,TAU,0,th),m,0,y,.006,head); k.rotation.x=rx; m.side=THREE.DoubleSide; return k; };
    if(L.h==='cap'){ const cm=mat(shade(color,.72)); cap(.119,1.42,cm,.014,.06); const s=new THREE.Shape(); s.absellipse(0,0,.1,.12,0,Math.PI); const v=add(new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false,curveSegments:16}),cm,0,.036,-.072,head); v.rotation.x=-Math.PI/2-.14; v.scale.set(.95,.72,1); add(new THREE.SphereGeometry(.007,8,6),cm,0,.133,.0,head); }
    if(L.h==='bucket'){ const cm=mat(tint(color,.35),.95,{side:THREE.DoubleSide}); const k=add(new THREE.LatheGeometry([[0,.128],[.06,.128],[.094,.12],[.108,.09],[.119,.032],[.158,-.012],[.16,-.016]].map(p=>new THREE.Vector2(...p)),28),cm,0,.034,.006,head); k.rotation.x=-.05; }
    if(L.h==='beanie'){ const cm=mat(shade(color,.82),.98); cap(.121,1.36,cm,.016,-.16); const r=add(new THREE.CylinderGeometry(.1215,.1225,.042,28,1,true),cm,0,.045,.006,head); r.rotation.x=-.16; }
    if(L.h==='straw'){ const cm=mat(0xcdb27c,.95,{side:THREE.DoubleSide}); add(new THREE.LatheGeometry([[0,.132],[.07,.13],[.1,.12],[.112,.05],[.17,.036],[.225,.03]].map(p=>new THREE.Vector2(...p)),30),cm,0,.01,.006,head); add(new THREE.CylinderGeometry(.113,.1145,.024,28,1,true),M_(shade(color,.7),.9),0,.076,.006,head); }
    if(L.h==='douli'){ const cm=mat(0xc3aa74,.95,{side:THREE.DoubleSide}); add(new THREE.ConeGeometry(.27,.15,30,1,true),cm,0,.12,.006,head); }
    // ---- things worn
    if(L.a==='scarf'){ const sm=M_(tint(shade(color,.8),.25),.98); const t=add(new THREE.TorusGeometry(.066,.03,10,24),sm,0,1.425,.002); t.rotation.x=Math.PI/2-.1; t.scale.y=.95; const e=add(new THREE.CapsuleGeometry(.03,.2,4,12),sm,.045,1.27,-(sh+ex)*dz-.012); e.scale.z=.36; e.rotation.z=.05; }
    if(L.a==='phones'){ const pm=M_(0x33343a,.5), pad=M_(0x1f2024,.9); if(L.h==='none'){ // over the hair and on the ears; round the neck when there is a hat
        const hv=(HAIRS[L.hs]||HAIRS.crew).vol+.112; const t=add(new THREE.TorusGeometry(hv+.004,.0065,8,30,Math.PI),pm,0,.004,.008,head); t.scale.z=2; for(const s of [-1,1]){ const x=Math.max(.112,hv-.002); add(new THREE.CylinderGeometry(.031,.031,.018,22),pad,s*x,-.008,.004,head).rotation.z=Math.PI/2; add(new THREE.CylinderGeometry(.028,.031,.014,22),pm,s*(x+.014),-.008,.004,head).rotation.z=-s*Math.PI/2; } }
      else { const t=add(new THREE.TorusGeometry(.078,.008,8,24,Math.PI*1.25),pm,0,1.432,.004); t.rotation.set(Math.PI/2+.12,0,-Math.PI*.125); for(const s of [-1,1]) add(new THREE.CylinderGeometry(.03,.03,.02,20),pm,s*.074,1.402,-.066).rotation.set(Math.PI/2-.5,0,s*-.35); } }
    const kz=y=>fem?1:1-(.13*ss(y,.84,1.16)+.09*ss(y,1.18,1.34))*(1-ss(y,1.35,1.42));   // how much of its depth the trunk keeps at each height (see below)
    const rAt=y=>(y>1.24?sh-.004-Math.max(0,y-1.335)*.95:y>1.06?lerp(wa+.012,sh-.012,(y-1.06)/.18):lerp(hip,wa+.01,(y-.86)/.2))+ex+(o.outer?.026:0)+.006;
    if(L.a==='bag'){ const bm=M_(0xcfc4ad,.95), n=11; for(const bk of [1,-1]) for(let i=0;i<n;i++){ const t=(i+.5)/n, y=1.39-.46*t, a=-.5+2*t, r=rAt(y), s=add(new THREE.BoxGeometry(.02,.058,.004),bm,Math.sin(a)*r,y,-Math.cos(a)*r*dz*bk); s.rotation.order='YXZ'; s.rotation.y=-a*bk*.95; s.rotation.z=.62; } add(new THREE.BoxGeometry(.05,.24,.23),bm,hip+ex+.056+(o.outer?.02:0),.85,.015); }
    if(L.a==='backpack'){ const bm=M_(tint(shade(color,.6),.12),.95), zb=(sh+ex+(o.outer?.02:0))*dz; const b=add(new THREE.CapsuleGeometry(.1,.19,6,18),bm,0,1.17,zb+.055); b.scale.z=.62; const q=add(new THREE.CapsuleGeometry(.07,.06,5,14),M_(tint(shade(color,.6),.2),.95),0,1.09,zb+.105); q.scale.z=.4;
      const zs=y=>{ const r=rAt(y); return kz(y)*dz*Math.sqrt(Math.max(0,r*r-.0108)); }, pts=[]; for(let i=0;i<=6;i++){ const y=lerp(1.1,1.375,i/6); pts.push([y,-zs(y)-.004]); } pts.push([1.394,0]); for(let i=0;i<=2;i++){ const y=lerp(1.375,1.27,i/2); pts.push([y,zs(y)+.004]); }
      for(const s of [-1,1]) for(let i=0;i<pts.length-1;i++){ const [y0,z0]=pts[i], [y1,z1]=pts[i+1]; const k=add(new THREE.BoxGeometry(.028,Math.hypot(y1-y0,z1-z0)+.008,.007),bm,s*.104,(y0+y1)/2,(z0+z1)/2); k.rotation.x=Math.atan2(z1-z0,y1-y0); k.userData.fit=1; } }
    // ---- a man's chest is flat: the front and back are drawn in from the hem up, and a little more towards the collarbones, so nothing swells out and the clothes hang straight
    if(!fem){ const sf=(sh+ex+(o.outer?.02:0))*dz;
      for(const k of F.children){ if(!k.isMesh||k.position.y>1.4||k.userData.fit) continue; const q=k.position; if(q.x||q.y||q.z){ q.z-=Math.sign(q.z)*Math.min(Math.abs(q.z),sf)*(1-kz(q.y-(o.neck==='hood'?.06:0))); continue; }
        const p=k.geometry.attributes.position, n=k.geometry.attributes.normal; for(let i=0;i<p.count;i++){ const y=p.getY(i), z=p.getZ(i), c=kz(y), d=(kz(y+.002)-kz(y-.002))/.004, nx=n.getX(i), ny=n.getY(i)-n.getZ(i)*z*d/c, nz=n.getZ(i)/c, l=Math.hypot(nx,ny,nz)||1; p.setZ(i,z*c); n.setXYZ(i,nx/l,ny/l,nz/l); } } }
    // ---- legs, in their own group so the hips can turn the way they walk
    const w=o.wide?1.22:1, lm=o.skirt?(LONG.includes(L.o)&&L.o!=='qipao'?low:SKIN):low, shoe=M_(o.shoe||0xefebe2,.7), so=o.sole?M_(o.sole,.8):SOLE, bare=o.skirt?1:0;
    for(const s of [-1,1]){ const l=new THREE.Group(); l.position.set(s*.078,.88,0); H.add(l); const k=new THREE.Group(); k.position.y=-.42; l.add(k); const an=new THREE.Group(); an.position.y=-.4; k.add(an);
      if(bare){ add(new THREE.CylinderGeometry(.06,.045,.42,16),lm,0,-.21,0,l); add(new THREE.SphereGeometry(.045,14,10),lm,0,0,0,k); add(new THREE.CylinderGeometry(.044,.03,.38,16),lm,0,-.19,0,k); }
      else { const tw=.075*Math.min(w,1.04); add(new THREE.CylinderGeometry(tw,.062*w,.38,18),lm,0,-.23,0,l); add(new THREE.SphereGeometry(tw,18,12),lm,0,-.045,0,l); add(new THREE.SphereGeometry(.0615*w,16,10),lm,0,0,0,k); add(new THREE.CylinderGeometry(.0615*w,.05*(o.wide?1.45:1),.385,18),lm,0,-.19,0,k); }
      add(new THREE.SphereGeometry(.05,18,10,0,TAU,0,Math.PI/2),shoe,0,-.042,-.035,an).scale.set(.88,1.15,2.15); add(new THREE.CylinderGeometry(.036,.042,.05,16),bare?M_(CREAM,.86):shoe,0,-.01,.008,an); add(new THREE.CylinderGeometry(.05,.05,.018,20),so,0,-.047,-.035,an).scale.set(.92,1,2.2);
      P.leg.push(l); P.kn.push(k); P.an.push(an); }
    // ---- a skirt or the lower half of a gown: a soft tube carried by both legs (skinned below)
    if(o.skirt){ const NR=11, NA=26, T=.93, B=o.skirt, rest=[], idx=[], m=mat(o.dress?o.top:o.low,.88,{side:THREE.DoubleSide}), flare=o.slim===2?.018:o.slim?.05:.07; for(let j=0;j<=NR;j++) for(let i=0;i<=NA;i++){ const y=lerp(T,B,j/NR), u=(T-y)/(T-B), r=o.dress?hip+ex-.012+.022*ss(u,0,.16)+flare*u:hip-.016+.01*ss(u,.12,.3)+(flare+.012)*u, a=i/NA*TAU; rest.push(Math.sin(a)*r,y,Math.cos(a)*r*(dz+.03*u)); }
      for(let j=0;j<NR;j++) for(let i=0;i<NA;i++){ const p=j*(NA+1)+i, q=p+NA+1; idx.push(p,q,p+1,p+1,q,q+1); }
      const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(rest,3)); ge.setIndex(idx); ge.computeVertexNormals(); const k=new THREE.Mesh(ge,m); k.castShadow=true; k.frustumCulled=false; H.add(k); P.skirt={k,rest:Float32Array.from(rest)};
      P.wrap=[]; const wr=p=>{ const w=new THREE.Group(); w.visible=false; p.add(w); P.wrap.push(w); return w; }; for(let i=0;i<2;i++){ const a=wr(P.leg[i]); add(new THREE.CylinderGeometry(.092,.076,.42,18),m,0,-.21,0,a); add(new THREE.SphereGeometry(.076,16,12),m,0,-.42,0,a); if(B<.25){ add(new THREE.CylinderGeometry(.076,.066,.3,18),m,0,-.15,0,wr(P.kn[i])); } }
      add(new THREE.SphereGeometry(1,24,14),m,0,.875,-.1,wr(H)).scale.set(.24,.075,.2); }
    // the soft patch of shade under someone standing
    const b=new THREE.Mesh(new THREE.PlaneGeometry(.66,.66),blobMat()); b.rotation.x=-Math.PI/2; b.position.y=.012; b.raycast=()=>{}; g.add(b); P.blob=b; }
  // ---- arms: shoulder and elbow pivots; a hand whose fingers close in pairs, and a thumb
  const as=(o.outer?.004:0)+ex*.45;
  for(const s of [-1,1]){ const a=new THREE.Group(); a.position.set(s*(sh-.024+ex*.55+(o.outer?.012:0)),1.326,0); F.add(a); const e=new THREE.Group(); e.position.y=-.27; a.add(e);
    add(new THREE.SphereGeometry(.05+as,18,12),top,0,0,0,a).scale.y=.94;
    if(o.short){ add(new THREE.CylinderGeometry(.05+as,.056+as,.17,18),top,0,-.085,0,a); add(new THREE.CylinderGeometry(.038,.034,.2,14),SKIN,0,-.17,0,a); add(new THREE.SphereGeometry(.0345,14,10),SKIN,0,0,0,e); }
    else { add(new THREE.CylinderGeometry(.05+as,.043+as,.27,18),top,0,-.135,0,a); add(new THREE.SphereGeometry(.043+as,14,10),top,0,0,0,e); const l=o.roll?.1:.215; add(new THREE.CylinderGeometry(.043+as,(o.bell?.062:o.roll?.041:.034)+as,l,18,1,!!o.bell),top,0,-l/2,0,e); if(o.roll) add(new THREE.CylinderGeometry(.045+as,.045+as,.035,18),top,0,-l,0,e); if(o.bell) top.side=THREE.DoubleSide; }
    add(new THREE.CylinderGeometry(.033,.023,.23,14),SKIN,0,-.117,0,e);
    if(L.a==='watch'&&s<0){ add(new THREE.CylinderGeometry(.0272,.0262,.018,16),M_(0x2c2b2d,.5),0,-.219,0,e); add(new THREE.CylinderGeometry(.016,.016,.008,16),GOLD,-.028,-.219,0,e).rotation.z=Math.PI/2; }
    const h=new THREE.Group(); h.position.y=-.235; e.add(h); add(new THREE.SphereGeometry(.03,14,10),SKIN,0,-.03,0,h).scale.set(.5,1.15,.95); const fs=[];
    for(const p of [0,1]){ const f=new THREE.Group(); f.position.set(0,-.056,0); h.add(f); const f2=new THREE.Group(); f2.position.y=-.03; f.add(f2); for(let i=p?0:1;i<2;i++){ const z=-.021+(p*2+i)*.0135; add(new THREE.CapsuleGeometry(.0068,.024,3,7),SKIN,0,-.014,z,f); add(new THREE.CapsuleGeometry(.0062,.018,3,7),SKIN,0,-.011,z,f2); } fs.push([f,f2]); }
    { const f=new THREE.Group(); f.position.set(0,-.056,-.021); h.add(f); const f2=new THREE.Group(); f2.position.y=-.03; f.add(f2); add(new THREE.CapsuleGeometry(.0068,.024,3,7),SKIN,0,-.014,0,f); add(new THREE.CapsuleGeometry(.0062,.018,3,7),SKIN,0,-.011,0,f2); fs.push([f,f2]); }
    const th=new THREE.Group(); th.position.set(-s*.006,-.018,-.026); h.add(th); add(new THREE.CapsuleGeometry(.0075,.028,3,7),SKIN,0,-.016,0,th); th.rotation.x=.55; h.userData={fs,th,s}; P.arm.push(a); P.el.push(e); P.hand.push(h); curl(h,.35); }
  // how far out the arms hang so the sleeves lie on the clothes and not in them: [at the shoulder, back in at the elbow] for each side.
  // Wide shirts, an open jacket, a skirt and the bag at the right hip all push them out
  P.hang=[-1,1].map(s=>{ const e=ex+(o.outer?.02:0), ax=Math.abs(P.arm[0].position.x), cuff=o.short?.034:(o.bell?.062:o.roll?.041:.036)+as, bag=!arms&&L.a==='bag'&&s>0, el=wa+e*1.2+.013+(o.short?.036:.044+as), hp=Math.max(hip+e+.006+Math.min(cuff,.045),o.skirt?hip+ex+.022+(o.slim?.012:.02)+.032:0,bag?hip+ex+(o.outer?.02:0)+.081+.034+(o.outer?.03:0):0);
    const a=Math.asin(clamp((Math.max(el,bag?hp-.03:0)-ax)/.27,.1,.6)), b=Math.asin(clamp((hp-ax-.27*Math.sin(a))/.235,-.12,.5)); return [a,a-b,bag?.14:0]; });
  P.pocket=hip+ex+(o.outer?.02:0)+.012;
  // a book or a folding fan is carried in the left hand, and put away when that hand is needed
  P.carry=null; if(!arms&&(L.a==='book'||L.a==='fan')){ const k=new THREE.Group(); P.hand[0].add(k); P.carry=k;
    if(L.a==='book'){ add(new THREE.BoxGeometry(.028,.15,.21),M_(shade(color,.7),.8),.03,-.06,-.02,k); add(new THREE.BoxGeometry(.022,.153,.2),M_(0xefe8d8,.9),.03,-.062,-.018,k); }
    else { const c=add(new THREE.CapsuleGeometry(.008,.2,4,8),M_(0x6b4f38,.6),.014,-.055,-.05,k); c.rotation.x=Math.PI/2; } }
  g.traverse(m=>{ if(m.isMesh) m.raycast=()=>{}; }); merge(g);
  P.items=[null,null]; P.cur=[...P.arm,...P.el,...P.hand].map(q=>q.quaternion.clone()); P.s={ph:0,v:0,go:0,run:0,ang:0,crouch:0,sit:0,hy:.88,blink:2,t:Math.random()*20}; g.userData.P=P; return P; }

// meshes that hang on the same joint and share a material become one draw
function merge(root){ const groups=[]; root.traverse(o=>{ if(o.isGroup) groups.push(o); }); for(const g of groups){ const by=new Map(); for(const c of g.children) if(c.isMesh&&c.children.length===0&&c.frustumCulled&&!c.material.map&&!c.material.transparent){ if(!by.has(c.material)) by.set(c.material,[]); by.get(c.material).push(c); }
  for(const [m,list] of by){ if(list.length<2) continue; let n=0,ni=0; for(const c of list){ c.updateMatrix(); n+=c.geometry.attributes.position.count; ni+=c.geometry.index?c.geometry.index.count:c.geometry.attributes.position.count; }
    const pos=new Float32Array(n*3), nor=new Float32Array(n*3), idx=new Uint32Array(ni); let vo=0, io=0; for(const c of list){ const ge=c.geometry.applyMatrix4(c.matrix), k=ge.attributes.position.count; pos.set(ge.attributes.position.array,vo*3); nor.set(ge.attributes.normal.array,vo*3); if(ge.index){ const a=ge.index.array; for(let i=0;i<a.length;i++) idx[io+i]=a[i]+vo; io+=a.length; } else { for(let i=0;i<k;i++) idx[io+i]=vo+i; io+=k; } vo+=k; ge.dispose(); g.remove(c); }
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.BufferAttribute(pos,3)); ge.setAttribute('normal',new THREE.BufferAttribute(nor,3)); ge.setIndex(new THREE.BufferAttribute(idx,1)); const k=new THREE.Mesh(ge,m); k.castShadow=true; k.raycast=()=>{}; g.add(k); } } }
function dispose(P){ P.g.traverse(m=>{ if(m.isMesh&&!m.userData.keep){ m.geometry.dispose(); if(![SKIN,METAL,GOLD,SOLE,_blob].includes(m.material)) m.material.dispose(); } }); }
let _blob=null; function blobMat(){ if(_blob) return _blob; const c=document.createElement('canvas'); c.width=c.height=64; const x=c.getContext('2d'), r=x.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(1,'rgba(255,255,255,0)'); x.fillStyle=r; x.fillRect(0,0,64,64); return _blob=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),color:0,transparent:true,opacity:.34,depthWrite:false}); }

/* ---------- posing */
// fingers: how far each pair is closed (0 straight, 1 a fist)
function curl(h,a,b=a,sp=0){ const {fs,th,s}=h.userData; fs[2][0].rotation.x=sp; [a,b,a].forEach((q,i)=>{ fs[i][0].rotation.z=-s*q*1.25; fs[i][1].rotation.z=-s*q*1.35; }); th.rotation.z=-s*(.3+Math.max(a,b*.6)*.7); }
// a hand's turn: the fingers point along `down`, the thumb's side along `thumb`; written for the right hand
const quat=(down,thumb)=>{ const y=down.clone().negate().normalize(), z=thumb.clone().negate(); z.addScaledVector(y,-z.dot(y)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(y.clone().cross(z),y,z)); };
const mq=q=>new THREE.Quaternion(q.x,-q.y,-q.z,q.w), mv=v=>V(-v.x,v.y,v.z);   // the same for the left hand, mirrored
const L1=.27, L2=.235, _m=new THREE.Matrix4();
const frame=(d,z)=>{ const y=d.clone().negate().normalize(), x=y.clone().cross(z).normalize(); return new THREE.Quaternion().setFromRotationMatrix(_m.makeBasis(x,y,x.clone().cross(y))); };
// bring the wrist of hand i to t with the elbow towards `hint`, the hand turned by q (all in the right hand's terms)
function reach(P,i,t,hint,q){ if(!i){ t=mv(t); hint=mv(hint); q=mq(q); } const a=P.arm[i], e=P.el[i], d=t.clone().sub(a.position), D=clamp(d.length(),.09,L1+L2-.004); d.normalize(); const c=(L1*L1+D*D-L2*L2)/(2*L1*D), h=hint.clone().addScaledVector(d,-hint.dot(d)).normalize(), el=d.clone().multiplyScalar(L1*c).addScaledVector(h,L1*Math.sqrt(Math.max(0,1-c*c))), fore=d.multiplyScalar(D).sub(el), back=h.negate(), q1=frame(el,back), q2=frame(fore,back);
  a.quaternion.copy(q1); e.quaternion.copy(q1).invert().multiply(q2); P.hand[i].quaternion.copy(q2).invert().multiply(q); }
const LIP=V(0,1.506,-.1), HINT=V(.75,-.75,.25);
const Q={bag:quat(V(-.86,.05,-.42),V(0,1,0)), drink:quat(V(-.6,.12,-.8),V(0,1,0)), flat:quat(V(-.45,.05,-.9),V(.9,.05,-.45)), mouth:quat(V(-.72,.62,-.12),V(.55,.8,.05)), hold:quat(V(-.12,-.72,-.62),V(-.1,.6,-.75)), cup:quat(V(-.25,.05,-1),V(0,1,0)), sip:quat(V(-.35,.55,-.75),V(-.1,.62,.78)), sipCup:quat(V(-.5,.18,-.8),V(-.05,.93,.3)), lap:quat(V(-.1,-.2,-1),V(-1,0,0)), behind:quat(V(-.8,-.5,0),V(-.5,.8,0)), clasp:quat(V(-.75,-.6,-.1),V(-.6,.75,0)), chin:quat(V(-.55,.8,-.1),V(.2,.25,.95)), pat:quat(V(-.08,-.42,-.9),V(-1,.1,-.1)), palm:quat(V(-.15,.5,-.85),V(0,.85,.5)), fist:quat(V(-.35,.35,-.9),V(-.2,.9,.4)), pick:quat(V(-.5,-.75,-.4),V(-.6,.1,-.8)), tray:quat(V(-.5,-.15,-.85),V(.35,.9,-.2))};
// a hand holding a cigarette: `down` where the fingers point, `out` where its burning end points
const qOut=(down,out)=>quat(down,out.clone().cross(down));
const QS={mouth:qOut(V(-.7,.66,-.16),V(.12,-.1,-1)), low:qOut(V(-.06,-1,-.2),V(.9,-.1,-.4)), up:qOut(V(-.5,.8,-.3),V(.4,.3,-.85)), table:qOut(V(-.6,.12,-.8),V(.6,.42,-.55)), knee:qOut(V(-.25,-.42,-.87),V(.75,-.25,-.5)), flick:qOut(V(-.35,-.55,-.75),V(.55,-.65,-.4)), tray:qOut(V(-.72,-.2,-.62),V(-.1,-.72,-.6)), stub:quat(V(-.3,-.92,-.25),V(-.45,.05,-.9)), match:quat(V(-.62,.5,-.4),V(.3,.8,.4)), tin:quat(V(-.6,-.05,-.75),V(-.6,.1,.6)), arm:quat(V(-1,-.02,-.1),V(-.1,.75,-.65))};
const GRIP=V(-.02,-.1,-.024);   // where the end is pinched, thumb and first finger, to be put out
const X1=V(1,0,0), _qx=new THREE.Quaternion(), GRAB=.4, bez=(a,m,b,k)=>a.clone().slerp(m,k).slerp(m.clone().slerp(b,k),k);   // GRAB: seconds until the hand has the cup that stood on the table, and before the end when it lets go again
const along=(a,b,k)=>a.clone().lerp(b,k).add(V(.03,0,-.07).multiplyScalar(Math.sin(Math.PI*k)));   // out in front of the chest, not through it
const lipAt=(q,off,lip)=>lip.clone().sub(off.clone().applyQuaternion(q));

/* how each thing sits in the hand: at — where its own zero is, rx — its turn about the finger-to-palm axis, tip — the end for the lips */
const SMOKE={cig:{at:V(0,-.092,-.0145),rx:0,tip:V(-.022,0,0),c:[.14,.62],len:.07,lit:V(.07,0,0)}, cigar:{at:V(-.03,-.084,-.0145),rx:0,tip:V(0,0,0),c:[.2,.66],len:.12,lit:V(.12,0,0)}, pipe:{at:V(-.075,-.055,-.03),rx:-2.23,tip:V(-.01,0,0),c:[.6,.7],lit:V(.075,.035,0)}, longpipe:{at:V(-.16,-.066,-.02),rx:-2.23,tip:V(0,0,0),c:[.45,.65],lit:V(.395,.022,0)}};
/* a tool (chopsticks, spoon, fork) lies in the hand with its point along TIP; toolQ: the hand's turn that points it along `dir` with its top side up */
const TIP=V(-.8,-.6,0), TQ=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(TIP.clone().negate(),V(0,0,-1),TIP.clone().negate().cross(V(0,0,-1)))), TQI=TQ.clone().invert();
const toolQ=(dir,up=V(0,1,0))=>{ const x=dir.clone().normalize().negate(), y=up.clone(); y.addScaledVector(x,-y.dot(x)).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,x.clone().cross(y))).multiply(TQI); };
const TOOL={low:toolQ(V(-.62,-.3,-.72)), side:toolQ(V(-.97,-.08,-.2)), mouth:toolQ(V(-.62,.08,.78)), sticks:toolQ(V(-.22,-.8,-.56),V(0,.5,-.8)), fork:toolQ(V(-.18,-.68,-.7)), spoon:toolQ(V(-.25,-.34,-.9))};
/* what is in the hand and how it is used. at: where the thing's own zero is in the hand, c: how far the fingers close; then one of
     drink  tilt [with it full, empty], back: how far the head goes back, low / lowT: where it is held between sips, standing / at a table
     tool   len: from the grip to the point     nib   a piece between the fingers     pick   held in the other hand while a piece is taken out of it (flat: on the open palm; hub: how high that is) */
const ITEM={cup:{at:V(-.05,-.052,.012),c:[.6,.7],drink:1,tilt:[.22,.62],back:.05,low:V(.17,1.13,-.25)}, glass:{at:V(-.047,-.056,0),c:[.6,.6],drink:1,tilt:[.32,.95],back:.12,low:V(.18,1.1,-.24)}, can:{at:V(-.044,-.055,-.002),c:[.62,.62],drink:1,tilt:[.45,1.15],back:.2,low:V(.2,1.06,-.22)}, bottle:{at:V(-.041,-.055,-.002),c:[.66,.66],drink:1,tilt:[.85,1.5],back:.3,low:V(.22,1.0,-.18)}, straw:{at:V(-.044,-.055,0),c:[.55,.55],drink:1,tilt:[0,0],back:-.13,low:V(.15,1.16,-.26)},
  nib:{at:V(-.03,-.068,-.026),c:[.42,.65],nib:1}, sticks:{at:V(-.022,-.074,-.03),c:[.42,.62],len:.126}, fork:{at:V(-.022,-.078,-.03),c:[.5,.66],len:.112}, spoon:{at:V(-.022,-.078,-.03),c:[.46,.62],len:.11},
  box:{at:V(-.022,-.082,0),c:[.12,.12],pick:1,flat:1,hub:.035}, plate:{at:V(-.022,-.07,0),c:[.1,.1],pick:1,flat:1,hub:.035}, coupe:{at:V(-.034,-.062,-.004),c:[.72,.72],pick:1,hub:.055}, bag:{at:V(-.05,-.05,.02),c:[.5,.5],pick:1,hub:.07}, tub:{at:V(-.062,-.05,.05),c:[.3,.3],pick:1,hub:.09},
  churu:{at:V(-.036,-.072,-.026),c:[.42,.65]}, bar:{at:V(-.03,-.07,-.026),c:[.42,.65]}};

/* ---------- the course of a smoke, SMOKE_T seconds from lighting up to putting it out. Everybody's figure, the thing in its hand and
   the smoke are worked out from the same t, so all visitors see the same: k 1 with the hand at the lips; draw, exhale 0–1; tap 0–1 the
   ash knocked off (since: seconds after the last time); rest: which way it is held between draws; match: seconds since it was struck; stub: seconds
   into putting it out, or -1 */
const SMOKE_T=150, STUB=3.2, DRAWS=(()=>{ const G=[10.4,8.4,12.6,9.2,14,8.8,11.4], L=[]; let a=8.8; for(let i=0;a<SMOKE_T-STUB-5;i++){ L.push(a); a+=G[i%G.length]; } return L; })();
const win=(x,a,b,c,d)=>ss(x,a,b)*(1-ss(x,c,d));
function smokeAt(t){ const o={k:0,draw:0,exhale:0,tap:0,since:9,rest:0,match:-1,stub:-1}; if(t>SMOKE_T-STUB){ o.stub=t-(SMOKE_T-STUB); o.since=99; return o; }
  if(t<8.8){ o.k=win(t,.05,.85,3.2,4.1); o.draw=win(t,1.55,1.8,2.9,3.15); o.exhale=win(t,3.7,3.9,4.7,5.5); o.match=t-.95; o.since=Math.max(0,t-1.7); return o; }
  let i=0; while(i<DRAWS.length-1&&t>=DRAWS[i+1]) i++; const u=t-DRAWS[i], last=j=>{ while(j>=0&&j%2) j--; return j; };   // every other draw the ash comes off
  o.k=win(u,0,.95,2.6,3.5); o.draw=win(u,1,1.3,2.3,2.55); o.exhale=win(u,3.05,3.3,4.2,5.2); o.rest=i%3; if(!(i%2)) o.tap=win(u,5.3,5.95,6.9,7.6); o.tapT=u-6.05; const j=last(i%2||u>6.3?i:i-1); o.since=j<0?t-1.7:t-DRAWS[j]-6.3; return o; }

// one foot in the cycle p, S the part of it spent on the ground: f forward of the hip, up off the floor, tip of the toes
function foot(p,a,S,lift){ let f,up,tip; if(p<S){ const u=p/S, e=Math.max(0,(u-.68)/.32); f=a*(1-2*u); up=.055*e*e; tip=-.5*e*e+.22*Math.max(0,1-u/.14); } else { const u=(p-S)/(1-S), m=u*u*(3-2*u); f=a*(2*m-1); up=.055*(1-u)*(1-u)+lift*Math.sin(Math.PI*u); tip=-.5*(1-u)*(1-u)+.22*u*u; } return {f,up,tip}; }
const _e=new THREE.Euler(), sv=V(), T1=.42, T2=.4, ANK=.05, SOLE_Y=.058;

/* st: {vf, vs} speed forward and to the right; air (height off the floor), fly, crouch; seat {floor, low (cross-legged), long (legs out along it; its upward slope), desk {y, z} the table's top and edge, under (its underside), splay (knees apart)}; posture; emote [id, seconds];
   punch 0–1; smoke {t, type} ; held [{kind, bite, sip, dur, left 0–1, src: where it is taken from (in the figure's frame), top, r, mid, tip: a cup's rim above the grip, its radius, its foot below the grip, the straw's end} …] (bite/sip: seconds since it began); tools [left, right]: what each hand is on at a table, a list of {p: where, q: the hand's turn, both in the figure's frame, at: that place in the (right) hand, c: how far the fingers close, k 0–1, low: the elbow hangs}, a later one taking over from the one before (vr/_parts/04b-tea-brew.js); umb 0–1 an umbrella up; fp first person */
function tick(P,st,dt){ const S=P.s, ez=r=>1-Math.exp(-dt*r), F=P.F, fp=!!st.fp; S.t+=dt; const t=S.t;
  const sp=st.seat||st.fly?0:Math.hypot(st.vf||0,st.vs||0); S.v+=(sp-S.v)*ez(12); const go=S.go=ss(S.v,.08,.6), run=S.run=ss(S.v,2.7,4);
  // walking backwards runs the step backwards; sideways, the hips turn towards where they go
  let dir=1, ang=0; if(sp>.15){ const vf=st.vf||0, vs=st.vs||0; if(vf<-.3*sp){ dir=-1; ang=Math.atan2(vs,-vf); } else ang=-Math.atan2(vs,Math.max(0,vf)); ang=clamp(ang,-1.15,1.15); } S.ang+=(ang-S.ang)*ez(8);
  const stance=lerp(.58,.36,run), a0=Math.min(lerp(.36,.42,run),(.12+.13*S.v))*(P.o.skirt<.2?.78:1), stride=2*a0/stance; S.ph=(S.ph+dir*sp*dt/Math.max(.3,stride)+1)%1; const ph=S.ph, s1=Math.sin(ph*TAU), c1=Math.cos(ph*TAU);
  S.crouch+=((st.crouch&&!st.seat?1:0)-S.crouch)*ez(8); S.sit+=((st.seat?1:0)-S.sit)*ez(9); const cr=S.crouch, sit=S.sit>.5&&st.seat, air=clamp((st.air||0)/.4,0,1);
  if(!fp){
    F.position.set(0,0,0); let lean=0, turn=0, roll=0, nod=0, look=0;
    if(!sit){ const ft=[foot(ph,a0,stance,lerp(.075,.2,run)),foot((ph+.5)%1,a0,stance,lerp(.075,.2,run))]; for(const q of ft){ q.f*=go; q.up*=go; q.tip*=go; }
      let hy=lerp(.872,.52,cr); if(cr>.02){ ft[0].f+=.13*cr; ft[1].f-=.15*cr; ft[1].up+=.05*cr; ft[1].tip-=.55*cr; }
      for(const q of ft) hy=Math.min(hy,ANK+q.up+Math.sqrt(Math.max(.1,.8145**2-q.f*q.f))); hy+=.045*run*go*Math.abs(Math.sin(ph*TAU+.9)); if(st.fly) hy=.872; S.hy+=(hy-S.hy)*ez(26); hy=S.hy;
      const sway=go>.05?-s1*.014*go:Math.sin(t*.37)*.008; F.position.set(sway,hy-.88,0); lean=.035*go+.16*run+.3*cr+(st.fly?.18:0); turn=c1*.09*go; roll=s1*.018*go; look=-turn*.9; nod=lean*.8;
      P.H.rotation.y=S.ang; P.H.position.set(sway,0,0);
      for(let i=0;i<2;i++){ const q=ft[i]; if(air>0){ q.up+=air*(i?.16:.07); q.f+=air*(i?.1:-.06); } if(st.fly){ q.f=-.12-.05*i; q.up=.03+.05*i+.015*Math.sin(t*1.3+i); q.tip=-.6; }
        const dn=Math.max(.12,hy-ANK-q.up), D=clamp(Math.hypot(q.f,dn),.16,T1+T2-.0005), kn=Math.acos(clamp((D*D-T1*T1-T2*T2)/(2*T1*T2),-1,1)), h=Math.atan2(q.f,dn)+Math.asin(clamp(T2*Math.sin(kn)/D,-1,1)); P.leg[i].position.y=hy; P.leg[i].rotation.set(h,0,0); P.kn[i].rotation.set(-kn,0,0); P.an[i].rotation.x=kn-h+q.tip; } }
    else { const fl=st.seat.floor, low=st.seat.low; P.lowSit=low; P.lowFl=fl; P.lap=0; S.hy=.88; P.H.rotation.y=0; P.H.position.set(0,0,0); S.ang=0;
      for(let i=0;i<2;i++){ const s=i?1:-1; P.leg[i].position.y=.88; if(low){ // cross-legged: the knees out to the sides, the shins folded in, one before the other
          { const dy=clamp((fl+.072-.88)/T1,-.7,.15), c=Math.sqrt(1-dy*dy); a1.set(s*.746*c,dy,-.666*c); } a2.set(s*.078,.88,0).addScaledVector(a1,T1); const dn=V(0,-1,.12), q1=frame(a1,dn); out.set(-s*.05,fl+.075+(i?.03:0),i?-.31:-.2).sub(a2).normalize(); const q2=frame(out,dn); P.leg[i].quaternion.copy(q1); P.kn[i].quaternion.copy(q1).invert().multiply(q2); P.an[i].rotation.x=-.5; }
        else if(st.seat.long){ P.leg[i].rotation.set(1.5+Math.atan(st.seat.long)*1.15,-s*.06,0,'YXZ'); P.kn[i].rotation.set(-.06,0,0); P.an[i].rotation.x=-.12; }
        else { // the sole on the floor: the knee as high as the shin is long, lower (and the foot further out) when a table is close above it
          const top=Math.min(fl+SOLE_Y+T2*.99,(st.seat.under??9)-.078), hipA=Math.acos(clamp((.88-top)/T1,-.4,.42)), ky=.88-T1*Math.cos(hipA), out=Math.acos(clamp((ky-fl-SOLE_Y)/T2,.3,.99)); if(!i) P.lap=Math.cos(hipA)/Math.sin(hipA);
          P.leg[i].rotation.set(hipA,-s*(st.seat.splay??.09),0,'YXZ'); P.kn[i].rotation.set(out-hipA,0,0); P.an[i].rotation.x=-out; } } lean=low?.04:.02; }
    F.rotation.set(-lean+Math.sin(t*1.5)*.005*(1-go),turn+S.ang*.25,roll); P.head.rotation.set(nod*.9,look-S.ang*.2,0); P.nod=0;
    if(P.blob) P.blob.visible=!st.seat&&!st.fly&&!st.noBlob;
    // a blink every few seconds
    if(t>S.blink+.12){ P.eyes.scale.y=1; S.blink=t+2+Math.random()*4; } else if(t>S.blink) P.eyes.scale.y=.1; }
  else { S.hy=.88; }
  const fx0=F.position.x, fy0=F.position.y;

  // ---- arms: first what they do when nothing is asked of them
  const Fy=fp?0:F.position.y, idle=1-ss(S.v,.05,.35), post=st.posture||'scholar'; let hide=-1;
  for(let i=0;i<2;i++){ const s=i?1:-1, sw=(i?-1:1)*c1*dir; P.arm[i].quaternion.setFromEuler(_e.set(sw*lerp(.42,.75,run)*go+.04+.12*cr,0,s*(P.hang[i][0]+(.05+P.hang[i][2])*run+(st.fly?.4:0)+air*.35))); P.el[i].quaternion.setFromEuler(_e.set(.16+.18*go+1.05*run+.5*cr+air*.3-sw*.12*go,0,-s*P.hang[i][1]*(1-run*.6))); P.hand[i].quaternion.identity(); curl(P.hand[i],.3+.35*run); }
  let table=st.seat&&st.seat.desk; const far=table?Math.sqrt(Math.max(0,.225-(1.276-table.y)**2)):0; if(far<table?.z+.03) table=null;   // out of reach: hands in the lap
  const rise=table?Math.max(0,table.y-1.07):0;   // how much higher than an ordinary table
  if(sit&&!fp) for(let i=0;i<2;i++){ if(table) reach(P,i,V(.13,table.y+.05,-Math.min(table.z+.1,far)),V(.95,-.1,.3),Q.lap); else reach(P,i,st.seat.low?V(.17,.99,-.2):V(.1,Math.max(.985,.992-.2*(P.lap||0)),-.2),V(.8,-.6,.35),Q.lap); curl(P.hand[i],.2); }
  else if(!fp&&idle>.6&&!cr&&!st.fly&&!air&&!st.emote){
    const both=P.carry?1:0;   // one hand keeps its book or fan
    if(post==='behind') for(let i=both;i<2;i++){ reach(P,i,V(.05,.925+i*.05,.18+.03*i),V(.7,-.3,.6),Q.behind); curl(P.hand[i],.45); }
    if(post==='upright') for(let i=both;i<2;i++){ reach(P,i,V(.072,.965+i*.014,-.2-.036*i),V(.85,-.4,.4),Q.clasp); curl(P.hand[i],.45); }
    if(post==='casual'){ reach(P,1,V(P.pocket,.93,-.03),V(.6,-.2,.75),Q.hold); hide=1; } }
  // gestures
  if(st.emote&&!fp){ const [id,et]=st.emote; if(id==='bow'){ const k=et<.6?ss(et,0,.6):1-ss(et,1.6,2.4); reach(P,1,V(.035,1.24,-.27),HINT,Q.clasp); reach(P,0,V(.045,1.24,-.3),HINT,Q.clasp); curl(P.hand[1],.8); curl(P.hand[0],.4); F.rotation.x-=.32*k; P.head.rotation.x-=.22*k; }
    if(id==='behind') for(let i=0;i<2;i++){ reach(P,i,V(.05,.925+i*.05,.18+.03*i),V(.7,-.3,.6),Q.behind); curl(P.hand[i],.45); }
    if(id==='think'){ reach(P,1,V(.085,1.41,-.175),V(.45,-.9,-.1),Q.chin); curl(P.hand[1],.55); reach(P,0,V(.02,1.14,-.2),V(.9,-.4,.2),Q.clasp); curl(P.hand[0],.5); P.head.rotation.x-=.1; P.head.rotation.y-=.08; }
    if(id==='clap'){ const c=.5+.5*Math.sin(et*14); for(let i=0;i<2;i++){ reach(P,i,V(.03+.07*c,1.2,-.3),HINT,Q.palm); curl(P.hand[i],.08); } }
    if(id==='give'){ const k=ss(et,0,.35)*(1-ss(et,.9,1.4)); reach(P,1,V(.1,1.08,-.2).lerp(V(.05,1.2,-.46),k),HINT,Q.cup); } }

  // ---- things in the hands: what is smoked keeps the right one, the next takes the left
  const lip=fp?V(.01,1.455,-.235):LIP.clone(), busy=[false,false]; if(!fp) lip.applyAxisAngle(V(1,0,0),0); let bob=0, chew=0; P.exhale=false;
  const lowF=fp?V(.15,1.415,-.42):table?V(.17,1.13+rise,-.3):V(.17,1.12,-.24), by=go>.02&&fp?.007*Math.sin(ph*TAU*2)*go:0; lowF.y+=by; P.puck=0; P.leftUp=false;
  if(st.smoke){ const {t:q,type}=st.smoke, C=SMOKE[type]||SMOKE.cig, A=smokeAt(q), pipe=!C.len, tray=!fp&&st.tray, freeL=!st.held?.length&&!(st.umb>0)&&!st.pet&&!st.punch; busy[1]=true; hide=hide===1?-1:hide;
    // the head goes down to the flame, back a little with the smoke, and the lips close round it
    if(!fp){ const down=win(q,.6,1.2,2.2,2.8)*.15, ex=A.exhale; P.head.rotation.x+=-down-.035*A.k+.13*ex; P.head.rotation.y+=.2*ex*(A.rest===1?-1:1); F.rotation.x+=.022*A.draw; P.puck=Math.max(A.draw,ex*.9,A.k*.45);
      lip.copy(LIP).sub(P.head.position).applyEuler(P.head.rotation).add(P.head.position); }
    const mouthQ=pipe?Q.mouth:QS.mouth, tip=C.tip.clone().applyEuler(_e.set(C.rx,0,0)).add(C.at), at=lipAt(mouthQ,tip,lip), drift=V(.006*Math.sin(t*.7),.007*Math.sin(t*.9+1),.005*Math.sin(t*.6+2)).multiplyScalar(1-A.k);
    // between draws. Standing: the arm down by the side, or the forearm up and the other hand under its elbow; at a table the wrist on its edge; otherwise the wrist on the thigh
    let p,qr,hint=V(.45,-1,.12), fold=0; if(pipe){ p=fp?V(.17,1.415,-.42):table?V(.2,1.13+rise,-.3):V(.2,1.12,-.24); qr=Q.hold; } else if(fp){ p=V(.185,1.4,-.4); qr=QS.up; }
    else if(table){ const up=A.rest===1; p=up?V(.24,Math.max(1.3,table.y+.2),-.25):V(.2,table.y+.05,-Math.min(table.z+.1,far)); qr=up?QS.up:QS.table; if(!up) hint=V(.95,-.25,.3); }
    else if(sit){ p=V(.17,1.03,-.27); qr=st.seat.low?QS.table:QS.knee; hint=V(.9,-.5,.4); }
    else if(A.rest===1||go>.3||cr>.2){ p=V(.29,.875,-.035-.05*go); qr=QS.low; hint=V(.5,-.4,1); }
    else { p=V(.2,1.215,-.235); qr=QS.up; hint=V(.25,-1,.1); fold=freeL&&!st.emote&&!P.carry?1:0; }
    p.y+=by; let k=A.k, c0=C.c[0], c1=C.c[1], mix=k;
    p=along(p.add(drift),at,k); let qq=qr.clone().slerp(mouthQ,k), knock=0;
    // the ash: over the tray if there is one in reach, or down at the side; the first finger knocks it off
    const off=C.at.clone().add(V((P.cigL||C.len||.05)+.004,0,0)), over=(qt,d)=>{ const w=lipAt(qt,off,tray.clone().add(V(0,d,0))), sh=P.arm[1].position, r=w.clone().sub(sh); if(r.length()>L1+L2-.01) w.copy(sh).add(r.setLength(L1+L2-.01)); return w; };
    if(A.tap>0&&!pipe){ const qt=tray?QS.tray:QS.flick; p.lerp(tray?over(qt,.03):fp?V(.24,1.37,-.4):sit?V(.27,1.05,-.27):V(.31,1.03,-.2),A.tap); qq.slerp(qt,A.tap); knock=Math.max(0,Math.sin(A.tapT*13))*(A.tapT>0&&A.tapT<.73?1:0); p.y+=.008*knock; }
    // put out: pressed down and turned in the tray, or in a little tin from the pocket
    if(A.stub>=0&&!pipe){ const w=win(A.stub,0,.75,2.35,3.1), press=win(A.stub,.8,1,1.9,2.1), tin=V(.04,fp?1.39:1.08,fp?-.45:-.3), T=tray||tin, qt=QS.stub; off.copy(GRIP).add(V(0,-(P.cigL||.03)-.002,0)); const goal=tray?over(qt,.04-.033*press):lipAt(qt,off,tin.clone().add(V(0,.045-.033*press,0))); goal.x+=.006*press*Math.sin(A.stub*15); p.lerp(goal,w); qq.slerp(qt,w); c0+=.24*w; c1+=.1*w; fold=0;
      if(!tray&&freeL){ const s=win(A.stub,0,.6,2.4,3.1); if(s>.02){ reach(P,0,V(.16,.95,-.12).lerp(V(-tin.x+.05,tin.y-.02,tin.z+.09),s),V(.7,-.9,.2),QS.tin); curl(P.hand[0],.45); busy[0]=P.leftUp=true; } } }
    reach(P,1,p,hint.lerp(V(.85,-1,.05),mix),qq); curl(P.hand[1],c0+.05*A.draw,c1,.17); if(knock) for(const f of P.hand[1].userData.fs[2]) f.rotation.z-=.5*knock; bob+=.02*k; P.mouthK=k;
    // the match, struck and brought up in the left hand
    if(A.match>-.55&&A.match<2.1&&freeL){ const m=A.match, w=win(m,-.55,-.05,1.55,2.1), end=C.lit.clone().applyEuler(_e.set(C.rx,0,0)).add(C.at).applyQuaternion(mouthQ).add(at).add(V(0,pipe?.008:-.012,0)), str=V(.03,lip.y-.24,lip.z-.17), goal=str.lerp(end,ss(m,.12,.62)); goal.x+=.05*(1-ss(m,-.12,.05))-.0; if(m>1.35&&m<1.8) goal.x+=.03*Math.sin(m*42); goal.y-=.06*ss(m,1.3,1.6);
      goal.x*=-1; const wr=goal.sub(V(-.012,-.128,-.03).applyQuaternion(QS.match)); reach(P,0,V(.17,1.0,-.16).lerp(wr,w),V(.6,-1,.1),Q.hold.clone().slerp(QS.match,w)); curl(P.hand[0],.42,.6); busy[0]=P.leftUp=true; }
    // the left arm across, its hand under the other elbow
    else if(fold&&!fp&&!busy[0]&&idle>.6&&A.stub<0&&q>5){ reach(P,0,V(-.135,1.075,-.165),V(.7,-1,.1),QS.arm); curl(P.hand[0],.6); busy[0]=true; } }
  const held=st.held||[]; P.slot=[]; let hub=null; if(fp) for(let i=0;i<2;i++){ P.arm[i].scale.setScalar(1); P.hand[i].scale.setScalar(1); } held.forEach(it=>{ const C=ITEM[it.kind]; if(!C){ P.slot.push(-1); return; } let i=C.pick?0:1; if(busy[i]) i=1-i; if(busy[i]){ P.slot.push(-1); return; } busy[i]=true; P.slot.push(i); if(hide===i) hide=-1;
    const b=it.bite??-1, s=it.sip??-1, my=v=>i?v.clone():mv(v), gk=st.emote&&st.emote[0]==='give'?ss(st.emote[1],0,.35)*(1-ss(st.emote[1],.9,1.4)):0, gv=fp?V(.09,1.4,-.52):V(.05,1.2,-.46);   // held out to someone
    // the lips where the head has them now, back with a bottle, down to a straw or a spoon
    const lp=lip.clone(); if(!fp){ lp.copy(LIP).sub(P.head.position).applyEuler(_e.set(P.head.rotation.x+(S.bob||0),P.head.rotation.y,0)).add(P.head.position); } const mouth=my(lp); curl(P.hand[i],C.c[0],C.c[1]);
    // where it is taken from; what is too far for the arm is leaned towards (w 0–1: the reaching out). In
    // first person there is only the arm, which is made longer instead, the hand staying its size (long, to)
    let long=1; const sh=P.arm[i].position, to=p=>{ if(long===1) return p; P.arm[i].scale.setScalar(long); P.hand[i].scale.setScalar(1/long); const o=my(sh); return p.sub(o).divideScalar(long).add(o); };
    const from=w=>{ const v=it.src.clone(), far=clamp(v.distanceTo(sh)-.55,0,.4)*w; if(fp){ long=1+far/.5; return my(v); } F.rotation.x-=Math.min(.55,far*1.6); return my(v.sub(sv.set(0,.9+fy0,0)).applyQuaternion(F.quaternion.clone().invert()).add(sv.set(0,.9,0))); };
    if(C.drink){ const D=it.dur||2.4, g=it.src?GRAB:.05, k=ss(s,g,g+.6)*(1-ss(s,D-g-.6,D-g)), up=ss(s,g+.4,g+.8)*(1-ss(s,D-g-.95,D-g-.5)), th=up*lerp(C.tilt[1],C.tilt[0],it.left??1), low=fp?V(.18,1.4-.35*Math.max(0,(it.mid||0)-.03),-.42):C.low.clone(); if(table&&!fp) low.set(.18,Math.max(low.y,1.12+rise),-.32); low.y+=by; low.lerp(gv,gk);
      const q=Q.cup.clone().slerp(Q.drink,k).premultiply(_qx.setFromAxisAngle(X1,th)), rim=it.tip?V(it.tip[0],it.tip[2],-it.tip[1]).add(C.at).applyQuaternion(q):C.at.clone().applyQuaternion(q).add(V(0,it.top||.07,it.r||.03).applyQuaternion(_qx)), at=mouth.clone().add(V(0,-.003,it.tip?-.006:.004)).sub(rim);
      let rest=low; if(it.src&&s<D){ const c=from(ss(s,0,g)*(1-ss(s,g,g+.5))+ss(s,D-g-.5,D-g)*(1-ss(s,D-g,D))).add(V(0,it.mid||0,0)).sub(C.at.clone().applyQuaternion(Q.cup)); rest=low.clone().lerp(c,ss(s,0,g)*(1-ss(s,D-g,D))); if(s<g*.8||s>D-g*.8) curl(P.hand[i],.25); }
      reach(P,i,to(along(rest,at,k)),V(.8,-.7+.45*th,.2),q); bob+=C.back*up*(1.25-.5*(it.left??1)); P.puck=Math.max(P.puck,up*(it.tip?.9:.35)); }
    else if(C.pick){ const p=fp?V(.15,1.36,-.42):table?V(.15,1.13+rise,-.3):V(.13,1.1,-.25); p.y+=by; p.lerp(gv,gk); const q=C.flat?Q.flat:it.kind==='bag'?Q.bag:Q.cup; reach(P,i,p,V(.8,-.7,.2),q); hub=my(C.at.clone().applyQuaternion(q).add(p).add(V(0,C.hub,0))); }
    else if(C.nib||C.len){ // to the dish (or what the other hand holds), and up to the mouth
      const low=fp?V(.16,1.4,-.42):lowF.clone(), over=it.src?from(ss(b,0,.45)*(1-ss(b,.6,1.1))):my(hub||(fp?V(.06,1.2,-.5):V(.06,table?table.y+.1:1.02,-.4))), t1=C.len?1.5:1.9, a=ss(b,0,.45), u=ss(b,.6,1.12), o=ss(b,t1,t1+.5), Lq=C.nib?Q.hold:TOOL.low, Dq=C.nib?Q.pick:TOOL[it.kind], Mq=C.nib?Q.mouth:TOOL.mouth;
      // of a piece in the fingers one bite is taken, then the rest
      const end=C.nib?C.at:TIP.clone().multiplyScalar(C.len).add(C.at), at=C.nib?C.at.clone().add(V((it.r||.02)*lerp(-.8,.15,ss(b,1.3,1.55)),0,0)):end, press=win(b,.38,.48,.52,.62);
      const dip=lipAt(Dq,end,over.add(V(0,.012-.012*press,0))), eat=lipAt(Mq,at,mouth.clone().add(V(0,0,C.len?.014:0))); let p, q; if(b<.6){ p=low.lerp(dip,a); q=Lq.clone().slerp(Dq,a); } else if(b<t1){ p=along(dip,eat,u); q=C.len?bez(Dq,TOOL.side,Mq,u):Dq.clone().slerp(Mq,u); } else { p=along(eat,low,o); q=C.len?bez(Mq,TOOL.side,Lq,o):Mq.clone().slerp(Lq,o); }
      reach(P,i,to(p),HINT,q); if(C.nib&&b<.42) curl(P.hand[i],.25,.4); bob-=(it.kind==='spoon'?.13:.08)*win(b,.6,1.1,1.5,2); if(b>1.35) S.chew=t+1.5; }
    else { const k=b>=0&&b<2?ss(b,.05,.6)*(1-ss(b,1.3,2)):0; reach(P,i,along(lowF.clone().lerp(gv,gk),lipAt(Q.mouth,C.at.clone().add(V(-.022,0,0)),mouth),k),HINT,Q.hold.clone().slerp(Q.mouth,k)); bob-=.07*k; if(b>1&&b<2) S.chew=t+1.6; } });
  if(t<(S.chew||0)) chew=Math.abs(Math.sin(t*9))*ss(S.chew-t,0,.4);
  // at work with things on a table
  let bend=0; const work=[0,0]; S.tw=lerp(S.tw||0,st.tools?1:0,ez(7)); if(st.tools||S.bend>.002||P.longer){
    // the hand with nothing to do lies on the edge of the table, or on the knee, and stays there however the trunk turns; every reach sets out from that place and comes back to it
    const lay=i=>{ const s=i?1:-1; return {rest:1,p:table?V(s*.2,table.y+.022,-(table.z+.09)):st.seat.low?V(s*.25,st.seat.floor+.185,-.25):V(s*.11,.985,-.24),q:i?Q.lap:mq(Q.lap),at:V(0,-.06,0),c:[.16,.2],k:1}; };
    const T=!st.tools?[[],[]]:fp||!sit?st.tools:st.tools.map((L,i)=>[lay(i),...L]), far=i=>{ let d=.4; for(const g of T[i]) if(!g.rest) d=lerp(d,g.p.distanceTo(sv.copy(P.arm[i].position).add(F.position)),g.k); return d; };
    if(!fp){ bend=clamp((Math.max(...[0,1].map(i=>T[i].length&&!busy[i]?far(i):0))-.38)*(sit&&st.seat.low?1.4:1.7),0,sit&&st.seat.low?1.2:.72); S.bend=lerp(S.bend||0,bend,ez(14));   // it leans towards the thing, not only straight ahead
      let x=0, y=0, z=0, K=0; for(const L of T) for(const g of L) if(!g.rest){ x+=g.p.x*g.k; y+=g.p.y*g.k; z+=Math.min(0,g.p.z)*g.k; K+=g.k; } const a=K>.01?Math.atan2(-x/K,.2-z/K):0, w=Math.min(1,K);   // the shoulders turn with the work, and the eyes go to it
      S.twist=lerp(S.twist||0,clamp(a*lerp(.65,1.15,Math.min(1,bend/.25)),-.85,.85)*w,ez(6)); S.lk=lerp(S.lk||0,clamp(a*1.25-S.twist,-.6,.6)*w,ez(5)); S.dn=lerp(S.dn||0,K>.01?clamp(Math.atan2(1.5-y/K,Math.hypot(x/K,z/K-.12))-S.bend-.35,0,.6)*w:0,ez(5)); P.head.rotation.y+=S.lk; P.head.rotation.x-=S.dn; F.quaternion.multiply(_qx.setFromAxisAngle(sv.set(0,1,0),S.twist)).multiply(_qx.setFromAxisAngle(X1,-S.bend)); }
    const inv=F.quaternion.clone().invert(), loc=v=>fp?v.clone():v.clone().sub(V(fx0,fy0+.9,0)).applyQuaternion(inv).add(V(0,.9,0)); P.longer=false;
    for(let i=0;i<2;i++){ const L=T[i], sh=P.arm[i].position; if(fp){ const o=P.arm[i].userData, k=o.k=lerp(o.k||0,L.length?1:0,ez(6)); o.at=o.at||sh.clone(); sh.copy(o.at); if(L.length) sh.lerp(V(o.at.x*2.1,o.at.y-.05,o.at.z),k); const w=L.length?far(i):0; if(w>.47) sh.lerp(L[L.length-1].p,Math.min(.32/w,1-.47/w)); }
      if(!L.length){ if(!busy[i]){ P.arm[i].scale.setScalar(1); P.hand[i].scale.setScalar(1); } continue; } if(busy[i]) continue; busy[i]=true; P.leftUp=P.leftUp||!i; if(hide===i) hide=-1;
      const W=L.map(g=>{ const q=fp?g.q.clone():g.q.clone().premultiply(inv), at=i?g.at.clone():V(-g.at.x,g.at.y,g.at.z); return {q,t:loc(g.p).sub(at.applyQuaternion(q))}; }); let D=.4, ca=.2, cb=.2; L.forEach((g,j)=>{ D=lerp(D,W[j].t.distanceTo(sh),g.k); });
      const long=clamp(D/.495,1,fp?2.2:sit&&st.seat.low?1.75:1.55); P.arm[i].scale.setScalar(long); P.hand[i].scale.setScalar(1/long); if(long>1) P.longer=true;
      // from one place to the next the hand goes straight there, not each joint by itself
      let gt=null, gq=null, free=1, low=0; L.forEach((g,j)=>{ const t=W[j].t.sub(sh).divideScalar(long).add(sh); if(!gt){ gt=t; gq=W[j].q; } else { gt.lerp(t,g.k); gq.slerp(W[j].q,g.k); } free*=1-g.k; low=lerp(low,g.low&&!fp?1:0,g.k);
        const c=ss(g.k,.65,1); ca=lerp(ca,g.c[0],c); cb=lerp(cb,g.c[1],c); work[i]=Math.max(work[i],ss(g.k,0,.6)*(fp||!sit?1:S.tw**.5)); });
      const own=[P.arm[i],P.el[i],P.hand[i]], was=free>0&&own.map(o=>o.quaternion.clone()); reach(P,i,i?gt:mv(gt),V(lerp(.85,.4,low),lerp(-.6,-1,low),lerp(.25,.12,low)),i?gq:mq(gq)); if(was) own.forEach((o,n)=>o.quaternion.copy(was[n].slerp(o.quaternion,1-free))); curl(P.hand[i],ca,cb); }
    }
  // a hand held out to something low (a cat): pet {p where, k 0–1 how far out, hold: with what is in it}
  if(st.pet){ const w=st.pet; busy[1]=true; const qq=Q.hold.clone().slerp(Q.pat,w.hold?.45*w.k:w.k); reach(P,1,lowF.clone().lerp(w.hold?lipAt(qq,ITEM.churu.at.clone().add(V(-.071,0,0)),w.p):w.p,w.k),HINT,qq); if(w.hold) curl(P.hand[1],.42,.65); else curl(P.hand[1],.16); }
  // the left forearm held out for a parrot to stand on (vr/_parts/18i-macaws.js): perch {p where the hand is, k 0–1 how far out}
  if(st.perch&&!busy[0]){ const w=st.perch; busy[0]=true; if(hide===0) hide=-1; reach(P,0,V(.17,1.12,-.24).lerp(V(-w.p.x,w.p.y,w.p.z),w.k),V(.75,-.75,.2),Q.hold); curl(P.hand[0],.75); }
  if(st.punch>0){ const k=Math.sin((1-st.punch)*Math.PI); reach(P,1,V(.2,1.2,-.16).lerp(fp?V(.05,1.42,-.5):V(.05,1.33,-.5),k),HINT,Q.fist); curl(P.hand[1],1); }
  // an umbrella over the shoulder, in the hand that is free (P.brolly: which one, 1 the right; vr/_parts/18r-rain.js puts it there)
  if(st.umb>0&&!fp){ const i=busy[0]&&!busy[1]?1:0; P.brolly=i; if(!busy[i]){ busy[i]=true; if(hide===i) hide=-1; reach(P,i,V(.15,1.12,-.27),V(.7,-1,.1),Q.cup); curl(P.hand[i],.85,.8); } }
  if(P.carry){ P.carry.visible=!busy[0]&&!sit&&!(st.emote&&!fp); if(P.carry.visible&&!sit) curl(P.hand[0],P.look.a==='book'?.35:.75); }
  // everything eases to where it should be
  const k=S.init?ez(st.punch>0?40:17):1; S.init=1; [...P.arm,...P.el,...P.hand].forEach((o,i)=>{ P.cur[i].slerp(o.quaternion,Math.max(k,work[i%2])); o.quaternion.copy(P.cur[i]); });
  for(let i=0;i<2;i++) P.hand[i].visible=hide!==i;
  P.busy=busy; S.bob=(S.bob||0)+(bob-(S.bob||0))*ez(10);
  if(!fp){ P.lips.scale.set((1+chew*.6)*(1-.45*(P.puck||0)),1-chew*.25+.9*(P.puck||0),1); P.lips.position.y=-.053-chew*.003; P.head.rotation.x+=S.bob+.012*chew; if(P.tail){ P.tail.rotation.x=-.14+Math.min(.3,S.v*.09)+Math.cos(ph*TAU*2)*.06*go; P.tail.rotation.z=-s1*.14*go; }
    // the trunk bends at the waist, not at the floor
    sv.set(0,.9,0).applyEuler(F.rotation); F.position.set(fx0-sv.x,fy0+.9-sv.y,-sv.z);
    if(P.skirt) drape(P); } }
// the skirt follows the legs: each point hangs on the thigh and shin of the nearer leg, blended across the middle
const lm=[new THREE.Matrix4(),new THREE.Matrix4()], km=[new THREE.Matrix4(),new THREE.Matrix4()], a1=V(), a2=V(), out=V();
// the cloth behind hangs from the leg that is further back, so it is not pulled in after the one stepping forward
function drape(P){ const {k,rest}=P.skirt, p=k.geometry.attributes.position, seat=P.s.sit>.5; for(let i=0;i<2;i++){ P.leg[i].updateMatrix(); P.kn[i].updateMatrix(); lm[i].copy(P.leg[i].matrix); km[i].copy(lm[i]).multiply(P.kn[i].matrix); }
  // cross-legged, the cloth is wrapped about the legs instead
  const wrap=seat&&P.lowSit; k.visible=!wrap; for(const w of P.wrap) w.visible=wrap; if(wrap) return;
  const hy=P.leg[0].position.y-.88, sh=seat?1:.55, hem=P.o.dress?.92:Math.min(.92,P.o.hem+.02), sn=Math.sin(P.F.rotation.x), cs=Math.cos(P.F.rotation.x);   /* under a jacket it stays put, and the waist leans with the back */  for(let n=0;n<p.count;n++){ const x=rest[n*3], y=rest[n*3+1], z=rest[n*3+2], w=ss(x,-.085,.085), top=ss(y,hem-.16,hem), low=ss(.5-y,-.07,.07)*sh; out.set(0,0,0);
    const bk=seat?0:.85*ss(z,-.03,.09), d=lm[1].elements[6]-lm[0].elements[6], w1=lerp(w,ss(d,.25,-.25),bk*ss(Math.abs(d),.05,.4));
    for(let i=0;i<2;i++){ const q=i?w1:1-w1; if(q<.001) continue; const lx=x-(i?.078:-.078); a1.set(lx,y-.88,z).applyMatrix4(lm[i]); if(low>0){ a2.set(lx,y-.46,z).applyMatrix4(km[i]); a1.lerp(a2,low); } out.addScaledVector(a1,q); }
    p.setXYZ(n,lerp(out.x,x,top),lerp(out.y,.9+hy+(y-.9)*cs-z*sn,top),lerp(out.z,z*cs+(y-.9)*sn,top)); } p.needsUpdate=true; k.geometry.computeVertexNormals(); }

/* ---------- food: made to be held, and to get smaller. left: 1 whole … 0 gone. The bitten side shows the inside */
function food(kind,col,inside,label){ const g=new THREE.Group(); g.userData.kind=kind; const add=(ge,m,x=0,y=0,z=0)=>{ const k=new THREE.Mesh(ge,m); k.position.set(x,y,z); k.castShadow=true; g.add(k); return k; };
  let len=0, src=null, body=null, flesh=null;
  if(kind==='cake'||kind==='bar'||kind==='mango'){ len=kind==='mango'?.1:kind==='bar'?.075:.052; const ge=kind==='mango'?new THREE.SphereGeometry(.05,24,16).scale(1,.72,.78):new THREE.BoxGeometry(len,kind==='bar'?.05:.034,kind==='bar'?.01:.034,12,5,5); body=add(ge,mat(col,.7)); src=ge.attributes.position.array.slice(); flesh=add(kind==='mango'?new THREE.CircleGeometry(1,20):new THREE.PlaneGeometry(1,1),mat(inside||col,.75,{side:THREE.DoubleSide})); flesh.rotation.y=-Math.PI/2; flesh.visible=false;
    if(kind!=='mango'){ const w=add(new THREE.BoxGeometry(len*.46,(kind==='bar'?.05:.034)+.004,(kind==='bar'?.01:.034)+.004),mat(label||0xf3eee2,.9),len*.29); g.userData.wrap=w; } }
  if(kind==='bag'){ const pillow=(w,h,t,e,m)=>{ const ge=new THREE.BoxGeometry(1,w,h,2,12,16), p=ge.attributes.position; for(let i=0;i<p.count;i++){ const a=Math.abs(p.getY(i)/.13)*2, b=Math.abs(p.getZ(i)/.17)*2; p.setX(i,Math.sign(p.getX(i))*(e+t*Math.pow(Math.max(0,(1-a**3)*(1-b**3)),.6))); } ge.computeVertexNormals(); return add(ge,m,0,0,-.028); };
    pillow(.13,.17,.024,.0012,mat(col,.42)); pillow(.074,.06,.024,.002,mat(0xf5efe2,.6)); }
  if(kind==='churu'){ // a squeeze stick for cats: the flat sleeve, its label, the open end and the paste
    add(new THREE.CapsuleGeometry(.0085,.088,6,14).rotateZ(Math.PI/2).scale(1,1,.55),mat(0xf4ead2,.45)); add(new THREE.CylinderGeometry(.0089,.0089,.046,16).rotateZ(Math.PI/2).scale(1,1,.58),mat(col,.5),.012); add(new THREE.CylinderGeometry(.0034,.0062,.016,12).rotateZ(Math.PI/2),mat(0xf4ead2,.45),-.058); add(new THREE.SphereGeometry(.0052,12,10).scale(1.5,1,1),mat(0xe9c98a,.35),-.069); }
  g.userData.setLeft=f=>{ if(!src) return; f=clamp(f,0,1); if(g.userData.left===f) return; g.userData.left=f; g.visible=f>0; const cut=len/2-len*f, p=body.geometry.attributes.position; let r=0, rz=0; for(let i=0;i<p.count;i++){ const x=src[i*3], y=src[i*3+1], z=src[i*3+2]; let q=y, w=z; if(x<cut&&kind==='mango'){ const R=Math.sqrt(Math.max(0,.0025-cut*cut)), n=Math.hypot(y/.72,z/.78)||1e-6, k=Math.min(1,R/n); q=y*k; w=z*k; } p.setXYZ(i,Math.max(x,cut),q,w); }
    p.needsUpdate=true; body.geometry.computeVertexNormals(); flesh.visible=f<1; flesh.position.x=cut-.0006; if(kind==='mango'){ const R=Math.sqrt(Math.max(0,.0025-cut*cut)); flesh.scale.set(R*.78,R*.72,1); } else flesh.scale.set((kind==='bar'?.01:.034)*.94,(kind==='bar'?.05:.034)*.94,1); const w=g.userData.wrap; if(w) w.visible=f>.3; };
  return g; }
// put a thing (or null) in hand i; its turn is the hand's own, mirrored on the left
function hold(P,i,obj,kind,smoke){ const C=smoke?SMOKE[kind]:ITEM[kind], s=i?1:-1; P.hand[i].add(obj); obj.position.set(C.at.x*s,C.at.y,C.at.z); if(smoke) obj.rotation.set(C.rx,0,0); }
return {build,tick,food,hold,dispose,drape,smokeAt,SMOKE_T,STUB,GRIP,GRAB,HAIRS,WEAR,SMOKE,ITEM}; };

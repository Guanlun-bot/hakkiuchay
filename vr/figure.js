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
   where along the side it starts to fall; bob: it turns in at the tips; tails: [x, y, z, how far out it hangs, plaited] */
const HAIRS={
  crew:{front:.92,side:1.42,nape:2.42,vol:.007,tuft:1}, part:{front:1,side:1.5,nape:2.5,vol:.02,part:.45,sweep:.2}, mid:{front:.8,side:1.56,nape:2.5,vol:.021,part:0,sweep:.42},
  curl:{front:1.12,side:1.55,nape:2.55,vol:.024,curl:1}, back:{front:.84,side:1.45,nape:2.5,vol:.015,lift:.012}, slick:{front:.8,side:1.36,nape:2.42,vol:.009,lift:.022,part:.62,sweep:.03,shine:.26},
  buzz:{front:.86,side:1.34,nape:2.36,vol:.0015}, wolf:{front:1.1,side:1.62,nape:2.1,vol:.022,drop:.1,from:1.72,curl:.45,part:.2,sweep:.1,shag:1},
  bob:{front:1.16,side:1.6,nape:2.1,vol:.016,drop:.15,from:1.12,bang:1,bob:1}, pixie:{front:1.1,side:1.6,nape:2.1,vol:.018,drop:.085,from:1.12,part:.5,sweep:.2,bob:1}, long:{front:.98,side:1.6,nape:2.1,vol:.014,drop:.33,from:1.2,part:0,sweep:.16},
  fringe:{front:1.19,side:1.6,nape:2.1,vol:.015,drop:.33,from:1.14,bang:1}, wavy:{front:.98,side:1.6,nape:2.1,vol:.02,drop:.27,from:1.15,part:.3,sweep:.18,wave:1}, half:{front:.96,side:1.6,nape:2.1,vol:.014,drop:.3,from:1.2,part:0,sweep:.1,knot:1},
  pony:{front:.92,side:1.46,nape:2.55,vol:.01,part:.3,sweep:.05,tails:[[0,-.035,.118,0]]}, twin:{front:1.14,side:1.48,nape:2.55,vol:.011,bang:1,tails:[[-.1,-.02,.045,-.2],[.1,-.02,.045,.2]]},
  braid:{front:.98,side:1.48,nape:2.55,vol:.012,part:.25,sweep:.12,tails:[[0,-.05,.112,0,1]]}, bun:{front:.9,side:1.44,nape:2.55,vol:.01,bun:1}};
let strandT=null; const strands=()=>{ if(strandT) return strandT; const c=document.createElement('canvas'); c.width=512; c.height=64; const g=c.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,512,64); let s=7; const R=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let i=0;i<420;i++){ g.fillStyle=`rgba(${R()<.6?'0,0,0':'255,255,255'},${.05+R()*.13})`; g.fillRect(R()*512,0,1+R()*2.4,64); } strandT=new THREE.CanvasTexture(c); strandT.wrapS=THREE.RepeatWrapping; strandT.colorSpace=THREE.SRGBColorSpace; return strandT; };
// under a hat the hair is pressed flat and its top is left off. over: how much further out long hair falls at the back, over a hood or a backpack
function hair(id,col,hat,over=0){ const o=HAIRS[id]||HAIRS.crew, G=new THREE.Group(), m=new THREE.MeshStandardMaterial({color:col,roughness:o.shine||.62,map:strands(),side:THREE.DoubleSide}), R=.106, NA=72, NV=34, pos=[], uv=[], idx=[], vol=hat?Math.min(o.vol,.005):o.vol;
  const lim=a=>{ const b=Math.abs(a); let f=o.front; if(o.part!=null){ const d=a-o.part; f+=o.sweep*(1-Math.exp(-(d*d)/.12))-.05; } if(o.bang) f+=.03*Math.sin(a*26); if(o.tuft) f+=.02*Math.sin(a*19); if(o.curl) f+=.07*o.curl*Math.sin(a*11);
    let t=lerp(f,o.side+.18,ss(b,.72,1.12)); t=lerp(t,o.side-.12,ss(b,1.28,1.5)); return lerp(t,o.nape-.16*(1-ss(b,2.1,2.8)),ss(b,1.68,2)); };
  for(let j=0;j<=NV;j++) for(let i=0;i<=NA;i++){ const a=-Math.PI+i/NA*TAU, b=Math.abs(a), v=j/NV, dk=o.drop?ss(b,o.from,o.from+.22):0, th=v*lim(a);
    let r=R+vol*Math.pow(Math.max(0,Math.cos(th*.72)),.6)*(1-Math.pow(v,5)*.75)+.0015;
    if(!hat){ if(o.lift) r+=o.lift*Math.exp(-((th-.6)**2)/.08)*Math.max(0,Math.cos(a)); if(o.curl) r+=.006*o.curl*Math.sin(a*13+th*9)*Math.sin(th*15)*ss(v,.08,.3); if(o.part!=null) r-=.006*Math.exp(-((a-o.part)**2)/.004)*(1-v)*ss(v,.1,.3); }
    let rr=r*Math.sin(th), y=r*Math.cos(th), out=0;
    if(dk>0){ const rad=R+vol*.75, arc=rad*Math.PI/2, s=v*(arc+o.drop*(o.shag?1+.2*Math.sin(a*13)-.5*(1-ss(b,1.8,2.6)):1)); let r1,y1; if(s<arc){ r1=rad*Math.sin(s/rad); y1=rad*Math.cos(s/rad); } else { const d=(s-arc)/o.drop; r1=rad+(o.bob?.006*Math.sin(d*Math.PI)-.012*d*d:-.004*d+.0024*d*d+.05*ss(d,.15,.62)*ss(b,1.9,2.5)*Math.min(1,o.drop/.2)); y1=arc-s; if(o.shag) r1-=.034*ss(d,0,.8); if(o.wave) r1+=.009*Math.sin(d*13+a*3)*d; }
      if(s>arc&&!o.bob) out=over*ss(s-arc,0,.15)*ss(b,1.7,2.5)*dk; rr=lerp(rr,r1,dk); y=lerp(y,y1,dk); }
    pos.push(Math.sin(a)*rr,y+.006,-Math.cos(a)*rr*1.04+.006+out); uv.push(i/NA*2,v); }
  for(let j=0;j<NV;j++) for(let i=0;i<NA;i++){ const p=j*(NA+1)+i, q=p+NA+1; idx.push(p,q,p+1,p+1,q,q+1); }
  const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); const M=new THREE.Mesh(g,m); M.castShadow=true; G.add(M); if(o.drop>.2){ M.frustumCulled=false; G.userData.long={k:M,rest:Float32Array.from(pos),drop:o.drop}; }
  G.userData.tails=(o.tails||[]).map(([x,y,z,out,plait])=>{ const t=new THREE.Group(); t.position.set(x,y,z+over*.5); t.rotation.set(-.14,0,out); t.userData.out=out; G.add(t); const put=(ge,mm,x=0,y=0,z=0)=>{ const k=new THREE.Mesh(ge,mm); k.position.set(x,y,z); k.castShadow=true; t.add(k); return k; };
    if(plait){ for(let i=0;i<9;i++){ const u=i/8, r=.024*(1-.4*u); for(const s of [-1,1]){ const k=put(new THREE.SphereGeometry(r,12,10),m,s*r*.42,-.02-i*.031-(s>0?.015:0),.004+.03*Math.sin(u*2.4)); k.scale.set(.86,1.15,.78); k.rotation.z=s*.6; } } put(new THREE.ConeGeometry(.013,.05,12),m,0,-.315,.024).rotation.x=Math.PI; put(new THREE.TorusGeometry(.0125,.005,6,14),mat(0x6e4a3c),0,-.292,.024).rotation.x=Math.PI/2; }
    else { const q=out?.86:1, pts=[[0,0],[.02,-.006],[.032,-.07],[.03,-.17],[.017,-.25],[0,-.28]].reverse().map(p=>new THREE.Vector2(p[0]*q,p[1]*q)); put(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(18).map(p=>(p.x=Math.max(0,p.x),p)),14),m); }
    put(new THREE.TorusGeometry(.018,.006,6,14),mat(0x6e4a3c),0,-.006).rotation.x=Math.PI/2; return t; });
  if((o.bun||o.knot)&&hat!=='full'){ const k=new THREE.Mesh(new THREE.SphereGeometry(o.knot?.034:.047,18,12),m); k.scale.set(1,.86,1); if(o.knot) k.position.set(0,.035,.125); else if(hat) k.position.set(0,-.05,.125); else k.position.set(0,.112,.075); k.castShadow=true; G.add(k); }
  return G; }

const mat=(c,r=.86,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
const SKIN0='#ddb593', METAL=mat(0x3a332d,.4,{metalness:.4}), GOLD=mat(0xc3a061,.32,{metalness:.8}), PEARL=mat(0xf3ece0,.25), CREAM=0xf1ede4;
const KEEP=new Set([METAL,GOLD,PEARL]), skins=new Map(), skinOf=c=>{ if(!skins.has(c)){ const m=mat(c,.72); skins.set(c,m); KEEP.add(m); } return skins.get(c); };   // shared by all the figures, so never thrown away with one

/* ---------- the wardrobe: c the chosen colour, w the colour chosen for trousers or skirt, f a woman's figure.
   ex: how far the cloth stands off the body; hem: where it ends; neck, placket, pockets, knots, lap: the front; outer, open, inner: worn open over
   another layer; suit: lapels; set: a whole set, with its own lower half — legs (what is on them), skirt (its hem), slit; sh: [shoes that go with it, their colour] */
const WEAR={
  tee:(c)=>({top:c,ex:.012,short:1,neck:'crew',hem:.84}),
  polo:(c)=>({top:c,ex:.01,short:1,neck:'shirt',placket:0xf6f3ec,btn:2,hem:.84}),
  overshirt:(c)=>({outer:1,top:c,inner:CREAM,neck:'crew',open:.36,ex:.004,roll:1,hem:.83}),
  hoodie:(c)=>({top:c,ex:.02,neck:'hood',hem:.86}),
  knit:(c)=>({top:c,neck:'shirt',collar:CREAM,ex:.008,hem:.86,sh:['loafer']}),
  shirt:(c)=>({top:tint(c,.55),neck:'shirt',placket:0xf6f3ec,ex:.018,hem:.82}),
  jacket:(c)=>({outer:1,top:shade(c,.8),inner:CREAM,neck:'crew',open:.24,ex:.006,rib:1,hem:.86,sh:['canvas',0x2b2a2d]}),
  crop:(c)=>({top:tint(c,.5),neck:'crew',ex:-.002,hem:.86,tuck:1}),
  cardigan:(c)=>({outer:1,top:c,inner:CREAM,neck:'crew',open:.34,hem:.88,sh:['loafer']}),
  trench:(c)=>({outer:1,suit:1,top:c,inner:0xf4f1ea,neck:'crew',ex:0,hem:.52,belt:shade(c,.8),sh:['boot']}),
  linen:(c)=>({top:tint(c,.6),neck:'mandarin',knots:shade(c,.75),ex:.014,hem:.8,sh:['cloth']}),
  suit:(c)=>({set:1,outer:1,suit:1,top:c,inner:0xf4f1ea,low:c,neck:'shirt',collar:0xf4f1ea,ex:-.004,hem:.8,sh:['oxford']}),
  skirtsuit:(c)=>({set:1,outer:1,suit:1,top:c,inner:0xf4f1ea,low:c,neck:'crew',ex:-.006,hem:.84,skirt:.5,flare:-.006,snug:1,narrow:1,sh:['heel',0x2a211d]}),
  shirtdress:(c)=>({set:1,top:c,dress:1,one:1,skirt:.36,flare:.1,neck:'shirt',placket:0xf6f3ec,short:1,ex:-.002,hem:.88,belt:0x6b4a34,sh:['loafer']}),
  dress:(c)=>({set:1,top:c,dress:1,one:1,skirt:.42,flare:.07,neck:'crew',short:1,ex:.002,hem:.88,sh:['sandal']}),
  kimono:(c,w,f)=>({set:1,top:c,legs:0xf1ede4,dress:1,one:1,skirt:.1,flare:f?-.012:-.004,neck:'v',ex:f?.008:.012,hem:.86,kim:1,obi:f?0xc9a05e:0x2b2a2d,sleeve:f?.34:.24,haori:f?0:shade(c,.45),sh:['geta']}),
  robe:(c)=>({set:1,top:c,legs:0x34353a,dress:1,one:1,slit:1,skirt:.17,flare:.004,neck:'mandarin',lap:shade(c,.72),ex:.02,hem:.86,sh:['cloth']}),
  zhongshan:(c)=>({set:1,top:c,low:shade(c,.8),neck:'shirt',placket:shade(c,.5),pockets:shade(c,.86),ex:.012,hem:.83,sh:['oxford']}),
  aodai:(c)=>({set:1,top:c,legs:0xf4f0e6,pants:1,dress:1,one:1,slit:2,skirt:.2,flare:.034,neck:'mandarin',lap:shade(c,.86),ex:-.004,hem:.88,sh:['heel',0xe9dfcb]}),
  qipao:(c)=>({set:1,top:c,dress:1,one:1,skirt:.3,flare:.002,neck:'mandarin',lap:shade(c,.55),short:1,ex:-.002,hem:.88,narrow:1,sh:['heel']}),
  aoqun:(c)=>({set:1,top:tint(c,.35),low:shade(c,.7),legs:shade(c,.7),skirt:.14,neck:'mandarin',knots:shade(c,.6),bell:1,ex:.014,hem:.82,sh:['cloth']})};
// trousers: r the radii at the hip, above and below the knee, at the ankle (or, short, just above the knee); or a skirt: its hem and how it widens
const LOWS={straight:{r:[.076,.062,.0615,.052]},slim:{r:[.073,.054,.0535,.04]},wide:{r:[.08,.08,.08,.086]},jeans:{r:[.076,.061,.0605,.052],cuff:1},jogger:{r:[.079,.066,.066,.05],rib:1},cropped:{r:[.076,.064,.0635,.06],crop:1},shorts:{r:[.079,.082],short:1},
  aodai:{r:[.064,.06,.06,.076]}, skirt:{skirt:.3,flare:.075}, pencil:{skirt:.47,flare:-.008,narrow:1}, pleat:{skirt:.44,flare:.09,pleat:1}};
const half=()=>new THREE.SphereGeometry(.05,20,12,0,TAU,0,Math.PI/2), cyl=(a,b,h)=>new THREE.CylinderGeometry(a,b,h,20), up=(r,a=18)=>new THREE.SphereGeometry(r,a,10,0,TAU,0,Math.PI/2);
// shoes on an ankle: add(geometry, material, x, y, z, ankle); M(colour, roughness) a material; C the chosen colour or nothing; S the skin
// F: what of it is the foot in the shoe, which goes along when the shoe comes off. HOLE: where the shoe is open at the top then [height, back, radius]
const HOLE={cloth:[.0125,.008,.032],sneaker:[.0205,.008,.032],canvas:[.0855,.001,.038],loafer:[.0065,.01,.031],oxford:[.015,.008,.031],boot:[.1305,-.01,.044]};
const SHOES={
  cloth:(an,add,M,C,S,F)=>{ const c=M(C||0x25211f,.8); add(up(.05),c,0,-.042,-.035,an).scale.set(.88,1.15,2.15); add(cyl(.036,.042,.05),M(CREAM,.86),0,-.01,.008,F); add(cyl(.05,.05,.018),M(0xe9e4d8,.8),0,-.047,-.035,an).scale.set(.92,1,2.2); },
  sneaker:(an,add,M,C)=>{ const w=M(C||0xf4f1ea,.75), b=M(C?0xf4f1ea:0x5d7390,.8); add(half(),w,0,-.036,-.035,an).scale.set(.9,1.1,2.15); add(cyl(.05,.052,.024),M(0xffffff,.8),0,-.044,-.035,an).scale.set(.95,1,2.22); add(cyl(.036,.043,.05),w,0,-.005,.008,an); for(const z of [-.05,-.068,-.086]) add(new THREE.BoxGeometry(.034,.004,.007),b,0,.0195-(-.05-z)*.42,z,an).rotation.x=-.35; add(new THREE.BoxGeometry(.03,.034,.006),b,0,-.012,.046,an).rotation.x=.12; },
  canvas:(an,add,M,C)=>{ const c=M(C||0x8c3b38,.9), w=M(0xf4f1ea,.8); add(half(),c,0,-.038,-.035,an).scale.set(.86,1,2.1); add(cyl(.05,.05,.022),w,0,-.045,-.035,an).scale.set(.92,1,2.2); add(up(.036,16),w,0,-.037,-.105,an).scale.set(1,.72,1); add(cyl(.0425,.0445,.11),c,0,.03,.001,an); for(let i=0;i<3;i++) add(new THREE.BoxGeometry(.026,.004,.006),w,0,.012+i*.024,-.0425+i*.0005,an); },
  loafer:(an,add,M,C,S,F)=>{ const k=Col(C||0x5a3a2a), c=M(k,.45), s=M(0x2a1f1a,.7); add(half(),c,0,-.04,-.035,an).scale.set(.84,.95,2.15); add(cyl(.05,.05,.014),s,0,-.049,-.035,an).scale.set(.88,1,2.18); add(cyl(.033,.04,.03),M(0xe9e4da,.9),0,.004,.01,F); add(new THREE.BoxGeometry(.066,.007,.02),M(shade(k,.75),.45),0,-.002,-.066,an).rotation.x=-.32; add(cyl(.036,.036,.014),s,0,-.05,.04,an); },
  oxford:(an,add,M,C)=>{ const c=M(C||0x1f1c1b,.28), s=M(0x151312,.6); add(half(),c,0,-.04,-.038,an).scale.set(.8,.98,2.25); add(cyl(.05,.05,.014),s,0,-.049,-.038,an).scale.set(.84,1,2.28); add(cyl(.035,.041,.045),c,0,-.008,.008,an); add(cyl(.036,.036,.016),s,0,-.049,.04,an); },
  boot:(an,add,M,C)=>{ const c=M(C||0x4b3527,.6), s=M(0x241c18,.8); add(half(),c,0,-.034,-.035,an).scale.set(.9,1.15,2.12); add(cyl(.05,.052,.026),s,0,-.043,-.035,an).scale.set(.93,1,2.2); add(cyl(.05,.0465,.17),c,0,.045,-.01,an); },
  sandal:(an,add,M,C,S,F)=>{ const c=M(C||0x7a5236,.7); add(half(),S,0,-.04,-.032,F).scale.set(.74,.8,1.95); add(cyl(.033,.036,.05),S,0,-.01,.008,F); add(cyl(.05,.05,.018),c,0,-.047,-.035,an).scale.set(.88,1,2.2); for(const [z,h,w] of [[-.09,-.014,.074],[-.045,.002,.078]]) add(new THREE.TorusGeometry(w/2,.0065,8,20,Math.PI),c,0,-.042,z,an).scale.set(1.04,(h+.052)/(w/2),2); add(new THREE.TorusGeometry(.036,.005,8,22),c,0,.004,.008,an).rotation.x=Math.PI/2; },
  heel:(an,add,M,C,S,F)=>{ const c=M(C||0x8f3f3c,.4); add(half(),S,0,-.03,-.02,F).scale.set(.66,.85,1.5); add(cyl(.032,.034,.05),S,0,-.008,.01,F); add(half(),c,0,-.043,-.075,an).scale.set(.72,.62,1.35); add(up(.04),c,0,-.036,.022,an).scale.set(.86,.85,1.02); add(cyl(.05,.05,.008),c,0,-.045,-.045,an).scale.set(.7,1,1.9); add(cyl(.022,.017,.034),c,0,-.042,.036,an); },
  slipper:(an,add,M,C,S,F)=>{ const c=M(C||0x6c7163,.95), s=M(CREAM,.9); add(half(),s,0,-.038,-.03,F).scale.set(.74,.85,1.95); add(cyl(.034,.038,.05),s,0,-.01,.008,F); add(cyl(.05,.05,.016),M(0xcdb792,.9),0,-.048,-.035,an).scale.set(.92,1,2.2); add(half(),c,0,-.042,-.072,an).scale.set(.9,1.1,1.42); },
  geta:(an,add,M,C,S,F)=>{ const w=M(0xf6f2e8,.9), k=M(0xb98d5c,.7), h=M(C||0x8f2f33,.8); add(half(),w,0,-.05,-.03,F).scale.set(.74,.95,1.95); add(cyl(.035,.039,.07),w,0,-.012,.008,F);
    add(new THREE.BoxGeometry(.084,.013,.205),k,0,-.0575,-.03,an); for(const z of [-.075,.022]) add(new THREE.BoxGeometry(.084,.024,.02),k,0,-.075,z,an);
    for(const s of [-1,1]) add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0,-.022,-.098),V(s*.02,-.0085,-.075),V(s*.036,-.022,-.04),V(s*.04,-.05,-.008)]),16,.0052,8),h,0,0,0,an); add(cyl(.0045,.0045,.03),h,0,-.036,-.1,an); }};
// a foot in a white sock (足袋), for where the shoes come off; its underside where the soles of the shoes are
const SOCK=0xeeebe2, sock=(add,m,p)=>{ add(half(),m,0,-.056,-.031,p).scale.set(.78,.95,2.05); add(cyl(.05,.05,.004),m,0,-.055,-.031,p).scale.set(.77,1,2.03); add(cyl(.034,.038,.07),m,0,-.016,.008,p); };
SHOES.bare=(an,add,M,C,S,F)=>sock(add,S,F);
const BUILD={slim:.88,mid:1,firm:1.14,full:1.32}, TALL={short:.93,mid:1,tall:1.07}, GETA=.031;
// how deep the trunk is, [height, in front, behind], as the household's own people (TRUNK_F, TRUNK_M in _parts/11b-npc-body.js)
const DEPTH={f:[[.77,.107,.109],[.86,.104,.113],[.95,.095,.092],[1.04,.088,.08],[1.13,.095,.084],[1.21,.108,.093],[1.28,.106,.096],[1.335,.09,.09],[1.368,.078,.08],[1.39,.066,.07],[1.42,.05,.052]],
  m:[[.77,.112,.107],[.86,.112,.11],[.95,.111,.1],[1.04,.111,.095],[1.15,.111,.098],[1.25,.109,.104],[1.31,.104,.104],[1.35,.095,.098],[1.374,.082,.088],[1.394,.07,.075],[1.42,.054,.057]]};
/* ---------- expressions. Brows: by both ends up, bi the inner, bo the outer; eyes: eh, ew their height and width, ed lower, lid a drooping lid, arc closed and
   smiling, wink the right one closed; mouth: mw half its width, mc its corners up, ms one corner higher, mo open (1 laughing, 2 round); blush */
const FACES={calm:{},smile:{mc:.005,mw:.016},happy:{arc:1,mo:1,blush:1,by:.003},stern:{bi:-.005,bo:.002,mc:-.002,mw:.012,eh:.8},sleepy:{lid:.0045,eh:.62,ed:-.003,by:.002,mw:.01},wow:{by:.011,eh:1.25,ew:1.1,mo:2},worry:{bi:.007,bo:-.003,mc:-.0045,mw:.012},wink:{wink:1,mc:.004,ms:-.002,mw:.015}};
const tube=(pts,r,n=14,closed)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(q=>V(...q)),!!closed),n,r,6,!!closed);
// the part of the face that moves, put on (again) whenever the expression changes: P.eyes is what blinks, P.lips what eats and draws on a pipe
function face(P,id){ const X=FACES[id]||FACES.calm, M=P.M, dark=M(0x2b211c,.5), hm=M(P.look.hc,.9), lip=M(0xa9685a,.8), old=P.face, G=P.face=new THREE.Group(), E=P.eyes=new THREE.Group(), K=P.lips=new THREE.Group(); P.faceId=id;
  if(old){ old.removeFromParent(); old.traverse(m=>{ if(m.isMesh) m.geometry.dispose(); }); } P.head.add(G); G.add(E,K); E.position.y=.002; K.position.set(0,-.053,-.0945);
  const add=(ge,m,p,x=0,y=0,z=0)=>{ const k=new THREE.Mesh(ge,m); k.position.set(x,y,z); p.add(k); return k; };
  for(const s of [-1,1]){ if(X.arc||(X.wink&&s>0)) add(tube([[s*.036-.013,-.004,-.0985],[s*.036,.0065,-.1015],[s*.036+.013,-.004,-.0985]],.0026),dark,E);
    else { add(new THREE.SphereGeometry(.0105,12,8),dark,E,s*.036,X.ed||0,-.0985).scale.set(X.ew||1,1.1*(X.eh||1),.5); if(X.lid) add(tube([[s*.036-.013,X.lid,-.099],[s*.036,X.lid+.001,-.1035],[s*.036+.013,X.lid,-.099]],.0022),dark,E); }
    const bi=X.bi||0, bo=X.bo||0, y=.031+(X.by||0)+(X.wink&&s<0?.006:0); add(tube([[s*.022,y+bi,-.1],[s*.037,y+(bi+bo)/2+.0025,-.0985],[s*.052,y+bo,-.093]],P.fem?.0026:.0038),hm,G);
    if(X.blush) add(new THREE.CircleGeometry(.012,16),M(0xd99a80,.9),G,s*.056,-.03,-.0835).rotation.set(0,Math.PI-s*.62,0); }
  const w=X.mw||.015, c=X.mc||0, ms=X.ms||0, z=w*w*5;
  if(X.mo){ const S=new THREE.Shape(); if(X.mo===2) S.absellipse(0,0,.0075,.011,0,TAU); else { S.moveTo(-w,.005); S.quadraticCurveTo(0,.002,w,.005); S.quadraticCurveTo(w*.7,-.0165,0,-.0165); S.quadraticCurveTo(-w*.7,-.0165,-w,.005); }
    add(new THREE.ShapeGeometry(S,20),M(0x6e2f2b,.8),K,0,0,-.003).rotation.y=Math.PI; if(X.mo===1) add(new THREE.BoxGeometry(w*1.5,.0042,.001),M(0xf6f1e8,.6),K,0,.0015,-.0036); }
  else add(tube([[-w,c+ms,z],[0,-c*.6,-.001],[w,c-ms,z]],P.fem?.0028:.0026),lip,K);
  G.traverse(m=>{ if(m.isMesh) m.raycast=()=>{}; }); merge(G); }

// towel: in the bath — the clothes, the hat and what is carried are put away, a bath towel is wrapped round the plain body, the feet are bare
function build(look,color,{arms=false,towel=false}={}){ color=Col(color).lerp(Col(0xa39a8d),.16); const L=towel?{...look,h:'none',a:'none',nk:'none',sh:'bare',sc:'own'}:look, fem=L.g==='f', mm=new Map(), M_=(c,r=.86)=>{ const k=Col(c).getHex()+'|'+r; if(!mm.has(k)) mm.set(k,mat(c,r)); return mm.get(k); }, SKIN=skinOf(L.sk||SKIN0);
  const o=towel?{set:1,towel:1,top:L.sk||SKIN0,dress:1,one:1,short:1,skirt:.5,flare:.012,ex:-.002,hem:.84}:(WEAR[L.o]||WEAR.tee)(color,L.lc,fem), lo=LOWS[o.pants?'aodai':o.set?'straight':L.pt]||LOWS.straight; if(!o.set){ o.low=Col(L.lc||'#3f4247'); if(lo.skirt) Object.assign(o,{skirt:lo.skirt,flare:lo.flare,pleat:lo.pleat,narrow:lo.narrow}); }
  const bk=BUILD[L.b]||1, sh=(fem?.158:.19)*(1+(bk-1)*.75), wa=(fem?.106:.148)*(1+(bk-1)*1.5), hip=(fem?.152:.158)*(1+(bk-1)*1.1), dz=.77, ex=o.ex||0, eo=ex+(o.outer?.02:0), hem=o.hem, top=towel?SKIN:mat(o.top), tw=towel?mat(0xf3efe6,.95,{side:THREE.DoubleSide}):null, low=mat(o.low||o.top), g=new THREE.Group(), F=new THREE.Group(), H=new THREE.Group(); g.add(F,H);
  const shoe=o.kim||L.sh==='geta'?'geta':SHOES[L.sh]?L.sh:(o.sh||['sneaker'])[0], shoeC=L.sc&&L.sc!=='own'?L.sc:shoe===(o.sh||[])[0]?o.sh[1]:0;
  const P={g,F,H,look:L,o,fem,legR:[],trunk:[hip+.012+(o.haori?.03:0),.115*(1+(bk-1)*1.4)+ex+(o.haori?.035:.014)],M:M_,mats:mm,arm:[],el:[],hand:[],leg:[],kn:[],an:[],shoes:[],socks:[],geta:shoe==='geta'?GETA:0,hole:HOLE[shoe],tails:[],hipY:.88,tall:TALL[L.ht]||1,lift:shoe==='geta'?GETA:0,soft:[],wrap:[]};
  P.up=.88*(P.tall-1)+P.lift;   // how much taller than most, standing
  const add=(ge,m,x=0,y=0,z=0,p=F)=>{ const k=new THREE.Mesh(ge,m); k.position.set(x,y,z); k.castShadow=true; p.add(k); return k; };
  const lat=(pts,m,p=F,open=0)=>{ if(pts[0][1]>pts[pts.length-1][1]) pts=[...pts].reverse(); const c=new THREE.SplineCurve(pts.map(q=>new THREE.Vector2(...q))).getPoints(26).map(q=>(q.x=Math.max(0,q.x),q)); if(open) m.side=THREE.DoubleSide; const k=add(new THREE.LatheGeometry(c,30,Math.PI+open,TAU-2*open),m,0,0,0,p); k.scale.z=dz; return k; };
  // a grid of points laid as one piece of cloth: at(u, v) → [x, y, z], both 0–1
  const cloth=(at,NX,NY,m)=>{ const pos=[], idx=[]; for(let j=0;j<=NY;j++) for(let i=0;i<=NX;i++) pos.push(...at(i/NX,j/NY)); for(let j=0;j<NY;j++) for(let i=0;i<NX;i++){ const p=j*(NX+1)+i, q=p+NX+1; idx.push(p,q,p+1,p+1,q,q+1); } const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); ge.setIndex(idx); ge.computeVertexNormals(); m.side=THREE.DoubleSide; return add(ge,m); };
  if(!arms){
    // ---- how deep the trunk is at each height, c 1 in front, 2 behind, as a part of its width (K); and the bust, which falls as one soft form (bz)
    const D=fem?DEPTH.f:DEPTH.m, bl=1+(bk-1)*1.4, B=!fem?0:tw?.04:o.kim?.052:.07, RP=[[.8,hip],[.95,lerp(hip,wa,.22)],[1.06,wa+.01],[1.15,(wa+sh)/2+.002],[1.24,sh-.012],[1.335,sh-.004],[1.382,sh-.045],[1.405,.088],[1.44,.056]], rp=y=>{ let i=0; while(i<RP.length-2&&RP[i+1][0]<y) i++; const [a,p]=RP[i],[b,q]=RP[i+1]; return lerp(p,q,clamp((y-a)/(b-a),0,1)); };
    const tb=(y,c)=>{ let i=0; while(i<D.length-2&&D[i+1][0]<y) i++; const p=D[i], q=D[i+1]; return lerp(p[c],q[c],ss(y,p[0],q[0]))*bl; }, K0=(y,c)=>Math.min(1.25,(tb(y,c)+eo*.8)/((rp(y)+eo)*dz)), K=P.K=(y,c)=>hem<.7?lerp(1.06,K0(y,c),ss(y,.9,1.08)):K0(y,c);
    const bz=(x,y)=>B*ss(y,1.08,1.21)*(1-ss(y,1.225,1.365))*Math.max(Math.exp(-(((Math.abs(x)-.062)/.05)**2)),.74*Math.exp(-((x/.078)**2)));
    // ---- trunk: an inner layer, or an open outer one over it
    const body=(e,h,b=0)=>[[hip+e+b,h],...(h<.7?[[hip+e+b,.8]]:[]),[lerp(hip,wa,.22)+e+b*.5,Math.max(.94,(h+1.04)/2)],[wa+e*1.2+.01,1.06],[sh-.012+e,1.24],[sh-.004+e,1.335],[sh-.045+e*.7,1.382],[.088+e*.5,1.405],[.056+e*.35,1.425]];
    lat(body(o.outer?0:ex,o.outer?(o.skirt?.9:Math.max(.84,Math.min(.87,hem+.01))):hem),o.outer?M_(o.inner):top); if(o.outer&&!o.suit) lat(body(eo,hem,.006),top,F,o.open);
    // the trunk's radius at each height, for what is laid on it; sheet: a piece of cloth on it between two heights and two angles (0 the middle of the front)
    const prof=(e,h)=>{ const c=new THREE.SplineCurve(body(e,h).sort((a,b)=>a[1]-b[1]).map(q=>new THREE.Vector2(...q))).getPoints(80); return y=>{ let k=0; while(k<c.length-2&&c[k+1].y<y) k++; const a=c[k], b=c[k+1]; return lerp(a.x,b.x,clamp((y-a.y)/((b.y-a.y)||1),0,1)); }; };
    const sheet=(R,y0,y1,a0,a1,m,off=.004,NY=26,NX=14)=>cloth((u,v)=>{ const y=lerp(y0,y1,v), a=lerp(a0(y),a1(y),u), q=R(y)+off; return [Math.sin(a)*q,y,-Math.cos(a)*q*dz]; },NX,NY,m), all=[()=>0,()=>TAU];
    // the part of a long coat below the hips is carried by the legs as a skirt is (P.soft: every piece of cloth that hangs like that)
    const soft=(k,o)=>{ k.geometry.computeVertexNormals(); k.frustumCulled=false; H.add(k); P.soft.push(weave({k,rest:k.geometry.attributes.position.array.slice(),...o})); return k; }, tails=(R,y0,a0,a1,m,off=0,edge=0,NX=40)=>{ const k=sheet(R,y0,.92,a0,a1,m,off,14,NX), p=k.geometry.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,p.getZ(i)*K(p.getY(i),p.getZ(i)<0?1:2)); if(edge){ // its two borders in another colour, on the same threads
        const ix=k.geometry.index.array, A=[], B=[]; for(let i=0;i<ix.length;i+=6) (((i/6)%NX)<1||((i/6)%NX)>=NX-1?B:A).push(...ix.slice(i,i+6)); const g2=new THREE.BufferGeometry(); k.geometry.computeVertexNormals(); for(const n of ['position','normal']) g2.setAttribute(n,k.geometry.attributes[n]); g2.setIndex(B); const q=new THREE.Mesh(g2,edge); q.frustumCulled=false; q.castShadow=true; k.userData.all=ix; k.userData.edge=q; k.geometry.setIndex(A); }
      const c=soft(k,{hem:.92,coat:1}); if(edge) H.add(k.userData.edge); return c; };
    const R=prof(eo,hem), I=o.outer?prof(0,.84):R;   // the outermost layer, and what a tie lies on
    if(o.suit){ const by=1.1, op=y=>y>by?.62*Math.pow((y-by)/.32,.9):-.015; sheet(R,Math.max(hem,hem<.7?.86:0),1.405,op,y=>TAU-op(y),top,0,40,60); if(hem<.7) tails(o.skirt?y=>R(y)+Math.max(0,(o.flare+.012)*(.93-y)/(.93-o.skirt)-.012):R,hem,op,y=>TAU-op(y),mat(o.top),.0012);
      const lm=mat(shade(o.top,.86)); for(const s of [-1,1]) sheet(R,by,1.4,y=>s*op(y),y=>s*(op(y)+.02+.34*Math.sin(Math.PI*clamp((y-by)/.33,0,1)*.72)),lm,.006,30,8);
      const bt=M_(shade(o.top,.5),.6); for(const y of [1.085,1.0]) add(new THREE.SphereGeometry(.007,8,6),bt,.012,y,-(R(y)+.004)*dz); }
    if(o.belt){ const bm=mat(o.belt), w=o.suit?.045:.027; sheet(R,1.02+.03*(w<.03),1.065,...all,bm,.006,4,60); if(o.suit) add(new THREE.BoxGeometry(.045,.05,.008),bm,0,1.042,-(R(1.04)+.01)*dz); }
    if(o.rib){ const rm=M_(shade(o.top,.8),.95); sheet(R,hem,hem+.045,()=>o.open,()=>TAU-o.open,rm,.004,4,50); const c=add(new THREE.CylinderGeometry(.062,.07,.042,24,1,true,Math.PI+.5,TAU-1),rm,0,1.424,0); rm.side=THREE.DoubleSide; c.scale.z=.95; for(const s of [-1,1]) sheet(R,hem,1.39,y=>s*o.open,y=>s*(o.open+.03),METAL,.003,30,2); }
    // the side-fastening front of a gown: from the neck across to under the right arm, and down the side
    if(o.lap){ const lm=mat(o.lap), e=y=>1.3*Math.pow(clamp((1.412-y)/.2,0,1),.95); sheet(R,1.21,1.408,e,y=>e(y)+.075,lm,.004,40,3); sheet(R,.87,1.21,()=>1.3,()=>1.345,lm,.003,20,2); for(const y of [1.36,1.25,1.12,.98]){ const a=y>1.21?e(y):1.3, k=add(new THREE.CapsuleGeometry(.0045,.03,3,8),lm,Math.sin(a)*(R(y)+.006),y,-Math.cos(a)*(R(y)+.006)*dz); k.rotation.order='YXZ'; k.rotation.y=-a; k.rotation.z=Math.PI/2; } }
    // the kimono's neck: small, the wearer's left side over the right (the other way round is for the dead); the sash, its knot behind, the open coat of a man
    if(o.kim){ const w1=mat(0xf6f2e8), col=mat(shade(o.top,.82)), cx=y=>y>1.342?.05*(y-1.342)/.068:.075*(y-1.342)/.17, an=(x,y)=>Math.asin(clamp(x/(R(y)+.004),-1,1)); sheet(R,1.339,1.412,y=>an(-Math.max(0,cx(y))-.004,y),y=>an(Math.max(0,cx(y))+.004,y),SKIN,.0012,24,10);
      for(const s of [-1,1]){ const yb=s<0?1.17:1.3, of=s<0?.0065:.0035; sheet(R,yb,1.412,y=>an(s*cx(y),y),y=>an(s*(cx(y)+.013),y),w1,of,40,4); sheet(R,yb,1.412,y=>an(s*(cx(y)+.011),y),y=>an(s*(cx(y)+.044),y),col,of+.0012,40,6); }
      const ob=mat(o.obi); if(fem){ sheet(R,1.0,1.17,...all,ob,.012,10,60); sheet(R,1.075,1.092,...all,mat(0x9c3b3b),.016,3,60); sheet(R,1.165,1.182,...all,mat(0xe6d2cf),.01,3,60); const b=add(new THREE.CapsuleGeometry(.05,.1,8,18),ob,0,1.11,.125); b.rotation.z=Math.PI/2; b.scale.set(1.75,1,.75); } else sheet(R,.94,1.0,...all,ob,.008,5,60);
      if(o.haori){ const R2=y=>R(Math.max(y,.88))+.016+.09*Math.max(0,.95-y), op=y=>.42+.12*ss(y,1.2,1.4), cd=M_(CREAM,.7); sheet(R2,.86,1.408,op,y=>TAU-op(y),mat(o.haori),0,40,60); const band=mat(shade(o.haori,1.35)); band.side=THREE.DoubleSide; tails(R2,.56,op,y=>TAU-op(y),mat(o.haori),.0012,band); for(const s of [-1,1]) sheet(R2,.86,1.408,y=>s*op(y),y=>s*(op(y)+.13),band,.004,40,3); add(new THREE.CapsuleGeometry(.004,.11,3,6),cd,0,1.14,-(R2(1.14)+.004)*dz).rotation.z=Math.PI/2; add(new THREE.SphereGeometry(.011,8,6),cd,0,1.137,-(R2(1.14)+.006)*dz); } }
    if(tw){ const y1=fem?1.3:.98; sheet(R,.86,y1,...all,tw,.011,40,60); sheet(R,y1-.03,y1+.003,...all,tw,.0155,6,60); sheet(R,y1-.06,y1+.004,()=>.42,()=>.62,tw,.02,6,6); }   // from under the arms, or round the hips; its edge turned over, the corner tucked in
    if(o.tuck) sheet(prof(ex,.84),.84,1.06,...all,mat(o.low),.007,14,60);
    if(!o.dress){ add(new THREE.CylinderGeometry(hip-.012,lo.r?Math.min(hip-.001,.082+lo.r[0]*bk):hip-.001,.12,28).translate(0,.862,0).scale(1,1,dz),low); }
    const fz=y=>-(R(y)+.004)*dz-.004;
    // ---- collars and fastenings
    const ring=(y,r,t,m)=>{ const k=add(new THREE.TorusGeometry(r,t,8,26),m,0,y,0); k.rotation.x=Math.PI/2; k.scale.y=dz+.12; return k; };
    if(o.neck==='crew') ring(1.422,.057,.008,M_(shade(o.outer?o.inner:o.top,.92)));
    if(o.neck==='shirt'){ const cm=M_(o.collar||shade(o.top,1.03)); for(const s of [-1,1]){ const k=add(new THREE.BoxGeometry(.062,.034,.008),cm,s*.032,1.412,-.062); k.rotation.set(-.5,s*.35,s*.52); } const b=add(new THREE.TorusGeometry(.056,.013,8,20,Math.PI*1.3),cm,0,1.428,.004); b.rotation.set(Math.PI/2,0,-Math.PI*.15); b.scale.y=.86; }
    if(o.neck==='hood'){ const hm=M_(shade(o.top,.93)), h=ring(1.415,.075,.026,hm); h.rotation.x=Math.PI/2-.28; h.position.z=.012; add(new THREE.SphereGeometry(.088,18,12),hm,0,1.36,.095).scale.set(1,.85,.42); for(const s of [-1,1]) add(tube([1.375,1.34,1.3,1.26].map(y=>[s*.03,y,-Math.sqrt((R(y)+.005)**2-.0009)*dz]),.003),M_(0xeeeae0)); }
    if(o.neck==='mandarin') add(new THREE.CylinderGeometry(.052,.057,.042,22),M_(shade(o.top,.93)),0,1.432,0);
    if(o.placket&&!(L.nk==='tie'&&!o.btn)) for(let i=0;i<(o.btn||5);i++) add(new THREE.SphereGeometry(.0055,8,6),M_(o.placket,.6),0,1.36-i*(o.btn?.045:.09),fz(1.36-i*(o.btn?.045:.09)));
    if(o.knots) for(let i=0;i<4;i++){ const y=1.35-i*.105; add(new THREE.CapsuleGeometry(.0045,.05,3,8),M_(o.knots,.8),0,y,fz(y)-.002).rotation.z=Math.PI/2; }
    if(o.pockets) for(const s of [-1,1]) for(const [y,h] of [[1.235,.06],[.94,.08]]){ const k=add(new THREE.BoxGeometry(.066,h,.006),M_(o.pockets),s*.078,y,fz(y)*.9); k.rotation.y=s*-.36; }
    // ---- head
    const head=new THREE.Group(); head.position.set(0,1.56,0); F.add(head); P.head=head; const nk=1+(bk-1)*.4, jaw=fem?.2:.07; add(new THREE.CylinderGeometry((fem?.04:.047)*nk,(fem?.046:.056)*nk,.12,18),SKIN,0,1.445,0);
    { const hd=add(new THREE.SphereGeometry(.105,28,20),SKIN,0,0,0,head), p=hd.geometry.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); if(y<0){ p.setX(i,p.getX(i)*(1-jaw*Math.pow(-y/.105,1.6))); if(p.getZ(i)>0) p.setZ(i,p.getZ(i)*(1-.12*(-y/.105))); p.setY(i,y*1.1); } p.setX(i,p.getX(i)*.96); } hd.geometry.computeVertexNormals(); }
    for(const s of [-1,1]) add(new THREE.SphereGeometry(.02,10,8),SKIN,s*.101,-.006,.006,head).scale.set(.45,1.1,.8); add(new THREE.SphereGeometry(.0115,10,8),SKIN,0,-.018,-.106,head).scale.set(.8,1,.8);
    const hat=L.h&&L.h!=='none', HS=HAIRS[L.hs]||HAIRS.crew, hr=hair(L.hs,L.hc,hat?(L.h==='beanie'||L.h==='bucket'?'full':'hat'):false,L.a==='backpack'?.085+(o.outer?.02:0):o.neck==='hood'?.035:0), hR=.108+(hat?Math.min(HS.vol,.005):HS.vol)*.8; head.add(hr); P.tails=hr.userData.tails; P.long=hr.userData.long; const hm=M_(L.hc,.9);
    // ---- glasses: one rim, by its shape, drawn for the right eye and mirrored
    if(L.f&&L.f!=='none'){ const gm=L.f==='gold'?GOLD:METAL, r=L.f==='shades'?.023:.021, t=L.f==='round'||L.f==='square'||L.f==='cat'?.0024:.0018, n=24;
      const rim=[...Array(n)].map((_,i)=>{ const a=i/n*TAU, c=Math.cos(a), s=Math.sin(a), e=L.f==='square'?.5:1, q=L.f==='cat'?.011*Math.max(0,c)**2*Math.max(0,s+.35):0; return [Math.sign(c)*Math.abs(c)**e*r*(L.f==='cat'?1.12:1)+q*.6,Math.sign(s)*Math.abs(s)**e*r*(L.f==='square'?.82:L.f==='cat'?.8:1)+q]; });
      for(const s of [-1,1]){ add(tube(rim.map(([x,y])=>[s*x,y,0]),t,48,1),gm,s*.036,0,-.108,head); if(L.f==='shades') add(new THREE.CircleGeometry(r,20),M_(0x1d1c1e,.2),s*.036,0,-.1085,head).rotation.y=Math.PI; add(new THREE.BoxGeometry(.002,.003,.1),gm,s*.078,.004,-.06,head).rotation.y=s*.38; } add(new THREE.BoxGeometry(.03,.0025,.0025),gm,0,.004,-.109,head); }
    if(L.m==='mous'||L.m==='goatee') for(const s of [-1,1]) add(new THREE.CapsuleGeometry(.004,.016,3,6),hm,s*.012,-.0385,-.099,head).rotation.z=Math.PI/2+s*.28;
    if(L.m==='goatee'){ const k=add(new THREE.SphereGeometry(.021,14,12),hm,0,-.093,-.063,head); k.scale.set(.95,1.15,.8); k.rotation.x=.3; }
    if(L.m==='beard'){ // short, along the jaw: narrow by the ears, below the mouth in front, under the chin
      const bm=mat(Col(L.hc).lerp(Col(L.sk||SKIN0),.2),.95), k=cloth((u,v)=>{ const a=lerp(1.62,-1.62,u), b=Math.abs(a), t0=lerp(2.36,2.12,ss(b,.2,.62))-.5*ss(b,1.0,1.55), t1=lerp(2.86,2.3,ss(b,.35,1.6)), th=lerp(t0,t1,v), r=.1068+.0022*Math.sin(v*Math.PI), y=r*Math.cos(th); return [Math.sin(a)*r*Math.sin(th)*(y<0?1-jaw*Math.pow(-y/.105,1.6):1)*.965,y<0?y*1.1:y,-Math.cos(a)*r*Math.sin(th)]; },48,10,bm); head.add(k); }
    // ---- hats
    const cap=(r,th,m,y=.012,rx=0)=>{ const k=add(new THREE.SphereGeometry(r,26,12,0,TAU,0,th),m,0,y,.006,head); k.rotation.x=rx; m.side=THREE.DoubleSide; return k; };
    if(L.h==='cap'){ const cm=mat(shade(color,.72)); cap(.119,1.42,cm,.014,.06); const s=new THREE.Shape(); s.absellipse(0,0,.1,.12,0,Math.PI); const v=add(new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false,curveSegments:16}),cm,0,.036,-.072,head); v.rotation.x=-Math.PI/2-.14; v.scale.set(.95,.72,1); add(new THREE.SphereGeometry(.007,8,6),cm,0,.133,.0,head); }
    if(L.h==='bucket'){ const cm=mat(tint(color,.35),.95,{side:THREE.DoubleSide}); const k=add(new THREE.LatheGeometry([[0,.128],[.06,.128],[.094,.12],[.108,.09],[.119,.032],[.158,-.012],[.16,-.016]].map(p=>new THREE.Vector2(...p)),28),cm,0,.034,.006,head); k.rotation.x=-.05; }
    if(L.h==='beanie'){ const cm=mat(shade(color,.82),.98); cap(.121,1.36,cm,.016,-.16); const r=add(new THREE.CylinderGeometry(.1215,.1225,.042,28,1,true),cm,0,.045,.006,head); r.rotation.x=-.16; }
    if(L.h==='straw'){ const cm=mat(0xcdb27c,.95,{side:THREE.DoubleSide}); add(new THREE.LatheGeometry([[0,.132],[.07,.13],[.1,.12],[.112,.05],[.17,.036],[.225,.03]].map(p=>new THREE.Vector2(...p)),30),cm,0,.01,.006,head); add(new THREE.CylinderGeometry(.113,.1145,.024,28,1,true),M_(shade(color,.7),.9),0,.076,.006,head); }
    if(L.h==='douli'){ const cm=mat(0xc3aa74,.95,{side:THREE.DoubleSide}); add(new THREE.ConeGeometry(.27,.15,30,1,true),cm,0,.12,.006,head); }
    // ---- in the hair, on the ears: outside whatever hair hangs there
    { const on=(a,th,r=hR)=>V(Math.sin(a)*r*Math.sin(th),r*Math.cos(th)+.006,-Math.cos(a)*r*Math.sin(th)*1.04+.006), put=(ge,m,p,q=head)=>add(ge,m,p.x,p.y,p.z,q), th=hat?1.5:1.08;
      if(L.hp==='clip') for(const [d,m] of [[0,GOLD],[.17,PEARL]]){ const k=put(new THREE.CapsuleGeometry(.0045,.034,4,10),m,on(-.98,th+d,hR+.003)); k.rotation.order='YXZ'; k.rotation.set(0,.98,Math.PI/2+.25); }
      if(L.hp==='ribbon'){ const m=M_(shade(color,.75),.8), G=new THREE.Group(), p=HS.tails&&HS.tails.length===1?V(0,HS.tails[0][1]+.004,.14):hat?V(0,-.05,.125):V(0,.055,hR+.012); G.position.copy(p); head.add(G); for(const s of [-1,1]){ const k=add(new THREE.SphereGeometry(.032,16,12),m,s*.034,.004,0,G); k.scale.set(1.15,.72,.36); k.rotation.z=s*.35; const t=add(new THREE.CapsuleGeometry(.009,.05,4,8),m,s*.017,-.042,.004,G); t.scale.z=.4; t.rotation.z=s*.28; } add(new THREE.SphereGeometry(.011,12,10),m,0,0,.004,G); }
      if(L.hp==='flower'){ const c=on(1.12,th+.12,hR+.006), G=new THREE.Group(); G.position.copy(c); G.lookAt(c.clone().multiplyScalar(3)); head.add(G); const w=M_(0xf3e6e0,.8); for(let i=0;i<6;i++){ const a=i/6*TAU, k=add(new THREE.SphereGeometry(.0125,12,8),w,Math.cos(a)*.0145,Math.sin(a)*.0145,0,G); k.scale.set(1.15,.8,.45); k.rotation.z=a; } add(new THREE.SphereGeometry(.0075,10,8),GOLD,0,0,.005,G); }
      if(L.er&&L.er!=='none'){ const x=HS.drop&&!(HS.from>1.6)?hR+.001:.1085; for(const s of [-1,1]){ if(L.er==='hoop'){ const k=add(new THREE.TorusGeometry(.0165,.0019,8,26),GOLD,s*(x+.002),-.043,.004,head); k.rotation.y=Math.PI/2-s*.5; } else { add(new THREE.SphereGeometry(L.er==='stud'?.0052:.003,10,8),GOLD,s*x,-.026,.002,head); if(L.er==='drop'){ add(new THREE.CylinderGeometry(.0011,.0011,.02,6),GOLD,s*(x+.001),-.038,.002,head); add(new THREE.SphereGeometry(.0075,14,12),PEARL,s*(x+.001),-.054,.002,head); } } } } }
    // ---- round the neck. A tie or a bow only goes with a collar or a plain neck
    const plain=o.neck==='shirt'||o.neck==='crew';
    if(L.nk==='tie'&&plain){ const t=mat(L.o==='suit'?0x6b2f33:shade(color,.55),.7), w=y=>.1+.12*ss(1.3-y,0,.2); sheet(I,o.suit?1.1:1.05,1.397,y=>-w(y),w,t,.007,20,6); const k=add(new THREE.SphereGeometry(.0145,12,10),t,0,1.392,-.079); k.scale.set(1,1.1,.7); k.userData.fit=1; }
    if(L.nk==='bow'&&plain){ const t=M_(0x26221f,.6); for(const s of [-1,1]){ const k=add(new THREE.ConeGeometry(.02,.042,16),t,s*.022,1.402,-.078); k.rotation.z=s*Math.PI/2; k.scale.z=.45; } add(new THREE.SphereGeometry(.0085,10,8),t,0,1.402,-.081); }
    if(L.nk==='chain'){ const f=(x,y)=>[x,y,-Math.sqrt(Math.max(0,(R(y)+.005)**2-x*x))*dz], q=(x,y)=>o.suit||o.outer?[x,y,-Math.sqrt(Math.max(0,(I(y)+.006)**2-x*x))*dz]:f(x,y); add(tube([[-.06,1.428,.0],q(-.052,1.396),q(-.036,1.35),q(-.016,1.318),q(0,1.308),q(.016,1.318),q(.036,1.35),q(.052,1.396),[.06,1.428,.0]],.0021,48),GOLD); const p=q(0,1.296); add(new THREE.SphereGeometry(.0085,14,12),GOLD,p[0],p[1],p[2]-.003).scale.set(1,1.25,.6); }
    if(L.nk==='scarf'){ const sm=M_(tint(shade(color,.8),.25),.98), t=add(new THREE.TorusGeometry(.066,.03,10,24),sm,0,1.425,.002); t.rotation.x=Math.PI/2-.1; t.scale.y=.95; cloth((u,v)=>{ const y=lerp(1.14,1.4,v), x=.045+(u-.5)*.058+(1.4-y)*.06, q=R(y)+.003+.02*Math.sqrt(Math.max(0,1-(2*u-1)**2))*ss(v,0,.06); return [x,y,-Math.sqrt(Math.max(0,q*q-x*x))*dz]; },10,20,mat(sm.color,.98)).userData.scarf=1; }
    // ---- things carried on the body
    if(L.a==='phones'){ const pm=M_(0x33343a,.5), pad=M_(0x1f2024,.9); if(!hat){ // over the hair and on the ears; round the neck when there is a hat
        const hv=HS.vol+.112, t=add(new THREE.TorusGeometry(hv+.004,.0065,8,30,Math.PI),pm,0,.004,.008,head); t.scale.z=2; for(const s of [-1,1]){ const x=Math.max(.112,hv-.002); add(new THREE.CylinderGeometry(.031,.031,.018,22),pad,s*x,-.008,.004,head).rotation.z=Math.PI/2; add(new THREE.CylinderGeometry(.028,.031,.014,22),pm,s*(x+.014),-.008,.004,head).rotation.z=-s*Math.PI/2; } }
      else { const t=add(new THREE.TorusGeometry(.078,.008,8,24,Math.PI*1.25),pm,0,1.432,.004); t.rotation.set(Math.PI/2+.12,0,-Math.PI*.125); for(const s of [-1,1]) add(new THREE.CylinderGeometry(.03,.03,.02,20),pm,s*.074,1.402,-.066).rotation.set(Math.PI/2-.5,0,s*-.35); } }
    const wide=o.haori?.02:0, rAt=y=>R(clamp(y,hem,1.4))+.005+wide;
    if(L.a==='bag'||L.a==='cross'){ const big=L.a==='bag', bm=M_(big?0xcfc4ad:0x5d4433,big?.95:.55), s0=big?1.39:1.4, s1=big?.93:.96; // the strap from the left shoulder across to the right hip, in front and behind
      for(const f of [1,-1]) cloth((u,v)=>{ const y=lerp(s1,s0,v)+(u-.5)*(big?.034:.022)*.8, a=lerp(1.5,-.5,v)+(u-.5)*(big?.09:.06), r=rAt(y); return [Math.sin(a)*r,y,-Math.cos(a)*r*dz*f]; },2,30,bm);
      if(big) add(new THREE.BoxGeometry(.05,.24,.23),bm,hip+eo+wide+.056,.85,.015); else { const x=hip+eo+wide+.036; add(new THREE.BoxGeometry(.055,.13,.19),bm,x,.885,-.02); add(new THREE.BoxGeometry(.059,.07,.194),M_(0x4a3529,.55),x+.001,.918,-.02); add(new THREE.BoxGeometry(.004,.022,.02),GOLD,x+.031,.884,-.02); } }
    if(L.a==='backpack'){ const bm=M_(tint(shade(color,.6),.12),.95), zb=tb(1.25,2)+eo+wide; const b=add(new THREE.CapsuleGeometry(.1,.19,6,18),bm,0,1.17,zb+.05); b.scale.z=.62; const q=add(new THREE.CapsuleGeometry(.07,.06,5,14),M_(tint(shade(color,.6),.2),.95),0,1.09,zb+.1); q.scale.z=.4;
      const z1=(y,c)=>{ const r=rAt(y); return K(y,c)*dz*Math.sqrt(Math.max(0,r*r-.0108))+(c===1?bz(.104,y):0); }, pts=[]; for(let i=0;i<=6;i++){ const y=lerp(1.1,1.375,i/6); pts.push([y,-z1(y,1)-.004]); } pts.push([1.394,0]); for(let i=0;i<=2;i++){ const y=lerp(1.375,1.27,i/2); pts.push([y,z1(y,2)+.004]); }
      for(const s of [-1,1]) for(let i=0;i<pts.length-1;i++){ const [y0,a]=pts[i], [y1,b]=pts[i+1]; const k=add(new THREE.BoxGeometry(.028,Math.hypot(y1-y0,b-a)+.008,.007),bm,s*.104,(y0+y1)/2,(a+b)/2); k.rotation.x=Math.atan2(b-a,y1-y0); k.userData.fit=1; } b.userData.fit=q.userData.fit=1; }
    // ---- all of the trunk brought to its depth
    for(const k of F.children){ if(!k.isMesh||k.position.y>1.4||k.userData.fit) continue; const q=k.position; if(q.x||q.y||q.z){ q.z*=K(q.y,q.z<0?1:2); if(q.z<0) q.z-=bz(q.x,q.y)-(o.placket?.003:0); continue; }
      const p=k.geometry.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i); p.setZ(i,z*K(y,z<0?1:2)-(z<0?bz(x,y)*Math.min(1,-z/.05):0)); } k.geometry.computeVertexNormals(); }
    { const k=F.children.find(k=>k.userData.scarf); if(k){ const G=P.scarf=new THREE.Group(), z=-(tb(1.38,1)+.02); G.position.set(.045,1.4,z); k.geometry.translate(-.045,-1.4,-z); F.add(G); G.add(k); } }
    // ---- legs, in their own group so the hips can turn the way they walk. th: a stouter leg is a wider one, its joints stay where they are
    const lm=o.legs?mat(o.legs):o.skirt?SKIN:low, bare=o.skirt&&!o.pants, thick=k=>{ k.scale.x*=bk; k.scale.z*=bk; return k; }, leg=(...a)=>thick(add(...a));
    for(const s of [-1,1]){ const l=new THREE.Group(); l.position.set(s*.078,.88,0); H.add(l); const k=new THREE.Group(); k.position.y=-.42; l.add(k); const an=new THREE.Group(); an.position.y=-.4; an.scale.x=an.scale.z=1+Math.max(0,bk-1)*.45; k.add(an);
      if(bare){ leg(new THREE.CylinderGeometry(.034,.045,.42,16),lm,0,-.21,0,l); leg(new THREE.SphereGeometry(.0437,14,10),lm,0,0,0,k); leg(new THREE.CylinderGeometry(.044,.03,.38,16),lm,0,-.19,0,k); }
      else { const [a0,a1,b0,b1]=lo.r; leg(new THREE.SphereGeometry(a0,18,12),lm,0,-.045,0,l);
        if(lo.short){ leg(new THREE.CylinderGeometry(a0,a1,.34,20),lm,0,-.21,0,l); leg(new THREE.CylinderGeometry(.052,.046,.2,16),SKIN,0,-.32,0,l); leg(new THREE.SphereGeometry(.0438,14,10),SKIN,0,0,0,k); leg(new THREE.CylinderGeometry(.0445,.032,.38,16),SKIN,0,-.19,0,k); }
        else { const e=lo.crop?.31:.385; leg(new THREE.CylinderGeometry(a0,a1,.38,20),lm,0,-.23,0,l); leg(new THREE.SphereGeometry(a1,18,12),lm,0,0,0,k); leg(new THREE.CylinderGeometry(b0,b1,e,20),lm,0,-e/2+.003,0,k); if(lo.crop) leg(new THREE.CylinderGeometry(.036,.031,.12,16),SKIN,0,-.34,0,k); if(lo.cuff) leg(new THREE.CylinderGeometry(b1+.0045,b1+.0045,.04,20),M_(tint(o.low,.45),.9),0,-e+.022,0,k); if(lo.rib) leg(new THREE.CylinderGeometry(b1+.002,.037,.04,20),M_(shade(o.low,.82),.95),0,-e-.004,0,k); } }
      P.legR=(bare?[.05,.047,.047,.036]:lo.short?[.079,.082,.047,.036]:[lo.r[0],lo.r[1],lo.r[2],Math.max(lo.r[3],.045)]).map(x=>x*bk+.01);   // how thick the legs are, for the cloth that falls on them
      const on=new THREE.Group(), off=new THREE.Group(); an.add(on,off); { const F=new THREE.Group(); on.add(F); SHOES[shoe](on,add,M_,shoeC,SKIN,F); } sock(add,M_(SOCK,.95),off); off.visible=false; P.shoes.push(on); P.socks.push(off); P.leg.push(l); P.kn.push(k); P.an.push(an); }
    // ---- a skirt or the lower half of a gown: a soft tube carried by both legs (skinned below). one: cut in one piece with the top; else its top is hidden under the jacket
    if(o.skirt){ const NR=16, NA=48, T=o.one?.9:.93, Y1=o.skirt, rest=[], idx=[], m=tw||mat(o.dress?o.top:o.low,.88,{side:THREE.DoubleSide}), fl=o.flare??.07; for(let j=0;j<=NR;j++) for(let i=0;i<=NA;i++){ const y=lerp(T,Y1,j/NR), u=(T-y)/(T-Y1), pl=o.pleat?.012*u*Math.abs(((i/NA*24)%1)-.5)*2:0,
        r=o.one?hip+ex+(tw?.0112:.0012)+fl*u+(o.pants?.012*ss(u,0,.12):0):o.snug||o.tuck?hip+ex+.004+fl*u+pl:hip-.028+.022*ss(u,.12,.3)+(fl+.012)*u+pl, a=i/NA*TAU; rest.push(Math.sin(a)*r,y,Math.cos(a)*r*(dz+.03*u)*lerp(K(y,Math.cos(a)<0?1:2),o.pants?1.12:1,ss(u,o.pants?0:.1,o.pants?.3:1))); }
      for(let j=0;j<NR;j++) for(let i=0;i<NA;i++){ if(o.slit===1&&j>7&&(i===12||i===35)) continue; if(o.slit===2&&(j>5?[11,12,35,36]:j>1?[12,35]:[]).includes(i)) continue; const p=j*(NA+1)+i, q=p+NA+1; idx.push(p,q,p+1,p+1,q,q+1); }
      const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(rest,3)); ge.setIndex(idx); ge.computeVertexNormals(); const k=new THREE.Mesh(ge,m); k.castShadow=true; soft(k,{hem:o.dress?.92:hem<.7?.92:Math.min(.92,hem+.02)});
      if(bare) for(const l of P.leg){ leg(new THREE.CylinderGeometry(.052,.05,.28,16),m,0,-.14,0,l); leg(new THREE.SphereGeometry(.052,16,10),m,0,0,0,l); }   // the top of the thigh is skirt too, where it folds up against the waist
      const wr=p=>{ const w=new THREE.Group(); w.visible=false; p.add(w); P.wrap.push(w); return w; }; for(let i=0;i<2;i++){ const a=wr(P.leg[i]); leg(new THREE.CylinderGeometry(.092,.076,.42,18),m,0,-.21,0,a); leg(new THREE.SphereGeometry(.076,16,12),m,0,-.42,0,a); if(Y1<.25) leg(new THREE.CylinderGeometry(.076,.066,.3,18),m,0,-.15,0,wr(P.kn[i])); }
      add(new THREE.SphereGeometry(1,24,14),m,0,.875,-.1,wr(H)).scale.set(.24*(1+(bk-1)*.8),.075,.2); }
    // kneeling down to bow, the hips are bent and the trunk no longer covers them
    { const w=P.rump=new THREE.Group(); w.visible=false; H.add(w); add(new THREE.SphereGeometry(1,24,16),tw||(o.dress||hem<.7)?tw||top:lo.skirt||!o.skirt?low:top,0,.885,.012,w).scale.set(hip+eo*.5-.004,.125,.135); }
    if(tw){ const k=P.htow=add(new THREE.BoxGeometry(.15,.035,.11),tw,0,.112+HS.vol,.006,head); k.visible=false; k.userData.keepApart=1; }   // a small one, folded, on the head while in the tub
    face(P,L.x||'calm');
    // the soft patch of shade under someone standing
    const b=new THREE.Mesh(new THREE.PlaneGeometry(.66,.66),blobMat()); b.rotation.x=-Math.PI/2; b.position.y=.012; b.raycast=()=>{}; g.add(b); P.blob=b; }
  // ---- arms: shoulder and elbow pivots; a hand whose fingers close in pairs, and a thumb
  const as=(o.outer?.004:0)+ex*.45, ak=lerp(1,bk,.8), arm=(...a)=>{ const k=add(...a); k.scale.x*=ak; k.scale.z*=ak; return k; }, sm=o.sleeve?mat(o.haori||o.top,.86,{side:THREE.DoubleSide}):null;
  // a kimono sleeve: a wide tube on the arm and, sewn under the forearm, a flat bag that hangs by its own weight (left off before one's own eyes, where it would
  // hide the hand). at: every point of the bag, [down the forearm, to the side, how deep]
  const sleeve=i=>{ const NU=8, ND=7, NV=ND*2, D=o.sleeve, at=[], rest=[], idx=[], pin=[], more=[], id=(j,v)=>j*(NV+1)+v; for(let j=0;j<=NU;j++){ const u=j/NU, l=lerp(-.015,.2,u), deep=D*lerp(.62,1,Math.sqrt(u)); for(let v=0;v<=NV;v++){ const d=1-Math.abs(v-ND)/ND, x=Math.sign(v-ND)*.05*ak*(1-d)**.6; at.push(l,x,d*deep); rest.push(x,-l,d*deep); pin.push(v===0||v===NV?1:0); if(v>1) more.push(id(j,v),id(j,v-2)); if(j>1) more.push(id(j,v),id(j-2,v)); } }
    for(let j=0;j<NU;j++) for(let v=0;v<NV;v++){ const p=id(j,v), q=id(j+1,v); idx.push(p,q,p+1,p+1,q,q+1); } for(let v=0;v<ND-1;v++) idx.push(id(0,v),id(0,v+1),id(0,NV-v),id(0,v+1),id(0,NV-v-1),id(0,NV-v));
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(rest,3)); ge.setIndex(idx); ge.computeVertexNormals(); const k=new THREE.Mesh(ge,sm); k.castShadow=true; k.frustumCulled=false; g.add(k); P.soft.push(weave({k,rest:Float32Array.from(rest),at,pin,more,row:NV+1,arm:i})); };
  for(const s of [-1,1]){ const a=new THREE.Group(); a.position.set(s*(sh-(tw?.036:.024)+ex*.55+(o.outer?.012:0)),1.326,0); F.add(a); const e=new THREE.Group(); e.position.y=-.27; a.add(e);
    if(!tw) arm(new THREE.SphereGeometry(.05+as,18,12),top,0,0,0,a).scale.y=.94;
    if(tw){ arm(new THREE.LatheGeometry(new THREE.SplineCurve([[.034,-.27],[.039,-.2],[.0455,-.09],[.05,-.02],[.044,.022],[.026,.044],[0,.05]].map(p=>new THREE.Vector2(...p))).getPoints(24).map(p=>(p.x=Math.max(0,p.x),p)),20),SKIN,0,0,0,a); arm(new THREE.SphereGeometry(.034,14,10),SKIN,0,0,0,e); }
    else if(o.short){ arm(new THREE.CylinderGeometry(.05+as,.056+as,.17,18),top,0,-.085,0,a); arm(new THREE.CylinderGeometry(.038,.034,.2,14),SKIN,0,-.17,0,a); arm(new THREE.SphereGeometry(.0326,14,10),SKIN,0,0,0,e); }
    else { arm(new THREE.CylinderGeometry(.05+as,.043+as,.27,18),top,0,-.135,0,a); arm(new THREE.SphereGeometry(.043+as,14,10),top,0,0,0,e); const l=o.roll?.1:.215; arm(new THREE.CylinderGeometry(.043+as,(o.bell?.062:o.roll?.041:.034)+as,l,18,1,!!o.bell),top,0,-l/2,0,e); if(o.roll) arm(new THREE.CylinderGeometry(.045+as,.045+as,.035,18),top,0,-l,0,e); if(o.rib) arm(new THREE.CylinderGeometry(.038+as,.034+as,.035,18),M_(shade(o.top,.8),.95),0,-l+.012,0,e); if(o.bell) top.side=THREE.DoubleSide; }
    if(sm&&!arms){ arm(new THREE.SphereGeometry(.064,18,12),sm,0,0,0,a); arm(new THREE.CylinderGeometry(.063,.064,.27,20,1,true),sm,0,-.135,0,a); arm(new THREE.SphereGeometry(.064,18,12),sm,0,0,0,e); arm(new THREE.CylinderGeometry(.064,.069,.2,20,1,true),sm,0,-.1,0,e); sleeve(s>0?1:0); }
    arm(new THREE.CylinderGeometry(.033,.023,.23,14),SKIN,0,-.117,0,e);
    if(L.a==='watch'&&s<0){ arm(new THREE.CylinderGeometry(.0272,.0262,.018,16),M_(0x2c2b2d,.5),0,-.219,0,e); add(new THREE.CylinderGeometry(.016,.016,.008,16),GOLD,-.028*ak,-.219,0,e).rotation.z=Math.PI/2; }
    const h=new THREE.Group(); h.position.y=-.235; e.add(h); add(new THREE.SphereGeometry(.03,14,10),SKIN,0,-.03,0,h).scale.set(.5,1.15,.95); const fs=[];
    for(const p of [0,1]){ const f=new THREE.Group(); f.position.set(0,-.056,0); h.add(f); const f2=new THREE.Group(); f2.position.y=-.03; f.add(f2); for(let i=p?0:1;i<2;i++){ const z=-.021+(p*2+i)*.0135; add(new THREE.CapsuleGeometry(.0068,.024,3,7),SKIN,0,-.014,z,f); add(new THREE.CapsuleGeometry(.0062,.018,3,7),SKIN,0,-.011,z,f2); } fs.push([f,f2]); }
    { const f=new THREE.Group(); f.position.set(0,-.056,-.021); h.add(f); const f2=new THREE.Group(); f2.position.y=-.03; f.add(f2); add(new THREE.CapsuleGeometry(.0068,.024,3,7),SKIN,0,-.014,0,f); add(new THREE.CapsuleGeometry(.0062,.018,3,7),SKIN,0,-.011,0,f2); fs.push([f,f2]); }
    const th=new THREE.Group(); th.position.set(-s*.006,-.018,-.026); h.add(th); add(new THREE.CapsuleGeometry(.0075,.028,3,7),SKIN,0,-.016,0,th); th.rotation.x=.55; h.userData={fs,th,s}; P.arm.push(a); P.el.push(e); P.hand.push(h); curl(h,.35); }
  over(P);
  // how far out the arms hang so the sleeves lie on the clothes and not in them: [at the shoulder, back in at the elbow] for each side.
  // Wide shirts, an open jacket, a skirt and the bag at the right hip all push them out
  P.hang=[-1,1].map(s=>{ const e=eo+(o.haori?.016:0), ax=Math.abs(P.arm[0].position.x), cuff=(o.short?.034:(o.bell?.062:o.roll?.041:.036)+as)*ak, bw=!arms&&s>0?(L.a==='bag'?.081:L.a==='cross'?.066:0):0, el=wa+e*1.2+.013+(o.short?.036:.044+as)*ak, hp=Math.max(hip+e+.006+Math.min(cuff,.05),o.skirt&&!o.haori?hip+ex+.022+.02+.032:0,bw?hip+eo+bw+.034+(o.outer?.03:0):0);
    const a=Math.asin(clamp((Math.max(el,bw?hp-.03:0)-ax)/.27,.1,.6)), b=Math.asin(clamp((hp-ax-.27*Math.sin(a))/.235,-.12,.5)); return [a,a-b,bw?.14:0]; });
  P.pocket=hip+eo+.012;
  // a book or a folding fan is carried in the left hand, and put away when that hand is needed
  P.carry=null; if(!arms&&(L.a==='book'||L.a==='fan')){ const k=new THREE.Group(); P.hand[0].add(k); P.carry=k;
    if(L.a==='book'){ add(new THREE.BoxGeometry(.028,.15,.21),M_(shade(color,.7),.8),.03,-.06,-.02,k); add(new THREE.BoxGeometry(.022,.153,.2),M_(0xefe8d8,.9),.03,-.062,-.018,k); }
    else { const c=add(new THREE.CapsuleGeometry(.008,.2,4,8),M_(0x6b4f38,.6),.014,-.055,-.05,k); c.rotation.x=Math.PI/2; } }
  g.traverse(m=>{ if(m.isMesh) m.raycast=()=>{}; }); merge(g);
  P.items=[null,null]; P.cur=[...P.arm,...P.el,...P.hand].map(q=>q.quaternion.clone()); P.s={ph:0,v:0,go:0,run:0,ang:0,crouch:0,sit:0,hy:.88,blink:2,t:Math.random()*20}; g.userData.P=P; return P; }

// meshes that hang on the same joint and share a material become one draw
function merge(root){ const groups=[]; root.traverse(o=>{ if(o.isGroup) groups.push(o); }); for(const g of groups){ const by=new Map(); for(const c of g.children) if(c.isMesh&&!c.userData.keepApart&&c.children.length===0&&c.frustumCulled&&!c.material.map&&!c.material.transparent){ if(!by.has(c.material)) by.set(c.material,[]); by.get(c.material).push(c); }
  for(const [m,list] of by){ if(list.length<2) continue; let n=0,ni=0; for(const c of list){ c.updateMatrix(); n+=c.geometry.attributes.position.count; ni+=c.geometry.index?c.geometry.index.count:c.geometry.attributes.position.count; }
    const pos=new Float32Array(n*3), nor=new Float32Array(n*3), idx=new Uint32Array(ni); let vo=0, io=0; for(const c of list){ const ge=c.geometry.applyMatrix4(c.matrix), k=ge.attributes.position.count; pos.set(ge.attributes.position.array,vo*3); nor.set(ge.attributes.normal.array,vo*3); if(ge.index){ const a=ge.index.array; for(let i=0;i<a.length;i++) idx[io+i]=a[i]+vo; io+=a.length; } else { for(let i=0;i<k;i++) idx[io+i]=vo+i; io+=k; } vo+=k; ge.dispose(); g.remove(c); }
    const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.BufferAttribute(pos,3)); ge.setAttribute('normal',new THREE.BufferAttribute(nor,3)); ge.setIndex(new THREE.BufferAttribute(idx,1)); const k=new THREE.Mesh(ge,m); k.castShadow=true; k.raycast=()=>{}; g.add(k); } } }
// shoes on or off
function shod(P,on){ if(P.shoes[0].visible===on) return; for(const k of P.shoes) k.visible=on; for(const k of P.socks) k.visible=!on; P.lift=on?P.geta:0; P.up=.88*(P.tall-1)+P.lift; }
function dispose(P){ P.g.traverse(m=>{ if(m.isMesh&&!m.userData.keep){ m.geometry.dispose(); if(!KEEP.has(m.material)&&m.material!==_blob) m.material.dispose(); } }); for(const m of P.mats.values()) m.dispose(); }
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
const Q={pray:quat(V(0,.94,-.34),V(0,.34,.94)), bag:quat(V(-.86,.05,-.42),V(0,1,0)), drink:quat(V(-.6,.12,-.8),V(0,1,0)), flat:quat(V(-.45,.05,-.9),V(.9,.05,-.45)), mouth:quat(V(-.72,.62,-.12),V(.55,.8,.05)), hold:quat(V(-.12,-.72,-.62),V(-.1,.6,-.75)), cup:quat(V(-.25,.05,-1),V(0,1,0)), sip:quat(V(-.35,.55,-.75),V(-.1,.62,.78)), sipCup:quat(V(-.5,.18,-.8),V(-.05,.93,.3)), lap:quat(V(-.1,-.2,-1),V(-1,0,0)), behind:quat(V(-.8,-.5,0),V(-.5,.8,0)), clasp:quat(V(-.75,-.6,-.1),V(-.6,.75,0)), chin:quat(V(-.55,.8,-.1),V(.2,.25,.95)), pat:quat(V(-.08,-.42,-.9),V(-1,.1,-.1)), palm:quat(V(-.15,.5,-.85),V(0,.85,.5)), fist:quat(V(-.35,.35,-.9),V(-.2,.9,.4)), pick:quat(V(-.5,-.75,-.4),V(-.6,.1,-.8)), tray:quat(V(-.5,-.15,-.85),V(.35,.9,-.2))};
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
// a foot on its toes or its heel turns about the ankle: lifted as far as that would push the shoe into the floor
const footUp=ft=>{ for(const q of ft){ const a=Math.abs(q.tip); q.up=Math.max(q.up,(q.tip<0?.175:.085)*Math.sin(a)-.055*(1-Math.cos(a))); } };
/* over a threshold. L: a sill near by (called for the nearest first) {d: how far past its middle the figure is, nf, ns: the way across it, in the figure's frame (forward, right),
   b: half its depth, h: its height}; ft: the two feet {f, up, tip} on their way through the step; ph, a, S, stride as for foot(); ang: where the
   hips point; go 0–1 walking. The foot that would come down on the wood or against it comes down before or behind it, and is lifted
   over in between; someone who stops there has a foot on either side. Returns how much the step should be moved on, so that it falls right; L.over: a foot is in the air above the wood */
function overSill(ft,L,ph,a,S,stride,ang,dir,go){ let c=L.nf*Math.cos(ang)-L.ns*Math.sin(ang); if(Math.abs(c)<.5) return 0; const s=Math.sign(c), x0=L.d*s, k=c*s; if(Math.abs(x0)>1.3) return 0;
  const lo=-L.b-.235, hi=L.b+.155, mid=(lo+hi)/2, push=x=>x<=lo||x>=hi?0:x<mid?lo-x:hi-x;
  L.over=false; for(let i=0;i<2;i++){ const q=ft[i], p=(ph+i*.5)%1; let f=q.f, up=q.up, tip=q.tip;
    if(p<S) f+=push(x0+f*k)/k; else { const u=(p-S)/(1-S), off=x0-k*(stride*(1-S)*u+a), land=x0+k*(stride*(1-S)*(1-u)+a), A=off+push(off), B=land+push(land);
      if(A<0&&B>0){ L.over=true; f=(lerp(A,B,ss(u,.2,.8))-x0)/k; const w=ss(u,0,.24)*(1-ss(u,.76,1)); up=Math.max(up,(L.h+.07)*w); tip*=1-w; } else f+=lerp(A-off,B-land,u*u*(3-2*u))/k; }
    // at rest
    const rest=x0>lo+.1&&x0<hi-.08?(i?hi:lo)-x0:push(x0), near=x0>lo&&x0<hi; q.f=clamp(near?lerp(rest/k,f,go):f,-.62,.62); q.up=Math.max(up*go,near?4*go*(1-go)*(L.h+.05):0); q.tip=tip; }
  if(go<.4||x0*dir>-.12) return 0; const step=stride*k/2, e=x0+k*(stride*(1-ph)+a)-mid-step/2; return (e-Math.round(e/step)*step)/(stride*k); }
/* the ground under each foot: a mat's edge, a cushion, a stepping stone. G(forward, right): how high the ground is there above the figure's own zero;
   lx: how far to the side a foot stands; the rest as above. A foot stands on what is under it from heel to toe and is lifted in good time on the way to something
   higher. Returns the lower of the two, which the hips go by */
function footGround(ft,G,ph,a,S,stride,ang,go,lx){ const c=Math.cos(ang), s=Math.sin(ang); let low=9;
  for(let i=0;i<2;i++){ const q=ft[i], p=(ph+i*.5)%1, e=i?lx:-lx, at=f=>G(f*c+e*s,e*c-f*s), sole=f=>Math.max(at(f-.07),at(f+.04),at(f+.16)); let g=sole(q.f);
    if(p>=S&&go>.05){ const u=(p-S)/(1-S), off=sole(q.f-(stride*(1-S)*u+(q.f+a))*go), land=sole(q.f+(stride*(1-S)*(1-u)+(a-q.f))*go), way=land>off?ss(u,0,.3):ss(u,.65,1); g=Math.max(g,at(q.f+.22),lerp(off,land,way)); }
    q.up+=g; low=Math.min(low,g); }
  return low; }
/* 拜佛 on a 拜墊: from kneeling upright with the palms together, three times down and up again. t: seconds since it began; d 0–1 how far down
   (1: sitting on the heels, the forehead and both hands on the mat), palm 0–1 the hands turned face up beside the head */
const BAI_LEAD=1, BAI_ONE=6.4, BAI_T=BAI_LEAD+3*BAI_ONE;
function baiAt(t){ const u=t-BAI_LEAD; if(!(u>0)||t>=BAI_T) return {d:0,palm:0}; const q=u%BAI_ONE; return {d:ss(q,0,2)*(1-ss(q,3.7,5.6)),palm:ss(q,2.1,2.6)*(1-ss(q,3.2,3.7))}; }
const _e=new THREE.Euler(), sv=V(), T1=.42, T2=.4, ANK=.057, SOLE_Y=.058;

/* st: {vf, vs} speed forward and to the right; air (height off the floor), fly, crouch; seat {floor, kneel (on the knees, its zero being the top of the mat under them), low (cross-legged), long (legs out along it; its upward slope), desk {y, z} the table's top and edge, under (its underside), splay (knees apart)}; posture; emote [id, seconds];
   punch 0–1; smoke {t, type} ; held [{kind, bite, sip, dur, left 0–1, src: where it is taken from (in the figure's frame), top, r, mid, tip: a cup's rim above the grip, its radius, its foot below the grip, the straw's end} …] (bite/sip: seconds since it began); tools [left, right]: what each hand is on at a table, a list of {p: where, q: the hand's turn, both in the figure's frame, at: that place in the (right) hand, c: how far the fingers close, k 0–1, low: the elbow hangs}, a later one taking over from the one before (vr/_parts/04b-tea-brew.js); umb 0–1 an umbrella up; fp first person */
function tick(P,st,dt){ const S=P.s, ez=r=>1-Math.exp(-dt*r), F=P.F, fp=!!st.fp; S.t+=dt; const t=S.t;
  const sp=st.seat||st.fly?0:Math.hypot(st.vf||0,st.vs||0); S.v+=(sp-S.v)*ez(12); const go=S.go=ss(S.v,.08,.6), run=S.run=ss(S.v,2.7,4);
  // walking backwards runs the step backwards; sideways, the hips turn towards where they go
  let dir=1, ang=0; if(sp>.15){ const vf=st.vf||0, vs=st.vs||0; if(vf<-.3*sp){ dir=-1; ang=Math.atan2(vs,-vf); } else ang=-Math.atan2(vs,Math.max(0,vf)); ang=clamp(ang,-1.15,1.15); } S.ang+=(ang-S.ang)*ez(8);
  const stance=lerp(.58,.36,run), a0=Math.min(lerp(.36,.42,run),(.12+.13*S.v))*(P.o.narrow||P.o.skirt<.2?.78:1), stride=2*a0/stance; S.ph=(S.ph+dir*sp*dt/Math.max(.3,stride)+1)%1; const ph=S.ph, s1=Math.sin(ph*TAU), c1=Math.cos(ph*TAU);
  S.crouch+=((st.crouch&&!st.seat?1:0)-S.crouch)*ez(8); S.sit+=((st.seat?1:0)-S.sit)*ez(9); const cr=S.crouch, sit=S.sit>.5&&st.seat, air=clamp((st.air||0)/.4,0,1);
  const kneel=!!(st.seat&&st.seat.kneel), bai=kneel&&st.emote&&st.emote[0]==='bai'?baiAt(st.emote[1]):{d:0,palm:0};
  if(!fp){ if(P.knelt&&!(sit&&kneel)){ P.knelt=P.rump.visible=false; P.g.position.set(0,0,0); }
    F.position.set(0,0,0); let lean=0, turn=0, roll=0, nod=0, look=0;
    if(!sit){ const ft=[foot(ph,a0,stance,lerp(.075,.2,run)),foot((ph+.5)%1,a0,stance,lerp(.075,.2,run))]; for(const q of ft){ q.f*=go; q.up*=go; q.tip*=go; }
      if(st.sill&&!(air>0)&&!st.fly&&cr<.5){ let e=0; st.sill.forEach((L,j)=>{ const d=overSill(ft,L,ph,a0,stance,stride,S.ang,dir,go); if(!j) e=d; else if(L.over) e=0; }); S.ph=(S.ph+e*(1-Math.exp(-dt*5))+1)%1; }
      let hy=lerp(.872,.52,cr); footUp(ft); if(cr>.02){ ft[0].f+=.13*cr; ft[1].f-=.15*cr; ft[1].up+=.05*cr; ft[1].tip-=.55*cr; }
      if(st.ground&&!(air>0)&&!st.fly) hy+=footGround(ft,st.ground,ph,a0,stance,stride,S.ang,go,.085);
      for(const q of ft) hy=Math.min(hy,ANK+q.up+Math.sqrt(Math.max(.1,.8145**2-q.f*q.f))); hy+=.045*run*go*Math.abs(Math.sin(ph*TAU+.9)); if(st.fly) hy=.872; S.hy+=(hy-S.hy)*ez(26); hy=S.hy;
      const sway=go>.05?-s1*.014*go:Math.sin(t*.37)*.008; F.position.set(sway,hy*P.tall-.88+P.lift,0); lean=.035*go+.16*run+.3*cr+(st.fly?.18:0); turn=c1*.09*go; roll=s1*.018*go; look=-turn*.9; nod=lean*.8;
      P.H.rotation.y=S.ang; P.H.position.set(sway,P.lift,0); P.H.scale.y=P.tall;
      for(let i=0;i<2;i++){ const q=ft[i]; if(air>0){ q.up+=air*(i?.16:.07); q.f+=air*(i?.1:-.06); } if(st.fly){ q.f=-.12-.05*i; q.up=.03+.05*i+.015*Math.sin(t*1.3+i); q.tip=-.6; }
        const dn=Math.max(.12,hy-ANK-q.up), D=clamp(Math.hypot(q.f,dn),.16,T1+T2-.0005), kn=Math.acos(clamp((D*D-T1*T1-T2*T2)/(2*T1*T2),-1,1)), h=Math.atan2(q.f,dn)+Math.asin(clamp(T2*Math.sin(kn)/D,-1,1)); P.leg[i].position.y=hy; P.leg[i].rotation.set(h,0,0); P.kn[i].rotation.set(-kn,0,0); P.an[i].rotation.x=kn-h+q.tip; } }
    else if(st.seat.kneel){ // the knees stay where they are; the hips go back onto the heels as the trunk goes down
      const d=bai.d, a=lerp(.03,1.14,d), kneeY=.062, drop=kneeY-st.seat.floor; P.H.scale.y=1; P.lowSit=false; P.lap=0; S.hy=.88; S.ang=0; P.H.rotation.y=0; P.H.position.set(0,0,0);
      P.g.position.set(0,kneeY+T1*Math.cos(a)-.88,T1*Math.sin(a)); P.knelt=true; P.rump.visible=d>.12;
      for(let i=0;i<2;i++){ const s=i?1:-1; P.leg[i].position.y=.88; P.leg[i].rotation.set(a,-s*.1,0,'YXZ'); P.kn[i].rotation.set(-Math.PI/2-a,0,0); P.an[i].rotation.x=-Math.acos(clamp(drop/.17,0,1)); }   // the toes down to the floor behind the mat
      lean=lerp(.03,1.8,d); nod=lerp(-.1,-.5,d); }
    else { const low=st.seat.low, fl=st.seat.floor+(low||st.seat.long?0:P.lift); P.H.scale.y=1; P.lowSit=low; P.lowFl=fl; P.lap=0; S.hy=.88; P.H.rotation.y=0; P.H.position.set(0,0,0); S.ang=0;
      for(let i=0;i<2;i++){ const s=i?1:-1; P.leg[i].position.y=.88; if(low){ // cross-legged: the knees out to the sides, the shins folded in, one before the other
          { const dy=clamp((fl+.072-.88)/T1,-.7,.15), c=Math.sqrt(1-dy*dy); a1.set(s*.746*c,dy,-.666*c); } a2.set(s*.078,.88,0).addScaledVector(a1,T1); const dn=V(0,-1,.12), q1=frame(a1,dn); out.set(-s*.05,fl+.075+(i?.03:0),i?-.31:-.2).sub(a2).normalize(); const q2=frame(out,dn); P.leg[i].quaternion.copy(q1); P.kn[i].quaternion.copy(q1).invert().multiply(q2); P.an[i].rotation.x=-.5; }
        else if(st.seat.long){ P.leg[i].rotation.set(1.5+Math.atan(st.seat.long)*1.15,-s*.06,0,'YXZ'); P.kn[i].rotation.set(-.06,0,0); P.an[i].rotation.x=-.12; }
        else { // the sole on the floor: the knee as high as the shin is long, lower (and the foot further out) when a table is close above it
          const top=Math.min(fl+SOLE_Y+T2*.99,(st.seat.under??9)-.078), hipA=Math.acos(clamp((.88-top)/T1,-.4,.42)), ky=.88-T1*Math.cos(hipA), out=Math.acos(clamp((ky-fl-SOLE_Y)/T2,.3,.99)); if(!i) P.lap=Math.cos(hipA)/Math.sin(hipA);
          P.leg[i].rotation.set(hipA,-s*(st.seat.splay??.09),0,'YXZ'); P.kn[i].rotation.set(out-hipA,0,0); P.an[i].rotation.x=-out; } } lean=low?.04:.02; }
    F.rotation.set(-lean+Math.sin(t*1.5)*.005*(1-go),turn+S.ang*.25,roll); P.head.rotation.set(nod*.9,look-S.ang*.2,0); P.nod=0;
    if(P.blob) P.blob.visible=!st.seat&&!st.fly&&!st.noBlob;
    if(P.htow) P.htow.visible=!!st.soak;
    if((st.face||P.look.x)!==P.faceId) face(P,st.face||P.look.x);
    // a blink every few seconds
    if(t>S.blink+.12){ P.eyes.scale.y=1; S.blink=t+2+Math.random()*4; } else if(t>S.blink) P.eyes.scale.y=.1; }
  else { S.hy=.88; }
  const fx0=F.position.x, fy0=F.position.y, own=fp||sit?0:P.up;   // own: how much higher than other people's shoulders these are

  // ---- arms: first what they do when nothing is asked of them
  const Fy=fp?0:F.position.y, idle=1-ss(S.v,.05,.35), post=st.posture||'scholar'; let hide=-1;
  for(let i=0;i<2;i++){ const s=i?1:-1, sw=(i?-1:1)*c1*dir; P.arm[i].quaternion.setFromEuler(_e.set(sw*lerp(.42,.75,run)*go+.04+.12*cr,0,s*(P.hang[i][0]+(.05+P.hang[i][2])*run+(st.fly?.4:0)+air*.35))); P.el[i].quaternion.setFromEuler(_e.set(.16+.18*go+1.05*run+.5*cr+air*.3-sw*.12*go,0,-s*P.hang[i][1]*(1-run*.6))); P.hand[i].quaternion.identity(); curl(P.hand[i],.3+.35*run); }
  let table=st.seat&&st.seat.desk; const far=table?Math.sqrt(Math.max(0,.225-(1.276-table.y)**2)):0; if(far<table?.z+.03) table=null;   // out of reach: hands in the lap
  const rise=table?Math.max(0,table.y-1.07):0;   // how much higher than an ordinary table
  if(sit&&!fp&&kneel){ // 合掌 before the chest; then the hands part and go down on the mat beside the head, palms down, turned up and down again
    const k=ss(bai.d,.12,.85), inv=F.quaternion.clone().invert(), G=P.g.position, on=V(.2,.03-G.y,-.36-G.z).sub(sv.set(0,.9,0)).applyQuaternion(inv).add(sv), th=Math.PI*bai.palm, qd=quat(V(-.12,0,-1).applyQuaternion(inv),V(-Math.cos(th),Math.sin(th),0).applyQuaternion(inv));
    for(let i=0;i<2;i++){ reach(P,i,V(.013,1.17,-.225).lerp(on,k).add(V(.06*Math.sin(Math.PI*k),0,-.1*Math.sin(Math.PI*k))),V(.8,-.6,.15),Q.pray.clone().slerp(qd,k)); curl(P.hand[i],.04+.1*bai.palm); } }
  else if(sit&&!fp) for(let i=0;i<2;i++){ if(table) reach(P,i,V(.13,table.y+.05,-Math.min(table.z+.1,far)),V(.95,-.1,.3),Q.lap); else reach(P,i,st.seat.low?V(.17,.99,-.2):V(.1,Math.max(.985,.992-.2*(P.lap||0)),-.2),V(.8,-.6,.35),Q.lap); curl(P.hand[i],.2); }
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
  if(st.pet){ const w=st.pet; busy[1]=true; const qq=Q.hold.clone().slerp(Q.pat,w.hold?.45*w.k:w.k); reach(P,1,lowF.clone().lerp(w.hold?lipAt(qq,ITEM.churu.at.clone().add(V(-.071,0,0)),w.p):w.p,w.k).add(V(0,-own*w.k,0)),HINT,qq); if(w.hold) curl(P.hand[1],.42,.65); else curl(P.hand[1],.16); }
  // the left forearm held out for a parrot to stand on (vr/_parts/18i-macaws.js): perch {p where the hand is, k 0–1 how far out}
  if(st.perch&&!busy[0]){ const w=st.perch; busy[0]=true; if(hide===0) hide=-1; reach(P,0,V(.17,1.12,-.24).lerp(V(-w.p.x,w.p.y-own,w.p.z),w.k),V(.75,-.75,.2),Q.hold); curl(P.hand[0],.75); }
  if(st.punch>0){ const k=Math.sin((1-st.punch)*Math.PI); reach(P,1,V(.2,1.2,-.16).lerp(fp?V(.05,1.42,-.5):V(.05,1.33,-.5),k),HINT,Q.fist); curl(P.hand[1],1); }
  // an umbrella over the shoulder, in the hand that is free (P.brolly: which one, 1 the right; vr/_parts/18r-rain.js puts it there)
  if(st.umb>0&&!fp){ const i=busy[0]&&!busy[1]?1:0; P.brolly=i; if(!busy[i]){ busy[i]=true; if(hide===i) hide=-1; reach(P,i,V(.15,1.12,-.27),V(.7,-1,.1),Q.cup); curl(P.hand[i],.85,.8); } }
  // my own hands on the 拜墊: palms together below the eyes, down out of sight with the bow
  if(fp&&kneel&&!busy[0]&&!busy[1]){ busy[0]=busy[1]=true; hide=-1; const k=ss(bai.d,.05,.6); for(let i=0;i<2;i++){ reach(P,i,V(.011+.16*k,1.29-.25*k,-.36),V(.8,-.7,.1),Q.pray); curl(P.hand[i],.04); } }
  if(P.carry){ P.carry.visible=!busy[0]&&!sit&&!(st.emote&&!fp); if(P.carry.visible&&!sit) curl(P.hand[0],P.look.a==='book'?.35:.75); }
  // everything eases to where it should be
  const k=S.init?ez(st.punch>0?40:17):1; S.init=1; [...P.arm,...P.el,...P.hand].forEach((o,i)=>{ P.cur[i].slerp(o.quaternion,Math.max(k,work[i%2])); o.quaternion.copy(P.cur[i]); });
  for(let i=0;i<2;i++) P.hand[i].visible=hide!==i;
  P.busy=busy; S.bob=(S.bob||0)+(bob-(S.bob||0))*ez(10);
  if(!fp){ P.lips.scale.set((1+chew*.6)*(1-.45*(P.puck||0)),1-chew*.25+.9*(P.puck||0),1); P.lips.position.y=-.053-chew*.003; P.head.rotation.x+=S.bob+.012*chew; swing(P,st,dt);
    // the trunk bends at the waist, not at the floor
    sv.set(0,.9,0).applyEuler(F.rotation); F.position.set(fx0-sv.x,fy0+.9-sv.y,-sv.z);
    if(P.soft.length) drape(P,st,dt); } }
/* ---------- cloth and hair that hang by their own weight.
   What the body does to them comes first (move): how it speeds up, stops, turns and jumps, worked out once a frame, felt by everything that is loose. */
function move(P,st,dt){ const S=P.s, M=S.m||(S.m={vf:0,vs:0,y:null,air:0,up:0,ax:0,az:0,ay:0,dy:0}), h=Math.max(dt,.004), e=1-Math.exp(-dt*12), f=st.seat?0:st.vf||0, r=st.seat?0:st.vs||0, vf=M.vf+(f-M.vf)*e, vs=M.vs+(r-M.vs)*e;
  M.ax=clamp(-(vs-M.vs)/h,-12,12); M.az=clamp((vf-M.vf)/h,-12,12); M.vf=vf; M.vs=vs; const up=((st.air||0)-M.air)/h; M.ay=clamp(-(up-M.up)/h,-14,14); M.air=st.air||0; M.up=clamp(up,-5,5);
  P.g.updateWorldMatrix(true,false); const m=P.g.matrixWorld.elements, y=Math.atan2(m[8],m[10]); let d=M.y===null?0:y-M.y; d=Math.atan2(Math.sin(d),Math.cos(d)); M.y=y; M.dy=Math.abs(d)>1?0:d; return M; }
// hair tied in a tail, long loose hair and the end of a scarf: one pendulum, back (z) and to the side (x)
function swing(P,st,dt){ const S=P.s, M=move(P,st,dt), q=S.w||(S.w={x:0,z:0,vx:0,vz:0}), n=Math.max(1,Math.ceil(dt/.02)), h=dt/n, beat=Math.sin(S.ph*TAU), up=Math.abs(Math.cos(S.ph*TAU));
  q.x-=M.dy*.7; for(let i=0;i<n;i++){ const g=(9.8+M.ay)/.3; q.vz+=((M.az+Math.max(0,M.vf)*1.7+S.go*(1+S.run*2)*(up-.5)*2.2)/.3-g*q.z-4.2*q.vz)*h; q.vx+=((M.ax-M.vs*1.5+beat*S.go*(1.3+S.run*1.6))/.3-g*q.x-4.2*q.vx)*h; q.z+=q.vz*h; q.x+=q.vx*h; }
  q.x=clamp(q.x,-.9,.9); if(q.z<-.05){ q.z=-.05; q.vz=Math.abs(q.vz)*.3; } if(q.z>1.1){ q.z=1.1; q.vz=0; }
  const lean=Math.max(0,P.F.rotation.x+P.head.rotation.x); for(const t of P.tails){ const o=t.userData.out||0; t.rotation.x=-.12-q.z-lean; t.rotation.z=o+(o?clamp(q.x,o<0?-.9:-.12,o<0?.12:.9):q.x*.8); }
  if(P.scarf) P.scarf.rotation.set(clamp(-q.vz*.05-M.az*.04,0,.5),0,clamp(q.x*.35,-.25,.25));
  const L=P.long; if(L&&!st.stiff&&(Math.abs(q.x)+Math.abs(q.z)>.004||L.bent)){ L.bent=Math.abs(q.x)+Math.abs(q.z)>.004; const p=L.k.geometry.attributes.position, a=p.array, b=L.rest, s=Math.tan(clamp(q.z,0,.8))*.8, x=Math.tan(clamp(q.x,-.6,.6))*.55;
    for(let i=0;i<a.length;i+=3){ const d=Math.max(0,.02-b[i+1]), w=d*d/(d+.09), k=ss(b[i+2],-.05,.06); a[i]=b[i]+x*w*(.35+.65*k); a[i+1]=b[i+1]+(s*s+x*x)*w*.35*k; a[i+2]=b[i+2]+s*w*k; } p.needsUpdate=true; } }

/* A piece of cloth is its mesh's own points, tied by threads as long as they were cut. Each frame it falls, is caught by the air, is pulled together by the
   threads and lies on the legs and the trunk. Its top edge is held by the waist (or, for a sleeve, the arm). weave: the threads, from the triangles, those above first
   (row: a sleeve's bag, so many points to a row, has none on the slant, so it can slip down along a hanging arm). */
function weave(c){ const {rest,k}=c, n=rest.length/3, ix=k.userData.all||k.geometry.index.array, at=new Map(), rep=c.rep=new Int32Array(n), seen=new Set(), E=[]; for(let i=0;i<n;i++){ const q=[0,1,2].map(a=>Math.round(rest[i*3+a]*2e4)).join(); if(!at.has(q)) at.set(q,i); rep[i]=at.get(q); }
  const tie=(a,b)=>{ a=rep[a]; b=rep[b]; if(a===b) return; if(a>b) [a,b]=[b,a]; const q=a*n+b; if(seen.has(q)||c.row&&a%c.row!==b%c.row&&(a/c.row|0)!==(b/c.row|0)) return; seen.add(q); const dy=rest[a*3+1]-rest[b*3+1], L=Math.hypot(rest[a*3]-rest[b*3],dy,rest[a*3+2]-rest[b*3+2]); if(L>1e-5) E.push([a,b,L,Math.max(rest[a*3+1],rest[b*3+1])]); };
  for(let i=0;i<ix.length;i+=3){ tie(ix[i],ix[i+1]); tie(ix[i+1],ix[i+2]); tie(ix[i+2],ix[i]); } for(let i=0;i<(c.more||[]).length;i+=2) tie(c.more[i],c.more[i+1]);   // threads two apart keep it from crumpling
  E.sort((a,b)=>b[3]-a[3]); c.e=Int32Array.from(E.flatMap(e=>[e[0],e[1]])); c.l=Float32Array.from(E.map(e=>e[2]));
  c.d=new Float32Array(n*2); for(let i=0;i<n;i++){ const x=rest[i*3], z=rest[i*3+2]*1.25, l=Math.hypot(x,z)||1; c.d[i*2]=x/l; c.d[i*2+1]=z/l; }   // which way is out, at each point
  c.t=new Float32Array(rest); c.s=new Float32Array(rest); c.x=new Float32Array(rest); c.p=new Float32Array(rest); c.hold=Float32Array.from({length:n},(_,i)=>c.pin?c.pin[i]:ss(rest[i*3+1],c.hem-.14,c.hem-.03)); return c; }
// a coat lies over the skirt or gown under it: the point of the inner cloth beneath each of its own
function over(P){ const inn=P.soft.find(c=>!c.coat&&!c.at); if(inn) for(const c of P.soft) if(c.coat){ c.under=inn; c.map=Int32Array.from({length:c.rest.length/3},(_,i)=>{ const x=c.rest[i*3],y=c.rest[i*3+1],z=c.rest[i*3+2], l=Math.hypot(x,z); let b=-1, d=.0016; for(let j=0;j<inn.rest.length/3;j++){ const X=inn.rest[j*3],Z=inn.rest[j*3+2], e=Math.hypot(X,Z), q=((x/l-X/e)**2+(z/l-Z/e)**2)*.03+(y-inn.rest[j*3+1])**2; if(q<d){ d=q; b=inn.rep[j]; } } return b; }); } }

const lm=[new THREE.Matrix4(),new THREE.Matrix4()], km=[new THREE.Matrix4(),new THREE.Matrix4()], a1=V(), a2=V(), out=V(), em=new THREE.Matrix4();
/* where the cloth would lie if it went with the body: t with the legs (each point on the thigh and shin of the nearer leg, blended across the middle; the back hangs
   from the leg that is further back), s with the hips alone. Seen from afar, and sitting on a chair, it goes by t; near by, s only keeps its cut. */
function drape(P,st,dt){ const seat=P.s.sit>.5; for(let i=0;i<2;i++){ P.leg[i].updateMatrix(); P.kn[i].updateMatrix(); lm[i].copy(P.leg[i].matrix); km[i].copy(lm[i]).multiply(P.kn[i].matrix); }
  // cross-legged, the cloth is wrapped about the legs instead
  const wrap=seat&&P.lowSit; for(const c of P.soft) if(!c.at){ c.k.visible=!wrap; if(c.k.userData.edge) c.k.userData.edge.visible=!wrap; if(wrap) c.on=false; } P.wrap.forEach((w,i)=>w.visible=wrap||!!P.knelt&&i<P.wrap.length-1);   /* kneeling: the skirt, and the cloth close about the thighs under it */
  const hy=P.leg[0].position.y-.88, sh=seat?1:.55, sn=Math.sin(P.F.rotation.x), cs=Math.cos(P.F.rotation.x);   /* under a jacket it stays put, and the waist leans with the back */
  P.F.updateMatrix(); for(const c of P.soft){ const {rest,hem,t,s}=c, N=rest.length/3; if(c.at){ const a=P.arm[c.arm], e=P.el[c.arm]; a.updateMatrix(); e.updateMatrix(); em.copy(P.F.matrix).multiply(a.matrix).multiply(e.matrix); const m=em.elements;
      a1.set(-m[4],-m[5],-m[6]).normalize(); a2.set(m[8]*.4,m[9]*.4-1,m[10]*.4); a2.addScaledVector(a1,-a2.dot(a1)).normalize(); out.crossVectors(a1,a2);   // down the forearm; out from it towards the ground; to the side
      for(let n=0;n<N;n++){ const l=c.at[n*3], x=c.at[n*3+1], z=c.at[n*3+2], sx=a2.x*.45, sy=a2.y*.45-.7, sz=a2.z*.45, q=z/Math.hypot(sx,sy,sz); t[n*3]=m[12]+a1.x*l+out.x*x+a2.x*.036+sx*q; t[n*3+1]=m[13]+a1.y*l+out.y*x+a2.y*.036+sy*q; t[n*3+2]=m[14]+a1.z*l+out.z*x+a2.z*.036+sz*q; } s.set(t); continue; }
    if(wrap) continue; for(let n=0;n<N;n++){ const x=rest[n*3], y=rest[n*3+1], z=rest[n*3+2], w=ss(x,-.085,.085), top=ss(y,hem-.16,hem), low=ss(.5-y,-.07,.07)*sh, ty=.9+hy+(y-.9)*cs-z*sn, tz=z*cs+(y-.9)*sn; out.set(0,0,0);
      const bk=seat?0:.85*ss(z,-.03,.09), d=lm[1].elements[6]-lm[0].elements[6], w1=lerp(w,ss(d,.25,-.25),bk*ss(Math.abs(d),.05,.4));
      for(let i=0;i<2;i++){ const q=i?w1:1-w1; if(q<.001) continue; const lx=x-(i?.078:-.078); a1.set(lx,y-.88,z).applyMatrix4(lm[i]); if(low>0){ a2.set(lx,y-.46,z).applyMatrix4(km[i]); a1.lerp(a2,low); } out.addScaledVector(a1,q); }
      t[n*3]=lerp(out.x,x,top); t[n*3+1]=lerp(out.y,ty,top); t[n*3+2]=lerp(out.z,tz,top); s[n*3]=x; s[n*3+1]=.9+hy+(y-.9); s[n*3+2]=z; } }
  fall(P,st,dt,seat,wrap);
  for(const c of P.soft){ if(wrap&&!c.at) continue; const p=c.k.geometry.attributes.position; p.array.set(c.x); p.needsUpdate=true; if(c.k.userData.all){ const g=c.k.geometry, i=g.index; g.index=c.whole||(c.whole=new THREE.BufferAttribute(c.k.userData.all,1)); g.computeVertexNormals(); g.index=i; } else c.k.geometry.computeVertexNormals();
    const q=c.k.geometry.attributes.normal.array; for(let n=0;n<c.rep.length;n++){ const r=c.rep[n]; if(r!==n){ const x=q[n*3]+q[r*3],y=q[n*3+1]+q[r*3+1],z=q[n*3+2]+q[r*3+2], l=Math.hypot(x,y,z)||1; q[n*3]=q[r*3]=x/l; q[n*3+1]=q[r*3+1]=y/l; q[n*3+2]=q[r*3+2]=z/l; } } } }
/* A skirt goes round both legs together, so no leg can slip out through it: at its own height every point lies as far out, in its own direction, as the leg that
   reaches furthest that way (rod: the cut through one of them at height y, measured along dx, dz) */
function reachOut(r,y,dx,dz){ const ux=r[3]-r[0], uy=r[4]-r[1], uz=r[5]-r[2], q0=(y-r[1])/(Math.abs(uy)<.02?.02*(uy<0?-1:1):uy), q=clamp(q0,0,1), R=r[6]+(r[7]-r[6])*q, off=Math.abs(y-r[1]-uy*q); if(off>R) return -9; const l=Math.hypot(ux,uy,uz), h=(ux*dx+uz*dz)/l, v=Math.max(.05,Math.abs(uy)/l), k=Math.sqrt(R*R-off*off);
  return Math.min((r[0]+ux*q)*dx+(r[2]+uz*q)*dz+k*Math.sqrt(1+(h/v)**2),Math.max(r[0]*dx+r[2]*dz+r[6],r[3]*dx+r[5]*dz+r[7])); }
// the legs as four tapering rods, [from x y z, to x y z, thickness at both ends], in the hips' frame
const RODS=[0,1,2,3].map(()=>new Float32Array(8));
function rods(P){ for(let i=0;i<2;i++){ const a=RODS[i*2], b=RODS[i*2+1], A=lm[i].elements, B=km[i].elements, r=P.legR; a[0]=A[12]; a[1]=A[13]; a[2]=A[14]; a[3]=b[0]=B[12]; a[4]=b[1]=B[13]; a[5]=b[2]=B[14]; a[6]=r[0]; a[7]=r[1]; b[3]=B[12]-B[4]*.4; b[4]=B[13]-B[5]*.4; b[5]=B[14]-B[6]*.4; b[6]=r[2]; b[7]=r[3]; } }
/* Last of all, no point is left inside a leg: seated, the cloth lies round thighs, knees and shins; on their feet, over a thigh that is lifted (squatting, running) */
function clearLegs(c,seat){ const {x,rep,rest,hem}=c, ex=(c.under?.028:.016)+(seat?.007:0); for(let j=0;j<4;j++){ const r=RODS[j], up=seat?1:j%2?0:ss(r[2]-r[5],.2,.32); if(up<=0) continue; const dx=r[3]-r[0], dy=r[4]-r[1], dz=r[5]-r[2], L=dx*dx+dy*dy+dz*dz;
    for(let i=0;i<rep.length;i++){ const a=i*3; if(rep[i]!==i||rest[a+1]>hem) continue; const q=clamp(((x[a]-r[0])*dx+(x[a+1]-r[1])*dy+(x[a+2]-r[2])*dz)/L,0,1), X=x[a]-r[0]-dx*q, Y=x[a+1]-r[1]-dy*q, Z=x[a+2]-r[2]-dz*q, R=r[6]+(r[7]-r[6])*q+ex, d=Math.hypot(X,Y,Z); if(d>=R||d<1e-5||!seat&&Y<0) continue; const k=(R/d-1)*up; x[a]+=X*k; x[a+1]+=Y*k; x[a+2]+=Z*k; } } }
function fall(P,st,dt,seat,wrap){ const S=P.s, M=S.m, list=P.soft.filter(c=>c.at||!wrap); if(!wrap) rods(P); else for(const r of RODS) r[6]=r[7]=0;
  if(st.stiff){ for(const c of list){ c.x.set(c.t); if(!c.at){ clearLegs(c,seat); for(let i=0;i<c.rep.length;i++){ const r=c.rep[i]; if(r!==i) for(let a=0;a<3;a++) c.x[i*3+a]=c.x[r*3+a]; } } c.p.set(c.x); c.on=false; } P.rods=null; return; }
  const n=clamp(Math.ceil(dt/.0125),1,6), h=dt/n, was=P.rods||RODS.map(r=>r.slice()), now=P.rods=RODS.map(r=>r.slice()), rod=RODS, T=P.trunk, fy=P.F.position.y;
  for(const c of list) if(!c.on){ c.on=true; c.x.set(c.t); c.p.set(c.t); c.b=c.t.slice(); }
  for(let u=1;u<=n;u++){ const f=u/n; for(let i=0;i<4;i++) for(let j=0;j<8;j++) rod[i][j]=was[i][j]+(now[i][j]-was[i][j])*f; const ca=Math.cos(M.dy/n), sa=-Math.sin(M.dy/n);
    for(const c of list){ const {x,p,t,s,e,l,hold,rep,b}=c, N=rep.length, sl=!!c.at, gust=.25*Math.sin(S.t*1.3)+.15*Math.sin(S.t*2.9+1), wx=-M.vs+gust*.6, wz=Math.max(-3,Math.min(5,M.vf))+gust*.3, drag=(sl?2.2:1.5)*h, keep=1-Math.exp(-h*(sl?1.6:seat?16:P.o.narrow||P.o.skirt<.2?5:3.2)), to=seat&&!sl?t:s, gy=(sl?-9.8:-8)+M.ay*.8;
      for(let i=0;i<N;i++){ if(rep[i]!==i) continue; const a=i*3; if(M.dy){ let X=x[a],Z=x[a+2]; x[a]=X*ca+Z*sa; x[a+2]=-X*sa+Z*ca; X=p[a]; Z=p[a+2]; p[a]=X*ca+Z*sa; p[a+2]=-X*sa+Z*ca; }
        let vx=(x[a]-p[a])*.992, vy=(x[a+1]-p[a+1])*.992, vz=(x[a+2]-p[a+2])*.992; p[a]=x[a]; p[a+1]=x[a+1]; p[a+2]=x[a+2]; vx+=(wx*h-vx)*drag+M.ax*h*h; vy+=-vy*drag+gy*h*h; vz+=(wz*h-vz)*drag+M.az*h*h; const v=Math.hypot(vx,vy,vz), m=v>.06?.06/v:1; x[a]+=vx*m; x[a+1]+=vy*m; x[a+2]+=vz*m;
        if(keep){ x[a]+=(to[a]-x[a])*keep; x[a+1]+=(to[a+1]-x[a+1])*keep*.6; x[a+2]+=(to[a+2]-x[a+2])*keep; } }
      const pins=()=>{ for(let i=0;i<N;i++){ const w=hold[i]; if(w>0&&rep[i]===i) for(let a=i*3;a<i*3+3;a++) x[a]+=(b[a]+(t[a]-b[a])*f-x[a])*w; } };
      const lie=()=>{ for(let i=0;i<N;i++){ if(rep[i]!==i||hold[i]>=1) continue; const a=i*3; if(!sl){ const dx=c.d[i*2], dz=c.d[i*2+1], lim=Math.hypot(c.rest[a],c.rest[a+2])+(c.under?lerp(.46,.1,S.crouch):.46); let q=-9; for(let j=0;j<4;j++) q=Math.max(q,reachOut(rod[j],x[a+1],dx,dz)); const g=Math.min(q+(c.under?.016:.007),lim)-x[a]*dx-x[a+2]*dz; if(g>0){ x[a]+=dx*g; x[a+2]+=dz*g; p[a]+=(x[a]-p[a])*.3; p[a+1]+=(x[a+1]-p[a+1])*.15; p[a+2]+=(x[a+2]-p[a+2])*.3; } } else for(let j=wrap?4:0;j<4;j++){ const r=rod[j], dx=r[3]-r[0], dy=r[4]-r[1], dz=r[5]-r[2], q=clamp(((x[a]-r[0])*dx+(x[a+1]-r[1])*dy+(x[a+2]-r[2])*dz)/(dx*dx+dy*dy+dz*dz),0,1), X=x[a]-r[0]-dx*q, Y=x[a+1]-r[1]-dy*q, Z=x[a+2]-r[2]-dz*q, R=r[6]+(r[7]-r[6])*q+(c.under?.012:0), d=X*X+Y*Y+Z*Z; if(d<R*R&&d>1e-9){ const k=R/Math.sqrt(d)-1; x[a]+=X*k; x[a+1]+=Y*k; x[a+2]+=Z*k; p[a]+=(x[a]-p[a])*.25; p[a+1]+=(x[a+1]-p[a+1])*.25; p[a+2]+=(x[a+2]-p[a+2])*.25; } }
          if(sl){ const y=x[a+1]-fy; if(y>.8&&y<1.38){ const X=x[a]-P.F.position.x, Z=x[a+2]-P.F.position.z-Math.sin(P.F.rotation.x)*(y-0), q=(X/T[0])**2+(Z/T[1])**2; if(q<1&&q>1e-6){ const k=1/Math.sqrt(q)-1; x[a]+=X*k; x[a+2]+=Z*k; } } }
          if(!seat&&x[a+1]<.008) x[a+1]=.008; } };
      const its=sl?6:5; for(let it=0;it<its;it++){ pins(); for(let j=0;j<l.length;j++){ const A=e[j*2], B=e[j*2+1], a=A*3, q=B*3, wa=1-hold[A], wb=1-hold[B], w=wa+wb; if(w<.01) continue; const X=x[q]-x[a], Y=x[q+1]-x[a+1], Z=x[q+2]-x[a+2], d=Math.sqrt(X*X+Y*Y+Z*Z)||1e-6, L=l[j]; let k=d-L; if(k<0) k*=sl?.3:k>-L*.25?.06:.35; k/=d*w; x[a]+=X*k*wa; x[a+1]+=Y*k*wa; x[a+2]+=Z*k*wa; x[q]-=X*k*wb; x[q+1]-=Y*k*wb; x[q+2]-=Z*k*wb; } if(!(seat&&!sl)&&it>its-3) lie(); }
      if(c.under){ const y=c.under.x, m=c.under.k.geometry.attributes.normal.array, r=c.under.rest; for(let i=0;i<N;i++){ const j=c.map[i]; if(j<0||rep[i]!==i) continue; const a=i*3, q=j*3, sg=m[q]*r[q]+m[q+2]*r[q+2]<0?-1:1, d=((x[a]-y[q])*m[q]+(x[a+1]-y[q+1])*m[q+1]+(x[a+2]-y[q+2])*m[q+2])*sg; if(d<.012){ const k=(.012-d)*sg; x[a]+=m[q]*k; x[a+1]+=m[q+1]*k; x[a+2]+=m[q+2]*k; } } }
      pins(); if(!sl) clearLegs(c,seat); } }
  for(const c of list){ for(let i=0;i<c.rep.length;i++){ const r=c.rep[i]; if(r!==i) for(let a=0;a<3;a++){ c.x[i*3+a]=c.x[r*3+a]; } } c.b.set(c.t); if(!isFinite(c.x[c.x.length-1])||!isFinite(c.x[1])) c.on=false; } }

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
return {baiAt,BAI_T,build,tick,food,hold,dispose,drape,overSill,footUp,footGround,shod,sock,smokeAt,SMOKE_T,STUB,GRIP,GRAB,HAIRS,WEAR,FACES,SMOKE,ITEM}; };

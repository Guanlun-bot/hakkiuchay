// {% raw %}
/* ================= 過廳：大正喫茶店 =================
   The crossing hall between court 1 and court 2 (`gateHall`, world x:[25.25,33.55] z:[4.584,15.016], centre (29.4,9.8))
   is furnished as a Taisho-era (大正時期) European-style reception café, replacing its old "empty passage" character.
   Four corners, each kept clear of the cross-shaped aisle that runs door-to-door (x≈29.4 between the 書僮房/洗衣間
   side doors, and z≈9.8 between the two main doors to court 1 and court 2):
     西北 (NW, low x / high z): the bar — walnut counter, back-bar mirror and shelves, hanging glasses, the existing
       gramophone stays put in its corner (GRAMO, defined in 18-snacks-gramophone.js, which loads just before this file).
     東北 (NE, high x / high z): a decorative fireplace with an overmantel mirror, a round table, a leather cigar
       chaise and a velvet armchair.
     西南 (SW, low x / low z): two symmetric glass-front display cabinets flanking a chess table.
     東南 (SE, high x / low z): a dark-green velvet sofa set around a wood-and-brass coffee table.
   Vegetarian house rule: the bar's whole menu is coffee, fruit, cake and ice-cream sundaes only — no alcohol, no tea
   (tea stays the exclusive domain of 知了間's 茶室). No marble anywhere — every tabletop here is wood with brass trim,
   per 齋主's preference. This pass covers the furniture, lighting and the Art Nouveau glass screen; it does not re-skin
   the walls (wainscoting/wallpaper/crown moulding) or the floor (herringbone parquet), and none of the new furniture
   has its own click-to-inspect text — both are left for a later pass. */
const GHALL={cx:29.4,cz:9.8};

/* ---------------- materials (reusing the house's shared ones where they already fit) ---------------- */
const brass=gilt;                                                                            // warm polished brass (from 03-xuejiu-furniture.js)
const velvetGreen=new THREE.MeshStandardMaterial({color:0x1d3a2a,roughness:.85});
const velvetBurgundy=new THREE.MeshStandardMaterial({color:0x5a1f26,roughness:.85});
const leatherBrown=new THREE.MeshStandardMaterial({color:0x4a2f1c,roughness:.5});
const mirrorMat=new THREE.MeshStandardMaterial({color:0xdbe4e6,metalness:1,roughness:.08});
const glassClear=new THREE.MeshStandardMaterial({color:0xdfeef0,transparent:true,opacity:.32,roughness:.05,side:THREE.DoubleSide});
const fireboxMat=new THREE.MeshStandardMaterial({color:0x141414,roughness:.9});
const chalk=new THREE.MeshStandardMaterial({color:0x14110d,roughness:.85});

// a small leaded stained-glass pane, Art-Nouveau jewel tones over a dark lead grid, with one flowing "vine" lead line
function stainedTex(seed=0){
  const hues=['#6a2e3a','#2e4a5a','#5a7a3a','#c79a3a','#8a3a2e','#3a5a6a','#7a5a2e'];
  return textCanvas(96,96,(c,w,h)=>{
    c.fillStyle='#1c140c'; c.fillRect(0,0,w,h);
    const cols=4,rows=4;
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++){ c.fillStyle=hues[(i*3+j*5+seed)%hues.length]; c.fillRect(i*w/cols+2,j*h/rows+2,w/cols-4,h/rows-4); }
    c.strokeStyle='#241a10'; c.lineWidth=3;
    for(let i=0;i<=cols;i++){ c.beginPath(); c.moveTo(i*w/cols,0); c.lineTo(i*w/cols,h); c.stroke(); }
    for(let j=0;j<=rows;j++){ c.beginPath(); c.moveTo(0,j*h/rows); c.lineTo(w,j*h/rows); c.stroke(); }
    c.lineWidth=4; c.beginPath(); c.moveTo(0,h*.5); c.bezierCurveTo(w*.3,h*.15+seed*3%20,w*.7,h*.85-seed*2%20,w,h*.5); c.stroke();
  });
}
function glassMat(seed){ return new THREE.MeshStandardMaterial({map:stainedTex(seed),transparent:true,opacity:.92,emissive:0xffdca0,emissiveIntensity:NIGHT?.55:.18,side:THREE.DoubleSide,roughness:.4}); }

/* ---------------- small reusable fittings ---------------- */
// a Tiffany-style stained-glass dome pendant, hung on a short brass chain
function tiffanyPendant(x,z,y,r=.2,seg=12,seed=0){
  const g=new THREE.Group(); g.position.set(x,y,z); scene.add(g);
  g.add(lathe([[0,.02],[r,0],[r*.96,-.05],[r*.5,-.22],[0,-.26]],glassMat(seed),seg));
  cylinder(.035,.06,.05,brass,0,.04,0,g);
  for(let i=0;i<3;i++) cylinder(.008,.008,.09,brass,0,.10+i*.09,0,g);
  softLight(x,y-.12,z,NIGHT?9:7,6.5);
  return g;
}
function tableLamp(x,y,z){
  const g=new THREE.Group(); g.position.set(x,y,z); scene.add(g);
  cylinder(.07,.09,.02,brass,0,.01,0,g);
  cylinder(.012,.012,.22,brass,0,.13,0,g);
  g.add(lathe([[.1,.26],[.13,.4]],shadePaper,16));
  softLight(x,y+.3,z,4.2,3.6);
  return g;
}
function floorLamp(x,z){
  const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
  cylinder(.14,.16,.03,brass,0,.015,0,g);
  cylinder(.02,.02,1.25,brass,0,.03+.625,0,g);
  g.add(lathe([[.16,1.42],[.2,1.62]],shadePaper,16));
  softLight(x,1.55,z,4.5,4);
  return g;
}
function bentwoodStool(x,z,rot=0){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; scene.add(g); const seatH=.68;
  cylinder(.165,.165,.035,huangDark,0,seatH,0,g);
  for(let i=0;i<3;i++){ const a=i/3*Math.PI*2, leg=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,seatH,8),huangDark);
    leg.position.set(Math.cos(a)*.13,seatH/2,Math.sin(a)*.13); leg.rotation.z=Math.cos(a)*.12; leg.rotation.x=-Math.sin(a)*.12; g.add(leg); }
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.15,.012,6,16),huangDark); ring.rotation.x=Math.PI/2; ring.position.y=seatH*.42; g.add(ring);
  return g;
}
function cafeChair(x,z,rot=0){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; scene.add(g);
  cylinder(.19,.19,.03,huangDark,0,.46,0,g);
  for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2]) { const leg=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.46,8),huangDark); leg.position.set(Math.cos(a)*.15,.23,Math.sin(a)*.15); g.add(leg); }
  { const back=new THREE.Mesh(new THREE.TorusGeometry(.17,.013,6,16,Math.PI),huangDark); back.rotation.x=Math.PI/2; back.rotation.z=Math.PI; back.position.set(0,.74,-.17); g.add(back);
    for(const dx of [-.14,.14]) cylinder(.012,.012,.28,huangDark,dx,.6,-.165,g); }
  return g;
}
function wingArmchair(x,z,rot,fabric){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; scene.add(g);
  box(.6,.4,.58,fabric,0,.2,0,g);
  box(.58,.5,.08,fabric,0,.62,-.25,g);
  for(const s of [-1,1]) box(.09,.44,.52,fabric,s*.29,.59,-.02,g);
  for(const dx of [-.24,.24]) for(const dz of [-.22,.22]) cylinder(.025,.02,.2,darkWood,dx,.1,dz,g);
  return g;
}

/* ---------------- central: cross-aisle crown ---------------- */
{ const rose=new THREE.Mesh(new THREE.CylinderGeometry(.55,.62,.05,28),new THREE.MeshStandardMaterial({color:0xcfC4a8,roughness:.92}));
  rose.position.set(GHALL.cx,2.98,GHALL.cz); scene.add(rose);
  tiffanyPendant(GHALL.cx,GHALL.cz,2.55,.34,18,0);
}
// Art Nouveau glass screen dividing the bar corner from the central aisle, with a floor lamp on the aisle side
{ const x=28.5, z0=11.25, z1=13.35, h=1.7, panels=3, pw=(z1-z0)/panels;
  for(let i=0;i<panels;i++){ const pz=z0+pw*(i+.5);
    box(.03,h,pw-.04,darkWood,x,h/2,pz);
    box(.018,h-.16,pw-.16,glassMat(7+i),x+.012,h/2,pz);
  }
  box(.2,.04,z1-z0+.08,darkWood,x,.02,(z0+z1)/2);
  OB(x-.1,x+.1,z0,z1);
  floorLamp(x-.35,z1+.3);
}

/* ---------------- 西北角：吧檯與留聲機角 ---------------- */
{ const xc=25.95, dep=.62, z0=11.3, z1=13.8, topY=1.02, backX=25.32;
  // counter body, brass toe-kick and top edge, stained-glass front panels
  box(dep,topY-.04,z1-z0,darkWood,xc,(topY-.04)/2,(z0+z1)/2);
  box(dep+.03,.03,z1-z0+.03,brass,xc,topY-.015,(z0+z1)/2);
  box(dep+.02,.05,z1-z0+.02,darkWood,xc,.025,(z0+z1)/2);
  { const n=4; for(let k=0;k<n;k++){ const zc=z0+.3+k*(z1-z0-.6)/(n-1); box(.02,.42,.5,glassMat(1+k),xc+dep/2+.011,.5,zc); } }
  // back-bar: mirror, three shelves, rows of cups and jars
  box(.03,1.3,z1-z0,mirrorMat,backX,1.85,(z0+z1)/2);
  box(.5,2.35,.06,darkWood,backX-.02,1.175,(z0+z1)/2);
  for(const sy of [1.32,1.57,1.82]){ box(.22,.025,z1-z0-.1,darkWood,backX+.13,sy,(z0+z1)/2);
    for(let k=0;k<6;k++){ const zc=z0+.15+k*(z1-z0-.3)/5; cylinder(.035,.035,.08,porcelain,backX+.13,sy+.045,zc); } }
  // hanging glass rack over the counter, with three small pendants
  const rackY=2.02; box(dep+.06,.04,z1-z0,darkWood,xc,rackY,(z0+z1)/2);
  { const n=Math.round((z1-z0)/.17); for(let k=0;k<n;k++){ const zc=z0+.1+k*.17; if(zc>z1-.06) continue;
    const glass=new THREE.Mesh(new THREE.ConeGeometry(.034,.09,10,1,true),glassClear); glass.rotation.x=Math.PI; glass.position.set(xc,rackY-.065,zc); scene.add(glass); } }
  for(const zc of [z0+.35,(z0+z1)/2,z1-.35]) tiffanyPendant(xc,zc,2.3,.14,10,2);
  // counter-top set-pieces, evenly spaced: siphons, grinder+service, cake dome, fruit dome+juicer, parfait glasses, register+flowers, menu+newspapers
  const slot=k=>z0+.18+k*(z1-z0-.36)/6;
  { const zc=slot(0); // siphon coffee, two stands with glass bulbs over little spirit burners
    for(const dz of [-.1,.1]){ cylinder(.03,.035,.02,brass,xc,topY+.01,zc+dz); cylinder(.004,.004,.14,brass,xc-.03,topY+.08,zc+dz);
      const bulb=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),glassClear); bulb.position.set(xc,topY+.16,zc+dz); scene.add(bulb);
      cylinder(.018,.022,.05,porcelain,xc,topY+.22,zc+dz); } }
  { const zc=slot(1); cylinder(.045,.06,.09,darkWood,xc-.08,topY+.045,zc); cylinder(.025,.015,.04,brass,xc-.08,topY+.11,zc); // hand grinder
    classicCup(scene,xc+.1,topY+.01,zc,{scale:.9}); cylinder(.025,.03,.06,porcelain,xc+.05,topY+.03,zc+.12); cylinder(.025,.028,.05,gilt,xc+.14,topY+.025,zc+.12); }
  { const zc=slot(2); cylinder(.17,.17,.012,darkWood,xc,topY+.006,zc); for(let i=0;i<3;i++){ const a=i/3*Math.PI*2; cylinder(.09,.1,.07,new THREE.MeshStandardMaterial({color:0xcaa25a,roughness:.6}),xc+Math.cos(a)*.08,topY+.05,zc+Math.sin(a)*.08); }
    const dome=new THREE.Mesh(new THREE.SphereGeometry(.16,16,10,0,Math.PI*2,0,Math.PI/2),glassClear); dome.position.set(xc,topY+.09,zc); scene.add(dome); }
  { const zc=slot(3); cylinder(.15,.15,.012,darkWood,xc,topY+.006,zc); for(const [dx,dz,c] of [[-.07,-.03,0xd94a2a],[.05,.04,0xe8c23a],[-.02,.06,0x7a9a4a]]) { const fr=new THREE.Mesh(new THREE.SphereGeometry(.035,10,8),new THREE.MeshStandardMaterial({color:c,roughness:.6})); fr.position.set(xc+dx,topY+.045,zc+dz); scene.add(fr); }
    const dome=new THREE.Mesh(new THREE.SphereGeometry(.15,16,10,0,Math.PI*2,0,Math.PI/2),glassClear); dome.position.set(xc,topY+.08,zc); scene.add(dome);
    cylinder(.035,.015,.1,brass,xc+.16,topY+.06,zc); } // hand juicer beside the fruit dome
  { const zc=slot(4); for(let i=0;i<3;i++){ const g=new THREE.Mesh(new THREE.ConeGeometry(.025,.07,10,1,true),glassClear); g.position.set(xc-.08+i*.08,topY+.065,zc); scene.add(g);
      cylinder(.025,.018,.03,new THREE.MeshStandardMaterial({color:[0xd94a2a,0xe8c23a,0xc87a3a][i],roughness:.6}),xc-.08+i*.08,topY+.025,zc); } } // parfait glasses
  { const zc=slot(5); box(.13,.1,.11,brass,xc-.08,topY+.06,zc); box(.05,.06,.1,brass,xc-.08,topY+.14,zc); // cash register
    cylinder(.025,.03,.09,porcelain,xc+.1,topY+.055,zc); for(let i=0;i<3;i++){ const pet=new THREE.Mesh(new THREE.SphereGeometry(.012,6,5),new THREE.MeshStandardMaterial({color:0xcf6a8a,roughness:.7})); pet.position.set(xc+.1,topY+.12+i*.015,zc); scene.add(pet); } }
  { const zc=slot(6); box(.02,.3,.18,darkWood,xc-.1,topY+.16,zc); box(.015,.26,.16,new THREE.MeshStandardMaterial({color:0xf3eddc,roughness:.95}),xc-.088,topY+.16,zc); // wood menu sign
    box(.015,.22,.03,darkWood,xc+.08,topY+.11,zc,scene); for(let i=0;i<3;i++) box(.012,.2,.14,new THREE.MeshStandardMaterial({color:0xece6d4,roughness:.9}),xc+.08+i*.01,topY+.11,zc+i*.01); } // newspaper rack
  // bentwood stools on the customer side
  for(const zc of [z0+.25,z0+.85,z0+1.45,z1-.3]) bentwoodStool(xc+dep/2+.5,zc,Math.PI);
  // brass trolley at the south end
  { const g=new THREE.Group(); g.position.set(xc+.1,0,z0-.45); scene.add(g);
    box(.4,.02,.3,darkWood,0,.5,0,g); box(.4,.02,.3,darkWood,0,.78,0,g);
    for(const [dx,dz] of [[-.18,-.13],[.18,-.13],[-.18,.13],[.18,.13]]) cylinder(.006,.006,.78,brass,dx,.39,dz,g);
    for(const [dx,dz] of [[-.18,-.13],[.18,-.13],[-.18,.13],[.18,.13]]){ const wheel=new THREE.Mesh(new THREE.TorusGeometry(.035,.012,6,12),chalk); wheel.position.set(dx,.035,dz); wheel.rotation.x=Math.PI/2; g.add(wheel); } }
  OB(25.28,26.3,11.2,13.88);
}
// the gramophone stays at its established spot — see GRAMO in 18-snacks-gramophone.js

/* ---------------- 東北角：壁爐與雪茄躺椅角 ---------------- */
{ const FP={x:33.15,z:12.6,w:1.5,h:1.95};
  box(.5,FP.h,FP.w,darkWood,FP.x,FP.h/2,FP.z);
  box(.46,1.15,FP.w-.3,fireboxMat,FP.x-.03,1.15/2+.08,FP.z);
  box(.55,.07,FP.w+.25,darkWood,FP.x,1.12,FP.z);
  box(.56,.025,FP.w+.27,brass,FP.x,1.155,FP.z);
  box(.04,.85,FP.w,brass,FP.x-.28,1.95,FP.z);
  box(.015,.78,FP.w-.09,mirrorMat,FP.x-.26,1.95,FP.z);
  { const c=new THREE.Group(); c.position.set(FP.x-.33,1.18,FP.z); scene.add(c);
    cylinder(.08,.08,.03,brass,0,.08,0,c);
    const face=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.025,20),porcelain); face.rotation.z=Math.PI/2; face.position.set(0,.17,0); c.add(face);
    box(.01,.045,.004,M.ink,0,.17,.034,c); }
  { const standX=FP.x-.1, standZ=FP.z-FP.w/2+.1; cylinder(.018,.018,.012,brass,standX,.02,standZ);
    for(const a of [-.2,.2]){ const rod=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.55,6),brass); rod.position.set(standX+a*.05,.28,standZ); rod.rotation.z=a*.25; scene.add(rod); } }
  { const rug=new THREE.Mesh(new THREE.PlaneGeometry(1.2,.9),new THREE.MeshStandardMaterial({color:0x2a1f33,roughness:.95})); rug.rotation.x=-Math.PI/2; rug.position.set(FP.x-.9,.012,FP.z); scene.add(rug); }
  OB(FP.x-.3,FP.x+.3,FP.z-FP.w/2,FP.z+FP.w/2);

  const RT={x:31.3,z:11.9,r:.46,h:.74};
  cylinder(RT.r,RT.r,.05,huangDark,RT.x,RT.h,RT.z);
  cylinder(RT.r+.005,RT.r+.005,.012,brass,RT.x,RT.h+.028,RT.z);
  cylinder(.05,.05,RT.h-.08,darkWood,RT.x,(RT.h-.08)/2,RT.z);
  cylinder(.22,.26,.05,darkWood,RT.x,.025,RT.z);
  OB(RT.x-RT.r,RT.x+RT.r,RT.z-RT.r,RT.z+RT.r);
  tiffanyPendant(RT.x,RT.z,2.35,.18,12,3);

  { const g=new THREE.Group(); g.position.set(32.4,0,13.6); g.rotation.y=Math.PI*-.15; scene.add(g);
    box(.62,.42,1.55,leatherBrown,0,.21,0,g);
    const head=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.6,16,1,false,0,Math.PI),leatherBrown); head.rotation.z=Math.PI/2; head.rotation.y=Math.PI/2; head.position.set(0,.42,-.6); g.add(head);
    for(let i=-6;i<=6;i++) cylinder(.012,.012,.02,brass,0,.62,i*.11,g);
    for(const dz of [-.65,.65]) for(const dx of [-.26,.26]) cylinder(.03,.025,.2,darkWood,dx,.1,dz,g);
    OB(32.4-.9,32.4+.9,13.6-.4,13.6+.4); }
  wingArmchair(32.2,11.4,Math.PI*.85,velvetBurgundy);
  { const x=30.7,z=13.5; cylinder(.18,.18,.04,huangDark,x,.52,z); cylinder(.03,.03,.46,darkWood,x,.26,z); cylinder(.14,.16,.04,darkWood,x,.02,z); tableLamp(x,.54,z); }
}

/* ---------------- 西南角：陳列櫃與西洋棋桌角 ---------------- */
function displayCabinet(x,z,rot,withLamp){
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; scene.add(g); const H=1.7,W=.8,D=.4;
  box(W,H,D,darkWood,0,H/2,0,g);
  box(W-.08,.025,D-.08,brass,0,.9,0,g);
  box(W-.12,H-.3,.02,glassClear,0,H/2+.05,D/2-.01,g);
  box(W,.06,D,brass,0,H+.03,0,g);
  for(const [dx,dy] of [[-.2,.55],[.1,.55],[-.05,1.0],[.18,1.0]]) cylinder(.035,.045,.1,porcelain,dx,dy,0,g);
  if(withLamp) tableLamp(x,H+.06,z);
}
displayCabinet(25.65,5.6,Math.PI/2,true);
displayCabinet(25.65,8.3,Math.PI/2,false);
{ const x=27.3,z=6.95;
  cylinder(.34,.34,.05,huangDark,x,.74,z);
  { const checkerTex=textCanvas(64,64,(c,w,h)=>{ const n=8; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ c.fillStyle=(i+j)%2?'#2a1c14':'#cbb27a'; c.fillRect(i*w/n,j*h/n,w/n,h/n); } });
    box(.46,.01,.46,new THREE.MeshStandardMaterial({map:checkerTex,roughness:.5}),x,.775,z); }
  cylinder(.05,.05,.65,darkWood,x,.37,z);
  cylinder(.22,.26,.04,darkWood,x,.02,z);
  OB(x-.55,x+.55,z-.55,z+.55);
  tiffanyPendant(x,z,2.3,.16,10,5);
  for(const a of [0,Math.PI]) cafeChair(x+Math.cos(a)*.55,z+Math.sin(a)*.55,a+Math.PI);
}

/* ---------------- 東南角：沙發談事區 ---------------- */
{ const x=33.05,z=6.95;
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=-Math.PI/2; scene.add(g);
  box(.65,.4,1.9,velvetGreen,0,.2,0,g);
  box(.65,.48,.1,velvetGreen,0,.62,-.92,g);
  for(const s of [-1,1]) box(.14,.5,.72,velvetGreen,s*.88,.58,-.05,g);
  for(const dx of [-.28,.28]) for(const dz of [-.85,.85]) cylinder(.03,.025,.2,darkWood,dx,.1,dz,g);
  for(const s of [-1,1]) box(.16,.03,.76,darkWood,s*.88,.85,-.05,g);
  OB(32.5,33.55,5.9,8.0);
}
wingArmchair(31.7,5.3,Math.PI*.15,velvetGreen);
wingArmchair(31.7,8.6,-Math.PI*.15,velvetGreen);
{ const x=31.6,z=6.95;
  box(.9,.05,.55,darkWood,x,.42,z);
  box(.92,.012,.57,brass,x,.448,z);
  for(const [dx,dz] of [[-.4,-.22],[.4,-.22],[-.4,.22],[.4,.22]]) cylinder(.02,.025,.4,darkWood,x+dx,.2,z+dz);
  OB(x-.5,x+.5,z-.3,z+.3);
  tiffanyPendant(x,z,2.35,.2,12,6);
  { const rugTex=textCanvas(128,128,(c,w,h)=>{ c.fillStyle='#241433'; c.fillRect(0,0,w,h); c.strokeStyle='#b8863f'; c.lineWidth=6; c.strokeRect(10,10,w-20,h-20); c.lineWidth=2; c.strokeRect(22,22,w-44,h-44); });
    const rug=new THREE.Mesh(new THREE.PlaneGeometry(2.0,2.0),new THREE.MeshStandardMaterial({map:rugTex,roughness:.95})); rug.rotation.x=-Math.PI/2; rug.position.set(x,.012,z); scene.add(rug); } }
floorLamp(33.3,5.1); floorLamp(33.3,8.8);
// {% endraw %}

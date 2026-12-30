// {% raw %}
/* ================= 洗衣間（西邊前過水，x 27.24–31.56、z 15.11–23.9）=================
   A professional laundry in the old room, dirty to clean from the door to the back: by the door the carts for sorting;
   along the west wall two washer-extractors (18 kg, 11 kg), a deep sink with the detergent pumps, two stacked tumble
   dryers; along the east wall, laid out like a professional laundry, the counter with the pick-up shelf behind it, the
   spotting table, the steam ironing table, the shirt finisher (人形整燙機), the folding table, the inspection and bagging
   table and the sewing machine; overhead a motor conveyor carries the finished garments round; a back door to the yard. Pale epoxy floor, strip lights.
   阿妮 works here by her plan (plan.li: 洗衣、烘衣、曬衣、燙衣、摺衣、縫補); the machines run while she does. Guests can
   leave a bag of washing with her and get a number: a while later the number brings the shirt round on the conveyor, and
   the folded things wait on the pick-up shelf (this browser). */
const LAUND={x0:27.39,x1:31.41,z0:15.27,z1:23.6, wash:[], dry:[], steam:null, yard:null, pick:null, bundle:null, mine:null};
{ const L=LAUND, M2=(c,r=.5,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o)), steel=M2(0xc6cacc,.32,{metalness:.25}), steelD=M2(0x8b9094,.4,{metalness:.25}),
    white=M2(0xf2f2ee,.35), glassM=M2(0x2a3036,.15,{metalness:.3,transparent:true,opacity:.55}), blackM=M2(0x1c1c1c,.5),
    canvas=M2(0xd8cfba,.95), wood=M2(0x9a7652,.6), clothC=[0xe8e2d6,0x6b7f95,0x8a5a4a,0x5f7a62,0xd9c48a,0xf4f1ea,0x9aa7b4].map(c=>M2(c,.9));
  const T=(k)=>({type:'ld'+k});
  // a crumpled piece of cloth: a flattened lump pushed in and out along a few folds
  const crumple=(r,k)=>{ const g=new THREE.SphereGeometry(r,20,14), p=g.attributes.position, v=new THREE.Vector3(), sx=1.15-(k%3)*.15, sz=.75+(k%2)*.2; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).divideScalar(r); const a=Math.atan2(v.z,v.x), f=1+.2*Math.sin(v.x*5+k*1.7+v.y*3)*Math.cos(v.z*6-k)+.13*Math.sin(v.y*9+Math.cos(a)*4+k*2.3)-.12*Math.abs(Math.sin(v.x*7+v.z*5+k)); p.setXYZ(i,v.x*r*f*sx,v.y*r*f*.55,v.z*r*f*sz); } g.computeVertexNormals(); return g; };
  // floor and lights
  { const tileT=textCanvas(256,256,(g,w,h)=>{ g.fillStyle='#9a9c98'; g.fillRect(0,0,w,h); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const v=206+((i*7+j*13)%9); g.fillStyle=`rgb(${v},${v+1},${v-3})`; g.fillRect(i*64+2,j*64+2,60,60); } }); tileT.wrapS=tileT.wrapT=THREE.RepeatWrapping; tileT.repeat.set((L.x1-L.x0)/1.2,(L.z1-L.z0)/1.2);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(L.x1-L.x0,L.z1-L.z0),new THREE.MeshStandardMaterial({map:tileT,roughness:.35}));   // 30 cm ceramic tiles
    fl.rotation.x=-Math.PI/2; fl.position.set((L.x0+L.x1)/2,.006,(L.z0+L.z1)/2); fl.userData={type:'floor'}; pickables.push(fl); scene.add(fl);
    const drain=box(.12,.004,2.8,steelD,28.5,.009,18.8); for(let z=17.5;z<20.2;z+=.12) box(.1,.006,.02,M2(0x3a3d40,.5),28.5,.012,z);
    for(const z of [16.6,19.4,22.2]){ box(.12,.04,1.9,white,29.4,3.36,z); box(.08,.012,1.8,new THREE.MeshBasicMaterial({color:0xfffaf0}),29.4,3.334,z); } }
  L.mine=M2(0x6b7f95,.95,{side:THREE.DoubleSide,emissive:0x6b7f95,emissiveIntensity:.12});   // the guest's own washing, in the colour they wear
  // by the door: three canvas carts (whites, darks, towels and sheets) and the spotting table with the guests' basket
  [[0xf4f1ea,15.75],[0x4a5560,16.45],[0xc9b48a,17.15]].forEach(([c,z])=>{ const g=new THREE.Group(); g.position.set(27.78,0,z); scene.add(g);
    for(const [x,zz] of [[-.22,-.28],[.22,-.28],[-.22,.28],[.22,.28]]){ const w=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.03,10),blackM); w.rotation.x=Math.PI/2; w.position.set(x,.04,zz); g.add(w); }
    box(.5,.02,.66,steelD,0,.09,0,g,T('cart')); for(const sx of [-1,1]) box(.02,.72,.02,steelD,sx*.24,.45,.32,g); box(.5,.02,.02,steelD,0,.8,.32,g,T('cart'));
    box(.46,.6,.6,canvas,0,.42,0,g,T('cart'));
    if(z<17){ box(.4,.08,.54,M2(c,.9),0,.72,0,g); return; }
    // the towels' cart fills with what the bath has used, and empties into the machine: LINEN below
    box(.42,.004,.56,M2(0x5a5040,1),0,.722,0,g); L.used=[]; const tm=[0xf6f3ee,0xe9e2d4,0xf1ece2].map(c=>M2(c,.95));
    for(let i=0;i<16;i++){ const t=box(.17,.07,.12,tm[i%3],-.1+(i%2)*.2,.75+Math.floor(i/8)*.06,-.2+(Math.floor(i/2)%4)*.135,g); t.rotation.set((i%3-1)*.12,(i*1.7)%.7-.35,(i%4-1.5)*.1); t.visible=false; NPC_DYN.push(t); L.used.push(t); } });
  OB(27.4,28.1,15.35,17.5);
  box(.74,.05,.95,steel,31.03,.88,17.075,scene,T('spot')); for(const x of [30.7,31.36]) for(const z of [16.64,17.51]) box(.04,.86,.04,steelD,x,.43,z); box(.7,.03,.91,steelD,31.03,.3,17.075);
  { const bot=[0x3a6ad0,0xe0e0e0,0xc8a040].map(c=>M2(c,.4)); for(let i=0;i<3;i++){ const b=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.16,12),bot[i]); b.position.set(31.28,.985,16.8+i*.1); b.userData=T('spot'); pickables.push(b); scene.add(b); const n=new THREE.Mesh(new THREE.CylinderGeometry(.008,.012,.05,8),white); n.position.set(31.28,1.09,16.8+i*.1); scene.add(n); } }
  OB(30.62,31.41,16.6,17.55);
  // the counter by the door: the call box, the board of number tags and the guests' basket on it; the pick-up shelf behind
  { const g=new THREE.Group(); g.position.set(30.75,0,15.915); scene.add(g); const tag=T('count');
    box(.36,.9,1.13,white,.01,.47,0,g,tag); box(.34,.06,1.1,steelD,.02,.03,0,g); for(let i=0;i<4;i++) box(.012,.72,.25,wood,-.175,.5,-.42+i*.28,g,tag); box(.42,.04,1.17,wood,0,.95,0,g,tag);
    const cb=new THREE.Group(); cb.position.set(.04,.97,-.39); g.add(cb); const call={...T('call'),aim:()=>NT('laund.aim',1)}; box(.12,.2,.24,blackM,0,.1,0,cb,call); const cv=textCanvas(128,64,()=>{}), sc=new THREE.Mesh(new THREE.PlaneGeometry(.2,.1),new THREE.MeshBasicMaterial({map:cv})); sc.rotation.y=-Math.PI/2; sc.position.set(-.0615,.135,0); sc.userData=call; pickables.push(sc); cb.add(sc); NPC_DYN.push(sc); L.call={tex:cv,said:null};
    const bt=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.014,16),M2(0xb8342a,.35)); bt.rotation.z=Math.PI/2; bt.position.set(-.066,.045,0); bt.userData=call; pickables.push(bt); cb.add(bt);
    // the brass number tags, on a sloping board
    const bd=new THREE.Group(); bd.position.set(.03,.97,-.09); bd.rotation.z=-.22; g.add(bd); box(.02,.27,.26,wood,0,.135,0,bd,tag);
    const tm=new THREE.Mesh(new THREE.PlaneGeometry(.24,.25),new THREE.MeshStandardMaterial({roughness:.45,map:textCanvas(256,268,(c,w,h)=>{ c.fillStyle='#8f6d49'; c.fillRect(0,0,w,h); for(let r=0;r<4;r++) for(let k=0;k<4;k++){ if((r*4+k)%7===5) continue; const x=36+k*61, y=38+r*64; c.fillStyle='rgba(40,25,15,.35)'; c.beginPath(); c.arc(x+3,y+4,24,0,7); c.fill(); c.fillStyle='#d2ab5a'; c.beginPath(); c.arc(x,y,24,0,7); c.fill(); c.strokeStyle='#a17c34'; c.lineWidth=2; c.stroke(); c.fillStyle='#3a2a16'; c.beginPath(); c.arc(x,y-17,3,0,7); c.fill(); c.font=F('700',24); c.textAlign='center'; c.textBaseline='middle'; c.fillText(String(11+r*4+k),x,y+4); } })})); tm.rotation.y=-Math.PI/2; tm.position.set(-.0115,.135,0); tm.userData=tag; pickables.push(tm); bd.add(tm); }
  { const bk=new THREE.Group(), drop={...T('drop'),aim:()=>NT('laund.aim')}; bk.position.set(30.76,.97,16.25); scene.add(bk); const wick=M2(0xb9935e,.8,{side:THREE.DoubleSide}), b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,.24,14,1,true),wick); b.position.y=.12; b.userData=drop; pickables.push(b); bk.add(b);
    const fl=new THREE.Mesh(new THREE.CircleGeometry(.16,14),wick); fl.rotation.x=-Math.PI/2; fl.position.y=.004; fl.userData=drop; pickables.push(fl); bk.add(fl); const rm=new THREE.Mesh(new THREE.TorusGeometry(.2,.012,6,24),wick); rm.rotation.x=Math.PI/2; rm.position.y=.24; bk.add(rm);
    const w=new THREE.Group(); bk.add(w); for(let i=0;i<4;i++){ const c=new THREE.Mesh(crumple(.085,i),L.mine); c.position.set([-.05,.05,.02,-.02][i],.12+(i>2?.05:0),[-.04,.02,-.06,.05][i]); c.userData=drop; pickables.push(c); w.add(c); } w.visible=false; L.basket=w; NPC_DYN.push(w); }   // the guests' basket
  // the pick-up shelf: nine cubbies; a guest's bundle appears in one with its number and their name
  { const g=new THREE.Group(); g.position.set(31.18,0,15.8); scene.add(g); { box(.02,1.8,.9,wood,.21,.9,0,g,T('shelf')); for(const s of [-1,1]) box(.42,1.8,.02,wood,-.01,.9,s*.44,g,T('shelf')); box(.42,.02,.86,wood,-.01,1.79,0,g,T('shelf')); box(.42,.28,.86,wood,-.01,.15,0,g,T('shelf')); }   // open at the front, so what waits on it can be seen
    for(let r=0;r<4;r++) box(.42,.02,.86,M2(0xb08a62,.6),-.01,.3+r*.48,0,g);
    for(let c=1;c<3;c++) box(.42,1.48,.02,M2(0xb08a62,.6),-.01,1.04,-.45+c*.3,g);
    for(let r=0;r<3;r++) for(let c=0;c<3;c++) if((r+c)%2&&!(r===2&&c===1)) box(.3,.14,.22,clothC[(r*3+c)%clothC.length],-.04,.4+r*.48,-.3+c*.3,g);
    const bd=new THREE.Group(), take={...T('bundle'),aim:()=>NT('laund.aim2')}; bd.position.set(-.04,1.36,0); g.add(bd); for(let i=0;i<3;i++) box(.32,.048,.24,L.mine,0,-.05+i*.052,0,bd,take);
    const card=new THREE.Mesh(new THREE.PlaneGeometry(.22,.077),new THREE.MeshBasicMaterial({map:textCanvas(160,56,(gg,w,h)=>{ gg.fillStyle='#f6f2e8'; gg.fillRect(0,0,w,h); })})); card.rotation.y=-Math.PI/2; card.position.set(-.17,0,0); card.userData=take; pickables.push(card); bd.add(card); bd.visible=false; NPC_DYN.push(bd); L.bundle={g:bd,card}; }
  OB(30.55,31.41,15.33,16.5);
  // the west wall: two washer-extractors, the deep sink with the dosing pumps, two stacked dryers
  const doorGlass=M2(0xa9bcc4,.08,{metalness:.1,transparent:true,opacity:.2,depthWrite:false}), drumM=M2(0xb4b9bc,.45,{side:THREE.DoubleSide,emissive:0x2c3032}), ribM=M2(0xd4d8da,.4), washC=[0xe8e2d6,0x6b7f95,0x8a5a4a,0x5f7a62,0xd9c48a,0xf4f1ea,0x9aa7b4].map(c=>M2(c,.95,{emissive:c,emissiveIntensity:.12}));
  const machine=(z,w,h,y0,kind)=>{ const g=new THREE.Group(); g.position.set(27.39+.44,y0,z); scene.add(g); const tag={...T(kind),i:kind==='dry'?L.dry.length:L.wash.length}, skin=kind==='dry'?white:steel;
    // the body is solid at the back only; the front is a panel with a round hole, so the drum can be seen
    const r=Math.min(w,h)*.33, DP=.34; box(.86-DP,h,w,skin,-DP/2,h/2,0,g,tag); for(const s of [-1,1]) box(DP,h,.02,skin,.43-DP/2,h/2,s*(w/2-.01),g,tag); for(const y of [.01,h-.01]) box(DP,.02,w-.04,skin,.43-DP/2,y,0,g,tag);
    { const fs=new THREE.Shape(); fs.moveTo(-w/2,0); fs.lineTo(w/2,0); fs.lineTo(w/2,h); fs.lineTo(-w/2,h); fs.closePath(); const hole=new THREE.Path(); hole.absarc(0,h*.46,r,0,Math.PI*2,true); fs.holes.push(hole);
      const f=new THREE.Mesh(new THREE.ExtrudeGeometry(fs,{depth:.02,bevelEnabled:false,curveSegments:28}),skin); f.rotation.y=Math.PI/2; f.position.x=.41; f.userData=tag; pickables.push(f); g.add(f); }
    box(.02,h*.16,w*.9,blackM,.43,h*.9,0,g);
    // its display: minutes left while it runs, one dim dot while it stands idle
    const cv=document.createElement('canvas'); cv.width=128; cv.height=56; const dt=new THREE.CanvasTexture(cv); dt.colorSpace=THREE.SRGBColorSpace;
    const disp=new THREE.Mesh(new THREE.PlaneGeometry(.16,.07),new THREE.MeshBasicMaterial({map:dt})); disp.rotation.y=Math.PI/2; disp.position.set(.4425,h*.9,-w*.25); g.add(disp);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.03,8,28),steelD); ring.rotation.y=Math.PI/2; ring.position.set(.45,h*.46,0); g.add(ring);
    const gl=new THREE.Mesh(new THREE.CircleGeometry(r,28),doorGlass); gl.rotation.y=Math.PI/2; gl.position.set(.452,h*.46,0); gl.userData=tag; pickables.push(gl); g.add(gl);
    const drum=new THREE.Group(); drum.position.set(.41,h*.46,0); drum.rotation.y=Math.PI/2; g.add(drum);   // its own z points out of the door
    const back=new THREE.Mesh(new THREE.CircleGeometry(r*1.02,28),drumM); back.position.z=-.31; drum.add(back); const tube=new THREE.Mesh(new THREE.CylinderGeometry(r*1.02,r*1.02,.31,28,1,true),drumM); tube.rotation.x=Math.PI/2; tube.position.z=-.155; drum.add(tube);
    const ribs=new THREE.Group(); drum.add(ribs); for(let i=0;i<3;i++){ const a=i/3*Math.PI*2, rb=box(.05,.03,.28,ribM,Math.cos(a)*r*.96,Math.sin(a)*r*.96,-.16,ribs); rb.rotation.z=a+Math.PI/2; }
    const load=new THREE.Group(); drum.add(load); for(let i=0;i<9;i++){ const c=new THREE.Mesh(crumple(r*.4,i),washC[i%washC.length]); load.add(c); } load.visible=false;
    NPC_DYN.push(ribs,load,disp);
    for(const k of [-1,0,1]) box(.02,.035,.035,blackM,.445,h*.9,w*.18+k*.05,g);
    return {g,r,ribs,load,cv,dt,said:null,on:false,t:0}; };
  L.wash.push(machine(17.95,.92,1.18,0,'wash')); L.wash.push(machine(18.95,.78,1.02,0,'wash'));
  box(.86,.12,.92,steelD,27.83,.06,17.95); box(.86,.12,.78,steelD,27.83,.06,18.95);   // plinths
  { const g=new THREE.Group(); g.position.set(27.72,0,19.75); scene.add(g); const tag=T('sink'); box(.62,.86,.66,steel,0,.43,0,g,tag); box(.5,.04,.54,M2(0x4a4e52,.3,{metalness:.7}),0,.86,0,g);
    const fa=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.5,8),steel); fa.position.set(-.26,1.12,0); g.add(fa); const sp=new THREE.Mesh(new THREE.TorusGeometry(.12,.015,6,12,Math.PI),steel); sp.position.set(-.16,1.37,0); sp.rotation.y=Math.PI/2; g.add(sp);
    for(let i=0;i<3;i++){ box(.1,.16,.1,[M2(0x3a6ad0,.4),M2(0x2ea86a,.4),M2(0xe0e0e0,.4)][i],-.25,1.6,-.2+i*.2,g,T('pump')); const tb=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,1.5,5),M2(0xe8e8e0,.6)); tb.position.set(-.27,.9,-.2+i*.2); g.add(tb); } }
  OB(27.4,28.27,17.45,20.1);
  L.dry.push(machine(20.7,.8,.92,.1,'dry')); L.dry.push(machine(20.7,.8,.92,1.04,'dry')); L.dry.push(machine(21.55,.8,.92,.1,'dry')); L.dry.push(machine(21.55,.8,.92,1.04,'dry'));
  { const duct=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,1.2,10),steelD); duct.position.set(27.55,2.3,21.1); duct.rotation.x=Math.PI/2; scene.add(duct); box(.1,.36,.1,steelD,27.55,2.1,20.7); box(.1,.36,.1,steelD,27.55,2.1,21.55); }
  OB(27.4,28.27,20.28,21.97);
  // over the machines, like a dry cleaner's: two steel rails hung from the ceiling on drop rods, packed with finished
  // garments in clear plastic bags on coloured wire hangers, plus a bunch of empty hangers; hems clear the dryers
  { const g=new THREE.Group(); scene.add(g); const Z0=17.35, Z1=22.05, RAILS=[{x:28.12,y:3.18},{x:28.78,y:3.02}];
    for(const R of RAILS){ const rail=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,Z1-Z0+.2,10),steel); rail.rotation.x=Math.PI/2; rail.position.set(R.x,R.y,(Z0+Z1)/2); g.add(rail);
      for(const z of [Z0-.05,(Z0+Z1)/2,Z1+.05]){ const rod=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,3.4-R.y,8),steel); rod.position.set(R.x,(3.4+R.y)/2,z); g.add(rod); } }
    box(.7,.025,.025,steelD,28.45,3.36,Z0-.05,g); box(.7,.025,.025,steelD,28.45,3.36,Z1+.05,g);
    // garments are drawn side-on to the rail (in the x–y plane), packed along it
    const coat=new THREE.Shape(); coat.moveTo(-.04,0); coat.lineTo(-.2,-.06); coat.lineTo(-.24,-.98); coat.lineTo(.24,-.98); coat.lineTo(.2,-.06); coat.lineTo(.04,0); coat.closePath();
    const shirt=new THREE.Shape(); shirt.moveTo(-.04,0); shirt.lineTo(-.2,-.06); shirt.lineTo(-.21,-.7); shirt.lineTo(.21,-.7); shirt.lineTo(.2,-.06); shirt.lineTo(.04,0); shirt.closePath();
    const bagS=(L)=>{ const b=new THREE.Shape(); b.moveTo(-.03,.02); b.lineTo(-.25,-.07); b.lineTo(-.27,-L); b.lineTo(.27,-L); b.lineTo(.25,-.07); b.lineTo(.03,.02); b.closePath(); return b; };
    const GEO={coat:new THREE.ShapeGeometry(coat),shirt:new THREE.ShapeGeometry(shirt),bagC:new THREE.ShapeGeometry(bagS(1.05)),bagS:new THREE.ShapeGeometry(bagS(.8)),
      hanger:new THREE.TorusGeometry(.2,.004,3,3), hook:new THREE.TorusGeometry(.022,.003,4,8,Math.PI*1.5), tag:new THREE.PlaneGeometry(.05,.03)};
    GEO.hanger.rotateZ(Math.PI/2); GEO.hanger.scale(1,.32,1); GEO.hanger.translate(0,-.04,0);
    const cloth=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide}), wire=new THREE.MeshStandardMaterial({roughness:.4,metalness:.3}),
      plastic=new THREE.MeshStandardMaterial({color:0xeef3f6,roughness:.12,metalness:.05,transparent:true,opacity:.3,side:THREE.DoubleSide,depthWrite:false}),
      tagM=new THREE.MeshBasicMaterial({color:0xfafaf6,side:THREE.DoubleSide});
    const COLS=[0x1f2226,0x26292e,0x2c3440,0xf1ece2,0xe9e4d8,0x8c2a2e,0xc9485a,0xd88a96,0x3a5a8c,0x5f6b4e,0x7a5a7e,0x6e6058,0xb8b2a6,0x2f2f33,0xd8d2c4,0x55606e];
    const HCOL=[0xd9a441,0x7fa7d9,0xe8e8ee,0xd98fb7,0x9ad0e0,0xe0c46a];
    const items=[]; let seed=7; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
    for(const R of RAILS) for(let z=Z0+.04;z<Z1;z+=.055+rnd()*.03){ if(rnd()<.08){ z+=.12; continue; } items.push({x:R.x+(rnd()-.5)*.03,y:R.y,z,long:rnd()<.45,c:COLS[Math.floor(rnd()*COLS.length)],h:HCOL[Math.floor(rnd()*HCOL.length)],tilt:(rnd()-.5)*.12}); }
    const cnt=k=>items.filter(it=>k==='coat'?it.long:!it.long).length;
    const IM={coat:new THREE.InstancedMesh(GEO.coat,cloth,cnt('coat')),shirt:new THREE.InstancedMesh(GEO.shirt,cloth,cnt('shirt')),bagC:new THREE.InstancedMesh(GEO.bagC,plastic,cnt('coat')),bagS:new THREE.InstancedMesh(GEO.bagS,plastic,cnt('shirt')),
      hanger:new THREE.InstancedMesh(GEO.hanger,wire,items.length+18),hook:new THREE.InstancedMesh(GEO.hook,wire,items.length+18),tag:new THREE.InstancedMesh(GEO.tag,tagM,items.length)};
    const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), v=new THREE.Vector3(), one=new THREE.Vector3(1,1,1), col=new THREE.Color(), n={coat:0,shirt:0,bagC:0,bagS:0,hanger:0,hook:0,tag:0};
    const put=(k,x,y,z,ry,rz,c,sc)=>{ e.set(0,ry||0,rz||0); q.setFromEuler(e); m4.compose(v.set(x,y,z),q,sc||one); IM[k].setMatrixAt(n[k],m4); if(c!=null) IM[k].setColorAt(n[k],col.setHex(c)); n[k]++; };
    for(const it of items){ const y=it.y-.06, k=it.long?'coat':'shirt';
      put('hook',it.x,it.y-.005,it.z,0,0,it.h); put('hanger',it.x,y,it.z,0,it.tilt,it.h);
      put(k,it.x,y-.05,it.z+.004,0,it.tilt*.5,it.c); put(it.long?'bagC':'bagS',it.x,y-.03,it.z+.012,0,it.tilt*.5);
      put('tag',it.x+.12,y-.12,it.z+.016,0,0); }
    // a bunch of empty wire hangers bunched at the inner rail's end
    for(let i=0;i<18;i++){ const z=Z1-.02-i*.012, h=HCOL[i%HCOL.length]; put('hook',RAILS[1].x,RAILS[1].y-.005,z,0,0,h); put('hanger',RAILS[1].x,RAILS[1].y-.06,z,0,(i%3-1)*.15,h); }
    for(const k in IM){ IM[k].count=n[k]; IM[k].instanceMatrix.needsUpdate=true; if(IM[k].instanceColor) IM[k].instanceColor.needsUpdate=true; IM[k].userData=T('rail'); pickables.push(IM[k]); g.add(IM[k]); }
    g.children.forEach(o=>{ if(o.isMesh&&!o.isInstancedMesh){ o.userData=T('rail'); } }); }
  // garments on hangers, drawn face-on (z out of the chest) and hung from the hook at the origin: a shirt, a suit jacket with
  // the shirt-front in its V, and the clear bag; folds, seams, buttons are painted once in grey and tinted by the colour
  const WEAR=(()=>{ const W=.54, X=(x,w)=>(x+.27)/W*w, Y=(y,h)=>(.02-y)/.82*h;
    const paint=draw=>textCanvas(256,388,(c,w,h)=>{ c.fillStyle='#fff'; c.fillRect(0,0,w,h); for(let i=0;i<11;i++){ const x=(i*47+13)%w, d=9+(i*5)%13, g=c.createLinearGradient(x-d,0,x+d,0); g.addColorStop(0,'rgba(60,62,70,0)'); g.addColorStop(.5,`rgba(60,62,70,${.07+(i%3)*.05})`); g.addColorStop(1,'rgba(60,62,70,0)'); c.fillStyle=g; c.fillRect(x-d,h*(.12+(i%4)*.1),d*2,h); }
      const line=(p,a=.4,l=2)=>{ c.strokeStyle=`rgba(40,42,50,${a})`; c.lineWidth=l; c.beginPath(); p.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](X(x,w),Y(y,h))); c.stroke(); }, dot=(x,y,r,k)=>{ c.fillStyle=k; c.beginPath(); c.arc(X(x,w),Y(y,h),r,0,7); c.fill(); };
      for(const s of [-1,1]){ line([[s*.165,-.06],[s*.172,-.2],[s*.19,-.5]],.45,3); line([[s*.17,-.47],[s*.27,-.455]],.35); } draw(line,dot); });
    const shape=(P,m)=>{ const sh=new THREE.Shape(); P.forEach(([x,y],i)=>sh[i?'lineTo':'moveTo'](x,y)); sh.closePath(); const g=new THREE.ShapeGeometry(sh), p=g.attributes.position, uv=g.attributes.uv; for(let i=0;i<p.count;i++) uv.setXY(i,(p.getX(i)+.27)/W,(p.getY(i)+.8)/.82); g.translate(0,-.11,m||0); return g; };
    const half=(L,mid)=>[...L.map(([x,y])=>[-x,y]),...mid,...L.slice().reverse()];
    const G={ shirt:shape(half([[.05,0],[.2,-.05],[.262,-.5],[.2,-.515],[.198,-.72]],[]).concat([[.03,-.055],[0,-.03],[-.03,-.055]])),
      jacket:shape(half([[.05,0],[.22,-.045],[.266,-.55],[.215,-.56],[.225,-.75],[.05,-.77]],[[0,-.72]]).concat([[0,-.36]])),
      front:shape([[-.052,0],[0,-.37],[.052,0],[.02,0],[0,-.05],[-.02,0]],-.002), hook:new THREE.TorusGeometry(.022,.003,4,8,Math.PI*1.5), hanger:new THREE.TorusGeometry(.2,.004,3,3), tag:new THREE.PlaneGeometry(.06,.04) };
    { const b=new THREE.Shape(); b.moveTo(-.03,.02); b.lineTo(-.27,-.06); b.lineTo(-.285,-.84); b.lineTo(.285,-.84); b.lineTo(.27,-.06); b.lineTo(.03,.02); b.closePath(); G.bag=new THREE.ShapeGeometry(b); G.bag.translate(0,-.09,.014); }
    G.hook.translate(0,-.005,0); G.hanger.rotateZ(Math.PI/2); G.hanger.scale(1,.32,1); G.hanger.translate(0,-.1,0); G.tag.translate(.1,-.2,.018);
    const shirtT=paint((line,dot)=>{ line([[-.012,-.04],[-.012,-.72]],.35); line([[.014,-.04],[.014,-.72]],.25); for(let i=0;i<7;i++) dot(.001,-.09-i*.09,2.6,'rgba(60,62,70,.6)'); for(const s of [-1,1]){ line([[s*.05,0],[s*.055,-.075],[s*.004,-.05]],.6,3); } line([[.06,-.19],[.13,-.19],[.13,-.27],[.095,-.285],[.06,-.27],[.06,-.19]],.3); });
    const jackT=paint((line,dot)=>{ for(const s of [-1,1]){ line([[s*.05,0],[s*.1,-.13],[s*.075,-.15],[s*.1,-.17],[s*.004,-.38]],.75,4); line([[s*.09,-.5],[s*.18,-.49],[s*.18,-.52],[s*.09,-.53],[s*.09,-.5]],.6,3); } line([[0,-.37],[.003,-.72]],.7,3); dot(.012,-.42,4,'rgba(20,20,24,.8)'); dot(.012,-.5,4,'rgba(20,20,24,.8)'); });
    return {G,wire:new THREE.MeshStandardMaterial({color:0xe8e8ee,roughness:.4,metalness:.4}),plastic:new THREE.MeshStandardMaterial({color:0xeef3f6,roughness:.12,metalness:.05,transparent:true,opacity:.24,side:THREE.DoubleSide,depthWrite:false}),
      shirtM:new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide,map:shirtT}),jackM:new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide,map:jackT}),frontM:M2(0xf4f3ee,.9,{side:THREE.DoubleSide}),shirtT}; })();
  L.mineShirt=new THREE.MeshStandardMaterial({color:0x6b7f95,roughness:.9,side:THREE.DoubleSide,map:WEAR.shirtT});   // the guest's shirt, in their colour
  const hung=(parent,type)=>{ const g=new THREE.Group(); parent.add(g); for(const [k,m] of [['hook',WEAR.wire],['hanger',WEAR.wire],['shirt',L.mineShirt]]){ const o=new THREE.Mesh(WEAR.G[k],m); o.userData=type; pickables.push(o); g.add(o); } return g; };
  // over the east wall the motor conveyor: a loop of rail on ceiling rods, dipping where it comes round over the counter,
  // with the finished shirts and jackets in their bags. It creeps round by day; a called number runs it till that shirt is
  // over the counter (s=0). The gap before it keeps the next garments from hanging in front of the called one.
  { const g=new THREE.Group(); scene.add(g); const xo=30.3, xi=31.1, xc=30.7, R=.4, zA=16.0, zB=21.6, A=zB-zA, Q=Math.PI*R/2, P=2*A+4*Q, tag={...T('conv')};
    const at=(s,o)=>{ s=((s%P)+P)%P; let a; if(s<Q){ a=s/R; o.x=xc-Math.sin(a)*R; o.z=zA-Math.cos(a)*R; o.r=Math.atan2(-Math.cos(a),Math.sin(a)); } else if(s<Q+A){ o.x=xo; o.z=zA+s-Q; o.r=0; }
      else if(s<3*Q+A){ a=(s-Q-A)/R; o.x=xc-Math.cos(a)*R; o.z=zB+Math.sin(a)*R; o.r=Math.atan2(Math.sin(a),Math.cos(a)); } else if(s<3*Q+2*A){ o.x=xi; o.z=zB-(s-3*Q-A); o.r=Math.PI; }
      else { a=(s-3*Q-2*A)/R; o.x=xc+Math.cos(a)*R; o.z=zA-Math.sin(a)*R; o.r=Math.atan2(-Math.sin(a),-Math.cos(a)); }
      const d=Math.max(0,Math.min(1,(17.6-o.z)/1.8)); o.y=3.16-.42*d*d*(3-2*d); return o; };
    class Loop extends THREE.Curve{ constructor(dy){ super(); this.dy=dy; } getPoint(t,v=new THREE.Vector3()){ const o=at(t*P,{}); return v.set(o.x,o.y+this.dy,o.z); } }
    const o1={}; for(const [dy,r,m] of [[0,.014,steel],[.06,.02,steelD]]){ const t=new THREE.Mesh(new THREE.TubeGeometry(new Loop(dy),200,r,8,true),m); t.userData=tag; pickables.push(t); g.add(t); }
    for(let i=0;i<34;i++){ at(i/34*P,o1); box(.012,.06,.02,steelD,o1.x,o1.y+.03,o1.z,g).rotation.y=o1.r; }
    for(const s of [Q+.5,Q+A/2,Q+A-.2,3*Q+A+.2,3*Q+A*1.5,3*Q+2*A-.5]){ at(s,o1); const h=3.4-o1.y-.06, rod=new THREE.Mesh(new THREE.CylinderGeometry(.01,.01,h,8),steel); rod.position.set(o1.x,3.4-h/2,o1.z); g.add(rod); }
    box(.3,.18,.24,M2(0x4d6a5c,.5),xc,3.29,zB+R-.02,g,tag); box(.1,.1,.03,blackM,xc,3.29,zB+R+.11,g);   // the motor
    const SUIT=[0x2a3346,0x34383f,0x3c465a,0x4a4e54,0x2c2d31,0x5b616c,0x5a4636], SHIRT=[0xf7f6f1,0xf2f1ea,0xf9f9f6,0xeef0f2,0xf7f6f1,0xb9cbe0,0xe6d3d6,0xd8dfc9], items=[]; let seed=29; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
    for(let s=.86;s<P-.2;s+=.085+rnd()*.035){ const j=rnd()<.4, L2=j?SUIT:SHIRT; items.push({s,j,c:L2[Math.floor(rnd()*L2.length)],tilt:(rnd()-.5)*.08,yaw:(rnd()-.5)*.14}); }
    const nJ=items.filter(i=>i.j).length, n=items.length, IM={shirt:[WEAR.shirtM,n-nJ],jacket:[WEAR.jackM,nJ],front:[WEAR.frontM,nJ],bag:[WEAR.plastic,n],hook:[WEAR.wire,n],hanger:[WEAR.wire,n],tag:[M2(0xfafaf6,.8,{side:THREE.DoubleSide}),n]};
    for(const k in IM){ const [m,c]=IM[k], im=IM[k]=new THREE.InstancedMesh(WEAR.G[k],m,c); im.userData=tag; pickables.push(im); g.add(im); }
    { const col=new THREE.Color(), c={shirt:0,jacket:0}; for(const it of items){ const k=it.j?'jacket':'shirt'; it.i=c[k]++; IM[k].setColorAt(it.i,col.setHex(it.c)); } }
    const mine=hung(g,{...T('bundle'),aim:()=>NT('laund.aim2')}), bag=new THREE.Mesh(WEAR.G.bag,WEAR.plastic); mine.add(bag); const no=new THREE.Mesh(new THREE.PlaneGeometry(.13,.08),new THREE.MeshBasicMaterial({map:textCanvas(104,64,()=>{})})); no.position.set(.1,-.23,.022); mine.add(no); mine.visible=false; NPC_DYN.push(mine);
    const e=new THREE.Euler(0,0,0,'YXZ'), q=new THREE.Quaternion(), m4=new THREE.Matrix4(), v=new THREE.Vector3(), one=new THREE.Vector3(1,1,1), o={};
    const C=L.conv={P,p:(Date.now()/1000*.03)%P,v:0,call:false,hold:0,sway:0,mine,no,no0:null,
      lay(){ const sw=C.sway; items.forEach((it,i)=>{ at(it.s+C.p,o); m4.compose(v.set(o.x,o.y-.014,o.z),q.setFromEuler(e.set(sw,o.r+it.yaw,it.tilt)),one); if(it.j){ IM.jacket.setMatrixAt(it.i,m4); IM.front.setMatrixAt(it.i,m4); } else IM.shirt.setMatrixAt(it.i,m4); IM.bag.setMatrixAt(i,m4); IM.hook.setMatrixAt(i,m4); IM.hanger.setMatrixAt(i,m4); IM.tag.setMatrixAt(i,m4); });
        for(const k in IM) IM[k].instanceMatrix.needsUpdate=true; at(C.p,o); mine.position.set(o.x,o.y-.014,o.z); mine.rotation.set(sw,o.r,0,'YXZ'); },
      tick(dt,now,day){ const left=(P-C.p%P)%P; let want=now<C.hold?0:day?.03:0;
        if(C.call){ if(left<.012||left>P-.012){ C.p=0; C.v=0; C.call=false; C.hold=now+60000; toast(laundNo('here')); } else want=Math.min(1.1,Math.sqrt(1.1*left)+.03); }
        const v0=C.v; C.v+=Math.max(-dt*2,Math.min(dt*.9,want-C.v)); if(C.call) C.v=Math.min(C.v,want); C.sway+=((-C.v*.12-(C.v-v0)/Math.max(dt,.001)*.05)-C.sway)*Math.min(1,dt*4);
        if(C.v||Math.abs(C.sway)>.0005){ C.p=(C.p+Math.min(C.v*dt,C.call?left:9))%P; C.lay(); } } };
    C.lay(); for(const k in IM){ IM[k].computeBoundingSphere(); IM[k].boundingSphere.radius+=.6; } }
  // the steam ironing table; the iron's hose hangs from a bar and slides along it with the iron
  { const g=new THREE.Group(); g.position.set(30.98,0,18.35); scene.add(g); const tag=T('iron'); box(.42,.05,1.26,M2(0x9aa3aa,.85),0,.9,0,g,tag); box(.36,.85,.3,steelD,0,.43,.35,g,tag); box(.36,.4,.3,white,0,.25,-.35,g,tag);
    for(const s of [-1,1]){ box(.025,1.96,.025,steelD,.38,.98,s*.6,g); box(.44,.02,.02,steelD,.17,1.95,s*.6,g); } const bar=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,1.22,8),steel); bar.rotation.x=Math.PI/2; bar.position.set(-.05,1.95,0); g.add(bar);
    const ir=new THREE.Group(); ir.position.set(-.05,.97,-.25); g.add(ir); box(.12,.06,.22,M2(0x2c2c2c,.4),0,0,0,ir,tag); box(.04,.06,.14,M2(0x2c2c2c,.4),0,.06,0,ir);
    const hose=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,.08,.07],[0,.2,.12],[.05,.5,.08],[.02,.8,.02],[0,.975,0]].map(p=>new THREE.Vector3(...p))),20,.007,6),blackM); ir.add(hose); L.iron=ir; NPC_DYN.push(ir);
    L.steam=[]; for(let i=0;i<5;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT_TEX0(),transparent:true,opacity:0,depthWrite:false})); sp.scale.setScalar(.15); g.add(sp); L.steam.push(sp); } }
  OB(30.7,31.41,17.7,19.0);
  // the shirt finisher: a bust that the shirt is pulled over; air fills it, steam comes through, then hot air dries it
  { const g=new THREE.Group(), tag={...T('form'),aim:()=>NT('laund.aim2',1)}; g.position.set(30.98,0,19.475); scene.add(g);
    box(.6,.34,.62,white,.02,.19,0,g,tag); box(.62,.03,.64,steelD,.02,.02,0,g); box(.14,1.75,.3,white,.34,.9,0,g,tag); box(.01,.16,.2,blackM,.265,1.62,0,g); for(let i=0;i<3;i++) box(.012,.026,.026,M2([0x3aa060,0xc89a30,0xb8342a][i],.4),.26,1.6,-.06+i*.06,g);
    box(.2,.05,.12,steelD,-.36,.03,.14,g); const col=new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,.6,14),steel); col.position.set(-.04,.65,0); g.add(col); const pl=new THREE.Mesh(new THREE.CylinderGeometry(.17,.15,.05,24),steelD); pl.position.set(-.04,.94,0); g.add(pl);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.05,.055,.12,16),M2(0xd9d4c8,.8)); neck.position.set(-.04,1.73,0); g.add(neck); const cap=new THREE.Mesh(new THREE.SphereGeometry(.05,16,8,0,7,0,Math.PI/2),steelD); cap.position.set(-.04,1.79,0); g.add(cap);
    const b=new THREE.Group(); b.position.set(-.04,.98,0); g.add(b); const Y=[0,.12,.28,.44,.56,.63,.675,.70,.735], rx=[.15,.148,.15,.155,.145,.12,.092,.07,.06], rz=[.225,.215,.212,.222,.225,.208,.165,.1,.066], N=40, pos=[], uv=[], idx=[];
    Y.forEach((y,j)=>{ for(let i=0;i<=N;i++){ const a=i/N*Math.PI*2, k=1+.022*Math.sin(a*7+j*1.3)*(j<5?1:0), c=Math.cos(a), s=Math.sin(a), f=1/Math.pow(Math.pow(Math.abs(c),2.5)+Math.pow(Math.abs(s),2.5),1/2.5); pos.push(c*f*rx[j]*k,y,s*f*rz[j]*k); uv.push(i/N,y/.735); } }); for(let j=0;j<Y.length-1;j++) for(let i=0;i<N;i++){ const p=j*(N+1)+i; idx.push(p,p+N+1,p+1,p+1,p+N+1,p+N+2); }
    const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); bg.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); bg.setIndex(idx); bg.computeVertexNormals();
    const cloth=new THREE.MeshStandardMaterial({color:0xf1f2f0,roughness:.9,side:THREE.DoubleSide,map:textCanvas(512,256,(c,w,h)=>{ c.fillStyle='#fff'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(60,64,74,.45)'; c.lineWidth=2; for(const x of [w/2-7,w/2+7]){ c.beginPath(); c.moveTo(x,0); c.lineTo(x,h); c.stroke(); } c.fillStyle='rgba(60,64,74,.7)'; for(let i=0;i<7;i++){ c.beginPath(); c.arc(w/2,22+i*35,3,0,7); c.fill(); } c.strokeRect(w/2+34,82,34,40); })}), plain=M2(0xf1f2f0,.9,{side:THREE.DoubleSide});
    const put=(geo,m,par,x,y,z)=>{ const o=new THREE.Mesh(geo,m); o.position.set(x,y,z); o.userData=tag; pickables.push(o); par.add(o); return o; }; put(bg,cloth,b,0,0,0);
    put(new THREE.CylinderGeometry(.06,.072,.05,24,1,true),plain,b,0,.74,0); for(const s of [-1,1]){ const f=new THREE.Shape(); f.moveTo(0,0); f.lineTo(.062,.012); f.lineTo(.05,-.052); f.closePath(); const o=put(new THREE.ShapeGeometry(f),plain,b,-.078,.745,0); o.rotation.y=-Math.PI/2+s*.35; o.scale.x=s; }
    const arms=[-1,1].map(s=>{ const a=new THREE.Group(); a.position.set(0,.6,s*.195); b.add(a); const t=put(new THREE.CylinderGeometry(.075,.05,.46,18,4,true),plain,a,0,-.21,0); put(new THREE.SphereGeometry(.076,18,8,0,7,0,Math.PI/2),plain,a,0,.02,0); put(new THREE.CylinderGeometry(.052,.05,.06,18,1,true),plain,a,0,-.46,0); return a; });
    const st=[]; for(let i=0;i<9;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT_TEX0(),transparent:true,opacity:0,depthWrite:false})); g.add(sp); st.push(sp); } NPC_DYN.push(b);
    const ease=x=>{ x=Math.max(0,Math.min(1,x)); return x*x*(3-2*x); };
    const M=L.form={t:-1,k:-1,run(){ if(M.t>=0) return false; M.t=0; return true; }, tick(dt,t){ if(M.t<0&&M.k===0) return; if(M.t>=0){ M.t+=dt; if(M.t>16) M.t=-1; }
      const f=M.t<0?0:ease(M.t/1.8)*(1-ease((M.t-14)/1.6)), dry=M.t>8&&M.t<14?1:0; M.k=f; const w=f*(1+dry*.02*Math.sin(t*23)); b.scale.set(.55+.45*w,1-.012*(1-f),.88+.12*w); arms.forEach((a,i)=>{ const s=i?1:-1; a.rotation.x=-s*(.05+.3*f+dry*.03*Math.sin(t*19+i*2)); a.scale.set(1.25-.25*f,1,1); });
      const on=M.t>1.8&&M.t<8.6?ease((M.t-1.8)/.8)*(1-ease((M.t-7.6)/1)):0; st.forEach((sp,i)=>{ const ph=(t*.55+i/9)%1, an=i*2.4; sp.position.set(-.04+Math.cos(an)*(.24+ph*.14),1.05+(i%4)*.17+ph*.4,Math.sin(an)*(.3+ph*.12)); sp.scale.setScalar(.2+ph*.36); sp.material.opacity=on*Math.sin(ph*Math.PI)*.95; }); }}; }
  OB(30.6,31.41,19.1,19.85);
  { const g=new THREE.Group(); g.position.set(31.0,0,20.575); scene.add(g); const tag=T('fold'); box(.8,.05,1.25,steel,0,.88,0,g,tag); for(const x of [-.36,.36]) for(const z of [-.58,.58]) box(.04,.86,.04,steelD,x,.43,z,g); box(.76,.03,1.2,steelD,0,.3,0,g);
    for(let i=0;i<3;i++) for(let k=0;k<3+i%2;k++) box(.3,.05,.26,clothC[(i+k)%clothC.length],-.1+(i%2)*.16,.93+k*.05,-.1+i*.3,g);
    for(const y of [1.45,1.85]){ box(.32,.03,1.25,wood,.24,y,0,g); for(const z of [-.5,.5]) box(.3,.12,.02,steelD,.25,y-.07,z,g); for(let i=0;i<4;i++) box(.28,.12,.24,clothC[(i*2+(y>1.6?1:0))%clothC.length],.24,y+.075,-.45+i*.3,g); } }
  { const f=new THREE.Group(); f.position.set(30.78,.985,20.12); scene.add(f); for(let k=0;k<3;k++) box(.26,.05,.22,L.mine,0,k*.052-.05,0,f,T('fold')); f.visible=false; L.folding=f; NPC_DYN.push(f); }   // the guest's things while they are being folded
  OB(30.6,31.41,19.95,21.2);
  // inspection and bagging: a lit magnifier on an arm over the table; a stand with the roll of bag film over the garment
  { const g=new THREE.Group(); g.position.set(31.0,0,21.775); scene.add(g); const tag=T('pack'); box(.8,.05,.95,steel,0,.88,0,g,tag); for(const x of [-.36,.36]) for(const z of [-.43,.43]) box(.04,.86,.04,steelD,x,.43,z,g); box(.76,.03,.9,steelD,0,.3,0,g);
    for(let i=0;i<4;i++) box(.3,.05,.4,M2([0xe9e2d0,0xd9d2c0][i%2],.9),.12,.345+i*.055,-.15,g);   // card and tissue for packing, on the shelf below
    box(.03,1.3,.03,steelD,.34,1.55,.42,g); box(.03,1.3,.03,steelD,.34,1.55,-.2,g); for(const z of [.42,-.2]) box(.3,.02,.02,steelD,.2,2.19,z,g);
    const roll=new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.56,18),M2(0xe9f0f4,.25,{transparent:true,opacity:.75})); roll.rotation.x=Math.PI/2; roll.position.set(.08,2.17,.11); roll.userData=tag; pickables.push(roll); g.add(roll); const core=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.64,10),steelD); core.rotation.x=Math.PI/2; core.position.copy(roll.position); g.add(core);
    box(.02,.02,.62,steelD,.17,2.06,.11,g); const film=new THREE.Mesh(new THREE.PlaneGeometry(.55,.62),WEAR.plastic); film.rotation.y=-Math.PI/2; film.position.set(.1,1.83,.11); film.userData=tag; pickables.push(film); g.add(film);
    const own=new THREE.Group(); own.position.set(.17,2.045,.11); own.rotation.y=-Math.PI/2; g.add(own); for(const [k,m] of [['hook',WEAR.wire],['hanger',WEAR.wire],['jacket',WEAR.jackM.clone()],['front',WEAR.frontM]]){ const o=new THREE.Mesh(WEAR.G[k],m); if(k==='jacket') m.color.setHex(0x3c465a); o.userData=tag; pickables.push(o); own.add(o); }
    const mine=hung(g,tag); mine.position.copy(own.position); mine.rotation.y=-Math.PI/2; mine.visible=false; NPC_DYN.push(own,mine); L.packing={own,mine};
    const rod=(a,b)=>{ const A=new THREE.Vector3(...a), B=new THREE.Vector3(...b), d=B.clone().sub(A), c=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,d.length(),8),steelD); c.position.copy(A).addScaledVector(d,.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize()); g.add(c); };
    rod([.3,.9,-.38],[.22,1.42,-.4]); rod([.22,1.42,-.4],[-.1,1.36,-.32]); const lamp=new THREE.Group(); lamp.position.set(-.16,1.35,-.29); lamp.rotation.z=.35; g.add(lamp);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.085,.018,10,28),white); ring.rotation.x=Math.PI/2; ring.userData=tag; pickables.push(ring); lamp.add(ring); const lit=new THREE.Mesh(new THREE.TorusGeometry(.083,.011,8,28),new THREE.MeshBasicMaterial({color:0xfffcf2})); lit.rotation.x=Math.PI/2; lit.position.y=-.01; lamp.add(lit); const lens=new THREE.Mesh(new THREE.CircleGeometry(.075,24),doorGlass); lens.rotation.x=-Math.PI/2; lamp.add(lens); handLamp(0,lamp,{own:[.8,2]});
    box(.24,.012,.2,clothC[5],-.16,.912,-.28,g,tag); }
  OB(30.6,31.41,21.3,22.25);
  { const g=new THREE.Group(); g.position.set(30.98,0,22.975); scene.add(g); const tag=T('sew'); box(.6,.04,1.0,wood,0,.76,0,g,tag); for(const x of [-.25,.25]) for(const z of [-.45,.45]) box(.04,.74,.04,steelD,x,.37,z,g);
    box(.22,.24,.46,M2(0x6f9a8a,.4),.0,.92,0,g,tag); box(.22,.06,.12,M2(0x6f9a8a,.4),0,1.06,-.17,g); box(.12,.2,.08,M2(0x6f9a8a,.4),0,.94,.2,g); const wh=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.03,14),steelD); wh.rotation.z=Math.PI/2; wh.position.set(-.0,1.0,-.27); g.add(wh);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.17,.16,.04,20),wood); st.position.set(-.5,.45,.36); g.add(st); for(let i=0;i<4;i++){ const a=i*Math.PI/2+.78, l=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.44,8),steelD); l.position.set(-.5+Math.cos(a)*.13,.215,.36+Math.sin(a)*.13); l.rotation.set(-Math.sin(a)*.09,0,Math.cos(a)*.09); g.add(l); } }
  OB(30.62,31.41,22.45,23.5);
  // the plate by the door in the 過廳
  { const pl=new THREE.Mesh(new THREE.PlaneGeometry(.5,.16),new THREE.MeshStandardMaterial({map:textCanvas(320,100,(g,w,h)=>{ g.fillStyle='#e9dfc8'; g.fillRect(0,0,w,h); g.strokeStyle='#5a4030'; g.lineWidth=6; g.strokeRect(3,3,w-6,h-6); g.fillStyle='#2a1f18'; g.font=F('700',56); g.textAlign='center'; g.textBaseline='middle'; g.fillText(NT('laund.plate'),w/2,h/2+3); }),roughness:.7}));
    pl.position.set(30.5,2.05,2*courtAxis-4.584-.17); pl.rotation.y=Math.PI; scene.add(pl); pl.userData=T('plate'); pickables.push(pl); }
  // the drying yard: two lines of bamboo poles on crossed legs; the washing hangs there on fine days while 阿妮 has it out
  { const Y=LDRY.yard, g=new THREE.Group(); scene.add(g); const bam=M2(0xb59a5e,.7), clothes=new THREE.Group(); g.add(clothes);
    for(const z of [27.6,29.2]){ for(const x of [26.2,29.5,32.8]) for(const s2 of [-1,1]){ const l=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,2.2,6),bam); l.position.set(x,.95,z+s2*.25); l.rotation.x=-s2*.25; g.add(l); }
      const pole=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,7,8),bam); pole.rotation.z=Math.PI/2; pole.position.set(29.5,1.98,z); g.add(pole);
      for(let i=0;i<14;i++){ const c=new THREE.Mesh(new THREE.PlaneGeometry(.42,.62+(i%3)*.14),new THREE.MeshStandardMaterial({color:[0xf4f1ea,0xe8e2d6,0x6b7f95,0xd9c48a,0x9aa7b4,0x8a5a4a][i%6],side:THREE.DoubleSide,roughness:.9})); c.position.set(26.5+i*.46,1.6-(i%3)*.07,z); clothes.add(c); } }
    clothes.visible=false; L.yard={clothes}; g.traverse(o=>{ if(o.isMesh){ o.userData=T('yard'); pickables.push(o); } }); }
}
// the washing day: machines run while 阿妮 does that work; the washing hangs out on fine days; the steam at the iron
const laundOrder=()=>{ try{ return JSON.parse(localStorage.getItem('hkLaundry')||'null'); }catch{ return null; } };
function laundTick(dt){ const L=LAUND, li=NPC.li, t=performance.now()/1000, task=li&&li.task, at=(spot,r=1.4)=>li&&Math.hypot(li.x-spot.x,li.z-spot.z)<r;
  const ord=laundOrder(), now=Date.now(), st=laundStage(ord,now), cyc=(m,min)=>{ m.t+=dt; return Math.max(1,min-Math.floor(m.t/60)); };
  if(ord){ const c=ord.c||'#6b7f95'; if(L.mineC!==c){ L.mineC=c; try{ L.mine.color.set(c); L.mine.emissive.set(c); L.mineShirt.color.set(c); }catch{} } }
  L.basket.visible=st==='basket'; L.folding.visible=st==='fold'; L.packing.mine.visible=st==='pack'; L.packing.own.visible=st!=='pack';
  // the household's washing runs from the moment 阿妮 is at the machines until she goes on to something else
  const wet=task==='洗衣'||task==='洗貓墊', hot=task==='烘衣'||(task==='曬衣'&&raining());
  L.wet=wet&&(L.wet||at({x:28.7,z:18.5},3)); L.hot=hot&&(L.hot||at({x:28.7,z:21.1},3));
  const left=ord?Math.max(1,Math.ceil((ord.t0+LAUND_MIN*60000*(st==='wash'?.5:.85)-now)/60000)):0;
  const run=(m,on,mine,min)=>{ if(on!==m.on||mine!==m.mine){ m.on=on; m.mine=mine; m.t=0; m.load.visible=on; m.load.children.forEach((c,i)=>{ c.userData.m??=c.material; c.material=mine?L.mine:c.userData.m; }); }
    const say=on?(mine?left:cyc(m,min)):0; if(m.said!==say){ m.said=say; const g=m.cv.getContext('2d'); g.fillStyle=say?'#5fe08a':'#141a16'; g.fillRect(0,0,128,56); g.fillStyle=say?'#0f2a18':'#3a5a44'; if(say){ g.font='700 40px monospace'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(say),64,30); } else { g.beginPath(); g.arc(64,28,5,0,7); g.fill(); } m.dt.needsUpdate=true; }
    if(!on||Math.abs(ME.x-29.4)>14||Math.abs(ME.z-19.6)>14) return;
    // the drum carries each piece up its side; near the top it lets go and drops back
    m.ribs.rotation.z-=dt*3.6; const R=m.r*.62; m.load.children.forEach((c,i)=>{ const p=(t*.62+i/9)%1, w=1+(i%3)*.06, a0=-1.9, a1=1.0-(i%4)*.18; let x,y; if(p<.62){ const a=a0+(a1-a0)*(p/.62); x=-Math.cos(a)*R*w; y=Math.sin(a)*R*w; } else { const q=(p-.62)/.38, sx=-Math.cos(a1)*R*w, sy=Math.sin(a1)*R*w, ex=-Math.cos(a0)*R*w, ey=Math.sin(a0)*R*w; x=sx+(ex-sx)*q; y=sy+(ey-sy)*q*q; }
      c.position.set(x,y,-.17+(i%3-1)*.07); c.rotation.z=p*6.28; c.rotation.x=i; }); };
  run(L.wash[0],L.wet,false,38); run(L.wash[1],st==='wash',true,0); L.dry.forEach((m,i)=>run(m,i<2?L.hot:i===2&&st==='dry',i===2,45));
  LINEN.show();
  const near=Math.abs(ME.x-29.4)<14&&Math.abs(ME.z-19.6)<14;
  // the finisher runs while 阿妮 stands at it, or once for whoever starts it
  if(near){ if(task==='燙衣'&&li.act!=='walk'&&li.act!=='iron'&&at({x:30.25,z:19.475},.5)) L.form.run(); L.form.tick(dt,t); L.conv.tick(Math.min(dt,.1),now,!(li&&li.lie)); }
  const ironing=li&&li.act==='iron'; L.steam.forEach((sp,i)=>{ const ph=(t*.7+i/5)%1; sp.position.set(-.05+Math.sin(i*2+t)*.03,1.02+ph*.45,-.25+(ph-.5)*.1); sp.material.opacity=ironing?(1-ph)*.35:0; sp.scale.setScalar(.08+ph*.2); });
  if(L.iron) L.iron.position.z=ironing?-.25+Math.sin(t*2.2)*.35:-.25;
  const m=taipeiNow().min, out=!raining()&&m>=420&&m<930&&(task==='曬衣'||(m>=440&&m<870));   // hung out from the morning to mid-afternoon on dry days
  L.yard.clothes.visible=out;
  // the guest's bundle: ready on the shelf after LAUND_MIN minutes, until they take it
  const ready=ord&&now>=ord.t0+LAUND_MIN*60000; if(L.bundle){ L.bundle.g.visible=!!ready; const no=ord?laundNum(ord):0; L.conv.mine.visible=!!ready; if(!ready) L.conv.call=false;
    if(L.call.said!==no+(ready?'!':'')){ L.call.said=no+(ready?'!':''); const g=L.call.tex.image.getContext('2d'); g.fillStyle='#141a16'; g.fillRect(0,0,128,64); g.fillStyle=ready?'#ffb347':no?'#7a5a2a':'#3a3428'; g.font='700 48px monospace'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(no?String(no):'--',64,35); L.call.tex.needsUpdate=true; }
    if(ready&&L.conv.no0!==no){ L.conv.no0=no; const m=L.conv.no.material.map, g=m.image.getContext('2d'); g.fillStyle='#f6f2e8'; g.fillRect(0,0,104,64); g.fillStyle='#b8342a'; g.font=F('700',46); g.textAlign='center'; g.textBaseline='middle'; g.fillText(String(no),52,35); m.needsUpdate=true; }
    if(ready&&L.bundle.who!==no+ord.name){ L.bundle.who=no+ord.name; const c=L.bundle.card.material.map.image.getContext('2d'); c.fillStyle='#f6f2e8'; c.fillRect(0,0,160,56); c.fillStyle='#2a1f18'; c.font=F('700',26); c.textAlign='center'; c.textBaseline='middle'; c.fillText(no+' '+String(ord.name||'').slice(0,4),80,30); L.bundle.card.material.map.needsUpdate=true; } } }
const LAUND_MIN=30;
// where the guest's washing is: in the basket, in the small machine, in the dryer by the back door, on the folding table, at the inspection table, on the conveyor and the shelf
const laundStage=(o,now)=>{ if(!o) return ''; const f=(now-o.t0)/(LAUND_MIN*60000); return f<.07?'basket':f<.5?'wash':f<.85?'dry':f<.93?'fold':f<1?'pack':'ready'; };
const laundNum=o=>10+Math.floor(o.t0/1000)%90;   // the number on the tag, 10–99
const laundNo=k=>{ const o=laundOrder(); return NT('laund.'+k).replace('{號}',o?laundNum(o):''); };
/* the bath's towels, by the clock alone, so everyone sees the same: 24 on the two shelves under the basins; each of the
   eight who bathe uses two, which go into the hamper in the rest room; 阿妮 takes them to the towels' cart at 收衣, they go into
   the machine at 洗衣, and she fills the shelves again at 補毛巾. The hours are those of her plan (plan.li). */
const LINEN=(()=>{ const first=(k,d)=>{ const e=(DPLAN.li||[]).find(e=>e.k===k); return e?e.at:d; }, clamp=v=>Math.max(0,Math.min(1,v)); let T=null, last=-1;
  function at(m){ T??={take:first('收衣',320),wash:first('洗衣',370),fill:first('補毛巾',610)}; const W=DAY.wf, s=minsSince(m,W), k=v=>minsSince(v,W), men=k(DAY.wm), end=k(DAY.sleep%1440);
    const u=Math.round(8*clamp((s-men*.3)/(men*.7)))+Math.round(8*clamp((s-men-(end-men)*.3)/((end-men)*.7)));   // most of them are used as people dress again
    const back=Math.round(16*clamp((s-k(T.fill))/8)), taken=s>=k(T.take)+8;
    return {shelf:24-u+back, hamper:taken?0:u, cart:taken&&s<k(T.wash)+3?16:0}; }
  return {at,show(){ const m=Math.floor(taipeiNow().min); if(m===last) return; last=m; const q=at(m); (BATH.towels||[]).forEach((o,i)=>o.visible=i>=24-q.shelf); (BATH.hamper||[]).forEach((o,i)=>o.visible=i<Math.ceil(q.hamper/2)); (LAUND.used||[]).forEach((o,i)=>o.visible=i<q.cart); }}; })();
ZL_ANIM.push(dt=>{ try{ laundTick(dt||.016); }catch(e){} });
const laundSay=(o,now)=>NT('laund.'+({basket:'busy',wash:'wash',dry:'dry',fold:'fold',pack:'pack'}[laundStage(o,now)]||'busy')).replace('{分}',Math.max(1,Math.ceil((o.t0+LAUND_MIN*60000-now)/60000)));
window.__laundAct=u=>{ const k=u.type, ord=laundOrder(), now=Date.now(), st=laundStage(ord,now);
  if(k==='ldwash'&&u.i===1&&st==='wash'||k==='lddry'&&u.i===2&&st==='dry'||k==='ldfold'&&st==='fold'||k==='ldpack'&&st==='pack'||k==='ldcall'&&ord&&st!=='ready'){ toast(laundSay(ord,now)); return true; }
  if(k==='lddrop'){ if(ord&&now<ord.t0+LAUND_MIN*60000){ toast(laundSay(ord,now)); return true; }
    if(ord&&now>=ord.t0+LAUND_MIN*60000){ toast(laundNo('waiting')); return true; }
    try{ localStorage.setItem('hkLaundry',JSON.stringify({t0:now,name:String(myName||'').trim()||'訪客',c:String(window.__gate&&window.__gate.color||'')})); }catch{}
    toast(laundNo('drop').replace('{分}',LAUND_MIN)); if(NPC.li&&Math.hypot(NPC.li.x-ME.x,NPC.li.z-ME.z)<10) npcSay('li',npcLine('li.take',titleFill())); return true; }
  if(k==='ldform'){ if(LAUND.form.run()) toast(NT('laund.form')); return true; }
  // the number runs the conveyor till the shirt hangs over the counter; then a click takes it, with the folded things
  if((k==='ldbundle'||k==='ldcall'||k==='ldconv')&&st==='ready'){ const C=LAUND.conv; if(k!=='ldconv'&&now<C.hold){ C.hold=0; try{ localStorage.removeItem('hkLaundry'); }catch{} toast(NT('laund.pick')); return true; }
    if(k!=='ldconv'&&!C.call){ C.call=true; C.hold=0; toast(laundNo('come')); } return k!=='ldconv'; }
  return false; };
// asleep in a room: its door stays shut and will not open
const doorSleeper=d=>{ if(d&&d.hush) return true; if(!d||!d.room) return false; const [x0,x1,z0,z1]=d.room; for(const id in NPC){ const n=NPC[id]; if(n.lie&&n.x>x0&&n.x<x1&&n.z>z0&&n.z<z1){ let walking=false; for(const jd in NPC){ const m=NPC[jd]; if(m.act==='walk'&&m.goal&&m.goal.x>x0&&m.goal.x<x1&&m.goal.z>z0&&m.goal.z<z1||m.guest===1&&m.x>x0-1.2&&m.x<x1+1.2&&m.z>z0-1.2&&m.z<z1+1.2) walking=true; } return !walking; } } return false; };
// the tea room (知了間 北間) door: a plain push door, same style as the classroom's — see addGlassDoor('dtea',...) in 14-cinema.js

// {% endraw %}

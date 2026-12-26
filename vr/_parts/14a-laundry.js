// {% raw %}
/* ================= 洗衣間（西邊前過水，x 27.24–31.56、z 15.11–23.9）=================
   A professional laundry in the old room, dirty to clean from the door to the back: by the door the carts for sorting and
   the spotting table; along the west wall two washer-extractors (18 kg, 11 kg), a deep sink with the detergent pumps, two
   stacked tumble dryers; along the east wall the pick-up shelf, a sewing machine, the steam ironing table, the folding
   table with shelves over it and the garment rail; a back door to the drying yard. Pale epoxy floor, strip lights.
   阿妮 works here by her plan (plan.li: 洗衣、烘衣、曬衣、燙衣、摺衣、縫補); the machines run while she does. Guests can
   leave a bag of washing with her: a while later a folded bundle with their name waits on the pick-up shelf (this browser). */
const LAUND={x0:27.39,x1:31.41,z0:15.27,z1:23.6, wash:[], dry:[], steam:null, yard:null, pick:null, bundle:null, mine:null};
{ const L=LAUND, M2=(c,r=.5,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o)), steel=M2(0xc9ccce,.28,{metalness:.75}), steelD=M2(0x8e9396,.35,{metalness:.7}),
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
  L.mine=M2(0x6b7f95,.95,{emissive:0x6b7f95,emissiveIntensity:.12});   // the guest's own washing, in the colour they wear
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
  box(.7,.05,1.2,steel,31.0,.88,17.0,scene,T('spot')); for(const [x,z] of [[30.7,16.45],[31.3,16.45],[30.7,17.55],[31.3,17.55]]) box(.04,.86,.04,steelD,x,.43,z); box(.66,.03,1.16,steelD,31.0,.3,17.0);
  { const bk=new THREE.Group(); bk.position.set(31.0,.9,17.25); scene.add(bk); const b=new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,.26,14,1,true),M2(0xb9935e,.8,{side:THREE.DoubleSide})); b.position.y=.13; b.userData=T('drop'); pickables.push(b); bk.add(b);
    const w=new THREE.Group(); bk.add(w); for(let i=0;i<4;i++){ const c=new THREE.Mesh(crumple(.085,i),L.mine); c.position.set([-.05,.05,.02,-.02][i],.13+(i>2?.05:0),[-.04,.02,-.06,.05][i]); c.userData=T('drop'); pickables.push(c); w.add(c); } w.visible=false; L.basket=w; NPC_DYN.push(w); }   // the guests' basket
  OB(30.62,31.41,16.38,17.62);
  // the pick-up shelf by the door: nine cubbies; a guest's bundle appears in one with a name card
  { const g=new THREE.Group(); g.position.set(31.18,0,15.8); scene.add(g); { box(.02,1.8,.9,wood,.21,.9,0,g,T('shelf')); for(const s of [-1,1]) box(.42,1.8,.02,wood,-.01,.9,s*.44,g,T('shelf')); box(.42,.02,.86,wood,-.01,1.79,0,g,T('shelf')); box(.42,.28,.86,wood,-.01,.15,0,g,T('shelf')); }   // open at the front, so what waits on it can be seen
    for(let r=0;r<4;r++) box(.44,.02,.86,M2(0xb08a62,.6),-.0,.3+r*.48,0,g);
    for(let c=1;c<3;c++) box(.44,1.5,.02,M2(0xb08a62,.6),0,1.0,-.45+c*.3,g);
    for(let r=0;r<3;r++) for(let c=0;c<3;c++) if((r+c)%2) box(.3,.14,.22,clothC[(r*3+c)%clothC.length],-.04,.4+r*.48,-.3+c*.3,g);
    const bd=new THREE.Group(); bd.position.set(-.04,.89,0); g.add(bd); box(.32,.16,.24,L.mine,0,0,0,bd,T('bundle')); box(.32,.02,.26,M2(0xf6f2e8,.8),0,.09,0,bd);
    const card=new THREE.Mesh(new THREE.PlaneGeometry(.2,.07),new THREE.MeshBasicMaterial({map:textCanvas(160,56,(gg,w,h)=>{ gg.fillStyle='#f6f2e8'; gg.fillRect(0,0,w,h); })})); card.rotation.y=-Math.PI/2; card.position.set(-.17,0,0); bd.add(card); bd.visible=false; L.bundle={g:bd,card};
    OB(30.94,31.41,15.33,16.27); }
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
  // and over the east wall (the left hand coming in): one more rail hung from the ceiling, above the sewing machine, the
  // ironing table and the folding table: pressed white shirts and suit jackets, bagged, on wire hangers; hems clear the shelves
  { const g=new THREE.Group(); scene.add(g); const Z0=17.75, Z1=22.1, R={x:30.95,y:3.16};
    const rail=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,Z1-Z0+.2,10),steel); rail.rotation.x=Math.PI/2; rail.position.set(R.x,R.y,(Z0+Z1)/2); g.add(rail);
    for(const z of [Z0-.05,(Z0+Z1)/2,Z1+.05]){ const rod=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,3.4-R.y,8),steel); rod.position.set(R.x,(3.4+R.y)/2,z); g.add(rod); }
    // a suit jacket: square shoulders, a deep V where the lapels open, the hem cut away at the front; a white shirt: collar points, a plain hem
    const jk=new THREE.Shape(); jk.moveTo(-.05,0); jk.lineTo(-.22,-.05); jk.lineTo(-.24,-.74); jk.lineTo(-.06,-.76); jk.lineTo(0,-.7); jk.lineTo(.06,-.76); jk.lineTo(.24,-.74); jk.lineTo(.22,-.05); jk.lineTo(.05,0); jk.lineTo(0,-.36); jk.closePath();
    const lap=new THREE.Shape(); lap.moveTo(-.05,0); lap.lineTo(0,-.36); lap.lineTo(.05,0); lap.lineTo(.02,0); lap.lineTo(0,-.08); lap.lineTo(-.02,0); lap.closePath();
    const sh=new THREE.Shape(); sh.moveTo(-.05,0); sh.lineTo(-.2,-.05); sh.lineTo(-.21,-.72); sh.lineTo(.21,-.72); sh.lineTo(.2,-.05); sh.lineTo(.05,0); sh.lineTo(.03,-.06); sh.lineTo(0,-.03); sh.lineTo(-.03,-.06); sh.closePath();
    const bag=(L)=>{ const b=new THREE.Shape(); b.moveTo(-.03,.02); b.lineTo(-.26,-.07); b.lineTo(-.27,-L); b.lineTo(.27,-L); b.lineTo(.26,-.07); b.lineTo(.03,.02); b.closePath(); return new THREE.ShapeGeometry(b); };
    const GEO={jk:new THREE.ShapeGeometry(jk),lap:new THREE.ShapeGeometry(lap),sh:new THREE.ShapeGeometry(sh),bag:bag(.84),hanger:new THREE.TorusGeometry(.2,.004,3,3),hook:new THREE.TorusGeometry(.022,.003,4,8,Math.PI*1.5)};
    GEO.hanger.rotateZ(Math.PI/2); GEO.hanger.scale(1,.32,1); GEO.hanger.translate(0,-.04,0);
    const cloth=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide}), wire=new THREE.MeshStandardMaterial({color:0xe8e8ee,roughness:.4,metalness:.4}),
      plastic=new THREE.MeshStandardMaterial({color:0xeef3f6,roughness:.12,metalness:.05,transparent:true,opacity:.28,side:THREE.DoubleSide,depthWrite:false});
    const SUIT=[0x1c2230,0x23262b,0x2e3544,0x3a3d42,0x1a1b1e,0x4a4f58], WHITE=[0xf7f6f1,0xf2f1ea,0xf9f9f6,0xeef0f2];
    const items=[]; let seed=29; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; };
    for(let z=Z0+.04;z<Z1;z+=.06+rnd()*.03){ const jacket=rnd()<.45; items.push({z,jacket,c:jacket?SUIT[Math.floor(rnd()*SUIT.length)]:WHITE[Math.floor(rnd()*WHITE.length)],x:R.x+(rnd()-.5)*.025,tilt:(rnd()-.5)*.1}); }
    const nJ=items.filter(i=>i.jacket).length, nS=items.length-nJ;
    const IM={jk:new THREE.InstancedMesh(GEO.jk,cloth,nJ),lap:new THREE.InstancedMesh(GEO.lap,cloth,nJ),sh:new THREE.InstancedMesh(GEO.sh,cloth,nS),bag:new THREE.InstancedMesh(GEO.bag,plastic,items.length),
      hanger:new THREE.InstancedMesh(GEO.hanger,wire,items.length),hook:new THREE.InstancedMesh(GEO.hook,wire,items.length)};
    const m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), v=new THREE.Vector3(), one=new THREE.Vector3(1,1,1), col=new THREE.Color(), n={jk:0,lap:0,sh:0,bag:0,hanger:0,hook:0};
    const put=(k,x,y,z,rz,c)=>{ e.set(0,0,rz||0); q.setFromEuler(e); m4.compose(v.set(x,y,z),q,one); IM[k].setMatrixAt(n[k],m4); if(c!=null) IM[k].setColorAt(n[k],col.setHex(c)); n[k]++; };
    for(const it of items){ const y=R.y-.06; put('hook',it.x,R.y-.005,it.z,0); put('hanger',it.x,y,it.z,it.tilt);
      if(it.jacket){ put('jk',it.x,y-.05,it.z+.004,it.tilt*.5,it.c); put('lap',it.x,y-.05,it.z+.002,it.tilt*.5,0xf4f3ee); }   // a white shirt-front showing in the V
      else put('sh',it.x,y-.05,it.z+.004,it.tilt*.5,it.c);
      put('bag',it.x,y-.03,it.z+.012,it.tilt*.5); }
    for(const k in IM){ IM[k].count=n[k]; IM[k].instanceMatrix.needsUpdate=true; if(IM[k].instanceColor) IM[k].instanceColor.needsUpdate=true; IM[k].userData=T('rail'); pickables.push(IM[k]); g.add(IM[k]); }
    g.children.forEach(o=>{ if(o.isMesh&&!o.isInstancedMesh) o.userData=T('rail'); }); }
  // the east wall: sewing machine, steam ironing table, folding table with shelves, the garment rail
  { const g=new THREE.Group(); g.position.set(30.95,0,18.3); scene.add(g); const tag=T('sew'); box(.6,.04,1.0,wood,0,.76,0,g,tag); for(const [x,z] of [[-.25,-.45],[.25,-.45],[-.25,.45],[.25,.45]]) box(.04,.74,.04,steelD,x,.37,z,g);
    box(.22,.24,.46,M2(0x6f9a8a,.4),.0,.92,0,g,tag); box(.22,.06,.12,M2(0x6f9a8a,.4),0,1.06,-.17,g); box(.12,.2,.08,M2(0x6f9a8a,.4),0,.94,.2,g); const wh=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.03,14),steelD); wh.rotation.z=Math.PI/2; wh.position.set(-.0,1.0,-.27); g.add(wh);
    const st=new THREE.Mesh(new THREE.CylinderGeometry(.33,.3,.04,16),wood); st.position.set(-.62,.45,0); scene.add(st); st.position.add(g.position); }
  OB(30.62,31.41,17.78,18.82);
  { const g=new THREE.Group(); g.position.set(30.95,0,19.7); scene.add(g); const tag=T('iron'); box(.42,.05,1.3,M2(0x9aa3aa,.85),0,.9,0,g,tag); box(.36,.85,.3,steelD,0,.43,.35,g,tag); box(.36,.4,.3,white,0,.25,-.35,g,tag);
    const ir=new THREE.Group(); ir.position.set(-.05,.97,-.25); g.add(ir); box(.12,.06,.22,M2(0x2c2c2c,.4),0,0,0,ir,tag); box(.04,.06,.14,M2(0x2c2c2c,.4),0,.06,0,ir); L.iron=ir; NPC_DYN.push(ir);
    const hose=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.8,5),M2(0x222222,.5)); hose.position.set(0,1.3,-.1); hose.rotation.x=.6; g.add(hose);
    L.steam=[]; for(let i=0;i<5;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:SOFT_TEX0(),transparent:true,opacity:0,depthWrite:false})); sp.scale.setScalar(.15); g.add(sp); L.steam.push(sp); } L.steamAt=g.position; }
  OB(30.7,31.41,19.03,20.37);
  { const g=new THREE.Group(); g.position.set(31.0,0,21.3); scene.add(g); const tag=T('fold'); box(.8,.05,1.4,steel,0,.88,0,g,tag); for(const [x,z] of [[-.36,-.66],[.36,-.66],[-.36,.66],[.36,.66]]) box(.04,.86,.04,steelD,x,.43,z,g); box(.76,.03,1.36,steelD,0,.3,0,g);
    for(let i=0;i<4;i++) for(let k=0;k<3+i%2;k++) box(.3,.05,.26,clothC[(i+k)%clothC.length],-.15+(i%2)*.2,.93+k*.05,-.5+i*.33,g);
    for(const y of [1.45,1.85]){ box(.32,.03,1.4,wood,.24,y,0,g); for(let i=0;i<5;i++) box(.28,.12,.24,clothC[(i*2+(y>1.6?1:0))%clothC.length],.24,y+.075,-.55+i*.27,g); } }
  { const f=new THREE.Group(); f.position.set(30.76,.985,20.75); scene.add(f); for(let k=0;k<3;k++) box(.26,.05,.22,L.mine,0,k*.052-.05,0,f); f.visible=false; L.folding=f; NPC_DYN.push(f); }   // the guest's things while they are being folded
  OB(30.6,31.41,20.58,22.02);
  { const g=new THREE.Group(); g.position.set(31.12,0,22.85); scene.add(g); box(.03,1.75,.03,steel,0,.88,-.62,g); box(.03,1.75,.03,steel,0,.88,.62,g); const rl=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,1.3,8),steel); rl.rotation.x=Math.PI/2; rl.position.y=1.72; g.add(rl);
    for(let i=0;i<8;i++){ const z=-.52+i*.15, sh=box(.03,.7,.42,clothC[i%clothC.length],0,1.3,z,g,T('rail')); sh.rotation.y=Math.PI/2*.0; box(.01,.02,.36,steelD,0,1.69,z,g); } }
  OB(30.9,31.41,22.2,23.5);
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
  if(ord){ const c=ord.c||'#6b7f95'; if(L.mineC!==c){ L.mineC=c; try{ L.mine.color.set(c); L.mine.emissive.set(c); }catch{} } }
  L.basket.visible=st==='basket'; L.folding.visible=st==='fold';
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
  const ironing=li&&li.act==='iron'; L.steam.forEach((sp,i)=>{ const ph=(t*.7+i/5)%1; sp.position.set(-.05+Math.sin(i*2+t)*.03,1.02+ph*.45,-.25+(ph-.5)*.1); sp.material.opacity=ironing?(1-ph)*.35:0; sp.scale.setScalar(.08+ph*.2); });
  if(L.iron) L.iron.position.z=ironing?-.25+Math.sin(t*2.2)*.35:-.25;
  const m=taipeiNow().min, out=!raining()&&m>=420&&m<930&&(task==='曬衣'||(m>=440&&m<870));   // hung out from the morning to mid-afternoon on dry days
  L.yard.clothes.visible=out;
  // the guest's bundle: ready on the shelf after LAUND_MIN minutes, until they take it
  const ready=ord&&now>=ord.t0+LAUND_MIN*60000; if(L.bundle){ L.bundle.g.visible=!!ready; if(ready&&L.bundle.who!==ord.name){ L.bundle.who=ord.name; const c=L.bundle.card.material.map.image.getContext('2d'); c.fillStyle='#f6f2e8'; c.fillRect(0,0,160,56); c.fillStyle='#2a1f18'; c.font=F('700',26); c.textAlign='center'; c.textBaseline='middle'; c.fillText(String(ord.name||'').slice(0,6),80,30); L.bundle.card.material.map.needsUpdate=true; } } }
const LAUND_MIN=30;
// where the guest's washing is: in the basket, in the small machine, in the dryer by the back door, on the folding table, on the shelf
const laundStage=(o,now)=>{ if(!o) return ''; const f=(now-o.t0)/(LAUND_MIN*60000); return f<.07?'basket':f<.5?'wash':f<.85?'dry':f<1?'fold':'ready'; };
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
const laundSay=(o,now)=>NT('laund.'+({basket:'busy',wash:'wash',dry:'dry',fold:'fold'}[laundStage(o,now)]||'busy')).replace('{分}',Math.max(1,Math.ceil((o.t0+LAUND_MIN*60000-now)/60000)));
window.__laundAct=u=>{ const k=u.type, ord=laundOrder(), now=Date.now(), st=laundStage(ord,now);
  if(k==='ldwash'&&u.i===1&&st==='wash'||k==='lddry'&&u.i===2&&st==='dry'||k==='ldfold'&&st==='fold'){ toast(laundSay(ord,now)); return true; }
  if(k==='lddrop'){ if(ord&&now<ord.t0+LAUND_MIN*60000){ toast(laundSay(ord,now)); return true; }
    if(ord&&now>=ord.t0+LAUND_MIN*60000){ toast(NT('laund.waiting')); return true; }
    try{ localStorage.setItem('hkLaundry',JSON.stringify({t0:now,name:String(myName||'').trim()||'訪客',c:String(window.__gate&&window.__gate.color||'')})); }catch{}
    toast(NT('laund.drop').replace('{分}',LAUND_MIN)); if(NPC.li&&Math.hypot(NPC.li.x-ME.x,NPC.li.z-ME.z)<10) npcSay('li',npcLine('li.take',titleFill())); return true; }
  if(k==='ldbundle'){ if(ord&&now>=ord.t0+LAUND_MIN*60000){ try{ localStorage.removeItem('hkLaundry'); }catch{} toast(NT('laund.pick')); return true; } return false; }
  return false; };
// asleep in a room: its door stays shut and will not open
const doorSleeper=d=>{ if(d&&d.hush) return true; if(!d||!d.room) return false; const [x0,x1,z0,z1]=d.room; for(const id in NPC){ const n=NPC[id]; if(n.lie&&n.x>x0&&n.x<x1&&n.z>z0&&n.z<z1){ let walking=false; for(const jd in NPC){ const m=NPC[jd]; if(m.act==='walk'&&m.goal&&m.goal.x>x0&&m.goal.x<x1&&m.goal.z>z0&&m.goal.z<z1||m.guest===1&&m.x>x0-1.2&&m.x<x1+1.2&&m.z>z0-1.2&&m.z<z1+1.2) walking=true; } return !walking; } } return false; };
// the tea room (知了間 北間) door: a plain push door, same style as the classroom's — see addGlassDoor('dtea',...) in 14-cinema.js

// {% endraw %}

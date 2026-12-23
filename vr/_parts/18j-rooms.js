// {% raw %}
/* ================= 東大房與第二進東廂的房間 =================
   東大房（正廳東邊）隔成三間：外間書房（Mac 與抄經共用一張長桌、兩張客椅），內間頭家臥房（紅眠床、床邊一張坐床），臥房裡側更衣間（拉門 ddress，一整排衣櫃）。
   第二進東廂：北間客房（兩張單人床各靠一角、中間共用床頭櫃、窗邊角落小衣櫃）、明間起居廳、南間孝親房（兩張單人床）。
   座標：HM 是東大房室內的四邊；N、G 是二進北間、南間。隔牆在 z=0.2，東大房的側窗因此在 02-compound-lights.js 移到 z=1.3；燈的分間在 18e。
   臥房的門 dboss、更衣間的 ddress 和過水的門一樣平常關著（GUOSHUI_DOORS）。椅、凳、蒲團、床都能坐能躺（座位種類 rmchair、rmzen、rmlie），文字在後台 npc 的 rm.*，點選說明在 texts 的 rm…。
   紅眠床的尺寸與形制參考臺史博典藏的八腳紅眠床（205×152×227、208×200×258 公分）。 */
{ const Z0=-4.0, Z1=4.0, N={x0:12.24,x1:16.88}, G={x0:22.32,x1:26.96}, HM={x0:-13.76,x1:-7.72,z0:-3.94,z1:4.34,dx:-10.87,wz:1.3};
  const m=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const sh=o=>{ o.castShadow=true; o.receiveShadow=true; return o; };
  const B=(w,h,d,mt,x,y,z,g=scene)=>sh(box(w,h,d,mt,x,y,z,g));
  const C=(r1,r2,h,mt,x,y,z,g=scene,s=14)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const L=(pts,mt,x,y,z,g=scene,s=22)=>{ const o=lathe(pts,mt,s); o.position.set(x,y,z); g.add(o); return sh(o); };
  const tube=(pts,r,mt,g,seg=20)=>{ const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,7,false),mt); g.add(o); return sh(o); };
  const grp=(x,z,yaw=0,y=0)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=yaw; scene.add(g); return g; };
  const grain=(base,dk,lt,seed,o={})=>ctex(256,512,grainDraw(base,dk,lt,seed,o));
  // soft block with rounded edges, for bedding and cushions
  function soft(w,h,d,r,mt,x,y,z,g=scene){ r=Math.min(r,h/2-.002,w/2-.002,d/2-.002); const s=new THREE.Shape(), a=w/2-r, b=d/2-r;
    s.moveTo(-a,-b); s.lineTo(a,-b); s.lineTo(a,b); s.lineTo(-a,b); s.closePath();
    const q=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:4}); q.rotateX(-Math.PI/2); q.translate(0,-(h-2*r)/2,0);
    const o=new THREE.Mesh(q,mt); o.position.set(x,y,z); g.add(o); return sh(o); }
  // ---- woods: cypress for the floor and the guest room, a dark brownish red lacquer for the 紅眠床 (a shade off the house doors)
  const floorT=grain('#93683f','92,58,30','170,126,82',131,{planks:4,lines:70}), cypT=grain('#b0814f','88,54,26','222,182,130',137,{lines:120}), lacT=grain('#5e281f','30,8,6','136,66,50',139,{lines:110}), teakT=grain('#6b4427','34,18,8','142,98,60',149,{lines:130});
  const cyp=new THREE.MeshStandardMaterial({map:cypT,roughness:.55}), lac=new THREE.MeshStandardMaterial({map:lacT,roughness:.38}), teak=new THREE.MeshStandardMaterial({map:teakT,roughness:.45}), teakD=m(0x3a2416,.45),
    brass=m(0xa98a55,.38,{metalness:.75}), linen=m(0xe9e2d2,.95), cotton=m(0xdcd3bf,.95), indigo=m(0x3d4c62,.95), tea=m(0x7a6a52,.95), sage=m(0x6f7a66,.95),
    porc=m(0xf1eee6,.2), enamel=m(0xeceae2,.22), rimBlue=m(0x2f4a72,.3), paper=m(0xeee6d3,.95), ink=m(0x1c1b1a,.5), gold=m(0x9c7a3e,.5,{metalness:.5});
  // ---- both rooms: cypress boards over the tiles; the all-brick end wall lime-washed above the brick dado like the other three
  for(const R of [N,G]){ const t=floorT.clone(); t.needsUpdate=true; t.repeat.set(4.64/.72,2); const f=new THREE.Mesh(new THREE.PlaneGeometry(R.x1-R.x0,Z1-Z0),new THREE.MeshStandardMaterial({map:t,roughness:.5}));
    f.rotation.x=-Math.PI/2; f.position.set((R.x0+R.x1)/2,.014,0); f.receiveShadow=true; f.userData={type:'floor'}; scene.add(f); pickables.push(f);
    const end=R===N?R.x0:R.x1, s=R===N?1:-1, top=new THREE.Shape(); top.moveTo(Z0,.9); top.lineTo(Z1,.9); for(let i=0;i<=24;i++){ const z=Z1-(Z1-Z0)*i/24; top.lineTo(z,roofUnder(z)); } top.closePath();
    const w=new THREE.Mesh(new THREE.ExtrudeGeometry(top,{depth:.02,bevelEnabled:false}),new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92})); w.rotation.y=-Math.PI/2; w.position.set(end+(s>0?.022:0),0,0); w.receiveShadow=true; scene.add(w);
    B(.035,.05,Z1-Z0,teakD,end+s*.018,.9,0); }
  // the court wall inside: brick to the dado and lime above, so all four walls match; the opening follows the window
  for(const R of [N,G]){ const s=R===N?-1:1, cl=(courtAxis-entryWall)/roomWidthScale, wx=19.6+s*(cl-.57)*roomWidthScale, hw=.55*roomWidthScale+.13, zi=Z1-.05, sp=new THREE.Shape(); sp.moveTo(R.x0,.9); sp.lineTo(R.x1,.9); sp.lineTo(R.x1,roofUnder(zi)+.03); sp.lineTo(R.x0,roofUnder(zi)+.03); sp.closePath();
    const a=Math.max(R.x0+.02,wx-hw), b=Math.min(R.x1-.02,wx+hw), h=new THREE.Path(); h.moveTo(a,.93); h.lineTo(a,2.51); h.lineTo(b,2.51); h.lineTo(b,.93); h.closePath(); sp.holes.push(h);
    const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.05,bevelEnabled:false}),new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92})); w.position.set(0,0,zi); w.receiveShadow=true; scene.add(w);
    const W=R.x1-R.x0; B(W,.9,.05,mBrick(W*.78,.95),(R.x0+R.x1)/2,.45,zi+.025); B(W,.05,.03,teakD,(R.x0+R.x1)/2,.9,zi-.012); }
  // the doors to the 明間: the same glazed doors as the classroom
  { const w=ZR.door.z1-ZR.door.z0, zc=2*courtAxis-(ZR.door.z0+ZR.door.z1)/2;
    addGlassDoor('dguest',19.6-ZR.wallX,zc,-Math.PI/2,w,ZR.door.h,ZR.wallT); addGlassDoor('dparent',19.6+ZR.wallX,zc,Math.PI/2,w,ZR.door.h,ZR.wallT); }
  // ---- a milk-glass pendant on a cord, and a small bedside or desk lamp
  const glowM=(k=.55)=>new THREE.MeshStandardMaterial({color:0xf6ead2,emissive:0xffd9a0,emissiveIntensity:k,roughness:.6,side:THREE.DoubleSide});
  function lamp(x,y,z,power,dist,mat){ const light=new THREE.PointLight(0xffe2bc,0,dist,1.65); light.position.set(x,y,z); scene.add(light); const f={light,power,on:true}; fixtures.push(f); LAMPS.push({f,mat}); }
  function pendant(x,z,top=roofUnder(z)){ const g=grp(x,z), y=2.55, gm=glowM(); C(.004,.004,top-y,ink,0,(top+y)/2,0,g,6); C(.03,.045,.07,brass,0,y+.02,0,g);
    L([[.045,0],[.1,-.03],[.17,-.09],[.2,-.15],[.19,-.2],[.12,-.235],[0,-.245]],gm,0,y,0,g,30); lamp(x,y-.32,z,4.2,6,gm); }
  function deskLamp(x,y,z,p=1.1){ const g=grp(x,z,0,y), gm=glowM(); L([[0,0],[.075,0],[.078,.012],[.03,.025],[.012,.05],[.012,.24],[0,.25]],brass,0,0,0,g); L([[.05,.36],[.075,.33],[.125,.235],[.13,.225]],gm,0,0,0,g,26); lamp(x,y+.2,z,p,3,gm); }
  const fluted=(H,r=.026)=>[[0,0],[r*1.25,0],[r*1.25,.05],[r*.75,.07],[r*1.15,.11],[r,.15],[r,H*.5-.05],[r*1.25,H*.5-.03],[r*1.25,H*.5+.03],[r,H*.5+.05],[r,H-.12],[r*1.2,H-.09],[r*1.2,H],[0,H]];
  // framed door / drawer front, facing local +z
  function front(g,w,h,x,y,z,wd,dk,pull='ring'){ B(w,h,.016,dk,x,y,z,g); B(w-.02,h-.02,.02,wd,x,y,z+.002,g); if(h>.3){ B(w-.13,h-.13,.022,dk,x,y,z+.003,g); B(w-.15,h-.15,.024,wd,x,y,z+.004,g); }
    if(pull){ const px=pull==='l'?x+w/2-.045:pull==='r'?x-w/2+.045:x, k=C(.012,.012,.02,brass,px,y,z+.024,g,10); k.rotation.x=Math.PI/2; } }

  // a sliding door on a rail over the opening, hung on the wall's local +z side; it slides along local x (dir ±1). A low panel, fine lattice over milk glass; rests shut
  function slideDoor(key,a,aw,ah,T2,dir){ const w=aw+.08, h=ah-.03, zd=T2/2+.05, run=aw+.06, pv=new THREE.Group(); pv.position.set(0,0,zd); a.add(pv); const pick={type:'door',key}, milk=new THREE.MeshStandardMaterial({color:0xe9e4d6,roughness:.75}), P=(...q)=>{ const o=B(...q,pv); o.userData=pick; pickables.push(o); return o; };
    B(w+run+.02,.07,.045,teakD,dir*run/2,ah+.05,zd,a); B(w+run+.02,.012,.03,teakD,dir*run/2,.02,zd,a);
    for(const e of [-1,1]) P(.065,h,.034,teak,e*(w/2-.0325),h/2+.03,0); for(const [y,hh] of [[.08,.1],[.78,.06],[h-.01,.08]]) P(w-.13,hh,.034,teak,0,y,0);
    P(w-.13,.64,.014,teak,0,.44,0); P(w-.13,h-.86,.008,milk,0,(h+.77)/2,0); const gy0=.81, gy1=h-.05; for(let k=1;k<6;k++) B(.012,gy1-gy0,.024,teak,-(w-.13)/2+k*(w-.13)/6,(gy0+gy1)/2,0,pv); for(let k=1;k<5;k++) B(w-.13,.012,.024,teak,0,gy0+k*(gy1-gy0)/5,0,pv);
    for(const f of [-1,1]) B(.03,.16,.006,m(0x231a14,.6),-dir*(w/2-.0325),1.0,f*.018,pv);
    DOORS[key]={leaves:[{pv}],bar:null,open:false,k:0,barK:0,slide:true,pose(d){ d.barK=0; pv.position.x=dir*run*d.k; }}; DOORS[key].pose(DOORS[key]); GUOSHUI_DOORS.add(key);
    const {x,z}=a.position, alongZ=Math.abs(Math.sin(a.rotation.y))>.5; DOOR_BLOCKS.push(alongZ?{key,x0:x-.12,x1:x+.12,z0:z-aw/2,z1:z+aw/2}:{key,x0:x-aw/2,x1:x+aw/2,z0:z-.12,z1:z+.12}); }

  /* ---------------- 東大房：外間書房（工作、抄經、待客）、內間頭家臥房與更衣間 ---------------- */
  // cypress floor; brick to the dado and lime above on all four walls, the openings left for the two windows and the door
  { const W=HM.x1-HM.x0, D=HM.z1-HM.z0, xc=(HM.x0+HM.x1)/2, zc=(HM.z0+HM.z1)/2, t=floorT.clone(); t.needsUpdate=true; t.repeat.set((W+.2)/.72,2); const f=new THREE.Mesh(new THREE.PlaneGeometry(W+.2,D+.2),new THREE.MeshStandardMaterial({map:t,roughness:.5})); f.rotation.x=-Math.PI/2; f.position.set(xc,.014,zc); f.receiveShadow=true; f.userData={type:'floor'}; scene.add(f); pickables.push(f);
    // one wall: runs along local x from −len/2 to len/2, its face toward local +z; hole [centre, half width, y0, y1]
    const wall=(x,z,yaw,len,hole,ridge,top=3.5)=>{ const g=grp(x,z,yaw), lime=new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92}), sp=new THREE.Shape(), hl=len/2, door=hole&&hole[2]<.9; sp.moveTo(-hl,.9); if(door){ sp.lineTo(hole[0]-hole[1],.9); sp.lineTo(hole[0]-hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],.9); } sp.lineTo(hl,.9); if(ridge===undefined){ sp.lineTo(hl,top); sp.lineTo(-hl,top); } else for(let k=0;k<=24;k++){ const u=hl-2*hl*k/24; sp.lineTo(u,3.52+RISE*3.23/5.62*Math.max(0,1-Math.abs(u-ridge)/3.23)**1.26); } sp.closePath();   // the end walls carry on up into the gable
      if(hole&&!door){ const p=new THREE.Path(), [c,h,a,b]=hole; p.moveTo(c-h,a); p.lineTo(c-h,b); p.lineTo(c+h,b); p.lineTo(c+h,a); p.closePath(); sp.holes.push(p); }
      const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.04,bevelEnabled:false}),lime); o.position.z=-.04; o.receiveShadow=true; g.add(o);
      const runs=door?[[-hl,hole[0]-hole[1]],[hole[0]+hole[1],hl]]:[[-hl,hl]]; for(const [a,b] of runs){ B(b-a,.9,.04,mBrick((b-a)*.78,.95),(a+b)/2,.45,-.02,g); B(b-a,.05,.03,teakD,(a+b)/2,.9,.006,g); } B(len,.055,.03,teakD,0,2.72,.006,g); };
    wall(HM.x0,zc,Math.PI/2,D+.1,[zc-HM.wz,.94,.93,2.5]); wall(HM.x1,zc,-Math.PI/2,D+.1,null); wall(xc,HM.z0,0,W+.1,[HM.dx-xc,.94,.93,2.5],HM.dx-xc); wall(xc,HM.z1,Math.PI,W+.1,[xc-HM.dx,.71,0,2.785],xc-HM.dx);
    // the partition, clear of the side window: the 書房 by the 正廳, the bedroom behind it, one window each; one glazed door on the ridge line
    const pz=.2, dw=.96, dh=2.4, T2=.12; wall(xc,pz+T2/2,0,W+.1,[HM.dx-xc,dw/2+.03,0,dh+.03],HM.dx-xc); wall(xc,pz-T2/2,Math.PI,W+.1,[xc-HM.dx,dw/2+.03,0,dh+.03],xc-HM.dx);
    const q=grp(HM.dx,pz); for(const e of [-1,1]) B(.05,dh+.05,T2+.01,teakD,e*(dw/2+.025),(dh+.05)/2,0,q); B(dw+.1,.05,T2+.01,teakD,0,dh+.025,0,q); B(dw,.012,T2,teakD,0,.02,0,q);
    addGlassDoor('dboss',HM.dx,pz,0,dw,dh,T2,{open:false,k:0});
    GUOSHUI_DOORS.add('dboss');   // like the 過水 doors it rests shut, and shuts again behind whoever opened it
    OB(HM.x0-.1,HM.dx-dw/2,pz-T2/2,pz+T2/2); OB(HM.dx+dw/2,HM.x1+.1,pz-T2/2,pz+T2/2);
    // 更衣間: the inner end of the bedroom behind a second wall, on the wider side of the bedroom window; a sliding door hung on the bedroom side
    const ax=-9.82, az=-1.64, aw=.86, ah=2.2, z0=HM.z0, z1=pz-T2/2, L2=z1-z0, zm=(z0+z1)/2, roof=x=>3.52+RISE*3.23/5.62*Math.max(0,1-Math.abs(x-HM.dx)/3.23)**1.26;
    wall(ax+T2/2,zm,Math.PI/2,L2,[zm-az,aw/2+.03,0,ah+.03],undefined,roof(ax+T2/2)); wall(ax-T2/2,zm,-Math.PI/2,L2,[az-zm,aw/2+.03,0,ah+.03],undefined,roof(ax-T2/2));
    const a=grp(ax,az,Math.PI/2); for(const e of [-1,1]) B(.05,ah+.05,T2+.03,teakD,e*(aw/2+.025),(ah+.05)/2,0,a); B(aw+.1,.05,T2+.03,teakD,0,ah+.025,0,a); B(aw,.012,T2,teakD,0,.02,0,a);
    slideDoor('ddress',grp(ax,az,-Math.PI/2),aw,ah,T2,1);
    OB(ax-T2/2,ax+T2/2,z0-.1,az-aw/2); OB(ax-T2/2,ax+T2/2,az+aw/2,z1+.1); }
  // inside it: one built-in run along the inner wall, three equal bays of one height and one depth: doors, long gowns, shelves over drawers
  { const W=4.02, D=.55, h=2.1, x=HM.x1-.02-D/2, z=(HM.z0+.14)/2, g=grp(x,z,-Math.PI/2), R=rnd(91), b=W/3; B(W,.03,D,teak,0,h-.015,0,g); B(W+.03,.04,D+.03,teakD,0,h+.02,.01,g); B(W,.08,D-.03,teakD,0,.04,0,g); B(W,.02,D,teak,0,.09,0,g); B(W,h-.1,.015,teak,0,h/2+.04,-D/2+.01,g); for(let k=0;k<4;k++) B(.03,h-.08,D,teak,-W/2+.015+k*(W-.03)/3,h/2+.03,0,g);
    for(const sx of [-1,1]) front(g,b/2-.03,h-.16,-b+sx*(b/4-.006),h/2+.03,D/2+.004,teak,teakD,sx<0?'l':'r');
    const rail=C(.011,.011,b-.03,brass,0,1.88,0,g,12); rail.rotation.z=Math.PI/2;
    // a gown on its hanger, seen edge-on along the rail
    const gown=(px,len,mt)=>{ const q=new THREE.Shape(); q.moveTo(-.045,0); q.lineTo(-.2,-.06); q.lineTo(-.215,-.5); q.lineTo(-.17,-.5); q.lineTo(-.165,-.24); q.lineTo(-.2,-len); q.lineTo(.2,-len); q.lineTo(.165,-.24); q.lineTo(.17,-.5); q.lineTo(.215,-.5); q.lineTo(.2,-.06); q.lineTo(.045,0); q.closePath(); const o=new THREE.Mesh(new THREE.ExtrudeGeometry(q,{depth:.035,bevelEnabled:true,bevelSize:.008,bevelThickness:.012,bevelSegments:2}),mt); o.rotation.y=Math.PI/2+(R()-.5)*.16; o.position.set(px-.02,1.81,0); sh(o); g.add(o); C(.003,.003,.07,brass,px,1.845,0,g,6); };
    const cloths=[[1.34,m(0x39434f,.95)],[1.32,m(0x5b5e58,.95)],[1.34,m(0x6a5c48,.95)],[1.3,m(0x7f8a78,.95)],[1.04,cotton],[1.02,m(0xcfc6b0,.95)],[1.05,m(0x4f5a55,.95)]]; cloths.forEach(([l,mt],k)=>gown(-b/2+.12+k*(b-.24)/(cloths.length-1),l,mt));
    for(const [k,mt] of [[-1,m(0x51382a,.6)],[1,m(0x2b2522,.6)]]) for(const e of [-1,1]) soft(.09,.07,.26,.025,mt,k*.2+e*.06,.14,.08,g);
    const xm=b, w2=b-.045; for(const y of [.8,1.2,1.62]) B(w2,.02,D-.03,teak,xm,y,0,g); for(let k=0;k<3;k++) front(g,w2-.01,.215,xm,.215+k*.227,D/2+.002,teak,teakD);
    const fold=[linen,indigo,tea,sage,cotton,m(0x5b5e58,.95)]; for(const [y,n0] of [[.81,4],[1.21,3]]) for(const e of [-1,1]) for(let k=0;k<n0-(e>0?1:0);k++) soft(.36,.055,.34,.02,fold[(k*2+(e>0?1:0)+n0)%6],xm+e*w2*.24,y+.03+k*.056,.03,g);
    L([[0,.11],[.07,.11],[.085,.1],[.09,.015],[.17,.006],[.172,0],[.09,0]],m(0xb9a273,.95,{side:THREE.DoubleSide}),xm-w2*.24,1.63,.03,g); B(.32,.16,.26,m(0x6b4630,.75),xm+w2*.24,1.71,0,g); OB(x-D/2,x+D/2,z-W/2,z+W/2); }
  // a full-length mirror on the end wall, a low bench on the other side, a plain mat between
  { const g=grp(-9.05,HM.z0); B(.66,1.72,.03,teakD,0,1.14,.02,g); B(.58,1.64,.008,m(0xa3adab,.16,{metalness:.25}),0,1.14,.037,g); const t=grp(-9.58,-2.92,Math.PI/2); B(.9,.035,.32,teak,0,.42,0,t); soft(.86,.04,.3,.018,sage,0,.455,0,t); for(const sx of [-1,1]) B(.035,.4,.28,teakD,sx*.38,.2,0,t); OB(-9.76,-9.42,-3.37,-2.47); B(.8,.012,1.9,m(0x6f6a56,1),-8.95,.022,-1.9); }
  // 坐床: a low wide seat for sitting cross-legged, against the wall beside the bed: a rush-covered top, a low rail behind, one square cushion with the round 蒲團 on it, a small stand for the censer
  { const W=1.3, D=1.0, h=.36, x=HM.x0+.03+D/2, z=-.78, g=grp(x,z,Math.PI/2); B(W,.06,D,teak,0,h-.03,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.07,h-.06,.07,teakD,sx*(W/2-.05),(h-.06)/2,sz*(D/2-.05),g); for(const sz of [-1,1]) B(W-.14,.05,.03,teakD,0,.13,sz*(D/2-.05),g);
    const t=ctex(256,256,(c,w,hh)=>{ c.fillStyle='#b9a878'; c.fillRect(0,0,w,hh); for(let y=0;y<hh;y+=4){ c.fillStyle=y%8?'rgba(232,220,168,.3)':'rgba(110,92,52,.28)'; c.fillRect(0,y,w,2); } }); B(W-.08,.012,D-.08,new THREE.MeshStandardMaterial({map:t,roughness:.95}),0,h+.004,0,g);
    B(W-.04,.04,.035,teak,0,h+.3,-D/2+.03,g); for(let k=0;k<9;k++) B(.022,.3,.018,teak,-(W-.1)/2+k*(W-.1)/8,h+.15,-D/2+.03,g);
    soft(.72,.05,.72,.02,m(0x4a3024,.95),0,h+.036,.05,g); L([[0,0],[.15,0],[.175,.012],[.188,.04],[.19,.07],[.184,.1],[.165,.125],[.12,.14],[0,.145]],m(0x553526,.9),0,h+.058,-.1,g);
    B(.2,.02,.26,teakD,W/2-.15,h+.09,.25,g); for(const sz of [-1,1]) B(.18,.075,.018,teakD,W/2-.15,h+.045,.25+sz*.1,g); L([[0,0],[.035,0],[.05,.015],[.055,.045],[.05,.06],[.045,.058],[.045,.04],[0,.035]],m(0x9fb2a4,.25,{side:THREE.DoubleSide}),W/2-.15,h+.1,.25,g);
    OB(x-D/2,x+D/2,z-W/2,z+W/2); }
  // 紅眠床：八柱、頂棚、三面遮風、床楣，床前一座腳踏。The carving is drawn, kept to a plain key-fret so it stays quiet.
  { const W=2.06, D=1.55, H=2.36, bx=HM.x0+.05+D/2, bz=-2.86, g=grp(bx,bz,Math.PI/2), BY=.5, ix=W/2-.44;
    const fret=(w,h,n)=>{ const t=textCanvas(1024,Math.round(1024*h/w),(c,cw,ch)=>{ c.clearRect(0,0,cw,ch); c.strokeStyle='#fff'; c.lineWidth=Math.max(5,ch*.06); const u=cw/n; for(let i=0;i<n;i++){ const x=i*u, a=u*.08, s=ch*.1;
        c.strokeRect(x+a,s,u-2*a,ch-2*s); c.strokeRect(x+u*.27,ch*.3,u*.46,ch*.4); c.beginPath(); c.moveTo(x+a,ch/2); c.lineTo(x+u*.27,ch/2); c.moveTo(x+u*.73,ch/2); c.lineTo(x+u-a,ch/2); c.moveTo(x+u/2,s); c.lineTo(x+u/2,ch*.3); c.moveTo(x+u/2,ch*.7); c.lineTo(x+u/2,ch-s); c.stroke(); }
        c.globalCompositeOperation='source-in'; c.fillStyle='#6a3024'; c.fillRect(0,0,cw,ch); });
      return new THREE.MeshStandardMaterial({map:t,alphaTest:.5,side:THREE.DoubleSide,roughness:.42}); };
    const lat=(w,h,n,x,y,z,ry=0)=>{ const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),fret(w,h,n)); for(const e of [-.007,.007]){ const q=o.clone(); q.position.set(x+(ry?e:0),y,z+(ry?0:e)); q.rotation.y=ry; g.add(q); sh(q); } };
    for(const sx of [-1,1]) for(const sz of [-1,1]){ L(fluted(H-.1,.032),lac,sx*(W/2-.035),0,sz*(D/2-.035),g); if(sz>0) L(fluted(H-.1,.026),lac,sx*ix,0,D/2-.035,g); }
    B(W-.05,.13,.05,lac,0,BY-.09,D/2-.035,g); B(W-.05,.13,.05,lac,0,BY-.09,-D/2+.035,g); for(const sx of [-1,1]) B(.05,.13,D-.05,lac,sx*(W/2-.035),BY-.09,0,g);
    lat(W-.12,.12,9,0,BY-.225,D/2-.035);
    B(W-.1,.03,D-.1,cyp,0,BY-.02,0,g);
    // 遮風: solid low panels with a fret band above, on three sides and beside the way in
    B(W-.1,.5,.02,lac,0,BY+.27,-D/2+.035,g); lat(W-.1,.2,8,0,BY+.64,-D/2+.035); B(W-.06,.035,.04,lac,0,BY+.76,-D/2+.035,g);
    for(const sx of [-1,1]){ B(.02,.36,D-.1,lac,sx*(W/2-.035),BY+.2,0,g); lat(D-.1,.2,6,sx*(W/2-.035),BY+.5,0,Math.PI/2); B(.04,.035,D-.06,lac,sx*(W/2-.035),BY+.61,0,g);
      const px=sx*(W/2-.035+ix)/2, pw=W/2-.035-ix-.03; B(pw,.2,.02,lac,px,BY+.1,D/2-.035,g); lat(pw,.2,2,px,BY+.31,D/2-.035); B(pw+.03,.03,.04,lac,px,BY+.42,D/2-.035,g); }
    // 床楣 and the canopy
    B(W+.04,.05,.07,lac,0,H-.09,D/2-.035,g); lat(W-.1,.22,9,0,H-.225,D/2-.035); B(W-.06,.035,.045,lac,0,H-.35,D/2-.035,g); B(W-.9,.012,.05,gold,0,H-.09,D/2-.033,g);
    for(const sx of [-1,1]){ B(.05,.05,D,lac,sx*(W/2-.035),H-.09,0,g); } B(W+.1,.04,D+.08,lac,0,H-.045,0,g); B(W+.16,.025,D+.14,teakD,0,H-.015,0,g); B(W-.05,.05,.05,lac,0,H-.09,-D/2+.035,g);
    // the net: drawn aside and tied at the inner posts, a short valance under the 床楣
    const net=m(0xf3efe4,.95,{transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false});
    const drape=(x0,sg)=>{ const nu=26, nv=22, pos=[], idx=[]; for(let j=0;j<=nv;j++){ const v=j/nv, y=H-.36-v*(H-.36-BY-.05), tie=Math.exp(-Math.pow((v-.62)/.2,2)), w=.5*(1-.72*tie)-.1*v; for(let i=0;i<=nu;i++){ const u=i/nu; pos.push(x0+sg*(-u*w),y,D/2-.085+Math.sin(u*Math.PI*9)*.018*(1-.4*tie)); } }
      for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i; idx.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2); } const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); q.setIndex(idx); q.computeVertexNormals(); g.add(new THREE.Mesh(q,net)); };
    drape(W/2-.05,1); drape(-(W/2-.05),-1); for(const sx of [-1,1]){ const h=new THREE.Mesh(new THREE.TorusGeometry(.03,.005,8,18,Math.PI*1.4),brass); h.position.set(sx*ix,BY+.72,D/2+.0); g.add(h); }
    // bedding: a thin cotton mattress, a pillow, one quilt folded at the back as it was done by day
    soft(W-.16,.09,D-.16,.03,linen,0,BY+.045,0,g); soft(.34,.11,.56,.045,cotton,W/2-.32,BY+.145,-.02,g);   // the head is at the window end
    for(const [k,mt] of [[0,indigo],[1,tea]]) soft(.98-.05*k,.1,.44,.045,mt,-.28,BY+.145+k*.1,-D/2+.35,g);
    OB(bx-D/2,bx+D/2,bz-W/2,bz+W/2);
    // 腳踏
    const fz=bz+.2, f=grp(bx+D/2+.24,fz,Math.PI/2); B(1.16,.035,.34,lac,0,.2,0,f); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,.19,.05,lac,sx*.52,.095,sz*.13,f); B(1.0,.05,.02,lac,0,.15,.14,f); OB(bx+D/2+.07,bx+D/2+.41,fz-.58,fz+.58);
    // bedside: a small cabinet against the window wall, right by the pillow; the lamp, a covered cup
    const cx=bx+D/2+.27, cz=HM.z0+.23, cg=grp(cx,cz); B(.44,.5,.38,teak,0,.31,0,cg); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.035,.08,.035,teakD,sx*.19,.03,sz*.16,cg); B(.48,.025,.42,teakD,0,.572,0,cg); front(cg,.4,.13,0,.48,.19,teak,teakD); front(cg,.4,.3,0,.24,.19,teak,teakD,'l'); OB(cx-.24,cx+.24,cz-.21,cz+.21);
    deskLamp(cx-.08,.585,cz-.03); L([[0,0],[.025,0],[.042,.035],[.045,.06],[.043,.062],[.02,.075],[.008,.085],[0,.087]],porc,cx+.13,.585,cz+.1); }
  // 衣櫥: two doors, one with a long looking-glass, a drawer below
  // a plain wooden chair, its back toward local −z; with arms for guests
  function seat(x,z,yaw,pad,arms){ const c=grp(x,z,yaw), w=arms?.52:.44, e0=w/2-.03; B(w,.035,.44,teak,0,.44,0,c); for(const sx of [-1,1]){ B(.035,arms?.66:.44,.035,teakD,sx*e0,arms?.33:.22,.19,c); B(.035,.94,.035,teakD,sx*e0,.47,-.2,c); B(.025,.025,.36,teakD,sx*e0,.2,0,c); if(arms) B(.045,.025,.43,teak,sx*e0,.665,0,c); } B(w-.04,.07,.025,teak,0,.9,-.2,c); for(const dx of [-.1,0,.1]) B(.04,.4,.014,teak,dx,.67,-.2,c); soft(w-.06,.04,.4,.016,pad,0,.477,.005,c); OB(x-.26,x+.26,z-.26,z+.26); }
  // 五斗櫃 against the end wall, a plain vase and an old photograph of the ferry on it; a hanging scroll above
  { const W=1.2, D=.46, HH=.94, HX0=-9.88, x=HX0-.02-D/2, z=-2.86, g=grp(x,z,-Math.PI/2); B(W,HH-.1,D,teak,0,HH/2+.02,0,g); B(W+.05,.03,D+.04,teakD,0,HH,.005,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,.08,.05,teakD,sx*(W/2-.04),.04,sz*(D/2-.04),g);
    for(const sx of [-1,1]) front(g,W/2-.03,.17,sx*(W/4),HH-.13,D/2+.004,teak,teakD); for(let k=0;k<3;k++) for(const sx of [0]) front(g,W-.04,.2,0,.2+k*.225,D/2+.004,teak,teakD); OB(x-D/2,x+D/2,z-W/2,z+W/2);
    L([[0,0],[.05,0],[.075,.05],[.08,.11],[.05,.18],[.026,.22],[.032,.25]],m(0x9fb2a4,.22,{side:THREE.DoubleSide}),-.32,HH+.016,0,g); for(let k=0;k<4;k++) tube([[-.32,HH+.2,0],[-.32+(k-1.5)*.05,HH+.42,.02*(k%2)],[-.32+(k-1.5)*.13,HH+.58+.05*(k%3),.03]],.0035,m(0x5a4a36,.9),g,8);
    { const R=rnd(77); for(let k=0;k<26;k++){ const b=k%4, u=.35+R()*.65; const o=new THREE.Mesh(new THREE.SphereGeometry(.013,8,6),m(0xf0ead8,.8)); o.position.set(-.32+(b-1.5)*.13*u+(R()-.5)*.03,HH+.2+(.38+.05*(b%3))*u,.03*u+(R()-.5)*.03); g.add(o); } }
    const ph=textCanvas(512,360,(c,w,h)=>{ const q=c.createLinearGradient(0,0,0,h); q.addColorStop(0,'#cfc3a8'); q.addColorStop(.48,'#b3a486'); q.addColorStop(.5,'#8b7d62'); q.addColorStop(1,'#a59778'); c.fillStyle=q; c.fillRect(0,0,w,h); c.fillStyle='#8d8068'; c.beginPath(); c.moveTo(0,176); c.quadraticCurveTo(130,110,260,165); c.quadraticCurveTo(390,120,512,172); c.lineTo(512,182); c.lineTo(0,182); c.fill();
      c.strokeStyle='#4a3f2e'; c.lineWidth=5; for(let i=0;i<5;i++){ c.beginPath(); c.moveTo(150,262+i*5); c.quadraticCurveTo(260,274+i*5,372,256+i*5); c.stroke(); } c.fillStyle='#3a3226'; c.fillRect(300,196,13,62); c.beginPath(); c.arc(306,188,9,0,7); c.fill(); c.beginPath(); c.ellipse(306,182,20,6,0,0,7); c.fill(); c.lineWidth=3; c.beginPath(); c.moveTo(330,120); c.lineTo(296,300); c.stroke(); });
    const fr=grp(0,0); scene.remove(fr); g.add(fr); fr.position.set(.24,HH+.12,-.04); fr.rotation.x=-.14; B(.3,.22,.014,teakD,0,0,0,fr); const pm=new THREE.Mesh(new THREE.PlaneGeometry(.25,.175),new THREE.MeshStandardMaterial({map:ph,roughness:.7})); pm.position.z=.009; fr.add(pm);
    // the scroll: ink lake and hills
    const sc=textCanvas(512,1152,(c,w,h)=>{ c.fillStyle='#e7dcc3'; c.fillRect(0,0,w,h); const R=rnd(51); const hill=(y,a,col)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(0,h); c.lineTo(0,y); for(let x=0;x<=w;x+=8) c.lineTo(x,y-a*(Math.sin(x/w*Math.PI*1.3+y)*.6+Math.sin(x/70+y)*.22+Math.sin(x/23)*.05)); c.lineTo(w,h); c.fill(); };
      hill(430,150,'rgba(70,74,72,.22)'); hill(520,120,'rgba(58,62,60,.3)'); hill(610,70,'rgba(44,46,44,.42)'); const q=c.createLinearGradient(0,590,0,760); q.addColorStop(0,'rgba(231,220,195,0)'); q.addColorStop(.45,'rgba(231,220,195,1)'); q.addColorStop(1,'rgba(231,220,195,1)'); c.fillStyle=q; c.fillRect(0,590,w,h); c.fillStyle='#e7dcc3'; c.fillRect(0,758,w,h);
      c.strokeStyle='rgba(50,48,44,.2)'; for(let i=0;i<16;i++){ const y=780+i*17, x=R()*w*.6; c.lineWidth=1+R(); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+80,y-4,x+120+R()*120,y); c.stroke(); } c.strokeStyle='rgba(36,34,30,.8)'; c.lineWidth=5; c.beginPath(); c.moveTo(150,900); c.quadraticCurveTo(230,914,300,896); c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(262,900); c.lineTo(258,862); c.stroke(); });
    const sg=grp(HX0-.03,z,-Math.PI/2,0); B(.52,1.36,.006,m(0x8f8671,.95),0,1.98,-.012,sg); const sm=new THREE.Mesh(new THREE.PlaneGeometry(.42,.945),new THREE.MeshStandardMaterial({map:sc,roughness:.95})); sm.position.set(0,1.98,.0); sg.add(sm); for(const y of [1.3,2.66]){ const r=C(.014,.014,.58,teakD,0,y,0,sg); r.rotation.z=Math.PI/2; } }

  // ---- 籐椅 (both rooms): a bent-cane frame, woven seat and back
  const caneM=m(0xa67c46,.6), weave=new THREE.MeshStandardMaterial({map:texRep(T.rattan,3,3),roughness:.75,side:THREE.DoubleSide,color:0xe6d2ae});
  function cane(x,z,yaw,cush=sage){ const g=grp(x,z,yaw), r=.017;   // faces local −z
    for(const sx of [-1,1]){ tube([[sx*.27,0,-.27],[sx*.28,.35,-.27],[sx*.29,.58,-.24],[sx*.3,.63,-.05],[sx*.28,.66,.18],[sx*.24,.78,.27]],r,caneM,g,28); tube([[sx*.24,0,.25],[sx*.24,.4,.22],[sx*.24,.86,.31]],r,caneM,g,16); tube([[sx*.27,.16,-.26],[sx*.24,.16,.24]],.011,caneM,g,4); }
    tube([[-.24,.84,.305],[-.17,.95,.335],[0,.99,.345],[.17,.95,.335],[.24,.84,.305]],r,caneM,g,20); tube([[-.27,.38,-.27],[.27,.38,-.27]],r,caneM,g,4); tube([[-.24,.38,.22],[.24,.38,.22]],r,caneM,g,4); tube([[-.27,.16,-.26],[.27,.16,-.26]],.011,caneM,g,4);
    B(.52,.022,.49,weave,0,.39,-.025,g); const s=new THREE.Shape(); s.moveTo(-.235,0); s.lineTo(.235,0); s.lineTo(.235,.44); s.quadraticCurveTo(.17,.585,0,.59); s.quadraticCurveTo(-.17,.585,-.235,.44); s.closePath(); const q=new THREE.ShapeGeometry(s,10); const bk=new THREE.Mesh(q,weave); bk.position.set(0,.4,.225); bk.rotation.x=.2; g.add(sh(bk));
    soft(.45,.05,.43,.022,cush,0,.428,-.02,g); OB(x-.31,x+.31,z-.31,z+.31); }
  function teaTable(x,z){ const g=grp(x,z); C(.27,.27,.025,teak,0,.56,0,g,32); C(.25,.25,.03,teakD,0,.535,0,g,32); for(let k=0;k<3;k++){ const a=k*Math.PI*2/3+.5; tube([[Math.cos(a)*.17,.53,Math.sin(a)*.17],[Math.cos(a)*.13,.28,Math.sin(a)*.13],[Math.cos(a)*.23,0,Math.sin(a)*.23]],.016,teakD,g,12); }
    const pot=m(0x7a4530,.5); L([[0,0],[.045,0],[.062,.03],[.055,.065],[.025,.078],[.01,.082],[.012,.095],[0,.097]],pot,-.05,.573,.02,g); tube([[-.0,.61,.02],[.035,.62,.02],[.05,.645,.02]],.007,pot,g,8); for(const [a,b] of [[.1,-.08],[.13,.08]]) L([[0,0],[.017,0],[.028,.03],[.026,.031]],porc,a,.573,b,g); OB(x-.27,x+.27,z-.27,z+.27); }
  // a rush mat, woven in squares, under the chairs
  function mat(x,z,w,d){ const t=textCanvas(512,512,(c,W,H)=>{ const n=8,u=W/n; for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const a=(i+j)%2; c.fillStyle=a?'#a99467':'#a08b5f'; c.fillRect(i*u,j*u,u,u); c.strokeStyle='rgba(84,66,36,.3)'; c.lineWidth=1.5; for(let k=0;k<u;k+=6){ c.beginPath(); if(a){ c.moveTo(i*u+k,j*u); c.lineTo(i*u+k,j*u+u); } else { c.moveTo(i*u,j*u+k); c.lineTo(i*u+u,j*u+k); } c.stroke(); } } });
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/1.6,d/1.6); const o=new THREE.Mesh(new THREE.BoxGeometry(w,.01,d),new THREE.MeshStandardMaterial({map:t,roughness:.95})); o.position.set(x,.021,z); o.receiveShadow=true; scene.add(o); B(w+.06,.008,d+.06,m(0x5d5238,.95),x,.018,z); }
  { const top=3.5+RISE*3.23/5.62-.15; pendant(-11.6,-1.6,top-.12); pendant(HM.dx,2.4,top); pendant(-8.95,-1.9,3.5+RISE*3.23/5.62*(1-1.92/3.23)**1.26-.1); }

  /* ---------------- 南間：孝親房 ---------------- */
  // two single beds side by side with room to walk round each, the mattress top at 50 cm so it is easy to sit down and get up
  { const xc=(G.x0+G.x1)/2, BW=1.1, BL=2.04, gap=.62, H=.5;
    const bed=(x,q)=>{ const g=grp(x,Z0+.05+BL/2); for(const sx of [-1,1]){ B(.06,1.02,.06,teakD,sx*(BW/2-.03),.51,-BL/2+.03,g); B(.06,.6,.06,teakD,sx*(BW/2-.03),.3,BL/2-.03,g); B(.035,.16,BL-.08,teak,sx*(BW/2-.03),.33,0,g); }
      B(BW-.1,.07,.045,teak,0,.98,-BL/2+.03,g); B(BW-.1,.06,.035,teak,0,.6,-BL/2+.03,g); for(let k=0;k<7;k++) B(.03,.33,.016,teak,-.39+k*.13,.785,-BL/2+.03,g);
      B(BW-.1,.06,.04,teak,0,.57,BL/2-.03,g); B(BW-.1,.16,.03,teak,0,.33,BL/2-.03,g); B(BW-.08,.03,BL-.1,cyp,0,.36,0,g);
      soft(BW-.1,.13,BL-.12,.04,linen,0,H-.065,0,g); soft(.62,.11,.36,.045,cotton,0,H+.05,-BL/2+.3,g); soft(BW-.04,.07,1.28,.03,q,0,H+.03,.31,g); soft(BW-.03,.035,.26,.014,linen,0,H+.06,-.3,g);
      OB(x-BW/2,x+BW/2,Z0,Z0+.05+BL); };
    const dx=(BW+gap)/2; bed(xc-dx,indigo); bed(xc+dx,sage);
    const cg=grp(xc,Z0+.25); B(.48,.46,.4,teak,0,.31,0,cg); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.035,.08,.035,teakD,sx*.2,.04,sz*.17,cg); B(.52,.025,.44,teakD,0,.552,0,cg); front(cg,.44,.14,0,.45,.2,teak,teakD); front(cg,.44,.26,0,.23,.2,teak,teakD); OB(xc-.26,xc+.26,Z0,Z0+.47);
    deskLamp(xc,.566,Z0+.19,1.3); for(const sx of [-1,1]) L([[0,0],[.025,0],[.042,.035],[.045,.06],[.043,.062],[.02,.075],[.008,.085],[0,.087]],porc,xc+sx*.17,.566,Z0+.34);
    const m0=(x,z,w,d)=>mat(x,z,w,d); m0(xc,Z0+1.42,.5,1.1);
    const pic=textCanvas(1536,420,(c,w,h)=>{ c.fillStyle='#e7dec8'; c.fillRect(0,0,w,h); const hill=(y,a,col,p)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(0,y+60); for(let x=0;x<=w;x+=8) c.lineTo(x,y-a*Math.max(0,.45*Math.sin(x/w*Math.PI*2.2+p)+.3*Math.sin(x/150+p)+.1*Math.sin(x/47)+.35)); c.lineTo(w,y+60); c.fill(); };
        hill(230,110,'rgba(84,90,88,.2)',.4); hill(236,80,'rgba(66,72,70,.28)',2.1); hill(242,44,'rgba(46,50,48,.42)',4.2); const q=c.createLinearGradient(0,226,0,300); q.addColorStop(0,'rgba(231,222,200,0)'); q.addColorStop(.5,'rgba(231,222,200,1)'); c.fillStyle=q; c.fillRect(0,226,w,h); const R=rnd(29); for(let i=0;i<22;i++){ const x=R()*w, y=285+R()*110; c.strokeStyle='rgba(60,58,52,.16)'; c.lineWidth=1+R(); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+60,y-3,x+90+R()*90,y); c.stroke(); }
        c.strokeStyle='rgba(38,36,32,.8)'; c.lineWidth=5; c.beginPath(); c.moveTo(1010,322); c.quadraticCurveTo(1070,332,1130,319); c.stroke(); });
    B(1.9,.55,.02,teakD,xc,1.95,Z0+.02); const pm=new THREE.Mesh(new THREE.PlaneGeometry(1.81,.47),new THREE.MeshStandardMaterial({map:pic,roughness:.95})); pm.position.set(xc,1.95,Z0+.032); scene.add(pm); }
  // the wardrobe and the dressing table along the end wall
  { const W=1.12, D=.56, H=1.92, x=G.x1-.04-D/2, z=-1.02, g=grp(x,z,-Math.PI/2); B(W,H-.1,D,teak,0,H/2+.05,0,g); B(W+.06,.05,D+.05,teakD,0,H+.02,.01,g); B(W+.02,.08,D+.02,teakD,0,.06,0,g); front(g,W-.06,.24,0,.25,D/2+.004,teak,teakD); for(const sx of [-1,1]) front(g,W/2-.04,1.42,sx*(W/4-.005),1.12,D/2+.004,teak,teakD,sx<0?'l':'r'); OB(x-D/2,x+D/2,z-W/2,z+W/2); }
  { const W=1.0, D=.44, H=.72, x=G.x1-.05-D/2, z=.62, g=grp(x,z,-Math.PI/2); B(W,.035,D,teak,0,H,0,g); for(const sx of [-1,1]){ B(.3,.44,D-.04,teak,sx*.34,H-.24,0,g); for(const sz of [-1,1]) for(const e of [-1,1]) B(.035,.26,.035,teakD,sx*.34+e*.12,.13,sz*.16,g); for(const k of [0,1]) front(g,.27,.19,sx*.34,H-.125-k*.215,D/2-.016,teak,teakD); } B(.4,.09,D-.06,teak,0,H-.06,0,g);
    const mi=new THREE.Shape(); mi.absellipse(0,0,.29,.36,0,Math.PI*2); const mg=(k,dp,mt,zz)=>{ const o=new THREE.Mesh(new THREE.ExtrudeGeometry(mi,{depth:dp,bevelEnabled:false,curveSegments:32}),mt); o.scale.set(k,k,1); o.position.set(0,H+.48,zz); g.add(sh(o)); }; mg(1.09,.02,teakD,-.2); mg(1,.006,m(0xa3adab,.16,{metalness:.25}),-.178); for(const sx of [-1,1]) B(.03,.5,.03,teakD,sx*.34,H+.25,-.19,g); B(.7,.05,.03,teakD,0,H+.05,-.19,g);
    B(.2,.02,.05,teakD,.26,H+.03,.06,g); L([[0,0],[.035,0],[.045,.03],[.04,.05],[.015,.06],[0,.062]],porc,-.3,H+.018,.05,g); OB(x-D/2,x+D/2,z-W/2,z+W/2);
    const st=grp(x-.52,z); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.035,.4,.035,teakD,sx*.16,.2,sz*.13,st); B(.4,.04,.34,teak,0,.41,0,st); soft(.37,.045,.31,.018,sage,0,.45,0,st); OB(x-.72,x-.32,z-.17,z+.17); }
  // two cane chairs by the court window
  cane(23.5,1.3,-Math.PI/2-.3,indigo); teaTable(24.25,1.12); cane(25.0,1.3,Math.PI/2+.3,indigo);
  // 籐躺椅 by the window: a long cane chair with the legs up, the head toward the end wall
  { mat(24.85,Z1-.78,2.5,1.15); const g=grp(24.95,Z1-.72,Math.PI/2), rr=.018; const P=[[.86,1.02],[.42,.44],[-.05,.36],[-.5,.43],[-.95,.36]]; for(const sx of [-1,1]){ tube(P.map(([z,y])=>[sx*.29,y,z]),rr,caneM,g,40); tube([[sx*.31,0,.46],[sx*.32,.4,.44],[sx*.34,.66,.36],[sx*.34,.66,-.1],[sx*.32,.38,-.2],[sx*.31,0,-.24]],rr,caneM,g,36); tube([[sx*.28,0,-.88],[sx*.29,.37,-.86]],.014,caneM,g,4); tube([[sx*.31,.12,.45],[sx*.31,.12,-.23]],.011,caneM,g,4); B(.075,.022,.5,teak,sx*.34,.685,.13,g); }
    for(const [z,y] of [[.86,1.02],[-.95,.36]]) tube([[-.29,y,z],[.29,y,z]],rr,caneM,g,4); for(const z of [.46,-.24,-.88]) tube([[-.3,.12,z],[.3,.12,z]],.011,caneM,g,4);
    const cv=new THREE.CatmullRomCurve3(P.map(([z,y])=>new THREE.Vector3(0,y,z))).getPoints(36), pos=[], uv=[], idx=[]; cv.forEach((p,i)=>{ pos.push(-.275,p.y,p.z,.275,p.y,p.z); uv.push(0,i/9,1,i/9); if(i<36){ const a=i*2; idx.push(a,a+2,a+1,a+1,a+2,a+3); } }); const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); q.setIndex(idx); q.computeVertexNormals(); g.add(sh(new THREE.Mesh(q,weave)));
    const pl=grp(0,0); scene.remove(pl); g.add(pl); pl.position.set(0,.93,.7); pl.rotation.x=-.92; soft(.4,.08,.22,.035,cotton,0,0,0,pl); soft(.5,.035,.5,.015,tea,0,.46,-.62,g); OB(23.95,25.95,Z1-1.06,Z1-.38); }
  // a chest for the luggage, a hat and coat rail above it
  { const x=G.x0+.27, z=2.72, g=grp(x,z,Math.PI/2); B(1.0,.36,.42,teak,0,.24,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,.07,.05,teakD,sx*.44,.035,sz*.16,g); B(1.04,.025,.46,teakD,0,.43,0,g); front(g,.94,.28,0,.24,.212,teak,teakD); OB(x-.23,x+.23,z-.52,z+.52);
    B(1.1,.07,.025,teak,0,1.62,-.24,g); for(let k=0;k<5;k++){ const p=C(.01,.014,.09,teakD,-.44+k*.22,1.62,-.19,g,8); p.rotation.x=Math.PI/2-.25; } }
  // a night light by the door, low on the wall, for getting up in the dark
  { const gm=glowM(.4), x=G.x0+.03, z=-1.42; B(.03,.13,.1,teakD,x-.01,.36,z); B(.012,.09,.07,gm,x+.012,.36,z); lamp(x+.12,.36,z,.35,2.2,gm); }

  /* ---------------- 明間：起居廳 ---------------- */
  // the family's own sitting room between the two bedrooms. The tile floor stays, and so does a clear way from the court door to both rooms:
  // everything stands behind the line of the side doors, or against the walls in front of it.
  { const HX=19.6, W0=16.95+.07, W1=22.25-.07, cush=m(0x8a7a5c,.95), cushB=m(0x6f7a66,.95);
    // a wooden settee / armchair in the plain manner of the 1950s: flat arms, slatted back, loose cushions. Faces local +z
    const sofa=(x,z,yaw,n)=>{ const g=grp(x,z,yaw), sw=.58, W=n*sw+.16, D=.74; for(const sx of [-1,1]){ const X=sx*(W/2-.03); B(.05,.6,.05,teakD,X,.3,D/2-.05,g); B(.05,.82,.05,teakD,X,.41,-D/2+.05,g); B(.09,.03,D-.02,teak,X,.615,0,g); B(.03,.04,D-.12,teak,X,.2,0,g); for(const k of [-.12,.04,.2]) B(.018,.3,.035,teak,X,.44,k,g); }
      B(W-.08,.06,.04,teak,0,.31,D/2-.06,g); B(W-.08,.06,.04,teak,0,.31,-D/2+.06,g); B(W-.08,.02,D-.14,cyp,0,.33,0,g); B(W-.08,.06,.035,teak,0,.84,-D/2+.05,g); B(W-.08,.04,.03,teak,0,.44,-D/2+.05,g); const ns=n*5; for(let k=0;k<ns;k++) B(.03,.36,.014,teak,-(W-.2)/2+(W-.2)*(k+.5)/ns,.64,-D/2+.05,g);
      for(let k=0;k<n;k++){ const cx=(k-(n-1)/2)*sw; soft(sw-.015,.11,D-.16,.04,cush,cx,.4,.02,g); const b=grp(0,0); scene.remove(b); g.add(b); b.position.set(cx,.62,-D/2+.15); b.rotation.x=-.16; soft(sw-.04,.34,.11,.045,cush,0,0,0,b); }
      const c=Math.abs(Math.cos(yaw))>.5; OB(x-(c?W:D)/2,x+(c?W:D)/2,z-(c?D:W)/2,z+(c?D:W)/2); };
    const zs=-3.5; sofa(HX,zs,0,3); for(const s of [-1,1]) sofa(HX+s*1.78,-2.2,-s*Math.PI/2,1);
    mat(HX,-2.3,3.9,2.3);
    // the low table: tea things and a dish of oranges
    { const g=grp(HX,-2.3); B(1.15,.035,.58,teak,0,.42,0,g); B(1.05,.05,.48,teakD,0,.385,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.045,.38,.045,teakD,sx*.5,.19,sz*.22,g); B(1.0,.018,.44,teak,0,.14,0,g); OB(HX-.58,HX+.58,-2.59,-2.01);
      const Y=.438; B(.36,.018,.24,teakD,-.22,Y+.009,0,g); L([[0,0],[.045,0],[.062,.03],[.055,.065],[.025,.078],[.01,.082],[.012,.095],[0,.097]],m(0x7a4530,.5),-.3,Y+.018,.0,g); for(const [a,b] of [[-.18,-.06],[-.11,-.06],[-.18,.05],[-.11,.05]]) L([[0,0],[.017,0],[.028,.03],[.026,.031]],porc,a,Y+.018,b,g);
      L([[0,0],[.06,0],[.065,.012],[.13,.045],[.128,.05]],m(0x9fb2a4,.25,{side:THREE.DoubleSide}),.28,Y,0,g); const or=m(0xc98a3a,.6); for(const [a,b,h] of [[-.045,-.02,.05],[.04,-.035,.05],[.0,.045,.05],[0,0,.105]]){ const o=new THREE.Mesh(new THREE.SphereGeometry(.037,14,10),or); o.position.set(.28+a,Y+h,b); g.add(sh(o)); } B(.2,.006,.28,paper,.46,Y+.003,.1,g); }
    // over the settee: one large quiet ink painting (its place can take a family photograph)
    { const pt=textCanvas(1200,680,(c,w,h)=>{ c.fillStyle='#e6dcc5'; c.fillRect(0,0,w,h); const R=rnd(83); const hill=(y,a,col,p)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(0,y+90); for(let x=0;x<=w;x+=6) c.lineTo(x,y-a*Math.max(0,.55*Math.sin(x/w*Math.PI*1.6+p)+.22*Math.sin(x/110+p)+.07*Math.sin(x/33)+.3)); c.lineTo(w,y+90); c.fill(); };
        hill(330,230,'rgba(90,96,94,.17)',.2); hill(360,170,'rgba(70,76,74,.24)',1.7); hill(385,90,'rgba(50,54,52,.36)',3.9); const q=c.createLinearGradient(0,370,0,480); q.addColorStop(0,'rgba(230,220,197,0)'); q.addColorStop(.55,'rgba(230,220,197,1)'); c.fillStyle=q; c.fillRect(0,370,w,h);
        // the house on its terrace over the lake, a few trees
        c.fillStyle='rgba(52,50,46,.75)'; const ro=(x,y,k)=>{ c.beginPath(); c.moveTo(x-46*k,y); c.quadraticCurveTo(x-30*k,y-14*k,x-34*k,y-18*k); c.lineTo(x+34*k,y-18*k); c.quadraticCurveTo(x+30*k,y-14*k,x+46*k,y); c.fill(); c.fillStyle='rgba(150,120,96,.45)'; c.fillRect(x-36*k,y,72*k,16*k); c.fillStyle='rgba(52,50,46,.75)'; }; ro(800,452,1); ro(884,462,.9); ro(724,464,.8);
        for(let i=0;i<60;i++){ const x=600+R()*380, y=478+R()*16; c.fillStyle=`rgba(60,68,56,${.12+R()*.25})`; c.beginPath(); c.ellipse(x,y,10+R()*22,6+R()*12,0,0,7); c.fill(); } for(let i=0;i<26;i++){ const x=R()*w, y=530+R()*130; c.strokeStyle='rgba(60,58,52,.15)'; c.lineWidth=1+R()*1.5; c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+70,y-4,x+110+R()*100,y); c.stroke(); } c.strokeStyle='rgba(38,36,32,.8)'; c.lineWidth=5; c.beginPath(); c.moveTo(300,584); c.quadraticCurveTo(360,596,424,580); c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(390,584); c.lineTo(386,548); c.stroke(); });
      B(1.62,.98,.025,teakD,HX,2.0,Z0-.0+.02); B(1.52,.88,.01,m(0xd8cdb4,.95),HX,2.0,Z0+.034); const o=new THREE.Mesh(new THREE.PlaneGeometry(1.32,.748),new THREE.MeshStandardMaterial({map:pt,roughness:.95})); o.position.set(HX,2.0,Z0+.042); scene.add(o); }
    // side tables in the back corners: a lamp on one, narcissus in a dish on the other
    for(const s of [-1,1]){ const x=HX+s*1.38, z=-3.62, g=grp(x,z); B(.46,.03,.46,teak,0,.56,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.035,.55,.035,teakD,sx*.19,.275,sz*.19,g); B(.38,.016,.38,teak,0,.2,0,g); OB(x-.23,x+.23,z-.23,z+.23);
      if(s<0) deskLamp(x,.576,z,1.4); else { L([[0,0],[.09,0],[.13,.035],[.135,.055],[.128,.055],[.12,.04],[0,.03]],m(0xdfe2da,.25,{side:THREE.DoubleSide}),0,.576,0,g); const lf=m(0x4f6b3e,.75,{side:THREE.DoubleSide}), R=rnd(61); for(let k=0;k<5;k++){ const a=k*1.26, o=new THREE.Mesh(new THREE.SphereGeometry(.026,10,8),m(0xb79a6c,.8)); o.scale.y=1.2; o.position.set(Math.cos(a)*.05,.63,Math.sin(a)*.05); g.add(o); for(let j=0;j<4;j++){ const e=a+(R()-.5)*1.6, l=.2+R()*.1; tube([[Math.cos(a)*.05,.645,Math.sin(a)*.05],[Math.cos(a)*.05+Math.cos(e)*.02,.645+l*.6,Math.sin(a)*.05+Math.sin(e)*.02],[Math.cos(a)*.05+Math.cos(e)*.07,.645+l,Math.sin(a)*.05+Math.sin(e)*.07]],.005,lf,g,6); if(j===0){ for(let f=0;f<4;f++){ const b=new THREE.Mesh(new THREE.SphereGeometry(.012,8,6),m(f?0xf4f0e2:0xe2b84e,.8)); b.position.set(Math.cos(a)*.05+Math.cos(e)*.05+(R()-.5)*.04,.655+l+(R()-.5)*.03,Math.sin(a)*.05+Math.sin(e)*.05+(R()-.5)*.04); g.add(b); } } } } } }
    // front, 頭家 side: a cabinet with a valve radio; front, parents' side: a bench to change shoes on
    { const W=1.15, D=.42, H=.78, x=W0+D/2+.02, z=2.45, g=grp(x,z,Math.PI/2); B(W,H-.14,D,teak,0,H/2+.05,0,g); B(W+.05,.03,D+.04,teakD,0,H,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.045,.12,.045,teakD,sx*(W/2-.05),.06,sz*(D/2-.05),g); for(const sx of [-1,1]) front(g,W/2-.03,.52,sx*W/4,.42,D/2+.004,teak,teakD,sx<0?'l':'r'); OB(x-D/2,x+D/2,z-W/2,z+W/2);
      const cloth=textCanvas(256,128,(c,w,h)=>{ c.fillStyle='#b39a6b'; c.fillRect(0,0,w,h); for(let y=0;y<h;y+=4) for(let xx=0;xx<w;xx+=4){ c.fillStyle=(xx+y)%8?'rgba(90,66,34,.35)':'rgba(235,214,164,.35)'; c.fillRect(xx,y,2,2); } }); const Y=H+.016; B(.52,.31,.22,teak,-.18,Y+.165,-.03,g); B(.54,.018,.24,teakD,-.18,Y+.325,-.03,g); const sp=new THREE.Mesh(new THREE.PlaneGeometry(.45,.15),new THREE.MeshStandardMaterial({map:cloth,roughness:.95})); sp.position.set(-.18,Y+.215,.082); g.add(sp);
      const dl=glowM(.25); B(.3,.05,.006,dl,-.18,Y+.095,.083,g); for(const sx of [-1,1]){ const k=C(.022,.022,.022,teakD,-.18+sx*.2,Y+.075,.092,g,16); k.rotation.x=Math.PI/2; }
      L([[0,0],[.055,0],[.085,.06],[.09,.13],[.055,.21],[.03,.25],[.038,.29]],m(0x6b4a34,.55,{side:THREE.DoubleSide}),.34,Y,0,g); const gr=m(0x4d6340,.8,{side:THREE.DoubleSide}); for(let k=0;k<5;k++) { const a=k*1.3; tube([[.34,Y+.27,0],[.34+Math.cos(a)*.05,Y+.46,Math.sin(a)*.04],[.34+Math.cos(a)*.17,Y+.6-(k%2)*.06,Math.sin(a)*.12]],.004,m(0x5b4a34,.9),g,8); for(let j=0;j<6;j++){ const u=.45+j*.1, o=new THREE.Mesh(new THREE.SphereGeometry(.03,8,5),gr); o.scale.set(1,.18,.5); o.rotation.set(j,a+j,.4); o.position.set(.34+Math.cos(a)*.17*u,Y+.27+.33*u,Math.sin(a)*.12*u); g.add(sh(o)); } } }
    { const W=1.15, D=.36, x=W1-D/2-.02, z=2.45, g=grp(x,z,-Math.PI/2); B(W,.04,D,teak,0,.43,0,g); for(const sx of [-1,1]) B(.04,.41,D-.03,teak,sx*(W/2-.04),.205,0,g); B(W-.1,.025,D-.05,teak,0,.18,0,g); soft(W-.08,.045,D-.04,.018,cushB,0,.47,0,g); OB(x-D/2,x+D/2,z-W/2,z+W/2);
      for(const [a,mt] of [[-.32,cush],[-.02,cushB],[.28,m(0x3d4c62,.95)]]) for(const e of [-.05,.05]) B(.085,.045,.24,mt,a+e,.215,.02,g); }
    // the light: three milk-glass bowls on a plain wooden bar frame
    { const y=2.62, gm=glowM(), g=grp(HX,-1.0); C(.008,.008,roofUnder(-1)-y,ink,0,(roofUnder(-1)+y)/2,0,g,6); C(.05,.06,.05,teakD,0,y,0,g,18); for(let k=0;k<3;k++){ const a=k*Math.PI*2/3+Math.PI/6, X=Math.cos(a)*.34, Zz=Math.sin(a)*.34; const b=B(.35,.03,.03,teak,X/2,y,Zz/2,g); b.rotation.y=-a; C(.022,.034,.06,brass,X,y-.035,Zz,g); L([[.035,0],[.08,-.025],[.125,-.075],[.14,-.12],[.13,-.155],[.08,-.18],[0,-.188]],gm,X,y-.055,Zz,g,26); } lamp(HX,y-.36,-1.0,4.6,7,gm); }
  }
  pendant(24.7,.9);
  /* ---------------- 把三間填滿：牆上、地上的大件 ---------------- */
  // 掛鏡線: a slim picture rail round each room at 2.72 m, as in the better houses of the 1930s–50s; it brings the tall walls down
  { const Y=2.72, rail=(x0,x1,court)=>{ const w=x1-x0, xc=(x0+x1)/2; B(w,.055,.03,teakD,xc,Y,Z0+.018); if(court) B(w,.055,.03,teakD,xc,Y,Z1-.068); B(.03,.055,Z1-Z0,teakD,x0+.018,Y,0); B(.03,.055,Z1-Z0,teakD,x1-.018,Y,0); };
    rail(N.x0+.02,N.x1,true); rail(G.x0,G.x1-.02,true); rail(17.02,22.18,false); }
  // a pleated cloth panel hanging from y1 to y0, w wide, facing local +z
  function hang(g,x,z,w,y0,y1,mt,folds=6){ const nu=folds*6, pos=[], uv=[], idx=[]; for(let j=0;j<=8;j++) for(let i=0;i<=nu;i++){ const v=j/8,u=i/nu; pos.push(x-w/2+w*u+Math.sin(v*2+u*9)*.004,y1+(y0-y1)*v,z+Math.sin(u*Math.PI*2*folds)*(.016+.012*v)); uv.push(u,v); }
    for(let j=0;j<8;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i; idx.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2); } const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); q.setIndex(idx); q.computeVertexNormals(); const o=new THREE.Mesh(q,mt); g.add(o); return sh(o); }
  // linen curtains drawn to either side of the two bedroom windows
  { const cl=(courtAxis-entryWall)/roomWidthScale; for(const [R,s,c] of [[N,-1,0x9aa088],[G,1,0xa8977a]]){ const wx=19.6+s*(cl-.57)*roomWidthScale, g=grp(wx,Z1-.13,Math.PI), mt=m(c,.97,{side:THREE.DoubleSide}); const rod=C(.012,.012,1.98,teakD,0,2.63,0,g,10); rod.rotation.z=Math.PI/2; for(const e of [-1,1]){ const k=new THREE.Mesh(new THREE.SphereGeometry(.024,12,8),teakD); k.position.set(e*.99,2.63,0); g.add(k); hang(g,e*.74,0,.4,.94,2.61,mt,5); } } }
  // 觀音棕竹 in a glazed pot
  function palm(x,z,H=1.7,seed=5,potM=m(0x4f5b52,.3)){ const g=grp(x,z), R=rnd(seed*97+3); L([[0,0],[.13,0],[.17,.06],[.2,.26],[.215,.3],[.195,.3],[.185,.25]],potM,0,0,0,g,28); const so=C(.183,.183,.02,m(0x3b2f24,1),0,.25,0,g,24); so.castShadow=false;
    const pos=[], idx=[]; const blade=(p,d,len,w)=>{ const up=new THREE.Vector3(0,1,0), sd=new THREE.Vector3().crossVectors(d,up).normalize().multiplyScalar(w), n=pos.length/3, a=p.clone().addScaledVector(d,len*.12), b=p.clone().addScaledVector(d,len*.6).add(new THREE.Vector3(0,-len*.05,0)), t=p.clone().addScaledVector(d,len).add(new THREE.Vector3(0,-len*.24,0));
        for(const v of [a.clone().addScaledVector(sd,-.55),a.clone().addScaledVector(sd,.55),b.clone().sub(sd),b.clone().add(sd),t.clone().addScaledVector(sd,-.45),t.clone().addScaledVector(sd,.45)]) pos.push(v.x,v.y,v.z); idx.push(n,n+2,n+1,n+1,n+2,n+3,n+2,n+4,n+3,n+3,n+4,n+5); };
    for(let k=0;k<8;k++){ const a=k*2.4, r=.03+R()*.09, h=H*(.45+.55*R()), lx=Math.cos(a)*(r+.09), lz=Math.sin(a)*(r+.09); tube([[Math.cos(a)*r,.25,Math.sin(a)*r],[Math.cos(a)*(r+.03),.25+(h-.25)*.5,Math.sin(a)*(r+.03)],[lx,h,lz]],.009,m(0x6a5a38,.9),g,8);
      for(let f=0;f<4;f++){ const fa=a+f*1.7+R()*.6, y=h-f*.17, el=.35+R()*.4, dir=new THREE.Vector3(Math.cos(fa)*Math.cos(el),Math.sin(el),Math.sin(fa)*Math.cos(el)), tip=new THREE.Vector3(lx*(y/h),y,lz*(y/h)), hub=tip.clone().addScaledVector(dir,.13+R()*.06); tube([tip.toArray(),hub.toArray()],.0035,m(0x5d6b3c,.9),g,2);
        for(let b=0;b<7;b++){ const t=(b-3)*.36, d=dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),t); d.y=dir.y*.55*(1-Math.abs(b-3)*.12); d.normalize(); blade(hub,d,.23+R()*.05,.0165); } } }
    const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); q.setIndex(idx); q.computeVertexNormals(); g.add(sh(new THREE.Mesh(q,m(0x4a6340,.7,{side:THREE.DoubleSide})))); OB(x-.22,x+.22,z-.22,z+.22); }
  // a standing lamp with a linen shade
  function floorLamp(x,z){ const g=grp(x,z), gm=glowM(.5); L([[0,0],[.14,0],[.145,.02],[.05,.04],[.018,.07],[.014,.7],[.022,.73],[.014,.76],[.012,1.36],[0,1.37]],teakD,0,0,0,g,24); L([[.12,1.62],[.21,1.3]],gm,0,0,0,g,30); lamp(x,1.4,z,1.6,4,gm); OB(x-.14,x+.14,z-.14,z+.14); }
  // an open bookcase; the books are thin boxes in a few faded cloth colours
  function bookcase(x,z,yaw,W,H,seed){ const D=.32, g=grp(x,z,yaw), R=rnd(seed), n=5, cols=[0x5b4636,0x7a6a4e,0x48543f,0x3e4a5c,0x8a7f68,0x6b3d32,0xb3a88c].map(c=>m(c,.85)); for(const e of [-1,1]) B(.035,H,D,teak,e*(W/2-.018),H/2,0,g); B(W,H,.015,teakD,0,H/2,-D/2+.01,g); B(W+.05,.035,D+.04,teakD,0,H+.01,0,g); B(W,.08,D,teakD,0,.04,0,g);
    const st=(H-.1)/n; for(let k=0;k<n;k++){ const y=.09+k*st; B(W-.06,.024,D-.02,teak,0,y,0,g); let bx=-W/2+.06; const stop=W/2-.07-(k===1||k===3?.3:.04); while(bx<stop){ const w=.02+R()*.024, h=st*(.58+R()*.24); B(w,h,.17+R()*.05,cols[Math.floor(R()*cols.length)],bx+w/2,y+.012+h/2,-.01,g); bx+=w+.0015; }
      if(k===1){ for(let i=0;i<4;i++) B(.2,.026,.24,cols[(i*3+1)%7],W/2-.16,y+.026+i*.027,0,g); } if(k===3) L([[0,0],[.035,0],[.06,.05],[.055,.1],[.025,.14],[.03,.16]],m(0x9fb2a4,.25,{side:THREE.DoubleSide}),W/2-.16,y+.012,0,g); }
    const c=Math.abs(Math.cos(yaw))>.5; OB(x-(c?W:D)/2,x+(c?W:D)/2,z-(c?D:W)/2,z+(c?D:W)/2); }
  // a wool rug: one field, one plain border
  function rug(x,z,w,d,f,b){ B(w,.012,d,m(b,1),x,.022,z); B(w-.24,.014,d-.24,m(f,1),x,.0225,z); B(w-.3,.0145,d-.3,m(b,1),x,.0226,z); B(w-.33,.015,d-.33,m(f,1),x,.0227,z); }
  // a narrow hanging scroll of ink bamboo or orchid
  function scroll(x,y,z,yaw,seed,kind){ const t=textCanvas(256,1024,(c,w,h)=>{ c.fillStyle='#e7dcc3'; c.fillRect(0,0,w,h); const R=rnd(seed); if(kind==='bamboo'){ for(const [bx,a] of [[92,.8],[150,.45]]){ let X=bx,Y=h-60; for(let i=0;i<8;i++){ const nx=X+(R()-.35)*12, ny=Y-104; c.strokeStyle=`rgba(46,48,44,${a})`; c.lineWidth=11; c.beginPath(); c.moveTo(X,Y-5); c.lineTo(nx,ny+5); c.stroke(); if(i>2) for(let k=0;k<7;k++){ const an=.5+R()*2.1, l=52+R()*46, sx=nx+(R()-.5)*50, sy=ny+(R()-.5)*50; c.fillStyle=`rgba(40,42,38,${a*(.45+R()*.5)})`; c.beginPath(); c.moveTo(sx,sy); c.quadraticCurveTo(sx+Math.cos(an)*l*.5+6,sy+Math.sin(an)*l*.5-6,sx+Math.cos(an)*l,sy+Math.sin(an)*l); c.quadraticCurveTo(sx+Math.cos(an)*l*.5-6,sy+Math.sin(an)*l*.5+6,sx,sy); c.fill(); } X=nx; Y=ny; } } }
        else { for(let k=0;k<15;k++){ const d=(R()-.5)*330, u=330+R()*330; c.strokeStyle=`rgba(44,46,42,${.35+R()*.5})`; c.lineWidth=4+R()*5; c.beginPath(); c.moveTo(128+(R()-.5)*30,h-190); c.quadraticCurveTo(128+d*.25,h-190-u*.8,128+d*.8,h-190-u*.72); c.stroke(); } c.fillStyle='rgba(70,72,68,.35)'; c.beginPath(); c.moveTo(20,h-120); c.quadraticCurveTo(110,h-240,240,h-130); c.quadraticCurveTo(130,h-90,20,h-120); c.fill(); for(let k=0;k<4;k++){ const X=70+R()*120, Y=h-560-R()*130; for(let p=0;p<5;p++){ c.fillStyle='rgba(60,62,58,.45)'; c.beginPath(); c.ellipse(X+Math.cos(p*1.26)*14,Y+Math.sin(p*1.26)*14,15,5,p*1.26,0,7); c.fill(); } } } });
    const g=grp(x,z,yaw,y); B(.4,1.42,.006,m(0x8f8671,.95),0,0,0,g); const o=new THREE.Mesh(new THREE.PlaneGeometry(.29,1.16),new THREE.MeshStandardMaterial({map:t,roughness:.95})); o.position.z=.006; g.add(o); for(const e of [-1,1]){ const k=C(.013,.013,.46,teakD,0,e*.71,.002,g,10); k.rotation.z=Math.PI/2; } }

  // ---- 頭家臥房
  bookcase(-9.66,.26+.18,0,1.08,2.05,41); bookcase(-8.56,.26+.18,0,1.08,2.05,67);
  palm(HM.x1-.36,HM.z1-.36,1.6,3); scroll(-12.35,1.98,.29,0,43,'bamboo'); floorLamp(HM.x1-.3,1.25);
  rug(-9.1,2.6,2.0,2.7,0x6d5a45,0x4b4136);
  // 經櫃 against the inner wall: a low cabinet with closed doors for the sutras, two cloth-bound cases, a small censer and a vase on it
  { const W=2.1, D=.42, h=.96, x=HM.x1-.02-D/2, z=2.6, g=grp(x,z,-Math.PI/2); B(W,h-.1,D,teak,0,h/2+.02,0,g); B(W+.06,.035,D+.04,teakD,0,h,.005,g); B(W-.04,.07,D-.05,teakD,0,.035,0,g); for(let k=0;k<4;k++) front(g,W/4-.02,.76,-W/2+W/8+k*W/4,.49,D/2+.004,teak,teakD,k%2?'r':'l'); OB(x-D/2,x+D/2,z-W/2,z+W/2);
    const Y=h+.018; for(const [dx,k,mt] of [[-.72,0,indigo],[-.7,1,m(0x6d5e48,.9)],[-.73,2,indigo]]){ B(.34,.06,.24,mt,dx,Y+.03+k*.062,.01,g); B(.325,.045,.006,paper,dx,Y+.03+k*.062,.129,g); B(.045,.052,.004,cotton,dx-.12,Y+.032+k*.062,.133,g); }
    L([[0,0],[.045,0],[.05,.012],[.075,.03],[.08,.06],[.07,.075],[.074,.085],[.066,.085],[.06,.07],[0,.066]],brass,0,Y,.02,g);
    L([[0,0],[.045,0],[.07,.05],[.072,.1],[.04,.17],[.024,.21],[.03,.235]],m(0x9fb2a4,.22,{side:THREE.DoubleSide}),.74,Y,0,g); for(let k=0;k<3;k++) tube([[.74,Y+.2,0],[.74+(k-1)*.06,Y+.38,.02],[.74+(k-1)*.15,Y+.5+.05*(k%2),.03]],.0035,m(0x5a4a36,.9),g,8); }
  scroll(HM.x1-.03,1.98,2.15,-Math.PI/2,19,'orchid'); scroll(HM.x1-.03,1.98,3.05,-Math.PI/2,37,'bamboo');
  // one long desk: his Mac on the left, the sutra he copies on the first of every month on the right; the 經櫃 behind the chair
  { const X=-9.45, Z=2.6, W=2.1, D=.76, H=.74, g=grp(X,Z,Math.PI/2), alu=m(0xc9ccce,.32,{metalness:.75}), white=m(0xe9eaea,.5); B(W,.04,D,teak,0,H-.02,0,g); B(W-.08,.09,D-.08,teak,0,H-.085,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.055,H-.04,.055,teakD,sx*(W/2-.05),(H-.04)/2,sz*(D/2-.05),g); for(const sx of [-1,1]) front(g,.76,.075,sx*.46,H-.085,D/2-.036,teak,teakD); B(W-.14,.035,.03,teakD,0,.16,-D/2+.08,g); OB(X-D/2,X+D/2,Z-W/2,Z+W/2);
    const Y=H+.001, face=textCanvas(1024,576,(c,w,h)=>{ const a=c.createLinearGradient(0,0,w,h); a.addColorStop(0,'#6f8798'); a.addColorStop(.55,'#a9b3a6'); a.addColorStop(1,'#c9b594'); c.fillStyle=a; c.fillRect(0,0,w,h); for(const [y,al] of [[390,.25],[440,.32],[495,.4]]){ c.fillStyle=`rgba(62,78,82,${al})`; c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=16) c.lineTo(x,y+Math.sin(x*.006+y)*34+Math.sin(x*.017+y*2)*10); c.lineTo(w,h); c.fill(); }
        c.fillStyle='rgba(245,245,242,.55)'; c.fillRect(0,0,w,22); c.fillStyle='rgba(248,247,243,.94)'; c.fillRect(250,84,524,360); c.fillStyle='#dcdad4'; c.fillRect(250,84,524,28); for(const [k,col] of [[0,'#d0796d'],[1,'#d5b066'],[2,'#7fa878']]){ c.fillStyle=col; c.beginPath(); c.arc(268+k*18,98,5.5,0,7); c.fill(); } c.fillStyle='rgba(60,60,58,.55)'; for(let k=0;k<11;k++) c.fillRect(290,142+k*25,(k%4===3?250:430),5); c.fillStyle='rgba(245,245,242,.45)'; c.fillRect(330,520,364,42); });
    const mac=new THREE.Group(); mac.position.set(-.42,Y,-.16); g.add(mac); B(.15,.008,.13,alu,0,.004,.0,mac); const neck=B(.13,.17,.008,alu,0,.085,-.045,mac); neck.rotation.x=.12; const head=new THREE.Group(); head.position.set(0,.3,0); head.rotation.x=-.05; mac.add(head); B(.547,.37,.012,alu,0,.03,0,head); B(.543,.312,.002,ink,0,.056,.0068,head); B(.543,.05,.002,white,0,-.128,.0068,head);
    const scr=new THREE.Mesh(new THREE.PlaneGeometry(.522,.294),new THREE.MeshStandardMaterial({map:face,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.35,roughness:.35})); scr.position.set(0,.056,.0082); head.add(scr);
    B(.28,.008,.115,alu,-.42,Y+.004,.17,g); B(.268,.004,.1,white,-.42,Y+.009,.17,g); soft(.056,.018,.11,.008,white,-.18,Y+.009,.17,g); L([[0,0],[.036,0],[.04,.085],[.037,.085],[.034,.01],[0,.01]],porc,-.76,Y,.14,g); deskLamp(X-.18,Y,Z+.88,1.1);
    const sutra=textCanvas(1024,420,(c,w,h)=>{ c.fillStyle='#efe6d0'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(120,80,60,.35)'; c.lineWidth=1.5; for(let i=0;i<=20;i++){ c.beginPath(); c.moveTo(20+i*49,24); c.lineTo(20+i*49,h-24); c.stroke(); } c.strokeRect(20,24,980,h-48);
        const s='如是我聞一時佛在忉利天為母說法爾時十方無量世界不可說不可說一切諸佛及大菩薩摩訶薩皆來集會讚歎釋迦牟尼佛能於五濁惡世現不可思議大智慧神通之力調伏剛強眾生知苦樂法'; c.fillStyle='#26221e'; c.font='26px "Noto Serif TC",serif'; c.textAlign='center'; let k=0; for(let col=0;col<8;col++) for(let r=0;r<12&&k<s.length;r++) c.fillText(s[k++],1000-24.5-col*49,58+r*29.5); });
    const p=new THREE.Mesh(new THREE.PlaneGeometry(.62,.255),new THREE.MeshStandardMaterial({map:sutra,roughness:.95})); p.rotation.x=-Math.PI/2; p.position.set(.45,Y+.002,.1); p.receiveShadow=true; g.add(p); for(const sx of [-1,1]) B(.018,.014,.2,teakD,.45+sx*.318,Y+.007,.1,g);
    B(.11,.022,.17,ink,.88,Y+.011,.08,g); L([[0,0],[.045,0],[.05,.05],[.042,.11],[.045,.12]],m(0x9fb2a4,.25,{side:THREE.DoubleSide}),.92,Y,-.16,g); for(let k=0;k<3;k++){ const b=C(.0045,.0045,.24,k?teakD:cyp,.92+(k-1)*.018,Y+.17,-.16+(k%2)*.012,g,8); b.rotation.z=(k-1)*-.13; }
    seat(X+.68,Z,-Math.PI/2,sage); }
  // 待客: two round-backed lounge chairs in oat wool on slim legs, a round table and a plain rug, turned a little toward each other and the desk
  { const oat=m(0xc4b7a0,.98), oatD=m(0xb3a58d,.98), slim=m(0x23211f,.5,{metalness:.35}), CX=-12.62, CZ=2.2;
    const back=new THREE.Shape(), a0=-.36, a1=Math.PI+.36; back.absarc(0,0,.37,a0,a1,false); back.absarc(0,0,.285,a1,a0,true); back.closePath(); const backGeo=new THREE.ExtrudeGeometry(back,{depth:.36,bevelEnabled:true,bevelSize:.022,bevelThickness:.03,bevelSegments:4,curveSegments:32}); backGeo.rotateX(-Math.PI/2);
    const lounge=(x,z,yaw)=>{ const g=grp(x,z,yaw), o=new THREE.Mesh(backGeo,oat); o.position.y=.31; sh(o); g.add(o); L([[0,0],[.34,0],[.355,.02],[.355,.07],[.34,.09],[0,.09]],oatD,0,.24,0,g); L([[0,0],[.25,0],[.275,.02],[.28,.07],[.262,.105],[.2,.12],[0,.125]],oat,0,.33,.03,g); const c=soft(.4,.24,.11,.045,sage,0,.55,-.17,g); if(c&&c.rotation) c.rotation.x=-.2;
      for(const sx of [-1,1]) for(const sz of [-1,1]){ const l=C(.016,.01,.25,teakD,sx*.23,.122,sz*.23,g,10); l.rotation.set(sz*.12,0,-sx*.12); } OB(x-.36,x+.36,z-.36,z+.36); };
    lounge(CX-.18,CZ-.82,Math.PI/2-.42); lounge(CX-.18,CZ+.82,Math.PI/2+.42); rug(CX+.06,CZ,2.0,2.7,0xb4aa96,0x8f8674);
    const t=grp(CX+.12,CZ); L([[0,0],[.33,0],[.345,.008],[.345,.02],[.335,.028],[0,.028]],teak,0,.38,0,t); for(let k=0;k<3;k++){ const a=k*2.094+.5, l=C(.009,.009,.4,slim,Math.cos(a)*.2,.19,Math.sin(a)*.2,t,8); l.rotation.set(Math.sin(a)*.18,0,-Math.cos(a)*.18); } const ring=new THREE.Mesh(new THREE.TorusGeometry(.2,.006,8,36),slim); ring.rotation.x=Math.PI/2; ring.position.y=.18; t.add(ring);
    for(const e of [-1,1]) L([[0,0],[.022,0],[.034,.03],[.035,.055],[.032,.055],[.02,.012],[0,.01]],porc,-.12,.409,e*.15,t); L([[0,0],[.04,0],[.052,.03],[.05,.085],[.03,.115],[.02,.12],[0,.12]],m(0x3c4442,.5),.1,.409,.02,t); OB(CX-.2,CX+.44,CZ-.32,CZ+.32);
    // a long low cabinet under the window: books lying flat, a round jar
    { const W=1.7, D=.36, h=.52, x=HM.x0+.02+D/2, z=HM.wz, g=grp(x,z,Math.PI/2); B(W,h-.14,D,teak,0,.14+(h-.14)/2,0,g); B(W+.02,.02,D+.02,teakD,0,h+.01,0,g); for(let k=0;k<3;k++) B(W/3-.012,h-.17,.014,k===1?m(0xc9beab,.9):teak,(k-1)*W/3,.14+(h-.14)/2,D/2+.004,g); for(const sx of [-1,1]) for(const sz of [-1,1]) C(.014,.01,.14,slim,sx*(W/2-.12),.07,sz*(D/2-.07),g,10); OB(x-D/2,x+D/2,z-W/2,z+W/2);
      for(const [k,mt,w] of [[0,m(0x6f7a68,.9),.3],[1,m(0xd8cfbd,.9),.27],[2,m(0x5a6470,.9),.25]]) B(w,.028,.2,mt,-.5,h+.035+k*.029,0,g); L([[0,0],[.05,0],[.095,.05],[.105,.1],[.08,.155],[.035,.175],[.038,.19]],m(0xd9d2c4,.6,{side:THREE.DoubleSide}),.52,h+.02,0,g); }
    // a low open shelf on the front wall, one wide ink landscape over it
    { const W=1.3, D=.32, h=.82, x=-12.32, z=HM.z1-.02-D/2, g=grp(x,z,Math.PI), R=rnd(53); for(const y of [.12,.46,h]) B(W,.025,D,teak,0,y,0,g); for(const px of [-W/2+.012,.12,W/2-.012]) B(.02,h-.12,D-.02,teak,px,.12+(h-.12)/2,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) C(.013,.01,.12,slim,sx*(W/2-.08),.06,sz*(D/2-.05),g,10); OB(x-W/2,x+W/2,z-D/2,z+D/2);
      const cols=[0x6f7a68,0xb7ab95,0x5a6470,0x8a6a50,0xd8cfbd,0x4a4f4c].map(c=>m(c,.9)); for(const [y,xa,xb] of [[.133,-.6,.05],[.473,.16,.6]]) for(let q=xa;q<xb;){ const w=.022+R()*.02, hh=.2+R()*.08; B(w,hh,.2,cols[R()*6|0],q+w/2,y+hh/2,0,g); q+=w+.002; }
      L([[0,0],[.06,0],[.085,.05],[.08,.12],[.05,.15],[.055,.165]],m(0x9fb2a4,.3,{side:THREE.DoubleSide}),-.3,.473,0,g); B(.3,.07,.2,m(0xc9beab,.95),.36,.17,0,g); L([[0,0],[.05,0],[.12,.045],[.125,.055],[.115,.055],[.045,.012],[0,.01]],m(0x3c4442,.5,{side:THREE.DoubleSide}),-.35,h+.013,0,g);
      const ink2=textCanvas(1024,576,(c,w,hh)=>{ c.fillStyle='#e9e2d3'; c.fillRect(0,0,w,hh); const r=rnd(12); for(let k=0;k<4;k++){ const y0=230+k*72, gr=c.createLinearGradient(0,y0-90,0,y0+130); gr.addColorStop(0,`rgba(58,64,64,${.16+k*.12})`); gr.addColorStop(1,'rgba(58,64,64,0)'); c.fillStyle=gr; c.beginPath(); c.moveTo(0,hh); const p=r()*6; for(let q=0;q<=w;q+=8) c.lineTo(q,y0-Math.sin(q*.0042+p)*62-Math.sin(q*.011+p*2)*20-Math.sin(q*.041+p)*4); c.lineTo(w,hh); c.fill(); } });
      const f=grp(x,HM.z1-.02,Math.PI); B(1.24,.72,.025,teakD,0,1.72,0,f); B(1.2,.68,.01,m(0xefe9dc,.95),0,1.72,.011,f); const pic=new THREE.Mesh(new THREE.PlaneGeometry(1.02,.54),new THREE.MeshStandardMaterial({map:ink2,roughness:.95})); pic.position.set(0,1.72,.018); f.add(pic); }
    palm(HM.x0+.4,HM.z1-.4,1.8,47); floorLamp(HM.x0+.3,3.45); }
  // curtains at its two windows
  for(const [x,z,yaw] of [[HM.x0+.07,HM.wz,Math.PI/2],[HM.dx,HM.z0+.07,0]]){ const g=grp(x,z,yaw), mt=m(0x9aa088,.97,{side:THREE.DoubleSide}), rod=C(.012,.012,1.92,teakD,0,2.6,0,g,10); rod.rotation.z=Math.PI/2; for(const e of [-1,1]) hang(g,e*.8,0,.31,.95,2.58,mt,4); }
  /* ---------------- 北間：客房 ---------------- */
  // 簡約復古: two single beds, each in its own corner, one bedside chest between them for both; a small cupboard in the corner by the window, one writing table under it, the middle left open
  const BW=1.1, BX=[N.x0+.025+BW/2,N.x1-.01-BW/2], BC=(BX[0]+BX[1])/2, WD={x:N.x0+.03+.6,z:Z1-.055-.28}, GT={x:14.47,z:Z1-.36}, wool=m(0x8d8a72,.97), rust=m(0x9a5f45,.95), oatG=m(0xcbbfa6,.97);
  // rattan panels for the cupboard doors
  const caneT=ctex(128,128,(c,w,h)=>{ c.fillStyle='#c9ab74'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(110,78,38,.55)'; c.lineWidth=3; for(let k=0;k<=8;k++){ const u=k*16; c.beginPath(); c.moveTo(u,0); c.lineTo(u,h); c.moveTo(0,u); c.lineTo(w,u); c.stroke(); } c.strokeStyle='rgba(238,214,160,.6)'; c.lineWidth=2; for(let k=-8;k<=8;k++){ c.beginPath(); c.moveTo(k*16,0); c.lineTo(k*16+128,128); c.moveTo(k*16+128,0); c.lineTo(k*16,128); c.stroke(); } }), caneP=(w,h)=>{ const t=caneT.clone(); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/.2,h/.2); t.needsUpdate=true; return new THREE.MeshStandardMaterial({map:t,roughness:.8}); };
  const leg=(g,x,z,h,r=.022)=>C(r,r*.6,h,teakD,x,h/2,z,g,12);
  // the beds: heads to the end wall, one long side to a side wall; a plain rattan headboard with a narrow shelf on top
  for(const bx of BX){ const W=BW, D=2.05, g=grp(bx,Z0+.02+D/2); B(W,.13,.04,teak,0,.29,D/2-.02,g); for(const e of [-1,1]) B(.035,.13,D-.02,teak,e*(W/2-.018),.29,0,g); B(W-.06,.02,D-.08,cyp,0,.33,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) leg(g,sx*(W/2-.09),sz*(D/2-.1),.23,.026);
    B(W,.62,.03,teak,0,.62,-D/2+.035,g); B(W,.025,.12,teakD,0,.94,-D/2+.06,g); B(W-.1,.4,.008,caneP(W-.1,.4),0,.68,-D/2+.054,g);
    soft(W-.07,.17,D-.17,.045,linen,0,.425,.05,g); soft(.64,.12,.38,.05,cotton,0,.56,-D/2+.33,g); soft(W-.03,.07,1.36,.03,wool,0,.5,.31,g); soft(W-.02,.03,.24,.012,linen,0,.53,-.33,g); soft(W-.01,.035,.42,.015,rust,0,.535,.72,g);
    OB(bx-W/2,bx+W/2,Z0,Z0+.02+D); }
  // the one bedside chest, wide enough to reach from either bed: a drawer each side, an open shelf; one lamp in the middle, a thermos and two cups
  { const W=1.3, D=.42, cg=grp(BC,Z0+.03+D/2); B(W+.02,.025,D+.02,teakD,0,.55,0,cg); B(W,.17,D,teak,0,.452,0,cg); for(const e of [-1,1]) front(cg,W/2-.03,.14,e*(W/4-.004),.452,D/2+.003,teak,teakD); B(W-.04,.02,D-.04,teak,0,.2,0,cg); for(const sx of [-1,1]) for(const sz of [-1,1]) leg(cg,sx*(W/2-.05),sz*(D/2-.05),.54,.02);
    for(const [x,a,b] of [[-.38,indigo,rust],[.38,rust,sage]]){ B(.24,.03,.17,a,x,.225,.02,cg); B(.21,.025,.155,b,x+.01,.252,.02,cg); } OB(BC-W/2,BC+W/2,Z0,Z0+.05+D);
    deskLamp(BC,.563,Z0+.2,1.5); const Y=.563; B(.36,.012,.22,teakD,.42,Y+.006,0,cg); L([[0,0],[.055,0],[.058,.02],[.058,.18],[.045,.215],[.028,.232],[.03,.258],[0,.27]],m(0x7c8a78,.35),.34,Y+.012,-.02,cg,26); for(const [u,v] of [[.46,.05],[.53,-.03]]) L([[0,0],[.024,0],[.03,.07],[.028,.07]],porc,u,Y+.012,v,cg); }
  // a landscape between the beds
  { const pic=textCanvas(1024,420,(c,w,h)=>{ c.fillStyle='#e7dec8'; c.fillRect(0,0,w,h); const hill=(y,a,col,p)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(0,y+60); for(let x=0;x<=w;x+=8) c.lineTo(x,y-a*Math.max(0,.45*Math.sin(x/w*Math.PI*2.2+p)+.3*Math.sin(x/150+p)+.1*Math.sin(x/47)+.35)); c.lineTo(w,y+60); c.fill(); };
        hill(230,110,'rgba(84,90,88,.2)',.4); hill(236,80,'rgba(66,72,70,.28)',2.1); hill(242,44,'rgba(46,50,48,.42)',4.2); const q=c.createLinearGradient(0,226,0,300); q.addColorStop(0,'rgba(231,222,200,0)'); q.addColorStop(.5,'rgba(231,222,200,1)'); c.fillStyle=q; c.fillRect(0,226,w,h); c.strokeStyle='rgba(38,36,32,.8)'; c.lineWidth=5; c.beginPath(); c.moveTo(640,322); c.quadraticCurveTo(700,332,760,319); c.stroke(); });
    B(1.12,.49,.02,teakD,BC,1.72,Z0+.02); const pm=new THREE.Mesh(new THREE.PlaneGeometry(1.06,.43),new THREE.MeshStandardMaterial({map:pic,roughness:.95})); pm.position.set(BC,1.72,Z0+.032); scene.add(pm); }
  // the cupboard: small, its back to the window wall and its side to the outer wall; two rattan doors over one drawer
  { const W=1.2, D=.56, h=1.96, g=grp(WD.x,WD.z,Math.PI), F=D/2; B(W,h-.08,D,teak,0,h/2+.04,0,g); B(W-.04,.08,D-.05,teakD,0,.04,-.02,g); B(W+.02,.03,D+.01,teakD,0,h+.015,.005,g); front(g,W-.04,.26,0,.23,F+.004,teak,teakD,null); for(const e of [-1,1]){ const k=C(.013,.013,.022,brass,e*.28,.23,F+.03,g,12); k.rotation.x=Math.PI/2; }
    const w=(W-.04)/2-.003, y0=.39, y1=h-.03, y=(y0+y1)/2, hh=y1-y0; for(const c of [-1,1]){ const x=c*(w/2+.003); for(const e of [-1,1]) B(.05,hh,.022,teak,x+e*(w/2-.025),y,F+.011,g); for(const yy of [y0+.03,y1-.03]) B(w-.1,.06,.022,teak,x,yy,F+.011,g); B(w-.1,hh-.12,.008,caneP(w-.1,hh-.12),x,y,F+.006,g); const k=C(.013,.013,.022,brass,c*.03,1.08,F+.03,g,12); k.rotation.x=Math.PI/2; }
    OB(N.x0,WD.x+W/2,WD.z-F-.02,Z1); }
  // the writing table under the window and its one chair, the guest book open on it
  { const {x,z}=GT, W=1.2, D=.56, h=.75, g=grp(x,z,Math.PI); B(W,.03,D,teak,0,h-.015,0,g); B(W-.12,.1,D-.08,teak,0,h-.08,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) leg(g,sx*(W/2-.07),sz*(D/2-.06),h-.03,.024); for(const e of [-1,1]) front(g,.5,.08,e*.265,h-.08,D/2-.036,teak,teakD); OB(x-W/2,x+W/2,z-D/2,z+D/2);
    for(const e of [-1,1]){ const p=B(.2,.012,.27,paper,e*.1,h+.009,.05,g); p.rotation.z=e*.03; } B(.43,.006,.3,indigo,0,h+.003,.05,g); const pen=C(.005,.005,.15,ink,.3,h+.006,.08,g,8); pen.rotation.set(Math.PI/2,0,.3); deskLamp(x+.42,h,z+.06,1.1); seat(x,z-.62,0,oatG); }
  // one plain wool rug by the bed
  // a low chest of drawers against the outer wall, facing the door: a small vase and a tray for keys, a round mirror over it
  { const W=1.3, D=.42, h=.78, x=N.x0+.03+D/2, z=-.3, g=grp(x,z,Math.PI/2); B(W,h-.22,D,teak,0,.2+(h-.22)/2,0,g); B(W+.03,.025,D+.02,teakD,0,h,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) leg(g,sx*(W/2-.1),sz*(D/2-.07),.21,.022); for(let k=0;k<2;k++) for(const e of [-1,1]) front(g,W/2-.03,.255,e*(W/4-.004),.345+k*.275,D/2+.004,teak,teakD); OB(N.x0,x+D/2,z-W/2,z+W/2);
    const Y=h+.013; B(.26,.014,.18,teakD,-.36,Y+.007,.03,g); L([[0,0],[.05,0],[.075,.05],[.08,.11],[.05,.18],[.026,.22],[.032,.25]],m(0x9fb2a4,.22,{side:THREE.DoubleSide}),.4,Y,0,g); for(let k=0;k<3;k++) tube([[.4,Y+.2,0],[.4+(k-1)*.05,Y+.36,.02],[.4+(k-1)*.13,Y+.47+.04*(k%2),.03]],.0035,m(0x5a4a36,.9),g,8);
    const mr=C(.27,.27,.02,teak,0,1.55,-D/2+.015,g,48); mr.rotation.x=Math.PI/2; const gl=C(.245,.245,.006,m(0xa3adab,.14,{metalness:.25}),0,1.55,-D/2+.028,g,48); gl.rotation.x=Math.PI/2; }
  rug(BC,-2.35,1.7,1.9,0xa79c82,0x7f765f);
  palm(N.x1-.4,Z1-.42,1.6,21,m(0xb9ad95,.6)); pendant(14.75,.35);

  // ---- 起居廳
  palm(17.38,-3.62,1.95,7,m(0x5a4334,.4)); palm(21.82,-3.62,1.8,11,m(0x5a4334,.4));
  scroll(18.3,1.96,Z0+.02,0,23,'bamboo'); scroll(20.9,1.96,Z0+.02,0,31,'orchid');
  // the wall clock over the radio, and coats on a rail over the bench
  { const g=grp(17.05,3.0,Math.PI/2,1.72); B(.3,.62,.12,teakD,0,0,.06,g); B(.34,.04,.15,teak,0,.32,.07,g); B(.34,.04,.15,teak,0,-.32,.07,g); const f=C(.115,.115,.012,m(0xeee7d4,.6),0,.14,.125,g,30); f.rotation.x=Math.PI/2; const ri=new THREE.Mesh(new THREE.TorusGeometry(.117,.008,8,34),brass); ri.position.set(0,.14,.13); g.add(ri); const h1=B(.009,.06,.004,ink,.02,.158,.134,g); h1.rotation.z=-.8; const h2=B(.007,.092,.004,ink,-.018,.18,.136,g); h2.rotation.z=.4; B(.2,.26,.006,m(0x55503f,.2),0,-.14,.121,g); C(.004,.004,.16,brass,0,-.1,.128,g,6); const p=C(.035,.035,.008,brass,0,-.2,.129,g,20); p.rotation.x=Math.PI/2; }
  { const g=grp(22.16,3.05,-Math.PI/2); B(1.1,.07,.025,teak,0,1.68,.02,g); for(let k=0;k<5;k++){ const p=C(.01,.014,.09,teakD,-.44+k*.22,1.68,.07,g,8); p.rotation.x=Math.PI/2-.25; } hang(g,-.22,.1,.32,.98,1.66,m(0x59604f,.95,{side:THREE.DoubleSide}),3); const hat=grp(0,0); scene.remove(hat); g.add(hat); hat.position.set(.22,1.62,.1); hat.rotation.x=Math.PI/2-.15; L([[0,.1],[.07,.1],[.095,.06],[.1,0],[.18,-.01],[.182,0]],m(0xc9ab72,.9,{side:THREE.DoubleSide}),0,0,0,hat); }
  // ---- 孝親房
  rug(24.25,1.05,2.7,1.9,0x6a6450,0x474536);
  for(const e of [-1,1]){ const x=(G.x0+G.x1)/2+e*.86, z=Z0+2.34, g=grp(x,z); B(.92,.04,.36,teak,0,.42,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.04,.4,.04,teakD,sx*.4,.2,sz*.13,g); B(.8,.03,.02,teakD,0,.14,0,g); soft(.88,.05,.33,.02,e<0?cotton:tea,0,.465,0,g); OB(x-.46,x+.46,z-.18,z+.18); }
  // a chest of drawers with the thermos and cups; two scrolls and a mirror's worth of wall filled above it
  { const W=1.05, D=.44, H=.92, x=G.x1-.05-D/2, z=1.86, g=grp(x,z,-Math.PI/2); B(W,H-.1,D,teak,0,H/2+.02,0,g); B(W+.05,.03,D+.04,teakD,0,H,.005,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,.08,.05,teakD,sx*(W/2-.04),.04,sz*(D/2-.04),g); for(const sx of [-1,1]) front(g,W/2-.03,.17,sx*(W/4),H-.13,D/2+.004,teak,teakD); for(let k=0;k<3;k++) front(g,W-.04,.2,0,.2+k*.22,D/2+.004,teak,teakD); OB(x-D/2,x+D/2,z-W/2,z+W/2);
    const Y=H+.016; B(.42,.016,.28,teakD,-.2,Y+.008,0,g); L([[0,0],[.06,0],[.064,.02],[.064,.24],[.05,.28],[.03,.3],[.032,.33],[.026,.345],[0,.35]],m(0x7c8a78,.35),-.3,Y+.016,-.03,g,26); { const h=new THREE.Mesh(new THREE.TorusGeometry(.05,.007,8,16,Math.PI),brass); h.position.set(-.235,Y+.19,-.03); h.rotation.z=-Math.PI/2; g.add(h); } for(const [a,b] of [[-.15,.05],[-.07,-.02]]) L([[0,0],[.024,0],[.03,.07],[.028,.07]],porc,a,Y+.016,b,g);
    B(.2,.05,.14,indigo,.12,Y+.025,.02,g); B(.19,.04,.135,tea,.125,Y+.07,.02,g); L([[0,0],[.05,0],[.07,.05],[.06,.12],[.035,.16],[.045,.18]],m(0xc4b89c,.4,{side:THREE.DoubleSide}),.38,Y,0,g); { const lf=m(0x4d6340,.8); for(let k=0;k<6;k++){ const a=k*1.05; tube([[.38,Y+.16,0],[.38+Math.cos(a)*.04,Y+.28,Math.sin(a)*.04],[.38+Math.cos(a)*.11,Y+.36,Math.sin(a)*.1]],.003,m(0x5b6b3c,.9),g,6); const o=new THREE.Mesh(new THREE.SphereGeometry(.04,8,5),lf); o.scale.set(1,.2,.6); o.rotation.y=-a; o.position.set(.38+Math.cos(a)*.11,Y+.365,Math.sin(a)*.1); g.add(sh(o)); } }
    scroll(G.x1-.05,2.0,1.6,-Math.PI/2,47,'bamboo'); scroll(G.x1-.05,2.0,2.12,-Math.PI/2,53,'orchid'); }
  palm(G.x0+.36,Z1-.36,1.55,13); floorLamp(G.x1-.3,Z1-.6);
  // leaves of the garden beds that reach through the court wall into these rooms: take those triangles out of the merged beds
  scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.position.lengthSq()||!o.geometry.attributes.position||o.geometry.attributes.position.count<200) return; const ge=o.geometry; if(!ge.boundingBox) ge.computeBoundingBox(); const b=ge.boundingBox;
    if(!(b.min.z>1&&b.min.z<4.12&&b.max.z>4.6&&b.min.x>11&&b.max.x<27.5)) return; const p=ge.attributes.position, I=ge.index, n=I?I.count:p.count, out=[]; for(let i=0;i<n;i+=3){ const a=I?I.getX(i):i, c=I?I.getX(i+1):i+1, d=I?I.getX(i+2):i+2; if((p.getZ(a)+p.getZ(c)+p.getZ(d))/3>4.14) out.push(a,c,d); } if(out.length<n){ ge.setIndex(out); } });

  // undrawn boxes to click on: [w,h,d] centred at x,y,z, turned by yaw
  const HITM=new THREE.MeshBasicMaterial({visible:false}), hit=(w,h,d,x,y,z,yaw,u)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),HITM); o.position.set(x,y,z); o.rotation.y=yaw; o.userData=u; scene.add(o); pickables.push(o); return o; };

  /* ---------------- 南廳東邊過水的靠窗一段：客用廁所 ---------------- */
  // entered from the 備茶處 through a sliding door; the window straight ahead, the washstand on the left, the washlet on the right behind a slatted screen
  { const X0=7.64, X1=11.96, ZB=-4.0, PZ=-1.45, T2=.12, ZI=PZ-T2/2, CY=2.72, dx=9.45, aw=.86, ah=2.15, W=X1-X0, xc=(X0+X1)/2, D=ZI-ZB, lime=new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92}), rise=RISE*2.164/5.62, DH=1.02;
    scene.traverse(o=>{ if(o.isMesh&&o.parent===scene&&Math.abs(o.position.x-xc)<.02&&Math.abs(o.position.y-3.48)<.02&&Math.abs(o.position.z-PZ)<.3) o.visible=false; });   // the block under the ridge that would stand in the new wall
    // the wall across, up to the roof
    { const roofY=u=>3.5+rise*Math.max(0,1-Math.abs(u)/2.164)**1.26, sp=new THREE.Shape(), d=dx-xc, hw=aw/2+.03; sp.moveTo(-W/2,0); sp.lineTo(d-hw,0); sp.lineTo(d-hw,ah+.03); sp.lineTo(d+hw,ah+.03); sp.lineTo(d+hw,0); sp.lineTo(W/2,0); for(let k=0;k<=24;k++){ const u=W/2-W*k/24; sp.lineTo(u,roofY(u)); } sp.closePath();
      const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:T2,bevelEnabled:false}),lime); o.position.set(xc,0,ZI); sh(o); scene.add(o); for(const [a,b] of [[X0,dx-hw],[dx+hw,X1]]){ B(b-a,.9,.02,mBrick((b-a)*.78,.95),(a+b)/2,.45,PZ+T2/2+.01); B(b-a,.05,.035,teakD,(a+b)/2,.9,PZ+T2/2+.016); OB(a-.05,b+(b===X1?.05:.03),PZ-T2/2,PZ+T2/2); }
      const q=grp(dx,PZ); for(const e of [-1,1]) B(.05,ah+.05,T2+.05,teakD,e*(aw/2+.025),(ah+.05)/2,0,q); B(aw+.1,.05,T2+.05,teakD,0,ah+.025,0,q); B(aw,.014,T2+.02,teakD,0,.02,0,q); slideDoor('dgwc',grp(dx,PZ),aw,ah,T2+.03,1); }
    // floor: small white hexagons with a dark green line round the edge; walls: glazed white tiles to the sill, lime above; a cypress ceiling
    const hexT=(w,d)=>{ const t=ctex(512,512,(c,cw,ch)=>{ c.fillStyle='#a9a598'; c.fillRect(0,0,cw,ch); const r=36.95, R=rnd(61), dx2=64, dy=512/9.2376; const rows=Math.round(ch/(r*1.5)), rh=ch/rows; for(let j=-1;j<=rows;j++) for(let i=-1;i<=8;i++){ const cx=i*dx2+(j&1?dx2/2:0), cy=j*rh, v=228+R()*12|0; c.fillStyle=`rgb(${v},${v-3},${v-12})`; c.beginPath(); for(let k=0;k<6;k++){ const a=Math.PI/6+k*Math.PI/3; c.lineTo(cx+Math.cos(a)*34.5,cy+Math.sin(a)*34.5); } c.fill(); } }); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/.5,d/.5); return new THREE.MeshStandardMaterial({map:t,roughness:.38}); };
    { const f=new THREE.Mesh(new THREE.PlaneGeometry(W,D),hexT(W,D)); f.rotation.x=-Math.PI/2; f.position.set(xc,.014,(ZB+ZI)/2); f.receiveShadow=true; f.userData={type:'floor'}; scene.add(f); pickables.push(f); const gr=m(0x3f5a4e,.4); for(const e of [-1,1]){ B(W-.24,.004,.035,gr,xc,.016,(ZB+ZI)/2+e*(D/2-.13)); B(.035,.004,D-.24,gr,xc+e*(W/2-.13),.016,(ZB+ZI)/2); } }
    const tileT=ctex(256,256,(c,w,h)=>{ c.fillStyle='#c9c4b6'; c.fillRect(0,0,w,h); const R=rnd(71); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ const v=236+R()*9|0; c.fillStyle=`rgb(${v},${v-2},${v-10})`; c.fillRect(i*64+1.5,j*64+1.5,61,61); c.fillStyle='rgba(255,255,255,.35)'; c.fillRect(i*64+3,j*64+3,58,3); } }), tileM=(w,h)=>{ const t=tileT.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/.44,h/.44); return new THREE.MeshStandardMaterial({map:t,roughness:.22}); }, cel=m(0x7f9c8c,.25);
    const lining=(x,z,yaw,len,hole)=>{ const g=grp(x,z,yaw), sp=new THREE.Shape(); sp.moveTo(-len/2,DH); sp.lineTo(len/2,DH); sp.lineTo(len/2,CY); sp.lineTo(-len/2,CY); sp.closePath(); if(hole){ const p=new THREE.Path(); p.moveTo(-.84,DH+.001); p.lineTo(-.84,2.42); p.lineTo(.84,2.42); p.lineTo(.84,DH+.001); p.closePath(); sp.holes.push(p); } const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:false}),lime); o.receiveShadow=true; g.add(o); B(len,DH-.03,.028,tileM(len,DH-.03),0,(DH-.03)/2,.014,g); for(const [a,b] of hole?[[-len/2,-.84],[.84,len/2]]:[[-len/2,len/2]]) B(b-a,.035,.036,cel,(a+b)/2,DH-.014,.016,g); };
    lining(X0,(ZB+ZI)/2,Math.PI/2,D); lining(X1,(ZB+ZI)/2,-Math.PI/2,D); lining(xc,ZB,0,W,true); for(const [a,b] of [[X0,dx-aw/2-.05],[dx+aw/2+.05,X1]]){ B(b-a,DH-.03,.028,tileM(b-a,DH-.03),(a+b)/2,(DH-.03)/2,ZI-.014); B(b-a,.035,.036,cel,(a+b)/2,DH-.014,ZI-.016); }
    { const t=cypT.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.rotation=Math.PI/2; t.repeat.set(1,3); const c=B(W,.03,D,new THREE.MeshStandardMaterial({map:t,roughness:.6}),xc,CY+.015,(ZB+ZI)/2); c.castShadow=false; for(let k=1;k<6;k++) B(W,.03,.045,teak,xc,CY-.012,ZB+D*k/6); }
    // a half curtain of thin linen across the lower part of the window
    { const g=grp(xc,ZB+.07), rod=C(.009,.009,1.7,brass,0,1.8,0,g,10); rod.rotation.z=Math.PI/2; const cl=m(0xece5d6,.97,{side:THREE.DoubleSide,transparent:true,opacity:.93}); for(const e of [-1,1]) hang(g,e*.415,e*.004,.87,1.09,1.79,cl,7); }
    // 洗手台: a terrazzo top with its own upstand on a low teak cupboard, a round white basin, a brass tap; a round mirror between two milk-glass lamps
    { const L0=1.5, dp=.52, h=.82, z=-2.95, g=grp(X0+.03+dp/2,z,Math.PI/2), tz=ctex(512,512,(c,w,hh)=>{ c.fillStyle='#d8d2c4'; c.fillRect(0,0,w,hh); const R=rnd(83), cs=['#8f9a8c','#6f6a60','#b98f72','#f2eee4','#a9a294','#59655c']; for(let k=0;k<1500;k++){ const x=R()*w, y=R()*hh, r=1.5+R()*5; c.fillStyle=cs[R()*6|0]; c.beginPath(); for(let q=0;q<5;q++){ const a=q*1.257+R()*.6; c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*(.5+R()*.5)); } c.fill(); } }), terr=new THREE.MeshStandardMaterial({map:tz,roughness:.28});
      B(L0,.06,dp,terr,0,h-.03,0,g); B(L0,.1,.025,terr,0,h+.05,-dp/2+.013,g); B(L0-.06,.42,dp-.05,teak,0,.5,-.01,g); for(const sx of [-1,1]) for(const sz of [-1,1]) leg(g,sx*(L0/2-.09),sz*(dp/2-.08),.3,.024); for(let k=0;k<3;k++){ const w=(L0-.08)/3, x=(k-1)*w; for(const e of [-1,1]) B(.04,.38,.02,teak,x+e*(w/2-.024),.5,dp/2-.027,g); for(const e of [-1,1]) B(w-.08,.04,.02,teak,x,.5+e*.17,dp/2-.027,g); B(w-.08,.3,.008,caneP(w-.08,.3),x,.5,dp/2-.031,g); const kn=C(.011,.011,.02,brass,x+(k===2?-1:1)*(w/2-.024),.56,dp/2-.008,g,12); kn.rotation.x=Math.PI/2; }
      L([[0,.012],[.14,.02],[.185,.07],[.2,.125],[.207,.13],[.21,.122],[.195,.06],[.15,0],[0,0]],m(0xf6f4ee,.14,{side:THREE.DoubleSide}),0,h,.03,g,40); C(.018,.018,.006,brass,0,h+.018,.03,g,16);
      C(.02,.024,.02,brass,0,h+.01,-.2,g,18); tube([[0,h,-.2],[0,h+.24,-.2],[0,h+.3,-.16],[0,h+.3,-.07],[0,h+.25,-.045]],.011,brass,g,26); for(const e of [-1,1]){ C(.014,.018,.05,brass,e*.09,h+.025,-.2,g,14); B(.055,.01,.012,brass,e*.09,h+.055,-.2,g); }
      const mr=C(.36,.36,.025,teak,0,1.55,-dp/2+.02,g,56); mr.rotation.x=Math.PI/2; const gl=C(.335,.335,.006,m(0xa9b4b2,.12,{metalness:.3}),0,1.55,-dp/2+.036,g,56); gl.rotation.x=Math.PI/2;
      for(const e of [-1,1]){ const gm=glowM(.7); C(.035,.035,.015,brass,e*.56,1.62,-dp/2+.01,g,18).rotation.x=Math.PI/2; tube([[e*.56,1.62,-dp/2+.01],[e*.56,1.62,-dp/2+.1],[e*.56,1.66,-dp/2+.12]],.007,brass,g,10); L([[.02,0],[.055,.03],[.07,.075],[.055,.12],[.0,.14]],gm,e*.56,1.66,-dp/2+.12,g,24); lamp(X0+.24,1.74,z-e*.56,1.0,3,gm); }
      L([[0,0],[.032,0],[.035,.09],[.02,.115],[.012,.12]],m(0x6f5136,.35),.36,h,-.12,g); C(.005,.005,.04,brass,.36,h+.135,-.12,g,8); B(.012,.008,.05,brass,.36,h+.155,-.105,g); B(.13,.012,.09,teak,.52,h+.006,.05,g); soft(.07,.026,.048,.011,m(0xdfe3d2,.6),.52,h+.025,.05,g);
      for(let k=0;k<4;k++) soft(.17,.035,.12,.014,k%2?linen:sage,-.55,h+.02+k*.036,.04,g); L([[0,0],[.028,0],[.045,.04],[.03,.1],[.015,.13],[.02,.15]],m(0x9fb2a4,.22,{side:THREE.DoubleSide}),-.4,h,-.14,g); for(let k=0;k<2;k++) tube([[-.4,h+.12,-.14],[-.4+(k-.5)*.06,h+.25,-.13],[-.4+(k-.5)*.14,h+.33+k*.04,-.12]],.003,m(0x5b6b3c,.9),g,8);
      OB(X0,X0+.05+dp,z-L0/2,z+L0/2); B(.5,.014,1.0,m(0x8d9a86,1),X0+.88,.022,z); }
    // the slatted screen beside the washlet, waist-high tiles below
    { const x=10.72, z0=ZB, z1=-2.72, l=z1-z0, zc=(z0+z1)/2; B(.08,.9,l,tileM(l,.9),x,.45,zc); B(.11,.035,l+.03,teakD,x,.915,zc+.01); B(.05,.04,l,teakD,x,1.86,zc); B(.07,1.86,.07,teakD,x,.93,z1); for(let k=0;k<13;k++) B(.035,.92,.018,teak,x,1.39,z0+.06+k*(l-.12)/12.6); OB(x-.05,x+.05,z0,z1+.04); }
    // the washlet: one smooth body, low tank, a lid that lifts for whoever comes to it (WC.seats, as in the 第一進)
    { const tx=11.33, tag={type:'wcseat',i:WC.seats.length}, cer=m(0xf7f6f1,.12), pl=m(0xfbfaf6,.28), g=grp(tx,ZB+.03), P=o=>{ o.userData=tag; pickables.push(o); return o; };
      P(soft(.3,.36,.52,.07,cer,0,.19,.33,g)); const rim=P(L([[0,0],[.13,0],[.17,.05],[.19,.12],[.185,.135],[.15,.13],[.12,.05],[0,.02]],m(0xf7f6f1,.12,{side:THREE.DoubleSide}),0,.3,.44,g,36)); rim.scale.z=1.25; P(soft(.38,.3,.2,.05,cer,0,.56,.11,g)); P(soft(.39,.04,.21,.015,pl,0,.725,.11,g)); C(.02,.02,.008,brass,0,.75,.11,g,18);
      const seat=new THREE.Mesh(new THREE.TorusGeometry(.155,.03,10,36),pl); seat.rotation.x=Math.PI/2; seat.scale.set(1,1.28,.7); seat.position.set(0,.445,.44); g.add(sh(seat)); P(seat); P(soft(.36,.08,.12,.03,pl,0,.46,.25,g)); const led=m(0x9ad0ff,.3,{emissive:0x4aa8ff,emissiveIntensity:0}); B(.03,.006,.012,led,.12,.503,.27,g);
      const lid=new THREE.Group(); lid.position.set(0,.475,.25); lid.rotation.order='YXZ'; lid.rotation.y=Math.PI; g.add(lid); const lp=new THREE.Mesh(new THREE.CylinderGeometry(.18,.185,.022,36),pl); lp.scale.z=1.28; lp.position.set(0,0,-.2); lid.add(lp); sh(lp); P(lp); const si=addSeat(tx,ZB+.42,Math.PI,'wc',NT('wc.seat')); SEATS[si].ap={x:tx,z:-2.75}; WC.seats.push({lid,led,open:false,si}); ZL_DYN.push(lid);   /* not MEAL_DYN: that list was read in 14b, before this part */ OB(tx-.2,tx+.2,ZB,ZB+.75);
      // on the outer wall: the remote and the paper in brass; a ledge over the tank with spare rolls and a small censer
      const wx=X1-.03; P(B(.015,.2,.055,pl,wx-.02,1.12,ZB+.62)); for(let k=0;k<4;k++) B(.004,.012,.024,m(k?0xb9bdbd:0x5a86b4,.3),wx-.029,1.18-k*.03,ZB+.62); B(.02,.05,.05,brass,wx-.005,.8,ZB+.82); const pr=C(.006,.006,.15,brass,wx-.07,.8,ZB+.82,scene,8); pr.rotation.x=Math.PI/2; const roll=C(.055,.055,.1,paper,wx-.07,.785,ZB+.82,scene,20); roll.rotation.x=Math.PI/2;
      B(.95,.025,.15,teak,tx,1.24,ZB+.11); for(const e of [-1,1]) B(.02,.1,.12,teak,tx+e*.38,1.18,ZB+.1); for(let k=0;k<2;k++) C(.052,.052,.1,paper,tx+.3-k*.11,1.303,ZB+.11,scene,20); L([[0,0],[.03,0],[.045,.015],[.05,.045],[.045,.06],[.038,.055],[0,.035]],brass,tx-.28,1.253,ZB+.11); }
    // by the door: a towel rail, a stool for clothes with a basket under it; a palm under the window
    { const g=grp(11.2,ZI-.03,Math.PI); for(const y of [1.25,1.6]){ const r=C(.009,.009,.62,brass,0,y,.075,g,10); r.rotation.z=Math.PI/2; for(const e of [-1,1]) B(.014,.014,.075,brass,e*.29,y,.037,g); } B(.36,.55,.016,linen,-.06,1.33,.077,g); B(.36,.03,.018,sage,-.06,1.12,.077,g); B(.24,.32,.016,sage,.1,1.1,.079,g); }
    { const x=10.62, z=-2.02, g=grp(11.62,-1.86,-Math.PI/2); B(.4,.03,.32,teak,0,.44,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) leg(g,sx*.16,sz*.12,.43,.018); B(.3,.02,.24,teak,0,.14,0,g); L([[0,0],[.1,0],[.125,.15],[.13,.16],[.12,.15],[.095,.012],[0,.012]],new THREE.MeshStandardMaterial({map:texRep(T.rattan,4,2),roughness:.8,side:THREE.DoubleSide}),0,.15,0,g,28); OB(11.44,11.8,-2.08,-1.64); }
    hit(.6,.5,1.5,X0+.32,1.0,-2.95,0,{type:'rmgwc'});
    palm(9.75,ZB+.32,1.05,33,m(0xb9ad95,.6)); { const gm=glowM(.6); C(.07,.07,.02,brass,xc-.1,CY-.03,-2.6,scene,24); L([[.05,0],[.12,-.03],[.15,-.09],[.12,-.15],[0,-.17]],gm,xc-.1,CY-.04,-2.6,scene,30); lamp(xc-.1,CY-.3,-2.6,2.2,5,gm); } }

  /* ---------------- 坐、臥、點選說明 ---------------- */
  const TX={'rm.seat':['坐下','坐下歇一會兒。'],'rm.status':['在房裡坐著',''],'rm.zen':['坐床','坐上坐床。按「靜坐 30 分」開始一炷香。'],'rm.zenst':['在臥房靜坐',''],'rm.lie':['躺下','躺下歇一會兒。'],'rm.liest':['躺著休息',''],
    'pl.dfB':['頭家臥房','書房裡頭，一道隔牆後面，紅眠床、坐床和更衣間。'],'pl.gwc':['客用廁所','南廳東邊的過水裡面，靠窗的一間。'],'pl.rl':['起居廳','第二進東廂明間，一家人坐著說話的地方。'],'pl.rg':['客房','第二進東廂北間，兩張單人床，留給來訪的朋友。'],'pl.rp':['孝親房','第二進東廂南間，兩張單人床，留給父母。']};
  for(const k in TX) if(!NPC_TXT[k]) NPC_TXT[k]=TX[k];
  const base={front:true,status:()=>NT('rm.status',0)};
  SEAT_KIND.rmchair=Object.assign({eye:1.12,pitch:-.08,sink:-.42,get label(){ return NT('rm.seat',0); },get hello(){ return NT('rm.seat',1); }},base);
  SEAT_KIND.rmzen={eye:1.3,pitch:-.05,front:true,sink:-.3,base:.36,low:true,get label(){ return NT('rm.zen',0); },get hello(){ return NT('rm.zen',1); },status:()=>NT('rm.zenst',0),timer:SEAT_KIND.zen.timer};
  SEAT_KIND.rmlie={eye:.84,pitch:.3,front:true,sink:0,lie:true,get label(){ return NT('rm.lie',0); },get hello(){ return NT('rm.lie',1); },status:()=>NT('rm.liest',0)};
  // facing: the way one looks when seated, as yaw (0 = −z, π/2 = −x); ap: where one stands before sitting down
  const place=(kind,x,z,yaw,ap,box,lieY)=>{ const nm=kind==='rmzen'?'rm.zen':kind==='rmlie'?'rm.lie':'rm.seat', si=addSeat(x,z,yaw,kind); Object.defineProperty(SEATS[si],'name',{get:()=>NT(nm,0)}); SEATS[si].ap={x:ap[0],z:ap[1]}; if(lieY) SEATS[si].lieY=lieY; const [w,h,d,hx=x,hz=z,y0=0]=box; hit(w,h,d,hx,y0+h/2,hz,yaw,{type:'seat',si,aim:()=>NT(nm,0)}); return si; };
  const Q=Math.PI/2, chair=(x,z,yaw,ap,w=.5,h=.94,d=.5)=>place('rmchair',x,z,yaw,ap,[w,h,d]);
  // 書房
  chair(-8.77,2.6,Q,[-8.62,2.04]); for(const e of [-1,1]) chair(-12.8,2.2+e*.82,Q+e*.42+Math.PI,[-11.95,2.2+e*.95],.78,.74,.78);
  // 臥房、更衣間
  place('rmzen',-13.33,-.78,-Q,[-12.4,-.78],[1.3,.5,1.0,-13.23,-.78,.05]); place('rmlie',-12.93,-3.57,Math.PI,[-11.45,-2.4],[1.42,.62,1.9,-12.93,-2.86,.2],.77); chair(-9.58,-2.92,-Q,[-9.0,-2.92],.92,.5,.34);
  // 客房
  BX.forEach((x,k)=>place('rmlie',x,Z0+.36,Math.PI,[x+(k?-1:1)*.95,-2.4],[1.04,.42,1.95,x,Z0+1.05,.2],.66)); chair(GT.x,GT.z-.62,Math.PI,[GT.x+.6,GT.z-1.1]);
  // 起居廳
  for(const k of [-1,0,1]) place('rmchair',19.6+k*.58,-3.46,Math.PI,[19.6+(k>0?1:-1),-2.5],[.56,.84,.7]); for(const s of [-1,1]) chair(19.6+s*1.78,-2.2,s*Q,[19.6+s*1.0,-1.8],.72,.84,.72);
  chair(21.98,2.45,Q,[21.35,2.45],1.15,.5,.36);
  // 孝親房
  { const xc=(G.x0+G.x1)/2; for(const s of [-1,1]) place('rmlie',xc+s*.86,Z0+.35,Math.PI,[xc+s*.86,-1.12],[1.0,.4,1.9,xc+s*.86,Z0+1.07,.25],.7); chair(23.5,1.3,-Q-.3,[23.6,.45],.6,.95,.6); chair(25.0,1.3,Q+.3,[24.9,.45],.6,.95,.6); chair(26.17,.62,-Q,[25.55,.35],.4,.48,.4); place('rmchair',25.0,3.28,Q,[24.5,2.5],[.7,.6,1.9]); }
  // things with a few words to say (texts in the back office)
  hit(.7,.5,1.1,-9.45,.99,2.98,0,{type:'rmmac'}); hit(.7,.1,.8,-9.45,.78,2.1,0,{type:'rmsutra'}); hit(.44,1.3,2.1,-7.95,.65,2.6,0,{type:'rmcase'}); hit(1.6,.4,2.1,-12.93,2.2,-2.86,0,{type:'rmbed'}); hit(.58,2.1,4.02,HM.x1-.3,1.05,-1.9,0,{type:'rmward'}); hit(.5,1.25,1.2,-10.13,.63,-2.86,0,{type:'rmferry'});
  hit(1.32,.95,.46,BC,.48,Z0+.24,0,{type:'rmpuji'}); hit(1.2,2,.6,WD.x,1,WD.z,0,{type:'rmcab'}); hit(.5,.12,.4,GT.x,.78,GT.z,0,{type:'rmbook'}); hit(1.62,.98,.06,19.6,2,Z0+.05,0,{type:'rmpaint'}); hit(.42,1.2,1.15,17.25,.6,2.45,0,{type:'rmradio'}); hit(.5,1.2,.5,(G.x0+G.x1)/2,.6,Z0+.25,0,{type:'rmnight'});
}
// {% endraw %}

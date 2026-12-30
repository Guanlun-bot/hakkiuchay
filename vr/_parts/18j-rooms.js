// {% raw %}
/* ================= 東大房與第二進東廂的房間 =================
   東大房（正廳東邊）隔成三間：外間書房（Mac 與抄經共用一張長桌、兩張客椅），內間頭家臥房（紅眠床、床邊一張坐床），臥房裡側更衣間（布簾門，一整排衣櫃）。
   第二進東廂：北間客房（檜木總舖）、明間起居廳、南間孝親房（兩張單人床）。
   座標：HM 是東大房室內的四邊；N、G 是二進北間、南間。隔牆在 z=0.2，東大房的側窗因此在 02-compound-lights.js 移到 z=1.3；燈的分間在 18e。
   臥房的門 dboss（整片木門，不透明）和過水的門一樣平常關著（GUOSHUI_DOORS）。椅、凳、蒲團、床都能坐能躺（座位種類 rmchair、rmzen、rmlie），文字在後台 npc 的 rm.*，點選說明在 texts 的 rm…。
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
  const quiltM=c=>new THREE.MeshStandardMaterial({map:QUILT.cover(c),roughness:.96});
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
  function lamp(x,y,z,power,dist,mat){ const light=new THREE.PointLight(0xffe2bc,0,dist,1.65); light.position.set(x,y,z); scene.add(light); const f={light,power,on:true}; fixtures.push(f); LAMPS.push({f,mat}); return light; }
  function pendant(x,z,top=roofUnder(z)){ const g=grp(x,z), y=2.55, gm=glowM(); C(.004,.004,top-y,ink,0,(top+y)/2,0,g,6); C(.03,.045,.07,brass,0,y+.02,0,g);
    L([[.045,0],[.1,-.03],[.17,-.09],[.2,-.15],[.19,-.2],[.12,-.235],[0,-.245]],gm,0,y,0,g,30); lamp(x,y-.32,z,4.2,6,gm); }
  function deskLamp(x,y,z,p=1.1){ const g=grp(x,z,0,y), gm=glowM(); L([[0,0],[.075,0],[.078,.012],[.03,.025],[.012,.05],[.012,.24],[0,.25]],brass,0,0,0,g); L([[.05,.36],[.075,.33],[.125,.235],[.13,.225]],gm,0,0,0,g,26); handLamp(0,g,{lights:[lamp(x,y+.2,z,p,3,gm)]}); }
  const fluted=(H,r=.026)=>[[0,0],[r*1.25,0],[r*1.25,.05],[r*.75,.07],[r*1.15,.11],[r,.15],[r,H*.5-.05],[r*1.25,H*.5-.03],[r*1.25,H*.5+.03],[r,H*.5+.05],[r,H-.12],[r*1.2,H-.09],[r*1.2,H],[0,H]];
  // framed door / drawer front, facing local +z
  function front(g,w,h,x,y,z,wd,dk,pull='ring'){ B(w,h,.016,dk,x,y,z,g); B(w-.02,h-.02,.02,wd,x,y,z+.002,g); if(h>.3){ B(w-.13,h-.13,.022,dk,x,y,z+.003,g); B(w-.15,h-.15,.024,wd,x,y,z+.004,g); }
    if(pull){ const px=pull==='l'?x+w/2-.045:pull==='r'?x-w/2+.045:x, k=C(.012,.012,.02,brass,px,y,z+.024,g,10); k.rotation.x=Math.PI/2; } }

  // a cloth left lying over something: `path` is its section [z,y] from the loose front edge over the top and down the back, w its width along local x; the first `flat` rows lie on the seat, spread and rumpled
  function throwOver(g,x,y,z,path,w,flat,mt){ const nu=30, pos=[], idx=[], n=path.length; for(let j=0;j<n;j++) for(let i=0;i<=nu;i++){ const u=i/nu, e=j<flat?.05*(flat-j)/flat:0; pos.push(x+(u-.5)*(w+e)+e,y+path[j][1]+(j<=flat?.009*(1+Math.sin(u*19+j)):0),z+path[j][0]+(j===0?.05*u:0)+(j===flat?.012*Math.sin(u*22):0)); }
    for(let j=0;j<n-1;j++) for(let i=0;i<nu;i++){ const a=j*(nu+1)+i; idx.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2); } const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); q.setIndex(idx); q.computeVertexNormals(); const o=new THREE.Mesh(q,mt); g.add(o); return sh(o); }
  // one house slipper, its toe toward local −z
  function slipper(x,z,ry,c=0x6d6a58){ const q=grp(x,z,ry); soft(.1,.022,.26,.01,m(0x4b3a2c,.9),0,.026,0,q); const v=new THREE.Mesh(new THREE.SphereGeometry(.052,20,10,0,Math.PI*2,0,Math.PI/2),m(c,.95,{side:THREE.DoubleSide})); v.scale.set(1,.95,1.45); v.position.set(0,.036,-.055); q.add(sh(v)); }


  /* ---------------- 東大房：外間書房（工作、抄經、待客）、內間頭家臥房與更衣間 ---------------- */
  // cypress floor; brick to the dado and lime above on all four walls, the openings left for the two windows and the door
  { const W=HM.x1-HM.x0, D=HM.z1-HM.z0, xc=(HM.x0+HM.x1)/2, zc=(HM.z0+HM.z1)/2, t=floorT.clone(); t.needsUpdate=true; t.repeat.set((W+.2)/.72,2); const f=new THREE.Mesh(new THREE.PlaneGeometry(W+.2,D+.2),new THREE.MeshStandardMaterial({map:t,roughness:.5})); f.rotation.x=-Math.PI/2; f.position.set(xc,.014,zc); f.receiveShadow=true; f.userData={type:'floor'}; scene.add(f); pickables.push(f);
    // one wall: runs along local x from −len/2 to len/2, its face toward local +z; hole [centre, half width, y0, y1]
    const wall=(x,z,yaw,len,hole,ridge,top=3.5)=>{ const g=grp(x,z,yaw), lime=new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92}), sp=new THREE.Shape(), hl=len/2, door=hole&&hole[2]<.9; sp.moveTo(-hl,.9); if(door){ sp.lineTo(hole[0]-hole[1],.9); sp.lineTo(hole[0]-hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],.9); } sp.lineTo(hl,.9); if(ridge===undefined){ sp.lineTo(hl,top); sp.lineTo(-hl,top); } else for(let k=0;k<=24;k++){ const u=hl-2*hl*k/24; sp.lineTo(u,3.42+RISE*3.23/5.62*Math.max(0,1-Math.abs(u-ridge)/3.23)**1.26); } sp.closePath();   // the end walls carry on up into the gable
      if(hole&&!door){ const p=new THREE.Path(), [c,h,a,b]=hole; p.moveTo(c-h,a); p.lineTo(c-h,b); p.lineTo(c+h,b); p.lineTo(c+h,a); p.closePath(); sp.holes.push(p); }
      const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.04,bevelEnabled:false}),lime); o.position.z=-.04; o.receiveShadow=true; g.add(o);
      const runs=door?[[-hl,hole[0]-hole[1]],[hole[0]+hole[1],hl]]:[[-hl,hl]]; for(const [a,b] of runs){ B(b-a,.9,.04,mBrick((b-a)*.78,.95),(a+b)/2,.45,-.02,g); B(b-a,.05,.03,teakD,(a+b)/2,.9,.006,g); } B(len,.055,.03,teakD,0,2.72,.006,g); };
    wall(HM.x0,zc,Math.PI/2,D+.1,[zc-HM.wz,.94,.93,2.5]); wall(HM.x1,zc,-Math.PI/2,D+.1,null,undefined,3.45); wall(xc,HM.z0,0,W+.1,[HM.dx-xc,.94,.93,2.5],HM.dx-xc); wall(xc,HM.z1,Math.PI,W+.1,[xc-HM.dx,.71,0,2.785],xc-HM.dx);
    // the partition, clear of the side window: the 書房 by the 正廳, the bedroom behind it, one window each; one glazed door on the ridge line
    const pz=.2, dw=.96, dh=2.4, T2=.12; wall(xc,pz+T2/2,0,W+.1,[HM.dx-xc,dw/2+.03,0,dh+.03],HM.dx-xc); wall(xc,pz-T2/2,Math.PI,W+.1,[xc-HM.dx,dw/2+.03,0,dh+.03],xc-HM.dx);
    const q=grp(HM.dx,pz); for(const e of [-1,1]) B(.05,dh+.05,T2+.01,teakD,e*(dw/2+.025),(dh+.05)/2,0,q); B(dw+.1,.05,T2+.01,teakD,0,dh+.025,0,q); B(dw,.012,T2,teakD,0,.02,0,q);
    addGlassDoor('dboss',HM.dx,pz,0,dw,dh,T2,{open:false,k:0,solid:true,mats:{wood:new THREE.MeshStandardMaterial({map:cypT,color:0xd0c8b8,roughness:.55}),dark:new THREE.MeshStandardMaterial({map:cypT,color:0xa29a8c,roughness:.6})}});
    GUOSHUI_DOORS.add('dboss');   // like the 過水 doors it rests shut, and shuts again behind whoever opened it
    OB(HM.x0-.1,HM.dx-dw/2,pz-T2/2,pz+T2/2); OB(HM.dx+dw/2,HM.x1+.1,pz-T2/2,pz+T2/2);
    // 更衣間: the inner end of the bedroom behind a second wall, on the wider side of the bedroom window; an open doorway with a linen curtain in two halves
    const ax=-9.82, az=-1.64, aw=.86, ah=2.2, z0=HM.z0, z1=pz-T2/2, L2=z1-z0, zm=(z0+z1)/2, roof=x=>3.42+RISE*3.23/5.62*Math.max(0,1-Math.abs(x-HM.dx)/3.23)**1.26;
    wall(ax+T2/2,zm,Math.PI/2,L2,[zm-az,aw/2+.03,0,ah+.03],undefined,roof(ax+T2/2)); wall(ax-T2/2,zm,-Math.PI/2,L2,[az-zm,aw/2+.03,0,ah+.03],undefined,roof(ax-T2/2));
    const a=grp(ax,az,Math.PI/2); for(const e of [-1,1]) B(.05,ah+.05,T2+.03,teakD,e*(aw/2+.025),(ah+.05)/2,0,a); B(aw+.1,.05,T2+.03,teakD,0,ah+.025,0,a); B(aw,.012,T2,teakD,0,.02,0,a);
    // the same as at the 第一進 toilets: two flat halves of undyed linen with a small ring on each, ending at the height of the dado
    const rod=C(.011,.011,aw,teakD,0,ah-.03,0,a,10), y1=ah-.035, len=y1-.92, lt=textCanvas(256,768,(c,w,h)=>{ c.fillStyle='#e7dcc8'; c.fillRect(0,0,w,h); for(let y=0;y<h;y+=4){ c.fillStyle=`rgba(160,140,110,${y%8?.05:.09})`; c.fillRect(0,y,w,2); } for(let x=0;x<w;x+=6){ c.fillStyle='rgba(255,255,255,.05)'; c.fillRect(x,0,2,h); }
      c.fillStyle='#8a6a4a'; c.fillRect(0,0,w,18); c.fillRect(0,h-12,w,12); c.strokeStyle='#8a6a4a'; c.lineWidth=8; c.beginPath(); c.ellipse(w/2,h*.22,32,32*(h/len)/(w/(aw/2)),0,0,Math.PI*2); c.stroke(); }), cl=new THREE.MeshStandardMaterial({map:lt,roughness:.95,side:THREE.DoubleSide}); rod.rotation.z=Math.PI/2;
    const pv=[-1,1].map(e=>{ const p=new THREE.Group(); p.position.set(e*aw/4,y1,0); a.add(p); ZL_DYN.push(p); const q=new THREE.PlaneGeometry(aw/2-.006,len); q.translate(0,-len/2,0); p.add(sh(new THREE.Mesh(q,cl))); return p; });
    let sway=0; ZL_ANIM.push(dt=>{ const d=Math.hypot(ME.x-ax,ME.z-az); if(d>7) return; const k=Math.max(0,1-d/.9); sway+=dt*(1.1+k*4); pv.forEach((p,i)=>{ p.rotation.x=Math.sin(sway+i*(.1+k))*(.008+.22*k); }); });   // it stirs a little, and more when someone goes through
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
  // 坐床: a low wide seat for sitting cross-legged, against the wall beside the bed: a rush-covered top, a low rail behind, one square cushion with the round 蒲團 on it
  { const W=1.3, D=1.0, h=.36, x=HM.x0+.03+D/2, z=-.78, g=grp(x,z,Math.PI/2); B(W,.06,D,teak,0,h-.03,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.07,h-.06,.07,teakD,sx*(W/2-.05),(h-.06)/2,sz*(D/2-.05),g); for(const sz of [-1,1]) B(W-.14,.05,.03,teakD,0,.13,sz*(D/2-.05),g);
    const t=ctex(256,256,(c,w,hh)=>{ c.fillStyle='#b9a878'; c.fillRect(0,0,w,hh); for(let y=0;y<hh;y+=4){ c.fillStyle=y%8?'rgba(232,220,168,.3)':'rgba(110,92,52,.28)'; c.fillRect(0,y,w,2); } }); B(W-.08,.012,D-.08,new THREE.MeshStandardMaterial({map:t,roughness:.95}),0,h+.004,0,g);
    B(W-.04,.04,.035,teak,0,h+.3,-D/2+.03,g); for(let k=0;k<9;k++) B(.022,.3,.018,teak,-(W-.1)/2+k*(W-.1)/8,h+.15,-D/2+.03,g);
    soft(.72,.05,.72,.02,m(0x4a3024,.95),0,h+.036,.05,g); L([[0,0],[.15,0],[.175,.012],[.188,.04],[.19,.07],[.184,.1],[.165,.125],[.12,.14],[0,.145]],m(0x553526,.9),0,h+.058,-.1,g);
    // a wool throw left over the rail at the end he does not sit
    throwOver(g,-W/2+.33,h,-D/2+.03,[[.27,.022],[.17,.03],[.1,.075],[.07,.22],[.045,.31],[.012,.327],[-.018,.31],[-.03,.2],[-.034,.06]],.5,3,m(0xa8613f,.98,{side:THREE.DoubleSide}));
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
    QUILT.mesh(QUILT.slab(W-.16,.1,D-.16,{r:.03,wave:.003}),linen,0,BY+.045,0,g); QUILT.mesh(QUILT.pillow(.34,.13,.58),cotton,W/2-.34,BY+.14,-.05,g).rotation.set(0,.13,.03);   // the head is at the window end; the pillow a little askew
    // the quilt as it was left on getting up: spread over the bed, one corner thrown back so its lining shows; the cloth settles by itself (03y)
    { const q=new THREE.Group(); q.rotation.y=-Math.PI/2; g.add(q); QUILT.made(q,quiltM(0x3d4c62),{w:1.46,l:1.6,turn:1.16,skew:.42,top:BY+.095,zf:W/2-.13,ground:0,boxes:[[-D/2+.06,D/2-.06,BY-.1,BY+.095,-W/2+.06,W/2-.06,.03]],lim:[-D/2+.075,D/2-.075,-W/2+.1,W/2-.08]}); }
    OB(bx-D/2,bx+D/2,bz-W/2,bz+W/2);
    // 腳踏
    const fz=bz+.2, f=grp(bx+D/2+.24,fz,Math.PI/2); B(1.16,.035,.34,lac,0,.2,0,f); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,.19,.05,lac,sx*.52,.095,sz*.13,f); B(1.0,.05,.02,lac,0,.15,.14,f); OB(bx+D/2+.07,bx+D/2+.41,fz-.58,fz+.58);
    // bedside: a small cabinet against the window wall, right by the pillow; the lamp, a covered cup
    const cx=bx+D/2+.27, cz=HM.z0+.23, cg=grp(cx,cz); B(.44,.5,.38,teak,0,.31,0,cg); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.035,.08,.035,teakD,sx*.19,.03,sz*.16,cg); B(.48,.025,.42,teakD,0,.572,0,cg); front(cg,.4,.13,0,.48,.19,teak,teakD); front(cg,.4,.3,0,.24,.19,teak,teakD,'l'); OB(cx-.24,cx+.24,cz-.21,cz+.21);
    deskLamp(cx-.08,.585,cz-.03); L([[0,0],[.025,0],[.042,.035],[.045,.06],[.043,.062],[.02,.075],[.008,.085],[0,.087]],porc,cx+.15,.585,cz-.1);
    // the book he is halfway through, face down, his glasses on it; slippers by the 腳踏
    { const b=grp(cx+.07,cz+.09,.22,.586); for(const e of [-1,1]){ const c=B(.115,.007,.165,m(0x5b3b32,.85),e*.056,.017,0,b); c.rotation.z=-e*.24; const q=B(.107,.009,.157,paper,e*.053,.009,0,b); q.rotation.z=-e*.2; }
      const gl=new THREE.Group(); gl.position.set(.0,.043,.01); gl.rotation.y=.5; b.add(gl); const fr=m(0x2a211b,.35); for(const e of [-1,1]){ const o=new THREE.Mesh(new THREE.TorusGeometry(.021,.0022,8,26),fr); o.position.set(e*.029,.012,.03); o.rotation.x=-.25; gl.add(sh(o)); tube([[e*.05,.016,.029],[e*.052,.012,-.03],[e*.045,.0,-.075]],.0017,fr,gl,8); } tube([[-.009,.016,.031],[0,.02,.032],[.009,.016,.031]],.0019,fr,gl,6); }
    for(const [dx,dz,ry] of [[.1,.06,-1.32],[.2,.2,-1.78]]) slipper(bx+D/2+.5+dx,fz+dz,ry); }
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
  { const top=3.5+RISE*3.23/5.62-.15; pendant(-11.6,-1.6,3.5+RISE*3.23/5.62*(1-.73/3.23)**1.26-.1); pendant(HM.dx,2.4,top); pendant(-8.95,-1.9,3.5+RISE*3.23/5.62*(1-1.92/3.23)**1.26-.1); }

  /* ---------------- 南間：孝親房 ---------------- */
  // two single beds side by side with room to walk round each, the mattress top at 50 cm so it is easy to sit down and get up
  { const xc=(G.x0+G.x1)/2, BW=1.1, BL=2.04, gap=.62, H=.5;
    const bed=(x,q)=>{ const g=grp(x,Z0+.05+BL/2); for(const sx of [-1,1]){ B(.06,1.02,.06,teakD,sx*(BW/2-.03),.51,-BL/2+.03,g); B(.06,.6,.06,teakD,sx*(BW/2-.03),.3,BL/2-.03,g); B(.035,.16,BL-.08,teak,sx*(BW/2-.03),.33,0,g); }
      B(BW-.1,.07,.045,teak,0,.98,-BL/2+.03,g); B(BW-.1,.06,.035,teak,0,.6,-BL/2+.03,g); for(let k=0;k<7;k++) B(.03,.33,.016,teak,-.39+k*.13,.785,-BL/2+.03,g);
      B(BW-.1,.06,.04,teak,0,.57,BL/2-.03,g); B(BW-.1,.16,.03,teak,0,.33,BL/2-.03,g); B(BW-.08,.03,BL-.1,cyp,0,.36,0,g);
      QUILT.mesh(QUILT.slab(BW-.1,.14,BL-.12,{r:.04,wave:.003}),linen,0,H-.07,0,g); QUILT.mesh(QUILT.pillow(.62,.13,.36),cotton,0,H+.055,-BL/2+.3,g);
      QUILT.made(g,q,{w:1.42,l:1.66,turn:1.38,top:H,zf:BL/2-.09,ground:0,boxes:[[-BW/2+.02,BW/2-.02,.25,H,-BL/2,BL/2,.04]],lim:[-BW/2-.09,BW/2+.09,-BL/2+.06,BL/2-.07]});
      OB(x-BW/2,x+BW/2,Z0,Z0+.05+BL); };
    const dx=(BW+gap)/2; bed(xc-dx,quiltM(0x3d4c62)); bed(xc+dx,quiltM(0x6f7a66));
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
  { const gm=glowM(.4), x=G.x0+.03, z=-1.42; const a=B(.03,.13,.1,teakD,x-.01,.36,z), b=B(.012,.09,.07,gm,x+.012,.36,z); handLamp(5,[a,b],{lights:[lamp(x+.12,.36,z,.35,2.2,gm)]}); }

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
  // 觀音棕竹 in a glazed pot
  // w: how far the leaves may reach towards -x, +x, -z, +z (a wall there); past it they lie along the wall
  function palm(x,z,H,seed,w,potM=m(0x4f5b52,.3)){ const g=grp(x,z), R=rnd(seed*97+3); L([[0,0],[.13,0],[.17,.06],[.2,.26],[.215,.3],[.195,.3],[.185,.25]],potM,0,0,0,g,28); const so=C(.183,.183,.02,m(0x3b2f24,1),0,.25,0,g,24); so.castShadow=false;
    const pos=[], idx=[]; const blade=(p,d,len,w)=>{ const up=new THREE.Vector3(0,1,0), sd=new THREE.Vector3().crossVectors(d,up).normalize().multiplyScalar(w), n=pos.length/3, a=p.clone().addScaledVector(d,len*.12), b=p.clone().addScaledVector(d,len*.6).add(new THREE.Vector3(0,-len*.05,0)), t=p.clone().addScaledVector(d,len).add(new THREE.Vector3(0,-len*.24,0));
        for(const v of [a.clone().addScaledVector(sd,-.55),a.clone().addScaledVector(sd,.55),b.clone().sub(sd),b.clone().add(sd),t.clone().addScaledVector(sd,-.45),t.clone().addScaledVector(sd,.45)]) pos.push(v.x,v.y,v.z); idx.push(n,n+2,n+1,n+1,n+2,n+3,n+2,n+4,n+3,n+3,n+4,n+5); };
    for(let k=0;k<8;k++){ const a=k*2.4, r=.03+R()*.09, h=H*(.45+.55*R()), lx=Math.cos(a)*(r+.09), lz=Math.sin(a)*(r+.09); tube([[Math.cos(a)*r,.25,Math.sin(a)*r],[Math.cos(a)*(r+.03),.25+(h-.25)*.5,Math.sin(a)*(r+.03)],[lx,h,lz]],.009,m(0x6a5a38,.9),g,8);
      for(let f=0;f<4;f++){ const fa=a+f*1.7+R()*.6, y=h-f*.17, el=.35+R()*.4, dir=new THREE.Vector3(Math.cos(fa)*Math.cos(el),Math.sin(el),Math.sin(fa)*Math.cos(el)), tip=new THREE.Vector3(lx*(y/h),y,lz*(y/h)), hub=tip.clone().addScaledVector(dir,.13+R()*.06); tube([tip.toArray(),hub.toArray()],.0035,m(0x5d6b3c,.9),g,2);
        for(let b=0;b<7;b++){ const t=(b-3)*.36, d=dir.clone().applyAxisAngle(new THREE.Vector3(0,1,0),t); d.y=dir.y*.55*(1-Math.abs(b-3)*.12); d.normalize(); blade(hub,d,.23+R()*.05,.0165); } } }
    const press=(v,lo,hi)=>v<-lo?-lo+(v+lo)*.02:v>hi?hi+(v-hi)*.02:v; for(let i=0;i<pos.length;i+=3){ pos[i]=press(pos[i],w[0],w[1]); pos[i+2]=press(pos[i+2],w[2],w[3]); }
    const q=new THREE.BufferGeometry(); q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); q.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(pos.length/3*2),2)); q.setIndex(idx); q.computeVertexNormals(); g.add(sh(new THREE.Mesh(q,m(0x4a6340,.7,{side:THREE.DoubleSide})))); OB(x-.22,x+.22,z-.22,z+.22); }
  // a standing lamp with a linen shade
  function floorLamp(x,z){ const g=grp(x,z), gm=glowM(.5); L([[0,0],[.14,0],[.145,.02],[.05,.04],[.018,.07],[.014,.7],[.022,.73],[.014,.76],[.012,1.36],[0,1.37]],teakD,0,0,0,g,24); L([[.12,1.62],[.21,1.3]],gm,0,0,0,g,30); handLamp(2,g,{lights:[lamp(x,1.4,z,1.6,4,gm)]}); OB(x-.14,x+.14,z-.14,z+.14); }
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
  palm(HM.x1-.36,HM.z1-.36,1.6,3,[1,.32,1,.32]); scroll(-12.35,1.98,.29,0,43,'bamboo'); floorLamp(HM.x1-.3,1.25);
  rug(-9.1,2.6,2.0,2.7,0x6d5a45,0x4b4136);
  let HYBOSS=null;
  // 經櫃 against the inner wall: a low cabinet with closed doors for the sutras; on it the 華嚴經, a bronze censer and a vase of 天堂鳥
  { const W=2.1, D=.42, h=.96, x=HM.x1-.02-D/2, z=2.6, g=grp(x,z,-Math.PI/2); B(W,h-.1,D,teak,0,h/2+.02,0,g); B(W+.06,.035,D+.04,teakD,0,h,.005,g); B(W-.04,.07,D-.05,teakD,0,.035,0,g); for(let k=0;k<4;k++) front(g,W/4-.02,.76,-W/2+W/8+k*W/4,.49,D/2+.004,teak,teakD,k%2?'r':'l'); OB(x-D/2,x+D/2,z-W/2,z+W/2);
    const Y=h+.018, HB={}; HYBOSS=HB;
    // 大方廣佛華嚴經, the eighty scrolls in ten cloth cases of eight, stood upright between two boards, the first at the right as such sets are shelved
    { const n=10, w=.05, H=.262, T=.165, X=-.7, z=.0, num='一二三四五六七八九十'; B(n*w+.05,.014,T+.03,teakD,X,Y+.007,z,g); for(const e of [-1,1]) B(.014,.2,T+.02,teakD,X+e*(n*w/2+.009),Y+.112,z,g);
      const sp=textCanvas(1280,672,(c,W,Hh)=>{ const q=W/n, R=rnd(71); c.textAlign='center'; c.textBaseline='middle'; for(let i=0;i<n;i++){ const x=i*q; c.fillStyle='#34435a'; c.fillRect(x,0,q,Hh); for(let k=0;k<420;k++){ c.fillStyle=R()<.5?'rgba(255,255,255,.035)':'rgba(0,0,0,.06)'; c.fillRect(x+R()*q,R()*Hh,1.5,5+R()*16); }
          const gr=c.createLinearGradient(x,0,x+q,0); gr.addColorStop(0,'rgba(0,0,0,.5)'); gr.addColorStop(.12,'rgba(0,0,0,0)'); gr.addColorStop(.88,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.5)'); c.fillStyle=gr; c.fillRect(x,0,q,Hh);
          c.fillStyle='#ece2c8'; c.fillRect(x+30,40,q-60,520); c.strokeStyle='#5b4a38'; c.lineWidth=2; c.strokeRect(x+35,46,q-70,508); c.fillStyle='#231f1b'; c.font='600 46px "Noto Serif TC",serif'; [...'大方廣佛華嚴經'].forEach((ch,k)=>c.fillText(ch,x+q/2,82+k*52)); c.font='30px "Noto Serif TC",serif'; ['第',num[n-1-i],'函'].forEach((ch,k)=>c.fillText(ch,x+q/2,458+k*34)); } });
      for(let i=0;i<n;i++){ const x=X+(i-(n-1)/2)*w; B(w-.0025,H,T,indigo,x,Y+.014+H/2,z,g); B(w-.012,.002,T-.012,paper,x,Y+.014+H+.001,z-.002,g); }
      const f=new THREE.Mesh(new THREE.PlaneGeometry(n*w,H),new THREE.MeshStandardMaterial({map:sp,roughness:.93})); f.position.set(X,Y+.014+H/2,z+T/2+.0008); f.receiveShadow=true; g.add(f); }
    // the bronze censer: a round belly on three feet, two upright ears, a bed of ash; a stick of incense stands in it while it burns (HOUSE.binc, the same for everyone)
    { const q=new THREE.Group(); q.position.set(0,Y,.06); g.add(q); const bz=m(0x7d6238,.42,{metalness:.7,side:THREE.DoubleSide}); B(.2,.012,.16,teakD,0,.006,0,q);
      L([[0,.03],[.04,.03],[.064,.045],[.074,.066],[.07,.086],[.058,.096],[.058,.1],[.068,.106],[.068,.11],[.06,.11],[.054,.1]],bz,0,0,0,q,36); for(let k=0;k<3;k++){ const a=k*2.094+Math.PI/2; const f=C(.011,.007,.03,bz,Math.cos(a)*.044,.026,Math.sin(a)*.044,q,10); f.rotation.set(Math.sin(a)*-.15,0,Math.cos(a)*.15); }
      for(const e of [-1,1]){ const r=new THREE.Mesh(new THREE.TorusGeometry(.016,.0042,8,18,Math.PI),bz); r.position.set(e*.064,.108,0); r.rotation.y=Math.PI/2; q.add(sh(r)); }
      L([[0,.006],[.04,.003],[.057,0]],m(0xb5aea2,1),0,.096,0,q,24);
      HB.len=.15; HB.y=.1; HB.stM=m(0x8a5a3a,.85); ZL_LIVE.push(HB.stM); HB.st=C(.0016,.0016,1,HB.stM,0,0,0,q,6); HB.st.castShadow=false; HB.st.visible=false; ZL_DYN.push(HB.st);
      HB.glM=new THREE.MeshBasicMaterial({color:0xff6a22}); ZL_LIVE.push(HB.glM); HB.gl=new THREE.Mesh(new THREE.SphereGeometry(.0026,8,6),HB.glM); HB.gl.visible=false; q.add(HB.gl); ZL_DYN.push(HB.gl);
      q.updateWorldMatrix(true,false); HB.q=q; HB.v=new THREE.Vector3(); HB.sm=PLUME.add({at:[q.localToWorld(new THREE.Vector3(0,HB.y+HB.len,0)).toArray()],r:.0019,a:.9}); HB.sm.on=false; }
    // 天堂鳥: three flowers at three heights in an iron-glazed vase, two of its own leaves, a few long blades of grass, small white chrysanthemums at the mouth
    { const q=new THREE.Group(); q.position.set(.74,Y,.02); g.add(q); const D2={side:THREE.DoubleSide}, V=(...a)=>new THREE.Vector3(...a);
      L([[0,0],[.05,0],[.056,.008],[.078,.06],[.082,.1],[.07,.15],[.04,.19],[.03,.21],[.034,.232],[.04,.238],[.034,.236],[.026,.21]],m(0x2b2320,.3,D2),0,0,0,q,36);
      const org=m(0xe8791c,.6,D2), org2=m(0xf09a2a,.6,D2), blu=m(0x2b3f9a,.5,D2), grn=m(0x5d7a48,.6,D2), red=m(0xa8443a,.6,D2), leaf=m(0x3f5c40,.55,D2), grass=m(0x5f7d45,.7,D2), wht=m(0xf3efe2,.85,D2), yel=m(0xd9ab3a,.9), stem=m(0x55703f,.7);
      // a blade along +y, bending toward +z by c, folded along its midrib by f; prof(t) its half width
      const blade=(len,w,c,f,mt,par,prof=t=>Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.1)),.8))=>{ const N=12, P=[], I=[]; for(let i=0;i<=N;i++){ const t=i/N, hw=i===N?0:w/2*prof(t), y=len*t*(1-.18*Math.abs(c)*t), z=c*len*t*t; P.push(-hw,y,z+hw*f, 0,y,z, hw,y,z+hw*f); if(i<N){ const a=i*3; I.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4); } }
        const ge=new THREE.BufferGeometry(); ge.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); ge.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2)); ge.setIndex(I); ge.computeVertexNormals(); const o=new THREE.Mesh(ge,mt); par.add(o); return sh(o); };
      const st=(p,r)=>tube(p,r,stem,q,18);
      // one head: the beak level, the orange sepals fanned up from its back, the blue tongue between them
      const bird=(p,yaw,k)=>{ st([[.004*Math.sign(p[0]),.1,0],[p[0]*.25,.26,p[2]*.3],[p[0]*.75,.26+(p[1]-.26)*.6,p[2]*.75],p],.0048); const h=new THREE.Group(); h.position.set(...p); h.rotation.y=yaw; h.scale.setScalar(k); q.add(h);
        const beak=new THREE.Mesh(new THREE.ConeGeometry(.0135,.19,14),grn); beak.scale.z=.7; beak.position.set(.075,.017,0); beak.rotation.z=-Math.PI/2+.2; h.add(sh(beak)); const rim=new THREE.Mesh(new THREE.ConeGeometry(.0062,.17,8),red); rim.position.set(.072,.026,0); rim.rotation.z=-Math.PI/2+.17; h.add(rim); const kn=new THREE.Mesh(new THREE.SphereGeometry(.0125,12,8),grn); kn.position.set(-.014,.0,0); h.add(sh(kn));
        [[.0,.45,.125,-.1],[.018,.12,.135,.12],[.036,-.2,.128,-.14],[.052,-.5,.11,.1],[.01,.82,.095,.05]].forEach(([x,a,l,y],i)=>{ const o=blade(l,.027,.1,.5,i%2?org:org2,h); o.position.set(x,.022,0); o.rotation.set(y*1.6,0,a,'ZXY'); });
        for(const [x,a,l] of [[.03,-.72,.1],[.05,-.95,.08]]){ const o=blade(l,.017,.05,.8,blu,h,t=>t<.62?.35:Math.sin(Math.PI*Math.min(1,(t-.52)/.48))); o.position.set(x,.022,.002); o.rotation.z=a; } };
      bird([-.05,.6,.03],Math.PI+.35,1.1); bird([.1,.47,.05],-.35,1.05); bird([-.035,.37,.1],Math.PI+.95,.95);
      for(const [p,ry,rz,l,w] of [[[.15,.5,-.05],-.5,-.42,.25,.1],[[-.09,.42,-.07],.4,.5,.21,.088]]){ st([[0,.1,0],[p[0]*.35,.3,p[2]*.5],p],.0042); const o=blade(l,w,.16,.32,leaf,q); o.position.set(...p); o.rotation.set(0,ry,rz,'ZYX'); }
      for(const [a,l,c,rz] of [[.4,.44,.75,-.5],[1.3,.5,.6,-.28],[2.6,.4,.85,.42],[.9,.36,.95,-.75]]){ const o=blade(l,.008,c,.4,grass,q,t=>Math.min(1,(1-t)*3)); o.position.set(0,.215,0); o.rotation.set(0,a,rz,'ZYX'); }
      const mum=new THREE.BufferGeometry(); { const N=72, P=[0,0,0], I=[]; for(let i=0;i<N;i++){ const a=i/N*6.2832, r=.021*(.6+.4*Math.pow(Math.abs(Math.cos(a*6)),.6)); P.push(Math.cos(a)*r,r*r*14,Math.sin(a)*r); I.push(0,1+(i+1)%N,1+i); } mum.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); mum.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P.length/3*2),2)); mum.setIndex(I); mum.computeVertexNormals(); }
      for(const [x,y,z,k] of [[.05,.268,.045,1],[.005,.262,.062,1.1],[-.045,.272,.04,.95],[.078,.292,.02,.85],[.03,.3,.035,.9],[-.02,.303,.03,.8]]){ st([[0,.18,0],[x*.5,.235,z*.4],[x,y,z]],.0018); const n=V(x*.9,.055,z*1.3).normalize(), f=new THREE.Group(); f.position.set(x,y,z); f.quaternion.setFromUnitVectors(V(0,1,0),n); f.scale.setScalar(k); q.add(f); for(const [s2,dy,ry] of [[1,0,0],[.72,.003,.26]]){ const o=new THREE.Mesh(mum,wht); o.scale.setScalar(s2); o.position.y=dy; o.rotation.y=ry; f.add(sh(o)); } const c=new THREE.Mesh(new THREE.SphereGeometry(.0062,10,6),yel); c.scale.y=.6; c.position.y=.0055; f.add(c); } } }
  // over the 經櫃, behind the desk: 伊藤若冲《普賢菩薩像》 (18th c., 相國寺), framed in dark wood with a fine gilt fillet; its foot clears the censer
  { const asp=1024/1960, ph=1.28, pw=ph*asp, fw=.045, fd=.04, g=grp(HM.x1-.004,2.6,-Math.PI/2,1.25+fw+ph/2), gilt=m(0xc9a35a,.3,{metalness:.7});
    const t=vrTex('puxian','painting-puxian.jpg',asp); t.anisotropy=MAXANI; B(pw+.02,ph+.02,.01,ink,0,0,.005,g);
    const o=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshStandardMaterial({map:t,roughness:.85})); o.position.z=.013; o.receiveShadow=true; g.add(o);
    for(const e of [-1,1]){ B(pw+2*fw,fw,fd,teakD,0,e*(ph/2+fw/2),fd/2,g); B(fw,ph,fd,teakD,e*(pw/2+fw/2),0,fd/2,g); B(pw,.007,.012,gilt,0,e*(ph/2-.0035),.016,g); B(.007,ph,.012,gilt,e*(pw/2-.0035),0,.016,g); } }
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
    palm(HM.x0+.4,HM.z1-.4,1.8,47,[.36,1,.27,.36]); floorLamp(HM.x0+.3,3.45); }
  /* ---------------- 北間：客房 ---------------- */
  // 總舖: a cypress sleeping platform from wall to wall, tatami on it, three beds' worth of bedding, a long shelf behind
  { const D=2.05, H=.42, xc=(N.x0+N.x1)/2, W=N.x1-N.x0-.02, zf=Z0+D; B(W,.05,D,cyp,xc,H-.025,Z0+D/2); B(W,.07,.05,cyp,xc,H-.015,zf-.02); B(W,H-.05,.02,cyp,xc,(H-.05)/2,zf-.05);
    for(let k=0;k<4;k++){ const w=W/4, g=grp(N.x0+.01+w*(k+.5),zf-.045); front(g,w-.04,H-.12,0,(H-.05)/2,0,cyp,teak); }
    const mat=textCanvas(256,512,(c,w,h)=>{ c.fillStyle='#c0b083'; c.fillRect(0,0,w,h); for(let y=0;y<h;y+=2){ c.fillStyle=y%4?'rgba(232,222,164,.25)':'rgba(128,118,66,.28)'; c.fillRect(0,y,w,1); } c.fillStyle='#4c4636'; c.fillRect(0,0,9,h); c.fillRect(w-9,0,9,h); }), mM=new THREE.MeshStandardMaterial({map:mat,roughness:.95});
    const n=5, mw=(W-.02)/n; for(let k=0;k<n;k++){ const o=new THREE.Mesh(new THREE.BoxGeometry(mw-.004,.03,D-.32),mM); o.position.set(N.x0+.02+mw*(k+.5),H+.015,Z0+.27+(D-.32)/2); o.receiveShadow=true; scene.add(o); }
    B(W,.03,.26,cyp,xc,H+.3,Z0+.14); B(W,.27,.02,cyp,xc,H+.15,Z0+.26); for(let k=0;k<=4;k++) B(.025,.27,.015,teak,N.x0+.03+(W-.04)*k/4,H+.15,Z0+.275);
    // one bed made up by the wall, two folded
    const Y=H+.03, gx=N.x0+.64; QUILT.mesh(QUILT.slab(.92,.08,1.7,{r:.03,wave:.004}),linen,gx,Y+.035,Z0+1.17,scene); QUILT.mesh(QUILT.pillow(.52,.12,.32),cotton,gx,Y+.125,Z0+.53,scene);
    QUILT.made(scene,quiltM(0x3d4c62),{x:gx,z:Z0+1.17,w:1.22,l:1.5,turn:1.22,top:Y+.075,zf:.84,ground:Y,boxes:[[-.46,.46,Y-.05,Y+.075,-.85,.85,.03]],lim:[-.6,.7,-.85,.86]});
    [[N.x1-.75,0x6f7a66],[N.x1-1.95,0x7a6a52]].forEach(([x,c],i)=>{ QUILT.mesh(QUILT.folded(.88,.14,.6,3,i+4),linen,x,Y,Z0+.65,scene).rotation.y=Math.PI; QUILT.mesh(QUILT.folded(.84,.19,.53,4,i+6),quiltM(c),x,Y+.135,Z0+.65,scene).rotation.y=Math.PI; QUILT.mesh(QUILT.pillow(.48,.12,.28),cotton,x,Y+.375,Z0+.62,scene); });
    OB(N.x0,N.x1,Z0,zf); deskLamp(xc+.45,H+.315,Z0+.13,1.1); L([[0,0],[.03,0],[.05,.05],[.04,.12],[.018,.16],[.022,.175]],m(0x6b4a34,.6),xc-.55,H+.315,Z0+.13);
    // step
    B(.9,.035,.3,cyp,xc+.7,.2,zf+.2); for(const sx of [-1,1]) B(.035,.19,.26,cyp,xc+.7+sx*.4,.095,zf+.2); OB(xc+.25,xc+1.15,zf+.05,zf+.35);
    // a long ink view of the lake in a thin frame over the bed place
    const pic=textCanvas(1536,420,(c,w,h)=>{ c.fillStyle='#e7dec8'; c.fillRect(0,0,w,h); const hill=(y,a,col,p)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(0,y+60); for(let x=0;x<=w;x+=8) c.lineTo(x,y-a*Math.max(0,.45*Math.sin(x/w*Math.PI*2.2+p)+.3*Math.sin(x/150+p)+.1*Math.sin(x/47)+.35)); c.lineTo(w,y+60); c.fill(); };
        hill(230,110,'rgba(84,90,88,.2)',.4); hill(236,80,'rgba(66,72,70,.28)',2.1); hill(242,44,'rgba(46,50,48,.42)',4.2); const q=c.createLinearGradient(0,226,0,300); q.addColorStop(0,'rgba(231,222,200,0)'); q.addColorStop(.5,'rgba(231,222,200,1)'); c.fillStyle=q; c.fillRect(0,226,w,h); const R=rnd(29); for(let i=0;i<22;i++){ const x=R()*w, y=285+R()*110; c.strokeStyle='rgba(60,58,52,.16)'; c.lineWidth=1+R(); c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+60,y-3,x+90+R()*90,y); c.stroke(); }
        c.strokeStyle='rgba(38,36,32,.8)'; c.lineWidth=5; c.beginPath(); c.moveTo(1010,322); c.quadraticCurveTo(1070,332,1130,319); c.stroke(); c.lineWidth=3; c.beginPath(); c.moveTo(1092,322); c.lineTo(1088,292); c.stroke(); });
    B(1.72,.5,.02,teakD,xc,1.95,Z0+.02); const pm=new THREE.Mesh(new THREE.PlaneGeometry(1.64,.42),new THREE.MeshStandardMaterial({map:pic,roughness:.95})); pm.position.set(xc,1.95,Z0+.032); scene.add(pm); }
  // 面盆架 with an enamel basin, towel and mirror, on the end wall
  { const x=N.x0+.3, z=-1.42, g=grp(x,z,Math.PI/2); for(const sx of [-1,1]){ B(.03,1.5,.03,teak,sx*.22,.75,-.16,g); B(.03,.74,.03,teak,sx*.22,.37,.17,g); B(.025,.025,.33,teak,sx*.22,.2,0,g); B(.025,.025,.33,teak,sx*.22,.68,0,g); }
    B(.44,.025,.025,teak,0,.68,.17,g); B(.44,.02,.34,teak,0,.2,0,g); B(.5,.03,.03,teak,0,1.5,-.16,g); B(.34,.42,.016,teakD,0,1.23,-.155,g); B(.3,.38,.006,m(0xa3adab,.16,{metalness:.25}),0,1.23,-.145,g); tube([[-.24,.93,-.1],[.24,.93,-.1]],.009,brass,g,3); B(.24,.36,.014,linen,.05,.76,-.092,g); B(.24,.018,.016,rimBlue,.05,.62,-.091,g);
    const bs=L([[0,0],[.12,0],[.165,.07],[.205,.085]],m(0xeceae2,.22,{side:THREE.DoubleSide}),0,.66,.01,g); const rr=new THREE.Mesh(new THREE.TorusGeometry(.205,.005,8,36),rimBlue); rr.rotation.x=Math.PI/2; rr.position.set(0,.745,.01); g.add(rr); L([[0,0],[.075,0],[.085,.02],[.07,.16],[.05,.2],[.055,.22]],enamel,-.04,.21,0,g); OB(x-.2,x+.2,z-.26,z+.26); }
  // the wardrobe and a bookcase of things to read along the end wall
  { const W=1.12, D=.54, h=1.92, x=N.x0+.05+D/2, z=-.42, g=grp(x,z,Math.PI/2); B(W,h-.1,D,teak,0,h/2+.05,0,g); B(W+.06,.05,D+.05,teakD,0,h+.02,.01,g); B(W+.02,.08,D+.02,teakD,0,.06,0,g); front(g,W-.06,.24,0,.25,D/2+.004,teak,teakD); for(const sx of [-1,1]) front(g,W/2-.04,1.42,sx*(W/4-.005),1.12,D/2+.004,teak,teakD,sx<0?'l':'r'); OB(x-D/2,x+D/2,z-W/2,z+W/2); }
  bookcase(N.x0+.21,1.0,Math.PI/2,1.3,1.5,73); scroll(N.x0+.05,1.98,2.25,Math.PI/2,59,'bamboo');
  // a writing table under the court window with the guest book open on it
  { const x=14.05, z=Z1-.42, W=1.25, D=.6, h=.75, g=grp(x,z,Math.PI); B(W,.04,D,teak,0,h-.02,0,g); B(W-.08,.1,D-.08,teak,0,h-.09,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,h-.04,.05,teakD,sx*(W/2-.05),(h-.04)/2,sz*(D/2-.05),g); front(g,.7,.085,0,h-.09,D/2-.036,teak,teakD); OB(x-W/2,x+W/2,z-D/2,z+D/2);
    for(const e of [-1,1]){ const p=B(.2,.012,.27,paper,e*.1,h+.009,.06,g); p.rotation.z=e*.03; } B(.43,.006,.3,indigo,0,h+.003,.06,g); const pen=C(.005,.005,.15,ink,.3,h+.006,.08,g,8); pen.rotation.set(Math.PI/2,0,.3); C(.03,.034,.045,ink,.38,h+.022,-.08,g,14); deskLamp(x+.42,h,z+.1,1.1);
    const c=grp(x,z-.6,0); B(.44,.035,.42,teak,0,.45,0,c); for(const sx of [-1,1]){ B(.035,.45,.035,teakD,sx*.19,.225,.17,c); B(.035,.92,.035,teakD,sx*.19,.46,-.19,c); B(.025,.025,.34,teakD,sx*.19,.2,0,c); } B(.4,.06,.025,teak,0,.88,-.19,c); for(const dx of [-.1,0,.1]) B(.035,.36,.014,teak,dx,.67,-.19,c); soft(.4,.035,.38,.015,tea,0,.485,0,c); OB(x-.22,x+.22,z-.82,z-.4); }
  // two cane chairs on a rug in the middle; a luggage chest and a rail for hats by the window
  rug(14.75,1.05,2.4,1.7,0x5f6256,0x43463b); cane(14.0,1.15,-Math.PI/2-.25,tea); teaTable(14.75,1.0); cane(15.5,1.15,Math.PI/2+.25,tea);
  { const x=N.x1-.27, z=2.72, g=grp(x,z,-Math.PI/2); B(1.0,.36,.42,teak,0,.24,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,.07,.05,teakD,sx*.44,.035,sz*.16,g); B(1.04,.025,.46,teakD,0,.43,0,g); front(g,.94,.28,0,.24,.212,teak,teakD); B(.56,.17,.36,m(0x6b4630,.7),.1,.53,0,g); for(const dx of [-.08,.28]) B(.03,.176,.364,m(0x4a2f1f,.7),dx,.53,0,g); OB(x-.23,x+.23,z-.52,z+.52); }
  palm(N.x1-.36,Z1-.36,1.55,21,[1,.32,1,.32]); pendant(14.6,.4);

  // ---- 起居廳
  // the round table in the middle of the front half, marble top, with four drum stools
  { const x=19.6, z=1.72, g=grp(x,z), mar=ctex(256,256,(c,w,h)=>{ c.fillStyle='#d3d0c6'; c.fillRect(0,0,w,h); const R=rnd(17); for(let i=0;i<26;i++){ c.strokeStyle=`rgba(110,112,108,${.05+R()*.16})`; c.lineWidth=1+R()*5; let X=R()*w,Y=R()*h; c.beginPath(); c.moveTo(X,Y); for(let k=0;k<5;k++){ X+=(R()-.3)*60; Y+=(R()-.5)*60; c.lineTo(X,Y); } c.stroke(); } });
    C(.5,.5,.035,teak,0,.735,0,g,48); C(.42,.42,.006,new THREE.MeshStandardMaterial({map:mar,roughness:.3}),0,.755,0,g,48); C(.44,.42,.07,teakD,0,.685,0,g,40); L([[0,0],[.05,0],[.06,.05],[.085,.12],[.05,.22],[.045,.42],[.075,.52],[.06,.62],[.13,.66],[0,.66]],teak,0,.02,0,g,26); for(let k=0;k<4;k++){ const a=k*Math.PI/2+Math.PI/4; tube([[Math.cos(a)*.05,.2,Math.sin(a)*.05],[Math.cos(a)*.2,.17,Math.sin(a)*.2],[Math.cos(a)*.32,.03,Math.sin(a)*.32]],.024,teak,g,12); }
    // a flower arrangement: camellia twigs in a low jar, and two covered cups
    L([[0,0],[.05,0],[.085,.05],[.09,.11],[.06,.17],[.045,.19],[.055,.205]],m(0x8fa39a,.25,{side:THREE.DoubleSide}),0,.758,0,g); { const R=rnd(33), lf=m(0x465c3b,.6), fl=[m(0xefe6d8,.8),m(0xc79a93,.8)]; for(let k=0;k<7;k++){ const a=k*.9, l=.2+R()*.14, ex=Math.cos(a)*l*.7, ez=Math.sin(a)*l*.7; tube([[0,.94,0],[ex*.4,.96+l*.6,ez*.4],[ex,.96+l,ez]],.004,m(0x5a4a36,.9),g,6); for(let j=0;j<6;j++){ const u=.4+j*.12, o=new THREE.Mesh(new THREE.SphereGeometry(.03,8,5),lf); o.scale.set(1,.2,.55); o.rotation.set(j,a+j*1.3,.5); o.position.set(ex*u,.95+l*u,ez*u); g.add(sh(o)); } const f=new THREE.Mesh(new THREE.SphereGeometry(.034,10,7),fl[k%2]); f.scale.y=.65; f.position.set(ex,.965+l,ez); g.add(sh(f)); } }
    for(const a of [.6,3.6]) L([[0,0],[.025,0],[.042,.035],[.045,.06],[.043,.062],[.02,.075],[.008,.085],[0,.087]],porc,Math.cos(a)*.3,.758,Math.sin(a)*.3,g); OB(x-.44,x+.44,z-.44,z+.44);
    for(let k=0;k<4;k++){ const a=k*Math.PI/2+Math.PI/4, X=x+Math.cos(a)*.78, ZZ=z+Math.sin(a)*.78, q=grp(X,ZZ); C(.17,.17,.035,teak,0,.435,0,q,28); C(.155,.155,.03,teakD,0,.405,0,q,28); for(let e=0;e<4;e++){ const b=e*Math.PI/2; tube([[Math.cos(b)*.13,.4,Math.sin(b)*.13],[Math.cos(b)*.185,.22,Math.sin(b)*.185],[Math.cos(b)*.13,.03,Math.sin(b)*.13]],.013,teak,q,10); } const ri=new THREE.Mesh(new THREE.TorusGeometry(.13,.013,8,28),teakD); ri.rotation.x=Math.PI/2; ri.position.y=.025; q.add(sh(ri)); OB(X-.17,X+.17,ZZ-.17,ZZ+.17); } }
  palm(17.38,-3.62,1.95,7,[.32,1,.32,1],m(0x5a4334,.4)); palm(21.82,-3.62,1.8,11,[1,.32,.32,1],m(0x5a4334,.4));
  scroll(18.3,1.96,Z0+.02,0,23,'bamboo'); scroll(20.9,1.96,Z0+.02,0,31,'orchid');
  // the wall clock over the radio (Taipei time), and coats on a rail over the bench
  { const g=grp(17.05,3.0,Math.PI/2,1.72); B(.3,.62,.12,teakD,0,0,.06,g); B(.34,.04,.15,teak,0,.32,.07,g); B(.34,.04,.15,teak,0,-.32,.07,g); const f=C(.115,.115,.012,m(0xeee7d4,.6),0,.14,.125,g,30); f.rotation.x=Math.PI/2; const ri=new THREE.Mesh(new THREE.TorusGeometry(.117,.008,8,34),brass); ri.position.set(0,.14,.13); g.add(ri); for(let i=0;i<12;i++){ const a=i*Math.PI/6, L=i%3?.012:.02, t=B(i%3?.004:.006,L,.002,ink,Math.sin(a)*(.106-L/2),.14+Math.cos(a)*(.106-L/2),.132,g); t.rotation.z=-a; }
    const piv=(y,z)=>{ const p=new THREE.Group(); p.position.set(0,y,z); g.add(p); ZL_DYN.push(p); return p; }, hh=piv(.14,.134), mh=piv(.14,.137), pend=piv(-.02,.128);
    B(.009,.066,.002,ink,0,.025,0,hh); B(.006,.098,.002,ink,0,.039,0,mh); C(.007,.007,.008,brass,0,.14,.136,g,12).rotation.x=Math.PI/2;
    B(.2,.26,.006,m(0x55503f,.2),0,-.14,.121,g); C(.004,.004,.16,brass,0,-.08,0,pend,6); C(.035,.035,.008,brass,0,-.18,.001,pend,20).rotation.x=Math.PI/2;
    ZL_ANIM.push(()=>{ const t=taipeiNow().min; hh.rotation.z=-(t%720)/720*Math.PI*2; mh.rotation.z=-(t%60)/60*Math.PI*2; pend.rotation.z=Math.sin(performance.now()/1000*Math.PI)*.12; }); }
  { const g=grp(22.16,3.05,-Math.PI/2); B(1.1,.07,.025,teak,0,1.68,.02,g); for(let k=0;k<5;k++){ const p=C(.01,.014,.09,teakD,-.44+k*.22,1.68,.07,g,8); p.rotation.x=Math.PI/2-.25; } hang(g,-.22,.1,.32,.98,1.66,m(0x59604f,.95,{side:THREE.DoubleSide}),3); const hat=grp(0,0); scene.remove(hat); g.add(hat); hat.position.set(.22,1.62,.1); hat.rotation.x=Math.PI/2-.15; L([[0,.1],[.07,.1],[.095,.06],[.1,0],[.18,-.01],[.182,0]],m(0xc9ab72,.9,{side:THREE.DoubleSide}),0,0,0,hat); }
  // ---- 孝親房
  rug(24.25,1.05,2.7,1.9,0x6a6450,0x474536);
  for(const e of [-1,1]){ const x=(G.x0+G.x1)/2+e*.86, z=Z0+2.34, g=grp(x,z); B(.92,.04,.36,teak,0,.42,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.04,.4,.04,teakD,sx*.4,.2,sz*.13,g); B(.8,.03,.02,teakD,0,.14,0,g); soft(.88,.05,.33,.02,e<0?cotton:tea,0,.465,0,g); OB(x-.46,x+.46,z-.18,z+.18); }
  // a chest of drawers with the thermos and cups; two scrolls and a mirror's worth of wall filled above it
  { const W=1.05, D=.44, H=.92, x=G.x1-.05-D/2, z=1.86, g=grp(x,z,-Math.PI/2); B(W,H-.1,D,teak,0,H/2+.02,0,g); B(W+.05,.03,D+.04,teakD,0,H,.005,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.05,.08,.05,teakD,sx*(W/2-.04),.04,sz*(D/2-.04),g); for(const sx of [-1,1]) front(g,W/2-.03,.17,sx*(W/4),H-.13,D/2+.004,teak,teakD); for(let k=0;k<3;k++) front(g,W-.04,.2,0,.2+k*.22,D/2+.004,teak,teakD); OB(x-D/2,x+D/2,z-W/2,z+W/2);
    const Y=H+.016; B(.42,.016,.28,teakD,-.2,Y+.008,0,g); L([[0,0],[.06,0],[.064,.02],[.064,.24],[.05,.28],[.03,.3],[.032,.33],[.026,.345],[0,.35]],m(0x7c8a78,.35),-.3,Y+.016,-.03,g,26); { const h=new THREE.Mesh(new THREE.TorusGeometry(.05,.007,8,16,Math.PI),brass); h.position.set(-.235,Y+.19,-.03); h.rotation.z=-Math.PI/2; g.add(h); } for(const [a,b] of [[-.15,.05],[-.07,-.02]]) L([[0,0],[.024,0],[.03,.07],[.028,.07]],porc,a,Y+.016,b,g);
    B(.2,.05,.14,indigo,.12,Y+.025,.02,g); B(.19,.04,.135,tea,.125,Y+.07,.02,g); L([[0,0],[.05,0],[.07,.05],[.06,.12],[.035,.16],[.045,.18]],m(0xc4b89c,.4,{side:THREE.DoubleSide}),.38,Y,0,g); { const lf=m(0x4d6340,.8); for(let k=0;k<6;k++){ const a=k*1.05; tube([[.38,Y+.16,0],[.38+Math.cos(a)*.04,Y+.28,Math.sin(a)*.04],[.38+Math.cos(a)*.11,Y+.36,Math.sin(a)*.1]],.003,m(0x5b6b3c,.9),g,6); const o=new THREE.Mesh(new THREE.SphereGeometry(.04,8,5),lf); o.scale.set(1,.2,.6); o.rotation.y=-a; o.position.set(.38+Math.cos(a)*.11,Y+.365,Math.sin(a)*.1); g.add(sh(o)); } }
    scroll(G.x1-.05,2.0,1.6,-Math.PI/2,47,'bamboo'); scroll(G.x1-.05,2.0,2.12,-Math.PI/2,53,'orchid'); }
  palm(G.x0+.36,Z1-.36,1.55,13,[.32,1,1,.32]); floorLamp(G.x1-.3,Z1-.6);
  // leaves of the garden beds that reach through the court wall into these rooms: take those triangles out of the merged beds
  scene.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o.position.lengthSq()||!o.geometry.attributes.position||o.geometry.attributes.position.count<200) return; const ge=o.geometry; if(!ge.boundingBox) ge.computeBoundingBox(); const b=ge.boundingBox;
    if(!(b.min.z>1&&b.min.z<4.12&&b.max.z>4.6&&b.min.x>11&&b.max.x<27.5)) return; const p=ge.attributes.position, I=ge.index, n=I?I.count:p.count, out=[]; for(let i=0;i<n;i+=3){ const a=I?I.getX(i):i, c=I?I.getX(i+1):i+1, d=I?I.getX(i+2):i+2; if((p.getZ(a)+p.getZ(c)+p.getZ(d))/3>4.14) out.push(a,c,d); } if(out.length<n){ ge.setIndex(out); } });

  // 頭家臥房 after dark: the ceiling light sinks and the bedside lamp carries the room
  { const L=[]; for(const f of fixtures){ const p=f.light&&f.light.position; if(!p||p.x<-14.1||p.x>-9.82||p.z<-4.3||p.z>.2) continue; const low=p.y<1.2; if(low) f.light.distance=5; L.push({f,p:f.power,k:low?3.4:.42}); } let was=-1, at=0;
    ZL_ANIM.push(()=>{ const now=performance.now(); if(now<at) return; at=now+1500; const d=typeof SKY_DAY==='number'?SKY_DAY:1; if(Math.abs(d-was)<.02) return; was=d; for(const q of L) q.f.power=q.p*(d+(1-d)*q.k); applyLighting(); }); }

  /* ---------------- 坐、臥、點選說明 ---------------- */
  const TX={'rm.seat':['坐下','坐下歇一會兒。'],'rm.status':['在房裡坐著',''],'rm.zen':['坐床','坐上坐床，靜靜坐一會兒。'],'rm.zenst':['在臥房靜坐',''],'rm.lie':['躺下','躺下歇一會兒。'],'rm.liest':['躺著休息',''],
    'pl.dfB':['頭家臥房','書房裡頭，一道隔牆後面，紅眠床、坐床和更衣間。'],'pl.rl':['起居廳','第二進東廂明間，一家人坐著說話的地方。'],'pl.rg':['客房','第二進東廂北間，檜木總舖，留給來訪的朋友。'],'pl.rp':['孝親房','第二進東廂南間，兩張單人床，留給父母。']};
  for(const k in TX) if(!NPC_TXT[k]) NPC_TXT[k]=TX[k];
  const base={front:true,status:()=>NT('rm.status',0)};
  SEAT_KIND.rmchair=Object.assign({eye:1.12,pitch:-.08,sink:-.42,get label(){ return NT('rm.seat',0); },get hello(){ return NT('rm.seat',1); }},base);
  SEAT_KIND.rmzen={eye:1.3,pitch:-.05,front:true,sink:-.3,get label(){ return NT('rm.zen',0); },get hello(){ return NT('rm.zen',1); },status:()=>NT('rm.zenst',0)};
  SEAT_KIND.rmlie={eye:.84,pitch:.3,front:true,sink:0,lie:true,get label(){ return NT('rm.lie',0); },get hello(){ return NT('rm.lie',1); },status:()=>NT('rm.liest',0)};
  // undrawn boxes to click on: [w,h,d] centred at x,y,z, turned by yaw
  const HITM=new THREE.MeshBasicMaterial({visible:false}), hit=(w,h,d,x,y,z,yaw,u)=>{ const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),HITM); o.position.set(x,y,z); o.rotation.y=yaw; o.userData=u; scene.add(o); pickables.push(o); return o; };
  // facing: the way one looks when seated, as yaw (0 = −z, π/2 = −x); ap: where one stands before sitting down
  const place=(kind,x,z,yaw,ap,box,lieY)=>{ const nm=kind==='rmzen'?'rm.zen':kind==='rmlie'?'rm.lie':'rm.seat', si=addSeat(x,z,yaw,kind); Object.defineProperty(SEATS[si],'name',{get:()=>NT(nm,0)}); SEATS[si].ap={x:ap[0],z:ap[1]}; if(lieY) SEATS[si].lieY=lieY; const [w,h,d,hx=x,hz=z,y0=0]=box; hit(w,h,d,hx,y0+h/2,hz,yaw,{type:'seat',si,aim:()=>NT(nm,0)}); return si; };
  const Q=Math.PI/2, chair=(x,z,yaw,ap,w=.5,h=.94,d=.5)=>place('rmchair',x,z,yaw,ap,[w,h,d]);
  // 書房
  chair(-8.77,2.6,Q,[-8.62,2.04]); for(const e of [-1,1]) chair(-12.8,2.2+e*.82,Q+e*.42+Math.PI,[-11.95,2.2+e*.95],.78,.74,.78);
  // 臥房、更衣間
  place('rmzen',-13.33,-.78,-Q,[-12.4,-.78],[1.3,.5,1.0,-13.23,-.78,.05]); place('rmlie',-12.93,-3.57,Math.PI,[-11.45,-2.4],[1.42,.62,1.9,-12.93,-2.86,.2],.77); chair(-9.58,-2.92,-Q,[-9.0,-2.92],.92,.5,.34);
  // 客房
  place('rmlie',N.x0+.62,Z0+.5,Math.PI,[14.1,-1.35],[.98,.34,1.7,N.x0+.62,Z0+1.15,.36],.68); chair(14.0,1.15,-Q-.25,[14.0,.4],.6,.95,.6); chair(15.5,1.15,Q+.25,[15.5,.4],.6,.95,.6); chair(14.05,2.98,Math.PI,[14.65,2.3]);
  // 起居廳
  for(const k of [-1,0,1]) place('rmchair',19.6+k*.58,-3.46,Math.PI,[19.6+(k>0?1:-1),-2.5],[.56,.84,.7]); for(const s of [-1,1]) chair(19.6+s*1.78,-2.2,s*Q,[19.6+s*1.0,-1.8],.72,.84,.72);
  for(let k=0;k<4;k++){ const a=k*Q+Math.PI/4, c=Math.cos(a), n=Math.sin(a); chair(19.6+c*.78,1.72+n*.78,Math.atan2(c,n),[19.6+c*1.5,1.72+n*1.4],.38,.47,.38); } chair(21.98,2.45,Q,[21.35,2.45],1.15,.5,.36);
  // 孝親房
  { const xc=(G.x0+G.x1)/2; for(const s of [-1,1]) place('rmlie',xc+s*.86,Z0+.35,Math.PI,[xc+s*.86,-1.12],[1.0,.4,1.9,xc+s*.86,Z0+1.07,.25],.7); chair(23.5,1.3,-Q-.3,[23.6,.45],.6,.95,.6); chair(25.0,1.3,Q+.3,[24.9,.45],.6,.95,.6); chair(26.17,.62,-Q,[25.55,.35],.4,.48,.4); place('rmchair',25.0,3.28,Q,[24.5,2.5],[.7,.6,1.9]); }
  // the censer on the 經櫃: the stick grows shorter as it burns, the smoke from its tip (lit from the click below, 18d's 'inc')
  { const HB=HYBOSS; ZL_ANIM.push(()=>{ const dur=window.__incDur?window.__incDur():1500, el=(Date.now()-(HOUSE.binc||0))/1000, on=!!HOUSE.binc&&el>=0&&el<dur; HB.st.visible=HB.gl.visible=HB.sm.on=on; if(!on) return;
      const l=HB.len*(1-el/dur)+.004, K=window.__incK(HOUSE.bincK|0); HB.st.scale.y=l; HB.st.position.y=HB.y+l/2; HB.gl.position.y=HB.y+l; HB.stM.color.setHex(K.c); HB.sm.tint.setHex(K.s); HB.glM.color.setRGB(1,.38+.1*Math.sin(performance.now()/330),.12); HB.q.localToWorld(HB.v.set(0,HB.y+l+.002,0)); HB.sm.move(0,HB.v.x,HB.v.y,HB.v.z); }); }
  // things with a few words to say (texts in the back office)
  hit(.7,.5,1.1,-9.45,.99,2.98,0,{type:'rmmac'}); hit(.7,.1,.8,-9.45,.78,2.1,0,{type:'rmsutra'}); hit(.44,.98,2.1,-7.95,.49,2.6,0,{type:'rmcase'}); hit(.3,.3,.6,-7.95,1.13,1.9,0,{type:'rmcase'}); hit(.4,.62,.44,-7.95,1.29,3.34,0,{type:'rmcase'}); hit(.24,.28,.26,-8.01,1.12,2.6,0,{type:'fotang',k:'rminc',aim:()=>NT('ft.aim.inc',0)}); hit(1.6,.4,2.1,-12.93,2.2,-2.86,0,{type:'rmbed'}); hit(.58,2.1,4.02,HM.x1-.3,1.05,-1.9,0,{type:'rmward'}); hit(.5,1.25,1.2,-10.13,.63,-2.86,0,{type:'rmferry'});
  hit(4.6,.3,.3,14.56,.62,Z0+.14,0,{type:'rmpuji'}); hit(.5,1.55,.5,N.x0+.3,.78,-1.42,0,{type:'rmbasin'}); hit(.5,.12,.4,14.05,.78,Z1-.42,0,{type:'rmbook'}); hit(1.62,.98,.06,19.6,2,Z0+.05,0,{type:'rmpaint'}); hit(.42,1.2,1.15,17.25,.6,2.45,0,{type:'rmradio'}); hit(.5,.58,.5,(G.x0+G.x1)/2,.29,Z0+.25,0,{type:'rmnight'});
}
// {% endraw %}

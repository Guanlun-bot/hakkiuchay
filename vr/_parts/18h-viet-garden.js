// {% raw %}
/* ================= 第二進院子：順化老宅花園 =================
   照順化老宅的院子種的，歸來哥照顧（NP.gardenRound，一圈十二處）。
   十字石板路通四個門（中心 19.6、9.8），路以外都是修剪過的草地；靠牆高、往草地一層層低下來的花境，幾株高過屋簷的大樹遮蔭。
   西北角彎彎的石岸池子：越南式假山水（海上三山）、瀑布、七尾錦鯉。東北角柚樹、芒果樹，樹下觀音像背對觀音棕竹、面向石板路；龍眼樹旁石板小坪一張藤椅。
   南廳門兩邊一對檳榔；六盞石燈立在路邊，夜裡只照亮腳邊的石板和草（GLAMP）。
   點每一樣東西看說明（texts 的 vg*）。會動或會變的東西（魚、花、夜燈）要放進 ZL_DYN，不然會被 optimizeScene 合併凍住。
   亂數（rnd）有固定的種子：在中間增減東西會讓後面的植物換位置，要加新東西請放在最後面。 */
await (async function(){
  const BEFORE=new Set(scene.children);
  const M=(c,r=.85,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const add=(mesh,x,y,z,tag,p=scene)=>{ mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; if(tag){ mesh.userData=tag; pickables.push(mesh); } p.add(mesh); return mesh; };
  const cyl=(r1,r2,h,m,x,y,z,tag,p=scene,seg=14)=>add(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m),x,y,z,tag,p);
  const bx=(w,h,d,m,x,y,z,tag,p=scene)=>add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),x,y,z,tag,p);
  const lathe=(pts,m,x,y,z,tag,p=scene,seg=24)=>add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg),m),x,y,z,tag,p);
  let rndS=4242; const rnd=()=>(rndS=(rndS*16807)%2147483647)/2147483647;
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const month=taipeiMonth;
  const lumpy=(g,a0,a1)=>{ const a=g.attributes.position, K=new Map(); for(let i=0;i<a.count;i++){ const key=a.getX(i).toFixed(3)+','+a.getY(i).toFixed(3)+','+a.getZ(i).toFixed(3); if(!K.has(key)) K.set(key,a0+rnd()*(a1-a0)); const k=K.get(key); a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k); } g.computeVertexNormals(); return g; };
  const BED_Y=.17;   // soil level of the low brick beds
  const TAG={}; const tag=k=>TAG[k]||(TAG[k]={type:k});

  /* ---------- textures ---------- */

  const barkTex=ctex(256,512,(g,w,h)=>{ g.fillStyle='#5b4c3e'; g.fillRect(0,0,w,h); const R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(13);
    for(let k=0;k<160;k++){ const x=R()*w; g.strokeStyle=`rgba(${R()<.5?'30,22,16':'140,125,105'},${.25+R()*.35})`; g.lineWidth=1+R()*3; g.beginPath(); g.moveTo(x,0); let xx=x; for(let y=0;y<=h;y+=24){ xx+=(R()-.5)*8; g.lineTo(xx,y); } g.stroke(); } });
  const smoothBarkTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#a08c78'; g.fillRect(0,0,w,h); speck(g,w,h,500,['#c9b8a2','#7e6c5a','#b8a48e'],.6,[4,14]); });
  const fernTex=ctex(128,256,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#3f6a2e'; g.lineWidth=3; g.beginPath(); g.moveTo(w/2,h); g.quadraticCurveTo(w/2+8,h/2,w/2-4,6); g.stroke();
    for(let y=14;y<h-8;y+=7){ const t=y/h, l=(.15+.85*Math.sin(Math.PI*t))*w*.45; g.strokeStyle=y%14?'#4d7d35':'#3d6a2b'; g.lineWidth=3; g.beginPath(); g.moveTo(w/2,y); g.lineTo(w/2-l,y-6); g.moveTo(w/2,y); g.lineTo(w/2+l,y-6); g.stroke(); } });
  const cycadTex=ctex(256,64,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#2f4d22'; g.lineWidth=3; g.beginPath(); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke();
    for(let i=6;i<w-4;i+=4){ const l=h*.45*(1-i/w*.6); g.strokeStyle='#3a5c29'; g.lineWidth=2; g.beginPath(); g.moveTo(i,h/2); g.lineTo(i+6,h/2-l); g.moveTo(i,h/2); g.lineTo(i+6,h/2+l); g.stroke(); } });

  /* ---------- materials ---------- */
  const barkM=std(barkTex,1,2,{roughness:.95}), smoothBarkM=std(smoothBarkTex,1,2,{roughness:.7}), deadM=M(0xd9d2c2,.8);
  const fernM=new THREE.MeshStandardMaterial({map:fernTex,transparent:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.85});
  const cycadM=new THREE.MeshStandardMaterial({map:cycadTex,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.6});
  const soilM=M(0x3e2f22,1), woodStand=M(0x4a2a1a,.45), woodStandD=M(0x2e1a10,.5);
  const POT={brown:M(0x4e3322,.3), celadon:M(0x7d8f7a,.3), blue:M(0x2f4a6b,.3), cream:M(0xd8cdb4,.35), clay:M(0x8a5a3e,.8), red:M(0x6b2a1e,.35)};
  const leafMats=new Map(); const leafM=(c,k)=>{ const key=c+':'+k; if(!leafMats.has(key)){ const col=new THREE.Color(c); col.offsetHSL(0,0,(k-1)*.035); leafMats.set(key,M(col.getHex(),.82)); } return leafMats.get(key); };

  /* ---------- the ground ---------- */
  // 地面維持原本的草地（FIRST.lawn），只有中軸鋪一條石板路

  /* ---------- plants ---------- */
  // a tapered, twisting limb with bark
  function limb(pts,r0,r1,mat,p,radial=8){ const curve=new THREE.CatmullRomCurve3(pts.map(q=>V3(...q))), seg=Math.max(6,pts.length*4), g=new THREE.TubeGeometry(curve,seg,1,radial,false), a=g.attributes.position;
    for(let i=0;i<=seg;i++){ const t=i/seg, c=curve.getPointAt(t), r=r0+(r1-r0)*Math.pow(t,.8); for(let j=0;j<=radial;j++){ const k=i*(radial+1)+j, wob=1+.1*Math.sin(j*2.1+i*.7); a.setXYZ(k,c.x+(a.getX(k)-c.x)*r*wob,c.y+(a.getY(k)-c.y)*r*wob,c.z+(a.getZ(k)-c.z)*r*wob); } }
    g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); m.castShadow=true; p.add(m); return m; }
  // a pad of foliage: many small lumps in three shades
  function pad(x,y,z,s,c,p,t,n=11,flat=.5){ for(let k=0;k<n;k++){ const a=rnd()*6.28, rr=s*.6*Math.sqrt(rnd()); add(new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(s*(.22+rnd()*.14),1),.8,1.15),leafM(c,k%3)),x+Math.cos(a)*rr,y+(rnd()-.4)*s*.16,z+Math.sin(a)*rr*.85,t,p).scale.y=flat; } }
  // flowers or fruit for one plant as a single mesh that switches on in its months
  function blossoms(pts,color,size,months,p,shape='flat'){ if(!pts.length) return; const geos=[], base=shape==='fruit'?new THREE.SphereGeometry(size,7,5):shape==='bract'?new THREE.IcosahedronGeometry(size,0):new THREE.SphereGeometry(size,6,3);
    for(const [x,y,z] of pts){ const g=base.clone(); if(shape==='flat') g.scale(1,.5,1); g.translate(x,y,z); for(const n of Object.keys(g.attributes)) if(!['position','normal','uv'].includes(n)) g.deleteAttribute(n); geos.push(g.index?g.toNonIndexed():g); }
    const m=new THREE.Mesh(mergeGeos(geos),M(color,shape==='fruit'?.45:.7,{emissive:color,emissiveIntensity:.05})); m.castShadow=true; p.add(m); ZL_DYN.push(m);
    const set=()=>{ m.visible=months(month()); }; set(); let tt=0; ZL_ANIM.push(dt=>{ if((tt+=dt)>600){ tt=0; set(); } }); }
  const scatter=(pads,n,lift=.06)=>{ const out=[]; for(let i=0;i<n;i++){ const [x,y,z,s]=pads[i%pads.length], a=rnd()*6.28, rr=s*.6*Math.sqrt(rnd()); out.push([x+Math.cos(a)*rr,y+s*.1+rnd()*lift,z+Math.sin(a)*rr*.85]); } return out; };
  // an old tree (樹樁): trunk, branches, dead wood (舍利), pads, root flare, and its flowers/fruit
  function oldTree(T,p,t){ const g=new THREE.Group(); p.add(g); const bark=T.smooth?smoothBarkM:barkM;
    limb(T.trunk,T.r0,T.r1,bark,g); for(const b of (T.branches||[])) limb(b[0],b[1],b[2],bark,g,6); for(const b of (T.dead||[])) limb(b[0],b[1],b[2],deadM,g,6);
    if(T.flare) for(let i=0;i<5;i++){ const a=i*1.26+rnd()*.4; limb([[0,.1,0],[Math.cos(a)*T.flare*.6,.03,Math.sin(a)*T.flare*.6],[Math.cos(a)*T.flare,-.01,Math.sin(a)*T.flare]],T.r0*.55,T.r0*.15,bark,g,5); }
    for(const [x,y,z,s] of T.pads) pad(x,y,z,s,T.leaf,g,t,T.lumps||11,T.flat||.5);
    for(const B of (T.bloom||[])) blossoms(scatter(T.pads,B.n,B.lift),B.c,B.s,B.m,g,B.shape);
    return g; }

  // pots, stands, jars
  const jar=(x,z,m,t,r=.42,h=.6)=>{ lathe([[0,0],[r*.7,0],[r*.85,.05],[r*1.02,h*.45],[r,h*.78],[r*.92,h*.92],[r*1.02,h*.95],[r*1.02,h],[0,h]],m,x,0,z,t); cyl(r*.95,r*.95,.02,soilM,x,h-.01,z); return h; };
  const stand=(x,z,t,h=.52,w=.5,d=.42)=>{ const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g); bx(w,.05,d,woodStand,0,h-.025,0,t,g); bx(w-.06,.06,d-.06,woodStandD,0,h-.08,0,null,g);
    for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ bx(.05,h-.05,.05,woodStand,a*(w/2-.04),(h-.05)/2,b*(d/2-.04),null,g); } bx(w-.1,.03,.03,woodStandD,0,.08,d/2-.04,null,g); bx(w-.1,.03,.03,woodStandD,0,.08,-(d/2-.04),null,g); return h; };

  const group=(x,y,z,rot=0)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=rot; scene.add(g); return g; };

  // species
  const MO={always:()=>true};
  const SP={
    guihua:{leaf:0x2c4a26,trunk:[[0,0,0],[.12,.3,.05],[-.02,.62,-.03],[.14,.95,.02],[.04,1.25,0]],r0:.13,r1:.045,flare:.3,
      branches:[[[[.06,.55,0],[-.25,.75,.08],[-.45,.85,.05]],.05,.018],[[[.1,.9,.02],[.35,1.05,-.05],[.5,1.12,-.02]],.04,.015]],dead:[[[[.1,.25,.07],[.17,.42,.1],[.14,.58,.08]],.035,.012]],
      pads:[[-.48,.9,.05,.38],[-.25,1.0,.15,.3],[.5,1.18,-.02,.36],[.25,1.3,.08,.32],[.04,1.45,0,.42],[-.15,1.32,-.12,.3]],bloom:[{c:0xf0d9a0,s:.012,n:70,m:m=>m===9||m===10}]},
    huangmei:{leaf:0x5a7a34,trunk:[[0,0,0],[.12,.25,0],[-.05,.55,.03],[.1,.85,0]],r0:.1,r1:.035,flare:.22,dead:[[[[.08,.15,.06],[.15,.3,.07]],.03,.01]],
      branches:[[[[.02,.5,0],[-.3,.65,0],[-.45,.7,.03]],.035,.012]],pads:[[-.45,.74,0,.24],[.1,.95,0,.3],[.3,.8,.05,.22]],lumps:8,
      bloom:[{c:0xf2c02a,s:.03,n:70,m:m=>m===1||m===2,shape:'bract'}]},
    jinju:{leaf:0x2f5a26,trunk:[[0,0,0],[.04,.2,0],[-.02,.4,0]],r0:.05,r1:.025,pads:[[0,.5,0,.36],[0,.7,0,.3],[0,.36,0,.3]],lumps:14,flat:.8,
      bloom:[{c:0xf08a1a,s:.028,n:26,m:m=>m>=11||m<=3,shape:'fruit',lift:.02}]},
    zhenbai:{leaf:0x4b6b48,trunk:[[0,0,0],[.1,.12,.02],[-.05,.3,0],[.12,.48,-.03],[.02,.66,0],[-.12,.8,.02]],r0:.085,r1:.03,flare:.2,
      dead:[[[[0,0,.04],[-.06,.15,.05],[.06,.32,.06],[-.04,.5,.05],[.05,.7,.04],[.02,.92,.03]],.04,.01],[[[.1,.48,-.02],[.3,.55,-.04],[.42,.5,0]],.02,.006]],
      branches:[[[[.08,.45,-.02],[-.2,.52,0],[-.36,.48,.05]],.03,.012]],pads:[[-.38,.52,.04,.22],[-.2,.62,0,.18],[-.14,.86,0,.24],[.05,.78,-.08,.16]]},
    jiuli:{leaf:0x4f7d36,trunk:[[0,0,0],[-.08,.18,0],[.04,.36,.02],[-.03,.52,0]],r0:.05,r1:.02,flare:.12,branches:[[[[.02,.3,0],[.2,.4,.04],[.3,.42,0]],.02,.008]],
      pads:[[.3,.44,0,.2],[-.06,.58,0,.26],[.12,.6,.06,.18],[-.18,.48,-.04,.16]],bloom:[{c:0xf6f2e6,s:.014,n:40,m:m=>m>=6&&m<=10}]},
    ziwei:{leaf:0x3f6a30,smooth:1,trunk:[[0,0,0],[.08,.4,0],[-.05,.8,.03],[.05,1.15,0]],r0:.1,r1:.04,flare:.22,
      branches:[[[[0,.75,0],[-.3,1.0,.05],[-.42,1.25,0]],.04,.015],[[[.03,.95,0],[.3,1.2,-.05],[.38,1.4,0]],.035,.012]],
      pads:[[-.42,1.3,0,.34],[.38,1.45,0,.32],[0,1.5,.05,.38],[-.15,1.2,-.15,.26]],bloom:[{c:0xd88ab8,s:.03,n:60,m:m=>m>=6&&m<=9,shape:'bract'}]},
    bougain:{leaf:0x3d6a2a,trunk:[[0,0,0],[.15,.35,0],[-.05,.7,.05],[.12,1.0,0]],r0:.12,r1:.04,flare:.25,
      branches:[[[[.05,.65,0],[-.35,.85,0],[-.55,.8,.05]],.04,.014],[[[.1,.9,0],[.4,1.05,0],[.55,.98,0]],.035,.012]],
      pads:[[-.55,.86,.03,.3],[.55,1.02,0,.3],[.05,1.15,0,.36],[-.2,1.05,.12,.26],[.25,1.18,-.1,.24]],bloom:[{c:0xc8286e,s:.035,n:110,m:m=>m>=10||m<=5,shape:'bract'}]},
    shiliu:{leaf:0x4a7a2e,trunk:[[0,0,0],[-.1,.3,0],[.08,.6,.03],[-.04,.95,0]],r0:.1,r1:.035,flare:.22,dead:[[[[-.05,.2,.05],[-.12,.4,.06],[-.08,.55,.04]],.03,.01]],
      branches:[[[[0,.55,0],[.3,.75,.05],[.45,.85,0]],.035,.012]],pads:[[.45,.88,0,.28],[-.05,1.05,0,.34],[-.3,.9,.08,.24],[.15,1.1,-.1,.24]],
      bloom:[{c:0xe0502a,s:.025,n:24,m:m=>m>=5&&m<=7},{c:0xb8401e,s:.04,n:9,m:m=>m>=8&&m<=11,shape:'fruit',lift:0}]},
    yulan:{leaf:0x3e6b32,trunk:[[0,0,0],[.03,.5,0],[-.02,1.0,.02],[.02,1.45,0]],r0:.09,r1:.035,flare:.2,smooth:1,
      branches:[[[[0,.9,0],[-.25,1.15,0]],.03,.012],[[[0,1.1,0],[.22,1.35,.05]],.03,.012]],pads:[[-.25,1.2,0,.3],[.22,1.4,.05,.3],[0,1.6,0,.34],[0,1.3,-.15,.26]],
      bloom:[{c:0xfaf6ea,s:.03,n:16,m:m=>m>=4&&m<=9}]},
    quemei:{leaf:0x2e5426,trunk:[[0,0,0],[.12,.1,0],[.18,.25,.02],[.05,.4,0],[-.08,.5,0]],r0:.07,r1:.025,flare:.16,dead:[[[[.1,.08,.04],[.2,.2,.05]],.03,.01]],
      branches:[[[[.15,.22,0],[.35,.3,0],[.45,.28,.03]],.025,.01]],pads:[[.45,.32,0,.18],[-.08,.56,0,.22],[.1,.48,.05,.16]]},
    langyu:{leaf:0x4a6f2e,trunk:[[0,0,0],[.02,.25,0],[-.04,.5,0],[0,.7,0]],r0:.08,r1:.025,flare:.18,
      branches:[[[[0,.45,0],[-.2,.58,0],[-.3,.65,0]],.025,.01],[[[0,.55,0],[.2,.68,0],[.28,.75,0]],.022,.008]],pads:[[-.3,.68,0,.2],[.28,.78,0,.2],[0,.8,0,.26],[0,.62,.1,.18]]},
    fujiancha:{leaf:0x274a22,trunk:[[0,0,0],[.1,.15,0],[-.04,.3,0],[.06,.45,0]],r0:.065,r1:.02,flare:.14,branches:[[[[0,.25,0],[-.22,.3,0]],.02,.008]],
      pads:[[-.22,.33,0,.16],[.06,.5,0,.22],[.18,.4,0,.14]],bloom:[{c:0xf6f2e6,s:.012,n:24,m:MO.always}]},
    jimu:{leaf:0x6a2a3a,trunk:[[0,0,0],[.08,.2,0],[-.06,.38,0],[.03,.52,0]],r0:.07,r1:.02,flare:.14,branches:[[[[.05,.3,0],[.25,.36,0]],.022,.008]],
      pads:[[.25,.4,0,.18],[0,.56,0,.22],[-.15,.46,0,.16]],bloom:[{c:0xd84a8a,s:.02,n:28,m:m=>m>=3&&m<=5,shape:'bract'}]},
    shuimei:{leaf:0x4a7a35,trunk:[[0,0,0],[.12,.15,0],[.3,.12,0],[.45,-.05,0],[.52,-.2,0]],r0:.06,r1:.02,flare:.1,branches:[[[[.12,.15,0],[.05,.35,0]],.025,.01]],
      pads:[[.52,-.18,0,.18],[.35,.08,0,.18],[.05,.4,0,.2]],bloom:[{c:0xf4f0e4,s:.014,n:30,m:m=>m>=2&&m<=6}]},
    yangtao:{leaf:0x3f6a2c,trunk:[[0,0,0],[.12,.2,0],[-.04,.42,.02],[.06,.6,0]],r0:.07,r1:.025,flare:.14,branches:[[[[.04,.4,0],[-.25,.5,0],[-.35,.48,.03]],.025,.01]],
      pads:[[-.35,.52,0,.2],[.06,.66,0,.26],[.2,.55,.05,.18]],bloom:[{c:0xe8c33a,s:.03,n:8,m:MO.always,shape:'fruit',lift:0}]},
    cha:{leaf:0x24461f,trunk:[[0,0,0],[.04,.25,0],[-.03,.5,.02],[.02,.75,0]],r0:.04,r1:.018,branches:[[[[0,.35,0],[.16,.48,.05],[.22,.62,.02]],.018,.008]],
      pads:[[0,.6,0,.34],[.16,.66,.04,.24],[-.1,.85,0,.26],[.04,1.0,.02,.2]],lumps:12,bloom:[{c:0xa31c2c,s:.026,n:14,m:m=>m===12||m<=3}]}};

  // low plants in shallow basins

  // a tall tree in a big jar

  // a 樹樁 bonsai on a wooden stand

  // a cycad (蘇鐵) in a jar
  function cycad(x,z,t){ const h=jar(x,z,POT.cream,t,.38,.5); const g=group(x,h,z,0); limb([[0,0,0],[.02,.25,0],[0,.45,0]],.16,.12,barkM,g,10);
    for(let i=0;i<14;i++){ const f=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.26),cycadM); f.geometry.translate(.5,0,0); const pa=f.geometry.attributes.position; for(let k=0;k<pa.count;k++){ const u=pa.getX(k); pa.setY(k,pa.getY(k)+.18*u-.32*u*u); } f.geometry.computeVertexNormals();
      f.position.y=.47; f.rotation.order='YZX'; f.rotation.y=i*.45; f.rotation.z=.35+(i%2)*.25; f.rotation.x=Math.PI/2; g.add(f); }
    OB(x-.42,x+.42,z-.42,z+.42); }

  const frondGeo=(()=>{ const g=new THREE.PlaneGeometry(2.1,.8,10,1), a=g.attributes.position; for(let i=0;i<a.count;i++){ const u=(a.getX(i)+1.05)/2.1, w=a.getY(i)*(.4+.6*Math.sin(Math.PI*Math.min(1,u*1.1))); a.setXYZ(i,a.getX(i)+1.05,.35*u-1.2*u*u+w*.25*u,w); } g.computeVertexNormals(); return g; })();
  /* ---------- 觀葉、熱帶植物：大葉子用畫的貼圖（有缺刻、葉脈），一叢一叢種在大缸裡 ---------- */
  const leafTex=(kind)=>ctex(256,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(kind.length*31+7);
    const shape=(fill,draw)=>{ g.fillStyle=fill; g.beginPath(); draw(); g.fill(); };
    const vein=(c,lw,segs)=>{ g.strokeStyle=c; g.lineWidth=lw; g.beginPath(); for(const [a,b,cc,d] of segs){ g.moveTo(a,b); g.lineTo(cc,d); } g.stroke(); };
    if(kind==='monstera'){ shape('#2f5d2a',()=>{ g.moveTo(w/2,h*.98); g.bezierCurveTo(-w*.1,h*.75,w*.02,h*.08,w/2,h*.2); g.bezierCurveTo(w*.98,h*.08,w*1.1,h*.75,w/2,h*.98); });
      g.globalCompositeOperation='destination-out'; for(let i=0;i<7;i++){ const y=h*(.3+i*.09); g.lineWidth=9; g.beginPath(); g.moveTo(0,y-20); g.lineTo(w*.3,y); g.moveTo(w,y-20); g.lineTo(w*.7,y); g.stroke(); }
      for(let i=0;i<5;i++){ g.beginPath(); g.ellipse(w*(.36+(i%2)*.28),h*(.35+i*.1),5,9,0,0,7); g.fill(); } g.globalCompositeOperation='source-over';
      vein('#4f8a3e',3,[[w/2,h*.98,w/2,h*.22]]); }
    else if(kind==='alocasia'){ shape('#356a2c',()=>{ g.moveTo(w/2,h*.02); g.bezierCurveTo(w*.95,h*.25,w*.95,h*.7,w*.8,h*.98); g.lineTo(w/2,h*.78); g.lineTo(w*.2,h*.98); g.bezierCurveTo(w*.05,h*.7,w*.05,h*.25,w/2,h*.02); });
      vein('#8fbf6a',3,[[w/2,h*.78,w/2,h*.05]]); for(let i=1;i<6;i++){ const y=h*(.75-i*.12); vein('#7aab5a',1.6,[[w/2,y,w*.12,y-26],[w/2,y,w*.88,y-26]]); } }
    else if(kind==='banana'){ shape('#5e9a3c',()=>{ g.moveTo(w*.5,0); g.bezierCurveTo(w*.92,h*.1,w*.92,h*.9,w*.5,h); g.bezierCurveTo(w*.08,h*.9,w*.08,h*.1,w*.5,0); });
      g.globalCompositeOperation='destination-out'; for(let i=0;i<9;i++){ const y=h*(.12+R()*.8), s=R()<.5?0:w; g.lineWidth=2; g.beginPath(); g.moveTo(s,y); g.lineTo(w/2+(s?6:-6),y+6); g.stroke(); } g.globalCompositeOperation='source-over';
      vein('#a8c87a',4,[[w/2,0,w/2,h]]); for(let y=8;y<h;y+=7) vein('rgba(60,110,40,.5)',1,[[w/2,y,w*.12,y+10],[w/2,y,w*.88,y+10]]); }
    else if(kind==='strap'){ shape('#3a6e2c',()=>{ g.moveTo(w*.5,0); g.bezierCurveTo(w*.95,h*.25,w*.85,h*.85,w*.5,h); g.bezierCurveTo(w*.15,h*.85,w*.05,h*.25,w*.5,0); }); vein('#26451c',3,[[w/2,0,w/2,h]]); }
    else if(kind==='croton'){ shape('#2c5a24',()=>{ g.ellipse(w/2,h/2,w*.3,h*.48,0,0,7); }); vein('#e8c030',5,[[w/2,h*.04,w/2,h*.96]]); for(let i=1;i<7;i++){ const y=h*(.1+i*.12); vein(i%2?'#e05a2a':'#e8c030',3,[[w/2,y,w*.25,y-18],[w/2,y,w*.75,y-18]]); }
      for(let k=0;k<30;k++){ g.fillStyle=R()<.5?'#e8c030':'#d8482a'; g.beginPath(); g.arc(w*.3+R()*w*.4,h*.1+R()*h*.8,2+R()*3,0,7); g.fill(); } }
    else if(kind==='cordyline'){ shape('#7a1e3a',()=>{ g.moveTo(w*.5,0); g.bezierCurveTo(w*.8,h*.3,w*.75,h*.85,w*.5,h); g.bezierCurveTo(w*.25,h*.85,w*.2,h*.3,w*.5,0); }); vein('#c8406a',3,[[w/2,0,w/2,h]]); }
    else if(kind==='fan'){ for(let i=0;i<9;i++){ const a=-1.25+i*.31; g.save(); g.translate(w/2,h*.95); g.rotate(a); shape(i%2?'#2c5626':'#36642c',()=>{ g.ellipse(0,-h*.42,w*.045,h*.42,0,0,7); }); g.restore(); } }
    else if(kind==='selloum'){ shape('#2e5f2a',()=>{ g.moveTo(w/2,h); for(let i=0;i<=16;i++){ const t=i/16, a=Math.PI*(1.05+t*.9), r=(i%2?.3:.48)*w; g.lineTo(w/2+Math.cos(a)*r*1.0,h*.55+Math.sin(a)*r*1.05); } g.lineTo(w/2,h); });
      g.save(); g.scale(-1,1); g.translate(-w,0); shape('#2e5f2a',()=>{ g.moveTo(w/2,h); for(let i=0;i<=16;i++){ const t=i/16, a=Math.PI*(1.05+t*.9), r=(i%2?.3:.48)*w; g.lineTo(w/2+Math.cos(a)*r,h*.55+Math.sin(a)*r*1.05); } g.lineTo(w/2,h); }); g.restore(); vein('#6a9a50',3,[[w/2,h,w/2,h*.1]]); }
    else if(kind==='strelitzia'){ shape('#4d6e52',()=>{ g.ellipse(w/2,h/2,w*.24,h*.48,0,0,7); }); vein('#8aa890',3,[[w/2,h*.02,w/2,h*.98]]); }
  });

  const LEAF={}; const leafMat=k=>LEAF[k]||(LEAF[k]=new THREE.MeshStandardMaterial({map:leafTex(k),transparent:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.65}));
  // one leaf: a plane bent along its length (and a little across), on its petiole
  function bigLeaf(p,mat,w,l,len,yaw,tilt,y0,curl=.25,petM=null){ const g=new THREE.PlaneGeometry(w,l,3,6), a=g.attributes.position;
    for(let i=0;i<a.count;i++){ const v=(a.getY(i)+l/2)/l, u=a.getX(i)/w; a.setZ(i,-curl*l*v*v+Math.abs(u)*w*.18); a.setY(i,a.getY(i)+l/2); } g.computeVertexNormals();
    const piv=new THREE.Group(); piv.rotation.order='YXZ'; piv.rotation.y=yaw; piv.position.y=y0; p.add(piv);
    if(len>0){ const st=new THREE.Mesh(new THREE.CylinderGeometry(.008,.012,len,4),petM||leafM(0x4a6a2a,1)); st.position.y=len/2; st.rotation.x=0; const sp=new THREE.Group(); sp.rotation.x=tilt*.5; sp.add(st); piv.add(sp); }
    const m=new THREE.Mesh(g,mat); m.castShadow=true; const lp=new THREE.Group(); lp.rotation.x=tilt*.5; const lp2=new THREE.Group(); lp2.position.y=len; lp2.rotation.x=tilt*.6; lp2.add(m); lp.add(lp2); piv.add(lp); return m; }
  const F={
    monstera:{tex:'monstera',n:13,w:.72,l:.68,len:[.45,1.1],tilt:[.7,1.2],curl:.2},
    alocasia:{tex:'alocasia',n:8,w:.66,l:1.0,len:[.7,1.4],tilt:[.25,.6],curl:.15},
    selloum:{tex:'selloum',n:13,w:.8,l:.85,len:[.35,.8],tilt:[.9,1.4],curl:.3},
    birdsnest:{tex:'strap',n:17,w:.2,l:.95,len:[0,0],tilt:[.5,1.0],curl:.45},
    croton:{tex:'croton',n:24,w:.16,l:.32,len:[.1,.35],tilt:[.6,1.3],curl:.2},
    cordyline:{tex:'cordyline',n:20,w:.13,l:.6,len:[.55,.7],tilt:[.2,1.0],curl:.35,stem:.6},
    strelitzia:{tex:'strelitzia',n:11,w:.3,l:.7,len:[.8,1.3],tilt:[.15,.5],curl:.1}};

  // banana: a pseudo-stem and long tattered leaves arching out from the top

  // palm clump (散尾葵) and lady palm (觀音棕竹)

  function rhapis(x,z,t,pm=POT.blue){ const top=pm?jar(x,z,pm,t,.32,.45):BED_Y+.02, g=group(x,top-.02,z,rnd()*6), mat=leafMat('fan');
    for(let i=0;i<13;i++){ const a=i*.5, h=.9+rnd()*.9, ox=Math.cos(a)*.09, oz=Math.sin(a)*.08; limb([[ox,0,oz],[ox*1.3,h*.5,oz*1.3],[ox*1.8,h,oz*1.8]],.012,.009,M(0x3f3a2a,.9),g,5);
      for(let k=0;k<3;k++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),mat); m.position.set(ox*1.8,h-.05-k*.25,oz*1.8); m.rotation.set(-.9-rnd()*.4,a+k*2.5,0); g.add(m); m.castShadow=true; } }
    if(pm) OB(x-.34,x+.34,z-.34,z+.34); return g; }
  // Boston fern in a basin

  const LIMBS=[];                    // 大樹的枝：[起、中、迄、粗細、層、樹]，給金剛鸚鵡停
  const GYP=[21.2,7.3,-Math.PI/2];   // 觀音像的位置與朝向
  /* 夜裡的燈光：步道燈真的照亮腳邊的石板、草和葉子。只算在這院子的材質上，不佔全宅的點光源；白天為 0，不計算 */
  const GLAMP=(()=>{ const u={value:0}, path=[]; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) for(const [a,sd] of dx?[[1.72,1],[3.52,-1]]:[[2.62,dz]]) path.push([19.6+dx*a+(dz?sd*.63:0),9.8+dz*a+(dx?sd*.63:0),dz?-sd:0,dx?-sd:0]); const up=[[GYP[0]-.95,.08,GYP[1]-.3],[GYP[0]-.95,.08,GYP[1]+.3],[17.35,.46,12.35],[15.25,.44,12.25],[16.15,.42,12.45]];   // 觀音前兩盞；池裡三盞，照山石和瀑布
   
    const f=v=>v.toFixed(3), P=path.map(([x,z,a,b])=>`gL+=gPath(vec3(${f(x+a*.05)},.175,${f(z+b*.05)}),vec2(${f(a)},${f(b)}),gN);`).join('')+up.map(([x,y,z])=>`gL+=gUp(vec3(${f(x)},${f(y)},${f(z)}),gN);`).join('');
    const hook=sh=>{ sh.uniforms.uGL=u; sh.vertexShader='varying vec3 vGP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGP=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader=`uniform float uGL; varying vec3 vGP;
        float gPath(vec3 p,vec2 f,vec3 n){ vec3 l=p-vGP; float d2=dot(l,l); if(d2>4.) return 0.; float d=sqrt(d2); l/=d; return smoothstep(-.02,.22,l.y)*smoothstep(.0,.6,dot(-l.xz,f)/max(.001,length(l.xz)))*clamp(dot(n,l)*.7+.3,0.,1.)*1.25/(1.+d2*7.)*(1.-smoothstep(1.2,2.,d)); }
        float gUp(vec3 p,vec3 n){ vec3 l=p-vGP; float d2=dot(l,l); if(d2>9.) return 0.; float d=sqrt(d2); l/=d; return smoothstep(-.1,.3,-l.y+.12)*clamp(dot(n,l)*.8+.2,0.,1.)*.62/(1.+d2*1.1)*(1.-smoothstep(1.6,3.,d)); }\n`+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        if(uGL>.01){ vec3 gN=inverseTransformDirection(normal,viewMatrix); float gL=0.; ${P} totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.44)*gL*uGL*1.5; }`); };
    return {u,path,on:m=>{ m.onBeforeCompile=hook; return m; }}; })();
  // 彎曲池子的岸線：以 POND 為中心、每個方向的半徑
  const POND={x:16.45,z:13.35}, PR=[1.6,1.86,1.62,1.8,1.6,1.74,1.42,1.8], pondR=a=>{ const u=((a/(Math.PI/4))%8+8)%8, i=Math.floor(u), f=u-i, q=k=>PR[(i+k+8)%8]; return .5*(2*q(0)+(q(1)-q(-1))*f+(2*q(-1)-5*q(0)+4*q(1)-q(2))*f*f+(3*q(0)-q(-1)-3*q(1)+q(2))*f*f*f); };
  /* =============== 西北角：石岸水池、越南式假山水、錦鯉 =============== */
  /* POOL 是池子的外框（水面高、座位、障礙用它算），真正的岸線是上面的 POND／pondR。
     風吹植物會擺、水面漂幾片葉子、夏天蜻蜓、白天偶爾白頭翁來喝水、院子裡有鳥叫蟲鳴風聲。七尾錦鯉會討食、搶食、受驚。入夜有燈。 */
  const POOL={x0:14.65,x1:18.25,z0:11.55,z1:15.15, wy:.36, rim:.38, h:.45};
  await __part(0.15);
  { const P=POOL, cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, R=P.rim, H=P.h, t=tag('vgpool'), feedT={type:'koi'};

    const pebTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#3a3d36'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(71);
      for(let k=0;k<900;k++){ const v=Rr(); g.fillStyle=`rgb(${80+v*70},${78+v*66},${70+v*60})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,3+Rr()*5,2+Rr()*4,Rr()*3,0,Math.PI*2); g.fill(); } });
    // the basin: four wide walls (the seat), the floor of pebbles, clear water
    const pondG=()=>{ const h=new THREE.Shape(); for(let i=0;i<=64;i++){ const a=i/64*Math.PI*2, q=pondR(a)+.06, u=[POND.x+Math.cos(a)*q-cx,-(POND.z+Math.sin(a)*q-cz)]; i?h.lineTo(...u):h.moveTo(...u); } return new THREE.ShapeGeometry(h); };
    { const f=new THREE.Mesh(pondG(),std(pebTex,1,1,{roughness:1})); f.rotation.x=-Math.PI/2; f.position.set(cx,.06,cz); f.receiveShadow=true; scene.add(f); }
    const water=new THREE.Mesh(pondG(),new THREE.MeshStandardMaterial({color:0x4d6d62,roughness:.05,metalness:.1,transparent:true,opacity:.5,depthWrite:false}));
    water.rotation.x=-Math.PI/2; water.castShadow=false; water.userData=feedT; water.position.set(cx,P.wy,cz); scene.add(water); pickables.push(water); window.__PONDW=water;
    /* ---- 池中一座山（參考齋主給的山水盆照片）：深色的石頭被青苔包住，頂面和凸面綠、垂直面露出黑石、碰水的地方濕暗；石上有山洞，水從主峰的山洞流出來。
       山在池子中間偏後偏南廳，一側高而密（主峰、次峰、配峰），往前、往東（面向中軸與過廳）一級級低下來入水，正面和東面空出一片開闊的水。
       石上長滿植物，但有主次：蕨、文竹狀的細葉、六月雪（白花）、一株青楓（隨月份轉色）、一株懸崖松、一棵真柏，薜荔從石壁垂下來；峰頂只有青苔。 */
    const IS={x:15.92,z:14.05,rx:.8,rz:.6};           // the island (an ellipse); the koi keep out of it
    const ISLES=[IS,{x:17.32,z:13.95,rx:.28,rz:.32},{x:15.6,z:12.7,rx:.38,rz:.24},{x:17,z:12.78,rx:.08,rz:.08}];
    const inIsland=(x,z,m=0)=>ISLES.some(I=>((x-I.x)/(I.rx+m))**2+((z-I.z)/(I.rz+m))**2<1);

    const mossTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#5f7f33'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(23);
      for(let k=0;k<2400;k++){ const v=Rr(); g.fillStyle=v<.35?`rgba(${108+Rr()*30},${140+Rr()*30},${58+Rr()*20},.6)`:v<.7?`rgba(${52+Rr()*15},${78+Rr()*15},${30+Rr()*10},.6)`:`rgba(${80+Rr()*20},${96+Rr()*18},${40+Rr()*10},.5)`; g.fillRect(Rr()*w,Rr()*h,1+Rr()*3,1+Rr()*3); } });
    const mossM=std(mossTex,2,2,{roughness:1});
    // the moss: a copy of the upward- and outward-facing faces, lifted a hair off the stone; the wet band: the faces just above the water
    const capOf=(geo,sx,sy,sz,y0,keep,lift)=>{ const a=geo.attributes.position, out=[]; const v=[V3(),V3(),V3()], n=V3(), e1=V3(), e2=V3();
      for(let i=0;i<a.count;i+=3){ for(let j=0;j<3;j++) v[j].set(a.getX(i+j),a.getY(i+j),a.getZ(i+j)); e1.subVectors(v[1],v[0]); e2.subVectors(v[2],v[0]); n.crossVectors(e1,e2).normalize();
        const ny=V3(n.x/sx,n.y/sy,n.z/sz).normalize().y, wy=y0+(v[0].y+v[1].y+v[2].y)/3*sy, hsh=Math.sin(i*12.9898+y0*78.233)*43758.5453%1;
        if(keep(ny,wy,Math.abs(hsh))) for(let j=0;j<3;j++) out.push(v[j].x+n.x*lift,v[j].y+n.y*lift,v[j].z+n.z*lift); }
      if(!out.length) return null; const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(out,3)); g.computeVertexNormals();
      const uv=[]; for(let i=0;i<out.length;i+=3) uv.push(out[i]*3,out[i+2]*3+out[i+1]*2); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); return g; };
    // smooth shading for the stones: average the face normals of all faces that share a corner
    const smoothN=g=>{ const a=g.attributes.position, nrm=g.attributes.normal, K=new Map(); for(let i=0;i<a.count;i++){ const k=a.getX(i).toFixed(3)+','+a.getY(i).toFixed(3)+','+a.getZ(i).toFixed(3); let e=K.get(k); if(!e) K.set(k,e=[0,0,0,[]]); e[0]+=nrm.getX(i); e[1]+=nrm.getY(i); e[2]+=nrm.getZ(i); e[3].push(i); }
      for(const e of K.values()){ const l=Math.hypot(e[0],e[1],e[2])||1; for(const i of e[3]) nrm.setXYZ(i,e[0]/l,e[1]/l,e[2]/l); } nrm.needsUpdate=true; return g; };
    // a stone: a sphere pushed in and out by a few smooth waves (big planes and hollows), plus a little grain
    const stoneGeo=(r,det)=>{ const g=new THREE.IcosahedronGeometry(r,det), a=g.attributes.position, W=[0,1,2,3,4].map(i=>({d:V3(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),f:1.5+i*1.3+rnd(),p:rnd()*6,amp:.2/(1+i*.6)})), K=new Map(), v=V3();
      for(let i=0;i<a.count;i++){ v.set(a.getX(i),a.getY(i),a.getZ(i)); const key=v.x.toFixed(4)+','+v.y.toFixed(4)+','+v.z.toFixed(4); let k=K.get(key);
        if(k===undefined){ const d=v.clone().normalize(); k=1; for(const w of W) k+=w.amp*Math.sin(d.dot(w.d)*w.f+w.p); k=Math.max(.65,k-Math.max(0,-d.y-.6)*.4)+(rnd()-.5)*.04; K.set(key,k); }
        a.setXYZ(i,v.x*k,v.y*k,v.z*k); } g.computeVertexNormals(); return g; };

    // a craggy mass: lumps around a core, getting smaller and fewer as it rises; returns ledge points for planting

    /* ---- plants on the rocks, and the things that sway in the wind (SWAY) */
    const SWAY=[]; const sway=(g,amp=.06)=>{ ZL_DYN.push(g); SWAY.push({g,amp,ph:rnd()*6,rx:g.rotation.x,rz:g.rotation.z}); return g; };
    const fernLt=new THREE.MeshStandardMaterial({map:fernTex,transparent:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.85,color:0xc4e29a});
    const fernClump=(x,y,z,s,n=7,droop=.25)=>{ const g=group(x,y,z,rnd()*6); g.scale.setScalar(s);
      for(let i=0;i<n;i++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.13,.42,1,6),i%3?fernLt:fernM); pl.geometry.translate(0,.21,0); const pa=pl.geometry.attributes.position; for(let k=0;k<pa.count;k++){ const v=pa.getY(k)/.42; pa.setZ(k,-droop*v*v); } pl.geometry.computeVertexNormals();
        pl.rotation.order='YXZ'; pl.rotation.y=i/n*6.28+rnd()*.4; pl.rotation.x=-(.15+rnd()*.55); g.add(pl); } return sway(g,.05); };
    // 文竹 (asparagus fern): tiers of fine, flat, light-green sprays on thin wiry stems

    // 六月雪 (serissa): a little woody shrub, tiny leaves, white flowers in early summer

    // 青楓 (Japanese maple): fine twigs, star leaves in soft tiers; the leaves change colour with the month

    // 薜荔 (creeping fig): strands of small round leaves hanging down the rock faces

    // pines (黑松): a curving trunk, horizontal branches, flat cloud-pads of needles

    /* ---- d 越南式假山水（hòn non bộ）：海上三山。淺色石灰岩直立出水，水線處被浪蝕進去一圈；一主二客三座島，中間留開闊的水面和水道；
       山頂與石階上叢生小樹，一株榕樹抱石、根沿石壁垂到水裡；水從主峰半腰的洞口落下。池後是一片暗竹，讓淺色的石頭跳出來。 */
    let limeM=null;
    function vietIslands(){
      const limeTex=ctex(512,512,(g,w,h)=>{ g.fillStyle='#a5a294'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(61);
        for(let k=0;k<900;k++){ const v=Rr(); g.fillStyle=v<.42?`rgba(98,97,88,${.06+Rr()*.13})`:v<.85?`rgba(206,202,186,${.07+Rr()*.16})`:`rgba(164,126,84,${.05+Rr()*.12})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,6+Rr()*30,4+Rr()*18,(Rr()-.5)*.8,0,7); g.fill(); }
        for(let k=0;k<150;k++){ const x=Rr()*w, y=Rr()*h, l=40+Rr()*180, a=.08+Rr()*.22; const gr=g.createLinearGradient(0,y,0,y+l); gr.addColorStop(0,`rgba(52,54,48,${a})`); gr.addColorStop(1,'rgba(52,54,48,0)'); g.fillStyle=gr; g.fillRect(x,y,2+Rr()*9,l); }
        for(let k=0;k<70;k++){ g.strokeStyle=`rgba(48,48,42,${.25+Rr()*.35})`; g.lineWidth=.8+Rr()*2; g.beginPath(); let x=Rr()*w, y=Rr()*h; const flat=Rr()<.45; g.moveTo(x,y); for(let q=0;q<6;q++){ x+=flat?12+Rr()*20:(Rr()-.5)*18; y+=flat?(Rr()-.5)*8:9+Rr()*18; g.lineTo(x,y); } g.stroke(); } });
      limeM=GLAMP.on(std(limeTex,1,1,{roughness:.96})); const notchM=GLAMP.on(M(0x4a4a40,.55).clone()), holeM=new THREE.MeshBasicMaterial({map:ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(29); for(let i=0;i<26;i++){ const a=Rr()*6.28, q=Rr()*17, x=64+Math.cos(a)*q, y=66+Math.sin(a)*q*1.2, r=16+Rr()*16, gr=g.createRadialGradient(x,y,r*.25,x,y,r); gr.addColorStop(0,'rgba(20,20,15,.42)'); gr.addColorStop(1,'rgba(30,29,22,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); } }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});

      // a limestone tower: near-vertical sides, a wave-cut notch at the waterline, a broken rounded top; at(angle,u) gives a point on its face
      const tower=(x,z,h,r,o={})=>{ const s=[0,1,2,3,4].map(()=>rnd()*6.28), lean=o.lean||[0,0], sx=o.sx||1, sz=o.sz||1, ry=o.ry||0, y0=P.wy-.3, H1=h+.3;
        const at=(a,u,out=0)=>{ const y=u*H1, above=y-.3;
          let k=1+.16*Math.sin(a*2+s[0]+u*1.6)+.12*Math.sin(a*3+s[1]-u*3)-.13*Math.pow(Math.abs(Math.sin(a*2+s[2]+Math.sin(u*5+s[0])*.5)),6)+.05*Math.sin(a*9+s[3]+Math.sin(u*9)*1.1)+.025*Math.sin(a*17+u*13);   // buttresses and flutes
          k*=1+.05*Math.sin(u*H1*17+s[4]+Math.sin(a*2)*1.2)*Math.sin(a*2+s[1]+u*5)+.022*Math.sin(u*H1*41+a*2);                                                           // bedding
          k*=1-.24*Math.exp(-Math.pow((above-.03)/.05,2));                                                                                          // the notch
          const b=.7+.17*Math.sin(a+s[1])+.09*Math.sin(a*3+s[2]), cap=u<b?1:Math.sqrt(Math.max(0,1-Math.pow((u-b)/(1-b),2)));
          k*=(1.06-.4*u)*cap; const rr=r*k+out, c=Math.cos(a+ry), d=Math.sin(a+ry); return V3(x+c*rr*sx+lean[0]*u*h,y0+y,z+d*rr*sz+lean[1]*u*h); };
        const NA=72, NU=54, pos=[], uv=[], idx=[]; for(let j=0;j<=NU;j++) for(let i=0;i<=NA;i++){ const u=j/NU, a=i/NA*Math.PI*2, p=at(a,u); pos.push(p.x,p.y,p.z); uv.push(i/NA*Math.max(1,Math.round(r*5)),u*H1*.9); }
        for(let j=0;j<NU;j++) for(let i=0;i<NA;i++){ const q=j*(NA+1)+i; idx.push(q,q+NA+1,q+1,q+1,q+NA+1,q+NA+2); }
        const g0=new THREE.BufferGeometry(); g0.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g0.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g0.setIndex(idx); g0.computeVertexNormals();
        { const n=g0.attributes.normal; for(let j=0;j<=NU;j++){ const p=j*(NA+1), q=p+NA, v=V3(n.getX(p)+n.getX(q),n.getY(p)+n.getY(q),n.getZ(p)+n.getZ(q)).normalize(); if(!v.lengthSq()) v.set(0,1,0); n.setXYZ(p,v.x,v.y,v.z); n.setXYZ(q,v.x,v.y,v.z); } }
        add(new THREE.Mesh(g0,limeM),0,0,0,t);
        const up=[]; { const n=g0.attributes.normal, q=g0.attributes.position; for(let k=0;k<q.count;k++) if(n.getY(k)>.3&&q.getY(k)>P.wy+.12) up.push([q.getX(k),q.getY(k),q.getZ(k),n.getX(k),n.getY(k),n.getZ(k)]); }
        { const wp=[], wi=[], WN=5, u1=(.3+.055)/H1, u0=.2/H1; for(let j=0;j<=WN;j++) for(let i=0;i<=NA;i++){ const p=at(i/NA*Math.PI*2,u0+(u1-u0)*j/WN,.004); wp.push(p.x,p.y,p.z); }
          for(let j=0;j<WN;j++) for(let i=0;i<NA;i++){ const q=j*(NA+1)+i; wi.push(q,q+NA+1,q+1,q+1,q+NA+1,q+NA+2); } const wg=new THREE.BufferGeometry(); wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3)); wg.setIndex(wi); wg.computeVertexNormals(); scene.add(new THREE.Mesh(wg,notchM)); }
        return {at,x,z,h,r,up,top:at(0,1)}; };
      // foliage: small leaf sprays with softened normals; everything of one tone goes into one mesh
      const sprigTex=ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(37); for(let i=0;i<34;i++){ const x=w*(.14+.72*Rr()), y=h*(.14+.72*Rr()), l=11+Rr()*8, c=Rr();
        g.save(); g.translate(x,y); g.rotate(Rr()*6.28); g.fillStyle=c<.35?'#3f5f2c':c<.72?'#557a38':c<.93?'#74984a':'#95ad5c'; g.beginPath(); g.ellipse(0,0,l*.42,l,0,0,7); g.fill(); g.restore(); } });
      const tone=c=>new THREE.MeshStandardMaterial({map:sprigTex,color:c,emissive:c,emissiveMap:sprigTex,emissiveIntensity:0,alphaTest:.4,side:THREE.DoubleSide,roughness:.8}), TN=[tone(0xb4c49c),tone(0xe6efc4)], GL=[[],[]], UP=V3(0,1,0);
      ZL_ANIM.push(()=>{ const e=.04+.16*Math.min(1,SKY_DAY); for(const m of TN) m.emissiveIntensity=e; });
      const cloud=(p,rx,ry,n,s=.11,k=0)=>{ for(let i=0;i<n;i++){ const a=rnd()*6.28, v=rnd()*2-1, q=Math.cbrt(rnd()), c=Math.sqrt(1-v*v), d=V3(Math.cos(a)*c,v,Math.sin(a)*c), g=new THREE.PlaneGeometry(1,1); const sc=s*(.75+rnd()*.5); g.scale(sc,sc,1); g.rotateX(-1.57+(rnd()-.5)*1.7); g.rotateY(rnd()*6.28);
          g.translate(p.x+d.x*rx*q,p.y+d.y*ry*q,p.z+d.z*rx*q); const nn=d.clone().lerp(UP,.5).normalize(), na=g.attributes.normal; for(let j=0;j<4;j++) na.setXYZ(j,nn.x,nn.y,nn.z); GL[k].push(g); } };
      // scrub on the summit and on the ledges of a tower
      const wood=(T,n,s,tufts)=>{ for(let i=0;i<Math.min(420,T.up.length*.5);i++){ const e=T.up[Math.floor(rnd()*T.up.length)]; if(rnd()>e[4]*1.2) continue; const sc=.035+rnd()*.03, g=new THREE.PlaneGeometry(sc,sc); g.rotateX(-1.57+(rnd()-.5)*.9); g.rotateY(rnd()*6.28); g.translate(e[0]+e[3]*.012,e[1]+e[4]*.012,e[2]+e[5]*.012); const na=g.attributes.normal; for(let k=0;k<4;k++) na.setXYZ(k,0,1,0); GL[0].push(g); }
         for(let i=0;i<n;i++){ const p=T.at(rnd()*6.28,.76+rnd()*.23); p.y+=s*.32; cloud(p,s*(.8+rnd()*.5),s*(.5+rnd()*.3),26,s*.62,rnd()<.35?1:0); }
        for(let i=0;i<tufts;i++){ const p=T.at(rnd()*6.28,.38+rnd()*.42,.015); cloud(p,s*.42,s*.34,9,s*.5,rnd()<.5?1:0); } };

      /* 主山靠後偏南廳，兩肩一高一低；客山一在西廂側、一在前方低處；幾塊礁石點在水面 */
      const main=tower(15.92,14.08,1.92,.54,{lean:[-.03,.05],sx:1.14,ry:.4}), sh1=tower(16.42,14.3,1.28,.33,{lean:[.05,0],ry:1.1}), sh2=tower(15.45,13.82,.95,.29,{lean:[-.05,-.03],ry:2.2});
      const g1=tower(17.38,14.05,.98,.255,{lean:[.03,-.02],ry:.8}), g1b=tower(17.18,13.72,.42,.15,{ry:2}), g2=tower(15.5,12.72,.6,.225,{lean:[-.04,-.03],sx:1.2,ry:1.6}), g2b=tower(15.84,12.6,.26,.12,{ry:.5});
      tower(17.0,12.78,.2,.1); tower(16.72,14.6,.55,.17); tower(17.62,13.28,.13,.075);
      wood(main,17,.19,9); wood(sh1,9,.145,6); wood(sh2,9,.14,4); wood(g1,11,.15,5); wood(g1b,5,.09,1); wood(g2,9,.13,3); wood(g2b,2,.06,0);
      // sea caves at the waterline and the spring-mouth halfway up the main tower
      const hole=(T,a,u,w,h1)=>{ const p=T.at(a,u,.012), q=T.at(a,u,.4), m=new THREE.Mesh(new THREE.CircleGeometry(1.7,20),holeM); m.scale.set(w,h1,1); m.position.copy(p); m.lookAt(q.x,p.y,q.z); scene.add(m); return p; };
      const towards=(T,x,z,ry)=>Math.atan2(z-T.z,x-T.x)-ry;
      hole(g1,towards(g1,18.6,12.6,.8),.3/1.28+.07,.06,.08); hole(g2,towards(g2,17,12.2,1.6),.3/.9+.1,.055,.065); hole(sh1,towards(sh1,18,13,1.1),.36,.05,.08);
      for(const k of [0,1]) if(GL[k].length) { /* baked after the banyan below adds its crown */ }
      // 榕樹抱石: rooted on the lower shoulder of the main tower, leaning out over the water toward the courtyard; its roots run down the face
      { const a0=towards(main,17.6,12.9,.4), b=main.at(a0,.62,-.02), dx=Math.cos(a0+.4), dz=Math.sin(a0+.4), P0=(f,y,s=0)=>[b.x+dx*f-dz*s,b.y+y,b.z+dz*f+dx*s];
        limb([P0(-.03,0),P0(.1,.09),P0(.17,.24),P0(.33,.36)],.05,.026,smoothBarkM,scene,8); limb([P0(.16,.22),P0(.12,.4,.06),P0(.18,.52,.12)],.026,.011,smoothBarkM,scene,6); limb([P0(.26,.32),P0(.42,.38,-.12),P0(.52,.4,-.22)],.02,.008,smoothBarkM,scene,6); limb([P0(.33,.36),P0(.48,.4,.05),P0(.62,.38,.1)],.022,.008,smoothBarkM,scene,6);
        for(const [f,y,s,r,n] of [[.18,.58,.12,.2,60],[.36,.5,0,.2,60],[.56,.45,-.22,.17,46],[.66,.43,.1,.17,46]]) cloud(V3(...P0(f,y,s)),r,.07,n,.095,1);
        for(let i=0;i<9;i++){ const pts=[]; let a=a0+(i-4)*.05; const end=.17+rnd()*.12, drift=(i-4)*.05+(rnd()-.5)*.12; for(let q=0;q<=7;q++){ const f=q/7, p=main.at(a+drift*f*1.5+Math.sin(q*1.9+i)*.035,.63-(.63-end)*f,.008); pts.push([p.x,p.y,p.z]); } limb(pts,.017+rnd()*.008,.005,smoothBarkM,scene,5); }
        for(let i=0;i<6;i++){ const p=P0(.3+rnd()*.35,.38,(rnd()-.5)*.3), l=.16+rnd()*.24; limb([p,[p[0]+.01,p[1]-l*.5,p[2]],[p[0],p[1]-l,p[2]+.01]],.004,.002,smoothBarkM,scene,4); } }
      GL.forEach((L,k)=>{ if(!L.length) return; const m=new THREE.Mesh(mergeGeos(L),TN[k]); m.castShadow=m.receiveShadow=true; m.userData=t; scene.add(m); L.length=0; });   // let go of the little planes: seventy thousand of them
      // one red-leaved maple would be foreign here; a few ferns and sweet flags stay at the waterline
      for(const [x,z,s] of [[16.62,13.95,.55],[15.5,13.5,.5],[17.3,13.62,.4]]) fernClump(x,P.wy+.12,z,s);
      return {main}; }
    rndS=2026; const VI=vietIslands(); rndS=1959796972;   // 山和其他東西各用各的亂數，改山不會動到別的
    { // 池邊：一圈疊起來的石灰石，外高內低；石後填土
      const keepS=rndS, shoreM=limeM.clone(); shoreM.color.setHex(0xdad9d4); GLAMP.on(shoreM); rndS=515; const outer=new THREE.Shape(), hole=new THREE.Path(); for(let i=0;i<=64;i++){ const a=i/64*Math.PI*2, f=(q)=>[POND.x+Math.cos(a)*(pondR(a)+q)-cx,-(POND.z+Math.sin(a)*(pondR(a)+q)-cz)]; i?outer.lineTo(...f(.2)):outer.moveTo(...f(.2)); i?hole.lineTo(...f(.02)):hole.moveTo(...f(.02)); }
      outer.holes.push(hole); const bank=new THREE.Mesh(new THREE.ExtrudeGeometry(outer,{depth:.33,bevelEnabled:false}),M(0x4d483c,1)); bank.rotation.x=-Math.PI/2; bank.position.set(cx,.01,cz); bank.receiveShadow=true; bank.userData=t; scene.add(bank); pickables.push(bank);
      const stone=(x,y,z,r,sx,sy,sz,ry,moss=.55)=>{ const g=smoothN(stoneGeo(r,3)), o=add(new THREE.Mesh(g,shoreM),x,y,z,t); o.scale.set(sx,sy,sz); o.rotation.y=ry; if(moss<1){ const mc=capOf(g,sx,sy,sz,y,(ny,wy,h)=>ny+(h-.5)*.35>moss+.3,.004); if(mc){ const m=new THREE.Mesh(smoothN(mc),mossM); m.receiveShadow=true; o.add(m); } } return o; };
      for(const [n,off,y,r,sy] of [[33,.2,.1,.2,.85],[29,.13,.34,.16,.72]]) for(let i=0;i<n;i++){ const a=(i+(y>.2?.5:0)+(rnd()-.5)*.35)/n*Math.PI*2, q=pondR(a)+off, s=.8+rnd()*.5; stone(POND.x+Math.cos(a)*q,y+(rnd()-.5)*.03,POND.z+Math.sin(a)*q,r*s,1.25,sy,.95,-a+Math.PI/2+(rnd()-.5)*.4,1); }
      // 草地上的景石：三組，每組一高一低一臥
      for(const [x,z,s] of [[18.5,8.7,.75],[20.8,10.98,.9],[18.65,13.9,.9]]){ const a=rnd()*6; stone(x,.2*s,z,.2*s,.85,1.75,.75,a,1); stone(x+.27*s*Math.cos(a),.1*s,z+.27*s*Math.sin(a),.16*s,1.3,.95,.95,a+1,1); stone(x+.3*s*Math.cos(a+2),.05*s,z+.3*s*Math.sin(a+2),.12*s,1.5,.7,1,a+2,1); OB(x-.3*s,x+.3*s,z-.3*s,z+.3*s); }
      // 四組立石（和假山同一種石灰石）：主石立、次石依、臥石伏，都半埋在蕨叢裡
      for(const [X,Z,S] of [
        [16.4,6.55,[[0,0,.27,.95,2.1,.7,.4],[.3,.2,.2,1.1,1.35,.8,1.2],[-.22,.3,.17,1.4,.75,1,2.2],[.42,-.16,.12,1.3,.7,1,.2]]],       // 藤椅背後
        [20.95,12.75,[[0,0,.19,.62,3.3,.55,.3],[.24,.12,.16,.65,2.3,.6,1.4],[-.14,.26,.14,.8,1.4,.7,2.5],[.1,-.27,.13,1.4,.7,1,.6]]],  // 竹前石筍
        [22.45,11.2,[[0,0,.22,.95,1.7,.75,2.6],[.3,.1,.17,1.3,.9,.9,.8],[-.22,-.14,.12,1.4,.7,1,1.9]]]]){ for(const [a,b,r,sx,sy,sz,ry] of S) stone(X+a,r*sy*.72,Z+b,r,sx,sy,sz,ry,1); OB(X-.35,X+.35,Z-.3,Z+.3); }
      // 觀音像：掃描模型（公開授權）精簡成四萬五千面；guanyin.bin 依序是座標、貼圖座標、頂點色（把拍攝時的明暗拉勻）、面、法線；放進 ZL_DYN，免得合併網格時被併壞
      LATE.push((async()=>{ const b=await (await fetch('guanyin.bin')).arrayBuffer(), [n,m]=new Uint32Array(b,0,2); let o=8; const F=(T,k,c=n)=>{ const a=new T(b,o,c*k); o+=a.byteLength; return a; }, g=new THREE.BufferGeometry(), A=(a,k)=>new THREE.BufferAttribute(a,k,true);
        g.setAttribute('position',A(F(Int16Array,3),3)); g.setAttribute('uv',A(F(Uint16Array,2),2)); g.setAttribute('color',A(F(Uint16Array,3),3)); g.setIndex(new THREE.BufferAttribute(F(Uint16Array,1,m),1)); g.setAttribute('normal',A(F(Int8Array,3),3));
        const tx=await new THREE.TextureLoader().loadAsync('guanyin.jpg'); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8; const s=new THREE.Mesh(g,GLAMP.on(new THREE.MeshStandardMaterial({map:tx,vertexColors:true,color:new THREE.Color(12.15,11.97,11.52),roughness:.72,envMapIntensity:.6,side:THREE.DoubleSide})));
        s.scale.setScalar(1.22); s.position.set(GYP[0],.535,GYP[1]); s.rotation.y=GYP[2]; s.castShadow=s.receiveShadow=true; ZL_DYN.push(s); scene.add(s); renderer.shadowMap.needsUpdate=true; })().catch(e=>console.warn('guanyin',e)));
      rndS=keepS; }
    // water lilies in the open water
    const padM=M(0x3d6b2f,.6,{side:THREE.DoubleSide}); const LILY=[[17.55,12.2,.09],[15.3,12.15,.08],[17.65,13.1,.075],[16.6,12.3,.065],[17.7,14.3,.07]];
    for(const [x,z,r] of LILY){ const m=new THREE.Mesh(new THREE.CircleGeometry(r,14,.3,Math.PI*2-.3),padM); m.rotation.x=-Math.PI/2; m.rotation.z=rnd()*6; add(m,x,P.wy+.004,z); }
    lathe([[0,0],[.025,.01],[.04,.035],[.03,.05]],M(0xf0b8c8,.5),17.55,P.wy+.01,12.2,null,scene,8);

    /* ---- 池後的背景：疏竹兩叢（牆角一叢低的、過廳那側一叢高的）；每叢併成兩個網格（竿、葉） */
    const bakeGeos=(geos,mat,p,cast=true)=>{ const m=new THREE.Mesh(mergeGeos(geos),mat); m.castShadow=cast; m.receiveShadow=true; p.add(m); geos.length=0; return m; };
    function backdrop(){

      {

        {
          // 疏竹：竿子直、看得到竹節，葉子只長在上半、一小簇一小簇往下垂；竿從樹籬後面立起來
          const culmTex=ctex(256,16,(g,w,h)=>{ g.fillStyle='#8f9a4e'; g.fillRect(0,0,w,h); for(let i=0;i<9;i++){ const x=i*w/9; g.fillStyle='#d9d8b0'; g.fillRect(x,0,3,h); g.fillStyle='#59622e'; g.fillRect(x+3,0,3,h); const gr=g.createLinearGradient(x+6,0,x+w/9,0); gr.addColorStop(0,'rgba(80,96,44,.35)'); gr.addColorStop(1,'rgba(180,176,96,.25)'); g.fillStyle=gr; g.fillRect(x+6,0,w/9-6,h); } });
          const culm2=std(culmTex,1,1,{roughness:.5}), sprayTex=ctex(256,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(53);
            g.strokeStyle='#7c8748'; g.lineWidth=2; g.beginPath(); g.moveTo(w/2,h); g.quadraticCurveTo(w*.52,h*.6,w*.48,h*.3); g.stroke();
            for(let i=0;i<17;i++){ const f=i/16, y=h*(.9-.62*f), a=(i%2?1:-1)*(1.25-.95*f)+(Rr()-.5)*.25, l=h*(.3+Rr()*.1), wd=12+Rr()*4; g.save(); g.translate(w*(.5-.02*f),y); g.rotate(a); g.fillStyle=['#4f7436','#648a42','#7fa250','#5a8040'][i%4]; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(wd,-l*.3,0,-l); g.quadraticCurveTo(-wd,-l*.3,0,0); g.fill(); g.restore(); } });
          const spM=new THREE.MeshStandardMaterial({map:sprayTex,color:0xb9c6a2,emissive:0xb9c6a2,emissiveMap:sprayTex,emissiveIntensity:0,alphaTest:.38,side:THREE.DoubleSide,roughness:.7}); ZL_ANIM.push(()=>{ spM.emissiveIntensity=.04+.2*Math.min(1,SKY_DAY); });
          const grove=(list,big)=>{ const [cx0,cz0]=list[0], g=group(cx0,0,cz0,0), cg=[], lg=[]; for(const [x,z,h,dx,dz] of list){ const c=new THREE.CatmullRomCurve3([V3(x-cx0,0,z-cz0),V3(x-cx0+dx*.1,h*.5,z-cz0+dz*.1),V3(x-cx0+dx*.4,h*.85,z-cz0+dz*.4),V3(x-cx0+dx,h,z-cz0+dz)]), r=(.0145+rnd()*.006)*(big?1.7:1);
              const tg=new THREE.TubeGeometry(c,16,r,7,false); cg.push(tg);
              const nodes=big?17:9; for(let k=0;k<nodes;k++){ const f=(big?.42:.64)+(big?.58:.36)*k/(nodes-1), p=c.getPointAt(Math.min(1,f)), m=(k>nodes-4?3:2)+(big?1:0), yaw0=k*2.4+rnd(); for(let q=0;q<m;q++){ const s=(.36+rnd()*.14)*(big?1.35:1)*(1.1-.35*(f-.5)), yaw=yaw0+q*2.6+rnd()*.5, reach=.05+rnd()*.12, gg=new THREE.PlaneGeometry(s*.9,s,2,3), pa=gg.attributes.position;
                  gg.translate(0,s*.5,0); for(let v=0;v<pa.count;v++){ const t2=pa.getY(v)/s; pa.setZ(v,-s*.42*t2*t2-Math.abs(pa.getX(v))*.25); } gg.rotateX(-(1.0+rnd()*.75)); gg.translate(0,0,-reach); gg.rotateY(yaw); gg.computeVertexNormals(); gg.translate(p.x,p.y+.02,p.z);
                  const na=gg.attributes.normal; for(let v=0;v<na.count;v++){ const nn=V3(na.getX(v),na.getY(v),na.getZ(v)); if(nn.y<0) nn.negate(); nn.lerp(V3(0,1,0),.4).normalize(); na.setXYZ(v,nn.x,nn.y,nn.z); } lg.push(gg); } } }
            bakeGeos(cg,culm2,g); bakeGeos(lg,spM,g); g.children.forEach(m=>{ m.userData=tag('vgbamboo'); pickables.push(m); }); sway(g,.01); };
          // 主叢在右（靠南廳牆），竿子高低錯開、往池面微彎；左邊只留三竿呼應
          grove([[14.1,13.25,2.95,.3,-.05],[14.14,13.02,2.7,.26,-.16],[14.1,13.5,2.75,.24,.1],[14.18,12.8,2.35,.24,-.2],[14.12,13.72,2.4,.2,.14],[14.2,13.14,2.2,.34,.04],[14.1,12.62,2.05,.14,-.2]]);
          grove([...Array(13)].map((_,i)=>{ const a=i*2.4, q=.07+.03*i%.24; return [21.35+Math.cos(a)*q,13.4+Math.sin(a)*q,4.1+((i*7)%13)/13*1.6,Math.cos(a)*(.35+(i%4)*.16)-.12,Math.sin(a)*(.3+(i%3)*.15)-.3]; }),true);

        }
      }

    }

    /* ---- behind the pool: 觀音棕竹 along the 南廳 wall and the 西廂 wall, a quiet green ground for the rocks; the rim softened with moss and ferns */
    OB(13.95,14.65,11.6,15.45);
    rndS=777; backdrop(); rndS=759320135;

    // the water deepens toward the middle; a dark band on the inside of the basin at the waterline
    { const d=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshBasicMaterial({color:0x14201b,transparent:true,opacity:.55,depthWrite:false})); d.rotation.x=-Math.PI/2; d.scale.set(1.25,1.15,1); d.position.set(cx,.07,cz-.15); scene.add(d);
        }
    water.material.color.setHex(0x3f5f52); water.material.opacity=.46;

    /* ---- the waterfall: out of the cave on the main peak, three drops down the front, into the open water.
       each drop is two sheets of streaked water scrolling at different speeds, a white lip where it breaks over the edge,
       a foamy patch where it lands, spray (points that fly and fall), rings of ripples where it hits the pool, and a little mist. */
    const WF={x:16.02,hitZ:13.18,steps:[[P.wy+.98,13.56],[P.wy+.5,13.47],[P.wy+.2,13.36],[P.wy,13.2]]};

    const falls=[];

    { /* 瀑布：水從山腰石縫滲出來，貼著石面往下滑，碰到兩道石唇才離開石頭、散成水簾，落到池面前分成三股。
         整條是沿山石表面（main.at）長出來的連續水帶，寬窄、厚薄用頂點透明度控制；兩側石頭是濕的 */
      const T=VI.main, H1=T.h+.3, uW=.3/H1, A0=Math.atan2(-.98,.2)-.4, lips=[.47,.285];
      const bulge=u=>{ let o=.032; for(const L of lips){ const d=L-u; if(d>-.03&&d<=0) o=Math.max(o,.032+.055*(1+d/.03)); else if(d>0&&d<.15) o=Math.max(o,.032+.055*(1-Math.pow(d/.15,2.2))); } return o; };
      const free0=u=>{ let f=0; for(const L of lips){ const d=L-u; if(d>=0&&d<.15) f=Math.max(f,Math.min(1,.25+d/.05)*(1-Math.pow(d/.15,3))); } return f; };
      const flowTx=(seed,fine)=>{ const tx=ctex(256,512,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(seed); g.fillStyle=`rgba(190,214,218,${fine?.1:.3})`; g.fillRect(0,0,w,h);
          for(let i=0;i<(fine?420:240);i++){ const x=Rr()*w, y=Rr()*h, l=(fine?18:60)+Rr()*(fine?70:190), wd=(fine?.7:1.4)+Rr()*(fine?1.6:4), al=(fine?.35:.12)+Rr()*(fine?.6:.26), sw=(Rr()-.5)*10; for(const oy of [0,-h]){ const gr=g.createLinearGradient(0,y+oy,0,y+oy+l); gr.addColorStop(0,'rgba(248,252,252,0)'); gr.addColorStop(.35,`rgba(248,252,252,${al})`); gr.addColorStop(1,'rgba(248,252,252,0)'); g.strokeStyle=gr; g.lineWidth=wd; g.beginPath(); g.moveTo(x,y+oy); g.quadraticCurveTo(x+sw,y+oy+l*.5,x+sw*.3,y+oy+l); g.stroke(); } } }); tx.wrapS=tx.wrapT=THREE.RepeatWrapping; return tx; };
      const waterM=[]; const ribbon=(o,mat,out,alpha,wmul=1)=>{ const N=70, W=10, pos=[], uv=[], col=[], idx=[]; let len=0, prev=null;
        for(let j=0;j<=N;j++){ const f=j/N, u=o.u0+(o.u1-o.u0)*f, c=o.a(f), w=o.w(f)*wmul, mid=T.at(c,u,bulge(u)); if(prev) len+=mid.distanceTo(prev); prev=mid;
          for(let i=0;i<=W;i++){ const s=i/W*2-1, p=T.at(c+s*w,u,out+bulge(u)*(o.thin?.6:1)-Math.abs(s)*Math.abs(s)*.012); if(p.y<P.wy+.002) p.y=P.wy+.002; pos.push(p.x,p.y,p.z); uv.push(.5+s*w*(o.tex||1.5)+(o.shift||0),-len*1.5);
            const rag=1-Math.pow(Math.abs(s),2.4+1.2*Math.sin(u*60+s*4)), e=Math.min(1,f/.07); col.push(1,1,1,Math.max(0,rag)*e*alpha(u,f)); } }
        for(let j=0;j<N;j++) for(let i=0;i<W;i++){ const q=j*(W+1)+i; idx.push(q,q+1,q+W+1,q+1,q+W+2,q+W+1); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,4)); g.setIndex(idx); g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); scene.add(m); ZL_DYN.push(m); return m; };
      const wmat=(tx)=>{ const m=new THREE.MeshBasicMaterial({map:tx,transparent:true,vertexColors:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}); waterM.push(m); return m; };
      const film=flowTx(17,false), thread=flowTx(43,true), film2=flowTx(71,false), thread2=flowTx(97,true); falls.push({tx:film,sp:.42},{tx:thread,sp:.86},{tx:film2,sp:.5},{tx:thread2,sp:.98});
      const mF=wmat(film), mT=wmat(thread), mF2=wmat(film2), mT2=wmat(thread2), wetR=new THREE.MeshStandardMaterial({color:0x23261f,transparent:true,vertexColors:true,depthWrite:false,roughness:.18,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,side:THREE.DoubleSide});
      const wob=(f,k)=>.035*Math.sin(f*5+k)+.012*Math.sin(f*13+k*2), strands=[
        {u0:.66,u1:uW-.02,a:f=>A0+wob(f,0),w:f=>.09+.15*Math.pow(f,.8)+.03*Math.sin(f*11)},
        {u0:lips[0]+.01,u1:uW-.02,a:f=>A0-.17-.2*f+wob(f,2)*.7,w:f=>.045+.05*f,shift:.3},
        {u0:lips[1]+.01,u1:uW-.02,a:f=>A0+.24+.14*f+wob(f,4)*.5,w:f=>.035+.045*f,shift:.6},
        {u0:.58,u1:lips[0]-.02,a:f=>A0+.15+wob(f,5)*.5-.06*f,w:f=>.03+.015*f,shift:.8,thin:1}];
      strands.forEach((o,i)=>{ ribbon({...o,u0:Math.min(.7,o.u0+.02),thin:1},wetR,-.006,(u,f)=>.5*Math.min(1,(1-f)*6+.3),1.7).renderOrder=1; ribbon(o,i%2?mF2:mF,.002,u=>.34+.42*free0(u)).renderOrder=3; ribbon(o,i%2?mT2:mT,.007,u=>.4+.6*free0(u),.94).renderOrder=4; });
      // 兩道石唇：半埋在山壁裡的扁石，水從上面翻出去
      lips.forEach((L,k)=>{ const p=T.at(A0+wob(.5,0)*.5,L-.012,.012); const m=add(new THREE.Mesh(smoothN(stoneGeo(.1,3)),limeM),p.x,p.y-.035,p.z,t); m.scale.set(1.5+k*.45,.42,.85); m.rotation.y=.2; for(const s of [-1,1]){ const q=T.at(A0+s*(.26+k*.06),L-.04,0), n=add(new THREE.Mesh(smoothN(stoneGeo(.06,2)),limeM),q.x,q.y,q.z,t); n.scale.set(1.1,1.2,.8); } });
      // 落水處的水花：柔邊、破碎，不是一個圓盤
      const fmT=ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(61); for(let i=0;i<150;i++){ const a=Rr()*6.28, q=Math.pow(Rr(),.7)*54, x=64+Math.cos(a)*q, y=64+Math.sin(a)*q, r=1.5+Rr()*7*(1-q/70), gr=g.createRadialGradient(x,y,0,x,y,r); gr.addColorStop(0,`rgba(250,253,253,${.75*(1-q/60)})`); gr.addColorStop(1,'rgba(250,253,253,0)'); g.fillStyle=gr; g.fillRect(x-r,y-r,r*2,r*2); } }), foams=[];
      WF.lands=strands.slice(0,3).map(o=>T.at(o.a(1),uW,.05)); WF.lands.forEach((p,i)=>{ for(let k=0;k<2;k++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:fmT,transparent:true,depthWrite:false,opacity:.8})); waterM.push(m.material); m.rotation.x=-Math.PI/2; const s=(i?.17:.34)*(1+k*.45); m.scale.set(s,s*.75,1); m.position.set(p.x,P.wy+.008+k*.002,p.z-.02-k*.02); m.renderOrder=5; scene.add(m); ZL_DYN.push(m); foams.push({m,s,k,i}); } });
      WF.x=WF.lands[0].x; WF.hitZ=WF.lands[0].z; WF.steps=[0,lips[0]-.14,lips[1]-.12,uW].map(u=>{ const p=T.at(A0,u||.6,.06); return [Math.max(P.wy,p.y),p.z]; });
      let tw=0; ZL_ANIM.push(dt=>{ tw+=Math.min(dt,.1); const d=Math.min(1,SKY_DAY), c=.5+.42*d; for(const m of waterM) m.color.setRGB(c,c*1.01,c*1.02); for(const f of foams){ const q=1+.1*Math.sin(tw*(3.1+f.i)+f.k*2); f.m.scale.set(f.s*q,f.s*.75*q,1); f.m.rotation.z=(f.k?-1:1)*tw*.35+f.i; f.m.material.opacity=.62+.2*Math.sin(tw*4.3+f.i*2+f.k); } }); }
    // the spray: droplets thrown up where each drop lands
    const SPN=150, sprayG=new THREE.BufferGeometry(), sprayP=new Float32Array(SPN*3), sprayV=new Float32Array(SPN*3), sprayL=new Float32Array(SPN);
    sprayG.setAttribute('position',new THREE.BufferAttribute(sprayP,3));
    const spray=new THREE.Points(sprayG,new THREE.PointsMaterial({color:0xf2f8f8,size:.008,transparent:true,opacity:.6,depthWrite:false})); spray.frustumCulled=false; scene.add(spray); ZL_DYN.push(spray);
    const respawn=k=>{ const s=1+((k*7)%3), [y,z]=WF.steps[s], wdt=.14+(s-1)*.04; sprayP[k*3]=WF.x+(Math.random()-.5)*wdt; sprayP[k*3+1]=y+.01; sprayP[k*3+2]=z-.04+(Math.random()-.5)*.05;
      sprayV[k*3]=(Math.random()-.5)*.35; sprayV[k*3+1]=.25+Math.random()*.45*(s===3?1.2:.8); sprayV[k*3+2]=-.05-Math.random()*.3; sprayL[k]=.3+Math.random()*.5; };
    for(let k=0;k<SPN;k++){ respawn(k); sprayL[k]=Math.random()*.6; }
    const mist=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex(64,64,(g,w,h)=>{ const gr=g.createRadialGradient(32,32,2,32,32,32); gr.addColorStop(0,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); }),transparent:true,depthWrite:false,opacity:.35}));
    mist.scale.set(.45,.3,1); mist.position.set(WF.x,P.wy+.1,WF.hitZ); scene.add(mist); ZL_DYN.push(mist);

    /* ---- ripples: a pool of rings that spread and fade (where the fall hits, where a koi's mouth breaks the surface, where feed lands) */
    const RIP=[]; for(let i=0;i<28;i++){ const m=new THREE.Mesh(new THREE.RingGeometry(.9,1,28),new THREE.MeshBasicMaterial({color:0xeef6f4,transparent:true,opacity:0,depthWrite:false})); m.rotation.x=-Math.PI/2; m.visible=false; scene.add(m); ZL_DYN.push(m); RIP.push({m,age:9,life:1,size:.1,a:.5}); }
    let ripI=0; const ripple=(x,z,size=.12,a=.45,life=1.4)=>{ const r=RIP[ripI=(ripI+1)%RIP.length]; r.m.position.set(x,P.wy+.006,z); r.age=0; r.life=life; r.size=size; r.a=a; r.m.visible=true; };
    // the water surface itself moves: a normal map that drifts
    const nTex=ctex(256,256,(g,w,h)=>{ const id=g.createImageData(w,h), H=(x,y)=>Math.sin(x*.09+Math.sin(y*.05)*2)*.5+Math.sin(y*.11+x*.03)*.4+Math.sin((x+y)*.17)*.25;
      for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const dx=H(x+1,y)-H(x-1,y), dy=H(x,y+1)-H(x,y-1), i=(y*w+x)*4; id.data[i]=128+dx*90; id.data[i+1]=128+dy*90; id.data[i+2]=255; id.data[i+3]=255; } g.putImageData(id,0,0); },{color:false});
    nTex.wrapS=nTex.wrapT=THREE.RepeatWrapping; nTex.repeat.set(3,3); water.material.normalMap=nTex; water.material.normalScale=new THREE.Vector2(.35,.35); water.material.needsUpdate=true;
    /* ---- koi: seven, each its own colours; they swim the ring of water round the island.
       互動：走近池邊（慢慢走或坐在池邊）牠們會游過來，嘴探出水面開合討食；撒飼料，各自搶最近的一粒，浮上來吃，水面一圈漣漪；
       跑過池邊或在池邊跳，牠們受驚往對面散開、沉下去，過一陣子才回來；點一尾魚看牠的品種名（後台 texts 的 vgkoi1–7）。 */
    const IN={x0:P.x0+R+.12,x1:P.x1-R-.12,z0:P.z0+R+.12,z1:P.z1-R-.12};
    const outIsland=(x,z,m=.14)=>{ for(const I of ISLES) if(((x-I.x)/(I.rx+m))**2+((z-I.z)/(I.rz+m))**2<1){ const a=Math.atan2((z-I.z)/(I.rz+m),(x-I.x)/(I.rx+m)); x=I.x+Math.cos(a)*(I.rx+m+.01); z=I.z+Math.sin(a)*(I.rz+m+.01); } { const dx=x-POND.x, dz=z-POND.z, d=Math.hypot(dx,dz), q=pondR(Math.atan2(dz,dx))-.2; if(d>q){ x=POND.x+dx/d*q; z=POND.z+dz/d*q; } } return [x,z]; };
    const clampW=(x,z)=>outIsland(Math.min(IN.x1,Math.max(IN.x0,x)),Math.min(IN.z1,Math.max(IN.z0,z)));
    const ringPt=()=>{ for(;;){ const x=IN.x0+rnd()*(IN.x1-IN.x0), z=IN.z0+rnd()*(IN.z1-IN.z0); if(!inIsland(x,z,.2)&&(Math.hypot(x-POND.x,z-POND.z)<pondR(Math.atan2(z-POND.z,x-POND.x))-.25)) return [x,z]; } };
    const fish=[0,1,2,3,4,5,6].map(i=>{ const K=KOI.make(i), g=K.g; K.body.userData={type:'koi',fish:i}; pickables.push(K.body);
      const L=.40+((i*37)%5)*.022; g.scale.setScalar(L); g.rotation.order='YZX'; scene.add(g); ZL_DYN.push(g);
      const [x,z]=ringPt(); return {g,U:K.U,M:K.body.material,L,x,z,h:rnd()*6.28,w:0,sp:.1,tx:x,tz:z,y:.24,cy:.24,deep:.225+((i*13)%4)*.017,pitch:0,roll:0,ph:rnd()*6,amp:.05,beat:0,rest:0,pause:0,eat:0,lazy:i===2||i===5,join:i*.7+rnd()*1.2,rip:0,mate:i%3===1?i-1:-1}; });
    const FEED={until:0,pellets:[]}; const pelM=M(0x9a6a3a,.8);
    const MOOD={beg:0,begX:0,begZ:0,scare:0,calm:0};
    window.__koiAct=(u,hit)=>{ const p=hit&&hit.point;
      if(u&&u.fish!=null){ const k=VRT['vgkoi'+(u.fish+1)]; CRE.say('koi',{i:u.fish}); toast(k?(k.title+'：'+k.body):'錦鯉',5000); return; }
      if(!p) return; if(Math.hypot(ME.x-p.x,ME.z-p.z)>4){ toast((VRT.vgfeedfar&&VRT.vgfeedfar.body)||'走近池邊才撒得到。'); return; }
      CRE.say('koi',{f:[Math.round(p.x*100)/100,Math.round(p.z*100)/100]});
      toast((VRT.vgfeed&&VRT.vgfeed.body)||'撒了一把飼料，錦鯉都游過來了。',3000); };
    // a handful on the water: from the guest, or from 來哥 and 阿恩 (18q-chores.js)
    window.__koiFeed=(x0,z0)=>{ const [fx,fz]=clampW(x0,z0); FEED.until=performance.now()+30000; if(FEED.pellets.length>40) return;
      for(let i=0;i<12;i++){ const [x,z]=clampW(fx+(rnd()-.5)*.4,fz+(rnd()-.5)*.4); const m=new THREE.Mesh(new THREE.SphereGeometry(.009,5,3),pelM); m.position.set(x,P.wy+.004,z); scene.add(m); FEED.pellets.push({m,vx:0,vz:0}); ripple(x,z,.04,.35,.8); } };
    ACTION_TYPES.add('koi');
    // 同房的人看到一樣的魚（07c-creatures.js）：管動物的那台電腦送出每尾在哪、有沒有在擺尾、是不是在水面，別人照著畫；撒飼料、點魚大家都看得到
    const KOIS=CRE.flock('koi',fish,{ idle:()=>performance.now()-swamAt>1000, read:f=>[f.x,f.z,f.h,f.y], state:f=>({g:f.go?1:0,u:f.surf?1:0}), hear:(f,s)=>{ f.go=s.g?1:0; f.surf=!!s.u; f.push=1; }, take:()=>{ for(const f of fish){ f.tx=f.x; f.tz=f.z; f.beat=0; f.rest=rnd(); } },
      on:d=>{ if(Array.isArray(d.f)) window.__koiFeed(num(d.f[0]),num(d.f[1])); else if(fish[d.i]) fish[d.i].pause=1.5; } }); let swamAt=-1e9;

    // the waterfall is silent (the owner's choice, 2026-12-23)
    addEventListener('pointerdown',()=>{ try{ actx&&actx.resume(); }catch{} },true);

    // night: a warm light hidden at the waterline washing up the rocks, one on the falling water, and a soft glow under the water so the koi show
    // （水邊往上照山石的三盞燈在 GLAMP 裡算。這裡不要用 SpotLight，也不要切換燈的 visible：場景裡的燈數一變，全宅的材質都要重編一次，走進院子就卡住）
    const under=new THREE.PointLight(0xbfe6dc,0,2.8,1.6); under.position.set(16.45,P.wy-.2,12.4); scene.add(under);
    const glowM=new THREE.MeshBasicMaterial({color:0x9fd2c4,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const glow=new THREE.Mesh(pondG(),glowM); glow.rotation.x=-Math.PI/2; glow.position.set(cx,.08,cz); scene.add(glow); ZL_DYN.push(glow);
    const nightK=()=>SKY_DAY<.35?1:SKY_DAY<.6?(.6-SKY_DAY)/.25:0;

    const poolDist=(x,z)=>Math.hypot(Math.max(P.x0-x,0,x-P.x1),Math.max(P.z0-z,0,z-P.z1));
    let fallRip=0;
    ZL_ANIM.push(dt=>{ dt=Math.min(dt,.1); const now=performance.now(), k=now/1000;
      const led=CRE.led, folk=CRE.folk(), mine=poolDist(ME.x,ME.z); let who=folk[0], near=mine; if(!led) for(const p of folk){ const d=poolDist(p.x,p.z); if(d<near&&!p.fly){ near=d; who=p; } } if(near>9) return; swamAt=now;
      // the waterfall
      for(const f of falls){ f.tx.offset.y=(k*f.sp)%1; if(f.spin) f.spin.rotation.z=k*.6; }
      for(let i=0;i<SPN;i++){ sprayL[i]-=dt; if(sprayL[i]<=0||sprayP[i*3+1]<P.wy){ respawn(i); continue; } sprayV[i*3+1]-=2.6*dt; sprayP[i*3]+=sprayV[i*3]*dt; sprayP[i*3+1]+=sprayV[i*3+1]*dt; sprayP[i*3+2]+=sprayV[i*3+2]*dt; }
      sprayG.attributes.position.needsUpdate=true; mist.material.opacity=.25+.1*Math.sin(k*1.3);
      if((fallRip-=dt)<=0){ fallRip=.32+rnd()*.2; ripple(WF.x+(rnd()-.5)*.08,WF.hitZ-.02+(rnd()-.5)*.05,.06,.5,1.6); }
      for(const r of RIP){ if(!r.m.visible) continue; r.age+=dt; const q=r.age/r.life; if(q>=1){ r.m.visible=false; continue; } const s=r.size*(.3+q*2.2); r.m.scale.set(s,s,s); r.m.material.opacity=r.a*(1-q)*(1-q); }
      water.material.normalMap.offset.set(k*.012,k*.008);
      // what the person at the pool is doing
      const sp=who.v, fright=led?null:folk.find(p=>poolDist(p.x,p.z)<2.2&&(p.v>3.2&&p.v<9||p.jy>0));
      if(fright&&now>MOOD.scare){ MOOD.scare=now+3800; MOOD.calm=now+9000; for(const f of fish){ const dx=f.x-fright.x, dz=f.z-fright.z, d=Math.hypot(dx,dz)||1; [f.tx,f.tz]=clampW(f.x+dx/d*1.6,f.z+dz/d*1.6); f.pause=0; } }
      const scared=now<MOOD.scare, feeding=FEED.pellets.length>0&&now<FEED.until;
      if(!feeding&&FEED.pellets.length&&now>=FEED.until){ for(const q of FEED.pellets) scene.remove(q.m); FEED.pellets=[]; }
      const begging=!scared&&!feeding&&now>MOOD.calm&&near<1.1&&sp<1.6;
      if(begging){ if(!MOOD.beg) MOOD.beg=now; [MOOD.begX,MOOD.begZ]=clampW(who.x,who.z); } else MOOD.beg=0;
      for(const q of FEED.pellets){ q.vx+=(rnd()-.5)*.02*dt; q.vz+=(rnd()-.5)*.02*dt; const [x,z]=clampW(q.m.position.x+q.vx,q.m.position.z+q.vz); q.m.position.x=x; q.m.position.z=z; }
      fish.forEach((f,i)=>{ let surf=false;
        if(led){ const x=f.x, z=f.z, y=f.y, h=f.h, q=KOIS.pos(i,dt); if(q){ f.x=q.x; f.z=q.z; f.y=q.y; f.h=q.r; } surf=!!f.surf; const v=Math.hypot(f.x-x,f.z-z)/Math.max(dt,.001), w=Math.atan2(Math.sin(f.h-h),Math.cos(f.h-h))/Math.max(dt,.001);
          f.sp+=((v>3?0:v)-f.sp)*Math.min(1,dt*5); f.w+=(Math.max(-4.6,Math.min(4.6,w))-f.w)*Math.min(1,dt*6); const want=f.sp>.6?.17:(f.go?(feeding?.105:.062):.014)+Math.min(.03,Math.abs(f.w)*.02); f.amp+=(want-f.amp)*Math.min(1,dt*(want>f.amp?3.4:1.5)); f.ph=(f.ph+dt*(1.7+f.amp*62+f.sp*5))%(Math.PI*4);
          const tp=surf?.36:Math.max(-.3,Math.min(.3,(f.y-y)/Math.max(dt,.001)*1.6)); f.pitch+=(tp-f.pitch)*Math.min(1,dt*2);
          for(const q of FEED.pellets) if(Math.hypot(q.m.position.x-f.x,q.m.position.z-f.z)<.09){ scene.remove(q.m); FEED.pellets.splice(FEED.pellets.indexOf(q),1); ripple(q.m.position.x,q.m.position.z,.07,.55,1.2); break; } }
        else { if(scared){ f.cy=.1; }
        else if(feeding){ let best=null, bd=9; for(const q of FEED.pellets){ const d=Math.hypot(q.m.position.x-f.x,q.m.position.z-f.z); if(d<bd){ bd=d; best=q; } }
          if(best){ f.tx=best.m.position.x; f.tz=best.m.position.z; surf=bd<.35; if(bd<.07){ scene.remove(best.m); FEED.pellets.splice(FEED.pellets.indexOf(best),1); ripple(best.m.position.x,best.m.position.z,.07,.55,1.2); f.eat=.5; } } }
        else if(begging&&!f.lazy&&now-MOOD.beg>f.join*1000){ const off=(i-3)*.13; [f.tx,f.tz]=clampW(MOOD.begX+(Math.abs(MOOD.begX-IN.x0)<.05||Math.abs(MOOD.begX-IN.x1)<.05?0:off),MOOD.begZ+(Math.abs(MOOD.begZ-IN.z0)<.05||Math.abs(MOOD.begZ-IN.z1)<.05?0:off)); surf=Math.hypot(f.tx-f.x,f.tz-f.z)<.3; }
        else { f.cy=f.deep; if(Math.hypot(f.tx-f.x,f.tz-f.z)<.3){ if(f.pause<=0&&rnd()<.35) f.pause=2+rnd()*5; [f.tx,f.tz]=ringPt(); } }
        if(surf) f.cy=P.wy-.055; else if(!scared&&(feeding||begging)) f.cy=.27;
        if(f.pause>0) f.pause-=dt; if(f.eat>0) f.eat-=dt;
        // 方向：朝目標去，先看前面半個身長有沒有石頭或岸，提早繞開；彼此留一點距離，偶爾跟著同伴游
        let ax=f.tx-f.x, az=f.tz-f.z; const ad=Math.hypot(ax,az)||1; ax/=ad; az/=ad;
        const hx=Math.cos(f.h), hz=Math.sin(f.h), ahead=f.L*.55+f.sp*.7, px=f.x+hx*ahead, pz=f.z+hz*ahead;
        for(const I of ISLES){ const ix=px-I.x, iz=pz-I.z, ie=(ix/(I.rx+.16))**2+(iz/(I.rz+.16))**2; if(ie<1.5){ const side=Math.sign(hx*(f.z-I.z)-hz*(f.x-I.x))||1, w=(1.5-ie)*1.9; ax+=-hz*side*w; az+=hx*side*w; } }
        { const dx=px-POND.x, dz=pz-POND.z, d=Math.hypot(dx,dz), q=pondR(Math.atan2(dz,dx))-.16; if(!surf&&d>q){ const side=Math.sign(-hz*-dx+hx*-dz)||1, w=Math.min(1.6,(d-q)*7); ax+=-dx/d*w*.8-hz*side*w*.6; az+=-dz/d*w*.8+hx*side*w*.6; } }
        for(const o of fish){ if(o===f) continue; const dx=f.x-o.x, dz=f.z-o.z, d=Math.hypot(dx,dz), m=surf?.13:.24; if(d<m&&d>0){ ax+=dx/d*(m-d)*5; az+=dz/d*(m-d)*5; } }
        if(!scared&&!feeding&&!begging&&f.mate>=0){ const o=fish[f.mate], d=Math.hypot(o.x-f.x,o.z-f.z); if(d<1.3){ ax+=Math.cos(o.h)*.7; az+=Math.sin(o.h)*.7; } }
        // 轉彎：角速度慢慢加上去，停著的時候轉得慢，身體跟著彎成弧
        let dh=Math.atan2(az,ax)-f.h; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); const wm=scared?4.6:feeding?2.4:.45+Math.min(1,f.sp*4)*1.0; f.w+=(Math.max(-wm,Math.min(wm,dh*(scared?5:2.1)))-f.w)*Math.min(1,dt*(scared?9:3.2)); f.h+=f.w*dt;
        // 前進：擺幾下尾巴，再順著水滑一段；速度是推力和水阻的結果
        const near2=Math.hypot(f.tx-f.x,f.tz-f.z), arrived=near2<(surf?f.L*.34:.12), hurry=feeding||begging;
        if((f.beat-=dt)<0&&(f.rest-=dt)<0){ f.beat=.9+rnd()*1.5; f.rest=hurry?.1+rnd()*.3:.6+rnd()*2.4; f.push=.75+rnd()*.5; }
        const go=scared?1:f.pause>0||arrived?0:f.beat>0?1:0, want=scared?.17:go*(hurry?.105:.062)*(f.push||1)+(go?0:.014)+Math.min(.03,Math.abs(f.w)*.02);
        f.amp+=(want-f.amp)*Math.min(1,dt*(want>f.amp?3.4:1.5)); const thrust=scared?3.4:go*(hurry?.52:.17)*(f.push||1), brake=arrived?2.6:.75; f.sp=Math.max(.004,f.sp+(thrust-f.sp*brake-f.sp*f.sp*1.7)*dt);
        f.ph=(f.ph+dt*(1.7+f.amp*62+f.sp*5))%(Math.PI*4);
        let nx=f.x+Math.cos(f.h)*f.sp*dt, nz=f.z+Math.sin(f.h)*f.sp*dt; [nx,nz]=outIsland(nx,nz,.1); const mv=Math.hypot(nx-f.x,nz-f.z); if(mv<f.sp*dt*.6) f.sp*=1-Math.min(1,dt*3); f.x=nx; f.z=nz;
        // 深淺：慢慢浮沉，往上游時頭先抬起來
        const oy=f.y; f.y+=(f.cy+(surf?0:.012*Math.sin(k*.35+i*1.9))-f.y)*Math.min(1,dt*(scared?3:.9)); const tp=surf?.36:Math.max(-.3,Math.min(.3,(f.y-oy)/Math.max(dt,.001)*1.6)); f.pitch+=(tp-f.pitch)*Math.min(1,dt*2); f.go=go; f.surf=surf; }
        f.roll+=(Math.max(-.22,Math.min(.22,f.w*.12))-f.roll)*Math.min(1,dt*3);
        f.g.position.set(f.x,f.y,f.z); f.g.rotation.set(f.roll,-f.h+Math.PI,-f.pitch);
        // 快游時胸鰭貼著身體，慢下來張開、輕輕划水
        const U=f.U, fold=Math.max(0,Math.min(1,(f.sp-.1)*3.2)); U.uPh.value=f.ph; U.uAmp.value=f.amp; U.uBend.value+=(Math.max(-1,Math.min(1,-f.w*.55))-U.uBend.value)*Math.min(1,dt*5); U.uFold.value+=(fold-U.uFold.value)*Math.min(1,dt*3); U.uFlap.value=(1-fold)*(.26*Math.sin(k*2.3+i*1.3)+.08*Math.sin(k*3.7+i));
        // the mouth opens and shuts at the surface, and each gulp leaves a ring
        const gulp=surf&&f.y>P.wy-.09; U.uMouth.value=gulp?Math.max(0,Math.sin(k*6.2+i*1.7)):.12*Math.max(0,Math.sin(k*1.5+i));
        if(gulp&&(f.rip-=dt)<=0){ f.rip=.8+rnd()*.7; const mx=f.x+Math.cos(f.h)*.4*f.L, mz=f.z+Math.sin(f.h)*.4*f.L; ripple(mx,mz,.045,.42,1.2); }
      });
      const nk=nightK(); under.intensity=1.6*nk*(1+.08*Math.sin(now/900)); glowM.opacity=.22*nk; for(const f of fish) f.M.emissiveIntensity=.16*nk; });   // 夜裡魚身透一點光，看得見
    /* ---- 會動、隨季節變的東西：風吹植物擺動；水面漂幾片落葉或花瓣（秋冬青楓紅葉、五到七月六月雪的白花瓣、其他時候兩三片黃綠葉）；
       五到九月白天一隻蜻蜓在睡蓮和石菖蒲上停停飛飛；白天偶爾一隻白頭翁飛來池邊喝水，有人靠近或跑過就飛走；
       環境聲（瀏覽器內合成，只在院子裡聽得到）：白天鳥叫、五到十月夜裡蟲鳴、風大時竹葉松濤。 */
    const gardenK=(x,z)=>{ const dx=Math.max(13.95-x,0,x-25.1), dz=Math.max(4.15-z,0,z-15.45); return Math.max(0,1-Math.hypot(dx,dz)/5); };
    // floating leaves and petals
    const leafShape=new THREE.CircleGeometry(.025,5), petalShape=new THREE.CircleGeometry(.009,6);
    const FLOAT=[]; for(let i=0;i<7;i++){ const m=new THREE.Mesh(leafShape,M(0xc8402a,.7,{side:THREE.DoubleSide})); m.rotation.x=-Math.PI/2; scene.add(m); ZL_DYN.push(m); const [x,z]=ringPt(); FLOAT.push({m,x,z,r:rnd()*6,vx:0,vz:0}); }
    const floatSeason=()=>{ const m=month(); FLOAT.forEach((f,i)=>{ if(m>=10||m<=2){ f.m.geometry=leafShape; f.m.material.color.setHex([0xc8402a,0xb8301e,0xd07a2a,0x9a3a24][i%4]); f.m.visible=i<6; }
      else if(m>=5&&m<=7){ f.m.geometry=petalShape; f.m.material.color.setHex(0xf6f4ec); f.m.visible=true; } else { f.m.geometry=leafShape; f.m.material.color.setHex(i%2?0x9aa850:0x7d8f3c); f.m.visible=i<3; } }); };
    floatSeason();
    // a dragonfly (薄翅蜻蜓-ish, orange)
    const DF={g:new THREE.Group(),wings:[],perch:null,t:0,state:'away',from:V3(),to:V3(),p:V3()};
    { const bM=M(0xc8782a,.5), wM=new THREE.MeshBasicMaterial({color:0xe8eef0,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
      const body=new THREE.Mesh(new THREE.CylinderGeometry(.003,.0045,.05,6),bM); body.rotation.z=Math.PI/2; DF.g.add(body); const hd=new THREE.Mesh(new THREE.SphereGeometry(.006,8,6),M(0x8a4a20,.4)); hd.position.x=-.028; DF.g.add(hd);
      for(const [ox,len] of [[-.012,.034],[-.004,.03]]) for(const s of [-1,1]){ const w=new THREE.Mesh(new THREE.PlaneGeometry(.008,len),wM); w.geometry.translate(0,len/2,0); w.rotation.x=-Math.PI/2*s; w.position.set(ox,.002,0); const pv=new THREE.Group(); pv.position.set(ox,.002,0); w.position.set(0,0,0); pv.add(w); pv.userData.s=s; DF.g.add(pv); DF.wings.push(pv); } }
    DF.g.visible=false; scene.add(DF.g); ZL_DYN.push(DF.g);
    const DF_PERCH=[...LILY.map(([x,z])=>V3(x,P.wy+.012,z)),V3(15.52,P.wy+.25,13.12),V3(17.18,P.wy+.25,13.25),V3(17.5,P.wy+.25,12.55),V3(15.45,P.wy+.25,12.45)];
    // a light-vented bulbul (白頭翁) that now and then comes down to the rim to drink
    const BIRD={g:new THREE.Group(),wings:[],head:null,state:'away',t:0,next:30+rnd()*60,from:V3(),to:V3(),at:V3(),hop:0,drink:0,yaw:0};
    { const olive=M(0x7b7f5a,.8), belly=M(0xcfcbb6,.85), black=M(0x1a1a18,.6), white=M(0xf2f0ea,.7);
      const b=new THREE.Mesh(new THREE.SphereGeometry(.04,12,8),olive); b.scale.set(1.5,1,1); BIRD.g.add(b); const bl=new THREE.Mesh(new THREE.SphereGeometry(.036,10,8),belly); bl.scale.set(1.3,.8,.9); bl.position.set(-.005,-.012,0); BIRD.g.add(bl);
      const tail=new THREE.Mesh(new THREE.BoxGeometry(.07,.006,.03),olive); tail.position.set(.075,.008,0); tail.rotation.z=.2; BIRD.g.add(tail);
      const head=new THREE.Group(); head.position.set(-.05,.03,0); BIRD.g.add(head); BIRD.head=head; const hs=new THREE.Mesh(new THREE.SphereGeometry(.024,10,8),black); head.add(hs);
      const nape=new THREE.Mesh(new THREE.SphereGeometry(.014,8,6),white); nape.position.set(.012,.012,0); head.add(nape); const beak=new THREE.Mesh(new THREE.ConeGeometry(.006,.02,6),black); beak.rotation.z=Math.PI/2; beak.position.set(-.03,-.002,0); head.add(beak);
      for(const s of [-1,1]){ const pv=new THREE.Group(); pv.position.set(-.005,.015,s*.03); const w=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),olive); w.scale.set(1.4,.2,.9); w.position.set(.01,0,s*.025); pv.add(w); pv.userData.s=s; BIRD.g.add(pv); BIRD.wings.push(pv); }
      for(const s of [-1,1]){ const leg=new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,.03,4),black); leg.position.set(0,-.045,s*.012); BIRD.g.add(leg); } }
    BIRD.g.visible=false; scene.add(BIRD.g); ZL_DYN.push(BIRD.g);
    const ROOFS=[V3(14.3,3.6,15.2),V3(24.7,3.5,4.6),V3(19.6,3.8,15.6),V3(14.4,3.6,4.5)];
    const rimSpot=()=>rnd()<.6?V3(15.0+rnd()*2.8,H+.06,P.z0+R/2):V3(P.x1-R/2,H+.06,11.9+rnd()*2.9);
    // ambient sound
    const AMB={ok:false,master:null,cricket:null,wind:null,next:4};
    const ambStart=()=>{ if(AMB.ok) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const T=actx.currentTime;
      AMB.master=actx.createGain(); AMB.master.gain.value=0; AMB.master.connect(actx.destination);
      const o=actx.createOscillator(); o.frequency.value=4600; const am=actx.createGain(); am.gain.value=.5; const lfo=actx.createOscillator(); lfo.type='square'; lfo.frequency.value=28; const lg=actx.createGain(); lg.gain.value=.5; lfo.connect(lg).connect(am.gain);
      AMB.cricket=actx.createGain(); AMB.cricket.gain.value=0; o.connect(am).connect(AMB.cricket).connect(AMB.master); o.start(T); lfo.start(T);
      const sr=actx.sampleRate, n=sr*3, buf=actx.createBuffer(1,n,sr), d=buf.getChannelData(0); let b0=0,b1=0; for(let i=0;i<n;i++){ const w=Math.random()*2-1; b0=.997*b0+w*.05; b1=.96*b1+w*.2; d[i]=(b0+b1)*.3; }
      const src=actx.createBufferSource(); src.buffer=buf; src.loop=true; const lp=actx.createBiquadFilter(); lp.type='bandpass'; lp.frequency.value=900; lp.Q.value=.5; AMB.wind=actx.createGain(); AMB.wind.gain.value=0; src.connect(lp).connect(AMB.wind).connect(AMB.master); src.start(T);
      AMB.ok=true; }catch{} };
    const chirp=(t0,f0,f1,dur,g=.05)=>{ const o=actx.createOscillator(), v=actx.createGain(); o.frequency.setValueAtTime(f0,t0); o.frequency.exponentialRampToValueAtTime(f1,t0+dur); v.gain.setValueAtTime(.0001,t0); v.gain.exponentialRampToValueAtTime(g,t0+.012); v.gain.exponentialRampToValueAtTime(.0001,t0+dur); o.connect(v).connect(AMB.master); o.start(t0); o.stop(t0+dur+.02); };
    const song=()=>{ const t0=actx.currentTime+.05, kind=rnd(); if(kind<.5){ chirp(t0,2100,2900,.12); chirp(t0+.16,3100,2400,.1); chirp(t0+.3,2300,3300,.16); chirp(t0+.5,3000,2600,.09,.035); }
      else if(kind<.8){ for(let i=0;i<4;i++) chirp(t0+i*.11,3600+rnd()*400,3200,.06,.03); } else { chirp(t0,1800,2600,.2,.04); chirp(t0+.26,2600,1900,.18,.035); } };
    addEventListener('pointerdown',()=>{ if(gardenK(ME.x,ME.z)>0) ambStart(); },true);

    ZL_ANIM.push(dt=>{ dt=Math.min(dt,.1); const k=performance.now()/1000, gk=gardenK(ME.x,ME.z), day=SKY_DAY, mo=month();
      if(AMB.ok){ const T=actx.currentTime; AMB.master.gain.setTargetAtTime(gk*.6,T,.4);
        const ck=day<.3&&mo>=5&&mo<=10?1:0, ph=k*1.7%1, pulse=ph<.2||(ph>.28&&ph<.45)?1:0; AMB.cricket.gain.setTargetAtTime(ck*pulse*.035,T,.01);
        AMB.wind.gain.setTargetAtTime(Math.min(1,Math.max(0,(WIND.speed-2)/8))**1.4*.35*(.7+.3*Math.sin(k*.4)),T,.3);
        if(day>.6&&gk>0&&(AMB.next-=dt)<=0){ AMB.next=5+rnd()*12; song(); } }
      const led=CRE.led, folk=CRE.folk(); if(gk<=0&&(led||!folk.some(p=>gardenK(p.x,p.z)>0))) return; const close=(q,r,v=0)=>folk.some(p=>p.v>=v&&Math.hypot(p.x-q.x,p.z-q.z)<r);
      // sway
      for(const s of SWAY){ const w=Math.min(9,windAt(k,s.ph)), a=s.amp*(.25+w/6); s.g.rotation.x=s.rx+Math.sin(k*1.3+s.ph)*a*.6; s.g.rotation.z=s.rz+Math.sin(k*1.7+s.ph*1.3)*a; }
      // floating leaves: drift, turn slowly, keep off the island, get pushed by the falling water
      if((FLOAT.t=(FLOAT.t||0)+dt)>600){ FLOAT.t=0; floatSeason(); }
      for(const f of FLOAT){ if(!f.m.visible) continue; f.vx+=(Math.sin(k*.21+f.r*3)*.004+(rnd()-.5)*.003)*dt; f.vz+=(Math.cos(k*.17+f.r*2)*.004+(rnd()-.5)*.003)*dt;
        const dw=Math.hypot(f.x-WF.x,f.z-WF.hitZ); if(dw<.5){ f.vx+=(f.x-WF.x)/dw*.02*dt; f.vz+=(f.z-WF.hitZ)/dw*.02*dt; }
        f.vx*=.995; f.vz*=.995; [f.x,f.z]=clampW(f.x+f.vx,f.z+f.vz); f.r+=dt*.05; f.m.position.set(f.x,P.wy+.003,f.z); f.m.rotation.z=f.r; }
      // the dragonfly
      if(DF.state==='away'){ if(!led&&day>.6&&mo>=5&&mo<=9&&rnd()<dt/20){ DF.state='fly'; DF.from.set(IN.x1+.4,P.wy+.9,IN.z0-.3); DF.p.copy(DF.from); DF.to.copy(DF_PERCH[Math.floor(rnd()*DF_PERCH.length)]); DF.t=0; DF.g.visible=true; DF.n++; } }
      else { DF.t+=dt; if(DF.state==='fly'){ const d=DF.from.distanceTo(DF.to), u=Math.min(1,DF.t/(d/.9+.4)), e=u*u*(3-2*u); DF.p.lerpVectors(DF.from,DF.to,e); DF.p.y+=Math.sin(u*Math.PI)*.15+Math.sin(k*9)*.01*(1-u);
          DF.g.rotation.y=Math.atan2(-(DF.to.z-DF.from.z),DF.to.x-DF.from.x)+Math.PI; if(u>=1){ DF.state='perch'; DF.t=0; DF.stay=3+rnd()*7; } }
        else if(DF.state==='perch'){ if(!led&&(DF.t>DF.stay||close(DF.p,.6))){ DF.from.copy(DF.p); DF.t=0; DF.n++; if(day<.6||rnd()<.12){ DF.state='leave'; DF.to.set(IN.x1+1.5,P.wy+2.2,IN.z0-1); } else { DF.state='fly'; DF.to.copy(DF_PERCH[Math.floor(rnd()*DF_PERCH.length)]); } } }
        else { const u=Math.min(1,DF.t/2.2); DF.p.lerpVectors(DF.from,DF.to,u); if(u>=1){ DF.state='away'; DF.g.visible=false; } }
        DF.g.position.copy(DF.p); const fl=DF.state==='perch'?0:Math.sin(k*90)*.6; for(const w of DF.wings) w.rotation.x=w.userData.s*(DF.state==='perch'?.05:.2+fl*.5); }
      // the bulbul
      const B=BIRD;
      if(B.state==='away'){ if(!led&&day>.55&&(B.next-=dt)<=0){ B.next=60+rnd()*120; B.from.copy(ROOFS[Math.floor(rnd()*ROOFS.length)]); B.to.copy(rimSpot()); if(!close(B.to,1.8)){ B.state='in'; B.t=0; B.g.visible=true; B.n++; } } }
      else { B.t+=dt; let flap=false;
        if(B.state==='in'||B.state==='out'){ const d=B.from.distanceTo(B.to), u=Math.min(1,B.t/(d/2.4)); const e=B.state==='in'?1-(1-u)*(1-u):u*u; B.at.lerpVectors(B.from,B.to,e); B.at.y+=Math.sin(u*Math.PI)*.4; flap=true;
          B.yaw=Math.atan2(-(B.to.z-B.from.z),B.to.x-B.from.x)+Math.PI; if(u>=1){ if(B.state==='in'){ B.state='perch'; B.t=0; B.stay=6+rnd()*8; B.drink=0; B.yaw=B.at.x>18?0:Math.PI/2; } else { B.state='away'; B.g.visible=false; } } }
        else { // on the rim: hop now and then, bend down to the water, look round; leave when someone comes close or runs by
          if(!led&&(B.t>B.stay||close(B.at,1.3)||close(B.at,3,3))){ B.state='out'; B.t=0; B.n++; B.from.copy(B.at); B.to.copy(ROOFS[Math.floor(rnd()*ROOFS.length)]); }
          else { const c=B.t%3; B.head.rotation.z=c<.9?-.9*Math.sin(c/.9*Math.PI):Math.sin(k*2)*.15; B.head.rotation.y=c>1.5?Math.sin(k*1.3)*.6:0; if(c<.05&&B.t>.5) ripple(B.at.x+(B.at.x>18?-.25:0),B.at.z+(B.at.x>18?0:.25),.03,.3,.8);
            if(!led&&rnd()<dt*.25){ B.yaw=(B.at.x>18?0:Math.PI/2)+(rnd()-.5)*1.2; } } }
        B.g.position.copy(B.at); B.g.rotation.y=B.yaw; const wf=flap?Math.sin(k*28)*.9:0; for(const w of B.wings) w.rotation.x=w.userData.s*(flap?.3+wf:.05); }
    });
    // 蜻蜓和白頭翁也是大家看到同一隻：每換一次動作（n）就送出從哪到哪，飛的路各自照著畫
    { DF.n=BIRD.n=0; const r2=v=>Math.round(v*100)/100, V=q=>[r2(q.x),r2(q.y),r2(q.z)], OF=[[DF,'p','g',['away','fly','perch','leave']],[BIRD,'at','g',['away','in','perch','out']]];
      CRE.add('yard',{ get:full=>{ const v=OF.map(([Q])=>[Q.n,Q.state,V(Q.from),V(Q.to),Q===BIRD&&Q.state==='perch'?r2(Q.yaw):0]), j=JSON.stringify(v); if(!full&&j===DF.j) return undefined; DF.j=j; return v; },
        put:v=>{ if(Array.isArray(v)) OF.forEach(([Q,at,g,S],i)=>{ const e=v[i]; if(!Array.isArray(e)||!S.includes(e[1])) return; if(e[4]&&Q.state==='perch') Q.yaw=num(e[4]); if(e[0]===Q.rn&&(e[1]!=='away'||Q.state==='away')) return; const same=e[0]===Q.rn; Q.rn=e[0]; if(same&&Q.state!=='perch') return; Q.n=num(e[0]); Q.state=e[1]; Q.t=0; [Q.from,Q.to].forEach((q,k)=>{ const p=e[2+k]; if(Array.isArray(p)) q.set(num(p[0]),num(p[1]),num(p[2])); }); Q.g.visible=e[1]!=='away'; Q[at].copy(e[1]==='perch'?Q.to:Q.from); Q.stay=1e9; }); },
        reset:()=>{ DF.j=null; DF.rn=BIRD.rn=null; }, take:()=>{ for(const [Q] of OF) if(Q.state==='perch'||Q.stay>1e8) Q.stay=Q.t+3+rnd()*7; BIRD.next=30+rnd()*60; } }); }
    // sitting on the shore stones: two places on the front, one on the east, facing the water
    if(!SEAT_KIND.poolrim) SEAT_KIND.poolrim={eye:1.08,pitch:-.25,front:false,sink:-.43,fz:-.02,up:.02,label:'小坐',hello:(VRT.vgsit&&VRT.vgsit.body)||'在池邊坐下，看錦鯉。',status:()=>(VRT.vgsit&&VRT.vgsit.title)||'在池邊看錦鯉'};
    for(const x of [15.35,16.45]){ const si=addSeat(x,P.z0+R/2,Math.PI,'poolrim','池邊'); SEATS[si].ap={x,z:P.z0-.5}; }
    { const si=addSeat(P.x1-R/2,12.55,Math.PI/2,'poolrim','池邊'); SEATS[si].ap={x:19.25,z:12.1}; }
    OB(P.x0,P.x1,P.z0,P.z1); }

  const cedar=M(0x7d7064,.85), cedarD=M(0x5f554c,.9);
  OB(15.5,16,5.3,5.8);      // 柚樹的樹腳

  /* 南廳門兩邊一對檳榔 */
  await __part(0.4);
  {
    // 檳榔：細直的灰幹、一圈圈葉痕，頂上一輪羽葉
    { const ringTex=ctex(512,16,(g,w,h)=>{ g.fillStyle='#98988a'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(15); for(let i=0;i<34;i++){ const x=i*w/34; g.fillStyle='rgba(222,220,204,.75)'; g.fillRect(x,0,3,h); g.fillStyle='rgba(84,84,70,.5)'; g.fillRect(x+3,0,2,h); } for(let k=0;k<160;k++){ g.fillStyle=`rgba(90,104,72,${Rr()*.25})`; g.fillRect(Rr()*w,Rr()*h,4+Rr()*10,2+Rr()*4); } });
      const trunkM=std(ringTex,1,1,{roughness:.8}), shaftM=M(0x6f8f4a,.5), leafT=ctex(512,256,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#5f7f38'; g.fillRect(0,h/2-3,w,6); for(let i=6;i<w-6;i+=13){ const l=(1-Math.pow(Math.abs(i/w-.42)*1.55,2))*h*.47; if(l<4) continue; for(const s of [-1,1]){ g.fillStyle=i%2?'#3f672d':'#4d7834'; g.beginPath(); g.moveTo(i-3,h/2); g.quadraticCurveTo(i+12,h/2+s*l*.45,i+34,h/2+s*l); g.quadraticCurveTo(i+17,h/2+s*l*.42,i+5,h/2); g.fill(); } } }), palmM=new THREE.MeshStandardMaterial({map:leafT,emissive:0xffffff,emissiveMap:leafT,emissiveIntensity:.08,alphaTest:.45,side:THREE.DoubleSide,roughness:.7});
      const areca=(x,z,H,bend)=>{ const g=group(x,0,z,0), c=new THREE.CatmullRomCurve3([V3(0,0,0),V3(bend*.3,H*.4,0),V3(bend*.7,H*.8,bend*.2),V3(bend,H,bend*.3)]), t=tag('vgcau');
        const tr=new THREE.Mesh(new THREE.TubeGeometry(c,18,.058,9,false),trunkM); tr.castShadow=true; g.add(tr); const top=V3(bend,H,bend*.3); limb([[top.x,H-.02,top.z],[top.x,H+.25,top.z],[top.x,H+.52,top.z]],.068,.04,shaftM,g,9);
        const L=[]; for(let i=0;i<9;i++){ const f=frondGeo.clone(); f.scale(.62+rnd()*.1,.75,.62); f.rotateZ(.95-(i%3)*.32+rnd()*.12); f.rotateY(i*2.4+rnd()*.3); f.translate(top.x,H+.45,top.z); L.push(f); }
        const cr=new THREE.Mesh(mergeGeos(L),palmM); cr.castShadow=true; g.add(cr); OB(x-.1,x+.1,z-.1,z+.1); };
      for(const [x,z,H,b] of [[14.75,7.55,6.3,-.05],[14.75,12.05,6.3,.05]]) areca(x,z,H,b); }
  }
  /* 整院的植栽：每種葉、每種花各一個材質、併成一個網格，整院只多二十來次繪製。
     高：檳榔、清茶柚、黃梅；中：桂花、山茶、朱槿、蘇鐵；低：繡球、長春花、沿階草。花和果照月份開。 */
  const PLT=(()=>{ const G={}, UP=V3(0,1,0), R0=k=>()=>(k=(k*48271)%2147483647)/2147483647;
    const leafy=(seed,cols,n,l0,l1,wd,round)=>ctex(256,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=R0(seed); for(let i=0;i<n;i++){ const a=Rr()*6.28, q=Math.sqrt(Rr())*w*.34, x=w/2+Math.cos(a)*q, y=h/2+Math.sin(a)*q, l=l0+Rr()*(l1-l0), c=cols[Math.floor(Rr()*cols.length)];
        g.save(); g.translate(x,y); g.rotate(a+1.57+(Rr()-.5)*1.4); g.fillStyle=c; g.beginPath(); if(round) g.ellipse(0,0,l*wd,l,0,0,7); else { g.moveTo(0,l); g.quadraticCurveTo(l*wd*2,0,0,-l); g.quadraticCurveTo(-l*wd*2,0,0,l); } g.fill(); g.strokeStyle='rgba(210,225,170,.28)'; g.lineWidth=1.2; g.beginPath(); g.moveTo(0,l*.9); g.lineTo(0,-l*.85); g.stroke(); g.restore(); } });
    const flower=(petals,c1,c2,eye,ruff)=>ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.translate(64,64); for(let i=0;i<petals;i++){ g.save(); g.rotate(i/petals*6.283); const gr=g.createRadialGradient(0,0,4,0,0,58); gr.addColorStop(0,c2); gr.addColorStop(.45,c1); gr.addColorStop(1,c1); g.fillStyle=gr; g.beginPath(); g.ellipse(0,-32,ruff,27,0,0,7); g.fill(); g.strokeStyle='rgba(90,20,20,.12)'; g.stroke(); g.restore(); } g.fillStyle=eye; g.beginPath(); g.arc(0,0,8,0,7); g.fill(); g.setTransform(1,0,0,1,0,0); });
    const lit=[]; const mat=(tx,c=0xffffff,e=.16,cut=.42)=>{ const m=new THREE.MeshStandardMaterial({map:tx,color:c,emissive:c,emissiveMap:tx,emissiveIntensity:0,alphaTest:cut,side:THREE.DoubleSide,roughness:.75}); lit.push([m,e]); return m; };
    ZL_ANIM.push(()=>{ const d=Math.min(1,SKY_DAY); for(const [m,e] of lit) m.emissiveIntensity=.03+e*d; });
    const heartT=(cols,vein,holes,stripe)=>ctex(256,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const path=()=>{ g.beginPath(); g.moveTo(128,30); g.bezierCurveTo(150,2,212,2,238,62); g.bezierCurveTo(254,130,190,206,128,254); g.bezierCurveTo(66,206,2,130,18,62); g.bezierCurveTo(44,2,106,2,128,30); g.closePath(); }; path(); const gr=g.createLinearGradient(0,0,w,h); gr.addColorStop(0,cols[0]); gr.addColorStop(1,cols[1]); g.fillStyle=gr; g.fill(); g.save(); path(); g.clip(); for(const s of [-1,1]) for(let i=0;i<6;i++){ const y0=48+i*30; if(stripe){ g.fillStyle=stripe; g.beginPath(); g.moveTo(128,y0+8); g.quadraticCurveTo(128+s*50,y0-6,128+s*112,y0-22); g.quadraticCurveTo(128+s*52,y0+8,128,y0+17); g.fill(); } g.strokeStyle=vein; g.lineWidth=3; g.beginPath(); g.moveTo(128,y0+10); g.quadraticCurveTo(128+s*55,y0,128+s*120,y0-24); g.stroke(); } g.strokeStyle=vein; g.lineWidth=6; g.beginPath(); g.moveTo(128,26); g.lineTo(128,250); g.stroke(); g.restore();
        if(holes){ g.globalCompositeOperation='destination-out'; for(const s of [-1,1]) for(let i=0;i<5;i++){ const y0=66+i*31, x1=128+s*(128-i*7); g.beginPath(); g.moveTo(x1,y0-34); g.quadraticCurveTo(128+s*66,y0-6,128+s*(38+i*1.5),y0+2); g.quadraticCurveTo(128+s*66,y0+7,x1,y0-13); g.fill(); g.beginPath(); g.ellipse(128+s*24,y0+12,5,9,s*.7,0,7); g.fill(); } } });
    const cycT=ctex(128,512,(g,w,h)=>{ g.clearRect(0,0,w,h); g.lineCap='round'; for(let i=0;i<50;i++){ const v=14+i*9.6, k=Math.min(1,(v-4)/90)*Math.min(1,(h+30-v)/90), L=58*k; for(const s of [-1,1]){ g.strokeStyle=i%2?'#2f6a34':'#3b7a3a'; g.lineWidth=3.4; g.beginPath(); g.moveTo(w/2,v+10); g.lineTo(w/2+s*L,v-8*k-4); g.stroke(); } } g.strokeStyle='#55803c'; g.lineWidth=3.5; g.beginPath(); g.moveTo(w/2,h); g.lineTo(w/2,12); g.stroke(); });
    const fanT=ctex(256,256,(g,w,h)=>{ g.clearRect(0,0,w,h); for(let i=0;i<9;i++){ const a=(i/8-.5)*2.7, L=176*(1-.16*Math.abs(i/8-.5)*2); g.save(); g.translate(128,206); g.rotate(a); const q=g.createLinearGradient(0,0,0,-L); q.addColorStop(0,'#2c5529'); q.addColorStop(1,'#3d6d34'); g.fillStyle=q; g.beginPath(); g.moveTo(-3,0); g.quadraticCurveTo(-17,-L*.6,-7,-L); g.lineTo(6,-L+4); g.quadraticCurveTo(17,-L*.6,3,0); g.fill(); g.strokeStyle='rgba(140,170,96,.45)'; g.lineWidth=2; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-L+8); g.stroke(); g.restore(); } });
    const MT={ fan:mat(fanT,0xffffff,.14,.4), sod:mat(ctex(256,64,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=R0(12); g.lineCap='round'; for(let i=0;i<74;i++){ const x=4+i*(w-8)/74+Rr()*2, t=(Rr()-.5)*13; g.strokeStyle=['#48692c','#547736','#3f5e28','#5f8240'][i%4]; g.lineWidth=3.4; g.beginPath(); g.moveTo(x,h); g.lineTo(x+t,h*(.12+Rr()*.3)); g.stroke(); } }),0xffffff,.12), cyc:mat(cycT,0xffffff,.16,.35), frond:mat(fernTex,0xc8dca8,.18,.35), stem:M(0x5f7d3a,.8,{side:THREE.DoubleSide}), nestl:mat(ctex(64,256,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#6f9c3a'; g.beginPath(); g.moveTo(32,2); g.bezierCurveTo(60,40,64,150,38,h); g.lineTo(26,h); g.bezierCurveTo(0,150,4,40,32,2); g.fill(); g.strokeStyle='#3d4a22'; g.lineWidth=4; g.beginPath(); g.moveTo(32,h); g.lineTo(32,16); g.stroke(); }),0xffffff,.2), heart:mat(heartT(['#5d8f3a','#3f7030'],'rgba(190,214,130,.55)',false)), monst:mat(heartT(['#3c6e34','#28552a'],'rgba(150,186,110,.5)',true)), calat:mat(heartT(['#33602f','#274d28'],'rgba(190,214,150,.45)',false,'rgba(168,196,128,.75)')),
      fern:fernM, turf:mat(ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=R0(8); for(let i=0;i<26;i++){ const x=w*(.1+Rr()*.8), t=(Rr()-.5)*w*.35; g.strokeStyle=['#6d8c34','#7f9f3e','#5c7c2c','#8fae4a'][i%4]; g.lineWidth=4; g.beginPath(); g.moveTo(x,h); g.quadraticCurveTo(x+t*.2,h*.45,x+t,h*(.1+Rr()*.5)); g.stroke(); } })), soft2:mat(leafy(19,['#3f6a2c','#547f38','#6b9446','#355c28'],24,20,30,.36)), lime:mat(leafy(31,['#6f9a2c','#8cb53a','#a9c94a','#5c8a2a'],34,14,22,.38)), purple:mat(leafy(37,['#4a2236','#6a3048','#3a1a2c','#7d4058'],32,14,22,.4)), blade:mat(ctex(64,256,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#3a6a2e'; g.beginPath(); g.moveTo(32,2); g.bezierCurveTo(66,70,62,190,36,h); g.lineTo(28,h); g.bezierCurveTo(2,190,-2,70,32,2); g.fill(); g.strokeStyle='rgba(120,160,80,.35)'; g.lineWidth=1.5; for(let i=20;i<240;i+=11) for(const s of [-1,1]){ g.beginPath(); g.moveTo(32,i+14); g.lineTo(32+s*26,i); g.stroke(); } g.globalCompositeOperation='source-atop'; g.strokeStyle='#6d9a4c'; g.lineWidth=3; g.beginPath(); g.moveTo(32,h); g.lineTo(32,6); g.stroke(); })),
      box:mat(leafy(5,['#33552a','#45693a','#5a8045','#3c6030'],46,11,17,.4,1)),                 // small round leaves: 黃梅、桂花
      gloss:mat(leafy(9,['#234a28','#2f5c31','#3d6d3a','#1f4224'],26,20,30,.36)),                          // glossy dark: 山茶、柚
      soft:mat(leafy(13,['#4d7a38','#639048','#7ba558','#557f3f'],22,24,34,.44)),                          // broad, light: 朱槿、繡球
      grass:mat(ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=R0(3); for(let i=0;i<20;i++){ const x=w*(.3+Rr()*.4), t=(Rr()-.5)*w*.95; g.strokeStyle=['#2f5229','#41683a','#557d45'][i%3]; g.lineWidth=3; g.beginPath(); g.moveTo(x,h); g.quadraticCurveTo(x+t*.25,h*.3,x+t,h*(.2+Rr()*.35)); g.stroke(); } })),
      hib:mat(flower(5,'#c4302c','#7a1420','#f0c850',21),0xffffff,.22), cam:mat(flower(8,'#d9728a','#c04c68','#e8c860',18),0xffffff,.2), mai:mat(flower(5,'#f2c22c','#e09a1c','#b8641c',19),0xffffff,.25), peri:mat(flower(5,'#e9a6bd','#c9527c','#f6e8a8',19),0xffffff,.2), white:mat(flower(5,'#f5f1e6','#e2d8b4','#e8c860',19),0xffffff,.15),
      hyd:mat(ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=R0(77); for(let i=0;i<34;i++){ const a=Rr()*6.28, q=Math.sqrt(Rr())*46, x=64+Math.cos(a)*q, y=64+Math.sin(a)*q; g.fillStyle=['#7f93c8','#95a6d6','#a99bd0','#c3b2dc'][i%4]; for(let k=0;k<4;k++){ g.beginPath(); g.ellipse(x+Math.cos(k*1.57)*5,y+Math.sin(k*1.57)*5,5.5,5.5,0,0,7); g.fill(); } } }),0xffffff,.18) };
    // leaves that would reach through the walls into the rooms either side (z 4 and 15.6: 起居廳、教室) lie against the wall instead
    let nth=0; const put=(key,g)=>{ if(LITE&&nth++&1) return; const a=g.attributes.position; for(let i=0;i<a.count;i++){ const z=a.getZ(i); if(z>15.46) a.setZ(i,15.46-(z-15.46)*.12); else if(z<4.14) a.setZ(i,4.14+(4.14-z)*.12); } const l=G[key]||(G[key]=[]); l.push(g); if(POCKET&&l.length>=600){ const m=mergeGeos(l); l.length=0; l.push(m); } };   // 手機：葉子每六百片先併成一塊，不留著上萬片零散的
    const quad=(key,p,nn,s)=>{ const g=new THREE.PlaneGeometry(s,s), q=new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),nn); g.rotateZ(rnd()*6.28); g.applyQuaternion(q); g.translate(p.x,p.y,p.z); const a=g.attributes.normal, u=nn.clone().lerp(UP,.45).normalize(); for(let i=0;i<4;i++) a.setXYZ(i,u.x,u.y,u.z); put(key,g); };
    const dir=()=>{ const v=rnd()*1.7-.7, a=rnd()*6.28, c=Math.sqrt(Math.max(0,1-v*v)); return V3(Math.cos(a)*c,v,Math.sin(a)*c); };
    // a rounded mass of leaves, denser at the skin
    const mass=(key,x,y,z,rx,ry,n,s)=>{ for(let i=0;i<n;i++){ const d=dir(), q=.62+.38*rnd(), nn=d.clone().add(V3(rnd()-.5,rnd()-.3,rnd()-.5).multiplyScalar(.9)).normalize(); quad(key,V3(x+d.x*rx*q,y+d.y*ry*q,z+d.z*rx*q),nn,s*(.75+rnd()*.5)); } };
    const blooms=(key,x,y,z,rx,ry,n,s)=>{ for(let i=0;i<n;i++){ const d=dir(); quad(key,V3(x+d.x*rx*1.04,y+d.y*ry*1.04,z+d.z*rx*1.04),d.clone().add(V3(0,.25,0)).normalize(),s*(.85+rnd()*.3)); } };
    const MON={hyd:m=>m>=5&&m<=8,cam:m=>m>=11||m<=3,mai:m=>m===1||m===2,white:m=>m>=9||m<=1,fruit:m=>m>=8};
    const bake=()=>{ for(const k in G){ const m=new THREE.Mesh(mergeGeos(G[k]),MT[k]); m.castShadow=!['sod','hib','cam','mai','peri','white','hyd'].includes(k); m.receiveShadow=true; scene.add(m); G[k].length=0; if(MON[k]){ ZL_DYN.push(m); const set=()=>{ m.visible=MON[k](month()); }; set(); let tt=0; ZL_ANIM.push(dt=>{ if((tt+=dt)>600){ tt=0; set(); } }); } } };
    const touch=(x,y,z,r,h,k)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),HIT); m.position.set(x,y,z); m.userData=tag(k); scene.add(m); pickables.push(m); ZL_DYN.push(m); };
    const HIT=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
    return {MT,mass,blooms,quad,bake,put,MON,touch}; })();

  /* 中間層的樹與灌木：一處只種一種，花只留山茶的粉紅，其餘都是綠 */
  await __part(0.5);
  { const {mass,blooms,bake,touch}=PLT;
    const tufts=(pts,s0=.2)=>{ for(const [x0,z0] of pts) for(let k=0;k<4;k++){ const s=s0*(.75+rnd()*.5), x=x0+(rnd()-.5)*.13, z=z0+(rnd()-.5)*.13; const a=k*1.05+rnd()*.5, g=new THREE.PlaneGeometry(s*1.25,s); g.translate(0,s*.46,0); g.rotateY(a); g.translate(x,PLT.lift||0,z); const n=g.attributes.normal; for(let i=0;i<4;i++) n.setXYZ(i,0,1,0); PLT.put('grass',g); } };

    /* ---- 磚花台：清茶柚一株，樹下一圈沿階草 */
    { const LY=0, g=group(15.75,LY,5.55,.3); limb([[0,0,0],[.06,.5,.02],[-.02,1.05,0],[.04,1.5,.02]],.12,.075,smoothBarkM,g,10); for(let i=0;i<5;i++){ const a=i*1.26; limb([[0,.12,0],[Math.cos(a)*.16,.03,Math.sin(a)*.16],[Math.cos(a)*.28,-.02,Math.sin(a)*.28]],.06,.02,smoothBarkM,g,6); }
      const c=Math.cos(.3), s=Math.sin(.3), F=[]; for(const [a,y,b,r,n] of [[-.8,2.1,.15,.6,95],[.8,2.25,-.1,.62,100],[.1,2.75,.1,.7,120],[-.2,2.2,-.8,.5,75],[.2,2.15,.8,.52,78]]){ limb([[0,1.3,0],[a*.5,y-.45,b*.5],[a,y-.1,b]],.05,.016,smoothBarkM,g,6); const x=15.75+a*c+b*s, z=5.55-a*s+b*c; mass('gloss',x,y+LY,z,r,.4,n,.27);
        for(let i=0;i<3;i++){ const q=rnd()*6.28, f=new THREE.SphereGeometry(.085,12,9); f.scale(1,1.12,1); f.translate(x+Math.cos(q)*r*.75,y+LY-.33-rnd()*.12,z+Math.sin(q)*r*.75); F.push(f); } }
      const fm=new THREE.Mesh(mergeGeos(F),M(0xc3bf4e,.55)); fm.castShadow=true; scene.add(fm); ZL_DYN.push(fm); fm.visible=month()>=8; touch(15.75,2.8,5.55,1.1,1.5,'vgyou');
      const e=[]; for(let i=0;i<22;i++){ const a=i/22*6.283; e.push([15.75+Math.cos(a)*.62,5.55+Math.sin(a)*.5]); } PLT.lift=LY; tufts(e); PLT.lift=0; }

  /* 石板路、盆景與池邊：照齋主給的順化庭園照片——草地上彎彎一條石板路；盆景坐在矮矮的植栽裡，盆是舊陶；磚牆前寬葉與修圓的矮叢；一株老雞蛋花；彎曲的池子疊石為岸，池邊一盞陶燈 */
  await __part(0.55);
  { const {mass,bake,put,touch,quad}=PLT; rndS=9090;
    /* ---- 彎彎的石板路：從過廳門到南廳門 */
    { const G=[]; const f=x=>9.8+.42*Math.sin((x-14.75)/10.1*Math.PI*2);
      { /* 手鑿青石：一張圖裡四塊長的、兩塊方的，各有各的色澤、鑿痕、坑洞、裂紋；邊角磨圓缺損，高低略有出入 */
        const S=1024, cells=[[0,0,256,512],[256,0,256,512],[512,0,256,512],[768,0,256,512],[0,512,512,512],[512,512,512,512]], Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(7321);
        const lat=new Float32Array(65536); for(let i=0;i<65536;i++) lat[i]=Rr(); const vn=(x,y)=>{ const X=Math.floor(x), Y=Math.floor(y), f=x-X, g=y-Y, u=f*f*(3-2*f), v=g*g*(3-2*g), q=(a,b)=>lat[((b&255)<<8)|(a&255)]; return (q(X,Y)*(1-u)+q(X+1,Y)*u)*(1-v)+(q(X,Y+1)*(1-u)+q(X+1,Y+1)*u)*v; };
        const colC=document.createElement('canvas'), bmpC=document.createElement('canvas'); colC.width=colC.height=bmpC.width=bmpC.height=S; const cg=colC.getContext('2d'), bg=bmpC.getContext('2d');
        // 鑿痕、坑洞、裂紋先畫在高度圖上
        bg.fillStyle='#808080'; bg.fillRect(0,0,S,S); cells.forEach(([cx0,cy0,cw,ch],ci)=>{ bg.save(); bg.beginPath(); bg.rect(cx0,cy0,cw,ch); bg.clip(); const dir=.5+ci*.45, n=cw*ch/230;
          for(let i=0;i<n;i++){ const x=cx0+Rr()*cw, y=cy0+Rr()*ch, l=4+Rr()*11, a=dir+(Rr()-.5)*.7, dk=Rr()<.62; bg.strokeStyle=dk?`rgba(20,20,20,${.12+Rr()*.3})`:`rgba(235,235,235,${.08+Rr()*.2})`; bg.lineWidth=.8+Rr()*1.8; bg.beginPath(); bg.moveTo(x,y); bg.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l); bg.stroke(); }
          for(let i=0;i<n*.3;i++){ bg.fillStyle=`rgba(0,0,0,${.2+Rr()*.45})`; bg.beginPath(); bg.ellipse(cx0+Rr()*cw,cy0+Rr()*ch,.7+Rr()*2.2,.6+Rr()*1.4,Rr()*3,0,7); bg.fill(); }
          if(ci%2===0||ci===5){ let x=cx0+Rr()*cw, y=cy0; bg.strokeStyle='rgba(0,0,0,.75)'; bg.lineWidth=1.5; bg.beginPath(); bg.moveTo(x,y); while(y<cy0+ch){ x+=(Rr()-.5)*20; y+=6+Rr()*13; bg.lineTo(x,y); } bg.stroke(); } bg.restore(); });
        const bd=bg.getImageData(0,0,S,S), cd=cg.createImageData(S,S), tone=[[128,125,116],[112,113,108],[137,131,119],[119,117,107],[123,121,113],[131,126,116]];
        cells.forEach(([cx0,cy0,cw,ch],ci)=>{ const T=tone[ci]; for(let y=cy0;y<cy0+ch;y++) for(let x=cx0;x<cx0+cw;x++){ const i=(y*S+x)*4, big=vn(x*.012+ci*9,y*.012), mid=vn(x*.045,y*.045+ci*7), fin=vn(x*.22,y*.22), gr=lat[(x*131+y*7919)&65535], mk=bd.data[i]/255-.5;
            const ed=Math.min(x-cx0,cx0+cw-1-x,y-cy0,cy0+ch-1-y), e=Math.max(0,1-ed/(26+mid*44)), h=.5+(big-.5)*.3+(mid-.5)*.3+(fin-.5)*.3+(gr-.5)*.16+mk*.8;
            let l=.9+(big-.5)*.2+(mid-.5)*.13+(fin-.5)*.15+(gr-.5)*.24+mk*.62; const dirt=Math.min(1,e*e*.55+Math.max(0,.36-mid)*.45), moss=Math.max(0,Math.min(1,(e*1.15+vn(x*.03+40,y*.03)-1.1)*2));
            let r=T[0]*l*1.22, g=T[1]*l*1.22, b=T[2]*l*1.22; const rust=Math.max(0,vn(x*.02+90,y*.02+ci*5)-.62)*1.3; r+=rust*20; g+=rust*7; b-=rust*14; r=r*(1-dirt*.42); g=g*(1-dirt*.4); b=b*(1-dirt*.46); r=r*(1-moss*.75)+62*moss*.75; g=g*(1-moss*.75)+76*moss*.75; b=b*(1-moss*.75)+36*moss*.75;
            cd.data[i]=r; cd.data[i+1]=g; cd.data[i+2]=b; cd.data[i+3]=255; const hv=Math.max(0,Math.min(255,h*255)); bd.data[i]=bd.data[i+1]=bd.data[i+2]=hv; } });
        cg.putImageData(cd,0,0); bg.putImageData(bd,0,0); const ct=new THREE.CanvasTexture(colC), bt=new THREE.CanvasTexture(bmpC); ct.colorSpace=THREE.SRGBColorSpace; ct.anisotropy=bt.anisotropy=8;
        const slabM=new THREE.MeshStandardMaterial({map:ct,bumpMap:bt,bumpScale:1.6,roughness:1,metalness:0,envMapIntensity:.25});
        GLAMP.stone=GLAMP.on(slabM); const slab=(x,z,w,d,sq,k)=>{ // 長邊 d 對貼圖的長邊；alongX 時整塊轉 90 度
          const long=Math.max(w,d), short=Math.min(w,d), nx=Math.round(short/.035), nz=Math.round(long/.035), P=[], U=[], I=[], c=cells[sq?4+k%2:k%4], fu=(k>>2)&1, fv=(k>>3)&1, rot=w>d, top=.043+(rnd()-.5)*.012, tx=(rnd()-.5)*.012, tz=(rnd()-.5)*.012, o=rnd()*200, cut=[0,1,2,3].map(()=>.012+rnd()*rnd()*.05), row=nx+3; (window.__SLABS||=[]).push([x,z,w/2,d/2,top]);   // 貓踩得到石板面（18m）
         
          for(let j=-1;j<=nz+1;j++) for(let i=-1;i<=nx+1;i++){ const sk=i<0||j<0||i>nx||j>nz, u=Math.min(1,Math.max(0,i/nx)), v=Math.min(1,Math.max(0,j/nz)); let a=(u-.5)*short, b=(v-.5)*long; const ex=short/2-Math.abs(a), ez=long/2-Math.abs(b), q=cut[(a>0?1:0)+(b>0?2:0)], cs=Math.max(0,q-(ex+ez)); // 缺角
              const wob=.011; if(ex<.02) a-=Math.sign(a)*(wob*vn(o+b*13,3+(a>0?9:0))+.004*vn(o+b*55,5)); if(ez<.02) b-=Math.sign(b)*(wob*vn(o+a*13,23+(b>0?9:0))+.004*vn(o+a*55,8)); a-=Math.sign(a)*cs*.5; b-=Math.sign(b)*cs*.5;
              const em=Math.min(ex,ez), y=sk?-.03:top+a*tx/short*2+b*tz/long*2+(vn(o+a*9,o+b*9)-.5)*.011+(vn(o+a*28,b*28)-.5)*.004-(em<.012?.011+.006*vn(o+a*30,b*30):em<.05?.003:0); P.push(rot?b:a,y,rot?-a:b); U.push((c[0]+3+(fu?1-u:u)*(c[2]-6))/S,1-(c[1]+3+(fv?1-v:v)*(c[3]-6))/S); }
          for(let j=0;j<nz+2;j++) for(let i=0;i<nx+2;i++){ const p=j*row+i; I.push(p,p+row,p+1,p+1,p+row,p+row+1); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); g.translate(x,0,z); return g; };
        const L=[slab(19.6,9.8,.92,.92,1,0)]; let n=0; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) for(let i=0;i<7;i++){ const k=.825+i*.6; n+=5; L.push(slab(19.6+a*k,9.8+b*k,a?.48:.92,a?.92:.48,0,n)); }
        for(const [x,z,w,d,q,k] of [[17.15,5.35,.76,.76,1,1],[17.95,5.35,.76,.76,1,4],[17.15,6.15,.76,.76,1,8],[17.95,6.15,.76,.76,1,13],[18.74,5.75,.5,.92,0,6],[20.4,7.3,.56,.9,0,9]]) L.push(slab(x,z,w,d,q,k));
        const m=new THREE.Mesh(mergeGeos(L),slabM); m.receiveShadow=true; scene.add(m); } }
    /* ---- 舊陶盆與盆景：葉子自然散開，不剪成雲片 */
    const clay=[M(0x5d4a3c,.85),M(0x47413c,.7),M(0x8f553b,.85),M(0x3a4a58,.4)], stand=M(0x8b867c,.95), rimM=M(0x4a4038,.85);
    const potR=(x,y,z,m,r,h,t)=>{ lathe([[0,0],[r*.62,0],[r*.68,.02],[r*.95,h*.86],[r*1.1,h*.88],[r*1.1,h],[r*.93,h],[r*.93,h-.03],[0,h-.03]],m,x,y,z,t); cyl(r*.92,r*.92,.01,soilM,x,y+h-.025,z); return y+h-.02; };
    const potH=(x,y,z,m,r,h,t)=>{ lathe([[0,0],[r*.7,0],[r,h*.88],[r*1.1,h*.89],[r*1.1,h],[r*.92,h],[r*.92,h-.03],[0,h-.03]],m,x,y,z,t,scene,6); cyl(r*.88,r*.88,.01,soilM,x,y+h-.025,z,null,scene,6); return y+h-.02; };
    const bonsai=(sp,k,x,z,o)=>{ const t=tag(k), y0=(o.y||0)+(.14); if(y0) cyl(o.r*.8,o.r*.9,y0,stand,x,y0/2,z,t,scene,o.hex?6:18); const top=(o.hex?potH:potR)(x,y0,z,clay[o.c],o.r,o.h,t); grow(sp,t,x,top,z,o.rot,o.s,o.leaf||'box'); OB(x-o.r,x+o.r,z-o.r,z+o.r); };
    const grow=(sp,t,x,y,z,rot,s,leaf)=>{ const g=group(x,y,z,rot); g.scale.setScalar(s); oldTree({...SP[sp],pads:[],bloom:[],dead:[]},g,t); const c=Math.cos(rot), n=Math.sin(rot); for(const [a,b,d,r] of SP[sp].pads){ const px=x+(a*c+d*n)*s, pz=z+(d*c-a*n)*s, R=r*s; mass(leaf,px,y+b*s,pz,R,R*.62,Math.round(60+R*320),leaf==='box'?.1:.13); } };
    // 花床：草地上一塊彎邊的低植栽，外圈嫩綠、中間一小片紫葉，三盆坐在裡面
    { const B={x:16.45,z:7.85,rx:1.5,rz:.82};
      bonsai('guihua','vggui',15.45,8.3,{c:1,r:.24,h:.34,y:.08,hex:1,rot:.6,s:.72}); bonsai('quemei','vgquemei',17.25,8.55,{c:3,r:.22,h:.24,y:.16,rot:2.4,s:1.35});
      const t=tag('vglangyu'); bx(.62,.17,.38,clay[0],16.35,.26,8.75,t); bx(.68,.035,.44,rimM,16.35,.35,8.75,t); bx(.6,.01,.36,soilM,16.35,.37,8.75); bx(.4,.18,.24,stand,16.35,.09,8.75); grow('langyu',t,16.35,.37,8.75,.3,1.15,'box'); OB(14.95,17.6,7.05,8.85); }
    // 過廳前靠東：老雞蛋花一株，腳下寬葉
    { const FX=22.9, FZ=12.5, frM=std(ctex(256,256,(g,w,h)=>{ g.fillStyle='#8a8378'; g.fillRect(0,0,w,h); speck(g,w,h,420,['#b9b7a8','#6a6056','#a3aa92','#57504a'],.6,[4,16]); }),1,2,{roughness:.95}), root=group(FX,0,FZ,0), tips=[];
      const fork=(p,d,l,r,n)=>{ const q=p.clone().addScaledVector(d,l), b=p.clone().lerp(q,.5).add(V3((rnd()-.5)*l*.25,l*.04,(rnd()-.5)*l*.25)); limb([p.toArray(),b.toArray(),q.toArray()],r,r*.72,frM,root,9); if(!n){ tips.push([q,d]); return; }
        const m=n===3?3:2, a0=rnd()*6.28; for(let i=0;i<m;i++){ const a=a0+i/m*6.28+(rnd()-.5)*.5; fork(q,d.clone().add(V3(Math.cos(a)*.75,.18,Math.sin(a)*.75)).normalize(),l*(.62+rnd()*.12),r*.7,n-1); } };
      fork(V3(0,-.05,0),V3(-.16,1,.14).normalize(),1.75,.16,3); limb([[-.17,.05,.1],[-.05,0,.02],[.2,-.03,-.12]],.09,.03,frM,root,7);
      for(const [q,d] of tips) for(let i=0;i<13;i++){ const a=i*2.4+rnd()*.4, l=.27+rnd()*.1, el=.1+(i%4)*.27, g=new THREE.PlaneGeometry(.115,l,2,4), pa=g.attributes.position; g.translate(0,l/2+.02,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/l; pa.setZ(k,.13*u*u-Math.abs(pa.getX(k))*.3); } g.rotateX(1.57-el); g.rotateY(a); g.translate(FX+q.x,q.y,FZ+q.z); up(g); put('blade',g); }
      OB(FX-.2,FX+.2,FZ-.2,FZ+.2); touch(FX-.15,.7,FZ+.1,.2,1.4,'vgsu'); }
    // 磚牆前的寬葉、修圓的矮叢
    function up(g){ g.computeVertexNormals(); const n=g.attributes.normal; for(let i=0;i<n.count;i++){ let x=n.getX(i), y=n.getY(i), z=n.getZ(i); if(y<0){ x=-x; y=-y; z=-z; } const v=V3(x,y+.5,z).normalize(); n.setXYZ(i,v.x,v.y,v.z); } }
    const broad=(x,z,h,n,sp=.16)=>{ for(let i=0;i<n;i++){ const a=i*2.4+rnd()*.5, l=h*(.65+rnd()*.4), w=l*.27, ln=.25+rnd()*.6, g=new THREE.PlaneGeometry(w,l,2,7), pa=g.attributes.position; g.translate(0,l/2,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/l; pa.setZ(k,ln*l*u*u*1.1+Math.abs(pa.getX(k))*.35); pa.setY(k,pa.getY(k)*(1-.18*ln*u*u)); } g.rotateY(a); g.translate(x+Math.sin(a)*sp*rnd(),0,z+Math.cos(a)*sp*rnd()); up(g); put('blade',g); } };
    /* ---- 蕨與觀葉 */
    const petiole=(x,y,z,tx,ty,tz,w=.012)=>{ const d=V3(tx-x,ty-y,tz-z), l=d.length(); for(const r of [0,1.57]){ const g=new THREE.PlaneGeometry(w,l); g.translate(0,l/2,0); g.rotateY(r); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0,1,0),d.normalize())); g.translate(x,y,z); up(g); put('stem',g); } };
    // 大葉：一枝葉柄頂著一片往外垂的葉
    const bigLeaf=(key,x,z,h,n,s,asp=1,y0=0)=>{ for(let i=0;i<n;i++){ const a=i*2.4+rnd()*.5, f=.45+.55*((i*.618)%1), H=h*f, R=h*(.18+.32*(1.1-f))+rnd()*.05, tx=x+Math.sin(a)*R, tz=z+Math.cos(a)*R, S=s*(.75+rnd()*.4); petiole(x,y0,z,tx,y0+H,tz); const g=new THREE.PlaneGeometry(S*asp,S,4,4), pa=g.attributes.position; g.translate(0,-S*.42,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/S, v=pa.getX(k)/S; pa.setZ(k,-.35*S*u*u-.45*S*v*v); } g.rotateX(-.55-rnd()*.5); g.rotateY(a); g.translate(tx,y0+H,tz); up(g); put(key,g); } };
    // 羽狀的蕨葉：先挺起再垂下
    const frond=(x,y,z,a,l,w,rise,droop,key='frond')=>{ const g=new THREE.PlaneGeometry(w,l,2,8), pa=g.attributes.position; g.translate(0,l/2,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/l, v=pa.getX(k), e=rise-droop*u; const s=u*l; pa.setXYZ(k,v,s*Math.sin(rise-droop*u*.5)-Math.abs(v)*.18,s*Math.cos(rise-droop*u*.5)); } g.rotateY(a); g.translate(x,y,z); up(g); put(key,g); };
    const fern2=(x,z,l,n,y=0)=>{ for(let i=0;i<n;i++) frond(x,y+.02,z,i*2.4+rnd()*.5,l*(.7+rnd()*.45),l*.3,1.25-(i%3)*.22,1.5+rnd()*.5); };
    // 山蘇：一圈波浪邊的長葉，往外張
    const nest=(x,y,z,l,n)=>{ for(let i=0;i<n;i++){ const a=i*2.4+rnd()*.3, L=l*(.75+rnd()*.35), w=L*.21, e=1.2-(i%3)*.27, g=new THREE.PlaneGeometry(w,L,2,9), pa=g.attributes.position; g.translate(0,L/2,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/L, v=pa.getX(k), s=u*L, q=e-.55*u; pa.setXYZ(k,v,s*Math.sin(q)+Math.abs(v)*.5+Math.sign(v)*.012*Math.sin(u*24),s*Math.cos(q)); } g.rotateY(a); g.translate(x,y,z); up(g); put('nestl',g); } };
    // 筆筒樹：黑褐的細幹、頂上一把大羽葉
    const treeFern=(x,z,h,l)=>{ limb([[x,0,z],[x+.04,h*.5,z-.02],[x,h,z]],.085,.06,bark3,scene,9); for(let i=0;i<17;i++) frond(x,h-.02,z,i*2.4+rnd()*.3,l*(.85+rnd()*.25),l*.36,1.15-(i%4)*.2,1.35+rnd()*.35); for(let i=0;i<5;i++) frond(x,h-.03,z,i*1.26,l*.35,.05,1.5,.3); OB(x-.12,x+.12,z-.12,z+.12); touch(x,h*.5,z,.14,h,'vgtreefern'); };
    // 蘇鐵：粗短、滿是葉痕的幹，頂上一輪輪硬挺的羽葉
    const cycad=(x,z,h,l)=>{ const tm=std(barkTex,3,2,{roughness:1}), S=[]; limb([[x,-.05,z],[x+.01,h*.5,z],[x,h,z]],.15,.13,tm,scene,12);
      for(let i=0;i<110;i++){ const f=i/110, a=i*2.39996, s=new THREE.ConeGeometry(.034,.085,4); s.rotateX(.95); s.rotateY(a); s.translate(x+Math.sin(a)*.145,.03+f*h,z+Math.cos(a)*.145); S.push(s); } const m=new THREE.Mesh(mergeGeos(S),M(0x5b4a38,1)); m.castShadow=true; scene.add(m);
      for(let i=0;i<54;i++) frond(x,h-.01,z,i*2.39996+rnd()*.15,l*(.82+rnd()*.2)*(i<16?.8:1),l*.22,1.42-i/54*1.2,.75+rnd()*.2,'cyc'); OB(x-.2,x+.2,z-.2,z+.2); touch(x,h*.7,z,.3,h*1.6,'vgsutie'); };
    // 觀音棕竹：細稈叢生，稈上一把把掌狀的葉
    const rhapis=(x,z,h,lean)=>{ limb([[x,0,z],[x+lean[0]*.3,h*.5,z+lean[1]*.3],[x+lean[0],h,z+lean[1]]],.013,.01,bark3,scene,5); for(let i=0;i<8;i++){ const f=.34+.66*(i+.6)/8, a=i*2.39996+rnd(), l=.17+rnd()*.06, px=x+lean[0]*f*f, pz=z+lean[1]*f*f, y=h*f, tx=px+Math.sin(a)*l, tz=pz+Math.cos(a)*l, ty=y+.1; petiole(px,y,pz,tx,ty,tz,.008);
        const S=.36+rnd()*.07, g=new THREE.PlaneGeometry(S,S,4,4), pa=g.attributes.position; g.translate(0,S*.42,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/S, v=pa.getX(k)/S; pa.setZ(k,-.28*S*u*u-.3*S*v*v); } g.rotateX(.75+rnd()*.35); g.rotateY(a); g.translate(tx,ty,tz); up(g); put('fan',g); } };
    // 觀音：芒果樹下，蓮瓣石座，身後一彎觀音棕竹，座前一方石板；左右對稱，只有綠和白
    const kannon=()=>{ const X=GYP[0], Z=GYP[1], st=std(ctex(256,256,(g,w,h)=>{ g.fillStyle='#8f8b81'; g.fillRect(0,0,w,h); speck(g,w,h,2600,['#a8a497','#77736a','#b4afa2','#66635a'],.55,[1,3]); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(91); for(let i=0;i<26;i++){ const x=Rr()*w, y=Rr()*h, r=14+Rr()*34, q=g.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,'rgba(74,78,58,.2)'); q.addColorStop(1,'rgba(74,78,58,0)'); g.fillStyle=q; g.fillRect(x-r,y-r,r*2,r*2); } }),2,2,{roughness:1,side:THREE.DoubleSide}), G=[], t=tag('vgguanyin');
      const oct=(r0,r1,h,y,n=8)=>{ const g=new THREE.CylinderGeometry(r1,r0,h,n).toNonIndexed(); g.rotateY(Math.PI/8); g.translate(0,y+h/2,0); g.computeVertexNormals(); G.push(g); };
      oct(.46,.46,.08,0); oct(.43,.41,.03,.08); oct(.3,.3,.2,.16,40); oct(.318,.318,.022,.225,40); oct(.318,.318,.022,.262,40); oct(.345,.362,.035,.505,48); oct(.355,.355,.02,.488,48);
      // 蓮瓣：一片片微鼓、尖頭的薄殼，兩層錯開；上面仰蓮、下面覆蓮
      const petals=(n,off,y0,y1,r0,r1)=>{ for(let q=0;q<n;q++){ const a0=(q+off)/n*6.28318, NU=8, NV=12, P=[], I=[], U=[]; for(let j=0;j<=NV;j++) for(let i=0;i<=NU;i++){ const v=j/NV, s=i/NU*2-1, w=v<.5?.86+.28*v:Math.pow(1-(v-.5)/.5,.62), a=a0+s*w*3.14159/n*.98, rim=Math.pow(Math.abs(s),6)*.006, r=r0+(r1-r0)*Math.sin(v*1.9)/Math.sin(1.9)*1+.026*(1-s*s)*Math.sin(Math.min(1,v*1.15)*3.0)+rim+.012*v*v; P.push(Math.sin(a)*r,y0+(y1-y0)*v,Math.cos(a)*r); U.push(0,0); }
          for(let j=0;j<NV;j++) for(let i=0;i<NU;i++){ const k=j*(NU+1)+i; y1>y0?I.push(k,k+1,k+NU+1,k+1,k+NU+2,k+NU+1):I.push(k,k+NU+1,k+1,k+1,k+NU+1,k+NU+2); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); G.push(g.toNonIndexed()); } };
      petals(12,.5,.29,.492,.3,.352); petals(12,0,.285,.478,.312,.372); petals(12,.5,.222,.112,.3,.372); petals(12,0,.226,.114,.312,.395);
      for(const g of G){ const p=g.attributes.position, u=g.attributes.uv; for(let k=0;k<p.count;k++){ const X=p.getX(k), Z=p.getZ(k); u.setXY(k,Math.atan2(X,Z)*.45,p.getY(k)*1.1+Math.hypot(X,Z)*1.1); } } GLAMP.on(st); const m=new THREE.Mesh(mergeGeos(G),st); m.position.set(X,.0,Z); m.castShadow=m.receiveShadow=true; m.userData=t; scene.add(m); pickables.push(m); OB(X-.46,X+.46,Z-.46,Z+.46); touch(X,1.1,Z,.3,1.2,'vgguanyin');
      const R=(a,r)=>[X+Math.cos(a)*r,Z+Math.sin(a)*r];           // a=0 是正後方
      for(let row=0;row<3;row++) for(let i=-7;i<=7;i++){ const a=i*.205+(row%2?.1:0), r=.74+row*.17, [x,z]=R(a,r), e=Math.abs(a)/1.45; if(Math.hypot(x-21.9,z-7.4)<.24) continue; rhapis(x+(rnd()-.5)*.05,z+(rnd()-.5)*.05,(1.98-.75*e*e)*(1-.06*(2-row))+(rnd()-.5)*.1,[Math.cos(a)*.1,Math.sin(a)*.1]); }
      for(const s of [-1,1]){ for(const [a,r,h] of [[1.95,.72,.42],[2.25,.78,.32]]){ const [x,z]=R(s*a,r); broad(x,z,h,14,.08); } }      // 座前兩側的矮葉
      for(let i=0;i<40;i++){ const a=(i/39-.5)*4.6, [x,z]=R(a,.55); const s=.13; for(let k=0;k<2;k++){ const g=new THREE.PlaneGeometry(s*1.4,s); g.translate(0,s*.44,0); g.rotateY(k*1.5+rnd()); g.translate(x,.01,z); const n=g.attributes.normal; for(let q=0;q<4;q++) n.setXYZ(q,0,1,0); put('grass',g); } } PLT.MT.fan.roughness=1; PLT.MT.fan.envMapIntensity=0; };
    // 爬在樹幹上的黃金葛
    const climb=(x,z,r,y0,y1,n)=>{ for(let i=0;i<n;i++){ const f=i/n, a=f*9+rnd()*1.6, y=y0+(y1-y0)*f, S=.13+rnd()*.09, g=new THREE.PlaneGeometry(S,S*1.15,2,2); g.translate(0,-S*.45,0); g.rotateX(-.45-rnd()*.4); g.rotateY(a); g.translate(x+Math.sin(a)*(r+.02),y,z+Math.cos(a)*(r+.02)); up(g); put('heart',g); } };
    const bark3=std(barkTex,4,6,{roughness:1,color:0xffffff});
    const inM=M(0x24401f,1), ball=(x,z,r)=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(r*.88,18,12),inM); s.scale.y=.92; s.position.set(x,r*.84,z); s.castShadow=true; scene.add(s); for(let i=0;i<620;i++){ const y=1-1.72*(i+.5)/620, q=Math.sqrt(1-y*y), a=i*2.39996, d=V3(Math.cos(a)*q,y,Math.sin(a)*q); quad('gloss',V3(x+d.x*r*(.94+rnd()*.08),r*.84+d.y*r*.95,z+d.z*r*(.94+rnd()*.08)),d.clone().add(V3(rnd()-.5,rnd()-.4,rnd()-.5).multiplyScalar(.6)).normalize(),.105); } OB(x-r*.8,x+r*.8,z-r*.8,z+r*.8); touch(x,r*.85,z,r,r*1.7,'vglongchuan'); };
    ball(24.2,8.2,.4); ball(24.2,11.4,.4); ball(17.7,7.0,.32);

    // 兩個牆角的地被：深綠、貼地，把樹腳和盆腳連成一片

    /* ---- 沿牆連續的弧形花境：靠牆高、往草地一層層低下來，邊緣讓草和地被蓋過去，不留硬邊；草地在中間收成一塊 */
    { const Bd=[ // 每塊：弧線（草地那一側）、牆角（把形狀收回牆邊）
        ...([ // 十字路把院子分成四塊，每塊都從牆腳種到路邊
        {c:[[20.9,4.2],[20.75,5.0],[20.48,6.0],[20.48,7.4],[20.62,8.4],[21.2,8.9],[22.5,8.97],[24.1,8.85],[24.95,8.75]],w:[[24.95,4.2]]},
        {c:[[24.95,10.85],[24.1,10.75],[22.5,10.63],[21.2,10.7],[20.62,11.2],[20.48,12.2],[20.48,13.6],[20.75,14.6],[20.9,15.4]],w:[[24.95,15.4]]},
        {c:[[18.3,15.4],[18.5,14.7],[18.75,13.6],[18.75,12.2],[18.6,11.2],[18.0,10.7],[17.0,10.63],[15.5,10.65],[13.98,10.75]],w:[[13.98,15.4]]},
        {c:[[13.98,8.85],[15.5,8.95],[17.0,8.97],[18.0,8.9],[18.6,8.4],[18.75,7.6],[18.77,6.6],[18.77,5.6],[18.75,4.9],[18.6,4.2]],w:[[13.98,4.2]]}])];
      const keep=[[22.9,12.5,.2],[24.2,8.2,.4],[24.2,11.4,.4],[24.55,7.15,.26],[24.0,7.35,.2],[22.85,7.2,.23],[24.55,12.3,.27],[24.5,12.95,.2],[23.85,12.35,.22],[22.75,14.75,.42],[22.75,12.0,.3],[14.5,11.0,.24],[14.5,8.75,.25],[17.35,4.95,.26],[15.45,7.7,.27],[17.25,7.65,.25],[16.35,8.2,.33],[18.35,8.35,.28],[18.75,14.75,.35],[18.1,11.55,.24],[15.75,5.55,.16],[17.7,7.0,.34]];
      keep.push([14.75,7.55,.13],[14.75,12.05,.13],[18.62,4.72,.26],[20.62,4.72,.26],[18.68,12.65,.22],[22.55,8.42,.36],[20.72,8.95,.25],[20.68,14.0,.26],[21.2,7.3,.98],[20.6,7.3,.42],[18.5,7.12,.27],[16.4,6.55,.42],[20.95,12.75,.36],[22.45,11.2,.32]);
      keep.push([20.95,6.15,.13],[14.75,13.75,.13],[17.0,7.35,.13]); keep.push([15.9,10.95,.16],[23.2,10.95,.18]); keep.push([21.9,7.4,.3],[18.0,8.1,.26],[23.55,5.75,.18],[23.5,14.15,.2],[21.2,14.85,.42],[20.95,8.5,.23],[18.5,8.7,.26],[20.8,10.98,.3],[18.65,13.9,.3],[15.45,8.3,.27],[17.25,8.55,.25],[16.35,8.75,.33],[21.35,13.4,.3]);
      const TX=21.45, TZ=11.65, free=(x,z,m)=>{ if(terr(x,z)<=.06) return false; for(const [a,b,r] of keep) if(Math.hypot(a-x,b-z)<r+m) return false; if(Math.abs(x-TX)<.34+m&&Math.abs(z-TZ)<.68+m) return false; return Math.hypot(x-POND.x,z-POND.z)>pondR(Math.atan2(z-POND.z,x-POND.x))+.42+m; };
      const terr=(x,z)=>{  const box=(X,Z,w,d)=>Math.hypot(Math.max(0,Math.abs(x-X)-w),Math.max(0,Math.abs(z-Z)-d)); return Math.min(box(17.55,5.75,.78,.78),box(18.74,5.75,.25,.46)); };   // 離藤椅平台多遠
      const drift=(x,z,k)=>.5+.5*Math.sin(x*1.7+k*2.1+Math.sin(z*1.3+k)*1.4)*Math.cos(z*1.5-k*1.7), mulch=M(0x4b6126,1);
      const ALLP=[]; const dead=[]; const vac=(x,z,r)=>{ for(const [a,b,q] of dead) if(Math.hypot(a-x,b-z)<r+q) return false; dead.push([x,z,r]); return true; };
      const leaf=(x,z,s,n)=>{ for(let i=0;i<n;i++){ const a=i*2.4+rnd()*.4, g=new THREE.PlaneGeometry(s*.9,s*1.5), el=.5+rnd()*.7; g.translate(0,s*.7,0); g.rotateX(el); g.rotateY(a); g.translate(x,0,z); const m=g.attributes.normal; for(let k=0;k<4;k++) m.setXYZ(k,0,1,0); put('fern',g); } };
      const shrub2=(key,x,z,h,r)=>{ mass(key,x,h*.5,z,r,h*.5,Math.round(420*r*h+40),key==='gloss'?.13:.15); };
      for(const [bi,{c,w}] of Bd.entries()){ await __part(.58+bi*.05); const cv=new THREE.CatmullRomCurve3(c.map(([x,z])=>V3(x,0,z))), P=cv.getSpacedPoints(70), poly=[...P.map(p=>[p.x,p.z]),...w], sh=new THREE.Shape(poly.map(([x,z])=>new THREE.Vector2(x,-z))), sm=new THREE.Mesh(new THREE.ShapeGeometry(sh),mulch); sm.rotation.x=-Math.PI/2; sm.position.y=.055; sm.receiveShadow=true;
        const inside=(x,z)=>{ let q=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const [a,b]=poly[i], [e,f]=poly[j]; if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a) q=!q; } return q; }, edge=(x,z)=>{ let m=9; for(const p of P) m=Math.min(m,Math.hypot(p.x-x,p.z-z)); return m; };
        const pts=[], xs=poly.map(p=>p[0]), zs=poly.map(p=>p[1]); for(let x=Math.min(...xs);x<Math.max(...xs);x+=.17) for(let z=Math.min(...zs);z<Math.max(...zs);z+=.17){ const a=x+(rnd()-.5)*.09, b=z+(rnd()-.5)*.09; if(inside(a,b)&&terr(a,b)>.02) pts.push([a,b,Math.min(edge(a,b),terr(a,b)*.8),rnd()]); }
        ALLP.push(...pts);
        // 後層：寬葉與灌木（先佔位）
        const ord=pts.slice().sort((p,q)=>p[3]-q[3]);
        { // 一小片一小片換種類：同一種三五株聚在一起，隔壁就換一種
          for(const [x,z,d] of ord) if(d>.8&&free(x,z,.22)&&vac(x,z,.2)){ const k=drift(x,z,1)*.82+rnd()*.18; if(k>.74) bigLeaf('heart',x,z,1.0+rnd()*.45,8,.42,.92); else if(k>.52) broad(x,z,.85+rnd()*.5,13); else if(k>.33) bigLeaf('monst',x,z,.75+rnd()*.3,9,.4,1.02); else if(k>.18) fern2(x,z,.95+rnd()*.25,13); else shrub2('gloss',x,z,.75+rnd()*.35,.27); }
          for(const [x,z,d] of ord) if(d>.32&&d<=1.0&&free(x,z,.13)&&vac(x,z,.125)){ const k=drift(x*1.25,z*1.25,3)*.85+rnd()*.15; if(k>.78) fern2(x,z,.5+rnd()*.15,12); else if(k>.64) nest(x,.02,z,.42+rnd()*.14,14); else if(k>.5) bigLeaf('calat',x,z,.36+rnd()*.1,11,.22,.7); else if(k>.36){ broad(x,z,.42+rnd()*.12,12,.1); if(rnd()<.45) quad('white',V3(x+.06,.47+rnd()*.1,z),V3(.4,.7,.5).normalize(),.07); } else if(k>.2) fern2(x,z,.36+rnd()*.1,14); else shrub2('soft',x,z,.4+rnd()*.12,.19); }
        }
        // 前層：成片的地被，一段一種；最外緣一圈草壓過邊線
        for(const [x,z,d,q] of pts){ if(!free(x,z,.02)) continue; if(d<.13){ { if(q<.5) for(let k=0;k<3;k++){ const s=.1+rnd()*.04, g=new THREE.PlaneGeometry(s*1.4,s); g.translate(0,s*.44,0); g.rotateY(k*1.05+rnd()); g.translate(x,.01,z); const m=g.attributes.normal; for(let i=0;i<4;i++) m.setXYZ(i,0,1,0); put('grass',g); } if(q>.35) mass(drift(x,z,bi+5)>.45?'lime':'box',x,.06,z,.11,.045,15,.075); continue; } if(q<.75) for(let k=0;k<3;k++){ const s=.15+rnd()*.08, g=new THREE.PlaneGeometry(s*1.3,s); g.translate(0,s*.44,0); g.rotateY(k*1.05+rnd()); g.translate(x,.03,z); const m=g.attributes.normal; for(let i=0;i<4;i++) m.setXYZ(i,0,1,0); put('grass',g); } mass(drift(x,z,bi+5)>.45?'lime':'box',x,.08,z,.13,.06,17,.085); continue; }
          const k=drift(x,z,bi+5), key=k>.72&&d>.25&&d<.7?'purple':k>.45?'lime':'box'; mass(key,x,.12,z,.13,.08+rnd()*.05,d>.9?9:25,.09); }
        // 壓在邊線外側的一圈，讓草地和花境咬在一起
        for(const p of cv.getSpacedPoints(Math.round(cv.getLength()/(.09)))){ if(drift(p.x,p.z,9)<(.5)) continue; const J=.2, x=p.x+(rnd()-.5)*J, z=p.z+(rnd()-.5)*J; if(!free(x,z,0)) continue; mass(drift(x,z,bi+5)>.45?'lime':'box',x,.05,z,.12,.05,13,.08); }
      }
      { /* 沒有邊線的地面：花境的土色和樹影畫成一層半透明的底，邊緣是一團團淡掉的；石板邊的草長短不一，地被一陣一陣長到石板上 */
        const X0=13.95, X1=25.1, Z0=4.15, Z1=15.45, S=1024, gt=ctex(S,S,(g,w,h)=>{ g.clearRect(0,0,w,h); const blob=(x,z,r,rgb,a)=>{ const u=(x-X0)/(X1-X0)*w, v=(z-Z0)/(Z1-Z0)*h, q=r/(X1-X0)*w, f=g.createRadialGradient(u,v,0,u,v,q); f.addColorStop(0,`rgba(${rgb},${a})`); f.addColorStop(.55,`rgba(${rgb},${a*.6})`); f.addColorStop(1,`rgba(${rgb},0)`); g.fillStyle=f; g.fillRect(u-q,v-q,q*2,q*2); };
          for(const [x,z,d] of ALLP){ if(d<.12&&rnd()<.5) continue; blob(x,z,.16+rnd()*.16,'52,70,26',.3); }
          for(const [x,z,r] of [[21.9,7.4,2.4],[18.0,8.1,2.1],[15.9,10.95,1.7],[23.2,10.95,1.7],[21.35,13.4,1.6],[22.9,12.5,1.8]]) for(let i=0;i<95;i++){ const a=rnd()*6.283, q=Math.sqrt(rnd())*r; blob(x+Math.cos(a)*q,z+Math.sin(a)*q,.08+rnd()*.2,'18,30,12',.2); } });
        gt.wrapS=gt.wrapT=THREE.ClampToEdgeWrapping; const gm=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),new THREE.MeshStandardMaterial({map:gt,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})); gm.rotation.x=-Math.PI/2; gm.position.set((X0+X1)/2,.052,(Z0+Z1)/2); gm.receiveShadow=true; scene.add(gm); ZL_DYN.push(gm);

        // 修剪過的草皮：底色是勻淨的深綠，上面一層三四公分高、齊平的短草，只長在石縫和路的兩側
        const sod=(x,z)=>{ const w=.13, s=.034+rnd()*.012, a=rnd()*3.14; for(let k=0;k<2;k++){ const g=new THREE.PlaneGeometry(w,s); g.translate(0,s*.48,0); g.rotateY(a+k*1.57); g.translate(x,.008,z); const m=g.attributes.normal; for(let i=0;i<4;i++) m.setXYZ(i,0,1,0); g.setIndex([0,2,1,2,3,1,1,2,0,1,3,2]); put('sod',g); } }; PLT.MT.sod.side=THREE.FrontSide; for(const k in PLT.MT) GLAMP.on(PLT.MT[k]);
        { const lt=ctex(512,512,(g,w,h)=>{ g.fillStyle='#4a6a2d'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(77); for(let i=0;i<16000;i++){ const x=Rr()*w, z=Rr()*h, a=Rr()*6.28, l=3+Rr()*5; g.strokeStyle=['rgba(62,92,38,.5)','rgba(92,124,58,.42)','rgba(44,68,28,.5)','rgba(80,110,48,.45)'][i%4]; g.lineWidth=1.3; g.beginPath(); g.moveTo(x,z); g.lineTo(x+Math.cos(a)*l,z+Math.sin(a)*l); g.stroke(); } }), lm=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),GLAMP.on(std(lt,12,12,{roughness:1}))); lm.rotation.x=-Math.PI/2; lm.position.set((X0+X1)/2,.002,(Z0+Z1)/2); lm.receiveShadow=true; scene.add(lm); ZL_DYN.push(lm);
          for(const [ax,s] of [['x',1],['x',-1],['z',1],['z',-1]]){ const A=ax==='x'?5.3:4.7, P=(a,b)=>ax==='x'?[19.6+s*a,9.8+b]:[19.6+b,9.8+s*a];
            for(let i=0;i<7;i++) for(let j=0;j<16;j++){ const a=.525+i*.6+(rnd()-.5)*.05; sod(...P(a,(j/15-.5)*.88)); }
            for(const sd of [-1,1]) for(let a=.5;a<A;a+=.062) for(let k=0;k<7;k++){ const [x,z]=P(a+rnd()*.05,sd*(.475+k*.062+rnd()*.03)); if(free(x,z,-.04)) sod(x,z); } }
          for(let i=0;i<620;i++){ const x=16.7+rnd()*2.36, z=4.88+rnd()*1.74, q=terr(x,z); if(q>.03&&q<.22) sod(x,z); } for(let i=0;i<30;i++){ sod(17.55,4.99+i*.0525); sod(16.79+i*.0525,5.75); }
          // 步道燈：和石板同一種石頭鑿成的矮石墩，朝路的那面開一道橫縫，光從縫裡落到腳邊；白天看只是一塊界石
          const I=[], E=[]; GLAMP.path.forEach(([x,z,dx,dz],k)=>{ const ry=Math.atan2(dx,dz), c=k*1.7, chunk=(w,h,d,y0,oz,r)=>{ const g=new THREE.BoxGeometry(w,h,d,8,Math.max(2,Math.round(h/.018)),8), p=g.attributes.position, u=g.attributes.uv; for(let i=0;i<p.count;i++){ let a=p.getX(i), b=p.getY(i), e=p.getZ(i); const X=a, Y=b, Z=e;
              const q=(v,s)=>Math.max(0,Math.abs(v)-(s/2-r)), qa=q(a,w), qb=q(b,h), qe=q(e,d), l=Math.hypot(qa,qb,qe); if(l>r){ const f=r/l, cl=(v,s,m)=>Math.sign(v)*(Math.min(Math.abs(v),s/2-r)+m*f); a=cl(a,w,qa); b=cl(b,h,qb); e=cl(e,d,qe); }
              const n=1+.022*Math.sin(X*61+c+Y*37)+.018*Math.sin(Z*83+Y*59+c*2); a*=n; e*=n; b+=.003*Math.sin(X*70+Z*50+c); p.setXYZ(i,a,b+y0+h/2,e+oz); u.setXY(i,.02+(k%4)*.25+(X*.8+Z*.55+.16)*.62,.56+(Y+y0+Z*.5+.1)*.55); }
              g.computeVertexNormals(); g.rotateY(ry); g.translate(x,0,z); return g; };
            I.push(chunk(.15,.17,.15,-.02,0,.02),chunk(.12,.05,.075,.14,-.03,.008),chunk(.168,.062,.168,.183,0,.022)); const e=new THREE.BoxGeometry(.1,.024,.012); e.translate(0,.168,.012); e.rotateY(ry); e.translate(x,0,z); E.push(e); OB(x-.08,x+.08,z-.08,z+.08); });
          const im=new THREE.Mesh(mergeGeos(I),GLAMP.stone); im.castShadow=im.receiveShadow=true; scene.add(im); const eM=new THREE.MeshStandardMaterial({color:0x5a5144,emissive:0xffb469,emissiveIntensity:0,roughness:.9}), em=new THREE.Mesh(mergeGeos(E),eM); scene.add(em); ZL_DYN.push(em);
          ZL_ANIM.push(()=>{ const n=SKY_DAY<.35?1:SKY_DAY<.6?(.6-SKY_DAY)/.25:0; eM.emissiveIntensity=n*1.2; GLAMP.u.value=n; }); }
        // 沿每一臂的兩側走一遍：a 沿路、o 離石板邊的距離（負的是長到石板上）
        for(const [ax,s] of [['x',1],['x',-1],['z',1],['z',-1]]) for(const side of [-1,1]) for(let a=.5;a<(ax==='x'?5.3:4.7);a+=.05){ const w=drift(a*s*1.6+(ax==='x'?3:9),side*2.3+a,4), w2=drift(a*2.7*s,side*5+(ax==='x'?1:4),7), at=(o)=>ax==='x'?[19.6+s*a,9.8+side*(.46+o)]:[19.6+side*(.46+o),9.8+s*a];

          if(w2>.78&&rnd()<(.07)){ const [x,z]=at(.16+rnd()*.14); if(free(x,z,.05)) ((rnd()<.6?fern2(x,z,.26+rnd()*.1,11):nest(x,.02,z,.26+rnd()*.06,11))); } } }
      // 補兩株小樹，讓西側有高度：桂花、含笑
      const sm=M(0x6b5a45,.9); for(const [x,z,h,r,k] of [[24.3,14.6,2.5,.6,'vggui'],[18.35,14.95,1.9,.42,'vghanxiao']]){ for(let i=0;i<4;i++){ const a=i*1.6+rnd(); limb([[x+Math.cos(a)*.05,0,z+Math.sin(a)*.05],[x+Math.cos(a)*r*.2,h*.35,z+Math.sin(a)*r*.2],[x+Math.cos(a)*r*.55,h*.72,z+Math.sin(a)*r*.55]],.026,.01,sm,scene,6); } for(const [a,b,c,q] of [[0,.8,0,.75],[.5,.62,.2,.6],[-.45,.66,-.3,.6],[.05,.6,-.5,.55]]) mass('gloss',x+a*r,h*b,z+c*r,r*q,h*.15,Math.round(300*r*q+40),.13); touch(x,h*.6,z,r*.7,h*.7,k); }
      // 牆腳爬藤：花境後面的石牆腳蓋上薜荔，高低不齊，不碰窗
      for(const [ax,u0,u1,w,s] of [['z',4.3,8.5,24.98,-1],['z',11.1,15.3,24.98,-1],['x',22.2,24.9,4.22,1],['x',22.2,24.9,15.38,-1],['x',14.1,18.2,4.22,1],['x',14.1,18.4,15.38,-1],['z',4.3,8.7,14.02,1],['z',10.9,15.3,14.02,1]]) for(let u=u0;u<u1;u+=.045){ const top=.55+.32*Math.sin(u*2.3+w)+.12*Math.sin(u*7.1); for(let k=0;k<5;k++){ const y=.08+rnd()*Math.max(.15,top), o=.02+rnd()*.05, p=ax==='z'?V3(w+s*o,y,u):V3(u,y,w+s*o); quad('box',p,(ax==='z'?V3(s,.25,(rnd()-.5)*.7):V3((rnd()-.5)*.7,.25,s)).normalize(),.12+rnd()*.05); } }
      { OB(21.3,24.95,4.2,8.1); OB(21.1,24.95,11.3,15.4); OB(17.6,18.3,7.4,8.4); }
      OB(23.3,24.95,4.2,5.5); OB(23.6,24.95,14.0,15.4); }
    await __part(.79);
    /* ---- 高過屋簷的大樹：先分岔在頭上，人從樹下走；葉子一團團長在枝梢 */
    { const bigTree=(X,Z,o)=>{ const g=group(X,0,Z,0), tips=[], bark=o.bark;
        const go=(p,d,l,r,n)=>{ const q=p.clone().addScaledVector(d,l), b=p.clone().lerp(q,.5).add(V3((rnd()-.5)*l*.2,(rnd()-.3)*l*.08,(rnd()-.5)*l*.2)); limb([p.toArray(),b.toArray(),q.toArray()],r,r*.68,bark,g,n>2?12:7); if(n<o.n) LIMBS.push([V3(X+p.x,p.y,Z+p.z),V3(X+b.x,b.y,Z+b.z),V3(X+q.x,q.y,Z+q.z),r,n,o.k]); if(n<=1) tips.push(q); if(n<=0) return;
          const m=n===o.n?4:n===1?2:3, a0=rnd()*6.28; for(let i=0;i<m;i++){ const a=a0+i/m*6.28+(rnd()-.5)*.6; go(q,d.clone().multiplyScalar(o.up).add(V3(Math.cos(a)*o.out,.22,Math.sin(a)*o.out)).normalize(),l*(n===o.n?.5:.68)*(.85+rnd()*.3),r*.62,n-1); } };
        go(V3(0,-.05,0),V3(o.lean[0],1,o.lean[1]).normalize(),o.fork,o.r,o.n); for(let i=0;i<6;i++){ const a=i*1.05+rnd()*.4; limb([[0,.3,0],[Math.cos(a)*o.r*1.5,.08,Math.sin(a)*o.r*1.5],[Math.cos(a)*o.r*2.8,-.03,Math.sin(a)*o.r*2.8]],o.r*.45,o.r*.12,bark,g,7); }
        for(const q of tips) mass(o.leaf,X+q.x,q.y+.05,Z+q.z,o.tuft*(.85+rnd()*.3),o.tuft*.62,o.leaves,o.size); OB(X-o.r-.05,X+o.r+.05,Z-o.r-.05,Z+o.r+.05); touch(X,1.3,Z,o.r+.1,2.6,o.k); };
      const bark2=std(barkTex,3,5,{roughness:.95}); bigTree(21.9,7.4,{k:'vgmango',bark:bark2,n:3,fork:2.5,r:.21,lean:[-.1,.05],up:.85,out:.8,leaf:'gloss',tuft:.72,leaves:95,size:.27});     // 老芒果：靠過廳東側，樹冠伸到石板路上
      bigTree(18.0,8.1,{k:'vglongan',bark:smoothBarkM,n:3,fork:2.2,r:.17,lean:[.04,.02],up:.8,out:.72,leaf:'soft2',tuft:.66,leaves:90,size:.25});  // 龍眼：石板路東側
      { bigTree(15.9,10.95,{k:'vgyangtao',bark:bark2,n:2,fork:2.3,r:.1,lean:[.06,-.12],up:.9,out:.75,leaf:'soft2',tuft:.58,leaves:85,size:.23});   // 楊桃：南廳前，樹冠遮路與池邊
        bigTree(23.2,10.95,{k:'vgcay',bark:smoothBarkM,n:3,fork:2.2,r:.13,lean:[-.08,-.1],up:.9,out:.7,leaf:'gloss',tuft:.52,leaves:70,size:.24});       // 蓮霧：過廳前，和對面的芒果接成一片蔭
        // 樹上垂下來的藤（風不動，尾端都高過人頭）
        for(const [x,z,y0,l] of [[21.1,8.3,4.0,1.5],[21.25,8.45,4.0,1.1],[21.0,8.1,3.9,1.75],[22.6,8.5,4.1,1.6],[22.75,8.4,4.1,1.2],[18.7,8.5,3.7,1.3],[18.55,8.62,3.7,1.0],[17.2,8.6,3.7,1.4]]) for(let u=0;u<l;u+=.045) for(const e of [-1,1]) quad('lime',V3(x+e*.035+Math.sin(u*4)*.02,y0-u,z+(rnd()-.5)*.05),V3((rnd()-.5)*1.2,.35,(rnd()-.5)*1.2).normalize(),.085); }
      cycad(22.55,8.42,.48,.9); kannon();
      { treeFern(20.95,6.15,1.75,1.05); treeFern(14.75,13.75,1.5,.85); treeFern(17.0,7.35,1.45,.9);      // 筆筒樹三株
        climb(21.9,7.4,.2,.2,2.3,95); climb(23.5,14.15,.13,.2,2.2,70); climb(18.0,8.1,.16,.1,1.1,45);   // 樹幹上的黃金葛
        nest(21.72,2.45,7.3,.5,16); nest(18.02,2.2,8.2,.42,15); nest(15.95,2.28,10.8,.34,13); }          // 附在樹杈上的山蘇
      bigTree(23.55,5.75,{k:'vgyulan',bark:smoothBarkM,n:2,fork:2.7,r:.11,lean:[-.02,.02],up:1.5,out:.5,leaf:'gloss',tuft:.5,leaves:85,size:.25});    // 玉蘭：瘦高，在牆角
      bigTree(23.5,14.15,{k:'vgmit',bark:bark2,n:2,fork:2.5,r:.13,lean:[-.05,-.08],up:1.4,out:.55,leaf:'soft2',tuft:.55,leaves:85,size:.27});          // 波羅蜜：西側牆角
    }
    await __part(.82);
    // 盆景三兩成組，高低錯開
    bonsai('huangmei','vghuangmei',24.55,7.15,{c:0,r:.24,h:.28,y:.3,rot:3.4,s:1.15}); bonsai('fujiancha','vgfujiancha',24.0,7.35,{c:2,r:.17,h:.2,y:.12,hex:1,rot:1,s:1.05});
    bonsai('jimu','vgjimu',20.72,8.95,{c:1,r:.2,h:.22,rot:4,s:1.05});
    bonsai('huangmei','vghuangmei',24.55,12.3,{c:1,r:.25,h:.3,y:.24,rot:2.6,s:1.15}); bonsai('jiuli','vgjiuli',24.5,12.95,{c:2,r:.18,h:.22,y:.1,hex:1,rot:1.6,s:1.3});
    bonsai('shiliu','vgshiliu',23.85,12.35,{c:0,r:.2,h:.26,y:.06,rot:.8,s:.78}); bonsai('quemei','vgquemei',14.5,11.0,{c:1,r:.2,h:.24,y:.2,hex:1,rot:1.2,s:1.2});
    bonsai('langyu','vglangyu',16.5,4.85,{c:2,r:.22,h:.28,y:.12,hex:1,rot:3,s:1.15}); bonsai('huangmei','vghuangmei',14.5,8.75,{c:0,r:.22,h:.26,y:.22,rot:.4,s:1.05});
    // 再添四盆：東廂門前左右一對，池邊一盆，過廳前路旁一盆
    { for(const [x,r] of [[18.62,.5],[20.62,3.6]]) bonsai('huangmei','vghuangmei',x,4.72,{c:3,r:.22,h:.27,y:.12,rot:r,s:1.0}); bonsai('quemei','vgquemei',18.68,12.65,{c:0,r:.18,h:.2,y:.1,hex:1,rot:.9,s:1.05}); bonsai('langyu','vglangyu',20.68,14.0,{c:1,r:.22,h:.24,y:.14,rot:2.2,s:1.05}); }
    // 金桔一盆：修成圓頂的小樹，結滿橘黃的果
    { const X=18.5, Z=7.12, t=tag('vgjinju'); cyl(.2,.22,.2,stand,X,.1,Z,t,scene,18); const top=potR(X,.2,Z,clay[3],.24,.3,t); for(let i=0;i<5;i++){ const a=i*1.257+.3; limb([[X,top-.03,Z],[X+Math.cos(a)*.03,top+.2,Z+Math.sin(a)*.03],[X+Math.cos(a)*.17,top+.48,Z+Math.sin(a)*.17]],.02,.008,smoothBarkM,scene,6); }
      mass('gloss',X,top+.36,Z,.3,.16,150,.1); mass('gloss',X,top+.6,Z,.25,.18,130,.1); mass('gloss',X,top+.82,Z,.14,.1,50,.09);
      const F=[]; for(let i=0;i<38;i++){ const v=(i+.5)/38, a=i*2.39996, r=.33*Math.sqrt(1-Math.pow(v*1.05-.18,2))*(1-.35*v)*.9, s=new THREE.SphereGeometry(.021+rnd()*.005,9,7); s.scale(1,1.12,1); s.translate(X+Math.cos(a)*r,top+.27+v*.6,Z+Math.sin(a)*r); F.push(s); } const fm=new THREE.Mesh(mergeGeos(F),M(0xe08a1e,.42)); fm.castShadow=true; scene.add(fm); OB(X-.26,X+.26,Z-.26,Z+.26); touch(X,top+.45,Z,.3,.9,'vgjinju'); }
    // 石座上的長方大盆：一株老樹蹲在裡面
    { const t=tag('vgzhenbai'), X=21.45, Z=11.65; for(const d of [-.33,.33]) lathe([[0,0],[.17,0],[.15,.05],[.1,.2],[.13,.33],[.17,.36],[0,.36]],stand,X,0,Z+d,t); bx(.62,.12,1.25,stand,X,.43,Z,t); bx(.7,.035,1.33,stand,X,.5,Z,t); bx(.58,.01,1.2,soilM,X,.52,Z); mass('box',X,.53,Z,.27,.03,60,.07); mass('box',X,.53,Z-.35,.2,.03,40,.07); mass('box',X,.53,Z+.35,.2,.03,40,.07); grow('zhenbai',t,X,.52,Z-.05,1.3,1.35,'box'); OB(X-.36,X+.36,Z-.68,Z+.68); }
    // 大水缸
    { const jm=M(0x4d3a31,.6), X=21.2, Z=14.85; lathe([[0,0],[.2,0],[.24,.03],[.36,.22],[.39,.38],[.34,.55],[.24,.64],[.24,.67],[.29,.7],[.27,.73],[.22,.7],[.22,.6],[0,.6]],jm,X,0,Z,tag('vgjar')); cyl(.21,.21,.01,M(0x1d2a28,.1),X,.63,Z); OB(X-.4,X+.4,Z-.4,Z+.4); }
    // 池邊一盞陶燈
    { const tc=M(0x9a5238,.85), X=18.1, Z=11.55, t=tag('vglantern'), latT=ctex(128,128,(g,w,h)=>{ g.fillStyle='#ffd58a'; g.fillRect(0,0,w,h); g.strokeStyle='#7c4029'; g.lineWidth=11; for(let k=-4;k<8;k++){ g.beginPath(); g.moveTo(k*32,0); g.lineTo(k*32+128,128); g.stroke(); g.beginPath(); g.moveTo(k*32,0); g.lineTo(k*32-128,128); g.stroke(); } g.strokeRect(0,0,w,h); }), lit=new THREE.MeshStandardMaterial({map:latT,emissive:0xffffff,emissiveMap:latT,emissiveIntensity:0,roughness:.9});
      bx(.32,.07,.32,tc,X,.035,Z,t); bx(.25,.05,.25,tc,X,.095,Z,t); bx(.21,.22,.21,lit,X,.23,Z,t); const r=new THREE.Mesh(new THREE.ConeGeometry(.25,.15,4),tc); r.rotation.y=Math.PI/4; add(r,X,.42,Z,t); add(new THREE.Mesh(new THREE.SphereGeometry(.03,10,8),tc),X,.505,Z,t);
      const gt=ctex(128,128,(g,w,h)=>{ const q=g.createRadialGradient(64,64,4,64,64,64); q.addColorStop(0,'rgba(255,190,110,1)'); q.addColorStop(1,'rgba(255,190,110,0)'); g.fillStyle=q; g.fillRect(0,0,w,h); }), gm=new THREE.MeshBasicMaterial({map:gt,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}), gl=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),gm); gl.rotation.x=-Math.PI/2; gl.position.set(X,.05,Z); scene.add(gl); ZL_DYN.push(gl);
      ZL_ANIM.push(()=>{ const n=SKY_DAY<.35?1:SKY_DAY<.6?(.6-SKY_DAY)/.25:0; lit.emissiveIntensity=n*1.1; gm.opacity=n*.4; gl.visible=n>.01; }); OB(X-.18,X+.18,Z-.18,Z+.18); }
    // 池岸石縫裡的草
    { const e=[]; for(let i=0;i<26;i++){ const a=i/26*6.283+rnd()*.2, q=pondR(a)+.4; if(Math.sin(a)<-.55&&rnd()<.5) continue; e.push([POND.x+Math.cos(a)*q,POND.z+Math.sin(a)*q]); } for(const [x,z] of e) for(let k=0;k<4;k++){ const s=.2+rnd()*.12, g=new THREE.PlaneGeometry(s*1.25,s); g.translate(0,s*.46,0); g.rotateY(k*1.05+rnd()*.5); g.translate(x+(rnd()-.5)*.1,0,z+(rnd()-.5)*.1); const n=g.attributes.normal; for(let i=0;i<4;i++) n.setXYZ(i,0,1,0); put('grass',g); } }
  }
    bake();
  }
  // 石板小坪上一張圓藤椅配小几
  await __part(0.85);
  { const cap=M(0x1e1e1e,.5);
    if(!SEAT_KIND.rattan) SEAT_KIND.rattan={eye:1.0,pitch:.02,front:true,sink:-.47,label:'小坐',hello:(VRT.vgrattan&&VRT.vgrattan.body)||'在藤椅上坐下，看院子。',status:()=>(VRT.vgrattan&&VRT.vgrattan.title)||'在藤椅上坐著'};
    // in the chair's own frame the front is -z: a low lip, the seat, a tall back leaning toward +z
    const prof=new THREE.CatmullRomCurve3([[0,.5,-.52],[0,.42,-.32],[0,.38,-.08],[0,.44,.16],[0,.72,.34],[0,1.06,.47]].map(q=>V3(...q)));

    const table=(x,z)=>{ cyl(.18,.18,.03,cedar,x,.48,z,tag('vgrattan')); cyl(.025,.03,.48,cedarD,x,.24,z,null,scene,6); cyl(.12,.14,.02,cedarD,x,.01,z,null,scene,10); OB(x-.18,x+.18,z-.18,z+.18); };
    // 圓座藤編圈椅（照齋主給的照片）：三根並排的藤條從前腳一路彎過椅背；扇形編面的靠背、小彎扶手、圓座三圈、交叉腳撐；接頭纏淺色藤皮
    const tub=(x,z,yaw)=>{ const si=addSeat(x,z,yaw,'rattan','藤椅'), g=group(x,0,z,yaw), t={type:'seat',si}, cane=new THREE.MeshStandardMaterial({color:0x87481f,roughness:.32}), tie=M(0xd8a55a,.55);
      const honey=std(ctex(256,256,(q,w,h)=>{ q.fillStyle='#8f6128'; q.fillRect(0,0,w,h); const c=16; for(let j=0;j<h/c;j++) for(let i=0;i<w/c;i++){ const hz=((i+j)&3)<2; q.fillStyle=hz?'#dba75c':'#c98f45'; if(hz) q.fillRect(i*c+1,j*c+2,c-1,c-4); else q.fillRect(i*c+2,j*c+1,c-4,c-1); q.fillStyle='rgba(90,52,16,.35)'; if(hz) q.fillRect(i*c+1,j*c+c/2,c-1,1.5); else q.fillRect(i*c+c/2,j*c+1,1.5,c-1); } }),1,1,{roughness:.6,side:THREE.DoubleSide});
      const P2=(pts,r=.0125,mat=cane,seg=7)=>{ const m=limb(pts,r,r,mat,g,seg); m.userData=t; pickables.push(m); return m; }, SY=.45, SR=.245;
      // 椅圈：左前腳 → 椅背頂 → 右前腳
      const hoop=(o)=>{ const R=[]; for(let i=0;i<=16;i++){ const a=Math.PI*(i/16), cx=-Math.cos(a)*(.285+o), s=Math.sin(a); R.push([cx,.61+Math.pow(s,.8)*(.245+o),.02+s*.27]); } return [[-.255-o,0,-.2],[-.27-o,.3,-.16],...R,[.27+o,.3,-.16],[.255+o,0,-.2]]; };
      P2(hoop(0)); P2(hoop(.024)); P2(hoop(.012).map(([a,b,c])=>[a,b,c+.021]),.011);
      // 靠背：下窄上寬、微微後仰的編面，兩側各兩根藤條
      { const N=10, pos=[], uv=[], idx=[], bk=(s,f)=>{ const w=.125+.085*Math.pow(f,1.2), y=SY+.02+f*(.4-.045*s*s), z=.2+.1*f-.05*s*s*(1-f*.3); return [s*w,y,z]; }; for(let j=0;j<=N;j++) for(let i=0;i<=8;i++){ const s=i/4-1, p=bk(s,j/N); pos.push(...p); uv.push(p[0]*3.2,p[1]*3.2); } for(let j=0;j<N;j++) for(let i=0;i<8;i++){ const q=j*9+i; idx.push(q,q+1,q+9,q+1,q+10,q+9); } const b=new THREE.BufferGeometry(); b.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); b.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); b.setIndex(idx); b.computeVertexNormals(); const m=new THREE.Mesh(b,honey); m.castShadow=true; m.userData=t; g.add(m); pickables.push(m);
        for(const s of [-1,1]) for(const o of [0,.022]) P2([0,.33,.66,1].map(f=>{ const p=bk(s,f); return [p[0]+s*o,p[1]-(f?0:.03),p[2]+.004]; }),.011);
        // 扶手：從靠背側邊彎出來，往前接到椅圈
        for(const s of [-1,1]) P2([[s*.16,SY+.02,.17],[s*.19,.6,.12],[s*.235,.635,.03],[s*.285,.61,-.02]],.011); }
      // 圓座：編面加三圈藤
      { const c=new THREE.Mesh(new THREE.CircleGeometry(SR-.01,32),honey); c.geometry.attributes.uv.array.forEach((v,i,a)=>{ a[i]=v*1.55; }); c.rotation.x=-Math.PI/2; c.position.y=SY+.006; c.castShadow=c.receiveShadow=true; c.userData=t; g.add(c); pickables.push(c); for(const [r,y,q] of [[SR,SY,.014],[SR+.012,SY-.026,.014],[SR,SY-.052,.013]]){ const m=new THREE.Mesh(new THREE.TorusGeometry(r,q,8,40),cane); m.rotation.x=Math.PI/2; m.position.y=y; m.castShadow=true; g.add(m); } }
      // 前腳內側的拱、後腳、交叉腳撐、纏藤
      P2([[-.225,0,-.2],[-.225,.27,-.19],[-.19,.37,-.19],[0,.4,-.225],[.19,.37,-.19],[.225,.27,-.19],[.225,0,-.2]],.0115); for(const s of [-1,1]) P2([[s*.15,SY-.05,.17],[s*.17,.2,.2],[s*.2,0,.235]],.015);
      P2([[-.235,.16,-.185],[0,.2,.01],[.175,.2,.2]],.011); P2([[.235,.16,-.185],[0,.215,.01],[-.175,.2,.2]],.011);
      for(const [a,b,c] of [[-.24,.16,-.185],[.24,.16,-.185],[-.175,.2,.2],[.175,.2,.2]]){ const m=new THREE.Mesh(new THREE.CylinderGeometry(.021,.021,.032,10),tie); m.position.set(a,b,c); g.add(m); }
      SEATS[si].ap={x:x-Math.sin(yaw)*.75,z:z-Math.cos(yaw)*.75}; OB(x-.31,x+.31,z-.31,z+.31); };
    (tub)(17.6,5.4,-Math.PI/2); table(17.6,6.22); }

  /* ---------- 來哥's round ---------- */
  // 二進院子歸來哥照護：觀音座、盆景、金桔、錦鯉、樹與草一處處走；都站在石板上，不踩草地
  { const Q=(x,z)=>({x,z}); OB(17.35,18.8,10.85,13.0);      // 池角的花境，不抄近路穿過去
    NP.garden.x=17.0; NP.garden.z=10.05;
    TASKS.拂塵={spots:[Q(19.98,7.3)],act:'prep',dur:60000,face:Q(21.2,7.3)};
    TASKS.石階={by:{shui:Q(16.62,10.12),cai:Q(17.36,10.12)},act:'idle',still:true,dur:60000,face:Q(16.9,13.4)};      // 來哥傍晚站在池邊看魚，still：有人經過不轉身、不踏步，只轉頭（作息裡只排他一個人；石板上沒有椅子，不能用 'sit'）
    TASKS.餵魚={spots:[()=>NP.garden,Q(-4.71,20.52)],act:'prep',dur:30000};
    TASKS.散步園子={spots:[Q(20.6,9.8),Q(17.2,9.9),Q(10,9.8),Q(.4,9.8),Q(-4.71,20.52),Q(19.6,12.6),Q(19.75,7.3),Q(19.5,5.6),Q(22.9,9.8),Q(36.2,9.8),Q(5.5,9.8)],act:'idle',dur:18000}; }
  NP.gardenRound=[
    {p:{x:19.98,z:7.3},f:{x:21.2,z:7.3},act:'prep',k:'guanyin',dur:20000},   // 觀音座：撿落葉、擦石座
    {p:{x:19.8,z:5.3},f:{x:20.62,z:4.72},act:'prune',k:'penjing'},           // 東廂門前的一對盆景
    {p:{x:19.25,z:6.9},f:{x:18.5,z:7.12},act:'prune',k:'jinju'},             // 金桔
    {p:{x:18.5,z:9.5},f:{x:18.0,z:8.1},act:'water',k:'yard'},                // 龍眼樹下的蕨
    {p:{x:16.35,z:9.5},f:{x:16.35,z:8.75},act:'prune',k:'penjing'},          // 南廳前的三盆
    {p:{x:14.9,z:10.05},f:{x:14.5,z:11.0},act:'water'},                      // 南廳門邊
    {p:{x:17.0,z:10.1},f:{x:16.6,z:13.2},act:'prep',k:'bloom'},              // 看魚
    {p:{x:19.35,z:12.5},f:{x:18.68,z:12.65},act:'prune',k:'penjing'},        // 池邊的盆景
    {p:{x:19.85,z:13.9},f:{x:20.68,z:14.0},act:'water'},                     // 竹旁的盆景
    {p:{x:19.9,z:11.5},f:{x:21.45,z:11.65},act:'prune',k:'penjing'},         // 石座上的老樹
    {p:{x:22.5,z:9.5},f:{x:22.55,z:8.42},act:'water',k:'yard'},              // 蘇鐵
    {p:{x:24.2,z:10.05},f:{x:24.5,z:12.3},act:'water'}];
  window.__GARDEN={POOL,LIMBS};

  /* ---------- click texts (the back office can override them: texts › vg*) ---------- */
  for(const [key,title,body] of [
    ['vgpool','假山水池','南廳和西廂牆角一彎池水，岸是一圈疊起來的石灰石。池裡照越南的假山水立三座石山，像海上的島：水從主峰半腰沿著石壁滑下來，一株小榕樹抱著石頭長。池裡七尾錦鯉，點水面撒一把飼料。'],
    ['vgzhenbai','真柏','石座上的長方大盆，一株老真柏蹲在裡面，活的樹皮和白色的枯幹扭在一起往上長。'],
    ['vgquemei','雀梅','一盆雀梅，老幹橫出，小葉密密的。'],
    ['vgjiuli','九里香','一盆九里香，夏秋開白花，香氣淡淡的。'],
    ['vglangyu','榔榆','一盆榔榆，幹直，枝條細。'],
    ['vgjimu','檵木','紅花檵木，葉子是紫紅的，春天開桃紅的細花。'],
    ['vgfujiancha','福建茶','一盆福建茶，葉子深綠發亮，常年開小白花。'],
    ['vgsit','在池邊看錦鯉','在池邊坐下，看錦鯉。'],
    ['vgfeed','撒飼料','撒了一把飼料，錦鯉都游過來了。'],
    ['vgbamboo','疏竹','牆角幾竿疏竹，竿子高低錯開，葉子一小簇一小簇往下垂。風大的時候沙沙響。'],
    ['vgfeedfar','撒飼料','走近池邊才撒得到。'],
    ['vgkoi1','紅白','白底上幾塊朱紅，錦鯉裡最基本也最耐看的一種。'],
    ['vgkoi2','大正三色','白底紅斑，背上再點幾點墨，頭上沒有黑。'],
    ['vgkoi3','昭和三色','黑底上有紅有白，墨色一直到頭上。'],
    ['vgkoi4','山吹黃金','一身金黃，鱗片有金屬的光。'],
    ['vgkoi5','橙','橘紅色，最貪吃，撒飼料總是第一個到。'],
    ['vgkoi6','白金','通身銀白，水底光一照特別亮。'],
    ['vgkoi7','淺黃','背上藍灰的鱗像一張網，肚子兩側帶紅。'],
    ['vgyangtao','楊桃','南廳前一株楊桃，枝葉遮著石板路和半個池子。'],
    ['vgrattan','在藤椅上坐著','在石板小坪的藤椅上坐下，看院子。'],
    ['vgjinju','金桔','一盆金桔，修成圓圓的樹冠，冬天結滿橘黃的果，過年最好看。'],
    ['vghuangmei','黃梅','越南人過年要擺的黃梅，東廂門前一對，牆邊還有幾盆。一、二月開滿黃花，其他時候只有葉子。'],
    ['vgshiliu','石榴','一盆老樁石榴，初夏開橘紅的花，秋天結果。'],
    ['vgguanyin','觀音','芒果樹下一尊觀音，站在八角蓮花石座上，背後一叢觀音棕竹。來哥每天清早來撿落葉、擦石座。'],
    ['vgmango','芒果','一株老芒果，樹冠伸到石板路上。底下陰涼，觀音就在樹下。'],
    ['vglongan','龍眼','石板路旁的龍眼樹，樹杈上附著一叢山蘇。'],
    ['vgcay','蓮霧','過廳前的蓮霧，和對面的芒果接成一片蔭。'],
    ['vgyulan','玉蘭','牆角一株玉蘭，瘦高，樹梢過了屋簷。'],
    ['vgmit','波羅蜜','西側牆角的波羅蜜，越南人叫 mít，果實直接長在樹幹上。'],
    ['vgsu','雞蛋花','一株老雞蛋花，枝幹分了好幾次叉，越南人叫 sứ，廟裡和老宅院常種。'],
    ['vgyou','清茶柚','順化的老宅院最常種的柚子，越南人叫 thanh trà，秋天到冬天枝上掛著黃綠的果。'],
    ['vgcau','檳榔','南廳門兩邊一對檳榔，幹又細又直，一圈圈是落葉留下的痕跡。越南人家門前常種。'],
    ['vgtreefern','筆筒樹','樹一樣高的蕨，長在大樹的蔭下，頂上一輪大羽葉。'],
    ['vgsutie','蘇鐵','一株老蘇鐵，粗短的幹上全是葉痕，頂上一輪硬挺的羽葉。'],
    ['vghanxiao','含笑','池邊一株含笑，葉子油亮。花開的時候有香蕉的甜味。'],
    ['vggui','桂花','桂花，牆邊一株高的，南廳前一盆小的。'],
    ['vglongchuan','龍船花','龍船花修成的圓球，來哥每個月剪一次。'],
    ['vgjar','水缸','接雨水的大陶缸，來哥澆花就從這裡舀。'],
    ['vglantern','陶燈','池邊一盞陶燈，天黑了自己亮。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
  await __part(0.92);
  /* ---------- 貼牆：長到牆外的枝葉沿著牆面收住，不穿進南廳、過廳和兩邊的房間（屋簷以下才收，高過屋頂的樹冠不動） ---------- */
  { const X0=14.14, X1=25.06, Z0=4.32, Z1=15.28, v=V3(), inv=new THREE.Matrix4(), on=(a,lo,hi)=>a<lo&&a>lo-1.6?lo+(a-lo)*.02:a>hi&&a<hi+1.6?hi+(a-hi)*.02:a;
    for(const c of scene.children) if(!BEFORE.has(c)) c.traverse(o=>{ if(!o.isMesh||o.isInstancedMesh||!o.geometry.attributes.position) return; o.updateWorldMatrix(true,false);
      let g=null, a=o.geometry.attributes.position; const lo=o.material.alphaTest>0?-1:.1; for(let i=0;i<a.count;i++){ v.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld); if(v.y<lo||v.y>3) continue; const x=on(v.x,X0,X1), z=on(v.z,Z0,Z1); if(x===v.x&&z===v.z) continue;
        if(!g){ g=o.geometry=o.geometry.clone(); a=g.attributes.position; inv.copy(o.matrixWorld).invert(); } v.set(x,v.y,z).applyMatrix4(inv); a.setXYZ(i,v.x,v.y,v.z); }
      if(g) g.computeBoundingSphere(); }); }
})();
// {% endraw %}

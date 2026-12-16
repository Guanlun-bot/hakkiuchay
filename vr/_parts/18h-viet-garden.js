// {% raw %}
/* ================= 第二進院子：庭院 =================
   阿荷說起南定老家的院子，水生照著做；植物只有水生照顧。
   西北角（南廳與西廂牆角）洗石子大方池：假山與石上的植物、兩疊小瀑布、七尾錦鯉、池邊可坐、點水面撒飼料。
   東北角磚砌花台種一株榕樹（氣根垂下），地被是蕨。
   靠過廳那一半：兩廂與過廳大門兩側各一座三階的日式層架（樹樁盆景、沙漠玫瑰、小品），兩個牆角接成 L 型。中軸一條石板路。東北角榕樹下石桌石凳喝茶；兩廂明間門邊，靠南廳那側一對蓮花缸、靠過廳那側一張藤編搖椅。水池邊不放東西。
   留空：中軸（過廳門到南廳門）、兩廂明間門前的橫向通道（x 18.6–22.0，集合點名排在 x 21.0）、院子中間。
   點每一樣東西看說明（texts 的 vg*）。會動或會變的東西（魚、花、夜燈）要放進 ZL_DYN，不然會被 optimizeScene 合併凍住。 */
(function(){
  const M=(c,r=.85,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const add=(mesh,x,y,z,tag,p=scene)=>{ mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; if(tag){ mesh.userData=tag; pickables.push(mesh); } p.add(mesh); return mesh; };
  const cyl=(r1,r2,h,m,x,y,z,tag,p=scene,seg=14)=>add(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m),x,y,z,tag,p);
  const bx=(w,h,d,m,x,y,z,tag,p=scene)=>add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),x,y,z,tag,p);
  const lathe=(pts,m,x,y,z,tag,p=scene,seg=24)=>add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg),m),x,y,z,tag,p);
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const month=()=>Number(new Date().toLocaleString('en-US',{timeZone:'Asia/Taipei',month:'numeric'}));
  const lumpy=(g,a0,a1)=>{ const a=g.attributes.position, K=new Map(); for(let i=0;i<a.count;i++){ const key=a.getX(i).toFixed(3)+','+a.getY(i).toFixed(3)+','+a.getZ(i).toFixed(3); if(!K.has(key)) K.set(key,a0+rnd()*(a1-a0)); const k=K.get(key); a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k); } g.computeVertexNormals(); return g; };
  const BED_Y=.17;   // soil level of the low brick beds
  const TAG={}; const tag=k=>TAG[k]||(TAG[k]={type:k});

  /* ---------- textures ---------- */
  const pebbleTex=ctex(512,512,(g,w,h)=>{ g.fillStyle='#6f6a60'; g.fillRect(0,0,w,h); const R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(91);
    for(let k=0;k<2600;k++){ const x=R()*w, y=R()*h, c=R(); g.fillStyle=c<.45?`rgb(${185+R()*30},${180+R()*28},${170+R()*25})`:c<.8?`rgb(${120+R()*20},${118+R()*18},${110+R()*15})`:`rgb(${60+R()*15},${60+R()*15},${58+R()*12})`;
      g.beginPath(); g.ellipse(x,y,3+R()*4,2+R()*2.5,R()*3.14,0,Math.PI*2); g.fill(); }
    g.strokeStyle='#4e4a44'; g.lineWidth=5; g.strokeRect(2,2,w-4,h-4); g.beginPath(); g.moveTo(w/2,0); g.lineTo(w,h/2); g.lineTo(w/2,h); g.lineTo(0,h/2); g.closePath(); g.stroke(); });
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
  const soilM=M(0x3e2f22,1), stoneM=M(0x8d877d,.95), stoneLt=M(0xa9a397,.9), woodStand=M(0x4a2a1a,.45), woodStandD=M(0x2e1a10,.5);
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
  const mossTop=M(0x55703a,1); const bonsaiPot=(x,y,z,m,t,w=.46,d=.32,h=.14)=>{ bx(w,h,d,m,x,y+h/2,z,t); bx(w+.03,.02,d+.03,m,x,y+h,z); bx(w-.04,.015,d-.04,soilM,x,y+h+.01,z);
    for(let k=0;k<3;k++){ const mm=new THREE.Mesh(new THREE.SphereGeometry(.06+rnd()*.04,7,4),mossTop); mm.scale.set(1.4,.25,1); mm.position.set(x+(rnd()-.5)*w*.6,y+h+.018,z+(rnd()-.5)*d*.5); scene.add(mm); } return y+h+.01; };
  const basin=(x,z,m,t,r=.3,h=.16,y=0)=>{ lathe([[0,0],[r*.75,0],[r,h*.7],[r*1.05,h],[0,h]],m,x,y,z,t); cyl(r*.95,r*.95,.015,soilM,x,y+h-.01,z); return y+h; };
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
  function lowPlant(kind,x,z,t,pm){ const top=pm?basin(x,z,pm,t,kind==='lotus'?.34:.3,kind==='lotus'?.2:.16):BED_Y; const g=group(x,top,z,rnd()*6);
    if(kind==='orchid'){ for(let i=0;i<14;i++){ const l=new THREE.Mesh(new THREE.PlaneGeometry(.025,.42),leafM(0x2e5a26,i%3)); l.geometry.translate(0,.21,0); l.rotation.set(-.35-rnd()*.5,i*.45,0); l.material.side=THREE.DoubleSide; g.add(l); }
      blossoms([[.05,.42,0],[.07,.46,.02],[.09,.48,-.01],[-.06,.4,.04]],0xe9e2b8,.022,m=>m===1||m===2,g); }
    else if(kind==='lotus'){ const w=new THREE.Mesh(new THREE.CircleGeometry(.3,18),M(0x2b4438,.06,{metalness:.15})); w.rotation.x=-Math.PI/2; w.position.y=-.03; g.add(w);
      for(const [a,r] of [[0,.16],[2,.12],[4,.18]]){ const p=new THREE.Mesh(new THREE.CircleGeometry(.08,12,.3,Math.PI*2-.3),M(0x3d6b2f,.6,{side:THREE.DoubleSide})); p.rotation.x=-Math.PI/2; p.position.set(Math.cos(a)*r,-.02,Math.sin(a)*r); g.add(p); }
      for(const [a,h] of [[1,.35],[3.2,.25]]){ const s=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,h,4),M(0x4a6a2a,.7)); s.position.set(Math.cos(a)*.1,h/2-.02,Math.sin(a)*.1); g.add(s); const lf=new THREE.Mesh(new THREE.CircleGeometry(.1,14),M(0x3d6b2f,.6,{side:THREE.DoubleSide})); lf.rotation.x=-Math.PI/2+.25; lf.position.set(Math.cos(a)*.1,h-.02,Math.sin(a)*.1); g.add(lf); }
      blossoms([[-.05,.3,.08]],0xf0b0c4,.05,m=>m>=5&&m<=9,g,'fruit'); }
    else if(kind==='wenzhu'){ for(let i=0;i<5;i++){ const f=new THREE.Mesh(new THREE.PlaneGeometry(.3,.12),fernM); f.rotation.set(-Math.PI/2+.1,i*1.3,0); f.position.set((rnd()-.5)*.1,.15+i*.08,(rnd()-.5)*.1); g.add(f); } const st=new THREE.Mesh(new THREE.CylinderGeometry(.004,.006,.5,4),M(0x3a5a26,.7)); st.position.y=.25; g.add(st); }
    else { const P={azalea:[0x2f5427,0xd85a8c,m=>m>=2&&m<=4,.02],jasmine:[0x3d6a2c,0xfbf8ee,m=>m>=5&&m<=10,.016],ixora:[0x2c5226,0xd8322a,m=>m>=5&&m<=11,.018],
        chrys:[0x4a6a34,0xf0c02a,m=>m>=10&&m<=12,.026],aglaonema:[0x3f6e3a,0,null,0]}[kind];
      const pads=kind==='aglaonema'?[[0,.18,0,.3]]:[[0,.14,0,.32],[.08,.24,.04,.22],[-.08,.22,-.03,.2]];
      if(kind==='aglaonema') for(let i=0;i<9;i++){ const l=new THREE.Mesh(new THREE.CircleGeometry(.09,10),leafM(P[0],i%3)); l.scale.set(.5,1.4,1); l.material.side=THREE.DoubleSide; l.position.set(Math.cos(i*.7)*.08,.22+rnd()*.08,Math.sin(i*.7)*.08); l.rotation.set(-.7-rnd()*.4,i*.7,0); g.add(l); }
      else for(const [px,py,pz,s] of pads) pad(px,py,pz,s,P[0],g,t,10,.65);
      if(P[1]) blossoms(scatter(pads,kind==='chrys'?30:40,.04),P[1],P[3],P[2],g,kind==='chrys'?'bract':'flat'); }
    if(pm) OB(x-.32,x+.32,z-.32,z+.32); }

  // a tall tree in a big jar
  function tallPot(sp,x,z,rot,t,pm=POT.brown){ const h=jar(x,z,pm,t); oldTree(SP[sp],group(x,h,z,rot),t); OB(x-.44,x+.44,z-.44,z+.44); }
  // a 樹樁 bonsai on a wooden stand
  function standPot(sp,x,z,rot,t,pm=POT.blue){ const h=stand(x,z,t); const top=bonsaiPot(x,h,z,pm,t); oldTree(SP[sp],group(x,top,z,rot),t); OB(x-.27,x+.27,z-.23,z+.23); }
  // a cycad (蘇鐵) in a jar
  function cycad(x,z,t){ const h=jar(x,z,POT.cream,t,.38,.5); const g=group(x,h,z,0); limb([[0,0,0],[.02,.25,0],[0,.45,0]],.16,.12,barkM,g,10);
    for(let i=0;i<14;i++){ const f=new THREE.Mesh(new THREE.PlaneGeometry(1.0,.26),cycadM); f.geometry.translate(.5,0,0); const pa=f.geometry.attributes.position; for(let k=0;k<pa.count;k++){ const u=pa.getX(k); pa.setY(k,pa.getY(k)+.18*u-.32*u*u); } f.geometry.computeVertexNormals();
      f.position.y=.47; f.rotation.order='YZX'; f.rotation.y=i*.45; f.rotation.z=.35+(i%2)*.25; f.rotation.x=Math.PI/2; g.add(f); }
    OB(x-.42,x+.42,z-.42,z+.42); }

  const frondTex=ctex(256,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#4f7a34'; g.lineWidth=3; g.beginPath(); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke();
    for(let i=4;i<w-4;i+=5){ const l=(1-Math.abs(i/w-.45)*1.3)*h*.48; g.strokeStyle=i%10?'#5c8b3c':'#4a7330'; g.lineWidth=2.2; g.beginPath(); g.moveTo(i,h/2); g.lineTo(i+12,h/2-l); g.moveTo(i,h/2); g.lineTo(i+12,h/2+l); g.stroke(); } });
  const frondM=new THREE.MeshStandardMaterial({map:frondTex,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.8});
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
  const pick=(m,t)=>{ if(t){ m.userData=t; pickables.push(m); } return m; };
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
  function foliage(kind,x,z,t,pm=POT.brown,r=.4,h=.5){ const top=pm?jar(x,z,pm,t,r,h):BED_Y+.02, g=group(x,top-.02,z,rnd()*6), S=F[kind], mat=leafMat(S.tex);
    if(S.stem) limb([[0,0,0],[.02,S.stem*.5,0],[0,S.stem,0]],.025,.02,barkM,g,5);
    for(let i=0;i<S.n;i++){ const len=S.len[0]+rnd()*(S.len[1]-S.len[0]), tilt=S.tilt[0]+rnd()*(S.tilt[1]-S.tilt[0]); pick(bigLeaf(g,mat,S.w*(.8+rnd()*.35),S.l*(.8+rnd()*.35),len,i*2.39+rnd()*.3,tilt,S.stem||0,S.curl),t); }
    if(kind==='strelitzia') blossoms([[.15,1.05,.05],[-.12,.95,-.08]],0xf07a1a,.05,MO.always,g,'bract');
    if(pm) OB(x-r-.05,x+r+.05,z-r-.05,z+r+.05); }
  // banana: a pseudo-stem and long tattered leaves arching out from the top
  function banana(x,z,t,pm=POT.brown){ const top=pm?jar(x,z,pm,t,.45,.55):BED_Y+.02, g=group(x,top-.02,z,rnd()*6), mat=leafMat('banana');
    limb([[0,0,0],[.03,.9,0],[0,1.8,0]],.13,.09,M(0x6f7a44,.8),g,10);
    for(let i=0;i<9;i++) pick(bigLeaf(g,mat,.5,1.7+rnd()*.5,.25,i*.9+rnd()*.3,.5+rnd()*.7,1.7,.35),t);
    if(pm) OB(x-.47,x+.47,z-.47,z+.47); }
  // palm clump (散尾葵) and lady palm (觀音棕竹)
  function palmClump(x,z,t,pm=POT.celadon){ const top=pm?jar(x,z,pm,t,.42,.55):BED_Y+.02, g=group(x,top-.02,z,rnd()*6);
    for(let i=0;i<9;i++){ const a=i*.7, h=1.5+rnd()*1.0, ox=Math.cos(a)*.12, oz=Math.sin(a)*.12; limb([[ox,0,oz],[ox*1.6,h*.5,oz*1.6],[ox*2.4,h,oz*2.4]],.028,.02,M(0xb8a85a,.7),g,6);
      for(let k=0;k<3;k++){ const f=new THREE.Mesh(frondGeo,frondM); f.scale.setScalar(.8); f.position.set(ox*2.4,h,oz*2.4); f.rotation.order='YXZ'; f.rotation.y=a+k*2.1+rnd()*.5; f.rotation.z=.2+rnd()*.3; g.add(f); f.castShadow=true; } }
    if(pm) OB(x-.44,x+.44,z-.44,z+.44); }
  function rhapis(x,z,t,pm=POT.blue){ const top=pm?jar(x,z,pm,t,.32,.45):BED_Y+.02, g=group(x,top-.02,z,rnd()*6), mat=leafMat('fan');
    for(let i=0;i<13;i++){ const a=i*.5, h=.9+rnd()*.9, ox=Math.cos(a)*.09, oz=Math.sin(a)*.08; limb([[ox,0,oz],[ox*1.3,h*.5,oz*1.3],[ox*1.8,h,oz*1.8]],.012,.009,M(0x3f3a2a,.9),g,5);
      for(let k=0;k<3;k++){ const m=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),mat); m.position.set(ox*1.8,h-.05-k*.25,oz*1.8); m.rotation.set(-.9-rnd()*.4,a+k*2.5,0); g.add(m); m.castShadow=true; } }
    if(pm) OB(x-.34,x+.34,z-.34,z+.34); }
  // Boston fern in a basin
  function nephrolepis(x,z,t,pm=POT.cream){ const top=pm?basin(x,z,pm,t,.3,.18):BED_Y, g=group(x,top,z,0);
    for(let i=0;i<22;i++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.14,.5),fernM); pl.geometry.translate(0,.25,0); const pa=pl.geometry.attributes.position; for(let k=0;k<pa.count;k++){ const v=pa.getY(k)/.5; pa.setZ(k,-.3*v*v); } pl.geometry.computeVertexNormals();
      pl.rotation.order='YXZ'; pl.rotation.y=i*.29*6.28/1.8; pl.rotation.x=-(.2+rnd()*.7); g.add(pl); }
    if(pm) OB(x-.32,x+.32,z-.32,z+.32); }

  /* =============== 西北角：洗石子大方池、假山、錦鯉 =============== */
  /* 一個大的洗石子方池（3.6 × 3.6 公尺），池邊做寬（38 公分），前邊和東邊可以坐。山在池子正中間，四周一圈水給錦鯉游：
     主峰在後、次峰配峰扶持、前山低平、水裡幾塊磯石；峰頂不種樹，松、真柏、雀榆長在山腰崖邊；主峰與次峰之間三疊瀑布，有水花、漣漪、流水聲。
     七尾錦鯉：走近會來討食、撒飼料搶食、跑過去會受驚、點一尾看品種。入夜：暗燈照山、照瀑布，水底柔光。 */
  const POOL={x0:14.65,x1:18.25,z0:11.55,z1:15.15, wy:.36, rim:.38, h:.45};
  { const P=POOL, cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, R=P.rim, H=P.h, t=tag('vgpool'), feedT={type:'koi'};
    const washTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#8a8780'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(33);
      for(let k=0;k<1500;k++){ const c=Rr(); g.fillStyle=c<.35?`rgb(${165+Rr()*20},${161+Rr()*18},${152+Rr()*16})`:c<.7?`rgb(${96+Rr()*18},${93+Rr()*16},${88+Rr()*14})`:c<.85?`rgb(${150+Rr()*20},${120+Rr()*15},${95+Rr()*12})`:`rgb(${120+Rr()*15},${118+Rr()*15},${112+Rr()*12})`;
        g.beginPath(); g.ellipse(Rr()*w,Rr()*h,1+Rr()*1.8,.8+Rr()*1.4,Rr()*3,0,Math.PI*2); g.fill(); } });
    const wash=std(washTex,2,2,{roughness:.9}), washTop=std(washTex,4,1,{roughness:.85});
    const pebTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#3a3d36'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(71);
      for(let k=0;k<900;k++){ const v=Rr(); g.fillStyle=`rgb(${80+v*70},${78+v*66},${70+v*60})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,3+Rr()*5,2+Rr()*4,Rr()*3,0,Math.PI*2); g.fill(); } });
    // the basin: four wide walls (the seat), the floor of pebbles, clear water
    bx(W,H,R,wash,cx,H/2,P.z0+R/2,feedT); bx(W,H,R,wash,cx,H/2,P.z1-R/2,t); bx(R,H,D-2*R,wash,P.x0+R/2,H/2,cz,t); bx(R,H,D-2*R,wash,P.x1-R/2,H/2,cz,feedT);
    bx(W+.04,.03,R+.04,washTop,cx,H+.015,P.z0+R/2,feedT); bx(W+.04,.03,R+.04,washTop,cx,H+.015,P.z1-R/2); bx(R+.04,.03,D,washTop,P.x0+R/2,H+.015,cz); bx(R+.04,.03,D,washTop,P.x1-R/2,H+.015,cz,feedT);
    bx(W-2*R,.03,D-2*R,std(pebTex,3,3,{roughness:1}),cx,.05,cz);
    const water=new THREE.Mesh(new THREE.PlaneGeometry(W-2*R,D-2*R),new THREE.MeshStandardMaterial({color:0x4d6d62,roughness:.05,metalness:.1,transparent:true,opacity:.5,depthWrite:false}));
    water.rotation.x=-Math.PI/2; water.castShadow=false; water.userData=feedT; water.position.set(cx,P.wy,cz); scene.add(water); pickables.push(water);
    /* ---- 池中一座山：照中國山水的章法，主峰在後（靠西廂牆那側、偏南廳），次峰、配峰左右扶持，前山低平，再前面水裡兩三塊磯石；
       峰頂不種樹，松樹、真柏、雀榆都長在山腰和崖邊，一株懸崖松探出水面；後面的樹葉色淡一點，拉出遠近。
       主峰與次峰之間的山坳出水，三疊瀑布落進前面的水裡。 */
    const IS={x:16.42,z:13.45,rx:.8,rz:.64};           // the island (an ellipse); the koi keep out of it
    const inIsland=(x,z,m=0)=>((x-IS.x)/(IS.rx+m))**2+((z-IS.z)/(IS.rz+m))**2<1;
    const cunTex=ctex(256,512,(g,w,h)=>{ g.fillStyle='#a19d94'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(57);
      for(let k=0;k<150;k++){ const x=Rr()*w, y=Rr()*h, l=30+Rr()*120, dark=Rr()<.62; g.strokeStyle=dark?`rgba(70,68,62,${.15+Rr()*.3})`:`rgba(214,210,200,${.25+Rr()*.3})`; g.lineWidth=1+Rr()*(dark?3:2.5);
        g.beginPath(); g.moveTo(x,y); g.lineTo(x+(Rr()-.5)*14,y+l*.5); g.lineTo(x+(Rr()-.5)*20,y+l); g.stroke(); }
      for(let k=0;k<300;k++){ g.fillStyle=`rgba(${Rr()<.5?'90,104,66':'84,82,76'},${.1+Rr()*.2})`; g.fillRect(Rr()*w,Rr()*h,2+Rr()*4,2+Rr()*4); } });
    const rockM=std(cunTex,1,1,{roughness:.95}), rockD=std(cunTex,1,1,{roughness:.95,color:0xcac6be}), rockL=std(cunTex,1,1,{roughness:.9,color:0xdedad2});
    const rock=(r,sx,sy,sz,x,y,z,m=rockM,ry)=>{ const o=add(new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),.72,1.2),m),x,y,z,t); o.scale.set(sx,sy,sz); o.rotation.y=ry??rnd()*6; o.castShadow=true; return o; };
    // a peak: stacked, tapering, leaning slabs, with ledges that step out (the 層次), returns the ledge points for plants
    const peak=(x,z,H,r,lean,m)=>{ const ledges=[]; let y=P.wy-.05, px=x, pz=z, rr=r;
      while(y<P.wy+H-.05){ const seg=Math.min(.42,P.wy+H-y); rock(rr,1.05,seg/rr*.62,.85,px,y+seg*.5,pz,m); 
        if(rnd()<.85){ const a=rnd()*6.28, lx=px+Math.cos(a)*rr*.85, lz=pz+Math.sin(a)*rr*.7; rock(rr*.55,1.5,.28,1.2,lx,y+seg*.55,lz,rockD); ledges.push([lx,y+seg*.55+rr*.12,lz,a]); }
        y+=seg*.82; px+=lean[0]*seg; pz+=lean[1]*seg; rr*=.8; }
      return {top:[px,y,pz],ledges}; };
    // the base: the island's shore of low flat stones all round
    for(let i=0;i<14;i++){ const a=i/14*6.28+rnd()*.2, x=IS.x+Math.cos(a)*IS.rx*.82, z=IS.z+Math.sin(a)*IS.rz*.82; rock(.2+rnd()*.08,1.4,.42,1.1,x,P.wy-.04,z,i%2?rockD:rockM); }
    rock(.55,1.35,.45,1.05,IS.x,P.wy-.02,IS.z,rockD);
    const MAIN=peak(16.12,13.68,1.38,.27,[.04,.06],rockM);        // 主峰
    const SEC =peak(16.78,13.78,.95,.23,[.06,.04],rockD);         // 次峰, a little behind and to the right
    const LEFT=peak(15.72,13.42,.66,.2,[-.08,.02],rockM);         // 配峰
    const FRONT=peak(16.92,13.12,.34,.22,[.04,-.02],rockL);       // 前山, low and flat
    rock(.2,1.6,.5,1.2,15.95,P.wy+.12,13.1,rockL); rock(.16,1.3,.9,1,16.08,P.wy+.25,13.2);   // a low spur on the left front
    // 磯石 out in the water
    rock(.14,1.6,.55,1.2,17.42,P.wy-.02,12.42,rockD); rock(.09,1.3,.9,1,17.5,P.wy+.04,12.5);
    rock(.11,1.5,.5,1.3,15.38,P.wy-.02,12.62,rockM); rock(.12,1.4,.6,1.2,15.35,P.wy-.02,14.38,rockD);
    // moss on the ledges and in the hollows (never the peak tops' only green)
    const moss=M(0x56693c,1); const mossAt=(x,y,z,n=4)=>{ for(let i=0;i<n;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(.03+rnd()*.03,7,5),moss); m.scale.y=.35; m.position.set(x+(rnd()-.5)*.14,y+rnd()*.02,z+(rnd()-.5)*.12); scene.add(m); } };
    for(const L of [...MAIN.ledges,...SEC.ledges,...LEFT.ledges,...FRONT.ledges]) mossAt(L[0],L[1],L[2],3);
    // pines: a curving trunk, horizontal branches, flat dark cloud-pads of needles (黑松)
    const pine=(x,y,z,s,rot,shape='up',leaf=0x284526)=>{ const g=group(x,y,z,rot); g.scale.setScalar(s);
      const T={leaf,r0:.07,r1:.022,flare:.12,lumps:13,flat:.34,trunk:null,branches:[],pads:[]};
      if(shape==='cliff'){ T.trunk=[[0,0,0],[.12,.08,0],[.3,.05,.02],[.48,-.06,0],[.62,-.22,.03],[.7,-.38,0]];
        T.branches=[[[[.3,.06,0],[.32,.2,-.12],[.28,.28,-.22]],.025,.01],[[[.5,-.06,0],[.58,.04,.14],[.66,.08,.22]],.022,.009]];
        T.pads=[[.28,.3,-.24,.17],[.68,.1,.24,.16],[.72,-.36,0,.2],[.14,.16,.06,.13]]; }
      else if(shape==='lean'){ T.trunk=[[0,0,0],[.06,.14,0],[.18,.3,.02],[.22,.48,0],[.34,.6,-.02]];
        T.branches=[[[[.15,.26,0],[-.05,.36,.06],[-.2,.36,.1]],.025,.01],[[[.22,.44,0],[.42,.5,-.08],[.55,.48,-.1]],.022,.009]];
        T.pads=[[-.2,.38,.1,.17],[.55,.5,-.1,.16],[.34,.66,-.02,.2],[.12,.5,.08,.13]]; }
      else { T.trunk=[[0,0,0],[-.05,.16,0],[.05,.34,.02],[-.02,.52,0],[.04,.66,0]];
        T.branches=[[[[0,.3,0],[-.24,.36,.04],[-.36,.34,0]],.024,.01],[[[.03,.46,0],[.24,.52,-.04],[.32,.5,0]],.02,.008]];
        T.pads=[[-.36,.36,0,.16],[.32,.52,0,.15],[.02,.72,0,.18],[-.12,.56,.1,.12]]; }
      T.pads=T.pads.map(([a,b,c,d])=>[a,b,c,d*1.35]); oldTree(T,g,t); return g; };
    // a 雀榆 (Chinese elm), lighter, at the back for distance
    const elm=(x,y,z,s,rot)=>{ const g=group(x,y,z,rot); g.scale.setScalar(s); oldTree({leaf:0x667f55,r0:.06,r1:.02,flare:.1,lumps:12,flat:.55,
      trunk:[[0,0,0],[.08,.18,0],[-.02,.36,.03],[.06,.5,0]],branches:[[[[.02,.32,0],[-.2,.42,.02],[-.3,.46,0]],.02,.008]],pads:[[-.3,.48,0,.17],[.08,.6,0,.22],[.22,.48,.05,.14]]},g,t); return g; };
    const ledge=(P,i)=>P.ledges[Math.min(i,P.ledges.length-1)]||[P.top[0],P.top[1]-.2,P.top[2]];
    { const L=ledge(MAIN,1); pine(L[0]-.06,L[1],L[2]-.05,.95,Math.PI*.82,'cliff'); }        // 懸崖松 on the main peak's shoulder, out over the water to the front-left
    { const L=ledge(SEC,0);  pine(L[0]+.04,L[1],L[2],.85,-.3,'lean'); }                      // on the second peak, leaning right
    pine(16.98,P.wy+.3,13.05,.72,.4,'up'); pine(16.74,P.wy+.22,12.98,.52,2.2,'lean');         // 前山 two pines, near and low
    { const L=ledge(LEFT,0); const g=group(L[0],L[1],L[2],.9); g.scale.setScalar(.58); oldTree(SP.zhenbai,g,t); }   // 真柏 with dead wood on the 配峰
    elm(16.95,P.wy+.62,14.02,.75,1.2); elm(15.62,P.wy+.3,13.82,.6,-.6);                     // back layer, paler
    { const L=ledge(MAIN,2); pine(L[0],L[1],L[2],.55,2.6,'lean',0x2f4e2c); }                // a small one high on the main peak, still below its top
    // ferns, saxifrage and sweet flag at the waterline and in the clefts
    const ferns=(x,y,z,s)=>{ const f=group(x,y,z,rnd()*6); f.scale.setScalar(s); for(let k=0;k<4;k++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,.24),fernM); pl.position.y=.08; pl.rotation.set(-.5-rnd()*.5,k*1.6+rnd(),0); f.add(pl); } };
    for(const [x,z,y] of [[15.82,13.18,.08],[16.32,13.0,.1],[17.12,13.34,.12],[15.9,13.86,.3],[16.55,13.4,.5],[17.0,13.62,.3]]) ferns(x,P.wy+y,z,1+rnd()*.4);
    const sax=M(0x3f5f35,.8,{side:THREE.DoubleSide}); for(const [x,z,y] of [[16.2,13.1,.05],[16.95,12.95,.06],[15.6,13.25,.04]]){ const g=group(x,P.wy+y,z,0); for(let k=0;k<6;k++){ const l=new THREE.Mesh(new THREE.CircleGeometry(.016+rnd()*.01,8),sax); l.rotation.x=-.5; l.position.set((rnd()-.5)*.1,.01,(rnd()-.5)*.08); l.rotation.z=rnd()*6; g.add(l); } }
    const flag=M(0x5f8a3a,.7,{side:THREE.DoubleSide}); for(const [x,z] of [[15.75,12.95],[17.2,13.0],[17.45,13.62],[15.62,13.95],[17.48,12.5]]){ const g=group(x,P.wy-.02,z,rnd()*6); for(let k=0;k<11;k++){ const b=new THREE.Mesh(new THREE.PlaneGeometry(.012,.2+rnd()*.12),flag); b.geometry.translate(0,.11,0); b.rotation.set((rnd()-.5)*.5,k*.6,(rnd()-.5)*.5); g.add(b); } }
    // water lilies in the open water round the island
    const padM=M(0x3d6b2f,.6,{side:THREE.DoubleSide}); for(const [x,z,r] of [[17.6,12.15,.09],[15.25,12.2,.08],[17.68,14.4,.075],[15.2,13.5,.07],[17.62,13.3,.065]]){ const m=new THREE.Mesh(new THREE.CircleGeometry(r,14,.3,Math.PI*2-.3),padM); m.rotation.x=-Math.PI/2; m.rotation.z=rnd()*6; add(m,x,P.wy+.004,z); }
    lathe([[0,0],[.025,.01],[.04,.035],[.03,.05]],M(0xf0b8c8,.5),17.6,P.wy+.01,12.15,null,scene,8);

    /* ---- the waterfall: from the col between 主峰 and 次峰, three drops onto ledges and into the pool in front.
       each drop is two sheets of streaked water scrolling at different speeds, a white lip where it breaks over the edge,
       a foamy patch on each ledge, spray (points that fly and fall), a ring of ripples where it hits the pool, and a little mist. */
    const WF={x:16.47,steps:[[P.wy+1.0,13.66],[P.wy+.62,13.5],[P.wy+.3,13.32],[P.wy,13.06]]};
    for(let i=0;i<3;i++){ const [y0,z0]=WF.steps[i], [y1,z1]=WF.steps[i+1]; rock(.12,1.8,.32,1.3,WF.x,y1-.03,(z0+z1)/2+.02,rockD,0);   // the ledge each drop lands on
      rock(.13,.9,(y0-y1)/.13*.55,.9,WF.x-.17,(y0+y1)/2,(z0+z1)/2+.04,rockM); rock(.12,.9,(y0-y1)/.12*.55,.9,WF.x+.17,(y0+y1)/2,(z0+z1)/2+.04,rockD); }   // the cheeks
    const streak=(seed,a)=>{ const tx=ctex(64,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(seed);
      g.fillStyle=`rgba(200,222,226,${a*.35})`; g.fillRect(4,0,w-8,h);
      for(let i=0;i<110;i++){ const x=4+Rr()*(w-8), y=Rr()*h, l=18+Rr()*70; const gr=g.createLinearGradient(0,y,0,y+l); gr.addColorStop(0,'rgba(245,250,250,0)'); gr.addColorStop(.5,`rgba(245,250,250,${a*(.4+Rr()*.6)})`); gr.addColorStop(1,'rgba(245,250,250,0)'); g.fillStyle=gr; g.fillRect(x,y,1+Rr()*2.5,l);
        if(y+l>h){ g.fillRect(x,y-h,1+Rr()*2.5,l); } } }); tx.wrapS=tx.wrapT=THREE.RepeatWrapping; return tx; };
    const falls=[]; const wfMat=(tx,o)=>new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,color:0xe8f3f4});
    for(let i=0;i<3;i++){ const [y0,z0]=WF.steps[i], [y1,z1]=WF.steps[i+1], w=.14+i*.04, len=Math.hypot(y0-y1,(z0-z1)*.3);
      // a slightly bowed sheet: the water leaves the lip, curves out, then drops
      const geo=new THREE.PlaneGeometry(w,len,1,8), a=geo.attributes.position; for(let k=0;k<a.count;k++){ const v=(a.getY(k)+len/2)/len; a.setZ(k,-Math.sin((1-v)*Math.PI*.5)*.05*(1+i*.3)); } geo.computeVertexNormals();
      for(const [seed,sp,o,dz] of [[11+i,1.6+i*.2,.95,0],[29+i,2.4+i*.25,.7,-.008]]){ const tx=streak(seed,1); tx.repeat.set(1,len*2.2); const m=new THREE.Mesh(geo,wfMat(tx,o)); m.position.set(WF.x,(y0+y1)/2,z0-.06+dz); m.rotation.y=Math.PI; m.rotation.x=Math.atan2((z0-z1)*.3,y0-y1)*0; m.renderOrder=3; scene.add(m); ZL_DYN.push(m); falls.push({tx,sp}); }
      const lipM=new THREE.Mesh(new THREE.BoxGeometry(w+.02,.012,.05),new THREE.MeshBasicMaterial({color:0xf4f9f9,transparent:true,opacity:.75,depthWrite:false})); lipM.position.set(WF.x,y0+.004,z0-.04); scene.add(lipM); ZL_DYN.push(lipM);
      // foam on the ledge (or the pool) it lands on
      const foamTx=streak(50+i,.8); foamTx.repeat.set(1,.6); const fm=new THREE.Mesh(new THREE.CircleGeometry(.09+i*.03,16),wfMat(foamTx,.7)); fm.rotation.x=-Math.PI/2; fm.position.set(WF.x,y1+.01,z1-.04); scene.add(fm); ZL_DYN.push(fm); falls.push({tx:foamTx,sp:.5,spin:fm}); }
    // the spray: droplets thrown up where each drop lands
    const SPN=150, sprayG=new THREE.BufferGeometry(), sprayP=new Float32Array(SPN*3), sprayV=new Float32Array(SPN*3), sprayL=new Float32Array(SPN);
    sprayG.setAttribute('position',new THREE.BufferAttribute(sprayP,3));
    const spray=new THREE.Points(sprayG,new THREE.PointsMaterial({color:0xf2f8f8,size:.014,transparent:true,opacity:.75,depthWrite:false})); spray.frustumCulled=false; scene.add(spray); ZL_DYN.push(spray);
    const respawn=k=>{ const s=1+((k*7)%3), [y,z]=WF.steps[s], wdt=.14+(s-1)*.04; sprayP[k*3]=WF.x+(Math.random()-.5)*wdt; sprayP[k*3+1]=y+.01; sprayP[k*3+2]=z-.04+(Math.random()-.5)*.05;
      sprayV[k*3]=(Math.random()-.5)*.35; sprayV[k*3+1]=.25+Math.random()*.45*(s===3?1.2:.8); sprayV[k*3+2]=-.05-Math.random()*.3; sprayL[k]=.3+Math.random()*.5; };
    for(let k=0;k<SPN;k++){ respawn(k); sprayL[k]=Math.random()*.6; }
    const mist=new THREE.Sprite(new THREE.SpriteMaterial({map:ctex(64,64,(g,w,h)=>{ const gr=g.createRadialGradient(32,32,2,32,32,32); gr.addColorStop(0,'rgba(255,255,255,.55)'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); }),transparent:true,depthWrite:false,opacity:.35}));
    mist.scale.set(.45,.3,1); mist.position.set(WF.x,P.wy+.1,13.0); scene.add(mist); ZL_DYN.push(mist);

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
    const outIsland=(x,z,m=.14)=>{ if(!inIsland(x,z,m)) return [x,z]; const a=Math.atan2((z-IS.z)/(IS.rz+m),(x-IS.x)/(IS.rx+m)); return [IS.x+Math.cos(a)*(IS.rx+m+.01),IS.z+Math.sin(a)*(IS.rz+m+.01)]; };
    const clampW=(x,z)=>outIsland(Math.min(IN.x1,Math.max(IN.x0,x)),Math.min(IN.z1,Math.max(IN.z0,z)));
    const ringPt=()=>{ for(;;){ const x=IN.x0+rnd()*(IN.x1-IN.x0), z=IN.z0+rnd()*(IN.z1-IN.z0); if(!inIsland(x,z,.2)) return [x,z]; } };
    const koiTex=(base,spots,seed)=>ctex(128,64,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(seed);
      for(const [c,n,sz] of spots) for(let i=0;i<n;i++){ g.fillStyle=c; g.beginPath(); g.ellipse(10+Rr()*(w-30),h*(.15+Rr()*.5),sz*(.6+Rr()*.8),sz*(.5+Rr()*.6),Rr()*3,0,Math.PI*2); g.fill(); }
      if(base==='#7d8c95'){ g.strokeStyle='rgba(30,40,50,.45)'; for(let x=0;x<w;x+=6){ for(let y=4;y<h*.6;y+=6){ g.beginPath(); g.arc(x+(y%12?3:0),y,3,0,Math.PI); g.stroke(); } } }   // 淺黃's net of scales
      g.fillStyle='rgba(255,255,255,.18)'; g.fillRect(0,h*.75,w,h*.25); });
    const KOI=[['#f4f1ea',[['#d2381e',4,11]]],['#f4f1ea',[['#d2381e',3,10],['#1c1a18',4,5]]],['#1d1b19',[['#d2381e',3,9],['#f1eee6',3,7]]],['#e8b53a',[]],['#e46a1f',[['#f6d6a8',2,6]]],['#dcdad3',[]],['#7d8c95',[['#c8502a',2,8]]]];
    const mouthM=new THREE.MeshStandardMaterial({color:0x3a2622,roughness:.6});
    const fish=KOI.map(([b,s],i)=>{ const g=new THREE.Group(), mat=new THREE.MeshStandardMaterial({map:koiTex(b,s,i*31+7),roughness:.35,metalness:b==='#dcdad3'||b==='#e8b53a'?.35:.05});
      const body=new THREE.Mesh(new THREE.SphereGeometry(.05,16,10),mat); body.scale.set(3.2,.85,1.05); body.userData={type:'koi',fish:i}; g.add(body); pickables.push(body);
      const finM=new THREE.MeshStandardMaterial({color:b==='#1d1b19'?0x2a2826:0xf0e6da,roughness:.5,transparent:true,opacity:.75,side:THREE.DoubleSide});
      const tail=new THREE.Group(); tail.position.x=.15; g.add(tail); const tf=new THREE.Mesh(new THREE.CircleGeometry(.055,12,-.9,1.8),finM); tf.rotation.y=Math.PI/2; tf.rotation.x=Math.PI/2; tf.position.x=.04; tail.add(tf);
      const pecs=[-1,1].map(sd=>{ const pf=new THREE.Mesh(new THREE.CircleGeometry(.03,8,0,1.6),finM); pf.position.set(-.06,-.02,sd*.05); pf.rotation.x=-Math.PI/2; pf.rotation.z=sd>0?Math.PI*.9:-.2; g.add(pf); return pf; });
      const mouth=new THREE.Mesh(new THREE.CylinderGeometry(.011,.013,.012,10,1,true),mouthM); mouth.rotation.z=Math.PI/2; mouth.position.x=-.158; g.add(mouth);
      const sc=.9+((i*37)%5)*.12; g.scale.setScalar(sc); scene.add(g); ZL_DYN.push(g);
      const [x,z]=ringPt(); return {g,tail,mouth,pecs,x,z,h:rnd()*6.28,sp:.12,tx:x,tz:z,y:.2+((i*13)%3)*.03,cy:.22,pitch:0,ph:rnd()*6,pause:0,eat:0,lazy:i===2||i===5,join:i*.7+rnd()*1.2,rip:0}; });
    const FEED={until:0,pellets:[]}; const pelM=M(0x9a6a3a,.8);
    const MOOD={beg:0,begX:0,begZ:0,scare:0,calm:0};
    window.__koiAct=(u,hit)=>{ const p=hit&&hit.point;
      if(u&&u.fish!=null){ const k=VRT['vgkoi'+(u.fish+1)]; const f=fish[u.fish]; f.pause=1.5; toast(k?(k.title+'：'+k.body):'錦鯉',5000); return; }
      if(!p) return; if(Math.hypot(ME.x-p.x,ME.z-p.z)>4){ toast((VRT.vgfeedfar&&VRT.vgfeedfar.body)||'走近池邊才撒得到。'); return; }
      const [fx,fz]=clampW(p.x,p.z); FEED.until=performance.now()+30000;
      for(let i=0;i<12;i++){ const [x,z]=clampW(fx+(rnd()-.5)*.4,fz+(rnd()-.5)*.4); const m=new THREE.Mesh(new THREE.SphereGeometry(.009,5,3),pelM); m.position.set(x,P.wy+.004,z); scene.add(m); FEED.pellets.push({m,vx:0,vz:0}); ripple(x,z,.04,.35,.8); }
      toast((VRT.vgfeed&&VRT.vgfeed.body)||'撒了一把飼料，錦鯉都游過來了。',3000); };
    ACTION_TYPES.add('koi');

    /* ---- the sound of the falling water: made in the browser (filtered noise), louder the closer you stand */
    const SND={g:null,ok:false}; const sndStart=()=>{ if(SND.ok) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const sr=actx.sampleRate, n=sr*4, buf=actx.createBuffer(2,n,sr);
      for(let c=0;c<2;c++){ const d=buf.getChannelData(c); let b0=0,b1=0,b2=0; for(let i=0;i<n;i++){ const w=Math.random()*2-1; b0=.99765*b0+w*.099; b1=.963*b1+w*.2965; b2=.57*b2+w*1.0527; d[i]=(b0+b1+b2+w*.1848)*.12*(1+.25*Math.sin(i/sr*7.3+c)*Math.sin(i/sr*2.1)); } }
      const src=actx.createBufferSource(); src.buffer=buf; src.loop=true; const hp=actx.createBiquadFilter(); hp.type='highpass'; hp.frequency.value=380; const lp=actx.createBiquadFilter(); lp.type='lowpass'; lp.frequency.value=3800; lp.Q.value=.4;
      SND.g=actx.createGain(); SND.g.gain.value=0; src.connect(hp).connect(lp).connect(SND.g).connect(actx.destination); src.start(); SND.ok=true; }catch{} };
    addEventListener('pointerdown',()=>{ if(Math.hypot(ME.x-WF.x,ME.z-13.2)<9) sndStart(); try{ actx&&actx.resume(); }catch{} },true);

    // night: a warm light hidden at the waterline washing up the rocks, one on the falling water, and a soft glow under the water so the koi show
    const up=new THREE.SpotLight(0xffd29a,0,4.5,.75,.6,1.5); up.position.set(17.5,P.wy+.08,12.1); up.target.position.set(16.2,P.wy+1.0,13.6); scene.add(up); scene.add(up.target);
    const up2=new THREE.SpotLight(0xffe2b8,0,3.5,.6,.6,1.5); up2.position.set(15.3,P.wy+.06,12.3); up2.target.position.set(15.9,P.wy+.7,13.5); scene.add(up2); scene.add(up2.target);
    const fallL=new THREE.SpotLight(0xf2f8ff,0,2.5,.4,.5,1.5); fallL.position.set(WF.x+.1,P.wy+.06,12.5); fallL.target.position.set(WF.x,P.wy+.55,13.45); scene.add(fallL); scene.add(fallL.target);
    const under=new THREE.PointLight(0xbfe6dc,0,2.8,1.6); under.position.set(16.45,P.wy-.2,12.4); scene.add(under);
    const glowM=new THREE.MeshBasicMaterial({color:0x9fd2c4,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(W-2*R-.1,D-2*R-.1),glowM); glow.rotation.x=-Math.PI/2; glow.position.set(cx,.08,cz); scene.add(glow); ZL_DYN.push(glow);
    const nightK=()=>SKY_DAY<.35?1:SKY_DAY<.6?(.6-SKY_DAY)/.25:0;

    const poolDist=(x,z)=>Math.hypot(Math.max(P.x0-x,0,x-P.x1),Math.max(P.z0-z,0,z-P.z1));
    let fallRip=0, lastMe={x:ME.x,z:ME.z};
    ZL_ANIM.push(dt=>{ dt=Math.min(dt,.1); const now=performance.now(), k=now/1000;
      const near=poolDist(ME.x,ME.z); if(near>9&&!SND.ok) return;
      // the waterfall
      for(const f of falls){ f.tx.offset.y=(k*f.sp)%1; if(f.spin) f.spin.rotation.z=k*.6; }
      for(let i=0;i<SPN;i++){ sprayL[i]-=dt; if(sprayL[i]<=0||sprayP[i*3+1]<P.wy){ respawn(i); continue; } sprayV[i*3+1]-=2.6*dt; sprayP[i*3]+=sprayV[i*3]*dt; sprayP[i*3+1]+=sprayV[i*3+1]*dt; sprayP[i*3+2]+=sprayV[i*3+2]*dt; }
      sprayG.attributes.position.needsUpdate=true; mist.material.opacity=.25+.1*Math.sin(k*1.3);
      if((fallRip-=dt)<=0){ fallRip=.32+rnd()*.2; ripple(WF.x+(rnd()-.5)*.08,13.0+(rnd()-.5)*.05,.06,.5,1.6); }
      for(const r of RIP){ if(!r.m.visible) continue; r.age+=dt; const q=r.age/r.life; if(q>=1){ r.m.visible=false; continue; } const s=r.size*(.3+q*2.2); r.m.scale.set(s,s,s); r.m.material.opacity=r.a*(1-q)*(1-q); }
      water.material.normalMap.offset.set(k*.012,k*.008);
      // the sound
      if(SND.ok){ const d=Math.hypot(ME.x-WF.x,ME.z-13.2); SND.g.gain.value+=(Math.max(0,Math.min(.5,.5*(1-(d-.6)/7)))**1.5-SND.g.gain.value)*Math.min(1,dt*3); }
      // what the person at the pool is doing
      const sp=Math.hypot(ME.x-lastMe.x,ME.z-lastMe.z)/Math.max(dt,.001); lastMe={x:ME.x,z:ME.z};
      if(near<2.2&&((sp>3.2&&sp<9)||ME.jy>0)&&now>MOOD.scare){ MOOD.scare=now+3800; MOOD.calm=now+9000; for(const f of fish){ const dx=f.x-ME.x, dz=f.z-ME.z, d=Math.hypot(dx,dz)||1; [f.tx,f.tz]=clampW(f.x+dx/d*1.6,f.z+dz/d*1.6); f.pause=0; } }
      const scared=now<MOOD.scare, feeding=FEED.pellets.length>0&&now<FEED.until;
      if(!feeding&&FEED.pellets.length&&now>=FEED.until){ for(const q of FEED.pellets) scene.remove(q.m); FEED.pellets=[]; }
      const begging=!scared&&!feeding&&now>MOOD.calm&&near<1.1&&sp<1.6;
      if(begging){ if(!MOOD.beg) MOOD.beg=now; [MOOD.begX,MOOD.begZ]=clampW(ME.x,ME.z); } else MOOD.beg=0;
      for(const q of FEED.pellets){ q.vx+=(rnd()-.5)*.02*dt; q.vz+=(rnd()-.5)*.02*dt; const [x,z]=clampW(q.m.position.x+q.vx,q.m.position.z+q.vz); q.m.position.x=x; q.m.position.z=z; }
      fish.forEach((f,i)=>{ let surf=false;
        if(scared){ f.cy=.1; }
        else if(feeding){ let best=null, bd=9; for(const q of FEED.pellets){ const d=Math.hypot(q.m.position.x-f.x,q.m.position.z-f.z); if(d<bd){ bd=d; best=q; } }
          if(best){ f.tx=best.m.position.x; f.tz=best.m.position.z; surf=bd<.35; if(bd<.07){ scene.remove(best.m); FEED.pellets.splice(FEED.pellets.indexOf(best),1); ripple(best.m.position.x,best.m.position.z,.07,.55,1.2); f.eat=.5; } } }
        else if(begging&&!f.lazy&&now-MOOD.beg>f.join*1000){ const off=(i-3)*.13; [f.tx,f.tz]=clampW(MOOD.begX+(Math.abs(MOOD.begX-IN.x0)<.05||Math.abs(MOOD.begX-IN.x1)<.05?0:off),MOOD.begZ+(Math.abs(MOOD.begZ-IN.z0)<.05||Math.abs(MOOD.begZ-IN.z1)<.05?0:off)); surf=Math.hypot(f.tx-f.x,f.tz-f.z)<.3; }
        else { f.cy=.2+((i*13)%3)*.03; if(Math.hypot(f.tx-f.x,f.tz-f.z)<.15){ if(f.pause<=0&&rnd()<.3) f.pause=1+rnd()*3; [f.tx,f.tz]=ringPt(); } }
        if(surf) f.cy=P.wy-.04; else if(!scared&&(feeding||begging)) f.cy=.26;
        if(f.pause>0) f.pause-=dt; if(f.eat>0) f.eat-=dt;
        // steer: towards the target, round the island, apart from the others
        let ax=f.tx-f.x, az=f.tz-f.z; const ad=Math.hypot(ax,az)||1; ax/=ad; az/=ad;
        const ix=f.x-IS.x, iz=f.z-IS.z, ie=(ix/(IS.rx+.25))**2+(iz/(IS.rz+.25))**2; if(ie<1.6){ const n=Math.hypot(ix,iz)||1, w=(1.6-ie)*1.4; ax+=ix/n*w; az+=iz/n*w; }
        for(const o of fish){ if(o===f) continue; const dx=f.x-o.x, dz=f.z-o.z, d=Math.hypot(dx,dz); if(d<.16&&d>0){ ax+=dx/d*(.16-d)*6; az+=dz/d*(.16-d)*6; } }
        const want=Math.atan2(az,ax); let dh=want-f.h; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); f.h+=dh*Math.min(1,dt*(scared?4.5:feeding?3.2:1.5));
        const arrived=Math.hypot(f.tx-f.x,f.tz-f.z)<(surf?.06:.1);
        const tsp=scared?.95:f.pause>0?.02:(feeding||begging)?(arrived?.03:.38):.13+.05*Math.sin(f.ph+k/2.3); f.sp+=(tsp-f.sp)*Math.min(1,dt*(scared?4:1.5));
        let nx=f.x+Math.cos(f.h)*f.sp*dt, nz=f.z+Math.sin(f.h)*f.sp*dt; [nx,nz]=outIsland(Math.min(IN.x1+.06,Math.max(IN.x0-.06,nx)),Math.min(IN.z1+.06,Math.max(IN.z0-.06,nz)),.1); f.x=nx; f.z=nz;
        f.y+=(f.cy-f.y)*Math.min(1,dt*(scared?3:1.2)); const tp=surf?.32:0; f.pitch+=(tp-f.pitch)*Math.min(1,dt*2);
        f.ph+=dt*(3+f.sp*22); f.g.position.set(f.x,f.y,f.z); f.g.rotation.set(0,-f.h+Math.PI,-f.pitch); f.tail.rotation.y=Math.sin(f.ph)*(.22+f.sp*1.6);
        for(const [j,pf] of f.pecs.entries()) pf.rotation.y=Math.sin(f.ph*.5+j)*.3;
        // the mouth opens and shuts at the surface, and each gulp leaves a ring
        const gulp=surf&&f.y>P.wy-.07; f.mouth.scale.set(1,gulp?1+.9*Math.max(0,Math.sin(k*7+i)):1,1);
        if(gulp&&(f.rip-=dt)<=0){ f.rip=.6+rnd()*.5; const hx=f.x+Math.cos(f.h)*.14*f.g.scale.x, hz=f.z+Math.sin(f.h)*.14*f.g.scale.x; ripple(hx,hz,.05,.45,1.1); }
      });
      const nk=nightK(); up.intensity=3*nk; up2.intensity=1.6*nk; fallL.intensity=2.2*nk; under.intensity=1.6*nk*(1+.08*Math.sin(now/900)); glowM.opacity=.22*nk; up.visible=up2.visible=fallL.visible=under.visible=nk>0; });
    // sitting on the rim: the front edge and the east edge, facing the water
    if(!SEAT_KIND.poolrim) SEAT_KIND.poolrim={eye:1.08,pitch:-.25,front:false,sink:-.43,label:'小坐',hello:(VRT.vgsit&&VRT.vgsit.body)||'在池邊坐下，看錦鯉。',status:()=>(VRT.vgsit&&VRT.vgsit.title)||'在池邊看錦鯉'};
    for(const x of [15.35,16.45,17.55]){ const si=addSeat(x,P.z0+R/2,Math.PI,'poolrim','池邊'); SEATS[si].ap={x,z:P.z0-.5}; }
    for(const z of [12.55,13.75]){ const si=addSeat(P.x1-R/2,z,Math.PI/2,'poolrim','池邊'); SEATS[si].ap={x:P.x1+.5,z}; }
    OB(P.x0,P.x1,P.z0,P.z1); }

  /* =============== 東北角：磚砌花台，一株榕樹 =============== */
  const PLANTER={x0:14.6,x1:16.95,z0:4.55,z1:6.55};
  { const P=PLANTER, H=.45, T=.2, t=tag('vgrong'), cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, brick=mBrick(1.4,.45), cap=M(0x9a9285,.9);
    bx(W,H,T,brick,cx,H/2,P.z1-T/2,t); bx(T,H,D-2*T,brick,P.x1-T/2,H/2,cz,t); bx(W,H,T,brick,cx,H/2,P.z0+T/2,t); bx(T,H,D-2*T,brick,P.x0+T/2,H/2,cz,t);
    bx(W+.04,.05,T+.06,cap,cx,H+.025,P.z1-T/2); bx(T+.06,.05,D,cap,P.x1-T/2,H+.025,cz); bx(W+.04,.05,T+.06,cap,cx,H+.025,P.z0+T/2); bx(T+.06,.05,D,cap,P.x0+T/2,H+.025,cz);
    bx(W-2*T,.02,D-2*T,soilM,cx,H-.04,cz);
    for(let i=0;i<20;i++){ const f=group(P.x0+T+.1+rnd()*(W-2*T-.2),H-.03,P.z0+T+.1+rnd()*(D-2*T-.2)); f.scale.setScalar(1.6+rnd()*.8);
      for(let k=0;k<4;k++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,.24),fernM); pl.position.y=.08; pl.rotation.set(-.55-rnd()*.4,k*1.6+rnd(),0); f.add(pl); } }
    // the banyan: a thick trunk of fused stems, spreading limbs, aerial roots hanging, a broad low crown
    const g=group(15.75,H-.02,5.55,.4);
    for(const [dx,dz,r] of [[0,0,.2],[.14,.08,.13],[-.12,.1,.12]]) limb([[dx,0,dz],[dx*.7,.8,dz*.7],[dx*.4,1.5,dz*.5],[dx*.2,2.0,0]],r,r*.55,barkM,g,10);
    for(let i=0;i<6;i++){ const a=i*1.05; limb([[0,.12,0],[Math.cos(a)*.3,.03,Math.sin(a)*.3],[Math.cos(a)*.48,-.02,Math.sin(a)*.42]],.1,.03,barkM,g,6); }
    const limbs=[[-1.5,2.35,.3],[1.4,2.5,-.2],[.25,2.65,1.35],[-.5,2.6,-1.25],[1.15,2.4,1.1],[-1.1,2.55,1.0]];
    for(const [x,y,z] of limbs){ limb([[0,1.7,0],[x*.45,y-.15,z*.45],[x,y,z]],.09,.035,barkM,g,7);
      for(let k=0;k<6;k++){ const ox=x*(.35+k*.12), oz=z*(.5+k*.2), oy=y-.1-k*.05, l=.8+rnd()*1.1; limb([[ox,oy,oz],[ox+(rnd()-.5)*.05,oy-l*.5,oz],[ox+(rnd()-.5)*.08,oy-l,oz+(rnd()-.5)*.05]],.012,.006,barkM,g,4); } }
    // two thin tiers of foliage, wide and flat, so light comes through between them
    for(const [x,z] of [[-1.5,.3],[1.4,-.2],[.25,1.35],[-.5,-1.25],[1.15,1.1],[-1.1,1.0],[0,0],[.7,-.9],[-1.2,-.5]]) pad(x,2.55+(Math.abs(x+z)%.3),z,.75,0x2c5428,g,t,14,.32);
    for(const [x,z] of [[-.7,.4],[.6,.2],[0,-.6],[.1,.9],[-.3,-.1]]) pad(x,3.2,z,.65,0x2f5a2a,g,t,12,.3);
    OB(P.x0,P.x1,P.z0,P.z1); }

  /* =============== 靠過廳那一半：日式階梯層架、上方蘭花籃、牆角芭蕉叢；中軸石板路；榕樹下茶座；兩廂門邊藤椅 =============== */
  /* 材質只用三種：灰褐的風化杉木（層架、小几）、灰色的石頭（石板路、石桌石凳、水池、石椅）、紅磚（地面、花台）；藤椅是唯一的蜂蜜色。
     盆子只用素燒的灰褐盆，夾幾個青瓷盆。南廳那半不對稱（水池、榕樹下喝茶），過廳那半對稱（大門兩側層架成對、兩角芭蕉叢）。 */
  const cedar=M(0x7d7064,.85), cedarD=M(0x5f554c,.9), stoneFoot=M(0x77736b,.95);
  const PT={clay:M(0x7a5a46,.85), grey:M(0x6f6a63,.85), cel:POT.celadon};
  // a three-step shelf: `along` is 'x' (against a wing wall, wall at zw, facing +dir) or 'z' (against the 過廳, wall at xw)
  const TIER=[.35,.6,.85], TD=.3;
  function shelf(a0,a1,wall,dir,axis,t){ const L=a1-a0, mid=(a0+a1)/2, P=(along,across,y)=>axis==='x'?[along,y,wall+dir*across]:[wall+dir*across,y,along];
    const B=(w,h,d,m,along,across,y)=>{ const [x,yy,z]=P(along,across,y); return axis==='x'?bx(w,h,d,m,x,yy,z,t):bx(d,h,w,m,x,yy,z,t); };
    TIER.forEach((h,i)=>{ const across=(2-i)*TD+TD/2+.05; B(L,.04,TD-.02,cedar,mid,across,h-.02); B(L,.07,.04,cedarD,mid,across+TD/2-.03,h-.07);
      const posts=Math.max(2,Math.round(L/.9)+1); for(let k=0;k<posts;k++){ const al=a0+.04+k*(L-.08)/(posts-1); B(.06,h-.06,.06,cedarD,al,across,(h-.06)/2+.04); B(.12,.04,.12,stoneFoot,al,across,.02); } });
    const c0=axis==='x'?[Math.min(a0,a1),Math.max(a0,a1),Math.min(wall,wall+dir*(3*TD+.1)),Math.max(wall,wall+dir*(3*TD+.1))]:[Math.min(wall,wall+dir*(3*TD+.1)),Math.max(wall,wall+dir*(3*TD+.1)),Math.min(a0,a1),Math.max(a0,a1)];
    OB(...c0); return (along,tier)=>{ const across=(2-tier)*TD+TD/2+.05; return P(along,across,TIER[tier]); }; }
  // what sits on the shelves
  const shelfPot=(x,y,z,pm,t,w=.38,d=.24,h=.12)=>bonsaiPot(x,y,z,pm,t,w,d,h);
  function onShelf(kind,[x,y,z],rot,t,sc=1){
    if(SP[kind]){ const top=shelfPot(x,y,z,Math.abs(x*7+z*3)%5<1?PT.cel:(Math.abs(x+z)%2<1?PT.clay:PT.grey),t,.36*Math.max(.8,sc),.24,.11); const g=group(x,top,z,rot); g.scale.setScalar(sc); oldTree(SP[kind],g,t); return; }
    if(kind==='adenium'){ const top=shelfPot(x,y,z,PT.clay,t,.3,.3,.1), g=group(x,top,z,rot); g.scale.setScalar(sc);
      lathe([[0,0],[.1,0],[.13,.05],[.11,.14],[.07,.2],[.05,.24],[0,.24]],M(0x8d8270,.7),0,0,0,t,g,14);
      for(const [a,l] of [[.3,.28],[2.2,.24],[4.1,.3]]){ limb([[0,.2,0],[Math.cos(a)*.08,.32,Math.sin(a)*.08],[Math.cos(a)*.14,.2+l,Math.sin(a)*.14]],.035,.018,M(0x8d8270,.7),g,6);
        pad(Math.cos(a)*.15,.22+l,Math.sin(a)*.15,.12,0x3f6a2a,g,t,6,.7); blossoms(scatter([[Math.cos(a)*.15,.22+l,Math.sin(a)*.15,.12]],5,.02),0xe0508a,.022,MO.always,g,'bract'); } return; }

}
  // 中軸踏石：過廳門到南廳門，大小一致的灰色石板，等距排列，中間留縫（縫裡是草地，不另外長雜草）
  { const stTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#8a867e'; g.fillRect(0,0,w,h); speck(g,w,h,1400,['#9d9990','#77736b','#a9a59c','#6b6760'],.45,[1,4]); });
    const stM=std(stTex,1,1,{roughness:.95}), D=.5, W=.9, GAP=.12, x0=14.75, x1=24.85, n=Math.floor((x1-x0+GAP)/(D+GAP)), start=x0+((x1-x0)-(n*D+(n-1)*GAP))/2;
    for(let i=0;i<n;i++) add(new THREE.Mesh(new THREE.BoxGeometry(D,.04,W),stM),start+i*(D+GAP)+D/2,.02,9.8,null); }

  // 過廳兩個牆角各一座 L 型層架：沿廂房那一段（x 22.1–24.95，貼牆到角落）接沿過廳那一段（從前一段的前緣到大門邊）
  const SD=3*TD+.1;   // shelf depth
  const SH={
    E:shelf(22.9,24.95,4.35,1,'x',tag('vgshelf')), GE:shelf(4.35+SD,7.55,24.95,-1,'z',tag('vgshelf')),
    W:shelf(22.9,24.95,15.25,-1,'x',tag('vgshelf')), GW:shelf(12.05,15.25-SD,24.95,-1,'z',tag('vgshelf'))};
  // a few larger pieces with room around them: [kind, text key, scale, where along the leg 0–1, tier]
  const place=(S,a0,L,items,rot)=>items.forEach(([kind,k,sc,f,tier],i)=>onShelf(kind,S(a0+f*L,tier),rot+i*.9,tag(k),sc));
  place(SH.E,22.9,2.05,[['zhenbai','vgzhenbai',1.15,.25,0],['adenium','vgadenium',1.35,.75,0],['jinju','vgjinju',.55,.5,1],['quemei','vgquemei',.6,.2,2],['adenium','vgadenium',.8,.8,2]],.3);
  place(SH.GE,4.35+SD,7.55-4.35-SD,[['shiliu','vgshiliu',.75,.3,0],['huangmei','vghuangmei',.85,.78,0],['shuimei','vgshuimei',.85,.55,1],['yangtao','vgyangtao',.55,.25,2],['jinju','vgjinju',.4,.8,2]],Math.PI/2);
  place(SH.W,22.9,2.05,[['langyu','vglangyu',1.15,.25,0],['adenium','vgadenium',1.3,.75,0],['jiuli','vgjiuli',.7,.5,1],['fujiancha','vgfujiancha',.65,.2,2],['adenium','vgadenium',.8,.8,2]],Math.PI+.3);
  place(SH.GW,12.05,15.25-SD-12.05,[['huangmei','vghuangmei',.85,.22,0],['bougain','vgbougain',.65,.7,0],['jimu','vgjimu',.85,.45,1],['jinju','vgjinju',.4,.2,2],['yangtao','vgyangtao',.55,.75,2]],-Math.PI/2);

  // 榕樹下一張藤編搖椅配小几，坐下面向過廳、一進
  { const weave=std(ctex(128,128,(g,w,h)=>{ g.fillStyle='#4a3622'; g.fillRect(0,0,w,h); for(let y=0;y<h;y+=6){ g.fillStyle=y%12?'#8c6a40':'#7d5e38'; g.fillRect(0,y+1,w,4);
      g.fillStyle='rgba(70,50,30,.35)'; for(let x=(y%12?0:8);x<w;x+=16) g.fillRect(x,y+1,2,4); } }),3,6,{roughness:.8,side:THREE.DoubleSide}),
      frame=M(0x6b5642,.55), cap=M(0x1e1e1e,.5);
    if(!SEAT_KIND.rattan) SEAT_KIND.rattan={eye:1.0,pitch:.02,front:true,sink:-.47,label:'小坐',hello:(VRT.vgrattan&&VRT.vgrattan.body)||'在榕樹下的搖椅坐下。',status:()=>(VRT.vgrattan&&VRT.vgrattan.title)||'在榕樹下搖椅上坐著'};
    // in the chair's own frame the front is -z: a low lip, the seat, a tall back leaning toward +z
    const prof=new THREE.CatmullRomCurve3([[0,.5,-.52],[0,.42,-.32],[0,.38,-.08],[0,.44,.16],[0,.72,.34],[0,1.06,.47]].map(q=>V3(...q)));
    const sling=(()=>{ const N=28, W=.58, pos=[], uv=[], idx=[]; let len=0, prev=null;
      for(let i=0;i<=N;i++){ const p=prof.getPointAt(i/N); if(prev) len+=p.distanceTo(prev); prev=p; for(const u of [0,1]){ pos.push((u-.5)*W,p.y,p.z); uv.push(u,len); } }
      for(let i=0;i<N;i++){ const a=i*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
    const chair=(x,z,yaw)=>{ const si=addSeat(x,z,yaw,'rattan','搖椅'), g=group(x,0,z,yaw), t={type:'seat',si};
      const sl=new THREE.Mesh(sling,weave); sl.castShadow=true; sl.userData=t; g.add(sl); pickables.push(sl);
      for(const sx of [-1,1]){ const X=sx*.27;
        limb([[X,.05,-.62],[X,.02,-.3],[X,.01,0],[X,.02,.3],[X,.05,.62]],.018,.018,frame,g,6);                       // rocker
        for(const zz of [-.62,.62]){ const c=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),cap); c.position.set(X,.05,zz); g.add(c); }
        limb([[X,.02,-.32],[X,.24,-.3],[X,.42,-.3]],.016,.016,frame,g,6); limb([[X,.02,.34],[X,.26,.28],[X,.47,.2]],.016,.016,frame,g,6);   // legs
        const pts=[]; for(let i=3;i<=17;i++){ const p=prof.getPointAt(i/28); pts.push([X+sx*.02,p.y-.025,p.z]); } limb(pts,.014,.014,frame,g,5); }   // side rails
      // the small woven pad at the front
      const padG=new THREE.CylinderGeometry(.3,.3,.5,16,1,true,-.7,1.4); const pad=new THREE.Mesh(padG,weave); pad.rotation.z=Math.PI/2; pad.rotation.y=Math.PI/2; pad.position.set(0,.72,-.18); pad.scale.set(1,.55,1); g.add(pad);
      SEATS[si].ap={x:x-Math.sin(yaw)*.95,z:z-Math.cos(yaw)*.95};
      const sw=Math.abs(Math.sin(yaw))>.7; OB(x-(sw?.62:.32),x+(sw?.62:.32),z-(sw?.32:.62),z+(sw?.32:.62)); };
    const table=(x,z)=>{ cyl(.18,.18,.03,cedar,x,.48,z,tag('vgrattan')); cyl(.025,.03,.48,cedarD,x,.24,z,null,scene,6); cyl(.12,.14,.02,cedarD,x,.01,z,null,scene,10); OB(x-.18,x+.18,z-.18,z+.18); };
    chair(17.6,5.4,-Math.PI/2); table(17.6,6.22); }

  /* ---------- 水生's round ---------- */
  NP.gardenRound=[
    {p:{x:16.45,z:11.0},f:{x:16.45,z:13.0},act:'water'},      // feeding the koi
    {p:{x:18.75,z:13.2},f:{x:16.4,z:13.6},act:'prune'},       // the banyan and the plants on the rocks
    {p:{x:23.6,z:5.85},f:{x:23.6,z:4.6},act:'prune'},         // 東廂 shelf
    {p:{x:23.5,z:6.4},f:{x:24.6,z:6.4},act:'water'},          // 過廳 east shelf
    {p:{x:23.5,z:13.2},f:{x:24.6,z:13.2},act:'water'},        // 過廳 west shelf
    {p:{x:23.6,z:13.75},f:{x:23.6,z:15.0},act:'prune'},       // 西廂 shelf
    {p:{x:17.25,z:7.6},f:{x:15.75,z:5.6},act:'prune'},        // the banyan
    {p:{x:14.95,z:11.0},f:{x:15.6,z:13.5},act:'water'}];      // the pool from the 南廳 side      // the lotus, the banyan       // the banyan       // the banyan      // 黃梅, 雀梅
  window.__GARDEN={POOL,PLANTER};

  /* ---------- click texts (the back office can override them: texts › vg*) ---------- */
  for(const [key,title,body] of [
    ['vgpool','假山水池','南廳和西廂牆角一個洗石子大方池，水清見底，池中間一座山：主峰、次峰、配峰高低錯落，懸崖松探出水面，山坳裡三疊瀑布落進池裡，山腰有真柏和雀榆，石縫裡長蕨、虎耳草、石菖蒲。池裡七尾錦鯉。點水面撒一把飼料。'],
    ['vgzhenbai','真柏','層架上一盆真柏，活的樹皮和白色的枯幹扭在一起往上長。'],
    ['vgquemei','雀梅','一盆雀梅，老幹橫出，小葉密密的。'],
    ['vgjiuli','九里香','層架上一盆九里香，夏秋開白花，香氣淡淡的。'],
    ['vglangyu','榔榆','一盆榔榆，幹直，枝條細。'],
    ['vgjimu','檵木','紅花檵木，葉子是紫紅的，春天開桃紅的細花。'],
    ['vgfujiancha','福建茶','一盆福建茶，葉子深綠發亮，常年開小白花。'],
    ['vgsit','在池邊看錦鯉','在池邊坐下，看錦鯉。'],
    ['vgfeed','撒飼料','撒了一把飼料，錦鯉都游過來了。'],
    ['vgfeedfar','撒飼料','走近池邊才撒得到。'],
    ['vgkoi1','紅白','白底上幾塊朱紅，錦鯉裡最基本也最耐看的一種。'],
    ['vgkoi2','大正三色','白底紅斑，背上再點幾點墨，頭上沒有黑。'],
    ['vgkoi3','昭和三色','黑底上有紅有白，墨色一直到頭上。'],
    ['vgkoi4','山吹黃金','一身金黃，鱗片有金屬的光。'],
    ['vgkoi5','橙','橘紅色，最貪吃，撒飼料總是第一個到。'],
    ['vgkoi6','白金','通身銀白，水底光一照特別亮。'],
    ['vgkoi7','淺黃','背上藍灰的鱗像一張網，肚子兩側帶紅。'],
    ['vgshelf','層架','牆角一座 L 型的三階杉木層架，風吹日曬成了灰褐色。下層放樹樁盆景，上面兩層放小品。'],
    ['vgadenium','沙漠玫瑰','越南人叫 sứ，樹幹肥胖，像一個小酒甕，枝頭開桃紅的花。'],
    ['vgyangtao','楊桃','一盆小楊桃，枝上掛著幾顆黃綠的果。'],
    ['vgrattan','在榕樹下搖椅上坐著','在榕樹下的藤編搖椅坐下，面對過廳。'],
    ['vgjinju','金桔','層架上一盆小金桔，冬天結滿橘黃的果，過年最好看。'],
    ['vgrong','榕樹','牆角磚砌花台裡的一株榕樹，幾根幹長在一起，枝上垂著氣根。夏天在底下乘涼。'],
    ['vgshuimei','水梅','層架上一盆懸崖式的水梅，枝條垂到盆外，春天開細碎的白花。'],
    ['vghuangmei','黃梅','越南人過年要擺的黃梅。一、二月開滿黃花，其他時候只有葉子。'],
    ['vgbougain','九重葛','層架上一盆老樁九重葛，秋天到春天開滿桃紅色的花。'],
    ['vgshiliu','石榴','層架上一盆老樁石榴，初夏開橘紅的花，秋天結果。'],]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
})();
// {% endraw %}

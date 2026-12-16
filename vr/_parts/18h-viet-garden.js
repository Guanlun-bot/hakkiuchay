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
  /* 一個大的洗石子方池（3.6 × 3.6 公尺），池邊做寬（38 公分），前邊和東邊可以坐；假山在靠牆的後半，主峰老榕附石、
     次峰一株小真柏、一座小石島種杜鵑，石縫長蕨、虎耳草、石菖蒲，青苔鋪在低處；前半是開闊的水面，水清見底，七尾錦鯉。
     入夜：池邊暗燈往上照假山、一盞照瀑布、水底一層柔光照出錦鯉（隨天色漸亮漸暗）。
     主峰正面一道兩疊的小瀑布（水幕是捲動的貼圖，腳下一圈圈水花）。
     點水面或池邊：撒一把飼料，錦鯉游過來搶食（只在你這邊看得到）。 */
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
    // the rocks: a main mountain in the back corner, a second peak, a low islet in front of it
    const rockM=M(0x8a867d,1), rockD=M(0x6f6b63,1);
    const rock=(r,sx,sy,sz,x,y,z,m=rockM)=>{ const o=add(new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),.7,1.18),m),x,y,z,t); o.scale.set(sx,sy,sz); o.rotation.y=rnd()*6; return o; };
    const MX=15.55, MZ=14.25;
    rock(.55,1.4,.5,1.1,MX+.1,P.wy+.05,MZ+.05,rockD); rock(.42,1.3,.5,1.2,MX+.85,P.wy+.02,MZ+.2); rock(.3,1.2,.6,1,MX-.55,P.wy,MZ+.3,rockD);
    rock(.33,.85,2.9,.8,MX,P.wy+.8,MZ); rock(.26,.9,2.3,.8,MX+.4,P.wy+.55,MZ+.15,rockD); rock(.23,1,1.8,.9,MX-.38,P.wy+.42,MZ+.12);
    rock(.18,1,2.6,1,MX+.95,P.wy+.42,MZ+.2); rock(.14,1,1.6,1,MX-.75,P.wy+.25,MZ+.3,rockD);
    const IS={x:17.1,z:14.35}; rock(.32,1.3,.55,1.1,IS.x,P.wy+.02,IS.z,rockD); rock(.2,1,1.9,.9,IS.x+.05,P.wy+.35,IS.z+.05);   // the second peak
    const LO={x:16.55,z:13.35}; rock(.26,1.5,.5,1.2,LO.x,P.wy,LO.z); rock(.15,1.2,.8,1,LO.x+.15,P.wy+.1,LO.z+.05,rockD);       // a low islet
    // the old banyan on the main peak: roots holding the rock, a low wide crown
    const ban=group(MX+.05,P.wy+1.62,MZ+.02,0);
    oldTree({trunk:[[0,0,0],[-.1,.18,-.05],[.06,.36,-.1],[-.05,.5,-.05]],r0:.075,r1:.03,leaf:0x2b5226,flare:.24,
      branches:[[[[-.02,.32,-.06],[-.3,.42,-.15],[-.48,.44,-.1]],.03,.012],[[[.04,.38,-.08],[.28,.48,-.02],[.42,.52,.06]],.026,.01]],
      pads:[[-.42,.52,-.12,.3],[.36,.58,.04,.28],[0,.66,-.06,.32],[-.15,.55,.15,.22],[.18,.5,-.2,.2]]},ban,t);
    for(const [a,l] of [[0,.9],[1.2,1.1],[2.4,.75],[3.6,1.2],[4.8,.95],[5.6,.7]]) limb([[0,.02,0],[Math.cos(a)*.16,-l*.4,Math.sin(a)*.13],[Math.cos(a)*.26,-l,Math.sin(a)*.2]],.018,.008,barkM,ban,5);
    // a small juniper on the second peak
    { const g=group(IS.x+.05,P.wy+.75,IS.z+.05,.6); g.scale.setScalar(.5); oldTree(SP.zhenbai,g,t); }
    // a little azalea on the low islet, ferns, saxifrage and sweet flag in the clefts and at the waterline, moss low down
    { const g=group(LO.x+.05,P.wy+.14,LO.z,0); pad(0,.1,0,.2,0x2f5427,g,t,9,.6); blossoms(scatter([[0,.1,0,.2]],22,.04),0xd85a8c,.02,m=>m>=2&&m<=4,g,'flat'); }
    const ferns=(x,y,z,s)=>{ const f=group(x,y,z,rnd()*6); f.scale.setScalar(s); for(let k=0;k<4;k++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,.24),fernM); pl.position.y=.08; pl.rotation.set(-.5-rnd()*.5,k*1.6+rnd(),0); f.add(pl); } };
    for(const [dx,dz,y] of [[-.3,-.35,.6],[.35,-.3,.75],[.7,-.2,.45],[-.6,-.1,.4],[.2,-.4,1.1],[-.1,-.3,1.4],[1.0,-.05,.6],[-.85,.05,.35]]) ferns(MX+dx,P.wy+y,MZ+dz,1.1+rnd()*.5);
    const sax=M(0x3f5f35,.8,{side:THREE.DoubleSide}); for(const [dx,dz,y] of [[.1,-.42,.5],[.55,-.32,.35],[-.45,-.25,.3],[1.05,-.1,.3]]){ const g=group(MX+dx,P.wy+y,MZ+dz,0); for(let k=0;k<5;k++){ const l=new THREE.Mesh(new THREE.CircleGeometry(.016+rnd()*.01,8),sax); l.rotation.x=-.5; l.position.set((rnd()-.5)*.08,.01,(rnd()-.5)*.06); l.rotation.z=rnd()*6; g.add(l); } }
    const flag=M(0x5f8a3a,.7,{side:THREE.DoubleSide}); for(const [x,z] of [[15.05,13.6],[16.2,13.7],[17.65,13.85],[16.85,13.15],[15.4,14.9]]){ const g=group(x,P.wy-.02,z,rnd()*6); for(let k=0;k<11;k++){ const b=new THREE.Mesh(new THREE.PlaneGeometry(.012,.22+rnd()*.12),flag); b.geometry.translate(0,.12,0); b.rotation.set((rnd()-.5)*.5,k*.6,(rnd()-.5)*.5); g.add(b); } }
    const moss=M(0x55663a,1); for(let i=0;i<26;i++){ const a=rnd()*6.28, r=.35+rnd()*.6, m=new THREE.Mesh(new THREE.SphereGeometry(.03+rnd()*.03,7,5),moss); m.scale.y=.4; m.position.set(MX+.3+Math.cos(a)*r,P.wy+.04+rnd()*.12,MZ+Math.sin(a)*r*.5); scene.add(m); }
    // the waterfall: a stone lip high on the front of the main peak, a thin sheet of falling water, a cascade step, splash at the foot
    { const WX=MX+.28, WZ=MZ-.36, TOP=P.wy+1.05, MID=P.wy+.42;
      const lip=rock(.12,1.4,.35,1.1,WX,TOP+.02,WZ+.04,rockD); lip.userData=t; rock(.11,1.5,.4,1.2,WX+.03,MID+.02,WZ-.08,rockD);
      rock(.16,1,2.2,.9,WX-.2,P.wy+.55,WZ+.06); rock(.14,1,2,.9,WX+.24,P.wy+.5,WZ+.04,rockD);       // the cheeks either side of the fall
      const wTex=ctex(64,256,(g,w,h)=>{ g.clearRect(0,0,w,h); for(let i=0;i<90;i++){ const x=Math.random()*w, y=Math.random()*h, l=20+Math.random()*60; const gr=g.createLinearGradient(0,y,0,y+l); gr.addColorStop(0,'rgba(235,244,245,0)'); gr.addColorStop(.5,`rgba(235,244,245,${.35+Math.random()*.45})`); gr.addColorStop(1,'rgba(235,244,245,0)'); g.fillStyle=gr; g.fillRect(x,y,1+Math.random()*2.5,l); } });
      wTex.wrapS=wTex.wrapT=THREE.RepeatWrapping;
      const sheet=(w,y0,y1,z,rep)=>{ const tx=wTex.clone(); tx.needsUpdate=true; tx.repeat.set(1,rep);
        const m=new THREE.Mesh(new THREE.PlaneGeometry(w,y0-y1),new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:.85,depthWrite:false,side:THREE.DoubleSide,color:0xdfeef0}));
        m.position.set(WX,(y0+y1)/2,z); m.rotation.y=Math.PI; m.renderOrder=2; scene.add(m); ZL_DYN.push(m); return tx; };
      const t1=sheet(.13,TOP,MID+.03,WZ-.06,1.4), t2=sheet(.17,MID,P.wy,WZ-.17,.9);
      const foamM=new THREE.MeshBasicMaterial({color:0xf2f7f7,transparent:true,opacity:.5,depthWrite:false});
      const foam=[0,1,2].map(i=>{ const f=new THREE.Mesh(new THREE.RingGeometry(.03,.07,16),foamM.clone()); f.rotation.x=-Math.PI/2; f.position.set(WX,P.wy+.006+i*.001,WZ-.2); scene.add(f); ZL_DYN.push(f); return f; });
      const mist=new THREE.Mesh(new THREE.CircleGeometry(.12,16),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false})); mist.rotation.x=-Math.PI/2; mist.position.set(WX,P.wy+.005,WZ-.2); scene.add(mist); ZL_DYN.push(mist);
      ZL_ANIM.push(dt=>{ const k=performance.now()/1000; t1.offset.y=(k*1.6)%1; t2.offset.y=(k*1.9)%1;
        foam.forEach((f,i)=>{ const ph=((k*.8+i/3)%1); f.scale.setScalar(.6+ph*2.6); f.material.opacity=.55*(1-ph); }); }); }
    // a small pagoda and a hut on the mountain
    const pagM=M(0xd9cfb8,.8), roofM=M(0x6a3b2a,.7);
    const pag=group(MX+.95,P.wy+.82,MZ+.2,0); for(let i=0;i<3;i++){ const s=1-i*.22; bx(.08*s,.07,.08*s,pagM,0,i*.1+.035,0,null,pag); const r=cyl(.001,.085*s,.04,roofM,0,i*.1+.09,0,null,pag,4); r.rotation.y=Math.PI/4; }
    const hut=group(MX-.72,P.wy+.45,MZ+.3,0); bx(.07,.06,.06,pagM,0,.03,0,null,hut); const hr=cyl(.001,.07,.05,roofM,0,.085,0,null,hut,4); hr.rotation.y=Math.PI/4;
    // water lilies
    const padM=M(0x3d6b2f,.6,{side:THREE.DoubleSide}); for(const [x,z,r] of [[17.6,12.2,.09],[15.2,12.35,.08],[17.75,13.4,.075],[15.15,13.25,.07],[16.0,12.1,.065]]){ const m=new THREE.Mesh(new THREE.CircleGeometry(r,14,.3,Math.PI*2-.3),padM); m.rotation.x=-Math.PI/2; m.rotation.z=rnd()*6; add(m,x,P.wy+.005,z); }
    lathe([[0,0],[.025,.01],[.04,.035],[.03,.05]],M(0xf0b8c8,.5),17.6,P.wy+.01,12.2,null,scene,8);
    // ---- koi: seven, each its own colours, wandering the open water in front of the rocks; a tail that beats with the speed
    const SW={x0:P.x0+R+.25,x1:P.x1-R-.25,z0:P.z0+R+.25,z1:13.55};
    const koiTex=(base,spots)=>ctex(128,64,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(base.length*7+spots.length*13);
      for(const [c,n,sz] of spots) for(let i=0;i<n;i++){ g.fillStyle=c; g.beginPath(); g.ellipse(10+Rr()*(w-30),h*(.15+Rr()*.5),sz*(.6+Rr()*.8),sz*(.5+Rr()*.6),Rr()*3,0,Math.PI*2); g.fill(); }
      g.fillStyle='rgba(255,255,255,.18)'; g.fillRect(0,h*.75,w,h*.25); });
    const KOI=[['#f4f1ea',[['#d2381e',4,11]]],['#f4f1ea',[['#d2381e',3,10],['#1c1a18',4,5]]],['#1d1b19',[['#d2381e',3,9],['#f1eee6',3,7]]],['#e8b53a',[]],['#e46a1f',[['#f6d6a8',2,6]]],['#dcdad3',[]],['#7d8c95',[['#c8502a',2,8]]]];
    const fish=KOI.map(([b,s],i)=>{ const g=new THREE.Group(), tex=koiTex(b,s), mat=new THREE.MeshStandardMaterial({map:tex,roughness:.35,metalness:b==='#dcdad3'||b==='#e8b53a'?.35:.05});
      const body=new THREE.Mesh(new THREE.SphereGeometry(.05,16,10),mat); body.scale.set(3.2,.85,1.05); g.add(body);
      const finM=new THREE.MeshStandardMaterial({color:b==='#1d1b19'?0x2a2826:0xf0e6da,roughness:.5,transparent:true,opacity:.75,side:THREE.DoubleSide});
      const tail=new THREE.Group(); tail.position.x=.15; g.add(tail); const tf=new THREE.Mesh(new THREE.CircleGeometry(.055,12,-.9,1.8),finM); tf.rotation.y=Math.PI/2; tf.rotation.x=Math.PI/2; tf.position.x=.04; tail.add(tf);
      for(const s of [-1,1]){ const pf=new THREE.Mesh(new THREE.CircleGeometry(.03,8,0,1.6),finM); pf.position.set(-.06,-.02,s*.05); pf.rotation.x=-Math.PI/2; pf.rotation.z=s>0?Math.PI*.9:-.2; g.add(pf); }
      const sc=.9+((i*37)%5)*.12; g.scale.setScalar(sc); scene.add(g); ZL_DYN.push(g);
      const f={g,tail,x:SW.x0+rnd()*(SW.x1-SW.x0),z:SW.z0+rnd()*(SW.z1-SW.z0),h:rnd()*6.28,sp:.12,tx:0,tz:0,y:P.wy-.1-((i*13)%3)*.035,ph:rnd()*6,pause:0}; f.tx=f.x; f.tz=f.z; return f; });
    const FEED={until:0,x:0,z:0,pellets:[]}; const pelM=M(0x9a6a3a,.8);
    window.__koiAct=(u,hit)=>{ const p=hit&&hit.point; if(!p) return; if(Math.hypot(ME.x-p.x,ME.z-p.z)>4){ toast((VRT.vgfeedfar&&VRT.vgfeedfar.body)||'走近池邊才撒得到。'); return; }
      FEED.until=performance.now()+15000; FEED.x=Math.min(SW.x1,Math.max(SW.x0,p.x)); FEED.z=Math.min(SW.z1,Math.max(SW.z0,p.z));
      for(const q of FEED.pellets) scene.remove(q.m); FEED.pellets=[]; for(let i=0;i<14;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(.009,5,3),pelM); m.position.set(FEED.x+(rnd()-.5)*.35,P.wy+.004,FEED.z+(rnd()-.5)*.35); scene.add(m); FEED.pellets.push({m}); }
      toast((VRT.vgfeed&&VRT.vgfeed.body)||'撒了一把飼料，錦鯉都游過來了。',3000); };
    ACTION_TYPES.add('koi');
    // night: a warm light hidden at the waterline washing up the rocks, one on the falling water, and a soft glow under the water so the koi show
    const up=new THREE.SpotLight(0xffd29a,0,4.5,.75,.6,1.5); up.position.set(16.9,P.wy+.08,12.9); up.target.position.set(MX,P.wy+1.2,MZ); scene.add(up); scene.add(up.target);
    const fallL=new THREE.SpotLight(0xfff0d8,0,2.5,.45,.5,1.5); fallL.position.set(MX+.3,P.wy+.06,MZ-.9); fallL.target.position.set(MX+.28,P.wy+.7,MZ-.36); scene.add(fallL); scene.add(fallL.target);
    const under=new THREE.PointLight(0xbfe6dc,0,2.6,1.6); under.position.set(16.4,P.wy-.18,12.5); scene.add(under);
    const glowM=new THREE.MeshBasicMaterial({color:0x9fd2c4,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const glow=new THREE.Mesh(new THREE.PlaneGeometry(W-2*R-.1,D-2*R-.1),glowM); glow.rotation.x=-Math.PI/2; glow.position.set(cx,.08,cz); scene.add(glow); ZL_DYN.push(glow);
    const nightK=()=>SKY_DAY<.35?1:SKY_DAY<.6?(.6-SKY_DAY)/.25:0;
    ZL_ANIM.push(dt=>{ const now=performance.now(), feeding=now<FEED.until; dt=Math.min(dt,.1);
      for(const f of fish){ if(feeding){ f.tx=FEED.x+Math.sin(f.ph*.1+now/900)*.2; f.tz=FEED.z+Math.cos(f.ph*.1+now/800)*.2; f.pause=0; }
        else if(Math.hypot(f.tx-f.x,f.tz-f.z)<.15){ if(f.pause<=0&&rnd()<.35) f.pause=1+rnd()*3; f.tx=SW.x0+rnd()*(SW.x1-SW.x0); f.tz=SW.z0+rnd()*(SW.z1-SW.z0); }
        if(f.pause>0){ f.pause-=dt; }
        const want=Math.atan2(f.tz-f.z,f.tx-f.x); let dh=want-f.h; dh=Math.atan2(Math.sin(dh),Math.cos(dh)); f.h+=dh*Math.min(1,dt*(feeding?3.2:1.4));
        const tsp=f.pause>0?.02:feeding?.42:.13+.05*Math.sin(f.ph+now/2300); f.sp+=(tsp-f.sp)*Math.min(1,dt*1.5);
        f.x+=Math.cos(f.h)*f.sp*dt; f.z+=Math.sin(f.h)*f.sp*dt; f.x=Math.min(SW.x1+.1,Math.max(SW.x0-.1,f.x)); f.z=Math.min(SW.z1+.1,Math.max(SW.z0-.1,f.z));
        f.ph+=dt*(3+f.sp*22); f.g.position.set(f.x,f.y+(feeding?.06:0),f.z); f.g.rotation.y=-f.h+Math.PI; f.tail.rotation.y=Math.sin(f.ph)*(.25+f.sp*1.6); }
      if(FEED.pellets.length) for(let i=FEED.pellets.length-1;i>=0;i--){ const q=FEED.pellets[i]; for(const f of fish){ if(Math.hypot(f.x-q.m.position.x,f.z-q.m.position.z)<.07){ scene.remove(q.m); FEED.pellets.splice(i,1); break; } } }
      const nk=nightK(); up.intensity=3*nk; fallL.intensity=2.2*nk; under.intensity=1.6*nk*(1+.08*Math.sin(now/900)); glowM.opacity=.22*nk; up.visible=fallL.visible=under.visible=nk>0; });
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

  // 兩廂明間門邊（靠過廳那側）：一對藤編搖椅夾一張小几，椅背靠牆、面向院子
  { const weave=std(ctex(128,128,(g,w,h)=>{ g.fillStyle='#4a3622'; g.fillRect(0,0,w,h); for(let y=0;y<h;y+=6){ g.fillStyle=y%12?'#8c6a40':'#7d5e38'; g.fillRect(0,y+1,w,4);
      g.fillStyle='rgba(70,50,30,.35)'; for(let x=(y%12?0:8);x<w;x+=16) g.fillRect(x,y+1,2,4); } }),3,6,{roughness:.8,side:THREE.DoubleSide}),
      frame=M(0x6b5642,.55), cap=M(0x1e1e1e,.5);
    if(!SEAT_KIND.rattan) SEAT_KIND.rattan={eye:1.0,pitch:.02,front:true,sink:-.47,label:'小坐',hello:(VRT.vgrattan&&VRT.vgrattan.body)||'在簷下的搖椅坐下。',status:()=>(VRT.vgrattan&&VRT.vgrattan.title)||'在簷下搖椅上坐著'};
    // in the chair's own frame the front is -z: a low lip, the seat, a tall back leaning toward +z
    const prof=new THREE.CatmullRomCurve3([[0,.5,-.52],[0,.42,-.32],[0,.38,-.08],[0,.44,.16],[0,.72,.34],[0,1.06,.47]].map(q=>V3(...q)));
    const sling=(()=>{ const N=28, W=.58, pos=[], uv=[], idx=[]; let len=0, prev=null;
      for(let i=0;i<=N;i++){ const p=prof.getPointAt(i/N); if(prev) len+=p.distanceTo(prev); prev=p; for(const u of [0,1]){ pos.push((u-.5)*W,p.y,p.z); uv.push(u,len); } }
      for(let i=0;i<N;i++){ const a=i*2; idx.push(a,a+1,a+2,a+1,a+3,a+2); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); g.computeVertexNormals(); return g; })();
    const chair=(x,z,yaw)=>{ const si=addSeat(x,z,yaw,'rattan','搖椅'), g=group(x,0,z,yaw===0?0:Math.PI), t={type:'seat',si};
      const sl=new THREE.Mesh(sling,weave); sl.castShadow=true; sl.userData=t; g.add(sl); pickables.push(sl);
      for(const sx of [-1,1]){ const X=sx*.27;
        limb([[X,.05,-.62],[X,.02,-.3],[X,.01,0],[X,.02,.3],[X,.05,.62]],.018,.018,frame,g,6);                       // rocker
        for(const zz of [-.62,.62]){ const c=new THREE.Mesh(new THREE.SphereGeometry(.022,8,6),cap); c.position.set(X,.05,zz); g.add(c); }
        limb([[X,.02,-.32],[X,.24,-.3],[X,.42,-.3]],.016,.016,frame,g,6); limb([[X,.02,.34],[X,.26,.28],[X,.47,.2]],.016,.016,frame,g,6);   // legs
        const pts=[]; for(let i=3;i<=17;i++){ const p=prof.getPointAt(i/28); pts.push([X+sx*.02,p.y-.025,p.z]); } limb(pts,.014,.014,frame,g,5); }   // side rails
      // the small woven pad at the front
      const padG=new THREE.CylinderGeometry(.3,.3,.5,16,1,true,-.7,1.4); const pad=new THREE.Mesh(padG,weave); pad.rotation.z=Math.PI/2; pad.rotation.y=Math.PI/2; pad.position.set(0,.72,-.18); pad.scale.set(1,.55,1); g.add(pad);
      const ap=yaw===0?{x,z:z-.9}:{x,z:z+.9}; SEATS[si].ap=ap;
      OB(x-.32,x+.32,z-.62,z+.62); };
    const table=(x,z)=>{ cyl(.18,.18,.03,cedar,x,.48,z,tag('vgrattan')); cyl(.025,.03,.48,cedarD,x,.24,z,null,scene,6); cyl(.12,.14,.02,cedarD,x,.01,z,null,scene,10); OB(x-.18,x+.18,z-.18,z+.18); };
    chair(21.15,4.97,Math.PI); table(21.75,4.6);
    chair(21.15,14.63,0); table(21.75,15.0); }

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
    ['vgpool','假山水池','南廳和西廂牆角一個洗石子大方池，水清見底。假山上一株老榕抱著石頭，主峰前一道小瀑布分兩疊落進池裡，旁邊小峰一棵小真柏，石縫裡長蕨、虎耳草、石菖蒲。池裡七尾錦鯉。點水面撒一把飼料。'],
    ['vgzhenbai','真柏','層架上一盆真柏，活的樹皮和白色的枯幹扭在一起往上長。'],
    ['vgquemei','雀梅','一盆雀梅，老幹橫出，小葉密密的。'],
    ['vgjiuli','九里香','層架上一盆九里香，夏秋開白花，香氣淡淡的。'],
    ['vglangyu','榔榆','一盆榔榆，幹直，枝條細。'],
    ['vgjimu','檵木','紅花檵木，葉子是紫紅的，春天開桃紅的細花。'],
    ['vgfujiancha','福建茶','一盆福建茶，葉子深綠發亮，常年開小白花。'],
    ['vgsit','在池邊看錦鯉','在池邊坐下，看錦鯉。'],
    ['vgfeed','撒飼料','撒了一把飼料，錦鯉都游過來了。'],
    ['vgfeedfar','撒飼料','走近池邊才撒得到。'],
    ['vgshelf','層架','牆角一座 L 型的三階杉木層架，風吹日曬成了灰褐色。下層放樹樁盆景，上面兩層放小品。'],
    ['vgadenium','沙漠玫瑰','越南人叫 sứ，樹幹肥胖，像一個小酒甕，枝頭開桃紅的花。'],
    ['vgyangtao','楊桃','一盆小楊桃，枝上掛著幾顆黃綠的果。'],
    ['vgrattan','在簷下搖椅上坐著','在簷下的藤編搖椅坐下，看院子。'],
    ['vgjinju','金桔','層架上一盆小金桔，冬天結滿橘黃的果，過年最好看。'],
    ['vgrong','榕樹','牆角磚砌花台裡的一株榕樹，幾根幹長在一起，枝上垂著氣根。夏天在底下乘涼。'],
    ['vgshuimei','水梅','層架上一盆懸崖式的水梅，枝條垂到盆外，春天開細碎的白花。'],
    ['vghuangmei','黃梅','越南人過年要擺的黃梅。一、二月開滿黃花，其他時候只有葉子。'],
    ['vgbougain','九重葛','層架上一盆老樁九重葛，秋天到春天開滿桃紅色的花。'],
    ['vgshiliu','石榴','層架上一盆老樁石榴，初夏開橘紅的花，秋天結果。'],]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
})();
// {% endraw %}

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
  let rndS=4242; const rnd=()=>(rndS=(rndS*16807)%2147483647)/2147483647;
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
    if(pm) OB(x-.34,x+.34,z-.34,z+.34); return g; }
  // Boston fern in a basin
  function nephrolepis(x,z,t,pm=POT.cream){ const top=pm?basin(x,z,pm,t,.3,.18):BED_Y, g=group(x,top,z,0);
    for(let i=0;i<22;i++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.14,.5),fernM); pl.geometry.translate(0,.25,0); const pa=pl.geometry.attributes.position; for(let k=0;k<pa.count;k++){ const v=pa.getY(k)/.5; pa.setZ(k,-.3*v*v); } pl.geometry.computeVertexNormals();
      pl.rotation.order='YXZ'; pl.rotation.y=i*.29*6.28/1.8; pl.rotation.x=-(.2+rnd()*.7); g.add(pl); }
    if(pm) OB(x-.32,x+.32,z-.32,z+.32); }

  const HUE=new URLSearchParams(location.search).get('rock')>='i', RICH=HUE&&new URLSearchParams(location.search).get('rock')>='j', CALM=RICH&&new URLSearchParams(location.search).get('rock')>='k', LAWN=CALM&&new URLSearchParams(location.search).get('rock')>='l', PHOTO=LAWN&&new URLSearchParams(location.search).get('rock')>='m', LUSH=PHOTO&&new URLSearchParams(location.search).get('rock')>='n', DEEP=LUSH&&new URLSearchParams(location.search).get('rock')>='o', MELLOW=DEEP&&new URLSearchParams(location.search).get('rock')>='p', FINE=MELLOW&&new URLSearchParams(location.search).get('rock')>='q', STONE=FINE&&new URLSearchParams(location.search).get('rock')==='r'; const GYP=[21.2,7.3,-Math.PI/2]; let VI=null;
  /* 夜裡的燈光（?rock=r）：步道燈真的照亮腳邊的石板、草和葉子。只算在這院子的材質上，不佔全宅的點光源；白天為 0，不計算 */
  const GLAMP=(()=>{ const u={value:0}, path=[]; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]) for(const [a,sd] of dx?[[1.72,1],[3.52,-1]]:[[2.62,dz]]) path.push([19.6+dx*a+(dz?sd*.63:0),9.8+dz*a+(dx?sd*.63:0),dz?-sd:0,dx?-sd:0]); const up=[[GYP[0]-.95,.08,GYP[1]-.3],[GYP[0]-.95,.08,GYP[1]+.3]];
    const f=v=>v.toFixed(3), P=path.map(([x,z,a,b])=>`gL+=gPath(vec3(${f(x+a*.05)},.175,${f(z+b*.05)}),vec2(${f(a)},${f(b)}),gN);`).join('')+up.map(([x,y,z])=>`gL+=gUp(vec3(${f(x)},${f(y)},${f(z)}),gN);`).join('');
    const hook=sh=>{ sh.uniforms.uGL=u; sh.vertexShader='varying vec3 vGP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGP=(modelMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader=`uniform float uGL; varying vec3 vGP;
        float gPath(vec3 p,vec2 f,vec3 n){ vec3 l=p-vGP; float d2=dot(l,l); if(d2>4.) return 0.; float d=sqrt(d2); l/=d; return smoothstep(-.02,.22,l.y)*smoothstep(.0,.6,dot(-l.xz,f)/max(.001,length(l.xz)))*clamp(dot(n,l)*.7+.3,0.,1.)*1.25/(1.+d2*7.)*(1.-smoothstep(1.2,2.,d)); }
        float gUp(vec3 p,vec3 n){ vec3 l=p-vGP; float d2=dot(l,l); if(d2>9.) return 0.; float d=sqrt(d2); l/=d; return smoothstep(-.1,.3,-l.y+.12)*clamp(dot(n,l)*.8+.2,0.,1.)*.62/(1.+d2*1.1)*(1.-smoothstep(1.6,3.,d)); }\n`+sh.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        if(uGL>.01){ vec3 gN=inverseTransformDirection(normal,viewMatrix); float gL=0.; ${P} totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.72,.44)*gL*uGL*1.5; }`); };
    return {u,path,on:m=>{ m.onBeforeCompile=hook; return m; }}; })();
  // 彎曲池子的岸線：以 POND 為中心、每個方向的半徑
  const POND={x:16.45,z:13.35}, PR=[1.6,1.86,1.62,1.8,1.6,1.74,1.42,1.8], pondR=a=>{ const u=((a/(Math.PI/4))%8+8)%8, i=Math.floor(u), f=u-i, q=k=>PR[(i+k+8)%8]; return .5*(2*q(0)+(q(1)-q(-1))*f+(2*q(-1)-5*q(0)+4*q(1)-q(2))*f*f+(3*q(0)-q(-1)-3*q(1)+q(2))*f*f*f); };
  // 修剪過的樹籬（順化老宅的茶樹籬）：平頂、圓角、單純的深綠；所有樹籬共用一個材質
  let hedgeM=null; const hedgeBox=(x0,x1,z0,z1,HH,tg)=>{ if(!hedgeM) hedgeM=std(ctex(256,256,(g,w,h)=>{ g.fillStyle='#2c4526'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(47);
      for(let k=0;k<2600;k++){ const c=Rr(); g.save(); g.translate(Rr()*w,Rr()*h); g.rotate(Rr()*6.28); g.fillStyle=c<.4?'#24391f':c<.8?'#34502b':'#406033'; g.beginPath(); g.ellipse(0,0,2.2+Rr()*1.6,4.5+Rr()*3,0,0,7); g.fill(); g.restore(); } }),1,1,{roughness:1});
    const w=x1-x0, d=z1-z0, g=new THREE.BoxGeometry(w,HH,d,Math.ceil(w/.09),Math.ceil(HH/.09),Math.ceil(d/.09)), a=g.attributes.position, n=g.attributes.normal, uv=g.attributes.uv;
    for(let i=0;i<a.count;i++){ let x=a.getX(i), y=a.getY(i), z=a.getZ(i); const nx=n.getX(i), ny=n.getY(i), wx=x+(x0+x1)/2, wz=z+(z0+z1)/2;
      if(Math.abs(ny)>.5) uv.setXY(i,wx*1.6,wz*1.6); else uv.setXY(i,(Math.abs(nx)>.5?wz:wx)*1.6,y*1.6);
      const q=.05, ex=Math.max(0,Math.abs(x)-w/2+q), ey=Math.max(0,y-HH/2+q), ez=Math.max(0,Math.abs(z)-d/2+q), l=Math.hypot(ex,ey,ez); if(l>q){ const f=1-q/l; x-=Math.sign(x)*ex*f; y-=ey*f; z-=Math.sign(z)*ez*f; }
      const b=.012*Math.sin(wx*9+y*5)*Math.sin(wz*8-y*7)+.007*Math.sin(wx*31+y*27+wz*29); a.setXYZ(i,x+b,y+b,z+b); }
    g.computeVertexNormals(); return add(new THREE.Mesh(g,hedgeM),(x0+x1)/2,HH/2,(z0+z1)/2,tg); };
  /* =============== 西北角：洗石子大方池、假山、錦鯉 =============== */
  /* 一個大的洗石子方池（3.6 × 3.6 公尺），池邊做寬（38 公分），前邊和東邊可以坐。池中間一座山（參考齋主給的山水盆照片）：
     青苔包覆的黑石、山洞，水從主峰山洞流出三疊落下；一側高密一側低緩入水，正面與東面留一片開闊的水；石上蕨、文竹、六月雪、青楓、松柏、薜荔。
     池後沿牆一排觀音棕竹；風吹植物會擺、秋冬水面漂紅葉、夏天蜻蜓、白天偶爾白頭翁來喝水、院子裡有鳥叫蟲鳴風聲。七尾錦鯉會討食、搶食、受驚。入夜有燈。 */
  const POOL={x0:14.65,x1:18.25,z0:11.55,z1:15.15, wy:.36, rim:.38, h:.45};
  { const P=POOL, cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, R=P.rim, H=P.h, t=tag('vgpool'), feedT={type:'koi'};
    const washTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#8a8780'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(33);
      for(let k=0;k<1500;k++){ const c=Rr(); g.fillStyle=c<.35?`rgb(${165+Rr()*20},${161+Rr()*18},${152+Rr()*16})`:c<.7?`rgb(${96+Rr()*18},${93+Rr()*16},${88+Rr()*14})`:c<.85?`rgb(${150+Rr()*20},${120+Rr()*15},${95+Rr()*12})`:`rgb(${120+Rr()*15},${118+Rr()*15},${112+Rr()*12})`;
        g.beginPath(); g.ellipse(Rr()*w,Rr()*h,1+Rr()*1.8,.8+Rr()*1.4,Rr()*3,0,Math.PI*2); g.fill(); } });
    const wash=std(washTex,2,2,{roughness:.9}), washTop=std(washTex,4,1,{roughness:.85});
    const pebTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#3a3d36'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(71);
      for(let k=0;k<900;k++){ const v=Rr(); g.fillStyle=`rgb(${80+v*70},${78+v*66},${70+v*60})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,3+Rr()*5,2+Rr()*4,Rr()*3,0,Math.PI*2); g.fill(); } });
    // the basin: four wide walls (the seat), the floor of pebbles, clear water
    const pondG=()=>{ const h=new THREE.Shape(); for(let i=0;i<=64;i++){ const a=i/64*Math.PI*2, q=pondR(a)+.06, u=[POND.x+Math.cos(a)*q-cx,-(POND.z+Math.sin(a)*q-cz)]; i?h.lineTo(...u):h.moveTo(...u); } return new THREE.ShapeGeometry(h); };
    if(PHOTO){ const f=new THREE.Mesh(pondG(),std(pebTex,1,1,{roughness:1})); f.rotation.x=-Math.PI/2; f.position.set(cx,.06,cz); f.receiveShadow=true; scene.add(f); } else {
    bx(W,H,R,wash,cx,H/2,P.z0+R/2,feedT); bx(W,H,R,wash,cx,H/2,P.z1-R/2,t); bx(R,H,D-2*R,wash,P.x0+R/2,H/2,cz,t); bx(R,H,D-2*R,wash,P.x1-R/2,H/2,cz,feedT);
    bx(W+.04,.03,R+.04,washTop,cx,H+.015,P.z0+R/2,feedT); bx(W+.04,.03,R+.04,washTop,cx,H+.015,P.z1-R/2); bx(R+.04,.03,D,washTop,P.x0+R/2,H+.015,cz); bx(R+.04,.03,D,washTop,P.x1-R/2,H+.015,cz,feedT);
    bx(W-2*R,.03,D-2*R,std(pebTex,3,3,{roughness:1}),cx,.05,cz);
    }
    const water=new THREE.Mesh(PHOTO?pondG():new THREE.PlaneGeometry(W-2*R,D-2*R),new THREE.MeshStandardMaterial({color:0x4d6d62,roughness:.05,metalness:.1,transparent:true,opacity:.5,depthWrite:false}));
    water.rotation.x=-Math.PI/2; water.castShadow=false; water.userData=feedT; water.position.set(cx,P.wy,cz); scene.add(water); pickables.push(water);
    /* ---- 池中一座山（參考齋主給的山水盆照片）：深色的石頭被青苔包住，頂面和凸面綠、垂直面露出黑石、碰水的地方濕暗；石上有山洞，水從主峰的山洞流出來。
       山在池子中間偏後偏南廳，一側高而密（主峰、次峰、配峰），往前、往東（面向中軸與過廳）一級級低下來入水，正面和東面空出一片開闊的水。
       石上長滿植物，但有主次：蕨、文竹狀的細葉、六月雪（白花）、一株青楓（隨月份轉色）、一株懸崖松、一棵真柏，薜荔從石壁垂下來；峰頂只有青苔。 */
    const BACK=(m=>m&&'abcdefghijklmnopqr'.includes(m)?m:'')(new URLSearchParams(location.search).get('rock')||''), VIET=BACK>='d';
    const IS=VIET?{x:15.92,z:14.05,rx:.8,rz:.6}:{x:16.25,z:13.65,rx:.85,rz:.6};           // the island (an ellipse); the koi keep out of it
    const ISLES=VIET?[IS,{x:17.32,z:13.95,rx:.28,rz:.32},{x:15.6,z:12.7,rx:.38,rz:.24},{x:17,z:12.78,rx:.08,rz:.08}]:[IS];
    const inIsland=(x,z,m=0)=>ISLES.some(I=>((x-I.x)/(I.rx+m))**2+((z-I.z)/(I.rz+m))**2<1);
    const stoneTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#5a5852'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(57);
      for(let k=0;k<900;k++){ const v=Rr(); g.fillStyle=v<.5?`rgba(30,30,28,${.3+Rr()*.4})`:`rgba(120,118,110,${.2+Rr()*.3})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,1+Rr()*4,1+Rr()*3,Rr()*3,0,Math.PI*2); g.fill(); }
      for(let k=0;k<60;k++){ g.strokeStyle=`rgba(25,25,22,${.3+Rr()*.4})`; g.lineWidth=1+Rr()*2; g.beginPath(); let x=Rr()*w, y=Rr()*h; g.moveTo(x,y); for(let s=0;s<5;s++){ x+=(Rr()-.5)*20; y+=8+Rr()*14; g.lineTo(x,y); } g.stroke(); } });
    const mossTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#5f7f33'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(23);
      for(let k=0;k<2400;k++){ const v=Rr(); g.fillStyle=v<.35?`rgba(${108+Rr()*30},${140+Rr()*30},${58+Rr()*20},.6)`:v<.7?`rgba(${52+Rr()*15},${78+Rr()*15},${30+Rr()*10},.6)`:`rgba(${80+Rr()*20},${96+Rr()*18},${40+Rr()*10},.5)`; g.fillRect(Rr()*w,Rr()*h,1+Rr()*3,1+Rr()*3); } });
    const rockM=std(stoneTex,1,1,{roughness:.95}), mossM=std(mossTex,2,2,{roughness:1}), mossLt=std(mossTex,2,2,{roughness:1,color:0xeef6c8}), wetM=M(0x403e38,.4), caveM=M(0x0b0b0a,1);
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
    const rock=(r,sx,sy,sz,x,y,z,moss=.15,ry)=>{ const geo=smoothN(stoneGeo(r,r>.14?3:2)), o=add(new THREE.Mesh(geo,rockM),x,y,z,t); o.scale.set(sx,sy,sz); o.rotation.y=ry??rnd()*6; o.castShadow=true;
      const mc=capOf(geo,sx,sy,sz,y,(ny,wy,h)=>wy>P.wy+.05&&ny+(h-.5)*.7>moss,.004); if(mc){ const m=new THREE.Mesh(smoothN(mc),rnd()<.25?mossLt:mossM); m.userData=t; o.add(m); m.receiveShadow=true; }
      const wc=capOf(geo,sx,sy,sz,y,(ny,wy)=>wy<P.wy+.05&&wy>P.wy-.1&&ny>-.3,.003); if(wc){ const m=new THREE.Mesh(smoothN(wc),wetM); o.add(m); }
      return o; };
    const cave=(x,y,z,w,h,face)=>{ // a recess: a dark irregular hollow sunk into the face, a lip of stone and moss round its mouth
      const c=new THREE.Mesh(lumpy(new THREE.CircleGeometry(1,12),.75,1.1),caveM); c.scale.set(w,h,1); c.position.set(x,y,z-.005); c.rotation.y=face+Math.PI; scene.add(c);
      const inner=new THREE.Mesh(new THREE.CircleGeometry(1,10),M(0x050505,1)); inner.scale.set(w*.6,h*.6,1); inner.position.set(x,y-h*.1,z-.003); inner.rotation.y=face+Math.PI; scene.add(inner);
      for(let i=0;i<7;i++){ const a=i/7*6.28, r=rock(.035+rnd()*.02,1.3,.8,.9,x+Math.cos(a)*w*1.05,y+Math.sin(a)*h*1.05,z+.01,.2); } };
    // a craggy mass: lumps around a core, getting smaller and fewer as it rises; returns ledge points for planting
    const crag=(x,z,H,r,lean)=>{ const ledges=[]; let y=P.wy-.05, px=x, pz=z, rr=r;
      while(y<P.wy+H-.04){ const seg=Math.min(.36,P.wy+H-y); rock(rr,1.1,seg/rr*.7,.95,px,y+seg*.5,pz,.05);
        const n=1+Math.floor(rnd()*2); for(let i=0;i<n;i++){ const a=rnd()*6.28, lx=px+Math.cos(a)*rr*.9, lz=pz+Math.sin(a)*rr*.75, s=rr*(.45+rnd()*.25); rock(s,1.3,.55+rnd()*.5,1.1,lx,y+seg*(.3+rnd()*.5),lz,-.05); ledges.push([lx,y+seg*.55+s*.35,lz,a]); }
        y+=seg*.78; px+=lean[0]*seg+(rnd()-.5)*.05; pz+=lean[1]*seg+(rnd()-.5)*.04; rr*=.78; }
      return {top:[px,y,pz],ledges}; };
    const N0=scene.children.length;
    // the shore: low mossy stones round the island, wider and lower on the open (front, east) side
    for(let i=0;i<16;i++){ const a=i/16*6.28+rnd()*.15, open=Math.max(0,-Math.sin(a))*.5+Math.max(0,Math.cos(a))*.4, x=IS.x+Math.cos(a)*IS.rx*.86, z=IS.z+Math.sin(a)*IS.rz*.86; rock(.17+rnd()*.07+open*.08,1.5,.5,1.2,x,P.wy-.03,z,-.1); }
    rock(.6,1.3,.5,1,IS.x-.05,P.wy,IS.z+.08,-.2);
    const MAIN=crag(15.98,13.86,1.22,.33,[.02,.05]);     // 主峰
    const SEC =crag(16.55,14.0,.9,.26,[.05,.03]);        // 次峰
    const LEFT=crag(15.58,13.58,.68,.22,[-.05,0]);       // 配峰, toward 南廳
    const MID =crag(16.72,13.58,.46,.2,[.05,-.03]);      // stepping down toward the east
    rock(.18,1.6,.7,1.3,17.0,P.wy+.06,13.42,-.15); rock(.14,1.5,.6,1.2,16.85,P.wy+.02,13.2,-.2);   // the low east foot, entering the water
    rock(.15,1.6,.75,1.2,15.66,P.wy+.1,13.18,-.1);                                                  // the low front-west foot
    // caves: the big one on the main peak's face is where the water comes out
    cave(16.2,P.wy+.86,13.47,.09,.11,0); cave(15.66,P.wy+.48,13.3,.06,.05,.3); cave(16.68,P.wy+.55,13.62,.05,.07,-.3); cave(15.95,P.wy+.22,13.17,.045,.035,0);
    // 磯石 out in the water, mossy on top
    rock(.13,1.6,.55,1.2,17.45,P.wy-.02,12.5,0); rock(.1,1.4,.6,1.2,15.4,P.wy-.02,12.4,0);
    // moss cushions in the hollows
    const cushion=(x,y,z,n=4)=>{ for(let i=0;i<n;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(.035+rnd()*.035,8,5),rnd()<.4?mossLt:mossM); m.scale.y=.4; m.position.set(x+(rnd()-.5)*.14,y+rnd()*.02,z+(rnd()-.5)*.12); scene.add(m); } };
    for(const L of [...MAIN.ledges,...SEC.ledges,...LEFT.ledges,...MID.ledges]) cushion(L[0],L[1],L[2],3);
    for(const C of [MAIN.top,SEC.top,LEFT.top]) cushion(C[0],C[1]-.03,C[2],4);

    /* ---- plants on the rocks, and the things that sway in the wind (SWAY) */
    const SWAY=[]; const sway=(g,amp=.06)=>{ ZL_DYN.push(g); SWAY.push({g,amp,ph:rnd()*6,rx:g.rotation.x,rz:g.rotation.z}); return g; };
    const fernLt=new THREE.MeshStandardMaterial({map:fernTex,transparent:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.85,color:0xc4e29a});
    const fernClump=(x,y,z,s,n=7,droop=.25)=>{ const g=group(x,y,z,rnd()*6); g.scale.setScalar(s);
      for(let i=0;i<n;i++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.13,.42,1,6),i%3?fernLt:fernM); pl.geometry.translate(0,.21,0); const pa=pl.geometry.attributes.position; for(let k=0;k<pa.count;k++){ const v=pa.getY(k)/.42; pa.setZ(k,-droop*v*v); } pl.geometry.computeVertexNormals();
        pl.rotation.order='YXZ'; pl.rotation.y=i/n*6.28+rnd()*.4; pl.rotation.x=-(.15+rnd()*.55); g.add(pl); } return sway(g,.05); };
    // 文竹 (asparagus fern): tiers of fine, flat, light-green sprays on thin wiry stems
    const featherTex=ctex(128,64,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#6f9a3c'; g.lineWidth=1.2; g.beginPath(); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke();
      for(let i=0;i<220;i++){ const x=Math.random()*w, y=h/2+(Math.random()-.5)*h*.85*(1-Math.abs(x/w-.5)), a=Math.random()*6.28; g.strokeStyle=Math.random()<.5?'#8fbf52':'#a9d466'; g.lineWidth=1; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*4,y+Math.sin(a)*4); g.stroke(); } });
    const featherM=new THREE.MeshStandardMaterial({map:featherTex,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.8});
    const feather=(x,y,z,s,tiers=5)=>{ const g=group(x,y,z,rnd()*6); g.scale.setScalar(s); const stemM=M(0x5d7a34,.8);
      for(let st=0;st<3;st++){ const a=st*2.1+rnd(), lean=.15+rnd()*.2, hgt=.4+rnd()*.35; limb([[0,0,0],[Math.cos(a)*lean*.4,hgt*.5,Math.sin(a)*lean*.4],[Math.cos(a)*lean,hgt,Math.sin(a)*lean]],.004,.003,stemM,g,4);
        for(let k=0;k<tiers;k++){ const f=(k+1)/(tiers+.5), sp=new THREE.Mesh(new THREE.PlaneGeometry(.26*(1.1-f*.5),.12),featherM); sp.position.set(Math.cos(a)*lean*f,hgt*f,Math.sin(a)*lean*f); sp.rotation.set(-Math.PI/2+(rnd()-.5)*.3,0,a+k*1.3); g.add(sp); } }
      return sway(g,.08); };
    // 六月雪 (serissa): a little woody shrub, tiny leaves, white flowers in early summer
    const serissa=(x,y,z,s)=>{ const g=group(x,y,z,rnd()*6); g.scale.setScalar(s); limb([[0,0,0],[.04,.1,0],[-.02,.2,.02],[.05,.28,0]],.02,.008,barkM,g,5); limb([[.0,.14,0],[-.12,.2,.03],[-.18,.22,0]],.01,.005,barkM,g,4);
      const pads=[[-.18,.24,0,.12],[.05,.32,0,.14],[.1,.22,.06,.1]]; for(const [a,b,c,d] of pads) pad(a,b,c,d,0x355e2c,g,t,8,.6); blossoms(scatter(pads,40,.03),0xf8f6f0,.012,m=>m>=4&&m<=7,g,'flat'); return g; };
    // 青楓 (Japanese maple): fine twigs, star leaves in soft tiers; the leaves change colour with the month
    const MAPLE_C=m=>m>=3&&m<=4?0x9cc75a:m>=5&&m<=9?0x5f8f3c:m===10?0xd08a2a:m===11?0xc8402a:m===12?0xa8301e:0x8a3c26;
    const mapleM=M(MAPLE_C(month()),.75,{side:THREE.DoubleSide});
    const maple=(x,y,z,s,rot)=>{ const g=group(x,y,z,rot); g.scale.setScalar(s);
      limb([[0,0,0],[.06,.18,0],[.02,.4,.03],[.12,.62,0],[.1,.8,-.02]],.035,.01,smoothBarkM,g,6); limb([[.03,.38,.02],[-.2,.52,.05],[-.36,.6,.02]],.016,.006,smoothBarkM,g,5); limb([[.1,.58,0],[.32,.66,-.04],[.42,.74,0]],.014,.005,smoothBarkM,g,5);
      const leafG=new THREE.CircleGeometry(.03,5); const geos=[]; for(const [cx2,cy,cz2,rad,n] of [[-.34,.6,.02,.2,70],[.4,.74,0,.18,60],[.1,.86,-.02,.22,80],[.05,.62,.12,.15,40]]) for(let i=0;i<n;i++){ const gg=leafG.clone(); const a=rnd()*6.28, rr=rad*Math.sqrt(rnd()); gg.rotateX(-Math.PI/2+(rnd()-.5)*.8); gg.rotateY(rnd()*6); gg.translate(cx2+Math.cos(a)*rr,cy+(rnd()-.5)*.06,cz2+Math.sin(a)*rr*.8); geos.push(gg); }
      const lv=new THREE.Mesh(mergeGeos(geos),mapleM); lv.castShadow=true; g.add(lv); let tt=0; ZL_ANIM.push(dt=>{ if((tt+=dt)>600){ tt=0; mapleM.color.setHex(MAPLE_C(month())); } }); return sway(g,.025); };
    // 薜荔 (creeping fig): strands of small round leaves hanging down the rock faces
    const figM=M(0x3a5a2a,.7,{side:THREE.DoubleSide});
    const ivy=(x,y,z,len,dx,dz)=>{ const pts=[]; for(let i=0;i<=6;i++){ const f=i/6; pts.push(V3(x+dx*f+(rnd()-.5)*.02,y-len*f,z+dz*f+(rnd()-.5)*.02)); } const c=new THREE.CatmullRomCurve3(pts), geos=[];
      for(let i=0;i<len*90;i++){ const p=c.getPointAt(i/(len*90)), gg=new THREE.CircleGeometry(.011+rnd()*.007,6); gg.rotateY(rnd()*6); gg.rotateX((rnd()-.5)*1.2); gg.translate(p.x+(rnd()-.5)*.025,p.y,p.z+(rnd()-.5)*.025); geos.push(gg); }
      const m=new THREE.Mesh(mergeGeos(geos),figM); scene.add(m); };
    // pines (黑松): a curving trunk, horizontal branches, flat cloud-pads of needles
    const pine=(x,y,z,s,rot,shape='up',leaf=0x2c4a28)=>{ const g=group(x,y,z,rot); g.scale.setScalar(s);
      const T={leaf,r0:.07,r1:.022,flare:.12,lumps:13,flat:.34,trunk:null,branches:[],pads:[]};
      if(shape==='cliff'){ T.trunk=[[0,0,0],[.12,.08,0],[.3,.05,.02],[.48,-.06,0],[.62,-.22,.03],[.7,-.38,0]];
        T.branches=[[[[.3,.06,0],[.32,.2,-.12],[.28,.28,-.22]],.025,.01],[[[.5,-.06,0],[.58,.04,.14],[.66,.08,.22]],.022,.009]];
        T.pads=[[.28,.3,-.24,.17],[.68,.1,.24,.16],[.72,-.36,0,.2],[.14,.16,.06,.13]]; }
      else { T.trunk=[[0,0,0],[.06,.14,0],[.18,.3,.02],[.22,.48,0],[.34,.6,-.02]];
        T.branches=[[[[.15,.26,0],[-.05,.36,.06],[-.2,.36,.1]],.025,.01],[[[.22,.44,0],[.42,.5,-.08],[.55,.48,-.1]],.022,.009]];
        T.pads=[[-.2,.38,.1,.17],[.55,.5,-.1,.16],[.34,.66,-.02,.2],[.12,.5,.08,.13]]; }
      T.pads=T.pads.map(([a,b,c,d])=>[a,b,c,d*1.35]); oldTree(T,g,t); return g; };
    const ledge=(C,i)=>C.ledges[Math.min(i,C.ledges.length-1)]||[C.top[0],C.top[1]-.2,C.top[2]];
    // placing them: the big masses of green low and to the sides, the trees on the shoulders, never on a summit
    { const L=ledge(MAIN,1); pine(L[0]-.05,L[1],L[2]-.04,.85,Math.PI*.85,'cliff'); }           // 懸崖松 out over the front-west water
    { const L=ledge(SEC,0); maple(L[0]+.05,L[1]-.02,L[2]+.02,.95,.6); }                         // 青楓 on the second peak's east shoulder
    { const L=ledge(LEFT,0); const g=group(L[0],L[1],L[2],.9); g.scale.setScalar(.5); oldTree(SP.zhenbai,g,t); }   // 真柏 on the 配峰
    { const L=ledge(MID,0); pine(L[0],L[1],L[2],.5,.5,'up'); }                                  // a small pine on the step down
    for(const [x,z,y,s] of [[16.42,13.4,.2,1.25],[15.8,13.32,.18,1.1],[16.95,13.55,.15,1.0],[15.5,13.75,.32,1.0],[16.3,13.9,.62,.85],[16.75,13.88,.42,.9],[15.62,13.95,.55,.8],[17.08,13.72,.1,.95]]) fernClump(x,P.wy+y,z,s);
    for(const [x,z,y,s] of [[16.5,13.55,.5,1.0],[15.72,13.66,.62,.85],[16.9,13.45,.22,.9],[16.08,13.6,.98,.6]]) feather(x,P.wy+y,z,s);
    for(const [x,z,y,s] of [[16.6,13.28,.1,.9],[15.86,13.5,.42,.8],[16.4,13.82,.78,.7],[17.12,13.38,.08,.8]]) serissa(x,P.wy+y,z,s);
    ivy(15.9,P.wy+.9,13.62,.55,-.04,-.1); ivy(16.45,P.wy+.7,13.66,.5,.03,-.12); ivy(15.55,P.wy+.55,13.45,.45,-.05,-.06); ivy(16.78,P.wy+.5,13.5,.42,.06,-.08); ivy(16.95,P.wy+.3,13.95,.3,.08,.04);
    const sax=M(0x3f5f35,.8,{side:THREE.DoubleSide}); for(const [x,z,y] of [[16.25,13.16,.08],[17.0,13.2,.1],[15.55,13.3,.06]]){ const g=group(x,P.wy+y,z,0); for(let k=0;k<7;k++){ const l=new THREE.Mesh(new THREE.CircleGeometry(.018+rnd()*.01,8),sax); l.rotation.x=-.5; l.position.set((rnd()-.5)*.1,.01,(rnd()-.5)*.08); l.rotation.z=rnd()*6; g.add(l); } }
    const flag=M(0x5f8a3a,.7,{side:THREE.DoubleSide}); for(const [x,z] of [[15.52,13.12],[17.18,13.25],[17.5,12.55],[15.45,12.45]]){ const g=group(x,P.wy-.02,z,rnd()*6); for(let k=0;k<11;k++){ const b=new THREE.Mesh(new THREE.PlaneGeometry(.012,.22+rnd()*.12),flag); b.geometry.translate(0,.12,0); b.rotation.set((rnd()-.5)*.5,k*.6,(rnd()-.5)*.5); g.add(b); } sway(g,.07); }
    /* ---- d 越南式假山水（hòn non bộ，試做）：海上三山。淺色石灰岩直立出水，水線處被浪蝕進去一圈；一主二客三座島，中間留開闊的水面和水道；
       山頂與石階上叢生小樹，一株榕樹抱石、根沿石壁垂到水裡；水從主峰半腰的洞口落下。池後是一片暗竹，讓淺色的石頭跳出來。 */
    let limeM=null;
    function vietIslands(){
      const limeTex=ctex(512,512,(g,w,h)=>{ g.fillStyle='#a5a294'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(61);
        for(let k=0;k<900;k++){ const v=Rr(); g.fillStyle=v<.42?`rgba(98,97,88,${.06+Rr()*.13})`:v<.85?`rgba(206,202,186,${.07+Rr()*.16})`:`rgba(164,126,84,${.05+Rr()*.12})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,6+Rr()*30,4+Rr()*18,(Rr()-.5)*.8,0,7); g.fill(); }
        for(let k=0;k<150;k++){ const x=Rr()*w, y=Rr()*h, l=40+Rr()*180, a=.08+Rr()*.22; const gr=g.createLinearGradient(0,y,0,y+l); gr.addColorStop(0,`rgba(52,54,48,${a})`); gr.addColorStop(1,'rgba(52,54,48,0)'); g.fillStyle=gr; g.fillRect(x,y,2+Rr()*9,l); }
        for(let k=0;k<70;k++){ g.strokeStyle=`rgba(48,48,42,${.25+Rr()*.35})`; g.lineWidth=.8+Rr()*2; g.beginPath(); let x=Rr()*w, y=Rr()*h; const flat=Rr()<.45; g.moveTo(x,y); for(let q=0;q<6;q++){ x+=flat?12+Rr()*20:(Rr()-.5)*18; y+=flat?(Rr()-.5)*8:9+Rr()*18; g.lineTo(x,y); } g.stroke(); } });
      limeM=std(limeTex,1,1,{roughness:.96}); const notchM=M(0x4a4a40,.55), holeM=new THREE.MeshBasicMaterial({map:ctex(128,128,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(29); for(let i=0;i<26;i++){ const a=Rr()*6.28, q=Rr()*17, x=64+Math.cos(a)*q, y=66+Math.sin(a)*q*1.2, r=16+Rr()*16, gr=g.createRadialGradient(x,y,r*.25,x,y,r); gr.addColorStop(0,'rgba(20,20,15,.42)'); gr.addColorStop(1,'rgba(30,29,22,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); } }),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
      const smooth=(a,b,v)=>{ const q=Math.max(0,Math.min(1,(v-a)/(b-a))); return q*q*(3-2*q); };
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
      GL.forEach((L,k)=>{ if(!L.length) return; const m=new THREE.Mesh(mergeGeos(L),TN[k]); m.castShadow=m.receiveShadow=true; m.userData=t; scene.add(m); L.forEach(g=>g.dispose()); });
      // one red-leaved maple would be foreign here; a few ferns and sweet flags stay at the waterline
      for(const [x,z,s] of [[16.62,13.95,.55],[15.5,13.5,.5],[17.3,13.62,.4]]) fernClump(x,P.wy+.12,z,s);
      return {main}; }
    if(VIET){ // take the old mountain out again, then build the islands with their own random numbers
      const old=new Set(scene.children.splice(N0)); for(const o of old) o.parent=null; const inOld=o=>{ while(o){ if(old.has(o)) return true; o=o.parent; } return false; };
      for(let i=pickables.length-1;i>=0;i--) if(inOld(pickables[i])) pickables.splice(i,1); for(let i=SWAY.length-1;i>=0;i--) if(old.has(SWAY[i].g)) SWAY.splice(i,1); for(let i=ZL_DYN.length-1;i>=0;i--) if(inOld(ZL_DYN[i])) ZL_DYN.splice(i,1);
      const keepS=rndS; rndS=2026; VI=vietIslands(); rndS=keepS; }
    if(PHOTO){ // 池邊：一圈疊起來的石灰石，外高內低；石後填土
      const keepS=rndS, shoreM=limeM.clone(); shoreM.color.setHex(0xdad9d4); if(STONE) GLAMP.on(shoreM); rndS=515; const outer=new THREE.Shape(), hole=new THREE.Path(); for(let i=0;i<=64;i++){ const a=i/64*Math.PI*2, f=(q)=>[POND.x+Math.cos(a)*(pondR(a)+q)-cx,-(POND.z+Math.sin(a)*(pondR(a)+q)-cz)]; i?outer.lineTo(...f(.2)):outer.moveTo(...f(.2)); i?hole.lineTo(...f(.02)):hole.moveTo(...f(.02)); }
      outer.holes.push(hole); const bank=new THREE.Mesh(new THREE.ExtrudeGeometry(outer,{depth:.33,bevelEnabled:false}),M(0x4d483c,1)); bank.rotation.x=-Math.PI/2; bank.position.set(cx,.01,cz); bank.receiveShadow=true; bank.userData=t; scene.add(bank); pickables.push(bank);
      const stone=(x,y,z,r,sx,sy,sz,ry,moss=.55)=>{ const g=smoothN(stoneGeo(r,3)), o=add(new THREE.Mesh(g,shoreM),x,y,z,t); o.scale.set(sx,sy,sz); o.rotation.y=ry; if(moss<1){ const mc=capOf(g,sx,sy,sz,y,(ny,wy,h)=>ny+(h-.5)*.35>moss+.3,.004); if(mc){ const m=new THREE.Mesh(smoothN(mc),mossM); m.receiveShadow=true; o.add(m); } } return o; };
      for(const [n,off,y,r,sy] of [[33,.2,.1,.2,.85],[29,.13,.34,.16,.72]]) for(let i=0;i<n;i++){ const a=(i+(y>.2?.5:0)+(rnd()-.5)*.35)/n*Math.PI*2, q=pondR(a)+off, s=.8+rnd()*.5; stone(POND.x+Math.cos(a)*q,y+(rnd()-.5)*.03,POND.z+Math.sin(a)*q,r*s,1.25,sy,.95,-a+Math.PI/2+(rnd()-.5)*.4,1); }
      // 草地上的景石：三組，每組一高一低一臥
      for(const [x,z,s] of DEEP?[[18.5,8.7,.75],[20.8,10.98,.9],[18.65,13.9,.9]]:[[18.35,8.35,.8],[22.75,12.0,1],[18.75,14.75,1.1]]){ const a=rnd()*6; stone(x,.2*s,z,.2*s,.85,1.75,.75,a,1); stone(x+.27*s*Math.cos(a),.1*s,z+.27*s*Math.sin(a),.16*s,1.3,.95,.95,a+1,1); stone(x+.3*s*Math.cos(a+2),.05*s,z+.3*s*Math.sin(a+2),.12*s,1.5,.7,1,a+2,1); OB(x-.3*s,x+.3*s,z-.3*s,z+.3*s); }
      // 四組立石（和假山同一種石灰石）：主石立、次石依、臥石伏，都半埋在蕨叢裡
      if(STONE) for(const [X,Z,S] of [
        [16.4,6.55,[[0,0,.27,.95,2.1,.7,.4],[.3,.2,.2,1.1,1.35,.8,1.2],[-.22,.3,.17,1.4,.75,1,2.2],[.42,-.16,.12,1.3,.7,1,.2]]],       // 藤椅背後
        [20.95,12.75,[[0,0,.19,.62,3.3,.55,.3],[.24,.12,.16,.65,2.3,.6,1.4],[-.14,.26,.14,.8,1.4,.7,2.5],[.1,-.27,.13,1.4,.7,1,.6]]],  // 竹前石筍
        [22.45,11.2,[[0,0,.22,.95,1.7,.75,2.6],[.3,.1,.17,1.3,.9,.9,.8],[-.22,-.14,.12,1.4,.7,1,1.9]]]]){ for(const [a,b,r,sx,sy,sz,ry] of S) stone(X+a,r*sy*.72,Z+b,r,sx,sy,sz,ry,1); OB(X-.35,X+.35,Z-.3,Z+.3); }
      // 觀音像：掃描模型（公開授權）精簡成四萬五千面；guanyin.bin 依序是座標、貼圖座標、頂點色（把拍攝時的明暗拉勻）、面、法線
      if(STONE) (async()=>{ const b=await (await fetch('guanyin.bin')).arrayBuffer(), [n,m]=new Uint32Array(b,0,2); let o=8; const F=(T,k,c=n)=>{ const a=new T(b,o,c*k); o+=a.byteLength; return a; }, g=new THREE.BufferGeometry(), A=(a,k)=>new THREE.BufferAttribute(a,k,true);
        g.setAttribute('position',A(F(Int16Array,3),3)); g.setAttribute('uv',A(F(Uint16Array,2),2)); g.setAttribute('color',A(F(Uint16Array,3),3)); g.setIndex(new THREE.BufferAttribute(F(Uint16Array,1,m),1)); g.setAttribute('normal',A(F(Int8Array,3),3));
        const tx=await new THREE.TextureLoader().loadAsync('guanyin.jpg'); tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=8; const s=new THREE.Mesh(g,GLAMP.on(new THREE.MeshStandardMaterial({map:tx,vertexColors:true,color:new THREE.Color(12.15,11.97,11.52),roughness:.72,envMapIntensity:.6,side:THREE.DoubleSide})));
        s.scale.setScalar(1.22); s.position.set(GYP[0],.535,GYP[1]); s.rotation.y=GYP[2]; s.castShadow=s.receiveShadow=true; scene.add(s); renderer.shadowMap.needsUpdate=true; })().catch(e=>console.warn('guanyin',e));
      rndS=keepS; }
    // water lilies in the open water
    const padM=M(0x3d6b2f,.6,{side:THREE.DoubleSide}); const LILY=[[17.55,12.2,.09],[15.3,12.15,.08],[17.65,13.1,.075],[16.6,12.3,.065],[17.7,14.3,.07]];
    for(const [x,z,r] of LILY){ const m=new THREE.Mesh(new THREE.CircleGeometry(r,14,.3,Math.PI*2-.3),padM); m.rotation.x=-Math.PI/2; m.rotation.z=rnd()*6; add(m,x,P.wy+.004,z); }
    lathe([[0,0],[.025,.01],[.04,.035],[.03,.05]],M(0xf0b8c8,.5),17.55,P.wy+.01,12.2,null,scene,8);

    /* ---- 池後的背景（試做，還沒選定）：網址加 ?rock=a｜b｜c 看三種樣子，不加就是現況。
       a 竹林：沿兩面牆一道連續的竹叢，外高內低，前面一層矮灌木和蕨
       b 粉牆：池後一道 L 型白灰矮牆當底，牆前幾竿疏竹、兩塊立石
       c 遠山：池後牆角疊一列高的遠山石，往兩邊低下去，石後襯竹、石腳有蕨
       每叢竹併成兩個網格（竿、葉），其餘不動的由 optimizeScene() 併掉 */
    const bakeGeos=(geos,mat,p,cast=true)=>{ const m=new THREE.Mesh(mergeGeos(geos),mat); m.castShadow=cast; m.receiveShadow=true; p.add(m); for(const g of geos) g.dispose(); return m; };
    function backdrop(kind){
      const bambooTex=ctex(256,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(19);
        g.strokeStyle='#6d7a3c'; g.lineWidth=2.5; g.beginPath(); g.moveTo(w/2,h); g.quadraticCurveTo(w*.54,h*.5,w*.47,h*.1); g.stroke();
        for(let i=0;i<46;i++){ const y=h*(.08+.8*Rr()), x=w*(.5+(Rr()-.5)*.08), a=(Rr()<.5?-1:1)*(.35+Rr()*1.0), l=70+Rr()*50, wd=9+Rr()*5, c=Rr();
          g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=c<.35?'#42602f':c<.7?'#567a3c':c<.92?'#74934c':'#9a9850'; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(wd,-l*.35,0,-l); g.quadraticCurveTo(-wd,-l*.35,0,0); g.fill(); g.restore(); } });
      const lm=c=>new THREE.MeshStandardMaterial({map:bambooTex,color:c,emissive:c,emissiveMap:bambooTex,emissiveIntensity:0,alphaTest:.35,side:THREE.DoubleSide,roughness:.75});
      const LV={}; Object.assign(LV,{dark:lm(0x8c9f8c),mid:lm(0xc2cfae)}); const culmM=M(0x7c8a44,.6);
      ZL_ANIM.push(()=>{ const e=.03+.13*Math.min(1,SKY_DAY); for(const k in LV) LV[k].emissiveIntensity=e; });
      // one clump of bamboo: thin culms that lean out and nod at the tip, sprays of narrow leaves from the lower third up
      const bamboo=(x,z,h,n,rx,rz,tone,bare=.25,lean=[0,0])=>{ const g=group(x,0,z,0), cg=[], lg=[], up=V3(0,1,0);
        for(let i=0;i<n;i++){ const a=rnd()*6.28, q=Math.sqrt(rnd()), bx0=Math.cos(a)*q*rx, bz0=Math.sin(a)*q*rz, H1=h*(.72+rnd()*.32), dx=(Math.cos(a)*.1+(rnd()-.5)*.16)*h*.5+lean[0], dz=(Math.sin(a)*.05+(rnd()-.5)*.1)*h*.5+lean[1];
          const c=new THREE.CatmullRomCurve3([V3(bx0,0,bz0),V3(bx0+dx*.12,H1*.45,bz0+dz*.12),V3(bx0+dx*.45,H1*.85,bz0+dz*.45),V3(bx0+dx,H1,bz0+dz)]);
          cg.push(new THREE.TubeGeometry(c,8,.008+rnd()*.005,5,false));
          const m=Math.round(H1*(11+rnd()*3)); for(let k=0;k<m;k++){ const f=bare+(1-bare)*(k+rnd()*.6)/m, p=c.getPointAt(Math.min(1,f)), s=.4+rnd()*.2, gg=new THREE.PlaneGeometry(s,s,1,2), pa=gg.attributes.position;
            gg.translate(0,s*.48,0); for(let v=0;v<pa.count;v++){ const t=pa.getY(v)/s; pa.setZ(v,-s*.3*t*t); }
            gg.rotateX(-1.0-rnd()*1.25); gg.rotateY(rnd()*6.28); gg.computeVertexNormals(); gg.translate(p.x,p.y,p.z);
            const na=gg.attributes.normal; for(let v=0;v<na.count;v++){ const nn=V3(na.getX(v),na.getY(v),na.getZ(v)); if(nn.y<0) nn.negate(); nn.lerp(up,.45).normalize(); na.setXYZ(v,nn.x,nn.y,nn.z); } lg.push(gg); } }
        bakeGeos(cg,culmM,g); bakeGeos(lg,LV[tone],g); g.children.forEach(m=>m.userData=tag('vgbamboo')); pickables.push(...g.children); return sway(g,.012); };
      // low, dark, rounded shrubs that hide the feet of the bamboo
      const shrub=(x,z,s,c=0x35592c)=>{ const g=group(x,0,z,rnd()*6); pad(0,s*.45,0,s,c,g,t,12,.85); pad(0,s*.75,0,s*.75,c,g,t,8,.8); };
      // 遠山石: tall split stones, grey and only thinly mossed, so they read as further away than the green hill in the pool
      const farTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#7f827c'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(83);
        for(let k=0;k<700;k++){ const v=Rr(); g.fillStyle=v<.5?`rgba(66,68,64,${.08+Rr()*.16})`:`rgba(168,170,160,${.08+Rr()*.16})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,3+Rr()*14,4+Rr()*22,(Rr()-.5)*.9,0,7); g.fill(); }
        for(let k=0;k<46;k++){ g.strokeStyle=`rgba(44,46,43,${.25+Rr()*.4})`; g.lineWidth=.8+Rr()*1.8; g.beginPath(); let x=Rr()*w, y=Rr()*h; g.moveTo(x,y); for(let q=0;q<4;q++){ x+=(Rr()-.5)*26; y+=8+Rr()*18; g.lineTo(x,y); } g.stroke(); } });
      const farM=std(farTex,1,1,{roughness:1}), farMoss=std(mossTex,2,2,{roughness:1,color:0xa9bba2});
      const peak=(x,z,h,r,ry,base=0,moss=.5)=>{ const geo=new THREE.IcosahedronGeometry(1,5), a=geo.attributes.position, S=[rnd()*9,rnd()*9,rnd()*9];
        for(let i=0;i<a.count;i++){ let px=a.getX(i), py=a.getY(i), pz=a.getZ(i); const an=Math.atan2(pz,px), u=(py+1)/2;       // u: 0 foot – 1 summit
          const top=1-.3*Math.max(0,Math.sin(an+S[1]))-.16*Math.max(0,Math.sin(an*2+S[2]));                    // the summit is broken off at a slant
          const taper=1-.42*Math.pow(u,1.6), ribs=1+.17*Math.sin(an*2+S[0]+u*2.2)+.1*Math.sin(an*5+S[1]+Math.sin(u*6)*1.2)+.045*Math.sin(an*11-u*5+S[2]), steps=1+.1*Math.sin(u*9+an*1.7+S[2])+.05*Math.sin(u*21-an*2+S[0]);
          const rad=Math.pow(Math.max(0,1-py*py),.22)/Math.max(.001,Math.hypot(px,pz)), k=rad*taper*ribs*steps; if(u>.55) py-=(u-.55)*1.6*(1-top);
          a.setXYZ(i,px*k,py,pz*k); }
        geo.computeVertexNormals(); smoothN(geo); { const p2=geo.attributes.position, uv=geo.attributes.uv; for(let i=0;i<p2.count;i++) uv.setXY(i,(Math.atan2(p2.getZ(i),p2.getX(i)))*.6,p2.getY(i)*h*.45); }
        for(let i=0;i<a.count;i+=3){ const uv=geo.attributes.uv, u0=[0,1,2].map(j=>uv.getX(i+j)); if(Math.max(...u0)-Math.min(...u0)>1.8) for(let j=0;j<3;j++) if(u0[j]<0) uv.setX(i+j,u0[j]+3.77); }
        const o=add(new THREE.Mesh(geo,farM),x,base+h/2-.04,z,t); o.scale.set(r*1.15,h/2,r); o.rotation.y=ry;
        const mc=capOf(geo,r*1.15,h/2,r,base+h/2,(ny,wy,hs)=>ny+(hs-.5)*.35>moss,.012); if(mc){ const m=new THREE.Mesh(smoothN(mc),farMoss); m.receiveShadow=true; o.add(m); } return o; };

      if(kind==='a'||kind==='d'){
        // back row tall and dark, front row lower and lighter: one unbroken screen, highest in the corner
        for(const [x,z,h] of [[14.16,12.3,1.75],[14.2,12.75,2.25],[14.2,13.55,2.55],[14.2,14.35,2.8],[14.35,15.2,2.95]]) bamboo(x,z,h,15,.18,.42,'dark',.18,[.06,-.02]);
        for(const [x,h] of [[15.25,2.8],[16.1,2.5],[16.95,2.15],[17.75,1.8]]) bamboo(x,15.2,h,15,.42,.05,'dark',.18,[0,-.12]);
        for(const [x,z,h] of [[14.44,12.85,1.35],[14.48,13.9,1.65],[14.6,15.1,1.9]]) bamboo(x,z,h,9,.1,.38,'mid',.15,[.08,0]);
        for(const [z,s] of [[12.05,.24],[12.5,.3],[12.95,.27],[13.5,.34],[14.1,.29],[14.65,.34]]) shrub(14.5,z,s,z*10%2<1?0x35592c:0x476f35);
      }
      if('eghijlmnopqr'.includes(kind)){
        // 修剪過的樹籬（順化老宅的茶樹籬）：一道 L 型、平頂、顏色單純的深綠，不用散開的葉子
        const HH=kind==='e'?1.62:1.38, run=(a,b,c,d)=>hedgeBox(a,b,c,d,HH,tag('vgbamboo'));
        if(kind<'l'){ run(14.02,14.5,11.75,15.28); run(14.5,18.2,15.17,15.29); }
        if(kind!=='e'){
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
          if(kind>='o') grove([...Array(13)].map((_,i)=>{ const a=i*2.4, q=.07+.03*i%.24; return [21.35+Math.cos(a)*q,13.4+Math.sin(a)*q,4.1+((i*7)%13)/13*1.6,Math.cos(a)*(.35+(i%4)*.16)-.12,Math.sin(a)*(.3+(i%3)*.15)-.3]; }),true);
          if(kind==='h') grove([[16.95,15.22,2.5,.08,-.26],[17.14,15.22,2.15,.18,-.22],[16.78,15.22,2.25,-.1,-.2]]);
        }
      }
      if(kind==='f'){
        // 素牆：越南宅院的屏風牆（bình phong）簡化成一道 L 型的舊石灰牆，紅瓦色壓頂，牆前不種東西
        const lime=std(ctex(512,512,(g,w,h)=>{ g.fillStyle='#cfc4a6'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(41);
          for(let k=0;k<260;k++){ g.fillStyle=Rr()<.5?`rgba(166,152,120,${.04+Rr()*.1})`:`rgba(228,220,196,${.05+Rr()*.12})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,20+Rr()*60,10+Rr()*34,Rr()*3,0,7); g.fill(); } }),1,1,{roughness:.96});
        const capT=M(0x9a5238,.8), foot=M(0x7d7a72,.95), HH=1.62, x0=14.2, z1=15.23;
        bx(.14,HH,z1-11.6,lime,x0,HH/2,(z1+11.6)/2,t); bx(18.25-x0,HH,.09,lime,(18.25+x0)/2,HH/2,z1,t); bx(.17,.3,z1-11.6,foot,x0,.15,(z1+11.6)/2); bx(18.25-x0,.3,.12,foot,(18.25+x0)/2,.15,z1);
        bx(.26,.05,z1-11.52,capT,x0,HH+.025,(z1+11.52)/2); bx(18.32-x0,.05,.18,capT,(18.32+x0)/2,HH+.025,z1-.02); bx(.13,.045,z1-11.52,capT,x0,HH+.07,(z1+11.52)/2); bx(18.32-x0,.045,.1,capT,(18.32+x0)/2,HH+.07,z1);
      }
      if(kind==='b'){
        const lime=std(ctex(512,512,(g,w,h)=>{ g.fillStyle='#e6e1d5'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(41);
          for(let k=0;k<240;k++){ g.fillStyle=Rr()<.5?`rgba(200,192,176,${.05+Rr()*.12})`:`rgba(246,243,236,${.06+Rr()*.14})`; g.beginPath(); g.ellipse(Rr()*w,Rr()*h,20+Rr()*60,8+Rr()*30,Rr()*3,0,7); g.fill(); } }),1,1,{roughness:.95});
        const capT=M(0x9a5238,.8), foot=M(0x7d7a72,.95), HH=1.9, x0=14.16, z1=15.23;
        bx(.12,HH,z1-11.5,lime,x0,HH/2,(z1+11.5)/2,t); bx(18.3-x0,HH,.1,lime,(18.3+x0)/2,HH/2,z1,t);
        bx(.15,.32,z1-11.5,foot,x0,.16,(z1+11.5)/2); bx(18.3-x0,.32,.13,foot,(18.3+x0)/2,.16,z1);
        bx(.26,.05,z1-11.4,capT,x0,HH+.025,(z1+11.4)/2); bx(18.4-x0,.05,.2,capT,(18.4+x0)/2,HH+.025,z1-.02); bx(.14,.05,z1-11.4,capT,x0,HH+.07,(z1+11.4)/2); bx(18.4-x0,.05,.11,capT,(18.4+x0)/2,HH+.07,z1);
        bamboo(14.42,14.75,2.5,8,.1,.3,'mid',.3,[.12,-.05]); bamboo(14.42,12.15,1.7,5,.08,.2,'mid',.35,[.1,0]); bamboo(17.6,15.1,1.95,5,.2,.05,'mid',.35,[0,-.1]);
        peak(14.55,13.75,1.35,.22,.4); peak(14.5,13.35,.8,.17,1.6); shrub(14.48,13.0,.2); shrub(14.5,14.2,.22,0x476f35);
      }
      if(kind==='c'){
        // the range: highest in the corner, stepping down along both walls, sitting on and behind the back rim
        for(const [x,z,h,r,ry] of [[14.5,14.98,2.35,.48,.3],[15.05,15.12,1.85,.36,1.9],[14.56,14.32,1.85,.42,2.6],[15.6,15.2,1.35,.32,.8],[14.6,13.66,1.4,.38,4.1],[16.12,15.2,.98,.28,3.3],[14.58,13.08,1.05,.32,1.2],[16.6,15.18,.72,.22,5.0],[14.55,12.58,.72,.25,.2],[14.92,14.62,.98,.24,3.7]]) peak(x,z,h,r,ry);
        for(const [x,z,h,n] of [[14.12,14.3,2.75,14],[14.12,13.4,2.5,15],[14.14,12.6,2.15,15],[14.14,12.15,1.65,8],[14.15,15.25,3.0,16]]) bamboo(x,z,h,n,.1,.45,'dark',.5,[-.04,0]);
        for(const [x,h,n] of [[15.1,2.85,14],[15.9,2.6,15],[16.75,2.2,15],[17.5,1.75,9]]) bamboo(x,15.22,h,n,.45,.04,'dark',.42,[0,0]);
        for(const [z,s] of [[12.45,.27],[12.0,.23]]) shrub(14.5,z,s,z>12.2?0x35592c:0x476f35);
        for(const [x,z,s] of [[14.95,14.72,1.0],[15.75,14.95,.9],[14.82,13.6,.85],[16.75,14.98,.85],[14.8,13.05,.8]]) fernClump(x,H+.03,z,s,7,.45);
        // a breath of mist between the pool's hill and the range
        const mm=new THREE.SpriteMaterial({map:ctex(128,64,(g,w,h)=>{ const gr=g.createRadialGradient(64,32,2,64,32,32); gr.addColorStop(0,'rgba(236,242,240,.5)'); gr.addColorStop(1,'rgba(236,242,240,0)'); g.setTransform(2,0,0,1,-64,0); g.fillStyle=gr; g.fillRect(0,0,w,h); g.setTransform(1,0,0,1,0,0); }),transparent:true,depthWrite:false,opacity:.3});
        for(const [x,z,y,w] of [[15.15,14.6,.95,1.5],[15.9,14.85,.75,1.2],[14.9,13.7,.75,1.1]]){ const m=new THREE.Sprite(mm); m.scale.set(w,.38,1); m.position.set(x,y,z); scene.add(m); ZL_DYN.push(m); }
      }
    }

    /* ---- behind the pool: 觀音棕竹 along the 南廳 wall and the 西廂 wall, a quiet green ground for the rocks; the rim softened with moss and ferns */
    for(const [x,z] of [[14.3,12.3],[14.3,13.45],[14.3,14.6],[15.0,15.3],[15.95,15.32],[16.95,15.3],[17.85,15.32]]){ const g=rhapis(x,z,tag('vgbamboo'),null); g.scale.setScalar(.85+rnd()*.3); if(BACK) scene.remove(g); else sway(g,.03); }
    OB(13.95,14.65,11.6,15.45);
    if(BACK){ const keepS=rndS; rndS=777; backdrop(BACK); rndS=keepS; }
    if(!PHOTO){
    for(const [x,z] of [[14.65,15.15],[18.25,15.15],[14.65,11.55]]) for(let i=0;i<5;i++){ const m=new THREE.Mesh(new THREE.SphereGeometry(.05+rnd()*.05,8,5),rnd()<.4?mossLt:mossM); m.scale.y=.3; m.position.set(x+(x<16?1:-1)*(.08+rnd()*.3),H+.035,z+(z>13?-1:1)*(.05+rnd()*.25)); scene.add(m); }
    for(let i=0;i<14;i++){ const along=rnd(), m=new THREE.Mesh(new THREE.SphereGeometry(.03+rnd()*.03,8,5),mossM); m.scale.y=.3; m.position.set(P.x0+.1+along*(W-.2),H+.035,P.z1-.06-rnd()*.25); scene.add(m); }
    fernClump(14.92,H+.02,15.0,1.1,8,.45); fernClump(18.0,H+.02,15.0,1.0,8,.45); fernClump(14.85,H+.02,13.2,.9,7,.45);     // ferns on the rim, arching over into the water
    rock(.16,1.5,.6,1.3,18.12,H+.02,14.85,.0,.4); rock(.12,1.4,.6,1.2,14.78,H+.02,12.1,.0,1.1);                         // stones sitting across the rim
    }
    // the water deepens toward the middle; a dark band on the inside of the basin at the waterline
    { const d=new THREE.Mesh(new THREE.CircleGeometry(1,28),new THREE.MeshBasicMaterial({color:0x14201b,transparent:true,opacity:.55,depthWrite:false})); d.rotation.x=-Math.PI/2; d.scale.set(1.25,1.15,1); d.position.set(cx,.07,cz-.15); scene.add(d);
      const band=M(0x3b3c35,.6); if(!PHOTO){ bx(W-2*R,.07,.01,band,cx,P.wy-.02,P.z0+R+.006); bx(W-2*R,.07,.01,band,cx,P.wy-.02,P.z1-R-.006); bx(.01,.07,D-2*R,band,P.x0+R+.006,P.wy-.02,cz); bx(.01,.07,D-2*R,band,P.x1-R-.006,P.wy-.02,cz); } }
    water.material.color.setHex(0x3f5f52); water.material.opacity=.6;

    /* ---- the waterfall: out of the cave on the main peak, three drops down the front, into the open water.
       each drop is two sheets of streaked water scrolling at different speeds, a white lip where it breaks over the edge,
       a foamy patch where it lands, spray (points that fly and fall), rings of ripples where it hits the pool, and a little mist. */
    const WF=VIET?{x:16.02,hitZ:13.18,steps:[[P.wy+.98,13.56],[P.wy+.5,13.47],[P.wy+.2,13.36],[P.wy,13.2]]}:{x:16.2,hitZ:13.0,steps:[[P.wy+.8,13.5],[P.wy+.5,13.36],[P.wy+.22,13.2],[P.wy,13.02]]};
    if(!FINE) for(let i=0;i<3;i++){ const [y0,z0]=WF.steps[i], [y1,z1]=WF.steps[i+1];
      if(VIET){ if(i<2){ const g=smoothN(stoneGeo(.12,3)), m=add(new THREE.Mesh(g,limeM),WF.x,y1-.05,z1+.05,t); m.scale.set(1.35+i*.25,.5,1.15); } continue; }
      rock(.12,1.8,.32,1.3,WF.x,y1-.03,(z0+z1)/2+.03,.2,0);
      rock(.12,.9,(y0-y1)/.12*.55,.9,WF.x-.16,(y0+y1)/2,(z0+z1)/2+.05,0); rock(.11,.9,(y0-y1)/.11*.55,.9,WF.x+.16,(y0+y1)/2,(z0+z1)/2+.05,0); }
    const streak=(seed,a)=>{ const tx=ctex(64,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(seed);
      g.fillStyle=`rgba(200,222,226,${a*.16})`; g.fillRect(6,0,w-12,h);
      for(let i=0;i<110;i++){ const x=4+Rr()*(w-8), y=Rr()*h, l=18+Rr()*70; const gr=g.createLinearGradient(0,y,0,y+l); gr.addColorStop(0,'rgba(245,250,250,0)'); gr.addColorStop(.5,`rgba(245,250,250,${a*(.4+Rr()*.6)})`); gr.addColorStop(1,'rgba(245,250,250,0)'); g.fillStyle=gr; g.fillRect(x,y,1+Rr()*2.5,l);
        if(y+l>h){ g.fillRect(x,y-h,1+Rr()*2.5,l); } } }); tx.wrapS=tx.wrapT=THREE.RepeatWrapping; return tx; };
    const falls=[]; const wfMat=(tx,o)=>new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:o,depthWrite:false,side:THREE.DoubleSide,color:0xe8f3f4});
    if(!FINE) for(let i=0;i<3;i++){ const [y0,z0]=WF.steps[i], [y1,z1]=WF.steps[i+1], w=.14+i*.04, len=Math.hypot(y0-y1,(z0-z1)*.3);
      // a slightly bowed sheet: the water leaves the lip, curves out, then drops
      const geo=new THREE.PlaneGeometry(w,len,1,8), a=geo.attributes.position; for(let k=0;k<a.count;k++){ const v=(a.getY(k)+len/2)/len; a.setZ(k,-Math.sin((1-v)*Math.PI*.5)*.05*(1+i*.3)); } geo.computeVertexNormals();
      for(const [seed,sp,o,dz] of [[11+i,1.6+i*.2,.78,0],[29+i,2.4+i*.25,.5,-.008]]){ const tx=streak(seed,1); tx.repeat.set(1,len*2.2); const m=new THREE.Mesh(geo,wfMat(tx,o)); m.position.set(WF.x,(y0+y1)/2,z0-.06+dz); m.rotation.y=Math.PI; m.rotation.x=Math.atan2((z0-z1)*.3,y0-y1)*0; m.renderOrder=3; scene.add(m); ZL_DYN.push(m); falls.push({tx,sp}); }
      const lipM=new THREE.Mesh(new THREE.BoxGeometry(w*.9,.008,.03),new THREE.MeshBasicMaterial({color:0xf4f9f9,transparent:true,opacity:.45,depthWrite:false})); lipM.position.set(WF.x,y0+.004,z0-.04); scene.add(lipM); ZL_DYN.push(lipM);
      // foam on the ledge (or the pool) it lands on
      const foamTx=streak(50+i,.8); foamTx.repeat.set(1,.6); const fm=new THREE.Mesh(new THREE.CircleGeometry(.09+i*.03,16),wfMat(foamTx,.7)); fm.rotation.x=-Math.PI/2; fm.position.set(WF.x,y1+.01,z1-.04); scene.add(fm); ZL_DYN.push(fm); falls.push({tx:foamTx,sp:.5,spin:fm}); }
    if(FINE){ /* 瀑布（?rock=q）：水從山腰石縫滲出來，貼著石面往下滑，碰到兩道石唇才離開石頭、散成水簾，落到池面前分成三股。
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
    const spray=new THREE.Points(sprayG,new THREE.PointsMaterial({color:0xf2f8f8,size:FINE?.008:.014,transparent:true,opacity:FINE?.6:.75,depthWrite:false})); spray.frustumCulled=false; scene.add(spray); ZL_DYN.push(spray);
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
    const outIsland=(x,z,m=.14)=>{ for(const I of ISLES) if(((x-I.x)/(I.rx+m))**2+((z-I.z)/(I.rz+m))**2<1){ const a=Math.atan2((z-I.z)/(I.rz+m),(x-I.x)/(I.rx+m)); x=I.x+Math.cos(a)*(I.rx+m+.01); z=I.z+Math.sin(a)*(I.rz+m+.01); } if(PHOTO){ const dx=x-POND.x, dz=z-POND.z, d=Math.hypot(dx,dz), q=pondR(Math.atan2(dz,dx))-.2; if(d>q){ x=POND.x+dx/d*q; z=POND.z+dz/d*q; } } return [x,z]; };
    const clampW=(x,z)=>outIsland(Math.min(IN.x1,Math.max(IN.x0,x)),Math.min(IN.z1,Math.max(IN.z0,z)));
    const ringPt=()=>{ for(;;){ const x=IN.x0+rnd()*(IN.x1-IN.x0), z=IN.z0+rnd()*(IN.z1-IN.z0); if(!inIsland(x,z,.2)&&(!PHOTO||Math.hypot(x-POND.x,z-POND.z)<pondR(Math.atan2(z-POND.z,x-POND.x))-.25)) return [x,z]; } };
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
    addEventListener('pointerdown',()=>{ if(Math.hypot(ME.x-WF.x,ME.z-WF.hitZ)<14) sndStart(); try{ actx&&actx.resume(); }catch{} },true);

    // night: a warm light hidden at the waterline washing up the rocks, one on the falling water, and a soft glow under the water so the koi show
    const up=new THREE.SpotLight(0xffd29a,0,4.5,.75,.6,1.5); up.position.set(17.6,P.wy+.08,12.1); up.target.position.set(16.1,P.wy+.9,13.8); scene.add(up); scene.add(up.target);
    const up2=new THREE.SpotLight(0xffe2b8,0,3.5,.6,.6,1.5); up2.position.set(15.2,P.wy+.06,12.2); up2.target.position.set(15.7,P.wy+.6,13.6); scene.add(up2); scene.add(up2.target);
    const fallL=new THREE.SpotLight(0xf2f8ff,0,2.5,.4,.5,1.5); fallL.position.set(WF.x+.15,P.wy+.06,12.4); fallL.target.position.set(WF.x,P.wy+.45,13.3); scene.add(fallL); scene.add(fallL.target);
    const under=new THREE.PointLight(0xbfe6dc,0,2.8,1.6); under.position.set(16.45,P.wy-.2,12.4); scene.add(under);
    const glowM=new THREE.MeshBasicMaterial({color:0x9fd2c4,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
    const glow=new THREE.Mesh(PHOTO?pondG():new THREE.PlaneGeometry(W-2*R-.1,D-2*R-.1),glowM); glow.rotation.x=-Math.PI/2; glow.position.set(cx,.08,cz); scene.add(glow); ZL_DYN.push(glow);
    const nightK=()=>SKY_DAY<.35?1:SKY_DAY<.6?(.6-SKY_DAY)/.25:0;

    const poolDist=(x,z)=>Math.hypot(Math.max(P.x0-x,0,x-P.x1),Math.max(P.z0-z,0,z-P.z1));
    let fallRip=0, lastMe={x:ME.x,z:ME.z};
    ZL_ANIM.push(dt=>{ dt=Math.min(dt,.1); const now=performance.now(), k=now/1000;
      const near=poolDist(ME.x,ME.z); if(near>9&&!SND.ok) return;
      // the waterfall
      for(const f of falls){ f.tx.offset.y=(k*f.sp)%1; if(f.spin) f.spin.rotation.z=k*.6; }
      for(let i=0;i<SPN;i++){ sprayL[i]-=dt; if(sprayL[i]<=0||sprayP[i*3+1]<P.wy){ respawn(i); continue; } sprayV[i*3+1]-=2.6*dt; sprayP[i*3]+=sprayV[i*3]*dt; sprayP[i*3+1]+=sprayV[i*3+1]*dt; sprayP[i*3+2]+=sprayV[i*3+2]*dt; }
      sprayG.attributes.position.needsUpdate=true; mist.material.opacity=.25+.1*Math.sin(k*1.3);
      if((fallRip-=dt)<=0){ fallRip=.32+rnd()*.2; ripple(WF.x+(rnd()-.5)*.08,WF.hitZ-.02+(rnd()-.5)*.05,.06,.5,1.6); }
      for(const r of RIP){ if(!r.m.visible) continue; r.age+=dt; const q=r.age/r.life; if(q>=1){ r.m.visible=false; continue; } const s=r.size*(.3+q*2.2); r.m.scale.set(s,s,s); r.m.material.opacity=r.a*(1-q)*(1-q); }
      water.material.normalMap.offset.set(k*.012,k*.008);
      // the sound
      if(SND.ok){ const d=Math.hypot(ME.x-WF.x,ME.z-WF.hitZ); SND.g.gain.value+=(Math.max(0,Math.min(.5,.5*(1-(d-.6)/7)))**1.5-SND.g.gain.value)*Math.min(1,dt*3); }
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
        for(const I of ISLES){ const ix=f.x-I.x, iz=f.z-I.z, ie=(ix/(I.rx+.25))**2+(iz/(I.rz+.25))**2; if(ie<1.6){ const n=Math.hypot(ix,iz)||1, w=(1.6-ie)*1.4; ax+=ix/n*w; az+=iz/n*w; } }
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
      if(gk<=0) return;
      // sway
      for(const s of SWAY){ const w=Math.min(9,windAt(k,s.ph)), a=s.amp*(.25+w/6); s.g.rotation.x=s.rx+Math.sin(k*1.3+s.ph)*a*.6; s.g.rotation.z=s.rz+Math.sin(k*1.7+s.ph*1.3)*a; }
      // floating leaves: drift, turn slowly, keep off the island, get pushed by the falling water
      if((FLOAT.t=(FLOAT.t||0)+dt)>600){ FLOAT.t=0; floatSeason(); }
      for(const f of FLOAT){ if(!f.m.visible) continue; f.vx+=(Math.sin(k*.21+f.r*3)*.004+(rnd()-.5)*.003)*dt; f.vz+=(Math.cos(k*.17+f.r*2)*.004+(rnd()-.5)*.003)*dt;
        const dw=Math.hypot(f.x-WF.x,f.z-WF.hitZ); if(dw<.5){ f.vx+=(f.x-WF.x)/dw*.02*dt; f.vz+=(f.z-WF.hitZ)/dw*.02*dt; }
        f.vx*=.995; f.vz*=.995; [f.x,f.z]=clampW(f.x+f.vx,f.z+f.vz); f.r+=dt*.05; f.m.position.set(f.x,P.wy+.003,f.z); f.m.rotation.z=f.r; }
      // the dragonfly
      if(DF.state==='away'){ if(day>.6&&mo>=5&&mo<=9&&rnd()<dt/20){ DF.state='fly'; DF.from.set(IN.x1+.4,P.wy+.9,IN.z0-.3); DF.p.copy(DF.from); DF.to.copy(DF_PERCH[Math.floor(rnd()*DF_PERCH.length)]); DF.t=0; DF.g.visible=true; } }
      else { DF.t+=dt; if(DF.state==='fly'){ const d=DF.from.distanceTo(DF.to), u=Math.min(1,DF.t/(d/.9+.4)), e=u*u*(3-2*u); DF.p.lerpVectors(DF.from,DF.to,e); DF.p.y+=Math.sin(u*Math.PI)*.15+Math.sin(k*9)*.01*(1-u);
          DF.g.rotation.y=Math.atan2(-(DF.to.z-DF.from.z),DF.to.x-DF.from.x)+Math.PI; if(u>=1){ DF.state='perch'; DF.t=0; DF.stay=3+rnd()*7; } }
        else if(DF.state==='perch'){ if(DF.t>DF.stay||Math.hypot(ME.x-DF.p.x,ME.z-DF.p.z)<.6){ DF.from.copy(DF.p); DF.t=0; if(day<.6||rnd()<.12){ DF.state='leave'; DF.to.set(IN.x1+1.5,P.wy+2.2,IN.z0-1); } else { DF.state='fly'; DF.to.copy(DF_PERCH[Math.floor(rnd()*DF_PERCH.length)]); } } }
        else { const u=Math.min(1,DF.t/2.2); DF.p.lerpVectors(DF.from,DF.to,u); if(u>=1){ DF.state='away'; DF.g.visible=false; } }
        DF.g.position.copy(DF.p); const fl=DF.state==='perch'?0:Math.sin(k*90)*.6; for(const w of DF.wings) w.rotation.x=w.userData.s*(DF.state==='perch'?.05:.2+fl*.5); }
      // the bulbul
      const B=BIRD, meD=Math.hypot(ME.x-B.at.x,ME.z-B.at.z), meSp=Math.hypot(ME.vx||0,ME.vz||0);
      if(B.state==='away'){ if(day>.55&&(B.next-=dt)<=0){ B.next=60+rnd()*120; B.from.copy(ROOFS[Math.floor(rnd()*ROOFS.length)]); B.to.copy(rimSpot()); if(Math.hypot(ME.x-B.to.x,ME.z-B.to.z)>1.8){ B.state='in'; B.t=0; B.g.visible=true; } } }
      else { B.t+=dt; let flap=false;
        if(B.state==='in'||B.state==='out'){ const d=B.from.distanceTo(B.to), u=Math.min(1,B.t/(d/2.4)); const e=B.state==='in'?1-(1-u)*(1-u):u*u; B.at.lerpVectors(B.from,B.to,e); B.at.y+=Math.sin(u*Math.PI)*.4; flap=true;
          B.yaw=Math.atan2(-(B.to.z-B.from.z),B.to.x-B.from.x)+Math.PI; if(u>=1){ if(B.state==='in'){ B.state='perch'; B.t=0; B.stay=6+rnd()*8; B.drink=0; B.yaw=B.at.x>18?0:Math.PI/2; } else { B.state='away'; B.g.visible=false; } } }
        else { // on the rim: hop now and then, bend down to the water, look round; leave when someone comes close or runs by
          if(B.t>B.stay||meD<1.3||(meD<3&&meSp>3)){ B.state='out'; B.t=0; B.from.copy(B.at); B.to.copy(ROOFS[Math.floor(rnd()*ROOFS.length)]); }
          else { const c=B.t%3; B.head.rotation.z=c<.9?-.9*Math.sin(c/.9*Math.PI):Math.sin(k*2)*.15; B.head.rotation.y=c>1.5?Math.sin(k*1.3)*.6:0; if(c<.05&&B.t>.5) ripple(B.at.x+(B.at.x>18?-.25:0),B.at.z+(B.at.x>18?0:.25),.03,.3,.8);
            if(rnd()<dt*.25){ B.yaw=(B.at.x>18?0:Math.PI/2)+(rnd()-.5)*1.2; } } }
        B.g.position.copy(B.at); B.g.rotation.y=B.yaw; const wf=flap?Math.sin(k*28)*.9:0; for(const w of B.wings) w.rotation.x=w.userData.s*(flap?.3+wf:.05); }
    });
    // sitting on the rim: the front edge and the east edge, facing the water
    if(!SEAT_KIND.poolrim) SEAT_KIND.poolrim={eye:1.08,pitch:-.25,front:false,sink:-.43,label:'小坐',hello:(VRT.vgsit&&VRT.vgsit.body)||'在池邊坐下，看錦鯉。',status:()=>(VRT.vgsit&&VRT.vgsit.title)||'在池邊看錦鯉'};
    for(const x of [15.35,16.45,17.55]){ const si=addSeat(x,P.z0+R/2,Math.PI,'poolrim','池邊'); SEATS[si].ap={x,z:P.z0-.5}; }
    for(const z of [12.55,13.75]){ const si=addSeat(P.x1-R/2,z,Math.PI/2,'poolrim','池邊'); SEATS[si].ap={x:P.x1+.5,z}; }
    OB(P.x0,P.x1,P.z0,P.z1); }

  /* =============== 東北角：磚砌花台，一株榕樹 =============== */
  const PLANTER={x0:14.6,x1:16.95,z0:4.55,z1:6.55};
  { const P=PLANTER, H=.45, T=.2, t=tag('vgrong'), cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, brick=mBrick(1.4,.45), cap=M(0x9a9285,.9);
    if(!LUSH){
    bx(W,H,T,brick,cx,H/2,P.z1-T/2,t); bx(T,H,D-2*T,brick,P.x1-T/2,H/2,cz,t); bx(W,H,T,brick,cx,H/2,P.z0+T/2,t); bx(T,H,D-2*T,brick,P.x0+T/2,H/2,cz,t);
    bx(W+.04,.05,T+.06,cap,cx,H+.025,P.z1-T/2); bx(T+.06,.05,D,cap,P.x1-T/2,H+.025,cz); bx(W+.04,.05,T+.06,cap,cx,H+.025,P.z0+T/2); bx(T+.06,.05,D,cap,P.x0+T/2,H+.025,cz);
    bx(W-2*T,.02,D-2*T,soilM,cx,H-.04,cz);
    for(let i=0;i<20;i++){ const f=group(P.x0+T+.1+rnd()*(W-2*T-.2),H-.03,P.z0+T+.1+rnd()*(D-2*T-.2)); f.scale.setScalar(1.6+rnd()*.8);
      for(let k=0;k<4;k++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,.24),fernM); pl.position.y=.08; pl.rotation.set(-.55-rnd()*.4,k*1.6+rnd(),0); f.add(pl); } }
    }
    if(!RICH){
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
    }
    if(LUSH) OB(15.5,16,5.3,5.8); else OB(P.x0,P.x1,P.z0,P.z1); }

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
    for(let i=0;i<n;i++) if(PHOTO) continue; else if(!HUE||LAWN||start+i*(D+GAP)+D<18.5||start+i*(D+GAP)>22.1) add(new THREE.Mesh(new THREE.BoxGeometry(D,.04,W),stM),start+i*(D+GAP)+D/2,.02,9.8,null); }

  // 過廳兩個牆角各一座 L 型層架：沿廂房那一段（x 22.1–24.95，貼牆到角落）接沿過廳那一段（從前一段的前緣到大門邊）
  if(!HUE){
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
  }

  /* =============== 順化老宅花園（試做，?rock=i）：中軸兩側矮樹籬夾道、院中一方磚埕、過廳前一對檳榔、石座上的盆景 =============== */
  const POT_PADS=[];
  if(HUE){
    // 磚埕：橫向通道（集合點名的地方）鋪灰褐老方磚，其餘仍是草地
    if(!LAWN){ const S=512, tileTex=ctex(S,S,(g,w,h)=>{ const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(97), N=5, c=w/N; g.fillStyle='#574e44'; g.fillRect(0,0,w,h);
        for(let i=0;i<N;i++) for(let j=0;j<N;j++){ const v=Rr()*13-6.5; g.fillStyle=`rgb(${122+v},${103+v*.9},${88+v*.8})`; g.fillRect(i*c+2,j*c+2,c-4,c-4); for(let k=0;k<70;k++){ g.fillStyle=Rr()<.6?`rgba(92,82,68,${Rr()*.22})`:`rgba(196,172,146,${Rr()*.16})`; g.beginPath(); g.ellipse(i*c+4+Rr()*(c-8),j*c+4+Rr()*(c-8),2+Rr()*9,2+Rr()*6,Rr()*3,0,7); g.fill(); } } });
      const x0=18.5, x1=22.1, z0=4.95, z1=14.65; const m=bx(x1-x0,.03,z1-z0,std(tileTex,(x1-x0)/1.2,(z1-z0)/1.2,{roughness:.95}),(x0+x1)/2,.018,(z0+z1)/2); m.castShadow=false;
      const edge=M(0x8a867e,.95); for(const x of [x0,x1]) bx(.12,.045,z1-z0+.12,edge,x,.022,(z0+z1)/2); }
    // 夾道樹籬：膝蓋高，只在前後兩段，磚埕留空
    if(!LAWN) for(const z of [8.93,10.67]) for(const [a,b] of [[14.95,18.25],[22.35,24.55]]){ hedgeBox(a,b,z-.15,z+.15,.46,tag('vgbamboo')); OB(a,b,z-.15,z+.15); }
    // 檳榔：細直的灰幹、一圈圈葉痕，頂上一輪羽葉
    { const ringTex=ctex(512,16,(g,w,h)=>{ g.fillStyle='#98988a'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(15); for(let i=0;i<34;i++){ const x=i*w/34; g.fillStyle='rgba(222,220,204,.75)'; g.fillRect(x,0,3,h); g.fillStyle='rgba(84,84,70,.5)'; g.fillRect(x+3,0,2,h); } for(let k=0;k<160;k++){ g.fillStyle=`rgba(90,104,72,${Rr()*.25})`; g.fillRect(Rr()*w,Rr()*h,4+Rr()*10,2+Rr()*4); } });
      const trunkM=std(ringTex,1,1,{roughness:.8}), shaftM=M(0x6f8f4a,.5), leafT=ctex(512,256,(g,w,h)=>{ g.clearRect(0,0,w,h); g.fillStyle='#5f7f38'; g.fillRect(0,h/2-3,w,6); for(let i=6;i<w-6;i+=13){ const l=(1-Math.pow(Math.abs(i/w-.42)*1.55,2))*h*.47; if(l<4) continue; for(const s of [-1,1]){ g.fillStyle=i%2?'#3f672d':'#4d7834'; g.beginPath(); g.moveTo(i-3,h/2); g.quadraticCurveTo(i+12,h/2+s*l*.45,i+34,h/2+s*l); g.quadraticCurveTo(i+17,h/2+s*l*.42,i+5,h/2); g.fill(); } } }), palmM=new THREE.MeshStandardMaterial({map:leafT,emissive:0xffffff,emissiveMap:leafT,emissiveIntensity:.08,alphaTest:.45,side:THREE.DoubleSide,roughness:.7});
      const areca=(x,z,H,bend)=>{ const g=group(x,0,z,0), c=new THREE.CatmullRomCurve3([V3(0,0,0),V3(bend*.3,H*.4,0),V3(bend*.7,H*.8,bend*.2),V3(bend,H,bend*.3)]), t=tag('vgcau');
        const tr=new THREE.Mesh(new THREE.TubeGeometry(c,18,.058,9,false),trunkM); tr.castShadow=true; g.add(tr); const top=V3(bend,H,bend*.3); limb([[top.x,H-.02,top.z],[top.x,H+.25,top.z],[top.x,H+.52,top.z]],.068,.04,shaftM,g,9);
        const L=[]; for(let i=0;i<9;i++){ const f=frondGeo.clone(); f.scale(.62+rnd()*.1,.75,.62); f.rotateZ(.95-(i%3)*.32+rnd()*.12); f.rotateY(i*2.4+rnd()*.3); f.translate(top.x,H+.45,top.z); L.push(f); }
        const cr=new THREE.Mesh(mergeGeos(L),palmM); cr.castShadow=true; g.add(cr); OB(x-.1,x+.1,z-.1,z+.1); };
      for(const [x,z,H,b] of STONE?[[14.75,7.55,6.3,-.05],[14.75,12.05,6.3,.05]]:FINE?[[15.0,8.25,6.3,-.05],[15.0,11.35,6.3,.05]]:PHOTO?[]:RICH?[[22.75,6.75,4.7,.1],[22.75,12.85,4.5,-.1]]:[[22.75,7.75,4.7,.1],[22.75,11.85,4.5,-.1]]) areca(x,z,H,b); }
    // 過廳兩側：石灰座上的盆景，一邊三座，中間高；盆用青花
    { const plinth=M(0xb9b2a0,.92), blueTex=ctex(256,128,(g,w,h)=>{ g.fillStyle='#e6e6de'; g.fillRect(0,0,w,h); g.fillStyle='#34507c'; g.fillRect(0,6,w,4); g.fillRect(0,h-12,w,5); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(21); g.strokeStyle='#34507c'; g.lineWidth=3;
          for(let i=0;i<4;i++){ const x=i*w/4+w/8; g.beginPath(); g.moveTo(x-24,h*.66); g.quadraticCurveTo(x-10,h*.3,x,h*.5); g.quadraticCurveTo(x+12,h*.72,x+24,h*.34); g.stroke(); for(let k=0;k<5;k++){ g.beginPath(); g.ellipse(x-20+Rr()*40,h*(.32+Rr()*.36),5,2.5,Rr()*3,0,7); g.fillStyle='#46659a'; g.fill(); } } }), blueM=std(blueTex,1,1,{roughness:.3});
      const pot=(sp,k,x,z,H,rot,sc)=>{ const t=tag(k); bx(.5,.07,.5,plinth,x,.035,z,t); bx(.38,H-.13,.38,plinth,x,H/2,z,t); bx(.48,.06,.48,plinth,x,H-.03,z,t);
        lathe([[0,0],[.13,0],[.15,.02],[.2,.13],[.215,.17],[.2,.18],[0,.17]],blueM,x,H,z,t); cyl(.19,.19,.012,soilM,x,H+.17,z); const g=group(x,H+.17,z,rot); g.scale.setScalar(sc); oldTree(SP[sp],g,t); if(LAWN) for(const [a,b,d,r] of SP[sp].pads){ const c=Math.cos(rot), s=Math.sin(rot); POT_PADS.push([x+(a*c+d*s)*sc,H+.17+b*sc,z+(d*c-a*s)*sc,r*sc]); } OB(x-.27,x+.27,z-.27,z+.27); };
      // 正屋前一排盆景，左右對稱（同一種石座、同一種青花盆）；石板路兩側黃梅成對；柚樹前草地上一盆大的
      if(PHOTO){} else if(LAWN){ for(const sg of [-1,1]){ [['zhenbai','vgzhenbai',1.1],['langyu','vglangyu',1.05],['shiliu','vgshiliu',.8],['quemei','vgquemei',1.15]].forEach(([sp,k,sc],i)=>pot(sp,k,24.6,9.8+sg*(2.25+i*.88),i%2?.72:.5,sg*.5+i*.8,sc)); for(const x of [15.7,17.6,22.9]) pot('huangmei','vghuangmei',x,9.8+sg*1.2,.36,sg>0?.4:3.5,.95); }
        for(const z of [4.6,15.0]) for(const x of [22.85,23.7]) pot(x<23?'huangmei':'langyu',x<23?'vghuangmei':'vglangyu',x,z,.36,z>9?2.6:-.5,.9);
        pot('zhenbai','vgzhenbai',15.5,7.75,.42,.6,1.45); }
      else for(const [sgn,A] of [[-1,[['huangmei','vghuangmei',.55,1.05],['shiliu','vgshiliu',.8,.8],['zhenbai','vgzhenbai',.55,1]]],[1,[['quemei','vgquemei',.55,1.1],['bougain','vgbougain',.8,.75],['huangmei','vghuangmei',.55,1.05]]]]) A.forEach(([sp,k,H,sc],i)=>{ if(CALM){ if(i<1) pot('huangmei','vghuangmei',24.6,9.8+sgn*2.6,.5,sgn*.5,1.05); } else if(RICH){ if(i<2) pot(sp,k,[24.6,24.6][i],9.8+sgn*(2.3+i*.85),[.5,.72][i],-Math.PI/2+i*.8,sc); } else pot(sp,k,24.55,9.8+sgn*(2.95+i*.95),H,-Math.PI/2+i*.8,sc); }); }
  }
  /* 整院的植栽（?rock=j）：每種葉、每種花各一個材質、併成一個網格，整院只多二十來次繪製。
     高：檳榔、清茶柚、黃梅；中：桂花、山茶、朱槿、蘇鐵；低：繡球、長春花、沿階草。花和果照月份開。 */
  const PLT=!RICH?null:(()=>{ const G={}, UP=V3(0,1,0), R0=k=>()=>(k=(k*48271)%2147483647)/2147483647;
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
    const put=(key,g)=>(G[key]||(G[key]=[])).push(g);
    const quad=(key,p,nn,s)=>{ const g=new THREE.PlaneGeometry(s,s), q=new THREE.Quaternion().setFromUnitVectors(V3(0,0,1),nn); g.rotateZ(rnd()*6.28); g.applyQuaternion(q); g.translate(p.x,p.y,p.z); const a=g.attributes.normal, u=nn.clone().lerp(UP,.45).normalize(); for(let i=0;i<4;i++) a.setXYZ(i,u.x,u.y,u.z); put(key,g); };
    const dir=()=>{ const v=rnd()*1.7-.7, a=rnd()*6.28, c=Math.sqrt(Math.max(0,1-v*v)); return V3(Math.cos(a)*c,v,Math.sin(a)*c); };
    // a rounded mass of leaves, denser at the skin
    const mass=(key,x,y,z,rx,ry,n,s)=>{ for(let i=0;i<n;i++){ const d=dir(), q=.62+.38*rnd(), nn=d.clone().add(V3(rnd()-.5,rnd()-.3,rnd()-.5).multiplyScalar(.9)).normalize(); quad(key,V3(x+d.x*rx*q,y+d.y*ry*q,z+d.z*rx*q),nn,s*(.75+rnd()*.5)); } };
    const blooms=(key,x,y,z,rx,ry,n,s)=>{ for(let i=0;i<n;i++){ const d=dir(); quad(key,V3(x+d.x*rx*1.04,y+d.y*ry*1.04,z+d.z*rx*1.04),d.clone().add(V3(0,.25,0)).normalize(),s*(.85+rnd()*.3)); } };
    const MON={hyd:m=>m>=5&&m<=8,cam:m=>m>=11||m<=3,mai:m=>m===1||m===2,white:m=>m>=9||m<=1,fruit:m=>m>=8};
    const bake=()=>{ for(const k in G){ const m=new THREE.Mesh(mergeGeos(G[k]),MT[k]); m.castShadow=!['sod','hib','cam','mai','peri','white','hyd'].includes(k); m.receiveShadow=true; scene.add(m); G[k].forEach(g=>g.dispose()); if(MON[k]){ ZL_DYN.push(m); const set=()=>{ m.visible=MON[k](month()); }; set(); let tt=0; ZL_ANIM.push(dt=>{ if((tt+=dt)>600){ tt=0; set(); } }); } } };
    const touch=(x,y,z,r,h,k)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),HIT); m.position.set(x,y,z); m.userData=tag(k); scene.add(m); pickables.push(m); ZL_DYN.push(m); };
    const HIT=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false});
    return {MT,mass,blooms,quad,bake,put,MON,touch}; })();
  if(RICH&&!CALM){ const {mass,blooms,quad,bake,touch}=PLT, stemM=M(0x6b5a45,.9);
    /* ---- 灌木 */
    const shrub=(kind,x,z,h,r)=>{ const K={gui:['box',.17,'white',.05,16],cam:['gloss',.2,'cam',.115,13],hib:['soft',.21,'hib',.15,9],hyd:['soft',.2,'hyd',.21,11]}[kind], n=Math.round(150*r*h/.35);
      for(let i=0;i<4;i++){ const a=i*1.6+rnd(); limb([[x,0,z],[x+Math.cos(a)*r*.2,h*.35,z+Math.sin(a)*r*.2],[x+Math.cos(a)*r*.5,h*.7,z+Math.sin(a)*r*.5]],.016,.007,stemM,scene,5); }
      mass(K[0],x,h*.56,z,r,h*.46,n,K[1]); blooms(K[2],x,h*.6,z,r,h*.46,K[4],K[3]); };
    const cyc=(x,z,s)=>{ const g=group(x,0,z,rnd()*6), L=[]; g.scale.setScalar(s); limb([[0,0,0],[.02,.18,0],[0,.38,0]],.14,.11,barkM,g,9);
      for(let i=0;i<22;i++){ const f=new THREE.PlaneGeometry(.95,.24,8,1); f.translate(.475,0,0); const a=f.attributes.position; for(let k=0;k<a.count;k++){ const u=a.getX(k), w=a.getY(k); a.setXYZ(k,u,.12*u-.5*u*u+Math.abs(w)*.35,w); } f.rotateZ(.95-(i%3)*.36); f.rotateY(i*2.4); f.translate(0,.4,0); f.computeVertexNormals(); L.push(f); }
      const m=new THREE.Mesh(mergeGeos(L),cycadM); m.castShadow=true; g.add(m); };
    const tufts=(pts,s0=.2)=>{ for(const [x0,z0] of pts) for(let k=0;k<4;k++){ const s=s0*(.75+rnd()*.5), x=x0+(rnd()-.5)*.13, z=z0+(rnd()-.5)*.13; const a=k*1.05+rnd()*.5, g=new THREE.PlaneGeometry(s*1.25,s); g.translate(0,s*.46,0); g.rotateY(a); g.translate(x,0,z); const n=g.attributes.normal; for(let i=0;i<4;i++) n.setXYZ(i,0,1,0); PLT.put('grass',g); } };
    const peri=(x,z)=>{ mass('box',x,.11,z,.13,.09,9,.12); for(let i=0;i<5;i++) quad('peri',V3(x+(rnd()-.5)*.24,.19+rnd()*.05,z+(rnd()-.5)*.24),V3((rnd()-.5)*.6,1,(rnd()-.5)*.6).normalize(),.07); };

    /* ---- 夾道：樹籬外側一線長春花 */
    for(const z of [8.62,10.98]) for(const [a,b] of [[15.05,18.2],[22.45,24.45]]) { if(z>10&&a<18) continue; for(let x=a;x<=b;x+=.17) peri(x,z+(rnd()-.5)*.05); }
    /* ---- 過廳前兩側花床：後排桂花與山茶，中排蘇鐵、朱槿，前排繡球，沿階草收邊；石座盆景立在前面 */
    for(const sg of [-1,1]){ const Z=d=>9.8+sg*d, soil=[[22.55,24.9,3.75,5.2]];
      for(const [x0,x1,d0,d1] of soil){ const z0=Math.min(Z(d0),Z(d1)), z1=Math.max(Z(d0),Z(d1)); const s=bx(x1-x0,.05,z1-z0,soilM,(x0+x1)/2,.02,(z0+z1)/2); s.castShadow=false; bx(x1-x0+.08,.09,.09,M(0x8a867e,.95),(x0+x1)/2,.045,Z(d0)); bx(.09,.09,z1-z0,M(0x8a867e,.95),x0,.045,(z0+z1)/2); OB(x0,x1,z0,z1); }
      shrub(sg<0?'gui':'cam',24.45,Z(4.75),1.75,.5); shrub(sg<0?'cam':'gui',23.35,Z(4.85),1.35,.42); shrub('hib',22.95,Z(4.35),.98,.36); cyc(23.95,Z(4.2),.95);
      shrub('hyd',23.35,Z(4.05),.6,.29); shrub('hyd',24.6,Z(4.05),.62,.3); shrub('hib',23.75,Z(4.95),1.25,.38); shrub('gui',22.9,Z(5.0),1.15,.34); shrub('cam',24.55,Z(4.4),1.0,.32); for(const [x,d] of [[22.9,3.98],[23.05,4.02],[23.8,3.95],[23.98,3.98],[24.2,3.94]]) peri(x,Z(d));
      const e=[]; for(let x=22.68;x<24.85;x+=.17) e.push([x,Z(3.87)]); for(let d=4.0;d<5.1;d+=.17) e.push([22.68,Z(d)]); tufts(e); touch(24.4,.9,Z(4.75),.5,1.7,sg<0?'vggui':'vgcam'); touch(22.95,.5,Z(4.35),.36,.95,'vghib'); }
    /* ---- 黃梅一對：踏石兩側、過廳前 */
    const mai=(x,z,rot)=>{ const g=group(x,0,z,rot), c=Math.cos(rot), s=Math.sin(rot), W=(a,b)=>[x+a*c+b*s,z-a*s+b*c]; limb([[0,0,0],[.05,.4,.02],[-.05,.85,0],[.05,1.3,.03]],.055,.028,barkM,g,8);
      for(const [a,y,b,r,n] of [[-.42,1.25,.08,.36,95],[.45,1.5,-.1,.38,100],[.02,1.95,.05,.44,125],[-.12,1.6,-.38,.33,75],[.15,1.5,.42,.33,75],[0,1.62,0,.36,70]]){ limb([[0,y*.55,0],[a*.5,y*.82,b*.5],[a,y-.05,b]],.024,.008,barkM,g,5); const [wx,wz]=W(a,b); mass('box',wx,y,wz,r,.2,n,.17); blooms('mai',wx,y,wz,r,.2,16,.085); } OB(x-.12,x+.12,z-.12,z+.12); touch(x,1.4,z,.55,1.3,'vghuangmei'); };
    mai(23.25,8.05,.4); mai(23.25,11.55,2.1);
    /* ---- 磚花台：清茶柚一株（順化的名果），樹下山茶、繡球、蕨 */
    { const g=group(15.75,.43,5.55,.3); limb([[0,0,0],[.06,.5,.02],[-.02,1.05,0],[.04,1.5,.02]],.12,.075,smoothBarkM,g,10); for(let i=0;i<5;i++){ const a=i*1.26; limb([[0,.12,0],[Math.cos(a)*.16,.03,Math.sin(a)*.16],[Math.cos(a)*.28,-.02,Math.sin(a)*.28]],.06,.02,smoothBarkM,g,6); }
      const c=Math.cos(.3), s=Math.sin(.3), F=[]; for(const [a,y,b,r,n] of [[-.8,2.1,.15,.6,95],[.8,2.25,-.1,.62,100],[.1,2.75,.1,.7,120],[-.2,2.2,-.8,.5,75],[.2,2.15,.8,.52,78]]){ limb([[0,1.3,0],[a*.5,y-.45,b*.5],[a,y-.1,b]],.05,.016,smoothBarkM,g,6); const x=15.75+a*c+b*s, z=5.55-a*s+b*c; mass('gloss',x,y+.43,z,r,.4,n,.27);
        for(let i=0;i<3;i++){ const q=rnd()*6.28, f=new THREE.SphereGeometry(.085,12,9); f.scale(1,1.12,1); f.translate(x+Math.cos(q)*r*.75,y+.1-rnd()*.12,z+Math.sin(q)*r*.75); F.push(f); } }
      const fm=new THREE.Mesh(mergeGeos(F),M(0xc3bf4e,.55)); fm.castShadow=true; scene.add(fm); ZL_DYN.push(fm); fm.visible=month()>=8; touch(15.75,2.8,5.55,1.1,1.5,'vgyou');
      const lift=(fn)=>{ const k=PLT.lift; fn(); }; for(const [x,z,k,r] of [[15.1,5.0,'cam',.3],[16.45,5.05,'hyd',.27],[16.45,6.1,'cam',.26],[15.15,6.1,'hyd',.28]]){ const K=k==='cam'?['gloss',.18,'cam',.11]:['soft',.19,'hyd',.2]; mass(K[0],x,.72,z,r,.3,48,K[1]); blooms(K[2],x,.76,z,r,.3,8,K[3]); }
    }
    /* 花台到夾道之間一片花床：靠牆高、往磚埕低，草地只留藤椅前面 */
    { const X0=14.62, X1=18.1, Z0=6.62, Z1=8.4, edge=M(0x8a867e,.95), b=bx(X1-X0,.05,Z1-Z0,soilM,(X0+X1)/2,.02,(Z0+Z1)/2); b.castShadow=false; bx(X1-X0,.09,.09,edge,(X0+X1)/2,.045,Z0); bx(.09,.09,Z1-Z0+.09,edge,X1,.045,(Z0+Z1)/2); OB(X0,X1,Z0,Z1);
      shrub('gui',14.98,7.75,1.7,.44); shrub('cam',15.05,6.98,1.3,.38); shrub('hib',15.72,7.35,1.15,.4); shrub('cam',15.75,8.0,.9,.32); cyc(16.45,7.0,.8); shrub('hib',16.5,7.85,.85,.33); shrub('hyd',17.0,7.42,.62,.31); shrub('hyd',17.15,8.02,.55,.28); shrub('hyd',17.2,6.9,.52,.26); shrub('hyd',15.75,6.82,.55,.25);
      for(let i=0;i<13;i++) peri(17.6+(rnd()-.5)*.2,6.82+i*.12); for(const [x,z,s] of [[16.1,7.45,.5],[16.05,6.85,.4],[16.75,7.55,.42],[16.95,7.72,.42],[16.35,8.2,.42],[15.4,8.2,.42],[17.3,7.25,.36],[17.3,7.72,.36],[16.85,8.22,.36]]){ mass('soft',x,s*.42,z,.2,s*.42,26,.15); } for(let x=14.8;x<17.6;x+=.19) peri(x,8.27); const e=[]; for(let z=6.75;z<8.35;z+=.15) e.push([17.93,z]); for(let x=16.0;x<17.9;x+=.17) e.push([x,6.74]); tufts(e); touch(15.72,.6,7.35,.4,1.1,'vghib'); touch(17.05,.35,7.5,.4,.6,'vghyd'); }
    /* ---- 使君子：從牆角爬上南廳牆，沿窗邊到簷下，粉白的花一串串垂著 */
    { const w=14.02, path=[[4.5,.0],[4.52,.9],[4.6,1.7],[4.7,2.25],[4.95,2.6],[5.4,2.78],[5.85,2.74],[6.2,2.5]]; limb(path.map(([z,y])=>[w+.02,y,z]),.022,.009,stemM,scene,5); const c=new THREE.CatmullRomCurve3(path.map(([z,y])=>V3(w+.07,y,z)));
      for(let i=0;i<30;i++){ const p=c.getPointAt(.12+.88*i/29); for(let k=0;k<9;k++) quad('soft',V3(w+.04+rnd()*.12,p.y+(rnd()-.55)*.42,p.z+(rnd()-.5)*.36),V3(1,(rnd()-.2)*.7,(rnd()-.5)*.8).normalize(),.17+rnd()*.07); for(let k=0;k<2;k++) quad('peri',V3(w+.16+rnd()*.05,p.y-.05-rnd()*.28,p.z+(rnd()-.5)*.36),V3(1,.2,(rnd()-.5)*.6).normalize(),.075); } touch(w+.1,2.75,6.1,.3,.5,'vgshijun'); }
    /* ---- 水池裡：一角挺水的荷葉，五到九月開花 */
    { const lp=M(0x4d7d4a,.55,{side:THREE.DoubleSide}), L=[], S=[], B=[]; for(const [x,z,h,r] of [[15.28,12.12,.42,.15],[15.42,12.34,.3,.12],[15.2,12.42,.55,.14],[15.62,12.14,.26,.12],[15.22,13.2,.34,.12]]){ const g=new THREE.CircleGeometry(r,20,.1,6.08), a=g.attributes.position; for(let k=0;k<a.count;k++){ const d=Math.hypot(a.getX(k),a.getY(k))/r; a.setZ(k,.045*d*d+.012*Math.sin(Math.atan2(a.getY(k),a.getX(k))*6)*d); } g.rotateX(-1.57+(rnd()-.5)*.35); g.translate(x,.36+h,z); g.computeVertexNormals(); L.push(g); const s=new THREE.CylinderGeometry(.005,.007,h+.2,5); s.translate(x,.36+h/2-.1,z); S.push(s); }
      for(const m of [new THREE.Mesh(mergeGeos(L),lp),new THREE.Mesh(mergeGeos(S),M(0x5c7a3c,.7))]){ m.castShadow=true; scene.add(m); }
      const fl=group(15.33,.36,12.28,0); limb([[0,-.1,0],[.01,.3,0],[0,.62,.01]],.006,.005,M(0x5c7a3c,.7),fl,5); for(let ring=0;ring<2;ring++) for(let i=0;i<7;i++){ const p=new THREE.SphereGeometry(.05,7,5); p.scale(.5,1.1,.18); p.translate(0,.045,0); p.rotateX(.35+ring*.4); p.translate(0,0,.012+ring*.012); p.rotateY(i/7*6.28+ring*.4); p.translate(0,.62,0); B.push(p); } const bm=new THREE.Mesh(mergeGeos(B),M(0xe9a9bb,.5)); fl.add(bm); ZL_DYN.push(fl); const mm=month(); fl.visible=mm>=5&&mm<=9; }
    bake();
  }
  /* 收斂版（?rock=k）：一處只種一種，花只留山茶的粉紅，其餘都是綠 */
  if(CALM){ const {mass,blooms,bake,touch}=PLT, stemM=M(0x6b5a45,.9);
    const tufts=(pts,s0=.2)=>{ for(const [x0,z0] of pts) for(let k=0;k<4;k++){ const s=s0*(.75+rnd()*.5), x=x0+(rnd()-.5)*.13, z=z0+(rnd()-.5)*.13; const a=k*1.05+rnd()*.5, g=new THREE.PlaneGeometry(s*1.25,s); g.translate(0,s*.46,0); g.rotateY(a); g.translate(x,PLT.lift||0,z); const n=g.attributes.normal; for(let i=0;i<4;i++) n.setXYZ(i,0,1,0); PLT.put('grass',g); } };
    const bush=(leaf,x,z,h,r,fl,n,fs)=>{ for(let i=0;i<4;i++){ const a=i*1.6+rnd(); limb([[x,0,z],[x+Math.cos(a)*r*.2,h*.35,z+Math.sin(a)*r*.2],[x+Math.cos(a)*r*.5,h*.7,z+Math.sin(a)*r*.5]],.018,.008,stemM,scene,5); }
      mass(leaf,x,h*.55,z,r,h*.45,Math.round(520*r*h),.17); blooms(fl,x,h*.6,z,r,h*.42,n,fs); };
    /* ---- 磚花台：清茶柚一株，樹下一圈沿階草 */
    { const LY=LUSH?0:.43, g=group(15.75,LY,5.55,.3); limb([[0,0,0],[.06,.5,.02],[-.02,1.05,0],[.04,1.5,.02]],.12,.075,smoothBarkM,g,10); for(let i=0;i<5;i++){ const a=i*1.26; limb([[0,.12,0],[Math.cos(a)*.16,.03,Math.sin(a)*.16],[Math.cos(a)*.28,-.02,Math.sin(a)*.28]],.06,.02,smoothBarkM,g,6); }
      const c=Math.cos(.3), s=Math.sin(.3), F=[]; for(const [a,y,b,r,n] of [[-.8,2.1,.15,.6,95],[.8,2.25,-.1,.62,100],[.1,2.75,.1,.7,120],[-.2,2.2,-.8,.5,75],[.2,2.15,.8,.52,78]]){ limb([[0,1.3,0],[a*.5,y-.45,b*.5],[a,y-.1,b]],.05,.016,smoothBarkM,g,6); const x=15.75+a*c+b*s, z=5.55-a*s+b*c; mass('gloss',x,y+LY,z,r,.4,n,.27);
        for(let i=0;i<3;i++){ const q=rnd()*6.28, f=new THREE.SphereGeometry(.085,12,9); f.scale(1,1.12,1); f.translate(x+Math.cos(q)*r*.75,y+LY-.33-rnd()*.12,z+Math.sin(q)*r*.75); F.push(f); } }
      const fm=new THREE.Mesh(mergeGeos(F),M(0xc3bf4e,.55)); fm.castShadow=true; scene.add(fm); ZL_DYN.push(fm); fm.visible=month()>=8; touch(15.75,2.8,5.55,1.1,1.5,'vgyou');
      const e=[]; for(let i=0;i<22;i++){ const a=i/22*6.283; e.push([15.75+Math.cos(a)*.62,5.55+Math.sin(a)*.5]); } PLT.lift=LY; tufts(e); PLT.lift=0; }
    /* 盆景的葉片外緣補一層細葉，近看不再是一塊塊的 */
    for(const [x,y,z,r] of POT_PADS) mass('box',x,y+r*.08,z,r*.98,r*.36,Math.round(90+r*260),.085);
    if(!LAWN){
    /* ---- 花台腳下：一排三株山茶，同高同大 */
    for(const x of [15.0,15.85,16.7]) bush('gloss',x,7.0,.86,.36,'cam',9,.115); OB(14.65,17.05,6.7,7.3); touch(15.85,.45,7.0,1.1,.9,'vgcam');
    /* ---- 過廳兩個牆角：各一株桂花 */
    for(const sg of [-1,1]){ const z=9.8+sg*4.75; bush('box',24.35,z,2.0,.62,'white',26,.045); OB(23.9,24.8,z-.45,z+.45); touch(24.35,1,z,.6,1.9,'vggui'); }
    }
  /* 照片版（?rock=m）：照齋主給的順化庭園照片——草地上彎彎一條石板路；盆景坐在矮矮的植栽裡，盆是舊陶；磚牆前寬葉與修圓的矮叢；一株老雞蛋花；彎曲的池子疊石為岸，池邊一盞陶燈 */
  if(PHOTO){ const {mass,bake,put,touch,quad}=PLT; rndS=9090;
    /* ---- 彎彎的石板路：從過廳門到南廳門 */
    { const stT=ctex(256,256,(g,w,h)=>{ g.fillStyle='#8d8b86'; g.fillRect(0,0,w,h); speck(g,w,h,1400,['#a09d97','#7a7771','#aca9a2','#6d6a65'],.45,[1,4]); }), stM=std(stT,1,1,{roughness:.95}), G=[]; const f=x=>9.8+.42*Math.sin((x-14.75)/10.1*Math.PI*2);
      if(DEEP&&STONE){ /* 手鑿青石：一張圖裡四塊長的、兩塊方的，各有各的色澤、鑿痕、坑洞、裂紋；邊角磨圓缺損，高低略有出入 */
        const S=1024, cells=[[0,0,256,512],[256,0,256,512],[512,0,256,512],[768,0,256,512],[0,512,512,512],[512,512,512,512]], hgt=new Float32Array(S*S), Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(7321);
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
          const long=Math.max(w,d), short=Math.min(w,d), nx=Math.round(short/.035), nz=Math.round(long/.035), P=[], U=[], I=[], c=cells[sq?4+k%2:k%4], fu=(k>>2)&1, fv=(k>>3)&1, rot=w>d, top=.043+(rnd()-.5)*.012, tx=(rnd()-.5)*.012, tz=(rnd()-.5)*.012, o=rnd()*200, cut=[0,1,2,3].map(()=>.012+rnd()*rnd()*.05), row=nx+3;
          for(let j=-1;j<=nz+1;j++) for(let i=-1;i<=nx+1;i++){ const sk=i<0||j<0||i>nx||j>nz, u=Math.min(1,Math.max(0,i/nx)), v=Math.min(1,Math.max(0,j/nz)); let a=(u-.5)*short, b=(v-.5)*long; const ex=short/2-Math.abs(a), ez=long/2-Math.abs(b), q=cut[(a>0?1:0)+(b>0?2:0)], cs=Math.max(0,q-(ex+ez)); // 缺角
              const wob=.011; if(ex<.02) a-=Math.sign(a)*(wob*vn(o+b*13,3+(a>0?9:0))+.004*vn(o+b*55,5)); if(ez<.02) b-=Math.sign(b)*(wob*vn(o+a*13,23+(b>0?9:0))+.004*vn(o+a*55,8)); a-=Math.sign(a)*cs*.5; b-=Math.sign(b)*cs*.5;
              const em=Math.min(ex,ez), y=sk?-.03:top+a*tx/short*2+b*tz/long*2+(vn(o+a*9,o+b*9)-.5)*.011+(vn(o+a*28,b*28)-.5)*.004-(em<.012?.011+.006*vn(o+a*30,b*30):em<.05?.003:0); P.push(rot?b:a,y,rot?-a:b); U.push((c[0]+3+(fu?1-u:u)*(c[2]-6))/S,1-(c[1]+3+(fv?1-v:v)*(c[3]-6))/S); }
          for(let j=0;j<nz+2;j++) for(let i=0;i<nx+2;i++){ const p=j*row+i; I.push(p,p+row,p+1,p+1,p+row,p+row+1); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); g.translate(x,0,z); return g; };
        const L=[slab(19.6,9.8,.92,.92,1,0)]; let n=0; for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) for(let i=0;i<7;i++){ const k=.825+i*.6; n+=5; L.push(slab(19.6+a*k,9.8+b*k,a?.48:.92,a?.92:.48,0,n)); }
        for(const [x,z,w,d,q,k] of [[17.15,5.35,.76,.76,1,1],[17.95,5.35,.76,.76,1,4],[17.15,6.15,.76,.76,1,8],[17.95,6.15,.76,.76,1,13],[18.74,5.75,.5,.92,0,6],[20.4,7.3,.56,.9,0,9]]) L.push(slab(x,z,w,d,q,k));
        const m=new THREE.Mesh(mergeGeos(L),slabM); m.receiveShadow=true; scene.add(m); }
      else {
      if(DEEP){ // 筆直的十字：中心一塊方石，四臂各七塊，正對四個門（x 19.6、z 9.8）
        const c0=new THREE.BoxGeometry(.92,.05,.92); c0.translate(19.6,.02,9.8); G.push(c0); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) for(let i=0;i<7;i++){ const g=new THREE.BoxGeometry(a?.47:.92,.05,a?.92:.47), k=.825+i*.6; g.translate(19.6+a*k,.02,9.8+b*k); G.push(g); } }
      else for(let i=0;i<16;i++){ const x=15.05+i*.633, g=new THREE.BoxGeometry(.47,.05,.92+(rnd()-.5)*.1); g.rotateY(-Math.atan((f(x+.05)-f(x-.05))/.1)*.9+(rnd()-.5)*.03); g.translate(x,.02,f(x)); G.push(g); } const m=new THREE.Mesh(mergeGeos(G),stM); m.receiveShadow=true; scene.add(m); } }
    /* ---- 舊陶盆與盆景：葉子自然散開，不剪成雲片 */
    const clay=[M(0x5d4a3c,.85),M(0x47413c,.7),M(0x8f553b,.85),M(0x3a4a58,.4)], stand=M(0x8b867c,.95), rimM=M(0x4a4038,.85);
    const potR=(x,y,z,m,r,h,t)=>{ lathe([[0,0],[r*.62,0],[r*.68,.02],[r*.95,h*.86],[r*1.1,h*.88],[r*1.1,h],[r*.93,h],[r*.93,h-.03],[0,h-.03]],m,x,y,z,t); cyl(r*.92,r*.92,.01,soilM,x,y+h-.025,z); return y+h-.02; };
    const potH=(x,y,z,m,r,h,t)=>{ lathe([[0,0],[r*.7,0],[r,h*.88],[r*1.1,h*.89],[r*1.1,h],[r*.92,h],[r*.92,h-.03],[0,h-.03]],m,x,y,z,t,scene,6); cyl(r*.88,r*.88,.01,soilM,x,y+h-.025,z,null,scene,6); return y+h-.02; };
    const bonsai=(sp,k,x,z,o)=>{ const t=tag(k), y0=(o.y||0)+(LUSH?.14:0); if(y0) cyl(o.r*.8,o.r*.9,y0,stand,x,y0/2,z,t,scene,o.hex?6:18); const top=(o.hex?potH:potR)(x,y0,z,clay[o.c],o.r,o.h,t); grow(sp,t,x,top,z,o.rot,o.s,o.leaf||'box'); OB(x-o.r,x+o.r,z-o.r,z+o.r); };
    const grow=(sp,t,x,y,z,rot,s,leaf)=>{ const g=group(x,y,z,rot); g.scale.setScalar(s); oldTree({...SP[sp],pads:[],bloom:[],dead:DEEP?[]:SP[sp].dead},g,t); const c=Math.cos(rot), n=Math.sin(rot); for(const [a,b,d,r] of SP[sp].pads){ const px=x+(a*c+d*n)*s, pz=z+(d*c-a*n)*s, R=r*s; mass(leaf,px,y+b*s,pz,R,R*.62,Math.round(60+R*320),leaf==='box'?.1:.13); } };
    // 花床：草地上一塊彎邊的低植栽，外圈嫩綠、中間一小片紫葉，三盆坐在裡面
    { const B={x:16.45,z:7.85,rx:1.5,rz:.82}; if(!LUSH){ const sh=new THREE.CircleGeometry(1,40); sh.scale(B.rx,B.rz,1); sh.rotateX(-Math.PI/2); const s=new THREE.Mesh(sh,soilM); s.position.set(B.x,.03,B.z); s.receiveShadow=true; scene.add(s);
      for(let i=0;i<240;i++){ const a=i*2.39996, q=Math.sqrt((i+.5)/240), x=B.x+Math.cos(a)*q*B.rx*.95, z=B.z+Math.sin(a)*q*B.rz*.95; if([[15.45,7.7],[16.35,8.2],[17.25,7.65]].some(([u,v])=>Math.hypot(u-x,v-z)<.19)) continue; mass(q<.5?'purple':'lime',x,.13,z,.15,.12+rnd()*.05,22,.09); } }
      const Q=DEEP?1:0; bonsai('guihua','vggui',15.45,7.7+Q*.6,{c:1,r:.24,h:.34,y:.08,hex:1,rot:.6,s:.72}); bonsai('quemei','vgquemei',17.25,7.65+Q*.9,{c:3,r:.22,h:.24,y:.16,rot:2.4,s:1.35});
      const t=tag('vgzhenbai'); bx(.62,.17,.38,clay[0],16.35,.26,8.2+Q*.55,t); bx(.68,.035,.44,rimM,16.35,.35,8.2+Q*.55,t); bx(.6,.01,.36,soilM,16.35,.37,8.2+Q*.55); bx(.4,.18,.24,stand,16.35,.09,8.2+Q*.55); grow('langyu',t,16.35,.37,8.2+Q*.55,.3,1.15,'box'); OB(14.95,17.6,7.05,8.65+Q*.2); }
    // 過廳前靠東：老雞蛋花一株，腳下寬葉
    { const FX=DEEP?22.9:23.45, FZ=DEEP?12.5:6.1, frM=std(ctex(256,256,(g,w,h)=>{ g.fillStyle='#8a8378'; g.fillRect(0,0,w,h); speck(g,w,h,420,['#b9b7a8','#6a6056','#a3aa92','#57504a'],.6,[4,16]); }),1,2,{roughness:.95}), root=group(FX,0,FZ,0), tips=[];
      const fork=(p,d,l,r,n)=>{ const q=p.clone().addScaledVector(d,l), b=p.clone().lerp(q,.5).add(V3((rnd()-.5)*l*.25,l*.04,(rnd()-.5)*l*.25)); limb([p.toArray(),b.toArray(),q.toArray()],r,r*.72,frM,root,9); if(!n){ tips.push([q,d]); return; }
        const m=n===3?3:2, a0=rnd()*6.28; for(let i=0;i<m;i++){ const a=a0+i/m*6.28+(rnd()-.5)*.5; fork(q,d.clone().add(V3(Math.cos(a)*.75,.18,Math.sin(a)*.75)).normalize(),l*(.62+rnd()*.12),r*.7,n-1); } };
      fork(V3(0,-.05,0),V3(-.16,1,.14).normalize(),DEEP?1.75:1.2,DEEP?.16:.13,3); limb([[-.17,.05,.1],[-.05,0,.02],[.2,-.03,-.12]],.09,.03,frM,root,7);
      for(const [q,d] of tips) for(let i=0;i<13;i++){ const a=i*2.4+rnd()*.4, l=.27+rnd()*.1, el=.1+(i%4)*.27, g=new THREE.PlaneGeometry(.115,l,2,4), pa=g.attributes.position; g.translate(0,l/2+.02,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/l; pa.setZ(k,.13*u*u-Math.abs(pa.getX(k))*.3); } g.rotateX(1.57-el); g.rotateY(a); g.translate(FX+q.x,q.y,FZ+q.z); up(g); put('blade',g); }
      OB(FX-.2,FX+.2,FZ-.2,FZ+.2); touch(FX-.15,.7,FZ+.1,.2,1.4,'vgsu'); }
    // 磚牆前的寬葉、修圓的矮叢
    function up(g){ g.computeVertexNormals(); const n=g.attributes.normal; for(let i=0;i<n.count;i++){ let x=n.getX(i), y=n.getY(i), z=n.getZ(i); if(y<0){ x=-x; y=-y; z=-z; } const v=V3(x,y+.5,z).normalize(); n.setXYZ(i,v.x,v.y,v.z); } }
    const broad=(x,z,h,n,sp=.16)=>{ for(let i=0;i<n;i++){ const a=i*2.4+rnd()*.5, l=h*(.65+rnd()*.4), w=l*.27, ln=.25+rnd()*.6, g=new THREE.PlaneGeometry(w,l,2,7), pa=g.attributes.position; g.translate(0,l/2,0); for(let k=0;k<pa.count;k++){ const u=pa.getY(k)/l; pa.setZ(k,ln*l*u*u*1.1+Math.abs(pa.getX(k))*.35); pa.setY(k,pa.getY(k)*(1-.18*ln*u*u)); } g.rotateY(a); g.translate(x+Math.sin(a)*sp*rnd(),0,z+Math.cos(a)*sp*rnd()); up(g); put('blade',g); } };
    /* ---- 蕨與觀葉（?rock=q） */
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
    const bark3=FINE?std(barkTex,4,6,{roughness:1,color:0xffffff}):null;
    const inM=M(0x24401f,1), ball=(x,z,r)=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(r*.88,18,12),inM); s.scale.y=.92; s.position.set(x,r*.84,z); s.castShadow=true; scene.add(s); for(let i=0;i<620;i++){ const y=1-1.72*(i+.5)/620, q=Math.sqrt(1-y*y), a=i*2.39996, d=V3(Math.cos(a)*q,y,Math.sin(a)*q); quad('gloss',V3(x+d.x*r*(.94+rnd()*.08),r*.84+d.y*r*.95,z+d.z*r*(.94+rnd()*.08)),d.clone().add(V3(rnd()-.5,rnd()-.4,rnd()-.5).multiplyScalar(.6)).normalize(),.105); } OB(x-r*.8,x+r*.8,z-r*.8,z+r*.8); touch(x,r*.85,z,r,r*1.7,'vglongchuan'); };
    ball(24.2,8.2,.4); ball(24.2,11.4,.4); if(LUSH) ball(17.7,7.0,.32); else ball(18.35,5.25,.34);
    if(!LUSH) for(const [x,z,h,n] of [[24.6,4.75,1.25,15],[24.65,5.45,1.0,12],[23.85,4.6,.95,12],[23.05,4.65,.6,12],[24.65,14.85,1.2,15],[23.9,15.0,.85,12],[14.4,15.1,1.3,14],[18.3,15.1,.95,12],[14.35,11.75,.8,12],[14.4,7.0,.85,10],[24.0,5.3,.6,12],[24.05,14.45,.6,12],[24.65,6.25,.75,11],[15.0,15.25,.9,12],[17.75,15.25,1.1,13]]) broad(x,z,h,n);
    // 兩個牆角的地被：深綠、貼地，把樹腳和盆腳連成一片
    if(!LUSH) for(const [X,Z,rx,rz] of [[24.2,5.15,.85,.85],[24.35,14.55,.65,.7],[14.4,14.95,.4,.35]]) for(let i=0;i<70;i++){ const a=i*2.39996, u=Math.sqrt((i+.5)/70); mass('gloss',X+Math.cos(a)*u*rx,.09,Z+Math.sin(a)*u*rz,.13,.09+rnd()*.05,16,.1); }
    /* ---- 沿牆連續的弧形花境（?rock=n）：靠牆高、往草地一層層低下來，邊緣讓草和地被蓋過去，不留硬邊；草地在中間收成一塊 */
    if(LUSH){ const Bd=[ // 每塊：弧線（草地那一側）、牆角（把形狀收回牆邊）
        ...(DEEP?[ // 十字路把院子分成四塊，每塊都從牆腳種到路邊
        {c:[[20.9,4.2],[20.75,5.0],[20.48,6.0],[20.48,7.4],[20.62,8.4],[21.2,8.9],[22.5,8.97],[24.1,8.85],[24.95,8.75]],w:[[24.95,4.2]]},
        {c:[[24.95,10.85],[24.1,10.75],[22.5,10.63],[21.2,10.7],[20.62,11.2],[20.48,12.2],[20.48,13.6],[20.75,14.6],[20.9,15.4]],w:[[24.95,15.4]]},
        {c:[[18.3,15.4],[18.5,14.7],[18.75,13.6],[18.75,12.2],[18.6,11.2],[18.0,10.7],[17.0,10.63],[15.5,10.65],[13.98,10.75]],w:[[13.98,15.4]]},
        STONE?{c:[[13.98,8.85],[15.5,8.95],[17.0,8.97],[18.0,8.9],[18.6,8.4],[18.75,7.6],[18.77,6.6],[18.77,5.6],[18.75,4.9],[18.6,4.2]],w:[[13.98,4.2]]}:
        {c:[[13.98,8.85],[15.5,8.95],[17.0,8.97],[18.0,8.9],[18.6,8.4],[18.75,7.6],[18.45,6.95],[17.6,6.75],[17.0,6.35],[16.85,5.7],[16.9,5.1],[17.2,4.65],[18.3,4.2]],w:[[13.98,4.2]]}]
        :[{c:[[22.25,4.2],[22.35,5.0],[22.2,5.9],[22.45,6.9],[23.1,7.8],[24.0,8.55],[24.95,8.75]],w:[[24.95,4.2]]},
        {c:[[24.95,10.85],[24.0,11.1],[23.0,11.35],[22.25,12.1],[22.15,13.1],[22.45,14.1],[22.2,14.8],[22.3,15.4]],w:[[24.95,15.4]]},
        {c:[[18.5,15.4],[18.95,14.7],[18.8,13.6],[18.9,12.6],[18.7,11.6],[18.0,10.95],[16.9,11.0],[15.9,10.95],[14.9,10.6],[13.98,10.7]],w:[[13.98,15.4]]},
        {c:[[13.98,8.85],[14.9,8.75],[15.9,8.95],[17.0,8.9],[17.95,8.45],[18.3,7.7],[17.95,7.05],[17.2,6.75],[16.85,6.1],[16.85,5.2],[17.2,4.65],[18.3,4.2]],w:[[13.98,4.2]]}])];
      const keep=[DEEP?[22.9,12.5,.2]:[23.45,6.1,.16],[24.2,8.2,.4],[24.2,11.4,.4],[24.55,7.15,.26],[24.0,7.35,.2],[22.85,7.2,.23],[24.55,12.3,.27],[24.5,12.95,.2],[23.85,12.35,.22],[22.75,14.75,.42],[22.75,12.0,.3],[14.5,11.0,.24],[14.5,8.75,.25],[17.35,4.95,.26],[15.45,7.7,.27],[17.25,7.65,.25],[16.35,8.2,.33],[18.35,8.35,.28],[18.75,14.75,.35],[18.1,11.55,.24],[15.75,5.55,.16],[17.7,7.0,.34]];
      if(STONE) keep.push([14.75,7.55,.13],[14.75,12.05,.13],[18.62,4.72,.26],[20.62,4.72,.26],[18.68,12.65,.22],[22.55,8.42,.36],[20.72,8.95,.25],[20.68,14.0,.26],[21.2,7.3,.98],[20.6,7.3,.42],[18.5,7.12,.27],[16.4,6.55,.42],[20.95,12.75,.36],[22.45,11.2,.32]); else if(FINE) keep.push([15.0,8.25,.13],[15.0,11.35,.13]);
      if(FINE) keep.push([20.95,6.15,.13],[14.75,13.75,.13],[17.0,7.35,.13]); if(MELLOW) keep.push([15.9,10.95,.16],[23.2,10.95,.18]); if(DEEP) keep.push([21.9,7.4,.3],[18.0,8.1,.26],[23.55,5.75,.18],[23.5,14.15,.2],[21.2,14.85,.42],[20.95,8.5,.23],[18.5,8.7,.26],[20.8,10.98,.3],[18.65,13.9,.3],[15.45,8.3,.27],[17.25,8.55,.25],[16.35,8.75,.33],[21.35,13.4,.3]);
      const TX=DEEP?21.45:23.35, TZ=DEEP?11.65:13.5, free=(x,z,m)=>{ if(terr(x,z)<=.06) return false; for(const [a,b,r] of keep) if(Math.hypot(a-x,b-z)<r+m) return false; if(Math.abs(x-TX)<.34+m&&Math.abs(z-TZ)<.68+m) return false; return Math.hypot(x-POND.x,z-POND.z)>pondR(Math.atan2(z-POND.z,x-POND.x))+.42+m; };
      const terr=(x,z)=>{ if(!STONE) return 9; const box=(X,Z,w,d)=>Math.hypot(Math.max(0,Math.abs(x-X)-w),Math.max(0,Math.abs(z-Z)-d)); return Math.min(box(17.55,5.75,.78,.78),box(18.74,5.75,.25,.46)); };   // 離藤椅平台多遠
      const drift=(x,z,k)=>.5+.5*Math.sin(x*1.7+k*2.1+Math.sin(z*1.3+k)*1.4)*Math.cos(z*1.5-k*1.7), mulch=M(0x4b6126,1);
      const ALLP=[]; const dead=[]; const vac=(x,z,r)=>{ for(const [a,b,q] of dead) if(Math.hypot(a-x,b-z)<r+q) return false; dead.push([x,z,r]); return true; };
      const leaf=(x,z,s,n)=>{ for(let i=0;i<n;i++){ const a=i*2.4+rnd()*.4, g=new THREE.PlaneGeometry(s*.9,s*1.5), el=.5+rnd()*.7; g.translate(0,s*.7,0); g.rotateX(el); g.rotateY(a); g.translate(x,0,z); const m=g.attributes.normal; for(let k=0;k<4;k++) m.setXYZ(k,0,1,0); put('fern',g); } };
      const shrub2=(key,x,z,h,r)=>{ mass(key,x,h*.5,z,r,h*.5,Math.round(420*r*h+40),key==='gloss'?.13:.15); };
      Bd.forEach(({c,w},bi)=>{ const cv=new THREE.CatmullRomCurve3(c.map(([x,z])=>V3(x,0,z))), P=cv.getSpacedPoints(70), poly=[...P.map(p=>[p.x,p.z]),...w], sh=new THREE.Shape(poly.map(([x,z])=>new THREE.Vector2(x,-z))), sm=new THREE.Mesh(new THREE.ShapeGeometry(sh),mulch); sm.rotation.x=-Math.PI/2; sm.position.y=.055; sm.receiveShadow=true; if(!MELLOW) scene.add(sm);
        const inside=(x,z)=>{ let q=false; for(let i=0,j=poly.length-1;i<poly.length;j=i++){ const [a,b]=poly[i], [e,f]=poly[j]; if((b>z)!==(f>z)&&x<(e-a)*(z-b)/(f-b)+a) q=!q; } return q; }, edge=(x,z)=>{ let m=9; for(const p of P) m=Math.min(m,Math.hypot(p.x-x,p.z-z)); return m; };
        const pts=[], xs=poly.map(p=>p[0]), zs=poly.map(p=>p[1]); for(let x=Math.min(...xs);x<Math.max(...xs);x+=.17) for(let z=Math.min(...zs);z<Math.max(...zs);z+=.17){ const a=x+(rnd()-.5)*.09, b=z+(rnd()-.5)*.09; if(inside(a,b)&&terr(a,b)>.02) pts.push([a,b,Math.min(edge(a,b),terr(a,b)*.8),rnd()]); }
        if(MELLOW) ALLP.push(...pts);
        // 後層：寬葉與灌木（先佔位）
        const ord=pts.slice().sort((p,q)=>p[3]-q[3]);
        if(FINE){ // 一小片一小片換種類：同一種三五株聚在一起，隔壁就換一種
          for(const [x,z,d] of ord) if(d>.8&&free(x,z,.22)&&vac(x,z,.2)){ const k=drift(x,z,1)*.82+rnd()*.18; if(k>.74) bigLeaf('heart',x,z,1.0+rnd()*.45,8,.42,.92); else if(k>.52) broad(x,z,.85+rnd()*.5,13); else if(k>.33) bigLeaf('monst',x,z,.75+rnd()*.3,9,.4,1.02); else if(k>.18) fern2(x,z,.95+rnd()*.25,13); else shrub2('gloss',x,z,.75+rnd()*.35,.27); }
          for(const [x,z,d] of ord) if(d>.32&&d<=1.0&&free(x,z,.13)&&vac(x,z,.125)){ const k=drift(x*1.25,z*1.25,3)*.85+rnd()*.15; if(k>.78) fern2(x,z,.5+rnd()*.15,12); else if(k>.64) nest(x,.02,z,.42+rnd()*.14,14); else if(k>.5) bigLeaf('calat',x,z,.36+rnd()*.1,11,.22,.7); else if(k>.36){ broad(x,z,.42+rnd()*.12,12,.1); if(rnd()<.45) quad('white',V3(x+.06,.47+rnd()*.1,z),V3(.4,.7,.5).normalize(),.07); } else if(k>.2) fern2(x,z,.36+rnd()*.1,14); else shrub2('soft',x,z,.4+rnd()*.12,.19); }
        } else {
        for(const [x,z,d] of ord) if(d>.85&&free(x,z,.24)&&vac(x,z,.21)){ const k=drift(x,z,1); if(k>.5) broad(x,z,.85+rnd()*.5,13); else shrub2('gloss',x,z,.75+rnd()*.35,.27); }
        // 中層：蕨、小灌木、白鶴芋；花只有白色
        for(const [x,z,d] of ord) if(d>.42&&d<=1.0&&free(x,z,.16)&&vac(x,z,.15)){ const k=drift(x,z,3); if(k>.62) leaf(x,z,.42+rnd()*.12,9); else if(k>.34){ broad(x,z,.42+rnd()*.12,12,.1); if(rnd()<.55) for(let i=0;i<2;i++){ const a=rnd()*6.28; quad('white',V3(x+Math.cos(a)*.1,.45+rnd()*.12,z+Math.sin(a)*.1),V3(Math.cos(a),.7,Math.sin(a)).normalize(),.075); } } else shrub2('soft',x,z,.42+rnd()*.12,.2); }
        }
        // 前層：成片的地被，一段一種；最外緣一圈草壓過邊線
        for(const [x,z,d,q] of pts){ if(!free(x,z,.02)) continue; if(d<.13){ if(STONE){ if(q<.5) for(let k=0;k<3;k++){ const s=.1+rnd()*.04, g=new THREE.PlaneGeometry(s*1.4,s); g.translate(0,s*.44,0); g.rotateY(k*1.05+rnd()); g.translate(x,.01,z); const m=g.attributes.normal; for(let i=0;i<4;i++) m.setXYZ(i,0,1,0); put('grass',g); } if(q>.35) mass(drift(x,z,bi+5)>.45?'lime':'box',x,.06,z,.11,.045,15,.075); continue; } if(q<.75) for(let k=0;k<3;k++){ const s=.15+rnd()*.08, g=new THREE.PlaneGeometry(s*1.3,s); g.translate(0,s*.44,0); g.rotateY(k*1.05+rnd()); g.translate(x,.03,z); const m=g.attributes.normal; for(let i=0;i<4;i++) m.setXYZ(i,0,1,0); put('grass',g); } mass(drift(x,z,bi+5)>.45?'lime':'box',x,.08,z,.13,.06,17,.085); continue; }
          const k=drift(x,z,bi+5), key=k>.72&&d>.25&&d<.7?'purple':k>.45?'lime':'box'; mass(key,x,.12,z,.13,.08+rnd()*.05,d>.9?9:25,.09); }
        // 壓在邊線外側的一圈，讓草地和花境咬在一起
        for(const p of cv.getSpacedPoints(Math.round(cv.getLength()/(MELLOW?.09:.13)))){ if(MELLOW&&drift(p.x,p.z,9)<(STONE?.5:.3)) continue; const J=STONE?.2:MELLOW?.42:.14, x=p.x+(rnd()-.5)*J, z=p.z+(rnd()-.5)*J; if(!free(x,z,0)) continue; mass(drift(x,z,bi+5)>.45?'lime':'box',x,.05,z,.12,.05,13,.08); }
      });
      if(MELLOW){ /* 沒有邊線的地面：花境的土色和樹影畫成一層半透明的底，邊緣是一團團淡掉的；石板邊的草長短不一，地被一陣一陣長到石板上 */
        const X0=13.95, X1=25.1, Z0=4.15, Z1=15.45, S=1024, gt=ctex(S,S,(g,w,h)=>{ g.clearRect(0,0,w,h); const blob=(x,z,r,rgb,a)=>{ const u=(x-X0)/(X1-X0)*w, v=(z-Z0)/(Z1-Z0)*h, q=r/(X1-X0)*w, f=g.createRadialGradient(u,v,0,u,v,q); f.addColorStop(0,`rgba(${rgb},${a})`); f.addColorStop(.55,`rgba(${rgb},${a*.6})`); f.addColorStop(1,`rgba(${rgb},0)`); g.fillStyle=f; g.fillRect(u-q,v-q,q*2,q*2); };
          for(const [x,z,d] of ALLP){ if(d<.12&&rnd()<.5) continue; blob(x,z,.16+rnd()*.16,'52,70,26',.3); }
          for(const [x,z,r] of [[21.9,7.4,2.4],[18.0,8.1,2.1],[15.9,10.95,1.7],[23.2,10.95,1.7],[21.35,13.4,1.6],[22.9,12.5,1.8]]) for(let i=0;i<95;i++){ const a=rnd()*6.283, q=Math.sqrt(rnd())*r; blob(x+Math.cos(a)*q,z+Math.sin(a)*q,.08+rnd()*.2,'18,30,12',.2); } });
        gt.wrapS=gt.wrapT=THREE.ClampToEdgeWrapping; const gm=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),new THREE.MeshStandardMaterial({map:gt,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})); gm.rotation.x=-Math.PI/2; gm.position.set((X0+X1)/2,.052,(Z0+Z1)/2); gm.receiveShadow=true; scene.add(gm); ZL_DYN.push(gm);
        const blade2=(x,z,s,key)=>{ for(let k=0;k<2;k++){ const g=new THREE.PlaneGeometry(s*1.5,s); g.translate(0,s*.42,0); g.rotateY(rnd()*3.14); g.translate(x,.01,z); const m=g.attributes.normal; for(let i=0;i<4;i++) m.setXYZ(i,0,1,0); put(key,g); } };
        // 修剪過的草皮（?rock=r）：底色是勻淨的深綠，上面一層三四公分高、齊平的短草，只長在石縫和路的兩側
        const sod=(x,z)=>{ const w=.13, s=.034+rnd()*.012, a=rnd()*3.14; for(let k=0;k<2;k++){ const g=new THREE.PlaneGeometry(w,s); g.translate(0,s*.48,0); g.rotateY(a+k*1.57); g.translate(x,.008,z); const m=g.attributes.normal; for(let i=0;i<4;i++) m.setXYZ(i,0,1,0); g.setIndex([0,2,1,2,3,1,1,2,0,1,3,2]); put('sod',g); } }; PLT.MT.sod.side=THREE.FrontSide; if(STONE) for(const k in PLT.MT) GLAMP.on(PLT.MT[k]);
        if(STONE){ const lt=ctex(512,512,(g,w,h)=>{ g.fillStyle='#4a6a2d'; g.fillRect(0,0,w,h); const Rr=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(77); for(let i=0;i<16000;i++){ const x=Rr()*w, z=Rr()*h, a=Rr()*6.28, l=3+Rr()*5; g.strokeStyle=['rgba(62,92,38,.5)','rgba(92,124,58,.42)','rgba(44,68,28,.5)','rgba(80,110,48,.45)'][i%4]; g.lineWidth=1.3; g.beginPath(); g.moveTo(x,z); g.lineTo(x+Math.cos(a)*l,z+Math.sin(a)*l); g.stroke(); } }), lm=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),GLAMP.on(std(lt,12,12,{roughness:1}))); lm.rotation.x=-Math.PI/2; lm.position.set((X0+X1)/2,.002,(Z0+Z1)/2); lm.receiveShadow=true; scene.add(lm); ZL_DYN.push(lm);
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
          if(!STONE) for(let k=0;k<3;k++){ const [x,z]=at(-.05+rnd()*.42); if(free(x,z,-.05)) blade2(x,z,.05+rnd()*.05+w2*.07,'turf'); }
          if(w>.42&&!STONE){ const reach=(w-.42)*.9; for(let k=0;k<2;k++){ const o=.42-rnd()*(.12+reach), [x,z]=at(o); if(free(x,z,0)) mass(w2>.6?'lime':w2>.3?'box':'soft',x,.05+o*.12,z,.1,.045+o*.09,9,.08); } }
          if(w2>.78&&rnd()<(STONE?.07:.16)){ const [x,z]=at(.16+rnd()*.14); if(free(x,z,.05)) (FINE?(rnd()<.6?fern2(x,z,.26+rnd()*.1,11):nest(x,.02,z,.26+rnd()*.06,11)):rnd()<.5?leaf(x,z,.26+rnd()*.08,7):broad(x,z,.3+rnd()*.08,9,.06)); } } }
      // 補兩株小樹，讓西側有高度：桂花、含笑
      const sm=M(0x6b5a45,.9); for(const [x,z,h,r,k] of [[24.3,14.6,2.5,.6,'vggui'],[18.35,14.95,1.9,.42,'vghanxiao']]){ for(let i=0;i<4;i++){ const a=i*1.6+rnd(); limb([[x+Math.cos(a)*.05,0,z+Math.sin(a)*.05],[x+Math.cos(a)*r*.2,h*.35,z+Math.sin(a)*r*.2],[x+Math.cos(a)*r*.55,h*.72,z+Math.sin(a)*r*.55]],.026,.01,sm,scene,6); } for(const [a,b,c,q] of [[0,.8,0,.75],[.5,.62,.2,.6],[-.45,.66,-.3,.6],[.05,.6,-.5,.55]]) mass('gloss',x+a*r,h*b,z+c*r,r*q,h*.15,Math.round(300*r*q+40),.13); touch(x,h*.6,z,r*.7,h*.7,k); }
      // 牆腳爬藤：花境後面的石牆腳蓋上薜荔，高低不齊，不碰窗
      if(DEEP) for(const [ax,u0,u1,w,s] of [['z',4.3,8.5,24.98,-1],['z',11.1,15.3,24.98,-1],['x',22.2,24.9,4.22,1],['x',22.2,24.9,15.38,-1],['x',14.1,18.2,4.22,1],['x',14.1,18.4,15.38,-1],['z',4.3,8.7,14.02,1],['z',10.9,15.3,14.02,1]]) for(let u=u0;u<u1;u+=.045){ const top=.55+.32*Math.sin(u*2.3+w)+.12*Math.sin(u*7.1); for(let k=0;k<5;k++){ const y=.08+rnd()*Math.max(.15,top), o=.02+rnd()*.05, p=ax==='z'?V3(w+s*o,y,u):V3(u,y,w+s*o); quad('box',p,(ax==='z'?V3(s,.25,(rnd()-.5)*.7):V3((rnd()-.5)*.7,.25,s)).normalize(),.12+rnd()*.05); } }
      if(DEEP){ OB(21.3,24.95,4.2,8.1); OB(21.1,24.95,11.3,15.4); OB(17.6,18.3,7.4,8.4); }
      OB(23.3,24.95,4.2,5.5); OB(23.6,24.95,14.0,15.4); }
    /* ---- 高過屋簷的大樹（?rock=o）：先分岔在頭上，人從樹下走；葉子一團團長在枝梢 */
    if(DEEP){ const bigTree=(X,Z,o)=>{ const g=group(X,0,Z,0), tips=[], bark=o.bark;
        const go=(p,d,l,r,n)=>{ const q=p.clone().addScaledVector(d,l), b=p.clone().lerp(q,.5).add(V3((rnd()-.5)*l*.2,(rnd()-.3)*l*.08,(rnd()-.5)*l*.2)); limb([p.toArray(),b.toArray(),q.toArray()],r,r*.68,bark,g,n>2?12:7); if(n<=1) tips.push(q); if(n<=0) return;
          const m=n===o.n?4:n===1?2:3, a0=rnd()*6.28; for(let i=0;i<m;i++){ const a=a0+i/m*6.28+(rnd()-.5)*.6; go(q,d.clone().multiplyScalar(o.up).add(V3(Math.cos(a)*o.out,.22,Math.sin(a)*o.out)).normalize(),l*(n===o.n?.5:.68)*(.85+rnd()*.3),r*.62,n-1); } };
        go(V3(0,-.05,0),V3(o.lean[0],1,o.lean[1]).normalize(),o.fork,o.r,o.n); for(let i=0;i<6;i++){ const a=i*1.05+rnd()*.4; limb([[0,.3,0],[Math.cos(a)*o.r*1.5,.08,Math.sin(a)*o.r*1.5],[Math.cos(a)*o.r*2.8,-.03,Math.sin(a)*o.r*2.8]],o.r*.45,o.r*.12,bark,g,7); }
        for(const q of tips) mass(o.leaf,X+q.x,q.y+.05,Z+q.z,o.tuft*(.85+rnd()*.3),o.tuft*.62,o.leaves,o.size); OB(X-o.r-.05,X+o.r+.05,Z-o.r-.05,Z+o.r+.05); touch(X,1.3,Z,o.r+.1,2.6,o.k); };
      const bark2=std(barkTex,3,5,{roughness:.95}); bigTree(21.9,7.4,{k:'vgmango',bark:bark2,n:3,fork:2.5,r:.21,lean:[-.1,.05],up:.85,out:MELLOW?.8:.68,leaf:'gloss',tuft:MELLOW?.72:.62,leaves:MELLOW?95:75,size:.27});     // 老芒果：靠過廳東側，樹冠伸到石板路上
      bigTree(18.0,8.1,{k:'vglongan',bark:smoothBarkM,n:3,fork:2.2,r:.17,lean:[.04,.02],up:.8,out:.72,leaf:'soft2',tuft:MELLOW?.66:.54,leaves:MELLOW?90:70,size:.25});  // 龍眼：石板路東側
      if(MELLOW){ bigTree(15.9,10.95,{k:'vgyangtao',bark:bark2,n:2,fork:2.3,r:.1,lean:[.06,-.12],up:.9,out:.75,leaf:'soft2',tuft:.58,leaves:85,size:.23});   // 楊桃：南廳前，樹冠遮路與池邊
        bigTree(23.2,10.95,{k:'vgcay',bark:smoothBarkM,n:3,fork:2.2,r:.13,lean:[-.08,-.1],up:.9,out:.7,leaf:'gloss',tuft:.52,leaves:70,size:.24});       // 蓮霧：過廳前，和對面的芒果接成一片蔭
        // 樹上垂下來的藤（風不動，尾端都高過人頭）
        for(const [x,z,y0,l] of [[21.1,8.3,4.0,1.5],[21.25,8.45,4.0,1.1],[21.0,8.1,3.9,1.75],[22.6,8.5,4.1,1.6],[22.75,8.4,4.1,1.2],[18.7,8.5,3.7,1.3],[18.55,8.62,3.7,1.0],[17.2,8.6,3.7,1.4]]) for(let u=0;u<l;u+=.045) for(const e of [-1,1]) quad('lime',V3(x+e*.035+Math.sin(u*4)*.02,y0-u,z+(rnd()-.5)*.05),V3((rnd()-.5)*1.2,.35,(rnd()-.5)*1.2).normalize(),.085); }
      if(STONE) cycad(22.55,8.42,.48,.9); kannon();
      if(FINE){ treeFern(20.95,6.15,1.75,1.05); treeFern(14.75,13.75,1.5,.85); treeFern(17.0,7.35,1.45,.9);      // 筆筒樹三株
        climb(21.9,7.4,.2,.2,2.3,95); climb(23.5,14.15,.13,.2,2.2,70); climb(18.0,8.1,.16,.1,1.1,45);   // 樹幹上的黃金葛
        nest(21.72,2.45,7.3,.5,16); nest(18.02,2.2,8.2,.42,15); nest(15.95,2.28,10.8,.34,13); }          // 附在樹杈上的山蘇
      bigTree(23.55,5.75,{k:'vgyulan',bark:smoothBarkM,n:2,fork:2.7,r:.11,lean:[-.02,.02],up:1.5,out:.5,leaf:'gloss',tuft:.5,leaves:85,size:.25});    // 玉蘭：瘦高，在牆角
      bigTree(23.5,14.15,{k:'vgmit',bark:bark2,n:2,fork:2.5,r:.13,lean:[-.05,-.08],up:1.4,out:.55,leaf:'soft2',tuft:.55,leaves:85,size:.27});          // 波羅蜜：西側牆角
    }
    // 盆景三兩成組，高低錯開
    bonsai('huangmei','vghuangmei',24.55,7.15,{c:0,r:.24,h:.28,y:.3,rot:3.4,s:1.15}); bonsai('fujiancha','vgfujiancha',24.0,7.35,{c:2,r:.17,h:.2,y:.12,hex:1,rot:1,s:1.05});
    bonsai('jimu','vgjimu',STONE?20.72:DEEP?20.95:22.85,STONE?8.95:DEEP?8.5:7.2,{c:1,r:.2,h:.22,rot:4,s:1.05});
    bonsai('huangmei','vghuangmei',24.55,12.3,{c:1,r:.25,h:.3,y:.24,rot:2.6,s:1.15}); bonsai('jiuli','vgjiuli',24.5,12.95,{c:2,r:.18,h:.22,y:.1,hex:1,rot:1.6,s:1.3});
    bonsai('shiliu','vgshiliu',23.85,12.35,{c:0,r:.2,h:.26,y:.06,rot:.8,s:.78}); bonsai('quemei','vgquemei',14.5,11.0,{c:1,r:.2,h:.24,y:.2,hex:1,rot:1.2,s:1.2});
    bonsai('langyu','vglangyu',STONE?16.5:17.35,STONE?4.85:4.95,{c:2,r:.22,h:.28,y:.12,hex:1,rot:3,s:1.15}); bonsai('huangmei','vghuangmei',14.5,8.75,{c:0,r:.22,h:.26,y:.22,rot:.4,s:1.05});
    // 再添四盆：東廂門前左右一對，池邊一盆，過廳前路旁一盆
    if(STONE){ for(const [x,r] of [[18.62,.5],[20.62,3.6]]) bonsai('huangmei','vghuangmei',x,4.72,{c:3,r:.22,h:.27,y:.12,rot:r,s:1.0}); bonsai('quemei','vgquemei',18.68,12.65,{c:0,r:.18,h:.2,y:.1,hex:1,rot:.9,s:1.05}); bonsai('langyu','vglangyu',20.68,14.0,{c:1,r:.22,h:.24,y:.14,rot:2.2,s:1.05}); }
    // 金桔一盆：修成圓頂的小樹，結滿橘黃的果
    if(STONE){ const X=18.5, Z=7.12, t=tag('vgjinju'); cyl(.2,.22,.2,stand,X,.1,Z,t,scene,18); const top=potR(X,.2,Z,clay[3],.24,.3,t); for(let i=0;i<5;i++){ const a=i*1.257+.3; limb([[X,top-.03,Z],[X+Math.cos(a)*.03,top+.2,Z+Math.sin(a)*.03],[X+Math.cos(a)*.17,top+.48,Z+Math.sin(a)*.17]],.02,.008,smoothBarkM,scene,6); }
      mass('gloss',X,top+.36,Z,.3,.16,150,.1); mass('gloss',X,top+.6,Z,.25,.18,130,.1); mass('gloss',X,top+.82,Z,.14,.1,50,.09);
      const F=[]; for(let i=0;i<38;i++){ const v=(i+.5)/38, a=i*2.39996, r=.33*Math.sqrt(1-Math.pow(v*1.05-.18,2))*(1-.35*v)*.9, s=new THREE.SphereGeometry(.021+rnd()*.005,9,7); s.scale(1,1.12,1); s.translate(X+Math.cos(a)*r,top+.27+v*.6,Z+Math.sin(a)*r); F.push(s); } const fm=new THREE.Mesh(mergeGeos(F),M(0xe08a1e,.42)); fm.castShadow=true; scene.add(fm); OB(X-.26,X+.26,Z-.26,Z+.26); touch(X,top+.45,Z,.3,.9,'vgjinju'); }
    // 石座上的長方大盆：一株老樹蹲在裡面
    { const t=tag('vgzhenbai'), X=DEEP?21.45:23.35, Z=DEEP?11.65:13.5; for(const d of [-.33,.33]) lathe([[0,0],[.17,0],[.15,.05],[.1,.2],[.13,.33],[.17,.36],[0,.36]],stand,X,0,Z+d,t); bx(.62,.12,1.25,stand,X,.43,Z,t); bx(.7,.035,1.33,stand,X,.5,Z,t); bx(.58,.01,1.2,soilM,X,.52,Z); mass('box',X,.53,Z,.27,.03,60,.07); mass('box',X,.53,Z-.35,.2,.03,40,.07); mass('box',X,.53,Z+.35,.2,.03,40,.07); grow('zhenbai',t,X,.52,Z-.05,1.3,1.35,'box'); OB(X-.36,X+.36,Z-.68,Z+.68); }
    // 大水缸
    { const jm=M(0x4d3a31,.6), X=DEEP?21.2:22.75, Z=DEEP?14.85:14.75; lathe([[0,0],[.2,0],[.24,.03],[.36,.22],[.39,.38],[.34,.55],[.24,.64],[.24,.67],[.29,.7],[.27,.73],[.22,.7],[.22,.6],[0,.6]],jm,X,0,Z,tag('vgjar')); cyl(.21,.21,.01,M(0x1d2a28,.1),X,.63,Z); OB(X-.4,X+.4,Z-.4,Z+.4); }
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
    (FINE?tub:chair)(17.6,5.4,-Math.PI/2); table(17.6,6.22); }

  /* ---------- 水生's round ---------- */
  // 二進院子歸水生照護：觀音座、盆景、金桔、錦鯉、樹與草一處處走；都站在石板上，不踩草地
  if(STONE){ const Q=(x,z)=>({x,z}); OB(17.35,18.8,10.85,13.0);      // 池角的花境，不抄近路穿過去
    NP.garden.x=17.0; NP.garden.z=10.05;
    TASKS.拂塵={spots:[Q(19.98,7.3)],act:'prep',dur:60000,face:Q(21.2,7.3)};
    TASKS.石階={by:{shui:Q(16.62,10.12),cai:Q(17.36,10.12)},act:'sit',dur:60000,face:Q(16.9,13.4)};      // 和阿財並肩坐在池邊的石板上
    TASKS.餵魚={spots:[Q(17.0,10.05)],act:'prep',dur:30000,face:Q(16.6,13.2)};
    TASKS.散步園子={spots:[Q(20.6,9.8),Q(17.2,9.9),Q(10,9.8),Q(.4,9.8),Q(-4.71,20.52),Q(19.6,12.6),Q(19.75,7.3),Q(19.5,5.6),Q(22.9,9.8),Q(36.2,9.8),Q(5.5,9.8)],act:'idle',dur:18000}; }
  NP.gardenRound=STONE?[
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
    {p:{x:24.2,z:10.05},f:{x:24.5,z:12.3},act:'water'}]:DEEP?[               // 過廳前的盆景
    {p:{x:16.45,z:10.2},f:{x:16.45,z:13.0},act:'water'},{p:{x:19.5,z:13.2},f:{x:18.0,z:13.4},act:'prune'},{p:{x:19.8,z:6.2},f:{x:21.6,z:6.2},act:'prune'},{p:{x:23.4,z:9.5},f:{x:23.6,z:7.5},act:'water'},{p:{x:19.8,z:12.6},f:{x:21.6,z:12.6},act:'prune'},{p:{x:19.4,z:7.6},f:{x:18.0,z:7.9},act:'water'},{p:{x:16.5,z:9.6},f:{x:16.45,z:8.2},act:'prune'}]:PHOTO?[
    {p:{x:16.45,z:10.95},f:{x:16.45,z:13.0},act:'water'},{p:{x:18.95,z:13.3},f:{x:16.4,z:13.6},act:'prune'},{p:{x:22.6,z:6.0},f:{x:23.5,z:6.1},act:'prune'},{p:{x:23.5,z:7.75},f:{x:24.5,z:7.15},act:'water'},{p:{x:22.5,z:13.4},f:{x:23.35,z:13.5},act:'prune'},{p:{x:18.4,z:7.6},f:{x:16.45,z:7.85},act:'water'},{p:{x:16.5,z:9.0},f:{x:16.45,z:7.9},act:'prune'}]:[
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
    ['vgpool','假山水池','南廳和西廂牆角一個洗石子大方池，池中間一座青苔包覆的黑石山，有山洞，水從主峰的山洞流出，三疊落進池裡。石上長蕨、文竹、六月雪、一株青楓、懸崖松和真柏，薜荔從石壁垂下來。池裡七尾錦鯉，點水面撒一把飼料。'],
    ['vgzhenbai','真柏','層架上一盆真柏，活的樹皮和白色的枯幹扭在一起往上長。'],
    ['vgquemei','雀梅','一盆雀梅，老幹橫出，小葉密密的。'],
    ['vgjiuli','九里香','層架上一盆九里香，夏秋開白花，香氣淡淡的。'],
    ['vglangyu','榔榆','一盆榔榆，幹直，枝條細。'],
    ['vgjimu','檵木','紅花檵木，葉子是紫紅的，春天開桃紅的細花。'],
    ['vgfujiancha','福建茶','一盆福建茶，葉子深綠發亮，常年開小白花。'],
    ['vgsit','在池邊看錦鯉','在池邊坐下，看錦鯉。'],
    ['vgfeed','撒飼料','撒了一把飼料，錦鯉都游過來了。'],
    ['vgbamboo','觀音棕竹','池子後面沿著南廳和西廂的牆種一排觀音棕竹，給假山當底色。'],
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

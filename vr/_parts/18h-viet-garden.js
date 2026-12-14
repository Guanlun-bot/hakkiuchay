// {% raw %}
/* ================= 第二進院子：庭院 =================
   阿荷說起南定老家的院子，水生照著做；植物只有水生照顧。
   西北角（南廳與西廂牆角）假山水池：洗石子淺池、假山、山頂老榕、小塔小橋小屋、睡蓮、魚；池前石椅（能坐），兩頭含笑（11-npc.js）與茶花。
   東北角磚砌花台種一株榕樹（氣根垂下），地被是蕨。
   靠過廳那一半：兩廂與過廳大門兩側各一座三階的日式層架（樹樁盆景、沙漠玫瑰、蘭花），上方簷下掛蘭花籃，過廳兩角芭蕉叢。中軸一條石板路。東北角榕樹下石桌石凳喝茶、荷花石盆；兩廂門邊一對藤椅。水池邊不放東西。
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
  const brickTex=ctex(1024,1024,(g,w,h)=>{ g.fillStyle='#8d8474'; g.fillRect(0,0,w,h); const n=16, s=w/n, R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(77);
    for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const v=R(), worn=R()<.12, r=Math.round((worn?118:132)+v*30), gg=Math.round(80+v*16), b=Math.round(64+v*12);
      g.fillStyle=`rgb(${r},${gg},${b})`; g.fillRect(i*s+3,j*s+3,s-6,s-6);
      for(let k=0;k<26;k++){ g.fillStyle=`rgba(${R()<.55?'55,35,25':'200,150,115'},${.05+R()*.09})`; g.fillRect(i*s+4+R()*(s-12),j*s+4+R()*(s-12),2+R()*7,2+R()*5); }
      if(R()<.06){ g.strokeStyle='rgba(50,35,28,.5)'; g.lineWidth=1.2; g.beginPath(); g.moveTo(i*s+5+R()*20,j*s+4); g.lineTo(i*s+s*.5,j*s+s*.5); g.lineTo(i*s+s-6,j*s+s-5-R()*20); g.stroke(); } }
    for(let k=0;k<900;k++){ const i=Math.floor(R()*n), j=Math.floor(R()*n); g.fillStyle=`rgba(${70+R()*30},${85+R()*25},${50+R()*15},${.25+R()*.3})`; g.fillRect(R()<.5?i*s-2:i*s+R()*s,R()<.5?j*s+R()*s:j*s-2,R()<.5?5:2+R()*4,R()<.5?2+R()*4:5); } });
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

  /* ---------- 紅磚埕 (aged) ---------- */
  if(FIRST.lawn){ const L=FIRST, W=L.x1-L.x0+.6, D=L.z1-L.z0+.4; FIRST.lawn.material=std(brickTex,W/4.8,D/4.8,{roughness:.9}); }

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
  const bonsaiPot=(x,y,z,m,t,w=.46,d=.32,h=.14)=>{ bx(w,h,d,m,x,y+h/2,z,t); bx(w+.03,.02,d+.03,m,x,y+h,z); bx(w-.04,.015,d-.04,soilM,x,y+h+.01,z); return y+h+.01; };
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

  /* =============== 西北角：假山水池（照第一版） =============== */
  const POOL={x0:14.65,x1:17.55,z0:13.05,z1:15.15};
  { const P=POOL, cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, H=.5, T=.14, t=tag('vgpool');
    const rim=M(0xb6b1a5,.95), rimTop=M(0xc4bfb3,.9), water=M(0x2f4a3e,.08,{metalness:.1,transparent:true,opacity:.86});
    bx(W,H,T,rim,cx,H/2,P.z0+T/2,t); bx(W,H,T,rim,cx,H/2,P.z1-T/2,t); bx(T,H,D-2*T,rim,P.x0+T/2,H/2,cz,t); bx(T,H,D-2*T,rim,P.x1-T/2,H/2,cz,t);
    bx(W+.06,.05,T+.06,rimTop,cx,H+.025,P.z0+T/2); bx(W+.06,.05,T+.06,rimTop,cx,H+.025,P.z1-T/2); bx(T+.06,.05,D,rimTop,P.x0+T/2,H+.025,cz); bx(T+.06,.05,D,rimTop,P.x1-T/2,H+.025,cz);
    bx(W-2*T,.04,D-2*T,M(0x1e2a24,1),cx,.06,cz);
    const wm=new THREE.Mesh(new THREE.PlaneGeometry(W-2*T,D-2*T),water); wm.rotation.x=-Math.PI/2; add(wm,cx,H-.08,cz,t);
    const rockM=M(0x97938a,1), rockD=M(0x7f7b72,1);
    const rock=(r,sx,sy,sz,x,y,z,m=rockM)=>{ const o=add(new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),.72,1.17),m),x,y,z,t); o.scale.set(sx,sy,sz); o.rotation.y=rnd()*6; return o; };
    const rx=cx-.25, rz=cz+.2, S=1.15;
    rock(.42*S,1.35,.55,1,rx+.1,H+.1,rz,rockD); rock(.3*S,1.3,.5,1.1,rx+.62*S,H+.06,rz+.12); rock(.22*S,1.2,.6,1,rx-.55*S,H+.05,rz+.2,rockD);
    rock(.27*S,.85,2.7,.8,rx,H+.62*S,rz); rock(.2*S,.9,2.2,.8,rx+.3*S,H+.45*S,rz+.12,rockD); rock(.19*S,1,1.7,.9,rx-.28*S,H+.33*S,rz+.1);
    rock(.13*S,1,2.5,1,rx+.7*S,H+.33*S,rz+.12); rock(.1*S,1,1.8,1,rx-.6*S,H+.2*S,rz+.24,rockD); rock(.12*S,1,1,1,rx-.85*S,H+.02,rz-.3,rockD);
    // the banyan on the peak
    const bark=M(0x5e5246,.9), tr=group(rx+.02,H+1.25*S,rz);
    const t1=cyl(.045,.07,.42,bark,0,.18,0,null,tr,8); t1.rotation.z=.35; const t2=cyl(.03,.045,.3,bark,-.12,.46,0,null,tr,8); t2.rotation.z=-.5;
    for(const [a,l] of [[0,.55],[2.1,.7],[4,.48]]){ const r=cyl(.012,.018,l,bark,Math.cos(a)*.12,-l/2+.05,Math.sin(a)*.1,null,tr,5); r.rotation.z=Math.cos(a)*.35; r.rotation.x=-Math.sin(a)*.3; }
    for(const [x,y,z,r] of [[-.2,.62,0,.24],[.05,.58,.12,.2],[-.32,.5,-.14,.17],[.12,.48,-.13,.16],[-.1,.74,-.02,.15]]){ const c=add(new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),leafM(0x2c5428,1)),x,y,z,t,tr); c.scale.y=.55; }
    // pagoda, bridge, hut
    const pagM=M(0xd9cfb8,.8), roofM=M(0x6a3b2a,.7);
    const pag=group(rx+.7*S,H+.62*S,rz+.12); for(let i=0;i<3;i++){ const s=1-i*.22; bx(.08*s,.07,.08*s,pagM,0,i*.1+.035,0,null,pag); const r=cyl(.001,.085*s,.04,roofM,0,i*.1+.09,0,null,pag,4); r.rotation.y=Math.PI/4; }
    const br=add(new THREE.Mesh(new THREE.TorusGeometry(.14,.018,4,10,Math.PI),pagM),rx-.48,H-.1,rz-.42,t); br.rotation.y=.4;
    const hut=group(rx-.6*S,H+.37*S,rz+.24); bx(.07,.06,.06,pagM,0,.03,0,null,hut); const hr=cyl(.001,.07,.05,roofM,0,.085,0,null,hut,4); hr.rotation.y=Math.PI/4;
    // lilies, fish
    const padM=M(0x3d6b2f,.6,{side:THREE.DoubleSide}), lotus=M(0xf0b8c8,.5);
    for(const [dx,dz,r] of [[1.05,-.55,.08],[1.15,.3,.07],[-1.1,-.5,.075],[.75,-.65,.06],[.3,-.7,.065]]){ const m=new THREE.Mesh(new THREE.CircleGeometry(r,14,.3,Math.PI*2-.3),padM); m.rotation.x=-Math.PI/2; m.rotation.z=rnd()*6; add(m,cx+dx,H-.075,cz+dz); }
    lathe([[0,0],[.025,.01],[.04,.035],[.03,.05]],lotus,cx+1.05,H-.07,cz-.55,null,scene,8);
    const fishM=M(0xe07a2a,.5), fishW=M(0xf2e8da,.5), fish=[];
    for(let i=0;i<4;i++){ const f=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),i===2?fishW:fishM); b.scale.set(2,.7,.9); f.add(b);
      const tl=new THREE.Mesh(new THREE.ConeGeometry(.025,.05,4),i===2?fishW:fishM); tl.rotation.z=Math.PI/2; tl.position.x=.09; f.add(tl); scene.add(f); ZL_DYN.push(f); fish.push({f,a:i*1.6,r:.85+(i%2)*.18,w:(i%2?-.32:.27),y:H-.13-(i%3)*.04}); }
    const FC={x:cx+.15,z:cz-.35};
    // a hidden light at the foot of the rock at night
    const up=new THREE.SpotLight(0xffd9a0,0,4.5,.8,.6,1.5); up.position.set(cx+.9,H+.05,cz-.75); up.target.position.set(rx,H+1.1,rz); scene.add(up); scene.add(up.target);
    ZL_ANIM.push(dt=>{ for(const F of fish){ F.a+=F.w*dt; F.f.position.set(FC.x+Math.cos(F.a)*F.r,F.y,FC.z+Math.sin(F.a)*F.r*.42); F.f.rotation.y=-Math.atan2(Math.cos(F.a)*F.r*.42*Math.sign(F.w),-Math.sin(F.a)*F.r*Math.sign(F.w)); }
      up.intensity=(typeof SKY_DAY!=='undefined'&&SKY_DAY<.35)?3:0; });
    OB(P.x0,P.x1,P.z0,P.z1); }

  /* ---------- the stone bench before the pool (a seat); 含笑 (11-npc.js) at its west end, 茶花 at its east end ---------- */
  const BENCH={x:16.2,z:12.35};
  { const B=BENCH;
    if(!SEAT_KIND.pond) SEAT_KIND.pond={eye:1.1,pitch:-.12,front:false,sink:-.42,label:'小坐',hello:(VRT.vgsit&&VRT.vgsit.body)||'在水池前的石椅坐下。',status:()=>(VRT.vgsit&&VRT.vgsit.title)||'在院子看水池'};
    const sis=[-.35,.35].map(o=>{ const si=addSeat(B.x+o,B.z,Math.PI,'pond','石椅'); SEATS[si].ap={x:B.x+o,z:B.z-.72}; return si; });
    box(1.4,.09,.42,stoneLt,B.x,.43,B.z,scene,{type:'seat',si:sis[0]}); const h2=box(.7,.09,.42,stoneLt,B.x+.35,.435,B.z,scene,{type:'seat',si:sis[1]}); h2.visible=false;
    for(const o of [-.5,.5]) bx(.22,.39,.34,stoneM,B.x+o,.195,B.z);
    OB(B.x-.7,B.x+.7,B.z-.21,B.z+.21);
    const ct=tag('vgcha'), C={x:17.5,z:12.45}; const h=jar(C.x,C.z,POT.celadon,ct,.28,.46); oldTree(SP.cha,group(C.x,h,C.z,0),ct); OB(C.x-.3,C.x+.3,C.z-.3,C.z+.3); }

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
    const limbs=[[-1.2,2.3,.3],[1.1,2.5,-.2],[.2,2.7,1.0],[-.4,2.6,-1.0],[.9,2.4,.9]];
    for(const [x,y,z] of limbs){ limb([[0,1.7,0],[x*.45,y-.15,z*.45],[x,y,z]],.09,.035,barkM,g,7);
      for(let k=0;k<3;k++){ const ox=x*(.5+k*.2), oz=z*(.5+k*.2), oy=y-.1-k*.05, l=.8+rnd()*1.1; limb([[ox,oy,oz],[ox+(rnd()-.5)*.05,oy-l*.5,oz],[ox+(rnd()-.5)*.08,oy-l,oz+(rnd()-.5)*.05]],.012,.006,barkM,g,4); } }
    for(const [x,y,z,s] of [[-1.2,2.5,.3,.9],[1.1,2.7,-.2,.95],[.2,2.95,1.0,.85],[-.4,2.85,-1.0,.85],[.9,2.6,.9,.8],[0,3.15,0,1.1],[-.6,3.0,.6,.8],[.6,3.05,-.6,.8]]) pad(x,y,z,s,0x2c5428,g,t,16,.55);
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
    if(kind==='phal'){ const top=shelfPot(x,y,z,PT.cel,t,.2,.2,.12), g=group(x,top,z,rot); g.scale.setScalar(sc);
      for(let i=0;i<5;i++){ const l=new THREE.Mesh(new THREE.CircleGeometry(.07,10),leafM(0x2f5a28,i%3)); l.scale.set(.55,1.5,1); l.material.side=THREE.DoubleSide; l.position.set(Math.cos(i*1.3)*.07,.03,Math.sin(i*1.3)*.07); l.rotation.set(-1.2,i*1.3,0); g.add(l); }
      const sp=limb([[0,0,0],[.02,.22,0],[.1,.36,0],[.2,.38,0]],.004,.003,M(0x4a5a30,.7),g,4);
      blossoms([[.08,.35,0],[.12,.37,0],[.16,.38,0],[.2,.37,0],[.04,.32,0]],(x+z)%2<1?0xf6f0f4:0xc85a9a,.03,MO.always,g,'flat'); return; }
    if(kind==='cymb'){ const top=shelfPot(x,y,z,PT.grey,t,.24,.24,.13), g=group(x,top,z,rot); g.scale.setScalar(sc);
      for(let i=0;i<12;i++){ const l=new THREE.Mesh(new THREE.PlaneGeometry(.018,.36),leafM(0x2e5a26,i%3)); l.geometry.translate(0,.18,0); l.rotation.set(-.3-rnd()*.5,i*.52,0); l.material.side=THREE.DoubleSide; g.add(l); }
      blossoms([[.04,.34,0],[.06,.38,.02],[.07,.41,-.01]],0xe8e0b0,.018,m=>m===1||m===2,g); return; } }
  // a hanging slatted basket with an orchid (vanda: hanging roots; dendrobium: canes)
  function basket(x,z,yTop,kind,t){ const y=1.95, g=group(x,y,z,rnd()*6), wd=cedarD;
    for(let i=0;i<4;i++){ const o=-.09+i*.06; bx(.22,.02,.02,wd,0,.02+i*.035,o,null,g); bx(.02,.02,.22,wd,o,.035+i*.035,0,null,g); }
    const w=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,yTop-y,3),M(0x333333,.6)); w.position.y=(yTop-y)/2+.14; g.add(w);
    if(kind==='vanda'){ for(let i=0;i<8;i++){ const l=new THREE.Mesh(new THREE.PlaneGeometry(.05,.26),leafM(0x3d6a2c,i%3)); l.geometry.translate(0,.13,0); l.position.y=.15+i*.025; l.rotation.set(0,i*Math.PI,(i%2?1:-1)*(.9+rnd()*.3)); l.material.side=THREE.DoubleSide; g.add(l); }
      for(let i=0;i<9;i++){ const r=new THREE.Mesh(new THREE.CylinderGeometry(.004,.003,.35+rnd()*.35,3),M(0xbfc2b0,.8)); r.position.set((rnd()-.5)*.15,-.2,(rnd()-.5)*.15); g.add(r); }
      blossoms([[.1,.42,0],[.13,.46,.02],[.15,.5,0],[.12,.54,.01]],0x8a4ab8,.035,MO.always,g,'flat'); }
    else { for(let i=0;i<6;i++){ const c=limb([[0,.12,0],[Math.cos(i)*.06,.35,Math.sin(i)*.06],[Math.cos(i)*.08,.55+rnd()*.1,Math.sin(i)*.08]],.012,.008,M(0x8a8a40,.7),g,5); pad(Math.cos(i)*.08,.5,Math.sin(i)*.08,.08,0x4a7a32,g,t,3,.8); }
      blossoms(scatter([[0,.45,0,.16]],14,.1),0xf0e8f0,.022,MO.always,g,'flat'); }
    const hit=new THREE.Mesh(new THREE.BoxGeometry(.3,.6,.3),new THREE.MeshBasicMaterial({visible:false})); hit.position.y=.25; hit.userData=t; g.add(hit); pickables.push(hit); }
  // a banana clump in a stone-edged pit: three plants of different heights
  function bananaClump(x,z,t){ const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.07,6,24),stoneM); ring.rotation.x=Math.PI/2; add(ring,x,.06,z,t); bx(1.15,.02,1.15,soilM,x,.06,z); OB(x-.7,x+.7,z-.7,z+.7);
    for(const [dx,dz,h] of [[0,0,1.0],[.3,.25,.75],[-.25,.3,.55]]){ const g=group(x+dx,.06,z+dz,rnd()*6); g.scale.setScalar(h); const mat=leafMat('banana');
      limb([[0,0,0],[.03,.9,0],[0,1.8,0]],.14,.1,M(0x7a8450,.8),g,10); for(let i=0;i<8;i++) pick(bigLeaf(g,mat,.75,1.6+rnd()*.4,.35,i*.8+rnd()*.3,1.2+rnd()*.5,1.75,.6),t); }
    for(let i=0;i<6;i++){ const f=group(x+(rnd()-.5)*.9,.07,z+(rnd()-.5)*.9); f.scale.setScalar(1.8); for(let k=0;k<4;k++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,.24),fernM); pl.position.y=.08; pl.rotation.set(-.55-rnd()*.4,k*1.6+rnd(),0); f.add(pl); } } }

  // 中軸石板路：過廳門到南廳門，灰色石板
  { const slab=ctex(512,256,(g,w,h)=>{ g.fillStyle='#5f5b55'; g.fillRect(0,0,w,h); const R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(57);
      for(let i=0;i<4;i++){ const v=R(); g.fillStyle=`rgb(${128+v*22},${125+v*20},${118+v*18})`; g.fillRect(i*128+3,3,122,h-6); speck(g,w,h,600,['#8d8a83','#a7a49b','#77746d'],.35,[1,4]); } });
    const x0=14.5, x1=25.0, W=1.1, tx=slab.clone(); tx.needsUpdate=true; tx.repeat.set((x1-x0)/2.2,1);
    const m=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,W),new THREE.MeshStandardMaterial({map:tx,roughness:.9})); m.rotation.x=-Math.PI/2; m.position.set((x0+x1)/2,.006,9.8); m.receiveShadow=true; scene.add(m); }

  // 兩廂靠過廳那段各一座長層架（x 22.1–24.0），過廳大門兩側各一座（z 5.75–8.55、11.05–13.85）
  const SH={
    E:shelf(22.1,24.0,4.35,1,'x',tag('vgshelf')), W:shelf(22.1,24.0,15.25,-1,'x',tag('vgshelf')),
    GE:shelf(5.75,8.55,24.95,-1,'z',tag('vgshelf')), GW:shelf(11.05,13.85,24.95,-1,'z',tag('vgshelf'))};
  // bottom: trunk bonsai and the Vietnamese pieces; middle: smaller ones; top: orchids
  const fill=(S,a0,L,rows,rotBase)=>rows.forEach((row,tier)=>row.forEach(([kind,k,sc],i)=>onShelf(kind,S(a0+(i+.5)*L/row.length,tier),rotBase+i*.9+tier,tag(k),sc)));
  fill(SH.E,22.1,1.9,[[['zhenbai','vgzhenbai',1.0],['adenium','vgadenium',1.3],['quemei','vgquemei',1.0]],[['jinju','vgjinju',.55],['yangtao','vgyangtao',.75]],[['phal','vgphal',1],['cymb','vglan',1],['phal','vgphal',1]]],.3);
  fill(SH.W,22.1,1.9,[[['langyu','vglangyu',1.0],['adenium','vgadenium',1.2],['fujiancha','vgfujiancha',1.1]],[['jiuli','vgjiuli',.75],['jinju','vgjinju',.55]],[['cymb','vglan',1],['phal','vgphal',1],['cymb','vglan',1]]],Math.PI+.3);
  fill(SH.GE,5.75,2.8,[[['shiliu','vgshiliu',.65],['bougain','vgbougain',.6],['huangmei','vghuangmei',.75]],[['jimu','vgjimu',.8],['shuimei','vgshuimei',.8]],[['phal','vgphal',1],['adenium','vgadenium',.9],['cymb','vglan',1]]],Math.PI/2);
  fill(SH.GW,11.05,2.8,[[['huangmei','vghuangmei',.75],['bougain','vgbougain',.6],['yangtao','vgyangtao',.75]],[['shuimei','vgshuimei',.8],['jimu','vgjimu',.8]],[['cymb','vglan',1],['adenium','vgadenium',.9],['phal','vgphal',1]]],-Math.PI/2);
  // 層架上方簷下的蘭花籃
  for(const [x,z,k] of [[22.4,4.6,'vanda'],[23.2,4.6,'dend'],[23.9,4.6,'vanda'],[22.4,15.0,'dend'],[23.2,15.0,'vanda'],[23.9,15.0,'dend'],
    [24.7,6.2,'vanda'],[24.7,7.1,'dend'],[24.7,8.1,'vanda'],[24.7,11.5,'vanda'],[24.7,12.5,'dend'],[24.7,13.4,'vanda']]) basket(x,z,3.0,k,tag(k==='vanda'?'vgvanda':'vgdend'));
  // 過廳兩個牆角：芭蕉叢
  bananaClump(24.25,5.05,tag('vgbanana')); bananaClump(24.25,14.55,tag('vgbanana'));

  // 榕樹下的茶座：圓石桌、三個石鼓凳、一套茶具；旁邊一個矮寬石盆種荷花
  { const T={x:16.3,z:7.75}, t=tag('vgteatable');
    if(!SEAT_KIND.banyan) SEAT_KIND.banyan={eye:1.1,pitch:-.12,front:true,sink:-.42,label:'喝茶',hello:(VRT.vgtea&&VRT.vgtea.body)||'在榕樹下的石桌坐下，喝杯茶。',status:()=>(VRT.vgtea&&VRT.vgtea.title)||'在榕樹下喝茶'};
    cyl(.2,.26,.68,stoneM,T.x,.34,T.z,t,scene,12); cyl(.5,.5,.07,stoneLt,T.x,.715,T.z,t,scene,24);
    const tp=M(0x5a3a2a,.4), cupM=M(0xe8e2d4,.35);
    lathe([[0,0],[.05,0],[.07,.04],[.065,.08],[.035,.1],[0,.1]],tp,T.x,.75,T.z,t,scene,14); { const sp=cyl(.008,.012,.07,tp,T.x+.08,.8,T.z,null,scene,5); sp.rotation.z=-.9; }
    for(let i=0;i<4;i++){ const a=i*Math.PI/2+.4; lathe([[0,0],[.02,0],[.028,.03],[0,.03]],cupM,T.x+Math.cos(a)*.24,.75,T.z+Math.sin(a)*.24,t,scene,10); }
    for(const a of [Math.PI,0,Math.PI/2]){ const sx=T.x+Math.cos(a)*.78, sz=T.z+Math.sin(a)*.78, yaw=Math.atan2(-(T.x-sx),-(T.z-sz));   // three stools: 南廳 side, yard side, path side (none against the planter)
      const si=addSeat(sx,sz,yaw,'banyan','石鼓凳'); SEATS[si].ap={x:T.x+Math.cos(a)*1.35,z:T.z+Math.sin(a)*1.35}; lathe([[0,0],[.17,0],[.2,.12],[.21,.22],[.2,.34],[.17,.44],[0,.44]],stoneM,sx,0,sz,{type:'seat',si},scene,16); OB(sx-.2,sx+.2,sz-.2,sz+.2); }
    OB(T.x-.5,T.x+.5,T.z-.5,T.z+.5);
    // 荷花石盆
    const L={x:17.65,z:6.05}, lt=tag('vglotus'); lathe([[0,0],[.3,0],[.42,.18],[.45,.32],[0,.32]],stoneM,L.x,0,L.z,lt,scene,24);
    const w=new THREE.Mesh(new THREE.CircleGeometry(.41,20),M(0x2b4438,.06,{metalness:.15})); w.rotation.x=-Math.PI/2; add(w,L.x,.29,L.z,lt);
    const g=group(L.x,.3,L.z,0); for(const [a,r] of [[0,.2],[2,.16],[4,.24]]){ const p=new THREE.Mesh(new THREE.CircleGeometry(.09,12,.3,Math.PI*2-.3),M(0x3d6b2f,.6,{side:THREE.DoubleSide})); p.rotation.x=-Math.PI/2; p.position.set(Math.cos(a)*r,.005,Math.sin(a)*r); g.add(p); }
    for(const [a,h] of [[1,.5],[3.2,.38],[5,.42]]){ const s=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,h,4),M(0x4a6a2a,.7)); s.position.set(Math.cos(a)*.12,h/2,Math.sin(a)*.12); g.add(s); const lf=new THREE.Mesh(new THREE.CircleGeometry(.13,14),M(0x3d6b2f,.6,{side:THREE.DoubleSide})); lf.rotation.x=-Math.PI/2+.3; lf.position.set(Math.cos(a)*.12,h,Math.sin(a)*.12); g.add(lf); }
    blossoms([[-.06,.55,.1],[.1,.45,-.08]],0xf0b0c4,.06,m=>m>=5&&m<=9,g,'fruit'); OB(L.x-.45,L.x+.45,L.z-.45,L.z+.45); }

  // 兩廂明間門邊（靠過廳那側）：一對藤椅夾一張小几，貼著牆，面向院子
  { const rat=std(ctex(128,128,(g,w,h)=>{ g.fillStyle='#b08850'; g.fillRect(0,0,w,h); g.strokeStyle='#8a6634'; g.lineWidth=2; for(let i=0;i<w;i+=8){ g.beginPath(); g.moveTo(i,0); g.lineTo(i+h,h); g.stroke(); g.beginPath(); g.moveTo(i,h); g.lineTo(i+h,0); g.stroke(); } }),2,2,{roughness:.8}), cane=M(0x9a7440,.6);
    if(!SEAT_KIND.rattan) SEAT_KIND.rattan={eye:1.08,pitch:-.05,front:true,sink:-.45,label:'小坐',hello:(VRT.vgrattan&&VRT.vgrattan.body)||'在簷下的藤椅坐下。',status:()=>(VRT.vgrattan&&VRT.vgrattan.title)||'在簷下坐著'};
    const chair=(x,z,yaw)=>{ const si=addSeat(x,z,yaw,'rattan','藤椅'), g=group(x,0,z,yaw+Math.PI), t={type:'seat',si};
      bx(.52,.06,.5,rat,0,.42,0,t,g); bx(.52,.5,.05,rat,0,.72,.23,t,g); for(const s of [-1,1]){ bx(.05,.22,.5,rat,s*.26,.56,0,t,g); }
      for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){ const l=cyl(.018,.018,.42,cane,a*.23,.21,b*.21,null,g,6); }
      OB(x-.3,x+.3,z-.3,z+.3); };
    const table=(x,z)=>{ cyl(.2,.2,.03,cedar,x,.5,z,tag('vgrattan')); cyl(.025,.03,.5,cedarD,x,.25,z,null,scene,6); cyl(.13,.15,.02,cedarD,x,.01,z,null,scene,10); OB(x-.2,x+.2,z-.2,z+.2); };
    chair(20.95,4.75,Math.PI); table(21.42,4.6); chair(21.85,4.75,Math.PI);
    chair(20.95,14.85,0); table(21.42,15.0); chair(21.85,14.85,0); }

  /* ---------- 水生's round ---------- */
  NP.gardenRound=[
    {p:{x:14.95,z:11.7},f:NP.hanxiao,act:'water'},            // 含笑
    {p:{x:18.4,z:13.1},f:{x:16.8,z:13.8},act:'prune'},        // the pool
    {p:{x:17.6,z:11.6},f:{x:17.5,z:12.45},act:'water'},       // 茶花
    {p:{x:23.05,z:5.85},f:{x:23.05,z:4.6},act:'prune'},       // 東廂 shelf
    {p:{x:23.5,z:7.15},f:{x:24.6,z:7.15},act:'water'},        // 過廳 east shelf and the orchids above
    {p:{x:23.5,z:12.45},f:{x:24.6,z:12.45},act:'water'},      // 過廳 west shelf
    {p:{x:23.05,z:13.75},f:{x:23.05,z:15.0},act:'prune'},     // 西廂 shelf
    {p:{x:18.0,z:7.55},f:{x:17.65,z:6.05},act:'water'}];      // the lotus, the banyan       // the banyan       // the banyan      // 黃梅, 雀梅
  window.__GARDEN={POOL,BENCH,PLANTER};

  /* ---------- click texts (the back office can override them: texts › vg*) ---------- */
  for(const [key,title,body] of [
    ['vgpool','假山水池','南廳和西廂牆角的假山水池，水生照阿荷說的南定老家院子砌的。假山上一株小榕，半山有座小塔，池邊一座小橋。池裡種睡蓮，養幾條魚。'],
    ['vghanxiao','含笑','水生叔養了多年的含笑，從前種在地上，院子改了以後移進大釉缸裡。白天開，傍晚收，夜裡最香。'],
    ['vgzhenbai','真柏','層架上一盆真柏，活的樹皮和白色的枯幹扭在一起往上長。'],
    ['vgquemei','雀梅','一盆雀梅，老幹橫出，小葉密密的。'],
    ['vgjiuli','九里香','層架上一盆九里香，夏秋開白花，香氣淡淡的。'],
    ['vglangyu','榔榆','一盆榔榆，幹直，枝條細。'],
    ['vgjimu','檵木','紅花檵木，葉子是紫紅的，春天開桃紅的細花。'],
    ['vgfujiancha','福建茶','一盆福建茶，葉子深綠發亮，常年開小白花。'],
    ['vgshelf','層架','三階的杉木層架，風吹日曬成了灰褐色。下層放樹樁盆景，上層放蘭花。'],
    ['vgadenium','沙漠玫瑰','越南人叫 sứ，樹幹肥胖，像一個小酒甕，枝頭開桃紅的花。'],
    ['vgyangtao','楊桃','一盆小楊桃，枝上掛著幾顆黃綠的果。'],
    ['vgphal','蝴蝶蘭','素燒盆裡一株蝴蝶蘭，花梗彎出去，一朵一朵像停著的蝴蝶。'],
    ['vgvanda','萬代蘭','簷下吊著的木籃，萬代蘭的根垂在半空中，開紫色的花。越南人家常這樣養。'],
    ['vgdend','石斛蘭','簷下吊著的木籃，石斛蘭一節一節的莖，開白花。'],
    ['vgteatable','石桌','榕樹底下一張圓石桌，桌上一把茶壺、幾個杯子。'],
    ['vgtea','在榕樹下喝茶','在榕樹下的石凳坐下，倒一杯茶。'],
    ['vgrattan','在簷下坐著','在簷下的藤椅坐下，看院子。'],
    ['vglotus','荷花','矮寬的石盆裡種荷花，越南的國花。夏天開粉紅的花。'],
    ['vgjinju','金桔','層架上一盆小金桔，冬天結滿橘黃的果，過年最好看。'],
    ['vglan','報歲蘭','素燒盆裡一叢報歲蘭，過年前後抽花，香得很。'],
    ['vgsit','在院子看水池','在水池前的石椅坐下。'],
    ['vgcha','茶花','青瓷缸裡一株茶花，冬天到春天開紅花。'],
    ['vgrong','榕樹','牆角磚砌花台裡的一株榕樹，幾根幹長在一起，枝上垂著氣根。夏天在底下乘涼。'],
    ['vgshuimei','水梅','層架上一盆懸崖式的水梅，枝條垂到盆外，春天開細碎的白花。'],
    ['vghuangmei','黃梅','越南人過年要擺的黃梅。一、二月開滿黃花，其他時候只有葉子。'],
    ['vgbanana','芭蕉','過廳兩邊牆角各一叢芭蕉，三株高矮不一，葉子又長又寬，風一吹就裂成一條一條。'],
    ['vgbougain','九重葛','層架上一盆老樁九重葛，秋天到春天開滿桃紅色的花。'],
    ['vgshiliu','石榴','層架上一盆老樁石榴，初夏開橘紅的花，秋天結果。'],
    ['vglotus','碗蓮','大碗裡種一株碗蓮，夏天開粉紅的花。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
})();
// {% endraw %}

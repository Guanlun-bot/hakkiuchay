// {% raw %}
/* ================= 第二進院子：庭院（越南的點子、中式的手法） =================
   阿荷說起南定老家的院子，水生照著做；植物只有水生照顧。照中式造園「一主、一次、一小，其餘留白」：
   主景：西北角（南廳與西廂的牆角）假山水池：天然石塊砌邊，假山約兩公尺，老榕附石，石縫有蕨與青苔，
         半山一汪小池流下一道瀑布（有水聲），小亭、小橋、釣翁；池前一張石椅（能坐），兩端一缸含笑（11-npc.js）、一缸茶花。
   次景：過廳大門兩側一對老樁桂花，腳邊各立一塊景石。
   小景：東廂靠過廳那段空牆前一道粉牆，牆前一盆真柏（帶舍利幹）配一塊石頭。
   其餘：東北角磚砌花台種三株檳榔，地被是蕨；西廂空牆前一盆九里香。中間紅磚留空，四邊一條卵石鋪地的邊帶。
   留空：中軸（過廳門到南廳門）、兩廂明間門前的橫向通道（x 18.6–22.0，集合點名排在 x 21.0）。
   點每一樣東西看說明（texts 的 vg*）。 */
(function(){
  const M=(c,r=.85,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const add=(mesh,x,y,z,tag,p=scene)=>{ mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; if(tag){ mesh.userData=tag; pickables.push(mesh); } p.add(mesh); return mesh; };
  const cyl=(r1,r2,h,m,x,y,z,tag,p=scene,seg=14)=>add(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m),x,y,z,tag,p);
  const bx=(w,h,d,m,x,y,z,tag,p=scene)=>add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),x,y,z,tag,p);
  const lathe=(pts,m,x,y,z,tag,p=scene,seg=28)=>add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg),m),x,y,z,tag,p);
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z);
  const month=()=>Number(new Date().toLocaleString('en-US',{timeZone:'Asia/Taipei',month:'numeric'}));
  // jitter a geometry's vertices (shared positions move together so it stays closed)
  const lumpy=(g,a0,a1)=>{ const a=g.attributes.position, K=new Map(); for(let i=0;i<a.count;i++){ const key=a.getX(i).toFixed(3)+','+a.getY(i).toFixed(3)+','+a.getZ(i).toFixed(3); if(!K.has(key)) K.set(key,a0+rnd()*(a1-a0)); const k=K.get(key); a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k); } g.computeVertexNormals(); return g; };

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
  const rockTex=ctex(512,512,(g,w,h)=>{ g.fillStyle='#8e8a80'; g.fillRect(0,0,w,h); speck(g,w,h,3000,['#6a665d','#a7a397','#5a564e','#b5b0a3'],.5,[1,5]);
    const R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(29); for(let k=0;k<60;k++){ g.fillStyle='rgba(40,38,34,.45)'; g.beginPath(); g.ellipse(R()*w,R()*h,2+R()*6,1+R()*4,R()*3,0,Math.PI*2); g.fill(); } });
  const fernTex=ctex(128,256,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#3f6a2e'; g.lineWidth=3; g.beginPath(); g.moveTo(w/2,h); g.quadraticCurveTo(w/2+8,h/2,w/2-4,6); g.stroke();
    for(let y=14;y<h-8;y+=7){ const t=y/h, l=(.15+.85*Math.sin(Math.PI*t))*w*.45; g.strokeStyle=y%14?'#4d7d35':'#3d6a2b'; g.lineWidth=3; g.beginPath(); g.moveTo(w/2,y); g.lineTo(w/2-l,y-6); g.moveTo(w/2,y); g.lineTo(w/2+l,y-6); g.stroke(); } });
  const fallTex=ctex(64,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(5); for(let k=0;k<70;k++){ const x=R()*w, y=R()*h, l=20+R()*60; g.strokeStyle=`rgba(235,242,245,${.25+R()*.5})`; g.lineWidth=1+R()*2; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(R()-.5)*3,y+l); g.stroke(); } });
  const plasterTex=ctex(256,256,(g,w,h)=>{ g.fillStyle='#ece7db'; g.fillRect(0,0,w,h); speck(g,w,h,900,['#ddd6c6','#f5f1e8','#d2cab8'],.35,[1,4]); });

  /* ---------- materials ---------- */
  const barkM=std(barkTex,1,2,{roughness:.95}), deadM=M(0xd9d2c2,.8), rockM=std(rockTex,1,1,{roughness:1,color:0x8a857c}), rockD=std(rockTex,1,1,{roughness:1,color:0x6e6a63});
  const fernM=new THREE.MeshStandardMaterial({map:fernTex,transparent:true,alphaTest:.45,side:THREE.DoubleSide,roughness:.85});
  const mossM=M(0x4c6234,1), soilM=M(0x3e2f22,1), stoneM=M(0x8d877d,.95), stoneLt=M(0xa9a397,.9);
  const glazeBrown=M(0x4e3322,.3), glazeCeladon=M(0x7d8f7a,.3), clayM=M(0x8a5a3e,.8);

  /* ---------- 紅磚埕 (aged) and a pebble border band ---------- */
  if(FIRST.lawn){ const L=FIRST, W=L.x1-L.x0+.6, D=L.z1-L.z0+.4; FIRST.lawn.material=std(brickTex,W/4.8,D/4.8,{roughness:.9}); }
  { const C={x0:14.95,x1:24.55,z0:4.95,z1:14.65}, B=.45;
    const strip=(x0,x1,z0,z1)=>{ const w=x1-x0, d=z1-z0, t=pebbleTex.clone(); t.needsUpdate=true; t.repeat.set(w/B,d/B); const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:t,roughness:.95})); m.rotation.x=-Math.PI/2; m.position.set((x0+x1)/2,.004,(z0+z1)/2); m.receiveShadow=true; scene.add(m); };
    strip(C.x0,C.x1,C.z0,C.z0+B); strip(C.x0,C.x1,C.z1-B,C.z1); strip(C.x0,C.x0+B,C.z0+B,C.z1-B); strip(C.x1-B,C.x1,C.z0+B,C.z1-B); }

  /* ---------- an old tree: a tapered, twisting trunk with bark, branches, dead wood (舍利), pads of foliage ---------- */
  function limb(pts,r0,r1,mat,p,radial=9){ const curve=new THREE.CatmullRomCurve3(pts.map(q=>V3(...q))), seg=Math.max(6,pts.length*5), g=new THREE.TubeGeometry(curve,seg,1,radial,false), a=g.attributes.position;
    for(let i=0;i<=seg;i++){ const t=i/seg, c=curve.getPointAt(t), r=r0+(r1-r0)*Math.pow(t,.8); for(let j=0;j<=radial;j++){ const k=i*(radial+1)+j, wob=1+.12*Math.sin(j*2.1+i*.7); a.setXYZ(k,c.x+(a.getX(k)-c.x)*r*wob,c.y+(a.getY(k)-c.y)*r*wob,c.z+(a.getZ(k)-c.z)*r*wob); } }
    g.computeVertexNormals(); const m=new THREE.Mesh(g,mat); m.castShadow=true; p.add(m); return m; }
  function pad(x,y,z,s,mat,p,tag,n=8){ for(let k=0;k<n;k++){ const a=rnd()*6.28, rr=s*.55*Math.sqrt(rnd()); const c=add(new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(s*(.32+rnd()*.18),1),.8,1.15),mat),x+Math.cos(a)*rr,y+(rnd()-.5)*s*.12,z+Math.sin(a)*rr*.85,tag,p); c.scale.y=.5; } }
  function oldTree(T,parent,tag){ const g=new THREE.Group(); parent.add(g); const leaf=M(T.leaf,.82);
    limb(T.trunk,T.r0,T.r1,barkM,g); for(const b of (T.branches||[])) limb(b[0],b[1],b[2],barkM,g,7); for(const b of (T.dead||[])) limb(b[0],b[1],b[2],deadM,g,7);
    if(T.flare) for(let i=0;i<5;i++){ const a=i*1.26+rnd()*.4; limb([[0,.12,0],[Math.cos(a)*T.flare*.6,.03,Math.sin(a)*T.flare*.6],[Math.cos(a)*T.flare,-.01,Math.sin(a)*T.flare]],T.r0*.55,T.r0*.15,barkM,g,6); }
    for(const [x,y,z,s] of T.pads) pad(x,y,z,s,leaf,g,tag);
    const fl=[]; if(T.flower){ const fm=M(T.flower,.75,{emissive:T.flower,emissiveIntensity:.04}); for(let i=0;i<(T.nf||30);i++){ const [x,y,z,s]=T.pads[i%T.pads.length], a=rnd()*6.28, rr=s*.55*Math.sqrt(rnd()); const f=new THREE.Mesh(new THREE.SphereGeometry(T.fs||.02,7,4),fm); f.scale.y=.55; f.position.set(x+Math.cos(a)*rr,y+s*.12+rnd()*.03,z+Math.sin(a)*rr*.85); g.add(f); fl.push(f); } }
    g.userData.flowers=fl; return g; }
  const seasonal=(t,on)=>ZL_ANIM.push(()=>{ if(!t.userData.t||performance.now()>t.userData.t){ t.userData.t=performance.now()+600000; const v=on(month()); for(const f of t.userData.flowers) f.visible=v; } });

  /* =============== 主景：假山水池 =============== */
  const POOL={x0:14.55,x1:18.05,z0:12.45,z1:15.25, wy:.36};
  { const P=POOL, tag={type:'vgpool'}, W=P.x1-P.x0, D=P.z1-P.z0, cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2;
    bx(W,.06,D,M(0x1b2620,1),cx,.03,cz);
    const water=new THREE.Mesh(new THREE.PlaneGeometry(W-.1,D-.1),M(0x2b4438,.06,{metalness:.15,transparent:true,opacity:.88})); water.rotation.x=-Math.PI/2; add(water,cx,P.wy,cz,tag); water.castShadow=false;
    // low washed-stone footing on the two open sides, natural rocks along the rim on top of it
    bx(W,.24,.18,stoneM,cx,.12,P.z0+.09,tag); bx(.18,.24,D,stoneM,P.x1-.09,.12,cz,tag);
    const rock=(r,sx,sy,sz,x,y,z,m=rockM,t=tag)=>{ const o=add(new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(r,2),.7,1.15),m),x,y,z,t); o.scale.set(sx,sy,sz); o.rotation.y=rnd()*6.28; return o; };
    for(let x=P.x0+.2;x<P.x1-.1;x+=.3+rnd()*.12) rock(.15+rnd()*.07,1.3,.75+rnd()*.5,1,x,.3+rnd()*.05,P.z0+.08+rnd()*.05,rnd()<.5?rockM:rockD);
    for(let z=P.z0+.25;z<P.z1-.05;z+=.3+rnd()*.12) rock(.15+rnd()*.07,1,.75+rnd()*.5,1.3,P.x1-.08-rnd()*.05,.3+rnd()*.05,z,rnd()<.5?rockM:rockD);
    for(let x=P.x0+.1;x<P.x1;x+=.45) rock(.26,1.2,1.4,.8,x,.35,P.z1-.12,rockD);   // the back, against the 西廂 wall
    for(let z=P.z0+.2;z<P.z1;z+=.45) rock(.26,.8,1.4,1.2,P.x0+.12,.35,z,rockD);   // against the 南廳 wall
    // the mountain in the back corner: spires of different heights, set back from one another
    const MX=15.55, MZ=14.35, peaks=[[0,0,2.05,.3],[.45,.15,1.6,.26],[-.45,.25,1.35,.24],[.15,-.45,1.15,.22],[.85,.4,1.0,.2],[-.6,-.25,.85,.2],[1.15,-.05,.7,.17],[.5,-.7,.6,.18]];
    for(const [dx,dz,h,r0] of peaks){ const r=r0*1.25; rock(r*1.4,1.1,.55,1,MX+dx,.4,MZ+dz,rockD); rock(r,.9,h/(2*r)*.95,.85,MX+dx,.25+h/2,MZ+dz,rnd()<.5?rockM:rockD); }
    // hollows on the face of the mountain
    for(const [dx,dy,dz] of [[.3,.9,-.3],[-.25,.6,-.1],[.7,.55,0]]){ const h=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),M(0x24221e,1)); h.scale.set(1,1.4,.6); h.position.set(MX+dx,dy,MZ+dz-.2); scene.add(h); }
    // the banyan on the second peak: roots over the rock, a low spreading crown
    const ban=new THREE.Group(); ban.position.set(MX+.45,1.68,MZ+.15); scene.add(ban);
    oldTree({trunk:[[0,0,0],[-.08,.15,-.04],[.05,.3,-.08],[-.04,.42,-.04]],r0:.06,r1:.025,leaf:0x2b5226,flare:.18,
      branches:[[[[-.02,.28,-.06],[-.22,.36,-.12],[-.38,.38,-.08]],.025,.01],[[[.03,.32,-.07],[.2,.4,-.02],[.32,.44,.05]],.022,.01]],
      pads:[[-.32,.44,-.1,.24],[.28,.5,.04,.22],[0,.56,-.06,.26],[-.12,.46,.12,.18]]},ban,tag);
    for(const [a,l] of [[0,.7],[1.9,.9],[3.6,.55],[5,.8]]) limb([[0,.02,0],[Math.cos(a)*.14,-l*.4,Math.sin(a)*.12],[Math.cos(a)*.2,-l,Math.sin(a)*.16]],.016,.008,barkM,ban,5);
    // the upper pocket pool on a ledge, and the fall from it into the lower pool
    const ledge=V3(MX+.9,1.02,MZ-.55); rock(.22,1.6,.45,1.2,ledge.x,ledge.y-.08,ledge.z+.05,rockD);
    const pw=new THREE.Mesh(new THREE.CircleGeometry(.17,16),M(0x2b4438,.06,{metalness:.15})); pw.rotation.x=-Math.PI/2; add(pw,ledge.x,ledge.y+.03,ledge.z,tag); pw.castShadow=false;
    const fallM=new THREE.MeshBasicMaterial({map:fallTex,transparent:true,depthWrite:false,opacity:.85,side:THREE.DoubleSide}); fallM.map.repeat.set(1,1.5);
    const fh=ledge.y-P.wy, fall=new THREE.Mesh(new THREE.PlaneGeometry(.18,fh),fallM); fall.position.set(ledge.x+.02,P.wy+fh/2,ledge.z-.19); scene.add(fall);
    const ringM=new THREE.MeshBasicMaterial({color:0xe8eef0,transparent:true,opacity:.5,depthWrite:false}), ring=new THREE.Mesh(new THREE.RingGeometry(.06,.09,20),ringM); ring.rotation.x=-Math.PI/2; ring.position.set(ledge.x+.02,P.wy+.005,ledge.z-.2); scene.add(ring);
    // ferns in the crevices, moss on the rocks
    for(let i=0;i<16;i++){ const [dx,dz,h]=peaks[i%peaks.length], y=.45+rnd()*Math.min(1.1,h*.7), f=new THREE.Group(); f.position.set(MX+dx+(rnd()-.5)*.3,y,MZ+dz-.18-rnd()*.1); scene.add(f);
      for(let k=0;k<3;k++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,.24),fernM); pl.position.y=.08; pl.rotation.set(-.5-rnd()*.4,k*2.1+rnd(),0); f.add(pl); } }
    for(let i=0;i<26;i++){ const [dx,dz,h]=peaks[i%peaks.length], m=new THREE.Mesh(new THREE.SphereGeometry(.05+rnd()*.05,7,5),mossM); m.scale.y=.35; m.position.set(MX+dx+(rnd()-.5)*.35,.42+rnd()*h*.75,MZ+dz-.12-rnd()*.12); scene.add(m); }
    // a small pavilion on a lower ledge, a stone bridge to an islet, an old man fishing
    const pagM=M(0xd6ccb4,.8), roofM=M(0x5a3426,.7);
    { const pv=new THREE.Group(); pv.position.set(MX-.55,1.0,MZ-.3); scene.add(pv); for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]) cyl(.006,.006,.09,pagM,a*.045,.045,b*.045,null,pv,4); bx(.11,.01,.11,pagM,0,.005,0,null,pv); const r=cyl(.002,.1,.055,roofM,0,.115,0,null,pv,4); r.rotation.y=Math.PI/4; }
    const islet=V3(17.25,P.wy,13.35); rock(.2,1.4,.5,1.1,islet.x,P.wy+.02,islet.z,rockD);
    const br=add(new THREE.Mesh(new THREE.TorusGeometry(.22,.02,4,12,Math.PI),pagM),16.75,P.wy-.04,13.55,tag); br.rotation.y=-.5; br.scale.z=2.5;
    { const fm=new THREE.Group(); fm.position.set(islet.x+.05,P.wy+.1,islet.z); fm.rotation.y=-.6; scene.add(fm); cyl(.016,.022,.05,M(0x40505a,.8),0,.025,0,null,fm,6); const hd=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),M(0xc99a78,.7)); hd.position.y=.062; fm.add(hd);
      cyl(.001,.028,.016,M(0xc9b07a,.8),0,.075,0,null,fm,8); const rod=cyl(.002,.002,.3,M(0x7a5a3a,.8),.1,.1,-.06,null,fm,3); rod.rotation.z=-1.1; }
    // lilies; fish circling
    const pad2=M(0x3d6b2f,.6,{side:THREE.DoubleSide}), lotus=M(0xf0b8c8,.5);
    for(const [x,z,r] of [[17.55,12.85,.085],[16.4,12.75,.075],[17.0,12.7,.06],[15.4,12.8,.07],[17.7,14.1,.07],[16.0,13.1,.06]]){ const m=new THREE.Mesh(new THREE.CircleGeometry(r,14,.3,Math.PI*2-.3),pad2); m.rotation.x=-Math.PI/2; m.rotation.z=rnd()*6; add(m,x,P.wy+.005,z); }
    lathe([[0,0],[.025,.01],[.04,.035],[.03,.05]],lotus,17.55,P.wy+.01,12.85,null,scene,8);
    const fishM=M(0xe07a2a,.5), fishW=M(0xf2e8da,.5), fish=[];
    for(let i=0;i<5;i++){ const f=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),i===2?fishW:fishM); b.scale.set(2,.7,.9); f.add(b); const tl=new THREE.Mesh(new THREE.ConeGeometry(.025,.05,4),i===2?fishW:fishM); tl.rotation.z=Math.PI/2; tl.position.x=.09; f.add(tl); scene.add(f); fish.push({f,a:i*1.3,r:.35+(i%3)*.12,w:(i%2?-.3:.25),y:P.wy-.08-(i%3)*.04}); }
    const FC={x:16.6,z:13.0};
    // night light hidden at the foot of the mountain, shining up its face
    const up=new THREE.SpotLight(0xffd9a0,0,5,.7,.6,1.5); up.position.set(16.9,.45,13.1); up.target.position.set(MX,1.4,MZ); scene.add(up); scene.add(up.target);
    // the sound of the fall: filtered noise, heard only near the pool
    let snd=null; const mkSnd=()=>{ if(snd||typeof actx==='undefined'||!actx||actx.state!=='running') return; try{ const sr=actx.sampleRate, n=sr*2, buf=actx.createBuffer(1,n,sr), d=buf.getChannelData(0); let b=0;
      for(let i=0;i<n;i++){ const w=Math.random()*2-1; b=.7*b+.3*w; d[i]=w*.4+b*.6; } for(let i=0;i<1500;i++){ const f=i/1500; d[n-1500+i]=d[n-1500+i]*(1-f)+d[i]*f; }
      const src=actx.createBufferSource(); src.buffer=buf; src.loop=true; const bp=actx.createBiquadFilter(); bp.type='bandpass'; bp.frequency.value=1800; bp.Q.value=.6; const gn=actx.createGain(); gn.gain.value=0; src.connect(bp).connect(gn).connect(actx.destination); src.start(); snd=gn; }catch{} };
    let sndT=0;
    ZL_ANIM.push(dt=>{ fallM.map.offset.y+=dt*1.6; const k=(ring.userData.k=((ring.userData.k||0)+dt*1.4)%1); ring.scale.setScalar(1+k*1.8); ringM.opacity=.5*(1-k);
      for(const F of fish){ F.a+=F.w*dt; F.f.position.set(FC.x+Math.cos(F.a)*F.r*1.6,F.y,FC.z+Math.sin(F.a)*F.r*.7); F.f.rotation.y=Math.atan2(Math.sin(F.a)*F.r*.7*Math.sign(F.w),-Math.cos(F.a)*F.r*1.6*Math.sign(F.w))+Math.PI/2; }
      up.intensity=(typeof SKY_DAY!=='undefined'&&SKY_DAY<.35)?3.5:0;
      if((sndT-=dt)<=0){ sndT=.25; mkSnd(); if(snd){ const d=Math.hypot(ME.x-16.4,ME.z-13.6); snd.gain.value=Math.max(0,1-d/7)*.06; } } });
    OB(P.x0,P.x1+.05,P.z0-.05,P.z1); }

  /* ---------- the stone bench before the pool (a seat), 含笑 at one end (11-npc.js), a 茶花 at the other ---------- */
  const BENCH={x:16.25,z:11.65};
  { const B=BENCH;
    if(!SEAT_KIND.pond) SEAT_KIND.pond={eye:1.1,pitch:-.12,front:false,sink:-.42,label:'小坐',hello:(VRT.vgsit&&VRT.vgsit.body)||'在水池前的石椅坐下。',status:()=>(VRT.vgsit&&VRT.vgsit.title)||'在院子看水池'};
    const sis=[-.35,.35].map(o=>{ const si=addSeat(B.x+o,B.z,Math.PI,'pond','石椅'); SEATS[si].ap={x:B.x+o,z:B.z-.72}; return si; });
    box(1.4,.09,.42,stoneLt,B.x,.43,B.z,scene,{type:'seat',si:sis[0]}); const h2=box(.7,.09,.42,stoneLt,B.x+.35,.435,B.z,scene,{type:'seat',si:sis[1]}); h2.visible=false;
    for(const o of [-.5,.5]) bx(.22,.39,.34,stoneM,B.x+o,.195,B.z);
    OB(B.x-.7,B.x+.7,B.z-.21,B.z+.21);
    // 茶花 in a celadon jar; blooms red in winter
    const C={x:17.55,z:11.95}, ct={type:'vgcha'}; lathe([[0,0],[.18,0],[.24,.06],[.28,.24],[.27,.4],[.25,.44],[.28,.46],[0,.46]],glazeCeladon,C.x,0,C.z,ct); cyl(.25,.25,.02,soilM,C.x,.45,C.z);
    const cg=new THREE.Group(); cg.position.set(C.x,.45,C.z); scene.add(cg);
    const cam=oldTree({trunk:[[0,0,0],[.04,.25,0],[-.03,.5,.02],[.02,.75,0]],r0:.04,r1:.018,leaf:0x24461f,flower:0xa31c2c,fs:.024,nf:12,
      branches:[[[[0,.35,0],[.16,.48,.05],[.22,.62,.02]],.018,.008]],pads:[[0,.6,0,.34],[.16,.66,.04,.24],[-.1,.85,0,.26],[.04,1.0,.02,.2]]},cg,ct);
    seasonal(cam,m=>m===12||m<=3);
    OB(C.x-.3,C.x+.3,C.z-.3,C.z+.3); }

  /* =============== 次景：過廳大門兩側一對老樁桂花，腳邊各一塊景石 =============== */
  const standingStone=(x,z,h,tag,rot=0)=>{ const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rot; scene.add(g); cyl(.2,.24,.08,stoneM,0,.04,0,tag,g,9);
    for(const [y,s,sx,sz,dx] of [[.25,.17,1,.8,0],[.5,.15,.8,.7,.05],[.72,.12,.9,.7,-.03],[.9,.09,.7,.6,.04]].filter(q=>q[0]<h+.05)){ const r=add(new THREE.Mesh(lumpy(new THREE.IcosahedronGeometry(s,2),.65,1.2),M(0x4f4d48,.9)),dx,y,0,tag,g); r.scale.set(sx,1.9,sz); r.rotation.y=rnd()*6; }
    OB(x-.24,x+.24,z-.24,z+.24); };
  for(const [z,side] of [[6.9,-1],[12.7,1]]){ const x=24.25, tag={type:'vgguihua'};
    lathe([[0,0],[.3,0],[.36,.05],[.44,.28],[.45,.46],[.41,.55],[.45,.57],[.45,.6],[0,.6]],glazeBrown,x,0,z,tag); cyl(.42,.42,.02,soilM,x,.59,z);
    const g=new THREE.Group(); g.position.set(x,.59,z); g.rotation.y=side>0?Math.PI:0; scene.add(g);
    const t=oldTree({trunk:[[0,0,0],[.12,.3,.05],[-.02,.62,-.03],[.14,.95,.02],[.04,1.25,0]],r0:.13,r1:.045,leaf:0x2c4a26,flare:.3,flower:0xf0d9a0,fs:.012,nf:60,
      branches:[[[[.06,.55,0],[-.25,.75,.08],[-.45,.85,.05]],.05,.018],[[[.1,.9,.02],[.35,1.05,-.05],[.5,1.12,-.02]],.04,.015]],
      dead:[[[[.1,.25,.07],[.17,.42,.1],[.14,.58,.08]],.035,.012]],
      pads:[[-.48,.9,.05,.38],[-.25,1.0,.15,.3],[.5,1.18,-.02,.36],[.25,1.3,.08,.32],[.04,1.45,0,.42],[-.15,1.32,-.12,.3]]},g,tag);
    seasonal(t,m=>m===9||m===10);
    OB(x-.45,x+.45,z-.45,z+.45);
    standingStone(x+.2,z+side*.75,.95,{type:'vgstone'},side); }

  /* =============== 小景：粉牆樹影（東廂靠過廳那段空牆前） =============== */
  { const x0=22.3, x1=24.1, z=4.52, H=2.35, tag={type:'vgzhenbai'}, cx=(x0+x1)/2;
    bx(x1-x0,.22,.16,M(0x55524c,.95),cx,.11,z);
    bx(x1-x0,H-.22,.12,std(plasterTex,2,2,{roughness:.95}),cx,.22+(H-.22)/2,z,tag);
    bx(x1-x0+.14,.06,.26,M(0x3d3b38,.8),cx,H+.03,z); for(let x=x0-.02;x<=x1+.02;x+=.11){ const t=cyl(.045,.045,.26,M(0x4a4844,.7),x,H+.08,z,null,scene,6); t.rotation.x=Math.PI/2; }
    OB(x0,x1,z-.08,z+.08);
    // the juniper on a stone plinth, in an unglazed clay pot; white dead wood twisting up beside the live vein
    const J={x:23.0,z:5.3}; bx(.5,.46,.4,stoneM,J.x,.23,J.z,tag); bx(.62,.14,.36,clayM,J.x,.53,J.z,tag); bx(.56,.02,.3,soilM,J.x,.605,J.z);
    const jg=new THREE.Group(); jg.position.set(J.x,.6,J.z); jg.rotation.y=.3; scene.add(jg);
    oldTree({trunk:[[0,0,0],[.1,.12,.02],[-.05,.3,0],[.12,.48,-.03],[.02,.66,0],[-.12,.8,.02]],r0:.085,r1:.03,leaf:0x4b6b48,flare:.2,
      dead:[[[[0,0,.04],[-.06,.15,.05],[.06,.32,.06],[-.04,.5,.05],[.05,.7,.04],[.02,.92,.03]],.04,.01],[[[.1,.48,-.02],[.3,.55,-.04],[.42,.5,0]],.02,.006]],
      branches:[[[[.08,.45,-.02],[-.2,.52,0],[-.36,.48,.05]],.03,.012]],
      pads:[[-.38,.52,.04,.22],[-.2,.62,0,.18],[-.14,.86,0,.24],[.05,.78,-.08,.16]]},jg,tag);
    OB(J.x-.25,J.x+.25,J.z-.2,J.z+.2);
    standingStone(23.75,5.15,.8,{type:'vgstone'},.8); }

  /* ---------- 西廂（教室）前的空牆：一盆九里香，放在石墩上 ---------- */
  { const K={x:23.2,z:14.85}, tag={type:'vgjiuli'}; cyl(.22,.25,.42,stoneM,K.x,.21,K.z,tag,scene,10);
    lathe([[0,0],[.14,0],[.2,.04],[.22,.16],[.24,.19],[0,.19]],glazeCeladon,K.x,.42,K.z,tag); cyl(.21,.21,.02,soilM,K.x,.6,K.z);
    const g=new THREE.Group(); g.position.set(K.x,.6,K.z); g.rotation.y=Math.PI; scene.add(g);
    oldTree({trunk:[[0,0,0],[-.08,.18,0],[.04,.36,.02],[-.03,.52,0]],r0:.05,r1:.02,leaf:0x4f7d36,flower:0xf6f2e6,fs:.014,nf:40,flare:.12,
      branches:[[[[.02,.3,0],[.2,.4,.04],[.3,.42,0]],.02,.008]],pads:[[.3,.44,0,.2],[-.06,.58,0,.26],[.12,.6,.06,.18],[-.18,.48,-.04,.16]]},g,tag);
    OB(K.x-.25,K.x+.25,K.z-.25,K.z+.25); }

  /* ---------- 東北角：磚砌花台，三株檳榔，地被是蕨 ---------- */
  const PLANTER={x0:14.6,x1:16.95,z0:4.55,z1:6.55};
  { const P=PLANTER, H=.45, T=.2, tag={type:'vgareca'}, cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, brick=mBrick(1.4,.45), cap=M(0x9a9285,.9);
    bx(W,H,T,brick,cx,H/2,P.z1-T/2,tag); bx(T,H,D-2*T,brick,P.x1-T/2,H/2,cz,tag); bx(W,H,T,brick,cx,H/2,P.z0+T/2,tag); bx(T,H,D-2*T,brick,P.x0+T/2,H/2,cz,tag);
    bx(W+.04,.05,T+.06,cap,cx,H+.025,P.z1-T/2); bx(T+.06,.05,D,cap,P.x1-T/2,H+.025,cz); bx(W+.04,.05,T+.06,cap,cx,H+.025,P.z0+T/2); bx(T+.06,.05,D,cap,P.x0+T/2,H+.025,cz);
    bx(W-2*T,.02,D-2*T,soilM,cx,H-.04,cz);
    for(let i=0;i<22;i++){ const f=new THREE.Group(); f.position.set(P.x0+T+.1+rnd()*(W-2*T-.2),H-.03,P.z0+T+.1+rnd()*(D-2*T-.2)); f.scale.setScalar(1.6+rnd()*.8); scene.add(f);
      for(let k=0;k<4;k++){ const pl=new THREE.Mesh(new THREE.PlaneGeometry(.12,.24),fernM); pl.position.y=.08; pl.rotation.set(-.55-rnd()*.4,k*1.6+rnd(),0); f.add(pl); } }
    OB(P.x0,P.x1,P.z0,P.z1); }
  // the areca: slender grey ringed trunks, a green crownshaft, feathery fronds, a bunch of nuts
  const frondTex=ctex(256,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#4f7a34'; g.lineWidth=3; g.beginPath(); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke();
    for(let i=4;i<w-4;i+=5){ const l=(1-Math.abs(i/w-.45)*1.3)*h*.48; g.strokeStyle=i%10?'#5c8b3c':'#4a7330'; g.lineWidth=2.2; g.beginPath(); g.moveTo(i,h/2); g.lineTo(i+12,h/2-l); g.moveTo(i,h/2); g.lineTo(i+12,h/2+l); g.stroke(); } });
  const frondM=new THREE.MeshStandardMaterial({map:frondTex,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.8});
  const frondGeo=(()=>{ const g=new THREE.PlaneGeometry(2.1,.8,10,1), a=g.attributes.position; for(let i=0;i<a.count;i++){ const u=(a.getX(i)+1.05)/2.1, w=a.getY(i)*(.4+.6*Math.sin(Math.PI*Math.min(1,u*1.1))); a.setXYZ(i,a.getX(i)+1.05,.35*u-1.2*u*u+w*.25*u,w); } g.computeVertexNormals(); return g; })();
  for(const [x,z,h,lean] of [[15.1,5.05,6.4,.05],[16.3,5.55,7.2,-.04],[15.4,6.1,5.8,.07]]){ const tag={type:'vgareca'}, g=new THREE.Group(); g.position.set(x,.42,z); g.rotation.z=lean; g.rotation.x=lean*.6; scene.add(g);
    cyl(.085,.11,h,M(0x9a958a,.95),0,h/2,0,tag,g,10); for(let y=.4;y<h;y+=.32) cyl(.1-y*.003,.1-y*.003,.025,M(0x86817a,.95),0,y,0,null,g,10);
    cyl(.095,.1,.75,M(0x6b8a3e,.7),0,h+.37,0,tag,g,10);
    for(let i=0;i<9;i++){ const f=new THREE.Mesh(frondGeo,frondM); f.position.set(0,h+.72,0); f.rotation.order='YXZ'; f.rotation.y=i*.7+rnd()*.3; f.rotation.z=(i%3)*.12+rnd()*.15; g.add(f); f.castShadow=true; }
    for(let i=0;i<10;i++){ const a=i*.9; cyl(.035,.035,.05,M(i%3?0x5f7d2c:0xc9822e,.6),Math.cos(a)*.13,h-.05-(i%3)*.07,Math.sin(a)*.13,null,g,6); } }

  /* ---------- 水生's round ---------- */
  NP.gardenRound=[
    {p:{x:14.95,z:11.3},f:NP.hanxiao,act:'water'},            // 含笑
    {p:{x:18.4,z:12.9},f:{x:17.3,z:13.5},act:'prune'},        // the pool, the banyan on the rock
    {p:{x:17.6,z:11.3},f:{x:17.55,z:11.95},act:'water'},      // 茶花
    {p:{x:23.5,z:6.9},f:{x:24.25,z:6.9},act:'water'},         // 桂花 (east)
    {p:{x:23.0,z:6.05},f:{x:23.0,z:5.3},act:'prune'},         // 真柏
    {p:{x:23.5,z:12.7},f:{x:24.25,z:12.7},act:'water'},       // 桂花 (west)
    {p:{x:23.2,z:14.15},f:{x:23.2,z:14.85},act:'prune'},      // 九里香
    {p:{x:17.35,z:5.6},f:{x:16.3,z:5.55},act:'water'}];       // the areca
  window.__GARDEN={POOL,BENCH,PLANTER};

  /* ---------- click texts (the back office can override them: texts › vg*) ---------- */
  for(const [key,title,body] of [
    ['vgpool','假山水池','南廳和西廂牆角的假山水池，水生照阿荷說的南定老家院子砌的。天然石塊砌邊，假山上一株老榕，石縫裡長蕨和青苔；半山一汪小池，水從那裡流下來。池裡有睡蓮和幾條魚，小橋那頭有個釣翁。'],
    ['vghanxiao','含笑','水生叔養了多年的含笑，從前種在地上，院子改了以後移進大釉缸裡。白天開，傍晚收，夜裡最香。'],
    ['vgcha','茶花','青瓷缸裡一株茶花，冬天到春天開紅花。'],
    ['vgsit','在院子看水池','在水池前的石椅坐下。水從假山上流下來。'],
    ['vgguihua','桂花','過廳門口左右一對老樁桂花，幹粗，有一段枯木。秋天開細碎的黃白花，滿院都香。'],
    ['vgstone','景石','一塊立石，皺、瘦、多孔。'],
    ['vgzhenbai','真柏','白灰牆前一盆真柏，活的樹皮和白色的枯幹扭在一起往上長。午後太陽照過來，樹影落在牆上。'],
    ['vgjiuli','九里香','石墩上一盆九里香，開白花，香氣淡淡的。'],
    ['vgareca','檳榔','牆角的磚砌花台，三株檳榔，底下長滿了蕨。北越的鄉下，家家院子都種檳榔。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
})();
// {% endraw %}

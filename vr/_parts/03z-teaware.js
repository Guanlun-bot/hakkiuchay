// {% raw %}
/* ================= 茶具：所有茶器的模型都從這裡來 =================
   TW.pot()        紫砂壺（孟臣壺、標準壺）：壺身有裡有外，壺蓋可以拿開，壺嘴是彎的、嘴口是空的
   TW.sidePot()    砂銚（玉書煨）：橫把、短嘴，坐在紅泥小爐上。右手把：握著把看過去，壺嘴在左邊
   TW.stove()      紅泥小火爐：爐口、爐膛、炭
   TW.tetsubin()   南部鐵瓶：霰紋、提梁、銅鈕蓋
   TW.glassKettle() 玻璃提梁壺：看得見水和水泡
   TW.gaiwan()     蓋碗（青花），蓋、碗、托分開
   TW.cup()        杯：有裡有外，set(0–1) 改茶湯的高低
   TW.pitcher()    玻璃公道杯／片口
   TW.tray()、TW.bowl()、TW.tin()、TW.towel()…  承、盂、罐、巾
   Every maker returns a group at real size with its foot at y 0 and, where it pours, `tip` (the lip, in its own space;
   spouts point to local +x) and `lidAt` (where the lid's own origin sits). What moves is animated in 04b-tea-brew.js. */
const TW=(()=>{
  const V=(x,y,z)=>new THREE.Vector3(x,y,z), std=o=>new THREE.MeshStandardMaterial(o);
  // a small room for glaze, glass and metal to mirror: a warm dim box, a bright window on one side, two lamps overhead
  const env=(()=>{ const s=new THREE.Scene(), b=(w,h,d,x,y,z,c,k)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide})); m.position.set(x,y,z); s.add(m); };
    b(10,6,10,0,1,0,0x6b5442,.55); b(9.8,.1,9.8,0,-1.9,0,0x7a4030,.5); b(.1,2.4,2.2,-4.8,1.4,-1,0xeaf2ff,5); b(.1,2.4,1.2,-4.8,1.4,1.4,0xeaf2ff,4); b(3.2,.1,.4,0,3.8,.6,0xffdca8,9); b(.5,.5,.5,3.2,2.6,-3,0xffc88a,7); b(2.6,1.6,.1,1,1.2,4.8,0xf3e2c0,1.1);
    const g=new THREE.PMREMGenerator(renderer), t=g.fromScene(s,.03).texture; g.dispose(); s.traverse(o=>{ if(o.isMesh){ o.geometry.dispose(); o.material.dispose(); } }); return t; })();

  /* ---- shapes ---- */
  // a profile drawn through a few points, smooth except where a point is marked 1 (a corner)
  function smooth(pts,n=6){ const out=[]; let run=[]; const flush=()=>{ if(run.length<2) return; if(run.length===2) out.push(...run.map(p=>[p[0],p[1]])); else { const c=new THREE.CatmullRomCurve3(run.map(p=>V(p[0],p[1],0)),false,'centripetal'); for(const p of c.getPoints((run.length-1)*n)) out.push([Math.max(0,p.x),p.y]); } };
    for(const p of pts){ run.push(p); if(p[2]){ flush(); run=[p]; } } flush(); return out; }
  function turn(pts,seg=40,n=6){ return new THREE.LatheGeometry(smooth(pts,n).map(([r,y])=>new THREE.Vector2(r,y)),seg); }
  // a tube whose thickness changes along the way (spouts, handles)
  function pipe(pts,radii,seg=22,rs=12){ const c=new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),false,'centripetal'), F=c.computeFrenetFrames(seg,false), P=[],N=[],T=[],I=[], rad=t=>{ const f=t*(radii.length-1), i=Math.min(radii.length-2,Math.floor(f)); return radii[i]+(radii[i+1]-radii[i])*(f-i); };
    for(let i=0;i<=seg;i++){ const p=c.getPointAt(i/seg), r=rad(i/seg); for(let j=0;j<=rs;j++){ const a=j/rs*Math.PI*2, n=F.normals[i].clone().multiplyScalar(-Math.cos(a)).addScaledVector(F.binormals[i],Math.sin(a)); P.push(p.x+n.x*r,p.y+n.y*r,p.z+n.z*r); N.push(n.x,n.y,n.z); T.push(j/rs,i/seg); } }
    for(let i=0;i<seg;i++) for(let j=0;j<rs;j++){ const a=i*(rs+1)+j, b=a+rs+1; I.push(a,b,a+1,b,b+1,a+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(T,2)); g.setIndex(I); g.userData.end=c.getPointAt(1); g.userData.dir=c.getTangentAt(1); return g; }
  // the hole at the end of a spout
  function hole(g,r){ const o=new THREE.CircleGeometry(r,14); o.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,0,1),g.userData.dir)); const e=g.userData.end.clone().addScaledVector(g.userData.dir,.0004); o.translate(e.x,e.y,e.z); return o; }
  const put=(geo,mat,g,x=0,y=0,z=0)=>{ const m=new THREE.Mesh(geo,mat); m.position.set(x,y,z); g.add(m); return m; };
  const one=(list,mat,g)=>put(mergeGeos(list),mat,g);   // several pieces of one stuff: one draw
  const moved=(geo,x,y,z,rx=0,ry=0,rz=0)=>{ geo.applyMatrix4(new THREE.Matrix4().compose(V(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),V(1,1,1))); return geo; };

  /* ---- stuffs ---- */
  const grain=(base,dots,n,s=256)=>ctex(s,s,(g,w,h)=>{ g.fillStyle=base; g.fillRect(0,0,w,h); speck(g,w,h,n,dots,.5,[.6,1.8]); });
  const clayTex=grain('#b0492d',['#d07a52','#8a3018','#e0a07a','#7a2a16'],2600), zishaTex=grain('#6a3626',['#94604a','#40190f','#a8826a','#2e120a'],2600), redTex=grain('#a5492f',['#c8785a','#7c2e1a','#d8a088'],1800), stoneTex=grain('#57534c',['#77736a','#3a3732','#8b877d'],2400);
  const DARK=new THREE.MeshBasicMaterial({color:0x120806});
  const M={
    zhuni:()=>std({map:clayTex,roughness:.5,envMap:env,envMapIntensity:.45}), zisha:()=>std({map:zishaTex,roughness:.52,envMap:env,envMapIntensity:.4}),
    red:std({map:redTex,roughness:.86}), redIn:std({map:redTex,color:0x8a7468,roughness:.95,side:THREE.DoubleSide}), stone:std({map:stoneTex,roughness:.72}),
    porc:std({color:0xf5f2ea,roughness:.14,envMap:env,envMapIntensity:.5}), celadon:std({color:0xa9c3b0,roughness:.14,envMap:env,envMapIntensity:.55}),
    pewter:std({color:0xc6c3ba,metalness:.8,roughness:.34,envMap:env,envMapIntensity:1.15}), brass:std({color:0xc9a35a,metalness:.85,roughness:.3,envMap:env,envMapIntensity:1.1}),
    iron:std({map:grain('#37322e',['#565049','#1e1b18','#6a4a34'],1800),metalness:.35,roughness:.55,envMap:env,envMapIntensity:.5}),
    glass:std({color:0xf4fbfa,transparent:true,opacity:.14,roughness:.03,metalness:.1,envMap:env,envMapIntensity:1.6,depthWrite:false,side:THREE.DoubleSide}),
    wood:std({color:0x4a2f1e,roughness:.4}), bamboo:std({map:ctex(64,256,(g,w,h)=>{ g.fillStyle='#c4a468'; g.fillRect(0,0,w,h); const R=rnd(3); for(let i=0;i<60;i++){ g.strokeStyle=`rgba(${R()<.5?'120,88,40':'235,215,160'},${.1+R()*.25})`; g.beginPath(); const x=R()*w; g.moveTo(x,0); g.lineTo(x+R()*3,h); g.stroke(); } }),roughness:.55}),
    linen:std({map:ctex(128,128,(g,w,h)=>{ g.fillStyle='#b9ab8d'; g.fillRect(0,0,w,h); for(let i=0;i<w;i+=2){ g.fillStyle=i%4?'rgba(80,64,40,.12)':'rgba(255,248,225,.14)'; g.fillRect(i,0,1,h); g.fillRect(0,i,w,1); } }),roughness:1}),
    lacquer:std({color:0x2a1510,roughness:.4,envMap:env,envMapIntensity:.4}), paper:std({color:0xf0e8d6,roughness:.95,side:THREE.DoubleSide}), leaf:std({color:0x3a3a22,roughness:.95}) };
  // blue-and-white, painted round the outside: two rules, and a slight landscape between them
  const blueTex=(seed,wide=1024)=>textCanvas(wide,256,(g,w,h)=>{ g.fillStyle='#f3f3ee'; g.fillRect(0,0,w,h); const R=rnd(seed), ink=a=>`rgba(32,62,138,${a})`;
    for(const [y,t,a] of [[26,5,.85],[36,2,.7],[228,3,.7],[238,6,.85]]){ g.fillStyle=ink(a); g.fillRect(0,y,w,t); }
    for(let m=0;m<5;m++){ const x0=m*w/5+R()*40; for(let k=0;k<5;k++){ const x=x0+R()*120-20, hh=40+R()*78, bw=34+R()*46; const gr=g.createLinearGradient(0,206-hh,0,206); gr.addColorStop(0,ink(.62)); gr.addColorStop(1,ink(.04)); g.fillStyle=gr; g.beginPath(); g.moveTo(x-bw,206); g.quadraticCurveTo(x-bw*.3,206-hh*.7,x,206-hh); g.quadraticCurveTo(x+bw*.4,206-hh*.6,x+bw,206); g.fill(); }
      g.strokeStyle=ink(.7); g.lineWidth=2; const tx=x0+142; g.beginPath(); g.moveTo(tx,206); g.quadraticCurveTo(tx-6,176,tx+4,150); g.stroke(); for(let k=0;k<16;k++){ g.fillStyle=ink(.3+R()*.35); g.beginPath(); g.ellipse(tx+(R()-.5)*44,146+(R()-.5)*30,5+R()*6,2+R()*3,0,0,7); g.fill(); }
      g.lineWidth=1.4; for(let k=0;k<4;k++){ g.strokeStyle=ink(.3); g.beginPath(); g.moveTo(x0+90+R()*30,208+k*4); g.lineTo(x0+150+R()*50,208+k*4); g.stroke(); } } });
  const blue=s=>std({map:blueTex(s),roughness:.14,envMap:env,envMapIntensity:.45});
  M.blue=blue(12); M.blueCup=blue(29);

  /* ---- liquid: a disc that rises and falls inside a vessel; pts is the inside, [r,y] from the bottom up ---- */
  const water=()=>std({color:0xdfeef0,transparent:true,opacity:.5,roughness:.04,envMap:env,envMapIntensity:1.1,depthWrite:false});
  const tea=()=>std({color:0xc8862c,roughness:.05,envMap:env,envMapIntensity:.7,transparent:true,opacity:.94});
  const disc=new THREE.CircleGeometry(1,28).rotateX(-Math.PI/2);
  function liquid(g,ins,mat=tea()){ const m=put(disc,mat,g); m.visible=false; const y0=ins[0][1]+.0008, y1=ins[ins.length-1][1]; let was=0;
    const at=y=>{ for(let i=1;i<ins.length;i++) if(y<=ins[i][1]){ const [a,b]=[ins[i-1],ins[i]], k=(y-a[1])/((b[1]-a[1])||1); return a[0]+(b[0]-a[0])*k; } return ins[ins.length-1][0]; };
    m.userData.set=k=>{ was=k; m.visible=k>.01; const y=y0+(y1-y0)*Math.min(1,k); m.position.y=y; const r=at(y)*.985; m.scale.set(r,1,r); }; m.userData.level=()=>was; m.userData.y=k=>y0+(y1-y0)*k; m.userData.r=k=>at(y0+(y1-y0)*k)*.985; return m; }

  /* ---- 紫砂壺: unit size (body radius 1), scaled by R ---- */
  function pot(R,mat){ const g=new THREE.Group(), S=new THREE.Group(); S.scale.setScalar(R); g.add(S);
    const body=turn([[0,.03],[.5,.03,1],[.53,0,1],[.6,0,1],[.63,.045],[.82,.15],[.96,.36],[1,.54],[.95,.74],[.8,.9],[.63,.975,1],[.615,.99],[.62,1.03],[.6,1.05,1],[.53,1.05,1],[.52,.98],[.74,.82],[.87,.54],[.8,.26],[.5,.12],[0,.1]],48);
    const sp=pipe([[.84,.36,0],[1.08,.44,0],[1.26,.66,0],[1.4,.9,0],[1.53,1.03,0]],[.25,.17,.125,.1,.088],22,14);
    const ear=pipe([[-.86,.83,0],[-1.12,.96,0],[-1.42,.88,0],[-1.52,.62,0],[-1.38,.36,0],[-1.14,.25,0],[-.93,.3,0]],[.1,.085,.08,.078,.074,.07,.075],30,12);
    const shell=one([body,sp,ear],mat,S); put(hole(sp,.062),DARK,S);
    // the seal pressed under the handle side is too small to see; the lid is what people look at
    const lid=new THREE.Group(), L=new THREE.Group(); L.scale.setScalar(R); lid.add(L);
    const lm=one([turn([[0,-.06],[.47,-.06,1],[.5,0,1],[.62,0,1],[.63,.035],[.6,.07],[.42,.13],[.2,.165],[.075,.175],[.07,.2],[.13,.25],[.15,.31],[.12,.37],[.05,.4],[0,.402]],40)],mat,L); 
    const liq=liquid(S,[[.5,.12],[.8,.26],[.87,.54],[.74,.82],[.53,1.02]]);
    // the leaves, opened and piled in the pot
    const bed=put(turn([[.52,-.1],[.5,.04],[.36,.13],[.16,.17],[0,.16]],24),M.leaf,S,0,.72,0); bed.visible=false; { const p=bed.geometry.attributes.position, R0=rnd(8); for(let i=0;i<p.count;i++) if(p.getX(i)||p.getZ(i)) p.setY(i,p.getY(i)+(R0()-.5)*.1); bed.geometry.computeVertexNormals(); }
    return {g,lid,shell,lidMesh:lm,mat,liq,bed,R,tip:V(1.55*R,1.05*R,0),lidAt:V(0,1.05*R,0),mouth:.52*R,knob:.4*R}; }

  /* ---- 砂銚 ---- */
  function sidePot(){ const g=new THREE.Group(), clay=std({map:grain('#d8c7ae',['#efe3cf','#b39b7c','#a8896a'],1800),roughness:.8});
    const body=turn([[0,.004],[.046,.004,1],[.05,0,1],[.056,.004],[.078,.026],[.084,.05],[.074,.076],[.05,.094],[.041,.1,1],[.04,.108,1],[.036,.108,1],[.036,.098],[.066,.074],[.075,.05],[.06,.018],[0,.01]],44);
    const sp=pipe([[.07,.052,0],[.092,.062,0],[.108,.084,0],[.122,.103,0]],[.02,.0145,.0105,.009],16,12), dir=V(0,.3,-.95).normalize();
    const kh=pipe([[0,.05,-.07],[0,.062,-.1],[0,.078,-.15],[0,.086,-.178]],[.0125,.0115,.0135,.0155],14,14);
    const shell=one([body,sp,kh],clay,g); put(hole(sp,.0068),DARK,g); put(hole(kh,.0098),DARK,g);
    const lid=new THREE.Group(); one([turn([[0,-.003],[.034,-.003,1],[.036,0,1],[.043,0,1],[.0425,.004],[.026,.011],[.01,.0135],[.008,.016],[.0115,.021],[.009,.0265],[0,.028]],32)],clay,lid); lid.position.y=.108; g.add(lid);
    return {g,lid,shell,mat:clay,tip:V(.1235,.105,0),mouth:.036}; }

  /* ---- 紅泥小火爐: y 0 the feet, the kettle sits at `top` ---- */
  function stove(coalM){ const g=new THREE.Group(); const cut=.62;   // the draught hole faces local +x
    const wall=(a0,a1,pts)=>new THREE.LatheGeometry(smooth(pts).map(([r,y])=>new THREE.Vector2(r,y)),Math.max(6,Math.round((a1-a0)*8)),a0,a1-a0), P=Math.PI;
    const outer=[[.078,0,1],[.09,0,1],[.093,.012],[.086,.03],[.082,.055]], mid=[[.082,.055],[.082,.09]], upper=[[.082,.09],[.088,.122],[.1,.15],[.104,.166],[.1,.176,1],[.088,.176,1],[.08,.16],[.07,.13],[.066,.1]];
    one([wall(0,P*2,[[.078,0,1],[.09,0,1],[.093,.012],[.0885,.024],[.086,.03]]),wall(P/2+cut/1.6,P*2.5-cut/1.6,[[.086,.03],[.083,.055],[.082,.09],[.0835,.1]]),wall(0,P*2,[[.0835,.1],[.09,.124],[.1,.15],[.104,.166],[.1,.176,1],[.088,.176,1],[.08,.16],[.07,.13],[.066,.1]])],M.red,g);
    put(turn([[0,.028],[.07,.028],[.074,.06],[.07,.1]],28),M.redIn,g);
    // a moulding round the draught hole, three lugs that hold the kettle off the fire, and two ear grips
    const arch=[]; for(let i=0;i<=14;i++){ const a=-P/2+P*2*i/14; arch.push([.0835+.004*(Math.sin(a)<0?1:0),.063+Math.sin(a)*.037,Math.cos(a)*.036]); } const bits=[pipe(arch,[.0042,.0042],36,8)];
    for(let i=0;i<3;i++){ const a=i/3*P*2+.5; bits.push(moved(new THREE.BoxGeometry(.022,.014,.014),Math.cos(a)*.088,.18,Math.sin(a)*.088,0,-a,0)); }
    for(const s of [-1,1]) bits.push(pipe([[.02,.138,s*.092],[.012,.15,s*.112],[-.012,.15,s*.112],[-.02,.138,s*.092]],[.006,.006],14,8));
    for(let i=0;i<3;i++){ const a=i/3*P*2; bits.push(moved(new THREE.CylinderGeometry(.013,.01,.014,10),Math.cos(a)*.076,-.006,Math.sin(a)*.076)); }
    one(bits,M.red,g);
    const seal=new THREE.Mesh(new THREE.PlaneGeometry(.03,.03),std({roughness:.9,transparent:true,map:textCanvas(64,64,(c,w,h)=>{ c.fillStyle='rgba(60,18,8,.75)'; c.font=F(700,26); c.textAlign='center'; c.fillText('清',w/2,28); c.fillText('風',w/2,58); })})); seal.position.set(-.0845,.075,0); seal.rotation.y=-P/2; g.add(seal);
    const R=rnd(17), lumps=[], ash=[]; for(let i=0;i<17;i++){ const a=i*2.4, r=.012+.05*Math.sqrt(R()), c=new THREE.DodecahedronGeometry(.0135+R()*.006,0); c.scale(1,.8,1.35); lumps.push(moved(c,Math.cos(a)*r,.128+R()*.016,Math.sin(a)*r,R()*3,R()*3,R()*3)); }
    for(let i=0;i<7;i++){ const c=new THREE.DodecahedronGeometry(.0105+R()*.005,0); lumps.push(moved(c,.03+R()*.036,.04,(R()-.5)*.05,R()*3,R()*3,0)); }
    const coals=one(lumps,coalM,g); return {g,coals,top:.188}; }
  // charcoal: grey ash skin, dark lumps, cracks that glow
  function coal(){ const draw=lit=>(g,w,h)=>{ g.fillStyle=lit?'#200600':'#231d1a'; g.fillRect(0,0,w,h); const R=rnd(77); for(let i=0;i<70;i++){ const x=R()*w,y=R()*h,r=6+R()*26, q=g.createRadialGradient(x,y,0,x,y,r); if(lit){ q.addColorStop(0,i%3?'rgba(255,120,30,.85)':'rgba(255,205,110,.95)'); q.addColorStop(1,'rgba(200,30,0,0)'); } else { q.addColorStop(0,'rgba(150,142,134,.5)'); q.addColorStop(1,'rgba(90,82,76,0)'); } g.fillStyle=q; g.fillRect(x-r,y-r,r*2,r*2); } g.strokeStyle=lit?'rgba(20,4,0,.8)':'rgba(10,8,6,.8)'; for(let i=0;i<26;i++){ g.lineWidth=.8+R()*2; let x=R()*w,y=R()*h; g.beginPath(); g.moveTo(x,y); for(let k=0;k<4;k++){ x+=(R()-.5)*50; y+=(R()-.5)*50; g.lineTo(x,y); } g.stroke(); } };
    return std({map:ctex(256,256,draw(false)),emissiveMap:ctex(256,256,draw(true)),emissive:0xffffff,emissiveIntensity:0,roughness:1}); }

  /* ---- 南部鐵瓶 ---- */
  function tetsubin(s=1){ const g=new THREE.Group(), S=new THREE.Group(); S.scale.setScalar(s); g.add(S);
    const body=turn([[0,.004],[.066,.004,1],[.07,0,1],[.078,.004],[.118,.036],[.135,.075],[.133,.1],[.112,.136],[.076,.156],[.058,.16,1],[.056,.166,1],[.05,.166,1],[.05,.156],[.1,.13],[.122,.09],[.108,.04],[0,.014]],52);
    const nub=[], nb=new THREE.SphereGeometry(.0042,6,4); for(let r=0;r<6;r++) for(let i=0;i<44;i++){ const a=(i+(r%2)*.5)/44*Math.PI*2, y=.066+r*.0125, q=[.1335,.1352,.1335,.1275,.119,.1095][r]; if(Math.abs(a)<.3||a>Math.PI*2-.3) continue; nub.push(moved(nb.clone(),Math.cos(a)*q,y,Math.sin(a)*q)); }
    const sp=pipe([[.118,.092,0],[.146,.108,0],[.162,.134,0],[.182,.152,0]],[.029,.021,.0155,.0125],18,14);
    const bail=pipe([[-.082,.146,0],[-.106,.2,0],[-.088,.262,0],[-.04,.292,0],[.04,.292,0],[.088,.262,0],[.106,.2,0],[.082,.146,0]],[.0065,.0075,.0085,.0085,.0085,.0075,.0065],44,10);
    const shell=one([body,sp,bail,moved(new THREE.TorusGeometry(.012,.0045,8,16),-.084,.15,0),moved(new THREE.TorusGeometry(.012,.0045,8,16),.084,.15,0),...nub],M.iron,S); put(hole(sp,.0095),DARK,S);
    const lid=new THREE.Group(); one([turn([[0,-.004],[.047,-.004,1],[.05,0,1],[.06,0,1],[.058,.005],[.034,.013],[.012,.016],[0,.0165]],36)],M.iron,lid); one([turn([[0,.014],[.006,.016],[.0055,.02],[.0125,.026],[.0135,.032],[.008,.039],[0,.041]],20)],M.brass,lid); lid.position.y=.166; S.add(lid);
    return {g,lid,shell,tip:V(.184*s,.1545*s,0),mouth:.05*s,bailTop:.3*s}; }

  /* ---- 玻璃提梁壺: water inside, bubbles come from 04a ---- */
  function glassKettle(){ const g=new THREE.Group();
    const wall=turn([[0,.003],[.055,.003],[.077,.02],[.088,.052],[.083,.085],[.062,.11],[.046,.119,1],[.046,.128],[.049,.131]],44), sp=pipe([[.08,.064,0],[.104,.076,0],[.12,.102,0],[.14,.124,0]],[.0165,.0115,.0085,.0075],16,12);
    const inner=put(turn([[0,.007],[.052,.007],[.072,.022],[.0825,.052],[.0815,.068,1],[0,.068]],36),std({color:0xd3e9ec,transparent:true,opacity:.32,roughness:.05,envMap:env,envMapIntensity:.8,depthWrite:false}),g); inner.renderOrder=1;
    const shell=one([wall,sp],M.glass,g); shell.renderOrder=3;
    const lid=new THREE.Group(); put(turn([[0,.001],[.044,.001,1],[.05,.003],[.046,.008],[.022,.014],[0,.015]],32),M.glass,lid).renderOrder=3; one([turn([[0,.013],[.007,.015],[.0065,.02],[.012,.026],[.0095,.034],[0,.036]],18)],M.bamboo,lid); lid.position.y=.131; g.add(lid);
    one([moved(new THREE.TorusGeometry(.0475,.0022,8,36),0,.123,0,Math.PI/2,0,0),moved(new THREE.TorusGeometry(.0085,.0022,8,14),-.056,.123,0),moved(new THREE.TorusGeometry(.0085,.0022,8,14),.056,.123,0)],M.brass,g);
    one([pipe([[-.06,.126,0],[-.075,.175,0],[-.05,.222,0],[0,.238,0],[.05,.222,0],[.075,.175,0],[.06,.126,0]],[.0042,.0055,.0062,.0062,.0062,.0055,.0042],36,10)],M.bamboo,g);
    return {g,lid,shell,inner,tip:V(.1415,.1255,0),mouth:.046,floor:.01,top:.068,wide:.066}; }

  /* ---- 蓋碗 ---- */
  function gaiwan(mat=M.blue){ const g=new THREE.Group();
    put(turn([[.019,.004,1],[.02,0,1],[.0225,0,1],[.0232,.006],[.031,.02],[.041,.04],[.0465,.054],[.0515,.0605]],44),mat,g); const ins=[[.016,.0095],[.028,.0205],[.0385,.041],[.0445,.055]];
    put(turn([[.0515,.0605],[.0508,.061],[.0445,.055],[.0385,.041],[.028,.0205],[.012,.009],[0,.0085]],44),M.porc,g);
    const lid=new THREE.Group(); put(turn([[.0435,-.004],[.0425,.002],[.032,.0125],[.015,.018],[.0125,.0195,1],[.0135,.028,1]],40),mat,lid); put(turn([[.0135,.028,1],[.0115,.028,1],[.0105,.021],[0,.0205]],24),M.porc,lid); put(turn([[0,.0165],[.015,.0162],[.0315,.0105],[.0415,.0015],[.0435,-.004]],40),M.porc,lid);
    const saucer=new THREE.Group(); put(turn([[.021,.0055],[.021,.003],[.028,.004],[.046,.011],[.055,.016],[.0555,.0168],[.054,.0168],[.045,.0125],[.027,.0062],[0,.0058]],44),M.porc,saucer); put(turn([[0,.0002],[.02,.0002,1],[.021,.0015,1],[.021,.0055]],30),mat,saucer);
    const liq=liquid(g,ins); const bed=put(turn([[.034,-.01],[.03,.002],[.02,.008],[.008,.011],[0,.0105]],22),M.leaf,g,0,.028,0); bed.visible=false; { const p=bed.geometry.attributes.position, R0=rnd(5); for(let i=0;i<p.count;i++) p.setY(i,p.getY(i)+(R0()-.5)*.005); bed.geometry.computeVertexNormals(); }
    return {g,lid,saucer,liq,bed,tip:V(.0515,.0608,0),lidAt:V(0,.056,0),mouth:.044,seat:.0058,
      // how far the leaves may spread at height y without coming through the wall
      fit:y=>{ const h=y-.01; let i=0; while(i<ins.length-2&&h>ins[i+1][1]) i++; const [a,b]=[ins[i],ins[i+1]]; return Math.max(.4,(a[0]+(b[0]-a[0])*(h-a[1])/(b[1]-a[1]))/.036); }}; }

  /* ---- 杯: r the lip, h the height ---- */
  function cup(r=.031,h=.036,out=M.porc,fill=null){ const g=new THREE.Group(); const f=r*.42;
    put(turn([[f*.8,.0035,1],[f*.85,0,1],[f,0,1],[f*1.02,.004],[r*.66,h*.3],[r*.88,h*.68],[r,h]],32),out,g); const ins=[[f*.9,h*.13],[r*.6,h*.32],[r*.83,h*.7],[r*.93,h*.92]];
    put(turn([[r,h],[r*.975,h+.0005],[r*.93,h*.92],[r*.83,h*.7],[r*.6,h*.32],[f*.8,h*.125],[0,h*.12]],32),M.porc,g);
    const t=liquid(g,ins,fill||tea()); g.userData={tea:t,r,h}; return g; }
  // where the sips leave the tea: heights and widths for three, two and one sip left (see LIQ in 04)
  const sips=(r,h)=>{ const t=cup(r,h).userData.tea.userData, k=[.88,.58,.3]; return {y:k.map(t.y),s:k.map(t.r)}; };

  /* ---- 公道杯: glass with a pulled lip, or a 片口 in glaze ---- */
  function lipped(geo,r,h,pull){ const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i), a=Math.atan2(z,x), k=Math.exp(-(a*a)/.09)*Math.max(0,(y-h*.62)/(h*.38)); p.setX(i,x+k*pull); p.setY(i,y+k*pull*.35); p.setZ(i,z*(1-k*.35)); } geo.computeVertexNormals(); return geo; }
  function pitcher(glass=true,r=.036,h=.085,mat=null){ const g=new THREE.Group(), pull=r*.36;
    const prof=[[0,.002],[r*.8,.002],[r*.93,.008],[r*.97,h*.3],[r*.9,h*.75],[r*.96,h]], ins=[[r*.8,.007],[r*.9,h*.3],[r*.85,h*.74],[r*.88,h*.9]];
    if(glass){ const s=put(lipped(turn(prof,48),r,h,pull),M.glass,g); s.renderOrder=3; put(moved(new THREE.CylinderGeometry(r*.8,r*.8,.004,30),0,.003,0),M.glass,g).renderOrder=3; }
    else { put(lipped(turn(prof,48),r,h,pull),mat||M.celadon,g); put(lipped(turn([[r*.96,h],[r*.92,h],[r*.85,h*.74],[r*.9,h*.3],[r*.76,.008],[0,.007]],48),r,h,pull),M.porc,g); }
    // through glass the tea is seen from the side as well: a body of tea that grows with the level
    const liq=liquid(g,ins); let body=null; if(glass){ body=put(new THREE.CylinderGeometry(r*.87,r*.82,1,30,1,true).translate(0,.5,0),liq.material,g); body.visible=false; const set0=liq.userData.set; liq.userData.set=k=>{ set0(k); body.visible=k>.01; body.position.y=.006; body.scale.y=Math.max(.001,liq.position.y-.006); }; liq.renderOrder=2; body.renderOrder=1; }
    return {g,liq,body,tip:V(r*.96+pull,h+pull*.35,0)}; }

  /* ---- 承、盂、船、罐、巾、則 ---- */
  // a round tray with a rim (壺承、茶船的盤面), solid all over so its floor is seen
  const tray=(r,h,mat,seg=52)=>new THREE.Mesh(turn([[0,.001],[r*.86,.001,1],[r*.9,0,1],[r*.94,h*.15],[r,h*.75],[r*1.01,h,1],[r*.965,h,1],[r*.945,h*.62],[r*.9,h*.42,1],[0,h*.4]],seg),mat);
  const bowl=(r,h,out,inn=out)=>{ const g=new THREE.Group(); put(turn([[r*.44,.004,1],[r*.46,0,1],[r*.52,0,1],[r*.54,.006],[r*.82,h*.34],[r*.97,h*.75],[r,h]],44),out,g); put(turn([[r,h],[r*.965,h],[r*.93,h*.75],[r*.77,h*.36],[r*.4,h*.13],[0,h*.11]],44),inn,g); g.userData.liq=liquid(g,[[r*.5,h*.15],[r*.77,h*.36],[r*.92,h*.75]],water()); return g; };
  // 錫茶船: a drum with a pierced top; the water that goes through it stays in the drum
  function boat(r,h){ const g=new THREE.Group(); put(turn([[0,.002],[r*.88,.002,1],[r*.9,0,1],[r*.95,0,1],[r*.97,.006],[r*.94,h*.4],[r*.98,h*.8],[r*1.03,h],[r*1.035,h*1.12,1],[r*.985,h*1.12,1],[r*.975,h*.98,1],[r*.97,h*.96]],60),M.pewter,g);
    const holes=textCanvas(512,512,(c,w,H)=>{ const q=c.createRadialGradient(w*.4,H*.4,20,w/2,H/2,w/2); q.addColorStop(0,'#d6d3ca'); q.addColorStop(1,'#a19e95'); c.fillStyle=q; c.fillRect(0,0,w,H); c.translate(w/2,H/2); c.strokeStyle='rgba(60,58,52,.55)'; c.lineWidth=2.5; for(const R of [236,228,92]){ c.beginPath(); c.arc(0,0,R,0,7); c.stroke(); }
      const dot=(x,y,s)=>{ c.fillStyle='#191714'; c.beginPath(); c.arc(x,y,s,0,7); c.fill(); c.strokeStyle='rgba(245,243,235,.6)'; c.lineWidth=1.4; c.beginPath(); c.arc(x+1,y+1.4,s+1.2,.2,2.2); c.stroke(); }; dot(0,0,8); for(const [n,R,s] of [[6,34,6.5],[12,66,6],[24,128,6.5],[30,162,6.5],[36,198,6.5]]) for(let i=0;i<n;i++){ const a=i/n*Math.PI*2+(R%60)/60; dot(Math.cos(a)*R,Math.sin(a)*R,s); } });
    const top=put(new THREE.CircleGeometry(r*.975,56).rotateX(-Math.PI/2),std({map:holes,metalness:.45,roughness:.38,envMap:env,envMapIntensity:.8}),g,0,h*.96,0);
    const liq=put(disc,water(),g); liq.scale.set(r*.965,1,r*.965); liq.visible=false; return {g,top:h*.96,liq,r}; }
  function tin(r,h,name,mat=M.pewter){ const g=new THREE.Group(); put(turn([[0,0],[r*.96,0,1],[r,.003],[r,h*.74,1],[r*.96,h*.75,1],[r*.9,h*.75,1],[r*.89,h*.4,1],[r*.89,h*.1]],36),mat,g); put(new THREE.CircleGeometry(r*.89,28).rotateX(-Math.PI/2),std({color:0x1b1a12,roughness:1}),g,0,h*.3,0); const lid=new THREE.Group(); put(turn([[r*.99,-.012,1],[r*1.05,-.012,1],[r*1.05,.008],[r*.9,h*.13],[r*.4,h*.18],[r*.2,h*.185],[r*.18,h*.21],[r*.26,h*.25],[r*.16,h*.3],[0,h*.305]],36),mat,lid); lid.position.y=h*.76; g.add(lid);
    if(name){ const m=put(new THREE.CylinderGeometry(r+.0008,r+.0008,h*.56,20,1,true,-.62,1.24),std({roughness:.8,map:textCanvas(96,150,(c,w,H)=>{ c.fillStyle='#b4302a'; c.fillRect(0,0,w,H); c.strokeStyle='#e6c27a'; c.lineWidth=3; c.strokeRect(6,6,w-12,H-12); c.fillStyle='#1a0f0a'; c.font=F(700,34); vtext(c,name,w/2,18,34,H-10,1.12); })}),g,0,h*.38,0); m.userData.label=true; }
    return {g,lid}; }
  // a folded cloth: soft edges, two folds showing
  function towel(w,d,mat=M.linen){ const g=new THREE.Group(); for(let i=0;i<3;i++){ const b=new THREE.BoxGeometry(w-(i*.004),.0048,d-(i*.005),10,2,8), p=b.attributes.position; for(let k=0;k<p.count;k++){ const x=p.getX(k)/(w/2), z=p.getZ(k)/(d/2); p.setY(k,p.getY(k)*(1-.55*Math.pow(Math.max(Math.abs(x),Math.abs(z)),8))+.0007*Math.sin(x*4+i)*Math.cos(z*3)); } b.computeVertexNormals(); put(b,mat,g,(i-1)*.0012,.0026+i*.0045,(i-1)*.001); } return g; }
  // half a bamboo: 茶則, and the same small to push the leaves with
  function scoop(L,r){ const g=new THREE.Group(); put(new THREE.CylinderGeometry(r,r*.86,L,18,1,true,Math.PI,Math.PI).rotateZ(Math.PI/2).rotateX(-Math.PI/2),std({map:M.bamboo.map,roughness:.6,side:THREE.DoubleSide}),g,0,r,0); return g; }
  const needle=(L)=>{ const g=new THREE.Group(); one([pipe([[0,0,0],[0,L*.5,0],[0,L*.62,0]],[.0008,.0015,.0016],8,8)],M.brass,g); one([pipe([[0,L*.6,0],[0,L*.82,0],[0,L,0]],[.003,.0038,.003],8,10)],M.wood,g); return g; };
  // 茶荷: a porcelain leaf with one end drawn in, open toward +x
  function heDish(L=.1,mat=M.celadon){ const geo=turn([[0,.004],[.3,.006],[.42,.06],[.5,.15],[.51,.155],[.5,.16],[.41,.075],[.29,.022],[0,.018]],40); const p=geo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i)*2, z=p.getZ(i)*2; p.setXYZ(i,x*L*.5,p.getY(i)*L*(1-.55*Math.max(0,x)),z*L*.28*(1-.42*Math.max(0,x))); } geo.computeVertexNormals(); return new THREE.Mesh(geo,mat); }
  const coaster=(r=.04,mat=M.wood)=>new THREE.Mesh(turn([[0,0],[r*.9,0,1],[r,.003],[r*1.02,.009],[r*.97,.0095,1],[r*.62,.006,1],[0,.006]],36),mat);
  function rest(r=.022,mat=M.celadon){ return new THREE.Mesh(turn([[0,0],[r*.7,0,1],[r*.62,.008],[r*.8,.0165],[r,.02],[r*.8,.021],[0,.018]],30),mat); }
  const tag=(o,pick)=>{ if(pick) o.traverse(m=>{ if(m.isMesh&&!m.userData.set){ m.userData=pick; pickables.push(m); } }); return o; };
  return {env,smooth,turn,pipe,hole,moved,put,one,M,V,water,tea,liquid,pot,sidePot,stove,coal,tetsubin,glassKettle,gaiwan,cup,sips,pitcher,tray,bowl,boat,tin,towel,scoop,needle,heDish,coaster,rest,tag,DARK}; })();
// {% endraw %}

// {% raw %}
/* ================= 泡茶：三組茶具的擺設、步驟與特效 =================
   工夫茶席（紅泥小爐、砂銚、孟臣壺、錫茶船、四只若琛杯）、當代茶席（玻璃提梁壺、紫泥標準壺、公道杯、茶荷…）、囲炉裏（鐵瓶、青花蓋碗、片口）。
   What everybody shares is only which tea and when it was begun (presence `gf`, `md`, `ir`); every pose below is worked out from
   the seconds since then, so all who are in the room see the same hand at the same moment, and whoever walks in halfway sees the rest.
   A set is: things that move, each with its list of [second, pose]; pours (from which lip, to where, between which seconds);
   how full each vessel is; and the loose stuff (steam, drops, leaves, foam, sparks), which is only for the eyes and not shared.
   One lot of leaves makes TEA_BREWS pots. The second and later ones (n in what is shared) go through parts of the same list again:
   S.again, a row of [from second, to second, how long it takes]; the first runs backwards, and so brings the cups home (brewRun).
   The words of the steps are in the back office (人物與宅務文字 › tea.*). */
const GF_FETCH=23.8, GF_SERVE=102+GF_FETCH,   /* GF_FETCH: the kettle is filled at the urn before the fire is lit */
   MD_SERVE=88, IR_SERVE=75;
const TEA_BREWS=6;
const TEA_TXT={'tea.gf.fetch':'添水：提玉書煨到牆角水缸，竹杓舀兩杓水添進去，再放回爐上。',
  'tea.gf.0':'起火：木炭進爐，葵扇對著爐口搧，火星一點一點亮起來。','tea.gf.1':'候湯：砂銚坐上爐，聽水聲。蟹眼過了，魚眼生，水就好了。','tea.gf.2':'淋壺：提銚沖進空壺，先把孟臣壺燙熱。','tea.gf.3':'溫杯：壺裡的熱水巡過四只若琛杯。','tea.gf.4':'滾杯：一只杯側放在另一只裡轉一圈，像獅子滾球。',
  'tea.gf.5':'納茶：{茶}倒在素紙上，粗的墊底、細的在中間，送進壺裡，七分滿。','tea.gf.6':'高沖：提高砂銚，沿壺口沖下去，茶葉在壺裡翻滾。','tea.gf.7':'刮沫：拿壺蓋平平刮去浮沫，蓋上。','tea.gf.8':'淋蓋：滾水再淋壺身，裡外一起熱，也把沫沖乾淨。','tea.gf.9':'候茶：等壺身的水氣收乾，茶就熟了。',
  'tea.gf.10':'低斟，關公巡城：壺嘴貼著杯面，一圈一圈，四杯同濃。','tea.gf.11':'韓信點兵：最後幾滴最濃，一杯一點，點到乾。','tea.gf.12':'請茶：四杯送到每個人面前。先聞香，再分三口。','tea.gf.13':'請用茶。',
  'tea.md.0':'點爐：酒精燈點著了，藍色的火苗舔著壺底。','tea.md.1':'候湯：隔著玻璃看水，先是蟹眼，再是魚眼，然後連成一串珠子。','tea.md.2':'溫壺：熱水注進紫砂壺，蓋上，讓壺熱透。','tea.md.3':'溫杯：壺裡的水過公道杯，再分進四只杯子。','tea.md.4':'棄水：杯裡的水一一倒進水盂。',
  'tea.md.5':'賞茶、置茶：茶荷裡的{茶}先看一眼，再撥進壺裡。','tea.md.6':'醒茶：注水，馬上倒掉，讓葉子醒過來。','tea.md.7':'沖泡：再注水，繞著壺口走一圈，蓋上壺蓋。','tea.md.8':'靜候片刻。','tea.md.9':'出湯：茶湯全部倒進公道杯，濃淡就勻了。','tea.md.10':'分茶：公道杯走過四只杯子，每杯七分滿。','tea.md.11':'奉茶：主人一杯，三位客人各一杯。','tea.md.12':'請用茶。',
  'tea.ir.0':'聽湯：炭火旺了，鐵瓶裡的水聲像松風。','tea.ir.1':'溫碗：把鐵瓶從自在鉤上提下來，熱水燙過蓋碗。','tea.ir.2':'溫杯：水過片口，再燙四只杯子。','tea.ir.3':'投茶：竹則把{茶}撥進蓋碗。','tea.ir.4':'注湯：沿著碗邊細細繞圈，葉子浮起來打轉。','tea.ir.5':'刮沫：碗蓋輕輕撥開浮沫，蓋上。','tea.ir.6':'悶一下，聞蓋上的香。','tea.ir.7':'出湯：碗蓋留一道縫，茶湯流進片口。','tea.ir.8':'分茶：四只杯子，一樣多。','tea.ir.9':'請茶：杯子送到爐邊每個人面前。','tea.ir.10':'請用茶。',
  'tea.again.0':'第 {泡} 泡：把杯子收回來。','tea.again.1':'提壺再沖，{茶}又醒了一次。','tea.again.2':'出湯，每杯一樣多。','tea.again.3':'第 {泡} 泡好了，請用茶。','tea.again.go':['沖第 {泡} 泡','換新茶，從頭泡'],'tea.again.on':['現在是第 {泡} 泡，一泡茶葉可以沖 {共} 泡。','這泡茶葉已經沖了 {共} 泡，該換新茶了。'],
  'tea.guest':['聞到茶香就過來了。','我也來討一杯。'],'tea.skip':'直接奉茶','tea.busy':'{人}正在泡{茶}。','tea.on':'桌上是{人}泡的{茶}，還溫著。','tea.you':'你',
  'tea.gf.title':'工夫茶','tea.gf.about':'紅泥小火爐、砂銚、孟臣壺，錫茶船上四只若琛杯。從添水到請茶十四步，約兩分鐘。','tea.gf.cold':'爐子是冷的。','tea.gf.go':'起炭泡茶','tea.gf.note':'茶泡好後，坐在茶席上的人面前都會有一杯；在知了間的人也看得到你泡茶。',
  'tea.md.title':'當代茶席','tea.md.about':'主人對窗而坐，三位客人坐長凳。酒精燈上的玻璃提梁壺煮水，紫泥標準壺泡茶，玻璃公道杯分茶。','tea.md.cold':'酒精燈熄著。','tea.md.go':'點爐泡茶','tea.md.note':'茶泡好後，主人和三位客人面前各有一杯；在知了間的人也看得到你泡茶。',
  'tea.change':'換一罐茶','tea.leaf':'茶葉',
  'tea.list.pick':['換這罐','手邊這罐'],'tea.list.back':'回茶單','tea.list.shelf':['茶單','架上擺的是一部分，其他的茶收在櫃裡，也能從這裡選。點茶名看詳細。'],
  'tea.card.fields':'品種,產區,海拔,發酵,做法,焙火,口感,製茶','tea.card.fiction':'製茶所和師傅是書齋裡虛構的。','tea.oldtin':['舊鐵盒','一盒外國茶葉，漆掉了大半。小穎說：「很難喝，但是不能丟。」']};
const TT=(k,i=0)=>(NTX&&NTX(k,i))||[].concat(TEA_TXT[k]||'')[i]||'';   // 乙 (i 1) too, for the lists
const TEA_SETS=[];

const TEA=(()=>{ const V=TW.V, UP=V(0,1,0), Z=V(0,0,1);
  /* ---- poses ---- */
  const yawQ=y=>new THREE.Quaternion().setFromAxisAngle(UP,y), quat=(yaw,tilt=0)=>yawQ(yaw).multiply(new THREE.Quaternion().setFromAxisAngle(Z,-tilt));   // spouts are on local +x: turned to where they point, then tipped down
  const dirOf=yaw=>V(Math.cos(yaw),0,-Math.sin(yaw));
  const at=(p,yaw=0,tilt=0)=>({p,q:quat(yaw,tilt)});
  // where a vessel has to be for its lip to be at P
  const lip=(o,P,yaw,tilt)=>{ const q=quat(yaw,tilt); return {p:P.clone().sub(o.tip.clone().applyQuaternion(q)),q}; };
  // its lip a little behind and above what it pours into
  const over=(o,target,yaw,tilt,h,back=.012+h*.16)=>lip(o,target.clone().addScaledVector(dirOf(yaw),-back).add(V(0,h,0)),yaw,tilt);
  const on=o=>({p:o.lidAt.clone().applyQuaternion(o.g.quaternion).add(o.g.position),q:o.g.quaternion});
  const tipOf=o=>o.tip.clone().applyQuaternion(o.g.quaternion).add(o.g.position);
  const ease=k=>k*k*(3-2*k), clamp=k=>k<0?0:k>1?1:k, ramp=(el,a,b)=>clamp((el-a)/(b-a));
  const lv=(el,ks)=>{ if(el<=ks[0][0]) return ks[0][1]; for(let i=1;i<ks.length;i++) if(el<ks[i][0]){ const [a,b]=[ks[i-1],ks[i]]; return a[1]+(b[1]-a[1])*(el-a[0])/(b[0]-a[0]); } return ks[ks.length-1][1]; };
  // keys: [second, pose (or a function of the second), how high to arc on the way there]
  function run(g,keys,el){ const val=k=>typeof k[1]==='function'?k[1](el):k[1]; let i=0; while(i<keys.length-1&&el>=keys[i+1][0]) i++; const a=val(keys[i]);
    if(el<=keys[0][0]||i===keys.length-1){ g.position.copy(a.p); g.quaternion.copy(a.q); return; }
    const n=keys[i+1], b=val(n), k=ease((el-keys[i][0])/(n[0]-keys[i][0])); g.position.lerpVectors(a.p,b.p,k); g.position.y+=(n[2]||0)*4*k*(1-k); g.quaternion.slerpQuaternions(a.q,b.q,k); }

  /* ---- pictures for the soft things ---- */
  const wisps=[3,11,23].map(s=>new THREE.CanvasTexture((()=>{ const c=document.createElement('canvas'); c.width=c.height=128; const g=c.getContext('2d'), R=rnd(s); let x=64, w=0; for(let i=0;i<46;i++){ const y=112-i*2.1; w+=(R()-.5)*3; x=64+Math.sin(i*.13+s)*15+w; const r=7+13*Math.sin(i/46*Math.PI)*(.5+R()*.8), q=g.createRadialGradient(x,y,0,x,y,r); q.addColorStop(0,`rgba(255,255,255,${.1+R()*.1})`); q.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=q; g.fillRect(x-r,y-r,r*2,r*2); } return c; })()));
  const flameTex=new THREE.CanvasTexture((()=>{ const c=document.createElement('canvas'); c.width=64; c.height=128; const g=c.getContext('2d'), I=g.createImageData(64,128); for(let y=0;y<128;y++) for(let x=0;x<64;x++){ const v=1-y/127, w=.42*Math.pow(1-v,.55)*Math.pow(v+.04,.32)*1.75, d=Math.abs(x/63-.5)/Math.max(.01,w), a=Math.max(0,1-d*d)*Math.min(1,v*9)*(1-v*v*.3), i=(y*64+x)*4; I.data[i]=I.data[i+1]=I.data[i+2]=255; I.data[i+3]=255*a; } g.putImageData(I,0,0); return c; })());
  const foamTex=ctex(256,256,(g,w,h)=>{ g.clearRect(0,0,w,h); const R=rnd(19); g.fillStyle='rgba(238,226,196,.9)'; g.beginPath(); g.arc(128,128,122,0,7); g.fill(); for(let i=0;i<520;i++){ const a=R()*7, d=Math.sqrt(R())*120, x=128+Math.cos(a)*d, y=128+Math.sin(a)*d, r=2+R()*R()*11; g.fillStyle='rgba(255,252,240,.35)'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.strokeStyle='rgba(150,118,70,.42)'; g.lineWidth=.9; g.stroke(); g.fillStyle='rgba(255,255,255,.8)'; g.beginPath(); g.arc(x-r*.3,y-r*.3,r*.22,0,7); g.fill(); } });
  const D=o=>{ ZL_DYN.push(o); o.frustumCulled=false; return o; };
  const _m=new THREE.Matrix4(), _p=V(0,0,0), _s=V(0,0,0), _q=new THREE.Quaternion(), _e=new THREE.Euler(), ZERO=new THREE.Matrix4().makeScale(0,0,0);

  /* ---- a pour: a rope of water that leaves the lip level and falls, thinner as it falls, shivering ---- */
  function stream(mat){ const N=18, RS=9, P=new Float32Array((N+1)*(RS+1)*3), Nn=new Float32Array(P.length), I=[]; for(let i=0;i<N;i++) for(let j=0;j<RS;j++){ const a=i*(RS+1)+j, b=a+RS+1; I.push(a,b,a+1,b,b+1,a+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal',new THREE.BufferAttribute(Nn,3).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const m=D(new THREE.Mesh(g,mat)); m.visible=false; m.renderOrder=2; scene.add(m);
    const T=V(0,0,0), S=V(0,0,0), U=V(0,0,0);
    m.userData.run=(a,b,r,from,to,t)=>{ m.visible=to>from; if(!m.visible) return; const dx=b.x-a.x, dz=b.z-a.z, h=Math.max(.002,a.y-b.y);
      for(let i=0;i<=N;i++){ const s=from+(to-from)*i/N; T.set(dx,-2*h*s,dz); if(T.lengthSq()<1e-9) T.set(0,-1,0); T.normalize(); S.set(-dz,0,dx); if(S.lengthSq()<1e-10) S.set(1,0,0); S.normalize(); U.crossVectors(S,T);
        const fall=h*s*s, rr=r/Math.pow(1+fall*34,.24)*(1+.13*Math.sin(s*h*150-t*46)*Math.min(1,s*3)+.05*Math.sin(s*h*320-t*71)), wx=Math.sin(t*9+s*5)*.0009*s*(1+h*6);
        for(let j=0;j<=RS;j++){ const c=Math.cos(j/RS*Math.PI*2), n=Math.sin(j/RS*Math.PI*2), k=(i*(RS+1)+j)*3, nx=S.x*c+U.x*n, ny=S.y*c+U.y*n, nz=S.z*c+U.z*n, q=i===0&&from===0?.8:1; Nn[k]=nx; Nn[k+1]=ny; Nn[k+2]=nz; P[k]=a.x+dx*s+nx*rr*q+wx; P[k+1]=a.y-h*s*s+ny*rr*q; P[k+2]=a.z+dz*s+nz*rr*q; } }
      g.attributes.position.needsUpdate=g.attributes.normal.needsUpdate=true; }; return m; }

  /* ---- everything loose around one set ---- */
  function loose(o){ const FX={};
    { const mat=TW.water(); mat.opacity=.72; mat.color.setHex(0xeaf5f6); FX.water=stream(mat); const t=TW.tea(); t.opacity=.9; FX.tea=stream(t); }
    // drops: thrown up, pulled down, gone where they land
    { const N=110, im=D(new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,5),(()=>{ const m=TW.water(); m.opacity=.8; m.depthWrite=true; return m; })(),N)), L=[]; for(let i=0;i<N;i++){ L.push({l:0}); im.setMatrixAt(i,ZERO); } im.renderOrder=2; scene.add(im); let n=0, busy=false;
      FX.drop=(p,vx,vy,vz,r,floor)=>{ const d=L[n++%N]; d.x=p.x; d.y=p.y; d.z=p.z; d.vx=vx; d.vy=vy; d.vz=vz; d.r=r; d.f=floor; d.l=1.2; busy=true; };
      FX.splash=(p,k,floor,r=.0014)=>{ for(let i=0;i<k;i++){ const a=Math.random()*7, v=.05+Math.random()*.2; FX.drop(p,Math.cos(a)*v,.22+Math.random()*.5,Math.sin(a)*v,r*(.5+Math.random()*.8),floor??p.y-.004); } };
      FX.drops=dt=>{ if(!busy) return; busy=false; for(let i=0;i<N;i++){ const d=L[i]; if(d.l<=0) continue; d.l-=dt; d.vy-=9.8*dt; d.x+=d.vx*dt; d.y+=d.vy*dt; d.z+=d.vz*dt; if(d.y<d.f) d.l=0; if(d.l>0){ busy=true; const st=1+Math.min(1.4,Math.abs(d.vy)*.5); im.setMatrixAt(i,_m.makeScale(d.r,d.r*st,d.r).setPosition(d.x,d.y,d.z)); } else im.setMatrixAt(i,ZERO); } im.instanceMatrix.needsUpdate=true; }; }
    // steam: wisps that are born small at a mouth, rise, turn and spread
    { const N=o.steam||44, L=[]; for(let i=0;i<N;i++){ const s=D(new THREE.Sprite(new THREE.SpriteMaterial({map:wisps[i%3],transparent:true,opacity:0,depthWrite:false,color:0xf7f5f0}))); s.visible=false; s.renderOrder=5; scene.add(s); L.push({s,l:0}); } const acc=new Map();
      FX.steam=(key,p,{rate=8,size=.05,rise=.16,life=1.6,op=.4,spread=.008}={},dt)=>{ let a=(acc.get(key)??Math.random())+rate*dt; while(a>=1){ a--; const d=L.find(q=>q.l<=0); if(!d) break; d.l=d.T=life*(.7+Math.random()*.6); d.x=p.x+(Math.random()-.5)*spread*2; d.y=p.y; d.z=p.z+(Math.random()-.5)*spread*2; d.v=rise*(.75+Math.random()*.5); d.z0=size; d.o=op*(.7+Math.random()*.5); d.ph=Math.random()*7; d.s.material.rotation=(Math.random()-.5)*1.2; d.w=(Math.random()-.5)*.9; } acc.set(key,a); };
      FX.steams=dt=>{ for(const d of L){ if(d.l<=0){ d.s.visible=false; continue; } d.l-=dt; const k=1-Math.max(0,d.l)/d.T; d.y+=d.v*dt*(1-.45*k); d.x+=Math.sin(d.ph+k*5)*.022*dt; d.z+=Math.cos(d.ph*1.7+k*4)*.022*dt; d.s.visible=d.l>0; d.s.material.opacity=d.o*Math.min(1,k*6)*(1-k)*(1-k*.4); d.s.material.rotation+=d.w*dt; const w=d.z0*(.45+k*1.75); d.s.scale.set(w,w*1.35,1); d.s.position.set(d.x,d.y+w*.4,d.z); } }; }
    // rings running out where a pour lands
    { const L=[]; for(let i=0;i<6;i++){ const r=D(new THREE.Mesh(new THREE.RingGeometry(.78,1,30).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0,depthWrite:false}))); r.visible=false; r.renderOrder=3; scene.add(r); L.push({r,l:0}); } let n=0;
      FX.ring=(p,R)=>{ const d=L[n++%6]; d.l=.6; d.R=R; d.r.position.set(p.x,p.y+.0009,p.z); }; FX.rings=dt=>{ for(const d of L){ if(d.l<=0){ d.r.visible=false; continue; } d.l-=dt; const k=1-Math.max(0,d.l)/.6; d.r.visible=d.l>0; d.r.scale.set(d.R*(.15+.85*k),1,d.R*(.15+.85*k)); d.r.material.opacity=.42*(1-k); } }; }
    // leaves: each has a place where it lies, a moment when it falls, and a place where it goes
    { const N=o.leaves||90, geo=new THREE.IcosahedronGeometry(1,1); { const p=geo.attributes.position, R=rnd(4), seen={}; for(let i=0;i<p.count;i++){ const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join(); const f=seen[k]??=.72+R()*.5; p.setXYZ(i,p.getX(i)*f,p.getY(i)*f,p.getZ(i)*f); } geo.computeVertexNormals(); }
      const im=D(new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85}),N)), R=rnd(61), L=[]; for(let i=0;i<N;i++) L.push({u:Math.sqrt(R())*.96,a:R()*Math.PI*2,h:R(),t:(i+R())/N,r:[R()*6,R()*6,R()*6],k:.75+R()*.5,c:R()}); im.visible=false; scene.add(im); let kind='';
      // what the leaf looks like: rolled balls, twisted strips, silver needles, dark broken leaf
      const LOOK=n=>/銀針|白茶|黃芽/.test(n)?[[.0011,.0011,.0062],[0xc3c5a6,0xa9ad88,0xe2e2cc]]:/美人/.test(n)?[[.0013,.0011,.0046],[0x5a3a22,0xd8cfb8,0x6e5a30,0x3a2a1c]]:/普洱|六堡|生普/.test(n)?[[.0017,.0012,.0036],[0x3a2014,0x2a150c,0x50301e]]:/小種|紅茶|紅玉|阿薩姆/.test(n)?[[.0011,.001,.0044],[0x1f1512,0x32221a,0x4a3020]]:/龍井|猴魁|碧螺春/.test(n)?[[.0014,.0007,.006],[0x7f9048,0x92a058,0x66783a,0xa8b070]]:/紅烏龍/.test(n)?[[.0023,.002,.0026],[0x3a2418,0x2c1a12,0x50341f]]:/包種|單叢|水仙|紅袍|肉桂/.test(n)?[[.0013,.0011,.0066],[0x35301f,0x4a3b24,0x27251b,0x5a4a2c]]:[[.0023,.002,.0026],[0x3b4426,0x566034,0x2c321c,0x6a6236]];
      FX.leaves={im,L,wear:n=>{ if(kind===n) return; kind=n; const [s,c]=LOOK(n); FX.leaves.size=s; const C=new THREE.Color(); L.forEach((l,i)=>im.setColorAt(i,C.setHex(c[Math.floor(l.c*c.length)]))); if(im.instanceColor) im.instanceColor.needsUpdate=true; },
        // place(leaf, out) writes where it is now, or returns false when it is not to be seen
        lay:place=>{ im.visible=true; const [sx,sy,sz]=FX.leaves.size; L.forEach((l,i)=>{ const spin=place(l,_p); if(spin===false){ im.setMatrixAt(i,ZERO); return; } _q.setFromEuler(_e.set(l.r[0]+spin,l.r[1]+spin*1.3,l.r[2])); im.setMatrixAt(i,_m.compose(_p,_q,_s.set(sx*l.k,sy*l.k,sz*l.k))); }); im.instanceMatrix.needsUpdate=true; },hide:()=>{ im.visible=false; }}; }
    // foam on the water
    { const f=D(new THREE.Mesh(new THREE.CircleGeometry(1,32).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:foamTex,transparent:true,roughness:.6,depthWrite:false}))); f.visible=false; f.renderOrder=4; scene.add(f); FX.foam=(p,r,k,swept=0,dir=null)=>{ f.visible=k>.02&&swept<.98; if(!f.visible) return; f.material.opacity=Math.min(1,k*1.2); const w=1-swept; f.scale.set(r*(dir?w:1)*(.6+.4*k),1,r*(.6+.4*k)); f.position.copy(p); if(dir){ f.rotation.y=-Math.atan2(dir.z,dir.x); f.position.addScaledVector(dir,r*swept); } }; }
    // sparks that jump out of the coals
    { const N=o.sparks||0; if(N){ const g=new THREE.BufferGeometry(), P=new Float32Array(N*3).fill(-99), C=new Float32Array(N*3); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('color',new THREE.BufferAttribute(C,3)); const pt=D(new THREE.Points(g,new THREE.PointsMaterial({size:.011,map:steamMatBase.map,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}))); scene.add(pt); const L=[]; for(let i=0;i<N;i++) L.push({l:0}); let acc=0;
        FX.sparks=(p,rate,dt,r=.04)=>{ acc+=rate*dt; while(acc>=1){ acc--; const d=L.find(q=>q.l<=0); if(!d) break; d.l=d.T=.5+Math.random()*.7; const a=Math.random()*7, q=Math.random()*r; d.x=p.x+Math.cos(a)*q; d.y=p.y; d.z=p.z+Math.sin(a)*q; d.vx=(Math.random()-.5)*.14; d.vy=.25+Math.random()*.4; d.vz=(Math.random()-.5)*.14; }
          let any=false; L.forEach((d,i)=>{ if(d.l<=0){ P[i*3+1]=-99; C[i*3]=C[i*3+1]=C[i*3+2]=0; return; } any=true; d.l-=dt; d.vy-=.35*dt; d.x+=(d.vx+Math.sin(d.l*30+i)*.05)*dt; d.y+=d.vy*dt; d.z+=d.vz*dt; P[i*3]=d.x; P[i*3+1]=d.y; P[i*3+2]=d.z; const k=Math.max(0,d.l/d.T); C[i*3]=2.2*k; C[i*3+1]=1.1*k*k; C[i*3+2]=.25*k*k; }); pt.visible=any; if(any){ g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true; } }; } else FX.sparks=()=>{}; }
    FX.tick=dt=>{ FX.drops(dt); FX.steams(dt); FX.rings(dt); };
    FX.dry=()=>{ FX.water.visible=FX.tea.visible=false; };
    return FX; }
  // little tongues of fire: [dx,dz,width,height,colour]
  function flames(list,parent){ const L=list.map(([x,y,z,w,h,c])=>{ const s=D(new THREE.Sprite(new THREE.SpriteMaterial({map:flameTex,color:c,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}))); s.center.set(.5,0); s.position.set(x,y,z); parent.add(s); return {s,w,h,ph:Math.random()*9,x}; });
    return (k,t)=>{ for(const f of L){ f.s.visible=k>.02; if(!f.s.visible) continue; const q=.78+.16*Math.sin(t*11+f.ph)+.1*Math.sin(t*23+f.ph*2); f.s.scale.set(f.w*(.9+.1*Math.sin(t*17+f.ph)),f.h*q*(.4+.6*k),1); f.s.material.opacity=k*(.6+.25*q); f.s.position.x=f.x+Math.sin(t*5+f.ph)*f.w*.06; } }; }
  // one brewing: runs the pours and what comes off them. pours: [from, to, vessel, where, radius, 'water'|'tea', splash]
  function pours(FX,list,el,dt,teaHex){ FX.dry(); FX.tea.material.color.setHex(teaHex); for(const [a,b,o,where,r,k,sp=1] of list){ if(el<a||el>b+.35) continue; const A=tipOf(o), B=where(el), T=.09+Math.sqrt(Math.max(.001,A.y-B.y))*.4, to=clamp((el-a)/T), from=clamp((el-b)/T); FX[k].userData.run(A,B,r,from,to,el);
      if(to>=1&&from<1){ if(Math.random()<dt*16*sp) FX.splash(B,1+(Math.random()*2|0),B.y-.003); if(Math.random()<dt*9) FX.ring(B,.012+Math.random()*.012); } } }

  /* ---- hands: how each kind of thing is taken. o: the thing; p: where, in its own space; d, n: where the fingers point and the palm looks,
     in its own space, or (sit) as the sitter sees it, x right, y up, z back, given for the right hand; at: that place in the hand; c: how far the fingers close */
  const G=(o,p,d,n,at,c,sit)=>({o:typeof o==='function'?o:()=>o,p,d:d.normalize(),n:n.normalize(),at,c,sit});
  const grips={
    side:k=>G(k.g,V(0,.077,-.146),V(.1,-.97,.2),V(1,.1,0),V(-.0285,-.057,-.004),[.65,.68]),
    ear:(k,a)=>G(k.g,V(-1.5*k.R,.66*k.R,0),V(Math.cos(a),-.25,Math.sin(a)),V(Math.sin(a),0,-Math.cos(a)),V(-.0245,-.054,-.019),[.95,1]),
    bail:(k,y)=>G(k.g,V(0,y,0),V(0,-.35,1),V(0,-1,-.35),V(-.026,-.0565,0),[.78,.8]),
    knob:(o,y,x=0)=>G(o,V(x,y,0),V(-.5,-.3,-.8),V(-.25,-.95,0),V(-.0345,-.0385,-.024),[1.05,1.1],1),
    rim:(o,r,h)=>G(o,V(0,h,0),V(-.5,-.3,-.8),V(-.25,-.95,0),V(-.02,-.0727,-.038),[.35,.35],1),
    sip:(o,y)=>({...G(o,V(0,y,0),V(-.5,.42,-.76),V(-.85,-.05,.5),V(-.043,-.062,-.004),[.5,.55],1),tilt:1,low:1}),
    can:(o,y,d=V(-1,-.1,0),n=V(0,0,-1))=>G(o,V(0,y,0),d,n,V(-.044,-.058,-.002),[.56,.56]),
    bowl:o=>G(o,V(0,.045,0),V(.35,-.85,.35),V(.9,.3,0),V(-.05,-.076,-.004),[.3,.3]),
    sheet:(o,x,z)=>G(o,V(x,.004,z),V(1,0,z?.8:.15),V(0,1,0),V(-.013,-.088,-.004),[.12,.12]),
    sideL:k=>G(k.g,V(0,.071,-.118),V(-.1,-.97,.2),V(-1,.1,0),V(-.0285,-.057,-.004),[.65,.68]),
    shaft:(o,x)=>G(o,V(x,0,0),V(0,-1,0),V(0,0,1),V(-.026,-.057,-.004),[.8,.82]),
    stalk:(o,y)=>G(o,V(0,y,0),V(-1,0,0),V(0,0,1),V(-.026,-.057,-.004),[.8,.82])};
  // what each hand is on at second el, and how firmly (k): [left, right], in the space of g. A hand comes from above, and goes straight from one thing to the next when that is soon
  const REACH=.6, _sh=V(0,0,0), _gq=new THREE.Quaternion(), _oq=new THREE.Quaternion(), _bm=new THREE.Matrix4();
  function gripAt(h,side,yaw,g,k){ const o=h.o(); o.updateWorldMatrix(true,false); const p=o.localToWorld(h.p.clone()), d=h.d.clone(), n=h.n.clone(); if(h.sit){ if(!side){ d.x*=-1; n.x*=-1; } _oq.copy(yawQ(yaw)); if(h.tilt) _oq.premultiply(o.getWorldQuaternion(_gq)); } else o.getWorldQuaternion(_oq); d.applyQuaternion(_oq); n.applyQuaternion(_oq); p.y+=.05*(1-k);
    const y=d.negate(), x=n.multiplyScalar(side?-1:1); x.addScaledVector(y,-x.dot(y)).normalize(); const q=new THREE.Quaternion().setFromRotationMatrix(_bm.makeBasis(x,y,x.clone().cross(y))); const far=p.distanceTo(_sh.set(side?.17:-.17,1.32,0).applyMatrix4(g.matrixWorld)); k*=1-ease(clamp((far-1.32)/.25));   // too far off to reach
    return {p:g.worldToLocal(p),q:q.premultiply(g.getWorldQuaternion(_gq).invert()),at:h.at,c:h.c,k,low:h.low}; }
  function handsAt(S,el,yaw,g){ if(!S.byHand) S.byHand=[0,1].map(i=>S.hands.filter(h=>h[0]===i).sort((a,b)=>a[1]-b[1])); g.updateWorldMatrix(true,false);
    return S.byHand.map((L,side)=>{ const out=[], add=(h,k)=>{ if(k>0) out.push(gripAt(h[3],side,yaw,g,ease(clamp(k)))); }; let i=-1; while(i<L.length-1&&el>=L[i+1][1]) i++; const a=L[i], b=L[i+1];
      if(a&&el<=a[2]) add(a,1); else if(a&&b&&b[1]-a[2]<1.1){ add(a,1); add(b,(el-a[2])/(b[1]-a[2])); } else { if(a) add(a,1-(el-a[2])/REACH); if(b) add(b,1-(b[1]-el)/REACH); } return out; }); }
  return {grips,gripAt,handsAt,V,quat,at,lip,over,on,tipOf,run,lv,ramp,ease,clamp,loose,flames,pours,dirOf,yawQ,D}; })();

// which set I am at
function teaSetOfSeat(si){ return si<0?null:TEA_SETS.find(S=>S.seats.includes(si)); }
const teaNow=S=>{ const s=sharedLatest(S.field,S.mine()), el=s?(Date.now()-s.at)/1000:1e9; return {s,el,on:!!s&&el>=0&&el<TEA_LAST}; };
// how a pot goes: serve — seconds till it is on the table; at — the second in the lists of the set at real second el; steps, cues, hands in real seconds
function brewRun(S,s){ if(!s||!(s.n>1)) return S.first||(S.first={serve:S.serve,at:S.play||(el=>el),steps:S.steps,cues:S.cues,hands:S.hands,back:0});
  if(S.later) return S.later; let t=0; const L=S.again.map(([a,b,d])=>({a,b,t0:t,t1:t+=d})), end=L[L.length-1], script=S.play||(x=>x), real=(q,x)=>q.t0+(x-q.a)/(q.b-q.a)*(q.t1-q.t0), inside=(q,x)=>x>=Math.min(q.a,q.b)&&x<=Math.max(q.a,q.b);
  return S.later={serve:t,back:L[0].t1,at:el=>{ if(el>=t) return end.b+el-t; const q=L.find(q=>el<q.t1); return q.a+(Math.max(0,el)-q.t0)/(q.t1-q.t0)*(q.b-q.a); },steps:[0,L[1].t0,real(end,S.out),t],
    cues:L.flatMap(q=>S.cues.map(([x,f])=>[script(x),f]).filter(([x])=>inside(q,x)).map(([x,f])=>[real(q,x),f])),
    hands:L.flatMap(q=>S.hands.filter(h=>inside(q,h[1])&&inside(q,h[2])).map(h=>{ const u=real(q,h[1]), v=real(q,h[2]); return [h[0],Math.min(u,v),Math.max(u,v),h[3]]; }))}; }
const teaServe=(S,s)=>brewRun(S,s).serve;
// each pot from the same leaves is a little paler
const teaHue=s=>{ if(!s) return 0xc8862c; const k=.09*((s.n||1)-1), a=TEAS[s.t][2], m=(x,y)=>Math.round(x+(y-x)*k); return m(a>>16&255,0xf0)<<16|m(a>>8&255,0xe2)<<8|m(a&255,0xb4); };
const teaWord=(k,s,i=0)=>TT(k,i).replace('{茶}',s?TEAS[s.t][0]:'').replace('{泡}',s?s.n||1:1).replace('{共}',TEA_BREWS);
function startTea(S,again){ const {s,el,on}=teaNow(S), more=again&&on&&(s.n||1)<TEA_BREWS; if(s&&el>=0&&el<teaServe(S,s)){ toast(TT('tea.busy').replace('{人}',s.by).replace('{茶}',TEAS[s.t][0])); return; }
  // the water is fetched first: up to the stove as one walks anywhere, and it begins there; the seat is taken on coming back with the kettle
  if(S.walk&&!more){ const h=S.seats[S.hosts[0]], free=()=>ME.seat===h||!occupied(h)||!!(window.__npcYield&&window.__npcYield(h)); if(free()){ closePanel(); const [x,z]=S.from, up=ME.seat===h;
      if(up){ ME.seat=-1; ME.z+=.13; }   // out between the stool and the stove, not over the stool
      goTo(x,z,{after:()=>{ if(!free()){ toast('這個位子有人坐了'); return; } ME.seat=h; ME.satAt=Date.now(); S.begin({t:myTea,at:Date.now(),n:1}); S.aimed=0; pushPresence(true); }}); return; } }
  S.begin(more?{t:s.t,at:Date.now(),n:(s.n||1)+1}:{t:myTea,at:Date.now()-(S.walk?GF_FETCH*1000:0),n:1}); pushPresence(true); closePanel(); S.aimed=0;
  // whoever brews sits down to it: the host's seat, where everything lies to hand, or if that is taken where they are, or the next one free
  const host=S.seats[S.hosts[0]]; if(ME.seat!==host){ const si=!occupied(host)?host:S.seats.includes(ME.seat)?undefined:S.hosts.map(i=>S.seats[i]).find(i=>!occupied(i)); if(si!==undefined) sit(si); } }
function startGF(){ startTea(TEA_SETS.find(S=>S.field==='gf')); }
function startMD(){ startTea(TEA_SETS.find(S=>S.field==='md')); }
function startIR(){ startTea(TEA_SETS.find(S=>S.field==='ir')); }
function skipTea(S){ const m=S.mine(); if(!m) return; S.begin({...m,at:Date.now()-teaServe(S,m)*1000}); pushPresence(true); closePanel(); }
const wakeSound=()=>{ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); }catch{} };
function teaPanel(S){ const {s,el,on}=teaNow(S), k='tea.'+S.field, name=s?TEAS[s.t][0]:'', busy=on&&el<teaServe(S,s), more=on&&!busy&&(s.n||1)<TEA_BREWS;
  const state=!on?TT(k+'.cold'):TT(busy?'tea.busy':'tea.on').replace('{人}',s.mine?TT('tea.you'):s.by).replace('{茶}',name)+(on?teaWord('tea.again.on',s,busy||more?0:1):'');
  const body=openPanel(TT(k+'.title'),`<p class="meta">${esc(TT(k+'.about')+state)}</p><div class="vol">${esc(TT('tea.leaf'))}：<b>${esc(TEAS[myTea][0])}</b>　<span class="ba">${esc(TEAS[myTea][1])}</span></div>${busy?(s.mine?`<button class="btn" id="tskip">${esc(TT('tea.skip'))}</button>`:''):(more?`<button class="btn pri" id="tmore">${esc(teaWord('tea.again.go',{...s,n:(s.n||1)+1}))}</button> `:'')+`<button class="btn${more?'':' pri'}" id="tgo">${esc(on?TT('tea.again.go',1):TT(k+'.go'))}</button>`}<div class="sec">${esc(TT('tea.change'))}</div>${teaList()}<p class="meta" style="margin-top:12px">${esc(TT(k+'.note'))}</p>`);
  const go=body.querySelector('#tgo'), sk=body.querySelector('#tskip'), mo=body.querySelector('#tmore'); if(mo) mo.onclick=()=>{ wakeSound(); startTea(S,true); }; if(go) go.onclick=()=>{ wakeSound(); startTea(S); }; if(sk) sk.onclick=()=>skipTea(S); bindTeaList(body,()=>teaPanel(S)); }
function showGongfu(){ teaPanel(TEA_SETS.find(S=>S.field==='gf')); }
function showModern(){ teaPanel(TEA_SETS.find(S=>S.field==='md')); }
const clink=(v=1)=>{ noiseBurst(.035,3600,10,.05*v); noiseBurst(.05,5200,14,.025*v,.012); };

/* ================= 工夫茶席 ================= */
const GF_CUPS=[];
var GF_FAN=null; let fanG=null;
const emberGF=TW.coal(); ZL_LIVE.push(emberGF);
const brazier={light:null,g:null};
{ const {V,at,over,on,run,lv,ramp,clamp}=TEA, GY=GH+.002, B=(x,y,z)=>V(GX+z,GY+y,GZ+x), T=-Math.PI/2, pick={type:'gongfu'}, stand=(o,p,yaw=0)=>{ o.position.copy(p); o.rotation.y=yaw; scene.add(o); return o; };
  // B: x towards the host, y up from the table, z to the host's right; T: the turn that goes with it. All is laid for a right-handed host: the stove, the kettle
  // and the pot on the right with their handles to the hand, the boat and its cups left of them
  // the stove on its low stand, at the corner of the table, by the host's right hand
  const sx=GX+.72, sz=GZ+.72, sg=furn(sx,sz,T-Math.PI/4); brazier.g=sg;
  box(.34,.026,.34,WD_HHL.H,0,.287,0,sg,pick); box(.3,.03,.3,WD_HHD.H,0,.262,0,sg); for(const x of [-1,1]) for(const z of [-1,1]) box(.03,.26,.03,WD_HHL.V,x*.14,.13,z*.14,sg); for(const s of [-1,1]){ box(.27,.018,.018,WD_HHD.H,0,.09,s*.14,sg); box(.018,.018,.27,WD_HHD.H,s*.14,.09,0,sg); }
  const stove=TW.stove(emberGF); stove.g.position.set(0,.313,0); stove.g.rotation.y=4.41+Math.PI/4;   /* the draught hole looks to the host, who fans it */ sg.add(stove.g); TW.tag(stove.g,pick);
  const top=.313+stove.top, fire=TEA.flames([0,1,2,3,4,5,6,7,8].map(i=>{ const a=i*.698+.35, r=.043+.008*(i%2); return [Math.cos(a)*r,.45,Math.sin(a)*r,.03+.006*(i%3),.062+.012*((i*2)%3),[0xff6a1a,0xff8a30,0xffa848][i%3]]; }),sg);
  brazier.light=new THREE.PointLight(0xff7a2a,0,2.0,2); brazier.light.position.set(0,.4,-.16); sg.add(brazier.light); OB(sx-.18,sx+.18,sz-.18,sz+.18);
  // charcoal in a small basket with the fire chopsticks, on the floor beside
  { const bg=furn(sx+.32,sz+.02,T+.4), weave=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide,map:ctex(256,64,(g,w,h)=>{ g.fillStyle='#8d6c40'; g.fillRect(0,0,w,h); for(let y=0;y<h;y+=8) for(let x=0;x<w;x+=16){ g.fillStyle=((x/16+y/8)&1)?'#b08c58':'#6a4c28'; g.fillRect(x+1,y+1,14,6); } },{rep:[2,1]})}); TW.put(TW.turn([[0,.004],[.075,.004,1],[.09,.03],[.1,.085],[.102,.09,1],[.096,.088]],32),weave,bg); const R=rnd(9), L=[]; for(let i=0;i<16;i++){ const c=new THREE.CylinderGeometry(.011+R()*.006,.011+R()*.006,.05+R()*.03,7); L.push(TW.moved(c,(R()-.5)*.11,.06+R()*.03,(R()-.5)*.11,R()*3,R()*3,R()*3)); } TW.one(L,new THREE.MeshStandardMaterial({color:0x1c1917,roughness:.95}),bg); TW.one([TW.pipe([[.05,.08,.02],[.1,.13,.05],[.15,.18,.08]],[.0025,.0035],8,6),TW.pipe([[.06,.08,.0],[.11,.13,.035],[.155,.183,.066]],[.0025,.0035],8,6)],TW.M.brass,bg); }
  // the palm-leaf fan: ribs from the stalk, a bound edge
  { const piv=new THREE.Group(); piv.position.set(.19,.318,.03); sg.add(piv); GF_FAN=piv; const fpick={type:'gffan'}, fg=new THREE.Group(); fg.rotation.set(-1.5,0,-.5); piv.add(fg); fanG=fg;
    const leaf=new THREE.CircleGeometry(.1,40); { const p=leaf.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i); p.setXYZ(i,x*.95,y*1.1,.004*Math.cos(Math.atan2(x,y+.12)*46)*Math.min(1,Math.hypot(x,y+.1)*8)); } leaf.computeVertexNormals(); }
    const lm=new THREE.MeshStandardMaterial({roughness:.9,side:THREE.DoubleSide,map:ctex(256,256,(g,w,h)=>{ g.fillStyle='#c9b27c'; g.fillRect(0,0,w,h); for(let i=0;i<72;i++){ const a=Math.PI*(1.12+.76*i/71); g.strokeStyle=i%2?'rgba(110,84,42,.45)':'rgba(240,224,174,.5)'; g.lineWidth=2; g.beginPath(); g.moveTo(w/2,h*1.04); g.lineTo(w/2+Math.cos(a)*330,h*1.04+Math.sin(a)*330); g.stroke(); } })});
    TW.put(leaf,lm,fg,0,.15,0); TW.one([TW.moved(new THREE.TorusGeometry(.1,.0032,6,40).scale(.95,1.1,1),0,.15,0),TW.pipe([[0,-.05,0],[0,.02,.002],[0,.1,.003]],[.0075,.0065,.003],10,8)],new THREE.MeshStandardMaterial({color:0x6e5434,roughness:.8}),fg); TW.tag(piv,fpick); ZL_DYN.push(piv); }
  // on the table
  const boatAt=[-.045,-.045], potAt=[.105,.12];
  const boat=TW.boat(.104,.034); stand(boat.g,B(boatAt[0],0,boatAt[1])); TW.tag(boat.g,pick); boat.liq.position.y=boat.top+.0014; ZL_DYN.push(boat.liq);
  const dish=TW.tray(.074,.02,TW.M.pewter); stand(dish,B(potAt[0],0,potAt[1])); TW.tag(dish,pick); const pool=TW.liquid(dish,[[.064,.0086],[.068,.0155]],TW.water()); ZL_DYN.push(pool);
  const pot=TW.pot(.043,TW.M.zhuni()); scene.add(pot.g,pot.lid); ZL_DYN.push(pot.g,pot.lid); TW.tag(pot.shell,pick); TW.tag(pot.lidMesh,pick);
  const kettle=TW.sidePot(); scene.add(kettle.g); ZL_DYN.push(kettle.g); TW.tag(kettle.shell,pick);
  const LR=B(.255,.0028,-.03);   // the pot's lid is laid on the bare table: a stand for it looked like a fifth cup (齋主 2026-12-26)
  const caddy=TW.tin(.031,.085,'工夫'); stand(caddy.g,B(.2,0,-.345),T); TW.tag(caddy.g,pick); ZL_DYN.push(caddy.g);
  // 素紙: the plain paper the leaf is weighed on, folded once down the middle so it pours
  const paper=new THREE.Group(); { const q=new THREE.PlaneGeometry(.12,.095,12,10).rotateX(-Math.PI/2), p=q.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), z=p.getZ(i); p.setY(i,.002+Math.abs(z)*.2+Math.max(0,-x)*.05); } q.computeVertexNormals(); const m=TW.put(q,TW.M.paper,paper); m.userData=pick; pickables.push(m); } scene.add(paper); ZL_DYN.push(paper); paper.tip=V(.058,.003,0);
  const paperO={g:paper,tip:V(.058,.003,0)};
  // cups: in the boat until they are served; each has its seat
  const ring=.0465, A0=Math.PI*3/4, cupAt=i=>B(boatAt[0],boat.top+.0008,boatAt[1]).add(V(Math.cos(i*Math.PI/2+A0)*ring,0,Math.sin(i*Math.PI/2+A0)*ring)), o=ZP.gf.stool, SEATD=[[0,o],[-o,0],[0,-o],[o,0]];
  const served=SEATD.map(([x,z])=>V(GX+x*.36,GY,GZ+z*.36)); for(let i=0;i<4;i++){ const c=TW.cup(.031,.036); TW.tag(c,pick); scene.add(c); ZL_DYN.push(c); c.userData.rest=served[i].clone(); GF_CUPS.push(c); }

  const potYaw=T-2.23, kYaw=T-Math.PI/2, paYaw=T-2.6, potRest=at(B(potAt[0],.0084,potAt[1]),potYaw), kRest=at(V(sx,top,sz),T+Math.PI), mouth=B(potAt[0],.0084+.05,potAt[1]), lidDown=at(LR,T+.4), centre=B(boatAt[0],0,boatAt[1]), Q=Math.PI*2;
  const paperRest=at(B(.285,0,-.165),paYaw), tinRest=at(B(.2,0,-.305),T);
  // the kettle over the pot, h above the mouth, its lip going round in small circles
  const kOver=(h,tilt,r=0,w=5)=>el=>over(kettle,mouth.clone().add(V(Math.cos(el*w)*r,0,Math.sin(el*w)*r)),kYaw,tilt,h);
  const kWait=at(B(.17,.2,.4),kYaw);
  const kKeys=[[19.6,kRest],[21.4,kOver(.07,.2),.1],[22,kOver(.07,.62)],[24.6,kOver(.09,.72)],[25.1,kOver(.08,.25)],[26.65,kRest,.1], [47,kRest],[49,kOver(.13,.25),.1],[49.7,kOver(.13,.6)],[51.4,kOver(.27,.72,.006)],[53.8,kOver(.27,.76,.006)],[54.4,kOver(.15,.3)],[55.6,kWait], [60.6,kWait],[61.6,kOver(.09,.3)],[62,kOver(.09,.66,.03,3.4)],[65.4,kOver(.1,.76,.03,3.4)],[65.9,kOver(.1,.3)],[68,kRest,.1]];
  // low over the cups: the lip follows the ring they stand on
  const go=(el,h,tilt,ang,r=ring)=>over(pot,centre.clone().add(V(Math.cos(ang)*r,boat.top+.036,Math.sin(ang)*r)),potYaw,tilt,h,.006);
  const patrol=el=>go(el,.016+.012*ramp(el,76,77),lv(el,[[76.5,.78],[84,1.18]]),(el-76.4)*2.45+A0);
  const dotAt=el=>{ const s=(el-85)/1.55, i=Math.min(3,Math.max(0,Math.floor(s))), k=TEA.ease(clamp((s-i-.74)/.26)); return (i+(i<3?k:0))*Math.PI/2+A0; };
  const roundCups=el=>go(el,.02,lv(el,[[28,.7],[31,1.1]]),(el-28)*2.1+A0);
  const pKeys=[[27.05,potRest],[27.95,roundCups,.04],[31.4,roundCups],[32.6,potRest,.03], [75,potRest],[76.4,patrol,.03],[84.2,patrol],[85,el=>go(el,.03,1.3,dotAt(el),ring*.98)],[91.2,el=>go(el,.03+.004*Math.sin(el*9),1.42,dotAt(el),ring*.98)],[92.6,potRest,.04]];
  const sweep=el=>at(mouth.clone().addScaledVector(TEA.dirOf(kYaw),-.03+.06*ramp(el,56.8,58.6)).add(V(0,.004,0)),potYaw,.14);
  const lKeys=[[19.6,()=>on(pot)],[20.8,lidDown,.05],[25,lidDown],[26.2,()=>on(pot),.05],[33.8,()=>on(pot)],[35,lidDown,.05],[55.6,lidDown],[56.7,sweep,.04],[58.7,sweep],[59.8,()=>on(pot),.012]];
  const paperOver=el=>TEA.lip(paperO,mouth.clone().addScaledVector(TEA.dirOf(paYaw),-.004).add(V(0,.022+.002*Math.sin(el*16)*ramp(el,43,43.4),0)),paYaw,lv(el,[[42.4,.05],[43.4,.5],[46,.95]]));
  // the tin and the paper are on the table only while the leaf is measured out: they come up from the host's lap and go back
  const lap=(z,y=T)=>at(B(GW/2+.09,-.12,z),y), edge=(z,y=T)=>at(B(GW/2+.03,.1,z),y);
  const paKeys=[[36.2,lap(.02,paYaw)],[36.8,edge(.02,paYaw)],[37.4,paperRest],[41.5,paperRest],[42.6,paperOver,.04],[46.4,paperOver],[47.5,edge(-.14,paYaw),.05],[48.2,lap(-.14,paYaw)]];
  const turned=x=>new THREE.Quaternion().setFromEuler(new THREE.Euler(x,0,-.2)).premultiply(TEA.quat(T,0));
  const tKeys=[[35.6,lap(-.3)],[36.3,edge(-.3)],[37.2,tinRest],[38.2,{p:B(.245,.12,-.295),q:turned(-1.95)},.02],[40.4,{p:B(.25,.115,-.285),q:turned(-2.15)}],[41.4,tinRest,.02],[42.4,edge(-.3),.02],[43.1,lap(-.3)]];
  // its lid, held in the other hand meanwhile
  const tinLid=caddy.lid.position.clone(), _iq=new THREE.Quaternion(), lidOn=()=>({p:tinLid.clone().applyQuaternion(caddy.g.quaternion).add(caddy.g.position),q:caddy.g.quaternion.clone()}), aside=at(B(.33,.045,.1),T,.2), tlKeys=[[37.5,lidOn],[38,aside,.03],[40.6,aside],[41.3,lidOn,.03]];
  // rolling: cup i lies in its neighbour's water and turns
  const rolls=i=>[32.45+i*.95,32.45+i*.95+.5], turnQ=new THREE.Quaternion();
  const rollPose=i=>el=>{ const j=(i+1)%4, C=cupAt(j), u=centre.clone().sub(C).setY(0).normalize().applyAxisAngle(V(0,1,0),.9), ax=u.clone().multiplyScalar(Math.sin(1.32)).add(V(0,Math.cos(1.32),0)).normalize(); const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),ax).multiply(turnQ.setFromAxisAngle(V(0,1,0),(el-rolls(i)[0])*11)); return {p:C.add(V(0,.046,0)).addScaledVector(u,-.021),q:q.clone()}; };
  const SV=[96.1,94,95.05,92.95].map(t=>t+.05);   // when each cup is carried to its seat: the guests' first, the host's own last
  const cKeys=[0,1,2,3].map(i=>{ const [a,b]=rolls(i), r=at(cupAt(i)), s=at(served[i]); return [[a-.2,r],[a,rollPose(i),.02],[b,rollPose(i)],[b+.2,r,.02],[SV[i],r],[SV[i]+1.6,s,.05]]; });
  const tilted=(el,i)=>{ const [a]=rolls(i); return el>a-.1; };
  const FX=TEA.loose({sparks:46}), leafR=.02; const potClay=pot.mat.color.clone(); let wasIdle=false;
  const SO={}, soft=(k,v,dt)=>SO[k]=SO[k]==null||dt>.5?v:SO[k]+(v-SO[k])*Math.min(1,dt*2.5), splashOn=(p,k)=>FX.splash(p,k,p.y-.02,.0013);
  const list=[[22.1,24.6,kettle,()=>B(potAt[0],.05,potAt[1]),.0042,'water'],[28.1,31.2,pot,el=>TEA.tipOf(pot).addScaledVector(TEA.dirOf(potYaw),.006).setY(GY+boat.top+.012),.0025,'water'],[49.9,53.8,kettle,el=>mouth.clone().add(V(Math.cos(el*5)*.006,-.008,Math.sin(el*5)*.006)),.0044,'water',2],[62.1,65.4,kettle,el=>mouth.clone().add(V(Math.cos(el*3.4)*.03,.006-.012,Math.sin(el*3.4)*.03)),.0044,'water',2.4],
    [76.7,84.1,pot,el=>TEA.tipOf(pot).addScaledVector(TEA.dirOf(potYaw),.006).setY(GY+boat.top+.012+.016*ramp(el,76,84)),.0024,'tea',.5]];
  const dotY=()=>GY+boat.top+.031; let dripAt=0, prevEl=1e9;
  // the fan, in the world: lying on the stand, and up before the draught hole, beating
  const fanW=new THREE.Group(), fanIn=fanG.quaternion.clone().invert(), fanRest=(()=>{ sg.updateWorldMatrix(true,true); const p=V(0,0,0), q=new THREE.Quaternion(); fanG.getWorldPosition(p); fanG.getWorldQuaternion(q); return {p,q}; })();
  const hole=V(-.95,0,-.3).normalize(), stalk=V(-.12,.62,.78).normalize(), fanAt=el=>{ const on=ramp(el,1,1.5)*(1-ramp(el,7.7,8.2))+ramp(el,10.5,11)*(1-ramp(el,14.5,15)), sw=Math.sin(el*8.5)*on, beat=Math.sin(el*8.5-.7)*.4*on, Y=stalk.clone().negate(), X=Y.clone().cross(hole).normalize(), q=new THREE.Quaternion().setFromAxisAngle(X,beat).multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,X.clone().cross(Y)))); return {p:V(sx,.42,sz).addScaledVector(hole,.215+.035*sw).addScaledVector(stalk,.17),q}; };   // the forearm swings it, and the wrist follows
  const fanKeys=[[.4,fanRest],[1,fanAt,.04],[15.2,fanAt],[16,fanRest,.04]];
  /* ---- 添水, before the fire is lit: whoever brews has come up to the stove (startTea), takes the kettle in the right hand, walks to the urn under the lion and
     stands it on the end of the low cabinet; lid off, two ladles of water, lid on; back round the stove to the host's seat, sits down with it and sets it on the
     stove. t: seconds since it was begun. walk(t,i): where the one from seat i is then (null: seated) ---- */
  const AT_STOVE=[-4.15,19.1], AT_URN=[-3.46,16.42], CT=ZM.cabinet.h+.002, C3=(...L)=>new THREE.CatmullRomCurve3(L.map(([x,z])=>V(x,0,z)),false,'centripetal'), toUrn=C3(AT_STOVE,[-3.55,19.12],[-3.24,18.6],[-3.24,17.5],[-3.4,16.95],AT_URN);
  const HOST=()=>{ const s=SEATS[GF_SEATS[0]], P=seatPlace(s); return {x:P.x,z:P.z,yaw:s.yaw,dip:0,look:null}; }; let back=null;   // between the stool and the stove
  const LEGS=[[1.5,4.7],[17.4,21.6]], DOWN=22, glide=k=>{ k=clamp(k); const a=.16, v=1/(1-a); return k<a?v*k*k/(2*a):k>1-a?1-v*(1-k)*(1-k)/(2*a):v*(k-a/2); };   // starts and stops softly, even between
  const placeAt=t=>{ const H=HOST(); if(!back||back.x!==H.x){ back=C3(AT_URN,[-3.4,16.95],[-3.24,17.5],[-3.24,18.6],[-3.55,19.12],[-4.02,19.17],[-4.25,18.93],[-4.27,18.6],[-4.46,18.5],[H.x,18.5]); back.x=H.x; } return t<LEGS[1][0]?toUrn.getPointAt(glide((t-LEGS[0][0])/(LEGS[0][1]-LEGS[0][0]))):back.getPointAt(glide((t-LEGS[1][0])/(LEGS[1][1]-LEGS[1][0]))); };
  const faceAt=t=>{ const L=LEGS.find(L=>t>L[0]&&t<L[1]); if(!L) return t<=LEGS[0][0]?0:t<LEGS[1][0]?-1.45:HOST().yaw; const a=placeAt(t-.03), b=placeAt(t+.03); return L===LEGS[1]&&b.x<-4.2&&b.z<19.02?HOST().yaw:Math.atan2(a.x-b.x,a.z-b.z); };
  const _hp=V(0,0,0); function walk(t,i){ if(i||t<0||t>DOWN) return null; const p=placeAt(t), low=t>21.65; p.lerp(_hp.set(HOST().x,0,HOST().z),ramp(t,21.65,DOWN));   // half down before the seat takes over
     let a=0, b=0; for(let j=-4;j<=4;j++){ const y=faceAt(t+j*.09), w=5-Math.abs(j); a+=Math.sin(y)*w; b+=Math.cos(y)*w; }
    const stove=1-ramp(t,1.2,1.9), urn=ramp(t,4.2,4.9)*(1-ramp(t,17.2,17.9)); return {x:p.x,z:p.z,yaw:Math.atan2(a,b),low,dip:.3*stove+.06*urn+.45*ramp(t,21.65,DOWN),look:stove>.02?V(sx-.12,.56,sz-.05):urn>.02?V(-3.02,.92,16.33):t<4.7?V(-3.1,0,16.5):t<20?V(sx-.1,0,sz+.25):V(GX,0,GZ),pitch:stove>.02||urn>.02?null:t<21.3?-.44:-.3}; }
  let W=null; const held=(x,y,z)=>()=>{ const c=Math.cos(W.yaw), s=Math.sin(W.yaw); return at(V(W.x+x*c+z*s,y,W.z-x*s+z*c),W.yaw+Math.PI); };
  const carried=held(.19,.9,-.36), inLap=held(.17,.74,-.36), onTop=at(V(-3.03,CT,15.93),2.56), wKeys=[[1.05,kRest],[1.8,carried,.03],[4.6,carried],[5.4,onTop,.04],[16.9,onTop],[17.6,carried,.05],[21.4,carried],[22.1,inLap],[22.35,inLap],[22.85,at(V(-4,.74,18.34),2.5)],[23.3,kRest,.02]];
  const lidOff=at(V(-2.87,CT+.003,15.99),0), lidOn2=()=>({p:V(0,.108,0).applyQuaternion(kettle.g.quaternion).add(kettle.g.position),q:kettle.g.quaternion.clone()}), wlKeys=[[6.3,lidOn2],[7,lidOff,.05],[15.2,lidOff],[16,lidOn2,.05]];
  // the ladle by where its cup is, which way the handle goes, how far that is raised, and how far it is rolled over
  const scoop=(p,yaw,up,roll=0)=>{ const q=yawQ_(yaw).multiply(new THREE.Quaternion().setFromAxisAngle(V(0,0,1),up)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),roll)); return {p:p.clone().sub(V(-.07,-.015,0).applyQuaternion(q)),q}; }, yawQ_=TEA.yawQ, LY=Math.PI+.25, inUrn=(y,up)=>scoop(V(LADLE.x,y,LADLE.z),LY,up);
  const kMouth=()=>V(0,.108,0).applyQuaternion(kettle.g.quaternion).add(kettle.g.position), tipIn=roll=>()=>{ const y=Math.PI+1.287, k=.016*clamp(roll); return scoop(kMouth().add(V(-Math.sin(y)*k,.075,-Math.cos(y)*k)),y,.12,roll); };
  const ladleRest={p:LADLE.g.position.clone(),q:LADLE.g.quaternion.clone()}, dip=(a)=>[[a,inUrn(.88,.35)],[a+.4,inUrn(.728,.72)],[a+.7,inUrn(.728,.62)],[a+1.1,inUrn(.95,.25)],[a+1.65,tipIn(0),.07],[a+1.95,tipIn(1.35)],[a+2.3,tipIn(1.9)],[a+2.5,tipIn(.3)]], SC=[8.2,11.35], dKeys=[[7.75,ladleRest],...SC.flatMap(dip),[14.5,ladleRest,.12]];
  const ladle={g:LADLE.g,tip:V(-.07,.006,.031)}, inLadle=new THREE.Mesh(new THREE.CircleGeometry(.0275,20).rotateX(-Math.PI/2),TW.water()); inLadle.position.set(-.07,-.004,0); inLadle.visible=false; LADLE.g.add(inLadle); ZL_DYN.push(inLadle);
  for(const a of SC) list.push([a+1.85-GF_FETCH,a+2.35-GF_FETCH,ladle,()=>kMouth().add(V(0,-.035,0)),.0052,'water',.6]);
  // who it is that brews: me, or somebody else in the room; nobody (they left, or got up): the kettle stays on the stove
  function brewer(s){ if(s.mine) return GF_SEATS.indexOf(ME.seat); for(const [,o] of others) if(num(o.p&&o.p.gf&&o.p.gf.at)===s.at) return GF_SEATS.indexOf(num(o.p.s,-1)); return -1; }
  function putBack(){ W=null; LADLE.g.position.copy(ladleRest.p); LADLE.g.quaternion.copy(ladleRest.q); inLadle.visible=false; }
  const _wq=new THREE.Quaternion(); function fetching(t,s){ W=brewer(s)?null:walk(t,0)||HOST(); if(!W){ putBack(); return; }
    run(kettle.g,wKeys,t); run(LADLE.g,dKeys,t); inLadle.visible=SC.some(a=>t>a+.6&&t<a+2.1); { const L=kettle.lid; run(L,wlKeys,t); L.position.sub(kettle.g.position).applyQuaternion(_wq.copy(kettle.g.quaternion).invert()); L.quaternion.premultiply(_wq); } }
  // the host's hands: which (0 left, 1 right), from when to when, on what
  const HG=TEA.grips, K=HG.side(kettle), PO=HG.ear(pot,.7), LD=HG.knob(()=>pot.lid,.3*pot.R), CU=GF_CUPS.map(c=>HG.rim(c,.031,.036)), PA=(x,z)=>HG.sheet(()=>paper,x,z);
  const hands=[...[[1,.9,5.5,K],[0,6.1,16.2,HG.sideL(kettle)],[1,6.2,7.05,HG.knob(()=>kettle.lid,.02)],[1,7.7,14.55,HG.shaft(()=>LADLE.g,.235)],[1,15.15,16.05,HG.knob(()=>kettle.lid,.02)],[1,16.7,23.35,K]].map(([h,a,b,o])=>[h,a-GF_FETCH,b-GF_FETCH,o]),
    [1,.4,16,HG.stalk(()=>fanG,-.028)],[1,19.6,26.6,K],[0,19.7,20.8,LD],[0,25,26.2,LD],[1,27.05,32.1,PO],...[0,1,2,3].map(i=>[1,rolls(i)[0]-.2,rolls(i)[1]+.2,CU[i]]),[0,33.8,35,LD],[0,35.75,43,HG.can(()=>caddy.g,.034)],[1,36.4,37.35,PA(-.05,0)],[1,37.55,41.2,HG.knob(()=>caddy.lid,.02)],[1,41.6,46.35,PA(-.05,0)],[0,46.55,48.1,PA(-.035,-.034)],[1,47,67.95,K],[0,55.7,59.8,LD],[1,75,92.6,PO],...[3,1,2,0].map((c,n)=>[n%2?0:1,SV[c],SV[c]+1.6,CU[c]])];
  // the rolling of the cups and the leaf are watched closely, so they go slower than the rest: seconds since it was begun → the second in the lists here
  const PACE=[[0,0],[32,32],[35.2,34.2],[38.3,36.2],[52,48]], pace=(a,b)=>t=>{ for(let i=1;i<PACE.length;i++) if(t<PACE[i][a]) return PACE[i-1][b]+(t-PACE[i-1][a])*(PACE[i][b]-PACE[i-1][b])/(PACE[i][a]-PACE[i-1][a]); return t+(b?-1:1)*(GF_SERVE-GF_FETCH-98); }, play0=pace(0,1), real0=pace(1,0), play=t=>play0(t-GF_FETCH), real=x=>real0(x)+GF_FETCH;   // the lists count from the lighting of the fire: what is before it is below 0
  const S={field:'gf',serve:GF_SERVE,again:[[97.8,92.9,4.9],[19.4,26.7,7.3],[72.2,98,25.8]],out:75,seats:GF_SEATS,hosts:[0,1,2,3],mine:()=>myGF,begin:v=>{ myGF=v; },focus:B(.03,.04,.03),lean:[.25,.2],c:V(GX,.7,GZ),cup:i=>GF_CUPS[i],hands,play,look:(el,si)=>si===GF_SEATS[0]&&el<19.4?V(sx-.2,.5,sz-.06):null,
    pre:'fetch',walk,from:AT_STOVE,steps:[-GF_FETCH,0,9,19.5,27,32,36.2,47.5,55.6,60.6,66.5,75,84.8,92.6,98].map(t=>real(t)),
    cues:[[5.35,()=>clink(.5)],[6.98,()=>clink(.6)],[8.6,()=>noiseBurst(.35,900,1.2,.06)],[10.05,()=>pour(.7)],[11.75,()=>noiseBurst(.35,900,1.2,.06)],[13.2,()=>pour(.7)],[16,()=>clink(.6)],[23.3,()=>clink()]].map(([t,f])=>[t-GF_FETCH,f]).concat([[.2,()=>crackle(5)],[9.5,()=>boil(10,0,.6)],[14,()=>crackle(2)],[16.5,()=>boil(4,0,1)],[20.8,()=>clink()],[22.1,()=>pour(2.6)],[26.1,()=>clink()],[28.1,()=>pour(3.1)],...[0,1,2,3].flatMap(i=>[[rolls(i)[0],()=>{ clink(.8); noiseBurst(.9,2800,3,.02); }],[rolls(i)[1]+.15,()=>clink(.6)]]),[35,()=>clink()],[38.4,()=>noiseBurst(1.6,4200,1.2,.03)],[43.2,()=>noiseBurst(2.6,3800,1.1,.035)],[49.9,()=>pour(4)],[56.8,()=>noiseBurst(1.7,2300,5,.03)],[59.8,()=>clink()],[62.1,()=>pour(3.4)],[76.7,()=>{ noiseBurst(7.4,1900,1.6,.035); }],...[0,1,2,3].map(i=>[SV[i]+1.55,()=>clink(.7)])]).map(([t,f])=>[real(t),f]),
    tick(el,on_,s,dt,near){ const t=performance.now()/1000, ag=!!s&&s.n>1, cold=!ag&&el<48; FAN.held=on_&&el>.3&&el<16.2;
      // the fire: slow to catch, hot while the pot is on the table, then dying down
      const glow=on_?clamp(el/8)*(el<TEA_LAST-120?1:Math.max(0,(TEA_LAST-el)/120)):0, heat=Math.min(1.5,glow+FAN.boost*.8);
      emberGF.emissiveIntensity=heat*(1.5+.35*Math.sin(t*7)+.2*Math.sin(t*13)); brazier.light.intensity=heat*1.5*(.9+.1*Math.sin(t*11)); if(!near) return; fire(clamp(heat*.8*(on_&&el<70?1:.35)),t);
      if(on_&&((el>1&&el<8.2)||(el>10.5&&el<15))){ FAN.boost=Math.max(FAN.boost,.55); }
      FX.sparks(V(sx,.44,sz),on_?(el<0?0:el<9?16*Math.min(1,el/2):el<20?6:.6)+FAN.boost*10:FAN.boost*8,dt);
      if(on_&&el>0&&el<7) FX.steam('smoke',V(sx,.5,sz),{rate:5*(1-el/7),size:.07,rise:.2,life:1.8,op:.18},dt);
      if(!on_){ if(!wasIdle){ wasIdle=true; el=0; } else { FX.tick(dt); return; } } else wasIdle=false;
      run(kettle.g,kKeys,el); run(pot.g,pKeys,el); run(pot.lid,lKeys,el); run(paper,paKeys,el); run(caddy.g,tKeys,el); paper.visible=on_&&el>36.2&&el<48.2; caddy.g.visible=on_&&el>35.6&&el<43.1; { const L=caddy.lid; if(el>37.5&&el<41.3){ run(L,tlKeys,el); caddy.g.updateMatrixWorld(); L.position.copy(caddy.g.worldToLocal(L.position)); L.quaternion.premultiply(_iq.copy(caddy.g.quaternion).invert()); } else { L.position.copy(tinLid); L.quaternion.identity(); } } GF_CUPS.forEach((c,i)=>run(c,cKeys[i],el));
      if(on_&&el<.5&&!ag) fetching(el+GF_FETCH,s); else if(W) putBack();
      if(FAN.held){ run(fanW,fanKeys,el); sg.updateWorldMatrix(true,false); GF_FAN.position.copy(sg.worldToLocal(fanW.position)); sg.getWorldQuaternion(_iq).invert(); GF_FAN.quaternion.copy(_iq.multiply(fanW.quaternion)).multiply(fanIn); }
      const hx=teaHue(s);
      // boiling: the lid chatters, steam from the lip and from under the lid
      const boilK=on_?ramp(el,9,17)*(el>98?Math.max(.12,1-(el-98)/240):1):0, chat=boilK>.8&&el<75?1:0; if(el>=0||!W){ kettle.lid.position.set(0,.108+chat*.0016*Math.abs(Math.sin(t*31)),0); kettle.lid.rotation.set(chat*.035*Math.sin(t*27),0,chat*.04*Math.sin(t*37)); }
      if(boilK>.02){ FX.steam('k',TEA.tipOf(kettle),{rate:3+13*boilK,size:.03+.035*boilK,rise:.14+.12*boilK,life:1.7,op:.5*boilK},dt); if(chat) FX.steam('kl',kettle.g.position.clone().add(V(0,.112,0)),{rate:6,size:.045,rise:.12,op:.25,spread:.03},dt); }
      TEA.pours(FX,on_&&(el>0||W)?list:[],el,dt,hx);
      // how full
      const w=TEA.lv, inPot=w(el,[[22.2,0],[24.8,1],[28,1],[31.3,0],[50,0],[53,1.02],[76.7,1],[84.2,.12],[91,0]]); pot.liq.userData.set(on_?inPot:0); pot.liq.material.color.setHex(cold?0xcfe0e0:hx); pot.liq.material.opacity=cold?.55:.92; pot.bed.visible=on_&&(ag||el>45.2); pot.bed.scale.y=w(ag?60:el,[[45,.5],[50,.7],[60,1.5]]); pot.bed.position.y=w(ag?60:el,[[45,.62],[51,.72]]);
      const wet=soft('wet',on_?Math.max(w(el,[[22.6,0],[24.6,.45],[36,.15],[50,.15],[53,.7],[62,.7],[63.5,1],[70,1],[110,.25],[300,0]]),0):0,dt); pot.mat.roughness=.5-.36*wet; pot.mat.color.copy(potClay).multiplyScalar(1-.26*wet);
      pool.userData.set(soft('pool',on_?w(el,[[23,0],[25,.25],[50,.25],[53,.45],[62,.45],[65.5,1],[90,.8],[400,.0]]):0,dt)); { const f=soft('boat',on_?w(ag&&el<30?76:el,[[28.3,0],[31,1],[37,1],[76,.4],[84,.8],[200,0]]):0,dt); boat.liq.visible=f>.02; boat.liq.material.opacity=.42*f; }
      GF_CUPS.forEach((c,i)=>{ const T=c.userData.tea, wash=el<60, k=wash?w(el,[[28.2,0],[31.2,.82]])*(tilted(el,i)?0:1):w(el,[[76.8,0],[84.1,.8],[85+i*1.55,.8],[86.3+i*1.55,.9]]); T.userData.set(on_&&!s.back?k:0); T.material.color.setHex(wash?0xd4e4e4:hx); T.material.opacity=wash?.5:.93; });
      if(on_) for(let i=0;i<4;i++){ const [a]=rolls(i); if(el>a-.1&&prevEl<=a-.1&&el-prevEl<1) splashOn(cupAt(i).add(V(0,.03,0)),9); }
      // the leaf: tin to paper, paper to pot
      if(on_&&el>38.2&&el<47){ FX.leaves.wear(TEAS[s.t][0]); const tinLip=caddy.g.localToWorld(V(0,.066,0)); FX.leaves.lay((l,P)=>{ const t0=38.5+l.t*1.9, t1=43.3+l.t*2.6; if(el<t0) return false; const f=.34;
        P.set(-.012+Math.cos(l.a)*l.u*.034,.0035+(1-l.u)*.007*l.h+Math.abs(Math.sin(l.a)*l.u*.022)*.2,Math.sin(l.a)*l.u*.022); if(el>t1-.5) P.x+=(.058-P.x)*Math.min(1,(el-t1+.5)/.5); paper.localToWorld(P);
        if(el<t0+f){ const k=(el-t0)/f; P.lerpVectors(V(tinLip.x+Math.cos(l.a)*.012,tinLip.y,tinLip.z+Math.sin(l.a)*.012),P,k); P.y+=.05*k*(1-k)*2; return k*5; }
        if(el>t1){ const k=(el-t1)/.24; if(k>1) return false; P.x+=(mouth.x+Math.cos(l.a)*l.u*.014-P.x)*k; P.z+=(mouth.z+Math.sin(l.a)*l.u*.014-P.z)*k; P.y-=(P.y-mouth.y+.02)*k*k; return k*6; } return 0; }); } else FX.leaves.hide();
      { const k=on_?ramp(el,50.4,53.6):0; FX.foam(mouth.clone().add(V(0,-.0052+.0022*k,0)),.0218,el>59.6?0:k,ramp(el,56.9,58.6),TEA.dirOf(kYaw)); if(el>57&&el<58.6&&Math.random()<dt*22){ const p=mouth.clone().addScaledVector(TEA.dirOf(kYaw),.026); FX.drop(p,-.05+Math.random()*.02,-.02,-.05,.0016,GY+.012); } }
      // water running off the pot, and what steams
      if((el>62.3&&el<69)||(el>51.8&&el<54.5)) if(Math.random()<dt*(el<66?34:7)){ const a=Math.random()*Q, r=.043; FX.drop(mouth.clone().add(V(Math.cos(a)*r,-.026,Math.sin(a)*r)),Math.cos(a)*.02,-.05,Math.sin(a)*.02,.0013+Math.random()*.0008,GY+.012); }
      if(on_){ const open=(el>22.4&&el<25.6)||(el>50&&el<59.4), hot=el>61.8&&el<72; if(open) FX.steam('p',mouth,{rate:15,size:.055,rise:.17,op:.42,spread:.012},dt); if(hot) FX.steam('ph',mouth.clone().add(V(0,-.015,0)),{rate:26*(1-ramp(el,66,72)*.8),size:.075,rise:.16,op:.44,spread:.04},dt); else if(el>59&&el<240) FX.steam('ps',TEA.tipOf(pot),{rate:4*(1-ramp(el,98,240)),size:.028,rise:.11,op:.26},dt);
        if(el>28.6&&el<37) FX.steam('cw',centre.clone().add(V(0,.06,0)),{rate:11,size:.055,rise:.13,op:.3,spread:.045},dt); if(el>77&&el<900) GF_CUPS.forEach((c,i)=>{ if(c.userData.tea.visible) FX.steam('c'+i,c.position.clone().add(V(0,.033,0)),{rate:4.2*(1-ramp(el,98,900)),size:.03,rise:.09,op:.32,life:1.9,spread:.01},dt); }); }
      // the last drops, one cup after another
      if(el>85.2&&el<91.1&&(dripAt-=dt)<=0){ const m=((el-85)/1.55)%1; if(m<.72){ dripAt=.17+Math.random()*.12; const p=TEA.tipOf(pot); FX.dripTea(p,dotY()); } }
      prevEl=el; FX.tick(dt); FX.teaDrops(dt,hx,(x,y,z)=>{ FX.ring(V(x,y,z),.024); if(near<4) noiseBurst(.03,1500+Math.random()*900,14,.05); });
    } };
  // drops of tea keep their colour, so they are counted apart from the water
  { const N=16, m=TW.tea(), im=TEA.D(new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),m,N)), L=[], M4=new THREE.Matrix4(), Z0=new THREE.Matrix4().makeScale(0,0,0); for(let i=0;i<N;i++){ L.push({l:0}); im.setMatrixAt(i,Z0); } scene.add(im); let n=0; FX.dripTea=(p,f)=>{ const d=L[n++%N]; d.x=p.x; d.y=p.y; d.z=p.z; d.v=0; d.f=f; d.l=1; };
    FX.teaDrops=(dt,hx,land)=>{ m.color.setHex(hx); let any=false; L.forEach((d,i)=>{ if(!d.l) return; any=true; d.v+=9.8*dt; d.y-=d.v*dt; if(d.y<=d.f){ d.l=0; im.setMatrixAt(i,Z0); land(d.x,d.f,d.z); } else im.setMatrixAt(i,M4.makeScale(.0019,.0026,.0019).setPosition(d.x,d.y,d.z)); }); if(any) im.instanceMatrix.needsUpdate=true; }; }
  TEA_SETS.push(S); S.tick(0,false,null,.016,1); }

/* ================= 當代茶席 ================= */
var MD_FX={cupG:[]};
{ const {V,at,over,on,run,lv,ramp,clamp}=TEA, MT=ZP.modern, TY=MT.h+.0045, B=(x,y,z)=>V(MT.cx+x,TY+y,MT.cz+z), pick={type:'modern'}, stand=(o,p,yaw=0)=>{ o.position.copy(p); o.rotation.y=yaw; scene.add(o); return o; };
  // the runner: split bamboo, bound at the ends
  { const m=new THREE.MeshStandardMaterial({roughness:.85,map:ctex(1024,256,(g,w,h)=>{ const R=rnd(6); for(let y=0;y<h;y+=4){ const v=R(); g.fillStyle=`rgb(${96+v*30|0},${80+v*26|0},${58+v*20|0})`; g.fillRect(0,y,w,4); g.fillStyle='rgba(20,12,6,.45)'; g.fillRect(0,y,w,1); } for(let x=40;x<w;x+=118){ g.fillStyle='rgba(40,28,18,.55)'; g.fillRect(x,0,3,h); } g.fillStyle='#3a2a1e'; g.fillRect(0,0,16,h); g.fillRect(w-16,0,16,h); })}); const r=TW.put(TW.moved(new THREE.BoxGeometry(1.52,.004,.42),0,0,0),m,scene,MT.cx-.06,MT.h+.002,MT.cz+.075); r.userData=pick; pickables.push(r); }
  const stoneTray=TW.tray(.1,.022,TW.M.stone); stand(stoneTray,B(0,0,.14)); TW.tag(stoneTray,pick); const pool=TW.liquid(stoneTray,[[.086,.0095],[.092,.015]],TW.water()); ZL_DYN.push(pool);
  const pot=TW.pot(.049,TW.M.zisha()); scene.add(pot.g,pot.lid); ZL_DYN.push(pot.g,pot.lid); TW.tag(pot.shell,pick); TW.tag(pot.lidMesh,pick);
  const gd=TW.pitcher(true,.037,.082); scene.add(gd.g); ZL_DYN.push(gd.g); TW.tag(gd.g,pick);
  stand(TW.coaster(.046),B(-.215,0,.1));
  const LR=B(.13,.0205,.235); stand(TW.rest(.024,TW.M.celadon),LR.clone().setY(TY));
  // the spirit lamp and its stand
  const bx=.5, bz=.09, lampG=new THREE.Group(); stand(lampG,B(bx,0,bz)); { const gl=TW.put(TW.turn([[0,.001],[.04,.001,1],[.045,.004],[.049,.022],[.043,.043],[.022,.054],[.014,.058,1],[.014,.064]],36),TW.M.glass,lampG); gl.renderOrder=2; const f=TW.put(TW.turn([[0,.003],[.041,.004],[.0465,.02],[.045,.03,1],[0,.03]],32),new THREE.MeshStandardMaterial({color:0x9ccbe2,transparent:true,opacity:.42,roughness:.08,envMap:TW.env,depthWrite:false}),lampG); f.renderOrder=1;
    TW.one([TW.moved(new THREE.CylinderGeometry(.0165,.0165,.009,24),0,.066,0),TW.moved(new THREE.CylinderGeometry(.007,.0085,.008,16),0,.074,0),TW.moved(new THREE.TorusGeometry(.072,.0036,8,44),0,.148,0,Math.PI/2),TW.moved(new THREE.TorusGeometry(.076,.0028,8,44),0,.012,0,Math.PI/2),...[0,1,2,3].flatMap(i=>{ const a=i*Math.PI/2+.6, c=Math.cos(a), n=Math.sin(a); return [TW.pipe([[c*.074,.148,n*.074],[c*.08,.08,n*.08],[c*.076,.012,n*.076],[c*.082,.001,n*.082]],[.003,.003,.003,.0036],16,8),TW.pipe([[c*.071,.148,n*.071],[c*.055,.149,n*.055]],[.0028,.0022],5,6)]; })],TW.M.brass,lampG); TW.put(new THREE.CylinderGeometry(.0042,.0042,.014,12),new THREE.MeshStandardMaterial({color:0xe8e0cc,roughness:1}),lampG,0,.082,0); TW.tag(lampG,pick); }
  const fire=TEA.flames([[0,.083,0,.026,.058,0x3a6cff],[0,.086,0,.017,.05,0xff9a3c],[.002,.084,.001,.02,.04,0x7aa0ff]],lampG);
  const kettle=TW.glassKettle(); scene.add(kettle.g); ZL_DYN.push(kettle.g); TW.tag(kettle.shell,pick);
  // bubbles: first few and tiny on the bottom, then strings of them, then the whole kettle turning over
  const BN=90, bub=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.05,transparent:true,opacity:.62,envMap:TW.env,envMapIntensity:1.4,depthWrite:false}),BN); bub.frustumCulled=false; bub.renderOrder=2; kettle.g.add(bub); const BR=rnd(44), BL=[]; for(let i=0;i<BN;i++) BL.push({a:BR()*7,r:Math.sqrt(BR()),p:BR(),s:.6+BR()*.8,k:i/BN}); const bm=new THREE.Matrix4();
  const bubbles=(k,t)=>{ bub.visible=k>.01; if(!bub.visible) return; BL.forEach((b,i)=>{ const live=b.k<.25+.75*k; const v=.35+1.15*k, ph=(t*v*(.7+b.s*.4)+b.p)%1, stay=k<.45&&b.k>.12, y=kettle.floor+(stay?0:Math.pow(ph,1.25))*(kettle.top-kettle.floor), s=(stay?.0009+.0008*ph:.0011+.0034*k*ph)*b.s, R=(.018+.034*b.r)*(1+.28*Math.sin(ph*Math.PI)); bm.makeScale(s,s*(1-.25*ph*k),s).setPosition(Math.cos(b.a+ph*1.4*k)*R,y,Math.sin(b.a+ph*1.4*k)*R); if(!live) bm.makeScale(0,0,0); bub.setMatrixAt(i,bm); }); bub.instanceMatrix.needsUpdate=true; };
  // 水盂、茶荷、茶筒、茶倉、茶巾、一枝小花
  const slop=TW.bowl(.066,.056,TW.M.stone); stand(slop,B(-.4,0,-.02)); TW.tag(slop,pick); const slopQ=slop.userData.liq; ZL_DYN.push(slopQ);
  const he=TW.heDish(.105); scene.add(he); ZL_DYN.push(he); he.userData=pick; pickables.push(he); const heO={g:he,tip:V(.05,.012,0)};
  const stick=TW.needle(.15); scene.add(stick); ZL_DYN.push(stick);
  { const tube=new THREE.Group(); TW.put(TW.turn([[0,0],[.027,0,1],[.028,.004],[.0265,.1,1],[.0225,.1,1],[.022,.007,1],[0,.006]],30),TW.M.wood,tube); const sc=TW.scoop(.15,.011); sc.position.set(-.006,.09,.002); sc.rotation.z=Math.PI/2-.08; tube.add(sc); const tw=TW.put(TW.pipe([[.008,.01,.006],[.01,.1,.009],[.016,.165,.012]],[.0022,.0022,.0032],10,8),TW.M.bamboo,tube); stand(tube,B(-.56,0,.17)); TW.tag(tube,pick); }
  { const c=TW.tin(.036,.1,null,TW.M.celadon); stand(c.g,B(-.62,0,.03)); TW.tag(c.g,pick); }
  stand(TW.towel(.13,.085),B(-.2,0,.275),.05);
  { const fl=new THREE.Group(); TW.put(TW.turn([[0,0],[.018,0,1],[.02,.004],[.031,.03],[.024,.056],[.0085,.078],[.0075,.1],[.0105,.106,1],[.0085,.106]],32),TW.M.stone,fl); TW.one([TW.pipe([[0,.09,0],[.008,.17,.004],[-.014,.24,.01],[-.05,.285,.014]],[.0022,.0018,.0012],18,6),TW.pipe([[0,.185,.005],[.03,.225,.0],[.046,.25,-.006]],[.0014,.0009],10,6)],new THREE.MeshStandardMaterial({color:0x4a3524,roughness:.9}),fl); const lm=new THREE.MeshStandardMaterial({color:0x4d6b36,roughness:.55,side:THREE.DoubleSide}), pm=new THREE.MeshStandardMaterial({color:0xf3ece0,roughness:.6}); const ls=[]; for(const [x,y,z,r] of [[.01,.17,.004,.4],[-.006,.215,.008,2.6],[.034,.232,-.002,-.5],[-.03,.262,.012,3.4]]){ const q=new THREE.SphereGeometry(.013,10,6); q.scale(1.7,.12,.7); ls.push(TW.moved(q,x+Math.cos(r)*.016,y+.004,z-Math.sin(r)*.016,0,r,.3)); } TW.one(ls,lm,fl); const ps=[]; for(let i=0;i<5;i++){ const a=i/5*Math.PI*2, q=new THREE.SphereGeometry(.0085,10,7); q.scale(1,.5,.8); ps.push(TW.moved(q,-.052+Math.cos(a)*.008,.289,.014+Math.sin(a)*.008,0,-a,.35)); } TW.one(ps,pm,fl); stand(fl,B(-.75,0,.05)); }
  // cups: in a row before the pot while they are warmed, then on their saucers in front of each seat
  const row=i=>B(-.11+i*.085,0,-.055), served=[[.17,.3],[-.6,-.23],[0,-.24],[.6,-.23]].map(([x,z])=>B(x,.0062,z)); for(let i=0;i<4;i++){ const k=TW.coaster(.041); stand(k,served[i].clone().setY(TY)); const c=TW.cup(.0325,.043,i?TW.M.celadon:TW.M.blueCup); TW.tag(c,pick); scene.add(c); ZL_DYN.push(c); c.userData.rest=served[i].clone(); MD_FX.cupG.push(c); }

  const PI=Math.PI, potRest=at(B(0,.0096,.14),PI), mouth=B(0,.0096+.057,.14), kRest=at(B(bx,.1515,bz),PI), gRest=at(B(-.215,.006,.1),0), gTop=B(-.215,.006+.066,.1), lidDown=at(LR,.5), heRest=at(B(.25,0,.225),PI*.88), stRest={p:B(.235,.008,.297),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(0,.1,-PI/2))};
  const kOver=(h,tilt,r=0,w=4)=>el=>over(kettle,mouth.clone().add(V(Math.cos(el*w)*r,0,Math.sin(el*w)*r)),PI,tilt,h);
  const kKeys=[[15.6,kRest],[17.6,kOver(.07,.15),.08],[18.2,kOver(.07,.5)],[20.4,kOver(.09,.62)],[21,kOver(.08,.2)],[23,kRest,.06],[44.9,kRest],[46.1,kOver(.08,.15),.08],[46.6,kOver(.08,.55)],[48,kOver(.1,.66)],[48.5,kOver(.12,.2)],[49.4,kRest,.06],[53.9,kRest],[55,kOver(.12,.15),.08],[55.5,kOver(.14,.58,.008)],[58.4,kOver(.18,.72,.008)],[59,kOver(.12,.2)],[61,kRest,.06]];
  const toG=(a,b)=>el=>over(pot,gTop,PI,lv(el,a),b,.008), sl=B(-.4,.05,-.02), sYaw=PI*.92;
  const toS=el=>over(pot,sl,sYaw,lv(el,[[50.6,.7],[53,1.3]]),.05,.014);
  const g1=toG([[24.4,.75],[26.6,1.3]],.04), g2=toG([[68,.72],[72.6,1.4]],.034);
  const pKeys=[[23,potRest],[24.2,g1,.05],[26.7,g1],[28,potRest,.03],[49.5,potRest],[50.5,toS,.05],[52.9,toS],[53.56,potRest,.05],[66.6,potRest],[67.9,g2,.05],[73,g2],[74.4,potRest,.03]];
  const lKeys=[[15.2,()=>on(pot)],[16.4,lidDown,.05],[21.4,lidDown],[22.6,()=>on(pot),.05],[37.3,()=>on(pot)],[38.2,lidDown,.05],[48.2,lidDown],[49.1,()=>on(pot),.05],[53.6,()=>on(pot)],[54.5,lidDown,.05],[59.2,lidDown],[60.3,()=>on(pot),.05]];
  const share=(t0,d)=>el=>{ const s=clamp((el-t0)/d*4/4)*4, i=Math.min(3,Math.floor(s)), k=TEA.ease(clamp((s-i-.72)/.28)), c=row(Math.min(3,i+(i<3?k:0))); return over(gd,c.add(V(0,.04,0)),0,lv(el,[[t0,.78],[t0+d,1.35]]),.024,.008); };
  const sh1=share(28.6,3.6), sh2=share(75.6,6.4), gKeys=[[27.6,gRest],[28.6,sh1,.05],[32.2,sh1],[33.3,gRest,.05],[74.6,gRest],[75.6,sh2,.05],[82,sh2],[83.2,gRest,.05]];
  const flowing=(t0,d)=>el=>{ const s=(el-t0)/d*4; return s>=0&&s<4&&(s%1<.7); };
  const heOver=el=>TEA.lip(heO,mouth.clone().add(V(.014,.018,.004)),PI*.94,lv(el,[[40.2,.1],[41.4,.38],[44,.62]])), hKeys=[[38,heRest],[39.4,at(B(.12,.17,.2),PI*.94,.12),.02],[40.2,heOver],[44,heOver],[44.8,heRest,.04]];
  const ST=V(-.3,.75,.55).normalize(), stPush=el=>{ const k=(el*1.7)%1, p=he.localToWorld(V(-.02+.05*k,.016+.012*Math.max(0,Math.sin(k*PI*2+PI)),0)); return {p:p.addScaledVector(ST,.142),q:new THREE.Quaternion().setFromUnitVectors(V(0,1,0),ST).multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),PI))}; }, sKeys=[[39.6,stRest],[40.8,stPush,.05],[44,stPush],[45.2,stRest,.05]];
  const SV=[86.1,84.3,85.2,83.4], dump=i=>33.4+i*.8, spill=i=>{ const q=TEA.quat(PI*(1-i*.02),1.95); return {p:B(-.33,.105,-.03),q}; };
  const cKeys=[0,1,2,3].map(i=>{ const a=dump(i), r=at(row(i)); return [[a,r],[a+.6,at(B(-.32,.1,-.035),PI,.3),.03],[a+.85,spill(i)],[a+1.1,spill(i)],[a+1.55,r,.04],[SV[i],r],[SV[i]+1.6,at(served[i]),.05]]; });
  const FX=TEA.loose({}), clay=pot.mat.color.clone(); let wasIdle=false, prevEl=1e9;
  const list=[[18.3,20.4,kettle,()=>B(0,.05,.14),.0036,'water'],[24.5,26.6,pot,()=>B(-.215,.02,.1),.0028,'water'],[46.7,48,kettle,()=>B(0,.056,.14),.0038,'water',2],[50.7,52.8,pot,()=>B(-.4,.02,-.02),.003,'tea'],[55.6,58.4,kettle,el=>mouth.clone().add(V(Math.cos(el*4)*.008,-.008,Math.sin(el*4)*.008)),.0036,'water',2],[68.1,72.8,pot,el=>B(-.215,.014+.04*ramp(el,68,72.8),.1),.0028,'tea']];
  const cupPour=(el)=>{ for(const [t0,d,k] of [[28.6,3.6,'water'],[75.6,6.4,'tea']]) if(flowing(t0,d)(el)){ const s=(el-t0)/d*4, i=Math.floor(s), A=TEA.tipOf(gd), C=row(i).setY(TY+.012+.016*(s%1)); FX[k].userData.run(A,C,.0024,0,clamp((s%1)*8),el); if(Math.random()<.12) FX.ring(C,.02); } };
  const HG=TEA.grips, K=HG.bail(kettle,.238), PO=HG.ear(pot,1.1), LD=HG.knob(()=>pot.lid,.3*pot.R), GD=HG.can(()=>gd.g,.04,V(0,-.1,-1),V(1,0,0)), HE=HG.sheet(()=>he,-.04,0), CU=MD_FX.cupG.map(c=>HG.rim(c,.0325,.043));
  const hands=[[0,15.2,16.4,LD],[1,15.6,22.95,K],[0,21.4,22.6,LD],[1,23.1,28,PO],[0,27.6,33.3,GD],...[0,1,2,3].map(i=>[i%2?0:1,dump(i),dump(i)+1.55,CU[i]]),[0,37.3,38.2,LD],[1,38,44.75,HE],[0,39.6,45.2,HG.knob(()=>stick,.05)],[1,44.9,49.3,K],[0,48.2,49.1,LD],[1,49.5,53.5,PO],[0,53.6,54.5,LD],[1,53.9,61,K],[0,59.2,60.3,LD],[1,66.6,74.4,PO],[0,74.6,83.2,GD],...[3,1,2,0].map((c,n)=>[n%2?0:1,SV[c],SV[c]+1.6,CU[c]])];
  const S={field:'md',serve:MD_SERVE,again:[[87.9,83.3,4.6],[53.58,61.2,7.62],[65.6,88,22.4]],out:66.6,seats:MODERN_SEATS,hosts:[3,1,0,2],mine:()=>myMD,begin:v=>{ myMD=v; },focus:B(.02,.05,.06),lean:[.26,.14],c:V(MT.cx,.8,MT.cz),cup:i=>MD_FX.cupG[(i+1)%4],hands,
    steps:[0,5,15.2,23,33,37,44.2,53,61,66.6,74.6,83,MD_SERVE],
    cues:[[1.4,()=>noiseBurst(.35,3000,1.5,.06)],[6,()=>boil(9,0,.55)],[12,()=>boil(4,0,1)],[16.3,()=>clink()],[18.3,()=>pour(2.2)],[22.6,()=>clink()],[24.5,()=>pour(2.1)],...[0,1,2,3].map(i=>[28.7+i*.9,()=>pour(.6)]),...[0,1,2,3].map(i=>[34.2+i*.8,()=>noiseBurst(.35,1100,1.4,.05)]),[38,()=>clink()],[41.2,()=>noiseBurst(2.8,4000,1.1,.03)],[46.7,()=>pour(1.4)],[49.1,()=>clink()],[50.7,()=>pour(2.1)],[54.5,()=>clink(.7)],[55.6,()=>pour(2.9)],[60.3,()=>clink()],[68.1,()=>pour(4.6)],...[0,1,2,3].map(i=>[75.7+i*1.6,()=>pour(1.1)]),...[0,1,2,3].map(i=>[SV[i]+1.55,()=>clink(.7)])],
    tick(el,on_,s,dt,near){ const t=performance.now()/1000; if(!near) return; const lit=on_&&el>1.4&&el<TEA_LAST?1:0; fire(lit*Math.min(1,(el-1.4)/.8),t);
      if(!on_){ if(!wasIdle){ wasIdle=true; el=0; } else { FX.tick(dt); return; } } else wasIdle=false;
      run(kettle.g,kKeys,el); run(pot.g,pKeys,el); run(pot.lid,lKeys,el); run(gd.g,gKeys,el); run(he,hKeys,el); he.updateMatrixWorld(); run(stick,sKeys,el); MD_FX.cupG.forEach((c,i)=>run(c,cKeys[i],el));
      const hx=teaHue(s), k=on_?ramp(el,4,15)*(el>MD_SERVE?Math.max(.18,1-(el-MD_SERVE)/300):1):0; bubbles(kettle.g.position.distanceToSquared(kRest.p)<1e-5?k:k*.4,t); { const c=k>.85&&el<66?1:0; kettle.lid.position.y=.131+c*.0012*Math.abs(Math.sin(t*33)); kettle.lid.rotation.z=c*.03*Math.sin(t*29); }
      if(k>.25) FX.steam('k',TEA.tipOf(kettle),{rate:3+12*k,size:.03+.032*k,rise:.13+.1*k,op:.5*k,life:1.7},dt);
      TEA.pours(FX,on_?list:[],el,dt,hx); if(on_) cupPour(el);
      const inPot=lv(el,[[18.4,0],[20.5,1],[24.4,1],[26.6,0],[46.8,0],[48,1],[50.6,1],[52.8,.04],[55.7,.04],[58,1.02],[68,1],[72.8,.03]]); pot.liq.userData.set(on_?inPot:0); pot.liq.material.color.setHex(el<45?0xcfe0e0:hx); pot.liq.material.opacity=el<45?.55:.9; pot.bed.visible=on_&&el>42.6; pot.bed.scale.y=lv(s&&s.n>1?64:el,[[42,.4],[47,.7],[64,1.5]]);
      const wet=on_?lv(el,[[18.6,0],[20.4,.3],[46.8,.2],[48,.6],[56,.6],[58.4,1],[72,.8],[160,0]]):0; pot.mat.roughness=.52-.34*wet; pot.mat.color.copy(clay).multiplyScalar(1-.24*wet); pool.userData.set(on_?lv(el,[[47,0],[48.2,.3],[56.5,.3],[58.4,.8],[300,0]]):0);
      gd.liq.userData.set(on_?lv(el,[[24.6,0],[26.7,.34],[28.6,.34],[32.2,0],[68.2,0],[72.9,.8],[75.6,.8],[82,.05]]):0); gd.liq.material.color.setHex(el<60?0xd6e8e8:hx); gd.liq.material.opacity=el<60?.4:.8;
      slopQ.userData.set(on_?lv(el,[[34.1,0],[37,.34],[50.8,.34],[52.9,.75]]):0); slopQ.material.color.setHex(on_&&el>51?hx:0xdfeef0); slopQ.material.opacity=on_&&el>51?.7:.5;
      MD_FX.cupG.forEach((c,i)=>{ const T=c.userData.tea, wash=el<60, f=wash?lv(el,[[28.65+i*.9,0],[29.25+i*.9,.75],[dump(i)+.72,.75],[dump(i)+.9,0]]):lv(el,[[75.7+i*1.6,0],[76.75+i*1.6,.88]]); T.userData.set(on_&&!s.back?f:0); T.material.color.setHex(wash?0xd4e4e4:hx); T.material.opacity=wash?.5:.93; });
      if(on_) for(let i=0;i<4;i++){ const a=dump(i)+.78; if(el>a&&el<a+.34){ const A=c0(i); FX.water.userData.run(A,B(-.4,.018,-.02),.0042,clamp((el-a-.2)/.12),clamp((el-a)/.12),el); if(Math.random()<dt*20) FX.splash(B(-.4,.03,-.02),2,TY); } }
      if(on_&&el>=0&&el<44.6&&s){ FX.leaves.wear(TEAS[s.t][0]); FX.leaves.lay((l,P)=>{ const t1=41.3+l.t*2.6; P.set(-.012+Math.cos(l.a)*l.u*.024,.0055+(1-l.u)*.006*l.h,Math.sin(l.a)*l.u*.0085); if(el>t1-.6) P.x+=(.05-P.x)*Math.min(1,(el-t1+.6)/.6); if(el>t1-.6) P.y+=.004*ramp(el,t1-.6,t1); he.localToWorld(P); if(el>t1){ const q=(el-t1)/.22; if(q>1) return false; P.x+=(mouth.x+Math.cos(l.a)*l.u*.014-P.x)*q; P.z+=(mouth.z+Math.sin(l.a)*l.u*.014-P.z)*q; P.y-=(P.y-mouth.y+.02)*q*q; return q*6; } return 0; }); } else FX.leaves.hide();
      FX.foam(mouth.clone().setY(potRest.p.y+pot.lidAt.y-.0015),.024,on_?(el<49?ramp(el,47,48)*.6:el<60?ramp(el,56.4,58.2)*.8:0):0);
      if((el>47.2&&el<49)||(el>57&&el<61)) if(Math.random()<dt*14){ const a=Math.random()*7; FX.drop(mouth.clone().add(V(Math.cos(a)*.047,-.028,Math.sin(a)*.047)),Math.cos(a)*.02,-.04,Math.sin(a)*.02,.0014,TY+.012); }
      if(on_){ if((el>18.6&&el<22)||(el>46.9&&el<48.8)||(el>55.8&&el<59.8)) FX.steam('p',mouth,{rate:14,size:.055,rise:.17,op:.42,spread:.012},dt); else if(el>60&&el<260) FX.steam('ps',TEA.tipOf(pot),{rate:4*(1-ramp(el,90,260)),size:.028,rise:.1,op:.26},dt);
        if((el>25&&el<32)||(el>69&&el<82)) FX.steam('g',gd.g.position.clone().add(V(0,.085,0)),{rate:7,size:.045,rise:.13,op:.32,spread:.014},dt); if((el>51&&el<56)||(el>34.4&&el<39)) FX.steam('s',B(-.4,.05,-.02),{rate:8,size:.055,rise:.12,op:.3,spread:.03},dt);
        if(el<900) MD_FX.cupG.forEach((c,i)=>{ if(c.userData.tea.visible) FX.steam('c'+i,c.position.clone().add(V(0,.04,0)),{rate:4*(1-ramp(el,90,900)),size:.032,rise:.09,op:.32,life:1.9,spread:.011},dt); }); }
      prevEl=el; FX.tick(dt);
    } };
  const c0=i=>{ const c=MD_FX.cupG[i]; return V(.0325,.04,0).applyQuaternion(c.quaternion).add(c.position); };
  TEA_SETS.push(S); S.tick(0,false,null,.016,1); }

/* ================= 囲炉裏：鐵瓶與蓋碗 ================= */
const IRORI_CUPS=[];
{ const {V,at,over,on,run,lv,ramp,clamp}=TEA, PI=Math.PI, pick={type:'irori'}, TR=[-.66,-.645], B=(x,y,z)=>V(IRC.x+TR[0]+x,IY+.0165+y,IRC.z+TR[1]+z), stand=(o,p,yaw=0)=>{ o.position.copy(p); o.rotation.y=yaw; scene.add(o); return o; };
  // a lacquer tray with rounded corners and a low lip
  { const g=new THREE.Group(), rr=(w,d,r)=>{ const s=new THREE.Shape(), a=w/2, b=d/2; s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.quadraticCurveTo(a,-b,a,-b+r); s.lineTo(a,b-r); s.quadraticCurveTo(a,b,a-r,b); s.lineTo(-a+r,b); s.quadraticCurveTo(-a,b,-a,b-r); s.lineTo(-a,-b+r); s.quadraticCurveTo(-a,-b,-a+r,-b); return s; };
    const base=new THREE.ExtrudeGeometry(rr(.47,.35,.03),{depth:.012,bevelEnabled:false,curveSegments:8}); base.rotateX(-PI/2); TW.put(base,TW.M.lacquer,g,0,.002,0); const lipS=rr(.48,.36,.034); lipS.holes.push(rr(.455,.335,.026)); const lipG=new THREE.ExtrudeGeometry(lipS,{depth:.024,bevelEnabled:true,bevelSize:.0015,bevelThickness:.0015,bevelSegments:2,curveSegments:8}); lipG.rotateX(-PI/2); TW.put(lipG,TW.M.lacquer,g,0,.0015,0); stand(g,V(IRC.x+TR[0],IY,IRC.z+TR[1])); TW.tag(g,pick); }
  const gw=TW.gaiwan(); stand(gw.saucer,B(.01,0,.03)); TW.tag(gw.saucer,pick); scene.add(gw.g,gw.lid); ZL_DYN.push(gw.g,gw.lid); TW.tag(gw.g,pick); TW.tag(gw.lid,pick);
  const gd=TW.pitcher(false,.039,.058); scene.add(gd.g); ZL_DYN.push(gd.g); TW.tag(gd.g,pick);
  const slop=TW.bowl(.046,.04,TW.M.stone); stand(slop,B(.165,0,-.105)); TW.tag(slop,pick); const slopQ=slop.userData.liq; ZL_DYN.push(slopQ);
  const caddy=TW.tin(.027,.062,null,TW.M.lacquer); stand(caddy.g,B(.085,0,-.125)); TW.tag(caddy.g,pick);
  const LR=B(.02,.0205,-.075); stand(TW.rest(.021,TW.M.celadon),LR.clone().setY(IY+.0165)); stand(TW.towel(.09,.06),B(.17,0,.125),.04);
  const sc=TW.scoop(.12,.011); scene.add(sc); ZL_DYN.push(sc); const scO={g:sc,tip:V(.058,.004,0)};
  const row=i=>B(-.175,0,-.115+i*.075), served=IRORI_SEATS.map(si=>{ const s=SEATS[si], [fx,fz]=lookY(s.yaw); return V(s.x+fx*.33+fz*.1,IY+.002,s.z+fz*.33-fx*.1); });
  // on the wooden frame of the hearth, within reach of each cushion
  served.forEach((p,i)=>{ const s=SEATS[IRORI_SEATS[i]], [fx,fz]=lookY(s.yaw), half=IRS/2-.06; if(fx) p.x=IRC.x-fx*half; else p.z=IRC.z-fz*half; p.y=IY+.031; }); for(let i=0;i<4;i++){ const c=TW.cup(.033,.04,i%2?TW.M.celadon:TW.M.blueCup); TW.tag(c,pick); scene.add(c); ZL_DYN.push(c); c.userData.rest=served[i].clone(); IRORI_CUPS.push(c); }
  // the iron kettle on its hook
  const kettle=TW.tetsubin(.92); scene.add(kettle.g); ZL_DYN.push(kettle.g); TW.tag(kettle.shell,pick);
  // taken up in the right hand and brought round to the right of the 蓋碗: for the host, turned to the tray, the lip looks to the left (齋主 2026-12-26)
  const kYaw=-1.107, kY=.5-kettle.bailTop-.004, kRest=at(V(IRC.x,IY+kY,IRC.z),0), gwRest=at(B(.01,gw.seat,.03),PI*.0), mouth=B(.01,gw.seat+.058,.03), lidDown=at(LR,.5), gdRest=at(B(.125,0,.03),PI), gdTop=B(.125,.05,.03), scRest=at(B(-.06,0,-.12),.1);
  const fire=TEA.flames([[-.05,-.055,.02,.075,.12,0xff6a1c],[.045,-.055,-.03,.07,.1,0xff7a26],[.01,-.055,.055,.06,.09,0xff9038],[-.02,-.05,-.05,.05,.08,0xffa850]],irori.g);
  const kOver=(h,tilt,r=0,w=3.2)=>el=>over(kettle,mouth.clone().add(V(Math.cos(el*w)*r,0,Math.sin(el*w)*r)),kYaw,tilt,h);
  const kKeys=[[6.4,kRest],[7,at(V(IRC.x,IY+kY+.03,IRC.z),0)],[9.2,kOver(.09,.1),.16],[9.8,kOver(.09,.42)],[12,kOver(.11,.55)],[12.3,kOver(.1,.1)],[13.65,kRest,.16],[32.75,kRest],[34,kOver(.11,.1),.16],[34.4,kOver(.12,.42,.024)],[38.4,kOver(.16,.58,.024)],[39,kOver(.12,.1)],[41.6,kRest,.16]];
  const tip1=el=>over(gw,gdTop,0,lv(el,[[14.4,.75],[16.2,1.45]]),.03,.006), tip2=el=>over(gw,gdTop,0,lv(el,[[53,.7],[57.6,1.45]]),.028,.006), gwKeys=[[14.05,gwRest],[14.55,tip1,.04],[16.3,tip1],[17.6,gwRest,.03],[51.6,gwRest],[52.8,tip2,.04],[57.8,tip2],[59.2,gwRest,.03]];
  const ajar=()=>{ const o=on(gw); return {p:o.p.clone().add(V(-.007,.0035,0).applyQuaternion(gw.g.quaternion)),q:gw.g.quaternion.clone().multiply(TEA.quat(0,-.12))}; };
  const sweep=el=>at(mouth.clone().add(V(-.018+.036*(.5+.5*Math.sin(el*3.4)),.0035,.004*Math.sin(el*1.7))),0,.34);
  const lKeys=[[4.4,()=>on(gw)],[5.7,lidDown,.05],[39.6,lidDown],[40.6,sweep,.04],[43.6,sweep],[44.8,()=>on(gw),.02],[46.8,()=>on(gw)],[47.8,at(B(.0,.13,.05),0,.9),.02],[49.6,at(B(.0,.135,.05),0,1.05)],[50.8,()=>on(gw),.02],[51.8,ajar],[59.2,ajar],[60,()=>on(gw)]];
  const share=(t0,d)=>el=>{ const s=clamp((el-t0)/d)*4, i=Math.min(3,Math.floor(s)), k=TEA.ease(clamp((s-i-.72)/.28)); return over(gd,row(i+(i<3?k:0)).add(V(0,.038,0)),PI,lv(el,[[t0,.72],[t0+d,1.35]]),.022,.008); }, sh1=share(18.8,3), sh2=share(61.2,5.6);
  const gdKeys=[[17.8,gdRest],[18.8,sh1,.05],[21.8,sh1],[22.8,gdRest,.05],[60.2,gdRest],[61.2,sh2,.05],[66.8,sh2],[68,gdRest,.05]];
  const give=i=>68.4+i*1.6, dump=i=>22.9+i*1.2, sB=B(.165,.02,-.105), cKeys=[0,1,2,3].map(i=>{ const a=dump(i), r=at(row(i)), u=at(B(.105,.075,-.09),0,.3), v={p:B(.108,.085,-.092),q:TEA.quat(0,1.95)}; return [[a,r],[a+.45,u,.06],[a+.65,v],[a+.88,v],[a+1.12,r,.06],[give(i),r],[give(i)+.45,at(row(i).add(V(0,.11,0)))],[give(i)+1.2,at(served[i]),.04]]; });
  const scOver=el=>TEA.lip(scO,mouth.clone().add(V(-.01,.02,0)),-.1,lv(el,[[28.4,.02],[29.2,.4],[31.4,.8]])), scKeys=[[27.7,scRest],[28.6,scOver,.05],[31.5,scOver],[32.2,scRest,.05]];
  const FX=TEA.loose({sparks:40}); let wasIdle=false;
  const list=[[9.9,12,kettle,()=>B(.01,gw.seat+.03,.03),.0046,'water'],[14.6,16.2,gw,()=>B(.125,.012,.03),.003,'water'],[34.5,38.4,kettle,el=>mouth.clone().add(V(Math.cos(el*3.2)*.024,-.012,Math.sin(el*3.2)*.024)),.0044,'water',1.6],[53.1,57.6,gw,el=>B(.125,.01+.03*ramp(el,53,57.6),.03),.0028,'tea']];
  const HG=TEA.grips, K=HG.bail(kettle,.268), LD=HG.knob(()=>gw.lid,.024), GW_=HG.bowl(gw.g), GD=HG.can(()=>gd.g,.028,V(0,-.1,-1),V(1,0,0)), CU=IRORI_CUPS.map(c=>HG.rim(c,.033,.04));
  const hands=[[1,4.4,5.7,LD],[1,6.4,13.6,K],[1,14.1,17.6,GW_],[1,17.8,22.8,GD],...[0,1,2,3].map(i=>[1,dump(i),dump(i)+1.12,CU[i]]),[1,27.7,32.2,HG.knob(()=>sc,.004,-.05)],[1,32.8,41.6,K],[0,39.6,44.8,LD],[1,46.8,50.8,LD],[1,51.6,59.2,GW_],[1,60.2,68,GD],...[0,1,2,3].map(i=>[1,give(i),give(i)+1.2,CU[i]])];
  const S={field:'ir',serve:IR_SERVE,again:[[74.6,68.3,6],[4.3,5.75,1.45],[32.7,45,12.3],[51.4,75,23.6]],out:51.6,seats:IRORI_SEATS,hosts:[1,3,0,2],mine:()=>myIR,begin:v=>{ myIR=v; },focus:B(.06,.05,.06),lean:[.1,.08],c:V(IRC.x,.6,IRC.z),cup:i=>IRORI_CUPS[i],hands,look:(el,si)=>si===IRORI_SEATS[1]&&((el>5.6&&el<7.6)||(el>12.2&&el<13.5)||(el>31.9&&el<33.4)||(el>39&&el<41.6))?V(IRC.x-.12,IY+.25,IRC.z-.1):null,   /* to the hearth, with the kettle */
    steps:[0,6.2,13,27,33,39.6,45.4,51.6,60.2,68.4,IR_SERVE],
    cues:[[.3,()=>boil(6,0,.8)],[1,()=>crackle(4)],[5.7,()=>clink()],[9.9,()=>pour(2.2)],[14.6,()=>pour(1.6)],...[0,1,2,3].map(i=>[18.9+i*.75,()=>pour(.5)]),...[0,1,2,3].map(i=>[dump(i)+.66,()=>noiseBurst(.32,1100,1.4,.045)]),[29.3,()=>noiseBurst(2.2,4000,1.1,.03)],[34.5,()=>pour(3.9)],[40.7,()=>clink(.5)],[42.2,()=>clink(.4)],[44.8,()=>clink()],[53.1,()=>pour(4.5)],...[0,1,2,3].map(i=>[61.3+i*1.4,()=>pour(.95)]),...[0,1,2,3].map(i=>[give(i)+1.18,()=>clink(.6)])],
    tick(el,on_,s,dt,near){ const t=performance.now()/1000;
      const want=irMode==='on'||(irMode==='auto'&&irSeason())||(on_&&irMode!=='off')?1:0; irori.fire+=(want-irori.fire)*Math.min(1,dt*.6); const f=irori.fire, fl=f*(.85+.1*Math.sin(t*9)+.05*Math.sin(t*23)); ember.emissiveIntensity=1.75*fl; irori.light.intensity=3.2*fl; if(!near) return; fire(f*.8,t); FX.sparks(V(IRC.x,IY-.02,IRC.z),f*(on_&&el<8?9:1.6),dt,.09);
      const hot=Math.max(0,f-.3)/.7; if(!on_&&wasIdle){ if(hot) FX.steam('k',TEA.tipOf(kettle),{rate:7*hot,size:.05,rise:.18,op:.32*hot,life:2},dt); FX.tick(dt); return; } if(!on_) el=0; wasIdle=!on_;
      run(kettle.g,kKeys,el); run(gw.g,gwKeys,el); run(gw.lid,lKeys,el); run(gd.g,gdKeys,el); run(sc,scKeys,el); sc.updateMatrixWorld(); IRORI_CUPS.forEach((c,i)=>run(c,cKeys[i],el));
      const hx=teaHue(s); if(hot||on_) FX.steam('k',TEA.tipOf(kettle),{rate:7+7*(on_?1:0),size:.05,rise:.19,op:.42*Math.max(hot,on_&&el<40?.8:0),life:1.9},dt);
      TEA.pours(FX,on_?list:[],el,dt,hx); if(on_) for(const [t0,d,k] of [[18.8,3,'water'],[61.2,5.6,'tea']]){ const q=(el-t0)/d*4; if(q>=0&&q<4&&q%1<.7){ const C=row(Math.floor(q)); C.y+=.011+.016*(q%1); FX[k].userData.run(TEA.tipOf(gd),C,.0025,0,clamp((q%1)*8),el); if(Math.random()<.12) FX.ring(C,.02); } }
      gw.liq.userData.set(on_?lv(el,[[10,0],[12,.85],[14.4,.85],[16.2,0],[34.6,0],[38.4,.95],[53,.92],[57.6,.05]]):0); gw.liq.material.color.setHex(el<34?0xcfe0e0:hx); gw.liq.material.opacity=el<34?.5:lv(el,[[34,.35],[46,.86]]); { const ag=!!s&&s.n>1, L=ag?Math.max(46,el):el; gw.bed.visible=on_&&(ag||el>30.4); gw.bed.position.y=lv(el,[[30,.018],[34.8,.02],[38.4,.045],[44,.038],[53,.036],[57.6,.024]]); gw.bed.rotation.y=on_&&el>34?Math.min(el,42)*1.5:0; gw.bed.scale.setScalar(Math.min(lv(L,[[30,.6],[36,.85],[46,1.12]]),gw.fit(gw.bed.position.y))); }
      gd.liq.userData.set(on_?lv(el,[[14.7,0],[16.3,.5],[18.8,.5],[21.8,0],[53.2,0],[57.7,.85],[61.2,.85],[66.8,0]]):0); gd.liq.material.color.setHex(el<40?0xcfe0e0:hx); gd.liq.material.opacity=el<40?.5:.93;
      slopQ.userData.set(on_?lv(s.n>1?30:el,[[23.6,0],[27.4,.7]]):0);
      IRORI_CUPS.forEach((c,i)=>{ const T=c.userData.tea, wash=el<40, q=wash?lv(el,[[18.85+i*.75,0],[19.35+i*.75,.75],[dump(i)+.56,.75],[dump(i)+.72,0]]):lv(el,[[61.3+i*1.4,0],[62.2+i*1.4,.88]]); T.userData.set(on_&&!s.back?q:0); T.material.color.setHex(wash?0xd4e4e4:hx); T.material.opacity=wash?.5:.93; });
      if(on_) for(let i=0;i<4;i++){ const a=dump(i)+.6; if(el>a&&el<a+.34){ const c=IRORI_CUPS[i], A=V(.033,.038,0).applyQuaternion(c.quaternion).add(c.position); FX.water.userData.run(A,sB,.004,clamp((el-a-.2)/.12),clamp((el-a)/.12),el); if(Math.random()<dt*18) FX.splash(sB.clone().add(V(0,.015,0)),2,IY+.016); } }
      if(on_&&s&&el<32&&!(s.n>1)){ FX.leaves.wear(TEAS[s.t][0]); FX.leaves.lay((l,P)=>{ const t1=29.1+l.t*2.2; P.set(-.008+Math.cos(l.a)*l.u*.036,.0035+(1-l.u)*.005*l.h+l.u*Math.abs(Math.sin(l.a))*.003,Math.sin(l.a)*l.u*.0062); if(el>t1-.5) P.x+=(.058-P.x)*Math.min(1,(el-t1+.5)/.5); sc.localToWorld(P); if(el>t1){ const q=(el-t1)/.24; if(q>1) return false; P.x+=(mouth.x+Math.cos(l.a)*l.u*.02-P.x)*q; P.z+=(mouth.z+Math.sin(l.a)*l.u*.02-P.z)*q; P.y-=(P.y-mouth.y+.035)*q*q; return q*6; } return 0; }); } else FX.leaves.hide();
      FX.foam(mouth.clone().add(V(0,-.001,0)),.036*.9,on_&&el<45?ramp(el,35.4,38.4)*.75*(1-ramp(el,41,43.6)*.98):0);
      if(on_){ if((el>10&&el<17)||(el>34.6&&el<44.6)) FX.steam('p',mouth,{rate:15,size:.065,rise:.16,op:.42,spread:.025},dt); else if(el>47.6&&el<51) FX.steam('l',gw.lid.position,{rate:9,size:.045,rise:.12,op:.36,spread:.02},dt); else if(el>52&&el<220) FX.steam('ps',mouth,{rate:4*(1-ramp(el,80,220)),size:.04,rise:.1,op:.26,spread:.015},dt);
        if(el>54&&el<68) FX.steam('g',gd.g.position.clone().add(V(0,.05,0)),{rate:7,size:.05,rise:.12,op:.32,spread:.018},dt); if(el<900) IRORI_CUPS.forEach((c,i)=>{ if(c.userData.tea.visible) FX.steam('c'+i,c.position.clone().add(V(0,.037,0)),{rate:4*(1-ramp(el,80,900)),size:.032,rise:.09,op:.32,life:1.9,spread:.011},dt); }); }
      FX.tick(dt); } };
  TEA_SETS.push(S); S.tick(0,false,null,.016,1); }

/* ---- bigger things to aim at than a pot the size of a fist: never drawn, only clicked ---- */
for(const [w,h,d,x,y,z,type] of [[.66,.2,.66,GX-.02,GH+.1,GZ-.02,'gongfu'],[1.6,.24,.44,ZP.modern.cx-.06,ZP.modern.h+.12,ZP.modern.cz+.075,'modern'],[.5,.12,.38,IRC.x-.66,IY+.07,IRC.z-.645,'irori']]){ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial()); m.position.set(x,y,z); m.userData={type}; m.updateMatrixWorld(true); m.matrixAutoUpdate=false; pickables.push(m); }

/* ---- every frame: where each brewing is, its words and sounds for those at the table ---- */
let TEA_LEAN=0;
function tickTea(dt){ dt=dt||.016; let lean=null;   // from step() in 09, before the figures are posed, so that hands and things move together
  for(const S of TEA_SETS){ const {s,el,on}=teaNow(S), dist=Math.hypot(ME.x-S.c.x,ME.z-S.c.z), near=VIEW.mode!=='plan'&&dist<13?Math.max(.1,dist):0; { const R=brewRun(S,s); if(s) s.back=s.n>1&&el<R.back; S.tick(R.at(el),on,s,dt,near); }
    const here=S.seats.includes(ME.seat), R=brewRun(S,s); if(!on){ S.last=null; continue; }
    const key=s.at, was=S.last&&S.last.key===key?S.last.el:(el<1.5?-.01:el); S.last={key,el};
    if((s.mine||here||dist<3.2)&&el-was<1.5) for(const [t,f] of R.cues) if(t>was&&t<=el) f();
    if((s.mine||here)&&el<R.serve+6){ const i=R.steps.filter(t=>el>=t).length-1, k=key+':'+i; if(i>=0&&S.seen!==k&&!(here&&!s.mine&&S.arrive===undefined&&0)){ S.seen=k; toast(teaWord(s.n>1?`tea.again.${i}`:`tea.${S.field}.${S.pre?i?i-1:S.pre:i}`,s),Math.min(9000,((R.steps[i+1]||R.serve+6)-R.steps[i])*1000+400)); } }
    if(here&&el<R.serve+1.5){ lean=S; const f=S.look&&!s.back&&S.look(R.at(el),ME.seat)||S.focus, aim=key+(f===S.focus?'':'l'); if(S.aimed!==aim){ S.aimed=aim; const ey=SEAT_KIND[SEATS[ME.seat].kind].eye-S.lean[1], a=Math.atan2(-(f.x-ME.x),-(f.z-ME.z)); ME.targetYaw=a; ME.soft=0; ME.targetPitch=Math.atan2(f.y-ey,Math.max(.15,Math.hypot(f.x-ME.x,f.z-ME.z)-S.lean[0])); } } }
  { const W=teaWalk(ME.seat,true); if(W){ if(!ME.tw) ME.twOff=Math.atan2(Math.sin(ME.yaw-W.yaw),Math.cos(ME.yaw-W.yaw)); ME.twOff*=Math.exp(-dt*7); W.yaw+=ME.twOff; ME.x=W.x; ME.z=W.z; ME.tw=W; ME.path=[]; lean=null; const f=W.look; ME.targetYaw=f?Math.atan2(-(f.x-W.x),-(f.z-W.z)):W.yaw; ME.soft??=0; ME.targetPitch=W.pitch!=null?W.pitch:f?Math.atan2(f.y-1.6+W.dip,Math.hypot(f.x-W.x,f.z-W.z)):-.16; }
    else if(ME.tw){ ME.tw=null; for(const S of TEA_SETS) S.aimed=0; if(ME.seat>=0){ const P=seatPlace(SEATS[ME.seat]); ME.x=P.x; ME.z=P.z; } } }
  sipCups(); TEA_LEAN+=((lean?1:0)-TEA_LEAN)*Math.min(1,dt*2.2); if(lean) window.__teaLeanBy=lean.lean; }
// leaning over the table while it is being made: forward and down, first person only (applyCamera in 06)
window.__teaLean=()=>TEA_LEAN<.002||!window.__teaLeanBy?null:[window.__teaLeanBy[0]*TEA_LEAN,window.__teaLeanBy[1]*TEA_LEAN];
// the one who brews, when up and about for it: {x,z,yaw,dip,look} or null (09 puts the figures there). seat: theirs, which stays taken; mine, or their presence
function teaWalk(seat,mine,pres){ if(seat<0) return null; const S=teaSetOfSeat(seat); if(!S||!S.walk) return null; const {s,el,on}=teaNow(S); if(!on||s.n>1||el>GF_FETCH||(mine?!s.mine:!(pres&&num(pres[S.field]?.at)===s.at))) return null; return S.walk(el,S.seats.indexOf(seat)); }
// the brewer's hands, for the figure g (me, or somebody else at the table): [left, right] for `tools` of ../figure.js, or null
const _tg=new THREE.Quaternion();
function teaTools(g,seat,mine,pres){ if(seat<0) return null; const S=teaSetOfSeat(seat); if(!S||!S.hands) return null; const {s,el}=teaNow(S); if(!s||el<0) return null;
  const R=brewRun(S,s); if(el>R.serve){ const c=cupOf(seat,mine), L=c&&sipHand(g,seat,c,sipOf(mine?mySip:pres&&pres.sp,c).t); return L?[[],L]:null; }   // it is made: a cup is lifted
  if(mine?!s.mine:!(pres&&num(pres[S.field]?.at)===s.at)) return null; const T=TEA.handsAt(R,s.n>1||!S.play?el:S.play(el),(teaWalk(seat,mine,pres)||SEATS[seat]).yaw,g);
  // seen from within, an arm reaching across or behind would pass through the eyes
  return mine===true&&!VIEW.thirdPerson?T.map((L,i)=>L.filter(h=>(h.k*=TEA.clamp((.02-h.p.z)/.08)*TEA.clamp((.48+(i?1:-1)*h.p.x)/.1))>0)):T; }
// {% endraw %}

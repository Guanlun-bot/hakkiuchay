// {% raw %}
/* ================= 小黑的狗屋 =================
   前埕靠東牆、大門和雞舍中間的一間小磚屋：石頭墊腳、紅磚牆、拱門朝著埕，兩坡筒瓦，裡面鋪木板和藍布墊，門邊掛一塊寫著名字的小木牌（字是後台 texts 的 dog1 標題），屋前一碗水。
   DOGDEN：狗躺的地方和進門前站的地方，18n-cats.js 的狗照這裡進出。說明文字在後台 texts 的 dogden。 */
for(const [key,title,body] of [['dogden','狗屋','小黑的家。紅磚砌的，蓋著跟大厝一樣的瓦，裡面鋪了一塊藍布墊。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
const DOGDEN=(()=>{
  const X0=51.75,X1=52.85,ZC=15,HW=.45,P=.06,EAVE=.68,TOP=1.0,T0=.07, tag={type:'dogden'};
  const add=(g,m,x=0,y=0,z=0,u=tag)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; o.userData=u; scene.add(o); pickables.push(o); return o; }, slab=(x0,x1,y0,y1,z0,z1,m)=>add(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  const std1=(color,roughness=.85)=>new THREE.MeshStandardMaterial({color,roughness}), brick=()=>mBrick(1.1,.8), lime=std1(0xd9d2c2,.92), wood=std1(0x5a3d28,.7), clay=std1(0x8d4733,.9), pan=std1(0x6b3327,.92), cloth=std1(0x2f4a66,.96), hem=std1(0xcfc6b2,.95);
  // 石基、木地板、兩邊和後面的牆
  slab(X0-.05,X1+.03,0,P-.012,ZC-HW-.04,ZC+HW+.04,stoneCourse); slab(X0+.02,X1-T0,P-.012,P,ZC-HW+T0,ZC+HW-T0,wood);
  for(const s of [-1,1]) slab(X0+T0,X1-T0,P-.012,EAVE,ZC+s*HW-(s>0?T0:0),ZC+s*HW+(s>0?0:T0),brick());
  const wall=(x,door)=>{ const s=new THREE.Shape(); s.moveTo(-HW,P-.012); s.lineTo(HW,P-.012); s.lineTo(HW,EAVE); s.lineTo(0,TOP); s.lineTo(-HW,EAVE); s.closePath();
    if(door){ const h=new THREE.Path(); h.moveTo(-.23,P-.011); h.lineTo(-.23,.44); h.absarc(0,.44,.23,Math.PI,0,true); h.lineTo(.23,P-.011); h.closePath(); s.holes.push(h); }
    const o=add(new THREE.ExtrudeGeometry(s,{depth:T0,bevelEnabled:false,curveSegments:14}),brick(),x+T0,0,ZC); o.rotation.y=-Math.PI/2; };
  wall(X0,true); wall(X1-T0,false);
  // 門框：一圈白灰
  { const s=new THREE.Shape(), a=.275, b=.23; s.moveTo(-a,P); s.lineTo(-a,.44); s.absarc(0,.44,a,Math.PI,0,true); s.lineTo(a,P); s.lineTo(b,P); s.lineTo(b,.44); s.absarc(0,.44,b,0,Math.PI,false); s.lineTo(-b,P); s.closePath(); const o=add(new THREE.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false,curveSegments:18}),lime,X0+.035,0,ZC); o.rotation.y=-Math.PI/2; }
  // 屋頂：板瓦上面一壟一壟的筒瓦，一片疊一片；屋脊兩頭微微翹起
  { const RX0=X0-.13, RX1=X1+.09, OUT=.13, run=HW+OUT, sl=(TOP-EAVE)/HW, L=run*Math.hypot(1,sl), a=Math.atan(sl), y0=TOP+.03, n=14, step=(RX1-RX0)/n, N=5, P3=[], I=[], tubes=(r,len)=>{ const g=new THREE.CylinderGeometry(r*.93,r*1.05,len,8,1,true,-Math.PI/2,Math.PI); return g; };
    const V3=THREE.Vector3, M4=new THREE.Matrix4(), dir=new V3();
    for(const s of [-1,1]){ const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new V3(s,0,0),new V3(0,sl,-s).normalize(),new V3(0,1,s*sl).normalize()));
      const b=add(new THREE.BoxGeometry(RX1-RX0,.022,L),pan,(RX0+RX1)/2,y0-run*sl/2-.008,ZC+s*run/2); b.rotation.x=s*a;
      const R=new THREE.InstancedMesh(tubes(.026,L/N+.018),clay,(n+1)*N), cap=new THREE.InstancedMesh(new THREE.CircleGeometry(.030,12),clay,n+1); clay.side=THREE.DoubleSide; let k=0;
      for(let i=0;i<=n;i++){ const x=RX0+.02+i*(RX1-RX0-.04)/n; for(let j=0;j<N;j++){ const t=(j+.5)/N, z=run*t; R.setMatrixAt(k++,M4.compose(new V3(x,y0-z*sl+.006,ZC+s*z),q,new V3(1,1,1))); }
        cap.setMatrixAt(i,M4.compose(new V3(x,y0-run*sl+.006,ZC+s*(run+.012)),new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),s>0?0:Math.PI),new V3(1,1,1))); }
      for(const m of [R,cap]){ m.castShadow=m.receiveShadow=true; m.raycast=()=>{}; scene.add(m); } }
    const c=new THREE.CatmullRomCurve3([-1,-.86,-.5,0,.5,.86,1].map(u=>new V3((RX0+RX1)/2+u*((RX1-RX0)/2+.03),TOP+.048+.06*Math.abs(u)**4,ZC)));
    const g=new THREE.TubeGeometry(c,30,.027,8,false); add(g,lime); for(const u of [0,1]){ const p=c.getPoint(u); add(new THREE.SphereGeometry(.027,10,8),lime,p.x,p.y,p.z); } }
  // 藍布墊
  { const g=new THREE.BoxGeometry(.84,.05,.66,12,2,10), p=g.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i)/.42, z=p.getZ(i)/.33, e=Math.max(Math.abs(x),Math.abs(z)); if(p.getY(i)>0) p.setY(i,.022*(1-e**6)-.010*Math.exp(-(x*x+z*z)*3)); } g.computeVertexNormals(); add(g,cloth,52.30,P+.025,ZC); const h=add(new THREE.BoxGeometry(.05,.012,.665),hem,51.93,P+.030,ZC); h.castShadow=false; }
  // 名牌
  { const cv=document.createElement('canvas'); cv.width=220; cv.height=480; const q=cv.getContext('2d'), t=new THREE.CanvasTexture(cv), draw=()=>{ q.fillStyle='#6b4a2c'; q.fillRect(0,0,220,480); q.strokeStyle='#3b2716'; q.lineWidth=12; q.strokeRect(6,6,208,468); q.fillStyle='#f0e4c8'; const s=[...String(VRT.dog1?.title||'小黑')].slice(0,3), f=Math.min(170,420/s.length*.86); q.font=f+'px Reisho,ReishoFull'; q.textAlign='center'; q.textBaseline='middle'; s.forEach((c,i)=>q.fillText(c,110,240+(i-(s.length-1)/2)*f*1.16)); t.needsUpdate=true; }; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; draw(); LATE.push(document.fonts.load('40px Reisho',String(VRT.dog1?.title||'小黑')).then(draw).catch(()=>{}));
    add(new THREE.BoxGeometry(.014,.27,.124),wood,X0-.008,.45,ZC+.365); const p=add(new THREE.PlaneGeometry(.118,.262),new THREE.MeshStandardMaterial({map:t,roughness:.7}),X0-.016,.45,ZC+.365); p.rotation.y=-Math.PI/2; p.castShadow=false; }
  // 一碗水，放在矮石塊上
  const BX=51.42, BZ=14.22; slab(BX-.13,BX+.13,0,.07,BZ-.13,BZ+.13,stoneCourse); { const g=new THREE.LatheGeometry([[.05,0],[.062,.004],[.095,.05],[.108,.072],[.100,.072],[.088,.05],[.055,.014],[0,.012]].map(q=>new THREE.Vector2(...q)),28); add(g,new THREE.MeshStandardMaterial({color:0x8f9c93,roughness:.35,side:THREE.DoubleSide}),BX,.07,BZ);
    const w=add(new THREE.CircleGeometry(.094,24),new THREE.MeshStandardMaterial({color:0x4b6468,roughness:.06,metalness:.1}),BX,.128,BZ); w.rotation.x=-Math.PI/2; w.castShadow=false; }
  OB(X0-.06,X1+.2,ZC-HW-.08,ZC+HW+.08); OB(BX-.13,BX+.13,BZ-.13,BZ+.13);
  return {x:52.10,z:ZC,h:P+.045,yaw:-Math.PI/2,ap:{x:51.12,z:ZC},bowl:{x:BX,z:BZ}}; })();
// {% endraw %}

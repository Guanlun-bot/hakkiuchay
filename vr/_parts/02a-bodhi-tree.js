// {% raw %}
/* ================= 第三進院子的菩提樹 =================
   西南角花台裡的老菩提樹（Ficus religiosa）：灰褐的樹幹有一道道稜，根往外張；離地兩公尺多分岔，樹冠伸過院子、高過屋簷；
   心形的葉子拖著長長的尾尖，垂在細長的葉柄上，有一點風就抖。
   做法：先在樹冠裡撒下枝梢的位置，每一個接到最近的枝上，枝的粗細由它撐著多少枝梢決定。整棵樹只有兩個網格（木頭、葉子）
   加一片地上的影子。樹幹不動，分岔以上掛在 crown 這個支點上，由 02 的 treeStep 隨風擺。 */
{
  const tree=new THREE.Group(); BODHI=tree; tree.position.set(TREE.x,.02,TREE.z); scene.add(tree);
  const R=rnd(73), V=(x,y,z)=>new THREE.Vector3(x,y,z), FORK=V(-.12,2.25,-.1), C=V(-1.2,5.75,-1.05), RAD=V(3.3,2.35,3.15);
  // where wood and leaves may be (a ball of radius m round p, from the foot of the tree): the open court, and above the tiles
  const clear=(p,m)=>{ const x=p.x+TREE.x, z=p.z+TREE.z, d=Math.max(x-3.6,-3.6-x,z-13.3,6.3-z)+m; return d<=0||p.y-m>3.75+2.7*Math.min(1,d/5.6)**1.26; };

  /* ---- the skeleton: twig ends scattered through the crown, each joined to the nearest wood already there */
  const stem=new THREE.CatmullRomCurve3([V(0,-.06,0),V(.03,.5,.01),V(.05,1.15,.03),V(-.02,1.75,-.02),FORK.clone()]);
  const nodes=[{p:FORK.clone(),up:null,len:0,n:0,d:stem.getTangent(1)}], tips=[], limbs=[];
  { const goal=[]; for(let k=0;k<6000&&goal.length<80;k++){ const u=R()*2-1, a=R()*6.283, q=.45+.55*Math.cbrt(R()), s=Math.sqrt(1-u*u), p=V(C.x+Math.cos(a)*s*q*RAD.x,C.y+u*q*RAD.y,C.z+Math.sin(a)*s*q*RAD.z);
      if(p.y>3.75&&clear(p,.5)&&!goal.some(g=>g.distanceTo(p)<.92)) goal.push(p); }
    goal.sort((a,b)=>a.distanceTo(FORK)-b.distanceTo(FORK));
    for(const g of goal){ let best=null, bs=1e9; for(const o of nodes){ const l=o.p.distanceTo(g), to=g.clone().sub(o.p).normalize(), s=l*(1.25-.45*to.dot(o.d))+o.len*.28; if(s<bs){ bs=s; best=o; } }
      const l=best.p.distanceTo(g), m1=best.p.clone().addScaledVector(best.d,l*.34), m2=g.clone().add(V((R()-.5)*l*.16,-l*.2,(R()-.5)*l*.16)), cv=new THREE.CubicBezierCurve3(best.p,m1,m2,g), K=Math.max(3,Math.round(l/.28)), line=[best]; let up=best;
      for(let i=1;i<=K;i++){ const o={p:cv.getPoint(i/K),d:cv.getTangent(i/K),up,len:up.len+l/K,n:0}; nodes.push(o); line.push(o); up=o; }
      tips.push(up); limbs.push(line); for(let o=up;o;o=o.up) o.n++; } }
  const thick=n=>.013*Math.pow(n,.64)+.004;

  /* ---- wood */
  const barkT=ctex(256,512,(g,w,h)=>{ g.fillStyle='#8b8073'; g.fillRect(0,0,w,h); const q=rnd(17);
    for(let i=0;i<70;i++){ const X=q()*w, Y=q()*h, r=14+q()*38, c=['168,160,144','112,100,86','134,136,112'][i%3]; for(const x of [X-w,X,X+w]) for(const y of [Y-h,Y,Y+h]){ const a=g.createRadialGradient(x,y,0,x,y,r); a.addColorStop(0,`rgba(${c},.45)`); a.addColorStop(1,`rgba(${c},0)`); g.fillStyle=a; g.fillRect(x-r,y-r,r*2,r*2); } }   // drawn past the edges too, so the picture repeats without a seam
    for(let i=0;i<210;i++){ let x=q()*w, y=q()*h; const l=20+q()*110; g.strokeStyle=q()<.6?`rgba(62,52,42,${.12+q()*.3})`:`rgba(190,182,166,${.1+q()*.22})`; g.lineWidth=.7+q()*1.8; const path=[[x,y]]; for(let k=0;k<l;k+=10) path.push([x+=(q()-.5)*4,y+k]); for(const o of [0,-h]){ g.beginPath(); path.forEach(([a,b],n)=>n?g.lineTo(a,b+o):g.moveTo(a,b+o)); g.stroke(); } } });
  const barkM=new THREE.MeshStandardMaterial({map:barkT,bumpMap:barkT,bumpScale:1.2,roughness:.95});
  // a tube through pts; rad(i) the radius, ridge(i,a) swells it in one direction (the flutes and roots of the trunk)
  const tube=(pts,rad,seg,ridge)=>{ const P=[],U=[],I=[], N=pts.length; let x=V(1,0,0), run=0; for(let i=0;i<N;i++){ const t=pts[Math.min(N-1,i+1)].clone().sub(pts[Math.max(0,i-1)]).normalize(); x.addScaledVector(t,-x.dot(t)).normalize(); const y=t.clone().cross(x), r=rad(i); if(i) run+=pts[i].distanceTo(pts[i-1]);
      for(let j=0;j<=seg;j++){ const a=j/seg*6.28318, k=r*(ridge?ridge(i,a):1), c=Math.cos(a)*k, s=Math.sin(a)*k; P.push(pts[i].x+x.x*c+y.x*s,pts[i].y+x.y*c+y.y*s,pts[i].z+x.z*c+y.z*s); U.push(j/seg*Math.max(1,Math.round(r*6)),run*.6); } }
    for(let i=0;i<N-1;i++) for(let j=0;j<seg;j++){ const a=i*(seg+1)+j, b=a+seg+1; I.push(a,a+1,b,b,a+1,b+1); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals();
    { const n=g.attributes.normal; for(let i=0;i<N;i++){ const a=i*(seg+1), b=a+seg, q=V(n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)).normalize(); n.setXYZ(a,q.x,q.y,q.z); n.setXYZ(b,q.x,q.y,q.z); } } return g; };
  const wood=(geos,p,at)=>{ const g=mergeGeos(geos); g.translate(-at.x,-at.y,-at.z); const m=new THREE.Mesh(g,barkM); m.castShadow=m.receiveShadow=true; p.add(m); return m; };
  const crown=new THREE.Group(); crown.position.copy(FORK); tree.add(crown); tree.userData.crown=crown;
  // the trunk ends in a plain round of the radius the leader starts with, so the two read as one stem; every other limb starts thin, inside its parent
  { const N=30, pts=stem.getSpacedPoints(N), top=thick(tips.length);
    const flute=(i,a)=>{ const y=pts[i].y, root=Math.exp(-Math.max(0,y)*3.4), s=Math.pow(.5+.5*Math.cos(a*5+.9*Math.sin(a*2+1)+y*.35),2.2), up=1-THREE.MathUtils.smoothstep(y,1.1,2.2); return 1+(.13+root*.75)*s*up+.05*Math.sin(a*3+y*2.1)*up+root*.18; };
    const trunk=wood([tube(pts,i=>top+(.35-top)*Math.pow(1-i/N,.85),40,flute)],tree,V(0,0,0)); trunk.userData={type:'bodhi'}; pickables.push(trunk);
    const lead=limbs.filter(l=>l[0]===nodes[0]).sort((a,b)=>b[1].n-a[1].n)[0];
    lead.unshift({p:stem.getPointAt(.9),n:0});   // and it reaches down into the trunk, so no gap opens when the crown sways
    wood(limbs.map(l=>tube(l.map(o=>o.p),i=>l===lead&&i<2?top*(i?1.01:.9):i?thick(l[i].n):thick(l[1].n)*.55,l===lead?20:l[1].n>12?14:l[1].n>3?9:6)),crown,FORK); }

  /* ---- leaves: one picture of a twig with its hanging leaves, twice over, on slightly cupped cards */
  const leafT=ctex(1024,512,(g,w,h)=>{ g.clearRect(0,0,w,h); const q=rnd(29);
    const leaf=(x0,y0,x,y,s,rot,c)=>{ g.strokeStyle='#8a9a52'; g.lineWidth=2.6; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo((x0+x)/2+(x-x0)*.25,(y0+y)/2-8,x,y); g.stroke(); g.save(); g.translate(x,y); g.rotate(rot); g.scale(s,s);
      const path=()=>{ g.beginPath(); g.moveTo(0,4); g.bezierCurveTo(12,-12,46,-8,50,24); g.bezierCurveTo(52,56,20,78,7,96); g.bezierCurveTo(3,108,3,124,1,142); g.lineTo(-1,142); g.bezierCurveTo(-3,124,-3,108,-7,96); g.bezierCurveTo(-20,78,-52,56,-50,24); g.bezierCurveTo(-46,-8,-12,-12,0,4); g.closePath(); };
      const f=g.createLinearGradient(-50,0,50,60); f.addColorStop(0,c[0]); f.addColorStop(.49,c[1]); f.addColorStop(.51,c[0]); f.addColorStop(1,c[1]); path(); g.fillStyle=f; g.fill(); g.strokeStyle='rgba(206,218,150,.6)'; g.lineWidth=1.1; for(const k of [-1,1]) for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(0,10+i*15); g.quadraticCurveTo(k*20,6+i*14,k*(44-i*6),-2+i*15); g.stroke(); }
      g.lineWidth=2.4; g.beginPath(); g.moveTo(0,4); g.lineTo(0,128); g.stroke(); g.restore(); };
    const tone=[['#3f6d2c','#4f8036'],['#4a7a32','#5d8f3e'],['#335f29','#43722f'],['#5f8f3c','#74a349']];
    for(const o of [0,512]){ const X=o+256, tw=[]; for(let i=0;i<=8;i++) tw.push([X+Math.sin(i*.55+o)*22,6+i*36]); g.strokeStyle='#7d7458'; g.lineWidth=5; g.beginPath(); g.moveTo(...tw[0]); for(const p of tw) g.lineTo(...p); g.stroke();
      for(let i=0;i<12;i++){ const [x,y]=tw[Math.min(8,1+Math.floor(i*.66))], k=i%2?1:-1, out=i===11?6:58+q()*92; leaf(x,y,x+k*out,y+14+q()*34,.94+q()*.3,-k*(.12+q()*.55)*(i===11?.2:1),tone[Math.floor(q()*4)]); } } });
  leafT.wrapS=leafT.wrapT=THREE.ClampToEdgeWrapping;
  const uT={value:0}, uW={value:0}, leafM=new THREE.MeshStandardMaterial({map:leafT,emissive:0xffffff,emissiveMap:leafT,emissiveIntensity:0,alphaTest:.4,side:THREE.DoubleSide,roughness:.9,envMapIntensity:.35,vertexColors:true});
  // each leaf trembles by itself, most at the tip
  leafM.onBeforeCompile=sh=>{ sh.uniforms.uT=uT; sh.uniforms.uW=uW; sh.vertexShader='uniform float uT, uW;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    { float k=1.-uv.y, f=dot(position,vec3(7.3,5.1,6.7)); transformed+=vec3(sin(uT*5.3+f),.5*sin(uT*6.1+f*1.7),cos(uT*4.7+f*1.3))*k*uW; }`); };
  { const P=[],N=[],U=[],K=[],I=[], S=2, q=new THREE.Quaternion(), e=new THREE.Euler(), v=V(), col=new THREE.Color();
    const card=(at,s,yaw,tilt,roll,c)=>{ q.setFromEuler(e.set(tilt,yaw,roll,'YXZ')); const b=P.length/3, cell=R()<.5?0:.5, flip=R()<.5, nn=at.clone().sub(C).divide(RAD).normalize().add(V(0,.55,0)).normalize();
      for(let j=0;j<=S;j++) for(let i=0;i<=S;i++){ const u=i/S, w=j/S; v.set((u-.5)*s,-w*s,-.22*s*(2*u-1)**2-.16*s*w*w).applyQuaternion(q).add(at); P.push(v.x-FORK.x,v.y-FORK.y,v.z-FORK.z); N.push(nn.x,nn.y,nn.z); U.push(cell+(flip?1-u:u)*.5,1-w); K.push(c.r,c.g,c.b); }
      for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const a=b+j*(S+1)+i; I.push(a,a+S+1,a+1,a+1,a+S+1,a+S+2); } };
    const hang=(o,n,r)=>{ for(let k=0;k<n;k++){ const a=R()*6.283, d=r*Math.sqrt(R()), at=o.p.clone().add(V(Math.cos(a)*d,(R()-.35)*r*.9,Math.sin(a)*d)), s=.5+R()*.2; if(!clear(at.clone().add(V(0,-s*.45,0)),s*.6)) continue;
        // darker inside the crown and underneath
        const rim=THREE.MathUtils.clamp((at.clone().sub(C).divide(RAD).length()-.35)/.7,0,1), lit=THREE.MathUtils.clamp((at.y-3.4)/4.2,0,1); col.setHSL(.17+.05*R(),.16+.12*R(),.36+.26*rim+.16*lit+.1*R()); card(at,s,R()*6.283,R()<.45?-1.2+R()*.5:-.55+R()*.75,(R()-.5)*.6,col); } };
    for(const t of tips){ hang(t,13,.46); if(t.up&&t.up.up) hang(t.up.up,4,.3); }
    const g=new THREE.BufferGeometry(); for(const [n,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',K,3]]) g.setAttribute(n,new THREE.Float32BufferAttribute(a,s)); g.setIndex(I);
    const m=new THREE.Mesh(g,leafM); m.castShadow=m.receiveShadow=true; crown.add(m); }
  tree.userData.tick=t=>{ uT.value=t; uW.value=.006+.0035*Math.min(9,windAt(t,.7)); leafM.emissiveIntensity=.02+.13*Math.min(1,SKY_DAY); };

  // the soft shade on the ground round the foot
  const shade=new THREE.Mesh(new THREE.PlaneGeometry(5.6,5.2),new THREE.MeshBasicMaterial({map:ctex(128,128,(g,w,h)=>{ const r=g.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2); r.addColorStop(0,'rgba(19,30,13,.42)'); r.addColorStop(1,'rgba(19,30,13,0)'); g.fillStyle=r; g.fillRect(0,0,w,h); }),transparent:true,depthWrite:false,opacity:NIGHT?.3:.7,polygonOffset:true,polygonOffsetFactor:-1}));
  shade.rotation.x=-Math.PI/2; shade.position.set(-.9,.013,-.8); tree.add(shade);
}
// {% endraw %}

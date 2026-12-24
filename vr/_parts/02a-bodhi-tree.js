// {% raw %}
/* ================= 第三進院子的菩提樹 =================
   西南角花台裡的老菩提樹（Ficus religiosa）：樹幹像好幾股合抱長成一根，根往外張；離地兩公尺散成五根大枝，彎彎地往上往外伸，越分越細；
   樹冠是大小不一、互相交疊的幾團，伸過院子、高過屋簷；心形的葉子拖著長長的尾尖，有一點風就抖。
   做法：LOBE 是樹冠要佔的地方（改樹形就改這裡），LIMB 是五根大枝。枝子自己往 LOBE 裡的空處長，長到就分岔，粗細由它撐著多少枝梢決定；
   葉子只長在細枝上，亮暗看它上面還壓著多少葉子。整棵樹只有兩個網格（木頭、葉子）加樹幹和一片地上的影子。
   樹幹不動，分岔以上掛在 crown 這個支點上，由 02 的 treeStep 隨風擺。 */
{
  const tree=new THREE.Group(); BODHI=tree; tree.position.set(TREE.x,.02,TREE.z); scene.add(tree);
  const R=rnd(73), V=(x,y,z)=>new THREE.Vector3(x,y,z), FORK=V(0,2,0), smooth=THREE.MathUtils.smoothstep;
  // the masses the crown fills, from the foot of the tree: [x,y,z, radius across, half its height]. They overlap and differ in size, so the outline is neither a ball nor a stack of plates
  const LOBE=[[-4.1,4.7,-1.5,1.35,.7],[-1.6,4.9,-4.6,1.4,.75],[2.2,6.0,-1.7,1.45,.8],[-1.6,6.2,1.7,1.45,.8],[-3.9,6.0,-3.7,1.4,.8],[-3.7,7.0,-.3,1.45,.8],[.4,7.0,-3.4,1.55,.85],[-1.5,7.8,-1.3,1.8,.95],[1.2,7.5,.5,1.25,.75],[-1.7,6.1,-2.0,1.5,.7],[-.6,6.7,-.3,1.3,.6]];
  // the five great limbs, each a line of points from where it leaves the trunk
  const LIMB=[[[-.55,2.55,-.2],[-1.15,3.0,-.2],[-1.75,3.65,-.75],[-2.4,4.0,-.95]],[[-.12,2.6,-.5],[-.42,3.1,-1.15],[-.35,3.75,-1.85],[-.75,4.2,-2.6]],[[-.38,2.75,-.32],[-.62,3.55,-.62],[-1.2,4.35,-.85],[-1.35,5.3,-1.45]],[[.16,2.75,-.24],[.1,3.5,-.52],[.32,4.3,-.62],[.3,5.2,-1.05]],[[-.16,2.8,.16],[-.42,3.6,.2],[-.4,4.45,.3],[-.75,5.25,.55]]];
  // where wood and leaves may be (a ball of radius m round p, from the foot of the tree): the open court, and above the tiles
  const clear=(p,m)=>{ const x=p.x+TREE.x, z=p.z+TREE.z, d=Math.max(x-3.6,-3.6-x,z-13.3,6.3-z)+m; return d<=0||p.y-m>3.75+2.7*Math.min(1,d/5.6)**1.26; };

  /* ---- the skeleton: the limbs, then growth. Points are scattered through the lobes; every step, each point pulls the nearest wood towards it, and is used up when wood arrives */
  const nodes=[], add=(p,up)=>{ const o={p,up,kids:[],n:0,d:up?p.clone().sub(up.p).normalize():V(0,1,0)}; if(up) up.kids.push(o); nodes.push(o); return o; };
  const stems=LIMB.map(L=>{ const b=Math.atan2(L[0][2],L[0][0]), foot=[[-.08,.52],[.05,.4],[.28,.28],[.75,.205],[1.4,.18],[1.95,.18]].map(([y,q])=>V(Math.cos(b+.3*(1.95-y))*q,y,Math.sin(b+.3*(1.95-y))*q)), cv=new THREE.CatmullRomCurve3([...foot,...L.map(p=>V(...p))],false,'centripetal'), K=Math.round(cv.getLength()/.11), low=[]; let up=null;
    for(const p of cv.getSpacedPoints(K)){ if(p.y<FORK.y) low.push(p); else if(!up||p.distanceTo(up.p)>.19) up=add(p,up); } return low; });
  const roots=nodes.filter(o=>!o.up), fixed=nodes.length;
  { let want=[]; for(const [x,y,z,r,h] of LOBE) for(let i=0,k=0;i<Math.round(r*r*h*120)&&k<4000;k++){ const a=R()*6.283, c=R()*2-1, q=Math.pow(R(),.42), s=Math.sqrt(1-c*c)*q, p=V(x+Math.cos(a)*s*r,y+c*q*h,z+Math.sin(a)*s*r); if(clear(p,.3)){ want.push({p,o:null,l:1e9}); i++; } }
    let from=0; for(let it=0;it<90&&want.length;it++){ for(const w of want) for(let i=from;i<nodes.length;i++){ const l=w.p.distanceToSquared(nodes[i].p); if(l<w.l){ w.l=l; w.o=nodes[i]; } }
      want=want.filter(w=>w.l>.09); from=nodes.length; const pull=new Map(); for(const w of want){ const v=pull.get(w.o)||pull.set(w.o,V(0,0,0)).get(w.o); v.add(w.p.clone().sub(w.o.p).normalize()); }
      for(const [o,v] of pull){ if(o.kids.length>2) continue; const d=v.normalize().addScaledVector(o.d,.7).add(V((R()-.5)*.5,(R()-.5)*.4+.06,(R()-.5)*.5)).normalize(), p=o.p.clone().addScaledVector(d,.2); if(!clear(p,.1)){ p.copy(o.p).add(V(d.x*.06,.19,d.z*.06)); if(!clear(p,.1)) continue; } if(!o.kids.some(c=>c.p.distanceTo(p)<.1)) add(p,o); }
      if(nodes.length===from) break; } }
  for(let i=nodes.length-1;i>=0;i--){ const o=nodes[i]; if(!o.kids.length) o.n=1; o.kids.sort((a,b)=>b.n-a.n); if(o.up) o.up.n+=o.n; }
  for(let it=0;it<3;it++) for(let i=fixed;i<nodes.length;i++){ const o=nodes[i]; if(o.kids.length) o.p.multiplyScalar(.5).addScaledVector(o.up.p,.25).addScaledVector(o.kids[0].p,.25); }
  const thick=n=>.0105*Math.pow(n,.6)+.003;

  /* ---- wood */
  const barkT=ctex(256,512,(g,w,h)=>{ g.fillStyle='#8b8073'; g.fillRect(0,0,w,h); const q=rnd(17);
    for(let i=0;i<70;i++){ const X=q()*w, Y=q()*h, r=14+q()*38, c=['168,160,144','112,100,86','134,136,112'][i%3]; for(const x of [X-w,X,X+w]) for(const y of [Y-h,Y,Y+h]){ const a=g.createRadialGradient(x,y,0,x,y,r); a.addColorStop(0,`rgba(${c},.45)`); a.addColorStop(1,`rgba(${c},0)`); g.fillStyle=a; g.fillRect(x-r,y-r,r*2,r*2); } }   // drawn past the edges too, so the picture repeats without a seam
    for(let i=0;i<420;i++){ let x=q()*w, y=q()*h; const l=12+q()*60; g.strokeStyle=q()<.6?`rgba(62,52,42,${.12+q()*.26})`:`rgba(190,182,166,${.08+q()*.2})`; g.lineWidth=.7+q()*1.8; const path=[[x,y]]; for(let k=0;k<l;k+=10) path.push([x+=(q()-.5)*4,y+k]); for(const o of [0,-h]){ g.beginPath(); path.forEach(([a,b],n)=>n?g.lineTo(a,b+o):g.moveTo(a,b+o)); g.stroke(); } } });
  const barkM=new THREE.MeshStandardMaterial({map:barkT,bumpMap:barkT,bumpScale:1.4,roughness:.95,vertexColors:true});
  // tubes gathered into one mesh. rad[i] the radius at pts[i]; the first skip points only lead in, so a limb cut in two meets itself exactly; dark(p,out) the shade at a point of the bark whose outward direction is out
  const wood=(at,dark)=>{ const P=[],N=[],U=[],K=[],I=[]; return {
    tube(pts,rad,seg,s0,skip=0){ const b=P.length/3, n=pts.length, x=V(1,0,.01), rep=Math.max(1,Math.round(rad[0]*13)), out=V(), t=V(), y=V(); let run=s0;
      for(let i=0;i<n;i++){ t.subVectors(pts[Math.min(n-1,i+1)],pts[Math.max(0,i-1)]).normalize(); x.addScaledVector(t,-x.dot(t)).normalize(); y.crossVectors(t,x); if(i) run+=pts[i].distanceTo(pts[i-1]); if(i<skip) continue; const big=smooth(rad[i],.03,.09);
        for(let j=0;j<=seg;j++){ const a=j/seg*6.28318, r=rad[i]*(1+big*(.09*Math.sin(2*a+run*1.7+s0)+.06*Math.sin(3*a-run*2.6)+.05*Math.sin(run*5+s0))); out.set(0,0,0).addScaledVector(x,Math.cos(a)).addScaledVector(y,Math.sin(a)); const p=pts[i].clone().addScaledVector(out,r), c=dark(p,out);
          P.push(p.x-at.x,p.y-at.y,p.z-at.z); N.push(out.x,out.y,out.z); U.push(j/seg*rep,run*.9); K.push(c,c*.985,c*.96); } }
      for(let i=0;i<n-1-skip;i++) for(let j=0;j<seg;j++){ const a=b+i*(seg+1)+j, c=a+seg+1; I.push(a,a+1,c,c,a+1,c+1); } },
    done(p){ const g=new THREE.BufferGeometry(); for(const [k,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',K,3]]) g.setAttribute(k,new THREE.Float32BufferAttribute(a,s)); g.setIndex(I); const m=new THREE.Mesh(g,barkM); m.castShadow=m.receiveShadow=true; p.add(m); return m; } }; };
  const crown=new THREE.Group(); crown.position.copy(FORK); tree.add(crown); tree.userData.crown=crown;
  { // the trunk: the five limbs run on down to the ground side by side, with three more that only climb part of the way, round a core; the creases between them are dark
    const dark=(p,o)=>{ const l=Math.hypot(p.x,p.z)||1, f=(o.x*p.x+o.z*p.z)/l; return THREE.MathUtils.lerp((.28+.72*smooth(f,-.1,.85))*(.72+.28*smooth(p.y,0,.5)),.8+.2*smooth(o.y,-1,.5),smooth(p.y,1.9,2.9)); }, low=wood(V(0,0,0),dark), high=wood(FORK,dark);
    const girth=y=>y<.05?.075+.35*Math.max(0,y+.08):y<.3?.12+.02*smooth(y,.05,.3):.14;
    const limb=k=>{ const pts=[], rad=[]; for(const p of stems[k]){ pts.push(p); rad.push(THREE.MathUtils.lerp(girth(p.y),thick(roots[k].n),smooth(p.y,1.0,1.95))); } return [pts,rad]; };
    stems.forEach((_,k)=>{ const [pts,rad]=limb(k), o=roots[k]; for(const q of [o,o.kids[0]]){ pts.push(q.p); rad.push(thick(q.n)); } low.tube(pts,rad,14,k*1.9); });
    for(const [b,h,q] of [[.35,1.75,.47],[1.25,1.9,.5],[2.35,1.5,.45]]){ const pts=new THREE.CatmullRomCurve3([[-.08,q],[.05,q-.11],[.28,.255],[.75,.18],[h*.8,.13],[h,.05]].map(([y,d])=>V(Math.cos(b-.2*y)*d,y,Math.sin(b-.2*y)*d))).getSpacedPoints(20); low.tube(pts,pts.map(p=>girth(p.y)*(1-.55*smooth(p.y,h*.55,h))),12,b*3); }
    low.tube([0,.7,1.4,1.9,2.12].map(y=>V(0,y,0)),[.22,.2,.17,.13,.05],10,0);
    const trunk=low.done(tree); trunk.userData={type:'bodhi'}; pickables.push(trunk);
    // the crown's wood: from every fork the thickest child carries the line on, the others start inside it with a swollen collar
    const line=(o,from)=>{ const k=roots.indexOf(o), [pts,rad]=from?[[],[]]:limb(k), skip=pts.length; if(from){ const r=thick(o.n), c=Math.min(thick(from.n)*.85,r*1.7); pts.push(from.p); rad.push(c); }
      for(let q=o,i=0;q;q=q.kids[0],i++){ for(const c of q.kids.slice(1)) line(c,q); if(q.n<4&&i%2&&q.kids.length) continue; pts.push(q.p); rad.push(q.kids.length?thick(q.n):.003); }
      for(let k=0;k<3;k++) for(let i=skip+1;i<rad.length-1;i++) rad[i]=(rad[i-1]+2*rad[i]+rad[i+1])/4;
      if(pts.length>1) high.tube(pts,rad,!from||rad[0]>.09?14:rad[0]>.035?8:rad[0]>.016?5:4,from?o.p.x*7:k*1.9,skip); };
    for(const o of roots) line(o,null); high.done(crown); }

  /* ---- leaves: one picture of a twig with its hanging leaves, twice over, on slightly cupped cards */
  const leafT=ctex(1024,512,(g,w,h)=>{ g.clearRect(0,0,w,h); const q=rnd(29);
    const leaf=(x0,y0,x,y,s,rot,c)=>{ g.strokeStyle='#8a9a52'; g.lineWidth=2.6; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo((x0+x)/2+(x-x0)*.25,(y0+y)/2-8,x,y); g.stroke(); g.save(); g.translate(x,y); g.rotate(rot); g.scale(s,s);
      const path=()=>{ g.beginPath(); g.moveTo(0,4); g.bezierCurveTo(12,-12,46,-8,50,24); g.bezierCurveTo(52,56,20,78,7,96); g.bezierCurveTo(3,108,3,124,1,142); g.lineTo(-1,142); g.bezierCurveTo(-3,124,-3,108,-7,96); g.bezierCurveTo(-20,78,-52,56,-50,24); g.bezierCurveTo(-46,-8,-12,-12,0,4); g.closePath(); };
      const f=g.createLinearGradient(-50,0,50,60); f.addColorStop(0,c[0]); f.addColorStop(.49,c[1]); f.addColorStop(.51,c[0]); f.addColorStop(1,c[1]); path(); g.fillStyle=f; g.fill(); g.strokeStyle='rgba(206,218,150,.6)'; g.lineWidth=1.1; for(const k of [-1,1]) for(let i=0;i<5;i++){ g.beginPath(); g.moveTo(0,10+i*15); g.quadraticCurveTo(k*20,6+i*14,k*(44-i*6),-2+i*15); g.stroke(); }
      g.lineWidth=2.4; g.beginPath(); g.moveTo(0,4); g.lineTo(0,128); g.stroke(); g.restore(); };
    const tone=[['#3f6d2c','#4f8036'],['#4a7a32','#5d8f3e'],['#335f29','#43722f'],['#5f8f3c','#74a349']];
    for(const o of [0,512]){ const X=o+256, tw=[]; for(let i=0;i<=8;i++) tw.push([X+Math.sin(i*.55+o)*22,6+i*36]); g.strokeStyle='#7d7458'; g.lineWidth=5; g.beginPath(); g.moveTo(...tw[0]); for(const p of tw) g.lineTo(...p); g.stroke();
      for(let i=0;i<19;i++){ const [x,y]=tw[Math.min(8,Math.floor(i*.46))], k=i%2?1:-1, out=i===18?6:40+q()*125; leaf(x,y,x+k*out,y+10+q()*36,.88+q()*.32,-k*(.12+q()*.55)*(i===18?.2:1),tone[Math.floor(q()*4)]); } } });
  leafT.wrapS=leafT.wrapT=THREE.ClampToEdgeWrapping;
  const uT={value:0}, uW={value:0}, leafM=new THREE.MeshStandardMaterial({map:leafT,emissive:0xffffff,emissiveMap:leafT,emissiveIntensity:0,alphaTest:.4,side:THREE.DoubleSide,roughness:.9,envMapIntensity:.35,vertexColors:true});
  // each leaf trembles by itself, most at the tip
  leafM.onBeforeCompile=sh=>{ sh.uniforms.uT=uT; sh.uniforms.uW=uW; sh.vertexShader='uniform float uT, uW;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    { float k=1.-uv.y, f=dot(position,vec3(7.3,5.1,6.7)); transformed+=vec3(sin(uT*5.3+f),.5*sin(uT*6.1+f*1.7),cos(uT*4.7+f*1.3))*k*uW; }`); };
  { const at=[], C=.45, box=new Map(), key=(x,y,z)=>(x+40)*10000+(y+40)*100+(z+40), cell=p=>[Math.floor(p.x/C),Math.floor(p.y/C),Math.floor(p.z/C)], many=(x,y,z)=>box.get(key(x,y,z))||0;
    for(let i=fixed;i<nodes.length;i++){ const o=nodes[i]; if(o.n>3) continue; for(let k=o.kids.length?3:6;k--;){ const p=o.p.clone().add(V((R()-.5)*.42,(R()-.35)*.2,(R()-.5)*.42)), s=.4+R()*.18; if(!clear(p.clone().add(V(0,-s*.45,0)),s*.6)) continue; at.push({p,s,d:o.d}); const c=key(...cell(p)); box.set(c,(box.get(c)||0)+1); } }
    const P=[],N=[],U=[],K=[],I=[], S=2, q=new THREE.Quaternion(), e=new THREE.Euler(), v=V(), nn=V(), col=new THREE.Color();
    for(const {p,s,d} of at){ const [x,y,z]=cell(p); nn.set(0,0,0); let over=0;
      // a leaf faces away from where the leaves are thickest, and is darker the more of them hang above it: that is what rounds out each mass and sets it off from the next
      for(let i=-1;i<2;i++) for(let j=-1;j<2;j++) for(let k=-1;k<2;k++){ const c=many(x+i,y+j,z+k); nn.x-=i*c; nn.y-=j*c; nn.z-=k*c; } for(let j=1;j<5;j++) over+=many(x,y+j,z)+.5*(many(x+1,y+j,z)+many(x-1,y+j,z)+many(x,y+j,z+1)+many(x,y+j,z-1));
      nn.normalize().add(V(0,.5,0)).normalize(); const lit=Math.exp(-over*.024), young=R()<.04*lit; col.setHSL(young?.13:.235-.045*lit-.03*R(),.14+.16*R(),.2+.68*lit+.1*R());
      const yaw=R()<.6?Math.atan2(d.x,d.z)+(R()-.5)*1.6:R()*6.283; q.setFromEuler(e.set(R()<.6?-1.0+R()*.6:-.35+R()*.6,yaw,(R()-.5)*.7,'YXZ')); const b=P.length/3, half=R()<.5?0:.5, flip=R()<.5;
      for(let j=0;j<=S;j++) for(let i=0;i<=S;i++){ const u=i/S, w=j/S; v.set((u-.5)*s,-w*s,-.22*s*(2*u-1)**2-.16*s*w*w).applyQuaternion(q).add(p); P.push(v.x-FORK.x,v.y-FORK.y,v.z-FORK.z); N.push(nn.x,nn.y,nn.z); U.push(half+(flip?1-u:u)*.5,1-w); K.push(col.r,col.g,col.b); }
      for(let j=0;j<S;j++) for(let i=0;i<S;i++){ const a=b+j*(S+1)+i; I.push(a,a+S+1,a+1,a+1,a+S+1,a+S+2); } }
    const g=new THREE.BufferGeometry(); for(const [n,a,s] of [['position',P,3],['normal',N,3],['uv',U,2],['color',K,3]]) g.setAttribute(n,new THREE.Float32BufferAttribute(a,s)); g.setIndex(I);
    const m=new THREE.Mesh(g,leafM); m.castShadow=m.receiveShadow=true; crown.add(m); }
  tree.userData.tick=t=>{ uT.value=t; uW.value=.006+.0035*Math.min(9,windAt(t,.7)); leafM.emissiveIntensity=.02+.13*Math.min(1,SKY_DAY); };

  // the soft shade on the ground round the foot
  const shade=new THREE.Mesh(new THREE.PlaneGeometry(5.6,5.2),new THREE.MeshBasicMaterial({map:ctex(128,128,(g,w,h)=>{ const r=g.createRadialGradient(w/2,h/2,1,w/2,h/2,w/2); r.addColorStop(0,'rgba(19,30,13,.42)'); r.addColorStop(1,'rgba(19,30,13,0)'); g.fillStyle=r; g.fillRect(0,0,w,h); }),transparent:true,depthWrite:false,opacity:NIGHT?.3:.7,polygonOffset:true,polygonOffsetFactor:-1}));
  shade.rotation.x=-Math.PI/2; shade.position.set(-.9,.013,-.8); tree.add(shade);
}
// {% endraw %}

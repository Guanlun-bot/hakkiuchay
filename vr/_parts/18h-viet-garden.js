// {% raw %}
/* ================= 第二進院子：越南（北越鄉村）庭院 =================
   水生照顧，阿荷說起南定老家的院子給的點子。中軸（過廳門到南廳門）與兩廂明間門前的橫向通道（也是集合點名排隊的地方，
   x 18.6–22.0）留空，東西只放在四個角落，邊緣故意不切齊：
   西北角（靠南廳、教室那側）假山水池，含笑一盆（11-npc.js）與水生、阿財站著說話的地方在池邊；
   東北角（靠南廳、東廂那側）三株檳榔、一口大水缸，往後退一點；
   靠過廳的兩角各三盆造型樹，放在磚座上。
   地面：草地換成紅磚埕（FIRST.lawn 的材質）。點每一樣東西看說明（texts 的 vg*）。 */
(function(){
  const G={pool:{x0:15.0,x1:17.7,z0:11.35,z1:13.25}};
  const M=(c,r=.85,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const add=(mesh,x,y,z,tag,p=scene)=>{ mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; if(tag){ mesh.userData=tag; pickables.push(mesh); } p.add(mesh); return mesh; };
  const cyl=(r1,r2,h,m,x,y,z,tag,p=scene,seg=14)=>add(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m),x,y,z,tag,p);
  const bx=(w,h,d,m,x,y,z,tag,p=scene)=>add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),x,y,z,tag,p);
  const lathe=(pts,m,x,y,z,tag,p=scene,seg=24)=>add(new THREE.Mesh(new THREE.LatheGeometry(pts.map(([a,b])=>new THREE.Vector2(a,b)),seg),m),x,y,z,tag,p);
  const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4242);

  // ---- 紅磚埕: square terracotta tiles (about 30 cm), mortar joints, each tile a little different
  const brickTex=ctex(512,512,(g,w,h)=>{ g.fillStyle='#958b7c'; g.fillRect(0,0,w,h); const n=8, s=w/n, R=(k=>()=>(k=(k*48271)%2147483647)/2147483647)(77);
    for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const v=R(), r=Math.round(138+v*30), gg=Math.round(84+v*18), b=Math.round(66+v*14); g.fillStyle=`rgb(${r},${gg},${b})`; g.fillRect(i*s+3,j*s+3,s-6,s-6);
      for(let k=0;k<40;k++){ g.fillStyle=`rgba(${R()<.5?'60,30,20':'210,150,110'},${.05+R()*.08})`; g.fillRect(i*s+3+R()*(s-10),j*s+3+R()*(s-10),2+R()*6,2+R()*5); } } });
  if(FIRST.lawn){ const L=FIRST, W=L.x1-L.x0+.6, D=L.z1-L.z0+.4; FIRST.lawn.material=std(brickTex,W/2.4,D/2.4,{roughness:.9}); }

  // ---- 假山水池 (non bộ in a bể cạn): a washed-stone basin, a rock mountain with a little banyan on top, a pagoda, a bridge,
  //      water lilies, a few fish
  { const P=G.pool, cx=(P.x0+P.x1)/2, cz=(P.z0+P.z1)/2, W=P.x1-P.x0, D=P.z1-P.z0, H=.5, T=.14, tag={type:'vgpool'};
    const rim=M(0xb6b1a5,.95), rimTop=M(0xc4bfb3,.9), water=M(0x2f4a3e,.08,{metalness:.1,transparent:true,opacity:.86});
    bx(W,H,T,rim,cx,H/2,P.z0+T/2,tag); bx(W,H,T,rim,cx,H/2,P.z1-T/2,tag); bx(T,H,D-2*T,rim,P.x0+T/2,H/2,cz,tag); bx(T,H,D-2*T,rim,P.x1-T/2,H/2,cz,tag);
    bx(W+.06,.05,T+.06,rimTop,cx,H+.025,P.z0+T/2); bx(W+.06,.05,T+.06,rimTop,cx,H+.025,P.z1-T/2); bx(T+.06,.05,D,rimTop,P.x0+T/2,H+.025,cz); bx(T+.06,.05,D,rimTop,P.x1-T/2,H+.025,cz);
    bx(W-2*T,.04,D-2*T,M(0x1e2a24,1),cx,.06,cz);
    const wm=new THREE.Mesh(new THREE.PlaneGeometry(W-2*T,D-2*T),water); wm.rotation.x=-Math.PI/2; add(wm,cx,H-.08,cz,tag);
    // rock: lumpy dodecahedra, porous grey
    const rockM=M(0x97938a,1), rockD=M(0x7f7b72,1);
    const rock=(r,sx,sy,sz,x,y,z,m=rockM)=>{ const g=new THREE.IcosahedronGeometry(r,2), a=g.attributes.position, K=new Map(); for(let i=0;i<a.count;i++){ const key=a.getX(i).toFixed(3)+a.getY(i).toFixed(3)+a.getZ(i).toFixed(3); if(!K.has(key)) K.set(key,.72+rnd()*.45); const k=K.get(key); a.setXYZ(i,a.getX(i)*k,a.getY(i)*k,a.getZ(i)*k); } g.computeVertexNormals();
      const o=add(new THREE.Mesh(g,m),x,y,z,tag); o.scale.set(sx,sy,sz); o.rotation.y=rnd()*6; return o; };
    const rx=cx-.15, rz=cz-.05;
    rock(.42,1.35,.55,1,rx+.1,H+.1,rz,rockD); rock(.3,1.3,.5,1.1,rx+.62,H+.06,rz+.12); rock(.22,1.2,.6,1,rx-.55,H+.05,rz+.2,rockD);   // the base
    rock(.27,.85,2.7,.8,rx,H+.62,rz); rock(.2,.9,2.2,.8,rx+.3,H+.45,rz+.12,rockD); rock(.19,1,1.7,.9,rx-.28,H+.33,rz+.1);              // the spires
    rock(.13,1,2.5,1,rx+.7,H+.33,rz+.12); rock(.1,1,1.8,1,rx-.6,H+.2,rz+.24,rockD); rock(.12,1,1,1,rx-.85,H+.02,rz-.3,rockD);
    // the banyan on the peak: a leaning trunk, roots over the rock, a flat canopy
    const bark=M(0x5e5246,.9), fig=M(0x2c5428,.75);
    const tr=new THREE.Group(); tr.position.set(rx+.02,H+1.25,rz); scene.add(tr);
    const t1=cyl(.045,.07,.42,bark,0,.18,0,null,tr,8); t1.rotation.z=.35; const t2=cyl(.03,.045,.3,bark,-.12,.46,0,null,tr,8); t2.rotation.z=-.5;
    for(const [a,l] of [[0,.55],[2.1,.7],[4,.48]]){ const r=cyl(.012,.018,l,bark,Math.cos(a)*.12,-l/2+.05,Math.sin(a)*.1,null,tr,5); r.rotation.z=Math.cos(a)*.35; r.rotation.x=-Math.sin(a)*.3; }
    for(const [x,y,z,r] of [[-.2,.62,0,.24],[.05,.58,.12,.2],[-.32,.5,-.14,.17],[.12,.48,-.13,.16],[-.1,.74,-.02,.15]]){ const c=add(new THREE.Mesh(new THREE.IcosahedronGeometry(r,1),fig),x,y,z,tag,tr); c.scale.y=.55; }
    // a little pagoda on the second peak, a stone bridge, a fisherman's hut
    const pagM=M(0xd9cfb8,.8), roofM=M(0x6a3b2a,.7);
    const pag=new THREE.Group(); pag.position.set(rx+.7,H+.62,rz+.12); scene.add(pag);
    for(let i=0;i<3;i++){ const s=1-i*.22; bx(.08*s,.07,.08*s,pagM,0,i*.1+.035,0,null,pag); const r=cyl(.001,.085*s,.04,roofM,0,i*.1+.09,0,null,pag,4); r.rotation.y=Math.PI/4; }
    const br=add(new THREE.Mesh(new THREE.TorusGeometry(.14,.018,4,10,Math.PI),pagM),rx-.48,H-.1,rz-.3,tag); br.rotation.y=.4;
    const hut=new THREE.Group(); hut.position.set(rx-.6,H+.37,rz+.24); scene.add(hut); bx(.07,.06,.06,pagM,0,.03,0,null,hut); const hr=cyl(.001,.07,.05,roofM,0,.085,0,null,hut,4); hr.rotation.y=Math.PI/4;
    // lilies
    const pad=M(0x3d6b2f,.6,{side:THREE.DoubleSide}), lotus=M(0xf0b8c8,.5);
    for(const [dx,dz,r] of [[.95,-.45,.08],[1.05,.35,.07],[-1.05,.4,.075],[.75,.5,.06],[-.9,-.5,.065]]){ const g=new THREE.CircleGeometry(r,14,.3,Math.PI*2-.3), m=new THREE.Mesh(g,pad); m.rotation.x=-Math.PI/2; m.rotation.z=rnd()*6; add(m,cx+dx,H-.075,cz+dz); }
    lathe([[0,0],[.025,.01],[.04,.035],[.03,.05]],lotus,cx+.95,H-.07,cz-.45,null,scene,8);
    // fish: a few orange ones circling
    const fishM=M(0xe07a2a,.5), fishW=M(0xf2e8da,.5), fish=[];
    for(let i=0;i<4;i++){ const f=new THREE.Group(); const b=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),i===2?fishW:fishM); b.scale.set(2,.7,.9); f.add(b);
      const tl=new THREE.Mesh(new THREE.ConeGeometry(.025,.05,4),i===2?fishW:fishM); tl.rotation.z=Math.PI/2; tl.position.x=.09; f.add(tl); scene.add(f); fish.push({f,a:i*1.6,r:.75+(i%2)*.18,w:(i%2?-.32:.27),y:H-.13-(i%3)*.04}); }
    ZL_ANIM.push(dt=>{ for(const F of fish){ F.a+=F.w*dt; const x=cx+Math.cos(F.a)*F.r, z=cz+Math.sin(F.a)*F.r*.55; F.f.position.set(x,F.y,z); F.f.rotation.y=-Math.atan2(Math.cos(F.a)*F.r*.55*Math.sign(F.w),-Math.sin(F.a)*F.r*Math.sign(F.w)); } });
    OB(P.x0,P.x1,P.z0,P.z1); }

  // ---- 檳榔 (cau): three slender grey trunks with a green crownshaft, a crown of feathery fronds, a bunch of nuts
  const frondTex=ctex(256,128,(g,w,h)=>{ g.clearRect(0,0,w,h); g.strokeStyle='#4f7a34'; g.lineWidth=3; g.beginPath(); g.moveTo(0,h/2); g.lineTo(w,h/2); g.stroke();
    for(let i=4;i<w-4;i+=5){ const l=(1-Math.abs(i/w-.45)*1.3)*h*.48; g.strokeStyle=i%10?'#5c8b3c':'#4a7330'; g.lineWidth=2.2; g.beginPath(); g.moveTo(i,h/2); g.lineTo(i+12,h/2-l); g.moveTo(i,h/2); g.lineTo(i+12,h/2+l); g.stroke(); } },{color:true});
  const frondM=new THREE.MeshStandardMaterial({map:frondTex,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.8});
  const frondGeo=(()=>{ const g=new THREE.PlaneGeometry(2.1,.8,10,1), a=g.attributes.position; for(let i=0;i<a.count;i++){ const u=(a.getX(i)+1.05)/2.1, w=a.getY(i)*(.4+.6*Math.sin(Math.PI*Math.min(1,u*1.1))); a.setXYZ(i,a.getX(i)+1.05,.35*u-1.2*u*u+w*.25*u,w); } g.computeVertexNormals(); return g; })();
  for(const [x,z,h,lean] of [[14.8,5.2,6.4,.05],[16.3,5.9,7.2,-.04],[15.4,7.2,5.8,.08]]){ const tag={type:'vgareca'}, g=new THREE.Group(); g.position.set(x,0,z); g.rotation.z=lean; g.rotation.x=lean*.6; scene.add(g);
    cyl(.085,.11,h,M(0x9a958a,.95),0,h/2,0,tag,g,10); for(let y=.4;y<h;y+=.32) cyl(.1-y*.003,.1-y*.003,.025,M(0x86817a,.95),0,y,0,null,g,10);
    cyl(.095,.1,.75,M(0x6b8a3e,.7),0,h+.37,0,tag,g,10);
    for(let i=0;i<9;i++){ const f=new THREE.Mesh(frondGeo,frondM); f.position.set(0,h+.72,0); f.rotation.order='YXZ'; f.rotation.y=i*.7+rnd()*.3; f.rotation.x=0; f.rotation.z=(i%3)*.12+rnd()*.15; g.add(f); f.castShadow=true; }
    for(let i=0;i<10;i++){ const a=i*.9; cyl(.035,.035,.05,M(i%3?0x5f7d2c:0xc9822e,.6),Math.cos(a)*.13,h-.05-(i%3)*.07,Math.sin(a)*.13,null,g,6); }
    OB(x-.15,x+.15,z-.15,z+.15); }

  // ---- 大水缸 with a wooden lid and a coconut-shell dipper (gáo dừa)
  { const J={x:17.6,z:4.95}, tag={type:'vgjar'};
    lathe([[0,0],[.28,0],[.38,.12],[.45,.38],[.44,.6],[.36,.82],[.3,.88],[.33,.9],[.33,.93],[0,.93]],M(0x5d3f27,.32),J.x,0,J.z,tag);
    cyl(.34,.34,.04,M(0x7a5a3a,.8),J.x,.95,J.z,tag); bx(.5,.03,.05,M(0x6a4c30,.8),J.x,.985,J.z);
    const dip=new THREE.Group(); dip.position.set(J.x+.08,1.0,J.z+.1); dip.rotation.y=.6; scene.add(dip);
    const sh=new THREE.Mesh(new THREE.SphereGeometry(.07,10,6,0,Math.PI*2,Math.PI/2,Math.PI/2),M(0x4a3020,.7,{side:THREE.DoubleSide})); sh.position.y=.07; dip.add(sh);
    const hd=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.38,5),M(0x8a6a44,.8)); hd.rotation.z=Math.PI/2; hd.position.set(.25,.07,0); dip.add(hd);
    OB(J.x-.45,J.x+.45,J.z-.45,J.z+.45); }

  // ---- 造型樹 (cây thế) on brick pedestals (đôn): a curving trunk, pads of foliage, and for some flowers or fruit
  const pedM=mBrick(.42,.5), capM=M(0xb3aa98,.9);
  const POTS={blue:M(0x2f4a6b,.3), brown:M(0x5a3a24,.32), green:M(0x5f6f4e,.35), cream:M(0xd8cdb4,.35)};
  const TREES=[
    {key:'vgtree1',x:22.75,z:14.25,pot:'blue',  leaf:0x2e5427,bark:0x5a4c40,size:1.1,lean:.5, extra:'roots'},            // 榕
    {key:'vgtree2',x:23.75,z:12.05,pot:'cream', leaf:0x4a7a35,bark:0x6a5540,size:.95,lean:-.4,extra:'cascade',dot:0xf4f0e4},  // 水梅
    {key:'vgtree3',x:24.55,z:13.95,pot:'brown', leaf:0x557f36,bark:0x6b5a46,size:.9, lean:.3, dot:0xf6f2e6},                 // 九里香
    {key:'vgtree4',x:22.8, z:5.2,  pot:'brown', leaf:0x3f6a2c,bark:0x5e4e3e,size:1.05,lean:-.45,dot:0xe8c33a,fruit:1},        // 楊桃
    {key:'vgtree5',x:23.85,z:7.55, pot:'green', leaf:0x3d6a2a,bark:0x6a5442,size:.95,lean:.4, dot:0xc8286e,many:1},           // 九重葛
    {key:'vgtree6',x:24.6, z:5.55, pot:'blue',  leaf:0x34592b,bark:0x584a3e,size:.85,lean:-.3}];                             // 雀梅
  for(const T of TREES){ const tag={type:T.key}, g=new THREE.Group(); g.position.set(T.x,0,T.z); g.rotation.y=rnd()*6; scene.add(g);
    bx(.44,.46,.44,pedM,0,.23,0,tag,g); bx(.5,.05,.5,capM,0,.485,0,null,g);
    const pm=POTS[T.pot]; bx(.6,.17,.4,pm,0,.6,0,tag,g); bx(.64,.03,.44,pm,0,.69,0,null,g); bx(.56,.02,.36,M(0x4a3a2c,1),0,.705,0,null,g);
    // trunk: a few cylinders along an S curve, thinning upward
    const bark=M(T.bark,.9), s=T.size; let r=.1*s;
    const pts=[[0,0,0],[T.lean*.25,.25,.05],[-T.lean*.15,.5,-.04],[T.lean*.3,.75,.03],[T.lean*.05,.95,0]].map(([a,b,c])=>[a*s,.7+b*s,c*s]);
    for(let i=1;i<pts.length;i++){ const [x0,y0,z0]=pts[i-1], [x1,y1,z1]=pts[i], L=Math.hypot(x1-x0,y1-y0,z1-z0), c=new THREE.Mesh(new THREE.CylinderGeometry(r*.8,r,L,7),bark);
      c.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2); r*=.82; c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(x1-x0,y1-y0,z1-z0).normalize()); c.castShadow=true; g.add(c); }
    if(T.extra==='roots') for(const a of [0,2,4]){ const c=cyl(.01,.016,.32,bark,Math.cos(a)*.1+pts[1][0],.85,Math.sin(a)*.08,null,g,5); c.rotation.z=Math.cos(a)*.2; }
    // pads: one at each bend and a crown, flattened
    const lm=M(T.leaf,.8), pads=[[pts[1],.2],[pts[2],.18],[pts[3],.2],[pts[4],.26]];
    if(T.extra==='cascade') pads.push([[pts[1][0]+.35*s,pts[1][1]-.22*s,0],.16],[[pts[1][0]+.5*s,pts[1][1]-.42*s,.04],.13]);
    for(const [[x,y,z],pr] of pads){ const side=x>=0?1:-1; for(let k=0;k<5;k++){ const gg=new THREE.IcosahedronGeometry(pr*s*(.75+rnd()*.35),1), a=gg.attributes.position, K=new Map(); for(let i=0;i<a.count;i++){ const key=a.getX(i).toFixed(3)+a.getY(i).toFixed(3)+a.getZ(i).toFixed(3); if(!K.has(key)) K.set(key,.82+rnd()*.3); const q=K.get(key); a.setXYZ(i,a.getX(i)*q,a.getY(i)*q,a.getZ(i)*q); } gg.computeVertexNormals();
      const c=add(new THREE.Mesh(gg,lm),x+side*(.06+rnd()*.22)*s,y+.03+rnd()*.05,z+(rnd()-.5)*.28*s,tag,g); c.scale.y=.38; } }
    if(T.dot){ const dm=M(T.dot,.5,T.fruit?{}:{emissive:T.dot,emissiveIntensity:.08}), n=T.many?36:T.fruit?7:22;
      for(let i=0;i<n;i++){ const [[x,y,z],pr]=pads[i%pads.length], side=x>=0?1:-1, a=rnd()*6.3, rr=pr*s*(.4+rnd()*.8);
        const d=new THREE.Mesh(T.fruit?new THREE.SphereGeometry(.03,8,6):new THREE.SphereGeometry(T.many?.025:.015,6,4),dm); if(T.fruit) d.scale.set(.8,1.3,.8);
        d.position.set(x+side*.2*s+Math.cos(a)*rr,y+(T.fruit?-.05:.04)+rnd()*.06,z+Math.sin(a)*rr*.7); g.add(d); } }
    OB(T.x-.3,T.x+.3,T.z-.3,T.z+.3); }

  // ---- click texts (the back office can override them: texts › vg*)
  for(const [key,title,body] of [
    ['vgpool','假山水池','洗石子砌的淺池，中間一座假山，山頂長一株小榕樹，半山有小塔，池邊一座小橋。池裡種睡蓮，養幾條魚。阿荷說，南定老家的院子裡也有一座。'],
    ['vghanxiao','含笑','水生叔養了多年的含笑，從前種在地上，院子改了以後移進大釉缸裡。白天開，傍晚收，夜裡最香。'],
    ['vgareca','檳榔','三株檳榔樹，細細高高的。北越的鄉下，家家院子都種。'],
    ['vgjar','水缸','大陶缸接雨水，上面擱一支椰殼做的水瓢。水生叔澆花就從這裡舀。'],
    ['vgtree1','榕','磚座上一盆榕，幹斜出，氣根垂到盆面。'],
    ['vgtree2','水梅','水梅一盆，枝條往盆外垂下，開細碎的白花。'],
    ['vgtree3','九里香','九里香一盆，開白花，香氣淡淡的。'],
    ['vgtree4','楊桃','楊桃一盆，枝上掛著幾顆小楊桃。'],
    ['vgtree5','九重葛','九重葛一盆，修成曲幹，開滿桃紅色的花。'],
    ['vgtree6','雀梅','雀梅一盆，老幹，小葉密密的。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
})();
// {% endraw %}

// {% raw %}
/* ================= 宅外地上的東西 =================
   接在 19-land.js 之後：門前水塘的岸、水草、水柳；路（中華路、羅灣路、巷弄、步道）；斗安大橋；房子（照推定圖的位置、方向、大小和種類，
   造型是幾種原型）；樹、竹圍、山上的林子；光電板；遠山與海；夜裡村子的燈。位置全部讀 TWP.J（vr/douan/near.json），不在這裡手寫。
   大批重複的東西一律用 InstancedMesh 切成方塊，看不到的方塊不畫；手機（POCKET）數量減到三分之一左右。 */
{ const {U,LAND,RAND,vnoise,hash2,reflect}=window.__LAND, ss=THREE.MathUtils.smoothstep, J=TWP.J, Y=TWP.heightAt;
  const M=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}), C1=new THREE.Color(), C2=new THREE.Color(), m4=new THREE.Matrix4(), q=new THREE.Quaternion(), v=new THREE.Vector3(), s=new THREE.Vector3(), E=new THREE.Euler();
  const show=(o,mirror)=>{ o.raycast=()=>{}; scene.add(o); ZL_DYN.push(o); if(mirror) reflect(o); return o; };
  // 一批同樣的東西，切成 size 公尺見方的塊；每件 {x,y,z,yaw,sx,sy,sz,c}（c 是顏色數字）
  const scatter=(geo,mat,L,size,mirror,cast)=>{ if(POCKET) size*=2.5; const B=new Map(); for(const o of L){ const k=Math.floor(o.x/size)+','+Math.floor(o.z/size); (B.get(k)||B.set(k,[]).get(k)).push(o); }
    for(const l of B.values()){ const im=new THREE.InstancedMesh(geo,mat,l.length); l.forEach((o,i)=>{ q.setFromEuler(E.set(0,o.yaw||0,0)); m4.compose(v.set(o.x,o.y,o.z),q,s.set(o.sx,o.sy,o.sz)); im.setMatrixAt(i,m4); im.setColorAt(i,C1.copy(o.c)); }); im.computeBoundingSphere(); im.castShadow=!!cast; im.receiveShadow=!!cast; show(im,mirror); } };
  const tint=(a,b,k)=>new THREE.Color(a).lerp(C2.setHex(b),k);
  // 合成一個幾何：[幾何, 顏色]
  const join=L=>{ const P=[], N=[], K=[]; for(let [g,c] of L){ g=g.index?g.toNonIndexed():g; const p=g.attributes.position, n=g.attributes.normal; C1.set(c); for(let i=0;i<p.count;i++){ P.push(p.getX(i),p.getY(i),p.getZ(i)); N.push(n.getX(i),n.getY(i),n.getZ(i)); K.push(C1.r,C1.g,C1.b); } }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); return g; };
  const bx=(w,h,d,x,y,z)=>new THREE.BoxGeometry(w,h,d).translate(x,y,z);
  const LESS=LITE?.2:POCKET?.35:1;

  // ================= 門前的水塘 =================
  { const PD=TWP.POND, WY=TWP.WY, Z=t=>PD.Z0+(PD.Z1-PD.Z0)*t;
    const sheet=(z0,z1,nz,nk,f,o)=>{ const pos=[],col=[],idx=[]; for(let i=0;i<=nz;i++){ const z=z0+(z1-z0)*i/nz; for(let k=0;k<=nk;k++){ const [x,y,h,a]=f(z,k/nk); pos.push(x,y,z); C1.setHex(h[0]).lerp(C2.setHex(h[1]),h[2]); col.push(C1.r,C1.g,C1.b,a); if(i<nz&&k<nk){ const n=i*(nk+1)+k; idx.push(n,n+nk+1,n+1,n+1,n+nk+1,n+nk+2); } } } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,4)); g.setIndex(idx); g.computeVertexNormals(); const me=new THREE.Mesh(g,o); me.receiveShadow=true; return show(me); };
    // 水色：中間深的橄欖綠，靠岸轉成泥水的褐色（很薄的一層，底下的水面仍然有波紋和倒影）
    const w=sheet(PD.Z0,PD.Z1,120,24,(z,k)=>{ const a=PD.SO(z)-.35, b=PD.NO(z)+.35, x=a+(b-a)*k, d=Math.min(x-a,b-x), t=ss(d+2*(vnoise(x*.3,z*.3)-.5),.2,8); return [x,WY+.04,[0x6d6442,0x3a4a30,t],.84-.26*t]; },new THREE.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-40})); w.renderOrder=2;
    const gm=M(0xffffff,{vertexColors:true,side:THREE.DoubleSide});
    const G=(x,z,d)=>[0x5b5238,vnoise(x*.16,z*.16)>.5?0x77794a:0x66743f,ss(d+1.2*(vnoise(x*.7,z*.7)-.5),.2,1.8)];
    for(const sd of[0,1]) sheet(PD.Z0-9,PD.Z1+9,166,14,(z,k)=>{ const zc=Math.max(PD.Z0,Math.min(PD.Z1,z)), off=Math.abs(z-zc)/9, a=PD.SO(zc), b=PD.NO(zc), mid=(a+b)/2, i=off>0?mid:sd?b-.4:a+.4, o0=sd?PD.no2(zc):PD.so2(zc), o=mid+(o0-mid)*Math.sqrt(Math.max(0,1-off*off)), x=i+(o-i)*k*k, d=off>0?off*9:Math.abs(x-i); return [x,WY-.02+.1*ss(d,0,2.2)-.2*ss(k,.9,1),G(x,z,d),1]; },gm);
    const tuft=(n,wd,sp,up)=>{ const p=[]; for(let i=0;i<n;i++){ const a=i*2.4, r=.05+.03*(i%3), dx=Math.cos(a), dz=Math.sin(a), le=sp*(.5+.25*(i%4)), h=up+.07*(i%5); p.push(dx*r-dz*wd,0,dz*r+dx*wd, dx*r+dz*wd,0,dz*r-dx*wd, dx*(r+le),h,dz*(r+le)); } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(p.map((_,i)=>i%3===1?.9:.25),3)); return g; };
    const dm=M(0xffffff,{side:THREE.DoubleSide}), put=(L,x,y,z,w,h,a,b)=>L.push({x,y,z,yaw:RAND()*6.28,sx:w,sy:h,sz:w,c:tint(a,b,RAND())});
    const side=(z,sd,d)=>sd?PD.NO(z)-d:PD.SO(z)+d, open=z=>ss(z,-22,-10)*(1-ss(z,30,42));   // d>0 在水裡、d<0 在岸上；宅前這一段岸邊開闊，水草低
    // 挺水植物：成片，東南水灣和北岸凹處最厚
    { const L=[]; for(let i=0;i<26000*LESS&&L.length<7000*LESS;i++){ const z=Z(RAND()), sd=RAND()<.5?0:1, wd=PD.NO(z)-PD.SO(z), den=sd?ss(vnoise(z*.09,5),.38,.62):(1-open(z))*ss(vnoise(z*.09,9),.3,.55), marsh=ss(z,58,78), band=1.5+6*den*vnoise(z*.21,sd*7+2)+7*marsh, d=-1.4+RAND()*(band+1.4); if(d>wd*.5||RAND()>Math.max(den,marsh*.9)) continue; const h=(1.3+RAND()*1.1)*(1-.45*Math.max(0,d)/band); put(L,side(z,sd,d),-.14,z,h*1.05,h,0x55703a,0x98a058); } scatter(tuft(10,.028,.3,.72),dm,L,36,true); }
    { const L=[]; for(let i=0;i<20000*LESS;i++){ const z=Z(RAND()), sd=RAND()<.5?0:1, o=Math.abs(sd?PD.no2(z)-PD.NO(z):PD.SO(z)-PD.so2(z)), d=.4+RAND()*(o-.6), x=side(z,sd,-d); if(x<70.5&&sd===0||LAND.EXR.some(r=>x>r.x0-.4&&x<r.x1+.4&&z>r.z0-.4&&z<r.z1+.4)||sd===0&&Math.abs(z-3.8)<.9||sd===0&&Math.abs(z-15.6)<1.1) continue; const k=vnoise(x*.13,z*.13), h=(.3+.75*RAND()*k)*(sd===0?1-.5*open(z):1); put(L,x,-.08,z,.6+h,h,k>.5?0x6d803e:0x557034,0x8f9a52); }
      for(const {p,nx,nz,width} of TWP.COURSES[TWP.RIVERS.findIndex(r=>r.id==='gou')]) for(let k=0;k<12*LESS;k++){ const sd=RAND()<.5?1:-1, d=width+.1+2.2*RAND()*RAND(), t=(RAND()-.5)*3.4, h=.4+.8*RAND(); put(L,p.x+nx*sd*d-nz*t,-.14,p.z+nz*sd*d+nx*t,.5+h*.6,h,0x5a7038,0x92995a); }
      scatter(tuft(9,.04,.7,.6),dm,L,36); }
    // 浮葉：只在避風的淺灣
    { const pg=new THREE.CircleGeometry(.17,9,.25,5.8), L=[]; pg.rotateX(-Math.PI/2); for(const[z0,sd,d0,rz,rx,n]of[[-30,0,5,8,3,420],[52,1,5,9,3.2,520],[14,0,6.5,4,1.5,90],[70,0,4,6,2,240]]) for(let i=0;i<n*LESS;i++){ const a=RAND()*6.28, r=Math.sqrt(RAND()), z=z0+Math.cos(a)*r*rz, x=side(z,sd,d0+Math.sin(a)*r*rx); if(vnoise(x*.6,z*.6)<.36) continue; const w=.6+RAND()*.9; L.push({x,y:WY+.05+.01*RAND(),z,yaw:RAND()*6.28,sx:w,sy:1,sz:w,c:tint(0x55703a,0x8a8f4a,RAND())}); } scatter(pg,dm,L,60); }
    // 北岸一叢水柳斜向水面，東邊山腳雜木，宅前只留一棵苦楝
    { const LP=[], tk=M(0x5e5040), wood=[], limb=(a,b,r0,r1)=>{ v.subVectors(b,a); const l=v.length(), g=new THREE.CylinderGeometry(r1,r0,l,7); g.translate(0,l/2,0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize())); g.translate(a.x,a.y,a.z); wood.push([g,0xffffff]); };
      const tree=(x,z,h,wd,lean,dark)=>{ const b=new THREE.Vector3(x,-.2,z), f=new THREE.Vector3(x+lean*.35,h*.42,z+(RAND()-.5)*.5); limb(b,f,.035*h,.024*h); for(let k=0;k<9;k++){ const a=k*2.4+RAND(), r=wd*(k?.3+.35*RAND():.1), t=new THREE.Vector3(f.x+lean*.5+Math.cos(a)*r,h*(.5+.42*RAND()),f.z+Math.sin(a)*r); limb(f,t,.016*h,.006*h); const rr=wd*(.36+.16*RAND()); for(let i=0;i<260*Math.max(.4,LESS);i++){ const u=RAND()*2-1, g=RAND()*6.28, e=Math.sqrt(1-u*u)*rr*(.75+.35*RAND()); LP.push([t.x+Math.cos(g)*e,t.y+u*rr*.85-(e/rr)*.25,t.z+Math.sin(g)*e,u,dark]); } } };
      [[-36,1,-2.0,6.2,2.9,-1.6],[-30,1,-2.6,7.4,3.4,-1.8],[-22,1,-2.2,5.6,2.6,-1.5],[-15,1,-4.5,6.8,3.1,-1],[61,1,-6,7.5,3.3,0],[69,1,-9,8.6,3.8,0],[79,1,-7,6.8,3,0],[84,0,-5,7.8,3.5,0],[73,0,-6,6.2,2.8,0],[-41,0,-4,5.4,2.5,0],[36,0,-6.5,7,3.3,.3]].forEach(([z,sd,d,h,wd,ln])=>tree(side(z,sd,d),z,h,wd,ln,sd));
      tk.vertexColors=true; show(new THREE.Mesh(join(wood),tk),true); const k0=POCKET?1.5:1;
      const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(.13*k0,.36*k0),dm,LP.length); LP.forEach((p,i)=>{ q.setFromEuler(E.set(RAND()*1.2-.6,RAND()*6.28,RAND()*1.6-.8)); const k=.9+RAND()*.7; m4.compose(v.set(p[0],p[1],p[2]),q,s.set(k,k,k)); im.setMatrixAt(i,m4); im.setColorAt(i,C1.setHex(0x40582c).lerp(C2.setHex(p[4]?0x8a9c56:0x748c46),.2+.4*(p[3]+1)*RAND())); }); im.computeBoundingSphere(); show(im,true); } }

  // 大門外的空地
  { const g=new THREE.BoxGeometry(16.5,.1,26).translate(61.75,-.07,9.8); const m=new THREE.Mesh(g,M(0xa08f70)); m.receiveShadow=true; show(m); }

  if(J){
    // ================= 路 =================
    const NEAR_ROAD=new Set(), rk=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
    const LOOK={p:w=>[[-w/2,-w/2+.35,0x6b6b69],[-w/2+.35,-w/2+.5,0xe4e2da],[-w/2+.5,-.17,0x55565a],[-.17,-.05,0xd9b23a],[-.05,.05,0x55565a],[.05,.17,0xd9b23a],[.17,w/2-.5,0x55565a],[w/2-.5,w/2-.35,0xe4e2da],[w/2-.35,w/2,0x6b6b69]], x:w=>[[-w/2,-.06,0x5f605f],[-.06,.06,0xd9b23a],[.06,w/2,0x5f605f]], stair:w=>[[-w/2,w/2,0x9a968c]], trail:w=>[[-w/2,w/2,0x8f7c5a]], farm:w=>[[-w/2,w/2,0x9f9a8c]]};
      const ROADM=M(0xffffff,{vertexColors:true}); { const mat=ROADM; mat.polygonOffset=true; mat.polygonOffsetFactor=-1; mat.polygonOffsetUnits=-6;
      const BK=new Map(), bucket=(x,z)=>{ const k=Math.floor(x/320)+','+Math.floor(z/320); return BK.get(k)||BK.set(k,{P:[],K:[],I:[],N:[]}).get(k); };
      for(const [k,w,,P] of J.lines){ const cs=(LOOK[k]||(a=>[[-a/2,a/2,0xa5a196]]))(w), S=[], step=k==='p'||k==='x'?5:4;
        for(let i=0;i<P.length-1;i++){ const a=P[i], b=P[i+1], n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/step)); for(let t=0;t<n;t++) S.push([a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n]); } S.push(P[P.length-1]);
        // 橫著一排點，每點貼著自己那裡的地面（路基已經削平，差不了多少）
        let prev=null; S.forEach((p,i)=>{ const a=S[Math.max(0,i-1)], b=S[Math.min(S.length-1,i+1)], l=Math.hypot(b[0]-a[0],b[1]-a[1])||1, nx=-(b[1]-a[1])/l, nz=(b[0]-a[0])/l, o=TWP.fieldOut(p[0],p[1]), g=[-1,-.5,0,.5,1].map(t=>Y(p[0]+nx*t*w/2,p[1]+nz*t*w/2)), mid=Math.max(...g), y=o<=0?-.012:mid+({trail:.04,p:.15,x:.12}[k]||.08); NEAR_ROAD.add(rk(p[0],p[1]));
          const row=[]; for(const [u0,u1,c] of cs) for(const u of [u0,u1]) row.push([p[0]+nx*u,k==='trail'&&o>0?Y(p[0]+nx*u,p[1]+nz*u)+.06:y,p[1]+nz*u,c]); const low=[-1,1].map(t=>[p[0]+nx*t*(w/2+.25),y-.5,p[1]+nz*t*(w/2+.25),0x77705c]);
          if(prev){ const B=bucket(p[0],p[1]), quad=(a,b,c,d,f)=>{ const n=B.P.length/3; for(const q of [a,b,c,d]){ B.P.push(q[0],q[1],q[2]); C1.setHex(q[3]).multiplyScalar(.93+.12*hash2(q[0]*.7,q[2]*.7)); B.K.push(C1.r,C1.g,C1.b); B.N.push(0,1,0); } B.I.push(n,n+1,n+2,n,n+2,n+3); };
            for(let j=0;j<row.length;j+=2) quad(prev.row[j],prev.row[j+1],row[j+1],row[j]); if(k!=='trail'&&o>0){ const a={...0}; quad([...prev.low[0]],[...prev.row[0].slice(0,3),0x77705c],[...row[0].slice(0,3),0x77705c],[...low[0]]); const z=row.length-1; quad([...prev.row[z].slice(0,3),0x77705c],[...prev.low[1]],[...low[1]],[...row[z].slice(0,3),0x77705c]); } }
          prev={row,low}; }); }
      mat.side=THREE.DoubleSide;
      for(const B of BK.values()){ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(B.P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(B.N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(B.K,3)); g.setIndex(B.I); const m=new THREE.Mesh(g,mat); m.receiveShadow=true; show(m); } }

    // ================= 斗安大橋 =================
    { const B=TWP.BR, L=B.L, yaw=Math.atan2(B.ux,B.uz), tilt=Math.atan2(B.ya-B.yb,L), parts=[], W=B.hw*2, len=Math.hypot(L,B.ya-B.yb)+1;
      parts.push([bx(W,.9,len,0,-.47,0),0xaaa69b],[bx(W-1.6,.04,len,0,-.005,0),0x56575a],[bx(.14,.03,len,0,.025,0),0xd9b23a]);
      for(const sd of[-1,1]){ parts.push([bx(.3,.45,len,sd*(W/2-.15),.2,0),0xc2beb2],[bx(.1,.1,len,sd*(W/2-.15),1.02,0),0xb0493a]); for(let d=-len/2+2;d<len/2;d+=4) parts.push([bx(.1,.62,.1,sd*(W/2-.15),.72,d),0xb0493a]); parts.push([bx(1,1.1,len,sd*(W/2-2),-1.4,0),0x9a968b]); }
      const g=join(parts); g.rotateX(tilt); g.rotateY(yaw); g.translate((B.ax+B.bx)/2,(B.ya+B.yb)/2,(B.az+B.bz)/2);
      const P=[]; for(let d=22;d<L-10;d+=36){ const x=B.ax+B.ux*d, z=B.az+B.uz*d, top=B.y(d)-1.8, bot=Y(x,z)-3, h=top-bot; if(h<2) continue; for(const a of[-2.7,2.7]) P.push([new THREE.CylinderGeometry(.85,.95,h,12).translate(x-B.uz*a,bot+h/2,z+B.ux*a),0xa39f94]); P.push([bx(W-1,1,1.9,0,0,0).rotateY(yaw).translate(x,top,z),0xa39f94]); TWP.foot(x,z,3.8,1.1,yaw); }
      show(new THREE.Mesh(g,M(0xffffff,{vertexColors:true}))); if(P.length) show(new THREE.Mesh(join(P),M(0xffffff,{vertexColors:true}))); }

    // ================= 房子 =================
    // 原型的單位是 1×1×1（面寬、高、進深），正面朝 +z；牆是白的，染上每棟自己的顏色；往下多伸一截當地基
    const HT={}; { const gable=(y,h,c,o=.06)=>{ const sh=new THREE.Shape(); sh.moveTo(-.5-o,0); sh.lineTo(0,h); sh.lineTo(.5+o,0); sh.lineTo(-.5-o,0); const g=new THREE.ExtrudeGeometry(sh,{depth:1+o*1.2,bevelEnabled:false}); g.rotateY(Math.PI/2); g.translate(-.5-o*.6,y,0); return [g,c]; }, D=0x3b4146, base=bx(1,.9,1,0,-.42,0);
      const win=(x,y,w,h,z=.503)=>[bx(w,h,.02,x,y,z*Math.sign(z)*Math.sign(z)),D];
      const low=(roof,c)=>join([[bx(.96,.66,.92,0,.33,0),0xffffff],[base.clone().scale(1,.8,1),0x8d887c],gable(.64,.36,roof),[bx(.16,.46,.02,0,.25,.465),c],[bx(.17,.2,.02,-.3,.38,.465),D],[bx(.17,.2,.02,.3,.38,.465),D],[bx(.17,.2,.02,-.25,.38,-.465),D],[bx(.17,.2,.02,.25,.38,-.465),D]]);
      HT.tin=low(0x8c5a48,0x6b5238); HT.grey=low(0x7c8184,0x5d6468); HT.tile=low(0xa4573a,0x5a3a26); HT.jp=low(0x4b4a4a,0x5d452f);
      const town=(n,top)=>{ const L=[[bx(1,.97,.94,0,.485,-.03),0xffffff],[base,0x8d887c],[bx(1,.03,1.03,0,.985,0),0xd8d4c8],[bx(.9,.8/n,.03,0,.42/n,.44),0x4a4640]]; for(let f=1;f<n;f++){ L.push([bx(.8,.42/n,.02,0,(f+.52)/n,.443),D],[bx(1,.06/n,.12,0,(f+.05)/n,.46),0xcfcabd],[bx(.3,.36/n,.02,-.25,(f+.5)/n,-.503),D],[bx(.3,.36/n,.02,.25,(f+.5)/n,-.503),D]); } L.push([bx(.05,1/n,.08,-.475,.5/n,.47),0xe3dfd4],[bx(.05,1/n,.08,.475,.5/n,.47),0xe3dfd4]); if(top) L.push([bx(.9,.16,.5,0,1.07,-.2),0x8fa0a0],[bx(.98,.02,.56,0,1.16,-.2),0x5c7f78]); return join(L); };
      HT.town2=town(2,false); HT.town3=town(3,true); HT.hall=town(2,false);
      HT.temple=join([[bx(.9,.55,.8,0,.275,-.05),0xb04a36],[bx(1.05,.12,1.05,0,-.02,0),0xb8b2a4],[bx(1,.5,1,0,-.3,0),0x9a9487],gable(.55,.3,0xc9702c,.1),[bx(.5,.1,.06,0,.87,0),0x3f8f6e],[bx(.06,.5,.06,-.4,.27,.42),0x8f3a2a],[bx(.06,.5,.06,.4,.27,.42),0x8f3a2a],[bx(.22,.4,.02,0,.2,.36),0x52251a]]);
      HT.church=join([[bx(.9,.55,.95,0,.275,0),0xffffff],[base,0x9a9487],gable(.55,.3,0x7e4a3a,.05),[bx(.3,1,.2,0,.5,.45),0xffffff],[bx(.04,.3,.04,0,1.12,.45),0x6b6b6b],[bx(.16,.04,.04,0,1.17,.45),0x6b6b6b],[bx(.13,.3,.02,0,.16,.56),0x5a3a26]]); }
    const WALL=window.__NEAR_WALL=[0xe9e4d6,0xded6c4,0xcfd6d2,0xe6d3c0,0xd8cfc2,0xc9cbc4,0xe8dcc4], HL={}, LIT=[]; const seat=(x,z,yaw,w,d)=>{ const ca=Math.cos(yaw), sa=Math.sin(yaw); let y=1e9, yh=-1e9; for(const a of[-.45,0,.45]) for(const b of[-.45,0,.45]){ const g=Y(x+ca*a*w+sa*b*d,z-sa*a*w+ca*b*d); y=Math.min(y,g); yh=Math.max(yh,g); } return Math.min(yh,y+1.6)+.12; }, add=(t,x,z,yaw,w,h,d,c)=>{ const y=seat(x,z,yaw,w,d), ca=Math.cos(yaw), sa=Math.sin(yaw); (HL[t]||(HL[t]=[])).push({x,y,z,yaw,sx:w,sy:h,sz:d,c:new THREE.Color(c)}); TWP.foot(x,z,w/2,d/2,yaw); if(hash2(x,z)<.6) LIT.push([x+sa*(d/2+.4),y+2.2,z+ca*(d/2+.4)]); };
    const parts=([x,z,t,a,w,d],add)=>{ const yaw=Math.PI/2-a, r=hash2(x*.37,z*.53), c=WALL[Math.floor(r*7)], r2=hash2(z*.91,x*.17);
      if(t==='shop'||t==='row'||t==='back'){ const n=r2<.55?2:3; add(n===2?'town2':'town3',x,z,yaw,w,n*3.3,d,c); }
      else if(t==='ami') add(r2<.45?'tin':r2<.75?'grey':'town2',x,z,yaw,w,r2<.75?4.6:6.4,d,c);
      else if(t==='tem') add('temple',x,z,yaw,w,Math.min(9,w*.75),d,0xffffff); else if(t==='ch') add('church',x,z,yaw,w,8.5,d,0xf2efe6);
      else if(t==='j'||t==='dorm') add('jp',x,z,yaw,w,5,d,0xa98d6a); else if(t==='sch'||t==='pub'||t==='st') add('hall',x,z,yaw,w,7.2,d,c);
      else if(t==='bar') add('tile',x,z,yaw,w,7.5,d,0xd9cbb0); else if(t==='tw') add('town3',x,z,yaw,w,12,d,0xd8d4c8); else if(t==='farm'){ if(r2<.5) add('tile',x,z,yaw,w,4.8,d,c); else add('town2',x,z,yaw,w,6.6,d,c); }
      else if(t==='shed'||t==='fac') add('grey',x,z,yaw,w,t==='fac'?8:4.2,d,0xb9bcb8);
      // 三合院：正身加兩邊護龍
      else { const ca=Math.cos(yaw), sa=Math.sin(yaw), at=(u,q)=>[x+ca*u+sa*q,z-sa*u+ca*q], dd=Math.min(7,d*.36), [x0,z0]=at(0,-d/2+dd/2); add('tile',x0,z0,yaw,w,4.8,dd,c); for(const e of[-1,1]){ const ww=Math.min(5,w*.24), l=d-dd-.6, [x1,z1]=at(e*(w/2-ww/2),dd/2+.3); add('tile',x1,z1,yaw-e*Math.PI/2,l,4,ww,c); } } };
    for(const h of J.houses) if(TWP.fieldOut(h[0],h[1])>=Math.max(h[4],h[5])/2+2) parts(h,add);
    const KIT=window.__NEAR={HT,parts,seat,M,join,bx,tint,scatter,show}; { const mat=KIT.hm=M(0xffffff,{vertexColors:true}); for(const t in HL) scatter(HT[t],mat,HL[t],240,false,false); }
    // 夜裡的燈：村子裡亮著的窗和路燈
    { for(const [k,,,P] of J.lines) if(k==='p'||k==='x'||k==='st') for(let i=0,acc=0;i<P.length-1;i++){ const a=P[i], b=P[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]); for(let d=45-acc;d<l;d+=45){ const x=a[0]+(b[0]-a[0])*d/l, z=a[1]+(b[1]-a[1])*d/l; if(TWP.fieldOut(x,z)>0) LIT.push([x,Y(x,z)+5.5,z]); } acc=(acc+l)%45; }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(LIT.flat(),3)); const pm=new THREE.PointsMaterial({color:0xffc27a,size:2.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}), pts=new THREE.Points(g,pm); show(pts); ZL_ANIM.push(()=>{ const o=Math.max(0,1-SKY_DAY*2.2)*.9; pm.opacity=o; pts.visible=o>.02; }); }

    // ================= 光電板 =================
    Object.assign(KIT,{LOOK,ROADM}); if(J.pv?.length){ const g=KIT.pv=join([[bx(36,.08,5.2,0,0,0).rotateX(.17).translate(0,2.2,0),0x26415f],[bx(36.2,.05,5.4,0,-.06,0).rotateX(.17).translate(0,2.2,0),0xa9b2ba],...[-16,-8,0,8,16].flatMap(x=>[[bx(.14,2.6,.14,x,.6,1.6),0x9aa0a4],[bx(.14,3.1,.14,x,.9,-1.6),0x9aa0a4]])]);
      // 板子東西向一長排、面向南（−x）
      const L=J.pv.filter(([x,z])=>TWP.fieldOut(x,z)>21&&!TWP.blocked(x,z,8)).map(([x,z])=>({x,y:Math.max(Y(x,z-16),Y(x,z),Y(x,z+16)),z,yaw:-Math.PI/2,sx:1,sy:1,sz:1,c:new THREE.Color(0xffffff)})); scatter(g,M(0xffffff,{vertexColors:true}),L,200); }

    // ================= 樹 =================
    { const ball=(n,seed,rough=0)=>{ const g=new THREE.IcosahedronGeometry(1,n), p=g.attributes.position, K=[], N=[]; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const k=.8+.42*vnoise(v.x*2.1+seed,v.z*2.1+v.y*1.7+seed)+rough*.45*(vnoise(v.x*5+seed*3,v.z*5+v.y*4)-.5); N.push(v.x,v.y*.8+.35,v.z); v.multiplyScalar(k); if(v.y<-.45) v.y=-.45; p.setXYZ(i,v.x,v.y,v.z); const b=.58+.42*ss(v.y,-.5,.8)+.14*(vnoise(v.x*5+seed,v.z*5)-.5)+rough*.5*(vnoise(v.x*5+seed*3,v.z*5+v.y*4)-.5); K.push(b,b,b*.95); } g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); return g; };
      const mat=M(0xffffff,{vertexColors:true}), near=[], lone=[], far=[], poles=[], tall=[];
      const roadBy=(x,z)=>NEAR_ROAD.has(rk(x,z))||NEAR_ROAD.has(rk(x+5,z))||NEAR_ROAD.has(rk(x-5,z))||NEAR_ROAD.has(rk(x,z+5))||NEAR_ROAD.has(rk(x,z-5));
      const WOOD=new Set(['hill','mtn','wind'].map(k=>J.kinds.indexOf(k))), one=(x,z,r,to)=>to.push({x,y:Y(x,z)+r*(to===near?.75:.35),z,yaw:RAND()*6.28,sx:r,sy:r*(.8+.35*RAND()),sz:r*(.9+.25*RAND()),c:tint(0x3c5a2a,RAND()<.25?0x8a9a4c:0x5f7f3a,RAND())});
      // 山上的林子：離宅子近的地方一棵一棵，遠的一叢一叢
      for(let i=0;i<(POCKET?5200:22000)*(LITE?.5:1);i++){ const a=RAND()*6.283, R=130+Math.pow(RAND(),.62)*1250, x=19+Math.cos(a)*R, z=9.8+Math.sin(a)*R; if(!TWP.inNear(x,z)||!WOOD.has(TWP.kindAt(x,z))||TWP.fieldOut(x,z)<9||roadBy(x,z)||TWP.blocked(x,z,5)||vnoise(x*.02,z*.02)<.3) continue; if(R<520&&!POCKET) one(x,z,2.2+2.6*RAND(),near); else one(x,z,(POCKET?7:4.5)+4*RAND(),far); }
      for(const [x,z,r] of J.trees){ if(TWP.fieldOut(x,z)<4||TWP.blocked(x,z,1)) continue; const R=Math.min(5,Math.max(2,r*.55)); poles.push({x,y:Y(x,z)-.3,z,sx:1,sy:R*1.25,sz:1,c:new THREE.Color(0x6a5a46)}); one(x,z,R,lone); lone[lone.length-1].y=Y(x,z)+R*1.35; TWP.foot(x,z,.25,.25,0); }
      for(const [x0,z0,x1,z1] of J.bamboo){ const l=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(l/3)); for(let k=0;k<=n;k++){ const x=x0+(x1-x0)*k/n+RAND()-.5, z=z0+(z1-z0)*k/n+RAND()-.5; if(TWP.fieldOut(x,z)<3||TWP.blocked(x,z,1)||roadBy(x,z)) continue; tall.push({x,y:Y(x,z)+3.2,z,yaw:RAND()*6.28,sx:1.9,sy:5.4+2*RAND(),sz:1.9,c:tint(0x6f8a3e,0x93a552,RAND())}); } }
      const pole=join([[new THREE.CylinderGeometry(.16,.24,1,6).translate(0,.5,0),0xffffff]]);
      scatter(ball(1,3),mat,near,160); scatter(ball(POCKET?1:3,5,.9),mat,lone,240); scatter(ball(POCKET?0:1,11),mat,far,300); scatter(ball(1,7),mat,tall,240); scatter(pole,mat,poles,240); Object.assign(KIT,{ball,tm:mat,pole}); TWP.TREES=[near.length,far.length]; }

    // ================= 遠山與海 =================
    { const W=190, N=148, P=[], K=[], I=[], Hx=(i,j)=>TWP.FARH[j*W+i], mx=i=>-10+(i*379/189+.5)*.05, my=j=>-2.4+(j*295/147+.5)*.05, step=POCKET?2:1, cols=[], rows=[]; for(let i=0;i<W;i+=step) cols.push(i); for(let j=0;j<N;j+=step) rows.push(j);
      const inn=(x,z,m)=>x>TWP.X0+m&&x<TWP.X1-m&&z>TWP.Z0+m&&z<TWP.Z1-m;
      for(const j of rows) for(const i of cols){ const x=(7.84-my(j))*1000+19, z=(mx(i)-6.5)*1000+9.8, h=Hx(i,j), sl=Math.hypot(Hx(Math.min(W-1,i+1),j)-Hx(Math.max(0,i-1),j),Hx(i,Math.min(N-1,j+1))-Hx(i,Math.max(0,j-1)))/200; P.push(x,h<=0?-J.E0-6:h-J.E0-(inn(x,z,0)?14:0),z);
        const plain=1-ss(sl,.04,.16), n=vnoise(x*.004,z*.004), n2=vnoise(x*.0013+5,z*.0013); C1.setHex(0x3f5f2e).lerp(C2.setHex(0x5f7a40),n); C1.lerp(C2.setHex(0x6b7a55),ss(h,1300,2600)*.6); C1.lerp(C2.setHex(n2>.55?0x9a9a5c:0x7f9a58).multiplyScalar(.85+.3*hash2(i,j)),plain); K.push(C1.r,C1.g,C1.b); }
      const n=cols.length; for(let b=0;b<rows.length-1;b++) for(let a=0;a<n-1;a++){ const k=b*n+a, t=[k,k+1,k+n,k+n+1]; if(t.every(q=>inn(P[q*3],P[q*3+2],0))) continue; if(t.every(q=>P[q*3+1]<-J.E0-5)) continue; I.push(k,k+n,k+1,k+1,k+n,k+n+1); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); g.setIndex(I); g.computeVertexNormals();
      const m=M(0xffffff,{vertexColors:true,side:THREE.DoubleSide}); m.onBeforeCompile=sh=>{ sh.uniforms.uSkyH={value:skyHorizon}; sh.vertexShader='varying vec3 vFP;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vFP=(modelMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader='varying vec3 vFP; uniform vec3 uSkyH;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','{ float hz=1.-exp(-length(vFP-cameraPosition)/5200.); outgoingLight=mix(outgoingLight,uSkyH,smoothstep(.06,.95,hz)*.86); }\n#include <opaque_fragment>'); };
      const far=new THREE.Mesh(g,m); far.frustumCulled=false; show(far,true); KIT.hazeM=m;
      // 全鄉的地載進來之後，那一塊的遠山拿掉
      KIT.sink=()=>{ const A=g.attributes.position, In=k=>TWP.inWorld(A.getX(k),A.getZ(k)), L=[]; for(let q=0;q<I.length;q+=3) if(!(In(I[q])&&In(I[q+1])&&In(I[q+2]))) L.push(I[q],I[q+1],I[q+2]); for(let k=0;k<A.count;k++) if(In(k)&&!inn(A.getX(k),A.getZ(k),0)) A.setY(k,A.getY(k)-14); A.needsUpdate=true; g.setIndex(L); };
      const sg=new THREE.PlaneGeometry(40000,24000,40,24); sg.rotateX(-Math.PI/2); sg.translate(0,-J.E0-.15,13000); const c=sg.attributes.position.count; sg.setAttribute('dep',new THREE.Float32BufferAttribute(new Float32Array(c).fill(4.5),1)); sg.setAttribute('flow',new THREE.Float32BufferAttribute(new Float32Array(c*2),2)); sg.setAttribute('rapid',new THREE.Float32BufferAttribute(new Float32Array(c),1)); show(new THREE.Mesh(sg,window.__LAND.sea())); }
  }
}
// {% endraw %}

// {% raw %}
/* ================= 宅外地上的東西 =================
   接在 19-land.js 之後：門前水塘的岸、水草、水柳；路（中華路、羅灣路、巷弄、步道）；斗安大橋；房子（照推定圖的位置、方向、大小和種類，
   造型是幾種原型）；樹、竹圍、山上的林子；光電板；遠山與海；夜裡村子的燈。位置全部讀 TWP.J（vr/douan/near.json），不在這裡手寫。
   大批重複的東西一律用 InstancedMesh 切成方塊，看不到的方塊不畫；手機（POCKET）數量減到三分之一左右。 */
{ const {U,LAND,RAND,vnoise,hash2,reflect}=window.__LAND, ss=THREE.MathUtils.smoothstep, J=TWP.J, Y=TWP.heightAt;
  // 遠了淡進天色（和地面同一個算法），山和房子才分得出遠近
  const haze=sh=>{ sh.uniforms.uSkyH={value:skyHorizon}; sh.fragmentShader='uniform vec3 uSkyH;\n'+sh.fragmentShader.replace('#include <opaque_fragment>','{ float hz=1.-exp(-length(vViewPosition)/5200.); outgoingLight=mix(outgoingLight,uSkyH,smoothstep(.06,.95,hz)*.92); }\n#include <opaque_fragment>'); }, NEARBY=[];
  const M=(c,o={})=>{ const m=new THREE.MeshLambertMaterial({color:c,...o}); m.onBeforeCompile=haze; return m; }, C1=new THREE.Color(), C2=new THREE.Color(), m4=new THREE.Matrix4(), q=new THREE.Quaternion(), v=new THREE.Vector3(), s=new THREE.Vector3(), E=new THREE.Euler();
  const show=(o,mirror)=>{ o.raycast=()=>{}; scene.add(o); ZL_DYN.push(o); NEARBY.push(o); if(mirror) reflect(o); return o; };
  // 一批同樣的東西，切成 size 公尺見方的塊；每件 {x,y,z,yaw,sx,sy,sz,c}（c 是顏色數字）
  const scatter=(geo,mat,L,size,mirror,cast)=>{ if(POCKET) size*=2.5; const B=new Map(); for(const o of L){ const k=Math.floor(o.x/size)+','+Math.floor(o.z/size); (B.get(k)||B.set(k,[]).get(k)).push(o); }
    for(const l of B.values()){ const im=new THREE.InstancedMesh(geo,mat,l.length); l.forEach((o,i)=>{ q.setFromEuler(E.set(0,o.yaw||0,0)); m4.compose(v.set(o.x,o.y,o.z),q,s.set(o.sx,o.sy,o.sz)); im.setMatrixAt(i,m4); im.setColorAt(i,C1.copy(o.c)); }); im.computeBoundingSphere(); im.castShadow=!!cast; im.receiveShadow=!!cast; show(im,mirror); } };
  const tint=(a,b,k)=>new THREE.Color(a).lerp(C2.setHex(b),k);
  // 合成一個幾何：[幾何, 顏色]
  const join=L=>{ const P=[], N=[], K=[], A=[]; let has=false; for(let [g,c,f] of L){ if(f) has=true; g=g.index?g.toNonIndexed():g; const p=g.attributes.position, n=g.attributes.normal; C1.set(c); for(let i=0;i<p.count;i++){ P.push(p.getX(i),p.getY(i),p.getZ(i)); N.push(n.getX(i),n.getY(i),n.getZ(i)); K.push(C1.r,C1.g,C1.b); A.push(f||0); } }
    const g=new THREE.BufferGeometry(); if(has) g.setAttribute('aF',new THREE.Float32BufferAttribute(A,1)); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); return g; };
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
  { const g=new THREE.BoxGeometry(16.5,.1,26).translate(61.75,-.07,9.8); const m=new THREE.Mesh(g,M(0x56575a)); m.receiveShadow=true; show(m);   /* 從大門到路上也是柏油 */
    { const B=window.__WAYS.buf(61.75,9.8); window.__WAYS.strip(window.__WAYS.apron([61.75,9.8,0,26,16.5]),()=>true,()=>B); if(B.I.length){ const o=window.__WAYS.mesh(B); o.receiveShadow=true; show(o); } } }

  if(J){
    // ================= 路 =================
    const NEAR_ROAD=new Set(), rk=(x,z)=>Math.floor(x/8)+','+Math.floor(z/8);
    const WY=window.__WAYS, BK=new Map(), bucket=(x,z)=>{ const a=Math.floor(x/320), b=Math.floor(z/320), k=a+','+b; return BK.get(k)||BK.set(k,WY.buf(a*320+160,b*320+160)).get(k); }; WY.addCuts(J.cuts); WY.setCls(J.lines); WY.addRoads(J.lines); const gapR=WY.roadGap;
    for(const l of J.lines){ WY.strip(l,()=>true,bucket); const P=l[3]; for(let i=0;i<P.length-1;i++){ const a=P[i], b=P[i+1], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/4)||1; for(let t=0;t<=n;t++) NEAR_ROAD.add(rk(a[0]+(b[0]-a[0])*t/n,a[1]+(b[1]-a[1])*t/n)); } }
    for(const q of J.aprons||[]) if(TWP.fieldOut(q[0],q[1])>8) WY.strip(WY.apron(q),()=>true,bucket); for(const q of J.dit||[]) if(TWP.fieldOut(q[0],q[1])>4) WY.ditch(q,bucket(q[0],q[1])); WY.soak(J.canal); for(const q of J.canal||[]) if(TWP.fieldOut(q[1],q[2])>6) WY.canal(q,bucket(q[1],q[2])); for(const q of J.pads||[]) if(TWP.fieldOut(q[0],q[1])>4) WY.pad(q,bucket(q[0],q[1])); for(const B of BK.values()) if(B.I.length){ const o=WY.mesh(B); o.receiveShadow=true; show(o); }

    // ================= 斗安大橋 =================
    { const B=TWP.BR, L=B.L, yaw=Math.atan2(B.ux,B.uz), tilt=Math.atan2(B.ya-B.yb,L), parts=[], W=B.hw*2, len=Math.hypot(L,B.ya-B.yb)+1;
      parts.push([bx(W,.9,len,0,-.47,0),0xaaa69b],[bx(W-1.6,.04,len,0,-.005,0),0x56575a]);
      for(const sd of[-1,1]){ parts.push([bx(.3,.45,len,sd*(W/2-.15),.2,0),0xc2beb2],[bx(.1,.1,len,sd*(W/2-.15),1.02,0),0xb0493a]); for(let d=-len/2+2;d<len/2;d+=4) parts.push([bx(.1,.62,.1,sd*(W/2-.15),.72,d),0xb0493a]); parts.push([bx(1,1.1,len,sd*(W/2-2),-1.4,0),0x9a968b]); }
      const g=join(parts); g.rotateX(tilt); g.rotateY(yaw); g.translate((B.ax+B.bx)/2,(B.ya+B.yb)/2,(B.az+B.bz)/2);
      const P=[]; for(let d=22;d<L-10;d+=36){ const x=B.ax+B.ux*d, z=B.az+B.uz*d, top=B.y(d)-1.8, bot=Y(x,z)-3, h=top-bot; if(h<2) continue; for(const a of[-2.7,2.7]) P.push([new THREE.CylinderGeometry(.85,.95,h,12).translate(x-B.uz*a,bot+h/2,z+B.ux*a),0xa39f94]); P.push([bx(W-1,1,1.9,0,0,0).rotateY(yaw).translate(x,top,z),0xa39f94]); TWP.foot(x,z,3.8,1.1,yaw); }
      show(new THREE.Mesh(g,M(0xffffff,{vertexColors:true}))); if(P.length) show(new THREE.Mesh(join(P),M(0xffffff,{vertexColors:true}))); }

    // ================= 房子 =================
    // 原型的單位是 1×1×1（面寬、高、進深），正面朝 +z；牆是白的，染上每棟自己的顏色；往下多伸一截當地基
    // 第三個數字是這一面的材質，畫在 houseMat 裡：1 牆（窗、冷氣、鐵窗、水漬）、2 店面或鐵捲門、3 瓦、4 浪板、5 平屋頂、6 木板牆、7 廟牆
    const HT={}; { const gable=(y,h,c,o=.06,f=3)=>{ const sh=new THREE.Shape(); sh.moveTo(-.5-o,0); sh.lineTo(0,h); sh.lineTo(.5+o,0); sh.lineTo(-.5-o,0); const g=new THREE.ExtrudeGeometry(sh,{depth:1+o*1.2,bevelEnabled:false}); g.rotateY(Math.PI/2); g.translate(-.5-o*.6,y,0); return [g,c,f]; }, base=bx(1.004,.9,1.004,0,-.452,0);
      const low=(roof,c,f,wall=1)=>join([[bx(.96,.66,.92,0,.33,0),0xffffff,wall],[base.clone().scale(1,.8,1),0x8d887c],gable(.64,.36,roof,.06,f),[bx(.02,.03,1.06,0,1.0,0).rotateY(Math.PI/2),c]]);
      HT.tin=low(0x8c5a48,0x6b5238,4); HT.grey=low(0x7c8184,0x5d6468,4); HT.tile=low(0xa4573a,0x5a3a26,3); HT.jp=low(0x4b4a4a,0x5d452f,3,6);
      // 透天厝：樓上一整面，一樓往內縮成騎樓（a）；寬的公家房子一樓不縮
      const town=(n,arc)=>{ const L=[], fl=1/n; if(arc) L.push([bx(1,1-fl,.94,0,fl+(1-fl)/2,-.03),0xffffff,1],[bx(1,fl,.8,0,fl/2,-.1),0xffffff,2],[bx(.07,fl,.045,-.465,fl/2,.415),0xe9e6de],[bx(.07,fl,.045,.465,fl/2,.415),0xe9e6de],[bx(1,.004,.14,0,fl-.002,.37),0xbdb8ac]); else L.push([bx(1,1,.94,0,.5,-.03),0xffffff,1]);
        L.push([base,0x8d887c]); for(let f=1;f<n;f++) L.push([bx(1,.05*fl,.1,0,(f+.02)*fl,.47),0xcfcabd],[bx(.98,.2*fl,.008,0,(f+.14)*fl,.516),f%2?0xd8d3c6:0xb9bdb8]);
        L.push([bx(1.01,.05*fl,.98,0,1.0,-.02),0xd8d4c8],[bx(.96,.004,.9,0,1+.026*fl,-.03),0x8d9a8e,5]); for(const [w,d,x,z] of [[1,.02,0,.455],[1,.02,0,-.49],[.03,.93,-.485,-.03],[.03,.93,.485,-.03]]) L.push([bx(w,.24*fl,d,x,1+.12*fl,z),0xffffff]); return join(L); };
      HT.town2=town(2,true); HT.town3=town(3,true); HT.town4=town(4,true); HT.hall=town(2,false); HT.loft=join([[bx(1,.8,1,0,.4,0),0xd8dcda,4],[bx(1.08,.05,1.1,0,.85,0).rotateX(.05),0xe4e8e6,4]]);
      HT.tank=join([[new THREE.CylinderGeometry(.55,.55,1.35,10).translate(0,1.25,0),0xc3c9cc],[new THREE.ConeGeometry(.56,.22,10).translate(0,2.03,0),0xb4babd],...[1.25].map(y=>[new THREE.CylinderGeometry(.565,.565,.05,10,1,true).translate(0,y,0),0x8f979b]),...[[-.4,-.4],[.4,-.4],[-.4,.4],[.4,.4]].map(([x,z])=>[bx(.06,.6,.06,x,.3,z),0x7f8588])]);
      HT.temple=join([[bx(.9,.55,.8,0,.275,-.05),0xb04a36,7],[bx(1.05,.12,1.05,0,-.02,0),0xb8b2a4],[bx(1,.5,1,0,-.3,0),0x9a9487],gable(.55,.3,0xc9702c,.1),[bx(.5,.07,.05,0,.87,0),0x3f8f6e],...[-1,1].flatMap(k=>[[bx(.16,.035,.05,k*.33,.9,0).rotateZ(k*.02),0xc9702c],[bx(.07,.03,.04,k*.52,.95,0).rotateZ(k*.5),0x3f8f6e],[bx(.035,.5,.035,k*.17,.27,.42),0x6e6a62]]),[bx(.06,.5,.06,-.4,.27,.42),0x8f3a2a],[bx(.06,.5,.06,.4,.27,.42),0x8f3a2a],[bx(.9,.07,.03,0,.5,.44),0x2f6b5a],[bx(.22,.4,.02,0,.2,.36),0x52251a]]);
      HT.church=join([[bx(.9,.55,.95,0,.275,0),0xffffff,1],[base,0x9a9487],gable(.55,.3,0x7e4a3a,.05),[bx(.3,1,.2,0,.5,.45),0xffffff],[bx(.04,.3,.04,0,1.12,.45),0x6b6b6b],[bx(.16,.04,.04,0,1.17,.45),0x6b6b6b],[bx(.13,.3,.02,0,.16,.56),0x5a3a26]]); }
    // 牆面：窗、鐵窗、冷氣、磁磚、水漬、鐵捲門都在這裡照實際公尺數畫，房子再寬窗子也不會被拉長；夜裡一部分的窗亮著
    const NITE={value:0}; ZL_ANIM.push(()=>{ NITE.value=Math.max(0,Math.min(1,1-SKY_DAY*2.2)); });
    const houseMat=()=>{ const m=new THREE.MeshLambertMaterial({color:0xffffff,vertexColors:true}); m.onBeforeCompile=sh=>{ haze(sh); sh.uniforms.uNite=NITE;
      sh.vertexShader='attribute float aF; varying vec3 vP,vO; flat varying vec3 vSz; flat varying float vF,vH;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vF=aF; vO=normal; vSz=vec3(1.); vH=.5;
        #ifdef USE_INSTANCING
          vSz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz)); vH=fract(sin(dot(floor(instanceMatrix[3].xz*2.)+floor(modelMatrix[3].xz*2.),vec2(.1271,.3117)))*4375.85);
        #else
          vF=0.;
        #endif
        vP=position*vSz;`);
      sh.fragmentShader=`varying vec3 vP,vO; flat varying vec3 vSz; flat varying float vF,vH; uniform float uNite; vec3 glow;
        float h1(vec2 p){ p=fract(p*vec2(.1031,.1030)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x); }
        float n1(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
        float bx2(vec2 p, vec2 c, vec2 r, float a){ vec2 d=abs(p-c)-r; return 1.-smoothstep(-a,a,max(d.x,d.y)); }
        vec3 facade(vec3 col){ glow=vec3(0.); int k=int(vF+.5); if(k==0) return col; bool side=abs(vO.x)>.5, top=abs(vO.y)>.6; float u=side?vP.z:vP.x, W=side?vSz.z*.94:vSz.x, y=vP.y, a=max(fwidth(u),fwidth(y))*.75+.001, H=h1(vec2(vH*917.,3.)), far=1.-smoothstep(.02,.07,a);
          if(k==3||k==4){ float s=k==3?.26:.19, q=vP.x/s, r=.5+.5*cos(q*6.2832); float fx=1.-smoothstep(.25,.7,fwidth(q)); col*=mix(.9,.72+.36*r,fx)*(.82+.3*n1(vP.xz*.5+vH*50.)); if(k==3&&!side){ float v=vP.z/.3; col*=1.-.22*step(.86,fract(v))*(1.-smoothstep(.2,.6,fwidth(v))); } if(k==4) col=mix(col,vec3(.24,.09,.04),.5*smoothstep(.62,.85,n1(vP.xz*vec2(.8,.25)+vH*90.))); return col; }
          if(k==5||top) return col*(.72+.4*n1(vP.xz*.6+vH*30.))*(.9+.16*n1(vP.xz*3.));
          if(k==7){ float q=fract(vP.x/1.9); return col*(.86+.2*n1(vec2(u,y)*2.))*mix(1.,.7,step(y,1.)); }
          float fh=vSz.y>7.9&&vSz.y<8.1||vSz.y<6.?30.:3.3, fl=floor(y/fh); if(vSz.y<6.) fh=3.3; float fy=y-fl*fh, grime=n1(vec2(u*.9+vH*40.,y*.28)), id=fl*7.+(side?(vO.x>0.?3.:5.):(vO.z>0.?0.:9.));
          vec3 wall=col*(.86+.22*grime); bool bare=H>.62&&(side||vO.z<0.); if(bare) wall=mix(vec3(.56,.55,.52),wall,.35)*(.88+.2*grime);
          if(side&&H>.3&&H<.42&&vSz.y>6.){ wall=mix(vec3(.38,.5,.5),vec3(.5,.52,.5),vH)*(.8+.2*cos(u/.2*6.2832)*(1.-smoothstep(.06,.2,a)))*(.85+.25*grime); }   // 側面包浪板
          else if(!bare&&H<.5&&k==1&&vSz.y>6.){ vec2 t=vec2(u/.22,y/.07); t.x+=.5*mod(floor(t.y),2.); vec2 e=abs(fract(t)-.5); float j=max(step(.455,e.x),step(.4,e.y))*(1.-smoothstep(.006,.025,a)); wall*=1.-.22*j; wall*=.94+.12*h1(floor(t))*(1.-smoothstep(.01,.04,a)); }
          if(k==6){ float b=fract(y/.24); wall=mix(vec3(.25,.16,.09),vec3(.36,.25,.15),h1(vec2(floor(y/.24),vH*9.)))*(.75+.25*smoothstep(0.,.25,b)); if(y>2.) wall=vec3(.72,.69,.6)*(.85+.2*grime); }
          wall*=.72+.28*smoothstep(0.,1.1,y); wall*=1.-.2*smoothstep(.45,.9,n1(vec2(u*3.1+vH*70.,y*.13)))*smoothstep(0.,3.,y)*(bare?.6:.35);   // 下緣的髒、往下流的水漬
          float cw=W/max(1.,floor(W/(k==2?3.1:3.)+.35)), cu=(u+W*.5)/cw, ci=floor(cu), cx=(fract(cu)-.5)*cw; float r=h1(vec2(ci+id*13.,vH*531.)), r2=h1(vec2(ci*3.+id*5.+1.,vH*277.));
          if(k==2&&!side&&vO.z>0.){   // 一樓店面：鐵捲門、玻璃門，或敞開的店
            float gw=cw*.5-.16; vec2 q=vec2(cx,fy); float op=bx2(q,vec2(0.,1.35),vec2(gw,1.35),a); vec3 c;
            if(r<.5){ float rib=fract(y/.09); c=mix(vec3(.5,.52,.52),mix(vec3(.3,.42,.46),vec3(.55,.5,.42),r2),step(.5,r2))*(.8+.2*rib*(1.-smoothstep(.02,.06,a)))*(.88+.2*grime); }
            else { float depth=smoothstep(0.,2.7,fy); vec3 inr=mix(vec3(.16,.14,.12),vec3(.34,.31,.27),depth)*(.9+.2*n1(vec2(u*1.3+r*50.,fy*2.))); float sh=step(.5,fract(fy/.45))*.12*step(fy,2.); inr+=vec3(.3,.22,.14)*sh*h1(vec2(floor(u*5.),floor(fy/.45)+r*9.)); c=inr; if(r>.62){ float fr=max(1.-bx2(vec2(cx,fy),vec2(0.,1.3),vec2(gw-.06,1.26),a),max(step(abs(cx),.035),step(abs(abs(cx)-gw*.5),.025)))*far; c=mix(c*.8+vec3(.08,.1,.11),vec3(.62,.64,.65),fr); } glow=mix(vec3(1.,.93,.78),vec3(.85,.95,1.),step(.6,r2))*(.16+.5*depth)*(.8+.3*n1(vec2(u*2.,fy*2.)))*op*(.12+.88*uNite); }
            wall=mix(wall*.9,c,op); return wall; }
          float has=step(side?.62:vO.z<0.?.22:.1,r)*step(1.9,W)*step(1.2,vSz.y*(vSz.y<6.?.64:1.)-fl*fh); if(k==2) has*=step(.6,r2);
          float ww=min(cw*.5-.22,side?.62:.55+.5*H+.18*r2), wh=side||vO.z<0.?.5:.62+.12*H; vec2 wc=vec2((vSz.y<6.&&!side&&vO.z>0.)?0.:0.,1.55); vec2 q=vec2(cx,fy);
          if(vSz.y<6.&&!side&&vO.z>0.&&ci==floor(W/cw*.5)){ float d=bx2(q,vec2(0.,1.05),vec2(.62,1.05),a), pn=step(.05,abs(cx)); return mix(wall,mix(vec3(.2,.1,.07),vec3(.34,.2,.13),vH)*(.7+.3*pn)*(.85+.2*n1(q*6.)),d); }   // 平房的大門
          float win=bx2(q,wc,vec2(ww,wh),a)*has, fr=bx2(q,wc,vec2(ww+.07,wh+.07),a)*has; vec3 frc=H<.4?vec3(.66,.68,.69):H<.7?vec3(.3,.22,.16):vec3(.22,.24,.25);
          float cur=step(.45,r2), cv=smoothstep(.1,.5,abs(cx)/ww+.25*r); vec3 gl=mix(vec3(.05,.07,.08),vec3(.2,.27,.32),smoothstep(-wh,wh,fy-wc.y)*.8+.2*n1(q*2.+r*9.)); gl=mix(gl,mix(vec3(.5,.46,.38),vec3(.4,.46,.44),r)*(.8+.2*cos(cx*40.)*far),cur*cv*.7); gl*=1.-.45*smoothstep(wh-.3,wh,fy-wc.y);
          float mul=max(step(abs(cx),.03),step(abs(fy-wc.y-wh*.45),.02)*step(.5,H)); gl=mix(gl,frc,mul*far);
          wall*=1.-.35*bx2(q,wc-vec2(0.,wh+.22),vec2(ww+.05,.1),.1)*has; wall=mix(wall,frc*.95,fr); wall=mix(wall,gl,win);
          if(h1(vec2(vH*77.,id))>.55&&has>0.&&vSz.y>6.){ float gr=max(step(.86,fract(cx/.15+.5)),step(.93,fract(fy/.5)))*bx2(q,wc,vec2(ww+.1,wh+.12),a)*(1.-smoothstep(.015,.05,a)); wall=mix(wall,vec3(.7,.71,.7),gr*.85); }   // 鐵窗
          float lit=step(.58,h1(vec2(ci*5.+id,vH*613.)))*uNite; glow=mix(vec3(1.,.72,.4),vec3(.9,.95,.85),step(.7,r))*win*(1.-mul*far)*lit*(.34+.3*r2)*(1.-.35*cur*cv);
          float acx=ww+.5; if(r2>.5&&has>0.&&cw*.5>ww+.85&&vSz.y>6.){ vec2 c=vec2(acx,1.05); float b=bx2(q,c,vec2(.38,.27),a); float fan=smoothstep(.22+a,.22-a,length(q-c-vec2(-.09,0.))); wall=mix(wall,mix(vec3(.72,.72,.69),vec3(.16),fan*(.55+.3*step(.5,fract(length(q-c-vec2(-.09,0.))/.05)))),b); wall*=1.-.3*bx2(q,c-vec2(0.,.55),vec2(.22,.26),.15)*(1.-b); }   // 冷氣室外機
          return wall; }\n`+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb=facade(diffuseColor.rgb);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=glow;'); }; return m; };
    /* 臺灣街屋的顏色：白和淺灰的小方磚最多，再來是淡綠、粉紅、水藍的磁磚，洗石子、水泥，少數磚紅和褐色的二丁掛 */
    const WALL=window.__NEAR_WALL=[0xf1f2ee,0xe6e9e7,0xf4f2ea,0xdfe3e2,0xd3d9da,0xd2e6da,0xbfdccd,0xf0cfd0,0xe4b8bc,0xbcd6e6,0xa4c4dc,0xcbc9c2,0xb9b8b2,0xa8a7a2,0xece4cc,0xf0e8b8,0xc29a8a,0xb5a592,0xd9dce4,0xb2ccc6,0xe9ece8,0xf3f3ef], HL={}, LIT=[]; const seat=(x,z,yaw,w,d)=>{ const ca=Math.cos(yaw), sa=Math.sin(yaw); let y=1e9, yh=-1e9; for(const a of[-.45,0,.45]) for(const b of[-.45,0,.45]){ const g=Y(x+ca*a*w+sa*b*d,z-sa*a*w+ca*b*d); y=Math.min(y,g); yh=Math.max(yh,g); } return Math.min(yh,y+1.6)+.12; }, add=(t,x,z,yaw,w,h,d,c)=>{ const y=seat(x,z,yaw,w,d), ca=Math.cos(yaw), sa=Math.sin(yaw); (HL[t]||(HL[t]=[])).push({x,y,z,yaw,sx:w,sy:h,sz:d,c:new THREE.Color(c)}); TWP.foot(x,z,w/2,d/2,yaw); if(hash2(x,z)<.6) LIT.push([x+sa*(d/2+.4),y+2.2,z+ca*(d/2+.4)]); };
    const parts=([x,z,t,a,w,d],add)=>{ const yaw=Math.PI/2-a, r=hash2(x*.37,z*.53), c=WALL[Math.floor(r*WALL.length)], r2=hash2(z*.91,x*.17), ca=Math.cos(yaw), sa=Math.sin(yaw), at=(u,q)=>[x+ca*u+sa*q,z-sa*u+ca*q], front=(k,ww,h,dd,cc)=>{ const [x1,z1]=at(0,(d-dd)/2); add(k,x1,z1,yaw,ww,h,dd,cc); };
      // 店屋、街屋：寬的拆成一間一間的透天厝，高低、顏色、深淺各不相同
      if(t==='shop'||t==='row'||t==='back'){ const m=Math.max(1,Math.round(w/(t==='back'?6.5:6))), u=w/m; for(let i=0;i<m;i++){ const e=hash2(x*.91+i*3.1,z*.77), n=e<.4?2:e<.9?3:4, dd=Math.min(d,Math.max(9,d*(.8+.2*hash2(z+i,x)))), [x1,z1]=at((i+.5-m/2)*u,(d-dd)/2); add('town'+n,x1,z1,yaw,u-.04,n*3.3,dd,WALL[Math.floor(hash2(x+i*7.7,z)*WALL.length)]); } }
      else if(t==='ami'){ const ww=Math.min(w,9+4*r), dd=Math.min(d,8+3*r2); if(r2<.7) front(r2<.4?'tin':'grey',ww,4.8,dd,c); else front('town2',Math.min(ww,8),6.6,dd,c); }
      else if(t==='tem') add('temple',x,z,yaw,w,Math.min(9,w*.75),d,0xffffff); else if(t==='ch') add('church',x,z,yaw,w,8.5,d,0xf2efe6);
      else if(t==='j'||t==='dorm') front('jp',Math.min(w,t==='j'?13:w),5,Math.min(d,9),0xa98d6a);
      else if(t==='sch'){ const dd=Math.min(13,d*.3); { const [x1,z1]=at(0,-d/2+dd/2); add('hall',x1,z1,yaw,w*.9,9.9,dd,0xe6d8c4); } if(w>50&&d>40) for(const e of[-1,1]){ const [x1,z1]=at(e*(w*.45-dd/2),dd*.2); add('hall',x1,z1,yaw-e*Math.PI/2,d*.45,6.6,dd,0xe0cdb8); } }
      else if(t==='pub'||t==='st') add('hall',x,z,yaw,w,6.6,d,c);
      else if(t==='bar') add('tile',x,z,yaw,w,5.9,d,0xd9cbb0); else if(t==='tw') add('town4',x,z,yaw,w,13.2,d,0xd8d4c8); else if(t==='farm'&&r2>=.5) front('town2',8+3*r,6.6,10.5,c);
      else if(t==='shed'||t==='fac') add('grey',x,z,yaw,w,t==='fac'?8:4.2,d,0xb9bcb8);
      // 三合院：正身加兩邊護龍
      else { const dd=Math.min(7,d*.36), [x0,z0]=at(0,-d/2+dd/2); add('tile',x0,z0,yaw,w,4.8,dd,c); for(const e of[-1,1]){ const ww=Math.min(5,w*.24), l=d-dd-.6, [x1,z1]=at(e*(w/2-ww/2),dd/2+.3); add('tile',x1,z1,yaw-e*Math.PI/2,l,4,ww,c); } } };
    for(const h of J.houses) if(TWP.fieldOut(h[0],h[1])>=Math.max(h[4],h[5])/2+2) parts(h,add);
    const KIT=window.__NEAR={NITE,hash2,HT,parts,seat,M,join,bx,tint,scatter,show}; { const mat=KIT.hm=houseMat();
      // 屋頂上的東西：不鏽鋼水塔、鐵皮加蓋，照實際大小
      /* 屋頂的鐵皮加蓋：藍、綠、磚紅、銀灰 */ KIT.loft=(x,z)=>{ const e=hash2(x*1.7+3,z*1.1), f=hash2(z*.9,x*2.3); return e<.56?[0x4f8fc0,0x3f7fae,0x5fa488,0x4a8a70,0xb05a48,0x9c4a3c,0xc4cccc,0xdfe3e2][Math.floor(f*8)]:0; };
      KIT.roof=(H,white)=>{ const T=[], F=[]; for(const k of['town2','town3','town4']) for(const o of H[k]||[]){ const e=hash2(o.x*1.3,o.z*.7), ca=Math.cos(o.yaw), sa=Math.sin(o.yaw), at=(u,q)=>({x:o.x+ca*u+sa*q,z:o.z-sa*u+ca*q,yaw:o.yaw}); if(e<.8) T.push({...at((e-.4)*o.sx*.9,-o.sz*.3),y:o.y+o.sy,sx:1,sy:1,sz:1,c:white}); const lc=KIT.loft(o.x,o.z); if(lc) F.push({...at(0,-o.sz*.12),y:o.y+o.sy,sx:o.sx*.98,sy:2.7,sz:o.sz*.62,c:new THREE.Color(lc)}); } if(T.length) H.tank=T; if(F.length) H.loft=F; return H; };
      KIT.roof(HL,new THREE.Color(0xffffff)); for(const t in HL) scatter(HT[t],mat,HL[t],240,false,false); }
    // 路牌、門牌、電線桿：切成 640 公尺見方，遠了不畫
    { const B=new Map(), at=(x,z)=>{ const a=Math.floor(x/640), b=Math.floor(z/640), k=a+','+b; return B.get(k)||B.set(k,{x:a*640+320,z:b*640+320,poles:[],signs:[],stops:[],houses:[],lamps:[],marks:[]}).get(k); }, ok=p=>TWP.fieldOut(p[0],p[1])>.5; for(const p of WY.chain((J.poles||[]).map(r=>r.filter(ok)))) at(p[0],p[1]).poles.push(p); for(const k of['signs','stops','houses']) for(const q of J[k]||[]) if(TWP.fieldOut(q[0],q[1])>(k==='houses'?Math.max(q[4],q[5])/2+2:.5)) at(q[0],q[1])[k].push(q); for(const q of J.lamps||[]) if(ok(q)) at(q[0],q[1]).lamps.push(q); for(const q of J.marks||[]) if(TWP.fieldOut(q[1],q[2])>1) at(q[1],q[2]).marks.push(q);
      const L=[]; for(const b of B.values()){ const g=new THREE.Group(); for(const o of WY.furnish(b,b.x,b.z).o) g.add(o); show(g); L.push([b,g.children]); } let t=1; ZL_ANIM.push(dt=>{ if((t+=dt||.016)<.5) return; t=0; for(const [b,c] of L){ const on=Math.hypot(Math.max(0,Math.abs(ME.x-b.x)-320),Math.max(0,Math.abs(ME.z-b.z)-320))<(POCKET?220:600); for(const o of c) o.visible=on; } }); }
    // 夜裡的燈：村子裡亮著的窗和路燈
    { for(const r of J.poles||[]) for(const [x,z,h,on] of r) if(on===1&&TWP.fieldOut(x,z)>0) LIT.push([x+Math.sin(h)*1.7,Y(x,z)+6.8,z-Math.cos(h)*1.7]); for(const [x,z,h,b] of J.lamps||[]) if(TWP.fieldOut(x,z)>0) LIT.push([x+Math.sin(h)*(b?2.5:1.6),Y(x,z)+(b?8.4:6.6),z-Math.cos(h)*(b?2.5:1.6)]);
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(LIT.flat(),3)); const pm=new THREE.PointsMaterial({color:0xffc27a,size:2.6,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}), pts=new THREE.Points(g,pm); show(pts); NEARBY.pop(); ZL_ANIM.push(()=>{ const o=Math.max(0,1-SKY_DAY*2.2)*.9; pm.opacity=o; pts.visible=o>.02; }); }

    // ================= 光電板 =================
    if(J.pv?.length){ const g=KIT.pv=join([[bx(36,.08,5.2,0,0,0).rotateX(.17).translate(0,2.2,0),0x26415f],[bx(36.2,.05,5.4,0,-.06,0).rotateX(.17).translate(0,2.2,0),0xa9b2ba],...[-16,-8,0,8,16].flatMap(x=>[[bx(.14,2.6,.14,x,.6,1.6),0x9aa0a4],[bx(.14,3.1,.14,x,.9,-1.6),0x9aa0a4]])]);
      // 板子東西向一長排、面向南（−x）
      const L=J.pv.filter(([x,z])=>TWP.fieldOut(x,z)>21&&!TWP.blocked(x,z,8)).map(([x,z])=>({x,y:Math.max(Y(x,z-16),Y(x,z),Y(x,z+16)),z,yaw:-Math.PI/2,sx:1,sy:1,sz:1,c:new THREE.Color(0xffffff)})); scatter(g,M(0xffffff,{vertexColors:true}),L,200); }

    // ================= 樹 =================
    { const ball=(n,seed,rough=0)=>{ const g=new THREE.IcosahedronGeometry(1,n), p=g.attributes.position, K=[], N=[]; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const k=.8+.42*vnoise(v.x*2.1+seed,v.z*2.1+v.y*1.7+seed)+rough*.45*(vnoise(v.x*5+seed*3,v.z*5+v.y*4)-.5); N.push(v.x,v.y*.8+.35,v.z); v.multiplyScalar(k); if(v.y<-.45) v.y=-.45; p.setXYZ(i,v.x,v.y,v.z); const b=.58+.42*ss(v.y,-.5,.8)+.14*(vnoise(v.x*5+seed,v.z*5)-.5)+rough*.5*(vnoise(v.x*5+seed*3,v.z*5+v.y*4)-.5); K.push(b,b,b*.95); } g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); return g; };
      // 葉子：一張圖分四欄：密葉（樹冠裡面）、一簇闊葉、細長的葉（竹、木麻黃）、棕櫚的羽葉
      const LEAF=(()=>{ const c=document.createElement('canvas'); c.width=1024; c.height=256; const g=c.getContext('2d'), R=Math.random, leaf=(x,y,l,w,a,k)=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=`rgb(${k*.97|0},${k|0},${k*.86|0})`; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(l*.5,-w,l,0); g.quadraticCurveTo(l*.5,w,0,0); g.fill(); g.restore(); };
        g.fillStyle='#6c7064'; g.fillRect(0,0,256,256); for(let i=0;i<1500;i++) leaf(R()*240+2,R()*256,14+R()*10,3.5+R()*2,R()*6.28,80+150*Math.pow(i/1500,1.3)*(.6+.4*R()));
        g.save(); g.beginPath(); g.rect(260,2,248,252); g.clip(); for(let i=0;i<620;i++){ const a=R()*6.28, r=Math.pow(R(),.62)*104, x=384+Math.cos(a)*r, y=128+Math.sin(a)*r; leaf(x,y,17+R()*11,4.5+R()*2.5,a+(R()-.5)*2.2,95+120*(i/620)*(.65+.35*R())+(y<128?24:0)); } g.restore();
        g.save(); g.beginPath(); g.rect(516,2,248,252); g.clip(); for(let i=0;i<250;i++){ const x=640+(R()-.5)*(90+110*R()), y=8+R()*200, a=1.57+(x-640)/170+(R()-.5)*.9; leaf(x,y,30+R()*34,2.6+R()*1.6,a,95+120*(i/250)*(.6+.4*R())); } g.restore();
        g.save(); g.strokeStyle='#9a9a78'; g.lineWidth=5; g.beginPath(); g.moveTo(896,254); g.lineTo(896,10); g.stroke(); for(let y=250;y>8;y-=3.4) for(const e of[-1,1]){ const l=(26+84*Math.sin(Math.min(1,(262-y)/250)*2.6+.35)); leaf(896,y,Math.min(118,l),3.2,-Math.PI/2+e*(.95+.1*R()),120+110*R()); } g.restore();
        const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=4; return t; })();
      const leafy=M(0xffffff,{vertexColors:true,map:LEAF,alphaTest:.36,side:THREE.DoubleSide}); { const o=leafy.onBeforeCompile; leafy.onBeforeCompile=sh=>{ o(sh); sh.uniforms.uTime=U.uTime; sh.uniforms.uWind=U.uWind; sh.uniforms.uAmp=U.uAmp;
        sh.vertexShader='uniform float uTime,uAmp; uniform vec2 uWind;\n'+sh.vertexShader.replace('#include <project_vertex>',`#ifdef USE_INSTANCING
          vec4 wq=instanceMatrix*vec4(0.,0.,0.,1.); float fl=sin(uTime*1.9+wq.x*.31+wq.z*.23+position.x*2.)+.5*sin(uTime*4.3+position.y*5.+wq.x); transformed.xz+=normalize(uWind+1e-4)*fl*.018*(.4+uAmp)*max(0.,position.y+.4);
        #endif
        #include <project_vertex>`); sh.fragmentShader=sh.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=4.6;').replace('#include <normal_fragment_begin>','float faceDirection=1.; vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'); }; }
      const P3=()=>({P:[],N:[],K:[],U:[]}), fin=b=>{ const g=new THREE.BufferGeometry(); for(const [n,a,k] of [['position',b.P,3],['normal',b.N,3],['color',b.K,3],['uv',b.U,2]]) g.setAttribute(n,new THREE.Float32BufferAttribute(a,k)); return g; }, rs=n=>()=>{ n=Math.sin(n*12.9898+4.1)*43758.5453%1; return Math.abs(n); };
      const quadTo=(b,o,e1,e2,nn,k0,k1,col)=>{ const q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]; for(const [x,y] of q){ b.P.push(o.x+e1.x*x+e2.x*y,o.y+e1.y*x+e2.y*y,o.z+e1.z*x+e2.z*y); b.N.push(nn.x,nn.y,nn.z); const k=y<0?k0:k1; b.K.push(k,k,k*.96); b.U.push((col+.5+x*.47)/4,.5+y*.48); } };
      // 一棵樹冠：裡面一團密葉，外面一圈一圈的葉簇，輪廓才是碎的。單位是半徑 1
      const crown=(det,n,size,seed,hole=0)=>{ const b=P3(), r=rs(seed), g=new THREE.IcosahedronGeometry(hole?.66:.8,det), p=g.attributes.position; for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i); const k=.78+.4*vnoise(v.x*2.3+seed,v.z*2.3+v.y*1.9+seed), h=.42+.3*ss(v.y,-.6,.8); b.N.push(v.x,v.y*.8+.35,v.z); b.U.push((.06+.88*((v.x*.9+v.y*.6+2.)%1))/4,(v.z*.9+v.y*.7+2)%1); v.multiplyScalar(k); v.y=Math.max(v.y,-.5); b.P.push(v.x,v.y,v.z); b.K.push(h,h,h*.94); }
        for(let i=0;i<n;i++){ const y=1-1.5*(i+.5)/n, a=i*2.39996+r()*.5, q=Math.sqrt(Math.max(.05,1-y*y)), nn=new THREE.Vector3(Math.cos(a)*q,y,Math.sin(a)*q), o=nn.clone().multiplyScalar(.68+.24*r()), t=new THREE.Vector3(-Math.sin(a),0,Math.cos(a)).applyAxisAngle(nn,r()*6.28), t2=nn.clone().cross(t).lerp(nn,.35*(r()-.2)).normalize(), z=size*(.75+.5*r()), k=.55+.5*ss(y,-.5,.9)+.12*(r()-.5); nn.y=nn.y*.8+.35; quadTo(b,o,t.multiplyScalar(z),t2.multiplyScalar(z),nn.normalize(),k*.85,k,1); } return fin(b); };
      // 細葉的樹（竹叢、木麻黃）：高瘦，葉往下垂
      const spireG=(n,seed,fan)=>{ const b=P3(), r=rs(seed); for(let i=0;i<n;i++){ const y=-1+2*(i+.5)/n, a=i*2.39996, q=(fan?.35+.5*(y+1)*.5:.62*Math.sqrt(1-y*y*.9))*(.7+.5*r()), nn=new THREE.Vector3(Math.cos(a),.25,Math.sin(a)), o=new THREE.Vector3(Math.cos(a)*q,y*.86,Math.sin(a)*q), t=new THREE.Vector3(-Math.sin(a+r()-.5),0,Math.cos(a+r()-.5)), k=.5+.5*(y+1)*.5+.1*r(); quadTo(b,o,t.multiplyScalar(fan?.8:.55),new THREE.Vector3(Math.cos(a)*.3,fan?.36:.3,Math.sin(a)*.3),nn.normalize(),k*.8,k,2); } return fin(b); };
      // 椰子和檳榔：羽葉往外彎下來
      const palmG=(n=9)=>{ const b=P3(); for(let i=0;i<n;i++){ const a=i/n*6.283+.3*(i%2), up=i%3?.5:1, ca=Math.cos(a), sa=Math.sin(a); let px=0, py=0; for(let k=0;k<3;k++){ const t=.95*up-.62*k, l=.36, x1=px+Math.cos(t)*l, y1=py+Math.sin(t)*l, w=.2, v0=k/3, v1=(k+1)/3, V=[[px,py,-w,v0,0],[px,py,w,v0,1],[x1,y1,w,v1,1],[px,py,-w,v0,0],[x1,y1,w,v1,1],[x1,y1,-w,v1,0]]; for(const [d,y,e,vv,uu] of V){ b.P.push(ca*d-sa*e,y-Math.abs(e)*.25,sa*d+ca*e); b.N.push(ca*.3,.9,sa*.3); const c=.75+.25*vv; b.K.push(c,c,c*.9); b.U.push((3+.03+.94*uu)/4,.02+.96*vv); } px=x1; py=y1; } } return fin(b); };
      const mat=M(0xffffff,{vertexColors:true}), near=[], lone=[], far=[], poles=[], tall=[];
      const roadBy=(x,z)=>NEAR_ROAD.has(rk(x,z))||NEAR_ROAD.has(rk(x+5,z))||NEAR_ROAD.has(rk(x-5,z))||NEAR_ROAD.has(rk(x,z+5))||NEAR_ROAD.has(rk(x,z-5));
      const WOOD=new Set(['hill','mtn','wind'].map(k=>J.kinds.indexOf(k))), one=(x,z,r,to)=>to.push({x,y:Y(x,z)+r*(to===near?.75:.35),z,yaw:RAND()*6.28,sx:r,sy:r*(.8+.35*RAND()),sz:r*(.9+.25*RAND()),c:tint(0x3c5a2a,RAND()<.25?0x8a9a4c:0x5f7f3a,RAND())});
      // 山上的林子：離宅子近的地方一棵一棵，遠的一叢一叢
      for(let i=0;i<(POCKET?6000:34000)*(LITE?.5:1);i++){ const a=RAND()*6.283, R=130+Math.pow(RAND(),.62)*1250, x=19+Math.cos(a)*R, z=9.8+Math.sin(a)*R; if(!TWP.inNear(x,z)||!WOOD.has(TWP.kindAt(x,z))||TWP.fieldOut(x,z)<9||roadBy(x,z)||TWP.blocked(x,z,5)||vnoise(x*.02,z*.02)<.2) continue; const big=!(R<520&&!POCKET), rr=big?(POCKET?7:4.8)+4*RAND():2+4*RAND()*RAND()+1.4*RAND(); if(gapR(x,z)<rr*1.05) continue; if(vnoise(x*.011+60,z*.011)>.63&&RAND()<.5){ tall.push({x,y:Y(x,z)+4,z,yaw:RAND()*6.28,sx:2+1.4*RAND(),sy:5+2.5*RAND(),sz:2+1.4*RAND(),c:tint(0x6f8a3e,0x9aac58,RAND())}); continue; } one(x,z,rr,big?far:near); }
      for(const [x,z,r] of J.trees){ if(TWP.fieldOut(x,z)<4||TWP.blocked(x,z,1)) continue; const R=Math.min(5,Math.max(2,r*.55),Math.max(1.3,gapR(x,z)+.5)); if(gapR(x,z)<.3) continue; poles.push({x,y:Y(x,z)-.3,z,sx:1,sy:R*1.25,sz:1,c:new THREE.Color(0x6a5a46)}); one(x,z,R,lone); lone[lone.length-1].y=Y(x,z)+R*1.35; TWP.foot(x,z,.25,.25,0); }
      for(const [x0,z0,x1,z1] of J.bamboo){ const l=Math.hypot(x1-x0,z1-z0), n=Math.max(1,Math.round(l/3)); for(let k=0;k<=n;k++){ const x=x0+(x1-x0)*k/n+RAND()-.5, z=z0+(z1-z0)*k/n+RAND()-.5; if(TWP.fieldOut(x,z)<3||TWP.blocked(x,z,1)||gapR(x,z)<2.3) continue; tall.push({x,y:Y(x,z)+3.2,z,yaw:RAND()*6.28,sx:1.9,sy:5.4+2*RAND(),sz:1.9,c:tint(0x6f8a3e,0x93a552,RAND())}); } }
      const pole=join([[new THREE.CylinderGeometry(.16,.24,1,6).translate(0,.5,0),0xffffff]]);
      scatter(crown(0,POCKET?9:16,.5,3),leafy,near,160); scatter(crown(1,POCKET?16:34,.42,5),leafy,lone,240); scatter(crown(0,POCKET?7:13,.52,11),leafy,far,300); scatter(spireG(POCKET?20:30,7,true),leafy,tall,240); scatter(pole,mat,poles,240); Object.assign(KIT,{ball,tm:leafy,bm:mat,pole,crown,spireG,palmG,LEAF}); TWP.TREES=[near.length,far.length]; }

    // ================= 遠山與海 =================
    { const W=190, N=148, P=[], K=[], I=[], Hx=(i,j)=>TWP.FARH[j*W+i], mx=i=>-10+(i*379/189+.5)*.05, my=j=>-2.4+(j*295/147+.5)*.05, step=POCKET?2:1, cols=[], rows=[]; for(let i=0;i<W;i+=step) cols.push(i); for(let j=0;j<N;j+=step) rows.push(j);
      const inn=(x,z,m)=>x>TWP.X0+m&&x<TWP.X1-m&&z>TWP.Z0+m&&z<TWP.Z1-m;
      for(const j of rows) for(const i of cols){ const x=(7.84-my(j))*1000+19, z=(mx(i)-6.5)*1000+9.8, h=Hx(i,j), sl=Math.hypot(Hx(Math.min(W-1,i+1),j)-Hx(Math.max(0,i-1),j),Hx(i,Math.min(N-1,j+1))-Hx(i,Math.max(0,j-1)))/200; P.push(x,h<=0?-J.E0-6:h-J.E0-(inn(x,z,0)?14:0),z);
        const plain=1-ss(sl,.04,.16), n=vnoise(x*.004,z*.004), n2=vnoise(x*.0013+5,z*.0013); C1.setHex(0x3f5f2e).lerp(C2.setHex(0x5f7a40),n); C1.lerp(C2.setHex(0x6b7a55),ss(h,1300,2600)*.6); C1.lerp(C2.setHex(n2>.55?0x9a9a5c:0x7f9a58).multiplyScalar(.85+.3*hash2(i,j)),plain); K.push(C1.r,C1.g,C1.b); }
      const n=cols.length; for(let b=0;b<rows.length-1;b++) for(let a=0;a<n-1;a++){ const k=b*n+a, t=[k,k+1,k+n,k+n+1]; if(t.every(q=>inn(P[q*3],P[q*3+2],0))) continue; if(t.every(q=>P[q*3+1]<-J.E0-5)) continue; I.push(k,k+n,k+1,k+1,k+n,k+n+1); }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); g.setIndex(I); g.computeVertexNormals();
      const m=M(0xffffff,{vertexColors:true,side:THREE.DoubleSide}); 
      const far=new THREE.Mesh(g,m); far.frustumCulled=false; show(far,true); NEARBY.pop(); KIT.hazeM=m; KIT.nearby=NEARBY;
      // 全鄉的地載進來之後，那一塊的遠山拿掉
      KIT.sink=()=>{ const A=g.attributes.position, In=k=>TWP.inWorld(A.getX(k),A.getZ(k)), L=[]; for(let q=0;q<I.length;q+=3) if(!(In(I[q])&&In(I[q+1])&&In(I[q+2]))) L.push(I[q],I[q+1],I[q+2]); for(let k=0;k<A.count;k++) if(In(k)&&!inn(A.getX(k),A.getZ(k),0)) A.setY(k,A.getY(k)-14); A.needsUpdate=true; g.setIndex(L); };
      const sg=new THREE.PlaneGeometry(40000,24000,40,24); sg.rotateX(-Math.PI/2); sg.translate(0,-J.E0-.15,13000); const c=sg.attributes.position.count; sg.setAttribute('dep',new THREE.Float32BufferAttribute(new Float32Array(c).fill(4.5),1)); sg.setAttribute('flow',new THREE.Float32BufferAttribute(new Float32Array(c*2),2)); sg.setAttribute('rapid',new THREE.Float32BufferAttribute(new Float32Array(c),1)); show(new THREE.Mesh(sg,window.__LAND.sea())); NEARBY.pop(); }
  }
}
// {% endraw %}

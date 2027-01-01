// {% raw %}
/* ================= 斗安全鄉 =================
   書齋周邊（19d-near.js）以外、推定圖畫到的整塊地：東西 11 公里、南北 10 公里。進門之後才在背景載入 vr/douan/town.bin（tools/make-town.py 算的），
   不拖慢進門；讀不到時只有書齋周邊那一公里。整塊地切成 640 公尺見方的格子，每格有兩種樣子：
     遠的：40 公尺一點的地面、房子是方塊加屋頂、樹是小團；整個鄉都有，從空中看得到
     近的：10 公尺一點的地面、路、房子、樹、山上的林子、光電板；離你 NEAR_R 公尺以內才蓋，走遠了拆掉
   每一格畫面只做幾毫秒的工，不會頓。鐵道、橋、水面、斗灣潭、夜裡的燈整鄉一次做好。 */
if(TWP.J&&window.__NEAR&&typeof DecompressionStream!=='undefined'){ const {HT,parts,seat,M,join,bx,tint,hm,LOOK,ROADM,ball,tm,pole,hazeM}=window.__NEAR, {vnoise,hash2,ground,water,PAL}=window.__LAND, W=TWP.W, Y=TWP.heightAt, E0=TWP.J.E0;
  const T=640, C=64, NEAR_R=POCKET?330:780, FAR_R=POCKET?5200:1e9, KEEP=POCKET?120:240, WORK=POCKET?2.5:4;
  const C1=new THREE.Color(), C2=new THREE.Color(), m4=new THREE.Matrix4(), q=new THREE.Quaternion(), v=new THREE.Vector3(), s=new THREE.Vector3(), E=new THREE.Euler();
  const root=new THREE.Group(), ss=THREE.MathUtils.smoothstep; root.visible=false; scene.add(root); ZL_DYN.push(root);
  const mk=(g,m,x=0,z=0)=>{ const o=new THREE.Mesh(g,m); o.raycast=()=>{}; o.position.set(x,0,z); return o; }, still=o=>{ o.updateMatrix(); o.matrixAutoUpdate=false; return o; };
  const geo=(P,N,K,I)=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3)); if(K) g.setAttribute('color',new THREE.Float32BufferAttribute(K,3)); g.setIndex(I); return g; };
  const rng=n=>{ let a=n*2654435761>>>0; return ()=>{ a=a+0x6D2B79F5|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
  const inNear=TWP.inNear; let J, TX, TZ, tiles=[], WOOD;

  // ---- 一格地面；k＝幾個 10 公尺一點。書齋周邊那一塊不畫
  const land=(t,k)=>{ const {nx,nz,s:S,x0,z0}=W, i1=Math.min(nx-1,t.i0+C), j1=Math.min(nz-1,t.j0+C), P=[],N=[],U=[],I=[], n=Math.floor((j1-t.j0)/k)+1, r=Math.floor((i1-t.i0)/k)+1; let hi=-1e9;
    for(let a=0;a<r;a++) for(let b=0;b<n;b++){ const i=t.i0+a*k, j=t.j0+b*k, y=TWP.wnode(i,j), ia=Math.max(0,i-k), ib=Math.min(nx-1,i+k), ja=Math.max(0,j-k), jb=Math.min(nz-1,j+k), dx=(TWP.wnode(ib,j)-TWP.wnode(ia,j))/((ib-ia)*S), dz=(TWP.wnode(i,jb)-TWP.wnode(i,ja))/((jb-ja)*S), l=Math.hypot(dx,1,dz); hi=Math.max(hi,y); P.push(a*k*S,y,b*k*S); N.push(-dx/l,1/l,-dz/l); U.push(a*k*S/12000,-b*k*S/12000); }
    for(let a=0;a<r-1;a++) for(let b=0;b<n-1;b++){ const x=t.x+(a+.5)*k*S, z=t.z+(b+.5)*k*S; if(inNear(x,z)) continue; const w=a*n+b; I.push(w,w+1,w+n+1,w,w+n+1,w+n); }
    if(!I.length||hi<-E0-1) return null;
    const skirt=L=>{ for(let c=0;c<L.length;c++){ const w=L[c]; P.push(P[w*3],P[w*3+1]-(k>1?40:12),P[w*3+2]); N.push(N[w*3],N[w*3+1],N[w*3+2]); U.push(0,0); const e=P.length/3-1; if(c){ const u=L[c-1]; I.push(u,w,e-1,w,e,e-1,u,e-1,w,w,e-1,e); } } }; skirt(Array.from({length:n},(_,b)=>b)); skirt(Array.from({length:n},(_,b)=>(r-1)*n+b)); skirt(Array.from({length:r},(_,a)=>a*n)); skirt(Array.from({length:r},(_,a)=>a*n+n-1));
    const g=geo(P,N,null,I); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); const o=mk(g,ground.m,t.x,t.z); if(k===1){ delete o.raycast; o.userData={type:'floor'}; } return still(o); };

  // ---- 遠的樣子：房子、樹、光電板合成一塊
  const ROOF={tin:0x8c5a48,grey:0x7c8184,tile:0xa4573a,jp:0x4b4a4a,town2:0xd0ccc0,town3:0x7f9a94,hall:0xd0ccc0,temple:0xc9702c,church:0x7e4a3a};
  const lump=t=>{ const P=[],N=[],K=[],I=[]; const face=(pts,n,c)=>{ const b=P.length/3; C1.set(c); for(const p of pts){ P.push(p[0]-t.x,p[1],p[2]-t.z); N.push(...n); K.push(C1.r,C1.g,C1.b); } for(let i=1;i<pts.length-1;i++) I.push(b,b+i,b+i+1); };
    for(const h of t.houses) parts(h,(k,x,z,yaw,w,hh,d,c)=>{ const ca=Math.cos(yaw), sa=Math.sin(yaw), y=Y(x,z), at=(u,o,e)=>[x+ca*u*w/2+sa*o*d/2,y+e,z-sa*u*w/2+ca*o*d/2], flat=k.startsWith('town')||k==='hall', e=flat?hh:hh*.64, cc=k==='temple'?0xb04a36:c, r=ROOF[k];
      for(const [u,o] of [[0,1],[1,0],[0,-1],[-1,0]]){ const a=o?[o,o]:[u,-u], b=o?[-o,o]:[u,u]; face([at(...a,-1.5),at(...b,-1.5),at(...b,e),at(...a,e)].reverse(),[ca*u+sa*o,0,-sa*u+ca*o],cc); }
      if(flat) face([at(-1,-1,e),at(-1,1,e),at(1,1,e),at(1,-1,e)],[0,1,0],r); else for(const o of[1,-1]) face(o>0?[at(-1.08,1.1,e),at(1.08,1.1,e),at(1.08,0,hh),at(-1.08,0,hh)]:[at(1.08,-1.1,e),at(-1.08,-1.1,e),at(-1.08,0,hh),at(1.08,0,hh)],[sa*o*.5,.85,ca*o*.5],r); });
    const tuft=(x,z,r,h,c)=>{ const y=Y(x,z), b=P.length/3; C1.set(c); for(const [a,e,o,u] of [[0,h,0,1],[r,h*.5,0,.7],[0,h*.5,r,.7],[-r,h*.5,0,.7],[0,h*.5,-r,.7],[0,0,0,.45]]){ P.push(x-t.x+a,y+e,z-t.z+o); const l=Math.hypot(a,r*.8,o); N.push(a/l,r*.8/l,o/l); K.push(C1.r*u,C1.g*u,C1.b*u); } I.push(b,b+2,b+1,b,b+3,b+2,b,b+4,b+3,b,b+1,b+4,b+5,b+1,b+2,b+5,b+2,b+3,b+5,b+3,b+4,b+5,b+4,b+1); };
    if(!POCKET) for(const [x,z,r,k] of t.trees) tuft(x,z,k==='cas'?2.4:Math.max(2,r*.55),k==='cas'?11:Math.max(4,r*1.3),k==='cas'?0x4a6638:0x55753a);
    for(const [x,z] of t.pv){ const y=Y(x,z)+2.2; face([[x-2.6,y-.4,z-18],[x-2.6,y-.4,z+18],[x+2.6,y+.4,z+18],[x+2.6,y+.4,z-18]],[-.17,.98,0],0x26415f); }
    return I.length?still(mk(geo(P,N,K,I),hazeM,t.x,t.z)):null; };

  // ---- 近的樣子
  const many=(t,g,m,L)=>{ if(!L.length) return; const im=new THREE.InstancedMesh(g,m,L.length); L.forEach((o,i)=>{ q.setFromEuler(E.set(0,o.yaw||0,0)); m4.compose(v.set(o.x-t.x,o.y,o.z-t.z),q,s.set(o.sx,o.sy,o.sz)); im.setMatrixAt(i,m4); im.setColorAt(i,o.c); }); im.raycast=()=>{}; im.position.set(t.x,0,t.z); still(im); im.computeBoundingSphere(); im.visible=false; root.add(im); t.fine.push(im); };
  const white=new THREE.Color(0xffffff), BALL=ball(1,3), LONE=ball(POCKET?1:2,5,.9), FAR=ball(POCKET?0:1,11), SPIRE=ball(1,7), PALM=join(Array.from({length:7},(_,i)=>[new THREE.ConeGeometry(.16,1,3).scale(1,1,.35).translate(0,.5,0).rotateZ(-1.75).translate(0,.16,0).rotateY(i*.9),0xffffff]));
  const ribbon=(t,l)=>{ const [k,w,,L]=l, cs=(LOOK[k]||(a=>[[-a/2,a/2,0xa5a196]]))(w), step=k==='p'||k==='x'?6:5; const {P,N,K,I}=t.rb, tr=k==='trail'; let prev=null, lx=0, lz=0;
    const In=(x,z)=>x>=t.x-8&&x<t.x+T+8&&z>=t.z-8&&z<t.z+T+8, quad=(a,b,c,d,col)=>{ const n=P.length/3; C1.setHex(col); for(const p of[a,b,c,d]){ P.push(p[0]-t.x,p[1],p[2]-t.z); const f=.93+.12*hash2(p[0]*.7,p[2]*.7); K.push(C1.r*f,C1.g*f,C1.b*f); N.push(0,1,0); } I.push(n,n+1,n+2,n,n+2,n+3); };
    for(let i=0;i<L.length-1;i++){ const a=L[i], b=L[i+1], len=Math.hypot(b[0]-a[0],b[1]-a[1])||1, n=Math.max(1,Math.ceil(len/step)), last=i===L.length-2; if(Math.max(a[0],b[0])<t.x-8||Math.min(a[0],b[0])>t.x+T+8||Math.max(a[1],b[1])<t.z-8||Math.min(a[1],b[1])>t.z+T+8){ prev=null; continue; }
      let dx=(b[0]-a[0])/len, dz=(b[1]-a[1])/len; for(let c=0;c<=n;c++){ if(c===n&&!last) break; const x=a[0]+(b[0]-a[0])*c/n, z=a[1]+(b[1]-a[1])*c/n; if(!In(x,z)){ prev=null; continue; } let ex=dx, ez=dz; if(c===0&&i>0){ const o=L[i-1], ol=Math.hypot(a[0]-o[0],a[1]-o[1])||1; ex+=(a[0]-o[0])/ol; ez+=(a[1]-o[1])/ol; const el=Math.hypot(ex,ez)||1; ex/=el; ez/=el; }
        const nx=-ez, nz=ex, br=tr?null:TWP.onBridge(x,z,0); let y; if(br!=null) y=br+.03; else { y=-1e9; for(const f of[-1,-.5,0,.5,1]) y=Math.max(y,Y(x+nx*f*w/2,z+nz*f*w/2)); y+=({trail:.04,p:.15,x:.12}[k]||.08); }
        const row=[]; for(const [u0,u1,c0] of cs) for(const u of[u0,u1]) row.push([x+nx*u,tr?Y(x+nx*u,z+nz*u)+.06:y,z+nz*u,c0]); const low=tr||br!=null?null:[-1,1].map(f=>[x+nx*f*(w/2+.25),y-.6,z+nz*f*(w/2+.25)]);
        if(prev&&(x+lx)/2>=t.x&&(x+lx)/2<t.x+T&&(z+lz)/2>=t.z&&(z+lz)/2<t.z+T&&!inNear((x+lx)/2,(z+lz)/2)){ for(let j=0;j<row.length;j+=2) quad(prev.row[j],prev.row[j+1],row[j+1],row[j],row[j][3]); if(low&&prev.low){ const e=row.length-1; quad(prev.low[0],prev.row[0],row[0],low[0],0x77705c); quad(prev.row[e],prev.low[1],low[1],row[e],0x77705c); } }
        prev={row,low}; lx=x; lz=z; } } };
  function* build(t){ t.fine=[]; t.g=land(t,1); if(t.g){ t.g.visible=false; root.add(t.g); } yield;
    t.rb={P:[],N:[],K:[],I:[]}; let c=0; for(const l of t.lines){ ribbon(t,l); if(++c%6===0) yield; } if(t.rb.I.length){ const o=still(mk(geo(t.rb.P,t.rb.N,t.rb.K,t.rb.I),ROADM,t.x,t.z)); o.visible=false; root.add(o); t.fine.push(o); } t.rb=null; yield;
    const H={}; c=0; for(const h of t.houses){ parts(h,(k,x,z,yaw,w,hh,d,cc)=>(H[k]||(H[k]=[])).push({x,y:seat(x,z,yaw,w,d),z,yaw,sx:w,sy:hh,sz:d,c:new THREE.Color(cc)})); if(++c%30===0) yield; } for(const k in H) many(t,HT[k],hm,H[k]); yield;
    if(window.__NEAR.pv) many(t,window.__NEAR.pv,hm,t.pv.map(([x,z])=>({x,y:Math.max(Y(x,z-16),Y(x,z),Y(x,z+16)),z,yaw:-Math.PI/2,sx:1,sy:1,sz:1,c:white}))); yield;
    const R=rng(t.id+1), trunk=[], lone=[], spire=[], palm=[], wood=[]; for(const [x,z,r,k] of t.trees){ if(POCKET&&R()<.45||TWP.blocked(x,z,.6)) continue; const y=Y(x,z);
      if(k==='cas'){ const h=9+5*R(); trunk.push({x,y:y-.3,z,sx:1,sy:h*.5,sz:1,c:new THREE.Color(0x6b5d4c)}); spire.push({x,y:y+h*.5,z,yaw:R()*6,sx:1.9,sy:h*.55,sz:1.9,c:tint(0x46613a,0x6c8450,R())}); }
      else if(k==='roy'){ const h=9+4*R(); trunk.push({x,y:y-.3,z,sx:1.2,sy:h,sz:1.2,c:new THREE.Color(0xa9a394)}); palm.push({x,y:y+h-.3,z,yaw:R()*6,sx:3.2,sy:3.2,sz:3.2,c:tint(0x55753a,0x7f9a4c,R())}); }
      else if(k==='bam') spire.push({x,y:y+3.2,z,yaw:R()*6,sx:Math.max(1.6,r*.4),sy:5.4+2*R(),sz:Math.max(1.6,r*.4),c:tint(0x6f8a3e,0x93a552,R())});
      else { const rr=Math.min(k==='ban'?8:5,Math.max(2,r*.55)); trunk.push({x,y:y-.3,z,sx:k==='ban'?3:1,sy:rr*1.25,sz:k==='ban'?3:1,c:new THREE.Color(0x6a5a46)}); lone.push({x,y:y+rr*1.35,z,yaw:R()*6,sx:rr,sy:rr*(.8+.35*R()),sz:rr,c:k==='phx'?tint(0x5c7a3a,0x8a6a3c,R()*.5):tint(0x3c5a2a,0x5f7f3a,R())}); } } yield;
    for(const [x,z,r] of t.bamboo) for(let n=0;n<(POCKET?2:4);n++){ const a=R()*6.28, px=x+Math.cos(a)*r*.6, pz=z+Math.sin(a)*r*.6; if(TWP.blocked(px,pz,1)) continue; spire.push({x:px,y:Y(px,pz)+3.2,z:pz,yaw:a,sx:2,sy:5.4+2*R(),sz:2,c:tint(0x6f8a3e,0x93a552,R())}); } yield;
    const full=POCKET?170:720; for(let n=0;n<full;n++){ const x=t.x+R()*T, z=t.z+R()*T; if(inNear(x,z)||!WOOD.has(TWP.kindAt(x,z))||vnoise(x*.02,z*.02)<.28||t.road.has(Math.floor(x/10)*4096+Math.floor(z/10))||TWP.blocked(x,z,5)) continue; const r=(POCKET?7:4.5)+4*R(); wood.push({x,y:Y(x,z)+r*.35,z,yaw:R()*6,sx:r,sy:r*(.8+.35*R()),sz:r,c:tint(0x3c5a2a,R()<.25?0x8a9a4c:0x5f7f3a,R())}); if(n%200===199) yield; }
    many(t,pole,tm,trunk); many(t,LONE,tm,lone); many(t,SPIRE,tm,spire); yield; many(t,PALM,tm,palm); many(t,FAR,tm,wood); }
  const show=(t,fine)=>{ t.state=fine?2:0; if(t.g){ t.g.visible=fine; if(fine) pickables.push(t.g); } for(const o of t.fine||[]) o.visible=fine; if(t.cg) t.cg.visible=!fine; if(t.co) t.co.visible=!fine; };
  const drop=t=>{ show(t,false); if(t.g){ const i=pickables.indexOf(t.g); if(i>=0) pickables.splice(i,1); root.remove(t.g); t.g.geometry.dispose(); t.g=null; } for(const o of t.fine||[]){ root.remove(o); if(o.isInstancedMesh) o.dispose(); else o.geometry.dispose(); } t.fine=null; };

  // ---- 整鄉一次做好的：水面、潭、橋、鐵道、燈
  function* once(){ const L=window.__LAND;
    for(const r of J.rivers){ r.id='river'; TWP.addWet(r); if(r.P.length>2){ root.add(still(mk(water.strip(water.course(r),[[1,.15,0],[-1,.15,0]],true),water.rivM))); yield; } }
    const sea=L.sea(); sea.polygonOffset=true; sea.polygonOffsetFactor=-1; sea.polygonOffsetUnits=-4; const pool=(P,D,I)=>{ const n=P.length/3, g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(n*2),2)); g.setAttribute('dep',new THREE.Float32BufferAttribute(D,1)); g.setAttribute('flow',new THREE.Float32BufferAttribute(new Float32Array(n*2),2)); g.setAttribute('rapid',new THREE.Float32BufferAttribute(new Float32Array(n),1)); g.setIndex(I); root.add(still(mk(g,sea))); };
    { const pk=TWP.J.kinds.indexOf('pond'), P=[],D=[],I=[], id=new Map(), {nz}=W; const at=(i,j)=>{ const k=i*nz+j; if(!id.has(k)){ id.set(k,P.length/3); P.push(W.x0+i*W.s,J.lake,W.z0+j*W.s); D.push(Math.max(.05,J.lake-TWP.wnode(i,j))); } return id.get(k); }; for(let i=2;i<W.nx-3;i++) for(let j=2;j<nz-3;j++){ let hit=false; for(let a=-1;a<3&&!hit;a++) for(let b=-1;b<3;b++) if(W.K[(i+a)*nz+j+b]===pk){ hit=true; break; } if(hit) I.push(at(i,j),at(i,j+1),at(i+1,j+1),at(i,j),at(i+1,j+1),at(i+1,j)); } if(I.length) pool(P,D,I); } yield;
    for(const [x,z,r,y] of J.ponds){ const P=[x,y,z],D=[.8],I=[]; for(let i=0;i<32;i++){ const a=i/32*6.2832; P.push(x+Math.cos(a)*(r+3),y,z+Math.sin(a)*(r+3)); D.push(.1); I.push(0,1+(i+1)%32,1+i); } pool(P,D,I); TWP.addWet({hw:r,P:[[x,z,y]]}); }
    // 橋
    for(const [ax,az,bx0,bz0,ya,yb,hw,small] of J.spans){ const B=TWP.SPANS.find(b=>b.ax===ax&&b.az===az&&b.bx===bx0), len=Math.hypot(B.L,yb-ya)+.6, yaw=Math.atan2(B.ux,B.uz), w=hw*2, g=[]; g.push([bx(w,.7,len,0,-.36,0),0xaaa69b]); for(const sd of[-1,1]){ g.push([bx(.25,.35,len,sd*(w/2-.12),.17,0),0xc2beb2],[bx(.08,.08,len,sd*(w/2-.12),.95,0),0x9aa0a0]); for(let d=-len/2+1;d<len/2;d+=3) g.push([bx(.08,.6,.08,sd*(w/2-.12),.62,d),0x9aa0a0]); }
      const o=join(g); o.rotateX(Math.atan2(ya-yb,B.L)); o.rotateY(yaw); o.translate((ax+bx0)/2,(ya+yb)/2,(az+bz0)/2); root.add(still(mk(o,hazeM))); const P=[]; for(let d=14;d<B.L-8;d+=18){ const x=ax+B.ux*d, z=az+B.uz*d, top=ya+(yb-ya)*d/B.L-.7, bot=Y(x,z)-2; if(top-bot>.6) P.push([bx(w*.8,top-bot,1,0,0,0).rotateY(yaw).translate(x,(top+bot)/2,z),0x9f9b90]); } if(P.length) root.add(still(mk(join(P),hazeM))); yield; }
    // 鐵道：道碴和軌枕是一張貼圖；高的地方架橋，深的地方進隧道
    { const c=document.createElement('canvas'); c.width=128; c.height=256; const g=c.getContext('2d'); g.fillStyle='#8a8378'; g.fillRect(0,0,128,256); for(let i=0;i<1600;i++){ const k=90+Math.random()*80|0; g.fillStyle=`rgb(${k},${k-4},${k-12})`; g.fillRect(Math.random()*128,Math.random()*256,2,2); } g.fillStyle='#6f6a62'; for(let i=0;i<5;i++) g.fillRect(18,i*51.2+12,92,20); g.fillStyle='#b9b4ac'; for(const x of[39,86]) g.fillRect(x,0,4,256);
      const tx=new THREE.CanvasTexture(c); tx.wrapT=THREE.RepeatWrapping; tx.colorSpace=THREE.SRGBColorSpace; tx.anisotropy=4; const rm=M(0xffffff,{map:tx,side:THREE.DoubleSide}), conc=0xb4afa3;
      for(const r of J.rail){ const P=r.P; for(let a=0;a<P.length-1;a+=100){ const S=P.slice(a,a+101), p=[],n=[],u=[],I=[], sp=[],sn=[],sk=[],sI=[], box=[]; let d=0;
          const dir=i=>{ const A=S[Math.max(0,i-1)], B=S[Math.min(S.length-1,i+1)], l=Math.hypot(B[0]-A[0],B[1]-A[1])||1; return [(B[0]-A[0])/l,(B[1]-A[1])/l]; };
          S.forEach(([x,z,y,m],i)=>{ const [dx,dz]=dir(i), nx=-dz, nz=dx, top=y-.18, hi=m===1; if(i) d+=Math.hypot(x-S[i-1][0],z-S[i-1][1]); for(const o of[-1.75,1.75]){ p.push(x+nx*o,top,z+nz*o); n.push(0,1,0); u.push(o<0?0:1,d/3); }
            const W2=hi?2.9:3.1, lo=hi?top-1.5:top-1.1, W3=hi?2.4:4.6; for(const [o,yy,c0] of [[-1.75,top-.02,0x8f887c],[-W2,top-(hi?.02:.25),hi?conc:0x8f887c],[-W3,lo,hi?conc:0x7b7a5a],[W3,lo,hi?conc:0x7b7a5a],[W2,top-(hi?.02:.25),hi?conc:0x8f887c],[1.75,top-.02,0x8f887c]]){ sp.push(x+nx*o,yy,z+nz*o); const l=Math.hypot(o*.25,1); sn.push(nx*o*.25/l,1/l,nz*o*.25/l); C1.setHex(c0); sk.push(C1.r,C1.g,C1.b); }
            if(i&&m!==2&&S[i-1][3]!==2){ const e=i*2; I.push(e-2,e-1,e+1,e-2,e+1,e); for(let k=0;k<5;k++){ const b=i*6+k; sI.push(b-6,b,b-5,b,b+1,b-5); } }
            const yaw=Math.atan2(dx,dz); if(hi&&i%3===0){ const bot=Y(x,z)-2, h=top-1.5-bot; if(h>1) box.push([bx(3.6,h,1.5,0,0,0).rotateY(yaw).translate(x,bot+h/2,z),0xa39f94]); if(i<S.length-1) for(const o of[-2.75,2.75]) box.push([bx(.15,.9,30.5,o,0,15).rotateY(yaw).translate(x,top+.35,z),conc]); }
            if(m!==2&&i%5===0) for(const o of[i%10?2.55:-2.55]) box.push([bx(.16,6.4,.16,o,3.1,0).rotateY(yaw).translate(x,top,z),0x8d9294],[bx(2.7,.07,.07,o/2,5.7,0).rotateY(yaw).translate(x,top,z),0x8d9294]);
            if(i&&(m===2)!==(S[i-1][3]===2)){ const f=m===2?1:-1; box.push([bx(10,8.6,1,0,3.2,0).rotateY(yaw).translate(x,top,z),0x9d988b],[bx(5,5.8,.3,0,2.75,-.6*f).rotateY(yaw).translate(x,top,z),0x0c0c0c]); } });
          if(I.length){ const g=geo(p,n,null,I); g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); root.add(still(mk(g,rm)),still(mk(geo(sp,sn,sk,sI),railM))); } if(box.length) root.add(still(mk(join(box),hazeM))); yield; } }
      // 月台
      for(const [,x,z] of J.stations){ let b=null, bd=1e9; for(const r of J.rail) r.P.forEach((p,i)=>{ const d=Math.hypot(p[0]-x,p[1]-z); if(d<bd&&i>8&&i<r.P.length-8){ bd=d; b=[r.P,i]; } }); if(!b||bd>120) continue; const [P,i]=b, A=P[i-6], B=P[i+6], yaw=Math.atan2(B[0]-A[0],B[1]-A[1]), g=[]; for(const sd of[-1,1]){ g.push([bx(4,1.3,118,sd*4.1,0,0),0xb8b4a8],[bx(.3,.02,118,sd*2.4,.66,0),0xd9b23a],[bx(3.6,.14,60,sd*4.3,4.1,0),0x6f8a86]); for(let d=-28;d<30;d+=8) g.push([bx(.18,3.4,.18,sd*4.9,2.35,d),0x8d9294]); } const o=join(g); o.rotateX(Math.atan2(A[2]-B[2],Math.hypot(B[0]-A[0],B[1]-A[1]))); o.rotateY(yaw); o.translate(P[i][0],P[i][2]+.2,P[i][1]); root.add(still(mk(o,hazeM))); } yield; }
    // 夜裡的燈
    { const lit=[]; for(const t of tiles) for(const [x,z,,a,,d] of t.houses) if(hash2(x,z)<.6) lit.push(x+Math.cos(a)*(d/2+.5),Y(x,z)+2.4,z+Math.sin(a)*(d/2+.5)); yield; for(const [k,,,P] of J.lines) if(k==='p'||k==='x'||k==='st'||k==='main') for(let i=0,acc=0;i<P.length-1;i++){ const a=P[i], b=P[i+1], l=Math.hypot(b[0]-a[0],b[1]-a[1]); for(let d=50-acc;d<l;d+=50){ const x=a[0]+(b[0]-a[0])*d/l, z=a[1]+(b[1]-a[1])*d/l; lit.push(x,Y(x,z)+5.5,z); } acc=(acc+l)%50; }
      const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(lit,3)); const pm=new THREE.PointsMaterial({color:0xffc27a,size:2.2,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false}), pts=new THREE.Points(g,pm); pts.frustumCulled=false; pts.raycast=()=>{}; root.add(pts); ZL_ANIM.push(()=>{ const o=Math.max(0,1-SKY_DAY*2.2)*.9; pm.opacity=o; pts.visible=o>.02; }); } }
  const railM=M(0xffffff,{vertexColors:true,side:THREE.DoubleSide});

  // ---- 載入、排格子
  function* start(){ const r=yield* wait(fetch('douan/town.bin?v=1').then(r=>{ if(!r.ok) throw Error(r.status); return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }));
    const n=new DataView(r).getUint32(0,true); J=JSON.parse(new TextDecoder().decode(new Uint8Array(r,4,n))); yield; const H=new Int16Array(r,4+n,J.nx*J.nz); for(let i=0;i<J.nx;i++) for(let j=1,k=i*J.nz+1;j<J.nz;j++,k++) H[k]+=H[k-1]; yield;
    Object.assign(W,{H,K:new Uint8Array(r,4+n+J.nx*J.nz*2,J.nx*J.nz),x0:J.x0,z0:J.z0,nx:J.nx,nz:J.nz,s:J.s,unit:J.unit,lake:J.lake,x1:J.x0+J.s*(J.nx-1),z1:J.z0+J.s*(J.nz-1)}); WOOD=new Set(['hill','mtn','wind'].map(k=>TWP.J.kinds.indexOf(k)));
    TX=Math.ceil((W.nx-1)/C); TZ=Math.ceil((W.nz-1)/C); for(let i=0;i<TX;i++) for(let j=0;j<TZ;j++) tiles.push({id:i*TZ+j,i0:i*C,j0:j*C,x:W.x0+i*T,z:W.z0+j*T,houses:[],trees:[],bamboo:[],pv:[],lines:[],road:new Set(),state:0});
    const at=(x,z)=>tiles[Math.min(TX-1,Math.max(0,Math.floor((x-W.x0)/T)))*TZ+Math.min(TZ-1,Math.max(0,Math.floor((z-W.z0)/T)))]; for(const k of['houses','trees','bamboo','pv']) for(const o of J[k]) at(o[0],o[1])[k].push(o); yield;
    for(const l of J.lines){ const L=l[3], seen=new Set(); for(let i=0;i<L.length-1;i++){ const a=L[i], b=L[i+1], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)||1; for(let c=0;c<=n;c++){ const x=a[0]+(b[0]-a[0])*c/n, z=a[1]+(b[1]-a[1])*c/n, t=at(x,z); seen.add(t); for(const e of[-4,4]) for(const f of[-4,4]) t.road.add(Math.floor((x+e)/10)*4096+Math.floor((z+f)/10)); } } for(const t of seen) t.lines.push(l); } yield;
    for(const r of J.rail) for(const [x,z,,m] of r.P) if(m!==2) for(const e of[-5,5]) for(const f of[-5,5]) at(x,z).road.add(Math.floor((x+e)/10)*4096+Math.floor((z+f)/10));
    for(const [ax,az,bx,bz,ya,yb,hw] of J.spans){ const B={ax,az,bx,bz,ya,yb,hw,L:Math.hypot(bx-ax,bz-az)||1}; B.ux=(bx-ax)/B.L; B.uz=(bz-az)/B.L; TWP.SPANS.push(B); }
    // 地面顏色：每 10 公尺一點；路也畫上去，遠看才有路網
    { const d=new Uint8Array(W.nx*W.nz*4), ks=TWP.J.kinds.map(k=>{ const [h,a]=PAL[k]||PAL.scrub; C1.setHex(h); return [C1.r*255,C1.g*255,C1.b*255,a*255]; }); for(let i=0;i<W.K.length;i++) d.set(ks[W.K[i]],i*4); yield; const dot=(x,z,c,k,a)=>{ if(inNear(x,z)) return; const i=(Math.round((x-W.x0)/10)*W.nz+Math.round((z-W.z0)/10))*4; C1.setHex(c); d[i]+=(C1.r*255-d[i])*k; d[i+1]+=(C1.g*255-d[i+1])*k; d[i+2]+=(C1.b*255-d[i+2])*k; d[i+3]=Math.min(d[i+3],a); };
      for(const [k,,,L] of J.lines){ const big=k==='p'||k==='x', mid=k!=='farm'&&k!=='trail'; for(let i=0;i<L.length-1;i++){ const a=L[i], b=L[i+1], n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)||1; for(let c=0;c<=n;c++) dot(a[0]+(b[0]-a[0])*c/n,a[1]+(b[1]-a[1])*c/n,big?0x77756c:0x9f9a8a,big?.75:mid?.45:.2,mid?0:150); } } for(const r of J.rail) for(const [x,z,,m] of r.P) if(!m) dot(x,z,0x857d70,.7,0);
      const t=new THREE.DataTexture(d,W.nz,W.nx,THREE.RGBAFormat); t.magFilter=t.minFilter=THREE.LinearFilter; t.needsUpdate=true; yield; ground.U.uKind.value=t; ground.U.uKindBox.value.set(W.z0-5,W.x0-5,1/(W.nz*10),1/(W.nx*10)); } yield;
    { let c=0; for(const t of tiles) for(const h of t.houses){ parts(h,(k,x,z,yaw,w,hh,d)=>TWP.foot(x,z,w/2,d/2,yaw)); if(++c%200===0) yield; } }
    W.on=true; for(const t of tiles){ t.cg=land(t,4); if(t.cg) root.add(t.cg); yield; }
    window.__NEAR.sink(); root.visible=true; yield* once(); const c=[...tiles].sort((a,b)=>gap(a)-gap(b)); for(const t of c){ const o=lump(t); if(o){ t.co=o; o.visible=t.state!==2; root.add(o); } yield; } TOWN.done=true; }
  function* wait(p){ let v,e,ok=false; p.then(x=>{ v=x; ok=true; },x=>{ e=x; ok=true; }); while(!ok) yield 1; if(e) throw e; return v; }
  const gap=t=>{ const cx=camera.position, dx=Math.max(t.x-ME.x,0,ME.x-t.x-T), dz=Math.max(t.z-ME.z,0,ME.z-t.z-T), up=ME.fly?Math.max(0,ME.fy-Y(ME.x,ME.z)-60):0; return Math.hypot(dx,dz,up); };
  const TOWN=window.__TOWN={tiles,root,done:false,err:null}; let job=null, now=null, boot=null, tick=0, idle=0;
  const run=(g,ms)=>{ const t0=performance.now(); let r; do{ r=g.next(); if(r.value===1) break; }while(!r.done&&performance.now()-t0<ms); return r.done; };
  const finish=()=>{ show(now,true); now=null; job=null; };
  ZL_ANIM.push(dt=>{ if(!window.__entered||TOWN.err) return; if(!boot){ idle+=dt||.016; if(idle>2.5) boot=start(); return; }
    try{ if(!TOWN.done){ if(run(boot,TOWN.work||WORK)) TOWN.done=true; if(!root.visible) return; }
      // 傳送過來、腳下還沒蓋好：這一格先做完
      const here=W.on&&TWP.inWorld(ME.x,ME.z)&&!inNear(ME.x,ME.z)?tiles[Math.floor((ME.x-W.x0)/T)*TZ+Math.floor((ME.z-W.z0)/T)]:null; if(here&&here.state!==2&&gap(here)<NEAR_R&&now!==here){ if(now){ drop(now); now=null; job=null; } now=here; job=build(here); here.state=1; while(!job.next().done); finish(); }
      if(job){ if(run(job,TOWN.work||WORK)) finish(); return; } if((tick+=dt||.016)<.25) return; tick=0; let best=null, bd=NEAR_R; for(const t of tiles){ const d=gap(t); if(t.state===2){ if(d>NEAR_R+KEEP) drop(t); } else { if(d<bd){ bd=d; best=t; } const on=d<FAR_R; if(t.co) t.co.visible=on; if(t.cg) t.cg.visible=true; } } if(best){ now=best; best.state=1; job=build(best); }
    }catch(e){ TOWN.err=e; console.warn('全鄉的地載入失敗',e); } });
}
// {% endraw %}

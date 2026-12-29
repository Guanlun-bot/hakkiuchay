// {% raw %}
/* ================= 棉被：布料的物理 =================
   A quilt is a sheet of points held together by threads (position based dynamics, small steps): it falls, slides, folds over
   the edge of a bed and lies on whoever is under it. Three things may stop it: rounded boxes (mattress, table, cushions), a
   flat ground, and capsules (the limbs of a sleeper). It also keeps clear of itself.
   QUILT.sheet(o)  the points: o.w × o.l metres, o.nu × o.nv points, o.at(x,z,u,v) → where each one starts;
                   o.boxes [[x0,x1,y0,y1,z0,z1,r]…], o.ground, o.lim [x0,x1,z0,z1] walls and boards it cannot pass
   S.caps          [[ax,ay,az,ra, bx,by,bz,rb]…]; S.hold(i,x,y,z) leads a point by hand, S.free() lets go
   S.place(at)     lays it out afresh;  S.run(seconds)  settles it at once;  S.step(dt) one frame of it, live
   QUILT.body(S,m) the thing seen: a padded quilt with a top, a lining and a rounded hem; .fit() after the points have moved
   o.at has to lay it so that u × v points up: the upper edge (the white band) is v=0.
   The settled shape costs nothing: S.step is only called while a quilt near you is being moved (15a-sleep.js).
   QUILT.slab, .pillow, .pile: mattress, pillow (hollowed by a head) and bedding folded away, all with soft edges. */
const QUILT=(()=>{
  const PAD=.02;   // half the thickness of the quilt, kept between its middle and what it lies on
  function sheet(o){ const nu=o.nu||28, nv=o.nv||38, N=nu*nv, w=o.w, l=o.l, X=new Float32Array(N*3), O=new Float32Array(N*3), V=new Float32Array(N*3), du=w/(nu-1), dv=l/(nv-1), id=(i,j)=>j*nu+i;
    const place=at=>{ for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const u=i/(nu-1), v=j/(nv-1), p=at((u-.5)*w,(v-.5)*l,u,v), k=id(i,j)*3; X[k]=p[0]; X[k+1]=p[1]; X[k+2]=p[2]; } V.fill(0); }; place(o.at);
    // threads: along, across, on the slant, and every other point, which is what makes a padded quilt bend in wide folds
    const T=[], add=(i,j,a,b,s)=>{ if(a>=0&&b>=0&&a<nu&&b<nv) T.push([id(i,j),id(a,b),Math.hypot((a-i)*du,(b-j)*dv),s]); }, bend=o.bend??.05, bend2=o.bend2??.01;
    for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ add(i,j,i+1,j,1); add(i,j,i,j+1,1); add(i,j,i+1,j+1,.35); add(i,j,i-1,j+1,.35); add(i,j,i+2,j,bend); add(i,j,i,j+2,bend); add(i,j,i+4,j,bend2); add(i,j,i,j+4,bend2); }
    const M=T.length, A=new Uint16Array(M), B=new Uint16Array(M), L=new Float32Array(M), K=new Float32Array(M); T.forEach((t,i)=>{ A[i]=t[0]*1; B[i]=t[1]; L[i]=t[2]; K[i]=t[3]; });
    const fix=new Uint8Array(N), H=new Float32Array(N*3), near=Math.min(du,dv)*.9, R=Math.min(near,PAD*2), cell=R*1.01, head=new Int32Array(4096), next=new Int32Array(N);
    const S={nu,nv,N,w,l,X,V,caps:[],boxes:o.boxes||[],ground:o.ground??-9,lim:o.lim||null,grip:o.grip??.55,still:0,place,
      hold(i,x,y,z){ fix[i]=1; H[i*3]=x; H[i*3+1]=y; H[i*3+2]=z; }, free(){ fix.fill(0); },
      step(dt,sub=8){ const h=Math.min(dt,.033)/sub; for(let s=0;s<sub;s++) tick(h,s); let e=0; for(let k=0;k<N*3;k++) e+=V[k]*V[k]; S.still=e/N; },
      run(sec,sub=5){ for(let t=0;t<sec;t+=1/60) S.step(1/60,sub); return S; } };
    const g2=S.grip;
    function touch(k,nx,ny,nz,d){ // moved out along the normal; what slides along it is held back
      X[k]+=nx*d; X[k+1]+=ny*d; X[k+2]+=nz*d; const vx=X[k]-O[k], vy=X[k+1]-O[k+1], vz=X[k+2]-O[k+2], n=vx*nx+vy*ny+vz*nz, tx=vx-n*nx, ty=vy-n*ny, tz=vz-n*nz, t=Math.hypot(tx,ty,tz), f=t>1e-7?Math.min(1,g2*(d+2e-5)/t):0; X[k]-=tx*f; X[k+1]-=ty*f; X[k+2]-=tz*f; }
    function tick(h,s){ const damp=Math.exp(-h*(o.air??2.6)), vm=2.6*h;
      for(let i=0,k=0;i<N;i++,k+=3){ O[k]=X[k]; O[k+1]=X[k+1]; O[k+2]=X[k+2]; if(fix[i]){ const q=.12; X[k]+=(H[k]-X[k])*q; X[k+1]+=(H[k+1]-X[k+1])*q; X[k+2]+=(H[k+2]-X[k+2])*q; continue; }
        V[k+1]-=9.8*h; let a=V[k]*damp*h, b=V[k+1]*damp*h, c=V[k+2]*damp*h; const m=Math.hypot(a,b,c); if(m>vm){ const q=vm/m; a*=q; b*=q; c*=q; } X[k]+=a; X[k+1]+=b; X[k+2]+=c; }
      for(let t=0;t<M;t++){ const a=A[t], b=B[t], p=a*3, q=b*3, x=X[q]-X[p], y=X[q+1]-X[p+1], z=X[q+2]-X[p+2], d=Math.sqrt(x*x+y*y+z*z)||1e-6; let c=(d-L[t])/d*K[t]; const wa=fix[a]?0:1, wb=fix[b]?0:1, ws=wa+wb; if(!ws) continue; c/=ws; const ca=c*wa, cb=c*wb; X[p]+=x*ca; X[p+1]+=y*ca; X[p+2]+=z*ca; X[q]-=x*cb; X[q+1]-=y*cb; X[q+2]-=z*cb; }
      if(s&1) apart();
      const lm=S.lim, gy=S.ground+PAD;
      for(let i=0,k=0;i<N;i++,k+=3){
        for(const c of S.caps){ const ex=c[4]-c[0], ey=c[5]-c[1], ez=c[6]-c[2], x=X[k]-c[0], y=X[k+1]-c[1], z=X[k+2]-c[2]; let t=(x*ex+y*ey+z*ez)/(ex*ex+ey*ey+ez*ez+1e-9); t=t<0?0:t>1?1:t; const nx=x-ex*t, ny=y-ey*t, nz=z-ez*t, r=c[3]+(c[7]-c[3])*t+PAD, d2=nx*nx+ny*ny+nz*nz; if(d2<r*r){ const d=Math.sqrt(d2)||1e-6; if(ny<-.2*d){ touch(k,0,1,0,Math.min(.012,r)); } else touch(k,nx/d,ny/d,nz/d,r-d); } }
        for(const b of S.boxes){ const r=b[6]+PAD, cx=(b[0]+b[1])/2, cy=(b[2]+b[3])/2, cz=(b[4]+b[5])/2, x=X[k]-cx, y=X[k+1]-cy, z=X[k+2]-cz, qx=Math.abs(x)-(b[1]-b[0])/2+b[6], qy=Math.abs(y)-(b[3]-b[2])/2+b[6], qz=Math.abs(z)-(b[5]-b[4])/2+b[6]; if(qx>r||qy>r||qz>r) continue;
          const mx=qx>0?qx:0, my=qy>0?qy:0, mz=qz>0?qz:0, m=Math.sqrt(mx*mx+my*my+mz*mz); if(m>1e-6){ if(m<r) touch(k,mx/m*Math.sign(x),my/m*Math.sign(y),mz/m*Math.sign(z),r-m); } else if(qy>=qx-.03&&qy>=qz-.03||y>0) touch(k,0,1,0,r-qy); else if(qx>qz) touch(k,Math.sign(x),0,0,r-qx); else touch(k,0,0,Math.sign(z),r-qz); }
        if(X[k+1]<gy) touch(k,0,1,0,gy-X[k+1]);
        if(lm){ if(X[k]<lm[0]) X[k]=lm[0]; else if(X[k]>lm[1]) X[k]=lm[1]; if(X[k+2]<lm[2]) X[k+2]=lm[2]; else if(X[k+2]>lm[3]) X[k+2]=lm[3]; }
      }
      const ih=1/h; for(let k=0;k<N*3;k++) V[k]=(X[k]-O[k])*ih; }
    // two layers of the quilt do not pass through each other: near points that are far apart along the cloth push away
    function apart(){ head.fill(-1); const c=1/cell; for(let i=0,k=0;i<N;i++,k+=3){ const q=hash(Math.floor(X[k]*c),Math.floor(X[k+1]*c),Math.floor(X[k+2]*c)); next[i]=head[q]; head[q]=i; }
      for(let i=0,k=0;i<N;i++,k+=3){ const a=Math.floor(X[k]*c), b=Math.floor(X[k+1]*c), e=Math.floor(X[k+2]*c), iu=i%nu, iv=(i/nu)|0;
        for(let x=-1;x<2;x++) for(let y=-1;y<2;y++) for(let z=-1;z<2;z++) for(let j=head[hash(a+x,b+y,e+z)];j>=0;j=next[j]){ if(j<=i) continue; if(Math.abs(j%nu-iu)<3&&Math.abs(((j/nu)|0)-iv)<3) continue; const q=j*3, dx=X[q]-X[k], dy=X[q+1]-X[k+1], dz=X[q+2]-X[k+2], d2=dx*dx+dy*dy+dz*dz; if(d2>=R*R||d2<1e-10) continue; const d=Math.sqrt(d2), m=(R-d)/d*.5; if(!fix[i]){ X[k]-=dx*m; X[k+1]-=dy*m; X[k+2]-=dz*m; } if(!fix[j]){ X[q]+=dx*m; X[q+1]+=dy*m; X[q+2]+=dz*m; } } } }
    const hash=(a,b,c)=>((a*73856093)^(b*19349663)^(c*83492791))&4095;
    return S; }

  // the padded quilt round those points: top, lining and hem in one mesh. The cotton is thickest between the rows of stitching
  function body(S,m,o={}){ const {nu,nv,N,X}=S, C=N*2, P=new Float32Array(C*3), U=new Float32Array(C*2), I=[], T=new Float32Array(N), Q=new Float32Array(N*3), hem=o.hem??.35, th=o.th??PAD;
    for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=j*nu+i, e=Math.min(i,nu-1-i,j,nv-1-j), pu=Math.abs(Math.sin(i/(nu-1)*Math.PI*(o.su||4))), pv=Math.abs(Math.sin(j/(nv-1)*Math.PI*(o.sv||5))); T[a]=th*(e===0?hem:e===1?.85:1)*(.78+.42*Math.sqrt(Math.min(1,Math.min(pu,pv)*1.6))); U[a*2]=U[(a+N)*2]=i/(nu-1); U[a*2+1]=1-j/(nv-1); U[(a+N)*2+1]=o.lining??1.02; }
    const quad=(a,b,c,d)=>I.push(a,b,c,b,d,c);
    for(let j=0;j<nv-1;j++) for(let i=0;i<nu-1;i++){ const a=j*nu+i; quad(a,a+1,a+nu,a+nu+1); quad(a+1+N,a+N,a+nu+1+N,a+nu+N); }
    for(let i=0;i<nu-1;i++){ quad(i+N,i+1+N,i,i+1); const a=(nv-1)*nu+i; quad(a,a+1,a+N,a+1+N); } for(let j=0;j<nv-1;j++){ const a=j*nu; quad(a+N,a,a+nu+N,a+nu); const b=a+nu-1; quad(b,b+N,b+nu,b+nu+N); }
    const g=new THREE.BufferGeometry(), pa=new THREE.BufferAttribute(P,3); g.setAttribute('position',pa); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setIndex(I);
    const k=new THREE.Mesh(g,m); k.castShadow=k.receiveShadow=true;
    k.fit=()=>{ for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=(j*nu+i)*3, l=(j*nu+Math.max(0,i-1))*3, r=(j*nu+Math.min(nu-1,i+1))*3, d=(Math.max(0,j-1)*nu+i)*3, u=(Math.min(nv-1,j+1)*nu+i)*3, ax=X[r]-X[l], ay=X[r+1]-X[l+1], az=X[r+2]-X[l+2], bx=X[u]-X[d], by=X[u+1]-X[d+1], bz=X[u+2]-X[d+2]; let x=ay*bz-az*by, y=az*bx-ax*bz, z=ax*by-ay*bx; const n=Math.hypot(x,y,z)||1; Q[a]=x/n; Q[a+1]=y/n; Q[a+2]=z/n; }
      for(let a=0;a<N;a++){ const q=a*3, t=T[a], s=q+N*3; for(let c=0;c<3;c++){ P[q+c]=X[q+c]+Q[q+c]*t; P[s+c]=X[q+c]-Q[q+c]*t*.9; } } pa.needsUpdate=true; g.computeVertexNormals(); g.computeBoundingSphere(); return k; };
    return k.fit(); }

  // ---- things with soft edges: a box whose faces swell a little and whose edges are round. dent: [x,z,radius,depth] where a head lies
  function slab(w,h,d,o={}){ const nx=o.nx||16, nz=o.nz||18, r=Math.min(o.r??h*.46,h*.5), g=new THREE.BoxGeometry(w,h,d,nx,4,nz), p=g.attributes.position, a=w/2, b=h/2, c=d/2, S=o.seed||1;
    for(let i=0;i<p.count;i++){ let x=p.getX(i), y=p.getY(i), z=p.getZ(i); const ux=x/a, uz=z/c; let e=Math.pow(Math.max(0,1-Math.pow(Math.abs(ux),o.pw||10)),.5)*Math.pow(Math.max(0,1-Math.pow(Math.abs(uz),o.pw||10)),.5); const flat=1-(1-e)*(o.thin??.55);
      // rounded: pull the point onto a box shrunk by r, then out again by r
      const sx=Math.max(-a+r,Math.min(a-r,x)), sy=Math.max(-b+r,Math.min(b-r,y)), sz=Math.max(-c+r,Math.min(c-r,z)), dx=x-sx, dy=y-sy, dz=z-sz, n=Math.hypot(dx,dy,dz); if(n>1e-6){ x=sx+dx/n*r; y=sy+dy/n*r; z=sz+dz/n*r; }
      y*=flat; if(o.wave) y+=o.wave*(Math.sin(x*11+S*2.1+z*5)*.5+Math.sin(z*17-x*7+S)*.5)*e*(y>0?1:.25);
      if(o.dent&&y>0){ const q=o.dent, t=Math.hypot((x-q[0])/q[2],(z-q[1])/(q[2]*(q[4]||1))); y-=q[3]*Math.exp(-t*t*1.3)*(y/b); }
      p.setXYZ(i,x,y,z); }
    const m=weld(g); m.computeVertexNormals(); return m; }
  // the six sides of the box joined, so the light goes round the edges
  function weld(g){ const p=g.attributes.position, u=g.attributes.uv, at=new Map(), P=[], U=[], I=[], ix=[]; for(let i=0;i<p.count;i++){ const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*2e4)).join(); let j=at.get(k); if(j===undefined){ at.set(k,j=P.length/3); P.push(p.getX(i),p.getY(i),p.getZ(i)); U.push(u.getX(i),u.getY(i)); } ix.push(j); }
    const q=g.index.array; for(let i=0;i<q.length;i+=3){ const a=ix[q[i]], b=ix[q[i+1]], c=ix[q[i+2]]; if(a!==b&&b!==c&&a!==c) I.push(a,b,c); }
    const o=new THREE.BufferGeometry(); o.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); o.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); o.setIndex(I); return o; }
  const mesh=(g,m,x,y,z,p)=>{ const k=new THREE.Mesh(g,m); k.position.set(x,y,z); k.castShadow=k.receiveShadow=true; if(p) p.add(k); return k; };
  const pillow=(w,h,d,dent)=>slab(w,h,d,{r:h*.5,pw:3.2,thin:.8,nx:20,nz:14,wave:.004,dent});
  // a quilt folded in `n`: one long band of it going to and fro, the round folds towards −z
  function folded(w,h,d,n,seed=1){ const t=h/n, r=t*.5, pts=[], z1=d/2-r, z0=-d/2+r;   // the middle line, from the bottom up
    for(let k=0;k<n;k++){ const y=t*(k+.5), dir=k%2?1:-1, a=dir<0?z1:z0, b=dir<0?z0:z1; for(let i=0;i<=8;i++) pts.push([a+(b-a)*i/8,y]); if(k<n-1) for(let i=1;i<4;i++){ const f=-Math.PI/2+Math.PI*i/4; pts.push([b+dir*Math.cos(f)*r,y+r+Math.sin(f)*r]); } }
    const m=pts.length, nu=18, P=[], U=[], I=[], ring=[]; const nor=pts.map((p,i)=>{ const a=pts[Math.max(0,i-1)], b=pts[Math.min(m-1,i+1)], x=b[0]-a[0], y=b[1]-a[1], l=Math.hypot(x,y)||1; return [-y/l,x/l]; });
    for(let i=0;i<m;i++) ring.push([i,1]); for(let i=m-1;i>=0;i--) ring.push([i,-1]);
    for(let u=0;u<=nu;u++){ const x=(u/nu-.5)*w, e=Math.pow(1-Math.pow(Math.abs(u/nu*2-1),7),.5), k=.2+.8*e; ring.forEach(([i,s],q)=>{ const end=Math.min(i,m-1-i), f=k*(end===0?.45:end===1?.9:1)*r*.99, p=pts[i], sag=.006*Math.sin(x*9+i*.5+seed*2)+.004*Math.sin(x*21+seed+i); P.push(x+.006*Math.sin(p[1]*60+seed),Math.max(.001,p[1]+nor[i][1]*f*s+sag*(p[1]/h)*e-(1-e)*.12*p[1]),p[0]+nor[i][0]*f*s+.006*Math.sin(x*7+i*.8+seed)); U.push(u/nu,.3+.6*q/ring.length); }); }
    const c=ring.length; for(let u=0;u<nu;u++) for(let q=0;q<c;q++){ const a=u*c+q, b=u*c+(q+1)%c; I.push(a,b,a+c,b,b+c,a+c); } for(const u of [0,nu]) for(let q=0;q<m-1;q++){ const a=u*c+q, b=a+1, A=u*c+c-1-q, B=A-1; if(u) I.push(a,b,A,b,B,A); else I.push(a,A,b,b,A,B); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(P,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  // the cover: plain cotton with a faint stripe, a white band at the neck; the lining takes the band's colour from the edge of the picture
  const covers=new Map();
  function cover(c,o={}){ const k=c+'|'+(o.band??1); let t=covers.get(k); if(t) return t; const q=new THREE.Color(c), css=f=>'#'+q.clone().multiplyScalar(f).getHexString();
    t=ctex(512,512,(g,w,h)=>{ g.fillStyle=css(1); g.fillRect(0,0,w,h); for(let x=0;x<w;x+=16){ g.fillStyle=x%64?css(.93):css(1.12); g.fillRect(x,0,x%64?3:2,h); } g.fillStyle='rgba(255,255,255,.035)'; for(let y=0;y<h;y+=3) g.fillRect(0,y,w,1);
      const b=(o.band??1)*h*.1; g.fillStyle='#ece5d6'; g.fillRect(0,0,w,b); g.fillRect(0,h-6,w,6); if(b){ g.fillStyle='rgba(90,76,56,.28)'; g.fillRect(0,b-2,w,2); } });
    t.wrapS=t.wrapT=THREE.ClampToEdgeWrapping; covers.set(k,t); return t; }
  // a bed made up and left: the quilt spread from the foot (at zf) towards the head (−z), its upper edge turned back so the lining shows (skew: on a slant)
  function made(p,m,o){ const t=o.top, S=sheet({w:o.w,l:o.l,nu:28,nv:34,ground:o.ground,boxes:o.boxes,lim:o.lim,at:(x0,z,u,v)=>{ const a=o.skew||0, sa=Math.sin(a), ca=Math.cos(a); let s=(1-v)*o.l, x=x0; const b=(s-o.turn)*ca-x*sa; if(b>0){ x+=2*b*sa; s-=2*b*ca; } const y=t+.05+.03*Math.sin(x*6+s*4+o.w)*Math.sin(s*5-x*3); return [-x*.965+.02*Math.sin(s*4),y+(b>0?Math.min(.07,b*1.6):0),o.zf-s*.965]; }}).run(.9); const k=body(S,m,{su:3,sv:4,th:.028}); k.position.set(o.x||0,0,o.z||0); p.add(k); return k; }
  return {PAD,made,sheet,body,slab,pillow,folded,mesh,cover}; })();
// {% endraw %}

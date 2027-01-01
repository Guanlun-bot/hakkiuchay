// {% raw %}
/* ================= 茶室的雨林缸 =================
   A planted paludarium in the upper half of bays b3–b5 of the tea cabinet (04-zhiliao.js leaves the opening): cork and
   rock wall with creeping fig, a leaning tree with roots, slate ledges with a waterfall into a small pool, ferns,
   bromeliads, air plants, orchids, five poison dart frogs, two red-eyed tree frogs, drifting mist.
   Everything still is gathered into two meshes (hard things, leaves). The tube's light is worked out here, not with lamps
   in the scene: each vertex carries how much of the tube it can see (SH.x), how open it is all round (SH.y), and wetness
   or sway (SH.z), so the plants shade one another and the tank costs the rest of the house nothing.
   Tank space: x to the viewer's right (-W/2…W/2), y up from the counter, z from the back wall (0) to the glass (GZ). */
{ const W=2.317, HT=.87, GZ=.432, WATER=.088, pick={type:'viv'}, lpick={type:'vivlamp'};
  const V=new THREE.Group(); V.position.set(ZP.right,.9,(ZP.front+ZP.back)/2); V.rotation.y=Math.PI/2; scene.add(V); V.updateMatrixWorld(true);
  const R=rnd(20261), {sin,cos,PI,abs,min,max,floor,hypot,sqrt,atan2}=Math, cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{ const t=cl((x-a)/(b-a)); return t*t*(3-2*t); }, pickOne=a=>a[floor(R()*a.length)];
  const h3=(x,y,z)=>{ let n=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(z,1274126177); n=Math.imul(n^(n>>>13),1103515245); return ((n^(n>>>16))>>>0)/4294967296; };
  const noise=(x,y,z)=>{ const i=floor(x),j=floor(y),k=floor(z); let u=x-i,v=y-j,w=z-k; u=u*u*(3-2*u); v=v*v*(3-2*v); w=w*w*(3-2*w);
    return mix(mix(mix(h3(i,j,k),h3(i+1,j,k),u),mix(h3(i,j+1,k),h3(i+1,j+1,k),u),v),mix(mix(h3(i,j,k+1),h3(i+1,j,k+1),u),mix(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w); };
  const fbm=(x,y,z)=>noise(x,y,z)*.55+noise(x*2.1,y*2.1,z*2.1)*.28+noise(x*4.3,y*4.3,z*4.3)*.17;
  const V3=(x,y,z)=>new THREE.Vector3(x,y,z), col=h=>{ const c=new THREE.Color(h); return [c.r,c.g,c.b]; }, cmix=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)], cmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];

  /* ---------- gathering geometry ---------- */
  const pile=()=>({p:[],n:[],uv:[],c:[],s:[],i:[],count:0});
  const HARD=pile(), LEAF=pile();
  const vert=(B,x,y,z,nx,ny,nz,u,v,c,sz)=>{ B.p.push(x,y,z); B.n.push(nx,ny,nz); B.uv.push(u,v); B.c.push(c[0],c[1],c[2]); B.s.push(1,1,sz); return B.count++; };
  const geoOf=B=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(B.uv,2)); g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3)); g.setAttribute('aS',new THREE.Float32BufferAttribute(B.s,3)); g.setIndex(B.i); return g; };
  // a grid of points, normals from its neighbours; colour and wetness decided once the normal is known
  function sheet(B,nu,nv,at,paint,wrapU=false,flip=false){ const P=[]; for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++) P.push(at(i/nu,j/nv)); const w=nu+1, g=(i,j)=>P[j*w+i], base=B.count;
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){ const a=g(i>0?i-1:wrapU?nu-1:0,j), b=g(i<nu?i+1:wrapU?1:nu,j), c=g(i,max(0,j-1)), d=g(i,min(nv,j+1));
      let nx=(b[1]-a[1])*(d[2]-c[2])-(b[2]-a[2])*(d[1]-c[1]), ny=(b[2]-a[2])*(d[0]-c[0])-(b[0]-a[0])*(d[2]-c[2]), nz=(b[0]-a[0])*(d[1]-c[1])-(b[1]-a[1])*(d[0]-c[0]); let l=hypot(nx,ny,nz)*(flip?-1:1); if(abs(l)<1e-12&&wrapU){ const e=j?-1:1, t=g(0,0), f=g(0,nv); nx=(t[0]-f[0])*e; ny=(t[1]-f[1])*e; nz=(t[2]-f[2])*e; l=hypot(nx,ny,nz)||1; } nx/=l||1; ny/=l||1; nz/=l||1;   // the pole of a ball has no slope of its own
      const p=g(i,j), q=paint(p[0],p[1],p[2],nx,ny,nz,i/nu,j/nv); vert(B,p[0],p[1],p[2],nx,ny,nz,i/nu,j/nv,q.c,q.w||0); }
    for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){ const a=base+j*w+i, b=a+1, c=a+w, d=c+1; flip?B.i.push(a,c,b,b,c,d):B.i.push(a,b,c,b,d,c); } }

  /* ---------- the ground, and the wall that wraps the back and both ends ---------- */
  const POOL={x:.56,z:.335,rx:.40,rz:.17};
  const poolK=(x,z)=>{ const a=atan2(z-POOL.z,x-POOL.x); return hypot((x-POOL.x)/POOL.rx,(z-POOL.z)/POOL.rz)*(1+.10*sin(a*3+1)+.07*sin(a*5)); };
  const ground=(x,z)=>{ let h=.108+.10*sm(.36,.05,z)+.10*sm(-.25,-1.1,x)*(1-.55*sm(.2,.42,z))+.05*sm(.9,1.15,x)+(fbm(x*7+9,3,z*7)-.5)*.055; h-=.035*sm(.22,0,abs(x+.12-(z-.2)*.5));   // a little valley runs up the middle
    const k=poolK(x,z); return mix(.026+.02*fbm(x*14,1,z*14),h,sm(.78,1.12,k)); };
  const WL=[.40,W-.02,.40], WR=.10;   // left end, back, right end, with rounded corners
  const wallBase=s=>{ const hw=(W-.02)/2, a=.44-WR, b=2*hw-2*WR, q=WR*PI/2, L=2*a+b+2*q; let t=s*L; if(t<a) return [-hw,.44-t,1,0]; t-=a; if(t<q){ const g=t/WR; return [-hw+WR-WR*cos(g),WR-WR*sin(g),cos(g),sin(g)]; } t-=q; if(t<b) return [-hw+WR+t,0,0,1]; t-=b; if(t<q){ const g=t/WR; return [hw-WR+WR*sin(g),WR-WR*cos(g),-sin(g),cos(g)]; } t-=q; return [hw,WR+t,-1,0]; };
  const wallAt=(s,y)=>{ const [x,z,nx,nz]=wallBase(s); const r=1-abs(2*fbm(x*4+z*3,y*5,z*4+7)-1); let d=.022+.055*r*r+.022*fbm(x*13,y*9,z*13); d+=.03*sm(.35,.05,y); d*=sm(.445,.36,z); return [x+nx*d,y,z+.022+nz*d]; };
  const MOSS=[col(0x3d5c17),col(0x547a1f),col(0x2c4a16),col(0x6d8c2c)], SOIL=[col(0x20150d),col(0x33231a),col(0x140d08)], CORK=[col(0x4a3524),col(0x2a1b11),col(0x6b5138)], SLATE=[col(0x34373a),col(0x4a4c4a),col(0x23272a),col(0x57544c)];
  const mossC=(x,y,z)=>{ const k=fbm(x*22,y*22,z*22); return cmix(cmix(MOSS[2],MOSS[0],cl(k*2)),MOSS[1+(k>.6?2:0)],cl(k*2-.7)); };
  sheet(HARD,190,64,(u,v)=>wallAt(u,v*HT),(x,y,z,nx,ny,nz)=>{ const k=fbm(x*9,y*16,z*9); let c=cmix(CORK[1],k>.5?CORK[2]:CORK[0],cl(abs(k-.5)*3.2)); const m=sm(.50,.62,fbm(x*3.4+4,y*4,z*4))*sm(-.55,.15,ny+.25); c=cmix(c,mossC(x,y,z),m*.9); return {c,w:.25}; });
  sheet(HARD,210,38,(u,v)=>{ const x=(u-.5)*(W-.01), z=mix(GZ,.02,v); return [x,ground(x,z),z]; },(x,y,z,nx,ny,nz)=>{ const k=poolK(x,z); let c=cmix(SOIL[0],SOIL[1],fbm(x*30,2,z*30)); const m=sm(.40,.52,fbm(x*4.2+2,8,z*5))*sm(1.0,1.18,k); c=cmix(c,mossC(x,y,z),m); if(k<1.08) c=cmix(cmix(col(0x4a4436),col(0x6a5f4a),fbm(x*60,1,z*60)),c,sm(.95,1.08,k)); return {c,w:mix(.8,.12,sm(.95,1.2,k))}; });

  /* ---------- branches, roots, stones ---------- */
  const spine=pts=>new THREE.CatmullRomCurve3(pts.map(p=>V3(p[0],p[1],p[2])),false,'centripetal');
  const frames=(cv,n)=>{ const P=cv.getPoints(n), F=[]; let N=null; for(let i=0;i<=n;i++){ const t=P[min(n,i+1)].clone().sub(P[max(0,i-1)]).normalize(); if(!N){ N=abs(t.y)>.9?V3(1,0,0):V3(0,1,0); } N=N.clone().sub(t.clone().multiplyScalar(N.dot(t))).normalize(); F.push({p:P[i],t,n:N,b:t.clone().cross(N)}); } return F; };
  const LIMBS=[];
  const limb=(pts,r0,r1,{seg=26,rad=10,rough=.22,moss=1,cols=[0x3e2c1e,0x5d4630,0x251810],pow=1,wet=.2,B=HARD}={})=>{ const cv=spine(pts), F=frames(cv,seg), c0=cols.map(col), sd=R()*50;
    const r=t=>mix(r0,r1,Math.pow(t,pow)); LIMBS.push({F,r});
    sheet(B,rad,seg,(u,v)=>{ const f=F[Math.round(v*seg)], a=u*PI*2, rr=r(v)*(1+rough*((1-abs(2*noise(cos(a)*2.2+sd,sin(a)*2.2,v*seg*.16)-1))*1.5-.75)); return [f.p.x+(f.n.x*cos(a)+f.b.x*sin(a))*rr,f.p.y+(f.n.y*cos(a)+f.b.y*sin(a))*rr,f.p.z+(f.n.z*cos(a)+f.b.z*sin(a))*rr]; },
      (x,y,z,nx,ny,nz,u)=>{ const k=noise(cos(u*PI*2)*5+sd,sin(u*PI*2)*5,(x+y)*9); let c=cmix(cmix(c0[2],c0[0],cl(k*2)),c0[1],cl(k*2-1)); if(moss) c=cmix(c,mossC(x,y,z),sm(.25,.75,ny+(fbm(x*11,y*11,z*11)-.5)*1.5)*moss); return {c,w:wet}; },true); return F; };
  // the leaning tree: a buttressed foot on the left, the trunk sweeping up to the right, limbs reaching across the glade
  const TRUNK=limb([[-.80,.10,.17],[-.76,.26,.165],[-.62,.42,.15],[-.44,.53,.16],[-.22,.60,.17],[.02,.70,.14],[.12,.845,.115]],.085,.040,{seg:44,rad:18,rough:.42,pow:.6});
  const BR1=limb([[-.50,.50,.17],[-.34,.47,.25],[-.14,.46,.30],[.08,.52,.31],[.27,.50,.27],[.42,.545,.21]],.034,.011,{seg:32,rad:11,rough:.4});
  const BR2=limb([[-.66,.38,.17],[-.82,.50,.23],[-.95,.56,.27],[-1.07,.68,.25]],.032,.012,{seg:22,rad:10,rough:.4});
  const BR3=limb([[-.10,.47,.30],[-.02,.40,.35],[.10,.37,.37],[.18,.31,.36]],.014,.005,{seg:16,rad:8});
  const BR4=limb([[.02,.69,.15],[.22,.71,.22],[.44,.76,.24],[.62,.74,.20]],.022,.007,{seg:22,rad:9,rough:.35});
  for(const pts of [[[-.78,.22,.18],[-.66,.17,.24],[-.50,.155,.29],[-.33,.125,.33],[-.22,.10,.36]],[[-.80,.22,.17],[-.93,.20,.25],[-1.02,.19,.33],[-1.08,.15,.40]],[[-.78,.20,.20],[-.76,.17,.30],[-.70,.14,.37],[-.72,.10,.43]],[[-.74,.24,.15],[-.58,.23,.13],[-.42,.22,.14],[-.30,.18,.17]],[[-.62,.165,.255],[-.55,.15,.34],[-.47,.12,.40]]]) limb(pts,.036,.008,{seg:22,rad:9,rough:.35,pow:.7});
  for(let i=0;i<15;i++){ const x=mix(-1.05,1.08,R()), z=mix(.09,.30,R()), L=.16+R()*.36; limb([[x,HT,z],[x+(R()-.5)*.03,HT-L*.4,z+.01],[x+(R()-.5)*.05,HT-L,z+(R()-.5)*.04]],.0028,.0012,{seg:10,rad:5,moss:.25,cols:[0x6b5334,0x8a7048,0x4a3822]}); }   // aerial roots
  // a block of slate: a ball cut by a handful of planes, bedded in thin layers
  const stone=(x,y,z,sx,sy,sz,{ry=0,rz=0,moss=.8,wet=.3,nu=34,nv=24,cols=SLATE,rough=.3}={})=>{ const sd=R()*90, cuts=[[0,1,0,.74],[0,-1,0,.8]]; for(let i=0;i<9;i++){ const a=i/9*PI*2+R()*.5, b=(R()-.5)*.9; cuts.push([cos(a)*cos(b),sin(b),sin(a)*cos(b),.70+R()*.26]); } const cy=cos(ry), sn=sin(ry), cz=cos(rz), sz2=sin(rz);
    sheet(HARD,nu,nv,(u,v)=>{ const a=u*PI*2, b=v*PI; let X=sin(b)*cos(a), Y=cos(b), Z=sin(b)*sin(a); let k=0; for(const c of cuts){ const d=X*c[0]+Y*c[1]+Z*c[2]; if(d>0) k+=Math.pow(d/c[3],18); } k=Math.pow(k,-1/18); const Yk=Y*k*sy; const q=1+rough*(fbm(X*1.7+sd,Y*1.7,Z*1.7)-.5)+.10*(noise(X*2+sd,Yk*95+sd,Z*2)-.5)+.05*(noise(X*7+sd,Yk*160,Z*7)-.5); X*=k*q*sx; Y*=k*q*sy; Z*=k*q*sz; const X2=X*cz-Y*sz2, Y2=X*sz2+Y*cz; return [x+X2*cy+Z*sn,y+Y2,z-X2*sn+Z*cy]; },
      (px,py,pz,nx,ny,nz)=>{ const k=fbm(px*14+sd,py*46,pz*14); let c=cmix(cols[2],cols[k>.52?1:0],cl(k*1.7)); if(k>.66) c=cmix(c,cols[3],.6); c=cmix(c,mossC(px,py,pz),sm(.45,.85,ny+(fbm(px*13,py*13,pz*13)-.5)*1.3)*moss); if(py<WATER) c=cmul(c,.75); return {c,w:max(wet,sm(WATER+.03,WATER,py))}; },true); };
  // slate ledges, stepping down and forward to the pool
  const wet={wet:1,moss:.12};
  stone(.71,.50,.085,.155,.075,.085,{ry:.1,...wet}); stone(.67,.325,.15,.165,.075,.085,{ry:-.12,...wet}); stone(.635,.165,.225,.15,.066,.075,{ry:.16,...wet});
  for(const [x,y,z,sx,sy,sz,ry,rz] of [[.53,.56,.085,.09,.10,.07,.4,.15],[.90,.58,.09,.10,.12,.08,-.3,-.1],[.47,.40,.12,.09,.10,.08,.7,.1],[.88,.40,.15,.10,.10,.09,-.5,-.1],[.42,.22,.17,.10,.10,.09,.3,0],[.84,.22,.22,.10,.10,.09,-.2,.1],[1.02,.30,.15,.10,.17,.10,.3,0],[.72,.67,.06,.12,.08,.06,.2,.1],[.30,.13,.22,.08,.06,.06,.5,0],[1.03,.12,.30,.10,.08,.09,.8,0],[.66,.30,.055,.36,.30,.06,0,0],[.57,.45,.10,.07,.06,.06,.9,.2],[.80,.47,.12,.07,.06,.06,.4,-.2],[.54,.27,.17,.07,.07,.07,1.2,.1],[.75,.29,.20,.06,.06,.06,.2,0],[.51,.13,.24,.07,.06,.06,.6,0],[.76,.12,.27,.07,.06,.06,2,0],[.94,.46,.12,.08,.07,.07,1.4,0]]) stone(x,y,z,sx,sy,sz,{ry,rz,moss:.95,wet:.45});
  for(const [x,z,s] of [[-1.0,.36,.05],[-.36,.37,.042],[-.04,.30,.05],[.10,.38,.036],[.19,.30,.045],[-.14,.17,.05],[.47,.385,.035],[.90,.39,.045],[.74,.375,.025]]) stone(x,ground(x,z)+s*.25,z,s*(1.1+R()*.4),s*(.6+R()*.3),s*(.8+R()*.3),{ry:R()*6,nu:26,nv:18,moss:.8});
  const PEB=[0x6e675a,0x4b4a47,0x8d8371,0x3a3c3e,0x7a5e48].map(col);
  for(let i=0;i<230;i++){ const a=R()*PI*2, k=i<110?sqrt(R())*.95:.9+R()*.22, x=POOL.x+cos(a)*k*POOL.rx, z=POOL.z+sin(a)*k*POOL.rz; if(z>GZ-.008||z<.05) continue; const s=.005+R()*R()*.014, c=pickOne(PEB), sq=.55+R()*.3, ry=R()*3, y=ground(x,z)+s*.3;
    sheet(HARD,8,5,(u,v)=>{ const A=u*PI*2, b=v*PI, X=sin(b)*cos(A)*1.3, Z=sin(b)*sin(A); return [x+(X*cos(ry)+Z*sin(ry))*s,y+cos(b)*s*sq,z+(Z*cos(ry)-X*sin(ry))*s]; },(px,py)=>({c:cmul(c,py<WATER?.8:1),w:.9}),true); }
  // tiny mushrooms at the foot of the tree
  for(const [x,z,s] of [[-.60,.33,1],[-.575,.345,.7],[-.625,.35,.55],[-.555,.325,.5],[-.95,.38,.8],[-.93,.395,.55]]){ const y=ground(x,z)-.002, hh=.026*s, lx=(R()-.5)*.008, cap=col(0xc8783a), pale=col(0xe6d6b4); limb([[x,y,z],[x+lx,y+hh*.6,z],[x+lx*1.6,y+hh,z]],.0018*s,.0013*s,{seg:5,rad:6,moss:0,rough:0,cols:[0xe6d6b4,0xe6d6b4,0xcbb68c]});
    sheet(HARD,12,6,(u,v)=>{ const a=u*PI*2, r=sin(v*PI*.62)*.010*s; return [x+lx*1.6+cos(a)*r,y+hh+(cos(v*PI*.62)-.35)*.0075*s,z+sin(a)*r]; },(px,py,pz,nx,ny,nz,u,v)=>({c:cmix(cap,pale,v*v*.8),w:.6}),true); }

  await __part(0.2);
  /* ---------- one sheet of leaf pictures, 4 × 4 ---------- */
  const CS=512, CELL={fern:0,maiden:1,heart:2,fitt:3,jewel:4,strap:5,moss:6,fig:7,litter:8,sela:9,orchid:10,lance:11,leca:12,soil:13,grass:14,drops:15};
  const atlas=(()=>{ const N=CS*4, mk=()=>{ const c=document.createElement('canvas'); c.width=c.height=N; return c.getContext('2d',{willReadFrequently:true}); }, gc=mk(), ga=mk();
    const leafShape=(g,L,w,tip=.55)=>{ g.beginPath(); g.moveTo(0,0); g.bezierCurveTo(-w*1.25,-L*.18,-w*.95,-L*tip,0,-L); g.bezierCurveTo(w*.95,-L*tip,w*1.25,-L*.18,0,0); g.closePath(); };
    const cell=(name,bg,draw)=>{ const k=CELL[name], X=(k%4)*CS, Y=floor(k/4)*CS; for(const [g,isC] of [[gc,1],[ga,0]]){ g.save(); g.beginPath(); g.rect(X,Y,CS,CS); g.clip(); if(isC){ g.fillStyle=bg; g.fillRect(X,Y,CS,CS); } g.translate(X+CS/2,Y+CS); g.lineCap='round'; draw(g,rnd(k*97+11)); g.restore(); } };
    const hsl=(h,s,l)=>`hsl(${h},${s}%,${l}%)`;
    const pinna=(g,x,y,L,w,a,h,l)=>{ g.save(); g.translate(x,y); g.rotate(a); for(const s of [-1,1]){ g.fillStyle=hsl(h,50,l+(s>0?4:0)); g.beginPath(); g.moveTo(0,0); const n=9; for(let i=0;i<n;i++){ const t=i/n, t2=(i+1)/n; g.lineTo(s*w*(1-t*.72)*(i?1:.7),-L*(t+.075)); g.lineTo(s*w*(1-t2*.72)*.66,-L*t2); } g.lineTo(0,-L); g.closePath(); g.fill(); } g.strokeStyle=hsl(h-6,42,l+10); g.lineWidth=2; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-L*.95); g.stroke(); g.restore(); };
    cell('fern','#3f6e22',(g)=>{ g.strokeStyle='#6d7a33'; g.lineWidth=7; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-490); g.stroke(); for(let i=0;i<19;i++){ const t=i/18, y=-52-t*440, L=236*Math.pow(sin(PI*min(1,.20+.80*(1-t))),.8)*(1-t*.32)*(t<.12?.65+t*3:1)+5; for(const s of [-1,1]) pinna(g,0,y,L,15-6*t,s*(1.36-.55*t),100,23+t*8); } });
    cell('maiden','#5c9030',(g,Q)=>{ const fan=(x,y,r,a)=>{ g.save(); g.translate(x,y); g.rotate(a); g.fillStyle=hsl(92+Q()*10,54,33+Q()*14); g.beginPath(); g.moveTo(0,r*.6); g.lineTo(-r,-r*.35); for(let i=0;i<=5;i++) g.lineTo(-r+i*r*.4,-r*(.55+.45*sin(i/5*PI))+(i%2?r*.12:0)); g.closePath(); g.fill(); g.restore(); };
      const twig=(x,y,a,L,d)=>{ const x2=x+sin(a)*L,y2=y-cos(a)*L; g.strokeStyle='#22140e'; g.lineWidth=d?2.2:4; g.beginPath(); g.moveTo(x,y); g.lineTo(x2,y2); g.stroke(); const n=d?6:9; for(let i=1;i<=n;i++){ const t=i/n, px=mix(x,x2,t), py=mix(y,y2,t); if(d) for(const s of [-1,1]) fan(px+cos(a)*s*13,py+sin(a)*s*13,14,a+s*.9); else if(i>1) for(const s of [-1,1]) twig(px,py,a+s*(1.15-.5*t),130*(1.1-t*.75),1); } if(d) fan(x2,y2-6,14,a); }; twig(0,0,0,440,0); });
    const veined=(g,Q,L,w,c0,c1,vein,vw,n,net)=>{ const gr=g.createLinearGradient(0,0,0,-L); gr.addColorStop(0,c0); gr.addColorStop(1,c1); g.fillStyle=gr; leafShape(g,L,w); g.fill(); g.save(); leafShape(g,L,w); g.clip(); g.strokeStyle=vein; g.lineWidth=vw*1.7; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-L); g.stroke(); for(let i=0;i<n;i++) for(const s of [-1,1]){ const y=-L*(.05+.86*i/n); g.lineWidth=vw; g.beginPath(); g.moveTo(0,y); g.quadraticCurveTo(s*w*.55,y-L*.05,s*w*1.05,y-L*.20); g.stroke(); if(net) for(let k=1;k<5;k++){ g.lineWidth=vw*.5; g.beginPath(); g.moveTo(s*w*k*.2,y-L*.03*k); g.lineTo(s*w*(k*.2+.1),y-L*.03*k-L/n*.95); g.stroke(); } }
      g.globalAlpha=.16; g.fillStyle='#000'; g.fillRect(-w*1.3,-L,w*1.3,L); g.restore(); };
    cell('heart','#3c7024',(g,Q)=>{ g.fillStyle='#3f7626'; for(const s of [-1,1]){ g.beginPath(); g.ellipse(s*95,-95,112,92,s*.6,0,7); g.fill(); } g.beginPath(); g.moveTo(-205,-120); g.bezierCurveTo(-215,-290,-60,-390,0,-500); g.bezierCurveTo(60,-390,215,-290,205,-120); g.closePath(); g.fill(); g.globalCompositeOperation='source-atop'; if(g===gc){ g.globalCompositeOperation='source-over'; } g.strokeStyle='#86ad55'; g.lineWidth=7; g.beginPath(); g.moveTo(0,-60); g.lineTo(0,-480); g.stroke(); g.lineWidth=3; for(let i=0;i<7;i++) for(const s of [-1,1]){ const y=-90-i*48; g.beginPath(); g.moveTo(0,y); g.quadraticCurveTo(s*(80-i*5),y-10,s*(165-i*20),y-(i<1?-25:45)); g.stroke(); } });
    cell('fitt','#35602c',(g,Q)=>veined(g,Q,490,205,'#2f5a2a','#3f7033','#cfa9a6',5,8,true));
    cell('jewel','#3a1a1e',(g,Q)=>{ veined(g,Q,490,175,'#2a1216','#4a2026','#b87050',4,6,true); });
    cell('strap','#ffffff',(g,Q)=>{ g.fillStyle='#e9e9e0'; g.fillRect(-256,-512,512,512); for(let i=0;i<70;i++){ g.strokeStyle=Q()<.5?'rgba(120,130,90,.20)':'rgba(255,255,255,.22)'; g.lineWidth=2+Q()*7; const x=-256+Q()*512; g.beginPath(); g.moveTo(x,0); g.lineTo(x+(Q()-.5)*20,-512); g.stroke(); } for(let i=0;i<46;i++){ g.fillStyle='rgba(90,40,30,.22)'; g.beginPath(); g.ellipse(-256+Q()*512,-Q()*512,6+Q()*16,4+Q()*9,0,0,7); g.fill(); } });
    cell('moss','#4c7020',(g,Q)=>{ for(let i=0;i<54;i++){ const x=(Q()-.5)*330, a=(Q()-.5)*.8+x*.0016, L=230+Q()*255; g.save(); g.translate(x,0); g.rotate(a); g.strokeStyle=hsl(78+Q()*20,56,20+Q()*24); g.lineWidth=7; g.beginPath(); g.moveTo(0,0); g.lineTo(0,-L); g.stroke(); for(let k=2;k<13;k++) for(const s of [-1,1]){ g.fillStyle=hsl(76+Q()*20,58,24+k*1.9+Q()*8); g.beginPath(); g.ellipse(s*11,-L*k/12.5,16,6,s*-.8,0,7); g.fill(); } g.restore(); } });
    cell('fig','#44742a',(g,Q)=>{ g.save(); g.translate(0,-10); veined(g,Q,480,190,'#2f5a24','#4a7c30','#6d9a4a',4,6,false); g.restore(); });
    cell('litter','#6a4526',(g,Q)=>{ veined(g,Q,490,150,'#70481f','#4e2f18','#9b713f',5,9,false); g.save(); leafShape(g,490,150); g.clip(); for(let i=0;i<40;i++){ g.fillStyle=Q()<.5?'rgba(30,16,8,.35)':'rgba(170,120,60,.3)'; g.beginPath(); g.ellipse((Q()-.5)*260,-Q()*480,4+Q()*24,3+Q()*14,Q()*3,0,7); g.fill(); } g.restore(); });
    cell('sela','#4f8a34',(g,Q)=>{ const br=(x,y,a,L,d)=>{ const n=floor(L/9); for(let i=0;i<n;i++){ const px=x+sin(a)*i*9, py=y-cos(a)*i*9; for(const s of [-1,1]){ g.fillStyle=hsl(104+Q()*16,48,27+i/n*17+Q()*5); g.beginPath(); g.ellipse(px+cos(a)*s*6,py+sin(a)*s*6,7.5,4.4,a+s*-.5,0,7); g.fill(); } if(d<2&&i%8===7) for(const s of [-1,1]) br(px,py,a+s*.70,(L-i*9)*.55,d+1); } }; br(0,0,0,480,0); });
    cell('orchid','#f3e6ee',(g,Q)=>{ g.translate(0,-256); const pet=(a,L,w,c)=>{ g.save(); g.rotate(a); const gr=g.createLinearGradient(0,0,0,-L); gr.addColorStop(0,'#d982a8'); gr.addColorStop(.4,c); gr.addColorStop(1,'#fffafc'); g.fillStyle=gr; leafShape(g,L,w,.7); g.fill(); g.strokeStyle='rgba(190,70,130,.35)'; g.lineWidth=2.5; for(const k of [-.35,0,.35]){ g.beginPath(); g.moveTo(0,-20); g.quadraticCurveTo(k*w*1.6,-L*.5,k*w*.7,-L*.86); g.stroke(); } g.restore(); }; pet(0,215,72,'#f6dfe9'); pet(2.25,215,72,'#f6dfe9'); pet(-2.25,215,72,'#f6dfe9'); pet(1.22,238,128,'#f8e6ee'); pet(-1.22,238,128,'#f8e6ee'); g.fillStyle='#b32560'; g.beginPath(); g.ellipse(0,62,46,62,0,0,7); g.fill(); g.fillStyle='#e8b83a'; g.beginPath(); g.ellipse(0,22,24,22,0,0,7); g.fill(); g.fillStyle='#fff2f6'; g.beginPath(); g.ellipse(0,-6,15,18,0,0,7); g.fill(); });
    cell('lance','#3f7a30',(g,Q)=>veined(g,Q,500,120,'#2f6426','#5d9a3c','#7fae5a',5,13,false));
    cell('leca','#241812',(g,Q)=>{ g.fillStyle='#241812'; g.fillRect(-256,-512,512,512); for(let i=0;i<380;i++){ const x=-256+Q()*512, y=-Q()*512, r=24+Q()*20; for(const dx of [-512,0,512]){ const gr=g.createRadialGradient(x+dx-r*.3,y-r*.35,2,x+dx,y,r); const h=16+Q()*8; gr.addColorStop(0,hsl(h,42,46)); gr.addColorStop(.7,hsl(h,46,28)); gr.addColorStop(1,hsl(h,48,11)); g.fillStyle=gr; g.beginPath(); g.arc(x+dx,y,r,0,7); g.fill(); } } });
    cell('soil','#1e140d',(g,Q)=>{ g.fillStyle='#1e140d'; g.fillRect(-256,-512,512,512); for(let i=0;i<900;i++){ g.fillStyle=['#33231a','#120c08','#48321f','#2a1c12','#5a4028'][i%5]; g.beginPath(); g.ellipse(-256+Q()*512,-Q()*512,3+Q()*15,2+Q()*5,Q()*3,0,7); g.fill(); } for(let i=0;i<9;i++){ g.fillStyle='#8f8878'; g.beginPath(); g.arc(-250+Q()*500,-6-Q()*500,3+Q()*5,0,7); g.fill(); } });
    cell('grass','#5d8a2c',(g,Q)=>{ for(let i=0;i<34;i++){ const x=(Q()-.5)*110, a=(Q()-.5)*.75, L=270+Q()*230, w=5+Q()*5; g.save(); g.translate(x,0); g.rotate(a*.35); g.fillStyle=hsl(82+Q()*22,50,24+Q()*22); g.beginPath(); g.moveTo(-w,0); g.quadraticCurveTo(-w+a*70,-L*.6,a*210,-L); g.quadraticCurveTo(w+a*70,-L*.6,w,0); g.fill(); g.restore(); } });
    const C=gc.getImageData(0,0,N,N).data, A=ga.getImageData(0,0,N,N).data, D8=new Uint8Array(C.buffer.slice(0)); for(let i=3;i<D8.length;i+=4) D8[i]=A[i];
    const t=new THREE.DataTexture(D8,N,N,THREE.RGBAFormat,THREE.UnsignedByteType); t.colorSpace=THREE.SRGBColorSpace; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.magFilter=THREE.LinearFilter; t.anisotropy=min(8,MAXANI); t.needsUpdate=true; return t; })();
  const uvOf=(name,u,v)=>{ const k=CELL[name], e=name==='leca'||name==='soil'?.06:.012; return [((k%4)+e+u*(1-2*e))/4,(floor(k/4)+e+(1-v)*(1-2*e))/4]; };

  /* ---------- a leaf: a strip that grows from p along d, bends down as it goes, folded a little along its middle ---------- */
  const nrm=a=>{ const l=hypot(a[0],a[1],a[2])||1; return [a[0]/l,a[1]/l,a[2]/l]; }, crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const WHITE=[1,1,1];
  function blade(p,d,L,w,cell,{arc=1,seg=5,fold=.18,c0=WHITE,c1=null,sway=.6,side=null,taper=null,lift=0,limit=true}={}){ d=nrm(d); let S=side||crs(d,[0,1,0]); if(hypot(S[0],S[1],S[2])<.05) S=[cos(R()*6),0,sin(R()*6)]; S=nrm(S); let q=[p[0],p[1],p[2]]; const base=LEAF.count; c1=c1||c0;
    for(let j=0;j<=seg;j++){ const t=j/seg, ww=w*.5*(taper?taper(t):1), N=nrm(crs(S,d)), c=cmix(c0,c1,t);
      for(let i=-1;i<=1;i++){ const f=fold*ww*(abs(i)), x=q[0]+S[0]*ww*i+N[0]*f, y=q[1]+S[1]*ww*i+N[1]*f; let z=q[2]+S[2]*ww*i+N[2]*f; if(limit) z=min(z,GZ-.004); const n=nrm([N[0]-S[0]*i*fold*.9,N[1]-S[1]*i*fold*.9,N[2]-S[2]*i*fold*.9]), uv=uvOf(cell,(i+1)/2,t); vert(LEAF,cl(x,-W/2+.004,W/2-.004),min(y,HT-.012),z,n[0],n[1],n[2],uv[0],uv[1],c,sway*t*t); }
      const h=L/seg; q=[q[0]+d[0]*h,q[1]+d[1]*h,q[2]+d[2]*h]; d=nrm([d[0],d[1]-arc/seg+lift*t/seg,d[2]]); }
    for(let j=0;j<seg;j++) for(let i=0;i<2;i++){ const a=base+j*3+i; LEAF.i.push(a,a+1,a+3,a+1,a+4,a+3); } return q; }
  const tint=(k=.16,b=1)=>{ const v=b*(1+(R()-.5)*k*2), h=(R()-.5)*k; return [v*(1+h),v,v*(1-h)]; };
  const onGround=(x,z)=>[x,ground(x,z),z];
  // the highest hard thing standing near x,z, below a height: for putting plants and frogs on wood and stone
  const topAt=(x,z,r=.018,below=9)=>{ let y=-1,n=[0,1,0]; const P=HARD.p, N=HARD.n; for(let i=0;i<P.length;i+=3) if(P[i+1]>y&&P[i+1]<below&&abs(P[i]-x)<r&&abs(P[i+2]-z)<r&&N[i+1]>.2){ y=P[i+1]; n=[N[i],N[i+1],N[i+2]]; } return {p:[x,y,z],n}; };
  const onLimb=(F,t,a=0)=>{ const f=F.F[Math.round(t*(F.F.length-1))], r=F.r(t)*.85; return [f.p.x,f.p.y+r*cos(a),f.p.z+r*sin(a)]; };

  await __part(0.35);
  /* ---------- planting ---------- */
  const fern=(p,n,L,{up=.9,cell='fern',w=.42,arc=1.5,b=1,lean=[0,0,.25],spread=PI*2,a0=0}={})=>{ for(let i=0;i<n;i++){ const a=a0+i/n*spread+R()*.5, k=.7+R()*.45; const c=tint(.14,b); blade(p,[cos(a)+lean[0],up*(1+R()*.8)+lean[1],sin(a)*.75+lean[2]],L*k,L*k*w,cell,{arc:arc*(.8+R()*.5),seg:8,fold:.22,c0:cmul(c,.8),c1:cmul(c,1.15),sway:.8}); } };
  const G0=(x,z)=>{ const p=onGround(x,z); p[1]-=.004; return p; };
  fern(G0(-1.02,.13),15,.34,{b:.95}); fern(G0(-.50,.10),13,.27); fern(G0(-.16,.075),14,.30,{b:.9}); fern(G0(.17,.11),12,.22); fern([1.03,.44,.14],13,.23,{lean:[-.35,0,.3]}); fern([.36,.30,.14],11,.18); fern([.80,.70,.07],12,.20,{up:.5}); fern([-1.05,.62,.10],11,.22,{lean:[.4,0,.3],up:.4});
  for(const [x,z,L] of [[-.88,.31,.15],[-.30,.24,.14],[.02,.19,.15],[1.05,.36,.13],[.31,.24,.12],[-.62,.24,.13]]) fern(G0(x,z),11,L,{cell:'maiden',w:.75,arc:1.1,up:1.3});
  for(const [x,z,L] of [[-.26,.13,.26],[.06,.085,.25],[-1.09,.24,.22]]) fern(G0(x,z),9,L,{cell:'lance',w:.17,arc:1,up:1.7});
  // bromeliads: broad straps in a rosette, a coloured heart
  const BROM=[[0x3f7a2a,0xc4183a],[0x4a8a2c,0xe8486a],[0x7a1a2c,0xb82038],[0x3a6a34,0xe07a28],[0x5d2040,0xd8407a],[0x5f9a34,0xd6d24a]].map(a=>a.map(col));
  const brom=(p,s,k,{tilt=[0,0],n=28}={})=>{ const [out,heart]=BROM[k]; for(let i=0;i<n;i++){ const t=i/(n-1), a=i*2.39996, up=mix(.28,2.0,t), L=s*mix(1,.42,t)*(.92+R()*.16), h=t*t; const c=cmul(cmix(out,heart,cl(h*1.25)),.9+R()*.25);
      blade([p[0]+cos(a)*s*.05,p[1]+t*s*.05,p[2]+sin(a)*s*.05],[cos(a)+tilt[0],up,sin(a)+tilt[1]],L,s*mix(.17,.13,t),'strap',{arc:mix(1.15,.5,t),seg:7,fold:.42,c0:cmix(c,heart,.35),c1:cmul(cmix(out,c,.5),1.1),sway:.12,taper:q=>q<.5?1.25-.5*q:max(.02,1-Math.pow((q-.5)/.5,2.2))}); } };
  brom(onLimb(LIMBS[0],.30,.9),.125,0,{tilt:[-.1,.5]}); brom(onLimb(LIMBS[0],.60,.3),.115,1,{tilt:[0,.35]}); brom(onLimb(LIMBS[1],.42),.085,3,{tilt:[0,.2]}); brom(onLimb(LIMBS[2],.62),.095,4,{tilt:[.1,.3]}); brom(onLimb(LIMBS[4],.55),.085,1,{tilt:[0,.35]});
  brom(G0(-.10,.235),.10,2); brom(G0(-1.0,.30),.105,5); brom([.99,.47,.17],.10,0,{tilt:[-.35,.3]}); brom([.47,.49,.13],.085,4,{tilt:[-.2,.3]}); brom(G0(-.46,.33),.075,3);
  // air plants: thin silvery needles, the inner ones blushing
  const til=(p,s,red=.7)=>{ const g0=col(0x8fa878), g1=col(0xb9c6a0), r1=col(0xe0506a); for(let i=0;i<30;i++){ const t=i/29, a=i*2.39996; blade(p,[cos(a),mix(-.1,1.9,t),sin(a)+.15],s*(1-.35*t)*(.85+R()*.3),s*.085,'strap',{arc:mix(-.5,-.1,t),seg:4,fold:.5,c0:g0,c1:t>.5?cmix(g1,r1,red):g1,sway:.2,taper:q=>1-q*.94}); } };
  for(const [f,t,s] of [[0,.80,.062],[1,.18,.055],[1,.72,.060],[2,.30,.05],[4,.25,.055],[4,.85,.05],[3,.55,.04],[0,.47,.05],[2,.92,.05]]) til(onLimb(LIMBS[f],t,.5),s,.3+R()*.7);
  // small-leaved clumps on the floor
  const clump=(x,z,n,r,L,cell,{up=.7,asp=.62,b=1,y=null}={})=>{ for(let i=0;i<n;i++){ const a=i*2.4, k=sqrt(i/n), X=x+cos(a)*k*r, Z=min(z+sin(a)*k*r*.7,GZ-.02), h=(y??ground(X,Z))+(1-k)*L*.55+.006, l=L*(.75+R()*.4); if(y==null&&poolK(X,Z)<1.02) continue; blade([X,h,Z],[cos(a)*(k+.2),up*(1.25-k*.8),sin(a)*(k+.2)+.25],l,l*asp,cell,{arc:1.3,seg:4,fold:.3,c0:tint(.12,b*.85),c1:tint(.12,b*1.1),sway:.25}); } };
  clump(-.70,.385,30,0.044,0.034,'fitt'); clump(-.20,.395,33,0.048,0.033,'fitt'); clump(1.05,.40,27,0.040,0.031,'fitt'); clump(.13,.345,21,0.028,0.029,'fitt',{b:1.05});
  clump(-.90,.40,21,0.040,0.047,'jewel',{b:1.35}); clump(-.33,.31,19,0.036,0.047,'jewel',{b:1.35}); clump(.22,.18,15,0.028,0.043,'jewel',{b:1.35}); clump(.02,.40,15,0.024,0.039,'jewel',{b:1.3});
  for(const [x,z,s] of [[.20,.36,.10],[.27,.27,.12],[.93,.31,.11],[-.06,.36,.07],[-.56,.41,.06]]) for(let i=0;i<7;i++){ const a=R()*6.3; blade(G0(x+(R()-.5)*.04,min(z+(R()-.5)*.04,GZ-.015)),[cos(a)*.35,1,sin(a)*.3],s*(.8+R()*.4),s*.75,'grass',{arc:.35,seg:3,fold:.1,c0:tint(.15,.8),c1:tint(.15,1.15),sway:.7}); }
  // climbing and trailing heart leaves
  const vineC=[0x4a5a28,0x5d6e34,0x33401c];
  const vine=(pts,n,s)=>{ const F=limb(pts,.0022,.0014,{seg:22,rad:5,moss:0,cols:vineC,rough:.1}); for(let i=1;i<=n;i++){ const f=F[Math.round(i/n*22)].p, a=(i%2?1:-1)*(.6+R()*.6), l=s*(1.15-.5*i/n)*(.85+R()*.3), e=[f.x+sin(a)*l*.45,f.y+.004,f.z+l*.35]; blade(e,[sin(a)*.7,-.25-R()*.4,.55+R()*.4],l,l*.86,'heart',{arc:.9,seg:4,fold:.16,c0:tint(.12,.95),c1:tint(.12,1.15),sway:.5}); } };
  vine([[-.92,HT,.10],[-.88,.70,.13],[-.90,.50,.14],[-.86,.36,.17]],15,.062); vine([[-.30,HT,.09],[-.33,.72,.13],[-.28,.60,.12],[-.31,.42,.13]],15,.055); vine([[.30,HT,.09],[.27,.74,.13],[.31,.60,.12],[.28,.40,.15]],16,.058); vine([[1.05,HT,.16],[1.06,.76,.20],[1.02,.62,.20],[1.05,.50,.22]],12,.055); vine([[.46,.75,.24],[.47,.66,.27],[.44,.58,.27],[.46,.50,.28]],10,.040); vine([[-.12,.46,.30],[-.13,.40,.325],[-.10,.33,.32],[-.12,.27,.33]],9,.036);
  // orchids on the wood: arching sprays
  const orchid=(p,dir,L,n,c)=>{ for(let i=0;i<5;i++){ const a=i*1.3; blade(p,[cos(a),.7,sin(a)*.6+.4],.07,.016,'lance',{arc:1.1,seg:4,c0:tint(.1,.9),sway:.2}); } const pts=[p,[p[0]+dir*L*.25,p[1]+L*.62,p[2]+.03],[p[0]+dir*L*.7,p[1]+L*.72,p[2]+.055],[p[0]+dir*L*1.1,p[1]+L*.45,p[2]+.065]]; const F=limb(pts,.0016,.001,{seg:16,rad:5,moss:0,rough:0,cols:[0x6e7a38,0x7f8c46,0x56612a]});
    for(let i=0;i<n;i++){ const f=F[Math.round(mix(.45,1,i/(n-1))*16)].p, s=.034*(1-.25*i/n); const side=[1,(R()-.5)*.4,(R()-.5)*.5], up=[(R()-.5)*.3,1,-.25]; blade([f.x+(R()-.5)*.012-up[0]*s*.5,f.y-s*.5,min(f.z+.008,GZ-.01)],up,s,s,'orchid',{arc:0,seg:2,fold:-.15,side,c0:c,sway:.5}); } };
  orchid(onLimb(LIMBS[1],.60,.4),1,.13,6,[1,1,1]); orchid(onLimb(LIMBS[0],.72,.5),-1,.12,5,[1,.93,.62]); orchid([1.0,.46,.20],-1,.12,5,[.95,.72,.95]);
  // creeping fig over the wall, leaf by leaf
  for(let i=0;i<6500;i++){ const s=R(), y=.10+R()*(HT-.13), k=fbm(s*13+3,y*3.6,4); if(k<.47+.10*R()) continue; const a=wallAt(s,y), b=wallAt(min(1,s+.004),y), c=wallAt(s,y+.012); const n=nrm(crs([b[0]-a[0],b[1]-a[1],b[2]-a[2]],[c[0]-a[0],c[1]-a[1],c[2]-a[2]])); if(s>.995) continue; const l=.014+R()*.016, g=(R()-.5)*2.6; const e1=nrm(crs([0,1,0],n)); const d=[e1[0]*sin(g)+n[0]*.35,-cos(g)*.8,e1[2]*sin(g)+n[2]*.35];
    blade([a[0]+n[0]*.004,a[1],a[2]+n[2]*.004],d,l,l*.82,'fig',{arc:0,seg:1,fold:.12,side:crs(n,d),c0:tint(.2,.85+k*.3),sway:.05}); }
  // moss: little tufts wherever the ground, wood and stone are green and face upward
  { const P=HARD.p,N=HARD.n,C=HARD.c, spots=[]; for(let i=0;i<P.length;i+=3) if(N[i+1]>.35&&C[i+1]>C[i]*1.12&&C[i+1]>C[i+2]*2.2&&P[i+1]>WATER) spots.push(i); for(let j=0;j<9500;j++){ const i=pickOne(spots), l=.007+R()*.010, a=R()*6.3; const x=P[i]+(R()-.5)*.012, z=P[i+2]+(R()-.5)*.012; if(z>GZ-.006) continue; blade([x,P[i+1]-.002,z],[N[i]+(R()-.5)*.7,N[i+1]+.2,N[i+2]+(R()-.5)*.7],l,l*1.25,'moss',{arc:0,seg:1,fold:0,side:[cos(a),0,sin(a)],c0:tint(.24,.72),sway:0}); }
    for(let j=0;j<210;j++){ const i=pickOne(spots), l=.035+R()*.035, a=R()*6.3; if(P[i+2]>GZ-.02) continue; blade([P[i],P[i+1],P[i+2]],[cos(a),.55,sin(a)*.8+.2],l,l*.8,'sela',{arc:1.2,seg:3,c0:tint(.15,.9),c1:tint(.15,1.2),sway:.3}); } }
  for(let i=0;i<70;i++){ const x=mix(-1.1,.22,R()), z=mix(.12,.41,R()), a=R()*6.3, l=.028+R()*.03; if(poolK(x,z)<1.05) continue; const p=onGround(x,z); p[1]+=.006; blade(p,[cos(a),.1+R()*.25,sin(a)],l,l*.6,'litter',{arc:.5,seg:3,fold:.3,c0:tint(.25,1),sway:0}); }
  // behind the glass at the very front: clay balls, then soil, then the moss on top
  for(let k=0;k<158;k++){ const xs=[k,k+1].map(q=>-W/2+.004+q/158*(W-.008)), us=[(k%8)/8,(k%8+1)/8], z=GZ-.001, base=LEAF.count; for(const [i,x] of xs.entries()){ const top=ground(x,GZ-.004)+.003, m=min(.036,top); for(const [y,v,name] of [[0,0,'leca'],[m,.5,'leca'],[m,0,'soil'],[max(top,m),cl((top-m)/.09),'soil']]){ const uv=uvOf(name,us[i],v), sh=mix(.55,1,cl(y/.1)); vert(LEAF,x,y,z,0,.35,.94,uv[0],uv[1],[sh,sh,sh],0); } } LEAF.i.push(base,base+4,base+1,base+1,base+4,base+5,base+2,base+6,base+3,base+3,base+6,base+7); }

  await __part(0.55);
  /* ---------- how much of the tube each point sees: leaves and wood strewn through a coarse grid, then short walks through it ---------- */
  const GC=.016, NX=Math.ceil(W/GC)+2, NY=Math.ceil(HT/GC)+2, NZ=Math.ceil(.46/GC)+2, DENS=new Float32Array(NX*NY*NZ);
  const at=(x,y,z)=>{ const i=floor((x+W/2)/GC)+1,j=floor(y/GC)+1,k=floor(z/GC)+1; return i<0||j<0||k<0||i>=NX||j>=NY||k>=NZ?-1:(k*NY+j)*NX+i; };
  for(const [B,k,cap] of [[LEAF,.62,3],[HARD,1.6,4]]) for(let t=0;t<B.i.length;t+=3){ const a=B.i[t]*3,b=B.i[t+1]*3,c=B.i[t+2]*3,P=B.p; const ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2]; const ar=hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx)/2; const g=at((P[a]+P[b]+P[c])/3,(P[a+1]+P[b+1]+P[c+1])/3,(P[a+2]+P[b+2]+P[c+2])/3); if(g>=0) DENS[g]=min(cap,DENS[g]+ar/(GC*GC)*k); }
  const LZ=.25;   // the tube hangs a little toward the glass
  const walk=(x,y,z,dx,dy,dz,n)=>{ let s=0; for(let i=1;i<=n;i++){ const q=(i+.6)*GC*1.15, g=at(x+dx*q,y+dy*q,z+dz*q); if(g>=0) s+=DENS[g]; if(s>5) break; } return Math.exp(-s*.42); };
  const ROUND=[[.8,.5,.35],[-.8,.5,.35],[0,.3,.95],[.4,.9,-.1],[-.4,.9,.2]].map(nrm);
  const seen=(x,y,z,nx,ny,nz)=>{ const X=x+nx*.010,Y=y+ny*.010,Z=z+nz*.010, up=max(.05,HT-Y), n=min(26,Math.ceil(up/GC)); let a=0; for(const tx of [-.55,0,.55]){ const d=nrm([tx*up,up,LZ-Z]); a+=walk(X,Y,Z,d[0],d[1],d[2],n)/3; } let o=0; for(const d of ROUND) o+=walk(X,Y,Z,d[0],d[1],d[2],6)/5; return [a,o]; };
  for(const B of [HARD,LEAF]) for(let i=0;i<B.p.length;i+=3){ const f=B===LEAF?0:1, q=seen(B.p[i],B.p[i+1],B.p[i+2],B.n[i]*f,B.n[i+1]*f+(1-f)*.6,B.n[i+2]*f+(1-f)*.6); B.s[i]=q[0]; B.s[i+1]=q[1]; }

  await __part(0.75);
  /* ---------- materials ---------- */
  const LV={value:.7}, TM={value:0}, TI={value:V.matrixWorld.clone().invert()}, TR={value:new THREE.Matrix3().setFromMatrix4(V.matrixWorld)};
  const dress=(m,kind)=>{ m.onBeforeCompile=sh=>{ Object.assign(sh.uniforms,{uLv:LV,uTm:TM,uTI:TI,uTR:TR});
      sh.vertexShader='attribute vec3 aS; varying vec3 vS; varying vec3 vT; uniform mat4 uTI; uniform float uTm;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vS=aS; ${kind==='leaf'?'{ float q=position.x*9.+position.z*7.; transformed+=vec3(sin(uTm*1.1+q),.35*sin(uTm*1.7+q*1.3),cos(uTm*.9+q))*aS.z*.0028; }':''}
        vT=(uTI*(modelMatrix*vec4(transformed,1.))).xyz;`);
      sh.fragmentShader=`varying vec3 vS; varying vec3 vT; uniform mat3 uTR; uniform float uLv,uTm;
        float hh(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
        float vn(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z); }
        `+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='hard'?'float gr=vn(vT*210.)*.5+vn(vT*vec3(480.,300.,480.))*.3+vn(vT*70.)*.2; diffuseColor.rgb*=mix(.42,1.55,gr);':''))
        .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(kind==='hard'?'roughnessFactor=mix(.95,.36,vS.z*smoothstep(.25,.65,vn(vT*45.)+vS.z*.3));':''))
        .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(kind==='hard'?`{ vec3 sx=dFdx(-vViewPosition), sy=dFdy(-vViewPosition), r1=cross(sy,normal), r2=cross(normal,sx); float det=dot(sx,r1), fw=length(sx)+length(sy), hgt=gr*.0022*(1.-.92*vS.z)*smoothstep(.004,.0008,fw); vec2 dh=vec2(dFdx(hgt),dFdy(hgt)); vec3 gd=sign(det)*(dh.x*r1+dh.y*r2); normal=normalize(abs(det)*normal-gd); }`:''))
        .replace('#include <lights_fragment_end>',`{ // the tube: a line of light under the lid, brighter close to it, dappled by what hangs above
          vec3 tl=vec3(0.,${(HT-.01).toFixed(3)}-vT.y,${LZ}-vT.z); float d=length(tl); vec3 L=normalize(mat3(viewMatrix)*(uTR*normalize(tl+vec3(.12,0.,.10))));
          vec3 E=vec3(1.,.95,.88)*uLv*6.6/(.55+d*1.25)*mix(.04,1.,vS.x)*smoothstep(${(W/2+.06).toFixed(3)},${(W/2-.12).toFixed(3)},abs(vT.x)); if(vT.y<${WATER}) E*=.8+.7*pow(vn(vec3(vT.xz*34.,uTm*.8)),3.)*2.;
          IncidentLight T; T.color=E; T.direction=L; T.visible=true; RE_Direct(T,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);
          reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.80,1.,.74)*uLv*.34*vS.y*(.55+.45*geometryNormal.y);
          ${kind==='leaf'?'reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(1.,1.05,.5)*E*max(0.,dot(-geometryNormal,L))*.17;':''} }
          reflectedLight.indirectDiffuse*=mix(.45,1.,vS.y);
          #include <lights_fragment_end>`); };
    m.customProgramCacheKey=()=>'viv-'+kind; return m; };
  const hardM=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9}),'hard');
  const leafM=dress(new THREE.MeshStandardMaterial({vertexColors:true,map:atlas,alphaTest:.42,alphaToCoverage:true,side:THREE.DoubleSide,roughness:.52}),'leaf');
  const skinM=dress(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.24}),'skin');
  const still=(B,m)=>{ const o=new THREE.Mesh(geoOf(B),m); o.receiveShadow=true; V.add(o); ZL_DYN.push(o); return o; };
  still(HARD,hardM); still(LEAF,leafM);

  /* ---------- frogs ---------- */
  const lerpT=(T,t)=>{ let i=0; while(i<T.length-2&&t>T[i+1][0]) i++; const a=T[i],b=T[i+1],k=sm(a[0],b[0],t); return a.map((v,j)=>mix(v,b[j],k)); };
  const DART=[[0,-.021,.001,.001,.0085],[.07,-.0195,.0058,.0048,.0088],[.25,-.012,.0102,.0078,.0102],[.45,-.002,.0100,.0082,.0128],[.62,.0065,.0086,.0072,.0155],[.78,.0135,.0084,.0060,.0176],[.91,.0190,.0058,.0040,.0178],[1,.0222,.001,.001,.0170]];
  const frogGeo=(skin,legC,toeC,{eye=[0x080808,0x080808],eyeR=.0033,pad=.0011}={})=>{ const parts={};
    const body=pile(); sheet(body,44,40,(u,v)=>{ const q=lerpT(DART,v), a=u*PI*2; return [-sin(a)*q[2],q[4]+cos(a)*q[3]*(cos(a)<0?.8:1),q[1]]; },(x,y,z,nx,ny,nz)=>({c:skin(x*1000,y*1000,z*1000,ny)}),true);
    const ball=(B,x,y,z,r,f)=>sheet(B,16,12,(u,v)=>{ const a=u*PI*2,b=v*PI; return [x+sin(b)*cos(a)*r,y+cos(b)*r,z+sin(b)*sin(a)*r]; },(px,py,pz,nx,ny,nz)=>({c:f(nx,ny,nz)}),true);
    for(const s of [-1,1]) ball(body,s*.0066,.0215,.0135,eyeR,(nx,ny,nz)=>{ const o=nx*s*.88+nz*.42+ny*.1; return o>(eye[0]===eye[1]?-.1:.45)?(eye[0]===eye[1]?col(eye[0]):(abs(nz-nx*s*.45)<.16&&o>.6?col(0x0a0505):col(eye[1]))):skin(s*6.6,21+ny,13.5,ny); });
    const legs=(B,hind,fore)=>{ const M={moss:0,rough:0,B}; for(const s of [-1,1]){ const go=(pts,r0,r1,c)=>{ const n=LIMBS.length; limb(pts.map(p=>[p[0]*s,p[1],p[2]]),r0,r1,{...M,seg:14,rad:8,cols:c}); LIMBS.length=n; };
        go(hind.slice(0,3),.0036,.0021,legC); go(hind.slice(2),.0021,.0014,legC); const h=hind[hind.length-1]; for(const a of [-.6,0,.6]){ const e=[h[0]+sin(a+.5)*.006,.0010,h[2]+cos(a+.5)*.006*hind.f]; go([h,[mix(h[0],e[0],.5),.0014,mix(h[2],e[2],.5)],e],.0008,pad,toeC); }
        go(fore,.0020,.0012,legC); const f=fore[fore.length-1]; for(const a of [-.7,0,.7]){ const e=[f[0]+sin(a+.25)*.0045,.0010,f[2]+cos(a+.25)*.0045]; go([f,[mix(f[0],e[0],.5),.0014,mix(f[2],e[2],.5)],e],.0007,pad,toeC); } } };
    const sit=pile(), leap=pile(); const hs=[[.0075,.0092,-.0135],[.0185,.0112,-.0015],[.0140,.0034,-.0165],[.0195,.0014,-.0050]]; hs.f=1; const hl=[[.0070,.0090,-.0140],[.0125,.0080,-.0280],[.0095,.0050,-.0430],[.0110,.0030,-.0570]]; hl.f=-1;
    legs(sit,hs,[[.0072,.0118,.0080],[.0140,.0072,.0055],[.0138,.0012,.0135]]); legs(leap,hl,[[.0072,.0118,.0080],[.0120,.0060,.0010],[.0100,.0040,-.0060]]);
    for(const B of [body,sit,leap]) for(let i=0;i<B.p.length;i+=3){ B.s[i]=.8; B.s[i+1]=.4+.6*cl(B.p[i+1]/.014); }
    return [body,sit,leap].map(geoOf); };
  const spotty=(base,spot,size,thr,belly)=>{ const a=col(base),b=col(spot),c=belly!=null?col(belly):null; return (x,y,z,ny)=>{ const k=noise(x/size+base%97,y/size+5,z/size); const m=cmix(a,b,sm(thr-.03,thr+.03,k)); return c?cmix(m,cmix(c,b,sm(thr,thr+.05,k)),sm(-.15,-.45,ny)):m; }; };
  const stripes=(x,y,z,ny)=>cmix(col(0xf0c018),col(0x0d0c0b),sm(-.1,.12,sin(z*.62+1.2+sin(x*.3)*.5)+.45*(noise(x*.35,y*.3,z*.35)-.5)));
  const DARTS=[[spotty(0xd8200e,0x0d0a0a,2.6,.68,0xb8240f),[0x24407e,0x3a5ca0,0x141f42],[0x1c2c58,0x24407e,0x10182e]], [spotty(0xf05a08,0x100c0a,5.2,.60),[0xe85a0c,0xf0761c,0x1a100a],[0xd85008,0xe86414,0x2a1408]], [stripes,[0xe0b214,0x15120c,0x0c0a08],[0x15120c,0x2a2210,0x0c0a08]], [spotty(0x1f58d0,0x081230,3.4,.60,0x1a48b0),[0x143a98,0x1c4cb8,0x0a1c50],[0x143a98,0x1c4cb8,0x0a1c50]], [spotty(0x74c088,0x14130f,6.0,.52,0x5aa070),[0x14130f,0x62a874,0x0e0d0b],[0x14130f,0x4a8058,0x0e0d0b]]];
  const TREE=(x,y,z,ny)=>{ const g=cmix(col(0x4fa81c),col(0x79c62e),noise(x*.3,y*.3,z*.3)); const side=sm(.25,-.05,ny); const bar=sin(z*1.1)>.35?col(0xe8d860):col(0x2c4fa8); return cmix(cmix(g,bar,side*sm(6,4.5,abs(z+3))),col(0xf0ead8),sm(-.35,-.6,ny)); };
  const frogs=[]; const mkFrog=(geos,s)=>{ const f=new THREE.Group(); const [b,sit,leap]=geos.map(g=>{ const m=new THREE.Mesh(g,skinM); m.userData=pick; f.add(m); return m; }); leap.visible=false; f.scale.setScalar(s); V.add(f); ZL_DYN.push(f); pickables.push(b); return {f,b,sit,leap}; };
  // where they like to sit: the forest floor, the stones by the pool, the wood overhead
  const PERCH=[]; for(const [x,z] of [[-.55,.36],[-.27,.36],[-.09,.32],[.07,.385],[.16,.31],[-.40,.385],[-.02,.38],[-.82,.36],[.20,.40]]) PERCH.push(topAt(x,z,.014,.22));
  for(const [x,z] of [[.10,.38],[.47,.385],[.90,.39],[.75,.375],[.42,.19],[.86,.24],[1.02,.32],[-1.0,.36],[-.04,.30]]) PERCH.push(topAt(x,z,.016,.44));
  for(const [f,t] of [[1,.52],[1,.88],[2,.45],[4,.42],[4,.70],[0,.22]]){ const p=onLimb(LIMBS[f],t,.35), q=topAt(p[0],p[2],.012,p[1]+.02); PERCH.push(q.p[1]>p[1]-.03?q:{p,n:[0,1,0]}); }
  const UP=V3(0,1,0), stand=(f,P,yaw)=>{ const n=V3(P.n[0]*.6,1,P.n[2]*.6).normalize(); f.quaternion.setFromUnitVectors(UP,n).multiply(new THREE.Quaternion().setFromAxisAngle(UP,yaw)); };
  DARTS.forEach((d,i)=>{ const k=[3,10,1,4,19][i], F=mkFrog(frogGeo(...d),[1.3,1.4,1.3,1.4,1.45][i]); Object.assign(F,{at:k,from:null,to:PERCH[k],t:1,wait:2+R()*9,ph:R()*6,yaw:(R()-.5)*1.4,turn:0}); F.f.position.set(...PERCH[k].p); stand(F.f,PERCH[k],F.yaw); frogs.push(F); });
  const treeG=frogGeo(TREE,[0x4c9a20,0x6cb42c,0x3a7a1c],[0xe8641a,0xf08030,0xd05010],{eye:[0x4fa81c,0xd01408],eyeR:.0044,pad:.0019});
  const TREEF=[[1,.29,.5,.7],[0,.66,.6,-.6]].map(([l,t,a,yaw])=>{ const F=mkFrog(treeG,1.5), p=onLimb(LIMBS[l],t,a), q=topAt(p[0],p[2],.012,p[1]+.02), P=q.p[1]>p[1]-.03?q:{p,n:[0,1,0]}; F.f.position.set(P.p[0],P.p[1]+.003,P.p[2]); stand(F.f,P,yaw); F.ph=R()*6; return F; });

  await __part(0.85);
  /* ---------- water ---------- */
  const NOI=`float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float n2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); } float fb(vec2 p){ return n2(p)*.55+n2(p*2.1)*.29+n2(p*4.3)*.16; }`;
  const ROOM={value:.13};   // a little of the room's own light, so the water does not go black with the tube off
  const wmat=(frag,extra={},side=THREE.DoubleSide)=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,side,uniforms:{uTm:TM,uLv:LV,uRoom:ROOM,...extra},vertexShader:`varying vec2 vU; varying vec3 vP; varying vec3 vE; uniform mat4 uTI; void main(){ vU=uv; vP=position; vE=normalize((modelMatrix*vec4(position,1.)).xyz-cameraPosition); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec2 vU; varying vec3 vP; varying vec3 vE; uniform float uTm,uLv,uRoom; ${NOI}\n void main(){ float li=uRoom+uLv*1.05; vec4 c=vec4(0.); ${frag}\n gl_FragColor=c; #include <tonemapping_fragment>\n #include <colorspace_fragment>\n }`.replace(' #include','\n#include')});
  const strip=(rows,cols=8)=>{ const p=[],u=[],ix=[]; let len=0; rows.forEach((r,j)=>{ if(j) len+=hypot(r[0]-rows[j-1][0],r[1]-rows[j-1][1],r[2]-rows[j-1][2]); for(let i=0;i<=cols;i++){ const s=i/cols*2-1; p.push(r[0]+s*r[3],r[1]-abs(s)*.004,r[2]-s*s*r[3]*.35+.004*sin(i*2.4+j*.35)); u.push(i/cols,len); if(j&&i<cols){ const a=(j-1)*(cols+1)+i, b=j*(cols+1)+i; ix.push(a,b,a+1,b,b+1,a+1); } } }); const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const wet1=(o,ro)=>{ o.renderOrder=ro; V.add(o); ZL_DYN.push(o); return o; };
  // it wells up between the top stones, slides over each ledge and drops to the next; the ledge heights are read off the stones themselves
  const lip=(x,z,b)=>topAt(x,z,.034,b).p[1]+.004;
  const nose=(x,y)=>{ let m=0; const P=HARD.p; for(let i=0;i<P.length;i+=3) if(abs(P[i]-x)<.055&&P[i+1]<y-.004&&P[i+1]>y-.10&&P[i+2]<.36&&P[i+2]>m) m=P[i+2]; return m+.007; };   // how far the ledge sticks out, so the water clears it
  const y1=lip(.71,.12,.60), y2=lip(.67,.19,.43), y3=lip(.635,.26,.262); const z1=nose(.70,y1), z2=max(z1+.02,nose(.665,y2)), z3=max(z2+.02,nose(.635,y3)); const fall=(x0,y0,z0,x1,yb,z1,w0,w1)=>{ const r=[]; for(let i=0;i<=10;i++){ const t=i/10; r.push([mix(x0,x1,t),mix(y0,yb,t*t*.75+t*.25),mix(z0,z1,sqrt(t)*.75+t*.25),mix(w0,w1,sm(0,1,t))]); } return r; };
  const FALLS=[[[.715,y1+.010,.055,.034],[.712,y1+.003,(z1+.055)/2,.040],...fall(.71,y1,z1,.69,y2+.002,z1+.022,.040,.050)],[[.690,y2+.004,z1+.004,.046],[.680,y2+.002,(z1+z2)/2+.008,.052],...fall(.67,y2,z2,.655,y3+.002,z2+.020,.050,.058)],[[.660,y3+.004,z2+.002,.052],[.648,y3+.002,(z2+z3)/2+.008,.060],...fall(.64,y3,z3,.63,WATER,min(z3+.020,.375),.058,.066)]], LANDZ=min(z3+.020,.375);
  const fallM=wmat(`float e=smoothstep(0.,.22,vU.x)*smoothstep(1.,.78,vU.x); vec2 q=vec2(vU.x*9.,vU.y*7.-uTm*2.4); float a=n2(q*vec2(1.,1.)), b=n2(vec2(vU.x*26.,vU.y*11.-uTm*3.6)), s=n2(vec2(vU.x*13.,uTm*.35)); float k=smoothstep(.30,.85,a*.45+b*.40+s*.35); float al=e*(.20+.62*k)*smoothstep(.12,.42,s*.7+e*.5); c=vec4(mix(vec3(.30,.42,.40),vec3(.93,1.,.97),k)*li*.92,al);`);
  for(const r of FALLS) wet1(new THREE.Mesh(strip(r),fallM),3);
  // foam where it lands
  const foamM=wmat(`vec2 q=vU*2.-1.; float r=length(q), a=atan(q.y,q.x); float n=fb(vec2(a*2.2,r*4.-uTm*1.5))+.35*n2(q*14.+uTm*2.); float k=smoothstep(1.,.15,r)*smoothstep(.35,.85,n); c=vec4(vec3(.92,1.,.97)*li*.9,k*.85);`);
  for(const [x,y,z,s] of [[.69,y2+.006,z1+.022,.055],[.655,y3+.006,z2+.020,.062],[.63,WATER+.003,LANDZ,.085]]){ const f=new THREE.Mesh(new THREE.PlaneGeometry(s*2.1,s*1.1),foamM); f.rotation.x=-PI/2; f.position.set(x,y,z); wet1(f,4); }
  // the pool: rings running out from the fall, the tube mirrored in broken pieces, pebbles showing through
  { const sh=new THREE.PlaneGeometry(1.02,.40,1,1); sh.rotateX(-PI/2); sh.translate(POOL.x,WATER,GZ-.202); const HIT=`vec2(.63,${LANDZ.toFixed(3)})`;
    wet1(new THREE.Mesh(sh,wmat(`vec2 p=vP.xz; vec2 d=p-${HIT}; float r=length(d); float w=sin(r*150.-uTm*9.)*exp(-r*7.)*.8+(n2(p*34.+vec2(uTm*.5,uTm*.3))-.5)*1.1+(n2(p*70.-uTm*.6)-.5)*.6; vec3 n=normalize(vec3(d.x/max(r,.01)*w*.16+(n2(p*28.+uTm*.4)-.5)*.10,1.,d.y/max(r,.01)*w*.16+(n2(p*31.-uTm*.35)-.5)*.10));
      vec3 e=normalize(vec3(-vE.z,vE.y,vE.x)); vec3 rf=reflect(e,n); float t=(${HT}-${WATER})/max(rf.y,.05); float zz=p.y+rf.z*t; float lamp=smoothstep(.10,.02,abs(zz-${LZ})); float fr=.04+.96*pow(1.-max(0.,dot(-e,n)),5.); float up=.5+.5*rf.y;
      vec3 body=vec3(.030,.085,.062), sky=vec3(.05,.10,.05)*up; vec3 cc=mix(body,sky,fr)+vec3(1.,.99,.92)*lamp*fr*5.+vec3(.5,.6,.5)*smoothstep(.55,1.,w)*.12; c=vec4(cc*li,clamp(.30+fr*.6+lamp*fr*2.,0.,.92));`)),2);
    // the same water seen through the glass, with a bright line where its skin meets the pane
    const N=64, p=[],u=[],ix=[]; for(let i=0;i<=N;i++){ const x=mix(.05,1.07,i/N), g=min(WATER,ground(x,GZ-.004)); p.push(x,g,GZ-.003,x,WATER,GZ-.003); u.push(i/N,(WATER-g)/WATER,i/N,0); if(i<N){ const a=i*2; ix.push(a,a+2,a+1,a+1,a+2,a+3); } } const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(p,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2)); g.setIndex(ix);
    wet1(new THREE.Mesh(g,wmat(`float dp=(${WATER}-vP.y); float ln=smoothstep(.0030,.0,dp)*(.5+.5*n2(vec2(vP.x*22.,uTm*.7))); c=vec4(mix(vec3(.035,.11,.085),vec3(.40,.60,.52),ln)*li,mix(.36,.62,ln));`)),2); }
  // mist: now and then a low bank rolls off the pool and down the glade
  const MIST={value:.6}; { const m=wmat(`float n=fb(vec2(vP.x*3.2-uTm*.045+vP.z*3.,vP.y*7.+uTm*.03))*.65+fb(vec2(vP.x*7.+uTm*.06,vP.y*13.-uTm*.02+vP.z*9.))*.45; float k=smoothstep(.36,.85,n)*smoothstep(0.,.12,vU.y)*smoothstep(1.,.25,vU.y)*smoothstep(0.,.10,vU.x)*smoothstep(1.,.90,vU.x); c=vec4(vec3(.84,.93,.88)*li*.75,k*uMi*.34);`.replace('uMi','uMist'),{uMist:MIST}); m.fragmentShader='uniform float uMist;\n'+m.fragmentShader;
    for(const [x,z,w,h] of [[.05,.17,2.0,.34],[.20,.27,1.85,.27],[.10,.375,2.05,.20]]){ const g=new THREE.PlaneGeometry(w,h); g.translate(x,.08+h/2,z); wet1(new THREE.Mesh(g,m),5); } }
  // drops thrown up at the foot of the fall
  const DN=26, drops=(()=>{ const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(DN*3),3)); const o=new THREE.Points(g,new THREE.PointsMaterial({color:0xdff2ea,size:.0032,transparent:true,opacity:.75,depthWrite:false})); o.frustumCulled=false; wet1(o,5); return {o,a:Array.from({length:DN},()=>({t:9,p:[0,-1,0],v:[0,0,0]}))}; })();

  /* ---------- glass, frame, lid, tube, switch ---------- */
  const fw=new THREE.MeshStandardMaterial({color:0x4a2e20,roughness:.42}), black=new THREE.MeshStandardMaterial({color:0x141210,roughness:.7});
  const glass=new THREE.MeshStandardMaterial({color:0xdcebe6,roughness:.03,metalness:.1,transparent:true,opacity:.055,depthWrite:false});
  for(const s of [-1,1]){ const p=new THREE.Mesh(new THREE.PlaneGeometry(W/2+.012,HT-.04),glass); p.position.set(s*(W/4-.006),HT/2,s<0?GZ+.004:GZ+.009); p.userData=pick; p.renderOrder=7; V.add(p); pickables.push(p); }   // two sliding panes
  box(.003,HT-.05,.002,new THREE.MeshStandardMaterial({color:0x9fc4b6,roughness:.1,transparent:true,opacity:.30,depthWrite:false}),.010,HT/2,GZ+.0065,V);
  box(W+.04,.034,.034,fw,0,HT-.017,GZ+.004,V); box(W+.04,.020,.034,fw,0,.010,GZ+.004,V); for(const s of [-1,1]) box(.03,HT,.034,fw,s*(W/2+.006),HT/2,GZ+.004,V);
  box(W+.02,.012,GZ-.004,fw,0,HT+.004,GZ/2,V); box(W-.02,.004,GZ-.03,black,0,HT-.006,GZ/2,V);
  // breath on the glass, thickest along the foot and in the corners
  { const t=ctex(1024,384,(g,w,h)=>{ const Q=rnd(77); for(let i=0;i<1500;i++){ const x=Q()*w, y=h-Math.pow(Q(),2.6)*h*.75, e=min(x,w-x)/w, k=(y/h)*(.45+.55*Math.exp(-e*9)); if(Q()>k) continue; const r=.7+Q()*Q()*2.4; g.fillStyle='rgba(225,240,234,.30)'; g.beginPath(); g.arc(x,y,r,0,7); g.fill(); g.fillStyle='rgba(255,255,255,.6)'; g.fillRect(x-r*.4,y-r*.5,r*.5,r*.5); } }); const m=wmat(`vec4 t=texture2D(uMap,vU); c=vec4(t.rgb*li*.8,t.a*.38);`,{uMap:{value:t}}); m.fragmentShader='uniform sampler2D uMap;\n'+m.fragmentShader; const o=new THREE.Mesh(new THREE.PlaneGeometry(W,HT-.05),m); o.position.set(0,HT/2,GZ+.001); wet1(o,6); }
  const lampM=new THREE.MeshStandardMaterial({color:0x9aa094,emissive:0xf4fbe6,emissiveIntensity:0}); box(W-.14,.014,.030,lampM,0,HT-.021,LZ,V,lpick); box(W-.10,.010,.075,black,0,HT-.011,LZ,V,lpick);
  const hit=(w,h,d,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})); m.position.set(x,y,z); m.userData=lpick; V.add(m); pickables.push(m); };
  hit(W,.13,.45,0,HT-.04,.225);   // anywhere along the top works the tube
  { const sx=W/2+.047, sy=HT*.52, sz=.462; box(.055,.09,.014,bronzeOld,sx,sy,sz,V,lpick); const led=new THREE.Mesh(new THREE.SphereGeometry(.006,8,6),new THREE.MeshStandardMaterial({color:0x334433,emissive:0x66ff88,emissiveIntensity:0})); led.position.set(sx,sy+.026,sz+.008); V.add(led);
    const lever=new THREE.Group(); lever.position.set(sx,sy-.006,sz+.008); V.add(lever); cylinder(.004,.005,.028,bronzeOld,0,.01,.008,lever).rotation.x=PI/4; hit(.14,.18,.08,sx,sy,sz+.02); VIV.swLever=lever; VIV.swLed=led.material; }
  VIV.mat=lampM; VIV.lights=[];
  { const l=new THREE.PointLight(0xf0f8e4,0,2.6,1.8); l.position.set(0,.42,.85); l.userData.lbl='雨林缸的光'; V.add(l); const f={light:l,power:2.2,keepColor:true,ownLevel:true,on:false}; fixtures.push(f); VIV.lights.push(f); }   // what the tank throws into the room

  /* ---------- life ---------- */
  let clock=0; const hush=()=>{ const s=(clock%170); return .28+.72*sm(0,14,s)*sm(75,45,s); };   // the mister: a good minute on, then it thins out
  const M4=new THREE.Vector3(); V.getWorldPosition(M4); LV.value=0;
  ZL_ANIM.push(dt=>{ const near=(VIEW.mode==='plan')||(ME.z>12&&hypot(ME.x-M4.x,ME.z-M4.z)<13); if(V.visible!==near) V.visible=near; const led=CRE.led; if(!near&&(led||!CRE.by(M4.x,M4.z,13))) return;
    clock=Date.now()/1000%3400; TM.value=clock%3600; LV.value+=(VIV.level-LV.value)*min(1,dt*5); MIST.value=hush();
    { const P=drops.o.geometry.attributes.position; drops.a.forEach((d,i)=>{ d.t+=dt; d.v[1]-=2.6*dt; for(let k=0;k<3;k++) d.p[k]+=d.v[k]*dt; if(d.p[1]<WATER&&d.t>.05){ if(Math.random()<dt*7){ const a=Math.random()*6.3, v=.03+Math.random()*.10; d.t=0; d.p=[.63+(Math.random()-.5)*.09,WATER+.002,LANDZ]; d.v=[cos(a)*v,.18+Math.random()*.26,sin(a)*v*.6]; } else d.p[1]=-1; } P.setXYZ(i,d.p[0],d.p[1],min(d.p[2],GZ-.006)); }); P.needsUpdate=true; drops.o.material.opacity=.2+.6*LV.value; }
    for(const F of frogs){ F.ph+=dt; const calm=F.t>=1; F.b.scale.set(1+(calm?.035*max(0,sin(F.ph*9))*(sin(F.ph*.7)>0?1:.25):0),1,1);
      if(!calm){ F.t=min(1,F.t+dt/F.dur); const k=F.t, a=F.from, b=F.to.p; F.f.position.set(mix(a[0],b[0],k),mix(a[1],b[1],k)+sin(k*PI)*F.arc,mix(a[2],b[2],k)); if(k>=1){ F.leap.visible=false; F.sit.visible=true; stand(F.f,F.to,F.yaw); } }
      else if(F.turn){ const s=Math.sign(F.turn)*min(abs(F.turn),dt*3.2); F.yaw+=s; F.turn-=s; if(abs(F.turn)<.001){ F.turn=0; } stand(F.f,F.to,F.yaw); if(!F.turn&&F.next!=null){ const to=PERCH[F.next], a=F.to.p, d=hypot(to.p[0]-a[0],to.p[1]-a[1],to.p[2]-a[2]); F.from=a; F.to=to; F.at=F.next; F.next=null; F.t=0; F.dur=.22+d*.55; F.arc=.03+d*.16; F.sit.visible=false; F.leap.visible=true; } }
      else if(!led&&(F.wait-=dt)<=0){ F.wait=4+Math.random()*13; F.n=(F.n||0)+1; if(Math.random()<.45){ F.turn=(Math.random()-.5)*1.8; F.said=[F.at,F.yaw,F.turn,-1]; continue; }   // often it only looks about
        const c=PERCH.map((P,i)=>i).filter(i=>i!==F.at&&!frogs.some(o=>o.at===i||o.next===i||hypot(o.to.p[0]-PERCH[i].p[0],o.to.p[2]-PERCH[i].p[2])<.05)&&(q=>q>.04&&q<.36)(hypot(PERCH[i].p[0]-F.to.p[0],PERCH[i].p[1]-F.to.p[1],PERCH[i].p[2]-F.to.p[2]))); if(!c.length) continue; F.next=c[floor(Math.random()*c.length)]; const q=PERCH[F.next].p; let y=atan2(q[0]-F.to.p[0],q[2]-F.to.p[2])-F.yaw; y=atan2(sin(y),cos(y)); F.turn=y||.01; F.said=[F.at,F.yaw,F.turn,F.next]; } }
    for(const F of TREEF){ F.ph+=dt; F.b.scale.set(1+.03*max(0,sin(F.ph*5)),1,1); } });
  VIV.tank=V; for(const B of [HARD,LEAF]) for(const k of ['p','n','uv','c','s','i']) B[k]=[];   // the lists it was made from are no longer wanted
  // 箭毒蛙跳到哪裡，同房的人看到的都一樣（07c-creatures.js；這一段比它早載入，所以由它來登記）：said 是上一次動之前在哪、朝哪，和這次轉多少、跳去哪
  { const r3=v=>Math.round(v*1000)/1000; VIV.share={ get:full=>{ const o=[]; frogs.forEach((F,i)=>{ if(full||F.sn!==F.n){ F.sn=F.n; o.push([i,F.n||0,...(F.said||[F.at,F.yaw,0,-1]).map(r3)]); } }); return o.length?o:undefined; }, reset:()=>{ for(const F of frogs) F.rn=F.sn=null; }, take:()=>{ for(const F of frogs) F.wait=2+Math.random()*9; },
    put:L=>{ if(Array.isArray(L)) for(const e of L){ const F=frogs[e&&e[0]]; if(!F||!e.slice(1).every(isFinite)||F.rn===e[1]||!PERCH[e[2]]) continue; const fresh=F.rn==null; F.rn=F.n=e[1]; F.leap.visible=false; F.sit.visible=true; F.t=1; F.at=e[2]; F.to=PERCH[F.at]; F.yaw=e[3]; F.turn=e[4]; F.next=PERCH[e[5]]?e[5]:null; if(!F.turn&&F.next!=null) F.turn=.01; F.said=e.slice(2); F.f.position.set(...F.to.p); stand(F.f,F.to,F.yaw); } } }; }
}
// {% endraw %}

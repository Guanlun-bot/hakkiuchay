// {% raw %}
/* ---------------- what is solid: the house on a coarse grid ----------------
   Built once from the still pieces while optimizeScene() merges them, so furniture added later is in it without being listed.
   Each 8 cm square keeps the heights (20 cm steps, up to 6.4 m) that something fills:
   body: everything, so that my own steps stop at a chair or a wall; big: walls, screens, cupboards, roofs, so that the
   camera behind my back stays on my side of them. OBST and walkable() stay the rule for paths and for the household. */
var SOLID={x0:-15,z0:-16,h:.08,nx:863,nz:663,body:null,big:null,ready:false};
function solidAdd(g,m,wall){ const S=SOLID; if(S.ready||m.transparent||m.alphaTest>0) return;
  if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox, X1=S.x0+S.nx*S.h, Z1=S.z0+S.nz*S.h; if(!(b.max.x>S.x0&&b.min.x<X1&&b.max.z>S.z0&&b.min.z<Z1&&b.max.y>.3&&b.min.y<6.4)) return;
  const dx=b.max.x-b.min.x, dy=b.max.y-b.min.y, dz=b.max.z-b.min.z; if(Math.max(dx,dy,dz)<.15) return;
  S.body??=new Int32Array(S.nx*S.nz); S.big??=new Int32Array(S.nx*S.nz);
  const cloth=Math.min(dx,dz)<.2&&(m.side===THREE.DoubleSide||g.type==='PlaneGeometry');   // a door curtain, a leaf: brushed aside
  const big=wall||(dx>.9)+(dy>.9)+(dz>.9)>1, p=g.attributes.position.array, ix=g.index&&g.index.array, n=ix?ix.length:p.length/3;
  for(let t=0;t<n;t+=3){ const a=(ix?ix[t]:t)*3, c=(ix?ix[t+1]:t+1)*3, d=(ix?ix[t+2]:t+2)*3, ax=p[a], ay=p[a+1], az=p[a+2], ux=p[c]-ax, uy=p[c+1]-ay, uz=p[c+2]-az, vx=p[d]-ax, vy=p[d+1]-ay, vz=p[d+2]-az;
    const L=Math.sqrt(Math.max(ux*ux+uy*uy+uz*uz,vx*vx+vy*vy+vz*vz,(ux-vx)**2+(uy-vy)**2+(uz-vz)**2)), k=Math.min(600,Math.max(1,Math.ceil(L/.075)));
    for(let i=0;i<=k;i++) for(let j=0;j<=k-i;j++){ const y=ay+(uy*i+vy*j)/k; if(y<0||y>=6.4) continue; const q=Math.floor((ax+(ux*i+vx*j)/k-S.x0)/S.h), r=Math.floor((az+(uz*i+vz*j)/k-S.z0)/S.h); if(q<0||r<0||q>=S.nx||r>=S.nz) continue;
      const e=r*S.nx+q, f=1<<Math.floor(y*5); if(!cloth) S.body[e]|=f; if(big) S.big[e]|=f; } } }
// a window is a way for the light, not for the camera: its opening counts as wall
function solidWindows(){ const S=SOLID; if(!S.big) return; for(const W of WINDOWS){ const oct=W.k==='oct', w=oct?W.r*2:W.w, y0=oct?W.y-W.r:W.y0, y1=oct?W.y+W.r:W.y1, g=new THREE.PlaneGeometry(w,y1-y0); W.parent.updateMatrixWorld(true);
    g.translate(oct?W.x:W.cx,(y0+y1)/2,W.z).applyMatrix4(W.parent.matrixWorld); solidAdd(g,{side:THREE.DoubleSide},true); g.dispose(); } }
const solidAt=(grid,x,z)=>{ const S=SOLID, q=Math.floor((x-S.x0)/S.h), r=Math.floor((z-S.z0)/S.h); return q<0||r<0||q>=S.nx||r>=S.nz?0:grid[r*S.nx+q]; };
// how much of someone standing at x,z is inside something, from the knees to the chin: 0 none … 9; 100 more when the middle is
const RIM=[...Array(8)].map((_,i)=>[Math.cos(i*Math.PI/4)*.13,Math.sin(i*Math.PI/4)*.13]);
function bodyIn(x,z){ const S=SOLID; if(!S.ready) return 0; const K=ZHANG.chair.position; if(Math.abs(x-K.x)<.36&&Math.abs(z-K.z)<.34) return 101;   /* 帳房的椅子會移動，不在格子裡 */ const lo=Math.max(0,Math.ceil((floorY(x,z)+.35)*5)), up=lo+5; if(up>31) return 0; const mask=((1<<up)-1)&~((1<<lo)-1);
  let n=solidAt(S.body,x,z)&mask?101:0; for(const [a,b] of RIM) if(solidAt(S.body,x+a,z+b)&mask) n++; return n; }
// my own step: not further into anything. Whoever is already in something, or shut in a corner by chairs, can always get out
let boxed=0, boxedAt=0;
function shutIn(){ const seen=new Set(['0,0']), st=[[0,0]]; while(st.length){ const [i,j]=st.pop(); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const q=i+a, r=j+b, k=q+','+r; if(seen.has(k)) continue; const x=ME.x+q*.1, z=ME.z+r*.1; if(!walkable(x,z)||bodyIn(x,z)) continue; seen.add(k); if(seen.size>150) return false; st.push([q,r]); } } return true; }
function bodyStep(x,z){ if(!walkable(x,z)) return false; const n=bodyIn(x,z); if(!n) return true; const m=bodyIn(ME.x,ME.z); if(n<=m||n<100&&m>0) return true;
  const now=performance.now(); if(now>boxedAt+500){ boxedAt=now; if(shutIn()) boxed=now+1500; } return now<boxed; }
// how far the camera can go from my head (x,y,z) along dx,dy,dz (0…1) before a wall, a shut door or a ceiling
function cameraReach(x,y,z,dx,dy,dz){ const S=SOLID; if(!S.ready) return 1; const L=Math.hypot(dx,dy,dz), n=Math.ceil((L+.16)/.04);
  const shut=DOOR_BLOCKS.filter(b=>{ const d=DOORS[b.key]; return d&&!d.open&&Math.abs((b.x0+b.x1)/2-x)<4&&Math.abs((b.z0+b.z1)/2-z)<4; });
  for(let i=2;i<=n;i++){ const s=i*.04/L, px=x+dx*s, py=y+dy*s, pz=z+dz*s, k=Math.floor(py*5); if(k>=0&&k<32&&solidAt(S.big,px,pz)&(1<<k)||py<2.6&&shut.some(b=>px>b.x0&&px<b.x1&&pz>b.z0&&pz<b.z1)) return Math.max(.02,Math.min(1,(i*.04-.16)/L)); }
  return 1; }
/* Two boxes whose faces lie in one plane flicker where they overlap (a cupboard's front in its frame, two walls at a corner).
   Before merging, the smaller of the two is let out by half a millimetre. list: {g: geometry already in place, m: material} */
function unflicker(list){ const F=new Map(), B=[];
  for(const {g,m} of list){ if(g.type!=='BoxGeometry'&&g.type!=='PlaneGeometry') continue; const p=g.attributes.position.array, q=g.attributes.normal.array, nf=p.length/12; if(nf!==6&&nf!==1||m.transparent||m.polygonOffset) continue;
    if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox; if(b.max.y<.01||b.min.y>4.6||b.min.x<-16||b.max.x>56||b.min.z<-17||b.max.z>38) continue;
    const it={g,m,b,v:(b.max.x-b.min.x+.001)*(b.max.y-b.min.y+.001)*(b.max.z-b.min.z+.001),up:0,flat:nf===1,n:[q[0],q[1],q[2]]}; let used=false;
    for(let f=0;f<nf;f++){ const k=f*12, a=Math.abs(q[k])>.9999?0:Math.abs(q[k+1])>.9999?1:Math.abs(q[k+2])>.9999?2:-1; if(a<0) continue; const s=q[k+a]>0?1:-1, d=p[k+a]; if(a===1&&s<0&&d<1.9) continue;
      used=true; const key=((Math.floor(d*500)+20000)*3+a)*2+(s>0?1:0); let L=F.get(key); if(!L) F.set(key,L=[]); L.push([it,d]); } if(used) B.push(it); }
  const X=['x','y','z'], pairs=[]; for(const [key,L] of F){ const a=(key>>1)%3, [u,v]=X.filter((_,i)=>i!==a), next=F.get(key+6)||[];
    const meet=(P,Q)=>{ const A=P[0], C=Q[0]; if(A===C||Math.abs(P[1]-Q[1])>.0004||(A.m===C.m||A.m.color.equals(C.m.color))&&!A.m.map&&!C.m.map) return; const w=Math.min(A.b.max[u],C.b.max[u])-Math.max(A.b.min[u],C.b.min[u]), h=Math.min(A.b.max[v],C.b.max[v])-Math.max(A.b.min[v],C.b.min[v]); if(w>.004&&h>.004&&w*h>.0008) pairs.push(A.v>C.v?[A,C]:[C,A]); };
    for(let i=0;i<L.length;i++){ for(let j=i+1;j<L.length;j++) meet(L[i],L[j]); for(const Q of next) meet(L[i],Q); } }
  pairs.sort((a,b)=>b[0].v-a[0].v); for(const [big,small] of pairs) small.up=Math.min(5,Math.max(small.up,big.up+1));
  for(const it of B){ if(!it.up) continue; const p=it.g.attributes.position.array, e=it.up*.0005, c=[(it.b.min.x+it.b.max.x)/2,(it.b.min.y+it.b.max.y)/2,(it.b.min.z+it.b.max.z)/2]; for(let i=0;i<p.length;i++) p[i]+=it.flat?it.n[i%3]*e:Math.sign(p[i]-c[i%3])*e; it.g.computeBoundingBox(); }
  return pairs.length; }
// {% endraw %}

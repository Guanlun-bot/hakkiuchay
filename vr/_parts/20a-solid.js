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
function bodyIn(x,z){ const S=SOLID; if(!S.ready) return 0; const lo=Math.max(0,Math.ceil((floorY(x,z)+.35)*5)), up=lo+5; if(up>31) return 0; const mask=((1<<up)-1)&~((1<<lo)-1);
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
// {% endraw %}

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
/* ---- thresholds (門檻) ---- the low beams across the doorways: people lift their feet over them (overSill in ../figure.js), slowly.
   findSills() runs while every piece is still its own mesh (20-blinds.js); keepSills() drops what nobody walks across */
let SILLS=[];
function findSills(){ const b=new THREE.Box3(); scene.updateMatrixWorld(); scene.traverseVisible(o=>{ const g=o.geometry; if(!o.isMesh||!g||g.type!=='BoxGeometry'||o.isInstancedMesh) return; const p=g.parameters; if(p.height<.1||p.height>.32) return;
    if(!g.boundingBox) g.computeBoundingBox(); b.copy(g.boundingBox).applyMatrix4(o.matrixWorld); const dx=b.max.x-b.min.x, dz=b.max.z-b.min.z, w=Math.max(dx,dz), t=Math.min(dx,dz); if(Math.abs(b.min.y)>.02||w<.6||w>4||t<.08||t>.45||w<2*t) return;
    const ax=dx<dz, x=(b.min.x+b.max.x)/2, z=(b.min.z+b.max.z)/2; SILLS.push({ax,x,z,c:ax?x:z,s0:ax?b.min.z:b.min.x,s1:ax?b.max.z:b.max.x,b:t/2,h:b.max.y}); }); }
function keepSills(){ SILLS=SILLS.filter(s=>{ if(floorY(s.x,s.z)>.02||bodyIn(s.x,s.z)>99||[-.35,.35].some(d=>floorY(s.ax?s.x+d:s.x,s.ax?s.z:s.z+d)>.05)) return false;   /* the edge of a raised floor is a step, not a threshold */ NPC_WALK=true; try{ return [-.45,-.3,0,.3,.45].every(d=>walkable(s.ax?s.x+d:s.x,s.ax?s.z:s.z+d)); } finally{ NPC_WALK=false; } }); }
const sillNear=(x,z,r)=>{ let B=null, m=r; for(const s of SILLS){ const d=Math.abs((s.ax?x:z)-s.c), q=s.ax?z:x; if(d<m&&q>s.s0-.12&&q<s.s1+.12){ m=d; B=s; } } return B; };
function sillAt(x,z,yaw){ let L=null; for(const s of SILLS){ const d=(s.ax?x:z)-s.c, q=s.ax?z:x; if(Math.abs(d)<1.3&&q>s.s0-.12&&q<s.s1+.12){ const S=Math.sin(yaw), C=Math.cos(yaw); (L=L||[]).push(s.ax?{d,nf:-S,ns:C,b:s.b,h:s.h}:{d,nf:-C,ns:-S,b:s.b,h:s.h}); } }
  return L&&L.length>1?L.sort((a,b)=>Math.abs(a.d)-Math.abs(b.d)):L; }
// stepping over: how much of the usual pace is left, and how far the eyes go up
const sillPace=(x,z)=>{ const s=sillNear(x,z,.55); return s?1-(s.h>.2?.5:.3):1; };
const sillRise=(x,z)=>{ const s=sillNear(x,z,.5); if(!s) return 0; const d=Math.abs((s.ax?x:z)-s.c)/.5; return s.h*.3*(1-d*d)*(1-d*d); };
/* ---- door leaves ---- wherever they stand at the moment, open, shut or on their way. Each is a flat box turning on its hinge (or sliding) */
const LEAF={L:null,v:new THREE.Vector3()};
function leaves(){ if(LEAF.L) return LEAF.L; const L=[], b=new THREE.Box3(), q=new THREE.Box3(), I=new THREE.Matrix4(); scene.updateMatrixWorld();
  for(const key in DOORS){ const D=DOORS[key]; for(const l of D.leaves||[]){ const pv=l.pv||l; b.makeEmpty(); I.copy(pv.matrixWorld).invert(); pv.traverse(o=>{ if(!o.isMesh||!o.geometry||o===D.bar) return; const g=o.geometry; if(!g.boundingBox) g.computeBoundingBox(); q.copy(g.boundingBox).applyMatrix4(o.matrixWorld).applyMatrix4(I); if(q.max.y-q.min.y>.9) b.union(q); }); if(!b.isEmpty()) L.push({key,D,pv,k:-1,x0:b.min.x,x1:b.max.x,z0:b.min.z,z1:b.max.z,m:new THREE.Matrix4(),i:new THREE.Matrix4(),cx:0,cz:0,r:Math.hypot(b.max.x-b.min.x,b.max.z-b.min.z)/2}); } }
  return LEAF.L=L; }
function leafNow(e){ if(e.k===e.D.k) return e; e.k=e.D.k; e.pv.updateWorldMatrix(true,false); e.m.copy(e.pv.matrixWorld); e.i.copy(e.m).invert(); LEAF.v.set((e.x0+e.x1)/2,0,(e.z0+e.z1)/2).applyMatrix4(e.m); e.cx=LEAF.v.x; e.cz=LEAF.v.z; return e; }
// someone of radius r at x,z against the leaves: null, or how deep and which way out {key,d,x,z}
function leafHit(x,z,r){ let B=null; for(const e of leaves()){ leafNow(e); const ex=x-e.cx, ez=z-e.cz, R=e.r+r; if(ex*ex+ez*ez>R*R) continue; const p=LEAF.v.set(x,0,z).applyMatrix4(e.i), qx=THREE.MathUtils.clamp(p.x,e.x0,e.x1), qz=THREE.MathUtils.clamp(p.z,e.z0,e.z1); let nx=p.x-qx, nz=p.z-qz, d=Math.hypot(nx,nz); if(d>=r) continue;
    if(d<1e-4){ const s=p.z>(e.z0+e.z1)/2?1:-1; nx=0; nz=s; d=-(s>0?e.z1-p.z:p.z-e.z0); } else { nx/=d; nz/=d; } if(!B||r-d>B.d){ p.set(nx,0,nz).transformDirection(e.m); B={key:e.key,d:r-d,x:p.x,z:p.z}; } } return B; }
// the household and paths keep off the leaves as they stand when open: marked once on the grid
function markLeaves(){ const S=SOLID, L=leaves(), was={}; for(const k in DOORS){ was[k]=DOORS[k].k; DOORS[k].k=1; doorPose(DOORS[k]); } S.leaf=new Uint8Array(S.nx*S.nz);
  for(const e of L){ if(e.D.slide) continue; leafNow(e); const R=e.r+.2; for(let i=Math.floor((e.cx-R-S.x0)/S.h);i<=(e.cx+R-S.x0)/S.h;i++) for(let j=Math.floor((e.cz-R-S.z0)/S.h);j<=(e.cz+R-S.z0)/S.h;j++){ const p=LEAF.v.set(S.x0+(i+.5)*S.h,0,S.z0+(j+.5)*S.h).applyMatrix4(e.i); if(Math.hypot(p.x-THREE.MathUtils.clamp(p.x,e.x0,e.x1),p.z-THREE.MathUtils.clamp(p.z,e.z0,e.z1))<.17&&i>=0&&j>=0&&i<S.nx&&j<S.nz) S.leaf[j*S.nx+i]=1; } }
  for(const k in DOORS){ DOORS[k].k=was[k]; doorPose(DOORS[k]); } for(const e of L) e.k=-1; }
// a leaf that comes against me moves me aside; where there is no room the door waits. Called before the doors move on
const BODY_R=.19;
function doorHeld(d,k){ if(ME.fly||ME.seat>=0||!SOLID.ready||(d.k===k)) return false; const mine=leaves().filter(e=>e.D===d); if(!mine.length||Math.hypot(ME.x-leafNow(mine[0]).cx,ME.z-mine[0].cz)>3) return false;
  if(k<d.k&&meAtDoor(mine[0].key,.2)){ d.back=true; return true; }   // never shut on me in the doorway
  const was=d.k, h0=leafHit(ME.x,ME.z,BODY_R); d.k=k; doorPose(d); const h=leafHit(ME.x,ME.z,BODY_R); if(!h||h0&&h.d<=h0.d+1e-4||h.key!==mine[0].key) return false;
  const x=ME.x+h.x*(h.d+.005), z=ME.z+h.z*(h.d+.005); if(groundCode(x,z)>0&&!bodyIn(x,z)){ ME.x=x; ME.z=z; return false; } if(d.back&&k>was) return false; d.k=was; doorPose(d); if(k<was) d.back=true; return true; }
const meAtDoor=(key,r)=>DOOR_BLOCKS.some(b=>{ const ax=b.x1-b.x0<b.z1-b.z0; return b.key===key&&Math.abs((ax?ME.x:ME.z)-(ax?b.x0+b.x1:b.z0+b.z1)/2)<r+.15&&Math.abs((ax?ME.z:ME.x)-(ax?b.z0+b.z1:b.x0+b.x1)/2)<((ax?b.z1-b.z0:b.x1-b.x0)/2)+.2; });
// caught between a closing leaf and the wall: the door goes back until I am out of its way. How far open it is next
function doorShut(d,key,sp){ if(d.back&&!meAtDoor(key,1.2)) d.back=false; const k=d.back?Math.min(1,d.k+sp):Math.max(0,d.k-sp); return k===d.k||doorHeld(d,k)?d.k:k; }
/* ---- people ---- nobody walks through anybody: where each one is, and the legs of whoever sits. Read once a frame */
const FOLK={L:[],t:-1};
function folk(){ const t=performance.now(); if(t-FOLK.t<12) return FOLK.L; FOLK.t=t; const L=FOLK.L=[]; const put=(who,x,z,yaw,sit)=>{ L.push({who,x,z}); if(sit) L.push({who,x:x-Math.sin(yaw)*.42,z:z-Math.cos(yaw)*.42}); };
  for(const id in NPC){ const n=NPC[id], g=n.g; if(!g.visible||n.lie) continue; put(n,g.position.x,g.position.z,n.yaw,n.seated||n.sSi>=0); }
  for(const [,o] of others){ const g=o.av&&o.av.g; if(!g||!g.visible||o.fallenTimer>0||o.p&&num(o.p.fy)>0) continue; const s=o.p?num(o.p.s,-1):-1; put(o,g.position.x,g.position.z,g.rotation.y,s>=0); }
  if(!ME.fly){ const p=ME.seat>=0&&!ME.tw&&SEATS[ME.seat]?seatPlace(SEATS[ME.seat]):null; if(!p||!SEAT_KIND[SEATS[ME.seat].kind].lie) put(ME,p?p.x:ME.x,p?p.z:ME.z,p?p.yaw:ME.yaw,!!p); } return L; }
// my step against them: not closer than a body's width. Held up for over a second (someone in a narrow door), I may squeeze by
let folkAt=0, folkT=0;
function folkStop(x,z){ if(ME.fly) return false; for(const p of folk()){ if(p.who===ME) continue; const d=Math.hypot(p.x-x,p.z-z); if(d>.38||d>=Math.hypot(p.x-ME.x,p.z-ME.z)) continue; const t=performance.now(); if(t-folkT>400) folkAt=t; folkT=t; if(t-folkAt<1200) return true; } return false; }
// one of the household on their way: how far to the side they give way {x,z}, to whoever stands or sits near their line
function folkAside(n,go){ let to=0; const fx=-Math.sin(n.yaw), fz=-Math.cos(n.yaw), sx=-fz, sz=fx; if(go>.05) for(const p of folk()){ if(p.who===n) continue; const dx=p.x-n.x, dz=p.z-n.z, al=dx*fx+dz*fz, la=dx*sx+dz*sz; if(Math.abs(al)>.95||Math.abs(la)>.5) continue;
    const w=p.who, same=Math.abs(la)<.2&&w.g&&w.act==='walk'&&fx*-Math.sin(w.yaw)+fz*-Math.cos(w.yaw)>.3;   /* two going the same way in one spot: one to each side */
    const s=same?(n.id<w.id?-1:1):n._as&&Math.abs(la)<.2?n._as:la>0?-1:1, k=Math.cos(al/.95*Math.PI/2)**2, need=(.5-Math.abs(la)*(s*la<0?1:-1))*Math.min(1,k*1.6); if(need>Math.abs(to)){ to=s*need; n._as=s; } } else n._as=0;
  if(to){ let f=1; while(f>0&&!walkable(n.x+sx*to*f,n.z+sz*to*f)) f-=.25; if(f<.5&&walkable(n.x-sx*to,n.z-sz*to)){ to=-to; n._as=-n._as; f=1; } to*=Math.max(0,f); }
  return {x:sx*to,z:sz*to}; }
/* ---- low things underfoot ---- cushions, rugs, the stepping stone, the edge of the tatami: up to 30 cm, on the same grid. floorY() knows only the
   large levels; the feet stand on groundTop(). markLow() gathers them while the pieces are merged; thresholds are stepped over instead */
function markLow(g,m){ const S=SOLID; if(m.transparent||m.alphaTest>0) return; if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox, X1=S.x0+S.nx*S.h, Z1=S.z0+S.nz*S.h; if(!(b.max.x>S.x0&&b.min.x<X1&&b.max.z>S.z0&&b.min.z<Z1&&b.max.y>.008&&b.min.y<.62)||b.max.x-b.min.x>9||b.max.z-b.min.z>9) return;
  const L=S.low??=new Float32Array(S.nx*S.nz), p=g.attributes.position.array, ix=g.index&&g.index.array, n=ix?ix.length:p.length/3;
  for(let t=0;t<n;t+=3){ const a=(ix?ix[t]:t)*3, c=(ix?ix[t+1]:t+1)*3, d=(ix?ix[t+2]:t+2)*3, ax=p[a], az=p[a+2], cx=p[c], cz=p[c+2], dx=p[d], dz=p[d+2], D=(cz-dz)*(ax-dx)+(dx-cx)*(az-dz); if(Math.abs(D)<1e-8||Math.min(p[a+1],p[c+1],p[d+1])>.62) continue;
    const i0=Math.max(0,Math.ceil((Math.min(ax,cx,dx)-S.x0)/S.h-.5)), i1=Math.min(S.nx-1,Math.floor((Math.max(ax,cx,dx)-S.x0)/S.h-.5)), j0=Math.max(0,Math.ceil((Math.min(az,cz,dz)-S.z0)/S.h-.5)), j1=Math.min(S.nz-1,Math.floor((Math.max(az,cz,dz)-S.z0)/S.h-.5));
    for(let j=j0;j<=j1;j++) for(let i=i0;i<=i1;i++){ const x=S.x0+(i+.5)*S.h, z=S.z0+(j+.5)*S.h, u=((cz-dz)*(x-dx)+(dx-cx)*(z-dz))/D, v=((dz-az)*(x-dx)+(ax-dx)*(z-dz))/D, w=1-u-v; if(u<0||v<0||w<0) continue; const y=u*p[a+1]+v*p[c+1]+w*p[d+1], f=floorY(x,z)||0; if(y>f+.008&&y<f+.3&&y>L[j*S.nx+i]) L[j*S.nx+i]=y; } } }
function keepLow(){ const S=SOLID, L=S.low; if(!L) return; NPC_WALK=true; try{ for(let j=0;j<S.nz;j++) for(let i=0;i<S.nx;i++){ const k=j*S.nx+i; if(!L[k]) continue; const x=S.x0+(i+.5)*S.h, z=S.z0+(j+.5)*S.h; if(!walkable(x,z)||SILLS.some(s=>Math.abs((s.ax?x:z)-s.c)<s.b+.06&&(s.ax?z:x)>s.s0-.1&&(s.ax?z:x)<s.s1+.1)) L[k]=0; } } finally{ NPC_WALK=false; } }
const groundTop=(x,z)=>{ const f=floorY(x,z)||0; return SOLID.low?Math.max(f,solidAt(SOLID.low,x,z)):f; };
const groundFrom=(p,yaw,H=1)=>{ const s=Math.sin(yaw), c=Math.cos(yaw), y=p.y, X=p.x, Z=p.z; return (f,r)=>(groundTop(X+(-s*f+c*r)*H,Z+(-c*f-s*r)*H)-y)/H; };
/* ---- shoes off in the Japanese room (和室) ---- whoever steps up from the 土間 leaves them there, side by side, the toes to the way out, and goes on in
   white socks; back on on the way down. Each pair is the owner's own shoes, drawn again from the same geometry */
const GETA_ROW=[]; for(let i=0;i<12;i++) GETA_ROW.push(18.9-i*.25); for(let i=0;i<8;i++) GETA_ROW.push(20.95+i*.25);   // clear of the doorway
const SHOE_PAIRS=new Map(), onTatami=(x,z)=>x>TATAMI.x0-.24&&x<TATAMI.x1&&z>TATAMI.z0&&z<TATAMI.z1;
// make(group, i): puts the shoe of foot i into a group whose zero is the ankle; key: what they are, so that a change of clothes changes the pair too
function pairOut(who,key,h,make){ let p=SHOE_PAIRS.get(who); if(p&&p.key===key) return; const slot=p?p.slot:GETA_ROW.findIndex((_,i)=>![...SHOE_PAIRS.values()].some(q=>q.slot===i)); if(p) p.g.removeFromParent(); if(slot<0) return;
  const g=new THREE.Group(), z=GETA_ROW[slot]; g.position.set(3.2,groundTop(3.2,z)+h,z); g.rotation.y=Math.PI/2; for(const i of [0,1]){ const s=new THREE.Group(); s.position.x=(i?1:-1)*.052; make(s,i); g.add(s); } g.traverse(o=>{ o.raycast=()=>{}; if(o.isMesh) o.castShadow=true; }); scene.add(g); SHOE_PAIRS.set(who,{key,g,slot}); }
function pairIn(who){ const p=SHOE_PAIRS.get(who); if(p){ p.g.removeFromParent(); SHOE_PAIRS.delete(who); } }
const twin=(m,dy=0)=>{ const k=new THREE.Mesh(m.geometry,m.material); k.position.copy(m.position); k.position.y+=dy; k.quaternion.copy(m.quaternion); k.scale.copy(m.scale); return k; };
const HOLE_M=new THREE.MeshStandardMaterial({color:0x17120f,roughness:1}), HOLE_G=new THREE.CylinderGeometry(1,1,1,24);
const shoeHole=(g,q)=>{ if(!q) return; const k=new THREE.Mesh(HOLE_G,HOLE_M); k.scale.set(q[2],.012,q[2]*1.06); k.position.set(0,q[0]-.006,q[1]); g.add(k); };
// a visitor's figure, me included
function shoesOff(av,st,at){ const P=av.P; if(st.fp||!P.shoes.length) return; for(const w of SHOE_PAIRS.keys()) if(w.P&&!w.g.parent) pairIn(w);   /* gone home */
  const p=at||av.g.position, off=!st.fly&&onTatami(p.x,p.z); FIG.shod(P,!off);
  if(off) pairOut(av,av.look,.0575+P.geta,(g,i)=>{ for(const m of P.shoes[i].children) if(m.isMesh) g.add(twin(m)); shoeHole(g,P.hole); }); else pairIn(av); }
// one of the household
function npcShoesOff(n,P){ const p=n.g.position, off=n.g.visible&&!n.look&&!n._abed&&!n.lie&&!n._fold&&onTatami(p.x,p.z);
  if(off!==!!n._unshod||off&&P.shoes[0].visible){ n._unshod=off; for(const k of P.shoes) k.visible=!off;
    if(!n._sock){ const m=new THREE.MeshStandardMaterial({color:0xeeebe2,roughness:.95}); n._sock=P.ankles.map(a=>{ const g=new THREE.Group(); g.position.y=.011; FIG.sock((ge,mt,x,y,z,to)=>{ const k=new THREE.Mesh(ge,mt); k.position.set(x,y,z); k.raycast=()=>{}; to.add(k); return k; },m,g); a.add(g); return g; }); } for(const g of n._sock) g.visible=off; }
  if(!off){ if(SHOE_PAIRS.has(n)) pairIn(n); return; } const H=n.hh||1; pairOut(n,P.on,.047*H,(g,i)=>{ g.scale.setScalar(H); let boot=false; for(const m of P.shoes){ const an=m.parent===P.ankles[i]; if(!an&&m.parent===P.knees[i]) boot=true; if(an){ const G=m.geometry; if(!G.boundingBox) G.computeBoundingBox(); if(G.boundingBox.min.y>-.024) continue; }   /* the ankle in it stays on the foot */
    if(an||m.parent===P.knees[i]) g.add(twin(m,an?0:.4)); } shoeHole(g,boot?[.2275,.008,.06]:[.0245,.012,.031]); }); }
const RIM=[...Array(8)].map((_,i)=>[Math.cos(i*Math.PI/4)*.13,Math.sin(i*Math.PI/4)*.13]);
function bodyIn(x,z){ const S=SOLID; if(!S.ready) return 0; const K=ZHANG.chair.position; if(Math.abs(x-K.x)<.36&&Math.abs(z-K.z)<.34) return 101;   /* 帳房的椅子會移動，不在格子裡 */ const lo=Math.max(0,Math.ceil((floorY(x,z)+.35)*5)), up=lo+5; if(up>31) return 0; const mask=((1<<up)-1)&~((1<<lo)-1);
  let n=solidAt(S.body,x,z)&mask?101:0; for(const [a,b] of RIM) if(solidAt(S.body,x+a,z+b)&mask) n++; if(n<100){ const h=leafHit(x,z,BODY_R); if(h) n=Math.max(n,h.d>.1?101:2+Math.floor(h.d*70)); } return n; }
// my own step: not further into anything. Whoever is already in something, or shut in a corner by chairs, can always get out
let boxed=0, boxedAt=0;
function shutIn(){ const seen=new Set(['0,0']), st=[[0,0]]; while(st.length){ const [i,j]=st.pop(); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){ const q=i+a, r=j+b, k=q+','+r; if(seen.has(k)) continue; const x=ME.x+q*.1, z=ME.z+r*.1; if(!walkable(x,z)||bodyIn(x,z)) continue; seen.add(k); if(seen.size>150) return false; st.push([q,r]); } } return true; }
// in the way of a door that has just been shut: out of it on the side that is nearer
function doorDeep(x,z){ let m=0; for(const b of DOOR_BLOCKS){ const d=DOORS[b.key]; if(d&&!d.open) m=Math.max(m,Math.min(x-b.x0+.12,b.x1+.12-x,z-b.z0+.12,b.z1+.12-z)); } return m; }
function bodyStep(x,z){ if(!walkable(x,z)){ const a=doorDeep(ME.x,ME.z); if(!(a>0&&doorDeep(x,z)<a&&groundCode(x,z)>0)) return false; } const n=bodyIn(x,z); if(!n) return true; const m=bodyIn(ME.x,ME.z); if(n<=m||n<100&&m>0) return true;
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
    const meet=(P,Q)=>{ const A=P[0], C=Q[0]; if(A===C||A.m.userData.laid&&C.m.userData.laid||Math.abs(P[1]-Q[1])>.0004||(A.m===C.m||A.m.color.equals(C.m.color))&&!A.m.map&&!C.m.map) return; const w=Math.min(A.b.max[u],C.b.max[u])-Math.max(A.b.min[u],C.b.min[u]), h=Math.min(A.b.max[v],C.b.max[v])-Math.max(A.b.min[v],C.b.min[v]); if(w>.004&&h>.004&&w*h>.0008) pairs.push(A.v>C.v?[A,C]:[C,A]); };
    for(let i=0;i<L.length;i++){ for(let j=i+1;j<L.length;j++) meet(L[i],L[j]); for(const Q of next) meet(L[i],Q); } }
  pairs.sort((a,b)=>b[0].v-a[0].v); for(const [big,small] of pairs) small.up=Math.min(5,Math.max(small.up,big.up+1));
  for(const it of B){ if(!it.up) continue; const p=it.g.attributes.position.array, e=it.up*.0005, c=[(it.b.min.x+it.b.max.x)/2,(it.b.min.y+it.b.max.y)/2,(it.b.min.z+it.b.max.z)/2]; for(let i=0;i<p.length;i++) p[i]+=it.flat?it.n[i%3]*e:Math.sign(p[i]-c[i%3])*e; it.g.computeBoundingBox(); }
  return pairs.length; }
// {% endraw %}

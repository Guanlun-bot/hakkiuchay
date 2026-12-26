// {% raw %}
/* ================= 宅裡的雜活：打掃、澆水、餵動物、點貨、搬東西 =================
   每個人一整天做什麼寫在後台 plan.<代號>（作息表）；15-staff-pages.js 照時間叫 runTask()，這裡告訴它每件事在哪裡做、怎麼做。
   新增一件事：在 TASKS 加一行，再把名字寫進作息。
     spots  站的地方，可以是函式：floor('房間代號',幾處) 自己在房間空地上挑分散的點，side(…) 挑靠著家具或牆的點並面向它；家具搬了不用改這裡
            一個點可以帶 f（面向哪裡）、h（手在多高）、act（這一處做別的動作）
     act    下面 NHAND_ACT 的動作，道具（KIT）在做的時候才拿出來
     haul   {from,to,prop}：從一處搬到另一處，來回搬（道具在 16-talk.js 的 propG，新的加在這裡）
     base   不另外做事，讓那個人照平常的樣子（貞姨看門、許總管記帳、小穎顧吧台、鴻師煮飯、阿翔挑水劈柴、來哥繞園子）
   __taskKey(n,名字,分鐘)：真正要做的事。下雨時院子裡的活改成室內的（WET）；有客人在房裡就先做別的（BUSY）；貓房還沒開以前餵貓、清貓砂換成別的（CATJOB，貓房設 window.__CATROOM 就會啟用）；
   「自己的時間」每半小時換一件（FREE），同一天每個人看到的一樣。 */
const CHORES=(()=>{
  const V=THREE.Vector3, Q=(x,z,fx,fz,h,act)=>({x,z,f:fx==null?null:{x:fx,z:fz},h,act}), sm=THREE.MathUtils.smoothstep;
  if(!VRT.vgfeeder) VRT.vgfeeder={key:'vgfeeder',title:'鸚鵡食架',body:'來哥給金剛鸚鵡搭的木架，早上和傍晚放葵瓜子、核桃和切塊的水果。'};

  // ------------------------------------------------------------ where: spots found on the open floor of a room
  const AREA={ZT:[-13.8,-5.8,4.68,14.92],NM:[-2.6,2.6,15.4,23],NR:[2.9,7.5,15.4,23.4],TEA:[-7.6,-2.7,15.4,23.4],XJ:[-7.6,7.6,-3.9,3.9],YARD2:[17.4,24.8,5.0,14.8],YARD3:[-5.2,5.4,5.0,14.6],FRONT:[47.2,51.6,-2.8,22.8],BAR:[25.9,26.9,11.4,14.0]}, memo=new Map();
  const box4=id=>{ if(AREA[id]) return AREA[id]; const R=ROOMS.find(r=>r.id===id); return R?[R.x0,R.x1,R.z0,R.z1]:null; };
  function cells(id){ const key='c'+id; if(memo.has(key)) return memo.get(key); const B=box4(id), S=.2, was=NPC_WALK, L=[]; if(!B) return L; NPC_WALK=true; const nx=Math.floor((B[1]-B[0])/S), nz=Math.floor((B[3]-B[2])/S), ok=new Uint8Array(nx*nz), pt=i=>({x:B[0]+(i%nx+.5)*S,z:B[2]+(Math.floor(i/nx)+.5)*S});
    for(let i=0;i<nx*nz;i++){ const p=pt(i); ok[i]=walkable(p.x,p.z)&&bodyIn(p.x,p.z)<100?1:0; } NPC_WALK=was;
    let best=[]; for(let i=0;i<nx*nz;i++) if(ok[i]===1){ const c=[i]; ok[i]=2; for(let k=0;k<c.length;k++){ const j=c[k], a=j%nx; for(const q of [a>0?j-1:-1,a<nx-1?j+1:-1,j-nx,j+nx]) if(q>=0&&q<nx*nz&&ok[q]===1){ ok[q]=2; c.push(q); } } if(c.length>best.length) best=c; }   // the largest piece of floor: never a gap shut in behind furniture
    const set=new Set(best); for(const i of best){ const p=pt(i), a=i%nx; p.in=a>0&&a<nx-1&&set.has(i-1)&&set.has(i+1)&&set.has(i-nx)&&set.has(i+nx); L.push(p); }
    memo.set(key,L); return L; }
  // n of them, each as far as possible from those before
  function spread(L,n){ if(!L.length) return []; const cx=L.reduce((a,p)=>a+p.x,0)/L.length, cz=L.reduce((a,p)=>a+p.z,0)/L.length, d=L.map(p=>1/(1+Math.hypot(p.x-cx,p.z-cz))), out=[]; let i=d.indexOf(Math.max(...d)); L.forEach((p,k)=>{ d[k]=1e9; });
    for(let k=0;k<n&&k<L.length;k++){ const p=L[i]; out.push(p); let b=-1; L.forEach((q,j)=>{ d[j]=Math.min(d[j],Math.hypot(q.x-p.x,q.z-p.z)); if(b<0||d[j]>d[b]) b=j; }); if(d[b]<.5) break; i=b; } return out; }
  const once=(k,f)=>()=>{ if(!memo.has(k)) memo.set(k,f()); return memo.get(k); };
  const floor=(id,n=5)=>once('f'+id+n,()=>spread(cells(id).filter(p=>p.in),n));
  const side=(id,n=5,h=.95)=>once('s'+id+n+h,()=>{ const was=NPC_WALK, L=[]; NPC_WALK=true; for(const p of cells(id)) for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) if(!walkable(p.x+a*.24,p.z+b*.24)&&!walkable(p.x+a*.5+b*.2,p.z+b*.5+a*.2)&&!walkable(p.x+a*.5-b*.2,p.z+b*.5-a*.2)){ L.push({x:p.x,z:p.z,f:{x:p.x+a*2,z:p.z+b*2},h}); break; } NPC_WALK=was; return spread(L,n); });
  // the 廁所 (12-kitchen-dining.js): the women's floor and two pans, the men's floor, urinal and pan, the stone bowl at the end
  const WCAT=()=>[Q(38,21.4,37,21.6),Q(37.1,22.5,37.1,24),Q(38,22.5,38,24),Q(40.8,21.4,41.6,21.6),Q(41.1,22.5,41.1,24),Q(40.3,22.5,40.3,24,.75,'wipe'),Q(39.2,22.4,39.2,23.6,.9,'wipe')];
  // round the big dining table, in the gaps between the stools (the small one is put away after the meal)
  const DINEAT=once('dineat',()=>{ const was=NPC_WALK, L=[]; NPC_WALK=true; const t=DINE.tables[0]; for(const a of [.25,.75,1.25,1.75]) for(let d=.8;d<2;d+=.05){ const x=t.x+Math.cos(a*Math.PI)*d, z=t.z+Math.sin(a*Math.PI)*d; if(walkable(x,z)){ L.push(Q(x,z,t.x,t.z,.8)); break; } } NPC_WALK=was; return L; });
  // the closest place to stand by something: by = [x, z of the thing, how high it is]
  const by=(...L)=>once('by'+L.join(),()=>{ const was=NPC_WALK, out=[]; NPC_WALK=true; for(const [x,z,h] of L){ let b=null; for(let d=.4;d<2&&!b;d+=.08) for(let a=0;a<16;a++){ const px=x+Math.cos(a*Math.PI/8)*d, pz=z+Math.sin(a*Math.PI/8)*d; if(walkable(px,pz)&&bodyIn(px,pz)<100&&walkable(px+(px-x)/d*.15,pz+(pz-z)/d*.15)){ b=Q(px,pz,x,z,h); break; } } if(b) out.push(b); } NPC_WALK=was; return out; });
  const both=(...F)=>()=>F.flatMap(f=>typeof f==='function'?f():f);

  // ------------------------------------------------------------ what is held (made the first time it is needed)
  const M=(c,r=.8,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o)), mats={}; const mt=(c,r,o)=>mats[c+'|'+(r||'')]||(mats[c+'|'+(r||'')]=M(c,r,o));
  const cyl=(g,a,b,h,m,x=0,y=0,z=0,rx=0,rz=0,s=10)=>{ const k=new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,s),m); k.position.set(x,y,z); k.rotation.set(rx,0,rz); g.add(k); return k; }, bx=(g,a,b,c,m,x=0,y=0,z=0)=>{ const k=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),m); k.position.set(x,y,z); g.add(k); return k; };
  const WOOD=()=>mt(0xa98457,.75), DARK=()=>mt(0x5a4030,.8), STEEL=()=>mt(0xb4b8ba,.35,{metalness:.7}), BAM=()=>mt(0xb59a5e,.7);
  const MAKE={
    broom:()=>npcTool('broom'), duster:()=>npcTool('duster'), can:()=>npcTool('can'), shears:()=>npcTool('shears'),
    mop:g=>{ cyl(g,.013,.013,1.3,WOOD(),0,-.28,0,0,0,8); cyl(g,.03,.045,.07,mt(0x6b7d86,.6),0,-.9,0); for(let i=0;i<26;i++){ const a=i*2.4, r=.03+.07*Math.sqrt(i/26), k=cyl(g,.007,.009,.16,mt(i%3?0xe6e2d6:0xd6d0c0,1),Math.cos(a)*r*.7,-.965,Math.sin(a)*r*.7,Math.sin(a)*.75,-Math.cos(a)*.75,5); k.scale.y=.85; } },
    brush:g=>{ cyl(g,.013,.013,1.28,WOOD(),0,-.27,0,0,0,8); bx(g,.3,.03,.08,DARK(),0,-.92,0); for(let i=0;i<30;i++) cyl(g,.006,.008,.05,mt(0xcfae6a,.95),-.135+(i%10)*.03,-.955,-.024+Math.floor(i/10)*.024,0,0,5); },
    cloth:g=>{ const p=new THREE.PlaneGeometry(.2,.17,8,7), a=p.attributes.position; for(let i=0;i<a.count;i++) a.setZ(i,.006*Math.sin(a.getX(i)*46)+.005*Math.cos(a.getY(i)*52)); p.computeVertexNormals(); p.rotateX(-Math.PI/2); g.add(new THREE.Mesh(p,mt(0xdfe3dc,1,{side:THREE.DoubleSide}))); bx(g,.12,.012,.09,mt(0xd2d8d0,1),.01,.005,0); },
    bowl:g=>{ const b=new THREE.Mesh(new THREE.SphereGeometry(.075,20,8,0,Math.PI*2,Math.PI/2,Math.PI/2),mt(0xd9dcd8,.35,{side:THREE.DoubleSide,metalness:.25})); b.scale.y=.75; g.add(b); const r=new THREE.Mesh(new THREE.TorusGeometry(.075,.004,6,24),mt(0x9aa0a0,.35,{metalness:.5})); r.rotation.x=Math.PI/2; g.add(r); for(let i=0;i<26;i++){ const a=i*2.4, q=.058*Math.sqrt(i/26); const s=new THREE.Mesh(new THREE.SphereGeometry(.0085,6,5),mt([0x5a4632,0xcaa76a,0x3b3430][i%3],.8)); s.scale.set(1,.6,1.5); s.position.set(Math.cos(a)*q,-.012+.004*(i%3),Math.sin(a)*q); s.rotation.y=a; g.add(s); } },
    vial:g=>{ cyl(g,.022,.022,.09,mt(0xdfeaea,.1,{transparent:true,opacity:.45}),0,0,0,0,0,14); cyl(g,.024,.024,.018,mt(0xe9e4d8,.9),0,.05,0,0,0,14); for(let i=0;i<9;i++){ const s=new THREE.Mesh(new THREE.SphereGeometry(.0022,4,3),mt(0x2a2420,.9)); s.position.set(Math.cos(i*2.4)*.013,-.036+i*.005,Math.sin(i*2.4)*.013); g.add(s); } },
    spray:g=>{ cyl(g,.032,.036,.13,mt(0x7fa9a4,.25,{transparent:true,opacity:.8}),0,-.07,0,0,0,14); cyl(g,.012,.022,.04,mt(0xf1efe8,.5),0,.015,0); bx(g,.022,.026,.085,mt(0xf1efe8,.5),0,.045,-.012); bx(g,.012,.05,.012,mt(0xd9593f,.5),0,.012,-.04); cyl(g,.007,.007,.014,mt(0xd9593f,.5),0,.046,-.06,Math.PI/2); },
    net:g=>{ cyl(g,.012,.014,1.9,BAM(),0,-.55,0,0,0,8); const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.006,6,26),STEEL()); r.rotation.x=1.05; r.position.set(0,-1.56,-.07); g.add(r); const n=new THREE.Mesh(new THREE.SphereGeometry(.128,16,7,0,Math.PI*2,Math.PI/2,Math.PI/2),mt(0x4e6f62,.9,{wireframe:true,transparent:true,opacity:.7})); n.scale.y=.7; n.position.copy(r.position); n.rotation.x=r.rotation.x-Math.PI/2; g.add(n); },
    pole:g=>{ cyl(g,.013,.016,2.3,BAM(),0,.75,0,0,0,8); cyl(g,.05,.028,.17,mt(0x8c6d3c,1),0,1.93,0,0,0,12); },
    clip:g=>{ bx(g,.17,.24,.007,mt(0x7a5a3a,.7)); bx(g,.15,.205,.003,mt(0xf4efe2,.95),0,-.008,-.005); bx(g,.06,.022,.012,STEEL(),0,.108,-.006); for(let i=0;i<8;i++) bx(g,.11-(i%3)*.02,.0025,.001,mt(0x8a8478,1),-.01*(i%3),.07-i*.02,-.0073); },
    pen:g=>{ cyl(g,.004,.004,.13,mt(0x26303a,.4),0,.02,0,0,0,7); },
    trowel:g=>{ cyl(g,.013,.015,.11,WOOD(),0,.03,0); cyl(g,.005,.005,.06,STEEL(),0,-.05,0,0,0,6); const b=bx(g,.06,.12,.008,STEEL(),0,-.13,0); b.scale.set(1,1,1); },
    blade:g=>{ cyl(g,.012,.013,.11,DARK(),0,0,.075,Math.PI/2); bx(g,.042,.003,.19,STEEL(),0,0,-.075); },
    scoop:g=>{ const s=new THREE.Mesh(new THREE.CylinderGeometry(.03,.026,.12,16,1,true,Math.PI,Math.PI),mt(0xb59a5e,.6,{side:THREE.DoubleSide})); s.rotation.set(-Math.PI/2,0,0); s.position.set(0,.012,-.08); g.add(s); cyl(g,.008,.009,.1,WOOD(),0,0,.03,Math.PI/2,0,8); },
    stone:g=>{ bx(g,.07,.03,.2,mt(0x6d7474,.9)); bx(g,.1,.018,.25,WOOD(),0,-.024,0); } };
  const kits=[]; let F=0;
  function kit(n,k){ const S=n.kit||(n.kit={}); let g=S[k]; if(!g){ g=S[k]=new THREE.Group(); const r=MAKE[k](g); if(r) g.add(r); g.traverse(o=>{ if(o.isMesh){ o.raycast=()=>{}; o.castShadow=true; } }); g.visible=false; n.g.userData.parts.hands[1].add(g); kits.push(g); } g.visible=true; g.fr=F; return g; }

  // ------------------------------------------------------------ small things that fly: grain, mist, water, leaves
  const PN=90, PT=[]; for(let i=0;i<PN;i++) PT.push({t:0,x:0,y:-9,z:0,vx:0,vy:0,vz:0,g:0,s:0,f:0}); let pi=0; const pm=new THREE.InstancedMesh(new THREE.SphereGeometry(1,6,4),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),PN); pm.frustumCulled=false; pm.raycast=()=>{}; pm.visible=false; scene.add(pm); NPC_DYN.push(pm);
  const _c=new THREE.Color(), _mm=new THREE.Matrix4(); for(let i=0;i<PN;i++){ pm.setColorAt(i,_c.set(0xffffff)); pm.setMatrixAt(i,_mm.makeScale(0,0,0)); }
  function toss(p,v,col,s,g,t,f=0){ const q=PT[pi], i=pi; pi=(pi+1)%PN; Object.assign(q,{t,T:t,x:p.x,y:p.y,z:p.z,vx:v.x,vy:v.y,vz:v.z,g,s,f}); pm.setColorAt(i,_c.set(col)); pm.instanceColor.needsUpdate=true; }
  const seen=n=>n.g.visible&&Math.hypot(ME.x-n.x,ME.z-n.z)<14;

  // ------------------------------------------------------------ the movements
  const yaw=n=>n.vy??n.yaw, fw=n=>new V(-Math.sin(yaw(n)),0,-Math.cos(yaw(n))), rt=n=>new V(Math.cos(yaw(n)),0,-Math.sin(yaw(n))), at=(n,f,r,y)=>new V(n.x,(n.g.position.y||0)+y,n.z).addScaledVector(fw(n),f).addScaledVector(rt(n),r);
  const beat=(n,k,T,w)=>{ const b=Math.floor(w/T); if(n[k]===b) return false; n[k]=b; return true; };   // once every T seconds
  // both hands on a long handle that goes to and fro on the floor
  function longTool(n,w,g,sp,am,push){ const q=Math.sin(w*sp), r=push?hq(.5+q*.14,0,0):hq(.44,-q*am,0), top=hv(0,.27,0).applyQuaternion(r), x=.05+(push?0:q*.05), y=.96, z=-.42-(push?.09*q:0); handTo(n,1,{p:[x,y,z],n:[-1,0,0],g:[-.25,-.25,-1],sh:'grip',grip:true}); handTo(n,0,{p:[-(x+top.x),y+top.y,z+top.z],n:[-.85,0,.4],g:[-.6,.1,-1],sh:'grip',grip:true}); handHold(n,1,g,hv(0,.05,0),r); }
  Object.assign(NHAND_ACT,{
    broom:(n,w)=>longTool(n,w,kit(n,'broom'),2.1,.34), mop:(n,w)=>longTool(n,w,kit(n,'mop'),1.7,.42), brush:(n,w)=>longTool(n,w,kit(n,'brush'),3.4,0,true),
    // a cloth over a table, a shelf, a pane: at the height of the thing (n.wh)
    wipe:(n,w)=>{ const h=n.wh||.95, a=w*2.6, up=h>1.15, lo=h<.7, p=up?at(n,.4,.06+.17*Math.cos(a),h+.11*Math.sin(a)):at(n,(lo?.44:.47)+.07*Math.sin(a),.05+.16*Math.cos(a),h+.02); handTo(n,1,{at:p,n:up?[0,0,-1]:[0,-1,0],g:up?[-.1,1,-.15]:[-.25,-.1,-1],sh:'flat'}); handHold(n,1,kit(n,'cloth'),hv(0,.012,0),up?hq(-Math.PI/2,0,0):hq(0,.2*Math.sin(a),0)); if(up) handTo(n,0,{p:[.14,1.0,-.26],n:[-.3,-.2,-1],g:[-.2,.4,-1],sh:'soft'}); else handTo(n,0,{at:at(n,.4,-.2,h+.03),n:[0,-1,0],g:[-.2,-.1,-1],sh:'lap'}); },
    dust:(n,w)=>{ const h=Math.max(.9,n.wh||1.3), q=Math.sin(w*2.1), f=Math.sin(w*7)*.5+.5; handTo(n,1,{at:at(n,.36,.1+q*.12,h-.1+f*.03),n:[-1,0,0],g:[-.1,.25,-1],sh:'grip',grip:true}); handHold(n,1,kit(n,'duster'),hv(0,.12,0),hq(-1.45-f*.35,q*.35,0)); handHip(n,0); },
    // from the bowl a pinch, and out it goes
    feed:(n,w)=>{ const T=2.4, f=(w/T)%1, low=n.task==='餵雨林缸的蛙', u=sm(f,.4,.58)-sm(f,.78,.98), vial=low; handTo(n,0,{p:[.05,1.06,-.3],n:[-.2,.95,0],g:[-.5,.1,-.85],sh:'cup'}); handHold(n,0,kit(n,vial?'vial':'bowl'),hv(0,vial?-.03:-.045,0),HQ0); const p=low?[.03+.05*u,1.13+.2*u,-.3-.12*u]:[.0+.2*u,1.12+.14*u,-.3-.2*u]; handTo(n,1,{p,n:[-.35,-.8+.9*u,0],g:[-.35+.4*u,-.35+.3*u,-.9],sh:u>.55?'open':'pinch',quick:f>.4&&f<.6}); if(f>.5&&beat(n,'_fb',T,w)&&seen(n)){ const o=palmPos(n,new V()), d=fw(n), s=rt(n), k=low?4:9; for(let i=0;i<k;i++) toss(o,{x:d.x*(low?.25:1.2+Math.random()*.6)+s.x*(Math.random()-.5)*.8,y:low?-.1:.9+Math.random()*.5,z:d.z*(low?.25:1.2+Math.random()*.6)+s.z*(Math.random()-.5)*.8},low?0x2a2420:[0xcaa76a,0x5a4632,0xe0c890][i%3],low?.0022:.007,low?.6:6,low?.6:.8); } },
    spray:(n,w)=>{ const T=.85, f=(w/T)%1, q=Math.sin(w*.7); handTo(n,1,{at:at(n,.44,.08+.16*q,(n.wh||1.25)+.03),n:[-1,0,0],g:[-.1,.05,-1],sh:f<.35?'fist':'grip',grip:true}); handHold(n,1,kit(n,'spray'),hv(0,-.02,0),hq(-.05,-q*.2,0)); handTo(n,0,{p:[.13,1.0,-.27],n:[-.5,-.2,-.6],g:[-.4,.1,-1],sh:'soft'}); if(beat(n,'_sb',T,w)&&seen(n)){ const o=at(n,.56,.08+.16*q,(n.wh||1.25)+.08), d=fw(n), s=rt(n); for(let i=0;i<8;i++) toss(o,{x:d.x*.8+s.x*(Math.random()-.5)*.6,y:.1+(Math.random()-.4)*.45,z:d.z*.8+s.z*(Math.random()-.5)*.6},0xf4fbfc,.0035,.9,.5,1); } },
    // the can, for those who do not carry one of their own
    pour:(n,w)=>{ const q=Math.sin(w*.55); const u=n.wh?Math.max(0,n.wh-.95):0; handTo(n,1,{p:[.13,1.04+u+.015*Math.sin(w*1.4),-.4],n:[-.25,-1,0],g:[-.95,0,-.25],sh:'grip',grip:true}); handTo(n,0,{p:[.02,.97+u,-.33],n:[-.8,.3,-.4],g:[-.3,-.1,-1],sh:'cup'}); handHold(n,1,kit(n,'can'),hv(0,.165,0),hq(-.38,q*.2,0)); drip(n,w); },
    snip:(n,w)=>{ const c=Math.max(0,Math.sin(w*4.4)), h=n.wh||1.12; handTo(n,0,{at:at(n,.42,-.06,h+.06),n:[-.8,-.3,.2],g:[-.4,.2,-.9],sh:'pinch'}); handTo(n,1,{at:at(n,.36,.04,h),n:[-.9,.1,0],g:[-.35,.35,-.85],sh:c>.5?'fist':'grip',grip:true}); handHold(n,1,kit(n,'shears'),hv(0,0,0),hq(1.25,.3,0)); },
    // the long net over the water; the bamboo pole up into the gutter
    net:(n,w)=>{ const q=Math.sin(w*.8), d=Math.sin(w*1.6), r=hq(1.02+.07*d,-q*.45,0), top=hv(0,.34,0).applyQuaternion(r), y=1.0+.03*d; handTo(n,1,{p:[.06+.06*q,y,-.4],n:[-1,0,0],g:[-.25,-.25,-1],sh:'grip',grip:true}); handTo(n,0,{p:[-(.06+.06*q+top.x)+.02,y+top.y,-.4+top.z],n:[-.7,-.5,.3],g:[-.5,.0,-1],sh:'grip',grip:true}); handHold(n,1,kit(n,'net'),hv(0,0,0),r); },
    reach:(n,w)=>{ const q=Math.sin(w*1.8), r=hq(-.2,0,q*.1), top=hv(0,.34,0).applyQuaternion(r); handTo(n,0,{p:[-.02,1.0,-.27],n:[-1,0,0],g:[-.2,0,-1],sh:'grip',grip:true}); handTo(n,1,{p:[.02+top.x,1.0+top.y,-.27+top.z],n:[-1,0,0],g:[-.2,.1,-1],sh:'grip',grip:true}); handHold(n,0,kit(n,'pole'),hv(0,0,0),r); },
    // counting: a look, a tick on the list
    check:(n,w)=>{ const f=(w*.16+(n.ioff||0))%1, u=sm(f,.45,.52)-sm(f,.9,.97); handTo(n,0,{p:[.05,1.1,-.31],n:[-.1,.8,.55],g:[-.5,.3,-.8],sh:'under'}); handHold(n,0,kit(n,'clip'),hv(-.03,-.05,.02),hq(-1.0,.1,0)); handTo(n,1,u>.3?{p:[.01+.03*Math.sin(w*2.2)+.004*Math.sin(w*13),1.165,-.36],n:[-.7,-.65,.1],g:[-.3,-.3,-.9],sh:'pinch'}:{p:[.17+.03*Math.sin(w*1.3),1.24,-.42],n:[-.8,-.3,-.2],g:[-.1,.25,-1],sh:'point'}); if(u>.3) handHold(n,1,kit(n,'pen'),hv(0,-.03,0),hq(-.5,0,-.35)); },
    touch:(n,w)=>{ const h=n.wh||1.3, q=Math.sin(w*1.1); handTo(n,1,{at:at(n,.42,.08+.05*q,h+.05*Math.sin(w*.7)),n:[-.3,-.2,-1],g:[-.2,.8,-.6],sh:'soft'}); handTo(n,0,{at:at(n,.38,-.12,Math.max(.9,h-.2)),n:[-.4,-.2,-.9],g:[-.1,.7,-.7],sh:'cup'}); },
    dig:(n,w)=>{ const f=(w*.75)%1, d=Math.sin(f*Math.PI*2), h=n.wh||.12; handTo(n,1,{at:at(n,.42+.05*d,.07,h+.1+.05*Math.max(0,d)),n:[-.85,-.4,0],g:[-.2,-.75,-.6],sh:'grip',grip:true}); handHold(n,1,kit(n,'trowel'),hv(0,.03,0),hq(.75-.4*d,0,0)); handTo(n,0,{at:at(n,.42,-.13,h+.03+.03*Math.max(0,-d)),n:[-.4,-.85,0],g:[-.3,-.5,-.8],sh:'cup'}); },
    // a blade drawn along the stone
    whet:(n,w)=>{ const q=Math.sin(w*3.2), h=n.wh||.92, p=at(n,.44+.055*q,.02,h+.05); const s=kit(n,'stone'); handTo(n,1,{at:p,n:[-.25,-.95,0],g:[-.5,-.15,-.85],sh:'grip',grip:true}); handTo(n,0,{at:at(n,.5+.055*q,-.02,h+.06),n:[0,-1,0],g:[-.6,-.1,-.8],sh:'soft'}); handHold(n,1,kit(n,'blade'),hv(0,0,.07),hq(.06,.55,.12)); if(s.parent!==n.g) n.g.add(s); s.position.set(0,h-.005,-.46); s.rotation.set(0,0,0); },
    // turning the leaf over the coals: lifted in both hands, let fall
    toss:(n,w)=>{ const T=3.2, f=(w/T)%1, u=sm(f,.15,.45)-sm(f,.62,.8), h=n.wh||.78; for(const i of [0,1]){ const e=i?1:-1; handTo(n,i,{at:at(n,.5-.05*u,e*(.13-.05*u),h+.02+.24*u),n:[-.6,f<.55?.75:-.5,0],g:[-.35,-.35+.2*u,-.9],sh:f<.55?'cup':'open'}); } if(f>.6&&beat(n,'_tb',T,w)&&seen(n)) for(let i=0;i<16;i++) toss(at(n,.46+Math.random()*.08,(Math.random()-.5)*.2,h+.24),{x:(Math.random()-.5)*.12,y:.1,z:(Math.random()-.5)*.12},[0x2f3a22,0x3f4a28,0x4a3a22][i%3],.006,3,.42); },
    pat:(n,w)=>{ const f=(w*1.5)%1, u=f<.5?sm(f,0,.4):1-sm(f,.5,.62), h=n.wh||.24; handTo(n,1,{at:at(n,.46,.08,h+.03+.26*u),n:[0,-1,0],g:[-.2,-.25+.3*u,-1],sh:'flat',quick:f>.48&&f<.7}); handTo(n,0,{at:at(n,.42,-.16,h+.02),n:[0,-1,0],g:[-.1,-.2,-1],sh:'lap'}); } });
  // 製茶室 (18la-guoshui.js, __VAC): leaf by the scoop into the bag on the scales; the bag into the machine, the lid down, out again; packets into the tins
  Object.assign(NHAND_ACT,{
    pack:(n,w)=>{ const T=3.4, f=(w/T)%1, u=sm(f,.22,.46)-sm(f,.76,.98), dip=f<.22?Math.sin(f/.22*Math.PI):0, up=Math.sin(Math.PI*Math.min(1,u)), p=at(n,.44,.22-.27*u,.9+.2*u+.05*up*(1-u)-.03*dip); handTo(n,1,{at:p,n:[-.5,-.8,0],g:[-.45,-.15,-.9],sh:'grip',grip:true}); handHold(n,1,kit(n,'scoop'),hv(0,-.01,-.02),hq(-.1-.75*sm(f,.48,.6)*u,.5*u,.0)); handTo(n,0,{at:at(n,.42,-.19,.93),n:[.9,-.1,-.1],g:[.15,-.1,-1],sh:'cup'}); if(f>.5&&f<.74&&beat(n,'_pb',.12,w)&&seen(n)) for(let i=0;i<4;i++) toss(at(n,.49+Math.random()*.02,-.09+(Math.random()-.5)*.03,1.07),{x:0,y:-.1,z:0},[0x2e2d1c,0x3d3921,0x4c4529][i%3],.0045,4,.2); },
    press:(n,w)=>{ const k=window.__VAC?__VAC.k:1, put=k<.2||k>.92, dn=sm(k,.2,.32)-sm(k,.84,.92); if(put){ const a=k<.2?sm(k,0,.1)-sm(k,.14,.2):sm(k,.92,.96); for(const i of [0,1]){ const e=i?1:-1; handTo(n,i,{at:at(n,.36+.14*a,e*.07,1.06-.17*a),n:[-.8,-.5,0],g:[-.15,-.4,-.9],sh:'cup'}); } return; } handTo(n,1,{at:at(n,.58-.22*dn,.05,1.2-.2*dn),n:[0,-1,0],g:[-.1,-.1,-1],sh:dn>.98?'flat':'grip',grip:dn<.98}); if(dn>.98&&k<.5) handTo(n,0,{at:at(n,.36,-.07,1.0),n:[0,-1,0],g:[.1,-.1,-1],sh:'flat'}); else handHip(n,0); },
    tinup:(n,w)=>{ const f=(w/2.8)%1, u=sm(f,.15,.45)-sm(f,.65,.95); handTo(n,0,{at:at(n,.42,.0,.88),n:[.9,-.1,0],g:[.1,-.1,-1],sh:'cup'}); handTo(n,1,{at:at(n,.42,-.16+.24*u,.87+.13*Math.sin(Math.PI*u)+.1*u),n:[-.4,-.9,0],g:[-.2,-.5,-.85],sh:f>.1&&f<.6?'pinch':'open'}); } });
  const water0=NHAND_ACT.water; NHAND_ACT.water=(n,w,o)=>{ water0(n,w,o); if(n.toolKind!=='can') return; drip(n,w); };
  function drip(n,w){ if(!beat(n,'_wb',.09,w)||!seen(n)) return; const d=fw(n), s=rt(n), q=Math.sin(w*.55); toss(at(n,n.wh?.6:.74,.12-q*.1,Math.max(.93,n.wh||0)),{x:d.x*.55+s.x*(Math.random()-.5)*.2,y:.05,z:d.z*.55+s.z*(Math.random()-.5)*.2},0xcfe6ee,.005,7,.5); }
  const LOW={dig:1,pat:1}, ACTS=['broom','mop','brush','wipe','dust','feed','spray','pour','snip','net','reach','check','touch','dig','whet','toss','pat','pack','press','tinup'], ACT=new Set(ACTS); for(const a of ACTS) if(!['check','touch','feed'].includes(a)) D_WORK.add(a);
  window.__chorePose=(n,o)=>{ const a=n.act, w=performance.now()/1000, h=n.wh; if(!ACT.has(a)) return false; if(n.fp) npcFace(n,n.fp);
    if(a==='broom'||a==='mop'||a==='brush'){ o.lean=.18+(a==='brush'?.1+.05*Math.sin(w*3.4):0); o.headX=.25; o.turn=a==='brush'?0:Math.sin(w*(a==='mop'?1.7:2.1)-.5)*.24; }
    else if(LOW[a]||(h!=null&&h<.7)){ const k=h==null||h<.45?1:(.7-h)/.25; o.y=-.18-.32*k; o.lean=.32+.28*k; o.headX=.2; }
    else if(a==='reach'){ o.lean=-.05; o.headX=-.45; o.turn=.08*Math.sin(w*1.8); }
    else if(a==='wipe'||a==='touch'||a==='snip'||a==='dust'||a==='spray'){ const q=(h||1.1)-1.1; o.lean=q>0?.05:.05-q*.9; o.headX=Math.max(-.4,Math.min(.35,-q*.8)); o.turn=a==='wipe'?.08*Math.sin(w*2.6):0; }
    else if(a==='toss'){ o.lean=.3; o.headX=.25; } else if(a==='whet'){ o.lean=.2+.03*Math.sin(w*3.2); o.headX=.3; } else if(a==='check'){ const f=(w*.16+(n.ioff||0))%1; o.headX=f>.48&&f<.93?.38:0; o.turn=f<.45?.25*Math.sin(w*.9):0; o.lean=.03; } else if(a==='net'){ o.lean=.24; o.headX=.25; o.turn=.2*Math.sin(w*.8); } else if(a==='feed'){ o.lean=.08; o.headX=.2; } else { o.lean=.12; o.headX=.28; }
    return true; };
  // sweeping, watering and cutting with what each of them carries; the others take one from the store
  window.__workAct=(n,a)=>a==='sweep'&&n.toolKind!=='broom'?'broom':a==='dust'&&n.toolKind==='duster'?'sweep':a==='water'&&n.toolKind!=='can'?'pour':a;

  // ------------------------------------------------------------ things carried from place to place
  const PROP={
    crate:h=>{ for(const y of [-.06,.03]) for(const z of [-.13,.13]) bx(h,.4,.06,.012,WOOD(),0,y,z); for(const y of [-.06,.03]) for(const x of [-.2,.2]) bx(h,.012,.06,.27,WOOD(),x,y,0); bx(h,.4,.012,.27,DARK(),0,-.095,0); const L=[0x5f9446,0xd98a3a,0xe8e2cc,0x7a9c4a,0xb5533a]; for(let i=0;i<12;i++){ const s=new THREE.Mesh(new THREE.SphereGeometry(.05,9,7),mt(L[i%5],.8)); s.position.set(-.14+(i%4)*.09,.02+(i%2)*.015,-.08+Math.floor(i/4)*.08); s.scale.set(1,.8+(i%3)*.2,1); h.add(s); } },
    sack:h=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(.2,14,10),mt(0xd9c9a2,.95)); s.scale.set(1.15,.62,.8); h.add(s); cyl(h,.035,.06,.07,mt(0xcdbb90,.95),.24,.01,0,0,-Math.PI/2); bx(h,.13,.004,.09,mt(0xa2442e,.9),0,.123,0); },
    bag:h=>{ const s=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),mt(0x3f5d52,.35)); s.scale.set(1,1.05,.9); s.position.y=-.06; h.add(s); cyl(h,.022,.06,.08,mt(0x3f5d52,.35),0,.14,0); },
    leaves:h=>{ cyl(h,.27,.25,.03,mt(0xb9924e,.85),0,-.02,0,0,0,26); for(let i=0;i<46;i++){ const a=i*2.4, r=.24*Math.sqrt(i/46), s=new THREE.Mesh(new THREE.SphereGeometry(.03,5,4),mt([0x5f8a3c,0x74a048,0x4d7733][i%3],.8)); s.scale.set(1.2,.3,.45); s.position.set(Math.cos(a)*r,.008+(i%4)*.006,Math.sin(a)*r); s.rotation.set(.2*(i%3-1),a*1.7,.2*(i%2)); h.add(s); } },
    greens:h=>{ cyl(h,.2,.17,.05,mt(0xb9924e,.85),0,-.01,0,0,0,22); for(let i=0;i<22;i++){ const a=i*2.4, r=.15*Math.sqrt(i/22), s=new THREE.Mesh(new THREE.SphereGeometry(.05,6,4),mt([0x4f8f3a,0x6aa848,0x8fbf60][i%3],.8)); s.scale.set(1.3,.22,.4); s.position.set(Math.cos(a)*r,.022+(i%4)*.007,Math.sin(a)*r); s.rotation.set(.25*(i%3-1),a*1.7,0); h.add(s); } },
    tins:h=>{ bx(h,.4,.014,.2,WOOD(),0,-.03,0); for(const z of [-.1,.1]) bx(h,.4,.03,.01,DARK(),0,-.015,z); for(const x of [-.2,.2]) bx(h,.01,.03,.2,DARK(),x,-.015,0); for(let i=0;i<3;i++){ const g=window.__teaTin(i); g.position.set(-.12+i*.12,-.022,0); g.rotation.y=Math.PI; h.add(g); } },
    dishes:h=>{ for(let i=0;i<6;i++) cyl(h,.095,.05,.02,mt(i%2?0xf0ece2:0xdfe5dc,.3),-.05,-.03+i*.017,0,0,0,20); for(let i=0;i<3;i++) cyl(h,.055,.03,.045,mt(0xf0ece2,.3),.12,-.015+i*.022,.02,0,0,16); } };
  // made for whoever carries it, the first time
  const propFor=(n,k)=>{ if(n.propG&&!n.propG[k]&&PROP[k]){ const h=new THREE.Group(); PROP[k](h); h.traverse(o=>{ o.raycast=()=>{}; if(o.isMesh) o.castShadow=true; }); h.visible=false; n.propRoot.add(h); n.propG[k]=h; } return k; };
  const haul=(T,key)=>n=>{ const p=s=>typeof s==='function'?s():s, A=p(T.from), B=p(T.to); n.hauling=key; n.prop=null; const stop=k=>k.task!==key;
    npcGo(n,A,k=>{ if(A.f) npcFace(k,A.f); k.act='load'; k.busyUntil=Date.now()+3200; k.next=()=>{ if(stop(k)) return; k.prop=propFor(k,T.haul); npcGo(k,B,q=>{ if(B.f) npcFace(q,B.f); q.prop=null; q.act='unload'; q.busyUntil=Date.now()+2800; }); }; }); return true; };

  // ------------------------------------------------------------ the parrots' stand in the second court
  const FEEDER={x:21.9,z:8.72,y:1.34,at:{x:21.9,z:9.5}};
  { const g=new THREE.Group(); g.position.set(FEEDER.x,0,FEEDER.z); const w=WOOD(), d=DARK(); cyl(g,.032,.04,FEEDER.y,w,0,FEEDER.y/2,0); for(const a of [0,1,2,3]) { const b=bx(g,.3,.035,.05,d,Math.cos(a*Math.PI/2)*.14,.03,Math.sin(a*Math.PI/2)*.14); b.rotation.y=-a*Math.PI/2; } cyl(g,.02,.02,1.1,w,0,FEEDER.y,0,0,Math.PI/2); for(const s of [-1,1]){ const b=new THREE.Mesh(new THREE.SphereGeometry(.07,16,7,0,Math.PI*2,Math.PI/2,Math.PI/2),STEEL()); b.material.side=THREE.DoubleSide; b.position.set(s*.13,FEEDER.y+.02,.1); g.add(b); bx(g,.012,.012,.12,d,s*.13,FEEDER.y-.004,.05); for(let i=0;i<9;i++){ const k=new THREE.Mesh(new THREE.SphereGeometry(.011,6,4),mt([0x5a4632,0xe0a040,0xc8683a][i%3],.8)); k.position.set(s*.13+Math.cos(i*2.4)*.035*Math.sqrt(i/9),FEEDER.y+.008,.1+Math.sin(i*2.4)*.035*Math.sqrt(i/9)); g.add(k); } }
    g.traverse(o=>{ if(o.isMesh){ o.castShadow=true; o.receiveShadow=true; o.userData={type:'vgfeeder',aim:()=>window.__macawAim?.()||''}; pickables.push(o); } }); scene.add(g); OB(FEEDER.x-.16,FEEDER.x+.16,FEEDER.z-.16,FEEDER.z+.16); window.__MACAWS?.stand?.([-.27,.27].map(s=>({x:FEEDER.x+s,y:FEEDER.y+.02,z:FEEDER.z,cup:-Math.sign(s)}))); }

  // ------------------------------------------------------------ every job: where, and how
  const D=30000, L1=45000, L2=60000, T=(spots,act,dur=D,o={})=>Object.assign({spots,act,dur},o), garden=re=>()=>NP.gardenRound.filter(s=>s.act===re||s.k===re).map(s=>({x:s.p.x,z:s.p.z,f:s.f}));
  const LEAF=[Q(20.6,9.8),Q(17.2,9.9),Q(19.6,12.6),Q(19.6,6.4),Q(23.2,9.8),Q(19.8,13.9)], SINK=()=>({x:NP.sink.x,z:NP.sink.z,f:{x:47,z:NP.sink.z}}), CUT=()=>({x:COOK.at('cut').x,z:COOK.at('cut').z,f:COOK.at('cut').f}), WOK=(h,act)=>()=>({x:COOK.at('wok').x,z:COOK.at('wok').z,f:{x:47,z:COOK.at('wok').z},h,act}), POT=()=>({x:COOK.at('pot').x,z:COOK.at('pot').z,f:COOK.at('pot').f});
  const FRIDGE=Q(45.0,2.9,45.0,4.2), POOLAT=[Q(17.0,10.1,16.6,13.2),Q(19.35,12.5,17.4,12.9)], TANK=Q(-6.3,19.5,-7.4,19.5,1.2), GATE=Q(51.2,12.4,53.4,11);
  const ROW=()=>{ const R=window.__TEAROW; return Q(R.x+.42,R.z,R.x-1,R.z,1.0); };   // the row of tins in the 茶室 that 阿翔 fills up
  const J={
    // 許總管
    查客房和起居廳:T(both(floor('W2Ea',2),floor('W2Eb',3)),'check'), 打掃帳房和上擺鐘發條:T(both(floor('W2Wb',4),[Q(19.6,22.9,19.6,24,1.8,'touch')]),'sweep'), 點儲物間備品:T(side('H-kstore',4),'check'), 查廁所浴室備品:T(both(()=>[Q(37.9,21.4,37.9,23,.95),Q(40.8,21.4,40.8,23,.95),Q(39.2,22.4,39.2,23.6,.95)],side('W1Wc',2)),'check'),
    檢查電影院音響:T([Q(16.1,17.6,17,17.3,1.5,'touch'),Q(16.1,22.2,17,22.6,1.5,'touch'),Q(15.0,21.2,14.6,23.6,0,'check')],'check'), 檢查教室投影:T([Q(24.0,20.0,24.6,23.5),Q(23.4,22.6,24.6,22.4,.95,'touch')],'check'),
    過廳和南廳迎客:T([Q(31.4,9.9,40,9.9),Q(28.8,10.4,34,9.9),Q(8.6,9.6,20,9.8)],'idle',60000), 到大門點收包裹:T([GATE,Q(50.2,12.0,52.6,13)],'check',L1), 查藥櫃和茶葉:T([Q(8.9,6.2,7.2,5.0),Q(10.4,-2.7,11.3,-3.3),Q(-6.45,22.1,-7.4,22.1)],'check',L1),
    到灶腳點貨:T([Q(43.4,2.9,44.4,4),FRIDGE,Q(42.7,2.6,42.6,4)],'check'), 傍晚巡房:T(both(floor('W2Eb',1),floor('H-gt',1),floor('H-nt',1),floor('H-zt',1),[Q(39.2,9.8),Q(20,9.8),Q(0,9.8)]),'idle',9000),
    // 小穎
    擦過廳桌椅和玻璃櫃:T(()=>[Q(33.1,7.0,34.1,7.0,0.79),Q(26.3,13.6,25.3,13.6,0.95),Q(33.1,14.2,34.1,14.2,1.05),Q(27.1,5.4,27.1,4.4,0.89),Q(29.7,14.8,30.7,14.8,0.79),Q(31.7,11.4,31.7,12.4,0.48),Q(27.1,10.6,27.1,11.6,1.01),Q(29.9,6.6,30.9,6.6,0.55),Q(28.5,13.0,27.5,13.0,0.76)],'wipe',25000), 補甜點櫃:T([Q(26.4,12.5,28,12.5),Q(26.4,13.3,28,13.3)],'load',20000), 擦洗茶具:T([Q(-6.3,18.0,-7.4,18.0)],'wash',L2), 雨林缸噴水擦玻璃:T([Object.assign({},TANK,{act:'spray'}),Q(-6.3,19.9,-7.4,19.9,1.15),Q(-6.3,19.1,-7.4,19.1,1.15)],'wipe',D),
    焙茶:T([Q(10.65,3.45,11.4,3.45,.8)],'toss',L2), 整理普洱和老茶:T([Q(-6.45,22.1,-7.4,22.1,1.2,'dust'),Q(-6.3,19.3,-7.4,19.2,.95,'touch')],'dust',L1), 排和室茶席:T(both([Q(5.6,16.4,4.6,16.4,.45)],floor('NR',2)),'wipe',D), 洗杯子收吧台:T([Q(26.4,12.0,25,12.0,.95,'wash'),Q(26.4,13.2,28,13.2)],'wipe',L1), 開吧台磨豆:T([Q(26.4,12.0,25,12.0,1.0,'mill'),Q(26.4,13.0,28,13.0)],'wipe',D),
    // 貞姨
    擦供桌和佛具:T([Q(-11.67,8.9,-13.4,8.9),Q(-11.67,10.7,-13.4,10.7),Q(-9.95,9.8,-11.5,9.8)],'wipe',D), 打掃孝親房:T(both(floor('W2Ec',4),()=>[Q(24.1,0.5,24.1,1.5,0.58),Q(24.9,2.6,24.9,3.6,0.53),Q(24.6,-2.7,25.6,-2.7,0.57)]),'sweep'), 打掃起居廳:T(both(floor('W2Eb',5)),'sweep'), 擦南廳照片和匾額:T([Q(7.4,5.9,7.4,4.6,1.72),Q(10.0,5.4,10,4.6,1.72),Q(10.0,14.1,10,15,1.72),Q(6.4,7.7,5.7,7.7,1.75)],'dust',D),
    挑菜:T([Q(43.55,-.9,44.4,-.9)],'prep',L2,{hold:'greens'}), 剝豆挑菜:T([Q(43.55,.3,44.4,.3)],'prep',L2,{hold:'greens'}), 打掃書僮房和儲物間:T(both(floor('H-kids',3),floor('H-kstore',2)),'sweep'), 打掃頭家書房:T(both(floor('H-dfE',3),()=>[Q(-10.2,2.1,-9.2,2.1,0.75),Q(-11.8,3.7,-11.8,4.7,0.84),Q(-9.6,4.1,-9.6,5.1,0.91)]),'sweep'), 拍禪堂蒲團:T(side('H-dfW',8,.45),'pat',20000),
    收飯廳碗盤擦桌:T(DINEAT,'wipe',20000,{h:.8}), 補蒲團:{bed:true,pose:'mend'}, 關大門和檢查門窗:T([Q(51.8,9.8,54,9.8,1.2),Q(45.2,9.8,47,9.8,1.2),Q(33.6,9.8,30,9.8,1.2),Q(14.4,9.8,12,9.8,1.2)],'touch',15000),
    // 來哥
    掃二進落葉:T(LEAF,'sweep'), 餵鸚鵡和清鳥糞:T([Q(FEEDER.at.x,FEEDER.at.z,FEEDER.x,FEEDER.z),Q(21.5,9.75,21.5,8.6,0,'brush')],'feed',D,{parrots:true}), 修盆景:T(garden('penjing'),'prune',D), 顧菩提樹和掃落葉:T([Q(1.8,12.6,3,12.6,1.0,'water'),Q(3.0,14.2),Q(-1.5,12.4),Q(1.2,10.4),Q(4.9,12.8)],'sweep',D),
    室內盆栽澆水:T(by([-3,23.2],[33.06,11.32],[13.38,7.75],[13.38,14.42],[6.2,7.95]),'pour',20000), 撈池子落葉清濾材:T(POOLAT,'net',L1), 割草修邊:T([Q(20.3,10.6,21.6,11.5,.12),Q(17.4,9.4,17.4,8.3,.12),Q(22.6,9.3,22.8,8.2,.12),Q(19.3,5.6,18.2,5.6,.12)],'dig',D),
    修大樹和採果:T([Q(19.4,9.2,18,8.1,1.22,'snip'),Q(20.8,9.4,21.9,7.4),Q(21.9,10.2,23.2,11.2)],'reach',D), 堆肥:T([Q(25.6,27.4,26.4,26.6,.12)],'dig',L2), 餵錦鯉和鸚鵡:T([POOLAT[0],Q(FEEDER.at.x,FEEDER.at.z,FEEDER.x,FEEDER.z)],'feed',D,{parrots:true,koi:true}), 盆景澆水:T(garden('penjing'),'water',20000), 換瓶花的水:T(by([-13.42,11.3,1.35],[-6.33,15.7,1.28],[-13.42,8.3,1.35]),'pour',D), 磨剪刀理工具:T([Q(29.6,2.0,31,2.0,.92)],'whet',L2), 查池水和馬達:T(POOLAT,'check',L1),
    // 阿翔
    刷洗前埕石板:T(floor('FRONT',8),'brush',D), 打掃電影院補爆米花:T(both(floor('W2Wa',4),[Q(18.2,18.7,17.2,18.7,.95,'load')]),'sweep'), 搬茶菁攤萎凋架:{haul:'leaves',from:Q(9.7,5.4,9.7,6.6),to:Q(9.2,2.7,8.0,2.7)}, 包裝茶葉:{run:n=>{ const V=window.__VAC, i=n.pk=((n.pk??-1)+1)%5, a=['pack','press','pack','press','tinup'][i], p=V.at[a==='tinup'?'tin':a]; leaveSpot(n); npcGo(n,{x:p.x,z:p.z},k=>{ const f={x:V.fx,z:p.z}; npcFace(k,f); k.fp=f; k.wh=null; k.act=a; k.busyUntil=Date.now()+(a==='press'?V.T*1000+400:a==='pack'?15000:11000); }); return true; }}, 送茶罐到茶室:Object.assign(T(()=>[ROW()],'touch',20000),{first:{haul:'tins',from:()=>Object.assign({f:{x:__VAC.fx,z:__VAC.at.tin.z}},__VAC.at.tin),to:()=>ROW()}}), 清屋簷落葉和水溝:T([Q(36.2,5.6,36.2,4),Q(43.6,5.6,43.6,4),Q(43.6,14,43.6,15.6),Q(36.2,14,36.2,15.6),Q(20,5.6,20,4)],'reach',D), 修門上油:T([Q(9.25,3.7,9.6,4.4,1.1),Q(45.2,9.0,46.2,8.6,1.1)],'touch',L2), 清壁爐灰補柴:T([Q(26.9,6.85,25.6,6.85,.2)],'dig',D), 搬米搬菜進灶腳:{haul:['sack','crate'],from:Q(51.0,11.2,53,11),to:Q(43.6,2.9,44.4,4)},
    倒垃圾做回收拖飯廳:T(floor('W1Eb',5),'mop',25000,{first:{haul:'bag',from:Q(42.6,2.8,42.6,4),to:Q(52.2,11.3,54,11.3)}}), 排教室桌椅拖地:T(both(floor('W2Wc',5),[Q(24.6,18.2,25.9,18.6,.7,'load')]),'mop',D), 清製茶室和機具:T(both(floor('H-store',3),()=>[Q(9.1,.4,8.1,.4,1.24),Q(8.1,-3.8,7.1,-3.8,0.91),Q(10.7,3.8,11.7,3.8,0.82),Q(11.5,-.6,12.5,-.6,0.91)]),'sweep',D),
    // 鴻師
    起灶火:T([()=>({x:NP.stove.x,z:NP.stove.z,f:{x:NP.stove.x,z:-4.4}})],'fire',D), 切備料:T([CUT],'cut',L2), 熬高湯:T([POT],'pot',L2), 洗米煮飯:T([SINK],'wash',L2), 洗石臼:T([()=>({x:KGEAR.mortar.x,z:KGEAR.mortar.z+.75,f:KGEAR.mortar,h:.5})],'wipe',L2), 刷鍋清油煙罩:T([WOK(1.72),WOK(.98),WOK(1.6)],'wipe',D), 點冰箱和乾貨:T([FRIDGE,Q(43.4,2.9,44.4,4)],'check',L1), 做甜點:T([CUT],'noodle',L2), 磨刀:T([()=>Object.assign(CUT(),{h:.92})],'whet',L2), 備料:T([CUT],'cut',L2), 刷灶台拖地:T(both(floor('W1Ec',3),[()=>WOK(.98,'wipe')()]),'mop',25000), 滷明天的料:T([POT],'pot',L2),
    // 阿妮、阿玲、阿睿、阿恩
    '打掃宿舍':T(both(floor('W1Ea',3),floor('W1Wa',3)),'sweep'), 擦洗衣間:T(()=>[Q(30.3,22.9,31.3,22.9,0.8),Q(28.5,15.6,27.5,15.6,0.77),Q(30.3,18.35,31.3,18.35,0.93),Q(27.7,22.4,26.7,22.4,0.91),Q(30.25,17.08,31.3,17.08,0.91),Q(30.2,15.95,31.2,15.95,0.97),Q(28.5,18.0,27.5,18.0,1.19)],'wipe',D), 打掃禪堂:T(floor('H-dfW',5),'sweep'), 打掃頭家臥房和更衣間:T(both(floor('H-dfB',3),floor('H-dfD',2)),'sweep'), 打掃客房:T(both(floor('W2Ea',4),()=>[Q(14.8,0.5,14.8,1.5,0.58),Q(14.0,2.5,14.0,3.5,0.51)]),'sweep'), 掃過廳:T(floor('H-gt',6),'sweep'), 掃南廳:T(floor('H-nt',6),'sweep'), 刷廁所:T(both(WCAT,floor('H-wc2',2)),'brush'), 刷浴室:T(both(floor('W1Wc',4)),'brush'),
    歸書理書櫃:T([Q(-4.6,-3.05,-4.6,-4.6,1.3),Q(6.85,-1.7,8.4,-1.7,1.3),Q(-6.85,2.2,-8.4,2.2,1.3),Q(4.6,-3.05,4.6,-4.6,1.1),Q(-6.85,-2.6,-8.4,-2.6,1.3),Q(-2.6,-3.05,-2.6,-4.6,1.1)],'touch',25000), 擦和室和明間:T(both(side('NR',3,.5),()=>[Q(-1.7,17.9,-2.7,17.9,0.75),Q(0.5,22.7,0.5,23.7,0.91),Q(1.1,15.9,1.1,14.9,1.00),Q(-2.3,22.5,-3.3,22.5,1.31)]),'wipe',25000), 擦教室黑板:T([Q(23.4,22.8,23.6,24,1.5),Q(26.2,22.8,26,24,1.5)],'wipe',D), 餵雨林缸的蛙:T([TANK],'feed',D,{frogs:true}),
    // 貓房開了才用（window.__CATROOM={feed:[…],bowls:[…],litter:[…]}，每個點可以帶 f、h）
    餵貓:T(()=>window.__CATROOM.feed,'feed'), 洗貓碗換水:T(()=>window.__CATROOM.bowls,'wash'), 清貓砂:T(()=>window.__CATROOM.litter,'dig') };
  const WIPEIN=['打掃孝親房','打掃頭家書房','打掃客房','清製茶室和機具'];   // sweeping the floor, and a cloth over the furniture
  for(const k in J){ const t=J[k]; if(!t) continue; if(WIPEIN.includes(k)){ const s=t.spots; t.spots=()=>s().map(p=>p.f&&!p.act?Object.assign({},p,{act:'wipe'}):p); }
    if(t.haul){ const H=Array.isArray(t.haul)?t.haul:[t.haul]; let i=0; t.run=n=>haul({from:t.from,to:t.to,haul:H[i++%H.length]},k)(n); }
    if(t.first){ const go=haul(t.first,k); t.pre=n=>{ const d=taipeiNow().day; if(n.firstDone===k+d) return false; n.firstDone=k+d; return go(n); }; }
    TASKS[k]=t; }
  for(const k of ['顧門','開大門掃門口','顧門收包裹','顧門掃門口','記帳','開帳房看訂單','排明天的班','帳輸進電腦','顧吧台','挑水劈柴','二進澆水','煮早餐','煮午餐','煮晚餐','煮宵夜','洗碗','早上的豆漿']) TASKS[k]={base:true};
  for(const [a,b] of [['喝咖啡','下午茶'],['和孩子視訊','休息'],['洗貓墊','洗衣'],['補浴巾','補毛巾'],['撣學鳩齋書架','撣塵'],['掃茶室','茶室'],['逛園子','散步園子'],['餵錦鯉','餵魚'],['巡院關側門','巡院']]) TASKS[a]=TASKS[b];
  TASKS.餵魚.act='feed'; TASKS.餵魚.koi=true; TASKS.餵魚.spots=POOLAT; TASKS.揀茶.hold='sieve';

  // ------------------------------------------------------------ what is really done now
  const WET={掃院:'掃過廳',掃三進:'掃過廳',掃二進落葉:'室內盆栽澆水',修盆景:'磨剪刀理工具',顧菩提樹和掃落葉:'室內盆栽澆水',二進澆水:'磨剪刀理工具',撈池子落葉清濾材:'磨剪刀理工具',割草修邊:'磨剪刀理工具',修大樹和採果:'磨剪刀理工具',堆肥:'磨剪刀理工具',盆景澆水:'換瓶花的水',石階:'下午茶',刷洗前埕石板:'修門上油',清屋簷落葉和水溝:'修門上油',洗石臼:'切備料',散步:'下午茶',散步園子:'下午茶',逛園子:'下午茶',乘涼:'聊天'};
  // rooms somebody may want to be left alone in: [room, what is done meanwhile]
  const BUSY={打掃客房:['W2Ea','掃過廳'],查客房和起居廳:['W2Ea','巡宅'],打掃電影院補爆米花:['W2Wa','修門上油'],檢查電影院音響:['W2Wa','檢查教室投影'],排和室茶席:['NR','擦洗茶具'],擦和室和明間:['NR','撣塵'],打掃頭家臥房和更衣間:['H-dfB','打掃禪堂'],打掃頭家書房:['H-dfE','擦供桌和佛具'],打掃孝親房:['W2Ec','打掃起居廳'],刷浴室:['W1Wc','掃過廳'],刷廁所:['W1Wb','掃過廳'],打掃宿舍:['W1Wa','擦洗衣間']};
  const CATJOB={餵貓:'掃院',洗貓碗換水:'掃院',清貓砂:'掃地'};
  const FREE={xu:['下午茶','散步園子','聊天'],chun:['下午茶','散步園子','聊天'],yu:['聊天','下午茶','補衣'],shui:['石階','散步','聊天','下午茶'],huo:['下午茶','散步','聊天'],cai:['散步','聊天','下午茶'],li:['聊天','散步園子'],he:['散步園子','聊天'],fu:['散步園子','聊天','溫書'],lai:['散步園子','散步','聊天']};
  const inRoom=id=>{ const B=box4(id), hit=(x,z)=>x>B[0]&&x<B[1]&&z>B[2]&&z<B[3]; if(!B) return false; if(hit(ME.x,ME.z)) return true; if(typeof others!=='undefined') for(const [,o] of others){ const p=o.av&&o.av.g&&o.av.g.position; if(p&&hit(p.x,p.z)) return true; } return false; };
  window.__taskKey=(n,k,m)=>{ if(k==='自己的時間'){ const L=FREE[n.id]||['休息'], d=taipeiNow().day; let h=0; for(const c of n.id+d) h=(h*31+c.charCodeAt(0))%997; k=L[(h+Math.floor(m/30))%L.length]; }
    if(k==='彈琴') k='下午茶';                                             // 18m-music.js calls her to the piano on the days she plays
    if(CATJOB[k]&&!window.__CATROOM) k=CATJOB[k]; if(BUSY[k]&&inRoom(BUSY[k][0])) k=BUSY[k][1]; if(WET[k]&&raining()) k=WET[k]; return k; };
  const REST=/^(休息|午睡|下午茶|喝咖啡|散步|散步園子|逛園子|聊天|石階|乘涼|禮拜|唸經|早課|打坐|補衣|和孩子視訊)$/;
  // things that come up in the middle of a job: tea at the gate, firewood for the next 甜粿, the 甜粿 ready to be fetched
  window.__cutIn=(n,k)=>{ if(REST.test(k)) return false; if(n.id==='cai'){ if(NS.tea.st==='arrived'){ caiTea(n); return true; } if(NS.cake.st===0&&!raining()&&!(n.woodAt>Date.now())){ n.woodAt=Date.now()+5*60000; caiWood(n); return true; } }
    if(n.id==='chun'&&NS.cake.st===3){ chunFetch(n); return true; } return false; };

  // the animals come when they are fed
  ZL_ANIM.push(dt=>{ F++; for(const g of kits) if(g.visible&&g.fr<F-2) g.visible=false;
    let any=false; for(let i=0;i<PN;i++){ const q=PT[i]; if(q.t<=0) continue; q.t-=dt; any=true; q.vy-=q.g*dt; q.x+=q.vx*dt; q.y+=q.vy*dt; q.z+=q.vz*dt; if(q.f){ q.vx*=1-dt*3; q.vz*=1-dt*3; } if(q.y<.02) q.y=.02; const s=q.t>0?q.s*(q.f?.6+1.6*(1-q.t/q.T):1):0; pm.setMatrixAt(i,_mm.makeScale(s,s,s).setPosition(q.x,q.y,q.z)); } if(any) pm.instanceMatrix.needsUpdate=true; if(pm.visible!==any) pm.visible=any;
    let par=false, wc=[false,false]; for(const id in NPC){ const n=NPC[id]; if(n.task==='刷廁所'||n.task==='查廁所浴室備品') for(const i of [0,1]) if(Math.hypot(n.x-(i?39.75:38.65),n.z-21.5)<1) wc[i]=true; if(n.hauling&&n.task!==n.hauling){ n.hauling=null; n.prop=null; } const t=n.task&&TASKS[n.task]; if(!t) continue; if(t.hold&&PROP[t.hold]) propFor(n,t.hold); if(t.parrots) par=true;
      if(t.koi&&n.act==='feed'&&Math.hypot(n.x-POOLAT[0].x,n.z-POOLAT[0].z)<1.2&&!(n.koiAt>performance.now())){ n.koiAt=performance.now()+7000; window.__koiFeed?.(16.6,12.2); } }
    window.__MACAWS?.feed?.(par);
    WC.slides?.forEach((S,i)=>{ if(wc[i]&&S.open<.99){ S.was=S.open; S.open=1; } else if(!wc[i]&&S.was!=null){ S.open=S.was; S.was=null; } }); });   // slides the toilet's door right open to go through
  return {floor,side,cells,J,FEEDER,kit,POOLAT,Q,T,MAKE,PROP,WET,ACT,at,haul,propFor}; })();
// {% endraw %}

// {% raw %}
/* ================= 竹簾：every octagonal and square window gets a fitted bamboo roll blind =================
   Two to a window, one on each face with the bars or lattice between them, alike in every way and moving together.
   Smoked bamboo (煤竹) split fine, five cotton cords, a persimmon-brown (柿渋茶) binding round the edge, cut to the
   window's own outline (the octagon too) and hung in the frame (outer windows on the outside, octagons on the 明間 side),
   seen and worked from both sides. It rolls
   up from the bottom: the roll rides up the window and is as long as the window is wide at that height, and at the top it
   tucks under a short cloth head. Windows that have been walled up (the toilets) are left out. All start rolled up; who lowers or raises one is shared with everyone
   in the house, and the cinema's two (the octagons toward its 明間) come down by themselves while a film plays. */
const BLINDS=[];
function buildBlinds(){ try{
  const slatT=ctex(128,512,(g,w,h)=>{ g.clearRect(0,0,w,h); let s=7; const r=()=>((s=s*16807%2147483647)/2147483647);
      for(let y=0;y<h;y+=8){ const v=(r()-.5)*18; g.fillStyle=`rgb(${128+v|0},${88+v*.7|0},${54+v*.5|0})`; g.fillRect(0,y,w,6); g.fillStyle='rgba(255,230,190,.18)'; g.fillRect(0,y,w,1); g.fillStyle='rgba(30,18,10,.5)'; g.fillRect(0,y+5,w,1);
        if(r()<.25){ g.fillStyle='rgba(40,24,12,.5)'; g.fillRect(r()*w,y+1,2+r()*3,4); } }                       // a node now and then
      g.fillStyle='rgba(222,212,190,.95)'; for(const f of [.1,.3,.5,.7,.9]) g.fillRect(f*w-1,0,2,h); },{color:true});   // the cords
  slatT.wrapS=slatT.wrapT=THREE.RepeatWrapping;
  const bindM=new THREE.MeshStandardMaterial({color:0x7a4a2a,roughness:.85}), rollM=new THREE.MeshStandardMaterial({color:0x4f321d,roughness:.6}), headM=new THREE.MeshStandardMaterial({color:0x6e4226,roughness:.9});
  scene.updateMatrixWorld(true);
  // only the house's own pieces: the township's ground, water and roads are huge and would make every ray slow
  const solids=[], _bs=new THREE.Sphere(), BS=new Map();   /* userData is often shared between pieces, so the spheres live here */ scene.traverse(o=>{ if(!o.isMesh||!o.visible||o.userData.blind) return; const g=o.geometry; if(!g.boundingSphere) g.computeBoundingSphere();
    if(g.type==='PlaneGeometry'&&g.boundingSphere.radius<.5) return;   // a leaf of a potted plant outside a window does not wall it up
    _bs.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
    if(_bs.radius<120&&Math.hypot(_bs.center.x-19,_bs.center.z-10)<_bs.radius+60){ solids.push(o); BS.set(o,o.isInstancedMesh?(o.computeBoundingSphere(),o.boundingSphere.clone().applyMatrix4(o.matrixWorld)):_bs.clone()); } });
  let near=solids;   // per window: only what lies within reach of its rays
  const rc=new THREE.Raycaster(), UP=new THREE.Vector3(0,1,0);
  // of those, only the pieces whose own box (in the world) the short ray can touch are gone through triangle by triangle
  const BX=new Map(), boxOf=o=>{ let b=BX.get(o); if(!b){ if(o.isInstancedMesh) o.computeBoundingBox(); else if(!o.geometry.boundingBox) o.geometry.computeBoundingBox(); BX.set(o,b=(o.isInstancedMesh?o.boundingBox:o.geometry.boundingBox).clone().applyMatrix4(o.matrixWorld).expandByScalar(.01)); } return b; };
  // a merged piece of tens of thousands of triangles (the garden's plants) has them sorted once by the half metre they stand in; a ray then looks at the few round it
  const big=o=>!o.isInstancedMesh&&!Array.isArray(o.material)&&(o.geometry.index||o.geometry.attributes.position).count>4500, CELLS=new Map(), CW=.5, cell=v=>Math.floor(v/CW);
  const cellsOf=o=>{ let C=CELLS.get(o); if(C) return C; CELLS.set(o,C=new Map()); const p=o.geometry.attributes.position, ix=o.geometry.index, n=(ix||p).count, X=new Int32Array(p.count), Z=new Int32Array(p.count), v=new THREE.Vector3();
    for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); X[i]=cell(v.x); Z[i]=cell(v.z); }
    for(let i=0;i+2<n;i+=3){ const a=ix?ix.getX(i):i, b=ix?ix.getX(i+1):i+1, c=ix?ix.getX(i+2):i+2;
      for(let q=Math.min(X[a],X[b],X[c]);q<=Math.max(X[a],X[b],X[c]);q++) for(let r=Math.min(Z[a],Z[b],Z[c]);r<=Math.max(Z[a],Z[b],Z[c]);r++){ const k=q*4096+r; let L=C.get(k); if(!L) C.set(k,L=[]); L.push(a,b,c); } }
    return C; };
  const partOf=o=>{ const C=cellsOf(o), idx=[]; for(let q=cell(_sb.min.x-.01);q<=cell(_sb.max.x+.01);q++) for(let r=cell(_sb.min.z-.01);r<=cell(_sb.max.z+.01);r++){ const L=C.get(q*4096+r); if(L) for(const i of L) idx.push(i); }
    if(!idx.length) return false; const g=new THREE.BufferGeometry(); g.setAttribute('position',o.geometry.attributes.position); g.setIndex(idx); g.boundingSphere=o.geometry.boundingSphere; const m=partOf.m=new THREE.Mesh(g,o.material); m.matrixWorld.copy(o.matrixWorld); return true; };
  const _sb=new THREE.Box3(), _se=new THREE.Vector3(), hits=()=>{ const r=rc.ray; _sb.makeEmpty().expandByPoint(r.origin).expandByPoint(_se.copy(r.origin).addScaledVector(r.direction,rc.far)); return near.some(o=>_sb.intersectsBox(boxOf(o))&&(big(o)?!!partOf(o)&&rc.intersectObject(partOf.m,false).length>0:rc.intersectObject(o,false).length>0)); };
  const oct=r=>[...Array(8)].map((_,k)=>{ const a=Math.PI/8+k*Math.PI/4; return [Math.cos(a)*r,Math.sin(a)*r]; });
  for(const W of WINDOWS){ const P=W.parent; P.updateMatrixWorld(true); const q=P.getWorldQuaternion(new THREE.Quaternion()), ws=P.getWorldScale(new THREE.Vector3());
    let c, u, n, half, H, chord, outline, off, samples=[];
    if(W.k==='oct'){ c=P.localToWorld(new THREE.Vector3(W.x,W.y,W.z)); u=new THREE.Vector3(0,0,1).applyQuaternion(q); n=new THREE.Vector3(1,0,0).applyQuaternion(q); const R=W.r, a=R*Math.cos(Math.PI/8), sd=2*R*Math.sin(Math.PI/8);
      H=2*a; half=a; outline=oct(R); off=.06; chord=t=>{ const at=Math.abs(t); return 2*Math.max(sd/2,at<=sd/2?a:a-(at-sd/2)); };
      for(let k=0;k<8;k++){ const ang=Math.PI/8+k*Math.PI/4; samples.push([Math.cos(ang)*.32,Math.sin(ang)*.32]); } }
    else { c=P.localToWorld(new THREE.Vector3(W.cx,(W.y0+W.y1)/2,W.z)); u=new THREE.Vector3(1,0,0).applyQuaternion(q); n=new THREE.Vector3(0,0,1).applyQuaternion(q); const WW=W.w*Math.abs(ws.x), w=WW-.02; H=(W.y1-W.y0)*Math.abs(ws.y)-.02; half=H/2;
      outline=[[-w/2,-H/2],[w/2,-H/2],[w/2,H/2],[-w/2,H/2]]; off=-.11; chord=()=>w; const bars=Math.max(4,Math.round(W.w/.22));
      for(let i=0;i<bars;i++) samples.push([-WW/2+(i+.5)*WW/bars,0]); }
    // which side holds the roll: a square window's is the inside of the house (toward the building's middle, or failing
    // that the side with a roof over it); an
    // octagon's, in a partition between the 明間 and a 北間/南間, is the 北間/南間 (away from the wing's middle, local x 0).
    // n points there; the slats hang just on that side of the bars or lattice, and look the same from both sides.
    near=solids.filter(o=>{ const b=BS.get(o); return b.center.distanceTo(c)<b.radius+11; });
    if(W.k==='oct'){ if((W.x||0)<0) n.negate(); }
    else if(Math.abs(W.z)>.5){ if(W.z>0) n.negate(); }   // a wall of a whole building: the inside is toward its middle (local z 0)
    else { const roofed=s=>{ rc.set(c.clone().addScaledVector(n,s*2.4),UP); rc.far=9; return hits(); }; if(roofed(-1)&&!roofed(1)) n.negate(); }
    off=W.k==='oct'?.05:.12;
    u=new THREE.Vector3().crossVectors(UP,n).normalize();   // across, so that (across, up, toward the roll's side) is a proper rotation
    // walled up or lined over? look through the opening from both sides
    let blocked=0; for(const [du,dv] of samples){ for(const s of [1,-1]){ const o=c.clone().addScaledVector(u,du).addScaledVector(UP,dv).addScaledVector(n,s*.7);
        rc.set(o,n.clone().multiplyScalar(-s)); rc.far=1.0; if(hits()){ blocked++; break; } } }
    if(blocked>=Math.ceil(samples.length*.6)) continue;
    // two blinds, one on each face of the window, the bars or lattice between them; the same in every way, each with its
    // own roll and head on its own side, and they go up and down together. g: x across, y up, z through the wall.
    const g=new THREE.Group(); g.position.copy(c); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u,UP,n)); scene.add(g);
    const i=BLINDS.length, pk={type:'blind',i,blind:true}, plane=new THREE.Plane(new THREE.Vector3(0,1,0),0), gap=W.k==='oct'?.045:.13;
    const tex=slatT.clone(); tex.needsUpdate=true; tex.repeat.set(1,H/.4);
    const sm=new THREE.MeshStandardMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.32,alphaTest:.5,side:THREE.DoubleSide,roughness:.72,clippingPlanes:[plane]}), bm=bindM.clone(); bm.clippingPlanes=[plane];
    const sh=new THREE.Shape(); outline.forEach(([a,b],k)=>k?sh.lineTo(a,b):sh.moveTo(a,b)); sh.closePath();
    const sg=new THREE.ShapeGeometry(sh), pa=sg.attributes.position, ua=sg.attributes.uv; for(let k=0;k<pa.count;k++) ua.setXY(k,(pa.getX(k)/(2*half)+.5),(pa.getY(k)+half)/H);
    const top=half, tw=chord(top-.001), rolls=[], slatsA=[], cyl=new THREE.CylinderGeometry(1,1,1,18), headG=new THREE.BoxGeometry(tw+.05,.075,.05);
    for(const side of [1,-1]){ const f=new THREE.Group(); f.position.z=side*gap; if(side<0) f.rotation.y=Math.PI; g.add(f);
      const slats=new THREE.Mesh(sg,sm); slats.userData=pk; f.add(slats); pickables.push(slats); slatsA.push(slats);
      for(let k=0;k<outline.length;k++){ const [x0,y0]=outline[k], [x1,y1]=outline[(k+1)%outline.length], L=Math.hypot(x1-x0,y1-y0);
        const e=new THREE.Mesh(new THREE.BoxGeometry(L+.02,.024,.012),bm); e.position.set((x0+x1)/2,(y0+y1)/2,0); e.rotation.z=Math.atan2(y1-y0,x1-x0); e.userData=pk; f.add(e); pickables.push(e); }
      const roll=new THREE.Mesh(cyl,rollM); roll.rotation.z=Math.PI/2; roll.userData=pk; f.add(roll); pickables.push(roll); rolls.push(roll);
      const head=new THREE.Mesh(headG,headM); head.position.set(0,top-.02,.03); head.userData=pk; f.add(head); pickables.push(head); }
    BLINDS.push({g,plane,rolls,slats:slatsA,top,H,chord,k:0,on:0,v:0,id:'',at:0,cine:Math.abs(c.x-(19.6-ZR.wallX))<.3&&c.z>15.6&&c.z<23.6,bath:c.x>41.6&&c.x<46.9&&c.z>15.1&&c.z<23.9});
    ZL_DYN.push(g); }
  solids.length=near.length=0; for(const M of [BS,BX,CELLS]) M.clear();   // or the thousands of pieces merged away later would be kept alive from here
  }catch(e){ console.warn('blinds',e); } }
{ const send=(d,to)=>{ try{ return !!(NET.bcast&&NET.bcast(Object.assign({k:'blind'},d),to)); }catch{ return false; } };
  // the household's round: at getting-up time 貞姨 (east side) and 阿翔 (west side) roll every blind up, at lights-out
  // they let every one down, each window as they reach it on their walk (see 傭人作息; b.off is when, from the start of
  // the round). Someone's own choice holds until the next round.
  // the bathroom's come down before the first of the household bathe (when the plate by its door turns) and stay so until the morning round
  const sched=(i,t)=>{ const b=BLINDS[i], mm=tpMin(t-(b.off||0)), down=asleepAt(mm)?1:0;
    if(b.bath){ const W=(DAY.wf+1425)%1440, now=tpMin(t); if(down||minsSince(now,W)<minsSince(DAY.wake,W)) return {down:1,since:t-minsSince(now,W)*60000}; } return {down,since:t-minsSince(mm,down?DAY.sleep%1440:DAY.wake)*60000}; };
  let lastRound=null, filmAt=0;   // filmAt: when the film now playing started; the cinema's blinds come down then, unless someone has worked them since
  const wantOf=(i,b,t)=>{ const S=sched(i,t); return filmAt&&b.cine&&!(b.v&&b.at>filmAt)?1:b.v&&b.at>S.since?b.on:S.down; };
  let lastT=performance.now(); const wp=new THREE.Vector3();
  ZL_ANIM.push(()=>{ if(!BLINDS.length) return; const now=performance.now(), dt=Math.min(.25,(now-lastT)/1000); lastT=now; const film=!!(window.__cine&&window.__cine.S.p), wall=wallNow(); if(!film) filmAt=0; else if(!filmAt) filmAt=wall;
    if(window.__entered) staffRoutes(); const round=asleepAt(tpMin(wall))?'down':'up'; if(lastRound&&round!==lastRound&&window.__entered) note(NT('blind.npc',round==='up'?0:1),6000); lastRound=round;
    for(const [i,b] of BLINDS.entries()){ const want=wantOf(i,b,wall); if(b.k===want&&b.ok) continue; b.ok=true;
      b.k+=Math.sign(want-b.k)*Math.min(Math.abs(want-b.k),dt*.5);
      const yb=b.top-b.k*b.H, r=.012+.028*(1-b.k), len=Math.max(.02,b.chord(Math.min(b.top-.001,Math.max(-b.top+.001,yb))));
      for(const ro of b.rolls){ ro.position.set(0,yb,.012+r); ro.scale.set(r,len,r); }
      b.g.updateMatrixWorld(true); wp.set(0,yb,0); b.g.localToWorld(wp); b.plane.constant=-wp.y; for(const sl of b.slats) sl.visible=b.k>.005; } });
  window.__blindAct=u=>{ const b=BLINDS[u.i]; if(!b) return; b.on=wantOf(u.i,b,wallNow())?0:1; b.v++; b.id=MY_PID; b.at=wallNow(); b.ok=false; send({o:'set',i:u.i,on:b.on,v:b.v,id:b.id,at:b.at}); toast(NT('blind.msg',b.on?0:1),2000); };
  const snapFor=new Map();
  window.__blindHello=()=>send({o:'hi'});
  window.__blindRecv=(d,from)=>{ if(!d||d.k!=='blind') return;
    if(d.o==='hi'){ const list=BLINDS.map((b,i)=>b.v?[i,b.on,b.v,b.id,b.at]:null).filter(Boolean); if(!list.length) return;
      const ids=[...((NET.peers&&NET.peers.keys&&NET.peers.keys())||[])].filter(i=>i!==from).concat(MY_PID).sort(), rank=Math.max(0,ids.indexOf(MY_PID));
      clearTimeout(snapFor.get(from)); snapFor.set(from,setTimeout(()=>{ snapFor.delete(from); send({o:'all',for:from,list},from); },200+rank*400+Math.random()*120)); return; }
    const put=(i,on,v,id,at)=>{ const b=BLINDS[i]; if(!b) return; if(v>b.v||(v===b.v&&String(id||'')>b.id)){ b.on=on?1:0; b.v=v; b.id=id||''; b.at=+at||Date.now(); b.ok=false; } };
    if(d.o==='set') put(d.i|0,d.on,d.v|0,d.id,d.at);
    else if(d.o==='all'){ if(d.for&&snapFor.has(d.for)){ clearTimeout(snapFor.get(d.for)); snapFor.delete(d.for); } if(d.for&&d.for!==MY_PID) return; for(const [i,on,v,id,at] of d.list||[]) put(i|0,on,v|0,id,at); } };
}

// a mirrored piece (scale −1: the left end of the altar, one foot of each pair) baked to world space comes out inside out: turn its triangles round again
function turnOut(g){ if(!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]); const a=g.index.array; for(let i=0;i+2<a.length;i+=3){ const k=a[i+1]; a[i+1]=a[i+2]; a[i+2]=k; } }
async function optimizeScene(){
  try{
  applyLighting();   // lights added after 06-gate-controls-ui.js (過廳, 正廳, the rooms' main lights…) take their brightness here
  layBricks(); laySlabs();   // 01-core.js
  scene.updateMatrixWorld(true); await __part(.02);
  findSills(); await __part(.05); await fitSeats(new Set(Object.values(NPC).map(n=>n.g)));   // while every piece is still its own mesh
  await __part(.1);
  // anything that moves, changes visibility or is picked stays as it is
  const dyn=new Set();
  const keep=o=>{ if(o) o.traverse(c=>dyn.add(c)); };
  for(const k in DOORS){ for(const l of DOORS[k].leaves) keep(l.pv); keep(DOORS[k].bar); }
  [platter,cuckoo.g,BODHI,myCup,mySnackMesh,hl,hlGlow,marker,floorShade,...LANTERNS,...GF_CUPS,...IRORI_CUPS,...ZL_DYN,...LEAVES.map(l=>l.m),...NPC_DYN,...EAVE_PARTS].forEach(keep);
  const groups=new Map(), victims=[], still=[], pickId=new Map(), picks=new Map(), baked=[];
  const NOTHING=new THREE.BufferGeometry(), all=[]; scene.traverse(o=>{ if(o.isMesh) all.push(o); });
  const take=o=>{ if(!o.isMesh||o.isInstancedMesh||dyn.has(o)||!o.visible) return; let p=o.parent; while(p&&p!==scene){ if(!p.visible) return; p=p.parent; }
    if(Array.isArray(o.material)) return; const m=o.material, u=o.userData&&o.userData.type?o.userData:null;
    if(!(m.isMeshStandardMaterial||m.isMeshBasicMaterial)||m.visible===false||o.geometry.morphAttributes&&Object.keys(o.geometry.morphAttributes).length) return;
    if(u&&['shelf','lamp'].includes(u.type)) return;
    if(m.vertexColors) return;   // its colours are in its vertices, which the merging below drops: the gilt 釋迦佛 turned black when it arrived before this ran
    const g=o.geometry; if(!g.attributes.position||!g.attributes.normal) return;
    const gg=g.clone().applyMatrix4(o.matrixWorld); if(o.matrixWorld.determinant()<0) turnOut(gg); for(const name of Object.keys(gg.attributes)) if(!['position','normal','uv'].includes(name)) gg.deleteAttribute(name);
    victims.push(o); if(POCKET) o.geometry=NOTHING;   /* 手機：抄好一件就放掉一件 */ solidAdd(gg,m); markLow(gg,m); still.push({g:gg,m});
    if(u&&!pickId.has(u)) pickId.set(u,pickId.size+1);
    /* plain opaque things go to the batches (19y), whatever they are for; what can be clicked keeps an undrawn copy to click on */
    if(BATCH.look(m)&&(gg.attributes.uv||!BATCH.look(m).tex)){ baked.push({g:gg,m,cast:o.castShadow,recv:o.receiveShadow,ro:o.renderOrder,mask:o.layers.mask});
      if(u){ const k=pickId.get(u)+'|'+m.side; if(!picks.has(k)) picks.set(k,{m,u,geos:[]}); picks.get(k).geos.push(gg); } return; }
    const cm=canonical(m);
    const key=cm.m.uuid+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+(u?pickId.get(u):0); if(!groups.has(key)) groups.set(key,{m:cm.m,u,cast:o.castShadow,recv:o.receiveShadow,geos:[]});
    if(cm.uv&&gg.attributes.uv){ const a=gg.attributes.uv, v=new THREE.Vector3(); for(let i=0;i<a.count;i++){ v.set(a.getX(i),a.getY(i),1).applyMatrix3(cm.uv); a.setXY(i,v.x,v.y); } }
    groups.get(key).geos.push(gg); };
  for(let i=0;i<all.length;i++){ take(all[i]); if(i%50===49) await __part(.1+.4*i/all.length); }
  solidWindows(); SOLID.ready=!!SOLID.body; markLeaves(); keepSills(); keepLow(); await __part(.52);
  unflicker(still); await __part(.6);
  const gone=new Set(victims); for(const o of victims) o.parent.remove(o);
  for(let i=pickables.length-1;i>=0;i--) if(gone.has(pickables[i])) pickables.splice(i,1);
  gone.clear(); victims.length=all.length=still.length=0;   // let the pieces themselves go: from here on only their copies are used
  for(const {m,u,cast,recv,geos} of groups.values()){ for(let i=0;i<geos.length;i+=4000){ const mesh=new THREE.Mesh(mergeGeos(geos.slice(i,i+4000)),m); mesh.castShadow=cast; mesh.receiveShadow=recv; mesh.matrixAutoUpdate=false; if(u){ mesh.userData=u; pickables.push(mesh); } scene.add(mesh); } for(const g of geos) g.dispose(); if(POCKET) geos.length=0; await __part(.65); }
  for(const {m,u,geos} of picks.values()){ const mesh=new THREE.Mesh(mergeGeos(geos),m); mesh.matrixAutoUpdate=false; mesh.userData=u; pickables.push(mesh); if(POCKET) geos.length=0; await __part(.7); }   // never added to the scene: only for clicks
  groups.clear(); picks.clear(); await BATCH.fixed(baked); await __part(.85);
  { const rest=[]; scene.traverse(o=>{ if(o.isMesh&&!o.isInstancedMesh&&o.name!=='batch') rest.push(o); }); BATCH.live(rest); BATCH.puff(); }   // the people, the doors, whatever moves
  poolLights();   // again, now that everything is built and merged
  renderer.shadowMap.needsUpdate=true;
  }catch(e){ console.warn('optimize',e); }
}
// point lights: keep every light's settings (code still animates them), but light the scene with the nearest few.
// How many: QUALITY.lamps (01), 5, 7 or 12.
// Done once before the first frame (so the shaders are never built for all ~90 lights and then rebuilt for a few), and
// again in optimizeScene, which takes the lights afresh exactly as it always did (after the merge, in scene order).
function poolLights(){
  scene.updateMatrixWorld(true);
  VLIGHTS.length=0; scene.traverse(o=>{ if(o.isPointLight&&!LIGHT_POOL.includes(o)&&!PASSING.has(o)) VLIGHTS.push(o); });
  for(const l of VLIGHTS){ l.userData.wp=new THREE.Vector3().setFromMatrixPosition(l.matrixWorld); l.userData.zone=zoneOf({x:l.userData.wp.x,z:l.userData.wp.z}); l.userData.room=roomOf({x:l.userData.wp.x,z:l.userData.wp.z}); l.visible=false; }
  if(!LIGHT_POOL.length) for(let i=0;i<QUALITY.lamps;i++){ const l=new THREE.PointLight(0xffffff,0,5,2); scene.add(l); LIGHT_POOL.push(l); }
}
const lampNow=l=>window.__planLight?window.__planLight(l):l.intensity;   // the house's lighting hours (20b) have the last word on a lamp
let lightPick=[], lightT=1;
function tickLights(dt){ if(!LIGHT_POOL.length) return; lightT+=dt;
  if(lightT>.25){ lightT=0; const anc=VIEW.mode==='plan'?VIEW.target:ME, zone=zoneOf(anc), here=new THREE.Vector3(anc.x,1.5,anc.z);
    const room=roomOf(anc); let cand=VLIGHTS.filter(l=>lampNow(l)>.001); if(room.length>1){ const inRoom=cand.filter(l=>l.userData.room===room); if(inRoom.length) cand=inRoom; }
    lightPick=cand.map(l=>({l,s:l.userData.wp.distanceTo(here)/Math.max(1,l.distance*.35)+(l.userData.zone===zone?0:(zone==='C'||l.userData.zone==='C'?3:12))})).sort((a,b)=>a.s-b.s).slice(0,LIGHT_POOL.length).map(o=>o.l); }
  // slots fade: a light leaving the nearest set dims out before its slot takes the next one, which then fades in
  const want=new Set(lightPick), held=new Set(LIGHT_POOL.map(p=>p.userData.src).filter(Boolean)), queue=lightPick.filter(l=>!held.has(l));
  LIGHT_POOL.forEach(p=>{ const u=p.userData; if(u.k===undefined){ u.k=0; u.src=null; }
    if(u.src&&!want.has(u.src)){ u.k=Math.max(0,u.k-dt*3); if(u.k===0) u.src=null; } else if(u.src) u.k=Math.min(1,u.k+dt*3);
    if(!u.src&&queue.length){ u.src=queue.shift(); u.k=0; }
    const v=u.src; if(!v){ p.intensity=0; return; } const A=window.__lightAdj?window.__lightAdj(v):null; p.position.copy(v.userData.wp); if(A){ p.position.add(A.off); } const c=A&&A.col||v.color; p.intensity=lampNow(v)*u.k*(A?A.m:1); p.color.copy(window.__planTint?window.__planTint(v,c):c); p.distance=v.distance; p.decay=v.decay; });
  for(const l of PASSING){ let p=l.userData.at, top=l; while(top.parent) top=top.parent;
    if(top!==scene||l.intensity<=0){ if(p){ p.userData.pass=null; p.userData.k=0; p.intensity=0; l.userData.at=null; } if(top!==scene) PASSING.delete(l); continue; }
    if(!p){ let least=1e9; for(const q of LIGHT_POOL){ if(q.userData.pass) continue; const w=q.intensity/(1+(q.position.x-ME.x)**2+(q.position.z-ME.z)**2); if(w<least){ least=w; p=q; } } if(!p) continue; l.userData.at=p; p.userData.pass=l; }   // the lamp that is missed least
    l.getWorldPosition(p.position); p.intensity=l.intensity; p.color.copy(l.color); p.distance=l.distance; p.decay=l.decay; } }
poolLights();
if(VRT.gate&&String(VRT.gate.body||'').trim()){ const s=document.getElementById('gsub'); if(s) s.textContent=String(VRT.gate.body).trim(); }
addEventListener('resize',()=>{ camera.aspect=innerWidth/innerHeight; baseFov=fovFor(camera.aspect); if(!isRightMouseDown) targetFov=baseFov; camera.fov=targetFov; camera.updateProjectionMatrix(); renderer.setSize(innerWidth,innerHeight); });

/* ---------------- boot ---------------- */
canvas.focus();
renderPeople();

buildBlinds();
// {% endraw %}

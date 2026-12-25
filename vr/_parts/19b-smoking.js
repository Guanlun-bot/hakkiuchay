// {% raw %}
/* ================= 菸灰缸，和許總管抽菸 =================
   ASHTRAYS: where they stand (x, y the table's top, z, style). A visitor seated within reach of one knocks the ash off and puts the
   end out in it (trayNear, 05-looks-plan.js; the hands are in ../figure.js); anywhere else there is a little tin from the pocket.
   許總管 smokes at the 帳房 counter now and then: one cigarette in every XU_SMOKE minutes, at a time worked out from the clock, so everybody
   sees the same. Same course as a visitor's (FIG.smokeAt) and the same smoke (WISP), with his own hands (11a). Not while one of the
   書僮 is near, nor when he is wanted elsewhere: then the cigarette is left in the ashtray, where it burns out. */
const ASHTRAYS=[[20.0,.881,22.36,'glass'],      // 帳房櫃檯
  [-9.31,.741,2.61,'celadon'],                    // 東大房，書桌
  [-12.48,.408,1.97,'glass'],                       // 東大房，待客的圓几
  [31.46,.752,13.08,'brass'],                      // 過廳，牌桌
  [32.1,.448,6.54,'glass'],                       // 過廳，沙發前的茶几
  [17.6,.495,6.2,'stone'],                        // 二進院子，藤椅旁的小几
  [12.06,.438,12.62,'celadon']];                  // 南廳，沙發前的茶几（相簿和沙發之間）
{ const M=(c,r,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}), mats={glass:M(0x9fb0ae,.12,{metalness:.25}),celadon:M(0x9fb2a4,.25),brass:M(0xa8854a,.32,{metalness:.75}),stone:M(0x6e6c66,.85)}, ashM=M(0x9a9792,1), paper=M(0xefebe2,.9), filt=M(0xc48f55,.8), char=M(0x2a2622,1);
  // a thick round dish with three notches for a cigarette, and a little ash with two ends in it
  const prof=[[0,.007],[.036,.007],[.041,.012],[.044,.024],[.047,.027],[.053,.026],[.056,.022],[.054,.004],[.05,0],[0,0]].map(([r,y])=>new THREE.Vector2(r,y)).reverse();
  const dish=()=>{ const g=new THREE.LatheGeometry(prof,36), p=g.attributes.position; for(let i=0;i<p.count;i++){ const y=p.getY(i); if(y<.02) continue; const a=Math.atan2(p.getZ(i),p.getX(i)); let d=9; for(let k=0;k<3;k++){ const q=a-k*2.0944-.5; d=Math.min(d,Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))); } if(d<.13) p.setY(i,y-.007); } g.computeVertexNormals(); return g; };
  for(const [k,[x,y,z,st]] of ASHTRAYS.entries()){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=k*1.3; scene.add(g); TRAYS.push({x,y,z}); const add=(ge,m)=>{ const o=new THREE.Mesh(ge,m); o.receiveShadow=true; g.add(o); return o; };
    add(dish(),mats[st]); const a=add(new THREE.CylinderGeometry(.022,.03,.004,14),ashM); a.position.set(.004,.009,-.003);
    for(let i=0;i<2;i++){ const e=new THREE.Group(); e.position.set(.012-.026*i,.016,.008-.014*i); e.rotation.set(0,1.1+i*2.2,.22); g.add(e); const c=(r,h,m,q)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),m); o.rotation.z=Math.PI/2; o.position.x=q; e.add(o); }; c(.0047,.02,filt,0); c(.0045,.009,paper,.0145); c(.0043,.003,char,.02); } }
  // ---- 許總管
  const XU_SMOKE=12, T0=FIG.SMOKE_T, tray=TRAYS.find(q=>q.x===ASHTRAYS[0][0]&&q.z===ASHTRAYS[0][2]), n=NPC.xu, P=n.g.userData.parts, S=smokeRig(P.hands[1],true); setSmokeType(S,'cig'); P.hands[0].add(S.match);
  S.R.position.set(-.008,-.128,-.0205); S.home=null; S.match.position.set(.036,-.132,-.034);
  const rest=new THREE.Group(); { const c=(r,h,m,q)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),m); o.rotation.z=Math.PI/2; o.position.x=q; rest.add(o); return o; }; c(.0047,.02,filt,-.01); c(.0045,.045,paper,.0225); rest.add(new THREE.Mesh(new THREE.SphereGeometry(.0046,8,6),new THREE.MeshBasicMaterial({color:0xc23a0c}))); rest.children[2].position.x=.046; } rest.position.set(tray.x+.046,tray.y+.027,tray.z+.02); rest.rotation.set(0,-2.75,-.2); rest.visible=false; scene.add(rest); NPC_DYN.push(rest,S.R,S.match); let restT=0;
  const lip=new THREE.Vector3(), mouth={p:new THREE.Vector3(),f:new THREE.Vector3()}, A3=(v)=>[v.x,v.y,v.z], sm=THREE.MathUtils.smoothstep;
  // a point in the world in the frame of the trunk, as the last frame left it (while the pose is being worked out he is not in his place)
  const toU=new THREE.Matrix4(), local=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(toU);
  const mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
  // between draws the forearm lies on the counter's edge with the hand up, or the hand comes nearer the face
  const HOLD=[{n:[-.45,-.15,.85],g:[-.55,.78,-.3]},{n:[-.3,-.1,.95],g:[-.35,.92,-.15]}], LIPS={n:[-.12,.12,1],g:[-.72,.66,-.12]}, TRAY={n:[-.1,.6,.55],g:[-.55,-.35,-.75]};
  NHAND_ACT.smoke=(m,w)=>{ const t=m.smk!=null?(wallNow()-m.smk)/1000:-1; if(t<0||t>=T0){ handsLap(m); return; } const A=FIG.smokeAt(t);
    // the head, by way of what the little habits add to it
    const down=sm(t,.5,1.2)*(1-sm(t,2.2,2.9)); m._hbo={hx:down*.16-.12*A.exhale+.03*A.k+.14*Math.max(A.tap,sm(A.stub,.1,.6)*(1-sm(A.stub,2.4,3)))+.05,hy:(A.rest===1?-.28:.24)*A.exhale-.16*Math.max(A.tap,A.stub>=0?1:0),lean:.05-.03*A.draw+.1*Math.max(A.tap,sm(A.stub,0,.6)*(1-sm(A.stub,2.4,3.1))),turn:0};
    const H=P.head, r=A.rest===1?1:0, desk=local(ME_.x,ME_.y,ME_.z), hold=r?[.15,desk.y+.3,-.3]:[.2,desk.y+.135,-.36], h=HOLD[r];
    // the palm so that the filter comes to the lips: g along the fingers, the thumb's side beside them
    lip.set(0,-.05,-.112).applyQuaternion(H.quaternion).add(H.position); const G=new THREE.Vector3(...LIPS.g).normalize(), N=new THREE.Vector3(...LIPS.n); N.addScaledVector(G,-N.dot(G)).normalize(); const U=G.clone().cross(N);
    const at=A3(lip.clone().addScaledVector(G,-.05).addScaledVector(U,-.02).addScaledVector(N,-.01)).map((v,i)=>v+[.017,.008,.02][i]); let p=mix(hold,at,A.k), nn=mix(h.n,LIPS.n,A.k), g=mix(h.g,LIPS.g,A.k); p[2]-=.05*Math.sin(Math.PI*A.k);
    const over=Math.max(A.tap,A.stub>=0?sm(A.stub,0,.6)*(1-sm(A.stub,2.4,3.1)):0); if(over>0){ const press=sm(A.stub,.8,1)*(1-sm(A.stub,1.9,2.1)), q=local(tray.x,tray.y,tray.z), tw=press*.007*Math.sin(A.stub*15), up=.085-.04*press+(A.tap>0&&A.tapT>0&&A.tapT<.7?.01*Math.max(0,Math.sin(A.tapT*13)):0); p=mix(p,[q.x+tw,q.y+up,q.z+.058],over); nn=mix(nn,TRAY.n,over); g=mix(g,TRAY.g,over); }
    handTo(m,1,{p,n:nn,g,sh:'cig',pole:[.75,-1,.1]});
    if(A.match>-.55&&A.match<2){ const q=sm(A.match,.12,.6), z=A.match>1.35&&A.match<1.8?.02*Math.sin(A.match*42):0; handTo(m,0,{p:mix([.0,lip.y-.27,lip.z-.17],[-.005,lip.y-.052,lip.z-.066],q).map((v,i)=>i?v:v+z),n:[-.75,.1,.6],g:[-.45,.72,-.4],sh:'pinch',pole:[.7,-1,.1]}); m._smL=true; }
    else { m._smL=false; handTo(m,0,{p:[.12,desk.y+.022,-.43],n:[0,-1,0],g:[-.55,-.04,-.85],sh:'lap',pole:[.9,-.7,.2]}); } };
  const ME_={x:ZHANG.si>=0?SEATS[ZHANG.si].x:19.6,y:.881,z:22.45};
  const kidsNear=()=>['fu','lai'].some(k=>NPC[k]&&!NPC[k].lie&&Math.hypot(NPC[k].x-n.x,NPC[k].z-n.z)<4.5), at=k=>(k*XU_SMOKE+1+((k*7919)%97)/97*(XU_SMOKE-5))*60000;
  const stop=()=>{ if(n.smk==null) return; const t=(wallNow()-n.smk)/1000; n.smk=null; if(n.act==='smoke') n.act='idle'; if(t>1.7&&t<T0-FIG.STUB) restT=70; };
  ZL_ANIM.push(dt=>{ const wall=wallNow(), sitting=n.pose==='dsit'&&n.sSi===ZHANG.si&&!n.scene&&!n.look&&!n.lie;
    if(n.smk==null){ const k=Math.floor(wall/60000/XU_SMOKE), t=(wall-at(k))/1000; if(sitting&&(n.act==='write'||n.act==='book')&&t>=0&&t<T0*.6&&n.smkK!==k&&performance.now()>(n.talk||0)&&!kidsNear()){ n.smkK=k; n.smk=t<4?wall:at(k); n.act='smoke'; n.busyUntil=Date.now()+(T0-(wall-n.smk)/1000)*1000; } }
    else if(!sitting||n.act!=='smoke'||wall-n.smk>=T0*1000) stop();
    const t=n.smk!=null?(wall-n.smk)/1000:-1, near=n.g.visible&&Math.hypot(ME.x-n.x,ME.z-n.z)<22;
    if(t>=0&&near){ P.U.updateWorldMatrix(true,false); toU.copy(P.U.matrixWorld).invert(); mouth.p.set(0,-.05,-.13); P.head.localToWorld(mouth.p); const e=P.head.matrixWorld.elements; mouth.f.set(-e[8],0,-e[10]).normalize(); } poseSmoke(S,near?t:-1,dt,mouth,!!n._smL); if(FIG.smokeAt(Math.max(0,t)).stub>2.05) S.R.visible=false;
    restT=n.smk!=null?0:Math.max(0,restT-dt); rest.visible=restT>0; if(restT>0&&near){ _tip.copy(rest.children[2].position).applyMatrix4(rest.matrixWorld); curl1(rest.userData,_tip,dt,Math.min(1,restT/15)); } });
  window.__xuSmoke=()=>{ n.smkK=null; n.smk=wallNow(); n.act='smoke'; n.busyUntil=Date.now()+T0*1000; };   // for trying it out
}
// {% endraw %}

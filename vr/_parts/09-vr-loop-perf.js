// {% raw %}
/* ---------------- loop ---------------- */
const clock=new THREE.Clock(); const fwd=new THREE.Vector3(); let presT=0;
function step(dt){
  const prevX=ME.x, prevZ=ME.z;
  // keyboard
  let mx=0,mz=0; if(keys.has('w')||keys.has('arrowup')) mz-=1; if(keys.has('s')||keys.has('arrowdown')) mz+=1; if(keys.has('a')) mx-=1; if(keys.has('d')) mx+=1;
  if(keys.has('arrowleft')) ME.yaw+=dt*1.8; if(keys.has('arrowright')) ME.yaw-=dt*1.8;
  const sprinting=keys.has('shift');
  if(mx||mz){ const len=Math.hypot(mx,mz)||1; const nx=mx/len, nz=mz/len; const sp=ME.fly?(sprinting?60:14)*dt:(ME.crouch?1.1:sprinting?4.4:2.2)*dt*FOOD.speed(); const s=Math.sin(ME.yaw), c=Math.cos(ME.yaw); const dx=(nx*c+nz*s)*sp, dz=(-nx*s+nz*c)*sp; if(ME.fly){ ME.x+=dx; ME.z+=dz; } else tryMove(dx,dz); }
  else if(ME.path.length){ const t=ME.path[0]; const dx=t.x-ME.x, dz=t.z-ME.z, d=Math.hypot(dx,dz); const sp=(ME.crouch?1.2:2.4)*dt*FOOD.speed();
    const want=Math.atan2(-dx,-dz); if(d>0.4 && !ME.faceTo){ let dy=want-ME.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); ME.yaw+=dy*Math.min(1,dt*3.2); }
    if(d<=sp){ ME.x=t.x; ME.z=t.z; ME.path.shift(); if(!ME.path.length){ if(ME.faceTo){ const f=ME.faceTo; ME.targetYaw=Math.atan2(-(f.x-ME.x),-(f.z-ME.z)); ME.targetPitch=Math.atan2(f.y-ME.eye,Math.hypot(f.x-ME.x,f.z-ME.z)); ME.faceTo=null; } const a=ME.afterArrive; ME.afterArrive=null; a&&a(); } }
    else if(ME.fly){ const f=Math.min(d,sp*6); ME.x+=dx/d*f; ME.z+=dz/d*f; } else { const ok=tryMove(dx/d*sp,dz/d*sp); if(!ok){ ME.path=[]; ME.afterArrive=null; } } }
  ME.vx=dt>0?(ME.x-prevX)/dt:0; ME.vz=dt>0?(ME.z-prevZ)/dt:0;
  const isMoving=(ME.vx*ME.vx+ME.vz*ME.vz)>0.04 && ME.seat<0;
  if(isMoving && !(ME.jy>0) && !ME.fly){
    ME.walkBob=(ME.walkBob||0)+dt*(sprinting?11:7.5);
    ME.stepTimer=(ME.stepTimer||0)+dt;
    if(ME.stepTimer>=(sprinting?0.28:0.38)){ ME.stepTimer=0; playStep(); }
    ME.bobY=Math.sin(ME.walkBob*2)*(ME.crouch?0.012:0.022);
  } else {
    ME.walkBob=(ME.walkBob||0)+dt*1.4;
    ME.stepTimer=0;
    ME.bobY=ME.seat<0&&!(ME.jy>0)?Math.sin(ME.walkBob*2)*0.003:0;
  }
  if(ME.targetYaw!=null){ let dy=ME.targetYaw-ME.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); ME.yaw+=dy*Math.min(1,dt*5); ME.pitch+=(ME.targetPitch-ME.pitch)*Math.min(1,dt*5); if(Math.abs(dy)<0.01){ ME.targetYaw=null; } }
  const wasAir=ME.jy>0;
  const eyeT=ME.seat>=0?SEAT_KIND[SEATS[ME.seat].kind].eye:(ME.crouch?1.05:1.6)+floorY(ME.x,ME.z); ME.eb=(ME.eb??ME.eye); ME.eb+=(eyeT-ME.eb)*Math.min(1,dt*6); if(ME.jv||ME.jy){ ME.jv-=9.8*dt; ME.jy=Math.max(0,(ME.jy||0)+ME.jv*dt); if(ME.jy===0){ ME.jv=0; if(wasAir) playStep(); } } ME.eye=ME.eb+(ME.jy||0);
  if(ME.fly&&window.__flyStep){ window.__flyStep(dt); ME.eye=ME.fy; ME.eb=ME.fy; ME.jv=0; ME.jy=0; }
  applyCamera();
  // Zoom FOV lerp
  if(VIEW.mode!=='walk'){ targetFov=baseFov; isRightMouseDown=false; }
  else if(!isRightMouseDown&&targetFov<baseFov){ targetFov+=(baseFov-targetFov)*Math.min(1,dt*6.5); if(Math.abs(baseFov-targetFov)<0.05) targetFov=baseFov; }
  if(Math.abs(camera.fov-targetFov)>0.02){ camera.fov+=(targetFov-camera.fov)*Math.min(1,dt*14); camera.updateProjectionMatrix(); }
  else if(camera.fov!==targetFov){ camera.fov=targetFov; camera.updateProjectionMatrix(); }
  // Punch timers & First-person hands (appear when holding items or punching)
  if(punchCooldown>0) punchCooldown=Math.max(0,punchCooldown-dt);
  if(punchAnimTimer>0) punchAnimTimer=Math.max(0,punchAnimTimer-dt);
  {
    const holdingBottle=window.__cineBt>=0, holdingDrink=myDrink>=0&&ME.seat<0&&!holdingBottle, holdingSnack=mySnack>=0&&ME.seat<0&&!holdingBottle, holdingSmoke=mySmoke>0;
    const showHand=VIEW.mode==='walk'&&!VIEW.thirdPerson&&(holdingBottle||holdingDrink||holdingSnack||holdingSmoke||punchAnimTimer>0);
    fpHands.g.visible=showHand;
    if(showHand){
      fpHands.cup.visible=holdingDrink;
      fpHands.snack.visible=holdingSnack&&!holdingDrink;
      const sipAge=mySip?(Date.now()-mySip.a)/1000:99;
      const sipT=holdingBottle?(CIN.sipT||0):(holdingDrink&&sipAge>=0&&sipAge<1.4)?Math.sin((sipAge/1.4)*Math.PI):0;
      const pT=punchAnimTimer>0?Math.sin((1-punchAnimTimer/0.22)*Math.PI):0;
      const bobY=Math.sin((ME.walkBob||0)*2)*(isMoving?0.015:0.003);
      const bobX=Math.cos(ME.walkBob||0)*(isMoving?0.01:0.002);
      fpHands.rh.position.set(fpHands.baseX+bobX-sipT*0.14-pT*0.06, fpHands.baseY+bobY+sipT*0.14+pT*0.04, fpHands.baseZ+sipT*0.08-pT*0.24);
      fpHands.rh.rotation.set(sipT*0.55+pT*0.35, sipT*0.2, sipT*0.25);
    }
  }
  // Third-person local player avatar
  if(!ME.av){ ME.av=makeAvatar(myColor,myLook); ME.av.g.visible=false; ME.av.tag.visible=false; }
  {
    const show3P=VIEW.mode==='walk'&&VIEW.thirdPerson;
    ME.av.g.visible=show3P;
    if(show3P){
      const st=ME.seat>=0&&SEATS[ME.seat]?SEATS[ME.seat]:null, spot=st&&SEAT_SPOT[st.kind];
      let ay=ME.fly?ME.fy-1.6:floorY(ME.x,ME.z); if(st) ay=seatPlace(st).y;
      const wBob=(isMoving&&!(ME.jy>0))?Math.abs(Math.sin((ME.walkBob||0)*1.2))*0.03:0;
      ME.av.g.position.set(ME.x,ay+(ME.jy||0)+wBob,ME.z);
      ME.av.g.rotation.y=ME.yaw; poseSeated(ME.av,st);
      ME.av.g.scale.y=ME.crouch&&ME.seat<0?0.66:1;
      ME.av.cup.visible=myDrink>=0&&!!DRINKS[myDrink];
      const sipAge=mySip?(Date.now()-mySip.a)/1000:99;
      const sipLift=(ME.av.cup.visible&&sipAge>=0&&sipAge<1.6)?Math.sin((sipAge/1.6)*Math.PI):0;
      if(spot) ME.av.cup.position.set(.18-sipLift*.06,spot[1]-ay-.045+sipLift*.28,-spot[0]-sipLift*.06);
      else ME.av.cup.position.set(.27-sipLift*.12,.92+sipLift*.45,-.16-sipLift*.06);
      ME.av.cup.rotation.x=sipLift*.45;
    }
  }
  marker.material.opacity=Math.max(0,marker.material.opacity-dt*1.2);
  if(hl.visible){ const t=(performance.now()-hl.userData.t0)/1000; hl.material.opacity=0.6+0.4*Math.sin(t*5); hlGlow.material.opacity=0.18+0.12*Math.sin(t*5); if(t>40){ hl.visible=hlGlow.visible=false; } }
  // lanterns sway
  const tt=clock.elapsedTime;
  clouds.forEach((cloud,i)=>{
    const bearing=i*Math.PI*2/clouds.length+tt*.006;
    cloud.position.set(65*Math.cos(bearing),22+i%3*10,courtAxis+65*Math.sin(bearing));
  });
  // sync lighting & color temperature from room peers
  {
    let bestLt=null;
    for(const [,o] of others){ const lt=o.p&&o.p.lt; if(lt&&typeof lt==='object'&&num(lt.at)>lightSyncAt&&(!bestLt||lt.at>bestLt.at)) bestLt=lt; }
    if(bestLt){
      lightSyncAt=bestLt.at;
      const nv=Math.max(0,Math.min(100,Math.round(num(bestLt.v,45))));
      const nk=Math.max(2200,Math.min(6500,Math.round(num(bestLt.k,3000)/100)*100));
      if(+lightLevel.value!==nv||+ctemp.value!==nk){
        lightLevel.value=String(nv); ctemp.value=String(nk);
        LS.set('hk-light',lightLevel.value); LS.set('hk-ctemp',ctemp.value);
        applyLighting();
      }
    }
  }
  // others (velocity prediction + smooth interpolation + walking bob + coffee sip + punch knockback)
  const nowMs=performance.now(), nowEpoch=Date.now(), rAlpha=1-Math.exp(-16*dt), yAlpha=1-Math.exp(-18*dt);
  for(const [,o] of others){ const p=o.p; const s=num(p.s,-1); let x=num(p.x), z=num(p.z), r=num(p.r), y=(p.cy!=null&&isFinite(p.cy))?+p.cy:num(p.fy)>0?num(p.fy)-1.6:floorY(x,z);   /* cy: down in the 暗河 */
    if(s>=0&&SEATS[s]){ const P=seatPlace(SEATS[s]); x=P.x; z=P.z; r=P.yaw; y=P.y; }
    else { const lead=Math.min(0.18,Math.max(0,(nowMs-(o.lastNet||nowMs))/1000)); x+=num(p.vx)*lead; z+=num(p.vz)*lead; }
    // remote punch hit notification
    if(p.ht&&typeof p.ht==='object'&&num(p.ht.at)>0&&o.htAt!==p.ht.at){
      o.htAt=p.ht.at;
      if(p.ht.to&&room&&NET.peers){
        const tgt=others.get(p.ht.to);
        if(tgt){ tgt.knockVx=num(p.ht.kx); tgt.knockVz=num(p.ht.kz); tgt.knockTime=0.22; tgt.hitStreak=(tgt.hitStreak||0)+1; tgt.hitResetTimer=4.0; if(tgt.hitStreak>=6){ tgt.hitStreak=0; tgt.fallenTimer=4.5; } }
      }
      if(p.ht.to&&!(others.get(p.ht.to))&&nowEpoch-p.ht.at<1500){
        tryMove(num(p.ht.kx)*0.12,num(p.ht.kz)*0.12); playPunch();
      }
    }
    o.av.cup.visible=num(p.dk,-1)>=0&&!!DRINKS[p.dk];
    { const st=s>=0&&SEATS[s]?SEATS[s]:null, spot=st&&SEAT_SPOT[st.kind];
      const spObj=p.sp&&typeof p.sp==='object'?p.sp:null;
      const spAt=spObj?num(spObj.a||spObj.at):0;
      if(spAt>0&&o.sipAtKey!==spAt){ o.sipAtKey=spAt; if(Math.abs(nowEpoch-spAt)<12000) o.sipLocalAt=nowMs; }
      const sipAge=o.sipLocalAt?(nowMs-o.sipLocalAt)/1000:99;
      const sipLift=(o.av.cup.visible&&sipAge>=0&&sipAge<1.6)?Math.sin((sipAge/1.6)*Math.PI):0;
      if(spot) o.av.cup.position.set(.18-sipLift*.06,spot[1]-y-.045+sipLift*.28,-spot[0]-sipLift*.06);
      else o.av.cup.position.set(.27-sipLift*.12,.92+sipLift*.45,-.16-sipLift*.06);
      o.av.cup.rotation.x=sipLift*.45;
      const sn=num(p.sn,-1); if(o.av.snI!==sn){ o.av.snI=sn; o.av.g.remove(o.av.snack); o.av.snack=snackMesh(SNACKS[sn]?sn:-1); o.av.g.add(o.av.snack); }
      if(spot) o.av.snack.position.set(-.2,spot[1]-y-.04,-spot[0]-.08); else o.av.snack.position.set(-.27,.86,-.14); }
    const g=o.av.g;
    if(o.hitResetTimer>0){ o.hitResetTimer-=dt; if(o.hitResetTimer<=0) o.hitStreak=0; }
    if(o.knockTime>0){
      o.knockTime=Math.max(0,o.knockTime-dt);
      const nx=g.position.x+(o.knockVx||0)*dt, nz=g.position.z+(o.knockVz||0)*dt;
      if(walkable(nx,g.position.z)) g.position.x=nx;
      if(walkable(g.position.x,nz)) g.position.z=nz;
    } else {
      const dSq=(x-g.position.x)**2+(z-g.position.z)**2;
      if(dSq>36){ g.position.x=x; g.position.z=z; } else { g.position.x+=(x-g.position.x)*rAlpha; g.position.z+=(z-g.position.z)*rAlpha; }
    }
    poseSeated(o.av,s>=0&&SEATS[s]&&!(o.fallenTimer>0)?SEATS[s]:null);
    if(o.fallenTimer>0){ o.fallenTimer=Math.max(0,o.fallenTimer-dt); g.rotation.x=-Math.PI/2; g.position.y=0.2; }
    else {
      g.rotation.x=o.knockTime>0?-0.22:0;
      const spSq=num(p.vx)**2+num(p.vz)**2; let wBob=0;
      if(spSq>0.08&&s<0){ o.walkPhase=(o.walkPhase||0)+dt*9; wBob=Math.abs(Math.sin(o.walkPhase))*0.03; }
      o.by=(o.by??g.position.y); o.by+=(y-o.by)*Math.min(1,dt*8); g.position.y=o.by+(o.jyNow||0)+wBob;
    }
    let dy=r-g.rotation.y; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); g.rotation.y+=dy*yAlpha; }
  // seat cushions show occupancy
  presT+=dt; if(presT>0.12){ presT=0; pushPresence(); }
  tickExtras(dt); tickLights(dt);
}
function tryMove(dx,dz){ if(walkable(ME.x+dx,ME.z+dz)){ ME.x+=dx; ME.z+=dz; return true; } if(walkable(ME.x+dx,ME.z)){ ME.x+=dx; return true; } if(walkable(ME.x,ME.z+dz)){ ME.z+=dz; return true; } return false; }
/* ---------------- performance: merge static meshes, share a small pool of point lights ---------------- */
function mergeGeos(list){ let nv=0, ni=0; for(const g of list){ nv+=g.attributes.position.count; ni+=g.index?g.index.count:g.attributes.position.count; }
  const pos=new Float32Array(nv*3), nor=new Float32Array(nv*3), uv=new Float32Array(nv*2), idx=new Uint32Array(ni); let vo=0, io=0;
  for(const g of list){ const n=g.attributes.position.count; pos.set(g.attributes.position.array.subarray(0,n*3),vo*3);
    if(g.attributes.normal) nor.set(g.attributes.normal.array.subarray(0,n*3),vo*3); if(g.attributes.uv) uv.set(g.attributes.uv.array.subarray(0,n*2),vo*2);
    if(g.index){ const a=g.index.array; for(let i=0;i<a.length;i++) idx[io+i]=a[i]+vo; io+=a.length; } else { for(let i=0;i<n;i++) idx[io+i]=vo+i; io+=n; }
    vo+=n; }
  const out=new THREE.BufferGeometry(); out.setAttribute('position',new THREE.BufferAttribute(pos,3)); out.setAttribute('normal',new THREE.BufferAttribute(nor,3)); out.setAttribute('uv',new THREE.BufferAttribute(uv,2)); out.setIndex(new THREE.BufferAttribute(idx,1)); out.computeBoundingSphere(); out.computeBoundingBox(); return out; }
let LIGHT_POOL=[], VLIGHTS=[];
// one material per look: a texture's repeat/offset is baked into the UVs so walls sharing a texture merge into one draw
const canonMats=new Map();
function canonical(m){ const live=[lampPaper,lanternSilk,...ZL_LIVE,...LAMPS.map(l=>l.mat)]; if(live.includes(m)) return {m,uv:null};
  const t=m.map; const sig=[m.type,m.color?m.color.getHex():'',m.roughness,m.metalness,m.emissive?m.emissive.getHex():'',m.emissiveIntensity,m.side,m.transparent,m.opacity,m.flatShading,m.toneMapped,m.fog,m.depthWrite,m.alphaTest,m.vertexColors,
    t?t.source.uuid+','+t.wrapS+','+t.wrapT+','+t.colorSpace+','+t.anisotropy+','+t.flipY:''].join('|');
  let uv=null; if(t){ if(t.matrixAutoUpdate) t.updateMatrix(); const e=t.matrix.elements; if(!(e[0]===1&&e[4]===1&&e[6]===0&&e[7]===0&&e[1]===0&&e[3]===0)) uv=t.matrix.clone(); }
  let c=canonMats.get(sig); if(!c){ c=m; if(uv){ c=m.clone(); c.map=t.clone(); c.map.repeat.set(1,1); c.map.offset.set(0,0); c.map.rotation=0; c.map.updateMatrix(); } canonMats.set(sig,c); }
  return {m:c,uv}; }
await __yield(0.86);
// {% endraw %}

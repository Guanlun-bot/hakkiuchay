// {% raw %}
/* ---------------- loop ---------------- */
const clock=new THREE.Clock(); const fwd=new THREE.Vector3(); let presT=0;
function step(dt){
  const prevX=ME.x, prevZ=ME.z; ME.at=performance.now();
  tickTea(dt);
  // keyboard
  let mx=0,mz=0; if(keys.has('w')||keys.has('arrowup')) mz-=1; if(keys.has('s')||keys.has('arrowdown')) mz+=1; if(keys.has('a')) mx-=1; if(keys.has('d')) mx+=1;
  if(keys.has('arrowleft')) ME.yaw+=dt*1.8; if(keys.has('arrowright')) ME.yaw-=dt*1.8;
  const stick=ME.stick; if(stick){ mx=stick.x; mz=stick.z; }   // a thumb on the glass (21b-phone.js)
  const sprinting=stick?stick.run:keys.has('shift');
  if(mx||mz){ const len=Math.hypot(mx,mz)||1; const nx=mx/len, nz=mz/len; const sp=ME.fly?(sprinting?60:14)*dt:(ME.crouch?1.1:sprinting?4.4:2.2)*dt*FOOD.speed()*sillPace(ME.x,ME.z)*(stick?stick.k:1); const s=Math.sin(ME.yaw), c=Math.cos(ME.yaw); const dx=(nx*c+nz*s)*sp, dz=(-nx*s+nz*c)*sp; if(ME.fly){ ME.x+=dx; ME.z+=dz; } else tryMove(dx,dz); }
  else if(ME.path.length){ const t=ME.path[0]; const dx=t.x-ME.x, dz=t.z-ME.z, d=Math.hypot(dx,dz); const sp=(ME.crouch?1.2:2.4)*dt*FOOD.speed()*sillPace(ME.x,ME.z);
    const want=Math.atan2(-dx,-dz); if(d>0.4 && !ME.faceTo && !(ME.looked>performance.now())){ let dy=want-ME.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); ME.yaw+=dy*Math.min(1,dt*3.2); }
    if(d<=sp){ ME.x=t.x; ME.z=t.z; ME.path.shift(); if(!ME.path.length){ if(ME.faceTo){ const f=ME.faceTo; ME.targetYaw=Math.atan2(-(f.x-ME.x),-(f.z-ME.z)); ME.targetPitch=Math.atan2(f.y-ME.eye,Math.hypot(f.x-ME.x,f.z-ME.z)); ME.faceTo=null; } const a=ME.afterArrive; ME.afterArrive=null; a&&a(); } }
    else if(ME.fly){ const f=Math.min(d,sp*6); ME.x+=dx/d*f; ME.z+=dz/d*f; } else { const ok=tryMove(dx/d*sp,dz/d*sp,true); if(!ok){ ME.path=[]; ME.afterArrive=null; } } }
  ME.vx=dt>0?(ME.x-prevX)/dt:0; ME.vz=dt>0?(ME.z-prevZ)/dt:0;
  const isMoving=(ME.vx*ME.vx+ME.vz*ME.vz)>0.04 && (ME.seat<0||!!ME.tw);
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
  if(ME.targetYaw==null) ME.soft=null; else { let dy=ME.targetYaw-ME.yaw; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); const r=ME.soft==null?5:(ME.soft=Math.min(3.4,ME.soft+dt*5)); ME.yaw+=dy*Math.min(1,dt*r); ME.pitch+=(ME.targetPitch-ME.pitch)*Math.min(1,dt*r); if(Math.abs(dy)<0.01){ ME.targetYaw=null; } }
  const wasAir=ME.jy>0;
  const eyeT=ME.tw?1.6-ME.tw.dip+floorY(ME.x,ME.z):ME.seat>=0?SEAT_KIND[SEATS[ME.seat].kind].eye:(ME.crouch?1.05-(ME.dip||0):1.6)+floorY(ME.x,ME.z)+sillRise(ME.x,ME.z); ME.eb=(ME.eb??ME.eye); ME.eb+=(eyeT-ME.eb)*Math.min(1,dt*6); if(ME.jv||ME.jy){ ME.jv-=9.8*dt; ME.jy=Math.max(0,(ME.jy||0)+ME.jv*dt); if(ME.jy===0){ ME.jv=0; if(wasAir) playStep(); } } ME.eye=ME.eb+(ME.jy||0);
  if(ME.fly&&window.__flyStep){ window.__flyStep(dt); ME.eye=ME.fy; ME.eb=ME.fy; ME.jv=0; ME.jy=0; }
  applyCamera();
  // Zoom FOV lerp
  if(VIEW.mode!=='walk'){ targetFov=baseFov; isRightMouseDown=false; }
  else if(!isRightMouseDown&&targetFov<baseFov){ targetFov+=(baseFov-targetFov)*Math.min(1,dt*6.5); if(Math.abs(baseFov-targetFov)<0.05) targetFov=baseFov; }
  if(Math.abs(camera.fov-targetFov)>0.02){ camera.fov+=(targetFov-camera.fov)*Math.min(1,dt*14); camera.updateProjectionMatrix(); }
  else if(camera.fov!==targetFov){ camera.fov=targetFov; camera.updateProjectionMatrix(); }
  if(punchCooldown>0) punchCooldown=Math.max(0,punchCooldown-dt);
  if(punchAnimTimer>0) punchAnimTimer=Math.max(0,punchAnimTimer-dt);
  // my own figure: the arms in first person, the whole of it in third
  if(!ME.av){ ME.av=makeAvatar(myColor,myLook); ME.av.g.visible=false; ME.av.tag.visible=false; }
  towelStep(); tickFPV(dt);
  { const show3P=VIEW.mode==='walk'&&VIEW.thirdPerson, av=ME.av; av.g.visible=show3P&&!(ME.camD<.45);   /* right against a wall the camera is at my own head */
    setAvatarLook(av,myColor,myLook,myTowel); if(!show3P){ shoesOff(av,{fly:ME.fly},ME.seat>=0?SEATS[ME.seat]:ME); }   // my shoes wait by the step in first person too
    if(show3P){ const s=ME.seat>=0&&!ME.tw?SEATS[ME.seat]:null, pl=s&&seatPlace(s), D=myDoing(); D.st.punch=punchAnimTimer>0?punchAnimTimer/.22:0;
      const by=pl?pl.y:ME.fly?ME.fy-1.6:floorY(ME.x,ME.z); av.by=pl||ME.fly||av.by==null||Math.abs(by-av.by)>.6?by:av.by+(by-av.by)*Math.min(1,dt*9);   /* a step up is climbed, not jumped */
      av.g.position.set(pl?pl.x:ME.x,av.by+(ME.jy||0),pl?pl.z:ME.z); av.g.rotation.y=pl?pl.yaw:ME.tw?ME.tw.yaw:ME.yaw;
      poseLie(av,s);
      D.st.tools=teaTools(av.g,ME.seat,true);
      { const w=window.__petHand?.(av.g); if(w) D.st.pet=w; window.__birdHand?.(av.g,D.st); }
      holdSmoke(av,D.st.smoke); poseFigure(av,D.st,D.want,dt); restLie(av); } }
  marker.material.opacity=Math.max(0,marker.material.opacity-dt*1.2);
  if(hl.visible){ const t=(performance.now()-hl.userData.t0)/1000; hl.material.opacity=0.6+0.4*Math.sin(t*5); hlGlow.material.opacity=0.18+0.12*Math.sin(t*5); if(t>40){ hl.visible=hlGlow.visible=false; } }
  // lanterns sway
  const tt=Date.now()/1000;   // the same clouds overhead for everybody
  clouds.forEach((cloud,i)=>{
    const bearing=i*Math.PI*2/clouds.length+tt*.006;
    cloud.position.set(2600*Math.cos(bearing),880+i%3*400,courtAxis+2600*Math.sin(bearing));   /* 比山遠，才不會飄在山前面 */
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
  // others (velocity prediction + smooth interpolation + what they do + punch knockback)
  const nowMs=performance.now(), nowEpoch=Date.now(), rAlpha=1-Math.exp(-30*dt), yAlpha=1-Math.exp(-18*dt);
  let swung=0;
  for(const [oid,o] of others){ const p=o.p; const s=num(p.s,-1); let x=num(p.x), z=num(p.z), r=num(p.r), y=(p.cy!=null&&isFinite(p.cy))?+p.cy:num(p.fy)>0?num(p.fy)-1.6:floorY(x,z);   /* cy: down in the 暗河 */
    const tw=s>=0?teaWalk(s,false,p):null;   /* fetching water for the tea */ if(tw){ x=tw.x; z=tw.z; r=tw.yaw; y=floorY(x,z); } else if(s>=0&&SEATS[s]){ const P=seatPlace(SEATS[s]); x=P.x; z=P.z; r=P.yaw; y=P.y; }
    else if(o.trk&&o.trk.q.length){ const q=trkAt(o.trk,dt,nowMs); x=q.x; z=q.z; r=q.r; y=p.cy!=null&&isFinite(p.cy)?+p.cy:q.y>0?q.y-1.6:floorY(x,z); }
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
    const g=o.av.g, px=g.position.x, pz=g.position.z;
    if(o.hitResetTimer>0){ o.hitResetTimer-=dt; if(o.hitResetTimer<=0) o.hitStreak=0; }
    if(o.knockTime>0){
      o.knockTime=Math.max(0,o.knockTime-dt);
      const nx=g.position.x+(o.knockVx||0)*dt, nz=g.position.z+(o.knockVz||0)*dt;
      if(walkable(nx,g.position.z)) g.position.x=nx;
      if(walkable(g.position.x,nz)) g.position.z=nz;
    } else {
      const dSq=(x-g.position.x)**2+(z-g.position.z)**2;
      if(dSq>36){ g.position.x=x; g.position.z=z; } else { const k=o.trk?rAlpha:1-Math.exp(-16*dt); g.position.x+=(x-g.position.x)*k; g.position.z+=(z-g.position.z)*k; }
    }
    if(o.fallenTimer>0){ o.fallenTimer=Math.max(0,o.fallenTimer-dt); g.rotation.x=-Math.PI/2; g.position.y=0.2; }
    else {
      g.rotation.x=o.knockTime>0?-0.22:0;
      o.by=(o.by??g.position.y); o.by+=(y-o.by)*Math.min(1,dt*8); g.position.y=o.by+(o.jyNow||0);
    }
    let dy=r-g.rotation.y; dy=Math.atan2(Math.sin(dy),Math.cos(dy)); g.rotation.y+=dy*yAlpha;
    // the figure walks as fast as it is seen to move; what it holds, eats, drinks and smokes comes from its presence
    { const mx=(g.position.x-px)/Math.max(dt,.001), mz=(g.position.z-pz)/Math.max(dt,.001), jump=mx*mx+mz*mz>900, a=1-Math.exp(-10*dt); o.wx=(o.wx||0)+((jump?0:mx)-(o.wx||0))*a; o.wz=(o.wz||0)+((jump?0:mz)-(o.wz||0))*a;
      // times on another computer's clock: from when the news arrived
      const since=(key,at)=>{ if(at>0&&o[key]!==at){ o[key]=at; o[key+'L']=Math.abs(nowEpoch-at)<12000?nowMs:-1e9; } return at>0?(nowMs-o[key+'L'])/1000:99; };
      const sp=p.sp&&typeof p.sp==='object'?p.sp:null, sip=since('sipK',sp?num(sp.a):0), bi=Array.isArray(p.bi)?p.bi:null, bt=since('biK',bi?num(bi[2]):0), em=Array.isArray(p.em)?p.em:null, st0=s>=0&&!tw&&!(o.fallenTimer>0)?SEATS[s]:null; let emT=em?since('emK',num(em[1])):0; if(emT>1e4) emT=Math.max(0,nowEpoch-num(em[1]))/1000;
      const D=doing({vx:o.wx,vz:o.wz,yaw:g.rotation.y,seat:st0?s:-1,jy:o.jyNow,fly:num(p.fy)>0,crouch:p.cr===1||!!tw?.low,posture:cleanLook(p.av).p,face:EXPR.includes(p.fc)?p.fc:'',emote:em&&(EMOTES.includes(em[0])||em[0]==='give'||em[0]==='bai')&&emT<120?[em[0],emT]:null,
        smoke:num(p.sm)>0?[(nowEpoch-num(p.sm))/1000,SMOKE_TYPES.includes(p.sk)?p.sk:'cig']:null,dk:tw?-1:num(p.dk,-1),sn:tw?-1:num(p.sn,-1),bt:tw?-1:num(p.bt,-1),...HAND.coffeeOf(sp&&/^cf/.test(str(sp.k,20))?sp:null,sip),dkAt:o.av.cup.getWorldPosition(new THREE.Vector3()),snAt:o.av.snack.getWorldPosition(new THREE.Vector3()),
        bi:bi?[num(bi[0]),num(bi[1],1),bt,str(bi[3],1),str(bi[4],24),Array.isArray(bi[5])?new THREE.Vector3(num(bi[5][0]),num(bi[5][1]),num(bi[5][2])):null]:null});
      poseLie(o.av,st0);
      const av=o.av, sn=num(p.sn,-1), rest=!!D.spot&&D.spot[0]>0, ty=rest?D.spot[1]-y:0;
      av.cup.visible=rest&&num(p.dk,-1)>=0&&!!DRINKS[p.dk]; if(av.cup.visible){ av.cup.position.set(.2,ty-.045,-D.spot[0]+.06); const q=HAND.coffeeOf(sp&&/^cf/.test(str(sp.k,20))?sp:null,sip); HAND.setCup(av.cup,p.dk,q.dl,q.sip); }
      if(av.snI!==sn){ av.snI=sn; g.remove(av.snack); av.snack=snackMesh(SNACKS[sn]?sn:-1); g.add(av.snack); } av.snack.visible=rest&&!(bi&&bi[3]==='s'&&HAND.snackAway(sn,bt)); if(av.snack.visible) av.snack.position.set(-.2,ty-.04,-D.spot[0]+.04);
      D.st.tools=teaTools(g,st0||tw?s:-1,false,p); window.__birdOn?.(oid,g,D.st);
      av.tag.position.y=1.95-.36*av.P.s.crouch+(st0?0:av.P.up); holdSmoke(av,D.st.smoke);
      // cloth and hair swing by their own weight on the few who are near; far away, one frame in six will do
      const far=(g.position.x-ME.x)**2+(g.position.z-ME.z)**2; D.st.stiff=far>100||swung>=(QUALITY.mode==='light'||POCKET?2:6); if(!D.st.stiff) swung++;
      av.lag=(av.lag||0)+dt; if(far<1600||av.lag>.1){ poseFigure(av,D.st,D.want,Math.min(.1,av.lag)); restLie(av); av.lag=0; } } }
  // seat cushions show occupancy
  presT+=dt; if(presT>0.12){ presT=0; pushPresence(); }
  tickExtras(dt); tickLights(dt);
}
// free: along a path already found, only walkable() counts (a seat's own spot may touch the chair)
function tryMove(dx,dz,free){ const ok=free?walkable:(x,z)=>bodyStep(x,z)&&!catStop(x,z), go=(a,b)=>{ if(!ok(ME.x+a,ME.z+b)||folkStop(ME.x+a,ME.z+b)) return false; ME.x+=a; ME.z+=b; return true; };
  if(go(dx,dz)) return true; const met=folkStop(ME.x+dx,ME.z+dz); if(!met) return go(dx,0)||go(0,dz);
  // somebody there: round them
  for(const a of [.8,-.8,1.35,-1.35]){ const c=Math.cos(a), s=Math.sin(a); if(go(dx*c-dz*s,dx*s+dz*c)) return true; } return free&&ok(ME.x+dx,ME.z+dz); }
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
  const t=m.map; const sig=[m.type,m.color?m.color.getHex():'',m.roughness,m.metalness,m.emissive?m.emissive.getHex():'',m.emissiveIntensity,m.side,m.transparent,m.opacity,m.flatShading,m.toneMapped,m.fog,m.depthWrite,m.alphaTest,m.vertexColors,m.envMap?m.envMap.uuid+m.envMapIntensity:'',m.emissiveMap?m.emissiveMap.uuid:'',
    t?t.source.uuid+','+t.wrapS+','+t.wrapT+','+t.colorSpace+','+t.anisotropy+','+t.flipY:''].join('|');
  let uv=null; if(t){ if(t.matrixAutoUpdate) t.updateMatrix(); const e=t.matrix.elements; if(!(e[0]===1&&e[4]===1&&e[6]===0&&e[7]===0&&e[1]===0&&e[3]===0)) uv=t.matrix.clone(); }
  let c=canonMats.get(sig); if(!c){ c=m; if(uv){ c=m.clone(); c.map=t.clone(); c.map.repeat.set(1,1); c.map.offset.set(0,0); c.map.rotation=0; c.map.updateMatrix(); } canonMats.set(sig,c); }
  return {m:c,uv}; }
// {% endraw %}

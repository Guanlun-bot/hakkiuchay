// {% raw %}
/* ================= 全鄉地圖（N）、飛行、傳送門 =================
   N opens 斗安東半部土地利用推定圖 (vr/douan-map.html) in a frame: the township as it is being redesigned, with every house,
   shop, road and bus line. Click a place and 「傳送到這裡」 takes you there through a portal: a ring of light where you stand
   and where you come out, which the others in the room see too. The map and the land are not the same design yet (the
   land is still the November one), so a place on the map may look different when you arrive.
   Flying: press Space twice quickly to take off or to land; Space climbs, Z sinks, Shift is fast. Others see you in
   the air. On a phone: the 飛行 / 地圖 buttons. Words in _data/vr.yml › npc (tmap.*, fly.*, tp.*, twp.<place>). */
{
const R2=Math.SQRT1_2;
const PN=id=>NT('twp.'+id)||id, PD=id=>NT('twp.'+id,1)||'';
// ---- the portal: a ring of light, a column, sparks; seen by everyone in the room
const PORTAL=(()=>{ const live=[];
  const glowT=textCanvas(64,256,(g,w,h)=>{ const gr=g.createLinearGradient(0,h,0,0); gr.addColorStop(0,'rgba(255,240,200,.9)'); gr.addColorStop(.3,'rgba(180,220,255,.45)'); gr.addColorStop(1,'rgba(160,200,255,0)'); g.fillStyle=gr; g.fillRect(0,0,w,h); });
  const burst=(x,z)=>{ const y=floorY(x,z), G=new THREE.Group(); G.position.set(x,y,z); scene.add(G);
    const ringM=new THREE.MeshBasicMaterial({color:0xbfe3ff,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const ring=new THREE.Mesh(new THREE.TorusGeometry(1,.06,8,48),ringM); ring.rotation.x=Math.PI/2; ring.position.y=.05; G.add(ring);
    const ring2=new THREE.Mesh(new THREE.TorusGeometry(1,.03,6,48),ringM.clone()); ring2.rotation.x=Math.PI/2; ring2.position.y=1.1; G.add(ring2);
    const colM=new THREE.MeshBasicMaterial({map:glowT,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});
    const col=new THREE.Mesh(new THREE.CylinderGeometry(.9,.9,6,24,1,true),colM); col.position.y=3; G.add(col);
    const N=90, pos=new Float32Array(N*3), vel=[]; for(let i=0;i<N;i++){ const a=Math.random()*6.283, r=.2+Math.random()*.9; pos.set([Math.cos(a)*r,Math.random()*.4,Math.sin(a)*r],i*3); vel.push([Math.cos(a)*(.3+Math.random()),1.5+Math.random()*3,Math.sin(a)*(.3+Math.random())]); }
    const pg=new THREE.BufferGeometry(); pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
    const pm=new THREE.PointsMaterial({color:0xe8f4ff,size:.12,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}); const pts=new THREE.Points(pg,pm); G.add(pts);
    const light=new THREE.PointLight(0xbfe3ff,0,14,2); light.position.y=1.5; G.add(light);
    live.push({G,ring,ring2,col,pts,pos,vel,light,t0:performance.now()}); };
  ZL_ANIM.push(dt=>{ dt=dt||.016; const now=performance.now();
    for(let i=live.length-1;i>=0;i--){ const P=live[i], k=(now-P.t0)/1600;
      if(k>=1){ scene.remove(P.G); P.G.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material) o.material.dispose(); }); live.splice(i,1); continue; }
      const out=Math.sin(Math.min(1,k*1.4)*Math.PI);
      P.ring.scale.setScalar(.4+k*2.2); P.ring.material.opacity=.9*(1-k); P.ring2.scale.setScalar(1.6-k); P.ring2.position.y=.3+k*2.6; P.ring2.material.opacity=.7*(1-k);
      P.col.material.opacity=.75*out; P.col.scale.set(1-.6*k,1,1-.6*k); P.light.intensity=6*out;
      for(let j=0;j<P.vel.length;j++){ P.pos[j*3]+=P.vel[j][0]*dt; P.pos[j*3+1]+=P.vel[j][1]*dt; P.pos[j*3+2]+=P.vel[j][2]*dt; } P.pts.geometry.attributes.position.needsUpdate=true; P.pts.material.opacity=1-k; } });
  // the screen: a swirl closing in, a flash, opening out
  const fx=document.createElement('div'); fx.id='tpfx'; document.body.appendChild(fx);
  const st=document.createElement('style'); st.textContent=`#tpfx{position:fixed;inset:0;pointer-events:none;z-index:60;opacity:0;
    background:radial-gradient(circle at 50% 50%,rgba(255,255,255,0) 0,rgba(255,255,255,0) var(--r),rgba(205,232,255,.92) calc(var(--r) + 6%),rgba(12,26,48,.96) calc(var(--r) + 30%)),
      repeating-conic-gradient(from var(--a),rgba(170,210,255,.0) 0deg,rgba(170,210,255,.28) 8deg,rgba(170,210,255,0) 16deg);background-blend-mode:screen}
    #tpfx.go{animation:tpin .65s ease-in forwards} #tpfx.back{animation:tpout .8s ease-out forwards}
    @property --r{syntax:'<percentage>';inherits:false;initial-value:120%} @property --a{syntax:'<angle>';inherits:false;initial-value:0deg}
    @keyframes tpin{0%{opacity:0;--r:120%;--a:0deg}100%{opacity:1;--r:0%;--a:200deg}} @keyframes tpout{0%{opacity:1;--r:0%;--a:200deg;filter:brightness(2.2)}100%{opacity:0;--r:130%;--a:420deg;filter:brightness(1)}}`;
  document.head.appendChild(st);
  // where to come out: the nearest place you can stand (a spiral out to 60 m)
  const spot=(x,z)=>{ if(walkable(x,z)) return {x,z}; for(let r=1.5;r<=60;r+=1.5) for(let a=0;a<6.283;a+=Math.max(.12,1.5/r)){ const px=x+Math.cos(a)*r, pz=z+Math.sin(a)*r; if(walkable(px,pz)) return {x:px,z:pz}; } return null; };
  let busy=false;
  const go=(x,z,name)=>{ if(busy) return false; const to=spot(x,z); if(!to){ toast(NT('tmap.far'),3500); return false; } busy=true;
    const from={x:ME.x,z:ME.z}; burst(from.x,from.z); try{ NET.bcast&&NET.bcast({k:'tp',a:[+from.x.toFixed(1),+from.z.toFixed(1)],b:[+to.x.toFixed(1),+to.z.toFixed(1)]}); }catch{}
    fx.className=''; void fx.offsetWidth; fx.className='go';
    setTimeout(()=>{ if(ME.seat>=0) standUp(); ME.x=to.x; ME.z=to.z; ME.path=[]; ME.targetYaw=null; ME.afterArrive=null; if(ME.fly) ME.fy=floorY(to.x,to.z)+1.6; ME.eb=floorY(to.x,to.z)+1.6; ME.jv=0; ME.jy=0;
      if(VIEW.mode!=='walk') setView('walk'); pushPresence(true); burst(to.x,to.z); fx.className='back'; if(name) toast(NT('tp.arrive').replace('{地}',name),3500); setTimeout(()=>{ busy=false; },900); },680);
    return true; };
  window.__tpRecv=(d)=>{ if(!d||d.k!=='tp'||!Array.isArray(d.a)||!Array.isArray(d.b)) return; const ok=v=>Array.isArray(v)&&v.length===2&&v.every(n=>typeof n==='number'&&isFinite(n));
    if(!ok(d.a)||!ok(d.b)) return; burst(d.a[0],d.a[1]); setTimeout(()=>burst(d.b[0],d.b[1]),680); };
  return {burst,go}; })();
window.__portal=PORTAL;

// ---- the map: N opens 斗安東半部土地利用推定圖 (vr/douan-map.html, the same map as the gazetteer's working map) in a frame.
// It is drawn in kilometres east and south of the house; it sends {type:'hakkiuchay:teleport', x, z, name} in the game's own
// coordinates (metres, +x north-east, +z south-east, the house at 0,0) and the portal takes you there. While it is open the
// game sends {type:'hakkiuchay:player', x, z, yaw} twice a second, and the map draws you as a blue arrow. N or Esc in the
// map closes it. Only messages from this site's own frame are taken.
const TMAP=(()=>{ let open=false, fr=null, timer=0; const SRC=new URL('douan-map.html?embed=1',location.href).href;
  const box=document.createElement('div'); box.id='tmap'; box.innerHTML=`<div class="tm-head"><b></b><span></span><button class="tm-x" type="button"></button></div><div class="tm-body"></div>`;
  document.body.appendChild(box);
  const st=document.createElement('style'); st.textContent=`#tmap{position:fixed;inset:4vh 4vw;z-index:55;display:none;flex-direction:column;background:var(--paper,#f4f1ea);color:var(--ink,#2b2622);border:1px solid rgba(0,0,0,.25);box-shadow:0 10px 40px rgba(0,0,0,.35);font-family:"Noto Serif TC",serif}
    #tmap.on{display:flex} #tmap .tm-head{display:flex;align-items:baseline;gap:1em;padding:.5em .9em;border-bottom:1px solid rgba(0,0,0,.15)} #tmap .tm-head b{font-size:1.1em;letter-spacing:.15em} #tmap .tm-head span{font-size:.8em;opacity:.7;flex:1}
    #tmap .tm-x{font:inherit;background:none;border:1px solid rgba(0,0,0,.3);padding:.15em .8em;cursor:pointer;color:inherit}
    #tmap .tm-body{flex:1;display:flex;min-height:0} #tmap iframe{flex:1;width:100%;height:100%;border:0;background:#d9d3c0}
    @media (max-width:700px){ #tmap{inset:0} }
    #flybtns{position:fixed;left:10px;bottom:150px;z-index:40;display:flex;flex-direction:column;gap:6px} #flybtns button{font:14px "Noto Serif TC",serif;padding:.45em .7em;background:rgba(244,241,234,.85);border:1px solid rgba(0,0,0,.25);color:#2b2622}`;
  document.head.appendChild(st);
  const send=()=>{ if(!open||!fr||!fr.contentWindow) return; try{ fr.contentWindow.postMessage({type:'hakkiuchay:player',x:+ME.x.toFixed(1),z:+ME.z.toFixed(1),yaw:+(ME.yaw||0).toFixed(3)},location.origin); }catch{} };
  addEventListener('message',e=>{ if(!fr||e.source!==fr.contentWindow||e.origin!==location.origin) return; const m=e.data||{};
    if(m.type==='hakkiuchay:ready') send();
    else if(m.type==='hakkiuchay:close') close();
    else if(m.type==='hakkiuchay:teleport'){ const x=+m.x, z=+m.z; if(!isFinite(x)||!isFinite(z)||Math.abs(x)>40000||Math.abs(z)>40000) return; if(PORTAL.go(x,z,String(m.name||'').slice(0,40))) close(); } });
  function show(){ open=true; box.classList.add('on'); box.querySelector('.tm-head b').textContent=NT('tmap.title')||'斗安鄉全圖'; box.querySelector('.tm-head span').textContent=NT('tmap.title',1)||''; box.querySelector('.tm-x').textContent=NT('tmap.close')||'×';
    try{ document.exitPointerLock?.(); }catch{}
    if(!fr){ fr=document.createElement('iframe'); fr.src=SRC; fr.title=NT('tmap.title')||'斗安鄉全圖'; fr.setAttribute('allow','fullscreen; clipboard-write'); box.querySelector('.tm-body').appendChild(fr); }
    clearInterval(timer); timer=setInterval(send,500); send(); setTimeout(()=>{ try{ fr.focus(); }catch{} },60); }
  function close(){ open=false; box.classList.remove('on'); clearInterval(timer); try{ fr&&fr.blur(); window.focus(); }catch{} }
  const toggle=()=>open?close():show();
  box.querySelector('.tm-x').onclick=()=>close();
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&open) close(); });
  return {toggle,show,close,isOpen:()=>open}; })();
window.__tmap=TMAP;

// ---- flying
ME.fly=false; ME.fy=0;
const FLY={last:0,up:false,down:false};
const setFly=on=>{ if(!!on===ME.fly) return;
  if(on){ if(ME.seat>=0) standUp(); ME.fly=true; ME.fy=(ME.eye||floorY(ME.x,ME.z)+1.6)+.4; ME.jv=0; ME.jy=0; if(ME.crouch) ME.crouch=false; toast(NT('fly.on'),5000); }
  else { if(!walkable(ME.x,ME.z)){ toast(NT('fly.nofloor'),3500); return; } ME.fly=false; ME.eb=ME.fy; toast(NT('fly.off'),2000); }
  flyBtns(); pushPresence(true); };
window.__setFly=setFly;
addEventListener('keydown',e=>{ if(e.target.tagName==='INPUT'||e.target.tagName==='SELECT'||e.target.tagName==='TEXTAREA') return; if(!window.__entered) return;
  if(e.key===' '){ const now=e.timeStamp||performance.now(); if(!e.repeat&&now-FLY.last<320){ FLY.last=0; FLY.up=false; setFly(!ME.fly); e.preventDefault(); e.stopImmediatePropagation(); return; } if(!e.repeat) FLY.last=now;
    if(ME.fly){ FLY.up=true; e.preventDefault(); e.stopImmediatePropagation(); } return; }
  if(ME.fly&&e.key.toLowerCase()==='z'){ FLY.down=true; e.preventDefault(); e.stopImmediatePropagation(); return; }
  if(e.key.toLowerCase()==='n'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){ e.preventDefault(); e.stopImmediatePropagation(); TMAP.toggle(); } },true);
addEventListener('keyup',e=>{ if(e.key===' ') FLY.up=false; if(e.key.toLowerCase()==='z') FLY.down=false; });
addEventListener('blur',()=>{ FLY.up=FLY.down=false; });
window.__flyStep=dt=>{ const v=(keys.has('shift')?40:8)*dt; if(FLY.up) ME.fy+=v; if(FLY.down) ME.fy-=v; const fl=floorY(ME.x,ME.z)+.9; if(ME.fy<fl) ME.fy=fl; if(ME.fy>3500) ME.fy=3500; };
// phones: buttons for the map and for flying (hold ▲ ▼ to climb and sink)
const FB=document.createElement('div'); FB.id='flybtns'; if(isTouch) document.body.appendChild(FB);
function flyBtns(){ if(!isTouch) return; FB.innerHTML=`<button type="button" data-k="map">${esc(NT('tmap.btn')||'地圖')}</button><button type="button" data-k="fly">${esc(NT('fly.btn',ME.fly?1:0)||'飛行')}</button>`+(ME.fly?`<button type="button" data-k="up">▲</button><button type="button" data-k="down">▼</button>`:''); }
FB.addEventListener('click',e=>{ const k=e.target.dataset&&e.target.dataset.k; if(k==='map') TMAP.toggle(); if(k==='fly') setFly(!ME.fly); });
for(const [ev,on] of [['pointerdown',true],['pointerup',false],['pointerleave',false],['pointercancel',false]]) FB.addEventListener(ev,e=>{ const k=e.target.dataset&&e.target.dataset.k; if(k==='up') FLY.up=on; if(k==='down') FLY.down=on; });
flyBtns(); FB.style.display='none';
// each frame: the buttons only once inside; the sky's sun and moon go with the eye; the near plane opens out up high
const _sd=new THREE.Vector3(), _cp=new THREE.Vector3(); let nearNow=camera.near;
ZL_ANIM.push(()=>{ FB.style.display=window.__entered&&!renderer.xr.isPresenting?'flex':'none';
  camera.getWorldPosition(_cp);
  _sd.copy(daylight.position).sub(daylight.target.position).normalize(); sunDisk.position.copy(_sd).multiplyScalar(86).add(_cp);
  if(moon.userData.lastSet&&moon.position.equals(moon.userData.lastSet)) _sd.copy(moon.position).sub(moon.userData.lastCam); else _sd.copy(moon.position).sub(skyCenter);
  const mr=_sd.length()||1; _sd.multiplyScalar(1/mr); moon.position.copy(_sd).multiplyScalar(mr).add(_cp); moon.userData.lastSet=moon.position.clone(); moon.userData.lastCam=_cp.clone();
  const h=ME.fly?ME.fy-floorY(ME.x,ME.z):0, want=ME.fly?Math.min(2.5,Math.max(.05,h*.01)):.05; if(Math.abs(want-nearNow)>.02){ nearNow=want; camera.near=want; camera.updateProjectionMatrix(); } });
}
// {% endraw %}

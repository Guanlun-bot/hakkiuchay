/* 學鳩齋線上書齋：衣櫃（門口與宅內「名字・裝扮」共用）
   左邊是會動的人物（figure.js），可以拖著轉、走走看；右邊每一樣都先畫成小圖，看著挑。
   window.HK_WARDROBE({stage, get, cards}) → {start, stop, refresh, view, walk, thumbs}
   stage: the box the figure stands in; get(): {look, color}; nothing is drawn while the wardrobe is closed. */
window.HK_WARDROBE=({stage,get})=>{
  let T3=null, VF=null, loading=null, R=null, scene, cam, fig=null, key='', raf=0, on=false, last=0, turn=-.5, turnTo=-.5, walking=false, tab='wear', drag=null;
  let tR=null, tScene, tCam, queue=[], cache=new Map();
  const TURN={wear:-.5,low:-.5,shoe:-.7,hair:-.62,face:-.25,body:-.5,acc:-.5}, reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // where the camera looks: [height of what it looks at, height of the picture there]
  const SHOT={wear:[1.08,2.42],low:[1.08,2.42],shoe:[.3,1.15],hair:[1.4,1.1],face:[1.47,.72],body:[1.08,2.42],acc:[1.08,2.42]}; let shot=[...SHOT.wear];
  // a tall person's head is higher: close pictures of it follow
  const lift=(P,[y,h])=>[y+(y>1.2?P.up:0),h];
  const lights=s=>{ s.add(new T3.HemisphereLight(0xfff8ec,0xb5a894,1.75)); const k=new T3.DirectionalLight(0xfff1dc,2.1); k.position.set(-1.6,2.6,-2.4); s.add(k); const f=new T3.DirectionalLight(0xdfe8f2,.6); f.position.set(2.2,1.4,1.6); s.add(f); };
  const aim=(c,[y,h],asp)=>{ c.fov=22; c.aspect=asp; const d=h/2/Math.tan(c.fov*Math.PI/360); c.position.set(0,y+h*.03,-d); c.lookAt(0,y,0); c.updateProjectionMatrix(); };
  const load=()=>loading||(loading=import('three').then(m=>{ T3=m; VF=window.HK_FIGURE(T3); }));
  // stiff: the cloth goes straight to where it hangs, as it does for people far away; the figure that walks about lets it swing
  const make=(look,color,st={},n=30)=>{ const P=VF.build(look,color); for(let i=0;i<n;i++) VF.tick(P,{posture:look.p,stiff:true,...st},1/20); return P; };
  function setup(){ if(R) return; R=new T3.WebGLRenderer({antialias:true,alpha:true}); R.setPixelRatio(Math.min(2,devicePixelRatio||1)); R.domElement.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:grab'; stage.append(R.domElement); scene=new T3.Scene(); lights(scene); cam=new T3.PerspectiveCamera(); size();
    const el=R.domElement; el.onpointerdown=e=>{ drag=e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor='grabbing'; }; el.onpointermove=e=>{ if(drag==null) return; turn=turnTo=turnTo+(e.clientX-drag)*.011; drag=e.clientX; }; el.onpointerup=el.onpointercancel=()=>{ drag=null; el.style.cursor='grab'; }; }
  function size(){ if(!R) return; const w=stage.clientWidth, h=stage.clientHeight; if(w&&h) R.setSize(w,h,false); }
  function refresh(){ if(!T3||!R) return; const {look,color}=get(), k=JSON.stringify(look)+color; if(k===key) return; key=k; const old=fig; fig=make(look,color,{},old?0:30); if(old){ fig.s.ph=old.s.ph; fig.s.v=old.s.v; scene.remove(old.g); VF.dispose(old); } scene.add(fig.g); }
  function frame(now){ if(!on) return; raf=requestAnimationFrame(frame); if(document.hidden) return; const dt=Math.min(.05,(now-last)/1000||.016); last=now;
    const e=1-Math.exp(-dt*7), to=walking||!fig?SHOT.wear:lift(fig,SHOT[tab]||SHOT.wear); shot[0]+=(to[0]-shot[0])*e; shot[1]+=(to[1]-shot[1])*e; turn+=(turnTo-turn)*e; aim(cam,shot,stage.clientWidth/Math.max(1,stage.clientHeight));
    if(fig){ fig.g.rotation.y=turn; VF.tick(fig,{posture:get().look.p,vf:walking?1.45:0},dt); R.render(scene,cam); } drawThumbs(); }
  // ---- the small pictures: drawn a few at a time, kept until what they show changes
  function setupT(){ if(tR) return; tR=new T3.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}); tR.setPixelRatio(1); tR.setSize(200,260,false); tScene=new T3.Scene(); lights(tScene); tCam=new T3.PerspectiveCamera(); }
  const TA=200/260, NEAR={hs:[1.5,.56],h:[1.5,.56],hp:[1.52,.5],er:[1.52,.42],x:[1.545,.38],f:[1.545,.38],m:[1.53,.38],nk:[1.4,.56],sh:[.1,.4],pt:[.5,1.16]}, NEAR_A={phones:[1.4,.72],none:[1.4,.72],book:[.95,.95],fan:[.95,.95],watch:[.95,.95],backpack:[1.1,1]}, tShot=(cat,id)=>NEAR[cat]||(cat==='a'?NEAR_A[id]||[1.1,.95]:[.86,1.86]);
  const LEFT=['book','fan','watch'], RIGHT=['bag','cross'], tTurn=(cat,id)=>cat==='hp'?(id==='ribbon'?2.5:id==='flower'?.95:-.95):cat==='er'?-.9:cat==='x'||cat==='m'||cat==='nk'?-.12:cat==='f'?-.3:cat==='sh'||cat==='hs'?-.75:id==='backpack'||id==='behind'?2.5:RIGHT.includes(id)?-.75:LEFT.includes(id)?.7:-.5;
  function thumbs(list){ // [{img, cat, id}]
    queue=[]; const {look,color}=get(); for(const q of list){ const l=window.HK_LOOK.put({...look},q.cat,q.id); if(q.cat==='hs'||q.cat==='hp') l.h='none'; const k=q.cat+JSON.stringify(l)+color, hit=cache.get(k); if(hit) q.img.src=hit; else queue.push({...q,l,color,k}); } }
  function drawThumbs(){ const t0=performance.now(); while(queue.length&&performance.now()-t0<9){ setupT(); const q=queue.shift(), P=make(q.l,q.color,{},24); P.g.rotation.y=tTurn(q.cat,q.id); tScene.add(P.g); aim(tCam,lift(P,tShot(q.cat,q.id)),TA); tR.render(tScene,tCam); const u=tR.domElement.toDataURL('image/webp',.9); tScene.remove(P.g); VF.dispose(P); if(cache.size>400) cache.clear(); cache.set(q.k,u); q.img.src=u; } }
  addEventListener('resize',size);
  return { refresh, thumbs, walk(v){ walking=v??!walking; return walking; },
    view(k,cat,id){ tab=k; if(!walking||id) turnTo=id&&['backpack','behind','ribbon','flower','bag','cross',...LEFT].includes(id)?tTurn(cat,id):TURN[k]; if(reduce) turn=turnTo; },
    async start(){ if(on) return; on=true; await load(); if(!on) return; setup(); size(); refresh(); last=performance.now(); cancelAnimationFrame(raf); raf=requestAnimationFrame(frame); },
    // closed: the graphics card gets all of it back for the house
    stop(){ on=false; cancelAnimationFrame(raf); queue=[]; if(fig){ scene.remove(fig.g); VF.dispose(fig); fig=null; key=''; } for(const r of [R,tR]) if(r){ r.dispose(); r.forceContextLoss(); r.domElement.remove(); } R=tR=null; } };
};

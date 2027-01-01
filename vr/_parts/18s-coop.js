// {% raw %}
/* ================= 前埕：雞舍「五徳居」和貞姨照顧雞鵝、餵小黑的工作 =================
   前埕東南角一間三開間的小房子：上層住雞，下層兩個磚拱門是鵝睡的地方，飼料和水都在裡面；靠大門那一側是產蛋箱。旁邊高架是長尾雞的。
   木作、磚券、瓦、門、蛋都在 vr/fowl.bin（tools/make-fowl.mjs 照 tools/coop-model.js 排出來的）；紅磚牆和石條用遊戲自己的材質，匾用全宅的隸書。雞鵝在 18t-fowl.js。
   門、蛋、鵝出門的時間都跟著後台 plan.yu（貞姨的作息）走，所以每個人看到的一樣；那幾件工作沒寫在作息裡就用這裡的預設時間。 */
for(const [key,title,body] of [
  ['fwcoop','五徳居','雞舍。上層住雞，下層兩個拱門是鵝睡的地方，飼料和水都放在裡面。古人說雞有五德：文、武、勇、仁、信。早上貞姨開門放牠們出來，天黑以前自己會回去。'],
  ['fwnest','產蛋箱','三格鋪稻草的產蛋箱，開在靠大門這一側，掀開蓋子就撿得到。貞姨早上撿一次，送到灶腳給鴻師。']]) if(!VRT[key]||!String(VRT[key].body||'').trim()) VRT[key]={key,title,body};
// 雞鵝和雞舍的頂點：{名字:{…常數, P,M,N,U,K,I}}
const FOWLBIN=fetch('fowl.bin?v=2').then(r=>{ if(!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(b=>{ const n=new DataView(b).getUint32(0,true), H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))), out={}; let o=0;
  const take=(T,k)=>{ const a=new T(b,4+n+o,k); o+=Math.ceil(a.byteLength/4)*4; return a; };
  for(const h of H){ o=h.o; h.P=take(Int16Array,h.v*3); if(h.bird) h.M=take(Int16Array,h.v*3); h.N=take(Int8Array,h.v*4); h.U=take(Uint16Array,h.v*2); h.K=take(Uint8Array,h.v*4); h.I=take(Uint16Array,h.i); out[h.name]=h; } return out; });
FOWLBIN.catch(e=>console.warn('fowl',e)); LATE.push(FOWLBIN.catch(()=>{}));

const COOP=(()=>{
  const {Q,T,MAKE,PROP,WET,ACT,at,haul}=CHORES, yu=NPC.yu, V=THREE.Vector3;
  const X0=51.0,X1=52.86,Z0=19.2,Z1=23.4,F=.96, ZA=20.6,ZB=22.0, ARC=[19.93,22.67];
  // ------------------------------------------------------------ the clock: seconds since midnight in Taipei, and the times in 貞姨's day
  const nowS=()=>((Date.now()/1000+MEAL_SHIFT*60+28800)%86400+86400)%86400, job=(k,a,b)=>{ const e=(OPLAN.yu||[]).find(e=>e.k===k); return e?[e.a*60,e.b*60]:[a*60,b*60]; };
  const K={open:'開雞舍添飼料換水',out:'趕鵝去塘邊',egg:'撿蛋送灶腳',clean:'清雞舍換稻草',feed:'添飼料換水',home:'帶鵝回來關雞舍',dog:'餵狗'};
  const W={open:job(K.open,390,410),out:job(K.out,410,440),egg:job(K.egg,580,600),clean:job(K.clean,820,840),feed:job(K.feed,995,1010),home:job(K.home,1040,1060)};
  const TM={open:W.open[0]+90,gooseOut:Math.max(W.open[0]+150,W.out[0]+240),hensIn:W.home[0]-120,gooseHome:W.home[0]+240,shut:W.home[0]+720};
  const isOpen=()=>{ const s=nowS(); return s>=TM.open&&s<TM.shut; };
  // eggs in the nests: laid through the early morning, one by one into her basket, and gone after that hour
  const eggs=()=>{ const s=nowS(), a=5.5*3600, b=W.egg[0]+420, d=taipeiNow().day; return s<a||s>=b&&!yu.eggN||yu.eggAt===d||yu.eggDone===d?0:yu.eggN?Math.max(0,8-Math.floor(yu.eggN/2.3)):Math.min(8,1+Math.floor((s-a)/Math.max(600,W.egg[0]-a)*8)); };

  // ------------------------------------------------------------ the house
  const root=new THREE.Group(); scene.add(root); NPC_DYN.push(root);
  const add=(g,m,x=0,y=0,z=0)=>{ const o=new THREE.Mesh(g,m); o.position.set(x,y,z); o.castShadow=o.receiveShadow=true; o.userData={type:'fwcoop'}; scene.add(o); pickables.push(o); return o; }, slab=(x0,x1,y0,y1,z0,z1,m)=>add(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
  { const bk=(w,h)=>mBrick(w*1.2,h*1.5), y1=F-.07; slab(X0-.05,X1+.02,0,.1,Z0-.05,Z1,stone); slab(X1-.12,X1,.1,y1,Z0,Z1,bk(3.3,.8)); slab(X0+.13,X1-.12,.1,y1,Z0,Z0+.13,bk(1.4,.8)); slab(X0+.13,X1-.12,.1,y1,Z1-.13,Z1,bk(1.4,.8));
    const s=new THREE.Shape(), AR=.37, SPR=.4; s.moveTo(Z0,.1); s.lineTo(Z1,.1); s.lineTo(Z1,y1); s.lineTo(Z0,y1); s.closePath(); for(const c of ARC){ const h=new THREE.Path(); h.moveTo(c-AR,.101); h.lineTo(c-AR,SPR); h.absarc(c,SPR,AR,Math.PI,0,true); h.lineTo(c+AR,.101); h.closePath(); s.holes.push(h); }
    const front=add(new THREE.ExtrudeGeometry(s,{depth:.13,bevelEnabled:false,curveSegments:14}),mBrick(1.2,1.5),X0+.13); front.rotation.y=-Math.PI/2;
    for(const z of [Z0+.03,ZA,ZB,Z1-.03]) slab(X0-.035,X0+.04,.1,y1,z-.06,z+.06,stone); slab(X0-.06,X1+.03,y1,F,Z0-.05,Z1+.02,stone); }
  OB(X0-.38,X1+.2,Z0-.36,Z1+.1); OB(49.42,X0-.36,21.1,21.5); OB(48.86,49.14,23.24,23.56);
  // the plaque, right to left, in the hand of all the others
  { const cv=document.createElement('canvas'); cv.width=1024; cv.height=400; const q=cv.getContext('2d'), draw=()=>{ q.fillStyle='#7a5a2e'; q.fillRect(0,0,1024,400); q.fillStyle='#1f1915'; q.fillRect(28,28,968,344); q.fillStyle='#c9a45c'; q.font='248px Reisho,ReishoFull'; q.textAlign='center'; q.textBaseline='middle'; [...String(VRT.fwcoop.title||'五徳居').replace(/德/g,'徳').slice(0,3)].reverse().forEach((t,i,L)=>q.fillText(t,512+(i-(L.length-1)/2)*306,210)); };
    draw(); const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; LATE.push(document.fonts.load('40px Reisho','五徳居').then(()=>{ draw(); t.needsUpdate=true; }).catch(()=>{}));
    const p=new THREE.Mesh(new THREE.PlaneGeometry(.46,.18),new THREE.MeshStandardMaterial({map:t,roughness:.6})); p.rotation.y=-Math.PI/2; p.position.set(X0-.062,1.875,(Z0+Z1)/2); p.userData={type:'fwcoop'}; root.add(p); pickables.push(p); }
  // wood, tiles, arches: one drawing for what stands still, one for the doors, one for the lid, one for the eggs
  const grain=(()=>{ let sd=1; const R=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; }, c=document.createElement('canvas'); c.width=512; c.height=256; const q=c.getContext('2d'); q.fillStyle='#f6f3ee'; q.fillRect(0,0,512,256); for(let i=0;i<420;i++){ const y=R()*256,a=.04+R()*.11,f=1+Math.floor(R()*2),am=R()*5,ph=R()*6; q.lineWidth=.5+R()*1.6; q.strokeStyle=R()<.75?`rgba(60,34,16,${a})`:`rgba(255,248,232,${a})`; q.beginPath(); for(let x=0;x<=512;x+=16){ const Y=y+Math.sin(x/512*6.283*f+ph)*am; x?q.lineTo(x,Y):q.moveTo(x,Y); } q.stroke(); }
    q.fillStyle='#ffffff'; q.fillRect(0,250,6,6);   // what is not wood takes its colour from this corner
    const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; })();
  const MAT=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,side:THREE.DoubleSide,map:grain}), lin=[...Array(256)].map((_,i)=>{ const c=i/255; return Math.round((c<.04045?c/12.92:Math.pow((c+.055)/1.055,2.4))*65535); });
  const geo=h=>{ const g=new THREE.BufferGeometry(), n=h.v, P=new Float32Array(n*3), U=new Float32Array(n*2), C=new Uint16Array(n*3), N=new Int8Array(n*4); for(let i=0;i<n*3;i++) P[i]=h.P[i]*h.s/32767; for(let i=0;i<n*2;i++) U[i]=h.U[i]*h.us/65535; for(let i=0;i<n;i++) for(let k=0;k<3;k++){ C[i*3+k]=lin[h.K[i*4+k]]; N[i*4+k]=h.N[i*4+k]; }
    g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setAttribute('color',new THREE.BufferAttribute(C,3,true)); g.setAttribute('normal',new THREE.BufferAttribute(N,4,true)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(h.I),1)); return g; };
  const mesh={}, made=FOWLBIN.then(G=>{ for(const k of ['still','open','shut','eggs','lidup','liddown']){ const m=mesh[k]=new THREE.Mesh(geo(G['coop.'+k]),MAT); m.castShadow=m.receiveShadow=true; m.userData={type:/lid|egg/.test(k)?'fwnest':'fwcoop'}; root.add(m); if(k!=='eggs') pickables.push(m); }
    { const m=new THREE.Mesh(geo(G['coop.den']),MAT); m.castShadow=m.receiveShadow=true; m.userData={type:'dogden'}; root.add(m); pickables.push(m); }   // 小黑的狗屋（18nb-doghouse.js）
    for(const k of ['basket','straw','pan']) hand[k]=geo(G['coop.'+k]); set(); }); LATE.push(made.catch(()=>{}));
  const hand={}, held=k=>g=>{ made.then(()=>{ const m=new THREE.Mesh(hand[k],MAT); m.castShadow=true; m.raycast=()=>{}; g.add(m); }); };
  let state=''; function set(){ if(!mesh.eggs) return; const o=isOpen(), n=eggs(), up=yu.act==='eggs'||yu.act==='straw'&&yu.fp&&yu.fp.nest, s=[o,n,up].join(); if(s===state) return; state=s; mesh.open.visible=o; mesh.shut.visible=!o; mesh.lidup.visible=!!up; mesh.liddown.visible=!up; mesh.eggs.visible=n>0; mesh.eggs.geometry.setDrawRange(0,mesh.eggs.geometry.index.count/8*n); }

  // ------------------------------------------------------------ 貞姨's six jobs
  Object.assign(PROP,{eggs:held('basket'),straw:held('straw')});
  // a bamboo as long as she is tall, held low and out to the side to turn the geese
  MAKE.goad=g=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(.006,.014,2.3,7),new THREE.MeshStandardMaterial({color:0xb9a25a,roughness:.6})); m.position.set(0,.72,0); g.add(m); };
  MAKE.pan=held('pan'); MAKE.basket=held('basket');
  Object.assign(NHAND_ACT,{
    // the lid is up: one hand goes into the straw and brings the eggs over to the basket on the other arm
    eggs:(n,w)=>{ const f=(w/3.6)%1, sm=THREE.MathUtils.smoothstep, u=sm(f,.1,.35)-sm(f,.55,.8), x=.16-.10*u+.1*Math.sin(Math.floor(w/3.6)*2.1)*u; handTo(n,1,{at:at(n,.3+.27*u,x-.05,1.16-.06*u),n:[-.2,-.95,0],g:[-.2,-.3,-.95],sh:u>.8||f>.5&&f<.85?'pinch':'cup'}); handTo(n,0,{p:[.18,1.0,-.24],n:[-.2,.95,0],g:[-.5,.1,-.85],sh:'grip',grip:true}); handHold(n,0,CHORES.kit(n,'basket'),hv(0,-.26,0),hq(0,0,0)); },
    // straw taken out by the armful and new put in
    straw:(n,w)=>{ const q=Math.sin(w*1.7), h=n.wh||.3; for(const i of [0,1]) handTo(n,i,{at:at(n,.5+.08*q*(i?1:-1),(i?1:-1)*.14,h+.05+.05*Math.sin(w*1.7+i*2)),n:[i?-.7:.7,-.5,0],g:[-.1,-.4,-.9],sh:'open'}); } });
  for(const a of ['eggs','straw']){ ACT.add(a); D_WORK.add(a); }
  const DOOR=Q(50.28,20.62,51.4,20.62,1.12,'feed'), WATER=Q(50.28,21.98,51.4,21.98,1.1,'pour'), LOW=Q(50.36,19.93,51.3,19.93,.3,'feed'), LOWW=Q(50.36,20.05,51.2,20.12,.55,'pour'), NEST=Q(51.95,18.3,51.95,19.1,1.05,'eggs');
  const now=()=>Date.now(), day=()=>taipeiNow().day, stay=(n,p,act,ms)=>{ if(Math.hypot(n.x-p.x,n.z-p.z)>.3) npcGo(n,p,k=>{ if(p.f) npcFace(k,p.f); k.fp=p.f; k.wh=p.h||null; k.act=act; k.busyUntil=now()+ms; }); else { if(p.f) npcFace(n,p.f); n.fp=p.f; n.wh=p.h||null; n.act=act; n.busyUntil=now()+ms; } return true; };
  TASKS[K.open]=T([DOOR,WATER,LOW,LOWW],'feed',20000); TASKS[K.feed]=T([DOOR,WATER,LOW,LOWW],'feed',20000);
  TASKS[K.clean]=T([Object.assign({},LOW,{act:'straw'}),Q(50.36,22.6,51.3,22.6,.3,'straw'),Object.assign({},DOOR,{act:'touch'}),Object.assign(Q(51.95,18.3,51.95,19.1,1.05,'straw'),{f:{x:51.95,z:19.1,nest:true}}),Q(49.7,19.4,50.8,19.8,null,'broom')],'straw',26000); { const go=haul({haul:'straw',from:Q(50.4,11.6,52.6,11.4),to:Q(50.36,19.93,51.3,19.93)},K.clean); TASKS[K.clean].pre=n=>{ const d=K.clean+day(); if(n.strawDone===d) return false; n.strawDone=d; return go(n); }; }
  // the eggs, once a day: gather them, carry them to the kitchen, then back to the gate
  TASKS[K.egg]={run:n=>{ const d=day(); if(n.eggDone===d) return false; if(!(n.eggAt===d)) return stay(n,NEST,'eggs',1500)&&(n.act==='eggs'?(n.eggN=(n.eggN||0)+1)>18&&(n.eggAt=d,n.eggN=0):0,true); n.prop='eggs'; CHORES.propFor(n,'eggs'); npcGo(n,Q(43.6,2.9),k=>{ npcFace(k,{x:44.4,z:4}); k.act='unload'; k.busyUntil=now()+4000; k.next=()=>{ k.prop=null; k.eggDone=day(); k.busyUntil=0; }; }); return true; }};
  // with the geese: she waits by the arches or on the bank, walks behind the last of them at their pace, and stands a while at the end
  const drive=out=>n=>{ const D=window.__GEESE; if(!D) return false; const s=nowS(), t0=out?TM.gooseOut:TM.gooseHome, t1=t0+D.long, key=day()+out; if(n.gooseDone===key) return false;
    if(s<t0+3) return stay(n,out?Q(49.5,18.3,50.8,20):Q(94.6,16.2,100,15.4),'idle',2500);
    if(s>t1+25){ n.gooseDone=key; if(!out) return stay(n,Q(50.34,20.0,51,20),'touch',14000); return false; }
    // the way they go, from where she is now
    const L=D.way(out); let i=0, b=1e9; L.forEach((p,k)=>{ const e=Math.hypot(p.x-n.x,p.z-n.z); if(e<b){ b=e; i=k; } }); if(b>4){ npcGo(n,L[i],k=>{ k.act='idle'; k.busyUntil=0; }); return true; }
    if(i>=L.length-2){ npcFace(n,out?{x:n.x+4,z:n.z}:{x:51,z:20.5}); n.act='idle'; n.busyUntil=now()+4000; return true; }
    n.path=L.slice(i+1).map(p=>({x:p.x,z:p.z})); n.goal={...n.path[n.path.length-1]}; n.then=k=>{ k.act='idle'; k.busyUntil=0; }; n.stuck=0; n.act='walk'; return true; };
  TASKS[K.out]={run:drive(true)}; TASKS[K.home]={run:drive(false)};
  // 小黑的早晚兩頓：作息裡每寫一次「餵狗」就餵一次，盛飯、換水，做完就回去顧門。她沒空（或沒人在線上）時過四分鐘盆裡一樣有飯
  const MEALS=(OPLAN.yu||[]).filter(e=>e.k===K.dog).map(e=>e.a*60), slot=()=>{ const s=nowS(); let b=null; for(const a of MEALS.length?MEALS:[405*60,1005*60]) if(s>=a&&s-a<3000) b={k:day()+a,q:s-a}; return b; };
  const FD=Q(51.98,DOGMEAL.zf+.02,DOGMEAL.x+.46,DOGMEAL.zf+.02,.3), WT=Q(51.98,DOGMEAL.zw,DOGMEAL.x+.46,DOGMEAL.zw,.3);
  NHAND_ACT.dogfood=(n,w)=>{ const u=THREE.MathUtils.smoothstep((n._df||0),2.2,4), q=Math.sin(w*5)*u; handTo(n,1,{at:at(n,.36,.15,.42+.05*u),n:[-1,.2,0],g:[-.2,-.2,-1],sh:'grip',grip:true}); handTo(n,0,{at:at(n,.36,-.15,.42+.05*u),n:[1,.2,0],g:[.2,-.2,-1],sh:'grip',grip:true}); handHold(n,1,CHORES.kit(n,'pan'),hv(0,-.05,0),hq(-.95*u+.05*q,0,0)); };
  ACT.add('dogfood'); D_WORK.add('dogfood');
  TASKS[K.dog]={run:n=>{ const m=slot(); if(!m||n.dogDone===m.k) return false; if(n.dogAt!==m.k){ npcGo(n,FD,k=>{ npcFace(k,FD.f); k.fp=FD.f; k.wh=FD.h; k.act='dogfood'; k.busyUntil=now()+9000; k.next=()=>{ k.dogAt=m.k; k.busyUntil=0; }; }); return true; }
    npcGo(n,WT,k=>{ npcFace(k,WT.f); k.fp=WT.f; k.wh=.62; k.act='pour'; k.busyUntil=now()+7000; k.next=()=>{ k.dogDone=m.k; k.busyUntil=0; }; }); return true; }};
  let fed='', mt=performance.now(); ZL_ANIM.push(()=>{ const t=performance.now(), dt=Math.min(.2,(t-mt)/1000); mt=t; const m=slot(), n=yu, on=n.act==='dogfood', D=DOGMEAL; n._df=on?(n._df||0)+dt:0; if(on&&n._df>2.8&&m){ D.food=Math.min(1,D.food+dt*.4); fed=m.k; } if(m&&fed!==m.k&&m.q>240){ fed=m.k; D.food=1; }
    D.call=on||n.task===K.dog&&Math.hypot(n.x-WT.x,n.z-WT.z)<1.1; if(window.__dogEats?.()) D.food=Math.max(0,D.food-dt/24); if(!m) D.food=0; D.show(); });
  WET[K.out]='顧門';   // in the rain they find their own way; in the evening she still shuts them in
  const sp0=yu.speed; ZL_ANIM.push(()=>{ set(); const n=yu, g=n.task===K.out||n.task===K.home, D=window.__GEESE;
    if(g&&!n.pose&&!n.lie&&n.g.visible&&(n.act==='walk'||n.act==='idle')&&n.gooseDone!==day()+(n.task===K.out)){ handTo(n,1,{p:[.2,1.0,-.3],n:[-1,0,0],g:[-.1,-.3,-1],sh:'grip',grip:true}); handHold(n,1,CHORES.kit(n,'goad'),hv(0,0,0),hq(-1.25,.12+.1*Math.sin(performance.now()/900),0)); }
    // behind the flock: as fast as they go, a little more when she has fallen back
    let v=sp0; if(g&&D&&n.act==='walk'&&D.moving()){ const e=D.behind(n,n.task===K.out); if(e!=null) v=Math.max(.08,Math.min(1.25,D.speed+(e-1.7)*.5)); } if(n.speed!==v) n.speed=v; });
  return {nowS,TM,W,K,isOpen,ARC,F,X0,X1,Z0,Z1,made,yu}; })();
// {% endraw %}

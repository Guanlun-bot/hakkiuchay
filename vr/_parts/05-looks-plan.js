// {% raw %}
/* ================= v45: who you are (name, figure, clothes, accessory), a cigarette, the door of 學鳩齋, the whole compound in plan ================= */
// ---- looks: gender, outfit, accessory; shared with everyone as presence `av`
const cleanLook=l=>window.HK_LOOK.clean(l);
var myLook=cleanLook((()=>{ try{ return JSON.parse(LS.get('hk-look')||'null'); }catch{ return null; } })());
/* the visitors' figures come from ../figure.js, the same one the wardrobe at the gate draws: build a look, then tick it
   every frame with what the person is doing. Here: what each one holds, and where that comes from. */
const FIG=window.HK_FIGURE(THREE);
const FOOD_KIND={box:'cake',bar:'bar',bag:'bag',popcorn:'tub',can:'can',bottle:'can',pack:'can',juice:'can',cfroll:'cake',churu:'churu'};   // SNACKS shape → how it is held
// something that stands on its base, turned to stand upright in a closed hand; `mid`: gripped halfway up
const upright=(m,mid)=>{ const w=new THREE.Group(), t=new THREE.Group(); t.rotation.x=-Math.PI/2; if(mid) t.position.z=mid; t.add(m); w.add(t); return w; };
function heldThing(key){ const [k,n]=key.split(':'), i=+n;
  if(k==='cup'){ const c=new THREE.Group(); classicCup(c,0,0,0,{saucer:false}); return {obj:upright(c),kind:'cup'}; }
  if(k==='chop') return {obj:FIG.food(i?'fork':'chop'),kind:'chop'};
  if(k==='piece') return {obj:FIG.food('cake',0xe6d3ac,0xb98a52,0xe6d3ac),kind:'cake'};
  if(k==='bt'){ const b=window.__cineDrink.bottleOf(i), h=new THREE.Box3().setFromObject(b).max.y; return {obj:upright(b,h/2),kind:'can',top:h/2}; }
  const [, ,shape,col]=SNACKS[i], kind=FOOD_KIND[shape];
  if(shape==='popcorn') return {obj:upright(snackMesh(i)),kind};
  if(shape==='bottle'||shape==='pack'||shape==='juice'){ const h=shape==='bottle'?.2:shape==='juice'?.13:.1; return {obj:upright(snackMesh(i),h/2),kind,top:h/2}; }
  return {obj:FIG.food(kind,col,new THREE.Color(col).multiplyScalar(.72).getHex()),kind}; }
const freeThing=o=>{ o.removeFromParent(); o.traverse(m=>{ if(m.isMesh) m.geometry.dispose(); }); };
// put a figure (av.P) into its pose, with `want`: [{key, bite, sip, dur, left}] in its hands
function poseFigure(av,st,want,dt){ const P=av.P; if(!P) return;
  for(const [k,t] of av.things) if(!want.some(w=>w.key===k)){ freeThing(t.obj); av.things.delete(k); }
  st.held=want.map(w=>{ let t=av.things.get(w.key); if(!t){ t=heldThing(w.key); t.hand=-2; av.things.set(w.key,t); } t.obj.children[0]&&w.left!=null&&t.obj.userData.setLeft?.(w.left); return {kind:t.kind,top:t.top,bite:w.bite,sip:w.sip,dur:w.dur}; });
  FIG.tick(P,st,dt);
  want.forEach((w,i)=>{ const t=av.things.get(w.key), h=P.slot[i]; if(t.hand===h) return; t.hand=h; if(h>=0){ FIG.hold(P,h,t.obj,t.kind); t.obj.scale.x=h?1:-1; } t.obj.visible=h>=0; }); }
function dressFigure(av,color,look,opt){ const L=cleanLook(look), k=JSON.stringify(L)+color; if(av.look===k) return false; av.look=k; const old=av.P;
  for(const t of av.things.values()){ t.obj.removeFromParent(); t.hand=-2; } if(av.smoke){ av.smoke.R.removeFromParent(); av.smoke.in=''; }
  av.P=FIG.build(L,color,opt); av.fig=av.P.g; av.g.add(av.P.g); if(old){ av.g.remove(old.g); FIG.dispose(old); } return true; }
function makeAvatar(color,look){ const g=new THREE.Group();
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false,transparent:true})); tag.scale.set(0.9,0.26,1); tag.position.y=1.95; tag.renderOrder=5; g.add(tag);
  const hit=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,1.7,8),new THREE.MeshBasicMaterial({visible:false})); hit.position.y=.85; g.add(hit);   // only for the fist's aim
  const cup=classicCup(g,.2,.88,-.34,{saucer:true}); cup.visible=false;   // on the table before a seat
  const av={g,P:null,tag,cup,snack:new THREE.Group(),snI:-1,things:new Map(),smoke:smokeRig(g),key:'',look:''}; g.add(av.snack); setAvatarLook(av,color,look); scene.add(g); return av; }
function setAvatarLook(av,color,look){ dressFigure(av,color,look); }
const EMOTE_T={bow:2.7,clap:3,give:1.4};   // the others last until the person moves
/* what someone is doing, for poseFigure: d = {x,z speed, yaw, seat (index), jy, fly, crouch, emote [id, sec], smoke [sec, type], dk, sn, bt, sip (sec), bi [left, before, sec, what]} */
function doing(d){ const st={air:d.jy||0,fly:!!d.fly,crouch:!!d.crouch,posture:d.posture}, s=Math.sin(d.yaw), c=Math.cos(d.yaw); st.vf=-(d.vx*s+d.vz*c); st.vs=d.vx*c-d.vz*s;
  const S=d.seat>=0?SEATS[d.seat]:null, spot=S&&SEAT_SPOT[S.kind];
  if(S&&SEAT_KIND[S.kind].lie) return {st:{vf:0,vs:0,noBlob:true},want:[],spot:null};   // in bed: straight, nothing in the hands; poseLie lays the figure down
  if(S) st.seat=seatShape(S);
  if(d.emote&&!(d.emote[1]>EMOTE_T[d.emote[0]])&&!(S&&d.emote[0]!=='give'&&d.emote[0]!=='clap')) st.emote=d.emote;
  if(d.smoke&&d.smoke[0]>=0&&d.smoke[0]<SMOKE_T) st.smoke={t:d.smoke[0],type:d.smoke[1]};
  const want=[], b=d.bi, age=b?b[2]:99, left=b?(age<.75?b[1]:b[0]):1, what=b&&b[3];
  if(d.bt>=0&&window.__cineDrink) want.push({key:'bt:'+d.bt,sip:what==='b'?age:99,dur:2});
  if(d.dk>=0&&DRINKS[d.dk]&&!d.cupOnTable&&!(spot&&!(d.sip<2.4))) want.push({key:'cup:0',sip:d.sip,dur:2.4});
  const sn=SNACKS[d.sn], k=sn&&FOOD_KIND[sn[2]]; if(k&&!(spot&&!(what==='s'&&age<2))) want.push(k==='can'?{key:'sn:'+d.sn,sip:what==='s'?age:99,dur:2}:{key:'sn:'+d.sn,bite:what==='s'?age:99,left:what==='s'?left:1});
  if((what==='m'||what==='p')&&age<1.7) want.push({key:what==='m'?(TABLEFUL.west()?'chop:1':'chop:0'):'piece:0',bite:age,left:age<.75?1:.5});
  return {st,want,spot}; }

// ---- smoking: a silver case, a lighter's flame, the ember and smoke; ~2½ minutes a cigarette, shared as presence `sm`
var mySmoke=0; const SMOKE_T=150;
const smokeMat=()=>{ const m=steamMatBase.clone(); m.color=new THREE.Color(0xd8d6d2); m.opacity=0; return m; };
// four things to smoke, all lit with a match: 紙菸 a cigarette, 菸斗 a briar pipe, 雪茄 a cigar, 旱菸桿 a long pipe with a
// small brass bowl. In the rig, x runs from the mouth end (0) out to where it burns. The match flares, is held to the tip,
// then shaken out.
var mySmokeType=(()=>{ try{ return localStorage.getItem('hk-smoke-type')||'cig'; }catch{ return 'cig'; } })();
const SMOKE_TYPES=['cig','pipe','cigar','longpipe'];
// lights that come and go (a match, the flash of the portal): never lamps of their own, for one lamp more or less means every shader in the
// house made again. tickLights (20) lends each a place of the seven while it burns
const PASSING=new Set();
function smokeRig(parent){ const R=new THREE.Group(); parent.add(R); R.visible=false;
  const M_=(c,r=.7,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
  const C=(r1,r2,h,m,seg=10)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m); return o; };
  const tools={}, ember=new THREE.Mesh(new THREE.SphereGeometry(.0055,8,6),new THREE.MeshBasicMaterial({color:0xff6a1a}));
  { const g=new THREE.Group(); const paper=C(.0045,.0045,.07,M_(0xf6f3ec,.85)); paper.rotation.z=Math.PI/2; paper.position.x=.035; g.add(paper); const f=C(.0047,.0047,.022,M_(0xc89a5a,.8)); f.rotation.z=Math.PI/2; f.position.x=-.011; g.add(f); tools.cig={g,burn:paper,tip:.071,len:.07}; }
  { const g=new THREE.Group(), wood=M_(0x5a2f1a,.4); const st=C(.004,.0055,.08,M_(0x1a1715,.3)); st.rotation.z=Math.PI/2; st.position.x=.03; g.add(st);
    const bowl=C(.016,.013,.04,wood,14); bowl.position.set(.075,.012,0); g.add(bowl); const rim=C(.012,.012,.002,M_(0x241008,.9)); rim.position.set(.075,.032,0); g.add(rim); tools.pipe={g,tip:[.075,.033,0]}; }
  { const g=new THREE.Group(); const body=C(.0085,.009,.12,M_(0x6b4226,.75)); body.rotation.z=Math.PI/2; body.position.x=.06; g.add(body); const band=C(.0092,.0092,.012,M_(0xb0302a,.4,{metalness:.3})); band.rotation.z=Math.PI/2; band.position.x=.018; g.add(band); tools.cigar={g,burn:body,tip:.121,len:.12}; }
  { const g=new THREE.Group(); const jade=C(.005,.005,.03,M_(0x6f9a7a,.3)); jade.rotation.z=Math.PI/2; jade.position.x=.015; g.add(jade); const stem=C(.0045,.0045,.36,M_(0x3a2416,.6)); stem.rotation.z=Math.PI/2; stem.position.x=.21; g.add(stem);
    const bowl=C(.011,.008,.022,M_(0xb8913e,.35,{metalness:.7}),12); bowl.position.set(.395,.009,0); g.add(bowl); tools.longpipe={g,tip:[.395,.021,0]}; }
  for(const k in tools){ R.add(tools[k].g); tools[k].g.visible=false; }
  R.add(ember);
  // the match
  const match=new THREE.Group(); R.add(match); const stick=C(.0018,.0018,.05,M_(0xe6d2a6,.8),6); stick.rotation.z=Math.PI/2; stick.position.x=-.025; match.add(stick);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.0035,8,6),M_(0x8a1f1f,.6)); match.add(head);
  const flame=new THREE.Mesh(new THREE.ConeGeometry(.006,.026,8),new THREE.MeshBasicMaterial({color:0xffb347,transparent:true,opacity:.92,depthWrite:false})); flame.position.y=.012; match.add(flame);
  const glow=new THREE.PointLight(0xff9a40,0,1.2,2); match.add(glow); if(parent!==FPV.g){ glow.visible=false; PASSING.add(glow); }
  const puffs=[]; for(let i=0;i<10;i++){ const s=new THREE.Sprite(smokeMat()); scene.add(s); puffs.push({s,t:1,v:new THREE.Vector3()}); }
  return {R,tools,ember,match,head,flame,glow,puffs,next:0,type:null}; }
function setSmokeType(S,type){ if(!SMOKE_TYPES.includes(type)) type='cig'; if(S.type===type) return; S.type=type; for(const k in S.tools) S.tools[k].g.visible=k===type; }
const _tip=new THREE.Vector3();
// t: seconds since starting (-1 when not smoking). The match flares at 1.1, is at the tip 1.6–2.25, then shaken out;
// smoke rises from the tip after that, and there is a draw every nine seconds (figure.js moves the hand to the same clock)
function poseSmoke(S,t,dt,mouth){ const on=t>=0&&t<SMOKE_T; S.R.visible=on; if(!on){ for(const p of S.puffs) p.s.material.opacity=0; S.glow.intensity=0; return; }
  const T=S.tools[S.type]||S.tools.cig, burnt=Math.min(1,t/SMOKE_T);
  let tip;
  if(T.burn){ T.burn.scale.y=1-burnt*.6; T.burn.position.x=(T===S.tools.cig?.035:.06)-burnt*.3*T.len; tip=[T.tip-burnt*.6*T.len,0,0]; } else tip=T.tip;
  S.ember.position.set(tip[0],tip[1],tip[2]);
  S.match.visible=t>1.1&&t<2.6;
  if(S.match.visible){ let x,y,z, f;
    if(t<1.6){ const k=(t-1.1)/.5; x=tip[0]+.035*(1-k); y=tip[1]-.012-.04*(1-k); z=tip[2]+.03*(1-k); f=1.6-k*.6; }   // the flare, brought up behind the other hand
    else if(t<2.25){ x=tip[0]; y=tip[1]-.012; z=tip[2]; f=1; }
    else { x=tip[0]+.02*Math.sin(t*60); y=tip[1]-.02; z=tip[2]+.01; f=Math.max(0,1-(t-2.25)*6); }   // shaken out
    S.match.position.set(x,y,z); S.flame.visible=f>0; S.flame.scale.set(f,f*(1+.15*Math.sin(t*40)),f); S.glow.intensity=.05*f; } else S.glow.intensity=0;
  S.ember.visible=t>2.0;
  const draw=(t%9)<1.2&&t>3; S.ember.material.color.setHex(draw?0xffb050:0xff5a10); S.ember.scale.setScalar((draw?1.4:1)*(S.type==='pipe'?1.6:1));
  S.ember.getWorldPosition(_tip);
  S.next-=dt; if(t>2.4&&S.next<=0){ S.next=S.type==='cig'?.28:.4; const p=S.puffs.find(p=>p.t>=1); if(p){ p.t=0; p.big=false; p.s.position.copy(_tip);
      // the wind carries the smoke
      const w=typeof windAt==='function'?windAt(performance.now()/1000)*.03:0; p.v.set((Math.random()-.5)*.02+Math.cos(WIND.dir)*w,.12,(Math.random()-.5)*.02+Math.sin(WIND.dir)*w); } }
  if(t>3&&(t%9)>2.2&&(t%9)<2.2+dt*1.01&&mouth){ for(let i=0;i<(S.type==='cigar'?4:3);i++){ const p=S.puffs.find(p=>p.t>=1); if(!p) break; p.t=0; p.big=true; p.s.position.copy(mouth.p); p.v.copy(mouth.f).multiplyScalar(.25+i*.05).add(new THREE.Vector3(0,.05,0)); } }
  for(const p of S.puffs){ if(p.t>=1){ p.s.material.opacity=0; continue; } p.t+=dt/(p.big?2.6:3.2); p.s.position.addScaledVector(p.v,dt); p.v.y+=dt*.02; p.v.multiplyScalar(1-dt*.4);
    p.s.material.opacity=(p.big?.5:.4)*Math.sin(Math.min(1,p.t)*Math.PI); p.s.scale.setScalar((p.big?.07:.03)+p.t*(p.big?.4:.26)); } }
// first person: my own arms, from the same figure, hung from the camera at eye height; only the arm that is doing something shows
const FPV={g:new THREE.Group(),P:null,things:new Map(),smoke:null,look:''}; FPV.g.position.set(0,-1.57,0); FPV.g.visible=false; camera.add(FPV.g); FPV.smoke=smokeRig(FPV.g);
function myDoing(){ const now=Date.now(), b=FOOD.bi; return doing({vx:ME.vx||0,vz:ME.vz||0,yaw:ME.yaw,seat:ME.seat,jy:ME.jy,fly:ME.fly,crouch:ME.crouch,posture:myLook.p,emote:myEmote?[myEmote[0],(now-myEmote[1])/1000]:null,smoke:mySmoke?[(now-mySmoke)/1000,mySmokeType]:null,
  dk:myDrink,cupOnTable:ME.seat>=0&&myCup.visible,sn:mySnack,bt:window.__cineBt??-1,sip:mySip?(now-mySip.a)/1000:99,bi:b?[b[0],b[1],(now-b[2])/1000,b[3]]:null}); }
function tickFPV(dt){ const on=VIEW.mode==='walk'&&!VIEW.thirdPerson; let D=null; if(on){ D=myDoing(); D.st.fp=true; D.st.punch=punchAnimTimer>0?punchAnimTimer/.22:0; if(D.st.emote&&D.st.emote[0]!=='give') D.st.emote=null; const w=window.__petHand?.(FPV.g); if(w) D.st.pet=w; window.__birdHand?.(FPV.g,D.st); }
  const show=!!D&&(D.want.length>0||!!D.st.smoke||D.st.punch>0||!!D.st.pet||!!D.st.perch); FPV.g.visible=show; if(!show) return; dressFigure(FPV,myColor,myLook,{arms:true}); holdSmoke(FPV,D.st.smoke); poseFigure(FPV,D.st,D.want,dt); FPV.P.arm.forEach((a,i)=>{ a.visible=!!FPV.P.busy[i]||(i===1&&D.st.punch>0); }); }
// what is smoked sits between the fingers of the right hand
function holdSmoke(av,s){ const S=av.smoke, k=s?s.type:''; if(S.in===k||!k) return; S.in=k; FIG.hold(av.P,1,S.R,k,true); }
function toggleSmoke(){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); }catch{}
  if(mySmoke&&(Date.now()-mySmoke)/1000<SMOKE_T){ mySmoke=0; pushPresence(); toast('把菸捻熄了。'); return; }
  mySmoke=Date.now(); pushPresence(); toast(SMOKE_TXT[mySmokeType][0],2500); noiseBurst(.03,2600,6,.06,.15);
  // the match: a scratch along the strip, the flare's hiss, then shaken out
  setTimeout(()=>{ noiseBurst(.18,3200,1.4,.07); },800); setTimeout(()=>{ noiseBurst(.45,1100,.6,.05,.02); toast(SMOKE_TXT[mySmokeType][1],3000); },1200); setTimeout(()=>noiseBurst(.08,1800,2,.03),2300); }
const SMOKE_TXT={cig:['從菸盒取出一支菸。','劃一根火柴，點著了。'],pipe:['填好菸斗。','火柴湊近菸斗，吸了幾口，點著了。'],cigar:['剪開一支雪茄。','火柴慢慢轉著烤雪茄頭，點著了。'],longpipe:['旱菸桿裝上一撮菸絲。','劃一根火柴，湊到銅菸鍋上點著了。']};
const _mouth={p:new THREE.Vector3(),f:new THREE.Vector3()};
ZL_ANIM.push(dt=>{ const now=Date.now();
  // mine
  const t=mySmoke?(now-mySmoke)/1000:-1; if(mySmoke&&t>=SMOKE_T){ mySmoke=0; pushPresence(); toast('菸抽完了，捻熄在菸灰缸裡。'); }
  camera.getWorldPosition(_mouth.p); _mouth.p.y-=.08; _mouth.f.set(-Math.sin(ME.yaw),0,-Math.cos(ME.yaw)); _mouth.p.addScaledVector(_mouth.f,.15);
  const fp=VIEW.mode==='walk'&&!VIEW.thirdPerson;
  setSmokeType(FPV.smoke,mySmokeType); poseSmoke(FPV.smoke,fp&&FPV.g.visible?t:-1,dt,_mouth);
  const sb=$('#bSmoke'); if(sb){ sb.classList.toggle('on',!!mySmoke); }
  // in third person, and everyone else: out of the figure's own mouth
  const lips=av=>{ _mouth.p.set(0,-.055,-.13); av.P.head.localToWorld(_mouth.p); _mouth.f.set(-Math.sin(av.g.rotation.y),0,-Math.cos(av.g.rotation.y)); return _mouth; };
  if(ME.av){ setSmokeType(ME.av.smoke,mySmokeType); poseSmoke(ME.av.smoke,VIEW.mode==='walk'&&VIEW.thirdPerson?t:-1,dt,lips(ME.av)); }
  if(typeof others==='undefined') return;
  for(const [,o] of others){ const S=o.av.smoke, at=num(o.p.sm,0); setSmokeType(S,str(o.p.sk,10)||'cig'); poseSmoke(S,at>0?(now-at)/1000:-1,dt,lips(o.av)); } });

// ---- others' looks follow their presence
ZL_ANIM.push(()=>{ if(typeof others==='undefined') return; for(const [,o] of others){ const c=/^#[0-9a-f]{6}$/i.test(o.p.c)?o.p.c:'#888888'; setAvatarLook(o.av,c,o.p.av); } });

// ---- plan of the whole compound: name tags for everyone, yourself marked
function tickPlanLabels(){ const box=$('#planlabels'); if(!box) return; const on=VIEW.mode==='plan'; box.classList.toggle('hide',!on); if(!on) return;
  const W=innerWidth, H=innerHeight, v=new THREE.Vector3(), list=[{n:myName,c:myColor,x:ME.x,z:ME.z,me:true}];
  for(const [,o] of others){ const g=o.av.g; list.push({n:str(o.p.n,12)||'訪客',c:/^#[0-9a-f]{6}$/i.test(o.p.c)?o.p.c:'#888',x:g.position.x,z:g.position.z}); }
  while(box.children.length<list.length){ const d=document.createElement('div'); d.className='pl'; d.innerHTML='<i></i><span></span>'; box.appendChild(d); }
  [...box.children].forEach((d,i)=>{ const p=list[i]; if(!p){ d.style.display='none'; return; } v.set(p.x,1.2,p.z).project(camera); d.style.display=v.z<1?'':'none';
    d.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*H}px)`; d.firstChild.style.background=p.c; d.classList.toggle('me',!!p.me); const nm=p.me?p.n+'（你）':p.n; if(d.lastChild.textContent!==nm) d.lastChild.textContent=nm; }); }
ZL_ANIM.push(tickPlanLabels);

// {% endraw %}

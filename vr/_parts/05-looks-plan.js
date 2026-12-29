// {% raw %}
/* ================= v45: who you are (name, figure, clothes, accessory), a cigarette, the door of 學鳩齋, the whole compound in plan ================= */
// ---- looks: gender, outfit, accessory; shared with everyone as presence `av`
const cleanLook=l=>window.HK_LOOK.clean(l);
var myLook=cleanLook((()=>{ try{ return JSON.parse(LS.get('hk-look')||'null'); }catch{ return null; } })());
/* the visitors' figures come from ../figure.js, the same one the wardrobe at the gate draws: build a look, then tick it
   every frame with what the person is doing. Here: what each one holds, and where that comes from. */
const FIG=window.HK_FIGURE(THREE);
// something that stands on its base, turned to stand upright in a closed hand; `mid`: gripped halfway up
const upright=(m,mid)=>{ const w=new THREE.Group(), t=new THREE.Group(); t.rotation.x=-Math.PI/2; if(mid) t.position.z=mid; t.add(m); w.add(t); return w; };
// key: cup:<drink> a coffee, bt:<i> out of the fridge, sn:<i> what was taken from the cabinet, e:<code> a mouthful (HAND, 12c-in-hand.js)
function heldThing(key){ const [k,n]=key.split(':'), i=+n;
  return (k==='cup'?HAND.drinkIn(i):k==='bt'?HAND.bottleIn(window.__cineDrink.bottleOf(i)):k==='sn'?HAND.snackIn(i):HAND.thing(n))||{obj:new THREE.Group(),kind:''}; }
const freeThing=o=>{ o.removeFromParent(); o.traverse(m=>{ if(m.isMesh&&!m.userData.keep) m.geometry.dispose(); }); };
// put a figure (av.P) into its pose, with `want`: [{key, bite, sip, dur, left, src}] in its hands (src: where in the world it is taken from)
const _src=new THREE.Vector3(), _mid=new THREE.Vector3(0,1.2,0);
function poseFigure(av,st,want,dt){ const P=av.P; if(!P) return;
  for(const [k,t] of av.things) if(!want.some(w=>w.key===k)){ freeThing(t.obj); av.things.delete(k); }
  st.held=want.map(w=>{ let t=av.things.get(w.key); if(!t){ t=heldThing(w.key); t.hand=-2; av.things.set(w.key,t); } let src=null; if(w.src){ av.g.worldToLocal(_src.copy(w.src)); if(_src.z<.1&&_src.distanceTo(_mid)<1.5) src=_src.clone(); }
    return {kind:t.kind,top:t.top,r:t.r,mid:t.mid,tip:t.tip,bite:w.bite,sip:w.sip,dur:w.dur,left:w.left,src}; });
  st.sill=st.seat||st.fly||st.noBlob?null:sillAt(av.g.position.x,av.g.position.z,av.g.rotation.y);
  shoesOff(av,st);
  if(!(st.seat||st.fly||st.noBlob)) st.ground=groundFrom(av.g.position,av.g.rotation.y);
  FIG.tick(P,st,dt);
  want.forEach((w,i)=>{ const t=av.things.get(w.key), h=P.slot[i]; if(t.hand!==h){ t.hand=h; if(h>=0){ FIG.hold(P,h,t.obj,t.kind); t.obj.scale.x=h?1:-1; } } HAND.show(t,w,h>=0); }); }
function dressFigure(av,color,look,opt){ const L=cleanLook(look), k=JSON.stringify(L)+color+(opt&&opt.towel?'|towel':''); if(av.look===k) return false; av.look=k; const old=av.P;
  for(const t of av.things.values()){ t.obj.removeFromParent(); t.hand=-2; } if(av.smoke){ for(const o of [av.smoke.R,av.smoke.match,av.smoke.tin]) o.removeFromParent(); av.smoke.in=''; }
  av.P=FIG.build(L,color,opt); av.fig=av.P.g; av.g.add(av.P.g); if(old){ av.g.remove(old.g); FIG.dispose(old); } return true; }
function makeAvatar(color,look){ const g=new THREE.Group();
  const tag=new THREE.Sprite(new THREE.SpriteMaterial({depthTest:false,transparent:true})); tag.scale.set(0.9,0.26,1); tag.position.y=1.95; tag.renderOrder=5; g.add(tag);
  const hit=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,1.7,8),new THREE.MeshBasicMaterial({visible:false})); hit.position.y=.85; g.add(hit);   // only for the fist's aim
  const cup=new THREE.Group(); cup.visible=false; g.add(cup);   // on the table before a seat
  const av={g,P:null,tag,cup,snack:new THREE.Group(),snI:-1,things:new Map(),smoke:smokeRig(g),key:'',look:''}; g.add(av.snack); setAvatarLook(av,color,look); scene.add(g); return av; }
function setAvatarLook(av,color,look,towel){ dressFigure(av,color,look,{towel}); }
// in the bath (12) one wears a towel, as the household does: on from the glass door of the wet side, clothes again once out of the bathroom. Shared as presence `tw`
let myTowel=false; function towelStep(){ const x=ME.x, z=ME.z, room=!ME.fly&&!(typeof CAVE!=='undefined'&&CAVE.on)&&z>15.6&&z<23.6&&x<46.56&&x>41.92; const on=room&&(myTowel||x>43.6); if(on!==myTowel){ myTowel=on; pushPresence(); } }
// the ashtray within reach of a seat, in the figure's own frame (TRAYS: 03; laid out in 19b)
function trayNear(S){ if(S.trayN!==TRAYS.length){ S.trayN=TRAYS.length; S.tray=null; const p=seatPlace(S), c=Math.cos(p.yaw), s=Math.sin(p.yaw); let best=.72; for(const q of TRAYS){ const dx=q.x-p.x, dz=q.z-p.z, x=dx*c-dz*s, z=dx*s+dz*c, d=Math.hypot(x-.2,z); if(z<-.12&&d<best){ best=d; S.tray=new THREE.Vector3(x,q.y-p.y,z); } } } return S.tray; }
const EMOTE_T={bow:2.7,clap:3,give:1.4,bai:FIG.BAI_T};   // the others last until the person moves
/* what someone is doing, for poseFigure: d = {x,z speed, yaw, seat (index), jy, fly, crouch, face (an expression put on for now), emote [id, sec], smoke [sec, type], dk, sn, bt, sip (sec), dl (0–1 what is in the cup), dkAt, snAt (where the cup, the snack stand on the table, or null), bi [left, before, sec, what, code, from where]} */
function doing(d){ const st={air:d.jy||0,fly:!!d.fly,crouch:!!d.crouch,posture:d.posture,face:d.face||''}, s=Math.sin(d.yaw), c=Math.cos(d.yaw); st.vf=-(d.vx*s+d.vz*c); st.vs=d.vx*c-d.vz*s;
  const S=d.seat>=0?SEATS[d.seat]:null, spot=S&&SEAT_SPOT[S.kind];
  if(S&&SEAT_KIND[S.kind].lie) return {st:{vf:0,vs:0,noBlob:true},want:[],spot:null};   // in bed: straight, nothing in the hands; poseLie lays the figure down
  if(S) st.seat=seatShape(S); st.soak=!!S&&S.kind==='bath';
  if(d.emote&&!(d.emote[1]>EMOTE_T[d.emote[0]])&&!(S&&d.emote[0]!=='give'&&d.emote[0]!=='clap'&&!(d.emote[0]==='bai'&&st.seat.kneel))) st.emote=d.emote;
  if(d.smoke&&d.smoke[0]>=0&&d.smoke[0]<SMOKE_T) { st.smoke={t:d.smoke[0],type:d.smoke[1]}; st.tray=S?trayNear(S):null; }
  const want=[], b=d.bi, age=b?b[2]:99, left=b?(age<1.35?b[1]:b[0]):1, what=b&&b[3], rest=!!spot&&spot[0]>0;
  if(d.bt>=0&&window.__cineDrink) want.push({key:'bt:'+d.bt,sip:what==='b'?age:99,dur:2.4,left:what==='b'?left:1});
  // a coffee: carried, or up from its saucer for a sip; the ice of an affogato is eaten with a spoon
  if(d.dk>=0&&DRINKS[d.dk]){ const af=HAND.spooned(d.dk); if(!rest) want.push({key:'cup:'+d.dk,sip:af?99:d.sip,dur:2.4,left:d.dl}); else if(!af&&d.sip<HAND.SIP) want.push({key:'cup:'+d.dk,sip:d.sip,dur:HAND.SIP,left:d.dl,src:d.dkAt}); if(af&&d.sip<2.4) want.push({key:'e:af',bite:d.sip,src:rest?d.dkAt:null}); }
  const eats=(code,src)=>{ const w=HAND.way(code); if(!w) return; if(HAND.isDrink(w)) want.push({key:'e:'+code,sip:age,dur:HAND.BITE,left,src}); else { if(want.length+(st.smoke?1:0)>1) want.length=st.smoke?0:1; want.push({key:'e:'+code,bite:age,src}); } };
  if(HAND.isSnack(d.sn)){ const bit=what==='s'&&age<HAND.BITE, code=HAND.pieceOf(d.sn), full=want.length+(st.smoke?1:0)>0; if(!code){ if(!rest||bit) want.push({key:'sn:'+d.sn,[HAND.sips(d.sn)?'sip':'bite']:what==='s'?age:99,dur:HAND.BITE,left:what==='s'?left:1,src:rest?d.snAt:null}); }
    else { if(!rest&&!(bit&&full)&&want.length<2) want.push({key:'sn:'+d.sn}); if(bit) eats(code,rest?d.snAt:null); } }
  if((what==='m'||what==='p')&&b[4]){ if(age<HAND.BITE) eats(b[4],b[5]); if(what==='p') HAND.served(b); }
  return {st,want,spot}; }

// ---- smoking: a match, the ember, the ash and the smoke; ~2½ minutes a cigarette, shared as presence `sm`. What happens when is FIG.smokeAt(t)
//      (../figure.js), for the hands and for the smoke alike
var mySmoke=0; const SMOKE_T=FIG.SMOKE_T;
/* all the smoke there is, whoever smokes (visitors, 許總管, the ashtrays): one mesh of soft patches, one draw, none when nobody does.
   kind 0 smoke, 1 a glow (the match, the ember; added to what is behind), 2 a crumb of ash. A patch close before the eyes thins out */
const WISP=(()=>{ const N=120, L=[...Array(N)].map(()=>({t:1,T:0})); let at=0; const g=new THREE.InstancedBufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3)); g.setIndex([0,1,2,0,2,3]);
  const iP=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4), iD=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4); for(const a of [iP,iD]) a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iP',iP); g.setAttribute('iD',iD); g.instanceCount=0;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{uL:{value:1}},
    vertexShader:'attribute vec4 iP,iD; varying vec2 vU; varying vec4 vD; void main(){ vU=position.xy; vD=iD; float c=cos(iD.z),s=sin(iD.z); vec2 q=position.xy*iP.w; vec4 p=modelViewMatrix*vec4(iP.xyz,1.); if(iD.y<.5) vD.x*=smoothstep(.1,.5,-p.z); p.xy+=vec2(q.x*c-q.y*s,q.x*s+q.y*c); gl_Position=projectionMatrix*p; }',
    fragmentShader:`uniform float uL; varying vec2 vU; varying vec4 vD;
      float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ float d=length(vU), a; if(d>1.) discard;
        if(vD.y<.5){ a=vD.x*pow(1.-d,1.4)*(.45+.8*ns(vU*2.3+vD.zw*vec2(1.7,2.)+5.)); gl_FragColor=vec4(vec3(.9,.91,.93)*uL*a,a); }
        else if(vD.y<1.5){ a=vD.x*pow(1.-d,2.2); gl_FragColor=vec4(vec3(1.,.56,.2)*a,0.); }
        else { a=vD.x*smoothstep(1.,.5,d); gl_FragColor=vec4(vec3(.62)*uL*a,a); } }`});
  const mesh=new THREE.Mesh(g,m); mesh.frustumCulled=false; mesh.visible=false; mesh.raycast=()=>{}; mesh.renderOrder=6; scene.add(mesh);
  // r0→r1 the size over its life T; a: strength; k: kind; g: how fast it falls
  const put=(p,o)=>{ const q=L[at]; at=(at+1)%N; Object.assign(q,{x:p.x,y:p.y,z:p.z,k:o.k||0,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,g:o.g||0,r0:o.r0,r1:o.r1??o.r0,a:o.a,T:o.T,t:0,rot:Math.random()*6.28,ph:Math.random()*6.28}); };
  const once=[]; const glow=(p,r,a)=>once.push([p.x,p.y,p.z,r,a]);   // a glow for this frame only
  const step=dt=>{ let n=0; const T=performance.now()/1000, w=typeof windAt==='function'?windAt(T)*.03:0, wx=Math.cos(WIND.dir)*w, wz=Math.sin(WIND.dir)*w;
    for(const q of L){ if(q.t>=q.T) continue; q.t+=dt; const u=Math.min(1,q.t/q.T); q.vy-=q.g*dt; if(!q.k){ const e=Math.exp(-dt*1.5); q.vx=wx+(q.vx-wx)*e; q.vz=wz+(q.vz-wz)*e; q.vy=.11+(q.vy-.11)*e; }
      const sw=q.k?0:.035*u; q.x+=(q.vx+sw*Math.sin(T*2.1+q.ph))*dt; q.y+=q.vy*dt; q.z+=(q.vz+sw*Math.cos(T*1.7+q.ph))*dt; iP.setXYZW(n,q.x,q.y,q.z,q.r0+(q.r1-q.r0)*(q.k?u:Math.sqrt(u))); iD.setXYZW(n++,q.a*(q.k?1-u*u:Math.min(1,u*7)*(1-u)),q.k,q.rot+u*.5,u); }
    for(const o of once){ if(n>=N) break; iP.setXYZW(n,o[0],o[1],o[2],o[3]); iD.setXYZW(n++,o[4],1,0,0); } once.length=0;
    g.instanceCount=n; mesh.visible=n>0; if(n){ iP.needsUpdate=iD.needsUpdate=true; m.uniforms.uL.value=.4+.6*Math.max(SKY_DAY,.55); } };
  return {put,glow,step,mesh}; })();
// smoke curling up from something that burns; S.next: until the next patch
const curl1=(S,p,dt,k=1)=>{ S.next=(S.next||0)-dt; if(S.next>0) return; S.next=.21+Math.random()*.06; WISP.put(p,{vx:(Math.random()-.5)*.02,vz:(Math.random()-.5)*.02,vy:.17,r0:.007,r1:.075,a:.34*k,T:2.3}); };
// four things to smoke, all lit with a match: 紙菸 a cigarette, 菸斗 a briar pipe, 雪茄 a cigar, 旱菸桿 a long pipe with a
// small brass bowl. In the rig, x runs from the mouth end (0) out to where it burns. The match is struck in the left hand.
var mySmokeType=(()=>{ try{ return localStorage.getItem('hk-smoke-type')||'cig'; }catch{ return 'cig'; } })();
const SMOKE_TYPES=['cig','pipe','cigar','longpipe'];
// lights that come and go (the flash of the portal): never lamps of their own, for one lamp more or less means every shader in the
// house made again. tickLights (20) lends each a place of the seven while it burns
const PASSING=new Set();
function smokeRig(parent,only){ const R=new THREE.Group(); parent.add(R); R.visible=false;
  const M_=(c,r=.7,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o});
  const C=(r1,r2,h,m,seg=10)=>new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m), lie=(o,x,g)=>{ o.rotation.z=Math.PI/2; o.position.x=x; g.add(o); return o; };
  const tools={}, ember=C(.0046,.0044,.004,new THREE.MeshBasicMaterial({color:0xff6a1a}),10), ash=C(.0036,.0045,1,M_(0xa7a49e,1),10);
  { const g=new THREE.Group(), paper=lie(C(.0045,.0045,.07,M_(0xf6f3ec,.85)),.035,g); lie(C(.0047,.0047,.022,M_(0xc89a5a,.8)),-.011,g); tools.cig={g,burn:paper,tip:.07,len:.07,r:1}; }
  if(!only){
  { const g=new THREE.Group(), wood=M_(0x5a2f1a,.4); lie(C(.004,.0055,.08,M_(0x1a1715,.3)),.03,g);
    const bowl=C(.016,.013,.04,wood,14); bowl.position.set(.075,.012,0); g.add(bowl); const rim=C(.012,.012,.002,M_(0x241008,.9)); rim.position.set(.075,.032,0); g.add(rim); tools.pipe={g,tip:[.075,.033,0]}; }
  { const g=new THREE.Group(), body=lie(C(.0085,.009,.12,M_(0x6b4226,.75)),.06,g); lie(C(.0092,.0092,.012,M_(0xb0302a,.4,{metalness:.3})),.018,g); tools.cigar={g,burn:body,tip:.12,len:.12,r:1.85}; }
  { const g=new THREE.Group(); lie(C(.005,.005,.03,M_(0x6f9a7a,.3)),.015,g); lie(C(.0045,.0045,.36,M_(0x3a2416,.6)),.21,g);
    const bowl=C(.011,.008,.022,M_(0xb8913e,.35,{metalness:.7}),12); bowl.position.set(.395,.009,0); g.add(bowl); tools.longpipe={g,tip:[.395,.021,0]}; } }
  for(const k in tools){ R.add(tools[k].g); tools[k].g.visible=false; }
  R.add(ember,ash);
  // the match, for the other hand: from its head (0) back along the fingers; and the little tin the end goes into where there is no ashtray
  const match=new THREE.Group(), stick=C(.0016,.0016,.052,M_(0xe6d2a6,.8),6); stick.position.y=.026; match.add(stick);
  match.add(new THREE.Mesh(new THREE.SphereGeometry(.0033,8,6),M_(0x3a1a14,.8)));
  const flame=new THREE.Mesh(new THREE.SphereGeometry(.0055,10,8),new THREE.MeshBasicMaterial({color:0xffc56a,transparent:true,opacity:.92,depthWrite:false})); match.add(flame); match.visible=false;
  const tin=new THREE.Group(), steel=M_(0xaeb2b5,.3,{metalness:.7}); { const a=C(.034,.034,.014,steel,20); tin.add(a); const q=C(.03,.03,.002,M_(0x4a4844,.9),20); q.position.y=.0072; tin.add(q); const l=C(.034,.034,.004,steel,20); l.position.set(-.034,.034,0); l.rotation.z=1.35; tin.add(l); } tin.visible=false;
  for(const o of [R,match,tin]) o.traverse(q=>{ q.raycast=()=>{}; });
  return {R,tools,ember,ash,match,flame,tin,next:0,type:null,b:-1}; }
function setSmokeType(S,type){ if(!S.tools[type]) type='cig'; if(S.type===type) return; S.type=type; S.b=-1; for(const k in S.tools) S.tools[k].g.visible=k===type; }
const _tip=new THREE.Vector3(), _smq=new THREE.Quaternion();
// t: seconds since starting (-1 when not smoking). mouth: {p, f} the lips and the way they face. left: the other hand has the match (or the tin)
function poseSmoke(S,t,dt,mouth,left=true){ const on=t>=0&&t<SMOKE_T; S.R.visible=on; if(!on){ S.match.visible=S.tin.visible=false; S.b=-1; return; }
  const T=S.tools[S.type]||S.tools.cig, A=FIG.smokeAt(t), lit=t>1.65&&A.stub<1, want=Math.min(1,t/SMOKE_T); let tip;
  S.b=S.b<0||want<S.b?want:Math.min(want,S.b+dt*.02);   // put out early, it does not shrink all at once
  if(T.burn){ const L=T.len*(1-.62*S.b); T.burn.scale.y=L/T.len; T.burn.position.x=L/2; const a=lit?Math.min(.011,.0012+A.since*.0007):A.stub>=1?.001:.0005, sq=A.stub>=1?.8:1; tip=[L*sq,0,0]; T.burn.scale.y*=sq; T.burn.position.x*=sq;
    // a glowing ring, and the ash before it
    S.ember.visible=lit; S.ash.visible=t>1.65; for(const o of [S.ember,S.ash]){ o.rotation.z=Math.PI/2; o.position.y=o.position.z=0; } S.ember.position.x=tip[0]+.0012; S.ember.scale.set(T.r,1,T.r); S.ash.position.x=tip[0]+.002+a/2; S.ash.rotation.z=-Math.PI/2; S.ash.scale.set(T.r,a,T.r); }
  else { tip=T.tip; S.ash.visible=false; S.ember.visible=lit; S.ember.rotation.z=0; S.ember.position.set(...tip); S.ember.scale.set(1.9,.4,1.9); }
  // put out, it is taken by thumb and finger with its burning end down; then it is left there
  if(S.home){ const g=T.burn?THREE.MathUtils.smoothstep(A.stub,.05,.6):0; S.R.position.lerpVectors(S.home,FIG.GRIP,g); S.R.rotation.z=-Math.PI/2*g; S.len=T.burn?tip[0]:0; for(const o of [T.g,S.ember,S.ash]) if(A.stub>2.1&&T.burn) o.visible=false; else if(o===T.g) o.visible=true; }
  const puff=t<3.2?A.draw*(.6+.4*Math.sin(t*7)):A.draw; S.ember.material.color.setHex(T.burn?0xd23a08:0x8a2606).lerp(_smC,.25+.75*puff);
  S.match.visible=left&&A.match>-.5&&A.match<1.75; S.tin.visible=left&&!!T.burn&&A.stub>.12&&A.stub<2.95;
  if(S.match.visible){ const m=A.match, f=m<0?0:m<.14?m/.14*1.7:m<.3?1.7-.7*(m-.14)/.16:m<1.35?1:Math.max(0,1-(m-1.35)*7); S.flame.visible=f>0; if(f>0){ S.match.getWorldQuaternion(_smq).invert(); S.flame.quaternion.copy(_smq); S.flame.position.set(0,.012*f,0).applyQuaternion(_smq); S.flame.scale.set(f*.8,f*(2.1+.25*Math.sin(t*37)),f*.8); S.match.getWorldPosition(_tip); _tip.y+=.01; WISP.glow(_tip,.13*f,.5*f*(.9+.1*Math.sin(t*31))); }
    else if(m>1.4){ S.match.getWorldPosition(_tip); curl1(S,_tip,dt*2,.8); } }
  if(S.ember.visible){ S.ember.getWorldPosition(_tip); if(puff>.05) WISP.glow(_tip,.028,.5*puff); if(t>2) curl1(S,_tip,dt,T.burn?1:.75); if(A.tap>.9&&A.tapT>.08&&S.tapN!==Math.floor(t)){ S.tapN=Math.floor(t); for(let i=0;i<3;i++) WISP.put(_tip,{k:2,vx:(Math.random()-.5)*.08,vz:(Math.random()-.5)*.08,g:2.2,r0:.003,r1:.002,a:.9,T:.45}); } }
  // breathed out: a narrow stream that spreads and hangs
  if(A.exhale>.05&&mouth){ S.out=(S.out||0)+dt*(9*A.exhale+2); while(S.out>1){ S.out--; const v=.5*A.exhale+.12, f=mouth.f, q=()=>(Math.random()-.5)*.1; WISP.put(mouth.p,{vx:f.x*v+q(),vy:-.05+q()*.5,vz:f.z*v+q(),r0:.014,r1:.17,a:(S.type==='cigar'?.3:.23)*(.5+.5*A.exhale),T:2.1+Math.random()*.7}); } } }
const _smC=new THREE.Color(0xffb458);
// first person: my own arms, from the same figure, hung from the camera at eye height; only the arm that is doing something shows
const FPV={g:new THREE.Group(),P:null,things:new Map(),smoke:null,look:''}; FPV.g.position.set(0,-1.57,0); FPV.g.visible=false; camera.add(FPV.g); FPV.smoke=smokeRig(FPV.g);
function myDoing(){ const now=Date.now(), b=FOOD.bi; return doing({vx:ME.vx||0,vz:ME.vz||0,yaw:ME.tw?ME.tw.yaw:ME.yaw,seat:ME.tw?-1:ME.seat,jy:ME.jy,fly:ME.fly,crouch:ME.crouch||!!ME.tw?.low,posture:myLook.p,face:myFace,emote:myEmote?[myEmote[0],(now-myEmote[1])/1000]:null,smoke:mySmoke?[(now-mySmoke)/1000,mySmokeType]:null,
  dk:ME.tw?-1:myDrink,dkAt:myCup.position,sn:ME.tw?-1:mySnack,snAt:mySnackMesh.position,bt:ME.tw?-1:window.__cineBt??-1,...HAND.coffeeOf(mySip&&mySip.k==='cf'+myCoffeeAt?mySip:null,mySip?(now-mySip.a)/1000:99),bi:b?[b[0],b[1],(now-b[2])/1000,b[3],b[4],b[5]?new THREE.Vector3(...b[5]):null]:null}); }
function tickFPV(dt){ const on=VIEW.mode==='walk'&&!VIEW.thirdPerson; let D=null; if(on){ D=myDoing(); D.st.fp=true; D.st.punch=punchAnimTimer>0?punchAnimTimer/.22:0; if(D.st.emote&&D.st.emote[0]!=='give'&&D.st.emote[0]!=='bai') D.st.emote=null; const w=window.__petHand?.(FPV.g); if(w) D.st.pet=w; window.__birdHand?.(FPV.g,D.st); D.st.tools=teaTools(FPV.g,ME.seat,true); }
  const show=!!D&&(D.want.length>0||!!D.st.seat?.kneel||!!D.st.smoke||D.st.punch>0||!!D.st.pet||!!D.st.perch||!!D.st.tools&&D.st.tools.some(l=>l.length)); FPV.g.visible=show; if(!show) return; dressFigure(FPV,myColor,myLook,{arms:true,towel:myTowel}); holdSmoke(FPV,D.st.smoke); poseFigure(FPV,D.st,D.want,dt); FPV.P.arm.forEach((a,i)=>{ a.visible=!!FPV.P.busy[i]||(i===1&&D.st.punch>0); }); }
// what is smoked sits between the fingers of the right hand
function holdSmoke(av,s){ const S=av.smoke, k=s?s.type:''; av.P.cigL=S.len; if(S.in===k||!k) return; S.in=k; FIG.hold(av.P,1,S.R,k,true); S.home=S.R.position.clone(); av.P.hand[0].add(S.match,S.tin); S.match.position.set(.012,-.128,-.03); S.tin.position.set(.035,-.075,-.012); S.tin.rotation.z=-Math.PI/2; }
// C: with nothing lit, the row to choose from (capUI, 08-chat-map-gestures.js); while smoking, put it out
function toggleSmoke(){ if(!mySmoke||Date.now()-mySmoke>=SMOKE_T*1000){ capUI.pickSmoke(); return; }
  const t=(Date.now()-mySmoke)/1000; if(t<1.6){ mySmoke=0; pushPresence(); } else if(t<SMOKE_T-FIG.STUB){ mySmoke=Date.now()-(SMOKE_T-FIG.STUB)*1000; pushPresence(); } }   // on to the end of it, where it is put out: the others see it too
function lightUp(k){ mySmokeType=k; try{ localStorage.setItem('hk-smoke-type',k); }catch{} try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); }catch{}
  mySmoke=Date.now(); pushPresence(); toast(SMOKE_TXT[mySmokeType][0],2500); noiseBurst(.03,2600,6,.06,.15);
  // the match: a scratch along the strip, the flare's hiss, then shaken out
  setTimeout(()=>{ noiseBurst(.18,3200,1.4,.07); },800); setTimeout(()=>{ noiseBurst(.45,1100,.6,.05,.02); toast(SMOKE_TXT[mySmokeType][1],3000); },1200); setTimeout(()=>noiseBurst(.08,1800,2,.03),2300); }
const SMOKE_TXT={cig:['從菸盒取出一支菸。','劃一根火柴，點著了。'],pipe:['填好菸斗。','火柴湊近菸斗，吸了幾口，點著了。'],cigar:['剪開一支雪茄。','火柴慢慢轉著烤雪茄頭，點著了。'],longpipe:['旱菸桿裝上一撮菸絲。','劃一根火柴，湊到銅菸鍋上點著了。']};
const _mouth={p:new THREE.Vector3(),f:new THREE.Vector3()};
ZL_ANIM.push(dt=>{ const now=Date.now();
  // mine
  const t=mySmoke?(now-mySmoke)/1000:-1; if(mySmoke&&t>=SMOKE_T){ mySmoke=0; pushPresence(); toast(HT(/pipe/.test(mySmokeType)?'smoke.outPipe':ME.seat>=0&&trayNear(SEATS[ME.seat])?'smoke.outTray':'smoke.outTin')); }
  camera.getWorldPosition(_mouth.p); _mouth.p.y-=.08; _mouth.f.set(-Math.sin(ME.yaw),0,-Math.cos(ME.yaw)); _mouth.p.addScaledVector(_mouth.f,.15);
  const fp=VIEW.mode==='walk'&&!VIEW.thirdPerson;
  setSmokeType(FPV.smoke,mySmokeType); poseSmoke(FPV.smoke,fp&&FPV.g.visible?t:-1,dt,_mouth,!!FPV.P?.leftUp);
  // in third person, and everyone else: out of the figure's own mouth
  const lips=av=>{ _mouth.p.set(0,-.055,-.13); av.P.head.localToWorld(_mouth.p); _mouth.f.set(-Math.sin(av.g.rotation.y),0,-Math.cos(av.g.rotation.y)); return _mouth; };
  if(ME.av){ setSmokeType(ME.av.smoke,mySmokeType); poseSmoke(ME.av.smoke,VIEW.mode==='walk'&&VIEW.thirdPerson?t:-1,dt,lips(ME.av),ME.av.P.leftUp); }
  if(typeof others==='undefined') return;
  for(const [,o] of others){ const S=o.av.smoke, at=num(o.p.sm,0); setSmokeType(S,str(o.p.sk,10)||'cig'); poseSmoke(S,at>0?(now-at)/1000:-1,dt,lips(o.av),o.av.P.leftUp); } });
ZL_ANIM.push(dt=>WISP.step(Math.min(dt,.1)));

// ---- others' looks follow their presence
ZL_ANIM.push(()=>{ if(typeof others==='undefined') return; for(const [,o] of others){ const c=/^#[0-9a-f]{6}$/i.test(o.p.c)?o.p.c:'#888888'; setAvatarLook(o.av,c,o.p.av,o.p.tw===1); } });

// ---- plan of the whole compound: name tags for everyone, yourself marked
function tickPlanLabels(){ const box=$('#planlabels'); if(!box) return; const on=VIEW.mode==='plan'; box.classList.toggle('hide',!on); if(!on) return;
  const W=innerWidth, H=innerHeight, v=new THREE.Vector3(), P=window.__hplan, list=[]; if(P.sees(ME.x,ME.z)) list.push({n:myName,c:myColor,x:ME.x,z:ME.z,me:true});
  for(const n of P.folk()) list.push({n:npcName(n.id),c:'#d9b98a',x:n.x,z:n.z});
  for(const [,o] of others){ const g=o.av.g; if(P.sees(g.position.x,g.position.z)) list.push({n:str(o.p.n,12)||'訪客',c:/^#[0-9a-f]{6}$/i.test(o.p.c)?o.p.c:'#888',x:g.position.x,z:g.position.z}); }
  while(box.children.length<list.length){ const d=document.createElement('div'); d.className='pl'; d.innerHTML='<i></i><span></span>'; box.appendChild(d); }
  [...box.children].forEach((d,i)=>{ const p=list[i]; if(!p){ d.style.display='none'; return; } v.set(p.x,1.2,p.z).project(camera); d.style.display=v.z<1?'':'none';
    d.style.transform=`translate(${(v.x*.5+.5)*W}px,${(-v.y*.5+.5)*H}px)`; d.firstChild.style.background=p.c; d.classList.toggle('me',!!p.me); const nm=p.me?p.n+'（你）':p.n; if(d.lastChild.textContent!==nm) d.lastChild.textContent=nm; }); }
ZL_ANIM.push(tickPlanLabels);

// {% endraw %}

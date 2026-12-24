// {% raw %}
/* ================= 客房的燈：小穎和許總管 =================
   The two of them have been together for two years and nobody is meant to know. Built on 16a–16d and written the same way.
   door  〈客房的燈〉  the guest room (第二進東廂北間) late in the evening: a few words outside it, they go in, the door is
                      shut, the lamp put out. 貞姨 walks past with her keys and leaves that door alone
   From the next night on, some nights (nightOf) both beds are empty and the guest room is locked from inside: he goes at
   00:30 and she ten minutes later, she comes back first and he ten minutes after her, before the house gets up. In the
   morning a watch and a hairpin are still lying there. What happens inside is never shown: only talk and a laugh come through the door, and while they are
   in there they are not drawn at all, and through the glass there is only the dark (no curtain or blind is needed). Words: the back office (npc; texts: rmwatch). */
const GR={x0:12.24,x1:16.88,z0:-4,z1:4,out:P2(17.75,-.2),inn:P2(15.1,-.2)}, GNI={s:null,shut:false,dim:0,k:0,glow:0,said:0};
const inGR=p=>p.x>GR.x0&&p.x<GR.x1&&p.z>GR.z0&&p.z<GR.z1;
// his watch comes off
GEST.unstrap=(o,m,t,w,H)=>{ m('headX',.42); H(0,{p:[.03,1.06,-.33],n:[0,1,0],g:[1,.05,-.2],sh:'flat'}); H(1,{p:[.09+.01*Math.sin(w*7),1.1,-.33],n:[0,-1,0],g:[-.8,-.3,-.4],sh:'pinch'}); };
// an embrace: his arms round her shoulders, hers under them round his back, her head on his shoulder
GEST.hugA=(o,m)=>{ m('headX',.2); m('headY',-.42); m('lean',.05); }; GEST.hugB=(o,m)=>{ m('headX',.12); m('headY',-.5); m('lean',.06); };
for(const [k,y,z] of [['hugA',1.24,-.47],['hugB',1.06,-.5]]){ const f=GEST[k]; GEST[k]=(o,m,t,w,H)=>{ f(o,m); const b=.004*Math.sin(w*1.5); H(0,{p:[.05,y+.05,z+b],n:[0,0,1],g:[-.95,.2,.1],sh:'flat',pole:[1,-.35,-.2]}); H(1,{p:[.03,y-.07,z+b-.01],n:[0,0,1],g:[-.95,.1,.1],sh:'flat',pole:[1,-.35,-.2]}); }; }
function* hug(a,b,ms){ const A=NPC[a], B=NPC[b], ax=A.x, az=A.z, bx=B.x, bz=B.z, L=Math.hypot(bx-ax,bz-az)||1, u=(bx-ax)/L, v=(bz-az)/L, go=function*(d0,d1,T){ const t0=performance.now(); yield ()=>{ const k=Math.min(1,(performance.now()-t0)/T), e=k*k*(3-2*k), s=(d0+(d1-d0)*e)/2; A.x=ax+u*s; A.z=az+v*s; B.x=bx-u*s; B.z=bz-v*s; return k>=1; }; }, d=Math.max(0,L-.37);
  npcFace(A,B); npcFace(B,A); A.lookAt=B.lookAt=null; A.noLook=B.noLook=true; gest(A,'hugA',ms+1300,1,b); gest(B,'hugB',ms+1300,1,a); yield* go(0,d,1000); yield ms; yield* go(d,0,800); A.noLook=B.noLook=false; A.lookAt=b; B.lookAt=a; }
// voices through a shut door: no words, only that two people are talking, and somebody laughs. what: 'he', 'she', 'laugh'
function doorVoice(what,sec=1.8){ const v=.05*Math.max(0,1-mDist({x:17,z:-.3})/9); if(!v) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); const T=actx.currentTime+.05, q=actx.createBiquadFilter(), out=actx.createGain(), he=what==='he'; q.type='lowpass'; q.frequency.value=he?380:520; q.Q.value=.6; out.gain.value=v; q.connect(out).connect(actx.destination);
    const n=what==='laugh'?5:Math.round(sec*4.2); for(let i=0,t=T;i<n;i++){ const d=what==='laugh'?.09:.12+Math.random()*.12, f=(he?108:what==='laugh'?300-i*16:205)*(1+(Math.random()-.5)*.14), o=actx.createOscillator(), g=actx.createGain(); o.type='sawtooth'; o.frequency.setValueAtTime(f,t); o.frequency.linearRampToValueAtTime(f*.93,t+d); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(what==='laugh'?.8-.12*i:.6,t+.03); g.gain.linearRampToValueAtTime(0,t+d); o.connect(g).connect(q); o.start(t); o.stop(t+d+.02); t+=d+(what==='laugh'?.075:Math.random()<.2?.22:.03); } }catch{} }
// ================= the dark behind the glazed door and the windows, and what is left by the pillow
{ const pane=new THREE.MeshStandardMaterial({color:0x0d0a08,roughness:1,side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false,emissive:0xffa552,emissiveIntensity:0}), L=[];
  const half=(w,h,x,y,z,ry,s)=>{ const g=new THREE.PlaneGeometry(w,h); g.translate(-s*w/2,0,0); const o=new THREE.Mesh(g,pane); o.position.set(x,y,z); o.rotation.y=ry; o.raycast=()=>{}; o.visible=false; scene.add(o); L.push(o); };
  for(const s of [-1,1]){ half(.88,2.36,GR.x1-.14,1.2,-.3-s*.86,Math.PI/2,s); half(.85,1.78,14.34+s*.83,1.7,GR.z1-.12,0,s); for(const z of [-2.35,1.75]) half(.62,1.24,GR.x1-.05,1.55,z-s*.6,Math.PI/2,s); }
  GNI.pane=pane; GNI.L=L;
  const M=(c,r=.5,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}), g=new THREE.Group(), add=(geo,mt,x,y,z)=>{ const o=new THREE.Mesh(geo,mt); o.position.set(x,y,z); o.raycast=()=>{}; g.add(o); return o; };
  add(new THREE.CylinderGeometry(.019,.019,.008,28),M(0x1a1c20,.35,{metalness:.5}),0,.006,0); add(new THREE.CylinderGeometry(.0165,.0165,.001,28),M(0xf1ede0,.5),0,.0106,0); for(const [a,l] of [[.5,.009],[2.3,.013]]){ const h=add(new THREE.BoxGeometry(.0014,.0008,l),M(0x8a2f26),Math.sin(a)*l/2,.0116,Math.cos(a)*l/2); h.rotation.y=a; }
  for(const s of [-1,1]) add(new THREE.BoxGeometry(.017,.003,.075),M(0x101216,.7),0,.003,s*.055); const pin=add(new THREE.CapsuleGeometry(.0045,.075,4,10),M(0x7a2e2a,.35),.075,.006,.01); pin.rotation.set(Math.PI/2,0,.35);
  const hit=new THREE.Mesh(new THREE.BoxGeometry(.34,.16,.34),new THREE.MeshBasicMaterial({visible:false})); hit.position.set(.03,.05,0); hit.userData={type:'rmwatch'}; g.add(hit); pickables.push(hit); g.position.set(GR.x0+1.26,-60,-3.42); g.rotation.y=.4; scene.add(g); NPC_DYN.push(g); GNI.left=g; }
// ================= the nights
// about three in seven, the same for everyone who works it out from the date; never the night of the scene itself
const nightOf=day=>DR.done.door&&dayKey(DR.done.door)<day&&(Math.imul(Math.floor(Date.parse(day)/864e5),2654435761)>>>0)/4294967296<.43;
function nightPlanOf(m){ if(GNI.s){ if(Date.now()<GNI.s.out.xu+6e5) return GNI.s; GNI.s=null; } if(!isBoss()||!asleepAt(m)||m>=DAY.wake) return null; const now=Date.now(), day=dayKey(now); if(!nightOf(day)) return null;
  const a=now-m*60e3, b=(DAY.sleep>=1440?DAY.sleep-1440:0)+30; return {in:{xu:a+b*60e3,chun:a+(b+10)*60e3},out:{chun:a+(DAY.wake-35)*60e3,xu:a+(DAY.wake-25)*60e3}}; }
// inside: not drawn, and lying down as far as the door, the bells and the telephone are concerned
function guestIn(n){ npcStand(n,GR.inn); n.path=[]; n.then=null; n.task=null; n.carry=null; n.away=true; n.lie=true; n.g.visible=false; n.act='lie'; n.guest=2; n.busyUntil=Date.now()+15000; }
function guestOut(n){ n.guest=0; n.away=false; n.g.visible=true; npcStand(n,GR.out); n.act='idle'; }
window.__nightPlan=(n,m)=>{ if(n.id!=='xu'&&n.id!=='chun') return false; if(n.guest===2&&!n.away) n.guest=0; const S=nightPlanOf(m), now=Date.now();
  if(S&&now>=S.in[n.id]&&now<S.out[n.id]){ if(n.guest===2){ n.busyUntil=now+15000; return true; } if(!n.guest&&inGR(ME)) return false;
    if(n.guest===3||now-S.in[n.id]>6*60e3){ guestIn(n); return true; } npcBathLook(n,null); leaveSpot(n); n.guest=1; npcGo(n,GR.inn,k=>{ if(Date.now()<S.out[k.id]) guestIn(k); else { k.guest=0; k.busyUntil=0; } }); return true; }
  if(n.guest){ if(n.guest>1) guestOut(n); n.guest=0; if(asleepAt(m)){ npcGo(n,bedAp(bedOf(n)),k=>goLie(k,true)); return true; } } return false; };
// the lamps in there: 1 only the small one on the shelf, 2 none
function guestLamps(d){ if(d===GNI.dim) return; GNI.dim=d; if(!GNI.fx) GNI.fx=fixtures.filter(f=>inGR(f.light.position)).map(f=>({f,on:f.on,small:f.power<2&&f.light.position.z<-3})); for(const q of GNI.fx) q.f.on=d===0?q.on:d===1&&q.small; if(d===0) GNI.fx=null; applyLighting(); }
let nightT=0;
ZL_ANIM.push(()=>{ const t=performance.now(), dt=Math.min(.1,(t-nightT)/1000); nightT=t; const A=NPC.xu, B=NPC.chun, D=DOORS.dguest; if(!A||!B||!D) return; if(!D.room){ D.room=[GR.x0,GR.x1,GR.z0,GR.z1]; GNI.glass=GDOOR.glass.clone(); for(const o of pickables) if(o.userData.key==='dguest'&&o.material===GDOOR.glass) o.material=GNI.glass; }
  const on=GNI.shut||A.guest===2||B.guest===2; D.hush=on&&!inGR(ME)&&A.guest!==1&&B.guest!==1; GNI.k=Math.max(0,Math.min(1,GNI.k+(on?dt:-dt)*.9)); const k=GNI.k*GNI.k*(3-2*GNI.k); for(const o of GNI.L) o.visible=k>0; GNI.pane.opacity=.96*k;
  const lit=GNI.lamp?1:0; GNI.glow+=(lit-GNI.glow)*Math.min(1,dt*(lit?6:3)); GNI.pane.emissiveIntensity=.55*GNI.glow*k;
  { const d=on||lit?1-GNI.glow:0, g=GNI.glass; GNI.gk=(GNI.gk||0)+(d-(GNI.gk||0))*Math.min(1,dt*6); g.color.setScalar(1-.74*GNI.gk); g.emissiveIntensity=.35*(1-GNI.gk)+1.5*GNI.glow; }   // the panes of this door: lit from inside, then dark if(ST&&(ST.k==='door'||ST.k==='dawn')) guestLamps(GNI.lamp?1:2); else { GNI.lamp=0; GNI.shut=false; guestLamps(on?2:0); }
  if(t<GNI.said) return; GNI.said=t+3000; const m=taipeiNow().min, day=dayKey(Date.now()), after=isBoss()&&!on&&(DR.pick.doorDay===day||nightOf(day))&&m>=DAY.wake-25&&m<720; GNI.left.position.y=after&&DR.pick.watch!==day?.451:-60;
  if(after&&m>=DAY.wake+20&&!DR.pick.guest){ DR.pick.guest=1; phoneEvent('door'); } });
// a thing looked at: the watch goes into the notebook, and is gone by the next time
window.__dThing=k=>{ if(k==='rmwatch'){ noteAdd('watch',''); setTimeout(()=>{ DR.pick.watch=dayKey(Date.now()); drSave(); },60e3); } };
// ================= the scene
SCN.door={knot:1,night:1,after:[2],cast:['xu','chun','yu'],at:P2(18.2,-.1),clear:5.8,faint:10,win:[[1255,1279],[15,90]],get open(){ return GNI.shut; },prep(){ GNI.lamp=1; },
  set:{xu:[P2(17.7,-.75),P2(20,-.4)],chun:[P2(20.8,-1.0),P2(18,-.6)],yu:[P2(23.7,-.4),P2(25,1)]},
  *run(){ const x=NPC.xu, c=NPC.chun, y=NPC.yu; GNI.lamp=1; const w=walkTo('chun',P2(18.65,-.7),'xu',.95); yield* line('01','chun',{to:'xu',turn:false}); yield* all([w]); npcFace(x,c); yield* line('02','xu',{to:'chun',f:'n'}); yield* line('03','chun',{to:'xu',f:'smile'}); yield* line('04','xu',{to:'chun',f:'hold'}); yield* line('05','chun',{to:'xu'}); yield* line('06','xu',{to:'chun',f:'worry'}); yield* line('07','chun',{to:'xu',f:'smile'}); yield* line('08','xu',{to:'chun',f:'n'}); yield 700; yield* line('09','chun',{to:'xu',f:'smile'}); x.face='smile'; gest(x,'unstrap',2600); yield 2500; yield* line('10','xu',{to:'chun',f:'smile'}); yield* line('11','chun',{to:'xu',f:'hold'});
    yield* hug('xu','chun',2600); yield 300; gest(c,'giveL',1700); yield 500; gest(x,'take',1300); yield 1200; const a=walkTo('xu',P2(14.9,.1),null,.95); yield 700; const b=walkTo('chun',P2(15.1,-.35),null,.95); yield* all([a,b],9000); if(inGR(ME)){ sceneBreak(); return; }
    GNI.shut=true; yield 1500; for(const n of [x,c]){ n.g.visible=false; n.away=true; n.guest=3; } nightStay(); yield 900; doorVoice('laugh'); yield 1100; yield* line('13','chun',{f:'smile'}); yield* line('14','xu',{f:'hold'}); yield* line('15','chun',{f:'smile'}); doorVoice('laugh'); yield 900; GNI.lamp=0; yield 2200;
    const v=walkTo('yu',P2(18.1,.05),{x:16.9,z:-.2},.85); yield* all([v],14000); y.lookAt={x:16.9,z:-.2}; yield 900; yield* line('12','yu',{f:'n',note:'guest'}); yield 600; if(!isBoss()||mDist(y)>6.4) return;
    y.lookAt='me'; npcFace(y,ME); const r=DR.pick.door=yield* askBoss('yu',{f:'n',ms:32000}); yield 500; if(r==='a'){ yield* line('a1','yu',{f:'n'}); yield* line('a2','yu',{f:'smile'}); } else if(r==='b'){ yield* line('b1','yu',{f:'smile'}); yield* line('b2','yu',{f:'n',g:'nod',gm:1200}); } else yield* line('c1','yu',{f:'n'}); yield 900; },
  end(){ if(!GNI.s) nightStay(); const m=taipeiNow().min; DR.pick.doorDay=dayKey(Date.now()+(m>720?864e5:0)); setMood('xu','near',30); setMood('chun','near',30); if(DR.pick.door==='a') later('yu','door.a'); else if(DR.pick.door==='b') later('chun','door.b'); }};
// how long they stay: until before getting-up after midnight, twenty minutes of an evening; she leaves first
function nightStay(){ const now=Date.now(), m=taipeiNow().min, late=m<DAY.wake-60, t=late?(DAY.wake-35-m)*60e3:20*60e3; GNI.s={in:{xu:now-1,chun:now-1},out:{chun:now+t,xu:now+t+6e5}}; }
// 〈十分鐘〉: another night, when they come out again; she goes first, and he counts
SCN.dawn={knot:1,night:1,when:()=>taipeiNow().min>720||!nightOf(dayKey(Date.now())),after:'door',cast:['xu','chun'],at:P2(18.2,-.4),clear:5.8,faint:10,win:[[241,262],[1255,1279]],get open(){ return !!GNI.bye; },prep(){ GNI.lamp=1; GNI.bye=0; for(const [id,z] of [['xu',.05],['chun',-.4]]) if(mDist(NPC[id])>9) npcPlace(NPC[id],P2(14.9,z)); },
  set:{xu:[P2(17.7,-.75),P2(19,-.75)],chun:[P2(18.4,-.75),P2(17,-.75)]},
  *run(){ const x=NPC.xu, c=NPC.chun; GNI.lamp=1; npcFace(x,c); npcFace(c,x); gest(x,'collar',3200,1,'chun'); yield* line('01','xu',{to:'chun',f:'smile'}); yield 900; yield* line('02','chun',{to:'xu',f:'smile'}); x.face='shock'; yield* line('03','xu',{to:'chun',f:'worry'}); gest(c,'laugh',1500); yield 1300; gest(c,'giveL',1700); gest(x,'take',1500); yield* line('04','chun',{to:'xu',f:'n'}); yield* line('05','xu',{to:'chun',f:'hold'}); yield* line('06','chun',{to:'xu',f:'smile'}); yield* hug('xu','chun',3600); yield* line('07','xu',{to:'chun',f:'n'}); yield* line('08','chun',{to:'xu',f:'hold'}); yield* line('09','xu',{to:'chun',f:'n',g:'nod',gm:1200}); yield* line('10','chun',{to:'xu',f:'smile'}); GNI.bye=1;
    const w=walkTo('chun',P2(19.5,6.4),null,1); x.lookAt='chun'; x.noLook=true; x.face='smile'; yield* all([w],9000); gest(x,'watch',2600); yield 1500; yield* line('11','xu',{f:'hold'}); x.noLook=false; yield 1200; },
  end(){ GNI.bye=0; NPC.xu.noLook=false; setMood('xu','near',30); setMood('chun','near',30); later('xu','dawn'); }};
// his wrist turned up, to read the time
GEST.watch=(o,m,t,w,H,y,n)=>{ m('headX',.4); H(0,{p:[.02,1.1,-.31],n:[0,-1,.2],g:[-1,.05,-.1],sh:'soft'}); };
// other nights: for the first quarter of an hour after she has come, somebody passing the door hears them talking
let voiceAt=0; ZL_ANIM.push(()=>{ const t=performance.now(); if(t<voiceAt) return; voiceAt=t+3000; const S=GNI.s||(NPC.xu&&NPC.xu.guest===2?nightPlanOf(taipeiNow().min):null), e=S?Date.now()-S.in.chun:-1; if(ST||e<0||e>15*60e3||NPC.chun.guest!==2||NPC.xu.guest!==2||mDist({x:17,z:-.3})>8) return;
  voiceAt=t+14e3+Math.random()*16e3; doorVoice('he',1.6); setTimeout(()=>doorVoice(Math.random()<.4?'laugh':'she',1.4),2300); });
KNOT.push('door','dawn');
// ================= who tells you afterwards, and what can be asked
Object.assign(XWHO,{door:{x1:'xu',x2:'chun'},dawn:{x1:'xu',x2:'chun'}}); Object.assign(NEWS,{door:'shui',dawn:'shui'}); Object.assign(NEWS_GIVE,{door:'guest'});
for(const k of ['guest','watch']) SECRET.add(k);
Object.assign(TONES,{'ask.guest.xu':'at','ask.guest.chun':'th','ask.watch.xu':'as'});
if(DR_TEST||/^TEST/.test(new URLSearchParams(location.search).get("room")||"")) Object.assign(window,{__GNI:GNI,__nightOf:nightOf,__DOORS:DOORS,__doorVoice:doorVoice});
// {% endraw %}
